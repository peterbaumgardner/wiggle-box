#!/usr/bin/env python3
"""Writes the Word Builder art: python3 art-src/words/make.py, then python3 tools/art/pack.py words"""
import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit
from animals import A
import things
OUT = Path(__file__).parent
for n, (f, w, h, k) in A.items(): (OUT / f'{n}.svg').write_text(kit.svg(n, f, w, h, **k))
(OUT / 'eyes.json').write_text(json.dumps(kit.EYES))
print(len(A), 'pictures')
import scene
for i, n in enumerate(('jungle', 'farm', 'house', 'park', 'sea')): (OUT / f'bg-{i}{n}.svg').write_text(scene.slice_(i))
import props
for n, (f, w, h, k) in props.Q.items(): (OUT / f'x-{n}.svg').write_text(kit.svg('x-' + n, f, w, h, **k))
(OUT / 'eyes.json').write_text(json.dumps(kit.EYES))
# the home tile: a corner of the picture with a handful of big stickers and three blocks
def tile():
    P = kit; pan = scene.panorama()
    def st(n, x, y, k, r=0): f, w, h, _ = A[n]; return f'<g transform="translate({x} {y}) rotate({r}) scale({k})"><g filter="url(#cut)"><g transform="translate({-w / 2} {-h})">{f()}</g></g></g>'
    blocks = ''.join(f'<g transform="translate({x} {y}) rotate({r}) scale(.92)">{props.Q["block%d" % c][0]()}<text x="75" y="112" text-anchor="middle" font-family="\'Baloo 2\'" font-weight="800" font-size="104" fill="#2a1838" stroke="#2a1838" stroke-width="3">{t}</text></g>' for t, x, y, r, c in (('C', 26, 334, -7, 0), ('A', 164, 342, 4, 2), ('T', 300, 332, -3, 4)))
    s = f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"><defs>{kit.DEFS}{scene.SDEFS}</defs><g transform="translate(-1090 -120) scale(.94)">{pan}</g>'
    s = s.replace('translate(-1090 -120)', 'translate(-1130 -130)')
    return s + st('sun', 548, 172, .56, 8) + st('bee', 96, 142, .52, -10) + st('bus', 494, 338, .82, 2) + st('frog', 482, 196, .5, -4) + st('hat', 236, 118, .42, -8) + st('cat', 236, 338, .86, 0) + blocks + st('fish', 548, 452, .62, -10) + '</svg>'
(OUT / 'tile.svg').write_text(tile())
