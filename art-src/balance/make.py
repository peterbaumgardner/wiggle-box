#!/usr/bin/env python3
"""Draws every picture of the gouache jungle (python3 art-src/balance/make.py [name-part...]). Bold cut shapes without key lines,
chalky paint: each colour block B() gets a dry-brush shadow on the right, a dry light on the left, and one paint filter
over the whole picture (rough edges, streaky pigment)."""
import sys, math, random, json, re
from pathlib import Path
OUT = Path(__file__).parent; ONLY = sys.argv[1:]; _n = [0]; DF = []
DK='#12302c'; G1='#1d4a3f'; G2='#2f6b4c'; G3='#5a9150'; G4='#a3b85a'; TEAL='#2f7f78'; COR='#e76f51'; DCOR='#b8462f'; OCH='#e2a63a'; DOCH='#b57a22'; CRM='#f6e8c8'; WHT='#fdf6e4'; PINK='#f2a68c'; BRN='#8a5230'; DBR='#54301f'; TAN='#c58e55'; GRY='#8b9aa0'; DGR='#5f6f78'; PUR='#7d4fa0'; DPUR='#543072'; LPUR='#b58ccc'; INK='#23201c'; SKY='#bcd9c8'; RED='#c93f35'
def filt(i, disp, a, seed=3, bf='.025 .085'):
    return f'''<filter id="{i}" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="{seed}" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="{disp}" xChannelSelector="R" yChannelSelector="G" result="S"/>
<feTurbulence type="fractalNoise" baseFrequency="{bf}" numOctaves="4" seed="{seed+4}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 .95 0 0 0 0 .8 {a*3} 0 0 0 {-a*1.55}" result="g"/><feComposite in="g" in2="S" operator="in" result="G"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 .07 0 0 0 0 .13 0 0 0 0 .12 0 {a*1.7} 0 0 {-a*.98}" result="k"/><feComposite in="k" in2="S" operator="in" result="K"/><feMerge><feMergeNode in="S"/><feMergeNode in="G"/><feMergeNode in="K"/></feMerge></filter>'''
"""dry brush: a colour patch broken up into bristle streaks"""
DRY = '''<filter id="d" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".018 .16" numOctaves="3" seed="8" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 -3.9" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="3"/><feComposite in2="m" operator="in"/></filter>'''
BASE = filt('p', 5, .42) + filt('q', 3, .34, 9, '.03 .14') + filt('w', 7, .55, 5, '.005 .045').replace('.07 0 0 0 0 .13 0 0 0 0 .12','.1 0 0 0 0 .35 0 0 0 0 .3') + DRY
def P(d, fill, sh=(), tf='', dark=.28, lite=.3):
    """a painted shape. sh: [(path, fill or -colour,width, opacity[, 'd' = dry brush])] cut to it. dark/lite: the painted shadow and light"""
    _n[0] += 1; i = f'c{_n[0]}'; t = f' transform="{tf}"' if tf else ''
    f = fill
    if '>' in fill: a, b = fill.split('>'); f = f'url(#g{i})'; DF.append(f'<linearGradient id="g{i}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>')
    s = f'<g{t}><clipPath id="{i}"><path d="{d}"/></clipPath><path d="{d}" fill="{f}"/><g clip-path="url(#{i})">'
    if dark: s += f'<g filter="url(#d)"><path d="{d}" fill="none" stroke="#0e2a2a" stroke-width="34" opacity="{dark}" transform="translate(10,11)"/></g>'
    for q in sh:
        a, b, c = q[:3]; e = ' filter="url(#d)"' if len(q) > 3 else ''
        s += f'<path d="{a}" fill="{b}" opacity="{c}"{e}/>' if b[0] != '-' else f'<path d="{a}" fill="none" stroke="{b[1:].split(",")[0]}" stroke-width="{b.split(",")[1]}" opacity="{c}" stroke-linecap="round" stroke-linejoin="round"{e}/>'
    if lite: s += f'<g filter="url(#d)"><path d="{d}" fill="none" stroke="#fff3d0" stroke-width="16" opacity="{lite}" transform="translate(-3,-3)"/></g>'
    return s + '</g></g>'
def F(d, c, o=1): return f'<path d="{d}" fill="{c}" opacity="{o}"/>'
def ln(d, w=5, c=INK, o=1): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>'
def G(tf, *b): return f'<g transform="{tf}">' + ''.join(b) + '</g>'
def E(cx, cy, rx, ry=None): ry = ry or rx; return f'M{cx-rx},{cy}A{rx},{ry} 0 1 1 {cx+rx},{cy}A{rx},{ry} 0 1 1 {cx-rx},{cy}Z'
def R(x, y, w, h, r=0): return f'M{x+r},{y}H{x+w-r}Q{x+w},{y} {x+w},{y+r}V{y+h-r}Q{x+w},{y+h} {x+w-r},{y+h}H{x+r}Q{x},{y+h} {x},{y+h-r}V{y+r}Q{x},{y} {x+r},{y}Z'
def bez(p, n=30):
    o = []
    for k in range(0, len(p)-1, 3):
        a, b, c, d = p[k:k+4]
        for i in range(n + (k+4 >= len(p))): t = i/n; u = 1-t; o.append(tuple(u**3*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t**3*d[j] for j in (0, 1)))
    return o
def poly(p): return 'M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in p) + 'Z'
def tube(pts, w):
    """a limb of changing width: w(t) along sampled points, round ends"""
    n = len(pts); L = []; Rr = []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i-1)], pts[min(n-1, i+1)]; dx, dy = b[0]-a[0], b[1]-a[1]; l = math.hypot(dx, dy) or 1; h = w(i/(n-1))/2; L.append((x-dy/l*h, y+dx/l*h)); Rr.append((x+dy/l*h, y-dx/l*h))
    x, y = pts[-1]; a = pts[-2]; an = math.atan2(y-a[1], x-a[0]); h = w(1)/2; cap = [(x+math.cos(an+math.pi/2-k*math.pi/8)*h, y+math.sin(an+math.pi/2-k*math.pi/8)*h) for k in range(1, 8)]
    return poly(L + cap + Rr[::-1])
EY = {}
def eyes(nm, w, h, *e, lid=CRM): EY[nm] = ([[round(x/w, 4), round(y/h, 4), round(r/w, 4)] for x, y, r in e], lid); return ''.join(F(E(x+1, y+2, r*1.08), INK, .35) + F(E(x, y, r), WHT) for x, y, r in e)
def smile(x, y, w, d=.5, c=INK, k=5): return ln(f'M{x-w},{y}Q{x},{y+w*d*2} {x+w},{y}', k, c)
def cheek(x, y, r, c=COR): return F(E(x, y, r, r*.72), c, .55)
def raw(name, w, h, body, defs): (OUT / (name + '.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{defs}</defs>{body}</svg>')
def svg(name, w, h, body, f='p'):
    d = ''.join(DF); DF.clear()
    if ONLY and not any(o in name for o in ONLY): return
    raw(name, w, h, f'<g filter="url(#{f})">{body}</g>' if f else body, BASE + d)

# ---------------------------------------------------------------- the animals (feet at the bottom middle)
def monkey(nm, pose):
    """pose: sit, joy (arms up), eek (holding on, wide eyes), eat (fat tummy, banana)"""
    w, h = 300, 330; b = P(tube(bez([(196, 280), (270, 290), (300, 200), (252, 160), (230, 142), (214, 168), (236, 178)]), lambda t: 20-6*t), BRN)
    fat = pose == 'eat'; k = 1.22 if fat else 1
    b += P(E(150, 236, 62*k, 74), BRN, [(E(142, 246, 40*k, 54), TAN, 1)])
    for m in (1, -1): b += G(f'translate(150,0) scale({m},1)', P(tube(bez([(38*k, 262), (96*k, 214), (112*k, 280), (70*k, 304)]), lambda t: 38-6*t), BRN), P('M44,298C60,288 104,292 112,306C114,322 60,324 44,318Z', TAN, [('M96,298V316M82,298V318', '-'+BRN+',3', .7)]))
    arms = {'sit': [(56, 196), (104, 210), (96, 262), (58, 268)], 'joy': [(50, 196), (110, 196), (120, 120), (104, 66)], 'eek': [(50, 200), (86, 210), (70, 176), (34, 160)], 'eat': [(56, 196), (104, 200), (84, 226), (30, 196)]}[pose]
    A = ''.join(G(f'translate(150,0) scale({m},1)', P(tube(bez(arms), lambda t: 30-5*t), BRN), P(E(arms[-1][0], arms[-1][1], 17), TAN)) for m in (1, -1))
    if pose in ('sit', 'joy'): b += A
    b += ''.join(P(E(150+m*78, 106, 27, 30), BRN, [(E(150+m*78, 108, 15, 18), PINK, 1)]) for m in (1, -1))
    b += P('M150,28C206,28 232,66 230,110C228,158 196,186 150,186C104,186 72,158 70,110C68,66 94,28 150,28Z', BRN, [('M150,20L140,64L160,60Z', DBR, .8)]) + P('M150,82C168,56 212,66 208,104C206,126 198,130 196,144C190,168 172,176 150,176C128,176 110,168 104,144C102,130 94,126 92,104C88,66 132,56 150,82Z', CRM, dark=.14)
    b += P('M130,34C126,10 144,4 148,18C152,0 172,2 166,24C178,14 186,26 172,40Z', DBR, dark=0)
    r = 21 if pose == 'eek' else 17; b += eyes(nm, w, h, (126, 108, r), (174, 108, r), lid=TAN) + F(E(143, 134, 4, 3), DBR) + F(E(157, 134, 4, 3), DBR) + cheek(108, 138, 12) + cheek(192, 138, 12)
    b += {'sit': smile(150, 148, 19), 'joy': P('M122,144Q150,150 178,144Q176,174 150,174Q124,174 122,144Z', DCOR, [('M118,140Q150,152 182,140V152H118Z', WHT, 1)], dark=0, lite=0), 'eek': F(E(150, 156, 11, 13), DBR), 'eat': F(E(150, 152, 14, 9), DBR)}[pose]
    if pose in ('eek', 'eat'): b += A
    if pose == 'eat': b += G('translate(150,176) rotate(-18)', P('M-10,-6C20,16 60,12 78,-20C88,-22 90,-14 86,-8C72,34 16,44 -14,14Z', '#f2c33e', [('M0,6C30,24 60,14 80,-12', '-'+DOCH+',4', .7)]))
    svg(nm, w, h, b)
for p, n in (('sit', 'monkey'), ('joy', 'monkey_joy'), ('eek', 'monkey_eek'), ('eat', 'monkey_eat')): monkey(n, p)
def sloth(nm, pose):
    w, h = 320, 300; c = '#a89478'; dk = '#7d6a52'; hug = pose == 'eek'; b = ''
    b += P('M160,60C246,60 276,150 268,220C262,276 214,292 160,292C106,292 58,276 52,220C44,150 74,60 160,60Z', c, [(E(160, 232, 62, 58), '#d8c6a2', 1), (''.join(f'M{x},{y}l-8,26' for x, y in ((78, 150), (96, 190), (74, 214), (240, 160), (226, 200), (246, 226), (110, 250), (212, 252))), '-'+dk+',5', .6)])
    for m in (1, -1):
        b += G(f'translate(160,0) scale({m},1)', P(tube(bez([(80, 250), (128, 256), (126, 290), (84, 284)]), lambda t: 42-10*t), dk), *[P(f'M{80-i*3},{270+i*7}C{66},{268+i*7} {56},{274+i*7} {50},{284+i*5}C{60},{280+i*6} {70},{280+i*7} {82},{280+i*7}Z', CRM, dark=0) for i in range(3)])
        arm = [(86, 150), (136, 170), (110, 220), (40, 214)] if hug else [(84, 146), (150, 140), (150, 70), (122, 20)] if pose == 'joy' else [(86, 150), (150, 170), (140, 230), (112, 250)]
        tip = arm[-1]; an = -170 if hug else -70 if pose == 'joy' else 120
        b += G(f'translate(160,0) scale({m},1)', P(tube(bez(arm), lambda t: 46-14*t), c, [(''.join(f'M{x},{y}l6,18' for x, y in ((110, 160), (126, 190))), '-'+dk+',5', .5)]), G(f'translate({tip[0]},{tip[1]}) rotate({an})', *[P(f'M0,{-10+i*10-5}C14,{-12+i*10} 28,{-10+i*10} 36,{i*10-2}C26,{-3+i*10} 12,{i*10} 0,{-10+i*10+5}Z', CRM, dark=0) for i in range(3)]))
    b += P('M160,24C216,24 238,60 234,96C230,136 200,154 160,154C120,154 90,136 86,96C82,60 104,24 160,24Z', '#b8a484') + P('M160,46C204,42 222,68 218,96C214,130 188,142 160,142C132,142 106,130 102,96C98,68 116,42 160,46Z', '#ecdcb8', dark=.12)
    for m in (1, -1): b += G(f'translate(160,0) scale({m},1)', P('M10,82C20,64 46,66 62,104C50,116 20,108 10,96Z', dk, dark=0, lite=0))
    b += eyes(nm, w, h, (134, 90, 15 if not hug else 18), (186, 90, 15 if not hug else 18), lid=dk) + P('M146,106C150,98 170,98 174,106C172,118 164,120 160,120C156,120 148,118 146,106Z', DBR, dark=0, lite=0) + (smile(160, 122, 24) if not hug else F(E(160, 132, 9, 8), DBR)) + cheek(114, 118, 10) + cheek(206, 118, 10)
    b += P('M118,40C110,12 136,10 140,28C146,4 170,4 168,28C182,12 202,20 194,42C170,32 142,32 118,40Z', G3, [('M130,34L126,20M156,30L156,12M182,34L188,22', '-'+G1+',3', .7)], dark=.1); svg(nm, w, h, b)
for p, n in (('sit', 'sloth'), ('joy', 'sloth_joy'), ('eek', 'sloth_eek')): sloth(n, p)
def ele(nm, pose):
    w, h = 460, 420; c = '#8fa3ad'; b = P(tube(bez([(404, 210), (440, 220), (440, 270), (430, 300)]), lambda t: 14-6*t), c) + F(E(430, 306, 9, 15), DBR)
    for x in (196, 330): b += P(R(x, 270, 66, 138, 22), '#73868f')
    b += P('M150,150C200,96 360,90 408,170C440,240 420,320 380,340H190C140,330 120,220 150,150Z', c, [('M180,330C220,300 340,300 390,330V360H170Z', '#73868f', .8)])
    for x in (158, 296): b += P(R(x, 268, 74, 146, 24), c, [(''.join(E(x+16+i*20, 408, 9, 11) for i in range(3)), CRM, 1)])
    b += P('M186,120C240,104 330,104 384,128L392,214C340,240 230,238 182,214Z', COR, [('M180,200C240,226 340,226 396,200V240H180Z', OCH, 1), ('M176,206C240,232 340,232 398,206', '-'+DCOR+',5', .8)] + [(E(x, 160, 11), OCH, .95) for x in (226, 280, 334)]) + ''.join(P(E(x, y, 7), OCH, dark=.1) for x, y in ((190, 222), (222, 232), (256, 236), (290, 237), (324, 235), (358, 228), (386, 220)))
    tr = {'idle': [(74, 200), (40, 260), (60, 330), (36, 350), (20, 358), (8, 340), (14, 326)], 'up': [(72, 190), (20, 210), (0, 130), (34, 84), (48, 62), (70, 60), (74, 44)], 'achoo': [(74, 200), (30, 220), (10, 214), (0, 214)]}[pose]; tr = tr if len(tr) % 3 == 1 else tr
    b += P('M118,72C178,60 214,104 206,168C200,226 156,250 110,244C62,240 34,204 40,156C46,108 72,80 118,72Z', c) + P(tube(bez(tr), lambda t: 58-30*t), c, [(''.join(f'M{x-24:.0f},{y:.0f}Q{x:.0f},{y+8:.0f} {x+24:.0f},{y-2:.0f}' for x, y in bez(tr)[8::7]), '-#6b7d86,4', .6)])
    b += P('M176,96C236,60 290,110 276,176C266,232 214,250 182,214C160,186 156,120 176,96Z', '#a9bac2', [('M190,116C232,96 262,126 254,174C246,212 214,220 196,200C180,176 176,136 190,116Z', PINK, .9)], tf='rotate(-12 200 160)' if pose == 'achoo' else '')
    if pose == 'up': b += P('M62,214C70,236 104,242 118,224Q100,214 62,214Z', DCOR, dark=0)
    else: b += ln('M72,222Q92,236 114,224', 6)
    b += P('M66,206C50,226 34,232 22,226C40,220 48,208 52,194Z', WHT, dark=.1) + eyes(nm, w, h, (96, 146, 17), lid=c) + (ln('M70,122Q88,108 110,120', 7) if pose != 'achoo' else ln('M70,112L112,128', 8)) + cheek(120, 190, 16) + P('M104,78C104,52 124,56 122,72C134,48 152,58 142,76Z', DBR, dark=0); svg(nm, w, h, b)
for p, n in (('idle', 'ele'), ('up', 'ele_up'), ('achoo', 'ele_achoo')): ele(n, p)
def toucan(nm, pose):
    w, h = 300, 290; b = P('M178,214C200,250 212,270 208,284L176,280L160,240Z', INK) + P('M170,214C186,250 190,270 180,288L156,276L146,236Z', DK)
    b += P('M150,96C214,92 236,150 222,200C212,240 180,256 146,250C104,244 86,206 92,162C98,122 116,98 150,96Z', '#2a2b33', [('M112,118C146,118 160,150 152,186C140,204 110,200 98,180C96,150 98,128 112,118Z', WHT, 1), ('M96,180C110,204 140,206 154,186L150,202C134,214 108,212 98,196Z', COR, 1)])
    wing = 'M176,140C220,130 250,96 262,54C284,110 262,190 196,214C170,196 162,156 176,140Z' if pose == 'fly' else 'M168,136C206,136 226,172 214,226C190,230 160,200 156,166C156,148 160,138 168,136Z'
    if pose == 'fly': b = P('M120,150C70,140 50,100 46,58C10,120 40,190 104,206Z', '#1c1d24') + b
    b += P(wing, '#1c1d24', [('M184,160C200,172 206,196 204,216M176,170C188,186 192,200 192,214', '-'+TEAL+',6', .9)])
    b += P('M120,44C160,30 192,60 186,102C180,136 146,142 122,134C96,124 84,64 120,44Z', '#2a2b33', [('M116,60C146,56 160,80 152,108C142,130 118,130 106,118C98,96 102,68 116,60Z', WHT, 1)])
    bk = 'M112,66C74,34 10,50 4,106C2,122 10,128 16,118C30,100 70,106 108,108Z'
    if pose == 'fly': b += P('M108,100C70,104 40,120 30,148C50,150 90,132 116,120Z', DOCH) + P(bk, OCH, [('M112,60C60,40 20,60 8,110L-10,60L100,20Z', '#f3c553', 1), ('M4,94C10,120 0,140 20,140V90Z', INK, .95), ('M96,60L104,110H130V50Z', COR, 1)], tf='rotate(8 110 90)')
    else: b += P('M112,66C74,34 10,50 4,106C2,132 10,138 16,128C36,116 80,128 114,120Z', OCH, [('M112,60C60,40 20,60 8,100C40,80 80,84 116,88V40Z', '#f3c553', 1), ('M-4,100C14,104 20,120 12,142H-10Z', INK, .95), ('M98,54L106,124H130V50Z', COR, 1), ('M16,112C40,98 80,106 114,106', '-'+DBR+',4', .8)])
    b += F(E(134, 84, 23), TEAL) + eyes(nm, w, h, (134, 84, 15), lid=TEAL)
    if pose != 'fly': b += ln('M138,248V272M138,272L122,280M138,272L152,280M170,246V270M170,270L154,278M170,270L184,278', 7, OCH)
    svg(nm, w, h, b)
toucan('toucan', 'sit'); toucan('toucan_fly', 'fly')
def tort(nm, shy):
    w, h = 300, 220; c = '#b9b06a'; b = ''.join(P(R(x, 160, 48, 54, 18), c, [(''.join(E(x+12+i*13, 212, 6) for i in range(3)), CRM, .9)]) for x in (76, 200))
    if not shy: b += P(tube(bez([(90, 160), (50, 170), (50, 130), (56, 104)]), lambda t: 40-2*t), c) + P(E(56, 92, 40, 34), c) + eyes(nm, w, h, (48, 84, 13), lid=c) + smile(36, 104, 13) + cheek(70, 104, 9)
    else: b += eyes(nm, w, h, (76, 150, 12), lid=DBR)
    s = 'M52,166C48,90 100,40 166,40C236,40 284,94 276,166C220,186 110,186 52,166Z'; sh = [('M166,30V180M100,60L128,116V180M232,60L204,116V180M50,120L128,116H204L280,120', '-'+DBR+',9', .75), ('M128,116L140,70H192L204,116L190,150H142Z', OCH, .75), ('M56,120L112,72L122,112L118,150Z', OCH, .35), ('M276,120L222,72L212,112L214,150Z', OCH, .35), ('M44,152C110,176 220,176 286,152V190H44Z', DOCH, .8)]
    b += P(s, BRN, sh) 
    if shy: b += F('M58,140C66,128 92,130 98,146C96,164 66,166 58,158Z', INK, .85) + eyes(nm, w, h, (78, 148, 9), lid=INK)
    svg(nm, w, h, b)
tort('tort', 0); tort('tort_shy', 1)
def frogg(nm, up):
    w, h = 200, 180; c = RED; b = ''
    for m in (1, -1): b += G(f'translate(100,0) scale({m},1)', P('M30,110C80,84 96,130 78,160C70,176 30,176 24,164Z', '#2c5fa8', [(E(66, 130, 8), INK, .6)]), P('M26,130C40,140 40,164 52,172H20Z' if not up else 'M26,110C60,100 78,60 80,24L64,26C60,60 40,80 20,86Z', '#2c5fa8'))
    b += P('M100,50C146,50 160,90 154,126C148,160 126,172 100,172C74,172 52,160 46,126C40,90 54,50 100,50Z', c, [(E(x, y, r), INK, .8) for x, y, r in ((70, 76, 6), (132, 80, 7), (118, 62, 5), (84, 60, 4), (142, 110, 5), (58, 108, 5))] + [(E(100, 146, 30, 26), PINK, .9)]) + P(E(70, 50, 23), c) + P(E(130, 50, 23), c) + eyes(nm, w, h, (70, 48, 15), (130, 48, 15), lid=c) + smile(100, 104, 28, .4); svg(nm, w, h, b, 'q')
frogg('frog', 0); frogg('frog_up', 1)

# ---------------------------------------------------------------- fruit and things to weigh
b = P('M112,96C60,70 40,40 44,6C70,22 80,30 88,44C84,20 92,4 112,-6C122,14 124,28 122,44C130,26 148,14 172,14C170,48 150,78 126,96Z', G3, [('M112,96C90,70 70,40 50,12M116,96C112,60 110,30 112,0M122,96C136,70 150,40 168,18', '-'+G1+',5', .7)], tf='translate(0,8)') + P('M108,92C158,92 180,134 178,184C176,238 150,268 108,268C66,268 40,238 38,184C36,134 58,92 108,92Z', OCH, [('M20,130L160,270M40,96L200,240M80,80L220,200M0,180L110,290M200,130L60,270M180,96L16,240M140,80L0,200M220,180L110,290', '-'+DOCH+',6', .85)] + [(E(x, y, 5), DBR, .7) for x, y in ((80, 130), (108, 154), (136, 130), (80, 180), (108, 206), (136, 180), (164, 156), (54, 156), (54, 206), (164, 206), (80, 232), (136, 232))])
b += eyes('pine', 216, 280, (86, 172, 16), (130, 172, 16), lid=OCH) + smile(108, 200, 13) + cheek(66, 196, 9) + cheek(150, 196, 9); svg('pine', 216, 280, b)
b = P(E(92, 96, 78, 76), BRN, [(''.join(f'M{x},{y}l{8 if x < 92 else -8},24' for x, y in ((40, 60), (60, 40), (120, 40), (144, 70), (30, 100), (150, 110), (50, 130), (130, 138), (92, 146), (92, 32), (76, 60), (112, 62))), '-'+TAN+',5', .7)]) + eyes('coco', 184, 180, (70, 84, 14), (114, 84, 14), lid=BRN) + F(E(92, 116, 11, 13), DBR) + cheek(52, 108, 9) + cheek(132, 108, 9); svg('coco', 184, 180, b)
b = P('M6,60C10,130 60,172 96,172C132,172 180,130 186,60Z', BRN, [('M20,60C28,120 66,156 96,156C126,156 166,120 172,60Z', WHT, 1), (E(96, 62, 62, 26), '#dfe8dc', 1)], dark=.15) + ln('M100,66L140,0', 9, COR) + ln('M100,66L140,0', 3, WHT); svg('coco_cup', 192, 178, b)
b = P('M14,96C8,60 60,30 128,34C204,38 252,64 250,106C248,152 196,176 128,174C60,172 20,140 14,96Z', G2, [('M40,50C24,80 24,126 44,156M84,34C66,70 66,136 86,176M132,28C126,70 126,140 132,180M178,34C190,70 190,140 176,176M220,52C238,80 236,126 214,158', '-'+G4+',11', .9)]) + P('M248,96C262,92 266,82 276,80L280,90C270,98 262,108 250,112Z', G1, dark=0) + eyes('melon', 284, 184, (100, 96, 17), (152, 96, 17), lid=G2) + P('M106,122Q126,130 146,122Q142,146 126,146Q110,146 106,122Z', COR, dark=0, lite=0) + cheek(76, 122, 11) + cheek(176, 122, 11); svg('melon', 284, 184, b)
b = P('M70,16L92,14L96,44C150,60 176,96 192,150C196,164 184,168 176,160C150,124 120,108 84,100C64,92 58,60 70,16Z', '#f0bd3a', [('M84,40C120,70 160,100 184,156', '-'+DOCH+',5', .7)]) + P('M66,18L88,12L92,46C120,90 122,140 104,190C100,204 86,204 82,192C84,140 60,110 50,80C46,60 54,44 66,40Z', '#f6cd4e', [('M74,46C96,90 104,140 94,194', '-'+DOCH+',5', .7)]) + P('M62,22L84,14L84,44C70,90 50,130 22,156C10,164 2,154 8,144C28,110 36,80 44,56C50,44 56,40 62,42Z', '#f0bd3a', [('M68,46C52,90 36,120 12,150', '-'+DOCH+',5', .7)]) + P('M62,24C62,10 70,2 90,4L94,22Z', DBR, dark=0) + eyes('banana', 200, 206, (76, 90, 11), (102, 92, 11), lid='#f6cd4e') + smile(90, 110, 9); svg('banana', 200, 206, b)
b = P('M16,206C60,150 60,90 120,40C160,8 200,4 222,8C222,60 196,120 146,156C104,184 60,180 16,206Z', COR, [('M120,20C160,0 230,-10 240,60L170,100Z', OCH, .95), ('M60,140L110,150M84,106L140,120M114,74L170,86M148,44L200,54', '-'+DCOR+',5', .5), ('M90,170L70,140L84,164ZM170,130L140,110L160,138Z', WHT, .9)]) + ln('M4,220C60,160 120,100 212,18', 6, CRM); svg('feather', 230, 226, b)
b = P(E(90, 100, 72), OCH, [(E(70, 78, 30, 22), '#f8d879', .9, 'd'), (E(90, 100, 56), '-'+DOCH+',4', .55)]) + P('M90,34C80,10 50,6 36,16C44,34 66,42 88,38ZM90,34C98,8 128,2 146,14C138,34 112,44 92,38Z', G3, [('M88,36L46,20M94,34L136,18', '-'+G1+',3', .7)], dark=.1) + f'<text x="90" y="134" font-family="Spicy Rice" font-size="96" text-anchor="middle" fill="{DBR}">1</text>'; svg('coin', 180, 180, b, 'q')
def crate(nm, op):
    w, h = 240, 250; b = ''
    if op: b += P('M24,96L6,20L214,2L222,84Z', DPUR, [('M20,60L216,40', '-'+PUR+',10', .8)]) + F('M30,100H212V160H30Z', '#1d0f28')
    b += P(R(18, 70 if not op else 104, 204, 172 if not op else 138, 8), PUR, [(R(18, 116, 204, 34), '#1d0f28', 1 if not op else 0)] + [(f'M18,{y}H222', '-'+DPUR+',7', .9) for y in ((116, 150, 198) if not op else (150, 198))])
    b += ''.join(P(R(x, 64 if not op else 100, 28, 182 if not op else 146, 5), LPUR, [(E(x+14, y, 5), DPUR, 1) for y in (92, 134, 174, 226)], dark=.18) for x in (14, 198)) + P(R(8, 58 if not op else 98, 224, 26, 6), LPUR, dark=.2)
    if not op: b += eyes(nm, w, h, (98, 133, 14), (142, 133, 14), lid='#1d0f28') + P(R(82, 164, 76, 66, 8), CRM, dark=.1) + f'<text x="120" y="214" font-family="Spicy Rice" font-size="62" text-anchor="middle" fill="{DPUR}">x</text>'
    b += P('M60,60C50,30 80,24 92,56ZM150,58C150,26 184,26 172,60Z', G3, dark=.1) if not op else ''
    svg(nm, w, h, b, 'q')
crate('crate', 0); crate('crate_open', 1)

# ---------------------------------------------------------------- the scale: bough, baskets, stump, rock, log, snake
b = P('M0,70C60,48 140,62 220,54C330,42 420,64 540,54C640,46 740,60 860,50C930,46 980,58 1000,64V128C940,140 880,126 800,134C700,144 600,126 500,136C400,146 300,128 200,138C120,144 60,130 0,134Z', BRN, [('M0,78C200,60 420,84 620,66C760,58 900,70 1000,72', '-'+TAN+',12', .55, 'd'), ('M20,112C200,124 380,104 560,118C720,126 860,108 990,116', '-'+DBR+',7', .6), ('M60,96C160,90 240,100 340,94M460,100C560,92 640,104 760,96M820,92C880,96 920,88 980,96', '-'+DBR+',5', .5), (E(330, 104, 22, 12), DBR, .7), (E(330, 104, 12, 6), TAN, .9), (E(700, 98, 18, 10), DBR, .7), (E(700, 98, 9, 5), TAN, .9)])
for x, s, fl_ in ((90, 1, 1), (236, .8, -1), (420, .9, 1), (606, .8, -1), (788, 1, 1), (926, .8, -1)): b += G(f'translate({x},62) scale({s*fl_},{s})', P('M0,0C-6,-30 14,-52 46,-56C48,-26 30,-4 0,0Z', G3, [('M2,-2L40,-50', '-'+G1+',4', .6)], dark=.12), P('M0,0C-28,-6 -44,-26 -44,-48C-18,-46 0,-28 0,0Z', G4, [('M0,-2L-38,-42', '-'+G2+',4', .6)], dark=.12))
svg('bough', 1000, 200, b)
def weave(W, H, y0=0):
    s = ''
    for r in range(y0, H, 26):
        for x in range(-40 + (r//26 % 2)*26, W+40, 52): s += f'M{x},{r+4}q26,-8 48,0v16q-22,8 -48,0z'
    return s
b = P('M10,42C80,20 400,20 470,42L452,86H28Z', DBR, [('M10,56C100,36 380,36 470,56', '-'+BRN+',8', .8)], dark=.1); svg('bas_back', 480, 90, b, 'q')
b = P('M6,34C60,58 420,58 474,34C470,110 420,176 350,190C280,200 200,200 130,190C60,176 10,110 6,34Z', TAN, [(weave(480, 220, 20), BRN, .55), ('M6,150C120,200 360,200 474,150V220H0Z', DBR, .4, 'd')]) + P('M4,24C70,54 410,54 476,24C486,40 480,54 470,58C400,82 80,82 10,58C0,54 -4,40 4,24Z', OCH, [(''.join(f'M{x},{30}l-14,48' for x in range(20, 480, 26)), '-'+DOCH+',6', .8)]) + ''.join(P(d, c, dark=.1) for d, c in (('M222,64C214,40 240,34 246,52C258,34 280,46 266,66Z', COR), ('M236,70L252,70L244,92Z', DCOR))); svg('bas_front', 480, 204, b, 'q')
b = P('M96,30C84,150 100,260 60,360C40,400 20,420 0,440H330C300,424 280,400 268,360C240,260 250,140 236,30C200,14 130,14 96,30Z', '#6d4229', [('M120,40C112,160 130,260 100,380M160,36C156,160 176,280 160,420M206,40C206,160 214,280 240,400', '-'+DBR+',8', .6), ('M104,60C98,160 112,240 82,340', '-'+TAN+',14', .5, 'd'), ('M20,440C60,400 80,390 90,440ZM240,440C250,390 290,400 320,440Z', G2, 1)]) + F(E(172, 214, 26, 34), INK, .85) + P('M96,34C60,20 40,-4 34,-20L72,-24C84,0 110,10 130,20ZM236,34C272,20 292,-4 298,-20L260,-24C248,0 222,10 202,20Z', '#6d4229', tf='translate(0,24)')
b += eyes('stump', 330, 440, (162, 208, 9), (184, 208, 9), lid=INK) + P('M70,420C60,390 90,380 98,404C110,380 140,392 126,424ZM240,428C230,404 252,392 262,412C276,394 298,408 286,432Z', G3, dark=.12) + P('M286,300C330,290 352,310 350,326C330,336 296,330 282,318Z', COR, [(E(310, 308, 6, 4), CRM, 1), (E(330, 316, 5, 4), CRM, 1)], tf='translate(-52,8)'); svg('stump', 356, 440, b)
b = P('M10,220C20,150 60,110 100,60C120,30 180,20 210,56C260,110 310,150 316,220Z', '#7f8f8c', [('M100,64C120,110 90,160 110,220M200,60C190,110 230,160 216,220', '-'+DGR+',7', .6), ('M100,60C60,110 30,150 20,200', '-'+CRM+',14', .4, 'd'), ('M90,70C120,40 190,40 220,70C200,90 180,72 160,90C140,74 110,92 90,70Z', G3, 1), ('M0,206C60,190 90,210 140,200C200,190 260,214 326,196V230H0Z', G2, 1)]) + eyes('rock', 326, 226, (138, 130, 15), (184, 130, 15), lid='#7f8f8c') + smile(161, 158, 15); svg('rock', 326, 226, b)
b = P('M30,30C200,18 400,34 600,24C760,18 900,30 976,26C996,40 996,96 976,112C820,122 640,108 480,118C300,124 160,110 28,116C4,100 6,46 30,30Z', '#9b6236', [('M30,46C260,32 520,52 970,40', '-'+TAN+',12', .6, 'd'), ('M40,82C240,72 400,92 640,82C780,78 880,90 960,84M60,62C200,56 320,70 460,62M560,64C700,58 800,70 920,62', '-'+DBR+',5', .55)]) + P(E(972, 69, 24, 43), TAN, [(E(972, 69, 16, 30), '-'+BRN+',4', .9), (E(972, 69, 7, 14), '-'+BRN+',4', .9)], dark=.1) + P('M150,26C140,6 170,-2 176,16C190,0 210,10 200,26ZM770,24C760,4 790,-4 796,14C810,-2 830,8 820,24Z', G3, dark=.1, tf='translate(0,6)'); svg('log', 1000, 128, b)
def snakehead(nm, op):
    b = P('M150,40C110,10 40,8 16,44C4,70 30,96 70,96C110,96 130,84 150,82Z', G4, [('M150,40C110,16 60,14 30,36L60,50H150Z', G3, .8)]) + eyes(nm, 150, 110, (66, 40, 14), lid=G4) + (ln('M14,64Q40,82 84,76', 5) if not op else P('M10,60C30,84 60,86 88,78C70,104 26,100 10,60Z', DCOR, dark=0)) + ln('M10,64L-8,74M-8,74L-18,70M-8,74L-14,84', 4, COR) + cheek(92, 66, 10); svg(nm, 150, 110, G('translate(0,0)', b), 'q')
snakehead('snake', 0); snakehead('snake_sing', 1)
b = P('M0,14C30,10 60,14 80,12V72C50,76 30,70 0,74Z', G4, [('M0,10H80V34H0Z', G3, .8), ('M0,76H80V62H0Z', CRM, .8), (E(40, 20, 13, 9), COR, .95)], dark=.1); svg('snake_b0', 80, 84, b, 'q')
b = P('M0,14C30,10 60,14 80,12V72C50,76 30,70 0,74Z', OCH, [('M0,10H80V34H0Z', DOCH, .7), ('M0,76H80V62H0Z', CRM, .8), (E(40, 20, 13, 9), TEAL, .95)], dark=.1); svg('snake_b1', 80, 84, b, 'q')
b = P('M0,12C50,10 90,24 128,44C90,58 50,74 0,74Z', G4, [('M0,10C50,8 90,24 128,42L60,40H0Z', G3, .8), ('M60,10L70,80M86,14L92,70', '-'+COR+',8', .9)], dark=.1); svg('snake_t', 130, 84, b, 'q')
def sign(nm, t, c): svg(nm, 150, 180, P(R(66, 100, 18, 80, 5), BRN) + P('M18,14C60,6 110,10 134,16C142,40 140,80 132,104C100,112 46,110 16,102C8,76 10,40 18,14Z', c, [('M18,14C60,6 110,10 134,16C142,40 140,80 132,104C100,112 46,110 16,102C8,76 10,40 18,14Z', '-'+CRM+',7', .9)]) + f'<text x="75" y="88" font-family="Spicy Rice" font-size="86" text-anchor="middle" fill="{WHT}">{t}</text>', 'q')
sign('s_eq', '=', G2); sign('s_ne', '≠', DCOR) if False else None
b = P(R(66, 100, 18, 80, 5), BRN) + P('M18,14C60,6 110,10 134,16C142,40 140,80 132,104C100,112 46,110 16,102C8,76 10,40 18,14Z', DCOR, [('M18,14C60,6 110,10 134,16C142,40 140,80 132,104C100,112 46,110 16,102C8,76 10,40 18,14Z', '-'+CRM+',7', .9)]) + ln('M42,46H108M42,72H108M92,28L58,90', 13, WHT); svg('s_ne', 150, 180, b, 'q')

# ---------------------------------------------------------------- the jungle
def leafy(seed, n, W, H, cols, base):
    random.seed(seed); s = ''
    for i in range(n):
        x, y, a, L = base(i, n); c = random.choice(cols); w = L*random.uniform(.16, .26); s += G(f'translate({x:.0f},{y:.0f}) rotate({a:.0f})', P(f'M0,0C{-w},{-L*.3} {-w},{-L*.75} 0,{-L}C{w},{-L*.75} {w},{-L*.3} 0,0Z', c, [(f'M0,0V{-L}', '-'+(G1 if c != G1 else DK)+',5', .7), (''.join(f'M0,{-L*k/8:.0f}l{w:.0f},{-L*.09:.0f}M0,{-L*k/8:.0f}l{-w:.0f},{-L*.09:.0f}' for k in range(1, 8)), '-'+DK+',3', .35)], dark=.2))
    return s
def monst(x, y, s, a, c):
    """a big split leaf"""
    pts = 'M0,0C-20,-20 -80,-10 -110,-50L-60,-46C-90,-60 -130,-80 -132,-116L-74,-86C-100,-110 -124,-150 -112,-180L-60,-122C-74,-160 -76,-200 -50,-226L-26,-150C-20,-190 -8,-220 6,-236C22,-216 30,-190 34,-150L62,-222C86,-190 82,-156 68,-120L120,-172C128,-140 104,-106 80,-84L136,-106C130,-74 94,-56 66,-44L112,-42C84,-8 24,-20 0,0Z'
    return G(f'translate({x},{y}) rotate({a}) scale({s})', P(pts, c, [('M0,0L4,-220M2,-50L-90,-52M2,-50L90,-44M3,-90L-104,-108M3,-90L108,-100M4,-124L-84,-160M4,-124L92,-152', '-'+(G4 if c != G4 else G2)+',5', .7)], dark=.3))
def palm(x, y, s, a, c): return G(f'translate({x},{y}) rotate({a}) scale({s})', *[P(f'M0,0C{20+k*3},{-30} {60+k*14},{-50-k*4} {110+k*8},{-30+k*8}C{70+k*8},{-26} {30},{-10} 0,0Z', c, dark=.15, tf=f'rotate({-150+k*30})') for k in range(6)])
b = monst(70, 330, 1.05, -28, G2) + monst(190, 380, .95, 24, G3) + leafy(4, 7, 0, 0, [G2, G4, COR], lambda i, n: (40+i*40, 420, -46+i*15, random.uniform(150, 260))) + P('M16,430C40,398 100,388 170,390C250,386 306,400 326,430Z', G2); svg('bush', 440, 430, G('translate(60,0)', b))
b = leafy(9, 11, 0, 0, [G3, G2, TEAL, G4], lambda i, n: (170+(i-5)*13, 260, -78+i*15.6, random.uniform(150, 240))) + ''.join(G(f'translate({x},{y})', *[P(f'M0,0C-9,-12 -8,-28 0,-34C8,-28 9,-12 0,0Z', c, dark=.1, tf=f'rotate({k*60})') for k in range(6)], P(E(0, 0, 8), OCH, dark=0)) for x, y, c in ((110, 190, COR), (236, 170, PINK))); svg('fern', 460, 260, G('translate(60,0)', b))
b = ''
for x, l, c in ((30, 250, G2), (70, 160, G3), (112, 300, G2), (156, 200, TEAL)):
    b += ln(f'M{x},-6C{x+16},{l*.3} {x-14},{l*.6} {x+4},{l}', 7, G1) + ''.join(P(f'M0,0C-6,-16 8,-30 30,-28C32,-10 18,2 0,0Z', c, dark=.12, tf=f'translate({x+(4 if k%2 else -2)},{30+k*30}) rotate({20 if k%2 else 150})') for k in range(l//32))
svg('vines', 200, 310, b)
b = P('M100,40C120,40 134,50 134,66C160,62 170,80 162,92C140,96 40,96 20,92C14,78 30,64 48,68C52,46 74,36 100,40Z', WHT, dark=.12); svg('cloud', 180, 104, b)
b = P('M20,120C10,60 50,20 90,40C120,0 180,20 170,70C210,60 220,120 180,130C140,150 60,150 20,120Z', G3); svg('puff', 220, 150, b)
def fly(nm, c, d): svg(nm, 110, 90, P('M54,46C30,2 0,6 4,28C8,46 30,52 52,50Z', c) + P('M58,46C80,2 112,6 106,28C102,46 80,52 58,50Z', c) + P('M52,50C28,52 18,72 30,82C44,84 52,66 54,54ZM58,50C82,52 92,72 80,82C66,84 58,66 56,54Z', d) + ln('M55,36V66', 7) + ln('M55,36L46,22M55,36L64,22', 3), 'q')
fly('bfly0', COR, OCH); fly('bfly1', TEAL, SKY); fly('bfly2', '#f0c64f', COR)
svg('leaf0', 60, 60, P('M6,54C2,20 24,4 54,6C56,36 40,58 6,54Z', G3, [('M8,52L46,14', '-'+G1+',4', .7)], dark=.12), 'q'); svg('leaf1', 60, 60, P('M6,54C2,20 24,4 54,6C56,36 40,58 6,54Z', COR, [('M8,52L46,14', '-'+DCOR+',4', .7)], dark=.12), 'q'); svg('star', 60, 60, P('M30,4L38,22L57,24L43,37L47,56L30,46L13,56L17,37L3,24L22,22Z', OCH, dark=.1), 'q')
def hibi(): return ''.join(P('M0,0C-34,-12 -40,-52 -10,-66C0,-58 0,-58 10,-66C40,-52 34,-12 0,0Z', COR, [('M0,0V-50', '-'+DCOR+',5', .6)], dark=.18, tf=f'translate(80,82) rotate({k*72})') for k in range(5)) + ln('M80,82L112,46', 6, OCH) + ''.join(P(E(x, y, 5), OCH, dark=0) for x, y in ((112, 46), (104, 42), (114, 56)))
svg('hibi', 160, 160, hibi(), 'q')
# ---------------------------------------------------------------- toolbar pictures
svg('i_undo', 110, 110, P('M44,8L6,42L46,72L46,54C74,50 86,66 72,98C104,84 112,28 46,28Z', COR, dark=.15), 'q'); svg('i_next', 110, 110, P('M8,40H56V14L104,56L56,98V72H8Z', G3, dark=.15), 'q')
svg('i_split', 130, 100, P(E(30, 50, 26), OCH, dark=.12) + P(E(100, 50, 26), OCH, dark=.12) + ln('M65,8V92', 7, COR), 'q')
svg('i_hear', 120, 110, P('M10,38H34L64,12V98L34,72H10Z', TEAL, dark=.15) + ln('M80,38Q92,55 80,72M94,22Q116,55 94,88', 9, COR), 'q')
# ---------------------------------------------------------------- backgrounds and the home tile
def bg(nm, w, h, body, defs=BASE):
    d = ''.join(DF); DF.clear()
    if not ONLY or any(o in nm for o in ONLY): raw(nm, w, h, body, defs + d)
def jungle():
    random.seed(12); W, H = 1400, 820; b = F(R(-20, -20, 1450, 860), '#d5e6c8') + P(R(-40, -40, 1500, 330), '#9fd0c4', dark=0, lite=.4) + P(E(1010, 210, 120), '#f3c065', dark=0, lite=.5)
    for x, y, s in ((250, 130, 1.3), (640, 90, 1), (1230, 330, 1.1)): b += G(f'translate({x},{y}) scale({s})', P('M100,40C120,40 134,50 134,66C160,62 170,80 162,92C140,96 40,96 20,92C14,78 30,64 48,68C52,46 74,36 100,40Z', '#eef3df', dark=0))
    def hill(pts, c, d=.12): return P('M' + ' '.join(pts) + ' V900H-40Z', c, dark=d, lite=.35)
    b += hill(['-40,430C80,330 220,330 340,400C460,320 620,300 760,400C900,330 1060,300 1190,390C1280,350 1360,350 1440,400'], '#a5cdb4')
    b += P('M650,392C640,470 660,560 640,700H760C740,560 760,470 744,386C716,374 680,376 650,392Z', '#e6f3e6', [('M672,396V700M700,390V700M726,392V700', '-#a9d3cc,9', .8)], dark=0)
    for x, y, s, c in ((120, 420, 1.1, '#7fb596'), (430, 400, .9, '#8dbf9f'), (900, 400, 1, '#7fb596'), (1270, 410, 1.2, '#7fb596')):
        b += ln(f'M{x},{y+260}C{x-14},{y+120} {x+20},{y+60} {x},{y}', 20*s, '#7a9c78') + palm(x, y, s*1.05, 0, c)
    b += hill(['-40,560C100,480 240,500 360,560C480,500 600,560 640,600C760,560 900,500 1040,560C1160,500 1320,500 1440,560'], '#72ad83')
    for i in range(20): x = random.uniform(-20, 1420); b += monst(x, 640+random.uniform(-20, 30), random.uniform(.36, .6), random.uniform(-30, 30), random.choice(('#4e8f63', '#5c9d6a', '#3f8069', '#86b468'))) if not 560 < x < 840 else ''
    b += P('M-40,650C200,610 420,640 700,624C980,610 1200,640 1440,620V900H-40Z', '#d9b56a', [('M-40,690C300,650 700,700 1440,660', '-#e9cb86,30', .8, 'd'), ('M100,760C400,720 800,770 1300,730', '-#c19a4e,18', .6, 'd'), ('M-40,640C200,602 420,632 700,616C980,602 1200,632 1440,612', '-#8fb35c,26', 1)], dark=0, lite=0)
    for i in range(26): x = random.uniform(0, 1400); y = random.uniform(690, 800); b += F(E(x, y, random.uniform(5, 14), random.uniform(3, 7)), random.choice(('#b98f45', '#efd79b', '#8fb35c')), .8)
    return b
bg('bg-jungle', 1400, 820, f'<g filter="url(#w)">{jungle()}</g>')
random.seed(5); b = f'<rect width="240" height="160" fill="#1d4a3f"/>'
for x, y, a, c, L in ((40, 70, -30, '#2a6350', 64), (120, 130, 20, '#26594a', 70), (200, 70, -10, '#2a6350', 60), (90, 40, 70, '#26594a', 46), (170, 150, 80, '#2a6350', 48)):
    b += f'<g transform="translate({x},{y}) rotate({a})"><path d="M0,0C{-L*.3},{-L*.3} {-L*.3},{-L*.7} 0,{-L}C{L*.3},{-L*.7} {L*.3},{-L*.3} 0,0Z" fill="{c}"/><path d="M0,0V{-L*.9}" stroke="#1d4a3f" stroke-width="3"/></g>'
bg('bg-leaf', 240, 160, b)
bg('bg-paint', 320, 200, '<rect width="320" height="200" fill="#f6e8c8"/><rect width="320" height="200" filter="url(#a)"/>', '<filter id="a" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".0125 .08" numOctaves="4" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .87 0 0 0 0 .7 0 0 0 0 .4 2.4 0 0 0 -1.15"/></filter>')
def rnd(nm, body): bg(nm, 96, 96, body)
rnd('bg-back', ln('M74,48H26M44,26L22,48L44,70', 13, WHT)); rnd('bg-snd', F('M16,38H32L54,20V76L32,58H16Z', DBR) + ln('M66,36Q76,48 66,60M76,26Q92,48 76,70', 7, DBR)); rnd('bg-mut', F('M16,38H32L54,20V76L32,58H16Z', DBR) + ln('M66,38L86,58M86,38L66,58', 8, DCOR)); rnd('bg-mus', F('M34,70a12,10 0 1 1 -8,-9V22L76,12V60a12,10 0 1 1 -8,-9V30L34,37Z', DBR))
def inner(n):
    t = (OUT / f'{n}.svg').read_text(); t = t[t.index('>')+1:t.rindex('</svg>')]; return re.sub(r'(id="|url\(#|href="#)', lambda m: m[0]+n+'_', t)
def pup(x, y, r): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/><circle cx="{x-r*.3}" cy="{y-r*.35}" r="{r*.32}" fill="#fff"/>'
def put(n, x, y, s, rot=0, fx=1, ay=1):
    w, h = map(int, re.search(r'width="(\d+)" height="(\d+)"', (OUT / f'{n}.svg').read_text()).groups()); return f'<g transform="translate({x},{y}) rotate({rot}) scale({s*fx},{s}) translate({-w/2},{-h*ay})">{inner(n)}{"".join(pup(a*w+r*w*.2, c*h+r*w*.12, r*w*.55) for a, c, r in EY.get(n, ([],))[0])}</g>'
if not ONLY or 'tile' in ONLY:
    b = f'<g transform="translate(-300,-150) scale(.9)">{inner("bg-jungle")}</g>' + put('stump', 318, 500, .95) + put('bough', 318, 172, .62, 11, ay=.5)
    for x, y, who, s in ((130, 300, 'monkey_joy', .74), (508, 384, 'ele_up', .6)):
        b += ln(f'M{x},{y-190}L{x-105},{y+4}M{x},{y-190}L{x+105},{y+4}', 7, G1) + put('bas_back', x, y+20, .5) + put(who, x, y+34, s) + put('bas_front', x, y+88, .5)
    b += put('toucan', 318, 146, .5) + put('fern', 60, 500, .7) + put('bush', 640, 520, .6, fx=-1); raw('tile', 640, 480, b, '')
(OUT / 'eyes.json').write_text(json.dumps(EY)) if not ONLY else None
