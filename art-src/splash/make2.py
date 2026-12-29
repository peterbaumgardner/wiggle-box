"""Bath time, part two: the room, the brass, foam, icons, tiles, water light and the home tile (run by make.py)."""
import math, random, io, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
from vinyl import *
from make import out, bottle, fish, INK, pic as _p
def pic(name, w, h, body): out[name] = svg(w, h, body)
C = '#FFF6E4'
# key with a heart hole, octopus with room for its arms
pic('key', 330, 300, f'<g transform="rotate(-24 165 150)">' + metal('M108 126 L306 126 C316 126 316 158 306 158 L300 158 L300 206 L272 206 L272 184 L254 184 L254 212 L226 212 L226 158 L108 158Z', 16, ang=(0, 0, 0, 1), gloss=[(230, 133, 46, 3, 0, .9)]) + metal('M88 48 C142 48 184 90 184 142 C184 194 142 236 88 236 C36 236 -8 194 -8 142 C-8 90 36 48 88 48Z', 30, ang=(0, 0, .9, 1), gloss=[(42, 84, 22, 8, -34, .95)]) + line('M88 72 C128 72 160 104 160 142 C160 180 128 212 88 212 C50 212 16 180 16 142 C16 104 50 72 88 72Z', '#8F5A17', 5, .55) + '</g>')
# ---------- the room ----------
def pane(inner): return f'<defs><clipPath id="pn"><path d="M0 340 L0 150 C0 -20 340 -20 340 150 L340 340Z"/></clipPath></defs><g clip-path="url(#pn)">{inner}</g>'
def hills(sky0, sky1, h1, h2, h3, tree, extra, lit='#FFF6C8'):
    s = f'<defs><linearGradient id="sk" x2="0" y2="1"><stop offset="0" stop-color="{sky0}"/><stop offset="1" stop-color="{sky1}"/></linearGradient></defs><rect width="340" height="340" fill="url(#sk)"/>{extra}'
    s += P('M-10 232 C60 176 120 190 170 222 C230 176 300 180 350 216 L350 340 L-10 340Z', h1) + P('M-10 270 C90 226 150 250 220 262 C270 244 310 246 350 262 L350 340 L-10 340Z', h2) + P('M-10 304 C110 280 230 306 350 290 L350 340 L-10 340Z', h3)
    s += line('M262 300 C260 260 264 230 262 196', '#7A5030', 13) + V('M262 100 C300 92 326 128 312 158 C330 190 296 218 262 208 C228 218 196 190 212 158 C198 128 224 92 262 100Z', tree, 26, deep=.4) + ''.join(P(E(x, y, 6), '#FF6B5E') for x, y in ((236, 150), (276, 134), (290, 176), (252, 186)))
    s += V('M66 246 L66 292 L122 292 L122 246 L94 218Z', '#FFF0D2', 8) + P('M58 250 L94 212 L130 250 L122 254 L94 226 L66 254Z', '#E2574A') + P('M86 292 L86 266 L102 266 L102 292Z', '#8B5A2B') + P('M106 254 L116 254 L116 264 L106 264Z', lit); return pane(s)
cl = lambda x, y, k, c='#fff', a=.95: f'<g transform="translate({x} {y}) scale({k})" opacity="{a}">' + ''.join(f'<ellipse cx="{p}" cy="{q}" rx="{r}" ry="{r*.8}" fill="{c}"/>' for p, q, r in ((0, 0, 22), (24, -10, 26), (52, -2, 24), (74, 6, 16))) + f'<rect x="-14" y="2" width="96" height="17" rx="9" fill="{c}"/></g>'
sun = lambda x, y, c, r=30: f'<circle cx="{x}" cy="{y}" r="{r*1.7}" fill="{c}" opacity=".3"/><circle cx="{x}" cy="{y}" r="{r*1.3}" fill="{c}" opacity=".45"/><circle cx="{x}" cy="{y}" r="{r}" fill="#FFF7C9"/>'
pic('v-day', 340, 340, hills('#7CCBF5', '#E9FAF6', '#9ED8B4', '#7CC77F', '#5FB262', '#4CAF50', sun(84, 84, '#FFE27A') + cl(170, 74, .9) + cl(40, 160, .6)))
pic('v-eve', 340, 340, hills('#FF9E7A', '#FFE3A0', '#C98FA8', '#A8778F', '#7E5E7E', '#8A6A4E', sun(140, 178, '#FFB347', 36) + cl(180, 84, .9, '#FFD9C4') + cl(30, 120, .7, '#FFC7B4'), '#FFE36B'))
pic('v-night', 340, 340, hills('#1E2A5E', '#4B5FA5', '#33508A', '#29457A', '#1F3868', '#2E6A5C', ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFF6D0"/>' for x, y, r in ((40, 60, 3), (90, 110, 2), (150, 50, 2.5), (200, 90, 3), (300, 60, 2.5), (60, 150, 2), (180, 150, 2))) + '<circle cx="118" cy="84" r="52" fill="#FFF3B8" opacity=".25"/>' + V('M128 46 C96 44 74 72 82 102 C90 132 124 140 146 122 C112 118 100 74 128 46Z', '#FFF3B8', 10), '#FFE36B'))
random.seed(3)
pic('v-rain', 340, 340, hills('#8FA6BC', '#CFDCE4', '#8FB0A6', '#739C86', '#5B8870', '#4E8A5E', cl(40, 60, 1.2, '#EEF3F7') + cl(180, 90, 1.3, '#DDE6EE')) + ''.join(line(f'M{x} {y} L{x-7} {y+22}', '#EAF6FF', 3, .7) for x, y in [(random.uniform(10, 330), random.uniform(60, 300)) for _ in range(46)]))
wo = 'M0 400 L0 180 C0 -30 400 -30 400 180 L400 400Z'; wi = 'M30 372 L30 182 C30 4 370 4 370 182 L370 372Z'
def ring(outer, inner, col): m = nid('m'); return f'<defs><mask id="{m}"><rect width="500" height="500" fill="#fff"/><path d="{inner}" fill="#000"/></mask></defs><g mask="url(#{m})">{V(outer, col, 22)}</g>' + line(inner, '#B7A98C', 6, .6)
pic('window', 440, 440, '<g transform="translate(20 4)">' + ring(wo, wi, '#FFF6E4') + V('M190 40 L210 40 L210 376 L190 376Z', '#FFF6E4', 8) + V('M26 196 L374 196 L374 214 L26 214Z', '#FFF6E4', 8) + '</g>' + V('M2 398 C2 390 438 390 438 398 L434 428 C434 438 6 438 6 428Z', '#FFF1D8', 14, shadow=6))
pic('cat', 230, 170, V('M34 172 C26 92 34 60 40 14 C60 18 82 38 92 48 C108 44 126 44 142 48 C152 36 172 18 192 14 C200 60 206 96 198 172Z', '#5B5470', 26, gloss=[(76, 70, 16, 5, -20, .5)]) + P('M50 34 C62 40 72 48 78 54 L54 72Z', '#F2A6B8', .8) + P('M182 34 C170 40 160 48 156 54 L180 72Z', '#F2A6B8', .8) + V('M96 122 C110 110 126 110 140 122 C140 144 96 144 96 122Z', '#F3E9E4', 8) + P('M110 116 L126 116 L118 126Z', '#F27A93') + line('M118 126 L118 132 M118 132 C112 140 104 138 102 134 M118 132 C124 140 132 138 134 134', INK, 4) + line('M60 116 L88 120 M58 130 L88 128 M176 116 L148 120 M178 130 L148 128', '#fff', 3, .7))
pic('bird', 170, 140, V('M20 70 C24 24 80 14 110 40 C124 56 140 62 164 58 C156 92 130 124 88 126 C44 128 16 106 20 70Z', '#F0605A', 22, gloss=[(58, 40, 16, 6, -26, .85)]) + V('M34 96 C60 86 90 96 98 120 C70 130 44 124 34 96Z', '#FFE9D0', 10) + V('M70 70 C96 62 122 74 128 92 C104 104 78 98 70 70Z', '#C43C48', 10) + V('M24 60 L0 72 L24 80Z', '#FFB02E', 7) + f'<circle cx="46" cy="58" r="7" fill="{INK}"/><circle cx="44" cy="55" r="2.6" fill="#fff"/>')
def towel(k):
    if k == 0: body = 'M56 52 C70 40 190 40 204 52 C214 130 212 250 222 340 C190 352 166 338 140 346 C108 354 70 336 36 344 C46 250 46 130 56 52Z'
    elif k == 1: body = 'M52 58 C66 44 188 40 206 50 C226 120 206 210 262 282 C252 322 214 316 190 330 C152 348 112 326 66 352 C44 340 34 330 26 316 C60 240 38 140 52 58Z'
    a = {0: '', 1: V('M60 120 C30 116 12 84 8 54 C22 40 40 48 44 66 C50 88 62 96 74 100Z', '#FF8FA8', 16) + V('M200 112 C232 104 246 74 250 40 C264 30 280 42 278 62 C276 100 246 138 206 142Z', '#FF8FA8', 16)}[k]
    inner = P('M0 236 C80 252 180 222 300 244 L300 268 C180 246 80 276 0 260Z', '#FFF6E4') + P('M0 280 C80 296 180 266 300 288 L300 300 C180 278 80 308 0 292Z', '#29B6D8') + ''.join(line(f'M{x} 40 C{x+4} 140 {x-6} 240 {x+3} 350', '#E0607E', 5, .28) for x in (84, 122, 164, 196))
    fr = ''.join(line(f'M{x} {338+ (x%3)*3} l{(x%5)-2} 18', '#FFF6E4', 5) for x in range(46, 224, 13)) if k == 0 else ''.join(line(f'M{66+i*13} {348-i*1.6+(i%3)*3} l{(i%5)-1} 16', '#FFF6E4', 5) for i in range(10))
    return fr + a + V(body, '#FF8FA8', 34, inner=inner, gloss=[]) + P(E(86, 166, 15, 9), '#F0486E', .5) + P(E(178, 166, 15, 9), '#F0486E', .5) + f'<path d="{E(130, 30, 24)}" fill="none" stroke="#8F5A17" stroke-width="11"/><path d="{E(130, 30, 24)}" fill="none" stroke="#F2CE74" stroke-width="5" transform="translate(-1.5 -2)"/>'
pic('towel', 260, 370, towel(0)); pic('towel2', 290, 370, towel(1))
pic('hook', 90, 90, metal(E(45, 45, 40), 16, ang=(0, 0, 1, 1), gloss=[(32, 28, 12, 6, -36, .9)]) + metal(E(45, 45, 20), 9, ang=(1, 1, 0, 0)))
def shelf():
    m = '#C98A4E'; s = V('M6 14 C6 6 554 6 554 14 L554 42 C554 50 6 50 6 42Z', m, 14, shadow=12, inner=''.join(line(f'M0 {y} C140 {y-5} 300 {y+6} 560 {y-2}', '#8F5524', 2.5, .45) for y in (18, 27, 36)))
    for x in (74, 456): s = metal(f'M{x} 40 L{x+22} 40 L{x+22} 72 C{x+22} 96 {x+4} 104 {x-12} 104 C{x-22} 104 {x-22} 88 {x-10} 88 C{x-2} 88 {x} 82 {x} 72Z', 9) + s
    return s
pic('shelf', 560, 110, shelf())
pic('cup', 200, 300, f'<g transform="rotate(-13 80 160)">' + V('M70 20 C70 6 98 6 98 20 L96 210 L74 210Z', '#29B6D8', 9) + V('M58 14 C58 4 74 4 74 14 L74 76 L58 76Z', '#fff', 7) + line('M58 20 L74 20 M58 32 L74 32 M58 44 L74 44 M58 56 L74 56 M58 68 L74 68', '#BFD8E6', 3) + '</g>' + f'<g transform="rotate(15 130 160)">' + V('M112 44 C112 30 138 30 138 44 L136 210 L114 210Z', '#FF6B5E', 9) + V('M136 40 C136 30 152 30 152 40 L152 98 L136 98Z', '#fff', 7) + line('M136 48 L152 48 M136 60 L152 60 M136 72 L152 72 M136 84 L152 84', '#F3C9C4', 3) + '</g>' +
    V('M36 138 C36 128 168 128 168 138 L158 282 C156 298 48 298 46 282Z', '#8FE0C2', 26, gloss=[(62, 190, 6, 28, 4, .85)]) + P(E(102, 138, 64, 9), '#3E9C80', .75) + line('M78 212 C84 204 90 204 94 212 M112 212 C116 204 122 204 126 212 M88 232 C94 244 112 244 118 232', INK, 6))
def plant():
    s = ''
    for a, l, c in ((-58, 150, '#3E9A4B'), (52, 146, '#3E9A4B'), (-32, 176, '#54B45C'), (30, 170, '#54B45C'), (-4, 190, '#6CC96E')): s += V(f'M120 214 C{94} {214-l*.4} {100} {214-l*.8} 120 {214-l} C140 {214-l*.8} 146 {214-l*.4} 120 214Z', c, 14, tr=f'rotate({a} 120 214)', inner=line(f'M120 210 L120 {224-l}', shade(c, .25), 4, .7))
    return s + V('M64 196 L176 196 L164 282 C162 292 78 292 76 282Z', '#FFB45E', 20, gloss=[(88, 236, 5, 20, 6, .8)]) + V('M56 184 C56 178 184 178 184 184 L182 208 L58 208Z', '#FF9A3D', 10, shadow=4) + line('M100 236 L106 236 M134 236 L140 236', INK, 9) + line('M108 252 C114 260 126 260 132 252', INK, 5)
pic('plant', 240, 294, plant())
# ---------- brass ----------
pic('tap', 340, 330, metal('M232 330 L232 190 C232 128 200 116 158 116 L118 116 C96 116 88 124 88 146 L88 178 L38 178 L38 140 C38 84 68 60 118 60 L170 60 C250 60 294 104 294 190 L294 330Z', 30, ang=(0, 0, 1, .1), gloss=[(120, 78, 50, 6, -4, .95), (256, 190, 5, 60, 0, .75)]) + metal('M28 172 L98 172 L102 196 C102 202 24 202 24 196Z', 9) + metal('M216 296 L310 296 L322 330 L204 330Z', 10) + metal('M190 18 C190 10 230 10 230 18 L228 64 L192 64Z', 9))
def knob(c):
    s = ''.join(metal(f'M86 74 C80 50 78 34 84 18 C88 6 112 6 116 18 C122 34 120 50 114 74Z', 11).replace('<g clip', '<g clip', 1) if False else f'<g transform="rotate({a} 100 100)">' + metal('M84 80 C80 54 74 40 80 22 C86 4 114 4 120 22 C126 40 120 54 116 80Z', 12) + '</g>' for a in (0, 90, 180, 270))
    return s + metal(E(100, 100, 36), 14) + V(E(100, 100, 23), '#FFFDF6', 9) + P('M100 86 C108 96 111 101 111 107 C111 114 106 118 100 118 C94 118 89 114 89 107 C89 101 92 96 100 86Z', c)
pic('knob', 200, 200, knob('#2E9BE8'))
pic('shower', 300, 210, metal('M130 0 L170 0 L170 70 L130 70Z', 12) + metal('M96 66 C100 54 200 54 204 66 L262 122 L38 122Z', 18, gloss=[(108, 84, 26, 6, -32, .9)]) + metal('M22 118 L278 118 C286 118 286 158 276 158 L24 158 C14 158 14 118 22 118Z', 14, gloss=[(120, 126, 70, 4, 0, .9)]) + ''.join(V(E(x, 160, 7, 6), '#7A4A10', 4) for x in range(42, 270, 27)))
pic('pole', 60, 220, metal('M12 0 L48 0 L48 220 L12 220Z', 12))
pic('foot', 190, 150, metal('M26 0 L166 0 C172 40 140 58 128 82 C124 96 136 104 154 110 C172 116 172 142 154 146 L44 146 C22 144 18 118 40 110 C62 100 66 84 58 66 C46 46 26 36 26 0Z', 20, gloss=[(76, 30, 26, 7, -8, .85)]) + line('M74 146 L76 122 M100 146 L100 120 M126 146 L122 122', '#7A4A10', 5, .8))
pic('plug', 170, 190, line('M85 0 C78 20 94 34 85 54 C76 72 92 84 85 100', '#8F5A17', 12) + line('M85 0 C78 20 94 34 85 54 C76 72 92 84 85 100', '#FFE9A6', 6, 1, 'stroke-dasharray="2 13"') + f'<path d="{E(85, 112, 17)}" fill="none" stroke="#B97C22" stroke-width="9"/><path d="{E(85, 112, 17)}" fill="none" stroke="#FFE9A6" stroke-width="3"/>' + V('M34 134 C34 122 136 122 136 134 L146 172 C146 190 24 190 24 172Z', '#3B4668', 18, gloss=[(60, 140, 18, 5, -6, .85)]))
pic('grate', 230, 230, metal(E(115, 115, 110), 24, ang=(0, 0, 1, 1), gloss=[(66, 46, 26, 8, -40, .9)]) + P(E(115, 115, 84), '#1E2B45') + soft(E(115, 125, 80), '#000', 12, .5) + ''.join(f'<g transform="rotate({a} 115 115)">' + metal('M105 34 L125 34 L125 196 L105 196Z', 8) + '</g>' for a in (0, 60, 120)) + metal(E(115, 115, 26), 11, ang=(0, 0, 1, 1), gloss=[(106, 104, 8, 4, -40, .9)]))
pic('faucet', 220, 200, metal('M150 200 L150 116 C150 84 134 78 108 78 L86 78 C74 78 70 84 70 96 L70 120 L30 120 L30 90 C30 56 50 40 86 40 L120 40 C172 40 194 70 194 116 L194 200Z', 20, gloss=[(98, 50, 36, 4, -3, .95)]) + metal('M24 116 L76 116 L80 134 L20 134Z', 7) + metal('M96 8 L144 8 C152 8 152 26 144 26 L128 26 L128 44 L112 44 L112 26 L96 26 C88 26 88 8 96 8Z', 7))
pic('whale', 320, 250, V('M246 130 C262 96 258 66 236 48 C262 44 280 54 288 70 C296 50 312 40 320 44 C322 84 300 118 282 150Z', '#4A90E2', 18) + V('M10 150 C10 80 70 52 140 56 C206 60 250 96 262 132 C274 148 292 150 296 140 C300 196 240 246 150 246 C64 246 10 214 10 150Z', '#5AA7F0', 46, gloss=[(84, 88, 34, 11, -22, .92)], inner=P('M0 186 C70 214 190 214 270 180 L270 260 L0 260Z', '#EAF6FF') + ''.join(line(f'M{x} {204-abs(x-130)*.06} C{x+2} 222 {x+6} 236 {x+10} 246', '#B9D8F0', 4, .9) for x in range(50, 230, 26))) + V('M170 176 C200 176 226 194 226 216 C200 224 172 208 170 176Z', '#3F82D6', 12, shadow=5) + P(E(56, 178, 15, 9), '#FF8FA8', .7) + V('M118 60 C118 52 158 52 158 60 L154 72 L122 72Z', '#2F62A8', 6))
# ---------- water things ----------
def foam(seed, n, w, h):
    random.seed(seed); b = []
    for i in range(n): t = i / (n - 1); r = random.uniform(.16, .3) * h * (1.25 - abs(t - .5) * 1.3); b.append((26 + t * (w - 52), h * .72 - random.random() * h * .32 * (1 - abs(t - .5) * 1.9), r))
    s = ''.join(f'<circle cx="{x:.1f}" cy="{y+3:.1f}" r="{r+2:.1f}" fill="#A9D8E6" opacity=".55"/>' for x, y, r in b) + ''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#EAF7FC"/>' for x, y, r in b)
    for x, y, r in b: s += f'<circle cx="{x-r*.1:.1f}" cy="{y-r*.13:.1f}" r="{r*.82:.1f}" fill="#fff"/>' + line(f'M{x+r*.3:.1f} {y-r*.5:.1f} C{x+r*.72:.1f} {y-r*.2:.1f} {x+r*.7:.1f} {y+r*.4:.1f} {x+r*.3:.1f} {y+r*.62:.1f}', '#C4E2F0', 3, .9)
    for x, y, r in b[::2]: s += f'<circle cx="{x-r*.4:.1f}" cy="{y-r*.5:.1f}" r="{r*.16:.1f}" fill="#FFD9EC"/>'
    return s
pic('foam1', 260, 90, foam(1, 9, 260, 90)); pic('foam2', 190, 84, foam(5, 7, 190, 84)); pic('foam3', 130, 70, foam(8, 5, 130, 70))
pic('bubble', 160, 160, '<defs><radialGradient id="b" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#fff" stop-opacity=".04"/><stop offset=".82" stop-color="#BDE9FF" stop-opacity=".35"/><stop offset=".93" stop-color="#FFC4EC" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></radialGradient><filter id="bb"><feGaussianBlur stdDeviation="3"/></filter></defs><circle cx="80" cy="80" r="76" fill="url(#b)"/><path d="M34 92 C28 60 44 36 70 26" fill="none" stroke="#FFF3A8" stroke-width="9" opacity=".7" filter="url(#bb)"/><path d="M128 68 C134 98 116 128 90 134" fill="none" stroke="#9FF3E0" stroke-width="9" opacity=".75" filter="url(#bb)"/>' + G(52, 46, 17, 9, -40, .95) + G(112, 116, 7, 4, -40, .8))
pic('drop', 60, 84, V('M30 4 C42 28 56 42 56 56 C56 72 44 80 30 80 C16 80 4 72 4 56 C4 42 18 28 30 4Z', '#58C4E8', 12, gloss=[(19, 52, 5, 10, 14, .95)]))
pic('steam', 200, 200, '<defs><radialGradient id="s"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".55" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="100" fill="url(#s)"/>')
pic('sparkle', 90, 90, P('M45 0 C48 34 56 42 90 45 C56 48 48 56 45 90 C42 56 34 48 0 45 C34 42 42 34 45 0Z', '#fff'))
pic('fx-heart', 90, 84, V('M45 80 C10 54 2 38 6 22 C12 2 36 2 45 20 C54 2 78 2 84 22 C88 38 80 54 45 80Z', '#FF5C8A', 12, gloss=[(24, 22, 8, 5, -36, .9)]))
pic('fx-note', 80, 100, line('M30 78 L30 18 L68 8 L68 68', '#7A4AD0', 9) + V(E(20, 80, 17, 13, -18), '#9C6BE0', 7) + V(E(58, 70, 17, 13, -18), '#9C6BE0', 7))
# ---------- icons ----------
def shrink(name, tr, w=128, h=112): inner = out[name].split('>', 1)[1].rsplit('</svg>', 1)[0]; return f'<g transform="{tr}">{inner}</g>'
pic('i-pour', 128, 112, f'<g transform="translate(106 84) rotate(128) scale(.27)">' + shrink('bottle-blue', '') + '</g>' + ''.join(V(f'M{x} {y} c6 10 10 14 10 20 c0 14 -20 14 -20 0 c0 -6 4 -10 10 -20Z', '#2FA8E8', 6) for x, y in ((32, 72), (18, 46))))
pic('i-push', 128, 112, V('M34 108 C30 84 14 70 12 52 C14 40 28 42 34 56 C30 32 32 12 46 10 C56 10 58 24 60 34 C60 16 66 4 78 6 C90 8 88 24 86 36 C92 22 102 18 110 26 C116 36 106 52 104 64 C104 84 98 98 96 108Z', '#4FC3B0', 20, inner=''.join(P(E(x, y, 3), '#2E9A88', .7) for x in range(20, 116, 13) for y in range(16 + x % 2 * 6, 106, 13)), gloss=[(46, 30, 4, 11, 8, .8)]) + V('M30 88 C50 98 80 98 100 88 L98 110 L34 110Z', '#FFF6E4', 9))
CU = ('#FFD9B8', '#D9834A', '#7A3512', '#F0A874')
pic('i-wall', 128, 112, metal('M8 66 L52 66 C64 66 66 62 66 52 L66 10 L98 10 L98 58 C98 86 86 98 58 98 L8 98Z', 16, CU, ang=(0, 0, 1, 1), gloss=[(38, 74, 20, 3, 0, .9)]) + metal('M2 58 L22 58 L22 106 L2 106Z', 8, CU, ang=(0, 0, 0, 1)) + metal('M58 2 L106 2 L106 22 L58 22Z', 8, CU))
pic('i-sponge', 128, 112, shrink('sponge', 'translate(4 14) scale(.37)') + shrink('foam3', 'translate(50 -6) scale(.55)'))
pic('i-toys', 128, 112, shrink('duck', 'translate(4 0) scale(.32)'))
pic('i-spring', 128, 112, shrink('whale', 'translate(4 36) scale(.31)') + line('M46 50 C42 26 28 18 18 28 M48 50 C48 20 48 12 48 6 M50 50 C54 26 68 18 80 28', '#8FE0F8', 7))
pic('i-drain', 128, 112, shrink('plug', 'translate(16 0) scale(.58)'))
pic('i-see', 128, 112, line('M4 48 C20 34 108 34 124 48', '#FF6B5E', 13) + V('M10 50 C10 32 54 32 58 50 C62 80 46 90 32 90 C18 90 8 78 10 50Z', '#29B6D8', 12, gloss=[(24, 52, 7, 10, 24, .9)]) + V('M118 50 C118 32 74 32 70 50 C66 80 82 90 96 90 C110 90 120 78 118 50Z', '#29B6D8', 12, gloss=[(84, 52, 7, 10, 24, .9)]) + line('M56 54 C62 48 66 48 72 54', '#FF6B5E', 9))
def tub(fill, extra='', w=128): return extra + V('M8 44 L120 44 C118 80 106 96 86 96 L42 96 C22 96 10 80 8 44Z', '#FFFDF6', 16, lo='#C8D8E0') + V('M2 38 C2 32 126 32 126 38 L124 48 C124 52 4 52 4 48Z', '#FFFDF6', 7) + (P('M18 58 C40 52 60 64 80 58 C92 54 104 58 110 56 C106 78 98 88 84 88 L44 88 C28 88 20 78 18 58Z', fill) if fill else '') + metal('M30 94 L44 94 L38 110 L26 110Z', 5) + metal('M98 94 L84 94 L90 110 L102 110Z', 5)
pic('i-scenes', 128, 112, tub('#58C4E8', P(E(44, 30, 16), '#fff') + P(E(66, 22, 20), '#fff') + P(E(86, 30, 14), '#fff')))
pic('sc-pool', 128, 112, tub('#58C4E8', shrink('duck', 'translate(36 -4) scale(.15)')))
pic('sc-dam', 128, 112, tub('', '') + P('M18 56 L62 56 L62 88 L44 88 C28 88 20 78 18 56Z', '#58C4E8') + metal('M60 14 L72 14 L72 88 L60 88Z', 6, CU))
pic('sc-falls', 128, 112, metal('M4 18 L70 34 L68 46 L2 30Z', 6, CU, ang=(0, 0, 0, 1)) + metal('M124 44 L56 62 L58 74 L126 56Z', 6, CU, ang=(0, 0, 0, 1)) + line('M6 14 C40 20 66 24 78 30 C92 38 86 46 78 50 C60 56 48 58 46 70 L46 108', '#58C4E8', 11) + line('M8 12 C40 18 64 22 76 28', '#D6F5FF', 4))
pic('sc-mix', 128, 112, tub('#46B95A', line('M38 4 L38 50', '#FFC629', 13) + line('M90 4 L90 50', '#2E9BE8', 13)))
pic('sc-empty', 128, 112, tub('', shrink('sparkle', 'translate(10 0) scale(.3)') + shrink('sparkle', 'translate(88 2) scale(.24)')))
W_ = lambda y: line(f'M4 {y} C20 {y-12} 34 {y-12} 50 {y} C66 {y+12} 80 {y+12} 96 {y} C104 {y-6} 114 {y-8} 124 {y-6}', '#29A8D8', 11)
ar = lambda up: V('M64 2 L92 34 L76 34 L76 62 L52 62 L52 34 L36 34Z' if up else 'M64 110 L92 78 L76 78 L76 50 L52 50 L52 78 L36 78Z', '#2FBF71' if up else '#E8553F', 12, gloss=[(58, 30 if up else 66, 3, 10, 0, .8)])
pic('i-up', 128, 112, ar(1) + W_(88)); pic('i-down', 128, 112, W_(24) + ar(0))
pic('i-ask', 90, 112, V('M12 36 C12 8 36 2 48 2 C70 2 84 16 84 36 C84 62 58 60 58 80 L34 80 C34 52 58 52 58 38 C58 26 38 26 38 40Z', '#FFB02E', 14, gloss=[(34, 16, 12, 4, -24, .9)]) + V(E(46, 98, 13), '#FFB02E', 7))
pic('i-keep', 128, 112, V('M10 48 C10 14 118 14 118 48 L118 56 L10 56Z', '#C9783A', 16, gloss=[(38, 28, 16, 5, -18, .8)]) + V('M8 54 L120 54 L116 102 C116 108 12 108 12 102Z', '#B5662B', 16) + metal('M4 48 L124 48 L124 62 L4 62Z', 6, ang=(0, 0, 0, 1)) + metal('M50 42 L78 42 L78 76 C78 82 50 82 50 76Z', 7) + P(E(64, 58, 5), '#5B3208') + P('M61 58 L67 58 L68 72 L60 72Z', '#5B3208'))
pic('i-open', 128, 112, V('M12 14 L116 14 L116 104 L12 104Z', '#E0A45A', 12) + P('M24 26 L104 26 L104 92 L24 92Z', '#BFEAF5') + P('M24 74 C50 64 76 82 104 70 L104 92 L24 92Z', '#3FB4DC') + shrink('duck', 'translate(40 34) scale(.13)'))
# ---------- home tile and tiles on the wall (backgrounds are written on their own) ----------
def tilewall(w, h, s=96, base='#BFE9DA'):
    random.seed(11); t = f'<rect width="{w}" height="{h}" fill="#E9F7EF"/>'
    for j in range(h // s):
        for i in range(w // s):
            c = mix(base, random.choice(['#A9DFCF', '#D2F2E4', '#C4EEDC']), .5); x, y = i * s, j * s; g = nid('t')
            t += f'<defs><linearGradient id="{g}" x2=".7" y2="1"><stop offset="0" stop-color="{mix(c,"#fff",.45)}"/><stop offset=".5" stop-color="{c}"/><stop offset="1" stop-color="{shade(c,.07)}"/></linearGradient></defs><rect x="{x+3}" y="{y+3}" width="{s-6}" height="{s-6}" rx="9" fill="url(#{g})"/><path d="M{x+9} {y+s-14} L{x+9} {y+16} Q{x+9} {y+9} {x+16} {y+9} L{x+s-14} {y+9}" fill="none" stroke="#fff" stroke-width="4" opacity=".75" stroke-linecap="round"/><path d="M{x+s-7} {y+14} L{x+s-7} {y+s-14} Q{x+s-7} {y+s-7} {x+s-14} {y+s-7} L{x+14} {y+s-7}" fill="none" stroke="#6FB9A6" stroke-width="3" opacity=".45" stroke-linecap="round"/>'
    for i, j, k in ((1, 1, 0), (4, 3, 1), (2, 4, 2)):
        x, y = i * s, j * s; t += f'<g transform="translate({x+s*.5} {y+s*.5}) scale({s/96})" opacity=".8">' + [line('M-26 4 C-10 -20 14 -18 22 0 C14 18 -10 20 -26 -4', '#3E9FC0', 5) + f'<circle cx="10" cy="-3" r="3.4" fill="#3E9FC0"/>', ''.join(f'<g transform="rotate({a})">' + P('M0 -5 C-9 -16 -5 -27 0 -29 C5 -27 9 -16 0 -5Z', '#F08C78') + '</g>' for a in range(0, 360, 72)) + '<circle r="6" fill="#FFD76A"/>', P('M0 22 C-26 14 -28 -12 -20 -20 C-12 -26 12 -26 20 -20 C28 -12 26 14 0 22Z', '#F3B86A') + line('M0 20 L0 -20 M-2 20 L-14 -16 M2 20 L14 -16', '#C98436', 3)][k] + '</g>'
    return t
pic('bg-tile', 576, 576, tilewall(576, 576))
# a sheet of header pictures: arrow, sound on, off, music on, off, star (96 px each)
sp = lambda on: V('M14 38 L32 38 L54 18 L54 78 L32 58 L14 58Z', '#2C7F8C', 9) + (line('M64 34 C72 42 72 54 64 62 M74 24 C88 38 88 58 74 72', '#2C7F8C', 7) if on else line('M66 38 L84 58 M84 38 L66 58', '#E8553F', 8))
mu = lambda on: line('M36 70 L36 26 L74 18 L74 60', '#2C7F8C', 8) + V(E(26, 71, 13, 10, -16), '#2C7F8C', 5) + V(E(64, 62, 13, 10, -16), '#2C7F8C', 5) + ('' if on else line('M18 20 L80 80', '#E8553F', 8))
pic('bg-keys', 576, 96, ''.join(f'<g transform="translate({i*96} 0)">{s}</g>' for i, s in enumerate([V('M44 14 L44 32 L84 32 C88 32 88 64 84 64 L44 64 L44 82 L8 48Z', '#2C7F8C', 13, gloss=[(58, 40, 16, 3, 0, .8)]), sp(1), sp(0), mu(1), mu(0), V('M48 6 L60 34 L90 37 L67 57 L74 87 L48 71 L22 87 L29 57 L6 37 L36 34Z', '#FFC629', 14, gloss=[(38, 38, 9, 5, -30, .9)])])))
# floor boards for the toolbar
random.seed(2); fl = ''
for i in range(4):
    c = ['#D9A066', '#CF9359', '#DDA870', '#C98B52'][i]; g = nid('w'); fl += f'<defs><linearGradient id="{g}" x2="0" y2="1"><stop offset="0" stop-color="{light(c,.3)}"/><stop offset=".12" stop-color="{c}"/><stop offset="1" stop-color="{shade(c,.12)}"/></linearGradient></defs><rect y="{i*44}" width="640" height="43" fill="url(#{g})"/><rect y="{i*44+42}" width="640" height="3" fill="#7A4A20"/>' + ''.join(line(f'M{random.uniform(-40,560):.0f} {i*44+random.uniform(8,38):.0f} c60 {random.uniform(-5,5):.0f} 120 {random.uniform(-5,5):.0f} {random.uniform(120,240):.0f} 0', '#8F5524', 1.8, .4) for _ in range(9))
pic('bg-floor', 640, 176, fl)
# ---------- the poster on the home screen ----------
def eyes(x, y, k, look=(4, 4), gap=60): return ''.join(shrink('eye', f'translate({x+d-42*k} {y-48*k}) scale({k})') + shrink('pupil', f'translate({x+d-30*k*.95+look[0]*k} {y-33*k*.95+look[1]*k}) scale({k*.95})') for d in (-gap * k * .72, gap * k * .72))
po = tilewall(672, 480, 96) + f'<rect width="672" height="480" fill="#fff" opacity=".12"/>' + shrink('v-day', 'translate(48 22) scale(.62)') + shrink('window', 'translate(22 6) scale(.6)') + P('M150 0 L560 0 L760 480 L330 480Z', '#FFF8D8', .22)
po += shrink('shower', 'translate(400 -20) scale(.7)') + ''.join(shrink('drop', f'translate({x} {y}) scale(.34)') for x, y in ((440, 130), (490, 170), (530, 120), (570, 190), (462, 200)))
wat = 'M-10 292 C60 268 130 312 210 288 C300 262 380 314 470 286 C540 268 600 300 660 284 L660 500 L-10 500Z'
po += '<rect y="240" width="640" height="240" fill="#FFF9EC"/>' + V('M-20 226 C-20 214 660 214 660 226 L660 256 C660 264 -20 264 -20 256Z', '#FFFDF4', 16, lo='#D7E4E2')
po += shrink('octopus', 'translate(420 142) scale(.66)') + eyes(552, 226, .56, (-10, -4)) + shrink('brows', 'translate(492 186) scale(.8)') + shrink('m-grump', 'translate(526 256) scale(.54)')
po += shrink('ball', 'translate(30 214) scale(.42)') + shrink('duck', 'translate(176 118) scale(.86)') + eyes(302, 206, .78, (6, 6), 64) + shrink('cap', 'translate(208 58) scale(.78)')
po += f'<g opacity=".7">' + V(wat, '#35BFE0', 40, hi='#9BECF5', lo='#1787C2', deep=.2) + '</g>' + line('M-10 292 C60 268 130 312 210 288 C300 262 380 314 470 286 C540 268 600 300 660 284', '#F2FEFF', 9, .95) + shrink('fish', 'translate(60 368) scale(.4)') + eyes(104, 416, .34, (-6, 0), 30)
po += shrink('foam1', 'translate(400 256) scale(.95)') + shrink('foam2', 'translate(-20 252) scale(.95)') + ''.join(shrink('bubble', f'translate({x} {y}) scale({k})') for x, y, k in ((430, 40, .5), (560, 110, .36), (30, 170, .34), (520, 20, .22), (400, 380, .2), (330, 410, .14)))
pic('tile', 640, 480, po)
