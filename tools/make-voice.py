#!/usr/bin/env python3
"""Records the voice script with Kokoro, the free voice the app has now.

Voice: Kokoro-82M v1.0 (Apache 2.0, https://huggingface.co/hexgrad/Kokoro-82M), voice af_heart, run through
kokoro-onnx (MIT). Needs: pip install kokoro-onnx soundfile, ffmpeg, and the two model files from
https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0: kokoro-v1.0.onnx, voices-v1.0.bin).

  python3 tools/make-voice.py --plan                    how many lines still need a recording
  python3 tools/make-voice.py --sounds "Find the letter A."   the sounds that are sent to the voice, nothing recorded
  python3 tools/make-voice.py <folder with the models>  records what is missing into kokoro-takes/
  python3 tools/check-voice.py kokoro-takes <folder with the listening models>     listens to every clip
  python3 tools/make-voice.py <folder> --again          records the lines that check marked, another way (repeat both)
  VOICE_TAKES=kokoro-takes node tools/voice-install.mjs --credit "Voice: Kokoro-82M v1.0 (af_heart), Apache 2.0"

Three things that went wrong before Dec 31, 2026, and must stay as they are here:
- Kokoro has its own alphabet of sounds. espeak's symbols have to be translated (KOKORO below); sent as they are, "eighty"
  comes out as "airy", "toy" as "tie" and the letter A as "eye".
- Letter names and letter sounds are given as sounds, never as made-up spellings ("ay" is read "eye", "eff" is read E-F-F).
- A line that starts from silence gets a false first sound ("fish" -> "vish", "sock" -> "a sock"). So each line is spoken after
  a short word (LEAD), which is cut off again.
A clip's name comes from the sounds, the voice and the way it was made, so changing how a line is said always records it again.
"""
import hashlib, json, os, re, subprocess, sys
from multiprocessing import Pool

VOICE, SR = 'af_heart', 24000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAKES = os.environ.get('VOICE_TAKES', os.path.join(ROOT, 'kokoro-takes'))
OUT = os.path.join(TAKES, 'clips')
# espeak -> Kokoro
KOKORO = [('ʔˌn', 'tn'), ('ʔn', 'tᵊn'), ('ʔˈn', 'tn'), ('aɪ', 'I'), ('aʊ', 'W'), ('dʒ', 'ʤ'), ('eɪ', 'A'), ('tʃ', 'ʧ'), ('ɔɪ', 'Y'), ('oʊ', 'O'), ('əl', 'ᵊl'),
          ('ɜːɹ', 'ɜɹ'), ('ɜː', 'ɜɹ'), ('ɚɹ', 'əɹ'), ('ɚ', 'əɹ'), ('ɪə', 'iə'), ('ɐ', 'ə'), ('r', 'ɹ'), ('ɹɹ', 'ɹ'), ('ː', ''), ('ɾ', 'T'), ('ʔ', 't')]
NAMES = dict(A='ˈA', B='bˈi', C='sˈi', D='dˈi', E='ˈi', F='ˈɛf', G='ʤˈi', H='ˈAʧ', I='ˈI', J='ʤˈA', K='kˈA', L='ˈɛl', M='ˈɛm', N='ˈɛn', O='ˈO', P='pˈi',
             Q='kjˈu', R='ˈɑɹ', S='ˈɛs', T='tˈi', U='jˈu', V='vˈi', W='dˈʌbᵊlju', X='ˈɛks', Y='wˈI', Z='zˈi')
LETTER = re.compile(r"/([^/\s]+)/|(?<![A-Za-z'’])(?:(?<=letter )|(?<=letters )|(?<=from )|(?<=Big )|(?<=little ))A(?![a-z'’])|(?<![A-Za-z'’])[B-HJ-Z](?![A-Za-z'’])|^[AI](?=[.!?]?$)|^[AI](?= is for )|(?<=letter )I(?![a-z'’])")
# (lead-in, speed): the first way, then others for lines the check did not understand
WAYS = [('lˈɪsᵊn: ', .9), ('lˈɪsᵊn. ', .85), ('ˌOkˈA. ', .9), ('lˈɪsᵊn: ', 1.0), ('ðə wˈɜɹd ɪz: ', .9), ('lˈɪsᵊn: ', .8), ('ˌOkˈA. ', 1.0), ('', .9)]


def espeak(t):
    from kokoro_onnx.tokenizer import Tokenizer
    global TOK
    if TOK is None: TOK = Tokenizer()
    p = TOK.phonemize(t, 'en-us')
    for a, b in KOKORO: p = p.replace(a, b)
    return p


TOK = None


def sounds(t):
    """the line in Kokoro's own sounds; /../ in a line is taken as sounds, single capital letters are said by name"""
    if t[0] == '~': return t
    out, at = [], 0
    for m in LETTER.finditer(t):
        out.append(espeak(t[at:m.start()]) if re.search('[A-Za-z]', t[at:m.start()]) else t[at:m.start()].strip())
        out.append(m[1] or NAMES[m[0]]); at = m.end()
    rest = t[at:]; tail = espeak(rest) if re.search('[A-Za-z]', rest) else rest.strip(); glue = '' if re.match(r'\s*[.!?,:;]', rest) or not rest.strip() else ' '
    return re.sub(r'\s+', ' ', (' '.join(x for x in out if x) + (glue + tail if tail else '')).strip()).replace(' ,', ',').replace(' - ', '') + ('' if re.search(r'[.!?]\W*$', t) else '.')


def clip_id(p, way):
    return hashlib.sha1(f'{VOICE}|{WAYS[way]}|{p}|4'.encode()).hexdigest()[:10]


VOWELS = 'æɛɪɑʌ'


def held(kind, word, sr=SR, secs=.62):
    """a letter sound that can be held (sss, mmm): the voice can't say one alone, so it is taken from the start of a word and drawn out"""
    import numpy as np
    lead, speed = 'lˈɪsᵊn: ', .7; a, _ = MODEL.create(lead + word, voice=VOICE, speed=speed, lang='en-us', is_phonemes=True, trim=False); b, _ = MODEL.create(lead.strip(), voice=VOICE, speed=speed, lang='en-us', is_phonemes=True, trim=False)
    a = np.asarray(a, dtype=np.float32); h, n = int(.005 * sr), int(.02 * sr)
    F = [a[i:i + n] * np.hanning(n) for i in range(0, len(a) - n, h)]; e = np.array([np.sqrt(np.mean(f ** 2)) for f in F]); S = np.array([np.log(np.abs(np.fft.rfft(f, 1024)) + 1e-4) for f in F]); f = np.fft.rfftfreq(1024, 1 / sr)
    live = e > e.max() * .012; j = int(len(b) / h * .6)
    while live[j]: j += 1
    while not live[j]: j += 1
    # where the first sound turns into the vowel: the biggest change of colour in the first 0.3 s
    k = max(range(j + 6, j + 60), key=lambda i: np.abs(S[i:i + 3].mean(0) - S[i - 4:i - 1].mean(0)).mean() + 2 * (e[i:i + 3].mean() - e[i - 4:i - 1].mean()) / e.max())
    if kind in VOWELS:      # a short vowel said on its own turns into another one ("ih" into "ee"), so it is taken out of a word like "it": the loud steady middle, before the last sound closes it
        top = e[j:j + 70].max(); on = [i for i in range(j, j + 70) if e[i] > top * .6]; j, k, secs = on[0] - 5, next((i for i in on if i + 1 not in on), on[-1]) + 1, .4
    lo, hi = j + max(2, (k - j) // 5), k - 3; seg = a[lo * h:hi * h + n]
    if len(seg) < .04 * sr: return None
    out, ov = seg.copy(), min(int(.015 * sr), len(seg) // 3)
    while len(out) < secs * sr:         # joined where the waves fit best, so there is no click and no buzz
        tail = out[-ov:]; best = max(range(0, max(1, len(seg) // 3)), key=lambda q: float(np.dot(tail, seg[q:q + ov])) / (np.linalg.norm(seg[q:q + ov]) + 1e-6)); add = seg[best:].copy()
        w = np.linspace(0, 1, ov); add[:ov] = add[:ov] * w + tail * (1 - w); out = np.concatenate([out[:-ov], add])
    out = out[:int(secs * sr)]; up, down = int(.06 * sr), int(.16 * sr); out[:up] *= np.linspace(0, 1, up); out[-down:] *= np.linspace(1, 0, down) ** 1.5
    return out / np.abs(out).max() * (.45 if kind in 'fsz' else .7)


def save(a, sr, path):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '48k', '-ar', str(SR), path],
                       input=(a * 32767).astype('<i2').tobytes())
    if r.returncode: raise RuntimeError('ffmpeg failed for ' + path)


MODEL, LEADS = None, {}


def lead_length(way):
    if way not in LEADS:
        import numpy as np
        a = MODEL.create(WAYS[way][0].strip(), voice=VOICE, speed=WAYS[way][1], lang='en-us', is_phonemes=True, trim=False)[0]; e = [np.sqrt(np.mean(a[i:i + 240] ** 2)) for i in range(0, len(a) - 240, 240)]
        LEADS[way] = .01 * max(i for i, x in enumerate(e) if x > max(e) * .1)      # until its last loud moment
    return LEADS[way]


def init(folder):
    global MODEL
    from kokoro_onnx import Kokoro
    import onnxruntime as rt
    o = rt.SessionOptions(); o.intra_op_num_threads = 1        # one line per processor is much faster than all processors on one line
    MODEL = Kokoro.from_session(rt.InferenceSession(os.path.join(folder, 'kokoro-v1.0.onnx'), o, providers=['CPUExecutionProvider']), os.path.join(folder, 'voices-v1.0.bin'))


def record(item):
    import numpy as np
    key, p, way = item; cid = clip_id(p, way); path = os.path.join(OUT, cid + '.mp3')
    if os.path.exists(path): return key, cid, way
    if p[0] == '~':
        a = held(*p[1:].split(':')); return (key, None, way) if a is None else (save(a, SR, path), (key, cid, way))[1]
    lead, speed = WAYS[way]
    a, sr = MODEL.create(lead + p, voice=VOICE, speed=speed, lang='en-us', is_phonemes=True, trim=False)
    a = np.asarray(a, dtype=np.float32); h = int(.01 * sr)
    e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a) - h, h)]); live = e > e.max() * .012
    first, last = int(np.argmax(live)), len(live) - int(np.argmax(live[::-1]))
    if lead:      # the pause after the lead-in: the first silence that starts where the lead-in should end
        n = lead_length(way); best, i = (0, first), first
        while i < last:
            j = i
            while j < last and live[j] == live[i]: j += 1
            if not live[i] and j - i >= 3 and .75 * n < i * .01 < 1.6 * n + .1: best = (j - i, j); break
            i = j
        if best[0] < 3: return record((key, p, way + 1)) if way + 1 < len(WAYS) else (key, None, way)
        first = best[1]
    a = a[max(0, first * h - int(.05 * sr)):last * h + int(.09 * sr)].copy()
    f = int(.02 * sr); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    loud = np.sqrt(np.mean(a[np.abs(a) > np.abs(a).max() * .05] ** 2)); a *= min(.89 / np.abs(a).max(), .16 / loud)      # every clip equally loud
    save(a, sr, path)
    return key, cid, way


def lines():
    ls = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools', 'voice-script.mjs'), '--json'], stdout=subprocess.PIPE, check=True).stdout)
    with open(os.path.join(ROOT, 'tools', 'voice-say.json'), encoding='utf8') as f: own = json.load(f).get('kokoro', {})
    return [(l['key'], l['say'], own.get(l['key'], l['say'])) for l in ls]


def main():
    if '--sounds' in sys.argv:
        for t in sys.argv[sys.argv.index('--sounds') + 1:]: print(t, '->', sounds(t))
        return
    try:
        with open(os.path.join(TAKES, 'done.json'), encoding='utf8') as f: done = json.load(f)
    except FileNotFoundError: done = {}
    try:
        with open(os.path.join(TAKES, 'unsure.json'), encoding='utf8') as f: unsure = set(json.load(f))
    except FileNotFoundError: unsure = set()
    again = '--again' in sys.argv; todo, say, tried, moved = [], {}, {}, False
    for key, s, own in lines():
        p, d = sounds(own), done.get(key); say[key] = s; way = 0
        if d and d.get('sounds') == p:
            moved = moved or d['say'] != s; d['say'] = s      # written differently in the script, but it sounds the same
            if not (again and key in unsure): continue
            tried[key] = d.get('tried', [d['way']]); way = next((w for w in range(len(WAYS)) if w not in tried[key]), None)
            if way is None: continue
        todo.append((key, p, way))
    print(f'{len(say) - len(todo)} of {len(say)} lines are recorded, {len(todo)} to do')
    if '--plan' in sys.argv or len(sys.argv) < 2: return
    if moved:
        with open(os.path.join(TAKES, 'done.json'), 'w', encoding='utf8') as f: json.dump(done, f, ensure_ascii=False, indent=0)
    os.makedirs(OUT, exist_ok=True); ps = {k: p for k, p, _ in todo}
    with Pool(int(os.environ.get('JOBS', 4)), initializer=init, initargs=(sys.argv[1],)) as pool:
        for i, (key, cid, way) in enumerate(pool.imap_unordered(record, todo, chunksize=4)):
            new = dict(id=cid, say=say[key], file='kokoro', sounds=ps[key], way=way, tried=tried.get(key, []) + [way])
            if cid: done[key] = new
            elif key in done: done[key]['tried'] = new['tried']
            else: print('no clean cut:', key)
            if i % 100 == 0 or i == len(todo) - 1:
                print(i, '/', len(todo), flush=True); done = {k: v for k, v in done.items() if k in say}
                with open(os.path.join(TAKES, 'done.json'), 'w', encoding='utf8') as f: json.dump(done, f, ensure_ascii=False, indent=0)


if __name__ == '__main__':
    main()
