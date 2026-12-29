#!/usr/bin/env python3
"""Contact sheet, to look at many pictures at once.   python3 tools/art/look.py out.jpg [--cols 6] [--cell 220] [--bg '#8aa'] files...
SVG and PNG; names are written under each picture."""
import sys, io
from pathlib import Path
from PIL import Image, ImageDraw
import resvg_py
a = sys.argv[1:]; out = a.pop(0)
def opt(n, d):
    if '--' + n in a: i = a.index('--' + n); v = a[i + 1]; del a[i:i + 2]; return type(d)(v)
    return d
cols, cell, bg = opt('cols', 6), opt('cell', 220), opt('bg', '#8aa0a8'); F = [str(p) for p in Path('/tmp/rig').glob('**/*.ttf') if 'node_modules' not in str(p)]
rows = -(-len(a) // cols); s = Image.new('RGB', (cols * cell, rows * (cell + 16)), bg); d = ImageDraw.Draw(s)
for i, f in enumerate(a):
    im = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_path=f, font_files=F)))) if f.endswith('.svg') else Image.open(f)
    im = im.convert('RGBA'); k = min((cell - 8) / im.width, (cell - 8) / im.height, 4); im = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.LANCZOS)
    x, y = i % cols * cell, i // cols * (cell + 16); s.paste(im, (x + (cell - im.width) // 2, y + (cell - im.height) // 2), im); d.text((x + 4, y + cell), Path(f).stem[:34], fill='#000')
s.save(out, quality=86); print(out, s.size)
