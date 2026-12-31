/* ---------------- Word Builder ----------------
   Three ways into reading, each a step on the real road (decode, spell, hear the parts of a word):
     🔤 Spell (3 or 4 letters)  tap the letters in order; each one flies into its slot and is named, then the word is
                                 sounded out slot by slot and the picture dances. Two misses light the right letter.
     🎵 Rhyme                     the word family game: 🐱 cat → _at. Pick the first letter that makes a new word
                                 (hat, bat, rat) and see its picture. Teaches that words are made of parts you can swap.
     👀 Read                      read a word and tap the picture that matches (decoding, no hints in the letters).
     🧱 Free                      the whole alphabet: tap letters or drag blocks into the picture; any word we know appears.
   The game is a sticker scene book. One wide picture (jungle, farm, doll's house, town park, seaside) fills the screen;
   every word made becomes a sticker that lives there. Stickers can be dragged, pinched, held (they grow) and tapped (each
   does its own thing), and they react to each other (SCENE below). White gaps in the picture show words still to make.
   Every word also goes on the child's shelf (wb-words-<id>, kept on this device); where stickers stand is in
   wb-words-scene-<id>. Pictures: art-src/words/ (make.py). */
defineGame('words',{
init(stage,g){
  const W3=[['cat','🐱'],['dog','🐶'],['sun','☀️'],['bus','🚌'],['pig','🐷'],['hat','🎩'],['cup','🥤'],['bee','🐝'],['fox','🦊'],['egg','🥚'],['cow','🐮'],['owl','🦉'],['bed','🛏️'],['ant','🐜'],['bat','🦇'],['hen','🐔'],['car','🚗'],['map','🗺️'],['pie','🥧'],['web','🕸️'],
    ['nut','🥜'],['bun','🥯'],['ham','🍖'],['box','📦'],['toy','🧸'],['pen','🖊️'],['van','🚐'],['jet','✈️']];
  const W4=[['fish','🐟'],['frog','🐸'],['duck','🦆'],['cake','🎂'],['star','⭐'],['ball','⚽'],['tree','🌳'],['boat','⛵'],['moon','🌙'],['bear','🐻'],['lion','🦁'],['milk','🥛'],['corn','🌽'],['kite','🪁'],['shoe','👟'],['rain','🌧️'],
    ['pear','🍐'],['rice','🍚'],['soup','🍲'],['sock','🧦'],['book','📖'],['door','🚪'],['drum','🥁']];
  /* picture rooms: every spelling word lives in one, with the line said when it moves in and when the room is full */
  const ROOMS=[
    {id:'farm',e:'🐮',words:['cat','dog','pig','cow','hen','owl','bee','ant','bat','fox','fish','frog','duck','bear','lion'],in:'Welcome to the farm!',full:'The farm is full of animals!'},
    {id:'food',e:'🍎',words:['egg','pie','cup','nut','bun','ham','cake','milk','corn','pear','rice','soup'],in:'Yum! Into the kitchen!',full:'The kitchen is full of food!'},
    {id:'home',e:'🧸',words:['bed','hat','box','toy','pen','shoe','ball','kite','sock','book','door','drum'],in:'Into the house it goes!',full:'The house is all ready!'},
    {id:'park',e:'🌳',words:['sun','bus','car','van','jet','web','map','tree','star','moon','rain','boat'],in:'Out to the park!',full:'The park is full!'}];
  /* word families: words that share an ending, each with a picture */
  const FAM=[['at',[['cat','🐱'],['hat','🎩'],['bat','🦇'],['rat','🐀']]],['og',[['dog','🐶'],['log','🪵'],['hog','🐗'],['jog','🏃']]],['un',[['sun','☀️'],['bun','🥯'],['run','🏃‍♀️']]],
    ['ig',[['pig','🐷'],['dig','⛏️']]],['en',[['hen','🐔'],['pen','🖊️'],['ten','🔟']]],['ug',[['bug','🐛'],['mug','☕'],['hug','🤗']]],['ox',[['fox','🦊'],['box','📦']]],
    ['et',[['jet','✈️'],['net','🥅'],['wet','💦']]],['an',[['van','🚐'],['fan','🌀'],['pan','🍳'],['can','🥫']]],['ed',[['bed','🛏️'],['red','🟥']]]];
  /* other real words in each family (no picture): their first letters are never used as decoys, so a made-up word is never a real one */
  const REAL={at:'fmpsv',og:'bcfn',un:'dfgnp',ig:'bfgjrw',en:'bdkmy',ug:'djlprt',ox:'lps',et:'bglmpsvy',an:'bmrt',ed:'flwz'};
  const PICS=Object.fromEntries([...W3,...W4,...FAM.flatMap(f=>f[1])]);
  const A='words';
  /* one picture out of the atlas as page markup */
  const spr=(n,px,cls='')=>{const a=art._A.get(A),r=a&&a.map[n];if(!r)return '';const k=px/r[2],z=a.map._,f=v=>(v*k).toFixed(1)+'px';return `<span class="spr ${cls}" aria-hidden="true" style="display:inline-block;flex:none;width:${px}px;height:${f(r[3])};background-image:url(${a.url});background-position:${f(-r[0])} ${f(-r[1])};background-size:${f(z[0])} ${f(z[1])};background-repeat:no-repeat"></span>`};
  const wpic=(w,px,cls)=>spr(w,px,'wd-spr '+(cls||'')),ico=(n,px)=>spr('x-'+n,px);
  /* a word's picture that fits a square of px (some are wide, some tall) */
  const fit=(w,px,cls)=>{const z=art.size(A,w);return wpic(w,Math.round(px*Math.min(1,z[0]/z[1])),cls)};
  stage.innerHTML=`<div class="words wd-stage"><canvas class="wd-cv" aria-label="Sticker picture"></canvas>
    <div class="wd-hud"><div class="wd-tabs"><button class="wd-book" aria-label="My words" aria-expanded="false">${ico('ialbum',40)}<b>0</b></button>
        ${ROOMS.map((r,i)=>`<button class="wd-tab" data-room="${i}" aria-label="${r.id}">${ico('i'+r.id,42)}</button>`).join('')}</div>
      <div class="chips"><button class="chip on" data-l="3" aria-label="3 letters">${ico('ithree',74)}</button><button class="chip" data-l="4" aria-label="4 letters">${ico('ifour',88)}</button>
      <button class="chip" data-mode="rhyme" aria-label="Rhyme">${ico('irhyme',38)}</button><button class="chip" data-mode="read" aria-label="Read">${ico('iread',48)}</button><button class="chip" data-mode="free" aria-label="Letter blocks">${ico('ifree',42)}</button></div></div>
    <div class="wd-shelf" hidden aria-label="My words"><div class="wd-scene"></div></div>
    <div class="wd-tray"><div class="wd-quest"><div class="wd-top"><button class="pic" id="pic" aria-label="Hear the word"></button><div class="wd-fam" hidden></div></div>
      <div class="slots" id="slots"></div></div><div class="tiles" id="tiles"></div></div></div>`;
  const picEl=stage.querySelector('#pic'),slots=stage.querySelector('#slots'),tiles=stage.querySelector('#tiles'),famEl=stage.querySelector('.wd-fam'),shelf=stage.querySelector('.wd-shelf'),bookEl=stage.querySelector('.wd-book'),cv=stage.querySelector('.wd-cv');
  for(let i=0;i<7;i++)stage.firstElementChild.style.setProperty('--b'+i,`url("${art.css(A,'x-block'+i)}")`);
  const rnd=(a,b)=>a+Math.random()*(b-a);let list=W3,word='',posn=0,miss=0,slips=0,busy=false,prev='',rid=0,chosen=false,mode='spell',fam=null,famDone=new Set();

  /* ---------- the shelf: every word made, per player, kept in this browser ---------- */
  const skey=()=>{const a=players.active;return'wb-words-'+(a.length?a.map(k=>k.id).sort().join('+'):'guest')};
  let mine=[];try{mine=JSON.parse(localStorage.getItem(skey())||'[]').filter(w=>PICS[w])}catch(e){}
  const sceneEl=shelf.querySelector('.wd-scene'),roomOf=w=>ROOMS.findIndex(r=>r.words.includes(w)),left=r=>ROOMS[r].words.filter(w=>!mine.includes(w));
  let room=Math.max(0,ROOMS.findIndex((r,i)=>left(i).length));   /* start in the first room that still has shadows */
  /* the album: every word, in colour once made, a shadow while it waits */
  function drawShelf(){bookEl.querySelector('b').textContent=mine.length;
    if(!shelf.hidden)sceneEl.innerHTML=ROOMS.map((R,i)=>`<div class="wd-page" data-room="${R.id}">${ico('i'+R.id,40)}${R.words.map(w=>`<span class="wd-thing${mine.includes(w)?' got':''}" data-w="${w}">${fit(w,54)}</span>`).join('')}</div>`).join('');
    stage.querySelectorAll('.wd-tab').forEach((t,i)=>{t.classList.toggle('on',i===room);t.classList.toggle('full',!left(i).length)})}
  bookEl.addEventListener('click',()=>{shelf.hidden=!shelf.hidden;bookEl.setAttribute('aria-expanded',String(!shelf.hidden));drawShelf();tone(shelf.hidden?420:620,.1,'triangle')});
  /* a new word: its sticker flies from where it was made to its place in the picture, then the room says hello */
  function collect(w,from,quiet){const isNew=!mine.includes(w);if(isNew){mine.push(w);try{localStorage.setItem(skey(),JSON.stringify(mine))}catch(e){}}
    const ri=roomOf(w);if(isNew&&ri>=0&&mode==='spell'&&ri!==room)room=ri;drawShelf();
    SCENE.arrive(w,from);if(!isNew)return false;
    if(ri>=0){const R=ROOMS[ri];if(!left(ri).length){learn.say(R.full);g.later(()=>{const c=center(cv);win(stage,c.x,c.y,null,true);addStar();party()},900);
        rewards.discover('words.room.'+R.id,R.e,'Spelled every word in the '+(R.id==='food'?'kitchen':R.id==='home'?'house':R.id)+' room')}
      else if(!quiet)learn.say(R.in)}
    const full=ri>=0&&!left(ri).length;
    if(mine.length%10===0){const r=bookEl.getBoundingClientRect();g.later(()=>{floaty(stage,r.left+60,r.bottom+50,`${mine.length}!`);burst(r.left+30,r.top+30,24,['#FFC83D','#fff'],5,'star');addStar()},1100)}return full}
  stage.querySelectorAll('.wd-tab').forEach(t=>t.addEventListener('click',()=>{room=+t.dataset.room;drawShelf();tone(620,.08,'triangle');SCENE.look(room);if(mode==='spell'&&!busy)round()}));
  /* album: a made thing comes out into the picture; a shadow becomes the next word to spell */
  sceneEl.addEventListener('pointerdown',e=>{const t=e.target.closest('.wd-thing');if(!t)return;e.preventDefault();const w=t.dataset.w;
    if(t.classList.contains('got')){learn.say(w+'.',{now:true});tone(700,.1,'triangle');SCENE.arrive(w,t);shelf.hidden=true;return}
    if(busy)return;shelf.hidden=true;want(w)});
  /* a white gap in the picture, or a shadow in the album, asks to be the next word */
  function want(w){if(busy)return;tone(520,.1,'triangle');mode='spell';round(w)}

  stage.querySelectorAll('.chip[data-l]').forEach(c=>c.addEventListener('click',()=>{chosen=true;mode='spell';list=c.dataset.l==='3'?W3:W4;syncChips();round()}));
  stage.querySelectorAll('.chip[data-mode]').forEach(c=>c.addEventListener('click',()=>{mode=c.dataset.mode;syncChips();tone(560,.08,'triangle');round()}));
  picEl.addEventListener('click',()=>{if(busy)return;tone(700,.1,'triangle');picEl.classList.remove('wig');void picEl.offsetWidth;picEl.classList.add('wig');
    if(mode==='spell'){say(word+'.');tiles.querySelectorAll('.glow').forEach(x=>x.classList.remove('glow'));const h=[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===word[posn]);h&&h.classList.add('glow')}
    else if(mode==='rhyme')say(fam.base[0]+'.')});
  /* adaptive (js/learn.js): after three words in a row with no wrong letter the game moves on to 4-letter words and adds
     decoy letters; misses bring it back. A child who picks a length with the chips keeps that length. */
  const syncChips=()=>stage.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.dataset.mode?x.dataset.mode===mode:mode==='spell'&&x.dataset.l===(list===W3?'3':'4')));
  const wide=()=>stage.firstElementChild.style.setProperty('--n',slots.children.length||4);
  function newTiles(letters){wide();tiles.innerHTML='';tiles.classList.remove('wd-abc');letters.forEach((l,i)=>{const t=document.createElement('button');t.className='lt';t.textContent=l;t.dataset.l=l;t.style.setProperty('--c',`var(--b${i%7})`);t.style.setProperty('--r',(rnd(-4,4)).toFixed(1)+'deg');t.style.setProperty('--d',i*45+'ms');
      t.addEventListener('pointerdown',e=>{e.preventDefault();tap(t)});tiles.appendChild(t)})}
  function round(want){busy=false;posn=0;miss=0;slips=0;rid++;famEl.hidden=true;picEl.hidden=false;stage.querySelector('.wd-stage').dataset.mode=mode;
    SCENE.goal='';if(mode==='rhyme')return rhymeRound();if(mode==='read')return readRound();if(mode==='free')return freeRound();
    const lv=learn.level('reading.spelling',3);if(!chosen){list=lv>=1?W4:W3}
    /* the word comes from the room being filled: a shadow of this length first, else any word of this length */
    let w=want&&[...W3,...W4].find(x=>x[0]===want);
    if(w)list=w[0].length===3?W3:W4;
    else{if(!left(room).length){const nx=ROOMS.findIndex((r,i)=>left(i).length);if(nx>=0){room=nx;drawShelf()}}   /* a full room: on to the next one with shadows */
      const R=ROOMS[room];let pool=list.filter(x=>R.words.includes(x[0]));const fresh=pool.filter(x=>!mine.includes(x[0]));pool=fresh.length?fresh:pool.length?pool:list;
      do{w=pick(pool)}while(w[0]===prev&&pool.length>1)}
    syncChips();prev=w[0];word=w[0];picEl.innerHTML=fit(word,120);SCENE.goal=word;if(want)SCENE.look(roomOf(word),word);
    slots.innerHTML=[...word].map(()=>'<div class="slot"></div>').join('');
    const extra=shuffle([...'abcdefghijklmnoprstuwy'].filter(l=>!word.includes(l))).slice(0,3+Math.max(0,lv-1));
    newTiles(shuffle([...word,...extra]));
    say(`${word}. Can you spell it?`);learn.saw('words','reading.words',word);
  }
  /* a letter tile flies into its slot */
  function fly(t,s){if(!document.body.animate)return;const a=t.getBoundingClientRect(),b=s.getBoundingClientRect();const c=t.cloneNode(true);c.classList.remove('used','glow');c.classList.add('wd-fly');c.style.setProperty('--c',`url("${art.css(A,'x-block'+[...tiles.children].indexOf(t)%7)}")`);c.style.cssText+=`;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;document.body.appendChild(c);
    s.classList.add('incoming');c.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${(b.left-a.left)/2}px,${(b.top-a.top)/2-60}px) scale(1.25) rotate(-10deg)`},{transform:`translate(${b.left-a.left+(b.width-a.width)/2}px,${b.top-a.top+(b.height-a.height)/2}px) scale(.95)`}],{duration:320,easing:'ease-in-out'}).onfinish=()=>{c.remove();s.classList.remove('incoming');s.classList.remove('land');void s.offsetWidth;s.classList.add('land')};setTimeout(()=>c.remove(),600)}
  /* letter sounds for words you can sound out (cat, sun, hen): each tile says its sound, not its name. Words with tricky
     spellings (bee, cow, cake) keep the letter names, since their letters don't make their usual sounds. */
  const SOUND={a:'Ah.',b:'Buh.',c:'Kuh.',d:'Duh.',e:'Eh.',f:'Fff.',g:'Guh.',h:'Huh.',i:'Ih.',j:'Juh.',k:'Kuh.',l:'Lll.',m:'Mmm.',n:'Nnn.',o:'Aw.',p:'Puh.',r:'Rrr.',s:'Sss.',t:'Tuh.',u:'Uh.',v:'Vvv.',w:'Wuh.',x:'Ks.',y:'Yuh.',z:'Zzz.'};
  const decodable=w=>/^[bcdfghjklmnprstvwz][aeiou][bcdfgklmnprstxz]$/.test(w);
  /* wait at least ms, then until the voice has finished (at most max ms), so the next step never runs ahead of the sound */
  const vbusy=()=>typeof voice==='object'&&voice&&typeof voice.busy==='function'&&voice.busy();
  function after(ms,max,fn){const my=rid,t0=Date.now();const tick=()=>{if(my!==rid||!g.alive)return;const el=Date.now()-t0;if(el>=ms&&(!vbusy()||el>=max))fn();else g.later(tick,50)};g.later(tick,Math.min(ms,50)||1)}
  function sayOut(w,then){/* sound out: each slot lights as its sound (or, for a tricky word, its letter name) is said, then the whole word.
      The next slot waits for the voice, so the clips never pile up behind the lights (they used to queue on a fixed 420 ms clock). */
    const snd=decodable(w),sl=[...slots.children];let i=0;
    const step=()=>{if(i>=sl.length){g.later(then,120);return}const s=sl[i],ch=w[i];s.classList.add('read');
      learn.say(snd&&SOUND[ch]?SOUND[ch]:ch.toUpperCase()+'.',{now:true});tone(523+i*130,.15,'sine',.1);g.later(()=>s.classList.remove('read'),380);i++;after(420,1300,step)};
    after(0,800,step)}
  function tap(t){
    if(mode==='free')return;
    if(busy||t.classList.contains('used'))return;
    if(mode==='rhyme')return rhymeTap(t);
    if(t.dataset.l===word[posn]){t.classList.add('used');tiles.querySelectorAll('.glow').forEach(x=>x.classList.remove('glow'));
      const s=slots.children[posn];s.textContent=t.dataset.l;s.classList.add('fill');fly(t,s);tone(440+posn*110,.18,'triangle',.2);learn.say(decodable(word)&&SOUND[t.dataset.l]?SOUND[t.dataset.l]:t.dataset.l.toUpperCase()+'.',{now:true});posn++;miss=0;
      if(posn===word.length){busy=true;const my=rid;learn.tried('words','reading.spelling',slips===0,word);
        g.later(()=>{if(my!==rid)return;addStar();sayOut(word,()=>{if(my!==rid)return;say(word+'!');cheer();party();picEl.classList.add('wd-dance');
          /* the talk question (at most one every 90 s) is said after the word, not over the sounds; the room stays quiet then */
          const talked=learn.talk('words',`What else starts with the same sound as <b>${word}</b>?`,{at:'top'}),full=collect(word,picEl,talked);
          g.later(()=>{if(my===rid){picEl.classList.remove('wd-dance');round()}},full?3400:talked?2600:1300)})},450)}}
    else{buzz();shakeEl(t);miss++;slips++;if(miss>=2){const h=[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===word[posn]);h&&h.classList.add('glow');say(`Can you find the letter ${word[posn].toUpperCase()}?`)}}
  }

  /* ---------- 🎵 Rhyme: swap the first letter, keep the ending ---------- */
  function rhymeRound(){const avail=FAM.filter(f=>f[1].some(w=>!famDone.has(w[0])));const f=pick(avail.length?avail:FAM);if(f[1].every(w=>famDone.has(w[0])))f[1].forEach(w=>famDone.delete(w[0]));
    const base=pick(f[1]);fam={end:f[0],words:f[1],base,found:new Set([base[0]])};word=base[0];
    picEl.innerHTML=fit(base[0],120);famEl.hidden=false;
    slots.innerHTML=`<div class="slot fill wd-onset">${base[0][0]}</div>`+[...f[0]].map(l=>`<div class="slot fill wd-rime">${l}</div>`).join('');
    famEl.innerHTML=f[1].map(w=>`<span class="wd-famw${w[0]===base[0]?' on':''}" data-w="${w[0]}">${fit(w[0],58)}</span>`).join('');
    const onsets=f[1].map(w=>w[0][0]),decoys=shuffle([...'bcdfghjklmnprstvw'].filter(l=>!onsets.includes(l)&&!(REAL[f[0]]||'').includes(l)&&!FAM.find(x=>x[0]===f[0])[1].some(w=>w[0][0]===l))).slice(0,3);
    newTiles(shuffle([...onsets.filter(l=>l!==base[0][0]),...decoys]));
    say(`${base[0]}. What else rhymes?`);learn.saw('words','reading.sounds',f[0])}
  function rhymeTap(t){const l=t.dataset.l,w=fam.words.find(x=>x[0][0]===l);const onset=slots.querySelector('.wd-onset');
    onset.textContent=l;onset.classList.remove('land');void onset.offsetWidth;onset.classList.add('land');
    if(w&&!fam.found.has(w[0])){fam.found.add(w[0]);famDone.add(w[0]);t.classList.add('used');picEl.innerHTML=fit(w[0],120);picEl.classList.remove('wd-dance');void picEl.offsetWidth;picEl.classList.add('wd-dance');
      famEl.querySelector(`[data-w="${w[0]}"]`).classList.add('on');
      chime(fam.found.size);say(`${w[0]}! ${fam.base[0]}. They rhyme!`);learn.tried('words','reading.sounds',true,w[0]);collect(w[0],picEl);
      const c=center(picEl);burst(c.x,c.y,24);
      if(fam.found.size===fam.words.length){busy=true;const my=rid;g.later(()=>{if(my!==rid)return;win(stage,c.x,c.y,`-${fam.end}`,true);say('They all rhyme!');rewards.discover('words.rhyme','🎵','Words that end the same way rhyme: cat, hat, bat.')},700);g.later(()=>{if(my===rid)round()},3600)}}
    else{/* not a word we know: hear the made-up word, no buzz, it's fine to play with sounds */
      boing();shakeEl(onset);learn.tried('words','reading.sounds',false,l+fam.end);floaty(stage,center(onset).x,center(onset).y-50,`${l}${fam.end}?`)}}

  /* ---------- 👀 Read: a word, three pictures ---------- */
  function readRound(){const lv=learn.level('reading.words',2),pool=lv>=1?[...W3,...W4]:W3;let w;do{w=pick(pool)}while(w[0]===prev);prev=w[0];word=w[0];
    picEl.hidden=true;slots.innerHTML=[...word].map(l=>`<div class="slot fill">${l}</div>`).join('');
    /* decoys that look alike first (same first or last letter), so the child reads the whole word */
    const alike=pool.filter(x=>x[0]!==word&&(x[0][0]===word[0]||x[0].slice(-1)===word.slice(-1)));const others=shuffle(pool.filter(x=>x[0]!==word&&!alike.includes(x)));
    const opts=shuffle([w,...shuffle(alike).slice(0,lv>=2?2:1),...others].slice(0,lv>=2?4:3));
    wide();tiles.innerHTML='';tiles.classList.remove('wd-abc');opts.forEach(o=>{const b=document.createElement('button');b.className='lt wd-pic';b.innerHTML=fit(o[0],104);b.dataset.w=o[0];b.setAttribute('aria-label',o[0]);
      b.addEventListener('pointerdown',e=>{e.preventDefault();if(busy)return;
        if(o[0]===word){busy=true;learn.tried('words','reading.words',slips===0,word);b.classList.add('wd-right');const c=center(b);burst(c.x,c.y,30);const my=rid;sayOut(word,()=>{if(my!==rid)return;say(word+'!');cheer();collect(word,b);if(slips===0)addStar();g.later(()=>{if(my===rid)round()},1300)})}
        else{slips++;buzz();shakeEl(b);b.classList.add('wd-no');say(o[0]+'.')}});tiles.appendChild(b)})}

  /* ---------- 🧱 Free: the whole alphabet; tapped letters line up, dragged ones become blocks in the picture ---------- */
  let typed='';
  function freeRound(){word='';typed='';picEl.hidden=true;drawTyped();newTiles([...'abcdefghijklmnopqrstuvwxyz']);tiles.classList.add('wd-abc')}
  function drawTyped(){slots.innerHTML=[0,1,2,3].map(i=>`<div class="slot${typed[i]?' fill':''}">${typed[i]||''}</div>`).join('')}
  const endsIn=t=>{for(let i=0;i<t.length-2;i++)if(PICS[t.slice(i)])return t.slice(i);return ''};
  function typeLetter(l,t){typed=(typed.length>=4?typed.slice(1):typed)+l;drawTyped();if(t)fly(t,slots.children[typed.length-1]);tone(440+typed.length*90,.15,'triangle',.18);learn.say(l.toUpperCase()+'.',{now:true});
    const w=endsIn(typed);if(w){const my=rid;busy=true;g.later(()=>{if(my!==rid){return}busy=false;made(w,slots);typed='';drawTyped()},420)}}
  /* a word made freely, with tapped letters or with blocks: it appears, and it counts */
  function made(w,from){say(w+'!');cheer();learn.saw('words','reading.words',w);collect(w,from,true)}
  /* in Free a tile can be pulled out of the tray: it becomes a real block under that finger */
  tiles.addEventListener('pointerdown',e=>{if(mode!=='free')return;const t=e.target.closest('.lt');if(!t)return;e.preventDefault();const id=e.pointerId,sx=e.clientX,sy=e.clientY;let blk=null,over=false;try{t.setPointerCapture(id)}catch(_){}
    const mv=ev=>{if(ev.pointerId!==id)return;if(!blk&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>16){blk=SCENE.block(t.dataset.l,[...tiles.children].indexOf(t)%7,ev.clientX,ev.clientY);tone(520,.06,'triangle')}if(blk)SCENE.carry(blk,ev.clientX,ev.clientY)};
    const up=ev=>{if(ev.pointerId!==id||over)return;over=true;for(const n of ['pointermove','pointerup','pointercancel','lostpointercapture'])t.removeEventListener(n,n==='pointermove'?mv:up);
      if(blk)SCENE.drop(blk);else if(ev.type==='pointerup'&&!busy)typeLetter(t.dataset.l,t)};
    t.addEventListener('pointermove',mv);t.addEventListener('pointerup',up);t.addEventListener('pointercancel',up);t.addEventListener('lostpointercapture',up)});

  /* ============ SCENE: the sticker picture ============
     World units: 5500 wide (five places of 1100), 640 high; feet of ground stickers stand at gy, h = height above it. */
  const SCENE=(()=>{
    const ctx=cv.getContext('2d'),W=5500,H=640,PW=1100,rnd=(a,b)=>a+Math.random()*(b-a);
    const still=calmMotion(),BGS=['0jungle','1farm','2house','3park','4sea'].map(n=>{const im=new Image();im.src='games/words/art/bg-'+n+'.webp';return im});
    const EYES={cat:[[.3987,.3742,.0506,'#ff9a3c'],[.6013,.3742,.0506,'#ff9a3c']],dog:[[.411,.3252,.0491,'#c98a4e'],[.6074,.3252,.0491,'#7b4a2b']],pig:[[.2601,.3846,.0376,'#ff9fb2'],[.4277,.3846,.0376,'#ff9fb2']],bee:[[.719,.5489,.049,'#ffc62e']],fox:[[.3631,.362,.0417,'#f4692a'],[.5655,.362,.0417,'#f4692a']],cow:[[.235,.3514,.0355,'#4a3550'],[.3552,.3514,.0355,'#fffaf0']],owl:[[.3649,.3742,.0811,'#f4d9ae'],[.6351,.3742,.0811,'#f4d9ae']],ant:[[.2416,.4375,.0393,'#c2412f'],[.3427,.4297,.0393,'#c2412f']],bat:[[.4372,.4309,.041,'#6b4fa0'],[.5628,.4309,.041,'#6b4fa0']],hen:[[.3129,.2848,.0399,'#fff4e4']],fish:[[.2247,.4472,.0449,'#2fa7e0']],frog:[[.3452,.2754,.0655,'#5fbf3f'],[.6548,.2754,.0655,'#5fbf3f']],duck:[[.3274,.3147,.0446,'#ffd23f']],bear:[[.375,.3436,.0446,'#9b6238'],[.625,.3436,.0446,'#9b6238']],lion:[[.3764,.3631,.0393,'#f6b13c'],[.5562,.3631,.0393,'#f6b13c']],rat:[[.2896,.5508,.0383,'#9aa3b8']],hog:[[.2191,.4275,.0337,'#8a5a44'],[.3315,.4348,.0337,'#8a5a44']],bug:[[.736,.5041,.0421,'#6a4a70'],[.8202,.5285,.0337,'#6a4a70']],sun:[[.4107,.4583,.0476,'#ffd23f'],[.5893,.4583,.0476,'#ffd23f']],web:[[.6933,.6456,.0337,'#8a4fc8'],[.773,.6456,.0337,'#8a4fc8']],nut:[[.6564,.4472,.0337,'#e3b06a'],[.7791,.4309,.0337,'#e3b06a']],toy:[[.4056,.3006,.0559,'#ffe9b8'],[.5944,.3006,.0559,'#ffe9b8']],star:[[.4233,.4747,.046,'#ffd23f'],[.5828,.4747,.046,'#ffd23f']],kite:[[.4114,.2857,.038,'#ff4f7b'],[.5696,.2798,.038,'#ffc83d']],rain:[[.4233,.3861,.0429,'#a9b8dc'],[.5767,.3861,.0429,'#a9b8dc']],pear:[[.4065,.6319,.0488,'#b7d63a'],[.6016,.6319,.0488,'#b7d63a']],jog:[[.5163,.2699,.0294,'#c98a5e'],[.6013,.2638,.0294,'#c98a5e']],run:[[.5031,.2638,.0276,'#ffd3b0'],[.589,.2577,.0276,'#ffd3b0']],ten:[[.2911,.391,.0285,'#ff4f7b'],[.3481,.391,.0222,'#ff4f7b']],red:[[.4241,.4527,.0475,'#f0283c'],[.5823,.4527,.0475,'#f0283c']],'x-monkey':[[.4167,.3759,.0509,'#f2cb9a'],[.5833,.3759,.0509,'#f2cb9a']],'x-whale':[[.2331,.5269,.0489,'#4a7ec8']],'x-crab':[[.4194,.2647,.0538,'#f0603c'],[.5806,.2647,.0538,'#f0603c']],'x-parrot':[[.6747,.2688,.0542,'#fff3dc']],'x-mouse':[[.3968,.5172,.0635,'#b8a89a'],[.6032,.5172,.0635,'#b8a89a']]};
    const PLACE=[1100,2200,2660,3300];   /* where each room (farm, kitchen, house, park) starts in the picture */
    /* where every word lives when it is made (its white gap until then) */
    const HOME={cat:[1480,566],dog:[1340,560],pig:[1240,600],cow:[1980,560],hen:[1690,470],owl:[1165,300],bee:[2080,360],ant:[1130,620],bat:[1010,250],fox:[2140,600],fish:[1760,556],frog:[1890,520],duck:[1660,540],bear:[900,560],lion:[700,590],
      egg:[2372,260],pie:[2466,382],cup:[2570,456],nut:[2430,596],bun:[2352,596],ham:[2540,600],cake:[2680,570],milk:[2350,520],corn:[2620,596],pear:[2690,250],rice:[2740,500],soup:[2480,456],
      bed:[3070,480],hat:[2822,330],box:[2820,560],toy:[2900,570],pen:[2790,510],shoe:[3180,580],ball:[2980,590],kite:[3230,210],sock:[3110,570],book:[2780,570],door:[3240,520],drum:[3030,584],
      sun:[3560,170],bus:[3440,530],car:[3900,540],van:[4180,536],jet:[4060,170],web:[3380,290],map:[3700,600],tree:[4340,470],star:[4280,150],moon:[3820,150],rain:[3350,170],boat:[4860,430],
      rat:[1400,470],log:[640,470],hog:[560,560],jog:[3650,470],run:[4040,470],dig:[4560,570],ten:[4240,600],bug:[1560,600],mug:[2640,250],hug:[4000,600],net:[4700,560],wet:[4960,590],fan:[3142,398],pan:[2570,382],can:[2700,316],red:[2960,260]};
    const SIZE={ant:92,nut:84,egg:78,bee:112,hen:126,rat:118,bug:108,cup:76,mug:88,milk:74,pie:112,bun:92,ham:108,corn:78,pear:78,rice:104,soup:104,cake:124,can:70,pan:118,pen:92,sock:84,shoe:108,hat:104,box:124,toy:118,ball:92,book:118,drum:116,web:126,map:116,star:104,frog:124,duck:128,fish:128,bat:140,owl:122,fan:104,net:120,
      bus:232,van:222,car:204,jet:224,boat:206,bed:222,tree:196,cow:190,lion:170,bear:158,sun:176,moon:138,rain:166,kite:142,door:134,log:160,pig:160,hug:166};
    const AIR=new Set(['sun','moon','star','rain','jet','bat','bee','kite','web','red']),
      BEAST=new Set(['cat','dog','pig','cow','hen','owl','bee','ant','bat','fox','fish','frog','duck','bear','lion','rat','hog','bug','wet','hug','jog','run','toy']),
      FOOD=new Set(['egg','pie','nut','bun','ham','cake','corn','pear','rice','soup','milk','can']),WEAR=new Set(['hat','pan','sock','cup','mug']),RIDE=new Set(['bus','car','van','jet','boat','log','shoe']),WHEELS=new Set(['bus','car','van']);
    /* little voices, made from tones */
    const V=(...n)=>()=>n.forEach(([f,d,t,w,f2,v])=>tone(f,d,t||'triangle',v||.16,(w||0)+.011,f2)),VOICE={cat:V([620,.16,'triangle',0,900],[900,.3,'triangle',.14,480]),dog:V([320,.1,'sawtooth',0,180],[340,.12,'sawtooth',.18,170]),pig:()=>{noise(.12,500,3,.2,.01,300);noise(.16,600,3,.2,.18,320)},cow:V([190,.75,'sawtooth',0,120]),
      hen:V([700,.06],[700,.06,'triangle',.12],[720,.07,'triangle',.24],[1050,.2,'triangle',.36,800]),owl:V([420,.2,'sine',0,380],[400,.45,'sine',.3,340]),bee:V([230,.5,'sawtooth',0,260,.08]),ant:V([1200,.05],[1400,.05,'triangle',.08]),bat:V([2200,.06,'sine'],[2500,.06,'sine',.09],[2200,.07,'sine',.18]),fox:V([800,.12,'triangle',0,1200],[1200,.2,'triangle',.12,700]),
      fish:V([500,.09,'sine',0,800],[600,.09,'sine',.12,950]),frog:V([150,.12,'square',0,110],[220,.18,'square',.13,130]),duck:V([430,.12,'sawtooth',0,300],[430,.14,'sawtooth',.18,290]),bear:V([140,.4,'sawtooth',0,90]),lion:()=>{tone(130,.8,'sawtooth',.25,.01,70);noise(.7,260,1,.18,.01,120)},rat:V([1500,.07,'sine',0,2000],[1700,.09,'sine',.1,1300]),hog:()=>{noise(.2,360,3,.2,.01,220)},
      bug:V([900,.05],[1100,.05,'triangle',.07]),toy:V([600,.08,'square'],[900,.08,'square',.1],[750,.1,'square',.2]),bus:V([330,.3,'sawtooth',0,0,.12],[415,.3,'sawtooth',0,0,.12]),car:V([440,.12,'sawtooth'],[440,.2,'sawtooth',.18]),van:V([370,.25,'sawtooth']),jet:()=>noise(1.2,500,1,.2,.01,2600),boat:V([160,.7,'sawtooth',0,150]),drum:()=>[0,.15,.3,.38,.46].forEach(w=>{tone(150,.12,'sine',.28,w+.01,70);noise(.05,800,1,.1,w+.01)}),
      sun:()=>sparkle(),moon:V([660,.4,'sine'],[523,.5,'sine',.25],[440,.7,'sine',.5]),star:()=>sparkle(),rain:()=>noise(1.6,3000,.6,.1,.01,1800),door:()=>{thud();g.later(thud,180);g.later(()=>tone(220,.5,'sawtooth',.06,0,330),420)},ball:()=>boing(),jog:V([523,.08],[659,.08,'triangle',.1]),run:V([659,.08],[784,.08,'triangle',.1]),wet:()=>noise(.4,2500,1,.14,.01,900),hug:V([523,.2,'sine'],[659,.3,'sine',.15])};
    const voiceOf=w=>{(VOICE[w]||(()=>plink(rnd(.8,1.3))))()};
    {const el=stage.firstElementChild,r=el.getBoundingClientRect();el.classList.toggle('wd-nar',r.width<640);el.classList.toggle('wd-low',r.width>=640&&r.height<440)}
    let dims=fitCanvas(cv),s=1,topY=0,cam=PLACE[Math.max(0,room)],camT=cam,frame=0,list=[],look={x:1600,y:300,t:-999},night=0,nightT=0,wetT=0,rainbow=0,pan=null,panV=0,goal='';
    const puffs=art.puffs(260),P=(name,x,y,o)=>puffs.add({key:A,name:'x-'+name,x,y,size:30,life:60,...o});
    const viewW=()=>dims.w/s,clampCam=c=>Math.max(0,Math.min(W-viewW(),c)),mid=()=>cam+viewW()/2;
    const some=(n,name,x,y,sp=4,o={})=>{for(let i=0;i<(still?Math.ceil(n/3):n);i++){const a=rnd(-2.8,-.34);P(name,x+rnd(-14,14),y,{vx:Math.cos(a)*rnd(.4,sp),vy:Math.sin(a)*rnd(.6,sp),g:.12,vr:rnd(-.1,.1),size:rnd(20,36),life:rnd(40,70),...o})}};
    const BIG=1.24,baseW=o=>o.l?82:(SIZE[o.w]||150)*BIG,width=o=>baseW(o)*o.s,ratio=o=>{if(o.l)return 1;const z=art.size(A,o.w);return z[1]/z[0]},height=o=>width(o)*ratio(o),isAir=o=>!!(o.w&&AIR.has(o.w)),X=o=>o.on?o.dx+X(o.on):o.x,Y=o=>o.on?Y(o.on)+o.dy:o.gy-o.h;
    /* where feet may rest: the grass and sand band, or the floor of the doll's house */
    const SHELF=[[2420,2624,382],[2606,2730,316],[2606,2730,250],[2436,2616,456],[2322,2420,260],[2776,2868,330],[3106,3178,398],[2300,3200,34],[4730,5104,396],[4086,4214,424],[1120,1210,300],[2690,2810,72]];
    const ground=(x,y)=>x>2300&&x<3200?Math.max(500,Math.min(604,y)):Math.max(x>4560&&x<5240?505:440,Math.min(626,y)),
      rest=(x,y)=>{let b=ground(x,y);if(y<ground(x,0)-20)for(const[x0,x1,sy]of SHELF)if(x>x0&&x<x1&&sy>=y-26&&sy<b)b=sy;return b};
    const mk=(w,x,y,sc)=>{const air=AIR.has(w),gy=air?y:rest(x,y);return{w,x,gy,h:air?0:Math.max(0,gy-y),vh:0,s:sc||1,flip:Math.random()<.3&&!/map|book|ten|pen|web/.test(w),rot:0,vr:0,sq:art.spring(.2,.8),t:Math.random()*900|0,fingers:[],on:null,dx:0,dy:0,blink:rnd(60,240)|0,sleep:0,act:null,at:0,hide:0,dizzy:0}};
    /* ---------- where the stickers stand, kept between visits ---------- */
    const pkey=()=>skey().replace('wb-words-','wb-words-scene-');let saveT=0;
    const save=()=>{if(saveT)return;saveT=g.later(()=>{saveT=0;write()},900)},write=()=>{try{localStorage.setItem(pkey(),JSON.stringify(list.filter(o=>o.w&&!o.guest&&!o.gone).slice(-60).map(o=>[o.w,Math.round(X(o)),Math.round(Y(o)),+o.s.toFixed(2)])))}catch(e){}};
    g.onEnd(write);
    try{for(const [w,x,y,z] of JSON.parse(localStorage.getItem(pkey())||'[]'))if(PICS[w]&&isFinite(x)&&isFinite(y))list.push(mk(w,x,y,Math.max(.5,Math.min(2.2,z||1))))}catch(e){}
    for(const w of mine)if(!list.some(o=>o.w===w)&&HOME[w])list.push(mk(w,...HOME[w]));   /* words made before the picture existed */
    /* toys already out: a few guests, different each visit, so there is something to play with before any spelling */
    let setUp=()=>{};
    {const c0=PLACE[Math.max(0,room)],sets=[['cow','ball','pig','sun','hat'],['dog','bus','duck','pie','bee'],['cat','fish','box','hen','moon'],['frog','drum','fox','car','bun'],['bear','bed','cake','owl','kite']],near=new Set(list.filter(o=>Math.abs(o.x-c0-700)<700).map(o=>o.w));
      if(near.size<5)pick(sets).filter(w=>!near.has(w)).forEach((w,i)=>{const o=mk(w,c0+[330,560,840,1090,1310][i]+rnd(-40,40),AIR.has(w)?rnd(170,240):[560,600,570,610,560][i]);o.guest=true;list.push(o)});
      const hat=list.find(o=>o.guest&&o.w==='hat'),cow=list.find(o=>o.w==='cow'),car=list.find(o=>o.guest&&o.w==='car'),frog=list.find(o=>o.w==='frog');setUp=()=>{if(hat&&cow)together(hat,cow);if(car&&frog)ride(frog,car,0,-height(car)*.74);puffs.clear()}}
    if(Math.random()<.1)nightT=night=1;   /* some visits start in the evening */

    /* ---------- things that live in the printed picture ---------- */
    const L={sail:0,sailV:.006,clouds:[...Array(9)].map((_,i)=>({x:i*640+rnd(0,300),y:rnd(60,170),w:rnd(130,210),v:rnd(.08,.22),sq:art.spring(.15,.85)})),monkey:{x:610,y:30,a:0,v:.02},whale:{x:5010,t:-300},crab:{x:4680,y:600,d:1,sq:art.spring()},parrot:{x:905,y:246,t:0,sq:art.spring()},snail:{x:3420,y:618,sq:art.spring()},mouse:{x:0,y:0,t:0},
      balloon:{x:2050,y:120,vy:0},flies:[...Array(6)].map((_,i)=>({x:rnd(600,4300),y:rnd(380,560),t:rnd(0,99),n:i%2?'butterfly':'butterflyb',tx:0,ty:0})),gulls:[0,1,2].map(i=>({x:4600+i*260,y:120+i*34,t:i*30})),fall:[],beam:0,bell:0,spin:0,ripple:[],lamps:0};
    const peek=(x,y)=>{L.mouse={x,y,t:110};V([1500,.07,'sine',0,2000],[1800,.08,'sine',.1,1400])()};
    const dropThing=(n,x,y,to,sz)=>L.fall.push({n,x,y,to,sz,vy:0,b:0,t:0});
    /* [x0,y0,x1,y1,what happens] in world units, checked before panning */
    const POKE=[[1945,130,2075,430,()=>{L.sailV=.35;whoosh()}],[1360,310,1480,432,()=>{thud();peek(1416,432);some(5,'puff',1416,420,3)}],[1270,146,1560,310,()=>{VOICE.hen();some(6,'puff',1416,200,3,{size:26})}],[1540,170,1620,430,()=>{tone(140,.5,'sine',.2);some(8,'spark',1577,190,4)}],
      [1590,488,1950,574,(x,y)=>{noise(.25,900,1,.16,.01,2400);P('splash',x,y-16,{size:110,life:26,grow:1.5});some(7,'drop',x,y-10,6,{size:14})}],[2050,400,2230,500,x=>{some(6,'spark',x,430,4);const f=pick(L.flies);f.x=x;f.y=420;plink(1.4)}],[1150,400,1270,470,x=>{squish();some(6,'puff',x,430,3,{size:22});peek(x,420)}],
      [540,176,660,390,(x,y)=>{noise(.8,1400,.6,.14,.01,500);some(12,'drop',x,y,6,{size:16})}],[190,280,340,424,()=>{[262,311,370,523].forEach((f,i)=>tone(f,.3,'triangle',.14,i*.12+.01));some(10,'spark',265,390,5);peek(266,424)}],[80,240,260,440,()=>coco(120)],[300,230,420,420,()=>coco(330)],[440,220,540,420,()=>coco(480)],[4400,250,4560,480,()=>coco(4470)],
      [2326,256,2420,476,()=>{tone(260,.12,'sine',.14);const w=pick(['egg','milk','pear','corn']);const o=mk(w,2380,380);o.guest=true;o.x=2380;add(o);o.vh=7;o.vx=rnd(3,5);some(6,'puff',2380,360,3)}],[2530,400,2610,470,()=>{noise(.4,700,1,.12,.01,1500);const o=mk(pick(['pie','bun','cake']),2570,440);o.guest=true;add(o);o.vh=8;o.vx=rnd(-4,4);some(8,'puff',2570,430,4)}],[2444,210,2572,312,()=>{const f=L.flies[0];f.x=2510;f.y=260;plink(1.2);some(4,'heart',2510,250,3)}],
      [2604,210,2730,320,x=>{plink(x/2600);some(4,'note',x,250,3)}],[2900,210,3032,326,()=>{nightT=nightT?0:1;VOICE.moon()}],[2780,330,2864,476,()=>{some(6,'note',2820,400,4);[523,587,659].forEach((f,i)=>tone(f,.15,'triangle',.14,i*.1+.01))}],[3110,396,3174,478,()=>{thud();peek(3142,398)}],[2976,0,3046,90,()=>{some(12,'puff',3010,0,3,{g:-.03,size:44});noise(.4,400,1,.12)}],[2270,40,3240,170,x=>{thud();some(4,'puff',x,130,3)}],
      [3820,150,3920,400,()=>{L.bell=60;[0,.45,.9].forEach(w=>tone(392,.9,'sine',.24,w+.01))}],[3320,200,4320,402,(x,y)=>{L.lamps=140;tone(700,.08,'triangle',.12);peek(x,Math.min(y+30,400))}],[3900,540,4200,630,()=>{L.spin=90;noise(.7,1600,.8,.16,.01,3000)}],[4080,400,4220,458,()=>{boing();some(4,'heart',4150,400,3)}],
      [5360,40,5470,350,()=>{L.beam=200;V([130,.9,'sawtooth',0,120])()}],[4520,280,4740,480,()=>{boing();some(6,'spark',4625,300,4)}],[4950,495,5140,604,(x,y)=>{squish();some(10,'spark',x,y,4);L.crab.x=x;L.crab.y=600;L.crab.sq.kick(.3)}],[4730,390,5110,412,x=>{tone(200,.1,'sine',.2,0,120);thud()}],[4560,300,5250,470,(x,y)=>{L.whale={x:Math.max(4760,Math.min(5160,x)),t:0};noise(.5,700,1,.16,.01,2400)}]];
    const coco=x=>{thud();dropThing('coconut',x+rnd(-14,30),260,480+rnd(0,40),44);if(L.parrot.t<=0&&x<600)L.parrot.t=1};

    /* ---------- adding, saying hello ---------- */
    function add(o){list.push(o);o.sq.kick(.3);if(list.length>70){const i=list.findIndex(q=>q.guest&&!q.fingers.length&&!list.some(z=>z.on===q));list.splice(i<0?0:i,1)}return o}
    const toWorld=(cx,cy)=>{const r=cv.getBoundingClientRect();return[(cx-r.left)/s+cam,(cy-r.top)/s+topY]},toPage=(x,y)=>{const r=cv.getBoundingClientRect();return[r.left+(x-cam)*s,r.top+(y-topY)*s]};
    /* a finished word flies out of the tray and is stuck down: in its gap if it has one still open, else in the middle of the view */
    function arrive(w,from){let home=HOME[w],open=home&&!list.some(o=>o.w===w&&!o.guest);const land=()=>{if(!g.alive)return;const x=open?home[0]:mid()+rnd(-160,160),y=open?home[1]:AIR.has(w)?rnd(150,240):rnd(520,600),o=add(mk(w,x,y));o.flip=false;o.h=0;o.sq.kick(.5);o.cheer=60;some(12,'spark',x,y-height(o)/2,6);squish();chime(4);const[px,py]=toPage(x,y-height(o)/2);burst(px,py,14,['#FFC83D','#fff','#24C786'],5,'star');neighbours(o);save();g.later(()=>act(o,true),700)};
      if(open)camTo(home[0]);const end=open?home:[mid(),420];
      if(from&&document.body.animate&&!still){const a=from.getBoundingClientRect(),r=cv.getBoundingClientRect(),c1=open?clampCam(home[0]-viewW()/2):cam,bx=r.left+(end[0]-c1)*s,by=r.top+(end[1]-60-topY)*s,ax=a.left+a.width/2,ay=a.top+a.height/2,f=document.createElement('div');f.className='wd-flypic';f.innerHTML=fit(w,130);f.style.cssText=`left:${ax}px;top:${ay}px`;document.body.appendChild(f);
        const go=()=>{if(f.parentNode){f.remove();land()}};f.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:`translate(calc(-50% + ${(bx-ax)/2}px),calc(-50% + ${(by-ay)/2-90}px)) scale(1.5) rotate(14deg)`},{transform:`translate(calc(-50% + ${bx-ax}px),calc(-50% + ${by-ay}px)) scale(1)`}],{duration:760,easing:'ease-in-out'}).onfinish=go;g.later(go,1100);g.onEnd(()=>f.remove())}
      else land()}
    /* when someone new lands, whoever is close jumps for joy */
    const neighbours=o=>list.forEach(q=>{if(q!==o&&q.w&&BEAST.has(q.w)&&Math.abs(X(q)-X(o))<330&&!q.sleep){q.vh=q.vh||rnd(4,7);q.cheer=50}});
    const camTo=x=>{camT=clampCam(x-viewW()/2);pan=null};
    function lookAt(ri,w,now){const h=w&&HOME[w];if(h){if(h[0]<cam+90||h[0]>cam+viewW()-90)camTo(h[0])}else{camT=clampCam(PLACE[Math.max(0,ri)]+(viewW()<900?40+Math.max(0,(700-viewW())/2):-60));if(ri===1||ri===2)camT=clampCam((ri===1?2540:2960)-viewW()/2)}if(now||still)cam=camT}

    /* ---------- what each one does when poked ---------- */
    const hop=(o,v=8)=>{if(!o.on&&!isAir(o)&&o.h<4)o.vh=v;o.sq.kick(.24)},top=o=>Y(o)-height(o);
    function act(o,quiet){if(o.gone)return;o.sleep=0;o.cheer=50;const w=o.w,x=X(o),y=Y(o),tp=top(o);
      if(o.l){hop(o,6);learn.say(o.l.toUpperCase()+'.',{now:true});return}
      if(!quiet)learn.say(w+'.',{now:true});g.later(()=>voiceOf(w),quiet?0:350);o.sq.kick(.3);
      if(WHEELS.has(w)){o.act='drive';o.at=0;o.dir=o.flip?-1:1;return}
      switch(w){
        case 'sun':o.act='spin';o.at=0;nightT=0;some(12,'spark',x,y-80,7,{g:0});break;
        case 'moon':nightT=nightT?0:1;o.act='rock';o.at=0;some(8,'spark',x,y-60,5,{g:0});break;
        case 'star':o.act='spin';o.at=0;for(let i=0;i<14;i++)P('spark',x+rnd(-90,90),y-50+rnd(-30,30),{vy:rnd(1,3),g:.02,life:90,size:rnd(16,38)});break;
        case 'rain':o.act='pour';o.at=0;wetT=260;break;
        case 'jet':o.act='loop';o.at=0;break;case 'kite':case 'bat':case 'bee':o.act='loop';o.at=0;break;
        case 'boat':case 'bed':case 'log':o.act='rock';o.at=0;break;
        case 'ball':o.vh=15;o.vx=rnd(-5,5);break;
        case 'drum':list.forEach(q=>{if(q.w&&BEAST.has(q.w)&&Math.abs(X(q)-x)<620){q.act='dance';q.at=0;q.sleep=0}});some(6,'note',x,tp,4,{g:-.02});o.act='rock';o.at=0;break;
        case 'fan':o.act='blow';o.at=0;whoosh();for(const q of list)if(q!==o&&!q.on&&Math.abs(X(q)-x-160)<320&&/kite|hat|star|map|sock|rain|web|bee|red|book/.test(q.w||''))q.vx=(q.vx||0)+rnd(6,11);break;
        case 'egg':o.taps=(o.taps||0)+1;if(o.taps>=3)hatch(o);else some(3,'spark',x,tp+30,3);break;
        case 'box':{const n=list.find(q=>q.inBox===o);if(n)pop(n,o);else{o.taps=0;const f=pick(L.flies);f.x=x;f.y=tp;some(9,pick(['spark','heart','note','butterfly']),x,tp+20,7,{g:.08})}break}
        case 'book':some(9,pick(['heart','spark','note']),x,tp+30,6,{g:.05});break;
        case 'door':peek(x+30,y-6);break;
        case 'map':{const go=rint(0,4);g.later(()=>camTo(go*PW+PW/2),700);some(5,'spark',x,tp,4);break}
        case 'pen':o.act='rock';o.at=0;some(7,'note',x-30,y-6,3);break;
        case 'dig':some(8,'puff',x,y-30,5,{size:24});dropThing(pick(['coconut','apple','spark']),x,y-50,y+4,44);L.fall.at(-1).vy=-9;break;
        case 'tree':for(let i=0;i<3;i++)dropThing('apple',x+rnd(-70,70),tp+70,y+rnd(-4,16),34);break;
        case 'cake':some(10,'spark',x,tp+16,5);[523,523,587,523,698,659].forEach((f,i)=>tone(f,.2,'triangle',.13,i*.2+.6));break;
        case 'mug':case 'soup':case 'rice':case 'pie':some(5,'puff',x,tp+20,1.4,{g:-.04,size:26});break;
        case 'cup':case 'milk':case 'wet':some(9,'drop',x,tp+20,6,{size:15});if(w==='wet'){o.act='dance';o.at=0}break;
        case 'red':some(14,'heart',x,y-60,7);break;case 'hug':some(9,'heart',x,tp+30,4,{g:-.03});break;case 'ten':some(10,'spark',x,tp,6);break;
        case 'net':{const f=L.flies.reduce((a,b)=>Math.hypot(a.x-x,a.y-y)<Math.hypot(b.x-x,b.y-y)?a:b);f.caught=140;f.at=o;hop(o);break}
        case 'jog':case 'run':o.act='run';o.at=0;o.dir=o.flip?-1:1;break;
        case 'lion':o.act='dance';o.at=0;list.forEach(q=>{if(q!==o&&q.w&&BEAST.has(q.w)&&Math.abs(X(q)-x)<420)g.later(()=>hop(q,rnd(6,10)),300)});break;
        case 'frog':hop(o,15);o.vx=rnd(-3,3);break;case 'fish':hop(o,12);o.act='spin';o.at=0;some(6,'drop',x,y-20,5,{size:14});break;
        case 'hen':hop(o);if(Math.random()<.5){const e=mk('egg',x+44,y+4,.7);e.guest=true;add(e)}break;
        case 'cow':hop(o,6);some(3,'note',x-60,tp+30,3);break;
        case 'shoe':case 'sock':o.act='walk';o.at=0;o.dir=o.flip?-1:1;break;
        default:hop(o,BEAST.has(w)?9:7);some(3,BEAST.has(w)?'heart':'spark',x,tp+16,3,{g:.02})}}
    function hatch(o){const x=X(o),y=Y(o);o.gone=true;some(14,'spark',x,y-40,6);VOICE.duck();const d=mk('duck',x,y,.55);d.guest=true;add(d);d.vh=9;d.cheer=80}
    function pop(n,b){n.inBox=null;n.hide=0;n.x=X(b);n.gy=b.gy;n.h=height(b)*.6;n.vh=11;n.vx=rnd(2,4)*(Math.random()<.5?-1:1);n.sq.kick(.5);n.cheer=60;some(10,'spark',n.x,Y(n),6);boing()}
    const ride=(a,b,dx,dy)=>{a.on=b;a.dx=dx;a.dy=dy;a.h=a.vh=0;a.vx=0;a.act=null};
    const headTop=o=>{const E=EYES[o.w],h=height(o),w=width(o);if(!E)return[0,-h*.96];const x=E.reduce((n,e)=>n+e[0],0)/E.length,y=Math.min(...E.map(e=>e[1])),r=E[0][2];return[(x-.5)*w*(o.flip?-1:1),-h*(1-y)-r*w*1.9]};
    const swap=(a,b,A1,B1)=>a.w===A1&&b.w===B1?[a,b]:a.w===B1&&b.w===A1?[b,a]:null,oneOf=(a,b,S,T)=>S(a.w)&&T(b.w)?[a,b]:S(b.w)&&T(a.w)?[b,a]:null;
    const is=S=>w=>S instanceof Set?S.has(w):S.includes(w),kiss=(a,b)=>{const x=(X(a)+X(b))/2,y=Math.min(top(a),top(b));some(7,'heart',x,y+20,3.4,{g:-.02});hop(a);g.later(()=>hop(b),160)};
    /* ---------- two stickers put together: what happens (the first rule that fits) ---------- */
    function together(a,b){let r;const x=(X(a)+X(b))/2,y=(Y(a)+Y(b))/2;a.sq.kick(.25);b.sq.kick(.25);
      if(swap(a,b,'sun','rain')){rainbow=420;rainAt=x;nightT=0;sparkle();chime(6);return}
      if(swap(a,b,'sun','moon')){nightT=nightT?0:1;VOICE.moon();some(20,'spark',x,y-60,8,{g:0});a.act=b.act='spin';a.at=b.at=0;return}
      if(r=swap(a,b,'hen','egg')||swap(a,b,'duck','egg')){voiceOf(r[0].w);g.later(()=>{if(!r[1].gone)hatch(r[1])},500);return}
      if(r=swap(a,b,'cow','cup')||swap(a,b,'cow','mug')||swap(a,b,'cow','milk')){VOICE.cow();some(14,'drop',X(r[0])+20,Y(r[0])-30,5,{size:16});kiss(...r);return}
      if(r=swap(a,b,'fan','kite')||swap(a,b,'fan','hat')){r[1].vx=9;r[1].act='loop';r[1].at=0;whoosh();return}
      if(r=swap(a,b,'pig','rain')||swap(a,b,'duck','rain')||swap(a,b,'frog','rain')){wetT=260;VOICE.rain();r[0].act='dance';r[0].at=0;some(12,'drop',X(r[0]),Y(r[0]),7,{size:18});return}
      if(r=swap(a,b,'cat','fish')||swap(a,b,'dog','cat')||swap(a,b,'cat','rat')||swap(a,b,'fox','hen')||swap(a,b,'bear','bee')||swap(a,b,'owl','rat')){const d=X(r[1])<X(r[0])?-1:1;for(const o of r){o.act='run';o.at=o===r[0]?-16:0;o.dir=d;o.on=null}voiceOf(r[0].w);g.later(()=>voiceOf(r[1].w),300);g.later(()=>kiss(...r),2300);return}
      if(r=swap(a,b,'frog','bee')||swap(a,b,'frog','bug')||swap(a,b,'frog','ant')){r[0].tongue=r[1];r[0].tt=0;return}
      if(r=swap(a,b,'dog','ball')||swap(a,b,'cat','ball')||oneOf(a,b,is(BEAST),is(['ball']))){r[1].vh=13;r[1].vx=(X(r[1])<X(r[0])?-1:1)*rnd(5,8);boing();g.later(()=>{r[0].act='run';r[0].at=0;r[0].dir=X(r[1])<X(r[0])?-1:1},300);return}
      if(r=swap(a,b,'bee','tree')||swap(a,b,'owl','tree')||swap(a,b,'bat','moon')||swap(a,b,'star','moon')){r[0].act='loop';r[0].at=0;some(9,'heart',x,y-80,4,{g:-.02});voiceOf(r[0].w);return}
      if(r=oneOf(a,b,is(BEAST),is(['bed']))){const n=list.filter(o=>o.on===r[1]).length;r[0].flip=false;ride(r[0],r[1],(-.16+.26*(n%3))*width(r[1]),-height(r[1])*.52);r[0].sleep=1;V([330,.5,'sine',0,262],[262,.8,'sine',.5,220])();return}
      if(r=oneOf(a,b,is(BEAST),is(['box']))){const q=list.find(o=>o.inBox===r[1]);if(q)pop(q,r[1]);r[0].inBox=r[1];r[0].on=null;squish();g.later(()=>{if(r[0].inBox)pop(r[0],r[1])},6000);return}
      if(r=oneOf(a,b,is(BEAST),is(RIDE))){const n=list.filter(o=>o.on===r[1]).length;ride(r[0],r[1],(-.2+.3*(n%3))*width(r[1])*(r[1].flip?-1:1),-height(r[1])*(r[1].w==='boat'?.3:r[1].w==='shoe'?.6:.74));voiceOf(r[0].w);g.later(()=>act(r[1],true),500);return}
      if(r=oneOf(a,b,is(BEAST),is(WEAR))){for(const q of list)if(q.on===r[0]&&WEAR.has(q.w)&&q!==r[1]){q.on=null;q.x=X(r[0])+70;q.gy=r[0].gy+4;q.h=60}const[hx,hy]=headTop(r[0]);r[1].flip=false;ride(r[1],r[0],hx,hy+6);r[1].s=Math.min(r[1].s,width(r[0])*.62/baseW(r[1]));plink(1.5);voiceOf(r[0].w);r[0].cheer=80;hop(r[0]);return}
      if(r=oneOf(a,b,is(BEAST),is(FOOD))){const[e,f]=r;if(f.eat)return;f.eat=1;f.eater=e;e.cheer=90;return}
      if(r=oneOf(a,b,is(BEAST),is(BEAST))){voiceOf(a.w);g.later(()=>voiceOf(b.w),350);kiss(a,b);return}
      if(r=oneOf(a,b,is(BEAST),is(['drum','book','net','map','sun','star','rain','moon','fan','door','web','pen','red','ten','tree','can'])))return act(r[1],true);
      plink();some(8,'spark',x,y-50,5)}
    let rainAt=0;
    /* letter blocks: side by side they snap; a row that spells a word turns into it */
    function chain(b){const row=list.filter(o=>o.l&&!o.fingers.length&&!o.gone&&Math.abs(o.gy-b.gy)<40).sort((p,q)=>p.x-q.x);let i=row.indexOf(b),j=i;while(i>0&&row[i].x-row[i-1].x<108)i--;while(j<row.length-1&&row[j+1].x-row[j].x<108)j++;
      const run=row.slice(i,j+1),t=run.map(o=>o.l).join('');for(let n=Math.min(4,t.length);n>2;n--)for(let k=0;k+n<=t.length;k++){const w=t.slice(k,k+n);if(PICS[w]){const use=run.slice(k,k+n),cx=(use[0].x+use.at(-1).x)/2,cy=use[0].gy;use.forEach((o,z)=>{o.vh=9;g.later(()=>{o.gone=true;some(4,'puff',o.x,o.gy-40,3,{size:28})},420+z*70)});
        g.later(()=>{say(w+'!');cheer();learn.saw('words','reading.words',w);const first=!mine.includes(w);if(first)collectQuiet(w);const o=add(mk(w,cx,AIR.has(w)?cy-180:cy));o.sq.kick(.5);o.cheer=60;some(14,'spark',cx,cy-80,7);save()},760);return}}}
    function collectQuiet(w){mine.push(w);try{localStorage.setItem(skey(),JSON.stringify(mine))}catch(e){}drawShelf();const ri=roomOf(w);if(ri>=0&&!left(ri).length)learn.say(ROOMS[ri].full)}

    /* ---------- fingers: each can hold its own sticker; two on one pinch it; an empty spot pans the picture ---------- */
    const hitS=(x,y)=>{for(let i=order.length-1;i>=0;i--){const o=order[i];if(o.gone||o.inBox)continue;const w=width(o)/2+(viewW()<800?14:6),h=height(o);if(Math.abs(x-X(o))<w&&y<Y(o)+16&&y>Y(o)-h-10)return o}return null};
    let order=[];
    function grab(o,f,wx,wy){if(o.on){const x=X(o),y=Y(o);o.on=null;o.x=x;o.gy=isAir(o)?y:rest(x,y);o.h=isAir(o)?0:o.gy-y}o.fingers.push({f,ox:o.x-wx,oy:o.gy-o.h-wy});o.act=null;o.vx=0;o.vh=0;o.sleep=0;o.hold=0;o.sq.kick(.18);tone(o.l?520:rnd(420,560),.05,'triangle',.08)}
    function move(o,wx,wy,k){const q=o.fingers[k||0];o.vr+=(wx+q.ox-o.x)*.0012;o.x=Math.max(20,Math.min(W-20,wx+q.ox));const y=wy+q.oy;if(isAir(o))o.gy=Math.max(90,Math.min(560,y));else{o.gy=Math.max(rest(o.x,y),Math.min(y,630));o.h=Math.max(0,o.gy-y)}}
    function release(o){if(o.fingers.length)return;o.vh=0;if(o.l){const n=list.filter(q=>q.l&&q!==o&&!q.gone&&Math.abs(q.x-o.x)<124&&Math.abs(q.gy-o.gy)<70).sort((p,q)=>Math.abs(p.x-o.x)-Math.abs(q.x-o.x))[0];if(n){o.gy=n.gy;o.x=n.x+(o.x<n.x?-86:86);plink(1.2)}g.later(()=>chain(o),260);return}
      const c=[X(o),Y(o)-height(o)*.45];let best=null,bd=1e9;for(const q of list)if(q!==o&&!q.gone&&!q.l&&!q.on&&!q.inBox&&!q.eat&&q.on!==o){const d=Math.hypot(X(q)-c[0],(Y(q)-height(q)*.5-c[1])*1.1),lim=(width(q)+width(o))*.36+12;if(d<lim&&d<bd){bd=d;best=q}}
      if(best)together(o,best);else{o.sq.kick(.3);thud()}delete o.guest;save()}
    const F=fingers(cv,{down(f){const wx=f.x/s+cam,wy=f.y/s+topY;look={x:wx,y:wy,t:frame};learn.played('words','motor.drag');if(!shelf.hidden){shelf.hidden=true}
        const o=hitS(wx,wy);if(o){f.data.o=o;f.data.wx=wx;f.data.t=frame;grab(o,f,wx,wy);if(o.fingers.length===2){const[a,b]=o.fingers;o.pinch=Math.hypot(a.f.x-b.f.x,a.f.y-b.f.y)/o.s}return}
        for(const h of ghosts())if(Math.abs(wx-h.x)<h.w/2+8&&Math.abs(wy-(h.y-h.h/2))<h.h/2+8){f.data.ghost=h.k;return}
        f.data.poke=[wx,wy];if(!pan){pan=f;panV=0;camT=cam;f.data.c0=cam}},
      move(f){const wx=f.x/s+cam,wy=f.y/s+topY;look={x:wx,y:wy,t:frame};const o=f.data.o;if(o){const k=o.fingers.findIndex(q=>q.f===f);if(k<0)return;if(Math.hypot(f.x-f.sx,f.y-f.sy)>9)f.data.moved=true;
          if(o.fingers.length>1){const[a,b]=o.fingers;o.s=Math.max(.5,Math.min(2.4,Math.hypot(a.f.x-b.f.x,a.f.y-b.f.y)/(o.pinch||1)));f.data.moved=a.f.data.moved=b.f.data.moved=true;if(k===0)move(o,wx,wy,0)}else if(f.data.moved)move(o,wx,wy,k);return}
        if(Math.hypot(f.x-f.sx,f.y-f.sy)>10)f.data.moved=true;if(pan===f){cam=camT=clampCam(f.data.c0-(f.x-f.sx)/s);panV=-f.vx/s}},
      up(f){const o=f.data.o;if(o){o.fingers=o.fingers.filter(q=>q.f!==f);if(o.fingers.length){const q=o.fingers[0];q.ox=o.x-(q.f.x/s+cam);q.oy=o.gy-o.h-q.f.y/s-topY;return}if(!f.data.moved&&!o.grew){o.guest&&delete o.guest;act(o);save()}else release(o);o.grew=false;return}
        if(f.data.ghost&&!f.data.moved){want(f.data.ghost);return}
        if(pan===f){pan=null;if(f.data.moved)camT=clampCam(cam+panV*14)}
        if(!f.data.moved&&f.data.poke)poke(...f.data.poke)}});
    function poke(x,y){plink(rnd(.8,1.2));const near=(q,r)=>Math.hypot(q.x-x,q.y-y)<r;
      for(const c of L.clouds)if(Math.abs(c.x-x)<c.w*.55&&Math.abs(c.y-y)<c.w*.3){c.sq.kick(.4);squish();some(9,'drop',c.x,c.y+30,2,{size:16});return}
      const m=L.monkey,mx=m.x+Math.sin(m.a)*150,my=m.y+Math.cos(m.a)*150;if(Math.hypot(mx-x,my-y)<95){m.v+=.05*(x<mx?1:-1);V([700,.08],[900,.08,'triangle',.1],[700,.08,'triangle',.2],[1000,.12,'triangle',.3])();dropThing('coconut',mx,my,500,40);return}
      if(near(L.parrot,70)){L.parrot.t=1;L.parrot.sq.kick(.4);V([1100,.12,'sawtooth',0,700,.1],[1300,.14,'sawtooth',.16,800,.1])();return}
      if(near({x:L.crab.x,y:L.crab.y-30},70)){L.crab.sq.kick(.5);L.crab.d*=-1;L.crab.run=60;tone(900,.04,'square');tone(900,.04,'square',.1,.1);return}
      if(near({x:L.snail.x,y:L.snail.y-24},60)){L.snail.sq.kick(.5);L.snail.hid=90;squish();return}
      if(near({x:L.balloon.x,y:L.balloon.y+60},100)){L.balloon.vy=-3.4;noise(.6,300,1,.18,.01,800);return}
      for(const q of L.gulls)if(near(q,60)){q.dive=60;V([1200,.12,'triangle',0,800],[1100,.16,'triangle',.16,700])();return}
      for(const q of L.flies)if(near(q,46)){q.tx=q.x+rnd(-300,300);q.ty=rnd(180,520);some(5,'spark',q.x,q.y,3);sparkle();return}
      for(const[x0,y0,x1,y1,fn]of POKE)if(x>=x0&&x<=x1&&y>=y0&&y<=y1){fn(x,y);return}
      if(y>400){some(5,Math.random()<.5?'butterfly':'spark',x,y,3,{g:-.01,size:26});if(Math.random()<.25)peek(x,y+20)}else some(4,'spark',x,y,3)}

    /* white gaps: the next few words of each place, cut out of the page */
    const sil=new Map();
    function outline(w,px){const id=w+px;if(sil.has(id+(w===goal)))return sil.get(id+(w===goal));const z=art.size(A,w),c=document.createElement('canvas');c.width=px;c.height=Math.max(1,Math.round(px*z[1]/z[0]));const k=c.getContext('2d');if(!art.draw(k,A,w,px/2,c.height/2,px))return null;k.globalCompositeOperation='source-in';k.fillStyle='#fffdf4';k.fillRect(0,0,c.width,c.height);
      /* a white cut line round a pale hole */
      const m=6,d=document.createElement('canvas');d.width=c.width+m*2;d.height=c.height+m*2;const e=d.getContext('2d');for(let i=0;i<12;i++)e.drawImage(c,m+Math.cos(i*Math.PI/6)*4,m+Math.sin(i*Math.PI/6)*4);e.globalCompositeOperation='destination-out';e.drawImage(c,m,m);e.globalCompositeOperation='source-over';if(w===goal){k.fillStyle='#ffe27a';k.fillRect(0,0,c.width,c.height)}e.globalAlpha=w===goal?.8:.4;e.drawImage(c,m,m);sil.set(id+(w===goal),d);return d}
    let gCache=[],gKey='';
    function ghosts(){const key=mine.length+'|'+goal+'|'+list.length;if(key===gKey)return gCache;gKey=key;gCache=[];ROOMS.forEach((R,i)=>{const l=left(i).filter(w=>HOME[w]&&!list.some(o=>o.w===w&&!o.guest));if(l.includes(goal)){l.splice(l.indexOf(goal),1);l.unshift(goal)}let n=0;for(const k of l){const w=(SIZE[k]||150)*BIG*.94,z=art.size(A,k),h=w*z[1]/z[0],[x,y]=HOME[k];if(n>3)break;if(k!==goal&&(gCache.some(q=>Math.abs(q.x-x)<(q.w+w)*.46&&Math.abs(q.y-q.h/2-y+h/2)<(q.h+h)*.42)||list.some(o=>Math.abs(X(o)-x)<w*.6&&Math.abs(Y(o)-y)<h*.6)))continue;n++;gCache.push({k,x,y,w,h})}});return gCache}

    /* ---------- one frame of life ---------- */
    function step(o){o.t++;o.sq.step();o.vr*=.8;o.rot+=o.vr;o.rot*=.84;if(o.cheer>0)o.cheer--;if(o.dizzy>0)o.dizzy--;
      if(o.fingers.length){const f=o.fingers[0].f;if(o.fingers.length===1&&!f.data.moved){o.hold=(o.hold||0)+1;if(o.hold>38){o.grew=true;o.s+=.014;if(o.hold%9===0)tone(260+o.s*240,.06,'sine',.1);if(o.s>2.1){o.s=.6;boing();some(10,'puff',X(o),Y(o)-40,5)}}}
        else if(f.data.moved){const edge=f.x<34?-1:f.x>dims.w-34?1:0;if(edge){cam=camT=clampCam(cam+edge*7);move(o,f.x/s+cam,f.y/s+topY,0)}}return}
      if(o.on){if(o.on.gone||o.on.inBox){o.x=X(o);o.gy=rest(o.x,Y(o));o.h=o.gy-Y(o);o.on=null}return}
      if(o.eat){o.eat++;if(o.eat%16===0){noise(.07,1500,2,.16,.01,500);o.eater.sq.kick(.3);some(4,'spark',X(o),Y(o)-30,3,{size:14});o.bite=(o.bite||0)+1}if(o.eat>62){o.gone=true;const e=o.eater;kissOne(e);if(e.s<1.6)e.s*=1.07;const w=o.w,guest=o.guest,hx=o.x,hy=o.gy;g.later(()=>{if(g.alive&&!list.some(q=>q.w===w)){const n=mk(w,hx,hy);n.guest=guest;add(n);save()}},5000)}return}
      if(o.vx){o.x+=o.vx;o.vx*=o.h>0?.99:.93;if(Math.abs(o.vx)<.1)o.vx=0;if(o.x<40||o.x>W-40){o.vx*=-1;o.x=Math.max(40,Math.min(W-40,o.x))}if(/ball|log|egg/.test(o.w||''))o.rot+=o.vx*.03}
      if(!isAir(o)&&(o.h>0||o.vh)){o.vh-=.62;o.h+=o.vh;if(o.h<=0){o.h=0;const v=-o.vh;o.sq.kick(Math.min(.5,v*.03));if(v>4){tone(rnd(140,190),.07,'sine',.12,0,80);o.vh=v*(/ball/.test(o.w||'')?.78:.32);if(o.vh<2)o.vh=0}else o.vh=0}}
      if(o.act){o.at++;const t=o.at;switch(o.act){
        case 'drive':{const v=t<20?-t*.05:t<150?Math.min(8,(t-20)*.2):Math.max(0,8-(t-150)*.2);o.x+=v*o.dir;if(t%7===0&&t>16&&t<150)P('puff',o.x-o.dir*width(o)*.5,o.gy-16,{vx:-o.dir*1.5,vy:-.6,g:-.01,size:24,grow:.4,life:34});o.bump=Math.sin(t*.7)*2.4;if(o.x>W-120||o.x<120)o.dir*=-1,o.flip=o.dir<0;if(t>192){o.act=null;o.bump=0;if(Math.random()<.5)o.flip=!o.flip;save()}break}
        case 'run':{if(t<0)break;o.x+=o.dir*6;o.flip=o.dir>0?!/bus|car|van|jet|bee|bug|jog|run|dog|fox/.test(o.w):/bee|bug|jog|run/.test(o.w);if(isAir(o))o.gy+=Math.sin(t*.3)*3;else o.h=Math.abs(Math.sin(t*.32))*20;if(o.x<80||o.x>W-80)o.dir*=-1;if(t===68)o.dir*=-1;if(t>136){o.act=null;o.h=0}break}
        case 'walk':o.x+=o.dir*2;o.h=Math.abs(Math.sin(t*.2))*22;if(t%16===0)tone(180,.06,'sine',.14,0,90);if(t>110){o.act=null;o.h=0;o.flip=!o.flip}break;
        case 'spin':o.spin=t*(o.w==='fish'?.24:.13);if(t>=(o.w==='fish'?26:48)){o.act=null;o.spin=0}break;
        case 'rock':o.rot=Math.sin(t*.22)*.22*(1-t/80);if(t>80)o.act=null;break;
        case 'dance':o.rot=Math.sin(t*.26)*.2;if(!isAir(o))o.h=Math.abs(Math.sin(t*.26))*16;if(t>150){o.act=null;o.h=0}break;
        case 'pour':for(let i=0;i<2;i++)P('drop',o.x+rnd(-70,70),o.gy-20,{vy:6,g:.2,size:13,life:46});if(t>200)o.act=null;break;
        case 'blow':if(t%4===0)P('puff',X(o)+50,Y(o)-70+rnd(-20,20),{vx:7,g:0,size:22,life:30,alpha:.7});if(t>60)o.act=null;break;
        case 'loop':{const R=o.w==='jet'?150:90,a=t/70*Math.PI*2,d=o.flip?-1:1;if(t===1)o.c=[o.x,o.gy];o.x=o.c[0]+Math.sin(a)*R*d;o.gy=o.c[1]-(1-Math.cos(a))*R*.7;o.spin=o.w==='jet'||o.w==='bat'?-a*d:0;if(t%4===0)P(o.w==='jet'?'puff':'spark',o.x,o.gy-50,{size:20,life:34});if(t>=70){[o.x,o.gy]=o.c;o.act=null;o.spin=0}break}}return}
      /* idle life */
      if(isAir(o)){o.bob=Math.sin(o.t*.03)*7;if(/bee|bat/.test(o.w)){o.bobx=Math.sin(o.t*.021)*26;o.bob+=Math.sin(o.t*.11)*5}}
      else if(o.w&&BEAST.has(o.w)&&!o.sleep&&!still&&o.t%260===0&&Math.random()<.5){Math.random()<.3?o.flip=!o.flip:hop(o,rnd(4,7))}}
    const kissOne=e=>{some(5,'heart',X(e),top(e)+10,3,{g:-.02});hop(e);plink(1.3)};
    function drawS(o){if(o.gone)return;let x=X(o)+(o.bobx||0),y=Y(o)-(o.bob||0)-(o.bump||0),w=width(o),h=height(o);if(o.inBox){const b=o.inBox;x=X(b);y=Y(b)-height(b)*.45+Math.abs(Math.sin(o.t*.05))*-18;w*=.7;h*=.7}
      if(x<cam-w-80||x>cam+viewW()+w+80)return;
      if(!isAir(o)&&!o.on&&!o.inBox)art.draw(ctx,A,'x-shadow',x+6,o.gy+2,w*1.05*Math.max(.4,1-o.h/400),{alpha:Math.max(.25,1-o.h/260)});
      const br=still?0:Math.sin(o.t*.05)*.012,q=o.sq.x,lift=o.fingers.length?1.08:1,dir=o.flip?-1:1;ctx.save();ctx.translate(x,y);ctx.rotate(o.rot+(o.sleep?.9:0)*0);if(o.spin){ctx.translate(0,-h/2);ctx.rotate(o.spin);ctx.translate(0,h/2)}ctx.scale(dir*lift*(1+q+br),lift*(1-q-br));if(o.eat){const k=1-Math.min(.75,(o.bite||0)*.24);ctx.scale(k,k)}
      if(o.l){art.draw(ctx,A,'x-block'+o.c,0,0,w,{ay:1});ctx.scale(dir,1);ctx.fillStyle='#2a1838';ctx.font="800 48px 'Baloo 2',system-ui,sans-serif";ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.l.toUpperCase(),0,-w*.47);ctx.restore();return}
      art.draw(ctx,A,o.w,0,0,w,{ay:1});const E=EYES[o.w];if(E)eyes(E,w,h,x,y-h*.6,dir,o.sleep||o.cheer>34&&BEAST.has(o.w)?1:0,o.t%(o.blink+90)<7);ctx.restore();
      if(o.sleep&&o.t%46===0)P('zzz',x+20,y-h*.8,{vx:.5,vy:-1,g:0,size:18,grow:.3,life:80})}
    /* the drawn-in pupils are painted over and drawn again looking at the last finger; shut = a happy or sleepy curve */
    function eyes(E,w,h,x,y,dir,shut,blink){const seen=frame-look.t<260,dx=seen?look.x-x:Math.sin(frame*.011+x)*200,dy=seen?look.y-y:Math.cos(frame*.017+x)*80,d=Math.hypot(dx,dy)||1,m=Math.min(1,d/90);
      for(const[ex,ey,er,lid]of E){const cx=(ex-.5)*w,cy=(ey-1)*h,r=er*w;ctx.lineWidth=Math.max(1.6,r*.22);ctx.strokeStyle='#2a1838';ctx.lineCap='round';
        if(shut||blink){ctx.fillStyle=lid;ctx.beginPath();ctx.arc(cx,cy,r*1.08,0,7);ctx.fill();ctx.beginPath();shut?ctx.arc(cx,cy+r*.45,r*.8,Math.PI*1.12,Math.PI*1.88):ctx.arc(cx,cy-r*.3,r*.8,.35,Math.PI-.35);ctx.lineWidth=Math.max(2,r*.3);ctx.stroke();continue}
        ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx,cy,r*.92,0,7);ctx.fill();const px=cx+dx/d*m*r*.36*dir,py=cy+dy/d*m*r*.36;ctx.fillStyle='#2a1838';ctx.beginPath();ctx.arc(px,py,r*.6,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px-r*.2,py-r*.24,r*.22,0,7);ctx.fill()}}
    const prop=(n,x,y,w,o)=>{if(x>cam-w&&x<cam+viewW()+w)return art.draw(ctx,A,'x-'+n,x,y,w,o)},propEyes=(n,x,y,w,ay=1)=>{const E=EYES['x-'+n];if(!E)return;const z=art.size(A,'x-'+n),h=w*z[1]/z[0];ctx.save();ctx.translate(x,y+h*(1-ay));eyes(E,w,h,x,y-h*.6,1,0,frame%190<7);ctx.restore()};
    function back(){const L0=L;for(const c of L0.clouds){if(!still)c.x+=c.v;if(c.x>W+200)c.x=-200;c.sq.step();prop('cloud',c.x,c.y,c.w,{sx:1+c.sq.x,sy:1-c.sq.x})}
      if(rainbow>0){rainbow--;art.draw(ctx,A,'x-rainbow',rainAt,Math.min(340,300),720,{ay:1,alpha:Math.min(1,rainbow/60,(420-rainbow)/40)})}
      const b=L0.balloon;b.vy+=(130-b.y)*.0006;b.vy*=.985;b.y+=b.vy;if(!still)b.x+=.12;if(b.x>W)b.x=0;prop('balloon',b.x,b.y+Math.sin(frame*.02)*6,120,{rot:Math.sin(frame*.014)*.05});
      L0.sailV+=(.006-L0.sailV)*.012;if(!still||L0.sailV>.02)L0.sail+=L0.sailV;prop('sails',1990,258,206,{rot:L0.sail});
      const m=L0.monkey;m.v-=Math.sin(m.a)*.0016;m.v*=.996;if(!still&&Math.abs(m.a)<.1&&Math.abs(m.v)<.012)m.v=.014*Math.sign(m.v||1);m.a+=m.v;m.a=Math.max(-1,Math.min(1,m.a));const mx=m.x,my=m.y;if(mx>cam-300&&mx<cam+viewW()+300){ctx.save();ctx.translate(mx,my);ctx.rotate(-m.a);ctx.strokeStyle='#3a7a4a';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-40);ctx.lineTo(0,70);ctx.stroke();art.draw(ctx,A,'x-monkey',0,40,122,{ay:0});const z=art.size(A,'x-monkey'),h=122*z[1]/z[0];ctx.translate(0,40+h);eyes(EYES['x-monkey']||[],122,h,mx,120,1,0,frame%170<7);ctx.restore()}
      const p=L0.parrot;p.sq.step();if(p.t>0){p.t++;if(p.t>150)p.t=0}const fx=p.t?Math.sin(p.t/150*Math.PI*2)*240:0,fy=p.t?-Math.abs(Math.sin(p.t/150*Math.PI))*90+Math.sin(p.t*.5)*10:0;p.x=905+fx;p.y=226+fy;prop('parrot',p.x,p.y,72,{sx:1+p.sq.x,sy:1-p.sq.x,flip:fx<0,rot:p.t?Math.sin(p.t*.5)*.3:Math.sin(frame*.03)*.05});
      for(const q of L0.gulls){q.t++;if(q.dive>0)q.dive--;const x=q.x+Math.sin(q.t*.008)*160,y=q.y+Math.sin(q.t*.02)*14+(q.dive?Math.sin(q.dive/60*Math.PI)*150:0);prop('gull',x,y,64,{sy:1+Math.sin(q.t*.12)*.22})}
      const w=L0.whale;w.t++;if(w.t>700&&!still){w.t=0;w.x=rnd(4780,5140)}if(w.t>=0&&w.t<240){const up=Math.sin(Math.min(1,w.t/240)*Math.PI),y=430-up*62;if(w.x>cam-200&&w.x<cam+viewW()+200){ctx.save();ctx.beginPath();ctx.rect(w.x-160,180,320,250);ctx.clip();art.draw(ctx,A,'x-whale',w.x,y+62,190,{ay:1,rot:Math.sin(w.t*.05)*.05});propEyes('whale',w.x,y+62,190);ctx.restore()}if(w.t>70&&w.t<170&&w.t%3===0)P('drop',w.x-10,y-66,{vx:rnd(-2,2),vy:rnd(-7,-4),g:.24,size:14,life:44});prop('splash',w.x,436,210,{ay:1,sy:.3,alpha:.9*up})}
      if(L0.beam>0){L0.beam--;ctx.save();ctx.globalAlpha=.4*Math.min(1,L0.beam/30);ctx.fillStyle='#fff3a0';const a=Math.sin(L0.beam*.04)*.4;ctx.translate(5416,100);ctx.rotate(a+Math.PI);ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(900,-90);ctx.lineTo(900,90);ctx.lineTo(0,14);ctx.fill();ctx.restore()}
      if(L0.bell>0){L0.bell--;if(L0.bell%12===0)P('note',3866+rnd(-30,30),230,{vy:-2,vx:rnd(-2,2),size:26})}
      if(L0.spin>0||!still&&frame%5===0){if(L0.spin>0)L0.spin--;for(let i=0;i<(L0.spin?3:1);i++)P('drop',4050,548,{vx:rnd(-2.4,2.4),vy:L0.spin?rnd(-10,-6):rnd(-5,-3),g:.24,size:11,life:46})}
      if(!still&&frame%26===0)P('puff',3010,-4,{vx:.4,vy:-.5,g:0,size:26,grow:.35,life:80,alpha:.8});
      const M=L0.mouse;if(M.t>0){M.t--;const k=Math.sin(Math.min(1,(110-M.t)/22,M.t/22)*Math.PI/2);ctx.save();ctx.beginPath();ctx.rect(M.x-60,M.y-90,120,90);ctx.clip();art.draw(ctx,A,'x-mouse',M.x,M.y+70*(1-k),66,{ay:1,rot:Math.sin(M.t*.3)*.08});ctx.restore()}
      const c=L0.crab;c.sq.step();if(!still){c.x+=c.d*(c.run>0?3.4:.35);if(c.run>0)c.run--;if(c.x<4560||c.x>5200)c.d*=-1}prop('crab',c.x,c.y,92,{ay:1,sx:1+c.sq.x,sy:1-c.sq.x,rot:Math.sin(frame*.2)*(c.run>0?.12:.03)});if(!c.sq.x)propEyes('crab',c.x,c.y,92);
      const n=L0.snail;n.sq.step();if(n.hid>0)n.hid--;else if(!still)n.x+=.06;if(n.x>4260)n.x=3340;prop('snail',n.x,n.y,78,{ay:1,sx:1+n.sq.x-(n.hid>0?.2:0),sy:1-n.sq.x});
      for(let i=L0.fall.length-1;i>=0;i--){const f=L0.fall[i];f.t++;f.vy+=.5;f.y+=f.vy;f.x+=f.vx||0;if(f.y>f.to){f.y=f.to;if(f.vy>3){f.vy*=-.4;f.vx=rnd(-1.5,1.5);tone(200,.07,'sine',.16,0,100)}else{f.vy=0;f.vx=0}}prop(f.n,f.x,f.y,f.sz,{ay:1,rot:f.x*.04,alpha:Math.min(1,(260-f.t)/30)});if(f.t>260)L0.fall.splice(i,1)}}
    function draw(){frame++;ctx.setTransform(dims.d,0,0,dims.d,0,0);if(!pan&&Math.abs(camT-cam)>.3)cam+=(camT-cam)*.09;ctx.save();ctx.scale(s,s);ctx.translate(-cam,-topY);
      ctx.fillStyle='#8fd0ea';ctx.fillRect(cam,0,viewW(),H);BGS.forEach((im,i)=>{if(i*PW<cam+viewW()&&(i+1)*PW>cam&&im.naturalWidth)ctx.drawImage(im,i*PW,0,PW+1,H)});
      back();const gh=ghosts();
      for(const h of gh){if(h.x<cam-120||h.x>cam+viewW()+120)continue;const px=Math.round(h.w*1.5),c=outline(h.k,px);if(!c)continue;const me=h.k===goal,k=me?1+Math.sin(frame*.07)*.06:1;ctx.globalAlpha=me?1:.8;ctx.drawImage(c,h.x-h.w*k/2,h.y-h.h*k,h.w*k,h.h*k);ctx.globalAlpha=1;if(me&&frame%28===0)P('spark',h.x+rnd(-.5,.5)*h.w,h.y-rnd(0,1)*h.h,{vy:-.6,size:24,life:46})}
      for(const f of L.flies){f.t++;if(f.caught>0){f.caught--;f.x=X(f.at)-20;f.y=Y(f.at)-90}else{if(!f.tx||Math.hypot(f.tx-f.x,f.ty-f.y)<20||f.t%400===0){f.tx=Math.max(60,Math.min(5400,f.x+rnd(-220,220)));f.ty=rnd(260,580)}if(!still){f.x+=(f.tx-f.x)*.008+Math.sin(f.t*.2)*.8;f.y+=(f.ty-f.y)*.008+Math.cos(f.t*.17)*.9}}}
      list=list.filter(o=>!o.gone);for(const o of [...list])step(o);order=[];const kids=o=>list.filter(q=>q.on===o);const put=o=>{list.forEach(q=>q.inBox===o&&order.push(q));order.push(o);kids(o).forEach(put)};
      list.filter(o=>!o.on&&!o.inBox).sort((a,b)=>(a.fingers.length?9e3:isAir(a)?a.gy-400:a.gy)-(b.fingers.length?9e3:isAir(b)?b.gy-400:b.gy)).forEach(put);for(const o of order)drawS(o);
      for(const o of list)if(o.tongue){const q=o.tongue;o.tt++;const ax=X(o),ay=Y(o)-height(o)*.5;if(o.tt<14){ctx.strokeStyle='#ff6f8d';ctx.lineWidth=11;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ax,ay);const k=o.tt/14;ctx.lineTo(ax+(X(q)-ax)*k,ay+(Y(q)-40-ay)*k);ctx.stroke()}else if(o.tt===14){squish();q.inBox=o}else if(o.tt===70){q.inBox=null;q.x=X(o)+90;q.gy=isAir(q)?o.gy-160:o.gy;q.vh=9;q.vx=3;q.cheer=70;VOICE.frog();o.tongue=null}}
      for(const f of L.flies)prop(f.n,f.x,f.y,46,{sx:.35+Math.abs(Math.sin(f.t*(f.caught?.5:.22)))*.65,rot:Math.sin(f.t*.05)*.3});
      puffs.draw(ctx);
      if(wetT>0){wetT--;ctx.strokeStyle='rgba(210,238,252,.75)';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<46;i++){const x=cam+((i*137+frame*3)%viewW()),y=(i*83+frame*17)%H;ctx.moveTo(x,y);ctx.lineTo(x-5,y+24)}ctx.stroke()}
      night+=(nightT-night)*.04;if(night>.02){ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=night;ctx.fillStyle='#8791e2';ctx.fillRect(cam,0,viewW(),H);ctx.restore();ctx.save();ctx.globalAlpha=night;ctx.fillStyle='#fff6cf';for(let i=0;i<60;i++){const x=(i*397)%W;if(x>cam&&x<cam+viewW()){const y=(i*71)%230;art.draw(ctx,A,'x-spark',x,y,12+(i%4)*5,{alpha:.55+.45*Math.sin(frame*.05+i)})}}ctx.restore()}
      const lit=Math.max(night,Math.min(1,L.lamps/20));if(L.lamps>0)L.lamps--;if(lit>.05){for(const x of [3360,3630,3990]){ctx.globalAlpha=.3*lit;ctx.fillStyle='#ffe58a';ctx.beginPath();ctx.arc(x,322,58,0,7);ctx.fill();ctx.globalAlpha=.6*lit;ctx.beginPath();ctx.arc(x,322,24,0,7);ctx.fill()}ctx.globalAlpha=1}
      ctx.restore()}
    const fitUI=()=>{const el=stage.firstElementChild,r=el.getBoundingClientRect();el.classList.toggle('wd-nar',r.width<640);el.classList.toggle('wd-low',r.width>=640&&r.height<440)};
    function size(){fitUI();const r=cv.getBoundingClientRect();if(Math.abs(r.width-dims.w)<2&&Math.abs(r.height-dims.h)<2&&cv._ok)return;const m=mid();dims=fitCanvas(cv);cv._ok=1;const was=s;zoomFit();cam=clampCam((was===1?cam+dims.w/s/2:m)-viewW()/2);camT=clampCam(camT)}
    /* the whole height shows; on a low screen the picture is bigger and loses some sky */
    function zoomFit(){s=Math.max(.2,dims.h/H,Math.min(.62,dims.h/470));if(dims.w/s>W)s=dims.w/W;topY=Math.max(0,H-dims.h/s)}
    const ro=new ResizeObserver(size);ro.observe(cv);g.onEnd(()=>ro.disconnect());zoomFit();cam=camT=clampCam(cam);
    setUp();g.loop(draw);
    return{arrive,look:lookAt,get list(){return list},get cam(){return cam},get s(){return s},get top(){return topY},set goal(w){goal=w;gKey=''},toPage,act:w=>{const o=list.find(q=>q.w===w);o&&act(o)},
      add:(w,x,y,z)=>add(mk(w,x,y,z)),night:v=>{nightT=v},go:x=>{camTo(x);cam=camT},
      block(l,c,cx,cy){const[x,y]=toWorld(cx,cy),o=add(mk('',x,y+30));o.w=undefined;o.l=l;o.c=c;o.flip=false;o.guest=true;o.held=1;o.fingers=[{f:{data:{moved:true},x:dims.w/2,y:0},ox:0,oy:34}];return o},
      carry(o,cx,cy){const[x,y]=toWorld(cx,cy);move(o,x,y,0)},drop(o){o.fingers=[];release(o)}}
  })();
  drawShelf();round();SCENE.look(room,null,true);
  g.hint=()=>mode==='spell'?[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===word[posn]):mode==='read'?tiles.querySelector(`[data-w="${word}"]`):tiles.querySelector('.lt:not(.used)');
  g.key(e=>{const k=e.key.toLowerCase();if(!/^[a-z]$/.test(k)||mode==='read')return false;if(mode==='free'){if(!busy)typeLetter(k);return true}const t=[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===k&&k===word[posn])||[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===k);
    if(t)tap(t);else{buzz()}return true});
  GAMES.words._debug={W3,W4,FAM,get word(){return word},get posn(){return posn},get tiles(){return tiles.children.length},get mode(){return mode},get fam(){return fam},get shelf(){return mine.slice()},ROOMS,get room(){return room},get stickers(){return SCENE.list.map(o=>({w:o.w||o.l,x:o.x,y:o.gy-o.h,s:o.s,on:o.on&&o.on.w}))},scene:SCENE};
}});
