/* ============================================================
   FIREWORKS — tap the sky: colors, shapes, counting and patterns
   ------------------------------------------------------------
   A lantern festival in an ink-dark harbour (see README): lanterns on strings, animals on the pier, a cat in a boat. Tap the sky and a rocket whistles up and bursts; hold your finger longer for a bigger one
   (a glowing ring shows it charging). Bursts come in kinds (peony, golden willow, crackling glitter, ring, palm) with
   glowing trails, and the whole show is mirrored in the lake. City windows light up as the show goes on.
   Modes: 🌈 Colours (named), ⭐ Shapes (named), 🔢 Counting (1 to 10 for a star; later "How many?" with three answers),
   🔁 Patterns (red, blue, red, blue, ?: pick the next colour, then launch it; `math.patterns`).
   Two fingers at once: a double burst. Five fingers: a finale.
   The child chooses: in Colours and Shapes a strip of big swatches picks what the next fireworks will be (🎲 = surprise).
   My sky: every show of eight bursts earns a star in the child's own night sky, kept between visits (learn.firsts, per
   child). Six stars join into a star picture (dipper, house, W, kite, crown): one new picture a night at most.
   ============================================================ */
defineGame('fireworks',{
init(stage,g){
  const COLS=[['red','#FF4F5E'],['orange','#FF9A3D'],['yellow','#FFD93D'],['green','#3FE07A'],['blue','#4F8BFF'],['purple','#B278FF'],['pink','#FF7FC8']];
  const SHAPES=['circle','heart','star','square','triangle','smiley'];
  const ic=n=>`<span class="oe">${art.html('fireworks','i-'+n,40)}</span>`;
  stage.innerHTML=`<div class="simwrap fw-wrap"><div class="simarea"><canvas class="simcv" aria-label="Night sky"></canvas><div class="simhint" id="hint"></div>
      <div class="fw-pat" hidden></div><div class="fw-quiz" hidden></div><div class="fw-pick"></div></div>
    <div class="dock"><div class="drow"><button class="opt on" data-m="colors">${ic('colors')}Colors</button><button class="opt" data-m="shapes">${ic('shapes')}Shapes</button><button class="opt" data-m="count">${ic('count')}Counting</button><button class="opt" data-m="pattern">${ic('pattern')}Patterns</button>
    <span class="otext">Tap the sky! Hold for a big one. Drag for sparkles.</span></div></div></div>`;
  const cv=stage.querySelector('canvas'),ctx=cv.getContext('2d'),hintEl=stage.querySelector('#hint'),patEl=stage.querySelector('.fw-pat'),quizEl=stage.querySelector('.fw-quiz');
  const hint=makeHint(hintEl);
  let dims=fitCanvas(cv),W=dims.w,H=dims.h,mode='colors',count=0,frame=0,shapeI=0,colorI=0,bursts=0;
  const rockets=[],sparks=[],charging=new Map();let stars=[],lake=0;
  function setup(){W=dims.w;H=dims.h;lake=Math.round(H*(H>W*1.1?.42:.385));
    stars=[];for(let i=0;i<Math.round(W*H/14000);i++)stars.push([Math.random()*W,Math.random()*(H-lake)*.7,Math.random()*6])}
  setup();
  /* ================= the harbour: sky, town, water, pier. Drawn pictures come from the atlas (art.*). =================
     base = the waterline, pier = the edge of the deck. Everything a child can touch is in one of these lists. */
  const K='fireworks',pic=(n,px,cls)=>art.html(K,n,px,cls),calm=calmMotion(),R_=(a,b)=>a+Math.random()*(b-a);
  const asp=n=>{const z=art.size(K,n);return z[0]>1?z[1]/z[0]:1};
  const dr=(n,x,y,w,o)=>art.draw(ctx,K,n,x,y,w,o);
  const imgs={};for(const n of['sky','pier']){const i=new Image();i.addEventListener('load',()=>{bgc=null;deck=null});i.src=`games/fireworks/art/bg-${n}.webp`;imgs[n]=i}
  let deck=null,S=1,tall=false,base=1,pierY=1,bgc=null,lc=document.createElement('canvas'),lx=lc.getContext('2d'),beat=0,beats=[],mixC=[],mixS=null,rk={sp:art.spring(.2,.82),fly:0},drum={sp:art.spring(.2,.8)},moon={wink:0},owl={up:0},allLit=0,idleIn=260,procession=0,kite=null;
  const lamps=[],town=[],crowd=[],fly=[],lotus=[],fl=[],trail=[],bits=art.puffs(220),jumps=[],dims_=[];
  const boat={x:0,vx:.25,ph:0,joy:0,sp:art.spring(.16,.86),load:[],sail:R_(0,1)};
  const FLY={fish:['#FF6A3A','#FFD93D','#FFF6D0'],star:['#FFC823','#FF9A3D','#FFF6D0'],heart:['#FF3F6E','#FF9AC6','#FFF6D0'],flower:['#FF7FC8','#FFD93D','#FFF6D0'],cat:['#FFA03A','#FF5A5A','#FFF6D0'],dragon:['#3FE07A','#FFD93D','#FFF6D0'],butterfly:['#5AB8FF','#FF7FC8','#FFF6D0'],rabbit:['#F4E8FF','#FF9AC6','#FFF6D0']};
  /* pictures in light: x, y, colour in base 64, three letters a spark (art-src/fireworks/light.py) */
  const PIX={fish:'4W05U06S07R08Q09O0AN0CM0DL0FK0GJ0II0JI0LH0NH0OH0QH0SH0UH0VH0XI0ZI0aJ0cK0dL0fM0gN0hO0iQ0kR0kT0lU0kW0kX0iZ0ha0gc0fd0ee0cf0bg0Zh0Yi0Wi0Uj0Tj0Rj0Pj0Nj0Mj0Kj0Ii0Hi0Fh0Dg0Cf0Be09d08b07a06Z05X04W0lU1mT1nR1oQ1qP1rN1sM1uL1vK1xJ1yJ1zK1yL1xN1xP1xR1wS1wU1wW1wY1xZ1xb1xd1ye1zg1yh1xg1vf1ue1sd1rc1qb1pZ1oY1nW1mV1KI2LJ2ML2NM2NO2OQ2OR2OT2PV2PX2OY2Oa2Oc2Ne2Mf2Mh2Li2SN1TP1TQ1US1UU1UW1UX1UZ1Tb1Sc1ZO1aQ1bR1bT1bV1bW1bY1ba1ab1MG1NE1OD1PC1RB1SA1UA1WA1YB1ZB1aD1bE1cG1BS2BQ2DQ2ER2ET2DU2BT2',cat:'BS0BR0AP0AN0AL09K09I09G09E09D09B0A90A80B60D60E70G80H90J90KB0LC0ND0OE0PG0QH0SH0TG0VG0XG0ZH0aH0cG0dF0eD0fC0gB0iA0j90l80m70o60q60r70r90sA0sC0sE0sG0sH0sJ0rL0rN0rO0qQ0qS0qU0qV0rX0rZ0rb0rc0re0qg0qi0pj0ol0om0mo0lp0kq0jr0hs0ft0et0cu0au0Zv0Xv0Vv0Tv0Su0Qu0Ou0Mt0Lt0Js0Ir0Gq0Fo0En0Dm0Ck0Ci0Bh0Bf0Ad0Ac0Aa0AY0BW0BV0BT0JX2JV2KU2MT2OU2PV2PX2PY2Oa2Ma2La2JZ2JX2bX2cV2dU2fT2hU2iV2iX2iY2ha2fa2ea2cZ2cX2Te1Ve1Xe1Yf1Xg1Wh1Vg1Tf1Wh1Vj1Ul1Tm1Rm1Wh1Wj1Xl1Ym1am1De2Bd29d27c26c24c22b2Dh2Bi29i27i26i24j2oe2qd2sd2uc2vc2xc2zb2oh2qi2si2ui2vi2xj2',flower:'WW0UU0TT0SR0RQ0QP0PN0OM0OK0NI0MH0MF0MD0LB0LA0M80M60N50O30Q20R20T10V10W10Y10a20c20d30e50f60f80gA0gC0fD0fF0fH0eI0dK0dM0cN0bP0aQ0ZS0YT0XU0WW1WU1XS1XR1YP1ZN1aM1bK1cJ1dH1eG1fF1gE1iD1jC1lB1nB1pB1qB1sC1tD1uE1vG1wH1xJ1yK1yM1xO1xQ1wR1vS1tT1sU1qV1oW1nW1lW1jX1hX1gX1eX1cX1aW1ZW1XW1WW0XV0ZV0bV0cU0eU0gU0iU0kU0lV0nV0pW0qW0sX0tY0vZ0wa0xc0yd0yf0yh0xj0wk0vm0un0to0sp0qq0oq0nq0lq0jp0io0gn0fm0el0cj0bi0ah0af0Zd0Yc0Xa0XZ0WX0WW1XX1YY1Za1ab1bc1ce1df1dh1ej1fk1fm1fo1gq1gr1ft1fv1ew1dy1bz1az1Y-1W-1V-1T-1Rz1Pz1Oy1Nw1Mv1Mt1Lr1Lp1Mo1Mm1Mk1Nj1Oh1Of1Pe1Qc1Rb1SZ1TY1UX1WW0VX0UZ0Ua0Tc0Se0Rf0Qh0Pi0Ok0Nl0Mm0Ln0Jo0Ip0Gq0Eq0Cq0Bq09p08o07n06l05k04i03h03f04d04b05a06Z08Y09X0BW0DV0EV0GV0IU0KU0LU0NU0PU0RV0SV0UV0WW1UW1SW1QW1PX1NX1LX1JX1HX1GW1EW1CV1BV19U18T16S15R14P13O13M13K14I15H16F17E18D19C1BB1DB1EB1GB1IC1JD1LE1MF1NG1PI1QJ1RK1RM1SO1TP1UR1US1VU1SW2SU2TS2VS2XS2YT2ZU2ZW2ZY2XZ2WZ2UZ2SY2SW2',butterfly:'WU0VT0UR0TP0TO0SM0RL0QJ0PI0OG0NF0LE0KD0JC0HB0GA0E90C80B809807806905B04C03E03F02H03J03L03M04O05P06R08S09T0BU0CV0EV0FW0HW0JX0LX0MX0OX0QX0SX0TX0VX0WU0WT0XR0YP0YO0ZM0aL0bJ0cI0dG0eF0gE0hD0iC0kB0lA0n90p80q80s80u80v90wB0xC0yE0yF0zH0yJ0yL0yM0xO0wP0vR0tS0sT0qU0pV0nV0mW0kW0iX0gX0fX0dX0bX0ZX0YX0WX0VX1TY1RY1QY1OZ1MZ1La1Ja1Hb1Gc1Fd1Df1Cg1Ci1Bj1Bl1Bn1Bp1Cq1Dr1Fs1Gt1It1Kt1Ls1Nr1Oq1Qp1Ro1Sm1Tl1Tj1Uh1Vg1Ve1Vc1WX1YY1aY1bY1dZ1fZ1ga1ia1kb1lc1md1of1pg1pi1qj1ql1qn1qp1pq1or1ms1lt1jt1ht1gs1er1dq1bp1ao1Zm1Yl1Yj1Xh1Wg1We1Wc1WP2WR2WT2WU2WW2WY2Wa2Wc2Wd2Wf2Wh2WP2VO2UM2TK2SJ2RH2QG2PF2WP2WO2XM2YK2ZJ2aH2bG2cF2BH2CF2DE2FD2GD2IE2JG2JI2IJ2HK2FL2DK2CJ2BI2iH2iF2kE2lD2nD2pE2pG2qI2pJ2oK2mL2kK2jJ2iI2',dragon:'lK0lI0lG0lE0lC0mB0o90q90r80t80v90xA0yB0zD0zF0zH0yJ0xK0vL0uM0sM0rM0sN0uO0wO0yP0xQ0vR0tR0rR0pR0oQ0mP0lO0jP0hP0fP0eO0cN0bM0aK0YJ0XI0VG0UG0SF0QF0OF0MG0LH0KI0JK0JM0JO0JQ0KR0LT0MU0OV0QW0SX0TX0VX0XY0YZ0ab0ad0be0ag0ai0Zk0Xl0Vl0Um0Sm0Qm0Ol0Ml0Kk0Jk0Hj0Fi0Di0Bi09j08k0lD1jC1iC1gD1fF1fH1gJ1fJ1dJ1cI1aG1ZF1YE1WD1VB1TB1RA1PA1NA1MB1KC1JD1HF1HG1GI1GK1FM1GO1GP1GR1HT1IV1JW1KY1MZ1Na1Pb1Rb1Sc1Uc1Wd1Wf1Vg1Th1Rh1Qh1Og1Mg1Kf1Ie1He1Fd1Dd1Be19e17f16g14f13e13f13h13j13l13m15l16k1o82o62n52m32m22n32p42r52s62t42t22u12u32v52w62rE2sC2tD2uF2sF2rE2yM2-O2-P2-R2MD2LB2K92J82SB2S92T72T52ZF2bE2cC2dB2IL2GK2EK2CK2KV2IW2HX2FX2XX2YW2aV2bi2cj2ek2',rabbit:'WM0UM0SM0QN0PN0NO0LO0KP0IQ0HR0GS0EU0DV0DX0CY0Ca0Bc0Be0Cf0Ch0Cj0Dk0Em0Fn0Gp0Hq0Jr0Ks0Ms0Ot0Pt0Ru0Tu0Vu0Wu0Yu0au0ct0dt0fs0hs0ir0kq0lp0mn0nm0ok0pj0ph0qf0qd0qc0pa0pY0oX0oV0nU0lS0kR0jQ0hP0gO0eO0cN0bN0ZM0XM0NO0MN0LL0KK0JI0JH0IF0HD0HC0GA0G80G60G50H30J20K20M20N30P50Q60Q80R90SB0SD0SF0TG0TI0TK0TM0eO0fN0gL0hK0iI0iH0jF0kD0kC0lA0l80l60l50k30i20h20f20e30c50b60b80a90ZB0ZD0ZF0YG0YI0YK0YM0Kb2LZ2MY2OY2QZ2Qa2Qc2Od2Nd2Lc2Kb2bb2bZ2dY2fY2gZ2ha2gc2fd2dd2bc2bb2Wh1Wj1Vk1Ul1Sm1Rm1Pl1Wk1Xl1Ym1am1cm1Fi1Gh1Ig1Jh1Ki1Jk1Hk1Gj1hi1ih1jg1lh1mi1lk1jk1ij1'};
  const B64='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_',PP={};
  const pixPts=k=>PP[k]||(PP[k]=(PIX[k]||'').match(/.../g).map(t=>[B64.indexOf(t[0])/31.5-1,B64.indexOf(t[1])/31.5-1,+t[2]]));
  const FOLK=shuffle(['bear','rabbit','fox','cat','frog','mouse','ele']),HOUR=pick([null,null,'rgba(20,10,90,.35)','rgba(255,90,60,.12)']);
  function place(){S=clamp(Math.sqrt(W*H)/890,.5,1.6);tall=H>W*1.1;base=H-lake;pierY=H-(tall?.15:.135)*H;const T=S*(tall?1.4:1);bgc=null;deck=null;lit=null;boxes=null;lc.width=Math.max(1,Math.round(W));lc.height=Math.max(1,Math.round(H));
    const old=town.slice();town.length=0;
    (tall?[['pine',.0,120],['temple',.2,250],['house1',.5,150],['bridge',.62,230],['pagoda',.86,150],['pine',.99,90]]
      :[['pine',.012,130],['temple',.135,300],['house0',.292,150],['house1',.385,150],['bridge',.55,330],['torii',.655,110],['pagoda',.76,185],['house0',.868,165],['house1',.955,150]]).forEach(([n,x,w],i)=>{const o=old[i]&&old[i].n===n?old[i]:{n,on:Math.random()<.78,sp:art.spring(.2,.84)};town.push(Object.assign(o,{x:x*W,w:w*T,y:base+(n==='torii'?26*S:n==='bridge'?10*S:4)}))});
    const l0=lamps.slice();lamps.length=0;const cs=COLS.map(c=>c[0]),n=tall?3:4,lw=(tall?74:78)*S;
    for(let s=0;s<2;s++)for(let i=0;i<n;i++){const k=s*n+i,f=(i+.45)/n*(tall?.40:.345),x=s?1-f:f,o=l0[k]||{c:cs[(k*2+(s?1:0))%7],lit:Math.random()<.72,a:0,va:0,sp:art.spring(.2,.82)};lamps.push(Object.assign(o,{x:x*W,y:(6+Math.sin(f/(tall?.40:.345)*3.14)*26)*S,w:lw,side:s}))}
    const xs=tall?[.31,.5,.69]:[.155,.238,.335,.45,.57,.685,.80];crowd.splice(xs.length);xs.forEach((x,i)=>{crowd[i]=Object.assign(crowd[i]||{k:FOLK[i%7],hi:0,sp:art.spring(.2,.82),ph:Math.random()*9,hold:null},{x:x*W,w:(tall?150:R_(108,128))*S})});
    if(!boat.x)boat.x=W*(tall?.42:.4);boat.w=(tall?330:250)*S;boat.y=lerp(base,pierY,tall?.74:.86)}
  /* the folk behind the counter of colours stand a little higher, so the pots never hide them */
  function feet(x,m=20*S){if(!boxes||frame-boxes.at>30||frame<60){const c=cv.getBoundingClientRect();boxes=pickEls.map(e=>{const r=e.hidden?null:e.getBoundingClientRect();return r&&r.width?[r.left-c.left,r.right-c.left,r.top-c.top]:null});boxes.at=frame}
    const r=pickEl.hidden?null:boxes[split&&x>W/2?1:0];return r&&x>r[0]-m&&x<r[1]+m?r[2]+26*S:H+10*S}
  let boxes=null;
  const cheerAll=(n=60)=>{for(const c of crowd)g.later(()=>{c.hi=n+Math.random()*50;c.sp.kick(-.3)},Math.random()*260)};
  const addFly=(k,x,y,o={})=>{if(fly.length>(tall?7:11))fly.shift();const f=Object.assign({k,x,y,vx:0,vy:-.4,a:0,ph:Math.random()*9,w:(k[0]==='l'?84:118)*S*(tall?1.2:1),sp:art.spring(.18,.84)},o);fly.push(f);return f};
  const FK=['fish','star','heart','flower','cat','butterfly','rabbit'],SKYPIC={butterfly:'s-flower',rabbit:'s-cat'};
  const flyPic=f=>f.k[0]==='l'?f.k:SKYPIC[f.k]||'s-'+f.k;
  function firstLanterns(){shuffle(['fish','star','heart','flower','cat','dragon']).slice(0,3).forEach((k,i)=>addFly(k,W*[.115,.80,.94][i],base*[.56,.42,.66][i]))}

  /* ---- bursts that are pictures: a lantern's own picture, a drawing, or a rocket the child filled ---- */
  function pixBurst(x,y,s,k,cols){x=clamp(x,s*1.05,W-s*1.05);y=clamp(y,s*1.05+30*S,base*.8);open(x,y,s);const C=cols||FLY[k];for(const [px,py,c] of pixPts(k))sparks.push({x,y,tx:x+px*s,ty:y+py*s,vx:0,vy:0,l:1.5,c:C[c%C.length],form:34,hold:46,front:1,r:2.7,fade:.0095,grav:.012});dust(x,y,30);glow(x,y,C[0],s)}
  function pathBurst(x,y,s,pts,cols){x=clamp(x,s*1.05,W-s*1.05);y=clamp(y,s*1.05+30*S,base*.8);open(x,y,s);pts.forEach(([px,py],i)=>{const c=cols[Math.floor(i/pts.length*cols.length)];sparks.push({x,y,tx:x+px*s,ty:y+py*s,vx:0,vy:0,l:1.6,c,form:34,hold:46,front:1,r:3,fade:.009,grav:.012})});dust(x,y,20);glow(x,y,cols[0],s)}
  function mixBurst(x,y,s,cols,shape){x=clamp(x,s*1.05,W-s*1.05);y=clamp(y,s*1.05+30*S,base*.8);open(x,y,s);const n=cols.length;cols.forEach((c,i)=>{const q=(i+1)/n;if(shape)for(const [px,py] of shapePts(shape,Math.round(40+60*q)))sparks.push({x,y,tx:x+px*s*q*1.15,ty:y+py*s*q*1.15,vx:0,vy:0,l:1.3,c,form:30,hold:40,front:1,r:3,fade:.01,grav:.015});
      else g.later(()=>{const m=Math.round(46+40*q);for(let k=0;k<m;k++){const a=k/m*6.283,v=(1.2+2.6*q)*s/90*R_(.86,1.12);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1.1,c,r:2.8,trail:1,front:1,drag:.98,grav:.03,fade:.011,glit:i%2===1})}},i*130)});dust(x,y,40);glow(x,y,cols[n-1],s*1.2)}
  /* pictures burn in open sky: not behind the lantern strings, and with the town dimmed behind them */
  const open=(x,y,s)=>{dims_.push({x,y,s:s*1.75,l:1});if(dims_.length>4)dims_.shift()};
  const dust=(x,y,n)=>{for(let k=0;k<n;k++){const a=Math.random()*6.283,v=Math.random()*2.4;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.8,c:'#FFF6D0',r:1.6})}};
  const glow=(x,y,c,s)=>{fl.push({x,y,c,s:s*3.4,l:1});if(fl.length>10)fl.shift();for(let i=0;i<3;i++)bits.add({key:K,name:'smoke',x:x+R_(-s,s)*.5,y:y+R_(-s,s)*.4,vx:R_(-.3,.3),vy:-.1,size:s*R_(.7,1.2),grow:.25,life:110,alpha:.13});
    for(const f of fly){const dx=f.x-x,dy=f.y-y,d=Math.hypot(dx,dy)||1;if(d<s*2.6){f.vx+=dx/d*3;f.vy+=dy/d*2;f.sp.kick(.12)}}for(const l of lamps)l.va+=(l.x<x?-1:1)*.02;for(const c of crowd)if(Math.random()<.5)c.sp.kick(-.18)};
  function boom(r){noise(.9,900,.4,.4*Math.min(1.4,r||1),0,60,'lowpass');tone(70,.5,'sine',.3,0,40);for(let k=0;k<5;k++)g.later(()=>noise(.04,3000+Math.random()*3000,2,.07),500+Math.random()*700)}
  function popLantern(f){const i=fly.indexOf(f);if(i<0)return;fly.splice(i,1);const big=f.big?1.5:1,s=Math.min(W,H)*(H>W?.36:.27)*big;
    if(f.k[0]==='l'){const c=COLS.find(c=>'l-'+c[0]===f.k)||COLS[0];kindBurst(f.x,f.y,s*.8,c[1],1.2);glow(f.x,f.y,c[1],s);floaty(stage,cv.getBoundingClientRect().left+f.x,cv.getBoundingClientRect().top+f.y-s,cap(c[0]));say(c[0])}
    else{if(f.k==='heart'||f.k==='star')mixBurst(f.x,f.y,s*.95,[FLY[f.k][2],FLY[f.k][1],FLY[f.k][0]],f.k);else pixBurst(f.x,f.y,s,f.k);cheerAll()}
    boom(big);sparkle();learn.played('fireworks','create.make','lantern')}
  function launchMix(x){const cols=mixC.length?mixC.map(c=>COLS.find(k=>k[0]===c)):[pick(COLS),pick(COLS)];if(rockets.length>12)return;
    rockets.push({x,y:H*.8,tx:x+(W/2-x)*R_(.25,.8),ty:base*R_(.28,.42),t:0,power:1.4,col:cols[0],mix:cols.map(c=>c[1]),names:cols.map(c=>c[0]),shape:mixS,own:1});mixC=[];mixS=null;rk.fly=70;tone(260,.8,'sine',.08,0,1700);noise(.7,1800,1,.07,0,6500);cheerAll(40);learn.saw('fireworks','create.make','rocket')}
  /* a pot's powder flies into the rocket: up to four layers */
  function pour(name){if(mixC.length>=4)mixC.shift();mixC.push(name);const c=COLS.find(k=>k[0]===name)[1],x=rkX(),y=rkY()-120*S;for(let i=0;i<14;i++)bits.add({color:c,x:x+R_(-30,30)*S,y:y-R_(30,110)*S,vx:0,vy:R_(1,3),g:.08,size:R_(5,11)*S,life:34});rk.sp.kick(.3);squish()}
  const rkX=()=>W*(tall?.885:.918),drX=()=>W*(tall?.115:.066),rkW=()=>(tall?108:84)*S,drW=()=>(tall?170:138)*S,rkY=()=>feet(rkX(),rkW()*.45)-6*S,drY=()=>feet(drX(),drW()*.4)-8*S;

  /* ---- what is under a finger ---- */
  function hitAt(x,y){const free=mode==='colors';
    for(let i=fly.length-1;i>=0;i--){const f=fly[i];if(free&&!f.held&&Math.hypot(f.x-x,f.y-y)<Math.max(30,f.w*.42))return{t:'fly',o:f}}
    for(const l of lamps){const h=l.w*asp('l-red');if(Math.abs(l.x-x)<Math.max(24,l.w*.36)&&y<l.y+h*.86)return{t:'lamp',o:l}}
    if(Math.abs(x-rkX())<rkW()*.6&&y>rkY()-rkW()*2.5)return{t:'rocket'};
    if(Math.abs(x-drX())<drW()*.5&&y>drY()-drW()*1.1)return{t:'drum'};
    for(const c of crowd){const f=feet(c.x);if(Math.abs(x-c.x)<c.w*.36&&y>f-c.w*asp('p-bear')*.98)return{t:'folk',o:c}}
    if(Math.abs(x-boat.x)<boat.w*.44&&y>boat.y-boat.w*.72&&y<boat.y+8)return{t:'boat'};
    if(y>base+8){for(const l of lotus)if(Math.hypot(l.x-x,(l.y-y)*1.3)<34*S)return{t:'lotus',o:l};return{t:'water'}}
    const m=moonXY();if(Math.hypot(m[0]-x,m[1]-y)<m[2]*.32)return{t:'moon'};
    if(kite&&!kite.go&&Math.hypot(kite.x-x,(kite.y-y)*1.6)<70*S)return{t:'kite'};
    for(const b of town){const h=b.w*asp(b.n);if(Math.abs(x-b.x)<b.w*(b.n==='pagoda'?.34:.4)&&y>b.y-h*.92&&y>base*.62)return{t:'town',o:b}}
    return null}
  const moonXY=()=>[W*(tall?.5:.62),base*(tall?.24:.27),(tall?270:215)*S];
  const NOTE=[523,587,659,784,880,1047,1175,1319];
  function touch(h,x,y,f){const o=h.o;
    if(h.t==='lamp'){f.data.lamp=o;o.sp.kick(.25);return}
    if(h.t==='fly'){o.held=1;f.data.dx=o.x-x;f.data.dy=o.y-y;o.sp.kick(.2);return}
    if(h.t==='drum'){drum.sp.kick(-.3);beat=1;tone(82,.5,'sine',.4,0,46);noise(.12,220,1,.16);const now=performance.now();beats=beats.filter(t=>now-t<2400);beats.push(now);for(const l of lamps){l.va+=R_(-.05,.05);l.sp.kick(.12)}for(const c of crowd)c.sp.kick(-.25);for(const b of town)b.sp.kick(-.06);
      if(beats.length>=4&&mode==='colors'){beats=[];for(let k=0;k<4;k++)g.later(()=>launch(W*(.2+k*.2),base*R_(.25,.45),1),k*140);cheerAll()}return}
    if(h.t==='rocket'){rk.sp.kick(-.3);if(!rk.fly)launchMix(rkX());return}
    if(h.t==='folk'){o.hi=o.hi>0?0:150;o.sp.kick(-.4);tone(NOTE[crowd.indexOf(o)%8]*.75,.14,'triangle',.14,0,NOTE[crowd.indexOf(o)%8]);if(o.hold){const l=addFly(o.hold.k,o.x+o.w*.4,feet(o.x)-o.w*1.3,{vy:-1.6});l.big=o.hold.big;o.hold=null}return}
    if(h.t==='boat'){f.data.boat=boat.x-x;boat.held=1;boat.sp.kick(-.2);return}
    if(h.t==='lotus'){o.on=!o.on;o.sp.kick(.4);plink(1+Math.random()*.6);return}
    if(h.t==='water'){ripple2(x,y);if(lotus.length>(tall?5:8))lotus.shift();lotus.push({x,y:clamp(y,base+16*S,pierY-6),ph:Math.random()*9,on:true,vx:R_(-.12,.12),sp:art.spring(.18,.84)});lotus[lotus.length-1].sp.kick(.5);lotus.sort((a,b)=>a.y-b.y);tone(700,.12,'sine',.1,0,300);if(Math.random()<.5)leap(x+R_(-80,80)*S,y);return}
    if(h.t==='moon'){moon.wink=130;plink(.8);tone(392,.5,'sine',.08,.1);return}
    if(h.t==='kite'){kite.go=1;whoosh(true);return}
    if(h.t==='town'){o.sp.kick(-.12);if(o.n==='bridge'){procession=1;chime(2);return}if(o.n==='pagoda'&&!owl.up&&y<o.y-o.w*asp('pagoda')*.45){owl.up=170;tone(330,.3,'sine',.14,0,300);tone(300,.4,'sine',.14,.35,280);return}if(/pine|torii/.test(o.n)){owl.up=170;tone(330,.3,'sine',.14,0,300);tone(300,.4,'sine',.14,.35,280);return}o.on=!o.on;tone(o.on?660:420,.12,'triangle',.12);if(o.on&&Math.random()<.5)addFly(pick(FK),o.x,o.y-o.w*asp(o.n)*.6,{vy:-1.4})}}
  const rip=[];const ripple2=(x,y)=>{rip.push({x,y,l:1});if(rip.length>12)rip.shift()};
  const leap=(x,y)=>{jumps.push({x,y,vx:(Math.random()<.5?-1:1)*R_(1.4,2.6)*S,vy:-R_(6,8)*Math.sqrt(S),y0:y});ripple2(x,y)};
  function drag(f){const d=f.data,h=d.h;if(d.lamp){const l=d.lamp;if(Math.hypot(f.x-f.sx,f.y-f.sy)>34*S+14){d.lamp=null;const o=addFly('l-'+l.c,f.x,f.y,{held:1});d.h={t:'fly',o};d.dx=0;d.dy=0;l.gone=150;l.lit=false;pop(1.2)}else l.va+=f.vx*.0016;return}
    if(h.t==='fly'){h.o.x=f.x+d.dx;h.o.y=f.y+d.dy;return}
    if(h.t==='boat'){const nx=clamp(f.x+d.boat,boat.w*.3,W-boat.w*.3);if(Math.random()<.2)ripple2(boat.x,boat.y);boat.x=nx;return}
    if(h.t==='water'||h.t==='town'||h.t==='moon'||h.t==='folk')sparkler(f)}
  function letGo(f){const d=f.data,h=d.h;if(d.lamp){const l=d.lamp;l.lit=!l.lit;tone(NOTE[lamps.indexOf(l)%8],.4,'sine',.16);l.sp.kick(.3);if(l.lit&&lamps.every(q=>q.lit)&&!allLit){allLit=200;goldRain()}return}
    if(h.t==='boat'){boat.held=0;if(Math.hypot(f.x-f.sx,f.y-f.sy)<10){boat.joy=110;boat.sp.kick(.3);tone(620,.18,'triangle',.14,0,880);tone(880,.22,'triangle',.12,.18,560);leap(boat.x-boat.w*.4,boat.y);boat.load.splice(0).forEach((q,i)=>g.later(()=>{const l=addFly(q.k,boat.x+(i-1)*40*S,boat.y-boat.w*.5,{vy:-2.4,big:q.big});l.sp.kick(.4)},i*130))}return}
    if(h.t!=='fly')return;const o=h.o;o.held=0;o.vx=clamp(f.vx*.5,-6,6);o.vy=clamp(f.vy*.5,-6,4);
    if(Math.hypot(f.x-f.sx,f.y-f.sy)<12){popLantern(o);return}
    /* put a lantern on the boat, in someone's hand, or on another lantern */
    const gone=()=>{const i=fly.indexOf(o);if(i>=0)fly.splice(i,1)};
    if(Math.abs(o.x-boat.x)<boat.w*.5&&Math.abs(o.y-(boat.y-boat.w*.35))<boat.w*.42){gone();if(boat.load.length>4)boat.load.shift();boat.load.push({k:o.k,big:o.big});boat.joy=70;boat.sp.kick(-.3);thud();return}
    for(const c of crowd)if(!c.hold&&Math.abs(o.x-c.x)<c.w*.5&&o.y>feet(c.x)-c.w*1.5){gone();c.hold={k:o.k,big:o.big};c.hi=200;c.sp.kick(-.4);plink(1.3);return}
    for(const q of fly)if(q!==o&&!q.held&&Math.hypot(q.x-o.x,q.y-o.y)<(q.w+o.w)*.36){const k=q.big||o.big?'dragon':pick(['dragon','butterfly','rabbit'].filter(z=>z!==q.k&&z!==o.k));gone();fly.splice(fly.indexOf(q),1);const n=addFly(k,(q.x+o.x)/2,(q.y+o.y)/2,{big:1});n.w*=1.55;n.sp.kick(.6);dust(n.x,n.y,40);chime(5);sparkle();return}}
  /* every lantern on the strings lit at once: the whole sky rains gold */
  function goldRain(){fanfare();cheerAll(160);for(let k=0;k<7;k++)g.later(()=>{const x=W*(.1+k*.133);kindBurst(x,base*R_(.16,.3),Math.min(W,H)*.2,'#FFC85A',1.1,'willow');glow(x,base*.25,'#FFC85A',Math.min(W,H)*.2);boom(.7)},k*170)}
  /* the sparkler: a finger draws with light, and what it drew goes up as a firework */
  function sparkler(f){const c=(mode==='colors'&&pickCs[f.x<W/2?0:1]||COLS[Math.floor(frame/14)%7])[1],p=f.data.path||(f.data.path=[]),l=p[p.length-1];if(!l||Math.hypot(l[0]-f.x,l[1]-f.y)>5){p.push([f.x,f.y,c]);if(p.length>260)p.shift();trail.push({x:f.x,y:f.y,px:l?l[0]:f.x,py:l?l[1]:f.y,c,l:1});if(trail.length>420)trail.shift()}
    for(let k=0;k<2;k++)sparks.push({x:f.x,y:f.y,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,l:.7,c:k?c:'#FFF6D0',r:1.8});f.data.tip=1;if(frame%3===0)tone(1800+Math.random()*1500,.04,'sine',.025)}
  function sendDrawing(p){if(!p||p.length<14||rockets.length>12||mode==='pattern'||quizOn)return false;let a=1e9,b=1e9,c=-1e9,d=-1e9,L=0;p.forEach((q,i)=>{a=Math.min(a,q[0]);c=Math.max(c,q[0]);b=Math.min(b,q[1]);d=Math.max(d,q[1]);if(i)L+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1])});if(L<190)return false;
    const k=2/Math.max(c-a,d-b,40),mx=(a+c)/2,my=(b+d)/2,N=130,pts=[];let i=1,run=0;for(let n=0;n<=N;n++){const want=L*n/N;while(i<p.length-1){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(run+l>=want)break;run+=l;i++}const u=p[i-1],v=p[i],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1,t=clamp((want-run)/l,0,1);pts.push([(lerp(u[0],v[0],t)-mx)*k,(lerp(u[1],v[1],t)-my)*k])}
    rockets.push({x:mx,y:H*.8,tx:mx,ty:clamp(my,base*.3,base*.5),t:0,power:1.2,path:pts,cols:[...new Set(p.map(q=>q[2]))].slice(0,7),col:null});tone(300,.6,'sine',.06,0,1600);learn.saw('fireworks','create.make','drawing');return true}

  /* ---- one step of everything that lives here ---- */
  function stepWorld(){beat*=.9;if(allLit>0)allLit--;if(moon.wink>0)moon.wink--;if(owl.up>0)owl.up--;if(rk.fly>0)rk.fly--;rk.sp.step();drum.sp.step();boat.sp.step();if(boat.joy>0)boat.joy--;boat.ph+=.03;
    if(!boat.held){boat.x+=boat.vx*S;if(boat.x<W*(tall?.32:.24))boat.vx=Math.abs(boat.vx);if(boat.x>W*(tall?.68:.76))boat.vx=-Math.abs(boat.vx)}
    boat.sail+=.00035;if(boat.sail>1.25)boat.sail=-.2;
    for(const l of lamps){l.sp.step();l.va+=-l.a*.012+Math.sin(frame*.017+l.x)*.0002;l.va*=.985;l.a+=l.va;if(l.gone>0&&--l.gone===0){l.sp.kick(.4);plink(.7)}}
    for(const b of town)b.sp.step();for(const c of crowd){c.sp.step();c.ph+=.05;if(c.hi>0)c.hi--}
    for(let i=fly.length-1;i>=0;i--){const f=fly[i];f.sp.step();f.ph+=.02;if(f.held){f.vx=f.vy=0;continue}f.vx+=Math.sin(f.ph)*.008;f.vx*=.975;f.vy+=(-.36*S-f.vy)*.03;f.x+=f.vx;f.y+=f.vy;f.a=clamp(f.vx*.1,-.4,.4)+Math.sin(f.ph*1.3)*.06;if(f.x<30)f.vx+=.05;if(f.x>W-30)f.vx-=.05;if(f.y<-f.w)fly.splice(i,1)}
    for(const l of lotus){l.sp.step();l.ph+=.03;l.x+=l.vx;if(l.x<20||l.x>W-20)l.vx*=-1}
    for(let i=jumps.length-1;i>=0;i--){const j=jumps[i];j.x+=j.vx;j.y+=j.vy;j.vy+=.3*Math.sqrt(S);if(j.y>j.y0){ripple2(j.x,j.y0);noise(.12,1400,1,.05);jumps.splice(i,1)}}
    for(let i=rip.length-1;i>=0;i--)if((rip[i].l-=.02)<=0)rip.splice(i,1);for(let i=trail.length-1;i>=0;i--)if((trail[i].l-=.011)<=0)trail.splice(i,1);for(let i=dims_.length-1;i>=0;i--)if((dims_[i].l-=.0068)<=0)dims_.splice(i,1);for(let i=fl.length-1;i>=0;i--)if((fl[i].l-=.03)<=0)fl.splice(i,1);
    if(procession){procession+=.006;if(procession>2.3)procession=0}
    if(!kite)kite={ph:0,go:0};const kx=W*(tall?.16:.255),ky=base*(tall?.44:.36);if(kite.go){kite.go+=.006;kite.x=((kx+kite.go*W*1.3+W*.2)%(W*1.4))-W*.2;kite.y=ky-Math.sin(kite.go*5)*base*.12;if(kite.go>2.07){kite.go=0}}else{kite.x=kx;kite.y=ky}kite.ph+=.05;
    if(--idleIn<0){idleIn=R_(240,560);const r=Math.random();if(r<.42)addFly(pick(FK),W*R_(.08,.92),base-10,{vy:-1});else if(r<.62){const c=pick(crowd);if(c){c.hi=90;c.sp.kick(-.3)}}else if(r<.78)leap(W*R_(.2,.8),lerp(base,pierY,.5));else if(r<.9){boat.joy=70}else procession=procession||1}}

  const lamp=(n,x,y,w,o)=>dr(n,x,y,w,o);
  /* a building that isn't wobbling is one ready picture (windows lit or not), placed pixel for pixel */
  function still(b,lit2){const d=dims.d,h=b.w*asp(b.n),x=(b.x-b.w/2)*d,y=(b.y-h)*d,X=Math.floor(x),Y=Math.floor(y),id=[b.n,lit2,x,y,b.w].join();
    if(b.id!==id){b.id=id;const c=b.cv||(b.cv=document.createElement('canvas'));c.width=Math.ceil(b.w*d)+2;c.height=Math.ceil(h*d)+2;const q=c.getContext('2d');q.setTransform(d,0,0,d,-X,-Y);art.draw(q,K,b.n,b.x,b.y,b.w,{ay:1});if(lit2)art.draw(q,K,b.n+'-w',b.x,b.y,b.w,{ay:1})}
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(b.cv,X,Y);ctx.setTransform(d,0,0,d,0,0)}
  function drawTown(){for(const b of town){const w2=b.on&&/pagoda|temple|house/.test(b.n);if(Math.abs(b.sp.x)<.002)still(b,w2);else{const o={ay:1,sx:1+b.sp.x*.5,sy:1-b.sp.x};dr(b.n,b.x,b.y,b.w,o);if(w2)dr(b.n+'-w',b.x,b.y,b.w,o)}
      if(b.n==='bridge'&&procession)for(let k=0;k<6;k++){const t=(procession-1)*1.1-k*.07;if(t>0&&t<1){const x=b.x+(t-.5)*b.w*.9,y=b.y-b.w*asp('bridge')*(.24+.46*(1-(2*t-1)**2))-Math.abs(Math.sin(frame*.2+k))*3;const c=COLS[k%7][1];ctx.globalCompositeOperation='lighter';ctx.drawImage(sprite(c),x-14*S,y-30*S,28*S,28*S);ctx.globalCompositeOperation='source-over';dr('l-'+COLS[k%7][0],x,y-16*S,22*S)}}}
    const p=town.find(b=>b.n==='pagoda');if(p)dr(owl.up?'owl-up':'owl',p.x-p.w*.27,p.y-p.w*asp('pagoda')*.6,34*S*(tall?1.4:1),{ay:1,sy:1+Math.sin(frame*.05)*.03,rot:owl.up?Math.sin(frame*.15)*.1:0})}
  /* the water shows the whole sky upside down in rippling bands. The sky is copied once, at half size and already
     darkened, and the bands are cut from that copy (reading the big canvas for every band is very slow) */
  const mir=document.createElement('canvas'),mx=mir.getContext('2d');let mirN=0;
  function drawWater(){const d=dims.d,wh=H-base,n=22,bh=wh/n,mw=Math.max(1,Math.round(cv.width/2)),top=Math.max(0,base-bh*1.5*n),mh=Math.max(1,Math.ceil((base-top)*d/2));const fresh=mir.width!==mw||mir.height!==mh;if(fresh){mir.width=mw;mir.height=mh}
    if(++mirN%2||fresh){mx.drawImage(cv,0,top*d,mw*2,mh*2,0,0,mw,mh);mx.fillStyle='rgba(16,12,74,.40)';mx.fillRect(0,0,mw,mh)}   /* every second picture is plenty for a rippling mirror */
    ctx.save();ctx.setTransform(1,0,0,1,0,0);let end=base;
    for(let i=0;i<n;i++){const y=base+i*bh,sy=base-(i+1)*bh*1.5,wob=(Math.sin(frame*.05+i*.9)*(1.5+i*.42)+Math.sin(frame*.031+i*2.1)*2)*d*S;if(sy<-.01)break;if(deck&&y>deck.solid){end=H;break}end=y+bh;ctx.save();ctx.translate(0,(y+bh)*d);ctx.scale(1,-1);const a=Math.max(0,(sy-top)*d/2);ctx.drawImage(mir,0,a,mw,Math.min(mh-a,bh*.75*d),wob-6*d,0,(W+12)*d,(bh+.6)*d);ctx.restore()}
    ctx.restore();if(end<H-.5){ctx.fillStyle='rgba(16,12,74,.40)';ctx.fillRect(0,end,W,H-end)}
    ctx.lineCap='round';for(let i=0;i<34;i++){const y=base+4+((i*37)%100)/100*(pierY-base),k=(y-base)/(pierY-base),x=((i*211.7+frame*(i%2?.18:-.14))%(W+160)+W+160)%(W+160)-80,w=(14+k*52)*(.6+.4*Math.sin(frame*.03+i));ctx.strokeStyle=i%3?'rgba(255,190,130,.20)':'rgba(190,170,255,.26)';ctx.lineWidth=1+k*1.6;ctx.beginPath();ctx.moveTo(x-w,y);ctx.quadraticCurveTo(x,y+3*k+1,x+w,y);ctx.stroke()}
    for(const r of rip){ctx.strokeStyle=`rgba(255,226,180,${r.l*.6})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(r.x,r.y,(1-r.l)*70*S+4,(1-r.l)*20*S+2,0,0,7);ctx.stroke()}}
  function drawBoat(){const b=boat,sx=boat.sail*W;dr('sail',sx,base+20*S,108*S*(tall?1.3:1),{ay:1,rot:Math.sin(frame*.02)*.03});
    for(const l of lotus)dr('lotus',l.x,l.y+Math.sin(l.ph)*1.6,62*S*(tall?1.25:1),{ay:.86,sx:1+l.sp.x,sy:1-l.sp.x,alpha:l.on?1:.55});
    for(const j of jumps)dr('fish',j.x,j.y,56*S,{flip:j.vx>0,rot:Math.atan2(j.vy,Math.abs(j.vx))*(j.vx>0?1:-1)*.7});
    ctx.save();ctx.translate(b.x,b.y+Math.sin(b.ph)*3);ctx.rotate(Math.sin(b.ph*.8)*.03);
    b.load.forEach((q,i)=>{const w=66*S*(q.big?1.4:1);lamp(flyPic(q),(-.36+.1*i)*b.w,-b.w*.42-(i%2)*18*S,w,{rot:Math.sin(frame*.04+i)*.08})});
    dr(b.joy>0?'boatcat-joy':'boatcat',0,8*S,b.w,{ay:1,sx:1+b.sp.x,sy:1-b.sp.x});ctx.restore()}
  function drawPier(){const i=imgs.pier;if(i.naturalWidth){if(!deck){const k=Math.max((H-pierY+18*S)/244,W/1600),d=dims.d,y=Math.floor((pierY-10*S)*d);deck=document.createElement('canvas');deck.width=cv.width;deck.height=Math.max(1,cv.height-y);deck.y=y;deck.solid=pierY-10*S+12*k+2;   /* from here down the boards hide the water */
      deck.getContext('2d').drawImage(i,0,16,1600,244,(W-1600*k)/2*d,(pierY-10*S)*d-y,1600*k*d,244*k*d)}
      ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(deck,0,deck.y);ctx.setTransform(dims.d,0,0,dims.d,0,0)}else{ctx.fillStyle='#140E36';ctx.fillRect(0,pierY,W,H-pierY)}
    for(const c of crowd){const y=feet(c.x),s=c.sp.x,hop=Math.max(0,-s)*c.w*.5,n='p-'+c.k+(c.hi>0?'-hi':'');dr(n,c.x,y-hop+(c.hi>0?Math.abs(Math.sin(c.ph*3))*-6*S:0),c.w,{ay:1,sx:1+s*.5,sy:1-s*.5+Math.sin(c.ph)*.008,rot:Math.sin(c.ph*.7)*.02});if(c.hold)lamp(flyPic(c.hold),c.x+c.w*.42,y-c.w*1.18-hop,c.w*(c.hold.big?.95:.68),{rot:Math.sin(c.ph)*.1})}
    const ds=drum.sp.x,dw=drW();if(beat>.05){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=beat*.6;ctx.drawImage(sprite('#FFB45C'),drX()-dw,drY()-dw*1.6,dw*2,dw*2);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}dr('taiko',drX(),drY(),dw,{ay:1,sx:1-ds*.6,sy:1+ds});
    /* the rocket the child fills: paper tube, up to four layers of powder, a shape on its nose */
    const x=rkX(),w=rkW(),h=w*asp('rocket');const ry=rkY();dr('stand',x,ry,w*1.25,{ay:1});if(!rk.fly||rk.fly<24){const up=rk.fly?rk.fly*2:0,sq=rk.sp.x;ctx.save();ctx.translate(x,ry-w*.38+up);ctx.rotate(Math.sin(frame*.03)*.02);ctx.scale(1-sq*.6,1+sq);
      const tw=w*.41,top=-h*.735,hh=h*.44;mixC.forEach((c,i)=>{const q=hh/4,y=top+hh-(i+1)*q;ctx.fillStyle=COLS.find(k=>k[0]===c)[1];ctx.beginPath();ctx.moveTo(-tw/2,y+q+1);ctx.lineTo(-tw/2,y+2);ctx.quadraticCurveTo(-tw/4,y-3,0,y+2);ctx.quadraticCurveTo(tw/4,y+6,tw/2,y+1);ctx.lineTo(tw/2,y+q+1);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-tw/2+3,y+4,tw*.16,q-4)});
      dr('rocket',0,0,w,{ay:1});if(mixS)dr('sh-'+mixS,0,-h*.6,w*.62);if(mixC.length||mixS){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.25*Math.sin(frame*.12);const c=mixC.length?COLS.find(k=>k[0]===mixC[mixC.length-1])[1]:'#FFE7A8';ctx.drawImage(sprite(c),-w*.9,-h*.95,w*1.8,h*.9);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}ctx.restore()}}
  function drawLamps(){/* the strings */
    ctx.strokeStyle='#1A1040';ctx.lineWidth=3*S;for(let s=0;s<2;s++){const q=lamps.filter(l=>l.side===s);if(!q.length)continue;const e=W*(tall?.40:.345)+10;ctx.beginPath();ctx.moveTo(s?W+4:-4,2);ctx.quadraticCurveTo(s?W-e/2:e/2,58*S,s?W-e:e,-4);ctx.stroke()}
    for(const l of lamps){if(l.gone>0)continue;const s=l.sp.x;lamp(l.lit?'l-'+l.c:'l-off',l.x,l.y,l.w,{ay:0,rot:l.a+Math.sin(frame*.02+l.x)*.02,sx:1+s,sy:1-s});if(l.lit){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.16+.05*Math.sin(frame*.07+l.x);const R=l.w*1.1;{const q=COLS.find(c=>c[0]===l.c)[1];wide(q,sprite(q),l.x,l.y+l.w*.66,R)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}
    if(kite)for(let k=0;k<3;k++){const c=['carp-red','carp-blue','carp-gold'][k],w=(132-k*22)*S*(tall?1.25:1);dr(c,kite.x+Math.sin(kite.ph+k)*4,kite.y+k*42*S*(tall?1.2:1)+Math.sin(kite.ph*1.3+k*.8)*5,w,{ax:.06,rot:Math.sin(kite.ph+k*.9)*.1,sy:1+Math.sin(kite.ph*2+k)*.07,flip:!!kite.go})}
    if(kite&&!kite.go){ctx.strokeStyle='#120d33';ctx.lineWidth=5*S;ctx.beginPath();ctx.moveTo(kite.x-4,kite.y-34*S);ctx.lineTo(kite.x-6*S,base);ctx.stroke();ctx.fillStyle='#FFC65A';ctx.beginPath();ctx.arc(kite.x-4,kite.y-38*S,6*S,0,7);ctx.fill()}
    for(const f of fly){const s=f.sp.x;lamp(flyPic(f),f.x,f.y,f.w,{rot:f.a,sx:1+s,sy:1-s})}}
  function drawTrail(){if(!trail.length&&!charging.size)return;ctx.lineCap='round';ctx.globalCompositeOperation='lighter';for(const t of trail){ctx.globalAlpha=t.l*.5;ctx.strokeStyle=t.c;ctx.lineWidth=13*S*t.l+2;ctx.beginPath();ctx.moveTo(t.px,t.py);ctx.lineTo(t.x,t.y);ctx.stroke()}
    ctx.strokeStyle='#FFFBE0';for(const t of trail){ctx.globalAlpha=t.l;ctx.lineWidth=3.4*S*t.l+1;ctx.beginPath();ctx.moveTo(t.px,t.py);ctx.lineTo(t.x,t.y);ctx.stroke()}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    for(const f of fm.values())if(f.data.tip)dr('spark',f.x,f.y,(90+Math.random()*30)*S,{rot:Math.random()*3})}

  /* soft glow sprites, one per colour, drawn once */
  const sprites=new Map();
  function sprite(c){let s=sprites.get(c);if(s)return s;s=document.createElement('canvas');s.width=s.height=32;const x=s.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);
    gr.addColorStop(0,'#fff');gr.addColorStop(.25,c);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);sprites.set(c,s);return s}
  /* a fuller dot for the pictures in light (its colour must read, not burn out to white), and the soft dark they glow against */
  function dotS(c){const k='.'+c;let s=sprites.get(k);if(s)return s;s=document.createElement('canvas');s.width=s.height=40;const x=s.getContext('2d'),gr=x.createRadialGradient(20,20,0,20,20,20);
    if(c==='dim'){gr.addColorStop(0,'rgba(9,6,44,.95)');gr.addColorStop(.6,'rgba(9,6,44,.7)');gr.addColorStop(1,'rgba(9,6,44,0)')}else{gr.addColorStop(0,'#fff');gr.addColorStop(.16,'#fff');gr.addColorStop(.3,c);gr.addColorStop(.52,c);gr.addColorStop(1,'rgba(0,0,0,0)')}
    x.fillStyle=gr;x.fillRect(0,0,40,40);sprites.set(k,s);return s}
  /* a big soft glow kept at the size it is shown and placed on whole pixels: stretching a tiny picture over half the sky in
     every frame is what made bursts slow. src: the small picture, r: its radius on the page */
  const soft=new Map();let softPx=0;
  function wide(key,src,x,y,r){const d=dims.d,n=Math.max(2,Math.round(r*d)*2),id=key+n;let c=soft.get(id);
    if(n>900){const k=src.width/(r*2),a=Math.max(0,x-r),b=Math.max(0,y-r),e=Math.min(W,x+r),f=Math.min(base+1,y+r);if(e>a&&f>b)ctx.drawImage(src,(a-x+r)*k,(b-y+r)*k,(e-a)*k,(f-b)*k,a,b,e-a,f-b);return}
    if(!c){if(softPx+n*n>7e6){soft.clear();softPx=0}softPx+=n*n;c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(src,0,0,n,n);soft.set(id,c)}
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,Math.round(x*d-n/2),Math.round(y*d-n/2));ctx.setTransform(d,0,0,d,0,0)}
  function shapePts(kind,n){const pts=[];
    const edge=(vs)=>{const per=[];let L=0;for(let i=0;i<vs.length;i++){const a=vs[i],b=vs[(i+1)%vs.length];const l=Math.hypot(b[0]-a[0],b[1]-a[1]);per.push([a,b,l]);L+=l}
      for(let k=0;k<n;k++){let t=k/n*L;for(const [a,b,l] of per){if(t<=l){pts.push([a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]);break}t-=l}}};
    if(kind==='circle')for(let k=0;k<n;k++){const a=k/n*6.283;pts.push([Math.cos(a),Math.sin(a)])}
    if(kind==='heart')for(let k=0;k<n;k++){const t=k/n*6.283;pts.push([16*Math.sin(t)**3/17,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/17])}
    if(kind==='star'){const vs=[];for(let i=0;i<10;i++){const r=i%2?.42:1,a=-Math.PI/2+i*Math.PI/5;vs.push([Math.cos(a)*r,Math.sin(a)*r])}edge(vs)}
    if(kind==='square')edge([[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]]);
    if(kind==='triangle')edge([[0,-.95],[.9,.7],[-.9,.7]]);
    if(kind==='smiley'){const m=Math.floor(n*.6);for(let k=0;k<m;k++){const a=k/m*6.283;pts.push([Math.cos(a),Math.sin(a)])}
      for(let k=0;k<n-m-10;k++){const a=.2*Math.PI+k/(n-m-10)*.6*Math.PI;pts.push([Math.cos(a)*.55,Math.sin(a)*.55])}
      for(let k=0;k<5;k++){pts.push([-.35+Math.cos(k*1.25)*.07,-.3+Math.sin(k*1.25)*.07]);pts.push([.35+Math.cos(k*1.25)*.07,-.3+Math.sin(k*1.25)*.07])}}
    return pts}
  function launch(tx,ty,power=1,col){learn.played('fireworks',mode==='count'?'math.count':mode==='shapes'?'math.shapes':mode==='pattern'?'math.patterns':'talk.vocab');
    ty=Math.min(ty,(H-lake)*.8);if(rockets.length>12)return false;
    const sd=tx<W/2?0:1;if(!col&&mode==='colors'&&pickCs[sd])col=pickCs[sd];const shape=mode==='shapes'&&pickSs[sd]?pickSs[sd]:null;
    rockets.push({x:tx+(Math.random()-.5)*40,y:H*.82,y0:H*.82,tx,ty,t:0,power,col,shape});
    tone(300,.6,'sine',.06,0,1400+power*300);noise(.5,2000,1,.04,0,6000);return true}
  let pixNext=1;   /* every third colour burst or so is a picture in light */
  function explode(r){
    const s=Math.min(W,H)*(H>W?.25:.19+Math.random()*.06)*r.power;
    if(r.path){pathBurst(r.x,r.y,s,r.path,r.cols);boom(1);cheerAll();showAdd(2,COLS.findIndex(c=>c[1]===r.cols[0]));lastBurst=[r.x,r.y];return}
    if(r.own){mixBurst(r.x,r.y,s,r.mix,r.shape);boom(1.3);const q=cv.getBoundingClientRect();floaty(stage,q.left+r.x,q.top+r.y-s-20,r.names.map(n=>pic('pot-'+n,44)).join('')+(r.shape?pic('sh-'+r.shape,50):''));say(r.shape?(r.shape==='smiley'?'A smiley face!':'A '+r.shape+'!'):r.names[0]);cheerAll();showAdd(2,COLS.findIndex(c=>c[0]===r.names[0]),true);lastBurst=[r.x,r.y];return}
    let label='',speakT='',pixd=false;
    let ci=0;
    if(mode==='colors'){const c=r.col||COLS[colorI++%COLS.length];ci=COLS.indexOf(c);if(pixNext--<=0){pixNext=rint(2,4);pixd=true;const k=pick(Object.keys(PIX));pixBurst(r.x,r.y,s*1.3,k,[c[1],pick(COLS)[1],'#FFF6D0'])}else kindBurst(r.x,r.y,s,c[1],r.power);label=c[0];speakT=c[0]}
    if(mode==='pattern'){const c=r.col||pick(COLS);ci=COLS.indexOf(c);kindBurst(r.x,r.y,s,c[1],r.power,'peony');label=c[0];speakT=c[0]}
    if(mode==='shapes'){const sh=r.shape||SHAPES[shapeI++%SHAPES.length],c=pick(COLS);ci=COLS.indexOf(c);{r.x=clamp(r.x,s,W-s);r.y=clamp(r.y,s+34*S,base*.72);open(r.x,r.y,s*.8);ring(r.x,r.y,s,c[1],sh,130)};label=sh;speakT=sh==='smiley'?'A smiley face!':'A '+sh+'!'}
    if(mode==='count'){if(quizOn)return;count=count%10+1;const n=count,cs=COLS.slice();for(const q of sparks)if(q.front){q.form=0;q.fade=.05}r.x=clamp(r.x,s*1.15,W-s*1.15);r.y=clamp(r.y,s*1.1+34*S,Math.max(s*1.1+34*S,base*.72-s*1.1));open(r.x,r.y,s*.9);for(let k=0;k<n;k++){const a=-Math.PI/2+k/n*6.283,d=n===1?0:s*.75;
        const ex=r.x+Math.cos(a)*d,ey=r.y+Math.sin(a)*d;g.later(()=>{ring(ex,ey,s*.32,cs[k%cs.length][1],'circle',36);tone(500+k*60,.12,'triangle',.12)},k*170)}
      ci=(n-1)%COLS.length;label=String(n);speakT=NUMW[n];if(n===10){g.later(()=>{addStar();say('Ten! You counted to ten!');showAdd(3)},n*170+900)}}
    const rc=cv.getBoundingClientRect();floaty(stage,rc.left+r.x,rc.top+r.y-s*(pixd?1.75:1)-20,label.charAt(0).toUpperCase()+label.slice(1));say(speakT);
    noise(.9,900,.4,.45*Math.min(1.4,r.power),0,60,'lowpass');tone(70,.5,'sine',.3,0,40);
    for(let k=0;k<6;k++)g.later(()=>noise(.04,3000+Math.random()*3000,2,.08),600+Math.random()*700);
    glow(r.x,r.y,COLS[ci][1],s);bursts++;if(bursts%3===0){const b=town.find(b=>!b.on&&/pagoda|temple|house/.test(b.n));if(b){b.on=true;b.sp.kick(-.08)}}if(r.power>1.3||Math.random()<.3)cheerAll(40);
    lastBurst=[r.x,r.y];showAdd(r.power>1.4?2:1,ci,r.power>1.4);
  }
  /* burst kinds: peony (a round ball), willow (gold, long and drooping), glitter (crackles), ring, palm (thick arms) */
  function kindBurst(x,y,s,col,power,kind){kind=kind||pick(['peony','peony','willow','glitter','ring','palm']);
    if(kind==='ring'){ring(x,y,s,col,'circle',80);return}
    const n=kind==='palm'?9:Math.round(80*Math.min(1.6,power));
    for(let k=0;k<n;k++){const a=k/n*6.283+Math.random()*.1,v=(kind==='palm'?3.4:2+Math.random()*1.6)*s/90;
      if(kind==='palm'){for(let j=0;j<10;j++)sparks.push({x,y,vx:Math.cos(a)*v*(1-j*.06),vy:Math.sin(a)*v*(1-j*.06),l:1,c:col,r:2.6,trail:1,drag:.975,grav:.03})}
      else sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:col,r:kind==='willow'?2:2.8,trail:1,drag:kind==='willow'?.965:.982,grav:kind==='willow'?.02:.035,fade:kind==='willow'?.0065:.0095,glit:kind==='glitter'})}
    for(let k=0;k<26;k++){const a=Math.random()*6.283,v=Math.random()*2;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.8,c:'#FFF6D0',r:1.6})}
    if(kind==='glitter')for(let k=0;k<8;k++)g.later(()=>noise(.03,5000+Math.random()*3000,3,.06),400+k*90)}
  function ring(x,y,s,col,shape,n){for(const [px,py] of shapePts(shape,n))sparks.push({x,y,tx:x+px*s,ty:y+py*s,vx:0,vy:0,l:1.2,c:col,form:28,r:3.2,...(mode==='shapes'||mode==='count'?{front:1,hold:mode==='count'?60:46}:0)})
    for(let k=0;k<26;k++){const a=Math.random()*6.283,v=Math.random()*2;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.8,c:'#FFF6D0',r:1.6})}}

  /* ---------- 🔁 Patterns: continue the colour pattern ---------- */
  let pat=null,patPick=null;
  function newPattern(){const L=learn.level('math.patterns',3);let cs;do cs=shuffle(COLS.slice());while(cs.slice(0,3).some(c=>c[0]==='red')&&cs.slice(0,3).some(c=>c[0]==='green'));const unit=[[0,1],[0,0,1],[0,1,2],[0,1,1,2]][L].map(i=>cs[i]);
    const shown=[];while(shown.length<unit.length*2+(L>1?1:0))shown.push(unit[shown.length%unit.length]);pat={unit,shown,want:unit[shown.length%unit.length]};pat.opts=shuffle([...new Map([...unit,pick(COLS.filter(c=>!unit.includes(c)))].map(c=>[c[0],c])).values()]);patPick=null;drawPat();   /* the choices are picked once, so they never jump around under a finger */say('What colour comes next?')}
  function drawPat(){const opts=pat.opts;
    patEl.style.setProperty('--n',pat.shown.length+1);patEl.innerHTML=`<div class="fw-row">${pat.shown.map(c=>`<i>${pic('l-'+c[0],46)}</i>`).join('')}<i class="fw-q">${pic(patPick?'l-'+patPick[0]:'l-off',46)}${patPick?'':'<b>?</b>'}</i></div>
      <div class="fw-opts">${opts.map(c=>`<button class="fw-opt${patPick===c?' on':''}" data-c="${c[0]}" aria-label="${c[0]}">${pic('l-'+c[0],50)}</button>`).join('')}</div>`}
  patEl.addEventListener('click',e=>{const b=e.target.closest('.fw-opt');if(!b)return;patPick=COLS.find(c=>c[0]===b.dataset.c);drawPat();tone(700,.1,'triangle');say(b.dataset.c+'.');hint('Now tap the sky!',2500,true)});
  function patLaunch(x,y,power){if(!patPick){hint('Pick the next colour first!',2500,true);shakeEl(patEl);return}
    const ok=patPick===pat.want;learn.tried('fireworks','math.patterns',ok,pat.want[0]);
    if(launch(x,y,power,patPick)){if(ok){pat.shown.push(patPick);patPick=null;pat.want=pat.unit[pat.shown.length%pat.unit.length];chime(pat.shown.length%8);
        if(pat.shown.length>=pat.unit.length*4){showAdd(4);g.later(()=>{const r=patEl.getBoundingClientRect();win(stage,r.left+r.width/2,r.top+30,pic('i-pattern',90),true);say('You made the pattern!');rewards.discover('fireworks.pattern','🔁','A pattern repeats: red, blue, red, blue...')},1200);g.later(newPattern,3200)}else drawPat()}
      else{patPick=null;drawPat();g.later(()=>say('Hmm, look at the pattern again.'),900)}}}

  /* ---------- 🔢 How many? After counting well, sometimes a burst of dots asks the child to count it ---------- */
  let quizOn=false,quizDots=[];   /* the dots stay lit until the answer, so a child can count them again */
  function quiz(){const n=rint(3,Math.min(10,4+learn.level('math.count',6)));quizOn=true;const cx=W*.5,cy=(H-lake)*.38,s=Math.min(W,H)*.22;
    quizDots=[];for(let k=0;k<n;k++){const a=-Math.PI/2+k/n*6.283;g.later(()=>{ring(cx+Math.cos(a)*s,cy+Math.sin(a)*s,s*.25,COLS[k%COLS.length][1],'circle',30);quizDots.push([cx+Math.cos(a)*s,cy+Math.sin(a)*s,COLS[k%COLS.length][1]]);tone(520+k*50,.1,'triangle',.1)},k*250)}
    g.later(()=>{const opts=shuffle([...new Set([n,n+1,Math.max(1,n-1),n+2])].slice(0,3));
      quizEl.innerHTML=`<b>How many?</b>${opts.map(o=>`<button class="fw-ans" data-n="${o}">${o}</button>`).join('')}`;quizEl.hidden=false;say('How many?')},n*250+600);
    quizEl.onclick=e=>{const b=e.target.closest('.fw-ans');if(!b)return;const ok=+b.dataset.n===n;learn.tried('fireworks','math.count',ok,n);
      if(ok){quizEl.hidden=true;quizOn=false;quizDots=[];showAdd(3);const r=b.getBoundingClientRect();win(stage,r.left+r.width/2,r.top,String(n));say(cap(NUMW[n])+'!')}else{shakeEl(b);b.disabled=true;buzz()}}}
  const cap=s=>s[0].toUpperCase()+s.slice(1);

  /* ---------- the child chooses what comes next: big swatches along the top (🎲 = surprise me) ---------- */
  /* two or more children playing: one strip on each half of the lake, and a rocket takes the pick of the half it is
     launched on, so each child chooses their own next firework. One child: one strip for the whole sky. */
  const pickEl=stage.querySelector('.fw-pick'),split=players.active.length>=2,pickEls=[pickEl],pickCs=[null,null],pickSs=[null,null];
  if(split){const r=pickEl.cloneNode(false);pickEl.after(r);pickEls.push(r);pickEl.classList.add('fw-half','fw-l');r.classList.add('fw-half','fw-r')}
  function drawPick(){boxes=null;pickEls.forEach((el,sd)=>{el.hidden=mode!=='colors'&&mode!=='shapes';if(el.hidden)return;const pc=pickCs[sd],ps=pickSs[sd];
    const dice=`<button class="fw-sw fw-dice${(mode==='colors'?!pc:!ps)?' on':''}" data-v="" aria-label="Surprise">${pic('die',52)}</button>`;
    el.innerHTML=dice+(mode==='colors'?COLS.map(c=>`<button class="fw-sw${pc===c?' on':''}" data-v="${c[0]}" aria-label="${c[0]}">${pic('pot-'+c[0],58)}</button>`).join('')
      :SHAPES.map(sh=>`<button class="fw-sw fw-shp${ps===sh?' on':''}" data-v="${sh}" aria-label="${sh}">${pic('sh-'+sh,58)}</button>`).join(''))})}
  /* sd: which half's strip was pressed; with one strip the pick is for the whole sky */
  function choose(v,sd=0){const sides=split?[sd]:[0,1];let on_=false;
    if(mode==='colors'){const c=COLS.find(x=>x[0]===v)||null,nc=pickCs[sd]===c?null:c;for(const s_ of sides)pickCs[s_]=nc;on_=!!nc;if(nc){pour(nc[0]);say(cap(nc[0])+'!');learn.saw('fireworks','talk.vocab',nc[0])}}
    else if(mode==='shapes'){const sh=SHAPES.includes(v)?v:null,ns=pickSs[sd]===sh?null:sh;for(const s_ of sides)pickSs[s_]=ns;on_=!!ns;mixS=ns;if(ns){rk.sp.kick(.3);say(ns==='smiley'?'A smiley face!':'A '+ns+'!');learn.saw('fireworks','math.shapes',ns)}}
    drawPick();const on=pickEls[split?sd:0].querySelector('.fw-sw.on');if(on){on.classList.remove('fw-boing');void on.offsetWidth;on.classList.add('fw-boing')}
    tone(on_?760:520,.1,'triangle',.1);if(on_)tone(1140,.12,'sine',.05,.06)}
  pickEls.forEach((el,sd)=>el.addEventListener('click',e=>{const b=e.target.closest('.fw-sw');if(b)choose(b.dataset.v,sd)}));
  drawPick();

  /* ---------- My sky: a constellation that grows with every big show, kept per child between visits ---------- */
  const SKY='fireworks.sky',GOAL=8,PER=6,PICS=5,DAYCAP=PER;
  /* star pictures, points inside each picture's box (0-1): a dipper, a house, a W, a kite, a crown */
  const PIC=[[[0,.2],[.28,.3],[.5,.26],[.68,.5],[1,.55],[.84,.92]],[[.15,.95],[.15,.5],[.5,.1],[.85,.5],[.85,.95],[.5,.7]],
    [[0,.25],[.22,.8],[.45,.38],[.62,.85],[.85,.28],[1,.6]],[[0,.5],[.32,.18],[.66,.45],[1,.15],[1,.85],[.66,.58]],[[0,.85],[.1,.2],[.35,.6],[.5,.08],[.65,.6],[.92,.2]]];
  const CLOSE=[false,true,false,true,false];
  const today=()=>{const d=new Date();return String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')};
  const skyKeys=()=>{try{const a=players.active;return a.length?a.map(k=>players.learnKey(k)):['wb-learn-v1']}catch(e){return['wb-learn-v1']}};
  function readSky(){const seen=new Map();for(const key of skyKeys()){let l=[];try{l=((learn.dataFor(key)||{}).firsts||{})[SKY]||[]}catch(e){}
      for(const id of l){const m=/^(\d)\.(\d):(\d)\.(\d)@(\d{4})$/.exec(id);if(!m)continue;const k=+m[1],j=+m[2];if(k>=PICS||j>=PER||seen.has(k+'.'+j))continue;seen.set(k+'.'+j,{k,j,c:+m[3]%COLS.length,s:+m[4],day:m[5]})}}
    return[...seen.values()].sort((a,b)=>a.k*PER+a.j-(b.k*PER+b.j))}
  let skyStars=readSky(),showN=0,showBig=false;const showCol=new Array(COLS.length).fill(0);let shoot=null,lastBurst=[0,0];
  const slotXY=(k,j)=>{const sky=H-lake,bw=W*.15,bx=W*(.035+k*.19),by=sky*.36,bh=sky*.2,p=PIC[k][j];return[bx+p[0]*bw,by+p[1]*bh]};
  /* the next star goes in the first slot that is empty in the sky shown (for one child their own sky; together, every
     child's sky merged), so it is free for each child playing and is saved for all of them, even when a child's sky has gaps */
  const nextSlot=()=>{const have=new Set(skyStars.map(s=>s.k*PER+s.j));for(let i=0;i<PICS*PER;i++)if(!have.has(i))return i;return-1};
  const canGrow=()=>nextSlot()>=0&&skyStars.filter(s=>s.day===today()).length<DAYCAP&&!shoot;
  function showAdd(n,ci,big){if(ci!=null&&ci>=0)showCol[ci]++;if(big)showBig=true;
    if(!canGrow())return;showN=Math.min(GOAL,showN+n);if(showN>=GOAL)earnStar()}
  function earnStar(){const next=nextSlot();if(next<0)return;const k=Math.floor(next/PER),j=next%PER;
    const c=showCol.indexOf(Math.max(...showCol)),size=1+(showBig?1:0)+(showCol.filter(x=>x>0).length>=3?1:0);
    const star={k,j,c,s:size,day:today()};showN=0;showBig=false;showCol.fill(0);
    const [tx,ty]=slotXY(k,j);shoot={x:lastBurst[0]||W/2,y:lastBurst[1]||H*.4,sx:lastBurst[0]||W/2,sy:lastBurst[1]||H*.4,t:0,star,tx,ty};
    whoosh(true);learn.firsts(SKY).add(`${k}.${j}:${c}.${size}@${star.day}`)}
  function stepShoot(){if(!shoot)return;const S=shoot;S.t+=1/50;const e=1-(1-Math.min(1,S.t))**2,[tx,ty]=slotXY(S.star.k,S.star.j);
    S.x=lerp(S.sx,tx,e);S.y=lerp(S.sy,ty,e)-Math.sin(Math.min(1,S.t)*Math.PI)*60;
    for(let k=0;k<3;k++)sparks.push({x:S.x,y:S.y,vx:(Math.random()-.5)*.8,vy:(Math.random()-.5)*.8,l:.7,c:k?'#FFF6D0':COLS[S.star.c][1],r:2,fade:.02});
    if(S.t>=1){shoot=null;landStar(S.star,tx,ty)}}
  function landStar(st,x,y){skyStars.push(st);skyStars.sort((a,b)=>a.k*PER+a.j-(b.k*PER+b.j));ring(x,y,22,COLS[st.c][1],'star',40);chime(4);tone(1568,.3,'sine',.06,.1);
    learn.saw('fireworks','create.make','sky star');
    if(st.j===PER-1){glowK=st.k;glowT=0;g.later(()=>{fanfare();say('You made a star picture!');const r=cv.getBoundingClientRect();floaty(stage,r.left+x,r.top+y+30,pic('s-star',70));addStar();
        rewards.discover('fireworks.sky'+st.k,'✨','Your stars made a picture in the sky!')},400)}
    else g.later(()=>say('A new star for your sky!'),250)}
  let glowK=-1,glowT=0;
  function drawSky(){if(!skyStars.length&&!canGrow())return;const tw=frame*.05;
    for(let k=0;k<PICS;k++){const arr=skyStars.filter(s=>s.k===k);if(!arr.length)continue;const full=arr.length>=PER,hot=k===glowK&&glowT<1;if(hot)glowT+=1/90;
      ctx.save();ctx.lineWidth=full?2.2:1.4;ctx.strokeStyle=hot?`rgba(255,236,150,${.5+.5*Math.sin(glowT*20)})`:full?'rgba(255,236,170,.5)':'rgba(255,255,255,.25)';if(!full)ctx.setLineDash([4,6]);
      ctx.beginPath();arr.forEach((s,i)=>{const p=slotXY(k,s.j);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});if(full&&CLOSE[k]){const p=slotXY(k,arr[0].j);ctx.lineTo(p[0],p[1])}ctx.stroke();ctx.restore()}
    ctx.globalCompositeOperation='lighter';
    for(const st of skyStars){const [x,y]=slotXY(st.k,st.j),c=COLS[st.c][1],R=(5+st.s*3)*(1+.12*Math.sin(tw+st.k*3+st.j));
      ctx.globalAlpha=.9;ctx.drawImage(sprite(c),x-R*1.6,y-R*1.6,R*3.2,R*3.2);ctx.strokeStyle='#FFF6D0';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-R,y);ctx.lineTo(x+R,y);ctx.moveTo(x,y-R);ctx.lineTo(x,y+R);ctx.stroke()}
    /* the next star waits as a dashed ring that gets brighter with every burst of the show */
    if(canGrow()){const n=nextSlot(),[x,y]=slotXY(Math.floor(n/PER),n%PER),p=showN/GOAL;
      ctx.globalAlpha=.25+.55*p;ctx.strokeStyle='#FFF6D0';ctx.lineWidth=2;ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(x,y,9+3*Math.sin(tw*1.5),0,6.283);ctx.stroke();ctx.setLineDash([]);
      if(p>0){ctx.globalAlpha=p;const R=4+8*p;ctx.drawImage(sprite('#FFF6D0'),x-R*1.5,y-R*1.5,R*3,R*3)}}
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}

  /* fingers: hold to charge (bigger burst), drag for sparkles, several fingers at once for a double burst or a finale */
  const fm=fingers(cv,{down(f){const h=quizOn?null:hitAt(f.x,f.y);if(h){f.data.h=h;touch(h,f.x,f.y,f);return}charging.set(f.id,f);if(fm&&fm.size>=5){finale()}},move(f){if(f.data.h){drag(f);return}sparkler(f)},
    up(f){charging.delete(f.id);if(f.data.h){letGo(f);if(f.data.path)sendDrawing(f.data.path);return}const moved=Math.hypot(f.x-f.sx,f.y-f.sy);if(moved>60||(f.data.path||'').length>14){if(!sendDrawing(f.data.path))hint('Sparkly!',1200);return}
      const held=(performance.now()-f.t0)/1000,power=Math.min(1.7,1+Math.max(0,held-.25)*.8);
      if(mode==='pattern'){patLaunch(f.x,f.y,power);return}if(quizOn)return;launch(f.x,f.y,power);if(power>1.4)learn.played('fireworks','motor.timing','hold')}});
  cv.addEventListener('pointerdown',e=>{const f=fm.get(e.pointerId);if(f)f.t0=performance.now()});
  function finale(){hint('Finale!',1500,true);for(let k=0;k<6;k++)g.later(()=>launch(W*(.1+k*.16),(H-lake)*(.15+Math.random()*.25),1.2),k*160);sparkle()}
  stage.querySelector('.drow').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;mode=b.dataset.m;count=0;quizOn=false;quizEl.hidden=true;
    stage.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));patEl.hidden=mode!=='pattern';if(mode==='pattern')newPattern();drawPick();
    say({colors:'Colors!',shapes:'Shapes!',count:'Let us count!',pattern:'Patterns!'}[mode]);tone(600,.08,'triangle')});
  /* after a full count to ten, a "How many?" now and then for children who count well */
  let tens=0;
  function backdrop(){bgc=document.createElement('canvas');bgc.width=cv.width;bgc.height=cv.height;const x=bgc.getContext('2d'),d=dims.d,i=imgs.sky;x.fillStyle='#1A1258';x.fillRect(0,0,bgc.width,bgc.height);if(i.naturalWidth){const k=Math.max(cv.width/1600,(base+8)*d/900);x.drawImage(i,(cv.width-1600*k)/2,(base+4)*d-900*k,1600*k,900*k);if(HOUR){x.fillStyle=HOUR;x.fillRect(0,0,bgc.width,base*d)}}else bgc.empty=1}
  /* the bright heads. Pictures in light, drawings and the child's own rocket (front) burn in front of the town and also in the water */
  function heads(front){const k=H>W?1.1:1;for(const p of sparks){if(!!p.front!==front||(p.glit&&Math.random()<.4))continue;const a=Math.min(1,Math.max(0,p.l)),z=p.r*(a*.5+.6)*(front?2.5*Math.max(.8,S):4)*k;ctx.globalAlpha=a;ctx.drawImage((front?dotS:sprite)(p.c),p.x-z,p.y-z,z*2,z*2);
      if(front){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*(.16+.1*Math.sin(frame*.3+p.x));wide('.'+p.c,dotS(p.c),p.x,p.y,Math.round(z*3));ctx.globalCompositeOperation='source-over'}
      if(front&&p.y<base){const y=base+(base-p.y)/1.5;if(y<pierY){ctx.globalAlpha=a*.3;ctx.drawImage(sprite(p.c),p.x-z+Math.sin(frame*.1+y*.12)*4,y-z*.4,z*2,z*.8)}}}ctx.globalAlpha=1}
  /* the box on the light canvas that holds any light (whole pixels), and when light was last added */
  let lit=null,skipped=false,lastT=null;
  function light(x,y,z){const w=lc.width,h=lc.height,a=clamp(Math.floor(x-z-1),0,w),b=clamp(Math.floor(y-z-1),0,h),c=clamp(Math.ceil(x+z+1),0,w),d=clamp(Math.ceil(y+z+1),0,h);if(c<=a||d<=b)return;
    if(!lit)lit={x:a,y:b,r:c,b:d,t:frame};else{if(a<lit.x)lit.x=a;if(b<lit.y)lit.y=b;if(c>lit.r)lit.r=c;if(d>lit.b)lit.b=d;lit.t=frame}}
  function draw(){
    if(!bgc||(bgc.empty&&imgs.sky.naturalWidth))backdrop();
    /* sparks and their trails live on their own picture that slowly fades, laid over the sky as light */
    lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='destination-out';lx.globalAlpha=1;if(lit){if(frame-lit.t>45){lx.globalCompositeOperation='source-over';lx.clearRect(0,0,W,H);lit=null}else{lx.fillStyle=skipped?'rgba(0,0,0,.36)':'rgba(0,0,0,.2)';lx.fillRect(lit.x,lit.y,lit.r-lit.x,lit.b-lit.y)}}lx.globalCompositeOperation='lighter';
    for(const r of rockets){const z=10*r.power*(H>W?1.2:1);light(r.x,r.y,z);lx.drawImage(sprite(r.col?r.col[1]:'#FFE7A8'),r.x-z,r.y-z,z*2,z*2)}
    lx.lineCap='round';for(const p of sparks){const a=Math.min(1,Math.max(0,p.l));if(p.glit&&Math.random()<.4)continue;
      if(p.front)continue;
      if(p.px!=null){light(p.px,p.py,4);light(p.x,p.y,4);lx.globalAlpha=a*(p.trail?.8:.3);lx.strokeStyle=p.c;lx.lineWidth=p.r;lx.beginPath();lx.moveTo(p.px,p.py);lx.lineTo(p.x,p.y);lx.stroke()}}
    lx.globalAlpha=1;
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';{const h=tall?cv.height:Math.min(cv.height,Math.ceil((base+2)*dims.d));ctx.drawImage(bgc,0,0,cv.width,h,0,0,cv.width,h)}ctx.setTransform(dims.d,0,0,dims.d,0,0);
    for(const s of stars){ctx.fillStyle=`rgba(255,246,216,${.3+.6*Math.abs(Math.sin(frame*.02+s[2]))})`;ctx.fillRect(s[0],s[1],2,2)}
    const m=moonXY();dr(moon.wink?'moon-wink':'moon',m[0],m[1],m[2],{rot:Math.sin(frame*.01)*.02+(moon.wink?Math.sin(moon.wink*.3)*.08:0)});
    drawSky();
    ctx.globalCompositeOperation='lighter';for(const f of fl){if(f.l<.05)continue;ctx.globalAlpha=f.l*.3;wide(f.c,sprite(f.c),f.x,f.y,f.s)}ctx.globalAlpha=1;
    if(lit)ctx.drawImage(lc,lit.x,lit.y,lit.r-lit.x,lit.b-lit.y,lit.x,lit.y,lit.r-lit.x,lit.b-lit.y);heads(false);ctx.globalCompositeOperation='source-over';
    drawTown();drawWater();drawBoat();drawPier();drawLamps();bits.draw(ctx);for(const d of dims_){ctx.globalAlpha=Math.min(1,d.l*2.2)*.62;wide('dim',dotS('dim'),d.x,d.y,d.s)}ctx.globalAlpha=1;heads(true);if(quizOn)for(const [x,y,c] of quizDots){const R=Math.min(W,H)*.055;ctx.drawImage(dotS(c),x-R,y-R,R*2,R*2)}drawTrail();
    /* the charging ring under each held finger */
    for(const f of charging.values()){if(!f.t0)continue;const h=Math.min(1,(performance.now()-f.t0)/1200);ctx.globalAlpha=.9;ctx.strokeStyle='#FFE7A8';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.arc(f.x,f.y,18+h*38,-Math.PI/2,-Math.PI/2+h*6.283);ctx.stroke();dr('spark',f.x,f.y,(30+h*90)*S,{rot:frame*.1})}
    ctx.globalAlpha=1}
  function resize(){const nd=fitCanvas(cv);if(Math.abs(nd.w-W)<2&&Math.abs(nd.h-H)<2&&nd.d===dims.d)return;dims=nd;setup();place()}
  const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  place();firstLanterns();
  hint('Tap the sky to launch a firework!',4000);
  g.later(()=>{if(!rockets.length&&!sparks.length)launch(W*.5,H*.35)},900);
  g.hint=()=>{const r=cv.getBoundingClientRect();return{x:r.left+r.width*.5,y:r.top+r.height*.3}};
  g.key(e=>{if(e.key===' '||e.key==='Enter'){if(mode==='pattern')patLaunch(W*(.15+Math.random()*.7),H*(.15+Math.random()*.4),1);else launch(W*(.15+Math.random()*.7),H*(.15+Math.random()*.4));return true}
    const m={c:'colors',s:'shapes',n:'count',p:'pattern'}[e.key.toLowerCase()];if(m){stage.querySelector(`[data-m="${m}"]`).click();return true}return false});
  GAMES.fireworks._debug={get rockets(){return rockets},get sparks(){return sparks},get count(){return count},get mode(){return mode},get pat(){return pat},quiz,
    get fly(){return fly},get lamps(){return lamps},get crowd(){return crowd},boat,get mix(){return mixC},goldRain,addFly,
    get sky(){return skyStars.slice()},get show(){return showN},showAdd,get pick(){return{colour:pickCs[0]&&pickCs[0][0],shape:pickSs[0]}},get picks(){return[0,1].map(i=>({colour:pickCs[i]&&pickCs[i][0],shape:pickSs[i]}))},split,choose:(v,sd)=>choose(v,sd)};
  /* a slow tablet runs two steps for one picture: draw once, let the smoke (bits) drift on for the other step */
  const NOWHERE={globalAlpha:1};for(const k of['save','restore','translate','rotate','scale','drawImage','beginPath','arc','fill'])NOWHERE[k]=()=>{};
  /* a quiet harbour (no light in the sky, no finger down) only sways: redrawn every second step, which nobody can see */
  let half=false;const quiet=()=>!sparks.length&&!rockets.length&&!fm.size&&!trail.length&&!fl.length&&!jumps.length&&!lit&&!rk.fly&&beat<.02&&!(kite&&kite.go)&&fly.every(f=>Math.abs(f.vx)+Math.abs(f.vy)<1.5);
  g.loop((dt,t)=>{frame++;
    for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.t+=.028;const e=1-(1-r.t)**2;const sx=r.x,sy=r.y;r.y=lerp(r.y0||H*.82,r.ty,e);r.x=lerp(r.x,r.tx,.06);
      sparks.push({x:sx,y:sy,vx:(Math.random()-.5),vy:1+Math.random(),l:.5,c:'#FFB45C',r:1.6});if(r.t>=1){rockets.splice(i,1);explode(r);
        if(mode==='count'&&count===10){tens++;if(tens>=1&&learn.level('math.count',6)>=1&&Math.random()<.6)g.later(()=>{if(mode==='count'&&!quizOn){count=0;quiz()}},3200)}}}
    for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];if(!skipped||p.px==null){p.px=p.x;p.py=p.y}
      if(p.form>0){p.form--;p.x+=(p.tx-p.x)*.14;p.y+=(p.ty-p.y)*.14;if(p.form===0&&p.hold)p.form=-p.hold;else if(p.form===0){p.vx=(p.tx-p.x)*.1+(Math.random()-.5)*.4;p.vy=(Math.random()-.5)*.4}}
      else if(p.form<0){p.form++;p.x=p.tx+Math.sin(frame*.2+p.ty)*.6;p.y+=(p.ty-p.y)*.2;if(p.form===0){p.vx=(Math.random()-.5)*.5;p.vy=0}}
      else{p.vy+=p.grav??.035;const dr=p.drag??.985;p.vx*=dr;p.vy*=dr;p.x+=p.vx;p.y+=p.vy;p.l-=p.fade??.012}
      if(p.l<=0)sparks.splice(i,1)}
    if(sparks.length>4000)sparks.splice(0,sparks.length-4000);
    stepShoot();stepWorld();
    if((t==null||t!==lastT)&&!(half=!half&&quiet())){lastT=t;draw();skipped=false}else{skipped=true;bits.draw(NOWHERE)}});
}});
