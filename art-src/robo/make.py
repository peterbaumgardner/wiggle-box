"""Models for Robo Code, rendered to PNG by sdf.py.   python3 make.py [name ...]   then tools/art/pack.py robo
Also writes anchors.json: where the ground centre sits in each picture, and how many pixels one tile is wide in it."""
import sys, json, math
from pathlib import Path
from multiprocessing import Pool
sys.path.insert(0, str(Path(__file__).parent))
from sdf import *
import sdf
H = Path(__file__).parent; TW = 168; rs = np.random.RandomState
def mix(a, b, k): return a + (b - a) * k[:, None]
def speck(c, c2, fr=9, s=0., am=.5):   # softly mottled plastic
    a, b = hx(c), hx(c2); return lambda x, y, z: mix(np.tile(a, (len(x), 1)), b, np.clip(noise(x, y, z, fr, s) * am + am * .6, 0, 1))
def pebbly(c, c2, stones, s=1):
    f = speck(c, c2, 7, s); r = rs(s); P = [(r.uniform(-.45, .45), r.uniform(-.5, -.18), r.uniform(.035, .075), hx(stones[i % len(stones)])) for i in range(7)]
    def g(x, y, z):
        o = f(x, y, z); u = np.where(x > y, y, x)
        for a, b, q, col in P: o[(np.hypot(u - a, (z - b) * 1.25) < q) & (z < -.14)] = col
        o[np.abs(z + .4) < .012] *= .6
        return o
    return g
# ---------------- blocks
BI = {  # top, top2, side, side2, stones, plate, plate2
 'gr': ('#6cc832', '#8ddc48', '#a8683a', '#8f5530', ['#c99462', '#7a4526', '#d8c9b0'], '#f3dca6', '#e6c684'),
 'sa': ('#f4c766', '#fbd98a', '#dd8a48', '#c97338', ['#f0b070', '#b45f2c', '#fff0d0'], '#fff0cc', '#f0d49c'),
 'sn': ('#eef7ff', '#ffffff', '#7fb8e6', '#639fd6', ['#b7e0fb', '#5488c2', '#ffffff'], '#a9dcf6', '#8accf0'),
 'la': ('#5b5064', '#6d6076', '#40374a', '#352c40', ['#ff7a2a', '#ffb23c', '#2a2234'], '#c9b9c9', '#ad9bb0'),
 'mo': ('#b9b2dd', '#cbc5ea', '#8f86c0', '#7a70ae', ['#d9d3f3', '#645a99', '#a69ed3'], '#fdf3c4', '#f0dc93')}
def ground(b, v=0):
    t, t2, s, s2_, st, *_ = BI[b]; r = rs(v + 7); h = .508; f = [box((0, 0, -.09), (h, h, .09), .055)]
    if b != 'mo':
        for i in range(5):
            u = -.4 + i * .2 + r.uniform(-.04, .04); q = r.uniform(.06, .105); f += [egg((.455, u, -.19), (.055, q, .06 + q * .5)), egg((u, .455, -.19), (q, .055, .06 + q * .5))]
    top = sm(.05, *f); mm = [M(box((0, 0, -.33), (h - .012, h - .012, .29), .05), pebbly(s, s2_, st, v + 3), .12)]
    if b == 'mo':
        for cx, cy, q in [(-.18, .1, .2), (.24, -.2, .12), (.15, .28, .09)][v:v + 2]: top = cut(sm(.05, top, ring((cx, cy, 0), q, .03)), egg((cx, cy, .02), (q, q, .07)), .03)
    mm.append(M(top, speck(t, t2, 6 + v, v), .5 if b == 'sn' else .12))
    if b == 'gr':
        for i in range(5 + v * 2):
            x, y = r.uniform(-.4, .4, 2)
            for k in (-1, 0, 1): mm.append(M(cap((x, y, -.01), (x + k * .035, y - k * .035, .09 - abs(k) * .02), .017, .004), '#4fa824' if i % 2 else '#a5e85c', .1))
    if b == 'sa':
        mm[-1].f = bump(top, .02, 14, v)
        if v: mm.append(M(egg((.2, -.15, .01), (.07, .05, .04)), '#c98a58'))
    if b == 'la':
        cr = hx('#ff6a1c')
        def c(x, y, z, g=speck(t, t2, 6, v)):
            o = g(x, y, z); e = np.zeros_like(o); q = np.abs(noise(x, y, z * 0, 5.2, 2 + v * 3)) < .045 + .02 * v; o[q] = cr; e[q] = cr * 1.5 + np.array([.2, .1, 0], F); return o, e
        mm[-1].c = c
    return mm
def plate(b):
    p, p2 = BI[b][5:7]; return ground(b, 0)[:2] + [M(box((0, 0, .01), (.43, .43, .055), .05), speck(p, p2, 4, 1, .4), .3), M(ring((0, 0, .062), .24, .012), p2, .2)]
def under(b, v=0):
    s, s2_, st = BI[b][2:5]; r = rs(v + 20); f = [box((0, 0, -.7), (.46, .46, .2), .12)]
    for i in range(5): f.append(egg((r.uniform(-.25, .25), r.uniform(-.25, .25), -.85 - r.uniform(0, .15)), (r.uniform(.18, .3),) * 2 + (r.uniform(.2, .45),)))
    return [M(sm(.14, *f), speck(s2_, s, 5, v, .4), .1)]
def pool(c, c2, glow=0):
    a, b2 = hx(c), hx(c2)
    def col(x, y, z):
        k = noise(x * 1.2, y * .8, z * 0, 9, 1); o = mix(np.tile(a, (len(x), 1)), b2, np.clip(k * .6 + .3, 0, 1)); q = (np.abs(np.sin(x * 7 + 1.4 * np.sin(y * 6)) * .5 + .2 * k) < .035) & (z > -.1); w = np.minimum(b2 * 1.6 + .12, 1); o[q] = w
        return (o, o * glow) if glow else o
    return col
def liquid(kind):
    if kind == 'water': return [M(box((0, 0, -.36), (.5, .5, .26), .05), '#2f7fd0', .3), M(bump(box((0, 0, -.2), (.508, .508, .14), .06), .018, 9, 1), pool('#2fa8ee', '#62d0fb'), .9, 60)]
    return [M(box((0, 0, -.36), (.5, .5, .26), .05), '#5a2430', .3), M(bump(box((0, 0, -.18), (.508, .508, .14), .06), .025, 8, 2), pool('#ff5a14', '#ffb52e', .75), .5, 40)]
# ---------------- plants and props
def leafball(c, r, n, col, col2, seed=1, squash=.9):
    q = rs(seed); f = [egg(c, (r * .92, r * .92, r * squash * .92))]
    for i in range(n):
        a = i * 2.399; z = 1 - 2 * (i + .5) / n; k = (1 - z * z) ** .5; R_ = r * .62; f.append(ball((c[0] + math.cos(a) * k * R_, c[1] + math.sin(a) * k * R_, c[2] + z * R_ * squash), r * q.uniform(.38, .5)))
    return M(sm(.05, *f), speck(col, col2, 5, seed, .5), .15)
def tree(col='#3fae3a', col2='#6fd047', apple='#ff4a3d', seed=1):
    m = [M(cap((0, 0, 0), (.02, .02, .7), .1, .075), speck('#8a5530', '#a86c3f', 14)), M(cap((0, 0, .02), (.12, .06, 0), .05), '#8a5530'), leafball((0, 0, .98), .46, 14, col, col2, seed)]
    if apple:
        for a, z in ((.1, .85), (1.25, 1.0), (1.9, .72), (.75, 1.22), (2.6, 1.02), (-.6, 1.0)): m.append(M(ball((math.cos(a) * .44, math.sin(a) * .44, z), .07), apple, .7))
    return m
def pine(col='#2f9a5a', col2='#46b86a', snow=False):
    m = [M(cyl((0, 0, .12), .09, .14), '#8a5530')]
    for i, (z, r) in enumerate(((.38, .42), (.7, .33), (1.0, .23))):
        m.append(M(bump(cyl((0, 0, z), r, .2, .05, 'z', r * .32), .02, 16, i), speck(col, col2, 8, i)))
        if snow: m.append(M(bump(cyl((0, 0, z + .09), r * .72, .13, .05, 'z', r * .25), .05, 13, i + 2), '#ffffff', .3))
    m.append(M(ball((0, 0, 1.24), .06), '#ffd23a' if not snow else '#ffffff', .6)); return m
def palm():
    P = [(0, 0, 0), (.03, .03, .4), (.09, .06, .8), (.2, .1, 1.1)]; m = [M(sm(.03, *[cap(P[i], P[i + 1], .085 - i * .012, .075 - i * .012) for i in range(3)]), lambda x, y, z: np.where((np.sin(z * 34) > .3)[:, None], hx('#b8793f'), hx('#d79a58')))]
    for k in range(7):
        a = k * .9 + .2; c, s = math.cos(a), math.sin(a); tip = [P[3][0] + c * .3, P[3][1] + s * .3, 1.2]; m.append(M(sm(.05, cap(P[3], tip, .06, .085), cap(tip, (P[3][0] + c * .56, P[3][1] + s * .56, .93), .085, .02)), speck('#35ad4a', '#7ddb4c', 9, k)))
    for a in (.3, 1.4, 2.6): m.append(M(ball((P[3][0] + math.cos(a) * .1, P[3][1] + math.sin(a) * .1, 1.03), .075), '#8a4f2a', .4))
    return m
def cactus(v=0):
    rib = lambda f, n=9: (lambda x, y, z: f(x, y, z) + F(.012) * np.sin(np.arctan2(y, x) * n))
    c = speck('#3faf6a', '#6fd38a', 6, v)
    if v: 
        m = [M(rib(egg((0, 0, .27), (.33, .33, .3)), 12), c, .2)]
        for i in range(6): m.append(M(ball((math.cos(i) * .07, math.sin(i) * .07, .59), .05), '#ff5fa0', .4))
        return m + [M(ball((0, 0, .62), .05), '#ffd23a')]
    m = [M(sm(.05, rib(cap((0, 0, .1), (0, 0, .95), .17)), cap((0, 0, .45), (-.05, .33, .5), .09), cap((-.05, .33, .5), (-.05, .35, .8), .09), cap((0, 0, .6), (.05, -.3, .62), .08), cap((.05, -.3, .62), (.05, -.32, .92), .08)), c, .2), M(ball((0, 0, 1.13), .075), '#ff5fa0', .4), M(ball((-.05, .35, .91), .05), '#ff5fa0', .4)]
    return m
def rock(c, c2, snow=None, seed=1, h=.5):
    r = rs(seed); f = []
    for i in range(4): x, y = r.uniform(-.17, .17, 2); f.append(turn(box((x, y, h * .4), (r.uniform(.15, .24), r.uniform(.15, .24), h * r.uniform(.35, .55)), .07), r.uniform(-30, 30)))
    base = sm(.06, *f); g = speck(c, c2, 6, seed)
    if snow:
        s = hx(snow)
        def col(x, y, z): o = g(x, y, z); o[z + .05 * noise(x, y, z, 14) > h * .62] = s; return o
        return [M(base, col, .2)]
    return [M(base, g, .15)]
def bush(col, col2, berry, seed=3):
    m = [leafball((0, 0, .24), .36, 12, col, col2, seed, .75)]
    if berry:
        for i in range(8): a = i * .8 - 1; m.append(M(ball((math.cos(a) * .33, math.sin(a) * .33, .2 + (i % 3) * .1), .048), berry, .7))
    return m
def flowers(cols):
    m = []; P = [(-.22, .12, .3), (.15, .24, .24), (.22, -.12, .34), (-.08, -.22, .2), (.0, .02, .4)]
    for i, (x, y, z) in enumerate(P[:len(cols)]):
        m += [M(cap((x, y, 0), (x + .02, y, z), .018), '#3f9a2e'), M(egg((x + .06, y + .02, z * .4), (.07, .03, .025)), '#58b838'), M(ball((x + .035, y + .035, z + .045), .042), '#ffe03a')]
        m.append(M(sm(.02, *[egg((x + math.cos(k * 1.2566) * .075, y + math.sin(k * 1.2566) * .075, z + .02), (.052, .052, .03)) for k in range(5)]), cols[i], .2))
    return m
def mushroom(c='#f0463c'):
    def cap_(x, y, z):
        o = np.tile(hx(c), (len(x), 1))
        for a, b in ((.3, .5), (1.4, .75), (2.5, .5), (3.7, .7), (5, .55), (.9, 1.1)): px, py, pz = math.cos(a) * math.sin(b), math.sin(a) * math.sin(b), math.cos(b); o[(x / .33 - px) ** 2 + (y / .33 - py) ** 2 + ((z - .42) / .27 - pz) ** 2 < .055] = 1
        return o
    return [M(cap((0, 0, .02), (0, 0, .42), .13, .1), '#fff0d8'), M(cut(egg((0, 0, .42), (.33, .33, .27)), box((0, 0, .2), (.6, .6, .2), .02)), cap_, .5)]
def stump(): return [M(sm(.05, cyl((0, 0, .17), .25, .19, .04), cap((.1, .15, .05), (.3, .25, 0), .07), cap((-.1, .15, .05), (-.25, .28, 0), .07), cap((.1, -.15, .05), (.32, -.2, 0), .07)), speck('#94603a', '#ad7646', 13)), M(cyl((0, 0, .355), .2, .015, .01), lambda x, y, z: np.where((np.sin(np.hypot(x, y) * 60) > .1)[:, None], hx('#eac48c'), hx('#d3a262')))] + move([M(cap((0, 0, 0), (0, 0, .12), .04), '#fff0d8'), M(cut(egg((0, 0, .12), (.1, .1, .09)), box((0, 0, .0), (.3, .3, .1), .01)), '#ff8a2a', .5)], (.24, .2, .1))
def house(wall='#fff0d2', roof='#e8543a', lit=False):
    g = hx('#ffd75a') if lit else hx('#7fd4f2')
    def w(x, y, z):
        o = np.tile(hx(wall), (len(x), 1)); e = np.zeros_like(o)
        for q in ((np.abs(y - .0) < .1) & (np.abs(z - .42) < .1) & (x > .3), (np.abs(x + .16) < .085) & (np.abs(z - .4) < .09) & (y > .3)): o[q] = g; e[q] = g * (1.1 if lit else .15)
        for q in ((np.abs(y) < .012) & (np.abs(z - .42) < .1) & (x > .3), (np.abs(z - .42) < .012) & (np.abs(y) < .1) & (x > .3)): o[q] = hx(wall) * .8; e[q] = 0
        o[z < .09] = hx('#b9a08a'); return o, e
    prism = lambda x, y, z: np.maximum(np.maximum((np.abs(y) * .72 + (z - .62) * .69) - .3, .55 - z), np.abs(x) - .46) - .03
    return [M(box((0, 0, .32), (.36, .36, .36), .04), w), M(prism, lambda x, y, z: np.where((np.sin(z * 55) > -.55)[:, None], hx(roof), hx(roof) * .6), .3), M(box((.0, .37, .2), (.0, .0, .0), .0) if 0 else box((.13, .36, .2), (.09, .03, .19), .03), '#7a4a2c'), M(ball((.18, .4, .2), .02), '#ffd23a', .8), M(box((-.18, -.16, .95), (.075, .075, .2), .02), '#b5603e'), M(box((-.18, -.16, 1.14), (.095, .095, .035), .02), '#8f4a30')]
def windmill(k=0):
    m = [M(cyl((0, 0, .5), .27, .5, .04, 'z', .17), speck('#fff0d8', '#f3dcb8', 6)), M(cyl((0, 0, 1.12), .22, .14, .04, 'z', .05), '#e8543a', .3), M(box((.1, .2, .16), (.08, .05, .16), .03), '#7a4a2c'), M(box((.2, .0, .62), (.02, .06, .07), .02), '#7fd4f2'), M(cap((.1, 0, .98), (.33, 0, .98), .035), '#7a4a2c')]
    for i in range(4):
        a = math.radians(i * 90 + k); f = turn(box((.33, .07, 1.31), (.018, .075, .22), .015), math.degrees(a), (.33, 0, .98), 'x'); m += [M(f, '#fffaf0'), M(turn(cap((.34, 0, .98), (.34, 0, 1.55), .018), math.degrees(a), (.33, 0, .98), 'x'), '#a86c3f')]
    return m + [M(ball((.36, 0, .98), .05), '#ffc62e', .6)]
def tent(): return [M(lambda x, y, z: np.maximum(np.maximum(np.abs(y) * .8 + z * .6 - .36, -z), np.abs(x) - .42) * .9 - .02, lambda x, y, z: np.where((np.sin(x * 22) > 0)[:, None], hx('#ff6b4a'), hx('#fff2d8')) * np.where((x > .4) & (np.abs(y) < .13 - z * .22), .12, 1.)[:, None]), M(cap((.42, 0, .55), (.42, 0, .85), .015), '#8a5530'), M(box((.42, .09, .78), (.01, .09, .06), .008), '#2fd0c8')]
def snowman(): return [M(sm(.03, egg((0, 0, .24), (.3, .3, .26)), ball((0, 0, .6), .21), ball((0, 0, .9), .17)), speck('#ffffff', '#e6f2ff', 6), .3), M(cap((.12, .12, .9), (.25, .25, .88), .035, .008), '#ff8a2a'), M(ball((.15, .05, .97), .025), '#20202c', .6), M(ball((.05, .15, .97), .025), '#20202c', .6), M(ball((.15, .15, .62), .025), '#20202c'), M(ball((.17, .17, .52), .025), '#20202c'), M(ring((0, 0, .745), .14, .045), '#e8384f'), M(cap((.12, .1, .72), (.2, .12, .5), .045), '#e8384f'), M(cyl((0, 0, 1.05), .2, .02, .01), '#2f3454'), M(cyl((0, 0, 1.16), .125, .12, .02), '#2f3454'), M(cap((.1, -.17, .66), (.2, -.42, .8), .018), '#7a4a2c'), M(cap((-.1, .17, .66), (-.05, .42, .82), .018), '#7a4a2c')]
def igloo(): 
    br = lambda x, y, z: np.where(((np.abs(np.sin(z * 17)) < .16) | (np.abs(np.sin(np.arctan2(y, x) * 6 + np.floor(z * 17 / np.pi) * 1.57)) < .1))[:, None], hx('#a9cdea'), hx('#f8fcff'))
    return [M(cut(lambda x, y, z: np.maximum(np.sqrt(x * x + y * y + z * z) - .46, -z), cyl((.4, 0, .1), .16, .3, .02, 'x')), br, .3), M(cut(lambda x, y, z: np.maximum(np.maximum(np.hypot(y, z) - .22, np.abs(x - .46) - .1), -z), cyl((.4, 0, .1), .15, .5, .02, 'x')), '#e4f2ff'), M(ball((.1, 0, .16), .15), '#1d3a63')]
def crystal(c, c2, seed=0):
    r = rs(seed); m = []
    for i in range(5):
        a = i * 1.35 + seed; k = .0 if i == 0 else .17; h = .8 if i == 0 else r.uniform(.3, .55); q = .13 if i == 0 else .085; X, Y = math.cos(a) * k, math.sin(a) * k
        def f(x, y, z, X=X, Y=Y, h=h, q=q, a=a):
            x, y = x - X - z * math.cos(a) * k * .9, y - Y - z * math.sin(a) * k * .9; d = np.maximum(np.maximum(np.abs(x) * .866 + np.abs(y) * .5, np.abs(y)) - q, -z); return np.maximum(d, (np.hypot(x, y) * .75 + (z - h) * .66)) * .85
        g = speck(c, c2, 5, i); m.append(M(f, (lambda x, y, z, g=g: (g(x, y, z), g(x, y, z) * .35)), .8, 50))
    return m
def gem(k): 
    def f(x, y, z):
        a = math.radians(k); X, Y = x * math.cos(a) + y * math.sin(a), -x * math.sin(a) + y * math.cos(a); Z = z - .5; r = np.maximum(np.abs(X) * .9239 + np.abs(Y) * .3827, np.abs(X) * .3827 + np.abs(Y) * .9239); r = np.maximum(r, (np.abs(X) + np.abs(Y)) * .7071); r = np.maximum(r, np.maximum(np.abs(X), np.abs(Y)))
        return np.maximum(np.maximum(r * .7 - Z * .7 - .12, r * .86 + Z * .5 - .25), Z - .13) * .95 - .012
    def c(x, y, z):
        a = np.arctan2(y, x) - math.radians(k); q = np.floor(a / (math.pi / 4) + .5) % 2; Z = z - .5; o = mix(np.tile(hx('#e01262'), (len(x), 1)), hx('#ff7db2'), np.clip(q * .55 + (Z > .03) * .25 + (Z > .125) * .4, 0, 1)); return o, o * .2
    return [M(f, c, .8, 24)]
def spikes(): r = rs(4); return [M(sm(.04, *[cap((x, y, 0), (x * 1.3, y * 1.3, h), .15, .02) for x, y, h in ((0, 0, .8), (.2, .1, .5), (-.18, .16, .55), (.05, -.22, .45), (-.12, -.15, .4))]), speck('#3f3548', '#5a4d66', 8), .3)]
def volcano():
    def c(x, y, z): o = speck('#4a3d52', '#6b5a70', 7)(x, y, z); e = np.zeros_like(o); a = np.arctan2(y, x); q = (z > .5) | (np.abs(np.sin(a * 2.5 + .4 * np.sin(z * 9))) < .16 + z * .25) & (z > .12); lc = hx('#ff6a1c'); o[q] = lc; e[q] = lc * 1.1 + np.array([.1, .05, 0], F); return o, e
    return [M(cut(bump(cyl((0, 0, .3), .47, .32, .05, 'z', .17), .03, 11, 1), ball((0, 0, .72), .13), .04), c, .2), M(ball((0, 0, .5), .1), '#ffd23a', .3, 30, 1.3)]
def deadtree(): return [M(sm(.05, cap((0, 0, 0), (.02, 0, .6), .1, .06), cap((.02, 0, .5), (.05, .28, .85), .05, .02), cap((.02, 0, .55), (.0, -.25, .95), .05, .015), cap((.02, 0, .6), (-.05, .05, 1.1), .05, .015), cap((.03, .18, .72), (.2, .24, .95), .03, .01)), speck('#2c2433', '#453a4e', 9), .2)] + [M(ball(p, .045), '#ff7a2a', .3, 30, 1.2) for p in ((.05, .28, .87), (0, -.25, .97), (-.05, .05, 1.12), (.2, .24, .97))]
def alien(): 
    m = [M(sm(.04, cap((0, 0, 0), (0, .05, .6), .05, .04), cap((0, 0, .1), (.2, -.1, .35), .035), cap((0, 0, .1), (-.15, .22, .4), .035)), '#4fd0b0', .4)]
    for p, r, c in (((0, .05, .72), .2, '#ff6fd0'), ((.2, -.1, .43), .12, '#ffd23a'), ((-.15, .22, .47), .11, '#7cf0ff')): m += [M(ball(p, r), c, .8, 30, .12), M(ball((p[0] + r * .62, p[1] + r * .62, p[2] + r * .2), r * .36), '#ffffff', .6), M(ball((p[0] + r * .82, p[1] + r * .82, p[2] + r * .26), r * .2), '#1a1440', .8)]
    return m
def rocket(): return [M(lambda x, y, z: np.maximum(np.hypot(x, y) - .25 * np.sqrt(np.clip(1 - ((z - .62) / .55) ** 2, .0004, 1)), np.abs(z - .62) - .54) * .8, lambda x, y, z: np.where((z > .92)[:, None], hx('#f0463c'), np.where((np.abs(z - .42) < .04)[:, None], hx('#ffc62e'), hx('#fff7ea'))), .6, 40), M(sm(.02, cyl((.15, .15, .68), .1, .1, .02, 'x')), '#ffc62e'), M(ball((.17, .17, .7), .1), '#2f7fd0', .9, 50)] + [M(turn(box((.27, 0, .22), (.13, .025, .2), .02), a), '#f0463c', .4) for a in (45, 135, 225, 315, 90, 0)]
def flag(c='#ff5fa0'): return [M(cap((0, 0, 0), (0, 0, .95), .025), '#fff7ea'), M(ball((0, 0, .97), .045), '#ffc62e'), M(bump(box((.02, .2, .78), (.012, .19, .12), .01), .03, 12, 1), c)]
def toyblock(c, c2): return [M(box((0, 0, .34), (.42, .42, .34), .07), speck(c, c2, 4, 1, .3), .4, 40), M(ring((.42, 0, .34), .17, .018, 'x'), c2), M(ring((0, .42, .34), .17, .018, 'y'), c2)]
def egg_(): return [M(egg((0, 0, .32), (.24, .24, .32)), lambda x, y, z: np.where((noise(x, y, z, 11, 2) > .42)[:, None], hx('#ff8fc0'), hx('#fff4e0')), .6, 40)]
# ---------------- who lives here
def sheep(w='#fff9ef', pose='idle', face='#4a3b46'):
    f = [egg((0, 0, .42), (.34, .27, .25))]; n = 26
    for i in range(n):
        a = i * 2.399; z = 1 - 2 * (i + .5) / n; k = (1 - z * z) ** .5; f.append(ball((math.cos(a) * k * .29, math.sin(a) * k * .22, .42 + z * .2), .1))
    dz, dx = (-.22, .06) if pose == 'eat' else (.06 if pose == 'hop' else 0, 0); hz = .52 + dz; hh = .36 + dx; m = [M(sm(.035, *f), speck(w, w, 5), .1)]
    for x, y in ((-.18, .14), (-.18, -.14), (.18, .14), (.18, -.14)): s = (.12 if x > 0 else -.12) if pose == 'hop' else 0; m.append(M(cap((x, y, .22), (x + s, y, .05 if pose != 'hop' else .1), .05), face))
    m += [M(sm(.04, egg((hh, 0, hz), (.15, .125, .14)), egg((hh + .09, 0, hz - .05), (.09, .09, .075))), face, .3), M(sm(.03, *[ball((hh - .05 + a, b, hz + .13), .075) for a, b in ((0, 0), (.05, .06), (.05, -.06), (.0, .1), (0, -.1))]), w, .1)]
    for s in (-1, 1):
        m += [M(egg((hh - .04, s * .17, hz + .02), (.04, .085, .035)), face), M(ball((hh + .1, s * .075, hz + .035), .042), '#ffffff', .5), M(ball((hh + .135, s * .08, hz + .035), .024), '#1a1420', .9)]
    m += [M(ball((-.36, 0, .46), .08), w, .1)]; return m
def frog(pose='idle'):
    g = speck('#4cc84a', '#86e05a', 7); j = pose == 'jump'; z = .12 if j else 0
    m = [M(sm(.06, egg((0, 0, .2 + z), (.27, .24, .18)), egg((.14, 0, .27 + z), (.18, .2, .13)), ball((.15, .12, .39 + z), .085), ball((.15, -.12, .39 + z), .085)), g, .5, 40), M(egg((.17, 0, .15 + z), (.17, .17, .12)), '#fff3b8', .3)]
    if pose == 'croak': m.append(M(ball((.3, 0, .17), .14), '#ffe89a', .7))
    for s in (-1, 1):
        m += [M(ball((.21, s * .125, .41 + z), .06), '#ffffff', .6), M(ball((.255, s * .13, .415 + z), .036), '#15202c', .9), M(cap((.12, s * .2, .12 + z), (.24, s * .27, .03 + z * .4), .045), '#3fb040'), M(sm(.03, egg((-.12, s * .23, .13 + z), (.16, .08, .11)), cap((-.05, s * .27, .05 + z * .2), (.1 if not j else -.35, s * .31, .035), .05)), '#3fb040')]
    q = lambda x, y, z_: 0; m.append(M(cap((.31, -.09, .245 + z), (.31, .09, .245 + z), .012), '#256b2c')); return m
def snail():
    sh = lambda x, y, z: np.where((np.sin(np.hypot(x + .06, z - .33) * 40 - np.arctan2(z - .33, x + .06)) > 0)[:, None], hx('#ff8a3a'), hx('#ffc06a'))
    m = [M(sm(.06, cap((-.36, 0, .05), (.2, 0, .07), .05, .085), cap((.2, 0, .08), (.32, 0, .3), .08, .075), ball((.35, 0, .34), .1)), '#f3d9a4', .5, 40), M(egg((-.06, 0, .33), (.25, .15, .25)), sh, .7, 40)]
    for s in (-1, 1): m += [M(cap((.35, s * .05, .4), (.4, s * .09, .56), .018), '#f3d9a4'), M(ball((.4, s * .09, .58), .045), '#ffffff', .6), M(ball((.435, s * .095, .585), .024), '#1a1420', .9)]
    m += [M(egg((.33, 0, .455), (.1, .1, .055)), '#2f6fd0', .4), M(egg((.42, 0, .44), (.07, .08, .015)), '#1f4f9a'), M(box((-.02, .19, .27), (.13, .045, .1), .025), '#a5592e'), M(box((.04, .2, .37), (.07, .012, .05), .005), '#fffaf0'), M(cap((.12, .14, .36), (-.12, .14, .5), .015), '#7a3f20')]; return m
def chick(): return [M(sm(.05, egg((0, 0, .2), (.2, .17, .18)), ball((.1, 0, .4), .135)), '#ffd93a', .3), M(cap((.2, 0, .39), (.29, 0, .37), .035, .01), '#ff8a2a')] + [M(ball((.2, s * .07, .44), .024), '#1a1420', .9) for s in (-1, 1)] + [M(egg((-.02, s * .17, .21), (.11, .035, .08)), '#ffc41e') for s in (-1, 1)] + [M(cap((.03, s * .07, .06), (.08, s * .07, .015), .02), '#ff8a2a') for s in (-1, 1)]
def cloud(c='#ffffff', seed=1):
    r = rs(seed); return [M(sm(.12, *[egg((x * .7, -x * .7, z), (q, q * .75, q * .85)) for x, z, q in ((-.7, .3, .28), (-.3, .45, .38), (.12, .55, .42), (.52, .4, .33), (.85, .28, .22), (0, .25, .36))]), speck(c, c, 4, seed), .05)]
def balloon(): return [M(sm(.05, egg((0, 0, 1.25), (.42, .42, .46)), cyl((0, 0, .82), .14, .1, .03, 'z', .24)), lambda x, y, z: np.where((np.sin(np.arctan2(y, x) * 5) > 0)[:, None], hx('#ff5a4a'), hx('#ffd23a')), .5, 40), M(box((0, 0, .32), (.15, .15, .11), .04), lambda x, y, z: np.where((np.sin(x * 60) * np.sin(z * 60) > 0)[:, None], hx('#c98a4a'), hx('#a56c34')))] + [M(cap((a * .13, b * .13, .42), (a * .13, b * .13, .76), .009), '#5a3a20') for a, b in ((1, 1), (1, -1), (-1, 1), (-1, -1))]
def robot(face='idle', walk=0, arm=(8, 8), nod=0):
    G = hx('#66f6ff') * 1.35; YL = hx('#ffd23a') * 1.4
    def eyes(x, y, z):
        Y, Z = y, z - 1.2; o = np.tile(hx('#14203f'), (len(x), 1)); em = np.zeros_like(o); fr = x > .3; ar = np.abs(Y)
        if face == 'happy': q = (np.abs(np.hypot(ar - .17, Z + .02) - .085) < .024) & (Z > .0)
        elif face == 'dizzy': a, b = ar - .17, Z - .02; q = (np.minimum(np.abs(a - b), np.abs(a + b)) < .026) & (np.hypot(a, b) < .1)
        elif face == 'blink': q = (np.abs(Z) < .018) & (np.abs(ar - .17) < .08)
        elif face == 'look': q = np.hypot(ar - .17, Z) < .105
        elif face == 'hmm': q = (np.hypot(ar - .17, Z) < .075) | ((np.abs(Z - .145 - (Y > 0) * .02) < .014) & (np.abs(Y - .17) < .07))
        else: q = np.hypot(ar - .17, (Z - .01) * .78) < .078
        em[q & fr] = YL if face == 'look' else G
        if face == 'idle' or face == 'look': k = np.hypot(ar - .17 - .02 * np.sign(Y), Z - .035) < .024; em[k & fr] = 2
        if face == 'happy': m = (np.hypot(Y, Z + .06) < .085) & (Z < -.06)
        elif face in ('hmm', 'look'): m = np.abs(np.hypot(Y - .03, Z + .12) - .03) < .014
        elif face == 'dizzy': m = (np.abs(Z + .12 - .02 * np.sin(Y * 60)) < .013) & (ar < .1)
        else: m = (np.abs(np.hypot(Y, Z + .055) - .075) < .015) & (Z < -.075)
        em[m & fr] = G; c = (np.hypot((ar - .29), Z + .09) < .04) & fr; em[c] = hx('#ff6f8e') * .9; return o, em
    b = []
    for s in (-1, 1):
        dx = walk * s * .1
        b += [M(box((dx, s * .29, .17), (.36, .14, .17), .15), '#454b73', .35)] + [M(cyl((dx + x, s * .42, .17), .1, .03, .02, 'y'), '#ffc62e', .4) for x in (-.18, .18)]
    b += [M(box((0, 0, .56), (.29, .34, .28), .15), '#f2553d', .55, 40), M(cyl((.285, 0, .56), .14, .03, .02, 'x'), '#fff3d6', .3), M(ball((.31, 0, .56), .065), '#2fd0c8', .7), M(cyl((0, 0, .87), .15, .07, .03), '#8a93b5', .4)]
    hd = [M(box((0, 0, 1.2), (.38, .5, .34), .2), '#fbeacb', .4, 40), M(box((.33, 0, 1.2), (.085, .41, .245), .085), eyes, .9, 70)] + [M(cyl((0, s * .52, 1.2), .14, .05, .03, 'y'), '#ffc62e', .4) for s in (-1, 1)] + [M(cap((0, 0, 1.45), (-.03, 0, 1.74), .026), '#8a93b5'), M(ball((-.03, 0, 1.79), .095), '#f2553d', .7, 50, .15)]
    if nod: hd = [M(turn(m.f, nod, (0, 0, .95), 'x'), (lambda c: (lambda x, y, z: c(x, *_un(y, z, nod))))(m.c) if callable(m.c) else m.c, m.spec, m.gl, m.em) for m in hd]
    b += hd
    for i, s in enumerate((-1, 1)):
        a = math.radians(arm[i] if arm[i] > 60 else arm[i] + walk * s * -28); X, Z = math.sin(a) * .12 if arm[i] > 60 else math.sin(a) * .34, .74 - math.cos(a) * .36; o = .52 if arm[i] <= 60 else .66
        b += [M(cap((0, s * .37, .74), (X, s * o, Z), .07), '#8a93b5', .4), M(ball((X, s * (o + .02), Z - (.04 if arm[i] <= 60 else -.05)), .13), '#ffc62e', .5)]
    return b + [M(cap((-.25, 0, .62), (-.46, 0, .62), .03), '#c98a1e'), M(sm(.03, ring((-.52, .1, .62), .08, .034, 'x'), ring((-.52, -.1, .62), .08, .034, 'x')), '#ffc62e', .7, 40)]
def _un(y, z, d): a = np.deg2rad(d); C, S = F(np.cos(a)), F(np.sin(a)); z = z - F(.95); return C * y + S * z, -S * y + C * z + F(.95)
# ---------------- flat-on bricks and icons (front camera)
def prism(poly, d=.12, rr=.05):
    P = [np.array(p, F) for p in poly]
    def f(x, y, z):
        dd = np.full(len(x), 1e9, F); s = np.ones(len(x), F); n = len(P)
        for i in range(n):
            a, b = P[i], P[i - 1]; e = b - a; wx, wy = y - a[0], z - a[1]; t = np.clip((wx * e[0] + wy * e[1]) / (e @ e), 0, 1); dd = np.minimum(dd, (wx - e[0] * t) ** 2 + (wy - e[1] * t) ** 2)
            c1, c2, c3 = z >= a[1], z < b[1], e[0] * wy > e[1] * wx; q = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3); s[q] *= -1
        q = s * np.sqrt(dd); a, b = q, np.abs(x) - d; a = a + 0; return np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) + np.minimum(np.maximum(a, b), 0) - rr
    return f
def star(r=.42, k=.5, d=.1, rr=.06): return prism([(math.sin(i * math.pi / 5) * (r if i % 2 == 0 else r * k), math.cos(i * math.pi / 5) * (r if i % 2 == 0 else r * k)) for i in range(10)], d, rr)
def bend(sg):   # a quarter-turn arrow
    f = lambda x, y, z: np.where((z > -.08) | (y * sg < 0), np.sqrt(np.maximum(np.abs(np.hypot(y, z + .08) - .24) - .055, 0) ** 2 + np.maximum(np.abs(x) - .06, 0) ** 2) - .045, 9)
    leg = box((0, -sg * .24, -.24), (.105, .1, .2), .045); hd = prism([(sg * .24 - .2, -.08), (sg * .24 + .2, -.08), (sg * .24, -.36)], .07, .04); return sm(.02, lambda x, y, z: np.maximum(f(x, y, z), -(z + .1)), leg, hd)
W = '#fffaf0'
IC = {
 'i-fwd': [M(sm(.02, prism([(-.34, .06), (0, .42), (.34, .06)], .07, .05), box((0, 0, -.16), (.12, .15, .28), .05)), W, .5)],
 'i-left': [M(bend(-1), W, .5)], 'i-right': [M(bend(1), W, .5)], 'i-star': [M(star(), '#ffe07a', .6)],
 'i-wall': [M(box((0, y, z), (.12, .17, .1), .035), c, .3) for y, z, c in ((-.2, -.26, '#ffb08a'), (.18, -.26, '#ff8f66'), (-.38, -.03, '#ff8f66'), (0, -.03, '#ffb08a'), (.38, -.03, '#ff8f66'), (-.2, .2, '#ff8f66'), (.18, .2, '#ffb08a'))],
 'i-loop': [M(sm(.02, *[turn(sm(.02, lambda x, y, z: np.maximum(np.sqrt(np.maximum(np.abs(np.hypot(y, z) - .3) - .05, 0) ** 2 + np.maximum(np.abs(x) - .06, 0) ** 2) - .04, -(z - .02)), prism([(.12, .1), (.48, .1), (.3, -.18)], .07, .035)), a, (0, 0, 0), 'x') for a in (0, 180)]), W, .5)],
 'i-play': [M(prism([(-.24, .34), (.36, 0), (-.24, -.34)], .1, .08), W, .5)], 'i-stop': [M(box((0, 0, 0), (.14, .32, .32), .1), '#ff6b5a', .5)],
 'i-fast': [M(prism([(-.42, .28), (.0, 0), (-.42, -.28)], .08, .06), '#ffc62e', .5), M(prism([(.02, .28), (.44, 0), (.02, -.28)], .08, .06), '#ffc62e', .5)],
 'i-next': [M(sm(.02, prism([(.04, .34), (.42, 0), (.04, -.34)], .07, .05), box((0, -.18, 0), (.12, .28, .13), .05)), '#3f9af0', .5)],
 'i-clr': [M(turn(cap((0, 0, .05), (0, 0, .55), .045), 25, (0, 0, 0), 'x'), '#c98a4a'), M(turn(box((0, 0, 0), (.09, .16, .06), .03), 25, (0, 0, 0), 'x'), '#f0463c'), M(turn(bump(cyl((0, 0, -.24), .28, .2, .04, 'z', .14), .03, 40), 25, (0, 0, 0), 'x'), speck('#ffd66a', '#e8a83a', 30), .1)],
 'i-bug': [M(egg((0, 0, -.05), (.22, .36, .33)), lambda x, y, z: np.where(((np.abs(y) < .02) | (np.hypot(y - .17, z - .08) < .07) | (np.hypot(y + .17, z - .08) < .07) | (np.hypot(y - .2, z + .16) < .06) | (np.hypot(y + .2, z + .16) < .06))[:, None], hx('#2a1a24'), hx('#f0463c')), .7, 40), M(ball((.02, 0, .3), .17), '#33222e', .5), M(ball((.16, .07, .34), .045), '#fff'  '000', .5) if 0 else M(ball((.16, .07, .34), .045), '#ffffff', .5), M(ball((.16, -.07, .34), .045), '#ffffff', .5), M(cap((0, .06, .42), (0, .16, .56), .018), '#33222e'), M(cap((0, -.06, .42), (0, -.16, .56), .018), '#33222e')],
 'i-map': [M(prism([(-.45 + i * .3, .26 + (i % 2) * .06), (-.45 + i * .3, -.32 + (i % 2) * .06), (-.15 + i * .3, -.26 - (i % 2) * .06), (-.15 + i * .3, .32 - (i % 2) * .06)], .04, .02), lambda x, y, z, c=c: np.where((np.abs(z - .14 * np.sin(y * 9)) < .035)[:, None] & (np.sin(y * 50) > -.3)[:, None], hx('#e8543a'), hx(c)), .2) for i, c in enumerate(('#8fdc6a', '#bdeb8f', '#7fd4f2'))],
 'gemI': [M(lambda x, y, z: gem(12)[0].f(y * 1.25 + x * .3, y * .3 - x * 1.25, z * 1.25 + .5) * .8, lambda x, y, z: gem(12)[0].c(y * 1.25 + x * .3, y * .3 - x * 1.25, z * 1.25 + .5), 1.2, 24)],
 'i-lock': [M(box((0, 0, -.12), (.14, .28, .24), .08), '#ffc62e', .5), M(sm(.02, lambda x, y, z: np.maximum(np.sqrt((np.hypot(y, z - .14) - .17) ** 2 + x * x) - .05, .12 - z)), '#b9c0d8', .6), M(ball((.13, 0, -.1), .05), '#5a3a10')],
 'medal1': None, 'medal2': None, 'medal3': None}
for i, (c, c2) in enumerate((('#e08a4a', '#ffc08a'), ('#c4cee0', '#ffffff'), ('#ffb81e', '#ffe48a'))):
    IC[f'medal{i + 1}'] = [M(prism([(-.3, .85), (-.02, .85), (.12, .3), (-.14, .3)], .03, .01), '#3f7af0'), M(prism([(.3, .85), (.02, .85), (-.12, .3), (.14, .3)], .035, .01), '#ff5a7a'), M(cyl((0, 0, 0), .42, .07, .03, 'x'), c, .8, 30), M(ring((.07, 0, 0), .35, .025, 'x'), c2, .8), M(sm(.01, move([M(star(.24, .5, .04, .02), c2)], (.07, 0, 0))[0].f), c2, .9)]
# ---------------- the list: name -> (parts, box, tile px, shadow)
B1 = (-.76, .76, -.95, .5); T1 = (-.9, .9, -.55, 1.55); S1 = (-.8, .8, -.5, .95); Q = {}
for b in BI:
    for v in (0, 1): Q[f'g-{b}{v}'] = (ground(b, v), B1, TW, 0)
    Q[f'p-{b}'] = (plate(b), B1, TW, 0); Q[f'u-{b}'] = (under(b), (-.76, .76, -1.5, .1), 130, 0)
Q['g-water'] = (liquid('water'), B1, TW, 0); Q['g-lava'] = (liquid('lava'), B1, TW, 0)
t = lambda n, p, bx=T1, px=TW: Q.__setitem__(n, (p, bx, px, 1))
t('tree1', tree()); t('tree2', tree('#f0a02a', '#ffd04a', None, 2)); t('tree3', tree('#ff8fc0', '#ffc4de', None, 3)); t('pine', pine()); t('pineS', pine('#2f8f7a', '#4fb898', True)); t('palm', palm()); t('cactus', cactus()); t('cactus2', cactus(1), S1)
t('rock-gr', rock('#9aa3b4', '#b8c0ce', None, 1), S1); t('rock-sa', rock('#d9703a', '#f09455', None, 2, .8)); t('rock-sn', rock('#6f9ccc', '#8fb8e0', '#ffffff', 3, .6), S1); t('rock-la', spikes(), S1); t('rock-mo', rock('#8f86c0', '#aba3d8', None, 5, .55), S1)
t('bush', bush('#46b03a', '#7ed04c', '#ff4a6a'), S1); t('stump', stump(), S1); t('mush', mushroom(), S1); t('flow1', flowers(['#ff5a7a', '#ffffff', '#ff9ad0', '#ffd23a']), S1); t('flow2', flowers(['#8f7aff', '#5ac0ff', '#ffffff', '#c98aff', '#ff8a5a']), S1)
t('house', house()); t('houseL', house(lit=True)); t('house2', house('#cfeeff', '#4a78e0')); t('mill0', windmill(0)); t('mill1', windmill(30)); t('mill2', windmill(60)); t('tent', tent(), S1); t('snowman', snowman()); t('igloo', igloo(), S1)
t('crys1', crystal('#5ad0ff', '#c0f4ff', 0), S1); t('crys2', crystal('#6fdc4a', '#d4ffa0', 2), S1); t('volc', volcano(), S1); t('dead', deadtree()); t('alien', alien(), S1); t('rocket', rocket()); t('flag', flag(), T1, 120)
for i, (c, c2) in enumerate((('#ff6b5a', '#ffb09a'), ('#3fa0f0', '#a0d4ff'), ('#ffc62e', '#fff0b0'))): t(f'blk{i}', toyblock(c, c2), S1)
t('egg', egg_(), S1, 130)
for k in range(4): t(f'gem{k}', gem(k * 11.25), S1, 150)
for a, n in ((0, 0), (90, 1)):
    for c, w in (('', '#fff9ef'), ('P', '#ffa0d0'), ('B', '#8fd0ff'), ('Y', '#ffe07a')): t(f'sheep{c}{n}', spin(sheep(w), a), S1)
    t(f'sheepE{n}', spin(sheep(pose='eat'), a), S1); t(f'sheepH{n}', spin(sheep(pose='hop'), a), S1); t(f'frog{n}', spin(frog(), a), S1); t(f'frogJ{n}', spin(frog('jump'), a), S1); t(f'snail{n}', spin(snail(), a), S1); t(f'chick{n}', spin(chick(), a), S1, 130)
t('frogC', spin(frog('croak'), 45), S1)
Q['cloud1'] = (cloud(), (-1.3, 1.3, -.3, 1.1), 150, 0); Q['cloud2'] = (cloud(seed=3)[:1], (-1.3, 1.3, -.3, 1.1), 110, 0); Q['balloon'] = (balloon(), (-.8, .8, -.1, 1.7), 150, 0)
RB = (-1.05, 1.05, -.6, 1.85); RP = 200
for d in range(4):
    t(f'r{d}', spin(robot(), d * 90), RB, RP); t(f'rw{d}a', spin(robot(walk=1), d * 90), RB, RP); t(f'rw{d}b', spin(robot(walk=-1), d * 90), RB, RP); t(f'rt{d}', spin(robot(), d * 90 + 45), RB, RP)
for d in (0, 1):
    for f_ in ('blink', 'look', 'hmm', 'dizzy'): t(f'r{d}{f_}', spin(robot(f_, arm=(120, 8) if f_ == 'hmm' else (8, 8)), d * 90), RB, RP)
for i, (n, kw) in enumerate((('wave', dict(face='happy', arm=(8, 150), nod=6)), ('wave2', dict(face='happy', arm=(8, 125), nod=-3)), ('cheer', dict(face='happy', arm=(155, 155))), ('blink', dict(face='blink')), ('danceA', dict(face='happy', arm=(150, 20), nod=9)), ('danceB', dict(face='happy', arm=(20, 150), nod=-9)), ('dizzy', dict(face='dizzy', nod=8)))): t('rf' + n, spin(robot(**kw), 45), RB, RP)
def one(n):
    if n in IC: im, (ax, ay) = render(IC[n], 150, (-.62, .62, -.62, 1.0 if n[0] == 'm' else .66), 2, False, cam=sdf.FRONT, amb=.8); px = 150
    else: p, bx, px, sh = Q[n]; im, (ax, ay) = render(p, px, bx, 2, bool(sh))
    a = np.array(im)[..., 3]; ys, xs = np.nonzero(a > 3); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; im = im.crop((x0, y0, x1, y1)); im.save(H / f'{n}.png')
    return n, [round(float((ax - x0) / (x1 - x0)), 4), round(float((ay - y0) / (y1 - y0)), 4), px]
if __name__ == '__main__':
    N = sys.argv[1:] or [*Q, *IC]; N = [n for n in [*Q, *IC] if any(n == a or (a.endswith('*') and n.startswith(a[:-1])) for a in N)] if sys.argv[1:] else N
    fj = H / 'anchors.json'; A = json.loads(fj.read_text()) if fj.exists() else {}
    with Pool(4) as p:
        for n, a in p.imap_unordered(one, N): A[n] = a
    fj.write_text(json.dumps(dict(sorted(A.items())))); print(len(N), 'pictures')
