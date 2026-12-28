/* ============================================================
   CHANCE MACHINE — bean machine, dice sums, coin flips
   ============================================================ */
defineGame('chance',{
init(stage,g){
  const ROWS=10;let mode='race',p=.5,bins=new Array(ROWS+1).fill(0),balls=[],total=0,dice=2,sums={},rolls=0,showDice=[],coins={n:0,h:0,hist:[],streak:0,best:0,last:null},frame=0,queue=0;
  const ui=labShell(stage,{label:'Chance machine',top:`${chips('cm',[['race','🏇 Dice race'],['bean','📍 Bean machine'],['dice','🎲 Dice'],['coin','🪙 Coins']],'race')}<span class="sep"></span><span class="pbar" id="ex"></span>`,panel:'<div id="pn"></div>'});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  const C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};
  const diceWays=(n)=>{let w={0:1};for(let d=0;d<n;d++){const nw={};for(const s in w)for(let f=1;f<=6;f++)nw[+s+f]=(nw[+s+f]||0)+w[s];w=nw}return w};
  function ex(){const e=stage.querySelector('#ex');
    e.innerHTML=mode==='race'?`<button class="pbtn go ch-big" id="roll">🎲 Roll</button><button class="pbtn small" id="roll5">Roll 5</button><button class="pbtn ch-big" id="rsay" aria-label="Say it again">🔊</button>`
      :mode==='bean'?`<button class="pbtn small" id="guess">🤔 Guess</button><button class="pbtn small go" data-n="1">Drop 1</button><button class="pbtn small" data-n="10">Drop 10</button><button class="pbtn small" data-n="200">Drop 200</button><button class="pbtn small" data-n="0">🧹 Clear</button>`
      :mode==='dice'?`${chips('dn',[['1','1 die'],['2','2 dice'],['3','3 dice']],String(dice))}<span class="sep"></span><button class="pbtn small go" data-n="1">Roll</button><button class="pbtn small" data-n="100">Roll 100</button><button class="pbtn small" data-n="1000">Roll 1,000</button><button class="pbtn small" data-n="0">🧹</button>`
      :`${secret?`<button class="pbtn small" data-fair="1">⚖️ Fair</button><button class="pbtn small" data-fair="0">🎭 Tricky</button><span class="sep"></span>`:`<button class="pbtn small" id="secret">🕵️ Secret coin</button>`}<button class="pbtn small go" data-n="1">Flip</button><button class="pbtn small" data-n="10">Flip 10</button><button class="pbtn small" data-n="1000">Flip 1,000</button><button class="pbtn small" data-n="0">🧹</button>`}
  /* ---------- 🏇 Dice race (opens here): pick the horse you think will win, then roll. Each horse is a sum; a roll moves
     the horse with that sum one step. Levels follow learn.level('think.predict'): 0 one die (every horse equal), 1 two dice
     with 2, 7 and 12, 2 two dice with 3, 6, 8 and 11, 3 two dice with 4, 5, 7 and 10, 4 three dice. A pick counts as
     right when it is a horse with the most ways to be rolled, whoever wins this time, because that is the lesson. ---------- */
  const RL=[{d:1,h:[1,2,3,4,5,6],to:4},{d:2,h:[2,7,12],to:5},{d:2,h:[3,6,8,11],to:5},{d:2,h:[4,5,7,10],to:6},{d:3,h:[3,10,14,18],to:5}];
  /* two or more children: one shared race and one roll, but each child picks their own horse on their own half of the
     screen (left half = first child, right half = second); RC.pick is the first pick made, RC.picks has both */
  const kids=players.active.slice(0,2),split=kids.length>=2;
  const RC={lv:0,cfg:RL[0],pos:{},pick:null,picks:[null,null],rolled:false,done:false,round:0,smart:0,last:null,spin:0,ask:false,miss:false};
  /* level 0 (one die) has no smart pick, so it is not marked right or wrong: three races, then one honest question, "were
     they all the same?". Answering it once moves the child on to two dice for good (kept in learn.firsts). */
  const perRound=()=>RC.lv===0?3:5;const raceRounds=learn.firsts('chance.race');
  const waysOf=(d,sum)=>diceWays(d)[sum]||0;
  function raceNew(first){RC.ask=false;if(RC.round>=perRound()||first===true){RC.round=0;RC.smart=0;const was=RC.lv;RC.lv=Math.min(RL.length-1,Math.max(learn.level('think.predict',RL.length-1),raceRounds.has('lv0')?1:0));
      if(first!==true&&RC.lv>was){floaty(stage,innerWidth/2,innerHeight*.3,'⬆️ Level up!');say('Level up! A new race.')}}
    RC.cfg=RL[RC.lv];RC.pos={};RC.cfg.h.forEach(h=>RC.pos[h]=0);RC.pick=null;RC.picks=[null,null];RC.rolled=false;RC.done=false;RC.last=null;info();
    g.later(()=>{if(mode==='race'&&!RC.pick)say('Which horse will win? Tap a horse!')},first?600:300)}
  /* sd: the half of the screen the child tapped on. Picks close once the dice are rolled, so nobody picks a horse that is
     already ahead */
  function racePick(h,sd=0){if(RC.done||RC.rolled)return;sd=split?sd:0;if(RC.picks[sd]!=null)return;RC.picks[sd]=h;if(RC.pick==null)RC.pick=h;
    tone(700,.1,'triangle');learn.sayN('You picked horse {n}! Now roll the dice.',h);info()}
  const pickList=()=>RC.picks.filter(h=>h!=null);
  function raceRoll(){if(mode!=='race')return;if(RC.pick==null){say('Which horse will win? Tap a horse!');return}if(RC.done)return;RC.rolled=true;
    const f=[...Array(RC.cfg.d)].map(()=>rint(1,6)),sum=f.reduce((a,b)=>a+b,0);showDice=f;RC.spin=14;RC.last=sum;noise(.25,2400,.8,.1);
    g.later(()=>{if(mode!=='race'||RC.done)return;if(sum in RC.pos){RC.pos[sum]++;tone(400+RC.pos[sum]*90,.08,'triangle');learn.sayN('{n}! That horse moves.',sum)}else learn.sayN('{n}! No horse has that number.',sum);
      if(RC.pos[sum]>=RC.cfg.to)raceEnd(sum);info()},500)}
  function raceEnd(w){RC.done=true;const c=RC.cfg,ways=c.h.map(h=>waysOf(c.d,h)),best=Math.max(...ways),even=!ways.some(w=>w<best),ps=pickList(),smart=!even&&ps.every(h=>waysOf(c.d,h)===best);   /* when every horse has the same ways, no pick is smart or silly: nothing is recorded */RC.round++;if(smart)RC.smart++;
    /* each child's pick is one try; the race counts as smart only when every pick was a horse with the most ways */
    if(!even)for(const h of ps)learn.tried('chance','think.predict',waysOf(c.d,h)===best,'race '+h);const won=ps.includes(w);
    if(won){const r=cv.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.4,40,['#FFC83D','#FF4F7B','#24C786','#fff'],7,'star');cheer()}else chime(3);
    g.later(()=>{learn.sayN('Horse {n} wins!',w);
      g.later(()=>{if(mode!=='race')return;if(even){if(!won)say('Not this time. Try again!')}else if(smart&&!won)say('Good pick! Luck went the other way this time.');else{const top=c.h.filter((h,i)=>ways[i]===best);learn.sayN('{n} has the most ways to be rolled.',top[0])}
        if(RC.round>=perRound()&&even){g.later(()=>{if(mode!=='race')return;RC.ask=true;RC.miss=false;info();say('Did one horse have a better chance, or were they all the same?')},2200);return}
        if(RC.round>=perRound()){const key='lv'+RC.lv,good=RC.smart>=3,first=good&&!raceRounds.has(key);if(good)raceRounds.add(key);
          g.later(()=>{if(mode!=='race')return;if(good){win(stage,null,null,'Smart picks!',true,{star:first});rewards.discover('chance.race','🏇','Sums with more ways to be made come up more often.')}else say('Good try! Look at the ways, then pick again.');raceNew()},2200)}
        else g.later(()=>{if(mode==='race')raceNew()},2600)},1400)},400)}
  /* the level 0 question: right moves on to two dice; wrong is a calm "try again" with the reason, and the card stays */
  function raceAnswer(same){if(!RC.ask)return;learn.tried('chance','think.predict',same,'race even');
    if(same){const first=!RC.miss&&!raceRounds.has('lv0');raceRounds.add('lv0');RC.ask=false;info();win(stage,null,null,'All the same! 🎲',true,{star:first});say('You got it! With one die, every horse has the same chance.');
      rewards.discover('chance.even','🎲','With one die, every number has the same chance.');g.later(()=>{if(mode==='race')raceNew(true)},2600)}
    else{RC.miss=true;tone(330,.15,'sine',.1);say('Not quite. Each number is on the die just once. Try again!')}}
  panel.addEventListener('click',e=>{const b=e.target.closest('[data-even]');if(b)raceAnswer(b.dataset.even==='1')});
  function info(){const pn=panel.querySelector('#pn');
    if(mode==='race'){const c=RC.cfg,ways=c.h.map(h=>waysOf(c.d,h)),tot=6**c.d;
      if(RC.ask){pn.innerHTML=`<div class="fx big hot"><span class="tag">What did you see?</span><div class="row">Did one horse have a better chance, or were they all the same?</div>
        <div class="row ch-ask"><button class="pbtn ch-big" data-even="1">🟰 All the same</button><button class="pbtn ch-big" data-even="0">🏇 One was better</button></div></div>`;return}
      pn.innerHTML=`<div class="fx big hot"><span class="tag">Race ${Math.min(RC.round+1,perRound())} of ${perRound()}</span><div class="row">${split?kids.map((k,i)=>RC.picks[i]==null?`${k.face} ${RC.rolled?'is watching this race.':`taps a horse on the ${i?'right':'left'} side.`}`:`${k.face} picked <b>${RC.picks[i]}</b>.`).join('<br>'):RC.pick==null?'Tap the horse you think will win.':`You picked <b>${RC.pick}</b>.`}</div></div>
        ${RC.done||RC.round>0?`<div class="fx"><span class="tag">Ways to roll each number</span><div class="row">${c.h.map((h,i)=>`<span class="pb sm ${ways[i]===Math.max(...ways)?'both':''}">${h}</span> ${ways[i]}`).join(' &nbsp; ')}</div><div class="row note">out of ${tot} ways the dice can land</div></div>`:''}
        <div class="fx"><span class="tag">How it works</span><div class="row">Roll ${c.d===1?'one die':c.d===2?'two dice':'three dice'}. The horse with that number moves one step. First to the flag wins!</div></div>`;return}
    if(mode==='bean'){const mean=total?bins.reduce((s,c,k)=>s+c*k,0)/total:0;
      patchPanel(pn,`
        <div class="fx big hot"><span class="tag">Chance of bin k</span><div class="row">P(${V('k','#2F6FE0')}) = C(10, ${V('k','#2F6FE0')}) · ${V('p','#E8384F')}<sup>${V('k','#2F6FE0')}</sup> · (1 − ${V('p','#E8384F')})<sup>10 − ${V('k','#2F6FE0')}</sup></div></div>
        <div class="fx"><span class="tag">Middle bin (k = 5)</span><div class="row">C(10,5) = <span class="num">252</span> paths out of 2<sup>10</sup> = <span class="num">1024</span></div><div class="row note">So many ways to land in the middle, so few to reach the edges.</div></div>
        <div class="fx"><span class="tag">Average bin</span><div class="row">expected: 10 × ${V('p','#E8384F')} = <span class="num">${fmt(10*p,1)}</span></div><div class="row">balls so far: <span class="num">${fmt(mean,2)}</span> <span class="note">(${total} balls)</span></div></div>
        <p class="note">Each peg is a coin flip: left or right.</p>`)}
    if(mode==='dice'){const w=diceWays(dice),tot=6**dice,best=Object.entries(w).sort((a,b)=>b[1]-a[1])[0];
      /* with one die every face ties, so there is no single favourite to show */
      const ties=Object.entries(w).filter(e=>e[1]===best[1]).map(e=>e[0]);
      pn.innerHTML=`<div class="fx big hot"><span class="tag">${ties.length>2?'Every face is a tie':'Most likely sum'}</span><div class="row"><span class="num">${ties.length>2?`${ties[0]} to ${ties[ties.length-1]}`:ties.join(' and ')}</span> &nbsp;${frac(best[1],tot)}${dice===2?' = '+frac(1,6):''}${ties.length===2?' each':''}</div></div>
        <div class="fx"><span class="tag">Chance of a sum</span><div class="row">P(sum) = ${frac('ways to make it','all '+tot+' ways')}</div><div class="row note">${dice===2?'7 = 1+6 = 2+5 = 3+4 = 4+3 = 5+2 = 6+1. That is 6 ways!':dice===1?'Every face is equally likely: 1 out of 6.':'With 3 dice, 10 and 11 are the favorites.'}</div></div>
        <div class="fx"><span class="tag">Rolled</span><div class="row"><span class="num">${rolls}</span> times</div><div class="row note">Dots show what should happen. Bars show what did happen.</div></div>`}
    if(mode==='coin'){const r=coins.n?coins.h/coins.n:0;
      pn.innerHTML=`<div class="fx big hot"><span class="tag">Heads so far</span><div class="row">${frac(`<span class="num">${coins.h}</span>`,`<span class="num">${coins.n}</span>`)} = <span class="num">${fmt(r*100,1)}%</span></div></div>
        ${secret?`<div class="fx hot"><span class="tag">🕵️ Secret coin</span><div class="row">Fair coins land heads about half the time. Is this one fair, or tricky? Flip it lots, then decide.</div><div class="row cf-ans"><button class="pbtn small" data-fair="1">⚖️ Fair</button><button class="pbtn small" data-fair="0">🎭 Tricky</button></div></div>`:''}
        <div class="fx"><span class="tag">Should be</span><div class="row">P(heads) = ${frac(1,2)} = <span class="num">50%</span></div><div class="row note">Flip more and the line hugs 50%. That is the law of large numbers.</div></div>
        <div class="fx"><span class="tag">Longest streak</span><div class="row"><span class="num">${coins.best}</span> in a row</div><div class="row note">Chance of 5 heads in a row: (½)<sup>5</sup> = ${frac(1,32)}</div></div>`}}
  /* Slide a finger left or right across the board to tilt it: that sets p, the chance each ball bounces right. A tap drops one ball. */
  function setP(np){np=clamp(Math.round(np*20)/20,.1,.9);if(np===p)return;p=np;bins.fill(0);total=0;balls=[];tone(300+p*500,.04,'sine',.08);info()}
  /* tilting starts only from the top of the board (by the funnel), so a swipe lower down by another child never wipes the curve */
  fingers(cv,{down(f){f.data.x0=f.x;f.data.y0=f.y;if(mode==='race'){const G=raceGeom(),i=Math.floor((f.y-G.top)/G.lane);const h=RC.cfg.h[i];if(h!=null&&f.y>=G.top)racePick(h,f.x<G.W/2?0:1)}},move(f){if(mode!=='bean'||f.data.y0>dims.h*.36)return;if(!f.data.tilt&&Math.abs(f.x-f.data.x0)<14)return;f.data.tilt=true;setP(.5+(f.x-dims.w/2)/(dims.w*.7))},
    up(f){if(mode==='bean'&&guess&&guess.k==null&&!f.data.tilt){const G=beanGeom(),k=clamp(Math.round((f.x-G.cx)/G.dx+ROWS/2),0,ROWS);guess.k=k;guess.start=total;tone(700,.1,'triangle');ui.hint('Now watch 200 balls fall!',2500,true);queue+=200;learn.played('chance','think.predict');return}
      if(mode==='bean'&&!f.data.tilt){queue+=1;learn.played('chance','math.probability');tone(700,.05,'sine',.08)}}});
  cv.addEventListener('wheel',e=>{if(mode!=='bean')return;e.preventDefault();setP(p+(e.deltaY<0?.05:-.05))},{passive:false});
  /* 🤔 Guess: tap the bin where most balls will land, then 200 balls fall and the guess is checked */
  let guess=null;
  /* 🕵️ Fair or not? A secret coin is either fair or tricky (lands heads 70% or 30% of the time). More flips, more evidence. */
  let secret=null;
  for(const el of [panel,stage.querySelector('#ex')])el.addEventListener('click',e=>{const b=e.target.closest('[data-fair]');if(b){e.stopPropagation();judgeCoin(b.dataset.fair==='1')}});
  function judgeCoin(saysFair){if(!secret)return;if(coins.n<20){ui.hint('Flip it at least 20 times first. More flips, better clues!',3500,true);buzz();return}const fair=secret.p===.5,right=saysFair===fair,n=coins.n,r=n?coins.h/n:0;learn.tried('chance','think.evidence',right);
    const why=fair?`It was fair: heads half the time.`:`It was tricky: it landed heads ${secret.p*100}% of the time.`;
    if(right){win(stage,null,null,n>=50?'Detective!':'Good call!',n>=50,{star:n>=50});if(n>=50)rewards.discover('chance.fair','🕵️','More flips give better evidence.');ui.hint(`${why} After ${n} flips you saw ${fmt(r*100,0)}% heads.`,5000)}
    else{buzz();ui.hint(`${why} ${n<50?'Try more flips before deciding!':'Close calls happen. Flip more next time.'}`,5000)}
    secret=null;ex();info()}
  function checkGuess(){if(!guess||guess.k==null||queue>0||balls.length||total-guess.start<200)return;const best=bins.indexOf(Math.max(...bins)),k=guess.k,top=Math.floor((ROWS+1)*p);guess=null;
    /* right = the bin the maths says is most likely, or the one that really got most this time (chance can move the peak by one) */
    const right=k===top||k===best;learn.tried('chance','think.predict',right,k);
    if(right){win(stage,null,null,'You predicted it! 🤔',true);rewards.discover('chance.predict','🤔','Most balls land in the middle because there are the most paths there.')}else if(Math.abs(best-k)===1){ui.hint(`So close! Most landed in bin ${best}.`,3500,true);cheer()}else ui.hint(`Most landed in bin ${best}. Can you guess why?`,3500,true)}
  stage.querySelector('#ex').addEventListener('click',e=>{if(e.target.closest('#roll')){raceRoll();return}if(e.target.closest('#roll5')){for(let i=0;i<5;i++)g.later(raceRoll,i*700);return}if(e.target.closest('#rsay')){say(RC.pick==null?'Which horse will win? Tap a horse!':'Roll the dice!');return}
    if(e.target.closest('#secret')){if(secret)return;secret={p:pick([.5,.5,.7,.3])};coins={n:0,h:0,hist:[],streak:0,best:0,last:null};ex();info();tone(500,.1,'triangle');ui.hint('A secret coin! Is it fair, or tricky? Flip it lots, then press Fair or Tricky.',4500);return}
    if(e.target.closest('#guess')){if(mode!=='bean')return;bins.fill(0);total=0;balls=[];queue=0;info();guess={k:null};ui.hint('Where will most balls land? Tap a bin!',4000,true);tone(600,.08,'triangle');return}const d=e.target.closest('[data-dn]');if(d){stage.querySelectorAll('[data-dn]').forEach(x=>x.classList.toggle('on',x===d));dice=+d.dataset.dn;sums={};rolls=0;showDice=[];info();tone(560,.07,'triangle');return}
    learn.played('chance','math.probability');const b=e.target.closest('[data-n]');if(!b)return;const n=+b.dataset.n;tone(520,.07,'triangle');
    if(mode==='bean'){if(!n){bins.fill(0);total=0;balls=[];queue=0;info();return}queue+=n}
    if(mode==='dice'){if(!n){sums={};rolls=0;showDice=[];info();return}for(let i=0;i<n;i++){const f=[...Array(dice)].map(()=>rint(1,6)),s=f.reduce((a,b)=>a+b,0);sums[s]=(sums[s]||0)+1;rolls++;if(i===n-1)showDice=f}
      if(n===1){showDice.spin=20;noise(.3,2500,.8,.12)}else noise(.5,1500,.5,.1);info()}
    if(mode==='coin'){if(!n){coins={n:0,h:0,hist:[],streak:0,best:0,last:null};secret=null;ex();info();return}for(let i=0;i<n;i++){const h=Math.random()<(secret?secret.p:.5);coins.n++;if(h)coins.h++;coins.streak=coins.last===h?coins.streak+1:1;coins.last=h;coins.best=Math.max(coins.best,coins.streak);if(coins.n%Math.max(1,Math.floor(coins.n/400))===0)coins.hist.push(coins.h/coins.n)}
      if(n===1){coins.spin=24;tone(1400,.08,'sine',.1);tone(1800,.08,'sine',.08,.12)}info()}});
  bindChips(ui.top,'cm',m=>{mode=m;guess=null;ex();if(m==='race')raceNew(true);else info()});
  /* ---------- drawing ---------- */
  function beanGeom(){const W=dims.w,H=dims.h,top=H*.06,bottom=H*.58,dy=(bottom-top)/ROWS,dx=Math.min(W*.8/(ROWS+1),dy*1.2);return{W,H,top,dy,dx,cx:W/2,binTop:bottom+dy*.5,binBot:H-8}}
  function drawBean(){const G=beanGeom();ctx.fillStyle='#14102E';ctx.fillRect(0,0,G.W,G.H);
    {const hx=G.W/2+(p-.5)*G.W*.7,y=G.top*.55+4;ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(G.W*.15,y);ctx.lineTo(G.W*.85,y);ctx.stroke();
     ctx.fillStyle='#FF4F7B';ctx.beginPath();ctx.arc(hx,y,9,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='900 14px Nunito';ctx.textAlign=hx>G.W*.7?'right':'left';ctx.fillText(`p = ${p.toFixed(2)}  ${p>.5?'→ leans right':p<.5?'← leans left':'fair'}`,hx+(hx>G.W*.7?-16:16),y+5);ctx.textAlign='center'}
    for(let r=0;r<ROWS;r++)for(let i=0;i<=r;i++){ctx.fillStyle='#9AA6D6';ctx.beginPath();ctx.arc(G.cx+(i-r/2)*G.dx,G.top+(r+1)*G.dy,4,0,7);ctx.fill()}
    const maxB=Math.max(10,...bins),exp=k=>C(ROWS,k)*p**k*(1-p)**(ROWS-k);const maxE=Math.max(...bins.map((_,k)=>exp(k)))*Math.max(total,1);
    const scale=(G.binBot-G.binTop)/Math.max(maxB,maxE);
    for(let k=0;k<=ROWS;k++){const x=G.cx+(k-ROWS/2)*G.dx,w=G.dx*.8;ctx.fillStyle=`hsl(${200+k*14},80%,60%)`;const h=bins[k]*scale;ctx.fillRect(x-w/2,G.binBot-h,w,h);
      ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='900 12px Nunito,system-ui';ctx.textAlign='center';ctx.fillText(k,x,G.binTop-4)}
    if(total>0){ctx.strokeStyle='#FFC83D';ctx.lineWidth=3;ctx.beginPath();for(let k=0;k<=ROWS;k++){const x=G.cx+(k-ROWS/2)*G.dx,y=G.binBot-exp(k)*total*scale;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
    for(const b of balls){ctx.fillStyle='#FF9AD5';ctx.beginPath();ctx.arc(b.x,b.y,5,0,7);ctx.fill()}
    if(guess){if(guess.k==null){ctx.fillStyle=`rgba(255,200,61,${.15+Math.sin(frame*.1)*.08})`;ctx.fillRect(0,G.binTop,G.W,G.binBot-G.binTop)}else{const x=G.cx+(guess.k-ROWS/2)*G.dx;ctx.font='28px serif';ctx.textAlign='center';ctx.fillText('🤔',x,G.binTop-22)}}
    checkGuess()}
  function stepBean(){const G=beanGeom();if(queue>0&&frame%(queue>50?1:4)===0){const n=Math.min(queue,queue>50?6:1);for(let i=0;i<n;i++)balls.push({r:0,k:0,t:0,x:G.cx,y:G.top});queue-=n}
    for(let i=balls.length-1;i>=0;i--){const b=balls[i];b.t+=.12;if(b.t>=1){b.t=0;b.r++;if(b.r<=ROWS&&Math.random()<p)b.k++;if(b.r>ROWS){bins[b.k]++;total++;balls.splice(i,1);if(total%10===0||queue===0)info();tone(500+b.k*60,.03,'sine',.03);continue}if(balls.length<30)tone(1200+b.r*40,.02,'sine',.02)}
      const r0=Math.min(b.r,ROWS),x0=G.cx+(b.k-r0/2)*G.dx,y0=G.top+r0*G.dy+(b.r?G.dy*.5:0);
      b.x=lerp(b.x,x0,.35);b.y=b.r>=ROWS?lerp(b.y,G.binTop+10,.3):G.top+(b.r+b.t)*G.dy}}
  function drawDice(){const W=dims.w,H=dims.h;ctx.fillStyle='#FDFBF4';ctx.fillRect(0,0,W,H);const w=diceWays(dice),tot=6**dice,keys=Object.keys(w).map(Number),lo=keys[0],hi=keys[keys.length-1],n=hi-lo+1;
    const gx=40,gw=W-80,gy=H*.32,gh=H*.6,bw=gw/n,maxP=Math.max(...Object.values(w))/tot,maxO=rolls?Math.max(...Object.values(sums))/rolls:0,top=Math.max(maxP,maxO)*1.15;
    for(let s=lo;s<=hi;s++){const x=gx+(s-lo)*bw,obs=rolls?(sums[s]||0)/rolls:0,ep=w[s]/tot;ctx.fillStyle=`hsl(${(s-lo)*360/n},70%,62%)`;ctx.fillRect(x+bw*.12,gy+gh-obs/top*gh,bw*.76,obs/top*gh);
      ctx.fillStyle='#1D1842';ctx.beginPath();ctx.arc(x+bw/2,gy+gh-ep/top*gh,6,0,7);ctx.fill();ctx.font='900 14px Nunito,system-ui';ctx.textAlign='center';ctx.fillText(s,x+bw/2,gy+gh+18)}
    ctx.strokeStyle='#1D1842';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(gx,gy+gh);ctx.lineTo(gx+gw,gy+gh);ctx.stroke();
    // dice faces
    const sz=Math.min(H*.18,90),pip=[[],[[.5,.5]],[[.25,.25],[.75,.75]],[[.25,.25],[.5,.5],[.75,.75]],[[.25,.25],[.75,.25],[.25,.75],[.75,.75]],[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],[[.25,.25],[.75,.25],[.25,.5],[.75,.5],[.25,.75],[.75,.75]]];
    const faces=showDice.length?showDice:[...Array(dice)].map(()=>0);if(showDice.spin>0)showDice.spin--;
    faces.forEach((f,i)=>{const x=W/2+(i-(faces.length-1)/2)*sz*1.3,y=H*.14,v=showDice.spin>0?rint(1,6):f;ctx.save();ctx.translate(x,y);ctx.rotate(showDice.spin>0?Math.sin(frame)*0.4:0);
      ctx.fillStyle='#fff';ctx.strokeStyle='#1D1842';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(-sz/2,-sz/2,sz,sz,sz*.18);ctx.fill();ctx.stroke();ctx.fillStyle='#E8384F';
      for(const [px,py] of pip[v]||[]){ctx.beginPath();ctx.arc(-sz/2+px*sz,-sz/2+py*sz,sz*.09,0,7);ctx.fill()}ctx.restore()});
    if(showDice.length&&!(showDice.spin>0)){ctx.fillStyle='#1D1842';ctx.font=`900 ${sz*.35}px Nunito,system-ui`;ctx.textAlign='left';ctx.fillText('= '+showDice.reduce((a,b)=>a+b,0),W/2+faces.length*sz*.68,H*.14+sz*.12)}}
  function raceGeom(){const W=dims.w,H=dims.h,top=Math.min(H*.3,150),n=RC.cfg.h.length,lane=Math.min(80,(H-top-14)/n);return{W,H,top,lane,x0:96,x1:W-56}}
  function drawRace(){const G=raceGeom(),c=RC.cfg;ctx.fillStyle='#E9F7E4';ctx.fillRect(0,0,G.W,G.H);
    // dice
    const sz=Math.min(G.top*.55,74);if(RC.spin>0)RC.spin--;const fs=showDice.length===c.d?showDice:[...Array(c.d)].map(()=>0),pip=[[],[[.5,.5]],[[.25,.25],[.75,.75]],[[.25,.25],[.5,.5],[.75,.75]],[[.25,.25],[.75,.25],[.25,.75],[.75,.75]],[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],[[.25,.25],[.75,.25],[.25,.5],[.75,.5],[.25,.75],[.75,.75]]];
    fs.forEach((f,i)=>{const x=G.W/2+(i-(fs.length-1)/2)*sz*1.3,y=G.top*.42,v=RC.spin>0?rint(1,6):f;ctx.save();ctx.translate(x,y);ctx.rotate(RC.spin>0?Math.sin(frame)*.4:0);ctx.fillStyle='#fff';ctx.strokeStyle='#1D1842';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(-sz/2,-sz/2,sz,sz,sz*.18);ctx.fill();ctx.stroke();ctx.fillStyle='#E8384F';for(const [px,py] of pip[v]||[]){ctx.beginPath();ctx.arc(-sz/2+px*sz,-sz/2+py*sz,sz*.09,0,7);ctx.fill()}ctx.restore()});
    if(RC.last!=null&&!(RC.spin>0)){ctx.fillStyle='#1D1842';ctx.font=`900 ${sz*.45}px Nunito,system-ui`;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('= '+RC.last,G.W/2+fs.length*sz*.68,G.top*.42)}
    // lanes
    c.h.forEach((h,i)=>{const y=G.top+i*G.lane,mid=y+G.lane/2,picked=RC.picks.includes(h),hot=RC.last===h&&!(RC.spin>0);ctx.fillStyle=picked?'rgba(255,200,61,.45)':i%2?'rgba(255,255,255,.55)':'rgba(255,255,255,.3)';ctx.fillRect(0,y,G.W,G.lane-4);
      ctx.fillStyle='#1D1842';ctx.font=`900 ${Math.min(30,G.lane*.45)}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(h,40,mid);
      for(let k=1;k<=c.to;k++){const x=G.x0+(G.x1-G.x0)*k/c.to;ctx.strokeStyle='rgba(29,24,66,.15)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+6);ctx.lineTo(x,y+G.lane-10);ctx.stroke()}
      ctx.font=`${Math.min(34,G.lane*.55)}px serif`;ctx.fillText('🏁',G.x1+28,mid);const x=G.x0+(G.x1-G.x0)*(RC.pos[h]||0)/c.to;ctx.save();ctx.translate(x,mid+(hot?Math.sin(frame*.5)*3:0));ctx.scale(-1,1);ctx.fillText('🏇',0,0);ctx.restore();
      if(picked&&!split){ctx.font='900 13px Nunito,system-ui';ctx.fillText('your pick',40,mid+G.lane*.32)}
      /* with two children each pick shows that child's face beside the number */
      if(split){ctx.font=`${Math.min(24,G.lane*.38)}px serif`;kids.forEach((k,j)=>{if(RC.picks[j]===h)ctx.fillText(k.face,70,mid+(j?1:-1)*G.lane*.2)})}})
    /* each child's face in the top corner of their half, so they know where to tap */
    if(split&&!RC.rolled){ctx.font=`${Math.min(40,G.top*.4)}px serif`;ctx.textAlign='center';ctx.textBaseline='middle';kids.forEach((k,j)=>{ctx.globalAlpha=RC.picks[j]==null?1:.45;ctx.fillText(k.face,j?G.W-30:30,26)});ctx.globalAlpha=1;
      ctx.strokeStyle='rgba(29,24,66,.18)';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(G.W/2,G.top);ctx.lineTo(G.W/2,G.H);ctx.stroke();ctx.setLineDash([])}}
  function drawCoin(){const W=dims.w,H=dims.h;ctx.fillStyle='#FDFBF4';ctx.fillRect(0,0,W,H);
    const gx=50,gw=W-80,gy=H*.36,gh=H*.55;ctx.strokeStyle='rgba(29,24,66,.15)';ctx.lineWidth=1;for(const v of [0,.25,.5,.75,1]){const y=gy+gh-v*gh;ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx+gw,y);ctx.stroke();ctx.fillStyle='#1D1842';ctx.font='800 12px Nunito';ctx.textAlign='right';ctx.fillText(v*100+'%',gx-6,y+4)}
    ctx.strokeStyle='#FFC83D';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(gx,gy+gh/2);ctx.lineTo(gx+gw,gy+gh/2);ctx.stroke();ctx.setLineDash([]);
    const hs=coins.hist;if(hs.length>1){ctx.strokeStyle='#E8384F';ctx.lineWidth=3;ctx.beginPath();hs.forEach((v,i)=>{const x=gx+i/(hs.length-1)*gw,y=gy+gh-v*gh;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()}
    const r=Math.min(H*.12,60),x=W/2,y=H*.17,sp=coins.spin>0?coins.spin--:0,sq=sp?Math.abs(Math.cos(sp*.5)):1,heads=sp?(sp%4<2):coins.last!==false;
    ctx.save();ctx.translate(x,y-(sp?Math.sin(sp/24*Math.PI)*30:0));ctx.scale(1,sq);ctx.fillStyle=heads?'#FFC83D':'#C9C2BA';ctx.strokeStyle='#1D1842';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#1D1842';ctx.font=`900 ${r*.8}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(coins.n?(heads?'H':'T'):'?',0,2);ctx.restore()}
  function resize(){dims=fitCanvas(cv)}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  ex();raceNew(true);
  g.hint=()=>{if(mode!=='race')return null;if(RC.ask)return panel.querySelector('[data-even="1"]');if(RC.pick==null){const G=raceGeom(),r=cv.getBoundingClientRect();return{x:r.left+40,y:r.top+G.top+G.lane/2}}return RC.done?null:stage.querySelector('#roll')};
  g.key(e=>{const k=e.key;if(/^[1-4]$/.test(k)&&!e.shiftKey&&mode!=='race'){ui.top.querySelectorAll('[data-cm]')[+k-1].click();return true}
    if(mode==='race'){if(/^[0-9]$/.test(k)){const h=RC.cfg.h[+k-1];if(h!=null)racePick(h);return true}if(k===' '||k==='Enter'){raceRoll();return true}}
    if(k===' '||k==='Enter'){const bs=[...stage.querySelectorAll('#ex [data-n]')].filter(b=>b.dataset.n!=='0');(e.shiftKey?bs[bs.length-1]:bs[0]).click();return true}
    if(k.toLowerCase()==='c'){stage.querySelector('#ex [data-n="0"]').click();return true}return false});
  g.loop(()=>{frame++;ctx.setTransform(dims.d,0,0,dims.d,0,0);if(mode==='bean'){stepBean();drawBean()}if(mode==='dice')drawDice();if(mode==='coin')drawCoin();if(mode==='race')drawRace()});
  GAMES.chance._debug={RC,RL,raceNew,racePick,raceRoll,raceAnswer,waysOf,get bins(){return bins},get total(){return total},get sums(){return sums},get rolls(){return rolls},get coins(){return coins},get p(){return p}};
}});
