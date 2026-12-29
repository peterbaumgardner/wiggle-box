"""Shared drawing kit for the sticker art: every shape gets a tone-on-tone edge, a shaded side and a lit side (light from
the upper left); the whole picture gets a die-cut white border. eye() also records where eyes are, so the game can move them."""
import re, colorsys
EYES = {}; _cur = [None, 300, 300]
def mix(a, b, k):
    a, b = [c if len(c) == 7 else '#' + ''.join(x * 2 for x in c[1:]) for c in (a, b)]
    a, b = [tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) for c in (a, b)]
    return '#%02x%02x%02x' % tuple(round(a[i] + (b[i] - a[i]) * k) for i in range(3))
def dk(c, k=.38): return mix(c, '#2a1440', k)
def lt(c, k=.4): return mix(c, '#fff6d8', k)
def P(d, f, s=None, w=4, sh=1, o=1, x=''):
    s = s or dk(f)
    st = f' stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' if w else ''
    return f'<path d="{d}" fill="{f}"{st}{" filter=%curl(#sh)%c" % (34, 34) if sh else ""}{f" opacity=%c{o}%c" % (34, 34) if o != 1 else ""} {x}/>'
def F(d, f, o=1): return P(d, f, w=0, sh=0, o=o)
def L(d, c, w=4, o=1): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{f" opacity=%c{o}%c" % (34, 34) if o != 1 else ""}/>'
def T(d, c, w): return f'<g filter="url(#sh)">{L(d, dk(c), w + 7)}{L(d, c, w)}</g>'
def E(x, y, rx, ry, f, r=0, w=4, sh=1, o=1, s=None):
    st = f' stroke="{s or dk(f)}" stroke-width="{w}"' if w else ''
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}"{st}{" filter=%curl(#sh)%c" % (34, 34) if sh else ""}{f" transform=%crotate({r} {x} {y})%c" % (34, 34) if r else ""}{f" opacity=%c{o}%c" % (34, 34) if o != 1 else ""}/>'
def e(x, y, rx, ry, f, r=0, o=1): return E(x, y, rx, ry, f, r, 0, 0, o)
def R(x, y, w, h, r, f, a=0, ew=4, sh=1, s=None, o=1):
    st = f' stroke="{s or dk(f)}" stroke-width="{ew}"' if ew else ''
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}"{st}{" filter=%curl(#sh)%c" % (34, 34) if sh else ""}{f" transform=%crotate({a} {x + w / 2} {y + h / 2})%c" % (34, 34) if a else ""}{f" opacity=%c{o}%c" % (34, 34) if o != 1 else ""}/>'
def r_(x, y, w, h, r, f, a=0, o=1): return R(x, y, w, h, r, f, a, 0, 0, None, o)
def G(s, t): return f'<g transform="{t}">{s}</g>'
def mir(s, cx=150): return s + G(s, f'translate({2 * cx} 0) scale(-1 1)')
INK = '#2a1838'
def eye(x, y, r=10, lid='#ffffff', white='#ffffff', look=(.18, .1)):
    EYES.setdefault(_cur[0], []).append([x, y, r, lid])
    px, py = x + r * look[0], y + r * look[1]
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{white}" stroke="{INK}" stroke-width="{max(2.2, r * .2):.1f}"/><circle cx="{px}" cy="{py}" r="{r * .62:.1f}" fill="{INK}"/><circle cx="{px - r * .22}" cy="{py - r * .26}" r="{r * .24:.1f}" fill="#fff"/>'
def smile(x, y, w=14, h=8, c=INK, sw=4): return L(f'M{x - w} {y} Q{x} {y + h * 2} {x + w} {y}', c, sw)
def grin(x, y, w=16, h=16): return P(f'M{x - w} {y} Q{x} {y + 4} {x + w} {y} Q{x + w * .7} {y + h * 1.5} {x} {y + h * 1.5} Q{x - w * .7} {y + h * 1.5} {x - w} {y}Z', '#7a1f3d', INK, 3.5, 0) + F(f'M{x - w * .55} {y + h * 1.05} Q{x} {y + h * .55} {x + w * .55} {y + h * 1.05} Q{x} {y + h * 1.65} {x - w * .55} {y + h * 1.05}Z', '#ff7a90')
def blush(x, y, r=9, c='#ff6f8d'): return e(x, y, r * 1.25, r * .8, c, 0, .5)
def shine(x, y, rx, ry, a=-30, o=.75): return e(x, y, rx, ry, '#ffffff', a, o)
def star(x, y, R_, r, n=5, a0=-90):
    import math
    return 'M' + ' L'.join(f'{x + math.cos(math.radians(a0 + i * 180 / n)) * (r if i % 2 else R_):.1f} {y + math.sin(math.radians(a0 + i * 180 / n)) * (r if i % 2 else R_):.1f}' for i in range(2 * n)) + 'Z'
DEFS = '''<filter id="sh" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
<feOffset in="SourceAlpha" dx="-8" dy="-10" result="a"/><feComposite in="SourceAlpha" in2="a" operator="out" result="b"/><feGaussianBlur in="b" stdDeviation="3.2" result="b2"/><feFlood flood-color="#3b0f5a" flood-opacity=".34"/><feComposite in2="b2" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="dark"/>
<feOffset in="SourceAlpha" dx="6" dy="8" result="c"/><feComposite in="SourceAlpha" in2="c" operator="out" result="d"/><feGaussianBlur in="d" stdDeviation="2" result="d2"/><feFlood flood-color="#fff7d0" flood-opacity=".5"/><feComposite in2="d2" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="light"/>
<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dark"/><feMergeNode in="light"/></feMerge></filter>
<filter id="cut" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="6" result="b"/><feComponentTransfer in="b" result="m"><feFuncA type="linear" slope="22" intercept="-1.0"/></feComponentTransfer>
<feFlood flood-color="#fffdf7"/><feComposite in2="m" operator="in" result="white"/>
<feOffset in="m" dx="1.5" dy="4" result="mo"/><feGaussianBlur in="mo" stdDeviation="2.2" result="mb"/><feFlood flood-color="#2a1440" flood-opacity=".38"/><feComposite in2="mb" operator="in" result="shd"/>
<feMerge><feMergeNode in="shd"/><feMergeNode in="white"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'''
def svg(name, fn, w=300, h=300, cut=True, pad=18):
    _cur[0] = name
    body = fn() if callable(fn) else fn
    if name in EYES: EYES[name] = [[round((x + pad) / (w + 2 * pad), 4), round((y + pad) / (h + 2 * pad), 4), round(r / (w + 2 * pad), 4), l] for x, y, r, l in EYES[name]]
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w + 2 * pad}" height="{h + 2 * pad}" viewBox="{-pad} {-pad} {w + 2 * pad} {h + 2 * pad}"><defs>{DEFS}</defs><g{" filter=%curl(#cut)%c" % (34, 34) if cut else ""}>{body}</g></svg>'
