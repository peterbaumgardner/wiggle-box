#!/usr/bin/env python3
"""Draws every picture of Laser Lab: a glow cave, painted light in the dark, no outlines, rim light from both sides and bloom.
Things named in TINT are painted in greys: the game dyes them with the colour of the light that hits them.
python3 art-src/laser/make.py"""
import math, random
from pathlib import Path
D=Path(__file__).parent
CY,MG,LM,VI,DK,GD='#4ff0ff','#ff5fd2','#c8ff4a','#8b5cff','#120a24','#ffc75a'
n=0
def uid():
    global n;n+=1;return f'p{n}'
BL={k:f'<filter id="b{k}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="{k}"/></filter>' for k in(2,4,7,12,20,34,60)}
def save(name,w,h,body,rough=5,brush=.2,size=None):
    f=''.join(v for k,v in BL.items() if f'url(#b{k})' in body)
    W2,H2=size or(w,h)
    (D/f'{name}.svg').write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W2}" height="{H2}" viewBox="0 0 {w} {h}"><defs>{f}<filter id="pt" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="3" seed="{len(name)*3+2}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="{rough}" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".014 .03" numOctaves="4" seed="5" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 .06 0 0 0 0 .02 0 0 0 0 .16 0 0 0 {brush*5} {-brush*2.35}" result="bb"/><feComposite in="bb" in2="d" operator="in" result="bc"/>
<feColorMatrix in="b" type="matrix" values="0 0 0 0 1 0 0 0 0 .95 0 0 0 0 1 {brush*3} 0 0 0 {-brush*1.5}" result="wb"/><feComposite in="wb" in2="d" operator="in" result="wc"/><feMerge><feMergeNode in="d"/><feMergeNode in="bc"/><feMergeNode in="wc"/></feMerge></filter></defs><g filter="url(#pt)">{body}</g></svg>''')
def P(d,f='none',st=None,sw=5,op=1,bl=0,ex=''):
    return f'<path d="{d}" fill="{f}"'+(f' stroke="{st}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"' if st else '')+(f' opacity="{op}"' if op!=1 else '')+(f' filter="url(#b{bl})"' if bl else '')+f' {ex}/>'
def el(x,y,rx,ry=None):
    ry=ry or rx;return f'M{x-rx:.1f} {y:.1f}A{rx} {ry} 0 1 1 {x+rx:.1f} {y:.1f}A{rx} {ry} 0 1 1 {x-rx:.1f} {y:.1f}Z'
def E(x,y,rx,ry=None,f='#fff',op=1,bl=0):return P(el(x,y,rx,ry),f,None,0,op,bl)
def T(s,tr):return f'<g transform="{tr}">{s}</g>'
def rad(stops,cx=.4,cy=.35,r=.75):
    i=uid();return f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o,c,a in[(s+(1,))[:3] for s in stops])+'</radialGradient>',f'url(#{i})'
def lin(stops,x1=0,y1=0,x2=0,y2=1):
    i=uid();return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o,c,a in[(s+(1,))[:3] for s in stops])+'</linearGradient>',f'url(#{i})'
def G(d,stops,kind='r',op=1,bl=0,**k):
    df,f=(rad if kind=='r' else lin)(stops,**k);return f'<defs>{df}</defs>'+P(d,f,None,0,op,bl)
def clip(d,s,tr=''):
    i=uid();return f'<g transform="{tr}"><defs><clipPath id="{i}"><path d="{d}"/></clipPath></defs><g clip-path="url(#{i})">{s}</g></g>'
def form(d,hi,mid,lo,l=CY,r=MG,ins='',w=16,lop=.9,rop=.8,cx=.38,cy=.28,dx=7,sh=True):
    """a painted volume: soft light inside, a cold rim from the left, a warm rim from the right, darker belly"""
    return G(d,[(0,hi),(.5,mid),(1,lo)],cx=cx,cy=cy,r=.8)+clip(d,ins+(P(d,'none',DK,w*2.2,.5,12,ex=f'transform="translate(0 {-dx*1.4})"') if sh else '')
      +(P(d,'none',l,w,lop,7,ex=f'transform="translate({dx*.6} {dx*.5})"') if l else '')+(P(d,'none',r,w,rop,7,ex=f'transform="translate({-dx*.6} {-dx*.2})"') if r else '')+(P(d,'none','#fff',w*.22,.75,2,ex=f'transform="translate({dx*.35} {dx*.45})"') if l else ''))
def rr(x,y,w,h,r):return f'M{x+r} {y}H{x+w-r}Q{x+w} {y} {x+w} {y+r}V{y+h-r}Q{x+w} {y+h} {x+w-r} {y+h}H{x+r}Q{x} {y+h} {x} {y+h-r}V{y+r}Q{x} {y} {x+r} {y}Z'
def poly(p):return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in p)+'Z'
def eye(x,y,r,m='open'):
    if m=='open':return E(x,y,r*1.12,r*1.18,DK,.55,2)+E(x,y,r,r*1.06,'#f6f3ff')
    if m=='shut':return P(f'M{x-r} {y}Q{x} {y+r} {x+r} {y}','none',DK,r*.38)
    return P(f'M{x-r} {y+r*.4}Q{x} {y-r} {x+r} {y+r*.4}','none',DK,r*.42)
bloom=lambda d,c,op=.8,b=20:P(d,c,None,0,op,b)

# ------------------------------------------------------------------ TINT: crystal kids (greys), 4 shapes x dark/lit, 260 x 300
def crys(k,on):
    shapes=[
     [([(130,18),(186,78),(180,232),(130,252),(80,232),(74,78)],[(130,18),(130,96),(130,252)]),([(48,120),(76,150),(84,238),(50,240),(28,214),(24,150)],None),([(212,104),(238,142),(230,226),(196,242),(178,206),(184,140)],None)],
     [([(130,22),(206,96),(196,196),(130,254),(64,196),(54,96)],[(130,22),(112,104),(130,254)])],
     [([(96,34),(150,86),(150,240),(92,254),(48,214),(46,92)],[(96,34),(92,104),(92,254)]),([(176,74),(220,120),(214,230),(168,250),(140,224),(138,124)],None)],
     [([(130,40),(172,22),(222,76),(214,158),(130,254),(46,158),(38,76),(88,22)],[(130,40),(130,110),(130,254)])]][k]
    b=E(130,262,96,18,DK,.55,7)
    if on:b=b
    for pts,ridge in shapes[::-1]:
        d=poly(pts);cx=sum(p[0] for p in pts)/len(pts)
        hi,mi,lo=('#ffffff','#dcdcdc','#8f8f8f') if on else('#b9b9b9','#777777','#3a3a3a')
        right=poly([p for p in pts if p[0]>=cx-2]+[(cx,pts[0][1]+70)])
        b+=G(d,[(0,hi),(.55,mi),(1,lo)],cx=.35,cy=.25,r=.95)+clip(d,P(right,'#3c3c3c' if on else '#1c1c1c',op=.34)
          +P(poly([pts[0],pts[1],(cx+4,pts[1][1]+22),pts[-1]]),'#fff',op=.6 if on else .3)+P(d,'none','#fff',12,.9 if on else .45,4)
          +(E(cx,190,54,60,'#fff',.75,20) if on else E(cx,250,70,50,'#000',.35,12))+P(f'M{pts[0][0]-20} {pts[0][1]+66}L{pts[0][0]-26} {pts[0][1]+120}','none','#fff',8,.7))
    return b
for k in range(4):
    save(f'c{k}-off',260,290,crys(k,0),4,.12);save(f'c{k}-on',260,290,crys(k,1),4,.08)
# faces for crystals and mushrooms, 160 x 110
save('f-sleep',160,110,eye(46,46,17,'shut')+eye(114,46,17,'shut')+P('M70 78Q80 72 90 78','none',DK,6),1,0)
save('f-wake',160,110,eye(46,40,22)+eye(114,40,22)+P('M54 74Q80 104 106 74','none',DK,8)+E(20,70,13,8,'#ff5f9d',.6)+E(140,70,13,8,'#ff5f9d',.6),1,0)
save('f-sing',160,110,eye(46,36,22,'joy')+eye(114,36,22,'joy')+E(80,80,20,24,DK)+E(80,92,12,9,'#ff5f7d')+E(18,66,13,8,'#ff5f9d',.6)+E(142,66,13,8,'#ff5f9d',.6),1,0)
save('pupil',44,44,E(22,22,19,20,DK)+E(15,14,6,6,'#fff'),1,0)

# ------------------------------------------------------------------ the pieces, drawn for a cell of 200
FUR=('#a77fb8','#5d3f7c','#24153f')
def mole(m):
    b=E(130,236,96,16,DK,.6,7)
    body='M40 236C24 150 44 52 130 46C216 52 236 150 220 236Z'
    b+=form(body,*FUR)+E(130,214,56,46,'#d6b4d9',.55,12)
    fur=''.join(P(f'M{x} {y}q3 10 -2 20','none','#e6c8f0',4,.35) for x,y in((70,96),(90,76),(176,80),(196,110),(62,140),(202,150),(108,64),(152,62)))
    b+=fur+E(66,66,20,20,'#5d3f7c')+E(194,66,20,20,'#5d3f7c')+E(66,68,11,11,'#ff9fc4',.8)+E(194,68,11,11,'#ff9fc4',.8)
    b+=G('M130 104C170 104 186 134 172 158C158 178 102 178 88 158C74 134 90 104 130 104Z',[(0,'#ffe0ea'),(1,'#c98ab0')])+G(el(130,120,21,16),[(0,'#ff9fc4'),(1,'#d8447f')])+E(123,114,7,4,'#fff',.8)
    b+=P('M130 138V148Q116 164 102 152M130 148Q144 164 158 152','none',DK,6)+P('M86 138L48 130M86 148L50 152M174 138L212 130M174 148L210 152','none','#e6c8f0',3,.6)
    if m=='cool':b+=P('M58 76C84 66 108 68 122 80H138C152 68 178 66 202 76C204 108 188 122 166 120C148 118 140 104 136 94H124C120 104 112 118 94 120C72 122 56 108 58 76Z',DK)+P('M72 82L96 80L78 108ZM150 82L176 80L156 108Z',CY,op=.75)+P('M72 90Q88 100 104 88','none','#fff',4,.5)
    else:b+=eye(98,86,17,m)+eye(162,86,17,m)
    return b
for m in('open','shut','cool'):save('mole-'+m,260,256,mole(m))
def paws(c1,c2):
    return ''.join(T(G('M-24 -10C-24 -30 24 -30 24 -10C26 14 14 24 0 24S-26 14 -24 -10Z',[(0,c1),(1,c2)])+P('M-10 -26V-12M2 -28V-14M13 -25V-12','none','#fff',5,.75),f'translate({x} 36)') for x in(32,108))
save('paws',140,72,paws('#ffd0e2','#b0628f'));save('claws',140,72,paws('#c8ff9a','#3f8a5c'))
def beetle(m):
    b=E(130,236,98,16,DK,.6,7)+P('M44 120L10 96M36 160L4 160M44 200L14 220M216 120L250 96M224 160L256 160M216 200L246 220','none','#1f3a4c',13)
    body='M30 170C24 90 66 54 130 54S236 90 230 170C226 226 184 244 130 244S34 226 30 170Z'
    b+=form(body,'#8affd4','#1f9a86','#0c2f46',CY,LM,ins=P('M130 100V250','none','#07202f',7)+E(76,140,17,20,'#c8ff4a',.75)+E(186,140,17,20,'#c8ff4a',.75)+E(88,196,12,14,'#c8ff4a',.75)+E(172,196,12,14,'#c8ff4a',.75))
    b+=P('M130 62C130 30 112 20 104 4M130 62C130 30 148 20 158 4','none','#1f9a86',9)+E(103,6,9,9,LM)+E(158,6,9,9,LM)
    b+=form('M66 98C66 60 98 48 130 48S194 60 194 98C194 126 162 134 130 134S66 126 66 98Z','#4a7ba8','#223a68','#0f1738',CY,MG,w=10)
    if m=='cool':b+=P('M66 78C90 70 110 72 122 82H138C150 72 170 70 194 78C196 106 182 116 164 114C148 112 142 102 136 94H124C120 102 112 112 96 114C78 116 64 106 66 78Z',DK)+P('M80 84L100 82L84 106ZM150 84L172 82L154 106Z',MG,op=.8)
    else:b+=eye(100,88,17,m)+eye(160,88,17,m)
    return b+P('M114 118Q130 130 146 118','none','#c8ffe8',6)
for m in('open','shut','cool'):save('beetle-'+m,260,256,beetle(m))
def plate(split):
    if split:
        return bloom(rr(24,26,392,40,20),CY,.5,7)+G(rr(20,24,400,44,22),[(0,'#eafcff',.95),(.5,'#6fe4ff',.55),(1,'#2a8fd0',.75)],'l')+P('M40 34H398','none','#fff',6,.9)+''.join(E(x,46,6,6,'#fff',.85) for x in range(60,400,40))+''.join(form(el(x,46,20,30),'#d8ffb0','#5fae5a','#1b4a3c',w=6) for x in(24,416))
    return form(rr(12,14,416,64,30),'#ffe9a8','#c98a35','#5b2f3a',CY,MG,w=8)+G(rr(32,24,376,44,18),[(0,'#ffffff'),(.35,'#d6ecff'),(.6,'#7f9fe0'),(1,'#e8f4ff')],'l')+P('M70 34L56 60M96 34L74 66M300 30L276 66M330 30L306 66','none','#fff',9,.85)+''.join(form(el(x,46,24,34),'#fff0b8','#d8963a','#6a3340',w=7) for x in(24,416))+E(24,40,9,9,MG,.9)+E(416,40,9,9,CY,.9)
save('mirror',440,92,plate(0),3,.1);save('split',440,92,plate(1),3,.06)
# the ice block with a fish asleep inside, its face at .42 of a cell: 260 px = .84 cell
sq=rr(20,20,260,260,26)
save('glass',300,300,bloom(sq,'#59c8ff',.35,7)+G(sq,[(0,'#dff8ff',.62),(.5,'#7fd4ff',.34),(1,'#4a7fe0',.6)],'l',x1=0,y1=0,x2=1,y2=1)
  +clip(sq,P(sq,'none','#eaffff',22,.9,4)+P('M20 92L108 20H156L20 146ZM20 176L190 20H212L20 200Z','#fff',op=.32)+E(80,222,7,7,'#fff',.7)+E(226,84,9,9,'#fff',.6)+E(206,60,5,5,'#fff',.7)+P('M250 150L280 130M236 262L250 226L280 214','none','#fff',4,.6))
  +form('M96 160C112 124 170 118 194 150L226 128C222 150 222 170 230 192L194 172C170 204 112 196 96 160Z','#ffd08a','#ff7f6a','#8a2f6e',CY,MG,w=8)+P('M146 140q12 20 0 44','none','#ffe0b0',5,.8)+eye(122,154,10,'shut'),2,.04)
tri=[(170+math.cos(math.radians(a))*150,170+math.sin(math.radians(a))*150) for a in(-90,30,150)]
RB=['#ff4b4b','#ff9a3a','#ffe94a','#4bf07a','#49bcff','#5a6bff','#c05cff']
td=poly(tri)
save('prism',340,340,bloom(td,'#b9a8ff',.45,12)+G(td,[(0,'#ffffff',.85),(.45,'#bfe2ff',.45),(1,'#8a7dff',.7)],'l',x1=0,y1=0,x2=1,y2=1)
  +clip(td,P(poly([tri[0],tri[1],(170,190)]),'#fff',op=.26)+P(poly([tri[1],tri[2],(170,190)]),'#3a2a8a',op=.34)+''.join(P(f'M{tri[1][0]-40+i*3} {tri[1][1]+14}L{170+i*7} {60+i*4}','none',c,8,.5,2) for i,c in enumerate(RB))+P(td,'none','#fff',16,.95,2)+P(f'M{170} {20}L{170} {190}L{40} {245}M170 190L300 245','none','#fff',4,.7))+E(170,34,11,11,'#fff',.9,4),1.5,.03)
def lamp():
    b=bloom(rr(40,60,330,140,60),'#ffb14a',.28,20)
    b+=form('M70 196L54 238H128L140 196ZM230 196L238 238H306L286 196Z','#b07a4a','#6b3a4c','#2a1536',w=7)
    b+=form('M40 130C40 72 80 56 130 56H300L340 84V176L300 204H130C80 204 40 188 40 130Z','#ffdf9a','#c4803a','#4f2440',CY,MG,ins=P('M150 50V210M300 50V210','none','#ffe9b8',10,.75)+P('M56 178Q160 202 330 180','none','#3a1838',14,.5,4))
    b+=G(el(222,128,58,58),[(0,'#fff8c8'),(.5,'#ffd24a'),(1,'#7a4420')])+P(el(222,128,58,58),'none','#ffe9b8',9)
    # the firefly who makes the light
    b+=E(222,150,26,26,'#fffbe0',.95,4)+form('M222 88C240 88 246 104 244 118C242 136 202 136 200 118C198 104 204 88 222 88Z','#7a5cc0','#3a2670','#1a1038',w=5)+eye(212,110,8,'joy')+eye(232,110,8,'joy')+P('M200 124C176 108 170 134 194 140ZM244 124C268 108 274 134 250 140Z','#fff',op=.8)+P('M214 90L206 76M230 90L238 76','none',DK,4)
    b+=form('M336 70L372 84V176L336 190Z','#d8c0ff','#7a56c8','#2f1c66',w=7)+G(el(372,130,19,42),[(0,'#ffffff'),(.6,'#ffe0f4'),(1,'#ff7ac8')])
    return b
save('lamp',400,260,lamp())
def rock(k):
    d=['M22 214C6 160 30 92 74 62C112 34 176 30 206 70C240 108 252 170 234 214C190 236 66 236 22 214Z','M26 216C10 178 18 120 52 96C60 54 116 36 152 52C196 48 240 100 236 150C250 176 246 206 230 218C176 236 80 234 26 216Z','M20 214C14 150 48 130 62 84C84 34 150 28 172 64C214 72 226 120 236 160C246 190 240 208 226 218C170 236 70 236 20 214Z'][k%3]
    b=E(130,224,118,20,DK,.6,7)+form(d,'#8d78c8','#4a3a86','#1d1340',CY,MG,ins=P('M84 60L70 120L104 160L90 236M170 62L186 120L160 156L176 230M20 150L70 120M236 150L186 120','none','#1d1340',7,.6)+P('M92 66L80 118M178 70L192 116','none','#b9a8f0',4,.6))
    b+=G(['M40 96C56 52 110 34 156 38C190 40 214 66 220 90C200 82 190 100 172 86C160 104 140 80 124 92C108 104 96 84 84 98C70 108 56 88 40 96Z','M44 104C54 60 110 40 152 50C186 48 214 78 224 104C206 96 196 114 178 100C160 114 146 92 128 104C106 116 96 96 80 108C66 114 56 100 44 104Z','M58 92C70 44 140 30 168 62C190 66 208 86 214 108C198 98 188 114 172 100C158 112 146 90 128 100C110 112 98 90 84 102C74 108 66 98 58 92Z'][k%3],[(0,'#b8ff9a'),(.6,'#3fae7a'),(1,'#145a5c')],'l')
    if k==0:b+=T(P('M0 0V-26','none','#d8c8ff',9)+G('M-24 -22C-20 -52 20 -52 24 -22Z',[(0,'#ffb8f0'),(1,'#c23fae')]),'translate(192 66)')+T(P('M0 0V-16','none','#d8c8ff',7)+G('M-16 -14C-14 -36 14 -36 16 -14Z',[(0,'#ffb8f0'),(1,'#c23fae')]),'translate(224 92)')
    return b
for k in range(3):save(f'rock{k}',260,250,rock(k))
# ------------------------------------------------------------------ TINT toys: a mushroom, an egg, the hatchling
def shroom(on):
    hi,mi,lo=('#ffffff','#cfcfcf','#7d7d7d') if on else('#a8a8a8','#666666','#2e2e2e')
    b=E(130,250,80,14,DK,.55,7)+''
    st='M92 130C100 180 92 220 78 246C110 258 152 258 182 246C166 220 160 180 170 130Z'
    b+=G(st,[(0,'#ffffff' if on else '#9a9a9a'),(1,mi)],'l')+clip(st,P(st,'none','#fff',10,.7,4)+E(130,136,60,26,'#000',.35,7))
    cap='M12 128C10 60 66 18 130 18S250 60 248 128C236 150 24 150 12 128Z'
    b+=G(cap,[(0,hi),(.55,mi),(1,lo)],cx=.38,cy=.25,r=.85)+clip(cap,E(74,82,24,20,'#fff',.75 if on else .4)+E(148,54,20,14,'#fff',.75 if on else .4)+E(202,96,24,20,'#fff',.75 if on else .4)+E(130,108,15,11,'#fff',.7 if on else .35)+P(cap,'none','#fff',12,.7,4)+P('M12 128C60 150 200 150 248 128','none','#fff' if on else '#888',10,.6,4))
    return b
save('sh-off',260,266,shroom(0),4,.12);save('sh-on',260,266,shroom(1),4,.08)
def bigsh(k,on):
    hi,mi,lo=('#ffffff','#c9c9c9','#707070') if on else('#9c9c9c','#5a5a5a','#262626')
    def one(x,y,s,capd,st,seed):
        r=random.Random(seed);sp=''.join(E(r.uniform(-90,90),r.uniform(-110,-30),r.uniform(8,22),r.uniform(7,16),'#fff',.7 if on else .35) for _ in range(7))
        gills=''.join(P(f'M{i*15} -14L{i*8} 12','none','#fff',4,.6 if on else .25) for i in range(-7,8))
        return T(''+G(st,[(0,'#f4f4f4' if on else '#8a8a8a'),(1,lo)],'l')+clip(st,P(st,'none','#fff',12,.6,4))+P('M-108 -12C-60 18 60 18 108 -12Z','#444' if on else '#1a1a1a')+gills+G(capd,[(0,hi),(.55,mi),(1,lo)],cx=.35,cy=.22,r=.9)+clip(capd,sp+P(capd,'none','#fff',13,.75,4)),f'translate({x} {y}) scale({s})')
    A='M-122 -10C-124 -84 -60 -128 0 -128S124 -84 122 -10C70 -34 -70 -34 -122 -10Z';B='M-96 0C-84 -70 -46 -170 6 -196C30 -150 84 -70 96 0C50 -20 -50 -20 -96 0Z';C='M-140 -30C-120 -80 -50 -92 0 -92S120 -80 140 -30C100 -8 60 -36 0 -30S-100 -8 -140 -30Z'
    s1='M-26 -14C-20 60 -34 130 -46 210H46C30 130 22 60 28 -14Z'
    if k==0:return one(96,250,.55,B,s1,3)+one(300,290,.5,C,s1,5)+one(196,172,1.05,A,s1,7),400,400
    if k==1:return one(230,268,.6,A,s1,4)+one(128,226,.88,B,s1,9),320,410
    return one(80,270,.5,A,s1,2)+one(196,190,1,C,s1,8)+one(330,280,.46,B,s1,6),400,400
for k in range(3):
    for on in(0,1):
        b,w,h=bigsh(k,on);save(f'big{k}-'+('on' if on else 'off'),w,h,b,6,.12)
def clus(on):
    hi,mi,lo=('#ffffff','#d0d0d0','#777777') if on else('#a8a8a8','#626262','#2a2a2a');b=''
    for x,y,w,h,r in((70,290,46,150,-26),(276,290,48,170,24),(120,290,52,220,-9),(226,290,56,230,11),(172,296,64,270,1)):
        d=poly([(0,-h),(w/2,-h+w*.8),(w*.42,0),(-w*.42,0),(-w/2,-h+w*.8)])
        b+=T(G(d,[(0,hi),(.6,mi),(1,lo)],'l')+clip(d,P(poly([(0,-h),(w/2,-h+w*.8),(w*.42,0),(4,0)]),'#222',op=.36)+P(f'M-{w*.26} {-h+w}V-30','none','#fff',6,.7)+P(d,'none','#fff',8,.7,2)),f'translate({x} {y}) rotate({r})')
    return b+E(172,296,150,18,'#111',.6,7)
save('clus-off',344,316,clus(0),4,.12);save('clus-on',344,316,clus(1),4,.08)
egg='M130 22C186 22 226 110 226 162C226 220 184 248 130 248S34 220 34 162C34 110 74 22 130 22Z'
def eggs(cr):
    b=E(130,246,92,16,DK,.6,7)+G(egg,[(0,'#ffffff'),(.55,'#b4b4b4'),(1,'#5a5a5a')])+clip(egg,E(82,110,20,24,'#7d7d7d',.75)+E(168,84,15,18,'#7d7d7d',.75)+E(190,160,22,26,'#7d7d7d',.75)+E(104,196,24,20,'#7d7d7d',.75)+E(62,164,10,13,'#7d7d7d',.75)+P(egg,'none','#fff',14,.8,4))
    if cr:b+=P('M36 140L66 122L88 148L116 118L140 146L164 116L190 142L224 126','none','#2a2a2a',9)+P('M116 118L108 84M164 116L176 90','none','#2a2a2a',6)
    return b
save('egg',260,266,eggs(0),3,.1);save('egg-crack',260,266,eggs(1),3,.1)
def baby(m):
    b=E(140,250,86,14,DK,.55,7)+''
    b+=''.join(T(P('M0 0C16 -22 44 -26 62 -14C46 -8 44 4 60 14C40 18 14 16 0 0Z','#8f8f8f')+P('M6 0L48 -8M6 2L44 8','none','#fff',4,.7),f'translate({x} {y}) rotate({r}) scale({s} 1)') for x,y,r,s in((206,92,-26,1),(214,122,6,1),(74,92,26,-1),(66,122,-6,-1)))
    b+=G('M200 216C246 222 262 190 250 160C276 184 274 244 214 244Z',[(0,'#fff'),(1,'#8f8f8f')])
    bd='M86 170C70 210 84 248 110 250H176C200 248 212 210 196 170Z';b+=G(bd,[(0,'#f4f4f4'),(1,'#8a8a8a')],'l')+E(141,222,34,28,'#fff',.7,4)
    h='M140 48C196 48 226 82 222 118C218 158 186 176 140 176S62 158 58 118C54 82 84 48 140 48Z';b+=G(h,[(0,'#ffffff'),(.6,'#d4d4d4'),(1,'#8c8c8c')])+clip(h,P(h,'none','#fff',12,.8,4))
    b+=(eye(102,108,18)+eye(180,108,18) if m=='idle' else eye(102,108,18,'joy')+eye(180,108,18,'joy'))+(P('M112 138Q140 158 168 138','none',DK,7) if m=='idle' else P('M112 134Q140 144 168 134Q164 166 140 166Q116 166 112 134Z',DK)+E(140,158,13,7,'#ff5f7d'))
    return b+E(78,134,12,8,'#ff5f9d',.6)+E(204,134,12,8,'#ff5f9d',.6)+G('M96 246c-6-16 24-16 22 2ZM162 248c-2-18 28-18 22-2Z',[(0,'#fff'),(1,'#aaa')])
save('baby',280,266,baby('idle'),3,.06);save('baby-joy',280,266,baby('joy'),3,.06)
def disco():
    b=P('M130 0V44','none','#cbb8ff',7)+form('M104 36H156V54H104Z','#ffe9a8','#c98a35','#5b2f3a',w=4)+E(130,150,118,118,'#b9a8ff',.28,20)
    ball=el(130,150,100);b+=G(ball,[(0,'#ffffff'),(.4,'#a99cf0'),(1,'#22164f')]);t=''
    r=random.Random(4);cols=['#fff','#ffd0f2','#bff6ff','#8f7be8','#5a45b8','#e8ffb0','#c9b8ff']
    for j in range(-5,6):
        y=j*18;R=math.sqrt(max(0,104**2-y*y))
        for i in range(-6,6):
            x0=R*math.sin(i*.26);x1=R*math.sin((i+1)*.26)
            if x1-x0>4:t+=P(f'M{130+x0+1.6:.0f} {150+y-7.5}H{130+x1-1.6:.0f}V{150+y+7.5}H{130+x0+1.6:.0f}Z',r.choice(cols),op=round(r.uniform(.25,.95),2))
    return b+clip(ball,t+P(ball,'none',DK,40,.5,12,ex='transform="translate(-14 -14)"')+P(ball,'none',MG,12,.7,4)+E(92,108,26,20,'#fff',.7,7))
save('disco',260,266,disco(),1.5,.03)

# ------------------------------------------------------------------ who lives here
BF=('#9a6fd0','#4f3290','#1c1044')
def shades(x,y,s=1):return T(P('M-78 -20C-50 -32 -22 -28 -8 -16H8C22 -28 50 -32 78 -20C82 18 64 34 40 32C20 30 10 12 6 0H-6C-10 12 -20 30 -40 32C-64 34 -82 18 -78 -20Z',DK)+P('M-64 -14L-36 -16L-58 16ZM18 -14L46 -16L24 16Z',LM,op=.8)+P('M-78 -16L-92 -24M78 -16L92 -24','none',DK,8),f'translate({x} {y}) scale({s})')
def bathead(cx,cy,m,up=False):
    ear=lambda s:T(form('M0 0C-14 -50 -46 -96 -72 -104C-86 -66 -78 -20 -50 18Z',*BF,w=8)+P('M-16 -6C-28 -42 -48 -72 -64 -82C-68 -52 -62 -22 -44 4Z','#ff8fd0',op=.6),f'translate({cx+s*28} {cy-44}) scale({-1 if s>0 else 1} 1)')
    b=ear(-1)+ear(1)+form(f'M{cx} {cy-72}C{cx+64} {cy-74} {cx+88} {cy-26} {cx+82} {cy+16}C{cx+74} {cy+62} {cx+36} {cy+76} {cx} {cy+76}S{cx-74} {cy+62} {cx-82} {cy+16}C{cx-88} {cy-26} {cx-64} {cy-74} {cx} {cy-72}Z',*BF)
    b+=E(cx,cy+42,46,30,'#c9a0e8',.55,7)+G(f'M{cx-16} {cy+14}Q{cx} {cy+2} {cx+16} {cy+14}Q{cx+12} {cy+30} {cx} {cy+30}Q{cx-12} {cy+30} {cx-16} {cy+14}Z',[(0,'#ff9fc4'),(1,'#b83a78')])
    if m=='sleep':b+=eye(cx-34,cy-10,17,'shut')+eye(cx+34,cy-10,17,'shut')+P(f'M{cx-14} {cy+46}Q{cx} {cy+54} {cx+14} {cy+46}','none',DK,6)
    else:b+=shades(cx,cy-12)+P(f'M{cx-34} {cy+42}Q{cx} {cy+62} {cx+34} {cy+38}','none',DK,7)+P(f'M{cx-18} {cy+50}l5 14l7-12ZM{cx+12} {cy+51}l6 13l6-15Z','#fff')
    return b
def wing(s,x,y,sc=1,rot=0):
    d='M0 0C40 -60 110 -100 190 -96C176 -70 186 -44 206 -22C176 -24 158 -6 158 24C132 6 108 14 98 44C78 24 46 26 30 48Z'
    return T(form(d,'#c06fd8','#6a2f98','#260f4a',CY,MG,ins=P('M10 6C60 -30 120 -60 190 -92M14 8C60 -4 110 -8 156 22M16 14C44 14 72 20 98 42','none','#e8b8ff',6,.55)),f'translate({x} {y}) rotate({rot*s}) scale({s*sc} {sc})')
save('bat0',460,340,wing(-1,196,190,1,8)+wing(1,264,190,1,8)+form('M178 170C170 250 190 300 230 304S290 250 282 170Z',*BF)+E(230,246,34,42,'#c9a0e8',.5,7)+P('M210 300l-6 22M250 300l6 22','none','#ff9fc4',8)+bathead(230,126,'cool'))
save('bat1',460,340,wing(-1,196,170,.95,-52)+wing(1,264,170,.95,-52)+form('M178 170C170 250 190 300 230 304S290 250 282 170Z',*BF)+E(230,246,34,42,'#c9a0e8',.5,7)+P('M210 300l-6 22M250 300l6 22','none','#ff9fc4',8)+bathead(230,126,'cool'))
hang=lambda m:P('M128 0C130 16 126 26 120 40M172 0C170 16 174 26 180 40','none','#ff9fc4',10)+form('M150 24C216 30 248 110 238 190C232 250 196 290 150 296S68 250 62 190C52 110 84 30 150 24Z','#c06fd8','#6a2f98','#260f4a',ins=P('M150 24C130 90 130 200 150 296M150 24C100 80 84 160 96 262M150 24C200 80 216 160 204 262','none','#e8b8ff',6,.5))+bathead(150,300,m)
save('bat-sleep',300,390,hang('sleep'));save('bat-hang',300,390,hang('cool'))
def moth(k):
    w=lambda s:T((form('M0 0C30 -70 100 -92 128 -70C140 -30 100 10 20 16Z','#ffffff','#bdbdbd','#666666',None,None,sh=False)+form('M4 10C50 6 92 34 82 70C58 92 20 60 4 28Z','#f4f4f4','#a4a4a4','#555555',None,None,sh=False)+E(86,-44,18,16,'#555',.6)+E(86,-44,8,7,'#fff')+E(50,42,11,10,'#555',.5)),f'translate({150+s*12} 116) scale({s*(1 if k==0 else .55)} {1 if k==0 else 1.12})')
    return w(-1)+w(1)+form('M150 70C172 74 172 160 150 190C128 160 128 74 150 70Z','#fff','#c4c4c4','#777',None,None,sh=False)+E(150,72,22,20,'#e8e8e8')+eye(142,70,7)+eye(160,70,7)+E(143,71,3.5,3.5,DK)+E(160,71,3.5,3.5,DK)+P('M142 54Q128 34 110 36M158 54Q172 34 190 36','none','#ddd',5)
save('moth0',300,230,moth(0),2,.05);save('moth1',300,230,moth(1),2,.05)
def gworm(on):
    b='';hi,mi,lo=('#ffffff','#d8d8d8','#8c8c8c') if on else('#b4b4b4','#747474','#3a3a3a')
    b+=P('M80 0V60','none','#bbb',3)
    for i,(y,r) in enumerate(((206,40),(170,37),(134,34))):b+=G(el(80+(-1)**i*5,y,r,r*.82),[(0,hi),(.6,mi),(1,lo)])
    return b+G(el(80,88,42,40),[(0,'#fff'),(.6,mi),(1,lo)])+P('M62 52Q52 36 40 36M98 52Q108 36 120 36','none',mi,6)+E(40,36,7,7,hi)+E(120,36,7,7,hi)
save('gw-off',160,270,gworm(0),2,.06);save('gw-on',160,270,gworm(1),2,.05)
# a cave snail with a rainbow shell, a frog on a stone, a jellyfish, glow flowers, ferns
save('snail',320,240,E(160,222,130,14,DK,.55,7)+form('M20 214C40 180 70 190 110 186H230C250 150 246 120 262 96C280 74 312 88 306 118C300 160 296 214 250 220H40Z','#b8ffe0','#3f9a9a','#17305c')+P('M272 96L262 56M294 98L304 60','none','#3f9a9a',9)+E(261,52,12,12,'#f6f3ff')+E(305,56,12,12,'#f6f3ff')+E(263,52,6,6,DK)+E(307,56,6,6,DK)+P('M284 134Q296 142 304 130','none',DK,5)
  +''.join(G(el(140-i*4,122+i*5,96-i*14,90-i*13),[(0,'#fff'),(.35,c),(1,DK)]) for i,c in enumerate(RB[:6]))+P(el(140,122,96,90),'none',CY,7,.6,4)+E(104,72,24,12,'#fff',.55,4))
def frog(m):
    b=E(160,232,140,18,DK,.6,7)+form('M20 224C30 196 90 188 160 188S290 196 300 224C260 246 60 246 20 224Z','#8d78c8','#4a3a86','#1d1340')
    b+=form('M60 200C40 180 40 140 74 130C60 170 100 200 60 200ZM260 200C280 180 280 140 246 130C260 170 220 200 260 200Z','#d8ff8a','#4fae4a','#14504a')
    b+=form('M160 76C226 76 256 118 248 160C240 200 200 208 160 208S80 200 72 160C64 118 94 76 160 76Z','#e4ff8a','#62c04a','#12605a',CY,LM)+E(160,186,62,26,'#f4ffd0',.75,7)
    b+=form(el(108,76,34,32),'#e4ff8a','#62c04a','#12605a',w=8)+form(el(212,76,34,32),'#e4ff8a','#62c04a','#12605a',w=8)
    b+=eye(108,74,22,m)+eye(212,74,22,m)
    return b+(P('M108 138Q160 178 212 138','none',DK,8) if m!='joy' else P('M106 130Q160 146 214 130Q206 184 160 184Q114 184 106 130Z',DK)+E(160,172,28,13,'#ff5f7d'))+E(92,140,12,7,MG,.6)+E(228,140,12,7,MG,.6)
for m in('open','joy'):save('frog-'+m,320,256,frog(m))
def jelly():
    t=''.join(P(f'M{x} 150C{x-20} 190 {x+22} 220 {x} 260S{x+10} 310 {x-6} 330','none','#d0d0d0',w,.75) for x,w in((74,8),(106,12),(140,9),(172,12),(206,8)))
    d='M30 156C24 72 80 28 140 28S256 72 250 156C230 172 214 146 196 162C178 174 160 148 140 162C120 174 104 148 86 162C66 174 48 150 30 156Z'
    return t+G(d,[(0,'#ffffff',.95),(.6,'#c4c4c4',.8),(1,'#777777',.85)])+clip(d,P(d,'none','#fff',12,.8,4)+E(94,76,26,18,'#fff',.8,4)+E(176,110,12,10,'#fff',.6)+E(116,120,9,8,'#fff',.6))+eye(112,122,11)+eye(168,122,11)+E(113,123,5,5,DK)+E(168,123,5,5,DK)+P('M130 140Q140 148 150 140','none',DK,5)
save('jelly',280,340,jelly(),3,.05)
def flower(on):
    hi,mi,lo=('#ffffff','#d6d6d6','#8a8a8a') if on else('#b0b0b0','#707070','#383838')
    b=P('M130 130C126 190 140 230 130 300','none','#777',11)+G('M130 250C90 250 60 226 50 196C96 196 122 216 130 250ZM132 220C160 212 190 190 194 160C160 166 138 186 132 220Z',[(0,'#aaa'),(1,'#444')])+''
    for i in range(7):
        a=i*360/7;b+=T(G('M0 0C-34 -30 -30 -84 0 -98C30 -84 34 -30 0 0Z',[(0,hi),(1,mi if i%2 else lo)],'l')+P('M0 -16V-70','none','#fff',4,.6),f'translate(130 112) rotate({a})')
    return b+G(el(130,112,38),[(0,'#fff'),(.7,'#e0e0e0'),(1,'#888')])
save('flow-off',260,310,flower(0),4,.1);save('flow-on',260,310,flower(1),4,.08)
save('glow',220,220,G(el(110,110,108),[(0,'#ffffff',1),(.18,'#ffffff',.72),(.45,'#ffffff',.24),(.75,'#ffffff',.06),(1,'#ffffff',0)],cx=.5,cy=.5,r=.5),0,0)
save('spark',90,90,P('M45 2Q48 42 88 45Q48 48 45 88Q42 48 2 45Q42 42 45 2Z','#fff'),0,0)
save('note',90,110,P('M36 88V26L78 16V74','none','#fff',9)+E(26,90,16,12,'#fff')+E(68,78,16,12,'#fff'),1,0)
save('spore',70,70,E(35,35,30,30,'#fff',.4,4)+E(35,35,14,14,'#fff'),0,0)
# near rocks that frame the picture: hanging and standing stones
def hangr(seed,w,h,rim):
    r=random.Random(seed);x=0;p=[(0,0)];d='M0 0'
    while x<w:
        s=r.uniform(46,92);l=r.uniform(h*.28,h*.95);d+=f'L{x:.0f} {h*.16:.0f}Q{x+s*.42:.0f} {l*.5:.0f} {x+s*.5:.0f} {l:.0f}Q{x+s*.62:.0f} {l*.45:.0f} {x+s:.0f} {h*.16:.0f}';x+=s
    d+=f'L{x:.0f} 0Z';return G(d,[(0,'#0b0618'),(.55,'#1d1138'),(1,'#4a2f86')],'l')+clip(d,P(d,'none',rim[0],9,.75,4,ex='transform="translate(4 -2)"')+P(d,'none',rim[1],9,.6,4,ex='transform="translate(-5 -3)"'))
save('stal',620,170,hangr(3,600,165,(CY,MG)),5,.2);save('stal2',460,220,hangr(8,440,210,(CY,MG)),5,.2)
def slab(k):
    r=random.Random(k+30);j=lambda:r.uniform(-7,7);p=[(20+j(),14+j()),(100+j(),9+j()/2),(182+j(),16+j()),(191+j()/2,100+j()),(184+j(),184+j()),(100+j(),191+j()/2),(17+j(),186+j()),(9+j()/2,100+j())]
    d='M'+' '.join(f'{(p[i-1][0]+p[i][0])/2:.0f} {(p[i-1][1]+p[i][1])/2:.0f}Q{p[i][0]:.0f} {p[i][1]:.0f}' for i in range(8)).replace('Q','Q',1)
    q='';m=[((p[i][0]+p[(i+1)%8][0])/2,(p[i][1]+p[(i+1)%8][1])/2) for i in range(8)]
    q=f'M{m[7][0]:.0f} {m[7][1]:.0f}'+''.join(f'Q{p[i][0]:.0f} {p[i][1]:.0f} {m[i][0]:.0f} {m[i][1]:.0f}' for i in range(8))+'Z'
    cr=P(f'M{r.uniform(20,80):.0f} 20l{r.uniform(-10,30):.0f} 40l24 18l-6 34','none','#222',4,.6) if k%2 else E(r.uniform(50,150),r.uniform(50,150),r.uniform(14,26),r.uniform(9,16),'#333',.6,2)
    return G(q,[(0,'#c4c4c4'),(.55,'#8a8a8a'),(1,'#5c5c5c')],cx=.35,cy=.2,r=.95)+clip(q,cr+P(q,'none','#e8e8e8',9,.55,4,ex='transform="translate(4 5)"')+P(q,'none','#000',12,.6,4,ex='transform="translate(-4 -5)"')+E(r.uniform(40,160),r.uniform(40,160),5,4,'#ddd',.5)+E(r.uniform(40,160),r.uniform(40,160),4,3,'#ddd',.4))
for k in range(5):save(f'slab{k}',200,200,slab(k),7,.22)

# ------------------------------------------------------------------ icons, medals, map stones
ic=lambda nm,b:save('i-'+nm,100,100,b,1.2,0)
ic('free',P('M50 6Q54 46 94 50Q54 54 50 94Q46 54 6 50Q46 46 50 6Z',LM)+E(80,20,8,8,MG)+E(20,80,7,7,CY))
ic('puz',G('M12 32H36C28 12 62 8 58 32H88V56C70 50 66 78 88 72V92H12V70C32 76 32 46 12 54Z',[(0,'#ffd0f4'),(1,'#d040a8')],'l'))
ic('next',P('M14 50H76M50 20L82 50L50 80','none',CY,14))
ic('help',G('M50 8C80 8 92 34 80 54C72 66 68 70 67 78H33C32 70 28 66 20 54C8 34 20 8 50 8Z',[(0,'#fffbd0'),(1,'#ffb52a')])+P('M36 86H64M42 95H58','none','#c9b8ff',7))
ic('map',G('M8 22L36 10L64 22L92 10V78L64 90L36 78L8 90Z',[(0,'#d8ffb8'),(1,'#3fae8a')],'l')+P('M36 10V78M64 22V90','none','#12605a',4,.6)+P('M20 66Q34 40 50 52T80 34','none','#ff3fae',6,ex='stroke-dasharray="2 11"'))
ic('del',G('M14 56L56 14Q62 8 68 14L88 34Q94 40 88 46L46 88H28L14 72Q8 64 14 56Z',[(0,'#ffd0e4'),(1,'#ff5f9d')],'l')+P('M14 56L56 14Q62 8 68 14L88 34Q94 40 88 46L70 64L36 32Z','#7de8ff',op=.95)+P('M46 90H92','none','#c9b8ff',7))
ic('white',''.join(P(f'M22 {26+i*8}L92 {8+i*13.5}','none',c,7) for i,c in enumerate(RB))+E(20,50,16,30,'#fff'))
ic('red',P('M26 50H94','none','#ff4b4b',20)+P('M26 50H94','none','#fff',6)+E(20,50,16,26,'#ff8a8a'))
ic('lock',P('M30 48V32C30 6 70 6 70 32V48','none','#c9b8ff',11)+G(rr(16,44,68,48,12),[(0,'#ffd98a'),(1,'#c47a2a')],'l')+E(50,64,8,8,DK)+P('M50 66V78','none',DK,7))
ic('turn',P('M78 30A34 34 0 1 0 84 54','none',LM,12)+P('M86 8V38H56Z',LM))
ic('mirror',T(form(rr(-50,-13,100,26,12),'#ffe9a8','#c98a35','#5b2f3a',CY,MG,w=5)+G(rr(-42,-8,84,16,7),[(0,'#ffffff'),(.5,'#8fb4f0'),(1,'#e8f4ff')],'l'),'translate(50 50) rotate(-45)'))
ic('split',T(bloom(rr(-46,-9,92,18,9),CY,.7,4)+G(rr(-48,-9,96,18,9),[(0,'#f4feff'),(.5,'#6fe4ff'),(1,'#2a8fd0')],'l'),'translate(50 50) rotate(-45)')+P('M6 50H94M50 50V94','none',MG,6,.9))
ic('crystal',G('M50 4L84 30L76 84L50 96L24 84L16 30Z',[(0,'#d8fcff'),(1,'#2aa8e0')],'l')+P('M50 4L84 30L76 84L50 96L50 34Z','#0a3a78',op=.35)+P('M28 36V60','none','#fff',6,.8))
ic('shroom',G('M36 50H64C62 70 66 82 74 94H26C34 82 38 70 36 50Z',[(0,'#fff'),(1,'#c89ae8')],'l')+G('M4 54C4 22 26 6 50 6S96 22 96 54C80 62 20 62 4 54Z',[(0,'#ffb0ec'),(1,'#d0308f')])+E(30,34,9,8,'#fff',.8)+E(58,24,8,6,'#fff',.8)+E(76,42,8,7,'#fff',.8))
ic('egg',G('M50 6C74 6 90 42 90 62C90 84 72 94 50 94S10 84 10 62C10 42 26 6 50 6Z',[(0,'#f8ffd0'),(1,'#5fae3a')])+E(34,42,8,10,'#2f7a4a',.7)+E(66,32,6,7,'#2f7a4a',.7)+E(74,62,8,10,'#2f7a4a',.7)+E(42,72,9,8,'#2f7a4a',.7))
for nm,a,b_ in(('gold','#fff3a8','#d98a12'),('silver','#ffffff','#8496c0'),('bronze','#ffc9a0','#a5501f')):
    save('m-'+nm,200,280,P('M58 10H98L120 110L84 132Z',MG)+P('M142 10H102L80 110L116 132Z',CY)+bloom(el(100,184,76),a,.5,12)+G(el(100,184,78),[(0,a),(1,b_)])+P(el(100,184,62),'none','#fff',5,.6)
      +P(poly([(100+math.cos(-math.pi/2+i*math.pi/5)*(46 if i%2==0 else 20),186+math.sin(-math.pi/2+i*math.pi/5)*(46 if i%2==0 else 20)) for i in range(10)]),'#fff',op=.92),1.5,.04)
def node(k):
    b=E(100,176,80,14,DK,.6,7)+form('M14 150C4 96 40 40 100 36S196 96 186 150C176 182 24 182 14 150Z','#8d78c8','#4a3a86','#1d1340')
    h='M36 134C30 92 60 60 100 58S170 92 164 134C156 160 44 160 36 134Z'
    if k:
        c,c2=((LM,'#2f7a4a') if k==1 else('#ffe27a','#d9821a'))
        b+=bloom(h,c,.6,12)+G(h,[(0,'#ffffff'),(.4,c),(1,c2)])+''.join(P(poly([(x,y),(x+9,y+12),(x+4,y+26),(x-6,y+24),(x-9,y+10)]),'#fff',op=.55) for x,y in((48,112),(150,108),(62,82),(136,80)))
    else:b+=P(h,'#160d2c')+P(h,'none','#5d4b9a',6,.8,2)
    return b
for k,nm in enumerate(('lock','open','now')):save('n-'+nm,200,196,node(k),3,.12)

# ------------------------------------------------------------------ five caves, 1280 x 800
def ridge(seed,y,amp,w=1280,step=80,up=True,H=800):
    r=random.Random(seed);x=-20;pts=[(x,y+r.uniform(-amp,amp))]
    while x<w+20:x+=r.uniform(step*.6,step*1.4);pts.append((x,y+r.uniform(-amp,amp)))
    d=f'M-40 {H+40 if up else -40}L{pts[0][0]:.0f} {pts[0][1]:.0f}'
    for i in range(1,len(pts)):
        a,b=pts[i-1],pts[i];d+=f'Q{(a[0]+b[0])/2+r.uniform(-14,14):.0f} {(a[1]+b[1])/2+r.uniform(-amp,amp)*.7:.0f} {b[0]:.0f} {b[1]:.0f}'
    return d+f'L{w+60} {H+40 if up else -40}Z'
def frame(seed,a,b,H=800,W=1280):
    """the cave mouth: a hole in the dark rock"""
    r=random.Random(seed);pts=[]
    for i in range(26):
        t=i/26*2*math.pi;k=1+r.uniform(-.1,.12);pts.append((W/2+math.cos(t)*a*k,H*.5+math.sin(t)*b*k))
    m=[((pts[i][0]+pts[(i+1)%26][0])/2,(pts[i][1]+pts[(i+1)%26][1])/2) for i in range(26)]
    return f'M-60 -60H{W+60}V{H+60}H-60Z M{m[-1][0]:.0f} {m[-1][1]:.0f}'+''.join(f'Q{pts[i][0]:.0f} {pts[i][1]:.0f} {m[i][0]:.0f} {m[i][1]:.0f}' for i in range(26))+'Z'
def stals(seed,hmax,c1,c2,rim,down=True,w0=60,w1=150,op=1,gap=None):
    r=random.Random(seed);x=-30;d=f'M-60 -40L-60 0'
    while x<1310:
        s=r.uniform(w0,w1);mid=abs(x+s/2-640)/640;l=hmax*(.25+.75*mid)*r.uniform(.45,1.05)
        d+=f'L{x:.0f} {hmax*.1*r.random():.0f}C{x+s*.3:.0f} {l*.3:.0f} {x+s*.42:.0f} {l*.6:.0f} {x+s*.5:.0f} {l:.0f}C{x+s*.56:.0f} {l*.6:.0f} {x+s*.72:.0f} {l*.3:.0f} {x+s:.0f} {hmax*.1*r.random():.0f}';x+=s
    d+='L1340 -40Z'
    g=G(d,[(0,c2),(1,c1)],'l')+clip(d,P(d,'none',rim[0],13,.6,7,ex='transform="translate(5 -3)"')+P(d,'none',rim[1],13,.5,7,ex='transform="translate(-6 -3)"')+P(d,'none','#fff',3,.35,2,ex='transform="translate(3 -2)"'))
    return f'<g opacity="{op}" transform="{"" if down else "translate(1280 800) rotate(180)"}">{g}</g>'
def cave(name,sky,light,layers,rimL,rimR,extra_mid='',extra_near='',lx=.5,ly=.3,near='#0a0516'):
    b=G('M-20 -20H1300V820H-20Z',[(0,light),(.35,sky[0]),(1,sky[1])],cx=lx,cy=ly,r=.75)
    b+=f'<g opacity=".5">'+''.join(G(f'M{lx*1280-20+i*14} -20L{lx*1280+30+i*16} -20L{lx*1280+(i-2)*190+90} 760L{lx*1280+(i-2)*190-40} 760Z',[(0,light,.7),(1,light,0)],'l',bl=12) for i in range(5))+'</g>'
    for i,(c1,c2,op) in enumerate(layers):
        e,s=frame(11+i*7+len(name),470+i*95,300+i*62),i
        i_=uid();df,f=lin([(0,c1),(1,c2)]);b+=f'<defs>{df}</defs><path d="{e}" fill="{f}" fill-rule="evenodd" opacity="{op}"/><path d="{e}" fill="none" stroke="{rimL if i%2 else rimR}" stroke-width="10" opacity=".34" filter="url(#b7)"/>'
        r=random.Random(i+5);b+=''.join(P(f'M{x} {y}q{r.uniform(-30,30):.0f} {r.uniform(20,60):.0f} {r.uniform(-20,20):.0f} {r.uniform(60,120):.0f}','none',rimL if r.random()<.5 else rimR,r.uniform(3,9),.13,4) for x,y in[(r.choice([r.uniform(0,230),r.uniform(1050,1280)]),r.uniform(0,700)) for _ in range(12)])
        b+=stals(i*3+len(name),(330,300,230)[i],c1,c2,(rimL,rimR),True,(50,70,90)[i],(120,150,190)[i])+(stals(i*5+2,(150,170,150)[i],c1,c2,(rimR,rimL),False,(60,80,100)[i],(130,170,220)[i]) if i<2 else '')
        if i==0:b+=extra_mid
    r=random.Random(len(name));b+=extra_near
    b+=''.join(E(r.uniform(0,1280),r.uniform(0,800),r.uniform(1.2,3.6),None,r.choice([rimL,rimR,'#fff']),round(r.uniform(.3,.9),2)) for _ in range(90))
    b+=''.join(E(r.uniform(0,1280),r.uniform(60,800),r.uniform(16,46),None,r.choice([rimL,rimR]),.13,12) for _ in range(14))
    save(name,1280,800,b,10,.1)
def bush(c,seed,ys=(690,800),k=60):
    r=random.Random(seed);return ''.join(P(f'M{x:.0f} 820Q{x+r.uniform(-20,20):.0f} {y+40:.0f} {x+r.uniform(-36,36):.0f} {y:.0f}','none',c,r.uniform(3,7),round(r.uniform(.4,.9),2)) for x,y in[(r.uniform(0,1280),r.uniform(*ys)) for _ in range(k)])
def shards(seed,c1,c2,k,xs,y0,s=1):
    r=random.Random(seed);o=''
    for _ in range(k):
        x=r.uniform(*xs);w=r.uniform(18,42)*s;h=r.uniform(80,220)*s;d=poly([(0,-h),(w/2,-h+w*.8),(w*.4,10),(-w*.4,10),(-w/2,-h+w*.8)])
        o+=T(G(d,[(0,c1),(1,c2)],'l')+P(poly([(0,-h),(w/2,-h+w*.8),(w*.4,10),(3,10)]),'#1a0c3a',op=.35)+P(f'M{-w*.28} {-h+w}V-10','none','#fff',3,.6),f'translate({x:.0f} {y0:.0f}) rotate({r.uniform(-24,24):.0f})')
    return o
cave('bg-home',('#3a2a86','#120a2e'),'#8f7bff',[('#2f1f6e','#1f1650',.85),('#24165a','#150d36',.92),('#160c38','#090416',1)],CY,MG,
  extra_mid=E(640,640,430,60,'#2f8fd8',.5,20)+E(640,650,320,26,'#8ff0ff',.5,12),extra_near=G(ridge(4,730,26),[(0,'#3a2478'),(.3,'#160c38'),(1,'#07030f')],'l')+bush('#3fd8c8',3,(700,790),40))
cave('bg-meadow',('#1f7a6a','#07202a'),'#d8ff9a',[('#1c6a58','#0f4440',.85),('#114a44','#0a2c30',.92),('#0a2a2c','#04100f',1)],LM,CY,
  extra_mid=G(ridge(9,600,30),[(0,'#4fc87a'),(.5,'#14605a'),(1,'#0a3438')],'l')+bush('#a8ff7a',5,(560,680),70),extra_near=G(ridge(2,740,22),[(0,'#2f9a6a'),(.4,'#0d3c3c'),(1,'#041414')],'l')+bush('#c8ff6a',8,(690,790),110)+''.join(E(x,y,9,9,c,.95)+E(x,y,22,22,c,.4,7) for x,y,c in((70,720,MG),(150,750,GD),(230,730,CY),(1080,735,MG),(1160,715,GD),(1230,745,LM))))
cave('bg-caves',('#5a2f9a','#150a34'),'#ffb0f8',[('#4f2690','#321a6a',.85),('#371a6e','#1e1046',.92),('#1e0d42','#0a0418',1)],MG,CY,lx=.4,
  extra_mid=shards(3,'#ffc8ff','#7a3fd0',8,(150,460),640)+shards(4,'#b8f0ff','#4a4fd8',8,(820,1130),640),extra_near=shards(6,'#ff9af0','#5a1f9a',7,(-20,190),810,1.3)+shards(7,'#8fe8ff','#2f3fae',7,(1090,1300),810,1.3)+G(ridge(6,770,14),[(0,'#4a2688'),(1,'#0a0418')],'l'))
cave('bg-sea',('#1467a8','#04173a'),'#a8fff4',[('#125a92','#0c3a70',.85),('#0c3f74','#082450',.92),('#082448','#020a1c',1)],CY,'#7a9cff',
  extra_mid=G('M-20 520H1300V820H-20Z',[(0,'#4fe8e8',.85),(.25,'#1c8fc0',.8),(1,'#0a3a78',.9)],'l')+''.join(P(f'M{x} {y}q30 -9 60 0t60 0','none','#d0fffa',4,.5) for x,y in((260,560),(480,545),(700,575),(900,552),(360,620),(620,640),(860,625),(1010,600),(200,650))),
  extra_near=''.join(P(f'M{x} 820C{x-40} 760 {x+40} 720 {x} {y}','none',c,13,.9)+P(f'M{x} 820C{x-40} 760 {x+40} 720 {x} {y}','none','#fff',3,.35) for x,y,c in((40,600,'#1fae9a'),(90,650,'#2fd0a8'),(150,690,'#1f8f9a'),(1130,680,'#2fd0a8'),(1190,620,'#1fae9a'),(1240,660,'#1f8f9a')))+G(ridge(5,780,12),[(0,'#1f6aa0'),(1,'#020a1c')],'l'))
cave('bg-ridge',('#b03a7a','#2a0c30'),'#ffe08a',[('#9a2f6e','#6a1f5e',.85),('#6e1f58','#3c1240',.92),('#3a1036','#120414',1)],GD,MG,lx=.6,
  extra_mid=''.join(P(f'M{190+i*19} 660A{450-i*19} {440-i*19} 0 0 1 {1090-i*19} 660','none',c,19,.55,4) for i,c in enumerate(RB))+G(ridge(12,620,40),[(0,'#ff8a6a'),(.4,'#9a2f6e'),(1,'#4a1548')],'l'),extra_near=G(ridge(13,740,30),[(0,'#d8507a'),(.35,'#5a1a4e'),(1,'#120414')],'l')+shards(15,'#ffe9a8','#e0702f',4,(20,170),800,.8)+shards(16,'#c8ffb0','#2f9a6a',4,(1110,1270),800,.8))
for k,b in dict(back=P('M58 22L26 50L58 78M28 50H78','none','#eafcff',13),snd=P('M18 38H34L56 20V80L34 62H18Z','#eafcff')+P('M68 36Q80 50 68 64M78 24Q98 50 78 76','none',CY,8),mut=P('M18 38H34L56 20V80L34 62H18Z','#eafcff')+P('M68 38L90 62M90 38L68 62','none',MG,9),mus=P('M38 72V22L78 14V62','none','#eafcff',9)+E(28,74,14,11,'#eafcff')+E(68,64,14,11,'#eafcff')).items():
    (D/f'bg-{k}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 100 100">{b}</svg>')

# ------------------------------------------------------------------ the home tile, put together from the pictures above
import re
def inc(name,x,y,w,rot=0,dye=None,flip=False,al=1,face=None):
    t=(D/f'{name}.svg').read_text();k=uid();vb=[float(v) for v in re.search(r'viewBox="([^"]+)"',t).group(1).split()];body=t[t.index('>')+1:t.rindex('</svg>')]
    body=re.sub(r'id="([^"]+)"',rf'id="{k}\1"',body);body=re.sub(r'url\(#([^)]+)\)',rf'url(#{k}\1)',body);s=w/vb[2]
    f=f'<defs><filter id="{k}dy" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feFlood flood-color="{dye}" result="c"/><feBlend in="c" in2="SourceGraphic" mode="multiply" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in"/></filter></defs>' if dye else ''
    return f'{f}<g opacity="{al}" transform="translate({x} {y}) rotate({rot}) scale({-s if flip else s} {s}) translate({-vb[2]/2} {-vb[3]/2})"><g'+(f' filter="url(#{k}dy)"' if dye else '')+f'>{body}</g></g>'

b=inc('bg-home',320,240,770)
def bm(x1,y1,x2,y2,c,w):return ''.join(P(f'M{x1} {y1}L{x2} {y2}','none',cc,ww,o,bl) for cc,ww,o,bl in((c,w*3,.35,12),(c,w*1.5,.8,4),('#fff',w*.5,.95,0)))
b+=inc('bat-hang',120,96,170)+inc('glow',90,340,360,dye='#ff70d8',al=.5)+inc('big0-on',90,372,240,dye='#ff8ae0')+inc('f-sing',86,386,46)
b+=bm(60,250,300,238,'#ffffff',16)+''.join(bm(322,240,640,120+i*44,c,11) for i,c in enumerate(RB))
b+=inc('glow',308,240,250,al=.7)+inc('prism',308,236,190)+inc('f-wake',308,252,64)+E(296,247,5,5,DK)+E(323,247,5,5,DK)
b+=inc('glow',560,130,280,dye='#ff8080',al=.6)+inc('glow',590,300,280,dye='#7ff0a0',al=.6)+inc('glow',480,400,320,dye='#a9a0ff',al=.6)+inc('c1-on',560,130,150,dye='#ff9a9a')+inc('f-sing',560,140,74)+inc('c3-on',590,300,150,dye='#7ff0a0')+inc('f-wake',590,296,74)+E(576,290,6,6,DK)+E(607,290,6,6,DK)+inc('c0-on',480,406,180,dye='#a9a0ff')+inc('f-sing',480,420,84)
b+=inc('mole-cool',282,404,170)+inc('mirror',282,432,180,-24)+inc('paws',282,432,76,-24)
(D/'tile.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="640" height="480" viewBox="0 0 640 480"><defs>{"".join(v.replace('x="-80%" y="-80%" width="260%" height="260%"','filterUnits="userSpaceOnUse" x="0" y="0" width="640" height="480"') for v in BL.values())}</defs>{b}</svg>')
print(len(list(D.glob('*.svg'))),'pictures')
