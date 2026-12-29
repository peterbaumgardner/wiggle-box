import math, random
from kit import *
from kit import out, W, T, clip
RED, CREAM, TEAL, GOLD, NAVY, BROWN = '#d8362f', '#fff0d2', '#2f9a92', '#f0b030', '#27506b', '#8a4a26'
def walrus():
    sk, sk2, pad = '#b97f70', '#8a5149', '#f3d6ba'
    bd = cr([(60, 300), (40, 220), (52, 130), (100, 70), (190, 50), (280, 70), (328, 130), (340, 220), (320, 300)])
    o = W(p(bd, CREAM) + clip(bd, ''.join(r(0, y, 400, 22, 0, RED, None) for y in range(64, 330, 46))) + p(bd))
    v = 'M44 320L40 220Q44 120 104 70L150 60Q150 180 176 330Z'; v2 = 'M336 320L340 220Q336 120 276 70L230 60Q230 180 204 330Z'
    o += W(p(v, TEAL) + p(v2, TEAL) + p('M104 72Q136 120 122 190L156 214M276 72Q244 120 258 190L224 214', 'none', GOLD, 7) + scroll(66, 230, 1.2) + scroll(314, 230, 1.2, -1)) + ''.join(W(e(x, y, 9, f='url(#gold)', w=3), 'br') for x in (152, 228) for y in (244, 284))
    o += W(p('M190 70Q150 34 124 48Q116 74 128 100Q160 104 190 78Q220 104 252 100Q264 74 256 48Q230 34 190 70Z', GOLD) + e(190, 73, 15, 17, '#c9821e'), 'ws') + ''.join(e(x, y, 5, f=RED, s=None) for x, y in [(142, 64), (150, 86), (238, 64), (230, 86)])
    out('w-body', 380, 310, o)
    for nm, op in (('w-head', 0), ('w-laugh', 1)):
        h = cr([(150, 14), (208, 30), (238, 80), (250, 136), (262, 176), (232, 216), (150, 226), (68, 216), (38, 176), (50, 136), (62, 80), (92, 30)])
        o = W(p(h, sk) + clip(h, p('M30 150Q60 230 150 236Q240 230 270 150L280 260L20 260Z', sk2, None, x='opacity=".5"') + e(120, 44, 40, 20, '#d9a596', None, x_='opacity=".6"')) + p(h) + p('M118 42Q150 34 182 42M126 56Q150 50 174 56', 'none', sk2, 4))
        if op: o += W(p('M108 196Q150 188 192 196Q196 262 150 264Q104 262 108 196Z', '#5e1418') + p('M122 244Q150 222 178 244Q166 260 150 260Q134 260 122 244Z', '#e8604f', None), 'ws')
        else: o += p('M128 206Q150 220 172 206', 'none', INK, 5)
        o += W(p(cr([(96, 186), (128, 186), (124, 226), (110, 262), (100, 226)]), '#fffaf0') + p(cr([(204, 186), (172, 186), (176, 226), (190, 262), (200, 226)]), '#fffaf0'), 'ws')
        o += W(e(104, 164, 58, 42, pad) + e(196, 164, 58, 42, pad)) + ''.join(e(150 + q * x, y, 4, f=sk2, s=None) for q in (-1, 1) for x, y in [(30, 152), (52, 146), (74, 154), (42, 170), (64, 172), (84, 172)])
        o += ''.join(p(f'M{150+q*88} {y}Q{150+q*120} {y+a} {150+q*142} {y+b}', 'none', '#fffaf0', 4.5) for q in (-1, 1) for y, a, b in [(156, -10, -4), (170, 0, 12), (182, 8, 28)])
        o += W(e(150, 128, 27, 19, '#4a1f1c'), 'ws') + e(142, 121, 8, 5, '#c98a80', None)
        o += e(108, 88, 23, 25, '#fffaf0') + e(192, 88, 23, 25, '#fffaf0')
        o += W(p('M76 58Q104 34 134 56Q106 52 80 70Z', '#6b2a1c') + p('M224 58Q196 34 166 56Q194 52 220 70Z', '#6b2a1c'), 'ws') + e(66, 128, 18, 11, '#e8604f', None, x_='opacity=".45"') + e(234, 128, 18, 11, '#e8604f', None, x_='opacity=".45"')
        out(nm, 300, 272, o)
    out('w-lids', 140, 60, ''.join(e(x, 30, 23, 25, '#a56c5f') + p(f'M{x-22} 36Q{x} 52 {x+22} 36', 'none', INK, 5) for x in (28, 112)))
    out('pupil', 34, 38, e(17, 19, 14, 16, '#2a0f0c', None) + e(22, 12, 5, f='#fff', s=None) + e(12, 25, 2.5, f='#fff', s=None, x_='opacity=".7"'))
    a = limb([(56, 34), (50, 110), (56, 176)], [34, 30, 24]); fl = cr([(34, 166), (80, 164), (92, 204), (78, 236), (50, 240), (22, 226), (22, 196)])
    out('w-arm', 116, 250, W(p(fl, sk) + p('M50 212L46 234M64 212L64 236', 'none', sk2, 5)) + W(p(a, CREAM) + clip(a, ''.join(r(0, y, 120, 20, 0, RED, None) for y in range(10, 180, 42))) + p(a) + r(26, 158, 60, 20, 8, GOLD)))
    out('hat', 230, 110, W(p('M50 66L56 18Q115 4 174 18L180 66Z', '#f1cf83') + p('M56 26Q115 12 174 26M54 38Q115 26 176 38', 'none', '#cf9d47', 3) + p('M51 46Q115 34 179 46L180 70L50 70Z', RED) + e(115, 74, 106, 20, '#f1cf83') + p('M20 76Q115 98 210 76', 'none', '#cf9d47', 4)))
    out('chick', 110, 110, W(p(cr([(55, 14), (84, 30), (94, 62), (82, 92), (55, 100), (28, 92), (16, 62), (26, 30)]), '#ffd24a') + p('M50 14Q46 2 56 4Q58 0 64 8', 'none', '#e29a1e', 6) + p('M18 60Q2 56 6 74Q16 80 26 72Z', '#f0b030') + p('M92 60Q108 56 104 74Q94 80 84 72Z', '#f0b030')) + e(42, 48, 8, 9, '#2a0f0c', None) + e(68, 48, 8, 9, '#2a0f0c', None) + e(45, 45, 3, f='#fff', s=None) + e(71, 45, 3, f='#fff', s=None) + W(p('M44 60L55 54L66 60L55 72Z', '#ef7b2b'), 'ws') + e(30, 62, 7, 4, '#e8604f', None, x_='opacity=".5"') + e(80, 62, 7, 4, '#e8604f', None, x_='opacity=".5"'))
    out('mega', 170, 130, W(p('M24 50L130 12Q150 60 130 112L24 80Q10 64 24 50Z', RED) + p('M52 40L52 88M84 28L84 98', 'none', CREAM, 9) + e(134, 62, 18, 50, GOLD) + e(136, 62, 9, 36, '#5e1418')))
def crowd():
    # popcorn cart
    o = W(r(40, 330, 180, 34, 8, '#7a2a1a') + e(76, 366, 26, f=GOLD) + e(76, 366, 9, f=RED) + e(184, 366, 26, f=GOLD) + e(184, 366, 9, f=RED) + r(26, 230, 208, 110, 10, RED) + scroll(60, 270, 1.5) + scroll(200, 270, 1.5, -1) + p(star(130, 284, 34), GOLD) + p('M26 250L234 250', 'none', GOLD, 6))
    o += r(40, 96, 180, 140, 4, '#fff3cf', INK, 5) + '<g opacity=".95">' + ''.join(pop1(x, y, q) for x, y, q in POPS) + '</g>' + p('M60 104L84 104L56 190L48 190Z', '#ffffff', None, x='opacity=".55"') + W(p('M34 92L48 92L48 240L34 240ZM212 92L226 92L226 240L212 240Z', 'url(#brass)', w=3), 'br')
    o += W(p('M18 96Q22 60 60 50Q90 14 130 14Q170 14 200 50Q238 60 242 96Z', RED) + ''.join(p(f'M{x} 96Q{x+(130-x)*.35} 50 {130+(x-130)*.18} 18L{130+(x+36-130)*.18} 18Q{x+36+(130-x-36)*.35} 50 {x+36} 96Z', CREAM, None) for x in (40, 112, 184)) + p('M18 96Q22 60 60 50Q90 14 130 14Q170 14 200 50Q238 60 242 96Z') + ''.join(p(f'M{18+i*32} 94a16 16 0 0 0 32 0Z', RED if i % 2 else GOLD) for i in range(7)) + e(130, 12, 10, f=GOLD))
    out('popcorn', 260, 396, o)
    for i in (1, 2, 3): out(f'pop{i}', 56, 56, pop1(28, 28, 1.5, i))
    for nm, op in (('fish', 0), ('fish2', 1)):
        b = cr([(20, 44), (38, 22), (66, 16), (90, 28), (102, 44), (90, 62), (66, 72), (38, 66)])
        o = W(p(cr([(92, 42), (122, 14), (142, 18), (132, 42), (144, 70), (124, 76)]), '#f7a03a') + p('M104 42L132 24M104 46L134 66', 'none', '#d9641e', 4) + p('M52 20Q62 -2 86 8L82 26Z', '#f7a03a') + p(b, '#f26a28') + clip(b, p('M10 60Q60 84 110 56L110 90L10 90Z', '#ffcf7a', None) + ''.join(p(f'M{x} 30q8 12 0 26', 'none', '#c9481a', 3.5) for x in (62, 76, 90))) + p(b), 'ws')
        o += e(38, 38, 11, 12, '#fff', w=3) + e(35, 38, 6, 8, '#2a0f0c', None) + e(34, 35, 2, f='#fff', s=None) + (e(19, 52, 5, 7, '#7a1a14', w=3) if op else p('M18 50Q26 58 32 52', 'none', INK, 4))
        out(nm, 150, 88, o)
    bag = cr([(82, 60), (118, 60), (150, 100), (170, 160), (152, 214), (100, 230), (48, 214), (30, 160), (50, 100)])
    out('bag', 200, 240, p('M100 62L100 0', 'none', '#e8d8b8', 5) + p(bag, '#bfe9ee', '#5f9fae', 3, 'fill-opacity=".34"') + clip(bag, r(0, 112, 200, 140, 0, '#54b9c6', None, x_='opacity=".45"') + e(100, 112, 80, 8, '#d9f6f7', None, x_='opacity=".8"') + e(80, 226, 14, 8, '#8a6a4a', None) + e(110, 228, 18, 8, '#a5825c', None) + p('M130 226Q120 190 136 168Q126 150 134 134', 'none', '#3f8f5a', 6)) + p('M56 110Q40 150 56 200', 'none', '#fff', 7, 'opacity=".8"') + p('M146 122Q154 150 148 180', 'none', '#fff', 4, 'opacity=".6"') + W(p('M76 34Q100 54 124 34L116 62Q100 70 84 62Z', '#d9f2f3') + r(80, 54, 40, 14, 6, RED), 'ws'))
    for i, (n, c, c2) in enumerate([('red', '#e2433a', '#9c1f22'), ('gold', '#f5b534', '#b9741a'), ('teal', '#35a99f', '#17695f'), ('blue', '#4a7fd0', '#274b8c'), ('pink', '#e27a9f', '#a63f66'), ('cream', '#fff0d2', '#d1ab76')]):
        d = cr([(60, 8), (96, 24), (108, 62), (92, 100), (62, 124), (30, 100), (12, 62), (24, 24)])
        o = p(d, c) + clip(d, p('M4 70Q30 130 70 126Q110 110 112 50L130 140L0 140Z', c2, None, x='opacity=".45"') + e(38, 36, 13, 20, '#fff', None, x_='opacity=".75" transform="rotate(28 38 36)"') + e(90, 88, 5, 10, '#fff', None, x_='opacity=".35" transform="rotate(30 90 88)"')) + p(d) + p('M54 122L68 122L72 134L50 134Z', c)
        fc = '#3b1512'
        o += [e(48, 66, 5, 7, fc, None) + e(74, 66, 5, 7, fc, None) + p('M50 82Q61 92 72 82', 'none', fc, 4), p('M42 66Q48 60 54 66M68 66Q74 60 80 66', 'none', fc, 4) + e(61, 84, 5, 6, fc, None), e(48, 64, 6, 7, fc, None) + e(74, 64, 6, 7, fc, None) + p('M48 80Q61 98 74 80Z', '#7a1a14', fc, 3)][i % 3]
        out('b-' + n, 120, 140, o)
    out('pow', 150, 150, p(star(75, 75, 70, .55, 11), '#fff0d2') + p(star(75, 75, 46, .6, 11, -75), GOLD, RED, 5))
    out('dart', 130, 44, W(p('M96 16L128 22L96 28Z', '#8b93a0') + r(40, 14, 58, 16, 7, 'url(#brassv)') + p('M44 22L20 4L4 4L16 22L4 40L20 40Z', RED), 'ws'))
    # moles
    for nm, bonk in (('mole', 0), ('mole2', 1)):
        b = cr([(80, 20), (118, 38), (132, 84), (134, 160), (80, 170), (26, 160), (28, 84), (42, 38)])
        o = W(p(b, '#6f5a78') + clip(b, e(80, 136, 40, 50, '#b8a3b4', None)) + p(b) + p(cr([(28, 116), (8, 110), (6, 130), (28, 142)]), '#e9a08c') + p(cr([(132, 116), (152, 110), (154, 130), (132, 142)]), '#e9a08c'))
        o += W(p('M36 44Q38 6 80 6Q122 6 124 44Q80 32 36 44Z', GOLD) + p('M80 6L80 36', 'none', '#b9741a', 5) + e(80, 24, 13, f='#fff6c4'), 'ws')
        if bonk: o += ''.join(p(f'M{x-9} 62L{x+9} 78M{x+9} 62L{x-9} 78', 'none', INK, 6) for x in (56, 104)) + e(80, 112, 10, 9, '#7a1a14') + ''.join(p(star(x, y, 11), '#ffe28a', INK, 3) for x, y in [(30, 30), (132, 26), (80, 4)])
        else: o += e(58, 70, 13, 14, '#fff', w=4) + e(102, 70, 13, 14, '#fff', w=4) + e(58, 71, 7, 9, '#2a0f0c', None) + e(102, 71, 7, 9, '#2a0f0c', None) + e(61, 67, 3, f='#fff', s=None) + e(105, 67, 3, f='#fff', s=None) + p('M66 112Q80 124 94 112', 'none', INK, 5) + p('M74 113L74 122L86 122L86 113', '#fff', INK, 3)
        o += W(e(80, 92, 17, 13, '#f08a86'), 'ws')
        out(nm, 160, 174, o)
    o = W(r(6, 10, 468, 144, 12, TEAL) + r(6, 10, 468, 26, 8, GOLD) + ''.join(p(f'M{26+i*54} 154L{26+i*54+27} 40L{26+i*54+54} 154Z', '#247a74', None) for i in range(8)) + p(star(240, 98, 42, .6, 12), GOLD) + e(240, 98, 24, f=RED) + p('M222 104Q240 78 258 104M240 90L240 114', 'none', CREAM, 6))
    out('molebox', 480, 160, o)
    # high striker
    o = W(r(30, 80, 80, 400, 10, CREAM) + ''.join(r(34, 440 - i * 40, 72, 36, 3, ['#4a7fd0', TEAL, '#7fb05a', GOLD, '#ef7b2b', RED, '#d2527e', '#6a4bab', RED][i], None) for i in range(9)) + p('M70 100L70 470', 'none', '#3b1512', 12) + p('M70 100L70 470', 'none', '#8a6a4a', 5) + p('M14 520L20 474L120 474L126 520Z', RED) + e(70, 482, 34, 12, GOLD))
    out('striker', 140, 526, o)
    bl = 'M14 78Q28 66 28 42Q30 10 60 10Q90 10 92 42Q92 66 106 78Z'
    out('bell', 120, 104, W(e(60, 88, 12, f='#8a5a16') + p(bl, 'url(#gold)') + p('M16 78L104 78', 'none', '#8a5a16', 7) + r(50, 0, 20, 14, 5, 'url(#brassv)'), 'br') + p('M44 26Q38 40 40 56', 'none', '#fffbe0', 6, 'opacity=".9"'))
    out('puck', 80, 34, W(r(4, 5, 72, 24, 8, RED) + p('M14 17L66 17', 'none', GOLD, 5), 'ws'))
    # teddy prize
    f = '#c98a4a'
    out('teddy', 180, 210, W(e(48, 38, 24, f=f) + e(132, 38, 24, f=f) + e(48, 38, 12, f='#f0c48a', s=None) + e(132, 38, 12, f='#f0c48a', s=None) + p(cr([(90, 100), (134, 116), (144, 160), (120, 196), (60, 196), (36, 160), (46, 116)]), f) + e(90, 156, 32, 34, '#f0c48a', None) + p(limb([(48, 124), (24, 140), (18, 162)], [18, 16, 15]), f) + p(limb([(132, 124), (156, 140), (162, 162)], [18, 16, 15]), f) + e(50, 190, 28, 18, f) + e(130, 190, 28, 18, f) + e(50, 190, 13, 9, '#f0c48a', None) + e(130, 190, 13, 9, '#f0c48a', None)) + W(p(cr([(90, 24), (132, 40), (142, 76), (118, 106), (62, 106), (38, 76), (48, 40)]), f) + e(90, 84, 26, 19, '#f7dcae')) + e(68, 62, 7, 9, '#2a0f0c', None) + e(112, 62, 7, 9, '#2a0f0c', None) + e(70, 59, 2.5, f='#fff', s=None) + e(114, 59, 2.5, f='#fff', s=None) + e(90, 76, 10, 7, '#4a1f1c', None) + p('M90 82L90 90M80 92Q90 100 100 92', 'none', INK, 4) + W(p('M90 112Q66 98 62 114Q66 128 90 116Q114 128 118 114Q114 98 90 112Z', RED) + e(90, 113, 8, f=GOLD), 'ws'))
    # cat on the counter
    for nm, aw in (('cat', 0), ('cat2', 1)):
        c, c2 = '#3f4560', '#5a6285'
        o = W(p('M206 92Q246 96 236 60Q230 42 216 50', 'none', c, 18) + p(cr([(70, 60), (120, 30), (180, 34), (218, 74), (216, 112), (120, 120), (40, 116), (40, 84)]), c) + p('M120 40Q132 54 126 70M146 36Q158 50 154 68M172 40Q184 54 180 72', 'none', c2, 8))
        hy = -16 if aw else 0
        o += T(W(p('M22 62L18 20L46 38ZM92 40L112 12L118 54Z', c) + p(cr([(68, 32), (108, 46), (120, 78), (98, 108), (44, 108), (18, 82), (28, 48)]), c) + e(70, 90, 26, 15, '#cfd2e2', None)), f'translate(0 {hy+4})')
        o += T((e(48, 68, 11, 12, '#ffe28a', w=3) + e(90, 68, 11, 12, '#ffe28a', w=3) + e(48, 69, 4, 9, '#2a0f0c', None) + e(90, 69, 4, 9, '#2a0f0c', None)) if aw else p('M36 72Q46 80 56 72M82 72Q92 80 102 72', 'none', '#cfd2e2', 5), f'translate(0 {hy+4})') + T(p('M62 82L76 82L69 89Z', '#f3a99c') + p('M69 89Q62 98 54 92M69 89Q76 98 84 92', 'none', INK, 4), f'translate(0 {hy+4})')
        out(nm, 250, 132, o)
POPS = [(random.Random(7 + i).uniform(56, 204), random.Random(77 + i).uniform(182, 226), .62) for i in range(46)] + [(80, 150, .6), (150, 128, .6), (176, 158, .55), (118, 166, .6)]
def pop1(x, y, q=1, i=1):
    P = [[(0, -9, 9), (-9, 2, 9), (9, 3, 9), (0, 9, 8)], [(-6, -7, 8), (7, -6, 9), (8, 7, 8), (-7, 6, 10)], [(0, -8, 10), (10, 0, 8), (-10, 2, 8), (2, 9, 8)]][i - 1]
    return ''.join(e(round(x + a * q, 1), round(y + b * q, 1), round(c * q, 1), f='#fff8e4', s='#c99a52', w=2 * q) for a, b, c in P) + ''.join(e(round(x + a * q - 2 * q, 1), round(y + b * q - 2 * q, 1), round(c * q * .5, 1), f='#fff', s=None) for a, b, c in P) + e(x + 1, y + 1, 3 * q, f='#f0b84a', s=None)
def fair():
    R = 200; o = ''
    for k in range(10):
        a = math.radians(k * 36); x, y = 220 + R * math.cos(a), 220 + R * math.sin(a); o += p(f'M220 220L{x:.0f} {y:.0f}', 'none', GOLD if k % 2 else CREAM, 7)
    o = W(e(220, 220, R, f='none', s=RED, w=14) + e(220, 220, R * .62, f='none', s=TEAL, w=9) + o + e(220, 220, 40, f=RED) + p(star(220, 220, 32, .5, 8), GOLD), 'ws') + ''.join(e(round(220 + R * math.cos(math.radians(k * 18 + 9)), 1), round(220 + R * math.sin(math.radians(k * 18 + 9)), 1), 6, f='#fff3b0', s=None) + e(round(220 + R * math.cos(math.radians(k * 18 + 9)), 1), round(220 + R * math.sin(math.radians(k * 18 + 9)), 1), 12, f='#ffd76a', s=None, x_='opacity=".3"') for k in range(20))
    out('wheel', 440, 440, o)
    for n, c in (('red', RED), ('teal', TEAL), ('gold', GOLD), ('blue', '#4a7fd0')):
        out('car-' + n, 90, 100, W(p('M45 2L14 34M45 2L76 34', 'none', '#5e3a0c', 5) + p('M6 36Q45 12 84 36L78 44L12 44Z', c) + p('M12 60L78 60Q76 92 45 94Q14 92 12 60Z', c) + p('M14 70L76 70', 'none', CREAM, 6), 'ws') + e(34, 54, 9, f='#c9b7a6', w=3) + e(56, 54, 9, f='#f0c48a', w=3) + ''.join(e(x, 53, 1.8, f=INK, s=None) for x in (32, 38, 54, 60)))
    out('legs', 300, 260, W(p('M150 6L40 256M150 6L260 256M96 130L204 130', 'none', '#7a2a1a', 16) + p('M150 6L40 256M150 6L260 256', 'none', GOLD, 4), 'ws'))
    for nm, c, c2, ht in (('tent1', RED, CREAM, 250), ('tent2', TEAL, '#fff0d2', 210)):
        o = p('M160 0L160 40', 'none', '#5e3a0c', 6) + p('M160 4L206 14L160 28Z', GOLD)
        top = f'M160 34Q130 100 14 {ht*.48:.0f}L306 {ht*.48:.0f}Q190 100 160 34Z'; b = ht * .48
        st = ''.join(p(f'M160 34L{14+i*36.5} {b+4}L{14+(i+1)*36.5} {b+4}Z', c2, None) for i in (1, 3, 5, 7))
        side = f'M34 {b}L286 {b}L300 {ht}L20 {ht}Z'
        o += W(p(side, c) + clip(side, ''.join(p(f'M{34+i*31.5} {b}L{34+(i+1)*31.5} {b}L{20+(i+1)*35} {ht}L{20+i*35} {ht}Z', c2, None) for i in (1, 3, 5, 7))) + p(side) + p(top, c) + clip(top, st) + p(top) + ''.join(p(f'M{14+i*29.2:.0f} {b-2}a14.6 16 0 0 0 29.2 0Z', GOLD if i % 2 else c) for i in range(10)))
        o += p(f'M136 {ht}Q138 {b+30} 160 {b+24}Q182 {b+30} 184 {ht}Z', '#ffd98a') + p(f'M136 {ht}Q138 {b+30} 160 {b+24}Q150 {b+60} 146 {ht}Z', c2)
        out(nm, 320, ht + 4, o)
    for nm, w in (('moon', 0), ('moon2', 1)):
        d = cr([(100, 14), (150, 26), (184, 66), (186, 116), (160, 162), (108, 186), (62, 178), (92, 160), (112, 140), (104, 124), (124, 112), (110, 92), (118, 62), (108, 34)])
        d = cr([(92, 8), (146, 24), (182, 74), (180, 128), (142, 174), (88, 190), (46, 178), (84, 158), (104, 136), (98, 126), (112, 116), (92, 100), (108, 84), (106, 52)])
        out(nm, 200, 200, W(p(d, '#ffe7a4') + clip(d, p('M150 10Q210 100 130 200L220 200L220 0Z', '#e9ae4c', None, x='opacity=".6"')) + p(d)) + (p('M118 84Q130 76 140 86', 'none', INK, 6) if w else e(130, 82, 9, 12, '#fff', w=4) + e(127, 83, 5, 7, '#2a0f0c', None)) + p('M100 142Q116 152 130 134', 'none', INK, 5) + e(142, 112, 12, 8, '#e8604f', None, x_='opacity=".5"') + p('M114 64Q130 54 144 64', 'none', '#b9741a', 5))
    for n, c, c2 in (('red', RED, GOLD), ('cream', CREAM, RED), ('teal', TEAL, CREAM), ('gold', GOLD, RED), ('blue', '#3f6fc4', '#ffe39a')):
        i = 'rcgtb'.find(n[0]); d = 'M4 6L68 6L58 66L36 88L14 66Z' if i % 2 else 'M4 6L68 6L36 92Z'
        out('f-' + n, 72, 98, W(p(d, c) + (p(star(36, 34, 15), c2, None) if i % 3 == 0 else e(36, 32, 10, f=c2, s=None) if i % 3 == 1 else p('M12 24L60 24', 'none', c2, 7)) + p('M0 6L72 6', 'none', '#7a3a1c', 6), 'ws'))
    for n, c, g in (('on', '#fff6c8', '#ffcf5a'), ('red', '#ffd0c0', '#ff6a4a'), ('teal', '#d4fff6', '#4fd6c4'), ('off', '#b98a5a', None)):
        out('bulb-' + n, 60, 60, (f'<radialGradient id="q"><stop offset="0" stop-color="{g}" stop-opacity=".85"/><stop offset="1" stop-color="{g}" stop-opacity="0"/></radialGradient>' + e(30, 30, 30, f='url(#q)', s=None) if g else '') + e(30, 30, 11, f=c, s='#7a4d10', w=3) + e(27, 26, 4, f='#fff', s=None))
    pip = {1: [(75, 75)], 2: [(42, 42), (108, 108)], 3: [(40, 40), (75, 75), (110, 110)], 4: [(44, 44), (106, 44), (44, 106), (106, 106)], 5: [(42, 42), (108, 42), (75, 75), (42, 108), (108, 108)], 6: [(44, 38), (106, 38), (44, 75), (106, 75), (44, 112), (106, 112)]}
    for n, L in pip.items():
        cc = RED if n % 2 else '#1f6f8a'
        out(f'd{n}', 150, 150, W(r(0, 0, 150, 150, 0, '#f3d9a4', None) + r(5, 5, 140, 140, 16, '#fff0cf', '#c98a3a', 5)) + r(15, 15, 120, 120, 10, 'none', GOLD, 3) + ''.join(e(x, y, 15 if n > 1 else 25, f=cc, s='#5a1510', w=3) + e(x - 4, y - 5, 4 if n > 1 else 7, 3, f='#ffd9c8', s=None, x_='opacity=".8"') for x, y in L))
    out('plaque', 130, 130, W(p(star(65, 65, 62, .84, 16), RED) + e(65, 65, 43, f=CREAM) + e(65, 65, 36, f='none', s=GOLD, w=4)))
    out('plaque2', 130, 130, W(p(star(65, 65, 63, .8, 12), GOLD) + e(65, 65, 43, f='#fffbe8') + e(65, 65, 36, f='none', s=RED, w=5)))
    out('rod', 26, 300, W(r(5, 0, 16, 300, 6, 'url(#brass)', '#5e3a0c', 2) + ''.join(p(f'M6 {y}L20 {y-14}', 'none', '#8a5a16', 4) for y in range(10, 310, 22)), 'br'))
    pd = 'M12 0L52 0L52 600L12 600Z'
    out('post', 64, 600, W(p(pd, CREAM) + clip(pd, ''.join(p(f'M0 {y}L64 {y-50}L64 {y-20}L0 {y+30}Z', RED, None) for y in range(0, 700, 62))) + p(pd)))
    out('knob', 90, 90, W(e(45, 45, 38, f='url(#gold)'), 'br') + e(34, 30, 10, 7, '#fff', None, x_='opacity=".8"'))
    ck = ''.join(r(12 + i * 24, 12 + j * 20, 24, 20, 0, '#2a1a1c', None) for i in range(6) for j in range(4) if (i + j) % 2 == 0)
    fd = 'M10 14Q50 -4 84 12T156 10L152 90Q118 104 84 90T12 94Z'
    out('chk', 166, 106, W(p(fd, CREAM) + clip(fd, ck) + p(fd), 'ws'))
    out('grain', 900, 150, '<filter id="g" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".004 .09" numOctaves="4" seed="8"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .07  0 0 0 0 .03  0 0 0 3.2 -1.5"/></filter><rect width="900" height="150" filter="url(#g)" opacity=".5"/><filter id="g2" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".03 .06" numOctaves="4" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .75  0 0 0 24 -17.2"/></filter><rect width="900" height="150" filter="url(#g2)" opacity=".5"/>')
def machine():
    for n, a, b, c in (('red', '#ffd8cf', '#e2433a', '#7f1519'), ('gold', '#fff6cf', '#f5b534', '#9a5c12'), ('teal', '#dcfff8', '#35a99f', '#0f544c'), ('blue', '#dfe9ff', '#4a7fd0', '#1d3a75'), ('pink', '#ffe6ee', '#e27a9f', '#8a2f54'), ('violet', '#ede0ff', '#8a63cf', '#43247a')):
        out('ball-' + n, 48, 48, f'<radialGradient id="q" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="{a}"/><stop offset=".45" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>' + e(24, 24, 21, f='url(#q)', s=c, w=2) + p('M6 28Q24 40 42 26', 'none', '#fff', 5, 'opacity=".45"') + e(17, 14, 6, 4, '#fff', None, x_='opacity=".95" transform="rotate(-30 17 14)"'))
    out('peg', 36, 44, e(20, 28, 13, f='#000', s=None, x_='opacity=".32"') + e(17, 18, 12, f='url(#gold)', s='#6a430c', w=2) + e(13, 13, 4, 3, '#fff', None))
    out('bucket', 100, 90, W(p('M4 12L96 12L84 86L16 86Z', '#b9814a') + p('M10 36L90 36M14 62L86 62', 'none', 'url(#brass)', 8) + p('M34 14L38 84M64 14L62 84', 'none', '#7a4a22', 3) + r(0, 4, 100, 14, 6, 'url(#brassv)', INK, 3)))
    # crown of the cabinet: a carved sun
    rays = ''.join(p(f'M{200+math.cos(math.radians(a))*60:.0f} {150+math.sin(math.radians(a))*60:.0f}L{200+math.cos(math.radians(a-5))*(150 if k%2 else 118):.0f} {150+math.sin(math.radians(a-5))*(150 if k%2 else 118):.0f}L{200+math.cos(math.radians(a+5))*(150 if k%2 else 118):.0f} {150+math.sin(math.radians(a+5))*(150 if k%2 else 118):.0f}Z', GOLD if k % 2 else RED, w=4) for k, a in enumerate(range(-172, 0, 15)))
    out('crown', 400, 170, W(rays) + W(p('M10 170Q60 120 130 150Q140 96 200 90Q260 96 270 150Q340 120 390 170Z', TEAL) + scroll(60, 146, 1) + scroll(340, 146, 1, -1)) + W(e(200, 132, 48, f='#f7c552')) + e(184, 122, 7, 9, '#fff', w=3) + e(216, 122, 7, 9, '#fff', w=3) + e(184, 123, 4, 5, '#2a0f0c', None) + e(216, 123, 4, 5, '#2a0f0c', None) + p('M180 142Q200 160 220 142', 'none', INK, 5) + e(170, 138, 9, 6, '#e8604f', None, x_='opacity=".6"') + e(230, 138, 9, 6, '#e8604f', None, x_='opacity=".6"'))
    out('corner', 120, 120, W(p('M6 6L112 6Q110 30 84 32Q92 50 72 54Q58 56 56 46Q56 70 44 74Q50 94 30 92Q30 112 6 114Z', 'url(#gold)') + e(28, 28, 10, f='#8a5a16'), 'br'))
    out('lever', 80, 90, W(p('M34 90L36 34L44 34L46 90Z', 'url(#brass)') + e(40, 26, 23, f=RED), 'br') + e(32, 18, 7, 5, '#fff', None, x_='opacity=".8"'))
    # medals
    def medal(nm, g, rim, art): out(nm, 260, 260, W(e(130, 130, 122, f=g, s=rim, w=7), 'br') + ''.join(e(round(130 + 108 * math.cos(k * math.pi / 16), 1), round(130 + 108 * math.sin(k * math.pi / 16), 1), 5, f=rim, s=None, x_='opacity=".6"') for k in range(32)) + W(art, 'br'))
    g, d = '#f0bd4c', '#7a4a10'
    hd = cr([(130, 52), (166, 62), (184, 96), (194, 140), (174, 160), (130, 166), (86, 160), (66, 140), (76, 96), (94, 62)])
    medal('heads', 'url(#gold)', d, p(hd, '#ffd87a', d, 4) + e(104, 134, 34, 24, '#ffe9ad', d, 4) + e(156, 134, 34, 24, '#ffe9ad', d, 4) + p('M104 156L112 156L108 196ZM156 156L148 156L152 196Z', '#fff8dc', d, 3) + e(108, 92, 7, 9, d, None) + e(152, 92, 7, 9, d, None) + e(130, 112, 15, 10, d, None) + p('M74 66L78 34Q130 22 182 34L186 66Q130 50 74 66ZM56 68Q130 44 204 68', '#f7c95a', d, 5))
    tl = cr([(130, 200), (116, 160), (112, 122), (84, 96), (48, 88), (76, 62), (112, 74), (130, 98), (148, 74), (184, 62), (212, 88), (176, 96), (148, 122), (144, 160)])
    medal('tails', 'url(#silver)', '#4d5563', p(tl, '#e9edf2', '#4d5563', 5) + p('M112 86Q96 76 76 80M148 86Q164 76 184 80M122 140Q130 146 138 140M122 160Q130 166 138 160', 'none', '#4d5563', 4) + p('M58 192q18 -16 36 0t36 0t36 0t36 0M74 214q14 -12 28 0t28 0t28 0t28 0', 'none', '#8b95a5', 7))
    # icons
    ic = lambda n, b, f='ws': out('i-' + n, 100, 100, W(b, f))
    ic('race', p(cr([(24, 92), (30, 60), (40, 34), (58, 16), (74, 24), (90, 44), (94, 58), (82, 66), (66, 58), (64, 74), (72, 92)]), '#a85a34') + p('M58 18Q36 28 26 78', 'none', '#fff0d0', 13) + p('M50 8L60 4L64 20Z', '#a85a34') + p('M70 30L62 58M66 42L90 48', 'none', RED, 5) + e(70, 36, 4, f='#2a0f0c', s=None))
    ic('bean', r(14, 8, 72, 86, 10, RED) + r(23, 18, 54, 66, 5, '#1d4a55') + ''.join(e(50 + (i - rr / 2) * 15, 30 + rr * 12, 3.4, f='#ffd76a', s=None) for rr in range(3) for i in range(rr + 1)) + r(27, 74, 12, 10, 0, '#4a7fd0', None) + r(40, 64, 12, 20, 0, GOLD, None) + r(53, 58, 12, 26, 0, '#e2433a', None) + r(66, 76, 9, 8, 0, TEAL, None))
    ic('dice', T(r(-26, -26, 52, 52, 9, '#fff0cf') + ''.join(e(x, y, 6, f=RED, s=None) for x, y in ((-13, -13), (13, 13), (0, 0), (13, -13), (-13, 13))), 'translate(36 58) rotate(-12)') + T(r(-22, -22, 44, 44, 8, '#ffe0a0') + ''.join(e(x, y, 5.5, f='#1f6f8a', s=None) for x, y in ((-9, -9), (9, 9))), 'translate(70 32) rotate(16)'))
    ic('coin', e(42, 58, 36, f='#c9ccd0') + e(58, 42, 36, f='url(#gold)') + p(star(58, 42, 20), '#fff2b8', '#a5681a', 3), 'br')
    ic('clear', p('M84 10L46 54', 'none', '#9c5a26', 10) + p('M34 44L60 66Q48 96 10 92Q12 62 34 44Z', GOLD) + p('M32 58L20 86M44 66L36 90M36 46L58 64', 'none', RED, 5))
    ic('guess', p(cr([(50, 8), (84, 22), (90, 50), (66, 68), (30, 66), (10, 44), (20, 18)]), CREAM) + e(30, 80, 9, f=CREAM) + e(16, 93, 5, f=CREAM) + p('M38 30Q40 18 52 20Q64 24 58 36Q50 42 50 48', 'none', RED, 8) + e(50, 58, 5, f=RED, s=None))
    ic('fair', p('M50 12L50 82M22 90L78 90M16 28L84 28', 'none', '#a5681a', 8) + p('M4 54L30 54Q28 70 17 70Q6 70 4 54ZM70 54L96 54Q94 70 83 70Q72 70 70 54Z', GOLD) + p('M16 28L5 54M16 28L29 54M84 28L71 54M84 28L95 54', 'none', '#7a4a10', 3), 'br')
    ic('trick', p('M8 26Q50 6 92 26Q92 66 50 92Q8 66 8 26Z', '#6a4bab') + p('M20 42Q32 28 44 44Q32 52 20 42ZM80 42Q68 28 56 44Q68 52 80 42Z', '#fff6d0') + p('M34 64Q50 80 66 64', 'none', '#fff6d0', 6) + p('M50 14L50 34', 'none', GOLD, 6))
    ic('secret', p('M62 62L88 88', 'none', '#9c5a26', 14) + e(42, 42, 32, f='#bfe9ee', s='#a5681a', w=9) + p('M34 34Q34 24 44 24Q56 26 50 38Q42 44 42 50', 'none', RED, 7) + e(42, 60, 4.5, f=RED, s=None))
    ic('say', p('M8 38L70 12Q84 48 70 84L8 62Z', RED) + p('M28 32L28 66', 'none', CREAM, 7) + e(72, 48, 11, 34, GOLD) + p('M22 66L28 92L42 90L38 70', GOLD))
    ic('same', r(14, 24, 72, 18, 7, TEAL) + r(14, 56, 72, 18, 7, TEAL))
    out('note', 60, 60, p('M22 46L22 12L48 6L48 38', 'none', '#fff0d2', 6) + e(15, 46, 9, 7, '#fff0d2', None) + e(41, 38, 9, 7, '#fff0d2', None))
    out('ticket', 110, 60, W(p('M6 8L104 8L104 22A8 8 0 0 0 104 38L104 52L6 52L6 38A8 8 0 0 0 6 22Z', '#f7b267') + p('M28 10L28 50', 'none', '#a5481a', 3, 'stroke-dasharray="4 6"') + p(star(66, 30, 15), RED, None), 'ws'))
def back():
    rnd = random.Random(5)
    g = '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b4a60"/><stop offset=".34" stop-color="#3c8590"/><stop offset=".58" stop-color="#f0a06a"/><stop offset=".78" stop-color="#ffd58a"/></linearGradient><filter id="gr" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".006 .1" numOctaves="4" seed="21"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .05  0 0 0 3 -1.5"/></filter>'
    b = r(0, 0, 1600, 900, 0, 'url(#sky)', None) + ''.join(p(star(rnd.uniform(0, 1600), rnd.uniform(0, 330), rnd.uniform(4, 11), .3, 4), '#ffeec0', None, x='opacity=".9"') for _ in range(70))
    def cl(x, y, s, c, c2): return T(p('M0 40Q-10 8 34 10Q52 -20 92 -6Q126 -30 152 4Q200 0 192 40Q100 54 0 40Z', c, None) + p('M20 34q14 -16 34 -6M70 24q22 -20 44 0M126 26q16 -12 32 2', 'none', c2, 5), f'translate({x} {y}) scale({s})')
    b += cl(120, 250, 1.5, '#f0a878', '#c96f5a') + cl(560, 170, 1.2, '#5b8e93', '#3c6f7c') + cl(980, 260, 1.7, '#f3b47e', '#cf7a5e') + cl(1310, 140, 1.3, '#4f858d', '#356673')
    b += p('M0 640Q200 520 420 600T900 580T1300 560T1600 620L1600 900L0 900Z', '#b5626a', None) + p('M0 700Q260 610 520 680T1080 660T1600 690L1600 900L0 900Z', '#7c4c68', None)
    for i in range(46): x = rnd.uniform(0, 1600); y = 655 + rnd.uniform(0, 80); b += e(round(x), round(y), 4, f='#ffe28a', s=None) + e(round(x), round(y), 11, f='#ffb84a', s=None, x_='opacity=".25"')
    b += p('M0 770Q400 720 800 760T1600 750L1600 900L0 900Z', '#553558', None)
    b += '<rect width="1600" height="900" filter="url(#gr)" opacity=".28"/>' + ''.join(p(f'M0 {y}L1600 {y+rnd.uniform(-2,2):.1f}', 'none', '#2a1420', 3, 'opacity=".35"') + p(f'M0 {y+3}L1600 {y+3}', 'none', '#ffe8c0', 1.5, 'opacity=".16"') for y in range(90, 900, 90))
    (D / 'bg-fair.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><defs>{g}</defs>{b}</svg>')
    # planks for the page around the game
    q = '<filter id="gr" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".004 .11" numOctaves="4" seed="2"/><feColorMatrix values="0 0 0 0 .16  0 0 0 0 .03  0 0 0 0 .03  0 0 0 3.4 -1.5"/></filter><filter id="ch" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".02 .06" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 .95  0 0 0 0 .62  0 0 0 0 .4  0 0 0 24 -17.6"/></filter>'
    b = r(0, 0, 900, 600, 0, '#a82a26', None) + ''.join(r(0, y, 900, 100, 0, c, None) for y, c in zip(range(0, 600, 100), ['#b22e29', '#a32823', '#ab2b27', '#9c2521', '#b02d28', '#a42824'])) + '<rect width="900" height="600" filter="url(#gr)" opacity=".7"/><rect width="900" height="600" filter="url(#ch)" opacity=".35"/>' + ''.join(p(f'M0 {y}L900 {y}', 'none', '#4d0f10', 4) + p(f'M0 {y+4}L900 {y+4}', 'none', '#e8705c', 2, 'opacity=".5"') for y in range(0, 601, 100))
    (D / 'bg-planks.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><defs>{q}</defs>{b}</svg>')
ALL = [walrus, crowd, fair, machine, back]
def extra():
    o = W(p('M20 40L380 40L350 150L50 150Z', RED) + clip('M20 40L380 40L350 150L50 150Z', ''.join(p(f'M{20+i*60} 40L{80+i*60} 40L{50+i*50+50} 150L{50+i*50} 150Z', CREAM, None) for i in (1, 3, 5))) + p('M20 40L380 40L350 150L50 150Z') + e(200, 38, 186, 26, '#ffd98a') + e(200, 36, 160, 18, TEAL) + ''.join(p(star(x, y, 15), GOLD, INK, 3) for x, y in ((60, 100), (155, 108), (245, 108), (340, 100))))
    out('drum', 400, 160, o)
    out('ribbon', 90, 110, W(p('M30 56L16 106L36 94L48 108L52 60ZM60 56L74 106L54 94L46 108L40 60Z', RED) + p(star(45, 42, 40, .82, 14), GOLD) + e(45, 42, 25, f=CREAM) + p(star(45, 42, 18), RED, None), 'ws'))
ALL.append(extra)
