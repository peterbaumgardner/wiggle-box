#!/usr/bin/env python3
"""Writes Prime Garden's engraved plates.  python3 art-src/primes/make.py [name ...]   then tools/art/pack.py primes"""
import sys, math, random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from engrave import *
HERE=Path(__file__).parent;ONLY=set(sys.argv[1:]);OUT={}
def pic(n,w,h,b):OUT[n]=(w,h,b)
R=range;pi=math.pi
SAGE,LEAF,BLUSH,ROSE,BUTTER,CREAM,TERRA,SKY,LILAC,WOOD,IRON='#a9c08a','#8fb06e','#f0b6a8','#dd6f72','#f2cf6b','#fbf1d6','#d98a5c','#bcd6d6','#b79ac8','#c79a64','#7d9488'
def stem(P,w=9,col=LEAF):
    q=smooth(P,10,False);t=taper(q,w,w*.7);return f'<path d="{d(t)}" fill="#fdf6e2"/>'+tint(t,col)+hatch(t,80,4.5,1.2,(1,.1),0,fade=.4)+out(t,2.2)
# ---------- eight kinds of flower, 200x300, foot of the stem at (100,296) ----------
FW,FH=200,300
def tulip():
    o=stem([(100,296),(104,220),(98,120)])+leaf(100,280,150,46,-2.0,curl=-.28)+leaf(104,286,130,42,-1.12,curl=.25)
    o+=petal(100,128,96,62,-1.95,'#e8888a',1,5,-1)+petal(100,128,96,62,-1.19,'#e06d72',1,5,1)
    return o+petal(100,132,108,74,-1.571,ROSE,1,7,1)
def daisy():
    o=stem([(100,296),(94,210),(100,100)])+leaf(96,250,72,32,-2.5)+leaf(97,226,66,30,-.6)
    for i in R(14):a=i*2*pi/14-1.5;o+=petal(100+math.cos(a)*16,86+math.sin(a)*16,60,24,a,'#fffaf0' if i%2 else '#fbe9dc',0,3,1,2.2)
    o+=eng(ell(100,86,24),BUTTER,35,4,1.2,(1,1),2.6)
    return o+''.join(f'<circle cx="{100+math.cos(k*2.4)*2.6*k**.5*1.4:.1f}" cy="{86+math.sin(k*2.4)*2.6*k**.5*1.4:.1f}" r="1.5" fill="{INK}"/>' for k in R(30))
def poppy():
    o=stem([(100,296),(112,220),(96,150),(100,110)],7)+leaf(106,262,84,30,-2.7,curl=.2)+leaf(108,236,76,28,-.35,curl=-.2)
    for a,c in ((-2.75,'#ee8a5e'),(-.4,'#ee8a5e'),(-1.57,'#e4693f')):o+=petal(100,112,84,96,a,c,2,9,1)
    o+=petal(100,96,56,104,1.571,'#f09a6c',2,8,1)
    o+=''.join(stroke([(100+math.cos(a)*8,100+math.sin(a)*8),(100+math.cos(a)*24,100+math.sin(a)*24)],1.6,1)+f'<circle cx="{100+math.cos(a)*26:.1f}" cy="{100+math.sin(a)*26:.1f}" r="3.2" fill="{INK}"/>' for a in [i*2*pi/14 for i in R(14)])
    return o+eng(ell(100,100,13),SAGE,20,3.5,1.2,(1,1),2.2)
def bell():
    o=stem([(92,296),(100,200),(96,110),(120,44),(150,40)],7)+leaf(96,276,110,34,-2.15,curl=-.2)+leaf(98,284,90,30,-.8,curl=.2)
    def b(x,y,s,c):
        P=S((x-10*s,y,1),(x-20*s,y+22*s),(x-24*s,y+48*s),(x-36*s,y+66*s,1),(x-18*s,y+62*s),(x-8*s,y+74*s,1),(x+2*s,y+62*s),(x+14*s,y+74*s,1),(x+20*s,y+62*s),(x+36*s,y+64*s,1),(x+24*s,y+44*s),(x+20*s,y+20*s),(x+10*s,y,1));q=eng(P,c,86,5,1.4,(1,.2),2.6,1,.36)
        return q+eng(S((x-14*s,y+4*s),(x,y-10*s),(x+14*s,y+4*s),(x,y+10*s)),SAGE,20,4,1.1,(1,1),2)
    o+=out(smooth([(98,140),(62,128),(50,140)],8,False),4,False)+out(smooth([(97,170),(134,158),(146,168)],8,False),4,False)
    return o+b(48,138,.86,'#a9b8dc')+b(148,164,.8,'#b7a6d6')+b(150,40,1.1,'#94a6d4')
def sunfl():
    o=stem([(100,296),(96,200),(100,110)],12)+leaf(98,250,94,60,-2.62)+leaf(98,226,88,56,-.5)
    for r0,n,c,L in ((20,16,'#e9ab3e',72),(18,16,BUTTER,60)):
        for i in R(n):a=(i+(.5 if L==60 else 0))*2*pi/n;o+=petal(100+math.cos(a)*r0,92+math.sin(a)*r0,L,24,a,c,1,3,1,2.2)
    o+=eng(ell(100,92,36),'#9a6a40',35,4,1.4,(1,1),3)
    return o+''.join(f'<circle cx="{100+math.cos(k*2.4)*3.9*k**.5:.1f}" cy="{92+math.sin(k*2.4)*3.9*k**.5:.1f}" r="1.9" fill="{INK}"/>' for k in R(2,72))
def fox():
    o=stem([(100,296),(96,180),(102,30)],8)+leaf(98,284,96,44,-2.4)+leaf(100,284,96,44,-.72)+leaf(98,250,74,34,-2.8)
    for i in R(11):
        y=196-i*16;s=1-i*.062;sd=-1 if i%2 else 1;x=99;c='#e79ab0' if i%3 else '#f0b6c4'
        P=S((x,y,1),(x+sd*14*s,y-8*s),(x+sd*34*s,y+8*s),(x+sd*50*s,y+30*s),(x+sd*40*s,y+42*s),(x+sd*24*s,y+38*s),(x+sd*10*s,y+18*s))
        o+=eng(P,c,60 if sd>0 else 120,4.5,1.2,(sd*.4,1),2.3)+f'<ellipse cx="{x+sd*41*s:.1f}" cy="{y+34*s:.1f}" rx="{8*s:.1f}" ry="{4.6*s:.1f}" fill="#7d2f4b" transform="rotate({-28*sd} {x+sd*41*s:.1f} {y+34*s:.1f})"/>'
    return o+eng(ell(102,26,7,11),SAGE,40,4,1,(1,1),2)
def rose():
    o=stem([(100,296),(104,220),(100,130)],9)+leaf(102,262,64,38,-2.7)+leaf(103,240,64,38,-.45)+leaf(102,212,48,30,-2.5)
    o+=stroke([(108,190),(118,184)],4,.5)+stroke([(96,244),(86,238)],4,.5)
    for i in R(7):a=i*2*pi/7+.3;o+=petal(100+math.cos(a)*8,96+math.sin(a)*8,62,66,a,'#f3c0bb',2,6,1)
    for i in R(5):a=i*2*pi/5+.9;o+=petal(100+math.cos(a)*4,96+math.sin(a)*4,44,54,a,'#eba3a2',2,5,1)
    for i in R(4):a=i*2*pi/4+.2;o+=petal(100,96,28,38,a,'#dc7f84',2,4,1)
    sp=[(100+math.cos(t*.42)*t*.62,96+math.sin(t*.42)*t*.62) for t in R(4,28)];return o+eng(ell(100,96,14),'#cf6670',30,4,1.2,(1,1),2.2)+stroke(sp,2.6,1.4)
def lily():
    # the surprise flower two kinds make together: striped, with a lantern heart
    o=stem([(100,296),(106,210),(100,120)],9)+leaf(102,270,100,34,-2.3,curl=-.2)+leaf(104,262,96,34,-.8,curl=.2)
    cols=['#f2cf6b','#e4839a','#8fb6d8','#b79ac8','#9cc28a','#ee9a62']
    for k,(L,W,off) in enumerate(((84,40,0),(70,38,pi/6))):
        for i in R(6):a=i*pi/3+off-pi/2;o+=petal(100+math.cos(a)*8,96+math.sin(a)*8,L,W,a,cols[(i+k*3)%6],1,5,1)
    o+=eng(ell(100,96,17),'#fff2b8',30,4,1.1,(1,1),2.6)
    return o+''.join(stroke([(100+math.cos(a)*14,96+math.sin(a)*14),(100+math.cos(a)*40,96+math.sin(a)*40)],2,1.2)+f'<circle cx="{100+math.cos(a)*42:.1f}" cy="{96+math.sin(a)*42:.1f}" r="4.4" fill="#e4693f" stroke="{INK}" stroke-width="1.6"/>' for a in [i*pi/3 for i in R(6)])
for i,f in enumerate((tulip,daisy,poppy,bell,sunfl,fox,rose,lily)):pic(f'f{i}',FW,FH,f())
if __name__=='__main__':
    p=HERE/'make2.py'
    if p.exists():exec(compile(p.read_text(),str(p),'exec'))
    for n,(w,h,b) in OUT.items():
        if not ONLY or n in ONLY:(HERE/f'{n}.svg').write_text(svg(w,h,b,{'bg-bed':.72,'bg-house':.9,'bg-plank':.8}.get(n,1)))
    print(len(OUT),'pictures')
