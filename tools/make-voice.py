"""Records missing lines of the voice script with Kokoro, the free voice the app has now, next to the clips it already has.

Voice: Kokoro-82M v1.0 (Apache 2.0, https://huggingface.co/hexgrad/Kokoro-82M), voice af_heart, run through
kokoro-onnx (MIT). Needs: pip install kokoro-onnx soundfile, ffmpeg, and the two model files from
https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0: kokoro-v1.0.onnx, voices-v1.0.bin).

Usage: python3 tools/make-voice.py --plan                               what is there and what is missing
       python3 tools/make-voice.py <folder with the model files>        records the missing lines
       VOICE_TAKES=kokoro-takes node tools/voice-install.mjs --credit "Voice: Kokoro-82M v1.0 (af_heart), Apache 2.0"
Everything is collected in kokoro-takes/ first (never mixed with an ElevenLabs set in voice-takes/).
"""
import hashlib, json, os, re, shutil, subprocess, sys
from multiprocessing import Pool

VOICE, SPEED, SR = 'af_heart', 0.9, 24000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE = os.path.join(ROOT, 'audio', 'voice')
TAKES = os.environ.get('VOICE_TAKES', os.path.join(ROOT, 'kokoro-takes'))
OUT = os.path.join(TAKES, 'clips')
NAMES = dict(A='ay', B='bee', C='see', D='dee', E='ee', F='eff', G='jee', H='aitch', I='eye', J='jay', K='kay', L='ell',
             M='em', N='en', O='oh', P='pee', Q='cue', R='ar', S='ess', T='tee', U='you', V='vee', W='double you',
             X='ex', Y='why', Z='zee')


def say_letters(t):
    """Single capital letters are read as letter names. A and I only where they are clearly letters, since they are
    also words ("A garden!", "I want")."""
    if re.fullmatch(r'[A-Z][.!?]?', t):
        return NAMES[t[0]] + (t[1:] or '.')
    def rep(m):
        ch, before, after = m.group(0), t[:m.start()], t[m.end():]
        if ch not in 'AI':
            return NAMES[ch]
        if re.match(r'\s+is for\b', after) or re.search(r'(letter|Find|Try|trace|with|starts|Look for the letter)\s+$', before):
            return NAMES[ch]
        return ch
    return re.sub(r'(?<![A-Za-z\'])[A-Z](?![A-Za-z\'])', rep, t)


def clip_id(text):
    return hashlib.sha1(f'{VOICE}|{SPEED}|{text}'.encode()).hexdigest()[:10]


MODEL = None


def init(folder):
    global MODEL
    from kokoro_onnx import Kokoro
    MODEL = Kokoro(os.path.join(folder, 'kokoro-v1.0.onnx'), os.path.join(folder, 'voices-v1.0.bin'))


def record(item):
    import numpy as np
    key, text = item
    cid = clip_id(text)
    path = os.path.join(OUT, cid + '.mp3')
    if os.path.exists(path):
        return key, cid
    a, sr = MODEL.create(say_letters(text), voice=VOICE, speed=SPEED, lang='en-us')
    a = np.asarray(a, dtype=np.float32)
    loud = np.nonzero(np.abs(a) > 0.01)[0]
    if len(loud):
        a = a[max(0, loud[0] - int(.03 * sr)):loud[-1] + int(.08 * sr)]
    peak = float(np.max(np.abs(a))) or 1.0
    a = (a * (0.89 / peak) * 32767).astype('<i2')
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-',
                        '-codec:a', 'libmp3lame', '-b:a', '32k', '-ar', str(SR), path], input=a.tobytes())
    if p.returncode:
        raise RuntimeError('ffmpeg failed for ' + text)
    return key, cid


def main():
    lines = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools', 'voice-script.mjs'), '--json'], stdout=subprocess.PIPE, check=True).stdout)
    same = lambda k: k.replace('colour', 'color').replace('favourite', 'favorite')
    with open(os.path.join(LIVE, 'clips.js'), encoding='utf8') as f:
        src = f.read()
    if 'Kokoro' not in src[:400]:
        sys.exit('The app has another voice now, so its clips cannot be mixed with Kokoro ones.')
    now = {same(k): v for k, v in re.findall(r'"([^"]+)":"(\w+)"', src)}
    have = {l['key']: now[l['key']] for l in lines if l['key'] in now and os.path.exists(os.path.join(LIVE, now[l['key']] + '.mp3'))}
    todo = [(l['key'], l['text']) for l in lines if l['key'] not in have]
    print(f'{len(have)} of {len(lines)} lines have a Kokoro clip already, {len(todo)} to record ({sum(len(t) for _, t in todo):,} characters)')
    if '--plan' in sys.argv or len(sys.argv) < 2:
        return
    os.makedirs(OUT, exist_ok=True)
    for cid in set(have.values()):
        shutil.copyfile(os.path.join(LIVE, cid + '.mp3'), os.path.join(OUT, cid + '.mp3'))
    done = dict(have)
    if todo:
        with Pool(int(os.environ.get('JOBS', os.cpu_count() or 2)), initializer=init, initargs=(sys.argv[1],)) as pool:
            for i, (key, cid) in enumerate(pool.imap_unordered(record, todo, chunksize=4)):
                done[key] = cid
                if i % 50 == 0:
                    print(i, '/', len(todo), flush=True)
    say = {l['key']: l['say'] for l in lines}
    with open(os.path.join(TAKES, 'done.json'), 'w', encoding='utf8') as f:
        json.dump({k: {'id': v, 'say': say[k], 'file': 'kokoro'} for k, v in done.items()}, f)
    print('Ready. Next: VOICE_TAKES=kokoro-takes node tools/voice-install.mjs --credit "Voice: Kokoro-82M v1.0 (af_heart), Apache 2.0"')


if __name__ == '__main__':
    main()
