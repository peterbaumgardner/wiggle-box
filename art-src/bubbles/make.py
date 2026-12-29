"""python3 art-src/bubbles/make.py : writes every picture of the reef as svg, and prints where the eyes are."""
import sys, json, importlib
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent)); sys.dont_write_bytecode=True
import kit
H=Path(__file__).parent
only=sys.argv[1:]
for m in ('fish','animals','things','reef','ui','scene'):
    if not (H/f'{m}.py').exists(): continue
    M=importlib.import_module(m)
    for k,(f,w,h) in M.A.items():
        s=kit.svg(k,f,w,h)
        if only and not any(k.startswith(o) for o in only): continue
        (H/f'{k}.svg').write_text(s)
(H/'eyes.json').write_text(json.dumps(kit.EYES))
