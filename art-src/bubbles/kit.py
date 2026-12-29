"""Airbrush kit for the reef: no outlines. Every shape is a soft gradient with a deep blue shade below, a pale sea light on
top, and fine spray grain. S() = a shaded shape, F() = flat, L() = line, C() = shapes clipped into another shape."""
import re, math, random
PUPS=[0]; W=[300,300]; D={}; n=[0]; EYES={}; cur=['']
def rgb(c):
    c=c.lstrip('#'); c=''.join(x*2 for x in c) if len(c)==3 else c; return [int(c[i:i+2],16) for i in (0,2,4)]
def mix(a,b,k): a,b=rgb(a),rgb(b); return '#%02x%02x%02x'%tuple(round(a[i]+(b[i]-a[i])*k) for i in range(3))
def dk(c,k=.35): return mix(c,'#1b1f6e',k)
def lt(c,k=.4): return mix(c,'#fffbe0',k)
def grad(*stops,a=90,r=0):
    """linear gradient (angle a) or radial (r=1) through the colours"""
    k=(stops,a,r)
    if k not in D:
        n[0]+=1; i=f'g{n[0]}'; ss=''.join(f'<stop offset="{j/(len(stops)-1):.3f}" stop-color="{s if isinstance(s,str) else s[0]}" stop-opacity="{1 if isinstance(s,str) else s[1]}"/>' for j,s in enumerate(stops))
        if r: D[k]=(i,f'<radialGradient id="{i}" cx=".38" cy=".3" r=".78">{ss}</radialGradient>')
        else:
            t=math.radians(a); x,y=math.cos(t)/2,math.sin(t)/2
            D[k]=(i,f'<linearGradient id="{i}" x1="{.5-x:.3f}" y1="{.5-y:.3f}" x2="{.5+x:.3f}" y2="{.5+y:.3f}">{ss}</linearGradient>')
    return f'url(#{D[k][0]})'
def tone(c,a=90): return grad(lt(c,.32),c,dk(c,.3),a=a) if c[0]=='#' else c
def el(x,y,rx,ry=None):
    ry=ry or rx; return f'M{x-rx} {y}A{rx} {ry} 0 1 1 {x+rx} {y}A{rx} {ry} 0 1 1 {x-rx} {y}Z'
def rr(x,y,w,h,r): return f'M{x+r} {y}H{x+w-r}Q{x+w} {y} {x+w} {y+r}V{y+h-r}Q{x+w} {y+h} {x+w-r} {y+h}H{x+r}Q{x} {y+h} {x} {y+h-r}V{y+r}Q{x} {y} {x+r} {y}Z'
def S(d,c,sz=2,o=1,t='',a=90): return f'<path d="{d}" fill="{tone(c,a)}" filter="url(#a{sz})" opacity="{o}"{f" transform=%s{t}%s"%(chr(34),chr(34)) if t else ""}/>'
def F(d,c,o=1,t='',b=0): return f'<path d="{d}" fill="{c}" opacity="{o}"{f" transform=%s{t}%s"%(chr(34),chr(34)) if t else ""}{f" filter=%surl(#b{b})%s"%(chr(34),chr(34)) if b else ""}/>'
def L(d,c,w=5,o=1,b=0): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"{f" filter=%surl(#b{b})%s"%(chr(34),chr(34)) if b else ""}/>'
def T(d,c,w,sz=2): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" filter="url(#a{sz})"/>'
def C(d,s):
    n[0]+=1; i=f'c{n[0]}'; return f'<clipPath id="{i}"><path d="{d}"/></clipPath><g clip-path="url(#{i})">{s}</g>'
def G(s,t): return f'<g transform="{t}">{s}</g>'
def flip(s,cx): return G(s,f'translate({2*cx} 0) scale(-1 1)')
def mir(s,cx=150): return s+flip(s,cx)
def eye(x,y,r,iris='#3a6bd6',lx=0,ly=0,rec=False,lid=None):
    """big glossy eye. rec: leave the pupil out (the game draws it) and note where it is"""
    s=F(el(x,y+r*.12,r*1.1),'#10205a',.35,b=2)+F(el(x,y,r),grad('#dfeaff','#ffffff','#ffffff'))+F(el(x,y,r),grad(('#24408a',.5),('#24408a',.0),('#24408a',0)))
    if rec and not PUPS[0]: EYES.setdefault(cur[0],[]).append([round(x/W[0],4),round(y/W[1],4),round(r/W[0],4),lid or '#888888']); return s
    return s+pup(x+lx*r*.3,y+ly*r*.3,r*.7,iris)
def pup(x,y,r,iris='#3a6bd6'):
    return F(el(x,y,r),grad(dk(iris,.6),iris,lt(iris,.35)))+F(el(x,y,r*.64),'#0c1033')+F(el(x-r*.32,y-r*.38,r*.34),'#fff')+F(el(x+r*.36,y+r*.38,r*.17),'#fff',.85)
def smile(x,y,w,h,c='#4a1840',sw=5): return L(f'M{x-w} {y}Q{x} {y+h*2} {x+w} {y}',c,sw)
def grin(x,y,w,h):
    d=f'M{x-w} {y}Q{x} {y+h*.35} {x+w} {y}Q{x+w*.75} {y+h*1.5} {x} {y+h*1.5}Q{x-w*.75} {y+h*1.5} {x-w} {y}Z'
    return F(d,grad('#5a1040','#8a1c50'))+C(d,F(el(x,y+h*1.5,w*.62,h*.6),'#ff7d9c'))
def blush(x,y,r=11,c='#ff5f86'): return F(el(x,y,r*1.4,r*.9),c,.5,b=4)
def glint(x,y,rx,ry,a=-30,o=.85): return F(el(x,y,rx,ry),'#fff',o,f'rotate({a} {x} {y})',b=1)
def spots(k,x0,y0,x1,y1,r0,r1,c,o=.6,b=1,seed=1):
    q=random.Random(seed); return ''.join(F(el(q.uniform(x0,x1),q.uniform(y0,y1),q.uniform(r0,r1)),c,o,b=b) for _ in range(k))
def air(i,b,dy,sh,li,gr=.16):
    return f'''<filter id="a{i}" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="{b*.45}"/><feOffset dy="{b*.35}"/><feComponentTransfer result="cs"><feFuncA type="linear" slope=".34"/></feComponentTransfer><feFlood flood-color="#0b1c66"/><feComposite in2="cs" operator="in" result="drop"/>
<feOffset in="SourceAlpha" dx="{-dy*.4}" dy="{-dy}" result="o1"/><feGaussianBlur in="o1" stdDeviation="{b}" result="o1b"/><feComposite in="SourceAlpha" in2="o1b" operator="out" result="m1"/><feFlood flood-color="#28127a" flood-opacity="{sh}"/><feComposite in2="m1" operator="in" result="dark"/>
<feOffset in="SourceAlpha" dx="{dy*.25}" dy="{dy*.55}" result="o2"/><feGaussianBlur in="o2" stdDeviation="{b*.5}" result="o2b"/><feComposite in="SourceAlpha" in2="o2b" operator="out" result="m2"/><feFlood flood-color="#f4fff0" flood-opacity="{li}"/><feComposite in2="m2" operator="in" result="light"/>
<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="{i}" result="t"/><feColorMatrix in="t" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.6 0 0 0 -1.35" result="tw"/><feComponentTransfer in="tw" result="tw2"><feFuncA type="linear" slope="{gr}"/></feComponentTransfer><feComposite in="tw2" in2="SourceAlpha" operator="in" result="gw"/>
<feMerge><feMergeNode in="drop"/><feMergeNode in="SourceGraphic"/><feMergeNode in="dark"/><feMergeNode in="light"/><feMergeNode in="gw"/></feMerge></filter>'''
def svg(name,fn,w=300,h=300,bg=''):
    global D
    D.clear(); n[0]=0; W[:]=[w,h]; cur[0]=name
    b=fn() if callable(fn) else fn
    f=air(1,3,5,.55,.6)+air(2,8,13,.6,.55)+air(3,20,30,.62,.5)+''.join(f'<filter id="b{k}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="{k}"/></filter>' for k in (1,2,4,8,16,30))
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{f}{"".join(v[1] for v in D.values())}</defs>{bg}{b}</svg>'
