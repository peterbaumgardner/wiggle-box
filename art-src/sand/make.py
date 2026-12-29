"""Pixel world pictures.  python3 make.py  then tools/art/pack.py sand
Each picture is drawn at its real pixel size and saved four times larger (the atlas is lossy; the game samples it back to
one dot per pixel)."""
import math, sys
from pix import *
H = Path(__file__).parent; OUT = {}
def dino(leg=0, mouth=0, arm=0, eye='open', c='green', c2='orange', head=0, tail=0):
    hx, hz = 13, 27 + head
    m = [(sm(.35, egg(-3, 0, 15, 10, 7, 9), cap((-8, 0, 13), (-22, 0, 9 + tail), 6, 1.5), cap((3, 0, 18), (9, 0, hz - 3), 6, 5.5), egg(hx, 0, hz + mouth * .5, 7.5, 6.5, 6), egg(hx + 6, 0, hz - 1.5 + mouth * 1.5, 6, 5.5, 4 - mouth * .4)), c), (sm(.2, egg(2, -3.5, 13, 6, 4.5, 7), cap((5, -3.5, 17), (9, -3, hz - 6), 3.4)), 'cream')]
    for s, l in ((-1, leg), (1, -leg)):
        m += [(sm(.2, egg(-4 + l * .6, s * 5, 8, 5, 3.5, 6), cap((-3 + l, s * 5, 5), (-3 + l * 1.6, s * 5, 1.8), 2.8), egg(-1 + l * 1.6, s * 5.5, 1.6, 4, 2.6, 1.7)), c), (cap((6, s * 5, 16), (11 + arm * .3, s * 6, 14 + arm + s), 1.7, 1.5), c)]
    for x, z, r in ((5, 33.5 + head, 2.8), (1.5, 29 + head, 3.2), (-3.5, 25, 3.6), (-9, 22.5, 3.2), (-14.5, 16.5 + tail * .5, 2.6), (-19, 12.5 + tail * .8, 2)): m.append((poly([(x - r, z - 1.5), (x + r * .9, z - 1.5), (x - r * .7, z + r + 1)], 0, 1), c2))
    if mouth: m += [(egg(hx + 5, 0, hz - 4.5, 5.5, 5, 2.4), c), (egg(hx + 6, 0, hz - 2, 5.5, 4, 2), 'red')]
    e = {'open': ['OX', 'XX', 'XX'], 'shut': ['XXX'], 'big': ['OOO', 'OXX', 'OXX', 'OOO']}[eye]
    return draw(m, 56, 44, 24, 2, marks=[(hx + 1, hz + 3 + mouth, e)] + ([(hx + 3, hz - 1, ['w w w'])] if mouth else [(hx + 10, hz, ['X']), (hx + 4, hz - 3, ['XXXXXX']), (hx + 2, hz - 1, ['pp'])]))
def dinosleep(c='green', c2='orange'):
    m = [(sm(.35, egg(-4, 0, 9, 13, 8, 8.5), cap((-12, 0, 6), (-24, -4, 3.5), 5, 1.8), cap((4, 0, 8), (12, -2, 5.5), 6, 5), egg(15, -2, 6, 8, 6, 5.4)), c), (egg(-1, -6, 5.5, 5, 4, 5), c)]
    for x, z, r in ((3, 16, 3), (-3, 17.5, 3.4), (-9, 15.5, 3), (-15, 9.5, 2.4)): m.append((poly([(x - r, z - 1.5), (x + r * .9, z - 1.5), (x - r * .7, z + r + 1)], 0, 1), c2))
    return draw(m, 56, 26, 27, 2, marks=[(14, 8, ['XXX']), (21, 7, ['X']), (17, 4, ['XXXX'])])
for n, k in dict(dino=('green', 'orange'), kid=('purple', 'yellow')).items():
    c = dict(c=k[0], c2=k[1])
    OUT.update({f'{n}0': dino(**c), f'{n}1': dino(3, **c), f'{n}2': dino(-3, head=-1, **c), f'{n}B': dino(0, eye='shut', **c), f'{n}R': dino(0, 2, 4, tail=5, **c), f'{n}S': dino(4, 1, 6, 'big', tail=8, head=1, **c), f'{n}Z': dinosleep(*k)})
def man(shirt='red', hat='straw', hair='brown', skin='skin', leg=0, arms=(0, 0), face='ok', pants='navy', hold=None, al=6.4):
    m = [(sm(.12, egg(0, 0, 11, 4.6, 3.6, 5)), shirt), (egg(0, 0, 19.5, 5.6, 5, 5.2), skin), (sm(.1, egg(-1.6, 1.8, 20.7, 5.8, 5, 5.2), egg(-.5, -1, 23.4, 5, 4.4, 1.9)), hair)]
    if hair in ('orange', 'black'): m.append((sm(.1, cap((-4.5, 0, 19), (-6.5, -1, 11), 2.3, 1.4)), hair))
    for s, l in ((-1, leg), (1, -leg)):
        m += [(cap((s * 1.6, s * 1.5, 7), (s * 1.6 + l * 1.4, s * 1.5, 2), 1.9), pants), (egg(s * 1.6 + l * 1.4 + .7, s * 1.5, 1.2, 2.4, 1.8, 1.3), 'brown')]
        a = math.radians(arms[0 if s < 0 else 1]); x, z = math.sin(a) * al, -math.cos(a) * al; m += [(cap((0, s * 4, 14), (x * .6, s * 4.6, 14 + z * .6), 1.7), shirt), (cap((x * .6, s * 4.6, 14 + z * .6), (x, s * 4.8, 14 + z), 1.4, 1.7), skin)]
    if hat == 'straw': m += [(cyl(-.3, 0, 23.6, 8, .7), hat), (cyl(-.3, 0, 25.8, 4.6, 2.4, 'z', 3.4), hat), (cyl(-.3, 0, 24.7, 4.9, .6), 'red')]
    elif hat: m += [(sm(.1, egg(-.4, 0, 23.4, 6, 5.4, 3.2), cap((3, -1, 23), (7.4, -1, 22.4), 1.2)), hat)]
    if hold == 'bucket': m += [(cyl(9, -4, 9, 3, 3, 'z', 4), 'grey'), (egg(9, -4, 12, 3.6, 3.4, 1), 'blue', 'lit')]
    if hold == 'umbrella': m += [(cap((3, -5, 12), (3, -5, 31), .6), 'brown'), (cut(egg(2, 0, 29, 14, 9, 8), box(2, 0, 24, 30, 30, 5)), 'red'), (cut(egg(2, 0, 29, 5, 9.3, 8.4), box(2, 0, 24, 30, 30, 5)), 'white')]
    f = {'ok': [(2, 20.5, ['X  X', 'X  X']), (3.6, 17, ['rr'])], 'shut': [(1.5, 20, ['XX XX'])], 'wow': [(2, 21, ['X  X', 'X  X']), (3.4, 18, ['XX', 'XX'])], 'joy': [(1.6, 21, ['XX XX']), (3, 18, ['XXX', ' r '])]}[face]
    return draw(m, 34, 42, 15, 1, marks=f)
for n, k in dict(ann=dict(shirt='red', hat='straw', hair='orange'), bo=dict(shirt='teal', hat='blue', hair='black', skin='dark', pants='brown'), oma=dict(shirt='purple', hat=None, hair='white', pants='purple'), kim=dict(shirt='yellow', hat=None, hair='black', pants='red')).items():
    OUT.update({n + '0': man(**k), n + '1': man(leg=2, arms=(28, -28), **k), n + '2': man(leg=-2, arms=(-28, 28), **k), n + 'B': man(face='shut', **k), n + 'J': man(arms=(-138, 138), al=11, face='joy', **k), n + 'S': man(leg=2, arms=(120, -120), face='wow', **k), n + 'W': man(arms=(70, 60), hold='bucket', **{**k}), n + 'U': man(arms=(40, 0), hold='umbrella', face='joy', **{**k, 'hat': None})})
def digger(arm=0, w=0, eye='open'):
    m = [(sm(.1, box(-6, 0, 4, 15, 8, 3.6, 3.4)), 'black')] + [(cyl(x, -8, 4, 2.6, 1, 'y'), 'grey') for x in (-17, -10, -2, 5)] + [(box(-6, 0, 12, 12, 7.5, 4.5, 2), 'yellow'), (box(-13, 0, 18, 6, 7, 3.4, 1.6), 'orange'), (box(1, -1, 21, 6.4, 6.4, 6.4, 2), 'yellow'), (box(2.6, -5.6, 21.6, 4.6, 2.4, 4.2, 1), 'ice'), (box(1, -1, 28, 7.4, 7.2, 1, .8), 'orange'), (cap((-15, 2, 20), (-15, 2, 27), 1.2), 'grey')]
    A = {0: ((20, 27), (27, 14)), 1: ((21, 19), (27, 5)), 2: ((17, 32), (29, 30))}[arm]; e, b = A
    m += [(cap((6, 2, 14), (e[0], 2, e[1]), 2.4, 2), 'orange'), (cap((e[0], 2, e[1]), (b[0], 2, b[1]), 2, 1.7), 'orange'), (ball(e[0], 0, e[1], 2.3), 'grey')]
    t = 25 if arm == 2 else 0; m += [(cut(tilt(cyl(b[0], 1, b[1] - 2, 5.4, 4.6, 'y'), 0), box(b[0] - (5 if arm != 2 else 0), 1, b[1] + (1 if arm != 2 else 4), 5 if arm != 2 else 7, 9, 5)), 'grey')]
    return draw(m, 66, 42, 28, 2, marks=[(2, 24, ['O   O', 'X   X', 'X   X'] if eye == 'open' else ['', 'XX XX']), (3, 19.5, ['XXXX'])] + [(x - 1 + w, 5, ['O']) for x in (-17, -10, -2, 5)])
OUT.update(dig0=digger(0), dig0b=digger(0, 1), dig1=digger(1), dig2=digger(2), digB=digger(0, 0, 'shut'))
def fish(c, c2, f=0, w=22): return draw([(egg(0, 0, 7, 7.5, 3, 4.8), c), (poly([(-6, 7), (-11, 11 + f), (-10, 7), (-11, 3 - f)], 0, .8), c2), (poly([(-3, 11), (2, 14), (3, 10.5)], 0, .6), c2), (egg(-.5 - f, -2.6, 6, 2.6, .9, 1.5), c2)], w, 16, 12, 0, marks=[(3, 9, ['OX', 'XX']), (5.5, 6, ['X'])])
for i, (a, b) in enumerate((('orange', 'yellow'), ('pink', 'purple'), ('teal', 'lime'), ('yellow', 'blue'))): OUT[f'fish{i}a'] = fish(a, b); OUT[f'fish{i}b'] = fish(a, b, 1.6)
def bird(c, c2, pose):
    m = [(sm(.2, egg(-1, 0, 7, 5.5, 3.6, 4), ball(4, 0, 11, 3.4), cap((-5, 0, 7), (-10, 0, 5), 2, 1)), c), (egg(1.5, -2.4, 6, 3, 1.6, 2.8), 'cream'), (cap((7, 0, 11), (10, 0, 10), 1.3, .4), 'yellow')]
    if pose == 0: m += [(egg(-2, -3, 7.6, 4.4, 1.2, 2.6), c2)] + [(cap((x, 0, 3), (x, 0, .6), .5), 'orange') for x in (-1, 1.5)]
    else: z = 1 if pose == 1 else -1; m += [(poly([(-4, 9), (3, 9), (-4, 9 + 9 * z)], -3, .6), c2)]
    return draw(m, 24, 22, 11, 2 if pose == 0 else 4, marks=[(4, 13, ['X', 'X'])])
for n, a, b in (('gull', 'white', 'grey'), ('parrot', 'red', 'blue')): OUT.update({n + str(i): bird(a, b, i) for i in range(3)})
def bug(f=0): return draw([(egg(0, 0, 4.5, 5.5, 4, 4.2), 'red'), (ball(5, 0, 4, 2.6), 'black')] + [(cap((x + f, -2, 2), (x + f * 2, -3, .4), .6), 'black') for x in (-3, 0, 3)], 18, 12, 8, 1, marks=[(-3, 7, ['X']), (0, 6, ['X']), (-2, 4, ['X']), (2, 8.5, ['X']), (5, 5.5, ['O']), (6, 9, [' X', 'X '])])
OUT.update(bug0=bug(), bug1=bug(.7))
def crab(f=0): return draw([(egg(0, 0, 6, 7, 4, 4), 'red')] + [(cap((s * 5, 0, 5), (s * (8 + (i == 1)), -1, 1 + (i + (s > 0)) % 2 * f), .8), 'red') for s in (-1, 1) for i in (0, 1)] + [(cap((s * 6, -1, 8), (s * 9, -2, 11 + f), 1), 'red') for s in (-1, 1)] + [(cut(ball(s * 9, -2, 13 + f, 2.8), box(s * 9.5, -2, 16 + f, 1, 4, 2)), 'orange') for s in (-1, 1)] + [(cap((s * 2, -2, 9), (s * 2, -2, 12), .6), 'red') for s in (-1, 1)], 28, 20, 14, 1, marks=[(-3, 14, ['OO  OO', 'OX  OX']), (-1, 6, ['XX'])])
OUT.update(crab0=crab(), crab1=crab(1))
def fly(c, f): return draw([(cap((0, 0, 3), (0, 0, 9), 1), 'black')] + [(egg(s * (3 if f else 1.6), 0, 8 if i else 4, 3 if f else 1.4, .6, 2.8 if i else 2.2), c) for s in (-1, 1) for i in (0, 1)], 14, 14, 7, 0)
OUT.update(bfly0=fly('pink', 1), bfly1=fly('pink', 0), bflyb0=fly('blue', 1), bflyb1=fly('blue', 0))
def sail(f=0): return draw([(cut(egg(0, 0, 11, 19, 7, 10), box(0, 0, 18, 30, 30, 8)), 'brown'), (box(0, 0, 9.6, 17, 6, .8), 'straw'), (cap((0, 0, 9), (0, 0, 40), .9), 'brown'), (poly([(2, 13), (2, 38), (17 + f, 14)], 0, .8), 'white'), (poly([(-2, 14), (-2, 34), (-12 + f, 15)], 0, .8), 'red'), (poly([(0, 40), (0, 45), (7 + f, 42.5)], 0, .5), 'yellow')], 48, 50, 24, 1, marks=[(-8, 7, ['X  X']), (-7, 5, ['XX'])])
OUT.update(boat0=sail(), boat1=sail(1.4))
OUT['whale0'] = draw([(sm(.3, egg(0, 0, 10, 16, 9, 9), cap((-12, 0, 9), (-22, 0, 14), 5, 2), egg(-24, 0, 18, 5, 3, 2.5)), 'blue'), (egg(3, -4, 6, 13, 6, 5), 'white'), (egg(-1, -8, 6, 4, 1.4, 2.4), 'blue')], 56, 28, 32, 1, marks=[(9, 12, ['OX', 'XX']), (11, 8, ['XXXX'])])
sun = lambda e: draw([(ball(0, 0, 16, 10.5), 'glow', 'lit')] + [(poly([(math.cos(a - .16) * 12, 16 + math.sin(a - .16) * 12), (math.cos(a + .16) * 12, 16 + math.sin(a + .16) * 12), (math.cos(a) * 16, 16 + math.sin(a) * 16)], 0, .6), 'yellow', 'lit') for a in [i * math.pi / 6 for i in range(12)]], 34, 34, 17, 1, marks=e)
OUT['sun0'] = sun([(-5, 19, ['XX    XX', 'XX    XX']), (-3, 14, ['X    X', ' XXXX ']), (-7, 16, ['pp         pp'])]); OUT['sun1'] = sun([(-8, 20, ['XXXXXXXXXXXXXXXX', ' XXOXXX  XXOXXX ', '  XXXX    XXXX  ']), (-3, 14, ['X    X', 'XwwwwX', ' XXXX '])])
OUT['moon'] = draw([(cut(ball(0, 0, 14, 11), ball(6, -8, 18, 10.5)), 'moon')], 28, 28, 14, 1, outline=False, marks=[(-6, 13, ['XX']), (-3, 8, ['X', ' XX'])])
def cloud(P, c='white'): return draw([(sm(.25, *[egg(x, 0, z, r, r * .6, r * .8) for x, z, r in P]), c)], int(max(abs(x) + r for x, z, r in P)) * 2 + 4, int(max(z + r * .8 for x, z, r in P)) + 3, None, 1, outline=False, th=(.2, .42, .66), marks=[(-4, 9, ['X     X', 'X     X']), (-2, 6, ['XXX'])])
OUT.update(cloud0=cloud([(-14, 6, 7), (-5, 10, 9), (7, 9, 8), (15, 5, 6), (0, 5, 9)]), cloud1=cloud([(-9, 6, 7), (1, 9, 9), (10, 5, 6)]), cloud2=cloud([(-20, 5, 6), (-10, 9, 9), (3, 11, 10), (14, 8, 8), (22, 5, 5), (0, 5, 9)]))
OUT['balloon'] = draw([(egg(0, 0, 38, 14, 14, 15), 'red'), (egg(0, -.4, 38, 9, 14.4, 15.1), 'yellow'), (egg(0, -.8, 38, 4, 14.8, 15.2), 'red'), (cyl(0, 0, 22.5, 5, 1.6, 'z', 7), 'orange'), (box(0, 0, 7, 5.5, 5, 4.5, 1), 'brown'), (box(0, 0, 11.4, 6.4, 5.8, 1, .8), 'straw')] + [(cap((x, -3, 12), (x, -3, 22), .45), 'brown') for x in (-4.4, 4.4)], 34, 58, 17, 2)
OUT['ufo'] = draw([(egg(0, 0, 9, 17, 9, 4.6), 'grey'), (ball(0, 0, 12, 6.8), 'ice'), (egg(0, -4, 13, 3.4, 3, 4), 'lime')] + [(ball(x, -8 + abs(x) * .3, 7.5, 1.5), 'glow', 'lit') for x in (-11, -5, 1, 7, 12)], 40, 24, 20, 1, marks=[(-2, 15, ['X X', 'X X'])])
OUT['egg'] = draw([(egg(0, 0, 9, 7, 7, 9), 'cream')], 18, 22, 9, 1, marks=[(-4, 12, ['gg', 'gg']), (1, 15, ['ggg', ' gg']), (2, 8, ['gg', 'gg']), (-3, 5, ['ggg'])])
OUT['egg1'] = draw([(egg(0, 0, 9, 7, 7, 9), 'cream')], 18, 22, 9, 1, marks=[(-4, 12, ['gg', 'gg']), (-6, 11, ['X   X   X', ' X X X X ', '  X   X  ']), (-3, 5, ['ggg'])])
OUT['chest0'] = draw([(box(0, 0, 5, 9, 6, 5, .8), 'brown'), (cut(cyl(0, 0, 10, 6, 9, 'x'), box(0, 0, 4, 20, 20, 5)), 'brown')] + [(box(x, 0, 7, 1, 6.6, 7, .4), 'yellow') for x in (-7, 7)] + [(box(0, -6, 9, 1.8, 1.2, 2, .4), 'yellow')], 24, 20, 12, 1)
OUT['chest1'] = draw([(box(0, 0, 5, 9, 6, 5, .8), 'brown'), (box(0, 6, 15, 9, 1.4, 5, 1), 'brown')] + [(box(x, 0, 5, 1, 6.6, 5.4, .4), 'yellow') for x in (-7, 7)] + [(ball(x, 0, z, r), 'glow', 'lit') for x, z, r in ((-5, 10, 2.6), (-1, 11.5, 3), (4, 10.4, 2.8))] + [(ball(2, -2, 12, 2), 'pink')], 24, 24, 12, 1)
OUT['bone'] = draw([(sm(.1, cap((-6, 0, 4), (6, 0, 7), 1.4), ball(-7, 0, 5.6, 2), ball(-6.4, 0, 2.6, 2), ball(6.6, 0, 8.6, 2), ball(7.2, 0, 5.6, 2)), 'cream')], 22, 13, 11, 0)
OUT['gem'] = draw([(poly([(-6, 8), (-3, 12), (3, 12), (6, 8), (0, 1)], 0, 1), 'pink')], 16, 15, 8, 0, marks=[(-3, 11, ['OO', 'O'])])
OUT['shell'] = draw([(sm(.05, *[cap((0, 0, 1), (math.sin(a) * 7, 0, 1 + math.cos(a) * 9), 1, 2) for a in (-.9, -.45, 0, .45, .9)]), 'pink')], 20, 14, 10, 0)
# ---------------- little signs and tool pictures
OUT['heart'] = draw([(sm(.05, ball(-3, 0, 8, 3.8), ball(3, 0, 8, 3.8), poly([(-6, 7), (6, 7), (0, 0)], 0, 2)), 'red')], 16, 14, 8, 0, marks=[(-4, 10, ['O'])])
Z = {'X': '#22203a', 'O': '#ffffff', 'y': '#ffcc34', 'o': '#ff9a3c', 'r': '#ee5548', 'b': '#4a9aea', 'g': '#62c94b', 'G': '#2f9a48', 'n': '#7c4a2c', 'N': '#b0743e', 's': '#98a2bc', 'S': '#666f8e', 'i': '#b4e4fc', 'w': '#fff6d6', 'p': '#ff82b4', 'v': '#7a3fae', 'c': '#d0d8e8'}
OUT['zzz'] = chars(['      OOOO', '        O ', '       O  ', '      OOOO', 'OOO       ', '  O       ', ' O        ', 'OOO       '], Z); OUT['note'] = chars(['   XXXXX', '   XOOOX', '   XX XX', '   X  X ', '   X  X ', ' XXX XX ', 'XOOX XOX', ' XX  XX '], Z); OUT['bang'] = chars([' XXX ', 'XyyyX', 'XyyyX', 'XyyyX', ' XyX ', ' XXX ', 'XyyyX', 'XyyyX', ' XXX '], Z)
def ic(n, m, marks=(), w=24, h=24, gz=2, **k): OUT['t-' + n] = draw(m, w, h, None, gz, marks=marks, **k)
ic('draw', [(tilt(cap((0, 0, 8), (0, 0, 20), 3), 38, 0, 11), 'yellow'), (tilt(cap((0, 0, 20), (0, 0, 22), 3), 38, 0, 11), 'pink'), (tilt(cyl(0, 0, 3, .6, 2.6, 'z', 3), 38, 0, 11), 'cream')], [(-9, 4, ['XX', 'XX'])])
ic('line', [(cap((-7, 0, 4), (7, 0, 17), 1.6), 'blue'), (ball(-7, 0, 4, 3), 'red'), (ball(7, 0, 17, 3), 'red')]); ic('box', [(box(0, 0, 10, 8, 4, 8, 1.6), 'orange')], [(-5, 15, ['XX XX XX', 'X      X', '        ', 'X      X', 'X      X', '        ', 'X      X', 'XX XX XX'])])
ic('erase', [(box(0, 0, 9, 9.4, 5, 5, 2.4), 'yellow'), (box(0, 0, 4.6, 9.2, 5, 2.2, 1.4), 'lime')], [(-6, 13, ['X   X', '  X', '      X   X', ' X    X']), (5, 20, ['O ', ' O'])])
flame = lambda x, z, k, c, y=0: (sm(.12, egg(x, y, z + 5 * k, 5.4 * k, 3 * k, 5 * k), cap((x, y, z + 8 * k), (x + 1.5 * k, y, z + 16 * k), 3.4 * k, .4)), c, 'lit')
ic('heat', [flame(0, 1, 1.15, 'red'), flame(0, 1, .85, 'orange', -2), flame(0, 1, .5, 'yellow', -4)]); ic('cool', [(cap((-math.cos(a) * 9, 0, 11 - math.sin(a) * 9), (math.cos(a) * 9, 0, 11 + math.sin(a) * 9), 1.2), 'ice') for a in (math.pi / 2, math.pi / 6, -math.pi / 6)] + [(cap((math.cos(a) * 6, 0, 11 + math.sin(a) * 6), (math.cos(a + d) * 9, 0, 11 + math.sin(a + d) * 9), 1), 'ice') for a in [i * math.pi / 3 + math.pi / 6 for i in range(6)] for d in (-.36, .36)])
ic('wind', [(cap((-9, 0, z), (x, 0, z), 1.2), 'ice') for z, x in ((14, 4), (9, 7), (4, 1))] + [(cut(sdf.ring(p(x, 0, z + 3), 3 * K, 1.2 * K, 'y'), box(x - 4, 0, z + 2, 4, 4, 4)), 'ice') for x, z in ((4, 14), (7, 9))]); ic('pick', [(sm(.1, box(1, 0, 6, 5, 3, 4.6, 2.4), cap((-1, 0, 8), (-1, 0, 19), 1.9), cap((3, -1, 9), (3, -1, 12), 1.8), cap((-4, 0, 7), (-6, 0, 11), 1.6)), 'skin'), (box(1, 0, 1, 5, 3.6, 1.6, .8), 'blue')])
bar = lambda x: (box(x, 0, 10, 2.4, 3, 7.4, 1.2), 'cream'); tri = lambda x, c='lime', k=1.: (poly([(x - 4 * k, 10 - 7 * k), (x - 4 * k, 10 + 7 * k), (x + 6 * k, 10)], 0, 2, 1), c)
ic('pause', [bar(-4), bar(4)]); ic('play', [tri(0)]); ic('step', [tri(-2), (box(7, 0, 10, 1.6, 3, 7, .8), 'lime')]); ic('fast', [tri(-4, 'orange', .85), tri(4, 'orange', .85)])
ic('slow', [(egg(-1, 0, 8, 8, 5, 6.5), 'green'), (sm(.1, ball(9, 0, 7, 3.2), cap((-6, 0, 3), (-6, 0, 1.4), 1.8), cap((4, 0, 3), (4, 0, 1.4), 1.8)), 'lime')], [(9, 9, ['X'])]); ic('rocket', [(tilt(egg(0, 0, 11, 4, 4, 9), 30, 0, 10), 'white'), (tilt(cyl(0, 0, 17.5, 3, 2.4, 'z', .3), 30, 0, 10), 'red'), (tilt(poly([(-7, 2), (7, 2), (0, 9)], 1, 1), 30, 0, 10), 'red'), (tilt(ball(0, -3, 12, 1.8), 30, 0, 10), 'blue'), (tilt(cap((0, 0, 1), (0, 0, -2), 2, .5), 30, 0, 10), 'glow', 'lit')])
ic('undo', [(cut(sdf.ring(p(1, 0, 9), 6 * K, 1.9 * K, 'y'), box(-6, 0, 5, 6, 5, 5)), 'orange'), (poly([(-10, 11), (-1, 11), (-5.5, 4)], -1, 1, 1), 'orange')]); ic('zoom', [(cap((3, 0, 6), (9, 0, 1), 1.9), 'brown'), (sdf.ring(p(-2, 0, 12), 6.4 * K, 1.6 * K, 'y'), 'grey'), (egg(-2, 1, 12, 6, 1, 6), 'ice')]); ic('worlds', [(ball(0, 0, 10.5, 9), 'blue'), (sm(.2, egg(-4, -7.4, 13, 4, 2, 3), egg(-1, -8, 10, 3, 2, 2)), 'green'), (egg(4, -7.4, 6, 3.6, 2, 2.6), 'green'), (egg(3, -5, 16, 3, 2, 1.6), 'green')])
ic('save', [(box(0, 0, 10, 8, 2, 8, 1), 'blue'), (box(0, -2, 5.6, 5, 1, 3.6, .4), 'white'), (box(1, -2, 15.6, 4, 1, 2.6, .4), 'grey')]); ic('open', [(box(-1, 1, 10, 9, 1, 6, 1), 'straw'), (box(-4, 1, 16, 4, 1, 1.6, .8), 'straw'), (poly([(-9, 3), (7, 3), (11, 12), (-5, 12)], -2, .8, .8), 'yellow')]); ic('star', [(poly([(math.sin(i * math.pi / 5) * (9 if i % 2 == 0 else 4.4), 10 + math.cos(i * math.pi / 5) * (9 if i % 2 == 0 else 4.4)) for i in range(10)], 0, 1.6, .8), 'yellow')])
ic('more', [(box(0, 0, 7, 9.4, 5, 5.4, 1), 'red'), (box(0, 0, 12.6, 9.8, 5.4, 1.4, .8), 'orange'), (sm(.05, cap((-4, 0, 14), (-4, 0, 17.4), 1), cap((-4, 0, 17.4), (4, 0, 17.4), 1), cap((4, 0, 17.4), (4, 0, 14), 1)), 'grey'), (box(0, -5.4, 11, 2, 1, 2, .4), 'yellow')]); ic('disc', [(cyl(0, 0, 6, 8, 5.4, 'z', 3, 1.4), 'teal'), (cyl(0, 0, 14, 3, 5, 'z', 3), 'ice'), (cyl(0, 0, 19, 4, .8), 'ice')], [(-3, 8, ['O  O', ' O ', '   O'])]); ic('last', [(poly([(-9, 10), (0, 17), (0, 3)], 0, 1.6, .8), 'purple'), (poly([(0, 10), (9, 17), (9, 3)], 0, 1.6, .8), 'purple')])
ic('rain', [(sm(.2, egg(-6, 0, 14, 6, 4, 5), egg(1, 0, 17, 7, 5, 6), egg(7, 0, 13.6, 5.4, 4, 4.4)), 'white')] + [(cap((x, 0, z), (x - 1, 0, z - 4), .9), 'blue') for x, z in ((-6, 7), (0, 6), (6, 7), (-3, 3.4), (3, 3.4))], w=30, h=28); OUT['t-pal'] = OUT['dino0'].crop((26, 0, 50, 24))
# worlds
tree_ = lambda x, k=1: [(cap((x, 0, 2), (x, 0, 7 * k), 1.2), 'brown'), (sm(.1, ball(x, 0, 10 * k, 4.6 * k), ball(x - 2.6 * k, 0, 8 * k, 3 * k), ball(x + 2.6 * k, 0, 8 * k, 3 * k)), 'green')]
flower_ = lambda x, z, c: [(cap((x, 0, 1), (x, 0, z), .7), 'green'), (sm(.05, *[ball(x + math.cos(a) * 2.6, 0, z + math.sin(a) * 2.6, 1.7) for a in [i * 1.2566 for i in range(5)]]), c), (ball(x, -1.6, z, 1.4), 'yellow')]
ic('volcano', [(cut(cyl(0, 0, 7, 11, 7, 'z', 3.6, 1), ball(0, 0, 15, 2.6)), 'grey'), (sm(.1, egg(0, -3, 13, 3.6, 3, 1.8), cap((1, -4, 12), (3.6, -8, 5), 1.3)), 'glow', 'lit'), (ball(-1, 0, 18, 1.6), 'orange', 'lit'), (ball(3, 0, 20, 1.2), 'orange', 'lit')]); ic('garden', flower_(-6, 9, 'pink') + flower_(1, 14, 'red') + flower_(7, 8, 'purple') + [(egg(0, 0, 1, 11, 4, 2), 'green')]); ic('winter', [(sm(.05, ball(0, 0, 6, 6), ball(0, 0, 14, 4.4)), 'white'), (cyl(0, 0, 18, 5, .8), 'black'), (cyl(0, 0, 20, 3.2, 1.8), 'black'), (cap((3, -3, 14), (7, -4, 13.4), 1, .4), 'orange'), (sdf.ring(p(0, 0, 10.6), 3.4 * K, 1.3 * K), 'red')], [(0, 16, ['X  X'])]); OUT['t-tank'] = OUT['fish0a']; ic('circuit', [(ball(0, 0, 13, 7), 'glow', 'lit'), (cyl(0, 0, 4.4, 3.4, 2.6), 'grey'), (cyl(0, 0, 1.4, 2, 1), 'black')], [(-3, 14, ['X   X', ' X X ', '  X  '])])
ic('lab', [(sm(.1, cyl(0, 0, 6, 8.4, 5.6, 'z', 2.8, 1), cyl(0, 0, 14, 2.8, 5)), 'lime'), (cyl(0, 0, 18.6, 4, 1), 'ice')], [(-3, 9, ['O  O', ' O   O', '   O'])]); ic('boom', [(ball(-1, 0, 8, 7.4), 'black'), (cyl(3, 0, 14.6, 2.4, 1.4), 'grey'), (cap((3, 0, 16), (7, 0, 19), .8), 'straw'), (ball(8, 0, 20, 2.4), 'glow', 'lit')], [(-5, 12, ['OO', 'O'])]); ic('empty', [(tilt(cap((0, 0, 10), (0, 0, 21), 1.2), 24, 0, 10), 'brown'), (tilt(cyl(0, 0, 5, 6.4, 5, 'z', 3, .8), 24, 0, 10), 'straw'), (tilt(cyl(0, 0, 10, 3.4, 1.2), 24, 0, 10), 'red')]); OUT['t-hand'] = OUT['t-pick']
ic('same', [(box(0, 0, z, 8, 3, 1.8, 1), 'blue') for z in (6, 13)]); ic('q', [], [(-4, 19, ['  XXXXX', ' XyyyyyX', 'XyyXXyyyX', 'XyyX XyyX', ' XX XyyyX', '   XyyyX', '   XyyX', '    XX', '   XXXX', '   XyyX', '   XyyX', '    XX'])] if 0 else []) if 0 else None
OUT['t-q'] = chars(['  XXXXX  ', ' XyyyyyX ', 'XyyXXyyyX', 'XyyX XyyX', ' XX XyyyX', '   XyyyX ', '   XyyX  ', '    XX   ', '   XXXX  ', '   XyyX  ', '   XyyX  ', '    XX   '], Z); OUT['t-up'] = chars(['    XX    ', '   XggX   ', '  XggggX  ', ' XggggggX ', 'XggggggggX', 'XXXXggXXXX', '   XggX   ', '   XggX   ', '   XggX   ', '    XX    '], Z); OUT['t-plus'] = chars(['  XXXX  ', '  XOOX  ', 'XXXOOXXX', 'XOOOOOOX', 'XOOOOOOX', 'XXXOOXXX', '  XOOX  ', '  XXXX  '], Z); OUT['t-eq'] = chars(['XXXXXXXX', 'XOOOOOOX', 'XXXXXXXX', '        ', 'XXXXXXXX', 'XOOOOOOX', 'XXXXXXXX'], Z); OUT['t-go'] = OUT['t-play']
# ---------------- one jar for every element
G = dict(flame=['   r    ', '  rr r  ', ' rrorr  ', ' roorrr ', 'rroyyorr', 'royyyyor', 'royOOyor', ' ryOOyr '], leaf=['     GG ', '  GGggG ', ' GggggG ', ' GgGggG ', 'GgGgggG ', 'GGgggG  ', 'G GGG   ', 'n       '], cloud=['  OOO   ', ' OOOOO  ', 'OOOOOOOO', 'cOOOOOOc', ' cccccc ', ' b b  b ', 'b  b b  '], bolt=['   yyyy ', '  yyyy  ', ' yyyy   ', 'yyyyyyy ', '   yyy  ', '  yyy   ', ' yy     ', 'y       '], batt=['   ss   ', ' XXXXXX ', ' XggggX ', ' XgOOgX ', ' XOOOOX ', ' XgOOgX ', ' XSSSSX ', ' XXXXXX '], lamp=['  yyyy  ', ' yyOOyy ', ' yOyyyy ', ' yyyyyy ', '  yyyy  ', '   ss   ', '   SS   ', '   ss   '], copy=['ppppp   ', 'pOOOp   ', 'pOpvvvvv', 'pOpvOOOv', 'pppvOOOv', '   vOOOv', '   vvvvv'], drain=[' SSSSSS ', 'SXXXXXXS', 'SXsXsXsS', 'SXsXsXsS', 'SXsXsXsS', 'SXXXXXXS', ' SSSSSS '],
  tnt=['      y ', '    nn  ', ' rrrrrr ', ' rOOOOr ', ' rXXXXr ', ' rOOOOr ', ' rrrrrr ', ' rrrrrr '], fuse=['       y', '      oy', '    NN  ', '  NN    ', ' N   NN ', ' N  N  N', '  NN   N', '      N '], fw=['   r    ', '  rrr   ', '  yyy   ', '  bbb   ', '  yyy   ', ' rbbbr  ', 'rr n rr ', '   n    '], hole=['  vvvv  ', ' vXXXXv ', 'vXXXXXXv', 'vXXOXXXv', 'vXXXXXXv', 'vXXXXXXv', ' vXXXXv ', '  vvvv  '], fan=[' bb  bb ', 'bbbb bbb', ' bbbbbb ', '  bXXb  ', '  bXXb  ', ' bbbbbb ', 'bbb bbbb', ' bb  bb '], mag=[' rrrrrr ', 'rrrrrrrr', 'rrr  rrr', 'rr    rr', 'rr    rr', 'rr    rr', 'ss    ss', 'cc    cc'], fish=['        ', 'o  ooo  ', 'oooooOXo', ' oooooo ', 'oooooooo', 'o  ooo  '], bug=['  XXXX  ', ' XOXXOX ', ' rrXXrr ', 'rXrXXrXr', 'rrrXXrrr', 'rXrXXrXr', ' rrXXrr '], ant=[' X    X ', '  X  X  ', '  XXXX  ', '   XX   ', ' XXXXXX ', 'X  XX  X', '  XXXX  ', ' XXXXXX ', ' X XX X '], block=['aaaaaaaa', 'albbbbba', 'abbbbbda', 'abblbbda', 'abbbbbda', 'abbbdbda', 'addddddа'.replace('а', 'a'), 'aaaaaaaa'], seeds=['   GG   ', '  Gg    ', '   n    ', ' NN  NN ', 'NnnNNnnN', 'NnnNNnnN', ' NN  NN '])
J = [(1, '#F2C86B', 'pow'), (2, '#3D7BFF', 'liq'), (3, '#8A8FA8', 'block'), (4, '#A8693A', 'block'), (5, 0, 'flame'), (6, '#FF5A1F', 'liq'), (7, '#C9D6FF', 'gas'), (8, 0, 'leaf'), (9, 0, 'seeds'), (11, '#A6E2FF', 'block'), (12, '#F4FAFF', 'pow'), (13, '#4A3420', 'liq'), (15, 0, 'cloud'), (16, '#9FE8F0', 'block'), (17, 0, 'fish'), (18, 0, 'bug'), (21, '#F0F0F8', 'pow'), (22, '#4F9BE8', 'liq'), (23, '#7CFF3A', 'liq'), (24, '#9AA6B8', 'block'), (26, '#5A5470', 'pow'), (27, 0, 'bolt'), (28, 0, 'batt'), (29, 0, 'copy'), (30, 0, 'drain'), (31, '#5B5F73', 'block'), (32, '#8A5E38', 'pow'), (33, '#6A4629', 'liq'), (34, 0, 'lamp'), (35, 0, 'fuse'), (36, 0, 'tnt'), (37, '#C6F65B', 'liq'), (38, 0, 'fw'), (40, '#A5674A', 'pow'), (41, '#B6E36F', 'gas'), (42, '#38383E', 'pow'), (43, '#C9C4BE', 'pow'), (44, '#D9F2FF', 'liq'), (45, '#F2A81D', 'liq'), (46, '#C9CDD6', 'liq'), (47, '#A9A59C', 'liq'), (48, '#8A857C', 'pow'), (49, 0, 'hole'), (50, 0, 'fan'), (51, 0, 'mag'), (52, 0, 'ant'), (53, '#5D6470', 'pow')]
def jar(i, col, kind):
    W_, H_ = 20, 23; a = np.zeros((H_, W_, 4), np.uint8); r = np.random.RandomState(i); ins = lambda x, y: 5 <= y <= 20 and 2 <= x <= 17 and not ((x in (2, 17)) and y in (5, 20)); X = (30, 26, 54)
    for y in range(H_):
        for x in range(W_):
            if ins(x, y): a[y, x] = (*((206, 236, 246) if x + y < 16 else (178, 216, 236)), 255)
            elif 1 <= x <= 18 and 4 <= y <= 21 and any(ins(x + d, y + e) for d, e in ((1, 0), (-1, 0), (0, 1), (0, -1))): a[y, x] = (*X, 255)
    for y in range(0, 5):
        for x in range(5, 15): a[y, x] = (*(X if y == 0 and x in range(6, 14) or x in (5, 14) and y in (1, 2, 3) or y == 4 else (232, 170, 96) if x < 9 else (196, 128, 64)), 255) if not (y == 0 and x in (5, 14)) else (0, 0, 0, 0)
    if col:
        c = np.array([int(col[k:k + 2], 16) for k in (1, 3, 5)], float); sh = lambda k: tuple(np.clip(c * k + (18 if k > 1 else 0), 0, 255).astype(int))
    if kind in ('pow', 'liq'):
        for x in range(2, 18):
            top = 10 + (round(abs(x - 9) * .45) if kind == 'pow' else 0)
            for y in range(top, 21):
                if ins(x, y): q = r.rand(); a[y, x, :3] = sh(1.28) if y == top or (q < .13 and kind == 'pow') else sh(.72) if (q > .84 and kind == 'pow') or x > 15 or y > 19 else sh(1)
        if kind == 'liq':
            for x, y in ((6, 13), (11, 15), (7, 17), (13, 12)): a[y, x, :3] = sh(1.45)
    elif kind == 'gas':
        for cx, cy, q in ((7, 9, 3), (12, 12, 3.6), (8, 16, 3.2)):
            for y in range(5, 21):
                for x in range(3, 17):
                    if math.hypot(x - cx, y - cy) < q and ins(x, y): a[y, x, :3] = sh(1.1 if y < cy else .86)
    else:
        g = G[kind]; Q = dict(Z)
        if col: Q.update(a='#%02x%02x%02x' % sh(.5), b='#%02x%02x%02x' % sh(1), l='#%02x%02x%02x' % sh(1.35), d='#%02x%02x%02x' % sh(.75))
        y0 = 19 - len(g) if len(g) > 6 else 10
        for j, row in enumerate(g):
            for k, ch in enumerate(row):
                if ch in Q and ins(6 + k, y0 + j): a[y0 + j, 6 + k, :3] = [int(Q[ch][m:m + 2], 16) for m in (1, 3, 5)]
    for y in range(7, 15): a[y, 3, :3] = (255, 255, 255)
    a[17, 3, :3] = (255, 255, 255)
    return Image.fromarray(a)
for j in J: OUT[f'j{j[0]}'] = jar(*j)
if __name__ == '__main__':
    [f.unlink() for f in H.glob('*.png') if f.stem != 'tile']   # tile.png is a picture of the game itself
    for n, im in OUT.items():
        im = im.crop(im.getbbox()) if n[:2] != 'zz' else im; im.resize((im.width * 4, im.height * 4), 0).save(H / f'{n}.png')
    print(len(OUT))
