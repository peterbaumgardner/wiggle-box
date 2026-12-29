#!/usr/bin/env python3
"""Draws every picture of the Clay table (atoms). Run: python3 make.py, then tools/art/pack.py atoms --quality 72.
clay(path, colour) turns any silhouette into a puffy lump of plasticine: the filter blurs the shape into a height map,
adds kneading lumps, and lights it from the top left. prints() presses fingerprints into it."""
import math, random, os
R = random.Random(11); HERE = os.path.dirname(os.path.abspath(__file__)); N = [0]
RED, CHAR, BLU, WHT = '#ee5a55', '#5d6473', '#4f7cf2', '#f7f1e6'
YEL, GRN, ORG, PNK, PUR, TEAL, BRN, CRM, INK = '#f3bd3f', '#7bb661', '#ee8a45', '#ef8fa6', '#9a7fd1', '#4fb3ac', '#a5744c', '#f3e3c3', '#33272a'
def flt(i, blur, scale, rough, disp=7, spec=.55, bf='.018'):
    return f'''<filter id="{i}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="{bf}" numOctaves="2" seed="5" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="{disp}" xChannelSelector="R" yChannelSelector="G" result="s"/>
<feGaussianBlur in="s" stdDeviation="{blur}" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="ba"/>
<feTurbulence type="fractalNoise" baseFrequency=".022 .03" numOctaves="3" seed="8" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 {rough} 0 0 0 0" result="ta"/>
<feComposite in="ba" in2="ta" operator="arithmetic" k1="1" k2=".8" result="h"/>
<feDiffuseLighting in="h" surfaceScale="{scale}" diffuseConstant="1.18" lighting-color="#fff6e8" result="d"><feDistantLight azimuth="235" elevation="56"/></feDiffuseLighting>
<feSpecularLighting in="h" surfaceScale="{scale*.8}" specularConstant="{spec}" specularExponent="14" lighting-color="#fffaf0" result="sp"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting>
<feComposite in="s" in2="d" operator="arithmetic" k1="1.02" k2=".06" result="m"/><feComposite in="m" in2="sp" operator="arithmetic" k2="1" k3=".5" result="m2"/><feComposite in="m2" in2="s" operator="in"/></filter>'''
DEFS = '<defs><radialGradient id="ball" cx=".36" cy=".28" r=".82"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity=".08"/><stop offset=".6" stop-color="#200" stop-opacity="0"/><stop offset="1" stop-color="#1a0508" stop-opacity=".5"/></radialGradient><radialGradient id="ballw" cx=".36" cy=".28" r=".82"><stop offset=".45" stop-color="#5a3a28" stop-opacity="0"/><stop offset="1" stop-color="#5a3a28" stop-opacity=".42"/></radialGradient>' + flt('c0', 26, 40, .05) + flt('c1', 14, 28, .07) + flt('c2', 7, 14, .08, 5) + flt('c3', 3.5, 7, .06, 3) + flt('flat', 5, 9, .5, 9, .2, '.01') + '''
<filter id="b4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter><filter id="b9" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter><filter id="b30" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30"/></filter></defs>'''
P = {}
def save(name, w, h, body, vb=None):
    P[name] = body; x, y = vb or (-w / 2, -h / 2)
    open(os.path.join(HERE, name + '.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{x} {y} {w} {h}">{DEFS}{body}</svg>\n')
G = lambda b, x=0, y=0, k=1, a=0, f=1: f'<g transform="translate({x} {y}) rotate({a}) scale({k*f} {k})">{b}</g>'
def ci(x, y, r, ry=None): ry = ry or r; return f'M{x-r:.1f} {y:.1f}A{r:.1f} {ry:.1f} 0 1 1 {x+r:.1f} {y:.1f}A{r:.1f} {ry:.1f} 0 1 1 {x-r:.1f} {y:.1f}Z'
def rr(x, y, w, h, r=8):
    r = min(r, w / 2, h / 2); return f'M{x+r:.1f} {y:.1f}H{x+w-r:.1f}Q{x+w:.1f} {y:.1f} {x+w:.1f} {y+r:.1f}V{y+h-r:.1f}Q{x+w:.1f} {y+h:.1f} {x+w-r:.1f} {y+h:.1f}H{x+r:.1f}Q{x:.1f} {y+h:.1f} {x:.1f} {y+h-r:.1f}V{y+r:.1f}Q{x:.1f} {y:.1f} {x+r:.1f} {y:.1f}Z'
def po(pts): return 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in pts) + 'Z'
def star(x, y, R1, R2, n=5, rot=-90): return po([(x + math.cos(math.radians(rot + i * 180 / n)) * (R2 if i % 2 else R1), y + math.sin(math.radians(rot + i * 180 / n)) * (R2 if i % 2 else R1)) for i in range(n * 2)])
def clay(d, col, f='c1', extra=''):
    if extra: N[0] += 1; extra = f'<clipPath id="e{N[0]}"><path d="{d}"/></clipPath><g clip-path="url(#e{N[0]})">{extra}</g>'
    return f'<g filter="url(#{f})"><path d="{d}" fill="{col}" stroke="{col}" stroke-width="4" stroke-linejoin="round"/>{extra}</g>'
def coil(d, col, w=14, f='c3'): return f'<g filter="url(#{f})"><path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/></g>'
def prints(x, y, r, a=0, op=.2, n=7):
    """a fingerprint: nested loops pressed in, a dark groove and a light lip each"""
    s = ''
    for i in range(n):
        q = r * (i + 1) / n; p = f'M{-q*.62:.1f} {r*.95:.1f}Q{-q*.75:.1f} {-q*1.05:.1f} 0 {-q*1.1:.1f}Q{q*.75:.1f} {-q*1.05:.1f} {q*.62:.1f} {r*.95:.1f}'
        s += f'<path d="{p}" stroke="#2a1208" stroke-opacity="{op}" stroke-width="{r*.055:.1f}"/><path d="{p}" stroke="#fff" stroke-opacity="{op*1.1:.2f}" stroke-width="{r*.04:.1f}" transform="translate({r*.045:.1f} {r*.05:.1f})"/>'
    N[0] += 1; return f'<g transform="translate({x} {y}) rotate({a})"><clipPath id="k{N[0]}"><path d="{ci(0,0,r*.78,r)}"/></clipPath><g clip-path="url(#k{N[0]})" fill="none">{s}</g></g>'
def shd(x, y, rx, ry, op=.3): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#4a2c12" opacity="{op}" filter="url(#b9)"/>'
def lump(r, seed, k=.05):
    q = random.Random(seed); pts = [(math.cos(i * .628) * r * (1 + q.uniform(-k, k)), math.sin(i * .628) * r * (1 + q.uniform(-k, k))) for i in range(10)]; s = ''
    for i in range(10):
        a, b = pts[i], pts[(i + 1) % 10]; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); s += (f'M{m[0]:.1f} {m[1]:.1f}' if i == 0 else ''); c = pts[(i + 2) % 10]; e = ((b[0] + c[0]) / 2, (b[1] + c[1]) / 2); s += f'Q{b[0]:.1f} {b[1]:.1f} {e[0]:.1f} {e[1]:.1f}'
    return s + 'Z'
# ------------------------------------------------ atoms: r = 118 in a 270 box. Two hand-rolled versions each
for s, c, ck in [('H', WHT, '#f3a7a0'), ('O', RED, '#ffb09a'), ('C', CHAR, '#c97f86'), ('N', BLU, '#f39ac0')]:
    for v in (1, 2):
        op = .13 if s == 'H' else .2
        save(f'atom-{s}{v}', 270, 270, clay(lump(116, ord(s) + v * 7), c, 'c0') + f'<circle cx="-5" cy="-5" r="109" fill="url(#ball{"w" if s=="H" else ""})"/>' + (prints(-60, 56, 34, 38, op) + prints(66, -50, 30, -30, op) if v == 1 else prints(58, 58, 34, -28, op) + prints(-22, -78, 26, 80, op)) + ''.join(clay(ci(x, 14, 15, 11), ck, 'c3') for x in (-66, 66)))
    save(f'hand-{s}', 76, 84, clay('M-14 30Q-18 14 -26 4Q-34 -6 -24 -10Q-18 -12 -14 -6Q-22 -28 -10 -30Q0 -31 0 -14Q2 -34 12 -30Q22 -26 16 -6Q26 -18 30 -8Q32 6 18 18L14 30Z', c, 'c3'))
save('ballsh', 200, 200, '<defs><radialGradient id="s1" cx=".36" cy=".30" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".28" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a0f05" stop-opacity=".5"/></radialGradient></defs><circle r="96" fill="url(#s1)"/>' + prints(34, 40, 34, -30, .22) + prints(-46, 44, 24, 40, .16))
if __name__ == '__main__':
    exec(open(os.path.join(HERE, 'make_scene.py')).read()); print('ok')
