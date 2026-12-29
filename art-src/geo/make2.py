# the second half of the pictures (run by make.py)
def leaf(x,y,L,a,w=.34):
    c,s=math.cos(a),math.sin(a);T=lambda u,v:(x+u*c-v*s,y+u*s+v*c)
    return S(T(0,0)+(1,),T(L*.35,-L*w),T(L*.8,-L*w*.6),T(L,0)+(1,),T(L*.8,L*w*.6),T(L*.35,L*w))
# ---------- button beetle: a big button for wing cases ----------
def beetle(fly):
    o=''
    for x,y,a in ((60,150,.5),(104,182,1.0),(178,182,2.1),(222,150,2.7)):o+=line([(141+(x-141)*.7,110+(y-110)*.6),(x,y-6),(x+math.cos(a)*-14,y+12)],BLK,8)
    o+=felt(S((92,52),(141,30),(190,52),(190,92),(141,104),(92,92)),BLK,'#7d6a86',gap=8,w=3)
    o+=line([(112,38),(96,16),(80,14)],BLK,6)+line([(170,38),(186,16),(202,14)],BLK,6)+bead(80,14,8,RASP)+bead(202,14,8,RASP)
    o+=eyeW(116,58,15,17)+eyeW(166,58,15,17)
    if fly:
        o+=felt(leaf(120,120,120,2.75,.3),'#dff1ee','#8fc3bd',gap=8,w=2.6)+felt(leaf(162,120,120,.4,.3),'#dff1ee','#8fc3bd',gap=8,w=2.6)
    o+=button(141,138,58,TEAL if not fly else TEAL,4,MUST)
    return o
pic('beetle',282,214,beetle(0));pic('beetle-fly',282,214,beetle(1))
pic('bee',230,190,felt(leaf(118,84,92,-1.95,.38),'#e8f4f2','#9cc9c6',gap=8,w=2.6)+felt(leaf(136,84,84,-1.1,.38),'#e8f4f2','#9cc9c6',gap=8,w=2.6)
  +felt(S((24,118),(40,80),(100,66),(170,76),(204,110),(214,122,1),(200,140),(160,162),(90,166),(38,152)),MUST,'#fff0c2',gap=9,w=3.4,inner=''.join(flat(S((x,50),(x+22,50),(x+26,120),(x+20,180),(x-2,180),(x+4,120)),BLK) for x in (92,140,184)))
  +eyeW(58,106,15,17)+line([(40,132),(54,142),(70,136)],BLK,5)+line([(48,78),(36,54),(24,52)],BLK,5)+line([(72,70),(68,46),(56,40)],BLK,5)+f'<ellipse cx="80" cy="130" rx="11" ry="7" fill="#f08c7c" fill-opacity=".8" filter="url(#b2)"/>')
pic('mouse',210,200,felt(ell(48,58,42,40),'#a9a3b4','#e8e2ef',inner=flat(ell(50,62,26,24),PINK))+felt(ell(162,58,42,40),'#a9a3b4','#e8e2ef',inner=flat(ell(160,62,26,24),PINK))
  +felt(S((105,48),(160,70),(184,124),(160,176),(105,190),(50,176),(26,124),(50,70)),'#b9b3c4','#efe9f5')+eyeW(76,108,16,19)+eyeW(134,108,16,19)
  +felt(ell(105,140,13,10),RASP,None,sh=0,h=3)+line([(88,158),(105,164),(122,158)],BLK,5)+''.join(line([(105+s*34,146),(105+s*84,138+k*14)],'#6c6478',2.6,None) for s in (-1,1) for k in (0,1)))
# ---------- sky ----------
def sun(joy=0):
    o='';C=190
    for i in range(12):
        a=i*math.pi/6;L=186 if i%2 else 170;T=lambda u,v:(C+u*math.cos(a)-v*math.sin(a),C+u*math.sin(a)+v*math.cos(a))
        o+=felt(S(T(100,-26)+(1,),T(140,-20),T(L,0)+(1,),T(140,20),T(100,26)+(1,)),MUST if i%2 else '#e2762f','#fff0c2',gap=9,w=3)
    o+=felt(ell(C,C,116,116),'#f6c445','#fff6d8',gap=12)
    o+=f'<ellipse cx="122" cy="218" rx="20" ry="13" fill="#ee7a58" fill-opacity=".7" filter="url(#b2)"/><ellipse cx="258" cy="218" rx="20" ry="13" fill="#ee7a58" fill-opacity=".7" filter="url(#b2)"/>'
    o+=button(148,176,21,BLK,4,CRM)+button(232,176,21,BLK,4,CRM)+line([(150,226),(190,250),(230,226)],BLK,7)
    return o
pic('sun',380,380,sun())
def cloud(face,seed=0):
    P=S((40,176),(20,136),(56,100),(94,98),(112,52),(164,30),(214,54),(230,78),(276,60),(322,92),(322,130),(356,152),(336,188),(250,196),(140,196))
    o=felt(P,'#f8f3ea','#a9bfd8',gap=12,w=4)
    if face==1:o+=eyeW(148,120,17,20)+eyeW(220,120,17,20)+line([(166,150),(184,160),(202,150)],'#4d5f7d',6)+''.join(f'<ellipse cx="{x}" cy="150" rx="15" ry="9" fill="#f0a3a6" fill-opacity=".8" filter="url(#b2)"/>' for x in (124,246))
    if face==2:o+=line([(130,122),(148,132),(166,122)],'#4d5f7d',7)+line([(202,122),(220,132),(238,122)],'#4d5f7d',7)+felt(ell(184,154,12,10),'#8f3550',None,sh=0,h=0)
    return o
pic('cloud1',376,220,cloud(1));pic('cloud2',376,220,cloud(2))
pic('drop',60,80,felt(S((30,6,1),(48,38),(50,56),(30,72),(10,56),(12,38)),'#6db3d6','#e4f5fb',gap=8,w=3))
# ---------- land ----------
def tree():
    o=felt(S((150,250),(190,250),(196,380),(224,420),(116,420),(144,380)),'#7a4a34','#c99a74',gap=11)
    o+=felt(S((40,190),(24,120),(70,60),(130,30),(170,10),(220,34),(284,70),(316,130),(300,200),(250,248),(170,262),(90,246)),SAGE,'#e4f1d2',gap=13,w=4.4)
    o+=felt(S((96,164),(110,110),(160,84),(214,96),(242,142),(222,190),(160,206),(112,196)),'#a3c289','#f0f8e2',gap=11,w=3.4)
    for x,y in ((86,120),(232,92),(262,176),(130,216)):o+=button(x,y,20,RASP,2)
    return o
pic('tree',340,440,tree())
def pine():
    o=felt(S((92,330,1),(128,330,1),(132,400,1),(88,400,1)),'#7a4a34','#c99a74',gap=8)
    for y,w in ((210,104),(130,86),(50,66)):o+=felt(S((110,y-44,1),(110+w*.55,y+50),(110+w,y+120,1),(110+w*.5,y+112),(110,y+128),(110-w*.5,y+112),(110-w,y+120,1),(110-w*.55,y+50)),TEAL,'#cdeee6',gap=11)
    return o+button(110,20,17,MUST,4)
pic('pine',220,410,pine())
def flower(c,c2,n):
    o=line([(80,130),(84,190),(78,250)],'#5c8554',10,None)+felt(leaf(82,214,60,-.5),SAGE,'#e4f1d2',gap=7,w=2.6)+felt(leaf(78,226,56,3.6),SAGE,'#e4f1d2',gap=7,w=2.6)
    for i in range(n):
        a=i*2*math.pi/n-1.57;o+=felt(leaf(80+math.cos(a)*14,80+math.sin(a)*14,62,a,.42 if n<7 else .28),c,lt(c,.65),gap=8,w=2.8)
    return o+button(80,80,24,c2,4)
pic('flower0',160,260,flower(RASP,MUST,6));pic('flower1',160,260,flower('#f3e7cf',RASP,8));pic('flower2',160,260,flower(PLUM,MUST,5))
pic('mush',180,190,felt(S((62,90),(118,90),(130,150),(120,178),(60,178),(50,150)),CRM,'#c9a679',gap=9,w=3)+felt(S((10,96),(26,46),(90,10),(154,46),(170,96),(130,112),(90,104),(50,112)),RASP,'#ffd0d8',gap=10,w=3.6)+button(62,60,14,CRM,2,RASP)+button(112,48,17,CRM,2,RASP)+button(140,82,11,CRM,2,RASP)+bead(76,130,5.5)+bead(104,130,5.5)+line([(82,146),(90,151),(98,146)],BLK,4))
# ---------- sewing things ----------
def spool():
    o=felt(S((20,18,1),(200,18,1),(200,54,1),(20,54,1)),'#d7a466',None,h=7);o=''
    wood=lambda y:f'<ellipse cx="112" cy="{y+22}" rx="98" ry="26" fill="#7e4f28"/><ellipse cx="112" cy="{y}" rx="98" ry="26" fill="#d9a868" filter="url(#wood)"/><ellipse cx="112" cy="{y-2}" rx="86" ry="20" fill="#e9c189" fill-opacity=".6"/>'
    o+=f'<ellipse cx="116" cy="262" rx="104" ry="20" fill="#140a24" fill-opacity=".4" filter="url(#sh)"/>'+wood(232)
    g='<linearGradient id="yl" x1="0" x2="1"><stop offset="0" stop-color="#7d1c40"/><stop offset=".3" stop-color="#ee5f86"/><stop offset=".62" stop-color="#c93a63"/><stop offset="1" stop-color="#5e1430"/></linearGradient>'
    o+=g+'<path d="M34 46Q18 130 34 226Q112 262 190 226Q206 130 190 46Z" fill="url(#yl)"/>'
    for i in range(17):
        y=54+i*10.6;b=10*math.sin(math.pi*i/16);o+=f'<path d="M{34-b*.8:.1f} {y}Q112 {y+26} {190+b*.8:.1f} {y-3}" fill="none" stroke="#4e0f28" stroke-opacity=".55" stroke-width="2.6"/><path d="M{36-b*.8:.1f} {y+4}Q112 {y+30} {188+b*.8:.1f} {y+1}" fill="none" stroke="#ffc2cf" stroke-opacity=".55" stroke-width="2.6"/>'
    o+=wood(34)+'<ellipse cx="112" cy="32" rx="20" ry="7" fill="#53301a"/>'
    o+=eyeW(82,130,17,20)+eyeW(140,130,17,20)+line([(98,164),(112,172),(126,164)],BLK,5.6)
    return o
pic('spool',224,290,spool())
# one half of the scissors, held at the screw (100,190); the game mirrors it for the other half
pic('sciss',200,380,f'<g><path d="M84 200L70 60Q70 20 92 8Q112 60 116 190Z" fill="#140a24" fill-opacity=".35" transform="translate(5 9)" filter="url(#b2)"/><path d="M84 200L70 60Q70 20 92 8Q112 60 116 190Z" fill="#b9c3cf" stroke="#5d6878" stroke-width="3"/><path d="M92 14Q106 70 110 186L100 190Q100 80 88 24Z" fill="#eef3f8"/></g>'
  +felt(S((82,184),(118,182),(150,226),(182,262),(186,320),(152,356),(112,346),(96,304),(112,262),(100,232)),TEAL,None,h=6)+f'<path d="{d(S((136,270),(160,284),(162,316),(146,332),(124,324),(120,296)))}" fill="#6d8fbd"/>')
def basket():
    o=''
    for x,y,a,c in ((84,70,-.35,MUST),(150,40,.2,RASP),(220,56,-.1,TEAL),(284,74,.45,PLUM)):
        T=lambda u,v:(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a));q=[T(-46,-46),T(46,-46),T(46,46),T(-46,46)] if c!=RASP else [T(0,-52),T(56,46),T(-56,46)]
        o+=felt(poly(q),c,lt(c,.6),gap=10,w=3.4)
    o+=felt(S((20,96,1),(348,96,1),(330,190),(308,262),(184,276),(60,262),(38,190)),'#d6a15f',None,h=7)
    for r in range(6):
        for k in range(12):
            y=112+r*25;x0=30+r*5.4;w=(308-r*10.8)/12;x=x0+k*w
            if (k+r)%2:o+=f'<path d="M{x+2:.1f} {y}Q{x+w/2:.1f} {y-9} {x+w-2:.1f} {y}L{x+w-2:.1f} {y+17}Q{x+w/2:.1f} {y+25} {x+2:.1f} {y+17}Z" fill="#edc58a" stroke="#8a5a2c" stroke-width="2"/>'
            else:o+=f'<path d="M{x+3:.1f} {y}L{x+w-3:.1f} {y}L{x+w-3:.1f} {y+18}L{x+3:.1f} {y+18}Z" fill="#b98243"/>'
    o+=felt(S((10,84),(184,96),(358,84),(364,112),(184,126),(4,112)),CRM,RASP,gap=9,w=4)
    return o
pic('basket',368,292,basket())
pic('peg',40,92,f'<path d="M10 6Q20 0 30 6L31 60L24 88L20 60L16 88L9 60Z" fill="#8a5a2c" transform="translate(2 4)" opacity=".6"/><path d="M10 6Q20 0 30 6L31 60L24 86L20 58L16 86L9 60Z" fill="#e3b678" stroke="#8a5a2c" stroke-width="2" filter="url(#wood)"/><path d="M8 36H32" stroke="#7d8896" stroke-width="6"/><path d="M8 34.5H32" stroke="#e6ecf2" stroke-width="2"/>')
def snail(out=0):
    g=TEAL
    o=felt(S((20,170),(36,140),(70,150),(100,176),(240,180),(262,204),(60,206),(26,196)),CRM,'#c9a679',gap=8,w=3)
    o+=felt(S((26,166),(12,120),(34,96),(62,104),(66,140),(54,170)),CRM,None,h=4)+line([(28,104),(18,70)],'#e9d6ae',7)+line([(50,102),(56,66)],'#e9d6ae',7)+eyeW(18,64,13,14)+eyeW(57,60,13,14)+line([(18,138),(30,146),(42,140)],BLK,5)
    o+=button(166,110,88,MUST,4)+f'<circle cx="166" cy="106" r="46" fill="{CRM}"/><circle cx="166" cy="106" r="46" fill="none" stroke="#8a5a2c" stroke-width="3"/>'
    for i in range(12):a=i*math.pi/6;o+=f'<path d="M{166+math.cos(a)*36:.1f} {106+math.sin(a)*36:.1f}L{166+math.cos(a)*43:.1f} {106+math.sin(a)*43:.1f}" stroke="{BLK}" stroke-width="3"/>'
    return o+button(166,106,20,RASP,4)
pic('snail',276,220,snail())
# ---------- buttons for corners ----------
pic('btn0',110,114,button(54,52,48,MUST,4,RASP));pic('btn1',110,114,button(54,52,48,RASP,2));pic('btn2',110,114,button(54,52,48,TEAL,4));pic('btn3',110,114,button(54,52,48,CRM,4,RASP));pic('btn4',110,114,button(54,52,48,PLUM,2,MUST));pic('btn5',110,114,button(54,52,48,'#4f86c6',4))
def fbtn(c,n,r1,r2,ce):
    P=ell(55,54,1,1,n*12);P=[(55+math.cos(i*2*math.pi/(n*12)-1.57)*(r1+(r2-r1)*(.5+.5*math.cos(i*2*math.pi/12))),54+math.sin(i*2*math.pi/(n*12)-1.57)*(r1+(r2-r1)*(.5+.5*math.cos(i*2*math.pi/12)))) for i in range(n*12)]
    p=d(P);return f'<path d="{p}" fill="#140a24" fill-opacity=".45" filter="url(#b2)" transform="translate(2 9)"/><path d="{p}" fill="{dk(c,.5)}" transform="translate(0 5)"/><path d="{p}" fill="{c}"/><path d="{p}" fill="none" stroke="{lt(c,.6)}" stroke-width="3" transform="translate(-.5 0) "/>'+button(55,54,r1*.62,ce,4)
pic('btn6',110,114,fbtn(PINK,6,34,50,RASP));pic('btn7',110,114,fbtn('#f6c445',5,26,50,'#e2762f'))
pic('btnhold',150,150,f'<circle cx="75" cy="75" r="66" fill="none" stroke="#fff3c4" stroke-opacity=".35" stroke-width="16"/>'+thread('M75 11A64 64 0 1 1 74.9 11Z','#ffe58a',6,'14 11'))
# ---------- fabrics (the game mirrors each tile to fill any shape) ----------
W=170
def fab(c,inner):return f'<g filter="url(#felt)"><rect x="-20" y="-20" width="210" height="210" fill="{c}"/>{inner}</g>'
R=range
pic('fab0',W,W,fab(RASP,''.join(f'<circle cx="{x}" cy="{y}" r="13" fill="{CRM}"/>' for x,y in ((0,0),(85,42),(170,0),(0,85),(85,127),(170,85),(0,170),(170,170)))))
pic('fab1',W,W,fab(MUST,''.join(f'<rect x="{x}" y="-20" width="17" height="210" fill="#fff0c2"/>' for x in (-8,34,77,119,162))))
pic('fab2',W,W,fab(TEAL,''.join(f'<rect x="{x}" y="-20" width="34" height="210" fill="#bfe6dc" fill-opacity=".45"/><rect y="{x}" x="-20" height="34" width="210" fill="#1c4f55" fill-opacity=".4"/>' for x in (-17,51,119))+''.join(f'<path d="M{x} -20V190M-20 {x}H190" stroke="#fff3c4" stroke-width="4"/>' for x in (34,136))))
def star(x,y,r,c,n=5,k=.45):return f'<path d="{d([(x+math.cos(i*math.pi/n-1.57)*(r if i%2==0 else r*k),y+math.sin(i*math.pi/n-1.57)*(r if i%2==0 else r*k)) for i in range(2*n)])}" fill="{c}"/>'
pic('fab3',W,W,fab('#3a5fa0',star(42,42,22,'#f6c445')+star(127,127,22,'#f6c445')+star(127,42,11,CRM)+star(42,127,11,CRM)))
def fl(x,y,c,m):return ''.join(f'<circle cx="{x+math.cos(a)*13:.1f}" cy="{y+math.sin(a)*13:.1f}" r="10.5" fill="{c}"/>' for a in [i*1.2566-1.57 for i in range(5)])+f'<circle cx="{x}" cy="{y}" r="8" fill="{m}"/>'
pic('fab4',W,W,fab('#f3b3b6',fl(45,45,CRM,MUST)+fl(127,125,RASP,'#f6c445')+f'<circle cx="127" cy="42" r="6" fill="{RASP}"/><circle cx="45" cy="127" r="6" fill="{CRM}"/>'))
pic('fab5',W,W,fab(SAGE,''.join(f'<path d="M-20 {y}L0 {y-18}L42 {y+18}L85 {y-18}L127 {y+18}L170 {y-18}L190 {y}" fill="none" stroke="#f0f6dc" stroke-width="10"/>' for y in (22,85,148))))
pic('fab6',W,W,fab(PLUM,''.join(flat(leaf(x-16,y+16,46,-.785,.36),'#e9c9ef') for x,y in ((42,42),(127,127)))+''.join(flat(leaf(x+16,y+16,46,-2.356,.36),'#c08bcb') for x,y in ((127,42),(42,127)))))
pic('fab7',W,W,fab('#e2762f',''.join(f'<rect x="{x}" y="{y}" width="43" height="43" fill="#fbd9a6"/>' for x in (0,85) for y in (0,85))+''.join(f'<rect x="{x+42.5}" y="{y+42.5}" width="43" height="43" fill="#f2a45c"/>' for x in (0,85) for y in (0,85))))
# ---------- parts that turn a shape into somebody ----------
pic('eye',60,64,felt(ell(30,30,25,27),'#fffaf0',None,sh=1,h=3))
pic('pupil',36,36,f'<circle cx="18" cy="18" r="15" fill="{BLK}"/><circle cx="12.5" cy="11.5" r="5" fill="#fff"/><circle cx="23" cy="24" r="2.5" fill="#fff" fill-opacity=".7"/>')
pic('smile',90,50,line([(12,12),(45,36),(78,12)],BLK,7));pic('laugh',90,70,felt(S((10,12),(45,20),(80,12),(70,46),(45,60),(20,46)),'#6e2236',None,sh=0,h=0,inner=flat(ell(45,58,22,14),PINK))+line([(8,12),(45,21),(82,12)],BLK,6))
pic('foot',100,60,felt(S((16,40),(24,14),(56,8),(88,26),(92,46),(60,52),(24,52)),RASP,'#ffd0d8',gap=8,w=3))
pic('door',120,170,felt(S((12,158,1),(14,60),(60,10),(106,60),(108,158,1)),PLUM,'#e9c9ef',gap=10,w=3.6)+button(86,96,9,MUST,2))
pic('dooropen',120,170,felt(S((12,158,1),(14,60),(60,10),(106,60),(108,158,1)),'#3a2036',None))
pic('window',120,120,felt(poly([(10,10),(110,10),(110,110),(10,110)]),CRM,'#c9a679',gap=7,w=3)+felt(poly([(24,24),(96,24),(96,96),(24,96)]),'#f6c445',None,sh=0,h=0)+felt(poly([(55,18),(65,18),(65,102),(55,102)]),CRM,None,sh=0,h=2)+felt(poly([(18,55),(102,55),(102,65),(18,65)]),CRM,None,sh=0,h=2))
pic('chimney',90,120,felt(S((18,30,1),(72,30,1),(72,116,1),(18,116,1)),'#a8443c','#f0b09a',gap=9,w=3)+felt(S((8,8,1),(82,8,1),(82,36,1),(8,36,1)),'#c25a4c','#f0b09a',gap=8,w=3))
pic('fluff',110,96,felt(S((20,66),(10,40),(36,22),(60,8),(88,24),(100,50),(84,76),(52,84)),'#f8f3ea','#b9cbe0',gap=9,w=3))
pic('wheel',120,124,button(58,56,52,BLK,4,CRM)+button(58,54,24,MUST,4,RASP))
pic('fishtail',150,180,felt(S((12,90,1),(60,60),(136,14,1),(116,90),(136,166,1),(60,120)),'#e2762f','#ffe0b8',gap=11,w=3.6))
pic('fin',130,110,felt(S((14,100,1),(30,40),(70,10),(118,8,1),(112,60),(116,100,1)),'#e2762f','#ffe0b8',gap=10,w=3.2))
pic('wing',150,120,felt(S((10,60,1),(60,16),(120,14),(140,44),(122,60),(134,84),(100,88),(92,108),(50,96)),CRM,'#c9a679',gap=9,w=3.4))
pic('beak',90,70,felt(S((8,16),(44,6),(82,16),(60,44),(45,62,1),(30,44)),'#e2762f','#ffe0b8',gap=8,w=3))
pic('tent',70,150,felt(S((14,6,1),(56,6,1),(54,70),(62,120),(44,142),(30,128),(36,112),(20,70)),PINK,'#fff0ee',gap=9,w=3))
pic('bow',120,80,felt(S((60,40),(20,10),(8,40),(20,70)),RASP,'#ffd0d8',gap=8,w=3)+felt(S((60,40),(100,10),(112,40),(100,70)),RASP,'#ffd0d8',gap=8,w=3)+button(60,40,12,MUST,2))
pic('ant',60,100,line([(30,96),(26,60),(34,26)],BLK,7)+button(34,22,17,RASP,2))
pic('crown',150,110,felt(S((16,98,1),(8,30,1),(44,58,1),(75,10,1),(106,58,1),(142,30,1),(134,98,1)),'#f6c445','#a8641c',gap=10,w=3.2)+button(75,70,12,RASP,2)+button(38,78,9,TEAL,2)+button(112,78,9,TEAL,2))
pic('sail',130,180,line([(20,176),(20,8)],'#8a5a2c',9)+felt(S((30,16,1),(80,60),(120,136,1),(30,136,1)),CRM,RASP,gap=10,w=3.6))
pic('shellp',120,120,felt(poly([(60+50*math.cos(i*math.pi/3),58+50*math.sin(i*math.pi/3)) for i in range(6)]),'#5d7f4c','#e4f1d2',gap=9,w=3.2))
pic('thead',150,130,felt(S((10,70),(24,24),(74,8),(126,30),(140,76),(108,116),(48,118)),'#a3c289','#eef8df',gap=10,w=3.2))
pic('hc',150,130,felt(poly([(75+66*math.cos(i*math.pi/3),64+60*math.sin(i*math.pi/3)) for i in range(6)]),'#f6c445','#a8641c',gap=11,w=3.4)+felt(ell(75,64,26,24),'#e08a1e',None,sh=0,h=0)+'<ellipse cx="66" cy="54" rx="9" ry="5" fill="#fff" fill-opacity=".7"/>')
pic('heart',90,86,felt(S((45,26,1),(66,8),(84,28),(74,52),(45,80,1),(16,52),(6,28),(24,8)),RASP,'#ffd0d8',gap=9,w=3))
pic('scrap',50,50,felt(poly([(8,12),(40,6),(44,38),(12,44)]),CRM,None,h=3))
pic('star',100,100,felt(S(*[(50+math.cos(i*math.pi/5-1.57)*(46 if i%2==0 else 22),52+math.sin(i*math.pi/5-1.57)*(46 if i%2==0 else 22),1) for i in R(10)]),'#f6c445',None)+button(50,52,13,RASP,2))
pic('banner',760,120,felt(S((14,20,1),(380,8),(746,20,1),(726,60,1),(746,102,1),(380,92),(14,102,1),(34,60,1)),CRM,RASP,gap=11,w=4.4))
pic('hoop',620,640,f'<circle cx="310" cy="336" r="272" fill="none" stroke="#140a24" stroke-opacity=".4" stroke-width="34" filter="url(#sh)" transform="translate(5 10)"/><g filter="url(#wood)"><circle cx="310" cy="330" r="272" fill="none" stroke="#c08a4e" stroke-width="32"/></g><circle cx="310" cy="330" r="286" fill="none" stroke="#7e4f28" stroke-width="4"/><circle cx="310" cy="330" r="257" fill="none" stroke="#6b3f1e" stroke-width="5"/><circle cx="310" cy="328" r="276" fill="none" stroke="#f0cf9c" stroke-opacity=".8" stroke-width="7"/><rect x="286" y="22" width="48" height="40" rx="7" fill="#caa14a" stroke="#6f5220" stroke-width="3"/><path d="M262 34H358" stroke="#e9cf86" stroke-width="13" stroke-linecap="round"/><path d="M262 31H358" stroke="#fff7d8" stroke-width="3" stroke-linecap="round"/>')
# ---------- tool icons ----------
I=lambda n,b:pic('i-'+n,96,96,b)
sq=lambda c,s='#fff':felt(poly([(16,16),(80,16),(80,80),(16,80)]),c,s,gap=9,w=3.4)
I('quest',felt(ell(48,46,38),RASP,None)+felt(ell(48,46,25),CRM,None,sh=0,h=2)+button(48,46,13,RASP,2))
I('free',felt(poly([(48+40*math.cos(i*1.2566-1.57),50+40*math.sin(i*1.2566-1.57)) for i in R(5)]),SAGE,'#f0f8e2',gap=8,w=3.2)+''.join(button(48+38*math.cos(i*1.2566-1.57),50+38*math.sin(i*1.2566-1.57),8,MUST,2) for i in R(5)))
I('circ',felt(ell(48,46,38),'#e2762f','#ffe0b8',gap=8,w=3.4)+button(48,46,10,CRM,2,RASP))
I('pyth',felt(poly([(16,14),(82,80),(16,80)]),TEAL,'#d8f4ee',gap=9,w=3.2)+f'<path d="M16 62H34V80" fill="none" stroke="{CRM}" stroke-width="5"/>')
I('unit',f'<circle cx="48" cy="50" r="35" fill="none" stroke="#7e4f28" stroke-width="13"/><circle cx="48" cy="48" r="35" fill="none" stroke="#dba768" stroke-width="10"/><rect x="38" y="2" width="20" height="14" rx="3" fill="#caa14a" stroke="#6f5220" stroke-width="2"/>'+line([(22,50),(35,34),(48,50),(61,66),(74,50)],RASP,6))
I('plus',felt(S((36,12,1),(60,12,1),(60,36,1),(84,36,1),(84,60,1),(60,60,1),(60,84,1),(36,84,1),(36,60,1),(12,60,1),(12,36,1),(36,36,1)),SAGE,None)+line([(48,22),(48,74)],'#f0f8e2',4,'8 6')+line([(22,48),(74,48)],'#f0f8e2',4,'8 6'))
I('minus',felt(S((12,34,1),(84,34,1),(84,62,1),(12,62,1)),RASP,None)+line([(22,48),(74,48)],'#ffd0d8',4,'8 6'))
I('say',felt(S((8,34,1),(26,34,1),(50,12,1),(50,84,1),(26,62,1),(8,62,1)),DEN,None)+line([(62,32),(70,48),(62,64)],MUST,6)+line([(76,22),(88,48),(76,74)],MUST,6))
I('help',felt(S((48,8),(78,26),(76,54),(62,70),(34,70),(20,54),(18,26)),'#f6c445','#fff6d8',gap=8,w=3)+felt(S((34,68,1),(62,68,1),(58,90,1),(38,90,1)),'#8d99a8',None,h=3)+line([(38,46),(44,34),(52,46),(58,34)],'#a8641c',4))
I('next',felt(S((10,38,1),(48,38,1),(48,18,1),(88,48,1),(48,78,1),(48,58,1),(10,58,1)),SAGE,None)+line([(18,48),(74,48)],'#f0f8e2',4,'8 6'))
I('perfect',star(48,50,1,'#fff')+felt(S(*[(48+math.cos(i*math.pi/4-1.57)*(44 if i%2==0 else 17),48+math.sin(i*math.pi/4-1.57)*(44 if i%2==0 else 17),1) for i in R(8)]),'#f6c445',None)+button(48,48,10,RASP,2))
I('hunt',f'<circle cx="40" cy="40" r="27" fill="#cfe6f2" stroke="#7e4f28" stroke-width="11"/><path d="M60 60L84 84" stroke="#7e4f28" stroke-width="15" stroke-linecap="round"/><path d="M61 58L83 80" stroke="#dba768" stroke-width="6" stroke-linecap="round"/>'+felt(poly([(40,25),(54,51),(26,51)]),RASP,None,sh=0,h=2))
I('area',sq(TEAL,None)+f'<path d="M37 16V80M59 16V80M16 37H80M16 59H80" stroke="{CRM}" stroke-width="4" stroke-dasharray="6 4"/>')
I('unroll',line([(8,82),(88,82)],RASP,8,None)+felt(ell(48,42,34),RASP,None)+''.join(f'<path d="M{48-r} 42A{r} {r} 0 0 1 {48+r} 42" fill="none" stroke="#ffc2cf" stroke-width="3.4" transform="rotate({a} 48 42)"/>' for r,a in ((26,20),(20,60),(14,20),(26,200),(20,240))))
I('angles',felt(S((10,82,1),(80,82,1),(58,30),(48,18,1)),PLUM,'#e9c9ef',gap=8,w=3)+line([(10,82),(66,8)],MUST,7,None))
I('more',felt(S((4,40,1),(48,18,1),(92,40,1),(48,62,1)),NAVY,'#c9d8ef',gap=7,w=2.8)+felt(S((24,52,1),(48,64),(72,52,1),(72,72),(48,82),(24,72)),NAVY,None)+line([(82,44),(84,74)],MUST,5,None)+button(84,78,8,MUST,2))
I('cut',f'<path d="M30 60L70 8Q76 24 42 66ZM66 60L26 8Q20 24 54 66Z" fill="#c9d2dc" stroke="#5d6878" stroke-width="3"/><circle cx="28" cy="74" r="13" fill="none" stroke="{TEAL}" stroke-width="9"/><circle cx="68" cy="74" r="13" fill="none" stroke="{TEAL}" stroke-width="9"/>')
I('book',felt(S((10,16,1),(48,24),(86,16,1),(86,76,1),(48,86),(10,76,1)),SAGE,None)+felt(S((16,12,1),(47,22,1),(47,78,1),(16,70,1)),CRM,'#c9a679',gap=6,w=2.4)+felt(S((80,12,1),(49,22,1),(49,78,1),(80,70,1)),CRM,'#c9a679',gap=6,w=2.4))
# ---------- backgrounds ----------
def weave(c):return f'''<filter id="den" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .01" numOctaves="2" seed="9" result="n"/><feColorMatrix in="n" values="0 0 0 0 .85  0 0 0 0 .92  0 0 0 0 1  0 0 0 1.1 -.42" result="w"/><feTurbulence type="fractalNoise" baseFrequency=".5 .05" numOctaves="2" seed="2" result="t"/><feColorMatrix in="t" values="0 0 0 0 .08  0 0 0 0 .12  0 0 0 0 .3  0 0 0 1.8 -.72" result="tt"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="w"/><feMergeNode in="tt"/></feMerge></filter>'''
def twill(w,h,k=7,c='#dfeaff',op=.2):
    return f'<pattern id="tw" width="{k}" height="{k}" patternUnits="userSpaceOnUse"><path d="M-1 {k+1}L{k+1} -1M-1 1L1 -1M{k-1} {k+1}L{k+1} {k-1}" stroke="{c}" stroke-opacity="{op}" stroke-width="{k*.36}"/><path d="M{k/2-1} {k+1}L{k+1} {k/2-1}M-1 {k/2+1}L{k/2+1} -1" stroke="#0c1838" stroke-opacity="{op}" stroke-width="{k*.22}"/></pattern><rect width="{w}" height="{h}" fill="url(#tw)"/>'
pic('bg-sky',1400,900,weave(1)+'<linearGradient id="sk" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#6b93c4"/><stop offset=".6" stop-color="#8fb3d6"/><stop offset="1" stop-color="#b9d0df"/></linearGradient><rect width="1400" height="900" fill="url(#sk)" filter="url(#den)"/>'+twill(1400,900))
def hill(P,c,st,h=8,inner=''):
    return felt(P,c,st,gap=20,w=6,dash='16 12',h=h,inner=inner,sheen=0)
def hills1():
    o=hill(S((-60,460,1),(-60,170),(90,96),(260,120),(420,190),(560,170),(720,80),(900,70),(1060,150),(1200,130),(1340,60),(1470,90),(1470,460,1),n=20),'#5f8f8a','#d6efe4')
    o+=hill(S((-60,460,1),(-60,270),(120,220),(330,250),(520,300),(740,260),(940,200),(1160,230),(1300,270),(1470,220),(1470,460,1),n=20),'#e0a83c','#fff0c2',inner=''.join(f'<path d="M{x} 460Q{x+60} 330 {x+30+(700-x)*.05} 190" fill="none" stroke="#b97f22" stroke-opacity=".45" stroke-width="7"/>' for x in R(-60,1470,56)))
    return o
pic('bg-hills1',1400,440,hills1())
def hills2():
    r=random.Random(3);tuft=''.join(f'<path d="M{x} {y}q-6 -16 -12 -20M{x} {y}q0 -18 2 -26M{x} {y}q6 -14 14 -18" fill="none" stroke="#cfe5b4" stroke-width="4.4" stroke-linecap="round"/>' for x,y in [(r.randrange(40,1360),r.randrange(150,300)) for _ in R(26)])
    o=hill(S((-60,400,1),(-60,90),(140,40),(360,60),(600,120),(840,110),(1060,50),(1260,40),(1470,96),(1470,400,1),n=20),'#7d9f63','#ecf6d6')
    return o+tuft
pic('bg-hills2',1400,330,hills2())
def quilt():
    r=random.Random(11);o='';q=[(DEN,'dots'),('#5a7fb2','plain'),(RASP,'plain'),(SAGE,'str'),(MUST,'plain'),('#f3e3c4','dots2'),(PLUM,'str'),(TEAL,'plain'),('#e2762f','dots')];last=None
    for y in R(0,8):
        for x in R(0,12):
            c,k=r.choice([z for z in q if z!=last]);last=(c,k);X,Y=x*120,y*120
            o+=f'<rect x="{X}" y="{Y}" width="121" height="121" fill="{c}"/>'
            if k[:3]=='dot':o+=''.join(f'<circle cx="{X+20+i*27}" cy="{Y+20+j*27}" r="6" fill="{CRM if k=="dots" else RASP}" fill-opacity=".85"/>' for i in R(4) for j in R(4))
            if k=='str':o+=''.join(f'<rect x="{X+8+i*24}" y="{Y}" width="9" height="121" fill="{CRM}" fill-opacity=".6"/>' for i in R(5))
    o=f'<g filter="url(#felt)">{o}</g>'
    for x in R(1,12):o+=f'<path d="M{x*120} 0V960" stroke="#140a24" stroke-opacity=".5" stroke-width="7" filter="url(#b2)"/>'+thread(f'M{x*120-9} 0V960',CRM,3.4,'10 8')+thread(f'M{x*120+9} 0V960',CRM,3.4,'10 8')
    for y in R(1,8):o+=f'<path d="M0 {y*120}H1440" stroke="#140a24" stroke-opacity=".5" stroke-width="7" filter="url(#b2)"/>'+thread(f'M0 {y*120-9}H1440',CRM,3.4,'10 8')+thread(f'M0 {y*120+9}H1440',CRM,3.4,'10 8')
    return o
pic('bg-quilt',1440,960,quilt())

pic('needle',150,46,needle(6,23,144,23,15))
pic('m-tri',90,86,felt(poly([(45,8),(82,74),(8,74)]),RASP,'#ffd0d8',gap=9,w=3))
pic('m-sq',90,90,felt(poly([(10,10),(80,10),(80,80),(10,80)]),TEAL,'#d8f4ee',gap=9,w=3))
pic('m-hex',96,86,felt(poly([(48+40*math.cos(i*math.pi/3),42+37*math.sin(i*math.pi/3)) for i in R(6)]),'#f6c445','#a8641c',gap=9,w=3))
pic('m-rho',90,90,felt(poly([(45,6),(82,44),(45,82),(8,44)]),'#e2762f','#ffe0b8',gap=9,w=3))
pic('m-q',70,90,line([(16,26),(24,12),(42,10),(54,24),(48,40),(35,50),(34,62)],PLUM,11)+button(34,78,8,MUST,2))
I('keep',felt(poly([(12,12),(84,12),(84,84),(12,84)]),CRM,'#c9a679',gap=8,w=3)+felt(S((48,30,1),(62,20),(74,34),(66,54),(48,70,1),(30,54),(22,34),(34,20)),RASP,None))
I('open',felt(S((8,22,1),(38,22,1),(46,32,1),(88,32,1),(88,82,1),(8,82,1)),MUST,'#fff0c2',gap=9,w=3)+felt(poly([(30,44),(66,44),(66,70),(30,70)]),CRM,None,h=2))
# the round buttons in the top bar
HB=lambda n,b:pic('bg-'+n,120,120,b)
HB('back',felt(S((10,62,1),(58,16,1),(58,42,1),(110,42,1),(110,82,1),(58,82,1),(58,108,1)),RASP,None)+line([(30,62),(98,62)],'#ffd0d8',5,'10 7'))
SPK=felt(S((10,44,1),(32,44,1),(62,16,1),(62,104,1),(32,76,1),(10,76,1)),DEN,None)
HB('snd',SPK+line([(76,40),(86,60),(76,80)],MUST,8)+line([(92,26),(108,60),(92,94)],MUST,8))
HB('mut',SPK+line([(76,44),(106,78)],RASP,9)+line([(106,44),(76,78)],RASP,9))
HB('mus',felt(ell(34,92,20,15,rot=-.3),PLUM,None)+felt(ell(88,80,20,15,rot=-.3),PLUM,None)+line([(50,90),(50,28)],PLUM,8,None)+line([(104,78),(104,16)],PLUM,8,None)+line([(50,28),(76,20),(104,16)],PLUM,12,None))
pic('bg-linen',240,240,'<filter id="li" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".02 .6" numOctaves="2" seed="4" stitchTiles="stitch" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".6 .02" numOctaves="2" seed="7" stitchTiles="stitch" result="b"/><feColorMatrix in="a" values="0 0 0 0 .5  0 0 0 0 .36  0 0 0 0 .2  0 0 0 1.5 -.66" result="a2"/><feColorMatrix in="b" values="0 0 0 0 .5  0 0 0 0 .36  0 0 0 0 .2  0 0 0 1.5 -.66" result="b2"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="a2"/><feMergeNode in="b2"/></feMerge></filter><rect width="240" height="240" fill="#f2e4c8" filter="url(#li)"/>')
# ---------- the home tile: a poster of the game ----------
def put(n,x,y,k,rot=0,flip=0):w,h,b=OUT[n];return f'<g transform="translate({x} {y}) rotate({rot}) scale({-k if flip else k} {k}) translate({-w/2} {-h/2})">{b}</g>'
def fabpat(i,n):return f'<pattern id="{n}" width="85" height="85" patternUnits="userSpaceOnUse"><g transform="scale(.5)">{OUT[f"fab{i}"][2]}</g></pattern>'
def cloth(P,pat,edge,st):
    p=d(P);return f'<path d="{p}" fill="#140a24" fill-opacity=".4" filter="url(#sh)" transform="translate(6 12)"/><path d="{p}" fill="{edge}" transform="translate(0 6)"/><path d="{p}" fill="url(#{pat})"/><path d="{p}" fill="url(#sheen)"/>'+thread(d(inset(P,11)),st,4.4,'12 9')
tile=f'<g transform="scale(.62)">{OUT["bg-sky"][2]}</g><g transform="translate(-60 196) scale(.6)">{OUT["bg-hills1"][2]}</g><g transform="translate(-100 366) scale(.62)">{OUT["bg-hills2"][2]}</g>'+fabpat(4,'pa')+fabpat(0,'pb')
tile+=put('sun',556,86,.42)+put('cloud1',240,66,.5)+put('pine',566,300,.5)
tile+=put('hc',92,96,.92)+put('hc',92,205,.92)+put('bee',186,140,.44,-8)
sqP=poly([(330,236),(494,236),(494,400),(330,400)]);trP=poly([(412,96),(508,236),(316,236)])
tile+=put('chimney',464,150,.56)+cloth(trP,'pb','#5e1430','#ffd7de')+cloth(sqP,'pa','#9c5a62','#a02c50')+put('btn7',412,190,.5)+put('door',412,340,.76)+put('window',360,292,.42)+put('window',466,292,.42)
for x,y in ((330,400),(494,400),(330,236),(494,236)):tile+=button(x,y,17,MUST,4,RASP)
tile+=put('hog',548,416,.42)+put('flower1',300,418,.44)
tile+=put('fox-tail',58,372,.52,14,1)+put('fox-body',150,392,.58)+put('fox-head',150,272,.6)+put('pupil',105+4,272+2,1.0)+put('pupil',197+4,272+2,1.0)+put('fox-arm',262,372,.56,8)+put('pupil',498,437,.8)+put('pupil',160,146,.56)
pic('tile',640,480,tile)
