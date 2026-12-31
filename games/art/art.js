/* ============================================================
   MATH ART: a stained-glass window. Fractal tree, spirograph rose window, sunflower, Mandelbrot.
   The maths and the quest come first in this file, then the window, the creatures and the drawing.
   ============================================================ */
defineGame('art',{
init(stage,g){
  let mode='tree',frame=0;const pic=(n,px=30)=>art.html('art',n,px),calm=calmMotion();const S={sun:{a:137.5,n:600},spiro:{R:96,r:36,d:30,t:0},tree:{depth:5,ang:25,ratio:.72,seed:1},mand:{cx:-.6,cy:0,span:3.2,it:80,dirty:true,tap:null}};
  const ui=labShell(stage,{label:'Math art canvas',top:`${chips('am',[['quest',pic('i-quest')+' Quest'],['tree',pic('i-tree')+' Tree'],['spiro',pic('i-rose')+' Spirograph'],['sun',pic('i-sun')+' Sunflower'],['mand',pic('i-bug')+' Mandelbrot']],'tree')}<button class="opt art-more" id="artmore" hidden aria-label="More for older kids">${pic('i-cap')}</button><span class="sep"></span><span class="pbar" id="ex"></span>`,panel:'<div id="pn"></div>'});
  const {cv,panel}=ui,real=cv.getContext('2d'),nul=document.createElement('canvas').getContext('2d');let ctx=real,lastT=-1,dims=fitCanvas(cv);
  const ink=document.createElement('canvas');let ictx=ink.getContext('2d');
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function panelFor(infoOnly){const pn=panel.querySelector('#pn'),ex0=stage.querySelector('#ex'),ex={set innerHTML(v){if(!infoOnly)ex0.innerHTML=(Q.go&&Q.c?`<button class="pbtn art-big" id="qsay" aria-label="Say it again">${pic('i-say')}</button><button class="pbtn small" id="qskip">${pic('i-next',26)} Next</button><span class="sep"></span>`:'')+(Q.go&&(Q.c?.[0]==='guess'||Q.c?.[0]==='gold')?'':v)}};
    const set=html=>{if(!infoOnly){pn.innerHTML=html;return}const tmp=document.createElement('div');tmp.innerHTML=html;const old=[...pn.querySelectorAll('.fx')],nw=[...tmp.querySelectorAll('.fx')];old.forEach((o,i)=>nw[i]&&o.replaceWith(nw[i]))};
    if(mode==='sun'){const q=S.sun;ex.innerHTML=`<button class="pbtn small go" id="gold">${pic('i-gold')} Golden angle</button>`;
      set(`<div class="fx big hot"><span class="tag">Each new seed turns</span><div class="row">${V('α','#E8384F')} = <span class="num" style="color:#E8384F" id="av">${fmt(q.a,1)}°</span></div></div>
        <div class="fx"><span class="tag">Where seed n goes</span><div class="row">angle = ${V('n','#2F6FE0')} × ${V('α','#E8384F')}</div><div class="row">distance = √${V('n','#2F6FE0')}</div></div>
        <div class="fx"><span class="tag">The golden ratio</span><div class="row">${V('φ','#9A5BFF')} = ${frac('1 + √5','2')} = <span class="num">1.618…</span></div><div class="row">360° ÷ ${V('φ','#9A5BFF')}² = <span class="num">137.5°</span></div></div>
        <div class="fx"><span class="tag">Count the spirals</span><div class="row num">1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89…</div><div class="row note">Each number is the two before it added up. Real sunflowers have 34 and 55 spirals!</div></div>`)}
    if(mode==='spiro'){const q=S.spiro,R=q.R,r=q.r,k=R/gcd(R,r);ex.innerHTML=`<button class="pbtn small go" id="sguess">${pic('i-guess')} Guess the points</button><button class="pbtn small" id="ring">${pic('i-ring',26)} ${R<70?'Small':R<110?'Medium':'Big'} ring <span class="caret">▾</span></button><button class="pbtn small" id="clr">${pic('i-wipe')} Clear</button>`;
      set(`
        <div class="fx big hot"><span class="tag">Points on the star</span><div class="row">${frac(V('R','#E8384F'),'gcd('+V('R','#E8384F')+', '+V('r','#2F6FE0')+')')} = <span class="num">${k}</span></div></div>
        <div class="fx"><span class="tag">Where the pen goes</span><div class="row">${V('x','#1D1842')} = (${V('R','#E8384F')} − ${V('r','#2F6FE0')}) cos ${V('t','#9A5BFF')} + ${V('d','#1FA463')} cos(${frac(V('R','#E8384F')+' − '+V('r','#2F6FE0'),V('r','#2F6FE0'))}${V('t','#9A5BFF')})</div>
          <div class="row">${V('y','#1D1842')} = (${V('R','#E8384F')} − ${V('r','#2F6FE0')}) sin ${V('t','#9A5BFF')} − ${V('d','#1FA463')} sin(${frac(V('R','#E8384F')+' − '+V('r','#2F6FE0'),V('r','#2F6FE0'))}${V('t','#9A5BFF')})</div></div>
`)}
    if(mode==='tree'){const q=S.tree;ex.innerHTML=`<button class="pbtn small" id="less" aria-label="Fewer branches">${pic('i-minus',26)}</button><span class="lvl">${q.depth} levels</span><button class="pbtn small" id="more" aria-label="More branches">${pic('i-plus',26)}</button><button class="pbtn small" id="grow">${pic('i-sprout')} New tree</button>`;
      set(`
        <div class="fx big hot"><span class="tag">Leaf tips</span><div class="row">2<sup>${V('n','#1FA463')} − 1</sup> = 2<sup>${q.depth-1}</sup> = <span class="num">${2**(q.depth-1)}</span></div><div class="row note">The trunk is level 1, then every level doubles.</div></div>
        <div class="fx"><span class="tag">All the branches</span><div class="row">2<sup>${V('n','#1FA463')}</sup> − 1 = 2<sup>${q.depth}</sup> − 1 = <span class="num">${2**q.depth-1}</span></div></div>
        <div class="fx"><span class="tag">Each branch is shorter</span><div class="row">length × ${V('k','#2F6FE0')} = length × <span class="num">${fmt(q.ratio,2)}</span></div><div class="row note">A shape made of smaller copies of itself is a fractal.</div></div>`)}
    if(mode==='mand'){const q=S.mand;ex.innerHTML=`<button class="pbtn small" id="zout">${pic('i-zout')} Zoom out</button><button class="pbtn small" id="home2">${pic('i-home')} Whole thing</button>`;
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
  function valTag(lines){if(!showVals)return;showVals--;ctx.save();ctx.font='800 15px Nunito';const w=Math.max(...lines.map(l=>ctx.measureText(l[0]).width))+30,h=lines.length*22+14;
    ctx.globalAlpha=Math.min(1,showVals/12);ctx.fillStyle='#17151f';ctx.beginPath();ctx.roundRect(8,8,w+8,h+8,10);ctx.fill();ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.roundRect(12,12,w,h,6);ctx.fill();
    lines.forEach(([t,c],i)=>{ctx.fillStyle=c;ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillText(t,27,34+i*22)});ctx.restore()}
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
    if(id==='grow'){S.tree.seed=Math.random()*1000;newTree()}
    if(id==='less'||id==='more'){const q=S.tree;q.depth=clamp(q.depth+(id==='more'?1:-1),1,12);if(id==='more')sparkle();else shake(9);panelFor();showVals=90;qCheck();if(!Q.done)sayCount()}
    if(id==='ring'){popMenu(e.target.closest('button'),`<div class="popgrid">${[['Small',60],['Medium',96],['Big',130]].map(([n,v])=>`<button class="popitem ${S.spiro.R===v?'on':''}" data-r="${v}"><span class="pe">${pic('i-ring',v/2.4)}</span>${n}</button>`).join('')}</div>`,b=>{const q=S.spiro;q.R=+b.dataset.r;q.r=Math.min(q.r,q.R-4);q.t=0;ictx.clearRect(0,0,ink.width,ink.height);panelFor()});return}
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
  /* Q.go: the child is in the Quest. Otherwise the same challenge waits as a small plaque and is won whenever free play reaches it. */
  const NEED={tips:'tree',guess:'tree',star:'spiro',gold:'sun'};const Q={on:true,go:false,lv:0,list:[],i:0,c:null,done:false,helped:false,wins:0,glow:0};const qRounds=learn.firsts('art.round');
  const tipsOf=()=>2**(S.tree.depth-1),pointsOf=()=>{const q=S.spiro;return q.R/gcd(q.R,q.r)};
  function qRound(){const was=Q.lv,had=Q.list.length>0;Q.lv=learn.level('math.patterns',QL.length-1);if(had&&Q.lv>was){g.later(()=>{floaty(stage,innerWidth/2,innerHeight*.3,'⬆️ Level up!');if(Q.go)say('Level up! New patterns to make.')},300)}
    const a=shuffle(QL[Q.lv].slice());Q.list=a.concat(shuffle(QL[Q.lv].slice()).filter(c=>c!==a[a.length-1])).slice(0,5);if(!Q.go){const j=Q.list.findIndex(c=>!(c[0]==='tips'&&c[1]===tipsOf()));if(j>0)[Q.list[0],Q.list[j]]=[Q.list[j],Q.list[0]]}Q.i=0;Q.wins=0;qNext(true)}
  function qNext(first){Q.c=Q.list[Q.i];Q.done=false;Q.helped=false;const c=Q.c;card();if(Q.go)enterQ(first)}
  function enterQ(first){const c=Q.c;stage.querySelector('.art-guess')?.remove();
    if(c[0]==='tips'){const target=Math.log2(c[1])+1;S.tree.depth=clamp(target+pick([-2,-1,1,2].filter(d=>target+d>=1&&target+d<=12)),1,12);setMode('tree',true)}
    if(c[0]==='star'){const R=c[1]%5===0?60:96;S.spiro.R=R;let r;do{r=rint(8,R-4)}while(R/gcd(R,r)===c[1]);S.spiro.r=r;setMode('spiro',true)}
    if(c[0]==='gold'){S.sun.a=rint(100,170);if(Math.abs(S.sun.a-137.5)<4)S.sun.a=110;S.sun.won=false;S.sun.shown=false;setMode('sun',true)}
    if(c[0]==='guess'){S.tree.depth=rint(2,5);setMode('tree',true);askTips()}
    card();g.later(()=>{if(Q.go&&Q.c===c&&!Q.done)qSay(c)},first?600:250)}
  /* 🤔 guess the tips after one more level: doubling */
  function askTips(){const now=tipsOf(),k=now*2,opts=shuffle([k,now+2,k+2].filter((v,i,a)=>a.indexOf(v)===i));const box=document.createElement('div');box.className='art-guess';
    box.innerHTML=`<b>${now} tips now. One more level?</b>${opts.map(o=>`<button class="art-gb" data-k="${o}">${o}</button>`).join('')}`;(ui.area||cv.parentElement).appendChild(box);
    box.addEventListener('click',ev=>{const b=ev.target.closest('.art-gb');if(!b||Q.done)return;const ok=+b.dataset.k===k;box.remove();S.tree.depth++;sparkle();panelFor();if(!ok)Q.helped=true;
      g.later(()=>{learn.sayN('The tree has {n} tips!',k);qDone(ok)},500)})}
  function qCheck(){card();if(!Q.on||!Q.c||Q.done||NEED[Q.c[0]]!==mode)return;const c=Q.c;
    if(c[0]==='tips'&&tipsOf()===c[1])qDone(!Q.helped);if(c[0]==='star'&&pointsOf()===c[1]&&!fm.size)qDone(!Q.helped);if(c[0]==='gold'&&Math.abs(S.sun.a-137.5)<.15)qDone(!Q.helped)}
  function qDone(ok){if(Q.done)return;Q.done=true;learn.tried('art','math.patterns',ok,Q.c[0]+' '+Q.c[1]);if(ok)Q.wins++;Q.glow=1;const r=cv.getBoundingClientRect();
    card();cheerAll();burst(r.left+r.width/2,r.top+r.height/2,40,['#FFC83D','#FF4F7B','#24C786','#fff'],7,'star');chime(Q.i+3);if(Q.c[0]!=='guess')g.later(()=>say(pick(['You did it!','Yes! That is it!','Beautiful!'])),250);
    g.later(()=>{if(!Q.on)return;Q.i++;if(Q.i<Q.list.length){qNext();return}
      const key='lv'+Q.lv,good=Q.wins>=3,first=good&&!qRounds.has(key);if(good)qRounds.add(key);
      if(good){win(stage,null,null,Q.wins>=5?'Pattern master!':'Round done!',true,{star:first});rewards.discover('art.quest','🎯','Finished a pattern quest.')}else{chime(4);if(Q.go)say('Round done! Let us try some more.')}
      g.later(()=>{if(Q.on)qRound()},2600)},1600)}
  /* the count is said when it changes and holds still */
  let sayT=0,lastSaid='';function sayCount(){const my=++sayT;g.later(()=>{if(my!==sayT)return;const t=mode==='tree'?'t'+tipsOf():mode==='spiro'?'s'+pointsOf():'';if(!t||t===lastSaid)return;lastSaid=t;
    if(mode==='tree')tipsOf()===1?say('The tree has one tip!'):learn.sayN('The tree has {n} tips!',tipsOf());else if(pointsOf()>20)say('This star has lots of points! '+learn.num(pointsOf()));else if(pointsOf()>1)learn.sayN('This star has {n} points!',pointsOf())},700)}
  function setMode(m,fromQuest){if(!fromQuest)Q.go=false;if(m!==mode)A.app=0;learn.played('art','math.patterns');mode=m;if(m==='spiro'){S.spiro.t=0;ictx.clearRect(0,0,ink.width,ink.height)}if(m==='mand')S.mand.dirty=true;panelFor();card();showVals=0;if(fromQuest){showVals=0;return}ui.hint({sun:'Slide sideways to turn each seed. Slide up for more seeds. Or press Golden angle!',spiro:'Drag sideways to change the gear. Drag up or down to move the pen.',tree:'Drag sideways to spread the branches. Drag up or down to make them longer.',mand:'Tap to zoom in. Drag to look around. Pinch or scroll to zoom.'}[m],4500,true)}
  /* a star for two right guesses in a row: one could be luck (1 in 3) */
  let guessRun=0;
  bindChips(ui.top,'am',m=>{stage.querySelector('.art-guess')?.remove();S.spiro.hold=false;if(m==='quest'){Q.go=true;if(Q.c&&!Q.done)enterQ(true);else qRound();return}setMode(m)});
  {const young=players.youngest();if(young<8){const mb=stage.querySelector('#artmore'),mc=ui.top.querySelector('[data-am="mand"]');mc.hidden=true;mb.hidden=false;
    mb.addEventListener('click',()=>{mc.hidden=false;mb.hidden=true;tone(620,.07,'triangle')})}}
  const toC=(px,py)=>{const q=S.mand,sc=q.span/Math.min(dims.w,dims.h);return[q.cx+(px-dims.w/2)*sc,q.cy-(py-dims.h/2)*sc]};
  function zoomAt(px,py,k){learn.played('art','math.patterns');const q=S.mand,[x,y]=toC(px,py);q.span=clamp(q.span/k,1e-9,4);q.it=clamp(Math.round(80+45*Math.log2(3.2/q.span)),80,700);const sc=q.span/Math.min(dims.w,dims.h);q.cx=x-(px-dims.w/2)*sc;q.cy=y+(py-dims.h/2)*sc;q.dirty=true}
  const fm=fingers(cv,{wheel(w){if(mode==='mand'){zoomAt(w.x,w.y,Math.pow(1.25,-w.dy));panelFor()}},
    down(f){look={x:f.x,y:f.y,t:90};if(touchToy(f))return;if(mode==='mand'){f.data.mv=0}
    f.data.lx=f.x;f.data.ly=f.y;if(!f.data.tip&&!f.data.pane&&!f.data.poke)showVals=90},
    move(f){look={x:f.x,y:f.y,t:90};if(dragToy(f))return;if(mode==='mand'){const tf=twoFinger(fm);if(tf){if(!tf.start){zoomAt(tf.cx,tf.cy,tf.scale);const q=S.mand,sc=q.span/Math.min(dims.w,dims.h);q.cx-=tf.dx*sc;q.cy+=tf.dy*sc}f.data.mv=99;return}
        const q=S.mand,sc=q.span/Math.min(dims.w,dims.h),dx=f.vx,dy=f.vy;f.data.mv+=Math.abs(dx)+Math.abs(dy);if(f.data.mv>8){q.cx-=(f.x-(f.data.lx??f.sx))*sc;q.cy+=(f.y-(f.data.ly??f.sy))*sc;q.dirty=true}f.data.lx=f.x;f.data.ly=f.y;return}
      if(f.data.lx==null){f.data.lx=f.x;f.data.ly=f.y}   /* this finger came down on a toy that is gone now */
      const dx=f.x-f.data.lx,dy=f.y-f.data.ly;f.data.lx=f.x;f.data.ly=f.y;showVals=90;
      if(mode==='sun'){const q=S.sun;q.a=clamp(q.a+dx*.02,0,360);q.n=clamp(Math.round(q.n-dy*3),20,1500);sunUI();if(Q.go&&Q.c?.[0]==='gold')qCheck();else{goldCheck();if(Q.c?.[0]==='gold')qCheck()}tk(300+q.a*2)}
      if(mode==='spiro'){const q=S.spiro,or=q.r,od=q.d;q.r=clamp(Math.round(q.r+dx*.15),8,q.R-4);q.d=clamp(Math.round(q.d-dy*.3),0,120);if(q.r!==or||q.d!==od){q.t=0;ictx.clearRect(0,0,ink.width,ink.height);panelFor(true);tk(200+q.r*8);sayCount()}}
      if(mode==='tree'){const q=S.tree,oa=q.ang,ok=q.ratio;q.ang=clamp(Math.round(q.ang+dx*.15),0,90);q.ratio=clamp(Math.round((q.ratio-dy*.0015)*100)/100,.5,.85);if(q.ang!==oa||q.ratio!==ok){panelFor(true);tk(300+q.ang*8)}}},
    up(f){if(dropToy(f))return;if(!fm.size)qCheck();if(mode==='mand'&&f.data.mv<=8&&fm.size===0){const q=S.mand,[x,y]=toC(f.x,f.y);q.tap=[x,y];zoomAt(f.x,f.y,2);tone(700,.1,'triangle')}if(mode==='mand')panelFor()}});
  /* ============================================================ the window ============================================================
     A stone wall with three windows. Everything still is drawn once into off-screen canvases (build): stone, and the glass by day and
     by night. Panes are polygons, so each one can be tapped (it changes colour) and lights up under a finger. */
  /* ---------- speed ---------- a picture drawn upright at a size that holds still is scaled once and then copied dot for dot on
     whole screen dots (many times cheaper than scaling the big atlas every frame). Turning or quickly growing pictures are drawn
     the usual way. QK.draw = art.draw, QK.img = drawImage of a whole canvas; both read the canvas's own position. */
  const QK=(()=>{const M=new Map();let px=0,ids=0;
    function blit(c,id,paint,x,y,w,h,flip,alpha){const m=c.getTransform&&c.getTransform();if(!m)return false;const a=m.a,d=m.d;if(!(d>0)||!a||Math.abs(m.b)+Math.abs(m.c)>d*.006)return false;
      const pw=Math.round(Math.abs(w*a)),ph=Math.round(h*d);if(!(pw*ph>1200)||pw*ph>2e6)return false;const fl=(a<0)!==!!flip,k=id+(fl?'-':'+')+pw+'x'+ph,now=frame;let e=M.get(k);if(!e)M.set(k,e={n:0,c:null,t:now});
      if(!e.c){if(now-e.t>2)e.n=0;e.t=now;if(++e.n<3)return false;const s=e.c=document.createElement('canvas');s.width=pw;s.height=ph;const q=s.getContext('2d');if(fl){q.translate(pw,0);q.scale(-1,1)}paint(q,pw,ph);px+=pw*ph;
        if(px>6e6||M.size>300)for(const[i,o]of[...M].sort((p,q)=>p[1].t-q[1].t)){if(o===e||px<=4e6&&M.size<=200)break;if(o.c){px-=o.c.width*o.c.height;o.c.width=o.c.height=0}M.delete(i)}}
      e.t=now;const X=x+w/2,Y=y+h/2,ga=c.globalAlpha;if(alpha!=null)c.globalAlpha=ga*Math.max(0,Math.min(1,alpha));c.setTransform(1,0,0,1,0,0);c.drawImage(e.c,Math.round(m.a*X+m.c*Y+m.e-pw/2),Math.round(m.b*X+m.d*Y+m.f-ph/2));c.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);if(alpha!=null)c.globalAlpha=ga;return true}
    return{clear(){M.clear();px=0},
      img(c,im,x,y,w,h){if(!blit(c,im._q||(im._q='#'+ ++ids),(q,pw,ph)=>q.drawImage(im,0,0,pw,ph),x,y,w,h))c.drawImage(im,x,y,w,h)},
      draw(c,n,x,y,w,o){o=o||{};const r=o.rot||0,sx=o.sx==null?1:o.sx,sy=o.sy==null?1:o.sy,s=art.size('art',n);if(o.alpha!=null&&o.alpha<=.003)return true;
        if(r<.005&&r>-.005&&sx>0&&sy>0&&s[0]>1){const W=w*sx,H=(o.h||w*s[1]/s[0])*sy,ax=o.ax==null?.5:o.ax,ay=o.ay==null?.5:o.ay;if(blit(c,n,(q,pw,ph)=>art.draw(q,'art',n,pw/2,ph/2,pw,{h:ph}),x-W*(o.flip?1-ax:ax),y-H*ay,W,H,o.flip,o.alpha))return true}
        return art.draw(c,'art',n,x,y,w,o)}}})();
  const D=(n,x,y,w,o)=>QK.draw(ctx,n,x,y,w,o),TAU=Math.PI*2,R0=(a,b)=>a+Math.random()*(b-a),hash=n=>{const x=Math.sin(n*127.1+S.tree.seed*31.7)*43758.5453;return x-Math.floor(x)};
  const J={ruby:'#d3202f',rose:'#f0608a',orange:'#f06a1d',amber:'#f7a51c',gold:'#ffd23e',lime:'#8fcf3a',emerald:'#0f9d58',teal:'#12a5a6',sky:'#4aa8ee',cobalt:'#1f57d6',violet:'#7b3fd0',milk:'#f6f4ff'},JN=Object.keys(J);
  const mixc=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  const A={app:0,night:Math.random()<.3?1:0,nightTo:0,eclipse:0,look:0};A.nightTo=A.night;let look={x:0,y:0,t:0};
  const day=document.createElement('canvas'),dark=document.createElement('canvas'),wall=document.createElement('canvas'),wallN=document.createElement('canvas'),floorC=document.createElement('canvas'),fanC=document.createElement('canvas'),headC=document.createElement('canvas'),small=document.createElement('canvas'),flowerC=document.createElement('canvas'),rose=document.createElement('canvas');
  const P=art.puffs(200);let N={},panes=[],flash=[];
  function plan(){const W=dims.w,H=dims.h,tall=H>W*1.05;N={W,H,tall};
    if(!tall){const fl=clamp(H*.17,52,130),b=H-fl,hw=Math.min(W*.29,H*.85),gap=Math.max(10,W*.016),sw=W/2-hw-gap*2-8;
      N.win=[{x:W/2,w:hw*2,t:H*.022,b},{x:gap+sw/2,w:sw,t:H*.1,b:b-4},{x:W-gap-sw/2,w:sw,t:H*.1,b:b-4}]}
    else{const b=H*.66,t2=b+H*.03,b2=H*.9,sw=W/2-18;N.win=[{x:W/2,w:W-24,t:8,b},{x:12+sw/2,w:sw,t:t2,b:b2},{x:W-12-sw/2,w:sw,t:t2,b:b2}]}
    N.fl=N.win[tall?1:0].b;N.main=N.win[0];
    for(const w of N.win){w.h=w.b-w.t;w.rise=Math.min(w.w*.42,w.h*.3);w.pts=archPts(w)}
    const m=N.main;N.u=Math.min(m.w,m.h*1.15);N.cx=m.x;N.cy=m.t+m.h*.53}
  /* the outline of a pointed window, as points: up the left side, over the top, down the right side */
  function archPts(w,k=0){const l=w.x-w.w/2+k,r=w.x+w.w/2-k,t=w.t+k*1.25,b=w.b-k,s=w.t+w.rise,q=[[l,b]];const bz=(a,b2,c,d,n)=>{for(let i=0;i<=n;i++){const u=i/n,v=1-u;q.push([v*v*v*a[0]+3*v*v*u*b2[0]+3*v*u*u*c[0]+u*u*u*d[0],v*v*v*a[1]+3*v*v*u*b2[1]+3*v*u*u*c[1]+u*u*u*d[1]])}};
    for(let i=1;i<8;i++)q.push([l,b+(s-b)*i/8]);bz([l,s],[l,s-w.rise*.58],[w.x-w.w*.24,t+w.rise*.06],[w.x,t],10);bz([w.x,t],[w.x+w.w*.24,t+w.rise*.06],[r,s-w.rise*.58],[r,s],10);for(let i=1;i<=8;i++)q.push([r,s+(b-s)*i/8]);return q}
  const trace=(c,p,close=true)=>{p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()};
  const allArches=c=>{c.beginPath();for(const w of N.win)trace(c,w.pts)};
  const inside=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
  function layPanes(){panes=[];const add=(w,p,d,n)=>{let x=0,y=0;for(const q of p){x+=q[0]/p.length;y+=q[1]/p.length}panes.push({w,p,d,n,x,y,own:null})};
    const m=N.main,seedy=Math.random()*9,jig=(a,b)=>Math.sin(a*12.9+b*78.2+seedy)*.5;
    /* rings of sky round the middle of the window */
    const DAY=[['#fff7d6','#ffeeb0'],['#ffe9a0','#ffd98a','#fff0c0'],['#ffc7a8','#ffb3a8','#ffd6b0'],['#bfe3ff','#a5d6fb','#d6ecff'],['#7fc0f2','#69b0ec','#9ad0f6'],['#4d92e0','#5a7fe0','#3f86d8'],['#3f6fd0','#5a5fd0','#3560c0']],
      NIT=[['#b9c4ff','#a6b2f6'],['#8f97ec','#7f8ae4','#9d8fe8'],['#6a6fd6','#5a68cc','#7a66cf'],['#4650b4','#3d58b0','#5747b2'],['#2f3c98','#35338f','#26468f'],['#232c78','#2b2670','#1c3372'],['#1b2260','#221c5a','#182a5e']];
    const far=Math.hypot(m.w/2,m.h*.56),rs=[0,.17,.34,.5,.66,.82,1.02].map(r=>r*far),cnt=[7,10,14,14,20,22];
    for(let k=0;k<6;k++){const n=cnt[k],off=k*.23+seedy;for(let i=0;i<n;i++){const a0=off+(i+jig(i,k)*.35)/n*TAU,a1=off+(i+1+(i===n-1?jig(0,k):jig(i+1,k))*.35)/n*TAU,p=[],r0=rs[k],r1=rs[k+1];
        for(let s=0;s<=4;s++){const a=a0+(a1-a0)*s/4;p.push([N.cx+Math.cos(a)*r1,N.cy+Math.sin(a)*r1])}if(r0)for(let s=4;s>=0;s--){const a=a0+(a1-a0)*s/4;p.push([N.cx+Math.cos(a)*r0,N.cy+Math.sin(a)*r0])}else p.push([N.cx,N.cy]);
        const c=(i*7+k)%DAY[k].length;add(0,p,DAY[k][c],NIT[k][c%NIT[k].length])}}
    /* hills and a brook along the bottom */
    const L=m.x-m.w/2-4,Wd=m.w+8,hy=[(u)=>.80-.05*Math.sin(u*3.4+.4),(u)=>.87-.035*Math.sin(u*5+2.2),(u)=>.94-.018*Math.sin(u*7+1),()=>1.02],hd=[['#8fcf5a','#6fbf4a','#a6d86a'],['#2f9e6a','#1f8f5c','#43b07a'],['#3aa0dc','#2f86d0','#5bb8ea']],hn=[['#2f7a6a','#2a6a66','#37866c'],['#1c5a56','#174c50','#22665a'],['#2a52b0','#2446a0','#3560c0']];
    for(let k=0;k<3;k++){const n=[7,8,6][k];for(let i=0;i<n;i++){const p=[],a=i/n+(i?jig(i,k+9)*.05:0),b=(i+1)/n+(i<n-1?jig(i+1,k+9)*.05:0),sk=(k-1)*.02;for(let s=0;s<=4;s++){const u=a+(b-a)*s/4;p.push([L+u*Wd,m.t+hy[k](u)*m.h])}for(let s=4;s>=0;s--){const u=a+(b-a)*s/4+sk*(i&&i<n-1?1:0);p.push([L+u*Wd,m.t+hy[k+1](u)*m.h])}add(0,p,hd[k][i%3],hn[k][i%3])}}
    /* the two side windows: old diamond quarries */
    for(const wi of [1,2]){const w=N.win[wi],q=Math.max(24,Math.min(w.w/4.6,48)),qh=q*1.35,pal=wi===1?[['#ffe3ec','#ffd0de','#fff1e0'],['#5b4aa8','#4b3d98','#6a4fae']]:[['#dff1ff','#c3e4fb','#fff6d8'],['#33408f','#2a3580','#3f479c']];
      for(let r=-1;r*qh/2<w.h+qh;r++)for(let c=-1;c*q<w.w+q;c++){const x=w.x-w.w/2+c*q+(r&1?q/2:0),y=w.t+r*qh/2,i=Math.abs(r*3+c*5)%3;add(wi,[[x,y-qh/2],[x+q/2,y],[x,y+qh/2],[x-q/2,y]],pal[0][i],pal[1][i])}
      if(wi===1){const pd=[['#3aa0dc','#2f86d0','#5bb8ea'],['#2a52b0','#2446a0','#3560c0']];for(let i=0;i<4;i++){const a=w.x-w.w/2+w.w*i/4,b=a+w.w/4,t=w.b-w.h*.17;add(wi,[[a,t],[(a+b)/2,t-4],[b,t],[b,w.b+4],[a,w.b+4]],pd[0][i%3],pd[1][i%3])}}}
    /* a border of small jewels round every window */
    N.win.forEach((w,wi)=>{const bw=clamp(N.u*.034,10,20);w.bw=bw;const o=w.pts,n=archPts(w,bw),cols=wi?['ruby','gold','cobalt']:['ruby','gold','cobalt','gold','emerald','gold'];const len=[0];for(let i=1;i<o.length;i++)len.push(len[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));
      const tot=len[len.length-1],k=Math.round(tot/(bw*2.3)),at=(p,d)=>{let i=1;while(i<len.length-1&&len[i]<d)i++;const u=(d-len[i-1])/(len[i]-len[i-1]||1);return[p[i-1][0]+(p[i][0]-p[i-1][0])*u,p[i-1][1]+(p[i][1]-p[i-1][1])*u]};
      for(let i=0;i<k;i++){const a=tot*i/k,b=tot*(i+1)/k,c=J[cols[i%cols.length]];add(wi,[at(o,a),at(o,(a+b)/2),at(o,b),at(n,b),at(n,(a+b)/2),at(n,a)],c,mixc(c,'#141a5a',.35))}
      const nb=Math.max(4,Math.round(w.w/(bw*2.6)));for(let i=0;i<nb;i++){const a=w.x-w.w/2+w.w*i/nb,b=a+w.w/nb,c=J[cols[(i+1)%cols.length]];add(wi,[[a,w.b-bw],[b,w.b-bw],[b,w.b],[a,w.b]],c,mixc(c,'#141a5a',.35))}})}
  const sized=(c,w,h)=>{c.width=Math.max(1,Math.round(w*dims.d));c.height=Math.max(1,Math.round(h*dims.d));const x=c.getContext('2d');x.setTransform(dims.d,0,0,dims.d,0,0);return x};
  const lead=(c,w,dk='#1b1924')=>{c.lineJoin=c.lineCap='round';c.strokeStyle=dk;c.lineWidth=w;c.stroke();c.save();c.translate(-w*.14,-w*.18);c.strokeStyle='rgba(168,164,196,.6)';c.lineWidth=w*.22;c.stroke();c.restore()};
  function paintPane(c,p,night){const col=p.own?(night?mixc(J[p.own],'#141a5a',.25):J[p.own]):night?p.n:p.d;let r=0;for(const q of p.p)r=Math.max(r,Math.hypot(q[0]-p.x,q[1]-p.y));
    c.save();c.beginPath();trace(c,N.win[p.w].pts);c.clip();c.beginPath();trace(c,p.p);c.save();c.clip();const g2=c.createRadialGradient(p.x-r*.2,p.y-r*.25,0,p.x,p.y,r*1.05);g2.addColorStop(0,mixc(col,'#ffffff',.42));g2.addColorStop(.55,col);g2.addColorStop(1,mixc(col,'#1a0f3a',.3));c.fillStyle=g2;c.fillRect(p.x-r-2,p.y-r-2,r*2+4,r*2+4);
    c.globalCompositeOperation='overlay';c.translate(p.x,p.y);c.rotate((p.x*.7+p.y*.3)%3);art.draw(c,'art','tx-glass',0,0,r*2.9,{alpha:.42});c.restore();c.beginPath();trace(c,p.p);lead(c,clamp(N.u*.0075,2.6,4.6));c.restore()}
  function build(){plan();layPanes();const {W,H}=N;
    /* stone */
    const c=sized(wall,W,H);c.fillStyle='#8d8398';c.fillRect(0,0,W,H);const bh=clamp(H*.075,30,52);for(let r=0;r*bh<H;r++)for(let i=-1,x=-(r%2)*bh*1.1;x<W;i++){const bw=bh*(1.8+((r*7+i*13)%5)*.22);const t=((r*31+i*17)%7+7)%7;c.fillStyle=['#978ca2','#8b8096','#a196ab','#857a92','#9488a0','#8f8499','#9c90a4'][t];c.beginPath();c.roundRect(x+1.5,r*bh+1.5,bw-3,bh-3,5);c.fill();c.strokeStyle='rgba(255,245,255,.22)';c.lineWidth=2;c.beginPath();c.moveTo(x+5,r*bh+bh-6);c.lineTo(x+5,r*bh+4);c.lineTo(x+bw-6,r*bh+4);c.stroke();x+=bw}
    /* carved mouldings round each window */
    for(const w of N.win){const k=clamp(N.u*.03,8,18);[[k*4.6,'rgba(30,20,44,.4)'],[k*4,'#6d627c'],[k*3.6,'#c9bfd2'],[k*3,'#a79cb2'],[k*2.4,'#5c5169'],[k*2,'#b9afc4'],[k*1.3,'#8f849c'],[k*.8,'#3a3048']].forEach(([lw,col])=>{c.beginPath();trace(c,w.pts);c.lineJoin='round';c.lineWidth=lw;c.strokeStyle=col;c.stroke()});
      c.fillStyle='#b7adc1';c.beginPath();c.roundRect(w.x-w.w/2-k*2.6,w.b+k*.2,w.w+k*5.2,k*1.7,5);c.fill();c.fillStyle='rgba(40,28,58,.5)';c.fillRect(w.x-w.w/2-k*2.2,w.b+k*1.9,w.w+k*4.4,k*.9)}
    /* flagstones, seen from low down */
    const y0=N.fl+clamp(N.u*.03,8,18)*1.9;N.y0=y0;let g2=c.createLinearGradient(0,y0,0,H);g2.addColorStop(0,'#4f455f');g2.addColorStop(1,'#7a6e88');c.fillStyle=g2;c.fillRect(0,y0,W,H-y0);c.strokeStyle='rgba(28,18,42,.55)';c.lineWidth=2.5;for(let i=-9;i<=9;i++){c.beginPath();c.moveTo(W/2+i*W*.085,y0);c.lineTo(W/2+i*W*.17,H);c.stroke()}for(const u of [.22,.55]){c.beginPath();c.moveTo(0,y0+(H-y0)*u);c.lineTo(W,y0+(H-y0)*u);c.stroke()}
    c.save();c.globalCompositeOperation='multiply';const tl=document.createElement('canvas');tl.width=tl.height=256;if(art.draw(tl.getContext('2d'),'art','tx-stone',128,128,256)){c.globalAlpha=.75;c.fillStyle=c.createPattern(tl,'repeat');c.fillRect(0,0,W,H)}c.restore();
    g2=c.createRadialGradient(W/2,H*.4,H*.3,W/2,H*.5,Math.max(W,H)*.72);g2.addColorStop(0,'rgba(24,12,44,0)');g2.addColorStop(1,'rgba(24,12,44,.62)');c.fillStyle=g2;c.fillRect(0,0,W,H);
    /* the stone goes in front of the glass and everybody in it, with the windows cut out and their lead lip drawn on: nothing needs a
       window-shaped clip while it moves. Two of them, for day and for night. */
    const cn=sized(wallN,W,H);cn.drawImage(wall,0,0,W,H);cn.fillStyle='rgba(14,10,52,.42)';cn.fillRect(0,0,W,H);
    for(const q of [c,cn]){q.globalCompositeOperation='destination-out';q.fillStyle='#000';allArches(q);q.fill();q.globalCompositeOperation='source-over';for(const w of N.win){q.beginPath();trace(q,w.pts);q.lineJoin='round';q.strokeStyle='#241c32';q.lineWidth=w.bw*.45;q.stroke()}}
    /* glass, twice */
    for(const [cv2,n] of [[day,false],[dark,true]]){const q=sized(cv2,W,H);for(const p of panes)paintPane(q,p,n);if(n){q.save();q.beginPath();trace(q,N.win[0].pts);q.clip();for(let i=0;i<9;i++)art.draw(q,'art','star',N.main.x+(hash(i)-.5)*N.main.w*.9,N.main.t+N.main.h*(.06+.4*hash(i+50)),N.u*(.03+.03*hash(i+9)),{rot:hash(i+3)});q.restore()}}
    small.width=Math.max(8,Math.round(W/7));small.height=Math.max(8,Math.round(H/7));roseR=0;flowerKey='';sized(floorC,W,Math.max(1,H-y0));floorOk=false;QK.clear();home()}
  let floorOk=false;const sheet=c=>{ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,0,0);ctx.setTransform(dims.d,0,0,dims.d,0,0)};
  /* tap a pane: the next jewel colour */
  const paneAt=(x,y)=>{for(let i=panes.length-1;i>=0;i--)if(inside(panes[i].p,x,y)&&inside(N.win[panes[i].w].pts,x,y))return panes[i];return null};
  const inWin=(x,y)=>N.win.some(w=>inside(w.pts,x,y));
  const note=y=>tone(PENTA[clamp(Math.floor((1-y/N.H)*11),0,10)]*.75,.5,'sine',.1);
  function ring(p,paint){if(!p)return;flash=flash.filter(q=>q.p!==p);flash.push({p,t:1});note(p.y);if(paint){p.own=JN[(JN.indexOf(p.own)+1+(p.own?0:rint(0,10)))%JN.length];paintPane(day.getContext('2d'),p,false);paintPane(dark.getContext('2d'),p,true)}}
  /* ============================================================ who lives there ============================================================ */
  const eye=(x,y,r,o={})=>{const tx=A.gx-x,ty=A.gy-y,d=Math.hypot(tx,ty)||1,k=Math.min(1,d/90)*r*.5;if(o.shut){ctx.strokeStyle='#17151f';ctx.lineWidth=r*.4;ctx.lineCap='round';ctx.beginPath();ctx.arc(x,y-r*.3,r*.9,.4,Math.PI-.4);ctx.stroke();return}
    ctx.fillStyle='#17151f';ctx.beginPath();ctx.arc(x+tx/d*k,y+ty/d*k,r*.62,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+tx/d*k-r*.2,y+ty/d*k-r*.24,r*.22,0,7);ctx.fill()};
  const mk=o=>Object.assign({s:art.spring(.16,.84),mood:0,blink:rint(60,300)},o);
  const C={peacock:mk({fan:.5,to:.75,plume:pick(['teal','teal','ruby','gold'])}),fox:mk({state:Math.random()<.4?'doze':'sit'}),owl:mk({}),sun:mk({spin:0}),moon:mk({}),garg:mk({m:0}),mouse:mk({hop:0}),snail:mk({u:Math.random(),dir:1}),candles:[mk({lit:true}),mk({lit:true})],fish:[mk({n:'koi',u:.2,d:1,y:.35}),mk({n:'blue',u:.7,d:-1,y:.7})]};
  const COLS=['rose','sky','fire','leaf'];let flies=shuffle(COLS.slice()).slice(0,3).map((c,i)=>({c,x:0,y:0,a:i*2,sp:R0(.7,1.2),t:0,held:null})),birds=shuffle(['red','blue','gold']).slice(0,Math.random()<.5?3:2).map((c,i)=>({c,x:0,y:0,on:i,fly:1,t:rint(100,400),flip:i%2,s:art.spring(.2,.8)})),bee={x:0,y:0,a:0,loop:0};
  let loose=[],grown=[];const FRUIT={'fruit-apple':'ruby','fruit-pear':'teal','fruit-cherry':'ruby','fruit-orange':'gold','fruit-plum':'teal'},FN=Object.keys(FRUIT),GEMS=['ruby','amber','gold','emerald','cobalt','violet','rose','teal'];
  function toss(n,x,y,vx,vy,o){if(loose.length>26){const i=loose.findIndex(q=>!q.held&&q.rest);loose.splice(i<0?0:i,1)}const q=Object.assign({n,x,y,vx,vy,w:N.u*(n.startsWith('gem')?.06:.1),rot:R0(-.4,.4),vr:vx*.02,fy:N.y0+(N.H-N.y0)*R0(.45,.88),rest:false,held:null,s:art.spring(.2,.8)},o);loose.push(q);return q}
  let homed=false;function home(){const [m,l,r]=N.win,u=N.u;const sunR=Math.min(r.w*.8,r.h*.5)*.5;
    Object.assign(C.sun,{r:sunR,hx:r.x-(N.tall?r.w*.24:0),hy:r.t+r.bw+sunR*1.18});Object.assign(C.moon,{r:sunR*.92});N.lowX=r.x+(N.tall?r.w*.08:-r.w*.16);N.lowY=N.tall?r.b-r.h*.3:C.sun.hy+sunR*1.75;
    C.peacock.x=l.x+(N.tall?l.w*.14:0);C.peacock.y=l.b-l.h*.13;C.peacock.w=Math.min(l.w*.46,l.h*(N.tall?.33:.42));C.fox.x=m.x+m.w*.33;C.fox.y=m.b-m.h*.045;C.fox.w=u*.2;C.snail.y=m.b-m.h*.07;C.owl.x=r.x+(N.tall?0:r.w*.2);C.owl.y=r.b-r.bw-r.h*.05;C.owl.w=Math.min(r.w*.42,r.h*.32);if(N.tall)C.owl.x=r.x+r.w*.33;
    C.garg.w=clamp(u*(N.tall?.19:.23),70,170);C.garg.x=N.tall?N.W*.17:m.x-m.w/2-N.W*.012;C.garg.y=N.H-(N.tall?2:4);C.mouse.w=clamp(u*.15,54,110);C.mouse.x=N.tall?N.W*.86:m.x+m.w/2+N.W*.03;C.mouse.y=N.H-8;
    const cw=clamp(u*.075,24,54);C.candles.forEach((q,i)=>{q.w=cw;q.x=i?N.W-cw*(N.tall?.7:1):cw*(N.tall?.7:1);q.y=N.H-6});if(!N.tall){C.candles[1].x=N.W-cw*.9}
    for(const s of [C.sun,C.moon]){s.x=s.y=null;s.held=null}for(const f of flies){f.x=m.x+R0(-.3,.3)*m.w;f.y=m.t+R0(.2,.5)*m.h}for(const b of birds){b.x=m.x+R0(-.3,.3)*m.w;b.y=m.t+m.h*.2}bee.x=m.x+m.w*.2;bee.y=m.t+m.h*.3;
    if(!homed){homed=true;const k=shuffle(FN.slice());for(let i=0;i<3;i++)toss(k[i],N.W*[.09,.9,.24][i],N.H*.86,R0(-1,1),-2);toss('gem-'+pick(GEMS),N.W*.78,N.H*.85,-1,-3)}else for(const q of loose){q.x=clamp(q.x,20,N.W-20);q.fy=N.y0+(N.H-N.y0)*R0(.45,.88);q.rest=false}}
  const spark=(x,y,n=8,c)=>{for(let i=0;i<n;i++)P.add({key:'art',name:'gem-'+(c||pick(GEMS)),x,y,vx:R0(-4,4),vy:R0(-6,-1),g:.22,life:rint(30,55),size:N.u*R0(.018,.036),vr:R0(-.2,.2)})};
  const hopAll=v=>{for(const k of ['peacock','fox','owl','garg','mouse'])C[k].s.kick(v)};
  function cheerAll(){hopAll(.16);C.peacock.to=1;C.fox.state='joy';C.fox.mood=140;C.garg.m=1;C.garg.mood=100;C.mouse.hop=1;for(const b of birds)b.t=0}
  function swapSky(){A.nightTo=A.nightTo?0:1;whoosh(!!A.nightTo);tone(A.nightTo?330:523,.8,'sine',.12);tone(A.nightTo?247:784,.9,'sine',.1,.25);C.fox.state=A.nightTo?'sit':C.fox.state;C.owl.s.kick(.12)}
  /* what happens when something is dropped on or thrown at somebody */
  function meets(o){const hit=(c,r,dy=0)=>Math.hypot(o.x-c.x,o.y-(c.y-dy))<r;const p=C.peacock,gg=C.garg,f=C.fox,mo=C.mouse;
    if(hit(p,p.w*.7,p.w*.8)){p.plume=FRUIT[o.n]||{ruby:'ruby',rose:'ruby',violet:'ruby',gold:'gold',amber:'gold'}[o.n.slice(4)]||'teal';p.fan=0;p.to=1;p.s.kick(.2);sparkle();spark(o.x,o.y,14);return true}
    if(hit(gg,gg.w*.5,gg.w*.45)){gg.m=2;gg.mood=70;gg.s.kick(.2);squish();tone(130,.15,'triangle',.15,.15);tone(110,.15,'triangle',.15,.35);spark(gg.x,gg.y-gg.w*.4,8,FRUIT[o.n]||o.n.slice(4));return true}
    if(hit(f,f.w*.5,f.w*.5)&&!o.thrown){f.state='joy';f.mood=120;f.s.kick(.2);boing();o.vy=-R0(9,12);o.vx=R0(-3,3);o.held=null;o.rest=false;o.thrown=40;return false}
    if(hit(mo,mo.w*.5,mo.w*.4)){mo.hop=1;mo.s.kick(.2);mo.hat=o.n;plink(1.6);plink(2);return true}
    return false}
  /* ---------- toys under a finger. true = the finger has this toy, so it doesn't change the maths ---------- */
  const near=(c,x,y,r,dy=0)=>Math.hypot(x-c.x,y-(c.y-dy))<r;
  function touchToy(f){const {x,y}=f,h=f.data;h.toy=null;if(!N.win)return false;
    for(let i=loose.length-1;i>=0;i--){const o=loose[i];if(!o.held&&near(o,x,y,Math.max(28,o.w*.7))){o.held=f.id;o.rest=false;o.s.kick(.15);h.toy=o;plink(1.2);return true}}
    for(const b of flies)if(near(b,x,y,Math.max(26,N.u*.055))&&!b.held){b.held=f.id;h.toy=b;h.fly=b;tone(900,.1,'sine',.08,0,1400);return true}
    for(const k of ['sun','moon']){const s=C[k];if(near(s,x,y,s.r*(s.k||1))){s.held=f.id;h.toy=s;h.sky=k;s.s.kick(.18);s.wow=40;tone(k==='sun'?523:392,.3,'sine',.14);return true}}
    if(near(bee,x,y,Math.max(24,N.u*.05))&&mode!=='mand'){bee.loop=1;tone(220,.4,'triangle',.1,0,440);h.poke=1}
    for(const b of birds)if(near(b,x,y,Math.max(24,N.u*.05))){b.s.kick(.25);b.t=30;tone(1200,.08,'sine',.12,0,1700);tone(1500,.1,'sine',.1,.1,1900);h.poke=1;break}
    const p=C.peacock,fx=C.fox;
    if(near(p,x,y,p.w*.75,p.w*.8)){p.s.kick(.2);p.to=p.to>.6&&p.fan>.6?.3:1;p.mood=60;tone(p.to>.6?500:800,.3,'triangle',.12,0,p.to>.6?1000:400);if(p.to>.6)sparkle();h.poke=1}
    else if(near(C.owl,x,y,C.owl.w*.55,C.owl.w*.6)){C.owl.s.kick(.2);C.owl.mood=90;C.owl.tw=1;tone(330,.18,'sine',.16);tone(294,.35,'sine',.16,.24);h.poke=1}
    else if(near(fx,x,y,fx.w*.5,fx.w*.45)&&mode!=='mand'){fx.s.kick(.22);if(fx.state==='doze'){fx.state='sit';boing()}else{fx.state='joy';fx.mood=80;tone(600,.08,'triangle',.12);tone(760,.1,'triangle',.12,.1)}h.poke=1}
    else if(near(C.garg,x,y,C.garg.w*.45,C.garg.w*.45)){C.garg.s.kick(.2);C.garg.m=1;C.garg.mood=70;tone(150,.3,'triangle',.2,0,90);noise(.2,500,1,.08);return true}
    else if(near(C.mouse,x,y,C.mouse.w*.5,C.mouse.w*.4)){C.mouse.hop=1;C.mouse.s.kick(.2);tone(1800,.07,'sine',.12);tone(2200,.09,'sine',.1,.09);if(C.mouse.hat){toss(C.mouse.hat,C.mouse.x,C.mouse.y-C.mouse.w,R0(-5,-2),-8);C.mouse.hat=null}return true}
    for(const c of C.candles)if(near(c,x,y,Math.max(30,c.w*1.1),c.w*1.3)){c.lit=!c.lit;c.s.kick(.12);if(c.lit)tone(700,.15,'sine',.1,0,1100);else{noise(.25,900,1,.08);for(let i=0;i<5;i++)P.add({x:c.x,y:c.y-c.w*2.3,vx:R0(-.4,.4),vy:R0(-1.6,-.7),life:60,size:8,grow:.25,color:'rgba(220,210,235,.35)'})}return true}
    for(const q of grown)if(near(q,x,y,N.u*.06,q.h*.8)){q.s.kick(.25);note(q.y-q.h);spark(q.x,q.y-q.h*.8,5);return true}
    if(mode!=='mand'){const sn=C.snail;if(near(sn,x,y,N.u*.06,N.u*.03)){sn.dir*=-1;sn.s.kick(.25);sn.hide=70;squish();h.poke=1}for(const q of C.fish)if(near(q,x,y,30)){q.jump=1;q.s.kick(.2);tone(500,.15,'sine',.14,0,900);noise(.15,1500,1,.06,.3);return true}}
    if(mode==='tree'&&!h.poke){let b=null,bd=1e9;const reach=Math.max(30,T.size*.75);for(const t of T.tips){const d=Math.hypot(t.x-x,t.y-y);if(d<bd){bd=d;b=t}}if(b&&bd<reach){h.tip=b.h;T.hold.set(f.id,{h:b.h,x,y});h.moved=0;const k=tipOf(b.h);k.s.kick(.3)}}
    if(mode==='spiro'){const d=Math.hypot(x-N.rx,y-N.ry),R=N.rr;if(d>R*.86&&d<R*1.14){h.rim=Math.atan2(y-N.ry,x-N.rx);spin.held=f.id;spin.v=0;plink(.8);return true}}
    if(mode==='sun'&&near({x:N.rx,y:N.ry},x,y,N.rr*1.05)){h.head=1;flower.kick(.12);spill(x,y,3)}
    h.pane=h.poke||h.tip||h.head||mode==='mand'&&inside(N.main.pts,x,y)?null:paneAt(x,y);if(h.pane&&!inWin(x,y))h.pane=null;if(!inWin(x,y)&&!h.poke){thud();P.add({x,y,life:26,size:10,grow:1.6,color:'rgba(230,220,240,.4)'});return true}
    h.px=x;h.py=y;return false}
  function dragToy(f){const h=f.data;if(h.toy){const o=h.toy;o.vx=f.x-o.x;o.vy=f.y-o.y;o.x=f.x;o.y=f.y;return true}
    if(h.rim!=null){const a=Math.atan2(f.y-N.ry,f.x-N.rx);let d=a-h.rim;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;h.rim=a;spin.a+=d;spin.v=lerp(spin.v,d,.5);return true}
    if(h.tip){const q=T.hold.get(f.id);if(q){q.x=f.x;q.y=f.y}h.moved=Math.max(h.moved,Math.hypot(f.x-f.sx,f.y-f.sy));return true}
    else if(Math.hypot(f.x-(h.px||f.x),f.y-(h.py||f.y))>14&&mode!=='mand'){h.slid=true;const p=N.win&&paneAt(f.x,f.y);if(p&&p!==h.last&&inWin(f.x,f.y)){h.last=p;ring(p)}}
    return false}
  function dropToy(f){const h=f.data;if(h.toy){const o=h.toy;o.held=null;const v=Math.hypot(f.vx,f.vy);
      if(h.sky){const sun=C.sun,moon=C.moon,tap=Math.hypot(f.x-f.sx,f.y-f.sy)<14;if(tap)swapSky();else if(Math.hypot(sun.x-moon.x,sun.y-moon.y)<sun.r*1.1){A.eclipse=420;sun.wow=moon.wow=420;cheerAll();fanfare();spark(sun.x,sun.y,30);for(const p of panes)if(Math.random()<.3)flash.push({p,t:R0(.5,1.6)});}}
      else if(h.fly){if(mode==='tree'){let b=null,bd=N.u*.12;for(const t of T.tips){const d=Math.hypot(t.x-f.x,t.y-f.y);if(d<bd){bd=d;b=t}}if(b){const k=tipOf(b.h);k.k=k.k==='lantern'?'nest':'lantern';k.g=0;k.s.kick(.35);sparkle();spark(b.x,b.y,10)}}}
      else{o.vx=clamp(f.vx,-22,22);o.vy=clamp(f.vy,-24,20);o.vr=o.vx*.02;if(v<5&&meets(o))loose=loose.filter(q=>q!==o)}
      h.toy=null;return true}
    if(h.rim!=null){spin.held=null;h.rim=null;return true}
    if(h.tip){T.hold.delete(f.id);const k=tipOf(h.tip);if(h.moved<14){nextTip(h.tip)}else{shake(Math.min(9,h.moved/14),h.tip);boing()}h.tip=null;return true}
    if(h.head&&Math.hypot(f.vx,f.vy)>5)spill(f.x,f.y,6,f.vx,f.vy);
    if(h.pane&&!h.slid&&Math.hypot(f.x-f.sx,f.y-f.sy)<14)ring(h.pane,true);
    return !!(h.poke&&mode==='mand')}
  /* sunflower seeds fly out and grow into flowers where they land */
  function spill(x,y,n,vx=0,vy=0){for(let i=0;i<n;i++)toss('gem-'+pick(['amber','gold','ruby']),x,y,vx*.6+R0(-4,4),vy*.6+R0(-7,-2),{seed:true,w:N.u*.042});tone(900,.08,'sine',.08);plink(1.4)}
  function sow(o){const pl=N.W/2,hw=cardW()/2+N.u*.05;let x=clamp(o.x,N.u*.06,N.W-N.u*.06);if(Math.abs(x-pl)<hw)x=pl+Math.sign(x-pl||1)*(hw+R0(0,30));grown.push({n:'grow-'+pick(['tulip','bell','daisy','star']),x,y:N.y0+(N.H-N.y0)*R0(.3,.75),g:0,h:N.u*R0(.17,.25),ph:Math.random()*6,s:art.spring(.12,.88)});if(grown.length>9)grown.shift();grown.sort((a,b)=>a.y-b.y);tone(400,.4,'sine',.1,0,900);chime(rint(2,7))}
  /* ============================================================ the tree ============================================================
     Branches are numbered like a family tree (1 = trunk, 2h and 2h+1 = the two that grow from h), so a branch keeps its shape, its
     bend and what hangs on it when a level is added. */
  const T={tips:[],tip:new Map(),bend:new Map(),hold:new Map(),g:0,scale:1,size:40,nodes:[]};
  const KINDS=['blossom-pink','blossom-white','blossom-blue','blossom-red','fruit-apple','fruit-pear','fruit-cherry','fruit-orange','fruit-plum','leaf-a','leaf-b','leaf-c'],CYCLE=['bud','blossom-pink','fruit-apple','blossom-blue','fruit-pear','lantern','blossom-white','fruit-cherry','nest','blossom-red','fruit-orange','leaf-b','fruit-plum','star'];
  let bloom=pick([['blossom-pink','blossom-white','fruit-cherry','bud'],['blossom-blue','fruit-plum','blossom-white','bud'],['fruit-orange','blossom-white','leaf-c','blossom-red'],['fruit-apple','fruit-pear','blossom-pink','bud'],['blossom-red','blossom-pink','fruit-apple','blossom-blue']]);
  function tipOf(h){let k=T.tip.get(h);if(!k){k={k:hash(h*3.7)<.9?bloom[Math.floor(hash(h*5.1)*bloom.length)]:pick(CYCLE),g:R0(-.5,0),s:art.spring(.16,.84),t:rint(500,3000)};T.tip.set(h,k)}return k}
  function nextTip(h){const k=tipOf(h);k.k=CYCLE[(CYCLE.indexOf(k.k)+1)%CYCLE.length];k.g=.3;k.s.kick(.4);chime(h%11);const t=T.tips.find(t=>t.h===h);if(t)spark(t.x,t.y,4)}
  function newTree(){bloom=shuffle(KINDS.slice()).slice(0,4);T.tip.clear();T.bend.clear();T.g=0;for(const b of birds)b.t=0;whoosh(true)}
  /* loose fruit falls when the tree is shaken */
  function shake(v,h){let n=0;for(const t of T.tips){const k=T.tip.get(t.h);if(!k||k.g<.9||!/fruit|star|nest/.test(k.k)||n>5)continue;let a=t.h;while(a>h)a>>=1;if(h&&a!==h>>1&&a!==h&&Math.random()>v*.05)continue;if(Math.random()<.35+v*.06){n++;toss(FRUIT[k.k]?k.k:'gem-gold',t.x,t.y,R0(-2,2)+(Math.random()-.5)*v,R0(-3,0));k.k='bud';k.g=0}}for(const b of birds)if(Math.random()<.7)b.t=0;for(const [,b] of T.bend)b.v+=R0(-.02,.02)*v}
  const BARK=['#7a3b1c','#8f4a20','#a55c26','#a8752c','#8f9a34','#6fae3c','#4fae4a','#3aa85a','#2fa56a','#2aa078','#279a80','#259488'];
  function drawTree(){const m=N.main,q=S.tree,H0=m.h*.27,bx=m.x,by=m.b-m.h*.085,th=q.ang*Math.PI/180;T.g=lerp(T.g,q.depth,calm?1:.09);if(q.depth-T.g<.01)T.g=q.depth;
    const wind=calm?0:Math.sin(frame*.022)*.028+Math.sin(frame*.051)*.012,deep=q.depth;
    const run=(emit)=>{let mx=1,top=1;const go=(h,x,y,len,ang,d)=>{const gr=clamp(T.g-d+1,0,1);if(gr<=0)return;const b=d<9&&T.bend.get(h);if(b)ang+=b.a;const l=len*(d===1?Math.max(.25,gr):gr),x2=x+Math.cos(ang)*l,y2=y-Math.sin(ang)*l;emit(h,x,y,x2,y2,d,ang,gr);mx=Math.max(mx,Math.abs(x2-bx));top=Math.max(top,by-y2);if(d>=deep)return;
        const j=(hash(h)-.5)*.25;go(h*2,x2,y2,len*q.ratio*(.9+hash(h*2)*.2),ang+th+j+wind*(1+d*.2),d+1);go(h*2+1,x2,y2,len*q.ratio*(.9+hash(h*2+1)*.2),ang-th+j+wind*(1+d*.2),d+1)};go(1,bx,by,H0*T.scale,Math.PI/2,1);return[mx,top]};
    const lv=[...Array(deep+1)].map(()=>[]),tips=[],nodes=[];const at=new Map();const [mx,top]=run((h,x,y,x2,y2,d,ang,gr)=>{lv[d].push(x,y,x2,y2);if(d<9)at.set(h,[x,y,ang]);if(d===deep)tips.push({h,x:x2,y:y2,a:ang,gr});else if(d<7)nodes.push(x2,y2,d);if(d>=deep-2&&d>2&&deep<9)nodes.lf=(nodes.lf||[]).concat([[h,(x+x2)/2,(y+y2)/2,ang,gr]])});
    /* keep the whole tree inside the window (measured when nobody is pulling it) */
    if(!T.hold.size){const want=clamp(T.scale*Math.min((m.w*.445)/mx,(m.h*.8)/top),.2,q.depth<4?1.5:1.25);T.scale=lerp(T.scale,Math.min(want,[0,1.9,1.5,1.35][q.depth]||1.2),.12)}
    /* pulled branches follow the finger, then spring back */
    for(const [,hd] of T.hold){let a=hd.h;while(a>511)a>>=1;const t=tips.find(t=>t.h===hd.h);if(!t)continue;while(a>=1){const n=at.get(a);if(n){let w=Math.atan2(-(hd.y-n[1]),hd.x-n[0])-Math.atan2(-(t.y-n[1]),t.x-n[0]);if(w>Math.PI)w-=TAU;if(w<-Math.PI)w+=TAU;const b=T.bend.get(a)||{a:0,v:0},lim=a===1?.22:a<4?.5:.95;const want=clamp(b.a+w*(a===1?.05:.22),-lim,lim);b.v=(want-b.a)*.5;b.a=want;T.bend.set(a,b)}a>>=1}}
    for(const [k,b] of T.bend){let on=false;for(const [,hd] of T.hold){let a=hd.h;while(a>k)a>>=1;if(a===k)on=true}if(!on){b.v+=-b.a*.09;b.v*=.92;b.a+=b.v;if(Math.abs(b.a)+Math.abs(b.v)<.0005)T.bend.delete(k)}}
    /* branches: lead, coloured glass, a line of light; one stroke per level */
    const base=N.u*.05*Math.min(1.3,T.scale+.1),wd=d=>Math.max(1.3,base*Math.pow(deep>8?.68:.72,d-1));ctx.lineCap='round';ctx.lineJoin='round';
    const path=a=>{ctx.beginPath();for(let i=0;i<a.length;i+=4){ctx.moveTo(a[i],a[i+1]);ctx.lineTo(a[i+2],a[i+3])}};
    for(let d=deep;d>=2;d--){if(!lv[d].length)continue;path(lv[d]);ctx.strokeStyle='#17151f';ctx.lineWidth=wd(d)+(d>8?1.5:clamp(N.u*.014,4,9));ctx.stroke()}
    /* the trunk is broad at the foot and made of short panes */
    const tk=(a,g0)=>{const [x0,y0,x1,y1]=lv[1],w0=wd(1)/2+g0,n=5,p=[];for(let s=0;s<=6;s++){const u=s/6;p.push([x0+(x1-x0)*u-(w0+base*1.05*Math.pow(1-u,3.2)),y0+(y1-y0)*u+(s?0:g0*.6)])}for(let s=6;s>=0;s--){const u=s/6;p.push([x0+(x1-x0)*u+(w0+base*.9*Math.pow(1-u,2.8)),y0+(y1-y0)*u+(s?0:g0*.6)])}return p};
    if(lv[1].length){ctx.fillStyle='#17151f';ctx.beginPath();trace(ctx,tk(0,clamp(N.u*.007,2,4.5)));ctx.fill()}
    for(let d=deep;d>=1;d--){if(!lv[d].length)continue;if(d===1){const p=tk(0,0),n=p.length/2;for(let s=0;s<n-1;s++){ctx.fillStyle=['#7a3b1c','#a55c26','#8f4a20','#b86a2c','#8f4a20','#a55c26'][s];ctx.beginPath();trace(ctx,[p[s],p[s+1],p[p.length-2-s],p[p.length-1-s]]);ctx.fill()}ctx.fillStyle='rgba(255,226,150,.5)';ctx.beginPath();trace(ctx,[p[0],p[2],p[6],[p[6][0]+base*.28,p[6][1]],[p[2][0]+base*.3,p[2][1]],[p[0][0]+base*.5,p[0][1]]]);ctx.fill();ctx.strokeStyle='#17151f';ctx.lineWidth=clamp(N.u*.006,2,4);ctx.beginPath();for(let s=1;s<n-1;s+=1){const k=s%2?base*.12:-base*.12;ctx.moveTo(p[s][0],p[s][1]+k);ctx.lineTo(p[p.length-1-s][0],p[s][1]-k)}ctx.stroke();continue}
      const c=BARK[Math.min(11,d>deep-2&&deep>2?Math.max(5,d+2):d-1)];path(lv[d]);ctx.strokeStyle=c;ctx.lineWidth=wd(d);ctx.stroke();if(wd(d)>3){ctx.strokeStyle=mixc(c,'#ffe9a0',.55);ctx.lineWidth=wd(d)*.3;ctx.save();ctx.translate(-wd(d)*.16,-wd(d)*.1);ctx.stroke();ctx.restore()}}
    /* a lead line across every thick branch, and a joint where branches meet */
    ctx.strokeStyle='#17151f';ctx.lineWidth=clamp(N.u*.005,1.6,3.4);ctx.beginPath();for(let d=2;d<=deep;d++){const w=wd(d)/2;if(w<4)break;const a=lv[d];for(let i=0;i<a.length;i+=4){const dx=a[i+2]-a[i],dy=a[i+3]-a[i+1],l=Math.hypot(dx,dy)||1;for(const u of l>70?[.36,.68]:[.52]){const x=a[i]+dx*u,y=a[i+1]+dy*u;ctx.moveTo(x-dy/l*w,y+dx/l*w);ctx.lineTo(x+dy/l*w,y-dx/l*w)}}}ctx.stroke();
    ctx.fillStyle='#17151f';ctx.beginPath();for(let i=0;i<nodes.length;i+=3){const r=wd(nodes[i+2])*.52+1.5;ctx.moveTo(nodes[i]+r,nodes[i+1]);ctx.arc(nodes[i],nodes[i+1],r,0,7)}ctx.fill();ctx.fillStyle='#ffd23e';ctx.beginPath();for(let i=0;i<nodes.length;i+=3){const r=wd(nodes[i+2])*.27;ctx.moveTo(nodes[i]+r,nodes[i+1]);ctx.arc(nodes[i],nodes[i+1],r,0,7)}ctx.fill();
    /* leaves on the young wood, then what hangs on the tips */
    const n=2**(deep-1),sz=N.u*({1:.34,2:.27,3:.21,4:.165,5:.125,6:.092,7:.066,8:.046,9:.032}[deep]||.02);T.size=sz;T.tips=tips;
    if(nodes.lf&&nodes.lf.length<200)for(const [h,x,y,a,gr] of nodes.lf){const sd=h%2?1:-1,w=clamp(sz*.62,8,N.u*.075)*(.8+hash(h*9)*.4)*gr;D('leaf-'+'aab'[h%3],x,y,w,{ay:.96,rot:Math.PI/2-a+sd*(.95+hash(h*7)*.35)+Math.sin(frame*.03+h)*.06})}
    if(deep>9){for(const t of tips)D('gem-'+['rose','gold','ruby','teal'][t.h%4],t.x,t.y,sz*1.1);return}
    for(const t of tips){const k=tipOf(t.h);if(k.g<1&&t.gr>.6)k.g=Math.min(1,k.g+(calm?1:.035));if(k.g<=0)continue;if(--k.t<0){k.t=rint(900,3000);if(k.k==='bud'){k.k=pick(bloom.filter(b=>b!=='bud'));k.g=.5}}
      const sp=k.s.step(),e=k.g<1?1+Math.sin(k.g*Math.PI)*.25:1,w=sz*k.g*e,hang=/fruit|lantern/.test(k.k),sw=Math.sin(frame*.035+t.h)*.09;
      if(k.k==='lantern'){ctx.globalCompositeOperation='lighter';D('halo',t.x,t.y+w*.5,w*2.6,{alpha:.5+.12*Math.sin(frame*.09+t.h)+A.night*.3});ctx.globalCompositeOperation='source-over'}
      if(hang)D(k.k,t.x,t.y-w*.05,w*(k.k==='lantern'?.8:.92),{ay:0,rot:sw,sx:1+sp,sy:1-sp});else if(k.k==='bud'||/leaf/.test(k.k))D(k.k,t.x,t.y,w*(k.k==='leaf-b'?.95:.62),{ay:.94,rot:Math.PI/2-t.a+sw,sx:1+sp,sy:1-sp});else D(k.k,t.x,t.y,w*1.12,{rot:k.k==='nest'?0:sw*2+t.h,sx:1+sp,sy:1+sp})}}
  /* ============================================================ the rose window (spirograph) ============================================================ */
  const spin={a:0,v:0,held:null,peg:0};let roseR=0,roseDone=false,fill=0;
  function spiroGeo(){const m=N.main;N.rx=m.x;N.rr=Math.min(m.w*.43,m.h*.425);N.ry=m.t+m.h*.515;return N.rr*.86}
  function drawSpiro(){const q=S.spiro,R=spiroGeo(),px=Math.max(1,Math.round(R*2*dims.d));
    if(ink.width!==px||roseR!==px){ink.width=ink.height=rose.width=rose.height=px;ictx=ink.getContext('2d');roseR=px;q.t=0}
    const sc=R*.95/(Math.abs(q.R-q.r)+q.d+4),k=(q.R-q.r)/q.r,Pt=t=>[R+((q.R-q.r)*Math.cos(t)+q.d*Math.cos(k*t))*sc,R+((q.R-q.r)*Math.sin(t)-q.d*Math.sin(k*t))*sc],loops=q.r/gcd(q.R,q.r),tmax=TAU*loops;
    if(q.t===0){roseDone=false;fill=0;ictx.setTransform(1,0,0,1,0,0);ictx.clearRect(0,0,px,px)}
    ictx.setTransform(dims.d,0,0,dims.d,0,0);ictx.lineCap='butt';ictx.lineJoin='round';const wd=clamp(R*(loops>12?.012:loops>5?.02:.034),2,12);
    for(let s=0;s<14&&q.t<tmax&&!q.hold;s++){const nt=Math.min(tmax+.02,q.t+.03),a=Pt(q.t-.03),b=Pt(q.t),c=Pt(nt),ln=()=>{ictx.beginPath();ictx.moveTo(...a);ictx.lineTo(...b);ictx.lineTo(...c);ictx.stroke()};ictx.strokeStyle='#17151f';ictx.lineWidth=wd*1.75;ln();ictx.strokeStyle=`hsl(${(q.t*12)%360},88%,60%)`;ictx.lineWidth=wd;ln();ictx.strokeStyle=`hsl(${(q.t*12)%360},95%,86%)`;ictx.lineWidth=wd*.3;ln();q.t=nt}
    /* when the line comes back to its start the panes between the ribbons fill with colour */
    if(q.t>=tmax&&!roseDone){roseDone=true;fill=0;const c=rose.getContext('2d');c.setTransform(dims.d,0,0,dims.d,0,0);c.clearRect(0,0,R*2,R*2);const pal=pick([['#d3202f','#ffd23e','#1f57d6','#4aa8ee','#7b3fd0'],['#1f57d6','#f0608a','#ffd23e','#12a5a6','#d3202f'],['#0f9d58','#ffd23e','#f06a1d','#d3202f','#1f57d6'],['#7b3fd0','#4aa8ee','#f7a51c','#f0608a','#12a5a6']]);
      const star=()=>{c.beginPath();const st=loops>20?.09:.045;for(let t=0;t<tmax;t+=st){const p=Pt(t);t?c.lineTo(...p):c.moveTo(...p)}c.closePath()};
      /* rings and wedges: one set of colours inside the ribbons, another outside, so the star turns into a rose */
      const kp=q.R/gcd(q.R,q.r),wn=clamp(kp*2*Math.max(1,Math.round(10/kp)),8,48),rr=[.2,.42,.62,.82,1.02],off=-Math.PI/wn;
      for(let pass=0;pass<2;pass++){c.save();c.beginPath();c.arc(R,R,R,0,7);c.clip();if(pass){star();c.clip('evenodd')}
        for(let i=4;i>=0;i--){const r=R*rr[i];for(let w=0;w<2;w++){const col=pal[(i*2+w*2+pass*3)%5],g2=c.createRadialGradient(R,R,r*.5,R,R,r);g2.addColorStop(0,mixc(col,'#ffffff',pass?.45:.12));g2.addColorStop(1,mixc(col,'#12082e',pass?.02:.3));c.fillStyle=g2;c.beginPath();if(i===0)c.arc(R,R,r,0,7);else for(let s=w;s<wn;s+=2){c.moveTo(R,R);c.arc(R,R,r,off+s*TAU/wn,off+(s+1)*TAU/wn);c.closePath()}c.fill()}}c.restore()}
      c.beginPath();for(let s=0;s<wn;s++){const a=off+s*TAU/wn;c.moveTo(R+Math.cos(a)*R*.82,R+Math.sin(a)*R*.82);c.lineTo(R+Math.cos(a)*R,R+Math.sin(a)*R)}lead(c,Math.max(2,wd*.4));
      c.save();c.beginPath();c.arc(R,R,R,0,7);c.clip();c.globalCompositeOperation='overlay';art.draw(c,'art','tx-glass',R,R,R*2.1,{alpha:.45,rot:.7});c.restore();c.beginPath();for(const r of [.42,.82]){c.moveTo(R+R*r,R);c.arc(R,R,R*r,0,7)}lead(c,Math.max(2,wd*.4))}
    if(roseDone&&fill<1)fill=Math.min(1,fill+(calm?1:.028));
    /* spin it by the rim */
    if(!spin.held){spin.a+=spin.v;spin.v*=.985}const peg=Math.floor(spin.a/(TAU/16));if(peg!==spin.peg){spin.peg=peg;if(Math.abs(spin.v)>.004)tone(PENTA[((peg%11)+11)%11]*.75,.25,'sine',.07);if(Math.abs(spin.v)>.12)spark(N.rx+R0(-1,1)*R,N.ry+R0(-1,1)*R,2)}
    const x=N.rx,y=N.ry,e=A.app;ctx.save();ctx.translate(x,y);ctx.scale(e,e);ctx.rotate(spin.a);
    ctx.fillStyle='#17151f';ctx.beginPath();ctx.arc(0,0,N.rr*1.09,0,7);ctx.fill();ctx.fillStyle='#d9a441';ctx.beginPath();ctx.arc(0,0,N.rr*1.07,0,7);ctx.fill();ctx.fillStyle='#8a5a1c';ctx.beginPath();ctx.arc(0,0,N.rr*.95,0,7);ctx.fill();ctx.fillStyle='#fff0b8';ctx.lineWidth=2;ctx.strokeStyle='#fff0b8';ctx.beginPath();ctx.arc(0,0,N.rr*1.045,0,7);ctx.stroke();
    for(let i=0;i<16;i++){const a=i*TAU/16;D('gem-'+GEMS[i%8],Math.cos(a)*N.rr*.985,Math.sin(a)*N.rr*.985,N.rr*.17,{rot:a})}
    ctx.fillStyle='#17151f';ctx.beginPath();ctx.arc(0,0,R+3,0,7);ctx.fill();ctx.fillStyle='#1b2468';ctx.beginPath();ctx.arc(0,0,R-1,0,7);ctx.fill();
    if(fill>0){ctx.save();ctx.beginPath();ctx.arc(0,0,(R-1)*fill,0,7);ctx.clip();ctx.drawImage(rose,-R,-R,R*2,R*2);ctx.restore()}
    ctx.drawImage(ink,-R,-R,R*2,R*2);
    if(q.t<tmax){const gx=(q.R-q.r)*Math.cos(q.t)*sc,gy=(q.R-q.r)*Math.sin(q.t)*sc,p=Pt(q.t);D('cog',gx,gy,q.r*sc*2.08,{rot:-k*q.t,alpha:.93});ctx.lineCap='round';ctx.strokeStyle='#17151f';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(p[0]-R,p[1]-R);ctx.stroke();ctx.strokeStyle='#ffe08a';ctx.lineWidth=4;ctx.stroke();D('gem-gold',p[0]-R,p[1]-R,30)}ctx.restore()}
  /* ============================================================ the sunflower ============================================================ */
  let flowerKey='',headKey='';const flower=art.spring(.12,.88);
  function drawSun(){const m=N.main,q=S.sun,R=Math.min(m.w*.27,m.h*.27);N.rr=R;N.rx=m.x;N.ry=m.t+m.h*.44;const c=R*.97/Math.sqrt(q.n),key=[q.a.toFixed(2),q.n,Math.round(R)].join();
    if(key!==flowerKey){flowerKey=key;const o=sized(flowerC,R*2.1,R*2.1),C0=R*1.05;o.clearRect(0,0,R*2.1,R*2.1);o.fillStyle='#2a1410';o.beginPath();o.arc(C0,C0,R*1.03,0,7);o.fill();const a=q.a*Math.PI/180,sz=Math.max(3.4,c*1.78),zone=[['emerald','teal','emerald'],['ruby','ruby','violet'],['amber','ruby','amber'],['gold','amber','gold']];
      for(let n=1;n<=q.n;n++){const r=c*Math.sqrt(n),t=n*a,z=Math.min(3,Math.floor(Math.sqrt(n/q.n)*4.2)),w=sz*(.82+.2*r/R);art.draw(o,'art','gem-'+zone[z][n%3],C0+r*Math.cos(t),C0+r*Math.sin(t),w,{rot:t})}}
    const s=flower.step(),e=A.app,sway=calm?0:Math.sin(frame*.02)*.03,bx=m.x,by=m.b-m.h*.06;
    ctx.lineCap='round';ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+sway*200,(by+N.ry)/2,N.rx,N.ry);ctx.strokeStyle='#17151f';ctx.lineWidth=N.u*.056;ctx.stroke();ctx.strokeStyle='#0f9d58';ctx.lineWidth=N.u*.04;ctx.stroke();ctx.strokeStyle='#9be08a';ctx.lineWidth=N.u*.01;ctx.stroke();
    const lw=N.u*.3;D('bigleaf',bx,by-m.h*.1,lw,{ax:0,ay:.6,rot:-.35+sway*2});D('bigleaf',bx,by-m.h*.06,lw*.92,{ax:0,ay:.6,rot:-.3-sway*2,flip:true});
    /* the flower head has its own sheet, painted again every third frame while it only sways, every frame while it bounces or a finger changes it */
    const fd=dims.d,hR=Math.ceil(R*1.8*fd),fx=Math.round(N.rx*fd)-hR,fy=Math.round(N.ry*fd)-hR,fk=[flowerKey,hR].join(),fresh=headC.width!==hR*2;if(fresh||frame%3===1||e<1||Math.abs(s)>.002||fk!==headKey){headKey=fk;const c=headC.getContext('2d');if(fresh)headC.width=headC.height=hR*2;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,hR*2,hR*2);
      c.setTransform(fd,0,0,fd,hR,hR);c.rotate(sway);c.scale(e*(1+s),e*(1-s));for(const [k,ln,off] of [[20,.98,.5],[20,.86,0]])for(let i=0;i<k;i++)art.draw(c,'art','petal',0,0,R*.36,{ay:1+.9*(1-.05*(i%3)),h:R*ln*.92,rot:(i+off)/k*TAU+Math.sin(frame*.025+i)*.02});
      c.strokeStyle='#17151f';c.lineWidth=N.u*.014;c.beginPath();c.arc(0,0,R*1.02,0,7);c.stroke();c.drawImage(flowerC,-R*1.05,-R*1.05,R*2.1,R*2.1)}
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(headC,fx,fy);ctx.setTransform(fd,0,0,fd,0,0);
    ctx.save();ctx.translate(N.rx,N.ry);ctx.rotate(sway);ctx.scale(e*(1+s),e*(1-s));
    ctx.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const n=1+Math.floor(hash(Math.floor(frame/26+i*.6)*7+i)*q.n),r=c*Math.sqrt(n),t=n*q.a*Math.PI/180,u=((frame/26+i*.6)%1);D('halo',r*Math.cos(t),r*Math.sin(t),R*.3,{alpha:Math.sin(u*Math.PI)*.8})}ctx.globalCompositeOperation='source-over';ctx.restore()}
  /* ============================================================ Mandelbrot in jewel panes ============================================================ */
  const mcv=document.createElement('canvas');let mrow=0,mres=4;const mctx=mcv.getContext('2d',{willReadFrequently:true});
  const MP=['#7b3fd0','#1f57d6','#4aa8ee','#12a5a6','#0f9d58','#ffd23e','#f06a1d','#d3202f','#f0608a','#7b3fd0'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));let mup=new Int32Array(1);
  function drawMand(){const W=dims.w,H=dims.h,q=S.mand;
    if(q.dirty){mres=6;mrow=0;q.dirty=false;mcv.width=Math.ceil(W/mres);mcv.height=Math.ceil(H/mres);mup=new Int32Array(mcv.width+2)}
    const mc=mctx,w=mcv.width,h=mcv.height,sc=q.span/Math.min(W,H),t0=performance.now();
    if(mrow<h){const img=mc.getImageData(0,0,w,h),d=img.data;
      while(mrow<h&&performance.now()-t0<12){const cy=q.cy-(mrow*mres-H/2)*sc;let l1=-9,l2=-9;for(let x=0;x<w;x++){const cx=q.cx+(x*mres-W/2)*sc;let zx=0,zy=0,n=0;while(n<q.it&&zx*zx+zy*zy<16){const t=zx*zx-zy*zy+cx;zy=2*zx*zy+cy;zx=t;n++}
          const o=(mrow*w+x)*4;let bd=-1;if(n>=q.it){d[o]=26;d[o+1]=18;d[o+2]=48}else{const v=n+1-Math.log2(Math.log2(zx*zx+zy*zy)||1);bd=Math.floor(v);const f=v-bd,c=MP[((bd%10)+10)%10],k=.62+.42*Math.sin(f*Math.PI),l=26*Math.sin(f*Math.PI);d[o]=Math.min(255,c[0]*k+l);d[o+1]=Math.min(255,c[1]*k+l);d[o+2]=Math.min(255,c[2]*k+l)}
          /* lead between two panes, only where the panes are wide enough to see */
          if(mres<4&&((l1!==bd&&l1===l2)||(mup[x]!==bd&&mrow>0&&mup[x+1]===mup[x]))){d[o]=23;d[o+1]=21;d[o+2]=31}l2=l1;l1=bd;mup[x]=bd;d[o+3]=255}mrow++}
      mc.putImageData(img,0,0);if(mrow>=h&&mres>2){mres=mres===6?3:2;if(mres<=3){const old=document.createElement('canvas');old.width=w;old.height=h;old.getContext('2d').drawImage(mcv,0,0);mcv.width=Math.ceil(W/mres);mcv.height=Math.ceil(H/mres);mcv.getContext('2d').drawImage(old,0,0,mcv.width,mcv.height);mup=new Int32Array(mcv.width+2);mrow=0}}}
    ctx.save();ctx.beginPath();trace(ctx,archPts(N.main,N.main.bw));ctx.clip();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=A.app;ctx.drawImage(mcv,0,0,W,H);ctx.globalCompositeOperation='overlay';D('tx-glass',N.main.x,N.main.t+N.main.h/2,N.main.w,{h:N.main.h,alpha:.42});ctx.globalCompositeOperation='source-over';
    if(q.tap){const orb=orbit(q.tap[0],q.tap[1]),pt=orb.pts.slice(0,40).map(([x,y])=>[W/2+(x-q.cx)/sc,H/2-(y-q.cy)/sc]);ctx.lineJoin='round';ctx.beginPath();trace(ctx,pt,false);lead(ctx,6);ctx.beginPath();trace(ctx,pt,false);ctx.strokeStyle='#fff6dc';ctx.lineWidth=2.5;ctx.stroke();pt.slice(0,14).forEach(([x,y],i)=>D('gem-'+GEMS[i%8],x,y,15));D('gem-gold',W/2+(q.tap[0]-q.cx)/sc,H/2-(q.tap[1]-q.cy)/sc,30)}ctx.restore()}
  /* ============================================================ every frame ============================================================ */
  function drawFolk(){const m=N.main,l=N.win[1],r=N.win[2],fr=frame;
    /* sun and moon: the one on duty is up, the other naps lower down in its cap */
    for(const [k,on] of [['sun',1-A.night],['moon',A.night]]){const s=C[k],up=on,hx=lerp(N.lowX,C.sun.hx,up),hy=lerp(N.lowY,C.sun.hy,up)+Math.sin(fr*.018+(k==='sun'?0:2))*3;if(s.x==null){s.x=hx;s.y=hy}if(A.eclipse>40&&k==='moon'&&!s.held){s.x=lerp(s.x,C.sun.x+Math.sin(fr*.03)*C.sun.r*.25,.15);s.y=lerp(s.y,C.sun.y,.15)}else if(!s.held){s.x=lerp(s.x,hx,.07);s.y=lerp(s.y,hy,.07)}s.k=lerp(s.k||(.5+up*.5),s.held||A.eclipse>40?.95:.5+up*.5,.08);if(s.wow>0)s.wow--}
    ctx.save();
    /* fish in the brook under the peacock */
    const wt=l.b-l.h*.17;for(const q of C.fish){q.u+=q.d*.0011*(calm?.3:1);if(q.u>.92||q.u<.08)q.d*=-1,q.u=clamp(q.u,.08,.92);q.x=l.x-l.w/2+l.w*q.u;const j=q.jump?Math.sin(q.jump*Math.PI)*l.h*.2:0;if(q.jump){q.jump-=.022;if(q.jump<=0){q.jump=0;noise(.12,1800,1,.06);spark(q.x,wt,4,'cobalt')}}q.y=wt+(l.b-l.bw-wt)*q.y0-j;const sp=q.s.step();D('fish-'+q.n,q.x,q.y,Math.min(58,l.w*.26),{flip:q.d<0,rot:(j?-.5*(q.jump-.5)*-2:Math.sin(fr*.06+q.y0*9)*.08)*q.d,sx:1+sp,sy:1-sp});eye(q.x+q.d*Math.min(58,l.w*.26)*.31,q.y-3,3)}
    /* peacock */
    {const p=C.peacock,sp=p.s.step();if(p.mood>0)p.mood--;else if(Math.random()<.002)p.to=p.to>.6?.55:1;p.fan=lerp(p.fan,p.to,.09);const L=Math.min(l.w*.5,l.h*.44),n=11,bw=p.w,bh=bw*1.62,py=p.y-bh*.42;
      /* the tail has its own sheet: painted again every third frame while it only shivers, every frame while it opens or shuts */
      const fd=dims.d,fw=Math.ceil(L*2.24*fd),fh=Math.ceil(L*1.6*fd),fresh=fanC.width!==fw||fanC.height!==fh;if(fresh||fr%3===0||Math.abs(p.to-p.fan)>.004||p.mood>0){const c=fanC.getContext('2d');if(fresh){fanC.width=fw;fanC.height=fh}c.setTransform(fd,0,0,fd,0,0);c.clearRect(0,0,L*2.3,L*1.7);
        for(const row of [0,1])for(let i=0;i<n-row;i++){const u=(i+row*.5)/(n-1)*2-1;art.draw(c,'art','plume-'+(row?p.plume:p.plume==='teal'?'teal':p.plume),L*1.12,L*1.14,L*(row?.27:.32),{ay:.985,h:L*(row?.78:1.03)*(.8+.2*p.fan),rot:u*1.62*p.fan+Math.sin(fr*.03+i)*.015*(1+p.mood*.05)})}}
      ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(fanC,Math.round((p.x-L*1.12)*fd),Math.round((py-L*1.14)*fd));ctx.setTransform(fd,0,0,fd,0,0);
      const hx=p.x+Math.sin(fr*.025)*1.5;D('crest',hx,p.y-bh*(.95+sp),bw*.62,{ay:.95,rot:Math.sin(fr*.04)*.06});D('peacock',p.x,p.y,bw,{ay:.985,sx:1-sp*.6,sy:1+sp+Math.sin(fr*.04)*.008});const ek=bw/260;for(const ex of [108,152])eye(p.x+(ex-130)*ek,p.y-bh*(1+sp)*(1-58/414),15*ek,{shut:fr%260<8})}
    /* fox and snail live on the hill */
    if(mode!=='mand'){const f=C.fox,sp=f.s.step(),e=.55;if(f.mood>0&&--f.mood===0)f.state='sit';if(f.state==='sit'&&Math.random()<.0006&&!A.nightTo)f.state='doze';if(f.state==='doze'){D('fox-doze',f.x,f.y,f.w*1.02,{ay:.96,sx:1-sp,sy:1+sp+Math.sin(fr*.03)*.02});if(fr%80===0)P.add({key:'art',name:'gem-cobalt',x:f.x-f.w*.3,y:f.y-f.w*.45,vx:.3,vy:-.7,life:70,size:7,grow:.1})}
      else{const h=f.state==='joy'?Math.abs(Math.sin(fr*.16))*f.w*.12:0;D(f.state==='joy'?'fox-joy':'fox',f.x,f.y-h,f.w,{ay:.97,sx:1-sp,sy:1+sp+Math.sin(fr*.045)*.01});if(f.state!=='joy'){const k=f.w/330,hh=f.w*356/330;for(const ex of [92,176])eye(f.x+(ex-165)*k,f.y-h-hh*(1+sp)*(.97-124/356),18*k,{shut:(fr+90)%230<8})}}
      const s=C.snail;if(s.hide>0)s.hide--;else s.u+=s.dir*.00022;if(s.u>.62||s.u<.05)s.dir*=-1,s.u=clamp(s.u,.05,.62);s.x=m.x-m.w/2+m.w*s.u;const sw=N.u*.12,q=s.s.step();D('snail',s.x,s.y,sw*(s.hide>0?.86:1),{ay:.95,flip:s.dir<0,sx:1+q+Math.sin(fr*.07)*.03,sy:1-q});const sk=sw/220;if(!(s.hide>0))for(const [ex,ey] of [[168,32],[206,40]])eye(s.x+s.dir*(ex-110)*sk,s.y-(152-ey)*sk,11*sk)}
    /* owl */
    {const o=C.owl,sp=o.s.step();if(o.mood>0)o.mood--;const awake=A.night>.5||o.mood>0;ctx.strokeStyle='#17151f';ctx.lineCap='round';ctx.lineWidth=o.w*.13;ctx.beginPath();ctx.moveTo(r.x+r.w/2,o.y-1);ctx.lineTo(o.x-o.w*.75,o.y+4);ctx.stroke();ctx.strokeStyle='#a55c26';ctx.lineWidth=o.w*.07;ctx.stroke();if(o.tw){o.tw-=.02;if(o.tw<0)o.tw=0}
      D(awake?'owl':'owl-doze',o.x,o.y,o.w,{ay:.955,sx:(1-sp)*(o.tw?Math.cos(o.tw*TAU):1),sy:1+sp+Math.sin(fr*.035)*.01});if(awake&&!o.tw){const k=o.w/220,hh=o.w*280/220;for(const ex of [76,144])eye(o.x+(ex-110)*k,o.y-hh*(1+sp)*(.955-88/280),18*k,{shut:(fr+40)%190<7})}}
    ctx.restore()}
  function drawSkyFolk(){const fr=frame;for(const k of A.night>.5||A.eclipse>40?['sun','moon']:['moon','sun']){const s=C[k],R=s.r*s.k,sp=s.s.step(),on=k==='sun'?1-A.night:A.night,up=on>.5||s.held||s.wow>0;
      ctx.globalCompositeOperation='lighter';D('halo',s.x,s.y,R*(up?4.2:2.4),{alpha:(up?.5:.2)*(A.eclipse?1.4:1)});ctx.globalCompositeOperation='source-over';
      if(k==='sun'){s.spin+=.0025+(s.wow>0?.05:0)+(s.held?.03:0);if(up)D('sunrays',s.x,s.y,R*2.35*(1+Math.sin(fr*.04)*.02+Math.abs(sp)),{rot:s.spin});D(s.wow>0||s.held?'sun-wow':up?'sun':'sun-doze',s.x,s.y,R*1.42,{sx:1+sp,sy:1-sp});if(up){const q=R*1.42/300,w=s.wow>0||s.held;for(const ex of [104,196])eye(s.x+(ex-150)*q,s.y+((w?130:136)-150)*q,(w?26:22)*q,{shut:!w&&(fr+20)%210<8})}}
      else{D(up?'moon':'moon-doze',s.x,s.y,R*1.7,{sx:1+sp,sy:1-sp,rot:Math.sin(fr*.02)*.04});const q=R*1.7/300;if(up)eye(s.x,s.y+(130-155)*q,17*q,{shut:(fr+60)%240<8});if(!up)D('nightcap',s.x-R*.18,s.y-R*.78,R*1.05,{rot:-.18})}
      if(!up&&fr%90===(k==='sun'?0:40))P.add({key:'art',name:'star',x:s.x+R*.5,y:s.y-R*.6,vx:.35,vy:-.7,life:80,size:9,grow:.1,alpha:.9})}}
  function drawFlyers(){const m=N.main,fr=frame,sz=clamp(N.u*.105,34,84);
    /* birds sit on the tips, or on the carved stone when there is no tree */
    birds.forEach((b,i)=>{const tree=mode==='tree'&&T.tips.length&&S.tree.depth<8;let tx,ty;b.on=b.on%Math.max(1,T.tips.length);if(tree){const t=T.tips[b.on];tx=t.x;ty=t.y-T.size*.34}else{const u=[.1,.24,.68][i];tx=m.x+(u-.5)*m.w;ty=mode==='mand'?N.fl+4:m.b-m.h*(.15+.02*i)}
      if(--b.t<0){b.t=rint(260,800);b.on=rint(0,Math.max(0,T.tips.length-1));b.off=70}if(b.off>0){b.off--;tx=m.x+Math.sin(fr*.05+i*2)*m.w*.34;ty=m.t+m.h*(.22+.08*Math.cos(fr*.07+i))}
      const d=Math.hypot(tx-b.x,ty-b.y),fly=d>16||b.off>0;b.fly=fly;const k=fly?Math.min(.12,7/Math.max(1,d)):.35;if(fly&&Math.abs(tx-b.x)>3)b.flip=tx<b.x;b.x=lerp(b.x,tx,k);b.y=lerp(b.y,ty,k)-(fly?Math.sin(fr*.3+i)*1.2:0);const sp=b.s.step(),fl=fly&&Math.sin(fr*.55+i)>0;
      D('bird-'+b.c+(fl?'-fly':''),b.x,b.y,sz*(fl?1.16:1),{flip:b.flip,ay:fly?.6:.95,sx:1+sp,sy:1-sp+(fly?0:Math.sin(fr*.06+i)*.02)});const q=sz/160,hh=sz*140/160;eye(b.x+(b.flip?-1:1)*((fl?128/190*1.16:94/160)-(fl?.58:.5))*sz,b.y-hh*((fly?.6:.95)-46/140)+(fl?hh*.12:0),10*q,{shut:!fly&&(fr+i*70)%180<7})});
    for(const f of flies){f.a+=.013*f.sp;if(!f.held){const tx=m.x+Math.sin(f.a*.9+f.sp*5)*m.w*.36+m.w*.04,ty=m.t+m.h*(.27+.16*Math.sin(f.a*1.7+f.sp*3));f.x=lerp(f.x,tx,.03);f.y=lerp(f.y,ty,.03)}const w=sz*.56,fp=.35+.65*Math.abs(Math.sin(fr*(f.held?.5:.17)*f.sp+f.sp*9)),an=Math.sin(f.a*2)*.3;
      if(A.night>.05){ctx.globalCompositeOperation='lighter';D('halo',f.x,f.y,w*3.6,{alpha:A.night*(.4+.3*Math.sin(fr*.08+f.sp*8))});ctx.globalCompositeOperation='source-over'}
      ctx.save();ctx.translate(f.x,f.y);ctx.rotate(an);for(const s of [-1,1])D('wing-'+f.c,0,0,w,{ax:.05,flip:s<0,sx:fp});D('flybody',0,w*.04,w*.4);ctx.restore()}
    if(mode!=='mand'){bee.a+=.02;let tx,ty;if(mode==='sun'){const R=N.rr*(bee.loop?1.5:1.18);tx=N.rx+Math.cos(bee.a*.7)*R;ty=N.ry+Math.sin(bee.a*.7)*R*.95}else{tx=m.x+Math.sin(bee.a*.5)*m.w*.33;ty=m.t+m.h*(.55+.12*Math.sin(bee.a*.9))}
      if(bee.loop){bee.loop-=.012;tx+=Math.cos(bee.loop*25)*60;ty+=Math.sin(bee.loop*25)*60;if(bee.loop<=0)bee.loop=0}const ox=bee.x;bee.x=lerp(bee.x,tx,.08);bee.y=lerp(bee.y,ty+Math.sin(fr*.4)*2,.08);if(Math.abs(bee.x-ox)>.25)bee.flip=bee.x<ox;D('bee',bee.x,bee.y,sz*.74,{flip:bee.flip,rot:Math.sin(fr*.3)*.05});eye(bee.x+(bee.flip?-1:1)*sz*.25,bee.y+sz*.08,4)}}
  function drawFloor(){const {W,H,y0}=N,fr=frame;
    /* the window's own colours fall on the floor: a tiny copy of the picture, laid down flat */
    if(fr%6===2||!floorOk){floorOk=true;const s=small.getContext('2d');s.clearRect(0,0,small.width,small.height);s.save();s.scale(small.width/W,small.height/H);allArches(s);s.clip();s.drawImage(cv,0,0,cv.width,cv.height,0,0,W,H);s.restore();
      const c=floorC.getContext('2d'),d=dims.d;c.setTransform(d,0,0,d,0,-y0*d);c.globalAlpha=1;c.clearRect(0,y0,W+2,H-y0+2);c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;const top=N.main.t,fh=(H-y0)*1.25,sl=(C.sun.x!=null?clamp((W/2-C.sun.x)/W,-.4,.4):0)*W*.16;c.transform(1,0,sl/fh,1,-sl*y0/fh,0);c.translate(0,y0);c.scale(1,-1);const sy=top/H*small.height,sh=(N.fl-top)/H*small.height;for(const [dx,a] of [[-3,.5],[3,.5]]){c.globalAlpha=(.62-.2*A.night)*a*1.2;c.drawImage(small,0,sy,small.width,sh,-W*.03+dx,-fh,W*1.06,fh)}c.globalCompositeOperation='source-over'}
    ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='lighter';ctx.drawImage(floorC,0,Math.round(y0*dims.d));ctx.globalCompositeOperation='source-over';ctx.setTransform(dims.d,0,0,dims.d,0,0);
    for(const q of grown){q.g=Math.min(1,q.g+(calm?1:.02));const s=q.s.step(),e=q.g*(1+Math.sin(q.g*Math.PI)*.2);D(q.n,q.x,q.y,q.h*170/300*e,{ay:.99,rot:Math.sin(fr*.03+q.ph)*.05+s*.5,sy:1+s})}
    const g2=C.garg,sp=g2.s.step();if(g2.mood>0&&--g2.mood===0){if(g2.m===2){g2.m=1;g2.mood=50;tone(160,.35,'triangle',.18,0,80)}else g2.m=0}const munch=g2.m===2?Math.abs(Math.sin(fr*.35))*.05:0;
    D(g2.m===2?'gargoyle-munch':g2.m===1?'gargoyle-bleh':'gargoyle',g2.x,g2.y,g2.w,{ay:.985,sx:1-sp+munch,sy:1+sp-munch});if(g2.m!==2){const k=g2.w/300;for(const ex of [112,188])eye(g2.x+(ex-150)*k,g2.y-g2.w*(1+sp)*(.985-110/300),16*k,{shut:(fr+130)%250<8})}
    const mo=C.mouse,ms=mo.s.step();if(mo.hop>0)mo.hop=Math.max(0,mo.hop-.035);const hy=Math.sin(mo.hop*Math.PI)*mo.w*.4;D('mouse',mo.x,mo.y-hy,mo.w,{ay:.97,sx:1-ms,sy:1+ms+Math.sin(fr*.08)*.01});{const k=mo.w/210;for(const ex of [70,106])eye(mo.x+(ex-105)*k,mo.y-hy-mo.w*190/210*(1+ms)*(.97-84/190),9.5*k,{shut:(fr+10)%170<7})}if(mo.hat)D(mo.hat,mo.x-mo.w*.08,mo.y-hy-mo.w*.72,mo.w*.45);
    for(const c of C.candles){const s=c.s.step(),hh=c.w*260/110;if(c.lit){ctx.globalCompositeOperation='lighter';D('halo',c.x,c.y-hh*.95,c.w*6.5,{alpha:.45+.06*Math.sin(fr*.21+c.x)+A.night*.25});ctx.globalCompositeOperation='source-over'}D('candle',c.x,c.y,c.w,{ay:.98,sy:1+s});if(c.lit)D('flame',c.x+Math.sin(fr*.17+c.x)*.8,c.y-hh*(.875+s),c.w*.66,{ay:.94,rot:Math.sin(fr*.13+c.x)*.07,sy:1+Math.sin(fr*.31+c.x)*.06})}
    /* loose fruit and jewels: gravity, bounces, rolling */
    for(const o of loose.slice()){const s=o.s.step();if(!o.held&&!o.rest){o.vy+=.5;o.x+=o.vx;o.y+=o.vy;o.rot+=o.vr;if(o.thrown===true||o.thrown>0)o.thrown--;if(!(o.thrown>0)&&Math.hypot(o.vx,o.vy)>3&&!o.seed&&meets(o)){loose=loose.filter(q=>q!==o);continue}
        if(o.x<o.w*.4||o.x>W-o.w*.4){o.vx*=-.7;o.x=clamp(o.x,o.w*.4,W-o.w*.4)}const gy=o.fy-o.w*.45;if(o.y>gy&&o.vy>0){o.y=gy;if(o.seed){sow(o);loose=loose.filter(q=>q!==o);continue}if(o.vy>2.5){o.s.kick(Math.min(.2,o.vy*.012));tone(o.n[0]==='g'?rint(900,1300):rint(180,260),.08,'triangle',Math.min(.14,o.vy*.012))}o.vy*=-.45;o.vx*=.86;o.vr=o.vx/(o.w*.5);if(Math.abs(o.vy)<1.2)o.vy=0;if(Math.abs(o.vx)<.1&&!o.vy)o.rest=true}else if(o.y>=gy-.5&&!o.vy){o.vx*=.97;o.vr=o.vx/(o.w*.5);if(Math.abs(o.vx)<.12)o.rest=true}}
      if(!o.held){const u=clamp(1-(o.fy-o.y)/(H*.5),.1,1);ctx.fillStyle=`rgba(20,10,34,${.36*u})`;ctx.beginPath();ctx.ellipse(o.x,o.fy+1,o.w*.46*u,o.w*.12*u,0,0,7);ctx.fill()}D(o.n,o.x,o.y,o.w*(o.held?1.18:1),{rot:o.rot,sx:1+s,sy:1-s})}}
  /* the plaque under the window: the quest's picture, its number, five jewels of progress. Tap it to start the Quest. */
  const cardEl=document.createElement('button');cardEl.type='button';cardEl.className='art-card';ui.area.appendChild(cardEl);let cardKey='';
  function cardW(){return cardEl.offsetWidth||230}
  function card(){const c=Q.c;if(!c){return}const now=c[0]==='tips'?tipsOf():c[0]==='star'?pointsOf():'',key=[c,now,Q.i,Q.done,Q.go,NEED[c[0]]===mode].join();if(key===cardKey)return;cardKey=key;cardEl.setAttribute('aria-label',qText(c));cardEl.classList.toggle('go',Q.go);cardEl.classList.toggle('won',Q.done);
    const ic={tips:'i-tree',guess:'i-tree',star:'i-rose',gold:'i-sun'}[c[0]],goal=c[0]==='guess'?pic('i-guess',36):c[0]==='gold'?pic('i-gold',36):`<b>${c[1]}</b>`;
    cardEl.innerHTML=`${pic(ic,40)}<span class="art-goal">${goal}${c[0]==='tips'?pic('blossom-pink',26):c[0]==='star'?pic('star',28):''}</span>${Q.go?`<span class="art-txt">${qText(c)}</span>`:''}<span class="art-side">${now!==''&&NEED[c[0]]===mode?`<span class="art-now">${pic(c[0]==='tips'?'blossom-white':'star',18)}${now}</span>`:''}<span class="art-dots">${Q.list.map((_,k)=>`<i class="${k<Q.i||(k===Q.i&&Q.done)?'on':''}"></i>`).join('')}</span></span>`}
  cardEl.addEventListener('click',()=>{if(!Q.go)ui.top.querySelector('[data-am="quest"]').click();else if(Q.c)qSay(Q.c)});
  function resize(){dims=fitCanvas(cv);S.mand.dirty=true;S.spiro.t=0;N.W=0}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  for(const q of C.fish)q.y0=q.y;qRound();panelFor();ui.hint('Drag sideways to spread the branches. Drag up or down to make them longer.',4500);
  g.hint=()=>{if(!Q.go){const r=cv.getBoundingClientRect(),t=mode==='tree'&&T.tips[T.tips.length>>1];return t?{from:{x:r.left+t.x,y:r.top+t.y},to:{x:r.left+t.x+r.width*.12,y:r.top+t.y+30}}:null}
    if(!Q.c||Q.done)return null;const c=Q.c;if(c[0]==='tips')return stage.querySelector(tipsOf()<c[1]?'#more':'#less');const r=cv.getBoundingClientRect();
    return c[0]==='guess'?stage.querySelector(`.art-guess .art-gb[data-k="${tipsOf()*2}"]`):{from:{x:r.left+r.width*.35,y:r.top+r.height*.5},to:{x:r.left+r.width*.65,y:r.top+r.height*.5}}};
  g.key(e=>{const k=e.key;if(/^[1-5]$/.test(k)){const b=ui.top.querySelectorAll('[data-am]')[+k-1];if(b&&!b.hidden)b.click();return true}
    if(mode!=='mand'&&/^Arrow/.test(k)){const side=k==='ArrowLeft'||k==='ArrowRight',dir=(k==='ArrowRight'||k==='ArrowUp')?1:-1,big=e.shiftKey?5:1;showVals=90;
      if(mode==='sun'){const q=S.sun;if(side)q.a=clamp(Math.round((q.a+dir*.1*big)*10)/10,0,360);else q.n=clamp(q.n+dir*20*big,20,1500);sunUI();goldCheck()}
      if(mode==='spiro'){const q=S.spiro;if(side)q.r=clamp(q.r+dir*big,8,q.R-4);else q.d=clamp(q.d+dir*2*big,0,120);q.t=0;ictx.clearRect(0,0,ink.width,ink.height);panelFor(true)}
      if(mode==='tree'){const q=S.tree;if(side)q.ang=clamp(q.ang+dir*big,0,90);else q.ratio=clamp(Math.round((q.ratio+dir*.01*big)*100)/100,.5,.85);panelFor(true)}
      return true}
    if(mode==='mand'){const q=S.mand,sc=q.span*.08;if(k==='+'||k==='='){zoomAt(dims.w/2,dims.h/2,1.5);panelFor();return true}if(k==='-'||k==='_'){zoomAt(dims.w/2,dims.h/2,1/1.5);panelFor();return true}
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[k];if(d){q.cx+=d[0]*sc;q.cy+=d[1]*sc;q.dirty=true;return true}}
    if((k===' '||k==='Enter')&&mode==='sun'){stage.querySelector('#gold').click();return true}if((k===' '||k==='Enter')&&mode==='tree'){stage.querySelector('#grow').click();return true}return false});
  g.loop((_,T)=>{/* two steps in one displayed frame (slow tablet): the second only moves things, it draws nowhere */ctx=T===lastT?nul:real;lastT=T;frame++;if(dims.w<60||dims.h<60)return;if(N.W!==dims.w||N.H!==dims.h)build();const W=dims.w,H=dims.h;ctx.setTransform(dims.d,0,0,dims.d,0,0);
    if(look.t>0)look.t--;const f0=fm.values().next().value,tx=f0?f0.x:look.t>0?look.x:W/2+Math.sin(frame*.011)*W*.45,ty=f0?f0.y:look.t>0?look.y:H*.45+Math.cos(frame*.017)*H*.3;A.gx=lerp(A.gx??tx,tx,.15);A.gy=lerp(A.gy??ty,ty,.15);
    A.app=lerp(A.app,1,calm?1:.12);if(A.app>.995)A.app=1;A.night=lerp(A.night,A.nightTo,.035);if(Math.abs(A.night-A.nightTo)<.004)A.night=A.nightTo;
    if(A.night<1)sheet(day);if(A.night>0){ctx.globalAlpha=A.night;sheet(dark);ctx.globalAlpha=1}
    if(flash.length){ctx.save();allArches(ctx);ctx.clip();ctx.globalCompositeOperation='lighter';for(const q of flash){q.t-=.03;if(q.t<=0||q.t>1)continue;ctx.fillStyle=`rgba(255,246,200,${q.t*.8})`;ctx.beginPath();trace(ctx,q.p.p);ctx.fill()}flash=flash.filter(q=>q.t>0);ctx.restore()}
    /* now and then a pane glints by itself */
    if(frame%50===0&&!calm&&panes.length)flash.push({p:pick(panes),t:.5});
    if(mode==='mand')drawMand();drawFolk();
    if(mode!=='mand'){const m=N.main,d=dims.d,x0=Math.floor((m.x-m.w/2)*d)/d,y1=Math.floor(m.t*d)/d;ctx.save();ctx.beginPath();ctx.rect(x0,y1,Math.ceil(m.w*d)/d,Math.ceil(m.h*d)/d);ctx.clip();({sun:drawSun,spiro:drawSpiro,tree:drawTree})[mode]();ctx.restore()}
    drawSkyFolk();if(A.night<1)sheet(wall);if(A.night>0){ctx.globalAlpha=A.night;sheet(wallN);ctx.globalAlpha=1}drawFlyers();
    if(A.eclipse>0){A.eclipse--;const u=Math.min(1,A.eclipse/60,(420-A.eclipse)/20);ctx.save();allArches(ctx);ctx.clip();ctx.globalAlpha=.75*u;ctx.globalCompositeOperation='hue';const e2=ctx.createLinearGradient(0,0,W,H*.6),sh=(frame*.006)%1;for(let i=0;i<=8;i++)e2.addColorStop(i/8,`hsl(${Math.round(((i/8+sh)%1)*360)},90%,55%)`);ctx.fillStyle=e2;ctx.fillRect(0,0,W,H);ctx.restore()}
    drawFloor();P.draw(ctx);
    const q=S[mode];if(mode==='sun')valTag([[`α = ${fmt(q.a,1)}°  (slide sideways)`,'#c01f33'],[`n = ${q.n} seeds  (slide up or down)`,'#1f4fb8']]);
    if(mode==='spiro')valTag([[`r = ${q.r}  gear size (sideways)`,'#1f4fb8'],[`d = ${q.d}  pen spot (up or down)`,'#0c6b3c']]);
    if(mode==='tree')valTag([[`θ = ${q.ang}°  spread (sideways)`,'#c01f33'],[`k = ${fmt(q.ratio,2)}  branch length (up or down)`,'#1f4fb8']])});
  /* Keep and bring back pictures (js/makes.js): the mode and its numbers, so the picture is drawn again exactly. */
  const mk2=makesBar(ui.top,{game:'art',canvas:cv,get(){const q={...S[mode]};delete q.dirty;delete q.tap;delete q.t;return{m:mode,q}},
    put(d){if(!S[d.m])return;const c=ui.top.querySelector(`[data-am="${d.m}"]`);if(c)c.click();else setMode(d.m);Object.assign(S[d.m],d.q);
      if(d.m==='spiro'){S.spiro.t=0;ictx.clearRect(0,0,ink.width,ink.height)}if(d.m==='mand')S.mand.dirty=true;panelFor();T.g=0;flowerKey=''}});mk2.keep.innerHTML=pic('i-keep')+' Keep';mk2.open.innerHTML=pic('i-makes')+' My makes';
  GAMES.art._debug={S,Q,QL,qRound,qNext,qCheck,tipsOf,pointsOf,setMode,orbit,get mode(){return mode},A,T,C,N:()=>N,get loose(){return loose},get grown(){return grown},swapSky,panes:()=>panes};
}});
