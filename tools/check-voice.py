#!/usr/bin/env python3
"""Listens to every recorded line and compares what was heard with what it should say. Works for any voice.

  python3 tools/check-voice.py <takes folder> <folder with the listening models> [--all]
     takes folder: kokoro-takes or voice-takes (done.json + clips/), or audio/voice for what is in the app now
Needs ffmpeg, pip install sherpa-onnx kokoro-onnx (its espeak is used to compare by sound), and two free models from
https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models, unpacked: sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8 and
sherpa-onnx-whisper-small.en. Everything runs on this computer.

A line passes when either listener hears the same words, or words that sound the same ("pear", "pair"). What is left is
written to unsure.json (keys) and unsure.md (to read). Very short words can be fine and still be misheard, and a listener
can't judge a letter sound like "sss": those are always listed, for a person to listen to.
"""
import json, os, re, subprocess, sys
from multiprocessing import Pool

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
REC = None


def num(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + (' ' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + num(n % 100) if n % 100 else '')
    return num(n // 1000) + ' thousand' + (' ' + num(n % 1000) if n % 1000 else '')


def plain(t):
    t = re.sub(r'(\d),(\d{3})', r'\1\2', t.lower().replace('’', "'").replace('colour', 'color').replace('favourite', 'favorite'))
    return ' '.join(re.sub("[^a-z ]+", ' ', re.sub(r'\d+', lambda m: ' ' + num(m[0]) + ' ', t).replace("'", '')).split())


def init(folder):
    global REC
    import sherpa_onnx as s
    p, w = os.path.join(folder, 'sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/'), os.path.join(folder, 'sherpa-onnx-whisper-small.en/small.en-')
    REC = (s.OfflineRecognizer.from_transducer(encoder=p + 'encoder.int8.onnx', decoder=p + 'decoder.int8.onnx', joiner=p + 'joiner.int8.onnx', tokens=p + 'tokens.txt', model_type='nemo_transducer', num_threads=1),
           s.OfflineRecognizer.from_whisper(encoder=w + 'encoder.int8.onnx', decoder=w + 'decoder.int8.onnx', tokens=w + 'tokens.txt', num_threads=1))


def sound(t):
    from kokoro_onnx.tokenizer import Tokenizer
    global TOK
    TOK = TOK or Tokenizer(); p = TOK.phonemize(t, 'en-us')
    for a, b in [('ˈ', ''), ('ˌ', ''), ('ː', ''), ('ɾ', 't'), ('ʔ', 't'), ('d', 't'), ('ᵻ', 'ɪ'), ('ɐ', 'ʌ'), ('ə', 'ʌ'), ('ɚ', 'ʌɹ'), ('ɜ', 'ʌ'), ('ɹɹ', 'ɹ'), ('ɔ', 'ɑ')]: p = p.replace(a, b)
    return re.sub('[^a-zɑɐɔæɛɪʊʌəɜθðʃʒŋɡɹ]', '', p)


TOK = None


def listen(x):
    import numpy as np
    key, want, path = x
    a = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], stdout=subprocess.PIPE).stdout, dtype=np.float32); pad = np.zeros(6400, np.float32); heard = []
    for r in REC:
        s = r.create_stream(); s.accept_waveform(16000, np.concatenate([pad, a, pad])); r.decode_stream(s); heard.append(s.result.text.strip())
        if plain(heard[-1]).replace(' ', '') == plain(want).replace(' ', '') or heard[-1] and sound(heard[-1]) == sound(plain(want)): return key, True, heard
    return key, False, heard


def main():
    takes, models = sys.argv[1], sys.argv[2]; ls = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools', 'voice-script.mjs'), '--json'], stdout=subprocess.PIPE, check=True).stdout)
    if os.path.exists(os.path.join(takes, 'done.json')):
        with open(os.path.join(takes, 'done.json'), encoding='utf8') as f: ids = {k: v['id'] for k, v in json.load(f).items()}
        clips = os.path.join(takes, 'clips')
    else:
        with open(os.path.join(takes, 'clips.js'), encoding='utf8') as f: ids = dict(re.findall(r'"([^"]+)":"(\w+)"', f.read().split('VOICE_SETS')[0]))
        clips = takes
    memo = os.path.join(takes, 'heard.json') if clips != takes else None; old = {}
    if memo and os.path.exists(memo) and '--all' not in sys.argv:
        with open(memo, encoding='utf8') as f: old = json.load(f)
    todo = [(l['key'], l['text'] if '/' in l['say'] else l['say'], os.path.join(clips, ids[l['key']] + '.mp3')) for l in ls if l['key'] in ids and l['key'] not in SOUNDS and ids[l['key']] not in old]
    with Pool(4, init, (models,)) as p:
        for i, (k, ok, heard) in enumerate(p.imap_unordered(listen, todo, chunksize=8)):
            old[ids[k]] = [ok, heard]
            if i % 200 == 0: print(i, '/', len(todo), flush=True)
    if memo:
        with open(memo, 'w', encoding='utf8') as f: json.dump(old, f, ensure_ascii=False)
    bad = [l for l in ls if l['key'] in ids and l['key'] not in SOUNDS and not old[ids[l['key']]][0]]; by_ear = [l for l in ls if l['key'] in ids and l['key'] in SOUNDS]
    print(f"{sum(l['key'] in ids for l in ls)} lines: {sum(l['key'] in ids for l in ls) - len(bad) - len(by_ear)} heard right, {len(bad)} unsure, {len(by_ear)} letter sounds to listen to yourself, {sum(l['key'] not in ids for l in ls)} without a clip")
    out = takes if memo else '.'
    with open(os.path.join(out, 'unsure.json'), 'w', encoding='utf8') as f: json.dump([l['key'] for l in bad], f)
    with open(os.path.join(out, 'unsure.md'), 'w', encoding='utf8') as f:
        f.write('\n'.join(f"- {l['text']}  heard: {' / '.join(old[ids[l['key']]][1])}  ({', '.join(l['games'])}, {ids[l['key']]}.mp3)" for l in bad) + '\n')


SOUNDS = set('ah buh kuh duh eh fff guh huh ih eye juh lll mmm nnn aw puh kwuh rrr sss tuh uh vvv wuh eks ks yuh zzz'.split())

if __name__ == '__main__':
    main()
