#!/usr/bin/env python3
"""Draws every picture of the pop-up pirate book (python3 art-src/cannon/make.py [name-part...]). Every layer L() is a
piece of cut paper: grain, a white cut edge on the lit side, a dark one on the other, and a soft shadow on what's behind."""
import sys, math, random
from pathlib import Path
OUT = Path(__file__).parent; ONLY = sys.argv[1:]; _n = [0]
SEA='#2b8ea6'; DEEP='#17607a'; NAVY='#22344f'; RED='#cf3f2e'; DRED='#a42c22'; GOLD='#e9ab3b'; CREAM='#f8ecd0'; PARCH='#ecd6a2'; TAN='#cf9f62'; WOOD='#a9683a'; DWOOD='#7a4526'; LEAF='#5b9a52'; DLEAF='#37713f'; PINK='#ee8f86'; TEAL='#5fc0b4'; INK='#1d2433'
def filt(i, sh, e, grain=.5, seed=3):
    return f'''<filter id="{i}" x="-20%" y="-20%" width="145%" height="150%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="{seed}" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="{e*1.6}" xChannelSelector="R" yChannelSelector="G" result="S"/>
<feColorMatrix in="S" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="A"/>
<feTurbulence type="fractalNoise" baseFrequency=".55 .4" numOctaves="2" seed="{seed+4}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .16 0 0 0 0 .1 0 0 0 0 .08 {grain} {grain} 0 0 {-grain*.86}" result="g0"/><feComposite in="g0" in2="A" operator="in" result="g"/>
<feOffset in="A" dx="{e}" dy="{e*1.25}" result="o1"/><feComposite in="A" in2="o1" operator="out" result="e1"/><feFlood flood-color="#fffaf0" flood-opacity=".82"/><feComposite in2="e1" operator="in" result="hi"/>
<feOffset in="A" dx="{-e}" dy="{-e*1.25}" result="o2"/><feComposite in="A" in2="o2" operator="out" result="e2"/><feFlood flood-color="#101828" flood-opacity=".3"/><feComposite in2="e2" operator="in" result="lo"/>
<feGaussianBlur in="A" stdDeviation="{sh*.8}"/><feOffset dx="{sh*.8}" dy="{sh*1.3}"/><feColorMatrix type="matrix" values="0 0 0 0 .07 0 0 0 0 .1 0 0 0 0 .18 0 0 0 .42 0" result="sh"/>
<feMerge><feMergeNode in="sh"/><feMergeNode in="S"/><feMergeNode in="g"/><feMergeNode in="lo"/><feMergeNode in="hi"/></feMerge></filter>'''
DEFS = filt('p', 6, 2.2, .2) + filt('s', 3, 1.6, .18, 9) + filt('x', 1.4, 1, .15, 5) + filt('b', 9, 2.4, 0, 12)
def pats(): 
    return '''<pattern id="stripe" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="13" height="26" fill="#fff"/></pattern><pattern id="hstripe" width="26" height="34" patternUnits="userSpaceOnUse"><rect width="26" height="17" fill="#fff"/></pattern>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3.6" fill="#fff"/><circle cx="17" cy="17" r="3.6" fill="#fff"/></pattern><pattern id="planks" width="70" height="17" patternUnits="userSpaceOnUse"><path d="M0,16H70M24,0V16M58,8" stroke="#1a0d05" stroke-width="2.2" fill="none"/></pattern>
<pattern id="brick" width="44" height="28" patternUnits="userSpaceOnUse"><path d="M0,1H44M0,15H44M12,1V15M34,15V28" stroke="#1a0d05" stroke-width="2.2" fill="none"/></pattern><pattern id="scales" width="24" height="20" patternUnits="userSpaceOnUse"><path d="M0,0A12,12 0 0 0 24,0M-12,10A12,12 0 0 0 12,10M12,10A12,12 0 0 0 36,10" stroke="#fff" stroke-width="2.2" fill="none"/></pattern>
<pattern id="chev" width="24" height="16" patternUnits="userSpaceOnUse"><path d="M0,12L12,3L24,12" stroke="#fff" stroke-width="3" fill="none"/></pattern><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0,0V9" stroke="#1a0d05" stroke-width="2.4"/></pattern>'''
def L(d, fill, pat=None, pa=.22, f='p', tf='', shade=None):
    """one piece of paper; pat: a printed pattern; shade=x: a pop-up fold at x, the right side darker"""
    _n[0] += 1; i = f'c{_n[0]}'; t = f' transform="{tf}"' if tf else ''
    s = f'<g filter="url(#{f})"><g{t}><path d="{d}" fill="{fill}"/>'
    if pat or shade is not None:
        s += f'<clipPath id="{i}"><path d="{d}"/></clipPath><g clip-path="url(#{i})">'
        if pat: s += f'<rect x="-100" y="-100" width="1800" height="1400" fill="url(#{pat})" opacity="{pa}"/>'
        if shade is not None: s += f'<rect x="{shade}" y="-50" width="1200" height="1200" fill="#101a33" opacity=".17"/><rect x="{shade-14}" y="-50" width="14" height="1200" fill="#fff" opacity=".13"/>'
        s += '</g>'
    return s + '</g></g>'
def E(cx, cy, rx, ry=None): ry = ry or rx; return f'M{cx-rx},{cy}A{rx},{ry} 0 1 1 {cx+rx},{cy}A{rx},{ry} 0 1 1 {cx-rx},{cy}Z'
def R(x, y, w, h, r=0): return f'M{x+r},{y}H{x+w-r}Q{x+w},{y} {x+w},{y+r}V{y+h-r}Q{x+w},{y+h} {x+w-r},{y+h}H{x+r}Q{x},{y+h} {x},{y+h-r}V{y+r}Q{x},{y} {x+r},{y}Z'
def Py(*p): return 'M' + 'L'.join(f'{a},{b}' for a, b in p) + 'Z'
def star(cx, cy, r, k=.45, n=5, a0=-90): return Py(*[(round(cx+math.cos(math.radians(a0+i*180/n))*(r if i%2==0 else r*k),1), round(cy+math.sin(math.radians(a0+i*180/n))*(r if i%2==0 else r*k),1)) for i in range(n*2)])
def ln(d, c=INK, w=5, o=1): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>'
def flat(d, c, o=1): return f'<path d="{d}" fill="{c}" opacity="{o}"/>'
def eye(x, y, r, lid=None): return L(E(x, y, r, r*1.06), '#fffdf4', f='x')
def shut(x, y, r): return ln(f'M{x-r},{y-r*.1}Q{x},{y+r*.8} {x+r},{y-r*.1}', INK, max(4, r*.28))
def dizzy(x, y, r): return eye(x, y, r) + ln(f'M{x-r*.5},{y-r*.5}L{x+r*.5},{y+r*.5}M{x+r*.5},{y-r*.5}L{x-r*.5},{y+r*.5}', INK, max(4, r*.26))
def svg(name, w, h, body, defs=''):
    if ONLY and not any(o in name for o in ONLY): return
    (OUT / (name + '.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{DEFS}{pats()}{defs}</defs>{body}</svg>')

# ---------------------------------------------------------------- crew
def parrot(pose):
    b = ''
    up = pose == 'cheer'; sk = pose == 'shock'
    # tail feathers
    for a, c in ((26, '#2f6fae'), (12, '#e9ab3b'), (-2, RED)): b += L('M118,262C96,310 84,350 86,392L104,378L116,394C130,350 142,310 146,268Z', c, 'hatch', .08, 's', f'rotate({a} 130 260)')
    if up: b += L('M108,190C60,170 22,120 14,58C34,72 44,74 52,70C52,52 58,36 66,26C74,60 92,66 96,58C112,96 140,120 150,150Z', '#2f6fae', 'chev', .3, 's') + L('M112,186C80,168 56,140 48,100C70,112 78,108 82,100C98,124 124,140 142,160Z', TEAL, None, f='s')
    # body
    b += L('M106,150C84,196 84,262 124,292C160,314 206,300 220,262C236,218 226,170 204,142Z', RED, 'scales', .16)
    b += L('M150,196C140,236 150,276 176,292C206,286 222,260 224,226C214,196 186,180 150,196Z', '#f2c14e', 'scales', .3, 's')
    # peg leg and foot
    b += L('M140,290L148,344L162,344L164,294Z', TAN, 'hatch', .12, 's') + L('M184,288L186,330L170,346H222C222,334 206,330 200,328L202,286Z', '#7a5a4a', None, f='s')
    # head
    b += L('M92,128C84,74 122,38 172,40C222,42 250,82 240,132C232,170 206,184 172,184C126,184 98,166 92,128Z', RED, None)
    b += L('M168,86C196,68 232,82 238,116C240,146 220,166 194,164C166,160 150,112 168,86Z', CREAM, None, f='s')
    # beak
    if up or sk: b += L('M212,138C226,150 244,160 246,184C232,196 210,186 204,164Z', '#c9812a', None, f='s') + L('M206,98C246,82 290,104 288,150C284,166 276,166 272,156C262,140 240,142 212,144C202,132 200,112 206,98Z', GOLD, None, f='s')
    else: b += L('M212,134C226,140 246,146 250,162C238,176 212,170 206,152Z', '#c9812a', None, f='s') + L('M206,98C246,84 288,106 284,156C282,174 272,176 268,162C262,146 240,144 212,146C202,132 200,112 206,98Z', GOLD, None, f='s')
    b += flat(E(226, 112, 4, 5), '#8a4d14', .8) + ln('M232,96C250,96 264,104 272,118', '#fff3c4', 5, .7)
    if sk: b += eye(186, 108, 27)
    elif pose == 'nap': b += shut(188, 112, 17)
    else: b += eye(188, 110, 22)
    # pirate hat
    b += L('M66,82C88,40 120,58 128,26C156,-2 204,6 214,34C228,56 262,46 272,82C224,64 120,62 66,82Z', NAVY, None) + L('M70,84C120,60 220,62 270,84L268,96C216,76 126,74 74,96Z', GOLD, 'stripe', .25, 's')
    b += L('M172,24C188,24 194,36 190,46L184,50V56H162V50L156,46C152,34 160,24 172,24Z', CREAM, None, f='x') + flat(E(166, 39, 4.6), NAVY) + flat(E(180, 39, 4.6), NAVY)
    b += L('M96,60C70,40 50,10 62,2C92,6 112,30 118,52Z', TEAL, 'hatch', .14, 's')
    # wing in front
    if up: b += L('M160,182C210,170 262,196 294,168C294,194 284,206 274,208C280,218 270,230 256,229C254,242 238,248 228,243C212,256 178,250 160,228Z', '#2f6fae', 'chev', .3, 's') + L('M156,184C194,178 226,196 252,186C250,204 240,212 230,212C228,224 212,230 202,226C188,234 166,230 154,216Z', TEAL, None, f='s')
    elif sk: b += L('M116,176C84,190 50,190 24,172C32,196 40,202 34,214C52,216 62,222 62,234C86,230 90,240 94,250C120,244 142,226 148,196Z', '#2f6fae', 'chev', .3, 's') + L('M120,180C98,192 78,196 58,190C64,206 74,206 78,216C92,212 98,218 102,226C122,220 138,206 142,190Z', TEAL, None, f='s')
    else: b += L('M112,166C88,190 80,238 100,282C108,274 114,276 118,284C124,274 134,274 140,282C146,268 152,262 160,262C172,226 162,184 144,168Z', '#2f6fae', 'chev', .3, 's') + L('M114,170C98,192 94,222 104,250C112,242 120,244 124,250C130,240 138,240 144,244C154,216 150,186 140,172Z', TEAL, None, f='s')
    svg('parrot_' + pose, 300, 400, b)
for p in ('idle', 'cheer', 'shock', 'nap'): parrot(p)

def crab(pose):
    b = ''; c, dc = '#e4603f', '#b93f28'
    for s in (1, -1):
        for k in range(3): b += ln(f'M{130+s*52},{112+k*8}C{130+s*(84+k*4)},{100+k*14} {130+s*(100-k*8)},{120+k*14} {130+s*(98-k*14)},{150+k*3}', dc, 11)
    def claw(s, up): 
        tf = f'translate(130 0) scale({s} 1)'
        if up: return L('M52,92C70,92 80,72 78,56L92,56C96,80 80,106 58,108Z', dc, None, f='s', tf=tf) + L('M60,38C52,12 72,-2 88,6L82,26L100,14C116,30 104,60 84,62C70,62 62,52 60,38Z', c, 'dots', .16, 's', tf)
        return L('M52,96C70,98 82,92 86,82L98,88C94,108 74,116 56,110Z', dc, None, f='s', tf=tf) + L('M74,72C66,46 86,34 100,42L96,60L114,50C128,66 116,92 96,94C84,94 76,86 74,72Z', c, 'dots', .16, 's', tf)
    u = pose != 'crab'; b += claw(-1, u) + claw(1, u or False)
    b += L('M60,112C58,78 92,66 130,66C168,66 202,78 200,112C196,142 168,150 130,150C92,150 64,142 60,112Z', c, 'dots', .16)
    for s in (-1, 1): b += L(f'M{130+s*20-5},74L{130+s*24-5},44H{130+s*24+7}L{130+s*20+7},76Z', dc, None, f='x')
    if pose == 'crab_dizzy': b += dizzy(106, 40, 17) + dizzy(154, 40, 17) + L(E(130, 122, 12, 14), INK, None, f='x')
    elif pose == 'crab_up': b += eye(106, 38, 18) + eye(154, 38, 18) + L('M104,108H158C158,138 104,138 104,108Z', INK, None, f='x') + flat('M118,128C124,118 142,118 146,128C138,134 126,134 118,128Z', PINK)
    else: b += eye(106, 40, 17) + eye(154, 40, 17) + ln('M112,116C120,126 142,126 150,114', INK, 5)
    b += L('M84,70C104,54 156,54 176,70L180,82C150,70 110,70 80,82Z', NAVY, 'dots', .5, 's') + L('M176,74C192,66 206,70 210,80C198,84 200,92 194,96C186,88 180,84 176,82Z', NAVY, None, f='x')
    svg(pose, 260, 170, b)
for p in ('crab', 'crab_up', 'crab_dizzy'): crab(p)

def serpent(pose):
    c = '#4f9a86'; b = L('M92,250C86,200 84,170 100,140H168C178,170 176,210 172,250Z', c, 'scales', .3)
    for x, a in ((74, -30), (190, 30)): b += L(f'M{x},96C{x-26},70 {x-30},50 {x-20},30C{x-6},44 {x+2},44 {x+6},34C{x+14},50 {x+20},76 {x+12},100Z', GOLD, 'hatch', .12, 's', f'rotate({a} {x} 90)')
    for k in range(3): b += L(Py((112+k*18, 44), (124+k*18, 8+abs(k-1)*10), (138+k*18, 44)), RED, None, f='s')
    b += L('M66,110C64,60 100,34 136,34C174,34 208,62 206,112C214,138 206,176 178,184C152,192 112,190 90,182C62,172 58,134 66,110Z', c, 'scales', .2)
    b += L('M72,142C94,126 180,126 202,142C208,170 180,186 136,186C92,186 66,168 72,142Z', '#a9d8b8', None, f='s') + flat(E(118, 148, 5, 7), '#2b5a4c') + flat(E(154, 148, 5, 7), '#2b5a4c')
    if pose == 'serp_shy': b += shut(106, 100, 20) + shut(168, 100, 20) + flat(E(84, 126, 15, 10), PINK, .8) + flat(E(190, 126, 15, 10), PINK, .8) + ln('M126,166C132,172 142,172 148,166', INK, 5)
    elif pose == 'serp_dizzy': b += dizzy(106, 96, 25) + dizzy(168, 96, 25) + ln('M112,168C120,158 128,176 136,166C144,158 152,176 160,166', INK, 5) + L('M150,172C158,180 168,196 160,206C148,208 142,190 144,174Z', PINK, None, f='x')
    else: b += eye(106, 96, 25) + eye(168, 96, 25) + ln('M112,164C124,176 150,176 162,164', INK, 5) + flat(E(80, 130, 12, 8), PINK, .6) + flat(E(194, 130, 12, 8), PINK, .6)
    svg(pose, 272, 250, b)
for p in ('serp', 'serp_shy', 'serp_dizzy'): serpent(p)
svg('serp_neck', 140, 120, L('M30,-20H112V140H30Z', '#4f9a86', 'scales', .3) + L('M84,-20H112V140H84C92,100 78,60 84,-20Z', '#a9d8b8', 'hstripe', .3, 'x') + L(Py((32, 20), (6, 38), (32, 58)), RED, None, f='x') + L(Py((32, 78), (6, 96), (32, 116)), RED, None, f='x'))
def coil(): return L('M10,120C10,40 60,10 110,10C164,10 210,44 210,120H158C158,84 140,64 110,64C82,64 62,84 62,120Z', '#4f9a86', 'scales', .3) + ''.join(L(Py((x-14, y+12), (x+dx, y-20), (x+14, y+8)), RED, None, f='x') for x, y, dx in ((60, 22, -8), (106, 12, 0), (156, 22, 10)))
svg('serp_coil', 220, 122, coil())

def whale(pose):
    b = L('M330,150C352,120 350,92 332,62C358,60 376,76 384,96C396,74 416,64 436,70C424,112 404,146 364,176Z', DEEP, 'hatch', .08, 's')
    b += L('M18,170C16,92 88,50 170,54C258,58 300,112 340,136C364,150 372,176 350,196C300,240 60,250 28,212C20,200 18,186 18,170Z', '#2f7f9c', 'dots', .1)
    b += L('M24,190C80,206 220,206 340,176C330,230 260,246 170,246C90,246 34,236 24,190Z', CREAM, None, f='s') + ''.join(ln(f'M{70+k*34},{212+abs(k-3)}C{84+k*33},226 {100+k*30},236 {112+k*28},240', '#c9b78c', 4) for k in range(6))
    b += L('M182,196C176,226 196,252 226,258C232,232 226,208 214,192Z', DEEP, None, f='s') + L('M142,60C146,46 176,46 180,62Z', NAVY, None, f='x')
    if pose == 'whale_happy': b += shut(82, 142, 17) + L('M36,176C60,196 92,196 116,180C112,210 60,214 36,176Z', INK, None, f='x')
    else: b += eye(82, 140, 21) + ln('M34,178C62,194 90,192 116,176', INK, 6)
    b += flat(E(120, 162, 14, 9), PINK, .75) + L('M52,88C80,60 130,48 168,54L166,40C120,30 72,48 42,78Z', RED, 'dots', .5, 's') + L('M44,84C20,80 8,92 6,108C22,104 26,112 24,124C40,118 50,104 52,92Z', RED, 'dots', .5, 's')
    svg(pose, 446, 270, b)
whale('whale'); whale('whale_happy')
svg('spout', 200, 190, L('M88,190C92,130 84,80 60,56C36,40 14,60 22,86C4,70 6,30 40,24C70,18 92,44 100,70C108,44 130,18 160,24C194,30 196,70 178,86C186,60 164,40 140,56C116,80 108,130 112,190Z', '#a8e0e0', 'stripe', .3, 's') + ''.join(L(f'M{x},{y-15}C{x+12},{y} {x+10},{y+12} {x},{y+12}C{x-10},{y+12} {x-12},{y} {x},{y-15}Z', '#d6f3ef', None, f='x') for x, y in ((24, 122), (100, 24), (176, 122))))

def gull(pose):
    w = {'gull_a': 'M120,96C96,60 60,30 14,22C22,40 34,46 30,58C46,58 50,68 46,78C66,76 88,94 112,116Z', 'gull_b': 'M120,96C92,104 56,130 40,168C56,160 66,166 70,176C80,166 92,166 98,172C106,154 126,136 134,118Z'}['gull_b' if pose == 'gull_b' else 'gull_a']
    b = L('M66,116L20,104L34,122L18,136L70,136Z', '#cdd6da', None, f='s') + L('M60,122C80,92 130,82 168,88C196,60 236,70 240,102C240,132 196,150 150,152C104,154 70,146 60,122Z', '#fbf7ec', None)
    b += L('M232,96C254,94 272,102 276,114C262,118 246,120 234,116Z', GOLD, None, f='s') + L(w, '#aebcc4', 'stripe', .16, 's') + L('M178,72C190,52 222,52 236,70L232,80C214,72 194,72 180,82Z', '#fff', 'hstripe', 0, 's') + L('M178,72C190,52 222,52 236,70L234,74C214,66 194,66 180,76Z', NAVY, None, f='x')
    if pose == 'gull_x': b += dizzy(212, 98, 14)
    else: b += eye(212, 96, 13)
    b += ln('M140,152L136,168M156,152L156,170', '#d98a2b', 6)
    svg(pose, 286, 190, b)
for p in ('gull_a', 'gull_b', 'gull_x'): gull(p)
# moon snail, mars worm, jupiter jelly
svg('snail', 260, 200, L('M20,176C30,140 60,150 90,160H200C226,160 230,120 220,92L238,88C252,130 250,186 210,186H30C22,186 18,182 20,176Z', '#b9a4d8', 'dots', .25) + L(E(112, 104, 72), '#8f7fc0', None) + L(E(112, 104, 52), '#cbbdea', 'hatch', .06, 's') + L(E(116, 108, 32), '#8f7fc0', None, f='s') + L(E(120, 112, 13), '#f2c14e', None, f='x')
    + ln('M218,96L206,56M230,92L240,52', '#b9a4d8', 8) + eye(206, 50, 16) + eye(240, 48, 16) + ln('M216,136C224,144 236,142 240,132', INK, 5) + f'<path d="{E(222, 74, 36, 52)}" fill="#d8f0ff" opacity=".28" stroke="#fff" stroke-width="5"/>' + ln('M200,46C206,34 214,30 222,30', '#fff', 6, .9))
svg('worm', 260, 220, L('M60,220C56,150 70,90 128,86C190,84 206,150 200,220Z', '#d98a5a', 'hstripe', .22) + L('M74,96C84,56 170,54 184,96C188,128 160,140 128,140C96,140 70,128 74,96Z', '#e9a274', None, f='s') + eye(108, 96, 19) + eye(152, 96, 19) + ln('M112,124C122,134 142,134 150,122', INK, 5) + L('M96,62L104,14H152L162,62C140,52 116,52 96,62Z', RED, None, f='s') + ln('M130,14C150,4 172,14 176,40', '#2b2b2b', 5) + L('M170,38H184L188,60H166Z', GOLD, 'stripe', .3, 'x') + flat(E(88, 118, 10, 7), RED, .4) + flat(E(172, 118, 10, 7), RED, .4))
svg('jelly', 240, 280, ''.join(L(f'M{62+k*30},130C{44+k*30},170 {86+k*30},200 {58+k*30},{250+(k%2)*22}L{76+k*30},{246+(k%2)*22}C{104+k*30},200 {70+k*30},170 {84+k*30},130Z', '#e9a0a8' if k % 2 else '#f4c6a4', 'dots', .3, 's') for k in range(4)) + L('M24,132C20,60 64,20 120,20C176,20 220,60 216,132C202,146 194,130 180,134C168,148 156,134 146,136C134,148 118,148 106,136C96,132 84,148 70,136C56,130 40,148 24,132Z', '#e27a72', 'dots', .3) + eye(90, 88, 20) + eye(148, 88, 20) + ln('M108,116C116,124 126,124 132,116', INK, 5) + ln('M50,72C60,48 80,38 98,36', '#fff', 8, .55))

# ---------------------------------------------------------------- the gun
svg('barrel', 380, 170, L('M40,64C20,64 14,106 40,108Z', GOLD, None, f='s') + L(E(22, 86, 15), GOLD, None, f='s') + L('M44,38C110,26 220,40 326,46V126C220,132 110,146 44,134C32,106 32,66 44,38Z', '#2d4468', 'hatch', .16) + flat('M54,52C130,42 220,54 318,58V70C220,66 130,56 52,68Z', '#fff', .22)
    + ''.join(L(R(x, y, 24, h, 5), GOLD, 'dots', .35, 's') for x, y, h in ((62, 28, 116), (190, 34, 104))) + L(R(300, 26, 46, 120, 14), '#23365a', 'hatch', .14) + L(E(346, 86, 14, 46), '#0d1426', None, f='s') + L(star(142, 88, 27), RED, None, f='s') + L(E(254, 88, 17), CREAM, None, f='s') + flat(E(248, 85, 3.6), NAVY) + flat(E(260, 85, 3.6), NAVY) + ln('M246,95C250,99 258,99 262,95', NAVY, 3.6))
svg('carriage', 360, 170, L('M20,160L40,92H92V62H168V40H262L286,62H330L342,160Z', WOOD, 'planks', .3, shade=190) + L('M40,92H92V104H40Z M92,62H168V74H92Z', '#c98a52', None, f='x') + ''.join(L(E(x, y, 9), GOLD, None, f='x') for x, y in ((64, 126), (308, 100), (306, 138))) + L(R(8, 146, 342, 20, 6), DWOOD, 'planks', .3, 's'))
def wheel(): 
    b = L(E(80, 80, 74), DWOOD, None) + L(E(80, 80, 60) + E(80, 80, 44), WOOD, None, f='s').replace('fill="'+WOOD+'"/>', 'fill="'+WOOD+'" fill-rule="evenodd"/>', 1)
    b += flat(E(80, 80, 44), '#3a2012', .55)
    for k in range(4): b += L(R(73, 24, 14, 112, 4), '#c98a52', None, f='x', tf=f'rotate({k*45} 80 80)')
    return b + L(E(80, 80, 18), GOLD, None, f='s') + L(star(80, 81, 11), RED, None, f='x')
svg('wheel', 164, 166, wheel())
svg('deck', 640, 200, L('M0,34H600L640,64V96H0Z', '#c08a54', 'planks', .35, 's') + L('M0,84H628L604,120H0Z', DWOOD, 'planks', .3, 's') + ''.join(L(R(x, 100, 34, 110, 4), WOOD, 'hstripe', .1, 's') + L(R(x-5, 112, 44, 14, 6), CREAM, 'stripe', .2, 'x') for x in (40, 250, 470)))

# ---------------------------------------------------------------- things to load and to hit
svg('a_ball', 120, 122, L(E(58, 58, 50), '#2d3a55', 'hatch', .2) + flat(E(42, 40, 15, 11), '#fff', .55) + flat(E(28, 58, 5, 8), '#fff', .35))
svg('a_pie', 150, 120, L('M14,64H134L118,104H30Z', GOLD, 'stripe', .3) + L('M8,58C10,44 24,44 30,34C38,24 50,30 58,18C70,8 88,12 94,24C106,22 114,34 120,38C132,42 142,48 140,60C130,74 118,62 108,70C96,78 86,66 74,72C62,78 52,66 40,72C26,76 12,72 8,58Z', '#fff6e2', None) + L(E(74, 14, 12), RED, None, f='s') + flat(E(70, 10, 4, 3), '#fff', .8))
svg('a_chicken', 200, 130, L('M20,84C4,60 14,40 26,34C26,48 36,50 44,56C60,30 104,32 124,54C136,34 134,20 150,12C174,4 190,22 186,42C178,66 164,104 118,112C76,118 34,110 20,84Z', '#f4cf56', None) + L('M60,66C72,54 100,58 108,72C100,96 70,92 60,66Z', '#e2ad35', None, f='s') + L('M184,28L200,36L184,46Z', '#e8782f', None, f='x') + L('M140,14C138,2 150,0 152,8C158,-2 170,2 168,12Z', RED, None, f='x') + eye(168, 28, 9) + flat(E(170, 29, 4.4), INK) + ln('M84,112L78,128L66,126M106,112L106,128L118,128', '#e8782f', 7))
svg('a_melon', 140, 116, L('M8,58C8,24 38,8 70,8C104,8 132,26 132,58C132,90 104,106 70,106C38,106 8,90 8,58Z', '#4d9a4c', None) + ''.join(ln(d, '#2c6633', 9, .9) for d in ('M36,18C22,40 22,76 36,98', 'M58,11C50,40 50,76 58,103', 'M84,11C94,40 94,76 84,103', 'M106,18C120,40 120,76 106,98')) + flat(E(42, 34, 15, 9), '#fff', .45))
svg('slice', 120, 90, L('M6,16H114C112,60 86,82 60,82C34,82 8,60 6,16Z', '#4d9a4c', None, f='s') + L('M14,14H106C102,52 82,70 60,70C38,70 18,52 14,14Z', '#fbe9c6', None, f='x') + L('M20,12H100C96,46 78,62 60,62C42,62 24,46 20,12Z', '#ea5a4f', None, f='x') + ''.join(flat(E(x, y, 3, 5), INK) for x, y in ((40, 24), (60, 30), (80, 24), (50, 42), (70, 42))))
svg('splat', 150, 130, L('M70,10C84,6 92,24 104,22C122,18 136,34 126,46C122,56 142,64 138,78C132,92 116,84 110,96C104,112 88,106 78,114C64,124 52,112 48,100C38,92 18,102 12,84C8,68 28,64 26,52C22,38 34,24 48,28C60,30 60,14 70,10Z', '#fff6e2', None) + L(E(64, 60, 11), RED, None, f='s') + ln('M40,52C50,44 60,40 72,42M92,66C96,76 92,86 84,90', '#e6d2a4', 6))
svg('coco', 100, 100, L(E(48, 48, 42, 40), '#7a4a2a', 'hatch', .3) + flat(E(36, 40, 5), '#2c170a') + flat(E(54, 36, 5), '#2c170a') + flat(E(48, 54, 6), '#2c170a') + flat(E(28, 24, 9, 6), '#fff', .3))
svg('boot', 130, 130, L('M34,8H86V64C92,78 122,78 122,98V116H34Z', DWOOD, None) + L(R(28, 6, 64, 20, 6), WOOD, None, f='s') + L(R(32, 108, 92, 12, 3), INK, None, f='x') + ln('M52,44H74M52,56H76M54,68H80', GOLD, 5))
svg('bottle', 170, 100, L('M14,34C14,18 26,14 40,14H92C104,14 108,30 118,32H146V62H118C108,64 104,80 92,80H40C26,80 14,76 14,60Z', '#8fc9a8', None) + L(R(34, 32, 56, 32, 8), PARCH, None, f='x') + ln('M42,42C50,38 58,46 66,42M44,54H78', DRED, 3.5) + L(R(142, 32, 18, 30, 4), TAN, 'hatch', .2, 's') + flat(R(26, 22, 60, 7, 3.5), '#fff', .6))
def chest(o):
    b = ''
    if o: b += L('M24,86L36,18C80,4 160,4 202,18L214,86Z', DWOOD, 'planks', .3) + L('M40,84L48,34C90,22 150,22 190,34L198,84Z', '#3a1d10', None, f='s') + ''.join(L(E(x, y, 17), GOLD if (x//10) % 2 else '#f6cf63', None, f='x') for x, y in ((54, 90), (78, 80), (104, 74), (132, 76), (158, 80), (184, 90), (92, 92), (120, 88), (148, 92))) + L(star(118, 62, 22, .5, 6), RED, None, f='s') + ln('M66,92C76,112 96,108 100,92', '#fff', 6)
    else: b += L('M22,96C20,50 50,34 118,34C186,34 216,50 214,96Z', WOOD, 'planks', .3)
    b += L(R(20, 92, 196, 84, 8), WOOD, 'planks', .32, shade=118) + ''.join(L(R(x, 90 if o else 42, 20, 88 if o else 136, 4), GOLD, 'dots', .3, 's') for x in (42, 174)) + L(R(18, 90, 200, 14, 4), GOLD, None, f='s') + L(R(100, 96, 36, 42, 8), GOLD, None, f='s') + flat(E(118, 112, 6), INK) + flat('M115,112H121L124,128H112Z', INK)
    svg('chest_open' if o else 'chest', 236, 190, b)
chest(0); chest(1)
svg('crate', 130, 130, L(R(8, 8, 110, 110, 5), WOOD, 'planks', .3) + L('M14,24L28,12L112,98L98,112Z', '#c98a52', None, f='x') + ''.join(L(p, '#c98a52', None, f='x') for p in (R(8, 8, 110, 18, 3), R(8, 100, 110, 18, 3), R(8, 10, 18, 106, 3), R(100, 10, 18, 106, 3))))
svg('barrelbox', 130, 130, L('M20,8H106C122,40 122,86 106,118H20C4,86 4,40 20,8Z', '#b87a42', 'stripe', .14) + L('M13,28C40,34 86,34 113,28L116,42C88,48 38,48 10,42Z M10,84C38,90 88,90 116,84L113,98C86,104 40,104 13,98Z', '#3d4a5e', None, f='s') + L(E(63, 63, 15), CREAM, None, f='x') + flat(E(58, 61, 3), INK) + flat(E(68, 61, 3), INK) + ln('M56,69H70', INK, 3))
svg('coin', 70, 70, L(E(33, 33, 28), GOLD, None, f='s') + L(E(33, 33, 19), '#f8d56b', None, f='x') + L(star(33, 34, 12), RED, None, f='x'))
svg('feather', 90, 50, L('M6,30C20,8 58,2 82,12C74,34 40,46 14,36Z', '#fbf7ec', 'hatch', .1, 's') + ln('M4,36C24,28 48,20 72,16', '#9fb0b8', 3))
svg('splash', 220, 170, L('M16,166C24,120 10,90 26,60C38,84 48,90 56,84C50,54 60,28 78,12C82,48 94,60 106,54C112,30 124,16 142,8C138,40 146,62 160,66C172,62 180,48 196,46C188,76 206,110 204,166Z', '#8fd3d4', None, f='s') + L('M44,168C48,136 44,112 56,96C68,118 76,116 84,106C90,84 100,70 112,62C112,92 122,108 134,104C144,98 152,92 164,88C160,112 176,136 176,168Z', '#e2f6f0', None, f='s'))
svg('drop', 44, 56, L('M20,4C32,20 38,30 36,38C32,52 8,52 5,38C4,30 10,20 20,4Z', '#8fd3d4', None, f='x'))
def scrap(n, c, d, p): svg(n, 64, 60, L(d, c, p, .3, 's'))
scrap('scrap_a', RED, 'M6,14L38,4L54,30L34,48L10,40Z', 'stripe'); scrap('scrap_b', CREAM, 'M8,8L50,12L44,46L20,50Z', None); scrap('scrap_c', TEAL, 'M10,30L30,6L54,22L46,46L18,50Z', 'dots'); scrap('scrap_d', GOLD, 'M6,22L26,6L56,12L50,40L22,50Z', 'hatch')
svg('puff', 150, 130, L('M30,104C6,98 6,66 28,62C22,36 52,20 70,34C84,12 120,20 118,48C142,50 146,84 124,94C116,114 88,112 78,104C64,118 42,116 30,104Z', '#fbf5e6', None) + ln('M44,82C40,66 56,58 64,66M86,60C92,46 108,52 106,64', '#dccfae', 5))
svg('boom', 240, 240, L(star(118, 118, 112, .62, 11), '#e8662f', None) + L(star(118, 118, 82, .62, 11, -80), GOLD, 'dots', .3, 's') + L(star(118, 118, 50, .6, 9), '#fffbe8', None, f='s'))
svg('flag', 130, 170, L(R(18, 10, 12, 154, 5), DWOOD, None, f='s') + L('M28,16C54,4 74,30 116,14C112,38 114,56 120,76C84,94 58,62 28,78Z', RED, None) + L('M62,30L88,56M88,30L62,56', 'none') + ln('M60,34L84,58M84,34L60,58', CREAM, 9))
svg('buoy', 100, 130, L('M20,86H80L88,112C70,124 28,124 12,112Z', RED, None) + L('M32,46H66L80,88H20Z', CREAM, 'hstripe', 0, 's') + L('M28,60H71L76,74H24Z', RED, None, f='x') + L(R(44, 14, 10, 34, 3), DWOOD, None, f='x') + L(E(49, 14, 10), GOLD, None, f='x'))
svg('star', 120, 120, L(star(58, 60, 54, .5), GOLD, None) + L(star(58, 60, 34, .5), '#f9da7e', None, f='x'))
svg('star_off', 120, 120, L(star(58, 60, 54, .5), '#e4d4ac', 'hatch', .16, 's'))

# ---------------------------------------------------------------- targets (feet at the bottom, fold down the middle)
def sail(d, c, p, a=.3): return L(d, c, p, a, 's', shade=None)
def ship():
    b = L(R(212, 40, 14, 260, 4), DWOOD, None, f='s') + L(R(110, 96, 10, 200, 4), DWOOD, None, f='s') + L(R(318, 104, 10, 200, 4), DWOOD, None, f='s')
    b += ln('M218,46L30,262M224,46L410,250', '#5a3a22', 3, .8)
    b += sail('M150,76C200,66 250,66 292,76C304,120 304,150 294,188C250,174 196,174 148,188C138,150 138,116 150,76Z', CREAM, 'stripe', 0) + sail('M176,72V182C186,180 196,179 206,178V69ZM238,69V178C248,179 258,180 268,183V72Z', RED, None)
    b += L('M221,96C240,96 248,112 243,126L234,132V142H208V132L199,126C194,110 204,96 221,96Z', NAVY, None, f='x') + flat(E(213, 116, 6), CREAM) + flat(E(229, 116, 6), CREAM)
    b += sail('M76,118C104,112 130,112 156,118C164,150 162,176 156,204C128,196 100,196 76,204C68,176 68,146 76,118Z', RED, 'hstripe', .32) + sail('M288,124C314,118 338,118 362,124C370,154 370,180 362,208C338,200 312,200 288,208C282,180 280,152 288,124Z', RED, 'hstripe', .32)
    b += L('M218,38C240,24 256,44 282,32C278,48 280,56 284,66C258,76 242,54 218,66Z', NAVY, None, f='s') + ln('M238,44L258,58M258,42L240,58', CREAM, 5)
    b += L('M18,252C60,262 80,262 96,284H330C350,262 380,250 424,240C420,300 392,366 350,392H96C50,370 24,320 18,252Z', WOOD, 'planks', .3, shade=220) + L('M18,252C60,262 80,262 96,284H330C350,262 380,250 424,240L420,264C380,272 356,284 338,304H88C72,284 52,280 22,276Z', GOLD, 'dots', .3, 's')
    for x in (126, 190, 254, 318): b += L(E(x, 334, 17), GOLD, None, f='s') + L(E(x, 334, 10), INK, None, f='x')
    b += L('M4,244L70,268L62,280L2,254Z', DWOOD, None, f='s')
    return b
svg('t_ship', 440, 400, ship())
def fort(c1, c2, roof, flagc, door='#3a1d10', win='#ffd873'):
    b = L(R(176, 56, 90, 200, 0), c2, 'brick', .22, 's') + L('M166,64V26H188V44H210V26H234V44H254V26H276V64Z', c2, None, f='s') + ln('M221,28V-4', '#5a3a22', 7) + L('M222,0C244,-8 256,10 286,0C282,14 284,24 288,34C262,42 246,24 222,34Z', flagc, 'dots', .3, 's')
    b += L('M34,398V160H22V118H46V134H64V118H88V134H106V118H130V160H120V398Z', c1, 'brick', .22) + L('M322,398V160H310V118H334V134H352V118H376V134H394V118H418V160H406V398Z', c1, 'brick', .22)
    b += L('M100,398V214H88V176H116V194H140V176H166V194H190V176H250V194H274V176H300V194H324V176H352V214H340V398Z', c2, 'brick', .2, shade=221)
    b += L('M172,398V306C172,274 194,256 221,256C248,256 270,274 270,306V398Z', c1, None, f='s') + L('M184,398V310C184,284 200,268 221,268C242,268 258,284 258,310V398Z', door, 'stripe', .1, 's') + ''.join(flat(R(x, 278, 5, 120), '#8a7a5a') for x in (200, 219, 238))
    for x, y in ((76, 210), (364, 210), (221, 104), (132, 250), (308, 250)): b += L(f'M{x-13},{y+38}V{y+10}A13,13 0 0 1 {x+13},{y+10}V{y+38}Z', win, None, f='x') + flat(R(x-2, y, 4, 38), '#5a3a22')
    b += L(E(76, 320, 20), GOLD, None, f='s') + L(E(76, 320, 11), INK, None, f='x') + L(E(364, 320, 20), GOLD, None, f='s') + L(E(364, 320, 11), INK, None, f='x')
    return b
svg('t_fort', 440, 400, fort('#d98a5c', '#e9ab78', RED, RED)); 
def palm(x, y, h, lean, s=1):
    tx, ty = x+lean, y-h; b = L(f'M{x-12*s},{y}C{x-8*s+lean*.1},{y-h*.5} {tx-20*s},{ty+h*.3} {tx-6*s},{ty}L{tx+8*s},{ty}C{tx-2*s},{ty+h*.3} {x+14*s+lean*.1},{y-h*.5} {x+14*s},{y}Z', TAN, 'hstripe', .22, 's')
    for a, c in ((-160, DLEAF), (-20, DLEAF), (-128, LEAF), (-52, LEAF), (-90, '#74b45e'), (172, LEAF), (8, LEAF)): b += L(f'M{tx},{ty}C{tx+30*s},{ty-26*s} {tx+74*s},{ty-22*s} {tx+104*s},{ty+14*s}L{tx+82*s},{ty+4*s}L{tx+80*s},{ty+16*s}L{tx+60*s},{ty+4*s}L{tx+54*s},{ty+16*s}L{tx+36*s},{ty+6*s}L{tx+28*s},{ty+14*s}Z', c, None, f='s', tf=f'rotate({a} {tx} {ty})')
    return b + ''.join(L(E(tx+dx*s, ty+dy*s, 13*s), '#7a4a2a', None, f='x') for dx, dy in ((-12, 12), (12, 14), (0, 20)))
svg('t_island', 440, 400, palm(150, 330, 200, -34) + palm(276, 330, 250, 44, 1.05) + L('M20,398C40,340 120,300 210,304C310,300 392,338 420,398Z', '#efcf8c', 'dots', .2, shade=220) + L('M168,398C170,350 190,322 226,322C262,322 280,352 282,398Z', '#c98a52', 'hatch', .16, 's') + L('M188,398C190,362 204,342 226,342C248,342 262,362 264,398Z', '#2c170a', None, f='s') + L('M160,318C190,280 262,280 292,318C252,304 200,304 160,318Z', LEAF, 'hatch', .14, 's') + eye(214, 370, 12) + eye(242, 370, 12) + flat(E(216, 372, 6), INK) + flat(E(244, 372, 6), INK) + L(E(340, 372, 20, 15), RED, 'dots', .4, 's') + L('M70,384L96,354L122,384L96,392Z', PINK, None, f='s'))
svg('t_light', 340, 440, L('M96,436L122,150H214L240,436Z', CREAM, None, shade=168) + ''.join(L(f'M{118-k*7.6},{194+k*78}H{218+k*7.6}L{222+k*7.6},{234+k*78}H{114-k*7.6}Z', RED, None, f='x') for k in range(3)) + L(R(104, 134, 128, 22, 6), NAVY, None, f='s') + L(R(124, 74, 88, 62, 4), '#ffe08a', None, f='s') + ''.join(flat(R(x, 74, 6, 62), NAVY) for x in (142, 188)) + L('M108,78L168,22L228,78Z', RED, 'stripe', .25) + L(E(168, 20, 11), GOLD, None, f='s') + L('M136,436V386C136,366 152,356 168,356C184,356 200,366 200,386V436Z', DWOOD, 'stripe', .12, 's') + flat(E(188, 404, 4), GOLD))
svg('t_moonfort', 440, 400, L('M40,398V190C40,150 70,132 104,132C138,132 168,150 168,190V398Z', '#c9c6dd', 'dots', .3) + L('M44,150L104,62L164,150Z', '#5b5a92', 'chev', .25, 's') + L('M286,398V210C286,176 312,160 344,160C376,160 402,176 402,210V398Z', '#c9c6dd', 'dots', .3) + L('M288,176L344,96L400,176Z', '#5b5a92', 'chev', .25, 's') + L('M112,398C108,276 156,214 224,214C292,214 336,276 332,398Z', '#e6e3f0', None, shade=222) + ''.join(L(E(x, y, r, r*.8), '#c3bfd8', None, f='x') for x, y, r in ((160, 290, 16), (292, 316, 20), (178, 362, 12), (262, 256, 13))) + L('M188,398V346C188,322 204,310 222,310C240,310 256,322 256,346V398Z', '#3a3568', None, f='s') + L(E(104, 226, 22), '#ffd873', None, f='s') + L(E(344, 246, 20), '#ffd873', None, f='s') + ln('M224,214V160', '#8d8ab5', 7) + L('M226,162C246,152 262,172 288,160V194C262,204 246,184 226,196Z', GOLD, None, f='s') + L(star(256, 178, 12), RED, None, f='x'))
svg('t_rocket', 340, 440, L('M92,436C70,380 64,330 84,290L124,330Z M248,436C270,380 276,330 256,290L216,330Z', RED, 'hatch', .1) + L('M170,20C232,80 250,180 226,400H114C90,180 108,80 170,20Z', '#ece6f3', None, shade=170) + L('M170,20C196,46 216,82 226,124H114C124,82 144,46 170,20Z', RED, 'dots', .3, 's') + L(E(170, 186, 38), GOLD, None, f='s') + L(E(170, 186, 27), '#6fb7d8', None, f='s') + eye(160, 184, 9) + eye(182, 184, 9) + flat(E(162, 185, 4.5), INK) + flat(E(184, 185, 4.5), INK) + L('M104,316H236L232,344H108Z', NAVY, 'stripe', .25, 's') + L('M156,300H184V436H156Z', DRED, None, f='s') + L('M120,400H220L210,432H130Z', '#5b5a92', None, f='s'))
svg('t_mars', 440, 400, L('M20,398L60,320H380L420,398Z', '#c4623c', 'brick', .2) + L('M72,324L104,246H336L368,324Z', '#d97b50', 'brick', .2) + L('M120,250L146,178H294L320,250Z', '#e8956a', 'brick', .2, 's') + L('M160,182L172,118H268L280,182Z', '#f0b088', None, f='s') + L('M160,122L220,62L280,122Z', '#4f8f8a', 'chev', .3, 's') + L(E(220, 62, 13), GOLD, None, f='s') + L('M176,398L196,122H244L264,398Z', '#f0c49a', 'hstripe', .3, 's') + L('M200,182V150C200,136 210,130 220,130C230,130 240,136 240,150V182Z', '#4a1d10', None, f='x') + ''.join(L(f'M{x-22},398V356C{x-22},338 {x-8},332 {x},332C{x+8},332 {x+22},338 {x+22},356V398Z', '#4a1d10', None, f='s') for x in (104, 336)) + eye(98, 372, 8) + eye(114, 372, 8) + flat(E(99, 373, 4), INK) + flat(E(115, 373, 4), INK) + ''.join(L(E(x, y, 10), TEAL, None, f='x') for x, y in ((130, 290), (310, 290), (56, 366), (384, 366))))
svg('t_cloudcastle', 440, 400, L(R(94, 150, 74, 200), '#f3d3a6', 'brick', .16) + L('M84,156L131,74L178,156Z', '#b8543f', 'scales', .25, 's') + L(R(276, 170, 70, 180), '#f3d3a6', 'brick', .16) + L('M266,176L311,100L356,176Z', '#b8543f', 'scales', .25, 's') + L(R(160, 110, 122, 240), '#fae6c4', 'brick', .14, shade=221) + L('M148,116L221,14L294,116Z', '#d9704f', 'scales', .25) + L(E(221, 14, 11), GOLD, None, f='s') + ''.join(L(f'M{x-13},{y+38}V{y+10}A13,13 0 0 1 {x+13},{y+10}V{y+38}Z', '#7a4a6a', None, f='x') for x, y in ((131, 190), (311, 208), (196, 160), (246, 160))) + L('M192,350V270C192,248 206,238 221,238C236,238 250,248 250,270V350Z', '#7a3a2a', 'stripe', .15, 's') + L('M30,398C6,376 16,338 48,338C50,306 100,300 116,324C136,296 190,298 204,326C226,300 280,302 292,328C314,306 360,312 366,340C404,336 420,374 402,398Z', '#fdf3df', None) + ln('M60,372C64,356 88,356 94,368M180,362C186,346 210,348 214,360M306,370C312,354 336,356 340,368', '#e6cfa4', 6))
def balloon(c1, c2, n, crew):
    b = ln('M96,262L122,330M204,262L178,330M130,276L136,330M170,276L164,330', '#5a3a22', 4)
    b += L('M150,14C234,14 284,76 280,144C276,204 214,246 196,280H104C86,246 24,204 20,144C16,76 66,14 150,14Z', c1, None, shade=150)
    b += L('M150,14C186,54 196,120 186,180C182,220 174,250 170,280H130C126,250 118,220 114,180C104,120 114,54 150,14Z', c2, 'dots', .22, 's') + L('M150,14C96,34 62,84 66,150C68,204 94,244 108,280H104C86,246 24,204 20,144C16,76 66,14 150,14Z', c2, None, f='s') + L('M150,14C204,34 238,84 234,150C232,204 206,244 192,280H196C214,246 276,204 280,144C284,76 234,14 150,14Z', c2, None, f='s')
    b += L(R(98, 270, 104, 18, 6), GOLD, 'stripe', .3, 's')
    b += crew + L('M108,336H192L184,398H116Z', TAN, 'brick', .3) + L(R(102, 328, 96, 18, 8), WOOD, None, f='s')
    svg(n, 300, 410, b)
balloon(RED, CREAM, 't_balloon', L('M126,336C122,312 136,304 150,304C164,304 178,312 174,336Z', '#e4603f', 'dots', .2, 's') + eye(142, 316, 9) + eye(160, 316, 9) + flat(E(144, 317, 4), INK) + flat(E(162, 317, 4), INK))
svg('t_fishship', 440, 330, ln('M150,214L170,268M270,214L250,268', '#5a3a22', 5) + L('M336,130C360,90 390,70 430,60C414,100 414,150 432,196C392,190 362,170 338,146Z', RED, 'hstripe', .3, 's') + L('M150,60C180,16 240,10 270,34C264,50 262,62 266,76Z', RED, 'hstripe', .3, 's') + L('M14,140C40,66 130,44 210,50C290,56 340,100 358,138C330,190 280,226 200,228C110,230 34,204 14,140Z', TEAL, 'scales', .4, shade=205) + L('M14,140C24,110 46,88 72,74C104,96 108,182 74,206C44,194 22,170 14,140Z', '#8cd6c4', None, f='s') + eye(72, 128, 21) + flat(E(66, 130, 10), INK) + flat(E(63, 126, 3.5), '#fff') + ln('M24,162C34,174 48,176 58,170', INK, 6) + L('M176,150C210,140 236,160 240,188C212,198 184,184 176,150Z', RED, 'hstripe', .3, 's') + L('M128,262H292L276,312H146Z', WOOD, 'planks', .3) + L(R(120, 254, 180, 16, 6), GOLD, None, f='s') + ''.join(L(E(x, 288, 9), INK, None, f='x') for x in (172, 210, 248)))
svg('t_saucer', 400, 250, L('M120,110C120,50 160,18 200,18C240,18 280,50 280,110Z', '#a9d8ea', None) + L('M164,112C160,82 178,66 200,66C222,66 240,82 236,112Z', '#7bbf6a', 'dots', .2, 's') + eye(188, 88, 12) + eye(214, 88, 12) + flat(E(190, 90, 5.5), INK) + flat(E(216, 90, 5.5), INK) + ln('M192,106C198,110 206,110 212,105', INK, 4) + L('M14,140C40,96 360,96 386,140C360,196 280,214 200,214C120,214 40,196 14,140Z', '#8d8ab5', None, shade=200) + L('M14,140C40,96 360,96 386,140C330,158 70,158 14,140Z', '#c9c6dd', 'hatch', .08, 's') + ''.join(L(E(x, y, 14), c, None, f='x') for x, y, c in ((76, 166, GOLD), (138, 182, RED), (200, 188, GOLD), (262, 182, RED), (324, 166, GOLD))) + ln('M150,46C160,34 172,28 184,26', '#fff', 7, .8))
def stack(n, c1, c2, c3, top, dots):
    b = L('M20,400L34,250L22,180L48,60C100,34 260,34 312,62L338,190L328,260L342,400Z', c1, 'hatch', .14, shade=190) + L('M44,400L56,300L40,214L70,110L130,92L118,200L150,280L128,400Z', c2, None, f='s') + L('M210,400L198,330L240,260L222,150L292,120L318,220L300,300L318,400Z', c3, 'hatch', .1, 's') + ln('M150,140C166,132 184,140 196,134M170,238C184,232 196,238 206,232M156,340C172,334 186,340 196,334', '#3a2418', 6, .4)
    b += L('M36,70C30,40 56,30 84,34C100,18 130,24 142,32C170,14 206,16 222,32C248,18 276,26 284,38C314,36 334,48 324,72C306,92 292,74 276,78C262,100 244,84 230,80C212,96 192,90 182,80C160,98 138,92 126,80C108,96 92,86 84,78C66,88 46,86 36,70Z', top, dots, .2)
    svg(n, 360, 410, b)
stack('rock_earth', '#b98a62', '#d2a57a', '#9a6c48', LEAF, 'hatch'); stack('rock_moon', '#8f8cab', '#b1aeca', '#75729a', '#d9d6e8', 'dots'); stack('rock_mars', '#c4623c', '#dd8257', '#a24a2a', '#f0b088', 'dots'); stack('rock_jup', '#c08a54', '#dba970', '#a06c3c', '#fdf3df', None)
# ---------------------------------------------------------------- sky things
def cloud(n, w, h, d, face=0): svg(n, w, h, L(d, '#fdf6e6', 'dots', 0, 'b') + ln(face, '#dccfae', 6))
cloud('cloud_a', 330, 190, 'M40,150C4,144 6,96 42,92C40,50 96,34 118,64C138,18 214,22 222,72C262,52 306,84 292,120C312,132 300,156 280,156Z', 'M78,120C74,100 98,92 108,106M196,92C204,76 228,82 226,100')
cloud('cloud_b', 280, 140, 'M30,112C2,104 10,68 40,70C46,36 92,30 106,58C128,28 178,36 182,68C216,54 252,76 240,104C236,114 230,116 222,116Z', 'M74,92C74,78 92,76 98,88M160,84C168,74 182,80 180,92')
svg('cloud_rain', 330, 190, L('M40,150C4,144 6,96 42,92C40,50 96,34 118,64C138,18 214,22 222,72C262,52 306,84 292,120C312,132 300,156 280,156Z', '#9db4c4', None, f='b') + ln('M78,120C74,100 98,92 108,106M196,92C204,76 228,82 226,100', '#6f8a9c', 6) + eye(138, 104, 13) + eye(176, 104, 13) + flat(E(138, 108, 6), INK) + flat(E(176, 108, 6), INK) + ln('M148,130C154,122 162,122 168,130', INK, 5))
def sun(n, c1, c2, face):
    b = ''.join(L(f'M110,150L130,18L150,150Z', c2 if k % 2 else c1, 'stripe', .16, 's', f'rotate({k*30} 130 130)') for k in range(12))
    svg(n, 262, 262, b); svg(n + '_face', 180, 180, L(E(86, 86, 74), c1, None) + L(E(86, 86, 62), face, None, f='s') + flat(E(48, 104, 12, 8), RED, .35) + flat(E(124, 104, 12, 8), RED, .35) + ln('M62,108C74,124 98,124 110,108', '#7a3a18', 6))
sun('sun', GOLD, '#ee7f3a', '#f8d06a')
svg('earth', 200, 200, L(E(96, 96, 84), '#3f8fc4', None) + L('M40,60C60,36 96,30 110,46C104,66 82,66 80,86C66,96 46,86 40,60Z M120,96C146,84 172,100 170,122C156,150 132,152 122,136C112,124 108,106 120,96Z M60,140C74,132 92,140 94,156C80,166 64,160 60,140Z', LEAF, None, f='s') + L('M66,22C84,12 118,12 132,24C112,34 84,34 66,22Z', '#fff', None, f='x'))
def planet(n, body): svg(n, 110, 110, body)
planet('p_earth', L(E(52, 52, 45), '#3f8fc4', None, f='s') + L('M20,36C34,18 58,18 62,30C56,44 44,44 42,56C30,60 20,52 20,36Z M64,56C80,48 94,58 90,72C80,86 66,84 62,74C58,66 58,60 64,56Z', LEAF, None, f='x'))
planet('p_moon', L(E(52, 52, 45), '#cfcbe0', None, f='s') + ''.join(L(E(x, y, r), '#a9a4c4', None, f='x') for x, y, r in ((36, 38, 12), (66, 60, 15), (62, 26, 7), (34, 70, 8))))
planet('p_mars', L(E(52, 52, 45), '#d2653d', None, f='s') + L('M10,46C30,36 50,56 94,40C98,54 96,62 92,70C60,60 40,76 12,66Z', '#e8956a', None, f='x') + L(E(50, 14, 16, 7), '#fbe9d6', None, f='x'))
planet('p_jup', L('M4,66C10,40 96,26 106,44C108,60 22,84 4,66Z', GOLD, None, f='x') + L(E(54, 54, 38), '#e6b57a', 'hstripe', .3, 's') + L(E(66, 64, 13, 8), '#c9502f', None, f='x') + L('M4,66C24,74 90,58 106,44C108,60 22,84 4,66Z', GOLD, None, f='x'))
# ---------------------------------------------------------------- tool icons
svg('i_fire', 110, 110, L(star(54, 54, 50, .6, 9), RED, None, f='s') + L(star(54, 54, 34, .6, 9, -80), GOLD, None, f='s') + L(E(54, 54, 13), INK, None, f='x'))
svg('i_eye', 120, 100, L('M6,50C30,10 88,10 112,50C88,88 30,88 6,50Z', CREAM, None, f='s') + L(E(59, 50, 24), SEA, None, f='x') + flat(E(59, 50, 12), INK) + flat(E(53, 44, 5), '#fff'))
svg('i_eyeoff', 120, 100, L('M6,46C30,86 88,86 112,46C88,60 30,60 6,46Z', PARCH, None, f='s') + ln('M26,72L18,86M46,80L42,94M72,80L76,94M92,72L100,86', INK, 6))
svg('i_next', 120, 100, L('M8,34H60V10L112,50L60,90V66H8Z', RED, 'stripe', .2, 's'))
# header buttons and board
svg('bg-back', 96, 96, ln('M62,20L30,48L62,76', '#7a2a18', 13) + ln('M34,48H74', '#7a2a18', 13))
svg('bg-snd', 96, 96, flat('M16,38H34L56,18V78L34,58H16Z', '#7a2a18') + ln('M66,34C74,42 74,54 66,62M76,24C90,38 90,58 76,72', '#7a2a18', 7))
svg('bg-mut', 96, 96, flat('M16,38H34L56,18V78L34,58H16Z', '#a08058') + ln('M66,38L84,58M84,38L66,58', '#a08058', 8))
svg('bg-mus', 96, 96, flat('M34,22L76,12V60C76,72 52,74 54,60C56,52 64,52 68,54V28L42,34V70C42,82 18,84 20,70C22,62 30,62 34,64Z', '#7a2a18'))

# ---------------------------------------------------------------- waves: strips that repeat every 480
def wave(n, c, base, amp, k, pat, pa, crest=None, kind='sea'):
    W = 480; pts = ''
    seg = W / k
    if kind == 'sea':
        d = f'M{-seg*2},{base}' + ''.join(f'C{x+seg*.25:.0f},{base-amp*1.1:.0f} {x+seg*.62:.0f},{base-amp:.0f} {x+seg*.78:.0f},{base-amp*.42:.0f}C{x+seg*.60:.0f},{base-amp*.5:.0f} {x+seg*.56:.0f},{base-amp*.1:.0f} {x+seg:.0f},{base}' for x in [seg*i for i in range(-2, k+2)])
    elif kind == 'dune': d = f'M{-seg*2},{base}' + ''.join(f'C{x+seg*.3:.0f},{base-amp:.0f} {x+seg*.55:.0f},{base-amp*1.05:.0f} {x+seg*.66:.0f},{base-amp*.7:.0f}C{x+seg*.78:.0f},{base-amp*.25:.0f} {x+seg*.9:.0f},{base} {x+seg:.0f},{base}' for x in [seg*i for i in range(-2, k+2)])
    else: d = f'M{-seg*2},{base}' + ''.join(f'A{seg/2:.0f},{amp:.0f} 0 0 1 {x+seg:.0f},{base}' for x in [seg*i for i in range(-2, k+2)])
    d += f'V400H{-seg*2}Z'
    b = L(d, c, pat, pa)
    if crest: b += '<g transform="translate(0 16)">' + L(d, crest, None, f='s') + '</g>'
    # the picture is drawn three times wide and only the middle is kept, so the ends meet
    svg(n, W, 150, b)
for n, kind, cs in (('earth', 'sea', ('#6cc0c0', '#3a9cae', '#1f7590')), ('moon', 'dune', ('#8a86ad', '#a9a5c8', '#c6c2dc')), ('mars', 'dune', ('#e2a274', '#d67d4e', '#b9552f')), ('jup', 'cloud', ('#f0cf9c', '#e6b276', '#d18f52'))):
    p = {'earth': 'stripe', 'moon': 'dots', 'mars': 'dots', 'jup': None}[n]
    wave(f'w1_{n}', cs[0], 60, 40, 4, p, .1, None, kind); wave(f'w2_{n}', cs[1], 60, 44, 3, None, 0, None, kind); wave(f'w3_{n}', cs[2], 58, 46, 4 if kind != 'dune' else 2, p, .09, None, kind)

# ---------------------------------------------------------------- the pages: a sky of cut rings, far land, the fold in the middle
def page(n, sky, land, extra='', sx=1240, sy=250):
    W, H = 1600, 1000; b = f'<rect width="{W}" height="{H}" fill="{sky[0]}"/>'
    random.seed(len(n)*7)
    for i, c in enumerate(sky[1:]):
        r = 1120 - i*165; pts = []; ph = random.random()*6
        for k in range(120):
            a = k/120*math.tau; rr = r*(1+.018*math.sin(a*9+ph)+.012*math.sin(a*23+ph*2)); pts.append((round(sx+math.cos(a)*rr*1.12), round(sy+math.sin(a)*rr*.86)))
        b += L(Py(*pts), c, None, f='b')
    b += extra
    for d, c, pat in land: b += L(d, c, pat, .12, 'b')
    b += f'<linearGradient id="fo" x1="0" x2="1"><stop offset="0" stop-color="#1a1030" stop-opacity="0"/><stop offset=".47" stop-color="#1a1030" stop-opacity=".2"/><stop offset=".5" stop-color="#1a1030" stop-opacity=".42"/><stop offset=".515" stop-color="#fff" stop-opacity=".34"/><stop offset=".6" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><rect x="690" width="220" height="{H}" fill="url(#fo)"/>'
    svg('bg-' + n, 1280, 800, f'<g transform="scale(.8)">{b}</g>')
def stars(cols, n=46, seed=4):
    random.seed(seed); return ''.join(L(star(random.randint(20, 1580), random.randint(20, 600), random.choice((7, 9, 12, 20)), .42, random.choice((4, 5)), random.randint(0, 90)), random.choice(cols), None, f='x') for _ in range(n))
hill = lambda y, a, k, ph=0: 'M-20,1020L' + ' '.join(f'{x},{y - a*math.sin(x*k+ph) - a*.45*math.sin(x*k*2.3+ph*2):.0f}' for x in range(-20, 1640, 14)) + 'L1640,1020Z'
def mesa(y, pts): return f'M-20,1020L-20,{y}' + ''.join(f'L{x-w-16},{y}L{x-w},{y-h}L{x+w},{y-h+8}L{x+w+20},{y}' for x, w, h in pts) + f'L1640,{y}L1640,1020Z'
page('earth', ['#3f9fc0', '#57b0c9', '#74c1cf', '#95d2d3', '#b7e0d5', '#d8ecd6', '#f3efcf'], [(hill(700, 40, .006, 1), '#8fc3a4', None), ('M-20,760C60,700 120,640 190,640C250,560 300,560 330,620C380,640 420,690 520,760L520,1020H-20Z', '#5ea384', 'hatch'), ('M980,770C1060,720 1100,690 1150,690C1190,610 1260,620 1280,680C1350,690 1420,730 1500,770L1640,800V1020H980Z', '#6fae8a', 'hatch')])
page('moon', ['#15183a', '#1b1f4a', '#22275a', '#2b306b', '#363b7c', '#434889', '#545896'], [(hill(700, 34, .008, 2), '#5d5f94', 'dots'), (hill(770, 30, .013, 4), '#7674a6', 'dots')], stars(['#fff6d8', '#f2c14e', '#b9c4f0']))
page('mars', ['#a8432c', '#bc5636', '#cd6c45', '#dc8558', '#e8a071', '#f2bc8e', '#fad9b0'], [(mesa(690, ((180, 90, 120), (470, 60, 70), (860, 120, 150), (1300, 80, 100))), '#cf7650', 'brick'), (mesa(770, ((320, 110, 110), (700, 50, 60), (1120, 90, 120), (1500, 100, 90))), '#b95a38', 'brick')])
page('jup', ['#8f4a36', '#a8593d', '#bf6d47', '#d18555', '#dfa067', '#ebbd82', '#f5d9a6'], [('M-20,1020V700' + ''.join(f'A{r},{r*.6} 0 0 1 {x},700' for x, r in zip(range(150, 1700, 170), (85, 85, 85, 85, 85, 85, 85, 85, 85, 85))) + 'V1020Z', '#f1cf98', None), ('M-20,1020V780' + ''.join(f'A{r},{r*.55} 0 0 1 {x},780' for x, r in zip(range(210, 1800, 230), [115]*9)) + 'V1020Z', '#e3b074', None)],
     ''.join(L(f'M-40,{y}C300,{y-50} 620,{y+60} 900,{y}C1180,{y-60} 1400,{y+40} 1660,{y-10}V{y+h}C1400,{y+h+40} 1180,{y+h-50} 900,{y+h+6}C620,{y+h+60} 300,{y+h-40} -40,{y+h}Z', c, 'hstripe', .06, 's') for y, h, c in ((90, 60, '#fbe6bd'), (270, 40, '#c9744a'), (440, 70, '#f6d7a2'), (590, 34, '#c9744a'))) + L(E(330, 470, 150, 74), '#c14a2e', None) + L(E(330, 470, 112, 50), '#de7044', None, f='s') + L(E(338, 474, 64, 24), '#f0a26c', None, f='s'))
svg('bg-cloth', 320, 320, '<filter id="cl" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .4" numOctaves="3" seed="2" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .1 0 0 0 0 .02 0 0 0 0 .03 .5 0 0 0 -.12"/></filter><filter id="c2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="8" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 .8 0 0 0 0 .7 .5 0 0 0 -.2"/></filter><rect width="320" height="320" fill="#8c2f28"/><rect width="320" height="320" filter="url(#cl)"/><rect width="320" height="320" filter="url(#c2)" opacity=".45"/>')
svg('bg-page', 320, 200, '<filter id="cl" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".02 .03" numOctaves="4" seed="6" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .66 0 0 0 0 .44 0 0 0 0 .2 .9 0 0 0 -.36"/></filter><filter id="c2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="8" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .4 0 0 0 0 .25 0 0 0 0 .1 .4 0 0 0 -.17"/></filter><rect width="320" height="200" fill="#f3e2b8"/><rect width="320" height="200" filter="url(#cl)" opacity=".7"/><rect width="320" height="200" filter="url(#c2)"/>')

# ---------------------------------------------------------------- the home tile: a poster put together from the pictures above
import re
def put(n, x, y, w, rot=0, flip=False):
    t = (OUT / (n + '.svg')).read_text(); m = re.match(r'<svg [^>]*width="(\d+)" height="(\d+)"[^>]*>', t); a, b = int(m[1]), int(m[2]); k = w/a
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({-k if flip else k} {k})"><svg x="{-a/2}" y="{-b/2}" width="{a}" height="{b}" viewBox="0 0 {a} {b}">{t[m.end():-6]}</svg></g>'
def wv(n, y, w, off=0): return ''.join(put(n, off + w/2 + i*(w-1), y, w) for i in range(-1, 3))
if not ONLY or 'tile' in ONLY:
    (OUT / 'tile.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">' + put('bg-earth', 330, 225, 880) + put('sun', 548, 92, 190) + put('sun_face', 548, 92, 104)
        + '<g fill="#1D2433"><circle cx="534" cy="86" r="7"/><circle cx="562" cy="86" r="7"/></g>' + put('cloud_a', 330, 70, 170) + put('gull_a', 240, 150, 90, -8) + '<circle cx="263" cy="149" r="2.4" fill="#1D2433"/>' + wv('w1_earth', 356, 300, -40) + wv('w2_earth', 384, 340, 30) + put('t_ship', 494, 262, 280, 5) + wv('w3_earth', 440, 330, -80)
        + ''.join(put(n, x, y, w, r) for n, x, y, w, r in (('puff', 322, 158, 74, 0), ('puff', 352, 128, 54, 30), ('scrap_a', 300, 108, 26, 0), ('scrap_c', 382, 170, 24, 0), ('scrap_d', 360, 92, 22, 20))) + put('a_chicken', 408, 112, 92, -14) + put('barrel', 216, 262, 270, -36) + put('carriage', 168, 388, 260) + put('parrot_cheer', 78, 318, 168) + '<circle cx="85" cy="261" r="6.4" fill="#1D2433"/>'
        + put('wheel', 128, 404, 106) + put('wheel', 236, 412, 84) + put('crab_up', 330, 424, 120) + '<g fill="#1D2433"><circle cx="320" cy="403" r="4.4"/><circle cx="342" cy="403" r="4.4"/></g></svg>')
