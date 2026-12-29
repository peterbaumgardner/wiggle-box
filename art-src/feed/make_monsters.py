from kit import *
PUR = ['#2d1159', '#4b2193', '#6d35c6', '#8f55ea', '#b283ff', '#d9bcff']; PURB = ['#8a5bc4', '#b58be6', '#d2b2f7', '#ecd9ff', '#fff3ff']
ORA = ['#6e1d10', '#a83a14', '#dd6418', '#fb8d2c', '#ffb85a', '#ffe0a0']; ORAS = ['#7a1636', '#a62246', '#d3385a', '#ee6377', '#ff97a0', '#ffc4c4']
PNK = ['#7a1244', '#b3205f', '#e2427f', '#fb6fa0', '#ffa3c2', '#ffd9e6']; GRN = ['#0b4038', '#14695a', '#239a7d', '#4cc7a0', '#8ce9c4', '#d6fbe6']
BLU = ['#143563', '#1f5494', '#3a81c8', '#6aaee9', '#a5d4fb', '#e2f4ff']
def horn(pts, tip, bands, c1='#fff1cf', c2='#f2a93b'):
    d = smooth(pts, k=.17); s = P(d, c1)
    return f'<clipPath id="h{tip}"><path d="{d}"/></clipPath><g filter="url(#v2)">{s}<g clip-path="url(#h{tip})">' + ''.join(S(b, c2, 17) for b in bands) + '</g></g>'
def flip(b, w): return f'<g transform="translate({w} 0) scale(-1 1)">{b}</g>'
# ---- Munch
W, H = 760, 880
body = [(380, 112), (500, 128), (598, 205), (640, 330), (655, 460), (688, 590), (702, 740), (692, 880), (68, 880), (58, 740), (74, 590), (105, 460), (120, 330), (162, 205), (260, 128)]
hl = horn([(232, 215), (176, 178), (112, 150), (72, 92), (74, 22), (112, 48), (150, 88), (212, 104), (285, 148)], 'l', ['M84 92Q112 70 122 40', 'M118 136Q150 110 158 78', 'M168 170Q200 140 208 100', 'M212 200Q250 168 250 118'])
ear = [(150, 300), (92, 262), (40, 270), (14, 330), (30, 392), (80, 392), (130, 372)]
def belly(x, y): return ((x - 380) / 205) ** 2 + ((y - 800) / 215) ** 2 < 1
b = hl + flip(hl.replace('"hl"', '"hr"').replace('#hl', '#hr'), W)
b += fur(ear, PUR, (110, 320), 14, 34, 8, .5, 5) + flip(fur(ear, PUR, (110, 320), 14, 34, 8, .5, 6), W)
b += P(smooth([(112, 322), (74, 300), (44, 322), (50, 362), (90, 366)]), '#ff8fb8', 'filter="url(#v1)" opacity=".9"') + flip(P(smooth([(112, 322), (74, 300), (44, 322), (50, 362), (90, 366)]), '#c95a93', 'filter="url(#v1)" opacity=".9"'), W)
b += fur(body, PUR, (380, 330), 15, 52, 9.5, .75, 1, patch=(belly, PURB))
tuft = ''.join(P('M%d %dQ%d %d %d %dQ%d %d %d %dz' % (x, 150, x + dx * .2, 95, x + dx, y, x + dx * .6 + 14, 105, x + 26, 152), c) for x, dx, y, c in [(330, -50, 52, PUR[1]), (400, 60, 48, PUR[1]), (350, -20, 20, PUR[2]), (385, 34, 14, PUR[3]), (366, 4, 2, PUR[4])])
b = b.replace('<path d="%s" fill="%s"/>' % (smooth(body), PUR[0]), tuft + '<path d="%s" fill="%s"/>' % (smooth(body), PUR[0]), 1)
# rosy fuzz under the eyes, freckles, face shadow
b += E(190, 470, 62, 40, '#ff7fb0', 'opacity=".4" filter="url(#bl16)"') + E(572, 470, 62, 40, '#ff7fb0', 'opacity=".32" filter="url(#bl16)"')
save('munch', W, H, b)
# an arm: hangs from the shoulder (top) and ends in a felt hand
arm = [(70, 20), (118, 30), (142, 110), (150, 210), (160, 300), (120, 330), (62, 322), (40, 220), (34, 110)]
hand = P(smooth([(58, 318), (50, 372), (34, 410), (52, 432), (78, 408), (84, 446), (108, 452), (118, 412), (140, 438), (164, 424), (156, 380), (152, 320), (110, 300)]), '#ffb13d', 'filter="url(#v2)"')
hand += ''.join(P(smooth(q), '#5b2a90', 'filter="url(#v1)"') for q in [[(36, 408), (30, 428), (46, 440), (56, 428)], [(84, 440), (90, 462), (106, 464), (112, 444)], [(142, 432), (152, 446), (170, 434), (164, 418)]])
save('munch-arm', 200, 480, hand + fur(arm, PUR, (92, 40), 13, 42, 8.5, .9, 3))
save('munch-cheek', 220, 200, fur([(110, 24), (180, 50), (196, 110), (150, 168), (80, 172), (28, 120), (40, 54)], PUR[1:], (104, 88), 9, 34, 8, .3, 9) + E(104, 104, 48, 36, '#ff86b5', 'opacity=".55" filter="url(#bl8)"'))
def paw(n, c, s):
    save('paw-' + n, 170, 130, ''.join(P(smooth(q), '#fff1cf', 'filter="url(#v1)"') for q in [[(24, 84), (20, 114), (40, 122), (54, 100)], [(66, 92), (64, 122), (88, 126), (96, 100)], [(110, 90), (118, 120), (140, 116), (142, 84)]]) + fur([(85, 16), (138, 30), (152, 76), (124, 104), (84, 108), (40, 104), (16, 74), (32, 30)], c, (85, -6), 9, 32, 8, .8, s))
paw('noodle', ORA, 1); paw('dot', PNK, 2); paw('blink', GRN, 3); paw('mop', BLU, 4)
# ---- Noodle: tall and stripy
nb = [(200, 90), (268, 110), (306, 190), (300, 300), (318, 460), (346, 640), (360, 860), (40, 860), (54, 640), (82, 460), (100, 300), (94, 190), (132, 110)]
st = (lambda x, y: ((y + 26 * math.sin(x / 60)) % 150) < 62 and y > 420, ORAS)
hair = ''.join(P('M%d 120Q%d %d %d %dQ%d %d %d 122z' % (x, x + d * .1, 70, x + d, y, x + d * .4 + 16, 74, x + 22), c) for x, d, y, c in [(150, -70, 44, ORAS[1]), (226, 76, 40, ORAS[1]), (170, -34, 14, ORAS[2]), (208, 46, 12, ORAS[3]), (188, 2, 0, ORAS[4])])
nose = P(smooth([(200, 268), (236, 290), (244, 350), (232, 410), (200, 428), (168, 408), (158, 350), (166, 290)]), '#ffd0a0', 'filter="url(#v3)"') + S('M172 338Q200 350 230 336M170 368Q200 380 232 366', '#c96a3a', 5, 'opacity=".5"')
save('noodle', 400, 860, hair + fur(nb, ORA, (200, 220), 14, 46, 9, .8, 11, stripe=st) + nose)
# ---- Dot: a tiny puffball with one eye
db = [(200, 96), (292, 122), (352, 204), (350, 306), (290, 382), (200, 404), (110, 382), (50, 306), (48, 204), (108, 122)]
ant = S('M150 120Q120 60 74 52', '#7a1244', 9) + S('M252 120Q280 56 330 60', '#7a1244', 9) + E(68, 50, 27, 27, '#ffe066', 'filter="url(#v2)"') + E(334, 58, 25, 25, '#7fe3d0', 'filter="url(#v2)"')
save('dot', 400, 420, ant + fur(db, PNK, (200, 230), 13, 50, 9, .3, 21))
# ---- Blink: wide, shaggy, five eyes
bb = [(300, 96), (410, 110), (500, 180), (540, 300), (550, 440), (566, 620), (34, 620), (52, 440), (60, 300), (100, 180), (190, 110)]
bh = lambda k: horn([(150, 150), (116, 120), (96, 60), (110, 8), (138, 44), (170, 84), (208, 118)], k, ['M96 60L136 44', 'M112 100L160 74', 'M140 130L186 98'], '#ffe9b8', '#ef5a68')
save('blink', 600, 620, bh('a') + flip(bh('b'), 600) + fur(bb, GRN, (300, 260), 15, 54, 10, .8, 31, patch=(lambda x, y: ((x - 300) / 150) ** 2 + ((y - 590) / 130) ** 2 < 1, GRN[2:] + ['#f4fff8'])))
# ---- Mop: long blue hair over the eyes (its fringe is a second picture that lifts)
mb = [(230, 70), (330, 96), (398, 190), (420, 330), (440, 480), (432, 640), (28, 640), (20, 480), (40, 330), (62, 190), (130, 96)]
save('mop', 460, 640, fur(mb, BLU, (230, 60), 14, 70, 10, 1.1, 41, curl=.2))
fr = [(230, 26), (320, 44), (376, 110), (392, 190), (350, 230), (290, 214), (230, 236), (170, 214), (110, 232), (66, 190), (84, 110), (140, 44)]
save('mop-fringe', 460, 330, fur(fr, BLU[1:] + ['#ffffff'], (230, 30), 12, 74, 9, 1.0, 42, curl=.2) + G(P('M190 40Q230 60 230 30Q232 60 272 38Q262 78 230 60Q200 80 190 40z', '#ef4f6b', 'filter="url(#v1)"') + E(230, 48, 13, 13, '#ff8d9c', 'filter="url(#v1)"')))
# ---- face parts: ping-pong eyes, felt lids, felt mouths
save('eye', 170, 170, '<radialGradient id="e" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".62" stop-color="#fdf6e6"/><stop offset=".88" stop-color="#d9c4c9"/><stop offset="1" stop-color="#9a7a9b"/></radialGradient>' + E(88, 92, 78, 76, '#1c0838', 'opacity=".35" filter="url(#bl4)"') + E(84, 84, 77, 76, 'url(#e)') + S('M28 66Q38 34 70 22', '#fff', 7, 'opacity=".9"'))
save('pupil', 100, 100, '<radialGradient id="p" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#4a2b63"/><stop offset=".7" stop-color="#170a26"/></radialGradient>' + E(50, 50, 45, 47, 'url(#p)') + E(35, 31, 15, 16, '#fff') + E(66, 69, 7, 7, '#fff', 'opacity=".8"'))
def lid(n, c):
    save('lid-' + n, 180, 180, f'<clipPath id="c"><path d="M4 98A86 84 0 0 1 176 98Q90 122 4 98z"/></clipPath><g filter="url(#felt)"><path d="M4 98A86 84 0 0 1 176 98Q90 122 4 98z" fill="{c[2]}" filter="url(#v2)"/></g>' + S('M6 99Q90 122 174 99', c[0], 7) + ''.join(S('M%d %dL%d %d' % (x, 108 - abs(x - 90) * .1, x + (x - 90) * .18, 126 - abs(x - 90) * .1), c[0], 6) for x in (30, 60, 120, 150)))
lid('munch', PUR[1:]); lid('noodle', ORA[1:]); lid('dot', PNK[1:]); lid('blink', GRN[1:])
def tooth(x, y, w, h, s=0): return P(f'M{x-w/2} {y}Q{x-w*.62} {y+h*.7} {x-w*.2+s} {y+h}Q{x+w*.3+s} {y+h*1.08} {x+w*.52} {y+h*.6}Q{x+w*.56} {y+h*.2} {x+w/2} {y}z', '#fffbe9', 'filter="url(#v1)"')
def mouth(n, w, h, d, inner='', over='', lip='#3a0f5c'):
    save('m-' + n, w, h, f'<clipPath id="m"><path d="{d}"/></clipPath><radialGradient id="mg" cx=".5" cy=".25" r=".9"><stop offset="0" stop-color="#3b0620"/><stop offset="1" stop-color="#8d1f3e"/></radialGradient>' + S(d, lip, 20) + S(d, '#ff9bb0', 9) + P(d, 'url(#mg)') + f'<g clip-path="url(#m)">{inner}</g>' + over)
ton = lambda x, y, rx, ry: G(E(x, y, rx, ry, '#ff6f86', 'filter="url(#v2)"') + S(f'M{x} {y-ry*.75}Q{x+4} {y-ry*.2} {x-2} {y+ry*.2}', '#d23f5e', 7), 'filter="url(#felt)"')
mouth('smile', 400, 190, 'M30 40Q200 86 370 34Q352 160 206 164Q56 164 30 40z', ton(206, 158, 92, 48) + tooth(120, 56, 40, 40, -4) + tooth(262, 56, 46, 52, 4) + tooth(312, 48, 30, 26))
mouth('open', 380, 340, 'M34 120Q50 28 190 26Q334 26 348 122Q362 314 192 316Q22 314 34 120z', ton(192, 296, 112, 82) + tooth(110, 38, 44, 50, -4) + tooth(256, 32, 50, 62, 4) + tooth(306, 60, 32, 34) + G(tooth(150, 0, 34, 34), 'transform="translate(0 322) scale(1 -1)"'))
mouth('chew', 360, 130, 'M30 66Q96 34 180 58Q262 82 330 46Q340 96 262 98Q214 84 180 92Q110 112 58 102Q28 96 30 66z', tooth(120, 48, 34, 26) + tooth(236, 64, 36, 24))
mouth('sour', 200, 170, 'M100 48Q140 42 144 84Q142 122 100 124Q58 122 58 84Q58 46 100 48z', '', S('M34 50L56 62M28 88L52 88M38 126L60 112M168 48L146 62M174 88L150 88M164 126L142 112M84 26L90 44M118 26L112 44', '#3a0f5c', 7, 'opacity=".7"'))
mouth('burp', 260, 260, 'M130 34Q220 34 224 132Q222 224 130 226Q38 224 38 130Q40 36 130 34z', ton(130, 208, 74, 50) + tooth(94, 34, 36, 40) + tooth(168, 36, 40, 46))
mouth('laugh', 400, 260, 'M28 54Q200 12 372 50Q366 232 202 236Q34 232 28 54z', ton(204, 218, 110, 66) + tooth(98, 40, 44, 46, -4) + tooth(166, 30, 40, 38) + tooth(258, 32, 50, 58, 4) + tooth(318, 44, 32, 32))
mouth('mini', 200, 110, 'M22 26Q100 48 178 24Q170 92 102 92Q30 92 22 26z', ton(102, 88, 44, 26) + tooth(128, 34, 28, 28))
mouth('miniopen', 200, 190, 'M22 70Q34 20 100 20Q168 20 178 70Q182 170 100 170Q18 170 22 70z', ton(100, 158, 56, 44) + tooth(70, 24, 28, 30) + tooth(132, 24, 28, 34))
save('nose', 130, 110, P(smooth([(66, 8), (108, 18), (124, 52), (104, 92), (64, 102), (24, 90), (8, 50), (26, 16)]), '#ff7f50', 'filter="url(#v2)"') + E(46, 36, 13, 9, '#fff', 'opacity=".85"') + E(46, 82, 8, 6, '#8c2a1a', 'opacity=".6"') + E(82, 82, 8, 6, '#8c2a1a', 'opacity=".6"'))
