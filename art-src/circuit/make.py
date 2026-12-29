#!/usr/bin/env python3
"""Draws every picture of Circuit Lab: a pressed-tin, lithographed toy town at dusk. Light comes from the top left.
python3 art-src/circuit/make.py [name ...]"""
import math, random, sys
from pathlib import Path
D = Path(__file__).parent; INK = '#131838'
COL = {  # dark, base, light, shine
 'red': ('#7d1420', '#d5322b', '#f2684a', '#ffd9b8'), 'cream': ('#b99a62', '#f3e2b8', '#fff6dc', '#ffffff'), 'brass': ('#6f4312', '#d49a30', '#f7d272', '#fff6cc'),
 'navy': ('#141b45', '#2a3a80', '#4a63b4', '#a9c1f2'), 'teal': ('#0b4a4c', '#1d8e84', '#46c2ac', '#d2fff0'), 'sky': ('#22568c', '#4d9ad6', '#8ccbf2', '#f0fbff'),
 'green': ('#1f5a2c', '#3f9c46', '#80cc62', '#e8ffd0'), 'tin': ('#59627e', '#a3aec4', '#d9e0ea', '#ffffff'), 'pink': ('#96344f', '#e5738a', '#f9a9b0', '#ffe9e4'),
 'orange': ('#8f3a0c', '#e87722', '#ffab4c', '#fff0c8'), 'plum': ('#3b1c50', '#74408f', '#a86dc0', '#f0d8ff'), 'dark': ('#0b0f28', '#1c2450', '#35407c', '#7d8cc8'), 'wood': ('#4d2612', '#8a4b22', '#b9713a', '#f0c48a'), 'gold': ('#a8650a', '#ffc22e', '#ffe88a', '#fffde0')}
DEFS = {}
def fill(c, kind='cyl'):
    if c not in COL: return c
    d, b, l, s = COL[c]; i = f'{kind}-{c}'
    if kind == 'cyl': g = f'<linearGradient id="{i}"><stop offset="0" stop-color="{d}"/><stop offset=".12" stop-color="{b}"/><stop offset=".27" stop-color="{l}"/><stop offset=".33" stop-color="{s}"/><stop offset=".4" stop-color="{l}"/><stop offset=".6" stop-color="{b}"/><stop offset="1" stop-color="{d}"/></linearGradient>'
    elif kind == 'cylv': g = f'<linearGradient id="{i}" x2="0" y2="1"><stop offset="0" stop-color="{d}"/><stop offset=".12" stop-color="{b}"/><stop offset=".25" stop-color="{l}"/><stop offset=".31" stop-color="{s}"/><stop offset=".38" stop-color="{l}"/><stop offset=".6" stop-color="{b}"/><stop offset="1" stop-color="{d}"/></linearGradient>'
    elif kind == 'flat': g = f'<linearGradient id="{i}" x2=".35" y2="1"><stop offset="0" stop-color="{l}"/><stop offset=".35" stop-color="{b}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
    elif kind == 'ball': g = f'<radialGradient id="{i}" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="{s}"/><stop offset=".14" stop-color="{l}"/><stop offset=".55" stop-color="{b}"/><stop offset="1" stop-color="{d}"/></radialGradient>'
    DEFS[i] = g; return f'url(#{i})'
FILT = '''<filter id="em" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/>
<feSpecularLighting in="b" surfaceScale="5" specularConstant=".85" specularExponent="26" lighting-color="#fff2cc" result="s"><feDistantLight azimuth="232" elevation="38"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
<feOffset in="SourceAlpha" dx="-4" dy="-6" result="o"/><feGaussianBlur in="o" stdDeviation="4" result="ob"/><feComposite in="SourceAlpha" in2="ob" operator="out" result="sh"/><feFlood flood-color="#0c1030" flood-opacity=".62"/><feComposite in2="sh" operator="in" result="sh2"/>
<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sh2"/><feMergeNode in="s2"/></feMerge></filter>
<filter id="wear" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="4" seed="SEED" result="n"/><feColorMatrix in="n" values="0 0 0 0 .82  0 0 0 0 .78  0 0 0 0 .7  18 0 0 0 -13.9" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="ch"/>
<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="g"/><feColorMatrix in="g" values="0 0 0 0 .05  0 0 0 0 .06  0 0 0 0 .18  0 .9 0 0 -.42" result="g2"/><feComposite in="g2" in2="SourceAlpha" operator="in" result="gr"/>
<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/><feMergeNode in="ch"/></feMerge></filter>
<filter id="bl4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter><filter id="bl10" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter><filter id="bl22" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="22"/></filter>'''
OUT = {}
def svg(name, w, h, body, wear=True, seed=None):
    s = seed if seed is not None else sum(map(ord, name)) % 90; flt = FILT.replace('-13.9', '-99') if name.startswith('bg') else FILT
    OUT[name] = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{flt.replace("SEED", str(s))}{"".join(DEFS.values())}</defs>' + (f'<g filter="url(#wear)">{body}</g>' if wear else body) + '</svg>'
def P(d, c, sw=4, k='flat', ink=INK, x=''): return f'<path d="{d}" fill="{fill(c, k)}" stroke="{ink}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
def L(d, c, sw=4, x=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
def R(x, y, w, h, r, c, sw=4, k='flat', ink=INK, e=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill(c, k)}" stroke="{ink}" stroke-width="{sw}" {e}/>'
def E(x, y, rx, ry, c, sw=4, k='ball', ink=INK, e=''): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill(c, k)}" stroke="{ink}" stroke-width="{sw}" {e}/>'
def em(*b): return f'<g filter="url(#em)">{"".join(b)}</g>'
def T(b, t): return f'<g transform="{t}">{b}</g>'
def rivet(x, y, r=4.5): return f'<circle cx="{x}" cy="{y+1.2}" r="{r+1}" fill="#0b0f28" opacity=".55"/><circle cx="{x}" cy="{y}" r="{r}" fill="{fill("brass","ball")}"/>'
def riv(*p, r=4.5): return ''.join(rivet(x, y, r) for x, y in p)
def shine(d, o=.6, sw=6): return L(d, '#ffffff', sw, f'opacity="{o}"')
def glow(x, y, r, c='#ffdc6a', o=.8): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" opacity="{o}" filter="url(#bl{22 if r > 40 else 10})"/>'
def star(x, y, r, c, sw=0, n=5, q=.45, a0=-90, ink=INK):
    p = 'M' + 'L'.join(f'{x+math.cos(math.radians(a0+i*180/n))*(r if i%2==0 else r*q):.1f} {y+math.sin(math.radians(a0+i*180/n))*(r if i%2==0 else r*q):.1f}' for i in range(2*n)) + 'Z'; return P(p, c, sw, ink=ink)
def cheeks(x1, x2, y, r=11): return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e8464a" opacity=".6"/>' for x in (x1, x2))
def eyew(x, y, r, lid=0):   # printed eye white; the pupil is drawn by the game
    return f'<ellipse cx="{x}" cy="{y}" rx="{r*.9}" ry="{r}" fill="#fffdf2" stroke="{INK}" stroke-width="4"/>'
def closed(x, y, r, up=False): return L(f'M{x-r} {y}Q{x} {y+(-r if up else r)*1.1} {x+r} {y}', INK, 6)

# ------------------------------------------------------------ lamp people: a glass bulb head on a dressed brass screw
def lamp(name, w, h, top, glass, body, extra_dark='', extra_lit=''):
    for lit in (0, 1):
        i = 'gl1' if lit else 'gl0'
        DEFS['gl0'] = '<radialGradient id="gl0" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#f3f6ff"/><stop offset=".35" stop-color="#b9c4e2"/><stop offset=".8" stop-color="#7786b4"/><stop offset="1" stop-color="#4d5a8c"/></radialGradient>'
        DEFS['gl1'] = '<radialGradient id="gl1" cx=".46" cy=".42" r=".72"><stop offset="0" stop-color="#fffef0"/><stop offset=".4" stop-color="#ffec8e"/><stop offset=".8" stop-color="#ffc638"/><stop offset="1" stop-color="#f09a1e"/></radialGradient>'
        g = f'<path d="{glass}" fill="url(#{i})" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
        svg(f'{name}-{"on" if lit else "off"}', w, h, body + g + top + f'<path d="{SH[name]}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="{.95 if lit else .75}"/>', wear=False)
SH = {'l1': 'M58 92Q62 66 82 56', 'l2': 'M60 100Q60 70 76 60', 'l3': 'M52 104Q54 82 70 70', 'l4': 'M58 76Q66 56 84 52'}
def screw(cx, y, w=44, h=24): return em(R(cx-w/2, y, w, h, 5, 'brass', 3.5, 'cyl')) + L(f'M{cx-w/2+3} {y+8}L{cx+w/2-3} {y+5}M{cx-w/2+3} {y+17}L{cx+w/2-3} {y+14}', '#6f4312', 3)
def boots(cx, y, c='red', s=1): return em(P(f'M{cx-34*s} {y}q-2 -18 14 -18h14v18zM{cx+34*s} {y}q2 -18 -14 -18h-14v18z', c, 4))
def people():
    # 1 conductor boy: blue cap, jacket
    lamp('l1', 200, 250, em(P('M60 52Q58 20 100 18Q142 20 141 52Z', 'navy', 4.5), P('M54 54Q100 40 150 54Q160 64 142 65Q100 54 62 64Q46 64 54 54Z', 'red', 4)) + riv((100, 33), r=6),
      'M100 26C146 26 168 62 164 98C160 128 134 140 130 158H70C66 140 40 128 36 98C32 62 54 26 100 26Z',
      boots(100, 246) + em(P('M66 176h68l8 54q-42 12 -84 0z', 'navy', 4.5), P('M60 182q-26 10 -30 34q8 8 16 2l18 -18zM140 182q26 10 30 34q-8 8 -16 2l-18 -18z', 'navy', 4)) + riv((100, 192), (100, 208), (100, 224)) + screw(100, 154, 58, 24))
    # 2 dancer: pink bow, tutu
    lamp('l2', 200, 250, em(P('M100 30Q66 -2 58 18Q50 44 100 34Q150 44 142 18Q134 -2 100 30Z', 'pink', 4.5), E(100, 32, 12, 11, 'red', 4)),
      'M100 34C140 34 160 70 156 104C152 132 130 142 128 160H72C70 142 48 132 44 104C40 70 60 34 100 34Z',
      L('M84 214V242M116 214V242', INK, 14) + L('M84 214V240M116 214V240', '#f3e2b8', 7) + em(P('M72 246q0 -10 14 -10h8v10zM128 246q0 -10 -14 -10h-8v10z', 'red', 3)) + em(P('M72 176Q30 196 20 218Q36 230 52 220Q66 234 82 222Q100 236 118 222Q134 234 148 220Q164 230 180 218Q170 196 128 176Z', 'pink', 4.5), P('M74 170h52l-4 20h-44z', 'red', 4)) + L('M32 214Q60 194 80 188M168 214Q140 194 120 188M100 190V222', '#fff', 3, 'opacity=".6"') + screw(100, 156, 54, 22))
    # 3 granny: silver bun, shawl, wide
    lamp('l3', 200, 250, em(E(100, 26, 26, 20, 'tin', 4.5), P('M46 78Q52 36 100 36Q148 36 154 78Q128 52 100 56Q72 52 46 78Z', 'tin', 4.5)) + L('M66 60Q84 44 98 50M134 60Q118 44 104 50M88 20Q100 14 112 22', '#59627e', 3.5),
      'M100 40C148 40 170 72 166 106C162 134 136 142 132 160H68C64 142 38 134 34 106C30 72 52 40 100 40Z',
      em(P('M58 178Q34 214 36 244H164Q166 214 142 178Z', 'plum', 4.5), P('M54 176Q100 206 146 176L158 206Q100 236 42 206Z', 'green', 4)) + ''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="#ffe88a"/>' for x, y in ((66, 199), (100, 209), (134, 199))) + L('M44 240H156', '#ffc22e', 4) + screw(100, 156, 60, 22))
    # 4 tall fellow: top hat, bow tie, striped trousers
    lamp('l4', 200, 270, em(P('M68 4h64l-5 44h-54z', 'dark', 4.5, 'cyl'), P('M46 48q54 -14 108 0q4 12 -10 12q-44 -10 -88 0q-14 0 -10 -12z', 'dark', 4), P('M72 34h56l-2 13h-52z', 'red', 3)),
      'M100 46C136 46 154 72 152 102C150 134 128 150 126 170H74C72 150 50 134 48 102C46 72 64 46 100 46Z',
      em(P('M76 206h22v56h-28zM124 206h-22v56h28z', 'cream', 4)) + L('M82 212L79 256M90 212L88 258M118 212L121 256M110 212L112 258', '#d5322b', 4) + em(P('M58 266q0 -13 18 -13h20v13zM142 266q0 -13 -18 -13h-20v13z', 'dark', 3.5), P('M70 186h60l4 30h-68z', 'teal', 4.5)) + em(P('M100 194L74 182V208ZM100 194L126 182V208Z', 'red', 4), E(100, 195, 7, 7, 'gold', 3)) + screw(100, 166, 54, 20))
    # faces, 120 x 80, laid over the glass by the game
    ey = lambda x, k=0: f'<ellipse cx="{x}" cy="30" rx="8" ry="11" fill="{INK}"/><circle cx="{x-2.5}" cy="25" r="3.6" fill="#fff"/>' + L(f'M{x-9} 16l-5 -5M{x} 14v-7M{x+9} 16l5 -5', INK, 2.5)
    ch = lambda o=.7: f'<ellipse cx="16" cy="48" rx="12" ry="9" fill="#ff5a4e" opacity="{o}"/><ellipse cx="104" cy="48" rx="12" ry="9" fill="#ff5a4e" opacity="{o}"/>'
    F = lambda n, b: svg(n, 120, 80, b, wear=False)
    F('f-smile', ch() + ey(38) + ey(82) + L('M44 50Q60 66 76 50', INK, 5))
    F('f-blink', ch() + closed(38, 30, 11) + closed(82, 30, 11) + L('M44 50Q60 66 76 50', INK, 5))
    F('f-grin', ch(.85) + closed(38, 34, 12, True) + closed(82, 34, 12, True) + f'<path d="M36 46Q60 54 84 46Q82 76 60 76Q38 76 36 46Z" fill="#8d1626" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M41 50Q60 57 79 50L78 57Q60 63 42 57Z" fill="#fff"/><ellipse cx="60" cy="71" rx="13" ry="6" fill="#ff7a70"/>')
    F('f-sleep', ch(.28) + closed(38, 32, 12) + closed(82, 32, 12) + L('M28 40l-4 5M38 45v6M48 40l4 5M72 40l-4 5M82 45v6M92 40l4 5', INK, 2.5) + f'<ellipse cx="60" cy="58" rx="6" ry="7" fill="{INK}"/>')
    F('f-wow', ch(.6) + ''.join(f'<ellipse cx="{x}" cy="28" rx="14" ry="17" fill="#fff" stroke="{INK}" stroke-width="4"/><circle cx="{x+1}" cy="29" r="5" fill="{INK}"/>' for x in (36, 84)) + f'<ellipse cx="60" cy="63" rx="9" ry="12" fill="#8d1626" stroke="{INK}" stroke-width="4"/>')
    F('f-burnt', L('M28 22l20 18M48 22l-20 18M72 22l20 18M92 22l-20 18', INK, 6) + L('M38 60q7 -8 14 0t14 0t14 0', INK, 5) + '<ellipse cx="22" cy="58" rx="13" ry="8" fill="#141830" opacity=".45"/><ellipse cx="92" cy="10" rx="14" ry="7" fill="#141830" opacity=".35"/>')
    F('f-peek', ch(.35) + closed(38, 32, 12) + ey(82) + L('M50 56h20', INK, 5))

# ------------------------------------------------------------ parts
def parts():
    # battery barrel, + on the right
    b = em(R(4, 52, 16, 36, 5, 'brass', 4, 'cylv'), R(196, 44, 20, 52, 6, 'brass', 4, 'cylv')) + em(R(18, 22, 180, 96, 16, 'red', 5, 'cylv'))
    b += em(R(18, 22, 40, 96, 14, 'navy', 5, 'cylv')) + L('M64 24V116M72 24V116M182 26V114', '#f7d272', 4) + L('M28 70h20', '#fff', 8) + L('M178 70h-1', '#fff', 1) + riv((26, 32), (26, 108), (190, 32), (190, 108))
    svg('bat', 220, 140, b)
    for n, eyes in (('med-off', closed(36, 44, 10) + closed(76, 44, 10)), ('med-on', ''.join(f'<ellipse cx="{x}" cy="40" rx="9" ry="12" fill="#fff" stroke="{INK}" stroke-width="3.5"/><circle cx="{x+1}" cy="42" r="5" fill="{INK}"/>' for x in (38, 74))), ('med-hot', L('M28 32l16 8l-16 8M84 32l-16 8l16 8', INK, 5))):
        svg(n, 112, 112, em(E(56, 56, 50, 50, 'brass', 4.5)) + f'<circle cx="56" cy="56" r="39" fill="#fff3d2" stroke="{INK}" stroke-width="3"/>' + f'<circle cx="24" cy="58" r="7" fill="#e8464a" opacity=".5"/><circle cx="88" cy="58" r="7" fill="#e8464a" opacity=".5"/>' + eyes, wear=False)
    for n, c, d in (('plus', 'red', 'M28 14V42M14 28H42'), ('minus', 'navy', 'M14 28H42')): svg(n, 56, 56, em(E(28, 28, 24, 24, c, 4)) + L(d, '#fff', 8), wear=False)
    # tortoise resistor: a coil for a shell
    for n in ('tort', 'tort-hot'):
        hot = n != 'tort'; b = em(P('M58 128q-4 22 6 28h24q4 -10 -2 -28zM150 128q-4 22 6 28h24q4 -10 -2 -28z', 'green', 4.5), P('M28 118Q10 122 6 112Q22 110 32 100Z', 'green', 4)) + em(P('M184 104Q196 66 222 66Q250 70 246 98Q242 122 210 126Q196 130 186 126Z', 'green', 4.5))
        b += em(P('M26 124Q24 38 110 34Q196 38 196 124Q110 142 26 124Z', 'wood' if not hot else 'orange', 5))
        for i, x in enumerate((54, 82, 110, 138, 166)): h = 44+abs(x-110)*.32+abs(x-110)**2*.0045; b += L(f'M{x-6} {h}Q{x-16} 88 {x-2} 130', INK, 14) + L(f'M{x-6} {h}Q{x-16} 88 {x-2} 130', '#f7d272' if not hot else '#fff0a0', 8) + L(f'M{x-9} {h+8}Q{x-15} 70 {x-13} 86', '#fff', 3, 'opacity=".8"')
        b += em(P('M20 120Q110 144 202 120L200 134Q110 156 22 134Z', 'cream', 4))
        b += (closed(212, 90, 7) + closed(232, 90, 7) + '<ellipse cx="222" cy="106" rx="4" ry="5" fill="#131838"/>' if not hot else L('M206 84l10 5l-10 5M238 84l-10 5l10 5', INK, 4) + L('M214 108q8 -7 16 0', INK, 4) + '<path d="M246 58q-10 14 0 18q10 -4 0 -18z" fill="#8ccbf2" stroke="#131838" stroke-width="3"/>') + '<circle cx="204" cy="102" r="6" fill="#e8464a" opacity=".5"/>'
        svg(n, 256, 164, b)
    svg('plate', 120, 60, em(P('M12 6h96q8 8 0 24q8 16 0 24h-96q-8 -8 0 -24q-8 -16 0 -24z', 'cream', 4.5)) + riv((16, 30), (104, 30), r=4), seed=3)
    # knife switch
    svg('sw-base', 220, 90, em(R(16, 22, 188, 56, 16, 'teal', 5, 'cylv')) + L('M34 34H186M34 66H186', '#f7d272', 3) + em(R(26, 10, 34, 62, 8, 'brass', 4, 'cyl'), R(160, 10, 34, 62, 8, 'brass', 4, 'cyl')) + riv((110, 50), (84, 50), (136, 50)))
    svg('sw-arm', 210, 70, em(P('M20 22h140v24h-140q-12 -12 0 -24z', 'brass', 4.5, 'cylv')) + em(E(178, 34, 28, 28, 'red', 5)) + '<ellipse cx="170" cy="24" rx="9" ry="6" fill="#fff" opacity=".85"/>' + riv((26, 34), r=7), wear=False)
    # fan, merry-go-round, music box
    svg('fan', 200, 220, em(P('M62 212q0 -22 26 -24l4 -60h16l4 60q26 2 26 24z', 'red', 4.5)) + em(f'<path fill-rule="evenodd" d="M100 10a88 88 0 1 0 .1 0zM100 26a72 72 0 1 1 -.1 0z" fill="{fill("brass","flat")}" stroke="{INK}" stroke-width="4.5"/>') + '<circle cx="100" cy="98" r="71" fill="#131838" opacity=".55"/>' + riv((100, 18), (100, 178), (20, 98), (180, 98), (43, 41), (157, 41), (43, 155), (157, 155)))
    svg('fan-bl', 140, 140, em(''.join(T(P('M70 64Q40 50 44 20Q60 0 84 12Q92 36 74 64Z', c, 4), f'rotate({a} 70 70)') for a, c in ((0, 'sky'), (90, 'cream'), (180, 'sky'), (270, 'cream')))) + em(E(70, 70, 17, 17, 'red', 4)), wear=False)
    svg('fan-face', 60, 40, ''.join(f'<circle cx="{x}" cy="14" r="8" fill="#fff" stroke="{INK}" stroke-width="3"/><circle cx="{x+1}" cy="15" r="4" fill="{INK}"/>' for x in (18, 42)) + L('M20 28Q30 38 40 28', INK, 4), wear=False)
    tri = ''.join(P(f'M100 14Q{20+i*20} 40 {8+i*23} 82L{31+i*23} 82Q{40+i*20} 40 100 14Z', 'red' if i % 2 == 0 else 'cream', 3) for i in range(8))
    svg('mg-top', 200, 116, em(tri) + em(''.join(P(f'M{6+i*23.5} 80h23.5q0 24 -11.7 24t-11.7 -24z', 'teal' if i % 2 else 'gold', 3) for i in range(8))) + em(P('M100 18V2l22 7l-22 8', 'gold', 3)) + riv(*[(6+i*23.5, 80) for i in range(9)]), wear=False)
    svg('mg-base', 200, 66, em(P('M8 20Q100 -8 192 20L186 48Q100 76 14 48Z', 'navy', 4.5)) + '<ellipse cx="100" cy="20" rx="88" ry="15" fill="#f3e2b8" stroke="#131838" stroke-width="3"/><ellipse cx="100" cy="20" rx="60" ry="9" fill="none" stroke="#d5322b" stroke-width="4"/>' + ''.join(star(26+i*37, 45+(5 if i in (1, 2, 3) else 0), 8, '#ffc22e') for i in range(5)))
    for n, c, m in (('horse-a', 'cream', 'red'), ('horse-b', 'sky', 'cream'), ('horse-c', 'pink', 'navy')):
        svg(n, 110, 120, L('M54 0V120', '#6f4312', 9) + L('M53 0V120', '#f7d272', 4) + em(P('M28 60Q18 54 16 70Q12 82 6 84Q18 90 26 78Q30 90 24 104L34 108Q42 96 42 86H66Q70 98 82 106L90 98Q80 88 80 74Q86 62 86 48L100 54L106 46L92 26L88 16L82 26Q66 34 62 54Z', c, 4)) + em(P('M44 54h22l2 18h-26z', m, 3), P('M82 24Q64 26 60 52Q70 50 78 40Z', m, 3)) + f'<circle cx="90" cy="36" r="3.5" fill="{INK}"/>', wear=False)
    svg('mb-box', 200, 130, em(P('M14 40h172l-8 80h-156z', 'plum', 5)) + L('M26 50H174M30 110H170', '#ffc22e', 4) + star(56, 80, 16, '#ffc22e') + star(144, 80, 16, '#ffc22e') + L('M100 62q-22 18 0 36q22 -18 0 -36z', '#ffc22e', 4) + em(P('M10 28h180v16h-180z', 'brass', 4, 'cylv'), E(100, 28, 44, 11, 'cream', 4, 'flat')) + riv((22, 58), (178, 58), (32, 112), (168, 112)))
    svg('mb-girl', 130, 170, L('M65 106V166', INK, 9) + L('M65 106V166', '#f3e2b8', 4) + em(P('M65 84Q18 92 8 112Q24 124 38 114Q52 126 65 116Q78 126 92 114Q106 124 122 112Q112 92 65 84Z', 'sky', 4), P('M52 60h26l-4 32h-18z', 'navy', 4)) + L('M54 64Q20 50 44 10M76 64Q110 50 86 10', INK, 11) + L('M54 64Q20 50 44 10M76 64Q110 50 86 10', '#ffe0bd', 6) + em(E(65, 42, 20, 20, '#ffe0bd', 4), P('M44 40Q44 18 65 18Q86 18 86 40Q76 28 65 30Q54 28 44 40Z', 'wood', 4), E(65, 14, 9, 8, 'wood', 3.5)) + closed(57, 43, 4) + closed(73, 43, 4) + L('M61 52q4 4 8 0', '#d5322b', 3) + '<circle cx="51" cy="50" r="4" fill="#e8464a" opacity=".5"/><circle cx="79" cy="50" r="4" fill="#e8464a" opacity=".5"/>', wear=False)
    # pegs, sparks and small bits
    svg('peg', 60, 60, '<ellipse cx="33" cy="36" rx="23" ry="21" fill="#060920" opacity=".55" filter="url(#bl4)"/>' + em(E(30, 29, 21, 21, 'brass', 3.5)) + '<circle cx="30" cy="29" r="11" fill="#6f4312" stroke="#131838" stroke-width="2"/>' + L('M23 24l14 11', '#f7d272', 4) + '<ellipse cx="22" cy="17" rx="6" ry="3.5" fill="#fff" opacity=".9"/>', wear=False)
    DEFS['halo'] = '<radialGradient id="halo"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".25" stop-color="#ffd85a" stop-opacity=".6"/><stop offset=".6" stop-color="#ffb43a" stop-opacity=".18"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>'
    svg('halo', 200, 200, '<circle cx="100" cy="100" r="100" fill="url(#halo)"/>', wear=False)
    svg('bead', 48, 48, glow(24, 24, 13, '#ffd23e', .9) + '<circle cx="24" cy="24" r="8" fill="#fffbe0"/>' + star(24, 24, 20, '#fff6b8', 0, 4, .22), wear=False)
    svg('spark', 72, 72, star(36, 36, 33, '#ffc22e', 4, 8, .42, 10) + star(36, 36, 17, '#fffbe0', 0, 8, .45), wear=False)
    svg('smoke', 100, 90, em(P('M20 74Q0 70 8 52Q0 34 22 30Q30 6 54 14Q78 6 82 32Q102 40 92 60Q90 80 66 74Q42 86 20 74Z', 'tin', 4)) + L('M34 52q-6 -14 10 -16M58 48q14 -10 18 6', '#59627e', 4), wear=False)
    svg('heart', 64, 60, em(P('M32 54C4 36 2 20 12 10Q24 2 32 16Q40 2 52 10C62 20 60 36 32 54Z', 'red', 4)), wear=False)
    svg('note', 60, 76, em(P('M22 58V14L52 6V48', 'none', 0), E(14, 60, 12, 9, 'gold', 3.5), E(44, 50, 12, 9, 'gold', 3.5)) + L('M24 58V16L54 8V48', INK, 9) + L('M24 58V16L54 8V48', '#ffc22e', 4), wear=False)
    svg('zed', 50, 50, L('M10 10H38L12 40H40', INK, 12) + L('M10 10H38L12 40H40', '#d9e0ea', 6), wear=False)
    svg('pup', 40, 40, f'<circle cx="20" cy="20" r="16" fill="#2a6fb8" stroke="{INK}" stroke-width="4"/><circle cx="20" cy="20" r="8.5" fill="{INK}"/><circle cx="14" cy="13" r="5" fill="#fff"/>', wear=False)

# ------------------------------------------------------------ the locals
def locals_():
    # robot, facing us. Eyes are holes for pupils (game draws them at EYES below)
    def ro(n, eyes, mouth, lamp_on=False, dy=0):
        b = '<ellipse cx="170" cy="470" rx="120" ry="16" fill="#060920" opacity=".5" filter="url(#bl4)"/>'
        b += em(P('M88 470q-6 -36 30 -40h26v40zM252 470q6 -36 -30 -40h-26v40z', 'red', 5), R(112, 380, 34, 58, 8, 'tin', 5, 'cyl'), R(194, 380, 34, 58, 8, 'tin', 5, 'cyl')) + L('M112 398h34M112 414h34M194 398h34M194 414h34', INK, 3)
        b += em(P('M72 214h196l14 172q-112 26 -224 0z', 'sky', 6, 'cyl')) + L('M84 228H256M72 368Q170 390 268 368', '#f7d272', 5) + L('M84 262q14 6 8 18t4 20q8 10 -2 20M256 262q-14 6 -8 18t-4 20q-8 10 2 20', '#d5322b', 5) + star(170, 354, 11, '#d5322b', 2.5) + riv((86, 244), (254, 244), (76, 356), (264, 356), (170, 238))
        b += em(R(104, 256, 132, 84, 14, 'cream', 5)) + f'<path d="M116 322a54 54 0 0 1 108 0z" fill="#fff" stroke="{INK}" stroke-width="4"/>' + L('M122 312l10 4M136 288l8 9M170 272v11M204 288l-8 9M218 312l-10 4', INK, 4) + ''.join(f'<path d="M{x} 322h14v10h-14z" fill="{c}"/>' for x, c in ((122, '#3f9c46'), (142, '#ffc22e'), (184, '#e87722'), (204, '#d5322b')))
        b += em(R(140, 184, 60, 36, 6, 'tin', 5, 'cyl')) + L('M140 196h60M140 208h60', INK, 3)
        b += em(E(48, 122, 20, 28, 'red', 5), E(292, 122, 20, 28, 'red', 5)) + em(P('M56 74Q58 44 92 42H248Q282 44 284 74V166Q282 194 248 196H92Q58 194 56 166Z', 'sky', 6, 'cyl')) + riv((74, 62), (266, 62), (74, 178), (266, 178))
        b += em(P('M150 44q0 -22 20 -22t20 22z', 'brass', 4.5)) + em(E(170, 14, 13, 13, 'gold' if lamp_on else 'red', 4))
        b += em(P('M84 78h172q10 40 0 74h-172q-10 -34 0 -74z', 'cream', 4.5)) + cheeks(92, 248, 142, 14) + eyes + mouth
        svg(n, 340, 490, b)
    ring = ''.join(em(E(x, 106, 31, 31, 'brass', 4.5)) + f'<circle cx="{x}" cy="106" r="22" fill="#fffdf2" stroke="{INK}" stroke-width="4"/>' for x in (126, 214))
    shut = ''.join(em(E(x, 106, 31, 31, 'brass', 4.5)) + f'<circle cx="{x}" cy="106" r="22" fill="#8ccbf2" stroke="{INK}" stroke-width="4"/>' + L(f'M{x-22} 108Q{x} 122 {x+22} 108', INK, 5) for x in (126, 214))
    grille = f'<rect x="126" y="152" width="88" height="22" rx="8" fill="#131838"/>'
    ro('ro-idle', ring, grille + L('M140 163h60', '#f3e2b8', 5) + L('M150 154v18M170 154v18M190 154v18', '#f3e2b8', 4))
    ro('ro-sleep', shut, grille + L('M156 163h28', '#f3e2b8', 5))
    ro('ro-happy', ring, f'<path d="M116 148Q170 160 224 148Q220 188 170 188Q120 188 116 148Z" fill="#8d1626" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>' + '<path d="M122 153Q170 164 218 153L215 164Q170 172 125 164Z" fill="#fff"/>', True)
    ro('ro-zap', ''.join(em(E(x, 106, 33, 33, 'brass', 4.5)) + f'<circle cx="{x}" cy="106" r="24" fill="#fff6a0" stroke="{INK}" stroke-width="4"/>' + L(f'M{x-10} 96l20 20M{x+10} 96l-20 20', INK, 6) for x in (126, 214)), f'<rect x="120" y="148" width="100" height="32" rx="10" fill="#fff" stroke="{INK}" stroke-width="5"/>' + L('M122 164h12l6 -10l10 20l10 -20l10 20l10 -20l10 20l10 -20l6 10h12', '#d5322b', 5), True)
    svg('ro-arm', 90, 210, em(E(45, 34, 28, 28, 'red', 5)) + em(R(28, 48, 34, 90, 12, 'tin', 5, 'cyl')) + L('M28 74h34M28 92h34M28 110h34', INK, 3) + em(P('M24 136h42q8 14 4 30q14 8 10 30q-14 8 -22 -6l-6 -16h-14l-6 16q-8 14 -22 6q-4 -22 10 -30q-4 -16 4 -30z', 'red', 5)))
    svg('key', 130, 90, em(R(52, 38, 26, 50, 6, 'brass', 4, 'cyl')) + em(f'<path fill-rule="evenodd" d="M65 44Q52 4 26 8Q2 14 6 32Q14 54 65 48Q116 54 124 32Q128 14 104 8Q78 4 65 44zM44 34Q24 40 20 28Q22 18 34 20Q44 24 44 34zM86 34Q106 40 110 28Q108 18 96 20Q86 24 86 34z" fill="{fill("brass","flat")}" stroke="{INK}" stroke-width="4.5"/>'), wear=False)
    # tin bird: a proud songbird on a rocker stand with a wind-up key in the back
    def bi(n, beak, lid=False, up=False):
        b = '<ellipse cx="180" cy="452" rx="120" ry="14" fill="#060920" opacity=".5" filter="url(#bl4)"/>'
        b += em(P('M96 430Q180 460 264 430Q270 450 254 452H106Q90 450 96 430Z', 'wood', 5)) + L('M156 364V436M196 364V438', INK, 14) + L('M156 364V436M196 364V438', '#e87722', 8) + L('M156 438l-22 4M196 440l24 2M156 438l14 6', '#e87722', 9)
        for i, (c, a) in enumerate((('red', -14), ('gold', 0), ('teal', 13))): b += em(T(P('M236 270Q300 250 340 180Q350 160 352 196Q340 290 246 312Z', c, 5), f'rotate({a} 236 290)'))
        b += em(P('M70 190Q40 300 110 356Q180 398 250 344Q290 300 262 240Q230 200 214 150Q210 90 150 78Q88 82 74 140Q70 165 70 190Z', 'teal', 6, 'cyl'))
        b += em(P('M74 210Q60 300 116 346Q160 372 200 352Q150 320 142 262Q136 214 96 200Q80 198 74 210Z', 'cream', 4.5)) + ''.join(L(f'M{84+i%3*26+(i//3%2)*13} {236+i//3*28}q9 14 18 0', '#d5322b', 4) for i in range(11) if (i != 2 and i != 5))
        b += em(P('M96 84Q86 40 110 30Q112 52 122 56Q118 24 144 14Q142 44 146 56Q160 30 178 34Q162 58 158 82Z', 'red', 4.5))
        w = 'M160 236Q230 206 280 256Q286 276 262 280Q268 300 240 302Q240 322 210 318Q160 300 160 236Z'
        b += T(em(P(w, 'red', 5.5)) + L('M184 246Q226 238 262 262M182 266Q216 262 246 284M188 286Q206 288 220 300', '#ffc22e', 5), 'rotate(-62 176 246) translate(-6 6)' if up else 'rotate(0)')
        b += beak + (f'<circle cx="128" cy="138" r="25" fill="{COL["teal"][2]}" stroke="{INK}" stroke-width="5"/>' + L('M103 140Q128 158 153 140', INK, 5) if lid else em(E(128, 138, 30, 30, 'gold', 4.5)) + f'<circle cx="128" cy="138" r="22" fill="#fffdf2" stroke="{INK}" stroke-width="4"/>') + '<circle cx="118" cy="182" r="14" fill="#e8464a" opacity=".6"/>'
        svg(n, 370, 470, b + riv((226, 330), (118, 338)))
    shutb = em(P('M80 142Q30 150 12 172Q50 186 84 176Z', 'orange', 5)) + L('M18 172Q50 166 82 162', INK, 4)
    openb = f'<path d="M78 150L30 168L82 186Z" fill="#8d1626" stroke="{INK}" stroke-width="4"/>' + em(P('M80 134Q36 122 12 132Q36 158 82 160Z', 'orange', 5), P('M82 174Q50 178 34 200Q62 206 88 192Z', 'orange', 5))
    bi('bi-idle', shutb); bi('bi-sing', openb, up=True); bi('bi-sleep', shutb, lid=True)
    # small bird and cat: pick up and put anywhere
    def chick(n, wing, eye):
        svg(n, 170, 150, em(P('M104 78Q150 60 162 40Q164 80 120 104Z', 'gold', 4.5)) + L('M66 124v16M84 126v16M58 142h14M76 144h16', '#e87722', 6) + em(P('M20 66Q22 26 62 24Q96 26 104 62Q124 84 110 110Q84 134 50 124Q22 110 20 66Z', 'gold', 5)) + em(P(wing, 'red', 4.5)) + em(P('M24 62L2 74L26 84Z', 'orange', 4)) + em(P('M56 26Q50 6 64 4Q64 14 72 10Q74 20 68 28Z', 'red', 4)) + eye + '<circle cx="42" cy="86" r="8" fill="#e8464a" opacity=".6"/>', wear=False)
    ed = f'<circle cx="48" cy="60" r="12" fill="#fff" stroke="{INK}" stroke-width="4"/><circle cx="45" cy="61" r="6" fill="{INK}"/>'
    chick('ck-sit', 'M66 72Q104 66 116 92Q96 112 72 100Q60 88 66 72Z', ed); chick('ck-up', 'M66 84Q70 30 112 10Q126 50 104 88Q84 104 66 84Z', ed); chick('ck-zap', 'M66 84Q70 30 112 10Q126 50 104 88Q84 104 66 84Z', L('M38 52l18 16M56 52l-18 16', INK, 6))
    def cat(n, eye, tail, mouth=''):
        svg(n, 200, 190, em(P(tail, 'dark', 5)) + em(P('M66 96Q40 130 44 178H150Q158 130 134 96Z', 'dark', 5)) + em(P('M46 74Q40 40 44 14L74 32Q100 24 126 32L156 14Q160 40 154 74Q150 112 100 114Q50 112 46 74Z', 'dark', 5)) + '<path d="M52 26l14 9l-14 9zM148 26l-14 9l14 9z" fill="#e5738a"/>' + em(P('M78 178q-4 -44 22 -46q26 2 22 46z', 'cream', 4)) + eye + f'<path d="M94 78h12l-6 7z" fill="#e5738a" stroke="{INK}" stroke-width="2"/>' + L('M100 85Q92 96 84 88M100 85Q108 96 116 88', '#f3e2b8', 3.5) + L('M60 82l-30 -5M60 90l-28 5M140 82l30 -5M140 90l28 5', '#a9c1f2', 2.5) + mouth + L('M76 116Q100 128 124 116', '#d5322b', 9) + riv((100, 124), r=7), wear=False)
    ce = ''.join(f'<ellipse cx="{x}" cy="62" rx="15" ry="14" fill="#ffd94a" stroke="{INK}" stroke-width="3.5"/><ellipse cx="{x}" cy="62" rx="4.5" ry="11" fill="{INK}"/><circle cx="{x-4}" cy="56" r="3.5" fill="#fff"/>' for x in (76, 124))
    tl = 'M146 172Q190 172 184 130Q178 104 192 92Q200 118 198 140Q196 186 146 184Z'
    cat('cat', ce, tl); cat('cat-purr', L('M62 64Q76 50 90 64M110 64Q124 50 138 64', '#ffd94a', 6), 'M146 172Q182 176 178 150Q190 140 196 154Q196 188 146 184Z'); cat('cat-zap', ''.join(f'<circle cx="{x}" cy="62" r="19" fill="#fff" stroke="{INK}" stroke-width="3.5"/><circle cx="{x}" cy="62" r="4" fill="{INK}"/>' for x in (76, 124)), 'M146 172Q176 166 160 134L176 136L166 112L184 118L178 88L196 100Q206 150 188 170Q170 186 146 184Z', f'<ellipse cx="100" cy="98" rx="8" ry="9" fill="#8d1626" stroke="{INK}" stroke-width="3"/>')
    # tin tulips and a wind-up mouse
    for n, c in (('fl-a', 'red'), ('fl-b', 'gold'), ('fl-c', 'pink')):
        svg(n, 90, 150, L('M45 146V70', INK, 12) + L('M45 146V70', '#3f9c46', 6) + em(P('M45 142Q8 136 6 92Q36 98 45 142Z', 'green', 4), P('M45 132Q80 124 84 86Q54 92 45 132Z', 'green', 4)) + em(P('M14 22Q26 34 31 30Q38 14 45 6Q52 14 59 30Q64 34 76 22Q84 74 45 76Q6 74 14 22Z', c, 4.5)) + L('M31 32Q30 52 36 64M59 32Q60 52 54 64', INK, 3, 'opacity=".55"'))
    svg('mouse', 190, 120, L('M150 86Q186 90 184 62Q182 48 170 54', INK, 11) + L('M150 86Q186 90 184 62Q182 48 170 54', '#e5738a', 5) + em(P('M6 92Q30 40 84 34Q150 30 158 92Q160 102 146 102H20Q8 102 6 92Z', 'tin', 5, 'cyl'), E(66, 36, 20, 22, 'pink', 4.5)) + em(E(46, 102, 14, 14, 'red', 4), E(128, 102, 14, 14, 'red', 4)) + f'<circle cx="38" cy="70" r="9" fill="#fff" stroke="{INK}" stroke-width="3"/><circle cx="35" cy="71" r="4.5" fill="{INK}"/><circle cx="8" cy="88" r="7" fill="#d5322b" stroke="{INK}" stroke-width="3"/>' + L('M20 92l-14 14M28 94l-8 16', INK, 2.5) + L('M84 98Q104 60 146 70', '#d5322b', 4))
    # moon
    for n in ('moon', 'moon-on'):
        on = n != 'moon'; svg(n, 220, 220, em(P('M128 26Q56 26 46 104Q48 186 128 194Q160 194 182 172Q122 166 112 118Q108 66 164 42Q150 28 128 26Z', 'gold' if on else 'cream', 5)) + (closed(78, 100, 12) if not on else f'<ellipse cx="78" cy="96" rx="9" ry="13" fill="{INK}"/><circle cx="75" cy="90" r="4" fill="#fff"/>') + L('M92 134Q84 148 70 142' if on else 'M90 138Q82 140 76 136', INK, 5) + '<circle cx="66" cy="122" r="10" fill="#e8464a" opacity=".45"/>' + riv((130, 40), (124, 180)))
    # zeppelin, train, street lamp
    svg('zep', 330, 190, em(P('M262 60L322 22L314 92L262 86Z', 'navy', 5), P('M262 96L322 140L268 122Z', 'navy', 5)) + em(P('M10 78Q30 18 140 14Q250 18 292 78Q250 136 140 140Q30 136 10 78Z', 'red', 6)) + f'<path d="M12 78Q120 58 290 78Q250 100 140 104Q40 100 12 78Z" fill="#f3e2b8" opacity=".95"/>' + L('M12 78Q30 24 140 18M140 14V140M70 24Q50 78 70 130M210 24Q234 78 210 130', INK, 2.5, 'opacity=".55"') + star(140, 82, 20, '#d5322b') + em(P('M92 142h96l-14 34h-68z', 'brass', 5)) + ''.join(f'<circle cx="{x}" cy="157" r="9" fill="#ffe88a" stroke="{INK}" stroke-width="3"/>' for x in (118, 142, 166)) + shine('M50 44Q90 26 130 26', .8, 8))
    def wheel(x, y, r=22): return em(E(x, y, r, r, 'red', 4.5)) + f'<circle cx="{x}" cy="{y}" r="{r*.45}" fill="{COL["brass"][2]}" stroke="{INK}" stroke-width="3"/>'
    svg('tr-eng', 300, 220, em(R(30, 70, 100, 110, 8, 'green', 5)) + em(P('M18 58h124v18h-124z', 'red', 5)) + f'<rect x="48" y="90" width="62" height="42" rx="8" fill="#22568c" stroke="{INK}" stroke-width="4"/>' + em(R(124, 92, 140, 84, 30, 'green', 5, 'cylv')) + L('M160 94V174M210 94V174', '#ffc22e', 6) + em(P('M206 92v-30h-10l6 -26h40l6 26h-10v30z', 'red', 5, 'cyl'), P('M150 92q0 -26 18 -26t18 26z', 'brass', 4)) + em(P('M262 186l34 22h-44z', 'brass', 4), R(22, 172, 246, 18, 6, 'navy', 4)) + em(E(266, 126, 16, 20, 'gold', 4.5)) + wheel(60, 192, 26) + wheel(140, 196) + wheel(192, 196) + wheel(240, 196) + f'<circle cx="238" cy="124" r="1" fill="none"/>')
    svg('tr-face', 60, 50, f'<circle cx="16" cy="18" r="11" fill="#fff" stroke="{INK}" stroke-width="3.5"/><circle cx="44" cy="18" r="11" fill="#fff" stroke="{INK}" stroke-width="3.5"/><circle cx="19" cy="19" r="5" fill="{INK}"/><circle cx="47" cy="19" r="5" fill="{INK}"/>' + L('M18 36Q32 48 46 34', INK, 4), wear=False)
    svg('tr-w1', 220, 180, em(P('M14 30h192l-8 104h-176z', 'sky', 5)) + ''.join(f'<path d="M{36+i*52} 96v-26q18 -20 36 0v26z" fill="#ffe88a" stroke="{INK}" stroke-width="4"/>' for i in range(3)) + em(P('M4 22Q110 0 216 22V36H4Z', 'red', 5), R(8, 128, 204, 16, 6, 'navy', 4)) + L('M28 112H192', '#ffc22e', 5) + wheel(52, 154) + wheel(168, 154))
    svg('tr-w2', 220, 180, ''.join(em(E(x, y, 24, 24, c, 4.5)) for x, y, c in ((50, 52, 'red'), (92, 40, 'gold'), (132, 46, 'teal'), (172, 52, 'pink'), (72, 74, 'sky'), (114, 70, 'orange'), (152, 72, 'plum'))) + em(P('M12 74h196l-10 60h-176z', 'orange', 5), R(8, 128, 204, 16, 6, 'navy', 4)) + star(60, 102, 16, '#f3e2b8') + star(110, 102, 16, '#f3e2b8') + star(160, 102, 16, '#f3e2b8') + wheel(52, 154) + wheel(168, 154))
    for on in (0, 1): svg('post-on' if on else 'post-off', 120, 330, em(P('M36 324q4 -26 18 -30v-180h12v180q14 4 18 30z', 'navy', 4.5)) + em(R(44, 200, 32, 12, 4, 'brass', 3)) + em(P('M32 38h56l-10 70h-36z', '#ffe88a' if on else '#56679c', 4.5), P('M26 40Q60 4 94 40Z', 'red', 4.5)) + L('M60 40V108', INK, 3) + (f'<ellipse cx="60" cy="76" rx="8" ry="16" fill="#fff"/>' if on else '') + em(E(60, 16, 6, 6, 'gold', 3)))
    # big wheel
    W = ''; cx = 240
    for i in range(8):
        a = math.radians(i*45); W += L(f'M{cx} {cx}L{cx+math.cos(a)*204:.0f} {cx+math.sin(a)*204:.0f}', INK, 13) + L(f'M{cx} {cx}L{cx+math.cos(a)*204:.0f} {cx+math.sin(a)*204:.0f}', '#d49a30', 7)
    W = em(W) + em(f'<path fill-rule="evenodd" d="M240 24a216 216 0 1 0 .1 0zM240 50a190 190 0 1 1 -.1 0z" fill="{fill("red","flat")}" stroke="{INK}" stroke-width="5"/>', f'<path fill-rule="evenodd" d="M240 126a114 114 0 1 0 .1 0zM240 140a100 100 0 1 1 -.1 0z" fill="{fill("cream","flat")}" stroke="{INK}" stroke-width="4"/>', E(240, 240, 34, 34, 'gold', 5)) + star(240, 240, 20, '#d5322b', 3)
    svg('wheel', 480, 480, W + riv(*[(240+math.cos(math.radians(i*15))*203, 240+math.sin(math.radians(i*15))*203) for i in range(24)], r=6))
    svg('wheel-leg', 330, 300, em(P('M150 10h30l110 280h-40l-85 -220l-85 220h-40z', 'navy', 5)) + L('M108 190h114', INK, 14) + L('M108 190h114', '#d49a30', 8) + em(R(20, 276, 290, 22, 6, 'red', 4)))
    for n, c in (('gon-a', 'sky'), ('gon-b', 'gold'), ('gon-c', 'pink'), ('gon-d', 'teal')):
        svg(n, 100, 110, L('M50 4V44M16 44L50 10L84 44', INK, 5) + em(E(36, 48, 13, 14, '#ffe0bd', 3.5), E(66, 48, 13, 14, '#c98a5a', 3.5)) + L('M32 47h1M40 47h1M62 47h1M70 47h1', INK, 4) + em(P('M10 56h80q0 46 -40 46t-40 -46z', c, 4.5), P('M8 42Q50 20 92 42', 'none', 0)) + L('M16 68H84', '#fff', 5, 'opacity=".7"'), wear=False)

# ------------------------------------------------------------ houses, each with a lit-window layer the same size
def houses():
    def win(x, y, w, h, lit, arch=0, cross=True):
        r = f'M{x} {y+h}V{y+arch}Q{x+w/2} {y-arch*.6} {x+w} {y+arch}V{y+h}Z'
        if lit: return f'<path d="{r}" fill="#ffd34a" filter="url(#bl10)" opacity=".8"/><path d="{r}" fill="#ffe887" stroke="{INK}" stroke-width="3.5"/><path d="M{x+w*.1} {y+h*.95}L{x+w*.1} {y+h*.6}Q{x+w*.5} {y+h*.4} {x+w*.9} {y+h*.6}V{y+h*.95}Z" fill="#ffb734" opacity=".7"/>' + (L(f'M{x+w/2} {y}V{y+h}M{x} {y+h*.5}H{x+w}', '#8a4b22', 3.5) if cross else '')
        return f'<path d="{r}" fill="#26356e" stroke="{INK}" stroke-width="4"/><path d="M{x+w*.12} {y+h*.8}L{x+w*.5} {y+h*.2}L{x+w*.7} {y+h*.2}L{x+w*.2} {y+h*.9}Z" fill="#7d94d6" opacity=".5"/>' + (L(f'M{x+w/2} {y}V{y+h}M{x} {y+h*.5}H{x+w}', '#c9b488', 3.5) if cross else '')
    def who(x, y, c, hair): return f'<circle cx="{x}" cy="{y}" r="13" fill="{c}" stroke="{INK}" stroke-width="3"/><path d="M{x-13} {y}Q{x} {y-24} {x+13} {y}Q{x} {y-9} {x-13} {y}Z" fill="{hair}" stroke="{INK}" stroke-width="2.5"/><circle cx="{x-4}" cy="{y+2}" r="2" fill="{INK}"/><circle cx="{x+5}" cy="{y+2}" r="2" fill="{INK}"/>' + L(f'M{x-3} {y+7}q3 3 6 0', INK, 2)
    def bricks(x0, y0, x1, y1, c, n, seed): r = random.Random(seed); return ''.join(f'<rect x="{r.uniform(x0, x1-24):.0f}" y="{y0+r.randrange(int((y1-y0)/14))*14}" width="22" height="9" rx="2" fill="none" stroke="{c}" stroke-width="2.5" opacity=".6"/>' for _ in range(n))
    H = {}
    # a: tall red house, gable
    wa = [(48, 176, 44, 56, 12), (118, 176, 44, 56, 12), (48, 262, 44, 56, 12), (118, 262, 44, 56, 12), (84, 96, 42, 46, 18)]
    H['a'] = (210, 430, em(R(26, 140, 158, 286, 4, 'red', 5)) + bricks(32, 150, 178, 416, '#7d1420', 22, 1) + em(P('M10 150L105 26L200 150Z', 'navy', 5)) + L('M36 142L105 52L174 142', '#f7d272', 4) + em(R(146, 46, 26, 58, 3, 'red', 4), R(140, 40, 38, 12, 3, 'cream', 4)) + em(P('M82 426v-64q23 -24 46 0v64z', 'teal', 4.5)) + riv((120, 396), r=5) + L('M34 246H176M34 334H176', '#f7d272', 5), wa, who(70, 306, '#ffe0bd', '#8a4b22'))
    # b: bakery with awning and a pretzel sign
    wb = [(30, 250, 92, 78, 0), (40, 120, 40, 50, 14), (110, 120, 40, 50, 14), (180, 120, 40, 50, 14)]
    aw = ''.join(P(f'M{18+i*28} 214h28l3 32q-15 15 -31 0z', 'red' if i % 2 == 0 else 'cream', 3) for i in range(8))
    H['b'] = (262, 370, em(R(20, 90, 222, 276, 4, 'cream', 5)) + bricks(28, 104, 236, 206, '#b99a62', 12, 2) + em(P('M8 96Q24 40 60 40H202Q238 40 254 96Z', 'teal', 5)) + ''.join(L(f'M{30+i*26} 90q13 -22 26 0', '#0b4a4c', 3.5) for i in range(8)) + ''.join(L(f'M{44+i*25} 66q12 -20 24 0', '#0b4a4c', 3.5) for i in range(7)) + em(P('M154 366v-100h64v100z', 'red', 4.5)) + f'<rect x="166" y="278" width="40" height="38" rx="5" fill="#26356e" stroke="{INK}" stroke-width="3.5"/>' + em(aw) + em(R(66, 182, 130, 30, 8, 'navy', 4)) + ''.join(star(86+i*30, 197, 9, '#ffc22e') for i in range(4)), wb, L('M44 326v-14h26v14M80 326q0 -18 16 -18t16 18', '#8a4b22', 6))
    # c: clock tower
    wc = [(72, 262, 46, 60, 20), (58, 370, 30, 44, 14), (102, 370, 30, 44, 14)]
    H['c'] = (190, 560, em(R(36, 176, 118, 380, 4, 'navy', 5)) + bricks(44, 340, 148, 540, '#141b45', 16, 3) + em(P('M24 176H166L150 128H40Z', 'cream', 5), P('M46 130L95 14L144 130Z', 'red', 5)) + ''.join(L(f'M{58+i*6} {110-i*26}H{132-i*6}', '#7d1420', 4) for i in range(3)) + em(P('M95 18V2l26 8l-26 7', 'gold', 3)) + em(E(95, 206, 47, 47, 'brass', 5)) + f'<circle cx="95" cy="206" r="37" fill="#fff6dc" stroke="{INK}" stroke-width="4"/>' + ''.join(L(f'M{95+math.cos(math.radians(a))*28:.0f} {206+math.sin(math.radians(a))*28:.0f}L{95+math.cos(math.radians(a))*33:.0f} {206+math.sin(math.radians(a))*33:.0f}', INK, 4) for a in range(0, 360, 30)) + L('M42 334H148', '#f7d272', 6) + em(P('M70 556v-76q25 -28 50 0v76z', 'red', 4.5)), wc, '')
    # d: round toy shop, onion roof
    wd = [(46, 210, 40, 60, 20), (106, 210, 40, 60, 20), (166, 210, 40, 60, 20)]
    H['d'] = (252, 430, em(P('M28 176h196v250h-196z', 'green', 5, 'cyl')) + L('M30 194H222M30 292H222', '#f7d272', 5) + em(P('M10 180Q14 120 70 96Q116 74 122 24Q126 8 130 24Q136 74 182 96Q238 120 242 180Z', 'orange', 5)) + L('M66 176Q70 118 122 40M186 176Q182 118 130 40M126 176V50', '#8f3a0c', 4) + em(E(126, 18, 9, 9, 'gold', 4)) + em(P('M92 426v-92q34 -34 68 0v92z', 'cream', 4.5)) + L('M126 318V424', INK, 4) + riv((114, 380), (138, 380), r=6) + star(56, 346, 18, '#ffc22e', 3) + star(196, 346, 18, '#ffc22e', 3), wd, who(126, 252, '#c98a5a', '#131838'))
    # e: narrow plum house, stepped gable
    we = [(38, 160, 32, 46, 12), (84, 160, 32, 46, 12), (38, 236, 32, 46, 12), (84, 236, 32, 46, 12), (60, 90, 34, 40, 16)]
    H['e'] = (154, 380, em(P('M14 376V120h16V94h16V68h18V42h26V68h18V94h16v26h16V376Z', 'plum', 5)) + L('M22 220H132M22 298H132', '#f7d272', 5) + bricks(20, 130, 134, 360, '#3b1c50', 14, 5) + em(P('M52 376v-58q25 -22 50 0v58z', 'orange', 4.5)) + em(P('M77 42V20', 'none', 0), E(77, 32, 9, 9, 'gold', 4)), we, who(100, 270, '#ffe0bd', '#d5322b'))
    for k, (w, h, body, ws, inner) in H.items():
        svg(f'h-{k}', w, h, body + ''.join(win(x, y, a, b, 0, r) for x, y, a, b, r in ws)); svg(f'h-{k}-on', w, h, ''.join(win(x, y, a, b, 1, r) for x, y, a, b, r in ws) + inner, wear=False)

def icons():
    I = lambda n, b: svg(n, 64, 64, b, wear=False)
    I('i-wire', L('M8 46Q8 18 24 22T36 40T56 16', INK, 14) + L('M8 46Q8 18 24 22T36 40T56 16', '#d5322b', 8) + L('M10 38Q14 24 22 26', '#ffd9b8', 3) + riv((8, 47), (56, 16), r=7))
    I('i-meter', em(E(26, 26, 21, 21, 'brass', 4)) + f'<circle cx="26" cy="26" r="14" fill="#cfe9ff" stroke="{INK}" stroke-width="3"/>' + shine('M19 24q2 -7 8 -7', 1, 4) + em(P('M39 44l6 -6l15 14l-7 8z', 'red', 3.5)))
    I('i-erase', em(P('M6 40L30 12Q34 8 39 12L55 25Q59 29 55 34L36 56H18Z', 'pink', 4), P('M6 40L20 24L44 46L36 56H18Z', 'cream', 3.5)))
    I('i-say', em(P('M6 24h14l18 -16v48l-18 -16h-14z', 'red', 4)) + L('M46 22q7 10 0 20M53 14q12 18 0 36', '#d49a30', 5))
    I('i-clear', L('M46 6L28 34', INK, 11) + L('M46 6L28 34', '#b9713a', 6) + em(P('M16 30L40 44L30 60Q10 58 6 44Z', 'gold', 4)) + L('M16 40l-4 12M24 44l-4 13M32 49l-4 9', '#a8650a', 3))
    I('i-fix', em(P('M12 60Q2 54 8 46L32 24Q28 10 42 4L42 16L50 20L58 14Q62 30 42 34L20 58Q16 62 12 60Z', 'tin', 4)))
    I('i-keep', em(P('M6 26h52v32h-52z', 'red', 4), P('M6 28Q6 8 32 8T58 28Z', 'red', 4), R(26, 24, 12, 16, 3, 'gold', 3)) + L('M8 40h16M40 40h16', '#f7d272', 3))
    I('i-makes', em(R(6, 10, 52, 46, 5, 'brass', 4)) + f'<rect x="14" y="18" width="36" height="30" fill="#8ccbf2" stroke="{INK}" stroke-width="3"/><path d="M14 48L26 32L34 40L42 28L50 40V48Z" fill="#3f9c46"/><circle cx="24" cy="26" r="4" fill="#ffc22e"/>')
    I('i-point', em(P('M4 24h30v-14l26 22l-26 22v-14h-30z', 'gold', 4)))
    svg('medal', 120, 150, em(P('M34 90L18 144L42 132L56 146L62 100zM86 90L102 144L78 132L64 146L58 100z', 'red', 4)) + em(''.join(P(f'M60 6a54 54 0 1 0 .1 0z', 'brass', 5) for _ in (1,))) + f'<circle cx="60" cy="60" r="41" fill="#fff6dc" stroke="{INK}" stroke-width="3"/>', wear=False)
    svg('medal-off', 120, 150, em(P('M60 6a54 54 0 1 0 .1 0z', 'navy', 5)) + f'<circle cx="60" cy="60" r="41" fill="#c3cbe0" stroke="{INK}" stroke-width="3"/>', wear=False)

def bgs():
    # sky: printed dusk with stipple, far hills and rooftops
    r = random.Random(8); W, H = 1600, 760
    s = '<defs><linearGradient id="sk" x2="0" y2="1"><stop offset="0" stop-color="#111a4a"/><stop offset=".36" stop-color="#2d3f8e"/><stop offset=".62" stop-color="#7a5a9e"/><stop offset=".8" stop-color="#e0786a"/><stop offset=".96" stop-color="#ffb866"/><stop offset="1" stop-color="#ffcf80"/></linearGradient></defs>'
    s += f'<rect width="{W}" height="{H}" fill="url(#sk)"/>'
    for i in range(9): x = 40+i*190+r.uniform(-30, 30); y = r.uniform(60, 420); w = r.uniform(120, 260); s += f'<path d="M{x} {y}q{w*.2} -{w*.16} {w*.36} -{w*.03}q{w*.1} -{w*.2} {w*.3} -{w*.04}q{w*.2} -{w*.1} {w*.34} {w*.07}z" fill="#8c7cc4" opacity=".34"/>' + L(f'M{x+8} {y+10}h{w*.8}', '#f7d272', 3, 'opacity=".35"')
    for _ in range(70): x, y, q = r.uniform(0, W), r.uniform(0, 420)*r.random()**.5, r.uniform(3, 9); s += star(x, y, q, '#ffe88a', 0, 4, .3) if q > 5.5 else f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q*.4:.1f}" fill="#dfe6ff"/>'
    s += '<g opacity=".16">' + ''.join(f'<circle cx="{x*10+(y%2)*5}" cy="{y*9+440}" r="{.6+y*.09:.1f}" fill="#ffe0a0"/>' for y in range(36) for x in range(162)) + '</g>'
    def ridge(y, a, c, sd): q = random.Random(sd); p = ' '.join(f'L{x} {y-math.sin(x/170+sd)*a-math.sin(x/61+sd*2)*a*.3:.0f}' for x in range(0, W+40, 40)); return f'<path d="M0 {H}{p}L{W} {H}Z" fill="{c}"/>'
    s += ridge(610, 46, '#6a4a88', 1); t = ''
    x = 0
    while x < W: w = r.randrange(36, 78); h = r.randrange(50, 140); t += f'<path d="M{x} {H}V{660-h}'+(f'L{x+w/2} {630-h}L{x+w} {660-h}' if r.random() < .6 else f'H{x+w}')+f'V{H}Z" fill="#3c3272"/>'+''.join(f'<rect x="{x+10+i*16}" y="{684-h+j*22}" width="8" height="11" fill="#ffd34a" opacity=".5"/>' for i in range(int((w-14)/16)) for j in range(2) if r.random() < .5); x += w-4
    svg('bg-sky', W, H, s + t, seed=12)
    # the square: a printed tin plate, dark enamel with a pattern of setts, brass rim
    W, H = 1600, 900; s = f'<defs><radialGradient id="sq" cx=".5" cy=".35" r=".85"><stop offset="0" stop-color="#33508e"/><stop offset=".55" stop-color="#25386f"/><stop offset="1" stop-color="#151d48"/></radialGradient><radialGradient id="sv" cx=".5" cy=".36" r=".75"><stop offset=".3" stop-color="#101640" stop-opacity="0"/><stop offset="1" stop-color="#101640" stop-opacity=".6"/></radialGradient></defs><rect width="{W}" height="{H}" fill="url(#sq)"/>'
    MC = ['#3a4f9a', '#4a4a98', '#33508e', '#57478f', '#2c3f80', '#3f5fae']
    for j in range(0, 24):
        y = j*40
        for i in range(-1, 27):
            x = i*64+(j % 2)*32; c = r.choice(MC); d = math.hypot((x+32-800)/2.5, y+20-190)
            if 150 < d < 184: c = '#b8493e' if (i+j) % 2 else '#d9b56a'
            elif 228 < d < 250: c = '#1f7f86'
            elif d <= 150 and math.cos(math.atan2(y+20-190, (x+32-800)/2.5)*8) > d/170: c = '#c98a3c'
            elif d <= 150: c = r.choice(['#5a3f8c', '#6a4694', '#503a86'])
            s += f'<path d="M{x+3} {y+37}q-2 -31 10 -33h38q12 2 10 33z" fill="{c}" opacity=".62"/><path d="M{x+8} {y+11}q4 -6 10 -6h28" fill="none" stroke="#ffe9c0" stroke-width="3" opacity=".25"/><path d="M{x+4} {y+36}h56" stroke="#0b1030" stroke-width="4" opacity=".3"/>'
    s += f'<rect width="{W}" height="{H}" fill="url(#sv)"/>'
    s += f'<path d="M0 0H{W}V26H0Z" fill="{fill("brass","cylv")}"/>' + ''.join(rivet(20+i*52, 13, 5) for i in range(31))
    svg('bg-square', W, H, s, seed=31)

def tile():
    import re
    def use(n, x, y, w, rot=0, op=1):
        t = OUT[n]; vw, vh = map(float, re.search(r'viewBox="0 0 (\S+) (\S+)"', t).groups()); inner = t.split('</defs>', 1)[1].rsplit('</svg>', 1)[0]; k = w/vw
        return f'<g transform="translate({x} {y}) scale({k}) rotate({rot} {vw/2} {vh/2})" opacity="{op}">{inner}</g>'
    b = use('bg-sky', 0, -30, 720) + use('bg-square', -40, 300, 760) + use('wheel-leg', 430, 172, 150) + use('wheel', 392, 60, 232) + use('h-a', 10, 90, 118) + use('h-a-on', 10, 90, 118) + use('h-c', 116, 34, 106) + use('h-c-on', 116, 34, 106) + use('h-b', 300, 150, 140) + use('h-b-on', 300, 150, 140) + use('moon-on', 216, 6, 110) + use('ro-happy', 6, 168, 210)
    b += f'<circle cx="352" cy="300" r="150" fill="#ffd34a" opacity=".5" filter="url(#bl22)"/>' + L('M190 420H520', INK, 20) + L('M190 420H520', '#d5322b', 12) + L('M190 416H520', '#ffd9b8', 3)
    b += use('l1-on', 256, 196, 200) + use('f-grin', 298, 258, 116) + use('bat', 440, 368, 180) + use('med-on', 488, 366, 90) + use('ck-up', 520, 270, 100) + ''.join(use('spark', x, y, s) for x, y, s in ((226, 400, 40), (470, 180, 34), (232, 200, 30)))
    svg('tile', 640, 480, b, wear=False)
for f in (people, parts, locals_, houses, icons, bgs, tile): f()
for n, s in OUT.items(): (D / f'{n}.svg').write_text(s)
print(len(OUT), 'pictures')
