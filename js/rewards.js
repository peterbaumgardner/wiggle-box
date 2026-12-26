/* Rewards for players (js/players.js): a pet that hatches, cheers and grows, loot that matches what was practised,
   a sticker book of discoveries, and hats and colours for the pet.

   Nothing here needs a game to change. Games already report what a child saw and tried (learn.saw / learn.tried, with
   skill ids) and call addStar() or win() for a success; both arrive here. A game can also hand out its own sticker:
     rewards.discover('splash.orange', '🟠', 'Red and yellow make orange.')

   Rules (docs/LEARNING_FRAMEWORK.md section 4, and what the family asked for): rewards are surprises and growth, never
   punishment. Nothing is taken away, there are no streaks, no loot boxes and no timers that call a child back. Every
   reward is a picture first, so a child who can't read yet still gets it. With no players (guest) nothing here runs. */
const rewards=(()=>{
  /* ---------- the pet ---------- */
  const STAGES=[30,120,350,1200,3000];           /* xp to grow: baby, child, big, grand, winged, shining (keeps growing for months) */
  const stageOf=r=>!r.pet.born?0:1+STAGES.filter(x=>r.xp>=x).length;
  const HATS=[['bow','🎀',2],['cap','🧢',4],['flower','🌸',6],['party','🥳',8],['tophat','🎩',10],['crown','👑',14],['star','🌟',18],['grad','🎓',24]];
  const COLOURS=[['#FF8A2B',0],['#3E67F0',0],['#24C786',10],['#9A5BFF',25],['#FF4F7B',50],['#18BFD6',80],['#FFC83D',120],['#8B5A2B',200]];
  /* the player's level: every bit of play adds up, forever. Level n needs 15·n·(n+1) xp in all (30, 90, 180, 300...). */
  const xpFor=n=>15*n*(n+1),levelOf=r=>{let n=0;while(r.xp>=xpFor(n+1))n++;return n+1},levelPart=r=>{const n=levelOf(r)-1,a=xpFor(n),b=xpFor(n+1);return(r.xp-a)/(b-a)};
  const stickerCount=r=>Object.keys(r.stickers).length;
  const hatsFor=r=>HATS.filter(h=>stickerCount(r)>=h[2]);
  const coloursFor=r=>COLOURS.filter(c=>r.stars>=c[1]);
  function petSVG(kid,r,{sleep=false}={}){
    const p=r.pet,st=stageOf(r),c=p.color||kid.color;
    if(!st)return`<svg viewBox="0 0 100 100" class="pet-svg pet-egg" aria-hidden="true"><ellipse cx="50" cy="56" rx="30" ry="38" fill="#FFF8E8" stroke="#1D1842" stroke-width="4"/>
      <circle cx="38" cy="44" r="7" fill="${c}"/><circle cx="60" cy="62" r="9" fill="${c}"/><circle cx="44" cy="76" r="5" fill="${c}"/><circle cx="64" cy="38" r="4" fill="${c}"/></svg>`;
    const k=p.kind,ears=st<2?'':[
      `<circle cx="28" cy="40" r="10" fill="${c}" stroke="#1D1842" stroke-width="4"/><circle cx="72" cy="40" r="10" fill="${c}" stroke="#1D1842" stroke-width="4"/>`,
      `<ellipse cx="36" cy="20" rx="8" ry="20" fill="${c}" stroke="#1D1842" stroke-width="4"/><ellipse cx="64" cy="20" rx="8" ry="20" fill="${c}" stroke="#1D1842" stroke-width="4"/>`,
      `<path d="M24 46 L30 18 L46 36 Z M76 46 L70 18 L54 36 Z" fill="${c}" stroke="#1D1842" stroke-width="4" stroke-linejoin="round"/>`,
      `<path d="M34 36 L40 18 L48 34 L56 16 L64 34 Z" fill="#24C786" stroke="#1D1842" stroke-width="4" stroke-linejoin="round"/>`][k];
    const eyes=sleep?`<path d="M34 58 q6 5 12 0 M54 58 q6 5 12 0" stroke="#1D1842" stroke-width="4" fill="none" stroke-linecap="round"/>`
      :`<circle cx="40" cy="57" r="8" fill="#fff"/><circle cx="60" cy="57" r="8" fill="#fff"/><circle cx="41" cy="58" r="4.5" fill="#1D1842"/><circle cx="61" cy="58" r="4.5" fill="#1D1842"/><circle cx="43" cy="56" r="1.6" fill="#fff"/><circle cx="63" cy="56" r="1.6" fill="#fff"/>`;
    const hat=HATS.find(h=>h[0]===p.hat);
    return`<svg viewBox="0 0 100 100" class="pet-svg" aria-hidden="true">${st>=6?`<circle cx="50" cy="60" r="46" fill="none" stroke="#FFC83D" stroke-width="3" stroke-dasharray="4 6" opacity=".8"/>`:''}${st>=5?`<path d="M22 62 q-20 -18 -6 -34 q8 14 18 22 Z M78 62 q20 -18 6 -34 q-8 14 -18 22 Z" fill="#FFF8E8" stroke="#1D1842" stroke-width="3" stroke-linejoin="round"/>`:''}${st>=4?'<text x="86" y="30" font-size="16">✨</text>':''}${ears}
      ${st>=3?`<path d="M80 74 q16 -4 12 -18" stroke="#1D1842" stroke-width="4" fill="${c}"/>`:''}
      <ellipse cx="50" cy="64" rx="${26+st*2}" ry="${26+st}" fill="${c}" stroke="#1D1842" stroke-width="4"/>
      <ellipse cx="50" cy="74" rx="${13+st}" ry="9" fill="#fff" opacity=".45"/>${eyes}
      ${st>=3?'<circle cx="31" cy="68" r="5" fill="#FF4F7B" opacity=".5"/><circle cx="69" cy="68" r="5" fill="#FF4F7B" opacity=".5"/>':''}
      <path d="${sleep?'M45 72 q5 2 10 0':'M43 70 q7 7 14 0'}" stroke="#1D1842" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="38" cy="92" rx="8" ry="5" fill="${c}" stroke="#1D1842" stroke-width="3"/><ellipse cx="62" cy="92" rx="8" ry="5" fill="${c}" stroke="#1D1842" stroke-width="3"/>
      ${hat?`<text x="50" y="${34-st*2}" font-size="26" text-anchor="middle">${hat[1]}</text>`:''}${sleep?'<text x="74" y="28" font-size="16" font-weight="900" fill="#1D1842">z</text>':''}</svg>`}

  /* ---------- loot: what a game drops is what it teaches. `use` says what the garden island will do with it. ---------- */
  const ITEMS={water:['💧','Water','grow'],seed:['🌱','Seed','plant'],flower:['🌼','Flower','plant'],apple:['🍎','Apple','feed'],carrot:['🥕','Carrot','feed'],
    plank:['🪵','Plank','build'],brick:['🧱','Brick','build'],rock:['🪨','Rock','build'],gear:['⚙️','Gear','build'],puzzle:['🧩','Puzzle piece','build'],
    number:['🔢','Number block','build'],letter:['🔤','Letter block','build'],paint:['🎨','Paint','decorate'],shell:['🐚','Shell','decorate'],
    spark:['✨','Spark','decorate'],note:['🎵','Music note','decorate'],crystal:['💎','Crystal','decorate'],stardust:['🌟','Star dust','decorate'],
    battery:['🔋','Battery','power'],magnet:['🧲','Magnet','power'],atom:['⚛️','Atom','power'],potion:['🧪','Potion','grow']};
  const GAME_LOOT={splash:['water','paint'],physics:['gear','magnet'],sand:['rock','spark'],space:['stardust','crystal'],cannon:['rock','gear'],
    circuit:['battery','spark'],laser:['crystal','spark'],atoms:['atom','crystal'],bridge:['plank','brick'],waves:['shell','water'],graph:['stardust','number'],
    balance:['number','rock'],geo:['brick','number'],potion:['potion','water'],forge:['number','gear'],primes:['flower','seed'],art:['flower','paint'],
    chance:['seed','number'],robo:['gear','battery'],puzzles:['puzzle','number'],bubbles:['water','letter'],fireworks:['spark','stardust'],
    paint:['paint','flower'],feed:['apple','carrot'],shapes:['brick','puzzle'],music:['note','shell'],trace:['letter','seed'],words:['letter','note']};
  const AREA_LOOT={math:'number',reading:'letter',motor:'seed',create:'paint',think:'gear',talk:'note'};

  /* ---------- stickers: one for each game's big idea and one for each skill, plus any a game hands out ---------- */
  const STICKERS={
    'g.splash':['💧','Water flows down and spreads out, and mixing colours makes new ones.'],
    'g.physics':['🧲','Heavy or light, things fall together. A push makes them go.'],
    'g.sand':['🌋','Every element acts its own way: sand piles, water flows, fire rises.'],
    'g.space':['🪐','Gravity pulls planets round the Sun in a loop called an orbit.'],
    'g.cannon':['🎯','A launch makes a curve: steeper or faster changes where it lands.'],
    'g.circuit':['💡','Electricity needs a full loop to flow and light the bulb.'],
    'g.laser':['🔦','Light bounces off a mirror at the same angle it hits.'],
    'g.atoms':['⚛️','Everything is made of atoms, and atoms join into molecules.'],
    'g.bridge':['🌉','Triangles keep their shape, so they make strong bridges.'],
    'g.waves':['🌊','A wave carries energy along while the water bobs in place.'],
    'g.graph':['🎢','An equation draws a line, and changing a number bends it.'],
    'g.balance':['⚖️','A scale stays level when both sides weigh the same.'],
    'g.geo':['📐','Stretch a shape and its area and angles change with it.'],
    'g.potion':['🧪','Fractions are parts of one whole: two halves fill one bottle.'],
    'g.forge':['🔨','Numbers can be put together and taken apart many ways.'],
    'g.primes':['🌸','A prime number can only be split into 1 and itself.'],
    'g.art':['🌻','Turn by the golden angle and you get a sunflower spiral.'],
    'g.chance':['🎲','One ball is a surprise, but a thousand make a bell shape.'],
    'g.robo':['🤖','Code is steps in order, and a loop repeats them.'],
    'g.puzzles':['🧠','Big puzzles get easier when you break them into small steps.'],
    'g.bubbles':['🫧','Every letter and number has its own name and shape.'],
    'g.fireworks':['🎆','Count the bangs: each one is one more.'],
    'g.paint':['🎨','Two colours mixed together make a new colour.'],
    'g.feed':['🍎','Munch counts what you feed: one, two, three!'],
    'g.shapes':['🔺','Each shape fits the hole with the same shape.'],
    'g.music':['🎹','Short strings and small keys sing high; big ones sing low.'],
    'g.trace':['✍️','Letters are made of lines and curves you can trace.'],
    'g.words':['🔤','Letters in the right order spell a word.'],
    's.motor.tap':['👆','Tapping right on the spot takes good eyes and hands.'],
    's.motor.drag':['✋','Dragging means holding on and moving at the same time.'],
    's.motor.trace':['✏️','Tracing a line slowly makes your hand steady.'],
    's.motor.precision':['🎯','Small careful moves hit small targets.'],
    's.motor.twohand':['🙌','Two hands can do two jobs at once.'],
    's.motor.timing':['⏱️','Tapping at just the right moment is timing.'],
    's.reading.letters':['🔤','Every letter has a name and a shape.'],
    's.reading.sounds':['🗣️','Letters make sounds: B says buh.'],
    's.reading.words':['📖','Sounds put together make a word.'],
    's.reading.spelling':['🐝','Spelling is putting the letters in order.'],
    's.reading.sentences':['📜','Words in a row tell a whole idea.'],
    's.talk.vocab':['💬','Every new word is a new thing you can say.'],
    's.talk.describe':['🔍','Describing means saying how something looks or feels.'],
    's.talk.narrate':['🎬','Telling what happened: first, then, last.'],
    's.talk.explain':['💡','Saying why is how scientists share ideas.'],
    's.math.count':['🔢','Counting gives each thing one number. The last number says how many.'],
    's.math.compare':['⚖️','More, less or the same: comparing tells which.'],
    's.math.numberline':['📏','Numbers sit in order on a line, small to big.'],
    's.math.add':['➕','Adding puts groups together to make more.'],
    's.math.shapes':['🔷','Shapes have sides and corners you can count.'],
    's.math.spatial':['🔄','Turning a shape does not change what it is.'],
    's.math.patterns':['🔁','A pattern repeats, so you can guess what comes next.'],
    's.math.measure':['📐','Measuring tells how long, heavy or full something is.'],
    's.math.place':['🧮','Ten ones make one ten: that is place value.'],
    's.math.multiply':['✖️','Times is adding the same group again and again.'],
    's.math.fractions':['🍕','A fraction is a part of one whole.'],
    's.math.geometry':['📐','Angles and lengths describe every shape.'],
    's.math.algebra':['❓','A mystery number can be found by keeping things balanced.'],
    's.math.probability':['🎲','Chance says how likely something is to happen.'],
    's.math.graphs':['📈','A graph turns numbers into a picture.'],
    's.create.make':['🛠️','You made something that was not there before!'],
    's.create.remix':['🔀','Mixing old ideas makes new ones.'],
    's.create.pretend':['🎭','Pretending lets you try being someone else.'],
    's.create.music':['🎵','Music is sounds in patterns.'],
    's.create.design':['📝','Designing is planning how something will work.'],
    's.think.sort':['🗂️','Sorting puts things that match together.'],
    's.think.predict':['🔮','Guess first, then see if you were right.'],
    's.think.cause':['💥','When you do this, that happens: cause and effect.'],
    's.think.plan':['🗺️','A plan is the steps before you start.'],
    's.think.debug':['🐛','Finding and fixing a mistake is called debugging.'],
    's.think.evidence':['🧪','Test an idea to find out if it is true.'],
    's.think.memory':['🧠','Remembering where things were is a brain workout.']};
  const stickerInfo=(id,saved)=>STICKERS[id]||(saved&&saved.i?[saved.i,saved.x||'']:null);

  /* ---------- the in-game pet in the top bar, and pop-up toasts ---------- */
  const gpet=document.getElementById('gpet');
  let game=null,sleepy=false;const lastLoot=new Map(),xpMin=new Map();
  function drawBar(){if(!gpet)return;const a=players.active;gpet.hidden=!a.length;
    gpet.innerHTML=a.map(k=>`<span class="gpet-one" data-id="${k.id}">${petSVG(k,players.rec(k),{sleep:sleepy})}</span>`).join('')}
  function pop(kid,html,cls){if(!gpet)return;const one=gpet.querySelector(`[data-id="${kid.id}"]`);if(!one)return;
    if(cls){one.classList.remove(cls);void one.offsetWidth;one.classList.add(cls)}
    if(html){const s=document.createElement('span');s.className='gpet-pop';s.innerHTML=html;one.appendChild(s);setTimeout(()=>s.remove(),1300)}}
  /* tap your pet in the top bar: it hops and sends a heart */
  if(gpet)gpet.addEventListener('pointerdown',e=>{const one=e.target.closest('.gpet-one');if(!one)return;e.preventDefault();const kid=players.find(one.dataset.id);if(!kid)return;
    pop(kid,pick(['💖','✨','🎵','😄','⭐']),'cheer');tone(700+Math.random()*400,.12,'sine',.12);tone(1100+Math.random()*300,.1,'sine',.06,.08);burst(e.clientX,e.clientY,10,['#FF4F7B','#FFC83D','#fff'],4,'glow')});
  const toastBox=document.createElement('div');toastBox.className='wbtoast';toastBox.setAttribute('role','status');toastBox.setAttribute('aria-live','polite');document.body.appendChild(toastBox);
  const queue=[];let showing=false;
  function toast(pic,text,say=true){queue.push([pic,text,say]);if(!showing)next()}
  function next(){const t=queue.shift();if(!t){showing=false;return}showing=true;
    const el=document.createElement('div');el.className='wbtoast-one';el.innerHTML=`<span class="wbtoast-pic">${t[0]}</span><span class="wbtoast-t">${t[1]}</span>`;
    toastBox.appendChild(el);tone(784,.1,'triangle',.12);tone(1047,.14,'triangle',.12,.1);if(t[2])learn.say(typeof t[2]==='string'?t[2]:t[1].replace(/<[^>]+>/g,''));
    setTimeout(()=>{el.classList.add('out');setTimeout(()=>{el.remove();next()},350)},2600)}

  /* ---------- earning ---------- */
  function sticker(kid,r,id,custom){if(r.stickers[id])return false;const info=custom||STICKERS[id];if(!info)return false;
    const hats=hatsFor(r).length;r.stickers[id]=custom?{t:Date.now(),i:custom[0],x:custom[1]}:{t:Date.now()};players.touch(kid);
    toast(`<span class="wbtoast-st">${info[0]}</span>`,`${players.active.length>1?esc(kid.name)+': ':''}New sticker! ${esc(info[1])}`,`New sticker! ${info[1]}`);
    if(hatsFor(r).length>hats){const h=hatsFor(r).pop();toast(h[1],'A new hat for your pet!',false)}return true}
  function earn(gameKey,skill,xp,big,worked){const pops=[];let redraw=false;
    for(const kid of players.active){const r=players.rec(kid),before=stageOf(r);
      /* growth: every bit of play counts, but tapping one button fast can't race the pet up (at most 30 a minute) */
      const m=Math.floor(Date.now()/60000),q=xpMin.get(kid.id);const used=q&&q[0]===m?q[1]:0,gain=Math.max(0,Math.min(xp,30-used));xpMin.set(kid.id,[m,used+gain]);
      if(!r.pet.born){r.pet.born=Date.now();r.pet.kind=Math.floor(Math.random()*4);redraw=true;
        toast(petSVG(kid,r),`${esc(kid.name)}'s egg hatched!`);burst(innerWidth-60,40,50)}
      const lv0=levelOf(r);r.xp+=gain;const after=stageOf(r);
      if(levelOf(r)>lv0){redraw=true;toast(`<span class="wbtoast-lv">${levelOf(r)}</span>`,`${esc(kid.name)} is now level ${levelOf(r)}!`,false);learn.say('Level up!');setTimeout(()=>{try{fanfare()}catch(e){}party()},300)}
      if(after>before&&before>0){redraw=true;toast(petSVG(kid,r),`${esc(kid.name)}'s pet grew bigger!`);party()}
      /* loot: a surprise now and then, never a box to open or pay for */
      let loot='';const now=Date.now(),last=lastLoot.get(kid.id)||0;
      /* loot comes for real success (a right answer, a star), never just for time spent playing */
      if(worked&&now-last>(big?4000:15000)){lastLoot.set(kid.id,now);
        const area=skill&&AREA_LOOT[skill.split('.')[0]],list=GAME_LOOT[gameKey]||[],id=area&&(!list.length||Math.random()<.5)?area:pick(list.length?list:['seed']);
        r.inv[id]=(r.inv[id]||0)+1;loot=`${ITEMS[id][0]}<b>+1</b>`}
      if(worked&&gameKey&&GAMES[gameKey])sticker(kid,r,'g.'+gameKey);   /* a game's sticker: for doing something right there, not for opening it */
      if(skill)sticker(kid,r,'s.'+skill);
      if(big&&coloursFor(r).length>coloursFor({stars:r.stars-1}).length)toast('🎨','A new colour for your pet!',false);
      pops.push([kid,big?loot+'💖':loot]);players.touch(kid)}
    if(redraw)drawBar();
    for(const[kid,html]of pops)pop(kid,html,big?'cheer':'bob')}
  const cur=()=>game;
  function learned(gameKey,skill,kind,ok){if(!players.active.length||kind==='try'&&!ok)return;earn(gameKey||cur(),skill,kind==='try'?2:1,false,kind==='try'&&ok)}
  function star(){if(players.active.length){const k=cur();earn(k,k&&GAMES[k]&&GAMES[k].skill||null,3,true,true)}}
  function discover(id,icon,text){if(!players.active.length)return;id='d.'+String(id).replace(/[^a-z0-9._-]/gi,'').slice(0,36);
    for(const kid of players.active)sticker(kid,players.rec(kid),id,[String(icon).slice(0,8),String(text).slice(0,120)])}
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* ---------- the pet and sticker book: a picture book a child can use without reading ---------- */
  function openBook(kid){const r=players.rec(kid);let showing=null;
    const el=document.createElement('div');el.className='book';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',kid.name+"'s pet and stickers");
    el.style.setProperty('--kc',kid.color);
    const draw=()=>{const ids=Object.keys(STICKERS),mine=Object.keys(r.stickers).filter(id=>!STICKERS[id]),hats=hatsFor(r),cols=coloursFor(r),inv=Object.entries(r.inv).filter(([k])=>ITEMS[k]);
      el.innerHTML=`<div class="book-in">
        <div class="book-top"><button class="back book-x" aria-label="Back">←</button><span class="book-face">${kid.face}</span><b>${esc(kid.name)}</b><span class="book-stars">⭐ ${r.stars}</span><button class="book-c book-isl" aria-label="Island">🏝️</button></div>
        <div class="book-pet"><button class="book-petbtn" aria-label="Tickle the pet">${petSVG(kid,r)}</button>
          <div class="book-grow" aria-label="Growing">${[1,2,3,4,5,6].map(s=>`<i class="${stageOf(r)>=s?'on':''}"></i>`).join('')}</div></div>
        <div class="book-row" aria-label="Hats"><button class="book-c${!r.pet.hat?' on':''}" data-hat="">🚫</button>${HATS.map(h=>hats.includes(h)?`<button class="book-c${r.pet.hat===h[0]?' on':''}" data-hat="${h[0]}">${h[1]}</button>`:`<span class="book-c lock" title="${h[2]} stickers">🔒</span>`).join('')}</div>
        <div class="book-row" aria-label="Colours">${COLOURS.map(c=>cols.includes(c)?`<button class="book-c dot${(r.pet.color||kid.color)===c[0]?' on':''}" data-col="${c[0]}" style="--d:${c[0]}" aria-label="colour"></button>`:`<span class="book-c dot lock" title="${c[1]} stars">🔒</span>`).join('')}</div>
        <h3>🎒</h3><div class="book-inv">${inv.length?inv.map(([k,n])=>`<span class="book-item" title="${ITEMS[k][1]}">${ITEMS[k][0]}<b>${n}</b></span>`).join(''):'<span class="book-empty">🎒 …</span>'}</div>
        <h3>🏷️ ${Object.keys(r.stickers).length}</h3>
        <div class="book-say" aria-live="polite">${showing?esc(showing):''}</div>
        <div class="book-st">${[...ids,...mine].map(id=>{const got=r.stickers[id],info=stickerInfo(id,got);
          return got?`<button class="book-s got" data-st="${id}">${info[0]}</button>`:`<span class="book-s">❔</span>`}).join('')}</div></div>`};
    draw();document.body.appendChild(el);
    const close=()=>{el.remove();document.dispatchEvent(new CustomEvent('wb-players'))};
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.classList.contains('book-x')){close();tone(400,.1,'triangle');return}
      if(b.classList.contains('book-isl')&&typeof island==='object'){island.open(kid);tone(700,.1,'triangle');return}
      if(b.classList.contains('book-petbtn')){const s=b.querySelector('svg');s.classList.remove('cheer');void s.offsetWidth;s.classList.add('cheer');tone(660+Math.random()*300,.12,'sine',.12);burst(e.clientX,e.clientY,14);return}
      if('hat'in b.dataset){r.pet.hat=b.dataset.hat;players.touch(kid);tone(700,.08,'triangle');draw();return}
      if(b.dataset.col){r.pet.color=b.dataset.col;players.touch(kid);tone(800,.08,'triangle');draw();return}
      if(b.dataset.st){const info=stickerInfo(b.dataset.st,r.stickers[b.dataset.st]);showing=info[1];draw();learn.say(info[1]);tone(880,.08,'sine')}});
    el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
    el.querySelector('.book-x').focus({preventScroll:true})}

  return{levelOf,levelPart,learned,star,discover,petSVG,stageOf,openBook,toast,ITEMS,STICKERS,HATS,COLOURS,
    enter(k){game=k;drawBar()},leave(){game=null},
    sleepy(on){sleepy=!!on;drawBar()},redraw:drawBar};
})();
document.addEventListener('wb-players',()=>rewards.redraw());
