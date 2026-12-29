"""The harbour town: ink roofs on the far shore, each with a second picture that is only its lit windows."""
from kit import *
A={}
WL='#ffc452'
def roof(x,y,w,h,c=INK2):
    """a curved temple roof: x centre, y eaves"""
    d=f'M{x-w} {y+4}C{x-w*.9} {y-2} {x-w*.72} {y-h*.2} {x-w*.42} {y-h*.78}L{x-w*.36} {y-h}H{x+w*.36}L{x+w*.42} {y-h*.78}C{x+w*.72} {y-h*.2} {x+w*.9} {y-2} {x+w} {y+4}C{x+w*1.05} {y-10} {x+w*1.06} {y-16} {x+w*1.05} {y-20}L{x+w*1.02} {y+10}Q{x} {y+22} {x-w*1.02} {y+10}L{x-w*1.05} {y-20}C{x-w*1.06} {y-16} {x-w*1.05} {y-10} {x-w} {y+4}Z'
    s=I(d,grad(c,INK)); return s+C(d,''.join(L(f'M{x+k*w*.4} {y-h}Q{x+k*w*.62} {y-h*.3} {x+k*w*1.0} {y+12}','#6a55c0',2.4,.4) for k in (-1,-.75,-.5,-.25,0,.25,.5,.75,1)))+L(f'M{x-w*.36} {y-h}H{x+w*.36}',GOLD,3.5,.7)
def win(x,y,w,h,lit,k=1):
    if not lit: return F(rr(x,y,w,h,2),'#4a2a6a',.75)
    return F(el(x+w/2,y+h/2,w*1.3,h*1.1),grad((WL,.5),(WL,0),r=1,rr=.5))+F(rr(x,y,w,h,2),grad('#fff2b8',WL,'#ff8a3a'),f='rough')+L(f'M{x+w/2} {y}V{y+h}M{x} {y+h/2}H{x+w}','#7a2a1a',2,.65)
def pagoda(l):
    s=''
    if not l: s+=IL('M150 70L153 6',7)+I(el(150,20,9))+I(el(150,36,12,7))
    for i in range(5):
        y=112+i*88; w=72+i*15
        if not l: s+=I(rr(150-w*.6,y+4,w*1.2,72,2),grad('#2a1c58',INK))+K(rr(150-w*.6,y+54,w*1.2,8,1),'#a83a2a')+roof(150,y,w,46)+''.join(IL(f'M{150+k*w} {y-4}V{y+18}',2.5,'#7a55b0') for k in (-1,1))
        m=2 if i<3 else 3
        for j in range(m): s+=win(150-w*.42+j*(w*.84-22)/(m-1),y+20,22,30,l)
    return s
A['pagoda']=(lambda:pagoda(0),300,560);A['pagoda-w']=(lambda:pagoda(1),300,560)
def temple(l):
    s=''
    if not l: s+=I(rr(90,170,340,130,3),grad('#2a1c58',INK))+I(rr(50,282,420,24,3))+roof(260,176,232,92)+I(rr(170,56,180,40,3))+roof(260,64,136,52)+''.join(K(rr(x,184,14,100,2),'#a83a2a') for x in (96,170,336,410))+I('M250 12L260 -4L270 12Z')
    for x in (118,196,240,284,358): s+=win(x,208,34,58,l)
    return s
A['temple']=(lambda:temple(0),520,310);A['temple-w']=(lambda:temple(1),520,310)
def house(v,l):
    s=''; w,h=(150,150) if v==0 else (190,120)
    X=170
    if not l: s+=I(rr(X-w*.6,110,w*1.2,h,3),grad('#2f2060',INK))+roof(X,114,w*.82,70)+K(f'M{X-w*.6} 160H{X+w*.6}L{X+w*.7} 184Q{X} 196 {X-w*.7} 184Z','#c0402e' if v else '#3a4a9a')
    for i,x in enumerate((-.42,-.1,.22)): s+=win(X+x*w,204,w*.22,44 if v==0 else 24,l)
    if v==0:
        for x in (-.3,.1): s+=win(X+x*w,126,w*.2,24,l)
    return s
for v in (0,1): A[f'house{v}']=((lambda v=v:house(v,0)),340,264 if v==0 else 234); A[f'house{v}-w']=((lambda v=v:house(v,1)),340,264 if v==0 else 234)
def bridge(): 
    d='M6 150C120 40 200 14 300 14C400 14 480 40 594 150L572 164C500 96 420 58 300 58C180 58 100 96 28 164Z'
    return ''.join(I(rr(x-8,y,16,190-y,2)) for x,y in ((120,96),(210,62),(300,56),(390,62),(480,96)))+K(d,'#b8302a')+''.join(IL(f'M{x} {y}l3 -44',7,'#5a2440')+F(el(x,y-48,6),GOLD) for x,y in ((60,114),(120,70),(180,42),(240,24),(300,18),(360,24),(420,42),(480,70),(540,114)))+L('M58 74C140 0 220 -20 300 -22C380 -20 460 0 542 74','#d8503a',6,.95,f='rough')
A['bridge']=(lambda:G(bridge(),'translate(0 48)'),600,240)
def torii(): return IL('M70 300L84 60M250 300L236 60',22,'#a82a22','cloth')+K('M16 60C90 78 230 78 304 60L312 30C230 48 90 48 8 30Z','#d8402e')+I('M4 34C90 52 230 52 316 34L320 14C230 32 90 32 0 14Z')+K(rr(46,98,228,18,3),'#c83a2a')+I(rr(142,64,36,36,3))+F(el(160,82,8),GOLD)
A['torii']=(torii,320,310)
def pine():
    return IL('M150 400C130 320 180 270 140 200C120 150 160 120 150 70',26)+IL('M146 250C100 240 80 220 60 220M154 170C200 170 220 150 240 150',14)+''.join(I(f'M{x-w} {y}C{x-w*1.05} {y-h*.6} {x-w*.6} {y-h*.7} {x-w*.5} {y-h*.9}C{x-w*.2} {y-h*1.5} {x+w*.3} {y-h*1.4} {x+w*.5} {y-h*.9}C{x+w*.9} {y-h*.9} {x+w*1.1} {y-h*.3} {x+w} {y}Q{x} {y+h*.5} {x-w} {y}Z',grad('#2f4a6a','#141a48')) for x,y,w,h in ((60,226,58,34),(240,156,58,34),(150,86,76,46),(110,146,54,30),(190,226,56,30)))
A['pine']=(pine,310,410)
def moon(m):
    def f():
        s=halo(170,170,168,'#ffe0a0',.8)+W(el(170,170,104),'#ffe6a8','#fffdf0')+C(el(170,170,104),F(el(220,240,70,44),'#e8a860',.35,b=8)+F(el(110,110,34,24),'#e8a860',.3,b=8))
        R='M128 250C108 214 120 186 146 176C134 150 124 116 138 112C152 112 158 140 162 164C164 136 172 106 186 110C198 118 188 150 178 172C200 182 206 204 196 226C212 230 214 246 204 254Z'
        s+=F(R,'#b8703a',.62,f='rough')
        return s+(L('M146 200Q152 192 158 200',INK,4)+L('M174 200l12 0',INK,4)+mouth(166,212,7,6)+cheek(144,212,6)+cheek(188,212,6) if m else F(el(154,200,4.5,6),INK)+F(el(178,200,4.5,6),INK)+L('M161 212Q166 217 171 212',INK,3))
    return f
A['moon']=(moon(0),340,340);A['moon-wink']=(moon(1),340,340)
def sail(): return I('M10 170C80 192 200 192 270 160C264 200 236 220 214 222H60C34 218 16 200 10 170Z')+IL('M140 172L146 8',8)+W('M132 20C70 40 48 90 52 152L132 158Z','#ffb060','#fff0c8')+W('M150 26C196 56 214 110 214 146L150 154Z','#ff7a4a','#ffe0b0')+''.join(L(f'M{60-k*0} {60+k*32}Q100 {54+k*32} 132 {58+k*32}','#a84a2a',3,.5) for k in range(3))+L('M20 180Q140 200 264 172',GOLD,4,.8)
A['sail']=(sail,280,226)
def fishj(): return halo(80,70,70,'#ffb060',.5)+K('M20 92C20 48 60 20 104 30C116 14 134 12 146 18C140 28 138 38 142 50C130 52 120 50 114 46C106 84 60 110 20 92Z','#ff7a3a')+eye(46,72,8)+L('M72 44Q66 64 78 84',CREAM,4,.7)
A['fish']=(fishj,160,120)
