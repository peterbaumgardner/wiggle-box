/* ---------------- Word Builder ----------------
   Three ways into reading, each a step on the real road (decode, spell, hear the parts of a word):
     🔤 Spell (3 or 4 letters)  tap the letters in order; each one flies into its slot and is named, then the word is
                                 sounded out slot by slot and the picture dances. Two misses light the right letter.
     🎵 Rhyme                     the word family game: 🐱 cat → _at. Pick the first letter that makes a new word
                                 (hat, bat, rat) and see its picture. Teaches that words are made of parts you can swap.
     👀 Read                      read a word and tap the picture that matches (decoding, no hints in the letters).
   Every word a child makes goes on their shelf (📚), kept on this device, so the collection grows over days. */
defineGame('words',{
init(stage,g){
  const W3=[['cat','🐱'],['dog','🐶'],['sun','☀️'],['bus','🚌'],['pig','🐷'],['hat','🎩'],['cup','🥤'],['bee','🐝'],['fox','🦊'],['egg','🥚'],['cow','🐮'],['owl','🦉'],['bed','🛏️'],['ant','🐜'],['bat','🦇'],['hen','🐔'],['car','🚗'],['map','🗺️'],['pie','🥧'],['web','🕸️']];
  const W4=[['fish','🐟'],['frog','🐸'],['duck','🦆'],['cake','🎂'],['star','⭐'],['ball','⚽'],['tree','🌳'],['boat','⛵'],['moon','🌙'],['bear','🐻'],['lion','🦁'],['milk','🥛'],['corn','🌽'],['kite','🪁'],['shoe','👟'],['rain','🌧️']];
  /* word families: words that share an ending, each with a picture */
  const FAM=[['at',[['cat','🐱'],['hat','🎩'],['bat','🦇'],['rat','🐀']]],['og',[['dog','🐶'],['log','🪵'],['hog','🐗'],['jog','🏃']]],['un',[['sun','☀️'],['bun','🥯'],['run','🏃‍♀️']]],
    ['ig',[['pig','🐷'],['dig','⛏️']]],['en',[['hen','🐔'],['pen','🖊️'],['ten','🔟']]],['ug',[['bug','🐛'],['mug','☕'],['hug','🤗']]],['ox',[['fox','🦊'],['box','📦']]],
    ['et',[['jet','✈️'],['net','🥅'],['wet','💦']]],['an',[['van','🚐'],['fan','🪭'],['pan','🍳'],['can','🥫']]],['ed',[['bed','🛏️'],['red','🟥']]]];
  /* other real words in each family (no picture): their first letters are never used as decoys, so a made-up word is never a real one */
  const REAL={at:'fmpsv',og:'bcfn',un:'dfgnp',ig:'bfgjrw',en:'bdkmy',ug:'djlprt',ox:'lps',et:'bglmpsvy',an:'bmrt',ed:'flwz'};
  const PICS=Object.fromEntries([...W3,...W4,...FAM.flatMap(f=>f[1])]);
  const TC=['#FFC83D','#24C786','#18BFD6','#FF8A2B','#9A5BFF','#FF7FC8','#7BE07B'];
  stage.innerHTML=`<div class="words wd-stage"><div class="chips"><button class="chip on" data-l="3">3 letters</button><button class="chip" data-l="4">4 letters</button>
      <button class="chip" data-mode="rhyme" aria-label="Rhyme">🎵</button><button class="chip" data-mode="read" aria-label="Read">👀</button></div>
    <div class="wd-top"><button class="pic" id="pic" aria-label="Hear the word"></button><div class="wd-fam" hidden></div></div>
    <div class="slots" id="slots"></div><div class="tiles" id="tiles"></div>
    <div class="wd-shelf" aria-label="My words"><span class="wd-book">📚 <b>0</b></span><span class="wd-row"></span></div></div>`;
  const picEl=stage.querySelector('#pic'),slots=stage.querySelector('#slots'),tiles=stage.querySelector('#tiles'),famEl=stage.querySelector('.wd-fam'),shelf=stage.querySelector('.wd-shelf');
  let list=W3,word='',posn=0,miss=0,slips=0,busy=false,prev='',rid=0,chosen=false,mode='spell',fam=null,famDone=new Set();

  /* ---------- the shelf: every word made, per player, kept in this browser ---------- */
  const skey=()=>{const a=players.active;return'wb-words-'+(a.length?a.map(k=>k.id).sort().join('+'):'guest')};
  let mine=[];try{mine=JSON.parse(localStorage.getItem(skey())||'[]').filter(w=>PICS[w])}catch(e){}
  function drawShelf(newW){shelf.querySelector('b').textContent=mine.length;shelf.querySelector('.wd-row').innerHTML=mine.slice(-14).map(w=>`<i class="${w===newW?'wd-new':''}" title="${w}">${PICS[w]}</i>`).join('')}
  function collect(w){if(mine.includes(w)){drawShelf();return}mine.push(w);try{localStorage.setItem(skey(),JSON.stringify(mine))}catch(e){}drawShelf(w);
    const r=shelf.getBoundingClientRect();burst(r.left+40,r.top+r.height/2,14,['#FFC83D','#fff'],5,'star');if(mine.length%10===0){g.later(()=>{floaty(stage,r.left+r.width/2,r.top-30,`📚 ${mine.length}!`);addStar()},900)}}
  drawShelf();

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
  function round(){busy=false;posn=0;miss=0;slips=0;rid++;famEl.hidden=true;picEl.hidden=false;stage.querySelector('.wd-stage').dataset.mode=mode;
    if(mode==='rhyme')return rhymeRound();if(mode==='read')return readRound();
    const lv=learn.level('reading.spelling',3);if(!chosen){list=lv>=1?W4:W3;syncChips()}
    let w;do{w=pick(list)}while(w[0]===prev);prev=w[0];word=w[0];picEl.textContent=w[1];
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
  function sayOut(w,then){/* sound out: each slot lights as its sound (or, for a tricky word, its letter name) is said, then the whole word */
    const snd=decodable(w);
    [...slots.children].forEach((s,i)=>g.later(()=>{s.classList.add('read');if(snd&&SOUND[w[i]])say(SOUND[w[i]]);tone(523+i*130,.15,'sine',.1);g.later(()=>s.classList.remove('read'),380)},i*420));
    g.later(then,w.length*420+120)}
  function tap(t){
    if(busy||t.classList.contains('used'))return;
    if(mode==='rhyme')return rhymeTap(t);
    if(t.dataset.l===word[posn]){t.classList.add('used');tiles.querySelectorAll('.glow').forEach(x=>x.classList.remove('glow'));
      const s=slots.children[posn];s.textContent=t.dataset.l;s.classList.add('fill');fly(t,s);tone(440+posn*110,.18,'triangle',.2);say(decodable(word)&&SOUND[t.dataset.l]?SOUND[t.dataset.l]:t.dataset.l.toUpperCase());posn++;miss=0;
      if(posn===word.length){busy=true;const my=rid;learn.tried('words','reading.spelling',slips===0,word);
        g.later(()=>{if(my===rid)learn.talk('words',`What else starts with the same sound as <b>${word}</b>?`,{at:'top'})},1200);
        g.later(()=>{if(my!==rid)return;addStar();if(!decodable(word))say(`${[...word].map(x=>x.toUpperCase()).join(', ')}.`);sayOut(word,()=>{if(my!==rid)return;say(word+'!');cheer();party();picEl.classList.add('wd-dance');collect(word)})},450);
        g.later(()=>{if(my===rid){picEl.classList.remove('wd-dance');round()}},3800)}}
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
        if(o[0]===word){busy=true;learn.tried('words','reading.words',slips===0,word);b.classList.add('wd-right');const c=center(b);burst(c.x,c.y,30);sayOut(word,()=>{say(word+'!');cheer();collect(word);if(slips===0)addStar()});const my=rid;g.later(()=>{if(my===rid)round()},2600)}
        else{slips++;buzz();shakeEl(b);b.classList.add('wd-no');say(o[0]+'.')}});tiles.appendChild(b)})}

  round();
  g.hint=()=>mode==='spell'?[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===word[posn]):mode==='read'?tiles.querySelector(`[data-w="${word}"]`):tiles.querySelector('.lt:not(.used)');
  g.key(e=>{const k=e.key.toLowerCase();if(!/^[a-z]$/.test(k)||mode==='read')return false;const t=[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===k&&k===word[posn])||[...tiles.children].find(x=>!x.classList.contains('used')&&x.dataset.l===k);
    if(t)tap(t);else{buzz()}return true});
  GAMES.words._debug={W3,W4,FAM,get word(){return word},get posn(){return posn},get tiles(){return tiles.children.length},get mode(){return mode},get fam(){return fam},get shelf(){return mine.slice()}};
}});
