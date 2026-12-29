"""The home-screen picture, put together from the same models.   python3 tile.py  -> tile.png"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, str(Path(__file__).parent))
from sdf import render, spin
import make
H = Path(__file__).parent; W, HH, TW = 1280, 960, 262; A = json.loads((H / 'anchors.json').read_text())
im = Image.new('RGBA', (W, HH)); d = ImageDraw.Draw(im)
for y in range(HH): k = y / HH; d.line([(0, y), (W, y)], fill=(int(60 + 130 * k), int(172 + 62 * k), int(244 + 11 * k), 255))
def big(n, s): p, bx, px, sh = make.Q[n]; return render(p, s, bx, 2, bool(sh))
C = {}
def put(n, x, y, z=0, k=1.):
    s = round(TW * k)
    if (n, s) not in C: C[n, s] = big(n, s)
    i, (ax, ay) = C[n, s]; sx, sy = 640 + (x - y) * TW / 2, 352 + (x + y) * TW / 4 - z * TW * .612; im.alpha_composite(i, (max(0, round(sx - ax)), max(0, round(sy - ay)))) if sx - ax >= 0 and sy - ay >= 0 else im.paste(Image.alpha_composite(im.crop((0, 0, W, HH)), _off(i, round(sx - ax), round(sy - ay))), (0, 0))
def _off(i, x, y): t = Image.new('RGBA', (W, HH)); t.paste(i, (x, y)); return t
def fly(n, x, y, s): i, _ = big(n, s); im.paste(Image.alpha_composite(im, _off(i, x, y)), (0, 0))
fly('cloud1', -60, 60, 200); fly('cloud1', 880, 20, 240); fly('balloon', 90, 40, 230)
R = range(-1, 4)
for s in range(-2, 7):
    for x in R:
        y = s - x
        if y in R and (x == 3 or y == 3): put('u-gr', x, y)
wet = {(3, 0), (3, 1), (2, 0)}
for s in range(-2, 7):
    for x in R:
        y = s - x
        if y in R: put('g-water' if (x, y) in wet else 'p-gr' if y == 1 and x < 3 else f'g-gr{(x + y) % 2}', x, y)
for n, x, y, z, k in sorted((('house', -1, 0, 0, 1.1), ('tree1', 0, -1, 0, 1.05), ('tree3', -1, 2, 0, 1), ('pine', 1, -1, 0, 1.1), ('flow1', -1, 3, 0, 1), ('sheep0', 0, 2.6, 0, 1.15), ('frog1', 3, 2, 0, 1.1), ('rfwave', 1.35, 1.35, .05, 1.5), ('mush', 1.3, 3, 0, 1), ('gem1', 2.75, 3.0, .1, 1.3), ('blk0', 3, -1, 0, 1)), key=lambda q: q[1] + q[2]): put(n, x, y, z, k)
im.convert('RGB').resize((640, 480), Image.LANCZOS).save(H / 'tile.png')
