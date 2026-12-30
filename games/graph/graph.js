/* ============================================================
   GRAPH RIDER — shape a function so its track hits every star
   ============================================================ */
defineGame('graph',{
init(stage,g){
  const C={m:'#E8384F',b:'#2F6FE0',a:'#E8384F',h:'#1FA463',k:'#2F6FE0',A:'#E8384F',B:'#9A5BFF',D:'#2F6FE0',r:'#E8384F'};
  const FAM={
    line:{n:'Line',p:{m:[-4,4,.25,1],b:[-6,6,.5,0]},f:(q,x)=>q.m*x+q.b,d:(q,x)=>q.m,
      eq:q=>`${V('y','#1D1842')} = ${coef(q.m,'m')}${V('x','#1D1842')}${term(q.b,'b')}`,gen:(n,lit)=>({m:n<(lit?3:1)?0:n<(lit?6:3)?pick(lit?[1,-1]:[1,-1,.5,-.5]):pick(lit?[-1,-.5,.5,1,2]:[-2,-1.5,-1,-.5,.5,1,1.5,2,3]),b:pick([-4,-3,-2,-1,1,2,3,4])})},
    para:{n:'Parabola',p:{a:[-2,2,.25,1],h:[-6,6,.5,0],k:[-6,6,.5,0]},f:(q,x)=>q.a*(x-q.h)**2+q.k,d:(q,x)=>2*q.a*(x-q.h),
      eq:q=>`${V('y','#1D1842')} = ${coef(q.a,'a')}(${V('x','#1D1842')}${term(-q.h,'h')})²${term(q.k,'k')}`,gen:(n,lit)=>({a:pick(lit||n<2?[-1,-.5,.5,1]:[-1,-.5,-.25,.25,.5,1]),h:pick([-4,-3,-2,-1,0,1,2,3,4]),k:pick([-4,-3,-2,2,3,4])})},
    wave:{n:'Wave',p:{A:[0,6,.5,2],B:[.25,3,.25,1],D:[-5,5,.5,0]},f:(q,x)=>q.A*Math.sin(q.B*x)+q.D,d:(q,x)=>q.A*q.B*Math.cos(q.B*x),
      eq:q=>`${V('y','#1D1842')} = ${num(q.A,'A')}·sin(${num(q.B,'B')}${V('x','#1D1842')})${term(q.D,'D')}`,gen:()=>({A:pick([1,2,3,4]),B:pick([.5,.75,1,1.5]),D:pick([-2,-1,0,1,2])})},
    vee:{n:'V shape',p:{a:[-3,3,.25,1],h:[-6,6,.5,0],k:[-6,6,.5,0]},f:(q,x)=>q.a*Math.abs(x-q.h)+q.k,d:(q,x)=>q.a*Math.sign(x-q.h),
      eq:q=>`${V('y','#1D1842')} = ${coef(q.a,'a')}|${V('x','#1D1842')}${term(-q.h,'h')}|${term(q.k,'k')}`,gen:(n,lit)=>({a:pick(lit||n<2?[-1,1]:[-2,-1,-.5,.5,1,2]),h:pick([-3,-2,-1,1,2,3]),k:pick([-3,-2,-1,1,2,3])})},
    grow:{n:'Growth',p:{a:[.25,3,.25,1],r:[.5,2,.1,1.5],k:[-6,6,.5,0]},f:(q,x)=>q.a*q.r**x+q.k,d:(q,x)=>q.a*q.r**x*Math.log(q.r),
      eq:q=>`${V('y','#1D1842')} = ${num(q.a,'a')}·${num(q.r,'r')}<sup>${V('x','#1D1842')}</sup>${term(q.k,'k')}`,gen:()=>({a:pick([.5,1,2]),r:pick([.5,.7,1.3,1.5,2]),k:pick([-4,-3,-2,0])})}};
  function num(v,p){return `<span class="num" style="color:${C[p]}">${fmt(v,2)}</span>`}
  function coef(v,p){if(v===1)return '';if(v===-1)return '<span class="num" style="color:'+C[p]+'">−</span>';return num(v,p)}
  function term(v,p){if(v===0)return '';return ` ${v<0?'−':'+'} <span class="num" style="color:${C[p]}">${fmt(Math.abs(v),2)}</span>`}
  /* the age to plan for (players.youngest(): a guest is 4 unless the grown-ups chose big kids, then 7).
     little (under 7): no steepness or area cards, no star coordinates, more flat and gentle tracks first.
     young: waves and growth wait (named players under 9, or guests who are not set to big kids); the area card waits too. */
  const named=players.active.length>0,age=players.youngest(),little=age<7,graphYoung=named?age<9:age<7;
  let fam='line',q={},target={},stars=[],lvl=1,ride=null,area=0,celebr=0,rid=0,rode=false;const wins={};
  const IC=(n,px)=>art.html('graph',n,px,'gr-ic');let lastBend=-99;
  const ui=labShell(stage,{label:'Graph',top:`${chips('fam',Object.entries(FAM).map(([k,f])=>[k,IC('i-'+k,30)+f.n]),fam)}<span class="sep"></span><span class="lvl" id="lv">Level 1</span>
      <button class="pbtn go small" id="ride">${IC('i-ride',26)}Ride</button><button class="pbtn small" id="new">${IC('i-new',32)}New track</button>`,
    panel:`<div class="fx big hot"><span class="tag">Your track</span><div class="row" id="eq"></div><p class="note">The rule draws the yellow track. Drag the track or the pink dot to change it.</p></div>
      <div class="fx"><span class="tag">Stars on the track</span><div class="row" id="hits"></div><p class="note">Every star has to sit on the yellow track. Then press Ride!</p></div>
      <div class="fx" id="gr-slopecard"${little?' hidden':''}><span class="tag">Steepness right here</span><div class="row" id="slope"><span class="num">—</span></div><p class="note">Steepness tells how fast the track goes up or down.</p></div>
      <div class="fx" id="gr-areacard"${graphYoung?' hidden':''}><span class="tag">Area under the ride</span><div class="row" id="area"><span class="num">—</span></div><p class="note">Area is the space between the track and the x-axis. Below the x-axis, it counts as minus.</p></div>
      `});
  const {cv,panel}=ui,real=cv.getContext('2d');let ctx=real,dims=fitCanvas(cv),P;
  /* a slow tablet runs the loop twice for one picture: the second time everything moves on, but nothing is painted (BLANK) */
  const BLANK=new Proxy({globalAlpha:1},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:1}):()=>{},set:(t,k,v)=>(t[k]=v,true)});
  /* a kept picture goes on pixel for pixel, never stretched by a hair (stretching a full screen is the dear part of a frame) */
  const blit=c=>{ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,0,0);ctx.setTransform(dims.d,0,0,dims.d,0,0)};
  function setFam(k){fam=k;const F=FAM[k];q={};for(const [n,[,, ,v]] of Object.entries(F.p))q[n]=v;
    newLevel();ui.hint(fam==='line'&&target.m===0?FLAT:TIPG[k],3500,true)}
  const FLAT='The stars are all at the same height. Make the track flat, then slide it up or down!';
  function newLevel(){const F=FAM[fam];let tries=0;
    do{target=F.gen(wins[fam]||0,little);const xs=shuffle([-8,-6,-4,-3,-2,0,2,3,4,6,8]).slice(0,fam==='line'?3:4).sort((a,b)=>a-b);stars=xs.map(x=>({x,y:F.f(target,x),got:false})).filter(s=>Math.abs(s.y)<6.6)}
    while(stars.length<(fam==='line'?2:3)&&++tries<200);
    ride=null;area=0;rid++;stage.querySelector('#lv').textContent=`Level ${lvl}`;sync();return target}
  function sync(){const F=FAM[fam];lastBend=frameNow();
    panel.querySelector('#eq').innerHTML=F.eq(q);
    const hit=stars.filter(s=>Math.abs(F.f(q,s.x)-s.y)<.26).length;panel.querySelector('#hits').innerHTML=`<span class="num">${hit} / ${stars.length}</span>${hit===stars.length?' '+IC('i-ok',30)+'<span class="sr">✅</span>':''}`;
    const ready=hit===stars.length&&stars.length>0;stage.querySelector('#ride').classList.toggle('gr-ready',ready&&!ride);if(ready&&!wasReady&&!ride)chime(6);wasReady=ready}
  let wasReady=false;function frameNow(){try{return frame}catch(e){return -99}}
  bindChips(ui.top,'fam',k=>setFam(k));
  if(graphYoung)ui.top.querySelectorAll('[data-fam="wave"],[data-fam="grow"]').forEach(b=>b.hidden=true);
  /* fun: a ride because someone tapped the train. It still collects stars and can win, but nothing is said about misses */
  const go=fun=>{idle=0;parkX=null;ride={x:-10.5,trail:[],fell:false,v:.09,spin:0,sq:1,pop:0,fun:!!fun,hit:new Set()};if(!rode){rode=true;learn.say('Here we go!')}area=0;stars.forEach(s=>{s.got=false;s.miss=null});stage.querySelector('#ride').classList.remove('gr-ready');noise(.6,800,.6,.08,0,2500);sfxSlide&&sfxSlide()};
  stage.querySelector('#ride').addEventListener('click',()=>go(false));
  stage.querySelector('#new').addEventListener('click',()=>{newLevel();tone(500,.1,'triangle')});
  // drag the track around
  /* one finger slides the track; two fingers twist (slope) or pinch (steepness) */
  const MAIN={line:'m',para:'a',wave:'A',vee:'a',grow:'a'};
  const snapP=(k,v)=>{const F=FAM[fam],st=F.p[k][2];return clamp(Math.round(v/st)*st,F.p[k][0],F.p[k][1])};
  let gAcc=0,gAng=0;
  /* The pink handle on the track changes its shape with one finger: drag it up or down (and sideways for waves). Dragging anywhere else slides the whole track. */
  const TIPG={line:'Drag the track to slide it. Drag the pink dot to tilt it.',para:'Drag the track to move it. Drag the pink dot to make it wider or narrower.',vee:'Drag the track to move it. Drag the pink dot to make it steeper.',wave:'Drag the pink dot: up and down makes taller waves, sideways makes them wider.',grow:'Two pink dots: the one on the y-axis sets the start (a), the other one sets how fast it grows (r).'};
  function handle(){const F=FAM[fam];let x=fam==='line'?3:fam==='wave'?Math.PI/(2*q.B):fam==='grow'?2:q.h+2;x=clamp(x,-9.5,9.5);return{x,y:F.f(q,x),role:'main'}}
  /* Growth needs two dots: a (where it starts, at x = 0) and r (how fast it grows). Before, a could only be set by
     pinching or the keyboard, so many Growth tracks were impossible on a touchscreen. */
  function handles(){const h=[handle()];if(fam==='grow')h.push({x:0,y:FAM.grow.f(q,0),role:'a'});return h}
  function fromHandle(wx,wy,role){if(role==='a'){q.a=snapP('a',wy-q.k);return}const F=FAM[fam],nz=(k,v,st)=>{const r=snapP(k,v);return r===0?(v<0?-st:st):r};
    if(fam==='line')q.m=snapP('m',(wy-q.b)/3);
    else if(fam==='para')q.a=nz('a',(wy-q.k)/4,.25);
    else if(fam==='vee')q.a=nz('a',(wy-q.k)/2,.25);
    else if(fam==='wave'){q.A=snapP('A',wy-q.D);q.B=snapP('B',Math.PI/(2*Math.max(.5,wx)))}
    else if(fam==='grow'){const v=(wy-q.k)/q.a;q.r=snapP('r',Math.sqrt(Math.max(.25,v)))}}
  const fm=fingers(cv,{down(f){idle=0;const onKnob=P&&handles().some(h=>Math.hypot(f.x-P.X(h.x),f.y-P.Y(h.y))<34);if(P&&!onKnob&&grab(f))return;learn.played('graph','math.graphs');f.data.q={...q};f.data.x=f.x;f.data.y=f.y;gAcc=0;const h=P&&handles().find(h=>Math.hypot(f.x-P.X(h.x),f.y-P.Y(h.y))<34);f.data.h=h?h.role:null;if(f.data.h)tone(700,.05,'sine',.08)},
    move(f){if(!P||f.data.toy)return;const tm=new Map([...fm].filter(([,o])=>!o.data.toy)),tf=twoFinger(tm);if(tf){const F=FAM[fam],k=MAIN[fam];if(tf.start){gAng=Math.atan(q.m||0);return}
        if(fam==='line'){/* twist: turn the line, slope = tan(angle) */gAng=clamp(gAng-tf.rot,-1.33,1.33);const nm=snapP('m',Math.tan(gAng));if(nm===q.m)return;q.m=nm}
        else{gAcc+=Math.log(tf.scale);if(Math.abs(gAcc)>.12){const st=F.p[k][2],dir=Math.sign(gAcc)*(k==='a'&&q.a<0?-1:1);q[k]=snapP(k,q[k]+dir*st);if(q[k]===0)q[k]=dir*st;gAcc=0}}
        ride=null;sync();tone(300+Math.abs(q[k]||0)*60,.03,'sine',.04);return}
      if(tm.size>1||!f.data.q)return;if(f.data.h){const before=JSON.stringify(q);fromHandle((f.x-P.X(0))/P.s,-(f.y-P.Y(0))/P.s,f.data.h);if(JSON.stringify(q)!==before){ride=null;sync();tone(400+(q[MAIN[fam]]||0)*50,.03,'sine',.05)}return}
      const F=FAM[fam],dx=(f.x-f.data.x)/P.s,dy=-(f.y-f.data.y)/P.s,o=f.data.q;
      if('h' in q)q.h=snapP('h',o.h+dx);if('k' in q)q.k=snapP('k',o.k+dy);if('b' in q)q.b=snapP('b',o.b+dy);if('D' in q)q.D=snapP('D',o.D+dy);ride=null;sync()},
    up(f){if(f.data.toy){dropToy(f.data.toy);return}if(P&&!f.data.h&&!f.cancelled&&Math.hypot(f.x-f.sx,f.y-f.sy)<9)poke(f.x,f.y);for(const o of fm.values()){if(o.data.toy)continue;o.data.q={...q};o.data.x=o.x;o.data.y=o.y}},
    wheel(w){const k=MAIN[fam],st=FAM[fam].p[k][2];q[k]=snapP(k,q[k]-w.dy*st);if(q[k]===0)q[k]=-Math.sign(w.dy)*st;ride=null;sync()}});
  /* ---------- the candy valley (art-src/graph). Maths stays in FAM: everything here only shows it ---------- */
  const pic=(n,x,y,w,o)=>art.draw(ctx,'graph',n,x,y,w,o),calm=calmMotion(),fx=art.puffs(200),TAU=Math.PI*2,bgImg=new Image(),bgC=document.createElement('canvas'),gridC=document.createElement('canvas');
  bgImg.addEventListener('load',()=>bake());bgImg.src='games/graph/art/bg-candy.webp';
  let frame=0,su=1,u=1,gy=0,tall=false,qv=null,qfam='',track=[],trackSig='',wob=0,joy=0,fing=null,idle=0,parkX=null,choc=0,trainAt=[],sup=new Map(),tray={x:0,y:0,w:0,h:0,s:[]},bakeSig='';
  const TOYS=['ty-jelly','ty-donut','ty-marsh','ty-choc','ty-pop'],TW={'ty-jelly':64,'ty-donut':92,'ty-marsh':68,'ty-choc':72,'ty-pop':56},TK={'ty-jelly':.92,'ty-donut':1,'ty-marsh':.96,'ty-choc':1,'ty-pop':.76},toys=[],bears=shuffle(['r','g','o','b']),cars=['car-a',...shuffle(['car-b','car-c'])];
  const spr=()=>art.spring(.17,.84),lol=shuffle(['lo-a','lo-b','lo-c']),gum=shuffle(['gd-a','gd-b','gd-c','gd-d']),flipLand=Math.random()<.5;
  /* who lives here: k kind, x place (0..1), z size, base on the ground line. Another arrangement on tall screens */
  const LAND=[['ice',.74,190],['cane',.135,84],['lo',.3,62,0],['lo',.62,54,1],['lo',.885,70,2],['gd',.225,66,0],['gd',.42,56,1],['gd',.565,64,2],['gi',.062,132],['cu',.86,122]],TALLS=[['ice',.52,170],['lo',.33,62,0],['lo',.71,58,1],['cane',.04,70],['gd',.36,58,0],['gd',.68,62,2],['gi',.15,132],['cu',.86,120]];
  let items=[];const clouds=[0,1,2].map(i=>({x:[.13,.5,.84][i]+Math.random()*.06,y:[.3,.13,.24][i],w:[128,92,112][i],sq:spr(),joy:0,v:.00006+Math.random()*.00007})),sun={sq:spr(),joy:0,a:0},duck={x:.3,sq:spr()},fish={t:200,x:.5};
  const D=x=>FAM[fam].f(qv||q,x),puff=(x,y,name,n=1,o={})=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=n>1?1+Math.random()*3:0;fx.add({key:'graph',name:name==='sp'?'sp-'+rint(0,4):name,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(n>1?1.6:.8),g:n>1?.13:-.004,life:52,size:14,rot:a,vr:n>1?(Math.random()-.5)*.3:0,...o})}};
  function place(){const W=dims.w,H=dims.h;tall=H>W*.95;su=tall?clamp(W/480,.72,1.5):clamp(Math.min(W/1250,H/500),.5,1.3);u=clamp(P.s/36,.62,1.25);const ts=clamp(H/7.6,38,70);
    if(tall){const w=Math.min(W-16,ts*7);tray={x:W/2-w/2,y:H-ts*1.22-6,w,h:ts*1.22,h1:true};tray.s=TOYS.map((n,i)=>({n,x:tray.x+w*(i+.5)/5,y:tray.y+tray.h*.6,k:ts*.92}));gy=tray.y-ts*.2}
    else{const w=ts*1.08;tray={x:W-w-7,y:H/2-ts*2.75,w,h:ts*5.5};tray.s=TOYS.map((n,i)=>({n,x:tray.x+w/2,y:tray.y+ts*(.82+i*1.02),k:ts*1.02}));gy=H-clamp(H*.11,26,62)}
    items=(tall?TALLS:LAND).map(([k,x,z,i],j)=>Object.assign(items[j]&&items[j].k===k?items[j]:{sq:spr(),joy:0,a:Math.random()*6,v:.004,hat:null},{k,x:(!tall&&flipLand&&k!=='gi'&&k!=='cu'&&k!=='ice'&&x>.2?.86-x*.85:x)*W,z:z*su,i,y:gy+(k==='ice'?10:k==='gi'||k==='cu'?14:6)*su}));bake()}
  function bake(){const W=dims.w,H=dims.h,d=dims.d;if(!P||W<10)return;for(const c of [bgC,gridC]){c.width=Math.max(1,Math.round(W*d));c.height=Math.max(1,Math.round(H*d));c.getContext('2d').setTransform(d,0,0,d,0,0)}
    let c=bgC.getContext('2d');c.fillStyle='#c4ecff';c.fillRect(0,0,W,H);if(bgImg.naturalWidth){const iw=bgImg.naturalWidth,ih=bgImg.naturalHeight,gh=gy+30*su,s=Math.max(W/iw,gh/ih);c.drawImage(bgImg,(W-iw*s)/2,gh-ih*s,iw*s,ih*s)}
    /* the ruler of the valley: icing dots, two candy-cane axes, numbers on little sweets */
    c=gridC.getContext('2d');const x0=Math.floor(P.IX(0)),x1=Math.ceil(P.IX(W)),y0=Math.max(Math.floor(P.IY(H)),Math.floor(P.IY(gy))),y1=Math.ceil(P.IY(0));c.strokeStyle='rgba(255,255,255,.42)';c.lineWidth=1.5;c.beginPath();for(let x=x0;x<=x1;x++){c.moveTo(P.X(x),0);c.lineTo(P.X(x),gy)}for(let y=y0;y<=y1;y++){c.moveTo(0,P.Y(y));c.lineTo(W,P.Y(y))}c.stroke();
    c.fillStyle='rgba(255,255,255,.95)';for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){c.beginPath();c.arc(P.X(x),P.Y(y),P.s>24?2.4:1.6,0,7);c.fill()}
    c.lineCap='butt';for(const[a,b,e,f]of[[0,P.Y(0),W,P.Y(0)],[P.X(0),0,P.X(0),gy+8]]){const ln=(col,w,ds)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(ds||[]);c.beginPath();c.moveTo(a,b);c.lineTo(e,f);c.stroke()};const k=clamp(P.s/36,.7,1);ln('rgba(122,16,80,.35)',12*k);ln('#ffffff',9*k);ln('#ff4f98',9*k,[9,13]);ln('rgba(255,255,255,.7)',2.5*k);c.setLineDash([])}
    const st=P.s<22?5:P.s<40?2:1,fs=clamp(P.s*.42,12,16);c.font=`${fs}px "Lilita One",Nunito`;c.textAlign='center';c.textBaseline='middle';
    const num=(n,x,y)=>{art.draw(c,'graph','num',x,y,fs*2.4);c.fillStyle='#5a1240';c.fillText(n,x-fs*.02,y-fs*.12)};
    for(let x=Math.ceil(x0/st)*st;x<=x1;x+=st)if(x&&P.X(x)>14&&P.X(x)<(tall?W-14:tray.x-6))num(x,P.X(x),P.Y(0)+fs*1.5);for(let y=Math.ceil(y0/st)*st;y<=y1;y+=st)if(y&&P.Y(y)>12&&P.Y(y)<gy-8)num(y,P.X(0)-fs*1.75,P.Y(y))}
  /* the track as screen points, close together even where it is steep: [x, y, normal x, normal y, new piece?] */
  function trace(){const sig=JSON.stringify(qv)+fam+dims.w+dims.h;if(sig===trackSig)return;trackSig=sig;track=[];const F=FAM[fam];let px=-20,pen=false,n=0;while(px<dims.w+20&&n++<4000){const x=P.IX(px),y=P.Y(F.f(qv,x)),sl=F.d(qv,x)||0,h=Math.hypot(1,sl);if(isFinite(y)&&y>-60&&y<dims.h+60){track.push([px,y,sl/h,1/h,!pen]);pen=true;px+=Math.max(.35,5/h)}else{pen=false;px+=isFinite(y)?Math.min(5,Math.max(.35,5/h)):5}}}
  function strokeTrack(c,col,w,off=0){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(const[x,y,nx,ny,m]of track){const X=x-nx*off,Y=y-ny*off;m?c.moveTo(X,Y):c.lineTo(X,Y)}c.stroke()}
  /* the rail is painted once and kept until the track (or its wobble) changes: wide strokes are the dear part of a frame */
  const railC=document.createElement('canvas');let railSig='';
  function railKey(){const w=wob>.03?Math.round(wob*40):0,sig=trackSig+w+dims.d;if(sig===railSig)return;railSig=sig;const W=Math.max(1,Math.round(dims.w*dims.d)),H=Math.max(1,Math.round(dims.h*dims.d));if(railC.width!==W||railC.height!==H){railC.width=W;railC.height=H}
    const c=railC.getContext('2d');c.setTransform(dims.d,0,0,dims.d,0,0);c.clearRect(0,0,dims.w,dims.h);
    c.lineJoin='bevel';c.lineCap='round';const tw=clamp(P.s*.52,11,20)*(1+wob*.18);c.globalAlpha=.28;c.save();c.translate(2,7);strokeTrack(c,'#5a1240',tw+5);c.restore();c.globalAlpha=1;strokeTrack(c,'#8a3f0c',tw+5);strokeTrack(c,'#ffb52e',tw);strokeTrack(c,'#ffdf5e',tw*.62);
    c.strokeStyle='#c9761a';c.lineWidth=Math.max(2.5,tw*.2);let acc=0,lx=0,ly=0;c.beginPath();for(const[x,y,nx,ny,m]of track){if(m)acc=0;else acc+=Math.hypot(x-lx,y-ly);lx=x;ly=y;if(acc>tw*.85){acc=0;c.moveTo(x-nx*tw*.36,y-ny*tw*.36);c.lineTo(x+nx*tw*.36,y+ny*tw*.36)}}c.stroke();strokeTrack(c,'rgba(255,253,230,.95)',Math.max(1.8,tw*.15),tw*.3);}
  /* a point some pixels further back along the track */
  function behind(x,px){let d=0;while(d<px){const sl=FAM[fam].d(qv,x)||0,st=Math.min(5,px-d+.01);x-=st/(P.s*Math.hypot(1,sl));d+=st}return x}
  const gaze=(x,y,r)=>{const f=[...fm.values()].pop();if(f)fing={x:f.x,y:f.y,t:80};const t=fing&&fing.t>0?fing:trainAt[0]||{x,y};const a=Math.atan2(t.y-y,t.x-x),d=Math.min(1,Math.hypot(t.x-x,t.y-y)/80);return[Math.cos(a)*r*d,Math.sin(a)*r*d]};
  const cloudAt=c=>[((c.x+.12)%1.24-.12)*dims.w,c.y*(tall?Math.min(gy,dims.h)*.62:dims.h)+Math.sin(frame*.018+c.w)*4],sunAt=()=>[dims.w*(tall?.86:.075),dims.h*(tall?.09:.235)];
  function toyAt(t){if(t.f)return[t.f.x,t.f.y-10];if(t.on==='track'){const y=P.Y(D(t.x)),sl=FAM[fam].d(qv,t.x)||0;return[P.X(t.x),y,Math.atan2(-sl,1)]}if(t.on==='river')return[t.sx*dims.w,gy+18*su+Math.sin(frame*.05+t.sx*30)*4];if(t.on&&t.on.w)return(([x,y])=>[x,y-t.on.w*su*.26])(cloudAt(t.on));return[t.sx*dims.w,t.sy*dims.h]}
  const toySize=t=>TW[t.n]*clamp(u*1.05,.75,1.25);
  function dropToy(t){const x=t.f.x,y=t.f.y;t.f=null;t.sq.kick(.4);idle=0;const T=tray;if(x>T.x-6&&x<T.x+T.w+6&&y>T.y-6&&y<T.y+T.h+6){toys.splice(toys.indexOf(t),1);pop(.8);return}
    const gi=items.find(i=>i.k==='gi'),cu=items.find(i=>i.k==='cu'),near=(i)=>i&&Math.abs(x-i.x)<i.z*.55&&y>i.y-i.z*1.25&&y<i.y+10;
    /* three little surprises: the gingerbread boy eats it, the cupcake wears it, a cloud carries it */
    if(near(gi)){toys.splice(toys.indexOf(t),1);gi.eat=90;gi.sq.kick(.3);puff(gi.x,gi.y-gi.z*.7,'crumb',10,{size:12*su});[0,1,2,3].forEach(i=>noise(.06,900+i*120,2,.12,i*.13));tone(140,.3,'sine',.12,.62,90);return}
    if(near(cu)){toys.splice(toys.indexOf(t),1);cu.hat=t.n;cu.joy=120;cu.sq.kick(.35);puff(cu.x,cu.y-cu.z,'heart',5,{size:18*su});chime(4);return}
    const c=clouds.find(c=>{const[a,b]=cloudAt(c);return Math.abs(x-a)<c.w*su*.55&&Math.abs(y-b)<c.w*su*.4});if(c){t.on=c;c.sq.kick(.3);c.joy=120;boing();return}
    let best=1e9,bx=0;for(const[a,b]of track){const d=Math.hypot(a-x,b-y);if(d<best){best=d;bx=a}}
    if(best<46){t.on='track';t.x=clamp(P.IX(bx),-10,10);t.sq.kick(.3);squish();puff(bx,y,'sp',5);return}
    if(y>gy-4){t.on='river';t.sx=x/dims.w;puff(x,gy+10,'drop',9,{size:13*su});noise(.3,500,1,.15,0,200);return}
    t.on=null;t.sx=x/dims.w;t.sy=y/dims.h;plink(.8)}
  function grab(f){for(let i=toys.length-1;i>=0;i--){const t=toys[i];if(t.f)continue;const[x,y]=toyAt(t),r=toySize(t)*.62;if(Math.hypot(f.x-x,f.y-(y-r*.55))<r){t.f=f;t.sq.kick(.3);toys.push(toys.splice(i,1)[0]);f.data.toy=t;pop(1.2);return true}}
    for(const s of tray.s)if(Math.hypot(f.x-s.x,f.y-s.y)<s.k*.58){const t={n:s.n,f,sq:spr(),on:null};if(toys.length>=12)toys.shift();toys.push(t);t.sq.kick(.4);f.data.toy=t;pop(1.1);return true}return false}
  /* a tap that didn't slide anything: say hello to whatever is there */
  function poke(x,y){fing={x,y,t:90};idle=0;for(const t of trainAt)if(Math.hypot(x-t.x,y-t.y+30*u)<56*u){if(!ride||ride.done)go(true);return}
    for(const s of stars)if(Math.hypot(x-P.X(s.x),y-P.Y(s.y))<30*u){s.wig=1;tone(1300,.09,'sine',.1);tone(1700,.12,'sine',.09,.08);puff(P.X(s.x),P.Y(s.y),'sp',5,{size:10});return}
    for(const c of clouds){const[a,b]=cloudAt(c);if(Math.abs(x-a)<c.w*su*.5&&Math.abs(y-b)<c.w*su*.32){c.sq.kick(.32);c.joy=150;c.rain=70;boing();return}}
    {const[a,b]=sunAt();if(Math.hypot(x-a,y-b)<56*su){sun.sq.kick(.3);sun.joy=150;sun.spin=.2;chime(7);return}}
    for(const i of [...items].reverse()){const h=i.k==='ice'?i.z*.95:i.k==='lo'?i.z*2:i.k==='cane'?i.z*1.38:i.k==='gd'?i.z*.93:i.z*1.05;if(Math.abs(x-i.x)<i.z*.5&&y<i.y+6&&y>i.y-h){i.sq.kick(.3);i.joy=110;
      if(i.k==='lo'){i.v=.32;chime(3+i.i*2);puff(i.x,i.y-i.z*1.5,'sp',6)}else if(i.k==='ice'){i.blow=70;tone(110,.6,'sine',.18,0,330);noise(.5,700,1,.1,.1,2400)}else if(i.k==='gd'){boing()}else if(i.k==='cane'){[784,988,1175].forEach((f,q)=>tone(f,.25,'sine',.09,q*.09))}
      else if(i.k==='gi'){i.hop=40;tone(500,.2,'triangle',.12,0,900);puff(i.x,i.y-i.z*.5,'crumb',5,{size:11*su})}else{i.hop=0;if(i.hat){const n=i.hat;i.hat=null;toys.push({n,f:null,sq:spr(),on:null,sx:(i.x+(i.x>dims.w/2?-90:90)*su)/dims.w,sy:(i.y-40*su)/dims.h})}puff(i.x,i.y-i.z,'heart',4,{size:16*su});tone(880,.3,'sine',.1,0,1320)}return}}
    if(y>gy){puff(x,Math.max(y,gy+8),'drop',8,{size:13*su});noise(.25,500,1,.14,0,220);if(Math.abs(x-duck.x*dims.w)<50*su){duck.sq.kick(.4);tone(620,.09,'square',.08,0,430);tone(620,.12,'square',.08,.13,400)}else{fish.t=1;fish.x=x/dims.w}return}
    let best=1e9,b=null;for(const p of track){const d=Math.hypot(p[0]-x,p[1]-y);if(d<best){best=d;b=p}}if(best<26){wob=1;squish();puff(b[0],b[1],'sp',9);return}
    puff(x,y,'sugar',3,{size:20*su,g:-.01});tone(900+Math.random()*500,.08,'sine',.06)}
  function drawValley(){const W=dims.w,H=dims.h,go=calm?.3:1;blit(bgC);const F=FAM[fam];
    /* sugar-stick supports grow from the river bank up to the track */
    {const sw=clamp(P.s*.22,4,9);ctx.lineCap='butt';for(let x=Math.ceil(P.IX(0)/2)*2+1;x<=P.IX(W);x+=2){const y=P.Y(F.f(qv,x)),want=isFinite(y)&&y<gy?Math.max(-20,y):gy+4;let s=sup.get(x);if(!s)sup.set(x,s={y:gy,v:0});s.v=(s.v+(want-s.y)*.16)*.72;s.y+=s.v;if(s.y>gy-2)continue;const X=P.X(x);ctx.globalAlpha=.75;for(const[c,w,d]of[['rgba(150,30,100,.35)',sw+3,[]],['#ffffff',sw,[]],['#ff9cc6',sw,[8,10]]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(d);ctx.beginPath();ctx.moveTo(X,gy+10);ctx.lineTo(X,s.y);ctx.stroke()}}ctx.setLineDash([]);ctx.globalAlpha=1}
    {const[x,y]=sunAt(),k=sun.sq.step();sun.joy=Math.max(0,sun.joy-1);sun.spin=(sun.spin||0)*.98;sun.a+=(.003+sun.spin)*go;pic('sun',x,y,122*su,{rot:sun.a,sx:1+k,sy:1-k});const[a,b]=gaze(x,y,3*su);pic(sun.joy||joy?'sunz':'sunf',x+a,y+b,64*su)}
    for(const c of clouds){c.x=(c.x+c.v*go)%1.24;c.joy=Math.max(0,c.joy-1);const[x,y]=cloudAt(c),k=c.sq.step(),w=c.w*su,n=c.joy||joy?'cl-joy':(frame+c.w*3|0)%260<8?'cl-shut':'cl-idle';pic(n,x,y,w,{sx:1+k,sy:1-k});if(n==='cl-idle'){const[a,b]=gaze(x,y,w*.018);for(const e of [-.113,.107])pic('pup',x+e*w+a,y+w*.018+b,w*.075)}if(c.rain>0||joy>0){c.rain=(c.rain||0)-1;if(frame%4===0)puff(x+(Math.random()-.5)*w*.7,y+w*.2,'sp',1,{vx:0,vy:1.5,g:.1,life:80,size:13*su})}}
    for(const i of items){const k=i.sq.step();i.joy=Math.max(0,i.joy-1);const o={ay:1,sx:1+k*.8,sy:1-k};
      if(i.k==='ice'){i.blow=Math.max(0,(i.blow||0)-1);const j=i.blow?Math.sin(frame*1.1)*2:0;pic('ice',i.x+j,i.y,i.z,o);if(i.blow&&frame%2===0||joy&&frame%5===0)puff(i.x,i.y-i.z*.88,'sp',1,{vx:(Math.random()-.5)*4,vy:-5-Math.random()*3,g:.16,life:90,size:15*su});if(i.blow===40)puff(i.x,i.y-i.z*.85,'sugar',5,{size:26*su,g:-.01})}
      else if(i.k==='cane')pic('cane',i.x,i.y,i.z,{...o,rot:Math.sin(frame*.02+i.x)*.02+k*.4});
      else if(i.k==='lo'){i.v+=((joy?.09:.006)*go-i.v)*.02;i.a+=i.v;const r=Math.sin(frame*.022+i.x)*.03+k*.3;ctx.save();ctx.translate(i.x,i.y);ctx.rotate(r);pic('lo-st',0,0,i.z*.3,{ay:1});pic(lol[i.i],0,-i.z*1.62,i.z*(1+k),{rot:i.a});ctx.restore()}
      else if(i.k==='gd'){const h=joy?Math.abs(Math.sin(frame*.14+i.x))*12*su:0,b=Math.sin(frame*.05+i.x)*.02;pic(gum[i.i],i.x,i.y-h,i.z,{ay:1,sx:1+k*.8+b,sy:1-k-b})}
      else if(i.k==='gi'){i.hop=Math.max(0,(i.hop||0)-1);i.eat=Math.max(0,(i.eat||0)-1);const j=i.joy||joy||idle%700>620,n=i.eat>20?'gi-eat':i.eat||j?'gi-joy':(frame%240<8?'gi-shut':'gi-idle'),h=(i.hop?Math.sin(i.hop/40*Math.PI)*46:joy?Math.abs(Math.sin(frame*.16))*20:0)*su;pic(n,i.x,i.y-h,i.z*(i.eat>20?1+Math.sin(frame*.7)*.03:1),{...o,rot:i.hop?i.hop/40*TAU*(calm?0:1):Math.sin(frame*(j?.2:.03))*(j?.08:.025)});if(i.eat===20)puff(i.x+i.z*.2,i.y-i.z*.8,'heart',2,{size:18*su})}
      else{const n=joy||i.joy>0?'cu-joy':ride&&!ride.done&&Math.abs(ride.x)<9?'cu-wow':'cu-idle';ctx.save();ctx.translate(i.x,i.y);ctx.rotate(Math.sin(frame*.035)*.025);pic(n,0,0,i.z,o);if(i.hat)pic(i.hat,0,-i.z*(1.0-k),i.z*.44,{ay:.72,rot:.12});ctx.restore()}}}
  /* a river wave is painted once as one long strip (only the part above the bottom edge), then just slides along */
  const strips={};
  function strip(n,y,w,h){const d=dims.d,key=[dims.w,dims.h,d,w,y].join(),o=strips[n]||(strips[n]={c:document.createElement('canvas')});if(o.key!==key){const c=o.c;c.width=Math.ceil((dims.w+w*2)*d)+4;c.height=Math.max(1,Math.ceil(Math.min(h,dims.h-y+1)*d));const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);let ok=true;for(let i=0;i*(w-.6)<dims.w+w*2+4;i++)ok=art.draw(x,'graph',n,i*(w-.6)+w/2,0,w,{ay:0})&&ok;o.key=ok?key:''}return o.key?o.c:null}
  function river(){const W=dims.w,H=dims.h,go=calm?.3:1,w=400*su,h=150*su,t=frame*go;const run=(n,y,v)=>{const s=strip(n,y,w,h),x=-((t*v)%w)-w,d=dims.d;if(!s)return;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(s,Math.round(-x*d),0,cv.width,s.height,0,Math.round(y*d),cv.width,s.height);ctx.setTransform(d,0,0,d,0,0)};
    run('riv-a',gy-8*su,.35);fish.t--;if(fish.t<=0&&fish.t>-50){const p=-fish.t/50,x=fish.x*W+(p-.5)*90*su,y=gy+14*su-Math.sin(p*Math.PI)*76*su;pic('fish',x,y,54*su,{flip:true,rot:(p-.5)*2.2});if(fish.t===0||fish.t===-49)puff(x,gy+8,'drop',5,{size:11*su})}else if(fish.t<=-50){fish.t=rint(220,460);fish.x=.15+Math.random()*.65}
    duck.x+=.0003*go;if(duck.x>1.08)duck.x=-.08;const k=duck.sq.step();pic('duck',duck.x*W,gy+20*su+Math.sin(frame*.05)*3,62*su,{flip:true,ay:.86,rot:Math.sin(frame*.04)*.07,sx:1+k,sy:1-k});
    for(const t of toys)if(t.on==='river'&&!t.f)drawToy(t);run('riv-b',gy+16*su,.7);if(gy+150*su<H){ctx.fillStyle='#3f190b';ctx.fillRect(0,gy+140*su,W,H)}}
  function drawToy(t){const[x,y,r]=toyAt(t),k=t.sq.step(),w=toySize(t);t.gone=(t.gone||0)*.93;pic(t.n,x,y+(t.on==='track'?-6*u:t.f?0:w*.35),w*(t.f?1.12:1),{ay:t.f?.6:t.n==='ty-donut'&&t.on==='track'?.86:.94,rot:(r||0)*(t.on==='track'?1:0)+(t.f?Math.sin(frame*.2)*.1:0),sx:1+k*.8,sy:1-k+Math.sin(frame*.07+w)*.015})}
  function drawTray(){const T=tray;if(T.h1)pic('trayh',T.x+T.w/2,T.y+T.h/2,T.w,{h:T.h});else pic('tray',T.x+T.w/2,T.y+T.h/2,T.w,{h:T.h});tray.s.forEach((s,i)=>pic(s.n,s.x,s.y+Math.sin(frame*.05+i*1.3)*2,s.k*.95*TK[s.n]))}
  /* the train: three wafer carts with a gummy bear each, following each other along the track */
  function drawTrain(headX,moving){trainAt=[];const gap=86*u,F=FAM[fam];choc=Math.max(0,choc-1);const pos=[];
    for(let i=0;i<3;i++){const x=i?behind(headX,gap*i*.98+(i?8*u:0)):headX,y=F.f(qv,x),sl=F.d(qv,x)||0;pos.push([P.X(x),P.Y(y),Math.atan2(-sl,1),y,x])}
    const fast=ride&&ride.v>.13&&!ride.done,popn=ride?ride.pop:0;
    for(let i=2;i>=0;i--){const[px,py,rt,y,x]=pos[i];if(!isFinite(py)||Math.abs(y)>(moving?8.6:9))continue;
      let lift=0,rot=0,ox=0;const e=ride&&ride.fx,t=e?e.t-i*7:-1;
      if(e&&e.k==='ty-jelly'&&t>0&&t<46)lift=Math.sin(t/46*Math.PI)*92*u;
      if(e&&e.k==='ty-donut'&&t>0&&t<48&&!calm){const a=t/48*TAU,R=50*u;ox=Math.sin(a)*R;lift=(1-Math.cos(a))*R;rot=-a}
      if(ride&&ride.done&&ride.won&&!calm)lift+=Math.abs(Math.sin(ride.party*.14-i*.7))*30*u;else if(popn)lift+=Math.sin(popn*Math.PI)*12*u;
      const shakeY=moving?Math.sin(frame*.9+i*2)*1.2*u:0,bk=bears[i],react=wob>.2||frame-lastBend<26;
      const mood=ride?ride.done?(ride.won?'happy':ride.fun?'idle':'hmm'):lift>8||fast?'whee':popn>.2?'happy':(frame>>5)%4===i?'happy':'idle':joy?'happy':react?'whee':idle>300&&(idle/90|0)%6===i?'happy':'idle';
      trainAt[i]={x:px,y:py-lift};ctx.save();ctx.translate(px,py);ctx.rotate(rt);ctx.translate(ox,-lift+shakeY);ctx.rotate(rot);
      const sqz=ride?ride.sq*.16+(e&&e.k==='ty-marsh'&&t>0&&t<30?.14:0):wob*.12,lead=i===0,cw=(lead?104:90)*u;ctx.scale(1+sqz,1-sqz);
      if(i<2){ctx.strokeStyle='#8f0b24';ctx.lineWidth=5*u;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-cw*.44,-20*u);ctx.lineTo(-cw*.6,-20*u);ctx.stroke()}
      pic(`be-${bk}-${mood}`,(lead?-8:0)*u,-45*u+(mood==='whee'?-3*u:Math.sin(frame*.06+i)*1.2*u),86*u*(1+Math.sin(frame*.06+i)*.01),{ay:1,rot:mood==='whee'?Math.sin(frame*.3+i)*.08:0});if(choc)pic('ty-choc',(lead?-8:0)*u,-122*u,52*u,{alpha:Math.min(1,choc/30)});
      pic(cars[i],0,-13*u,cw,{ay:1});for(const wx of [-.27,.25])pic('mint',wx*cw,-15*u,24*u,{rot:ride?ride.spin*2+i:headX*P.s/(12*u)});ctx.restore()}
    ctx.globalAlpha=1}
  function draw(){
    const W=dims.w,H=dims.h,t=performance.now()/1000;ctx.setTransform(dims.d,0,0,dims.d,0,0);frame++;idle++;if(fing)fing.t--;joy=Math.max(0,joy-1);wob*=.93;
    P=plane(ctx,W,H,[-10.5,10.5],[-7,7],{pad:8,draw:false});const bs=[W,H,dims.d].join();if(bs!==bakeSig){bakeSig=bs;place();trackSig=''}
    const F=FAM[fam];if(!qv||qfam!==fam){qfam=fam;qv={...q}}else for(const k in q){const d=q[k]-qv[k];qv[k]=Math.abs(d)<.012||calm?q[k]:qv[k]+d*.3}trace();
    drawValley();blit(gridC);
    // area under the ridden part
    if(ride&&!ride.fun){ctx.globalAlpha=.2;for(let x=-10.5;x<Math.min(ride.x,10.5);x+=.05){const y=F.f(q,x);if(!isFinite(y))continue;ctx.fillStyle=y>=0?'#3aa4ee':'#ff4f98';ctx.fillRect(P.X(x),Math.min(P.Y(0),P.Y(y)),P.s*.05+1,Math.abs(P.Y(y)-P.Y(0)))}ctx.globalAlpha=1}
    river();
    // the track: a glossy yellow wafer rail
    railKey();blit(railC);
    for(const y of toys)if(y.on==='track'&&!y.f)drawToy(y);
    if(ride&&!ride.done){const x=ride.x,y=F.f(q,x),sl=F.d(q,x);if(isFinite(y)&&Math.abs(y)<7.4&&!ride.fun){ctx.strokeStyle='#8d4fdc';ctx.lineWidth=4;ctx.setLineDash([9,8]);ctx.beginPath();ctx.moveTo(P.X(x-2.5),P.Y(y-2.5*sl));ctx.lineTo(P.X(x+2.5),P.Y(y+2.5*sl));ctx.stroke();ctx.setLineDash([])}}
    // star sweets
    for(const s of stars){const on=Math.abs(F.f(q,s.x)-s.y)<.26,x=P.X(s.x),y=P.Y(s.y);if(on&&!s.was&&!s.got){s.hop=1;puff(x,y,'sp',calm?2:8,{size:11})}s.was=on;s.hop=(s.hop||0)*.92;s.wig=(s.wig||0)*.95;const R=62*u*(1+s.hop*.35+(s.got?.12:0));
      if(on||s.got){ctx.globalAlpha=.5;ctx.fillStyle=s.got?'#fff0a0':'#d9ffe9';ctx.beginPath();ctx.arc(x,y,R*(.62+Math.sin(frame*.1+s.x)*.04),0,7);ctx.fill();ctx.globalAlpha=1}
      pic(s.got?'st-got':s.miss!=null?'st-sad':on?'st-on':'st-off',x,y-(on?Math.abs(Math.sin(frame*.08+s.x))*3:0),R,{rot:Math.sin(frame*.03+s.x*2)*.12+Math.sin(frame*.6)*s.wig*.4});
      if(!little){const tx=`(${fmt(s.x)}, ${fmt(s.y,2)})`;ctx.font='900 13px Nunito,system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(tx).width+12;ctx.fillStyle='rgba(255,255,255,.88)';ctx.beginPath();ctx.roundRect(x-w/2,y-R*.5-19,w,18,9);ctx.fill();ctx.fillStyle='#5a1240';ctx.fillText(tx,x,y-R*.5-9.5)}}
    // missed stars: show how far off the track was
    for(const s of stars)if(s.miss!=null&&!s.got){const x=P.X(s.x),y1=P.Y(s.y),y2=P.Y(s.y+s.miss);ctx.strokeStyle='#e8263f';ctx.lineWidth=4;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(x,y1);ctx.lineTo(x,y2);ctx.stroke();ctx.setLineDash([]);
      const tx=`${s.miss>0?'too high':'too low'} by ${fmt(Math.abs(s.miss),1)}`;ctx.font='900 14px Nunito,system-ui,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';const w=ctx.measureText(tx).width+14,ty=(y1+y2)/2;ctx.fillStyle='rgba(255,255,255,.92)';ctx.beginPath();ctx.roundRect(x+10,ty-12,w,24,12);ctx.fill();ctx.fillStyle='#b01030';ctx.fillText(tx,x+17,ty)}
    // the train: riding, or parked at the left end of whatever the track is now
    if(ride){const x=ride.done?Math.min(ride.x,9.6):ride.x,y=F.f(q,x),sl=F.d(q,x);ride.pop=Math.max(0,ride.pop-.05);ride.sq*=.88;if(ride.fx&&++ride.fx.t>70)ride.fx=null;if(ride.done&&ride.won)ride.party=(ride.party||0)+1;
      if(!ride.done){for(const k of toys)if(k.on==='track'&&!k.f&&!ride.hit.has(k)&&ride.x>=k.x){ride.hit.add(k);k.sq.kick(.5);ride.fx={k:k.n,t:0};const[a,b]=toyAt(k);
          if(k.n==='ty-jelly'){boing();puff(a,b-20,'sp',8)}if(k.n==='ty-donut'){whoosh();puff(a,b-40*u,'sp',14)}if(k.n==='ty-marsh'){ride.v=.05;squish();puff(a,b-20,'sugar',8,{size:24*u,g:.02})}if(k.n==='ty-choc'){choc=200;noise(.35,450,1,.16,0,180);puff(a,b-20,'drop',14,{size:15*u})}if(k.n==='ty-pop'){ride.v=.2;pop(1.4);sparkle();puff(a,b-60*u,'sp',22,{vy:-4})}}
        if(frame%3===0&&isFinite(y))puff(P.X(behind(x,230*u)),P.Y(F.f(q,behind(x,230*u)))-16*u,'sp',1,{vx:-1,vy:-1.2,g:.06,size:11*u})}
      let tx=x;if(ride.done)while(tx>-9&&!(P.Y(F.f(q,tx))>120*u&&P.Y(F.f(q,tx))<gy))tx-=.1;   /* the end of the track may be out of sight: they cheer at the last spot we can see */
      drawTrain(tx,!ride.done);
      /* the numbers in the panel change 15 times a second, enough to read */
      if(!ride.done&&(frame%4===0||ride.x>9.9)&&isFinite(y)&&Math.abs(y)<7.4){panel.querySelector('#slope').innerHTML=`${V('slope','#8d4fdc')} = <span class="num" style="color:#8d4fdc">${fmt(sl,2)}</span> <span class="note">${sl>.05?'uphill ↗':sl<-.05?'downhill ↘':'flat →'}</span>`;
        panel.querySelector('#area').innerHTML=`<span class="num" style="color:#125a9e">${fmt(area,1)}</span>&nbsp;squares`}
      /* the stars collected on this ride, in the corner; each one jumps when it is caught */
      if(!ride.fun){const z=34,w=26+stars.length*z;ctx.fillStyle='rgba(255,255,255,.93)';ctx.strokeStyle='#ff4f98';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(12,12,w,46,23);ctx.fill();ctx.stroke();stars.forEach((s,i)=>{const pt=s.pt||0;s.pt=pt*.88;pic(s.got?'st-got':'st-off',12+13+z*(i+.5),35,z*(1+pt*.6))})}}
    else{const lo=tall?-10:Math.max(-15.5,P.IX(40)+4.6),top=140*u;let px=null;for(let x=lo;x<=9;x+=.25){const y=P.Y(F.f(qv,x)),yb=P.Y(F.f(qv,behind(x,170*u)));if(y>top&&y<gy-6&&isFinite(yb)&&yb>10&&yb<gy+20&&(!tall||P.X(behind(x,170*u))>34*u||x>-7)){px=x;break}}
      if(px==null)for(let x=lo;x<=9;x+=.25){const y=P.Y(F.f(qv,x));if(y>top*.6&&y<gy){px=x;break}}if(px==null)px=0;parkX=parkX==null||Math.abs(px-parkX)>12?px:lerp(parkX,px,.16);drawTrain(parkX,false)}
    if(!ride)for(const h of handles()){const hx=P.X(h.x),hy=P.Y(h.y);if(hy>-20&&hy<H+20){const pu=1+Math.sin(performance.now()/260)*.07,w=46*clamp(u,.85,1.2)*pu;pic(fam==='wave'?'kn-4':h.role==='a'?'kn-a':'kn-ud',hx,hy,w);if(h.role==='a'){ctx.fillStyle='#fff';ctx.font='22px "Lilita One",Nunito';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('a',hx,hy-1)}}}
    for(const y of toys)if(y.on!=='track'&&y.on!=='river'&&!y.f)drawToy(y);drawTray();fx.draw(ctx);for(const y of toys)if(y.f)drawToy(y);ctx.textBaseline='alphabetic'}
  function step(){if(!ride||ride.done)return;const F=FAM[fam],y0=F.f(q,ride.x),on=isFinite(y0)&&Math.abs(y0)<7.4;
    /* a little gravity: slower climbing, faster rolling downhill */
    let nx;if(on){const sl=F.d(q,ride.x)||0;ride.v=clamp(ride.v-Math.atan(sl)*.006,.05,.2);nx=ride.x+Math.max(.045,ride.v/Math.hypot(1,sl));ride.spin+=ride.v*3;}else nx=ride.x+.3;const x0=ride.x;area+=(F.f(q,x0)+F.f(q,nx))/2*(nx-x0);ride.x=nx;
    for(const s of stars)if(!s.got&&s.x>=x0-.001&&s.x<nx&&!(Math.abs(F.f(q,s.x)-s.y)<.26))s.miss=F.f(q,s.x)-s.y;
    for(const s of stars)if(!s.got&&s.x>=x0-.001&&s.x<nx&&Math.abs(F.f(q,s.x)-s.y)<.26){s.got=true;s.pt=1;ride.pop=1;chime(2+stars.filter(t=>t.got).length*2);const r=cv.getBoundingClientRect();puff(P.X(s.x),P.Y(s.y),'sp',calm?3:14,{size:13});burst(r.left+P.X(s.x),r.top+P.Y(s.y),12,undefined,undefined,'star')}
    if(ride.x>10.5){ride.done=true;if(stars.every(s=>s.got)){ride.won=true;joy=130;wins[fam]=(wins[fam]||0)+1;learn.tried('graph','math.graphs',true,fam);{const my=rid,r=cv.getBoundingClientRect();[350,700,1050].forEach((ms,i)=>g.later(()=>{if(my!==rid)return;burst(r.left+r.width*(.25+.25*i),r.top+r.height*(.2+.1*(i%2)),26,['#FFC83D','#FF4F7B','#2FE0E8','#fff'],7,'star');chime(5+i)},ms))}win(stage,null,null,'All stars!',true);say('All the stars! The track went through every one.');lvl++;if(lvl===4)rewards.discover('graph.rider','🎢','Bent a track through every star three times');const my=rid;g.later(()=>{if(my===rid)newLevel()},2200)}else if(ride.fun){const my=ride;g.later(()=>{if(ride===my){stars.forEach(s=>{s.got=false;s.miss=null});ride=null;sync()}},500)}else{learn.tried('graph','math.graphs',false,fam);ui.hint('Some stars were missed. The red lines show how far off the track was.',4000);buzz();{const m=stars.filter(s=>!s.got).length;if(m===1)learn.say('One star was missed. Bend the track and ride again!');else learn.sayN('{n} stars were missed. Bend the track and ride again!',m)}}}}
  function resize(){dims=fitCanvas(cv)}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  g.hint=()=>{if(ride&&!ride.done)return null;if(stage.querySelector('#ride.gr-ready'))return stage.querySelector('#ride');const h=P&&handle(),r=cv.getBoundingClientRect();return h?{x:r.left+P.X(h.x),y:r.top+P.Y(h.y)}:null};
  /* two toys are already out on the track (where no star ever sits) */
  shuffle(TOYS).slice(0,2).forEach((n,i)=>toys.push({n,f:null,sq:spr(),on:'track',x:[1,5][i]}));
  setFam('line');ui.hint('Make the yellow track pass through every star, then press Ride!',5000);
  /* keyboard: arrows slide the track, +/- bend it, Space rides, 1-5 pick a family */
  g.key(e=>{const k=e.key,F=FAM[fam];
    if(/^Arrow/.test(k)){const v=k==='ArrowUp'?1:k==='ArrowDown'?-1:0,hz=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0;
      if(v){const kk='k' in q?'k':'b' in q?'b':'D';q[kk]=snapP(kk,q[kk]+v*F.p[kk][2])}if(hz&&'h' in q)q.h=snapP('h',q.h+hz*F.p.h[2]);ride=null;sync();return true}
    if(k==='+'||k==='='||k==='-'||k==='_'){const m=MAIN[fam],st=F.p[m][2];q[m]=snapP(m,q[m]+(k==='-'||k==='_'?-st:st));ride=null;sync();return true}
    if(k===' '||k==='Enter'){stage.querySelector('#ride').click();return true}if(k.toLowerCase()==='n'){stage.querySelector('#new').click();return true}
    if(/^[1-5]$/.test(k)){ui.top.querySelectorAll('[data-fam]')[+k-1].click();return true}return false});
  let lastT=-1;g.loop((dt,t)=>{ctx=t===lastT?BLANK:real;lastT=t;step();draw();ctx=real});
  GAMES.graph._debug={get q(){return q},get target(){return target},get stars(){return stars},setQ(o){Object.assign(q,o);sync()},ride(){stage.querySelector('#ride').click()},setFam,FAM,get lvl(){return lvl},get ride_(){return ride},get area(){return area},handles:()=>handles(),get P(){return P},get fam(){return fam}};
}});
