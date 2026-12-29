# Drawing kit for the monster diner: soft "puppet workshop" shading (filters) and hand-laid fur strokes.
import math, random
from pathlib import Path
OUT = Path(__file__).parent
def f(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def hexrgb(h): h = h.lstrip('#'); return [int(h[i:i+2], 16) for i in (0, 2, 4)]
def mix(a, b, t): A, B = hexrgb(a), hexrgb(b); return '#%02x%02x%02x' % tuple(int(round(max(0, min(255, x + (y - x) * t)))) for x, y in zip(A, B))
def ramp(cols, t):
    t = max(0, min(.9999, t)) * (len(cols) - 1); i = int(t); return mix(cols[i], cols[i + 1], t - i)
def smooth(pts, closed=True, k=.18):
    n = len(pts); P = lambda i: pts[i % n] if closed else pts[max(0, min(n - 1, i))]
    d = 'M%s %s' % (f(pts[0][0]), f(pts[0][1]))
    for i in range(n if closed else n - 1):
        a, b, c, e = P(i - 1), P(i), P(i + 1), P(i + 2)
        d += 'C%s %s %s %s %s %s' % tuple(f(v) for v in (b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k, c[0], c[1]))
    return d + ('Z' if closed else '')
def poly(pts, k=.18, m=10):
    n = len(pts); o = []
    for i in range(n):
        a, b, c, e = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        p1 = (b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k); p2 = (c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k)
        for j in range(m):
            t = j / m; u = 1 - t
            o.append(tuple(u**3 * b[q] + 3*u*u*t * p1[q] + 3*u*t*t * p2[q] + t**3 * c[q] for q in (0, 1)))
    return o
def inside(pg, x, y):
    r = False; j = len(pg) - 1
    for i in range(len(pg)):
        (xi, yi), (xj, yj) = pg[i], pg[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: r = not r
        j = i
    return r
def fur(pts, cols, root, step=17, ln=46, wd=9, grav=.55, seed=1, light=(-.55, -.75), patch=None, stripe=None, curl=.35, lines=True):
    """Fur: tapered strokes laid from the outside in, tips outward and down. cols: dark -> light ramp."""
    R = random.Random(seed); pg = poly(pts); xs = [p[0] for p in pg]; ys = [p[1] for p in pg]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    S = []; y = y0
    while y < y1 + step:
        x = x0 + R.random() * step
        while x < x1 + step:
            px, py = x + R.uniform(-.45, .45) * step, y + R.uniform(-.45, .45) * step
            if inside(pg, px, py): S.append((px, py))
            x += step
        y += step * .82
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; rx, ry = (x1 - x0) / 2, (y1 - y0) / 2
    out = []
    def key(p): return -math.hypot((p[0] - root[0]) / rx, (p[1] - root[1]) / ry * (1 if p[1] > root[1] else 1.6))
    S.sort(key=key)
    for px, py in S:
        dx, dy = (px - root[0]) / rx, (py - root[1]) / ry; d = math.hypot(dx, dy) or 1
        dx, dy = dx / d, dy / d + grav * (1 if py > root[1] - ry * .1 else .25); a = math.atan2(dy, dx) + R.uniform(-.28, .28)
        L = ln * R.uniform(.7, 1.25); w = wd * R.uniform(.7, 1.2); bend = R.uniform(-curl, curl) * L
        nx, ny = (px - cx) / rx, (py - cy) / ry; lit = .52 - (nx * -light[0] + ny * -light[1]) * .42 - .12 * (nx * nx) + R.uniform(-.13, .13)
        ex = min(1, max(0, (math.hypot(nx, ny) - .8) * 2)); lit -= ex * .12
        c = cols
        if patch and patch[0](px, py): c = patch[1]
        if stripe and stripe[0](px, py): c = stripe[1]
        ux, uy = math.cos(a), math.sin(a); vx, vy = -uy, ux; tx, ty = px + ux * L + vx * bend, py + uy * L + vy * bend; mx, my = px + ux * L * .5 + vx * bend * .1, py + uy * L * .5 + vy * bend * .1
        out.append((round(lit * 11) / 11, c, 'M%d %dQ%d %d %d %dQ%d %d %d %dz' % (px - vx * w * .5, py - vy * w * .5, mx - vx * w * .62, my - vy * w * .62, tx, ty, mx + vx * w * .62, my + vy * w * .62, px + vx * w * .5, py + vy * w * .5)))
    s = '<path d="%s" fill="%s"/>' % (smooth(pts), cols[0]) + '<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="%s"/>' % (root[0], root[1], step * 2.4, step * 1.8, cols[2]); i = 0; band = max(40, len(out) // 26)
    while i < len(out):
        g = {}
        for lit, c, d in out[i:i + band]: g.setdefault(ramp(c, lit), []).append(d)
        ks = list(g); R.shuffle(ks)
        s += ''.join('<path d="%s" fill="%s"/>' % (''.join(g[k]), k) for k in ks); i += band
    return s
def vol(i, s, dark='#3a1030', da=.5, hi='#fffbe8', ha=.6):
    """a filter that turns any flat shape into something round: shade inside bottom right, light inside top left"""
    return f'''<filter id="{i}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="{s}" result="b"/><feOffset in="b" dx="{-s*1.1}" dy="{-s*1.3}" result="o"/>
<feComposite in="SourceAlpha" in2="o" operator="out" result="sh"/><feFlood flood-color="{dark}" flood-opacity="{da}"/><feComposite in2="sh" operator="in" result="shc"/>
<feOffset in="b" dx="{s*.7}" dy="{s*.9}" result="o2"/><feComposite in="SourceAlpha" in2="o2" operator="out" result="hs"/><feFlood flood-color="{hi}" flood-opacity="{ha}"/><feComposite in2="hs" operator="in" result="hc"/>
<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="hc"/><feMergeNode in="shc"/></feMerge></filter>'''
DEFS = vol('v1', 5) + vol('v2', 11) + vol('v3', 22, da=.55) + vol('y1', 5, '#a83a00', .55, '#fffde0', .7) + vol('y2', 11, '#a83a00', .5, '#fffde0', .7) + vol('y3', 22, '#b04000', .55, '#fffde0', .7) + vol('vm', 9, '#0d2a33', .55, '#ffffff', .9) + '''
<filter id="bl4"><feGaussianBlur stdDeviation="4"/></filter><filter id="bl8"><feGaussianBlur stdDeviation="8"/></filter><filter id="bl16" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="felt" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".55 .4" numOctaves="2" seed="8" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0 0 0 -.38" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="gg"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gg"/></feMerge></filter>
<linearGradient id="chrome" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#c9dbe2"/><stop offset=".45" stop-color="#7f98a6"/><stop offset=".52" stop-color="#43596a"/><stop offset=".6" stop-color="#dfe9ec"/><stop offset=".85" stop-color="#a9bcc6"/><stop offset="1" stop-color="#5b7080"/></linearGradient>
<linearGradient id="chromeh"><stop offset="0" stop-color="#5b7080"/><stop offset=".14" stop-color="#eef5f7"/><stop offset=".3" stop-color="#9fb4c0"/><stop offset=".5" stop-color="#fff"/><stop offset=".68" stop-color="#93a9b6"/><stop offset=".86" stop-color="#e3ecef"/><stop offset="1" stop-color="#4c6070"/></linearGradient>'''
MADE = []
def save(name, w, h, body, defs=''):
    (OUT / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{DEFS}{defs}</defs>{body}</svg>'); MADE.append(name)
def P(d, fill, x=''): return f'<path d="{d}" fill="{fill}" {x}/>'
def E(cx, cy, rx, ry, fill, x=''): return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}" {x}/>'
def S(d, col, w, x=''): return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
def G(body, x=''): return f'<g {x}>{body}</g>'
def shine(d, a=.75, w=10): return S(d, '#fff', w, f'opacity="{a}"')
