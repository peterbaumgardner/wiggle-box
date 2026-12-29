#!/usr/bin/env python3
"""Draws every picture of Number Forge: chunky facets, lit warm from the furnace on the left and soot-blue from the right.
python3 art-src/forge/make.py   (needs numpy)"""
import math, random, re, sys
from pathlib import Path
import numpy as np
D = Path(__file__).parent; INK = '#0e0a17'
def hx(c): c = c.lstrip('#'); return np.array([int(c[i:i+2], 16) for i in (0, 2, 4)], float)
def css(v): return '#%02x%02x%02x' % tuple(int(max(0, min(255, x))) for x in v)
# ---------------------------------------------------------------- shapes
def cr(pts, n=7):
    """a smooth closed line through the points"""
    P = [np.array(p, float) for p in pts]; o = []; N = len(P)
    for i in range(N):
        a, b, c, d = P[i-1], P[i], P[(i+1) % N], P[(i+2) % N]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)))
    return o
def ell(x, y, rx, ry, n=22, a0=0): return [(x+math.cos(a0+k*2*math.pi/n)*rx, y+math.sin(a0+k*2*math.pi/n)*ry) for k in range(n)]
def rect(x, y, w, h, b=0): return [(x+b, y), (x+w-b, y), (x+w, y+b), (x+w, y+h-b), (x+w-b, y+h), (x+b, y+h), (x, y+h-b), (x, y+b)] if b else [(x, y), (x+w, y), (x+w, y+h), (x, y+h)]
def tube(pts, ws):
    """a tapering limb along a line"""
    L, R = [], []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i-1)], pts[min(len(pts)-1, i+1)]; dx, dy = b[0]-a[0], b[1]-a[1]; l = math.hypot(dx, dy) or 1; w = ws[i] if hasattr(ws, '__len__') else ws
        L.append((x-dy/l*w, y+dx/l*w)); R.append((x+dy/l*w, y-dx/l*w))
    return L+R[::-1]
def xf(pts, dx=0, dy=0, s=1, rot=0, sx=None):
    c, q = math.cos(rot), math.sin(rot); sx = s if sx is None else sx; return [(x*sx*c-y*s*q+dx, x*sx*q+y*s*c+dy) for x, y in pts]
def dpath(p): return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x, y in p)+'Z'
def resample(p, step):
    o = []
    for i in range(len(p)):
        a, b = np.array(p[i]), np.array(p[(i+1) % len(p)]); n = max(1, round(np.linalg.norm(b-a)/step))
        o += [tuple(a+(b-a)*k/n) for k in range(n)]
    return o
def inside(P, q):
    x, y = q; r = False; n = len(P)
    for i in range(n):
        (x1, y1), (x2, y2) = P[i], P[i-1]
        if (y1 > y) != (y2 > y) and x < (x2-x1)*(y-y1)/(y2-y1)+x1: r = not r
    return r
def edist(A, B, q):
    q = np.array(q); ab = B-A; t = np.clip(((q-A)*ab).sum(1)/np.maximum((ab**2).sum(1), 1e-9), 0, 1); return np.sqrt((((A+ab*t[:, None])-q)**2).sum(1)).min()
def delaunay(pts):
    P = np.array(pts, float); c = P.mean(0); s = np.ptp(P, axis=0).max()*20+1; P = np.vstack([P, [c+[-s, -s], c+[s, -s], c+[0, s*1.5]]]); n = len(pts); T = [(n, n+1, n+2)]; C = {}
    def circ(t):
        if t not in C:
            (ax, ay), (bx, by), (cx, cy) = P[t[0]], P[t[1]], P[t[2]]; d = 2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by)) or 1e-9
            a, b, e = ax*ax+ay*ay, bx*bx+by*by, cx*cx+cy*cy; ux, uy = (a*(by-cy)+b*(cy-ay)+e*(ay-by))/d, (a*(cx-bx)+b*(ax-cx)+e*(bx-ax))/d; C[t] = (ux, uy, (ax-ux)**2+(ay-uy)**2)
        return C[t]
    for i in range(n):
        x, y = P[i]; bad = [t for t in T if (lambda q: (x-q[0])**2+(y-q[1])**2 < q[2]*(1+1e-9))(circ(t))]; E = {}
        for t in bad:
            for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): k = tuple(sorted(e)); E[k] = E.get(k, 0)+1
        bs = set(bad); T = [t for t in T if t not in bs]+[(a, b, i) for (a, b), m in E.items() if m == 1]
    return [t for t in T if max(t) < n]
W1 = np.array([-.72, .12, .62]); W1 /= np.linalg.norm(W1); C1 = np.array([.45, -.62, .55]); C1 /= np.linalg.norm(C1)
def LP(poly, base, bulge=34, step=26, grid=34, warm=1, cool=1, spec=0, emis=0, jit=.22, out=INK, osw=6, seed=1, at=None, amb=.42, c2=None, inset=None):
    """facets: the outline is filled with triangles, puffed up like a pillow, and every triangle gets one flat colour"""
    rnd = random.Random(seed); B = resample(poly, step); xs = [p[0] for p in B]; ys = [p[1] for p in B]; I = []; R0 = np.array(B); R1 = np.roll(R0, -1, 0)
    y = min(ys)+grid*.5; r = 0
    while y < max(ys):
        x = min(xs)+grid*(.5 if r % 2 else 0)
        while x < max(xs):
            q = (x+rnd.uniform(-.3, .3)*grid, y+rnd.uniform(-.3, .3)*grid)
            if inside(B, q) and edist(R0, R1, q) > grid*.42: I.append(q)
            x += grid
        y += grid*.86; r += 1
    if not I: q = tuple(np.mean(B, 0)); I = [q] if inside(B, q) else []
    pts = [(x+rnd.uniform(-.01, .01), y+rnd.uniform(-.01, .01)) for x, y in B+I]; dm = max([edist(R0, R1, q) for q in I] or [1]); w = inset or dm
    z = [0]*len(B)+[bulge*math.sqrt(min(1, edist(R0, R1, q)/w))*(1+rnd.uniform(-jit, jit)) for q in I]; P3 = np.array([(x, y, k) for (x, y), k in zip(pts, z)]); b0, b1 = hx(base), hx(c2 or base); y0, y1 = min(ys), max(ys); s = ''
    for t in delaunay(pts):
        a, b, c = P3[list(t)]; m = (a+b+c)/3
        if not inside(B, m[:2]): continue
        n = np.cross(b-a, c-a); l = np.linalg.norm(n)
        if l < 1: continue
        n /= l; n = n if n[2] > 0 else -n; k = (m[1]-y0)/max(1, y1-y0); bc = b0*(1-k)+b1*k
        w_ = max(0, n@W1)*warm*1.05; c_ = max(0, n@C1)*cool*.62; col = bc*(amb+emis)+bc*w_*np.array([1.12, .84, .6])+bc*c_*np.array([.62, .82, 1.5])
        if spec: h = max(0, n@np.array([-.33, -.33, .885])); col += 255*spec*h**14*np.array([1, .95, .85]); col += 255*spec*.35*max(0, w_-.5)*np.array([1, .6, .2])
        col *= 1+rnd.uniform(-.05, .05); q = css(col); s += f'<path d="{dpath([a[:2], b[:2], c[:2]])}" fill="{q}" stroke="{q}" stroke-width="1.1" stroke-linejoin="round"/>'
    return (f'<path d="{dpath(poly)}" fill="{out}" stroke="{out}" stroke-width="{osw}" stroke-linejoin="round"/>' if osw else '')+s
def E(x, y, rx, ry=None, f='#000', op=1, st=None, sw=4, ex=''): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry or rx}" fill="{f}" opacity="{op}"'+(f' stroke="{st}" stroke-width="{sw}"' if st else '')+f' {ex}/>'
def P(d, f='none', st=None, sw=4, op=1): return f'<path d="{d}" fill="{f}" opacity="{op}" stroke-linejoin="round" stroke-linecap="round"'+(f' stroke="{st}" stroke-width="{sw}"' if st else '')+'/>'
def G(s, tr): return f'<g transform="{tr}">{s}</g>'
DEFS = '<filter id="b8" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter><filter id="b24" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="24"/></filter><radialGradient id="hot"><stop offset="0" stop-color="#fff6c0"/><stop offset=".35" stop-color="#ffc23d"/><stop offset=".75" stop-color="#ff6a1f"/><stop offset="1" stop-color="#a81e12"/></radialGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffb347" stop-opacity=".85"/><stop offset=".45" stop-color="#ff6a1f" stop-opacity=".32"/><stop offset="1" stop-color="#ff4a10" stop-opacity="0"/></radialGradient>'
def save(name, w, h, body): (D/f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{DEFS}</defs>{body}</svg>')
def shadow(x, y, r): return E(x, y, r, r*.13, '#05030a', .5, ex='filter="url(#b8)"')
def poly(p, f, st=None, sw=4, op=1): return P(dpath(p), f, st, sw, op)
def gem(x, y, r, c): return LP(ell(x, y, r, r, 6, .5), c, 14, 99, 99, spec=.7, osw=5, emis=.2)
def eye(x, y, rx, ry, c='#ffe27a'): return poly(ell(x, y, rx+6, ry+6, 11), INK)+poly(ell(x, y, rx, ry, 11), c)+poly([(x-rx, y-ry*.2), (x-rx*.6, y-ry*.8), (x, y-ry), (x+rx*.6, y-ry*.8), (x+rx, y-ry*.2), (x, y-ry*.45)], '#c97a1e', op=.55)
def ln(d, sw=8, c=INK): return P(d, 'none', c, sw)

# ---------------------------------------------------------------- the small dragon
def dragon(name, ex, c='#2fa58c', c2='#1c5f78', belly='#ffcf6a'):
    b = shadow(250, 530, 170)
    tail = [(300, 470), (370, 500), (440, 480), (470, 420), (452, 366)]
    b += LP([(452, 380), (420, 352), (430, 310), (456, 280), (486, 306), (494, 348)], '#ff8a2b', 16, 30, 30, seed=3)+LP(tube(tail, [52, 42, 32, 22, 11]), c, 26, 26, 28, c2=c2, seed=4)
    b += LP([(330, 300), (372, 196), (440, 150), (486, 178), (470, 214), (492, 250), (454, 262), (460, 306), (404, 300), (360, 344)], '#ff9a3a', 20, 34, 34, c2='#b83a24', seed=5)+ln('M344 312L440 156M352 312L484 246M362 324L458 302', 5, '#7a2418')
    b += LP(cr([(190, 288), (142, 360), (132, 450), (176, 512), (262, 522), (346, 506), (376, 440), (352, 350), (306, 288)]), c, 60, 26, 36, c2=c2, seed=6)
    b += LP(cr([(196, 320), (164, 390), (172, 470), (214, 508), (264, 502), (292, 450), (284, 380), (258, 322)]), belly, 26, 26, 40, c2='#d98a2c', osw=0, seed=7)+ln('M172 384Q226 404 284 378M166 430Q228 452 292 424M178 474Q230 494 282 470', 5, '#a8601c')
    for x, s in ((158, 8), (318, 9)): b += LP(cr([(x-52, 520), (x-48, 492), (x-6, 478), (x+42, 490), (x+50, 522), (x, 532)]), c, 22, 20, 26, c2=c2, seed=s)+poly([(x-50, 524), (x-36, 506), (x-24, 526)], '#fff0cf', INK, 3)+poly([(x-14, 528), (x, 508), (x+12, 528)], '#fff0cf', INK, 3)+poly([(x+22, 526), (x+34, 506), (x+48, 522)], '#fff0cf', INK, 3)
    if ex in ('happy', 'wow'): arms = [[(168, 356), (112, 330), (86, 280)], [(332, 352), (384, 340), (408, 296)]]
    else: arms = [[(170, 360), (128, 396), (140, 436)], [(328, 358), (358, 402), (330, 440)]]
    for k, a in enumerate(arms): b += LP(tube(a, [26, 22, 18])+[], c, 18, 20, 22, c2=c2, seed=20+k)+LP(ell(*a[-1], 24, 22, 9), c, 14, 18, 20, seed=22+k)
    # crest and horns
    for i, (x, y, s) in enumerate([(306, 96, 40), (336, 142, 38), (346, 192, 34), (340, 240, 28)]): b += LP([(x-12, y-s*.6), (x+s, y-s*.5), (x+2, y+s*.62)], '#ff8a2b', 8, 40, 40, seed=30+i)
    for x0, y0, x1, y1, x2, y2, s in ((150, 74, 116, 20, 130, -18+24, 1), (258, 62, 290, 12, 280, -14+18, 2)): b += LP(tube([(x0, y0), (x1, y1+14), (x2, y2+6)], [24, 14, 3]), '#ffe3a8', 14, 24, 24, c2='#c98a3c', seed=40+s)
    b += LP([(300, 176), (372, 138), (396, 170), (366, 184), (388, 212), (352, 210), (350, 240), (306, 218)], '#ff9a3a', 14, 30, 30, c2='#b83a24', seed=44)
    ch = 14 if ex == 'puff' else 0
    b += LP(cr([(130, 74), (92, 130), (84, 190), (108, 252+ch), (180, 286+ch), (258, 276+ch), (312, 226), (322, 160), (292, 92), (214, 56)]), c, 66, 26, 34, c2=c2, seed=50, amb=.48)
    sn = cr([(66-ch*1.6, 206), (42-ch*1.7, 236), (60-ch*1.8, 272+ch*.6), (124, 290+ch*1.4), (194, 276+ch), (206, 230), (160, 196), (108, 190)])
    b += LP(sn, '#57c7a4', 34, 24, 28, c2='#2a8a86', seed=51, amb=.5)+E(80-ch, 222, 9, 8, INK)+E(116-ch*.6, 216, 9, 8, INK)
    if ex in ('idle', 'blink', 'sly'): b += ln('M64 256Q120 282 196 250', 7)+poly([(92, 264), (104, 286), (116, 268)], '#fff', INK, 3)
    if ex == 'happy': b += poly([(58, 246), (120, 262), (200, 236), (184, 288), (130, 306), (78, 288)], '#5a1020', INK, 7)+poly([(96, 292), (130, 278), (170, 284), (140, 302)], '#ff6b6b')+poly([(76, 254), (88, 274), (100, 260)], '#fff')+poly([(160, 254), (172, 270), (182, 246)], '#fff')
    if ex == 'wow': b += poly(ell(116, 268, 26, 24, 9), '#5a1020', INK, 7)
    if ex == 'blow': b += poly(ell(74, 256, 32, 28, 9), '#ffb02e', INK, 8)+poly(ell(70, 258, 18, 16, 8), '#fff3b0')
    if ex == 'puff': b += poly(ell(58, 262, 10, 9, 7), INK)+E(176, 262, 30, 22, '#ff9a7a', .55)
    for s, x, y, r in ((-1, 134, 146, 34), (1, 226, 136, 40)):
        if ex in ('idle', 'sly'): b += eye(x, y, r, r*1.06)
        if ex == 'sly': b += poly([(x-r-8, y-2), (x-r, y-r*1.2), (x+r, y-r*1.2), (x+r+8, y-2)], c, INK, 6)
        if ex == 'blink': b += ln(f'M{x-r} {y}Q{x} {y+r*.8} {x+r} {y}', 10)
        if ex in ('happy', 'puff'): b += ln(f'M{x-r} {y+12}Q{x} {y-r*1.1} {x+r} {y+12}', 11)
        if ex == 'blow': b += ln(f'M{x-r} {y-r*.7}L{x+r*.7} {y}L{x-r} {y+r*.7}' if s < 0 else f'M{x+r} {y-r*.7}L{x-r*.7} {y}L{x+r} {y+r*.7}', 11)
        if ex == 'wow': b += eye(x, y, r*1.15, r*1.25, '#fff6d8')+E(x-4, y+2, r*.36, r*.42, INK)+E(x-8, y-6, 5, 5, '#fff')
    if ex in ('idle', 'sly'): b += ln('M98 98L150 92M206 82L262 88', 10, '#134a52')
    if ex == 'wow': b += ln('M92 84L146 72M206 62L264 72', 10, '#134a52')
    save(name, 500, 548, b)
for e in ('idle', 'blink', 'happy', 'wow', 'puff', 'blow', 'sly'): dragon('dr-'+e, e)
save('pupil', 60, 74, poly([(30, 4), (44, 24), (46, 44), (30, 70), (14, 44), (16, 24)], INK)+poly([(18, 18), (30, 14), (30, 30), (18, 32)], '#fff'))
save('pupil-o', 60, 60, poly(ell(30, 30, 24, 24, 9), INK)+poly([(14, 16), (28, 11), (30, 26), (16, 30)], '#fff')+E(40, 40, 4, 4, '#fff', .7))

# ---------------------------------------------------------------- the mole smith
def mole(name, ex, c='#8a6a86', c2='#4a3a62'):
    b = shadow(220, 470, 150)
    for x, s in ((150, 1), (292, 2)): b += LP(cr([(x-54, 462), (x-40, 436), (x+6, 430), (x+50, 444), (x+54, 470), (x, 476)]), '#ff9f9a', 18, 20, 26, c2='#c2606e', seed=s)
    b += LP(cr([(218, 40), (140, 66), (96, 140), (80, 260), (88, 380), (140, 446), (220, 456), (304, 446), (354, 380), (360, 260), (340, 140), (296, 64)]), c, 80, 28, 38, c2=c2, seed=3, amb=.5)
    # apron
    b += LP([(130, 296), (308, 296), (336, 350), (330, 440), (220, 462), (110, 440), (106, 350)], '#b5652e', 16, 34, 44, c2='#6e3420', seed=5)+LP(rect(176, 366, 92, 58, 8), '#8f4a24', 10, 40, 40, seed=6, osw=5)+ln('M136 300Q220 330 304 300', 5, '#ffcf80')+ln('M186 380H258', 4, '#ffcf80')
    b += LP([(212, 340), (224, 366), (206, 396), (232, 392), (240, 366), (232, 340)], '#cfd6e8', 8, 40, 40, spec=.4, seed=7, osw=4)
    # muzzle, star nose to the left, big teeth
    b += LP(cr([(96, 206), (70, 238), (92, 278), (160, 292), (232, 276), (246, 232), (196, 200), (140, 192)]), '#e8c6b4', 34, 26, 32, c2='#b88a94', seed=8, amb=.5)
    if ex == 'happy': b += poly([(110, 262), (168, 272), (232, 254), (212, 300), (164, 312), (124, 296)], '#5a1020', INK, 7)
    elif ex == 'wow': b += poly(ell(168, 282, 24, 22, 9), '#5a1020', INK, 7)
    else: b += ln('M112 268Q168 292 226 260', 7)
    if ex != 'wow': b += poly([(146, 272), (144, 300), (164, 302), (165, 276)], '#fff', INK, 4)+poly([(167, 276), (168, 302), (188, 298), (186, 272)], '#fff', INK, 4)
    for k in range(9): a = k*2*math.pi/9; b += LP(xf(ell(0, 0, 9, 20, 7), 92+math.cos(a)*30, 224+math.sin(a)*27, 1, a+math.pi/2), '#ff8f9c', 8, 40, 40, osw=5, seed=k)
    b += LP(ell(92, 224, 26, 24, 9), '#ff6f86', 14, 30, 30, seed=9, spec=.3)
    for s, x in ((-1, 150), (1, 252)):
        if ex == 'idle': b += eye(x, 158, 26, 28, '#fff6d8')
        if ex == 'wow': b += eye(x, 156, 34, 37, '#fff6d8')+E(x-3, 158, 11, 13, INK)+E(x-7, 151, 4, 4, '#fff')
        if ex == 'blink': b += ln(f'M{x-26} 160Q{x} 180 {x+26} 160', 9)
        if ex == 'happy': b += ln(f'M{x-28} 170Q{x} 128 {x+28} 170', 10)
        if ex == 'hit': b += ln(f'M{x-26} 146L{x+14} 160L{x-26} 174' if s < 0 else f'M{x+26} 146L{x-14} 160L{x+26} 174', 10)
    # goggles pushed up
    b += LP([(98, 118), (344, 118), (350, 84), (92, 84)], '#5a3a2a', 8, 40, 40, seed=10)
    for x in (156, 262): b += LP(ell(x, 96, 48, 44, 12), '#e0a63c', 18, 26, 30, spec=.5, seed=11)+poly(ell(x, 96, 32, 29, 10), '#3f6fae', INK, 4)+poly([(x-24, 88), (x-4, 72), (x+8, 74), (x-18, 106)], '#cfeaff', op=.85)
    for i, (x, r) in enumerate(((196, -.5), (216, -.1), (238, .35))): b += LP(xf([(-8, 0), (0, -44), (9, 0)], x, 48, 1, r), c, 6, 60, 60, seed=i, osw=5)
    # the far hand rests on the hip; the near arm holds the hammer (a separate picture)
    b += LP(tube([(340, 270), (392, 310), (356, 352)], [28, 26, 18]), c, 18, 22, 26, c2=c2, seed=12)+LP(ell(344, 356, 30, 26, 9), '#ff9f9a', 14, 20, 24, c2='#c2606e', seed=13)
    save(name, 430, 486, b)
for e in ('idle', 'blink', 'happy', 'wow', 'hit'): mole('mo-'+e, e)
# arm and hammer: turns around the shoulder (330, 330)
b = LP(tube([(330, 330), (270, 300), (196, 262)], [34, 30, 26]), '#8a6a86', 20, 24, 28, c2='#5a4672', seed=1)+LP(tube([(230, 330), (172, 200), (136, 92)], 13), '#c98a4a', 9, 30, 30, c2='#8a5228', seed=2)
b += LP([(36, 74), (56, 30), (170, 0+14), (214, 40), (222, 84), (200, 118), (84, 146), (44, 122)], '#9aa6c8', 30, 34, 36, c2='#4a5478', spec=.5, seed=3)+LP([(36, 74), (44, 122), (84, 146), (92, 100), (56, 34)], '#c8d2ea', 12, 40, 40, spec=.4, seed=4, osw=0)
b += LP(ell(196, 262, 38, 34, 10), '#ff9f9a', 18, 22, 24, c2='#c2606e', seed=5)+ln('M170 250L186 244M168 266L186 262M174 282L190 278', 6, '#a8485a')
save('hammer', 380, 380, b)

# ---------------------------------------------------------------- big things: furnace, anvil, tub, crate, bellows, sign
random.seed(4)
def stones(x0, y0, x1, y1, rows, cw, base, seed, mask=None, amb=.4, tint=None, warm=1):
    r = random.Random(seed); s = ''; h = (y1-y0)/rows
    for k in range(rows):
        x = x0-(cw*.5 if k % 2 else 0)
        while x < x1-6:
            w = cw*r.uniform(.75, 1.3); a, b = max(x, x0), min(x+w, x1); y = y0+k*h
            if b-a > 24 and (not mask or mask((a+b)/2, y+h/2)):
                j = lambda: r.uniform(-5, 5); p = [(a+10+j(), y+4+j()), (b-10+j(), y+5+j()), (b-3, y+h*.5+j()), (b-9+j(), y+h-4+j()), (a+9+j(), y+h-4+j()), (a+3, y+h*.5+j())]; bc = hx(r.choice(base)); 
                if tint: bc = tint(bc, (a+b)/2, y+h/2)
                s += LP(p, css(bc), 20, 60, 46, seed=r.randint(0, 999), osw=0, amb=amb, warm=warm)
            x += w
    return s
arch = [(150, 600)]+[(280+math.cos(a)*130, 400+math.sin(a)*150) for a in np.linspace(math.pi, 2*math.pi, 13)]+[(410, 600)]
out = [(20, 620), (30, 330), (90, 200), (160, 150), (170, 0), (400, 0), (410, 150), (480, 200), (534, 330), (540, 620)]
b = shadow(280, 622, 280)+poly(out, '#191425', INK, 12)+stones(24, 4, 538, 618, 9, 118, ['#6a6480', '#5a5674', '#7a6a7c', '#4e4c6a'], 5, lambda x, y: inside(out, (x-26, y)) and inside(out, (x+26, y)) and not inside([(130, 640), (130, 380), (180, 262), (280, 226), (380, 262), (430, 380), (430, 640)], (x, y)))
b += poly(arch, INK, INK, 26)+f'<path d="{dpath(arch)}" fill="url(#hot)"/>'
for k in range(9):
    a0, a1 = math.pi+k*math.pi/9+.02, math.pi+(k+1)*math.pi/9-.02; q = lambda a, r1, r2: (280+math.cos(a)*r1, 400+math.sin(a)*r2); b += LP([q(a0, 134, 154), q(a0, 184, 208), q((a0+a1)/2, 192, 216), q(a1, 184, 208), q(a1, 134, 154)], ['#8f7f92', '#7a7090', '#a08a90'][k % 3], 18, 40, 40, seed=k, osw=5)
for s in (96, 414):
    for k in range(3): b += LP(rect(s, 404+k*70, 52, 64, 6), ['#8f7f92', '#7a7090', '#a08a90'][k], 16, 40, 40, seed=k+s, osw=5)
b += LP([(60, 592), (500, 592), (524, 632), (36, 632)], '#5a5674', 14, 40, 40, seed=77)+LP([(150, 4), (420, 4), (408, 44), (164, 44)], '#4e4c6a', 14, 40, 40, seed=78)
b += LP([(276, 176), (256, 150), (262, 124), (280, 104), (300, 124), (304, 150)], '#ffcf5a', 10, 40, 40, seed=79, spec=.6)
save('furnace', 560, 640, b)
for k in range(3):
    j = [0, 16, -14][k]
    f1 = [(60, 250), (20, 190), (40+j*.4, 120), (66, 150), (78+j, 60), (110, 110), (140-j, 10), (176, 90), (200+j, 50), (226, 140), (250-j*.4, 116), (272, 190), (232, 250)]; f2 = [(90, 250), (62, 200), (86+j*.4, 150), (108, 176), (140-j*.6, 78), (170, 150), (196+j*.4, 124), (222, 200), (200, 250)]; f3 = [(116, 250), (106, 214), (142-j*.3, 140), (176, 210), (170, 250)]
    save(f'fire{k}', 290, 256, LP(f1, '#ff6a1f', 16, 60, 54, emis=.55, warm=.5, cool=0, osw=0, seed=k)+LP(f2, '#ffae2e', 14, 60, 50, emis=.6, warm=.5, cool=0, osw=0, seed=k+4)+LP(f3, '#fff0a0', 8, 60, 50, emis=.6, warm=.4, cool=0, osw=0, seed=k+8))
top = [(6, 52), (70, 30), (150, 22), (470, 22), (494, 40), (494, 92), (400, 98), (374, 128), (150, 128), (124, 98), (60, 88)]
b = shadow(270, 306, 200)+LP([(124, 250), (170, 222), (200, 170), (196, 120), (344, 120), (340, 170), (372, 222), (420, 250), (430, 304), (112, 304)], '#5f6a90', 40, 40, 44, c2='#343a5c', spec=.25, seed=2)+LP(top, '#8793bc', 34, 44, 40, c2='#4c5680', spec=.35, seed=3)+LP([(70, 30), (150, 22), (470, 22), (494, 40), (150, 46)], '#d5def5', 8, 60, 60, spec=.4, seed=4, osw=0)
b += ''.join(poly(ell(x, 278, 10, 10, 6), '#c9d3ee', INK, 4) for x in (144, 396))
save('anvil', 500, 316, b)
b = shadow(170, 252, 150)+LP([(20, 60), (320, 60), (300, 246), (40, 246)], '#a8683a', 44, 44, 50, c2='#5f3222', seed=1)+ln('M82 72L92 240M140 74L144 244M200 74L196 244M258 72L248 240', 5, '#3a1c14')+LP([(18, 92), (322, 92), (319, 122), (21, 122)], '#8f9ac0', 10, 40, 40, spec=.4, seed=2)+LP([(32, 190), (308, 190), (305, 218), (35, 218)], '#8f9ac0', 10, 40, 40, spec=.4, seed=3)
b += LP(ell(170, 58, 158, 36, 20), '#7a4a2c', 6, 40, 60, seed=4)+poly(ell(170, 58, 134, 26, 16), '#1c4a7a', INK, 5)+poly(ell(170, 62, 126, 20, 14), '#3f9ad0')+poly([(60, 60), (120, 48), (160, 54), (110, 64)], '#a8e4ff')+poly([(190, 70), (250, 60), (276, 64), (220, 76)], '#7fd0f5')
save('tub', 340, 262, b)
b = shadow(150, 236, 136)
for i, (x, y, r, c) in enumerate(((60, 74, -.3, '#ffb02e'), (150, 50, .1, '#ff8a2b'), (226, 76, .4, '#ffd25a'), (108, 60, .5, '#ff7a24'), (190, 66, -.6, '#ffc040'))): b += LP(xf([(-46, 20), (-34, -20), (34, -20), (46, 20)], x+8, y, 1, r), c, 12, 40, 40, emis=.45, cool=.2, seed=i, spec=.3)
b += LP(rect(18, 84, 264, 146, 6), '#9a6236', 20, 50, 50, c2='#5f3222', seed=9)
for k in range(3): b += LP(rect(8, 86+k*50, 284, 42, 5), ['#b5743f', '#a0622f', '#8f5428'][k], 10, 60, 60, seed=10+k)
b += ''.join(LP(rect(x, 80, 26, 154, 4), '#7a8ab0', 8, 40, 40, spec=.4, seed=20+x) for x in (28, 246))
save('crate', 300, 244, b)
def bellows(name, k):
    t = [60, 110][k]; b = shadow(170, 226, 150)+LP([(60, t+20), (250, t+34), (322, 170), (250, 204), (60, 214)], '#c2503a', 24, 34, 44, c2='#6e1f2a', seed=1)
    for q in range(1, 5): b += ln(f'M{60+q*4} {t+20+(194-t)*q/5:.0f}Q160 {t+30+(190-t)*q/5:.0f} 270 {t+44+(170-t)*q/5:.0f}', 6, '#4a1420')
    b += LP([(20, 206), (250, 200), (320, 172), (330, 188), (262, 224), (20, 226)], '#a8683a', 10, 50, 50, seed=2)+LP([(6, t-6), (60, t-4), (250, t+18), (322, 160), (300, 172), (240, t+44), (56, t+24), (6, t+16)], '#c98448', 12, 50, 50, seed=3)+LP([(312, 156), (386, 166), (386, 186), (312, 196)], '#8f9ac0', 10, 40, 40, spec=.4, seed=4)+gem(160, t+12, 16, '#ffcf5a')
    save(name, 390, 240, b)
bellows('bellows-up', 0); bellows('bellows-down', 1)
b = ln('M70 0V60M290 0V60', 16)+ln('M70 0V60M290 0V60', 7, '#8f9ac0')+LP([(16, 60), (344, 54), (352, 100), (342, 196), (18, 202), (8, 104)], '#9a5f36', 22, 60, 60, c2='#6b3a22', seed=1)+LP([(34, 78), (326, 72), (328, 182), (34, 186)], '#f0cf94', 6, 90, 90, c2='#d8a866', seed=2, osw=4, amb=.62, warm=.45, cool=.3, jit=.1)
b += ''.join(poly(ell(x, y, 8, 8, 6), '#d5def5', INK, 4) for x, y in ((28, 72), (332, 68), (28, 190), (332, 186)))
save('sign', 360, 212, b)
save('chain', 40, 200, ''.join(P(f'M20 {4+k*25}a8 11 0 1 1 -.1 0Z' if k % 2 else f'M20 {2+k*25}V{26+k*25}', 'none', INK, 13)+P(f'M20 {4+k*25}a8 11 0 1 1 -.1 0Z' if k % 2 else f'M20 {2+k*25}V{26+k*25}', 'none', '#8f9ac0', 6) for k in range(8)))
b = P('M50 6a16 16 0 1 1 -.1 0Z', 'none', INK, 13)+P('M50 6a16 16 0 1 1 -.1 0Z', 'none', '#8f9ac0', 6)+LP([(22, 60), (50, 34), (78, 60)], '#6a76a0', 10, 40, 40, spec=.3, seed=1)+LP([(20, 60), (80, 60), (88, 140), (12, 140)], '#ffb02e', 14, 60, 40, emis=.5, cool=.1, seed=2)+LP([(38, 134), (34, 100), (50, 70), (66, 100), (62, 134)], '#fff0a0', 8, 40, 40, emis=.6, seed=3, osw=0)+ln('M50 60V140M20 60L12 140M80 60L88 140', 7)+LP([(8, 138), (92, 138), (84, 164), (16, 164)], '#6a76a0', 10, 40, 40, spec=.3, seed=4)
save('lamp', 100, 172, b)
def gear(name, R, n, c):
    p = []; r = R*.78
    for k in range(n):
        a = k*2*math.pi/n; d = math.pi/n
        for t, q in ((-.95, r), (-.6, R), (.6, R), (.95, r)): p.append((R+8+math.cos(a+t*d*.72)*q, R+8+math.sin(a+t*d*.72)*q))
    s = 2*R+16; save(name, s, s, LP(p, c, 18, 30, R*.4, spec=.3, seed=n)+poly(ell(R+8, R+8, R*.3, R*.3, 10), '#1c1728', INK, 6)+''.join(poly(ell(R+8+math.cos(a)*R*.53, R+8+math.sin(a)*R*.53, R*.1, R*.1, 7), INK) for a in np.linspace(0, 2*math.pi, 6)[:-1]))
gear('gear-a', 100, 12, '#c98a3a'); gear('gear-b', 70, 9, '#7a86ae')
# ember imps and a bat
def imp(name, ex):
    b = LP([(26, 150), (14, 100), (34, 60), (46, 82), (66, 14), (92, 66), (108, 40), (128, 98), (120, 148), (72, 166)], '#ff6a1f', 24, 20, 26, emis=.5, cool=.1, seed=1)+LP([(44, 148), (36, 112), (72, 62), (106, 110), (100, 146), (72, 156)], '#ffc040', 14, 40, 34, emis=.5, cool=0, seed=2, osw=0)
    for x in (56, 90): b += E(x, 110, 13, 15, '#fff', st=INK, sw=5)+E(x-2, 112, 6, 7, INK) if ex != 'happy' else ln(f'M{x-12} 114Q{x} 94 {x+12} 114', 8)
    b += poly([(56, 128), (92, 128), (84, 146), (64, 146)], '#5a1020', INK, 4) if ex != 'wow' else poly(ell(73, 138, 9, 10, 8), '#5a1020', INK, 4)
    save(name, 142, 172, b)
imp('imp', 'idle'); imp('imp-happy', 'happy'); imp('imp-wow', 'wow')
def bat(name, k):
    w = {'hang': [(0, 0), (30, 20), (44, 80), (20, 110), (0, 96)], 'up': [(0, 0), (50, -62), (120, -70), (112, -24), (88, -20), (84, 12), (54, 8), (40, 34), (0, 30)], 'down': [(0, 0), (56, -10), (124, 40), (112, 76), (92, 52), (76, 78), (54, 48), (34, 60), (0, 34)]}[k]
    b = ''.join(LP(xf(w, 140+s*20, 84, 1, 0, s), '#6a5a9a', 12, 34, 34, c2='#3a3266', seed=5+s) for s in (-1, 1))+LP(cr([(110, 70), (104, 110), (140, 142), (176, 110), (170, 70), (140, 56)]), '#8a7ab8', 26, 22, 26, c2='#4a3f7a', seed=3)+LP([(112, 74), (102, 36), (132, 60)], '#8a7ab8', 8, 40, 40, seed=4)+LP([(168, 74), (178, 36), (148, 60)], '#8a7ab8', 8, 40, 40, seed=6)
    b += ''.join(E(x, 90, 11, 13, '#ffe27a', st=INK, sw=4)+E(x, 92, 5, 7, INK) for x in (126, 154)) if k != 'hang' else ln('M116 92Q126 102 136 92M146 92Q156 102 166 92', 6)
    save('bat-'+k, 280, 170, b+poly([(130, 112), (150, 112), (146, 124), (140, 116), (134, 124)], '#fff', INK, 3))
bat('hang', 'hang'); bat('up', 'up'); bat('down', 'down')

# ---------------------------------------------------------------- glowing ingots
def ingot(name, w, h, c, hot, d=22, spec=.35, em=.5):
    f = [(d, d), (w-6, d), (w-6, h-6), (d, h-6)]; b = poly([(6, 6), (w-d, 6), (w-6, d), (w-6, h-6), (d, h-6), (6, h-d)], INK, INK, 12)
    b += LP([(6, 6), (w-d, 6), (w-6, d), (d, d)], hot, 4, 40, 40, emis=em, cool=.4, seed=1, osw=0)+LP([(6, 6), (d, d), (d, h-6), (6, h-d)], c, 4, 40, 40, emis=em*.35, seed=2, osw=0, cool=.1)+LP(f, hot, 7, 60, 64, c2=c, emis=em, warm=.5, cool=.12, seed=3, osw=0, jit=.5)
    b += P(f'M{d} {h-8}V{d}H{w-8}', 'none', '#fff6cf', 4, .8)
    save(name, w, h, b)
ingot('card', 220, 260, '#ff9a35', '#ffd070'); ingot('card-made', 220, 260, '#ffb43f', '#fff0a8', em=.6); ingot('card-sel', 220, 260, '#ffe27a', '#ffffff', em=.7); ingot('card-goal', 220, 260, '#8fe05a', '#f4ffb0', em=.6)
def bar(name, c, hot): 
    b = shadow(110, 124, 90)+poly([(34, 14), (176, 14), (212, 84), (206, 122), (14, 122), (8, 84)], INK, INK, 12)+LP([(34, 14), (176, 14), (212, 84), (8, 84)], hot, 7, 60, 60, c2=c, emis=.55, warm=.4, cool=.1, seed=2, osw=0, jit=.5)+LP([(8, 84), (212, 84), (206, 122), (14, 122)], c, 5, 40, 40, emis=.22, cool=.1, seed=3, osw=0)+P('M34 14H176L212 84H8Z', 'none', '#fff6cf', 4, .75)
    save(name, 220, 134, b)
bar('bar-a', '#ff7a24', '#ffc458'); bar('bar-b', '#ff5a2a', '#ff9a50'); bar('bar-c', '#ffb02e', '#ffe88a')
def disc(name, c, cc): save(name, 160, 160, LP(ell(80, 80, 72, 72, 12), c, 24, 40, 40, spec=.35, seed=1, osw=10)+LP(ell(80, 80, 52, 52, 12), cc, 8, 40, 60, spec=.1, seed=2, osw=4, jit=.4))
disc('op', '#c98a3a', '#ffdf9a'); disc('op-on', '#ff8a2b', '#fff3b0')

# ---------------------------------------------------------------- what a number becomes: bigger number, bigger thing. Three metals each
MET = {'g': ('#f2b33d', '#a8621a'), 's': ('#c3cde6', '#5f6b96'), 'c': ('#e0804a', '#8a3524')}
def thing(name, w, h, fn, gemc=('#e8384f', '#3fa8ff', '#8edb4a')):
    for i, (m, (a, z)) in enumerate(MET.items()): save(f't-{name}-{m}', w, h, fn(lambda p, bl=24, seed=1, **k: LP(p, k.pop('c', a), bl, k.pop('step', 28), k.pop('grid', 34), c2=k.pop('c2', z), spec=k.pop('spec', .5), seed=seed, **k), gemc[i]))
thing('nail', 120, 250, lambda L, g: L([(48, 40), (72, 40), (70, 190), (60, 240), (50, 190)], 10)+L([(14, 14), (106, 14), (100, 46), (20, 46)], 12, 2))
def ring(x, y, R, r, n=18, a0=0, a1=2*math.pi): return [(x+math.cos(a)*R, y+math.sin(a)*R) for a in np.linspace(a0, a1, n)]+[(x+math.cos(a)*r, y+math.sin(a)*r) for a in np.linspace(a1, a0, n)]
thing('key', 150, 280, lambda L, g: L([(62, 110), (88, 110), (88, 268), (62, 268)], 10, 1)+L([(88, 200), (128, 200), (128, 222), (108, 222), (108, 236), (128, 236), (128, 260), (88, 260)], 8, 2)+L(ell(75, 68, 60, 60, 12), 22, 3)+poly(ell(75, 68, 26, 26, 9), '#1c1728', INK, 6)+gem(75, 122, 12, g))
thing('shoe', 240, 250, lambda L, g: L(ring(120, 116, 108, 62, 20, math.radians(125), math.radians(415)), 22, 1, grid=30)+''.join(poly(rect(120+math.cos(a)*85-6, 116+math.sin(a)*85-9, 12, 18), INK) for a in np.radians([140, 175, 215, 325, 365, 400])))
thing('bell', 220, 260, lambda L, g: L(ring(110, 34, 28, 14, 12), 8, 5)+L(ell(110, 226, 24, 24, 9), 14, 2)+L(cr([(110, 46), (64, 76), (54, 150), (16, 210), (110, 224), (204, 210), (166, 150), (156, 76)]), 46, 1)+L([(14, 196), (206, 196), (212, 220), (8, 220)], 8, 3)+gem(110, 130, 18, g))
thing('pan', 240, 360, lambda L, g: L([(104, 196), (136, 196), (140, 330), (100, 330)], 10, 1)+L(ring(120, 336, 22, 9, 12), 6, 2)+L(ell(120, 112, 108, 104, 18), 20, 3)+LP(ell(120, 112, 80, 77, 16), '#3a3a58', 10, 40, 50, seed=4, osw=4)+LP(cr([(96, 90), (70, 118), (98, 150), (150, 146), (168, 106), (132, 78)]), '#fffaf0', 8, 30, 40, seed=5, amb=.75, warm=.3)+LP(ell(122, 112, 24, 22, 9), '#ffc02e', 12, 30, 30, seed=6, emis=.2))
thing('sword', 170, 420, lambda L, g: L([(66, 288), (62, 60), (85, 10), (108, 60), (104, 288)], 22, 1, c='#dfe8fa', c2='#7f8cb8')+ln('M85 40V280', 5, '#5f6b96')+L([(12, 286), (158, 286), (166, 318), (4, 318)], 12, 2)+LP(rect(70, 318, 30, 62), '#8a3a2a', 10, 30, 30, seed=3)+L(ell(85, 392, 24, 22, 8), 12, 4)+gem(85, 302, 14, g))
sh = [(120, 8), (222, 40), (218, 150), (180, 232), (120, 284), (60, 232), (22, 150), (18, 40)]
thing('shield', 240, 294, lambda L, g: L(sh, 20, 1)+LP(xf(sh, 120*.2, 146*.2, .8), {'#e8384f': '#c2384e', '#3fa8ff': '#2f6fc0', '#8edb4a': '#3f9a4a'}[g], 34, 34, 40, seed=2, osw=5)+L([(104, 40), (136, 40), (136, 250), (120, 262), (104, 250)], 8, 3, osw=4)+L([(32, 116), (208, 116), (204, 146), (36, 146)], 8, 4, osw=4)+gem(120, 132, 26, '#ffcf5a' if g == '#e8384f' else '#fff0d0'))
thing('crown', 300, 220, lambda L, g: L([(24, 196), (10, 58), (72, 118), (100, 24), (150, 104), (200, 24), (228, 118), (290, 58), (276, 196)], 30, 1)+L([(18, 170), (282, 170), (276, 212), (24, 212)], 10, 2)+gem(150, 190, 16, g)+gem(82, 190, 11, '#7fe8ff')+gem(218, 190, 11, '#7fe8ff')+gem(100, 24, 13, g)+gem(200, 24, 13, g)+gem(12, 56, 10, '#fff0a0')+gem(288, 56, 10, '#fff0a0'))
thing('helm', 280, 290, lambda L, g: LP(cr([(140, 60), (170, 6), (250, 10), (270, 70), (230, 100), (180, 76)]), g, 16, 26, 30, seed=5)+L(cr([(140, 52), (52, 82), (24, 170), (30, 262), (90, 280), (140, 270), (190, 280), (250, 262), (256, 170), (228, 82)]), 56, 1)+poly([(60, 160), (128, 172), (128, 268), (104, 262), (104, 206), (60, 196)], '#1c1728', INK, 5)+poly([(220, 160), (152, 172), (152, 268), (176, 262), (176, 206), (220, 196)], '#1c1728', INK, 5)+L([(130, 60), (150, 60), (152, 176), (140, 190), (128, 176)], 8, 2))
thing('anchor', 280, 330, lambda L, g: L(ring(140, 40, 32, 15, 14), 8, 1)+L([(124, 70), (156, 70), (160, 290), (120, 290)], 12, 2)+L([(70, 96), (210, 96), (210, 122), (70, 122)], 10, 3)+L([(8, 190), (52, 178), (74, 216), (56, 212), (84, 256), (140, 276), (196, 256), (224, 212), (206, 216), (228, 178), (272, 190), (240, 278), (140, 322), (40, 278)], 18, 4)+gem(140, 108, 14, g))
thing('gong', 340, 340, lambda L, g: L(ell(170, 170, 160, 160, 22), 20, 1)+L(ell(170, 170, 122, 122, 20), 26, 2, osw=4)+L(ell(170, 170, 50, 50, 14), 22, 3, osw=4)+''.join(poly(ell(170+math.cos(a)*141, 170+math.sin(a)*141, 7, 7, 6), INK) for a in np.linspace(0, 2*math.pi, 13)[:-1])+gem(170, 170, 18, g))

# ---------------------------------------------------------------- walls, floor, small bits
def lit(bc, x, y): k = max(0, 1-math.hypot(x-230, (y-690)*1.05)/1150); return (bc*(.29+.58*k)*np.array([.86, .9, 1.12]))+np.array([96, 34, 2])*k**2.4
b = '<rect width="1600" height="1000" fill="#120e1c"/>'+stones(0, -10, 1600, 830, 9, 170, ['#5a5674', '#67607c', '#4e4e70', '#6e6478'], 9, None, .46, lit)
b += '<rect y="800" width="1600" height="200" fill="#0e0a17"/>'+stones(-20, 806, 1620, 1004, 3, 250, ['#6a6078', '#5a5470', '#756a78'], 12, None, .55, lit)
b += E(230, 700, 520, 430, '#ff7a24', .16, ex='filter="url(#b24)"')
save('bg-smithy', 1600, 1000, b)
b = LP([(0, 0), (300, 0), (290, 34), (12, 38)], '#7a4a2c', 14, 60, 50, seed=1)+''.join(ln(f'M{x} 34v26a12 12 0 0 0 22 -4', 13)+ln(f'M{x} 34v26a12 12 0 0 0 22 -4', 5, '#aab6dc') for x in (40, 110, 180, 250))
save('rack', 300, 84, b)
save('glow', 256, 256, E(128, 128, 128, 128, 'url(#gl)'))
save('steam', 120, 110, poly([(18, 78), (10, 50), (34, 34), (48, 12), (78, 14), (92, 36), (112, 52), (102, 82), (66, 98), (34, 96)], '#e8eefc', op=.9)+poly([(34, 34), (48, 12), (78, 14), (60, 44)], '#fff')+poly([(66, 98), (102, 82), (112, 52), (74, 66)], '#b9c4e4'))
save('smoke', 120, 110, poly([(18, 78), (10, 50), (34, 34), (48, 12), (78, 14), (92, 36), (112, 52), (102, 82), (66, 98), (34, 96)], '#5a5674', op=.85)+poly([(66, 98), (102, 82), (112, 52), (74, 66)], '#3a3654'))
save('spark', 50, 50, poly([(25, 0), (31, 19), (50, 25), (31, 31), (25, 50), (19, 31), (0, 25), (19, 19)], '#fff0a0'))
save('drop', 40, 60, poly([(20, 0), (36, 32), (32, 52), (20, 60), (8, 52), (4, 32)], '#7fd0f5')+poly([(20, 0), (20, 60), (8, 52), (4, 32)], '#c8f0ff'))
save('goo', 60, 60, LP(ell(30, 30, 24, 24, 8), '#ff9a35', 14, 30, 30, emis=.6, seed=1, osw=0))
save('ice', 90, 90, LP([(18, 26), (50, 8), (78, 28), (74, 66), (42, 82), (12, 60)], '#a8dcff', 20, 60, 40, cool=1.3, warm=.2, spec=.5, seed=1))
save('medal', 90, 110, P('M22 4L45 52L68 4', 'none', INK, 22)+P('M22 4L45 52L68 4', 'none', '#c2384e', 13)+LP(ell(45, 70, 32, 32, 12), '#ffc02e', 14, 40, 40, spec=.6, seed=1)+poly([(45, 50), (51, 64), (66, 65), (54, 74), (59, 89), (45, 80), (31, 89), (36, 74), (24, 65), (39, 64)], '#fff3b0'))
save('ham', 90, 90, G(LP([(40, 34), (54, 34), (54, 92), (40, 92)], '#c98a4a', 6, 40, 40, seed=1, osw=7)+LP([(8, 8), (78, 4), (90, 20), (78, 42), (8, 42)], '#b9c4e4', 12, 40, 40, spec=.4, seed=2, osw=7), 'translate(17 12) rotate(16 45 45) scale(.72)'))
def ic(n, s): save('ic-'+n, 96, 96, s)
A = [(30, 24), (30, 6), (4, 34), (30, 62), (30, 44), (56, 44), (68, 56), (56, 72), (30, 72), (30, 90), (62, 90), (88, 70), (88, 42), (62, 24)]
ic('undo', LP(A, '#ffb02e', 10, 60, 40, seed=1, osw=8)); ic('next', LP([(8, 34), (48, 34), (48, 10), (90, 48), (48, 86), (48, 62), (8, 62)], '#8edb4a', 12, 60, 40, seed=1, osw=8))
ic('hint', LP([(48, 4), (78, 20), (82, 46), (62, 66), (34, 66), (14, 46), (18, 20)], '#ffd25a', 18, 60, 34, emis=.25, seed=1, osw=8)+LP(rect(34, 66, 28, 24, 5), '#8f9ac0', 8, 40, 40, seed=2, osw=7))
ic('reset', LP(ring(48, 50, 40, 22, 16, math.radians(-50), math.radians(230)), '#7fb0ff', 8, 60, 40, seed=1, osw=8)+LP([(6, 2), (44, 12), (16, 42)], '#7fb0ff', 6, 60, 60, seed=2, osw=8))
b = ''.join(G(LP(rect(0, 0, 40, 54, 6), c, 8, 60, 40, emis=.3, seed=i, osw=7)+''.join(E(20+dx, 27+dy, 4, 4, INK) for dx, dy in q), f'translate({x} {y}) rotate({r})') for i, (x, y, r, c, q) in enumerate(((8, 20, -14, '#ff9a35', [(-8, -10), (8, 10)]), (46, 14, 12, '#ffd25a', [(-8, -10), (8, 10), (0, 0), (8, -10), (-8, 10)]))))
ic('cards', b)
# ---------------------------------------------------------------- the poster
def inc(name, x, y, w):
    s = (D/f'{name}.svg').read_text(); W = float(re.search(r'width="(\d+)"', s)[1]); k = w/W; return f'<g transform="scale({k:.4f})">'+s.replace('id="', f'id="{name}_').replace('url(#', f'url(#{name}_').replace('<svg ', f'<svg x="{x/k:.1f}" y="{y/k:.1f}" ', 1)+'</g>'
def tile():
    b = inc('bg-smithy', -60, -60, 900)+inc('furnace', -60, 80, 300)+inc('fire1', 10, 210, 170)+inc('glow', -110, 90, 500)+inc('rack', 380, 14, 230)+inc('t-crown-g', 400, 60, 90)+inc('t-shield-c', 506, 62, 84)
    b += inc('glow', 200, 150, 330)+inc('anvil', 180, 300, 310)+inc('bar-c', 236, 252, 150)+inc('dr-blow', 90, 170, 215)+inc('mo-happy', 404, 160, 230)+inc('hammer', 330, 150, 200)
    b += inc('spark', 250, 200, 40)+inc('spark', 330, 170, 56)+inc('spark', 390, 232, 34)+inc('spark', 290, 150, 26)+inc('spark', 220, 246, 24)+inc('t-bell-g', 540, 380, 80)+inc('bar-a', 20, 420, 110)
    (D/'tile.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">{b}</svg>')
tile()
