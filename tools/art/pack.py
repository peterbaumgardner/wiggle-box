#!/usr/bin/env python3
"""Pack a game's pictures into one atlas.   python3 tools/art/pack.py <key> [--scale 1] [--quality 88]

Reads art-src/<key>/   (sources, kept in the repo, never shipped)
  *.svg      our own drawings. Drawn by resvg at their own width/height times --scale. Gradients, masks, clip paths, blur,
             feTurbulence/feDisplacementMap grain, text in the app's fonts all work.
  *.png      CC0 pictures (or parts of them), as they are
  bg-*.*     backgrounds: not packed; written as games/<key>/art/bg-*.webp (no transparency needed)
  pack.json  optional: {"sizes": {"duck": 256}, "scale": 2}: longest side in atlas pixels for single pictures
Writes games/<key>/art/atlas.webp, games/<key>/<key>-art.js (art.atlas call) and prints the sizes.
Then add 'games/<key>/<key>-art.js' first in the game's `files` in games/registry.js (already done for all 28)."""
import sys, json, io
from pathlib import Path
from PIL import Image
import resvg_py
ROOT = Path(__file__).resolve().parents[2]
def arg(n, d): return type(d)(sys.argv[sys.argv.index('--' + n) + 1]) if '--' + n in sys.argv else d
FONTS = [str(p) for p in Path('/tmp/rig').glob('*.ttf')] + [str(p) for p in Path('/tmp/rig/fonts').glob('*.ttf')]
def render(f, scale):
    if f.suffix == '.svg':
        b = resvg_py.svg_to_bytes(svg_path=str(f), zoom=1, font_files=FONTS)
        if scale != 1:
            w = Image.open(io.BytesIO(bytes(b))).width
            b = resvg_py.svg_to_bytes(svg_path=str(f), width=max(1, round(w * scale)), font_files=FONTS)
        return Image.open(io.BytesIO(bytes(b))).convert('RGBA')
    return Image.open(f).convert('RGBA')
def main():
    key = sys.argv[1]; src = ROOT / 'art-src' / key; out = ROOT / 'games' / key / 'art'; out.mkdir(parents=True, exist_ok=True)
    cfg = json.loads((src / 'pack.json').read_text()) if (src / 'pack.json').exists() else {}
    scale = arg('scale', float(cfg.get('scale', 1))); q = arg('quality', 88); items = []
    for f in sorted([*src.glob('*.svg'), *src.glob('*.png')]):
        if f.stem.startswith('tile'): im = render(f, 1).convert('RGB'); im.thumbnail((640, 480)); im.save(ROOT / 'games' / key / 'tile.webp', quality=82, method=6); continue
        if f.stem.startswith('bg-'):
            im = render(f, 1); a = im.getextrema()[3][0] < 255; (im if a else im.convert('RGB')).save(out / (f.stem + '.webp'), quality=80, method=6); print('bg', f.stem, im.size, (out / (f.stem + '.webp')).stat().st_size // 1024, 'KB'); continue
        im = render(f, scale); m = cfg.get('sizes', {}).get(f.stem)
        if m: k = m / max(im.size); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        items.append((f.stem, im))
    if not items: return print('nothing to pack')
    items.sort(key=lambda i: -i[1].height); area = sum((i.width + 4) * (i.height + 4) for _, i in items); W = max(512, min(4096, max(int(area ** .5 * 1.08), max(i.width for _, i in items) + 4)))
    x = y = 2; row = 0; pos = {}
    for n, i in items:
        if x + i.width + 2 > W: x = 2; y += row + 4; row = 0
        pos[n] = (x, y, i.width, i.height); x += i.width + 4; row = max(row, i.height)
    H = y + row + 2
    if H > 4096: print(f'!! atlas is {W}x{H}: over 4096, some tablets cannot draw it. Use smaller sizes.')
    sheet = Image.new('RGBA', (W, H))
    for n, i in items: sheet.paste(i, pos[n][:2])
    sheet.save(out / 'atlas.webp', quality=q, method=6, alpha_quality=92)
    m = ','.join(f'{json.dumps(n)}:[{",".join(map(str, pos[n]))}]' for n, _ in sorted(items))
    (ROOT / 'games' / key / f'{key}-art.js').write_text(f"/* made by tools/art/pack.py from art-src/{key}/: don't edit by hand */\nart.atlas('{key}','games/{key}/art/atlas.webp',{{_:[{W},{H}],{m}}});\n")
    print(f'{len(items)} pictures, atlas {W}x{H}, {(out / "atlas.webp").stat().st_size // 1024} KB')
main()
