from kit import *
import folk, lamps, town
A={}
def cloud(q,x,y,w,c,o):
    d=f'M{x-w} {y}'; X=x-w
    while X<x+w: s=q.uniform(40,110); d+=f'Q{X+s*.5:.0f} {y-q.uniform(18,52):.0f} {X+s:.0f} {y+q.uniform(-6,6):.0f}'; X+=s
    return F(d+f'Q{x} {y+26} {x-w} {y}Z',c,o,b=4)
def sky(W_=1600,H_=900):
    q=random.Random(8); s=F(f'M0 0H{W_}V{H_}H0Z',grad('#060522','#0f0c40','#1f1560','#38206e','#6e2f6c','#b4504e'))
    s+=''.join(cloud(q,q.uniform(0,W_),q.uniform(120,H_*.86),q.uniform(160,380),mix('#5a3aa8','#ffb080',max(0,(i-6)/12)),.32) for i in range(18))
    s+=''.join(F(el(round(q.uniform(0,W_)),round(q.uniform(0,H_*.6)),round(q.uniform(1,2.8),1)),'#fff6d8',q.uniform(.4,.95)) for _ in range(150))
    for y,h,c,c2 in ((H_-70,190,'#352668','#6e3a66'),(H_-30,130,'#1d1650','#46285c')):
        d=f'M0 {H_}V{y}'; X=0
        while X<W_: w=q.uniform(140,300); hh=q.uniform(.4,1)*h; d+=f'C{X+w*.3:.0f} {y-hh*.2:.0f} {X+w*.36:.0f} {y-hh:.0f} {X+w*.5:.0f} {y-hh:.0f}C{X+w*.62:.0f} {y-hh:.0f} {X+w*.74:.0f} {y-hh*.2:.0f} {X+w:.0f} {y}'; X+=w
        s+=F(d+f'V{H_}Z',grad(c,c2),.95,f='rough')
    return s
A['bg-sky']=(sky,1600,900)
def pier(W_=1600,H_=260):
    q=random.Random(3); s=I(f'M-20 26H{W_+20}V{H_+20}H-20Z',grad('#3a2570','#1a1144','#0e0a2c'))
    for r in range(4): y=26+int([0,34,84,150][r]); s+=L(f'M-10 {y}H{W_+10}',INK,6,.9,f='rough')+L(f'M-10 {y+5}H{W_+10}',GOLD if r==0 else '#8a5ad0',3,.8 if r==0 else .4)
    for r in range(4):
        x=q.uniform(0,120)
        while x<W_: s+=L(f'M{x:.0f} {26+[0,34,84,150][r]}V{26+[34,84,150,240][r]}',INK,5,.8); x+=q.uniform(180,320)
    return s+''.join(I(rr(x,-10,30,60,6))+L(f'M{x+3} 6H{x+27}',VER,6) for x in range(60,W_,300))
A['bg-pier']=(pier,1600,260)
def keys():
    ink='#4a1410'; c=lambda i,b:G(b,f'translate({i*80} 0)')
    spk='M14 32H28L46 16V64L28 48H14Z'; note='M30 20L60 13V50A10 9 0 1 1 53 42V27L37 31V57A10 9 0 1 1 30 49Z'; r=lambda d,k=ink:F(d,k,f='rough')
    return c(0,r('M44 14L16 40L44 66V50H66V30H44Z'))+c(1,r(spk)+L('M54 28Q62 40 54 52M61 20Q74 40 61 60',ink,6))+c(2,r(spk,'#9a6a50')+L('M54 30L70 50M70 30L54 50',VER,7))+c(3,r(note))+c(4,r(note,'#9a6a50')+L('M14 14L66 66',VER,7))+c(5,G(lamps.A['s-star'][0](),'translate(-6 -6) scale(.4)'))
A['bg-keys']=(keys,480,80)
def lacquer(): 
    q=random.Random(5); s=F('M0 0H640V160H0Z',grad('#7a1a1e','#5a1018','#3a0a16'))
    s+=''.join(L(f'M0 {y}Q160 {y+q.uniform(-4,4):.0f} 320 {y}T640 {y}','#ff8a5a',q.uniform(1,2.4),q.uniform(.05,.16)) for y in range(6,160,9))
    return s+''.join(G(L('M0 0a22 22 0 0 1 44 0M8 0a14 14 0 0 1 28 0M15 0a7 7 0 0 1 14 0',GOLD,2,.2),f'translate({x+(y//22%2)*22} {y})') for y in range(22,170,22) for x in range(-44,640,44))
A['bg-lacquer']=(lacquer,640,160)
def burst(x,y,R_,c,n_=26,c2='#fffbe0',arms=9):
    q=random.Random(int(x+y)); s=F(el(x,y,R_*1.2),grad((c,.55),(c,.16),(c,0),r=1,rr=.5))
    for i in range(n_):
        a=i/n_*6.283+q.uniform(-.05,.05); r=R_*q.uniform(.82,1.05); x2,y2=x+math.cos(a)*r,y+math.sin(a)*r+r*.08
        s+=L(f'M{x+math.cos(a)*r*.22:.0f} {y+math.sin(a)*r*.22:.0f}Q{x+math.cos(a)*r*.7:.0f} {y+math.sin(a)*r*.66:.0f} {x2:.0f} {y2:.0f}',c,3,.9)+''.join(F(el(round(x+math.cos(a)*r*k),round(y+math.sin(a)*r*k+r*k*k*.08),4.5*k+1),mix(c,'#ffffff',.5),.95) for k in (.5,.72,1))
    return s+F(el(x,y,R_*.16),'#fff',.9,b=4)
def tile():
    def P(M,k,x,y,s): return G(M.A[k][0](),f'translate({x} {y}) scale({s})')
    up=G(sky(),'scale(.48) translate(-120 -130)')+P(town,'moon',30,18,.42)+burst(420,120,118,'#ff5a78',30)+burst(250,74,60,'#5ab8ff',20)+burst(560,60,56,'#ffd34a',18)
    tw=P(town,'temple',-60,196,.42)+P(town,'temple-w',-60,196,.42)+P(town,'pagoda',470,120,.4)+P(town,'pagoda-w',470,120,.4)+P(town,'house0',568,238,.42)+P(town,'house0-w',568,238,.42)+P(town,'house1',330,256,.34)+P(town,'house1-w',330,256,.34)+P(town,'bridge',120,236,.42)
    w=C('M0 330H640V480H0Z',G(up+tw,'translate(0 660) scale(1 -1)')+F('M0 330H640V480H0Z',grad(('#1a1466',.3),('#0c0a40',.7)))+''.join(L(f'M{x} {y}q30 {5 if k%2 else -5} {60+k*4} 0','#ffd9a0',2.5,.4) for k,(x,y) in enumerate([(random.Random(i).uniform(-20,600),340+i*4) for i in range(26)])))
    s=up+tw+w+P(folk,'boatcat-joy',196,226,.62)
    s+=P(lamps,'l-red',4,-22,.56)+P(lamps,'l-yellow',104,-40,.5)+P(lamps,'l-blue',544,-34,.52)+P(lamps,'s-fish',96,150,.5)+P(lamps,'s-cat',500,180,.42)
    return s+P(folk,'p-bear',-26,318,.52)+P(folk,'p-rabbit-hi',96,334,.52)+P(folk,'p-frog',440,346,.5)+P(folk,'p-mouse-hi',520,320,.52)+P(lamps,'spark',300,390,.0)
A['tile']=(tile,640,480)
