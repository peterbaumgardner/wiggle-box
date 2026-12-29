from kit import *
import fish, reef, things
A={}
def pic(w=128,h=128,name=None):
    def d(f): A[name or f.__name__.strip('_').replace('_','-')]=(f,w,h); return f
    return d
@pic()
def i_paw():
    c='#ff7a4a'; return S('M64 58C84 58 104 84 98 104C92 120 76 110 64 110C52 110 36 120 30 104C24 84 44 58 64 58Z',c,2)+''.join(S(el(x,y,rx,ry),c,1) for x,y,rx,ry in ((26,56,12,16),(48,30,13,18),(80,30,13,18),(102,56,12,16)))
@pic()
def i_find(): return T('M78 78L112 112','#ff9a2e',20,1)+S('M52 8A44 44 0 1 1 51.9 8ZM52 24A28 28 0 1 0 52.1 24Z','#ffd23f',2)+F(el(52,52,29),'#d8fbff',.75)+L('M34 48Q38 34 52 32','#fff',7)
@pic()
def i_ear(): return G(reef.A['conch'][0](),'translate(-2 28) scale(.4)')+''.join(L(d,'#ff5fa0',7) for d in ('M106 48Q116 62 108 78','M112 30Q132 60 118 94'))
@pic(150,128)
def i_two():
    PUPS[0]=1; r= G(fish.A['cf-red'][0](),'translate(0 6) scale(.29)')+G(flip(fish.A['cf-blue'][0](),150),'translate(58 58) scale(.29)'); PUPS[0]=0; return r
@pic(300,360,name='bg-jar')
def jar():
    b='M78 78C40 96 22 126 22 172V292C22 330 44 348 84 348H216C256 348 278 330 278 292V172C278 126 260 96 222 78Z'
    return S(rr(84,8,132,58,16),'#c98a4a',2)+C(rr(84,8,132,58,16),spots(14,90,14,210,60,3,6,'#7a4424',.6,1,2))+F(b,grad(('#e8ffff',.34),('#c8f4ff',.22),('#8fdcf0',.42)))+L(b,'#ffffff',7,.85)+L(b,'#9fe8f4',18,.35,b=2)+S(rr(70,60,160,24,12),'#dff8ff',1,.9)+L('M48 170C48 144 58 126 78 112M46 206V270','#fff',12,.9,b=1)+L('M252 200V292Q250 318 226 324','#fff',7,.7,b=1)+T('M84 90Q150 112 216 90','#ff6f8a',7,1)
def keys():
    ink='#0d4a78'; s=''
    def cell(i,b): return G(b,f'translate({i*80} 0)')
    spk='M14 32H28L46 16V64L28 48H14Z'; note='M30 20L60 13V50A10 9 0 1 1 53 42V27L37 31V57A10 9 0 1 1 30 49Z'
    return (cell(0,S('M44 14L16 40L44 66V50H66V30H44Z',ink,1))+cell(1,S(spk,ink,1)+L('M54 28Q62 40 54 52M61 20Q74 40 61 60',ink,6))+cell(2,S(spk,'#7fa0b8',1)+L('M54 30L70 50M70 30L54 50','#e0405a',7))
      +cell(3,S(note,ink,1))+cell(4,S(note,'#7fa0b8',1)+L('M14 14L66 66','#e0405a',7))+cell(5,G(reef.A['star5'][0](),'translate(2 2) scale(.25)')))
A['bg-keys']=(keys,480,80)
A['bg-lens']=(i_find,128,128)
