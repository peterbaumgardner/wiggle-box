#!/usr/bin/env python3
"""Draws every picture of Potion Lab (storybook ink, hatching and candle glow).   python3 art-src/potion/make.py"""
import random, math
from pathlib import Path
D = Path(__file__).parent; INK = '#170d20'; AM = '#ffbe5c'; n = 0
def uid():
    global n; n += 1; return f'i{n}'
def save(name, w, h, body, rough=4, grain=.1, defs=''):
    (D / f'{name}.svg').write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>
<filter id="sty" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="{len(name)*7}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="{rough}" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="4" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 .08  0 0 0 0 .03  0 0 0 0 .12  0 0 0 {grain*6} {-grain*2.6}" result="gg"/><feComposite in="gg" in2="d" operator="in" result="ggg"/><feMerge><feMergeNode in="d"/><feMergeNode in="ggg"/></feMerge></filter>
<filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter><filter id="b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter><filter id="b20" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="22"/></filter>
<pattern id="hat" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 2H9" stroke="{INK}" stroke-width="2.4"/></pattern>{defs}</defs><g filter="url(#sty)">{body}</g></svg>''')
def lg(c1, c2, x1=0, y1=0, x2=0, y2=1):
    i = uid(); return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>', f'url(#{i})'
def rg(c1, c2, cx=.35, cy=.35, r=.8, mid=None):
    i = uid(); m = f'<stop offset=".5" stop-color="{mid}"/>' if mid else ''
    return f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}"><stop offset="0" stop-color="{c1}"/>{m}<stop offset="1" stop-color="{c2}"/></radialGradient>', f'url(#{i})'
def P(d, fill='none', st=None, sw=4, op=1, ex=''):
    return f'<path d="{d}" fill="{fill}" opacity="{op}" stroke-linejoin="round" stroke-linecap="round"' + (f' stroke="{st}" stroke-width="{sw}"' if st else '') + f' {ex}/>'
def E(x, y, rx, ry=None, fill='#000', st=None, sw=4, op=1, ex=''):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry or rx}" fill="{fill}" opacity="{op}"' + (f' stroke="{st}" stroke-width="{sw}"' if st else '') + f' {ex}/>'
def T(s, tr): return f'<g transform="{tr}">{s}</g>'
def blob(d, c1, c2=None, sw=6, dx=16, dy=-14, shade=.42, rim=AM, rimw=7, hatch=.5, ins='', rimop=.75, tr=''):
    """the storybook shape: tone, a hatched shadow on the far side, a candle-lit rim on the near (left) side, an ink line"""
    c, m, r = uid(), uid(), uid(); df, f = lg(c1, c2 or c1, .1, 0, .9, 1)
    B = 'x="-300" y="-300" width="3000" height="3000"'
    return f'''<g transform="{tr}"><defs>{df}<clipPath id="{c}"><path d="{d}"/></clipPath><mask id="{m}" maskUnits="userSpaceOnUse" {B}><rect {B} fill="#fff"/><path d="{d}" fill="#000" transform="translate({-dx} {dy})" filter="url(#b2)"/></mask>
<mask id="{r}" maskUnits="userSpaceOnUse" {B}><rect {B} fill="#fff"/><path d="{d}" fill="#000" transform="translate({rimw} {rimw*.55})"/></mask></defs>
<path d="{d}" fill="{f}"/><g clip-path="url(#{c})">{ins}<g mask="url(#{m})"><path d="{d}" fill="#24103a" opacity="{shade}"/><path d="{d}" fill="url(#hat)" opacity="{hatch}"/></g><g mask="url(#{r})"><path d="{d}" fill="{rim}" opacity="{rimop}"/></g></g>
<path d="{d}" fill="none" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{INK}" stroke-width="{sw*.3}" opacity=".5" transform="translate(-2.5 2)"/></g>'''
def ell(x, y, rx, ry): return f'M{x-rx} {y}A{rx} {ry} 0 1 1 {x+rx} {y}A{rx} {ry} 0 1 1 {x-rx} {y}Z'
def rr(x, y, w, h, r): return f'M{x+r} {y}H{x+w-r}Q{x+w} {y} {x+w} {y+r}V{y+h-r}Q{x+w} {y+h} {x+w-r} {y+h}H{x+r}Q{x} {y+h} {x} {y+h-r}V{y+r}Q{x} {y} {x+r} {y}Z'
def lines(pts, st=INK, sw=4, op=1): return ''.join(P(d, 'none', st, sw, op) for d in pts)

# ---------------------------------------------------------------- the cat
def cat(name, fur='#8d7db0', fur2='#5d4b86', belly='#f3dfc8', eye='#ffd257', ex='idle', deco=''):
    b = '<ellipse cx="212" cy="452" rx="120" ry="13" fill="#0c0614" opacity=".45" filter="url(#b6)"/>'
    b += blob('M118 292C92 340 78 420 104 446C118 456 300 458 318 446C346 418 330 340 302 290C272 244 146 246 118 292Z', fur, fur2, ins=deco + P('M160 282C176 300 170 330 186 336C194 352 204 350 212 364C222 350 232 352 238 336C254 330 250 298 264 282C240 262 184 262 160 282Z', belly) + lines(['M182 300l6 16M212 308v22M240 300l-6 16'], '#b98f78', 3))
    b += blob('M128 452C118 424 134 398 160 400C188 400 196 428 188 452C176 460 140 460 128 452Z', fur, fur2, 5, 9, -8) + blob('M234 452C226 426 236 400 262 400C290 398 302 426 294 452C282 460 246 460 234 452Z', fur, fur2, 5, 9, -8)
    b += lines(['M150 440v10M168 440v10M254 440v10M273 440v10'], INK, 4)
    head = 'M92 190C80 150 88 108 78 50C78 32 94 30 106 42L158 90C190 80 232 80 264 90L314 40C326 30 341 34 340 52C332 108 340 150 330 190C340 200 352 214 346 224L326 222C332 236 326 250 316 254L300 246C268 288 152 288 120 246L104 254C94 250 90 236 96 222L74 224C70 214 82 200 92 190Z'
    b += blob(head, fur, fur2, 7, 18, -12, ins=deco + P('M100 60L112 122L146 100Z', '#e58a8f') + P('M320 56L308 122L272 98Z', '#c26a80') + P('M108 74l8 34M118 88l4 20M308 74l-6 30', 'none', '#fff', 3, .35)
        + P('M150 226C168 206 194 208 210 222C226 208 254 206 270 226C276 258 240 270 210 270C180 270 146 258 150 226Z', belly))
    b += lines(['M196 92l6 26M212 88v32M228 92l-6 26'], INK, 5, .55)
    for s, x in ((-1, 154), (1, 266)):
        if ex == 'idle': b += E(x, 178, 36, 38, INK) + E(x, 178, 31, 33, eye) + P(f'M{x-29} 170Q{x} 142 {x+29} 170Q{x} 156 {x-29} 170Z', '#7a3d10', op=.4)
        if ex == 'wow': b += E(x, 176, 43, 46, INK) + E(x, 176, 38, 41, '#fff3b8') + E(x, 178, 13, 14, INK) + E(x - 5, 172, 5, 5, '#fff')
        if ex == 'blink': b += lines([f'M{x-32} 178Q{x} 204 {x+32} 178'], INK, 8) + lines([f'M{x+s*30} 180l{s*12} 8'], INK, 5)
        if ex == 'happy': b += lines([f'M{x-32} 192Q{x} 146 {x+32} 192'], INK, 9) + E(x + s * 26, 218, 18, 10, '#ff8f8f', op=.55)
        if ex == 'sly': b += E(x, 178, 36, 38, INK) + E(x, 178, 31, 33, eye) + P(f'M{x-37} 180L{x-37} 138H{x+37}V{180}Q{x} {170} {x-37} 180Z', fur) + lines([f'M{x-36} 180Q{x} 170 {x+36} 180'], INK, 7)
    b += P('M196 214Q210 206 224 214Q220 228 210 230Q200 228 196 214Z', '#e0606c', INK, 4)
    if ex in ('idle', 'blink', 'sly'): b += lines(['M210 230v8Q204 252 186 246M210 238Q216 252 234 246'], INK, 5)
    if ex == 'wow': b += E(210, 252, 13, 15, '#5b1230', INK, 5)
    if ex == 'happy': b += P('M178 238Q210 250 242 238Q238 276 210 276Q182 276 178 238Z', '#5b1230', INK, 5) + P('M194 262Q210 252 226 262Q220 274 210 274Q200 274 194 262Z', '#ff7d8c')
    b += lines(['M138 232L58 220M138 242L62 250M282 232L362 220M282 242L358 250'], '#fff6e0', 3.5, .85)
    save(name, 420, 470, b)
stripes = ''.join(P(d, '#8b3f14') for d in ['M70 120Q110 130 128 160Q100 160 72 150Z', 'M350 120Q310 130 292 160Q320 160 348 150Z', 'M72 180Q100 186 116 204Q94 206 74 204Z', 'M348 180Q320 186 304 204Q326 206 346 204Z', 'M196 76L210 142L226 76Z', 'M160 80L176 124L186 80ZM238 80L246 124L262 80Z', 'M80 330Q120 336 146 356Q110 362 80 354Z', 'M340 330Q300 336 274 356Q310 362 340 354Z', 'M80 384Q116 388 132 402Q100 410 80 406ZM340 384Q304 388 288 402Q320 410 340 406Z', 'M100 292Q130 296 152 314Q120 318 96 310ZM320 292Q292 296 268 314Q300 318 324 310Z'])
random.seed(5)
def star(x, y, r, c='#fff6c8', op=1, rot=0):
    p = ' '.join(f'{x+math.cos(a*math.pi/5+rot-math.pi/2)*(r if a%2==0 else r*.45):.1f},{y+math.sin(a*math.pi/5+rot-math.pi/2)*(r if a%2==0 else r*.45):.1f}' for a in range(10)); return f'<polygon points="{p}" fill="{c}" opacity="{op}"/>'
sky = ''.join(star(random.randint(80, 340), random.randint(50, 440), random.choice([4, 6, 9, 13]), random.choice(['#fff6c8', '#ffd257', '#9ff0ff'])) for _ in range(46)) + E(150, 380, 70, 26, '#ff7ad0', op=.35, ex='filter="url(#b6)"') + E(270, 120, 60, 26, '#4ff0ff', op=.3, ex='filter="url(#b6)"')
for e in ('idle', 'blink', 'wow', 'happy', 'sly'): cat('cat-' + e, ex=e)
cat('cat-stripy', '#ffa23d', '#d9641f', '#fff0d2', '#b7f06a', 'idle', stripes)
cat('cat-stars', '#3a3f9e', '#1d1656', '#c9b8ff', '#7ff6ff', 'idle', sky)
save('cat-tail', 200, 260, blob('M150 246C60 250 20 190 40 120C48 82 30 70 44 40C58 14 96 26 92 62C90 88 74 104 82 138C90 180 130 176 168 186C196 204 184 244 150 246Z', '#8d7db0', '#5d4b86', 7, ins=P('M20 20H110V70Q70 60 20 74Z', '#f3dfc8')))
save('pupil', 60, 70, E(30, 35, 17, 27, INK) + E(23, 23, 7, 8, '#fff') + E(37, 48, 3.5, 4, '#fff', op=.7), 0, 0)
save('pupil-o', 60, 60, E(30, 30, 20, 20, INK) + E(22, 21, 7, 7, '#fff') + E(38, 39, 3.5, 3.5, '#fff', op=.7), 0, 0)

# ---------------------------------------------------------------- the owl librarian
def owl(name, c1='#c98d53', c2='#7c4a35', face='#ffe9c4', eye='#fff3cf', ex='idle', deco=''):
    b = E(200, 440, 100, 11, '#0c0614', op=.45, ex='filter="url(#b6)"')
    b += lines(['M160 424l-16 18M164 424v20M168 424l16 18M232 424l-16 18M236 424v20M240 424l16 18'], '#e08a2c', 11) 
    body = 'M200 74C250 66 300 40 324 44C330 60 312 84 316 112C338 160 352 250 330 330C312 400 262 430 200 430C138 430 88 400 70 330C48 250 62 160 84 112C88 84 70 60 76 44C100 40 150 66 200 74Z'
    sc = ''
    for r in range(6):
        for k in range(-3, 4): x = 200 + k * 34 + (17 if r % 2 else 0); y = 268 + r * 27; sc += P(f'M{x-17} {y}Q{x} {y+34} {x+17} {y}', '#ffe9c4' if (r + k) % 3 else '#f2c98a', '#7c4a35', 3)
    b += blob(body, c1, c2, 7, 20, -14, ins=P('M110 262Q200 230 290 262Q300 400 200 432Q100 400 110 262Z', '#f2c98a') + f'<g opacity=".95">{sc}</g>' + deco)
    b += blob('M74 220C36 260 30 350 72 392C104 380 122 320 112 250C104 224 88 214 74 220Z', c1, c2, 6, 10, -8, ins=lines(['M56 300Q76 318 100 306M52 330Q74 348 98 336M58 360Q74 372 90 364'], INK, 4, .6)) + blob('M326 220C364 260 370 350 328 392C296 380 278 320 288 250C296 224 312 214 326 220Z', c1, c2, 6, 14, -8, ins=lines(['M300 306Q324 318 346 300M302 336Q326 348 348 330M310 364Q326 372 342 360'], INK, 4, .6))
    b += P('M200 122C160 84 84 104 82 176C82 232 150 246 200 226C250 246 318 232 318 176C316 104 240 84 200 122Z', face, INK, 5) + lines(['M96 140l14 8M90 164l16 4M92 190l16-2M304 140l-14 8M310 164l-16 4M308 190l-16-2M120 118l10 12M280 118l-10 12'], '#c98d53', 4)
    for s, x in ((-1, 142), (1, 258)):
        if ex in ('idle', 'read'): b += E(x, 172, 38, 38, eye, INK, 5)
        if ex == 'read': b += P(f'M{x-41} 172Q{x-41} 130 {x} 130Q{x+41} 130 {x+41} 172Z', c1, INK, 5) + E(x, 188, 15, 13, INK) + E(x - 5, 184, 4, 4, '#fff')
        if ex == 'wow': b += E(x, 172, 40, 40, '#fff', INK, 5) + E(x, 172, 10, 10, INK) 
        if ex == 'blink': b += E(x, 172, 38, 38, c1, INK, 5) + lines([f'M{x-34} 180Q{x} 200 {x+34} 180'], INK, 6)
        if ex == 'happy': b += E(x, 172, 38, 38, eye, INK, 5) + lines([f'M{x-24} 184Q{x} 146 {x+24} 184'], INK, 8)
        b += E(x, 172, 47, 47, 'none', '#6b3d12', 13) + E(x, 172, 47, 47, 'none', '#f2b33d', 8) + P(f'M{x-32} 146Q{x-22} 132 {x-8} 130', 'none', '#fff', 6, .8)
    b += lines(['M188 162Q200 152 212 162'], '#6b3d12', 13) + lines(['M188 162Q200 152 212 162'], '#f2b33d', 8)
    b += P('M184 196Q200 184 216 196Q214 222 200 238Q186 222 184 196Z', '#ff9a2e', INK, 5) + (P('M188 226Q200 262 212 226Z', '#7a1f36', INK, 4) if ex in ('wow', 'happy') else '')
    b += lines(['M112 116L166 128M288 116L234 128'], INK, 9) if ex in ('idle', 'read') else lines(['M104 104L160 96M296 104L240 96'], INK, 9) if ex == 'wow' else ''
    b += P('M166 262L198 274L166 296ZM234 262L202 274L234 296Z', '#c2384e', INK, 5) + E(200, 276, 11, 11, '#e85a6e', INK, 4)
    save(name, 400, 450, b)
for e in ('idle', 'blink', 'wow', 'happy', 'read'): owl('owl-' + e, ex=e)
ostr = ''.join(P(f'M40 {y}Q200 {y+40} 360 {y}V{y+20}Q200 {y+60} 40 {y+20}Z', '#6b2bb0') for y in range(60, 430, 44))
owl('owl-stripy', '#ffd23f', '#e89a1c', '#fff2c8', '#e9ffd0', 'idle', ostr)
owl('owl-stars', '#3a3f9e', '#1d1656', '#c9b8ff', '#e6fbff', 'idle', T(sky, 'translate(-10 -10)'))

# ---------------------------------------------------------------- frog (an ingredient, and what they can turn into)
def frog(name, hat='', c1='#8edb4a', c2='#2f8f3f', ex='idle', w=360, h=300, ears=''):
    b = E(180, 282, 110, 10, '#0c0614', op=.4, ex='filter="url(#b6)"') + ears
    b += blob('M60 226C22 214 10 250 40 272C70 284 110 280 118 268Z', c1, c2, 6, 8, -6) + blob('M300 226C338 214 350 250 320 272C290 284 250 280 242 268Z', c1, c2, 6, 8, -6)
    b += blob('M96 92C76 40 136 14 158 62Q180 56 202 62C224 14 284 40 264 92C318 130 326 210 288 250C250 284 110 284 72 250C34 210 42 130 96 92Z', c1, c2, 7, 18, -14, ins=P('M96 196Q180 236 264 196Q270 270 180 284Q90 270 96 196Z', '#f4f3b0') + E(74, 170, 12, 9, '#2f8f3f', op=.6) + E(288, 150, 10, 8, '#2f8f3f', op=.6) + E(268, 172, 6, 5, '#2f8f3f', op=.6) + E(100, 146, 7, 6, '#2f8f3f', op=.6))
    for x in (124, 236):
        if ex == 'idle': b += E(x, 74, 27, 28, '#fff6d8', INK, 5) + E(x + 2, 76, 13, 16, INK) + E(x - 4, 68, 6, 6, '#fff')
        else: b += lines([f'M{x-24} 82Q{x} 50 {x+24} 82'], INK, 8)
    b += (P('M110 154Q180 214 250 154Q240 226 180 228Q120 226 110 154Z', '#7a1f36', INK, 6) + P('M150 206Q180 184 210 206Q196 226 180 226Q164 226 150 206Z', '#ff7d8c')) if ex == 'happy' else lines(['M92 158Q180 214 268 158'], INK, 7) + E(166, 142, 4, 4, INK) + E(194, 142, 4, 4, INK)
    b += E(92, 172, 16, 10, '#ff9c6b', op=.6) + E(268, 172, 16, 10, '#ff9c6b', op=.6) + blob('M112 262C96 274 104 290 130 288C152 288 158 272 146 260Z', c1, c2, 5, 6, -4) + blob('M248 262C264 274 256 290 230 288C208 288 202 272 214 260Z', c1, c2, 5, 6, -4)
    save(name, w, h, b + hat)
frog('i-frog'); frog('frog-happy', ex='happy')
frog('m-frogking', T(blob('M0 60L-8 8L28 34L50 -6L72 34L108 8L100 60Q50 74 0 60Z', '#ffe07a', '#e09a1c', 6, 8, -6) + E(50, 44, 8, 9, '#e8384f', INK, 3) + E(20, 46, 5, 6, '#4fd8ff', INK, 3) + E(80, 46, 5, 6, '#4fd8ff', INK, 3), 'translate(130 -2) scale(1 .85)'), ex='happy')
frog('cat-frog', ex='happy', c1='#a8e05a', ears=P('M58 120L48 20L130 60ZM302 120L312 20L230 60Z', '#7cc43e', INK, 7) + P('M70 92L66 46L104 64ZM290 92L294 46L256 64Z', '#e58a8f'), hat=lines(['M80 176L18 164M80 188L22 198M280 176L342 164M280 188L338 198'], '#fff6e0', 4))
frog('owl-frog', ex='happy', c1='#a8e05a', hat=E(124, 74, 36, 36, 'none', '#6b3d12', 12) + E(124, 74, 36, 36, 'none', '#f2b33d', 7) + E(236, 74, 36, 36, 'none', '#6b3d12', 12) + E(236, 74, 36, 36, 'none', '#f2b33d', 7) + lines(['M160 70Q180 58 200 70'], '#f2b33d', 8))

# ---------------------------------------------------------------- the other ingredients
def sh(cx, cy, r): return E(cx, cy, r, r * .1, '#0c0614', op=.4, ex='filter="url(#b6)"')
fe = ''.join(lines([f'M{70+t*18} {286-t*27}Q{36+t*18+10} {262-t*28} {30+t*20} {270-t*28-20}'], '#1d6f86', 4, .8) + lines([f'M{70+t*18} {286-t*27}Q{108+t*18} {288-t*26} {124+t*13} {262-t*25}'], '#1d6f86', 4, .8) for t in range(1, 8))
save('i-feather', 300, 340, blob('M66 290C30 230 60 110 150 60C190 36 236 20 262 24C272 60 262 116 236 160L206 166L218 188C190 232 130 270 66 290Z', '#8ff0e6', '#2f8fb5', 7, 18, -8, ins=fe + E(214, 74, 34, 38, '#ffd257') + E(216, 74, 20, 24, '#c2384e') + E(218, 74, 9, 11, INK)) + lines(['M30 332Q110 190 236 50'], INK, 9) + lines(['M30 332Q110 190 236 50'], '#fff3d6', 4))
b = sh(150, 322, 90) + lines(['M150 318Q138 240 150 180'], INK, 20) + lines(['M150 318Q138 240 150 180'], '#5fae3e', 12) + blob('M146 280C104 296 60 270 48 232C96 222 138 240 146 280Z', '#8edb4a', '#2f8f3f', 6, 8, -6, ins=lines(['M60 238Q110 250 142 278'], INK, 3)) + blob('M150 264C190 276 236 246 246 208C200 202 158 226 150 264Z', '#8edb4a', '#2f8f3f', 6, 8, -6)
for a in range(0, 360, 45): b += T(blob('M0 -40C-34 -60 -36 -112 0 -122C36 -112 34 -60 0 -40Z', '#ff8fc0' if a % 90 else '#ff5d9a', '#b72a7c', 6, 8, -6), f'translate(150 122) rotate({a+10})')
b += E(150, 122, 60, 60, '#fffaf0', INK, 7) + P('M100 150Q150 196 200 150Q190 180 150 181Q110 180 100 150Z', '#d9c0e0', op=.8) + E(152, 122, 34, 34, '#35b9a6', INK, 5) + ''.join(lines([f'M{152+math.cos(a)*18:.0f} {122+math.sin(a)*18:.0f}L{152+math.cos(a)*30:.0f} {122+math.sin(a)*30:.0f}'], '#0d6b62', 3) for a in [k * .5 for k in range(13)]) + E(152, 122, 17, 17, INK) + E(140, 108, 9, 9, '#fff') + lines(['M96 108l14 6M100 138l12-2M204 104l-12 6M196 148l-12-6'], '#e0606c', 3)
save('i-eyeflower', 300, 340, b)
b = sh(160, 288, 96) + blob('M76 130C40 170 26 250 66 276C110 294 214 294 254 276C292 250 280 170 244 130Z', '#b878e8', '#5a2a96', 7, 18, -12, ins=star(120, 220, 26, '#ffe07a') + star(200, 236, 16, '#ffe07a') + star(176, 180, 11, '#ffe07a') + star(84, 190, 9, '#ffe07a')) + E(160, 126, 86, 26, '#2a1048', INK, 6) + E(160, 118, 72, 22, '#ffe88a')
for i, (x, y, r) in enumerate([(120, 96, 24), (170, 70, 34), (212, 100, 22), (150, 40, 15), (222, 54, 14), (92, 62, 12)]): b += star(x, y, r + 6, INK, rot=i * .3) + star(x, y, r, '#fff0a0' if i % 2 else '#ffd257', rot=i * .3)
b += lines(['M78 134Q160 172 242 134'], '#ffd257', 9) + lines(['M78 134Q160 172 242 134'], INK, 2) + P('M96 146q-26 10 -30 34M100 150q-8 20 0 36', 'none', '#ffd257', 7)
save('i-star', 320, 304, b)
def slime(name, ex):
    b = sh(170, 270, 130) + blob('M34 262C20 230 60 226 70 190C82 120 116 62 176 64C240 64 262 130 270 184C276 222 326 226 312 260C300 284 254 266 232 276C200 288 180 268 150 278C110 290 50 284 34 262Z', '#d4ff66', '#3fae3a', 7, 20, -16, rim='#fbffd0', ins=E(120, 220, 14, 14, '#f4ffc0', op=.7) + E(232, 206, 10, 10, '#f4ffc0', op=.7) + E(206, 244, 7, 7, '#f4ffc0', op=.7) + P('M116 118C126 92 150 80 168 82', 'none', '#fff', 14, .85) + E(106, 146, 8, 8, '#fff', op=.85))
    if ex == 'idle': b += E(146, 158, 22, 25, '#fff', INK, 5) + E(150, 162, 11, 13, INK) + E(212, 150, 28, 31, '#fff', INK, 5) + E(214, 154, 14, 16, INK) + E(208, 146, 5, 5, '#fff') + E(146, 156, 4, 4, '#fff') + P('M150 206Q184 232 222 200Q216 238 186 240Q156 240 150 206Z', '#1f5a2a', INK, 5) + P('M170 210l8 14l10-10Z', '#fff')
    save(name, 344, 294, b)
slime('i-slime', 'idle')
b = sh(160, 304, 80) + blob('M122 170C124 220 100 270 108 296C130 312 200 312 218 296C222 264 196 220 200 170Z', '#fff0d2', '#cf9f86', 7, 14, -8) + blob('M24 176C20 80 90 28 164 28C244 28 308 90 300 176C290 206 226 188 164 188C104 188 34 208 24 176Z', '#ff6a4d', '#a81f3c', 8, 22, -16, ins=E(96, 104, 26, 22, '#fff3dc') + E(176, 72, 32, 24, '#fff3dc') + E(244, 128, 24, 26, '#fff3dc') + E(150, 146, 17, 13, '#fff3dc') + E(52, 158, 14, 14, '#fff3dc')) + E(140, 224, 7, 10, INK) + E(184, 224, 7, 10, INK) + lines(['M146 248Q162 262 178 248'], INK, 5) + E(126, 240, 9, 6, '#ff8f8f', op=.7) + E(198, 240, 9, 6, '#ff8f8f', op=.7)
save('i-shroom', 324, 320, b)
b = P('M208 66Q210 28 250 20', 'none', INK, 20) + P('M208 66Q210 28 250 20', 'none', '#5fae3e', 11) + blob('M150 90C168 56 252 52 262 96C270 180 204 288 42 306C30 306 28 294 40 288C110 254 130 170 150 90Z', '#ff6b3d', '#b5162e', 7, 20, -8, ins=P('M176 104Q170 190 96 262', 'none', '#ffd0a0', 13, .8)) + blob('M140 98C150 62 180 56 206 62C240 58 268 70 270 104C250 92 240 112 224 98C208 116 190 88 174 104C164 90 150 106 140 98Z', '#8edb4a', '#2f8f3f', 6, 8, -4) + E(206, 142, 8, 10, INK) + E(236, 150, 8, 10, INK) + lines(['M190 126l22 4M250 134l-16 4M200 172Q216 160 230 178'], INK, 6)
save('i-chili', 300, 320, b)
b = sh(150, 300, 86) + blob('M66 292L40 190L92 60L132 24L176 70L190 170L176 296Z', '#e9fbff', '#5b8fd6', 7, 18, -6, rim='#fff') + P('M92 60L132 24L118 120L84 180L66 292M118 120L176 70M118 120L132 296', 'none', INK, 3.5, .7) + P('M92 60L118 120L84 180L40 190Z', '#fff', op=.55) + blob('M176 296L186 190L228 130L262 196L246 294Z', '#bfe9ff', '#4a68c0', 6, 12, -6, rim='#fff') + P('M228 130L220 210L246 294M220 210L186 190', 'none', INK, 3, .7) + star(120, 210, 14, '#fff') + star(216, 238, 9, '#fff') + star(150, 96, 9, '#fff')
save('i-ice', 300, 316, b)

# ---------------------------------------------------------------- fraction bottles: the body path is what holds the potion
BOT = {  # 24ths: (colour, dark, body path, neck x y w, height)
 12: ('#ff5a84', '#a81550', 'M110 96C40 120 18 190 40 244C62 296 218 296 240 244C262 190 240 120 170 96Z', (140, 96, 54), 'cork'),
 8: ('#35d696', '#0b7a56', 'M112 92L30 256Q20 290 60 290H220Q260 290 250 256L168 92Z', (140, 92, 50), 'cork'),
 6: ('#5a86ff', '#2438a8', 'M96 96C60 100 42 120 42 150V262Q42 290 72 290H208Q238 290 238 262V150C238 120 220 100 184 96Z', (140, 96, 70), 'glass'),
 4: ('#ff9a3a', '#b84a10', 'M120 90C116 150 40 180 44 236C50 296 230 296 236 236C240 180 164 150 160 90Z', (140, 90, 36), 'glass'),
 3: ('#b07aff', '#5a23b0', 'M96 80L90 262Q92 292 140 292Q188 292 190 262L184 80Z', (140, 80, 82), 'cork'),
 2: ('#2fd8ea', '#0c7288', 'M140 280C84 236 34 200 44 146C54 104 112 98 140 132C168 98 226 104 236 146C246 200 196 236 140 280Z', (140, 122, 32), 'glass'),
 16: ('#4fcf5f', '#156a34', 'M116 86C84 98 78 136 100 152C30 168 16 250 60 290H220C264 250 250 168 180 152C202 136 196 98 164 86Z', (140, 86, 46), 'cork'),
 18: ('#6a7dff', '#2a2c9c', 'M106 92C24 100 8 170 20 236C28 288 60 292 140 292C220 292 252 288 260 236C272 170 256 100 174 92Z', (140, 92, 64), 'cork'),
 9: ('#e08cff', '#8a2ab0', 'M112 90C126 130 60 130 30 156C52 190 40 230 50 286C90 268 110 296 140 292C170 296 190 268 230 286C240 230 228 190 250 156C220 130 154 130 168 90Z', (140, 90, 50), 'glass'),
}
def bottle(name, c, dk, body, neck, stop, label=''):
    x, y, w = neck; cl = uid()
    b = E(140, 296, 96, 9, '#0c0614', op=.45, ex='filter="url(#b6)"')
    if stop == 'cork': b += blob(f'M{x-w*.42} {y-34}L{x-w*.5} {y-66}Q{x} {y-78} {x+w*.5} {y-66}L{x+w*.42} {y-34}Z', '#e6b477', '#8a5228', 5, 8, -4, ins=E(x - 6, y - 56, 4, 3, '#8a5228') + E(x + 10, y - 48, 3, 3, '#8a5228'))
    else: b += blob(ell(x, y - 58, w * .48, 22), c, dk, 5, 7, -5, rim='#fff') + P(f'M{x-w*.3} {y-34}H{x+w*.3}V{y-42}H{x-w*.3}Z', '#e8f6ff', INK, 4)
    b += P(f'M{x-w/2} {y+8}V{y-22}M{x+w/2} {y+8}V{y-22}', 'none', INK, 6) + P(f'M{x-w/2} {y+6}V{y-24}H{x+w/2}V{y+6}Z', '#cfe8ff', op=.35) + P(rr(x - w / 2 - 8, y - 34, w + 16, 15, 7), '#dff2ff', INK, 5)
    df, f = lg(c, dk, .2, 0, .8, 1); df2, f2 = rg('#fff', c, .3, .55, .55)
    b += f'<defs>{df}{df2}<clipPath id="{cl}"><path d="{body}"/></clipPath></defs>' + P(body, '#d7ecff', op=.45) + f'<g clip-path="url(#{cl})">' + P(f'M0 {y+22}Q70 {y+8} 140 {y+22}T280 {y+22}V300H0Z', f) + P(f'M0 {y+22}Q70 {y+8} 140 {y+22}T280 {y+22}V300H0Z', f2, op=.42) + P(f'M0 {y+22}Q70 {y+8} 140 {y+22}T280 {y+22}', 'none', '#fff', 5, .7)
    rnd = random.Random(name)
    for _ in range(7): b += E(rnd.randint(60, 220), rnd.randint(170, 276), rnd.choice([4, 6, 9]), None, '#fff', op=.38)
    b += P(body, 'none', dk, 30, .5, 'transform="translate(10 6)"') + P(body, 'url(#hat)', op=.16) + '</g>'
    b += P(body, 'none', INK, 7) + f'<g clip-path="url(#{cl})">' + P(body, 'none', '#fff', 7, .55, 'transform="translate(12 9)"') + '</g>'
    b += label; save(name, 280, 306, b)
for k, v in BOT.items(): bottle(f'b{k}', *v)

# finished brews: one funny flask, eight tempers
def lab(s): return P('M92 190Q140 178 188 190L192 250Q140 264 88 250Z', '#ffefc8', INK, 5) + s
RB = 'M112 92C44 112 24 168 36 222C50 292 230 292 244 222C256 168 236 112 168 92Z'
BREW = {'grow': ('#ff7a5c', '#a81f3c', P('M108 226C106 196 174 196 172 226Z', '#e8384f', INK, 4) + P('M130 226V244H150V226Z', '#fff', INK, 4)),
 'tiny': ('#c6f25a', '#3f8a2a', E(140, 236, 5, 4, INK) + E(147, 235, 5, 4, INK) + E(133, 235, 5, 4, INK) + lines(['M140 236l-7 9M140 236l7 9M134 235l-9 7M147 235l8 8M150 230l6-6'], INK, 2.5)),
 'float': ('#7fe8e0', '#1f7fa0', P('M112 246C112 214 140 196 172 194C172 226 150 244 112 246Z', '#43c6d8', INK, 4) + lines(['M106 252L160 204'], INK, 3)),
 'stripy': ('#ffb23d', '#b85410', ''.join(P(f'M{x} 196L{x+12} 194L{x+4} 250L{x-8} 250Z', INK) for x in (106, 130, 154, 176))),
 'stars': ('#5a5fe0', '#1d1656', star(140, 220, 26, INK) + star(140, 220, 19, '#ffd257')),
 'frog': ('#7fd84a', '#1f7a36', E(124, 208, 10, 10, '#7fd84a', INK, 4) + E(156, 208, 10, 10, '#7fd84a', INK, 4) + E(140, 226, 28, 18, '#7fd84a', INK, 4) + lines(['M122 228Q140 242 158 228'], INK, 3.5)),
 'ghost': ('#e6e6ff', '#8a86c8', P('M116 250V218Q118 194 140 194Q162 194 164 218V250L152 242L140 250L128 242Z', '#fff', INK, 4) + E(132, 218, 4, 6, INK) + E(149, 218, 4, 6, INK)),
 'fire': ('#ff8a2b', '#c0261e', P('M140 192C168 214 170 250 140 250C112 250 112 222 126 212C128 220 134 220 134 214C132 206 134 198 140 192Z', '#ff5a2b', INK, 4) + P('M140 224C152 236 150 248 140 248C130 248 128 236 140 224Z', '#ffd257'))}
for k, (c, dk, s) in BREW.items(): bottle('p-' + k, c, dk, RB, (140, 92, 56), 'glass', lab(s))

# ---------------------------------------------------------------- the cauldron with opinions
b = E(260, 418, 190, 14, '#000', op=.5, ex='filter="url(#b6)"')
b += blob('M118 350L92 414Q104 428 130 414L160 368Z', '#5a5670', '#2a2440', 6, 6, -4) + blob('M402 350L428 414Q416 428 390 414L360 368Z', '#4a4562', '#2a2440', 6, 10, -4)
b += P('M46 130Q-6 150 22 210Q36 228 52 214', 'none', INK, 24) + P('M46 130Q-6 150 22 210Q36 228 52 214', 'none', '#7a7494', 13) + P('M474 130Q526 150 498 210Q484 228 468 214', 'none', INK, 24) + P('M474 130Q526 150 498 210Q484 228 468 214', 'none', '#5a5478', 13)
b += blob('M58 92C20 160 24 270 92 340C150 400 370 400 428 340C496 270 500 160 462 92Q260 190 58 92Z', '#77718f', '#322b4a', 8, 34, -22, rimw=11, rim='#ff9a3a', ins=P('M70 300C120 390 400 390 450 300C440 420 80 420 70 300Z', '#ff8a2b', op=.35, ex='filter="url(#b6)"') + ''.join(E(x, y, 9, 9, '#8f89a8', INK, 3) for x, y in [(66, 180), (62, 232), (82, 284), (452, 180), (458, 232), (438, 284)]))
i, o = ell(260, 84, 186, 46), ell(260, 84, 222, 66)
df, f = lg('#a49dbd', '#453d60', 0, 0, 1, .6)
b += f'<defs>{df}</defs>' + f'<path d="{o}{i}" fill="{f}" fill-rule="evenodd" stroke="{INK}" stroke-width="7"/>' + P('M50 74Q90 24 230 20', 'none', '#ffcf80', 6, .8) + P('M56 110Q150 156 300 146', 'none', '#ffb04a', 5, .6)
save('cauldron', 520, 432, b)
save('cauldron-in', 520, 432, f'<defs>{rg("#0c0614","#3a2f55",.5,.7,.6)[0]}</defs>' + E(260, 84, 200, 54, '#160c22') + P('M66 84Q80 36 260 36Q440 36 454 84Q440 60 260 58Q80 60 66 84Z', '#4b4368'))
def face(name, s): save('f-' + name, 300, 190, s)
def ceye(x, r=30, lid=''): return E(x, 66, r + 5, r + 7, INK) + E(x, 66, r, r + 2, '#ffe88a') + lid
face('calm', ceye(80) + ceye(220) + lines(['M36 22L112 36M264 22L188 36'], INK, 14) + P('M90 128Q150 158 214 124Q206 164 150 166Q104 164 90 128Z', '#1a0a24', INK, 5) + P('M112 136l12 16l14-10Z', '#ffe9c4') + P('M170 142l12 12l12-18Z', '#ffe9c4'))
face('yum', lines(['M44 74Q80 26 116 74M184 74Q220 26 256 74'], INK, 13) + lines(['M44 74Q80 26 116 74M184 74Q220 26 256 74'], '#ffe88a', 5) + P('M70 104Q150 128 230 104Q222 178 150 182Q80 178 70 104Z', '#1a0a24', INK, 5) + P('M120 162Q150 132 190 158Q176 180 150 180Q130 178 120 162Z', '#ff5d7a') + P('M92 112l14 18l14-13Z', '#ffe9c4') + P('M184 116l12 14l14-18Z', '#ffe9c4'))
face('wow', ceye(80, 36) + ceye(220, 36) + E(82, 68, 12, 14, INK) + E(222, 68, 12, 14, INK) + E(150, 146, 28, 32, '#1a0a24', INK, 5) + lines(['M44 12Q80 -4 112 10M188 10Q220 -4 256 12'], INK, 12))
face('yuck', ceye(80) + ceye(220) + E(94, 74, 12, 13, INK) + E(206, 74, 12, 13, INK) + P('M42 66V26L118 50V68Q80 40 42 66ZM258 66V26L182 50V68Q220 40 258 66Z', '#5d5676', INK, 6) + P('M86 148Q108 120 130 144T174 142T216 146', 'none', INK, 13) + P('M138 146Q140 184 158 186Q176 184 172 146Z', '#9be04a', INK, 5))
face('sleep', lines(['M44 66Q80 94 116 66M184 66Q220 94 256 66'], INK, 13) + lines(['M44 66Q80 94 116 66M184 66Q220 94 256 66'], '#ffd98a', 4) + E(160, 142, 16, 14, '#1a0a24', INK, 5) + E(196, 128, 22, 22, '#cfe8ff', '#fff', 3, .5))
def flame(name, k):
    j = [0, 14, -12][k]; w = [0, 10, -8][k]
    b = P(f'M70 236C10 200 20 130 58 {104+w}C54 140 78 146 84 128C70 {80+w} 110 40 {150+j} 8C{146+j} 60 188 70 196 {112-w}C206 {96+w} 210 88 206 70C250 110 262 196 210 236Z', '#ff6a1f', INK, 6) + P(f'M92 236C58 200 74 160 98 {140+w}C100 166 122 160 124 142C118 110 140 90 {152+j} 66C156 110 184 120 186 {150-w}C204 170 208 214 186 236Z', '#ffb02e') + P(f'M118 236C100 210 112 190 128 178C134 190 146 176 {148+j*.5} 150C168 180 178 210 162 236Z', '#fff0a0')
    save(name, 280, 244, b)
for k in range(3): flame(f'fire{k}', k)
for k in range(2): save(f'wick{k}', 90, 130, E(45, 70, 40, 56, '#ffb84d', op=.35, ex='filter="url(#b6)"') + P(['M45 10C66 46 74 70 66 94C58 114 32 114 24 94C16 70 34 52 45 10Z', 'M52 8C62 48 76 74 66 96C56 114 32 114 24 94C18 72 42 54 52 8Z'][k], '#ffa22e', INK, 4) + P('M46 48C58 70 60 86 54 98C48 106 40 106 36 98C30 86 40 70 46 48Z', '#fff3b0'), 2)

# ---------------------------------------------------------------- the big glass vessel, its stand, the wall, shelves, window, hearth
VX, VY, VW, VH = 40, 50, 340, 520   # inside of the vessel in vessel.svg
inner = f'M{VX} {VY}V{VY+VH-34}Q{VX} {VY+VH} {VX+34} {VY+VH}H{VX+VW-34}Q{VX+VW} {VY+VH} {VX+VW} {VY+VH-34}V{VY}'
b = P(inner, '#cfe8ff', op=.08) + P(inner, 'none', INK, 20) + P(inner, 'none', '#d9f1ff', 10, .95) + P(f'M{VX+26} {VY+40}V{VY+VH-70}', 'none', '#fff', 13, .5) + P(f'M{VX+50} {VY+44}V{VY+210}', 'none', '#fff', 6, .4) + P(f'M{VX+VW-20} {VY+130}V{VY+VH-46}Q{VX+VW-22} {VY+VH-22} {VX+VW-50} {VY+VH-18}', 'none', '#ffcf80', 8, .55)
b += P(rr(10, 24, 400, 34, 17), '#c4e4f8', INK, 7) + P('M30 36H250', 'none', '#fff', 7, .9) + P('M300 38H384', 'none', '#ffcf80', 6, .8)
save('vessel', 420, 590, b, 3, .06)
b = P('M60 40L22 176M400 40L438 176M230 46V120', 'none', INK, 26) + P('M60 40L22 176M400 40L438 176', 'none', '#6b6486', 14) + blob(rr(16, 10, 428, 36, 14), '#8f89a8', '#3d3558', 7, 10, -6) + P('M10 176q12 -10 24 0M426 176q12 -10 24 0', 'none', INK, 14)
save('stand', 460, 190, b)
def candle(name, w, h, c='#fff0d0', ex='smile'):
    W = w + 70; b = E(W / 2, h + 34, w * .75, 9, '#0c0614', op=.45, ex='filter="url(#b6)"') + blob(ell(W / 2, h + 22, w * .72, 13), '#e0a63c', '#7a4a16', 5, 8, -4)
    b += blob(f'M35 40Q34 24 50 26Q{W/2} 18 {W-48} 28Q{W-34} 26 {W-35} 42L{W-33} {h+20}Q{W/2} {h+30} 33 {h+20}Z', c, '#d99a6a', 6, 12, -8) + P(f'M35 42Q36 84 46 86Q56 84 54 58Q62 50 68 58Q70 74 77 72Q86 70 82 50Q{W/2} 42 {W-48} 28L46 26Q34 26 35 42Z', '#fffaf0', INK, 4) + lines([f'M{W/2} 30V12'], INK, 6)
    y = 40 + h * .42; x = W / 2 + 2; b += E(x - 14, y, 5, 8, INK) + E(x + 14, y, 5, 8, INK) + E(x - 24, y + 14, 7, 5, '#ff8f6b', op=.7) + E(x + 24, y + 14, 7, 5, '#ff8f6b', op=.7) + (lines([f'M{x-9} {y+14}Q{x} {y+24} {x+9} {y+14}'], INK, 4) if ex == 'smile' else E(x, y + 18, 6, 8, '#7a1f36', INK, 3))
    save(name, W, h + 46, b)
candle('candle-a', 80, 170); candle('candle-b', 64, 110, '#ffd9e6', 'o'); candle('candle-c', 100, 80, '#dff0c0')
random.seed(11)
b = ''.join(blob(rr(20 + k * 0, 20, 960, 44, 8), '#b5773e', '#6b3b24', 8, 6, -8, ins=lines([f'M{random.randint(20,300)} {y}Q500 {y+random.randint(-6,6)} {random.randint(600,980)} {y}' for y in (30, 38, 47, 56)], '#6b3b24', 3, .7) + E(640, 42, 16, 8, '#6b3b24', op=.8)) for k in range(1))
b += blob('M120 64V120Q160 116 190 64Z', '#8a5630', '#4a2820', 7, 6, -4) + blob('M880 64V120Q840 116 810 64Z', '#8a5630', '#4a2820', 7, 6, -4) + P('M30 26H960', 'none', '#ffcf80', 4, .7)
save('shelf', 1000, 130, b)
# counter
b = blob('M-20 24Q400 14 800 24T1620 24V320H-20Z', '#a4683a', '#5a3022', 8, 0, -10, hatch=0, shade=0, rim=AM, rimw=6, ins=''.join(P(f'M-20 {y}Q{300+random.randint(-80,80)} {y+random.randint(-12,12)} 800 {y+random.randint(-6,6)}T1620 {y}', 'none', '#4a2418', random.choice([3, 4, 6]), .55) for y in range(52, 320, 19)) + E(420, 150, 46, 15, '#4a2418', op=.6) + E(420, 150, 26, 8, '#2a1210', op=.6) + E(1240, 100, 40, 12, '#4a2418', op=.6) + P('M-20 118Q800 104 1620 118', 'none', INK, 6, .8) + P('M-20 126Q800 112 1620 126', 'none', '#d99a5a', 3, .6) + E(980, 70, 60, 14, '#7a2a6a', op=.45) + E(1010, 82, 16, 5, '#7a2a6a', op=.45) + E(240, 84, 40, 9, '#3f8a2a', op=.4))
save('counter', 1600, 320, b)
# wall
random.seed(3); b = '<defs>' + rg('#a8624a', '#2c1838', .16, .72, .95, '#5d3654')[0] + '</defs>'; gid = f'url(#i{n})'
b += P('M0 0H1600V1000H0Z', gid)
for r in range(11):
    x = -random.randint(0, 120)
    while x < 1600:
        w = random.randint(110, 230); y = r * 92; j = lambda: random.randint(-7, 7)
        if random.random() < .62: b += P(f'M{x+10+j()} {y+10+j()}Q{x+w/2} {y+4+j()} {x+w-8+j()} {y+10+j()}Q{x+w+j()} {y+46} {x+w-10+j()} {y+82+j()}Q{x+w/2} {y+88+j()} {x+12+j()} {y+82+j()}Q{x+2+j()} {y+46} {x+10} {y+10}Z', random.choice(['#ffb27a', '#c78fd0', '#1b0c2a', '#8a5a8a']), INK, 4, random.choice([.12, .17, .24])) + P(f'M{x+20} {y+80}L{x+50} {y+60}M{x+34} {y+82}L{x+64} {y+62}M{x+48} {y+82}L{x+74} {y+66}', 'none', INK, 3, .3)
        x += w
b += E(250, 760, 520, 420, '#ff9a3a', op=.22, ex='filter="url(#b20)"')
b += P('M0 0H1600V46Q800 60 0 44Z', '#3a2030', INK, 8) + P('M0 14Q800 26 1600 12M0 30Q800 42 1600 28', 'none', '#1b0c1a', 4, .8) + ''.join(P(f'M{x} 0V60L{x+70} 62V0Z', '#4f2c34', INK, 7) + P(f'M{x+16} 4V56M{x+38} 0V60M{x+54} 4V50', 'none', INK, 3, .5) for x in (60, 760, 1420))
save('bg-room', 1600, 1000, b, 6, .12)
# window
wd = 'M30 470V170Q34 30 180 24Q326 30 330 170V470Z'
c = uid(); df, f = lg('#1b2a6b', '#5a5fb8'); df2, f2 = rg('#fffbe0', '#ffd98a', .4, .4, .7)
b = blob('M4 486V166Q8 4 180 0Q352 4 356 166V486Z', '#8f6a72', '#4a2e44', 8, 14, -10) + f'<defs>{df}{df2}<clipPath id="{c}"><path d="{wd}"/></clipPath></defs><g clip-path="url(#{c})">' + P(wd, f)
b += ''.join(star(random.randint(40, 320), random.randint(50, 300), random.choice([3, 4, 6]), '#fff6c8') for _ in range(20)) + P('M0 330Q90 300 180 330T380 320V480H0Z', '#8f97d8', op=.5) + P('M30 470V400L60 372L90 400V420L110 420V350L134 306L158 350V430H186V390L214 360L244 392V420H262V340L268 300L274 340V372L302 350L334 380V470Z', '#241a4e', INK, 4) + ''.join(P(f'M{x} {y}h12v16h-12Z', '#ffc94d') for x, y in [(124, 366), (142, 366), (124, 394), (206, 400), (54, 414), (294, 398), (222, 420)]) + '</g>'
b += P(wd, 'none', INK, 9) + P('M180 24V470M32 200H328M32 336H328', 'none', INK, 17) + P('M180 24V470M32 200H328M32 336H328', 'none', '#9a6a4a', 8) + blob(rr(0, 466, 360, 34, 8), '#a87a6a', '#5a3848', 7, 6, -6)
save('window', 360, 510, b)
save('moon', 150, 150, E(75, 75, 72, 72, '#ffe9a0', op=.35, ex='filter="url(#b6)"') + E(75, 75, 52, 52, '#fff3c0', INK, 4) + E(58, 60, 9, 8, '#e8cf8a') + E(96, 90, 12, 10, '#e8cf8a') + E(90, 52, 6, 5, '#e8cf8a') + lines(['M52 78q8 8 16 0M84 76q7 8 14 0M66 98q10 9 20 -1'], INK, 4), 2)
# hearth
random.seed(8); b = ''; df, f = rg('#ff9a3a', '#1a0a1c', .5, .8, .6, '#6b2420'); arch = 'M110 700V330Q120 150 350 140Q580 150 590 330V700Z'
b += blob('M20 700V300Q30 60 350 50Q670 60 680 300V700Z', '#8a6478', '#4a3050', 8, 16, -10, rimop=0) + f'<defs>{df}</defs>' + P(arch, f, INK, 9)
for k in range(13):
    a0, a1 = math.pi + k * math.pi / 13 + .02, math.pi + (k + 1) * math.pi / 13 - .02
    q = lambda a, rx, ry: f'{350+math.cos(a)*rx:.0f} {330+math.sin(a)*ry:.0f}'
    b += blob(f'M{q(a0,246,196)}L{q(a0,330,282)}Q{q((a0+a1)/2,338,290)} {q(a1,330,282)}L{q(a1,246,196)}Q{q((a0+a1)/2,250,200)} {q(a0,246,196)}Z', ['#b58a90', '#9a7488', '#c49a92'][k % 3], '#5d4060', 6, 8, -6, rimop=.35)
for s in (20, 594):
    for k in range(4): b += blob(rr(s + random.randint(0, 5), 334 + k * 92, 84, 86, 12), ['#a88090', '#c49a92', '#8f6c84', '#b58a90'][k], '#5d4060', 6, 8, -8, rimop=.35)
b += blob(rr(0, 26, 700, 40, 8), '#a4683a', '#5a3022', 8, 6, -8)
save('hearth', 700, 700, b)

# ---------------------------------------------------------------- things on the shelves that react
def jar(name, ins, lid='#c2384e', liq='#7fd8c0', w=200, h=250):
    body = f'M34 74Q18 88 18 112V{h-40}Q18 {h-16} 44 {h-16}H{w-44}Q{w-18} {h-16} {w-18} {h-40}V112Q{w-18} 88 {w-34} 74Z'; c = uid(); df, f = lg(liq, '#2a4a5a', .2, 0, .8, 1)
    save(name, w, h, E(w / 2, h - 10, w * .42, 8, '#0c0614', op=.45, ex='filter="url(#b6)"') + f'<defs>{df}<clipPath id="{c}"><path d="{body}"/></clipPath></defs><g clip-path="url(#{c})">' + P(body, '#d7ecff', op=.35) + P(f'M0 104Q50 94 100 104T{w} 104V{h}H0Z', f, op=.85) + ins + P(f'M{w-34} 90V{h-30}', 'none', INK, 22, .22) + '</g>' + P(body, 'none', INK, 7) + P(f'M40 100V{h-60}', 'none', '#fff', 9, .6) + blob(rr(26, 34, w - 52, 42, 10), lid, '#5a1430', 6, 8, -6, ins=lines([f'M{x} 40V72' for x in range(44, w - 30, 14)], INK, 2.5, .5)) + (blob(ell(w / 2, 26, 15, 13), lid, '#5a1430', 5, 4, -3)))
def eb(x, y, r, c): return E(x, y, r, r, '#fffaf0', INK, 5) + E(x + 3, y + 2, r * .55, r * .55, c, INK, 3) + E(x + 4, y + 3, r * .26, None, INK) + E(x - 3, y - 6, r * .15, None, '#fff')
jar('jar-eyes', eb(70, 196, 28, '#35b9a6') + eb(128, 188, 32, '#e08a2c') + eb(96, 140, 26, '#5a86ff') + eb(150, 132, 19, '#c2384e'), '#8a5ad0', '#b8e0a0')
jar('jar-glow', E(100, 160, 80, 70, '#fff3a0', op=.5, ex='filter="url(#b6)"') + ''.join(E(x, y, 13, 9, '#fff6b0', INK, 4) + P(f'M{x-2} {y-8}q-14 -16 -18 -2ZM{x+2} {y-8}q14 -16 18 -2Z', '#dff6ff', INK, 3) + E(x + 14, y, 6, 6, INK) for x, y in [(66, 140), (128, 128), (104, 180), (60, 208), (146, 206)]), '#e0a63c', '#4a5a3a')
jar('jar-tent', P('M50 236C40 180 90 190 76 150C66 120 104 108 116 130C128 156 104 160 112 190C118 214 150 200 146 170C146 156 162 156 164 172C168 220 130 246 50 236Z', '#e0609a', INK, 6) + ''.join(E(x, y, 6, 5, '#ffc4dc', INK, 2) for x, y in [(86, 136), (98, 156), (92, 178), (98, 200), (120, 216), (144, 208)]), '#35a08a', '#8ad0e8')
jar('jar-snail', P('M36 222Q60 206 86 212L150 210Q168 206 164 180Q160 168 152 176L156 150M164 178L176 152', 'none', INK, 17) + P('M36 222Q60 206 86 212L150 210Q168 206 164 180', 'none', '#f2c98a', 11) + P('M156 178V152M166 178L176 154', 'none', '#f2c98a', 5) + E(156, 148, 7, 7, '#fff', INK, 3) + E(178, 150, 7, 7, '#fff', INK, 3) + E(157, 148, 3, 3, INK) + E(179, 150, 3, 3, INK) + E(100, 176, 40, 38, '#c2384e', INK, 6) + P('M100 176q10 -10 16 4q0 18 -20 16q-22 -4 -18 -28q8 -22 34 -14', 'none', '#ffd9a0', 6) + P('M26 226Q60 200 60 232M160 236q0 -30 20 -34', 'none', '#5fae3e', 8), '#4a68c0', '#e8d8a0')
def book(x, y, w, h, c, d): return blob(rr(x, y, w, h, 9), c, d, 6, 8, -6, ins=P(f'M{x+20} {y}V{y+h}M{x+w-26} {y}V{y+h}', 'none', '#ffd98a', 7, .8)) + P(f'M{x+w-10} {y+9}V{y+h-9}', 'none', '#fff0d0', 5)
save('books', 300, 210, E(150, 200, 130, 9, '#0c0614', op=.45, ex='filter="url(#b6)"') + book(16, 152, 268, 48, '#8a3a5a', '#4a1a3a') + book(38, 108, 226, 46, '#2f7f7a', '#174448') + book(24, 62, 240, 48, '#c98a2c', '#7a4a16') + T(book(60, 20, 180, 42, '#5a5fc0', '#2a2470'), 'rotate(-4 150 40)'))
def fly(name, up):
    a = -40 if up else 36; b = ''
    for s in (-1, 1): b += T(blob(f'M0 0Q50 -20 {126} {a}L{132} {a+92}Q60 {70} 0 96Z', '#c2384e', '#6a1430', 6, 8, -6) + P(f'M0 -2Q50 -24 116 {a-4}L120 {a+78}Q56 58 0 84Z', '#fff3d6', INK, 4) + lines([f'M16 {14+k*16}Q56 {2+k*16} 100 {a+16+k*14}' for k in range(4)], '#8a6a5a', 3), f'translate(150 80) scale({s} 1)')
    save(name, 300, 210, b + E(128, 134, 9, 12, INK) + E(172, 134, 9, 12, INK) + E(125, 130, 3, 3, '#fff') + E(169, 130, 3, 3, '#fff'))
fly('book-up', 1); fly('book-down', 0)
def herb(name, c, c2, fl):
    random.seed(name); b = lines(['M110 0V60'], '#c9a06a', 6)
    for k in range(7):
        a = -36 + k * 12; q = lines([f'M0 0Q{a*.2} 90 0 190'], INK, 7) + lines([f'M0 0Q{a*.2} 90 0 190'], c2, 3)
        for t in range(5): q += T(blob('M0 0C-24 8 -26 30 -4 40C16 34 18 12 0 0Z', c, c2, 4, 5, -4, rimw=4), f'translate({(-1)**t*8} {60+t*28}) rotate({(-1)**t*38})')
        if fl: q += E(0, 200, 13, 13, fl, INK, 4) + E(-3, 197, 4, 4, '#fff', op=.7)
        b += T(q, f'translate(110 50) rotate({a})')
    save(name, 280, 290, T(b + blob(rr(84, 40, 52, 26, 8), '#c2384e', '#6a1430', 5, 6, -4), 'translate(30 0)'))
herb('herb-a', '#a8c86a', '#4a7a3a', None); herb('herb-b', '#8a9ad0', '#4a4a8a', '#ffd257')
save('spider', 160, 150, lines(['M80 70Q30 30 18 66M80 78Q22 66 12 104M80 86Q36 96 34 134M80 70Q130 30 142 66M80 78Q138 66 148 104M80 86Q124 96 126 134'], INK, 8) + blob(ell(80, 80, 38, 36), '#8a6ad0', '#3f2a7a', 6, 10, -8) + E(66, 78, 12, 13, '#fff', INK, 4) + E(94, 78, 12, 13, '#fff', INK, 4) + E(68, 82, 5, 6, INK) + E(92, 82, 5, 6, INK) + lines(['M70 100Q80 108 90 100'], INK, 4) + P('M54 42L62 8H98L106 42Z', '#2a1a3a', INK, 5) + P('M44 44H116', 'none', INK, 9) + P('M58 34H102', 'none', '#ffbe5c', 6))
save('web', 260, 220, lines(['M0 0L250 30M0 0L210 130M0 0L120 200M0 0L20 215M70 8Q74 34 58 36Q56 54 34 56Q28 70 6 66M140 17Q142 66 118 73Q104 108 68 113Q50 140 13 136M206 25Q208 96 176 109Q150 160 102 170Q70 200 18 196'], '#e8dcff', 3, .6))
save('mouse', 200, 190, blob('M44 186C30 130 44 80 100 76C156 80 170 130 156 186Z', '#c9a8a0', '#7a5a6a', 6, 12, -8, ins=E(100, 176, 34, 40, '#f8e6d8')) + blob(ell(48, 58, 32, 32), '#c9a8a0', '#7a5a6a', 6, 8, -6, ins=E(50, 62, 18, 18, '#ff9fae')) + blob(ell(152, 58, 32, 32), '#c9a8a0', '#7a5a6a', 6, 8, -6, ins=E(150, 62, 18, 18, '#ff9fae')) + E(80, 100, 10, 13, INK) + E(120, 100, 10, 13, INK) + E(77, 95, 4, 4, '#fff') + E(117, 95, 4, 4, '#fff') + E(100, 122, 10, 8, '#ff6b7d', INK, 4) + lines(['M100 130v8M86 126L40 118M86 130L42 136M114 126L160 118M114 130L158 136'], INK, 3) + P('M92 138h16v13h-16Z', '#fff', INK, 3) + P('M60 160L140 168L136 186L58 180Z', '#ffd257', INK, 5) + E(84, 172, 5, 4, '#c98a2c') + E(112, 176, 6, 4, '#c98a2c'))
# broom
b = lines(['M70 10V260'], INK, 20) + lines(['M70 10V260'], '#b5773e', 12) + blob('M34 250H106Q134 330 126 420Q100 404 92 424Q74 404 62 426Q46 404 14 420Q6 330 34 250Z', '#f0c05a', '#a86a1e', 7, 14, -8, ins=lines([f'M{44+k*9} 262Q{34+k*12} 340 {26+k*15} 420' for k in range(7)], INK, 3.5, .6)) + P('M32 262H108M28 284H112', 'none', '#c2384e', 10) + P('M32 262H108M28 284H112', 'none', INK, 2)
save('broom', 140, 432, b)

# ---------------------------------------------------------------- what rises out of a perfect potion
def wing(c1, c2): return blob('M0 0C20 -80 100 -96 104 -40C106 0 60 10 0 6Z', c1, c2, 6, 10, -6, ins=E(76, -46, 14, 14, '#fff3a0', INK, 3)) + blob('M0 6C60 4 84 40 60 66C34 84 6 50 0 6Z', c2, c1, 6, 8, -6)
save('m-butterfly', 260, 200, T(wing('#ff7ad0', '#7a5aff'), 'translate(134 104)') + T(wing('#ff7ad0', '#7a5aff'), 'translate(126 104) scale(-1 1)') + P('M130 74V152', 'none', INK, 24) + P('M130 78V148', 'none', '#ffd257', 12) + E(130, 66, 20, 20, '#ffd257', INK, 5) + E(123, 64, 4, 6, INK) + E(137, 64, 4, 6, INK) + lines(['M124 74Q130 80 136 74M122 50Q110 26 98 30M138 50Q150 26 162 30'], INK, 4))
b = blob('M172 120C230 60 276 80 270 120C250 116 246 132 230 130C222 146 200 150 178 146Z', '#ff9a4a', '#c0261e', 6, 8, -6) + blob('M84 250C54 260 30 236 40 206C52 226 70 214 78 200Z', '#7fe0a0', '#1f7a5a', 6, 6, -6)
b += blob('M96 256C60 220 80 160 110 150C80 130 78 66 130 52C170 42 212 62 214 104C216 132 196 146 180 152C214 176 214 230 184 258C160 270 118 272 96 256Z', '#7fe8a8', '#1f8a6a', 7, 16, -12, ins=P('M120 180Q150 168 172 184Q186 240 146 262Q104 240 120 180Z', '#fff0b0') + lines(['M118 204H178M114 226H178M120 246H170'], '#d9a85a', 4)) + P('M112 60L104 22L134 48ZM182 56L200 22L206 68Z', '#ffd257', INK, 5) + E(124, 96, 15, 18, '#fff', INK, 5) + E(176, 96, 15, 18, '#fff', INK, 5) + E(127, 99, 7, 9, INK) + E(173, 99, 7, 9, INK) + lines(['M120 126Q150 148 182 126'], INK, 5) + P('M136 134l6 12l7-9Z', '#fff', INK, 2) + blob('M96 160C40 100 6 130 14 166C36 156 40 174 58 168C68 184 88 184 100 178Z', '#ff9a4a', '#c0261e', 6, 8, -6)
save('m-dragon', 280, 276, b)
b = P('M60 220V110C60 50 98 20 140 20C182 20 220 50 220 110V220L194 200L168 222L140 200L112 222L86 200Z', '#eef0ff', INK, 7) + P('M200 90Q206 150 200 206L194 200L168 222L160 214Q190 170 200 90Z', '#a8a4e0', op=.8) + E(112, 104, 13, 18, INK) + E(164, 104, 13, 18, INK) + E(108, 97, 5, 6, '#fff') + E(160, 97, 5, 6, '#fff') + P('M114 142Q138 150 162 142Q158 176 138 176Q118 176 114 142Z', '#7a1f36', INK, 5) + E(92, 136, 12, 8, '#ff9fc0', op=.8) + E(186, 136, 12, 8, '#ff9fc0', op=.8) + P('M60 120Q28 110 22 140Q40 150 60 146M220 120Q252 110 258 140Q240 150 220 146', '#eef0ff', INK, 6) + P('M96 34L122 -2L176 14L184 38Q140 12 96 34Z', '#7a5aff', INK, 5)
save('m-ghost', 280, 262, T(b, 'translate(0 26)'))
b = ''.join(P(f'M{30+k*13} 200A{130-k*13} {130-k*13} 0 0 1 {290-k*13} 200', 'none', c, 15) for k, c in enumerate(['#e8384f', '#ff9a2e', '#ffd23f', '#4fcf5f', '#3fa8ff', '#8a5ae0'])) + P('M22 200A138 138 0 0 1 298 200M108 200A52 52 0 0 1 212 200', 'none', INK, 5)
cl = 'M10 212C-6 186 20 166 40 176C46 150 84 150 92 174C118 166 130 196 112 214Z'
save('m-rainbow', 320, 230, b + blob(cl, '#fff', '#b8b4e8', 6, 8, -8) + T(blob(cl, '#fff', '#b8b4e8', 6, 8, -8) + E(46, 194, 4, 6, INK) + E(72, 194, 4, 6, INK) + lines(['M52 204Q59 210 66 204'], INK, 3.5), 'translate(196 0)'))
b = blob('M96 270C60 240 70 190 104 180C74 150 84 90 132 80C120 60 150 58 158 70C200 60 236 74 250 100C262 122 240 140 212 134C210 150 200 160 190 172C214 200 210 250 180 270Z', '#ffffff', '#c0b0f0', 7, 14, -12) + P('M150 74L176 8L186 74Z', '#ffd257', INK, 5) + lines(['M158 56l24 -4M164 38l16 -3'], INK, 3) + P('M132 80C90 80 60 120 78 160C60 170 58 200 76 214C96 204 96 180 110 176C90 150 96 110 132 96Z', '#ff7ad0', INK, 6) + P('M118 84C90 100 80 130 92 160', 'none', '#7fe8ff', 9) + E(176, 108, 8, 12, INK) + E(173, 103, 3, 4, '#fff') + E(236, 112, 4, 5, INK) + lines(['M212 126Q224 130 234 124'], INK, 4) + E(188, 128, 11, 7, '#ff9fc0', op=.7) + star(140, 226, 15, '#ffd257')
save('m-unicorn', 280, 284, b)

# ---------------------------------------------------------------- small stuff: bits, buttons
save('bub', 60, 60, E(30, 30, 24, 24, '#fff', op=.18) + E(30, 30, 24, 24, 'none', '#fff', 4, .85) + P('M16 26Q18 14 30 13', 'none', '#fff', 5, .95), 1, 0)
save('puff', 120, 110, P('M20 80C-4 60 14 30 38 38C44 10 88 8 90 38C116 36 120 74 96 82C84 104 34 106 20 80Z', '#fff', op=.9, ex='filter="url(#b2)"') + P('M30 74Q40 88 56 80M70 82Q88 84 92 68', 'none', '#b8a8d8', 4, .8), 4, 0)
save('spark', 60, 60, P('M30 2Q33 27 58 30Q33 33 30 58Q27 33 2 30Q27 27 30 2Z', '#fff3a0'), 0, 0)
save('glow', 256, 256, f'<defs><radialGradient id="q"><stop offset="0" stop-color="#ffc060" stop-opacity=".8"/><stop offset=".4" stop-color="#ff9a3a" stop-opacity=".32"/><stop offset="1" stop-color="#ff8a2b" stop-opacity="0"/></radialGradient></defs>' + E(128, 128, 128, 128, 'url(#q)'), 0, 0)
save('tag', 150, 170, blob('M40 8H110L142 44V152Q142 164 130 164H20Q8 164 8 152V44Z', '#fff0c8', '#e8c48a', 6, 8, -6, hatch=.15, shade=.2) + E(75, 30, 9, 9, INK))
save('note', 260, 170, blob('M10 20Q60 4 130 14T250 12Q244 60 252 100T246 158Q180 150 120 160T12 156Q20 100 10 20Z', '#fff0c8', '#e8c48a', 6, 8, -6, hatch=.15, shade=.2))
save('star', 90, 90, star(45, 47, 42, INK) + star(45, 47, 33, '#ffd257') + star(41, 42, 15, '#fff3b0'), 2, 0)
save('spoon', 110, 380, lines(['M76 14L50 280'], INK, 24) + lines(['M76 14L50 280'], '#c98a4a', 14) + blob(ell(46, 318, 36, 48), '#d99a5a', '#7a4a26', 6, 10, -8, ins=E(48, 320, 20, 32, '#7a4a26')))
def ic(name, s): save('ic-' + name, 96, 96, s, 2, 0)
ic('undo', P('M30 34H58Q82 36 82 58T56 80H34', 'none', INK, 22) + P('M36 10L10 34L36 58Z', INK, INK, 12) + P('M30 34H58Q82 36 82 58T56 80H34', 'none', '#ffbe5c', 11) + P('M36 12L12 34L36 56Z', '#ffbe5c', '#ffbe5c', 4))
ic('empty', T(blob('M20 24H76L68 80Q66 86 58 86H38Q30 86 28 80Z', '#cfe8ff', '#7aa0d0', 7, 8, -4, ins=P('M0 60H96V96H0Z', '#c6f25a')) , 'rotate(-38 48 48)') + P('M16 60Q8 78 16 86Q26 84 16 60Z', '#c6f25a', INK, 4))
ic('next', P('M8 36H48V14L88 48L48 82V60H8Z', '#8edb4a', INK, 8))
# ---------------------------------------------------------------- the poster
def inc(name, x, y, w, extra=''):
    import re; s = (D / f'{name}.svg').read_text(); W = float(re.search(r'width="(\d+)"', s)[1]); k = w / W; s = s.replace('id="', f'id="{name}_').replace('url(#', f'url(#{name}_').replace('<svg ', f'<svg x="{x/k:.1f}" y="{y/k:.1f}" ', 1); return f'<g transform="scale({k:.4f}) {extra}">{s}</g>'
def tile():
    b = inc('bg-room', -40, -30, 860) + inc('window', 408, 20, 170) + inc('moon', 470, 52, 50) + inc('hearth', -30, 40, 400) + inc('herb-a', 330, 14, 80) + inc('counter', -10, 392, 700)
    b += inc('glow', -60, 130, 520) + inc('fire0', 60, 300, 230) + inc('cauldron-in', 40, 190, 290) + E(185, 238, 106, 28, '#9be04a') + E(170, 232, 60, 12, '#d8ff8a') + inc('cauldron', 40, 190, 290) + inc('f-yum', 108, 262, 150)
    b += inc('puff', 90, 130, 90) + inc('puff', 180, 90, 120) + inc('i-star', 150, 120, 90) + inc('bub', 120, 180, 40) + inc('bub', 240, 170, 30)
    b += inc('cat-happy', 368, 170, 236) + inc('b12', 330, 350, 110) + inc('b6', 520, 352, 104) + inc('b4', 444, 372, 82) + inc('spark', 290, 60, 44) + inc('spark', 350, 150, 28) + inc('spark', 60, 70, 34)
    (D / 'tile.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="640" height="480" viewBox="0 0 640 480">{b}</svg>')
tile()
# how much each bottle's body really holds (share of its 280x306 picture), so a 1/4 bottle can be drawn holding a quarter
if __name__ == '__main__':
    import resvg_py, io; from PIL import Image
    for k, v in BOT.items():
        im = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=f'<svg xmlns="http://www.w3.org/2000/svg" width="280" height="306"><path d="{v[2]}"/></svg>')))).getchannel('A'); print(k, round(sum(im.histogram()[128:]) / (280 * 280), 3), end='  ')
    print()
