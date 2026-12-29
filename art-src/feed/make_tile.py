import re
from kit import *
KEEP = 'v1|v2|v3|y1|y2|y3|vm|bl4|bl8|bl16|rough|felt|chrome|chromeh'
def embed(n, pre, x, y, s, rot=0):
    t = (OUT / f'{n}.svg').read_text(); vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', t)[1].split()]
    own = t.split('</linearGradient></defs>')[0] if False else ''
    m = re.search(r'<defs>(.*?)</defs>(.*)</svg>$', t, re.S); extra = m[1].replace(DEFS, ''); b = m[2]
    r = lambda q: re.sub(r'url\(#(?!(?:%s)\))' % KEEP, f'url(#{pre}', q.replace('id="', f'id="{pre}'))
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s}) translate({-vb[2]/2} {-vb[3]/2})">{r(extra)}{r(b)}</g>'
i = [0]
def T(n, x, y, s, rot=0): i[0] += 1; return embed(n, f't{i[0]}_', x, y, s, rot)
b = T('bg-wall', 320, 190, .66) + T('neon-on', 118, 74, .38, -5) + T('jukebox', 590, 292, .56)
b += T('munch', 330, 330, .66) + T('eye', 264, 238, .92) + T('eye', 392, 232, .82) + T('pupil', 272, 226, .76) + T('pupil', 392, 222, .68) + T('nose', 332, 318, .62) + T('m-open', 328, 408, .56)
b += T('blink', 62, 408, .42) + ''.join(T('eye', x, y, s) + T('pupil', x + 5, y - 3, s * .82) for x, y, s in [(62, 364, .34), (16, 378, .25), (110, 374, .27)]) + T('m-mini', 62, 432, .5)
b += T('f-berry', 324, 392, .42, 16) + T('f-cake', 508, 128, .5, 18) + T('f-banana', 176, 178, .42, -20) + T('f-melon', 468, 430, .52, -10) + T('f-cherry', 210, 440, .4, 10) + T('f-cookie', 588, 440, .42, 12) + T('p-star', 440, 60, .4, 12) + T('p-heart', 232, 60, .36, -12) + T('p-star', 142, 300, .3, -10)
save('tile', 640, 480, b)
