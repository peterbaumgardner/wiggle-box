/* ============================================================
   CHANCE MACHINE: the old carnival. Dice derby, bean machine, dice sums, coin flips
   ============================================================ */
defineGame('chance',{
init(stage,g){
  const ROWS=10;let mode='race',p=.5,bins=new Array(ROWS+1).fill(0),balls=[],total=0,dice=2,sums={},rolls=0,showDice=[],coins={n:0,h:0,hist:[],streak:0,best:0,last:null},frame=0,queue=0;
  const I=(n,px=34)=>art.html('chance','i-'+n,px,'ch-i');
  const ui=labShell(stage,{label:'Chance machine',top:`${chips('cm',[['race',I('race')+'Dice race'],['bean',I('bean')+'Bean machine'],['dice',I('dice')+'Dice'],['coin',I('coin')+'Coins']],'race')}<span class="sep"></span><span class="pbar" id="ex"></span>`,panel:'<div id="pn"></div>'});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  const C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};
  const diceWays=(n)=>{let w={0:1};for(let d=0;d<n;d++){const nw={};for(const s in w)for(let f=1;f<=6;f++)nw[+s+f]=(nw[+s+f]||0)+w[s];w=nw}return w};
  function ex(){const e=stage.querySelector('#ex');
    e.innerHTML=mode==='race'?`<button class="pbtn go ch-big" id="roll">${I('dice',44)}Roll</button><button class="pbtn small" id="roll5">Roll 5</button><button class="pbtn ch-big" id="rsay" aria-label="Say it again">${I('say',40)}</button>`
      :mode==='bean'?`<button class="pbtn small" id="guess">${I('guess')}Guess</button><button class="pbtn small go" data-n="1">Drop 1</button><button class="pbtn small" data-n="10">Drop 10</button><button class="pbtn small" data-n="200">Drop 200</button><button class="pbtn small" data-n="0">${I('clear')}Clear</button>`
      :mode==='dice'?`${chips('dn',[['1','1 die'],['2','2 dice'],['3','3 dice']],String(dice))}<span class="sep"></span><button class="pbtn small go" data-n="1">Roll</button><button class="pbtn small" data-n="100">Roll 100</button><button class="pbtn small" data-n="1000">Roll 1,000</button><button class="pbtn small" data-n="0" aria-label="Clear">${I('clear')}</button>`
      :`${secret?`<button class="pbtn small" data-fair="1">${I('fair')}Fair</button><button class="pbtn small" data-fair="0">${I('trick')}Tricky</button><span class="sep"></span>`:`<button class="pbtn small" id="secret">${I('secret')}Secret coin</button>`}<button class="pbtn small go" data-n="1">Flip</button><button class="pbtn small" data-n="10">Flip 10</button><button class="pbtn small" data-n="1000">Flip 1,000</button><button class="pbtn small" data-n="0" aria-label="Clear">${I('clear')}</button>`}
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
      if(first!==true&&RC.lv>was){floaty(stage,innerWidth/2,innerHeight*.3,'Level up!');say('Level up! A new race.')}}
    RC.cfg=RL[RC.lv];RC.pos={};still=null;RC.cfg.h.forEach(h=>RC.pos[h]=0);RC.pick=null;RC.picks=[null,null];RC.rolled=false;RC.done=false;RC.last=null;info();
    g.later(()=>{if(mode==='race'&&!RC.pick)say('Which horse will win? Tap a horse!')},first?600:300)}
  /* sd: the half of the screen the child tapped on. Picks close once the dice are rolled, so nobody picks a horse that is
     already ahead */
  function racePick(h,sd=0){if(RC.done||RC.rolled)return;sd=split?sd:0;if(RC.picks[sd]!=null)return;RC.picks[sd]=h;if(RC.pick==null)RC.pick=h;
    tone(700,.1,'triangle');learn.sayN('Horse {n}! Now roll the dice.',h);info()}
  const pickList=()=>RC.picks.filter(h=>h!=null);
  function raceRoll(){if(mode!=='race')return;if(RC.pick==null){say('Which horse will win? Tap a horse!');return}if(RC.done)return;RC.rolled=true;
    const f=[...Array(RC.cfg.d)].map(()=>rint(1,6)),sum=f.reduce((a,b)=>a+b,0);showDice=f;RC.spin=14;RC.last=sum;tumble(f);noise(.25,2400,.8,.1);
    g.later(()=>{if(mode!=='race'||RC.done)return;if(sum in RC.pos){RC.pos[sum]++;rear[RC.cfg.h.indexOf(sum)].kick(-.06);tone(400+RC.pos[sum]*90,.08,'triangle');say(learn.num(sum)+' That horse moves.')}else say(learn.num(sum)+' No horse has that number.');
      if(RC.pos[sum]>=RC.cfg.to)raceEnd(sum);info()},500)}
  function raceEnd(w){RC.done=true;const c=RC.cfg,ways=c.h.map(h=>waysOf(c.d,h)),best=Math.max(...ways),even=!ways.some(w=>w<best),ps=pickList(),smart=!even&&ps.every(h=>waysOf(c.d,h)===best);   /* when every horse has the same ways, no pick is smart or silly: nothing is recorded */RC.round++;if(smart)RC.smart++;
    /* each child's pick is one try; the race counts as smart only when every pick was a horse with the most ways */
    if(!even)for(const h of ps)learn.tried('chance','think.predict',waysOf(c.d,h)===best,'race '+h);const won=ps.includes(w);
    joyT=120;if(won)laugh();if(won){const r=cv.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.4,40,['#FFC83D','#FF4F7B','#24C786','#fff'],7,'star');cheer()}else chime(3);
    g.later(()=>{learn.sayN('Horse {n} wins!',w);
      g.later(()=>{if(mode!=='race')return;if(even){if(!won)say('Not this time. Try again!')}else if(smart&&!won)say('Good pick! Luck went the other way this time.');else{const top=c.h.filter((h,i)=>ways[i]===best);say(`${learn.num(top[0])} That number has the most ways to be rolled.`)}
        if(RC.round>=perRound()&&even){g.later(()=>{if(mode!=='race')return;RC.ask=true;RC.miss=false;info();say('Did one horse have a better chance, or were they all the same?')},2200);return}
        if(RC.round>=perRound()){const key='lv'+RC.lv,good=RC.smart>=3,first=good&&!raceRounds.has(key);if(good)raceRounds.add(key);
          g.later(()=>{if(mode!=='race')return;if(good){win(stage,null,null,'Smart picks!',true,{star:first});rewards.discover('chance.race','🏇','Sums with more ways to be made come up more often.')}else say('Good try! Look at the ways, then pick again.');raceNew()},2200)}
        else g.later(()=>{if(mode==='race')raceNew()},2600)},1400)},400)}
  /* the level 0 question: right moves on to two dice; wrong is a calm "try again" with the reason, and the card stays */
  function raceAnswer(same){if(!RC.ask)return;learn.tried('chance','think.predict',same,'race even');
    if(same){const first=!RC.miss&&!raceRounds.has('lv0');raceRounds.add('lv0');RC.ask=false;info();win(stage,null,null,'\u2060All the same!',true,{star:first});say('You got it! With one die, every horse has the same chance.');
      rewards.discover('chance.even','🎲','With one die, every number has the same chance.');g.later(()=>{if(mode==='race')raceNew(true)},2600)}
    else{RC.miss=true;tone(330,.15,'sine',.1);say('Not quite. Each number is on the die just once. Try again!')}}
  panel.addEventListener('click',e=>{const b=e.target.closest('[data-even]');if(b)raceAnswer(b.dataset.even==='1')});
  function info(){const pn=panel.querySelector('#pn');
    if(mode==='race'){const c=RC.cfg,ways=c.h.map(h=>waysOf(c.d,h)),tot=6**c.d;
      if(RC.ask){pn.innerHTML=`<div class="fx big hot"><span class="tag">What did you see?</span><div class="row">Did one horse have a better chance, or were they all the same?</div>
        <div class="row ch-ask"><button class="pbtn ch-big" data-even="1">${I('same',44)}All the same</button><button class="pbtn ch-big" data-even="0">${I('race',44)}One was better</button></div></div>`;return}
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
        ${secret?`<div class="fx hot"><span class="tag">Secret coin</span><div class="row">Fair coins land heads about&#8288; half the time. Is this one fair,&#8288; or tricky? Flip it lots,&#8288; then decide.</div><div class="row cf-ans"><button class="pbtn small" data-fair="1">${I('fair')}Fair</button><button class="pbtn small" data-fair="0">${I('trick')}Tricky</button></div></div>`:''}
        <div class="fx"><span class="tag">Should be</span><div class="row">P(heads) = ${frac(1,2)} = <span class="num">50%</span></div><div class="row note">Flip more and the line hugs 50%. That is the law of large numbers.</div></div>
        <div class="fx"><span class="tag">Longest streak</span><div class="row"><span class="num">${coins.best}</span> in a row</div><div class="row note">Chance of 5 heads in a row: (½)<sup>5</sup> = ${frac(1,32)}</div></div>`}}
  /* Slide a finger left or right across the board to tilt it: that sets p, the chance each ball bounces right. A tap drops one ball. */
  function setP(np){np=clamp(Math.round(np*20)/20,.1,.9);if(np===p)return;p=np;bins.fill(0);total=0;balls=[];tone(300+p*500,.04,'sine',.08);info()}
  /* tilting starts only from the top of the board (by the funnel), so a swipe lower down by another child never wipes the curve */
  fingers(cv,{down(f){f.data.x0=f.x;f.data.y0=f.y;if(scenery(f)){f.data.poke=true;return}if(mode==='race'){const G=raceGeom(),i=Math.floor((f.y-G.top)/G.lane);const h=RC.cfg.h[i];if(h!=null&&f.y>=G.top)racePick(h,f.x<G.W/2?0:1)}},move(f){if(dragOn(f)||mode!=='bean'||f.data.y0>dims.h*.36)return;if(!f.data.tilt&&Math.abs(f.x-f.data.x0)<14)return;f.data.tilt=true;setP(.5+(f.x-dims.w/2)/(dims.w*.7))},
    up(f){if(dragEnd(f))return;if(mode==='bean'&&guess&&guess.k==null&&!f.data.tilt){const G=beanGeom(),k=clamp(Math.round((f.x-G.cx)/G.dx+ROWS/2),0,ROWS);guess.k=k;guess.start=total;tone(700,.1,'triangle');ui.hint('Now watch 200 balls fall!',2500,true);queue+=200;learn.played('chance','think.predict');return}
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
      tumble(showDice);if(n===1){showDice.spin=20;noise(.3,2500,.8,.12)}else noise(.5,1500,.5,.1);info()}
    if(mode==='coin'){if(!n){coins={n:0,h:0,hist:[],streak:0,best:0,last:null};secret=null;ex();info();return}for(let i=0;i<n;i++){const h=Math.random()<(secret?secret.p:.5);coins.n++;if(h)coins.h++;coins.streak=coins.last===h?coins.streak+1:1;coins.last=h;coins.best=Math.max(coins.best,coins.streak);if(coins.n%Math.max(1,Math.floor(coins.n/400))===0)coins.hist.push(coins.h/coins.n)}
      if(n===1){coins.spin=24;tone(1400,.08,'sine',.1);tone(1800,.08,'sine',.08,.12)}info()}});
  bindChips(ui.top,'cm',m=>{mode=m;guess=null;ex();if(m==='race')raceNew(true);else info()});
  /* ---------- drawing: the painted-wood carnival (pictures from art-src/chance, placed here) ---------- */
  function beanGeom(){const W=dims.w,H=dims.h,tall=H>W*1.15,top=H*(tall?.2:.235),bottom=H*(tall?.62:.655),dy=(bottom-top)/ROWS,dx=Math.min(W*.84/(ROWS+1),dy*2);return{W,H,top,dy,dx,cx:W/2,binTop:bottom+dy*.5,binBot:H-(tall?26:20)}}
  /* the derby: lanes step to the left towards the front (sl), so every horse and jockey can be seen at the start */
  function raceGeom(){const W=dims.w,H=dims.h,n=RC.cfg.h.length,small=W<620,mid=!small&&W<H*1.2,top=H*(small?.36:.385),lane=Math.min(small?104:122,(H-top-(small?12:18))/n),sl=small?Math.min(19,84/n):Math.min(66,W*(mid?.2:.3)/n),hw=Math.min(lane*(small?1.6:2.25),W*(small?.3:.2),230);
    return{W,H,top,lane,small,mid,sl,hw,x0:small?72:128,x1:W-(small?46:mid?90:112)-sl*(n-1),n}}
  const laneX=(G,i)=>(G.n-1-i)*G.sl;
  const horseX=(G,i,v)=>G.x0+laneX(G,i)+G.hw*.36+(G.x1-G.x0-G.hw*.72)*Math.min(1.06,v/RC.cfg.to);
  const A=(n,x,y,w,o)=>art.draw(ctx,'chance',n,x,y,w,o),ratio=n=>{const s=art.size('chance',n);return s[1]/s[0]};
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,RYE='"Rye",Georgia,serif',txt=(t,x,y,px,c,o={})=>{ctx.font=`${o.f||''} ${px}px ${o.fam||RYE}`;ctx.textAlign=o.a||'center';ctx.textBaseline='middle';if(o.s){ctx.lineJoin='round';ctx.strokeStyle=o.s;ctx.lineWidth=o.w||px*.2;ctx.strokeText(t,x,y)}ctx.fillStyle=c;ctx.fillText(t,x,y)};
  const NIGHT=pick(['','rgba(16,14,70,.26)','rgba(150,30,70,.12)']);   // another evening every visit
  const bgFair=new Image();bgFair.addEventListener('load',()=>{still=null});bgFair.src='games/chance/art/bg-fair.webp';
  const COL={red:'#c8312b',cream:'#f6e2b8',teal:'#2a8a84',gold:'#eaa92e',navy:'#234a66',brown:'#7a3f22',ink:'#3b1512'};
  /* ---- still scenery, painted once per size and mode ---- */
  let still=null,stillKey='';
  function board(k,x,y,w,h,c,r=0){k.save();k.beginPath();k.roundRect(x,y,w,h,r);k.fillStyle=c;k.fill();k.clip();const gh=150;for(let yy=y;yy<y+h;yy+=gh)for(let xx=x;xx<x+w;xx+=900)art.draw(k,'chance','grain',xx+450,yy+75,900,{h:gh});k.restore()}
  function frameBox(k,x,y,w,h,t,c,inside){board(k,x-t,y-t,w+t*2,h+t*2,c,t*.9);k.lineWidth=3;k.strokeStyle=COL.ink;k.beginPath();k.roundRect(x-t,y-t,w+t*2,h+t*2,t*.9);k.stroke();k.strokeStyle='rgba(255,236,190,.55)';k.lineWidth=2.5;k.beginPath();k.roundRect(x-t+4,y-t+4,w+t*2-8,h+t*2-8,t*.7);k.stroke();
    k.save();k.beginPath();k.roundRect(x,y,w,h,8);k.fillStyle=inside;k.fill();k.clip();const gr=k.createLinearGradient(0,y,0,y+h*.3);gr.addColorStop(0,'rgba(0,0,0,.42)');gr.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=gr;k.fillRect(x,y,w,h*.3);k.restore();k.lineWidth=3;k.strokeStyle=COL.ink;k.beginPath();k.roundRect(x,y,w,h,8);k.stroke()}
  function chalk(k,x,y,w,h){frameBox(k,x,y,w,h,16,COL.brown,'#24403c');k.save();k.beginPath();k.rect(x,y,w,h);k.clip();k.globalAlpha=.03;k.strokeStyle='#fff';k.lineCap='round';for(let i=0;i<14;i++){k.lineWidth=14+i%4*12;k.beginPath();const a=(i*137%100)/100,b=(i*71%100)/100;k.moveTo(x+w*a,y+h*b);k.quadraticCurveTo(x+w*(a+.2),y+h*(b-.12),x+w*(a+.34),y+h*(b+.05));k.stroke()}k.restore();
    for(const [px,py,sx,sy] of [[x-19,y-19,1,1],[x+w+19,y-19,-1,1],[x-19,y+h+19,1,-1],[x+w+19,y+h+19,-1,-1]])art.draw(k,'chance','corner',px,py,54,{ax:0,ay:0,sx,sy})}
  function bake(){const W=dims.w,H=dims.h,key=[mode,W,H,dims.d,mode==='race'?RC.lv:0].join();if(still&&key===stillKey)return;stillKey=key;still=document.createElement('canvas');still.width=cv.width;still.height=cv.height;const k=still.getContext('2d');k.setTransform(dims.d,0,0,dims.d,0,0);
    k.fillStyle='#2c6a78';k.fillRect(0,0,W,H);const G=mode==='race'?raceGeom():null,hz=G?G.top:H*.8,bw=Math.max(W,hz*1.35*16/9),bh=bw*9/16;if(bgFair.naturalWidth){k.drawImage(bgFair,(W-bw)/2,hz*1.06-bh*.84,bw,bh)}if(NIGHT){k.fillStyle=NIGHT;k.fillRect(0,0,W,H)}
    const u=Math.min(hz*.62,230),tn=(n,x,w,y=hz)=>art.draw(k,'chance',n,x,y+3,w,{ay:1});
    if(W>620){tn('tent2',W*.37,u*1.05);tn('tent1',W*.63,u*1.25);if(mode!=='race'){tn('tent2',W*.93,u*1.2);tn('tent1',W*.1,u*1.3)}}else tn('tent2',W*.42,u*.8);
    if(G){/* the painted track board */
      const c=RC.cfg,n=G.n,yb=G.top+G.lane*n,L=i=>laneX(G,i-.5),xl=G.small?6:18,xr=G.x1+(G.small?38:104),cs=[COL.teal,'#d7893a','#5b7fae','#b84b3c','#8a9a45','#7d568f'];
      k.fillStyle='rgba(20,8,14,.45)';k.fillRect(0,G.top-4,W,H);board(k,0,G.top-5,W,H,'#93502a');
      for(let i=0;i<n;i++){const y=G.top+i*G.lane,a=L(i),b=L(i+1);k.save();k.beginPath();k.moveTo(xl+a,y);k.lineTo(xr+a,y);k.lineTo(xr+b,y+G.lane);k.lineTo(xl+b,y+G.lane);k.closePath();k.clip();board(k,xl-10,y,xr+G.sl*n,G.lane+1,cs[(i+RC.lv)%6]);
        k.fillStyle='rgba(255,240,200,.16)';k.fillRect(0,y,W,G.lane*.12);k.fillStyle='rgba(40,8,8,.3)';k.fillRect(0,y+G.lane*.9,W,G.lane*.12);
        const sy=y+G.lane*.8;txt2(k,NAMES[skins[i]],G.x0+a+G.hw*1.05,y+G.lane*.4,Math.min(30,G.lane*.36),'rgba(255,240,205,.5)');
        k.strokeStyle=COL.ink;k.lineWidth=7;k.lineCap='round';k.beginPath();k.moveTo(G.x0+a-6,sy);k.lineTo(G.x1+a+6,sy);k.stroke();k.strokeStyle='#b98a45';k.lineWidth=2;k.beginPath();k.moveTo(G.x0+a-6,sy+4);k.lineTo(G.x1+a+6,sy+4);k.stroke();
        for(let q=1;q<=c.to;q++){const x=horseX(G,i,q);k.fillStyle=q===c.to?COL.gold:COL.cream;k.strokeStyle=COL.ink;k.lineWidth=2.5;k.beginPath();for(let t=0;t<10;t++){const r=(t%2?.45:1)*Math.min(13,G.lane*.17),an=-Math.PI/2+t*Math.PI/5;k.lineTo(x+r*Math.cos(an),sy+r*.75*Math.sin(an))}k.closePath();k.fill();k.stroke()}
        const fx=G.x1+a-(G.small?4:0),sq=G.lane/5;for(let r=0;r<5;r++)for(let q=0;q<2;q++){k.fillStyle=(r+q)%2?'#2a1a1c':'#fff3dc';k.fillRect(fx+(q-1)*sq*.9-r*G.sl/5+sq,y+r*sq,sq*.9+1,sq+1)}
        k.restore();k.strokeStyle=COL.ink;k.lineWidth=3;k.beginPath();k.moveTo(xl+a,y);k.lineTo(xr+a,y);k.stroke()}
      k.strokeStyle='#8a5a16';k.lineWidth=13;k.beginPath();k.moveTo(xl+L(0),G.top);k.lineTo(xr+L(0),G.top);k.lineTo(xr+L(n),yb);k.lineTo(xl+L(n),yb);k.closePath();k.stroke();k.strokeStyle='#f0bd4c';k.lineWidth=8;k.beginPath();k.moveTo(xl+L(0),G.top);k.lineTo(xr+L(0),G.top);k.lineTo(xr+L(n),yb);k.lineTo(xl+L(n),yb);k.closePath();k.stroke()}
    else{board(k,0,H*.8,W,H*.2+4,'#8a4a26');k.fillStyle='rgba(255,220,160,.3)';k.fillRect(0,H*.8,W,4);k.strokeStyle='rgba(40,10,10,.5)';k.lineWidth=3;for(let y=H*.87;y<H;y+=H*.07){k.beginPath();k.moveTo(0,y);k.lineTo(W,y);k.stroke()}}
    if(mode==='bean'){const G=beanGeom(),bw=G.dx*(ROWS+1)+22,x=G.cx-bw/2,y=G.top-G.dy*.7;k.fillStyle='rgba(20,6,14,.4)';k.beginPath();k.roundRect(x-14,y,bw+44,G.H-y,20);k.fill();
      art.draw(k,'chance','crown',G.cx,y-6,Math.min(bw*.8,G.top*2.1),{ay:1});frameBox(k,x,y,bw,G.binBot-y+4,18,COL.red,'#123c46');k.save();k.beginPath();k.rect(x,y,bw,G.binBot-y);k.clip();k.globalAlpha=.16;k.fillStyle='#4fb8ae';for(let i=0;i<24;i++){const a=i*Math.PI/12;if(i%2)continue;k.beginPath();k.moveTo(G.cx,G.top+G.dy*4);k.lineTo(G.cx+Math.cos(a)*900,G.top+G.dy*4+Math.sin(a)*900);k.lineTo(G.cx+Math.cos(a+.26)*900,G.top+G.dy*4+Math.sin(a+.26)*900);k.fill()}k.globalAlpha=1;k.restore();
      for(let r=0;r<ROWS;r++)for(let i=0;i<=r;i++)art.draw(k,'chance','peg',G.cx+(i-r/2)*G.dx,G.top+(r+1)*G.dy+2,Math.min(19,G.dx*.42));
      for(const [px,py,sx,sy] of [[x-20,y-20,1,1],[x+bw+20,y-20,-1,1]])art.draw(k,'chance','corner',px,py,66,{ax:0,ay:0,sx,sy})}
    if(mode==='dice'||mode==='coin'){const c=chartBox();chalk(k,c.x,c.y,c.w,c.h)}}
  const txt2=(k,t,x,y,px,c)=>{k.font=`${px}px ${RYE}`;k.textAlign='left';k.textBaseline='middle';k.fillStyle=c;k.fillText(t,x,y)};
  function chartBox(){const W=dims.w,H=dims.h;return W<H*1.1?{x:28,y:H*.47,w:W-56,h:H*.47}:{x:W*.44,y:H*.12,w:W*.52,h:H*.74}}

  /* ---- dice: real little cubes. Each face is a painted picture put on with a sheared transform ---- */
  const qm=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
  const qa=(x,y,z,t)=>{const l=Math.hypot(x,y,z)||1,s=Math.sin(t/2);return[Math.cos(t/2),x/l*s,y/l*s,z/l*s]},qr=(q,v)=>{const p=qm(qm(q,[0,...v]),[q[0],-q[1],-q[2],-q[3]]);return[p[1],p[2],p[3]]};
  const qs=(a,b,t)=>{const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,q=a.map((v,i)=>v*(1-t)+b[i]*d*t),l=Math.hypot(...q)||1;return q.map(v=>v/l)};
  const FACE={1:[[0,0,1],[1,0,0],[0,1,0]],6:[[0,0,-1],[-1,0,0],[0,1,0]],2:[[1,0,0],[0,0,-1],[0,1,0]],5:[[-1,0,0],[0,0,1],[0,1,0]],3:[[0,-1,0],[1,0,0],[0,0,1]],4:[[0,1,0],[1,0,0],[0,0,-1]]};
  const SHOW={1:qa(1,0,0,0),6:qa(0,1,0,Math.PI),2:qa(0,1,0,-Math.PI/2),5:qa(0,1,0,Math.PI/2),3:qa(1,0,0,-Math.PI/2),4:qa(1,0,0,Math.PI/2)};
  const pose=f=>qm(qa(0,0,1,-.1),qm(qa(1,0,0,-.42),qm(qa(0,1,0,.5),SHOW[f]||SHOW[1])));
  let cubes=[];
  const newCube=()=>{const f=rint(1,6);return{x:0,y:0,hx:0,hy:0,s:60,z:0,vx:0,vy:0,q:pose(f),f,t:0,T:0,ax:[1,1,0],m:'rest',sq:art.spring()}};
  function setCubes(n,home,s){while(cubes.length<n)cubes.push({...newCube(),fresh:true});cubes.length=n;cubes.forEach((c,i)=>{const [x,y]=home(i,n);c.hx=x;c.hy=y;c.s=s;if(c.fresh){c.x=x;c.y=y;c.fresh=false}})}
  /* tumble to these faces; a thrown die flies off with the finger's speed first and hops home */
  function tumble(f){cubes.forEach((c,i)=>{c.f=f[i]||rint(1,6);c.t=0;c.T=calm?8:26+i*3;if(c.m!=='fly'){c.m='roll';c.vx=(Math.random()-.5)*5}c.ax=[Math.random()-.5,Math.random()-.5,Math.random()*.4]})}
  function stepCube(c){if(c.m==='drag')return;c.t++;const fly=c.m==='fly';if(c.m==='rest'){c.x=lerp(c.x,c.hx,.18);c.y=lerp(c.y,c.hy,.18);return}
    const k=c.t/c.T;
    if(fly&&k<.62){c.x+=c.vx;c.y+=c.vy;c.vy+=.9;const r=c.s*.6;if(c.x<r||c.x>dims.w-r){c.vx*=-.7;c.x=clamp(c.x,r,dims.w-r);thud()}if(c.y>dims.h-r){c.y=dims.h-r;c.vy*=-.6;thud()}if(c.y<r){c.y=r;c.vy*=-.5}hitProps(c.x,c.y,'die')}
    else{const e=fly?.22:.16;c.x=lerp(c.x,c.hx+(fly?0:c.vx*4*(1-k)),e);c.y=lerp(c.y,c.hy,e);c.z=calm?0:Math.abs(Math.sin(Math.min(1,k)*Math.PI*2))*c.s*(k<.5?.9:.35)}
    if(k<.72)c.q=qm(qa(c.ax[0],c.ax[1],c.ax[2],calm?0:.5*(1-k*.5)),c.q);else c.q=qs(c.q,pose(c.f),.34);
    if(Math.abs(k-.5)<.5/c.T&&!fly){thud();c.sq.kick(.12)}
    if(k>=1.15){c.m='rest';c.z=0;c.q=pose(c.f);c.sq.kick(.16);thud()}}
  function drawCube(c){const h=c.s*.5,q=c.q,sx=1+c.sq.step(),y=c.y-c.z;ctx.save();ctx.globalAlpha=.34*(1-Math.min(.7,c.z/200));ctx.fillStyle='#1c0808';ctx.beginPath();ctx.ellipse(c.x+c.s*.12,c.hyShadow!=null?c.hyShadow:c.y+c.s*.68,c.s*.78,c.s*.2,0,0,7);ctx.fill();ctx.restore();
    ctx.save();ctx.translate(c.x,y);ctx.scale(sx,2-sx);for(const f in FACE){const [n,u,v]=FACE[f].map(a=>qr(q,a));if(n[2]<=.02)continue;ctx.save();ctx.transform(u[0],u[1],v[0],v[1],n[0]*h,n[1]*h);if(!A('d'+f,0,0,c.s)){ctx.fillStyle='#fff0cf';ctx.fillRect(-h,-h,c.s,c.s)}
      const b=n[0]*-.35+n[1]*-.65+n[2]*.6;ctx.fillStyle=b>.5?`rgba(255,250,220,${(b-.5)*.35})`:`rgba(60,14,10,${Math.min(.5,(.55-b)*.6)})`;ctx.fillRect(-h,-h,c.s,c.s);ctx.strokeStyle=COL.ink;ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeRect(-h,-h,c.s,c.s);ctx.restore()}ctx.restore()}

  /* ---- who lives here: the walrus, the cat, the moon and all the stalls. Each has a place (set by lay()) and a poke ---- */
  const puffs=art.puffs(calm?20:160),SK=['pickles','thunder','marzipan','button','comet','biscuit'],NAMES={pickles:'Pickles',thunder:'Thunder',marzipan:'Marzipan',button:'Button',comet:'Comet',biscuit:'Biscuit'};
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rint(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
  const skins=shuffle(SK),JC=shuffle(['red','gold','teal','blue','pink','violet']),flagC=shuffle(['red','cream','teal','gold','blue']),carC=shuffle(['red','teal','gold','blue']);
  const rider=[0,1,2,3,4,5].map(()=>null),lift=[0,0,0,0,0,0],rear=[0,1,2,3,4,5].map(()=>art.spring(.12,.88)),vis={};
  let look={x:0,y:0,t:-999},wheelA=Math.random()*6,wheelV=.004,joyT=0,flagK=art.spring(.02,.95);
  const WAL={x:0,y:0,h:200,laugh:0,arm:art.spring(.08,.86),up:0,hat:0,hatV:0,blink:0,tilt:art.spring(.1,.88),mega:0,chick:chance2()};
  function chance2(){return pick(['chick','chick','pop1'])}
  const P={};   // the props on show: name -> {x,y,w,h (box, x,y = middle bottom), s: squash, t: timers}
  const prop=(n,x,y,w,h)=>{const p=P[n]||(P[n]={s:art.spring(),r:art.spring(.05,.95),t:0,n:0});Object.assign(p,{x,y,w,h,on:true})};
  /* loose toys: carry them about, throw them, put them on a horse, tie a balloon to them */
  let toys=[];
  function toyList(){const B=shuffle(['red','gold','teal','blue','pink','cream']);return[{k:pick(['teddy','teddy','chick']),a:.5},{k:'b-'+B[0],a:.3},{k:'b-'+B[1],a:.7}]}
  toys=toyList().map((t,i)=>({...t,i,x:0,y:0,vx:0,vy:0,held:null,s:art.spring(),fresh:true,up:0,pop:0}));
  const isB=t=>t.k.startsWith('b-');
  function lay(){for(const n in P)P[n].on=false;const W=dims.w,H=dims.h,small=W<620;
    if(mode==='race'){const G=raceGeom(),T=G.top,n=G.n;
      const wh=small?T*.8:G.mid?T*.86:T*1.02;prop('wheel',W*(G.mid?.17:.2),T,wh,wh);if(!small&&!G.mid)prop('popcorn',W*.07,T+G.lane*Math.min(2.1,n*.5),T*.74,T*1.12);prop('moon',W*(small?.56:.455),T*(small?.4:.36),T*.2,T*.2);WAL.x=W*(small?.84:G.mid?.78:.735);WAL.y=T+2;WAL.h=T*(small?.8:1.02);
      if(!small)prop('bag',W*.885,T*.62,T*.34,T*.41);if(!small){if(G.mid)prop('cat',W*.6,T+4,T*.4,T*.21);else prop('cat',W-T*.5,H-8,T*.74,T*.39);if(!G.mid&&G.sl*n>220)prop('striker',W-T*.16,T+G.lane*(n-.9),T*.26,T*1.02)}prop('drum',W*(small?.52:G.mid?.43:.5),T+4,Math.min(T*.95,W*.36),T*.3);
      const s=Math.min(T*.25,W*.15,84);setCubes(RC.cfg.d,(i,n)=>[P.drum.x+(i-(n-1)/2)*s*1.5,T-P.drum.w*.29-s*.5],s);toyHome([[W*(small?.07:.325),T],[W*(small?.67:.6),T*.62],[W*(small?.94:.985),T*.62]],T*(small?.3:.36),T)}
    if(mode==='bean'){const G=beanGeom(),bw=G.dx*(ROWS+1)+60,side=(W-bw)/2,F=H*.86;P.side=null;delete P.side;
      if(side>120){WAL.x=side*.5;WAL.y=F-side*.12;WAL.h=Math.min(H*.7,side*1.3);prop('drum',side*.5,F+24,side*.94,side*.376);prop('molebox',W-side*.6,F+20,side*.76,side*.26);prop('mole',W-side*.6,F-side*.12,side*.28,side*.31);prop('bag',W-side*.72,H*.4,side*.3,side*.36);prop('striker',W-side*.12,F+16,side*.2,side*.86);prop('moon',side*.2,H*.16,side*.2,side*.2);toyHome([[side*.88,H*.97],[W-side*.86,H*.36],[side*.12,H*.4]],Math.min(100,side*.3),H*.96)}
      else{WAL.x=-999;toyHome([],60,F)}setCubes(0,()=>[0,0],50)}
    if(mode==='dice'||mode==='coin'){const c=chartBox(),tall=W<H*1.1,lw=tall?W:c.x-20,F=tall?H*.44:H*.9;
      if(mode==='dice'){const dw=tall?W*.62:lw*.8;WAL.x=tall?W*.5:lw*.47;WAL.y=F-dw*.2;WAL.h=tall?H*.33:H*.62;prop('drum',WAL.x,F,dw,dw*.4);prop('cat',tall?W*.12:lw*.17,F+(tall?4:H*.07),tall?90:lw*.34,tall?48:lw*.18);const s=Math.min(dw*.2,H*.13);setCubes(dice,(i,n)=>[P.drum.x+(i-(n-1)/2)*s*1.55,F-P.drum.w*.29-s*.5],s);
        prop('moon',tall?W*.1:lw*.16,H*(tall?.1:.2),70,70);toyHome([[tall?W*.9:lw*.9,F+(tall?0:H*.07)],[tall?W*.1:lw*.1,H*(tall?.24:.46)],[tall?W*.92:lw*.9,H*(tall?.12:.3)]],tall?58:92,F+(tall?0:H*.07))}
      else{WAL.x=tall?W*.3:lw*.42;WAL.y=F-lw*.1;WAL.h=tall?H*.36:H*.7;prop('drum',WAL.x,F+(tall?0:H*.05),tall?W*.42:lw*.74,tall?W*.168:lw*.296);setCubes(0,()=>[0,0],50);prop('bag',tall?W*.86:lw*.9,H*(tall?.2:.32),tall?66:lw*.2,tall?80:lw*.24);prop('moon',W*(tall?.12:.04),H*.1,64,64);prop('popcorn',tall?W*.9:lw*.92,F+(tall?0:H*.04),tall?W*.18:lw*.24,tall?W*.27:lw*.37);toyHome([[tall?W*.08:lw*.1,F],[tall?W*.55:lw*.13,H*(tall?.2:.3)],[tall?W*.7:lw*.95,H*(tall?.3:.62)]],tall?56:92,F)}
      }}
  let floorY=0,toyS=80;
  function toyHome(L,s,f){floorY=f;toyS=s;toys.forEach((t,i)=>{t.on=!!L[i];if(!L[i])return;t.hx=L[i][0];t.hy=L[i][1];if(t.fresh||t.lm!==mode){t.x=t.hx;t.y=isB(t)?t.hy:f;t.vx=t.vy=0;t.fresh=false;t.lm=mode}})}
  const near=(a,b,x,y,m=1)=>Math.abs(x-a.x)<a.w*.5*m&&y<a.y+6&&y>a.y-a.h*m;
  const spark=(x,y,n,cols=['#ffd76a','#e2433a','#35a99f','#fff0d2'])=>{for(let i=0;i<n;i++)puffs.add({x,y,vx:(Math.random()-.5)*8,vy:-Math.random()*7-1,g:.26,life:60,size:5+Math.random()*7,color:pick(cols)})};
  const popcorn=(x,y,n)=>{for(let i=0;i<n;i++)puffs.add({x,y,vx:(Math.random()-.5)*9,vy:-Math.random()*8-3,g:.3,life:80,size:toyS*.16+Math.random()*8,key:'chance',name:'pop'+rint(1,3),vr:(Math.random()-.5)*.3})};
  const POKE={
    popcorn(p){p.s.kick(.16);for(let i=0;i<6;i++)tone(700+Math.random()*900,.05,'triangle',.1,i*.05);popcorn(p.x,p.y-p.h*.86,14);if(Math.random()<.4)laugh()},
    wheel(p){wheelV=clamp(wheelV+.05,-.12,.12);[523,659,784,988].forEach((f,i)=>tone(f,.16,'triangle',.08,i*.09))},
    moon(p){p.t=50;p.s.kick(.2);sparkle();for(let i=0;i<5;i++)puffs.add({x:p.x+(Math.random()-.5)*p.w,y:p.y-p.h/2,vx:(Math.random()-.5)*2,vy:Math.random()*2,g:.04,life:70,size:6,color:'#ffe9a6'})},
    bag(p){p.r.kick(.09);p.t=60;p.n++;squish();for(let i=0;i<5;i++)puffs.add({x:p.x+(Math.random()-.5)*20,y:p.y-p.h*.3,vx:(Math.random()-.5),vy:-1.6,life:40,size:5+Math.random()*6,color:'rgba(230,255,255,.8)'})},
    cat(p){p.t=p.t>0?0:170;p.s.kick(.14);tone(520,.3,'triangle',.12,0,780);tone(760,.28,'triangle',.08,.16,430)},
    drum(p){p.s.kick(.1);tone(120,.2,'sine',.25,0,70);noise(.16,2200,.7,.08)},
    molebox(p){POKE.mole(P.mole)},
    mole(p){if(p.up>.5){p.b=26;p.n++;tone(300,.14,'square',.14,0,120);tone(900,.1,'sine',.08,.05);spark(p.x+(p.hole||0),p.y-p.h*.8,10);p.s.kick(.25)}else{p.up=.6;boing()}},
    striker(p){if(p.t>0)return;p.t=70;p.pw=.45+Math.random()*.65;whoosh()}};
  function laugh(){WAL.laugh=70;WAL.arm.kick(.3);WAL.tilt.kick(.05)}
  function pokeWalrus(y){const top=WAL.y-WAL.h;if(y<top+WAL.h*.27){/* his hat jumps up: somebody is under it */WAL.hatV=-WAL.h*.05;WAL.laugh=50;boing()}else{laugh();WAL.mega=60;[196,220,262,330].forEach((f,i)=>tone(f,.2,'triangle',.14,i*.12));for(let i=0;i<3;i++)puffs.add({x:WAL.x+WAL.h*.25,y:WAL.y-WAL.h*.6,vx:2+Math.random()*2,vy:-1.5-Math.random()*2,life:70,size:WAL.h*.1,key:'chance',name:'note',vr:.03})}}
  /* a die or a toy that lands on something pokes it; a balloon it touches pops */
  let hitT=0;
  function hitProps(x,y,who){for(const t of toys)if(t.on&&!t.held&&isB(t)&&!t.pop&&who!==t&&Math.hypot(x-t.x,y-t.y)<toyS*.62){popBalloon(t);return}
    if(frame-hitT<24)return;if(Math.abs(x-WAL.x)<WAL.h*.28&&y<WAL.y&&y>WAL.y-WAL.h){hitT=frame;pokeWalrus(y);return}
    for(const n in P){const p=P[n];if(p.on&&n!=='drum'&&n!=='wheel'&&near(p,0,x,y)){hitT=frame;POKE[n]&&POKE[n](p);return}}}
  function popBalloon(t){t.pop=70;pop(.8);noise(.12,1800,.8,.2);puffs.add({x:t.x,y:t.y,life:16,size:toyS*1.2,grow:2,key:'chance',name:'pow'});spark(t.x,t.y,14);for(const o of toys)if(o.tied===t){o.tied=null}}
  function toyAt(x,y){for(let i=toys.length-1;i>=0;i--){const t=toys[i];if(!t.on||t.pop||t.ride!=null)continue;const h=isB(t)?0:-toyS*.55;if(Math.hypot(x-t.x,y-(t.y+h))<Math.max(36,toyS*.62))return t}return null}
  function cubeAt(x,y){return cubes.find(c=>Math.abs(x-c.x)<c.s*.95&&Math.abs(y-c.y+c.z)<c.s*.95)}
  /* let go of a toy: over a horse, it gets a new jockey, or a balloon lifts it; over the walrus, it is a present */
  function dropToy(t,f){t.held=null;t.vx=clamp(f.vx,-22,22);t.vy=clamp(f.vy,-22,22);
    if(mode==='race'){const G=raceGeom();for(let i=G.n-1;i>=0;i--){const h=RC.cfg.h[i],hx=horseX(G,i,vis[h]||0),hy=G.top+(i+.35)*G.lane;if(Math.abs(t.x-hx)<G.hw*.5&&Math.abs(t.y-hy)<G.hw*.42){
        if(isB(t)){lift[i]=420;t.horse=i;t.tie=420;chime(3)}else{for(const o of toys)if(o.ride===i){o.ride=null;o.y=G.top;o.x=o.hx}t.ride=i;chime(5)}rear[i].kick(.12);spark(hx,hy,10);return}}}
    if(Math.abs(t.x-WAL.x)<WAL.h*.28&&t.y>WAL.y-WAL.h&&t.y<WAL.y){laugh();WAL.hatV=-WAL.h*.045;cheer();spark(t.x,t.y,14);t.vx=(t.hx-t.x)*.03;t.vy=-9;return}
    const o=toys.find(o=>o!==t&&o.on&&!o.pop&&isB(o)!==isB(t)&&Math.hypot(o.x-t.x,o.y-t.y)<toyS*1.1);if(o){const b=isB(t)?t:o,k=b===t?o:t;k.tied=b;b.tie=380;b.vy=-2;chime(4);return}
    if(P.popcorn&&P.popcorn.on&&near(P.popcorn,0,t.x,t.y))POKE.popcorn(P.popcorn);if(P.bag&&P.bag.on&&near(P.bag,0,t.x,t.y))POKE.bag(P.bag);if(P.cat&&P.cat.on&&near(P.cat,0,t.x,t.y,1.3))POKE.cat(P.cat)}
  function stepToy(t){if(!t.on||t.held)return;if(t.pop){t.pop--;if(!t.pop){t.x=t.hx;t.y=t.hy;t.s.kick(.4);squish()}return}if(t.tie){t.tie--;if(!t.tie){if(t.horse!=null)t.horse=null;popBalloon(t);return}}
    if(isB(t)){if(t.horse!=null)return;const w=t.tied2;t.vx=t.vx*.94+(t.hx-t.x)*.0016+Math.sin(frame*.02+t.i*2)*.02;t.vy=t.vy*.94+((t.tie?Math.max(60,t.hy*.5):t.hy)-t.y)*.003+Math.sin(frame*.03+t.i)*.03;t.x+=t.vx;t.y+=t.vy;t.x=clamp(t.x,26,dims.w-26);t.y=clamp(t.y,40,dims.h-30);return}
    if(t.ride!=null)return;if(t.tied&&t.tied.on){t.x=lerp(t.x,t.tied.x,.2);t.y=lerp(t.y,t.tied.y+toyS*1.5,.2);return}
    t.vy+=.8;t.x+=t.vx;t.y+=t.vy;if(t.x<30||t.x>dims.w-30){t.vx*=-.6;t.x=clamp(t.x,30,dims.w-30)}if(t.y>floorY){if(t.y>floorY+30&&t.vy>=0){t.vy=-11-Math.sqrt(t.y-floorY)*.8;t.vx=(t.hx-t.x)*.03;t.y-=1;return}if(t.vy>0){if(t.vy>4){thud();t.s.kick(-t.vy*.02)}t.vy*=-.35;t.y=floorY;t.vx*=.8;if(Math.abs(t.vy)<1.6)t.vy=0}}
    if(Math.hypot(t.vx,t.vy)>8)hitProps(t.x,t.y-toyS*.5,t)}
  function drawToy(t){if(!t.on||t.pop||t.ride!=null)return;const s=t.s.step();if(isB(t)){let x=t.x,y=t.y;const by=y+toyS*.5;ctx.strokeStyle='rgba(255,240,210,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,by);const tw=toys.find(o=>o.tied===t);const ex=tw?tw.x:x+Math.sin(frame*.04+t.i)*8,ey=tw?tw.y-toyS*.9:by+toyS*.62;ctx.quadraticCurveTo(x+Math.sin(frame*.05+t.i)*10,(by+ey)/2,ex,ey);ctx.stroke();A(t.k,x,y,toyS*.86,{rot:clamp(t.vx*.05,-.4,.4),sx:1+s,sy:1-s})}
    else{A(t.k,t.x,t.y+4,toyS*(t.k==='chick'?.8:1),{ay:1,sx:1-s,sy:1+s,rot:t.held?Math.sin(frame*.2)*.08:clamp(t.vx*.02,-.4,.4)})}}

  function drawWalrus(){if(WAL.x<-500)return;const k=WAL.h/560,x=WAL.x,y=WAL.y;if(WAL.laugh>0)WAL.laugh--;if(WAL.mega>0)WAL.mega--;WAL.hatV+=WAL.h*.0042;WAL.hat=Math.min(0,WAL.hat+WAL.hatV);if(WAL.hat===0)WAL.hatV=0;
    const br=calm?0:Math.sin(frame*.045)*.012,a=WAL.arm.step(),wave=WAL.laugh>0,lx=clamp((look.x-x)/dims.w*3,-1,1),ly=clamp((look.y-(y-WAL.h*.75))/dims.h*3,-1,1),tl=WAL.tilt.step()+lx*.05+(wave&&!calm?Math.sin(frame*.4)*.03:0);
    const hold=mode==='coin'?1.35:0;WAL.up=lerp(WAL.up,wave?2.35:0,.18);const up2=lerp(WAL.up2||0,Math.max(hold,WAL.mega>0?2.2:wave?2.2:0),.18);WAL.up2=up2;
    A('w-body',x,y,380*k,{ay:1,sx:1-br,sy:1+br});const sh=[106*k,214*k];
    if(WAL.mega>0)A('mega',x+sh[0]+88*k,y-sh[1]-150*k,170*k,{rot:-.35});
    A('w-arm',x-sh[0],y-sh[1],116*k,{ax:.5,ay:.14,rot:.22+WAL.up+a+(wave&&!calm?Math.sin(frame*.45)*.2:0)});A('w-arm',x+sh[0],y-sh[1],116*k,{ax:.5,ay:.14,rot:-.22-up2-a,flip:true});
    ctx.save();ctx.translate(x,y-(290+br*400)*k);ctx.rotate(tl);const hy=-90*k;A(wave||WAL.mega>0?'w-laugh':'w-head',0,hy,300*k);
    if(WAL.blink>0)WAL.blink--;else if(Math.random()<.006)WAL.blink=8;
    for(const q of [-1,1])A('pupil',q*42*k+lx*8*k,hy-48*k+ly*8*k,27*k);if(WAL.blink>0||wave&&frame%60<30&&WAL.laugh>40)A('w-lids',0,hy-52*k,140*k);
    if(WAL.hat<-WAL.h*.02)A(WAL.chick,0,hy-104*k+Math.max(-34*k,WAL.hat*.4),92*k,{ay:.8});A('hat',0,hy-122*k+WAL.hat,226*k,{rot:-.06+WAL.hat*.002});ctx.restore()}
  /* finger looks: everyone watches the last finger; with nobody touching, eyes wander */
  function wander(){if(frame-look.t>240&&frame%130===0){look.x=Math.random()*dims.w;look.y=Math.random()*dims.h}}
  function bunting(x0,x1,y,dip,n,w){flagK.step();const st=(i)=>{const t=i/n,sw=calm?0:Math.sin(frame*.03+i*.9)*2;return[x0+(x1-x0)*t,y+Math.sin(t*Math.PI)*dip+sw*.4]};
    ctx.strokeStyle='#5e2a1a';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=n;i++){const p=st(i);i?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.stroke();
    for(let i=0;i<n;i++){const p=st(i+.5);A('f-'+flagC[i%5],p[0],p[1]-3,w,{ay:0,rot:(calm?0:Math.sin(frame*.035+i*.8)*.09)+flagK.x*Math.sin(i*2.3)})}
    for(let i=0;i<=n;i++){const p=st(i),on=calm?i%2:((frame>>4)+i)%3;A(on?['bulb-on','bulb-red','bulb-teal'][i%3]:'bulb-off',p[0],p[1]+3,w*.95)}}
  function drawWheel(p){wheelA+=calm?0:wheelV;wheelV=lerp(wheelV,.004,.012);const R=p.w/2,cy=p.y-p.h*.56;A('legs',p.x,p.y+4,p.w*.66,{ay:1,h:p.y-cy+R*.1});A('wheel',p.x,cy,p.w*.94,{rot:wheelA});for(let i=0;i<8;i++){const a=wheelA+i*Math.PI/4;A('car-'+carC[i%4],p.x+Math.cos(a)*R*.86,cy+Math.sin(a)*R*.86,p.w*.15,{ay:.06,rot:Math.sin(frame*.05+i)*.08+wheelV*4})}}
  function drawBag(p){const r=p.r.step()+(calm?0:Math.sin(frame*.025)*.02);if(p.t>0)p.t--;ctx.save();ctx.translate(p.x,p.y-p.h*1.7);ctx.rotate(r);ctx.strokeStyle='#e8d8b8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-400);ctx.lineTo(0,p.h*.75);ctx.stroke();
    const t=frame*(p.t>0?.09:.018),fx=Math.cos(t)*p.w*.17,fy=p.h*1.36+Math.sin(t*1.7)*p.h*.07-(p.t>40?(p.t-40)/20*p.h*.2:0);A(p.t>0?'fish2':'fish',fx,fy,p.w*.46,{flip:-Math.sin(t)>0,rot:Math.sin(t*3)*.08});A('bag',0,p.h*.7,p.w,{ay:0});ctx.restore()}
  const sq=(n,p,o={})=>{const s=p.s.step();return A(n,p.x,p.y,p.w,{ay:1,sx:1+s,sy:1-s,...o})};
  /* everything that stands behind the counter */
  function drawProps(){const q=P;if(q.moon&&q.moon.on){const m=q.moon;if(m.t>0)m.t--;sq(m.t>0||frame%420<14?'moon2':'moon',m,{rot:Math.sin(frame*.01)*.06})}
    if(q.wheel&&q.wheel.on)drawWheel(q.wheel);if(q.popcorn&&q.popcorn.on&&q.popcorn.w){sq('popcorn',q.popcorn);if(!calm&&frame%170===0)popcorn(q.popcorn.x,q.popcorn.y-q.popcorn.h*.8,2)}
    if(mode!=='race')drawWalrus();if(q.drum&&q.drum.on)sq('drum',q.drum);if(mode==='race')drawWalrus();if(q.bag&&q.bag.on)drawBag(q.bag);
    if(q.striker&&q.striker.on){const p=q.striker;A('striker',p.x,p.y+4,p.w,{ay:1,h:p.h});const th=p.h*.74;let u=0;if(p.t>0){p.t--;const t=1-p.t/70;u=t<.4?Math.sin(t/.4*Math.PI/2)*p.pw:p.pw*Math.max(0,1-(t-.4)*2.2);if(p.t===42&&p.pw>.9){tone(1320,.7,'sine',.2);tone(1980,.5,'sine',.1);p.r.kick(.4);spark(p.x,p.y-p.h,14);laugh()}}A('puck',p.x,p.y-p.h*.14-Math.min(1,u)*th,p.w*.62);A('bell',p.x,p.y-p.h*.98,p.w*.7,{rot:p.r.step()})}
    if(q.mole&&q.mole.on){const p=q.mole;if(p.up==null){p.up=0;p.hole=0;p.go=60}if(p.b>0)p.b--;else{p.go--;if(p.go<=0){p.go=p.want?rint(40,120):rint(70,130);p.want=!p.want;if(p.want){p.hole=rint(-1,1)*p.w*.85}}}p.up=lerp(p.up,p.b>0?.75:p.want?1:0,.16);ctx.save();ctx.beginPath();ctx.rect(0,0,dims.w,p.y);ctx.clip();const s=p.s.step();A(p.b>0?'mole2':'mole',p.x+p.hole,p.y+p.h*(1-p.up)+8,p.w,{ay:1,sx:1+s,sy:1-s});ctx.restore();sq('molebox',q.molebox)}
    if(q.cat&&q.cat.on){const p=q.cat;if(p.t>0)p.t--;sq(p.t>0?'cat2':'cat',p,{sy:1+(calm?0:Math.sin(frame*.03)*.02)-p.s.x});if(!p.t&&frame%200===0)puffs.add({x:p.x-p.w*.3,y:p.y-p.h,vx:.3,vy:-.7,life:90,size:p.w*.13,key:'chance',name:'note',alpha:.7})}}

  /* ---- the derby ---- */
  const faces=(h,G,i,y)=>{kids.forEach((k,j)=>{if(RC.picks[j]===h){ctx.font=`${Math.min(30,G.lane*.42)}px serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(k.face,G.x0+laneX(G,i)-(G.small?6:14)+(j?14:-14),y+G.lane*.32)}})};
  function drawRace(){const G=raceGeom(),c=RC.cfg;if(RC.spin>0)RC.spin--;
    if(!G.small)bunting(-10,G.W+10,6,G.top*.16,15,Math.min(44,G.W*.034));else bunting(-10,G.W+10,4,G.top*.12,9,30);
    drawProps();toys.forEach(t=>{if(isB(t)&&t.horse==null)drawToy(t)});
    /* finish post, behind the horses */
    const px=G.x1+laneX(G,-.4)+(G.small?14:44);A('post',px,G.top+G.lane*.7,G.small?14:26,{ay:1,h:G.top*.62});A('chk',px+(G.small?16:40),G.top+G.lane*.7-G.top*.56,G.small?44:92,{sx:1,rot:calm?0:Math.sin(frame*.06)*.07});
    c.h.forEach((h,i)=>{const y=G.top+i*G.lane,mid=y+G.lane/2,picked=RC.picks.includes(h),hot=RC.last===h&&!(RC.spin>0)&&!RC.done,ps=Math.min(G.lane*1.02,G.small?54:92),lx=G.x0+laneX(G,i)-(G.small?34:74);
      vis[h]=lerp(vis[h]||0,RC.pos[h]||0,.09);const moving=Math.abs(vis[h]-(RC.pos[h]||0))>.03,won=RC.done&&(RC.pos[h]||0)>=c.to,x=horseX(G,i,vis[h]);
      if(!A(picked?'plaque2':'plaque',lx,mid,ps*(picked?1.1:1),{rot:picked&&!calm?Math.sin(frame*.03)*.12:0})){ctx.fillStyle=COL.cream;ctx.beginPath();ctx.arc(lx,mid,ps/2,0,7);ctx.fill()}
      txt(h,lx,mid+1,ps*.42,picked?'#a3201c':COL.ink);
      if(lift[i]>0)lift[i]--;const fl=lift[i]>0?Math.min(1,(420-lift[i])/40,lift[i]/30):0,bob=calm?0:moving?Math.abs(Math.sin(frame*.28))*G.lane*.16:Math.sin(frame*.05+i*1.3)*G.lane*.035,rr=rear[i].step()+(calm?0:moving?Math.sin(frame*.28)*.1:hot?Math.sin(frame*.3)*.03:0),fy=y+G.lane*.8,up=bob+fl*G.lane*.55,hw=G.hw;
      ctx.fillStyle='rgba(30,8,10,.32)';ctx.beginPath();ctx.ellipse(x,fy+2,hw*.4*(1-fl*.3),G.lane*.09,0,0,7);ctx.fill();
      A('rod',x-hw*.02,fy+2,hw*.055,{ay:1,h:hw*.42+up});
      ctx.save();ctx.translate(x,fy-up-hw*.06);ctx.rotate(rr-(won?.18:0));const jo=hw*.4,who=toys.find(t=>t.ride===i);
      if(!A('h-'+skins[i],0,0,hw,{ay:.98})){ctx.fillStyle='#a85a34';ctx.fillRect(-hw*.3,-hw*.5,hw*.6,hw*.4)}
      txt(h,-hw*.032,-hw*.37,hw*(String(h).length>1?.1:.13),'#fffbe8',{s:COL.ink,w:hw*.026});
      if(who)A(who.k,-hw*.05,-hw*.44,jo*.95,{ay:1,rot:moving?Math.sin(frame*.28+1)*.1:0});
      else A(`j-${JC[i]}-${won||picked&&moving?'joy':RC.done&&picked?'dizzy':'ride'}`,-hw*.035,-hw*.4,jo,{ay:.9,rot:moving&&!calm?Math.sin(frame*.28+1)*.08:0});
      ctx.restore();if(moving&&frame%5===0)puffs.add({x:x-hw*.4,y:fy,vx:-1.4,vy:-.8,life:28,size:10,grow:.5,color:'rgba(246,226,184,.55)'});
      const bl=toys.find(t=>t.horse===i);if(bl){bl.x=x;bl.y=fy-up-hw*1.12;ctx.strokeStyle='rgba(255,240,210,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,bl.y+toyS*.4);ctx.lineTo(x,fy-up-hw*.5);ctx.stroke();A(bl.k,bl.x,bl.y,toyS*.86,{rot:Math.sin(frame*.05)*.08})}
      if(picked&&!split)A('ribbon',lx+ps*.42,mid+ps*.2,ps*.46);if(split)faces(h,G,i,y)});
    {/* bulbs run round the board */const L=i=>laneX(G,i-.5),xl=G.small?6:18,xr=G.x1+(G.small?38:104),yb=G.top+G.lane*G.n,N=G.small?9:22,w=G.small?22:34,bl=(x,y,i)=>A((calm?i%2:((frame>>3)+i)%4)?'bulb-on':'bulb-off',x,y,w);for(let i=0;i<=N;i++){const t=i/N;bl(xl+L(0)+(xr-xl)*t,G.top,i);bl(xl+L(G.n)+(xr-xl)*t,yb,i+2)}const M=G.small?6:8;for(let i=1;i<M;i++){const t=i/M,o=lerp(L(0),L(G.n),t);bl(xl+o,lerp(G.top,yb,t),i);bl(xr+o,lerp(G.top,yb,t),i+1)}}
    cubes.forEach(c2=>{stepCube(c2)});for(const c2 of cubes)drawCube(c2);
    if(RC.last!=null&&!(RC.spin>0)&&cubes.every(q=>q.m==='rest')){const s=P.drum,cw=cubes[0].s;const x=cubes[cubes.length-1].hx+cw*1.45;A('plaque2',x,cubes[0].hy,cw*1.35);txt(RC.last,x,cubes[0].hy+1,cw*.55,'#a3201c')}
    toys.forEach(t=>{if(!isB(t)||t.held)drawToy(t)});
    /* each child's face in the top corner of their half, so they know where to tap */
    if(split&&!RC.rolled){ctx.font=`${Math.min(44,G.top*.24)}px serif`;ctx.textAlign='center';ctx.textBaseline='middle';kids.forEach((k,j)=>{ctx.globalAlpha=RC.picks[j]==null?1:.45;ctx.fillText(k.face,j?G.W-34:34,G.top*.3)});ctx.globalAlpha=1;
      ctx.strokeStyle='rgba(255,240,205,.5)';ctx.lineWidth=3;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(G.W/2,G.top);ctx.lineTo(G.W/2,G.H);ctx.stroke();ctx.setLineDash([])}}

  /* ---- the bean machine: a brass and glass cabinet ---- */
  const BALL=['red','gold','teal','blue','pink','violet'],bells=[[3,1],[5,1],[5,4],[8,4]].map(([r,i])=>({r,i,k:art.spring(.09,.93),t:0})),mice=Array.from({length:ROWS+1},()=>({t:0,c:0}));let binSeen=bins.slice(),lever=art.spring(.1,.86);
  function drawBean(){const G=beanGeom();{const e=G.dx*(ROWS+1)/2+24;if(G.cx-e>90){bunting(-10,G.cx-e,6,G.H*.05,6,38);bunting(G.cx+e,G.W+10,6,G.H*.05,6,38)}}drawProps();
    const bw=G.dx*(ROWS+1)+22,x0=G.cx-bw/2,ball=Math.min(20,G.dx*.5);
    {/* the tilt lever, over the funnel */const hx=G.cx+(p-.5)*bw*.9,y=G.top-G.dy*.7-20;ctx.strokeStyle=COL.ink;ctx.lineWidth=11;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(G.cx-bw*.4,y);ctx.lineTo(G.cx+bw*.4,y);ctx.stroke();ctx.strokeStyle='#dba136';ctx.lineWidth=6;ctx.stroke();A('lever',hx,y+6,G.W>620?44:34,{ay:1,rot:(p-.5)*.9});
      const s=`p = ${p.toFixed(2)}${p>.5?' →':p<.5?' ←':''}`,tx=G.cx-bw*.5+48,ty=y-32;ctx.fillStyle='#fbecc8';ctx.strokeStyle=COL.ink;ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(tx-48,ty-15,96,30,8);ctx.fill();ctx.stroke();txt(s,tx,ty+1,16,COL.ink,{fam:'Nunito,system-ui',f:'900'})}
    const maxB=Math.max(10,...bins),exp=k=>C(ROWS,k)*p**k*(1-p)**(ROWS-k);const maxE=Math.max(...bins.map((_,k)=>exp(k)))*Math.max(total,1);
    const bh=G.dx*.62,base=G.binBot-bh*.5,scale=(base-G.binTop-6)/Math.max(maxB,maxE);
    for(const b of bells){const x=G.cx+(b.i-b.r/2)*G.dx+G.dx*.5,y=G.top+(b.r+.55)*G.dy;A('bell',x,y,G.dx*.5,{ay:.05,rot:b.k.step()});if(b.t>0)b.t--}
    for(let k=0;k<=ROWS;k++){const x=G.cx+(k-ROWS/2)*G.dx,w=G.dx*.9,h=bins[k]*scale,m=mice[k];
      if(bins[k]>binSeen[k]&&m.t<=0&&(total<40||Math.random()<.05)){m.t=60;m.c=rint(0,5)}binSeen[k]=bins[k];
      if(m.t>0){m.t--;const u=Math.sin(Math.min(1,(60-m.t)/12,m.t/12)*Math.PI/2);ctx.save();ctx.beginPath();ctx.rect(x-G.dx,0,G.dx*2,G.binBot-bh*.6);ctx.clip();A(`j-${JC[m.c]}-joy`,x,base-h+G.dx*(1-u)+4,G.dx*.92,{ay:.62});ctx.restore()}
      if(h>1){ctx.save();ctx.beginPath();ctx.rect(x-w/2,base-h,w,h);ctx.clip();const s=w/2;let j=0;for(let yy=base-s*.4;yy>base-h-s;yy-=s*.86,j++)for(const q of [-.5,.5])A('ball-'+BALL[(k*2+j*3+(q>0?1:0))%6],x+q*s,yy,s*1.06);ctx.restore()}
      A('bucket',x,G.binBot+4,G.dx*.98,{ay:1,h:bh});ctx.fillStyle='#fff3d2';ctx.strokeStyle=COL.ink;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,G.binBot-bh*.4,G.dx*.3,bh*.34,0,0,7);ctx.fill();ctx.stroke();txt(k,x,G.binBot-bh*.38,Math.min(20,G.dx*.42),COL.ink,{fam:'Nunito,system-ui',f:'900'})}
    if(total>0){ctx.lineCap='round';for(const [c,w] of [['#3b1512',8],['#ffd24a',4]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let k=0;k<=ROWS;k++){const x=G.cx+(k-ROWS/2)*G.dx,y=base-exp(k)*total*scale;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}}
    for(const b of balls){A('ball-'+BALL[b.c||0],b.x,b.y,ball,{rot:b.x*.1});if(balls.length<60)for(const q of bells)if(!q.t&&Math.abs(b.x-(G.cx+(q.i-q.r/2)*G.dx+G.dx*.5))<G.dx*.42&&Math.abs(b.y-G.top-(q.r+.95)*G.dy)<G.dy*.6){q.t=16;q.k.kick(.22);tone(1500+q.r*110,.4,'sine',.09)}}
    if(guess){if(guess.k==null){ctx.fillStyle=`rgba(255,215,106,${.2+Math.sin(frame*.1)*.1})`;ctx.fillRect(x0,G.binTop,bw,G.binBot-G.binTop)}else{const x=G.cx+(guess.k-ROWS/2)*G.dx;A('i-guess',x,G.binTop-6-Math.abs(Math.sin(frame*.07))*6,G.dx*1.1,{ay:1})}}
    /* the glass */ctx.save();ctx.globalAlpha=.1;ctx.fillStyle='#fff';ctx.beginPath();const y0=G.top-G.dy*.7;ctx.moveTo(x0+bw*.06,y0);ctx.lineTo(x0+bw*.26,y0);ctx.lineTo(x0+bw*.02,y0+(G.binBot-y0)*.7);ctx.lineTo(x0+2,y0+(G.binBot-y0)*.7);ctx.lineTo(x0+2,y0+bw*.12);ctx.fill();ctx.beginPath();ctx.moveTo(x0+bw*.32,y0);ctx.lineTo(x0+bw*.37,y0);ctx.lineTo(x0+bw*.08,y0+(G.binBot-y0)*.84);ctx.lineTo(x0+bw*.04,y0+(G.binBot-y0)*.84);ctx.fill();ctx.restore();
    toys.forEach(drawToy);checkGuess()}
  function stepBean(){const G=beanGeom();if(queue>0&&frame%(queue>50?1:4)===0){const n=Math.min(queue,queue>50?6:1);for(let i=0;i<n;i++)balls.push({r:0,k:0,t:0,x:G.cx,y:G.top-G.dy*.4,c:rint(0,5)});queue-=n}
    for(let i=balls.length-1;i>=0;i--){const b=balls[i];b.t+=.12;if(b.t>=1){b.t=0;b.r++;if(b.r<=ROWS&&Math.random()<p)b.k++;if(b.r>ROWS){bins[b.k]++;total++;balls.splice(i,1);if(total%10===0||queue===0)info();tone(500+b.k*60,.03,'sine',.03);continue}if(balls.length<30)tone(1200+b.r*40,.02,'sine',.02)}
      const r0=Math.min(b.r,ROWS),x0=G.cx+(b.k-r0/2)*G.dx;
      b.x=lerp(b.x,x0,.35);b.y=b.r>=ROWS?lerp(b.y,G.binTop+10,.3):G.top+(b.r+b.t)*G.dy-Math.sin(b.t*Math.PI)*G.dy*.22}}

  /* ---- dice on the drum, with the sums on the chalkboard ---- */
  const CHK=['#f7a8a0','#ffd98a','#9fe0d4','#a9c8f5','#f5b9d0','#cdb8f0'];
  function drawDice(){const W=dims.w,H=dims.h,c=chartBox();bunting(-10,W+10,4,H*.05,W>700?17:9,W>700?40:28);drawProps();
    const w=diceWays(dice),tot=6**dice,keys=Object.keys(w).map(Number),lo=keys[0],hi=keys[keys.length-1],n=hi-lo+1,gx=c.x+16,gw=c.w-32,gy=c.y+18,gh=c.h-52,bw=gw/n,maxP=Math.max(...Object.values(w))/tot,maxO=rolls?Math.max(...Object.values(sums))/rolls:0,top=Math.max(maxP,maxO)*1.15,sum=showDice.length?showDice.reduce((a,b)=>a+b,0):null;
    for(let s=lo;s<=hi;s++){const x=gx+(s-lo)*bw,obs=rolls?(sums[s]||0)/rolls:0,ep=w[s]/tot,h=obs/top*gh;if(h>0){/* a chalk bar, hatched by hand */ctx.save();ctx.beginPath();ctx.rect(x+bw*.12,gy+gh-h,bw*.76,h);ctx.clip();ctx.fillStyle=CHK[(s-lo)%6];ctx.globalAlpha=.42;ctx.fillRect(x,gy,bw,gh);ctx.globalAlpha=.8;ctx.strokeStyle=CHK[(s-lo)%6];ctx.lineWidth=3;ctx.beginPath();for(let q=-bw;q<gh+bw;q+=8){ctx.moveTo(x,gy+gh-q);ctx.lineTo(x+bw,gy+gh-q-bw*.7)}ctx.stroke();ctx.restore();ctx.strokeStyle=CHK[(s-lo)%6];ctx.lineWidth=3;ctx.strokeRect(x+bw*.12,gy+gh-h,bw*.76,h)}
      A('ball-gold',x+bw/2,gy+gh-ep/top*gh,Math.min(20,bw*.6));txt(s,x+bw/2,gy+gh+18,Math.min(24,bw*.62),s===sum?'#ffd76a':'#fff6e0')}
    ctx.strokeStyle='#fff6e0';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(gx,gy+gh+2);ctx.lineTo(gx+gw,gy+gh);ctx.stroke();
    if(showDice.spin>0)showDice.spin--;cubes.forEach(stepCube);cubes.forEach(drawCube);
    if(sum!=null&&!(showDice.spin>0)&&cubes.length&&cubes.every(q=>q.m==='rest')){const q=cubes[0].s,x=P.drum.x+P.drum.w*.5,y=cubes[0].hy-q*.1;A('plaque2',x,y,q*1.5);txt(sum,x,y+1,q*.55,'#a3201c')}
    toys.forEach(drawToy)}

  /* ---- coins: the walrus tosses his medal ---- */
  let coinPoke=0;
  function drawCoin(){const W=dims.w,H=dims.h,c=chartBox();bunting(-10,W+10,4,H*.05,W>700?17:9,W>700?40:28);
    const gx=c.x+56,gw=c.w-74,gy=c.y+22,gh=c.h-44;for(const v of [0,.25,.5,.75,1]){const y=gy+gh-v*gh;ctx.strokeStyle='rgba(255,246,224,.28)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx+gw,y);ctx.stroke();txt(v*100+'%',gx-8,y+1,15,'#fff6e0',{a:'right',fam:'Nunito,system-ui',f:'900'})}
    ctx.strokeStyle='#ffd24a';ctx.lineWidth=4;ctx.setLineDash([12,10]);ctx.beginPath();ctx.moveTo(gx,gy+gh/2);ctx.lineTo(gx+gw,gy+gh/2);ctx.stroke();ctx.setLineDash([]);
    const hs=coins.hist;if(hs.length>1){ctx.lineJoin=ctx.lineCap='round';for(const [cl,w] of [['rgba(247,168,160,.35)',11],['#ffb3a6',4.5]]){ctx.strokeStyle=cl;ctx.lineWidth=w;ctx.beginPath();hs.forEach((v,i)=>{const x=gx+i/(hs.length-1)*gw,y=gy+gh-v*gh;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()}}
    drawProps();const k=WAL.h/560,r=Math.min(235*k,H*.24),sp=coins.spin>0?coins.spin--:0,x=WAL.x+WAL.h*.42,y0=WAL.y-WAL.h*.5,u=sp?Math.sin(sp/24*Math.PI):0,sqz=sp?Math.abs(Math.cos(sp*.55)):1,heads=sp?(sp%4<2):coins.last!==false,y=y0-u*Math.min(H*.42,y0-r*.4)+(calm?0:Math.sin(frame*.05)*3);
    if(sp===23){WAL.arm.kick(.35)}if(sp===1){thud();tone(1700,.3,'sine',.1);spark(x,y0,8)}
    coinBox={x,y:y0,r:r*.6};if(!coins.n&&secret)A('i-secret',x,y,r);else A(heads?'heads':'tails',x,y,r,{sy:Math.max(.06,sqz),rot:sp?Math.sin(sp)*.2:0});if(!sp&&coins.n)txt(heads?'H':'T',x+r*.52,y+r*.42,r*.3,'#fff6dc',{s:COL.ink,w:7});toys.forEach(drawToy)}
  let coinBox=null;
  /* a finger on the scenery: a die, a toy, the walrus or a stall. True when something took it. */
  function scenery(f){look={x:f.x,y:f.y,t:frame};const x=f.x,y=f.y,cb=cubeAt(x,y);if(cb){cb.m='drag';f.data.cube=cb;cb.sq.kick(.15);tone(420,.06,'triangle',.1);return true}
    const t=toyAt(x,y);if(t){t.held=f.id;f.data.toy=t;t.tied=null;t.horse=null;t.tie=0;t.s.kick(.2);isB(t)?squish():tone(560,.1,'triangle',.12);return true}
    if(mode==='race'&&y>raceGeom().top){for(const n of ['cat','striker','popcorn'])if(P[n]&&P[n].on&&near(P[n],0,x,y)){POKE[n](P[n]);return true}return false}if(mode==='coin'&&coinBox&&Math.hypot(x-coinBox.x,y-coinBox.y)<coinBox.r){stage.querySelector('#ex [data-n="1"]').click();return true}
    for(const n of ['bag','cat','popcorn','mole','molebox','striker']){const p=P[n];if(p&&p.on&&near(p,0,x,y,n==='bag'?1.15:1)){POKE[n](p);return true}}
    if(Math.abs(x-WAL.x)<WAL.h*.3&&y>WAL.y-WAL.h&&y<WAL.y){pokeWalrus(y);return true}
    for(const n of ['drum','moon','wheel']){const p=P[n];if(p&&p.on&&near(p,0,x,y,n==='moon'?1.3:1)){POKE[n](p);return true}}
    if(y<dims.h*.12){flagK.kick(.4);noise(.2,900,.6,.06);return mode==='race'}
    return false}
  function dragOn(f){look={x:f.x,y:f.y,t:frame};const c=f.data.cube,t=f.data.toy;if(c){const dx=f.x-c.x,dy=f.y-c.y;c.x=f.x;c.y=f.y;if(dx||dy)c.q=qm(qa(-dy,dx,0,Math.hypot(dx,dy)/(c.s*.7)),c.q);return true}if(t){t.x=f.x;t.y=f.y+(isB(t)?0:toyS*.5);t.vx=f.vx;return true}return !!f.data.poke}
  function dragEnd(f){const c=f.data.cube,t=f.data.toy;if(c){f.data.cube=null;const v=Math.hypot(f.vx,f.vy);c.vx=clamp(f.vx,-26,26);c.vy=clamp(f.vy,-26,26)-(v>3?3:7);c.m='fly';c.t=0;c.T=54;throwDice();return true}if(t){f.data.toy=null;t.held=null;dropToy(t,f);return true}return !!f.data.poke}
  /* throwing a die by hand is a roll like any other. With no horse picked yet it is only play: the horse with that number rears up */
  function throwDice(){if(mode==='dice'){stage.querySelector('#ex [data-n="1"]').click();return}
    if(RC.pick!=null&&!RC.done&&!RC.ask){raceRoll();return}const f=[...Array(RC.cfg.d)].map(()=>rint(1,6)),s=f.reduce((a,b)=>a+b,0);tumble(f);noise(.25,2400,.8,.1);g.later(()=>{const i=RC.cfg.h.indexOf(s);if(mode==='race'&&i>=0){rear[i].kick(-.16);tone(700,.12,'triangle',.14,0,1100);tone(900,.2,'triangle',.1,.12,500)}},700)}
  function resize(){dims=fitCanvas(cv);still=null}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());art.ready('chance').then(()=>{still=null});if(document.fonts&&document.fonts.ready)document.fonts.load('20px Rye').then(()=>{still=null}).catch(()=>{});
  ex();raceNew(true);
  g.hint=()=>{if(mode!=='race')return null;if(RC.ask)return panel.querySelector('[data-even="1"]');if(RC.pick==null){const G=raceGeom(),r=cv.getBoundingClientRect();return{x:r.left+horseX(G,0,0),y:r.top+G.top+G.lane/2}}return RC.done?null:stage.querySelector('#roll')};
  g.key(e=>{const k=e.key;if(/^[1-4]$/.test(k)&&!e.shiftKey&&mode!=='race'){ui.top.querySelectorAll('[data-cm]')[+k-1].click();return true}
    if(mode==='race'){if(/^[0-9]$/.test(k)){const h=RC.cfg.h[+k-1];if(h!=null)racePick(h);return true}if(k===' '||k==='Enter'){raceRoll();return true}}
    if(k===' '||k==='Enter'){const bs=[...stage.querySelectorAll('#ex [data-n]')].filter(b=>b.dataset.n!=='0');(e.shiftKey?bs[bs.length-1]:bs[0]).click();return true}
    if(k.toLowerCase()==='c'){stage.querySelector('#ex [data-n="0"]').click();return true}return false});
  g.loop(()=>{frame++;ctx.setTransform(dims.d,0,0,dims.d,0,0);lay();bake();ctx.drawImage(still,0,0,still.width,still.height,0,0,dims.w,dims.h);wander();toys.forEach(stepToy);if(joyT>0)joyT--;
    if(mode==='bean'){stepBean();drawBean()}if(mode==='dice')drawDice();if(mode==='coin')drawCoin();if(mode==='race')drawRace();puffs.draw(ctx)});
  GAMES.chance._debug={RC,RL,raceNew,racePick,raceRoll,raceAnswer,waysOf,get bins(){return bins},get total(){return total},get sums(){return sums},get rolls(){return rolls},get coins(){return coins},get p(){return p}};
}});
