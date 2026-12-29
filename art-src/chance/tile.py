"""The home posters of chance and paint, put together from their own pictures. python3 tile.py"""
import re,sys
from pathlib import Path
k=[0]
def emb(d,n,x,y,w,rot=0,col=None):
    s=(d/f'{n}.svg').read_text(); flip=False
    if col: s=s.replace('fill="#ffffff"',f'fill="{col}"').replace('#c9c9d2','#7a2a4a')
    k[0]+=1; q=f'n{k[0]}_'
    W,H=[float(v) for v in re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"',s).groups()] if 'viewBox' in s[:300] else [float(v) for v in re.search(r'width="([\d.]+)" height="([\d.]+)"',s).groups()]
    s=re.sub(r'id="([^"]+)"',lambda m:f'id="{q}{m[1]}"',s); s=re.sub(r'url\(#([^)]+)\)',lambda m:f'url(#{q}{m[1]})',s)
    # only the filters this picture uses
    used=set(re.findall(r'url\(#([^)]+)\)',s)); s=re.sub(r'<(filter|linearGradient|radialGradient|clipPath) id="([^"]+)".*?</\1>',lambda m:m[0] if m[2] in used else '',s,flags=re.S)
    body=s[s.index('>')+1:s.rindex('</svg>')]; f=w/W
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({-f if flip else f} {f}) translate({-W/2} {-H/2})">{body}</g>'
def tile(key,L,extra=''):
    d=Path(__file__).resolve().parents[1]/key
    b=''.join(emb(d,*a) if isinstance(a,tuple) else a for a in L)
    (d/'tile.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">{b}</svg>')
sh=lambda x,y,a,b:f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="#1c0808" opacity=".35"/>'
fl=['f-red','f-cream','f-teal','f-gold','f-blue']
if 'chance' in __file__: tile('chance',[('bg-fair',320,180,900),('wheel',112,170,270),('tent1',330,268,250),
 ('w-arm',430,250,64,20),('w-body',505,260,215),('w-arm',604,190,66,-150),('w-laugh',505,122,172),('hat',502,46,128,-6),('pupil',482,100,17),('pupil',528,100,17),'<path d="M0 8Q320 60 640 8" fill="none" stroke="#5e2a1a" stroke-width="4"/>',*[(fl[i%5],30+i*83,42+[4,14,20,22,20,14,6,2][i],48,(i-3.5)*-2) for i in range(5)],
 '<path d="M0 330L640 330L640 480L0 480Z" fill="#2a8a84"/><path d="M0 395L640 395L640 480L0 480Z" fill="#d7893a"/><path d="M0 326L640 326M0 395L640 395" stroke="#3b1512" stroke-width="10"/><path d="M0 326L640 326" stroke="#f0bd4c" stroke-width="5"/>',sh(210,398,100,10),('h-comet',210,320,250),('j-red-joy',192,254,104),sh(400,466,120,12),('h-pickles',390,376,290,-4),('j-gold-ride',366,304,120,-4),('d5',92,410,112,-14),('d2',560,430,92,12)])
if 'paint' in __file__: tile('paint',[('bg-desk',320,240,860),'<g transform="rotate(-4 320 200)"><rect x="70" y="26" width="500" height="380" fill="#4a240a" opacity=".35"/><rect x="62" y="16" width="500" height="380" fill="#fffdf6"/></g>',('bg-start2',318,190,470,-4),('strip2',92,48,120,-40),('strip1',548,24,120,30),('pupil',287,176,40,-4),('pupil',359,172,40,-4),
 ('splat2',560,150,120),('splat3',70,330,110),('frog2',110,316,170),'<rect x="60" y="362" width="104" height="112" rx="10" fill="#4fc3e6" opacity=".55"/>',('jar',112,412,140),('pupil',70,274,22),('pupil',150,274,22),('mouse3',256,412,120),('pupil',243,398,13),('pupil',271,398,13),('br3',520,380,110,8),('tf3',520,380,110,8,'#ffc83d'),('br4',596,400,150,14),('tf4',596,400,150,14,'#ff4f5e'),('br2',442,392,84,-6),('tf2',442,392,84,-6,'#3d7bff'),('t-red',352,420,76,-10)])
