/* Hungry Monster: an always-open shared toy. No players, turns or round locks: every finger can feed, mix and plant at
   the same time, and every food is always accepted.

   Learning (docs/LEARNING_FRAMEWORK.md): Munch has WISHES in a thought bubble, "I want 3 🍓", "something red", "something
   that starts with B", or for older children "2 🍎 + 3 🍎". The dots fill as the children count the food in, and the
   count is said and shown ("3 strawberries!"). Wishes are invitations, never locks: Munch eats everything, and any child
   can help. How big a wish is follows the children (learn.level('math.count')). Food names show (and are spoken, when
   a grown-up switched voice on) whenever a food is picked up.

   Munch's patch (cross-day): every wish the children finish gives a seed of that food, which lands in one of four plots
   under Munch. It sprouts at once, buds after a few minutes (or when it rains), and is ripe the next day: tap it to
   pick it, and Munch loves a food you grew. Kept per child between visits (learn.firsts('feed.garden')); plants never
   wilt and nothing is ever lost.

   Coordinates: everything is measured from the top-left of the stage, and food is drawn in a layer that covers the
   whole stage, so a dragged food is always exactly where the finger is (lifted a little above a fingertip so the child
   can see it), and drops are judged where the food is. */
defineGame('feed',{
init(stage, g) {
    /* name, plural, colour word, first letter: the learning content of each food */
    const INGREDIENTS = [
      { id:'apple', icon:'🍎', name:'Apple', many:'apples', colour:'red', color:'#FF5965', effect:'crunch' , taste:'Crunchy!' },
      { id:'banana', icon:'🍌', name:'Banana', many:'bananas', colour:'yellow', color:'#FFD65E', effect:'bounce' , taste:'Soft and sweet!' },
      { id:'berry', icon:'🍓', name:'Strawberry', many:'strawberries', colour:'red', color:'#F94E8B', effect:'giggle' , taste:'Sweet and juicy!' },
      { id:'lemon', icon:'🍋', name:'Lemon', many:'lemons', colour:'yellow', color:'#FFF06D', effect:'sour' , taste:'So sour!' },
      { id:'carrot', icon:'🥕', name:'Carrot', many:'carrots', colour:'orange', color:'#FF964D', effect:'crunch' , taste:'Crunchy!' },
      { id:'grape', icon:'🍇', name:'Grapes', many:'bunches of grapes', colour:'purple', color:'#A274FF', effect:'bubble' , taste:'Juicy!' },
      { id:'melon', icon:'🍉', name:'Watermelon', many:'watermelons', colour:'green', color:'#62D48C', effect:'bounce' , taste:'Juicy and cold!' },
      { id:'cookie', icon:'🍪', name:'Cookie', many:'cookies', colour:'brown', color:'#D8A46D', effect:'giggle' , taste:'Sweet!' },
      { id:'cherry', icon:'🍒', name:'Cherries', many:'pairs of cherries', colour:'red', color:'#E45378', effect:'bubble' , taste:'Juicy!' },
      { id:'orange', icon:'🍊', name:'Orange', many:'oranges', colour:'orange', color:'#FFAD53', effect:'sour' , taste:'Sour and juicy!' },
      { id:'corn', icon:'🌽', name:'Corn', many:'corn cobs', colour:'yellow', color:'#F2DB68', effect:'crunch' , taste:'Crunchy!' },
      { id:'pear', icon:'🍐', name:'Pear', many:'pears', colour:'green', color:'#A9DB4F', effect:'crunch' , taste:'Juicy!' },
      { id:'cake', icon:'🧁', name:'Cupcake', many:'cupcakes', colour:'pink', color:'#D69CF9', effect:'giggle' , taste:'So sweet!' }
    ];
    const BY_ID = new Map(INGREDIENTS.map(food => [food.id, food]));
    const COUNTABLE = INGREDIENTS.filter(f => !/ of /.test(f.many) && f.id!=='corn');
    const COLOURS = { red:'#FF4F5E', yellow:'#FFD233', orange:'#FF8A2B', green:'#3CC46F', purple:'#9A5BFF', pink:'#FF7FC8', brown:'#A8703E' };
    const word = n => n<=10 ? NUMW[n] : String(n);
    const nameOf = (f,n) => n===1 ? f.name.toLowerCase() : f.many;

    stage.innerHTML = '<div class="feed feed-v2">' +
      '<div class="feed-head"><div class="feed-name">Meet Munch!</div><div class="feed-caption" id="feed-caption" aria-live="polite">Give Munch a snack!</div></div>' +
      '<div class="feed-world" id="feed-world">' +
        '<div class="feed-sky" aria-hidden="true"><span class="feed-cloud">☁️</span><span class="feed-sun">☀️</span></div>' +
        '<div class="feed-wish" id="feed-wish" aria-live="polite" hidden><div class="feed-wish-text" id="feed-wish-text"></div><div class="feed-wish-dots" id="feed-wish-dots"></div></div>' +
        '<div class="feed-patch" id="feed-patch" aria-label="Munch\'s garden">' +
          [0,1,2,3].map(i => '<button type="button" class="feed-plot" data-slot="'+i+'" aria-label="Garden plot"><span class="feed-soil"></span><span class="feed-plant"></span></button>').join('') + '</div>' +
        '<div class="feed-monster-area"><div class="monster" id="mon" role="button" tabindex="0" aria-label="Tickle Munch">' +
          '<div class="horn l"></div><div class="horn r"></div><div class="mbody"></div>' +
          '<div class="eye l"><div class="pupil"></div></div><div class="eye r"><div class="pupil"></div></div>' +
          '<div class="mouth"><div class="teeth"></div><div class="tongue"></div></div>' +
          '<div class="feed-cheeks" aria-hidden="true">✨</div></div></div>' +
        '<div class="feed-worktop"><div class="feed-station feed-bowl" id="feed-bowl" role="button" tabindex="0" aria-label="Mixing bowl, tap to stir">' +
          '<span class="feed-station-label">MIX</span><span class="feed-bowl-icon">🥣</span><span id="feed-bowl-count" class="feed-count"></span></div>' +
        '<div class="feed-station feed-garden" id="feed-garden" role="button" tabindex="0" aria-label="Garden, tap to grow">' +
          '<span class="feed-station-label">GROW</span><span class="feed-garden-icon">🌱</span><span class="feed-garden-count" id="feed-garden-count"></span></div></div>' +
      '</div>' +
      '<div class="feed-shelf" aria-label="Pick food to feed or combine">' +
        INGREDIENTS.map(food => '<button type="button" class="feed-source" data-ingredient="' + food.id + '" aria-label="' + food.name + '" title="' + food.name + '">' + food.icon + '</button>').join('') +
      '</div><div class="feed-foot"><span id="feed-discoveries" aria-live="polite">Try mixing two foods!</span><span id="feed-total" aria-label="Foods eaten">🍽️ 0</span></div>' +
      /* food and sparkles float above everything, so a food can be dragged from the shelf to anywhere */
      '<div class="feed-items" id="feed-items" aria-label="Food in play"></div>' +
      '<div class="feed-sparks" id="feed-sparks" aria-hidden="true"></div>' +
    '</div>';

    const $ = q => stage.querySelector(q);
    const mon = $('#mon'), eyes = [...mon.querySelectorAll('.eye')], world = $('#feed-world'), bowl = $('#feed-bowl'), garden = $('#feed-garden');
    const itemsRoot = $('#feed-items'), sparks = $('#feed-sparks'), caption = $('#feed-caption'), discoveryLabel = $('#feed-discoveries');
    const totalLabel = $('#feed-total'), bowlCount = $('#feed-bowl-count'), gardenCount = $('#feed-garden-count');
    const wishEl = $('#feed-wish'), wishText = $('#feed-wish-text'), wishDots = $('#feed-wish-dots');
    const pointerActions = new Map(), items = new Map(), heldItems = new Set(), discoveries = new Set(), bowlContents = [];
    const stats = { fed:0, mixed:0, planted:0, pats:0, simultaneous:0, wishes:0 };
    let serial = 0, sprouts = 0, monsterMood = 'happy', reactionSerial = 0, lastAttention = 0;
    const maxLooseItems = 22, LIFT = 34;

    /* ---------- where things are (all relative to the stage's top-left) ---------- */
    const bounds = () => stage.getBoundingClientRect();
    const local = e => { const r = bounds(); return { x:e.clientX-r.left, y:e.clientY-r.top }; };
    const rectOf = el => { const r = el.getBoundingClientRect(), s = bounds(); return { l:r.left-s.left, t:r.top-s.top, r:r.right-s.left, b:r.bottom-s.top, w:r.width, h:r.height }; };
    const centreOf = el => { const q = rectOf(el); return { x:q.l+q.w/2, y:q.t+q.h/2 }; };
    const inside = (p, el, pad=0) => { const q = rectOf(el); return p.x>=q.l-pad && p.x<=q.r+pad && p.y>=q.t-pad && p.y<=q.b+pad; };
    const clampToStage = p => { const r = bounds(); return { x:clamp(p.x,20,Math.max(20,r.width-20)), y:clamp(p.y,20,Math.max(20,r.height-20)) }; };
    /* a food that is let go of rests inside the play world, never on the shelf or the caption */
    const restInWorld = p => { const w = rectOf(world); return { x:clamp(p.x,w.l+30,Math.max(w.l+30,w.r-30)), y:clamp(p.y,w.t+30,Math.max(w.t+30,w.b-30)) }; };
    const monsterCenter = () => centreOf(mon);
    const mouthCenter = () => centreOf(mon.querySelector('.mouth'));
    const setCaption = message => { caption.innerHTML = message; };
    const pause = (fn,ms) => g.later(fn,ms);

    function look(x,y) {
      const now = performance.now();
      if (now-lastAttention<16) return;
      lastAttention = now;
      eyes.forEach(eye => {
        const c = center(eye), dx = x-c.x, dy = y-c.y, d = Math.hypot(dx,dy)||1;
        const m = Math.min(d/12, eye.clientWidth*.18);
        eye.firstElementChild.style.transform = 'translate('+(dx/d*m)+'px,'+(dy/d*m)+'px)';
      });
    }
    function setMood(mood, duration=650) {
      const id = ++reactionSerial;
      monsterMood = mood; mon.dataset.mood = mood; mon.classList.add('feed-reacting');
      pause(() => { if (id!==reactionSerial) return; monsterMood = 'happy'; mon.dataset.mood = 'happy'; mon.classList.remove('feed-reacting','chomp'); }, duration);
    }
    function sparkle(symbol, origin, count=4) {
      const r = bounds(), p = { x:clamp(origin.x,24,r.width-24), y:clamp(origin.y,24,r.height-24) };
      for (let i=0;i<count;i++) {
        const s = document.createElement('span');
        s.className = 'feed-spark'; s.textContent = symbol;
        s.style.left = p.x+'px'; s.style.top = p.y+'px';
        s.style.setProperty('--sx', ((i-(count-1)/2)*30)+'px');
        s.style.setProperty('--sy', (-45-(i%3)*15)+'px');
        sparks.appendChild(s); pause(() => s.remove(), 780);
      }
    }

    /* ---------- Munch's wishes: counting, colours, first letters, adding ---------- */
    let wish = null, wishT = 0;
    /* which wishes fit this level (0 = youngest). Counting wishes grow from 1-3 up to 5-10 items. */
    function pickWish() {
      const lv = learn.level('math.count', 4), kinds = ['count','count'];
      if (lv<=1) kinds.push('colour');
      if (lv>=1 && lv<=3) kinds.push('letter');
      if (lv>=4) kinds.push('add','add');
      if (lv>=2) kinds.push('two');
      const kind = pick(kinds), last = wish && wish.food;
      const food = pick(COUNTABLE.filter(f => f!==last));
      if (kind==='count') {
        const [lo,hi] = [[1,3],[2,5],[4,7],[5,10],[5,10]][lv];
        return { kind, food, need:rint(lo,hi), skill:'math.count' };
      }
      if (kind==='add') { const a = rint(1,5), b = rint(1,5); return { kind, food, a, b, need:a+b, skill:'math.add' }; }
      if (kind==='colour') { const colour = pick(['red','yellow','orange','green','purple']); return { kind, colour, need:lv===0?1:2, skill:'talk.vocab' }; }
      /* two things at once: a colour and a taste word that one food has ("something red and crunchy") */
      if (kind==='two') { const f = pick(INGREDIENTS.filter(x => x.taste && x.colour)), feel = pick(TASTES.filter(t => f.taste.toLowerCase().includes(t))); return { kind, colour:f.colour, feel, need:1, skill:'think.sort' }; }
      const letters = [...new Set(INGREDIENTS.map(f => f.name[0]))];
      return { kind, letter:pick(letters), need:1, skill:'reading.letters' };
    }
    const TASTES = ['crunchy','sour','juicy','sweet','soft'];
    const fits = f => wish && (wish.kind==='count'||wish.kind==='add' ? f.id===wish.food.id : wish.kind==='colour' ? f.colour===wish.colour : wish.kind==='two' ? f.colour===wish.colour && !!f.taste && f.taste.toLowerCase().includes(wish.feel) : f.name[0]===wish.letter);
    function wishWords(w) {
      if (w.kind==='count') return `I want <b>${w.need}</b> ${w.food.icon}`;
      if (w.kind==='add') return `I want <b>${w.a}</b> ${w.food.icon} + <b>${w.b}</b> ${w.food.icon}`;
      if (w.kind==='colour') return `I want something <b class="feed-colour" style="--c:${COLOURS[w.colour]}">${w.colour.toUpperCase()}</b>`;
      if (w.kind==='two') return `I want something <b class="feed-colour" style="--c:${COLOURS[w.colour]}">${w.colour.toUpperCase()}</b> and <b>${w.feel.toUpperCase()}</b>`;
      return `I want something that starts with <b class="feed-letter">${w.letter}</b>`;
    }
    function wishSpoken(w) {
      if (w.kind==='count') return `I want ${word(w.need)} ${nameOf(w.food,w.need)}!`;
      if (w.kind==='add') return `I want ${word(w.a)} ${nameOf(w.food,w.a)} plus ${word(w.b)} more!`;
      if (w.kind==='colour') return `I want something ${w.colour}!`;
      if (w.kind==='two') return `I want something ${w.colour} and ${w.feel}!`;
      return `I want something that starts with ${w.letter}!`;
    }
    function drawWish() {
      if (!wish) { wishEl.hidden = true; return; }
      wishEl.hidden = false;
      wishText.innerHTML = wishWords(wish);
      /* the dots are the number as a set you can see; adding shows the two groups in two colours */
      const dot = i => `<i class="${i<wish.got?'f':''}${wish.kind==='add'&&i>=wish.a?' b':''}"></i>`;
      wishDots.innerHTML = wish.kind==='add'
        ? Array.from({length:wish.a},(_,i)=>dot(i)).join('')+'<span class="feed-plus">+</span>'+Array.from({length:wish.b},(_,i)=>dot(wish.a+i)).join('')
        : Array.from({length:wish.need},(_,i)=>dot(i)).join('');
      wishDots.classList.toggle('five', wish.need>5);
    }
    function newWish(delay) {
      clearTimeout(wishT);
      wishT = pause(() => {
        wish = { ...pickWish(), got:0, misses:0 };
        drawWish(); wishEl.classList.remove('feed-pop'); void wishEl.offsetWidth; wishEl.classList.add('feed-pop');
        say(wishSpoken(wish)); learn.saw('feed', wish.skill, wishText.textContent);
        tone(660,.12,'sine',.1); tone(880,.14,'sine',.08,.1);
      }, delay);
    }
    /* every food Munch eats is checked against the wish; returns the caption for this bite */
    function wishBite(f) {
      if (!wish) return null;
      if (!fits(f)) {
        wish.misses++;
        /* a wish nobody is going for quietly changes (and counts as "too hard" for the level) */
        if (wish.misses>=8) { learn.tried('feed', wish.skill, false, wishText.textContent); wish = null; drawWish(); newWish(1500); return null; }
        const left = wish.need-wish.got;
        if (wish.kind==='count'||wish.kind==='add') return `Yum, ${f.name.toLowerCase()}! I still want <b>${left}</b> ${wish.food.icon}`;
        return null;
      }
      wish.got++; wish.lastFood = f; drawWish();
      const w = wish, n = w.got;
      learn.saw('feed', w.kind==='colour' ? 'talk.vocab' : w.kind==='letter' ? 'reading.letters' : w.kind==='two' ? 'think.sort' : 'math.count', f.name);
      if (w.got>=w.need) { wish = null; pause(() => wishDone(w), 450); }
      if (w.kind==='two') return `${f.icon} <b>${f.name}</b>!`;
      if (w.kind==='count'||w.kind==='add') { say(`${(t=>t[0].toUpperCase()+t.slice(1))(word(n))} ${nameOf(f,n)}!`);   /* 'Three apples!' is recorded; a bare number word was not */ return `<span class="feed-big">${n}</span> ${nameOf(f,n)}!`; }
      if (w.kind==='colour') { say(`${f.name} is ${w.colour}!`); return `${f.icon} <b>${f.name}</b> is <b class="feed-colour" style="--c:${COLOURS[w.colour]}">${w.colour}</b>!${w.got<w.need?` <b>${w.need-w.got}</b> more!`:''}`; }
      say(`${f.name[0]} is for ${f.name}!`); return `<b class="feed-letter">${f.name[0]}</b> is for ${f.name}!`;
    }
    function wishDone(w) {
      stats.wishes++;
      learn.tried('feed', w.skill, w.misses<=Math.max(2,w.need), wishText.textContent);
      const said = w.kind==='count' ? `${(t=>t[0].toUpperCase()+t.slice(1))(word(w.need))} ${nameOf(w.food,w.need)}! Yum yum!`
        : w.kind==='add' ? `${w.a} + ${w.b} = ${w.need}! Yum yum!`
        : w.kind==='colour' ? `${w.colour[0].toUpperCase()+w.colour.slice(1)}! Thank you!` : w.kind==='two' ? `${w.colour[0].toUpperCase()+w.colour.slice(1)} and ${w.feel}! Thank you!` : `${w.letter} is for… yum!`;
      setCaption(w.kind==='add' ? `<b>${w.a} + ${w.b} = ${w.need}</b> ${w.food.icon} Yum yum!` : said);
      say(w.kind==='add' ? `${word(w.a)} plus ${word(w.b)} is ${word(w.need)}! Yum yum!` : said);
      wishEl.hidden = true;
      const c = monsterCenter(); burst(c.x+bounds().left, c.y+bounds().top, 40); cheer(); setMood('giggle',900);
      /* a surprise star now and then, not a price for every wish (docs/LEARNING_FRAMEWORK.md rule 10) */
      if (stats.wishes===1 || stats.wishes%3===0) addStar();
      if (stats.wishes%2===1) pause(() => learn.talk('feed', pick(['Which food do you think Munch likes best? Why?',
        'How many fingers do you need to show '+w.need+'?','What colour food would you give Munch next?','Can you think of a food that starts with the same letter as your name?']), {at:'top'}), 1800);
      newWish(giveSeed(w) ? 3600 : 2600);
    }

    /* ---------- food ---------- */
    function position(item, p, rest) {
      const v = rest ? restInWorld(p) : clampToStage(p);
      item.x = v.x; item.y = v.y;
      item.el.style.left = v.x+'px'; item.el.style.top = v.y+'px';
    }
    function retireOverflow() {
      if (items.size<maxLooseItems) return;
      const old = [...items.values()].find(item => item.state==='ready' && !heldItems.has(item.id));
      if (old) removeItem(old);
    }
    function createItem(spec, p) {
      retireOverflow();
      const id = ++serial, el = document.createElement('button');
      el.type = 'button'; el.className = 'feed-food';
      el.innerHTML = spec.icon+'<span class="feed-tag" aria-hidden="true"><b>'+spec.name[0]+'</b>'+spec.name.slice(1)+'</span>';
      el.setAttribute('aria-label','Feed or move '+spec.name);
      el.dataset.foodId = String(id);
      itemsRoot.appendChild(el);
      const item = { id, el, spec, name:spec.name, icon:spec.icon, effect:spec.effect, color:spec.color, state:'ready', x:0, y:0, owner:null };
      items.set(id, item); position(item, p); return item;
    }
    function removeItem(item) {
      if (item.state==='consumed') return false;
      item.state = 'consumed'; heldItems.delete(item.id);
      items.delete(item.id); item.el.remove(); return true;
    }
    /* a quick little flight into Munch's mouth, so a tap is visibly a feed */
    function flyToMouth(icon, from) {
      const m = mouthCenter(), s = document.createElement('span');
      s.className = 'feed-fly'; s.textContent = icon; s.style.left = from.x+'px'; s.style.top = from.y+'px';
      itemsRoot.appendChild(s);
      try { s.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:`translate(calc(-50% + ${m.x-from.x}px),calc(-50% + ${m.y-from.y}px)) scale(.35)`}],{duration:300,easing:'ease-in',fill:'forwards'}); } catch (e) {}
      pause(() => s.remove(), 320);
    }
    function reaction(item) {
      const moods = { crunch:['crunch','CRUNCH!','✨',220], bounce:['bounce','BOING!','⭐',390], giggle:['giggle','HEE HEE!','💗',540],
        sour:['sour','OOOH! SOUR!','⚡',510], bubble:['bubble','BUBBLES!','🔵',620], magic:['magic','RAINBOW BURP!','🌈',760] };
      const [mood,label,symbol,freq] = moods[item.effect]||moods.magic;
      setMood(mood,850);
      mon.classList.remove('chomp'); void mon.offsetWidth; mon.classList.add('chomp');
      sparkle(symbol, monsterCenter(), 4);
      tone(freq,.14,'triangle',.15); tone(freq*1.5,.16,'sine',.08,.07);
      pause(() => mon.classList.remove('chomp'), 360);
      return label;
    }
    const tasteSaid = {};
    function feed(item) {
      if (!item || !removeItem(item)) return false;
      stats.fed++;
      totalLabel.textContent = '🍽️ '+stats.fed;
      totalLabel.setAttribute('aria-label', stats.fed+' foods eaten');
      const label = reaction(item);
      if (item.home) homeFed(item);
      const line = item.spec.colour ? wishBite(item.spec) : null;
      const tw=item.spec.taste;
      setCaption(line || (item.spec.colour ? `${label} <small>${item.spec.colour} ${item.name.toLowerCase()}${tw?` · <b>${tw.replace(/!$/,'')}</b>`:''}</small>` : label));
      /* food words: Munch says how it tastes, now and then (never over a wish line) */
      if (tw && !line && !wish && performance.now()-(tasteSaid[item.spec.id]||-1e9) > 15000) { tasteSaid[item.spec.id]=performance.now(); pause(() => say(tw), 500); learn.saw('feed','talk.vocab',tw); }
      return true;
    }
    function mixFood(item) {
      if (!item || !removeItem(item)) return false;
      bowlContents.push(item);
      bowl.classList.add('feed-active');
      bowlCount.textContent = bowlContents.length+' inside';
      setCaption(bowlContents.length===1 ? `<b>1</b> in the bowl. Add <b>1</b> more!` : 'Stir the bowl!');
      tone(490,.12,'triangle',.1);
      if (bowlContents.length>=2) makeRecipe();
      return true;
    }
    function makeRecipe() {
      if (bowlContents.length<2) return;
      const a = bowlContents.shift(), b = bowlContents.shift();
      const sorted = [a.name,b.name].sort(), key = sorted.join('+');
      const name = sorted.join(' + ')+' surprise', isNew = !discoveries.has(key);
      discoveries.add(key); stats.mixed++;
      if (isNew) rewards.discover('feed.'+key, a.icon+b.icon, `${a.name} and ${b.name} make a silly snack!`);
      const bp = centreOf(bowl), w = rectOf(world);
      const item = createItem({ name, icon:a.icon===b.icon?'🍡':'🍧', effect:'magic', color:a.color||b.color||'#FF4F7B' }, { x:bp.x+70, y:Math.max(w.t+60, bp.y-60) });
      position(item, { x:item.x, y:item.y }, true);
      item.el.classList.add('feed-recipe'); item.el.style.setProperty('--recipe-color', b.color||a.color);
      bowlCount.textContent = bowlContents.length ? bowlContents.length+' inside' : '';
      bowl.classList.remove('feed-active');
      setCaption(`${a.icon} + ${b.icon} = ${item.icon} ${isNew?'A NEW RECIPE!':'You made it again!'}`);
      discoveryLabel.textContent = discoveries.size+' silly recipes found';
      sparkle('✨', { x:item.x, y:item.y }, 6);
      tone(523,.15,'sine',.14); tone(784,.2,'sine',.1,.12);
      learn.saw('feed','create.remix',key);
      if (isNew) saveDiscoveries();
    }
    let lastPlanted = null;
    function plantFood(item) {
      if (!item || !removeItem(item)) return false;
      sprouts++; stats.planted++;
      /* what grows is what was planted: plant three apples, get an apple (the last one planted wins in a mix) */
      if (item.spec && INGREDIENTS.includes(item.spec)) lastPlanted = item.spec;
      const k = (sprouts-1)%3+1;
      gardenCount.textContent = k+' of 3';
      garden.classList.remove('feed-grow'); void garden.offsetWidth; garden.classList.add('feed-grow');
      setCaption(k<3 ? `<b>${k}</b> planted. <b>${3-k}</b> more to grow a snack!` : 'LOOK! A SNACK GREW!');
      const r = centreOf(garden);
      sparkle('🌸', r, 4); tone(550,.2,'sine',.12);
      learn.saw('feed','think.cause','plant');
      if (k===3) { const f = lastPlanted || INGREDIENTS[(sprouts/3-1)%INGREDIENTS.length]; const it = createItem(f, { x:r.x, y:r.y-80 }); position(it, { x:it.x, y:it.y }, true); }
      return true;
    }
    function pat(p, client) {
      stats.pats++;
      sparkle(stats.pats%2?'💗':'✨', p, 3);
      setMood(stats.pats%3===0?'giggle':'bounce',600);
      setCaption(stats.pats%3===0 ? 'MUNCH IS TICKLISH!' : wish ? wishWords(wish).replace('I want','Munch wants') : 'HELLO, MUNCH!');
      tone(460+(stats.pats%4)*70,.11,'sine',.08);
      look(client.x, client.y);
    }
    function stir() {
      bowl.classList.remove('feed-stirring'); void bowl.offsetWidth; bowl.classList.add('feed-stirring');
      pause(() => bowl.classList.remove('feed-stirring'),480);
      if (bowlContents.length>=2) { makeRecipe(); return; }
      setCaption(bowlContents.length ? 'ADD ONE MORE TREAT!' : 'DRAG TWO TREATS INTO THE BOWL!');
      tone(390,.1,'triangle',.09);
    }
    function grow() {
      garden.classList.remove('feed-grow'); void garden.offsetWidth; garden.classList.add('feed-grow');
      sparkle('🌱', centreOf(garden), 3);
      setCaption('DRAG A SNACK HERE TO PLANT IT!');
      tone(340,.1,'sine',.08);
    }
    function saveDiscoveries() {
      try { localStorage.setItem('wb-feed-recipes-v2', JSON.stringify([...discoveries].slice(0,200))); } catch (err) {}
    }
    try {
      const prior = JSON.parse(localStorage.getItem('wb-feed-recipes-v2')||'[]');
      if (Array.isArray(prior)) prior.filter(x => typeof x==='string' && x.length<120).slice(0,200).forEach(x => discoveries.add(x));
    } catch (err) {}
    if (discoveries.size) discoveryLabel.textContent = discoveries.size+' silly recipes found';

    /* ---------- touch: every finger carries its own food ---------- */
    function startDrag(e, item, fromSource) {
      if (!item || item.state!=='ready' || item.owner!==null) return;
      e.preventDefault();
      const point = local(e);
      /* on a touch screen the food rides just above the fingertip, so the child can see what they are carrying */
      const lift = e.pointerType==='touch' || e.pointerType==='pen' ? LIFT : 0;
      const offset = fromSource ? { x:0, y:-lift } : { x:item.x-point.x, y:item.y-point.y-lift };
      item.owner = e.pointerId; item.state = 'held'; heldItems.add(item.id);
      item.el.classList.add('feed-held');
      pointerActions.set(e.pointerId, { id:e.pointerId, item, start:point, last:point, offset, moved:false, home:{ x:item.x, y:item.y }, fromSource, near:false });
      position(item, { x:point.x+offset.x, y:point.y+offset.y });
      if (pointerActions.size>stats.simultaneous) stats.simultaneous = pointerActions.size;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      look(e.clientX, e.clientY);
      say(item.name+'.'); learn.saw('feed','talk.vocab',item.name);
    }
    function updateHungry() { mon.classList.toggle('hungry', [...pointerActions.values()].some(a => a.near)); }
    function finishDrag(e, cancelled) {
      const action = pointerActions.get(e.pointerId);
      if (!action) return;
      pointerActions.delete(e.pointerId);
      const item = action.item;
      updateHungry();
      if (item.state!=='held' || item.owner!==e.pointerId) return;
      item.owner = null; item.el.classList.remove('feed-held'); heldItems.delete(item.id); item.state = 'ready';
      if (cancelled) { if (action.fromSource) removeItem(item); else position(item, action.home, true); return; }
      /* a tap: the food flies into Munch's mouth */
      if (!action.moved) { flyToMouth(item.icon, { x:item.x, y:item.y }); feed(item); return; }
      const p = { x:item.x, y:item.y };                 /* judged where the food is, which is what the child sees */
      if (inside(p, bowl, 14)) { mixFood(item); return; }
      if (inside(p, garden, 14)) { plantFood(item); return; }
      if (inside(p, mon, 24)) { feed(item); return; }
      position(item, p, true);
      tone(370,.1,'sine',.07);
      setCaption(`${item.icon} Drag it to Munch, or into the bowl!`);
    }
    g.listen(stage,'pointerdown',e => {
      if (e.button!==undefined && e.button!==0) return;
      const source = e.target.closest('.feed-source');
      if (source) {
        const spec = BY_ID.get(source.dataset.ingredient); if (!spec) return;
        startDrag(e, createItem(spec, local(e)), true);
        return;
      }
      const plot = e.target.closest('.feed-plot');
      if (plot) { e.preventDefault(); tapPlot(+plot.dataset.slot); return; }
      const food = e.target.closest('.feed-food');
      if (food) { const item = items.get(Number(food.dataset.foodId)); if (item) startDrag(e, item, false); return; }
      if (e.target.closest('#mon')) { e.preventDefault(); pat(local(e), { x:e.clientX, y:e.clientY }); return; }
      if (e.target.closest('#feed-bowl')) { e.preventDefault(); stir(); return; }
      if (e.target.closest('#feed-garden')) { e.preventDefault(); grow(); }
    });
    g.listen(stage,'pointermove',e => {
      const a = pointerActions.get(e.pointerId);
      if (!a) { if (!pointerActions.size && e.target.closest('#feed-world')) look(e.clientX, e.clientY); return; }
      const p = local(e);
      if (Math.hypot(p.x-a.start.x, p.y-a.start.y)>10) a.moved = true;
      a.last = p;
      position(a.item, { x:p.x+a.offset.x, y:p.y+a.offset.y });
      /* Munch opens wide when a food comes close */
      const near = inside({ x:a.item.x, y:a.item.y }, mon, 60);
      if (near!==a.near) { a.near = near; updateHungry(); }
      look(e.clientX, e.clientY);
    });
    g.listen(stage,'pointerup',e => finishDrag(e,false));
    g.listen(stage,'pointercancel',e => finishDrag(e,true));
    g.listen(stage,'lostpointercapture',e => finishDrag(e,true));
    /* keyboard and switch access: Enter/Space on a shelf food or a loose food feeds it */
    g.listen(stage,'click',e => {
      if (e.detail!==0) return;
      const source = e.target.closest('.feed-source');
      if (source) { const spec = BY_ID.get(source.dataset.ingredient); if (spec) { const it = createItem(spec, centreOf(source)); flyToMouth(spec.icon, centreOf(source)); feed(it); } }
      else if (e.target.closest('.feed-food')) { const item = items.get(Number(e.target.closest('.feed-food').dataset.foodId)); if (item) feed(item); }
      else if (e.target.closest('#mon')) pat(monsterCenter(), center(mon));
      else if (e.target.closest('#feed-bowl')) stir();
      else if (e.target.closest('#feed-garden')) grow();
      else if (e.target.closest('.feed-plot')) tapPlot(+e.target.closest('.feed-plot').dataset.slot);
    });
    g.listen(window,'resize',() => { for (const item of items.values()) if (item.state==='ready') position(item, { x:item.x, y:item.y }, true); });
    g.onEnd(() => {
      pointerActions.clear(); heldItems.clear();
      for (const item of items.values()) { item.owner = null; item.el.remove(); }
      items.clear(); bowlContents.length = 0;
    });

    /* ---------- Munch's patch: seeds from finished wishes grow over days, kept per child ---------- */
    const PATCH = 'feed.garden', PLOTS = 4, patchEl = $('#feed-patch'), plotEls = [...patchEl.querySelectorAll('.feed-plot')];
    let rainBoost = false, patchSig = '', lastPlotTalk = -1e9;
    const keysNow = () => { try { const a = players.active; return a.length ? a.map(k => players.learnKey(k)) : ['wb-learn-v1']; } catch (e) { return ['wb-learn-v1']; } };
    const listFor = key => { try { return ((learn.dataFor(key)||{}).firsts||{})[PATCH] || []; } catch (e) { return []; } };
    /* the garden shown is the first child's; everything planted or picked is written for every child playing */
    const mainList = () => listFor(keysNow()[0]);
    const nowMin = () => Math.floor(Date.now()/60000);
    const dayOf = min => { const d = new Date(min*60000); return d.getFullYear()*500 + d.getMonth()*40 + d.getDate(); };
    /* events: p<n>.<plot>.<food>.<minute> (planted) and h<n> (picked); replayed in order */
    function readPatch(key) {
      const plots = Array(PLOTS).fill(null);
      for (const id of (key ? listFor(key) : mainList())) {
        let m = /^p(\d+)\.(\d)\.([a-z]+)\.(\d+)$/.exec(id);
        if (m) { if (+m[2]<PLOTS && BY_ID.has(m[3])) plots[+m[2]] = { n:+m[1], food:BY_ID.get(m[3]), min:+m[4] }; continue; }
        m = /^h(\d+)$/.exec(id);
        if (m) { const i = plots.findIndex(p => p && p.n===+m[1]); if (i>=0) plots[i] = null; }
      }
      return plots;
    }
    /* 1 = sprout, 2 = bud (after 3 minutes, or rain), 3 = ripe (the next day or later) */
    const stageOf = p => dayOf(nowMin())>dayOf(p.min) ? 3 : (nowMin()-p.min>=3 || rainBoost) ? 2 : 1;
    function drawPatch(force, fresh) {
      const plots = readPatch(), sig = plots.map(p => p ? p.n+':'+stageOf(p) : '-').join(',');
      if (!force && sig===patchSig) return plots; patchSig = sig;
      plots.forEach((p,i) => {
        const el = plotEls[i], plant = el.querySelector('.feed-plant'), st = p ? stageOf(p) : 0;
        el.dataset.stage = st;
        el.setAttribute('aria-label', !p ? 'Empty garden plot' : st===3 ? p.food.name+' is ready to pick' : p.food.name+' is growing');
        plant.innerHTML = !p ? '' : '<i class="feed-stem"></i><i class="feed-leaf l"></i><i class="feed-leaf r"></i>' +
          (st===2 ? '<i class="feed-bud">🌼</i>' : st===3 ? '<i class="feed-fruit">'+p.food.icon+'</i>' : '');
        if (fresh===i) { el.classList.remove('feed-planted'); void el.offsetWidth; el.classList.add('feed-planted'); }
      });
      return plots;
    }
    function nextN() { let mx = 0; for (const k of keysNow()) for (const id of listFor(k)) { const m = /^p(\d+)\./.exec(id); if (m) mx = Math.max(mx, +m[1]); } return mx+1; }
    /* a finished wish gives a seed of the food Munch asked for; it flies from Munch into the first plot that is empty for
       every child playing (the seed is written for all of them, so it must never land on another child's plant); with no
       such plot there is simply no seed this time and nothing anyone grew is touched */
    function freePlot() {
      const gardens = keysNow().map(k => readPatch(k));
      for (let i = 0; i<PLOTS; i++) if (gardens.every(pl => !pl[i])) return i;
      return -1;
    }
    function giveSeed(w) {
      const f = w.food || w.lastFood; if (!f || !BY_ID.has(f.id)) return false;
      const slot = freePlot(); if (slot<0) return false;
      const n = nextN(); learn.firsts(PATCH).add('p'+n+'.'+slot+'.'+f.id+'.'+nowMin());
      const from = monsterCenter(), to = centreOf(plotEls[slot]), s = document.createElement('span');
      s.className = 'feed-seed'; s.innerHTML = '<i>'+f.icon+'</i>'; s.style.left = from.x+'px'; s.style.top = from.y+'px'; itemsRoot.appendChild(s);
      try { s.animate([{ transform:'translate(-50%,-50%) scale(.4) rotate(0)' }, { transform:`translate(calc(-50% + ${(to.x-from.x)/2}px),calc(-50% + ${Math.min(0,to.y-from.y)/2-90}px)) scale(1.2) rotate(200deg)` },
        { transform:`translate(calc(-50% + ${to.x-from.x}px),calc(-50% + ${to.y-from.y}px)) scale(.7) rotate(360deg)` }], { duration:900, easing:'ease-in-out', fill:'forwards' }); } catch (e) {}
      whoosh(false);
      pause(() => { s.remove(); drawPatch(true, slot); sparkle('🌱', to, 3); thud(); tone(660,.12,'sine',.08,.08); setCaption(`${f.icon} A seed for the garden!`); say('A seed for our garden!');
        learn.saw('feed','think.cause','seed'); }, 1300);
      return true;
    }
    function tapPlot(i) {
      const p = readPatch()[i], el = plotEls[i], c = centreOf(el), now = performance.now();
      el.classList.remove('feed-wiggle'); void el.offsetWidth; el.classList.add('feed-wiggle');
      if (!p) { squish(); sparkle('🟤', c, 2); setCaption('Help Munch and he gives you a seed!'); if (now-lastPlotTalk>9000) { lastPlotTalk = now; say('Help Munch and he gives you a seed!'); } return; }
      const st = stageOf(p);
      if (st<3) { sparkle('💧', { x:c.x, y:c.y-20 }, 4); noise(.4,2400,.8,.05,0,1400); tone(520+st*90,.12,'sine',.07,.15);
        setCaption(`${p.food.icon} 💧🌱`); learn.played('feed','think.cause','water');
        if (now-lastPlotTalk>9000) { lastPlotTalk = now; say('Grow, little plant!'); } return; }
      /* ripe: pick it! It pops out as a food the children grew themselves */
      learn.firsts(PATCH).add('h'+p.n);
      drawPatch(true);
      const it = createItem(p.food, { x:c.x, y:c.y-40 }); it.home = true; it.el.classList.add('feed-homegrown'); position(it, { x:it.x, y:it.y-30 }, true);
      sparkle('✨', c, 6); boing(); [523,659,784].forEach((f,k) => tone(f,.18,'triangle',.1,k*.08));
      setCaption(`🌱 ➜ ${p.food.icon} <b>${p.food.name}</b>!`); say('Look! It grew!');
      learn.saw('feed','think.cause','grew');
      rewards.discover('feed.grew','🌻','Seeds grow into food!');
    }
    /* Munch loves food the children grew */
    function homeFed(item) {
      pause(() => { setMood('giggle', 1200); sparkle('🌟', monsterCenter(), 6); fanfare(); say('My favourite!'); addStar(); }, 350);
    }
    /* coming back to a garden that grew overnight */
    function patchHello() {
      const ripe = drawPatch(true).filter(p => p && stageOf(p)===3);
      if (!ripe.length) return false;
      pause(() => { plotEls.forEach(el => { if (el.dataset.stage==='3') { el.classList.remove('feed-wiggle'); void el.offsetWidth; el.classList.add('feed-wiggle'); } });
        sparkle('✨', centreOf(patchEl), 5); chime(3); setCaption(ripe.map(p => p.food.icon).join(' ')+' 👆'); say('Look! Our garden grew!'); }, 1100);
      return true;
    }

    /* ---------- surprises: every so often something lovely happens in Munch's world (never a task, never in the way) ---------- */
    let lastTouch = performance.now(), lastSurprise = performance.now(), surprises = 0;
    g.listen(stage,'pointerdown',() => { lastTouch = performance.now(); }, { capture:true });
    const evEl = (cls, icon, label) => { const b = document.createElement('button'); b.type='button'; b.className = 'feed-ev ' + cls; b.textContent = icon; b.setAttribute('aria-label', label); world.appendChild(b); return b; };
    function rainGrow() {
      sprouts++; const k = (sprouts-1)%3+1; gardenCount.textContent = k+' of 3';
      garden.classList.remove('feed-grow'); void garden.offsetWidth; garden.classList.add('feed-grow');
      const r = centreOf(garden); sparkle('🌱', r, 3);
      if (k===3) { const f = lastPlanted || INGREDIENTS[(sprouts/3-1)%INGREDIENTS.length]; const it = createItem(f, { x:r.x, y:r.y-80 }); position(it, { x:it.x, y:it.y }, true); }
    }
    function surprise(kind) {
      surprises++; lastSurprise = performance.now();
      kind = kind || pick(['butterfly','rain','balloon','bird','sneeze','butterfly','balloon']);
      const w = rectOf(world), m = rectOf(mon), wl = w.l, wt = w.t;
      if (kind==='butterfly') {
        const b = evEl('feed-bfly','🦋','Butterfly'); b.style.top = (w.h*(.12+Math.random()*.25))+'px';
        b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (b.dataset.land) return; b.dataset.land = 1;
          const st = getComputedStyle(b), x0 = b.offsetLeft, y0 = b.offsetTop; b.style.animation = 'none'; b.style.left = x0+'px'; b.style.top = y0+'px'; void b.offsetWidth;
          b.classList.add('landed'); b.style.left = (m.l-wl+m.w*.72)+'px'; b.style.top = (m.t-wt-10)+'px';
          setMood('giggle', 1400); setCaption('A BUTTERFLY LANDED ON MUNCH!'); say('A butterfly!'); tone(880,.1,'sine',.08); tone(1175,.12,'sine',.07,.1);
          learn.saw('feed','talk.vocab','butterfly'); pause(() => b.remove(), 4200); });
        pause(() => { if (!b.dataset.land) b.remove(); }, 9500);
      }
      if (kind==='rain') {
        const g0 = rectOf(garden), c = evEl('feed-rain','🌧️','Rain cloud'); c.style.left = (g0.l-wl+g0.w/2-40)+'px'; c.style.top = '6px';
        for (let i=0;i<10;i++) { const d = document.createElement('i'); d.className='feed-drop'; d.style.left = (10+i*7)+'px'; d.style.animationDelay = (i*.13)+'s'; c.appendChild(d); }
        setCaption('RAIN! THE GARDEN IS DRINKING.'); noise(2.4,1800,.6,.05,0,1200);
        pause(() => { rainGrow(); rainBoost = true; drawPatch(true); say('Rain helps the garden grow!'); learn.saw('feed','think.cause','rain');
          const rb = evEl('feed-rainbow','🌈','Rainbow'); rb.style.left = (g0.l-wl+g0.w/2-50)+'px'; rb.style.top = '10px'; pause(() => rb.remove(), 3500); }, 2600);
        pause(() => c.remove(), 3200);
      }
      if (kind==='balloon') {
        const b = evEl('feed-balloon','🎈','Balloon'); b.style.left = (w.w*(.1+Math.random()*.8))+'px';
        b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); const r = b.getBoundingClientRect(), s = bounds();
          pop(); burst(r.left+r.width/2, r.top+r.height/2, 30); const f = pick(INGREDIENTS); const it = createItem(f, { x:r.left-s.left+r.width/2, y:r.top-s.top+r.height/2 });
          position(it, restInWorld({ x:it.x, y:it.y+40 }), true); setCaption(`POP! A ${f.name.toUpperCase()} FELL OUT!`); say(f.name+'.'); b.remove(); });
        pause(() => b.remove(), 8500);
      }
      if (kind==='bird') {
        const b = evEl('feed-bird','🐦','Bird'); b.style.left = (m.l-wl+m.w*.2)+'px'; b.style.top = (m.t-wt-26)+'px';
        for (let i=0;i<3;i++) pause(() => { tone(2200,.06,'sine',.06,0,2800); tone(2600,.05,'sine',.05,.08,3200); }, 600+i*500);
        setMood('bounce', 900); setCaption('TWEET TWEET! A BIRD SAYS HELLO.'); pause(() => b.classList.add('away'), 2600); pause(() => b.remove(), 3600);
      }
      if (kind==='sneeze') {
        setCaption('AH... AH...'); setMood('sour', 900);
        pause(() => { setMood('giggle', 900); setCaption('ACHOO! BLESS YOU, MUNCH!'); noise(.35,900,.8,.18,0,300); sparkle('💨', mouthCenter(), 4); say('Bless you!'); }, 1000);
      }
    }
    const surpriseCheck = () => { const now = performance.now(); drawPatch();
      if (now-lastTouch < 60000 && now-lastSurprise > 36000 + Math.random()*20000 && !heldItems.size) surprise();
      g.later(surpriseCheck, 4000); };
    g.later(surpriseCheck, 4000);
    g.hint = () => ({ from: stage.querySelector('.feed-source'), to: mon });
    newWish(patchHello() ? 3800 : 1800);

    GAMES.feed._debug = {
      get patch(){ return readPatch().map((p,i) => p && { food:p.food.id, stage:stageOf(p) }); }, giveSeed: (food) => giveSeed({ food:BY_ID.get(food) }), tapPlot: i => tapPlot(i),
      /* tests: pretend a plot was planted some minutes ago */
      agePlot(i, minutes){ const p = readPatch()[i]; if (!p) return false; const l = mainList(), k = l.findIndex(x => x.startsWith('p'+p.n+'.')); const parts = l[k].split('.'); parts[3] = String(+parts[3]-minutes); l[k] = parts.join('.'); drawPatch(true); return true; },
      get fed(){return stats.fed}, get mixed(){return stats.mixed}, get planted(){return stats.planted}, get pats(){return stats.pats},
      get simultaneous(){return stats.simultaneous}, get activePointers(){return pointerActions.size}, get looseFood(){return items.size},
      get recipes(){return discoveries.size}, get bowlItems(){return bowlContents.length}, get mood(){return monsterMood},
      get wish(){return wish && { kind:wish.kind, food:wish.food&&wish.food.id, colour:wish.colour, letter:wish.letter, need:wish.need, got:wish.got, a:wish.a, b:wish.b }},
      get wishes(){return stats.wishes}, surprise, get surprises(){return surprises},
      /* where a food is drawn, in page coordinates (tests check it sits under the finger) */
      foodAt(id){ const it = items.get(id) || [...items.values()].find(x => x.state==='held'); if (!it) return null; const r = bounds(); return { x:it.x+r.left, y:it.y+r.top, held:it.state==='held' }; },
      sampleWish(){ const w = pickWish(); return { kind:w.kind, need:w.need }; },
      /* tests: set the next wish directly */
      setWish(w){ clearTimeout(wishT); wishT = 0; const f = w.food && BY_ID.get(w.food); wish = { got:0, misses:0, skill:'math.count', ...w, food:f||null }; if (wish.kind==='add') wish.need = wish.a+wish.b; drawWish(); }
    };
  }
});
