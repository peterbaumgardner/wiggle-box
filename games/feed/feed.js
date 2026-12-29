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

    /* the pictures (art-src/feed/): pic() is a small food picture for a line of text; everything in the diner itself is
       drawn on the canvas (see "the diner" below), under see-through buttons that keep the touch targets big and simple */
    const pic = (f, px) => art.html('feed', 'f-'+f.id, px || 30, 'feed-pic') || f.name;
    stage.innerHTML = '<div class="feed feed-v2"><canvas class="feed-cv" id="feed-cv" aria-hidden="true"></canvas>' +
      '<div class="feed-head"><div class="feed-caption" id="feed-caption" aria-live="polite">Give Munch a snack!</div></div>' +
      '<div class="feed-world" id="feed-world">' +
        '<div class="feed-wish" id="feed-wish" aria-live="polite" hidden><div class="feed-wish-text" id="feed-wish-text"></div><div class="feed-wish-dots" id="feed-wish-dots"></div></div>' +
        '<div class="monster" id="mon" role="button" tabindex="0" aria-label="Tickle Munch"></div>' +
        '<div class="feed-patch" id="feed-patch" aria-label="Munch\'s garden">' +
          [0,1,2,3].map(i => '<button type="button" class="feed-plot" data-slot="'+i+'" aria-label="Garden plot"></button>').join('') + '</div>' +
        '<div class="feed-station feed-bowl" id="feed-bowl" role="button" tabindex="0" aria-label="Mixing bowl, tap to stir"><span id="feed-bowl-count" class="feed-count"></span></div>' +
        '<div class="feed-station feed-garden" id="feed-garden" role="button" tabindex="0" aria-label="Garden, tap to grow"><span class="feed-garden-count" id="feed-garden-count"></span></div>' +
      '</div>' +
      '<div class="feed-shelf" aria-label="Pick food to feed or combine">' +
        INGREDIENTS.map(food => '<button type="button" class="feed-source" data-ingredient="' + food.id + '" aria-label="' + food.name + '" title="' + food.name + '"></button>').join('') +
      '</div><div class="feed-foot"><span id="feed-discoveries" aria-live="polite">Try mixing two foods!</span><span id="feed-total" aria-label="Foods eaten">' + art.html('feed','fork',22) + ' <b>0</b></span></div>' +
      /* food floats above everything, so a food can be dragged from the counter to anywhere */
      '<div class="feed-items" id="feed-items" aria-label="Food in play"></div>' +
    '</div>';

    const $ = q => stage.querySelector(q);
    const mon = $('#mon'), world = $('#feed-world'), bowl = $('#feed-bowl'), garden = $('#feed-garden');
    const itemsRoot = $('#feed-items'), caption = $('#feed-caption'), discoveryLabel = $('#feed-discoveries');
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
    const mouthCenter = () => mouthOf(munch);
    const setCaption = message => { caption.innerHTML = message; };
    const pause = (fn,ms) => g.later(fn,ms);

    /* everyone in the diner looks at the finger (page coordinates) */
    function look(x,y) { const r = bounds(); eyesOn = { x:x-r.left, y:y-r.top, t:140 }; }
    function setMood(mood, duration=650) {
      const id = ++reactionSerial;
      monsterMood = mood; mon.dataset.mood = mood; mon.classList.add('feed-reacting');
      pause(() => { if (id!==reactionSerial) return; monsterMood = 'happy'; mon.dataset.mood = 'happy'; mon.classList.remove('feed-reacting'); }, duration);
    }
    /* little pictures that fly out of something: name is a particle picture (p-star, p-heart...) */
    function sparkle(name, origin, count=4, size=34) {
      for (let i=0;i<count;i++) puffs.add({ key:'feed', name, x:origin.x+(Math.random()-.5)*40, y:origin.y+(Math.random()-.5)*20, vx:(i-(count-1)/2)*2.2+(Math.random()-.5)*2, vy:-4-Math.random()*4, g:.16, life:48+Math.random()*20, size:size*(.7+Math.random()*.6), vr:(Math.random()-.5)*.16 });
    }

    /* ---------- the diner: everything the children see behind the buttons is drawn here (pictures from art-src/feed/) ----------
       Order: wall (still, kept in an off-screen canvas), wall things, monsters, counter (still), things on the counter,
       food on the plates, toys, food being eaten, particles. All positions are stage coordinates, like the food. */
    const cv = $('#feed-cv'), ctx = cv.getContext && cv.getContext('2d'), puffs = art.puffs(220), calm = calmMotion();
    let L = null, tick = 0, eyesOn = null, lastTouch = 0, sky = pick(['day','dusk','night','day']), neon = true, tune = 0, bored = 0;
    const sprW = n => art.size('feed', n), D = (n,x,y,w,o) => art.draw(ctx, 'feed', n, x, y, w, o);
    const FOOD = () => { const r = bounds(); return Math.round(clamp(Math.min((r.width||900)*.085, (r.height||600)*.15), 54, 104)); };
    const BG = {}; for (const n of ['wall','counter','edge']) { const im = new Image(); im.addEventListener('load', () => { L = null; }); im.src = 'games/feed/art/bg-'+n+'.webp'; BG[n] = im; }
    const offscreen = (w,h) => { const c = document.createElement('canvas'); c.width = Math.max(1,Math.round(w)); c.height = Math.max(1,Math.round(h)); return c; };
    /* a picture in another colour. 'color' keeps the light and dark of the fur; 'multiply' paints a white thing */
    const tints = new Map();
    function tinted(name, color, mode) {
      const k = name+color; if (tints.has(k)) return tints.get(k);
      const [w,h] = sprW(name), c = offscreen(w,h), x = c.getContext('2d'); if (!x || w<2) return null;
      const put = () => art.draw(x, 'feed', name, w/2, h/2, w);
      put(); x.globalCompositeOperation = mode||'color'; x.fillStyle = color; x.fillRect(0,0,w,h); x.globalCompositeOperation = 'destination-in'; put();
      if (tints.size>40) tints.delete(tints.keys().next().value);
      tints.set(k, c); return c;
    }
    /* what comes out of the mixer shows what went in: a two-colour shake, a sundae or a rainbow of fruit on a stick */
    const treats = new Map(), COL = s => s.color||'#ff7fc8', leafOf = s => s.id ? s : s.from ? leafOf(s.from[0]) : null;
    function treatPic(spec) {
      const [a,b] = spec.from, k = spec.name; if (treats.has(k)) return treats.get(k);
      const c = offscreen(200,250), x = c.getContext('2d'); if (!x) return c;
      const T = (n,cx,cy,w,col,r) => { const t = tinted(n,col,'multiply'); if (!t) return; x.save(); x.translate(cx,cy); x.rotate(r||0); x.drawImage(t,-w/2,-w/2*t.height/t.width,w,w*t.height/t.width); x.restore(); };
      const F = (s,cx,cy,w,r) => { const f = leafOf(s); if (f) art.draw(x,'feed','f-'+f.id,cx,cy,w,{rot:r||0}); }, ids = [leafOf(a),leafOf(b)].map(f => f && f.id);
      if (ids.some(i => i==='cookie'||i==='cake')) {          /* a sundae */
        T('scoop',66,104,96,COL(a),-.15); T('scoop',134,104,96,COL(b),.15); T('scoop',100,72,92,'#fff4df'); F(a,64,42,62,-.4); F(b,138,42,62,.4); art.draw(x,'feed','sundae-dish',100,176,184);
      } else if (ids.some(i => i==='carrot'||i==='corn')) {    /* on a stick */
        x.save(); x.translate(100,125); x.rotate(.42); x.fillStyle = '#c98a4a'; x.fillRect(-5,-122,10,244); x.restore();
        F(a,142,48,84,.2); F(b,114,104,84,-.3); F(a,86,158,84,.4); F(b,60,208,76,0);
      } else {                                                   /* a tall milkshake */
        T('shake-milk',100,128,164,COL(a)); T('shake-swirl',100,128,164,COL(b)); art.draw(x,'feed','shake-glass',100,128,164); F(a,62,40,66,-.35); F(b,112,34,66,.3);
      }
      treats.set(k,c); return c;
    }
    /* a food as something to put on the page */
    function foodPic(spec, px) { if (spec.id) return art.el('feed','f-'+spec.id,px); const t = treatPic(spec), c = offscreen(200,250), x = c.getContext('2d'); if (x) x.drawImage(t,0,0); c.className = 'feed-treat'; c.style.width = px*1.15+'px'; c.style.height = px*1.44+'px'; return c; }
    const tiny = s => { const f = leafOf(s); return f ? pic(f) : ''; };
    /* a food with n bites out of it */
    const bitten = new Map();
    function bittenPic(spec, n) {
      const k = spec.name+n; if (bitten.has(k)) return bitten.get(k);
      const src = spec.id ? null : treatPic(spec), [w,h] = spec.id ? sprW('f-'+spec.id) : [200,250], c = offscreen(w,h), x = c.getContext('2d'); if (!x || w<2) return null;
      if (src) x.drawImage(src,0,0); else art.draw(x,'feed','f-'+spec.id,w/2,h/2,w);
      x.globalCompositeOperation = 'destination-out'; x.beginPath();
      for (let i=0;i<n;i++) for (let j=0;j<4;j++) { const a = -.5+j*.42, bx = w*(.98-i*.34), by = h*(.2+i*.28); const px = bx+Math.cos(a+1.4)*w*.17-j*w*.03, py = by+j*h*.13; x.moveTo(px+w*.15,py); x.arc(px,py,w*.15,0,7); }
      x.fill(); if (bitten.size>60) bitten.clear(); bitten.set(k,c); return c;
    }

    /* the monsters. Numbers are places on their pictures: eyes [x, y, radius], mouth [x, y], mw = mouth size */
    const KINDS = {
      munch:{ w:760,h:880,eyes:[[290,318,86],[474,308,74]],mouth:[382,545],mw:.95,hat:[380,150,380],face:[384,322,470],neck:[382,700] },
      noodle:{ w:400,h:860,tall:1.0,eyes:[[158,206,46],[248,196,56]],mouth:[200,476],mw:.7,hat:[200,120,230],face:[202,204,230],neck:[200,560] },
      dot:{ w:400,h:420,tall:.5,eyes:[[200,208,92]],mouth:[200,338],mw:.62,hat:[200,110,220],face:[200,210,250],neck:[200,390] },
      blink:{ w:600,h:620,tall:.7,eyes:[[300,206,64],[190,240,46],[412,232,50],[232,146,34],[374,138,36]],mouth:[300,370],mw:.62,big:true,hat:[300,120,270],face:[300,214,320],neck:[300,480] },
      mop:{ w:460,h:640,tall:.78,eyes:[[172,236,50],[292,232,54]],mouth:[232,360],mw:.8,fringe:true,hat:[230,84,250],face:[232,236,290],neck:[230,460] } };
    const newMonster = kind => ({ kind, K:KINDS[kind], x:0, y:0, s:1, sp:art.spring(.16,.84), sway:Math.random()*9, blink:60+rint(0,160), chew:0, open:0, joy:0, hop:0, sniff:0, burp:0, wave:0, puff:0, full:0, tint:null, tintT:0, ex:0, ey:0, wear:{}, sauce:null, silly:0, hungry:0 });
    const munch = newMonster('munch'); let guests = [null,null], nextGuest = [0,240], lastKind = '';
    const everyone = f => { f(munch); guests.forEach(q => q && f(q)); };
    const HATS = ['chef','party'], WEAR = { chef:'hat', party:'hat', glasses:'face', bow:'neck' };
    function seatGuest(i, kind) {
      const here = guests.map(q => q && q.kind); kind = kind || pick(['noodle','dot','blink','mop'].filter(k => !here.includes(k) && k!==lastKind)); lastKind = kind;
      const q = newMonster(kind); q.seat = i; q.in = 0; q.want = pick(INGREDIENTS); q.fedN = 0; q.t = 0;
      if (Math.random()<.45) { const h = pick(['party','bow','chef']); if (!toys.some(t => t.name===h)) q.wear[WEAR[h]] = h; }
      guests[i] = q; return q;
    }
    const mouthOf = m => ({ x:m.x+(m.K.mouth[0]-m.K.w/2)*m.s, y:m.y+(m.K.mouth[1]-m.K.h)*m.s });
    function guestAt(p) { for (const q of guests) if (q && q.in>.6 && !q.bye) { const w = q.K.w*q.s*.46, h = q.K.h*q.s; if (Math.abs(p.x-q.x)<w && p.y>q.y-h*.98 && p.y<L.cy+14 && Math.abs(p.x-munch.x)>munch.K.w*munch.s*.36) return q; } return null; }
    function tickleGuest(q) {
      q.silly = 70; q.hop = 1; q.joy = 60; sparkle('p-heart', mouthOf(q), 2);
      ({ noodle:() => { tone(300,.4,'sine',.14,0,900); }, dot:() => { boing(); }, blink:() => { [0,1,2,3,4].forEach(i => tone(700+i*110,.06,'sine',.08,i*.06)); }, mop:() => { tone(240,.2,'triangle',.14,0,480); tone(520,.2,'sine',.1,.18,380); } })[q.kind]();
    }
    function guestEats(q, item) {
      const at = { x:item.x, y:item.y }; if (!removeItem(item)) return;
      stats.fed++; stats.guests = (stats.guests||0)+1; showTotal(); eatShow(q, item.spec, at, item.sauce); q.fedN++;
      const right = q.want && item.spec.id===q.want.id; q.tint = item.color; q.tintT = 300;
      setCaption(item.spec.id ? `${pic(item.spec)} <b>${item.name}</b>!` : `${tiny(item.spec)} <b>Yum!</b>`);
      pause(() => { if (!guests.includes(q)) return; q.joy = 120; q.hop = 1; sparkle('p-heart', mouthOf(q), right?8:3);
        if (right) { q.want = null; [523,659,784].forEach((f,i) => tone(f,.16,'triangle',.11,i*.08)); sparkle('p-star', mouthOf(q), 5); q.leave = 260; everyone(m => { m.joy = Math.max(m.joy,60); }); }
        else if (q.fedN>=4) q.leave = 200; }, 900);
    }
    /* ding! the next friend comes in; with every seat taken they all dance */
    function ringBell() {
      tone(1568,.7,'sine',.16); tone(3136,.35,'sine',.05); L.hop.bell = 1; const i = guests.findIndex(q => !q);
      if (i>=0 && i<L.seats.length) { seatGuest(i); return; }
      everyone(m => { m.hop = 1; m.joy = 50; }); const q = guests.find(q => q && !q.leave && !q.bye); if (q) q.leave = 40;
    }

    /* ---------- food in the air and in mouths ---------- */
    const flights = [];
    function eatShow(m, spec, from, sauce) { flights.push({ kind:'eat', m, spec, from, t:0, n:74, sauce }); m.open = 26; }
    function munchAte(item) {
      munch.full++; munch.tint = item.color||'#ff7fc8'; munch.tintT = 460; munch.rain = item.effect==='magic'||item.sauce ? 300 : 0;
      if (munch.full%5===0 || munch.rain) pause(() => { munch.burp = 60; munch.hop = 1; tone(150,.5,'triangle',.25,0,70); noise(.35,240,1,.12); flights.push({ kind:'burp', t:0, n:170, from:mouthCenter(), dir:Math.random()<.5?-1:1 }); }, 1250);
    }
    function sneezeBlow() {
      const m = mouthCenter(); for (let i=0;i<14;i++) puffs.add({ key:'feed', name:'p-puff', x:m.x, y:m.y, vx:(Math.random()-.5)*20, vy:Math.random()*5-1, life:46, size:20, grow:1.4, vr:.05, drag:.93 });
      munch.hop = 1; munch.sneeze = 24; everyone(q => { if (q!==munch) { q.lean = (q.x<munch.x?-1:1)*.4; q.hop = 1; } });
      for (const it of items.values()) if (it.state==='ready') position(it, { x:it.x+(it.x<m.x?-1:1)*rint(60,170), y:it.y-rint(0,60) }, true);
      napkinsFly(3);
    }

    /* ---------- the mixer and the window box ---------- */
    const mixer = { spin:0, layers:[], sp:art.spring() }, planter = { sp:art.spring(.2,.8) };
    function mixerIn(item) { mixer.layers.push(COL(item.spec)); mixer.spin = 24; mixer.sp.kick(.1); const c = centreOf(bowl); for (let i=0;i<7;i++) crumb(c.x, c.y-20, COL(item.spec)); }
    function mixerOut() { mixer.spin = 70; pause(() => { mixer.layers.length = 0; if (bowlContents[0]) mixer.layers.push(COL(bowlContents[0].spec)); }, 900); mixer.sp.kick(.16); whoosh(true); }
    const planterHop = () => planter.sp.kick(.13);
    const crumb = (x,y,color) => puffs.add({ x, y, vx:(Math.random()-.5)*7, vy:-2-Math.random()*4, g:.3, life:40, size:4+Math.random()*7, color });
    const plotLook = [0,1,2,3].map(() => ({ stage:0, food:null })), plotHop = [0,0,0,0], plotSp = plotHop.map(() => art.spring(.2,.82));
    const srcSp = INGREDIENTS.map(() => art.spring(.2,.8)), srcUp = INGREDIENTS.map(() => 1);

    /* ---------- toys: bottles, a pepper pot, hats. Each finger can carry one; drop them on anyone ---------- */
    const toys = [], toyHold = new Map();
    function dealToys() {
      const put = (name, slot, rel) => toys.push({ name, slot, rel, x:0, y:0, vy:0, sp:art.spring(), on:null, rest:true });
      put('pepper',0,.15); put('ketchup',1,.18); put('mustard',2,.18);
      shuffle(['glasses','chef','party','bow']).slice(0,2).forEach((n,i) => put(n,3+i,{chef:.13,party:.15,bow:.08,glasses:.065}[n]));
    }
    const toyH = t => t.rel*L.U*(L.wide?1:.74), toyW = t => { const [w,h] = sprW(t.name); return toyH(t)*w/h; };
    function wearPlace(m, name) { const [x,y,w] = m.K[WEAR[name]], part = WEAR[name]; return { x, y, w:w*(part==='hat'?.72:part==='neck'?.5:.98) }; }
    function toyAt(p) {
      if (!L) return null;
      for (const t of toys) if (!t.held && Math.abs(p.x-t.x)<Math.max(24,toyW(t)*.55) && p.y>t.y-Math.max(46,toyH(t)*1.05) && p.y<t.y+8) return t;
      for (const m of [munch,...guests]) if (m) for (const part of ['hat','face','neck']) { const n = m.wear[part]; if (!n) continue; const q = wearPlace(m,n), x = m.x+(q.x-m.K.w/2)*m.s, y = m.y+(q.y-m.K.h)*m.s, w = q.w*m.s;
        const [aw,ah] = sprW(n), hh = w*ah/aw; if (Math.abs(p.x-x)<w*.45 && p.y>y-hh*(part==='hat'?.95:.5) && p.y<y+hh*(part==='hat'?.02:.5)) return { worn:m, part, name:n }; }
      return null;
    }
    function grabToy(e, t) {
      const p = local(e);
      if (t.worn) { const m = t.worn; delete m.wear[t.part]; m.hop = 1; m.joy = 40; t = { name:t.name, slot:3, rel:{chef:.13,party:.15,bow:.08,glasses:.065}[t.name], x:p.x, y:p.y+20, vy:0, sp:art.spring(), rest:false }; toys.push(t); pop(1.2); }
      t.held = true; t.rest = false; t.sp.kick(.14); toyHold.set(e.pointerId, { t, dx:0, dy:toyH(t)*.45 }); tone(620,.08,'sine',.1); try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      t.x = p.x; t.y = p.y+toyH(t)*.45-14; look(e.clientX, e.clientY);
    }
    function moveToy(e) {
      const h = toyHold.get(e.pointerId); if (!h) return false; const p = local(e), t = h.t; t.tilt = clamp((p.x-t.x)*.03,-.5,.5); t.x = p.x; t.y = p.y+h.dy-14; look(e.clientX, e.clientY);
      const over = monsterAt(p); if (over && !WEAR[t.name]) over.hungry = 6; return true;
    }
    const monsterAt = p => guestAt(p) || (inside(p, mon, 10) ? munch : null);
    function dropToy(e) {
      const h = toyHold.get(e.pointerId); if (!h) return; toyHold.delete(e.pointerId); const t = h.t, p = local(e), m = monsterAt(p); t.held = false; t.tilt = 0;
      if (m && WEAR[t.name]) { const part = WEAR[t.name], old = m.wear[part]; m.wear[part] = t.name; toys.splice(toys.indexOf(t),1);
        if (old) toys.push({ name:old, slot:3, rel:{chef:.13,party:.15,bow:.08,glasses:.065}[old], x:p.x, y:p.y, vy:-6, sp:art.spring(), rest:false });
        m.hop = 1; m.joy = 110; boing(); sparkle('p-star', p, 5); return; }
      if (m && t.name==='pepper') { for (let i=0;i<16;i++) puffs.add({ x:p.x+(Math.random()-.5)*50, y:p.y, vx:(Math.random()-.5)*2, vy:Math.random()*2, g:.05, life:50, size:3+Math.random()*3, color:'#3a2a3a' });
        noise(.1,5000,1,.1); noise(.1,5000,1,.1,.14); if (m===munch) surprise('sneeze'); else { m.sniff = 50; pause(() => { m.hop = 1; m.sneeze = 20; noise(.3,1100,.8,.16,0,400); const q = mouthOf(m); for (let i=0;i<7;i++) puffs.add({ key:'feed', name:'p-puff', x:q.x, y:q.y, vx:(Math.random()-.5)*12, vy:Math.random()*4, life:40, size:16, grow:1.1 }); }, 800); } }
      else if (m && t.name!=='pepper') { m.sauce = { c:t.name==='ketchup'?'#e3202c':'#ffc71f', t:260, x:(Math.random()-.5)*.4 }; squish(); m.hop = 1; m.joy = 60; for (let i=0;i<8;i++) crumb(p.x,p.y,m.sauce.c); }
      else if (t.name==='ketchup'||t.name==='mustard') { /* sauce on a food: it makes the eater burp a rainbow */
        const it = [...items.values()].find(it => it.state==='ready' && Math.hypot(it.x-p.x,it.y-p.y)<70); if (it) { it.sauce = t.name==='ketchup'?'#e3202c':'#ffc71f'; it.el.classList.add('feed-sauced'); it.el.style.setProperty('--sauce',it.sauce); squish(); for (let i=0;i<8;i++) crumb(it.x,it.y,it.sauce); } }
    }

    /* ---------- the room: everything on the wall and the counter does something ---------- */
    const mouse = { t:0, at:0, up:0 }, nap = [];
    function napkinsFly(n) { for (let i=0;i<n;i++) nap.push({ x:L.napkins.x, y:L.napkins.y-L.napkins.h*.9, vx:(Math.random()-.5)*5, vy:-7-Math.random()*4, r:0, t:0, ph:Math.random()*6 }); L.hop.napkins = 1; whoosh(true); }
    function playJuke() {
      if (tune>0) { tune = 0; return; } tune = 600; const riff = pick([[523,659,784,880,932,880,784,659],[392,523,587,659,587,523,440,523],[659,587,523,587,659,659,784,659]]);
      for (let b=0;b<4;b++) riff.forEach((f,i) => g.later(() => { if (tune<=0) return; tone(f,.18,'triangle',.12); if (i%2===0) tone(f/4,.2,'sine',.14); noise(.04,7000,1,.04); if (i%4===0) everyone(m => { m.hop = .7; }); if (i%2) sparkle('p-note', { x:L.juke.x, y:L.juke.y-L.juke.h*.8 }, 1, 40); }, (b*8+i)*230));
    }
    function pokeScene(p) {
      if (!L) return; const hit = (o,pad=6) => o && p.x>o.x-o.w/2-pad && p.x<o.x+o.w/2+pad && p.y>o.y-o.h-pad && p.y<o.y+pad;
      if (mouse.up>.4 && Math.abs(p.x-L.mouse.x)<46 && p.y>L.mouse.y-70 && p.y<L.mouse.y+20) { mouse.t = 10; tone(1900,.09,'sine',.1,0,2600); tone(2300,.08,'sine',.08,.1,2900); sparkle('cheese', { x:L.mouse.x, y:L.mouse.y-40 }, 1, 50); return; }
      if (hit(L.bell)) return ringBell();
      if (hit(L.napkins)) return napkinsFly(1);
      for (const [i,l] of L.lamps.entries()) if (hit({ x:l.x, y:l.y+l.h, w:l.w, h:l.h })) { l.v += p.x<l.x?.09:-.09; l.off = !l.off; tone(l.off?300:460,.07,'triangle',.12); return; }
      if (hit(L.pie)) { L.hop.pie = 1; mouse.t = 260; thud(); return; }
      if (hit(L.photo)) { L.hop.photo = 1; tone(520,.12,'sine',.1,0,760); munch.joy = 70; sparkle('p-heart', { x:L.photo.x, y:L.photo.y-L.photo.h/2 }, 3); return; }
      if (hit(L.clock)) { L.hop.clock = 1; L.spin = 90; tone(1200,.05,'sine',.09); tone(900,.05,'sine',.09,.2); tone(1200,.05,'sine',.09,.4); return; }
      if (hit(L.neon)) { neon = !neon; noise(.15,3000,2,.08); tone(neon?220:160,.25,'triangle',.1); L.hop.neon = .5; return; }
      if (hit(L.juke)) { L.hop.juke = 1; playJuke(); return; }
      if (hit(L.win)) { sky = { day:'dusk', dusk:'night', night:'day' }[sky]; L.hop.win = .4; [660,880].forEach((f,i) => tone(sky==='night'?f/2:f,.2,'sine',.09,i*.1)); return; }
      puffs.add({ key:'feed', name:'p-glint', x:p.x, y:p.y, life:24, size:26, vr:.05 }); tone(900+Math.random()*300,.05,'sine',.05);
    }

    /* ---------- where everything stands (worked out again whenever the stage changes size) ---------- */
    let still = null, stillFront = null, again = -1;
    function layout() {
      const r = bounds(), W = r.width||900, H = r.height||600, root = stage.firstElementChild, was = root.className; root.classList.toggle('feed-tall', H>W); root.classList.toggle('feed-low', H<=W && H<440); if (was!==root.className) again = tick+14;
      const w = rectOf(world), m = rectOf(mon), d = Math.min(devicePixelRatio||1,2), foot = rectOf($('.feed-foot'));
      const wide = W>H*1.05, cy = w.b-clamp(w.h*.19,H<440?36:62,130), U = Math.min(H*(wide?1:.82), W*(wide?.62:1.05)), sx = v => W*v;
      if (Math.abs(cv.width-W*d)>1 || Math.abs(cv.height-H*d)>1) { cv.width = Math.round(W*d); cv.height = Math.round(H*d); }
      const old = L; L = { W, H, d, w, wide, cy, U, foot:foot.t-3, hop:{}, spr:{}, spin:0, bowl:rectOf(bowl), garden:rectOf(garden), plots:plotEls.map(rectOf), src:srcEls.map(rectOf) };
      const box = (n,x,y,wd) => { const [aw,ah] = sprW(n); return { x, y, w:wd, h:wd*ah/aw }; };
      if (wide) { L.win = box('window',sx(.2),0,sx(.215)); L.win.y = w.t+w.h*.09+L.win.h; L.neon = box('neon-on',sx(.885),0,Math.min(sx(.2),U*.38)); L.neon.y = w.t-14+L.neon.h; L.clock = box('clock',sx(.79),w.t+w.h*.64,U*.125);
        L.pie = box('piecase',sx(.052),0,sx(.094)); L.pie.y = w.t+w.h*.1+L.pie.h; L.photo = box('photo',sx(.345),w.t+w.h*.24,U*.105); L.juke = box('jukebox',sx(.935),cy+16,Math.min(sx(.125),U*.27));
        L.bell = box('bell',sx(.66),cy+44,U*.1); L.napkins = box('napkins',sx(.79),cy+36,U*.1); L.lamps = [box('lamp',sx(.3),0,U*.13),box('lamp',sx(.66),0,U*.13)]; L.seats = [{ x:sx(.235), k:1 },{ x:sx(.735), k:1 }]; L.toyX = [.172,.212,.252,.725,.31].map(sx); }
      else { L.win = box('window',sx(.2),0,sx(.36)); L.win.y = w.t+w.h*.18+L.win.h; L.neon = box('neon-on',sx(.5),0,sx(.4)); L.neon.y = w.t-12+Math.min(L.neon.h,w.h*.19); L.clock = box('clock',sx(.87),w.t+w.h*.36,sx(.16)); L.pie = null; L.photo = null;
        L.juke = box('jukebox',sx(.9),cy+12,sx(.26)); L.bell = box('bell',sx(.7),cy+w.h*.05,sx(.12)); L.napkins = null; L.lamps = [box('lamp',sx(.2),0,sx(.15)),box('lamp',sx(.84),0,sx(.15))]; L.seats = [{ x:sx(.13), k:.72 },{ x:sx(.88), k:.72 }]; L.toyX = [.27,.335,.4,.6,.83].map(sx); }
      L.lamps.forEach((l,i) => { l.y = w.t-H*.05-(i?H*.02:0); l.a = 0; l.v = .004; l.off = old ? old.lamps[i].off : false; }); L.mouse = L.pie ? { x:L.pie.x, y:L.pie.y-L.pie.h+6 } : { x:L.juke.x-L.juke.w*.2, y:L.juke.y-L.juke.h+10 };
      munch.s = (cy-m.t)/(munch.K.h*.8); munch.x = m.l+m.w/2; munch.y = m.t+munch.K.h*munch.s;
      toys.forEach((t,i) => { if (!t.held && t.rest) { t.x = L.toyX[t.slot]??L.toyX[4]; t.y = cy+20+(t.slot%2)*14; } else t.rest = false; });
      still = offscreen(W*d,H*d); stillFront = offscreen(W*d,H*d); const a = still.getContext('2d'), b = stillFront.getContext('2d'); if (!a||!b) return;
      a.scale(d,d); b.scale(d,d); const ok = im => im.naturalWidth>0;
      a.fillStyle = '#ffe3b8'; a.fillRect(0,0,W,cy); if (ok(BG.wall)) { const kx = Math.max(W/1600,cy/750*.8), ky = Math.max(cy/750,kx*.7); a.drawImage(BG.wall,(W-1600*kx)/2,cy-750*ky,1600*kx,900*ky); }
      b.fillStyle = '#fff3df'; b.fillRect(0,cy,W,H-cy); const kc = Math.max(W/1600,.55); if (ok(BG.counter)) b.drawImage(BG.counter,(W-1600*kc)/2,cy,1600*kc,L.foot-cy); if (ok(BG.edge)) b.drawImage(BG.edge,(W-1600*kc)/2,L.foot,1600*kc,H-L.foot);
      const sh = (x,y,rx) => { b.fillStyle = 'rgba(70,20,60,.16)'; b.beginPath(); b.ellipse(x,y,rx,rx*.2,0,0,7); b.fill(); };
      for (const s of L.src) sh(s.l+s.w/2,s.t+s.h*.92,s.w*.5);
    }
    const srcEls = [...stage.querySelectorAll('.feed-source')], plotEls = [...stage.querySelectorAll('.feed-plot')];
    const hopOf = k => { const q = L.spr[k] = L.spr[k]||art.spring(.2,.82); if (L.hop[k]) { q.kick(L.hop[k]*.12); L.hop[k] = 0; } return q.step(); };
    const thing = (n,o,k,extra) => { const h = hopOf(k); D(n,o.x,o.y,o.w,{ ay:1, sx:1+h, sy:1-h, ...extra }); };

    function drawMonster(m, front) {
      const K = m.K, c = ctx, sq = m.sp.x, br = calm ? 0 : Math.sin(tick*.045+m.sway)*.012, dance = tune>0 && !calm ? Math.sin(tick*.17+m.sway)*.07 : 0;
      const stretch = m.silly>0 && m.kind==='noodle' ? Math.sin((1-m.silly/70)*Math.PI)*.38 : 0;
      c.save(); c.translate(m.x, m.y+(m.drop||0)); c.rotate((m.lean||0)+dance+(m.sniff>0?-.06:0)); c.scale(m.s*(1+sq-br*.6-stretch*.3), m.s*(1-sq+br+stretch)); c.translate(-K.w/2,-K.h);
      const S = (n,x,y,w,o) => art.draw(c,'feed',n,x,y,w,o), tk = m.tintT>0 ? Math.min(1,m.tintT/40,(m.tintIn||0)/20)*.85 : 0;
      const Tn = (n,x,y,w,o) => { S(n,x,y,w,o); if (tk>0) { const t = tinted(n,m.tint); if (t) { const h = w*t.height/t.width; c.save(); c.globalAlpha *= tk; c.translate(x,y); if (o&&o.rot) c.rotate(o.rot); if (o&&o.flip) c.scale(-1,1); c.scale(o&&o.sx||1,o&&o.sy||1); c.drawImage(t,-w*(o&&o.ax!=null?o.ax:.5),-h*(o&&o.ay!=null?o.ay:.5),w,h); c.restore(); } } };
      if (front) { /* arms and paws lie on the counter, in front of it */
        if (m===munch) for (const i of [0,1]) { const up = m.wave>0&&i===1 ? 2.3+Math.sin(tick*.35)*.3 : m.joy>0 ? 2.55+Math.sin(tick*.3+i)*.25 : m.bored&&i===0 ? .1+Math.abs(Math.sin(tick*.2))*.07 : .3+br*3; m['a'+i] = lerp(m['a'+i]||.2,up,.18); const a = m['a'+i]*(i?-1:1);
          Tn('munch-arm', i?636:124, 500, 190, { ay:.06, rot:i?-m.a1:m.a0, flip:!!i }); }
        c.restore(); return; }
      Tn(m.kind, K.w/2, K.h/2, K.w);
      if (m.sauce) { const t = tinted('splat',m.sauce.c,'multiply'); if (t) { c.globalAlpha = Math.min(1,m.sauce.t/40); c.drawImage(t,K.w*(.3+m.sauce.x*.5),K.neck[1]-K.w*.1,K.w*.34,K.w*.3); c.globalAlpha = 1; } }
      const p2 = m.puff; if (m===munch && p2>.05) { Tn('munch-cheek',196,512,190*p2); Tn('munch-cheek',572,508,190*p2,{flip:true}); }
      /* eyes: a ball, a pupil that follows, a lid that blinks */
      const shut = m.blink<7 ? 1 : m.joy>0&&m.chew<=0 ? 0 : m.sniff>0 ? .62 : m.sour>0 ? .72 : m.sleepy ? .45 : 0;
      K.eyes.forEach(([x,y,r],i) => { S('eye',x+2,y+2,r*2.24); let ex = m.ex, ey = m.ey; if (m.silly>0 && m.kind==='blink') { ex = Math.cos(tick*.25+i*1.3)*.9; ey = Math.sin(tick*.25+i*1.3)*.9; }
        const pr = r*(m.open>0||m.hungry>0 ? 1.12 : .94)*(m.joy>0?1.12:1); S('pupil',x+ex*r*.44,y+ey*r*.44,pr);
        const wink = m.silly>0&&m.kind==='blink' ? Math.max(0,Math.sin(tick*.2-i)) : shut; if (wink>.05 && m.kind!=='mop') Tn('lid-'+m.kind,x,y-r*1.08,r*2.32,{ ay:.07, sy:.42+wink*.62 }); });
      if (m===munch) S('nose',384,420,96,{ sx:1+(m.sniff>0?Math.sin(tick*.8)*.14:0) });
      /* mouth */
      let mo = 'smile'; const [mx,my] = K.mouth, big = m===munch||K.big;
      if (m.burp>0) mo = 'burp'; else if (m.sneeze>0) mo = 'open'; else if (m.sniff>0) mo = 'sour'; else if (m.open>0||m.hungry>0) mo = 'open'; else if (m.chew>0) mo = Math.floor(tick/7)%2?'chew':'open'; else if (m.sour>0) mo = 'sour'; else if (m.joy>0) mo = 'laugh';
      const W0 = { smile:400,open:380,chew:360,sour:200,burp:260,laugh:400,mini:200,miniopen:200 }, small = { smile:'mini',laugh:'miniopen',open:'miniopen',burp:'miniopen',chew:'mini',sour:'sour' };
      if (big) S('m-'+mo,mx,my,W0[mo]*K.mw*.8,{ sy:m.chew>0&&mo==='open'?.5:1 }); else S('m-'+small[mo],mx,my,W0[small[mo]]*K.mw,{ sy:mo==='chew'||(m.chew>0&&mo==='open')?.6:1 });
      if (K.fringe) { m.lift = lerp(m.lift||0, m.joy>0||m.silly>0||m.hungry>0||m.open>0 ? 1 : 0, .16); Tn('mop-fringe',230,30-m.lift*70,480,{ ay:0, sy:1-m.lift*.55 }); }
      for (const part of ['neck','face','hat']) { const n = m.wear[part]; if (n) { const q = wearPlace(m,n); S(n,q.x,q.y,q.w,{ ay:part==='hat'?.94:.5, rot:part==='hat'?-.1:0 }); } }
      c.restore();
    }
    function stepMonster(m) {
      if (m.hop) { m.sp.kick(.09*m.hop); m.hop = 0; } m.sp.step(); m.lean = (m.lean||0)*.92; m.blink--; if (m.blink<0) m.blink = 90+rint(0,200);
      for (const k of ['chew','open','joy','sniff','burp','wave','silly','hungry','sneeze','sour','tintT']) if (m[k]>0) m[k]--;
      m.tintIn = m.tintT>0 ? (m.tintIn||0)+1 : 0; if (m.rain>0) { m.rain--; m.tint = ['#ff5f6f','#ff9f3c','#ffe04a','#3fcf7a','#4fa8ff','#a87aff'][Math.floor(m.rain/16)%6]; }
      if (m.sauce && --m.sauce.t<0) m.sauce = null;
      const eating = flights.filter(f => f.kind==='eat' && f.m===m).length; if (eating && !m.open) m.chew = Math.max(m.chew,8); m.puff = lerp(m.puff, m===munch&&(eating||m.chew>0) ? Math.min(1.25,.75+eating*.2)+Math.sin(tick*.45)*.08 : 0, .14);
      const e0 = mouthOf(m), tx = eyesOn ? eyesOn.x : m.gx||0, ty = eyesOn ? eyesOn.y : m.gy||0; if (!eyesOn && tick%130===Math.floor(m.sway*13)) { m.gx = L.W*Math.random(); m.gy = L.H*(.3+Math.random()*.7); }
      const dx = tx-e0.x, dy = ty-(e0.y-m.K.h*m.s*.25), d = Math.hypot(dx,dy)||1, k = Math.min(1,d/90); m.ex = lerp(m.ex,dx/d*k,.18); m.ey = lerp(m.ey,dy/d*k,.18);
    }
    function frame() {
      if (!ctx) return; tick++;
      if (tick===again) L = null;
      if (!L || tick%24===0) { const r = bounds(); if (!L || Math.abs(r.width-L.W)>1 || Math.abs(r.height-L.H)>1 || (tick%120===0 && Math.abs(rectOf(world).t-L.w.t)>2)) layout(); }
      const {W,H,d,cy} = L, c = ctx; if (tune>0) tune--; if (eyesOn && --eyesOn.t<0) eyesOn = null;
      const quiet = performance.now()-lastTouch; munch.bored = quiet>9000; if (quiet>9000 && tick%420===0) { munch.wave = 60; munch.hop = 1; pick(srcSp).kick(.2); } if (tick%170===0) pick(srcSp).kick(.09);
      munch.sour = monsterMood==='sour' && !munch.sniff ? 4 : munch.sour; if (monsterMood==='giggle') munch.joy = Math.max(munch.joy,4); if (mon.classList.contains('hungry')) munch.hungry = 4;
      c.setTransform(d,0,0,d,0,0); if (still) c.drawImage(still,0,0,W,H); else c.clearRect(0,0,W,H);
      /* window with weather outside */
      const wn = L.win; if (wn) { const h = hopOf('win'), vw = wn.w*.87, vh = wn.h*.8, vx = wn.x-vw/2, vy = wn.y-wn.h*.92; D('view-'+sky,wn.x,vy+vh/2,vw,{ h:vh });
        c.save(); c.beginPath(); c.rect(vx,vy,vw,vh); c.clip(); for (let i=0;i<2;i++) D('cloud',vx+((tick*.12+i*vw*.7)%(vw*1.5))-vw*.25,vy+vh*(.2+i*.16),vw*(.3-i*.06),{ alpha:sky==='night'?.25:.85 }); c.restore();
        D('window',wn.x,wn.y,wn.w,{ ay:1, sx:1+h, sy:1-h }); }
      if (L.pie) thing('piecase',L.pie,'pie'); if (L.photo) thing('photo',L.photo,'photo');
      if (L.clock) { const o = L.clock; thing('clock',o,'clock'); if (L.spin>0) L.spin--; const now = new Date(), a = L.spin>0 ? L.spin*.35 : 0, my = o.y-o.h/2, mn = now.getMinutes()/60, hr = (now.getHours()%12+mn)/12; D('hand',o.x,my,o.w*.06,{ ay:.92, h:o.w*.3, rot:mn*6.283+a }); D('hand',o.x,my,o.w*.075,{ ay:.92, h:o.w*.2, rot:hr*6.283+a*.5 }); }
      if (L.neon) { const fl = !neon || (tick%310<5) || (tick%310>9&&tick%310<12); thing(fl?'neon-off':'neon-on',L.neon,'neon'); }
      mouse.t--; if (mouse.t<-900) mouse.t = 200; mouse.up = lerp(mouse.up, mouse.t>0?1:0, .14); const mw = L.U*.1; if (mouse.up>.03 && L.pie) { c.save(); c.beginPath(); c.rect(0,0,W,L.mouse.y); c.clip(); D('mouse',L.mouse.x,L.mouse.y+mw*(1-mouse.up),mw,{ ay:1, rot:Math.sin(tick*.1)*.05 }); c.restore(); }
      if (L.juke) { const o = L.juke, j = tune>0&&!calm ? Math.sin(tick*.35)*.025 : 0, h = hopOf('juke'); if (!L.pie && mouse.up>.03) D('mouse',L.mouse.x,L.mouse.y+mw*(1-mouse.up),mw,{ ay:1 }); D('jukebox',o.x,o.y,o.w,{ ay:1, sx:1+h+j, sy:1-h-j }); }
      for (const l of L.lamps) { l.v += -l.a*.004; l.v *= .992; l.a += l.v; const wob = calm?0:Math.sin(tick*.02+l.x)*.02; D('lamp',l.x,l.y,l.w,{ ay:0, rot:l.a+wob }); if (l.off) D('p-glint',l.x-Math.sin(l.a+wob)*l.h*.8,l.y+l.h*.82,2); }
      /* visitors */
      L.seats.forEach((seat,i) => { let q = guests[i]; if (!q) { if (--nextGuest[i]<0) q = seatGuest(i); else return; }
        q.t++; q.in = Math.min(1,q.in+.03); q.s = munch.K.h*munch.s*q.K.tall*seat.k/q.K.h*.93; if (q.leave>0 && --q.leave===0) { q.bye = 1; q.wave = 60; q.joy = 90; }
        if (q.bye) { q.bye += .03; if (q.bye>2.2) { guests[i] = null; nextGuest[i] = 200+rint(0,260); return; } }
        const e = q.bye ? Math.min(1,q.bye-1) : 1-q.in, ez = e*e*(3-2*e); q.x = seat.x+(i?1:-1)*ez*W*.12; q.drop = ez*q.K.h*q.s*1.05; q.y = cy+q.K.h*q.s*.07; stepMonster(q); drawMonster(q); });
      stepMonster(munch); drawMonster(munch);
      if (stillFront) c.drawImage(stillFront,0,0,W,H);
      guests.forEach((q,i) => { if (q && q.in>=1 && !q.bye) { const pw = Math.min(L.U*.09,W*.12), hop = q.joy>0 ? Math.abs(Math.sin(tick*.25))*18 : 0; for (const k of [-1,1]) D('paw-'+q.kind,q.x+k*q.K.w*q.s*.27,cy+pw*.16-hop,pw,{ flip:k>0 });
        if (q.want && q.t>60) { const bx = q.x+(L.wide?(i?.62:-.3)*Math.min(q.K.w*q.s,L.U*.4):(i?-1:1)*10), by = Math.max(L.wide&&i&&L.neon ? L.neon.y+L.U*.09 : L.w.t+40,q.y-q.K.h*q.s*(L.wide&&i?.8:1)), bw = L.U*(L.wide?.17:.2), bob = calm?0:Math.sin(tick*.05+i)*3; if (L.wide) { D('p-puff',lerp(bx,q.x,.3),by+bw*.4+bob*.5,bw*.16); } D('cloud',bx,by+bob,bw); D('f-'+q.want.id,bx,by+bob,bw*.46); } } });
      drawMonster(munch,true);
      /* on the counter: bell, napkins, the mixer, the pots, the window box */
      if (L.napkins) thing('napkins',L.napkins,'napkins'); thing('bell',L.bell,'bell');
      { const o = L.bowl, h = mixer.sp.step(), on = mixer.spin>0; if (on) mixer.spin--; const mh = Math.min(o.h*1.02,o.w*1.4), w2 = mh*300/440, x = o.l+o.w/2+(on?Math.sin(tick*1.4)*2:0), y = o.b; D('mixer',x,y,w2,{ ay:1, sx:1+h*.5, sy:1-h*.5 });
        const cw = w2*.42, cx = x-w2*.14, cyy = y-mh*.16; D('mixer-cup',cx,cyy,cw,{ ay:1, sx:1+h, sy:1-h }); mixer.layers.slice(-2).forEach((col,i) => { c.fillStyle = col; c.beginPath(); c.ellipse(cx+(i?cw*.1:0),cyy-cw*1.09-i*2,cw*(i?.2:.34),cw*(i?.035:.062),on?tick*.3:0,0,7); c.fill(); }); if (on&&mixer.layers.length&&tick%4===0) crumb(cx,cyy-cw*1.1,pick(mixer.layers)); }
      { const o = L.garden, h = planter.sp.step(), w2 = Math.min(o.w,o.h*1.5), x = o.l+o.w/2, y = o.b, ph = w2*230/420, k = sprouts%3; for (let i=0;i<3;i++) { const px = x+(i-1)*w2*.27, sw = calm?0:Math.sin(tick*.04+i*2)*.07; if (i<k) D('sprout',px,y-ph*.7,w2*.3,{ ay:1, rot:sw, sy:1+h*2 }); } D('planter',x,y,w2,{ ay:1, sx:1+h, sy:1-h }); }
      L.plots.forEach((o,i) => { if (plotHop[i]) { plotSp[i].kick(.14); plotHop[i] = 0; } const h = plotSp[i].step(), q = plotLook[i], pw = Math.min(o.w*.92,o.h*.62), x = o.l+o.w/2, y = o.b, top = y-pw*.72, sw = calm?0:Math.sin(tick*.045+i*1.7)*.06;
        if (q.stage) { const n = ['','sprout','bud','plant'][q.stage], gw = pw*(q.stage===1?.8:1); D(n,x,top,gw,{ ay:1, rot:sw, sx:1-h, sy:1+h }); if (q.stage===3) D('f-'+q.food.id,x+Math.sin(sw)*gw,top-gw*.92,pw*.75,{ rot:sw*2, sx:1+Math.sin(tick*.08)*.05, sy:1+Math.sin(tick*.08)*.05 }); if (q.stage===3&&tick%40===i*9) puffs.add({ key:'feed', name:'p-glint', x:x+rint(-20,20), y:top-gw*.9, life:30, size:20 }); }
        D('pot',x,y,pw,{ ay:1, sx:1+h, sy:1-h }); });
      /* the plates of food */
      L.src.forEach((o,i) => { const f = INGREDIENTS[i], h = srcSp[i].step(), x = o.l+o.w/2, y = o.b; srcUp[i] = Math.min(1,srcUp[i]+.06); const k = srcUp[i]*Math.min(o.w,o.h*1.1)*.92; D('plate',x,y-o.h*.02,o.w*1.0,{ ay:1 }); D('f-'+f.id,x,y-o.h*.16,k,{ ay:.96, sx:1+h, sy:1-h, rot:h*.6 }); });
      /* toys */
      for (const t of toys) { if (!t.held && !t.rest) { const floor = cy+24+(t.slot%2)*12; if (t.y<floor) { t.vy += .9; t.y += t.vy; if (t.y>=floor) { t.y = floor; t.sp.kick(Math.min(.16,t.vy*.012)); if (t.vy>4) thud(); t.vy = 0; } } else t.y = Math.min(t.y,L.foot-10); t.x = clamp(t.x,20,W-20); }
        const h = t.sp.step(), carried = t.held && !WEAR[t.name] && monsterAt({ x:t.x, y:t.y-toyH(t)*.5 }); D(t.name,t.x,t.y,toyW(t),{ ay:1, sx:1+h, sy:1-h, rot:(t.tilt||0)+(carried?2.5:0) }); if (t.held) t.tilt *= .9; }
      /* food on its way */
      for (let i=flights.length-1;i>=0;i--) { const f = flights[i]; f.t++; const k = Math.min(1,f.t/18);
        if (f.kind==='eat') { const m = mouthOf(f.m), e = k*k*(3-2*k), px = FOOD()*(L.wide?1.05:.95)*(f.m===munch?1.1:.75), n = f.t<30?0:f.t<44?1:f.t<58?2:3, x = lerp(f.from.x,m.x,e), y = lerp(f.from.y,m.y+px*.1,e)-Math.sin(k*Math.PI)*50;
          if (f.t===18) f.m.open = 0; if (f.t===30||f.t===44||f.t===58) { f.m.sp.kick(.06); f.m.chew = 26; noise(.05,1500+n*400,1.2,.09); for (let j=0;j<5;j++) crumb(m.x+rint(-20,20),m.y,f.spec.color||'#ffb347'); }
          if (n<3) { const sh = f.t>18?Math.sin(f.t*.9)*3:0; if (!n && f.spec.id) D('f-'+f.spec.id,x+sh,y,px,{ rot:(1-e)*.6 }); else { const p = n ? bittenPic(f.spec,n) : treatPic(f.spec); if (p) { const pw = px*(f.spec.id?1:1.1), ph = pw*p.height/p.width; c.drawImage(p,x+sh-pw/2,y-ph/2,pw,ph); } } if (f.sauce) { const t = tinted('splat',f.sauce,'multiply'); if (t) c.drawImage(t,x-px*.3,y-px*.25,px*.6,px*.5); } } }
        else if (f.kind==='seed') { const k2 = f.t/f.n, x = lerp(f.from.x,f.to.x,k2), y = lerp(f.from.y,f.to.y,k2)-Math.sin(k2*Math.PI)*110; D('seedbag',x,y,46,{ rot:k2*6.28 }); c.save(); D('f-'+f.food.id,x,y+3,28,{ rot:k2*6.28 }); c.restore(); }
        else if (f.kind==='burp') { const k2 = f.t/f.n, bw = L.U*(.08+k2*.34), to = guests.find(q => q && (q.x-munch.x)*f.dir>0), x = f.from.x+f.dir*k2*L.W*.3, y = f.from.y-Math.sin(k2*2)*40; D('burpcloud',x,y,bw,{ alpha:Math.min(1,(1-k2)*2.2)*.92, rot:Math.sin(f.t*.05)*.15 }); if (to && !f.hit && Math.abs(to.x-x)<60) { f.hit = 1; to.rain = 220; to.tint = '#ff5f6f'; to.tintT = 280; to.joy = 90; to.hop = 1; } }
        if (f.t>=f.n) flights.splice(i,1); }
      for (let i=nap.length-1;i>=0;i--) { const n = nap[i]; n.t++; n.vy = Math.min(1.6,n.vy+.22); n.x += n.vx+Math.sin(n.t*.07+n.ph)*2.4; n.vx *= .98; n.y += n.vy; D('napkin',n.x,n.y,L.U*.09,{ rot:Math.sin(n.t*.07+n.ph)*.6, sx:Math.cos(n.t*.05+n.ph)*.4+.7, alpha:Math.min(1,(420-n.t)/40) }); if (n.t>420||n.y>H) nap.splice(i,1); }
      puffs.draw(c);
    }
    dealToys(); seatGuest(0); g.loop(frame);
    /* a plate that lost its food gets a new one */
    const refill = id => { const i = INGREDIENTS.findIndex(f => f.id===id); srcUp[i] = .15; srcSp[i].kick(.1); };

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
      if (w.kind==='count') return `I want <b>${w.need}</b> ${pic(w.food,38)}`;
      if (w.kind==='add') return `I want <b>${w.a}</b> ${pic(w.food,38)} + <b>${w.b}</b> ${pic(w.food,38)}`;
      if (w.kind==='colour') return `I want something <b class="feed-colour" style="--c:${COLOURS[w.colour]}">${w.colour.toUpperCase()}</b>`;
      if (w.kind==='two') return `I want something <b class="feed-colour" style="--c:${COLOURS[w.colour]}">${w.colour.toUpperCase()}</b> and <b>${w.feel.toUpperCase()}</b>`;
      return `I want something that starts with <b class="feed-letter">${w.letter}</b>`;
    }
    const wishPlain = w => wishSpoken(w);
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
        say(wishSpoken(wish)); learn.saw('feed', wish.skill, wishPlain(wish));
        tone(660,.12,'sine',.1); tone(880,.14,'sine',.08,.1);
      }, delay);
    }
    /* every food Munch eats is checked against the wish; returns the caption for this bite */
    function wishBite(f) {
      if (!wish) return null;
      if (!fits(f)) {
        wish.misses++;
        /* a wish nobody is going for quietly changes (and counts as "too hard" for the level) */
        if (wish.misses>=8) { learn.tried('feed', wish.skill, false, wishPlain(wish)); wish = null; drawWish(); newWish(1500); return null; }
        const left = wish.need-wish.got;
        if (wish.kind==='count'||wish.kind==='add') return `Yum, ${f.name.toLowerCase()}! I still want <b>${left}</b> ${pic(wish.food)}`;
        return null;
      }
      wish.got++; wish.lastFood = f; drawWish();
      const w = wish, n = w.got;
      learn.saw('feed', w.kind==='colour' ? 'talk.vocab' : w.kind==='letter' ? 'reading.letters' : w.kind==='two' ? 'think.sort' : 'math.count', f.name);
      if (w.got>=w.need) { wish = null; pause(() => wishDone(w), 450); }
      if (w.kind==='two') return `${pic(f)} <b>${f.name}</b>!`;
      if (w.kind==='count'||w.kind==='add') { say(`${(t=>t[0].toUpperCase()+t.slice(1))(word(n))} ${nameOf(f,n)}!`);   /* 'Three apples!' is recorded; a bare number word was not */ return `<span class="feed-big">${n}</span> ${nameOf(f,n)}!`; }
      if (w.kind==='colour') { say(`${f.name} is ${w.colour}!`); return `${pic(f)} <b>${f.name}</b> is <b class="feed-colour" style="--c:${COLOURS[w.colour]}">${w.colour}</b>!${w.got<w.need?` <b>${w.need-w.got}</b> more!`:''}`; }
      say(`${f.name[0]} is for ${f.name}!`); return `<b class="feed-letter">${f.name[0]}</b> is for ${f.name}!`;
    }
    function wishDone(w) {
      stats.wishes++;
      learn.tried('feed', w.skill, w.misses<=Math.max(2,w.need), wishPlain(w));
      const said = w.kind==='count' ? `${(t=>t[0].toUpperCase()+t.slice(1))(word(w.need))} ${nameOf(w.food,w.need)}! Yum yum!`
        : w.kind==='add' ? `${w.a} + ${w.b} = ${w.need}! Yum yum!`
        : w.kind==='colour' ? `${w.colour[0].toUpperCase()+w.colour.slice(1)}! Thank you!` : w.kind==='two' ? `${w.colour[0].toUpperCase()+w.colour.slice(1)} and ${w.feel}! Thank you!` : `${w.letter} is for… yum!`;
      setCaption(w.kind==='add' ? `<b>${w.a} + ${w.b} = ${w.need}</b> ${pic(w.food,38)} Yum yum!` : said);
      say(w.kind==='add' ? `${word(w.a)} plus ${word(w.b)} is ${word(w.need)}! Yum yum!` : said);
      wishEl.hidden = true;
      const c = monsterCenter(); burst(c.x+bounds().left, c.y+bounds().top, 40); cheer(); setMood('giggle',1400); everyone(m => { m.hop = 1; m.joy = 90; });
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
      el.appendChild(foodPic(spec, FOOD())); el.insertAdjacentHTML('beforeend', '<span class="feed-tag" aria-hidden="true"><b>'+spec.name[0]+'</b>'+spec.name.slice(1)+'</span>');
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
    /* a quick little flight into Munch's mouth, so a tap is visibly a feed: it arrives, gets bitten twice and is gone */
    const flyToMouth = (item, from) => eatShow(munch, item.spec, from, item.sauce);
    function reaction(item) {
      const moods = { crunch:['crunch','CRUNCH!','p-glint',220], bounce:['bounce','BOING!','p-star',390], giggle:['giggle','HEE HEE!','p-heart',540],
        sour:['sour','OOOH! SOUR!','p-bolt',510], bubble:['bubble','BUBBLES!','p-bubble',620], magic:['magic','RAINBOW BURP!','p-star',760] };
      const [mood,label,symbol,freq] = moods[item.effect]||moods.magic;
      setMood(mood,850);
      sparkle(symbol, monsterCenter(), 4);
      tone(freq,.14,'triangle',.15); tone(freq*1.5,.16,'sine',.08,.07);
      return label;
    }
    const tasteSaid = {};
    const showTotal = () => { totalLabel.querySelector('b').textContent = stats.fed; totalLabel.setAttribute('aria-label', stats.fed+' foods eaten'); };
    function feed(item) {
      const at = item && { x:item.x, y:item.y };
      if (!item || !removeItem(item)) return false;
      if (!item.shown) flyToMouth(item, at);
      stats.fed++;
      showTotal(); munchAte(item);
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
      bowlContents.push(item); mixerIn(item);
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
      const item = createItem({ name, icon:a.icon===b.icon?'🍡':'🍧', effect:'magic', color:a.color||b.color||'#FF4F7B', from:[a.spec,b.spec] }, { x:bp.x+70, y:Math.max(w.t+60, bp.y-60) });
      position(item, { x:item.x, y:item.y }, true);
      item.el.classList.add('feed-recipe'); mixerOut();
      bowlCount.textContent = bowlContents.length ? bowlContents.length+' inside' : '';
      setCaption(`${tiny(a.spec)} + ${tiny(b.spec)} ${isNew?'A NEW RECIPE!':'You made it again!'}`);
      discoveryLabel.textContent = discoveries.size+' silly recipes found';
      sparkle('p-star', { x:item.x, y:item.y }, 7);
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
      planterHop();
      setCaption(k<3 ? `<b>${k}</b> planted. <b>${3-k}</b> more to grow a snack!` : 'LOOK! A SNACK GREW!');
      const r = centreOf(garden);
      sparkle('p-leaf', r, 5); tone(550,.2,'sine',.12);
      learn.saw('feed','think.cause','plant');
      if (k===3) { const f = lastPlanted || INGREDIENTS[(sprouts/3-1)%INGREDIENTS.length]; const it = createItem(f, { x:r.x, y:r.y-80 }); position(it, { x:it.x, y:it.y }, true); }
      return true;
    }
    function pat(p, client) {
      stats.pats++;
      sparkle(stats.pats%2?'p-heart':'p-glint', p, 3); munch.hop = 1; munch.wave = 50;
      setMood(stats.pats%3===0?'giggle':'bounce',600);
      setCaption(stats.pats%3===0 ? 'MUNCH IS TICKLISH!' : wish ? wishWords(wish).replace('I want','Munch wants') : 'HELLO, MUNCH!');
      tone(460+(stats.pats%4)*70,.11,'sine',.08);
      look(client.x, client.y);
    }
    function stir() {
      mixer.spin = 50;
      if (bowlContents.length>=2) { makeRecipe(); return; }
      setCaption(bowlContents.length ? 'ADD ONE MORE TREAT!' : 'DRAG TWO TREATS INTO THE BOWL!');
      tone(390,.1,'triangle',.09);
    }
    function grow() {
      planterHop();
      sparkle('p-clod', centreOf(garden), 4, 22);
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
      if (!action.moved) { feed(item); return; }
      const p = { x:item.x, y:item.y };                 /* judged where the food is, which is what the child sees */
      if (inside(p, bowl, 14)) { mixFood(item); return; }
      if (inside(p, garden, 14)) { plantFood(item); return; }
      const guest = guestAt(p); if (guest) { guestEats(guest, item); return; }
      if (inside(p, mon, 24)) { feed(item); return; }
      position(item, p, true);
      tone(370,.1,'sine',.07);
      setCaption(`${tiny(item.spec)} Drag it to Munch, or into the bowl!`);
    }
    g.listen(stage,'pointerdown',e => {
      if (e.button!==undefined && e.button!==0) return;
      const source = e.target.closest('.feed-source');
      if (source) {
        const spec = BY_ID.get(source.dataset.ingredient); if (!spec) return;
        startDrag(e, createItem(spec, local(e)), true); refill(spec.id);
        return;
      }
      /* toys on the counter and on the monsters (hats, bottles) come before what is behind them */
      const toy = !e.target.closest('.feed-food,.feed-ev') && toyAt(local(e)); if (toy) { e.preventDefault(); grabToy(e, toy); return; }
      const plot = e.target.closest('.feed-plot');
      if (plot) { e.preventDefault(); tapPlot(+plot.dataset.slot); return; }
      const food = e.target.closest('.feed-food');
      if (food) { const item = items.get(Number(food.dataset.foodId)); if (item) startDrag(e, item, false); return; }
      const seated = !e.target.closest('.feed-station,.feed-ev') && guestAt(local(e)); if (seated) { e.preventDefault(); look(e.clientX, e.clientY); tickleGuest(seated); return; }
      if (e.target.closest('#mon')) { e.preventDefault(); pat(local(e), { x:e.clientX, y:e.clientY }); return; }
      if (e.target.closest('#feed-bowl')) { e.preventDefault(); stir(); return; }
      if (e.target.closest('#feed-garden')) { e.preventDefault(); grow(); return; }
      if (!e.target.closest('.feed-ev')) { e.preventDefault(); look(e.clientX, e.clientY); pokeScene(local(e)); }
    });
    g.listen(stage,'pointermove',e => {
      const a = pointerActions.get(e.pointerId);
      if (moveToy(e)) return;
      if (!a) { if (!pointerActions.size) look(e.clientX, e.clientY); return; }
      const p = local(e);
      if (Math.hypot(p.x-a.start.x, p.y-a.start.y)>10) a.moved = true;
      a.last = p;
      position(a.item, { x:p.x+a.offset.x, y:p.y+a.offset.y });
      /* Munch opens wide when a food comes close */
      const gu = guestAt({ x:a.item.x, y:a.item.y }), near = !gu && inside({ x:a.item.x, y:a.item.y }, mon, 60); if (gu) gu.hungry = 8;
      if (near!==a.near) { a.near = near; updateHungry(); }
      look(e.clientX, e.clientY);
    });
    g.listen(stage,'pointerup',e => { dropToy(e); finishDrag(e,false); });
    g.listen(stage,'pointercancel',e => { dropToy(e); finishDrag(e,true); });
    g.listen(stage,'lostpointercapture',e => { dropToy(e); finishDrag(e,true); });
    /* keyboard and switch access: Enter/Space on a shelf food or a loose food feeds it */
    g.listen(stage,'click',e => {
      if (e.detail!==0) return;
      const source = e.target.closest('.feed-source');
      if (source) { const spec = BY_ID.get(source.dataset.ingredient); if (spec) { const it = createItem(spec, centreOf(source)); feed(it); refill(spec.id); } }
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
    const PATCH = 'feed.garden', PLOTS = 4, patchEl = $('#feed-patch');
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
        const el = plotEls[i], st = p ? stageOf(p) : 0;
        el.dataset.stage = st;
        el.setAttribute('aria-label', !p ? 'Empty garden plot' : st===3 ? p.food.name+' is ready to pick' : p.food.name+' is growing');
        plotLook[i] = { stage:st, food:p && p.food };
        if (fresh===i) plotHop[i] = 1;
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
      const from = monsterCenter(), to = centreOf(plotEls[slot]); flights.push({ kind:'seed', food:f, from, to, t:0, n:70 });
      whoosh(false);
      pause(() => { drawPatch(true, slot); sparkle('p-leaf', to, 4); thud(); tone(660,.12,'sine',.08,.08); setCaption(`${pic(f)} A seed for the garden!`); say('A seed for our garden!');
        learn.saw('feed','think.cause','seed'); }, 1300);
      return true;
    }
    function tapPlot(i) {
      const p = readPatch()[i], el = plotEls[i], c = centreOf(el), now = performance.now();
      plotHop[i] = 1;
      if (!p) { squish(); sparkle('p-clod', c, 4, 22); setCaption('Help Munch and he gives you a seed!'); if (now-lastPlotTalk>9000) { lastPlotTalk = now; say('Help Munch and he gives you a seed!'); } return; }
      const st = stageOf(p);
      if (st<3) { sparkle('p-drop', { x:c.x, y:c.y-40 }, 6, 22); noise(.4,2400,.8,.05,0,1400); tone(520+st*90,.12,'sine',.07,.15);
        setCaption(`${pic(p.food)} ${art.html('feed','p-drop',20)} ${art.html('feed','sprout',34)}`); learn.played('feed','think.cause','water');
        if (now-lastPlotTalk>9000) { lastPlotTalk = now; say('Grow, little plant!'); } return; }
      /* ripe: pick it! It pops out as a food the children grew themselves */
      learn.firsts(PATCH).add('h'+p.n);
      drawPatch(true);
      const it = createItem(p.food, { x:c.x, y:c.y-40 }); it.home = true; it.el.classList.add('feed-homegrown'); position(it, { x:it.x, y:it.y-30 }, true);
      sparkle('p-star', c, 6); boing(); [523,659,784].forEach((f,k) => tone(f,.18,'triangle',.1,k*.08));
      setCaption(`${art.html('feed','sprout',34)} ${pic(p.food)} <b>${p.food.name}</b>!`); say('Look! It grew!');
      learn.saw('feed','think.cause','grew');
      rewards.discover('feed.grew','🌻','Seeds grow into food!');
    }
    /* Munch loves food the children grew */
    function homeFed(item) {
      pause(() => { setMood('giggle', 1200); sparkle('p-star', monsterCenter(), 8, 44); fanfare(); say('My favourite!'); addStar(); }, 350);
    }
    /* coming back to a garden that grew overnight */
    function patchHello() {
      const ripe = drawPatch(true).filter(p => p && stageOf(p)===3);
      if (!ripe.length) return false;
      pause(() => { plotLook.forEach((q,i) => { if (q.stage===3) plotHop[i] = 1; });
        sparkle('p-glint', centreOf(patchEl), 5); chime(3); setCaption(ripe.map(p => pic(p.food)).join(' ')+' <b>!</b>'); say('Look! Our garden grew!'); }, 1100);
      return true;
    }

    /* ---------- surprises: every so often something lovely happens in Munch's world (never a task, never in the way) ---------- */
    lastTouch = performance.now(); let lastSurprise = performance.now(), surprises = 0;
    g.listen(stage,'pointerdown',() => { lastTouch = performance.now(); }, { capture:true });
    const evEl = (cls, icon, label) => { const b = document.createElement('button'); b.type='button'; b.className = 'feed-ev ' + cls; b.appendChild(art.el('feed', icon[0], Math.round(clamp(bounds().width*icon[1], icon[2], icon[2]*2)))); b.setAttribute('aria-label', label); world.appendChild(b); return b; };
    function rainGrow() {
      sprouts++; const k = (sprouts-1)%3+1; gardenCount.textContent = k+' of 3';
      planterHop();
      const r = centreOf(garden); sparkle('p-leaf', r, 3);
      if (k===3) { const f = lastPlanted || INGREDIENTS[(sprouts/3-1)%INGREDIENTS.length]; const it = createItem(f, { x:r.x, y:r.y-80 }); position(it, { x:it.x, y:it.y }, true); }
    }
    function surprise(kind) {
      surprises++; lastSurprise = performance.now();
      kind = kind || pick(['butterfly','rain','balloon','bird','sneeze','butterfly','balloon']);
      const w = rectOf(world), m = rectOf(mon), wl = w.l, wt = w.t;
      if (kind==='butterfly') {
        const b = evEl('feed-bfly',['butterfly',.08,58],'Butterfly'); b.style.top = (w.h*(.12+Math.random()*.25))+'px';
        b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (b.dataset.land) return; b.dataset.land = 1;
          const st = getComputedStyle(b), x0 = b.offsetLeft, y0 = b.offsetTop; b.style.animation = 'none'; b.style.left = x0+'px'; b.style.top = y0+'px'; void b.offsetWidth;
          b.classList.add('landed'); b.style.left = (m.l-wl+m.w*.72)+'px'; b.style.top = (m.t-wt-10)+'px';
          setMood('giggle', 1400); setCaption('A BUTTERFLY LANDED ON MUNCH!'); say('A butterfly!'); tone(880,.1,'sine',.08); tone(1175,.12,'sine',.07,.1);
          learn.saw('feed','talk.vocab','butterfly'); pause(() => b.remove(), 4200); });
        pause(() => { if (!b.dataset.land) b.remove(); }, 9500);
      }
      if (kind==='rain') {
        const g0 = rectOf(garden), c = evEl('feed-rain',['raincloud',.14,90],'Rain cloud'); c.style.left = (g0.l-wl+g0.w/2-40)+'px'; c.style.top = '6px';
        for (let i=0;i<10;i++) { const d = document.createElement('i'); d.className='feed-drop'; d.appendChild(art.el('feed','p-drop',13)); d.style.left = (10+i*7)+'px'; d.style.animationDelay = (i*.13)+'s'; c.appendChild(d); }
        setCaption('RAIN! THE GARDEN IS DRINKING.'); noise(2.4,1800,.6,.05,0,1200);
        pause(() => { rainGrow(); rainBoost = true; drawPatch(true); say('Rain helps the garden grow!'); learn.saw('feed','think.cause','rain');
          const rb = evEl('feed-rainbow',['rainbow',.16,100],'Rainbow'); rb.style.left = (g0.l-wl+g0.w/2-50)+'px'; rb.style.top = '10px'; pause(() => rb.remove(), 3500); }, 2600);
        pause(() => c.remove(), 3200);
      }
      if (kind==='balloon') {
        const b = evEl('feed-balloon',['balloon',.075,58],'Balloon'); b.style.left = (w.w*(.1+Math.random()*.8))+'px';
        b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); const r = b.getBoundingClientRect(), s = bounds();
          pop(); burst(r.left+r.width/2, r.top+r.height/2, 30); const f = pick(INGREDIENTS); const it = createItem(f, { x:r.left-s.left+r.width/2, y:r.top-s.top+r.height/2 });
          position(it, restInWorld({ x:it.x, y:it.y+40 }), true); setCaption(`POP! A ${f.name.toUpperCase()} FELL OUT!`); say(f.name+'.'); b.remove(); });
        pause(() => b.remove(), 8500);
      }
      if (kind==='bird') {
        const b = evEl('feed-bird',['bird',.085,62],'Bird'); b.style.left = (m.l-wl+m.w*.2)+'px'; b.style.top = (m.t-wt-26)+'px';
        for (let i=0;i<3;i++) pause(() => { tone(2200,.06,'sine',.06,0,2800); tone(2600,.05,'sine',.05,.08,3200); }, 600+i*500);
        setMood('bounce', 900); setCaption('TWEET TWEET! A BIRD SAYS HELLO.'); pause(() => b.classList.add('away'), 2600); pause(() => b.remove(), 3600);
      }
      if (kind==='sneeze') {
        setCaption('AH... AH...'); setMood('sour', 900); munch.sniff = 60;
        pause(() => { setMood('giggle', 900); setCaption('ACHOO! BLESS YOU, MUNCH!'); noise(.35,900,.8,.18,0,300); sneezeBlow(); say('Bless you!'); }, 1000);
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
