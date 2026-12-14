"""Records the Wiggle Box voice: every line from tools/voice-lines.mjs, spoken by Kokoro, saved as small MP3 clips.

Voice: Kokoro-82M v1.0 (Apache 2.0, https://huggingface.co/hexgrad/Kokoro-82M), voice af_heart, run through
kokoro-onnx (MIT). Needs: pip install kokoro-onnx soundfile, ffmpeg, and the two model files from
https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0: kokoro-v1.0.onnx, voices-v1.0.bin).

Usage: node tools/voice-lines.mjs > /tmp/lines.txt
       python3 tools/make-voice.py /tmp/lines.txt <folder with the model files>
Clips are named by a hash of their text and settings, so a rerun only records new lines; audio/voice/clips.js is
rewritten to list exactly the lines given, and clips no longer listed are deleted.
"""
import hashlib, json, os, re, subprocess, sys
from multiprocessing import Pool

import numpy as np

VOICE, SPEED, SR = 'af_heart', 0.9, 24000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio', 'voice')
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
    lines = [l.rstrip('\n').split('\t', 1) for l in open(sys.argv[1], encoding='utf8') if '\t' in l]
    folder = sys.argv[2]
    os.makedirs(OUT, exist_ok=True)
    with Pool(int(os.environ.get('JOBS', os.cpu_count() or 2)), initializer=init, initargs=(folder,)) as pool:
        done = {}
        for i, (key, cid) in enumerate(pool.imap_unordered(record, lines, chunksize=4)):
            done[key] = cid
            if i % 100 == 0:
                print(i, '/', len(lines), flush=True)
    keep = set(done.values())
    for f in os.listdir(OUT):
        if f.endswith('.mp3') and f[:-4] not in keep:
            os.remove(os.path.join(OUT, f))
    body = ',\n'.join(f'{json.dumps(k)}:{json.dumps(v)}' for k, v in sorted(done.items()))
    with open(os.path.join(OUT, 'clips.js'), 'w', encoding='utf8') as f:
        f.write('/* Recorded voice clips: sentence key -> clip file in audio/voice/. Written by tools/make-voice.py; do not edit.\n'
                f'   Voice: Kokoro-82M v1.0 ({VOICE}), Apache 2.0. */\nconst VOICE_CLIPS={{\n{body}}};\n')
    size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(len(done), 'clips,', round(size / 1e6, 2), 'MB')


if __name__ == '__main__':
    main()
