#!/usr/bin/env python3
"""Writes Shape Lab's felt pictures.  python3 art-src/geo/make.py [name ...]   then tools/art/pack.py geo"""
import sys, math, random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from felt import *
HERE=Path(__file__).parent;ONLY=set(sys.argv[1:]);OUT={}
def pic(n,w,h,body):OUT[n]=(w,h,body)
ORG,CRM,RASP,MUST,SAGE,DEN,TEAL,PLUM,PINK,NAVY='#e2762f','#f7ead0','#c93a63','#e9ab34','#86a873','#3f6295','#3f9a94','#7b4a86','#f0a3a6','#263a63'
BLK='#2c1d2e'
S=lambda *p,n=9:smooth(p,n)
# ---------- fox: tail, body, head (two faces), arm with the needle ----------
def eyeW(cx,cy,rx,ry):return felt(ell(cx,cy,rx,ry),'#fffaf0',None,sh=0,h=2)
def closed(cx,cy,r,col=BLK,w=7,up=1):return line([(cx-r,cy+r*.35*up),(cx,cy-r*.45*up),(cx+r,cy+r*.35*up)],col,w)
pic('fox-tail',330,430,felt(S((70,410),(30,330),(28,220),(70,110),(150,40),(230,14),(300,30,1),(262,60),(290,110),(280,190),(240,270),(200,340),(150,404)),ORG,'#ffd9a0',
  inner=flat(S((150,20),(230,-10),(330,20),(330,170),(268,150),(250,110),(210,128),(186,84),(150,92)),CRM)))
def fox_body():
    o=felt(S((92,60),(180,36),(268,60),(312,170),(330,300),(312,380),(180,398),(48,380),(30,300),(48,170)),ORG,'#ffd9a0',
      inner=flat(S((116,60),(180,90),(244,60),(256,170),(236,270),(180,310),(124,270),(104,170)),CRM))
    o+=line([(150,150),(166,164),(180,150)],'#dcb98a',4)+line([(168,196),(182,210),(198,196)],'#dcb98a',4)
    for x in (108,252):o+=felt(S((x-56,372),(x-44,334),(x,322),(x+44,334),(x+56,372),(x+40,398),(x-40,398)),'#5a2f35','#f0a3a6',gap=9,w=3.4)
    # scarf
    o+=felt(S((74,54),(180,84),(286,54),(296,92),(240,122),(180,130),(120,122),(64,92)),RASP,'#ffd0d8',gap=9,w=3.6)
    o+=felt(S((222,104),(262,96),(292,190),(284,222,1),(268,206),(252,226,1),(240,208),(224,220,1)),RASP,'#ffd0d8',gap=9,w=3.6)
    o+=button(228,108,17,MUST,4)
    return o
pic('fox-body',360,410,fox_body())
def fox_head(joy):
    o=''
    for s in (-1,1):
        X=lambda x:220+s*x
        o+=felt(S((X(70),130),(X(96),40),(X(150),4,1),(X(182),70),(X(172),170)),ORG,'#ffd9a0',inner=flat(S((X(104),120),(X(118),64),(X(148),32),(X(162),86),(X(154),150)),'#5a2f35'))
    face=S((220,70),(300,82),(372,140),(410,220),(434,252,1),(372,286),(300,330),(252,366),(220,376),(188,366),(140,330),(68,286),(6,252,1),(30,220),(68,140),(140,82))
    ch=lambda s:flat(S((220,300),(220+s*52,232),(220+s*118,214),(220+s*176,232),(220+s*230,250),(220+s*150,310),(220+s*60,372),(220,390)),CRM)
    o+=felt(face,ORG,'#ffd9a0',inner=ch(1)+ch(-1)+flat(S((206,60),(220,120),(234,60)),'#f6a45c'))
    for s in (-1,1):o+=f'<ellipse cx="{220+s*140}" cy="274" rx="25" ry="17" fill="#f08c7c" fill-opacity=".65" filter="url(#b2)"/>'
    if joy:
        o+=closed(142,206,29,w=8)+closed(298,206,29,w=8)
        o+=felt(S((178,318),(220,330),(262,318),(250,356),(220,372),(190,356)),'#6e2236',None,sh=0,h=0,inner=flat(ell(220,364,22,14),PINK))
        o+=line([(220,300),(220,322)],BLK,6)+line([(166,306),(184,322),(220,328),(256,322),(274,306)],BLK,6)
    else:
        o+=eyeW(142,204,35,40)+eyeW(298,204,35,40)
        o+=line([(108,150),(134,138),(160,146)],'#8a3d1b',6)+line([(332,150),(306,138),(280,146)],'#8a3d1b',6)
        o+=line([(220,300),(220,324)],BLK,6)+line([(176,322),(198,336),(220,326),(242,336),(264,322)],BLK,6)
    o+=felt(S((184,272),(220,262),(256,272),(244,298),(220,310),(196,298)),BLK,None,sh=0,h=3)+f'<ellipse cx="206" cy="276" rx="11" ry="6" fill="#fff" fill-opacity=".7"/>'
    return o
pic('fox-head',440,400,fox_head(0));pic('fox-joy',440,400,fox_head(1))
def needle(x1,y1,x2,y2,w=13):
    a=math.atan2(y2-y1,x2-x1);L=math.dist((x1,y1),(x2,y2));T=f'transform="translate({x1} {y1}) rotate({math.degrees(a):.1f})"'
    return f'''<g {T}><path d="M0 0L{L*.2} {-w*.4}L{L*.8} {-w*.55}Q{L} {-w*.8} {L} 0Q{L} {w*.8} {L*.8} {w*.55}L{L*.2} {w*.4}Z" fill="#140a24" fill-opacity=".35" transform="translate(3 9)" filter="url(#b2)"/>
    <path fill-rule="evenodd" d="M0 0L{L*.2} {-w*.4}L{L*.8} {-w*.55}Q{L} {-w*.8} {L} 0Q{L} {w*.8} {L*.8} {w*.55}L{L*.2} {w*.4}ZM{L*.84} {-w*.18}Q{L*.93} {-w*.5} {L*.96} 0Q{L*.93} {w*.5} {L*.84} {w*.18}Z" fill="#aeb9c6" stroke="#5d6878" stroke-width="2"/><path d="M{L*.05} {-w*.05}L{L*.8} {-w*.28}" stroke="#fff" stroke-width="{w*.26}" stroke-linecap="round"/></g>'''
pic('fox-arm',330,300,thread(d(smooth([(36,40),(10,90),(50,140),(20,200),(60,250),(120,238)],10,False),False),RASP,7,None)
  +needle(310,22,24,54,15)+felt(S((40,250),(70,180),(130,110),(176,54),(214,34),(238,52),(236,84),(204,120),(160,190),(120,272),(80,290)),ORG,'#ffd9a0',inner=flat(S((166,74),(210,16),(260,40),(250,100),(206,130)),'#5a2f35')))
# ---------- pincushion hedgehog ----------
def hog(joy):
    o='';r=random.Random(4)
    for x in (120,196,300,372):o+=felt(S((x-28,328),(x-20,300),(x+20,300),(x+28,328),(x,340)),'#8a5a44',None)
    # the cushion: gathered segments
    dome=S((30,250),(40,160),(110,74),(220,44),(330,74),(404,160),(414,250),(380,306),(220,324),(60,306))
    seg=''.join(f'<path d="{d(smooth([(222,40),(222+k*62,150),(222+k*88,320)],10,False),False)}" stroke="#5e1430" stroke-opacity=".55" stroke-width="9" fill="none"/>' for k in (-2.1,-1.2,-.4,.4,1.2,2.1))
    o+=felt(dome,RASP,None,inner=seg)
    for k in (-1.65,-.8,0,.8,1.65):o+=line([(222+k*20,74),(222+k*58,150),(222+k*86,262)],'#ffc2cf',3.6,'9 9')
    o+=felt(S((190,48),(222,34),(254,48),(250,68),(222,78),(194,68)),SAGE,'#e6f3d4',gap=7,w=3)
    # face
    o+=felt(S((20,270),(6,246),(24,226),(74,190),(128,172),(168,196),(180,250),(160,304),(100,318),(50,304)),'#f3d3a8','#b98652',gap=9,w=3.4)
    o+=felt(S((128,176),(140,142),(176,146),(178,186),(152,204)),'#f3d3a8','#b98652',gap=8,w=3)
    o+=felt(ell(20,248,19,17),BLK,None,sh=0,h=3)+'<ellipse cx="14" cy="241" rx="6" ry="4" fill="#fff" fill-opacity=".8"/>'
    o+=f'<ellipse cx="124" cy="266" rx="19" ry="12" fill="#f08c7c" fill-opacity=".7" filter="url(#b2)"/>'
    if joy:o+=closed(94,226,20,w=7)+felt(S((54,272),(80,280),(104,272),(96,298),(76,304),(60,294)),'#6e2236',None,sh=0,h=0,inner=flat(ell(80,300,14,10),PINK))
    else:o+=eyeW(94,222,23,26)+line([(56,276),(76,288),(100,280)],BLK,5.4)
    return o
pic('hog',430,350,hog(0));pic('hog-joy',430,350,hog(1))
for i,c in enumerate((MUST,'#59b3c9','#fff3d8',SAGE)):
    pic(f'pin{i}',52,150,f'<path d="M26 40L26 144" stroke="#140a24" stroke-opacity=".3" stroke-width="6" transform="translate(4 3)"/><path d="M26 40L26 140L25 148" stroke="#8d99a8" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M24.6 40L24.6 138" stroke="#fff" stroke-width="1.6"/>'+f'<radialGradient id="pg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="{lt(c,.7)}"/><stop offset=".5" stop-color="{c}"/><stop offset="1" stop-color="{dk(c,.4)}"/></radialGradient><circle cx="26" cy="26" r="21" fill="url(#pg)"/><ellipse cx="19" cy="17" rx="7" ry="5" fill="#fff" fill-opacity=".85"/>')
if __name__=='__main__':
    import runpy
    p=HERE/'make2.py'
    if p.exists():exec(compile(p.read_text(),str(p),'exec'))
    for n,(w,h,b) in OUT.items():
        if not ONLY or n in ONLY:(HERE/f'{n}.svg').write_text(svg(w,h,b,{'bg-quilt':.4,'bg-sky':.45,'bg-hills1':.74,'bg-hills2':.74}.get(n,1)))
    print(len(OUT),'pictures')
