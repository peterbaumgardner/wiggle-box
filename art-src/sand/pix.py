"""Pixel sprites: small solid models lit from the upper left, painted with four-tone colour ramps, no smoothing, dark outline.
Coordinates are pixels: x right, y away from you, z up."""
import sys, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'robo'))
import numpy as np
from PIL import Image
import sdf
from sdf import F, sm, cut, turn
K = 1 / 16
RAMP = dict(green=('#1d5c3c', '#2f9a48', '#62c94b', '#b4ee62'), lime=('#3a7a2a', '#67b32e', '#a6dc3c', '#e4f97a'), cream=('#b98a5c', '#e8c48a', '#fbe6b4', '#fffbe0'), orange=('#a33a1c', '#e0662a', '#ff9a3c', '#ffd06a'), red=('#7c1c34', '#c22f3a', '#ee5548', '#ff9a78'),
  blue=('#22386e', '#2f62b8', '#4a9aea', '#9ad8ff'), navy=('#1a1c3c', '#2a3260', '#44528c', '#7a8cc0'), purple=('#4a2670', '#7a3fae', '#b06ade', '#e4b0ff'), pink=('#93285e', '#d4488c', '#ff82b4', '#ffc4dc'), yellow=('#a3621a', '#e09a1e', '#ffcc34', '#fff08a'),
  brown=('#4a2a20', '#7c4a2c', '#b0743e', '#dca868'), skin=('#a05a3c', '#d68a5a', '#f6b884', '#ffdcb0'), dark=('#8a4a30', '#a8623c', '#c8845a', '#e4a878'), white=('#8a94b8', '#c4cee4', '#eef4fc', '#ffffff'), grey=('#3c4460', '#666f8e', '#98a2bc', '#d0d8e8'), black=('#12101f', '#221f36', '#3a3654', '#666284'),
  teal=('#14505c', '#1f8a8a', '#3cc4b0', '#a0f4d8'), straw=('#8a5a1e', '#c08a30', '#e8bc54', '#fbe08c'), glow=('#ff9a2a', '#ffc83c', '#ffe87a', '#ffffd8'), ice=('#4a86c4', '#7ab8e8', '#b4e4fc', '#f4ffff'), moon=('#8a86b8', '#b8b6dc', '#e4e4f8', '#ffffff'))
R_ = {k: np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in v]) for k, v in RAMP.items()}
p = lambda *a: tuple(q * K for q in a)
def ball(x, y, z, r): return sdf.ball(p(x, y, z), r * K)
def egg(x, y, z, a, b, c): return sdf.egg(p(x, y, z), p(a, b, c))
def box(x, y, z, a, b, c, r=1): return sdf.box(p(x, y, z), p(a, b, c), r * K)
def cap(a, b, r, r2=None): return sdf.cap(p(*a), p(*b), r * K, None if r2 is None else r2 * K)
def cyl(x, y, z, r, h, ax='z', r2=None, rr=.6): return sdf.cyl(p(x, y, z), r * K, h * K, rr * K, ax, None if r2 is None else r2 * K)
def poly(pts, y=0, d=1.5, rr=.3):
    P = [np.array(p(*q), F) for q in pts]
    def f(x, Y, z):
        dd = np.full(len(x), 1e9, F); s = np.ones(len(x), F)
        for i in range(len(P)):
            a, b = P[i], P[i - 1]; e = b - a; wx, wy = x - a[0], z - a[1]; t = np.clip((wx * e[0] + wy * e[1]) / (e @ e), 0, 1); dd = np.minimum(dd, (wx - e[0] * t) ** 2 + (wy - e[1] * t) ** 2)
            c1, c2, c3 = z >= a[1], z < b[1], e[0] * wy > e[1] * wx; q = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3); s[q] *= -1
        q = s * np.sqrt(dd); b = np.abs(Y - y * K) - d * K; return np.sqrt(np.maximum(q, 0) ** 2 + np.maximum(b, 0) ** 2) + np.minimum(np.maximum(q, b), 0) - rr * K
    return f
def tilt(f, deg, x=0, z=0): return turn(f, deg, p(x, 0, z), 'y')   # + leans to the right... seen from the side
L = np.array([-.55, -.62, .72], F); L /= np.linalg.norm(L)
def draw(ms, w, h, ox=None, gz=1, outline=True, marks=(), th=(.27, .52, .84), flat=()):
    """ms: [(shape, ramp name)]; the picture is w x h pixels, x=0 at column ox (default the middle), z=0 is gz rows above the bottom.
    marks: (x, z, rows of characters) painted on top: X black, O white, w cream, r red, p pink, y yellow, b blue."""
    ox = w / 2 if ox is None else ox; X, Z = np.meshgrid((np.arange(w, dtype=F) + .5 - ox) * K, (h - gz - np.arange(h, dtype=F) - .5) * K); n = w * h
    o = np.stack([X.ravel(), np.full(n, -5, F), Z.ravel()], 1); D = np.array([0, 1, 0], F)
    def dist(q, wid=False):
        x, y, z = q[:, 0], q[:, 1], q[:, 2]; best = ids = None
        for i, m in enumerate(ms):
            d = m[0](x, y, z).astype(F)
            if best is None: best, ids = d, np.zeros(len(d), int)
            else: ids = np.where(d < best, i, ids); best = np.minimum(best, d)
        return (best, ids) if wid else best
    t = np.zeros(n, F); hit = np.zeros(n, bool); al = np.arange(n)
    for _ in range(110):
        if not len(al): break
        d = dist(o[al] + D * t[al, None]); t[al] += d * F(.85); hh = d < .003; hit[al[hh]] = True; al = al[~hh & (t[al] < 10)]
    img = np.zeros((h, w, 4), np.uint8); I = np.nonzero(hit)[0]; q = o[I] + D * t[I, None]; _, ids = dist(q, True); nn = np.zeros_like(q); e = F(.02)
    for k in ((1, -1, -1), (-1, -1, 1), (-1, 1, -1), (1, 1, 1)): k = np.array(k, F); nn += k * dist(q + k * e)[:, None]
    nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9
    sh = np.ones(len(I), F); s = np.full(len(I), .06, F)
    for _ in range(18): d = dist(q + nn * F(.03) + L * s[:, None]); sh = np.minimum(sh, np.clip(7 * d / s, 0, 1)); s += np.clip(d, .04, .3)
    ao = np.clip(1 - 1.3 * sum(np.clip(r - dist(q + nn * F(r)), 0, 1) for r in (.1, .25)), .3, 1)
    v = .24 * ao + .22 * np.clip(nn[:, 2] * .5 + .5, 0, 1) * ao + .72 * np.clip(nn @ L, 0, 1) * sh
    T = (v > th[0]).astype(int) + (v > th[1]) + (v > th[2])
    for i, m in enumerate(ms):
        g = ids == i
        if g.any(): tt = np.clip(T[g], 2, 3) if (len(m) > 2 and m[2] == 'lit') else T[g]; img.reshape(-1, 4)[I[g], :3] = R_[m[1]][tt]; img.reshape(-1, 4)[I[g], 3] = 255
    dep = np.full(n, 99, F); dep[I] = t[I]; dep = dep.reshape(h, w); idm = np.full(n, -1); idm[I] = ids; idm = idm.reshape(h, w)
    out = img.copy()
    if outline:
        for y in range(h):
            for x in range(w):
                nb = [(y + a, x + b) for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)) if 0 <= y + a < h and 0 <= x + b < w]
                if not img[y, x, 3]:
                    k = [q for q in nb if img[q][3]]
                    if k: out[y, x] = [*(R_[ms[idm[k[0]]][1]][0] * .42 + np.array([6, 4, 14])).astype(int), 255]
                else:
                    for q in nb:
                        if img[q][3] and dep[y, x] - dep[q] > .16 and idm[q] != idm[y, x]: out[y, x, :3] = (R_[ms[idm[y, x]][1]][0] * .85).astype(int)
    C = dict(X=(18, 16, 31), O=(255, 255, 255), w=(255, 246, 214), r=(238, 85, 72), p=(255, 130, 180), y=(255, 204, 52), b=(74, 154, 234), d=(74, 42, 32), g=(98, 201, 75), D=(58, 54, 84))
    for mx, mz, rows in marks:
        c0 = int(round(ox + mx)); r0 = int(round(h - gz - mz))
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in C and 0 <= r0 + j < h and 0 <= c0 + i < w: out[r0 + j, c0 + i] = [*C[ch], 255]
    return Image.fromarray(out)
def chars(rows, col):
    """a picture typed in by hand: one character per pixel"""
    w = max(map(len, rows)); a = np.zeros((len(rows), w, 4), np.uint8)
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c in col: a[j, i] = [*(int(col[c][k:k + 2], 16) for k in (1, 3, 5)), 255]
    return Image.fromarray(a)
