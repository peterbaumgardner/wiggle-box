#!/usr/bin/env python3
"""Stained glass: jewel panes in lead, and a few things of carved stone, brass and wax.
python3 art-src/art/make.py && python3 tools/art/pack.py art"""
import math, random
from pathlib import Path
OUT = Path(__file__).parent; LEAD = '#17151f'
RUBY='#d3202f'; ROSE='#f0608a'; COB='#1f57d6'; SKY='#4aa8ee'; EME='#0f9d58'; LIME='#8fcf3a'; AMB='#f7a51c'; GOLD='#ffd23e'; VIO='#7b3fd0'; TEAL='#12a5a6'; CREAM='#fff1cf'; UMB='#9a4f1f'; ORA='#f06a1d'; PEACH='#ffbf94'; NAVY='#17257c'; MILK='#f6f4ff'
def f(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def rgb(h): return [int(h[i:i+2], 16) for i in (1, 3, 5)]
def mix(a, b, t): return '#%02x%02x%02x' % tuple(int(x + (y - x) * t) for x, y in zip(rgb(a), rgb(b)))
def S(pts, k=.18, closed=True):
    n = len(pts); g = lambda i: pts[i % n] if closed else pts[max(0, min(n - 1, i))]; d = f'M{f(pts[0][0])} {f(pts[0][1])}'
    for i in range(n if closed else n - 1):
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2); d += 'C' + ' '.join(f(v) for v in (b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k, c[0], c[1]))
    return d + ('Z' if closed else '')
def E(x, y, rx, ry=None): ry = ry or rx; return f'M{f(x-rx)} {f(y)}A{rx} {ry} 0 1 1 {f(x+rx)} {f(y)}A{rx} {ry} 0 1 1 {f(x-rx)} {f(y)}Z'
def pol(cx, cy, r, a): return cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
n_ = [0]; grads = {}
def G(c):
    i = 'g' + c[1:]; grads[i] = f'<radialGradient id="{i}" cx=".42" cy=".36" r=".78"><stop offset="0" stop-color="{mix(c,"#ffffff",.5)}"/><stop offset=".38" stop-color="{mix(c,"#ffffff",.12)}"/><stop offset=".75" stop-color="{c}"/><stop offset="1" stop-color="{mix(c,"#0a0420",.42)}"/></radialGradient>'
    return f'url(#{i})'
# glass: streaks and seeds in the pane, lead came on top with a bright bead
DEFS = '''<filter id="gx" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".014 .05" numOctaves="3" seed="7" result="n"/><feColorMatrix in="n" values="1.2 .4 0 0 -.3 1.2 .4 0 0 -.3 1.2 .4 0 0 -.3 0 0 0 0 1" result="m"/><feComposite in="SourceGraphic" in2="m" operator="arithmetic" k1=".95" k2=".56" result="q"/><feComposite in="q" in2="SourceAlpha" operator="in"/></filter>
<filter id="wb" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="bl"><feGaussianBlur stdDeviation="7"/></filter><filter id="bl3"><feGaussianBlur stdDeviation="3"/></filter>'''
def came(d, w): return f'<path d="{d}" fill="none" stroke="{LEAD}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>', f'<path d="{d}" fill="none" stroke="#9a97b0" stroke-width="{f(w*.2)}" stroke-linejoin="round" stroke-linecap="round" opacity=".75" transform="translate({f(-w*.13)} {f(-w*.17)})"/>'
def fig(sil, base, regs=(), cuts=(), w=8, seed=1, bub=5, box=(0, 0, 300, 300), open_=False):
    """one glass figure: a silhouette, coloured panes laid over each other inside it, extra lead cuts"""
    n_[0] += 1; i = f'k{n_[0]}'; r = random.Random(seed + n_[0]); s = f'<clipPath id="{i}"><path d="{sil}"/></clipPath>'
    g = f'<path d="{sil}" fill="{G(base)}"/>'; hi = ''
    for d, c in regs: g += f'<path d="{d}" fill="{G(c)}"/>'
    for _ in range(bub):
        x, y, q = r.uniform(box[0], box[2]), r.uniform(box[1], box[3]), r.uniform(2, 5); g += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(q)}" fill="#fff" opacity=".28"/><circle cx="{f(x-q*.3)}" cy="{f(y-q*.3)}" r="{f(q*.35)}" fill="#fff" opacity=".8"/>'
    a = b = ''
    for d in [d for d, _ in regs] + list(cuts): p, q = came(d, w * .8); a += p; b += q
    s += f'<g clip-path="url(#{i})"><g filter="url(#gx)">{g}</g>{a}{b}<path d="{sil}" fill="none" stroke="#fff" stroke-width="{w*2.4}" opacity=".16" transform="translate(4 5)"/></g>'
    p, q = came(sil, w); return s + p + q
def lin(d, w=8): p, q = came(d, w); return p + q
def save(name, w, h, b, defs='', wob=True):
    (OUT / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{DEFS}{"".join(grads.values())}{defs}</defs>' + (f'<g filter="url(#wb)">{b}</g>' if wob else b) + '</svg>'); grads.clear()
def eyew(x, y, r=17, ry=None): return fig(E(x, y, r, ry), MILK, w=6, bub=0)     # white of an eye; the game draws the pupil
def flip(b, w): return f'<g transform="translate({w} 0) scale(-1 1)">{b}</g>'
def blush(*p): return ''.join(f'<ellipse cx="{x}" cy="{y}" rx="13" ry="8" fill="#ff5a7a" opacity=".45"/>' for x, y in p)

# ---------- the peacock: body here, tail feathers fan out behind it in the game
body = S([(130,14),(166,28),(176,66),(162,104),(164,150),(196,196),(214,258),(204,322),(172,364),(130,376),(88,364),(56,322),(46,258),(64,196),(96,150),(98,104),(84,66),(94,28)])
wing = S([(200,206),(226,268),(212,330),(176,360),(160,310),(170,250)])
save('peacock', 260, 420, lin('M108 368L102 404M102 404L82 412M102 404L112 414M152 368L158 404M158 404L178 412M158 404L148 414', 9) +
  fig(body, COB, [(S([(130,120),(168,140),(196,196),(150,214),(130,206),(110,214),(64,196),(92,140)]), TEAL), (S([(130,204),(162,214),(150,262),(130,250),(110,262),(98,214)]), SKY), (S([(130,250),(168,264),(160,318),(130,300),(100,318),(92,264)]), EME), (S([(130,302),(164,320),(150,380),(110,380),(96,320)]), LIME), (S([(60,190),(92,214),(100,262),(84,350),(30,330),(40,240)]), AMB), (S([(200,190),(168,214),(160,262),(176,350),(230,330),(220,240)]), AMB)],
   ['M62 236Q80 244 98 236M56 280Q76 288 96 278M64 322Q80 324 92 312M198 236Q180 244 162 236M204 280Q184 288 164 278M196 322Q180 324 168 312', 'M98 104Q130 118 162 104'], box=(50,10,210,370)) +
  eyew(108, 58, 17, 20) + eyew(152, 58, 17, 20) + fig('M116 74Q130 64 144 74Q140 98 130 106Q120 98 116 74Z', GOLD, w=6, bub=0) + blush((92, 86), (168, 86)))
crest = ''.join(lin(f'M80 118L{x} {y+16}', 5) for x, y in [(20,58),(48,26),(80,14),(112,26),(140,58)]) + ''.join(fig(E(x, y + 6, 13, 16), c, w=5, bub=0) for (x, y), c in zip([(20,50),(48,20),(80,10),(112,20),(140,50)], [EME, SKY, RUBY, SKY, EME]))
save('crest', 160, 124, crest)
for n, (a, b, c, d) in dict(teal=(EME, GOLD, COB, TEAL), ruby=(RUBY, GOLD, VIO, ROSE), gold=(AMB, ROSE, EME, GOLD)).items():
    sil = S([(60,6),(100,32),(112,80),(92,130),(74,220),(66,352),(54,352),(46,220),(28,130),(8,80),(20,32)])
    save('plume-' + n, 120, 360, fig(sil, d, [(S([(60,-10),(130,20),(130,90),(94,140),(60,150),(26,140),(-10,90),(-10,20)]), a), (E(60, 78, 40, 48), b), (E(60, 86, 27, 32), c), ('M60 112Q36 90 48 74Q56 68 60 78Q64 68 72 74Q84 90 60 112Z', NAVY)],
      ['M60 150V360', 'M10 64L24 72M110 64L96 72M60 2V28M22 28L34 44M98 28L86 44', 'M30 176L60 196L90 176M38 226L60 244L84 226'], w=7, bub=6, box=(10,10,110,340)))

# ---------- sun and moon
rays = ''
for i in range(16):
    a = i * 22.5; big = i % 2 == 0; r1 = 246 if big else 214; x0, y0 = pol(250, 250, 128, a - 10); x1, y1 = pol(250, 250, 128, a + 10); xt, yt = pol(250, 250, r1, a + (6 if big else 0))
    m1 = pol(250, 250, 186, a - (2 if big else 7)); m2 = pol(250, 250, 180, a + (13 if big else 7))
    rays += fig(f'M{f(x0)} {f(y0)}Q{f(m1[0])} {f(m1[1])} {f(xt)} {f(yt)}Q{f(m2[0])} {f(m2[1])} {f(x1)} {f(y1)}Z', [AMB, GOLD, ORA, GOLD][i % 4], w=7, bub=1, box=(100,100,400,400))
save('sunrays', 500, 500, rays)
def sunface(name, eyes, mouth):
    save(name, 300, 300, fig(E(150, 150, 134), GOLD, [(S([(150,2),(200,14),(186,70),(150,86),(114,70),(100,14)]), AMB), (S([(-10,130),(40,120),(84,156),(76,210),(10,230)]), '#ffb53a'), (S([(310,130),(260,120),(216,156),(224,210),(290,230)]), '#ffb53a'), (S([(150,226),(196,236),(210,300),(90,300),(104,236)]), AMB)],
      ['M150 86V112', 'M84 156Q104 132 118 112M216 156Q196 132 182 112', 'M104 236L78 206M196 236L222 206'], box=(20,20,280,280)) + eyes + fig('M150 116Q172 150 166 170Q150 180 134 170Q128 150 150 116Z', ORA, w=6, bub=0) + mouth + blush((76, 186), (224, 186)))
sm = fig('M104 196Q150 222 196 196Q188 246 150 248Q112 246 104 196Z', RUBY, [('M118 236Q150 216 182 236L170 260H130Z', ROSE)], w=6, bub=0)
sunface('sun', eyew(104, 136, 25, 27) + eyew(196, 136, 25, 27), sm)
sunface('sun-wow', eyew(104, 130, 30, 34) + eyew(196, 130, 30, 34), fig(E(150, 216, 22, 26), RUBY, w=6, bub=0))
sunface('sun-doze', lin('M78 138Q104 160 130 138M170 138Q196 160 222 138M84 150L78 158M216 150L222 158', 7), lin('M126 210Q150 226 174 210', 7))
moon = 'M196 14A140 140 0 1 0 196 290Q250 268 262 226Q218 254 176 236Q196 222 190 206Q208 194 192 184Q206 160 214 150Q182 140 178 104Q176 50 230 34Q214 20 196 14Z'
def mo(name, eye, mouth):
    save(name, 300, 310, fig(moon, CREAM, [(S([(150,0),(250,10),(200,70),(140,90),(80,60)]), '#cfe0ff'), (S([(0,120),(70,110),(96,170),(60,240),(0,220)]), '#cfe0ff'), (S([(110,240),(170,232),(210,250),(200,320),(90,310)]), '#b9c8ff')], ['M140 90Q124 130 96 170'], box=(40,20,200,290)) + eye + mouth + blush((132, 196)))
mo('moon', eyew(150, 130, 20, 23) , lin('M150 212Q168 214 180 204', 7))
mo('moon-doze', lin('M128 134Q148 152 170 136M132 146L126 154', 7), lin('M154 214Q168 218 180 208', 7))
save('nightcap', 230, 190, fig(S([(20,150),(52,70),(120,22),(190,40),(216,100),(188,104),(160,78),(150,100),(166,146)]), COB, [(S([(30,120),(70,40),(100,30),(84,150)]), RUBY), (S([(120,10),(160,20),(150,140),(118,150)]), RUBY)], box=(20,20,200,140)) + fig('M8 146Q92 122 178 142Q188 158 176 172Q92 154 12 176Q0 160 8 146Z', MILK, cuts=['M60 134L62 162M110 130L112 158'], w=7) + fig(E(204, 122, 20), GOLD, w=7, bub=1, box=(190,110,215,130)))
save('star', 110, 110, fig('M55 6L68 40L104 42L76 65L86 101L55 80L24 101L34 65L6 42L42 40Z', GOLD, cuts=['M55 6V55L104 42M55 55L86 101M55 55L24 101M55 55L6 42'], w=6, bub=2, box=(30,30,80,80)))

# ---------- fox: awake, asleep;  owl
def fox(name, eyes, mouth):
    tail = fig(S([(214,336),(280,320),(312,250),(296,180),(262,150),(244,196),(250,250),(214,280)]), ORA, [(S([(262,130),(330,170),(300,222),(270,206),(244,216),(230,180)]), CREAM)], ['M250 250L304 262'], box=(210,150,310,330))
    bd = fig(S([(92,190),(176,190),(222,262),(230,344),(40,344),(48,262)]), ORA, [(S([(134,186),(172,214),(170,290),(134,320),(98,290),(96,214)]), CREAM), (S([(60,300),(104,306),(110,360),(40,360)]), UMB), (S([(210,300),(166,306),(160,360),(236,360)]), UMB)], ['M134 320V350'], box=(50,200,220,340))
    hd = fig('M134 212Q92 200 40 130Q26 100 34 62L36 8Q74 26 98 60Q134 48 170 60Q194 26 232 8L234 62Q242 100 228 130Q176 200 134 212Z', ORA, [('M134 214Q90 196 50 140Q88 116 118 138L134 160L150 138Q180 116 218 140Q178 196 134 214Z', CREAM), ('M46 24Q72 40 86 64L54 86Z', UMB), ('M222 24Q196 40 182 64L214 86Z', UMB)], ['M134 50V110L118 138M134 110L150 138'], box=(40,40,230,200))
    save(name, 330, 356, tail + bd + hd + eyes + fig('M118 182Q134 174 150 182Q146 200 134 206Q122 200 118 182Z', NAVY, w=5, bub=0) + mouth)
fox('fox', eyew(92, 124, 20, 23) + eyew(176, 124, 20, 23), '')
fox('fox-joy', lin('M72 128Q92 104 112 128M156 128Q176 104 196 128', 8), '')
save('fox-doze', 330, 220, fig(S([(40,170),(30,110),(80,56),(160,36),(250,56),(304,120),(296,184),(230,208),(100,208)]), ORA, [(S([(150,20),(260,40),(330,120),(280,150),(210,90),(150,90)]), '#ff8b2e'), (S([(20,214),(40,150),(140,160),(240,150),(312,176),(290,230),(60,230)]), CREAM)], ['M210 90Q170 120 150 160M80 56Q100 90 80 156'], box=(40,40,300,200)) + fig('M110 200Q70 196 34 150L20 96Q50 104 66 122Q92 114 120 122Q138 100 168 96L156 150Q146 190 110 200Z', ORA, [('M108 204Q66 196 40 156Q70 146 92 156L106 172L120 156Q136 146 154 152Q144 196 108 204Z', CREAM)], w=8, box=(30,100,160,190)) + lin('M56 148Q68 160 82 148M118 148Q130 160 142 148', 7) + fig(E(105, 180, 12, 9), NAVY, w=5, bub=0))
ow = S([(110,24),(170,34),(196,90),(200,170),(174,232),(110,250),(46,232),(20,170),(24,90),(50,34)])
def owl(name, eyes):
    save(name, 220, 280, lin('M86 244V266M74 268L86 260L98 268M134 244V266M122 268L134 260L146 268', 8) + fig('M30 64L26 6L82 34ZM190 64L194 6L138 34Z', UMB, w=7, bub=0) + fig(ow, VIO, [(S([(110,110),(160,130),(166,200),(110,252),(54,200),(60,130)]), '#c9a5ff'), (S([(16,110),(48,130),(52,200),(60,250),(0,220)]), NAVY), (S([(204,110),(172,130),(168,200),(160,250),(220,220)]), NAVY)], ['M76 156Q88 170 98 156Q110 170 122 156Q132 170 144 156M80 190Q92 204 110 190Q128 204 140 190', 'M60 128Q110 96 160 128'], box=(30,40,190,240)) + fig(E(76, 88, 34), GOLD, w=7, bub=1) + fig(E(144, 88, 34), GOLD, w=7, bub=1) + eyes + fig('M98 100L122 100L110 128Z', ORA, w=6, bub=0))
owl('owl', eyew(76, 88, 20) + eyew(144, 88, 20)); owl('owl-doze', lin('M54 88Q76 106 98 88M122 88Q144 106 166 88', 7))

# ---------- small flyers
for n, (a, b, c) in dict(red=(RUBY, ROSE, AMB), blue=(COB, SKY, CREAM), gold=(AMB, GOLD, LIME)).items():
    bb = S([(70,20),(106,26),(124,58),(122,90),(98,116),(60,118),(28,100),(6,122),(2,108),(20,74),(38,36)])
    save('bird-' + n, 160, 140, lin('M62 116L58 134M82 116L86 134', 6) + fig('M118 44L156 56L120 66Z', ORA, w=6, bub=0) + fig(bb, a, [(S([(80,64),(130,70),(120,126),(60,130),(50,100)]), c), (S([(14,64),(56,54),(82,70),(66,100),(14,112),(-10,120)]), b)], ['M30 76L50 96M46 64L64 86'], w=7, box=(10,20,120,110)) + eyew(94, 46, 13))
    save('bird-' + n + '-fly', 190, 160, fig('M150 78L186 88L152 98Z', ORA, w=6, bub=0) + fig(S([(118,52),(150,62),(160,88),(144,114),(100,122),(54,112),(8,122),(20,94),(60,82)]), a, [(S([(90,96),(150,96),(140,134),(70,130)]), c)], w=7, box=(10,60,150,120)) + fig(S([(70,96),(44,60),(34,8),(66,20),(98,52),(112,92)]), b, cuts=['M44 20Q66 50 78 94M70 26Q86 56 96 94'], w=7, box=(40,10,110,90)) + eyew(128, 78, 13))
for n, (a, b, c) in dict(rose=(ROSE, VIO, GOLD), sky=(SKY, COB, MILK), fire=(ORA, RUBY, GOLD), leaf=(LIME, TEAL, CREAM)).items():
    save('wing-' + n, 110, 150, fig(S([(6,72),(20,30),(58,6),(98,14),(104,50),(80,78),(6,80)]), a, [(E(70, 38, 17, 15), c), (S([(80,-4),(120,0),(110,70),(92,40)]), b)], ['M8 74L52 48'], w=6, bub=2, box=(20,20,90,70)) + fig(S([(6,78),(76,82),(90,106),(74,138),(44,140),(16,112)]), b, [(E(58, 110, 13, 13), c)], ['M8 80L46 104'], w=6, bub=2, box=(20,80,80,130)))
save('flybody', 50, 150, lin('M22 40Q12 18 4 12M28 40Q38 18 46 12', 4) + fig(S([(25,34),(36,48),(34,96),(25,134),(16,96),(14,48)]), UMB, cuts=['M8 72H42M8 92H42M8 110H42'], w=5, bub=0) + f'<circle cx="19" cy="48" r="5" fill="#fff"/><circle cx="31" cy="48" r="5" fill="#fff"/><circle cx="20" cy="49" r="2.4" fill="{LEAD}"/><circle cx="32" cy="49" r="2.4" fill="{LEAD}"/>')
save('bee', 150, 130, fig(S([(72,60),(52,20),(74,4),(94,24),(92,60)]), '#cfeaff', w=6, bub=1) + fig(S([(86,60),(96,18),(124,12),(126,40),(104,64)]), '#e4f4ff', w=6, bub=1) + lin('M126 60Q138 40 146 44M130 66Q144 56 148 60', 4) + fig(S([(20,84),(44,58),(92,52),(128,64),(138,88),(118,114),(70,120),(36,110)]), GOLD, [('M52 40H72V130H52Z', '#3b2a1a'), ('M88 40H106V130H88Z', '#3b2a1a')], w=7, box=(20,60,130,110)) + fig('M22 78L2 88L24 96Z', UMB, w=5, bub=0) + eyew(122, 80, 12))
save('snail', 220, 160, lin('M172 84Q176 50 168 32M190 84Q204 56 206 40', 7) + fig(S([(12,142),(60,124),(150,126),(164,88),(196,78),(212,100),(196,140),(150,152),(40,152)]), LIME, cuts=['M100 126V152M150 126L176 146'], w=7, box=(20,90,200,150)) + fig(E(96, 82, 58), ROSE, [(E(100, 86, 42), GOLD), (E(94, 82, 27), VIO), (E(98, 80, 12), SKY)], ['M96 24V44M40 100L60 98M150 104L136 100M70 132L78 118'], w=7, box=(40,30,150,130)) + eyew(168, 32, 13) + eyew(206, 40, 13) + lin('M186 116Q196 122 204 114', 4))
for n, (a, b) in dict(koi=(ORA, CREAM), blue=(SKY, GOLD)).items():
    save('fish-' + n, 200, 120, fig('M52 60L6 18Q18 60 6 102Z', b, cuts=['M50 60L8 46M50 60L8 76'], w=6, bub=1) + fig('M90 20Q120 -6 136 24Z', b, w=6, bub=0) + fig(S([(44,60),(84,24),(140,20),(182,46),(192,64),(172,88),(120,102),(76,92)]), a, [(S([(84,14),(120,14),(110,60),(120,110),(80,110),(92,60)]), b), (S([(150,10),(210,30),(210,90),(150,110),(136,60)]), mix(a, '#ffffff', .25))], w=7, box=(50,30,180,90)) + eyew(162, 52, 13) + lin('M176 78Q184 78 190 70', 4))

# ---------- what grows on the tree
def leaf(n, w, h, d, a, b, cuts): save(n, w, h, fig(d, a, [(f'M{w/2} -10L{w+20} -10V{h+10}H{w/2}Z', b)], cuts, w=6, bub=2, box=(20,20,w-20,h-20)))
leaf('leaf-a', 90, 130, S([(45,4),(78,44),(74,90),(47,122),(43,122),(16,90),(12,44)]), LIME, EME, ['M45 60L16 42M45 60L74 42M45 88L20 74M45 88L72 74'])
leaf('leaf-b', 120, 110, 'M60 104Q52 84 58 70Q30 84 8 70Q18 58 32 54Q14 40 18 20Q38 22 50 36Q50 14 62 4Q74 16 72 38Q86 22 104 24Q106 42 90 56Q104 60 114 74Q90 84 64 70Q70 86 68 104Z', EME, TEAL, ['M60 70L32 54M62 70L90 56'])
leaf('leaf-c', 70, 130, S([(35,3),(56,50),(50,96),(36,124),(32,124),(18,96),(14,50)]), GOLD, ORA, ['M35 50L14 60M35 50L56 60M35 84L18 88M35 84L52 88'])
def flower(n, k, a, b, c, r=1., inner=30, w=7, pt=.5):
    s = ''
    for i in range(k):
        q = 360 / k * i - 90; p0 = pol(100, 100, 26, q - 180/k); p1 = pol(100, 100, 26, q + 180/k); t = pol(100, 100, 92 * r, q); l = pol(100, 100, 74 * r, q - 190/k * pt * 1.6); m = pol(100, 100, 74 * r, q + 190/k * pt * 1.6)
        s += fig(S([p0, l, t, m, p1], .2), a if i % 2 or k % 2 else b, [(S([pol(100,100,20,q-30), pol(100,100,56*r,q-10), pol(100,100,56*r,q+10), pol(100,100,20,q+30)]), b if i % 2 or k % 2 else a)], w=w, bub=1, box=(40,40,160,160))
    save(n, 200, 200, s + fig(E(100, 100, inner), c, [(E(100, 100, inner * .5), mix(c, '#ffffff', .4))], w=w, bub=0))
flower('blossom-pink', 5, ROSE, '#ffc2d6', GOLD); flower('blossom-white', 6, MILK, '#cfe0ff', AMB); flower('blossom-blue', 8, SKY, COB, GOLD, inner=26); flower('blossom-red', 5, RUBY, ORA, GOLD, inner=24)
save('bud', 90, 120, lin('M45 118V84', 7) + fig(S([(45,6),(72,44),(64,84),(45,92),(26,84),(18,44)]), ROSE, cuts=['M45 6Q30 50 45 92M45 20Q62 50 52 90'], w=6, bub=1, box=(20,20,70,80)) + fig('M20 62Q28 80 45 72Q62 80 70 62Q74 98 45 100Q16 98 20 62Z', EME, w=6, bub=0))
stem = lambda: lin('M80 44Q82 20 98 8', 8) + fig('M84 32Q110 10 136 24Q118 48 84 32Z', LIME, w=6, bub=0)
save('fruit-apple', 160, 170, stem() + fig(S([(80,48),(116,36),(148,62),(146,112),(112,156),(80,150),(48,156),(14,112),(12,62),(44,36)]), RUBY, [(S([(20,40),(60,40),(60,90),(30,130),(-5,100)]), ROSE), (S([(120,80),(170,70),(150,170),(100,170)]), '#a01028')], w=8, box=(20,50,140,150)))
save('fruit-pear', 150, 190, lin('M76 34Q80 14 92 6', 8) + fig('M80 24Q102 2 128 14Q112 38 80 24Z', EME, w=6, bub=0) + fig(S([(76,32),(100,50),(108,88),(136,124),(124,166),(76,180),(28,166),(16,124),(44,88),(52,50)]), LIME, [(S([(60,20),(84,30),(70,90),(40,150),(0,140)]), GOLD), (S([(100,110),(150,100),(140,190),(80,190)]), EME)], w=8, box=(20,50,130,170)))
save('fruit-cherry', 170, 170, lin('M54 96Q64 40 104 10M116 96Q120 50 104 10', 7) + fig('M104 12Q134 -2 160 20Q134 40 104 12Z', LIME, w=6, bub=0) + ''.join(fig(E(x, 124, 38), RUBY, [(E(x - 12, 112, 16, 14), ROSE)], w=8, box=(x-30,100,x+30,150)) for x in (48, 122)))
save('fruit-orange', 160, 170, stem() + fig(E(80, 100, 62), ORA, [(E(80, 100, 24), GOLD)], ['M80 38V76M80 124V162M18 100H56M104 100H142M36 56L63 83M97 117L124 144M124 56L97 83M63 117L36 144'], w=8, box=(20,50,140,150)))
save('fruit-plum', 150, 170, stem() + fig(S([(74,42),(116,56),(134,104),(110,152),(74,162),(38,152),(14,104),(32,56)]), VIO, [(S([(74,30),(100,90),(74,170),(60,90)]), '#b07cf2')], w=8, box=(20,50,130,150)))
save('lantern', 130, 180, lin('M65 34V6M50 8Q65 -4 80 8', 7) + fig('M28 40H102L112 58H18Z', AMB, w=7, bub=0) + fig('M22 58H108L100 140H30Z', '#fff0a0', [('M10 50H48L52 150H10Z', GOLD), ('M82 50H120V150H78Z', GOLD)], ['M65 58V80'], w=8, box=(25,60,105,135)) + fig('M65 78Q88 104 76 126H54Q42 104 65 78Z', ORA, [('M65 100Q76 116 70 130H60Q54 116 65 100Z', '#fff7c8')], w=5, bub=0) + fig('M26 140H104L94 158H36Z', AMB, w=7, bub=0) + lin('M65 158V174', 7))
save('nest', 210, 140, fig(E(74, 60, 24, 32), SKY, w=6, bub=1) + fig(E(120, 54, 24, 32), CREAM, w=6, bub=1) + fig(E(156, 66, 20, 28), ROSE, w=6, bub=1) + fig('M8 70Q105 100 202 70Q196 130 105 134Q14 130 8 70Z', UMB, [('M0 60Q105 96 210 60V90Q105 118 0 90Z', AMB)], ['M40 88L58 128M80 94L74 132M116 94L130 130M160 88L150 128'], w=7, box=(20,80,190,130)))

# ---------- flowers that grow on the sill, sunflower parts, seed jewels
def potf(n, head): save(n, 170, 300, lin('M85 130Q92 200 84 296', 13) + f'<path d="M85 130Q92 200 84 296" stroke="{EME}" stroke-width="6" fill="none"/>' + fig('M86 250Q30 250 14 196Q64 190 86 250Z', LIME, cuts=['M86 250L34 210'], w=6, bub=1) + fig('M88 270Q140 262 156 214Q104 210 88 270Z', EME, cuts=['M88 270L136 226'], w=6, bub=1) + head)
potf('grow-tulip', fig('M36 40L60 66L85 26L110 66L134 40Q148 130 85 142Q22 130 36 40Z', RUBY, [('M85 20L116 70Q116 120 85 146Q54 120 54 70Z', ROSE)], w=7, box=(40,50,130,130)))
potf('grow-bell', ''.join(fig(f'M{x-24} {y}Q{x-20} {y-44} {x} {y-46}Q{x+20} {y-44} {x+24} {y}L{x+12} {y-8}L{x} {y+4}L{x-12} {y-8}Z', c, cuts=[f'M{x} {y-46}V{y}'], w=6, bub=1) for x, y, c in [(85,52,SKY),(48,98,COB),(122,98,VIO),(85,138,COB)]))
potf('grow-daisy', ''.join(fig(S([pol(85,78,18,q-14), pol(85,78,52,q-13), pol(85,78,70,q), pol(85,78,52,q+13), pol(85,78,18,q+14)]), MILK if i % 2 else '#ffe0ea', w=6, bub=0) for i, q in enumerate(range(0, 360, 36))) + fig(E(85, 78, 24), GOLD, w=6, bub=1, box=(75,65,95,90)))
potf('grow-star', ''.join(fig(f'M85 80L{f(pol(85,80,40,q-26)[0])} {f(pol(85,80,40,q-26)[1])}L{f(pol(85,80,74,q)[0])} {f(pol(85,80,74,q)[1])}L{f(pol(85,80,40,q+26)[0])} {f(pol(85,80,40,q+26)[1])}Z', [VIO, AMB][i % 2], w=6, bub=0) for i, q in enumerate(range(-90, 270, 60))) + fig(E(85, 80, 16), ROSE, w=6, bub=0))
save('petal', 100, 230, fig(S([(50,4),(84,60),(88,130),(62,224),(38,224),(12,130),(16,60)]), GOLD, [('M50 -10H120V240H50Z', AMB)], ['M50 60L20 90M50 110L82 90M50 150L22 160'], w=7, bub=3, box=(20,30,80,200)))
save('bigleaf', 260, 150, fig(S([(6,92),(60,30),(140,8),(214,34),(254,84),(200,118),(120,140),(50,124)]), EME, [('M0 92Q120 60 262 84V170H0Z', LIME)], ['M70 80L60 30M120 72L130 10M176 72L200 26M80 88L84 134M140 80L150 136M196 78L206 118'], w=7, box=(20,30,240,120)))
for n, c in dict(ruby=RUBY, amber=AMB, gold=GOLD, emerald=EME, cobalt=COB, violet=VIO, rose=ROSE, teal=TEAL).items():
    pts = [pol(32, 32, 27, a) for a in range(-90, 270, 60)]; ins = [pol(32, 32, 13, a) for a in range(-90, 270, 60)]; s = ''
    for i in range(6): a, b, p, q = pts[i], pts[(i+1) % 6], ins[(i+1) % 6], ins[i]; s += f'<path d="M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}L{f(p[0])} {f(p[1])}L{f(q[0])} {f(q[1])}Z" fill="{mix(c, "#ffffff", [.25,-0,0,0,.1,.55][i]) if i in (0,4,5) else mix(c, "#100420", [0,.12,.42,.34,0,0][i])}"/>'
    hexa = 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in pts) + 'Z'
    save('gem-' + n, 64, 64, f'{s}<path d="M{"L".join(f"{f(x)} {f(y)}" for x, y in ins)}Z" fill="{mix(c, "#ffffff", .42)}"/><path d="{hexa}" fill="none" stroke="{LEAD}" stroke-width="6" stroke-linejoin="round"/><path d="M20 17L31 11" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>', wob=False)

# ---------- brass cog, stone: capital, gargoyle, mouse; candle
random.seed(4)
teeth = ''.join(('L' if i else 'M') + ' '.join(f(v) for v in pol(150, 150, r, i * 15 + o)) + ''.join('L' + ' '.join(f(v) for v in pol(150, 150, r2, i * 15 + o2)) for r2, o2 in [(142, 3), (142, 7.5), (124, 10.5)]) for i, (r, o) in enumerate([(124, 0)] * 24)) + 'Z'
BR = '<linearGradient id="br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".35" stop-color="#e2a93c"/><stop offset=".7" stop-color="#a86a1c"/><stop offset="1" stop-color="#6b3c10"/></linearGradient>'
hole = ''.join(E(*pol(150, 150, 78, a), 24) for a in range(0, 360, 60))
save('cog', 300, 300, f'<path d="{teeth}{hole}" fill-rule="evenodd" fill="url(#br)" stroke="#2a160a" stroke-width="6" stroke-linejoin="round"/><path d="{E(150,150,112)}" fill="none" stroke="#fff3c4" stroke-width="4" opacity=".6"/><path d="{E(150,150,40)}" fill="none" stroke="#6b3c10" stroke-width="5" opacity=".7"/>' + fig(E(150, 150, 24), RUBY, w=6, bub=0), BR, False)
STONE = '''<filter id="st" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="4" seed="8" result="t"/><feComposite in="b" in2="t" operator="arithmetic" k2=".95" k3=".12" result="h"/><feDiffuseLighting in="h" surfaceScale="9" lighting-color="#ffffff" result="l"><feDistantLight azimuth="235" elevation="48"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.25" k2=".12" result="q"/><feComposite in="q" in2="SourceAlpha" operator="in"/></filter>'''
def stone(d, c='#a79fb4', x=''): return f'<g filter="url(#st)"><path d="{d}" fill="{c}" {x}/></g>'
save('capital', 260, 170, stone('M6 6H254V34Q240 44 226 44H34Q20 44 6 34Z') + stone('M40 44H220Q214 92 186 132H74Q46 92 40 44Z', '#968ea6') + ''.join(stone(S([(x,140),(x-26,100),(x-20,60),(x-34,46),(x-4,48),(x+4,48),(x+34,46),(x+20,60),(x+26,100)]), '#b3abc0') for x in (74,130,186)) + stone('M62 132H198V160H62Z'), STONE, False)
def garg(name, eyes, mouth):
    save(name, 300, 300, stone('M76 150Q20 150 6 76Q36 92 52 80Q62 104 84 98ZM224 150Q280 150 294 76Q264 92 248 80Q238 104 216 98Z', '#8d859e') + stone(S([(90,170),(210,170),(244,232),(236,290),(64,290),(56,232)]), '#a199b0') + stone('M70 268H128V296H62ZM172 268H238V296H172Z', '#b3abc0') +
      stone('M92 74Q70 40 80 8Q112 22 122 56ZM208 74Q230 40 220 8Q188 22 178 56Z', '#c0b8cc') + stone(S([(150,46),(208,60),(230,112),(222,160),(186,194),(150,200),(114,194),(78,160),(70,112),(92,60)]), '#a79fb4') + stone(S([(150,128),(180,138),(176,158),(150,164),(124,158),(120,138)]), '#bdb5c9') + stone('M88 92Q110 76 136 92L132 80Q110 66 90 80ZM212 92Q190 76 164 92L168 80Q190 66 210 80Z', '#c6bed2') + eyes + mouth, STONE, False)
ge = ''.join(f'<ellipse cx="{x}" cy="110" rx="19" ry="21" fill="#f7f0dc" stroke="#3a3346" stroke-width="5"/>' for x in (112, 188))
garg('gargoyle', ge, '<path d="M116 176Q150 190 184 176" fill="none" stroke="#3a3346" stroke-width="7" stroke-linecap="round"/><path d="M128 178L134 190L140 181ZM172 178L166 190L160 181Z" fill="#f2ead8" stroke="#3a3346" stroke-width="3"/>')
garg('gargoyle-bleh', ge, '<path d="M108 170Q150 184 192 170Q186 206 150 206Q114 206 108 170Z" fill="#3a2036" stroke="#2a2336" stroke-width="5"/><path d="M132 190Q150 182 168 190Q172 236 150 240Q128 236 132 190Z" fill="#e0607c" stroke="#7a2440" stroke-width="5"/>')
garg('gargoyle-munch', ''.join(f'<path d="M{x-20} 114Q{x} 92 {x+20} 114" fill="none" stroke="#3a3346" stroke-width="7" stroke-linecap="round"/>' for x in (112, 188)), '<path d="M118 180Q134 170 150 180Q166 170 182 180" fill="none" stroke="#3a3346" stroke-width="7" stroke-linecap="round"/>')
save('mouse', 210, 190, stone('M150 160Q210 170 200 120Q198 104 206 96Q186 100 188 122Q190 148 150 146Z', '#8d859e') + stone(S([(90,70),(140,96),(164,140),(150,182),(50,182),(28,140),(48,96)]), '#a199b0') + stone(E(50, 52, 30), '#b3abc0') + stone(E(126, 52, 30), '#b3abc0') + f'<ellipse cx="50" cy="54" rx="17" ry="17" fill="#d08a96" opacity=".7"/><ellipse cx="126" cy="54" rx="17" ry="17" fill="#d08a96" opacity=".7"/>' + stone(S([(88,44),(124,62),(130,98),(100,126),(76,126),(46,98),(52,62)]), '#aea6bb') + ''.join(f'<ellipse cx="{x}" cy="84" rx="11" ry="12" fill="#f7f0dc" stroke="#3a3346" stroke-width="4"/>' for x in (70, 106)) + '<path d="M80 108Q88 102 96 108Q92 118 88 118Q84 118 80 108Z" fill="#c9566e" stroke="#3a3346" stroke-width="3"/><path d="M60 112L30 106M60 118L32 122M116 112L146 106M116 118L144 122" stroke="#3a3346" stroke-width="3" stroke-linecap="round"/>', STONE, False)
WAX = '<linearGradient id="wx" x1="0" x2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset=".5" stop-color="#f2dcae"/><stop offset="1" stop-color="#b98f5c"/></linearGradient>' + BR
save('candle', 110, 260, '<path d="M20 230Q55 214 90 230Q96 250 55 254Q14 250 20 230Z" fill="url(#br)" stroke="#2a160a" stroke-width="5"/><path d="M30 60Q26 40 40 44Q55 34 70 44Q86 40 80 62Q88 76 82 100Q84 116 78 118L80 232Q55 244 30 232L32 140Q24 138 26 110Z" fill="url(#wx)" stroke="#4a3020" stroke-width="5"/><path d="M40 50Q38 90 44 96M66 50Q72 84 66 124" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/><path d="M55 46V26" stroke="#2a160a" stroke-width="5" stroke-linecap="round"/>', WAX, False)
save('flame', 90, 140, '<path d="M45 4Q84 62 74 100Q66 132 45 134Q24 132 16 100Q10 62 45 4Z" fill="#ff8a1e" opacity=".55" filter="url(#bl3)"/><path d="M45 22Q72 68 66 98Q60 122 45 124Q30 122 24 98Q20 68 45 22Z" fill="#ffc233"/><path d="M45 62Q58 88 55 104Q51 116 45 116Q39 116 35 104Q32 88 45 62Z" fill="#fff8d6"/>', '', False)
save('halo', 160, 160, '<circle cx="80" cy="80" r="80" fill="url(#hh)"/>', '<radialGradient id="hh"><stop offset="0" stop-color="#fff3c0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd36a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb030" stop-opacity="0"/></radialGradient>', False)
# tiles of texture the window and wall are built from
save('tx-glass', 256, 256, '<rect width="256" height="256" filter="url(#tg)"/>' + ''.join(f'<circle cx="{random.randint(8,248)}" cy="{random.randint(8,248)}" r="{random.uniform(1.5,4):.1f}" fill="#fff" opacity=".7"/>' for _ in range(16)), '<filter id="tg" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .055" numOctaves="4" seed="21"/><feColorMatrix values="1.9 .5 0 0 -.68 1.9 .5 0 0 -.68 1.9 .5 0 0 -.68 0 0 0 0 1"/></filter>', False)
save('tx-stone', 256, 256, '<rect width="256" height="256" filter="url(#ts)"/>', '<filter id="ts" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="5" seed="5" stitchTiles="stitch" result="t"/><feDiffuseLighting in="t" surfaceScale="3.2" lighting-color="#fff"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting></filter>', False)

# ---------- tool icons (small jewels)
def ic(n, b): save('i-' + n, 100, 100, b, '', False)
ic('tree', lin('M50 96V54M50 70L26 46M50 62L74 42', 11) + ''.join(fig(E(x, y, r), c, w=6, bub=0) for x, y, r, c in [(24,38,19,LIME),(76,36,19,EME),(50,24,20,ROSE)]))
ic('rose', fig(E(50, 50, 44), COB, [(E(*pol(50, 50, 26, a), 15), c) for a, c in zip(range(-90, 270, 60), [RUBY, GOLD, RUBY, GOLD, RUBY, GOLD])] + [(E(50, 50, 12), SKY)], w=6, bub=0))
ic('sun', ''.join(fig(S([pol(50,50,18,q-20), pol(50,50,36,q-13), pol(50,50,47,q), pol(50,50,36,q+13), pol(50,50,18,q+20)]), GOLD if i % 2 else AMB, w=5, bub=0) for i, q in enumerate(range(0, 360, 40))) + fig(E(50, 50, 20), UMB, cuts=['M36 50H64M50 36V64'], w=5, bub=0))
ic('bug', lin('M28 40L10 30M24 58H6M30 76L14 88M72 40L90 30M76 58H94M70 76L86 88', 6) + fig(E(50, 58, 30, 34), RUBY, [(E(50, 26, 26, 18), NAVY), (E(38, 58, 7), NAVY), (E(62, 58, 7), NAVY), (E(40, 78, 6), NAVY), (E(60, 78, 6), NAVY)], ['M50 40V96'], w=6, bub=0))
ic('quest', fig(E(50, 50, 44), RUBY, [(E(50, 50, 30), CREAM), (E(50, 50, 17), RUBY)], w=6, bub=0) + fig('M56 44L84 16L92 8L94 26L78 28L62 50Z', GOLD, w=5, bub=0))
ic('cap', fig('M4 38L50 16L96 38L50 60Z', VIO, cuts=['M50 16V60'], w=6, bub=0) + fig('M24 52L50 64L76 52V74Q50 90 24 74Z', COB, w=6, bub=0) + lin('M90 42V70', 5) + fig(E(90, 76, 7, 9), GOLD, w=4, bub=0))
ic('say', fig('M8 36H28L54 14V86L28 64H8Z', AMB, cuts=['M28 36V64'], w=7, bub=0) + lin('M66 34Q78 50 66 66M78 22Q98 50 78 78', 8))
ic('next', fig('M8 38H52V14L94 50L52 86V62H8Z', EME, cuts=['M52 38V62'], w=7, bub=0))
ic('minus', fig('M10 36H90V64H10Z', RUBY, w=8, bub=0)); ic('plus', fig('M36 10H64V36H90V64H64V90H36V64H10V36H36Z', EME, w=8, bub=0))
ic('sprout', lin('M50 94V46', 10) + fig('M50 56Q14 58 8 18Q48 14 50 56Z', LIME, cuts=['M50 56L22 28'], w=6, bub=0) + fig('M52 48Q54 12 94 10Q94 48 52 48Z', EME, cuts=['M52 48L82 20'], w=6, bub=0))
ic('gold', fig(E(50, 50, 44), GOLD, [('M50 50Q70 30 92 20L100 60Q80 70 50 50Z', AMB), ('M50 50Q60 76 50 100L10 90Q24 60 50 50Z', AMB), ('M50 50Q24 42 4 40L20 0Q50 10 50 50Z', AMB)], w=6, bub=0) + fig('M50 28L56 43L72 44L60 55L64 71L50 62L36 71L40 55L28 44L44 43Z', MILK, w=4, bub=0))
ic('guess', fig(E(50, 50, 44), VIO, w=7, bub=2, box=(20,20,80,80)) + f'<path d="M34 40Q34 24 50 24Q68 24 66 42Q64 52 52 56V64" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="52" cy="78" r="6" fill="#fff"/>')
ic('ring', f'<path d="{E(50,50,45)}{E(50,50,24)}" fill-rule="evenodd" fill="{G(AMB)}"/>' + lin(E(50, 50, 45), 6) + lin(E(50, 50, 24), 6) + lin('M50 5V26M50 74V95M5 50H26M74 50H95', 5))
ic('wipe', fig(S([(12,44),(44,20),(86,30),(92,58),(60,84),(18,76)]), GOLD, cuts=['M34 44L38 48M56 38L62 44M44 62L50 66M70 58L76 62'], w=6, bub=0) + ''.join(fig(E(x, y, r), SKY, w=4, bub=0) for x, y, r in [(82,82,10),(66,92,6),(92,66,6)]))
ic('zout', fig(E(42, 42, 34), SKY, w=8, bub=2, box=(20,20,60,60)) + lin('M26 42H58', 9) + lin('M68 68L92 92', 14)); ic('home', fig('M6 52L50 12L94 52H80V92H20V52Z', AMB, [('M0 52L50 6L100 52V54H0Z', RUBY), ('M40 64H60V96H40Z', COB)], w=6, bub=0))
ic('keep', fig('M10 90V40Q50 -14 90 40V90Z', COB, [('M10 64H90V96H10Z', EME), (E(50, 46, 15), GOLD)], w=8, bub=0)); ic('makes', fig('M6 90V48Q26 14 46 48V90Z', ROSE, [('M0 70H50V94H0Z', VIO)], w=6, bub=0) + fig('M54 90V48Q74 14 94 48V90Z', GOLD, [('M50 70H100V94H50Z', EME)], w=6, bub=0))
# ---------- the wall behind the header and the tool ledge (tiles sideways and down), and the home tile
random.seed(9)
wl = '<rect width="480" height="240" fill="#4a4059"/>'
for r in range(5):
    x = -40 if r % 2 else 0
    for w in ([96, 120, 84, 110, 70] if r % 2 == 0 else [110, 90, 130, 84, 66]):
        c = random.choice(['#6d6280', '#655a77', '#756a88', '#5f5571', '#6a5f7c']); wl += ''.join(f'<g transform="translate({q} 0)"><rect x="{x+1.5}" y="{r*48+1.5}" width="{w-3}" height="45" rx="6" fill="{c}"/><path d="M{x+6} {r*48+40}V{r*48+7}H{x+w-7}" fill="none" stroke="#a79bb8" stroke-width="2" opacity=".45"/></g>' for q in (0, 480)); x += w
(OUT / 'bg-wall.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="240"><defs><filter id="ts" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="5" seed="5" stitchTiles="stitch" result="t"/><feDiffuseLighting in="t" surfaceScale="3" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.15" k2=".1"/></filter></defs><g filter="url(#ts)">{wl}</g></svg>')
random.seed(3); grads.clear(); tdefs = ['']
def part(n, x, y, w, rot=0, fl=False):
    t = (OUT / f'{n}.svg').read_text(); vw = float(t.split('width="')[1].split('"')[0]); vh = float(t.split('height="')[1].split('"')[0]); a = t.index('</defs>'); tdefs.append(t[t.index('<defs>') + 6:a]); k = w / vw
    return f'<g transform="translate({f(x)} {f(y)}) rotate({f(rot)}) scale({-k if fl else k:.3f} {k:.3f}) translate({-vw/2} {-vh/2})">{t[a+7:-6]}</g>'
def pane(p, c):
    d = 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in p) + 'Z'; return f'<g filter="url(#gx)"><path d="{d}" fill="{G(c)}"/></g>', ''.join(came(d, 5))
bg = ld = ''; cx, cy = 330, 250; rs = [0, 74, 140, 208, 280, 460]; cols = [['#fff7d6', '#ffeeb0'], ['#ffe08a', '#ffd06a', '#fff0c0'], ['#ffb796', '#ff9f96', '#ffd0a8'], ['#a9d8ff', '#86c6f8', '#c8e6ff'], ['#4d92e0', '#5a6fe0', '#3f86d8']]
for k in range(5):
    n = [7, 10, 14, 16, 18][k]
    for i in range(n):
        a0, a1 = 360 / n * i + k * 13, 360 / n * (i + 1) + k * 13; p = [pol(cx, cy, rs[k + 1], a0 + (a1 - a0) * s / 4) for s in range(5)] + ([pol(cx, cy, rs[k], a1 - (a1 - a0) * s / 4) for s in range(5)] if k else [(cx, cy)]); g, l = pane(p, cols[k][(i * 7 + k) % len(cols[k])]); bg += g; ld += l
for r, (y0, y1, cc) in enumerate([(374, 418, ['#8fcf5a', '#6fbf4a', '#a6d86a']), (414, 456, ['#2f9e6a', '#1f8f5c', '#43b07a'])]):
    for i in range(6):
        x0, x1 = i * 107 + (r * 30 if i else 0), (i + 1) * 107 + (r * 30 if i < 5 else 0); h = lambda x, y: y - 10 * math.sin(x / 120 + r * 2); g, l = pane([(x0, h(x0, y0)), ((x0 + x1) / 2, h((x0 + x1) / 2, y0)), (x1, h(x1, y0)), (x1, h(x1, y1) + 8), ((x0 + x1) / 2, h((x0 + x1) / 2, y1) + 8), (x0, h(x0, y1) + 8)], cc[i % 3]); bg += g; ld += l
jw = [RUBY, GOLD, COB, GOLD, EME, GOLD]; b = 20
for i in range(16):
    for y in (0, 480 - b): g, l = pane([(i * 40, y), (i * 40 + 40, y), (i * 40 + 40, y + b), (i * 40, y + b)], jw[i % 6]); bg += g; ld += l
for i in range(11):
    for x in (0, 640 - b): g, l = pane([(x, 20 + i * 40), (x + b, 20 + i * 40), (x + b, 60 + i * 40), (x, 60 + i * 40)], jw[(i + 2) % 6]); bg += g; ld += l
segs = []; tips = []
def grow(x, y, L, a, d):
    x2, y2 = x + math.cos(math.radians(a)) * L, y - math.sin(math.radians(a)) * L; segs.append((x, y, x2, y2, d))
    if d == 4: return tips.append((x2, y2))
    grow(x2, y2, L * .76, a + 27, d + 1); grow(x2, y2, L * .76, a - 27, d + 1)
grow(330, 420, 116, 90, 1); tr = ''.join(f'<path d="M{f(a)} {f(b_)}L{f(c)} {f(d_)}" stroke="{LEAD}" stroke-width="{40*.72**d+9:.1f}" stroke-linecap="round"/>' for a, b_, c, d_, d in segs) + ''.join(f'<path d="M{f(a)} {f(b_)}L{f(c)} {f(d_)}" stroke="{["", "#8f4a20", "#a55c26", "#8f9a34", "#4fae4a"][d]}" stroke-width="{40*.72**d:.1f}" stroke-linecap="round"/>' for a, b_, c, d_, d in segs)
top = ''.join(part(n, x, y + (12 if 'fruit' in n else 0), 84) for (x, y), n in zip(tips, ['blossom-pink', 'fruit-apple', 'blossom-blue', 'fruit-pear', 'blossom-red', 'fruit-orange', 'blossom-white', 'fruit-plum']))
top += part('sunrays', 548, 98, 190) + part('sun', 548, 98, 116) + ''.join(f'<circle cx="{x}" cy="93" r="6.5" fill="{LEAD}"/><circle cx="{x-2}" cy="91" r="2.2" fill="#fff"/>' for x in (529, 565))
for i in range(11): a = (i - 5) * 16.5; x, y = pol(112, 352, 78, a - 90); top = part('plume-teal', x, y, 48, a) + top
top += part('crest', 112, 270, 56) + part('peacock', 112, 354, 96) + ''.join(f'<circle cx="{x}" cy="300" r="4" fill="{LEAD}"/>' for x in (105, 121)) + part('fox', 536, 372, 128) + ''.join(f'<circle cx="{x}" cy="353" r="5" fill="{LEAD}"/>' for x in (507, 540)) + part('bird-red', 430, 372, 66) + f'<circle cx="436" cy="361" r="4" fill="{LEAD}"/>'
(OUT / 'tile.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"><defs>{DEFS}{"".join(grads.values())}{"".join(tdefs)}</defs>{bg}{ld}{tr}{top}<rect x="3" y="3" width="634" height="474" fill="none" stroke="{LEAD}" stroke-width="8"/></svg>')
# ---------- the round buttons in the header
def hb(n, b): (OUT / f'{n}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 100 100"><defs>{DEFS}{"".join(grads.values())}</defs>{b}</svg>'); grads.clear()
spk = lambda: fig('M8 36H28L54 14V86L28 64H8Z', GOLD, cuts=['M28 36V64'], w=7, bub=0); note_ = lambda c: fig('M38 16L84 6V24L50 32V74Q48 90 30 90Q14 88 16 74Q20 62 38 64Z', c, cuts=['M38 34L84 24'], w=7, bub=0) + fig(E(72, 70, 14, 11), c, w=6, bub=0) + lin('M84 20V68', 8)
hb('bg-snd', spk() + lin('M66 34Q78 50 66 66M78 22Q98 50 78 78', 9)); hb('bg-mut', spk() + lin('M66 38L90 62M90 38L66 62', 10)); hb('bg-mus', note_(GOLD))
