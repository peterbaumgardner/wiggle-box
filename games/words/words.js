/* ---------------- Word Builder ----------------
   Three ways into reading, each a step on the real road (decode, spell, hear the parts of a word):
     🔤 Spell (3 or 4 letters)  tap the letters in order; each one flies into its slot and is named, then the word is
                                 sounded out slot by slot and the picture dances. Two misses light the right letter.
     🎵 Rhyme                     the word family game: 🐱 cat → _at. Pick the first letter that makes a new word
                                 (hat, bat, rat) and see its picture. Teaches that words are made of parts you can swap.
     👀 Read                      read a word and tap the picture that matches (decoding, no hints in the letters).
   Every word a child makes goes on their shelf (📚), kept on this device, so the collection grows over days, and fills a
   picture room: 🐮 farm, 🍎 kitchen, 🧸 house, 🌳 park. Each room shows the shadows of its words; a spelled word flies in and
   lights up, a tapped shadow becomes the next word, so a child who can't read yet still sees what is left to make. */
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
  const TC=['#FFC83D','#24C786','#18BFD6','#FF8A2B','#9A5BFF','#FF7FC8','#7BE07B'];
  stage.innerHTML=`<div class="words wd-stage"><div class="chips"><button class="chip on" data-l="3">3 letters</button><button class="chip" data-l="4">4 letters</button>
      <button class="chip" data-mode="rhyme" aria-label="Rhyme">🎵</button><button class="chip" data-mode="read" aria-label="Read">👀</button></div>
    <div class="wd-top"><button class="pic" id="pic" aria-label="Hear the word"></button><div class="wd-fam" hidden></div></div>
    <div class="slots" id="slots"></div><div class="tiles" id="tiles"></div>
    <div class="wd-shelf" aria-label="My words"><span class="wd-book">📚 <b>0</b></span>
      <div class="wd-tabs">${ROOMS.map((r,i)=>`<button class="wd-tab" data-room="${i}" aria-label="${r.id}">${r.e}</button>`).join('')}</div><div class="wd-scene"></div></div></div>`;
  const picEl=stage.querySelector('#pic'),slots=stage.querySelector('#slots'),tiles=stage.querySelector('#tiles'),famEl=stage.querySelector('.wd-fam'),shelf=stage.querySelector('.wd-shelf');
  let list=W3,word='',posn=0,miss=0,slips=0,busy=false,prev='',rid=0,chosen=false,mode='spell',fam=null,famDone=new Set();

  /* ---------- the shelf: every word made, per player, kept in this browser ---------- */
  const skey=()=>{const a=players.active;return'wb-words-'+(a.length?a.map(k=>k.id).sort().join('+'):'guest')};
  let mine=[];try{mine=JSON.parse(localStorage.getItem(skey())||'[]').filter(w=>PICS[w])}catch(e){}
  const sceneEl=shelf.querySelector('.wd-scene'),roomOf=w=>ROOMS.findIndex(r=>r.words.includes(w)),left=r=>ROOMS[r].words.filter(w=>!mine.includes(w));
  let room=Math.max(0,ROOMS.findIndex((r,i)=>left(i).length));   /* start in the first room that still has shadows */
  function drawShelf(){shelf.querySelector('b').textContent=mine.length;const R=ROOMS[room],n=R.words.length,cols=Math.ceil(n/2);sceneEl.dataset.room=R.id;
    sceneEl.innerHTML=R.words.map((w,i)=>{const row=i%2,col=(i/2)|0,x=Math.min(95,Math.max(5,(col+.5+(row?.22:-.12))/cols*100));
      return`<span class="wd-thing${mine.includes(w)?' got':''}" data-w="${w}" style="left:${x}%;top:${row?70:33}%">${PICS[w]}</span>`}).join('');
    shelf.querySelectorAll('.wd-tab').forEach((t,i)=>{t.classList.toggle('on',i===room);t.classList.toggle('full',!left(i).length)})}
  /* a new word: its picture flies from where it was made into its spot in its room, then the room says hello */
  function collect(w,from,quiet){if(mine.includes(w)){drawShelf();return false}mine.push(w);try{localStorage.setItem(skey(),JSON.stringify(mine))}catch(e){}
    const ri=roomOf(w);if(ri>=0&&mode==='spell'&&ri!==room){room=ri}drawShelf();
    const spot=ri===room?sceneEl.querySelector(`[data-w="${w}"]`):shelf.querySelector(`.wd-tab[data-room="${ri}"]`);
    if(spot){if(ri===room)spot.classList.add('wd-arrive');const land=()=>{spot.classList.remove('wd-arrive');spot.classList.add('wd-new');const c=center(spot);burst(c.x,c.y,16,['#FFC83D','#fff','#24C786'],5,'star');chime(4)};
      if(from&&document.body.animate){const a=from.getBoundingClientRect(),b=spot.getBoundingClientRect(),f=document.createElement('div');f.className='wd-flypic';f.textContent=PICS[w];
        f.style.cssText=`left:${a.left+a.width/2}px;top:${a.top+a.height/2}px`;document.body.appendChild(f);
        f.animate([{transform:'translate(-50%,-50%) scale(1.6)'},{transform:`translate(calc(-50% + ${(b.left+b.width/2-a.left-a.width/2)/2}px),calc(-50% + ${(b.top-a.top)/2-80}px)) scale(1.3) rotate(12deg)`},
          {transform:`translate(calc(-50% + ${b.left+b.width/2-a.left-a.width/2}px),calc(-50% + ${b.top+b.height/2-a.top-a.height/2}px)) scale(.8)`}],{duration:700,easing:'ease-in-out'}).onfinish=()=>{f.remove();land()};g.later(()=>f.remove(),1200)}
      else land()}
    if(ri>=0){const R=ROOMS[ri];if(!left(ri).length){learn.say(R.full);g.later(()=>{const c=center(sceneEl);win(stage,c.x,c.y,R.e,true);addStar();party()},900);
        rewards.discover('words.room.'+R.id,R.e,'Spelled every word in the '+(R.id==='food'?'kitchen':R.id==='home'?'house':R.id)+' room')}
      else if(!quiet)learn.say(R.in)}
    const full=ri>=0&&!left(ri).length;
    if(mine.length%10===0){const r=shelf.getBoundingClientRect();g.later(()=>{floaty(stage,r.left+50,r.top-30,`📚 ${mine.length}!`);addStar()},1100)}return full}
  drawShelf();
  shelf.querySelectorAll('.wd-tab').forEach(t=>t.addEventListener('click',()=>{room=+t.dataset.room;drawShelf();tone(620,.08,'triangle');
    sceneEl.classList.remove('wd-peek');void sceneEl.offsetWidth;sceneEl.classList.add('wd-peek');if(mode==='spell'&&!busy)round()}));
  /* a made thing says its word; a shadow becomes the next word to spell */
  sceneEl.addEventListener('pointerdown',e=>{const t=e.target.closest('.wd-thing');if(!t)return;e.preventDefault();const w=t.dataset.w;t.classList.remove('wd-new');void t.offsetWidth;t.classList.add('wd-new');
    if(t.classList.contains('got')){learn.say(w+'.',{now:true});tone(700,.1,'triangle');return}
    if(busy)return;tone(520,.1,'triangle');mode='spell';round(w)});

  stage.querySelectorAll('.chip[data-l]').forEach(c=>c.addEventListener('click',()=>{chosen=true;mode='spell';list=c.dataset.l==='3'?W3:W4;syncChips();round()}));
  stage.querySelectorAll('.chip[data-mode]').forEach(c=>c.addEventListener('click',()=>{mode=c.dataset.mode;syncChips();round()}));
  picEl.addEventListener('click',()=>{if(busy)return;tone(700,.1,'triangle');picEl.classList.remove('wig');void picEl.offsetWidth;picEl.classList.add('wig');
    if(mode==='spell'){say(word+'.');tiles.querySelectorAll('.glow').forEach(x=>x.classList.remove('glow'));const h=[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===word[posn]);h&&h.classList.add('glow')}
    else if(mode==='rhyme')say(fam.base[0]+'.')});
  /* adaptive (js/learn.js): after three words in a row with no wrong letter the game moves on to 4-letter words and adds
     decoy letters; misses bring it back. A child who picks a length with the chips keeps that length. */
  const syncChips=()=>stage.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.dataset.mode?x.dataset.mode===mode:mode==='spell'&&x.dataset.l===(list===W3?'3':'4')));
  function newTiles(letters){tiles.innerHTML='';letters.forEach((l,i)=>{const t=document.createElement('button');t.className='lt';t.textContent=l;t.dataset.l=l;t.style.setProperty('--c',TC[i%TC.length]);t.style.setProperty('--d',i*45+'ms');
      t.addEventListener('pointerdown',e=>{e.preventDefault();tap(t)});tiles.appendChild(t)})}
  function round(want){busy=false;posn=0;miss=0;slips=0;rid++;famEl.hidden=true;picEl.hidden=false;stage.querySelector('.wd-stage').dataset.mode=mode;
    if(mode==='rhyme')return rhymeRound();if(mode==='read')return readRound();
    const lv=learn.level('reading.spelling',3);if(!chosen){list=lv>=1?W4:W3}
    /* the word comes from the room being filled: a shadow of this length first, else any word of this length */
    let w=want&&[...W3,...W4].find(x=>x[0]===want);
    if(w)list=w[0].length===3?W3:W4;
    else{if(!left(room).length){const nx=ROOMS.findIndex((r,i)=>left(i).length);if(nx>=0){room=nx;drawShelf()}}   /* a full room: on to the next one with shadows */
      const R=ROOMS[room];let pool=list.filter(x=>R.words.includes(x[0]));const fresh=pool.filter(x=>!mine.includes(x[0]));pool=fresh.length?fresh:pool.length?pool:list;
      do{w=pick(pool)}while(w[0]===prev&&pool.length>1)}
    syncChips();prev=w[0];word=w[0];picEl.textContent=w[1];
    slots.innerHTML=[...word].map(()=>'<div class="slot"></div>').join('');
    const extra=shuffle([...'abcdefghijklmnoprstuwy'].filter(l=>!word.includes(l))).slice(0,3+Math.max(0,lv-1));
    newTiles(shuffle([...word,...extra]));
    say(`Can you spell ${word}?`);learn.saw('words','reading.words',word);
  }
  /* a letter tile flies into its slot */
  function fly(t,s){if(!document.body.animate)return;const a=t.getBoundingClientRect(),b=s.getBoundingClientRect();const c=t.cloneNode(true);c.classList.remove('used','glow');c.classList.add('wd-fly');c.style.cssText+=`;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;document.body.appendChild(c);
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
      learn.say(snd&&SOUND[ch]?SOUND[ch]:ch.toUpperCase()+'.',{now:true});tone(523+i*130,.15,'sine',.1);g.later(()=>s.classList.remove('read'),380);i++;after(420,800,step)};
    after(0,800,step)}
  function tap(t){
    if(busy||t.classList.contains('used'))return;
    if(mode==='rhyme')return rhymeTap(t);
    if(t.dataset.l===word[posn]){t.classList.add('used');tiles.querySelectorAll('.glow').forEach(x=>x.classList.remove('glow'));
      const s=slots.children[posn];s.textContent=t.dataset.l;s.classList.add('fill');fly(t,s);tone(440+posn*110,.18,'triangle',.2);learn.say(decodable(word)&&SOUND[t.dataset.l]?SOUND[t.dataset.l]:t.dataset.l.toUpperCase()+'.',{now:true});posn++;miss=0;
      if(posn===word.length){busy=true;const my=rid;learn.tried('words','reading.spelling',slips===0,word);
        g.later(()=>{if(my!==rid)return;addStar();sayOut(word,()=>{if(my!==rid)return;say(word+'!');cheer();party();picEl.classList.add('wd-dance');
          /* the talk question (at most one every 90 s) is said after the word, not over the sounds; the room stays quiet then */
          const talked=learn.talk('words',`What else starts with the same sound as <b>${word}</b>?`,{at:'top'}),full=collect(word,picEl,talked);
          g.later(()=>{if(my===rid){picEl.classList.remove('wd-dance');round()}},full?3400:talked?2600:1300)})},450)}}
    else{buzz();shakeEl(t);miss++;slips++;if(miss>=2){const h=[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===word[posn]);h&&h.classList.add('glow');say(`Look for the letter ${word[posn].toUpperCase()}`)}}
  }

  /* ---------- 🎵 Rhyme: swap the first letter, keep the ending ---------- */
  function rhymeRound(){const avail=FAM.filter(f=>f[1].some(w=>!famDone.has(w[0])));const f=pick(avail.length?avail:FAM);if(f[1].every(w=>famDone.has(w[0])))f[1].forEach(w=>famDone.delete(w[0]));
    const base=pick(f[1]);fam={end:f[0],words:f[1],base,found:new Set([base[0]])};word=base[0];
    picEl.textContent=base[1];famEl.hidden=false;
    slots.innerHTML=`<div class="slot fill wd-onset">${base[0][0]}</div>`+[...f[0]].map(l=>`<div class="slot fill wd-rime">${l}</div>`).join('');
    famEl.innerHTML=f[1].map(w=>`<span class="wd-famw${w[0]===base[0]?' on':''}" data-w="${w[0]}">${w[0]===base[0]?w[1]:'❔'}</span>`).join('');
    const onsets=f[1].map(w=>w[0][0]),decoys=shuffle([...'bcdfghjklmnprstvw'].filter(l=>!onsets.includes(l)&&!(REAL[f[0]]||'').includes(l)&&!FAM.find(x=>x[0]===f[0])[1].some(w=>w[0][0]===l))).slice(0,3);
    newTiles(shuffle([...onsets.filter(l=>l!==base[0][0]),...decoys]));
    say(`${base[0]}. What else ends in ${f[0]}?`);learn.saw('words','reading.sounds',f[0])}
  function rhymeTap(t){const l=t.dataset.l,w=fam.words.find(x=>x[0][0]===l);const onset=slots.querySelector('.wd-onset');
    onset.textContent=l;onset.classList.remove('land');void onset.offsetWidth;onset.classList.add('land');
    if(w&&!fam.found.has(w[0])){fam.found.add(w[0]);famDone.add(w[0]);t.classList.add('used');picEl.textContent=w[1];picEl.classList.remove('wd-dance');void picEl.offsetWidth;picEl.classList.add('wd-dance');
      famEl.querySelector(`[data-w="${w[0]}"]`).innerHTML=w[1];famEl.querySelector(`[data-w="${w[0]}"]`).classList.add('on');
      chime(fam.found.size);say(`${w[0]}! ${fam.base[0]}, ${w[0]}.`);learn.tried('words','reading.sounds',true,w[0]);collect(w[0]);
      const c=center(picEl);burst(c.x,c.y,24);
      if(fam.found.size===fam.words.length){busy=true;const my=rid;g.later(()=>{if(my!==rid)return;win(stage,c.x,c.y,`-${fam.end}`,true);say('They all rhyme!');rewards.discover('words.rhyme','🎵','Words that end the same way rhyme: cat, hat, bat.')},700);g.later(()=>{if(my===rid)round()},3600)}}
    else{/* not a word we know: hear the made-up word, no buzz, it's fine to play with sounds */
      boing();shakeEl(onset);learn.tried('words','reading.sounds',false,l+fam.end);floaty(stage,center(onset).x,center(onset).y-50,`${l}${fam.end}? 🤔`)}}

  /* ---------- 👀 Read: a word, three pictures ---------- */
  function readRound(){const lv=learn.level('reading.words',2),pool=lv>=1?[...W3,...W4]:W3;let w;do{w=pick(pool)}while(w[0]===prev);prev=w[0];word=w[0];
    picEl.hidden=true;slots.innerHTML=[...word].map(l=>`<div class="slot fill">${l}</div>`).join('');
    /* decoys that look alike first (same first or last letter), so the child reads the whole word */
    const alike=pool.filter(x=>x[0]!==word&&(x[0][0]===word[0]||x[0].slice(-1)===word.slice(-1)));const others=shuffle(pool.filter(x=>x[0]!==word&&!alike.includes(x)));
    const opts=shuffle([w,...shuffle(alike).slice(0,lv>=2?2:1),...others].slice(0,lv>=2?4:3));
    tiles.innerHTML='';opts.forEach(o=>{const b=document.createElement('button');b.className='lt wd-pic';b.textContent=o[1];b.dataset.w=o[0];b.setAttribute('aria-label',o[0]);
      b.addEventListener('pointerdown',e=>{e.preventDefault();if(busy)return;
        if(o[0]===word){busy=true;learn.tried('words','reading.words',slips===0,word);b.classList.add('wd-right');const c=center(b);burst(c.x,c.y,30);const my=rid;sayOut(word,()=>{if(my!==rid)return;say(word+'!');cheer();collect(word,b);if(slips===0)addStar();g.later(()=>{if(my===rid)round()},1300)})}
        else{slips++;buzz();shakeEl(b);b.classList.add('wd-no');say(o[0]+'.')}});tiles.appendChild(b)})}

  round();
  g.hint=()=>mode==='spell'?[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===word[posn]):mode==='read'?tiles.querySelector(`[data-w="${word}"]`):tiles.querySelector('.lt:not(.used)');
  g.key(e=>{const k=e.key.toLowerCase();if(!/^[a-z]$/.test(k)||mode==='read')return false;const t=[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===k&&k===word[posn])||[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===k);
    if(t)tap(t);else{buzz()}return true});
  GAMES.words._debug={W3,W4,FAM,get word(){return word},get posn(){return posn},get tiles(){return tiles.children.length},get mode(){return mode},get fam(){return fam},get shelf(){return mine.slice()},ROOMS,get room(){return room}};
}});
