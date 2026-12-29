"""A tiny ray marcher (numpy only) for toy-block pictures in the game's own isometric view.
World: x goes down-right on screen, y down-left, z up. One tile is 1x1; its diamond is TW px wide and TW/2 high."""
import numpy as np
from PIL import Image
F = np.float32
s2, s3 = .5 ** .5, 3 ** .5 / 2
R = np.array([s2, -s2, 0], F); U = np.array([-s2 / 2, -s2 / 2, s3], F); D = np.array([-s3 * s2, -s3 * s2, -.5], F)
L = np.array([-.28, .62, 1.05], F); L /= np.linalg.norm(L)
CAM = (R, U, D, L)
_l = np.array([.75, -.42, .72], F); FRONT = (np.array([0, 1, 0], F), np.array([-.16, 0, .987], F), np.array([-.987, 0, -.16], F), _l / np.linalg.norm(_l))
def hx(h): return np.array([(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)], F)
# ---- shapes: f(x,y,z)->distance
def ball(c, r): return lambda x, y, z: np.sqrt((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) - F(r)
def egg(c, r):
    def f(x, y, z):
        a, b, d = (x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]; k = np.sqrt(a * a + b * b + d * d)
        g = np.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2) + F(1e-6); return k * (k - 1) / g
    return f
def box(c, h, r=.05):
    def f(x, y, z):
        a, b, d = np.abs(x - c[0]) - F(h[0] - r), np.abs(y - c[1]) - F(h[1] - r), np.abs(z - c[2]) - F(h[2] - r)
        return np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2 + np.maximum(d, 0) ** 2) + np.minimum(np.maximum(a, np.maximum(b, d)), 0) - F(r)
    return f
def cap(a, b, r, r2=None):
    a = np.array(a, F); b = np.array(b, F); ba = b - a; q = F(ba @ ba); r2 = r if r2 is None else r2
    def f(x, y, z):
        h = np.clip(((x - a[0]) * ba[0] + (y - a[1]) * ba[1] + (z - a[2]) * ba[2]) / q, 0, 1)
        return np.sqrt((x - a[0] - ba[0] * h) ** 2 + (y - a[1] - ba[1] * h) ** 2 + (z - a[2] - ba[2] * h) ** 2) - (r + (r2 - r) * h)
    return f
def cyl(c, r, h, rr=.03, ax='z', r2=None):
    """rounded cylinder (or cone when r2 is given: r at the bottom, r2 on top)"""
    r2 = r if r2 is None else r2
    def f(x, y, z):
        X, Y, Z = x - c[0], y - c[1], z - c[2]
        if ax == 'x': X, Z = Z, X
        elif ax == 'y': Y, Z = Z, Y
        k = np.clip((Z + h) / (2 * h), 0, 1); a = np.sqrt(X * X + Y * Y) - (r + (r2 - r) * k) + rr; b = np.abs(Z) - h + rr
        s = 1 / (1 + ((r2 - r) / (2 * h)) ** 2) ** .5
        return (np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) + np.minimum(np.maximum(a, b), 0) - rr) * F(s)
    return f
def ring(c, R0, r, ax='z'):
    def f(x, y, z):
        X, Y, Z = x - c[0], y - c[1], z - c[2]
        if ax == 'x': X, Z = Z, X
        elif ax == 'y': Y, Z = Z, Y
        return np.sqrt((np.sqrt(X * X + Y * Y) - R0) ** 2 + Z * Z) - F(r)
    return f
def sm(k, *fs):
    def f(x, y, z):
        d = fs[0](x, y, z)
        for g in fs[1:]:
            e = g(x, y, z); h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k * F(.25)
        return d
    return f
def cut(a, b, k=.02):
    def f(x, y, z):
        d, e = a(x, y, z), -b(x, y, z); h = np.maximum(k - np.abs(d - e), 0) / k; return np.maximum(d, e) + h * h * k * F(.25)
    return f
def turn(f, deg, c=(0, 0, 0), ax='z'):
    a = np.deg2rad(deg); C, S = F(np.cos(a)), F(np.sin(a))
    def g(x, y, z):
        x, y, z = x - c[0], y - c[1], z - c[2]
        if ax == 'z': x, y = C * x + S * y, -S * x + C * y
        elif ax == 'y': x, z = C * x - S * z, S * x + C * z
        else: y, z = C * y + S * z, -S * y + C * z
        return f(x + c[0], y + c[1], z + c[2])
    return g
def bump(f, amp, fr, seed=0.):
    def g(x, y, z):
        return f(x, y, z) + F(amp) * (np.sin(x * fr + seed + 1.3 * np.sin(y * fr * .7 + seed)) * np.sin(y * fr * 1.1 + seed * 2 + z * fr * .6) + np.sin(z * fr * 1.2 + x * fr * .5 + seed * 3)) * F(.5)
    return g
def noise(x, y, z, fr, s=0.):
    return (np.sin(x * fr + s + 1.7 * np.sin(y * fr * .8 + s)) + np.sin(y * fr * 1.23 + s * 2 + 1.7 * np.sin(z * fr * .9 + s)) + np.sin(z * fr * 1.1 + s * 3 + 1.7 * np.sin(x * fr * 1.05))) / 3
# ---- one thing in the scene
class M:
    def __init__(s, f, c, spec=.25, gl=30, em=0., keep=True): s.f, s.c, s.spec, s.gl, s.em = f, (hx(c) if isinstance(c, str) else c), spec, gl, em
def spin(ms, deg): return [M(turn(m.f, deg), (lambda c, d=deg: (lambda x, y, z: c(*_rot(x, y, z, d))))(m.c) if callable(m.c) else m.c, m.spec, m.gl, m.em) for m in ms]
def _rot(x, y, z, deg): a = np.deg2rad(deg); C, S = F(np.cos(a)), F(np.sin(a)); return C * x + S * y, -S * x + C * y, z
def move(ms, v): return [M((lambda f: (lambda x, y, z: f(x - v[0], y - v[1], z - v[2])))(m.f), (lambda c: (lambda x, y, z: c(x - v[0], y - v[1], z - v[2])))(m.c) if callable(m.c) else m.c, m.spec, m.gl, m.em) for m in ms]
def render(ms, px=160, box2=(-1, 1, -.7, 1.6), ss=2, shadow=True, ground=0., amb=1., rim=.25, shr=1.05, cam=None):
    """box2: left, right, bottom, top in screen units (1 = px/sqrt2 pixels). Returns the picture and the ground centre in it."""
    R, U, D, L = cam or CAM
    S = px * s2 * ss; w, h = int((box2[1] - box2[0]) * S) // ss * ss, int((box2[3] - box2[2]) * S) // ss * ss
    a = (np.arange(w, dtype=F) + .5) / S + box2[0]; b = box2[3] - (np.arange(h, dtype=F) + .5) / S; A, B = np.meshgrid(a, b); A, B = A.ravel(), B.ravel()
    o = R * A[:, None] + U * B[:, None] - D * F(6)
    def dist(p, wid=False):
        x, y, z = p[:, 0], p[:, 1], p[:, 2]; best = None
        for i, m in enumerate(ms):
            d = m.f(x, y, z).astype(F)
            if best is None: best = d; ids = np.zeros(len(d), np.int16)
            else:
                if wid: ids[d < best] = i
                best = np.minimum(best, d)
        return (best, ids) if wid else best
    n = w * h; t = np.zeros(n, F); live = np.arange(n); hit = np.zeros(n, bool)
    for k in range(90):
        if not len(live): break
        d = dist(o[live] + D * t[live, None]); t[live] += d * F(.9); hh = d < .0025; hit[live[hh]] = True; live = live[~hh & (t[live] < 13)]
    def soft(p, k=9., mx=2.6):
        res = np.ones(len(p), F); tt = np.full(len(p), .03, F); al = np.arange(len(p))
        for _ in range(26):
            if not len(al): break
            d = dist(p[al] + L * tt[al, None]); res[al] = np.minimum(res[al], np.clip(k * d / tt[al], 0, 1)); tt[al] += np.clip(d, .03, .3); al = al[(res[al] > .01) & (tt[al] < mx)]
        return res * res * (3 - 2 * res)
    def ao(p, nn):
        s = np.zeros(len(p), F)
        for i, e in enumerate((.04, .11, .22, .38)): s += np.clip(e - dist(p + nn * e), 0, 1) * (.75 ** i)
        return np.clip(1 - 1.5 * s, .22, 1)
    img = np.zeros((n, 4), F); I = np.nonzero(hit)[0]
    if len(I):
        p = o[I] + D * t[I, None]; _, ids = dist(p, True); e = F(.004); nn = np.zeros_like(p)
        for q in ((1, -1, -1), (-1, -1, 1), (-1, 1, -1), (1, 1, 1)): q = np.array(q, F); nn += q * dist(p + q * e)[:, None]
        nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9
        alb = np.zeros((len(I), 3), F); sp = np.zeros(len(I), F); gl = np.ones(len(I), F); em = np.zeros((len(I), 3), F)
        for i, m in enumerate(ms):
            q = ids == i
            if not q.any(): continue
            r = m.c(p[q, 0], p[q, 1], p[q, 2]) if callable(m.c) else m.c
            if isinstance(r, tuple): em[q] = r[1]; r = r[0]
            alb[q] = r; sp[q] = m.spec; gl[q] = m.gl
            if m.em: em[q] = alb[q] * m.em
        ndl = np.clip(nn @ L, 0, 1); sh = np.ones(len(I), F); lit = ndl > 0; sh[lit] = soft(p[lit] + nn[lit] * F(.015)); o_ = ao(p, nn)
        sky = np.array([.52, .63, .86], F) * amb; gnd = np.array([.46, .40, .34], F) * amb; up = (nn[:, 2:3] * .5 + .5)
        H = L - D; H = H / np.linalg.norm(H); s = np.clip(nn @ H, 0, 1) ** gl * sp * sh
        fr = np.clip(1 + nn @ D, 0, 1) ** 3 * rim * np.clip(nn[:, 2] + .5, 0, 1)
        c = alb * ((sky * up + gnd * (1 - up)) * o_[:, None] + np.array([1.5, 1.38, 1.15], F) * (ndl * sh)[:, None]) + s[:, None] + (fr * o_)[:, None] * sky + em
        c = c * 1.02; c = np.where(c > .7, .7 + (1 - np.exp(-(c - .7) / .3)) * .3, c)
        img[I, :3] = np.clip(c, 0, 1) ** (1 / 2.2); img[I, 3] = 1
    if shadow:
        J = np.nonzero(~hit)[0]; tg = (ground - o[J, 2]) / D[2]; p = o[J] + D * tg[:, None]; q = np.hypot(p[:, 0], p[:, 1]) < 1.6; J, p = J[q], p[q]
        k = soft(p + np.array([0, 0, .01], F)); a_ = ao(p, np.tile(np.array([0, 0, 1], F), (len(p), 1))); v = 1 - (.42 + .58 * k) * (.35 + .65 * a_); img[J, :3] = [.09, .10, .22]; img[J, 3] = np.clip(v * 1.0 - .02, 0, .5) * np.clip((shr - np.hypot(p[:, 0], p[:, 1])) / .35, 0, 1)
    im = img.reshape(h, w, 4); im[..., :3] *= im[..., 3:]; im = im.reshape(h // ss, ss, w // ss, ss, 4).mean((1, 3)); al = im[..., 3:]; im[..., :3] = np.where(al > 0, im[..., :3] / np.maximum(al, 1e-4), 0)
    out = Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA'); return out, (-box2[0] * S / ss, box2[3] * S / ss)
