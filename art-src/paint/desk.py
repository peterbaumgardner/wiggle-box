"""The desk of the messy studio: tubes, blobs, brushes with faces, the water frog, the mouse, tools, starters, backgrounds."""
import sys
from kit import *
COL = {'rainbow': None, 'red': '#ff4f5e', 'orange': '#ff8a2b', 'yellow': '#ffc83d', 'green': '#24c786', 'blue': '#3d7bff', 'purple': '#9a5bff', 'pink': '#ff7fc8', 'brown': '#9b6235', 'black': '#2b2456', 'white': '#fffdf6', 'gray': '#9a9aa8', 'teal': '#18bfd6'}
RB = ['#ff4f5e', '#ff8a2b', '#ffc83d', '#24c786', '#3d7bff', '#9a5bff']
BL = [cr([(60, 12), (92, 16), (112, 44), (104, 72), (116, 92), (92, 104), (62, 100), (34, 108), (14, 86), (20, 60), (10, 36), (34, 22)]),
      cr([(54, 14), (86, 10), (106, 30), (102, 56), (112, 80), (86, 98), (58, 108), (28, 98), (12, 72), (18, 46), (30, 30)]),
      cr([(66, 10), (96, 24), (110, 54), (100, 88), (70, 104), (40, 98), (16, 104), (14, 74), (22, 50), (34, 20)])]
def blobs():
    for i, (n, c) in enumerate(COL.items()):
        d = BL[i % 3]
        if c: b = p(d, c)
        else: b = clip(d, ''.join(p(f'M62 58L{62+math.cos(k*math.pi/3)*120:.0f} {58+math.sin(k*math.pi/3)*120:.0f}L{62+math.cos((k+1)*math.pi/3)*120:.0f} {58+math.sin((k+1)*math.pi/3)*120:.0f}Z', RB[k]) for k in range(6)) + L('M62 58Q80 40 92 60Q92 88 60 86Q30 80 36 50Q50 24 84 30', '#fff', 5, 'opacity=".5"'))
        out('c-' + n, 124, 120, T(p(d, '#2a1608', x='opacity=".34" filter="url(#sh)"'), 'translate(4 9)') + F(b, 'wt') + (L(cr([(x, y) for x, y in [(30, 40), (40, 28), (54, 24)]], False), '#fff', 7, 'opacity=".85"')))
def tubes():
    for n, c in COL.items():
        lab = r(20, 78, 80, 74, 3, c) if c else ''.join(r(20, 78 + i * 12.4, 80, 13, 0, RB[i]) for i in range(6))
        cc = c or '#ff4f5e'; body = 'M30 58L90 58Q100 66 100 80L104 196L16 196L20 80Q20 66 30 58Z'
        b = F(p(body, 'url(#metal)') + r(12, 190, 96, 22, 3, 'url(#metal)') + r(44, 40, 32, 22, 3, 'url(#metal)') + lab, 'ob') + L('M16 200L104 200M18 206L102 206', '#8a929c', 2)
        b += L('M34 170Q48 164 60 174M70 182Q84 172 94 180M30 90L40 140', '#fff', 3, 'opacity=".6"') + F(p(star(60, 114, 22, .6, 9), '#fffdf4'), 'os') + e(60, 114, 9, f=cc)
        sq = cr([(48, 44), (42, 26), (52, 16), (46, 4), (62, 2), (74, 12), (70, 26), (78, 40), (72, 46)])
        b += F(p(sq, cc), 'wt') + L('M54 30Q50 20 58 12', '#fff', 4, 'opacity=".8"')
        out('t-' + n, 120, 216, b)
def brushes():
    # the brush family: handle, face, ferrule; the hair (tf-) is white so the game can dip it in any colour
    H = {1: (70, 20, 46, '#ff9fb8'), 2: (92, 28, 60, '#7cc4f7'), 3: (120, 38, 78, '#ffd05a'), 4: (160, 56, 104, '#8fd08a')}
    for i, (w, hw, th, c) in H.items():
        cx = w / 2; h = 330; fy = th + 14; fh = 34 + hw * .3; by = fy + fh
        hd = f'M{cx-hw*.62} {by-4}L{cx+hw*.62} {by-4}Q{cx+hw*1.0} {by+50} {cx+hw*.72} {by+96}Q{cx+hw*.34} {by+150} {cx+hw*.3} {h-6}Q{cx} {h+2} {cx-hw*.3} {h-6}Q{cx-hw*.34} {by+150} {cx-hw*.72} {by+96}Q{cx-hw*1.0} {by+50} {cx-hw*.62} {by-4}Z'
        b = F(p(hd, c) + clip(hd, r(0, h - 40, w, 50, 0, '#f3d9a8')), 'ob') + F(r(cx - hw * .72, fy, hw * 1.44, fh, 4, 'url(#metal)') + L(f'M{cx-hw*.72} {fy+fh*.3}L{cx+hw*.72} {fy+fh*.3}M{cx-hw*.72} {fy+fh*.62}L{cx+hw*.72} {fy+fh*.62}', '#6f7883', 3), 'os')
        ey, d, q = by + 38, hw * .38, hw * .19 + 2.6
        b += eye(cx - d, ey, q) + eye(cx + d, ey, q) + e(cx - d * 1.7, ey + q * 1.6, q * .9, q * .6, '#ff5f6f', 'opacity=".5"') + e(cx + d * 1.7, ey + q * 1.6, q * .9, q * .6, '#ff5f6f', 'opacity=".5"')
        if i == 4: b += F(p(cr([(cx, ey + 14), (cx + 16, ey + 10), (cx + 34, ey + 22), (cx + 16, ey + 28), (cx, ey + 22), (cx - 16, ey + 28), (cx - 34, ey + 22), (cx - 16, ey + 10)]), '#6b4326'), 'os') + L(f'M{cx-10} {ey+34}Q{cx} {ey+44} {cx+10} {ey+34}', INK, 4)
        else: b += L(f'M{cx-hw*.24} {ey+q*1.7}Q{cx} {ey+q*2.8} {cx+hw*.24} {ey+q*1.7}', INK, 3 + i * .5)
        if i == 3: b += L(f'M{cx-d-8} {ey-q-3}l-8 -5M{cx-d-2} {ey-q-6}l-4 -8M{cx+d+8} {ey-q-3}l8 -5M{cx+d+2} {ey-q-6}l4 -8', INK, 3)
        out(f'br{i}', w, h, b)
        tw = hw * .8
        tuft = {1: [(cx - tw, fy + 6), (cx - tw * 1.1, fy - th * .4), (cx - tw * .2, 10), (cx + tw * .3, 4), (cx + tw, fy - th * .4), (cx + tw, fy + 6)], 2: [(cx - tw, fy + 6), (cx - tw * 1.3, fy - th * .5), (cx - tw * .4, 12), (cx + tw * .5, 6), (cx + tw * 1.25, fy - th * .5), (cx + tw, fy + 6)],
                3: [(cx - tw, fy + 6), (cx - tw * 1.35, fy - th * .5), (cx - tw * .9, 14), (cx - tw * .1, 24), (cx + tw * .5, 5), (cx + tw * 1.35, fy - th * .45), (cx + tw, fy + 6)], 4: [(cx - tw, fy + 6), (cx - tw * 1.25, fy - th * .45), (cx - tw * 1.1, 16), (cx - tw * .5, 26), (cx, 6), (cx + tw * .5, 22), (cx + tw * 1.15, 10), (cx + tw * 1.25, fy - th * .45), (cx + tw, fy + 6)]}[i]
        d = cr(tuft); out(f'tf{i}', w, h, F(p(d, '#ffffff') + clip(d, ''.join(L(f'M{cx+(k-3.5)*tw*.32:.1f} {fy+8}Q{cx+(k-3.5)*tw*.42:.1f} {fy-th*.5} {cx+(k-3.5)*tw*.3:.1f} 6', '#c9c9d2', 3) for k in range(8))), 'iv'))
def frogjar():
    fg, fd, bl = '#5cc46a', '#2f8a48', '#d6f29a'
    for nm, m in (('frog', 0), ('frog2', 1)):
        hd = cr([(110, 40), (166, 50), (198, 92), (180, 132), (110, 146), (40, 132), (22, 92), (54, 50)])
        b = F(p(cr([(110, 110), (160, 124), (172, 176), (150, 226), (70, 226), (48, 176), (60, 124)]), fg) + e(110, 184, 42, 46, bl), 'ob')
        if m: b += F(p(cr([(110, 122), (164, 128), (180, 162), (150, 194), (110, 200), (70, 194), (40, 162), (56, 128)]), '#e6f7a8'), 'ob') + L('M66 146Q80 136 92 138', '#fff', 6, 'opacity=".9"')
        b += F(p(hd, fg) + e(58, 44, 31, 31, fg) + e(162, 44, 31, 31, fg), 'ob') + ''.join(e(x, y, q, f=fd, x_='opacity=".45"') for x, y, q in ((110, 58, 7), (92, 66, 4), (130, 68, 5), (176, 104, 5), (42, 106, 5)))
        b += e(58, 42, 22, 23, '#fffdf4') + e(162, 42, 22, 23, '#fffdf4') + (F(p('M58 100Q110 88 162 100Q150 138 110 140Q70 138 58 100Z', '#8f2338') + p('M82 130Q110 110 138 130Q124 140 110 140Q94 140 82 130Z', '#ff7f8c'), 'os') if m else L('M48 98Q110 142 172 98', '#1f5c30', 7)) + e(44, 96, 13, 9, '#ff7f7f', 'opacity=".5"') + e(176, 96, 13, 9, '#ff7f7f', 'opacity=".5"') + e(102, 82, 3, 4, fd) + e(118, 82, 3, 4, fd)
        b += F(p('M96 24Q74 2 112 -4Q160 -4 158 20Q128 34 96 24Z', '#ff5f6f') + L('M126 -2L130 -14', '#c93a4c', 6), 'ob')
        out(nm, 220, 250, T(b, 'translate(0 20)'))
    out('paw', 60, 44, F(p(cr([(10, 6), (34, 2), (54, 12), (58, 30), (46, 28), (44, 40), (32, 32), (22, 42), (14, 30), (4, 28)]), fg), 'os'))
    g = 'M22 26L198 26L188 232Q184 250 164 250L56 250Q36 250 32 232Z'
    out('jar', 220, 262, p(g, '#dff3fa', '#8fb4c4', 4, 'fill-opacity=".2"') + F(e(110, 26, 92, 13, '#bfe0ec') , 'os') + e(110, 26, 80, 8, '#6f9aac', 'opacity=".55"') + L('M42 50L50 220', '#fff', 13, 'opacity=".75"') + L('M64 48L69 150', '#fff', 5, 'opacity=".6"') + L('M182 60L174 214', '#fff', 6, 'opacity=".5"') + e(110, 246, 60, 5, '#fff', 'opacity=".5"'))
    out('pupil', 30, 34, e(15, 17, 12, 14, INK) + e(20, 11, 4.6, f='#fff') + e(11, 23, 2.2, f='#fff', x_='opacity=".7"'))
    out('lids', 140, 60, ''.join(e(x, 29, 24, 25, '#4bb35b') + L(f'M{x-22} 34Q{x} 50 {x+22} 34', '#1f5c30', 5) for x in (18 + 10, 112)))
def mouse():
    f, f2, pk = '#b9a9c9', '#8f7fa3', '#ff9fb0'
    for k in range(3):   # two running poses, then sitting with cheese
        if k < 2:
            legs = [((58, 104), (34, 126)), ((88, 108), (106, 128)), ((134, 104), (112, 126)), ((156, 100), (182, 118))] if k == 0 else [((60, 106), (78, 128)), ((86, 108), (62, 128)), ((134, 106), (152, 128)), ((156, 102), (140, 126))]
            b = F(L('M40 84Q8 90 14 58Q18 40 2 34', pk, 7), 'os') + F(''.join(p(limb([a, ((a[0] + c[0]) / 2 + 3, (a[1] + c[1]) / 2 + 3), c], [9, 7, 6]), f2) + e(c[0] + 5, c[1], 9, 6, pk) for a, c in legs), 'os')
            b += F(p(cr([(32, 86), (52, 54), (100, 42), (148, 54), (182, 74), (208, 92), (198, 104), (160, 114), (100, 118), (50, 112)]), f) + e(100, 104, 46, 12, '#e3d9ec'), 'ob') + F(e(134, 42, 22, 24, f) + e(134, 43, 13, 15, pk) + e(160, 48, 15, 18, f) + e(160, 49, 8, 10, pk), 'ob')
            b += eye(178, 78, 8) + e(207, 94, 7, 6, '#ff6f86') + L('M192 98L214 108M190 102L206 114', '#7a6b8c', 2.5) + e(166, 94, 9, 6, '#ff6f7f', 'opacity=".5"') + L('M184 102Q190 106 196 102', INK, 3)
            out(f'mouse{k+1}', 220, 136, b)
        else:
            b = F(L('M50 150Q10 160 16 120Q20 100 6 92', pk, 7), 'os') + F(p(cr([(86, 74), (126, 96), (140, 140), (120, 172), (52, 172), (34, 140), (48, 96)]), f) + e(86, 142, 30, 28, '#e3d9ec') + e(56, 172, 20, 9, pk) + e(118, 172, 20, 9, pk), 'ob')
            b += F(mir(e(44, 34, 27, 28, f) + e(44, 35, 16, 17, pk), 86) + p(cr([(86, 30), (124, 44), (134, 76), (112, 102), (86, 110), (60, 102), (38, 76), (48, 44)]), f), 'ob') + e(66, 68, 12, 13, '#fffdf4') + e(106, 68, 12, 13, '#fffdf4') + e(86, 86, 8, 6, '#ff6f86') + L('M86 92Q80 100 72 96M86 92Q92 100 100 96M56 86L30 80M56 90L32 94M116 86L142 80M116 90L140 94', INK, 2.6) + blush(86, 34, 86)
            b += F(p('M62 122L118 112L120 142L66 148Z', '#ffc83d') + e(82, 132, 6, 5, '#e0961f') + e(104, 126, 5, 4, '#e0961f') + e(58, 134, 11, 9, f) + e(122, 128, 11, 9, f), 'os')
            out('mouse3', 172, 184, b)
    out('paws', 30, 26, e(14, 17, 8, 7, '#fff') + e(5, 9, 3.6, 4.4, '#fff') + e(13, 5, 3.6, 4.6, '#fff') + e(22, 9, 3.6, 4.4, '#fff'))
def props():
    out('tape', 170, 150, F(p('M14 78A66 62 0 1 1 146 78A66 62 0 1 1 14 78ZM48 78A32 30 0 1 0 112 78A32 30 0 1 0 48 78Z', '#f2d98f', x='fill-rule="evenodd"') + p('M138 100L168 128L150 144L118 126Z', '#f7e4a6'), 'ob') + ''.join(f'<ellipse cx="80" cy="78" rx="{q}" ry="{q*.94:.0f}" fill="none" stroke="#c9a856" stroke-width="2" opacity=".6"/>' for q in (40, 47, 54, 60)))
    out('pencil', 320, 44, F(p('M8 22L46 6L286 6L286 38L46 38Z', '#ff8a2b') + r(46, 16, 240, 11, 0, '#ffb066') + p('M8 22L46 6L46 38Z', '#f3d9a8') + p('M8 22L22 16L22 28Z', '#3a3450') + r(270, 5, 20, 34, 2, 'url(#metal)') + p(cr([(290, 6), (312, 8), (316, 22), (312, 36), (290, 38)]), '#ff8fa8'), 'ob') + eye(200, 20, 6) + eye(222, 20, 6) + L('M206 30Q211 34 216 30', INK, 3))
    out('sponge', 190, 130, F(p(cr([(14, 34), (60, 20), (130, 24), (178, 32), (180, 96), (130, 112), (60, 114), (16, 102)]), '#ffd23f'), 'ob') + ''.join(e(x, y, q, q * .8, '#d99a1a', 'opacity=".75"') for x, y, q in ((34, 46, 7), (66, 36, 5), (150, 46, 8), (162, 88, 6), (32, 88, 6), (124, 38, 4), (130, 98, 5), (64, 100, 6), (96, 34, 3))) + eyes(64, 22, 9, 97) + smile(97, 78, 13, 9) + blush(82, 42, 97))
    out('mug', 190, 190, F(L('M138 70Q186 66 180 108Q172 148 130 142', '#3d9fd6', 20) + p('M22 40L150 40L140 170Q138 184 122 184L50 184Q34 184 32 170Z', '#4fb8e8') + p('M24 70L148 70L146 96L26 96Z', '#fffdf4') + e(86, 40, 64, 13, '#2f86b8'), 'ob') + e(86, 42, 54, 8, '#184a68') + eyes(124, 22, 9, 86) + smile(86, 138, 14, 10) + blush(142, 42, 86))
    for k, on in ((1, 0), (2, 1)):
        b = (f'<radialGradient id="lg"><stop offset="0" stop-color="#fff3a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffe36e" stop-opacity="0"/></radialGradient>' + e(78, 96, 78, f='url(#lg)') if on else '')
        b += F(L('M168 176L186 104L124 60', '#e84c5a', 12) + e(186, 104, 10, f='#c93a48') + p(cr([(124, 176), (212, 176), (206, 194), (130, 194)]), '#c93a48'), 'ob') + F(p(cr([(140, 38), (152, 60), (126, 104), (74, 132), (36, 112), (32, 72), (70, 40), (112, 28)]), '#ff6f7c'), 'ob')
        b += F(p(cr([(38, 76), (62, 72), (96, 92), (104, 118), (74, 130), (42, 112)]), '#fff6b0' if on else '#f3e6c0'), 'os') + eye(66, 94, 8) + eye(88, 106, 8) + L('M66 110Q70 118 78 118', INK, 4) + L('M96 44Q80 48 68 58', '#fff', 7, 'opacity=".6"')
        out(f'lamp{k}', 220, 204, b)
    out('leg', 40, 60, F(p(limb([(20, 4), (19, 24), (19, 42)], [6, 5, 5]), '#4a3f63') + p(cr([(12, 40), (28, 40), (38, 50), (36, 57), (12, 57)]), '#ff5f6f') + L('M12 57L36 57', '#fff', 4), 'os'))
    out('eyew', 44, 50, e(22, 25, 19, 22, '#fff', f'stroke="{INK}" stroke-width="3"'))
    for k, (c, sd) in enumerate((('#ff4f5e', 3), ('#3d7bff', 8), ('#ffc83d', 13), ('#24c786', 21), ('#9a5bff', 34))):
        rn = random.Random(sd); P = []
        for i in range(18): a = i / 18 * 2 * math.pi; q = 56 + (rn.uniform(16, 40) if i % 3 == 0 else rn.uniform(-10, 4)); P.append((100 + math.cos(a) * q, 100 + math.sin(a) * q))
        out(f'splat{k+1}', 200, 200, F(p(cr(P), c) + ''.join(e(100 + math.cos(a) * 92, 100 + math.sin(a) * 90, rn.uniform(4, 8), f=c) for a in (rn.uniform(0, 6.28) for _ in range(5))), 'wt'))
    rn = random.Random(4)
    for k, c in ((1, '#f6e6a8'), (2, '#a8d8f0')):
        d = 'M4 6' + ''.join(f'L{10 if i%2 else 3} {6+i*5}' for i in range(1, 9)) + 'L170 48' + ''.join(f'L{176 if i%2 else 168} {46-i*5}' for i in range(1, 9)) + 'Z'
        out(f'strip{k}', 180, 52, p(d, '#2a1608', x='opacity=".25" transform="translate(2 4)"') + p(d, c, x='opacity=".88"') + (''.join(e(18 + i * 24, 26, 6, f='#fff', x_='opacity=".7"') for i in range(7)) if k == 2 else L('M8 14L168 10M10 40L166 42', '#fff', 3, 'opacity=".5"')))
    out('curl', 200, 200, p('M200 200L200 60Q150 74 120 120Q74 150 60 200Z', '#8a6a4a', x='opacity=".3" filter="url(#sh)"') + '<linearGradient id="cu" x1="1" y1="1" x2=".2" y2=".2"><stop offset="0" stop-color="#d9d2c4"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#d4ccba"/></linearGradient>' + p('M196 40Q176 96 116 104Q104 176 40 196Q36 120 60 84Q100 40 196 40Z', 'url(#cu)', '#b9ae98', 2) + F(L('M112 60Q84 68 74 96M74 96L64 78M74 96L92 84', '#ff5f6f', 9), 'is'))
    out('cheese', 90, 70, F(p('M6 50L70 10L84 46L84 62L10 64Z', '#ffc83d') + e(40, 52, 7, 5, '#e0961f') + e(64, 34, 7, 6, '#e0961f') + e(68, 56, 5, 4, '#e0961f'), 'os'))
    out('swash', 200, 160, F(p(cr([(12, 50), (60, 18), (140, 14), (190, 42), (184, 96), (196, 124), (130, 146), (60, 140), (10, 126), (20, 88)]), '#ffe27a'), 'im'))
def icons():
    I = {}
    I['color'] = F(p(cr([(100, 16), (160, 30), (190, 80), (176, 130), (138, 134), (128, 156), (96, 184), (40, 166), (10, 112), (28, 52)]) + 'M108 138a16 14 0 1 0 .1 0Z', '#d99a55', x='fill-rule="evenodd"'), 'ob') + ''.join(F(e(x, y, 19, 17, c), 'wt') for x, y, c in ((56, 60, '#ff4f5e'), (100, 44, '#ffc83d'), (146, 62, '#24c786'), (40, 106, '#3d7bff'), (62, 142, '#9a5bff')))
    I['stamp'] = F(p(cr([(100, 14), (128, 26), (130, 54), (116, 74), (118, 100), (82, 100), (84, 74), (70, 54), (72, 26)]), '#d98a45') + p('M36 100L164 100L170 146L30 146Z', '#e8a45e') + r(34, 144, 132, 20, 4, '#ff4f5e'), 'ob') + e(94, 36, 9, 13, '#fff', 'opacity=".5"') + F(p(star(100, 122, 18), '#fff3d0'), 'os') + e(100, 180, 60, 7, '#ff4f5e', 'opacity=".35"')
    I['magic'] = F(p(limb([(24, 180), (74, 122), (118, 76)], [10, 9, 8]), '#4a3f63') + p(limb([(24, 180), (44, 158)], [11, 10]), '#fff3d0'), 'ob') + F(p(star(134, 62, 58, .5, 5, -70), '#ffd23f'), 'ob') + eye(124, 58, 7) + eye(146, 62, 7) + L('M126 74Q134 82 142 77', INK, 4) + F(p(star(44, 58, 20, .35, 4), '#ff8cc2') + p(star(166, 150, 22, .35, 4), '#7cc4f7') + p(star(84, 24, 12, .35, 4), '#8fe08a'), 'os')
    I['paper'] = F(T(r(30, 34, 130, 146, 4, '#a8d8f0'), 'rotate(-8 100 100)') + T(r(38, 26, 130, 150, 4, '#ffe39a'), 'rotate(4 100 100)'), 'os') + F(p('M34 22L128 18L164 50L168 176L40 180Z', '#fffdf6') + p('M128 18L132 52L164 50Z', '#d9d2c4'), 'os') + F(p('M58 144L58 104L92 74L126 104L126 144Z', '#ff8f5a') + p('M46 108L92 66L138 108Z', '#ff4f5e') + r(82, 116, 22, 28, 2, '#3d7bff') + e(138, 78, 12, f='#ffc83d'), 'is')
    I['undo'] = F(L('M58 60Q150 34 164 104Q166 164 84 168', '#3d7bff', 24) + p('M78 14L22 66L88 104Z', '#3d7bff'), 'im')
    I['redo'] = T(F(L('M58 60Q150 34 164 104Q166 164 84 168', '#24c786', 24) + p('M78 14L22 66L88 104Z', '#24c786'), 'im'), 'translate(200 0) scale(-1 1)')
    hb = lambda c, tip: T(F(p(limb([(100, 196), (100, 130), (100, 96)], [8, 15, 11]), c) + r(84, 66, 32, 34, 4, 'url(#metal)'), 'ob') + F(p(cr([(84, 70), (78, 40), (98, 6), (120, 36), (116, 70)]), tip), 'im'), 'rotate(34 100 100)')
    I['b-brush'] = hb('#ff9f43', '#ff4f5e')
    I['b-neon'] = '<radialGradient id="ng"><stop offset="0" stop-color="#6affd0" stop-opacity=".9"/><stop offset="1" stop-color="#6affd0" stop-opacity="0"/></radialGradient>' + e(140, 52, 58, f='url(#ng)') + T(F(p(limb([(100, 192), (100, 120), (100, 74)], [17, 19, 19]), '#3a2f6b') + r(80, 72, 40, 22, 3, '#24c786') + p('M86 72L94 34L106 34L114 72Z', '#b8ffe6'), 'ob'), 'rotate(38 100 100)')
    I['b-spray'] = F(r(74, 70, 72, 118, 12, '#9a5bff') + p('M78 72Q80 44 110 44Q140 44 142 72Z', 'url(#metal)') + r(98, 22, 24, 24, 5, '#ff4f5e'), 'ob') + F(p(star(110, 128, 26, .6, 9), '#ffd23f'), 'os') + ''.join(e(x, y, q, f='#ff7fc8') for x, y, q in ((80, 32, 6), (62, 22, 5), (60, 42, 7), (42, 30, 5), (40, 52, 5), (24, 16, 6), (20, 42, 6), (14, 62, 4), (46, 10, 4)))
    I['b-sparkle'] = F(p(star(84, 112, 66, .38, 4), '#ffd23f') + p(star(150, 54, 40, .38, 4), '#ff8cc2') + p(star(154, 154, 32, .38, 4), '#7cc4f7') + p(star(46, 38, 24, .38, 4), '#8fe08a'), 'ob') + eye(74, 108, 6) + eye(94, 108, 6)
    I['b-bubble'] = F('<ellipse cx="66" cy="70" rx="38" ry="38" fill="none" stroke="#ff7fc8" stroke-width="14"/>' + p(limb([(84, 104), (122, 186)], [7, 9]), '#ff7fc8'), 'ob') + ''.join(e(x, y, q, f='#cdefff', x_='fill-opacity=".6" stroke="#4fa8e8" stroke-width="4"') + e(x - q * .35, y - q * .35, q * .22, f='#fff') for x, y, q in ((146, 62, 34), (166, 126, 22), (64, 148, 16), (178, 20, 12), (30, 178, 9)))
    I['b-glitter'] = F(p('M50 70L150 70L158 170Q158 186 142 186L58 186Q42 186 42 170Z', '#bfe9ff', x='fill-opacity=".9"') + r(44, 30, 112, 38, 8, '#ff7fc8'), 'ob') + ''.join(p(star(x, y, q, .4, 4), c) for x, y, q, c in ((66, 100, 12, '#ff4f5e'), (96, 92, 10, '#ffc83d'), (128, 104, 13, '#9a5bff'), (76, 134, 12, '#24c786'), (108, 130, 14, '#ff8a2b'), (138, 140, 10, '#3d7bff'), (62, 166, 10, '#ffc83d'), (94, 164, 13, '#ff7fc8'), (128, 168, 11, '#24c786'))) + L('M56 80L52 160', '#fff', 7, 'opacity=".8"')
    I['b-fill'] = T(L('M44 74Q100 -10 156 74', '#8a929c', 8) + F(p('M36 72L164 72L148 176L52 176Z', 'url(#metal)') + e(100, 72, 64, 17, '#3d7bff'), 'ob'), 'rotate(-24 100 110)') + F(p(cr([(18, 106), (44, 96), (56, 120), (46, 150), (50, 186), (22, 190), (12, 150)]), '#3d7bff'), 'wt')
    I['m-wake'] = F(p(star(100, 78, 66, .55), '#ffd23f'), 'ob') + eyes(74, 16, 9) + smile(100, 90, 12, 9) + F(''.join(p(limb([(x, 122), (x + d, 164)], [6, 6]), '#4a3f63') + e(x + d + 8, 172, 18, 10, '#ff5f6f') for x, d in ((82, -14), (118, 12))), 'os')
    bf = p(cr([(94, 96), (70, 34), (28, 24), (12, 66), (40, 104)]), '#9a5bff') + p(cr([(94, 104), (50, 110), (30, 146), (56, 176), (88, 152)]), '#ff7fc8')
    I['m-two'] = F(mir(bf) + p(limb([(100, 54), (100, 110), (100, 160)], [8, 9, 5]), '#4a3f63'), 'im') + L('M100 10L100 190', '#fff', 4, 'stroke-dasharray="10 10"')
    I['m-four'] = F(''.join(T(p(cr([(96, 96), (40, 84), (24, 40), (66, 24), (92, 52)]), c), f'rotate({k*90} 100 100)') for k, c in enumerate(('#ff4f5e', '#ffc83d', '#24c786', '#3d7bff'))) + e(100, 100, 16, f='#fff'), 'im')
    I['m-off'] = F(r(36, 26, 128, 148, 60, '#c98a4a') + r(50, 40, 100, 120, 48, '#cdefff'), 'ob') + L('M70 80L92 58M74 108L116 66', '#fff', 8) + F(L('M34 172L166 30', '#ff4f5e', 18), 'im')
    I['h-words'] = F(p(cr([(100, 24), (164, 38), (184, 84), (160, 128), (110, 138), (66, 176), (70, 134), (32, 118), (16, 78), (40, 36)]), '#fffdf6'), 'ob') + F(L('M56 70L144 66M54 100L118 98', '#3d7bff', 12), 'is')
    I['h-talk'] = F(p(cr([(24, 78), (60, 78), (120, 30), (128, 100), (120, 170), (60, 124), (24, 122)]), '#ff8a2b'), 'ob') + F(L('M148 74Q160 100 148 126M170 54Q194 100 170 146', '#ffc83d', 12), 'im')
    hand = lambda c: p(cr([(30, 90), (24, 60), (10, 34), (20, 28), (34, 50), (34, 12), (46, 10), (50, 46), (60, 14), (72, 18), (66, 54), (84, 40), (90, 50), (74, 78), (64, 96)]), c)
    I['h-party'] = F(''.join(T(hand(c), f'translate({x} {y}) rotate({a} 50 50) scale(.92)') for x, y, a, c in ((2, 2, -14, '#ff4f5e'), (104, 2, 12, '#3d7bff'), (4, 98, -160, '#24c786'), (104, 96, 168, '#ffc83d'))), 'im')
    I['new'] = F(p('M40 20L132 16L166 48L168 182L44 186Z', '#fffdf6') + p('M132 16L134 50L166 48Z', '#cfc8b8'), 'os') + F(p(star(100, 112, 40, .4, 4), '#ffd23f') + p(star(142, 74, 17, .4, 4), '#7cc4f7'), 'os')
    I['save'] = F(r(20, 26, 160, 148, 8, '#d98a45') + r(38, 44, 124, 112, 3, '#bfe7ff'), 'ob') + clip('M38 44L162 44L162 156L38 156Z', F(e(80, 170, 74, 54, '#24c786') + e(142, 176, 60, 44, '#7ccf62') + e(132, 76, 17, f='#ffc83d'), 'im'))
    I['book'] = F(p('M14 40Q60 22 100 44Q140 22 186 40L186 168Q140 152 100 174Q60 152 14 168Z', '#3d7bff') + p('M24 34Q62 18 100 40L100 162Q62 142 24 158Z', '#fffdf6') + p('M176 34Q138 18 100 40L100 162Q138 142 176 158Z', '#f3ecdc'), 'ob') + F(e(60, 88, 20, f='#ff4f5e') + p(star(140, 90, 26), '#ffc83d'), 'is')
    I['idea'] = e(1, 1, 1, f='none')
    del I['idea']
    for n, b in I.items(): out('i-' + n, 200, 200, b)
    # what the ideas need beyond the stamps
    out('x-ladybug', 200, 200, F(e(100, 58, 34, 28, '#3a3450') + p(cr([(100, 48), (152, 66), (170, 118), (142, 164), (100, 176), (58, 164), (30, 118), (48, 66)]), '#ff4f5e') + ''.join(e(x, y, q, f='#3a3450') for x, y, q in ((66, 92, 12), (134, 92, 12), (60, 130, 11), (140, 130, 11), (84, 152, 9), (116, 152, 9))) + L('M100 54L100 176', '#3a3450', 6)) + eye(88, 48, 0.1) + e(86, 48, 9, 10, '#fff') + e(114, 48, 9, 10, '#fff') + e(88, 49, 5, f=INK) + e(112, 49, 5, f=INK) + L('M82 34Q74 14 60 16M118 34Q126 14 140 16', '#3a3450', 5))
    out('x-caterpillar', 200, 200, F(''.join(e(x, y, 27, 27, c) for x, y, c in ((30, 128, '#24c786'), (62, 144, '#8fd06a'), (98, 140, '#24c786'), (128, 120, '#8fd06a'))) + e(150, 80, 36, 36, '#ffc83d')) + L('M140 48Q134 24 120 22M160 48Q168 24 182 26', INK, 5) + eye(138, 78, 9) + eye(164, 78, 9) + smile(151, 94, 10, 7) + ''.join(L(f'M{x} {y}l-3 16', INK, 5) for x, y in ((30, 154), (62, 170), (98, 166), (128, 146))))
    out('x-castle', 200, 200, F(r(48, 84, 104, 100, 2, '#a9a4c9') + r(20, 56, 40, 128, 2, '#c3bfe0') + r(140, 56, 40, 128, 2, '#c3bfe0') + ''.join(r(x, 68, 18, 20, 1, '#a9a4c9') for x in (62, 90, 118))) + F(p('M12 58L40 10L68 58Z', '#ff4f5e') + p('M132 58L160 10L188 58Z', '#3d7bff') + p('M78 184L78 140Q100 116 122 140L122 184Z', '#7a4a2a')) + eyes(108, 20, 8) + e(40, 88, 7, 11, INK) + e(160, 88, 7, 11, INK))
    out('x-pumpkin', 200, 200, F(e(48, 114, 38, 52, '#f07a1f') + e(152, 114, 38, 52, '#f07a1f') + e(76, 114, 40, 60, '#ff9130') + e(124, 114, 40, 60, '#ff9130') + e(100, 114, 32, 62, '#ffa24a') + p(limb([(100, 60), (104, 34), (120, 18)], [9, 7, 7]), '#5a8a3a')) + F(p('M58 88L86 104L56 112ZM142 88L114 104L144 112ZM54 128Q100 160 146 128Q138 166 100 168Q62 166 54 128Z', '#5a2a10'), 'is') + p('M84 142L96 144L92 154ZM112 146L124 140L122 152Z', '#ffa24a'))
def starters():
    K = INK
    def ink(d, w=9): return L(d, K, w)
    def part(d, c=None, dx=5, dy=4): return (T(F(p(d, c), 'im'), f'translate({dx} {dy})') if c else p(d, '#fff', x='opacity=".01"'))
    # 1 a dinosaur-dragon, painted as far as somebody got
    body = cr([(210, 470), (190, 380), (230, 300), (310, 262), (400, 280), (450, 330), (470, 400), (450, 480), (400, 520), (290, 526)])
    neck = cr([(400, 300), (430, 220), (470, 150), (540, 96), (630, 92), (700, 130), (720, 186), (690, 226), (600, 236), (556, 260), (530, 330), (468, 392)])
    tail = cr([(214, 460), (130, 470), (70, 420), (60, 340), (30, 300), (84, 306), (112, 352), (150, 400), (202, 392)])
    wing = cr([(330, 300), (290, 190), (210, 110), (240, 210), (150, 180), (210, 260), (130, 270), (250, 320)])
    belly = cr([(436, 360), (470, 420), (452, 486), (400, 510), (360, 470), (380, 400)])
    legs = [cr([(250, 480), (330, 480), (334, 560), (350, 590), (236, 590), (246, 550)]), cr([(390, 480), (454, 470), (456, 560), (474, 590), (380, 590), (388, 550)])]
    sp = ['M470 150L440 96L512 104Z', 'M434 214L388 172L462 160Z', 'M404 290L352 246L432 226Z']
    b = part(tail) + ''.join(part(d, c) for d, c in zip(legs, ('#24c786', None))) + part(body, '#24c786') + part(belly, '#ffe27a') + part(neck) + part(wing, '#ff7fc8') + part(sp[0]) + part(sp[1], '#ff8a2b') + part(sp[2], '#ffc83d')
    b += F(L('M520 330Q560 280 590 250Q640 240 690 214', '#24c786', 44) + L('M486 380Q506 330 520 300', '#24c786', 60), 'im')
    b += ''.join(ink(d) for d in (tail, *legs, body, neck, wing, *sp)) + ink(belly, 7) + ink('M618 196Q666 214 706 184', 8) + e(694, 142, 5, 7, K) + ink('M296 246Q270 220 236 206M282 290Q240 262 200 266', 6) + ink('M252 590L252 574M280 590L280 572M306 590L306 574M400 590L400 574M426 590L426 572', 6)
    b += e(590, 138, 34, 38, '#fff', f'stroke="{K}" stroke-width="8"') + ink('M556 92Q584 78 612 88', 9)
    b += F(p(cr([(746, 188), (800, 150), (846, 166), (830, 196), (866, 222), (806, 222), (770, 236)]), '#ff8a2b') + p(cr([(756, 196), (796, 176), (814, 194), (800, 210)]), '#ffc83d'), 'im')
    (D / 'bg-start1.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="760" height="524" viewBox="0 0 900 620"><defs>{DEFS}</defs>{b}</svg>')
    # 2 an octopus: every arm another colour, three still to do
    arms = [cr(q, False) for q in ([(340, 340), (230, 440), (130, 430), (96, 330), (70, 260)], [(360, 370), (270, 470), (180, 520), (110, 500), (84, 450)], [(390, 390), (330, 490), (250, 570), (196, 560)], [(430, 400), (420, 500), (370, 580), (310, 580)], [(470, 400), (490, 500), (540, 580), (600, 570)], [(500, 390), (570, 480), (660, 550), (716, 520)], [(520, 370), (620, 460), (730, 490), (800, 440), (800, 400)], [(540, 340), (650, 410), (750, 390), (800, 300), (840, 250)])]
    head = cr([(440, 40), (560, 70), (620, 170), (600, 290), (560, 380), (440, 410), (320, 380), (280, 290), (260, 170), (320, 70)])
    cs = ['#ff4f5e', None, '#ffc83d', '#24c786', None, '#3d7bff', None, '#ff7fc8']
    b = ''.join(L(d, K, 74) + L(d, '#ffffff', 57) + (T(F(r(0, 0, 900, 640, 0, '#000', 'opacity="0"') + L(d, c, 54), 'im'), 'translate(4 3)') + ''.join(e(x, y, 8, 6, '#ffffff', 'opacity=".55"') for x, y in ()) if c else '') for d, c in ((arms[i], cs[i]) for i in (0, 7, 1, 6, 2, 5, 3, 4))) + p(head, '#ffffff') + part(head, '#9a5bff')
    b += F(e(350, 130, 26, 20, '#c9a4ff') + e(530, 110, 18, 14, '#c9a4ff') + e(310, 200, 14, 12, '#c9a4ff'), 'im') + ink(head) + ''.join(e(x, 230, 56, 62, '#fff', f'stroke="{K}" stroke-width="8"') for x in (370, 510)) + ink('M400 320Q440 366 484 318', 9) + e(318, 310, 30, 19, '#ff7f8f', 'opacity=".6"') + e(562, 310, 30, 19, '#ff7f8f', 'opacity=".6"')
    b += ink('M330 60L300 6L420 22L500 -2L570 14L556 74', 8).replace('-2', '4') + part('M334 62L306 14L420 28L500 10L562 20L548 70Q440 20 334 62Z', '#ff8a2b', 3, 3) + ink('M334 62Q440 20 552 70', 8)
    (D / 'bg-start2.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="760" height="524" viewBox="0 0 900 620"><defs>{DEFS}</defs>{b}</svg>')
    # 3 a snail with a house on its back
    foot = cr([(60, 560), (150, 510), (300, 500), (520, 500), (600, 440), (620, 340), (660, 280), (740, 268), (800, 310), (806, 380), (770, 430), (740, 520), (690, 572), (400, 584), (160, 584)])
    shell = cr([(340, 130), (460, 150), (550, 240), (566, 360), (510, 470), (390, 520), (260, 510), (160, 440), (126, 330), (160, 220), (240, 150)])
    door, w1 = 'M300 510L300 420Q350 360 400 420L400 512Z', cr([(230, 270), (270, 240), (306, 270), (302, 316), (262, 330), (226, 310)])
    w2 = cr([(400, 250), (440, 226), (478, 252), (474, 300), (434, 316), (398, 296)]); roof = 'M128 250Q200 60 344 24Q500 70 566 262Q500 218 440 252Q392 208 344 250Q292 208 244 252Q186 216 128 250Z'; chim = 'M452 90L456 26L510 30L506 128Z'
    b = part(foot, '#ffc83d') + part(chim) + part(shell) + F(L('M170 400Q180 470 260 494M196 350Q190 300 214 280M520 420Q500 470 430 490M430 350Q500 340 530 300', '#7cc4f7', 46), 'im') + part(roof, '#ff4f5e') + part(door, '#9a5bff') + part(w1) + part(w2, '#ffe27a')
    b += ''.join(ink(d) for d in (foot, chim, shell, roof, door)) + ink(w1, 8) + ink(w2, 8) + ink('M660 284Q650 200 620 170M744 268Q760 190 800 160', 9) + F(e(616, 160, 20, f='#ff7fc8') + e(806, 152, 20, f='#ff7fc8'), 'im') + e(384, 470, 7, f=K) + ink('M752 394Q776 408 794 384', 8) + e(690, 386, 24, 15, '#ff7f6f', 'opacity=".6"')
    b += ''.join(e(x, 336, 28, 32, '#fff', f'stroke="{K}" stroke-width="7"') for x in (706, 770)) + ink('M480 14Q470 -10 500 -16', 6).replace('-10', '4').replace('-16', '4') + F(L('M484 10Q530 -6 560 20Q600 40 640 14', '#b9b3c9', 14), 'im')
    (D / 'bg-start3.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="760" height="524" viewBox="0 0 900 620"><defs>{DEFS}</defs>{b}</svg>')
def limb_pts(pts, ws):
    # a longer limb: bend the line first, then give it width
    P = []; n = len(pts)
    for i in range(n - 1):
        a, b, c, d = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(n - 1, i + 2)]
        for t in (0, .33, .66): P.append((tuple(.5 * ((2 * b[k]) + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)), ws[i] + (ws[i + 1] - ws[i]) * t))
    P.append((pts[-1], ws[-1])); L_, R_ = [], []
    for i, ((x, y), w) in enumerate(P):
        a, b = P[max(0, i - 1)][0], P[min(len(P) - 1, i + 1)][0]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; L_.append((x - dy / l * w, y + dx / l * w)); R_.append((x + dy / l * w, y - dx / l * w))
    return L_ + R_[::-1]
def back():
    rn = random.Random(3); W, H = 1600, 1000; n = 6
    b = ''
    for i in range(n):
        c = ['#c98f56', '#d39a60', '#c4884e', '#cf9559', '#c78c53', '#d59d64'][i]; b += r(0, i * H / n, W, H / n + 1, 0, c)
    b += f'<filter id="gr" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".0035 .07" numOctaves="5" seed="6"/><feColorMatrix values="0 0 0 0 .33 0 0 0 0 .16 0 0 0 0 .05 0 0 0 3 -1.35"/></filter><rect width="{W}" height="{H}" filter="url(#gr)" opacity=".8"/>'
    b += ''.join(L(f'M0 {i*H/n:.0f}L{W} {i*H/n:.0f}', '#6e3f1c', 5) + L(f'M0 {i*H/n+4:.0f}L{W} {i*H/n+4:.0f}', '#ffdca6', 2, 'opacity=".5"') for i in range(1, n))
    cs = ['#ff4f5e', '#ffc83d', '#3d7bff', '#24c786', '#ff7fc8', '#9a5bff', '#18bfd6', '#fffdf6']
    for k in range(70):   # old drips and rings
        x, y = rn.uniform(0, W), rn.choice([rn.uniform(0, 60), rn.uniform(840, H), rn.uniform(0, H)]); q = rn.uniform(3, 13); b += e(round(x), round(y), round(q, 1), round(q * rn.uniform(.7, 1), 1), rn.choice(cs), 'opacity=".8"')
    b += ''.join(f'<ellipse cx="{x}" cy="{y}" rx="70" ry="66" fill="none" stroke="{c}" stroke-width="7" opacity=".28"/>' for x, y, c in ((1240, 900, '#3d7bff'), (320, 930, '#7a3f1c'), (820, 60, '#ff4f5e')))
    for x, y, c in ((620, 940, '#24c786'), (1430, 930, '#ff4f5e'), (120, 880, '#ffc83d')): b += F(L(f'M{x} {y}Q{x+80} {y-26} {x+190} {y+8}', c, 26), 'im')
    (D / 'bg-desk.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><defs>{DEFS}</defs>{b}</svg>')
    # paper tooth: see-through, so it works over every paper colour
    (D / 'bg-tooth.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="t" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".32" numOctaves="3" seed="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .42 0 0 0 0 .32 0 0 0 0 .2 0 0 0 1.5 -.68"/></filter><rect width="200" height="200" filter="url(#t)" opacity=".2"/></svg>')
ALL = {f.__name__: f for f in (blobs, tubes, brushes, frogjar, mouse, props, icons, starters, back)}
