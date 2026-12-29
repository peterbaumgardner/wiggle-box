from kit import *
from fish import rays
A={}
def pic(w=300,h=300,name=None):
    def d(f): A[name or f.__name__.strip('_').replace('_','-')]=(f,w,h); return f
    return d
def tent(x,y,a,l,w,c,tip):
    x2,y2=x+math.sin(a)*l,y-math.cos(a)*l; k=math.sin(a)*l*.15+12*(1 if a>0 else -1)
    d=f'M{x} {y}Q{x+k:.0f} {y-l*.55:.0f} {x2:.0f} {y2:.0f}'; return T(d,c,w,1)+S(el(round(x2),round(y2),w*.62),tip,1)
def anem(op):
    def f():
        c='#ff86c0'; s=''; q=random.Random(5)
        if op:
            for row,(n_,l,y) in enumerate(((11,190,250),(10,160,262),(9,122,272))):
                for i in range(n_): a=(i/(n_-1)-.5)*1.9+q.uniform(-.06,.06); s+=tent(160+math.sin(a)*66,y,a*.8,l*(1-.3*abs(math.sin(a)))*q.uniform(.9,1.06),22,mix(c,'#a04ae0',.5-row*.25),'#fff0a8')
        else:
            for i in range(9): a=(i/8-.5)*1.1; s+=tent(160+math.sin(a)*58,220,a*.4,40,20,c,'#fff0a8')
        return s+S('M78 250C76 226 118 214 160 214C202 214 244 226 242 250C240 280 250 300 262 312H58C70 300 80 280 78 250Z' if not op else 'M82 266C100 252 220 252 238 266C240 286 250 300 262 312H58C70 300 80 286 82 266Z','#b04ad0',2)+C('M82 220H238V312H60Z',''.join(L(f'M{90+i*24} 226Q{86+i*25} 270 {76+i*29} 312','#ffb8ec',4,.5) for i in range(7)))+eye(136,278,15,'#6a1a8a')+eye(184,278,15,'#6a1a8a')+smile(160,294,9,4)
    return f
A['anem-open']=(anem(1),320,316); A['anem-shut']=(anem(0),320,316)
def shell(d,c,ox,oy,up): return S(d,c,3)+C(d,''.join(L(f'M{ox} {oy}Q{ox+(i-4)*22} {oy-(60 if up else -30)} {ox+(i-4)*46} {oy-(170 if up else -90)}',lt(c,.55),6,.6) for i in range(9)))
@pic(340,300)
def clam_open():
    c='#6fd8e8'; up='M34 170C20 90 90 18 170 18C250 18 320 90 306 170C290 150 270 168 252 154C232 170 212 150 192 166C178 152 160 152 146 166C126 150 108 170 88 154C68 168 50 150 34 170Z'
    lo='M26 196C40 178 56 194 76 180C96 196 116 178 138 194C158 180 182 180 202 194C224 178 244 196 264 180C284 194 302 178 314 196C318 250 250 286 170 286C90 286 22 250 26 196Z'
    return shell(up,c,170,200,1)+S('M50 190C60 130 110 112 170 112C230 112 280 130 290 190C250 216 90 216 50 190Z','#8a2f8f',2)+S('M70 196C90 160 130 176 170 170C210 176 250 160 270 196C230 222 110 222 70 196Z','#ff8ac8',2)+shell(lo,c,170,300,1)+eye(120,86,23,'#7a2a9a')+eye(220,86,23,'#7a2a9a')
@pic(340,300)
def clam_shut():
    c='#6fd8e8'; up='M26 214C16 140 90 84 170 84C250 84 324 140 314 214C296 198 280 216 262 202C240 218 222 200 202 216C182 202 158 202 138 216C118 200 100 218 78 202C60 216 44 198 26 214Z'
    lo='M26 212C44 200 60 218 78 204C100 220 118 202 138 218C158 204 182 204 202 218C222 202 240 220 262 204C280 218 296 200 314 212C318 256 250 288 170 288C90 288 22 256 26 212Z'
    return shell(up,c,170,250,1)+shell(lo,dk(c,.12),170,320,1)+eye(122,140,20,'#7a2a9a')+eye(218,140,20,'#7a2a9a')+smile(170,166,14,5)
@pic(120,120)
def pearl(): return S(el(60,60,50),'#fff4fa',3)+F(el(74,78,24,18),'#ffb8e8',.6,b=8)+F(el(44,80,20,14),'#a8e8ff',.7,b=8)+glint(42,38,14,9)
def chest(op):
    def f():
        c='#b0622a'; g='#ffc42e'; b=rr(40,170,260,130,18); s=''
        if op:
            s+=S('M30 150C30 60 80 24 170 24C260 24 310 60 310 150L292 170H48Z',dk(c,.45),2)+C('M30 150C30 60 80 24 170 24C260 24 310 60 310 150L292 170H48Z',F(el(170,170,120,80),'#ffdf6a',.7,b=16))
            q=random.Random(2)
            for i in range(20): x,y=q.uniform(66,274),q.uniform(142,184); s+=S(el(x,y,18,14),g,1)+F(el(x-3,y-3,9,6),'#fff3b0',.7)
            s+=S('M196 150l22 -24l22 24l-22 26Z','#ff4f8a',1)+S('M100 152l18 -20l18 20l-18 22Z','#35d0c0',1)
        else:
            lid='M32 182C30 90 80 56 170 56C260 56 310 90 308 182Z'; s+=S(lid,c,3)+C(lid,L('M30 120Q170 90 310 120',dk(c,.4),5,.5)+''.join(F(rr(x,40,26,150,4),g)+F(rr(x,40,7,150,3),'#fff3b0',.7) for x in (74,240)))+S(rr(26,166,288,24,10),g,1)
        s+=S(b,c,3)+C(b,''.join(L(f'M40 {y}H300',dk(c,.45),5,.5) for y in (212,256))+''.join(F(rr(x,160,26,150,4),g)+F(rr(x,160,7,150,3),'#fff3b0',.7) for x in (74,240)))+S(rr(140,176,60,62,14),g,2)+F(el(170,200,9),'#4a2a10')+F('M165 200h10l5 24h-20Z','#4a2a10')
        return s+eye(112,206,17,'#5a2a10')+eye(228,206,17,'#5a2a10')+smile(170,256,24,9,'#4a2010')
    return f
A['chest-shut']=(chest(0),340,310); A['chest-open']=(chest(1),340,310)
def crab(m):
    def f():
        c='#ff5a36'; b='M70 178C66 122 116 94 180 94C244 94 294 122 290 178C286 222 240 240 180 240C120 240 74 222 70 178Z'
        legs=''.join(T(f'M{90+i*10} {206+i*8}Q{52+i*8} {206+i*12} {44+i*18} {246+i*4}',c,13,1) for i in range(3)); s=legs+flip(legs,180)
        cl='M58 110C20 104 6 60 28 34C36 48 46 54 56 56C58 42 66 30 80 24C106 50 98 100 58 110Z'
        s+=T('M88 152Q56 144 58 112',c,15,1)+S(cl,c,2)+T('M272 152Q304 144 302 112',c,15,1)
        s+=T('M296 66L330 14' if m!='joy' else 'M300 60L306 6','#c98a4a',11,1)+S('M318 26C322 6 338 -4 350 2C352 18 346 32 332 38Z' if m!='joy' else 'M294 14C290 -2 302 -4 308 -6C318 0 322 8 318 18Z','#2b9bff',1)+flip(S(cl,c,2),180)
        s+=T('M146 104V72',c,10,1)+T('M214 104V72',c,10,1)+S(b,c,3)+C(b,spots(12,90,110,270,160,5,11,'#ffb08a',.8,1,4))
        if m=='joy': s+=S(el(146,60,24),'#fff',1)+S(el(214,60,24),'#fff',1)+L('M132 64Q146 46 160 64M200 64Q214 46 228 64','#3a1030',7)+grin(180,164,38,24)
        else: s+=eye(146,60,25,rec=1,lid=c)+eye(214,60,25,rec=1,lid=c)+smile(180,176,28,12,'#7a1a20',6)
        return s+blush(112,178,15)+blush(248,178,15)
    return f
A['crab']=(crab(''),360,260); A['crab-joy']=(crab('joy'),360,260)
@pic(300,290)
def star5():
    c='#ff7a4a'; p=[]
    for i in range(10): a=-1.571+i*.6283; r=(136 if i%2==0 else 66); p.append((150+math.cos(a)*r,150+math.sin(a)*r))
    d='M'+'{:.0f} {:.0f}'.format(*[(p[9][j]+p[0][j])/2 for j in (0,1)])
    for i in range(10): q=p[(i+1)%10]; d+=f'Q{p[i][0]:.0f} {p[i][1]:.0f} {(p[i][0]+q[0])/2:.0f} {(p[i][1]+q[1])/2:.0f}'
    return S(d+'Z',c,3)+''.join(F(el(150+math.cos(-1.571+i*1.2566)*r,150+math.sin(-1.571+i*1.2566)*r,7-r/40),'#ffe0b0',.9,b=1) for i in range(5) for r in (70,88,104))+eye(126,142,17)+eye(174,142,17)+grin(150,168,17,11)+blush(100,168,10)+blush(200,168,10)
def brain(c):
    def f():
        d='M16 230C6 120 70 50 170 48C270 50 334 120 324 230Q170 262 16 230Z'; q=random.Random(3); s=''
        for i in range(8):
            y=66+i*24; p=f'M0 {y+20}'
            for k in range(8): p+=f'q{q.uniform(12,20):.0f} {-34 if k%2 else 30} {46} {q.uniform(-6,6):.0f}'
            s+=L(p,dk(c,.45),8,.6,b=1)+L(p.replace(f'M0 {y+20}',f'M0 {y+13}'),lt(c,.5),4,.6,b=1)
        return S(d,c,3)+C(d,s)
    return f
A['brain']=(brain('#ff9a6a'),340,260); A['brain2']=(brain('#b06af0'),340,260)
def stag(c,tip,sd):
    def f():
        q=random.Random(sd); o=[[],[],[],[]]; tp=[]
        def br(x,y,a,l,k):
            x2,y2=x+math.sin(a)*l,y-math.cos(a)*l; o[k].append(f'M{x:.0f} {y:.0f}Q{x+math.sin(a*.5)*l*.6:.0f} {y-l*.5:.0f} {x2:.0f} {y2:.0f}')
            if k<3:
                for j in ((-1,1) if k else (-1.25,0,1.25)): br(x2-math.sin(a)*l*.08,y2+math.cos(a)*l*.08,a+j*q.uniform(.36,.6)+q.uniform(-.08,.08),l*(q.uniform(1.25,1.5) if k==0 else q.uniform(.7,.86)),k+1)
            else: tp.append(el(round(x2),round(y2),10))
        br(170,330,0,56,0); W4=(50,38,30,23)
        g=''.join(L(''.join(p),tone(c) if 0 else mix(c,tip,i*.12),W4[i]) for i,p in enumerate(o))
        return f'<g filter="url(#a2)">{g}</g>'+''.join(F(t,tip,.95,b=2) for t in tp)
    return f
A['stag']=(stag('#ff3f86','#ffe0ee',4),340,320); A['stag2']=(stag('#ff8a1e','#fff0a8',9),340,320)
@pic(320,330)
def fan():
    d='M150 320C152 280 140 260 112 246C40 236 6 176 24 120C20 60 80 10 150 18C220 -2 300 50 300 120C314 180 280 236 204 246C176 258 170 284 172 320Z'; q=random.Random(1); s=''
    def br(x,y,a,l,w,k):
        nonlocal s; x2,y2=x+math.sin(a)*l,y-math.cos(a)*l; s+=L(f'M{x:.0f} {y:.0f}Q{x+math.sin(a*.6)*l*.5:.0f} {y-l*.5:.0f} {x2:.0f} {y2:.0f}','#ffd0f4',w,.85)
        if k<5:
            for j in (-1,1): br(x2,y2,a+j*q.uniform(.24,.42),l*.8,max(2,w*.72),k+1)
    for a in (-.9,-.3,.3,.9): br(160,258,a,74,11,0)
    return S(d,'#a64af0',3)+C(d,F(d,'#c86aff',.4)+s)
@pic(300,330)
def tubes():
    s=''
    for x,y,w,c,b in ((74,120,62,'#ffb62e',-14),(226,96,64,'#ff8a2e',12),(150,44,74,'#ffd23f',0),(110,190,54,'#ff9a3a',-6),(200,206,52,'#ffc84a',6)):
        d=f'M{x-w/2} {y}C{x-w*.42} {y+80} {x-w*.4-b} 280 {150+(x-150)*.55-w*.4} 326H{150+(x-150)*.55+w*.4}C{x+w*.4-b} 280 {x+w*.42} {y+80} {x+w/2} {y}Z'
        s+=S(d,c,2)+C(d,spots(9,x-w/2,y+30,x+w/2,300,3,6,dk(c,.4),.5,1,int(x)))+S(el(x,y,w/2+3,w*.24),lt(c,.3),1)+F(el(x,y+2,w/2-6,w*.15),'#7a2a30')
    return s
@pic(380,250)
def table():
    s=S('M150 246C160 200 150 150 120 120H260C226 150 224 200 236 246Z','#1f9a8a',2)
    for y,x,w,c in ((112,190,176,'#2fd0b0'),(74,170,120,'#5fe8c0')): d=f'M{x-w} {y}C{x-w-6} {y-22} {x-w*.4} {y-32} {x} {y-30}C{x+w*.4} {y-32} {x+w+6} {y-22} {x+w} {y}C{x+w*.7} {y+30} {x-w*.7} {y+30} {x-w} {y}Z'; s+=S(d,c,2)+C(d,''.join(S(el(x-w+18+i*(2*w-36)/11,y-10+(i%3)*6,9),lt(c,.5),1) for i in range(12)))
    return s
def kelp(c,c2,sd):
    def f():
        q=random.Random(sd); s=''
        for i in range(12):
            y=590-i*43; r=1-i*.035; side=1 if i%2 else -1; l=96*r; s+=(lambda d:S(d,mix(c,c2,i/13),2)+C(d,L(f'M100 {y}Q{100+side*l*.5} {y-30} {100+side*l} {y-54}','#f0ffb0',4,.5)))(f'M100 {y}C{100+side*24} {y+16} {100+side*l*.9} {y+8} {100+side*l*1.03} {y-74}C{100+side*l*.6} {y-92} {100+side*10} {y-64} 100 {y-26}Z')
        return s+T('M100 600Q106 300 100 26',dk(c,.1),13,1)+S('M100 40C80 26 86 4 100 0C116 6 120 28 100 40Z',c2,1)
    return f
A['kelp']=(kelp('#1f9a5a','#a8e04a',1),200,600); A['kelp2']=(kelp('#c0357a','#ff9a6a',2),200,600)
@pic(220,420)
def grass():
    q=random.Random(6); s=''
    for i in range(9): x=30+i*20; t=x+q.uniform(-30,30); y=q.uniform(10,170); s+=S(f'M{x-11} 420C{x-20} 300 {t+24} 220 {t:.0f} {y:.0f}C{t+36:.0f} 230 {x+20} 300 {x+11} 420Z',mix('#18a878','#9ae85a',q.random()),1)
    return s
@pic(320,310)
def helmet():
    c='#e8963a'; b='M40 180C34 80 90 26 160 26C230 26 286 80 280 180C282 230 262 262 240 268H80C58 262 38 230 40 180Z'
    return S(b,c,3)+S('M44 262C90 244 230 244 276 262C296 276 300 296 292 304H28C20 296 24 276 44 262Z',c,2)+''.join(S(el(x,284,9),'#ffd98a',1) for x in (58,110,210,262))+S(rr(136,6,48,30,8),c,1)+S(el(160,152,86),'#ffc46a',2)+F(el(160,152,68),'#0c1c5a')+C(el(160,152,68),F(el(160,196,60,40),'#1f5ab0',.6,b=8))+''.join(S(el(160+math.cos(a)*77,152+math.sin(a)*77,6),'#fff0c0',1) for a in [k*.785+.39 for k in range(8)])+S(el(38,170,20,30),c,1)+S(el(282,170,20,30),c,1)
@pic(260,240)
def eel():
    c='#c8e04a'; b='M10 236C4 160 40 130 92 134C100 90 140 54 190 62C236 70 256 104 246 136C236 164 196 172 160 170C130 172 118 200 116 236Z'
    return S(b,c,3)+C(b,spots(14,20,70,240,230,6,12,'#5a8a1a',.75,1,2))+eye(186,96,20,rec=1,lid=c)+F('M196 142Q226 140 244 124Q240 154 212 158Q200 156 196 142Z','#6a1a3a')+blush(168,136,9)
@pic(360,220)
def rock():
    d='M12 206C10 140 60 130 78 92C98 40 170 26 214 56C262 60 290 100 306 130C346 140 356 180 348 206Q180 232 12 206Z'
    return S(d,'#5a62b0',3)+C(d,F(el(110,90,50,22),'#a8b8f0',.6,b=8)+F(el(230,80,46,16),'#a8b8f0',.6,b=8)+spots(16,30,120,330,200,5,14,'#3a3f8a',.5,2,3)+F('M0 200Q90 150 180 190T360 180V230H0Z','#e87aa8',.8,b=4))
@pic(260,200)
def conch():
    c='#ffb8a0'; return S('M20 120C40 60 110 30 170 44C220 50 250 84 246 120C240 160 190 184 140 176C100 170 60 160 20 120Z',c,3)+S('M150 76C200 70 236 96 232 124C224 156 170 160 130 142C120 110 130 86 150 76Z','#ff6f8a',2)+F(el(188,116,30,18),'#a02a5a',.7,b=4)+''.join(L(f'M{52+i*22} {88-i*10}Q{72+i*20} {118-i*3} {62+i*22} {146+i*5}','#e07a60',5,.6) for i in range(4))+S('M24 112L2 92L34 98Z',c,1)
@pic(220,200)
def urchin():
    s=''.join(S(f'M{110+math.cos(a-.12)*48:.0f} {112+math.sin(a-.12)*46:.0f}L{110+math.cos(a)*(104 if i%2 else 86):.0f} {112+math.sin(a)*(96 if i%2 else 80):.0f}L{110+math.cos(a+.12)*48:.0f} {112+math.sin(a+.12)*46:.0f}Z','#7a3ad8',1) for i,a in enumerate([k*6.283/22 for k in range(22)]))
    return s+S(el(110,112,58,54),'#8f4af0',3)+eye(90,106,17,'#4a1a8a')+eye(130,106,17,'#4a1a8a')+smile(110,132,10,5,'#fff')
@pic(120,120)
def coin(): return S(el(60,60,50),'#ffc42e',2)+S(el(60,60,37),'#ffd75a',1)+F('M60 34l8 17l19 2l-14 13l4 19l-17 -9l-17 9l4 -19l-14 -13l19 -2Z','#c8801a',.8)
def pearlb(c): return lambda: S(el(60,60,48),c,2)+glint(44,40,14,9)
def bub(kind):
    def f():
        g=[('#ffffff',0),('#ffffff',0),('#dffcff',.10),('#9fe8ff',.35),('#ffffff',.8)] ; s=''
        D_=el(200,200,190)
        def arc(r,a0,a1,c,w,o,b): x=lambda a,i:200+(math.cos if i==0 else math.sin)(math.radians(a))*r; return L(f'M{x(a0,0):.0f} {x(a0,1):.0f}A{r} {r} 0 {1 if a1-a0>180 else 0} 1 {x(a1,0):.0f} {x(a1,1):.0f}',c,w,o,b)
        kit_g='<radialGradient id="bg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".02"/><stop offset=".68" stop-color="#eaffff" stop-opacity=".07"/><stop offset=".88" stop-color="#c8f6ff" stop-opacity=".34"/><stop offset=".97" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></radialGradient>'
        if kind=='gold': kit_g=kit_g.replace('#eaffff','#ffe88a').replace('#c8f6ff','#ffc21f').replace('.07"','.35"').replace('.34"','.7"')
        s=kit_g+F(D_,'url(#bg)')
        hues=('#ff6fd8','#ffd86a','#6affc8','#6ab8ff') if kind!='rain' else ('#ff3f7a','#ff9a2e','#ffe92e','#3ee07a','#2ea8ff','#a04aff')
        for i,h in enumerate(hues): st=360/len(hues); s+=arc(172-(i%2)*6,i*st-20,i*st+st*.95,h,34 if kind=='rain' else 20,.7 if kind=='rain' else .42,8)
        s+=arc(180,200,275,'#fff',9,.95,2)+arc(160,205,250,'#fff',16,.75,4)+arc(176,28,70,'#fff',8,.8,2)+F(el(112,96,34,20),'#fff',.95,'rotate(-42 112 96)',b=2)+F(el(82,142,10,8),'#fff',.9,b=1)+F(el(288,300,20,11),'#fff',.6,'rotate(-42 288 300)',b=2)
        return s
    return f
A['bg-bub']=(lambda: G(bub('')(),'scale(.7)'),280,280); A['bg-bubg']=(lambda: G(bub('gold')(),'scale(.7)'),280,280); A['bg-bubr']=(lambda: G(bub('rain')(),'scale(.7)'),280,280)
@pic(90,90)
def tiny(): return F(el(45,45,38),grad(('#fff',.05),('#d8fbff',.35),('#fff',.75),r=1))+L('M14 45A31 31 0 0 1 45 14','#fff',5,.95)+F(el(32,30,8,6),'#fff')
@pic(170,170)
def pup_(): return pup(85,85,80,'#2a4aa8')
A['pup']=A.pop('pup'); 

@pic(300,220)
def bones():
    W_='#d8fbff'; return F(el(150,112,124,60),'#4fa8ff',.35,b=16)+L('M60 112H186',W_,11)+''.join(L(f'M{x} {112-h}Q{x-12} 112 {x} {112+h}',W_,9) for x,h in ((84,20),(110,32),(136,40),(162,38)))+F('M64 112L22 66Q40 112 22 158Z',W_)+F('M178 112C178 66 214 58 238 74C262 88 280 104 278 116C270 142 240 160 214 158C190 156 178 140 178 112Z',W_)+F(el(228,98,17),'#1a2f78')+F(el(233,94,6),'#fff')+L('M278 120L244 128','#1a2f78',6)
@pic(160,160)
def glow(): return F(el(80,80,78),grad(('#fff8c0',.95),('#a8fff0',.4),('#6ae0ff',0),r=0) if 0 else 'url(#gl)')+'<radialGradient id="gl"><stop offset="0" stop-color="#fffbd8" stop-opacity=".95"/><stop offset=".3" stop-color="#c8fff0" stop-opacity=".45"/><stop offset="1" stop-color="#7af0ff" stop-opacity="0"/></radialGradient>'
@pic(110,100)
def heart(): return S('M55 92C20 66 4 44 14 24C24 4 48 8 55 28C62 8 86 4 96 24C106 44 90 66 55 92Z','#ff4f7a',1)+glint(32,30,8,6)
A['bg-wash']=(lambda: '<radialGradient id="ws" cx=".5" cy=".46" r=".54"><stop offset="0" stop-color="#fff" stop-opacity=".78"/><stop offset=".5" stop-color="#f6ffff" stop-opacity=".62"/><stop offset=".85" stop-color="#e0fbff" stop-opacity=".22"/><stop offset="1" stop-color="#e0fbff" stop-opacity="0"/></radialGradient>'+F(el(100,100,99),'url(#ws)'),200,200)
