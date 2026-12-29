"""Pictures made of sparks: strokes sampled into points. python3 light.py out.json -> paste into fireworks.js (PIX)."""
import re, math, json, sys
def flat(d):
    t=re.findall(r'[MLCQZ]|-?\d+\.?\d*',d); i=0; p=[]; c=(0,0); s=c
    def num(k): nonlocal i; r=[float(t[i+j]) for j in range(k)]; i+=k; return r
    cmd=''
    while i<len(t):
        if t[i].isalpha(): cmd=t[i]; i+=1
        if cmd=='Z': p.append(s); continue
        if cmd in 'ML': c=tuple(num(2)); p.append(c); s=c if cmd=='M' else s; cmd='L'
        elif cmd=='Q': a=num(4); o=c; p+=[((1-u)**2*o[0]+2*(1-u)*u*a[0]+u*u*a[2],(1-u)**2*o[1]+2*(1-u)*u*a[1]+u*u*a[3]) for u in [k/14 for k in range(1,15)]]; c=(a[2],a[3])
        elif cmd=='C': a=num(6); o=c; p+=[((1-u)**3*o[0]+3*(1-u)**2*u*a[0]+3*(1-u)*u*u*a[2]+u**3*a[4],(1-u)**3*o[1]+3*(1-u)**2*u*a[1]+3*(1-u)*u*u*a[3]+u**3*a[5]) for u in [k/18 for k in range(1,19)]]; c=(a[4],a[5])
    return p
def sample(d,step):
    p=flat(d); o=[p[0]]; acc=0
    for a,b in zip(p,p[1:]):
        l=math.hypot(b[0]-a[0],b[1]-a[1]); 
        while l and acc+l>=step: k=(step-acc)/l; a=(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k); o.append(a); l=math.hypot(b[0]-a[0],b[1]-a[1]); acc=0
        acc+=l
    return o
def dot(x,y,r): return f'M{x-r} {y}C{x-r} {y-r*1.3} {x+r} {y-r*1.3} {x+r} {y}C{x+r} {y+r*1.3} {x-r} {y+r*1.3} {x-r} {y}'
P={
'fish':[('M12 100C44 40 120 36 150 96C120 158 44 160 12 100Z',0),('M150 96C166 72 184 60 194 60C182 84 182 112 194 136C180 134 164 120 150 96',1),('M64 56Q92 100 64 144',2),('M88 74Q104 100 88 126M112 76Q126 100 112 122',1),('M70 50C84 24 112 24 124 54',1),(dot(40,88,6),2)],
'cat':[('M36 90C26 54 26 30 36 18C58 26 74 40 82 54Q100 50 118 54C126 40 142 26 164 18C174 30 174 54 164 90C178 144 150 180 100 180C50 180 22 144 36 90Z',0),(dot(70,104,11),2),(dot(130,104,11),2),('M92 128L108 128L100 138L92 128',1),('M100 138Q96 156 80 150M100 138Q104 156 120 150',1),('M40 126L6 118M40 138L8 142M160 126L194 118M160 138L192 142',2)],
'flower':[('M100 100C%d %d %d %d %d %dC%d %d %d %d 100 100'%tuple(round(v) for v in (100+math.cos(a-.75)*70,100+math.sin(a-.75)*70,100+math.cos(a-.35)*108,100+math.sin(a-.35)*108,100+math.cos(a)*96,100+math.sin(a)*96,100+math.cos(a+.35)*108,100+math.sin(a+.35)*108,100+math.cos(a+.75)*70,100+math.sin(a+.75)*70)),i%2) for i,a in enumerate([k*6.283/6-1.57 for k in range(6)])]+[(dot(100,100,12),2)],
'butterfly':[('M100 96C70 20 14 6 8 50C4 92 50 110 100 104',0),('M100 96C130 20 186 6 192 50C196 92 150 110 100 104',0),('M98 106C56 108 26 134 36 162C52 192 92 168 100 120',1),('M102 106C144 108 174 134 164 162C148 192 108 168 100 120',1),('M100 80L100 140',2),('M100 80C92 58 84 50 74 46M100 80C108 58 116 50 126 46',2),(dot(48,54,12),2),(dot(152,54,12),2)],
'dragon':[('M150 62C138 30 176 14 190 36C202 58 180 74 166 70L190 80C178 92 156 88 148 76C120 96 112 40 78 48C44 58 60 102 90 104C126 108 124 150 92 152C62 154 50 130 22 146',0),('M150 40C132 34 126 50 134 62C114 60 104 28 76 32C34 40 42 116 92 120C108 122 106 136 90 136C66 138 50 112 16 134L8 126L10 154L22 146',1),('M160 26L150 6L172 18M172 18L176 2L186 24',2),(dot(172,44,5),2),('M192 70Q200 78 198 90',2),('M70 40L60 24M88 34L92 16M112 48L124 34M56 66L36 62M64 98L44 108M104 104L118 94M116 140L132 148',2)],
'rabbit':[('M100 70C60 70 34 96 36 126C38 160 66 178 100 178C134 178 162 160 164 126C166 96 140 70 100 70Z',0),('M74 76C48 44 44 6 62 6C82 6 92 40 92 70M126 76C152 44 156 6 138 6C118 6 108 40 108 70',0),(dot(74,116,9),2),(dot(126,116,9),2),('M100 136L100 146Q90 158 78 150M100 146Q110 158 122 150',1),(dot(56,140,7),1),(dot(144,140,7),1)]}
out={}
for k,v in P.items():
    pts=[]
    for d,c in v:
        for s in re.findall(r'M[^M]+',d):
            pts+=[(x,y,c) for x,y in sample(s,5.6 if k!='dragon' else 6)]
    out[k]=pts
C='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
js='{'+','.join(f"{k}:'"+''.join(C[max(0,min(63,round(x/200*63)))]+C[max(0,min(63,round(y/200*63)))]+str(c) for x,y,c in p)+"'" for k,p in out.items())+'}'
if __name__=='__main__':
    open(sys.argv[1],'w').write(js); print({k:len(p) for k,p in out.items()},len(js))
    from PIL import Image,ImageDraw
    im=Image.new('RGB',(1300,220),'#100a30'); dr=ImageDraw.Draw(im)
    for i,p in enumerate(out.values()):
        for x,y,c in p: dr.ellipse([i*215+x+3,y+7,i*215+x+7,y+11],fill=['#ff6a6a','#ffd23f','#ffffff'][c])
    im.save('/tmp/fireworks/light.jpg')
