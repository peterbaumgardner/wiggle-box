/* ============================================================
   MATH ART — sunflowers, spirographs, fractal trees, Mandelbrot
   ============================================================ */
defineGame('art',{
init(stage,g){
  let mode='sun',frame=0;const S={sun:{a:137.5,n:600},spiro:{R:96,r:36,d:30,t:0},tree:{depth:9,ang:25,ratio:.72,seed:1},mand:{cx:-.6,cy:0,span:3.2,it:80,dirty:true,tap:null}};
  const ui=labShell(stage,{label:'Math art canvas',top:`${chips('am',[['quest','🎯 Quest'],['tree','🌳 Tree'],['spiro','🌀 Spirograph'],['sun','🌻 Sunflower'],['mand','🐞 Mandelbrot']],'quest')}<button class="opt art-more" id="artmore" hidden aria-label="More for older kids">🎓</button><span class="sep"></span><span class="pbar" id="ex"></span>`,panel:'<div id="pn"></div>'});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  const ink=document.createElement('canvas');let ictx=ink.getContext('2d');
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function panelFor(infoOnly){const pn=panel.querySelector('#pn'),ex0=stage.querySelector('#ex'),ex={set innerHTML(v){if(!infoOnly)ex0.innerHTML=(Q.on&&Q.c?`<button class="pbtn art-big" id="qsay" aria-label="Say it again">🔊</button><button class="pbtn small" id="qskip">↷ Next</button><span class="sep"></span>`:'')+(Q.on&&(Q.c?.[0]==='guess'||Q.c?.[0]==='gold')?'':v)}};
    const set=html=>{if(!infoOnly){pn.innerHTML=html;return}const tmp=document.createElement('div');tmp.innerHTML=html;const old=[...pn.querySelectorAll('.fx')],nw=[...tmp.querySelectorAll('.fx')];old.forEach((o,i)=>nw[i]&&o.replaceWith(nw[i]))};
    if(mode==='sun'){const q=S.sun;ex.innerHTML=`<button class="pbtn small go" id="gold">✨ Golden angle</button>`;
      set(`<div class="fx big hot"><span class="tag">Each new seed turns</span><div class="row">${V('α','#E8384F')} = <span class="num" style="color:#E8384F" id="av">${fmt(q.a,1)}°</span></div></div>
        <div class="fx"><span class="tag">Where seed n goes</span><div class="row">angle = ${V('n','#2F6FE0')} × ${V('α','#E8384F')}</div><div class="row">distance = √${V('n','#2F6FE0')}</div></div>
        <div class="fx"><span class="tag">The golden ratio</span><div class="row">${V('φ','#9A5BFF')} = ${frac('1 + √5','2')} = <span class="num">1.618…</span></div><div class="row">360° ÷ ${V('φ','#9A5BFF')}² = <span class="num">137.5°</span></div></div>
        <div class="fx"><span class="tag">Count the spirals</span><div class="row num">1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89…</div><div class="row note">Each number is the two before it added up. Real sunflowers have 34 and 55 spirals!</div></div>`)}
    if(mode==='spiro'){const q=S.spiro,R=q.R,r=q.r,k=R/gcd(R,r);ex.innerHTML=`<button class="pbtn small go" id="sguess">🤔 Guess the points</button><button class="pbtn small" id="ring">⭕ ${R<70?'Small':R<110?'Medium':'Big'} ring <span class="caret">▾</span></button><button class="pbtn small" id="clr">🧽 Clear</button>`;
      set(`
        <div class="fx big hot"><span class="tag">Points on the star</span><div class="row">${frac(V('R','#E8384F'),'gcd('+V('R','#E8384F')+', '+V('r','#2F6FE0')+')')} = <span class="num">${k}</span></div></div>
        <div class="fx"><span class="tag">Where the pen goes</span><div class="row">${V('x','#1D1842')} = (${V('R','#E8384F')} − ${V('r','#2F6FE0')}) cos ${V('t','#9A5BFF')} + ${V('d','#1FA463')} cos(${frac(V('R','#E8384F')+' − '+V('r','#2F6FE0'),V('r','#2F6FE0'))}${V('t','#9A5BFF')})</div>
          <div class="row">${V('y','#1D1842')} = (${V('R','#E8384F')} − ${V('r','#2F6FE0')}) sin ${V('t','#9A5BFF')} − ${V('d','#1FA463')} sin(${frac(V('R','#E8384F')+' − '+V('r','#2F6FE0'),V('r','#2F6FE0'))}${V('t','#9A5BFF')})</div></div>
`)}
    if(mode==='tree'){const q=S.tree;ex.innerHTML=`<button class="pbtn small" id="less" aria-label="Fewer branches">➖</button><span class="lvl">${q.depth} levels</span><button class="pbtn small" id="more" aria-label="More branches">➕</button><button class="pbtn small" id="grow">🌱 New tree</button>`;
      set(`
        <div class="fx big hot"><span class="tag">Leaf tips</span><div class="row">2<sup>${V('n','#1FA463')} − 1</sup> = 2<sup>${q.depth-1}</sup> = <span class="num">${2**(q.depth-1)}</span></div><div class="row note">The trunk is level 1, then every level doubles.</div></div>
        <div class="fx"><span class="tag">All the branches</span><div class="row">2<sup>${V('n','#1FA463')}</sup> − 1 = 2<sup>${q.depth}</sup> − 1 = <span class="num">${2**q.depth-1}</span></div></div>
        <div class="fx"><span class="tag">Each branch is shorter</span><div class="row">length × ${V('k','#2F6FE0')} = length × <span class="num">${fmt(q.ratio,2)}</span></div><div class="row note">A shape made of smaller copies of itself is a fractal.</div></div>`)}
    if(mode==='mand'){const q=S.mand;ex.innerHTML=`<button class="pbtn small" id="zout">🔍 Zoom out</button><button class="pbtn small" id="home2">🏠 Whole thing</button>`;
      const orb=q.tap?orbit(q.tap[0],q.tap[1]):null;
      set(`<div class="fx big hot"><span class="tag">The whole rule</span><div class="row">${V('z','#9A5BFF')} → ${V('z','#9A5BFF')}² + ${V('c','#E8384F')}</div></div>
        <div class="fx"><span class="tag">Tap the picture</span><div class="row">${orb?`${V('c','#E8384F')} = <span class="num">${fmt(q.tap[0],3)} ${q.tap[1]<0?'−':'+'} ${fmt(Math.abs(q.tap[1]),3)}i</span>`:'Tap to zoom in. Pinch, scroll or drag to explore.'}</div>
          ${orb?`<div class="row note">${orb.esc?`Escapes after <b>${orb.n}</b> steps, so it is outside (colored).`:'Stays close forever, so it is inside (dark).'}</div>`:''}</div>
        <div class="fx"><span class="tag">Zoom</span><div class="row num">× ${fmt(3.2/q.span,0)}</div><div class="row note">The edge never runs out of detail.</div></div>`)}}
  function orbit(cx,cy){let x=0,y=0,pts=[[0,0]];for(let n=1;n<=200;n++){[x,y]=[x*x-y*y+cx,2*x*y+cy];pts.push([x,y]);if(x*x+y*y>4)return{esc:true,n,pts}}return{esc:false,n:200,pts}}
  /* No sliders: you change the art by dragging on it. The numbers you are changing show up on the picture while you drag. */
  let showVals=0;
  /* the golden angle earns a star only when the child finds it by dragging; the ✨ button just shows it */
  /* the star is for finding it by sliding: after the ✨ button shows it, a child has to slide away and find it again */
  const goldCheck=(shown)=>{const q=S.sun,on=Math.abs(q.a-137.5)<.15;if(Math.abs(q.a-137.5)>=2)q.shown=false;if(!on||q.won)return;
    if(shown){q.shown=true;win(stage,null,null,'Golden angle!',false,{star:false})}else if(!q.shown){q.won=true;win(stage,null,null,'Golden angle!',true)}};
  function sunUI(){const av=panel.querySelector('#av');if(av)av.textContent=fmt(S.sun.a,1)+'°'}
  function valTag(lines){if(!showVals)return;showVals--;ctx.save();ctx.font='900 16px Nunito';const w=Math.max(...lines.map(l=>ctx.measureText(l[0]).width))+28,h=lines.length*24+14;
    ctx.fillStyle='rgba(255,255,255,.92)';ctx.strokeStyle='#1D1842';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(12,12,w,h,14);ctx.fill();ctx.stroke();
    lines.forEach(([t,c],i)=>{ctx.fillStyle=c;ctx.textAlign='left';ctx.fillText(t,26,36+i*24)});ctx.restore()}
  let tick=0;const tk=f=>{if(++tick%3===0)tone(f,.03,'sine',.04)};
  stage.querySelector('#ex').addEventListener('click',e=>{const id=e.target.closest('button')?.id;if(!id)return;tone(560,.07,'triangle');
    if(id==='gold'){const q=S.sun,from=q.a,t0=performance.now();const anim=()=>{const u=Math.min(1,(performance.now()-t0)/1500);q.a=from+(137.508-from)*(1-(1-u)**3);
        sunUI();showVals=40;if(u<1&&g.alive)requestAnimationFrame(anim);else goldCheck(true)};anim()}
    if(id==='qsay'){if(Q.c)qSay(Q.c);return}if(id==='qskip'){if(Q.c&&!Q.done){learn.tried('art','math.patterns',false,'skip');Q.i++;Q.i<Q.list.length?qNext():qRound()}return}
    if(id==='clr'){S.spiro.t=0;ictx.clearRect(0,0,ink.width,ink.height)}
    /* 🤔 guess how many points the star will have before it is drawn (points = R ÷ gcd(R, r)) */
    if(id==='sguess'){stage.querySelector('.art-guess')?.remove();const q=S.spiro;let r,k;do{r=rint(8,q.R-4);k=q.R/gcd(q.R,r)}while(k<3||k>12);q.r=r;q.t=0;q.hold=true;ictx.clearRect(0,0,ink.width,ink.height);panelFor(true);
      const opts=shuffle([...new Set([k,k+1>12?k-2:k+1,k-1<3?k+2:k-1])]);const box=document.createElement('div');box.className='art-guess';
      box.innerHTML=`<b>How many points?</b>${opts.map(o=>`<button class="art-gb" data-k="${o}">${o}</button>`).join('')}`;(ui.area||cv.parentElement).appendChild(box);tone(600,.08,'triangle');
      box.addEventListener('click',ev=>{const b=ev.target.closest('.art-gb');if(!b)return;const ok=+b.dataset.k===k;box.remove();q.t=0;q.hold=false;learn.tried('art','think.predict',ok,k);
        g.later(()=>{guessRun=ok?guessRun+1:0;if(ok){win(stage,null,null,`${k} points! 🤔`,true,{star:guessRun>=2&&guessRun%2===0});rewards.discover('art.points','🌀','A spirograph star has R ÷ gcd(R, r) points.')}else ui.hint(`It has ${k} points. Count them!`,4000,true)},2600)})}
    if(id==='grow'){S.tree.seed=Math.random()*1000}
    if(id==='less'||id==='more'){const q=S.tree;q.depth=clamp(q.depth+(id==='more'?1:-1),1,12);panelFor();showVals=90;qCheck();if(!Q.done)sayCount()}
    if(id==='ring'){popMenu(e.target.closest('button'),`<div class="popgrid">${[['Small',60],['Medium',96],['Big',130]].map(([n,v])=>`<button class="popitem ${S.spiro.R===v?'on':''}" data-r="${v}"><span class="pe">⭕</span>${n}</button>`).join('')}</div>`,b=>{const q=S.spiro;q.R=+b.dataset.r;q.r=Math.min(q.r,q.R-4);q.t=0;ictx.clearRect(0,0,ink.width,ink.height);panelFor()});return}
    if(id==='zout'){S.mand.span=Math.min(3.2,S.mand.span*2);S.mand.it=clamp(Math.round(80+45*Math.log2(3.2/S.mand.span)),80,700);S.mand.dirty=true;panelFor()}
    if(id==='home2'){Object.assign(S.mand,{cx:-.6,cy:0,span:3.2,it:80,dirty:true,tap:null});panelFor()}});
  /* ---------- 🎯 Quest (opens here): rounds of five pattern challenges that adapt (learn.level math.patterns, up after
     three right, down after two misses). 0: grow the tree to a number of tips (doubling, small numbers); 1: bigger trees and
     stars with a few points; 2: guess the tips after one more level; 3: stars with many points and the golden angle;
     4: a mix. Every prompt is a recorded sentence, numbers included (learn.sayN). ---------- */
  const QL=[[['tips',2],['tips',4],['tips',8]],[['tips',16],['tips',32],['star',3],['star',4],['star',6]],[['guess',0],['tips',16],['star',5],['star',8]],
    [['star',10],['star',12],['gold',0],['guess',0],['tips',64]]];
  QL.push([].concat(...QL));
  const qSay=c=>c[0]==='tips'?learn.sayN('Grow the tree until it has {n} tips!',c[1]):c[0]==='star'?learn.sayN('Make a star with {n} points!',c[1])
    :c[0]==='gold'?(say('Slide sideways to find the golden angle! The seeds fit with no gaps.'),''):(say('If the tree grows one more level, how many tips will it have?'),'');
  const qText=c=>c[0]==='tips'?`Grow the tree until it has ${c[1]} tips!`:c[0]==='star'?`Make a star with ${c[1]} points!`:c[0]==='gold'?'Slide sideways to find the golden angle!':'One more level: how many tips?';
  const Q={on:true,lv:0,list:[],i:0,c:null,done:false,helped:false,wins:0,glow:0};const qRounds=learn.firsts('art.round');
  const tipsOf=()=>2**(S.tree.depth-1),pointsOf=()=>{const q=S.spiro;return q.R/gcd(q.R,q.r)};
  function qRound(){const was=Q.lv,had=Q.list.length>0;Q.lv=learn.level('math.patterns',QL.length-1);if(had&&Q.lv>was){g.later(()=>{floaty(stage,innerWidth/2,innerHeight*.3,'⬆️ Level up!');say('Level up! New patterns to make.')},300)}
    const a=shuffle(QL[Q.lv].slice());Q.list=a.concat(shuffle(QL[Q.lv].slice()).filter(c=>c!==a[a.length-1])).slice(0,5);Q.i=0;Q.wins=0;qNext(true)}
  function qNext(first){Q.c=Q.list[Q.i];Q.done=false;Q.helped=false;const c=Q.c;stage.querySelector('.art-guess')?.remove();
    if(c[0]==='tips'){const target=Math.log2(c[1])+1;S.tree.depth=clamp(target+pick([-2,-1,1,2].filter(d=>target+d>=1&&target+d<=12)),1,12);setMode('tree',true)}
    if(c[0]==='star'){const R=c[1]%5===0?60:96;S.spiro.R=R;let r;do{r=rint(8,R-4)}while(R/gcd(R,r)===c[1]);S.spiro.r=r;setMode('spiro',true)}
    if(c[0]==='gold'){S.sun.a=rint(100,170);if(Math.abs(S.sun.a-137.5)<4)S.sun.a=110;S.sun.won=false;S.sun.shown=false;setMode('sun',true)}
    if(c[0]==='guess'){S.tree.depth=rint(2,5);setMode('tree',true);askTips()}
    g.later(()=>{if(Q.on&&Q.c===c&&!Q.done)qSay(c)},first?600:250)}
  /* 🤔 guess the tips after one more level: doubling */
  function askTips(){const now=tipsOf(),k=now*2,opts=shuffle([k,now+2,k+2].filter((v,i,a)=>a.indexOf(v)===i));const box=document.createElement('div');box.className='art-guess';
    box.innerHTML=`<b>${now} tips now. One more level?</b>${opts.map(o=>`<button class="art-gb" data-k="${o}">${o}</button>`).join('')}`;(ui.area||cv.parentElement).appendChild(box);
    box.addEventListener('click',ev=>{const b=ev.target.closest('.art-gb');if(!b||Q.done)return;const ok=+b.dataset.k===k;box.remove();S.tree.depth++;panelFor();if(!ok)Q.helped=true;
      g.later(()=>{learn.sayN('The tree has {n} tips!',k);qDone(ok)},500)})}
  function qCheck(){if(!Q.on||!Q.c||Q.done)return;const c=Q.c;
    if(c[0]==='tips'&&tipsOf()===c[1])qDone(!Q.helped);if(c[0]==='star'&&pointsOf()===c[1]&&!fm.size)qDone(!Q.helped);if(c[0]==='gold'&&Math.abs(S.sun.a-137.5)<.15)qDone(!Q.helped)}
  function qDone(ok){if(Q.done)return;Q.done=true;learn.tried('art','math.patterns',ok,Q.c[0]+' '+Q.c[1]);if(ok)Q.wins++;Q.glow=1;const r=cv.getBoundingClientRect();
    burst(r.left+r.width/2,r.top+r.height/2,40,['#FFC83D','#FF4F7B','#24C786','#fff'],7,'star');chime(Q.i+3);if(Q.c[0]!=='guess')g.later(()=>say(pick(['You did it!','Yes! That is it!','Beautiful!'])),250);
    g.later(()=>{if(!Q.on)return;Q.i++;if(Q.i<Q.list.length){qNext();return}
      const key='lv'+Q.lv,good=Q.wins>=3,first=good&&!qRounds.has(key);if(good)qRounds.add(key);
      if(good){win(stage,null,null,Q.wins>=5?'Pattern master!':'Round done!',true,{star:first});rewards.discover('art.quest','🎯','Finished a pattern quest.')}else{chime(4);say('Round done! Let us try some more.')}
      g.later(()=>{if(Q.on)qRound()},2600)},1600)}
  /* the count is said when it changes and holds still */
  let sayT=0,lastSaid='';function sayCount(){const my=++sayT;g.later(()=>{if(my!==sayT)return;const t=mode==='tree'?'t'+tipsOf():mode==='spiro'?'s'+pointsOf():'';if(!t||t===lastSaid)return;lastSaid=t;
    if(mode==='tree')tipsOf()===1?say('The tree has one tip!'):learn.sayN('The tree has {n} tips!',tipsOf());else learn.sayN('This star has {n} points!',pointsOf())},700)}
  function setMode(m,fromQuest){if(!fromQuest)Q.on=false;learn.played('art','math.patterns');mode=m;if(m==='spiro'){S.spiro.t=0;ictx.clearRect(0,0,ink.width,ink.height)}if(m==='mand')S.mand.dirty=true;panelFor();showVals=m==='mand'?0:150;if(fromQuest){showVals=0;return}ui.hint({sun:'Slide sideways to turn each seed. Slide up for more seeds. Or press Golden angle!',spiro:'Drag sideways to change the gear. Drag up or down to move the pen.',tree:'Drag sideways to spread the branches. Drag up or down to make them longer.',mand:'Tap to zoom in. Drag to look around. Pinch or scroll to zoom.'}[m],4500,true)}
  /* a star for two right guesses in a row: one could be luck (1 in 3) */
  let guessRun=0;
  bindChips(ui.top,'am',m=>{stage.querySelector('.art-guess')?.remove();S.spiro.hold=false;if(m==='quest'){Q.on=true;qRound();return}setMode(m)});
  {const ag=players.active.map(k=>k.age),young=ag.length?Math.min(...ag):6;if(young<8){const mb=stage.querySelector('#artmore'),mc=ui.top.querySelector('[data-am="mand"]');mc.hidden=true;mb.hidden=false;
    mb.addEventListener('click',()=>{mc.hidden=false;mb.hidden=true;tone(620,.07,'triangle')})}}
  const toC=(px,py)=>{const q=S.mand,sc=q.span/Math.min(dims.w,dims.h);return[q.cx+(px-dims.w/2)*sc,q.cy-(py-dims.h/2)*sc]};
  function zoomAt(px,py,k){learn.played('art','math.patterns');const q=S.mand,[x,y]=toC(px,py);q.span=clamp(q.span/k,1e-9,4);q.it=clamp(Math.round(80+45*Math.log2(3.2/q.span)),80,700);const sc=q.span/Math.min(dims.w,dims.h);q.cx=x-(px-dims.w/2)*sc;q.cy=y+(py-dims.h/2)*sc;q.dirty=true}
  const fm=fingers(cv,{wheel(w){if(mode==='mand'){zoomAt(w.x,w.y,Math.pow(1.25,-w.dy));panelFor()}},
    down(f){if(mode==='mand'){f.data.mv=0}
    f.data.lx=f.x;f.data.ly=f.y;showVals=90},
    move(f){if(mode==='mand'){const tf=twoFinger(fm);if(tf){if(!tf.start){zoomAt(tf.cx,tf.cy,tf.scale);const q=S.mand,sc=q.span/Math.min(dims.w,dims.h);q.cx-=tf.dx*sc;q.cy+=tf.dy*sc}f.data.mv=99;return}
        const q=S.mand,sc=q.span/Math.min(dims.w,dims.h),dx=f.vx,dy=f.vy;f.data.mv+=Math.abs(dx)+Math.abs(dy);if(f.data.mv>8){q.cx-=(f.x-(f.data.lx??f.sx))*sc;q.cy+=(f.y-(f.data.ly??f.sy))*sc;q.dirty=true}f.data.lx=f.x;f.data.ly=f.y;return}
      const dx=f.x-f.data.lx,dy=f.y-f.data.ly;f.data.lx=f.x;f.data.ly=f.y;showVals=90;
      if(mode==='sun'){const q=S.sun;q.a=clamp(q.a+dx*.02,0,360);q.n=clamp(Math.round(q.n-dy*3),20,1500);sunUI();if(Q.on&&Q.c?.[0]==='gold')qCheck();else goldCheck();tk(300+q.a*2)}
      if(mode==='spiro'){const q=S.spiro,or=q.r,od=q.d;q.r=clamp(Math.round(q.r+dx*.15),8,q.R-4);q.d=clamp(Math.round(q.d-dy*.3),0,120);if(q.r!==or||q.d!==od){q.t=0;ictx.clearRect(0,0,ink.width,ink.height);panelFor(true);tk(200+q.r*8);sayCount()}}
      if(mode==='tree'){const q=S.tree,oa=q.ang,ok=q.ratio;q.ang=clamp(Math.round(q.ang+dx*.15),0,90);q.ratio=clamp(Math.round((q.ratio-dy*.0015)*100)/100,.5,.85);if(q.ang!==oa||q.ratio!==ok){panelFor(true);tk(300+q.ang*8)}}},
    up(f){if(!fm.size)qCheck();if(mode==='mand'&&f.data.mv<=8&&fm.size===0){const q=S.mand,[x,y]=toC(f.x,f.y);q.tap=[x,y];zoomAt(f.x,f.y,2);tone(700,.1,'triangle')}if(mode==='mand')panelFor()}});
  /* ---------- renderers ---------- */
  function drawSun(){const W=dims.w,H=dims.h,q=S.sun,R=Math.min(W,H)*.46,c=R/Math.sqrt(q.n);ctx.fillStyle='#14102E';ctx.fillRect(0,0,W,H);const a=q.a*Math.PI/180;
    for(let n=1;n<=q.n;n++){const r=c*Math.sqrt(n),t=n*a,x=W/2+r*Math.cos(t),y=H/2+r*Math.sin(t),hue=(n*.5+frame*.3)%360;ctx.fillStyle=n<q.n*.35?`hsl(${30+n%20},85%,${35+n%3*8}%)`:`hsl(${45+hue%25},95%,58%)`;
      ctx.beginPath();ctx.arc(x,y,Math.max(1.5,c*.42),0,7);ctx.fill()}}
  function drawSpiro(){const W=dims.w,H=dims.h,q=S.spiro;if(ink.width!==cv.width||ink.height!==cv.height){ink.width=cv.width;ink.height=cv.height;ictx=ink.getContext('2d');q.t=0}
    const sc=Math.min(W,H)/2/(Math.abs(q.R-q.r)+q.d+4),cx=W/2,cy=H/2,k=(q.R-q.r)/q.r,P=t=>[cx+((q.R-q.r)*Math.cos(t)+q.d*Math.cos(k*t))*sc,cy+((q.R-q.r)*Math.sin(t)-q.d*Math.sin(k*t))*sc];
    const loops=q.r/gcd(q.R,q.r),tmax=2*Math.PI*loops;ictx.setTransform(dims.d,0,0,dims.d,0,0);ictx.lineWidth=2.4;ictx.lineCap='round';
    for(let s=0;s<14&&q.t<tmax&&!q.hold;s++){const a=P(q.t),nt=q.t+.03,b=P(nt);ictx.strokeStyle=`hsl(${q.t*12%360},85%,58%)`;ictx.beginPath();ictx.moveTo(...a);ictx.lineTo(...b);ictx.stroke();q.t=nt}
    ctx.fillStyle='#14102E';ctx.fillRect(0,0,W,H);ctx.drawImage(ink,0,0,W,H);
    if(q.t<tmax){const gx=cx+(q.R-q.r)*Math.cos(q.t)*sc,gy=cy+(q.R-q.r)*Math.sin(q.t)*sc;ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,q.R*sc,0,7);ctx.stroke();
      ctx.beginPath();ctx.arc(gx,gy,q.r*sc,0,7);ctx.stroke();const p=P(q.t);ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(...p);ctx.stroke();ctx.fillStyle='#FFC83D';ctx.beginPath();ctx.arc(...p,5,0,7);ctx.fill()}}
  function drawTree(){const W=dims.w,H=dims.h,q=S.tree;ctx.fillStyle='#14102E';ctx.fillRect(0,0,W,H);ctx.fillStyle='#24543A';ctx.fillRect(0,H*.92,W,H*.08);
    let rs=q.seed;const rnd=()=>{rs=(rs*9301+49297)%233280;return rs/233280};const wind=Math.sin(frame*.03)*.04+(q.lean||0)*.6;
    const br=(x,y,len,ang,d)=>{const x2=x+Math.cos(ang)*len,y2=y-Math.sin(ang)*len;ctx.strokeStyle=d>q.depth-2?`hsl(${100+d*8},60%,${45+d*3}%)`:'#8B5A2B';ctx.lineWidth=Math.max(1,(q.depth-d+1)*1.4);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();if(d>=q.depth){ctx.fillStyle=`hsl(${330+rnd()*40},85%,70%)`;ctx.beginPath();ctx.arc(x2,y2,2.5,0,7);ctx.fill();return}
      const j=(rnd()-.5)*.25,th=q.ang*Math.PI/180;br(x2,y2,len*q.ratio*(.9+rnd()*.2),ang+th+j+wind,d+1);br(x2,y2,len*q.ratio*(.9+rnd()*.2),ang-th+j+wind,d+1)};
    ctx.lineCap='round';br(W/2,H*.92,H*.24,Math.PI/2,1)}
  const mcv=document.createElement('canvas');let mrow=0,mres=4;const mctx=mcv.getContext('2d',{willReadFrequently:true});
  function drawMand(){const W=dims.w,H=dims.h,q=S.mand;
    if(q.dirty){mres=6;mrow=0;q.dirty=false;mcv.width=Math.ceil(W/mres);mcv.height=Math.ceil(H/mres)}
    const mc=mctx,w=mcv.width,h=mcv.height,sc=q.span/Math.min(W,H),t0=performance.now();
    if(mrow<h){const img=mc.getImageData(0,0,w,h),d=img.data;
      while(mrow<h&&performance.now()-t0<12){const cy=q.cy-(mrow*mres-H/2)*sc;for(let x=0;x<w;x++){const cx=q.cx+(x*mres-W/2)*sc;let zx=0,zy=0,n=0;while(n<q.it&&zx*zx+zy*zy<4){const t=zx*zx-zy*zy+cx;zy=2*zx*zy+cy;zx=t;n++}
          const o=(mrow*w+x)*4;if(n>=q.it){d[o]=20;d[o+1]=16;d[o+2]=46}else{const v=n+1-Math.log2(Math.log2(zx*zx+zy*zy)||1),h2=(v*9+200)%360,[r,g2,b]=hsl(h2,.85,.55+.15*Math.sin(v*.3));d[o]=r;d[o+1]=g2;d[o+2]=b}d[o+3]=255}mrow++}
      mc.putImageData(img,0,0);if(mrow>=h&&mres>2){mres=mres===6?3:2;if(mres<=3){const old=document.createElement('canvas');old.width=w;old.height=h;old.getContext('2d').drawImage(mcv,0,0);mcv.width=Math.ceil(W/mres);mcv.height=Math.ceil(H/mres);mcv.getContext('2d').drawImage(old,0,0,mcv.width,mcv.height);mrow=0}}}
    ctx.imageSmoothingEnabled=true;ctx.drawImage(mcv,0,0,W,H);
    if(q.tap){const orb=orbit(q.tap[0],q.tap[1]);ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2;ctx.beginPath();orb.pts.slice(0,40).forEach(([x,y],i)=>{const px=W/2+(x-q.cx)/sc,py=H/2-(y-q.cy)/sc;i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.stroke();
      ctx.fillStyle='#FFC83D';ctx.beginPath();ctx.arc(W/2+(q.tap[0]-q.cx)/sc,H/2-(q.tap[1]-q.cy)/sc,6,0,7);ctx.fill()}}
  function hsl(h,s,l){const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return[f(0)*255,f(8)*255,f(4)*255]}
  function resize(){dims=fitCanvas(cv);S.mand.dirty=true;S.spiro.t=0}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  qRound();
  g.hint=()=>{if(!Q.on||!Q.c||Q.done)return null;const c=Q.c;if(c[0]==='tips')return stage.querySelector(tipsOf()<c[1]?'#more':'#less');const r=cv.getBoundingClientRect();
    return c[0]==='guess'?stage.querySelector('.art-gb'):{from:{x:r.left+r.width*.35,y:r.top+r.height*.5},to:{x:r.left+r.width*.65,y:r.top+r.height*.5}}};
  g.key(e=>{const k=e.key;if(/^[1-5]$/.test(k)){const b=ui.top.querySelectorAll('[data-am]')[+k-1];if(b&&!b.hidden)b.click();return true}
    if(mode!=='mand'&&/^Arrow/.test(k)){const side=k==='ArrowLeft'||k==='ArrowRight',dir=(k==='ArrowRight'||k==='ArrowUp')?1:-1,big=e.shiftKey?5:1;showVals=90;
      if(mode==='sun'){const q=S.sun;if(side)q.a=clamp(Math.round((q.a+dir*.1*big)*10)/10,0,360);else q.n=clamp(q.n+dir*20*big,20,1500);sunUI();goldCheck()}
      if(mode==='spiro'){const q=S.spiro;if(side)q.r=clamp(q.r+dir*big,8,q.R-4);else q.d=clamp(q.d+dir*2*big,0,120);q.t=0;ictx.clearRect(0,0,ink.width,ink.height);panelFor(true)}
      if(mode==='tree'){const q=S.tree;if(side)q.ang=clamp(q.ang+dir*big,0,90);else q.ratio=clamp(Math.round((q.ratio+dir*.01*big)*100)/100,.5,.85);panelFor(true)}
      return true}
    if(mode==='mand'){const q=S.mand,sc=q.span*.08;if(k==='+'||k==='='){zoomAt(dims.w/2,dims.h/2,1.5);panelFor();return true}if(k==='-'||k==='_'){zoomAt(dims.w/2,dims.h/2,1/1.5);panelFor();return true}
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[k];if(d){q.cx+=d[0]*sc;q.cy+=d[1]*sc;q.dirty=true;return true}}
    if((k===' '||k==='Enter')&&mode==='sun'){stage.querySelector('#gold').click();return true}if((k===' '||k==='Enter')&&mode==='tree'){stage.querySelector('#grow').click();return true}return false});
  g.loop(()=>{frame++;ctx.setTransform(dims.d,0,0,dims.d,0,0);({sun:drawSun,spiro:drawSpiro,tree:drawTree,mand:drawMand})[mode]();
    const q=S[mode];if(mode==='sun')valTag([[`α = ${fmt(q.a,1)}°  (slide sideways)`,'#E8384F'],[`n = ${q.n} seeds  (slide up or down)`,'#2F6FE0']]);
    if(mode==='spiro')valTag([[`r = ${q.r}  gear size (sideways)`,'#2F6FE0'],[`d = ${q.d}  pen spot (up or down)`,'#1FA463']]);
    if(mode==='tree')valTag([[`θ = ${q.ang}°  spread (sideways)`,'#E8384F'],[`k = ${fmt(q.ratio,2)}  branch length (up or down)`,'#2F6FE0']]);
    if(Q.on&&Q.c){const W=dims.w,H=dims.h;if(Q.glow>0)Q.glow=Math.max(0,Q.glow-.015);ctx.save();ctx.font=`900 ${clamp(W/30,15,22)}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';
      const t=qText(Q.c),w=ctx.measureText(t).width+28;ctx.fillStyle=Q.glow>0?`rgba(255,200,61,${.6+Q.glow*.4})`:'rgba(255,255,255,.92)';ctx.strokeStyle='#1D1842';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(W/2-w/2,H-58,w,42,14);ctx.fill();ctx.stroke();
      ctx.fillStyle='#1D1842';ctx.fillText(t,W/2,H-37);const cnt=Q.c[0]==='tips'?`🌸 ${tipsOf()} tips`:Q.c[0]==='star'?`⭐ ${pointsOf()} points`:'';
      if(cnt){ctx.font='900 18px Nunito,system-ui';const cw=ctx.measureText(cnt).width+24;ctx.fillStyle='rgba(255,255,255,.92)';ctx.beginPath();ctx.roundRect(W-cw-14,14,cw,36,12);ctx.fill();ctx.stroke();ctx.fillStyle='#1D1842';ctx.fillText(cnt,W-14-cw/2,32)}
      for(let k=0;k<Q.list.length;k++){ctx.fillStyle=k<Q.i||(k===Q.i&&Q.done)?'#FFC83D':'rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(W/2-(Q.list.length-1)*11+k*22,H-72,7,0,7);ctx.fill();ctx.stroke()}ctx.restore()}});
  /* Keep and bring back pictures (js/makes.js): the mode and its numbers, so the picture is drawn again exactly. */
  makesBar(ui.top,{game:'art',canvas:cv,get(){const q={...S[mode]};delete q.dirty;delete q.tap;delete q.t;return{m:mode,q}},
    put(d){if(!S[d.m])return;const c=ui.top.querySelector(`[data-am="${d.m}"]`);if(c)c.click();else setMode(d.m);Object.assign(S[d.m],d.q);
      if(d.m==='spiro'){S.spiro.t=0;ictx.clearRect(0,0,ink.width,ink.height)}if(d.m==='mand')S.mand.dirty=true;panelFor()}});
  GAMES.art._debug={S,Q,QL,qRound,qNext,qCheck,tipsOf,pointsOf,setMode,orbit,get mode(){return mode}};
}});
