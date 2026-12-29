"""python3 art-src/fireworks/make.py [names...]"""
import sys, importlib
from pathlib import Path
H=Path(__file__).parent; sys.path.insert(0,str(H)); sys.dont_write_bytecode=True
import kit
for m in ('folk','lamps','town','scene'):
    if not (H/f'{m}.py').exists(): continue
    for k,(f,w,h) in importlib.import_module(m).A.items():
        if not sys.argv[1:] or any(k.startswith(o) for o in sys.argv[1:]): (H/f'{k}.svg').write_text(kit.svg(k,f,w,h))
