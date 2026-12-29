"""Drawing kit for the old carnival: painted, carved wood. Every part goes through a filter that bevels its edge, adds
grain and rubs a little paint off. Used by make.py."""
import math, random
from pathlib import Path
D = Path(__file__).parent; INK = '#3b1512'
def flt(i, blur, k, seed, gloss=.35, chips=1, grain=.2, dis=3.5):
    return f'''<filter id="{i}" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="{seed}" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="{dis}" xChannelSelector="R" yChannelSelector="G" result="g"/>
<feGaussianBlur in="g" stdDeviation="{blur}" result="b"/><feDiffuseLighting in="b" surfaceScale="{k}" diffuseConstant="1.22" lighting-color="#fff6e6" result="l"><feDistantLight azimuth="232" elevation="56"/></feDiffuseLighting>
<feComposite in="g" in2="l" operator="arithmetic" k1="1" result="m"/>
<feTurbulence type="fractalNoise" baseFrequency=".007 .12" numOctaves="3" seed="{seed+3}" result="gr"/><feColorMatrix in="gr" values="0 0 0 0 .25  0 0 0 0 .08  0 0 0 0 .04  0 0 0 {grain*6} {-grain*2.7}" result="gc"/><feComposite in="gc" in2="g" operator="in" result="gi"/>
<feTurbulence type="fractalNoise" baseFrequency=".05 .09" numOctaves="4" seed="{seed+9}" result="ch"/><feColorMatrix in="ch" values="0 0 0 0 .88  0 0 0 0 .72  0 0 0 0 .5  0 0 0 26 -19.6" result="cc"/><feComposite in="cc" in2="g" operator="in" result="ci"/>
<feSpecularLighting in="b" surfaceScale="{k}" specularConstant="{gloss}" specularExponent="18" lighting-color="#fffbe8" result="s"><feDistantLight azimuth="232" elevation="48"/></feSpecularLighting><feComposite in="s" in2="g" operator="in" result="si"/>
<feMerge><feMergeNode in="m"/><feMergeNode in="gi"/>{'<feMergeNode in="ci"/>' if chips else ''}<feMergeNode in="si"/></feMerge></filter>'''
DEFS = flt('wd', 5, 6, 3) + flt('ws', 2.4, 3, 11, chips=0, grain=.22, dis=2) + flt('br', 3, 5, 5, gloss=1.1, chips=0, grain=.12, dis=1) + '''
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter><filter id="gl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>
<linearGradient id="brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a16"/><stop offset=".25" stop-color="#ffe49a"/><stop offset=".5" stop-color="#d79a2b"/><stop offset=".8" stop-color="#9a6416"/><stop offset="1" stop-color="#5e3a0c"/></linearGradient>
<linearGradient id="brassv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".45" stop-color="#dba136"/><stop offset="1" stop-color="#7a4d10"/></linearGradient>
<radialGradient id="gold" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff2b8"/><stop offset=".4" stop-color="#f3bf4a"/><stop offset="1" stop-color="#a5681a"/></radialGradient>
<radialGradient id="silver" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c9ccd0"/><stop offset="1" stop-color="#737a86"/></radialGradient>'''
def cr(pts, closed=True, t=.5):
    """a smooth path through points"""
    n = len(pts); d = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(n if closed else n - 1):
        g = lambda k: pts[k % n] if closed else pts[max(0, min(n - 1, k))]
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2); q = t / 3 * 2
        d += f'C{b[0]+(c[0]-a[0])*q/2:.1f} {b[1]+(c[1]-a[1])*q/2:.1f} {c[0]-(e[0]-b[0])*q/2:.1f} {c[1]-(e[1]-b[1])*q/2:.1f} {c[0]:.1f} {c[1]:.1f}'
    return d + ('Z' if closed else '')
def limb(pts, ws):
    """a tapering limb along a line"""
    L, R = [], []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; w = ws[i]
        L.append((x - dy / l * w, y + dx / l * w)); R.append((x + dy / l * w, y - dx / l * w))
    return cr(L + R[::-1])
def p(d, f='none', s=INK, w=4, x=''): return f'<path d="{d}" fill="{f}" ' + (f'stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" ' if s else '') + x + '/>'
def e(x, y, rx, ry=None, f='none', s=INK, w=4, x_='' ): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{rx if ry is None else ry}" fill="{f}" ' + (f'stroke="{s}" stroke-width="{w}" ' if s else '') + x_ + '/>'
def r(x, y, w, h, rr=0, f='none', s=INK, sw=4, x_=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rr}" fill="{f}" ' + (f'stroke="{s}" stroke-width="{sw}" ' if s else '') + x_ + '/>'
def W(b, f='wd', t=''): return f'<g filter="url(#{f})"' + (f' transform="{t}"' if t else '') + f'>{b}</g>'
def T(b, t): return f'<g transform="{t}">{b}</g>'
_c = [0]
def clip(d, b): _c[0] += 1; return f'<clipPath id="c{_c[0]}"><path d="{d}"/></clipPath><g clip-path="url(#c{_c[0]})">{b}</g>'
def star(cx, cy, R, q=.45, n=5, rot=-90): return 'M' + 'L'.join(f'{cx+math.cos(math.radians(rot+i*180/n))*(R if i%2==0 else R*q):.1f} {cy+math.sin(math.radians(rot+i*180/n))*(R if i%2==0 else R*q):.1f}' for i in range(2 * n)) + 'Z'
def scroll(x, y, s=1, fl=1, c='#f3c55a', w=5): return p(f'M{x} {y}c{22*s*fl} {-6*s} {34*s*fl} {14*s} {20*s*fl} {24*s}c{-12*s*fl} {7*s} {-22*s*fl} {-8*s} {-12*s*fl} {-14*s}', 'none', c, w)
def rose(x, y, q, c='#e8604f', c2='#b32c2a', leaf='#3f8f6a'):
    b = ''.join(p(f'M{x+math.cos(a)*q*.7:.1f} {y+math.sin(a)*q*.7:.1f}q{math.cos(a+.6)*q:.1f} {math.sin(a+.6)*q:.1f} {math.cos(a)*q*1.1:.1f} {math.sin(a)*q*1.1:.1f}q{math.cos(a+2.6)*q*.7:.1f} {math.sin(a+2.6)*q*.7:.1f} {-math.cos(a)*q*1.1:.1f} {-math.sin(a)*q*1.1:.1f}', leaf, None) for a in (.3, 2.4, 4.4))
    return b + e(x, y, q, f=c, s=None) + p(f'M{x-q*.5} {y}a{q*.5} {q*.5} 0 1 1 {q*.8} {q*.3}M{x-q*.1} {y+q*.1}a{q*.25} {q*.25} 0 1 1 {q*.3} {-q*.2}M{x-q*.8} {y+q*.3}a{q} {q} 0 0 0 {q*1.5} {q*.1}', 'none', c2, q * .2)
def out(name, w, h, b, pre=''): (D / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{DEFS}{pre}</defs>{b}</svg>')
