"""Crayon kit: every shape is a wobbly outline gone over twice and a zigzag of wax rubbed inside it, with the paper's
tooth showing through. eye() records where eyes are so the game can make them look around."""
import random, math
EYES = {}; _c = ['', random.Random(1), 0]
PAPER = '#fffaf0'; INK = '#3b3350'
def hx(c): c = c if len(c) == 7 else '#' + ''.join(x * 2 for x in c[1:]); return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def mix(a, b, k): a, b = hx(a), hx(b); return '#%02x%02x%02x' % tuple(round(a[i] + (b[i] - a[i]) * k) for i in range(3))
def dk(c, k=.42): return mix(c, '#2a2050', k)
def J(v, j): return v + _c[1].uniform(-j, j)
def hatch(c, a, x0=-20, y0=-20, x1=320, y1=320, gap=11, w=9):
    """one long back-and-forth rub across the box, at angle a"""
    cx, cy, R = (x0 + x1) / 2, (y0 + y1) / 2, math.hypot(x1 - x0, y1 - y0) / 2; pts = []; t = -R; s = 1; ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
    while t < R:
        for q in ((-R, R) if s > 0 else (R, -R)): u, v = J(q, 4), t + J(0, 2.6); pts.append((cx + u * ca - v * sa, cy + u * sa + v * ca)); t += gap / 2
        s = -s
    return f'<path d="M{" L".join(f"{x:.0f} {y:.0f}" for x, y in pts)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round"/>'
def C(d, f, s=None, a=None, w=6, o=1):
    """a shape: rubbed fill and a double outline"""
    _c[2] += 1; i = f'k{_c[2]}'; a = _c[1].choice((-52, -40, 38, 50)) if a is None else a; s = s or dk(f)
    r = f'<clipPath id="{i}"><path d="{d}"/></clipPath><g clip-path="url(#{i})"><rect x="-40" y="-40" width="400" height="400" fill="{mix(f, PAPER, .5)}"/>{hatch(f, a)}{hatch(dk(f, .2), a + 8, gap=30, w=5).replace("stroke=", "opacity=%c.5%c stroke=" % (34, 34))}</g>'
    return f'<g opacity="{o}">{r}</g>' + (l(d, s, w) if w else '')
def l(d, c=INK, w=6):
    """a line gone over twice"""
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="{c}" stroke-width="{w * .55:.1f}" stroke-linecap="round" stroke-linejoin="round" opacity=".8" transform="translate({J(0, 2.2):.1f} {J(0, 2.2):.1f}) rotate({J(0, .8):.2f} 150 150)"/>'
def ov(x, y, rx, ry, j=.035, r=0):
    """a hand-drawn round: never quite closes the same way"""
    n = 9; p = []
    for i in range(n): a = i * 2 * math.pi / n; k = 1 + _c[1].uniform(-j, j); u, v = math.cos(a) * rx * k, math.sin(a) * ry * k; t = math.radians(r); p.append((x + u * math.cos(t) - v * math.sin(t), y + u * math.sin(t) + v * math.cos(t)))
    d = f'M{(p[0][0] + p[-1][0]) / 2:.1f} {(p[0][1] + p[-1][1]) / 2:.1f}'
    for i in range(n): q = p[(i + 1) % n]; d += f' Q{p[i][0]:.1f} {p[i][1]:.1f} {(p[i][0] + q[0]) / 2:.1f} {(p[i][1] + q[1]) / 2:.1f}'
    return d + 'Z'
def O(x, y, rx, ry, f, s=None, a=None, w=6, r=0): return C(ov(x, y, rx, ry, r=r), f, s, a, w)
def dot(x, y, r, c=INK): return f'<path d="{ov(x, y, r, r, .1)}" fill="{c}"/>'
def G(s, t): return f'<g transform="{t}">{s}</g>'
def eye(x, y, r=12, lid=PAPER):
    EYES.setdefault(_c[0], []).append([x, y, r, mix(lid, PAPER, .22)]); return f'<path d="{ov(x, y, r, r, .05)}" fill="#ffffff" stroke="{INK}" stroke-width="{max(3, r * .28):.1f}"/>' + dot(x + r * .15, y + r * .1, r * .5)
def eyes2(x, y, g=20, r=12, lid=PAPER): return eye(x - g, y, r, lid) + eye(x + g, y, r * J(1, .08), lid)
def smile(x, y, w=16, h=12, c=INK, sw=5): return l(f'M{x - w} {y} C{x - w * .5} {y + h * 1.4} {x + w * .5} {y + h * 1.4} {x + w} {y - 1}', c, sw)
def cheek(x, y, r=11): return f'<g opacity=".7">{l(f"M{x - r} {y - r * .5} l{r * 2} {r * .3} l{-r * 2} {r * .3} l{r * 1.9} {r * .3}", "#ff7f97", 4.5)}</g>'
def star(x, y, R, r, n=5, a0=-90): return 'M' + ' L'.join(f'{x + math.cos(math.radians(a0 + i * 180 / n)) * (r if i % 2 else R):.1f} {y + math.sin(math.radians(a0 + i * 180 / n)) * (r if i % 2 else R):.1f}' for i in range(2 * n)) + 'Z'
DEFS = '''<filter id="wax" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="SEED" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="g"/>
<feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="2" seed="3" result="t"/><feDisplacementMap in="g" in2="t" scale="6" xChannelSelector="G" yChannelSelector="R" result="g2"/>
<feColorMatrix in="t" values="0 0 0 0 1  0 0 0 0 .98  0 0 0 0 .94  0 0 5.5 0 -3.05" result="s"/><feComposite in="s" in2="g2" operator="in" result="s2"/>
<feMerge><feMergeNode in="g2"/><feMergeNode in="s2"/></feMerge></filter>'''
def svg(name, fn, w, h, pad=10):
    _c[0] = name; _c[1] = random.Random(name); _c[2] = 0; b = fn()
    if name in EYES: EYES[name] = [[round((x + pad) / (w + 2 * pad), 4), round((y + pad) / (h + 2 * pad), 4), round(r / (w + 2 * pad), 4), c] for x, y, r, c in EYES[name]]
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w + 2 * pad}" height="{h + 2 * pad}" viewBox="{-pad} {-pad} {w + 2 * pad} {h + 2 * pad}"><defs>{DEFS.replace("SEED", str(len(name) + ord(name[0])))}</defs><g filter="url(#wax)">{b}</g></svg>'
