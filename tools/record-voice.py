#!/usr/bin/env python3
"""Records the whole voice script with ElevenLabs in one go, on your own computer, and cuts it into clips.
Needs Python 3 and ffmpeg. Same blocks and same cutter as pasting by hand (voice-scripts/, tools/cut-voice.py), so you can
do some blocks by hand and let this do the rest.

  export ELEVENLABS_API_KEY=...                        your key; it is only read from there, never saved or printed
  python3 tools/record-voice.py --voice VOICE_ID       records the test block, then asks before the other blocks
     --turbo          Eleven v4 Turbo: half the price, for a draft
     --stability 0.75 how alike the lines sound, 0 to 1
     --extras         the optional sticker book blocks too
     --plan           only show what it would record and what that costs

Nothing is recorded before you say yes to the price. Stop it any time and run it again: finished lines are never paid for
twice. A different voice or setting starts a new set and puts the old one aside. The app keeps its present voice until every
line is there and you run: node tools/voice-install.mjs
"""
import importlib.util, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location('cut_voice', os.path.join(HERE, 'cut-voice.py')); cv = importlib.util.module_from_spec(_s); _s.loader.exec_module(cv); cv.AUTO = True
API = os.environ.get('ELEVENLABS_URL', 'https://api.elevenlabs.io')      # changed only by the test
PRICE = {'eleven_v4': .08, 'eleven_v4_turbo': .04}                       # dollars per 1,000 characters, elevenlabs.io/pricing/api on Dec 30, 2026
AUDIO = os.path.join(cv.TAKES, 'audio')


class Stop(Exception): pass


def arg(name, d=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv[:-1] else d


def yes(q):
    try: return input(q + ' [y/N] ').strip().lower() in ('y', 'yes')
    except (EOFError, KeyboardInterrupt): return False


def script(b):
    return cv.HEAD + ' [pause]\n'.join(s for _, s in b['lines'])


def left(blocks, done, extras, retake=False):
    """blocks that still have to be recorded: nothing cut from them yet and no recording waiting"""
    ok = lambda l: l[0] in done and done[l[0]]['say'] == l[1]
    return [b for b in blocks.values() if (extras or not b['extra']) and bool(b.get('retake')) == retake and not all(ok(l) for l in b['lines']) and b['file'] not in cv.load('seen.json', [])]


def cost(blocks, model):
    n = sum(len(script(b)) for b in blocks); return n, n * PRICE[model] / 1000


def speak(b, o, key):
    """one block -> one mp3 in voice-takes/audio/"""
    path = os.path.join(AUDIO, b['file'] + '.mp3')
    body = json.dumps(dict(text=script(b), model_id=o['model'], voice_settings=dict(stability=o['stability'], similarity_boost=o['similarity']))).encode()
    url = f"{API}/v1/text-to-speech/{urllib.parse.quote(o['voice'], safe='')}?output_format=mp3_44100_128"
    for go in range(4):
        req = urllib.request.Request(url, body, {'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
        try:
            with urllib.request.urlopen(req, timeout=600) as r: data, used = r.read(), r.headers.get('character-cost')
            if len(data) < 2000: raise Stop(f"{b['file']}: the answer held no sound.")
            with open(path + '.part', 'wb') as f: f.write(data)
            os.replace(path + '.part', path); return path, used
        except urllib.error.HTTPError as e:
            say = e.read().decode('utf8', 'replace'); m = re.search(r'"message"\s*:\s*"([^"]{1,300})', say); say = (m[1] if m else say[:200]).replace(key, '***')
            if e.code == 429 and 'quota' not in say.lower() and go < 3: time.sleep(float(os.environ.get('WAIT', 10)) * (go + 1)); continue     # too many at once: wait a little
            why = {401: 'ElevenLabs did not accept the key, or the credits are used up.', 402: 'This needs a paid plan or more credits.', 404: 'There is no voice with that ID in your account.', 429: 'ElevenLabs says to slow down.'}.get(e.code, f'ElevenLabs answered with error {e.code}.')
            raise Stop(f'{why} It said: {say}')
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            # not sent again by itself: the first try may have been made and paid for
            raise Stop(f"{b['file']}: the connection broke ({getattr(e, 'reason', e)}).")


def cut(files):
    old, sys.argv = sys.argv, ['cut-voice.py', *files]
    try: cv.main()
    finally: sys.argv = old


def run(blocks, o, key):
    for i, b in enumerate(blocks):
        path = os.path.join(AUDIO, b['file'] + '.mp3')
        if not os.path.exists(path):
            print(f"\nRecording {b['file']} ({i + 1} of {len(blocks)}), {len(script(b)):,} characters...", flush=True); path, used = speak(b, o, key)
            if used: print(f'ElevenLabs counted {used} credits.')
        cut([path])
        if b['file'] not in cv.load('seen.json', []):      # nothing usable in it: keep it to listen to, and stop before it costs more
            n = 1
            while os.path.exists(f'{path[:-4]}-bad{n}.mp3'): n += 1
            os.replace(path, f'{path[:-4]}-bad{n}.mp3')
            raise Stop(f"{b['file']} did not come out like its script. Listen to {os.path.relpath(f'{path[:-4]}-bad{n}.mp3', cv.ROOT)} before you try again.")


def main():
    if '-h' in sys.argv or '--help' in sys.argv: print(__doc__); return
    os.makedirs(AUDIO, exist_ok=True); was = cv.load('settings.json', {})
    o = dict(voice=arg('--voice', os.environ.get('ELEVENLABS_VOICE_ID') or was.get('voice')), model='eleven_v4_turbo' if '--turbo' in sys.argv else 'eleven_v4' if arg('--voice') or not was else was['model'],
             stability=float(arg('--stability', was.get('stability', .75))), similarity=float(arg('--similarity', was.get('similarity', .75))))
    plan, extras = '--plan' in sys.argv, '--extras' in sys.argv; key = os.environ.get('ELEVENLABS_API_KEY', '').strip()
    if was and was != o and not plan and (cv.load('done.json', {}) or os.listdir(AUDIO)):
        if not yes('This is a different voice or setting from the lines you already have. Put those aside and start a new set?'): print('Nothing changed.'); return
        n = 1
        while os.path.exists(f'{cv.TAKES}-old{n}'): n += 1
        os.replace(cv.TAKES, f'{cv.TAKES}-old{n}'); os.makedirs(AUDIO)
    blocks, done = cv.all_blocks(), cv.load('done.json', {}); todo = left(blocks, done, extras); name = 'Eleven v4 Turbo' if 'turbo' in o['model'] else 'Eleven v4'
    pay = [b for b in todo if not os.path.exists(os.path.join(AUDIO, b['file'] + '.mp3'))]; n, usd = cost(pay, o['model'])
    print(f'{len(pay)} block(s) to record: {n:,} characters, about ${usd:.2f} with {name} at ${PRICE[o["model"]]:.2f} per 1,000 characters (the price on Dec 30, 2026).')
    if plan: return cv.status(done, blocks)
    if not o['voice']: raise Stop('Which voice? Add --voice and the voice ID (in ElevenLabs: Voices, your voice, copy voice ID).')
    if not key and pay: raise Stop('Set your key first, in this window only: export ELEVENLABS_API_KEY=...')
    cv.save('settings.json', o)
    if todo and todo[0]['n'] == 1:
        c = cost([b for b in pay if b['n'] == 1], o['model'])
        if c[0] and not yes(f'Record the test block first? {c[0]:,} characters, about ${c[1]:.2f}.'): print('Nothing recorded.'); return
        run(todo[:1], o, key); print('\nOpen voice-takes/check.html and listen to the letter sounds, the numbers and the long lines.')
        done = cv.load('done.json', {}); todo = left(cv.all_blocks(), done, extras); pay = [b for b in todo if not os.path.exists(os.path.join(AUDIO, b['file'] + '.mp3'))]
    if todo:
        n, usd = cost(pay, o['model'])
        if n and not yes(f'Record {len(pay)} more block(s)? {n:,} characters, about ${usd:.2f}.'): print('Stopped here. Run this again when you want the rest.'); return
        run(todo, o, key)
    # lines the cutter was not sure of come back as short retake scripts: three rounds at most, each with its own question
    for _ in range(3):
        todo = [b for b in left(cv.all_blocks(), cv.load('done.json', {}), extras, True)]
        if not todo: break
        n, usd = cost(todo, o['model'])
        if not yes(f'{sum(len(b["lines"]) for b in todo)} line(s) need another take. Record them? {n:,} characters, about ${usd:.2f}.'): break
        run(todo, o, key)


if __name__ == '__main__':
    try: main()
    except Stop as e: print(f'\nStopped: {e}\nWhat is recorded so far is kept. Run the same command again to carry on.'); sys.exit(1)
    except KeyboardInterrupt: print('\nStopped. What is recorded so far is kept.'); sys.exit(1)
