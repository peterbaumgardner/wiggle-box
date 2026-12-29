# props, characters and the glasshouse (run by make.py)
def eye(x,y,r):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fffdf4" stroke="{INK}" stroke-width="{max(2,r*.16):.1f}"/>'
def shut(x,y,r):return stroke(smooth([(x-r,y+r*.2),(x,y-r*.45),(x+r,y+r*.2)],8,False),3.6,3)
def smile(x,y,r):return stroke(smooth([(x-r,y-r*.3),(x,y+r*.35),(x+r,y-r*.3)],8,False),3.4,2.6)
def cheek(x,y,r):return f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.66}" fill="#ee9d8f" fill-opacity=".6"/>'
def shadow(x,y,rx,ry=10):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{INK}" fill-opacity=".22" filter="url(#sf)"/>'
# ---------- growing ----------
def soil(x,y,rx,ry):
    P=smooth([(x-rx,y+ry*.7),(x-rx*.7,y-ry*.2),(x-rx*.2,y-ry*.8),(x+rx*.35,y-ry*.7),(x+rx*.8,y-ry*.1),(x+rx,y+ry*.7),(x,y+ry)]);r=random.Random(rx)
    return eng(P,'#a9805a',18,4,1.4,(.5,1),2.6)+''.join(f'<ellipse cx="{x+r.uniform(-.7,.7)*rx:.1f}" cy="{y+r.uniform(-.2,.7)*ry:.1f}" rx="{r.uniform(1.6,3.6):.1f}" ry="1.8" fill="{INK}" fill-opacity=".7"/>' for _ in R(9))
pic('g0',120,90,soil(60,60,46,22)+eng(S((60,16,1),(70,30),(66,46),(60,50),(54,46),(50,30)),BUTTER,30,4,1.2,(1,1),2.4))
pic('g1',120,130,soil(60,108,40,16)+stem([(60,108),(61,84),(60,64)],7)+leaf(60,72,46,30,-2.6)+leaf(60,70,46,30,-.5))
pic('g2',160,220,soil(80,198,42,16)+stem([(80,198),(84,140),(80,70)],8)+leaf(80,170,62,30,-2.55)+leaf(82,146,58,28,-.55)+petal(80,84,56,40,-1.571,SAGE,1,4,1)+petal(80,86,34,26,-1.95,LEAF,1,2,-1)+petal(80,86,34,26,-1.19,LEAF,1,2,1))
def wilt(c,k):
    o=out(smooth([(100,296),(98,220),(92,150),(118,112),(150,124),(152,150)],10,False),7,False,'#6b5540')
    o+=petal(98,236,58,24,2.5,'#b7a274',1,2)+petal(98,214,52,22,.75,'#b7a274',1,2)
    for i in R(6):o+=petal(152,150,48,22,1.571+(i-2.5)*.34,c,k,3,1,2.2,'#5a4636')
    return o+eng(ell(152,148,15,12),'#a08a5c',30,4,1.2,(1,1),2.2)+petal(70,290,26,14,.1,c,1,1)
pic('wilt0',200,300,wilt('#cbb594',1));pic('wilt1',200,300,wilt('#c6a49a',0))
pic('pebble',150,110,shadow(75,94,56)+eng(S((16,82),(24,46),(64,22),(112,32),(136,66),(120,94),(60,98)),'#cfc9bb',25,5,1.4,(1,1),3)+smile(78,70,11)+f'<circle cx="60" cy="58" r="4" fill="{INK}"/><circle cx="96" cy="58" r="4" fill="{INK}"/>')
def pot(c,style):
    o=eng(S((30,62,1),(130,62,1),(116,150,1),(80,156),(44,150,1)),c,86,5,1.5,(1,.15),3)
    if style==1:o+=out(smooth([(36,98),(52,108),(66,98),(80,108),(94,98),(108,108),(122,98)],6,False),2.6,False)
    if style==2:o+=''.join(f'<circle cx="{x}" cy="104" r="6" fill="#fbf1d6" stroke="{INK}" stroke-width="2"/>' for x in (52,80,108))
    return o+eng(S((20,38,1),(80,32),(140,38,1),(136,66,1),(80,72),(24,66,1)),mix(c,'#fbf1d6',.18),86,5,1.5,(1,.15),3)+eng(ell(80,39,58,9),'#8a6242',10,3.6,1.2,(0,1),2.4)
pic('pot0',160,166,pot(TERRA,0));pic('pot1',160,166,pot('#86a9b4',1));pic('pot2',160,166,pot('#d9b765',2))
# ---------- seed packets ----------
NAMES=['Tulipa','Bellis','Papaver','Campanula','Helianthus','Digitalis','Rosa','Mirabilis'];PC=['#f3d3c4','#d7e3c6','#d3e2e2','#f6e6b8','#cfdcea','#e6efd2','#f3e4cf','#e4d8ec']
for i in R(8):
    pic(f'pk{i}',170,220,shadow(88,206,66)+eng(S((14,16,1),(156,12,1),(158,204,1),(12,208,1)),PC[i],86,6,1.1,(1,.6),3,0,.62)+f'<path d="M14 34L156 30" stroke="{INK}" stroke-width="2" stroke-dasharray="7 5"/><rect x="25" y="46" width="120" height="148" fill="#fffaf0" stroke="{INK}" stroke-width="2.4"/><rect x="30" y="51" width="110" height="138" fill="none" stroke="{INK}" stroke-width="1"/>'
      +f'<g transform="translate(43 50) scale(.42)">{OUT[f"f{i}"][2]}</g><text x="85" y="186" font-family="Emilys Candy" font-size="{19 if len(NAMES[i])<9 else 16}" fill="{INK}" text-anchor="middle">{NAMES[i]}</text>')
# ---------- the watering-can bird ----------
def can(tip=0):
    o=shadow(190,292,120)+''
    o+=out(smooth([(286,120),(352,96),(366,176),(300,226)],12,False),17,False)+out(smooth([(286,120),(352,96),(366,176),(300,226)],12,False),10,False,'#9fc0bd')
    o+=out(smooth([(150,112),(190,36),(262,44),(276,110)],12,False),15,False)+out(smooth([(150,112),(190,36),(262,44),(276,110)],12,False),8.5,False,'#9fc0bd')
    o+=eng(S((170,226,1),(110,170),(74,112),(100,96),(146,146),(176,170,1)),'#8fb6b3',60,5,1.5,(1,1),3)
    o+=eng(S((136,108,1),(212,98),(296,108,1),(308,276,1),(216,290),(128,276,1)),'#a7cac6',86,5.5,1.6,(1,.1),3.4)
    for y in (134,250):o+=out(smooth([(133,y),(216,y+12),(302,y)],10,False),3,False)+out(smooth([(133,y+7),(216,y+19),(302,y+7)],10,False),1.6,False)
    o+=petal(222,176,86,62,.12,'#e7a06f',0,5,1)+petal(224,192,70,46,.34,'#d9835a',0,4,1)
    # robin's head on the end of the spout
    o+=eng(S((40,116),(34,72),(62,40),(104,42),(126,74),(116,116),(80,134)),'#b99770',40,5,1.4,(1,1),3)
    o+=eng(S((52,116),(48,88),(66,76),(90,92),(104,120),(80,134)),'#e88457',50,5,1.3,(1,1),2.4)
    o+=eng(S((42,78,1),(4,92,1),(42,104,1)),BUTTER,20,4,1.2,(0,1),2.6)+out([(8,92),(44,91)],2,False)+eye(72,74,14)
    return o+''.join(stroke([(70+k*10,42),(74+k*13,18)],4,.8) for k in (0,1,2))
pic('can',384,310,can())
# ---------- snail in a hat ----------
def snail(hid):
    o=shadow(160,232,120)
    if not hid:
        o+=eng(S((30,206),(14,150),(24,104),(56,92),(78,112),(84,160),(120,196),(270,206),(296,230,1),(60,234)),'#ead2a6',30,5,1.4,(.4,1),3)
        for x0,x1 in ((38,24),(62,72)):o+=out([(x0,100),(x1,58)],5,False)
        o+=eye(24,52,15)+eye(72,52,15)+smile(40,152,12)+cheek(62,142,11)
    else:o+=eng(S((70,226),(96,200),(240,200),(268,230,1),(80,234)),'#ead2a6',30,5,1.4,(.4,1),3)
    o+=eng(ell(180,138,94,88),'#d99a78',45,6,1.6,(1,1),3.4)
    sp=[(184+math.cos(t*.3)*(86-t*2.1),142+math.sin(t*.3)*(80-t*2.0)) for t in R(0,40)];o+=stroke(sp,5,2)+stroke([(p[0]+5,p[1]+4) for p in sp],1.8,.6)
    for k in R(26):
        a=k*2*pi/26;o+=stroke([(180+math.cos(a)*91,138+math.sin(a)*85),(180+math.cos(a)*74,138+math.sin(a)*69)],2.4,.4)
    if hid:o+=eye(98,190,0.1)
    hx0,hy=(48,36) if not hid else (150,58)
    o+=eng(S((hx0-32,hy-2),(hx0,hy+6),(hx0+34,hy-6),(hx0,hy-10)),'#6d5a78',20,4,1.4,(1,1),2.6)+eng(S((hx0-18,hy-6,1),(hx0-22,hy-54,1),(hx0,hy-60),(hx0+20,hy-56,1),(hx0+18,hy-8,1),(hx0,hy-2)),'#7f6a8c',86,4.5,1.6,(1,.2),2.8)+eng(S((hx0-18,hy-10,1),(hx0-19,hy-24,1),(hx0,hy-20),(hx0+18,hy-26,1),(hx0+18,hy-12,1),(hx0,hy-6)),ROSE,86,5,1,(1,0),2)
    return o
def sn(h):return f'<g transform="translate(6 34)">{snail(h)}</g>'
pic('snail',316,282,sn(0));pic('snail-in',316,282,sn(1))
# ---------- mole ----------
def mole(joy):
    o=eng(S((44,280),(36,180),(52,96),(110,48),(170,48),(226,96),(244,180),(236,280)),'#8d7f8e',70,5,1.6,(1,.4),3.4)
    for s in (-1,1):
        X=lambda x:140+s*x;P=S((X(96),214),(X(120),186),(X(132),208),(X(120),244),(X(92),256),(X(76),238));o+=eng(P,'#efb9a8',30,5,1.2,(1,1),2.8)+''.join(stroke([(X(118-k*11),240+k*3),(X(122-k*11),262+k*2)],5,.8) for k in (0,1,2))
    o+=eng(S((82,152),(106,126),(140,118),(174,126),(198,152),(176,186),(140,196),(104,186)),'#e8d5c2',40,5,1.2,(1,1),2.6)
    for s in (-1,1):
        x=140+s*42;o+=f'<circle cx="{x}" cy="108" r="30" fill="#fffdf4" fill-opacity=".95" stroke="{INK}" stroke-width="7"/><circle cx="{x}" cy="108" r="30" fill="none" stroke="{BUTTER}" stroke-width="3"/>'
        if joy:o+=shut(x,110,16)
    o+=out([(128,104),(140,98),(152,104)],5,False)+eng(ell(140,148,20,15),'#e98f86',30,4,1.2,(1,1),2.8)+f'<ellipse cx="134" cy="142" rx="6" ry="4" fill="#fff"/>'
    o+=(eng(S((118,168),(140,174),(162,168),(152,190),(140,196),(128,190)),'#9c4a4c',20,4,1,(0,1),2.4) if joy else smile(140,176,13))
    # sun hat
    return o+eng(S((58,66),(140,82),(222,60),(208,42),(140,54),(72,46)),'#e9cf8a',15,5,1.4,(1,1),3)+eng(S((92,56,1),(96,20),(138,6),(182,18),(190,52,1),(140,64)),'#f2dca0',60,5,1.4,(1,1),3)+eng(S((92,54,1),(94,40,1),(140,48),(187,36,1),(190,50,1),(140,64)),'#8fb06e',86,5,1,(1,0),2.2)
pic('mole',280,290,mole(0));pic('mole-joy',280,290,mole(1))
pic('mound',340,120,shadow(170,104,140)+eng(S((10,108),(40,66),(84,60),(110,30),(150,40),(190,24),(228,48),(264,52),(300,76),(330,108),(170,116)),'#a9805a',18,5.5,1.6,(.4,1),3.2)+''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{INK}"/>' for x,y in ((80,84),(130,64),(200,60),(250,88),(170,92))))
pic('hole',340,90,eng(ell(170,46,140,34),'#5b4030',8,4,1.8,(0,-1),3.2,1,.1))
# ---------- winged visitors ----------
def bee(up):
    o=''
    for x,a in ((112,-1.9 if up else -2.6),(136,-1.2 if up else -.55)):o+=petal(x,78,76,44,a,'#e6eef0',0,4,1,2.2)
    P=S((28,104),(40,74),(90,60),(150,66),(186,94),(202,104,1),(184,122),(140,144),(80,146),(40,132));o+=eng(P,BUTTER,60,5,1.4,(.5,1),3);c=uid();o+=f'<clipPath id="{c}"><path d="{d(P)}"/></clipPath><g clip-path="url(#{c})">'+''.join(f'<path d="{d(S((x,50),(x+18,50),(x+24,104),(x+18,160),(x-2,160),(x+4,104)))}" fill="{INK}"/>' for x in (86,124,160))+'</g>'
    return o+eye(56,98,14)+smile(50,124,9)+stroke([(48,72),(40,46),(28,40)],3,2)+stroke([(66,66),(64,38),(54,30)],3,2)+f'<circle cx="28" cy="40" r="4" fill="{INK}"/><circle cx="54" cy="30" r="4" fill="{INK}"/>'
pic('bee0',212,160,bee(0));pic('bee1',212,160,bee(1))
def fly(c1,c2):
    o=''
    for s in (-1,1):
        X=lambda x:110+s*x
        o+=eng(S((X(6),84,1),(X(40),26),(X(88),14),(X(102),48),(X(74),88),(X(30),98)),c1,60,5,1.3,(s*.5,1),2.8)+eng(S((X(6),92,1),(X(44),96),(X(74),118),(X(58),152),(X(28),146),(X(10),116)),c2,60,5,1.3,(s*.5,1),2.8)
        o+=f'<circle cx="{X(72)}" cy="48" r="11" fill="#fffaf0" stroke="{INK}" stroke-width="2.4"/><circle cx="{X(72)}" cy="48" r="4" fill="{INK}"/><circle cx="{X(46)}" cy="124" r="7" fill="#fffaf0" stroke="{INK}" stroke-width="2"/>'
        o+=stroke([(110+s*3,60),(110+s*14,30),(110+s*26,20)],2.6,1.6)
    return o+eng(ell(110,100,8,42),'#7a6250',20,4,1.4,(1,0),2.6)
pic('fly0',220,166,fly('#ee9a62','#f2cf6b'));pic('fly1',220,166,fly('#94a6d4','#e4a3b8'))
# ---------- odd plants ----------
def cactus(p):
    o=f'<g transform="translate(20 150)">{pot(TERRA,1)}</g>'
    o+=eng(S((62,190),(52,120),(66,64),(100,46),(134,64),(148,120),(138,190)),'#9dbb82',88,8,1.8,(1,.2),3.2,0)
    o+=eng(S((56,130),(26,128),(10,104),(14,74),(30,68),(38,84),(40,102),(58,104)),'#9dbb82',60,6,1.5,(1,1),2.8)+eng(S((144,112),(168,108),(176,84),(176,60),(192,56),(202,72),(198,110),(176,134),(146,138)),'#9dbb82',60,6,1.5,(1,1),2.8)
    r=random.Random(5)
    for _ in R(26):x,y=r.uniform(66,134),r.uniform(70,180);o+=stroke([(x-4,y-4),(x+4,y+3)],1.8,.8)+stroke([(x+4,y-4),(x-4,y+3)],1.8,.8)
    for i in R(7):a=i*2*pi/7;o+=petal(100+math.cos(a)*5,42+math.sin(a)*5,24,16,a,'#ee9fb0',0,2,1,1.8)
    o+=eng(ell(100,42,8),BUTTER,30,3,1,(1,1),1.8)
    return o+(shut(82,112,13)+shut(118,112,13)+eng(ell(100,136,9,11),'#9c4a4c',20,4,1,(0,1),2.4) if p else eye(82,110,14)+eye(118,110,14)+smile(100,136,11))+cheek(68,130,8)+cheek(132,130,8)
pic('cactus',214,312,cactus(0));pic('cactus-ow',214,312,cactus(1))
def trap(op):
    o=f'<g transform="translate(34 150)">{pot("#86a9b4",2)}</g>'+stem([(114,192),(120,150),(114,118)],10)+leaf(114,190,74,32,-2.75)+leaf(116,190,74,32,-.4)
    if op:
        o+=eng(S((114,124),(60,112),(28,66),(44,40),(84,70),(112,96)),'#e58a86',40,5,1.4,(1,1),3)+eng(S((114,124),(168,112),(200,66),(184,40),(144,70),(116,96)),'#e58a86',40,5,1.4,(1,1),3)
        o+=''.join(stroke([(44+k*11,42+k*8.5),(52+k*11,16+k*9)],4.4,.8)+stroke([(184-k*11,42+k*8.5),(176-k*11,16+k*9)],4.4,.8) for k in R(6))+eye(82,102,11)+eye(146,102,11)
    else:
        o+=eng(S((114,130),(72,118),(54,78),(72,44),(114,34),(156,44),(174,78),(156,118)),'#9dbb82',70,5,1.5,(1,.5),3)+out(smooth([(56,80),(84,90),(114,92),(144,90),(172,80)],8,False),3.4,False)+''.join(stroke([(64+k*20,84+(k%2)*3),(66+k*20,104-(k%2)*36)],4.4,.8) for k in R(6))+shut(92,64,11)+shut(136,64,11)
    return o
pic('trap',228,316,trap(1));pic('trap-shut',228,316,trap(0))
def fern():
    o=''.join(out([(150,6),(x,120)],2.4,False) for x in (74,150,226));r=random.Random(2)
    for a in (2.75,2.35,1.95,1.55,1.15,.75,.38,3.0,.1):
        L=150 if .5<a<2.7 else 120;pts=smooth([(150+math.cos(a)*24,136),(150+math.cos(a)*(L*.55),128+math.sin(a)*L*.34),(150+math.cos(a)*L*.86,128+math.sin(a)*L*1.0+30)],14,False);o+=stroke(pts,3.6,1.2)
        for k in R(3,len(pts)-1,2):
            p,q=pts[k],pts[k-1];t=math.atan2(p[1]-q[1],p[0]-q[0]);sz=27*(1-k/len(pts)*.7)
            for s in (-1,1):o+=petal(p[0],p[1],sz,10,t+s*1.15,LEAF if s>0 else SAGE,1,0,1,1.6)
    return o+eng(S((66,116,1),(234,116,1),(214,156),(150,176),(86,156)),WOOD,86,5,1.6,(1,.2),3)+''.join(out(smooth([(68+k*4,124+k*14),(150,136+k*15),(232-k*4,124+k*14)],8,False),2,False) for k in R(3))
pic('fern',300,330,fern())
pic('trowel',90,250,eng(S((45,6),(62,14),(60,84),(45,96),(30,84),(28,14)),ROSE,86,5,1.5,(1,.2),3)+eng(S((40,92,1),(50,92,1),(52,130,1),(38,130,1)),'#b9c2c0',86,4,1.3,(1,0),2.6)+eng(S((22,130),(45,122),(68,130),(72,190),(45,244,1),(18,190)),'#cdd6d4',86,5,1.6,(1,.3),3))
pic('worm',150,70,eng(S((8,52),(26,28),(52,34),(66,54),(84,46),(98,24),(126,18),(142,34),(134,52),(112,46),(100,58),(76,68),(54,58),(38,48),(24,62)),'#eba9a0',86,6,1.4,(.3,1),2.6)+eye(124,32,8)+f'<circle cx="122" cy="33" r="3.4" fill="{INK}"/>')
pic('pupil',36,36,f'<circle cx="18" cy="18" r="15" fill="{INK}"/><circle cx="12" cy="11" r="5" fill="#fff"/>')
pic('drop',44,60,eng(S((22,4,1),(36,30),(36,44),(22,56),(8,44),(8,30)),'#a9d2dc',60,4,1.1,(1,1),2.4))
for i,c in enumerate((ROSE,BUTTER,'#94a6d4','#fffaf0')):pic(f'pt{i}',56,40,petal(6,20,44,28,0,c,0,3,1,2))
# ---------- signs and labels ----------
pic('stake',150,190,eng(S((64,84,1),(86,84,1),(82,184,1),(74,188,1),(66,182,1)),WOOD,88,4,1.4,(1,0),2.6)+eng(S((10,14,1),(140,8,1),(144,90,1),(8,94,1)),'#f2dfb4',4,7,1.3,(.2,1),3.2,0,.5)+f'<circle cx="20" cy="24" r="3" fill="{INK}"/><circle cx="132" cy="20" r="3" fill="{INK}"/>')
# ---------- tree parts ----------
def fruit(c,ripe):
    o=eng(S((80,34),(116,20),(146,46),(150,92),(124,136),(80,144),(36,136),(10,92),(14,46),(44,20)),c,50,7,1.5,(1,1),3.6,1,.5)+stroke(smooth([(80,38),(84,20),(98,6)],8,False),7,4)
    return o+leaf(86,22,54,26,-.2 if not ripe else -.3)+stroke(smooth([(26,84),(26,60),(44,40)],8,False),4,1.2,'#fffaf0')
pic('fr0',160,150,fruit('#cfe0a0',0));pic('fr2',160,150,fruit('#e9e2c4',0))
def sprig(seed):
    r=random.Random(seed);o=out(smooth([(20,150),(80,110),(150,90),(210,40)],10,False),5,False)
    for k in R(9):t=k/8;x,y=20+190*t,150-110*t+18*math.sin(t*6);o+=leaf(x,y,r.uniform(56,78),r.uniform(28,36),-.55+(-1.1 if k%2 else .9)+r.uniform(-.2,.2),SAGE if r.random()<.5 else LEAF)
    return o
pic('sprig0',270,220,sprig(1));pic('sprig1',270,220,sprig(8))
# ---------- icons ----------
I=lambda n,b:pic('i-'+n,96,96,b)
mini=lambda f,x,y,k:f'<g transform="translate({x} {y}) scale({k})">{OUT[f][2]}</g>'
I('garden',f'<g transform="translate(14 38) scale(.42)">{pot(TERRA,0)}</g>'+mini('f1',22,-3,.26))
I('array',''.join(f'<g transform="translate({x} {y}) scale(.21)">{OUT["f0" if (x+y)%3 else "f4"][2]}</g>' for y in (-4,42) for x in (0,28,56)))
I('tree',eng(S((42,50,1),(54,50,1),(56,82),(66,92,1),(30,92,1),(40,82)),WOOD,86,4,1.3,(1,0),2.6)+eng(S((12,44),(18,18),(48,6),(78,18),(84,44),(66,62),(30,62)),LEAF,50,5,1.4,(1,1),3)+''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="#ee8a5e" stroke="{INK}" stroke-width="2.4"/>' for x,y in ((32,32),(62,26),(52,48))))
I('sieve',eng(S((18,30,1),(78,30,1),(70,86,1),(26,86,1)),TERRA,86,4.5,1.4,(1,0),2.8)+f'<g transform="translate(29 -20) scale(.19)">{OUT["f7"][2]}</g>'+eng(S((12,24,1),(84,24,1),(82,44,1),(14,44,1)),'#e8a87e',86,4.5,1.4,(1,0),2.8))
I('venn',f'<circle cx="35" cy="48" r="29" fill="#ee9fb0" fill-opacity=".65" stroke="{INK}" stroke-width="3.4"/><circle cx="61" cy="48" r="29" fill="#94a6d4" fill-opacity=".55" stroke="{INK}" stroke-width="3.4"/>')
I('new',out(smooth([(76,58),(62,78),(36,78),(18,56),(24,30),(48,18),(70,28)],10,False),9,False)+out(smooth([(76,58),(62,78),(36,78),(18,56),(24,30),(48,18),(70,28)],10,False),4,False,'#8fb06e')+eng(S((60,38,1),(88,40,1),(78,12,1)),LEAF,40,4,1.2,(1,1),2.8))
I('ok',out([(16,52),(38,76),(82,20)],15,False)+out([(17,52),(38,74),(80,22)],8,False,'#8fb06e'))
# ---------- top bar ----------
HB=lambda n,b:pic('bg-'+n,120,120,b)
HB('back',eng(S((10,60,1),(56,18,1),(56,44,1),(110,40,1),(110,82,1),(56,78,1),(56,104,1)),ROSE,86,6,1.6,(.2,1),4))
SPK=eng(S((10,46,1),(32,46,1),(62,18,1),(62,102,1),(32,74,1),(10,74,1)),LEAF,86,6,1.6,(1,.2),4)
ar=lambda x,r:out(smooth([(x,60-r),(x+r*.55,60),(x,60+r)],8,False),5,False)
HB('snd',SPK+ar(74,18)+ar(88,32));HB('mut',SPK+out([(78,44),(106,76)],7,False,'#a8413f')+out([(106,44),(78,76)],7,False,'#a8413f'))
HB('mus',eng(ell(34,92,20,14,rot=-.3),LILAC,30,5,1.4,(1,1),3.4)+eng(ell(88,80,20,14,rot=-.3),LILAC,30,5,1.4,(1,1),3.4)+out([(52,88),(52,28)],5.5,False)+out([(106,76),(106,16)],5.5,False)+out([(52,30),(106,18)],11,False))
def poly4(x,y,w,h):return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
# ---------- papers and the glasshouse ----------
pic('bg-paper',420,420,'<rect width="420" height="420" fill="#f6ebcf" filter="url(#paper)"/>')
def iron(P,w,closed=False):return out(P,w,closed)+out(P,w-5,closed,'#8fa69b')+out([(p[0]-w*.12,p[1]) for p in P],max(1.4,w*.13),closed,'#dfe9dc')
def house():
    W,H=1400,560;r=random.Random(9);o=f'<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9d6db"/><stop offset=".4" stop-color="#e3ebd9"/><stop offset=".6" stop-color="#f8e6c2"/></linearGradient><rect width="{W}" height="{H}" fill="#f8eed6"/><g filter="url(#wash)"><rect x="-20" y="-20" width="{W+40}" height="{H+40}" fill="url(#sky)" fill-opacity=".9"/></g>'
    for y in R(40,250,11):
        x=r.uniform(-60,120)
        while x<W:
            L=r.uniform(90,320);o+=stroke([(x,y),(x+L/2,y+r.uniform(-1.5,1.5)),(x+L,y)],.5,1.5,'#7f9da3');x+=L+r.uniform(30,190)
    def cloud(x,y,s):
        q=S((x-90*s,y+18*s),(x-70*s,y-8*s),(x-34*s,y-10*s),(x-14*s,y-36*s),(x+24*s,y-34*s),(x+40*s,y-12*s),(x+78*s,y-12*s),(x+96*s,y+16*s),(x,y+22*s));return eng(q,'#fffaf0',12,5,1,(.2,1),1.9,0,.5,ink='#6f8d93')
    o+=cloud(250,92,.9)+cloud(720,74,.7)+cloud(1240,110,.8)
    o+=eng(ell(980,112,42),'#f6d27a',30,6,1.2,(1,1),2.4,0,.5,ink='#a8772c')+''.join(stroke([(980+math.cos(a)*52,112+math.sin(a)*52),(980+math.cos(a)*(84 if k%2 else 68),112+math.sin(a)*(84 if k%2 else 68))],2.6,.6,'#a8772c') for k,a in enumerate([i*pi/12 for i in R(24)]))
    ik='#5f6f58'
    o+=eng(S((-40,560,1),(-40,236),(160,206),(420,236),(700,196),(980,228),(1240,200),(1450,220),(1450,560,1)),'#cbdcc0',10,9,1,(0,1),1.8,0,.05,ink=ik)
    def oak(x,y,s,c):
        o=out([(x,y+s*1.5),(x,y+s*.3)],s*.16,False,'#7a6248')
        for dx,dy,k in ((-.55,.25,.55),(.55,.22,.55),(0,-.2,.72),(-.2,.35,.5),(.28,.4,.48)):
            q=[(x+dx*s+math.cos(a)*s*k*(1+.09*math.sin(a*7+dx*9)),y+dy*s+math.sin(a)*s*k*(.92+.09*math.cos(a*8+dx*5))) for a in [i*pi/20 for i in R(40)]];o+=eng(q,c,48,5,1,(1,1),1.7,1,.42,ink=ik)
        return o
    def poplar(x,y,s,c):return eng(S((x,y-s*2.1,1),(x+s*.36,y-s*1.0),(x+s*.42,y),(x+s*.1,y+s*.5),(x-s*.1,y+s*.5),(x-s*.42,y),(x-s*.34,y-s)),c,78,5,1,(1,.2),1.7,1,.42,ink=ik)
    for x,s in ((40,44),(94,52),(560,40),(1130,50),(1180,42),(1360,54)):o+=poplar(x,236,s,'#a9c4a0')
    for x,y,s,c in ((250,214,50,'#b9cf96'),(400,226,38,'#dfcf95'),(690,196,54,'#a9c69a'),(850,224,40,'#cbd8a4'),(1290,206,46,'#dfcf95')):o+=oak(x,y,s,c)
    o+=eng(S((-40,560,1),(-40,286),(240,262),(520,286),(840,256),(1100,280),(1450,258),(1450,560,1)),'#d8dfa8',8,8,1,(0,1),1.8,0,.1,ink=ik)
    fl=330;sp=128
    for k in R(8):
        x=k*200;o+=iron([(x,fl),(x,sp)],13)
    for k in R(7):
        x=k*200;arc=[(x+100-100*math.cos(t),sp-92*math.sin(t)) for t in [i*pi/18 for i in R(19)]];o+=iron(arc,10)+out([(x+100,sp-92),(x+100,fl)],3.6,False)+out([(x,sp),(x+200,sp)],3.6,False)+out([(x,232),(x+200,232)],3.6,False)
        o+=''.join(out([(x+100+math.cos(a)*22,sp-math.sin(a)*20),(x+100+math.cos(a)*92,sp-math.sin(a)*85)],2.4,False) for a in (.55,1.05,2.09,2.59))+out([(x+100+22*math.cos(t),sp-20*math.sin(t)) for t in [i*pi/10 for i in R(11)]],3.2,False)
        for a in (x+30,x+128):o+=stroke([(a,214),(a+34,150)],1.6,.6,'#ffffff')+stroke([(a+10,220),(a+50,146)],2.8,.8,'#ffffff')
    for k in R(8):
        x=k*200
        for m in (-1,1):o+=stroke([(x+m*(4+t*1.7)*math.cos(t*.36),62-t*.6+(5+t*.75)*math.sin(t*.36)) for t in R(0,20)],2,4.6)
    o+=eng(S((-20,6,1),(1420,6,1),(1420,36,1),(-20,36,1)),'#a9bcae',86,7,1.3,(.3,1),3,0,.4)+''.join(out(ell(i*40+20,21,8.5),2.2)+f'<circle cx="{i*40+20}" cy="21" r="3" fill="{INK}"/>' for i in R(35))
    # a low brick wall with a stone shelf on it
    o+=eng(poly4(-20,fl,1440,250),'#dba38a',86,9,1,(.1,1),3,0,.55)
    for j in R(10):
        for i in R(24):
            x=i*62-(31 if j%2 else 0);y=fl+j*24;o+=out([(x,y),(x+62,y)],1.7,False)+out([(x,y),(x,y+24)],1.7,False)
            if r.random()<.3:o+=f'<path d="{d(poly4(x+3,y+3,56,18))}" fill="{r.choice(["#c9785e","#e9c3a6","#b9694f"])}" fill-opacity=".5"/>'+hatch(poly4(x+2,y+2,58,20),12,5,1,(1,1),0,fade=.1)
    return o+eng(poly4(-20,fl-14,1440,22),'#e2ddc4',4,6,1.2,(0,1),3,0)
pic('bg-house',1400,560,house())
def bed():
    r=random.Random(4);P=S((-20,40,1),(200,26),(480,40),(760,24),(1060,40),(1420,28,1),(1420,520,1),(-20,520,1));o=f'<path d="{d(P)}" fill="#b3835a" filter="url(#washd)"/>'+hatch(P,3,11,1.3,(.1,1),0,fade=.02)+out(P,3.4)
    for j in R(6):
        y=76+j*76;o+=''.join(stroke(smooth([(x+(j%2)*50,y+r.uniform(-5,5)),(x+42+(j%2)*50,y-10),(x+92+(j%2)*50,y+r.uniform(-3,6))],6,False),4.6,.8) for x in R(-60,1400,104))
    for _ in R(210):x,y=r.uniform(0,1400),r.uniform(50,510);s=r.uniform(2,6);o+=f'<path d="{d(ell(x,y,s*1.4,s,10))}" fill="{r.choice(["#85603f","#cda274","#e2cda4"])}" stroke="{INK}" stroke-width="1.5"/>'
    return o
pic('bg-bed',1400,520,bed())
def plank():
    o=eng(poly4(-20,2,1440,56),WOOD,2,6,1.3,(0,1),3.2,0,.15)+''.join(out([(x,4),(x+2,56)],3,False)+f'<circle cx="{x-14}" cy="30" r="4" fill="{INK}"/><circle cx="{x+16}" cy="30" r="4" fill="{INK}"/>' for x in (330,760,1130));return o
pic('bg-plank',1400,64,plank())
def puff(seed):
    r=random.Random(seed);o=''
    for dx,dy,k in ((-.5,.3,.52),(.5,.28,.52),(-.62,-.08,.42),(.6,-.1,.42),(-.26,-.36,.5),(.28,-.34,.5),(0,.1,.62)):
        s=128;x,y=200,170;q=[(x+dx*s+math.cos(a)*s*k*(1+.08*math.sin(a*9+dx*9+seed)),y+dy*s+math.sin(a)*s*k*(.94+.08*math.cos(a*8+dx*5))) for a in [i*pi/26 for i in R(52)]];o+=eng(q,'#9dc07f' if dy<0 else '#86ad6b',48,6,1.3,(1,1),2.8,1,.4)
        for _ in R(5):a=r.uniform(0,6.3);px,py=x+dx*s+math.cos(a)*s*k*.55,y+dy*s+math.sin(a)*s*k*.5;o+=stroke(smooth([(px-9,py),(px-3,py-7),(px+3,py),(px+10,py-6)],5,False),2.2,1)
    return o
pic('puff0',400,320,puff(1));pic('puff1',400,320,puff(5))
def blos(c1,c2):
    o=leaf(90,96,84,36,2.5)+leaf(90,96,84,36,.6)+leaf(90,100,80,34,-1.6)
    for i in R(8):a=i*pi/4+.2;o+=petal(90+math.cos(a)*20,90+math.sin(a)*20,60,48,a,c1 if i%2 else c2,2,5,1)
    return o+eng(ell(90,90,37),'#fff3cf',40,5,1.1,(1,1),2.8,0,.55)
pic('blos',180,180,blos('#ee9fae','#f5b9bf'))
def put(n,x,y,k,rot=0,flip=0):w,h,b=OUT[n];return f'<g transform="translate({x} {y}) rotate({rot}) scale({-k if flip else k} {k}) translate({-w/2} {-h/2})">{b}</g>'
tile=f'<g transform="translate(-130 -8) scale(.94)">{OUT["bg-house"][2]}</g><rect width="640" height="300" fill="#fff7e2" fill-opacity=".3"/>'+put('fern',64,96,.62)+put('snail',500,218,.74)+f'<g transform="translate(-60 280) scale(.8)">{OUT["bg-bed"][2]}</g>'
tile+=put('fly0',430,70,.42,14)+put('f5',330,250,.86)+put('f3',236,262,.84)+put('f4',150,292,1.18)+put('f0',412,330,.86)+put('f6',324,366,.84)+put('f1',240,390,.8)+put('f2',60,360,.92)
tile+=put('mound',530,430,.72)+put('mole',530,372,.56)+put('mound',530,452,.76)+put('bee1',300,110,.5,-10)+put('bee0',52,214,.4,8,1)
for x,y in ((495,349),(536+17,349)):tile+=put('pupil',x+13,y+4,.52)
tile+=put('pupil',404,179,.52)+put('pupil',440,179,.52)+put('pupil',275,122,.4)+put('pupil',70,217,.32)
pic('tile',640,480,tile)
