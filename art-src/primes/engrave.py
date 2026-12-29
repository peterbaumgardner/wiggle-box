"""Old botanical plates: ink outline, engraver's hatching, watery tints that don't quite meet the line."""
import math, random
def hx(c): c=c.lstrip('#'); return [int(c[i:i+2],16) for i in (0,2,4)]
def mix(a,b,t): A,B=hx(a),hx(b); return '#%02x%02x%02x'%tuple(round(x+(y-x)*t) for x,y in zip(A,B))
INK='#3b2a20'
def smooth(P,n=8,closed=True):
    """(x,y) or (x,y,1)=corner -> dense polyline"""
    o=[];N=len(P);R=range(N if closed else N-1)
    for i in R:
        p1,p2=P[i],P[(i+1)%N];p0=P[(i-1)%N] if closed or i>0 else p1;p3=P[(i+2)%N] if closed or i+2<N else p2
        c1=len(p1)>2;c2=len(p2)>2;t1=(0,0) if c1 else ((p2[0]-p0[0])/2,(p2[1]-p0[1])/2);t2=(0,0) if c2 else ((p3[0]-p1[0])/2,(p3[1]-p1[1])/2)
        if c1: t1=((p2[0]-p1[0])*.9-t2[0]*.3,(p2[1]-p1[1])*.9-t2[1]*.3)
        if c2: t2=((p2[0]-p1[0])*.9-t1[0]*.3,(p2[1]-p1[1])*.9-t1[1]*.3)
        for k in range(n):
            t=k/n;a=2*t**3-3*t**2+1;b=t**3-2*t**2+t;c=-2*t**3+3*t**2;d=t**3-t**2
            o.append((a*p1[0]+b*t1[0]+c*p2[0]+d*t2[0],a*p1[1]+b*t1[1]+c*p2[1]+d*t2[1]))
    if not closed:o.append(P[-1][:2])
    return o
S=lambda *p,n=8:smooth(p,n)
def ell(cx,cy,rx,ry=None,n=44,rot=0):
    ry=ry or rx;return [(cx+rx*math.cos(a)*math.cos(rot)-ry*math.sin(a)*math.sin(rot),cy+rx*math.cos(a)*math.sin(rot)+ry*math.sin(a)*math.cos(rot)) for a in [2*math.pi*i/n for i in range(n)]]
def d(P,closed=True): return 'M'+'L'.join('%.1f %.1f'%(p[0],p[1]) for p in P)+('Z' if closed else '')
_n=[0]
def uid():_n[0]+=1;return 'e%d'%_n[0]
DEFS='''<defs><filter id="wob" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="wash" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".018 .026" numOctaves="4" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="e"/><feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .88  1.9 0 0 0 -.78" result="w"/><feComposite in="w" in2="e" operator="in" result="ww"/><feMerge><feMergeNode in="e"/><feMergeNode in="ww"/></feMerge></filter>
<filter id="washd" x="-4%" y="-8%" width="108%" height="116%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="4" seed="7" result="n"/><feColorMatrix in="n" values="0 0 0 0 .93  0 0 0 0 .78  0 0 0 0 .55  1.5 0 0 0 -.72" result="w"/><feComposite in="w" in2="SourceGraphic" operator="in" result="ww"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ww"/></feMerge></filter>
<filter id="paper" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" stitchTiles="stitch" result="f"/><feColorMatrix in="f" values="0 0 0 0 .42  0 0 0 0 .30  0 0 0 0 .16  0 0 0 .9 -.42" result="g"/><feTurbulence type="fractalNoise" baseFrequency=".0095" numOctaves="4" seed="21" stitchTiles="stitch" result="b"/><feColorMatrix in="b" values="0 0 0 0 .66  0 0 0 0 .44  0 0 0 0 .20  0 0 0 .9 -.42" result="bb"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="bb"/><feMergeNode in="g"/></feMerge></filter>
<filter id="sf" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter></defs>'''
def bbox(P): return min(p[0] for p in P),min(p[1] for p in P),max(p[0] for p in P),max(p[1] for p in P)
def hatch(P,ang=35,gap=6,w=1.5,shade=(1,1),deep=1,ink=INK,fade=.42):
    """parallel lines clipped to P that thin out towards the light; deep adds a second, crossing set in the darkest part"""
    x0,y0,x1,y1=bbox(P);cx,cy=(x0+x1)/2,(y0+y1)/2;R=math.hypot(x1-x0,y1-y0)/2+4;c=uid();m=uid();g=uid();o=f'<clipPath id="{c}"><path d="{d(P)}"/></clipPath>'
    sx,sy=shade;L=math.hypot(sx,sy) or 1;sx/=L;sy/=L
    def grad(i,a,b):return f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{cx-sx*R:.1f}" y1="{cy-sy*R:.1f}" x2="{cx+sx*R:.1f}" y2="{cy+sy*R:.1f}"><stop offset="{a}" stop-color="#000"/><stop offset="{b}" stop-color="#fff"/></linearGradient>'
    def lines(an,gp):
        a=math.radians(an);ux,uy=math.cos(a),math.sin(a);q='';k=-R
        while k<R:q+=f'M{cx-uy*k-ux*R:.1f} {cy+ux*k-uy*R:.1f}q{ux*R-uy*3:.1f} {uy*R+ux*3:.1f} {ux*2*R:.1f} {uy*2*R:.1f}';k+=gp
        return q
    o+=grad(g,fade,fade+.42)+f'<mask id="{m}" maskUnits="userSpaceOnUse" x="{x0-5}" y="{y0-5}" width="{x1-x0+10}" height="{y1-y0+10}"><rect x="{x0-5}" y="{y0-5}" width="{x1-x0+10}" height="{y1-y0+10}" fill="url(#{g})"/></mask><g clip-path="url(#{c})"><g mask="url(#{m})"><path d="{lines(ang,gap)}" stroke="{ink}" stroke-width="{w}" fill="none"/></g>'
    if deep:
        g2,m2=uid(),uid();o+=grad(g2,fade+.24,min(1,fade+.5))+f'<mask id="{m2}" maskUnits="userSpaceOnUse" x="{x0-5}" y="{y0-5}" width="{x1-x0+10}" height="{y1-y0+10}"><rect x="{x0-5}" y="{y0-5}" width="{x1-x0+10}" height="{y1-y0+10}" fill="url(#{g2})"/></mask><g mask="url(#{m2})"><path d="{lines(ang+62,gap)}" stroke="{ink}" stroke-width="{w*.85:.2f}" fill="none"/></g>'
    return o+'</g>'
def tint(P,col,op=1,dx=1.5,dy=1,f='wash'): return f'<g filter="url(#{f})" transform="translate({dx} {dy})"><path d="{d(P)}" fill="{col}" fill-opacity="{op}"/></g>'
_r=random.Random(77)
def out(P,w=3,closed=True,ink=INK):
    x0,y0,x1,y1=bbox(P)
    if min(x1-x0,y1-y0)<3 or len(P)<3:   # a filter has no room on a dead straight line: shake it by hand
        q=[]
        for a,b in zip(P,P[1:]):
            n=max(1,int(math.dist(a,b)/16));q+=[(a[0]+(b[0]-a[0])*k/n+_r.uniform(-.9,.9),a[1]+(b[1]-a[1])*k/n+_r.uniform(-.9,.9)) for k in range(n)]
        q.append(P[-1]);return f'<path d="{d(q,closed)}" fill="none" stroke="{ink}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>'
    return f'<path d="{d(P,closed)}" fill="none" stroke="{ink}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" filter="url(#wob)"/>'
def eng(P,col,ang=35,gap=6,w=1.5,shade=(1,1),line=3,deep=1,fade=.42,base='#fdf6e2',ink=INK):
    """one engraved, tinted piece. base = the paper colour under it, so pieces are solid"""
    return f'<path d="{d(P)}" fill="{base}"/>'+tint(P,col)+hatch(P,ang,gap,w,shade,deep,ink,fade)+out(P,line,ink=ink)
def taper(P,w0,w1,col=INK):
    """a line whose width runs from w0 to w1 (an engraver's stroke)"""
    n=len(P);A=[];B=[]
    for i,p in enumerate(P):
        a,b=P[max(0,i-1)],P[min(n-1,i+1)];L=math.dist(a,b) or 1;k=(w0+(w1-w0)*i/(n-1))/2;nx,ny=-(b[1]-a[1])/L*k,(b[0]-a[0])/L*k;A.append((p[0]+nx,p[1]+ny));B.append((p[0]-nx,p[1]-ny))
    return A+B[::-1]
def stroke(P,w0,w1,col=INK): return f'<path d="{d(taper(P,w0,w1))}" fill="{col}"/>'
def petal(x,y,L,W,a,col,tip=0,rib=5,shade=1,line=2.6,ink=INK,curl=0):
    """a petal or leaf from its foot (x,y): outline, tint, and long ribs running with the form"""
    c,s=math.cos(a),math.sin(a);T=lambda u,v:(x+u*c-(v+curl*u*u/L)*s,y+u*s+(v+curl*u*u/L)*c)
    if tip==0:Q=[(0,0,1),(.28,-.42),(.68,-.5),(.93,-.27),(1,0),(.93,.27),(.68,.5),(.28,.42)]
    elif tip==1:Q=[(0,0,1),(.25,-.4),(.6,-.44),(1,0,1),(.6,.44),(.25,.4)]
    else:Q=[(0,0,1),(.3,-.36),(.72,-.5),(.98,-.34),(.9,0,1),(.98,.34),(.72,.5),(.3,.36)]
    P=smooth([(*T(q[0]*L,q[1]*W),)+tuple(q[2:]) for q in Q]);cid=uid();o=f'<path d="{d(P)}" fill="#fdf6e2"/>'+tint(P,col)+f'<clipPath id="{cid}"><path d="{d(P)}"/></clipPath><g clip-path="url(#{cid})">'
    for i in range(rib):
        v=(i+.5)/rib*2-1;dark=(v*shade+1)/2
        o+=stroke([T(u*L,v*W*.5*math.sin(min(1,u*1.25+.12)*math.pi*.62)) for u in [k/12*(.42+.4*dark) for k in range(13)]],1.2+1.5*dark,.3,ink)
        o+=stroke([T((1-u)*L,v*W*.46*math.sin(min(1,(1-u)*1.1+.1)*math.pi*.62)) for u in [k/8*(.10+.16*dark) for k in range(9)]],.9+.9*dark,.2,ink)
    return o+'</g>'+out(P,line,ink=ink)
def leaf(x,y,L,W,a,col='#8fae72',curl=0,line=2.6):
    o=petal(x,y,L,W,a,col,1,0,1,line,curl=curl);c,s=math.cos(a),math.sin(a);T=lambda u,v:(x+u*c-(v+curl*u*u/L)*s,y+u*s+(v+curl*u*u/L)*c)
    P=smooth([(*T(q[0]*L,q[1]*W),)+tuple(q[2:]) for q in [(0,0,1),(.25,-.4),(.6,-.44),(1,0,1),(.6,.44),(.25,.4)]]);cid=uid()
    o+=f'<clipPath id="{cid}"><path d="{d(P)}"/></clipPath><g clip-path="url(#{cid})">'+stroke([T(u*L*.94,0) for u in [k/10 for k in range(11)]],2.4,.6)
    for i in range(1,8):
        u=i/8.6
        for sd in(-1,1):
            w=W*.42*math.sin(min(1,u*1.3+.1)*math.pi*.66);o+=stroke([T((u+k*.13)*L,sd*w*k) for k in(0,.33,.66,1)],1.5,.3)
            if sd>0:o+=stroke([T((u+.055+k*.13)*L,sd*w*k) for k in(.2,.5,.9)],1.2,.3)
    return o+'</g>'
def svg(w,h,b,k=1): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w*k:.0f}" height="{h*k:.0f}" viewBox="0 0 {w} {h}">{DEFS}{b}</svg>'
