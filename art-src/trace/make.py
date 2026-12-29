#!/usr/bin/env python3
"""Writes the Letter Trace crayon art: python3 art-src/trace/make.py, then python3 tools/art/pack.py trace"""
import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import wax
from doodles import A
OUT = Path(__file__).parent
for n, (f, w, h) in A.items(): (OUT / f'{n}.svg').write_text(wax.svg(n, f, w, h))
(OUT / 'eyes.json').write_text(json.dumps(wax.EYES))
print(len(A), 'pictures')
# ---------------- paper, ground, header and buttons
from wax import *
import random
def big(name, w, h, body, wax_=True, seed='7', k=1):
    d = DEFS.replace('SEED', seed) + f'<filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".5 .7" numOctaves="3" seed="5"/><feColorMatrix values="0 0 0 0 .48  0 0 0 0 .4  0 0 0 0 .3  0 0 1.4 0 -.62"/></filter><filter id="blot" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>'
    (OUT / f'bg-{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{round(w * k)}" height="{round(h * k)}" viewBox="0 0 {w} {h}"><defs>{d}</defs>' + (f'<g filter="url(#wax)">{body}</g>' if wax_ else body) + '</svg>')
def rub(d, c, x0, y0, x1, y1, a=-48, gap=13, w=11, base=.42, out=7):
    wax._c[2] += 1; i = f'b{wax._c[2]}'
    return f'<clipPath id="{i}"><path d="{d}"/></clipPath><g clip-path="url(#{i})"><rect x="{x0 - 9}" y="{y0 - 9}" width="{x1 - x0 + 18}" height="{y1 - y0 + 18}" fill="{mix(c, PAPER, base)}"/>{hatch(c, a, x0, y0, x1, y1, gap, w)}{hatch(dk(c, .16), a + 9, x0, y0, x1, y1, gap * 3, w * .5).replace("stroke=", "opacity=%c.45%c stroke=" % (34, 34))}</g>' + (f'<path d="{d}" fill="none" stroke="{dk(c)}" stroke-width="{out}" stroke-linejoin="round"/>' if out else '')
wax._c[1] = random.Random(5); q = random.Random(8)
big('paper', 1000, 640, '<rect width="1000" height="640" fill="#fffaec"/><path d="M0 0H1000V640H0Z" fill="none" stroke="#ecdcb6" stroke-width="22" filter="url(#blot)"/><rect width="1000" height="640" filter="url(#grain)" opacity=".2"/><path d="M748 0 C742 200 760 420 750 640" stroke="#eadfc2" stroke-width="3" fill="none" opacity=".8"/>', False, k=.7)
def hill(y, amp, c, ph, W=1600, H=250, a=-60): d = 'M-10 %d ' % (H + 10) + ' '.join(f'L{x} {y - amp * (math.sin(x / W * 2 * math.pi * 3 + ph) + .5 * math.sin(x / W * 2 * math.pi * 5 + ph * 2)):.0f}' for x in range(-10, W + 11, 20)) + f' L{W + 10} {H + 10}Z'; return rub(d, c, 0, 0, W, H, a, 12, 9, .35, 6)
g = hill(62, 22, '#a6d65c', .4) + hill(96, 15, '#62ba4e', 2, a=48)
for i in range(46): x = q.uniform(10, 1590); y = q.uniform(92, 118); g += l(f'M{x:.0f} {y:.0f} l{q.uniform(-7, -2):.0f} -17 M{x + 5:.0f} {y:.0f} l1 -21 M{x + 10:.0f} {y:.0f} l{q.uniform(3, 9):.0f} -16', '#2f8c3c', 4)
for i in range(20): x = i * 80 + q.uniform(6, 60); y = q.uniform(80, 114); g += ''.join(f'<path d="{ov(x + math.cos(t) * 6, y + math.sin(t) * 6, 4.6, 4.6)}" fill="{q.choice(("#ff77a2", "#fff", "#ff8d2e", "#a06ad8"))}"/>' for t in (0, 1.26, 2.5, 3.8, 5)) + dot(x, y, 4, '#ffc928')
g += rub('M-10 128 H1610 V260 H-10Z', '#a9a5bd', 0, 120, 1600, 250, 4, 11, 9, .4, 0) + l('M-6 128 H1606', '#6d6888', 7) + l('M-6 244 H1606', '#6d6888', 7) + ''.join(l(f'M{x} 232 h38', '#fff3b8', 8) for x in range(14, 1600, 80))
big('ground', 1600, 250, g, k=.8)
big('cover', 1280, 110, rub('M-20 -20 H1300 V130 H-20Z', '#2f6fd0', 0, 0, 1280, 110, -40, 13, 11, .3, 0) + ''.join(f'<path d="{star(x, y, r, r * .45, a0=a)}" fill="none" stroke="#ffd95a" stroke-width="5" stroke-linejoin="round" opacity=".85"/>' for x, y, r, a in ((520, 40, 20, -80), (640, 78, 13, -100), (760, 30, 16, -70), (890, 72, 19, -95), (420, 82, 12, -85))) + l('M560 86 q14 -16 28 0 t28 0 M690 40 q14 -16 28 0 t28 0 M820 28 q14 -16 28 0 t28 0', '#9fd0ff', 5), k=.62)
big('dock', 1280, 160, rub('M-20 -20 H1300 V180 H-20Z', '#ffb62e', 0, 0, 1280, 160, -46, 14, 12, .3, 0) + l('M0 16 ' + ' '.join(f'q16 14 32 0' for _ in range(41)), '#e4572e', 9), k=.62)
S_ = 'M10 12 C50 6 118 10 160 9 C166 30 162 56 164 74 C120 80 56 74 9 78 C6 56 12 34 10 12Z'
big('scrap', 172, 86, f'<path d="{S_}" fill="#fffdf6"/>' + l(S_, '#4a6fb8', 5))
big('scrapon', 172, 86, rub(S_, '#ffe14a', 0, 0, 172, 86, base=.35, gap=12, w=9, out=0) + l(S_, '#c2410c', 7))
big('disc', 100, 100, f'<path d="{ov(50, 50, 43, 43, .02)}" fill="#fffdf6"/>' + l(ov(50, 50, 43, 43, .03), '#e4572e', 7))
big('ring', 64, 48, '<path d="M32 30 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0" fill="#26407c"/><path d="M27 34 C18 24 20 2 32 2 C44 2 44 18 38 28" fill="none" stroke="#5f6680" stroke-width="8" stroke-linecap="round"/><path d="M27 34 C18 24 20 2 32 2 C44 2 44 18 38 28" fill="none" stroke="#d9deea" stroke-width="4" stroke-linecap="round"/>', False)
for i, c in enumerate(('#ffcf3e', '#7fd48c', '#7cc6f2', '#c79df0', '#ff9dbb')): big(f'rub{i}', 170, 170, rub('M12 16 C60 8 116 14 158 12 C164 56 156 112 160 156 C110 162 58 156 11 160 C6 110 14 62 12 16Z', c, 0, 0, 170, 170, base=.45, out=8))
K = 'M14 18 C250 8 520 20 746 12 C752 170 742 360 750 506 C520 514 240 504 10 510 C6 350 18 180 14 18Z'
big('card', 760, 524, f'<path d="{K}" fill="#fffef8"/>' + l(K, '#4a6fb8', 7) + l('M30 34 q10 -10 22 -4 M716 30 q12 4 10 18 M28 488 q4 10 18 8 M724 480 q0 14 -14 14', '#e4572e', 6))
big('tape', 300, 66, '<path d="M4 6 L10 14 L3 22 L10 30 L3 38 L10 46 L4 60 L296 58 L290 48 L297 40 L290 32 L297 24 L290 14 L296 5Z" fill="#f6e2a4"/><path d="M4 6 L10 14 L3 22 L10 30 L3 38 L10 46 L4 60 L296 58 L290 48 L297 40 L290 32 L297 24 L290 14 L296 5Z" fill="#fff" opacity=".25"/><path d="M12 18 H288 M12 34 H288 M12 48 H288" stroke="#d9bf74" stroke-width="2" opacity=".5"/><rect width="300" height="66" filter="url(#grain)" opacity="0"/>', False)
# the home tile: the page itself, an A road with the car on it, and friends
def pc(n, x, y, k, r=0): f, w, h = A[n]; wax._c[0] = 'tile'; wax._c[1] = random.Random(n); return f'<g transform="translate({x} {y}) rotate({r}) scale({k}) translate({-w / 2} {-h / 2})">{f()}</g>'
road = 'M250 402 L330 84 L410 402 M282 296 H380'
t = '<rect width="640" height="480" fill="#fff9ea"/>' + ''.join(f'<path d="M0 {y} H640" stroke="#9cc3ea" stroke-width="3"/>' for y in (84, 164, 244, 324)) + '<path d="M58 0 V480" stroke="#f08ba0" stroke-width="3"/>'
t += rub('M-10 420 C120 380 260 424 420 396 C520 382 600 404 660 392 V500 H-10Z', '#62ba4e', 0, 370, 640, 490, 48, 12, 9, .35, 6)
t += ''.join(f'<path d="{road}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>' for c, w, x in (('#6d6888', 74, ''), ('#c6c2d4', 60, ''), ('#fff3b8', 6, 'stroke-dasharray="16 18"'))) + '<path d="M250 402 L304 188" fill="none" stroke="#ee3b46" stroke-width="50" stroke-linecap="round"/><path d="M250 402 L304 188" fill="none" stroke="#ff8a90" stroke-width="10" stroke-linecap="round" stroke-dasharray="60 26"/>'
t += pc('car', 308, 170, .42, 14) + pc('sun', 96, 92, .66) + pc('dragon', 520, 336, .78) + pc('girl', 104, 336, .72) + pc('cat', 206, 420, .5) + pc('rocket', 566, 128, .66, 18) + pc('apple', 446, 116, .44, -8) + pc('c_red', 420, 446, .9, -8) + pc('c_blue', 96, 456, .8, 6)
(OUT / 'tile.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"><defs>{DEFS.replace("SEED", "4")}</defs><g filter="url(#wax)">{t}</g></svg>')
