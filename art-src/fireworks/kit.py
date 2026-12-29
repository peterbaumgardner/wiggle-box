"""Ink-and-lantern kit. I() = an ink silhouette with a brushy edge and warm lantern light along its upper left rim.
W() = glowing washi paper. K() = printed cloth on the dark figures. Everything is built from filled brush shapes."""
import math, random
D={}; n=[0]; cur=['']
def rgb(c): c=c.lstrip('#'); return [int(c[i:i+2],16) for i in (0,2,4)]
def mix(a,b,k): a,b=rgb(a),rgb(b); return '#%02x%02x%02x'%tuple(round(a[i]+(b[i]-a[i])*k) for i in range(3))
INK='#120d33'; INK2='#2b1f63'; GOLD='#ffc65a'; VER='#ff4a2e'; CREAM='#fff0c4'
def grad(*st,a=90,r=0,cx=.5,cy=.5,rr=.6):
    k=(st,a,r,cx,cy,rr)
    if k not in D:
        n[0]+=1; i=f'g{n[0]}'; ss=''.join(f'<stop offset="{(j/(len(st)-1)) if isinstance(s,str) or len(s)<3 else s[2]:.3f}" stop-color="{s if isinstance(s,str) else s[0]}" stop-opacity="{1 if isinstance(s,str) else s[1]}"/>' for j,s in enumerate(st))
        if r: D[k]=(i,f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{rr}">{ss}</radialGradient>')
        else: t=math.radians(a); x,y=math.cos(t)/2,math.sin(t)/2; D[k]=(i,f'<linearGradient id="{i}" x1="{.5-x:.3f}" y1="{.5-y:.3f}" x2="{.5+x:.3f}" y2="{.5+y:.3f}">{ss}</linearGradient>')
    return f'url(#{D[k][0]})'
def el(x,y,rx,ry=None): ry=ry or rx; return f'M{x-rx} {y}A{rx} {ry} 0 1 1 {x+rx} {y}A{rx} {ry} 0 1 1 {x-rx} {y}Z'
def rr(x,y,w,h,r=4): return f'M{x+r} {y}H{x+w-r}Q{x+w} {y} {x+w} {y+r}V{y+h-r}Q{x+w} {y+h} {x+w-r} {y+h}H{x+r}Q{x} {y+h} {x} {y+h-r}V{y+r}Q{x} {y} {x+r} {y}Z'
def Q(x): return '"'+x+'"'
def F(d,c,o=1,b=0,t='',f=''): return f'<path d="{d}" fill="{c}" opacity="{o}"'+(f' filter="url(#b{b})"' if b else f' filter="url(#{f})"' if f else '')+(f' transform="{t}"' if t else '')+'/>'
def L(d,c,w=4,o=1,b=0,f=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"'+(f' filter="url(#b{b})"' if b else f' filter="url(#{f})"' if f else '')+'/>'
def I(d,c=None,t='',f='ink'): return F(d,c or grad(INK2,INK,INK),t=t,f=f)
def IL(d,w,c=INK2,f='ink'): return L(d,c,w,f=f)
def K(d,c): return F(d,grad(mix(c,'#fff0c4',.12),c,mix(c,INK,.5)),f='cloth')
def W(d,c,hot='#fffbe0',cx=.5,cy=.55): return F(d,grad(hot,mix(c,'#fff2b0',.55),c,mix(c,'#5a0f3a',.45),r=1,cx=cx,cy=cy,rr=.62),f='washi')
def C(d,s): n[0]+=1; i=f'c{n[0]}'; return f'<clipPath id="{i}"><path d="{d}"/></clipPath><g clip-path="url(#{i})">{s}</g>'
def G(s,t): return f'<g transform="{t}">{s}</g>'
def flip(s,cx): return G(s,f'translate({2*cx} 0) scale(-1 1)')
def mir(s,cx=150): return s+flip(s,cx)
def halo(x,y,r,c=GOLD,o=.75): return F(el(x,y,r),grad((mix(c,'#ffffff',.4),.8),(c,.36),(c,.1),(c,0),r=1,rr=.5),o)
def eye(x,y,r=9,w=CREAM): return F(el(x,y,r,r*1.12),w)+F(el(x+r*.12,y+r*.1,r*.62,r*.74),'#1a0f3a')+F(el(x-r*.2,y-r*.3,r*.26),'#fff')
def joy(x,y,r=10,w=4): return L(f'M{x-r} {y+r*.4}Q{x} {y-r} {x+r} {y+r*.4}',CREAM,w)
def mouth(x,y,w=12,h=9): return F(f'M{x-w} {y}Q{x} {y+h*.4} {x+w} {y}Q{x+w*.7} {y+h*1.6} {x} {y+h*1.6}Q{x-w*.7} {y+h*1.6} {x-w} {y}Z',VER)+F(f'M{x-w*.55} {y+h*1.15}Q{x} {y+h*.7} {x+w*.55} {y+h*1.15}Q{x} {y+h*1.7} {x-w*.55} {y+h*1.15}Z','#ffb0a0')
def cheek(x,y,r=9): return F(el(x,y,r*1.2,r*.8),VER,.75,b=2)
FL=f'''<filter id="ink" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="s"/>
<feOffset in="s" dx="4" dy="5" result="o"/><feGaussianBlur in="o" stdDeviation="1.6" result="ob"/><feComposite in="s" in2="ob" operator="out" result="r"/><feFlood flood-color="#ffb45a" flood-opacity=".95"/><feComposite in2="r" operator="in" result="rim"/>
<feOffset in="s" dx="-5" dy="-3" result="p"/><feGaussianBlur in="p" stdDeviation="3" result="pb"/><feComposite in="s" in2="pb" operator="out" result="q"/><feFlood flood-color="#7a5cff" flood-opacity=".5"/><feComposite in2="q" operator="in" result="rim2"/>
<feTurbulence type="fractalNoise" baseFrequency=".02 .5" numOctaves="2" seed="9" result="t"/><feColorMatrix in="t" values="0 0 0 0 .55 0 0 0 0 .45 0 0 0 0 1 1.6 0 0 0 -.86" result="t2"/><feComposite in="t2" in2="s" operator="in" result="br"/>
<feMerge><feMergeNode in="s"/><feMergeNode in="br"/><feMergeNode in="rim2"/><feMergeNode in="rim"/></feMerge></filter>
<filter id="cloth" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="s"/>
<feTurbulence type="fractalNoise" baseFrequency=".04 .7" numOctaves="2" seed="2" result="t"/><feColorMatrix in="t" values="0 0 0 0 .05 0 0 0 0 .02 0 0 0 0 .2 1.8 0 0 0 -.75" result="t2"/><feComposite in="t2" in2="s" operator="in" result="g"/>
<feOffset in="s" dx="3" dy="4" result="o"/><feGaussianBlur in="o" stdDeviation="1.5" result="ob"/><feComposite in="s" in2="ob" operator="out" result="r"/><feFlood flood-color="#ffe0a0" flood-opacity=".75"/><feComposite in2="r" operator="in" result="rim"/><feMerge><feMergeNode in="s"/><feMergeNode in="g"/><feMergeNode in="rim"/></feMerge></filter>
<filter id="washi" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" result="s"/>
<feTurbulence type="turbulence" baseFrequency=".035 .09" numOctaves="3" seed="12" result="t"/><feColorMatrix in="t" values="0 0 0 0 1 0 0 0 0 .97 0 0 0 0 .78 0 2.4 0 0 -.36" result="t2"/><feComponentTransfer in="t2" result="t3"><feFuncA type="linear" slope=".42"/></feComponentTransfer><feComposite in="t3" in2="s" operator="in" result="g"/><feMerge><feMergeNode in="s"/><feMergeNode in="g"/></feMerge></filter>
<filter id="rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6"/></filter>'''+''.join(f'<filter id="b{k}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="{k}"/></filter>' for k in (1,2,4,8,16,30))
def svg(name,fn,w,h):
    D.clear(); n[0]=0; cur[0]=name; b=fn()
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{FL}{"".join(v[1] for v in D.values())}</defs>{b}</svg>'
