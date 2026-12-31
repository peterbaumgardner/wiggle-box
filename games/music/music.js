/* ---------------- Rainbow Piano ----------------
   Eight big keys (C major, C4 to C5), and every key is a singer in a rubber-hose jazz band: its mouth stays open while a
   finger is down. The buttons (.pad) are see-through; the band is drawn on one canvas behind them ("the band" below). Pick a sound (piano, bells, flute, guitar, kitty), switch on a gentle 🥁 beat to play over, record a
   tune and play it back. Modes: Free play, Learn a song (five songs, the next notes shown as dots climbing to their
   key, and a 👂 button to hear the song first), Copy me (the tune grows), 👫 Duet (a keyboard each). */
defineGame('music',{
init(stage,g){
  const N=[['C','do',261.63,'#FF4F5E'],['D','re',293.66,'#FF8A2B'],['E','mi',329.63,'#FFC83D'],['F','fa',349.23,'#24C786'],['G','so',392,'#18BFD6'],['A','la',440,'#3D7BFF'],['B','ti',493.88,'#9A5BFF'],['C','do',523.25,'#FF7FC8']];
  /* songs: [picture, title, notes (0-7 = C4..C5), what is said when it is picked]. All traditional public-domain
     children's tunes, notes only. Frère Jacques' low "ding dang dong" is played an octave up (C5 G4 C5): same jump. */
  const SONGS={
    twinkle:['star','Twinkle Twinkle Little Star',[0,0,4,4,5,5,4, 3,3,2,2,1,1,0, 4,4,3,3,2,2,1, 4,4,3,3,2,2,1, 0,0,4,4,5,5,4, 3,3,2,2,1,1,0],'Twinkle Twinkle Little Star!'],
    mary:['sheep','Mary Had a Little Lamb',[2,1,0,1,2,2,2, 1,1,1, 2,4,4, 2,1,0,1,2,2,2, 2,1,1,2,1,0],'Mary Had a Little Lamb!'],
    farm:['cow','Old MacDonald',[0,0,0,4,5,5,4, 2,2,1,1,0, 4,0,0,0,4,5,5,4, 2,2,1,1,0],'Old MacDonald Had a Farm!'],
    bells:['bell','Jingle Bells',[2,2,2, 2,2,2, 2,4,0,1,2, 3,3,3,3,3,2,2,2,2,1,1,2,1,4],'Jingle Bells!'],
    buns:['bun','Hot Cross Buns',[2,1,0, 2,1,0, 0,0,0,0,1,1,1,1, 2,1,0],'Hot Cross Buns!'],
    boat:['boat','Row Row Row Your Boat',[0,0,0,1,2, 2,1,2,3,4, 7,7,7,4,4,4,2,2,2,0,0,0, 4,3,2,1,0],'Row, Row, Row Your Boat!'],
    frere:['sleep','Frère Jacques',[0,1,2,0, 0,1,2,0, 2,3,4, 2,3,4, 4,5,4,3,2,0, 4,5,4,3,2,0, 7,4,7, 7,4,7],'Are You Sleeping, Brother John?'],
    bridge:['bridge','London Bridge',[4,5,4,3,2,3,4, 1,2,3, 2,3,4, 4,5,4,3,2,3,4, 1,4,2,0],'London Bridge Is Falling Down!'],
    oldman:['oldman','This Old Man',[4,2,4, 4,2,4, 5,4,3,2,1,2,3, 2,3,4, 0,0,0,0,0,1,2,3,4, 4,1,1,3,2,1,0],'This Old Man!']};
  let songKey='twinkle',SONG=SONGS.twinkle[2];
  const ic=(n,px=30)=>art.html('music','i-'+n,px);
  stage.innerHTML=`<div class="music mus-stage"><canvas class="mus-cv" aria-hidden="true"></canvas>
    <div class="mus-bar"><div class="chips"><button class="chip on" data-m="free">Free play</button><button class="chip" data-m="song">Learn a song</button><button class="chip" data-m="copy">Copy me</button><button class="chip" data-m="duet" aria-label="Two players">${ic('duet',28)} Duet</button></div>
    <div class="chips mus-tools"><span class="mus-inst">${['piano','bell','flute','guitar','kitty'].map((k,i)=>`<button class="chip${i?'':' on'}" data-inst="${k}" aria-label="${k}">${ic(k)}</button>`).join('')}</span>
      <button class="chip" data-beat aria-label="Beat">${ic('drum')}</button><button class="chip" data-rec aria-label="Record">${ic('rec')}</button><button class="chip" data-play aria-label="Play my tune" disabled>${ic('play')}</button></div></div>
    <div class="chips mus-songs" hidden>${Object.entries(SONGS).map(([k,s])=>`<button class="chip${k==='twinkle'?' on':''}" data-song="${k}" aria-label="${s[1]}">${ic(s[0])}</button>`).join('')}<button class="chip" data-listen aria-label="Listen">${ic('ear')}</button></div>
    <p class="msg" id="msg">Tap the colors to make music!</p>
    <div class="mus-lane" aria-hidden="true"></div>
    <div class="pads" id="pads">${N.map((n,i)=>`<button class="pad" style="--c:${n[3]}" data-i="${i}" aria-label="${n[0]}"><b>${n[0]}</b><small>${n[1]}</small></button>`).join('')}</div>
    <div class="pads mus-duet" id="pads2" hidden>${N.map((n,i)=>`<button class="pad" style="--c:${n[3]}" data-k="${i}" data-two="1" aria-label="${n[0]}"><b>${n[0]}</b><small>${n[1]}</small></button>`).join('')}</div></div>`;
  /* little mode: with a child under 4 playing, three instruments, no duet and no saved-tunes buttons, so the screen is mostly big pads (the ⏺ recorder stays: hearing their own tune back is the best part) */
  const little=players.youngest()<4;
  if(little)stage.querySelectorAll('[data-inst="guitar"],[data-inst="kitty"],[data-m="duet"]').forEach(b=>b.hidden=true);
  const pads=[...stage.querySelectorAll('#pads .pad')],pads2=[...stage.querySelectorAll('#pads2 .pad')],msg=stage.querySelector('#msg'),duetEl=stage.querySelector('#pads2');
  const lane=stage.querySelector('.mus-lane'),songsEl=stage.querySelector('.mus-songs');
  /* Two-kid zone (👫 Duet): a second keyboard turned to face a child across the screen. A key played on one side
     glows on the other side, so they can echo each other's tunes. */
  let mode='free',pos=0,seq=[],ui=0,locked=false,wins=0,inst='piano';
  /* the sound: piano is two oscillators (the note and a soft octave), the others are made the same small way */
  function voiceNote(f,d){
    if(inst==='bell'){tone(f*2,1.3,'sine',.16);tone(f*5.4,.35,'sine',.03,.005);tone(f*4,.6,'sine',.03,.005)}
    else if(inst==='flute'){tone(f*2,d*1.1,'sine',.17,.01);tone(f*4,d*.5,'sine',.015,.03);noise(.08,f*4,4,.03)}
    else if(inst==='guitar'){tone(f,1,'triangle',.2,0,f*.995);tone(f*2,.4,'triangle',.06,.002);tone(f*3,.12,'triangle',.04,.002)}
    else if(inst==='kitty'){tone(f*1.6,.38,'sine',.17,0,f*2);tone(f*2.4,.2,'triangle',.03,.01,f*3)}
    else{tone(f,d,'triangle',.22);tone(f*2,d*.6,'sine',.06)}}
  function note(i,d=.55,two){learn.played('music','create.music');voiceNote(N[i][2],d);sing(i,two);if(rec)rec.push([i,performance.now()-recT])}
  /* the singer sings it and a coloured note floats up */
  function sing(i,two){singers[two?1:0][i].hit()}
  function flash(i,ms=220){pads[i].classList.add('lit');g.later(()=>pads[i].classList.remove('lit'),ms)}
  /* the next few song notes as dots that climb to their key, so the melody's shape is visible */
  function setNext(){pads.forEach((p,i)=>p.classList.toggle('next',mode==='song'&&i===SONG[pos]));
    lane.innerHTML=mode==='song'?SONG.slice(pos,pos+5).map((i,k)=>`<i style="left:${6.25+i*12.5}%;bottom:${k*20}%;--c:${N[i][3]};opacity:${1-k*.17}"></i>`).join(''):''}
  /* timers that belong to a mode (Copy me's tune, a song's replay): a mode switch clears only these, not the helping hand or the recorder */
  const modeT=new Set();const ml=(fn,ms)=>{const t=g.later(()=>{modeT.delete(t);fn()},ms);modeT.add(t);return t};const clearMode=()=>{modeT.forEach(clearTimeout);modeT.clear()};
  function playSeq(waited=0){locked=true;if(voice.busy()&&waited<3000){ml(()=>playSeq(waited+100),100);return}   /* never play the tune under the voice */
    msg.textContent='Listen…';seq.forEach((i,k)=>ml(()=>{note(i);flash(i,350)},600+k*600));
    ml(()=>{locked=false;ui=0;msg.textContent='Your turn!'},600+seq.length*600)}
  function setMode(m){if(m==='free')runN=0;mode=m;pos=0;wins=0;setNext();duetEl.hidden=m!=='duet';stage.querySelector('.music').classList.toggle('mus-two',m==='duet');songsEl.hidden=m!=='song';
    if(m==='duet'){msg.textContent='One keyboard each! Play a tune, then echo it back.';locked=false;say('One keyboard each! Play a tune, and your friend can echo it back.')}
    if(m==='free'){msg.textContent='Tap the colors to make music!';locked=false;say('Play anything you like!')}
    if(m==='song'){msg.textContent='Tap the color with the dashed ring.';say('Tap the glowing color to play the song!');locked=false}
    /* the tune starts longer for a child who already remembers well (learn.level think.memory: 2 to 5 notes) */
    if(m==='copy'){seq=[...Array(2+learn.level('think.memory',3))].map(()=>rint(0,7));say('Listen, then copy me!');ml(()=>playSeq(),900)}}
  stage.querySelectorAll('.chip[data-m]').forEach(c=>c.addEventListener('click',()=>{stage.querySelectorAll('.chip[data-m]').forEach(x=>x.classList.toggle('on',x===c));clearMode();pads.concat(pads2).forEach(p=>p.classList.remove('lit','echo'));setMode(c.dataset.m);if(beatOn)beatT=0}));
  stage.querySelectorAll('.chip[data-inst]').forEach(c=>c.addEventListener('click',()=>{inst=c.dataset.inst;stage.querySelectorAll('.chip[data-inst]').forEach(x=>x.classList.toggle('on',x===c));voiceNote(392,.5)}));
  songsEl.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;
    if('listen' in b.dataset){if(locked)return;locked=true;SONG.slice(0,14).forEach((i,k)=>ml(()=>{note(i,.4);flash(i,300)},300+k*420));ml(()=>{locked=false;setNext()},300+Math.min(14,SONG.length)*420);return}
    songKey=b.dataset.song;SONG=SONGS[songKey][2];songsEl.querySelectorAll('[data-song]').forEach(x=>x.classList.toggle('on',x===b));pos=0;setNext();say(SONGS[songKey][3])});
  /* music words while playing freely: going up or down, fast or slow (at most one every few seconds) */
  const recent=[];let wordT=0,wordN=0;
  function musicWords(i){const now=performance.now();recent.push([i,now]);if(recent.length>5)recent.shift();if(now-wordT<5000||recent.length<4)return;
    const r=recent.slice(-4),up=r.every((x,k)=>!k||x[0]>r[k-1][0]),down=r.every((x,k)=>!k||x[0]<r[k-1][0]),gaps=r.slice(1).map((x,k)=>x[1]-r[k][1]),fast=gaps.every(d=>d<260),slow=gaps.every(d=>d>900);
    const w=up?['Going up! Higher and higher!','Higher and higher!']:down?['Going down! Lower and lower!','Lower and lower!']:fast?['So fast!','So fast!']:slow?['Slow and gentle.','Slow and gentle.']:null;
    if(!w)return;wordT=now;msg.textContent=w[0];if(wordN++<6)say(w[1]);learn.saw('music','talk.vocab',w[1])}
  function hit(i,two){if(mode==='duet'){if(locked)return;note(i,.55,two);const p=(two?pads2:pads)[i],o=(two?pads:pads2)[i];p.classList.add('lit');g.later(()=>p.classList.remove('lit'),220);
      o.classList.add('echo');g.later(()=>o.classList.remove('echo'),900);const c=center(p);burst(c.x,c.y,10,[N[i][3],'#fff'],5);return}
    const p=pads[i];if(locked)return;note(i);flash(i);keepTime(i);
    if(mode==='free'){const c=center(p);musicWords(i)}
    if(mode==='song'&&i===SONG[pos]){pos++;const c=center(p);burst(c.x,c.y-40,12,[N[i][3],'#fff'],5,'star');
      if(pos===SONG.length){pos=0;locked=true;msg.textContent='You played the whole song!';ml(()=>{const r=p.getBoundingClientRect();win(stage,r.left,r.top,null,true);say('Bravo! You played the whole song!');learn.saw('music','think.memory',songKey)},500);ml(()=>{locked=false;msg.textContent='Play it again!';setNext()},3000)}
      else if(pos===7||pos===14||pos===28)msg.textContent='Great! Keep going…';setNext()}
    if(mode==='copy'){if(i===seq[ui]){ui++;if(ui===seq.length){locked=true;wins++;msg.textContent=`Yes! ${seq.length} notes!`;tone(1047,.2,'sine',.1,.3);if(seq.length<=12)learn.sayN('Yes! {n} notes!',seq.length);learn.tried('music','think.memory',true,seq.length);
        if(wins%3===0){ml(()=>{cheer();addStar();party();say('Wow! You remembered them all!')},400)}
        seq.push(rint(0,7));ml(()=>playSeq(),1500)}}
      else{locked=true;buzz();shakeEl(msg);msg.textContent='Oops! Listen again.';say('Oops! Listen again.');learn.tried('music','think.memory',false,seq.length);ml(()=>playSeq(),1500)}}}

  /* ---------- the band (drawn on .mus-cv from art-src/music/) ----------
     Low notes are big animals, high notes small ones. Each singer: head, body, hose arms (thick curves), pie-cut eyes that
     follow the finger, a mouth that is open as long as its key is held. Behind them: a drumming cat, a chicken who
     conducts at the children's own tempo, two owls in a box, a gramophone, lamps, curtains and a shelf of things to
     throw or wear. */
  const cv=stage.querySelector('.mus-cv'),real=cv.getContext&&cv.getContext('2d'),nul=document.createElement('canvas').getContext('2d'),root=stage.querySelector('.mus-stage'),puffs=art.puffs(160),calm=calmMotion();
  let ctx=real,lastT=-1;
  /* ---------- speed ---------- a picture drawn upright at a size that holds still is scaled once and then copied dot for dot on
     whole screen dots (many times cheaper than scaling the big atlas every frame). Turning or quickly growing pictures are drawn
     the usual way. Q.draw = art.draw, Q.img = drawImage of a whole canvas; both read the canvas's own position. */
  const Q=(()=>{const M=new Map();let px=0,ids=0;
    function blit(c,id,paint,x,y,w,h,flip,alpha){const m=c.getTransform&&c.getTransform();if(!m)return false;const a=m.a,d=m.d;if(!(d>0)||!a||Math.abs(m.b)+Math.abs(m.c)>d*.006)return false;
      const pw=Math.round(Math.abs(w*a)),ph=Math.round(h*d);if(!(pw*ph>1200)||pw*ph>2e6)return false;const fl=(a<0)!==!!flip,k=id+(fl?'-':'+')+pw+'x'+ph,now=tick;let e=M.get(k);if(!e)M.set(k,e={n:0,c:null,t:now});
      if(!e.c){if(now-e.t>2)e.n=0;e.t=now;if(++e.n<3)return false;const s=e.c=document.createElement('canvas');s.width=pw;s.height=ph;const q=s.getContext('2d');if(fl){q.translate(pw,0);q.scale(-1,1)}paint(q,pw,ph);px+=pw*ph;
        if(px>6e6||M.size>300)for(const[i,o]of[...M].sort((p,q)=>p[1].t-q[1].t)){if(o===e||px<=4e6&&M.size<=200)break;if(o.c){px-=o.c.width*o.c.height;o.c.width=o.c.height=0}M.delete(i)}}
      e.t=now;const X=x+w/2,Y=y+h/2,ga=c.globalAlpha;if(alpha!=null)c.globalAlpha=ga*Math.max(0,Math.min(1,alpha));c.setTransform(1,0,0,1,0,0);c.drawImage(e.c,Math.round(m.a*X+m.c*Y+m.e-pw/2),Math.round(m.b*X+m.d*Y+m.f-ph/2));c.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);if(alpha!=null)c.globalAlpha=ga;return true}
    return{clear(){M.clear();px=0},
      img(c,im,x,y,w,h){if(!blit(c,im._q||(im._q='#'+ ++ids),(q,pw,ph)=>q.drawImage(im,0,0,pw,ph),x,y,w,h))c.drawImage(im,x,y,w,h)},
      draw(c,n,x,y,w,o){o=o||{};const r=o.rot||0,sx=o.sx==null?1:o.sx,sy=o.sy==null?1:o.sy,s=art.size('music',n);if(o.alpha!=null&&o.alpha<=.003)return true;
        if(r<.005&&r>-.005&&sx>0&&sy>0&&s[0]>1){const W=w*sx,H=(o.h||w*s[1]/s[0])*sy,ax=o.ax==null?.5:o.ax,ay=o.ay==null?.5:o.ay;if(blit(c,n,(q,pw,ph)=>art.draw(q,'music',n,pw/2,ph/2,pw,{h:ph}),x-W*(o.flip?1-ax:ax),y-H*ay,W,H,o.flip,o.alpha))return true}
        return art.draw(c,'music',n,x,y,w,o)}}})();
  const D=(n,x,y,w,o)=>Q.draw(ctx,n,x,y,w,o),INK='#1b1210',ratio=n=>{const[w,h]=art.size('music',n);return h/w};
  /* who: name, size, eyes in the head picture (400 wide), mouth place and size, where a hat sits */
  const WHO=[['bull',1.1,[[156,178],[244,178]],200,348,.92,96],['lion',1.12,[[150,146],[250,146]],200,274,.78,64],['giraffe',1.0,[[158,176],[242,176]],200,336,.72,92],['frog',1.04,[[114,96],[286,96]],200,302,1.12,112],
    ['elephant',1.02,[[156,150],[244,150]],228,268,.62,72],['hound',.94,[[156,142],[248,142]],200,296,.7,66],['bunny',.9,[[156,202],[244,202]],200,310,.62,128],['pig',.84,[[142,168],[258,168]],200,308,.62,104]];
  let L=null,tick=0,eyesOn=null,lastPoke=performance.now(),chordT=0,curtainT=calm?0:90,shut=curtainT?1:0,runN=0,spotCol=0,lit=[1,1,1],again=-1;
  const HUES=['#fff0c0','#ffc2c2','#c2e4ff','#d2ffc8'];
  const HATS=['bowler','boater','fez','top','daisy','crown'],SHELF=[{name:'tomato'},{name:'pietin'},{name:'rose'},{name:'hat-'+pick(HATS)},{name:'hat-'+pick(HATS)}],toyHold=new Map(),flying=[];
  function mkSinger(i,two){const w=WHO[i],s={i,two,k:w[0],z:w[1],eyes:w[2],mx:w[3],my:w[4],ms:w[5],hy:w[6],c:N[i][3],open:0,t:0,held:0,age:0,up:0,sp:art.spring(.17,.82),blink:rint(40,240),hat:null,mess:null,joy:0,ex:0,ey:0,lean:0,ph:Math.random()*6,link:0,arm:[0,0],cell:null,
      hit(){s.t=Math.max(s.t,20);s.age=0;s.sp.kick(-.09);s.joy=0;L&&s.cell&&noteUp(s);if(s.mess&&s.mess.t>30&&s.mess.k!=='cream')s.mess.t=30}};return s}
  const singers=[WHO.map((_,i)=>mkSinger(i,0)),WHO.map((_,i)=>mkSinger(i,1))];
  { const n=rint(2,4);shuffle(singers[0]).slice(0,n).forEach(s=>{s.hat=pick(HATS)}) }
  const headAt=s=>{const c=s.cell,x=c.l+c.w/2,y=(s.hyNow||c.t+c.h*.35);return s.two?{x,y:2*(c.t+c.h/2)-y}:{x,y}};
  function noteUp(s){const h=headAt(s);puffs.add({key:'music',name:'n-'+s.k,x:h.x+rint(-14,14),y:h.y-(s.two?-20:30),vx:(Math.random()-.5)*2.4,vy:s.two?3:-4.4,drag:.985,life:80,size:L.k*.27,vr:(Math.random()-.5)*.05})}
  const fly=(name,x,y,n,size=34)=>{for(let k=0;k<n;k++)puffs.add({key:'music',name,x,y,vx:(Math.random()-.5)*9,vy:-3-Math.random()*5,g:.22,life:56,size:size*(.7+Math.random()*.6),vr:(Math.random()-.5)*.2})};
  /* the chicken copies the children's tempo: a few even notes in a row set the beat for the whole band */
  const taps=[];let wingT=0;
  function setTempo(){if(taps.length<4)return;const gaps=taps.slice(1).map((t,k)=>t-taps[k]),a=gaps.reduce((x,y)=>x+y,0)/gaps.length;if(a<190||a>1300||gaps.some(d=>Math.abs(d-a)>a*.24))return;let b=60000/a;while(b>150)b/=2;while(b<66)b*=2;bpm=lerp(bpm,b,.6);wingT=40}
  function keepTime(i){const now=performance.now();if(taps.length&&now-taps[taps.length-1]>1500)taps.length=0;taps.push(now);if(taps.length>5)taps.shift();setTempo();
    /* the whole ladder, low to high: a curtain call */
    runN=i===runN?runN+1:i===0?1:0;if(runN===8){runN=0;bravo()}}
  function bravo(){for(const s of singers[0]){s.joy=150;s.sp.kick(.1)}cheer();for(let k=0;k<10;k++)g.later(()=>puffs.add({key:'music',name:'rose',x:L.W*Math.random(),y:-20,vy:3,g:.06,life:130,size:40,vr:.05}),k*90);for(const o of L.owls?[L.owls]:[])fly('heart',o.x,o.y-o.h,4);chordT=90}
  const drum={kick:art.spring(.25,.75),snare:art.spring(.25,.75),hat:art.spring(.12,.9),cym:art.spring(.1,.93),armL:0,armR:0,awake:0};
  function drumHit(k,auto){drum.awake=300;if(k==='kick')drum.kick.kick(.09);if(k==='snare'){drum.snare.kick(.1);drum.armL=1}if(k==='hat'){drum.hat.kick(.12);drum.armR=1}if(k==='cym'){drum.cym.kick(.2);drum.armR=1}
    if(auto)return;if(k==='kick')tone(110,.24,'sine',.28,0,44);if(k==='snare'){noise(.13,1700,.7,.16);tone(190,.08,'triangle',.1)}if(k==='hat')noise(.05,8000,1,.1,0,undefined,'highpass');if(k==='cym'){noise(.9,6500,.5,.13,0,3500);tone(880,.6,'triangle',.03)}}
  /* ---------- what is thrown lands: tomatoes and pies on faces, roses to noses, hats on heads ---------- */
  function land(name,s){const h=headAt(s);s.sp.kick(.13);if(name==='tomato'){s.mess={k:'splat',t:230,x:rint(-40,40),y:rint(-30,40)};squish();noise(.12,500,1,.14);fly('sweat',h.x,h.y,4,22);s.lean=(Math.random()<.5?-1:1)*.3;if(L.owls)L.owlLaugh=70}
    else if(name==='pietin'){s.mess={k:'cream',t:260,x:0,y:10};squish();thud();fly('puff',h.x,h.y,7,30);if(L.owls)L.owlLaugh=70}
    else if(name==='rose'){s.joy=170;fly('heart',h.x,h.y,8);[523,659,784].forEach((f,k)=>tone(f,.16,'sine',.1,k*.07))}
    else{const old=s.hat;s.hat=name.slice(4);s.joy=100;boing();if(old)puffs.add({key:'music',name:'hat-'+old,x:h.x,y:h.y-30,vx:rint(-5,5),vy:-7,g:.3,life:70,size:L.k*.4,vr:.15})}}
  function flyToy(t,s,from){const o=from||{x:t.x||L.W/2,y:t.y||L.W*.1};flying.push({name:t.name,s,x:o.x,y:o.y,t:0});whoosh(true)}
  function restock(k){SHELF[k].name=k<3?SHELF[k].name:'hat-'+pick(HATS);SHELF[k].pop=0}
  const local=e=>{const r=stage.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  const singerAt=p=>{for(const row of singers)for(const s of row){const c=s.cell;if(c&&p.x>=c.l&&p.x<c.l+c.w&&p.y>c.t-20&&p.y<c.t+c.h)return s}return null};
  let laugh=0,horn=0,bag=null,egg=[];
  function pokeBand(p){if(!L)return false;lastPoke=performance.now();const hit=(o,pad=6)=>o&&p.x>o.x-o.w/2-pad&&p.x<o.x+o.w/2+pad&&p.y>o.y-o.h-pad&&p.y<o.y+pad;
    if(L.kit&&p.y<L.kit.y+10&&Math.abs(p.x-L.kit.x)<L.kit.w*.62){const u=(p.x-L.kit.x)/L.kit.w,v=(p.y-L.kit.y)/L.kit.w;if(v<-.62&&Math.abs(u)<.24){drum.awake=300;drum.cat=40;tone(520,.3,'sine',.14,0,860);['kick','snare','snare','cym'].forEach((k,i)=>g.later(()=>drumHit(k),120+i*130))}else drumHit(u<-.3?'cym':u>.3?'hat':v<-.34?'snare':'kick');return true}
    if(hit(L.chick)){L.chickSp.kick(.14);taps.push(performance.now());if(taps.length>5)taps.shift();setTempo();wingT=40;tone(900,.07,'triangle',.12,0,1300);tone(1100,.09,'triangle',.12,.1,700);if(++L.clucks%4===0){egg.push({x:L.chick.x+L.chick.w*.3,y:L.chick.y-L.chick.h*.3,vy:-5,vx:2.2,t:0});pop(1.4)}return true}
    if(hit(L.owls)){L.owlSp.kick(.12);laugh=70;tone(330,.18,'sine',.14,0,300);tone(330,.26,'sine',.14,.24,280);flyToy({name:pick(['tomato','rose','tomato'])},pick(singers[0]),{x:p.x,y:p.y});return true}
    if(hit(L.horn)){L.hornSp.kick(.12);horn=horn>0?0:260;if(horn)[392,494,587,784,587,494,659,587].forEach((f,i)=>g.later(()=>{if(horn<=0)return;tone(f,.22,'triangle',.09);noise(.05,3000,2,.03);puffs.add({key:'music',name:'n-'+pick(WHO)[0],x:L.horn.x-L.horn.w*.1,y:L.horn.y-L.horn.h*.8,vx:-1-Math.random()*2,vy:-2.4,life:70,size:26})},i*300));return true}
    for(let k=0;k<L.spots.length;k++)if(hit(L.spots[k])){lit[k]=lit[k]?0:1;spotCol=(spotCol+1)%4;L.spots[k].v+=.08;tone(lit[k]?700:420,.08,'triangle',.12);return true}
    if(p.x<L.curt*1.1||p.x>L.W-L.curt*1.1){curtainT=100;whoosh(false);return true}
    if(L.moon&&Math.hypot(p.x-L.moon.x,p.y-L.moon.y)<L.moon.r){L.moonT=120;tone(260,1,'sine',.12,0,520);tone(520,.8,'sine',.1,.8,240);return true}
    if(!bag&&p.y<L.band.b){bag={x:p.x,y:-60,vy:0,t:0};return true}return false}
  g.listen(stage,'pointerdown',e=>{lastPoke=performance.now();const p=local(e);eyesOn={...p,t:150};if(!L||e.target.closest('.chip,.pbtn,.pop'))return;
    for(let k=0;k<SHELF.length;k++){const o=L.shelf[k];if(o&&!SHELF[k].out&&Math.abs(p.x-o.x)<o.w*.6+4&&p.y>o.y-o.h-8&&p.y<o.y+10){e.preventDefault();e.stopPropagation();SHELF[k].out=true;toyHold.set(e.pointerId,{k,name:SHELF[k].name,x:p.x,y:p.y,x0:p.x,y0:p.y});tone(640,.07,'sine',.1);return}}
    if(e.target.closest('.pad'))return;if(pokeBand(p))e.preventDefault()},{capture:true});
  g.listen(window,'pointermove',e=>{const h=toyHold.get(e.pointerId);if(!h){if(e.buttons)eyesOn={...local(e),t:150};return}const p=local(e);h.vx=p.x-h.x;h.x=p.x;h.y=p.y;eyesOn={...p,t:150}});
  const dropToy=e=>{const h=toyHold.get(e.pointerId);if(!h)return;toyHold.delete(e.pointerId);const moved=Math.hypot(h.x-h.x0,h.y-h.y0)>14,s=moved?singerAt(h):pick(singers[0].filter(q=>q.cell));
    if(s)flyToy(h,s,h);else puffs.add({key:'music',name:h.name,x:h.x,y:h.y,vy:-4,g:.4,life:50,size:L.k*.3,vr:.1});g.later(()=>{SHELF[h.k].out=false;restock(h.k)},900)};
  g.listen(window,'pointerup',dropToy);g.listen(window,'pointercancel',dropToy);

  /* ---------- where everything stands ---------- */
  const hall=new Image();hall.addEventListener('load',()=>{L=null});hall.src='games/music/art/bg-hall.webp';let still=null;
  const tints=new Map();
  function tinted(name,color){const k=name+color;if(tints.has(k))return tints.get(k);const[w,h]=art.size('music',name),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(!x||w<2)return null;const put=()=>art.draw(x,'music',name,w/2,h/2,w);put();x.globalCompositeOperation='multiply';x.fillStyle=color;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';put();tints.set(k,c);return c}
  function layout(){const r=stage.getBoundingClientRect(),W=r.width||900,H=r.height||600,d=Math.min(devicePixelRatio||1,2),was=root.className;root.classList.toggle('mus-tall',H>W);root.classList.toggle('mus-low',H<=W&&H<440);root.classList.toggle('mus-slim',W<560);root.classList.toggle('mus-mid',H<=W&&H>=440&&W<1080);if(was!==root.className)again=tick+14;
    if(Math.abs(cv.width-W*d)>1||Math.abs(cv.height-H*d)>1){cv.width=Math.round(W*d);cv.height=Math.round(H*d);Q.clear()}
    const box=el=>{const q=el.getBoundingClientRect();return{l:q.left-r.left,t:q.top-r.top,w:q.width,h:q.height}},two=mode==='duet',tall=H>W;
    pads.forEach((p,i)=>singers[0][i].cell=box(p));pads2.forEach((p,i)=>singers[1][i].cell=two?box(p):null);const c0=singers[0][0].cell,m=box(msg),top=m.t+m.h,k=Math.min(c0.w*1.12,c0.h*.43);
    const band={t:top,b:c0.t+c0.h*(two?0:.02)},bh=Math.max(60,band.b-band.t),old=L,B=(n,x,y,w)=>({x,y,w,h:w*ratio(n)});
    L={W,H,d,k,band,two,tall,curt:W*(tall?.055:.075),clucks:old?old.clucks:0,chickSp:art.spring(),owlSp:art.spring(),hornSp:art.spring(),shelf:[],spots:[],moonT:0};
    if(!two&&bh>50){const kw=Math.min(bh*.95,W*(tall?.34:.22));L.kit={x:W*(tall?.46:.5),y:band.b,w:kw};const cw=Math.min(bh*.72,W*.17);L.chick=B('chick',W*(tall?.18:.3),band.b+4,cw*.95);
      if(!tall){L.owls=B('owlbox',W*.17,band.b-bh*.08,Math.min(bh*1.15,W*.15));L.horn=B('horn',W*.665,band.b,Math.min(bh*.74,W*.11))}
      const sx=W*(tall?.66:.745),sw=W*(tall?.27:.14),n=tall&&W<560?4:5;L.rail={x:sx+sw/2,y:band.b-bh*.02,w:sw*1.12};for(let q=0;q<n;q++){const two2=q<3?0:1,iw=Math.min(sw/(two2?2:3)*.86,bh*.34),row=two2?1:0;const o=B(SHELF[q].name,sx+sw*(row?(q-3+.5)/(n-3):(q+.5)/3),L.rail.y-(row?bh*.44:0),SHELF[q].name==='rose'?iw*.62:iw);L.shelf.push(o)}L.rail2=n>3?{x:L.rail.x,y:L.rail.y-bh*.44,w:sw*1.12}:null}
    else L.rail=null;
    for(const x of tall?[.24,.76]:[.225,.5,.775])L.spots.push({...B('spot',W*x,0,Math.min(W*.08,60)),v:0,a:0});L.spots.forEach(s=>{s.y=band.t-2+s.h*.55-(tall?6:0);if(L.kit&&Math.abs(s.x-L.kit.x)<10)s.y=band.t-H});
    root.style.setProperty('--sw',Math.round(Math.min(c0.w*.98,c0.h*.42))+'px');
    still=document.createElement('canvas');still.width=Math.round(W*d);still.height=Math.round(H*d);const x=still.getContext('2d');if(!x)return;x.scale(d,d);x.fillStyle='#c99a5e';x.fillRect(0,0,W,H);
    if(hall.naturalWidth){const kx=Math.max(W/1600,H/900),hw=1600*kx,hh=900*kx,hy=Math.min(0,band.t+bh*.5-270*kx);x.drawImage(hall,(W-hw)/2,Math.max(hy,H-hh),hw,hh);L.moon={x:W/2,y:Math.max(hy,H-hh)+270*kx,r:124*kx}}}
  const hose=(x0,y0,x1,y1,x2,y2,w)=>{const c=ctx;c.lineCap='round';c.strokeStyle=INK;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.stroke();c.strokeStyle='rgba(255,240,205,.28)';c.lineWidth=w*.22;c.beginPath();c.moveTo(x0-w*.16,y0-w*.16);c.quadraticCurveTo(x1-w*.16,y1-w*.16,x2-w*.16,y2-w*.16);c.stroke()};
  const beatNow=()=>calm?0:Math.sin(performance.now()/60000*bpm*Math.PI);
  const pupil=(x,y,w,ex,ey)=>D('pie',x+ex*w*.34,y+ey*w*.42,w,{h:w*1.24});

  function drawSinger(s){const c=ctx,e=s.cell;if(!e||e.w<10)return;c.save();if(s.two){c.translate(e.l+e.w/2,e.t+e.h/2);c.rotate(Math.PI);c.translate(-e.l-e.w/2,-e.t-e.h/2)}
    const K=L.k*s.z,x=e.l+e.w/2,b=e.t+e.h,sw=Math.min(e.w*.98,e.h*.42),sh=sw*ratio('stand')*(1-.06*(s.held?1:0)),st=b-sh-2,busy=beatOn||performance.now()-lastPoke<4000,bt=beatNow(),bob=Math.abs(bt)*(busy?.035:.014)*K,sq=s.sp.x,op=s.open;
    const bw=Math.min(K*.92,e.w*1.02),bh=bw*ratio('b-bull'),room=(st+sh*.3)-(e.t+K*.98),lift=Math.max(0,Math.min(room-bh*.72,bh*.42)),by=st+sh*.3-lift-bob*.6,full=bh+lift,bTop=by+lift-full*(1+sq*.3),lean=s.lean+(chordT>0?Math.sin(tick*.13)*.1:op>.3?Math.sin(tick*.2)*.04:bt*.02);
    /* neck (it stretches on a note) */
    const hx=x+lean*K*.7,hb=bTop+K*.1-op*K*.12-bob,nw=K*.24;c.lineCap='round';c.strokeStyle=INK;c.lineWidth=nw+K*.05;c.beginPath();c.moveTo(x,bTop+K*.14);c.quadraticCurveTo(x,(bTop+hb)/2,hx,hb-K*.16);c.stroke();c.strokeStyle=s.c;c.lineWidth=nw;c.stroke();
    D('b-'+s.k,x,by+lift,bw,{ay:1,h:full,sx:1-sq*.3,sy:1+sq*.3});
    /* head */
    c.save();c.translate(hx,hb+K*.02);c.rotate(lean*.8);c.scale(1-sq+op*.02,1+sq+op*.05);const u=K/400,hy=-400*u,P=(px,py)=>[(px-200)*u,hy+py*u];D('h-'+s.k,0,hy/2,K);s.hyNow=hb-K*.5;
    const lid=s.joy>0||(s.mess&&s.mess.k==='splat'&&s.mess.t>200)?2:s.blink<7?1:0;
    s.eyes.forEach(([ex,ey],q)=>{const[px,py]=P(ex,ey),rw=(s.k==='frog'?46:35)*u,rh=(s.k==='frog'?52:46)*u;if(!lid)pupil(px,py+rh*.14,rw*1.16,s.ex,s.ey);else{c.fillStyle=lid===2?'#fffaf0':s.c;c.beginPath();c.ellipse(px,py,rw*.98,rh*.98,0,0,7);c.fill();if(lid===2){c.fillStyle=s.c;c.fill()}c.strokeStyle=INK;c.lineWidth=8*u;c.beginPath();if(lid===2)c.ellipse(px,py+rh*.3,rw*.72,rh*.6,0,Math.PI*1.08,Math.PI*1.92);else c.ellipse(px,py-rh*.2,rw*.8,rh*.6,0,Math.PI*.1,Math.PI*.9);c.stroke();c.lineWidth=7*u;c.beginPath();c.ellipse(px,py,rw,rh,0,0,7);c.stroke()}});
    {const[px,py]=P(s.mx,s.my),mw=200*s.ms*u;if(op>.12)D('mo-big',px,py+mw*.06*op,mw*(.62+op*.22),{h:mw*(.25+op*.72)});else if(s.joy>0)D('mo-grin',px,py,mw*1.02);else D('mo-shut',px,py,mw*.8)}
    if(s.mess){const q=s.mess,a=Math.min(1,q.t/40);D(q.k,(q.x)*u,hy*.46+q.y*u,K*(q.k==='cream'?.78:.5)*(1+sq),{alpha:a,rot:q.x*.01})}
    if(s.hat){const[px,py]=P(200,s.hy),fw=s.hat==='daisy'?.34:s.hat==='fez'?.36:.56;D('hat-'+s.hat,px+(s.hat==='daisy'?K*.2:0),py+sq*30*u,K*fw,{ay:.92,rot:-.09+(s.hat==='daisy'?.4:0)+Math.sin(tick*.3)*op*.05})}
    c.restore();
    /* the stand with this singer's colour, then the hose arms and gloves over it */
    const tn=tinted('stand',s.c);if(tn)Q.img(c,tn,x-sw/2,b-sh-2,sw,sh);D('medal',x,b-sh*.49,sw*.6);
    for(const q of[-1,1]){const j=q<0?0:1,nb=singers[s.two?1:0][s.i+q],tog=chordT>0&&!s.two&&nb&&nb.cell&&Math.abs(nb.cell.t-e.t)<4;s.arm[j]=lerp(s.arm[j],tog?2:op>.2||s.joy>0?1:0,.2);const A=s.arm[j],up=Math.min(1,A),ln=Math.max(0,A-1),sy=bTop+bh*.36,s0=x+q*bw*.33,wv=Math.sin(tick*.28+s.ph+q)*K*.05*up;
      const gx0=x+q*sw*.4,gy0=st+sh*.02-bob*.3,gx1=x+q*Math.min(K*.62,e.w*.56),gy1=bTop-K*.16+wv,gx2=x+q*e.w*.5,gy2=bTop+bh*.2+wv*.4,gx=lerp(lerp(gx0,gx1,up),gx2,ln),gy=lerp(lerp(gy0,gy1,up),gy2,ln),cx=(s0+gx)/2+q*K*.2,cy=Math.max(sy,gy)+K*.12*(1-ln);
      hose(s0,sy,cx,cy,gx,gy,K*.062);if(A>.5)D('glove',gx,gy-K*.05,K*.27,{flip:q<0,rot:q*(.25-ln*.9)+wv*.02});else D('fist',gx,gy,K*.2,{flip:q>0})}
    c.restore()}
  function stepSinger(s){s.sp.step();s.age++;const want=s.held>0||s.t>0?1:0;if(s.t>0)s.t--;s.open=lerp(s.open,want*(.86+(s.held&&!calm?Math.sin(tick*.5)*.14:0)),want?.45:.22);if(s.joy>0)s.joy--;s.blink--;if(s.blink<0)s.blink=rint(90,260);s.lean*=.93;if(s.mess&&--s.mess.t<0)s.mess=null;
    /* a held key keeps singing, softly */
    if(s.held&&s.age>34&&s.age%30===0){const f=N[s.i][2];if(inst==='kitty')tone(f*2,.5,'sine',.07,0,f*2.1);else tone(f*(inst==='flute'||inst==='bell'?2:1),.62,'sine',.09);noteUp(s)}
    if(!s.cell)return;const h=headAt(s),tx=eyesOn?eyesOn.x:s.gx??h.x,ty=eyesOn?eyesOn.y:s.gy??h.y+90;if(!eyesOn&&tick%150===(s.i*17)%150){s.gx=L.W*Math.random();s.gy=L.H*(.2+Math.random()*.8)}
    let dx=tx-h.x,dy=ty-h.y;if(s.two){dx=-dx;dy=-dy}const d=Math.hypot(dx,dy)||1,k=Math.min(1,d/80);s.ex=lerp(s.ex,dx/d*k,.16);s.ey=lerp(s.ey,dy/d*k,.16)}

  function drawBand(){const c=ctx,bt=beatNow(),dance=beatOn?1:.35;if(L.moon&&L.moonT>0){L.moonT--;const m=L.moon;c.fillStyle=INK;for(const q of[-1,1]){c.beginPath();c.ellipse(m.x+q*m.r*.3,m.y-m.r*.15,m.r*.1,q>0?m.r*.03:m.r*.17,0,0,7);c.fill()}D('mo-o',m.x,m.y+m.r*.35,m.r*.4)}
    if(L.owls){const o=L.owls,h=L.owlSp.step();if(laugh>0)laugh--;D('owlbox',o.x,o.y+(laugh>0?Math.sin(tick*.7)*3:0),o.w,{ay:1,sx:1+h,sy:1-h});const t=eyesOn||{x:L.W/2,y:L.H*.7},dx=t.x-o.x,dy=t.y-o.y+o.h*.6,dd=Math.hypot(dx,dy)||1,u=o.w/420,blinkO=(tick+60)%230<8||laugh>0;if(blinkO)D('owllids',o.x,o.y,o.w,{ay:1});else for(const[ex,ey]of[[118,124],[164,124],[266,136],[308,136]])pupil(o.x+(ex-210)*u,o.y-o.h+ey*u,27*u,dx/dd,dy/dd)}
    if(L.horn){const o=L.horn,h=L.hornSp.step(),j=horn>0?Math.sin(tick*.5)*.03:0;if(horn>0)horn--;D('horn',o.x,o.y,o.w,{ay:1,sx:1+h+j,sy:1-h-j})}
    if(L.chick){const o=L.chick,h=L.chickSp.step(),u=o.w/300,ph=calm?0:performance.now()/60000*bpm*Math.PI*2,sw=Math.sin(ph)*(wingT>0||beatOn||performance.now()-lastPoke<4000?1:.35);if(wingT>0)wingT--;const y=o.y-Math.abs(Math.sin(ph/2))*o.h*.03*dance;{const t=tinted('stand','#b57c45');if(t)Q.img(c,t,o.x-o.w*.5,o.y-o.h*.03,o.w,o.w*.86)}D('chick',o.x,y,o.w,{ay:1,sx:1+h,sy:1-h,rot:bt*.03});const t=eyesOn||{x:L.W/2,y:L.H},dx=t.x-o.x,dy=t.y-y+o.h,dd=Math.hypot(dx,dy)||1;for(const ex of[128,174])pupil(o.x+(ex-150)*u,y-o.h+88*u,19*u,dx/dd,dy/dd);D('wing',o.x+78*u,y-o.h+216*u,o.w*.7,{ax:.06,ay:.5,rot:-.55+sw*.5})}
    if(L.kit){const o=L.kit,u=o.w,y=o.y,x=o.x,kk=drum.kick.step(),sn=drum.snare.step(),ha=drum.hat.step(),cy=drum.cym.step();drum.awake--;const sleepy=drum.awake<-600&&!beatOn;drum.armL*=.8;drum.armR*=.8;if(drum.cat>0)drum.cat--;
      const hb=y-u*.5-Math.abs(bt)*u*.02*dance,hw=u*.5;D('pole',x-u*.5,y,u*.1,{ay:1,h:u*.72});D('pole',x+u*.5,y,u*.1,{ay:1,h:u*.56});D('catbody',x,y-u*.16,u*.42,{ay:1});D('cat',x+bt*u*.012*dance,hb,hw,{ay:1,rot:bt*.05*dance+(sleepy?.12:0)});
      const t=eyesOn||{x,y:L.H},dx=t.x-x,dy=t.y-hb+hw*.5,dd=Math.hypot(dx,dy)||1,cu=hw/320;for(const ex of[118,202]){const px=x+(ex-160)*cu,py=hb-hw*ratio('cat')+142*cu;if(sleepy||tick%210<7||drum.cat>0){c.fillStyle='#4a403c';c.beginPath();c.ellipse(px,py-3*cu,33*cu,45*cu,0,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=7*cu;c.beginPath();c.ellipse(px,py,24*cu,18*cu,0,drum.cat>0?Math.PI:0,drum.cat>0?Math.PI*2:Math.PI);c.stroke()}else pupil(px,py,30*cu,dx/dd,dy/dd)}
      D(drum.cat>0||beatOn&&bt>.7?'mo-o':'mo-shut',x,hb-hw*ratio('cat')+228*cu,hw*(drum.cat>0?.16:.2));
      D('snare',x-u*.27,y-u*.1,u*.34,{ay:1,sy:1-sn,sx:1+sn});D('snare',x+u*.27,y-u*.1,u*.34,{ay:1,sy:1-sn*.5,flip:true});D('kick',x,y,u*.46,{ay:1,sx:1+kk,sy:1-kk*.5});
      D('cymbal',x-u*.5,y-u*.7,u*.4,{rot:cy*1.6-.12});D('cymbal',x+u*.5,y-u*.56-ha*u*.05,u*.34,{rot:ha*.4});D('cymbal',x+u*.5,y-u*.53,u*.34,{sy:-1});
      for(const q of[-1,1]){const a=q<0?drum.armL:drum.armR,sx=x+q*u*.15,sy=y-u*.44,gx=x+q*u*.33,gy=y-u*.5-(1-a)*u*.12-(sleepy?-u*.06:0);hose(sx,sy,sx+q*u*.16,sy+u*.06,gx,gy,u*.032);D('stick',gx,gy,u*.045,{ay:.85,rot:q*(.35+a*1.1),h:u*.26});D('fist',gx,gy,u*.1)}}
    if(L.rail){for(const r of[L.rail,L.rail2])if(r)D('rail',r.x,r.y+4,r.w,{h:9});SHELF.forEach((t,k)=>{const o=L.shelf[k];if(!o||t.out)return;t.pop=Math.min(1,(t.pop??1)+.07);const wob=!calm&&(tick+k*70)%420<30?Math.sin(tick*.6)*.12:0;D(t.name,o.x,o.y,o.w*t.pop,{ay:1,rot:wob})})}
    for(let i=egg.length-1;i>=0;i--){const q=egg[i];q.t++;q.vy+=.35;q.x+=q.vx;q.y+=q.vy;if(q.y>L.band.b&&q.vy>0){q.vy*=-.55;tone(700,.04,'sine',.06)}D('egg',q.x,q.y,L.k*.16,{rot:q.t*.12});if(q.t>150){fly('puff',q.x,q.y,4,22);egg.splice(i,1)}}}
  function drawCurtains(){const{W,H}=L;const cw=L.curt*2.1+shut*(W*.62-L.curt*2.1),sway=calm?0:Math.sin(tick*.02)*.02;D('curtain',-L.curt*.75*(1-shut),-4,cw,{ax:0,ay:0,h:H*1.03,sx:1+sway});D('curtain',W+L.curt*.75*(1-shut),-4,cw,{ax:0,ay:0,h:H*1.03,sx:-(1+sway)});}
  function frame(_,T){if(!real)return;ctx=T===lastT?nul:real;lastT=T;/* two steps in one displayed frame (slow tablet): the second only moves things, it draws nowhere */tick++;if(tick===again)L=null;if(!L||tick%24===0){const r=stage.getBoundingClientRect();if(!L||Math.abs(r.width-L.W)>1||Math.abs(r.height-L.H)>1||L.two!==(mode==='duet')||tick%72===0&&Math.abs(pads[0].getBoundingClientRect().top-r.top-singers[0][0].cell.t)>2)layout()}
    if(eyesOn&&--eyesOn.t<0)eyesOn=null;const c=ctx,{W,H,d}=L;c.setTransform(d,0,0,d,0,0);if(still)c.drawImage(still,0,0,W,H);
    /* who holds which key */
    for(const row of singers)for(const s of row)s.held=0;for(const v of onKey.values()){const s=singers[v[0]==='b'?1:0][+v.slice(1)];if(s&&!locked)s.held++}
    const now=singers[0].filter(s=>s.held);if(now.length>=3&&!L.two){if(chordT<=0){[0,.05,.1].forEach((w,k)=>tone(N[now[k%now.length].i][2]*2,.5,'sine',.05,w));fly('star',W/2,L.band.b,10,40)}chordT=70}if(chordT>0)chordT--;
    if(!L.two)drawBand();
    /* lamps and their light on whoever sings */
    L.spots.forEach((o,k)=>{o.v+=-o.a*.004;o.v*=.98;o.a+=o.v;if(!lit[k])return;const cand=singers[0].filter(s=>s.cell&&(s.open>.2||s.joy>0)),s=cand[k%Math.max(1,cand.length)],tx=s?s.cell.l+s.cell.w/2:W*(.2+.3*k)+Math.sin(tick*.012+k*2)*W*.08;o.tx=lerp(o.tx??tx,tx,.14);const w=L.k*(s?.62:.5),by=singers[0][0].cell.t+singers[0][0].cell.h*(L.two?.5:.9);
      c.globalAlpha=s?.34:.13;c.fillStyle=HUES[spotCol];c.beginPath();c.moveTo(o.x-o.w*.3,o.y);c.lineTo(o.x+o.w*.3,o.y);c.lineTo(o.tx+w,by);c.lineTo(o.tx-w,by);c.closePath();c.fill();c.globalAlpha=1});
    /* curtains hang behind the singers while they are open and close in front of them */
    if(curtainT>0)curtainT--;shut=lerp(shut,curtainT>30?1:0,.07);const front=shut>.03;if(!front)drawCurtains();
    for(const row of singers)for(const s of row)if(s.cell){stepSinger(s);drawSinger(s)}
    if(front)drawCurtains();
    {const vw=Math.max(W*.5,300),n=Math.ceil(W/vw);for(let k=0;k<=n;k++)D('valance',k*vw,-vw*.19*.42,vw+2,{ax:0,ay:0})}
    L.spots.forEach((o,k)=>D('spot',o.x,o.y,o.w,{ay:1,rot:o.a+clamp(((o.x-(o.tx??o.x))/H)*.8,-.6,.6)}));
    for(let i=flying.length-1;i>=0;i--){const f=flying[i];f.t++;const k=Math.min(1,f.t/22),h=headAt(f.s);D(f.name,lerp(f.x,h.x,k),lerp(f.y,h.y,k)-Math.sin(k*Math.PI)*70,L.k*.34,{rot:f.t*.25});if(k>=1){flying.splice(i,1);land(f.name,f.s)}}
    for(const h of toyHold.values())D(h.name,h.x,h.y-20,L.k*.4,{rot:clamp((h.vx||0)*.03,-.5,.5)});
    if(bag){bag.t++;bag.vy+=.7;if(bag.y+bag.vy>L.band.b-10&&!bag.hit){bag.hit=1;thud();fly('puff',bag.x,L.band.b-10,8,34);for(const s of singers[0])s.sp.kick(.05)}if(!bag.hit)bag.y+=bag.vy;else if(bag.t>70)bag.y-=6;const bw=L.k*.42;c.strokeStyle='#c9a36a';c.lineWidth=4;c.beginPath();c.moveTo(bag.x,0);c.lineTo(bag.x,bag.y-bw*1.3);c.stroke();D('sandbag',bag.x,bag.y,bw,{ay:1});if(bag.y<-80&&bag.t>70)bag=null}
    puffs.draw(c);
    /* old film: a scratch and a speck now and then */
    if(!calm){if(tick%97<3){c.fillStyle='rgba(255,246,218,.16)';c.fillRect((tick*37)%W,0,1.4,H)}if(tick%41<2){c.fillStyle='rgba(27,18,16,.4)';c.beginPath();c.arc((tick*53)%W,(tick*31)%H,2.2,0,7);c.fill()}}
    if(performance.now()-lastPoke>9000&&tick%360===0){const s=pick(singers[0]);s.joy=80;s.sp.kick(.08)}}
  g.loop(frame);

  /* ---------- a soft beat to play over: kick, clap, shaker and a walking bass (C F G C) ---------- */
  let beatOn=false,beatT=0,beatN=0;let bpm=96;const BASS=[130.81,174.61,196,130.81];
  stage.querySelector('[data-beat]').addEventListener('click',e=>{beatOn=!beatOn;e.currentTarget.classList.toggle('on',beatOn);beatT=0;beatN=0;if(beatOn)say('Play along with the beat!')});
  g.loop(()=>{if(!beatOn||!actx||!soundOn)return;const now=actx.currentTime,step=60/bpm/2;if(!beatT||beatT<now)beatT=now+.05;
    while(beatT<now+.2){const k=beatN%8,w=beatT-now,bar=Math.floor(beatN/8)%4;
      if(k===0||k===4)tone(110,.22,'sine',.22,w,48);if(k===2||k===6)noise(.12,1600,.7,.1,w);noise(.035,8000,1,k%2?.035:.05,w,undefined,'highpass');
      if(k===0)tone(BASS[bar],.5,'triangle',.12,w);if(k===4)tone(BASS[bar]*1.5,.35,'triangle',.08,w);
      g.later(()=>drumHit(k===0||k===4?'kick':k===2||k===6?'snare':'hat',true),Math.max(0,w*1000));
      beatT+=step;beatN++}});

  /* ---------- ⏺ record a tune, ▶ play it back with the keys lighting up, 💾 keep it ----------
     ⏺ starts (it glows red), ⏺ again stops (or 30 s pass), and the tune plays straight back so the child hears what
     they made. Each child keeps up to 8 tunes (js/makes.js), each shown as a little picture of its coloured notes. */
  let rec=null,recT=0,tune=null,made=0;const recBtn=stage.querySelector('[data-rec]'),playBtn=stage.querySelector('[data-play]');
  const tcv=document.createElement('canvas');tcv.width=240;tcv.height=120;
  function drawTune(){const c=tcv.getContext('2d');if(!c)return;c.fillStyle='#1D1842';c.fillRect(0,0,240,120);if(!tune||!tune.length)return;
    const t0=tune[0][1],span=Math.max(1,tune[tune.length-1][1]-t0);c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=2;for(let k=1;k<5;k++){c.beginPath();c.moveTo(0,k*24);c.lineTo(240,k*24);c.stroke()}
    for(const[i,t]of tune){c.fillStyle=N[i][3];c.beginPath();c.arc(14+(t-t0)/span*212,104-i*12,8,0,7);c.fill()}}
  function playTune(){if(!tune||!tune.length||locked)return;locked=true;const t0=tune[0][1];
    tune.forEach(([i,t])=>g.later(()=>{voiceNote(N[i][2],.55);sing(i);flash(i,300)},t-t0+200));g.later(()=>{locked=false;cheer()},tune[tune.length-1][1]-t0+900)}
  recBtn.addEventListener('click',()=>{if(rec){tune=rec.slice(0,80);rec=null;recBtn.classList.remove('on','mus-recording');playBtn.disabled=!tune.length;if(tune.length)msg.innerHTML=ic('play',40)+ic('ear',40);else msg.textContent='Tap the colors to make music!';recBtn.innerHTML=ic('rec');
      if(tune.length){drawTune();sparkle();learn.saw('music','create.make','tune');rewards.discover('music.tune','🎼','You made up your own tune and played it back.');
        if(made++<3)say('Listen to your tune!');g.later(playTune,900)}}
    else{if(locked)return;rec=[];recT=performance.now();recBtn.classList.add('on','mus-recording');tone(880,.1,'sine',.1);recBtn.innerHTML=ic('stop');msg.innerHTML=ic('rec',40)+' . . .';if(made<2)say('Play a tune! Tap the red button when you are done.');g.later(()=>{if(rec)recBtn.click()},30000)}});
  playBtn.addEventListener('click',playTune);
  const mk=makesBar(stage.querySelector('.mus-tools'),{game:'music',canvas:tcv,get(){return tune&&tune.length?{v:1,n:tune.map(([i,t])=>[i,Math.round(t-tune[0][1])])}:null},
    put(d){if(!d||d.v!==1||!Array.isArray(d.n)||!d.n.length)throw new Error('not a tune');tune=d.n.filter(x=>x[0]>=0&&x[0]<8).slice(0,80).map(([i,t])=>[i,+t||0]);playBtn.disabled=false;drawTune();
      if(rec){rec=null;recBtn.classList.remove('on','mus-recording');recBtn.innerHTML=ic('rec')}g.later(playTune,300)}});
  mk.keep.innerHTML=ic('save',28)+' Keep';mk.open.innerHTML=ic('album',28)+' My makes';
  if(little){mk.keep.hidden=true;mk.open.hidden=true}

  /* every finger can slide from key to key like a glissando */
  const padsEl=stage.querySelector('#pads'),onKey=new Map();
  const ki=p=>+(p.dataset.i??p.dataset.k),kk=p=>(p.dataset.two?'b':'a')+ki(p);
  for(const el of [padsEl,duetEl]){el.addEventListener('pointerdown',e=>{const p=e.target.closest('.pad');if(!p)return;e.preventDefault();try{p.releasePointerCapture(e.pointerId)}catch(_){}onKey.set(e.pointerId,kk(p));hit(ki(p),!!p.dataset.two)});
    el.addEventListener('pointermove',e=>{if(!onKey.has(e.pointerId))return;const t=document.elementFromPoint(e.clientX,e.clientY),p=t&&t.closest('.pad');if(!p)return;if(kk(p)!==onKey.get(e.pointerId)){onKey.set(e.pointerId,kk(p));hit(ki(p),!!p.dataset.two)}})}
  const lift=e=>onKey.delete(e.pointerId);addEventListener('pointerup',lift);addEventListener('pointercancel',lift);g.onEnd(()=>{removeEventListener('pointerup',lift);removeEventListener('pointercancel',lift)});
  const KEYS='asdfghjk';
  GAMES.music._debug={N,get SONG(){return SONG},SONGS,get seq(){return seq},get pos(){return pos},get mode(){return mode},get locked(){return locked},get inst(){return inst},get tune(){return tune},get rec(){return rec},
    /* the band: who is singing, who wears or was hit by what, the tempo, and a way to throw a toy at singer i */
    get band(){return singers[0].map(s=>({who:s.k,open:+s.open.toFixed(2),hat:s.hat,mess:s.mess&&s.mess.k}))},get bpm(){return bpm},throwAt:(name,i)=>flyToy({name},singers[0][i]),scene:p=>pokeBand(p)};
  g.hint=()=>mode==='song'?pads[SONG[pos]]:pads[rint(0,7)];
  g.key(e=>{if(e.repeat)return false;const k=e.key.toLowerCase();let i=KEYS.indexOf(k);if(i<0&&/^[1-8]$/.test(k))i=+k-1;if(i<0)return false;hit(i);return true});
  setMode('free');
}});
