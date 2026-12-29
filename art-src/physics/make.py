#!/usr/bin/env python3
"""Draws every picture of the Cardboard workshop (physics). Run: python3 make.py, then tools/art/pack.py physics.
Each toy is a corrugated-card cut-out: card(path, colour) gives the fluted thickness, the bare kraft rim, the paint and the
grain. Toys are drawn 150 px per game unit `u`, with the body's centre at 0,0 (the picture's centre)."""
import math, random, os
R = random.Random(4); HERE = os.path.dirname(os.path.abspath(__file__)); N = [0]
KR, KL, KD, ED = '#cda06a', '#e3c190', '#8b5e34', '#5b3a1e'
RED, BLUE, MUS, GRN, CRM, PNK, TEAL, INK, PAP, ORG, PUR = '#dc4a33', '#3f86bd', '#f2b632', '#6fa24c', '#f5e8cb', '#ef9a96', '#4ea79c', '#2a2320', '#fbf5e8', '#ec8436', '#8a6bb0'
DEFS = f'''<defs>
<pattern id="fl" width="9" height="30" patternUnits="userSpaceOnUse"><rect width="9" height="30" fill="#60401f"/><rect width="3.4" height="30" fill="#c2935b"/><rect x="3.4" width="1.4" height="30" fill="#94683a"/></pattern>
<pattern id="wash" width="18" height="40" patternUnits="userSpaceOnUse"><rect width="9" height="40" fill="#000" opacity=".07"/><rect x="9" width="4" height="40" fill="#fff" opacity=".10"/></pattern>
<pattern id="washh" width="40" height="18" patternUnits="userSpaceOnUse"><rect width="40" height="9" fill="#000" opacity=".07"/><rect y="9" width="40" height="4" fill="#fff" opacity=".10"/></pattern>
<linearGradient id="lit" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a1d08" stop-opacity=".30"/></linearGradient>
<filter id="cut" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="s"/>
 <feTurbulence type="fractalNoise" baseFrequency=".22 .5" numOctaves="2" seed="3" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 .25 0 0 0 0 .13 0 0 0 0 .04 0 0 0 -2.2 1.12" result="gg"/><feComposite in="gg" in2="s" operator="in" result="gr"/><feMerge><feMergeNode in="s"/><feMergeNode in="gr"/></feMerge></filter>
<filter id="pen" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4"/></filter>
<filter id="b3"><feGaussianBlur stdDeviation="3"/></filter><filter id="b8" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter><filter id="b20" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="20"/></filter>
</defs>'''
P = {}
def save(name, w, h, body, vb=None):
    P[name] = body
    x, y = vb or (-w / 2, -h / 2)
    open(os.path.join(HERE, name + '.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="{x} {y} {w} {h}">{DEFS}{body}</svg>\n')
def rr(x, y, w, h, r=8):
    r = min(r, w / 2, h / 2); return f'M{x+r:.1f} {y:.1f}H{x+w-r:.1f}Q{x+w:.1f} {y:.1f} {x+w:.1f} {y+r:.1f}V{y+h-r:.1f}Q{x+w:.1f} {y+h:.1f} {x+w-r:.1f} {y+h:.1f}H{x+r:.1f}Q{x:.1f} {y+h:.1f} {x:.1f} {y+h-r:.1f}V{y+r:.1f}Q{x:.1f} {y:.1f} {x+r:.1f} {y:.1f}Z'
def ci(x, y, r, ry=None): ry = ry or r; return f'M{x-r:.1f} {y:.1f}A{r:.1f} {ry:.1f} 0 1 1 {x+r:.1f} {y:.1f}A{r:.1f} {ry:.1f} 0 1 1 {x-r:.1f} {y:.1f}Z'
def po(pts): return 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in pts) + 'Z'
def star(x, y, R1, R2, n=5, rot=-90): return po([(x + math.cos(math.radians(rot + i * 180 / n)) * (R2 if i % 2 else R1), y + math.sin(math.radians(rot + i * 180 / n)) * (R2 if i % 2 else R1)) for i in range(n * 2)])
def card(d, col=None, dep=10, rim=5, inner='', dx=.35, wash='wash'):
    """one card cut-out: thickness with flutes, kraft face, paint inside a bare rim, washboard ribs, light. inner is clipped to it"""
    N[0] += 1; i = f'c{N[0]}'; s = ''.join(f'<path d="{d}" transform="translate({dx*k:.1f} {k})" fill="url(#fl)"/>' for k in range(dep, 0, -2))
    s = f'<path d="{d}" transform="translate({dx*(dep+1.5):.1f} {dep+1.5})" fill="#4d3118"/>' + s
    f = f'<clipPath id="{i}"><path d="{d}"/></clipPath><path d="{d}" fill="{col or KR}"/><g clip-path="url(#{i})">{inner}<path d="{d}" fill="url(#{wash})"/><path d="{d}" fill="url(#lit)"/>'
    if col and rim: f += f'<path d="{d}" fill="none" stroke="{KL}" stroke-width="{rim*2}"/><path d="{d}" fill="none" stroke="#a97a45" stroke-width="{rim*2-5 if rim>3 else 1}" stroke-opacity=".35"/>'
    f += f'<path d="{d}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" transform="translate(1.5 2)"/></g><path d="{d}" fill="none" stroke="#6d4722" stroke-opacity=".7" stroke-width="1.6"/>'
    return f'<g filter="url(#cut)">{s}{f}</g>'
def white(rx, ry): return f'<g filter="url(#pen)"><path d="{ci(1.5,5,rx,ry)}" fill="#6b4a2a"/><path d="{ci(0,0,rx,ry)}" fill="#fffdf6" stroke="#3b2a1c" stroke-width="3.5"/><path d="M{-rx*.7:.0f} {ry*.5:.0f}Q0 {ry*1.1:.0f} {rx*.7:.0f} {ry*.5:.0f}Q0 {ry*.8:.0f} {-rx*.7:.0f} {ry*.5:.0f}Z" fill="#d9cfb8"/></g>'
def pen(d, w=5, col=INK, fill='none', op=1): return f'<path d="{d}" fill="{fill}" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{op}" filter="url(#pen)"/>'
def tape(x, y, w, h, rot=0, col='#e9d9a8', op=.86):
    n = 5; L = [(-w/2 + (3 if i % 2 else -2), -h/2 + h * i / n) for i in range(n + 1)]; Rr = [(w/2 + (3 if i % 2 else -2), h/2 - h * i / n) for i in range(n + 1)]
    return f'<g transform="translate({x} {y}) rotate({rot})"><path d="{po(L+Rr)}" fill="#3a2008" opacity=".22" transform="translate(1.5 3)"/><path d="{po(L+Rr)}" fill="{col}" opacity="{op}"/><path d="M{-w/2} {-h*.28}H{w/2}M{-w/2} {h*.2}H{w/2}" stroke="#fff" stroke-opacity=".35" stroke-width="{h*.09:.1f}"/></g>'
def brad(x, y, r=11): return f'<circle cx="{x+1}" cy="{y+3}" r="{r}" fill="#3a2008" opacity=".5"/><circle cx="{x}" cy="{y}" r="{r}" fill="#b9832a"/><circle cx="{x-r*.12}" cy="{y-r*.15}" r="{r*.8}" fill="#eac261"/><ellipse cx="{x-r*.3}" cy="{y-r*.38}" rx="{r*.32}" ry="{r*.22}" fill="#fff8dc"/>'
def dots(col, pts, r): return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/>' for x, y in pts)
def sh(x, y, rx, ry, op=.3): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#2a1505" opacity="{op}" filter="url(#b3)"/>'

# ---------------------------------------------------------------- balls (r=93)
r = 91
def coil(col, col2):
    s = card(ci(0, 0, r), KR, 8); p = ''
    a = 0; pts = []
    while a < 6.283 * 5.4:
        rad = 10 + a / 6.283 * 14.4; pts.append((math.cos(a) * rad, math.sin(a) * rad)); a += .16
    L = 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
    p += f'<path d="{L}" fill="none" stroke="#6b4522" stroke-width="13"/><path d="{L}" fill="none" stroke="#e0bb84" stroke-width="10" stroke-dasharray="3 5"/>'
    p += f'<path d="{L}" fill="none" stroke="{col}" stroke-width="4.5" transform="scale(1.075)"/>'
    return s + f'<g filter="url(#cut)">{p}<path d="{ci(0,0,r-3)}" fill="none" stroke="{col2}" stroke-width="11"/><path d="{ci(0,0,r-8)}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/></g><path d="{ci(0,0,r)}" fill="url(#lit)"/>'
save('ball1', 204, 212, coil(RED, RED)); 
def seg(cols):
    s = ''
    for i in range(6):
        a, b = math.radians(i * 60 - 90), math.radians(i * 60 - 30)
        s += f'<path d="M0 0 Q{math.cos(a+.25)*r*.6:.1f} {math.sin(a+.25)*r*.6:.1f} {math.cos(a)*99:.1f} {math.sin(a)*99:.1f} A99 99 0 0 1 {math.cos(b)*99:.1f} {math.sin(b)*99:.1f} Q{math.cos(b+.25)*r*.6:.1f} {math.sin(b+.25)*r*.6:.1f} 0 0Z" fill="{cols[i%len(cols)]}" stroke="{KL}" stroke-width="3"/>'
    return s
save('ball2', 204, 212, card(ci(0, 0, r), MUS, 8, inner=seg([RED, PAP, BLUE])) + brad(0, -72, 0.1))
save('ball3', 204, 212, card(ci(0, 0, r), TEAL, 8, inner=''.join(f'<circle cx="{x}" cy="{y}" r="{q}" fill="{PAP}"/>' for x, y, q in [(-60,-48,20),(52,-62,17),(70,18,19),(-74,24,14),(-30,74,19),(36,70,15),(0,-84,12)])))
save('ball4', 204, 212, card(ci(0, 0, r), '#e9d49b', 8, 2, inner=''.join(tape(x, y, 240, 34, a, c, .96) for x, y, a, c in [(0,-66,8,'#efdfae'),(0,70,-14,'#dfc384'),(-10,-26,-24,'#f2e5bd'),(4,34,22,'#e6d29a'),(0,2,-6,'#5b9fd0'),(40,10,68,'#efdfae'),(-52,0,96,'#e3cd92')])))
save('ball5', 204, 212, card(ci(0, 0, r), PAP, 8, inner=f'<path d="{star(0,4,40,30,5)}" fill="{PNK}"/>' + ''.join(f'<path d="{star(math.cos(a)*86,math.sin(a)*86,34,26,5)}" fill="{PUR}"/>' for a in [i*1.2566-.94 for i in range(5)]) + ''.join(pen(f'M{math.cos(a)*38:.0f} {math.sin(a)*38+3:.0f}L{math.cos(a)*62:.0f} {math.sin(a)*62:.0f}', 4) for a in [i*1.2566-.94 for i in range(5)])))
save('herob', 204, 212, card(ci(0, 0, r), RED, 8, inner=f'<path d="{star(0,-2,84,40,5)}" fill="{MUS}"/>' ))
# ---------------------------------------------------------------- crates 195 square
q = 95
def box(col, inner, extra=''): return card(rr(-q, -q, 2*q, 2*q, 7), col, 9, inner=inner) + extra
arrow = lambda x, c=INK: pen(f'M{x} 44V4M{x-13} 18L{x} 0L{x+13} 18', 7, c)
save('crate1', 216, 220, box(None, f'<rect x="-95" y="-16" width="190" height="7" fill="#6d4722" opacity=".5"/>', tape(0, -12, 190, 40, 0, '#d8b98a', .9) + arrow(-62) + arrow(-30) + pen('M34 6Q32 40 50 40Q66 40 66 6ZM50 40V60M36 62H66', 5) + tape(74, -82, 60, 26, 38)))
save('crate2', 216, 220, box(RED, f'<path d="M-95 -95L95 95M95 -95L-95 95" stroke="{KL}" stroke-width="30"/><path d="M-95 -95L95 95M95 -95L-95 95" stroke="{KR}" stroke-width="22"/>', ''.join(brad(x, y, 9) for x in (-76, 76) for y in (-76, 76)) + brad(0, 0, 13)))
save('crate3', 216, 220, box(BLUE, f'<path d="{star(0,2,78,36)}" fill="{MUS}"/>' , pen(star(0, 2, 78, 36), 4, '#8a5a12', op=.6) + tape(-74, -78, 66, 26, -40)))
save('crate4', 216, 220, box(CRM, ''.join(f'<rect x="{-95+i*38}" y="-95" width="19" height="190" fill="{PNK}"/>' for i in range(5)), tape(0, -72, 200, 24, 3, '#58a0d6') + pen('M0 58Q-10 42 -22 50Q-26 62 0 80Q26 62 22 50Q10 42 0 58Z', 4, INK, RED)))
save('crate5', 216, 220, box(GRN, f'<rect x="-52" y="-56" width="104" height="104" rx="8" fill="{PAP}"/>', pen('M-36 30Q-20 -44 0 -6Q20 -50 36 30Z', 5, INK, ORG) + pen('M-10 6V10M10 6V10', 7) + ''.join(tape(x, y, 44, 20, a) for x, y, a in [(-60,-60,-45),(60,-60,45)])))
save('burst', 300, 300, card(star(0, 0, 138, 88, 11, 5), RED, 8, inner=f'<path d="{star(0,0,100,62,11,9)}" fill="{MUS}"/><path d="{star(0,0,58,34,9)}" fill="{PAP}"/>'))
# ---------------------------------------------------------------- brick 270x135, ice, triangle
def brick(col, l): return card(rr(-133, -66, 266, 132, 5), col, 9, inner=f'<path d="M-140 0H140M0 -70V0M-66 0V70M70 0V70" stroke="{l}" stroke-width="8"/>' + ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="10" fill="#fff" opacity=".16"/>' for x, y, w in [(-120,-54,80),(20,-54,70),(-48,14,80)]))
save('brick1', 290, 158, brick('#c9533a', '#efd8b4')); save('brick2', 290, 158, brick('#8f98a4', '#d7dce0'))
save('brick3', 290, 158, card(rr(-133, -66, 266, 132, 5), MUS, 9, inner=''.join(f'<circle cx="{x}" cy="{y+3}" r="23" fill="#8a5a12" opacity=".4"/><circle cx="{x}" cy="{y}" r="22" fill="#ffd163"/><path d="M{x-14} {y-8}A17 17 0 0 1 {x+8} {y-15}" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>' for x in (-96, 96) for y in (-32, 32))))
ice = card(rr(-95, -95, 190, 190, 16), '#bfe6f2', 9, 9, inner=f'<path d="M-95 -40L-20 -95H30L-95 10Z" fill="#fff" opacity=".6"/><path d="M-95 60L70 -95H95V-80L-80 95H-95Z" fill="#fff" opacity=".28"/><path d="M95 20L20 95H95Z" fill="#5fb3d6" opacity=".35"/>')
save('ice1', 216, 220, ice + pen('M-70 74L-58 58M-64 76L-50 72M66 -70V-46M54 -58H78M58 -66L74 -50M74 -66L58 -50', 4, '#ffffff'))
def tri(col, inner=''):
    a = 142 * 1.0; P = [(0, -a * .97), (a * .866 * .97, a * .485), (-a * .866 * .97, a * .485)]
    return card('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in P) + 'Z', col, 9, inner=inner)
save('tri1', 270, 300, tri(GRN, f'<path d="M-140 70H140V44H-140ZM-140 12H140V-10H-140ZM-60 -40H60V-60H-60Z" fill="#b9d97c"/>'))
save('tri2', 270, 300, tri(ORG, f'<path d="M0 -140L-46 -60Q-30 -40 -14 -58Q0 -36 16 -58Q30 -40 46 -60Z" fill="{PAP}"/>'))
save('tri3', 270, 300, tri(MUS, dots('#d6602b', [(-60, 40), (56, 46), (-14, -66), (24, -18), (-34, -10)], 15)))   # a pizza slice
# ---------------------------------------------------------------- planks, blocks, dominoes
def strip(w, h, col=None, inner=''): return card(rr(-w/2, -h/2, w, h, 5), col, 7, 3, inner=inner, dx=.2)
save('plank1', 768, 76, strip(748, 54) + tape(-300, 0, 34, 60, 3, '#58a0d6') + tape(300, 0, 34, 60, -4, '#58a0d6') + ''.join(pen(f'M{x} -24V{-12 if i%5 else -2}', 3) for i, x in enumerate(range(-260, 261, 20))))
save('plank2', 768, 76, strip(748, 54, RED, ''.join(f'<path d="M{x} -40h40l-30 80h-40z" fill="{PAP}"/>' for x in range(-380, 400, 90))))
save('plankl', 1070, 74, strip(1046, 52, None, ''.join(f'<rect x="{x}" y="-30" width="66" height="60" fill="{c}" opacity=".95"/>' for x, c in [(-523, BLUE), (457, RED)])) + tape(-150, 0, 40, 58, 5) + tape(220, 0, 40, 58, -5) + brad(0, 0, 14))
for i, (c, n) in enumerate([(RED, 1), (MUS, 2), (BLUE, 3), (GRN, 4), (PUR, 5)]):
    ys = {1: [0], 2: [-62, 62], 3: [-70, 0, 70], 4: [-84, -30, 30, 84], 5: [-92, -46, 0, 46, 92]}[n]
    save(f'dom{i+1}', 56, 276, card(rr(-19, -127, 38, 254, 7), c, 6, 3, inner=dots(PAP, [(0, y) for y in ys], 9.5), dx=.6))
W2, H2 = 82, 45
def blk(col, inner): return card(rr(-W2, -H2, 2*W2, 2*H2, 4), col, 7, 4, inner=inner)
save('blk1', 180, 110, blk(None, ''.join(f'<path d="M{x} -50V-20H{x+22}V-50Z" fill="{ED}"/>' for x in (-60, -11, 38))))
save('blk2', 180, 110, blk(PNK, f'<path d="M-20 50V4A20 20 0 0 1 20 4V50Z" fill="{ED}"/><path d="M-13 50V6A13 13 0 0 1 13 6V50Z" fill="{RED}"/><circle cx="6" cy="24" r="3" fill="{MUS}"/>'))
save('blk3', 180, 110, blk(TEAL, ''.join(f'<rect x="{x}" y="-20" width="32" height="36" rx="3" fill="{ED}"/><rect x="{x+3}" y="-17" width="26" height="30" fill="#ffe08a"/><path d="M{x+16} -18V14M{x+3} -2H{x+30}" stroke="{ED}" stroke-width="3"/>' for x in (-54, 22))))
save('blk4', 180, 110, blk(CRM, f'<path d="M-90 -14H90M-90 18H90M-44 -50V-14M30 -50V-14M-10 -14V18M56 -14V18M-58 18V50M16 18V50" stroke="#b98a55" stroke-width="5"/>'))
save('blk5', 180, 110, blk(MUS, f'<path d="M-90 40L-60 -4L-30 40L0 -4L30 40L60 -4L90 40V60H-90Z" fill="{RED}"/>'))
# ---------------------------------------------------------------- balloons (honeycomb and patched paper)
def balloon(col, inner): return card('M0 -116C64 -116 104 -72 104 -14C104 46 52 92 12 114H-12C-52 92 -104 46 -104 -14C-104 -72 -64 -116 0 -116Z', col, 7, 4, inner=inner) + card(po([(-10, 112), (10, 112), (22, 134), (-22, 134)]), col, 4, 2) + '<path d="M-62 -66Q-46 -92 -20 -98" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none" opacity=".6"/>'
stripes = lambda a, b: ''.join(f'<path d="M0 -118C{x} -90 {x} 60 0 118C{x2} 60 {x2} -90 0 -118Z" fill="{c}"/>' for x, x2, c in [(-150, -80, a), (-80, -26, b), (-26, 26, a), (26, 80, b), (80, 150, a)])
save('bal1', 226, 274, balloon(RED, stripes(RED, '#f27c61'))); save('bal2', 226, 274, balloon(MUS, stripes(MUS, PAP))); save('bal3', 226, 274, balloon(TEAL, dots('#a8e0cf', [(-62,-40),(0,-78),(62,-44),(-80,20),(-4,70),(74,20),(-44,64),(48,68)], 13)))
save('bal4', 226, 274, balloon(PUR, f'<path d="M-110 0Q-80 -30 -54 0T0 0T54 0T110 0V34Q80 4 54 34T0 34T-54 34T-110 34Z" fill="{PNK}"/>'))
# ---------------------------------------------------------------- Bloop, a split-pin puppet: head 156, torso 120x158, arm 39x112, leg 45x112
LOOK = {'a': (MUS, RED, '#fff'), 'b': (TEAL, ORG, PAP), 'c': (PNK, BLUE, MUS)}
for k, (skin, shirt, trim) in LOOK.items():
    hat = {'a': card(po([(-58, -58), (-64, -128), (-30, -92), (0, -142), (30, -92), (64, -128), (58, -58)]), '#ffd75e', 6, 4, inner=dots(RED, [(0, -84)], 10) + dots(BLUE, [(-36, -78), (36, -78)], 7)),
           'b': card('M-46 -58L-4 -150L50 -54Q0 -76 -46 -58Z', RED, 6, 4, inner=f'<path d="M-60 -70L60 -96V-116L-60 -90ZM-40 -120L40 -136V-150L-40 -136Z" fill="{PAP}"/>') + f'<g filter="url(#cut)">' + ''.join(f'<path d="M-4 -148L{-4+math.cos(a)*24:.0f} {-148+math.sin(a)*22:.0f}" stroke="{c}" stroke-width="8" stroke-linecap="round"/>' for a, c in [(i*.9, [MUS, PAP, BLUE][i % 3]) for i in range(7)]) + '</g>',
           'c': card('M-74 -46Q-70 -112 0 -114Q70 -112 74 -46Q0 -70 -74 -46Z', GRN, 6, 4) + card('M40 -58Q104 -66 124 -40Q80 -36 44 -40Z', GRN, 5, 3) + brad(0, -112, 9)}[k]
    ears = card(ci(-80, 6, 17), skin, 5, 3) + card(ci(80, 6, 17), skin, 5, 3)
    save(f'head-{k}', 270, 320, ears + card('M0 -76C54 -80 82 -40 80 6C78 54 44 78 0 78C-46 78 -80 52 -80 4C-80 -42 -52 -74 0 -76Z', skin, 8, 4, inner=f'<ellipse cx="-50" cy="30" rx="17" ry="12" fill="#e4572e" opacity=".5"/><ellipse cx="50" cy="30" rx="17" ry="12" fill="#e4572e" opacity=".5"/>') + hat)
    chest = {'a': f'<path d="{star(0,4,34,15)}" fill="{MUS}"/>', 'b': ''.join(f'<rect x="-70" y="{y}" width="140" height="15" fill="{PAP}"/>' for y in (-60, -28, 4, 36)), 'c': f'<path d="M-70 26H70V90H-70Z" fill="#2f5f8d"/><path d="M-34 -80V30M34 -80V30" stroke="#2f5f8d" stroke-width="18"/>'}[k]
    save(f'body-{k}', 150, 190, card('M-34 -80H34Q58 -76 60 -44L56 58Q52 78 30 80H-30Q-52 78 -56 58L-60 -44Q-58 -76 -34 -80Z', shirt, 8, 4, inner=chest) + (brad(-34, 20, 7) + brad(34, 20, 7) if k == 'c' else ''))
    save(f'arm-{k}', 74, 138, card('M-19 -44Q-19 -60 0 -60Q19 -60 19 -44L17 26Q30 34 24 50Q14 62 0 60Q-16 62 -24 50Q-30 34 -17 26Z', skin, 6, 3, inner=f'<path d="M-40 -80H40V-6H-40Z" fill="{shirt}"/><path d="M-40 -8H40" stroke="{trim}" stroke-width="8"/>') + brad(0, -42, 10) + pen('M-8 46V56M4 48V58', 3, op=.6))
    save(f'leg-{k}', 84, 140, card('M-20 -46Q-20 -60 0 -60Q20 -60 20 -46L18 26Q40 30 36 58H-24Q-24 40 -18 26Z', skin, 6, 3, inner=f'<path d="M-40 -80H40V8H-40Z" fill="{[BLUE, PUR, "#2f5f8d"][list(LOOK).index(k)]}"/><path d="M-40 28H50V70H-40Z" fill="{RED if k!="a" else GRN}"/>') + brad(0, -42, 10))
# ---------------------------------------------------------------- eyes and mouths (drawn by the game so they can look, blink and talk)
save('eye', 76, 80, white(32, 34))
save('eyec', 76, 80, white(32, 34) + pen('M-22 4Q0 20 22 4M-18 14L-24 22M0 18V28M18 14L24 22', 6))
save('eyex', 76, 80, white(32, 34) + pen('M-15 -15L15 15M15 -15L-15 15', 9))
save('pupil', 44, 44, f'<circle r="19" fill="{INK}"/><circle cx="-6" cy="-7" r="6" fill="#fff"/><circle cx="7" cy="7" r="3" fill="#fff" opacity=".6"/>')
save('m-smile', 110, 60, pen('M-40 -14Q0 34 40 -14M-48 -10L-34 -18M48 -10L34 -18', 8)); save('m-grin', 110, 80, pen('M-44 -24Q0 -12 44 -24Q40 30 0 32Q-40 30 -44 -24Z', 6, INK, '#7a1d1d') + '<path d="M-36 -17Q0 -7 36 -17L33 -4Q0 6 -33 -4Z" fill="#fff"/><path d="M-20 22Q0 6 20 22Q0 34 -20 22Z" fill="#f08a80"/>')
save('m-o', 60, 70, pen(ci(0, 0, 18, 24), 6, INK, '#7a1d1d')); save('m-tiny', 70, 40, pen('M-18 -4Q0 12 18 -4', 7)); save('m-wob', 110, 50, pen('M-40 6Q-26 -14 -14 4T12 4T40 0', 8))
# ---------------------------------------------------------------- cars (body 450x128, wheels under at y 75)
def carb(col, top, win, extra=''): return card(top, col, 8, 4, inner=win) + card(rr(-222, -62, 444, 122, 46), col, 10, 5, inner=extra)
save('car1', 480, 330, carb(RED, 'M-150 -46L-84 -140Q-76 -150 -60 -150H50Q66 -150 74 -138L124 -46Z', f'<path d="M-116 -58L-72 -126H-10V-58ZM8 -58V-126H48L92 -58Z" fill="#cfeaf2"/><path d="M-90 -60L-50 -124H-34L-74 -60Z" fill="#fff" opacity=".7"/>', f'<path d="M-240 -6H240V22H-240Z" fill="{PAP}"/><path d="{ci(0,6,42)}" fill="{PAP}"/>' ) + pen('M-6 -14L6 -20V32', 9) + brad(196, -14, 15) + tape(-190, -40, 60, 24, -30))
save('car2', 480, 330, carb(MUS, 'M-206 -46V-128Q-206 -140 -194 -140H150Q172 -140 178 -120L196 -46Z', ''.join(f'<rect x="{x}" y="-118" width="66" height="52" rx="6" fill="#cfeaf2"/><path d="M{x+10} -66L{x+40} -118H{x+54}L{x+24} -66Z" fill="#fff" opacity=".7"/>' for x in (-180, -96, -12, 72)), f'<path d="M-240 -10H240V6H-240Z" fill="{INK}"/>') + ''.join(brad(x, 30, 8) for x in (-196, 0)) + brad(200, -22, 14) + pen('M-40 24H40M-40 38H40', 5))
save('car3', 480, 330, carb(GRN, 'M20 -46V-134Q22 -146 34 -146H116Q130 -146 136 -134L168 -46Z', '<path d="M42 -58V-124H108L138 -58Z" fill="#cfeaf2"/><path d="M56 -58L86 -124H100L70 -58Z" fill="#fff" opacity=".7"/>', '') + card(rr(-214, -112, 220, 76, 6), None, 8, inner='') + tape(-104, -78, 210, 24, -2, '#58a0d6') + pen('M-176 -56V-92M-190 -78L-176 -94L-162 -78', 6) + brad(198, -18, 15))
save('wheel', 184, 184, card(ci(0, 0, 80), '#3b3230', 7, 10, inner=f'<circle r="46" fill="{KL}"/><circle r="36" fill="{RED}"/>' + ''.join(f'<path d="M0 0L{math.cos(a)*40:.0f} {math.sin(a)*40:.0f}" stroke="{PAP}" stroke-width="10"/>' for a in [i*1.2566 for i in range(5)])) + brad(0, 0, 14))
# ---------------------------------------------------------------- rockets 112x300, bomb, egg, chick, jelly
def rocket(c1, c2, inner):
    fins = card('M-46 40L-108 108Q-112 150 -84 146L-40 128Z', c2, 7, 4) + card('M46 40L108 108Q112 150 84 146L40 128Z', c2, 7, 4)
    return fins + card('M0 -162C46 -118 58 -60 56 20L48 130H-48L-56 20C-58 -60 -46 -118 0 -162Z', c1, 9, 5, inner=inner + f'<path d="M-70 -170H70V-84Q0 -60 -70 -84Z" fill="{c2}"/>') + card(ci(0, -28, 30), PAP, 5, 3, inner=f'<circle cx="0" cy="-28" r="22" fill="#8fd0e6"/><path d="M-18 -26L4 -50H18L-12 -16Z" fill="#fff" opacity=".7"/>') + ''.join(brad(math.cos(a)*27, -28+math.sin(a)*27, 4) for a in [i*1.047 for i in range(6)])
save('rocket1', 246, 360, rocket(PAP, RED, f'<path d="M-70 60H70V84H-70ZM-70 98H70V112H-70Z" fill="{BLUE}"/>')); save('rocket2', 246, 360, rocket(MUS, BLUE, f'<path d="{star(0,62,34,15)}" fill="{RED}"/><path d="M-70 110H70V124H-70Z" fill="{RED}"/>'))
save('flame', 120, 160, card('M0 72C-40 60 -52 10 -34 -20C-28 -4 -20 -6 -16 -14C-20 -44 -4 -58 4 -72C6 -50 26 -40 24 -12C34 -16 34 -26 34 -34C54 0 46 58 0 72Z', ORG, 5, 0, inner='<path d="M0 72C-22 60 -26 24 -8 4C-4 20 12 14 10 -8C30 20 24 58 0 72Z" fill="#ffe07a"/>'), None)
save('bomb', 214, 264, pen('M20 -86Q34 -122 62 -112', 11, KD) + pen('M20 -86Q34 -122 62 -112', 4, KL) + card(rr(-26, -100, 52, 34, 6), KR, 6, 3) + card(ci(0, 0, 82), '#3d3a44', 9, 5, inner='<path d="M-60 -20Q-54 -56 -20 -64" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none" opacity=".45"/>') + pen('M44 50L62 62M52 40L70 50', 5, PAP, op=.5))
save('spark', 80, 80, f'<path d="{star(0,0,36,13,8,8)}" fill="{ORG}"/><path d="{star(0,0,25,9,8,20)}" fill="#ffe788"/><circle r="8" fill="#fff"/>')
EGG = 'M0 -98C48 -98 82 -34 80 18C78 64 44 90 0 90C-44 90 -78 64 -80 18C-82 -34 -48 -98 0 -98Z'
save('egg1', 190, 216, card(EGG, '#f7ead0', 7, 3, inner=dots(PNK, [(-50, 50), (54, 30), (10, -72), (-44, -36), (4, 82)], 13) + dots(TEAL, [(44, -34), (-64, 6), (40, 70)], 9))); save('egg2', 190, 216, card(EGG, '#d7e8e6', 7, 3, inner=f'<path d="M-90 40L-66 20L-40 44L-12 20L16 44L44 20L70 44L96 20V52L70 76L44 52L16 76L-12 52L-40 76L-66 52L-90 72Z" fill="{MUS}"/><path d="M-90 -50Q0 -20 90 -50V-36Q0 -6 -90 -36Z" fill="{RED}"/>'))
save('shell1', 170, 110, card('M-76 -30L-52 -6L-30 -34L-6 -4L20 -34L46 -6L76 -30C78 26 40 46 0 46C-42 46 -78 24 -76 -30Z', '#f7ead0', 6, 3))
def feath(cx, cy, rad, n, col, l): return ''.join(f'<path d="M0 0L-9 {-l}Q0 {-l-10} 9 {-l}Z" transform="translate({cx+math.cos(a)*rad:.1f} {cy+math.sin(a)*rad:.1f}) rotate({math.degrees(a)+90:.0f})" fill="{col}"/>' for a in [i * 6.283 / n + (l % 7) * .1 for i in range(n)])
save('chick', 220, 236, f'<g filter="url(#cut)">{feath(0,0,64,22,"#e0a21e",20)}{feath(0,0,56,20,"#ffd95e",18)}</g>' + card(ci(0, 0, 72), '#ffd23f', 0, 0) + f'<g filter="url(#cut)">{feath(0,-70,2,1,"#ff9d2e",30)}</g>' + card('M-86 -10Q-116 10 -92 44Q-70 40 -60 16Z', '#f3b520', 5, 3) + card('M86 -10Q116 10 92 44Q70 40 60 16Z', '#f3b520', 5, 3) + card(po([(-17, 8), (17, 8), (0, 36)]), ORG, 5, 2) + pen('M-28 82V104M-40 108L-28 100L-16 108M28 82V104M16 108L28 100L40 108', 7, '#d9701c'))
def jelly(c, l, d): return card('M-98 78Q-108 30 -84 -30Q-66 -76 0 -78Q66 -76 84 -30Q108 30 98 78Q80 88 64 76Q48 90 32 76Q16 90 0 76Q-16 90 -32 76Q-48 90 -64 76Q-80 88 -98 78Z', c, 7, 0, inner=f'<path d="M-60 -90Q-84 0 -82 90H-52Q-56 0 -36 -90ZM-14 -90V90H14V-90ZM60 -90Q84 0 82 90H52Q56 0 36 -90Z" fill="{l}" opacity=".6"/><path d="M-110 60H110V96H-110Z" fill="{d}" opacity=".5"/><path d="M-62 -40Q-48 -62 -20 -66" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round" opacity=".85"/>', wash='none') + card(ci(0, -86, 15), RED, 5, 0) + pen('M4 -98Q14 -112 26 -108', 4, '#4b7a2e')
save('jelly1', 230, 226, jelly('#ef7fa8', '#ffb7cd', '#a83a66')); save('jelly2', 230, 226, jelly('#7dbb55', '#bfe48c', '#3f7a2b')); save('jelly3', 230, 226, jelly('#8f78c9', '#c6b4ef', '#4f3c8d'))
# ---------------------------------------------------------------- fan, trampoline, pivot, star, pins, fx
save('fan', 230, 300, card('M-46 108L-20 40H20L46 108Z', RED, 7, 4) + card(rr(-84, 96, 168, 36, 10), RED, 8, 4) + brad(-50, 112, 8) + brad(50, 112, 8) + card(ci(0, -28, 98), TEAL, 8, 9, inner='<circle cx="0" cy="-28" r="82" fill="#2f5f5b"/><circle cx="0" cy="-28" r="82" fill="none" stroke="#1d3e3b" stroke-width="12"/>'))
save('blade', 170, 170, ''.join(f'<g transform="rotate({a})">' + card('M0 -4Q-34 -30 -20 -70Q10 -84 30 -58Q30 -28 0 -4Z', c, 5, 3) + '</g>' for a, c in [(0, MUS), (120, ORG), (240, MUS)]) + brad(0, 0, 14))
save('guard', 220, 220, ''.join(f'<circle r="{q}" fill="none" stroke="{PAP}" stroke-width="4" opacity=".8"/>' for q in (34, 58, 82)) + ''.join(f'<path d="M0 0L{math.cos(a)*84:.0f} {math.sin(a)*84:.0f}" stroke="{PAP}" stroke-width="4" opacity=".8"/>' for a in [i*.785 for i in range(8)]))
save('tramp', 520, 200, pen('M-200 20L-226 92M200 20L226 92M-80 24L-96 92M80 24L96 92', 16, KD) + pen('M-200 20L-226 92M200 20L226 92M-80 24L-96 92M80 24L96 92', 7, KL) + card(rr(-240, -30, 480, 60, 28), GRN, 9, 5, inner=f'<path d="M-250 -10H250V10H-250Z" fill="{PAP}"/>' + ''.join(f'<path d="{star(x,0,16,7)}" fill="{RED}"/>' for x in range(-200, 201, 50))) + tape(-232, 0, 26, 70, 0, '#58a0d6') + tape(232, 0, 26, 70, 0, '#58a0d6'))
save('pivot', 280, 200, card(po([(0, -84), (118, 78), (-118, 78)]), BLUE, 9, 6, inner=f'<path d="M-30 -44H30L52 -14H-52ZM-74 16H74L96 46H-96Z" fill="{PAP}"/>') + tape(-70, 74, 70, 24, -6))
save('star', 260, 260, card(star(0, 0, 112, 58), MUS, 11, 6, inner=f'<path d="{star(0,0,70,36)}" fill="#ffe28a"/>') + tape(0, -100, 30, 50, 0, '#58a0d6'))
save('brad', 60, 62, brad(0, 0, 24)); save('hook', 70, 90, card(rr(-26, -40, 52, 40, 8), BLUE, 6, 4) + brad(0, -20, 9) + pen('M0 0V18Q0 34 -14 30', 7, '#8d8d93'))
save('tapeb', 90, 54, tape(0, 0, 78, 38, 0, '#58a0d6', .95)); save('tapem', 90, 54, tape(0, 0, 78, 38, 0, '#ecdcab', .95))
save('scrap1', 90, 80, card(po([(-34, -20), (6, -30), (34, -8), (20, 24), (-22, 20)]), None, 7)); save('scrap2', 80, 90, card(po([(-24, -34), (22, -22), (16, 30), (-20, 20)]), RED, 6, 3)); save('scrap3', 90, 70, card(po([(-36, 4), (-8, -24), (32, -10), (26, 18), (-20, 22)]), BLUE, 6, 3)); save('scrap4', 80, 80, card(po([(-28, -18), (18, -28), (28, 12), (-6, 28)]), MUS, 6, 3))
save('dust', 130, 100, card('M-44 30C-66 24 -58 -8 -34 -8C-32 -36 8 -42 18 -20C44 -30 62 0 44 14C46 34 8 40 0 28C-14 40 -38 40 -44 30Z', '#f0e2c4', 5, 0))
save('flag', 120, 130, pen('M-40 -54V58', 9, KD) + card('M-36 -52Q0 -66 50 -44Q30 -26 48 -4Q0 -22 -36 -6Z', RED, 6, 4))
save('heart', 80, 80, card('M0 28C-40 0 -36 -30 -14 -28Q-2 -26 0 -14Q4 -26 16 -28C38 -28 38 2 0 28Z', RED, 5, 3)); save('zzz', 90, 90, pen('M-30 0H-6L-30 26H-6M4 -34H34L4 0H34', 8))
save('note', 80, 100, pen('M-6 26V-34L26 -42V16', 7) + f'<g filter="url(#cut)"><ellipse cx="-16" cy="28" rx="14" ry="11" fill="{INK}"/><ellipse cx="16" cy="18" rx="14" ry="11" fill="{INK}"/></g>')
exec(open(os.path.join(HERE, 'make_scene.py')).read())
print('ok')
