from kit import *
import fish, reef, ui, animals, things
from ui import A as UA
A={}
def bush(q,x,y,w,h):
    """a hazy coral hill outline"""
    d=f'M{x-w} {y+400}V{y}'; k=0; X=x-w
    while X<x+w: s=q.uniform(26,70); hh=h*(1-((X-x)/w)**2)*q.uniform(.75,1.1); d+=f'Q{X:.0f} {y-hh-s*.7:.0f} {X+s/2:.0f} {y-hh-s*.5:.0f}T{X+s:.0f} {y-hh*.96:.0f}'; X+=s
    return d+f'V{y+400}Z'
def arms(q,x,y,s,c,o,b):
    return ''.join(L(f'M{x} {y}Q{x+math.sin(a)*s*.3:.0f} {y-s*.6:.0f} {x+math.sin(a)*s:.0f} {y-math.cos(a)*s:.0f}',c,s*.13,o,b) for a in [q.uniform(-1,1) for _ in range(7)])
def water(W_,H_,sand):
    q=random.Random(11); s=F(f'M0 0H{W_}V{H_}H0Z',grad('#d6fff2','#7fe9e2','#36c3dc','#1d93cd','#1c6db6','#1a56a0'))
    s+=f'<radialGradient id="sunl" cx=".28" cy="-.05" r=".62"><stop offset="0" stop-color="#fbffec" stop-opacity=".95"/><stop offset=".45" stop-color="#eafff0" stop-opacity=".5"/><stop offset="1" stop-color="#d8fff0" stop-opacity="0"/></radialGradient>'+F(f'M0 0H{W_}V{H_}H0Z','url(#sunl)')
    for y,c,o,b,h,ks in ((sand-70,'#2f9fd0',.75,8,150,((.1,240),(.52,230),(.9,260))),(sand-30,'#1f7fc0',.85,4,180,((-.02,250),(.33,170),(.72,190),(1.03,240))),(sand+10,'#1c62ab',.92,2,150,((.0,190),(.98,230),(.5,130)))):
        for kx,w in ks:
            s+=F(bush(q,W_*kx,y,w,h*q.uniform(.7,1.15)),c,o,b=b)
            for _ in range(3): s+=arms(q,W_*kx+q.uniform(-w*.7,w*.7),y-h*.5,q.uniform(80,150),c,o,b)
    for x,w1,w2,o in ((.1,60,190,.34),(.24,40,150,.26),(.36,70,230,.36),(.55,36,130,.24),(.68,60,210,.26),(.86,30,120,.2)):
        X=W_*x; s+=F(f'M{X-w1/2} -40H{X+w1/2}L{X+w2+260} {H_*.95}H{X-w2/2+200}Z',grad(('#ffffff',1),('#e8fff4',.7),('#c8fff0',0)),o,b=16)
    for r in range(4):
        y=14+r*22; d=f'M-20 {y}'
        for i in range(int(W_/60)+2): d+=f'q30 {q.uniform(6,16)*(1 if i%2 else -1):.0f} 60 {q.uniform(-4,4):.0f}'
        s+=L(d,'#fff',9-r*1.6,.75-r*.16,b=2)
    sd=f'M0 {sand}'; 
    for i in range(6): sd+=f'q{W_/12:.0f} {-34 if i%2 else 26} {W_/6:.0f} {0}'
    sd+=f'V{H_}H0Z'; s+=F(sd,'#0d3f86',.5,'translate(0 -10)',b=16)+S(sd,'#f3e0a6',3)
    rp=''
    for r in range(9):
        y=sand+26+r*24; d=f'M-20 {y}'
        for i in range(int(W_/90)+2): d+=f'q45 {q.uniform(8,20)*(1 if (i+r)%2 else -1):.0f} 90 {q.uniform(-5,5):.0f}'
        rp+=L(d,'#b98f5a',5+r*.7,.38,b=2)+G(L(d,'#fffbe0',4+r*.6,.55,b=2),'translate(0 -8)')
    net=''.join(L(f'M{q.uniform(0,W_):.0f} {q.uniform(sand,H_):.0f}q{q.uniform(30,80):.0f} {q.uniform(-20,20):.0f} {q.uniform(90,160):.0f} {q.uniform(-14,14):.0f}','#ffffff',7,.45,b=4) for _ in range(26))
    s+=C(sd,F(f'M0 {sand-40}H{W_}V{H_}H0Z',grad(('#2f8fc0',.62),('#4fb0c8',.2),('#7a5ab0',.3)))+rp+net+spots(60,0,sand+30,W_,H_,2,5,'#fff6d8',.8,1,3)+spots(40,0,sand+30,W_,H_,2,5,'#d07a7a',.6,1,5))
    return s
A['bg-reef']=(lambda:water(1600,1000,800),1600,1000)
def tile():
    PUPS[0]=1
    P=lambda k,x,y,s,m=0,r=0,src=None: G(flip((src or {**fish.A,**reef.A,**animals.A,**things.A})[k][0](),(src or {**fish.A,**reef.A,**animals.A,**things.A})[k][1]/2) if m else (src or {**fish.A,**reef.A,**animals.A,**things.A})[k][0](),f'translate({x} {y}) rotate({r}) scale({s})')
    s=G(water(1600,1000,800),'scale(.5) translate(-160 -40)')
    s+=P('fan',-46,206,.66)+P('stag2',470,230,.62)+P('kelp',540,40,.62)+P('kelp2',-30,60,.5)+P('brain',470,370,.5)+P('anem-open',20,330,.52)+P('table',400,390,.4)
    s+=P('chest-open',330,330,.42)+P('f-tang',470,120,.42,1)+P('f-butterfly',40,190,.42)+P('f-minnow',500,60,.3,1)+P('f-minnow',560,96,.26,1)+P('f-clown',180,330,.5,0,-8)+P('crab-joy',210,398,.36)
    def b(k,x,y,r,kk,sz,h): return P(k,x-sz*r,y-sz*r*h,sz*r*2/300)+P(kk,x-r,y-r,r*2/280)
    s+=b('a-cat',210,150,112,'bg-bub',.66,1.02)+b('o-sun',390,210,84,'bg-bubg',.66,1)+b('a-frog',84,96,66,'bg-bub',.64,1.02)+b('o-apple',500,250,0,'bg-bub',.6,1)+b('a-penguin',392,66,52,'bg-bubr',.62,1.02)+P('tiny',300,30,.3)+P('tiny',560,190,.4)+P('tiny',130,250,.36)+P('tiny',300,300,.3); PUPS[0]=0; return s
A['tile']=(tile,640,480)
