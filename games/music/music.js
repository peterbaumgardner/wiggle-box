/* ---------------- Rainbow Piano ----------------
   Eight big jelly keys (C major, C4 to C5). Every note floats up as a coloured ♪ into the sky and Pip the singing bird
   sings along. Pick a sound (piano, bells, flute, guitar, kitty), switch on a gentle 🥁 beat to play over, record a
   tune and play it back. Modes: Free play, Learn a song (five songs, the next notes shown as dots climbing to their
   key, and a 👂 button to hear the song first), Copy me (the tune grows), 👫 Duet (a keyboard each). */
defineGame('music',{
init(stage,g){
  const N=[['C','do',261.63,'#FF4F5E'],['D','re',293.66,'#FF8A2B'],['E','mi',329.63,'#FFC83D'],['F','fa',349.23,'#24C786'],['G','so',392,'#18BFD6'],['A','la',440,'#3D7BFF'],['B','ti',493.88,'#9A5BFF'],['C','do',523.25,'#FF7FC8']];
  /* songs: [picture, title, notes (0-7 = C4..C5), what is said when it is picked]. All traditional public-domain
     children's tunes, notes only. Frère Jacques' low "ding dang dong" is played an octave up (C5 G4 C5): same jump. */
  const SONGS={
    twinkle:['⭐','Twinkle Twinkle Little Star',[0,0,4,4,5,5,4, 3,3,2,2,1,1,0, 4,4,3,3,2,2,1, 4,4,3,3,2,2,1, 0,0,4,4,5,5,4, 3,3,2,2,1,1,0],'Twinkle Twinkle Little Star!'],
    mary:['🐑','Mary Had a Little Lamb',[2,1,0,1,2,2,2, 1,1,1, 2,4,4, 2,1,0,1,2,2,2, 2,1,1,2,1,0],'Mary Had a Little Lamb!'],
    farm:['🐮','Old MacDonald',[0,0,0,4,5,5,4, 2,2,1,1,0, 4,0,0,0,4,5,5,4, 2,2,1,1,0],'Old MacDonald Had a Farm!'],
    bells:['🔔','Jingle Bells',[2,2,2, 2,2,2, 2,4,0,1,2, 3,3,3,3,3,2,2,2,2,1,1,2,1,4],'Jingle Bells!'],
    buns:['🍞','Hot Cross Buns',[2,1,0, 2,1,0, 0,0,0,0,1,1,1,1, 2,1,0],'Hot Cross Buns!'],
    boat:['⛵','Row Row Row Your Boat',[0,0,0,1,2, 2,1,2,3,4, 7,7,7,4,4,4,2,2,2,0,0,0, 4,3,2,1,0],'Row, Row, Row Your Boat!'],
    frere:['😴','Frère Jacques',[0,1,2,0, 0,1,2,0, 2,3,4, 2,3,4, 4,5,4,3,2,0, 4,5,4,3,2,0, 7,4,7, 7,4,7],'Are You Sleeping, Brother John?'],
    bridge:['🌉','London Bridge',[4,5,4,3,2,3,4, 1,2,3, 2,3,4, 4,5,4,3,2,3,4, 1,4,2,0],'London Bridge Is Falling Down!'],
    oldman:['👴','This Old Man',[4,2,4, 4,2,4, 5,4,3,2,1,2,3, 2,3,4, 0,0,0,0,0,1,2,3,4, 4,1,1,3,2,1,0],'This Old Man!']};
  let songKey='twinkle',SONG=SONGS.twinkle[2];
  stage.innerHTML=`<div class="music mus-stage"><div class="mus-sky" aria-hidden="true"><div class="mus-pip">${pipSVG()}</div></div>
    <div class="chips"><button class="chip on" data-m="free">Free play</button><button class="chip" data-m="song">Learn a song</button><button class="chip" data-m="copy">Copy me</button><button class="chip" data-m="duet" aria-label="Two players">👫 Duet</button></div>
    <div class="chips mus-tools"><span class="mus-inst">${[['piano','🎹'],['bell','🔔'],['flute','🎶'],['guitar','🎸'],['kitty','🐱']].map(([k,ic],i)=>`<button class="chip${i?'':' on'}" data-inst="${k}" aria-label="${k}">${ic}</button>`).join('')}</span>
      <button class="chip" data-beat aria-label="Beat">🥁</button><button class="chip" data-rec aria-label="Record">⏺</button><button class="chip" data-play aria-label="Play my tune" disabled>▶</button></div>
    <div class="chips mus-songs" hidden>${Object.entries(SONGS).map(([k,s])=>`<button class="chip${k==='twinkle'?' on':''}" data-song="${k}" aria-label="${s[1]}">${s[0]}</button>`).join('')}<button class="chip" data-listen aria-label="Listen">👂</button></div>
    <p class="msg" id="msg">Tap the colors to make music!</p>
    <div class="mus-lane" aria-hidden="true"></div>
    <div class="pads" id="pads">${N.map((n,i)=>`<button class="pad" style="--c:${n[3]}" data-i="${i}" aria-label="${n[0]}"><b>${n[0]}</b><small>${n[1]}</small></button>`).join('')}</div>
    <div class="pads mus-duet" id="pads2" hidden>${N.map((n,i)=>`<button class="pad" style="--c:${n[3]}" data-k="${i}" data-two="1" aria-label="${n[0]}"><b>${n[0]}</b><small>${n[1]}</small></button>`).join('')}</div></div>`;
  function pipSVG(){return`<svg viewBox="0 0 120 110"><g class="pip-body"><ellipse cx="60" cy="66" rx="40" ry="36" fill="var(--pc,#FFC83D)" stroke="#1D1842" stroke-width="5"/>
    <ellipse cx="60" cy="78" rx="22" ry="15" fill="#fff" opacity=".55"/><path d="M24 56 q-18 4 -16 22 q12 -4 20 -10z" fill="var(--pc,#FFC83D)" stroke="#1D1842" stroke-width="4" class="pip-wing"/>
    <circle cx="47" cy="54" r="9" fill="#fff" stroke="#1D1842" stroke-width="3"/><circle cx="73" cy="54" r="9" fill="#fff" stroke="#1D1842" stroke-width="3"/>
    <circle cx="49" cy="55" r="4.5" fill="#1D1842"/><circle cx="75" cy="55" r="4.5" fill="#1D1842"/>
    <g class="pip-beak"><path d="M52 66 L68 66 L60 76 Z" fill="#FF8A2B" stroke="#1D1842" stroke-width="3" stroke-linejoin="round"/></g>
    <path d="M56 30 q4 -14 14 -12 q-6 6 -4 14" fill="#FF4F7B" stroke="#1D1842" stroke-width="3"/></g></svg>`}
  /* little mode: with a child under 4 playing, three instruments, no duet and no saved-tunes buttons, so the screen is mostly big pads (the ⏺ recorder stays: hearing their own tune back is the best part) */
  const little=players.youngest()<4;
  if(little)stage.querySelectorAll('[data-inst="guitar"],[data-inst="kitty"],[data-m="duet"]').forEach(b=>b.hidden=true);
  const pads=[...stage.querySelectorAll('#pads .pad')],pads2=[...stage.querySelectorAll('#pads2 .pad')],msg=stage.querySelector('#msg'),duetEl=stage.querySelector('#pads2');
  const sky=stage.querySelector('.mus-sky'),pip=stage.querySelector('.mus-pip'),lane=stage.querySelector('.mus-lane'),songsEl=stage.querySelector('.mus-songs');
  /* Two-kid zone (👫 Duet): a second keyboard turned to face a child across the screen. A key played on one side
     glows on the other side, so they can echo each other's tunes. */
  let mode='free',pos=0,seq=[],ui=0,locked=false,wins=0,inst='piano';
  /* the sound: piano is two oscillators (the note and a soft octave), the others are made the same small way */
  function voiceNote(f,d){
    if(inst==='bell'){tone(f*2,1.3,'sine',.16);tone(f*5.4,.35,'sine',.03,.005);tone(f*4,.6,'sine',.03,.005)}
    else if(inst==='flute'){tone(f*2,d*1.1,'sine',.17,.01);tone(f*4,d*.5,'sine',.015,.03);noise(.08,f*4,4,.03)}
    else if(inst==='guitar'){tone(f,1,'triangle',.2,0,f*.995);tone(f*2,.4,'triangle',.06,.002);tone(f*3,.12,'triangle',.04,.002)}
    else if(inst==='kitty'){tone(f*2,.38,'sine',.17,0,f*1.45);tone(f*3,.2,'triangle',.03,.01,f*2.2)}
    else{tone(f,d,'triangle',.22);tone(f*2,d*.6,'sine',.06)}}
  function note(i,d=.55){learn.played('music','create.music');voiceNote(N[i][2],d);sing(i);if(rec)rec.push([i,performance.now()-recT])}
  /* the note floats up into the sky as a coloured ♪, and Pip sings it */
  let lastFloat=0;
  function sing(i){pip.style.setProperty('--pc',N[i][3]);pip.classList.remove('sing');void pip.offsetWidth;pip.classList.add('sing');
    const now=performance.now();if(now-lastFloat<60)return;lastFloat=now;
    const s=document.createElement('span');s.className='mus-note';s.textContent=pick(['♪','♫','♩','♬']);s.style.cssText=`left:${6+i*12.2}%;color:${N[i][3]};--dx:${rint(-30,30)}px;--r:${rint(-30,30)}deg`;
    sky.appendChild(s);g.later(()=>s.remove(),2200);if(sky.children.length>40)sky.children[1]?.remove()}
  function flash(i,ms=220){pads[i].classList.add('lit');g.later(()=>pads[i].classList.remove('lit'),ms)}
  /* the next few song notes as dots that climb to their key, so the melody's shape is visible */
  function setNext(){pads.forEach((p,i)=>p.classList.toggle('next',mode==='song'&&i===SONG[pos]));
    lane.innerHTML=mode==='song'?SONG.slice(pos,pos+5).map((i,k)=>`<i style="left:${6.25+i*12.5}%;bottom:${k*20}%;--c:${N[i][3]};opacity:${1-k*.17}"></i>`).join(''):''}
  /* timers that belong to a mode (Copy me's tune, a song's replay): a mode switch clears only these, not the helping hand or the recorder */
  const modeT=new Set();const ml=(fn,ms)=>{const t=g.later(()=>{modeT.delete(t);fn()},ms);modeT.add(t);return t};const clearMode=()=>{modeT.forEach(clearTimeout);modeT.clear()};
  function playSeq(){locked=true;msg.textContent='Listen…';seq.forEach((i,k)=>ml(()=>{note(i);flash(i,350)},600+k*600));
    ml(()=>{locked=false;ui=0;msg.textContent='Your turn!'},600+seq.length*600)}
  function setMode(m){mode=m;pos=0;wins=0;setNext();duetEl.hidden=m!=='duet';stage.querySelector('.music').classList.toggle('mus-two',m==='duet');songsEl.hidden=m!=='song';
    if(m==='duet'){msg.textContent='One keyboard each! Play a tune, then echo it back.';locked=false;say('One keyboard each! Play a tune, and your friend can echo it back.')}
    if(m==='free'){msg.textContent='Tap the colors to make music!';locked=false;say('Play anything you like!')}
    if(m==='song'){msg.textContent='Tap the color with the dashed ring.';say('Tap the glowing color to play the song!');locked=false}
    /* the tune starts longer for a child who already remembers well (learn.level think.memory: 2 to 5 notes) */
    if(m==='copy'){seq=[...Array(2+learn.level('think.memory',3))].map(()=>rint(0,7));say('Listen, then copy me!');ml(playSeq,900)}}
  stage.querySelectorAll('.chip[data-m]').forEach(c=>c.addEventListener('click',()=>{stage.querySelectorAll('.chip[data-m]').forEach(x=>x.classList.toggle('on',x===c));clearMode();pads.concat(pads2).forEach(p=>p.classList.remove('lit','echo'));setMode(c.dataset.m);if(beatOn)beatT=0}));
  stage.querySelectorAll('.chip[data-inst]').forEach(c=>c.addEventListener('click',()=>{inst=c.dataset.inst;stage.querySelectorAll('.chip[data-inst]').forEach(x=>x.classList.toggle('on',x===c));voiceNote(392,.5)}));
  songsEl.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;
    if('listen' in b.dataset){if(locked)return;locked=true;SONG.slice(0,14).forEach((i,k)=>ml(()=>{note(i,.4);flash(i,300)},300+k*420));ml(()=>{locked=false;setNext()},300+Math.min(14,SONG.length)*420);return}
    songKey=b.dataset.song;SONG=SONGS[songKey][2];songsEl.querySelectorAll('[data-song]').forEach(x=>x.classList.toggle('on',x===b));pos=0;setNext();say(SONGS[songKey][3])});
  /* music words while playing freely: going up or down, fast or slow (at most one every few seconds) */
  const recent=[];let wordT=0,wordN=0;
  function musicWords(i){const now=performance.now();recent.push([i,now]);if(recent.length>5)recent.shift();if(now-wordT<5000||recent.length<4)return;
    const r=recent.slice(-4),up=r.every((x,k)=>!k||x[0]>r[k-1][0]),down=r.every((x,k)=>!k||x[0]<r[k-1][0]),gaps=r.slice(1).map((x,k)=>x[1]-r[k][1]),fast=gaps.every(d=>d<260),slow=gaps.every(d=>d>900);
    const w=up?['⬆️ Going up! Higher and higher!','Higher and higher!']:down?['⬇️ Going down! Lower and lower!','Lower and lower!']:fast?['🐇 So fast!','So fast!']:slow?['🐢 Slow and gentle.','Slow and gentle.']:null;
    if(!w)return;wordT=now;msg.textContent=w[0];if(wordN++<6)say(w[1]);learn.saw('music','talk.vocab',w[1])}
  function hit(i,two){if(mode==='duet'){if(locked)return;note(i);const p=(two?pads2:pads)[i],o=(two?pads:pads2)[i];p.classList.add('lit');g.later(()=>p.classList.remove('lit'),220);
      o.classList.add('echo');g.later(()=>o.classList.remove('echo'),900);const c=center(p);burst(c.x,c.y,10,[N[i][3],'#fff'],5);return}
    const p=pads[i];if(locked)return;note(i);flash(i);
    if(mode==='free'){const c=center(p);burst(c.x,c.y-40,10,[N[i][3],'#fff'],5);musicWords(i)}
    if(mode==='song'&&i===SONG[pos]){pos++;const c=center(p);burst(c.x,c.y-40,12,[N[i][3],'#fff'],5,'star');
      if(pos===SONG.length){pos=0;locked=true;msg.textContent='You played the whole song!';ml(()=>{const r=p.getBoundingClientRect();win(stage,r.left,r.top,null,true);say('Bravo! You played the whole song!');learn.saw('music','think.memory',songKey)},500);ml(()=>{locked=false;msg.textContent='Play it again!';setNext()},3000)}
      else if(pos===7||pos===14||pos===28)msg.textContent='Great! Keep going…';setNext()}
    if(mode==='copy'){if(i===seq[ui]){ui++;if(ui===seq.length){locked=true;wins++;msg.textContent=`Yes! ${seq.length} notes!`;tone(1047,.2,'sine',.1,.3);learn.sayN('Yes! {n} notes!',seq.length);learn.tried('music','think.memory',true,seq.length);
        if(wins%3===0){ml(()=>{cheer();addStar();party();say(`Wow! You remembered ${seq.length} notes!`)},400)}
        seq.push(rint(0,7));ml(playSeq,1500)}}
      else{locked=true;buzz();shakeEl(msg);msg.textContent='Oops! Listen again.';say('Oops! Listen again.');learn.tried('music','think.memory',false,seq.length);ml(playSeq,1500)}}}

  /* ---------- 🥁 a soft beat to play over: kick, clap, shaker and a walking bass (C F G C) ---------- */
  let beatOn=false,beatT=0,beatN=0;const BPM=96,BASS=[130.81,174.61,196,130.81];
  stage.querySelector('[data-beat]').addEventListener('click',e=>{beatOn=!beatOn;e.currentTarget.classList.toggle('on',beatOn);beatT=0;beatN=0;if(beatOn)say('Play along with the beat!')});
  g.loop(()=>{if(!beatOn||!actx||!soundOn)return;const now=actx.currentTime,step=60/BPM/2;if(!beatT||beatT<now)beatT=now+.05;
    while(beatT<now+.2){const k=beatN%8,w=beatT-now,bar=Math.floor(beatN/8)%4;
      if(k===0||k===4)tone(110,.22,'sine',.22,w,48);if(k===2||k===6)noise(.12,1600,.7,.1,w);noise(.035,8000,1,k%2?.035:.05,w,undefined,'highpass');
      if(k===0)tone(BASS[bar],.5,'triangle',.12,w);if(k===4)tone(BASS[bar]*1.5,.35,'triangle',.08,w);
      if(k===0||k===4)g.later(()=>{pip.classList.remove('bob');void pip.offsetWidth;pip.classList.add('bob')},w*1000);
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
  recBtn.addEventListener('click',()=>{if(rec){tune=rec.slice(0,80);rec=null;recBtn.classList.remove('on','mus-recording');playBtn.disabled=!tune.length;msg.textContent=tune.length?'🎼 ▶':'Tap the colors to make music!';
      if(tune.length){drawTune();sparkle();learn.saw('music','create.make','tune');rewards.discover('music.tune','🎼','You made up your own tune and played it back.');
        if(made++<3)say('Listen to your tune!');g.later(playTune,900)}}
    else{if(locked)return;rec=[];recT=performance.now();recBtn.classList.add('on','mus-recording');tone(880,.1,'sine',.1);msg.textContent='⏺ …';if(made<2)say('Play a tune! Tap the red button when you are done.');g.later(()=>{if(rec)recBtn.click()},30000)}});
  playBtn.addEventListener('click',playTune);
  const mk=makesBar(stage.querySelector('.mus-tools'),{game:'music',canvas:tcv,get(){return tune&&tune.length?{v:1,n:tune.map(([i,t])=>[i,Math.round(t-tune[0][1])])}:null},
    put(d){if(!d||d.v!==1||!Array.isArray(d.n)||!d.n.length)throw new Error('not a tune');tune=d.n.filter(x=>x[0]>=0&&x[0]<8).slice(0,80).map(([i,t])=>[i,+t||0]);playBtn.disabled=false;drawTune();
      if(rec){rec=null;recBtn.classList.remove('on','mus-recording')}g.later(playTune,300)}});
  if(little){mk.keep.hidden=true;mk.open.hidden=true}

  /* every finger can slide from key to key like a glissando */
  const padsEl=stage.querySelector('#pads'),onKey=new Map();
  const ki=p=>+(p.dataset.i??p.dataset.k),kk=p=>(p.dataset.two?'b':'a')+ki(p);
  for(const el of [padsEl,duetEl]){el.addEventListener('pointerdown',e=>{const p=e.target.closest('.pad');if(!p)return;e.preventDefault();try{p.releasePointerCapture(e.pointerId)}catch(_){}onKey.set(e.pointerId,kk(p));hit(ki(p),!!p.dataset.two)});
    el.addEventListener('pointermove',e=>{if(!onKey.has(e.pointerId))return;const t=document.elementFromPoint(e.clientX,e.clientY),p=t&&t.closest('.pad');if(!p)return;if(kk(p)!==onKey.get(e.pointerId)){onKey.set(e.pointerId,kk(p));hit(ki(p),!!p.dataset.two)}})}
  const lift=e=>onKey.delete(e.pointerId);addEventListener('pointerup',lift);addEventListener('pointercancel',lift);g.onEnd(()=>{removeEventListener('pointerup',lift);removeEventListener('pointercancel',lift)});
  const KEYS='asdfghjk';
  GAMES.music._debug={N,get SONG(){return SONG},SONGS,get seq(){return seq},get pos(){return pos},get mode(){return mode},get locked(){return locked},get inst(){return inst},get tune(){return tune},get rec(){return rec}};
  g.hint=()=>mode==='song'?pads[SONG[pos]]:pads[rint(0,7)];
  g.key(e=>{if(e.repeat)return false;const k=e.key.toLowerCase();let i=KEYS.indexOf(k);if(i<0&&/^[1-8]$/.test(k))i=+k-1;if(i<0)return false;hit(i);return true});
  setMode('free');
}});
