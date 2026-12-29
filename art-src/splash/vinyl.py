"""Glossy vinyl: turns a flat silhouette into a soft, lit, wet-looking bath toy. Light comes from the top left (the window)."""
import colorsys
_n = 0
def rgb(h):
    h = h.lstrip('#'); h = ''.join(c * 2 for c in h) if len(h) == 3 else h
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def hexc(c): return '#%02X%02X%02X' % tuple(max(0, min(255, round(v))) for v in c)
def mix(a, b, t): A, B = rgb(a), rgb(b); return hexc([x + (y - x) * t for x, y in zip(A, B)])
def shade(c, t=.35):
    """darker and richer, never grey: shadows on vinyl pick up the colour"""
    r, g, b = [v / 255 for v in rgb(c)]; h, l, s = colorsys.rgb_to_hls(r, g, b)
    h2 = h - .035 * t if .08 < h < .2 else h + .02 * t
    return hexc([v * 255 for v in colorsys.hls_to_rgb(h2 % 1, l * (1 - t), min(1, s * 1.05))])
def light(c, t=.35): return mix(c, '#FFFDF2', t)
def nid(p='i'):
    global _n; _n += 1; return f'{p}{_n}'
def E(cx, cy, rx, ry=None, rot=0):
    ry = ry or rx; k = .5523; p = f'M{cx-rx} {cy} C{cx-rx} {cy-ry*k} {cx-rx*k} {cy-ry} {cx} {cy-ry} C{cx+rx*k} {cy-ry} {cx+rx} {cy-ry*k} {cx+rx} {cy} C{cx+rx} {cy+ry*k} {cx+rx*k} {cy+ry} {cx} {cy+ry} C{cx-rx*k} {cy+ry} {cx-rx} {cy+ry*k} {cx-rx} {cy}Z'
    return (p, f'rotate({rot} {cx} {cy})') if rot else p
def V(d, col, r=26, hi=None, lo=None, box=None, gloss=(), rim=True, shadow=0, tr='', deep=.5, inner='', bounce='#BFF6F0'):
    """one vinyl part. d: path; r: how round it is (px of soft edge); gloss: [(cx,cy,rx,ry,rot,alpha)] wet highlights; inner: drawings painted on it"""
    if isinstance(d, tuple): d, tr = d[0], (tr + ' ' + d[1]).strip()
    g, c, f1, f2 = nid('g'), nid('c'), nid('f'), nid('f'); hi, lo = hi or light(col, .3), lo or shade(col, .22)
    s = f'''<defs><linearGradient id="{g}" x1=".18" y1=".04" x2=".78" y2="1"><stop offset="0" stop-color="{hi}"/><stop offset=".45" stop-color="{col}"/><stop offset="1" stop-color="{lo}"/></linearGradient>
<clipPath id="{c}"><path d="{d}"/></clipPath><filter id="{f1}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="{r*.5}"/></filter><filter id="{f2}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="{r*.2}"/></filter></defs>'''
    if shadow: s += f'<path d="{d}" fill="{shade(col,.6)}" opacity=".38" transform="translate({shadow*.5} {shadow})" filter="url(#{f2})"/>'
    s += f'<path d="{d}" fill="url(#{g})"/><g clip-path="url(#{c})">{inner}<path d="{d}" fill="none" stroke="{shade(col,.52)}" stroke-width="{r*1.5}" opacity="{deep}" transform="translate({-r*.42} {-r*.5})" filter="url(#{f1})"/>'
    s += f'<path d="{d}" fill="none" stroke="{shade(col,.5)}" stroke-width="{max(2,r*.14)}" opacity=".55" filter="url(#{f2})"/>'
    if rim: s += f'<path d="{d}" fill="none" stroke="{bounce}" stroke-width="{r*.34}" opacity=".5" transform="translate({-r*.1} {-r*.12})" filter="url(#{f2})" clip-path="url(#{c})"/>' if False else ''
    s += f'<path d="{d}" fill="none" stroke="#fff" stroke-width="{r*.5}" opacity=".62" transform="translate({r*.3} {r*.34})" filter="url(#{f2})"/></g>'
    for q in gloss: s += G(*q)
    return f'<g transform="{tr}">{s}</g>' if tr else s
def G(cx, cy, rx, ry, rot=-30, a=.9):
    """wet highlight: a soft halo with a crisp heart"""
    f = nid('f')
    return f'<defs><filter id="{f}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="{ry*.45}"/></filter></defs><g transform="rotate({rot} {cx} {cy})"><ellipse cx="{cx}" cy="{cy}" rx="{rx*1.25}" ry="{ry*1.35}" fill="#fff" opacity="{a*.5}" filter="url(#{f})"/><path d="{E(cx,cy,rx,ry)}" fill="#fff" opacity="{a}"/></g>'
def soft(d, col, b=6, a=.5): f = nid('f'); return f'<defs><filter id="{f}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="{b}"/></filter></defs><path d="{d}" fill="{col}" opacity="{a}" filter="url(#{f})"/>'
def line(d, col, w, a=1, extra=''): return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{a}" {extra}/>'
def P(d, col, a=1, tr=''): return f'<path d="{d}" fill="{col}" opacity="{a}"{f" transform={chr(34)}{tr}{chr(34)}" if tr else ""}/>'
def svg(w, h, body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>'
def metal(d, r=14, tone=('#FFF3C4', '#E3B24A', '#8F5A17', '#F2CE74'), ang=(0, 0, 1, 0), gloss=()):
    """polished brass: hard bands of light and dark instead of a soft turn"""
    g, c, f = nid('g'), nid('c'), nid('f'); a, b, e, h = tone
    s = f'''<defs><linearGradient id="{g}" x1="{ang[0]}" y1="{ang[1]}" x2="{ang[2]}" y2="{ang[3]}"><stop offset="0" stop-color="{b}"/><stop offset=".14" stop-color="{a}"/><stop offset=".3" stop-color="{b}"/><stop offset=".62" stop-color="{e}"/><stop offset=".78" stop-color="{shade(e,.12)}"/><stop offset=".9" stop-color="{h}"/><stop offset="1" stop-color="{b}"/></linearGradient>
<clipPath id="{c}"><path d="{d}"/></clipPath><filter id="{f}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="{r*.25}"/></filter></defs><path d="{d}" fill="url(#{g})"/>
<g clip-path="url(#{c})"><path d="{d}" fill="none" stroke="#5B3208" stroke-width="{r*.8}" opacity=".5" transform="translate({-r*.2} {-r*.25})" filter="url(#{f})"/><path d="{d}" fill="none" stroke="#FFFBE6" stroke-width="{r*.3}" opacity=".8" transform="translate({r*.14} {r*.16})" filter="url(#{f})"/></g>'''
    return s + ''.join(G(*q) for q in gloss)
