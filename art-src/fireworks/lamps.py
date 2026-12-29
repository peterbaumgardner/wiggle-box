from kit import *
A={}
RED='#ff5030'
COL=dict(red='#ff3f4e',orange='#ff8a2a',yellow='#ffc823',green='#2fcf6a',blue='#3f80ff',purple='#a45cff',pink='#ff6fb8')
def cap(x,y,w,h=14): return I(rr(x-w/2,y,w,h,4))+L(f'M{x-w/2+5} {y+h/2}H{x+w/2-5}',GOLD,3,.8)
def tassel(x,y,c=VER): return L(f'M{x} {y}V{y+16}',GOLD,4)+F(el(x,y+20,7),GOLD)+''.join(L(f'M{x} {y+24}Q{x+k*4} {y+40} {x+k*6} {y+58}',c,4) for k in (-1.5,-.5,.5,1.5))
def ribs(d,x,w,ys,c): return C(d,''.join(L(f'M{x-w} {y}Q{x} {y+12} {x+w} {y}',c,3,.45) for y in ys))
MOT=dict(red='fish',orange='sun',yellow='star',green='leaf',blue='wave',purple='moon',pink='flower')
def mot(k,x,y,s=1):
    c=INK; o=.78
    m={'fish':F('M-34 0C-20 -20 14 -20 28 0C14 20 -20 20 -34 0ZM24 0L42 -16V16Z',c,o)+F(el(-20,-4,4),CREAM),
     'sun':F(el(0,0,15),c,o)+''.join(L(f'M0 -22V-31',c,6,o).replace('<path',f'<path transform="rotate({i*45})"') for i in range(8)),
     'star':F('M0 -30L8 -10L30 -9L13 5L19 27L0 14L-19 27L-13 5L-30 -9L-8 -10Z',c,o),'leaf':F('M-24 22C-30 -8 -6 -30 26 -28C28 4 8 28 -24 22Z',c,o)+L('M-26 26Q-6 -2 18 -18',CREAM,4,.8),
     'wave':L('M-34 14C-24 -22 14 -26 18 -4C18 8 2 10 0 0M-34 20Q0 32 34 14',c,7,o),'moon':F('M8 -30C-20 -28 -32 2 -14 22C2 36 26 28 32 12C12 18 -4 -2 8 -30Z',c,o),
     'flower':''.join(F(el(0,-18,10,14),c,o,t=f'rotate({i*72})') for i in range(5))+F(el(0,0,6),CREAM)}[k]
    return G(m,f'translate({x} {y}) scale({s})')
def lamp(k,c,lit=1):
    def f():
        d='M56 48C22 78 22 164 56 194H124C158 164 158 78 124 48Z'
        body=W(d,c) if lit else F(d,grad(mix(c,INK,.62),mix(c,INK,.78)),f='washi')
        return (halo(90,120,90,c,.7) if lit else '')+L('M90 0V30',INK2,4)+body+ribs(d,90,80,range(66,190,20),mix(c,'#3a0a2a',.6))+mot(MOT[k],90,122,1.0)+cap(90,34,70)+cap(90,192,70)+tassel(90,206,c)
    return f
for k,c in COL.items(): A['l-'+k]=(lamp(k,c),180,272)
A['l-off']=(lamp('yellow','#c8a070',0),180,272)
# sky lanterns with a picture shape: they carry that firework
def sky(fn,c,w=230,h=230):
    def f(): return halo(w/2,h/2,min(w,h)/2,c,.85)+fn(c)
    return f
def s_fish(c): b='M36 116C60 66 130 58 172 112C130 170 62 168 36 116Z'; return W('M160 114C184 88 206 80 216 84C206 104 206 126 216 146C200 148 180 138 160 114Z',c)+W(b,c,cx=.4)+C(b,''.join(L(f'M{x} {y}q11 10 0 21',mix(c,INK,.5),4,.6) for x in range(92,160,18) for y in range(66,160,20)))+eye(70,106,14)+L('M40 126Q52 134 62 128',INK,4)+L(b,INK,5,.85,f='rough')
def s_star(c): d='M'+'L'.join(f'{115+math.cos(-1.571+i*.6283)*(92 if i%2==0 else 46):.0f} {118+math.sin(-1.571+i*.6283)*(92 if i%2==0 else 46):.0f}' for i in range(10))+'Z'; return W(d,c)+''.join(L(f'M115 118L{115+math.cos(-1.571+i*1.2566)*88:.0f} {118+math.sin(-1.571+i*1.2566)*88:.0f}',mix(c,INK,.4),3,.5) for i in range(5))+L(d,INK,5,.85,f='rough')+eye(98,116,11)+eye(132,116,11)+L('M106 134Q115 142 124 134',INK,4)
def s_heart(c): d='M115 200C50 150 22 108 42 66C62 32 104 44 115 78C126 44 168 32 188 66C208 108 180 150 115 200Z'; return W(d,c)+L('M115 82V194M76 60Q78 130 115 194M154 60Q152 130 115 194',mix(c,INK,.4),3,.5)+L(d,INK,5,.85,f='rough')
def s_flower(c): 
    p=lambda i:f'M115 115C{80} {86} 82 28 115 24C148 28 150 86 115 115Z'; s=''
    for i in range(6): s+=G(W(p(i),c,cy=.8)+L(p(i),INK,4,.8,f='rough')+L('M115 100V48',mix(c,INK,.4),3,.5),f'rotate({i*60} 115 115)')
    return s+F(el(115,115,22),'#fff3b0')+L(el(115,115,22),INK,4,.8)
def s_cat(c): d='M46 100C36 62 36 40 48 28C70 36 88 50 98 64Q115 60 132 64C142 50 160 36 182 28C194 40 194 62 184 100C200 154 168 194 115 194C62 194 30 154 46 100Z'; return W(d,c)+C(d,F('M100 60h8v26h-8ZM122 60h8v26h-8Z',mix(c,INK,.5),.6))+L(d,INK,5,.85,f='rough')+eye(84,118,15)+eye(146,118,15)+F('M108 140h14l-7 8Z',INK)+L('M115 148Q112 162 98 158M115 148Q118 162 132 158',INK,4)+L('M52 132l-26 -6M52 144l-26 4M178 132l26 -6M178 144l26 4',CREAM,3,.8)
def s_dragon(c):
    d='M52 150C30 120 40 72 84 66C76 48 80 32 92 22C98 40 112 54 126 60C132 42 146 30 162 28C158 46 158 62 164 76C196 96 206 132 182 154C200 162 206 174 200 186C170 196 88 200 60 184C46 174 44 160 52 150Z'
    return W('M40 104L12 92L28 118L8 128L34 138Z',c)+W(d,c)+L(d,INK,5,.85,f='rough')+eye(92,112,15)+eye(142,112,15)+F(el(108,154,5),INK)+F(el(132,154,5),INK)+L('M66 172Q120 188 188 172',INK,5)+F('M86 176l7 14l8 -12ZM150 177l7 13l8 -14Z',CREAM)+L('M66 156C40 160 26 178 14 172M186 156C206 158 216 176 226 168',c,5)
A['s-fish']=(sky(s_fish,'#ff6a3a'),230,230);A['s-star']=(sky(s_star,'#ffc823'),230,230);A['s-heart']=(sky(s_heart,'#ff3f6e'),230,230);A['s-flower']=(sky(s_flower,'#ff7fd0'),230,230);A['s-cat']=(sky(s_cat,'#ffa03a'),230,230);A['s-dragon']=(sky(s_dragon,'#3fd08a'),230,230)
def lotus():
    s=halo(110,70,100,'#ffb0d0',.7)
    for x,a in ((110,0),(80,-28),(140,28),(58,-52),(162,52)): s+=W(f'M110 124C{x-24} 104 {x-14} 60 {x+a*.5:.0f} {38+abs(a)*.6:.0f}C{x+20} 66 {x+26} 104 110 124Z','#ff7ab0')
    return s+F('M110 84C98 72 104 58 110 44C118 58 122 72 110 84Z','#fff6c0')+I('M34 122C70 138 150 138 186 122C176 146 44 146 34 122Z','#1f6a5a')
A['lotus']=(lotus,220,150)
def carp(c,c2):
    def f():
        b='M20 60C40 22 78 14 130 24C190 36 240 40 292 14C284 44 284 78 296 110C240 88 190 92 130 102C78 110 40 100 20 60Z'
        return W(b,c)+C(b,F('M14 10H74Q92 62 74 120H14Z',mix(c,'#fff6d8',.7),.95)+''.join(L(f'M{x} {y}q14 11 0 23',c2,4,.8) for x in range(96,236,24) for y in range(22+(x//24%2)*10,110,24)))+L(b,INK,5,.85,f='rough')+F(el(50,50,14),CREAM)+F(el(48,51,8),INK)+L(el(21,60,5,17),INK,5)
    return f
A['carp-red']=(carp('#ff4a2e','#8a1030'),310,124);A['carp-blue']=(carp('#3f7aff','#16206a'),310,124);A['carp-gold']=(carp('#ffb52a','#a04a10'),310,124)
def rocket():
    t='M58 96H142V300H58Z'
    return L('M100 300V420','#8a5a3a',9)+I('M100 8L150 96H50Z')+K('M100 14L142 92H58Z',VER)+F(t,grad(('#fff6d8',.34),('#ffe8b0',.16),('#fff6d8',.3),a=0))+L(t,CREAM,5,.95,f='rough')+K('M58 236L20 300V322L58 300ZM142 236L180 300V322L142 300Z','#4a3aa8')+K(rr(50,88,100,16,6),GOLD)+K(rr(50,292,100,16,6),GOLD)
A['rocket']=(rocket,200,424)
def stand(): return I('M20 40H180L196 130H4Z')+K('M24 44H176L180 66H20Z',VER)+L('M40 96H160',GOLD,5,.8)
A['stand']=(stand,200,134)
def pot(c):
    def f(): return halo(64,40,56,c,.8)+F('M14 48C18 18 40 26 48 14C60 2 78 4 86 18C98 22 112 26 114 48Z',grad(mix(c,'#ffffff',.55),c,mix(c,INK,.25)),f='washi')+I('M8 46H120C124 84 100 116 64 116C28 116 4 84 8 46Z')+L('M14 58H114',mix(c,'#ffffff',.2),6)+L('M34 78C44 94 84 94 94 78',GOLD,4,.8)
    return f
for k,c in COL.items(): A['pot-'+k]=(pot(c),128,120)
def die(): return G(I(rr(-42,-42,84,84,16),grad('#fff6dc','#ffd9a0','#e89a6a')),'translate(64 62) rotate(-10)')+G(F(el(0,0,11),VER)+''.join(F(el(x,y,7),INK) for x,y in ((-22,-22),(22,22),(22,-22),(-22,22))),'translate(64 62) rotate(-10)')
A['die']=(die,128,120)
SH=dict(circle=el(64,60,36),heart='M64 100C26 70 16 46 28 28C40 14 60 20 64 40C68 20 88 14 100 28C112 46 102 70 64 100Z',star='M64 14L77 45L111 47L85 69L94 103L64 84L34 103L43 69L17 47L51 45Z',square='M28 26H100V96H28Z',triangle='M64 18L106 98H22Z',smiley=el(64,60,38))
def stencil(k):
    def f():
        c={'circle':'#ff8a2a','heart':'#ff3f6e','star':'#ffc823','square':'#3f80ff','triangle':'#2fcf6a','smiley':'#ff6fb8'}[k]
        return halo(64,60,62,c,.8)+W(SH[k],c)+L(SH[k],INK,6,.9,f='rough')+(eye(51,52,7)+eye(77,52,7)+L('M46 70Q64 90 82 70',INK,6) if k=='smiley' else '')
    return f
for k in SH: A['sh-'+k]=(stencil(k),128,120)
def spark(): return halo(60,60,58,'#ffe08a',1)+''.join(L(f'M60 60L{60+math.cos(a)*r:.0f} {60+math.sin(a)*r:.0f}','#fffbe0',3.4 if i%2 else 2,.95) for i,(a,r) in enumerate([(k*6.283/18,(52 if k%3==0 else 34 if k%2 else 42)) for k in range(18)]))+F(el(60,60,11),'#fff')
A['spark']=(spark,120,120)
def puffc(): return F('M20 80C4 60 20 36 44 42C50 14 92 10 104 36C130 26 150 52 136 74C140 96 110 104 96 92C80 108 50 106 44 92C34 96 24 92 20 80Z',grad(('#d8c8ff',.55),('#8a78d8',.3)),b=2)
A['smoke']=(puffc,156,116)
def i_col(): return ''.join(G(W('M0 0C-14 -12 -12 -38 0 -46C12 -38 14 -12 0 0Z',c),f'translate(64 64) rotate({i*51.4})') for i,c in enumerate(COL.values()))+F(el(64,64,8),CREAM)
def i_num(): return ''.join(F(el(x,y,13),grad('#fff',c,r=1))+halo(x,y,24,c,.7) for x,y,c in ((34,86,COL['red']),(64,36,COL['yellow']),(94,86,COL['blue'])))+L('M34 86L64 36L94 86',CREAM,3,.5)
def i_pat(): return ''.join(G(lamp(k,COL[k])(),f'translate({x} {y}) scale(.34)') for k,x,y in (('red',-4,8),('blue',32,22),('red',68,8)))
def i_shp(): return G(stencil('star')(),'translate(26 22) scale(.86)')+G(stencil('heart')(),'translate(-12 -8) scale(.66)')
A['i-colors']=(i_col,128,128);A['i-count']=(i_num,128,128);A['i-pattern']=(i_pat,128,128);A['i-shapes']=(i_shp,128,128)
