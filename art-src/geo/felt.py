"""Felt, thread and buttons: shared drawing helpers for Shape Lab's pictures (make.py uses them)."""
import math, random, re
def hx(c): c=c.lstrip('#'); return [int(c[i:i+2],16) for i in (0,2,4)]
def mix(a,b,t): A,B=hx(a),hx(b); return '#%02x%02x%02x'%tuple(round(x+(y-x)*t) for x,y in zip(A,B))
dk=lambda c,t=.3: mix(c,'#1a1030',t)
lt=lambda c,t=.3: mix(c,'#fff6e4',t)
def smooth(P,n=9,closed=True):
    """points (x,y) or (x,y,1)= sharp corner -> dense polyline (Catmull-Rom that breaks at corners)"""
    o=[];N=len(P);R=range(N if closed else N-1)
    for i in R:
        p1,p2=P[i],P[(i+1)%N];p0=P[(i-1)%N] if closed or i>0 else p1;p3=P[(i+2)%N] if closed or i+2<N else p2
        c1=len(p1)>2;c2=len(p2)>2
        t1=(0,0) if c1 else ((p2[0]-p0[0])/2,(p2[1]-p0[1])/2)
        t2=(0,0) if c2 else ((p3[0]-p1[0])/2,(p3[1]-p1[1])/2)
        if c1: t1=((p2[0]-p1[0])*.9-t2[0]*.3,(p2[1]-p1[1])*.9-t2[1]*.3)
        if c2: t2=((p2[0]-p1[0])*.9-t1[0]*.3,(p2[1]-p1[1])*.9-t1[1]*.3)
        for k in range(n):
            t=k/n;a=2*t**3-3*t**2+1;b=t**3-2*t**2+t;c=-2*t**3+3*t**2;d=t**3-t**2
            o.append((a*p1[0]+b*t1[0]+c*p2[0]+d*t2[0],a*p1[1]+b*t1[1]+c*p2[1]+d*t2[1]))
    if not closed:o.append(P[-1][:2])
    return o
def poly(P,n=8):
    o=[]
    for i in range(len(P)):
        a,b=P[i],P[(i+1)%len(P)]
        for k in range(n):o.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))
    return o
def ell(cx,cy,rx,ry=None,n=48,rot=0,wob=0,seed=1):
    ry=ry or rx;r=random.Random(seed);ph=r.random()*6;o=[]
    for i in range(n):
        a=2*math.pi*i/n;w=1+wob*math.sin(3*a+ph)+wob*.6*math.sin(5*a+ph*2);x,y=rx*w*math.cos(a),ry*w*math.sin(a)
        o.append((cx+x*math.cos(rot)-y*math.sin(rot),cy+x*math.sin(rot)+y*math.cos(rot)))
    return o
def d(P,closed=True): return 'M'+'L'.join('%.1f %.1f'%(p[0],p[1]) for p in P)+('Z' if closed else '')
def area(P): return sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)))/2
def resample(P,step=5):
    o=[];carry=0
    for i in range(len(P)):
        a,b=P[i],P[(i+1)%len(P)];L=math.dist(a,b)
        if L<1e-6:continue
        t=carry
        while t<L:o.append((a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L));t+=step
        carry=t-L
    return o
def inset(P,k):
    P=resample(P,4);N=len(P);s=1 if area(P)>0 else -1;o=[]
    for i in range(N):
        a,b=P[i-2],P[(i+2)%N];L=math.dist(a,b) or 1;q=(P[i][0]-(b[1]-a[1])/L*k*s,P[i][1]+(b[0]-a[0])/L*k*s)
        if all((q[0]-p[0])**2+(q[1]-p[1])**2>(k*.93)**2 for p in P):o.append(q)
    return o
_n=[0]
def uid():_n[0]+=1;return 'u%d'%_n[0]
DEFS='''<defs>
<filter id="felt" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".055 .075" numOctaves="2" seed="3" result="big"/>
 <feDisplacementMap in="SourceGraphic" in2="big" scale="5" xChannelSelector="R" yChannelSelector="G" result="e"/>
 <feTurbulence type="fractalNoise" baseFrequency=".42 .3" numOctaves="3" seed="8" result="f0"/><feDisplacementMap in="f0" in2="big" scale="26" xChannelSelector="G" yChannelSelector="R" result="f"/>
 <feDiffuseLighting in="f" surfaceScale="1.25" diffuseConstant="1.14" lighting-color="#fffaf2" result="l"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>
 <feComposite in="e" in2="l" operator="arithmetic" k1="1.04" k2=".06" result="m"/>
 <feComposite in="m" in2="e" operator="in"/></filter>
<filter id="fuzz" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".25" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="felts" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".12 .14" numOctaves="2" seed="3" result="big"/>
 <feDisplacementMap in="SourceGraphic" in2="big" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="e"/>
 <feTurbulence type="fractalNoise" baseFrequency=".7 .5" numOctaves="2" seed="8" result="f"/>
 <feDiffuseLighting in="f" surfaceScale=".7" diffuseConstant="1.16" lighting-color="#fffaf2" result="l"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>
 <feComposite in="e" in2="l" operator="arithmetic" k1="1.04" k2=".06" result="m"/><feComposite in="m" in2="e" operator="in"/></filter>
<filter id="fuzzs" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".4" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="b2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="b8" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="11"/></filter>
<filter id="wood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .22" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 .25  0 0 0 0 .12  0 0 0 0 .05  0 0 0 2.4 -1.05" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="gg"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gg"/></feMerge></filter>
<linearGradient id="sheen" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a1030" stop-opacity=".30"/></linearGradient>
</defs>'''
def thread(path,col,w=4,dash='11 8',off=0):
    """one line of running stitch: a dent, the thread, its shine"""
    D=f'stroke-dasharray="{dash}" stroke-dashoffset="{off}"' if dash else ''
    return (f'<path d="{path}" fill="none" stroke="#160c26" stroke-opacity=".42" stroke-width="{w+1.6}" stroke-linecap="round" stroke-linejoin="round" {D} transform="translate(1.2 2)"/>'
      f'<path d="{path}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {D}/>'
      f'<path d="{path}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="{w*.32:.1f}" stroke-linecap="round" {D} transform="translate(-.6 -1)"/>')
def felt(P,col,st=None,gap=10,w=4,dash='11 8',sh=1,h=5,inner='',sheen=1):
    """a cut piece of felt: soft shadow, cut edge, wool top, running stitch near the rim. inner: extra svg clipped inside"""
    p=d(P);c=uid();o=''
    if sh:o+=f'<path d="{p}" fill="#140a24" fill-opacity=".38" filter="url(#sh)" transform="translate(4 {h+6})"/>'
    if h:o+=f'<g filter="url(#felt)"><path d="{p}" fill="{dk(col,.42)}" transform="translate(0 {h})"/></g>'
    o+=f'<path d="{p}" fill="none" stroke="{lt(col,.22)}" stroke-opacity=".6" stroke-width="7" stroke-dasharray="1.2 3.4" filter="url(#fuzz)"/>'
    o+=f'<clipPath id="{c}"><path d="{p}"/></clipPath><g filter="url(#felt)"><path d="{p}" fill="{col}"/>'
    o+=f'<g clip-path="url(#{c})">{inner}'+(f'<path d="{p}" fill="url(#sheen)"/>' if sheen else '')+'</g></g>'
    if st:o+=thread(d(inset(P,gap)),st,w,dash)
    return o
def flat(P,col,op=1): return f'<path d="{d(P)}" fill="{col}" fill-opacity="{op}"/>'
def line(P,col,w=4,dash=None,n=9): return thread(d(smooth(P,n,False),False),col,w,dash)
def button(cx,cy,r,col,holes=4,th='#fff3d8',rim=1):
    g=uid();o=f'<ellipse cx="{cx+2}" cy="{cy+r*.16+3}" rx="{r*1.02}" ry="{r*1.0}" fill="#140a24" fill-opacity=".45" filter="url(#b2)"/>'
    o+=f'<radialGradient id="{g}" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="{lt(col,.55)}"/><stop offset=".45" stop-color="{col}"/><stop offset="1" stop-color="{dk(col,.4)}"/></radialGradient>'
    o+=f'<circle cx="{cx}" cy="{cy+r*.09}" r="{r}" fill="{dk(col,.5)}"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{g})"/>'
    o+=f'<circle cx="{cx}" cy="{cy}" r="{r*.7}" fill="{dk(col,.12)}"/><circle cx="{cx}" cy="{cy+r*.04}" r="{r*.68}" fill="{col}"/>'
    k=r*.24;H=[(-k,-k),(k,-k),(-k,k),(k,k)] if holes==4 else [(-k,0),(k,0)]
    for x,y in H:o+=f'<circle cx="{cx+x}" cy="{cy+y}" r="{r*.13}" fill="{dk(col,.72)}"/>'
    w=r*.13
    if holes==4:o+=thread(f'M{cx-k} {cy-k}L{cx+k} {cy+k}M{cx+k} {cy-k}L{cx-k} {cy+k}',th,w,None)
    else:o+=thread(f'M{cx-k} {cy}L{cx+k} {cy}',th,w,None)
    o+=f'<path d="M{cx-r*.72} {cy-r*.3}A{r*.8} {r*.8} 0 0 1 {cx-r*.1} {cy-r*.8}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="{r*.11}" stroke-linecap="round"/>'
    return o
def bead(cx,cy,r,col='#231728'):
    return f'<circle cx="{cx+1}" cy="{cy+r*.22}" r="{r*1.04}" fill="#140a24" fill-opacity=".4"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="{col}"/><ellipse cx="{cx-r*.32}" cy="{cy-r*.38}" rx="{r*.3}" ry="{r*.22}" fill="#fff" fill-opacity=".9"/>'
def svg(w,h,body,k=1):
    if max(w,h)<=185: body=body.replace('url(#felt)','url(#felts)').replace('url(#fuzz)','url(#fuzzs)').replace('stroke-width="7" stroke-dasharray="1.2 3.4"','stroke-width="3.6" stroke-dasharray="1 2"')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w*k:.0f}" height="{h*k:.0f}" viewBox="0 0 {w} {h}">{DEFS}{body}</svg>'
