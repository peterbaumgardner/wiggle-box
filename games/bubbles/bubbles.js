/* ---------------- Bubble Pop ----------------
   The simplest game in the box, now a little world: bubbles drift up a sunny sky over the sea, wobble, nudge each
   other and pop with a splash of drops and a note of a tune. Modes: ABC, 123, Animals, Colours. 🔍 Find turns any
   mode into a gentle hunt ("Find the B!") that grows harder with the child (glow hints, then lower-case letters,
   dots to count, colour words). Hold a finger on the sky to blow your own bubble. Rare golden bubbles give a star,
   rainbow bubbles pop their neighbours in a chain, and giant bubbles split: a giant A into little a's, a giant 3 into
   three 1's, a giant purple into red and blue. 👫 splits the screen for two children.
   👂 Listen is Find by ear only ("Can you find B?"), and every child has a jar that keeps each letter, number, colour
   and animal they have popped, across visits, with a party when it is full. */
defineGame('bubbles',{
init(stage,g){
  const COLS=[['red',0,'🍓'],['orange',28,'🍊'],['yellow',50,'🍌'],['green',130,'🥦'],['blue',215,'🫐'],['purple',275,'🍇'],['pink',325,'🌸']];
  const MIX={purple:['red','blue'],orange:['red','yellow'],green:['blue','yellow']};
  const colBy=n=>COLS.find(c=>c[0]===n);
  stage.innerHTML=`<div class="bub-world"><div class="bub-sun"></div><div class="bub-cloud c1"></div><div class="bub-cloud c2"></div><div class="bub-cloud c3"></div>
      <div class="bub-sea"><i></i><i></i></div></div>
    <div class="chips float"><button class="chip on" data-m="abc">ABC</button><button class="chip" data-m="num">123</button><button class="chip" data-m="ani">🐾</button><button class="chip" data-m="col" aria-label="Colours">🌈</button>
      <button class="chip" data-find aria-label="Find it">🔍</button><button class="chip" data-ear aria-label="Listen and find">👂</button><button class="chip" data-two aria-label="Two players">👫</button></div>
    <div class="bub-card" hidden><div class="bub-card-t"></div><div class="bub-card-dots"></div></div>
    <button class="bub-jar" aria-label="My jar"><svg class="bub-jar-glass" viewBox="0 0 100 124" aria-hidden="true">
      <rect class="bub-jar-lid" x="22" y="4" width="56" height="16" rx="6"/><rect class="bub-jar-neck" x="27" y="18" width="46" height="10" rx="3"/>
      <path class="bub-jar-body" d="M27 26 C10 32 6 44 6 60 L6 104 C6 114 14 120 24 120 L76 120 C86 120 94 114 94 104 L94 60 C94 44 90 32 73 26 Z"/>
      <path class="bub-jar-shine" d="M18 56 C18 48 21 42 27 38 M16 70 L16 96"/></svg>
      <div class="bub-jar-in"></div><span class="bub-jar-n"></span></button>`;
  let mode='abc',li=0,ni=1,ci=0,pops=0,last=performance.now(),spawnIn=0,spawnN=0,runN=0,runT=0;const bubs=[];
  const card=stage.querySelector('.bub-card'),cardT=card.querySelector('.bub-card-t'),cardD=card.querySelector('.bub-card-dots');
  const skillOf=()=>mode==='abc'?'reading.letters':mode==='num'?'math.count':mode==='col'?'talk.vocab':'talk.vocab';
  stage.querySelectorAll('.chip[data-m]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.m;stage.querySelectorAll('.chip[data-m]').forEach(c=>c.classList.toggle('on',c===b));li=0;ni=1;ci=0;spawnN=0;
    bubs.splice(0).forEach(x=>x.el.remove());say(mode==='abc'?'Letters!':mode==='num'?'Numbers!':mode==='col'?'Colours!':'Animals!');drawJar();if(find)newTarget()}));

  /* ---------- 🔍 Find it: a target card; about a third of the bubbles match. Harder as the child succeeds. ---------- */
  /* 👂 Listen: the same hunt by ear only. The card shows an ear, not the answer; the voice says "Can you find B?" and a tap
     on the card says it again. Two wrong pops (or a long wait) and the right bubbles start to glow, so nobody gets stuck. */
  let find=false,ear=false,target=null,found=0;
  const lvl=()=>learn.level(skillOf(),3);
  const EARCOL={red:'Can you find red?',orange:'Can you find orange?',yellow:'Can you find yellow?',green:'Can you find green?',blue:'Can you find blue?',purple:'Can you find purple?',pink:'Can you find pink?'};
  function sayTarget(){if(!target)return;if(target.n!=null)learn.sayN('Can you find {n}?',target.n);else say(target.say)}
  const glowNow=()=>bubs.forEach(b=>b.el.classList.toggle('glow',!!(target&&target.glow&&b.key===target.key)));
  const drawCardDots=()=>{cardD.innerHTML=Array.from({length:5},(_,k)=>`<i class="${k<found?'on':''}"></i>`).join('')};
  function newTarget(){const L=lvl();
    if(mode==='abc'){const x=pick(LETTERS);target={key:x[0],show:x[0],say:ear?`Can you find ${x[0]}?`:`Find ${x[0]}.`,lower:L>=2}}
    else if(mode==='num'){const n=ear?rint(1,L>=1?9:5):rint(1,L>=1?6:4);target={key:String(n),show:L>=2&&!ear?'●'.repeat(n):String(n),say:cap(NUMW[n])+'!',dots:L===1&&!ear,n:ear?n:null}}
    else if(mode==='col'){const c=pick(COLS);target={key:c[0],show:`<i class="bub-sw" style="--h:${c[1]}"></i>`,say:ear?EARCOL[c[0]]:cap(c[0])+'!'}}
    else{const a=pick(ANIMALS);target={key:a[0],show:a[0],say:a[1]+'!'}}
    target.reveal=target.show;target.miss=0;
    if(ear)target.show='<span class="bub-earicon">👂</span>';
    target.glow=L===0&&!ear;cardT.innerHTML=target.show;drawCardDots();
    card.classList.remove('bump');void card.offsetWidth;card.classList.add('bump');g.later(sayTarget,250);
    if(ear){const t0=target;g.later(()=>{if(target===t0&&!t0.glow){t0.glow=true;glowNow()}},9000)}
    glowNow()}
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  const fBtn=stage.querySelector('.chip[data-find]'),eBtn=stage.querySelector('.chip[data-ear]');
  function setFind(on,byEar){find=on;ear=on&&byEar;fBtn.classList.toggle('on',find&&!ear);eBtn.classList.toggle('on',ear);card.hidden=!find;card.classList.toggle('bub-ear',ear);found=0;
    if(find)newTarget();else{target=null;bubs.forEach(b=>b.el.classList.remove('glow'))}}
  fBtn.addEventListener('click',()=>setFind(!(find&&!ear),false));
  eBtn.addEventListener('click',()=>{setFind(!ear,true);if(ear)tone(660,.12,'sine',.08)});
  /* in Listen, the card is a big button: tap it to hear the sound again */
  card.addEventListener('click',()=>{if(!ear||!target)return;card.classList.remove('bump');void card.offsetWidth;card.classList.add('bump');sayTarget()});

  /* Two-kid zones (👫): a line down the middle, bubbles take turns rising on each side, and each side fills its own
     row of ten dots for a star. Nobody loses: both rows just grow. */
  let two=false,side=0;const sp=[0,0],split=document.createElement('div');split.className='bub-split';split.hidden=true;
  split.innerHTML='<div class="bub-line"></div><div class="bub-dots" data-s="0"></div><div class="bub-dots" data-s="1"></div>';stage.appendChild(split);
  const dots=i=>{split.querySelector(`[data-s="${i}"]`).innerHTML=Array.from({length:10},(_,k)=>`<i class="${k<sp[i]%10||(sp[i]&&sp[i]%10===0)?'on':''}"></i>`).join('')};
  stage.querySelector('.chip[data-two]').addEventListener('click',e=>{two=!two;e.currentTarget.classList.toggle('on',two);split.hidden=!two;jar.classList.toggle('bub-jar-up',two);sp[0]=sp[1]=0;dots(0);dots(1);
    say(two?'Two players! One on each side.':'Everybody together!')});

  /* ---------- what a bubble carries ---------- */
  function nextContent(forceTarget){
    if(find&&target&&(forceTarget||Math.random()<.36)){const k=target.key;
      if(mode==='abc'){const L=LETTERS.find(x=>x[0]===k);return{key:k,label:target.lower?k.toLowerCase():k,speak:`${k}. ${k} is for ${L[1]}!`,show:`${k} ${k.toLowerCase()} ${L[2]}`}}
      if(mode==='num'){const n=+k;return{key:k,label:target.dots?'●'.repeat(n):String(n),small:target.dots,speak:cap(NUMW[n])+'!',show:`${n} ${'⭐'.repeat(n)}`}}
      if(mode==='col'){const c=colBy(k);return{key:k,label:c[2],hue:c[1],speak:cap(k)+'!',show:`${c[2]} ${k}`}}
      const a=ANIMALS.find(x=>x[0]===k);return{key:k,label:k,speak:a[1]+'!',show:`${a[0]} ${a[1]}`}}
    if(mode==='abc'){const L=find?pick(LETTERS):LETTERS[li++%26];const lower=find&&target&&target.lower;return{key:L[0],label:lower?L[0].toLowerCase():L[0],speak:`${L[0]}. ${L[0]} is for ${L[1]}!`,show:`${L[0]} is for ${L[2]} ${L[1]}`}}
    if(mode==='num'){const n=find?rint(1,target&&target.dots?6:9):ni;if(!find)ni=ni%10+1;const d=find&&target&&target.dots&&n<=6;return{key:String(n),label:d?'●'.repeat(n):n,small:d,speak:cap(NUMW[n])+'!',show:`${n} ${'⭐'.repeat(n)}`}}
    if(mode==='col'){const c=find?pick(COLS):COLS[ci++%COLS.length];return{key:c[0],label:c[2],hue:c[1],speak:cap(c[0])+'!',show:`${c[2]} ${c[0]}`}}
    const A=pick(ANIMALS);return{key:A[0],label:A[0],speak:A[1]+'!',show:`${A[0]} ${A[1]}`}}

  function spawn(opt={}){
    const W=stage.clientWidth,H=stage.clientHeight;spawnN++;
    let kind=opt.kind||'';if(!kind&&!opt.content){const r=Math.random();if(spawnN>4&&r<.035)kind='gold';else if(spawnN>4&&r<.075)kind='rainbow';else if(spawnN>3&&r<.15&&!find)kind='giant'}
    let s=opt.s||Math.max(84,Math.min(W*.14,150))*(0.85+Math.random()*.3);if(kind==='giant')s=Math.min(s*1.6,Math.min(W,H)*.42);
    const c=opt.content||(kind==='gold'?{key:'gold',label:'⭐',speak:'A golden bubble!',show:'⭐ +1'}:kind==='rainbow'?{key:'rainbow',label:'🌈',speak:'Rainbow pop!',show:'🌈'}:nextContent());
    const el=document.createElement('button');el.className='bubble'+(kind?' bub-'+kind:'')+(c.small?' bub-small':'');el.setAttribute('aria-label',String(c.speak));
    const hue=c.hue??rint(0,360);el.style.cssText=`width:${s}px;height:${s}px;--s:${s}px;--h:${hue};--wob:${(2.2+Math.random()*1.6).toFixed(2)}s`;
    el.innerHTML=`<i class="bub-skin"></i><span>${c.label}</span>`;
    if(two&&!opt.x)side^=1;const half=W/2;
    const b={el,s,side:opt.side??side,kind,key:c.key,x:opt.x??(two?side*half+Math.random()*Math.max(0,half-s):Math.random()*(W-s)),y:opt.y??H+10,vx:opt.vx||0,vy:opt.vy||45+Math.random()*45,ph:Math.random()*6,amp:10+Math.random()*20,
      speak:c.speak,show:c.show,hue,content:c,born:performance.now()};
    if(find&&target&&target.glow&&b.key===target.key)el.classList.add('glow');
    el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();popB(b,e.clientX,e.clientY)});
    place(b);stage.appendChild(el);bubs.push(b);return b;
  }
  const NOTES=[523,587,659,784,880,1047,1175,1319,1568];
  function popSound(b){const now=performance.now();runN=now-runT<1300?runN+1:0;runT=now;const f=NOTES[runN%NOTES.length]*(b.s>160?.5:b.s<70?1.5:1);
    pop(.8+Math.random()*.4);tone(f,.25,'sine',.1);tone(f*2,.12,'sine',.03,.01)}
  function popB(b,x,y,chain){
    const i=bubs.indexOf(b);if(i<0)return;bubs.splice(i,1);
    /* the bubble stretches and bursts; its class changes at once so it can't be popped twice */
    b.el.className='bubpop';b.el.style.pointerEvents='none';g.later(()=>b.el.remove(),220);
    /* in Find, a wrong pop gets a small plain pop and a reminder of what to find; the confetti is for the right one */
    const miss=find&&target&&!chain&&b.kind!=='gold'&&b.kind!=='rainbow'&&b.key!==target.key;
    popSound(b);const hc=`hsl(${b.hue},90%,62%)`;if(miss)burst(x,y,6,['#fff',hc],3,'glow');else{burst(x,y,22,[hc,'#fff','#bfefff'],7,'mix');burst(x,y,8,['#fff',hc],3,'glow')}
    if(miss){target.miss++;if(ear&&target.miss>=2&&!target.glow){target.glow=true;glowNow()}g.later(sayTarget,1100)}
    if(!chain)floaty(stage,x,y,b.show);if(!chain||b.kind)say(b.speak);
    learn.saw('bubbles',skillOf(),b.speak);
    if(!b.kind||b.kind==='giant')toJar(b,x,y);
    /* specials */
    if(b.kind==='gold'){burst(x,y,40,['#FFC83D','#fff','#FFE27A'],9,'star');sparkle()}   /* luck: a sparkle, no star */
    if(b.kind==='rainbow'){const near=bubs.filter(o=>Math.hypot(o.x+o.s/2-(b.x+b.s/2),o.y+o.s/2-(b.y+b.s/2))<Math.max(260,stage.clientWidth*.35)).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y));
      near.forEach((o,k)=>g.later(()=>{if(bubs.includes(o)){const r=o.el.getBoundingClientRect();popB(o,r.left+r.width/2,r.top+r.height/2,true)}},120+k*110))}
    if(b.kind==='giant')splitGiant(b);
    if(find&&target&&!chain&&b.kind!=='gold'&&b.kind!=='rainbow'){const hit=b.key===target.key;learn.tried('bubbles',skillOf(),hit,b.key);
      if(hit){found++;drawCardDots();card.classList.remove('bump');void card.offsetWidth;card.classList.add('bump');
        /* by ear, a right pop shows what the sound looks like for a moment */
        if(ear){const t0=target;cardT.innerHTML=t0.reveal;card.classList.add('bub-reveal');g.later(()=>{card.classList.remove('bub-reveal');if(target===t0)cardT.innerHTML=t0.show},1300)}
        if(found>=5){found=0;const byEar=ear;g.later(()=>{const r=card.getBoundingClientRect();win(stage,r.left+r.width/2,r.top+r.height/2,'⭐',true);say(byEar?'You listened so well!':'You found them all!')},500);g.later(newTarget,2400)}
        else if(found%2===0)g.later(newTarget,ear?1500:900)}}
    if(pops+1===10)g.later(()=>learn.talk('bubbles',mode==='abc'?'Which letter does your name start with?':mode==='num'?'Can you count five things you can see right now?':mode==='col'?'What is your favourite colour? Can you find it in the room?':'Which animal would you like to be? Why?'),1500);
    if(two&&b.side!=null){sp[b.side]++;dots(b.side);if(sp[b.side]%10===0){const r=split.querySelector(`[data-s="${b.side}"]`).getBoundingClientRect();g.later(()=>{floaty(stage,r.left+r.width/2,r.top+40,'⭐');addStar();cheer()},500)}pops++;return}
    if(++pops%10===0){g.later(()=>{cheer();addStar();party();say('Ten pops! You got a star!')},700)}
  }
  /* a giant bubble splits into little ones that teach something: A into a's, 3 into three 1's, purple into red and blue */
  function splitGiant(b){const c=b.content,cx=b.x+b.s/2,cy=b.y+b.s/2,small=Math.max(64,b.s*.42);let kids=[];
    /* up to 5 splits into that many 1's; a bigger number splits into two parts that add up to it (7 = 4 + 3), never fewer than it holds */
    if(mode==='num'&&+c.key>=2){const N=+c.key;if(N<=5){kids=Array.from({length:N},()=>({key:'1',label:1,speak:'One!',show:'1 ⭐'}));g.later(()=>say(`${cap(NUMW[N])}!`),400)}
      else{const a=rint(1,N-1),bb=N-a;kids=[a,bb].map(v=>({key:String(v),label:v,speak:cap(NUMW[v])+'!',show:`${v} ${'⭐'.repeat(v)}`}));
        g.later(()=>{const r=stage.getBoundingClientRect();floaty(stage,r.left+cx,r.top+cy-60,`${N} = ${a} + ${bb}`);say(`${cap(NUMW[N])}!`)},400)}}
    else if(mode==='col'&&MIX[c.key]){kids=MIX[c.key].map(k=>{const q=colBy(k);return{key:k,label:q[2],hue:q[1],speak:cap(k)+'!',show:`${q[2]} ${k}`}});g.later(()=>floaty(stage,stage.getBoundingClientRect().left+cx,stage.getBoundingClientRect().top+cy-60,`${colBy(MIX[c.key][0])[2]} + ${colBy(MIX[c.key][1])[2]} = ${c.label}`),300);learn.saw('bubbles','think.cause',c.key+' mix');rewards.discover('bubbles.mix.'+c.key,c.label,`${cap(MIX[c.key][0])} and ${MIX[c.key][1]} make ${c.key}.`)}
    else if(mode==='abc'&&(rewards.discover('bubbles.lower','🔡','Big A and little a are the same letter.'),true))kids=[0,1,2].map(()=>({key:c.key,label:String(c.key).toLowerCase(),speak:c.speak,show:`${c.key} ${String(c.key).toLowerCase()}`}));
    else kids=[0,1,2].map(()=>({...c}));
    kids.forEach((k,i)=>{const a=-Math.PI/2+(i-(kids.length-1)/2)*.8;spawn({content:k,s:small,x:cx-small/2+Math.cos(a)*20,y:cy-small/2,vx:Math.cos(a)*120,vy:60+Math.random()*30,side:b.side})})}

  /* ---------- the jar: every letter (number, colour, animal) a child pops for the first time flies into their own jar,
     kept between visits (learn.firsts, per child). A full jar is a big party and a sticker. Nothing is ever taken out. ---------- */
  const jar=stage.querySelector('.bub-jar'),jarIn=jar.querySelector('.bub-jar-in'),jarN=jar.querySelector('.bub-jar-n');
  const JAR={abc:LETTERS.map(l=>l[0]),num:['1','2','3','4','5','6','7','8','9','10'],col:COLS.map(c=>c[0]),ani:ANIMALS.map(a=>a[0])};
  const jarHue=(m,k,i)=>m==='col'?colBy(k)[1]:(i*47)%360;
  const jarBook=()=>learn.firsts('bubbles.jar.'+mode);
  function drawJar(fresh){const list=JAR[mode],book=jarBook(),have=list.filter(k=>book.has(k));
    jar.dataset.m=mode;jar.classList.toggle('full',have.length===list.length);
    jarIn.innerHTML=have.map(k=>{const i=list.indexOf(k),lab=mode==='col'?'':mode==='ani'?k:k;
      return `<i class="${k===fresh?'new':''}" style="--h:${jarHue(mode,k,i)}">${lab}</i>`}).join('');
    jarN.textContent=have.length+'/'+list.length;jar.setAttribute('aria-label',`My jar: ${have.length} of ${list.length}`);return have.length}
  function toJar(b,x,y){const list=JAR[mode],k=String(b.key);if(!list.includes(k))return;const book=jarBook();if(book.has(k))return;
    book.add(k);
    /* a little marble arcs from the popped bubble into the jar */
    const sr=stage.getBoundingClientRect(),jr=jarIn.getBoundingClientRect(),fx=x-sr.left,fy=y-sr.top,tx=jr.left-sr.left+jr.width/2,ty=jr.top-sr.top+jr.height*.4;
    const m=document.createElement('i');m.className='bub-fly';m.style.setProperty('--h',jarHue(mode,k,list.indexOf(k)));m.textContent=mode==='col'?'':k;m.style.left=fx+'px';m.style.top=fy+'px';stage.appendChild(m);
    const mid=Math.min(fy,ty)-90;
    try{m.animate([{transform:'translate(-50%,-50%) scale(1.4)'},{transform:`translate(calc(-50% + ${(tx-fx)/2}px),calc(-50% + ${mid-fy}px)) scale(1.1)`},{transform:`translate(calc(-50% + ${tx-fx}px),calc(-50% + ${ty-fy}px)) scale(.6)`}],{duration:700,easing:'ease-in-out',fill:'forwards'})}catch(e){}
    g.later(()=>{m.remove();const n=drawJar(k);jar.classList.remove('gulp');void jar.offsetWidth;jar.classList.add('gulp');
      plink(1.2+n%5*.1);tone(1568,.06,'sine',.04,.05);
      if(n===list.length)jarFull()},720)}
  function jarFull(){const r=jar.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    jar.classList.add('party');g.later(()=>jar.classList.remove('party'),2200);
    burst(cx,cy,50,['#FFD23F','#fff','#FF7FC8','#7fd3ff'],9,'star');
    g.later(()=>{win(stage,cx,cy-40,'🍯',true);say('Your jar is full!')},300);
    const T={abc:['🔤','You popped every letter from A to Z!'],num:['🔢','You popped every number from 1 to 10!'],col:['🌈','You popped every colour!'],ani:['🐾','You popped every animal!']}[mode];
    rewards.discover('bubbles.jar.'+mode,T[0],T[1]);learn.saw('bubbles',skillOf(),'jar full')}
  /* tap the jar: the marbles jiggle and clink, and it says how many are inside */
  jar.addEventListener('click',()=>{const n=drawJar();jar.classList.remove('shake');void jar.offsetWidth;jar.classList.add('shake');
    for(let i=0;i<Math.min(6,n+1);i++)tone(1400+Math.random()*900,.05,'sine',.04,i*.06);
    if(!n)say('Pop a bubble to fill your jar!');else if(jar.classList.contains('full'))say('Your jar is full!');else if(n<=20)learn.sayN('{n} in your jar!',n);else say('Your jar is nearly full!')});
  drawJar();

  /* ---------- blow your own bubble: hold a finger on the sky, it grows under the finger, let go and it floats ---------- */
  const blowing=new Map();
  g.listen(stage,'pointerdown',e=>{if(e.target.closest('.chip,.bubble,.bub-card,.bub-jar'))return;const r=stage.getBoundingClientRect();
    blowing.set(e.pointerId,{x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now(),b:null})});
  g.listen(stage,'pointermove',e=>{const w=blowing.get(e.pointerId);if(!w)return;const r=stage.getBoundingClientRect();w.x=e.clientX-r.left;w.y=e.clientY-r.top});
  const endBlow=e=>{const w=blowing.get(e.pointerId);if(!w)return;blowing.delete(e.pointerId);if(w.b){w.b.blowing=false;w.b.vy=30+Math.random()*20;tone(880,.12,'sine',.08);learn.played('bubbles','motor.timing','blow')}};
  for(const t of['pointerup','pointercancel'])g.listen(stage,t,endBlow);
  function growBlows(){const now=performance.now();for(const w of blowing.values()){const age=now-w.t;if(age<260)continue;
    const s=Math.min(54+(age-260)*.11,Math.min(stage.clientWidth,stage.clientHeight)*.38);
    if(!w.b){if(bubs.length>14)continue;w.b=spawn({s:54,x:w.x-27,y:w.y-27,vy:0,side:w.x<stage.clientWidth/2?0:1});w.b.blowing=true;w.b.amp=0}
    const b=w.b;if(!bubs.includes(b)){w.b=null;w.t=now+1e9;continue}
    b.s=s;b.x=w.x-s/2;b.y=w.y-s/2;b.el.style.width=b.el.style.height=s+'px';b.el.style.setProperty('--s',s+'px');
    if(Math.floor(age/90)!==Math.floor((age-16)/90))tone(300+s*3,.08,'sine',.04)}}

  /* a bubble is placed the moment it exists, not one frame later (it used to flash in the top-left corner) */
  function place(b){b.el.style.transform=`translate(${b.x+Math.sin(b.ph)*b.amp}px,${b.y}px)`}
  function frame(t){
    const dt=Math.min((t-last)/1000,.05);last=t;spawnIn-=dt;const W=stage.clientWidth;
    if(spawnIn<=0&&bubs.length<8){spawn();spawnIn=.9+Math.random()*.6}
    growBlows();
    /* bubbles nudge each other apart and bounce off the sides */
    for(let i=0;i<bubs.length;i++)for(let j=i+1;j<bubs.length;j++){const p=bubs[i],q=bubs[j];if(p.blowing&&q.blowing)continue;
      const dx=(q.x+q.s/2)-(p.x+p.s/2),dy=(q.y+q.s/2)-(p.y+p.s/2),d=Math.hypot(dx,dy)||1,min=(p.s+q.s)/2*.92;
      if(d<min){const push=(min-d)*1.8;if(!p.blowing)p.vx-=dx/d*push;if(!q.blowing)q.vx+=dx/d*push}}
    for(const b of bubs.slice()){if(b.blowing){b.ph+=dt*4;b.el.style.transform=`translate(${b.x}px,${b.y}px)`;continue}
      b.y-=b.vy*dt;b.x+=b.vx*dt;b.vx*=.94;b.ph+=dt*1.6;
      const lo=two?b.side*W/2:0,hi=two?(b.side+1)*W/2:W;if(b.x<lo){b.x=lo;b.vx=Math.abs(b.vx)*.5}if(b.x+b.s>hi){b.x=hi-b.s;b.vx=-Math.abs(b.vx)*.5}
      place(b);
      if(b.y<-b.s-10){bubs.splice(bubs.indexOf(b),1);b.el.remove()}}
    g.raf(frame);
  }
  for(let k=0;k<3;k++){const b=spawn({kind:'none'});b.y=stage.clientHeight*(.35+k*.2);place(b)}
  GAMES.bubbles._debug={get bubs(){return bubs},get pops(){return pops},get target(){return target},get found(){return found},get mode(){return mode},get ear(){return ear},jar:()=>JAR[mode].filter(k=>jarBook().has(k)),
    spawn:(kind)=>spawn({kind})};
  g.hint=()=>{const b=bubs.filter(b=>b.y>60&&b.y<stage.clientHeight-b.s).sort((p,q)=>q.s-p.s)[0];return b?b.el:null};
  g.raf(frame);
  /* keyboard: type the letter or number you see, or Space to pop the nearest bubble */
  g.key(e=>{const k=e.key.toLowerCase();let b=null;
    if(k===' '||k==='enter')b=bubs.slice().sort((p,q)=>q.y-p.y)[0];
    else if(/^[a-z0-9]$/.test(k))b=bubs.find(x=>String(x.key).toLowerCase()===k||(k==='0'&&x.key==='10'));
    if(!b)return false;const r=b.el.getBoundingClientRect();popB(b,r.left+r.width/2,r.top+r.height/2);return true});
}});
