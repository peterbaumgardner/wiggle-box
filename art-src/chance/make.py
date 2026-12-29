#!/usr/bin/env python3
"""Draws every picture of the carnival. python3 art-src/chance/make.py [names...]"""
import sys, math, random
from kit import *
import kit
# ------------------------------------------------------------ horses
HEAD_EYE = (262, 74)
def horse(name, coat, dark, light, mane, mane2, sad, sad2, kind, blaze=None):
    body = cr([(84, 142), (98, 122), (128, 114), (160, 122), (186, 116), (200, 92), (210, 60), (232, 34), (262, 30), (284, 46), (304, 72), (324, 90), (326, 108), (312, 120), (290, 118), (270, 116), (256, 130), (252, 152), (240, 176), (212, 190), (170, 194), (126, 190), (98, 186), (80, 168)])
    hoof = '#4a2a1a'
    def leg(pts, ws, c, sock):
        d = limb(pts, ws); (x1, y1), (x2, y2) = pts[-2], pts[-1]; a = math.degrees(math.atan2(y2 - y1, x2 - x1)) - 90
        return p(d, c) + clip(d, f'<g transform="translate({x2} {y2}) rotate({a})">' + r(-30, -22, 60, 60, 0, sock, None) + '</g>') + T(p('M-13 -3L13 -3L17 16Q0 21 -17 16Z', hoof), f'translate({x2} {y2}) rotate({a})')
    o = W(leg([(224, 168), (262, 196), (296, 194), (312, 214)], [20, 13, 9, 9], dark, light) + leg([(112, 170), (116, 206), (92, 232), (98, 252)], [24, 14, 9, 9], dark, light))
    # tail
    tail = cr([(90, 132), (62, 118), (34, 126), (14, 152), (8, 190), (24, 214), (22, 190), (36, 206), (40, 178), (54, 190), (56, 162), (80, 158)])
    o += W(p(tail, mane) + p('M80 140C52 128 28 146 22 188M80 148C58 146 44 158 40 184', 'none', mane2, 6))
    o += W(leg([(104, 164), (70, 196), (48, 208), (24, 236)], [32, 17, 10, 10], coat, light) + leg([(232, 164), (270, 176), (262, 212), (278, 232)], [24, 15, 10, 10], coat, light))
    marks = ''
    rnd = random.Random(name)
    if kind == 'dapple': marks = ''.join(e(x, y, q, q * .9, light, None, x_='opacity=".75"') for x, y, q in [(110, 140, 9), (98, 160, 8), (120, 164, 10), (136, 144, 7), (142, 176, 8), (106, 180, 6), (222, 140, 8), (236, 162, 7), (220, 112, 6), (232, 88, 6)])
    if kind == 'patch': marks = p(cr([(84, 120), (130, 116), (128, 150), (112, 190), (70, 190), (70, 140)]), light, None) + p(cr([(214, 90), (240, 70), (250, 112), (236, 140), (208, 130)]), light, None) + p(cr([(180, 170), (214, 160), (230, 200), (180, 204)]), light, None)
    if kind == 'zebra': marks = ''.join(p(f'M{x} {y}q{a} {b} {c2} {d}', 'none', light, 9) for x, y, a, b, c2, d in [(92, 126, 14, 20, 4, 40), (112, 116, 14, 24, 2, 50), (100, 190, 6, -14, 20, -20), (210, 88, 14, 8, 30, 6), (202, 112, 18, 10, 44, 8), (206, 136, 20, 8, 44, 6), (226, 176, 6, -14, 18, -18)])
    if kind == 'star': marks = ''.join(p(star(x, y, q), light, None) for x, y, q in [(108, 146, 13), (130, 170, 10), (94, 172, 8), (226, 150, 12), (228, 110, 9), (142, 140, 7)])
    if kind == 'spot': marks = ''.join(e(x, y, q * 1.2, q, light, None) for x, y, q in [(106, 134, 7), (92, 152, 6), (112, 158, 8), (132, 150, 5), (128, 176, 7), (100, 176, 5), (146, 184, 5), (112, 184, 4), (86, 168, 4)])
    if kind == 'heart': marks = ''.join(T(p('M0 8C-14 -4 -6 -14 0 -6C6 -14 14 -4 0 8Z', light, None), f'translate({x} {y}) scale({q})') for x, y, q in [(106, 146, 1.3), (128, 170, 1), (226, 152, 1.2), (228, 112, .9), (96, 176, .8)])
    shade = p('M60 176Q160 206 260 160L260 210L60 210Z', dark, None, x='opacity=".55"') + p('M206 110Q236 122 262 118L250 150Z', dark, None, x='opacity=".45"') + e(312, 104, 22, 20, light, None, x_='opacity=".85"')
    if blaze: shade += p('M262 32Q280 40 304 74L314 92L296 88Q276 60 254 40Z', blaze, None)
    o += W(p(cr([(228, 40), (220, 14), (234, 2), (246, 18), (244, 38)]), coat) + p(cr([(230, 32), (228, 16), (234, 10), (240, 20), (238, 34)]), '#e9a08c', None))
    o += W(p(body, coat) + clip(body, shade + marks) + p(body))
    # face
    o += e(*HEAD_EYE, 13, 15, '#fffaf0', w=4) + e(HEAD_EYE[0] + 3.5, HEAD_EYE[1] + 1, 8, 10, '#2a0f0c', None) + e(HEAD_EYE[0] + 6, HEAD_EYE[1] - 4, 3, None, '#fff', None) + p('M248 60Q260 50 274 58', 'none', INK, 5) + e(314, 96, 4, 5, INK, None) + p('M322 109Q306 116 294 106', 'none', INK, 4) + e(284, 98, 8, 5, '#e8705c', None, x_='opacity=".55"')
    # mane
    m = cr([(246, 26), (262, 20), (272, 30), (266, 44), (254, 40), (240, 46), (238, 66), (222, 66), (226, 88), (206, 86), (210, 110), (190, 104), (188, 124), (170, 118), (180, 96), (184, 76), (194, 56), (208, 34), (226, 20)])
    o += W(p(m, mane) + p('M240 32Q216 38 206 66M222 58Q202 66 196 92M206 86Q192 92 186 112M250 30Q262 28 264 38', 'none', mane2, 5))
    # saddle cloth, saddle, straps
    cloth = 'M116 116L190 114L200 166Q184 176 172 166Q158 178 144 167Q130 178 114 168Z'
    o += W(p('M150 118L152 194', 'none', '#7a3a1c', 11) + p(cloth, sad) + p('M118 124L190 122M116 158Q130 167 144 157Q158 167 172 156Q184 165 197 156', 'none', sad2, 5) + p('M196 122Q226 150 248 142', 'none', sad, 10) + e(222, 142, 7, f=sad2, w=3) + e(248, 144, 9, f=sad2, w=3))
    o += W(p(cr([(118, 116), (120, 98), (134, 100), (152, 108), (172, 106), (184, 90), (194, 94), (190, 116), (154, 124)]), '#9c4a22') + p('M124 108Q152 120 188 104', 'none', '#f0b75a', 4), 'ws')
    o += W(p('M270 44Q262 74 276 112M280 84L308 78M240 46Q262 50 270 44', 'none', sad, 7) + e(277, 86, 7, f=sad2, w=3), 'ws') + p('M284 92Q240 128 186 104', 'none', '#6b2a17', 4)
    out(name, 336, 274, o)
def horses():
    horse('h-pickles', '#6fae6a', '#3f7d49', '#e9f3c4', '#f6e2a6', '#d9a94a', '#d8362f', '#ffd76a', 'spot')
    horse('h-thunder', '#4b5f8f', '#2c3a63', '#c9d6f0', '#f4f0e2', '#b9b7c4', '#f0b030', '#fff3c4', 'star')
    horse('h-marzipan', '#f6d8b8', '#d9a883', '#fff6e4', '#c04a3a', '#8a2a24', '#2f9a92', '#ffe39a', 'heart', '#fffaf0')
    horse('h-button', '#a85a34', '#74361e', '#f4d9ae', '#3a1f18', '#6e3e28', '#3f7fc4', '#ffe39a', 'patch', '#fff3dc')
    horse('h-comet', '#f3ead6', '#c9b79a', '#2f2a3a', '#2f2a3a', '#6a5f78', '#c03a6a', '#ffd3a0', 'zebra')
    horse('h-biscuit', '#eda03c', '#b8691f', '#ffe7ad', '#fff0d0', '#dcae74', '#6a4bab', '#ffd76a', 'dapple')
# ------------------------------------------------------------ jockey mice
def jockey(name, c, c2, pose):
    fur, fur2, pink = '#c9b7a6', '#a08a78', '#f3a99c'
    o = W(p('M44 128Q8 140 12 108Q14 92 26 96', 'none', '#e79f92', 8), 'ws')
    arm = (lambda a, b: p(limb([a, ((a[0]+b[0])/2, (a[1]+b[1])/2+4), b], [10, 9, 8]), c) + e(b[0], b[1], 9, f=fur))
    if pose == 'joy': o += W(arm((56, 92), (22, 56)))
    o += W(p(limb([(62, 130), (92, 128), (96, 152)], [17, 13, 9]), '#fff3dc') + p('M84 146L108 146L116 160L82 160Z', '#3a1f18'))
    bd = cr([(46, 136), (42, 108), (54, 84), (74, 80), (88, 92), (92, 118), (84, 138)])
    o += W(p(bd, c) + clip(bd, p('M40 104L96 96M38 124L98 116', 'none', c2, 9)) + p(bd))
    o += W(e(44, 34, 24, 25, fur) + e(44, 35, 15, 16, pink, None) + e(98, 26, 20, 22, fur) + e(98, 27, 12, 14, pink, None))
    hd = cr([(44, 64), (48, 42), (70, 32), (96, 38), (112, 56), (130, 66), (128, 76), (108, 84), (78, 90), (54, 84)])
    o += W(p(hd, fur) + clip(hd, e(90, 88, 42, 18, '#efe2d2', None)) + p(hd))
    cap = 'M48 44Q50 14 80 14Q106 16 108 40Q124 40 132 48Q112 54 94 48Q70 42 48 44Z'
    o += W(p(cap, c) + clip(cap, p('M78 12Q66 26 66 46M80 12Q94 24 96 48', 'none', c2, 7)) + e(79, 14, 5, f=c2, w=3), 'ws')
    if pose == 'dizzy': o += ''.join(p(f'M{x-6} 58L{x+6} 70M{x+6} 58L{x-6} 70', 'none', INK, 5) for x in (82, 106)) + p('M92 80Q100 74 108 80', 'none', INK, 4)
    elif pose == 'joy': o += p('M75 64Q82 54 89 64M100 62Q106 53 112 62', 'none', INK, 5) + p('M86 74Q100 90 112 72Z', '#8a2320')
    else: o += e(83, 62, 8, 9, '#fff', w=3) + e(86, 62, 5, 6, '#2a0f0c', None) + e(87.5, 60, 1.8, f='#fff', s=None) + e(106, 60, 6, 8, '#fff', w=3) + e(108, 60, 4, 5.5, '#2a0f0c', None) + p('M92 78Q102 84 112 77', 'none', INK, 3.5)
    o += e(129, 68, 6, 5, '#e36a6a', w=3) + p('M112 72L136 82M112 70L138 72', 'none', '#6b5548', 2) + e(76, 76, 7, 4, '#e8705c', None, x_='opacity=".5"')
    if pose == 'joy': o += W(arm((82, 98), (124, 112 - 10))+p('M124 92l8 -14M132 100l14 -6M130 110l12 6','none','#ffe39a',5))
    else: o += W(arm((72, 98), (110, 112)))
    out(name, 144, 164, o)
JC = [('red', '#d8362f', '#fff3dc'), ('gold', '#f0b030', '#7a2a1a'), ('teal', '#2f9a92', '#fff3dc'), ('blue', '#3f6fc4', '#ffe39a'), ('pink', '#d2527e', '#fff3dc'), ('violet', '#6a4bab', '#ffd76a')]
def jockeys():
    for n, a, b in JC:
        for q in ('ride', 'joy', 'dizzy'): jockey(f'j-{n}-{q}', a, b, q)
if __name__ == '__main__':
    import make2
    todo = sys.argv[1:]
    for f in [horses, jockeys, *make2.ALL]:
        if not todo or f.__name__ in todo: f()
