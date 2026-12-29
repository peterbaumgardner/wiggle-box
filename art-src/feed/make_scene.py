from kit import *
R = random.Random(4)
grain = '<filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 .25 0 0 0 0 .1 0 0 0 0 .2 0 0 0 1.4 -.72"/></filter>'
W, H = 1600, 900
tiles = ''
for r in range(5):
    for c in range(27):
        x, y = c * 62 - 30 * (r % 2) - 20, 372 + r * 34; col = R.choice(['#9fe0cd', '#a9e6d3', '#93d8c4', '#a4e2d0', '#b5ecdb']); tiles += f'<rect x="{x}" y="{y}" width="58" height="30" rx="5" fill="{col}"/><rect x="{x+4}" y="{y+3}" width="46" height="5" rx="2" fill="#fff" opacity=".45"/><rect x="{x+2}" y="{y+25}" width="54" height="4" rx="2" fill="#4fa893" opacity=".4"/>'
check = ''.join(f'<rect x="{i*40}" y="{540+j*26}" width="40" height="26" fill="{"#3b1f49" if (i+j)%2 else "#fff4e2"}"/>' for i in range(40) for j in range(2))
# tufted red vinyl booths
booth = ''
for b in range(4):
    x = b * 420 - 40; w = 400; d = f'M{x+8} 930L{x+8} 690Q{x+10} 616 {x+90} 610L{x+w-90} 610Q{x+w-10} 616 {x+w-8} 690L{x+w-8} 930z'
    booth += P(d, '#d92f45', 'filter="url(#v3)"')
    for i in range(6):
        for j in range(4):
            px, py = x + 62 + i * 56 + (28 if j % 2 else 0), 676 + j * 62
            if px > x + w - 40: continue
            booth += E(px, py - 4, 9, 7, '#8a1226') + E(px - 1, py - 6, 7, 5, '#ff7a85') + S(f'M{px} {py}Q{px+16} {py+28} {px+28} {py+60}M{px} {py}Q{px-16} {py+28} {px-28} {py+60}', '#9a1a30', 4, 'opacity=".5"') + S(f'M{px+4} {py-2}Q{px+20} {py+26} {px+32} {py+56}', '#ff8b94', 3, 'opacity=".35"')
    booth += S(f'M{x+26} 690Q{x+28} 632 {x+94} 628L{x+w-94} 628', '#ff9aa2', 9, 'opacity=".7"')
wall = f'<linearGradient id="wg" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a8"/><stop offset=".5" stop-color="#ffeccb"/><stop offset="1" stop-color="#ffe0b8"/></linearGradient><rect width="{W}" height="{H}" fill="url(#wg)"/>'
wall += ''.join(f'<rect x="{i*80}" y="60" width="3" height="296" fill="#e0a878" opacity=".45"/><rect x="{i*80+3}" y="60" width="3" height="296" fill="#fff" opacity=".6"/>' for i in range(21))
wall += f'<rect y="0" width="{W}" height="60" fill="#c22a45"/>' + ''.join(P(f'M{i*100-50} 52Q{i*100} 118 {i*100+50} 52z', '#c22a45' if i % 2 else '#fff4e2', 'filter="url(#v2)"') for i in range(18)) + f'<rect y="40" width="{W}" height="16" fill="url(#chrome)"/>'
wall += f'<rect y="366" width="{W}" height="180" fill="#5fb7a2"/>' + tiles + f'<rect y="350" width="{W}" height="20" fill="url(#chrome)"/>' + check + f'<rect y="592" width="{W}" height="12" fill="url(#chrome)"/><rect y="604" width="{W}" height="300" fill="#7a1a33"/>' + booth
lights = ''.join(f'<radialGradient id="l{i}" cx="{x}" cy="{y}" r="{r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{c}" stop-opacity="{a}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient><rect width="{W}" height="{H}" fill="url(#l{i})"/>' for i, (x, y, r, c, a) in enumerate([(300, 200, 420, '#fff3b0', .75), (1000, 240, 460, '#fff3b0', .6), (1500, 420, 460, '#ff5fa8', .28)]))
vig = f'<radialGradient id="vg" cx=".45" cy=".42" r=".8"><stop offset=".5" stop-color="#3a0a3a" stop-opacity="0"/><stop offset="1" stop-color="#3a0a3a" stop-opacity=".5"/></radialGradient><rect width="{W}" height="{H}" fill="url(#vg)"/>'
save('bg-wall', W, H, wall + lights + vig + f'<rect width="{W}" height="{H}" filter="url(#gr)" opacity=".35"/>', grain)
# counter: laminate with boomerangs, lit from the left
CW, CH = 1600, 380
boom = ''
for i in range(58):
    x, y = R.uniform(0, CW), R.uniform(26, CH - 10); s = .45 + y / CH * .75; c = R.choice(['#8fdcc8', '#ffb3b9', '#ffd98a', '#c9b0f0']); boom += f'<g transform="translate({x:.0f} {y:.0f}) rotate({R.uniform(0,360):.0f}) scale({s:.2f} {s*.6:.2f})"><path d="M-30 16Q0 -30 32 14Q0 -8 -30 16z" fill="{c}" stroke="{c}" stroke-width="8" stroke-linejoin="round"/></g>'
save('bg-counter', CW, CH, f'<linearGradient id="cg" x2="0" y2="1"><stop offset="0" stop-color="#dcb9a8"/><stop offset=".08" stop-color="#fff0d8"/><stop offset="1" stop-color="#fffaf0"/></linearGradient><rect width="{CW}" height="{CH}" fill="url(#cg)"/>' + G(boom, 'opacity=".75"') + f'<rect width="{CW}" height="26" fill="#5a1a3a" opacity=".28" filter="url(#bl8)"/><linearGradient id="sh"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7a2a5a" stop-opacity=".22"/></linearGradient><rect width="{CW}" height="{CH}" fill="url(#sh)"/><rect y="0" width="{CW}" height="7" fill="url(#chrome)"/>')
save('bg-edge', 1600, 90, '<rect width="1600" height="90" fill="#b51f3a"/><rect width="1600" height="22" fill="url(#chrome)"/><rect y="24" width="1600" height="8" fill="#5a0a22" opacity=".6"/><rect y="70" width="1600" height="20" fill="url(#chrome)"/><rect y="32" width="1600" height="8" fill="#ff7a8c" opacity=".6"/>')
# window and its three skies
def view(n, sky, extra, city, lit):
    b = f'<linearGradient id="s" x2="0" y2="1">' + ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in sky) + '</linearGradient><rect width="440" height="320" fill="url(#s)"/>' + extra
    q = random.Random(9); x = -10
    while x < 440:
        w, h = q.randint(44, 78), q.randint(60, 150); b += f'<path d="M{x} 320V{250-h}h{w*.3:.0f}v-{q.randint(0,18)}h{w*.4:.0f}v{q.randint(0,14)}h{w*.3:.0f}V320z" fill="{city[0]}"/>'
        for i in range(3):
            for j in range(int(h / 26)):
                if q.random() < .7: b += f'<rect x="{x+9+i*(w-14)/3:.0f}" y="{262-h+j*24}" width="9" height="12" rx="2" fill="{lit if q.random()<.6 else city[2]}"/>'
        x += w + 4
    b += P('M0 262Q110 236 220 256Q330 274 440 246L440 320L0 320z', city[1]) + ''.join(E(x, y, r, r * .8, c, 'filter="url(#v2)"') + f'<rect x="{x-5}" y="{y+r*.6:.0f}" width="10" height="40" fill="#5a3420"/>' for x, y, r, c in [(60, 230, 34, city[3]), (370, 222, 40, city[3])])
    save('view-' + n, 440, 320, b)
view('day', [(0, '#5fc4ff'), (.7, '#c9f0ff'), (1, '#fff3d0')], E(356, 66, 34, 34, '#fff2a0', 'filter="url(#y2)"') + E(356, 66, 60, 60, '#fff2a0', 'opacity=".4" filter="url(#bl16)"'), ['#8fb6d8', '#7cc96a', '#6f98c2', '#4fae5a'], '#fff7d0')
view('dusk', [(0, '#5a3a9c'), (.45, '#f0628a'), (.8, '#ffb866'), (1, '#ffe29a')], E(220, 214, 54, 54, '#fff0a0', 'filter="url(#y3)"'), ['#74427f', '#8a4a6e', '#5a2f6b', '#6b3a72'], '#ffe27a')
view('night', [(0, '#0c1244'), (.7, '#2c2f7c'), (1, '#5a4a9c')], ''.join(E(q[0], q[1], q[2], q[2], '#fff') for q in [(30, 40, 2), (80, 84, 3), (140, 30, 2.4), (190, 70, 2), (250, 34, 3), (300, 90, 2), (410, 40, 2.6), (400, 120, 2), (120, 110, 2)]) + E(346, 70, 40, 40, '#fff5cc', 'filter="url(#y2)"') + E(334, 60, 8, 7, '#e0cfa0') + E(360, 82, 11, 9, '#e0cfa0'), ['#1c1f55', '#24305c', '#141743', '#1c3a4c'], '#ffd95a')
save('window', 520, 420, '<mask id="mk"><rect width="520" height="420" fill="#fff"/><rect x="40" y="40" width="440" height="320" rx="54" fill="#000"/></mask>' + G('<rect x="8" y="8" width="504" height="384" rx="84" fill="url(#chrome)"/><rect x="26" y="26" width="468" height="348" rx="66" fill="#c22a45"/>', 'mask="url(#mk)" filter="url(#v1)"') + '<rect x="253" y="40" width="14" height="320" fill="url(#chromeh)"/>' + P('M120 40L200 40L90 360L10 360z', '#fff', 'opacity=".14"') + P('M340 40L370 40L260 360L230 360z', '#fff', 'opacity=".14"') + '<rect x="-0" y="366" width="520" height="34" rx="12" fill="url(#chrome)"/>')
# pie case and a photo of Munch as a baby
def pie(x, y, c, c2): return P(f'M{x-52} {y}L{x+52} {y}L{x+38} {y+24}L{x-38} {y+24}z', '#c9d6dc', 'filter="url(#v1)"') + P(f'M{x-56} {y}Q{x-50} {y-34} {x} {y-38}Q{x+50} {y-34} {x+56} {y}z', c, 'filter="url(#v2)"') + ''.join(E(x + i * 24, y - 16 - (6 if i == 0 else 0), 8, 6, c2, 'filter="url(#v1)"') for i in (-1, 0, 1))
save('piecase', 400, 330, E(200, 316, 180, 11, '#1c0838', 'opacity=".4" filter="url(#bl8)"') + '<rect x="20" y="16" width="360" height="296" rx="34" fill="url(#chrome)"/><rect x="36" y="34" width="328" height="246" rx="22" fill="#5a2348"/><rect x="36" y="34" width="328" height="246" rx="22" fill="#ffd98a" opacity=".32"/><rect x="36" y="150" width="328" height="10" fill="#dff1f5"/><rect x="36" y="270" width="328" height="10" fill="#dff1f5"/>' +
  pie(108, 124, '#e39a4a', '#d8263f') + G(P('M200 126L200 70Q260 40 330 70L330 126z', '#ff9fcb', 'filter="url(#v2)"') + P('M200 88Q265 74 330 88L330 100Q265 86 200 100z', '#fff6e0') + E(264, 54, 12, 12, '#e0213f', 'filter="url(#v1)"')) + G(E(108, 226, 52, 40, '#d9933f', 'filter="url(#v2)"') + E(108, 218, 50, 33, '#ff7fb8', 'filter="url(#v2)"') + E(108, 218, 16, 11, '#5a2348') + ''.join(S(f'M{x} {y}l7 3', c, 5) for x, y, c in [(70, 212, '#fff34d'), (90, 196, '#5ad1ff'), (122, 196, '#fff'), (140, 214, '#fff34d'), (124, 238, '#5ad1ff'), (84, 236, '#fff')])) + pie(266, 244, '#f6d99a', '#7a3fe0') +
  P('M70 34L130 34L60 280L36 280L36 160z', '#fff', 'opacity=".2"') + '<rect x="36" y="34" width="328" height="246" rx="22" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/>')
PUR = ['#2d1159', '#4b2193', '#6d35c6', '#8f55ea', '#b283ff', '#d9bcff']
save('photo', 220, 250, S('M60 30L110 2L160 30', '#5a2a1c', 5) + '<rect x="14" y="26" width="192" height="212" rx="12" fill="#e8a83a" filter="url(#v2)"/><rect x="34" y="46" width="152" height="172" fill="#bdeedd"/><clipPath id="ph"><rect x="34" y="46" width="152" height="172"/></clipPath><g clip-path="url(#ph)">' + G(fur([(110, 100), (156, 122), (172, 180), (166, 240), (54, 240), (48, 180), (64, 122)], PUR, (110, 160), 9, 22, 6, .6, 3) + ''.join(E(x, 150, 17, 17, '#fff', 'filter="url(#v1)"') + E(x + 2, 152, 8, 9, '#1c0f2e') + E(x - 1, 148, 3, 3, '#fff') for x in (92, 130)) + E(111, 188, 17, 12, '#ff8fb0', 'filter="url(#v1)"') + E(111, 188, 7, 6, '#ffd23f') + P('M80 104L74 88L90 100zM140 104L148 88L132 100z', '#fff1cf')) + '</g>' + P('M34 46L90 46L40 218L34 218z', '#fff', 'opacity=".25"'))
