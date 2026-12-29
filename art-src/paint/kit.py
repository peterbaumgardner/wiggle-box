"""Drawing kit for the messy studio: thick, brushy paint for the stamps and glossy wet paint, wood and glass for the desk."""
import math, random
from pathlib import Path
D = Path(__file__).parent; INK = '#2b2440'
def imp(i, seed, blur=3.2, dis=6, rel=4.4, br='.02 .16'):
    return f'''<filter id="{i}" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="{seed}" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="{dis}" xChannelSelector="R" yChannelSelector="G" result="g"/>
<feTurbulence type="fractalNoise" baseFrequency="{br}" numOctaves="3" seed="{seed+4}" result="n0"/><feColorMatrix in="n0" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.4 0 0 0 -.7" result="n"/><feGaussianBlur in="g" stdDeviation="{blur}" result="b"/><feComposite in="b" in2="n" operator="arithmetic" k1=".2" k2=".6" result="h"/>
<feDiffuseLighting in="h" surfaceScale="{rel}" diffuseConstant="1.2" lighting-color="#fffdf5" result="l"><feDistantLight azimuth="238" elevation="57"/></feDiffuseLighting><feComposite in="g" in2="l" operator="arithmetic" k1="1.04" result="m"/>
<feSpecularLighting in="h" surfaceScale="{rel}" specularConstant=".5" specularExponent="22" lighting-color="#fff" result="s"><feDistantLight azimuth="238" elevation="52"/></feSpecularLighting><feComposite in="s" in2="g" operator="in" result="si"/><feMerge><feMergeNode in="m"/><feMergeNode in="si"/></feMerge></filter>'''
def wet(i, blur, k, sp, ex, seed=2, dis=0):
    return f'''<filter id="{i}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="{seed}" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="{dis}" xChannelSelector="R" yChannelSelector="G" result="g"/><feGaussianBlur in="g" stdDeviation="{blur}" result="b"/>
<feDiffuseLighting in="b" surfaceScale="{k}" diffuseConstant="1.2" lighting-color="#fffaf0" result="l"><feDistantLight azimuth="238" elevation="56"/></feDiffuseLighting><feComposite in="g" in2="l" operator="arithmetic" k1="1.02" result="m"/><feSpecularLighting in="b" surfaceScale="{k}" specularConstant="{sp}" specularExponent="{ex}" lighting-color="#fff" result="s"><feDistantLight azimuth="238" elevation="50"/></feSpecularLighting><feComposite in="s" in2="g" operator="in" result="si"/><feMerge><feMergeNode in="m"/><feMergeNode in="si"/></feMerge></filter>'''
DEFS = imp('im', 3) + imp('is', 8, 1.8, 3, 3.4) + imp('iv', 5, 3, 4, 5, '.16 .018') + wet('wt', 7, 11, 1.1, 34, dis=3) + wet('ob', 5, 6, .55, 20) + wet('os', 2.2, 3, .5, 18) + '''<filter id="sh" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="wood" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05 .006" numOctaves="4" seed="5" result="t"/><feColorMatrix in="t" values="0 0 0 0 .3 0 0 0 0 .13 0 0 0 0 .04 0 0 0 2.4 -1.05" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="q"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="q"/></feMerge></filter>
<linearGradient id="metal" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#7f8894"/><stop offset=".22" stop-color="#f4f7fa"/><stop offset=".5" stop-color="#b8c0ca"/><stop offset=".78" stop-color="#e9edf1"/><stop offset="1" stop-color="#737c88"/></linearGradient>
<linearGradient id="hand" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#b8793a"/><stop offset=".3" stop-color="#f0bd78"/><stop offset="1" stop-color="#9c5d28"/></linearGradient>'''
def cr(pts, closed=True):
    n = len(pts); d = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(n if closed else n - 1):
        g = lambda k: pts[k % n] if closed else pts[max(0, min(n - 1, k))]
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2); d += f'C{b[0]+(c[0]-a[0])/6:.1f} {b[1]+(c[1]-a[1])/6:.1f} {c[0]-(e[0]-b[0])/6:.1f} {c[1]-(e[1]-b[1])/6:.1f} {c[0]:.1f} {c[1]:.1f}'
    return d + ('Z' if closed else '')
def limb(pts, ws):
    L, R = [], []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; w = ws[i] if hasattr(ws, '__len__') else ws
        L.append((x - dy / l * w, y + dx / l * w)); R.append((x + dy / l * w, y - dx / l * w))
    return cr(L + R[::-1])
def p(d, f='none', s=None, w=4, x=''): return f'<path d="{d}" fill="{f}" ' + (f'stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" ' if s else '') + x + '/>'
def L(d, s=INK, w=5, x=''): return p(d, 'none', s, w, x)
def e(x, y, rx, ry=None, f='none', x_=''): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{rx if ry is None else ry}" fill="{f}" {x_}/>'
def r(x, y, w, h, rr=0, f='none', x_=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rr}" fill="{f}" {x_}/>'
def F(b, f='im'): return f'<g filter="url(#{f})">{b}</g>'
def T(b, t): return f'<g transform="{t}">{b}</g>'
def mir(b, cx=100): return b + T(b, f'translate({2*cx} 0) scale(-1 1)')
_c = [0]
def clip(d, b): _c[0] += 1; return f'<clipPath id="c{_c[0]}"><path d="{d}"/></clipPath><g clip-path="url(#c{_c[0]})">{b}</g>'
def star(cx, cy, R, q=.45, n=5, rot=-90): return 'M' + 'L'.join(f'{cx+math.cos(math.radians(rot+i*180/n))*(R if i%2==0 else R*q):.1f} {cy+math.sin(math.radians(rot+i*180/n))*(R if i%2==0 else R*q):.1f}' for i in range(2 * n)) + 'Z'
def eye(x, y, q=9): return e(x, y, q * .85, q, INK) + e(x + q * .3, y - q * .35, q * .32, f='#fff')
def eyes(y=95, d=26, q=10, cx=100): return eye(cx - d, y, q) + eye(cx + d, y, q)
def smile(x=100, y=128, w=14, h=10, s=INK, q=5): return L(f'M{x-w} {y}Q{x} {y+h*1.6} {x+w} {y}', s, q)
def blush(y=118, d=44, cx=100, c='#ff6f6f'): return e(cx - d, y, 11, 8, c, 'opacity=".5"') + e(cx + d, y, 11, 8, c, 'opacity=".5"')
def out(name, w, h, b, pre=''): (D / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{DEFS}{pre}</defs>{b}</svg>')
