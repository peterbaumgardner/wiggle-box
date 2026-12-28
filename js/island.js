/* The garden island: where loot gets spent. Each player starts with 24 squares of island (a new row of 6 grows when it is nearly full, up to 60) (saved with their rewards, so it
   travels in the player file). Pick something from the bag, then tap a square:
   - plant (🌱 🌼): plants a seedling; 💧 water or 🧪 potion on it makes it grow (🌱 → 🌿 → 🌳 / 🌻), and every plant
     also grows one step on each new day the island is opened (a reason to come back, never a penalty).
   - build (🪵 🧱 🪨 ⚙️ 🧩 🔢 🔤): stacks blocks on a square; the square shows how many, and 5 of a kind becomes a
     building (🏠 🏰 ⛰️ 🏭 🎪 🏫 📚). Counting to five, every time.
   - decorate (🎨 🐚 ✨ 🎵 💎 🌟): puts it on the square.
   - feed (🍎 🥕): an animal friend comes to live on the square.
   - power (🔋 🧲 ⚛️): a lamp that lights the squares around it at night.
   Nothing on the island can be lost or taken away. */
const island=(()=>{
  const N=24,COLS=6;
  const BUILD={plank:'🏠',brick:'🏰',rock:'⛰️',gear:'🏭',puzzle:'🎪',number:'🏫',letter:'📚'};
  const FRIEND={apple:['🐰','🦔','🐿️'],carrot:['🐰','🐴','🐹']};
  const PLANT={seed:['🌱','🌿','🌳','🌳'],flower:['🌱','🌿','🌷','🌻']};
  const day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
  function tiles(r){if(!Array.isArray(r.island))r.island=[];while(r.island.length<N)r.island.push(null);return r.island}
  /* the island grows a new row of 6 squares when it is nearly full, up to 60 squares, so it never runs out of room */
  function widen(r){const t=tiles(r);if(t.length<60&&t.filter(Boolean).length>=t.length-3){for(let i=0;i<COLS;i++)t.push(null);return true}return false}
  function grow(r){const d=day();let n=0;for(const t of tiles(r))if(t&&PLANT[t.k]){const days=Math.max(0,d-(t.d||d));if(days>0){const g=Math.min(3,t.n+days);n+=g-t.n;t.n=g}t.d=d}return n}
  function face(t){if(!t)return'';if(PLANT[t.k])return PLANT[t.k][Math.min(3,t.n)];if(BUILD[t.k])return t.n>=5?BUILD[t.k]:rewards.ITEMS[t.k][0];
    if(FRIEND[t.k])return FRIEND[t.k][t.n%FRIEND[t.k].length];return rewards.ITEMS[t.k]?rewards.ITEMS[t.k][0]:'❔'}
  /* island goals, one at a time in this order: each one done gives a sticker, and the next shows up. They only count what
     is on the island now, so nothing can be lost by moving things around. */
  const GOALS=[['plant','🌱','Plant a seed.',t=>t.some(x=>x&&PLANT[x.k]),'You planted a seed!'],
    ['bloom','🌻','Grow a plant all the way.',t=>t.some(x=>x&&PLANT[x.k]&&x.n>=3),'Your plant grew all the way!'],
    ['house','🏠','Stack five blocks to make a building.',t=>t.some(x=>x&&BUILD[x.k]&&x.n>=5),'You made a building!'],
    ['friend','🐰','Feed a friend so it comes to live here.',t=>t.some(x=>x&&FRIEND[x.k]),'A friend lives on your island!'],
    ['lamp','💡','Put a lamp on the island.',t=>t.some(x=>x&&x.k in{battery:1,magnet:1,atom:1}),'Your island has a lamp!'],
    ['garden','🌷','Have three plants growing.',t=>t.filter(x=>x&&PLANT[x.k]).length>=3,'Three plants are growing!'],
    ['town','🏘️','Make three buildings.',t=>t.filter(x=>x&&BUILD[x.k]&&x.n>=5).length>=3,'You built a little town!'],
    ['zoo','🦔','Bring three friends.',t=>t.filter(x=>x&&FRIEND[x.k]).length>=3,'Three friends live here now!'],
    ['kinds','🏰','Make two different kinds of building.',t=>new Set(t.filter(x=>x&&BUILD[x.k]&&x.n>=5).map(x=>x.k)).size>=2,'Two kinds of building!'],
    ['full','🏝️','Fill twenty squares.',t=>t.filter(Boolean).length>=20,'Your island is so full!']];
  const goalNow=r=>GOALS.find(g=>!r.stickers['d.isl.'+g[0]]);
  /* the sticker goes to this island's owner only, and the loop stops if it can't be given */
  function checkGoals(kid,r){let g;while((g=goalNow(r))&&g[3](r.island)){if(!rewards.stickerFor(kid,'isl.'+g[0],g[1],g[4]))break}}
  function open(kid){const r=players.rec(kid);tiles(r);const grew=grow(r),wider=widen(r);if(grew||wider)players.touch(kid);let pick=null,said='',held=null;
    const el=document.createElement('div');el.className='book isl';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',kid.name+"'s island");el.style.setProperty('--kc',kid.color);
    const lit=i=>r.island.some((t,j)=>t&&t.k in{battery:1,magnet:1,atom:1}&&Math.abs(j%COLS-i%COLS)<=1&&Math.abs((j/COLS|0)-(i/COLS|0))<=1);
    const draw=()=>{const inv=Object.entries(r.inv).filter(([k,n])=>rewards.ITEMS[k]&&n>0);
      const th=typeof shop==='object'&&shop.owns('islands');if(typeof shop==='object')el.classList.remove(...Object.values(shop.ISLANDS));if(th&&shop.ISLANDS[r.look.isl])el.classList.add(shop.ISLANDS[r.look.isl]);
      el.innerHTML=`<div class="book-in"><div class="book-top"><button class="back book-x" aria-label="Back">←</button><span class="book-face">🏝️</span><b>${kid.face}</b>${th?`<span class="isl-looks">${[['','🏝️'],['snow','❄️'],['beach','🏖️'],['moon','🌙'],['jungle','🌴']].map(([k,e])=>`<button class="book-c${(r.look.isl||'')===k?' on':''}" data-look="${k}" aria-label="Island look">${e}</button>`).join('')}</span>`:''}</div>
        <div class="isl-sea"><div class="isl-grid">${r.island.map((t,i)=>{const b=t&&BUILD[t.k]&&t.n<5;
          return`<button class="isl-t${t?' full':''}${lit(i)?' lit':''}" data-i="${i}" aria-label="Square ${i+1}"><span class="isl-f">${face(t)}</span>${b?`<span class="isl-dots">${'●'.repeat(t.n)}${'○'.repeat(5-t.n)}</span>`:''}</button>`}).join('')}</div></div>
        ${(()=>{const g=goalNow(r);return g?`<button class="isl-goal" data-goal="1" aria-label="Island goal"><span>${g[1]}</span>${g[2]}</button>`:''})()}
        <div class="isl-bag"><button class="isl-i isl-move${pick==='move'?' on':''}" data-k="move" aria-label="Move things">✋${held?`<b>${face(held)}</b>`:''}</button>${inv.length?inv.map(([k,n])=>`<button class="isl-i${pick===k?' on':''}" data-k="${k}" aria-label="${rewards.ITEMS[k][1]}">${rewards.ITEMS[k][0]}<b>${n}</b></button>`).join(''):'<span class="book-empty">🎒 …</span>'}</div></div>`;
      const pk=el.querySelector('.isl-i.on');if(pk)pk.focus({preventScroll:true})};
    draw();document.body.appendChild(el);
    if(grew)setTimeout(()=>learn.say('Your plants grew while you were away!'),400);else if(wider)setTimeout(()=>learn.say('Your island grew bigger! More room to build.'),400);
    const close=()=>{if(held){const j=r.island.indexOf(null);if(j>=0)r.island[j]=held;else r.island.push(held);held=null;players.touch(kid)}el.remove();document.dispatchEvent(new CustomEvent('wb-players'))};
    checkGoals(kid,r);
    const spend=k=>{r.inv[k]--;if(r.inv[k]<=0){delete r.inv[k];pick=null}};
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.classList.contains('book-x')){close();tone(400,.1,'triangle');return}
      if('look'in b.dataset){r.look.isl=b.dataset.look;players.touch(kid);tone(760,.08,'triangle');draw();return}
      if(b.dataset.goal){const g=goalNow(r);if(g)learn.say(g[2]);return}
      if(b.dataset.k){if(b.dataset.k==='move'&&held)return;pick=pick===b.dataset.k?null:b.dataset.k;tone(620,.06,'triangle');if(pick==='move')learn.say('Tap something to pick it up, then tap where it goes.');draw();return}
      if(b.dataset.i==null)return;const i=+b.dataset.i,t=r.island[i];
      /* ✋ move: pick something up and put it down on an empty square. Nothing is ever lost. */
      if(pick==='move'){if(!held&&t){held=t;r.island[i]=null;whoosh&&whoosh(true);draw();return}
        if(held&&!t){r.island[i]=held;held=null;pick=null;players.touch(kid);tone(700,.1,'triangle');burst(e.clientX,e.clientY,10);checkGoals(kid,r);draw();return}
        buzz();return}
      const use=pick&&rewards.ITEMS[pick][2];
      const done=(msg,big)=>{spend(pick);players.touch(kid);setTimeout(()=>checkGoals(kid,r),900);tone(big?880:700,.1,'triangle');if(big){tone(1175,.16,'triangle',.12,.1);burst(e.clientX,e.clientY,18)}if(msg)learn.say(msg);draw()};
      if(!pick){if(t)learn.say(t.n>=5&&BUILD[t.k]?'Five blocks made a building!':rewards.ITEMS[t.k][1]+'.');else learn.say('Pick something from your bag, then tap the island.');return}
      if(use==='grow'){if(t&&PLANT[t.k]&&t.n<3){t.n++;done(t.n===3?'It grew all the way!':'It is growing!',t.n===3)}else{buzz();learn.say('Water helps plants grow. Tap a plant!')}return}
      if(BUILD[pick]){if(!t){r.island[i]={k:pick,n:1};done('One!')}else if(t.k===pick&&t.n<5){t.n++;const w=['','One!','Two!','Three!','Four!','Five! You made a building!'][t.n];done(w,t.n===5)}else buzz();return}
      if(t){buzz();return}
      if(PLANT[pick]){r.island[i]={k:pick,n:0,d:day()};done('You planted it! Give it some water.')}
      else if(FRIEND[pick]){r.island[i]={k:pick,n:Math.floor(Math.random()*3)};done('A friend came to live here!',true)}
      else{r.island[i]={k:pick,n:0};done('')}});
    el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
    el.querySelector('.book-x').focus({preventScroll:true})}
  return{open,face,grow,tiles}
})();
