"""Who comes to the festival: animals in festival coats, seen from behind; poked, they turn round and cheer."""
from kit import *
A={}
def coat(c,w=1,arms=0,pat=None,sash=VER):
    d='M150 176C112 176 84 196 74 236C64 280 58 330 56 380H244C242 330 236 280 226 236C216 196 188 176 150 176Z'
    a=('M88 204C62 176 44 140 30 96C24 82 48 74 56 88C72 124 92 154 118 180Z' if arms else 'M88 206C64 230 54 268 56 310C58 324 82 324 84 310C86 280 94 256 108 240Z')
    s=mir(K(a,mix(c,INK,.18))+(I(el(38,82,15)) if arms else I(el(69,320,14))))+K(d,c)
    if pat: s+=C(d,pat)
    return s+K('M66 288C120 300 180 300 234 288L238 316C180 328 120 328 62 316Z',sash)
def waves(c): return ''.join(L(f'M{x} {y}a16 16 0 0 1 32 0M{x+7} {y}a9 9 0 0 1 18 0',c,3,.55) for y in range(210,390,26) for x in range(40+(y//26%2)*16,260,32))
def dots(c): return ''.join(F(el(x,y,6),c,.65) for y in range(206,390,28) for x in range(50+(y//28%2)*15,260,30))
def stripes(c): return ''.join(L(f'M{x} 170Q{x+(x-150)*.25:.0f} 280 {x+(x-150)*.3:.0f} 390',c,7,.5) for x in range(70,240,26))
def mon(c): return F(el(150,238,30),c,.9)+F(el(150,238,20),INK,.8)+''.join(F(el(150,224,6,9),c,.95,t=f'rotate({k*72} 150 238)') for k in range(5))
def head_bear(): return mir(I(el(92,60,30))+F(el(92,62,14),'#8a4a6a',.8))+I('M64 118C62 62 98 34 150 34C202 34 238 62 236 118C236 166 200 192 150 192C100 192 64 166 64 118Z')
def head_rabbit(): return mir(I('M108 64C80 30 74 -30 98 -34C124 -36 138 10 138 58Z')+F('M110 46C96 16 90 -14 100 -18C114 -18 124 16 124 48Z','#c0506a',.75))+I('M72 122C72 72 104 48 150 48C196 48 228 72 228 122C228 168 194 190 150 190C106 190 72 168 72 122Z')
def head_fox(): return mir(I('M70 100C58 56 58 20 72 4C102 18 126 46 134 70Z')+F('M80 74C76 48 76 32 82 24C98 34 110 48 116 64Z','#c0506a',.7))+I('M54 112C68 68 104 48 150 48C196 48 232 68 246 112C230 156 184 192 150 192C116 192 70 156 54 112Z')
def head_cat(): return mir(I('M74 96C64 54 64 28 78 14C102 26 122 44 132 62Z'))+I('M66 118C66 70 102 46 150 46C198 46 234 70 234 118C234 166 198 190 150 190C102 190 66 166 66 118Z')
def head_frog(): return mir(I(el(98,62,34)))+I('M48 126C50 86 96 66 150 66C204 66 250 86 252 126C252 168 206 190 150 190C94 190 48 168 48 126Z')
def head_mouse(): return mir(I(el(82,62,42))+F(el(82,64,26),'#c0506a',.6))+I('M80 126C80 82 108 60 150 60C192 60 220 82 220 126C220 166 190 190 150 190C110 190 80 166 80 126Z')
def head_ele(): return mir(I('M84 78C40 44 -4 66 2 118C8 164 54 172 90 146Z')+F('M76 88C46 66 20 80 22 116C28 146 58 150 80 134Z','#7a4a8a',.6))+I('M66 116C66 66 102 40 150 40C198 40 234 66 234 116C234 164 198 188 150 188C102 188 66 164 66 116Z')
def band(c): return K('M62 92C110 74 190 74 238 92L240 110C190 92 110 92 60 110Z',c)
def face(m='mouth',my=146,muz='#5a4490',w=1):
    s=F(el(150,142,46,34),muz,.6,b=2)+eye(114,112,15)+eye(186,112,15)+F(el(150,130,10,7),CREAM)
    return s+mouth(150,my,18,13)+cheek(82,140,12)+cheek(218,140,12)
P={}
def folk(k,head,coatc,pat,ex=lambda f:'',sash=VER,up=0,muz='#5a4490',fmy=146):
    A['p-'+k]=(lambda: G(coat(coatc,1,up,pat,sash)+head()+ex(0),'translate(14 52)'),328,420)
    A['p-'+k+'-hi']=(lambda: G(coat(coatc,1,1,pat,sash)+head()+face(my=fmy,muz=muz)+ex(1),'translate(14 52)'),328,420)
folk('bear',head_bear,'#2c4a9a',waves('#9fd0ff'),lambda f:band('#f4e8c8') if f else band('#f4e8c8')+F('M138 98l24 0l10 30l-22 -14l-22 14Z','#f4e8c8'),muz='#8a6ab0')
folk('rabbit',head_rabbit,'#c0304a',dots('#ffe0b0'),lambda f:G(F(el(0,0,12),GOLD)+''.join(F(el(0,-19,9,12),'#ff8aa0',1,t=f'rotate({i*72})') for i in range(5)),'translate(206 74) scale(.9)'),sash=GOLD)
folk('fox',head_fox,'#e08a2a',stripes('#7a2a1a'),lambda f:'' if f else '',sash='#3a2a8a',muz='#c8b0e0')
folk('cat',head_cat,'#5a3a9a',mon('#ffd98a'),lambda f:F('M126 50l8 24h-16ZM150 46l8 28h-16ZM174 50l8 24h-16Z','#7a5ab0',.9),sash=GOLD)
folk('frog',head_frog,'#1f7a6a',waves('#b8ffd8'),lambda f:(eye(98,58,18)+eye(202,58,18)) if f else '',sash='#ffd98a')
folk('mouse',head_mouse,'#d8507a',mon('#ffe8c0'),lambda f:'',sash='#3a2a8a')
folk('ele',head_ele,'#3a62b8',stripes('#a8d0ff'),lambda f:I('M128 136C126 180 118 214 136 228C152 238 176 232 178 214C166 206 158 212 158 196C160 176 168 156 172 136Z')+''.join(L(f'M132 {y}Q150 {y+7} 166 {y}','#7a5cc0',3,.8) for y in (156,174,192)) if f else '',muz='#3a2a70')
def _frogfix(): pass
def fan():
    def f():
        s=''
        for i in range(7): a0=math.radians(-160+i*20); a1=a0+math.radians(20); s+=W(f'M110 200L{110+math.cos(a0)*150:.0f} {200+math.sin(a0)*150:.0f}L{110+math.cos(a1)*150:.0f} {200+math.sin(a1)*150:.0f}Z','#ff6a4a' if i%2 else '#ffd98a')
        return s
    return f
def boatcat(m):
    def f():
        hull='M20 250C70 276 330 276 420 214C414 268 380 318 330 326H110C64 322 32 296 20 250Z'
        s=halo(352,96,120,GOLD,.8)+IL('M318 236C330 160 330 100 352 62',9)
        s+=W('M328 74C312 92 312 128 328 146H376C392 128 392 92 376 74Z','#ff9a3a')+I(rr(330,64,44,12,4))+I(rr(330,144,44,10,4))+''.join(L(f'M318 {y}Q352 {y+8} 386 {y}','#a83a1a',2.5,.55) for y in (92,110,128))+L('M352 156V184',VER,5)
        s+=IL('M96 232C52 214 50 170 78 156C92 152 98 166 88 174',18)
        b='M104 262C96 210 118 172 168 172C220 172 240 210 232 262Z'
        s+=K(b,'#d8402e')+C(b,waves('#ffd98a').replace('M','M')) if 0 else IL('M96 232C52 214 50 170 78 156',4)+K(b,'#d8402e')+C(b,''.join(F(el(x,y,5),'#ffe0a0',.7) for y in range(190,262,18) for x in range(104+(y//18%2)*9,240,18)))
        h='M96 118C92 78 124 56 168 56C212 56 244 78 240 118C238 160 208 182 168 182C128 182 98 160 96 118Z'
        s+=I('M102 96C92 54 94 32 106 20C130 32 148 50 156 66ZM234 96C244 54 242 32 230 20C206 32 188 50 180 66Z')+I(h,grad('#4a3590','#2a1d62','#1d1448'))+C(h,F(el(214,78,46,36),'#ff9a4a',.95)+F(el(108,150,30,30),'#fff0d0',.35))
        if m: s+=IL('M118 206C88 190 76 150 78 118',24,'#4a3590')+IL('M218 206C250 190 262 150 260 118',24,'#4a3590')+joy(136,116,18,7)+joy(202,116,18,7)+mouth(168,138,20,15)
        else: s+=eye(138,112,21)+eye(200,112,21)+L('M168 140C166 154 150 156 144 148M168 140C170 154 186 156 192 148',CREAM,4)+I('M112 240C104 214 128 206 140 220L138 250ZM224 240C232 214 208 206 196 220L198 250Z',mix(INK2,'#6a50c0',.4))
        s+=F('M160 130h16l-8 9Z','#ff8a8a')+cheek(112,140,12)+cheek(224,140,12)+L('M96 126l-34 -8M96 138l-34 4M240 126l34 -8M240 138l34 4',CREAM,3,.8)+K('M118 74C150 58 186 58 218 74L220 90C186 74 150 74 116 90Z','#fff0d0')
        return s+I(hull)+C(hull,L('M20 266C90 294 320 292 420 232',GOLD,6,.85)+''.join(F(el(x,300,8),VER,.9) for x in range(80,370,36)))
    return f
A['boatcat']=(boatcat(0),440,336); A['boatcat-joy']=(boatcat(1),440,336)
def taiko():
    return IL('M60 330L104 216M260 330L216 216',18)+I(rr(70,262,180,16,6))+K('M58 60C40 110 40 190 58 240H262C280 190 280 110 262 60Z','#b8302a')+''.join(F(el(x,y,6),GOLD) for y in (70,232) for x in range(70,262,20))+W(el(160,150,84),'#e8b06a','#fff6d8')+L('M160 98C196 100 208 134 190 156C176 172 156 158 162 144M112 178C92 146 106 112 134 104M196 190C166 214 128 206 114 184',INK,13,.9,f='rough')+I('')if 0 else IL('M60 330L104 236M260 330L216 236',18)+I(rr(64,268,192,16,6))+K(el(160,150,124,112),'#b8302a')+''.join(F(el(160+math.cos(a)*108,150+math.sin(a)*97,6.5),GOLD) for a in [k*6.283/22 for k in range(22)])+W(el(160,150,90,82),'#e8b06a','#fff6d8')+L('M160 102C196 104 208 134 190 156C176 170 156 158 162 146M116 178C94 146 106 114 134 106M196 186C166 208 128 202 114 184',INK,13,.92,f='rough')
A['taiko']=(taiko,320,340)
def heron(): return IL('M128 300V210M150 300L144 210',6)+I('M60 200C70 150 130 130 170 150C196 160 206 176 230 206C190 214 170 226 130 226C96 226 70 216 60 200Z')+IL('M82 176C56 140 104 116 92 70',17)+I('M108 72C110 46 80 34 66 50C54 56 40 62 6 74C40 78 66 84 84 88C98 88 106 82 108 72Z')+F(el(82,60,6),CREAM)+IL('M100 48C120 40 132 46 146 40',5)
A['heron']=(heron,240,310)
def owl(m):
    def f(): return I('M30 60C28 28 40 14 52 6C62 22 118 22 128 6C140 14 152 28 150 60C162 120 150 190 90 194C30 190 18 120 30 60Z')+''.join(L(f'M{56+x*17} {118+y*18}q8 10 16 0','#8a6ad8',4,.8) for y in range(3) for x in range(4))+F(el(62,66,28),'#5a4490')+F(el(118,66,28),'#5a4490')+(eye(62,66,20)+eye(118,66,20) if m else L('M46 66Q62 80 78 66M102 66Q118 80 134 66',CREAM,5))+F('M82 78h16l-8 18Z',GOLD)
    return f
A['owl']=(owl(0),180,200); A['owl-up']=(owl(1),180,200)
