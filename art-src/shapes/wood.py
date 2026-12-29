"""Turned, sanded, painted wood: grain, a chamfered edge that catches the light, paint rubbed off at the corners, a visible thickness."""
import colorsys, math, random
_n = 0
def rgb(h):
    h = h.lstrip('#'); h = ''.join(c * 2 for c in h) if len(h) == 3 else h
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def hexc(c): return '#%02X%02X%02X' % tuple(max(0, min(255, round(v))) for v in c)
def mix(a, b, t): return hexc([x + (y - x) * t for x, y in zip(rgb(a), rgb(b))])
def shade(c, t=.3):
    h, l, s = colorsys.rgb_to_hls(*[v / 255 for v in rgb(c)]); return hexc([v * 255 for v in colorsys.hls_to_rgb(h, l * (1 - t), s)])
def light(c, t=.3): return mix(c, '#FFF6E0' if rgb(c) != (rgb(c)[0],) * 3 else '#FFFFFF', t)
def nid(p='w'):
    global _n; _n += 1; return f'{p}{_n}'
def E(cx, cy, rx, ry=None):
    ry = ry or rx; k = .5523
    return f'M{cx-rx} {cy} C{cx-rx} {cy-ry*k} {cx-rx*k} {cy-ry} {cx} {cy-ry} C{cx+rx*k} {cy-ry} {cx+rx} {cy-ry*k} {cx+rx} {cy} C{cx+rx} {cy+ry*k} {cx+rx*k} {cy+ry} {cx} {cy+ry} C{cx-rx*k} {cy+ry} {cx-rx} {cy+ry*k} {cx-rx} {cy}Z'
def B(x, y, w, h, r=8): r = min(r, w / 2, h / 2); return f'M{x+r} {y} L{x+w-r} {y} Q{x+w} {y} {x+w} {y+r} L{x+w} {y+h-r} Q{x+w} {y+h} {x+w-r} {y+h} L{x+r} {y+h} Q{x} {y+h} {x} {y+h-r} L{x} {y+r} Q{x} {y} {x+r} {y}Z'
def W(d, col, t=9, ch=7, grain=.5, ang=0, wear=.55, seed=None, bare='#E9C48D', tr='', inner='', shadow=0, freq=(.012, .13)):
    """d: outline; t: thickness seen under it; ch: chamfer; wear: how much paint is rubbed off the edge (0 for bare wood)"""
    seed = seed if seed is not None else _n * 7 % 97 + 1; g, c, gr, f, wf = nid(), nid(), nid(), nid(), nid(); grey = len(set(rgb(col))) == 1
    dk = '#2A1405' if not grey else '#000'
    s = f'''<defs><clipPath id="{c}"><path d="{d}"/></clipPath><linearGradient id="{g}" x1=".1" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="{light(col,.2)}"/><stop offset=".5" stop-color="{col}"/><stop offset="1" stop-color="{shade(col,.13)}"/></linearGradient>
<filter id="{gr}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="{freq[0]} {freq[1]}" numOctaves="3" seed="{seed}"/><feColorMatrix values="0 0 0 0 {.16 if not grey else 0} 0 0 0 0 {.07 if not grey else 0} 0 0 0 0 {.02 if not grey else 0} 3.4 0 0 0 -1.55"/></filter>
<filter id="{f}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="{ch*.33}"/></filter>
<filter id="{wf}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="{seed+3}" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 {-5.6+wear*1.2}" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>'''
    if shadow: q = nid(); s += f'<defs><filter id="{q}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="{shadow*.6}"/></filter></defs><path d="{d}" transform="translate({shadow*.5} {t+shadow*.7})" fill="#3A1C06" opacity=".4" filter="url(#{q})"/>'
    if t:
        for i in range(int(t), 0, -2): s += f'<path d="{d}" transform="translate(0 {i})" fill="{shade(col,.42 if i < t-1 else .55)}"/>'
    s += f'<path d="{d}" fill="url(#{g})"/><g clip-path="url(#{c})">{inner}<g transform="rotate({ang} 150 150)"><rect x="-400" y="-400" width="2400" height="1400" filter="url(#{gr})" opacity="{grain}"/></g>'
    if wear: s += f'<path d="{d}" fill="none" stroke="{bare if not grey else "#C8C8C8"}" stroke-width="{ch*1.7}" filter="url(#{wf})" opacity=".95"/>'
    s += f'<path d="{d}" fill="none" stroke="{dk}" stroke-width="{ch*1.3}" opacity=".38" transform="translate({-ch*.42} {-ch*.5})" filter="url(#{f})"/><path d="{d}" fill="none" stroke="#fff" stroke-width="{ch*1.1}" opacity=".6" transform="translate({ch*.42} {ch*.5})" filter="url(#{f})"/></g>'
    return f'<g transform="{tr}">{s}</g>' if tr else s
def paint(d, col, a=1, tr=''): return f'<path d="{d}" fill="{col}" opacity="{a}"' + (f' transform="{tr}"' if tr else '') + '/>'
def line(d, col, w, a=1, extra=''): return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{a}" {extra}/>'
def soft(d, col, b=6, a=.5): f = nid(); return f'<defs><filter id="{f}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="{b}"/></filter></defs><path d="{d}" fill="{col}" opacity="{a}" filter="url(#{f})"/>'
def grp(tr, body): return f'<g transform="{tr}">{body}</g>'
def svg(w, h, body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>'
def rounded(pts, r):
    """polygon with sanded corners"""
    n = len(pts); s = ''
    for i in range(n):
        p0, p, p1 = pts[i-1], pts[i], pts[(i+1) % n]
        def to(a, b, q): l = math.dist(a, b); q = min(q, l / 2.2); return (a[0] + (b[0]-a[0]) * q / l, a[1] + (b[1]-a[1]) * q / l)
        a, b = to(p, p0, r), to(p, p1, r); s += f'{"L" if i else "M"}{a[0]:.1f} {a[1]:.1f} Q{p[0]:.1f} {p[1]:.1f} {b[0]:.1f} {b[1]:.1f} '
    return s + 'Z'
