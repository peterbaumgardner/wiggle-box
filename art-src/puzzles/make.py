#!/usr/bin/env python3
"""Temple of the monkeys: every shape is a flat drawing pushed through stone lighting (its blurred edge is the bump map), so it
looks carved; then turquoise and gold inlay, and living fur, scales and leaves on top.
python3 art-src/puzzles/make.py && python3 tools/art/pack.py puzzles"""
import math, random
from pathlib import Path
OUT = Path(__file__).parent; INK = '#3a2114'
SAND='#d9a866'; SAND2='#c18a4a'; PALE='#efcd92'; DEEP='#8a5a2c'; TURQ='#1fa7a0'; LAP='#2a55b8'; GOLD='#f2b632'; JADE='#4fa562'; TERRA='#c9593a'; BONE='#f8ecd0'
def f(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def rgb(h): return [int(h[i:i+2], 16) for i in (1, 3, 5)]
def mix(a, b, t): return '#%02x%02x%02x' % tuple(int(x + (y - x) * t) for x, y in zip(rgb(a), rgb(b)))
def S(pts, k=.18, closed=True):
    n = len(pts); g = lambda i: pts[i % n] if closed else pts[max(0, min(n - 1, i))]; d = f'M{f(pts[0][0])} {f(pts[0][1])}'
    for i in range(n if closed else n - 1):
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2); d += 'C' + ' '.join(f(v) for v in (b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k, c[0], c[1]))
    return d + ('Z' if closed else '')
def E(x, y, rx, ry=None): ry = ry or rx; return f'M{f(x-rx)} {f(y)}A{rx} {ry} 0 1 1 {f(x+rx)} {f(y)}A{rx} {ry} 0 1 1 {f(x-rx)} {f(y)}Z'
def RR(x, y, w, h, r): return f'M{x+r} {y}H{x+w-r}Q{x+w} {y} {x+w} {y+r}V{y+h-r}Q{x+w} {y+h} {x+w-r} {y+h}H{x+r}Q{x} {y+h} {x} {y+h-r}V{y+r}Q{x} {y} {x+r} {y}Z'
def pol(cx, cy, r, a): return cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
def star(cx, cy, r, r2, n, a0=-90): return 'M' + 'L'.join(' '.join(f(v) for v in pol(cx, cy, r if i % 2 == 0 else r2, a0 + i * 180 / n)) for i in range(2 * n)) + 'Z'
def lit(i, sd, sc, grain, freq, k1, k2, seed=8, elev=52): return f'''<filter id="{i}" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="{sd}" result="b"/><feTurbulence type="fractalNoise" baseFrequency="{freq}" numOctaves="4" seed="{seed}" result="t"/><feComposite in="b" in2="t" operator="arithmetic" k2=".8" k3="{grain}" result="h"/><feDiffuseLighting in="h" surfaceScale="{sc}" lighting-color="#fff4e0" result="l"><feDistantLight azimuth="232" elevation="{elev}"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="{k1}" k2="{k2}" result="q"/><feComposite in="q" in2="SourceAlpha" operator="in"/></filter>'''
DEFS = lit('st', 5, 7, .26, .07, 1.2, .1) + lit('sm', 2.4, 4.5, .12, .09, 1.2, .1) + lit('gl', 3, 6, .02, .04, 1.25, .16, 3, 46) + lit('fu', 6, 6, .05, '.05 .2', 1.05, .24, 5, 50) + f'''<filter id="wb" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="bl"><feGaussianBlur stdDeviation="7"/></filter><filter id="bl3"><feGaussianBlur stdDeviation="3"/></filter>
<linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".4" stop-color="#f4bd3c"/><stop offset="1" stop-color="#b8701a"/></linearGradient>'''
def st(d, c=SAND, flt='st', x=''): return f'<g filter="url(#{flt})"><path d="{d}" fill="{c}" {x}/></g>'
def sm(d, c=SAND): return st(d, c, 'sm')
def au(d): return f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="5" opacity=".55"/>' + f'<g filter="url(#gl)"><path d="{d}" fill="url(#au)"/></g>'
def cut(d, w=6, c=INK, o=.62): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/><path d="{d}" fill="none" stroke="#fff0c8" stroke-width="{f(w*.45)}" stroke-linecap="round" stroke-linejoin="round" opacity=".5" transform="translate({f(w*.42)} {f(w*.5)})"/>'
def inl(d, c): return f'<path d="{d}" fill="{INK}" opacity=".6" transform="translate(-1.5 -2)"/><g filter="url(#sm)"><path d="{d}" fill="{c}"/></g>'
def line(d, w=6, c=INK, x=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
def save(name, w, h, b, defs='', wob=True):
    (OUT / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{DEFS}{defs}</defs>' + (f'<g filter="url(#wb)">{b}</g>' if wob else b) + '</svg>')
def eye(x, y, r, ry=None): return f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{ry or r*1.1}" fill="#fffbea" stroke="{INK}" stroke-width="5"/>'
def shut(x, y, r): return line(f'M{x-r} {y}Q{x} {y+r*.9} {x+r} {y}', 6)
def happy(x, y, r): return line(f'M{x-r} {y+r*.3}Q{x} {y-r*.9} {x+r} {y+r*.3}', 7)

# ---------- the monkeys: the same four, as statues and alive. They hold the poses the game asks for
FUR = [('#8d4f26', '#f2c795'), ('#4f3a36', '#e9b48c'), ('#c9722e', '#ffe0ae'), ('#6f6a78', '#e7cfc6')]
def monkey(name, fur, face, pose, alive=True, hat=''):
    fl = 'fu' if alive else 'st'; fur2 = mix(fur, '#1a0c08', .28); P = lambda d, c: st(d, c, fl)
    tail = P(S([(214,300),(268,302),(296,262),(286,216),(262,208),(256,226),(268,240),(262,268),(232,276),(206,268)]), fur2)
    legs = P(S([(56,330),(48,286),(82,262),(120,286),(126,330),(92,352)]), fur) + P(S([(244,330),(252,286),(218,262),(180,286),(174,330),(208,352)]), fur) + sm(S([(36,350),(48,330),(94,328),(122,344),(112,362),(50,364)]), face) + sm(S([(264,350),(252,330),(206,328),(178,344),(188,362),(250,364)]), face)
    bod = P(S([(150,168),(204,186),(226,250),(214,320),(150,342),(86,320),(74,250),(96,186)]), fur) + sm(S([(150,206),(184,222),(194,270),(180,314),(150,324),(120,314),(106,270),(116,222)]), face)
    ears = P(E(48, 108, 34, 36), fur) + P(E(252, 108, 34, 36), fur) + sm(E(48, 110, 19, 21), face) + sm(E(252, 110, 19, 21), face)
    tuft = P('M118 34Q108 6 134 10Q142 -4 156 8Q178 0 180 22Q196 30 180 44Z', fur)
    head = tuft + P(S([(150,20),(214,38),(242,96),(228,160),(186,196),(150,202),(114,196),(72,160),(58,96),(86,38)]), fur) + sm(S([(150,78),(176,56),(212,72),(220,112),(204,136),(212,168),(180,192),(150,196),(120,192),(88,168),(96,136),(80,112),(88,72),(124,56)]), face)
    nose = f'<path d="M136 128Q150 120 164 128Q160 142 150 144Q140 142 136 128Z" fill="{mix(face,"#3a1408",.72)}"/>'
    mouths = dict(smile=line('M118 158Q150 184 182 158', 7), joy=f'<path d="M112 152Q150 166 188 152Q186 194 150 194Q114 194 112 152Z" fill="#7a2030" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/><path d="M128 182Q150 168 172 182Q164 192 150 192Q136 192 128 182Z" fill="#ff8a8a"/>', oh=f'<ellipse cx="150" cy="170" rx="13" ry="16" fill="#7a2030" stroke="{INK}" stroke-width="6"/>', flat=line('M126 166Q150 172 174 166', 7), kiss='')
    arm = lambda pts, hx, hy: P(S(pts), fur) + sm(S([(hx-24,hy-4),(hx-10,hy-22),(hx+14,hy-20),(hx+24,hy),(hx+12,hy+20),(hx-14,hy+20)]), face)
    mir = lambda b: f'<g transform="translate(300 0) scale(-1 1)">{b}</g>'
    ey = eye(118, 102, 19, 22) + eye(182, 102, 19, 22); m = 'smile'; arms = ''
    down = arm([(92,200),(66,214),(52,262),(66,300),(86,298),(84,262),(108,230)], 76, 302)
    if pose == 'sit': arms = down + mir(down)
    if pose == 'joy': u = arm([(100,214),(62,196),(34,140),(26,84),(6,84),(14,160),(44,224),(90,250)], 18, 74); arms = u + mir(u); ey = happy(118, 102, 20) + happy(182, 102, 20); m = 'joy'
    if pose == 'see': u = arm([(92,246),(50,214),(48,150),(86,112),(104,130),(80,164),(82,204),(112,226)], 114, 104); arms = u + mir(u); ey = ''; m = 'flat'
    if pose == 'hear': u = arm([(92,246),(44,222),(24,168),(34,122),(58,126),(54,166),(78,204),(112,226)], 48, 112); arms = u + mir(u); ey = shut(118, 104, 18) + shut(182, 104, 18); m = 'flat'
    if pose == 'speak': u = arm([(92,250),(52,226),(60,184),(112,164),(124,184),(94,204),(98,220),(114,232)], 134, 168); arms = u + mir(u); m = 'kiss'
    if pose == 'wow': u = arm([(100,214),(72,218),(52,190),(66,156),(86,160),(80,186),(96,206)], 72, 156); arms = u + mir(u); ey = eye(118, 98, 23, 27) + eye(182, 98, 23, 27); m = 'oh'
    brow = line('M98 72Q116 62 134 74M166 74Q184 62 202 72', 6, fur2)
    save(name, 300, 366, tail + legs + bod + ears + head + brow + ey + nose + mouths[m] + arms + hat)
for i, (a, b) in enumerate(FUR):
    for p in ('sit', 'joy') + (('wow',) if i < 2 else ()): monkey(f'mk{i}-{p}', a, b, p)
for p in ('see', 'hear', 'speak'): monkey('stone-' + p, '#c79a5c', '#e2bd80', p, False)
def swing(name, a, b):     # hangs by one hand from a vine
    P = lambda d, c=a: st(d, c, 'fu')
    save(name, 260, 330, P(S([(150,250),(200,262),(226,300),(208,322),(194,306),(178,290),(140,282)]), mix(a, '#1a0c08', .28)) + P(S([(120,150),(98,96),(104,30),(126,28),(126,92),(150,146)])) + sm(S([(96,24),(108,6),(130,6),(138,24),(126,40),(104,40)]), b) + P(S([(92,226),(60,262),(62,300),(86,300),(92,274),(124,250)])) + P(S([(160,230),(178,268),(166,306),(188,310),(206,270),(190,220)])) + sm(E(74, 304, 20, 13), b) + sm(E(178, 312, 20, 13), b) + P(S([(130,140),(172,158),(180,214),(150,254),(110,250),(86,212),(96,160)])) + sm(E(134, 210, 28, 32), b) + P(S([(170,170),(214,178),(236,150),(250,160),(230,200),(176,204)])) + sm(E(242, 150, 15), b) +
      P(E(62, 118, 20, 22)) + P(E(190, 118, 20, 22)) + sm(E(62, 120, 11, 13), b) + sm(E(190, 120, 11, 13), b) + P(S([(126,62),(170,76),(184,118),(170,160),(126,178),(82,160),(68,118),(82,76)])) + sm(S([(126,98),(148,86),(170,104),(162,130),(166,152),(126,172),(86,152),(90,130),(82,104),(104,86)]), b) + eye(104, 114, 13, 15) + eye(148, 114, 13, 15) + f'<path d="M118 132Q126 126 134 132Q132 140 126 142Q120 140 118 132Z" fill="{INK}"/>' + line('M106 150Q126 166 146 150', 6))
swing('mk2-swing', *FUR[2]); swing('mk1-swing', *FUR[1])

# ---------- rings for the tower: a stone wheel seen from the side, and the carved faces set in the middle of each
RING = [('#d8573c', 'ruby'), ('#e98a2e', 'sun'), ('#e8bf3e', 'gold'), ('#55a65f', 'jade'), ('#2aa6a4', 'turq'), ('#3f69c4', 'lap'), ('#8b5bb8', 'plum')]
for i, (c, n) in enumerate(RING):
    w = 250 + i * 50; d = S([(16,34),(24,14),(60,8),(w/2,5),(w-60,8),(w-24,14),(w-16,34),(w-14,60),(w-22,88),(w-60,96),(w/2,99),(60,96),(22,88),(14,60)], .16); s = st(d, c)
    s += cut(f'M22 28Q{w/2} 20 {w-22} 28M22 78Q{w/2} 86 {w-22} 78', 5)
    side = (w - 150) / 2 - 24; k = max(1, int(side // 36))
    for q in range(k):
        x = 40 + q * 36 + (side - k * 36) / 2 + 6
        for X in (x, w - x):
            s += [inl(star(X, 53, 15, 7, 4), GOLD), inl(E(X, 53, 12), BONE) + inl(E(X, 53, 5), c), inl(f'M{X-13} 66L{X} 38L{X+13} 66Z', TURQ), inl(f'M{X-12} 53L{X} 38L{X+12} 53L{X} 68Z', GOLD), inl(E(X, 53, 13), GOLD) + inl(E(X, 53, 6), LAP), inl(f'M{X-13} 40H{X+13}V66H{X+3}V50H{X-3}V66H{X-13}Z', TURQ), inl(star(X, 53, 16, 8, 6), BONE)][i]
    save('ring-' + str(i + 1), w, 104, s)
def face(n, e, m, c='#edc585'):
    save('face-' + n, 150, 100, st(E(24, 50, 17, 19), SAND2) + st(E(126, 50, 17, 19), SAND2) + st(S([(75,4),(108,14),(122,46),(108,82),(75,96),(42,82),(28,46),(42,14)]), SAND2) + sm(S([(75,28),(92,16),(110,30),(106,54),(108,74),(75,90),(42,74),(44,54),(40,30),(58,16)]), c) + e + f'<path d="M68 52Q75 48 82 52Q80 60 75 61Q70 60 68 52Z" fill="{INK}"/>' + m)
face('a', eye(58, 40, 10) + eye(92, 40, 10), line('M56 70Q75 84 94 70', 5)); face('b', happy(58, 42, 10) + happy(92, 42, 10), f'<path d="M54 66Q75 72 96 66Q94 86 75 86Q56 86 54 66Z" fill="#7a2030" stroke="{INK}" stroke-width="4"/>')
face('c', shut(58, 40, 10) + shut(92, 40, 10), f'<ellipse cx="75" cy="74" rx="7" ry="8" fill="#7a2030" stroke="{INK}" stroke-width="4"/>'); face('d', eye(58, 40, 10) + eye(92, 40, 10) + line('M44 24L66 30M106 24L84 30', 6), line('M58 76Q75 66 92 76', 5))
save('pole', 90, 420, au('M31 60Q34 40 45 40Q56 40 59 60L62 414H28Z') + ''.join(cut(f'M31 {y}Q45 {y+8} 59 {y}', 4) for y in range(96, 400, 44)) + au(star(45, 38, 36, 22, 8)) + inl(E(45, 38, 13), TERRA))
save('plinth', 420, 110, st('M8 20Q210 4 412 20L404 54H16Z', PALE) + st('M26 50H394L384 104H36Z', SAND) + ''.join(cut(f'M{x} 66H{x+34}V92H{x+12}V78H{x+22}', 5) for x in range(56, 340, 52)) + ''.join(inl(E(x, 34, 8), TURQ if i % 2 else TERRA) for i, x in enumerate(range(50, 380, 40))))
save('plinth-sun', 420, 110, st('M8 20Q210 4 412 20L404 54H16Z', '#f7dc9c') + st('M26 50H394L384 104H36Z', SAND) + ''.join(cut(f'M{x} 66H{x+34}V92H{x+12}V78H{x+22}', 5) for x in (56, 108, 290, 342)) + au(star(210, 66, 46, 30, 10)) + inl(E(210, 66, 20), TERRA))

# ---------- sun-disc lanterns (lights out) and torch bowls (binary)
def disc(n, on):
    rays = star(110, 110, 104, 78, 14)
    if on: b = f'<circle cx="110" cy="110" r="108" fill="#ffb52e" opacity=".5" filter="url(#bl)"/>' + au(rays) + f'<circle cx="110" cy="110" r="66" fill="url(#hot)" stroke="{INK}" stroke-width="5"/>' + eye(88, 100, 11) + eye(132, 100, 11) + f'<circle cx="89" cy="102" r="6" fill="{INK}"/><circle cx="133" cy="102" r="6" fill="{INK}"/>' + line('M84 128Q110 152 136 128', 7) + ''.join(f'<ellipse cx="{x}" cy="122" rx="11" ry="7" fill="#f26a2a" opacity=".5"/>' for x in (72, 148))
    else: b = st(rays, '#6d6a86') + st(E(110, 110, 66), '#8784a2') + shut(88, 104, 12) + shut(132, 104, 12) + cut('M96 134Q110 142 124 134', 5) + ''.join(cut(f'M{f(pol(110,110,74,a)[0])} {f(pol(110,110,74,a)[1])}L{f(pol(110,110,86,a)[0])} {f(pol(110,110,86,a)[1])}', 4) for a in range(0, 360, 45))
    save(n, 220, 220, b, '<radialGradient id="hot" cx=".4" cy=".34" r=".75"><stop offset="0" stop-color="#fffbd6"/><stop offset=".5" stop-color="#ffd64a"/><stop offset="1" stop-color="#f58a1c"/></radialGradient>')
disc('disc-on', True); disc('disc-off', False)
bowl = st('M20 150Q100 170 180 150Q176 206 130 220L138 262H62L70 220Q24 206 20 150Z', SAND) + st('M12 136Q100 120 188 136Q194 150 188 160Q100 178 12 160Q6 150 12 136Z', PALE) + ''.join(inl(f'M{x-9} 196L{x} 180L{x+9} 196L{x} 208Z', TURQ) for x in (64, 100, 136)) + cut('M74 238H126', 5)
save('bowl', 200, 268, '<ellipse cx="100" cy="142" rx="76" ry="9" fill="#2a1710"/>' + bowl + '<ellipse cx="100" cy="140" rx="74" ry="8" fill="#2a1710" opacity=".85"/><path d="M60 140L82 128L104 138L122 126L142 140Z" fill="#4a3a34"/>')
flm = lambda s: f'<path d="M{100-46*s} 128Q{100-60*s} 84 {100-30*s} 56Q{100-28*s} 78 {100-14*s} 80Q{100-22*s} 34 {100+10*s} 6Q{100+8*s} 40 {100+28*s} 56Q{100+34*s} 46 {100+32*s} 34Q{100+64*s} 74 {100+48*s} 128Q100 150 {100-46*s} 128Z"'
def flame(n, flip): save(n, 200, 150, (f'<g transform="translate(200 0) scale(-1 1)">' if flip else '<g>') + flm(1.05) + ' fill="#ff6a1a" opacity=".5" filter="url(#bl3)"/>' + flm(.95) + ' fill="#f4581c"/><g transform="translate(20 34) scale(.8)">' + flm(.86) + ' fill="#ffad25"/></g><g transform="translate(46 72) scale(.54)">' + flm(.8) + ' fill="#fff1a8"/></g></g>', '', False)
flame('fire-a', False); flame('fire-b', True)
(OUT / 'fire-c.svg').write_text((OUT / 'fire-a.svg').read_text().replace('#ff6a1a', '#28c8ff').replace('#f4581c', '#1f8fe0').replace('#ffad25', '#4fe0d0').replace('#fff1a8', '#eafff2'))
save('sconce', 130, 250, st('M18 94Q65 112 112 94Q106 128 82 138L74 236Q65 246 56 236L48 138Q24 128 18 94Z', DEEP) + au('M12 82Q65 72 118 82Q122 94 118 102Q65 114 12 102Q8 94 12 82Z') + au(RR(46, 142, 38, 14, 5)) + au(RR(50, 206, 30, 12, 5)) + '<ellipse cx="65" cy="86" rx="44" ry="6" fill="#2a1710"/>')
save('halo', 200, 200, '<circle cx="100" cy="100" r="100" fill="url(#hh)"/>', '<radialGradient id="hh"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb648" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a1c" stop-opacity="0"/></radialGradient>', False)

# ---------- tiles: glazed plaques with a number, and six animals who sit on them
TC = ['#d8573c', '#2aa6a4', '#e0a02c', '#4f9a58', '#3f69c4', '#8b5bb8']
save('plaq-blank', 120, 120, st(RR(6, 6, 108, 108, 14), PALE) + cut(RR(16, 16, 88, 88, 8), 4, INK, .35), '', False); save('plaq-hole', 120, 120, f'<path d="{RR(6,6,108,108,14)}" fill="#8f6233"/><path d="{RR(6,6,108,108,14)}" fill="none" stroke="{INK}" stroke-width="7" opacity=".45"/><path d="M12 108V24Q12 12 24 12H108" fill="none" stroke="#4a2c14" stroke-width="9" opacity=".55" stroke-linecap="round"/><path d="M110 22V98Q110 110 98 110H18" fill="none" stroke="#e9c083" stroke-width="5" opacity=".7" stroke-linecap="round"/>', '', False)
for i, c in enumerate(TC): save(f'plaq-{i+1}', 120, 120, st(RR(6, 6, 108, 108, 14), c) + f'<path d="{RR(17,17,86,86,9)}" fill="none" stroke="#ffe9b0" stroke-width="4" opacity=".75"/>' + ''.join(inl(E(x, y, 5), GOLD) for x, y in [(24,24),(96,24),(24,96),(96,96)]), '', False)
def ani(n, b): save('ani-' + n, 200, 200, b)
P = lambda d, c: st(d, c, 'fu')
def eyz(x, y, r, dx=66): return ''.join(eye(X, y, r) + f'<circle cx="{X+2}" cy="{y+3}" r="{f(r*.58)}" fill="{INK}"/><circle cx="{X-3}" cy="{y-3}" r="{f(r*.24)}" fill="#fff"/>' for X in (x, 200 - x))
ani('dog', P(S([(48,46),(20,60),(12,116),(30,142),(52,124),(66,72)]), '#7a4526') + P(S([(152,46),(180,60),(188,116),(170,142),(148,124),(134,72)]), '#7a4526') + P(S([(100,26),(146,42),(162,94),(148,146),(100,176),(52,146),(38,94),(54,42)]), '#d99a55') + P(S([(120,34),(150,50),(156,92),(128,104),(110,74)]), '#8d5530') + sm(S([(100,104),(134,116),(138,146),(100,172),(62,146),(66,116)]), BONE) + eyz(72, 86, 14) + f'<path d="M84 112Q100 104 116 112Q112 128 100 130Q88 128 84 112Z" fill="{INK}"/>' + line('M100 130V142M80 144Q90 156 100 142Q110 156 120 144', 6) + '<path d="M92 152Q100 148 108 152Q110 172 100 172Q90 172 92 152Z" fill="#e8607a"/>')
ani('cat', P('M40 92L34 20L88 50ZM160 92L166 20L112 50Z', '#5d6f8a') + sm('M50 74L46 40L74 56ZM150 74L154 40L126 56Z', '#f2b0a8') + P(S([(100,38),(150,52),(174,104),(154,152),(100,174),(46,152),(26,104),(50,52)]), '#7f93b0') + line('M100 42V66M82 46L86 66M118 46L114 66', 7, '#4a5a74') + sm(S([(100,112),(128,122),(130,146),(100,162),(70,146),(72,122)]), BONE) + ''.join(f'<ellipse cx="{x}" cy="96" rx="17" ry="18" fill="#f6d34a" stroke="{INK}" stroke-width="5"/><ellipse cx="{x}" cy="97" rx="6" ry="13" fill="{INK}"/>' for x in (66, 134)) + '<path d="M90 118H110L100 130Z" fill="#e8607a"/>' + line('M100 130V138M84 142Q92 150 100 138Q108 150 116 142M52 126L20 120M52 136L22 142M148 126L180 120M148 136L178 142', 5))
ani('rabbit', P(S([(70,86),(48,54),(46,14),(66,4),(84,30),(92,72)]), '#d9c2a8') + P(S([(130,86),(152,54),(154,14),(134,4),(116,30),(108,72)]), '#d9c2a8') + sm(S([(72,70),(60,46),(60,22),(70,20),(78,40),(82,64)]), '#f2a6a0') + sm(S([(128,70),(140,46),(140,22),(130,20),(122,40),(118,64)]), '#f2a6a0') + P(S([(100,64),(146,78),(162,122),(144,164),(100,184),(56,164),(38,122),(54,78)]), '#efdcc2') + eyz(72, 116, 14) + '<path d="M90 134H110L100 146Z" fill="#e8607a"/>' + line('M100 146V152M84 156Q92 162 100 152Q108 162 116 156', 5) + f'<path d="M90 160H110V176H90Z" fill="#fff" stroke="{INK}" stroke-width="4"/><path d="M100 160V176" stroke="{INK}" stroke-width="3"/>')
ani('frog', P(E(56, 58, 32, 34), '#4f9a3c') + P(E(144, 58, 32, 34), '#4f9a3c') + P(S([(100,58),(156,70),(188,116),(172,160),(100,178),(28,160),(12,116),(44,70)]), '#62b34a') + sm(S([(100,122),(160,124),(158,154),(100,170),(42,154),(40,124)]), '#d9ecA0'.lower()) + eyz(56, 54, 20) + line('M40 122Q100 158 160 122', 7) + f'<circle cx="90" cy="104" r="4" fill="{INK}"/><circle cx="110" cy="104" r="4" fill="{INK}"/>')
ani('monkey', P(E(30, 104, 24, 28), '#8d4f26') + P(E(170, 104, 24, 28), '#8d4f26') + sm(E(30, 106, 13, 16), '#f2c795') + sm(E(170, 106, 13, 16), '#f2c795') + P('M80 36Q74 10 96 18Q104 4 116 16Q132 16 122 40Z', '#8d4f26') + P(S([(100,28),(152,44),(172,100),(154,152),(100,178),(46,152),(28,100),(48,44)]), '#8d4f26') + sm(S([(100,72),(126,54),(154,76),(150,112),(154,146),(100,170),(46,146),(50,112),(46,76),(74,54)]), '#f2c795') + eyz(74, 92, 14) + f'<path d="M90 116Q100 110 110 116Q108 126 100 128Q92 126 90 116Z" fill="{INK}"/>' + line('M72 142Q100 164 128 142', 7))
ani('fox', P('M30 96L22 18L82 48ZM170 96L178 18L118 48Z', '#d8632a') + sm('M42 74L38 40L68 56ZM158 74L162 40L132 56Z', '#4a2a20') + P(S([(100,38),(148,50),(182,102),(142,144),(100,184),(58,144),(18,102),(52,50)]), '#e8742e') + sm(S([(100,120),(140,102),(170,108),(138,142),(100,182),(62,142),(30,108),(60,102)]), BONE) + eyz(68, 96, 14) + f'<path d="M86 146Q100 138 114 146Q110 162 100 166Q90 162 86 146Z" fill="{INK}"/>')
save('brush', 120, 120, line('M96 14L58 62', 16, DEEP) + line('M94 14L58 60', 8, SAND2) + au('M44 54L66 74L56 84L34 64Z') + sm('M32 62L58 88Q46 112 12 110Q8 82 32 62Z', '#e9d2a0') + line('M20 104L38 78M30 106L46 84', 4, DEEP, 'opacity=".6"'))

# ---------- the hall
save('pillar', 220, 700, st('M34 90H186L176 612H44Z', SAND) + st('M14 34H206L194 96H26Z', PALE) + st('M4 6H216V40H4Z', SAND) + st('M36 604H184L206 652H14Z', PALE) + st('M4 646H216V696H4Z', SAND) + ''.join(inl(E(x, 66, 10), TURQ if i % 2 else TERRA) for i, x in enumerate(range(48, 190, 31))) + cut('M62 116V590M158 116V590', 6) +
  ''.join(cut(f'M{78} {y}H{142}V{y+44}H{92}V{y+18}H{126}V{y+30}H{108}', 6) for y in (520, 300)) + st(E(110, 190, 44, 50), PALE) + cut('M92 178H98M122 178H128M94 208Q110 220 126 208M110 184V198', 8) + inl(star(110, 128, 18, 9, 8), GOLD) + inl('M80 400L110 370L140 400L110 430Z', TURQ) + inl('M94 400L110 384L126 400L110 416Z', GOLD) + ''.join(inl(E(x, 470, 9), LAP) for x in (84, 110, 136)))
def leafy(d, c, vein): return st(d, c, 'fu') + line(vein, 4, mix(c, '#fff8c0', .45), 'opacity=".8"')
random.seed(5)
def vine(n, h, sd):
    r = random.Random(sd); d = 'M60 0'; p = [(60, 0)]
    for y in range(40, h + 1, 40): p.append((60 + r.uniform(-9, 9), y))
    b = line(S(p, .18, False), 13, '#2f5a2a') + line(S(p, .18, False), 6, '#5c9440')
    for i, (x, y) in enumerate(p[1:]):
        s = 1 if i % 2 else -1; L = r.uniform(34, 50); c = r.choice(['#4c9a3e', '#3a8a48', '#6bb044', '#2f7a44']); b += leafy(S([(x, y), (x + s * L * .4, y - 18), (x + s * L, y - 2), (x + s * L * .55, y + 16)]), c, f'M{f(x)} {f(y)}L{f(x+s*L*.8)} {f(y-1)}')
        if r.random() < .28: b += ''.join(sm(S([(x, y), pol(x, y, 13, a - 24), pol(x, y, 19, a), pol(x, y, 13, a + 24)]), '#f06a8a') for a in range(0, 360, 72)) + sm(E(x, y, 6), GOLD)
    save(n, 120, h + 24, b)
vine('vine-a', 420, 3); vine('vine-b', 300, 8)
def fern(n, cols, k, sd):
    r = random.Random(sd); b = ''
    for i in range(k):
        a = -164 + i * 148 / (k - 1) + r.uniform(-6, 6); L = r.uniform(130, 190); x, y = pol(200, 200, L, a); mx, my = pol(200, 200, L * .55, a - 10); px, py = -(y - 200) / L, (x - 200) / L; W = r.uniform(17, 26); c = cols[i % len(cols)]
        b += leafy(S([(200, 204), (mx + px * W, my + py * W), (x, y), (mx - px * W, my - py * W)], .2), c, f'M200 200Q{f(mx)} {f(my)} {f(x)} {f(y)}')
    save(n, 400, 214, b)
fern('fern-a', ['#2f7a44', '#4c9a3e', '#6bb044'], 9, 2); fern('fern-b', ['#1f6a52', '#3a8a48', '#83b83e'], 7, 6)
save('lion', 220, 210, st(star(110, 104, 104, 82, 11), SAND2) + st(S([(110,26),(166,42),(184,100),(164,160),(110,184),(56,160),(36,100),(54,42)]), PALE) + st(S([(110,96),(140,104),(160,134),(110,150),(60,134),(80,104)]), SAND) + f'<path d="M70 146Q110 164 150 146Q148 196 110 198Q72 196 70 146Z" fill="#2a1710"/>' + cut('M58 82Q76 66 94 80M126 80Q144 66 162 82', 8) + ''.join(inl(E(x, 92, 11), TURQ) for x in (78, 142)) + f'<path d="M96 112Q110 104 124 112Q120 126 110 128Q100 126 96 112Z" fill="{INK}"/>' + f'<path d="M80 150L88 168L96 154ZM140 150L132 168L124 154Z" fill="{BONE}"/>')
save('sundisc', 320, 320, au(star(160, 160, 154, 112, 16)) + st(E(160, 160, 104), TERRA) + au(E(160, 160, 88)) + st(E(160, 160, 74), '#f7cf6a') + ''.join(inl(E(*pol(160, 160, 96, a), 6), TURQ) for a in range(0, 360, 30)))
save('sunface', 160, 160, f'<g fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round" opacity=".8"><path d="M40 62Q54 48 68 62M92 62Q106 48 120 62M80 70V92Q72 98 80 100M46 112Q80 136 114 112"/></g>' + ''.join(f'<ellipse cx="{x}" cy="102" rx="13" ry="8" fill="{TERRA}" opacity=".5"/>' for x in (36, 124)))
save('gong', 240, 250, line('M30 244V30M210 244V30M16 34H224', 18, INK) + line('M30 242V32M210 242V32M18 34H222', 11, TERRA) + line('M84 40V66M156 40V66', 5, DEEP) + au(E(120, 138, 76)) + cut(E(120, 138, 56), 5) + inl(star(120, 138, 38, 18, 8), TERRA) + au(E(120, 138, 13)))
save('pot', 190, 190, st(S([(46,46),(24,92),(34,150),(70,182),(120,182),(156,150),(166,92),(144,46)]), TERRA) + st(RR(34, 22, 122, 30, 12), '#e07a50') + cut('M30 84Q95 100 160 84', 5) + ''.join(inl(f'M{x-13} 124L{x} 102L{x+13} 124L{x} 146Z', TURQ if i % 2 else GOLD) for i, x in enumerate((50, 80, 110, 140))) + '<ellipse cx="95" cy="30" rx="50" ry="8" fill="#2a1710"/>')
SK = '#3fa564'
save('snakehead', 170, 150, st(S([(26,92),(20,54),(52,22),(104,18),(146,42),(158,76),(138,106),(92,120),(48,116)]), SK, 'fu') + sm(S([(60,104),(100,98),(146,88),(134,110),(92,124),(54,120)]), '#e6e59a') + ''.join(inl(E(x, y, 7), GOLD) for x, y in [(50,48),(72,36),(44,72)]) + eye(98, 46, 17, 19) + line('M84 92Q120 98 150 80', 6) + '<path d="M150 84Q164 92 168 86M156 87Q164 98 162 104" fill="none" stroke="#e0405a" stroke-width="5" stroke-linecap="round"/>')
save('snakebit', 90, 90, st(E(45, 45, 38), SK, 'fu') + inl('M26 45L45 24L64 45L45 66Z', GOLD) + inl('M35 45L45 34L55 45L45 56Z', TERRA))
save('scarab', 180, 170, line('M42 62L14 44M36 92L8 96M44 122L20 144M138 62L166 44M144 92L172 96M136 122L160 144', 9, INK) + st(S([(90,48),(132,62),(146,104),(126,146),(90,160),(54,146),(34,104),(48,62)]), TURQ) + cut('M90 60V156M48 80Q90 62 132 80', 5) + st(S([(90,14),(124,28),(128,56),(90,66),(52,56),(56,28)]), LAP) + eye(74, 36, 9) + eye(106, 36, 9) + inl(E(68, 108, 9), GOLD) + inl(E(112, 108, 9), GOLD))
save('scarabwing', 150, 90, sm(S([(6,60),(40,20),(100,6),(144,24),(130,58),(70,80)]), '#bfe9e2') + line('M10 60L120 24M20 62L110 50', 4, TURQ))
save('doorframe', 360, 440, st('M10 434V120L60 40H300L350 120V434H290V150L262 100H98L70 150V434Z', PALE) + st('M50 34H310L296 6H64Z', SAND) + ''.join(inl(E(x, 68, 10), c) for x, c in zip(range(100, 280, 32), [TURQ, TERRA, GOLD, GOLD, TERRA, TURQ])) + ''.join(cut(f'M{x} {y}H{x+30}V{y+34}H{x+10}V{y+16}', 6) for x in (24, 304) for y in (160, 230, 300, 370)))
save('door', 230, 340, st('M4 338V54L32 4H198L226 54V338Z', SAND2) + cut('M115 8V336M20 110H210M20 230H210', 6) + st(E(115, 168, 52), PALE) + inl(star(115, 168, 40, 20, 8), GOLD) + inl(E(115, 168, 13), TURQ) + ''.join(inl(E(x, y, 9), TERRA) for x, y in [(60,70),(170,70),(60,280),(170,280)]))
save('ledge', 420, 90, st('M6 10H414V44H6Z', PALE) + st('M24 40H396L384 84H36Z', SAND) + ''.join(inl(f'M{x-14} 68L{x} 50L{x+14} 68Z', TURQ if i % 2 else TERRA) for i, x in enumerate(range(60, 380, 34))))

# ---------- things to throw, and treasure from behind the door
save('coconut', 130, 130, P(E(65, 68, 56, 54), '#7a4a26') + line('M22 60Q40 30 70 24M18 84Q44 52 108 40M30 108Q60 76 116 72M56 120Q86 100 112 100', 4, '#b07a44', 'opacity=".7"') + ''.join(f'<circle cx="{x}" cy="{y}" r="8" fill="{INK}"/>' for x, y in [(52,54),(78,54),(65,76)]))
save('cocohalf', 130, 90, P('M6 24Q10 84 65 86Q120 84 124 24Z', '#7a4a26') + sm(E(65, 24, 58, 18), '#fffaf0') + f'<ellipse cx="65" cy="25" rx="42" ry="11" fill="#cfe9ea"/>')
save('banana', 170, 120, sm(S([(14,40),(30,30),(56,64),(100,78),(146,54),(158,34),(166,46),(150,92),(98,114),(44,94)]), '#f7d038') + line('M34 48Q60 88 104 92Q140 88 158 56', 4, '#c98a18', 'opacity=".7"') + f'<path d="M12 42L22 24L34 30L30 42Z" fill="{DEEP}"/><path d="M156 34L160 24L168 28L166 44Z" fill="{DEEP}"/>')
save('peel', 150, 100, sm('M66 20Q74 8 84 20Q92 44 134 74Q146 88 126 90Q92 82 78 58Q80 84 74 94Q62 94 64 58Q46 82 16 88Q0 84 12 72Q54 48 66 20Z', '#f7d038') + line('M74 26Q74 60 72 84M80 30Q96 60 124 80', 4, '#c98a18', 'opacity=".6"'))
save('mango', 130, 140, line('M70 26Q68 14 76 6', 7, DEEP) + leafy('M74 18Q98 0 122 14Q100 34 74 18Z', '#4c9a3e', 'M76 18L112 14') + sm(S([(66,24),(104,38),(120,80),(98,124),(56,130),(18,102),(16,58),(38,30)]), '#f2902c') + f'<path d="{S([(30,54),(54,34),(70,44),(48,72),(28,84)])}" fill="#f25a3a" opacity=".55"/>')
save('idol', 150, 190, au('M36 186L44 120Q18 104 24 62Q30 14 75 12Q120 14 126 62Q132 104 106 120L114 186Z') + cut('M46 60Q58 46 70 60M80 60Q92 46 104 60M75 64V84Q66 90 75 92M50 104Q75 120 100 104M50 146H100M46 166H104', 7) + inl(E(75, 28, 9), TERRA))
for n, c in dict(ruby='#d8344a', turq=TURQ, lap='#3a68d8', jade='#46b06a', amber='#f0a02c').items():
    q = [(50,6),(90,34),(76,88),(24,88),(10,34)]; pts = 'L'.join(f'{x} {y}' for x, y in q); m = [(50,30),(68,44),(62,68),(38,68),(32,44)]
    save('gem-' + n, 100, 96, f'<path d="M{pts}Z" fill="{c}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>' + ''.join(f'<path d="M{q[i][0]} {q[i][1]}L{q[(i+1)%5][0]} {q[(i+1)%5][1]}L{m[(i+1)%5][0]} {m[(i+1)%5][1]}L{m[i][0]} {m[i][1]}Z" fill="{mix(c, "#ffffff" if t > 0 else "#1a0830", abs(t))}"/>' for i, t in enumerate([.25, -.18, -.4, -.12, .55])) + f'<path d="M{"L".join(f"{x} {y}" for x, y in m)}Z" fill="{mix(c, "#ffffff", .38)}"/><path d="M24 34L44 20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>', '', False)
save('coin', 90, 90, au(E(45, 45, 40)) + cut(E(45, 45, 29), 4) + cut('M33 40H37M53 40H57M35 54Q45 62 55 54', 5))
save('crown', 200, 140, au('M14 124L6 34L52 74L100 10L148 74L194 34L186 124Z') + ''.join(inl(E(x, y, 9), c) for x, y, c in [(100,72,TERRA),(52,96,TURQ),(148,96,TURQ)]) + cut('M20 112H180', 5) + ''.join(au(E(x, y, 11)) for x, y in [(10,30),(100,12),(190,30)]))
save('chest', 260, 220, st(RR(16, 96, 228, 116, 12), '#9a5a2c') + st('M16 104Q16 26 130 26Q244 26 244 104Z', '#b56c36') + au(RR(8, 92, 244, 20, 6)) + au(RR(34, 34, 24, 178, 6)) + au(RR(202, 34, 24, 178, 6)) + au(RR(106, 84, 48, 54, 9)) + f'<circle cx="130" cy="104" r="8" fill="{INK}"/><path d="M126 106H134L138 126H122Z" fill="{INK}"/>')
save('chest-open', 260, 260, st('M22 128Q10 12 130 8Q250 12 238 128Z', '#7a4420') + '<ellipse cx="130" cy="136" rx="104" ry="30" fill="#ffd75a"/>' + ''.join(au(E(x, y, 20)) for x, y in [(60,128),(98,112),(140,118),(180,110),(206,132),(120,140),(160,142)]) + inl(star(110, 96, 20, 9, 5), '#d8344a') + inl(E(168, 92, 14), TURQ) + st(RR(16, 140, 228, 114, 12), '#9a5a2c') + au(RR(8, 134, 244, 20, 6)) + au(RR(34, 144, 24, 110, 6)) + au(RR(202, 144, 24, 110, 6)) + au(RR(106, 134, 48, 48, 9)))
save('drum', 170, 170, st('M22 34H148L132 160H38Z', TERRA) + ''.join(inl(f'M{x-15} 122L{x} 60L{x+15} 122Z', c) for x, c in [(48,GOLD),(85,TURQ),(122,GOLD)]) + sm(E(85, 34, 72, 22), BONE) + line('M14 38Q85 74 156 38', 6, DEEP))
save('toucan', 230, 200, line('M94 176V194M118 176V194', 8, '#3a5a8a') + P(S([(40,120),(8,172),(22,186),(60,160)]), '#201a2a') + P(S([(104,20),(150,40),(158,96),(136,160),(96,182),(56,160),(48,104),(66,44)]), '#2a2436') + sm(S([(108,58),(140,66),(140,104),(108,122),(84,98),(88,70)]), BONE) + sm(S([(140,42),(190,34),(222,62),(220,94),(204,88),(186,76),(140,76)]), '#f7a12c') + sm(S([(142,72),(188,76),(204,90),(176,92),(142,88)]), '#e0592c') + f'<path d="M206 48Q224 62 220 94L204 88Q210 66 196 40Z" fill="{INK}"/>' + eye(116, 56, 14))

# ---------- medals and tool icons
def medal(n, c, k): save('medal-' + n, 180, 220, f'<path d="M52 8L84 98L60 112L22 20Z" fill="{TERRA}" stroke="{INK}" stroke-width="5"/><path d="M128 8L96 98L120 112L158 20Z" fill="{TURQ}" stroke="{INK}" stroke-width="5"/>' + st(star(90, 144, 72, 60, 16), c, 'gl') + st(E(90, 144, 50), mix(c, '#ffffff', .22), 'gl') + sm(E(56, 144, 9, 11), mix(c, INK, .2)) + sm(E(124, 144, 9, 11), mix(c, INK, .2)) + cut('M72 134H78M102 134H108M84 146H96M68 158Q90 176 112 158', 7))
medal('g', '#f2b632', 0); medal('s', '#b9c4d2', 0); medal('b', '#cd7f45', 0)
def ic(n, b): save('i-' + n, 120, 120, b)
ic('play', P(E(20, 62, 14, 17), '#8d4f26') + P(E(100, 62, 14, 17), '#8d4f26') + P(S([(60,12),(92,24),(102,60),(92,92),(60,108),(28,92),(18,60),(28,24)]), '#8d4f26') + sm(S([(60,42),(76,32),(92,46),(90,68),(92,86),(60,102),(28,86),(30,68),(28,46),(44,32)]), '#f2c795') + happy(44, 56, 9) + happy(76, 56, 9) + f'<path d="M36 76Q60 82 84 76Q82 98 60 98Q38 98 36 76Z" fill="#7a2030" stroke="{INK}" stroke-width="4"/>')
ic('tower', au('M55 6H65V104H55Z') + ''.join(sm(RR(x, y, w, 22, 9), c) for x, y, w, c in [(36,32,48,'#d8573c'),(24,56,72,'#e8bf3e'),(12,80,96,'#2aa6a4')]) + st(RR(4, 102, 112, 14, 5), SAND))
ic('lights', au(star(60, 60, 56, 40, 12)) + sm(E(60, 60, 34), '#ffd64a') + line('M46 54H50M70 54H74M46 70Q60 82 74 70', 6))
ic('binary', '<g transform="translate(6 -2) scale(.54)">' + flm(.95) + ' fill="#f4581c"/><g transform="translate(20 34) scale(.8)">' + flm(.86) + ' fill="#ffad25"/></g></g>' + sm('M10 68Q60 82 110 68Q106 104 78 108H42Q14 104 10 68Z', SAND))
ic('grid', ''.join(sm(RR(x, y, 50, 50, 8), c) for x, y, c in [(6,6,'#d8573c'),(62,6,'#e8bf3e'),(6,62,'#2aa6a4'),(62,62,'#3f69c4')]) + ''.join(inl(E(x, y, 8), BONE) for x, y in [(31,31),(87,87),(87,31),(31,87)]))
ic('hint', P(S([(60,62),(20,20),(6,40),(14,66),(46,76)]), '#6bb044') + P(S([(60,62),(100,20),(114,40),(106,66),(74,76)]), '#6bb044') + sm(S([(60,30),(84,46),(90,78),(74,106),(60,112),(46,106),(30,78),(36,46)]), '#ffd64a') + eye(50, 60, 9) + eye(72, 60, 9) + f'<circle cx="51" cy="61" r="4.5" fill="{INK}"/><circle cx="73" cy="61" r="4.5" fill="{INK}"/>' + line('M48 82Q60 92 72 82', 5))
ic('again', line('M94 44A40 40 0 1 0 98 74', 17, INK) + line('M94 44A40 40 0 1 0 98 74', 10, TURQ) + f'<path d="M106 14L104 58L66 42Z" fill="{TURQ}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>')
ic('next', f'<path d="M10 44H60V18L110 60L60 102V76H10Z" fill="{JADE}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/><path d="M18 52H66V36" fill="none" stroke="#fff" stroke-width="5" opacity=".5"/>')
ic('dice', st('M60 6L112 30V84L60 114L8 84V30Z', PALE) + cut('M10 32L60 56L110 32M60 56V112', 5) + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="6" fill="{TERRA}"/>' for x, y in [(60,30),(34,64),(34,90),(86,62),(78,90),(96,82)]))
ic('door', st('M14 114V44L36 10H84L106 44V114Z', PALE) + sm('M32 114V52L46 32H74L88 52V114Z', DEEP) + inl(star(60, 72, 20, 10, 8), GOLD))
for n in range(2, 8):     # a small tower of n rings for each size
    b = au(RR(45, 4, 8, 104, 3)); hh = min(24, 84 / n)
    for i in range(n): w = 34 + (n - i - 1) * (56 / max(1, n - 1)) if n > 1 else 60; b += sm(RR(round(49 - w / 2, 1), round(96 - (i + 1) * hh, 1), round(w, 1), round(hh - 1.5, 1), round(hh * .32, 1)), RING[n - 1 - i][0])
    save(f'stack-{n}', 98, 112, b + st(RR(2, 96, 94, 14, 5), SAND), '', False)

# ---------- the hall itself (1600x900, floor line at 660) and the home tile
random.seed(12)
def jungle(y, amp, col, sd, step=46):
    r = random.Random(sd); p = [(-60, 700)]; x = -60
    while x < 1700: p.append((x, y + r.uniform(-amp, amp * .4))); x += r.uniform(step * .6, step * 1.4)
    p.append((1700, 700)); return f'<path d="{S(p, .24)}" fill="{col}"/>'
def palm(x, y, h, col, sd):
    r = random.Random(sd); tx, ty = x + r.uniform(-30, 30), y - h; b = line(f'M{x} {y}Q{x+8} {y-h*.5} {f(tx)} {f(ty)}', h * .05, col)
    for a in (-170, -145, -110, -70, -38, -10, 14, 166): ex, ey = pol(tx, ty, h * .42, a); mx, my = pol(tx, ty, h * .3, a - (14 if a > -90 else -14)); b += f'<path d="M{f(tx)} {f(ty)}Q{f(mx)} {f(my-h*.05)} {f(ex)} {f(ey+h*.1)}Q{f(mx)} {f(my+h*.06)} {f(tx)} {f(ty)}Z" fill="{col}"/>'
    return b
pyr = ''.join(f'<path d="M{800-w} {y+46}L{800-w+18} {y}H{800+w-18}L{800+w} {y+46}Z" fill="{c}"/>' for w, y, c in [(60, 214, '#c9b98a'), (104, 260, '#bcae84'), (150, 306, '#b0a67f'), (196, 352, '#a39f7a'), (244, 398, '#969876'), (292, 444, '#8a9272')]) + '<path d="M770 490L782 214H818L830 490Z" fill="#dccb9c"/><path d="M786 232H814V260H786Z" fill="#6d6a4c"/>'
view = '<rect x="380" y="60" width="840" height="640" fill="url(#sky)"/><circle cx="960" cy="200" r="190" fill="#fff6cf" opacity=".5" filter="url(#bl)"/><circle cx="960" cy="200" r="62" fill="#fffbe6"/>' + jungle(420, 40, '#a9c79a', 1) + pyr + jungle(500, 46, '#7fb07c', 2) + palm(520, 640, 330, '#5c9a68', 3) + palm(1090, 640, 380, '#5c9a68', 4) + '<path d="M1010 440Q1024 520 1014 640H1064Q1052 520 1050 440Z" fill="#e9fbf6" opacity=".85"/>' + jungle(585, 40, '#4c8f5e', 5, 60) + palm(455, 690, 330, '#2f7452', 6) + palm(1150, 690, 300, '#2f7452', 7) + jungle(640, 22, '#2f7452', 8, 70)
op = 'M430 664L470 150H1130L1170 664Z'; wall = f'<g filter="url(#wl)"><path d="M-20 -20H1620V672H-20Z{op}" fill-rule="evenodd" fill="#cf9d58"/></g>'; joints = ''
for r in range(9):
    y = 116 + r * 62; x = -30 - (r % 2) * 60
    while x < 1640:
        w = random.uniform(100, 170)
        if not (430 - 40 < x < 1170 + 20): joints += cut(f'M{f(x)} {y}V{y+60}', 4, INK, .4)
        x += w
    for a, b in ((0, 440 + (664 - y) * .078 - 6), (1160 - (664 - y) * .078 + 6, 1600)): joints += cut(f'M{a} {y}H{f(b)}', 4, INK, .4)
relief = ''
for cx in (120, 330, 1270, 1480):
    relief += st(E(cx, 250, 62), PALE) + cut(E(cx, 250, 46), 5) + (cut(f'M{cx-26} 240Q{cx-16} 228 {cx-6} 240M{cx+6} 240Q{cx+16} 228 {cx+26} 240M{cx-22} 266Q{cx} 284 {cx+22} 266M{cx} 244V256', 7) if cx in (120, 1480) else inl(star(cx, 250, 38, 18, 8), GOLD) + inl(E(cx, 250, 11), TURQ))
    relief += ''.join(cut(f'M{cx-50+q*52} {y}H{cx-50+q*52+44}V{y+44}H{cx-50+q*52+12}V{y+16}H{cx-50+q*52+30}V{y+30}', 6) for q in range(2) for y in (370, 480))
fr = st('M-20 -20H1620V96H-20Z', PALE) + ''.join(inl(f'M{x-22} 72L{x} 30L{x+22} 72Z', [TURQ, TERRA, LAP, GOLD][i % 4]) for i, x in enumerate(range(24, 1600, 58))) + cut('M0 86H1600M0 18H1600', 6)
frame = st('M414 664L456 130H1144L1186 664H1140L1106 176H494L460 664Z', PALE) + st('M440 108H1160L1144 160H456Z', '#f3d79c') + ''.join(inl(E(x, 134, 10), [TURQ, TERRA][i % 2]) for i, x in enumerate(range(490, 1130, 40)))
floor = f'<g filter="url(#wl)"><path d="M-20 660H1620V920H-20Z" fill="#c08a4a"/></g>' + ''.join(cut(f'M{800+i*88} 664L{800+i*180} 900', 5, INK, .42) for i in range(-9, 10)) + ''.join(cut(f'M0 {y}H1600', 5, INK, .42) for y in (704, 772)) + st('M420 650H1180L1200 684H400Z', PALE) + st('M396 680H1204L1226 716H374Z', '#e3b873')
shafts = ''.join(f'<path d="M{a} 170H{b}L{b-c} 900H{a-c-60}Z" fill="#fff3c0" opacity="{o}"/>' for a, b, c, o in [(560, 650, 330, .17), (720, 860, 380, .14), (940, 1010, 420, .17)])
shade = '<rect width="1600" height="900" fill="url(#vg)"/>'
moss = ''.join(f'<path d="{S([(x+math.cos(a/9*6.28)*R*random.uniform(.7,1.2), y+math.sin(a/9*6.28)*R*.4*random.uniform(.7,1.2)) for a in range(9)])}" fill="{c}" opacity=".75" filter="url(#wb)"/>' for x, y, R, c in [(40, 664, 70, '#6f8f3a'), (400, 672, 44, '#7f9f42'), (1230, 670, 60, '#6f8f3a'), (1560, 664, 80, '#7f9f42'), (250, 108, 40, '#7f9f42'), (1340, 106, 54, '#6f8f3a')])
BGD = lit('wl', 3, 5, .5, .035, 1.15, .12, 11, 54) + '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fdcd2"/><stop offset=".5" stop-color="#e9f0c2"/><stop offset="1" stop-color="#bfe0b0"/></linearGradient><radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".35" stop-color="#3a1808" stop-opacity="0"/><stop offset="1" stop-color="#3a1808" stop-opacity=".62"/></radialGradient>'
hall = view + wall + joints + relief + fr + frame + floor + moss + shafts + shade
(OUT / 'bg-temple.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><defs>{DEFS}{BGD}</defs>{hall}</svg>')
(OUT / 'bg-stone.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><defs>{lit("wl", 2, 5, .6, .05, 1.15, .12, 4, 55).replace("<feTurbulence", '<feTurbulence stitchTiles="stitch"')}</defs><g filter="url(#wl)"><path d="M-20 -20H440V240H-20Z" fill="#b9813f"/></g>{cut("M0 2H400M0 102H400M130 2V100M320 2V100M40 102V200M230 102V200", 4, INK, .45)}</svg>')
def inner(n): t = (OUT / f'{n}.svg').read_text(); return t[t.index('</defs>') + 7:-6]
def put(n, x, y, k): return f'<g transform="translate({x} {y}) scale({k})">{inner(n)}</g>'
pup = lambda x, y, r=7: f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/>'
(OUT / 'tile.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"><defs>{DEFS}{BGD}{(OUT / "disc-on.svg").read_text().split("<defs>")[1].split("</defs>")[0].split("</linearGradient>")[-1]}</defs><g transform="translate(-172 -40) scale(.615)">{hall}</g>' + put('vine-a', 20, -30, .8) + put('vine-b', 540, -20, .8) + put('pole', 276, 96, .82) + put('plinth-sun', 134, 402, .86) + ''.join(put(f'ring-{i}', x, y, k) for i, x, y, k in [(5, 168, 344, .68), (3, 190, 286, .72), (1, 224, 226, .74)]) + ''.join(put(f'face-{a}', x, y, k) for a, x, y, k in [('b', 268, 346, .7), ('a', 266, 288, .74), ('c', 264, 228, .76)]) + put('mk0-joy', -6, 214, .74) + put('mk1-wow', 446, 218, .72) + pup(524, 290) + pup(570, 290) + put('gem-ruby', 214, 430, .44) + put('coconut', 396, 424, .46) + '</svg>')
# ---------- the round buttons in the header
def hb(n, b): (OUT / f'{n}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 120 120"><defs>{DEFS}</defs>{b}</svg>')
horn = au('M10 46H34L66 20V100L34 74H10Z'); hb('bg-snd', horn + line('M80 42Q92 60 80 78M94 28Q116 60 94 92', 10, '#FBE8BE')); hb('bg-mut', horn + line('M80 46L108 74M108 46L80 74', 11, '#FBE8BE')); hb('bg-mus', st('M18 40H102L90 108H30Z', TERRA) + ''.join(inl(f'M{x-9} 92L{x} 58L{x+9} 92Z', GOLD) for x in (38, 60, 82)) + sm(E(60, 40, 44, 14), BONE) + line('M20 14L52 36M100 14L68 36', 8, '#FBE8BE'))
