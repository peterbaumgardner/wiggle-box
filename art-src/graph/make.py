#!/usr/bin/env python3
"""Draws every picture of Graph Rider: a glossy candy world. No ink lines: shapes are modelled by light, like wet sweets.
python3 art-src/graph/make.py"""
import math, random, re
from pathlib import Path
D = Path(__file__).parent
C = {  # deep, base, light, glow (the light that comes through a sweet)
 'pink': ('#b8125e', '#ff4f98', '#ff9cc6', '#ffd3e6'), 'red': ('#8f0b24', '#e8263f', '#ff7a72', '#ffc2b0'), 'mint': ('#1c8f78', '#5fd8b8', '#b2f5df', '#eafff6'), 'green': ('#2b7d1c', '#6ccb3a', '#b8f27a', '#eaffc0'),
 'butter': ('#c98312', '#ffcb3d', '#ffe88f', '#fff8d0'), 'orange': ('#b84a08', '#ff8a24', '#ffc070', '#ffe8b8'), 'grape': ('#4d1d92', '#8d4fdc', '#c79cff', '#ecd9ff'), 'blue': ('#125a9e', '#3aa4ee', '#97d9ff', '#ddf6ff'),
 'choc': ('#32130a', '#6e3317', '#a9613a', '#dba070'), 'biscuit': ('#a5652a', '#e6ab62', '#ffd9a0', '#fff0d0'), 'cream': ('#d9a98a', '#fff3e2', '#ffffff', '#ffffff'), 'white': ('#c5b4dc', '#fdf7ff', '#ffffff', '#ffffff'), 'ginger': ('#7c3a14', '#c97a35', '#eeb06a', '#ffd9a0')}
DEFS = {}
def f(c, k='ball'):
    if c not in C: return c
    d, b, l, g = C[c]; i = f'{k}-{c}'
    DEFS[i] = {'ball': f'<radialGradient id="{i}" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="{l}"/><stop offset=".45" stop-color="{b}"/><stop offset="1" stop-color="{d}"/></radialGradient>',
      'flat': f'<linearGradient id="{i}" x2=".2" y2="1"><stop offset="0" stop-color="{l}"/><stop offset=".4" stop-color="{b}"/><stop offset="1" stop-color="{b}"/></linearGradient>',
      'gum': f'<radialGradient id="{i}" cx=".5" cy=".62" r=".75"><stop offset="0" stop-color="{l}"/><stop offset=".55" stop-color="{b}"/><stop offset="1" stop-color="{d}"/></radialGradient>',
      'cyl': f'<linearGradient id="{i}"><stop offset="0" stop-color="{b}"/><stop offset=".3" stop-color="{l}"/><stop offset=".6" stop-color="{b}"/><stop offset="1" stop-color="{d}"/></linearGradient>'}[k]
    return f'url(#{i})'
FL = '''<filter id="gl" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="7" specularConstant="1.15" specularExponent="42" lighting-color="#ffffff" result="s"><feDistantLight azimuth="236" elevation="47"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
<feOffset in="SourceAlpha" dx="-5" dy="-8" result="o"/><feGaussianBlur in="o" stdDeviation="6" result="ob"/><feComposite in="SourceAlpha" in2="ob" operator="out" result="sh"/><feFlood flood-color="#4a0838" flood-opacity=".5"/><feComposite in2="sh" operator="in" result="sh2"/>
<feOffset in="SourceAlpha" dx="3" dy="4" result="p"/><feGaussianBlur in="p" stdDeviation="2" result="pb"/><feComposite in="SourceAlpha" in2="pb" operator="out" result="lt"/><feFlood flood-color="#ffffff" flood-opacity=".6"/><feComposite in2="lt" operator="in" result="lt2"/>
<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sh2"/><feMergeNode in="lt2"/><feMergeNode in="s2"/></feMerge></filter>
<filter id="gs" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="2" result="b"/><feSpecularLighting in="b" surfaceScale="4" specularConstant="1" specularExponent="34" lighting-color="#ffffff" result="s"><feDistantLight azimuth="236" elevation="46"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feOffset in="SourceAlpha" dx="-2" dy="-4" result="o"/><feGaussianBlur in="o" stdDeviation="2.5" result="ob"/><feComposite in="SourceAlpha" in2="ob" operator="out" result="sh"/><feFlood flood-color="#4a0838" flood-opacity=".5"/><feComposite in2="sh" operator="in" result="sh2"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sh2"/><feMergeNode in="s2"/></feMerge></filter>
<filter id="crumb" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".32" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" result="d"/><feColorMatrix in="n" values="0 0 0 0 .42  0 0 0 0 .2  0 0 0 0 .06  0 3 0 0 -1.62" result="g"/><feComposite in="g" in2="d" operator="in" result="g2"/><feMerge><feMergeNode in="d"/><feMergeNode in="g2"/></feMerge></filter>
<filter id="sugar" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  7 0 0 0 -4.3" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="g2"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g2"/></feMerge></filter>
<filter id="b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter><filter id="b20" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>'''
OUT = {}
def svg(n, w, h, b): OUT[n] = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{FL}{"".join(DEFS.values())}</defs>{b}</svg>'
def P(d, c, k='ball', x=''): return f'<path d="{d}" fill="{f(c, k)}" {x}/>'
def E(x, y, a, b, c, k='ball', e=''): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f(c, k)}" {e}/>'
def R(x, y, w, h, r, c, k='flat', e=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f(c, k)}" {e}/>'
def L(d, c, w, e=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {e}/>'
def G(b, flt='gl', e=''): return f'<g filter="url(#{flt})" {e}>{b}</g>'
def T(b, t): return f'<g transform="{t}">{b}</g>'
def wet(x, y, a, b, r=-28, o=.9): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="#fff" opacity="{o}" transform="rotate({r} {x} {y})"/>'
def shadow(x, y, a, b, o=.3): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="#5a1250" opacity="{o}" filter="url(#b3)"/>'
DK = '#3a0f2c'
def eyes(x1, x2, y, r=8, k='open'):
    if k == 'open': return ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r*.82}" ry="{r}" fill="{DK}"/><circle cx="{x-r*.28}" cy="{y-r*.38}" r="{r*.36}" fill="#fff"/><circle cx="{x+r*.3}" cy="{y+r*.4}" r="{r*.17}" fill="#fff" opacity=".8"/>' for x in (x1, x2))
    if k == 'joy': return ''.join(L(f'M{x-r} {y+r*.4}Q{x} {y-r*1.1} {x+r} {y+r*.4}', DK, r*.55) for x in (x1, x2))
    if k == 'shut': return ''.join(L(f'M{x-r} {y-r*.2}Q{x} {y+r*.9} {x+r} {y-r*.2}', DK, r*.5) for x in (x1, x2))
    if k == 'big': return ''.join(f'<circle cx="{x}" cy="{y}" r="{r*1.35}" fill="#fff"/><circle cx="{x}" cy="{y}" r="{r*.6}" fill="{DK}"/><circle cx="{x-r*.2}" cy="{y-r*.25}" r="{r*.2}" fill="#fff"/>' for x in (x1, x2))
def grin(x, y, w, h): return f'<path d="M{x-w} {y}Q{x} {y+h*.35} {x+w} {y}Q{x+w*.8} {y+h} {x} {y+h}Q{x-w*.8} {y+h} {x-w} {y}Z" fill="#7d0d33"/><path d="M{x-w*.6} {y+h*.78}Q{x} {y+h*.35} {x+w*.6} {y+h*.78}Q{x} {y+h*1.1} {x-w*.6} {y+h*.78}Z" fill="#ff7f94"/>'
def smile(x, y, w, sw=4.5): return L(f'M{x-w} {y}Q{x} {y+w*.95} {x+w} {y}', DK, sw)
def blush(x1, x2, y, r=9, c='#ff3d7a'): return ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.7}" fill="{c}" opacity=".45"/>' for x in (x1, x2))
def star(x, y, r, q=.52, a0=-90, rd=.0):
    p = [(x+math.cos(math.radians(a0+i*36))*(r if i % 2 == 0 else r*q), y+math.sin(math.radians(a0+i*36))*(r if i % 2 == 0 else r*q)) for i in range(10)]; d = ''
    for i in range(10):
        a, b, c = p[i-1], p[i], p[(i+1) % 10]; t = .3 if i % 2 == 0 else .16; s = (b[0]+(a[0]-b[0])*t, b[1]+(a[1]-b[1])*t); e = (b[0]+(c[0]-b[0])*t, b[1]+(c[1]-b[1])*t); d += f'{"M" if i == 0 else "L"}{s[0]:.1f} {s[1]:.1f}Q{b[0]:.1f} {b[1]:.1f} {e[0]:.1f} {e[1]:.1f}'
    return d+'Z'
SP = ['#ff4f98', '#ffcb3d', '#5fd8b8', '#8d4fdc', '#3aa4ee', '#ffffff', '#ff8a24']
def sprinkles(pts, seed=1, l=9, w=5):
    r = random.Random(seed); return ''.join(L(f'M{x} {y}l{math.cos(a)*l:.1f} {math.sin(a)*l:.1f}', r.choice(SP), w) for x, y in pts for a in [r.uniform(0, 3.1)])

# ------------------------------------------------ gummy bears: see-through sweets, pressed belly, stubby paws
def bears():
    for ck, c in (('r', 'red'), ('g', 'green'), ('o', 'orange'), ('b', 'blue')):
        d, b, l, g = C[c]
        for pose in ('idle', 'whee', 'happy', 'hmm'):
            up = pose in ('whee', 'happy'); s = ''
            s += P('M50 100Q30 130 34 176H136Q140 130 120 100Z', c, 'gum')
            ears = P('M38 46Q26 20 44 12Q62 8 68 30ZM132 46Q144 20 126 12Q108 8 102 30Z', c, 'gum')
            arms = (P('M46 122Q18 104 14 62Q14 44 28 46Q40 48 42 66Q46 90 66 104Z', c, 'gum')+P('M124 122Q152 104 156 62Q156 44 142 46Q130 48 128 66Q124 90 104 104Z', c, 'gum')) if up else (P('M48 108Q24 118 24 142Q28 160 44 154Q56 144 62 128Z', c, 'gum')+P('M122 108Q146 118 146 142Q142 160 126 154Q114 144 108 128Z', c, 'gum'))
            head = P('M85 18Q134 18 136 66Q136 112 85 112Q34 112 34 66Q36 18 85 18Z', c, 'gum')
            s = G(ears+s)+(G(arms+head) if up else G(head+arms))
            s += f'<ellipse cx="85" cy="146" rx="26" ry="22" fill="{g}" opacity=".35"/>' + f'<ellipse cx="50" cy="28" rx="7" ry="8" fill="{d}" opacity=".5"/><ellipse cx="120" cy="28" rx="7" ry="8" fill="{d}" opacity=".5"/>'
            s += f'<ellipse cx="85" cy="82" rx="25" ry="20" fill="{g}" opacity=".62"/><path d="M75 72q10 -8 20 0q-2 10 -10 11q-8 -1 -10 -11z" fill="{DK}"/>'
            s += {'idle': eyes(62, 108, 60, 8)+smile(85, 86, 9), 'whee': eyes(60, 110, 56, 9, 'big')+grin(85, 86, 14, 20), 'happy': eyes(61, 109, 60, 10, 'joy')+grin(85, 86, 15, 17), 'hmm': eyes(62, 108, 62, 7)+L('M100 46l18 -6', DK, 5)+f'<ellipse cx="90" cy="93" rx="5" ry="5" fill="{DK}"/>'}[pose]
            s += blush(48, 122, 78, 8, d) + wet(62, 34, 13, 6) + wet(80, 27, 4, 3) + (wet(28, 60, 3.5, 8, -5) if up else '')
            svg(f'be-{ck}-{pose}', 170, 178, s)
def cart():
    waf = lambda x, y, w, h: ''.join(L(f'M{x+i*18} {y}V{y+h}', '#b9742f', 3, 'opacity=".55"') for i in range(1, int(w/18)+1))+''.join(L(f'M{x} {y+j*16}H{x+w}', '#b9742f', 3, 'opacity=".55"') for j in range(1, int(h/16)+1))
    for n, c, extra in (('car-a', 'pink', 1), ('car-b', 'grape', 0), ('car-c', 'mint', 0)):
        body = 'M14 34H178Q186 84 170 110H34Q10 108 14 34Z' if not extra else 'M14 34H160Q214 40 214 78Q212 108 178 110H34Q10 108 14 34Z'
        s = G(P(body, 'biscuit', 'flat'))+f'<clipPath id="cb"><path d="{body}"/></clipPath><g clip-path="url(#cb)">'+waf(14, 34, 200, 80)+'</g>'
        w = 206 if extra else 188
        s += G(P(f'M6 24Q10 12 24 14H{w-26}Q{w-6} 14 {w-6} 28Q{w-8} 44 {w-26} 40Q{w-34} 60 {w-48} 42Q{w-62} 40 {w-70} 50Q{w-80} 66 {w-92} 44Q100 40 92 46Q80 74 66 46Q54 40 44 44Q34 58 26 42Q6 42 6 24Z', c, 'flat'))+sprinkles([(30, 26), (58, 22), (84, 30), (112, 24), (140, 28), (164, 24), (72, 44), (34, 42)], 5)
        if extra: s += G(E(192, 78, 21, 21, 'red'))+wet(184, 69, 7, 4)+L('M196 58Q200 40 214 34', '#4f9a2a', 5)
        s += G(P(star(96 if extra else 94, 82, 20), 'butter'), 'gs')
        svg(n, 222 if extra else 192, 122, s)
    svg('mint', 80, 80, G(E(40, 40, 36, 36, 'white'))+''.join(T(P('M40 40L40 5Q58 8 64 22Z', 'red', 'flat'), f'rotate({i*60} 40 40)') for i in range(6))+f'<circle cx="40" cy="40" r="10" fill="#fff"/>'+wet(28, 20, 10, 5)+f'<circle cx="40" cy="40" r="35" fill="none" stroke="#a80f3c" stroke-opacity=".35" stroke-width="3"/>')
RIM = {'white': '#c04f9c', 'mint': '#0f6b58', 'butter': '#b06a08', 'pink': '#8a0c44'}
def stars():
    for n, c, b in (('st-off', 'white', eyes(47, 73, 60, 7, 'shut')+L('M55 74q5 3 10 0', DK, 3.5)), ('st-on', 'mint', eyes(47, 73, 58, 8)+smile(60, 70, 8, 4)), ('st-got', 'butter', eyes(46, 74, 59, 8, 'joy')+grin(60, 68, 11, 13)), ('st-sad', 'pink', eyes(47, 73, 60, 7)+L('M53 76q7 -7 14 0', DK, 4))):
        svg(n, 120, 120, f'<path d="{star(60, 64, 56)}" fill="#7a1a5a" opacity=".28" filter="url(#b3)"/>'+f'<path d="{star(60, 60, 56)}" fill="{RIM[c]}"/>'+G(P(star(60, 60, 50.5), c), 'gl')+f'<g filter="url(#sugar)" opacity=".55"><path d="{star(60, 60, 50)}" fill="#fff" fill-opacity="0.01"/></g>'+blush(38, 82, 70, 7)+b+wet(52, 26, 5, 9, 18, .85))
    for n, d in (('kn-ud', 'M40 14l-13 15h26zM40 66l-13 -15h26z'), ('kn-4', 'M40 10l-9 11h18zM40 70l-9 -11h18zM10 40l11 -9v18zM70 40l-11 -9v18z'), ('kn-a', '')):
        svg(n, 80, 80, shadow(42, 45, 34, 32, .35)+G(E(40, 40, 35, 35, 'pink'))+wet(27, 20, 9, 5)+(f'<path d="{d}" fill="#fff" stroke="#b8125e" stroke-width="2.5" stroke-linejoin="round"/>' if d else ''))
# ------------------------------------------------ people of the valley
def folk():
    cl = 'M50 150Q10 148 12 112Q14 82 46 80Q46 36 96 34Q124 6 164 26Q206 18 218 58Q264 58 266 104Q264 148 222 150Q190 168 150 154Q100 170 50 150Z'
    for n, b in (('cl-idle', ''.join(f'<ellipse cx="{x}" cy="92" rx="17" ry="20" fill="#fff" stroke="#e9b7d6" stroke-width="3"/>' for x in (108, 170))+smile(139, 118, 12, 5)), ('cl-joy', eyes(108, 170, 96, 14, 'joy')+grin(139, 114, 20, 24)), ('cl-shut', eyes(108, 170, 94, 13, 'shut')+smile(139, 118, 9, 5))):
        svg(n, 280, 176, G(P(cl, 'white'), 'gl')+blush(78, 200, 116, 15)+b+wet(84, 56, 14, 7)+wet(150, 34, 16, 6, -14))
    svg('pup', 40, 40, f'<circle cx="20" cy="20" r="15" fill="{DK}"/><circle cx="14" cy="13" r="5.5" fill="#fff"/><circle cx="26" cy="26" r="2.6" fill="#fff" opacity=".8"/>')
    # gingerbread boy
    body = 'M130 14Q182 14 184 64Q184 96 160 110Q206 112 232 136Q246 160 224 168Q198 172 172 156Q170 186 196 226Q206 256 178 260Q152 260 130 214Q108 260 82 260Q54 256 64 226Q90 186 88 156Q62 172 36 168Q14 160 28 136Q54 112 100 110Q76 96 76 64Q78 14 130 14Z'
    wave = 'M130 14Q182 14 184 64Q184 90 166 106Q196 92 212 54Q226 38 240 54Q246 92 206 126Q188 142 172 148Q172 186 196 226Q206 256 178 260Q152 260 130 214Q108 260 82 260Q54 256 64 226Q90 186 88 148Q72 142 54 126Q14 92 20 54Q34 38 48 54Q64 92 94 106Q76 90 76 64Q78 14 130 14Z'
    for n, d, fc, w in (('gi-idle', body, eyes(110, 150, 56, 9)+smile(130, 72, 15, 6), 0), ('gi-joy', wave, eyes(110, 150, 58, 11, 'joy')+grin(130, 70, 19, 24), 1), ('gi-eat', body, eyes(110, 150, 54, 11, 'joy')+f'<ellipse cx="130" cy="82" rx="14" ry="11" fill="#7d0d33"/>', 0), ('gi-shut', body, eyes(110, 150, 56, 9, 'shut')+smile(130, 72, 12, 6), 0)):
        ic = L('M64 236q12 -10 20 0t20 0M196 236q-12 -10 -20 0t-20 0', '#fff', 7) + (L('M50 128q-2 10 8 12t0 20M210 128q2 10 -8 12t0 20', '#fff', 7) if not w else L('M36 66q8 8 20 0M224 66q-8 8 -20 0', '#fff', 7))
        svg(n, 260, 272, shadow(130, 262, 80, 8, .35)+f'<g filter="url(#crumb)">'+G(P(d, 'ginger'), 'gl')+'</g>'+L('M92 34q8 -14 18 -4t18 -4t18 4t20 4', '#fff', 8)+ic+blush(94, 166, 74, 11)+fc+G(E(130, 130, 11, 11, 'red')+E(130, 158, 11, 11, 'mint')+E(130, 186, 11, 11, 'butter'), 'gs')+G(P('M130 106Q108 92 102 104Q102 120 130 110Q158 120 158 104Q152 92 130 106Z', 'pink'), 'gs'))
    # cupcake lady
    for n, b in (('cu-idle', eyes(98, 152, 190, 10)+smile(125, 204, 12, 5)), ('cu-wow', eyes(98, 152, 188, 11, 'big')+f'<ellipse cx="125" cy="212" rx="9" ry="12" fill="#7d0d33"/>'), ('cu-joy', eyes(98, 152, 190, 11, 'joy')+grin(125, 202, 16, 18))):
        cup = G(P('M44 150H206L186 252Q125 266 64 252Z', 'blue', 'flat'))+''.join(L(f'M{58+i*22} 158L{72+i*17.6} 252', '#125a9e', 4, 'opacity=".4"') for i in range(7))
        ice = G(P('M34 156Q16 128 52 116Q44 84 86 80Q86 48 122 46Q120 26 138 16Q136 34 150 46Q170 58 164 82Q204 86 198 116Q234 128 216 156Q170 172 125 164Q80 172 34 156Z', 'pink'))+L('M54 130Q110 152 196 128M88 96Q130 112 166 94', '#b8125e', 5, 'opacity=".35"')
        svg(n, 250, 268, shadow(125, 258, 80, 8, .35)+cup+ice+sprinkles([(66, 128), (92, 140), (120, 128), (150, 142), (178, 126), (104, 100), (134, 88), (156, 104), (118, 66), (196, 144), (52, 146)], 3, 12, 6)+G(E(134, 18, 17, 17, 'red'), 'gs')+blush(80, 170, 208, 11)+b)
    for n, c in (('gd-a', 'pink'), ('gd-b', 'green'), ('gd-c', 'grape'), ('gd-d', 'butter')):
        svg(n, 150, 140, shadow(75, 132, 58, 7, .3)+f'<g filter="url(#sugar)">'+G(P('M12 128Q8 92 28 54Q46 10 75 10Q104 10 122 54Q142 92 138 128Q75 142 12 128Z', c, 'gum'))+'</g>'+eyes(56, 94, 76, 8)+smile(75, 90, 9)+blush(40, 110, 92, 8, C[c][0])+wet(52, 38, 8, 15, 24, .7))
    svg('fish', 140, 90, G(P('M10 48Q30 10 76 14Q104 18 112 40L134 18Q138 46 134 74L112 54Q98 80 66 78Q26 78 10 48Z', 'orange', 'gum'))+L('M54 20q14 26 0 54M74 18q14 28 0 58', '#b84a08', 5, 'opacity=".5"')+eyes(34, 34, 40, 8)+L('M18 58q8 6 14 0', DK, 4)+wet(58, 26, 14, 5, -6))
    svg('duck', 150, 130, G(P('M22 60Q10 58 6 50Q22 46 30 38Q34 10 62 12Q92 16 88 50Q118 60 142 40Q148 96 110 116Q60 128 36 100Q22 84 34 68Q26 66 22 60Z', 'butter'))+f'<path d="M30 40Q16 42 4 52Q18 62 36 58Z" fill="#ff8a24"/>'+eyes(52, 52, 38, 7)+L('M72 82Q96 100 116 80', '#c98312', 5)+blush(64, 64, 54, 8)+wet(68, 24, 9, 5))
# ------------------------------------------------ scenery and toys
def things():
    def swirl(n, a, b, k=6):
        s = ''.join(T(P('M80 80Q86 36 58 14Q100 0 124 22Q112 58 80 80Z', b, 'flat'), f'rotate({i*360/k} 80 80)') for i in range(k)); svg(n, 160, 160, G(E(80, 80, 74, 74, a))+f'<clipPath id="q"><circle cx="80" cy="80" r="73"/></clipPath><g clip-path="url(#q)">{s}</g>'+f'<circle cx="80" cy="80" r="72" fill="none" stroke="{C[a][0]}" stroke-opacity=".35" stroke-width="6"/>'+wet(48, 36, 20, 9, -38))
    swirl('lo-a', 'white', 'pink'); swirl('lo-b', 'butter', 'orange', 5); swirl('lo-c', 'mint', 'grape', 7)
    svg('lo-st', 40, 240, G(R(12, 4, 16, 232, 8, 'white', 'cyl'))+''.join(L(f'M13 {20+i*34}L27 {8+i*34}', '#ff4f98', 6) for i in range(7))+G(P('M20 60L2 44Q-2 60 6 70ZM20 60L38 44Q42 60 34 70Z', 'red'), 'gs'))
    cane = 'M70 236V74Q70 34 108 34Q146 34 146 74V92'
    svg('cane', 180, 250, shadow(70, 242, 30, 6)+f'<g filter="url(#gl)"><path d="{cane}" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round"/><path d="{cane}" fill="none" stroke="#e8263f" stroke-width="34" stroke-dasharray="17 23"/></g>')
    # ice-cream mountain: pokes make it blow sprinkles
    svg('ice', 420, 400, shadow(210, 388, 190, 12, .25)+f'<g filter="url(#crumb)">'+G(P('M56 200Q210 236 364 200L322 386Q210 404 98 386Z', 'biscuit', 'flat'))+'</g>'+''.join(L(f'M{70+i*46} 214L{112+i*33} 390', '#a5652a', 5, 'opacity=".5"') for i in range(7))
        +G(P('M56 214Q24 180 62 150Q60 104 112 100Q120 40 188 46Q210 14 252 44Q312 44 312 100Q362 108 360 152Q396 180 364 214Q344 250 316 222Q300 270 270 226Q236 256 210 226Q176 290 150 228Q120 250 106 222Q76 246 56 214Z', 'mint'))+G(P('M116 104Q120 40 188 46Q210 14 252 44Q312 44 310 104Q286 130 262 108Q246 150 220 112Q190 134 176 110Q146 132 116 104Z', 'pink'))+L('M70 166Q150 200 200 180M240 186Q320 190 352 160', '#1c8f78', 6, 'opacity=".3"')+sprinkles([(140, 80), (170, 64), (206, 78), (236, 62), (270, 80), (296, 96), (100, 150), (136, 160), (184, 150), (240, 154), (290, 146), (330, 164), (80, 186), (160, 194), (268, 190)], 9, 14, 7)+wet(160, 66, 20, 8, -30)+wet(96, 130, 14, 7, -30))
    for i, (c, a) in enumerate((('red', 0), ('blue', 0))): pass
    # toys for the track
    jy = 'M20 116Q14 60 34 30Q80 14 126 30Q146 60 140 116Q80 134 20 116Z'
    svg('ty-jelly', 160, 136, shadow(80, 124, 62, 8)+G(P(jy, 'green', 'gum'), 'gl', 'opacity=".94"')+f'<path d="M36 36Q80 24 124 36Q80 50 36 36Z" fill="#eaffc0" opacity=".7"/>'+eyes(60, 100, 76, 9)+smile(80, 90, 11)+blush(44, 116, 92, 9, '#2b7d1c')+wet(40, 66, 6, 16, 8, .75))
    svg('ty-donut', 170, 170, f'<g filter="url(#crumb)">'+G(f'<path fill-rule="evenodd" d="M85 6a79 79 0 1 0 .1 0zM85 56a29 29 0 1 1 -.1 0z" fill="{f("biscuit","flat")}"/>')+'</g>'+G(f'<path fill-rule="evenodd" d="M85 14Q128 10 146 44Q168 76 150 108Q142 146 104 148Q78 162 50 144Q16 130 20 94Q8 58 38 36Q58 12 85 14zM85 50a35 35 0 1 1 -.1 0z" fill="{f("pink","flat")}"/>')+sprinkles([(50, 44), (76, 28), (112, 32), (134, 62), (140, 96), (116, 128), (82, 140), (48, 124), (32, 92), (36, 62), (96, 40), (128, 110)], 4, 13, 7))
    svg('ty-marsh', 170, 130, shadow(85, 120, 62, 7)+G(P('M14 78Q8 40 40 38Q50 8 86 16Q124 6 134 38Q166 42 158 82Q158 118 122 114Q86 128 52 114Q14 118 14 78Z', 'white'))+eyes(66, 106, 66, 8, 'shut')+smile(86, 80, 8)+blush(48, 124, 82, 10)+wet(54, 34, 12, 6))
    svg('ty-choc', 180, 130, G(P('M8 98Q2 78 34 76Q50 62 90 64Q136 60 148 76Q180 78 172 100Q160 122 90 122Q20 122 8 98Z', 'choc'))+G(P('M60 78Q52 30 70 14Q78 40 84 24Q92 -4 102 20Q108 42 116 28Q132 50 120 80Q90 94 60 78Z', 'choc'))+wet(50, 86, 18, 5, -4, .7)+wet(74, 42, 4, 12, 6, .7)+E(30, 48, 9, 11, 'choc')+E(148, 44, 8, 10, 'choc'))
    svg('ty-pop', 150, 170, shadow(75, 160, 46, 7)+G(P('M36 160L50 60H100L114 160Q75 172 36 160Z', 'grape', 'flat'))+''.join(L(f'M{46+i*9} {150-i*24}L{110-i*5} {138-i*26}', '#ffcb3d', 10) for i in range(4))+G(E(75, 58, 32, 13, 'butter', 'flat'), 'gs')+'<ellipse cx="75" cy="58" rx="24" ry="8" fill="#4d1d92"/>'+G(P(star(75, 30, 22), 'butter')+E(44, 40, 9, 9, 'pink')+E(108, 38, 9, 9, 'mint'), 'gs')+eyes(64, 90, 106, 7)+smile(77, 118, 7, 4))
    svg('tray', 130, 520, f'<g filter="url(#crumb)">'+G(R(6, 6, 118, 508, 30, 'biscuit', 'flat'))+'</g>'+''.join(L(f'M14 {40+i*34}H116', '#b9742f', 3, 'opacity=".28"') for i in range(14))+''.join(L(f'M{36+i*30} 14V506', '#b9742f', 3, 'opacity=".28"') for i in range(3))+G(P('M6 40Q4 6 40 6H92Q126 6 124 42Q122 62 110 46Q100 34 94 56Q84 78 74 48Q64 36 56 50Q46 66 36 48Q26 34 20 52Q8 62 6 40Z', 'pink', 'flat')))
    svg('trayh', 520, 120, f'<g filter="url(#crumb)">'+G(R(6, 8, 508, 106, 30, 'biscuit', 'flat'))+'</g>'+''.join(L(f'M{30+i*34} 16V106', '#b9742f', 3, 'opacity=".28"') for i in range(14))+G(P('M6 36Q6 8 38 8H482Q514 8 514 36Q512 52 500 40Q488 30 480 46Q470 60 460 40H300Q290 58 278 40H150Q140 62 126 40H60Q50 52 40 38Q28 30 20 42Q8 50 6 36Z', 'pink', 'flat')))
    # chocolate river, seamless every 400
    def wave(n, y, a, c, hl):
        p = ' '.join(f'L{x} {y+math.sin(x/400*2*math.pi*3)*a+math.sin(x/400*2*math.pi*5)*a*.35:.1f}' for x in range(0, 401, 8)); q = ' '.join(f'{"M" if x == 0 else "L"}{x} {y+9+math.sin(x/400*2*math.pi*3)*a+math.sin(x/400*2*math.pi*5)*a*.35:.1f}' for x in range(0, 401, 8))
        svg(n, 400, 150, f'<defs><linearGradient id="r" x2="0" y2="1"><stop offset="0" stop-color="{c[0]}"/><stop offset="1" stop-color="{c[1]}"/></linearGradient></defs><path d="M0 150{p}L400 150Z" fill="url(#r)"/>'+f'<path d="{q}" fill="none" stroke="{hl}" stroke-width="6" opacity=".75"/>'+''.join(f'<path d="M{x} {yy}q{w/2} -9 {w} 0" fill="none" stroke="{hl}" stroke-width="5" stroke-linecap="round" opacity=".35"/>' for x, yy, w in ((40, 80, 60), (190, 100, 80), (310, 76, 50), (120, 124, 60), (280, 128, 70))))
    wave('riv-a', 30, 8, ('#8a4722', '#5a2712'), '#e0a070'); wave('riv-b', 26, 9, ('#6e3317', '#3f190b'), '#c98250')
    svg('drop', 40, 50, G(P('M20 4Q38 28 34 38Q28 48 20 48Q12 48 6 38Q2 28 20 4Z', 'choc'), 'gs')); svg('sugar', 90, 84, G(P('M16 60Q2 52 12 36Q12 16 32 20Q48 4 62 20Q84 22 80 44Q86 66 64 66Q42 80 16 60Z', 'white'), 'gl'))
    svg('heart', 60, 56, G(P('M30 50C4 34 2 18 12 9Q23 3 30 15Q37 3 48 9C58 18 56 34 30 50Z', 'pink'), 'gs')); svg('crumb', 30, 28, f'<g filter="url(#crumb)">{P("M4 14Q6 4 16 4Q28 6 26 16Q22 26 12 24Q4 22 4 14Z", "ginger")}</g>')
    for i, c in enumerate(('pink', 'butter', 'mint', 'grape', 'blue')): svg(f'sp-{i}', 40, 18, G(R(2, 2, 36, 14, 7, c, 'ball'), 'gs'))
    svg('num', 70, 56, shadow(36, 33, 30, 20, .25)+G(R(4, 4, 62, 44, 21, 'white', 'flat'), 'gs')+f'<rect x="7" y="7" width="56" height="38" rx="18" fill="none" stroke="#ff4f98" stroke-width="3" stroke-opacity=".75"/>')
    svg('pole', 60, 60, '')
    # sun: a big peppermint with a face
    svg('sun', 230, 230, f'<circle cx="115" cy="115" r="108" fill="#fff6c0" opacity=".6" filter="url(#b8)"/>'+G(''.join(T(P('M115 14Q132 34 127 58H103Q98 34 115 14Z', 'butter' if i % 2 else 'orange'), f'rotate({i*30} 115 115)') for i in range(12)))+G(E(115, 115, 64, 64, 'butter')))
    svg('sunf', 120, 80, eyes(38, 82, 28, 10)+grin(60, 42, 17, 20)+blush(20, 100, 46, 11, '#ff6a2a'))
    svg('sunz', 120, 80, eyes(38, 82, 28, 11, 'joy')+grin(60, 42, 20, 26)+blush(20, 100, 46, 12, '#ff6a2a'))
def icons():
    fr = lambda n, d: svg(n, 72, 72, G(R(4, 4, 64, 64, 18, 'grape', 'ball'), 'gs')+L(d, '#7a3f08', 13)+L(d, '#ffcb3d', 8)+L(d, '#fff3b0', 2.5))
    fr('i-line', 'M16 54L56 18'); fr('i-para', 'M15 18Q36 88 57 18'); fr('i-vee', 'M15 18L36 54L57 18'); fr('i-wave', 'M12 36Q24 -2 36 36T60 36'); fr('i-grow', 'M14 54Q46 54 57 16')
    svg('i-ride', 72, 72, G(P('M16 12Q18 4 28 8L62 30Q68 36 62 42L28 64Q18 68 16 60Z', 'white', 'flat'), 'gs'))
    svg('i-new', 92, 72, G(P('M26 36L4 18Q2 36 4 54ZM66 36L88 18Q90 36 88 54Z', 'mint', 'flat')+E(46, 36, 25, 25, 'pink'), 'gs')+L('M34 28Q46 38 44 56M48 14Q60 28 58 52', '#fff', 5, 'opacity=".8"')+wet(37, 22, 7, 4))
    svg('i-ok', 60, 60, G(E(30, 30, 26, 26, 'mint'), 'gs')+L('M18 31l9 9l16 -18', '#fff', 8))
def bg():
    W, H = 1700, 950; r = random.Random(4)
    s = '''<defs><linearGradient id="sk" x2="0" y2="1"><stop offset="0" stop-color="#8fdcff"/><stop offset=".35" stop-color="#c4ecff"/><stop offset=".62" stop-color="#ffe3f1"/><stop offset=".85" stop-color="#ffc6e0"/></linearGradient><linearGradient id="h1" x2="0" y2="1"><stop offset="0" stop-color="#f3d6ff"/><stop offset="1" stop-color="#e0b6f5"/></linearGradient><linearGradient id="h2" x2="0" y2="1"><stop offset="0" stop-color="#c9f7e4"/><stop offset="1" stop-color="#8fe0c4"/></linearGradient><linearGradient id="h3" x2="0" y2="1"><stop offset="0" stop-color="#ff9cc6"/><stop offset="1" stop-color="#f0659f"/></linearGradient></defs>'''+f'<rect width="{W}" height="{H}" fill="url(#sk)"/>'
    # rainbow of sour belts
    for i, c in enumerate(('#ff8fb8', '#ffc58a', '#fff0a0', '#b5f0c8', '#a8d8ff', '#d0b8ff')): s += f'<circle cx="1180" cy="860" r="{560-i*26}" fill="none" stroke="{c}" stroke-width="27" opacity=".55"/>'
    for _ in range(26): x, y, a = r.uniform(0, W), r.uniform(20, 420), r.uniform(20, 60); s += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{a*1.8:.0f}" ry="{a*.5:.0f}" fill="#fff" opacity=".28" filter="url(#b20)"/>'
    def scoop(x, y, rr, c1, c2): return f'<radialGradient id="g{x}" cx=".36" cy=".26" r=".9"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></radialGradient><path d="M{x-rr} {H}V{y+rr*.8}Q{x-rr} {y-rr*.5} {x} {y-rr*.5}Q{x+rr} {y-rr*.5} {x+rr} {y+rr*.8}V{H}Z" fill="url(#g{x})"/>'
    far = ''.join(scoop(x, y, rr, a, b) for x, y, rr, a, b in ((60, 560, 200, '#fff0fa', '#e8bdf0'), (420, 620, 170, '#fff6e0', '#f5cfe0'), (760, 590, 210, '#e6fff4', '#b9dff0'), (1120, 640, 180, '#fff0fa', '#e2baf0'), (1500, 560, 240, '#fff4dc', '#f7c4dc')))
    drip = lambda x, y, w, c, sd: (lambda q: f'<path d="M{x-w} {y+w*.34}Q{x-w} {y-w*.46} {x} {y-w*.5}Q{x+w} {y-w*.46} {x+w} {y+w*.34}'+''.join(f'q{-w*.05:.0f} {h:.0f} {-w*.125:.0f} {h:.0f}t{-w*.125:.0f} {-h:.0f}' for h in [q.uniform(20, 74) for _ in range(8)])+f'Z" fill="{c}" opacity=".9"/>')(random.Random(sd))
    far += drip(60, 560, 200, '#ff9ccc', 1)+drip(760, 590, 210, '#ffffff', 2)+drip(1500, 560, 240, '#c79cff', 3)+drip(420, 620, 170, '#a9613a', 5)+drip(1120, 640, 180, '#ffe08a', 6)
    s += f'<g opacity=".78">{G(far)}</g>'
    def ridge(y, a, f1, f2, sd): return 'M0 %d' % H + ''.join(f'L{x} {y-math.sin(x/f1+sd)*a-math.sin(x/f2+sd*2)*a*.4:.0f}' for x in range(0, W+20, 20)) + f'L{W} {H}Z'
    s += G(f'<path d="{ridge(735, 42, 210, 90, 1)}" fill="url(#h2)"/>')
    for _ in range(90): x = r.uniform(0, W); y = r.uniform(740, 860); s += L(f'M{x:.0f} {y:.0f}l{r.uniform(-9, 9):.0f} {r.uniform(-7, 7):.0f}', r.choice(['#ffffff', '#ff9cc6', '#ffe88f', '#c79cff']), 6, 'opacity=".8"')
    s += G(f'<path d="{ridge(845, 26, 150, 70, 3)}" fill="url(#h3)"/>')
    for _ in range(80): x = r.uniform(0, W); y = r.uniform(862, 945); s += L(f'M{x:.0f} {y:.0f}l{r.uniform(-10, 10):.0f} {r.uniform(-8, 8):.0f}', r.choice(['#ffffff', '#ffe88f', '#b2f5df', '#97d9ff']), 7, 'opacity=".9"')
    svg('bg-candy', W, H, s)
def tile():
    def use(n, x, y, w, rot=0):
        t = OUT[n]; vw, vh = map(float, re.search(r'viewBox="0 0 (\S+) (\S+)"', t).groups()); return f'<g transform="translate({x} {y}) scale({w/vw}) rotate({rot} {vw/2} {vh/2})">{t.split("</defs>", 1)[1].rsplit("</svg>", 1)[0]}</g>'
    b = use('bg-candy', -170, -30, 960)+use('sun', 20, 14, 130)+use('sunf', 50, 56, 70)+use('cl-joy', 430, 10, 190)+use('ice', 440, 190, 230)
    d = 'M-20 300C80 460 170 470 250 330S440 170 660 330'
    b += ''.join(L(f'M{x} {y}V480', '#ffffff', 12, 'opacity=".8"')+L(f'M{x} {y}V480', '#ff4f98', 12, 'opacity=".5" stroke-dasharray="10 14"') for x, y in ((60, 386), (150, 414), (240, 344), (330, 256), (420, 238), (510, 256), (600, 300)))
    b += L(d, '#7a3f08', 38)+L(d, '#ffb52e', 28)+L(d, '#ffe88f', 20)+L(d, '#c77a1e', 20, 'stroke-dasharray="6 18"')+L(d, '#fff8d0', 5)
    b += T(use('car-c', 0, 62, 128)+use('be-g-happy', 8, -34, 108)+use('mint', 14, 124, 34)+use('mint', 84, 124, 34), 'translate(110 262) rotate(-32 64 100)')
    b += T(use('car-a', 0, 70, 190)+use('be-r-whee', 8, -56, 150)+use('mint', 22, 154, 44)+use('mint', 116, 154, 44), 'translate(228 132) rotate(-31 90 120)')
    b += use('st-got', 456, 120, 104)+use('st-on', 566, 210, 70)+use('gi-joy', 6, 330, 140)+use('riv-b', 0, 436, 340)+use('riv-b', 338, 436, 340)
    svg('tile', 640, 480, b)
for q in (bears, cart, stars, folk, things, icons, bg, tile): q()
OUT.pop('pole')
for n, s in OUT.items(): (D / f'{n}.svg').write_text(s)
print(len(OUT), 'pictures')
