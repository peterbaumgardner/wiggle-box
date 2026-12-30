#!/usr/bin/env python3
"""Cuts the voice recordings made from voice-scripts/block-NN.txt into one clip per line, and checks that every line
landed on the right clip. Runs on your own computer; needs Python 3 and ffmpeg, nothing else.

  python3 tools/cut-voice.py ~/Downloads            every wb-NN recording in that folder (mp3, wav, m4a, ogg or flac)
  python3 tools/cut-voice.py wb-01.mp3 wb-02.mp3    just these
  python3 tools/cut-voice.py --status               what is done and what is left

Clips go to voice-takes/ (not part of the app). The live voice stays as it is until every line is there and you run
  node tools/voice-install.mjs

How lines are matched: silence splits the recording into pieces, and the pieces are matched to the script in order by how
long each line should take to say. Neighbouring lines have very different lengths on purpose, so a dropped or repeated
line shows up at once instead of moving every line after it onto the wrong clip. Each match gets a confidence worked out
against every other way the whole block could fit. A line below 99% is never kept: it goes into a small retake script.
"""
import array, hashlib, json, math, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAKES = os.environ.get('VOICE_TAKES', os.path.join(ROOT, 'voice-takes'))
SR, HOP = 16000, 160            # 10 ms steps
SURE, ODD = .99, 3.2           # how certain a match must be, and how unusual a line's length may be
AUTO = False                   # record-voice.py makes the retakes itself
HEAD = '[warm, friendly preschool teacher, clear and unhurried, smiling]\n'


def ff(args, data=None):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', *args], input=data, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if p.returncode:
        raise RuntimeError(p.stderr.decode()[-300:])
    return p.stdout


def pieces(path):
    """[(start, end)] in seconds for each stretch of speech."""
    a = array.array('h'); a.frombytes(ff(['-i', path, '-af', 'highpass=f=70', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-']))
    env = [sum(map(abs, a[i:i + HOP])) / HOP for i in range(0, len(a) - HOP, HOP)]
    if not env:
        return [], 0
    s = sorted(env); loud = s[int(len(s) * .95)]; floor = s[int(len(s) * .05)]
    on = max(loud * .035, floor * 3, 12); off = on * .4
    out, start, quiet = [], None, 0
    for i, e in enumerate(env + [0] * 20):
        if start is None:
            if e > on: start, quiet = i, 0
        elif e > off: quiet = 0
        else:
            quiet += 1
            if quiet >= 9:                      # 90 ms of silence ends a piece
                if i - quiet - start >= 4: out.append((start * HOP / SR, (i - quiet + 1) * HOP / SR))
                start = None
    return out, len(a) / SR


def weight(say):
    """roughly how long a line takes to say, in letters"""
    t = re.sub(r'\[[^\]]*\]', '', say)
    if re.fullmatch(r'/[^/]+/', t.strip()): return 1
    return len(re.sub(r"[^A-Za-z0-9 ]", '', t)) + 1.5 * len(re.findall(r'[,:;]', t))


def match(segs, lines):
    """segs: [(start, end)], lines: [say]. Returns per line (first, last, confidence) or None, and the pieces left over."""
    n, m = len(segs), len(lines); w = [weight(l) for l in lines]
    if not n: return [None] * m, []
    gaps = [segs[i + 1][0] - segs[i][1] for i in range(n - 1)]
    big = sorted(gaps, reverse=True)[:max(1, m - 1)]; G = max(.12, big[len(big) // 2] if big else .5)
    talk = sum(e - s for s, e in segs); a, b = .425, .0515; k = talk / max(.1, sum(a + b * x for x in w)); a, b = a * k, b * k
    W, SKIP, TAIL, inf = 7, 5.0, 10.0, float("inf")

    def inside(g):  return 9 * max(0., g / G - .3) ** 1.3 + (.7 if g > .1 else .2)      # a gap this long inside one line
    def between(g): return 14 * max(0., .45 - g / G)                             # a gap this short between two lines
    def extra(i):
        d = segs[i][1] - segs[i][0]
        return 3.5 if d < .16 else SKIP
    best = None
    for turn in range(4):
        exp = [max(.2, a + b * x) for x in w]

        def fit(i0, i1, j):
            d = segs[i1][1] - segs[i0][0]; sd = .17 + .10 / exp[j] ** .5; z = math.log(max(.03, d) / exp[j]) / sd
            return .5 * z * z if abs(z) < 3 else 4.5 + 3 * (abs(z) - 3)
        cost = [[None] * m for _ in range(n)]
        for i in range(n):
            for j in range(m):
                c = 0; r = []
                for q in range(W):
                    if i + q >= n: break
                    if q: c += inside(gaps[i + q - 1])
                    if c > 14: break
                    r.append(c + fit(i, i + q, j) + (between(gaps[i + q]) if i + q < n - 1 else 0))
                cost[i][j] = r
        # forward and backward sums over every way to fit the block (skip a line, ignore a piece, or match)
        lse = lambda x, y: (x if y == -inf else y if x == -inf else max(x, y) + math.log1p(math.exp(-abs(x - y))))
        F = [[-inf] * (m + 1) for _ in range(n + 1)]; F[0][0] = 0
        for i in range(n + 1):
            for j in range(m + 1):
                f = F[i][j]
                if f == -inf: continue
                if j < m: F[i][j + 1] = lse(F[i][j + 1], f - SKIP)
                if i < n: F[i + 1][j] = lse(F[i + 1][j], f - extra(i))
                if i < n and j < m:
                    for q, c in enumerate(cost[i][j]): F[i + q + 1][j + 1] = lse(F[i + q + 1][j + 1], f - c)
        B = [[-inf] * (m + 1) for _ in range(n + 1)]; B[n] = [-min(SKIP * (m - j), TAIL) for j in range(m + 1)]      # a recording may stop early
        for i in range(n, -1, -1):
            for j in range(m, -1, -1):
                v = B[i][j]
                if j < m and i < n: v = lse(v, B[i][j + 1] - SKIP)
                if i < n: v = lse(v, B[i + 1][j] - extra(i))
                if i < n and j < m:
                    for q, c in enumerate(cost[i][j]): v = lse(v, B[i + q + 1][j + 1] - c)
                B[i][j] = v
        Z = B[0][0]; got = [None] * m
        for j in range(m):
            for i in range(n):
                for q, c in enumerate(cost[i][j]):
                    p = F[i][j] - c + B[i + q + 1][j + 1] - Z
                    if p > -5 and (got[j] is None or p > got[j][2]): got[j] = (i, i + q, p, c)
        got = [g and (g[0], g[1], math.exp(g[2]), g[3]) for g in got]; best = got
        pts = [(w[j], segs[g[1]][1] - segs[g[0]][0]) for j, g in enumerate(got) if g and g[2] > .9]
        if len(pts) < 6: break
        # learn how fast this voice talks from the matches so far (middle values, so one bad match can't bend it)
        mx = sum(x for x, _ in pts) / len(pts); my = sum(y for _, y in pts) / len(pts); sxx = sum((x - mx) ** 2 for x, _ in pts)
        nb = sum((x - mx) * (y - my) for x, y in pts) / sxx if sxx else b
        if nb <= .01: break
        na = max(.08, my - nb * mx)
        if abs(na - a) + 20 * abs(nb - b) < .01: break
        a, b = na, nb
    used = {i for g in best if g and g[2] >= SURE for i in range(g[0], g[1] + 1)}
    return best, [i for i in range(n) if i not in used]


def keep(got):
    """the lines to trust: certain, a normal length, and not next to a line that went missing (a lost line may be stuck to it)"""
    ok = [bool(g and g[2] >= SURE and g[3] < ODD) for g in got]
    return [j for j in range(len(ok)) if ok[j] and (j == 0 or ok[j - 1]) and (j == len(ok) - 1 or ok[j + 1])]


def cut(path, segs, g, dur):
    """one clip: trimmed close, short fades, every clip at the same loudness"""
    s0, e0 = segs[g[0]][0], segs[g[1]][1]
    lo = max(0, s0 - .04, (segs[g[0] - 1][1] + s0) / 2 if g[0] else 0); hi = min(dur, e0 + .10, (segs[g[1] + 1][0] + e0) / 2 if g[1] + 1 < len(segs) else dur)
    a = array.array('h'); a.frombytes(ff(['-ss', f'{lo:.3f}', '-t', f'{hi - lo:.3f}', '-i', path, '-ac', '1', '-ar', '24000', '-f', 's16le', '-']))
    if not a: raise RuntimeError('empty cut')
    peak = max(1, max(map(abs, a))); live = [x for x in a if abs(x) > peak * .05] or [1]; rms = math.sqrt(sum(x * x for x in live) / len(live))
    k = min(29000 / peak, 5200 / rms); n = len(a); fi, fo = min(n // 4, 240), min(n // 4, 960)
    for i in range(n):
        v = a[i] * k
        if i < fi: v *= i / fi
        if n - i < fo: v *= (n - i) / fo
        a[i] = int(max(-32767, min(32767, v)))
    raw = a.tobytes(); cid = hashlib.sha1(raw).hexdigest()[:10]; out = os.path.join(TAKES, 'clips', cid + '.mp3')
    ff(['-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '48k', out], raw)
    return cid, n / 24000


def load(name, d):
    try:
        with open(os.path.join(TAKES, name), encoding='utf8') as f: return json.load(f)
    except FileNotFoundError: return d


def save(name, v):
    tmp = os.path.join(TAKES, name + '.tmp')
    with open(tmp, 'w', encoding='utf8') as f: json.dump(v, f, ensure_ascii=False, indent=0)
    os.replace(tmp, os.path.join(TAKES, name))


def all_blocks():
    with open(os.path.join(ROOT, 'tools', 'voice-blocks.json'), encoding='utf8') as f: b = json.load(f)['blocks']
    return {x['file']: x for x in b + load('retakes.json', [])}


def status(done, blocks):
    base = [b for b in blocks.values() if not b.get('retake')]; need = [l for b in base if not b['extra'] for l in b['lines']]; opt = [l for b in base if b['extra'] for l in b['lines']]
    have = lambda ls: sum(1 for k, s in ls if k in done and done[k]['say'] == s)
    print(f'\n{have(need)} of {len(need)} needed lines done' + (f', {have(opt)} of {len(opt)} sticker book lines' if opt else '') + '.')
    todo = [b['file'] for b in base if have(b['lines']) == 0]
    if todo: print('Not recorded yet: ' + ', '.join(todo))
    elif have(need) == len(need): print('Everything needed is here. Listen to voice-takes/check.html, then put it in the app with: node tools/voice-install.mjs')


def retake(done, blocks):
    """lines from recordings we have, still without a good clip, as one more script to paste"""
    seen = set(load('seen.json', [])); lost = [l for b in blocks.values() if not b.get('retake') and b['file'] in seen for l in b['lines'] if l[0] not in done or done[l[0]]['say'] != l[1]]
    old = load('retakes.json', []); old = [b for b in old if b['file'] in seen]
    if not lost: save('retakes.json', old); return
    cur, n, new = [], len(HEAD), []
    by = sorted(lost, key=lambda l: len(l[1])); half = (len(by) + 1) // 2     # short, long, short, long: neighbours must differ to be told apart
    for l in [x for two in zip(by[:half], by[half:] + [None]) for x in two if x]:
        if n + len(l[1]) + 9 > 2950: new.append(cur); cur, n = [], len(HEAD)
        cur.append(l); n += len(l[1]) + 9
    new.append(cur)
    if old and len(lost) <= 30: new = [[l] for l in lost]      # the last stubborn few get a recording each, so nothing is left to match
    for ls in new:
        i = len(old) + 1; f = f'wb-retake-{i}'; old.append(dict(n=0, title='Retake', extra=False, retake=True, file=f, lines=ls))
        p = os.path.join(TAKES, f'retake-{i}.txt')
        with open(p, 'w', encoding='utf8') as h: h.write(HEAD + ' [pause]\n'.join(l[1] for l in ls) + '\n')
        if not AUTO: print(f'\n{len(ls)} line(s) need another take. Paste {os.path.relpath(p, ROOT)} and save the recording as {f}.mp3, then run this again.')
    if AUTO: print(f'{len(lost)} line(s) will need another take at the end.')
    save('retakes.json', old)


def check_page(done, blocks):
    esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;'); rows = []; seen = set()
    for b in blocks.values():
        ls = [(k, s) for k, s in b['lines'] if k in done and done[k]['say'] == s and done[k]['file'] == b['file'] and k not in seen]
        if not ls: continue
        seen.update(k for k, _ in ls); rows.append(f'<h2>{b["file"]} <small>{esc(b["title"])}</small></h2>')
        rows += [f'<button data-c="{done[k]["id"]}">&#9654; {esc(s)}</button>' for k, s in sorted(ls, key=lambda l: done[l[0]]['odd'], reverse=True)]
    page = ('<!doctype html><meta charset="utf8"><title>Check the new voice</title><style>body{font:16px system-ui;max-width:60em;margin:2em auto;padding:0 1em}button{font:inherit;margin:3px;padding:6px 12px;border:1px solid #bbb;border-radius:9px;background:#fff}button.on{background:#ffe08a}h2{margin:1.4em 0 .3em}</style>'
            '<h1>Check the new voice</h1><p>Tap a line: the voice should say exactly those words. In each block, the lines with the most unusual length come first, so the first few are the ones worth a listen. "Play all" goes down the page.</p><p><button id="all">Play all</button> <button id="stop">Stop</button></p>'
            + '\n'.join(rows) + '<script>let a=new Audio(),q=[];const bs=[...document.querySelectorAll("[data-c]")];const play=b=>{bs.forEach(x=>x.classList.toggle("on",x===b));a.src="clips/"+b.dataset.c+".mp3";a.play();b.scrollIntoView({block:"nearest"})};bs.forEach(b=>b.onclick=()=>{q=[];play(b)});a.onended=()=>{if(q.length)setTimeout(()=>q.length&&play(q.shift()),350)};document.getElementById("all").onclick=()=>{q=[...bs];play(q.shift())};document.getElementById("stop").onclick=()=>{q=[];a.pause()}</script>')
    with open(os.path.join(TAKES, 'check.html'), 'w', encoding='utf8') as f: f.write(page)


def main():
    os.makedirs(os.path.join(TAKES, 'clips'), exist_ok=True); blocks, done, seen = all_blocks(), load('done.json', {}), set(load('seen.json', []))
    files = []
    for a in [os.path.expanduser(x) for x in sys.argv[1:] if not x.startswith('--')]:
        files += [os.path.join(a, f) for f in sorted(os.listdir(a))] if os.path.isdir(a) else [a]
    jobs = {}
    for f in files:
        m = re.match(r'(wb-(?:retake-)?\d+)\b.*\.(mp3|wav|m4a|ogg|flac|opus|webm)$', os.path.basename(f), re.I)
        if m:
            k = m[1].lower(); k = re.sub(r'^wb-(\d)$', r'wb-0\1', k)
            if k in blocks: jobs[k] = f if k not in jobs or os.path.getmtime(f) > os.path.getmtime(jobs[k]) else jobs[k]
            else: print(f'{os.path.basename(f)}: there is no block called {k}')
    if files and not jobs: print('No recordings called wb-01, wb-02, ... found there.')
    for k, f in sorted(jobs.items(), key=lambda x: ('retake' in x[0], x[0])):
        b = blocks[k]; segs, dur = pieces(f); lines = [s for _, s in b['lines']]; got, spare = match(segs, lines) if len(lines) > 1 else ([(0, len(segs) - 1, 1.0, 0.0)] if segs else [None], [])    # a recording of one line is that line
        good = keep(got)
        if len(good) < .6 * len(lines):          # nothing like this block: is it another one?
            other = max(((len(keep(match(segs, [s for _, s in o['lines']])[0])) / len(o['lines']), o['file']) for o in blocks.values() if abs(len(o['lines']) - len(segs)) < len(segs) * .5 + 5), default=(0, '')) if segs else (0, '')
            print(f'{k}: does not fit its script ({len(good)} of {len(lines)} lines matched), so nothing was kept.' + (f' It looks like the recording of {other[1]}.' if other[0] > .85 and other[1] != k else ' Was the whole script pasted, and nothing else? Make that recording again.'))
            if b.get('retake'): seen.add(k); save('seen.json', sorted(seen))      # its lines go on to the next retake
            continue
        for j in good:
            key, say = b['lines'][j]; cid, d = cut(f, segs, got[j], dur); done[key] = dict(id=cid, say=say, file=k, sure=round(got[j][2], 4), odd=round(got[j][3], 2), dur=round(d, 2))
        seen.add(k); save('done.json', done); save('seen.json', sorted(seen)); bad = [lines[j] for j in range(len(lines)) if j not in good]
        noise = [i for i in spare if segs[i][1] - segs[i][0] >= .16]
        print(f'{k}: {len(good)} of {len(lines)} lines matched' + (f', lowest confidence {min(got[j][2] for j in good) * 100:.1f}%' if good else '') + (f', {len(noise)} stray sound(s) ignored' if noise and not bad else '') + ('' if not bad else '. Not sure about: ' + ' / '.join(bad[:6]) + (' ...' if len(bad) > 6 else '')))
    blocks = all_blocks()
    if jobs: retake(done, blocks); check_page(done, all_blocks())
    status(done, blocks)


if __name__ == '__main__':
    main()
