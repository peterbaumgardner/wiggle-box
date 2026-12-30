/* ---------------- Bubble Pop ----------------
   The simplest game in the box, now a little world: bubbles drift up a sunny sky over the sea, wobble, nudge each
   other and pop with a splash of drops and a note of a tune. Modes: ABC, 123, Animals, Colours. 🔍 Find turns any
   mode into a gentle hunt ("Find the B!") that grows harder with the child (glow hints, then lower-case letters,
   dots to count, colour words). Hold a finger on the sky to blow your own bubble. Rare golden bubbles give a star,
   rainbow bubbles pop their neighbours in a chain, and giant bubbles split: a giant A into little a's, a giant 3 into
   three 1's, a giant purple into red and blue. 👫 splits the screen for two children.
   The world is a coral reef (canvas behind the bubbles, bubbles are buttons): whatever rides in a bubble comes out alive
   when it pops. Animals paddle off in swim rings, fruit sinks to the sand, a 5 hatches five little fish. Everything in
   the reef can be poked, dragged, fed to the clam or the chest, painted by the crab, or caught in a new bubble.
   👂 Listen is Find by ear only ("Can you find B?"), and every child has a jar that keeps each letter, number, colour
   and animal they have popped, across visits, with a party when it is full. */
defineGame('bubbles',{
init(stage,g){
  const COLS=[['red',0,'🍓'],['orange',28,'🍊'],['yellow',50,'🍌'],['green',130,'🥦'],['blue',215,'🫐'],['purple',275,'🍇'],['pink',325,'🌸']];
  const MIX={purple:['red','blue'],orange:['red','yellow'],green:['blue','yellow']};
  const colBy=n=>COLS.find(c=>c[0]===n);
  const EYE={"f-clown":[[0.8,0.4333,0.0706,"#ff7a1f"]],"f-tang":[[0.8059,0.45,0.0676,"#2d6bff"]],"f-butterfly":[[0.76,0.44,0.0767,"#3a2560"]],"f-puff":[[0.7333,0.4077,0.0933,"#ffc65c"]],"f-puffed":[[0.5556,0.3611,0.1056,"#ffc65c"],[0.7889,0.3778,0.0833,"#ffc65c"]],"f-angel":[[0.7867,0.4545,0.0767,"#7fe0ff"]],"f-parrot":[[0.7886,0.4083,0.0657,"#ff9a5c"]],"f-neon":[[0.76,0.45,0.07,"#3aa8ff"]],"f-minnow":[[0.76,0.4667,0.07,"#ffe26a"]],"cf-red":[[0.74,0.4182,0.09,"#f2314a"]],"cf-orange":[[0.74,0.4182,0.09,"#ff8420"]],"cf-yellow":[[0.74,0.4182,0.09,"#ffd21f"]],"cf-green":[[0.74,0.4182,0.09,"#2fc25a"]],"cf-blue":[[0.74,0.4182,0.09,"#2b72f5"]],"cf-purple":[[0.74,0.4182,0.09,"#9447ea"]],"cf-pink":[[0.74,0.4182,0.09,"#ff78b8"]],"turtle-swim":[[0.8684,0.3533,0.0526,"#7fd06a"]],"seahorse":[[0.4667,0.2,0.1,"#ff9d3d"]],"ray":[[0.419,0.35,0.0405,"#6f86f0"],[0.5762,0.35,0.0405,"#6f86f0"]],"angler":[[0.6867,0.45,0.0833,"#4a3a9a"]],"crab":[[0.4056,0.2308,0.0694,"#ff5a36"],[0.5944,0.2308,0.0694,"#ff5a36"]],"eel":[[0.7154,0.4,0.0769,"#c8e04a"]]};
  /* a picture as html. Fish are drawn with empty eyes (the reef moves their pupils), so here the pupils are laid on top */
  const K='bubbles',pic=(n,px,cls)=>{const h=art.html(K,n,px,cls),E=EYE[n],z=art.size(K,n);if(!E||z[0]<2)return h;const H=px*z[1]/z[0];
    return `<i class="bub-eyed" style="width:${px}px;height:${H.toFixed(1)}px">${h}${E.map(e=>`<i style="left:${((e[0]+e[2]*.2-e[2]*.73)*px).toFixed(1)}px;top:${(e[1]*H-e[2]*.73*px).toFixed(1)}px">${art.html(K,'pup',+(e[2]*1.46*px).toFixed(1))}</i>`).join('')}</i>`};
  /* which picture belongs to which letter or animal */
  const LP={A:'o-apple',B:'a-bear',C:'a-cat',D:'a-dog',E:'a-elephant',F:'f-clown',G:'o-grapes',H:'a-horse',I:'o-icecream',J:'o-juice',K:'o-key',L:'a-lion',M:'o-moon',N:'o-nose',O:'a-octopus',P:'a-pig',Q:'o-queen',R:'o-rainbow',S:'o-sun',T:'turtle-swim',U:'o-umbrella',V:'o-volcano',W:'a-whale',X:'o-xray',Y:'o-yarn',Z:'a-zebra'};
  const AP={};ANIMALS.forEach(a=>AP[a[0]]=a[1]==='Turtle'?'turtle-swim':'a-'+a[1].toLowerCase());
  const minis=(n,px)=>Array.from({length:n},(_,i)=>pic(i%2?'f-minnow':'f-neon',px)).join('');
  stage.innerHTML=`<canvas class="bub-reef" aria-hidden="true"></canvas>
    <div class="chips float"><button class="chip on" data-m="abc">ABC</button><button class="chip" data-m="num">123</button><button class="chip" data-m="ani" aria-label="Animals">${pic('i-paw',34)}</button><button class="chip" data-m="col" aria-label="Colours">${pic('o-rainbow',44)}</button>
      <button class="chip bub-tool" data-find aria-label="Find it">${pic('i-find',34)}</button><button class="chip bub-tool" data-ear aria-label="Listen and find">${pic('i-ear',38)}</button><button class="chip bub-tool" data-two aria-label="Two players">${pic('i-two',46)}</button></div>
    <div class="bub-card" hidden><div class="bub-card-t"></div><div class="bub-card-dots"></div></div>
    <button class="bub-jar" aria-label="My jar"><i class="bub-jar-glass"></i><div class="bub-jar-in"></div><span class="bub-jar-n"></span></button>`;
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
    else if(mode==='num'){const n=ear?rint(1,L>=1?9:5):rint(1,L>=1?6:4);target={key:String(n),show:L>=2&&!ear?minis(n,30):String(n),say:cap(NUMW[n])+'!',dots:L===1&&!ear,n:ear?n:null}}
    else if(mode==='col'){const c=pick(COLS);target={key:c[0],show:pic('cf-'+c[0],96),say:ear?EARCOL[c[0]]:cap(c[0])+'!'}}
    else{const a=pick(ANIMALS);target={key:a[0],show:pic(AP[a[0]],92),say:a[1]+'!'}}
    target.reveal=target.show;target.miss=0;
    if(ear)target.show=`<span class="bub-earicon">${pic('i-ear',84)}</span>`;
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

  /* ---------- what a bubble carries ----------
     label = the words in the bubble (animals keep their old label, hidden, for keyboards and tests), html = what you see,
     show = the line that floats up, free = what comes out alive when it pops */
  const one=(n,big,cls='')=>{const z=art.size(K,n),w=big*Math.min(1,z[0]/z[1]);return `<i class="bub-pic ${cls}" style="width:${w.toFixed(1)}px;height:${(w*z[1]/z[0]).toFixed(1)}px;margin:${(-w*z[1]/z[0]/2).toFixed(1)}px 0 0 ${(-w/2).toFixed(1)}px">${pic(n,w)}</i>`};   /* a picture in the 100 px design box of a bubble */
  const say1=n=>cap(NUMW[n])+'!';
  function abcC(k,lower,plain){const L=LETTERS.find(x=>x[0]===k),p=LP[k];return{m:'abc',key:k,label:lower?k.toLowerCase():k,speak:`${k}. ${k} is for ${L[1]}!`,show:`<b class="bub-fl">${k}</b> is for ${pic(p,56)} ${L[1]}`,html:plain?'':one(p,56,'bub-pic-s'),duo:!plain,free:p}}
  function numC(n,dots){return{m:'num',key:String(n),label:dots?'●'.repeat(n):n,small:dots,speak:say1(n),show:`<b class="bub-fl">${n}</b> ${minis(n,n>5?22:30)}`,html:`<i class="bub-minis${dots?' bub-minis-big':''}">${minis(n,dots?27:n>6?15:22)}</i>`,free:'#'+n}}
  function colC(k){const c=colBy(k);return{m:'col',key:k,label:c[2],hide:1,hue:c[1],speak:cap(k)+'!',show:`${pic('cf-'+k,60)} ${k}`,html:one('cf-'+k,72),free:'cf-'+k}}
  function aniC(k){const a=ANIMALS.find(x=>x[0]===k);return{m:'ani',key:k,label:k,hide:1,speak:a[1]+'!',show:`${pic(AP[k],56)} ${a[1]}`,html:one(AP[k],80),free:AP[k]}}
  /* anything else a child catches in a bubble */
  const carryC=n=>({m:mode,key:'~'+n,label:'',hide:1,speak:'',show:'',html:one(n,76),free:n});
  function nextContent(forceTarget){
    if(find&&target&&(forceTarget||Math.random()<.36)){const k=target.key;
      return mode==='abc'?abcC(k,target.lower,true):mode==='num'?numC(+k,target.dots):mode==='col'?colC(k):aniC(k)}
    if(mode==='abc'){const L=find?pick(LETTERS):LETTERS[li++%26];return abcC(L[0],find&&target&&target.lower,find)}
    if(mode==='num'){const n=find?rint(1,target&&target.dots?6:9):ni;if(!find)ni=ni%10+1;return numC(n,!!(find&&target&&target.dots&&n<=6))}
    if(mode==='col'){const c=find?pick(COLS):COLS[ci++%COLS.length];return colC(c[0])}
    return aniC(pick(ANIMALS)[0])}

  /* the pictures inside are sized to the bubble */
  function fit(el,s){const i=el.querySelector('.bub-in');if(i)i.style.transform=`scale(${(s/100).toFixed(3)})`}
  function spawn(opt={}){
    const W=stage.clientWidth,H=stage.clientHeight;spawnN++;
    let kind=opt.kind||'';if(!kind&&!opt.content){const r=Math.random();if(spawnN>4&&r<.035)kind='gold';else if(spawnN>4&&r<.075)kind='rainbow';else if(spawnN>3&&r<.15&&!find)kind='giant'}
    let s=opt.s||Math.max(84,Math.min(W*.14,150))*(0.85+Math.random()*.3);if(kind==='giant')s=Math.min(s*1.6,Math.min(W,H)*.42);
    const c=opt.content||(kind==='gold'?{key:'gold',label:'⭐',hide:1,html:one('coin',58),speak:'A golden bubble!',show:pic('coin',56),free:'coin'}:kind==='rainbow'?{key:'rainbow',label:'🌈',hide:1,html:one('o-rainbow',74),speak:'Rainbow pop!',show:pic('o-rainbow',80),free:'o-rainbow'}:nextContent());
    const el=document.createElement('button');el.className='bubble'+(kind?' bub-'+kind:'')+(c.small?' bub-small':'')+(c.hide?' bub-hide':'')+(c.duo?' bub-duo':'')+(c.m==='num'?' bub-num':'');el.setAttribute('aria-label',String(c.speak||'Bubble'));
    const hue=c.hue??rint(0,360);el.style.cssText=`width:${s}px;height:${s}px;--s:${s}px;--h:${hue};--wob:${(2.2+Math.random()*1.6).toFixed(2)}s`;
    el.innerHTML=`<i class="bub-tint"></i><span class="bub-lab">${c.label}</span><i class="bub-in">${c.html||''}</i><i class="bub-skin"></i>`   /* the label comes first: tests and keyboards read the first span */;fit(el,s);
    if(two&&!opt.x)side^=1;const half=W/2;
    const b={el,s,side:opt.side??side,kind,key:c.key,x:opt.x??(two?side*half+Math.random()*Math.max(0,half-s):Math.random()*(W-s)),y:opt.y??H+10,vx:opt.vx||0,vy:opt.vy||45+Math.random()*45,ph:Math.random()*6,amp:10+Math.random()*20,
      speak:c.speak,show:c.show,hue,content:c,mergy:!!opt.mergy,born:performance.now()};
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
    const extra=b.kind==='gold'||b.kind==='rainbow'||b.kind==='carry';const miss=find&&target&&!chain&&!extra&&b.key!==target.key;
    popSound(b);const hc=`hsl(${b.hue},90%,62%)`;burst(x,y,miss?6:14,['#fff',hc],4,'glow');splash(x,y,b.s,miss?5:14);if(!miss||b.kind==='carry')release(b,x,y);
    if(miss){target.miss++;if(ear&&target.miss>=2&&!target.glow){target.glow=true;glowNow()}g.later(sayTarget,1100)}
    if(!chain&&b.show)floaty(stage,x,y,b.show);if(b.speak&&(!chain||b.kind)){say(b.speak)}
    if(b.speak)learn.saw('bubbles',skillOf(),b.speak);
    if(!b.kind||b.kind==='giant')toJar(b,x,y);
    /* specials */
    if(b.kind==='gold'){burst(x,y,40,['#FFC83D','#fff','#FFE27A'],9,'star');sparkle()}   /* luck: a sparkle, no star */
    if(b.kind==='rainbow'){const near=bubs.filter(o=>Math.hypot(o.x+o.s/2-(b.x+b.s/2),o.y+o.s/2-(b.y+b.s/2))<Math.max(260,stage.clientWidth*.35)).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y));
      near.forEach((o,k)=>g.later(()=>{if(bubs.includes(o)){const r=o.el.getBoundingClientRect();popB(o,r.left+r.width/2,r.top+r.height/2,true)}},120+k*110))}
    if(b.kind==='giant')splitGiant(b);
    if(find&&target&&!chain&&!extra){const hit=b.key===target.key;learn.tried('bubbles',skillOf(),hit,b.key);
      if(hit){found++;drawCardDots();card.classList.remove('bump');void card.offsetWidth;card.classList.add('bump');
        /* by ear, a right pop shows what the sound looks like for a moment */
        if(ear){const t0=target;cardT.innerHTML=t0.reveal;card.classList.add('bub-reveal');g.later(()=>{card.classList.remove('bub-reveal');if(target===t0)cardT.innerHTML=t0.show},1300)}
        if(found>=5){found=0;const byEar=ear;g.later(()=>{const r=card.getBoundingClientRect();win(stage,r.left+r.width/2,r.top+r.height/2,pic('star5',64),true);say(byEar?'You listened so well!':'You found them all!')},500);g.later(newTarget,2400)}
        else if(found%2===0)g.later(newTarget,ear?1500:900)}}
    if(pops+1===10)g.later(()=>learn.talk('bubbles',mode==='abc'?'Which letter does your name start with?':mode==='num'?'Can you count five things you can see right now?':mode==='col'?'What is your favourite colour? Can you find it in the room?':'Which animal would you like to be? Why?'),1500);
    if(two&&b.side!=null){sp[b.side]++;dots(b.side);if(sp[b.side]%10===0){const r=split.querySelector(`[data-s="${b.side}"]`).getBoundingClientRect();g.later(()=>{floaty(stage,r.left+r.width/2,r.top+40,pic('star5',56));addStar();cheer()},500)}pops++;return}
    if(++pops%10===0){g.later(()=>{cheer();addStar();party();say('Ten pops! You got a star!')},700)}
  }
  /* a giant bubble splits into little ones that teach something: A into a's, 3 into three 1's, purple into red and blue */
  function splitGiant(b){const c=b.content,cx=b.x+b.s/2,cy=b.y+b.s/2,small=Math.max(64,b.s*.42);let kids=[];
    /* up to 5 splits into that many 1's; a bigger number splits into two parts that add up to it (7 = 4 + 3), never fewer than it holds */
    if(mode==='num'&&+c.key>=2){const N=+c.key;if(N<=5){kids=Array.from({length:N},()=>numC(1));g.later(()=>say(`${cap(NUMW[N])}!`),400)}
      else{const a=rint(1,N-1),bb=N-a;kids=[a,bb].map(v=>numC(v));
        g.later(()=>{const r=stage.getBoundingClientRect();floaty(stage,r.left+cx,r.top+cy-60,`${N} = ${a} + ${bb}`);say(`${cap(NUMW[N])}!`)},400)}}
    else if(mode==='col'&&MIX[c.key]){kids=MIX[c.key].map(colC);g.later(()=>floaty(stage,stage.getBoundingClientRect().left+cx,stage.getBoundingClientRect().top+cy-60,`${pic('cf-'+MIX[c.key][0],50)} + ${pic('cf-'+MIX[c.key][1],50)} = ${pic('cf-'+c.key,50)}`),300);learn.saw('bubbles','think.cause',c.key+' mix');rewards.discover('bubbles.mix.'+c.key,c.label,`${cap(MIX[c.key][0])} and ${MIX[c.key][1]} make ${c.key}.`)}
    else if(mode==='abc'&&(rewards.discover('bubbles.lower','🔡','Big A and little a are the same letter.'),true))kids=[0,1,2].map(()=>({...abcC(c.key,true,true),show:`<b class="bub-fl">${c.key} ${String(c.key).toLowerCase()}</b>`,free:null}));
    else kids=[0,1,2].map(()=>({...c}));
    kids.forEach((k,i)=>{const a=-Math.PI/2+(i-(kids.length-1)/2)*.8;spawn({content:k,s:small,x:cx-small/2+Math.cos(a)*20,y:cy-small/2,vx:Math.cos(a)*120,vy:60+Math.random()*30,side:b.side,mergy:true})})}

  /* ---------- the jar: every letter (number, colour, animal) a child pops for the first time flies into their own jar,
     kept between visits (learn.firsts, per child). A full jar is a big party and a sticker. Nothing is ever taken out. ---------- */
  const jar=stage.querySelector('.bub-jar'),jarIn=jar.querySelector('.bub-jar-in'),jarN=jar.querySelector('.bub-jar-n');
  const JAR={abc:LETTERS.map(l=>l[0]),num:['1','2','3','4','5','6','7','8','9','10'],col:COLS.map(c=>c[0]),ani:ANIMALS.map(a=>a[0])};
  const jarHue=(m,k,i)=>m==='col'?colBy(k)[1]:(i*47)%360;
  const jarBook=()=>learn.firsts('bubbles.jar.'+mode);
  function drawJar(fresh){const list=JAR[mode],book=jarBook(),have=list.filter(k=>book.has(k));
    jar.dataset.m=mode;jar.classList.toggle('full',have.length===list.length);
    jarIn.innerHTML=have.map(k=>{const i=list.indexOf(k),lab=mode==='col'?'':mode==='ani'?pic(AP[k],20):k;
      return `<i class="${k===fresh?'new':''}" style="--h:${jarHue(mode,k,i)}">${lab}</i>`}).join('');
    jarN.textContent=have.length+'/'+list.length;jar.setAttribute('aria-label',`My jar: ${have.length} of ${list.length}`);return have.length}
  function toJar(b,x,y){const list=JAR[mode],k=String(b.key);if(!list.includes(k))return;const book=jarBook();if(book.has(k))return;
    book.add(k);
    /* a little marble arcs from the popped bubble into the jar */
    const sr=stage.getBoundingClientRect(),jr=jarIn.getBoundingClientRect(),fx=x-sr.left,fy=y-sr.top,tx=jr.left-sr.left+jr.width/2,ty=jr.top-sr.top+jr.height*.4;
    const m=document.createElement('i');m.className='bub-fly';m.style.setProperty('--h',jarHue(mode,k,list.indexOf(k)));if(mode==='ani')m.innerHTML=pic(AP[k],30);else m.textContent=mode==='col'?'':k;m.style.left=fx+'px';m.style.top=fy+'px';stage.appendChild(m);
    const mid=Math.min(fy,ty)-90;
    try{m.animate([{transform:'translate(-50%,-50%) scale(1.4)'},{transform:`translate(calc(-50% + ${(tx-fx)/2}px),calc(-50% + ${mid-fy}px)) scale(1.1)`},{transform:`translate(calc(-50% + ${tx-fx}px),calc(-50% + ${ty-fy}px)) scale(.6)`}],{duration:700,easing:'ease-in-out',fill:'forwards'})}catch(e){}
    g.later(()=>{m.remove();const n=drawJar(k);jar.classList.remove('gulp');void jar.offsetWidth;jar.classList.add('gulp');
      plink(1.2+n%5*.1);tone(1568,.06,'sine',.04,.05);
      if(n===list.length)jarFull()},720)}
  function jarFull(){const r=jar.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    jar.classList.add('party');g.later(()=>jar.classList.remove('party'),2200);
    burst(cx,cy,50,['#FFD23F','#fff','#FF7FC8','#7fd3ff'],9,'star');
    g.later(()=>{win(stage,cx,cy-40,'<i class="bub-jarpic"></i>',true);say('Your jar is full!')},300);
    const T={abc:['🔤','You popped every letter from A to Z!'],num:['🔢','You popped every number from 1 to 10!'],col:['🌈','You popped every colour!'],ani:['🐾','You popped every animal!']}[mode];
    rewards.discover('bubbles.jar.'+mode,T[0],T[1]);learn.saw('bubbles',skillOf(),'jar full')}
  /* tap the jar: the marbles jiggle and clink, and it says how many are inside */
  jar.addEventListener('click',()=>{const n=drawJar();jar.classList.remove('shake');void jar.offsetWidth;jar.classList.add('shake');
    for(let i=0;i<Math.min(6,n+1);i++)tone(1400+Math.random()*900,.05,'sine',.04,i*.06);
    if(!n)say('Pop a bubble to fill your jar!');else if(jar.classList.contains('full'))say('Your jar is full!');else if(n<=20)learn.sayN('{n} in your jar!',n);else say('Your jar is nearly full!')});
  drawJar();

  /* ================= the reef: one canvas behind the bubbles, over the whole screen (header too) =================
     prop  = lives on the sand and answers a poke.  fish = swims, flees a tap, follows a held finger, eats fruit.
     item  = came out of a bubble: sinks, stays as a toy, can be carried.  swim = an animal paddling in its swim ring. */
  const cv=stage.querySelector('.bub-reef'),screen=cv.getContext('2d'),calm=calmMotion();
  const bgImg=new Image();bgImg.addEventListener('load',()=>{bg=null});bgImg.src='games/bubbles/art/bg-reef.webp';
  let ctx=screen;   /* where the drawing functions draw: the screen, or for a moment a plant's own small picture */
  let SW=stage.clientWidth,W=1,H=1,D=1,ox=0,oy=0,S=1,sand=1,bg=null,tk=0,night=0,nightTo=0,sunny=0,idleIn=200;
  const props=[],fish=[],items=[],bits=art.puffs(260),look={x:0,y:0,t:-999},flip=Math.random()<.5,mood=pick([null,null,'rgba(255,170,90,.13)','rgba(150,90,255,.12)','rgba(40,220,190,.12)']);
  const asp=n=>{const z=art.size(K,n);return z[0]>1?z[1]/z[0]:1};
  const R=(a,b)=>a+Math.random()*(b-a);
  function layout(){const r=stage.getBoundingClientRect(),h=stage.parentElement&&stage.parentElement.id==='game'?stage.parentElement.getBoundingClientRect():r;
    ox=r.left-h.left;oy=r.top-h.top;SW=stage.clientWidth;W=Math.max(60,h.width||r.width);H=Math.max(60,h.height||r.height);D=Math.min(devicePixelRatio||1,2);
    cv.style.left=-ox+'px';cv.style.top=-oy+'px';cv.style.width=W+'px';cv.style.height=H+'px';cv.width=Math.round(W*D);cv.height=Math.round(H*D);
    S=clamp(Math.sqrt(W*H)/1012,.52,1.5);const tall=H>W*1.15;sand=H*(tall?.77:.8);bg=null;
    /* name, across, depth on the sand (0 back .. 1 front), width, what it does */
    const L=tall?[['kelp',.03,.1,190],['fan',.17,.12,250,'sway'],['stag2',.83,.08,250,'bloom'],['kelp2',.97,.2,200],['tubes',.55,.14,190,'puff'],['grass',.36,.12,110,'sway'],['clam-shut',.79,.46,210,'clam'],['helmet',.2,.5,190,'eel'],['anem-open',.5,.52,220,'anem'],['chest-shut',.27,.96,240,'chest'],['star5',.60,.86,105,'spin']]
      :[['kelp',.012,.05,200],['fan',.085,.1,270,'sway'],['grass',.2,.1,120,'sway'],['stag2',.27,.06,220,'bloom'],['table',.415,.1,220,'drum'],['tubes',.565,.08,200,'puff'],['fan',.7,.02,0],['stag',.7,.08,240,'bloom'],['brain2',.835,.14,220,'boing'],['kelp2',.985,.1,200],['kelp2',.145,.0,150],['kelp',.92,.0,170],['rock',.335,.4,170,'boing'],
        ['anem-open',.155,.66,250,'anem'],['clam-shut',.3,.8,190,'clam'],['helmet',.69,.62,180,'eel'],['chest-shut',.56,.76,215,'chest'],['urchin',.815,.62,92,'spin'],['star5',.045,.9,110,'spin']];
    const old=new Map(props.map(p=>[p.n+p.i,p]));props.length=0;
    L.forEach(([n,fx,d,w,act],i)=>{if(!w)return;const f=flip&&!tall?1-fx:fx;/* the jar stands in the right corner */
      const o=old.get(n+i)||{sp:art.spring(.16,.86),t:0,ph:Math.random()*7};props.push(Object.assign(o,{n,i,act,x:clamp(f,.0,1)*W+(f>.8&&d>.5?-W*.1:0),y:sand+(H-sand)*(.12+d*.8),w:w*S,m:i%2===1&&act!=='clam'&&act!=='chest'}))});
    props.sort((a,b)=>a.y-b.y);
    if(!crab)crab={n:'crab',crab:1,x:W*(tall?.58:flip?.565:.435),y:0,w:170,sp:art.spring(.16,.86),dir:1,t:0,joy:0,rest:100,ph:0};crab.w=165*S;crab.y=sand+(H-sand)*(tall?.9:.93);crab.x=clamp(crab.x,60,W-60)}
  let crab=null;
  const SP=['f-clown','f-tang','f-butterfly','f-puff','f-angel','f-parrot'],SZ={'f-clown':128,'f-tang':136,'f-butterfly':124,'f-puff':120,'f-angel':134,'f-parrot':146,'turtle-swim':220,seahorse:84,jelly:120,ray:240,angler:130,'f-neon':52,'f-minnow':50};
  function addFish(n,o={}){if(fish.length>44){const i=fish.findIndex(f=>f.leaves||f.school);if(i>=0)fish.splice(i,1);else return null}
    const f=Object.assign({n,fish:1,x:R(.1,.9)*W,y:R(.2,.72)*H,vx:0,vy:0,a:1,w:(SZ[n]||110)*R(.88,1.1),ph:Math.random()*9,tx:0,ty:0,tt:0,sp:art.spring(.16,.86),flee:0,joy:0,blink:R(60,300)},o);f.face=Math.random()<.5?1:-1;fish.push(f);return f}
  function stock(){const a=shuffle(SP.slice()),n=H>W?4:5;for(let i=0;i<n;i++)addFish(a[i],{x:W*(.12+.76*((i*.618+.2)%1)),y:H*R(.24,.68)});
    addFish('turtle-swim',{y:H*R(.3,.45)});addFish('seahorse',{slow:1,y:H*.6});if(Math.random()<.7)addFish('jelly',{slow:1,y:H*.4});
    for(const s of[pick(['f-neon','f-minnow'])]){const q={x:R(.2,.8)*W,y:R(.25,.6)*H,tt:0};for(let i=0;i<8;i++)addFish(s,{school:q,x:q.x+R(-60,60),y:q.y+R(-30,30)})}
    /* a few toys are already out on the sand */
    shuffle(['o-apple','o-yarn','o-umbrella','o-juice','conch','o-volcano','o-icecream','o-moon']).slice(0,3).forEach((n,i)=>{const f=[.215,.665,.79][i],fl=H>W?sand+(H-sand)*[.66,.3,.7][i]:sand+(H-sand)*[.97,.98,.9][i];addItem(n,W*(H>W?[.08,.36,.62][i]:flip?1-f-.02:f),fl-40,{rest:1,vy:0,vx:0,vr:0,fl})})}
  const IW={'o-key':96,'o-rainbow':150,'o-volcano':140,'o-umbrella':126,coin:56,pearl:58,conch:92,'o-queen':112,'o-xray':120,'o-moon':104,'o-sun':124};
  const FOOD={'o-apple':1,'o-grapes':1,'o-icecream':1,'o-juice':1};
  function addItem(n,x,y,o={}){while(items.filter(i=>i.n===n).length>2)items.splice(items.findIndex(i=>i.n===n),1);const max=H>W&&W<600?8:13;if(items.length>=max){const i=items.findIndex(t=>!t.held);if(i>=0)items.splice(i,1)}
    const swim=n[0]==='a',it=Object.assign({n,swim,x,y,vx:R(-1,1),vy:swim?-1:.6,w:(IW[n]||(swim?132:104))*(swim?R(.95,1.1):1),rot:0,vr:swim?0:R(-.03,.03),sp:art.spring(.16,.86),ph:Math.random()*9,bites:0,fl:sand+(H-sand)*R(.2,.72),tx:x,ty:y,tt:0},o);items.push(it);it.sp.kick(.25);return it}
  /* what rides in a bubble comes out alive */
  function release(b,px,py){const f=b.content&&b.content.free;if(!f)return;const h=stage.getBoundingClientRect(),x=px-h.left+ox,y=py-h.top+oy;
    if(f[0]==='#'){const n=+f.slice(1),q={x:x,y:y-20,tt:0,go:R(260,420)},s=pick(['f-neon','f-minnow']);for(let i=0;i<n;i++){const a=i/n*6.283;addFish(s,{school:q,x:x+Math.cos(a)*24,y:y+Math.sin(a)*18,vx:Math.cos(a)*5,vy:Math.sin(a)*4,leaves:1})}return}
    if(/^(f-|cf-|turtle|sea|jelly|ray)/.test(f)){const o=addFish(f,{x,y,vy:-2,leaves:1,life:R(1500,2600)});if(o)o.sp.kick(.4);return}
    addItem(f,x,y)}
  const puff=(x,y,n=5,s=1)=>{for(let i=0;i<n;i++)bits.add({key:K,name:'tiny',x:x+R(-16,16)*s,y:y+R(-8,8)*s,vx:R(-.8,.8)*s,vy:R(-3.4,-1.2),g:-.012,size:R(8,26)*S*s,life:R(50,120)})};
  const dust=(x,y,n=6)=>{for(let i=0;i<n;i++)bits.add({color:'rgba(255,236,190,.75)',x:x+R(-30,30)*S,y,vx:R(-1.4,1.4),vy:R(-1.4,-.2),g:.02,size:R(8,20)*S,grow:.2,life:R(24,44),alpha:.6})};
  const hearts=(x,y,n=3)=>{for(let i=0;i<n;i++)bits.add({key:K,name:'heart',x:x+R(-18,18),y,vx:R(-.6,.6),vy:R(-2,-1),size:R(16,28)*S,life:60,rot:R(-.3,.3)})};
  function splash(px,py,s,n){const h=stage.getBoundingClientRect(),x=px-h.left+ox,y=py-h.top+oy;for(let i=0;i<n;i++){const a=i/n*6.283;bits.add({key:K,name:'tiny',x:x+Math.cos(a)*s*.42,y:y+Math.sin(a)*s*.42,vx:Math.cos(a)*R(1,4),vy:Math.sin(a)*R(1,4)-1,g:-.03,size:R(8,24)*S,life:R(26,60)})}
    for(const f of fish)if(Math.hypot(f.x-x,f.y-y)<110*S)scare(f,x,y,.6)}
  function scare(f,x,y,k=1){const a=Math.atan2(f.y-y,f.x-x);f.vx+=Math.cos(a)*9*k*S;f.vy+=Math.sin(a)*6*k*S;f.flee=50*k;f.sp.kick(.16*k);if(f.n==='f-puff')f.big=170}

  /* ---- tinted copies of a picture (the crab's paint), made once each ---- */
  const tints=new Map();
  function tinted(n,c){const id=n+c;if(tints.has(id))return tints.get(id);const z=art.size(K,n);if(z[0]<2)return null;const c2=document.createElement('canvas');c2.width=z[0];c2.height=z[1];const x=c2.getContext('2d');art.draw(x,K,n,z[0]/2,z[1]/2,z[0]);
    x.globalCompositeOperation='color';x.globalAlpha=.86;x.fillStyle=c;x.fillRect(0,0,z[0],z[1]);x.globalAlpha=1;x.globalCompositeOperation='destination-in';art.draw(x,K,n,z[0]/2,z[1]/2,z[0]);if(tints.size>40)tints.clear();tints.set(id,c2);return c2}
  /* a picture bent into a swimming wave: thin upright slices, the tail swings most */
  function wavy(n,w,amp,sp,tint,up){const at=art._A&&art._A.get(K),r=at&&at.map[n];if(!r||!at.ok)return;const src=tint&&tinted(n,tint),im=src||at.img,X=src?0:r[0],Y=src?0:r[1],h=w*r[3]/r[2],N=up?12:w<70?4:w<170?6:8;
    /* each slice is slanted to meet the next one, so the bend is smooth */
    if(up){const L=r[3]/N,l=h/N,q=i=>Math.sin(tk*sp-i*3.6/N)*amp*(1-i/N)**.8*(1-i/N);for(let i=0;i<N;i++){const a=q(i),b=q(i+1);ctx.save();ctx.transform(1,0,(b-a)/l,1,a,-h+i*l);ctx.drawImage(im,X,Y+i*L,r[2],Math.min(L+1,r[3]-i*L),-w/2,0,w,l+.8);ctx.restore()}return}
    const L=r[2]/N,l=w/N,q=i=>Math.sin(tk*sp+i*3.4/N)*amp*(1-i/N)**1.3;for(let i=0;i<N;i++){const a=q(i),b=q(i+1);ctx.save();ctx.transform(1,(b-a)/l,0,1,-w/2+i*l,a);ctx.drawImage(im,X+i*L,Y,Math.min(L+.8,r[2]-i*L),r[3],0,-h/2,l+.6,h);ctx.restore()}}
  /* eyes follow the last finger, else look ahead; now and then they blink */
  function eyes(n,w,x,y,face,shut){const E=EYE[n];if(!E)return;const h=w*asp(n);for(const e of E){const X=(e[0]-.5)*w,Y=(e[1]-.5)*h,r=e[2]*w;
      if(shut){ctx.fillStyle=e[3];ctx.beginPath();ctx.arc(X,Y,r*1.08,0,7);ctx.fill();ctx.strokeStyle='rgba(20,10,60,.7)';ctx.lineWidth=Math.max(1.5,r*.22);ctx.lineCap='round';ctx.beginPath();ctx.arc(X,Y-r*.2,r*.7,.4,2.74);ctx.stroke();continue}
      let lx=.25,ly=0;if(tk-look.t<240){const d=Math.hypot(look.x-x,look.y-y)||1;lx=(look.x-x)/d*face;ly=(look.y-y)/d}
      art.draw(ctx,K,'pup',X+lx*r*.3,Y+ly*r*.3,r*1.46)}}

  /* ---- pokes ---- */
  const NOTE=[523,659,784,880,1047];
  function spawnAt(c,x,y,o){return spawn({content:c,s:Math.max(78,96*S),x:x-ox-48*S,y:y-oy-60*S,vy:R(50,80),...o})}
  function poke(p,x,y){p.sp.kick(-.22);
    const up=p.y-p.w*asp(p.n)*.8;
    if(p.act==='anem'){p.shut=150;squish();puff(p.x,up,8);scareOut(p);return}
    if(p.act==='clam'){p.open=170;boing();puff(p.x,p.y-p.w*.4,8);if(!p.cool||tk>p.cool){p.cool=tk+420;g.later(()=>{const it=addItem('pearl',p.x,p.y-p.w*.45,{vy:-7,vx:R(-3,3)});it.fl=p.y+R(6,30)*S;sparkle()},260)}return}
    if(p.act==='chest'){burp(p);return}
    if(p.act==='eel'){p.out=200;tone(180,.3,'sawtooth',.05,0,420);puff(p.x,p.y-p.w*.5,6);return}
    if(p.act==='puff'){for(let k=0;k<3;k++)g.later(()=>{puff(p.x+(k-1)*p.w*.3,up+Math.abs(k-1)*p.w*.24,6,1.3);tone(NOTE[k]*.5,.22,'sine',.13,0,NOTE[k])},k*130);return}
    if(p.act==='bloom'){for(let i=0;i<16;i++)bits.add({color:pick(['#ffe0ee','#fff0a8','#ff9ad0','#a8fff0']),x:p.x+R(-.4,.4)*p.w,y:p.y-R(.4,.9)*p.w*asp(p.n),vx:R(-.8,.8),vy:R(-1.6,-.3),g:-.006,size:R(5,11)*S,life:R(60,130)});sparkle();return}
    if(p.act==='drum'){tone(110+Math.random()*60,.25,'sine',.25,0,70);thud();for(const i of items)if(Math.abs(i.x-p.x)<p.w&&i.rest){i.rest=0;i.vy=-6}return}
    if(p.act==='spin'){p.spin=60;boing();puff(p.x,up,4);return}
    if(p.act==='boing'){boing();puff(p.x,up,3);dust(p.x,p.y);return}
    /* weed: shake it and little fish dart out */
    p.shake=90;noise(.3,900,1,.06,0,1800);if(!p.hid||tk>p.hid){p.hid=tk+500;const q={x:W/2,y:H*.45,tt:0,go:400},s=pick(['f-neon','f-minnow']);for(let i=0;i<3;i++)addFish(s,{school:q,leaves:1,x:p.x,y:p.y-R(.3,.8)*p.w*asp(p.n),vx:(p.x<W/2?1:-1)*R(4,8),vy:R(-2,2)})}else puff(p.x,up,3)}
  function scareOut(p){for(const f of fish)if(Math.hypot(f.x-p.x,f.y-(p.y-p.w*.5))<p.w)scare(f,p.x,p.y,.5);if(!p.cool||tk>p.cool){p.cool=tk+600;addFish('f-clown',{x:p.x,y:p.y-p.w*.6,w:72,vy:-6,leaves:1,life:900})}}
  function burp(p,n,long){p.open=long||130;tone(140,.4,'sawtooth',.07,0,70);tone(420,.12,'sine',.12,.32,900);p.sp.kick(-.3);
    for(let k=0;k<4;k++)g.later(()=>puff(p.x,p.y-p.w*.6,6,1.4),k*90);if(bubs.length<14)g.later(()=>{if(bubs.length<14)spawnAt(n||nextContent(),p.x,p.y-p.w*.5,{vx:R(-60,60)})},280)}
  /* a letter for an item, when the game is on letters; else it just rides */
  function contentFor(n){if(mode==='abc'&&!find){const k=Object.keys(LP).find(k=>LP[k]===n);if(k)return abcC(k)}if(mode==='ani'){const k=Object.keys(AP).find(k=>AP[k]===n);if(k)return aniC(k)}if(mode==='col'&&n.startsWith('cf-'))return colC(n.slice(3));return carryC(n)}
  function pokeThing(t){t.sp.kick(-.3);const x=t.x,y=t.y;
    if(t.crab){t.joy=90;plink(1.1);return}
    if(t.fish){t.joy=60;if(t.n==='f-puff'){t.big=200;squish();return}if(t.n==='jelly'){t.lit=200;sparkle();return}t.roll=1;pop(1.5);puff(x,y,4);return}
    const n=t.n;
    if(n==='o-volcano'){for(let k=0;k<6;k++)g.later(()=>{puff(t.x,t.y-t.w*.45,4);for(let i=0;i<5;i++)bits.add({color:pick(['#ff6a1e','#ffd23f','#ff3a2e']),x:t.x,y:t.y-t.w*.4,vx:R(-3,3),vy:R(-8,-4),g:.16,size:R(6,13)*S,life:60});noise(.12,300,1,.1)},k*110);thud();if(bubs.length<13)spawnAt(nextContent(),x,y-t.w*.4,{});return}
    if(n==='o-nose'){t.rest=0;t.vy=-5;noise(.4,1800,.7,.18,.12,400);for(let k=0;k<3;k++)g.later(()=>puff(t.x,t.y+t.w*.3,8,1.6),150+k*70);return}
    if(n==='o-rainbow'){const C=['#f2314a','#ff8420','#ffd21f','#2fc25a','#2b72f5','#9447ea'];fish.forEach((f,i)=>g.later(()=>{f.tint=C[i%6];f.tintT=900;f.sp.kick(.2)},i*30));PENTA.slice(0,6).forEach((f,i)=>tone(f,.2,'triangle',.09,i*.07));return}
    if(n==='o-queen'){for(const f of fish)f.meet={x:t.x,y:t.y-120*S,t:260};fanfare();return}
    if(n==='a-whale'||n==='a-elephant'){for(let k=0;k<5;k++)g.later(()=>puff(t.x-(n==='a-whale'?t.w*.12:0),t.y-t.w*.4,6,1.3),k*80);noise(.4,1200,.8,.1);t.vy=2;return}
    if(n==='o-yarn'){t.rest=0;t.vx=R(4,8)*(t.x<W/2?1:-1);t.vr=t.vx*.04;boing();return}
    if(n==='conch'){tone(330,.5,'sine',.12);tone(495,.6,'sine',.08,.1);return}
    if(n==='coin'||n==='pearl'||n==='o-key'){t.rest=0;t.vy=-6;plink(1.4);return}
    if(t.swim){t.roll=1;t.vy-=3;pop(1.2);puff(x,y+t.w*.4,6);return}
    t.rest=0;t.vy=-5;t.vr=R(-.1,.1);boing()}
  /* ---- two things together ---- */
  function dropped(t){const near=(p,k=.55)=>Math.abs(t.x-p.x)<p.w*k&&t.y>p.y-p.w*asp(p.n)*1.25&&t.y<p.y+p.w*.25;
    if(Math.hypot(t.x-crab.x,t.y-(crab.y-crab.w*.4))<crab.w*.62&&t!==crab){const cs=['#f2314a','#ff8420','#ffd21f','#2fc25a','#2b72f5','#9447ea','#ff5fb0'].filter(c=>c!==t.tint);t.tint=pick(cs);t.tintT=1e9;t.sp.kick(.35);crab.joy=110;squish();for(let i=0;i<14;i++)bits.add({color:t.tint,x:t.x,y:t.y,vx:R(-4,4),vy:R(-5,1),g:.12,size:R(6,16)*S,life:46});return true}
    for(const p of props){if(!near(p))continue;
      if(p.act==='chest'){if(t.n==='o-key'){gone(t);burp(p,null,420);fanfare();for(let i=0;i<7;i++)g.later(()=>addItem('coin',p.x,p.y-p.w*.6,{vx:R(-6,6),vy:R(-10,-6)}),200+i*90);rewards.discover('bubbles.key','🔑','A key opens a lock.');return true}
        const c=contentFor(t.n);gone(t);p.open=20;p.sp.kick(-.35);thud();g.later(()=>{for(let k=0;k<2;k++)g.later(()=>burp(p,{...c}),k*320)},520);return true}
      if(p.act==='clam'){const n=t.n,ti=t.tint;gone(t);p.open=26;p.chew=110;for(let k=0;k<5;k++)g.later(()=>{squish();p.sp.kick(k%2?.16:-.16)},260+k*170);
        g.later(()=>{p.open=90;pop(.7);if(FOOD[n]){for(let i=0;i<3;i++)addItem('pearl',p.x,p.y-p.w*.45,{vx:R(-6,6),vy:R(-9,-6)});sparkle()}else{const it=(/^(f-|cf-|turtle|sea|jelly)/.test(n))?addFish(n,{x:p.x,y:p.y-p.w*.5,vx:R(-5,5),vy:-9,leaves:1,life:1500}):addItem(n,p.x,p.y-p.w*.5,{vx:R(-6,6),vy:-11});if(it)it.tint=pick(['#ff9ad0','#ffe27a','#8fe8ff']),it.tintT=1e9}},1250);return true}
      if(p.act==='anem'){p.shut=30;p.sp.kick(-.4);t.rest=0;t.vy=-15*Math.sqrt(S);t.vx=R(-3,3);t.vr=R(-.2,.2);t.flee=30;boing();return true}}
    if(t.y<H*.24&&(t.n==='o-moon'||t.n==='o-sun')){for(const i of items)if(i.up)i.up=0;t.up=1;t.rest=0;t.vx=t.vy=0;nightTo=t.n==='o-moon'?1:0;sunny=t.n==='o-sun'?1:0;t.n==='o-moon'?chime(1):cheer();return true}
    return false}
  const gone=t=>{const l=t.fish?fish:items,i=l.indexOf(t);if(i>=0)l.splice(i,1)};
  /* ---- which thing is under a finger: toys, then fish, then the crab, then what grows on the sand ---- */
  function hitAt(x,y){const inr=(t,k)=>Math.hypot((t.x-x)/1,(t.y-y)/Math.max(.6,asp(t.n)))<Math.max(30,t.w*S*k);
    for(let i=items.length-1;i>=0;i--)if(!items[i].held&&inr(items[i],.5))return items[i];
    for(let i=fish.length-1;i>=0;i--)if(!fish[i].held&&!fish[i].school&&inr(fish[i],.42))return fish[i];
    if(Math.abs(x-crab.x)<crab.w*.5&&y>crab.y-crab.w*.75&&y<crab.y+8)return crab;
    for(let i=props.length-1;i>=0;i--){const p=props[i],h=p.w*asp(p.n);if(Math.abs(x-p.x)<p.w*(/kelp|grass/.test(p.n)?.36:.44)&&y>p.y-h*.94&&y<p.y+6)return p}return null}

  /* ---------- fingers: poke, carry, or hold still. Holding on open water blows a bubble; holding on a toy or an animal
     blows the bubble around it and off it floats. A finger that moves through the water leads the fish. ---------- */
  const blowing=new Map();
  g.listen(stage,'pointerdown',e=>{if(e.target.closest('.chip,.bubble,.bub-card,.bub-jar'))return;const r=stage.getBoundingClientRect(),x=e.clientX-r.left+ox,y=e.clientY-r.top+oy;
    const w={x,y,sx:x,sy:y,t:performance.now(),b:null,g:null,mv:0};blowing.set(e.pointerId,w);look.x=x;look.y=y;look.t=tk;
    const t=hitAt(x,y);if(t){if(t.act!==undefined||props.includes(t)){poke(t,x,y);w.poked=1}else{w.g=t;t.held=1;w.dx=t.x-x;w.dy=t.y-y;t.sp.kick(.18);t.rest=0;t.up=0;if(t.n==='o-moon')nightTo=0}}
    else{puff(x,y,3,.7);for(const f of fish)if(Math.hypot(f.x-x,f.y-y)<130*S)scare(f,x,y)}});
  g.listen(stage,'pointermove',e=>{const w=blowing.get(e.pointerId);if(!w)return;const r=stage.getBoundingClientRect();w.x=e.clientX-r.left+ox;w.y=e.clientY-r.top+oy;w.mv=Math.max(w.mv,Math.hypot(w.x-w.sx,w.y-w.sy));look.x=w.x;look.y=w.y;look.t=tk;
    if(!w.g&&!w.b&&Math.random()<.4)puff(w.x,w.y,1,.7)});
  const endBlow=e=>{const w=blowing.get(e.pointerId);if(!w)return;blowing.delete(e.pointerId);if(w.b){w.b.blowing=false;w.b.vy=30+Math.random()*20;tone(880,.12,'sine',.08);learn.played('bubbles','motor.timing','blow')}
    if(w.g){const t=w.g;t.held=0;t.vx=clamp((t.x-(t.px||t.x))*.6,-12,12);t.vy=clamp((t.y-(t.py||t.y))*.6,-12,12);if(w.mv<12)pokeThing(t);else if(t!==crab&&!dropped(t)&&!t.swim&&!t.fish)t.fl=clamp(t.y+t.w*S*.4,sand+(H-sand)*.16,H-8)}};
  for(const t of['pointerup','pointercancel'])g.listen(stage,t,endBlow);
  function growBlows(){const now=performance.now();for(const w of blowing.values()){const age=now-w.t;if(age<260||w.poked)continue;
    if(w.g&&(w.g===crab||w.mv>14||age<620)&&!w.b)continue;
    if(!w.g&&!w.b&&w.mv>26)continue;   /* moving through the water: the fish follow instead */
    const s=Math.min(54+(age-(w.g?620:260))*.11,Math.min(stage.clientWidth,stage.clientHeight)*.38),sx=w.x-ox,sy=w.y-oy;
    if(!w.b){if(bubs.length>14)continue;let c=null;if(w.g){c=contentFor(w.g.n);gone(w.g);w.g=null}
      w.b=spawn({s:54,x:sx-27,y:sy-27,vy:0,side:sx<stage.clientWidth/2?0:1,content:c,kind:c&&c.key[0]==='~'?'carry':'',mergy:true});w.b.blowing=true;w.b.amp=0}
    const b=w.b;if(!bubs.includes(b)){w.b=null;w.t=now+1e9;continue}
    b.s=s;b.x=sx-s/2;b.y=sy-s/2;b.el.style.width=b.el.style.height=s+'px';b.el.style.setProperty('--s',s+'px');fit(b.el,s);
    if(Math.floor(age/90)!==Math.floor((age-16)/90))tone(300+s*3,.08,'sine',.04)}}
  /* bubbles a child blew, and the little ones out of a giant, melt together when they touch: 1 and 1 make 2, red and blue
     make purple, a and a make a big A again */
  function merge(p,q){const a=p.content,b=q.content;let c=null;
    if(a.m==='num'&&b.m==='num'&&+a.key+ +b.key<=10)c=numC(+a.key+ +b.key);
    else if(a.m==='col'&&b.m==='col'){const m=Object.keys(MIX).find(k=>MIX[k].includes(a.key)&&MIX[k].includes(b.key)&&a.key!==b.key);if(m)c=colC(m);else if(a.key===b.key)c=colC(a.key)}
    else if(a.key===b.key)c=a.m==='abc'&&a.key.length===1?abcC(a.key):a;
    if(!c)return false;const s=Math.min(Math.hypot(p.s,q.s)*1.02,Math.min(stage.clientWidth,stage.clientHeight)*.42),x=(p.x+q.x+(p.s+q.s)/2)/2,y=(p.y+q.y+(p.s+q.s)/2)/2;
    for(const o of[p,q]){bubs.splice(bubs.indexOf(o),1);o.el.remove()}
    const n=spawn({content:c,s,x:x-s/2,y:y-s/2,vy:34,side:p.side,mergy:true,kind:c.key[0]==='~'?'carry':''});n.born=performance.now();tone(500,.2,'sine',.12,0,900);const h=stage.getBoundingClientRect();if(a.m==='num'&&a.key[0]!=='~')floaty(stage,h.left+x,h.top+y-s*.6,`<b class="bub-fl">${a.key} + ${b.key} = ${c.key}</b>`);return true}

  /* ---------- the life of the reef ---------- */
  function stepFish(f){f.ph+=.1;f.sp.step();if(f.joy>0)f.joy--;if(f.big>0)f.big--;if(f.lit>0)f.lit--;if(f.tintT>0&&--f.tintT<=0)f.tint=null;if(--f.blink<-7)f.blink=R(90,420);
    if(f.roll){f.roll-=.03;if(f.roll<=0)f.roll=0}
    const sz=f.w*S;if(f.held){return}
    let tx,ty,k=.0016,mx=(f.slow?.7:1.7)*S;
    if(f.life!=null&&--f.life<0)f.out=1;
    if(f.school){const q=f.school;if(q.last!==tk){q.last=tk;if(--q.tt<0||Math.hypot(q.x-f.x,q.y-f.y)<50){q.x=R(.08,.92)*W;q.y=R(.18,.7)*H;q.tt=R(200,420)}if(q.go!=null&&--q.go<0){q.x=q.ex=q.ex||(f.x<W/2?-300:W+300);q.tt=1e9}}
      tx=q.x+Math.cos(f.ph*.31+fish.indexOf(f)*2.4)*62*S;ty=q.y+Math.sin(f.ph*.23+fish.indexOf(f)*1.7)*40*S;k=.0026;mx=2.6*S;if(q.go<0&&(f.x<-60||f.x>W+60))f.dead=1}
    else{if(--f.tt<0||Math.hypot(f.tx-f.x,f.ty-f.y)<40){f.tx=R(.06,.94)*W;f.ty=clamp(f.y+R(-.22,.22)*H,H*.17,sand-sz*.35);if(f.n==='seahorse')f.ty=R(.45,.72)*H;f.tt=R(180,500)}tx=f.tx;ty=f.ty;if(f.out){tx=f.x<W/2?-400:W+400;if(f.x<-sz||f.x>W+sz)f.dead=1}}
    if(f.meet){tx=f.meet.x+Math.cos(f.ph*.4+fish.indexOf(f))*110*S;ty=f.meet.y+Math.sin(f.ph*.4+fish.indexOf(f))*60*S;k=.004;mx=4*S;if(--f.meet.t<0)f.meet=null}
    else if(!f.slow&&!f.flee){let best=null,bd=1e9;for(const w of blowing.values())if(!w.g&&!w.poked&&performance.now()-w.t>240){const d=Math.hypot(w.x-f.x,w.y-f.y);if(d<bd){bd=d;best=w}}
      if(best){const a=Math.atan2(f.y-best.y,f.x-best.x)+.35,r=(f.school?70:112)*S;tx=best.x+Math.cos(a)*r;ty=best.y+Math.sin(a)*r;k=.007;mx=5.4*S}
      else for(const i of items)if(FOOD[i.n]&&!i.held){const d=Math.hypot(i.x-f.x,i.y-f.y);if(d<230*S&&!f.full){tx=i.x+(f.x<i.x?-1:1)*i.w*S*.5;ty=i.y;k=.004;mx=3*S;if(d<sz*.4+i.w*S*.46&&tk%34===0){i.bites++;i.sp.kick(-.18);f.sp.kick(.16);noise(.05,1500,2,.05);bits.add({color:i.n==='o-grapes'?'#9447ea':i.n==='o-icecream'?'#ff9ac6':'#ffd9a0',x:i.x,y:i.y,vx:R(-2,2),vy:R(-2,1),g:.04,size:8*S,life:40});
          if(i.bites>22){gone(i);f.full=1500;f.joy=90;hearts(f.x,f.y-sz*.3)}}break}}}
    if(f.full>0)f.full--;if(f.flee>0){f.flee--;k*=.2;mx=11*S}
    f.vx+=(tx-f.x)*k*S;f.vy+=(ty-f.y)*k*S*1.1;f.vx*=.955;f.vy*=.93;const v=Math.hypot(f.vx,f.vy);if(v>mx){f.vx*=.9;f.vy*=.9}
    f.x+=f.vx;f.y+=f.vy+Math.sin(f.ph*.5)*.25;if(f.y<H*.13){f.y=H*.13;f.vy=Math.abs(f.vy)*.4}const fl=sand+(H-sand)*.3-sz*.3;if(f.y>fl){f.y=fl;f.vy=-Math.abs(f.vy)*.4}
    if(Math.abs(f.vx)>.28||!f.dir)f.dir=f.vx>0?1:-1;f.face+=(f.dir-f.face)*.16}
  function drawFish(f){const sz=f.w*S*(f.full?1.14:1),n=f.big>0?'f-puffed':f.n,st=f.sp.x,face=Math.abs(f.face)<.3?.3*(f.face<0?-1:1):f.face;ctx.save();ctx.translate(f.x,f.y);
    let ry=clamp(f.vy*.06,-.45,.45);if(f.roll)ry+=f.roll*6.283;const up=f.n==='seahorse'||f.n==='jelly',L=up&&f.n==='seahorse'?-1:1;ctx.scale(face*L*(1+st),1-st);ctx.rotate(up?Math.sin(f.ph*.4)*.08:ry);
    if(f.lit||(night>.3&&(f.n==='jelly'||f.n==='angler'))){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=f.lit?.9:night*.75;art.draw(ctx,K,'glow',f.n==='angler'?sz*.34:0,f.n==='angler'?-sz*.32:0,sz*(f.n==='angler'?1.3:2));ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    if(f.xray)art.draw(ctx,K,'bones',0,0,sz);
    else if(f.n==='jelly'){const b=1+Math.sin(f.ph*.7)*.07;ctx.scale(b,2-b);ctx.translate(0,-sz*.6);wavySoft(f,sz);}
    else if(f.n==='seahorse'){art.draw(ctx,K,n,0,0,sz);eyes(n,sz,f.x,f.y,face*L,f.blink<0)}
    else{wavy(n,sz*(f.big>0?1.35:1),sz*(f.big>0?.01:f.n==='turtle-swim'||f.n==='ray'?.05:.075),.16+Math.min(.3,Math.hypot(f.vx,f.vy)*.05),f.tint);eyes(n,sz*(f.big>0?1.35:1),f.x,f.y,face,f.blink<0||f.joy>40)}
    ctx.restore();if(f.joy>58)hearts(f.x,f.y-sz*.4,1)}
  /* the jelly: its skirt stays, the arms wave */
  function wavySoft(f,w){const at=art._A&&art._A.get(K),r=at&&at.map.jelly;if(!r||!at.ok)return;const src=f.tint&&tinted('jelly',f.tint),im=src||at.img,X=src?0:r[0],Y=src?0:r[1],h=w*r[3]/r[2],N=14,L=r[3]/N,l=h/N;for(let i=0;i<N;i++)ctx.drawImage(im,X,Y+i*L,r[2],Math.min(L+1,r[3]-i*L),-w/2+Math.sin(tk*.06-i*.6)*w*.05*Math.max(0,i/N-.4)*2,i*l,w,l+.8)}
  function stepItem(t){t.sp.step();t.ph+=.05;if(t.roll){t.roll-=.03;if(t.roll<=0)t.roll=0}const sz=t.w*S;if(t.held){t.px=t.x;t.py=t.y;return}
    if(t.up){t.y+=(H*.17-t.y)*.05+Math.sin(t.ph)*.3;t.rot*=.9;return}
    if(t.swim){if(--t.tt<0){t.tx=R(.1,.9)*W;t.ty=R(.22,.66)*H;t.tt=R(200,460)}t.vx+=(t.tx-t.x)*.0006*S;t.vy+=(t.ty-t.y)*.0007*S;t.vx*=.96;t.vy*=.95;t.x+=t.vx;t.y+=t.vy+Math.sin(t.ph*1.4)*.5;t.rot=Math.sin(t.ph)*.12+clamp(t.vx*.06,-.3,.3);t.life=(t.life||0)+1;if(t.life>2400){t.ty=-300;t.tt=9999;if(t.y<-sz)t.dead=1}return}
    if(t.rest){t.rot*=.94;t.y=t.fl-sz*asp(t.n)*.45;return}
    const um=t.n==='o-umbrella';t.vy+=um?.05:.16*S;t.vy*=um?.93:.965;t.vx*=.975;t.x+=t.vx;t.y+=t.vy;t.rot+=t.vr;if(um){t.rot*=.95;t.x+=Math.sin(t.ph*.8)*.9}
    if(t.x<sz*.4){t.x=sz*.4;t.vx=Math.abs(t.vx)}if(t.x>W-sz*.4){t.x=W-sz*.4;t.vx=-Math.abs(t.vx)}
    const fl=t.fl-sz*asp(t.n)*.45;if(t.y>fl){t.y=fl;if(Math.abs(t.vy)>2){dust(t.x,t.fl);thudSoft(t.vy);t.sp.kick(-t.vy*.03);t.vy*=-.35;t.vr*=.5}else{t.vy=0;if(Math.abs(t.vx)<.4){t.rest=1;t.vx=0;t.vr=0}else t.vr=t.vx*.02}}}
  const thudSoft=v=>{if(v>2.6)tone(120,.1,'sine',.09,0,70)};
  function drawItem(t){const sz=t.w*S,st=t.sp.x;if(!t.swim&&!t.held&&!t.up){ctx.globalAlpha=.24;ctx.fillStyle='#14306e';ctx.beginPath();ctx.ellipse(t.x,t.fl,sz*.42,sz*.09,0,0,7);ctx.fill();ctx.globalAlpha=1}
    if(t.up){ctx.globalCompositeOperation='lighter';art.draw(ctx,K,'glow',t.x,t.y,sz*(2.6+Math.sin(tk*.04)*.2));ctx.globalCompositeOperation='source-over'}
    const o={rot:(t.rot||0)+(t.roll||0)*6.283,sx:1+st,sy:1-st},eat=1-Math.min(.35,t.bites*.016),c=t.tint&&tinted(t.n,t.tint);
    if(c){ctx.save();ctx.translate(t.x,t.y);ctx.rotate(o.rot);ctx.scale(o.sx,o.sy);const h=sz*asp(t.n);ctx.drawImage(c,-sz/2,-h/2,sz,h);ctx.restore()}else art.draw(ctx,K,t.n,t.x,t.y,sz*eat,o)}
  /* Plants and corals: each has its own small picture, bent again every second frame (weed) or fourth (corals, which hardly
     move) in turns, and laid down pixel for pixel in between. Anything a child just poked is drawn directly, every frame. */
  function drawProp(p,i){p.sp.step();if(p.shut>0)p.shut--;if(p.open>0)p.open--;if(p.out>0)p.out--;if(p.shake>0)p.shake--;if(p.spin>0)p.spin--;if(p.chew>0)p.chew--;
    let n=p.n;if(p.act==='anem'&&p.shut>0)n='anem-shut';if(p.act==='clam'&&p.open>0)n='clam-open';if(p.act==='chest'&&p.open>0)n='chest-open';
    const weed=/kelp|grass/.test(n),bends=weed||/fan|anem-open|stag/.test(n);
    if(p.shake>0||p.spin>0||p.chew>0||p.act==='eel'||Math.abs(p.sp.x)>.006||Math.abs(p.sp.v)>.004){p.id='';paintProp(p,n,bends);return}
    if(ctx!==screen)return;const every=weed?2:bends?4:8,id=n+Math.floor((tk+i)/every)+'|'+p.w+'|'+p.x+'|'+p.y;
    if(p.id!==id){const h=p.w*asp(n),m=bends?p.w*(weed?.18:.06):p.w*.04,x=Math.floor((p.x-p.w*.5-m)*D)-2,y=Math.floor((p.y-h*1.02)*D)-2,w=Math.ceil((p.w+m*2)*D)+4,v=Math.ceil((h*1.02+p.w*.06)*D)+4,c=p.cv||(p.cv=document.createElement('canvas')),q=c.getContext('2d');
      p.id=id;p.X=x;p.Y=y;if(c.width!==w||c.height!==v){c.width=w;c.height=v}else{q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,v)}q.setTransform(D,0,0,D,-x,-y);ctx=q;paintProp(p,n,bends);ctx=screen}
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(p.cv,p.X,p.Y);ctx.setTransform(D,0,0,D,0,0)}
  function paintProp(p,n,bends){const st=p.sp.x+Math.sin(tk*.02+p.ph)*.008,h=p.w*asp(n);
    if(!/kelp|grass/.test(n)){ctx.globalAlpha=.22;ctx.fillStyle='#14306e';ctx.beginPath();ctx.ellipse(p.x+p.w*.02,p.y-p.w*.03,p.w*.52,p.w*.08,0,0,7);ctx.fill();ctx.globalAlpha=1}
    if(bends){ctx.save();ctx.translate(p.x,p.y);ctx.scale((p.m?-1:1)*(1+st),1-st);wavy(n,p.w,p.w*(/kelp/.test(n)?.14:/grass/.test(n)?.16:/anem/.test(n)?.05:.035)*(p.shake>0?1.8:1),p.shake>0?.16:.032,null,true);ctx.restore();return}
    const o={ay:1,sx:1+st,sy:1-st,flip:p.m};if(p.spin){o.rot=Math.sin(p.spin*.1)*p.spin/60*3;if(p.act==='spin'){o.ay=.5;art.draw(ctx,K,n,p.x,p.y-h/2-Math.sin(p.spin/60*3.14)*60*S,p.w,{rot:p.spin/60*6.283});return}}
    art.draw(ctx,K,n,p.x,p.y,p.w,o);
    if(p.act==='eel'){const pk=p.out>0?Math.min(1,(200-p.out)/16,p.out/16):Math.max(0,Math.sin(tk*.008+p.ph)-.35)*.55,ew=p.w*.62;if(pk>.02){ctx.save();ctx.beginPath();ctx.ellipse(p.x,p.y-h*.51,p.w*.215,p.w*.215,0,0,7);if(p.out>0)ctx.rect(p.x,p.y-h*1.4,p.w*2,h*1.4);ctx.clip();ctx.translate(p.x+p.w*(-.12+.24*pk),p.y-h*.5+p.w*(.3-.26*pk));art.draw(ctx,K,'eel',0,0,ew);eyes('eel',ew,p.x,p.y-h*.5,1,tk%260<8);ctx.restore()}}}
  function drawCrab(){const c=crab;c.sp.step();if(c.joy>0)c.joy--;if(!c.held){if(c.rest>0)c.rest--;else{c.x+=c.dir*1.1*S;c.ph+=.35;if(c.x<W*.1||c.x>W*(H>W?.62:.8)){c.dir*=-1}if(Math.random()<.006){c.rest=R(80,300);if(Math.random()<.5)c.dir*=-1}}const y=sand+(H-sand)*(H>W*1.15?.9:.93);if(c.y<y-2){c.fv=(c.fv||0)+.3;c.y=Math.min(y,c.y+c.fv);if(c.y===y){c.sp.kick(-.2);dust(c.x,y);c.fv=0}}else{c.y=y;c.fv=0}}
    ctx.globalAlpha=.28;ctx.fillStyle='#14306e';ctx.beginPath();ctx.ellipse(c.x,c.held?sand+(H-sand)*.93:c.y,c.w*.42,c.w*.07,0,0,7);ctx.fill();ctx.globalAlpha=1;
    const n=c.joy>0?'crab-joy':'crab',st=c.sp.x,h=c.w*asp('crab');ctx.save();ctx.translate(c.x,c.y+(c.held?h*.5:0));ctx.rotate(c.joy>0?Math.sin(c.joy*.4)*.08:Math.sin(c.ph)*.035);ctx.scale(1+st,1-st);ctx.translate(0,-h/2+6);art.draw(ctx,K,n,0,0,c.w);if(n==='crab')eyes(n,c.w,c.x,c.y-h*.7,1,tk%310<8);ctx.restore()}
  /* now and then something happens by itself */
  function idle(){if(--idleIn>0)return;idleIn=R(260,620);const r=Math.random(),f=a=>props.find(p=>p.act===a);
    if(r<.2){const p=f('chest');if(p){p.open=70;for(let k=0;k<3;k++)g.later(()=>puff(p.x,p.y-p.w*.6,5,1.2),k*110)}}else if(r<.4){const p=f('clam');if(p){p.open=80;puff(p.x,p.y-p.w*.4,4)}}
    else if(r<.55)crab.joy=70;else if(r<.72&&!fish.some(q=>q.n==='ray')){const s=Math.random()<.5;addFish(night>.4?'angler':'ray',{x:s?-150:W+150,y:H*R(.3,.6),leaves:1,life:0,face:s?1:-1,outx:s?W+400:-400})}
    else{const p=f('puff');if(p)puff(p.x,p.y-p.w,7,1.2)}}
  /* A quiet reef (no finger for a while, nothing falling or fleeing) is painted every second frame; everything still moves
     and counts in the other one, only the pictures go nowhere. The bubbles in front are not part of this. */
  const NOWHERE={globalAlpha:1};for(const k of['save','restore','translate','rotate','scale','transform','setTransform','drawImage','beginPath','ellipse','arc','rect','fill','stroke','clip','fillRect'])NOWHERE[k]=()=>{};
  let half=false;const quiet=()=>!blowing.size&&tk>90&&tk-look.t>90&&bits.n<14&&!fish.some(f=>f.flee>0||f.held||f.meet||f.roll||Math.abs(f.vx)>5*S)&&!items.some(t=>t.held||t.roll||!t.swim&&!t.rest)&&!props.some(p=>p.spin>0||p.shake>0||p.chew>0||Math.abs(p.sp.x)>.02);
  function drawReef(){tk++;idle();
    if(!bg){bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const x=bg.getContext('2d'),iw=bgImg.naturalWidth||0;
      if(iw){const k=Math.max(cv.width/1600,sand*D/800,(cv.height-sand*D)/200),w=1600*k;x.drawImage(bgImg,(cv.width-w)/2,sand*D-800*k,w,1000*k);if(mood){x.fillStyle=mood;x.fillRect(0,0,cv.width,cv.height)}}else{x.fillStyle='#2ba6cf';x.fillRect(0,0,cv.width,cv.height);bg.empty=1}}
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(bg,0,0);ctx.setTransform(D,0,0,D,0,0);if(bg.empty&&bgImg.naturalWidth)bg=null;
    night+=(nightTo-night)*.02;
    if(night>.02){ctx.fillStyle=`rgba(8,8,58,${.66*night})`;ctx.fillRect(0,0,W,H);ctx.fillStyle='#d8fff0';for(let i=0;i<46;i++){const a=.5+.5*Math.sin(tk*.03+i*1.9);ctx.globalAlpha=night*a*.9;const x=(i*197.3+tk*.12*(i%3-1))%W,y=(i*131.7)%(sand);ctx.fillRect(x<0?x+W:x,y,2.4,2.4)}ctx.globalAlpha=1}
    const far=fish.filter(f=>f.school&&!f.leaves);
    for(const f of fish){f.xray=0}for(const i of items)if(i.n==='o-xray')for(const f of fish)if(Math.hypot(f.x-i.x,f.y-i.y)<i.w*S*.7)f.xray=1;
    for(const f of fish.slice())stepFish(f);for(const t of items.slice())stepItem(t);
    for(let i=fish.length-1;i>=0;i--)if(fish[i].dead)fish.splice(i,1);for(let i=items.length-1;i>=0;i--)if(items[i].dead)items.splice(i,1);
    for(const w of blowing.values())if(w.g){w.g.px=w.g.x;w.g.py=w.g.y;w.g.x+=(w.x+w.dx-w.g.x)*.5;w.g.y+=(w.y+w.dy-w.g.y)*.5}
    for(const f of far)drawFish(f);
    const mid=props.filter(p=>p.y<sand+(H-sand)*.4),front=props.filter(p=>p.y>=sand+(H-sand)*.4);mid.forEach(drawProp);
    for(const f of fish)if(!far.includes(f)&&!f.held)drawFish(f);
    front.forEach(drawProp);
    items.slice().sort((a,b)=>(a.swim?1e5:a.fl)-(b.swim?1e5:b.fl)).forEach(t=>{if(!t.held)drawItem(t)});drawCrab();
    bits.draw(ctx);for(const t of items)if(t.held)drawItem(t);for(const f of fish)if(f.held)drawFish(f)}

  /* a bubble is placed the moment it exists, not one frame later (it used to flash in the top-left corner) */
  function place(b){b.el.style.transform=`translate(${b.x+Math.sin(b.ph)*b.amp}px,${b.y}px)`}
  function frame(t){
    const dt=Math.min((t-last)/1000,.05);last=t;spawnIn-=dt;const W=SW;half=!half&&quiet();ctx=half?NOWHERE:screen;drawReef();ctx=screen;
    if(spawnIn<=0&&bubs.length<8){spawn();spawnIn=.9+Math.random()*.6}
    growBlows();
    /* bubbles nudge each other apart and bounce off the sides */
    for(let i=0;i<bubs.length;i++)for(let j=i+1;j<bubs.length;j++){const p=bubs[i],q=bubs[j];if(p.blowing&&q.blowing)continue;
      const dx=(q.x+q.s/2)-(p.x+p.s/2),dy=(q.y+q.s/2)-(p.y+p.s/2),d=Math.hypot(dx,dy)||1,min=(p.s+q.s)/2*.92;
      if(d<min&&p.mergy&&q.mergy&&t-p.born>1400&&t-q.born>1400&&!p.blowing&&!q.blowing&&merge(p,q)){i=j=99;break}
      if(d<min){const push=(min-d)*1.8;if(!p.blowing)p.vx-=dx/d*push;if(!q.blowing)q.vx+=dx/d*push}}
    for(const b of bubs.slice()){if(b.blowing){b.ph+=dt*4;b.el.style.transform=`translate(${b.x}px,${b.y}px)`;continue}
      b.y-=b.vy*dt;b.x+=b.vx*dt;b.vx*=.94;b.ph+=dt*1.6;
      const lo=two?b.side*W/2:0,hi=two?(b.side+1)*W/2:W;if(b.x<lo){b.x=lo;b.vx=Math.abs(b.vx)*.5}if(b.x+b.s>hi){b.x=hi-b.s;b.vx=-Math.abs(b.vx)*.5}
      place(b);
      if(b.y<-b.s-10){bubs.splice(bubs.indexOf(b),1);b.el.remove()}}
    g.raf(frame);
  }
  layout();stock();const ro=new ResizeObserver(()=>{const r=stage.getBoundingClientRect();if(Math.abs(r.width+ox-W)>2||Math.abs(r.height+oy-H)>2)layout()});ro.observe(stage);g.onEnd(()=>ro.disconnect());
  for(let k=0;k<4;k++){const b=spawn({kind:'none',s:clamp(stage.clientWidth*.16,96,176)*[1,1.12,.86,.95][k]});b.x=(stage.clientWidth-b.s)*[.2,.54,.36,.8][k];b.y=stage.clientHeight*[.2,.16,.52,.36][k];place(b)}
  GAMES.bubbles._debug={get bubs(){return bubs},get pops(){return pops},get target(){return target},get found(){return found},get mode(){return mode},get ear(){return ear},jar:()=>JAR[mode].filter(k=>jarBook().has(k)),
    spawn:(kind)=>spawn({kind}),reef:{props,fish,items,get crab(){return crab},get night(){return night}},hold:(n,x,y)=>addItem(n,x,y)};
  g.hint=()=>{const b=bubs.filter(b=>b.y>60&&b.y<stage.clientHeight-b.s).sort((p,q)=>q.s-p.s)[0];return b?b.el:null};
  g.raf(frame);
  /* keyboard: type the letter or number you see, or Space to pop the nearest bubble */
  g.key(e=>{const k=e.key.toLowerCase();let b=null;
    if(k===' '||k==='enter')b=bubs.slice().sort((p,q)=>q.y-p.y)[0];
    else if(/^[a-z0-9]$/.test(k))b=bubs.find(x=>String(x.key).toLowerCase()===k||(k==='0'&&x.key==='10'));
    if(!b)return false;const r=b.el.getBoundingClientRect();popB(b,r.left+r.width/2,r.top+r.height/2);return true});
}});
