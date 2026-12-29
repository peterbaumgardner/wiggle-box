#!/usr/bin/env python3
"""Draws every picture of Space Orbits: a 1962 silkscreen poster (flat inks, stippled shade, inks a little out of register).
python3 art-src/space/make.py"""
import math, random
from pathlib import Path
D=Path(__file__).parent
NIGHT,TEAL,TEAL2,AQUA,TOM,MUS,CRM,INK='#0b2a36','#14505c','#23777d','#7cc9b8','#e5482d','#f2ae2e','#f8ebcb','#0a1f29'
CORAL,BLUE,DEEP,GREY,OLIVE,PINK,BROWN='#f58a63','#3f8fae','#1d4f86','#b9ae97','#8fa83f','#f2a29a','#7a3a22'
n=0
def uid():
    global n;n+=1;return f'u{n}'
GF={}
def hexrgb(c):return [int(c[i:i+2],16)/255 for i in(1,3,5)]
def grain(c):
    """a filter that turns a soft gradient into printed stipple in one ink"""
    k='g'+c[1:]
    r,g,b=hexrgb(c)
    GF[k]=f'''<filter id="{k}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="9" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.9 0 0 0 -.95" result="N"/>
<feComposite in="SourceAlpha" in2="N" operator="arithmetic" k1="0" k2="1.05" k3="1" k4="-1.02"/><feColorMatrix type="matrix" values="0 0 0 0 {r:.3f} 0 0 0 0 {g:.3f} 0 0 0 0 {b:.3f} 0 0 0 5 0" result="s"/></filter>'''
    return k
def save(name,w,h,body,rough=3.2,defs=''):
    used=''.join(v for k,v in GF.items() if f'#{k})' in body)
    (D/f'{name}.svg').write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs><filter id="ed" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="2" seed="{len(name)*5+1}"/><feDisplacementMap in="SourceGraphic" scale="{rough}" xChannelSelector="R" yChannelSelector="G"/></filter>{used}{defs}</defs><g filter="url(#ed)">{body}</g></svg>''')
def P(d,f='none',st=None,sw=5,op=1,ex=''):
    return f'<path d="{d}" fill="{f}"'+(f' stroke="{st}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"' if st else '')+(f' opacity="{op}"' if op!=1 else '')+f' {ex}/>'
def ell(x,y,rx,ry=None):
    ry=ry or rx;return f'M{x-rx:.1f} {y:.1f}A{rx} {ry} 0 1 1 {x+rx:.1f} {y:.1f}A{rx} {ry} 0 1 1 {x-rx:.1f} {y:.1f}Z'
def C(x,y,r,f,ry=None,st=None,sw=5,op=1):return P(ell(x,y,r,ry),f,st,sw,op)
def T(s,tr):return f'<g transform="{tr}">{s}</g>'
def stip(d,c,x1,y1,x2,y2,a=1,a0=0):
    """stippled shade of ink c inside d, from nothing at (x1,y1) to full at (x2,y2)"""
    i=uid();return f'<defs><linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="#000" stop-opacity="{a0}"/><stop offset="1" stop-color="#000" stop-opacity="{a}"/></linearGradient></defs><g filter="url(#{grain(c)})"><path d="{d}" fill="url(#{i})"/></g>'
def clip(d,inner,tr=''):
    i=uid();return f'<g transform="{tr}"><defs><clipPath id="{i}"><path d="{d}"/></clipPath></defs><g clip-path="url(#{i})">{inner}</g></g>'
def ink(d,c,sh=None,box=(0,0,200,200),under=None,off=(-5,4),inner='',a=.85):
    """one printed shape: a second ink peeking out, the flat ink, what is printed on it, stippled shade"""
    x1,y1,x2,y2=box
    return (P(d,under,ex=f'transform="translate({off[0]} {off[1]})"') if under else '')+P(d,c)+clip(d,inner+(stip(d,sh,x1,y1,x2,y2,a) if sh else ''))
def star(x,y,r,k=8,q=.18,rot=0,alt=1):
    p=[]
    for i in range(k*2):
        a=rot+math.pi*i/k-math.pi/2;R=r*(alt if i%4==2 else 1) if i%2==0 else r*q
        p.append(f'{x+math.cos(a)*R:.1f} {y+math.sin(a)*R:.1f}')
    return 'M'+'L'.join(p)+'Z'
def poly(p):return 'M'+'L'.join(f'{x} {y}' for x,y in p)+'Z'
def eye(x,y,r,mood='open',w=CRM):
    if mood=='open':return C(x+3,y+3,r,INK)+C(x,y,r,w)
    if mood=='joy':return P(f'M{x-r} {y+r*.4}Q{x} {y-r*1.1} {x+r} {y+r*.4}','none',INK,r*.42)
    if mood=='shut':return P(f'M{x-r} {y}Q{x} {y+r*.9} {x+r} {y}','none',INK,r*.36)
    if mood=='dizzy':
        s=f'M{x} {y}';
        for i in range(1,26):a=i*.55;s+=f'L{x+math.cos(a)*r*i/25:.1f} {y+math.sin(a)*r*i/25:.1f}'
        return C(x,y,r*1.08,w)+P(s,'none',INK,r*.2)

# ------------------------------------------------------------------ planets: 280 x 280, middle 140, radius 100
Q=ell(140,140,100)
def planet(name,body,c,sh,under,extra_back='',extra_front='',light=CRM):
    save(name,280,280,extra_back+P(Q,under,ex='transform="translate(-6 5)"')+P(Q,c)+clip(Q,body+stip(Q,sh,120,110,235,235,.8)+stip(Q,light,110,120,50,40,.55))+extra_front)
cr=lambda x,y,r:C(x,y,r,'#8b806d',r*.82)+C(x+r*.18,y+r*.2,r*.78,'#a59a84',r*.6)
planet('mercury',cr(82,92,24)+cr(196,84,17)+cr(212,164,24)+cr(104,204,20)+cr(160,60,9)+cr(60,150,12)+cr(168,214,12),'#cdc2aa','#6d6352',TOM,
   P('M58 74C44 60 40 50 24 50C30 62 28 70 40 82C28 82 22 88 14 98C32 98 46 100 60 96Z',TOM)+P('M222 74C236 60 240 50 256 50C250 62 252 70 240 82C252 82 258 88 266 98C248 98 234 100 220 96Z',TOM))
planet('venus',''.join(P(f'M20 {y}C60 {y-22} 96 {y+20} 140 {y}S226 {y-20} 270 {y}V{y+13}C226 {y-4} 186 {y+22} 140 {y+14}S60 {y-4} 20 {y+13}Z',c) for y,c in((66,CRM),(104,CORAL),(196,CORAL),(228,CRM)))+P('M176 92c30-16 58 6 48 30s-46 12-36-6','none',CRM,10),MUS,'#b7531f',CORAL,
   extra_front=P('M34 178c-26-2-30 32-4 34 6 22 40 18 44-2 16-14-10-36-22-26-6-8-14-10-18-6Z',CRM)+P('M218 74c-10-22 20-34 32-18 24-4 28 28 6 34-14 4-34 0-38-16Z',CRM))
land=P('M62 96C70 66 112 46 134 58C150 68 128 82 138 94C146 106 118 108 112 124C106 142 84 134 78 122C70 116 58 112 62 96Z',OLIVE)+P('M156 126C178 108 214 112 232 130C250 156 226 200 200 210C184 214 188 188 178 176C168 164 140 146 156 126Z',OLIVE)+P('M82 176C104 168 122 182 118 200C112 218 90 214 82 204C74 194 72 182 82 176Z',OLIVE)+P('M178 52C196 46 214 58 208 70C196 76 176 70 178 52Z',OLIVE)
land=T(P('M62 96C70 66 112 46 134 58C150 68 128 82 138 94C146 106 118 108 112 124C106 142 84 134 78 122C70 116 58 112 62 96Z',CRM)+P('M156 126C178 108 214 112 232 130C250 156 226 200 200 210C184 214 188 188 178 176C168 164 140 146 156 126Z',CRM),'translate(-5 4)')+land
tree=lambda x,y,r,s=1:T(P('M-4 6V-12H4V6Z',BROWN)+P('M0 -50L20 -12H-20Z',OLIVE)+P('M0 -34L14 -8H-14Z','#6d8a2f'),f'translate({x} {y}) rotate({r}) scale({s})')
planet('earth',land+P('M34 150q14-12 28 0t28 0M196 232q12-10 24 0','none',CRM,5),BLUE,DEEP,CRM,
   tree(78,58,-38)+tree(98,46,-26,.8)+T(P('M-14 4V-18L0 -34L14 -18V4Z',CRM)+P('M-19 -16L0 -38L19 -16Z',TOM)+P('M-4 4V-8H5V4Z',INK),'translate(200 56) rotate(36)')+T(P('M-22 4L0 -36L22 4Z',CRM),'translate(236 106) rotate(70)'),
   T(P('M0 0C4 -22 30 -26 42 -8C50 -10 54 -18 52 -26C64 -22 66 -6 54 2C46 12 8 14 0 0Z',DEEP)+C(10,-5,2.6,CRM)+P('M14 -18q-6-14-14-10M16 -18q4-14 12-12','none',CRM,4),'translate(18 206) rotate(-12)'))
planet('mars',P('M30 120C80 106 120 128 160 116S240 104 262 120V140C220 128 190 146 150 138S70 134 30 142Z','#b93620')+P('M60 176C90 164 130 190 170 178S220 172 236 178L220 200C190 192 160 206 130 198S80 196 62 194Z','#b93620')+C(88,92,14,'#b93620',10)+P('M92 38C120 62 168 60 190 36L140 18Z',CRM)+P('M110 250Q140 226 172 250Z',CRM)+cr(0,0,1),TOM,'#7d1d14',MUS,
   T(P('M-44 10C-26 -8 -20 -34 -12 -40H12C20 -34 26 -8 44 10Z','#b93620')+P('M-14 -38Q0 -28 14 -38L10 -44H-10Z',MUS)+P('M0 -46c-10-8 8-14 0-26M8 -46c8-6 0-14 8-18','none',CRM,5),'translate(218 68) rotate(46)'))
def bands(cols):
    s='';y=34
    for h,c in cols:s+=P(f'M20 {y}Q80 {y+9} 140 {y}T260 {y}V{y+h}Q200 {y+h-9} 140 {y+h}T20 {y+h}Z',c);y+=h
    return s
planet('jupiter',bands([(26,CRM),(20,CORAL),(16,CRM),(24,'#c8683a'),(26,CRM),(18,CORAL),(24,'#f3cf8e'),(20,'#c8683a'),(40,CRM)])+C(196,192,33,CRM,22)+C(196,192,27,TOM,17)+C(192,189,14,CORAL,8)+P('M60 178q10-10 20 0t20 0','none',CRM,5),CRM,'#8c3f1f',MUS)
save('jupcap',10,10,'')
(D/'jupcap.svg').unlink()
planet('saturn',bands([(34,MUS),(18,CRM),(26,'#f6cf74'),(20,CORAL),(26,'#f6cf74'),(22,CRM),(60,MUS)]),MUS,'#a5581d',TOM)
def ring(name,front,c1,c2,c3,ry=44,rx=190):
    w,h=420,170;cx,cy=210,85
    half=f'M0 {cy}H{w}V{h}H0Z' if front else f'M0 0H{w}V{cy}H0Z'
    def band(a,b,c):return f'<path fill-rule="evenodd" d="{ell(cx,cy,a,round(a*ry/rx,1))}{ell(cx,cy,b,round(b*ry/rx,1))}" fill="{c}"/>'
    s=band(rx,rx-19,c1)+band(rx-24,rx-46,c2)+band(rx-50,rx-62,c3)
    save(name,w,h,clip(half,s+''.join(C(cx+math.cos(a)*(rx-9),cy+math.sin(a)*(ry-2),5,CRM,3) for a in[i*.7+.2 for i in range(9)])))
ring('ring-b',0,TOM,CRM,CORAL);ring('ring-f',1,TOM,CRM,CORAL)
ring('ring2-b',0,AQUA,CRM,MUS);ring('ring2-f',1,AQUA,CRM,MUS)
planet('uranus',''.join(P(f'M{x} 20Q{x+16} 140 {x} 260H{x+w}Q{x+w+16} 140 {x+w} 20Z',c) for x,w,c in((66,16,CRM),(108,26,'#a9dfcf'),(168,14,CRM),(200,22,'#a9dfcf'))),AQUA,'#2a7f86',MUS,
   P('M126 8C156 -4 166 60 166 140S156 284 128 272','none',CRM,9),'')
planet('neptune',P('M22 96C60 70 92 112 134 92S214 74 262 98V112C220 92 176 116 136 108S66 92 22 112Z',BLUE)+P('M60 200C96 178 128 212 168 196S230 190 240 196V210C214 204 190 214 164 210S100 200 64 214Z',BLUE)+C(84,158,24,INK,14)+C(86,157,16,DEEP,8)+P('M172 62c22-10 40 8 28 22s-28 0-18-8','none',CRM,7),DEEP,'#0b2350',AQUA,
   P('M54 86C34 60 36 26 66 18C56 30 62 40 74 38C70 50 78 58 90 54Z',CRM)+P('M206 62C214 34 244 24 262 44C248 44 246 54 252 62C240 64 236 74 240 84Z',CRM))
save('moon',160,160,ink(ell(80,80,58),CRM,GREY,(70,60,124,130),TOM,(-4,4),C(60,58,12,GREY,9)+C(100,94,16,GREY,12)+C(58,106,8,GREY,6)+C(104,54,6,GREY)))
save('comet',200,200,ink('M100 36C132 30 166 58 164 96C166 136 132 164 98 160C58 164 36 130 38 98C34 62 66 34 100 36Z',CRM,BLUE,(80,70,156,164),AQUA,(-6,5),P('M70 60L96 74L88 100L60 96ZM120 118L146 112L140 140L118 142Z',AQUA)+P('M128 52L146 66M58 122L74 134','none',BLUE,6)))
save('tail',420,200,''.join(P(f'M30 {100-a}C150 {100-a*1.2} 290 {100-b} {l} {100-b*1.25}C290 {100-b*.7} 150 {100-a*.5} 30 {100-a*.4}Z',c) for a,b,l,c in((58,84,330,AQUA),(-58,-84,350,AQUA),(26,30,410,CRM),(-30,-34,390,MUS)))+C(300,70,5,CRM)+C(360,128,6,CRM)+C(250,140,4,MUS),6)
save('rock',200,200,ink('M50 58C70 30 104 40 128 34C158 40 160 66 170 86C178 116 160 128 150 148C128 172 100 158 76 164C46 160 42 136 32 114C26 92 34 76 50 58Z','#a87b52','#5b3520',(80,60,160,168),MUS,(-6,5),C(78,78,15,'#7e5535',11)+C(132,120,20,'#7e5535',15)+C(134,64,8,'#7e5535',6)+C(66,128,9,'#7e5535',7)))
# the night side: stipple dots growing toward the right edge; turned away from the Sun when drawn
dots=''
for r in range(-13,14):
    for c in range(-13,14):
        x=140+c*8.2+(r%2)*4.1;y=140+r*7.1;q=(x-128)/100
        if math.hypot(x-140,y-140)>97 or q<=0:continue
        dots+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{min(5.4,q*5.6):.1f}"/>'
lune='M196 57A100 100 0 0 1 196 223A128 128 0 0 0 196 57Z'
save('night',280,280,f'<g fill="{INK}" opacity=".72">{clip(ell(140,140,99),dots+P(lune,INK))}</g>',1)
save('icecap',200,120,P('M12 96C24 30 74 8 100 8S176 30 188 96C172 88 166 112 150 100S128 116 112 98S84 112 70 98S44 110 34 98S20 104 12 96Z',CRM)+P('M40 74Q56 34 92 26','none',AQUA,8)+P('M100 8l0-14','none',CRM,8))
save('pflag',120,160,P('M26 156V14','none',CRM,8)+P('M30 16C54 4 74 30 106 16V70C76 84 54 58 30 70Z',TOM)+P(star(68,43,17,5,.42),CRM))

# ------------------------------------------------------------------ the Sun, the black hole
rays=''
for i in range(24):
    a=i*math.pi/12;L=(300,214,254,214)[i%4];w=(.085,.05,.06,.05)[i%4]
    rays+=P(f'M{320+math.cos(a-w)*120:.0f} {320+math.sin(a-w)*120:.0f}L{320+math.cos(a)*L:.0f} {320+math.sin(a)*L:.0f}L{320+math.cos(a+w)*120:.0f} {320+math.sin(a+w)*120:.0f}Z',(MUS,TOM,CRM,TOM)[i%4])
save('rays',640,640,rays,4)
S=ell(170,170,130)
save('sun',340,340,P(star(170,170,166,18,.84),TOM)+T(P(star(170,170,152,18,.88),CRM),'rotate(10 170 170)')+P(S,TOM,ex='transform="translate(-5 5)"')+P(S,MUS)+clip(S,C(86,206,26,CORAL,18)+C(254,206,26,CORAL,18)+P('M70 90Q110 48 160 52','none',CRM,13)+stip(S,TOM,170,150,290,300,.95)))
def swirl(k,c,w,r0=66,r1=180,t=3.4):
    a=[];b=[]
    for i in range(41):
        q=i/40;an=k+q*t;r=r0+(r1-r0)*q;ww=w*(1-q)**.7*(1 if q>.02 else .6)
        a.append((200+math.cos(an)*(r+ww),200+math.sin(an)*(r+ww)));b.append((200+math.cos(an)*(r-ww),200+math.sin(an)*(r-ww)))
    return P(poly([(round(x,1),round(y,1)) for x,y in a+b[::-1]]),c)
save('swirl',400,400,''.join(swirl(i*math.pi/3,(TOM,MUS,AQUA)[i%3],17) for i in range(6))+''.join(swirl(i*math.pi/3+.5,CRM,4,80,196,2.6) for i in range(6)),4)
save('hole',240,240,P(ell(120,120,88),TOM,ex='transform="translate(-6 6)"')+C(120,120,88,CRM)+C(121,121,78,INK)+P('M70 98A56 56 0 0 1 128 62','none',TEAL2,7))

# ------------------------------------------------------------------ faces (printed over any planet): 200 x 160
for m in('open','shut','joy'):
    save('f-'+m,200,100,eye(58,50,34,m)+eye(142,50,34,m),1.6)
save('pupil',44,44,C(22,22,18,INK)+C(15,14,6,CRM),1)
save('m-smile',120,70,P('M22 16Q60 62 98 16','none',INK,12),1.5)
save('m-grin',120,80,P('M14 10Q60 22 106 10Q104 70 60 72Q16 70 14 10Z',INK)+P('M34 54Q60 36 86 54Q76 72 60 72Q44 72 34 54Z',TOM)+P('M24 15Q60 25 96 15L92 28Q60 36 28 28Z',CRM),1.5)
save('m-oh',80,90,C(40,45,28,INK,34)+C(40,60,17,TOM,14),1.5)
save('m-yum',120,80,P('M18 18Q60 58 102 18','none',INK,12)+P('M56 38Q86 24 92 42Q96 70 76 72Q58 70 56 38Z',TOM),1.5)
save('cheek',60,44,C(30,22,24,TOM,15,op=.55),1)

# ------------------------------------------------------------------ the dog cosmonaut in her pod: 380 x 460
def dog(name,m):
    fin=lambda s:T(P('M0 0C-34 10 -58 44 -52 92C-36 74 -14 68 6 70Z',MUS)+clip('M0 0C-34 10 -58 44 -52 92C-36 74 -14 68 6 70Z',stip('M0 0C-34 10 -58 44 -52 92C-36 74 -14 68 6 70Z',TOM,-20,20,0,90)),f'translate({190+s*98} 330) scale({-s} 1)' if s>0 else f'translate({190-98} 330)')
    b=T(P('M0 0C-34 10 -58 44 -52 92C-36 74 -14 68 6 70Z',MUS),'translate(96 326)')+T(P('M0 0C-34 10 -58 44 -52 92C-36 74 -14 68 6 70Z',MUS),'translate(284 326) scale(-1 1)')
    # helmet glass behind
    b+=C(190,152,142,TEAL2,138,op=.55)
    # suit
    b+=ink('M92 300C94 244 130 226 190 226S286 244 288 300Z',TOM,'#8c2114',(190,240,280,300))
    ear='M108 74C70 70 40 104 46 158C48 190 74 206 92 188C108 166 104 126 128 104Z'
    up=m=='joy'
    e1=T(ink(ear,'#a8552c',BROWN,(60,90,90,200)),'rotate(34 116 90)' if up else ('rotate(-6 116 90)'))
    e2=T(ink(ear,BROWN,'#3c1a10',(60,90,90,200)),'translate(380 0) scale(-1 1)'+(' rotate(26 116 90)' if up else ''))
    head='M190 48C246 46 284 82 286 132C292 158 286 190 262 204C244 230 216 238 190 238S136 230 118 204C94 190 88 158 94 132C96 82 134 46 190 48Z'
    patch=P('M196 40C262 36 300 84 292 146C280 178 232 176 212 150C196 122 200 84 196 40Z','#c96f35')
    muzz=P('M190 144C226 140 252 162 250 190C246 220 220 236 190 236S134 220 130 190C128 162 154 140 190 144Z','#fff8e4')
    if m=='toast':head_c,shade='#caa27a','#5b3520'
    else:head_c,shade=CRM,'#c98f5a'
    b+=e1+e2+ink(head,head_c,shade,(190,120,280,240),None,inner=patch+muzz,a=.6)
    if m=='toast':
        b+=P('M104 104C130 96 164 98 186 108H196C218 98 252 96 278 104C280 146 262 160 236 158C212 156 202 140 196 124H186C180 140 168 156 146 158C120 160 102 146 104 104Z',INK)+P('M120 112L140 110L124 140ZM218 112L238 110L222 140Z',AQUA)+P('M150 62q-8-14 2-24M190 54q-10-16 2-28M232 62q-8-14 2-24','none',GREY,7)
        b+=C(116,196,7,INK)+C(262,196,8,INK)+C(150,210,5,INK)
    else:
        mm={'idle':'open','blink':'shut','joy':'joy','dizzy':'dizzy'}[m]
        b+=eye(146,126,27,mm,'#fffdf2')+eye(236,126,27,mm,'#fffdf2')
        b+=P('M122 88Q140 74 158 84M222 84Q240 74 258 88','none',BROWN,8)
    b+=P('M190 150C212 148 222 158 216 170C210 184 198 188 190 188S170 184 164 170C158 158 168 148 190 150Z',INK)+C(180,160,6,CRM,4)
    if m in('joy','toast'):b+=P('M150 196Q190 214 230 196Q226 240 190 242Q154 240 150 196Z',INK)+P('M170 220Q190 208 212 220Q210 256 190 256Q170 254 170 220Z',CORAL)
    elif m=='dizzy':b+=P('M154 212q9-12 18 0t18 0t18 0t18 0','none',INK,7)+P('M206 214Q226 206 228 226Q226 244 212 240Z',CORAL)
    else:b+=P('M190 186V200Q170 222 150 204M190 200Q210 222 230 204','none',INK,7)
    # pod
    pod='M66 292C64 272 316 272 314 292C318 356 286 412 240 424H140C94 412 62 356 66 292Z'
    b+=ink(pod,TOM,'#8c2114',(170,300,310,420),CRM,(-7,5),P('M50 330C120 350 260 350 330 330V356C260 376 120 376 50 356Z',CRM)+P('M84 300Q92 380 140 410','none',CORAL,10))
    b+=C(190,352,31,MUS,30)+P(star(190,352,25,5,.42),TOM)
    b+=P('M148 420H232L222 446H158Z',MUS)+P('M150 420H232L230 428H152Z',BROWN)
    b+=P('M56 284C56 262 324 262 324 284C324 306 56 306 56 284Z',MUS)+P('M70 288C120 300 260 300 310 288','none',BROWN,4)
    for x in(84,128,252,296):b+=C(x,288,5,BROWN)
    # paws
    for x in((112,268) if not up else ()):b+=ink(f'M{x-30} 292C{x-34} 262 {x-14} 252 {x} 252S{x+34} 262 {x+30} 292C{x+20} 304 {x-20} 304 {x-30} 292Z',CRM,'#c98f5a',(x-10,260,x+20,300))+P(f'M{x-10} 296V282M{x+10} 296V282','none',BROWN,5)
    if up:
        for s,x in((1,78),(-1,302)):b+=T(P('M0 60C-20 30 -16 0 6 -14C30 -14 34 8 26 30L22 60Z',TOM)+C(8,-20,24,CRM,22)+P('M-4 -30v12M8 -34v12','none',BROWN,5),f'translate({x} 236) scale({s} 1) rotate(-16)')
    # helmet glass in front
    b+=C(190,152,142,'none',138,CRM,8)+P('M72 130C78 78 110 42 150 30','none','#fff',14,.9)+P('M66 160v10','none','#fff',13,.9)+P('M306 96C322 130 324 180 306 216','none',AQUA,8,.8)
    b+=P('M190 14V-2','none',CRM,7)
    save(name,380,460,b)
for m in('idle','blink','joy','dizzy','toast'):dog('dog-'+m,m)
save('flame',120,200,P('M60 196C24 150 10 90 24 8H96C110 90 96 150 60 196Z',TOM)+P('M60 156C38 120 30 70 38 8H82C90 70 82 120 60 156Z',MUS)+P('M60 104C50 80 46 40 50 8H70C74 40 70 80 60 104Z',CRM),7)

# ------------------------------------------------------------------ aliens and saucers: 380 x 320
def glass(x,y,rx,ry):return P(f'M{x-rx} {y}C{x-rx} {y-ry*1.35} {x+rx} {y-ry*1.35} {x+rx} {y}Z',AQUA,op=.13)+P(f'M{x-rx} {y}C{x-rx} {y-ry*1.35} {x+rx} {y-ry*1.35} {x+rx} {y}','none',CRM,7)+P(f'M{x-rx*.74} {y-ry*.36}C{x-rx*.66} {y-ry*.68} {x-rx*.44} {y-ry*.86} {x-rx*.22} {y-ry*.92}','none','#fff',11,.9)
def ufo1(m):
    b=P('M190 60C182 34 160 30 150 14M196 60C206 40 222 40 230 22','none',OLIVE,8)+C(148,12,11,TOM)+C(232,20,11,TOM)
    body='M124 190C112 112 142 58 192 58S272 112 260 190Z'
    b+=ink(body,OLIVE,'#4d6420',(190,90,262,190),None,inner=C(148,150,9,'#6d8a2f')+C(236,142,12,'#6d8a2f'))
    b+=eye(192,106,37,'open' if m=='idle' else 'joy')
    b+=(P('M168 156Q192 176 218 156','none',INK,8) if m=='idle' else P('M162 148Q192 158 222 148Q218 184 192 184Q166 184 162 148Z',INK)+P('M176 172Q192 160 208 172Q202 184 192 184Q182 184 176 172Z',TOM))
    b+=glass(192,196,98,132)
    d='M14 214C60 176 320 176 366 214C340 262 262 282 190 282S40 262 14 214Z'
    b+=ink(d,TEAL2,NIGHT,(150,200,300,290),CRM,(-6,6),P('M10 214C70 236 310 236 370 214L360 200C300 178 80 178 20 200Z',AQUA))
    for i,x in enumerate((62,124,190,256,318)):b+=C(x,238-abs(x-190)*.09+6,14,(MUS,TOM)[i%2])+C(x-4,240-abs(x-190)*.09,4,CRM)
    b+=P('M140 280Q190 306 240 280Z',MUS)
    return b
def ufo2(m):
    b=''
    for x,h,r,c in((146,92,40,PINK),(244,72,36,CORAL)):
        b+=ink(f'M{x-26} 200C{x-22} 160 {x-r-6} 140 {x-r} {h+4}C{x-r} {h-44} {x+r} {h-44} {x+r} {h+4}C{x+r+6} 140 {x+22} 160 {x+26} 200Z',c,'#b8432f',(x,h,x+r,h+80))
        b+=eye(x-15,h,15,'open' if m=='idle' else 'joy')+eye(x+17,h,15,'open' if m=='idle' else 'joy')
        b+=(P(f'M{x-12} {h+30}Q{x} {h+42} {x+14} {h+30}','none',INK,7) if m=='idle' else P(f'M{x-18} {h+24}Q{x} {h+30} {x+20} {h+24}Q{x+16} {h+50} {x} {h+50}Q{x-16} {h+50} {x-18} {h+24}Z',INK))
        b+=P(f'M{x-8} {h-34}q-6-18 4-24q10 6 6 24Z',MUS)
    b+=glass(192,200,116,150)
    d='M42 216C90 190 290 190 338 216L300 250L228 262L190 308L152 262L80 250Z'
    b+=ink(d,TOM,'#8c2114',(170,200,300,290),MUS,(-6,6),P('M36 226C100 246 280 246 344 226V240C280 260 100 260 36 240Z',CRM)+P('M150 262H230L222 274H158Z',MUS))
    b+=P('M30 212C80 184 300 184 350 212C300 232 80 232 30 212Z',MUS)
    for x in(70,120,170,220,270,312):b+=P(f'M{x} 206l10 5l-10 5l-10-5Z',TOM)
    return b
def ufo3(m):
    fur='M116 206C104 180 118 172 108 154C122 150 112 130 124 116C134 116 134 96 150 90C160 94 168 78 184 78C196 84 210 74 222 86C236 86 240 102 254 108C254 124 270 130 266 146C278 158 266 172 276 184L270 206Z'
    b=P('M150 92Q136 66 112 62M190 78Q190 48 196 34M232 90Q250 66 270 68','none',TEAL2,8)
    b+=ink(fur,AQUA,TEAL,(190,110,270,206),None)
    for x,y,r in((146,60+70,22),(192,112,26),(240,130,22)):b+=eye(x,y,r,'open' if m=='idle' else 'joy')
    b+=(P('M168 174q8-10 16 0t16 0t16 0','none',INK,7) if m=='idle' else P('M156 164Q192 174 230 164Q226 200 192 200Q160 200 156 164Z',INK)+P('M170 168l8 12l8-10l8 10l8-10l8 10l8-12','none',CRM,6))
    b+=glass(192,212,110,142)
    d='M34 232C36 204 344 204 346 232C360 246 340 262 316 262C310 290 262 302 190 302S70 290 64 262C40 262 20 246 34 232Z'
    b+=ink(d,MUS,'#a5581d',(170,220,320,300),TOM,(-6,6),P('M30 232C80 252 300 252 350 232L346 216C300 200 80 200 34 216Z',CRM)+P('M60 262C110 276 270 276 320 262','none',TOM,8))
    for x in(100,145,190,235,280):b+=P(ell(x,284-abs(x-190)*.08,10,12),TEAL)
    b+=P('M340 220c30-14 40-40 20-46','none',MUS,11)+C(358,172,12,TOM)
    return b
for i,f in enumerate((ufo1,ufo2,ufo3)):
    for m in('idle','joy'):save(f'ufo{i+1}-{m}',380,320,f(m))
beam=''.join(P(f'M{150-a} 10H{150+a}L{150+b} 390H{150-b}Z',c,op=o) for a,b,c,o in((40,140,MUS,.38),(26,96,CRM,.4)))+''.join(P(ell(150,y,34+y*.27,8+y*.03),'none',CRM,5,.8) for y in(90,180,280,372))
save('beam',300,400,beam,4)

# ------------------------------------------------------------------ the moon base
save('dome',330,250,P('M20 226C16 100 90 28 166 28S316 100 312 226Z',MUS,ex='transform="translate(-6 5)"')+ink('M20 226C16 100 90 28 166 28S316 100 312 226Z',AQUA,TEAL2,(150,90,300,220),None,inner=P('M166 28V226M60 60Q112 130 100 226M272 60Q220 130 232 226M26 132Q166 166 306 132','none',CRM,7))
  +P('M120 230V176C120 134 212 134 212 176V230Z',TOM)+P('M134 230V180C134 150 198 150 198 180V230Z',INK)+P('M8 218H324V240H8Z',CRM)+P('M166 28V6','none',CRM,7)+C(166,6,9,TOM)+P('M56 110Q74 74 104 58','none','#fff',10,.8))
save('dome-on',330,250,P('M20 226C16 100 90 28 166 28S316 100 312 226Z',TOM,ex='transform="translate(-6 5)"')+ink('M20 226C16 100 90 28 166 28S316 100 312 226Z',MUS,TOM,(170,130,310,226),None,a=.6,inner=P('M52 226v-60c0-14 24-14 24 0v60ZM254 226v-60c0-14 24-14 24 0v60Z',CRM)+P('M166 28V226M60 60Q112 130 100 226M272 60Q220 130 232 226M26 132Q166 166 306 132','none',CRM,7))
  +P('M120 230V176C120 134 212 134 212 176V230Z',TOM)+P('M134 230V180C134 150 198 150 198 180V230Z',CRM)
  +ink('M142 230C140 188 150 172 166 172S192 188 190 230Z',GREY,'#6d6352',(160,180,190,230))+C(148,176,13,GREY)+C(186,176,13,GREY)+C(148,176,7,PINK)+C(186,176,7,PINK)+C(159,196,5,INK)+C(174,196,5,INK)+C(166,206,5,TOM)
  +P('M8 218H324V240H8Z',CRM)+P('M166 28V6','none',CRM,7)+C(166,6,12,CRM)+P('M56 110Q74 74 104 58','none','#fff',10,.8))
R='M110 14C152 60 164 130 156 250H64C56 130 68 60 110 14Z'
save('rocket',220,340,P('M66 176C28 196 12 250 18 306C34 284 52 274 74 270ZM154 176C192 196 208 250 202 306C186 284 168 274 146 270Z',TOM)+ink(R,CRM,GREY,(110,60,160,240),TOM,(-6,5),P('M40 14H180V84H40Z',TOM)+P('M50 212H170V232H50Z',MUS)+P('M100 160h70v14h-70Z',TOM))+C(110,126,27,MUS)+C(110,126,19,TEAL2)+P('M98 122q4-12 14-12','none',CRM,5)+P('M110 200C100 230 100 280 110 312C120 280 120 230 110 200Z',TOM)+P('M78 250H142L134 272H86Z',BROWN))
save('dish',240,260,P('M112 140L70 250H92L118 190L146 250H168L128 140Z',MUS)+P('M78 226H160','none',BROWN,7)+T(ink('M10 80C40 150 180 150 210 80C170 100 50 100 10 80Z',CRM,GREY,(100,80,180,140),TOM,(-5,5))+P(ell(110,82,100,19),AQUA)+P(ell(110,84,78,12),TEAL2)+P('M110 82L110 24M60 86L110 24L160 86','none',MUS,6)+C(110,22,12,TOM),'rotate(-24 110 110)'))
save('rover',300,220,P('M150 70V30','none',CRM,6)+P('M150 30C168 20 180 40 200 30V54C180 62 168 44 150 54Z',TOM)
  +ink('M176 96C172 60 196 48 216 48S262 62 256 96Z',GREY,'#6d6352',(200,50,250,96))+C(190,48,16,GREY)+C(190,48,9,PINK)+C(236,44,17,GREY)+C(236,44,9,PINK)+C(204,72,6,INK)+C(224,72,6,INK)+C(214,83,6,TOM)
  +ink('M24 104H276C286 128 280 152 262 158H44C24 152 16 128 24 104Z',MUS,'#a5581d',(120,100,260,160),TOM,(-5,5),P('M20 128H290V138H20Z',CRM))+C(44,120,13,CRM,st=BROWN)
  +''.join(C(x,170,34,BROWN)+C(x,170,25,TEAL)+C(x,170,11,CRM)+''.join(P(f'M{x+math.cos(a)*29:.0f} {170+math.sin(a)*29:.0f}L{x+math.cos(a)*37:.0f} {170+math.sin(a)*37:.0f}','none',BROWN,8) for a in[i*.785 for i in range(8)]) for x in(66,150,234)))
def cow(m):
    b=P('M52 210V262M92 214V264M206 214V264M242 210V262','none',INK,17)
    b+=P('M262 150C286 160 284 196 292 214','none',INK,7)+P('M284 206l18 2l-4 22l-18-4Z',INK)
    b+=ink('M36 156C40 124 100 122 160 126S262 124 266 168C268 206 256 226 220 228H80C44 226 32 196 36 156Z',CRM,GREY,(140,140,240,226),TOM,(-5,5),P('M120 122C160 116 176 150 150 172C124 178 104 150 120 122ZM214 180C240 164 270 180 262 208C240 222 206 208 214 180ZM52 200C70 190 90 206 80 222C64 230 48 216 52 200Z',INK))
    b+=P('M130 226c4 20 34 20 38 0Z',PINK)
    b+=C(84,98,82,TEAL2,80,op=.45)
    b+=P('M44 62C24 52 14 58 10 70C24 82 38 82 50 76ZM124 62C144 52 154 58 158 70C144 82 130 82 118 76Z',INK)+P('M58 46C50 36 52 24 60 20M110 46C118 36 116 24 108 20','none',MUS,9)
    b+=ink('M48 74C46 40 122 40 120 74C128 104 122 146 84 148S40 104 48 74Z',CRM,GREY,(84,70,120,140),None,inner=P('M86 40C120 36 132 70 118 92C96 96 80 68 86 40Z',INK))
    b+=P('M84 108C110 106 122 120 118 134C112 152 56 152 50 134C46 120 58 106 84 108Z',PINK)+C(72,126,5,INK,7)+C(98,126,5,INK,7)
    b+=eye(66,82,13,'open' if m=='idle' else 'joy')+eye(104,82,13,'open' if m=='idle' else 'joy')+(C(68,83,6,INK)+C(105,83,6,INK) if m=='idle' else '')
    b+=(P('M70 140Q84 148 100 140','none',INK,5) if m=='idle' else P('M66 138Q84 144 104 138Q100 162 84 162Q68 160 66 138Z',INK))
    b+=C(84,98,82,'none',80,CRM,7)+P('M18 88C24 58 40 40 60 32','none','#fff',10,.9)
    return b
save('cow-idle',310,280,cow('idle'));save('cow-joy',310,280,cow('joy'))
def worm(m):
    b='';
    d='M62 210C56 150 58 70 100 54C146 44 160 90 152 130C148 160 150 190 156 210Z'
    b+=ink(d,CORAL,'#a5361f',(100,70,160,200),MUS,(-5,4),''.join(P(f'M40 {y}Q104 {y+20} 170 {y}V{y+13}Q104 {y+33} 40 {y+13}Z',PINK) for y in(118,152,186)))
    b+=eye(86,84,15,m)+eye(122,84,15,m)
    if m=='open':b+=C(88,85,7,INK)+C(124,85,7,INK)
    b+=P('M90 108Q104 122 120 108','none',INK,6)+P('M66 60L104 8L132 52C112 42 86 46 66 60Z',TEAL2)+C(104,10,10,MUS)
    return P(ell(106,204,88,20),INK)+b+P('M14 206C40 228 172 228 198 206C200 240 12 240 14 206Z',CRM)
save('worm',212,236,worm('open'));save('crater',212,80,P(ell(106,38,90,24),INK)+P('M14 40C40 64 172 64 198 40C200 74 12 74 14 40Z',CRM)+C(80,36,6,CRM)+C(110,36,6,CRM))
save('sat',380,240,''.join(T(P('M0 0H120V84H0Z',DEEP)+P('M0 0H120V84H0Z','none',CRM,6)+P('M40 0V84M80 0V84M0 42H120','none',AQUA,4)+P('M8 8L34 8L8 34Z',AQUA),f'translate({x} 74)') for x in(8,252))+P('M128 116H252','none',CRM,10)
  +ink('M142 66H238V166H142Z',MUS,'#a5581d',(180,80,240,166),TOM,(-5,5))+eye(172,108,15)+eye(210,108,15)+P('M176 134Q191 148 206 134','none',INK,6)+P('M190 66V34','none',CRM,6)+P('M152 34Q190 4 228 34Q190 50 152 34Z',CRM)+P('M150 166L136 200M230 166L244 200','none',CRM,6)+C(134,204,8,TOM)+C(246,204,8,TOM))

# ------------------------------------------------------------------ poster stars
save('st1',200,200,P(star(100,100,96,4,.1),CRM)+T(P(star(100,100,56,4,.14),MUS),'rotate(45 100 100)')+C(100,100,13,TOM))
save('st2',200,200,''.join(P(f'M100 100L{100+math.cos(a)*76:.0f} {100+math.sin(a)*76:.0f}','none',CRM,5)+C(100+math.cos(a)*82,100+math.sin(a)*82,(9,6)[i%2],(TOM,MUS)[i%2]) for i,a in enumerate([k*math.pi/6+.1 for k in range(12)]))+C(100,100,17,MUS))
save('st3',160,160,P(star(80,80,74,8,.36),TOM)+C(80,80,24,CRM)+C(80,80,13,TEAL))
save('st4',120,120,P(star(60,60,56,4,.2),AQUA))
save('st5',160,160,P(star(80,80,76,12,.3,.1),MUS)+P(star(80,80,40,6,.4),CRM))
save('puff',160,160,P('M80 14C100 4 118 22 116 38C140 36 154 58 142 78C158 96 142 122 120 118C112 142 82 146 72 128C48 140 22 122 32 98C10 88 12 58 34 54C32 28 58 14 80 14Z',CRM),6)
save('boom',240,240,P(star(120,120,114,12,.62,.1),TOM)+P(star(120,120,88,12,.6,.3),MUS)+P(star(120,120,54,10,.6),CRM),5)
save('bear',300,240,P('M40 60L90 40L150 58L214 44L262 70M150 58L160 120L214 44M160 120L120 178L70 160L90 40M160 120L220 170L262 70M120 178L100 222M70 160L40 200M220 170L240 214','none',CRM,4,.6)+''.join(C(x,y,7,MUS) for x,y in((40,60),(90,40),(150,58),(214,44),(262,70),(160,120),(120,178),(70,160),(220,170),(100,222),(40,200),(240,214))))

# ------------------------------------------------------------------ tool icons 100 x 100
ic=lambda nm,b:save('i-'+nm,100,100,b,1.6)
ic('aim',C(50,50,42,TOM)+C(50,50,29,CRM)+C(50,50,17,TOM)+C(50,50,6,CRM)+P('M52 48L86 14M76 10l0 14l14 0','none',INK,7))
ic('system',P(ell(50,50,45,19),'none',TEAL,5,ex='transform="rotate(-20 50 50)"')+C(50,50,20,MUS)+P(star(50,50,31,10,.7),TOM,op=.9)+C(50,50,17,MUS)+C(90,34,9,TOM)+C(12,62,7,TEAL2))
ic('hole',T(''.join(swirl(i*math.pi/2,(TOM,MUS)[i%2],24,70,190,3) for i in range(4)),'scale(.25)')+C(50,50,21,INK))
ic('order',C(18,50,10,GREY)+C(43,50,14,MUS)+C(78,50,19,TEAL2)+P('M12 82H86M74 72l13 10l-13 10','none',TOM,7))
ic('fast',P('M56 20C80 22 92 38 90 58C82 78 60 80 46 70C34 58 38 26 56 20Z',TOM)+P('M8 30H38M4 50H32M10 70H42','none',MUS,8)+P('M58 32q14 0 20 12','none',CRM,6))
ic('names',P('M8 50L32 22H92V78H32Z',MUS)+C(32,50,7,INK)+P('M48 42H82M48 58H72','none',INK,6))
ic('paths',P('M10 74C24 12 78 12 90 60','none',TEAL2,8,ex='stroke-dasharray="1 15"')+C(88,66,13,TOM)+C(84,62,4,CRM))
ic('see',C(30,60,20,TEAL2)+P('M44 50L82 16M62 14L84 14L84 36','none',TOM,10)+P('M44 74H86M74 64L88 74L74 86','none',BLUE,9))
ic('race',P('M18 94V10','none',INK,8)+P('M22 12H92L80 34L92 56H22Z',CRM)+P('M22 12h17v15h-17ZM56 12h17v15h-17ZM39 27h17v14h-17ZM73 27h9l-2 7l5 7h-12ZM22 41h17v15h-17ZM56 41h17v15h-17Z',TOM))
ic('size',C(32,56,28,CORAL)+P('M6 48Q32 58 60 48V60Q32 70 5 60Z',CRM)+C(80,72,13,TEAL2)+P('M10 92H92','none',INK,6))
ic('clear',P('M88 8L52 46','none',BROWN,10)+P('M34 34L66 66C56 86 36 94 10 90C20 76 24 54 34 34Z',MUS)+P('M36 36L64 64','none',TOM,9)+P('M20 84L40 62M34 88L50 68','none',BROWN,4))
ic('tie',C(28,44,19,CORAL)+C(74,44,19,CORAL)+P('M18 84H84M18 70H84','none',INK,8))
ic('go',P('M24 12C24 6 30 4 36 8L86 44C92 48 92 54 86 58L36 92C30 96 24 94 24 88Z',INK))
ic('again',P('M76 28A34 34 0 1 0 84 56','none',INK,11)+P('M84 8V36H56Z',INK))
ic('x',P('M20 20L80 80M80 20L20 80','none',INK,15))

# ------------------------------------------------------------------ the big moon (bottom corner), sky grain
def bigmoon():
    d='M0 420C10 190 220 40 520 40S1030 190 1040 420Z'
    inner=''
    for x,y,rx,ry in((150,300,70,30),(330,170,48,18),(600,250,110,40),(820,170,54,20),(900,330,80,32),(420,360,80,28)):
        inner+=C(x,y,rx,'#c9b98f',ry)+P(ell(x+6,y+7,rx*.84,ry*.72),'#e0d1a6')+stip(ell(x,y,rx,ry),'#8c7a55',x-rx*.2,y,x-rx,y-ry,.8)
    return P(d,TOM,ex='transform="translate(-10 0)"')+P('M22 420C36 210 240 62 520 54S1010 200 1028 420Z',MUS,ex='transform="translate(-14 -14)"')+P(d,CRM)+clip(d,inner+stip(d,'#b7a274',520,120,1000,420,.95)+stip(d,'#b7a274',400,300,120,430,.6))
save('bg-moon',1040,420,bigmoon(),5)
f=D/'bg-moon.svg';f.write_text(f.read_text().replace('width="1040" height="420" viewBox','width="820" height="331" viewBox',1))
(D/'bg-grain.svg').write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><defs><filter id="a" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="3" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .97 0 0 0 0 .92 0 0 0 0 .8 5 0 0 0 -3.15"/></filter><filter id="b" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="8" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .02 0 0 0 0 .08 0 0 0 0 .1 0 5 0 0 -3"/></filter></defs><rect width="200" height="200" filter="url(#a)" opacity=".13"/><rect width="200" height="200" filter="url(#b)" opacity=".3"/></svg>''')

# ------------------------------------------------------------------ the home tile, put together from the pictures above
import re
def inc(name,x,y,w,rot=0,dye=None,flip=False,al=1,face=None):
    t=(D/f'{name}.svg').read_text();k=uid();vb=[float(v) for v in re.search(r'viewBox="([^"]+)"',t).group(1).split()];body=t[t.index('>')+1:t.rindex('</svg>')]
    body=re.sub(r'id="([^"]+)"',rf'id="{k}\1"',body);body=re.sub(r'url\(#([^)]+)\)',rf'url(#{k}\1)',body);s=w/vb[2]
    f=f'<defs><filter id="{k}dy" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feFlood flood-color="{dye}" result="c"/><feBlend in="c" in2="SourceGraphic" mode="multiply" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in"/></filter></defs>' if dye else ''
    return f'{f}<g opacity="{al}" transform="translate({x} {y}) rotate({rot}) scale({-s if flip else s} {s}) translate({-vb[2]/2} {-vb[3]/2})"><g'+(f' filter="url(#{k}dy)"' if dye else '')+f'>{body}</g></g>'

b='<rect width="640" height="480" fill="#0f3b49"/>'+C(430,190,330,'#134754')+C(430,190,225,'#185561')+C(430,190,128,'#1f6670')
b+=''.join(P(f'M-20 {470+o}Q190 {330+o} 300 -20','none',c,w) for c,o,w in((TOM,0,16),(MUS,24,16),(CRM,44,7)))+C(430,190,225,'#185561')+C(430,190,128,'#1f6670')
b+=''.join(P(ell(430,190,r),'none',CRM,2.5,.4,ex=e) for r,e in((128,''),(176,'stroke-dasharray="9 9"'),(225,'')))
b+=inc('rays',430,190,330,al=.7)+inc('sun',430,190,150)+inc('f-open',430,182,76)+C(418,184,8,INK)+C(449,184,8,INK)+inc('m-smile',430,212,42)
b+=inc('bg-moon',520,470,560)+inc('dome',560,376,120)+inc('rocket',474,376,70,-6)+inc('st1',60,64,96)+inc('st5',318,42,60)+inc('st3',600,250,58)+inc('st2',300,330,64)
b+=inc('ring-b',300,150,175,-17)+inc('saturn',300,150,118)+inc('f-joy',300,140,60)+inc('m-grin',300,163,30)+inc('ring-f',300,150,175,-17)
b+=inc('earth',560,130,96)+inc('f-open',560,124,46)+C(553,126,5,INK)+C(572,126,5,INK)+inc('m-smile',560,144,26)+inc('ufo1-joy',300,410,150,-8)+inc('dog-joy',140,262,270,-8)+inc('flame',156,452,58,-8)
(D/'tile.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="640" height="480" viewBox="0 0 640 480">{b}{inc("bg-grain",100,100,200)}{inc("bg-grain",300,100,200)}{inc("bg-grain",500,100,200)}{inc("bg-grain",100,300,200)}{inc("bg-grain",300,300,200)}{inc("bg-grain",500,300,200)}</svg>')
PAPER='#c93a22'
for k,b in dict(back=P('M58 22L26 50L58 78M28 50H78','none',CRM,13),snd=P('M18 38H34L56 20V80L34 62H18Z',CRM)+P('M68 36Q80 50 68 64M78 24Q98 50 78 76','none',MUS,8),mut=P('M18 38H34L56 20V80L34 62H18Z',CRM)+P('M68 38L90 62M90 38L68 62','none',TOM,9),mus=P('M38 72V22L78 14V62','none',CRM,9)+C(28,74,14,CRM,11)+C(68,64,14,CRM,11)+P('M38 30L78 22','none',MUS,9)).items():
    (D/f'bg-{k}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 100 100">{b}</svg>')
print(len(list(D.glob('*.svg'))),'pictures')
