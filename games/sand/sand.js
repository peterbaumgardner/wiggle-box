/* ============================================================
   ELEMENT BOX: falling-sand chemistry with discoveries, in a pixel world where small creatures live
   Fine grains (2 px by default, zoomable), so there's a big world to experiment in.
   Engine: one byte per cell for each of type T, life L, shade Sh, charge Q and fall speed V; cells are
   updated bottom-up, alternating direction each row. The world is cut into 16x16 chunks and a chunk
   that had no change last step is skipped (settled piles and pools cost nothing), and falling grains
   speed up with gravity.
   Electricity: a battery pulses; the pulse runs along metal and salt water (pure water hardly conducts).
   Every head cell becomes a tail and then rests, so the pulse travels as a wave (wireworld rules).
   Tools people ask for in sandboxes: undo, freeze + single step, speed, eyedropper, line and box, wind (push and
   stir), heat and cool brushes, save slots and "last time", zoom, info about every element.
   ============================================================ */
defineGame('sand',{
init(stage,g){
  const EMPTY=0,SAND=1,WATER=2,STONE=3,WOOD=4,FIRE=5,LAVA=6,STEAM=7,PLANT=8,SEED=9,FLOWER=10,ICE=11,SNOW=12,OIL=13,SMOKE=14,CLOUD=15,GLASS=16,FISH=17,BUG=18,STEM=19,EMBER=20,
    SALT=21,SALTW=22,ACID=23,METAL=24,RUST=25,BOOM=26,SPARK=27,BATTERY=28,CLONE=29,DRAIN=30,WALL=31,DIRT=32,MUD=33,LAMP=34,
    FUSE=35,TNT=36,NITRO=37,FIREWORK=38,FWSPARK=39,THERMITE=40,GAS=41,COAL=42,ASH=43,LN2=44,HONEY=45,MERCURY=46,CONCRETE=47,GRAVEL=48,BHOLE=49,FAN=50,MAGNET=51,ANT=52,IRON=53,ERASE=99;
  /* name, swatch, what it does (shown when you pick it) */
  const EL={[SAND]:['Sand','#F2C86B','Piles up in hills. Lava melts it into glass.'],[SALT]:['Salt','#F4F4F8','Disappears into water and melts ice.'],
    [DIRT]:['Dirt','#7A5232','Add water and it turns into mud.'],[SNOW]:['Snow','#FFFFFF','Light and fluffy. Heat melts it.'],[SEED]:['Seeds','#8B5A2B','Give them water and they grow into flowers.'],
    [BOOM]:['Boom powder','#4A4458','Explodes when fire or a spark touches it!'],
    [WATER]:['Water','#3D7BFF','Flows and fills. Freezes when it is cold, boils when it is hot.'],[SALTW]:['Salt water','#4F9BE8','Heavier than water. Carries electricity!'],
    [OIL]:['Oil','#4A3420','Lighter than water, so it floats. Burns fast.'],[ACID]:['Acid','#7CFF3A','Eats stone, metal and wood, but not glass.'],
    [LAVA]:['Lava','#FF4F1F','Melted rock, 1,200 °C. Water cools it into stone.'],[MUD]:['Mud','#5A3B22','Slow and goopy. Heat dries it back into dirt.'],
    [STONE]:['Stone','#8A8FA8','Hard rock. Only lots of heat melts it.'],[WOOD]:['Wood','#A8693A','Burns slowly into glowing embers.'],[METAL]:['Metal','#9AA6B8','Carries electricity. Rusts in water.'],
    [ICE]:['Ice','#BDEFFF','Frozen water. Lighter than water, so it floats, and it melts slowly in water.'],[GLASS]:['Glass','#9FE8F0','See-through. Acid cannot hurt it.'],[WALL]:['Wall','#5B5F73','Nothing can break it.'],
    [FIRE]:['Fire','#FF8A2B','Needs fuel to keep burning. Water puts it out.'],[STEAM]:['Steam','#C9D6FF','Hot water vapor. It rises, cools and rains.'],[CLOUD]:['Rain cloud','#E9EDFF','Makes rain.'],
    [PLANT]:['Plant','#2FBF5B','Drinks water and grows.'],[FISH]:['Fish','🐟','Swims in water.'],[BUG]:['Ladybug','🐞','Walks around.'],
    [BATTERY]:['Battery','#2BD16B','Sends out pulses of electricity.'],[LAMP]:['Lamp','#5E5A3A','Lights up when electricity reaches it.'],[SPARK]:['Lightning','#FFF9A0','Zap! Lights lamps and boom powder. Turns sand into glass.'],
    [CLONE]:['Copy block','#E879F9','Copies the first thing that touches it, forever.'],[DRAIN]:['Drain','#14102E','Swallows anything that touches it.'],
    [FUSE]:['Fuse','#6B4F2A','Light one end and the flame creeps along it.'],[TNT]:['TNT','#D7263D','A big boom! It sets off the TNT next to it too.'],
    [NITRO]:['Nitro','#C6F65B','A liquid that explodes if you drop it hard!'],[FIREWORK]:['Fireworks','#FF5DA2','Light them and they shoot up and burst into color.'],
    [THERMITE]:['Thermite','#8A5A44','Burns hot enough to melt metal, even underwater.'],[GAS]:['Fire gas','#B6E36F','Invisible-ish gas that floats around. One flame and WHOOSH.'],
    [COAL]:['Coal','#2B2B2E','Burns slowly for a long, long time.'],[ASH]:['Ash','#C9C4BE','What is left after burning. Light and dusty.'],
    [LN2]:['Liquid nitrogen','#D9F2FF','−196 °C! Freezes anything it touches, then boils away.'],[HONEY]:['Honey','#F2A81D','A very slow, thick liquid.'],
    [MERCURY]:['Mercury','#C9CDD6','A metal that is liquid! So heavy that sand floats on it.'],[CONCRETE]:['Concrete','#A9A59C','Pour it while it is wet. It hardens into stone.'],
    [GRAVEL]:['Gravel','#77736C','Heavy little rocks. Makes steep piles.'],[IRON]:['Iron filings','#5D6470','Tiny bits of iron. Magnets pull them.'],
    [BHOLE]:['Black hole','#0A0514','Pulls everything in and swallows it.'],[FAN]:['Fan','#7FD3E8','Blows things up into the air.'],[MAGNET]:['Magnet','#E23B3B','Pulls iron filings toward it.'],
    [ANT]:['Ants','🐜','Walk around and dig tunnels in dirt and sand.']};
  const TABS=[['powder','j1','Powders',[SAND,SALT,DIRT,GRAVEL,SNOW,ASH,IRON,SEED]],['liquid','j2','Liquids',[WATER,SALTW,OIL,ACID,LAVA,MUD,HONEY,MERCURY,LN2,CONCRETE]],
    ['solid','j3','Solids',[STONE,WOOD,METAL,ICE,GLASS,COAL,WALL]],['boom','t-boom','Boom',[BOOM,TNT,NITRO,FUSE,FIREWORK,THERMITE,GAS]],['air','j5','Fire & air',[FIRE,STEAM,CLOUD,GAS]],
    ['life','j8','Life',[PLANT,SEED,FISH,BUG,ANT]],['power','j27','Power',[BATTERY,METAL,LAMP,SPARK,SALTW,MERCURY]],['force','j51','Forces',[BHOLE,FAN,MAGNET,CLONE,DRAIN]]];
  /* little players (under 6) get a first tab of eight friendly elements, opened by default */
  const little=players.youngest()<6;   /* guests start on Favourites too unless the grown-ups set guests to big kids */
  if(little)TABS.unshift(['easy','t-star','Favourites',[SAND,WATER,FIRE,PLANT,SEED,ICE,LAVA,STONE]]);
  /* the little box (under 6): eight big picture buttons, each says its name, and a big Rain button.
     [element, picture, what it says when picked, what Rain drops, what Rain says] */
  const LITTLE=[[SAND,'🏖️','Sand!',SAND,'It is raining sand!'],[WATER,'💧','Water!',WATER,'It is raining!'],[FIRE,'🔥','Fire!',EMBER,'Fire rain! Hot, hot, hot!'],
    [ICE,'🧊','Ice!',SNOW,'It is snowing!'],[PLANT,'🌱','Plant!',SEED,'Seeds and rain! Watch them grow!'],[LAVA,'🌋','Lava!',LAVA,'Lava rain! Look out!'],
    [STONE,'🪨','Stone!',GRAVEL,'Rocks are falling!'],[ERASE,'🧽','Eraser!',WATER,'It is raining!']];
  const KEYS=[SAND,WATER,STONE,WOOD,FIRE,LAVA,ICE,OIL,SEED,SALT];
  const TOOLS=[['draw','t-draw','Draw'],['line','t-line','Line'],['box','t-box','Box'],['erase','t-erase','Eraser'],['heat','t-heat','Heat'],['cool','t-cool','Cool'],['wind','t-wind','Wind'],['pick','t-pick','Copy what I tap']];
  const SIZES=[['Tiny',3],['Small',8],['Medium',16],['Big',30],['Huge',55]];
  const SPEEDS=[['t-slow','½×',.5],['t-play','1×',2],['t-fast','2×',4],['t-rocket','4×',8]];
  const GRAINS=[['Tiny grains',2],['Small grains',3],['Big grains',5]];
  const DISC=[
    ['stone','Lava + Water = Stone','Lava and water make stone!','What happens when lava touches water?'],
    ['steam','Heat + Water = Steam','Hot water turns into steam!','What does heat do to water?'],
    ['icefloat','Ice + Water = Floating ice','Ice is lighter than water, so it floats to the top!','Does ice sink or float?'],
    ['glass','Sand + Lava = Glass','Hot lava melts sand into glass!','What does lava do to sand?'],
    ['flower','Seed + Water = Flower','Seeds need water to grow into flowers!','How do you make a seed grow?'],
    ['grow','Plant + Water = Bigger plant','Plants drink water and grow!','What do plants need?'],
    ['melt','Ice + Heat = Water','Heat melts ice into water!','What melts ice?'],
    ['freeze','Ice + Water = More ice','Ice is so cold it freezes water!','What does ice do to water?'],
    ['rain','Steam = Rain','Steam floats up, cools down and turns into rain. That is the water cycle!','Where does steam go?'],
    ['burn','Wood + Fire = Ash and smoke','Wood burns!','What burns?'],
    ['oil','Oil + Fire = Big flames','Oil burns really fast!','Try fire on oil.'],
    ['float','Oil floats on water','Oil is lighter than water, so it floats on top!','What floats on water?'],
    ['dissolve','Salt + Water = Salt water','The salt dissolves: it is still in the water, too small to see!','Where does salt go in water?'],
    ['saltice','Salt melts ice','Salt melts ice. That is why salt goes on icy roads!','What does salt do to ice?'],
    ['evap','Heat + Salt water = Salt','The water boils away and the salt is left behind!','Can you get the salt back out of salt water?'],
    ['acid','Acid eats stone and metal','Acid dissolves stone and metal!','What can acid eat?'],
    ['safe','Acid can\'t hurt glass','Glass is safe from acid. That is why scientists keep acid in glass bottles!','Is anything safe from acid?'],
    ['rust','Metal + Water = Rust','Wet metal slowly turns into rust!','What happens to metal in water?'],
    ['boom','Fire + Boom powder = Boom!','Boom powder explodes when it gets hot!','What happens to boom powder near fire?'],
    ['circuit','Battery + Metal + Lamp = Light','Electricity runs along the metal and lights the lamp!','Can you make a lamp light up?'],
    ['conduct','Salt water carries electricity','Salt water carries electricity. Pure water hardly does!','Does electricity go through water?'],
    ['fulgurite','Lightning + Sand = Glass','Lightning is so hot it melts sand into glass!','What does lightning do to sand?'],
    ['mud','Dirt + Water = Mud','Dirt soaks up water and turns into mud!','What does water do to dirt?'],
    ['meltrock','Lots of heat + Stone = Lava','Enough heat melts rock back into lava!','Can you melt stone?'],
    ['condense','Cold + Steam = Water','Cold turns steam back into water!','What does cold do to steam?'],
    ['chain','Chain reaction!','One TNT set off the next one!','What happens when TNT sits next to TNT?'],
    ['fuse','Fuse + Fire = Boom','The flame crept along the fuse and set off the boom!','Can a fuse light something far away?'],
    ['firework','Fireworks!','Fireworks shoot up and burst into colors!','What do fireworks do?'],
    ['thermite','Thermite melts metal','Thermite burns hotter than lava. It melts metal!','What can melt metal?'],
    ['ln2','Liquid nitrogen freezes water','Liquid nitrogen is so cold it freezes water instantly!','What does liquid nitrogen do to water?'],
    ['mercury','Sand floats on mercury','Mercury is so heavy that sand floats on top of it!','What floats on mercury?'],
    ['nitro','Drop the nitro!','Nitro explodes when it hits the ground hard!','What happens if you drop nitro?'],
    ['gasboom','Fire gas goes WHOOSH','The gas caught fire all at once!','What does fire do to fire gas?'],
    ['magnet','Magnets pull iron','The magnet pulled the iron filings!','What does a magnet pull?']];
  const EQ={stone:['Lava cools','lava + H₂O → rock + steam','Melted rock is 1,200 °C. Water cools it so fast it turns solid.'],
    steam:['Boiling','H₂O (liquid) → H₂O (gas)','Water boils at 100 °C.'],
    glass:['Making glass','SiO₂ (sand) + heat → glass','Sand melts at about 1,700 °C.'],
    flower:['Photosynthesis','6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂','Plants make sugar from air, water and sunlight, and give us oxygen.'],
    grow:['Plants drink','roots pull up H₂O','Water travels up the stem to every leaf.'],
    melt:['Melting','H₂O (solid) → H₂O (liquid)','Ice melts at 0 °C.'],
    freeze:['Freezing','H₂O (liquid) → H₂O (solid)','Below 0 °C water freezes. Ice takes up more room than water.'],
    rain:['The water cycle','evaporate → condense → rain','Steam cools high up and falls back down as rain.'],
    burn:['Burning wood','C₆H₁₀O₅ + 6O₂ → 6CO₂ + 5H₂O','Burning needs fuel, heat and oxygen. Take one away and the fire goes out.'],
    oil:['Burning oil','oil (C and H) + O₂ → CO₂ + H₂O + heat','Oil holds lots of stored energy, so it burns fast and hot.'],
    float:['Floating','oil ρ = 0.9 &lt; water ρ = 1.0','The lighter liquid always ends up on top.'],
    dissolve:['Dissolving','NaCl → Na⁺ + Cl⁻ (in water)','Water pulls salt apart into tiny pieces too small to see.'],
    saltice:['Salt melts ice','salt water freezes at about −21 °C','Salt makes it harder for water to freeze, so the ice melts.'],
    evap:['Evaporation','salt water + heat → steam + salt','Only the water boils off. The salt stays behind. That is how sea salt is made.'],
    acid:['Acid','acid + rock → salt + water + CO₂','Acid breaks the bonds that hold stone and metal together.'],
    safe:['Glass resists acid','glass (SiO₂) + acid → no reaction','Glass is so stable that most acids cannot break it.'],
    rust:['Rusting','4Fe + 3O₂ + water → 2Fe₂O₃ (rust)','Iron joins with oxygen when it is wet. Salt water makes it rust faster.'],
    boom:['Explosion','fuel + oxidizer → hot gas, FAST','An explosion is burning that happens all at once.'],
    circuit:['A circuit','battery → wire → lamp','Electricity flows along metal from the battery to the lamp.'],
    conduct:['Conductors','salt water: Na⁺ and Cl⁻ carry charge','The tiny salt pieces carry the electricity. Pure water has almost none.'],
    fulgurite:['Fulgurite','lightning (30,000 °C) + sand → glass','Real lightning makes glass tubes in sand called fulgurites.'],
    mud:['Mud','dirt + H₂O → mud','Water fills the gaps between the bits of dirt.'],
    meltrock:['Melting rock','stone + heat (1,200 °C) → lava','Deep underground it is hot enough to melt rock. That is magma.'],
    condense:['Condensing','H₂O (gas) → H₂O (liquid)','Cold steam turns back into drops. That is how clouds form.'],
    chain:['Chain reaction','one blast → heat + shock → next blast','Each explosion gives the next one the energy it needs to start.'],
    fuse:['Fuses','a slow flame carries fire along','Fuses burn at a steady speed, so you know when the boom comes.'],
    firework:['Fireworks','metal salts + heat → colored light','Strontium makes red, copper makes blue, sodium makes yellow.'],
    thermite:['Thermite','Fe₂O₃ + 2Al → 2Fe + Al₂O₃ + heat','It reaches 2,500 °C and brings its own oxygen, so water cannot put it out.'],
    ln2:['Liquid nitrogen','N₂ (liquid) at −196 °C','The air we breathe is mostly nitrogen. Cooled enough, it turns into a liquid.'],
    mercury:['Density','sand ρ = 2.6 &lt; mercury ρ = 13.5','Anything lighter than a liquid floats on it, even sand on a metal.'],
    nitro:['Shock-sensitive','nitroglycerin + bump → boom','Some chemicals are so unstable that a bump gives them enough energy to explode.'],
    gasboom:['Burning gas','CH₄ + 2O₂ → CO₂ + 2H₂O','Gas mixed with air burns all at once. That is why gas leaks are dangerous.'],
    magnet:['Magnetism','magnets pull iron, nickel and cobalt','Iron is full of tiny magnets that line up and get pulled.']};
  const SCENES=[['volcano','t-volcano','Volcano'],['garden','t-garden','Garden'],['winter','t-winter','Winter'],['tank','t-tank','Fish tank'],['circuit','t-circuit','Circuit'],['lab','t-lab','Acid lab'],['boom','t-boom','Demolition'],['xdis','j21','Salt or sand?'],['xoil','j13','Oil or water?'],['xice','j11','Melt the ice'],['xburn','j4','Will it burn?'],['empty','t-empty','Empty']];

  /* a pixel picture as html; em() swaps the emoji of the old lists for our jars and signs */
  const pic=(n,px)=>{const a=art._A&&art._A.get('sand'),r=a&&a.map[n];if(!r)return '';const k=px/Math.max(r[2],r[3]),f=v=>(v*k).toFixed(2)+'px';return `<span class="spr eb-p" aria-hidden="true" style="display:inline-block;flex:none;width:${f(r[2])};height:${f(r[3])};background:url('${a.url}') ${f(-r[0])} ${f(-r[1])}/${f(a.map._[0])} ${f(a.map._[1])} no-repeat"></span>`};
  const EM={'❓':'t-q','🤝':'t-same','⬆️':'t-up','💧':'j2','🧂':'j21','🏖️':'j1','🛢️':'j13','🧊':'j11','🔥':'j5','🪵':'j4','🪨':'j3','🌋':'j6','🟫':'j32','🌰':'j9','🔩':'j24','🧨':'j26','♨️':'j7','🎯':'t-star','😮':'bang','✅':'t-star','+':'t-plus','=':'t-eq'};
  const em=(t,px)=>t.replace(/❓|🤝|⬆️|💧|🧂|🏖️|🛢️|🧊|🔥|🪵|🪨|🌋|🟫|🌰|🔩|🧨|♨️|🎯|😮|✅|\+|=/gu,e=>pic(EM[e],e==='+'||e==='='?px*.45:px));
  const jar=(t,px)=>pic(t===ERASE?'t-erase':'j'+t,px);
  stage.innerHTML=`<div class="simwrap"><div class="simarea"><canvas class="simcv" aria-label="Element sandbox"></canvas><div class="simhint" id="hint"></div>
      <button class="discbtn" id="discbtn">${pic('t-disc',26)} <span id="dcount">0</span>/${DISC.length}</button><div class="discpanel" id="disc" hidden></div></div>
    <div class="dock eb-dock">${little?`<div class="eb-bar eb-lbar" id="lbar">${LITTLE.map(([t,p])=>`<button class="eb-lb" data-le="${t}" aria-label="${t===ERASE?'Eraser':EL[t][0]}"><span class="eb-lsw">${jar(t,54)}</span></button>`).join('')}
      <button class="eb-lb eb-rain" id="rain" aria-label="Rain"><span class="eb-lsw">${pic('t-rain',58)}</span></button><button class="eb-lb eb-pal" data-pal="1" aria-haspopup="menu" aria-label="Friends"><span class="eb-lsw">${pic('t-pal',54)}</span></button><button class="eb-lb eb-more" id="more" aria-label="Hold for all the elements"><span class="eb-lsw">${pic('t-more',44)}</span></button></div>`:''}
      <div class="eb-bar" id="bar"${little?' hidden':''}>${little?'<button class="eb-b" id="lmode" title="Little box"><span class="ti">'+pic("t-star",30)+'</span><span class="eb-l">Little</span></button>':''}
      <button class="eb-b eb-el" id="elbtn" aria-haspopup="menu" title="Elements"><span class="eb-sw"></span><span class="eb-l" id="elname">Sand</span></button>
      <button class="eb-b" id="toolbtn" aria-haspopup="menu" title="Tools"><span class="ti" id="tooli">${pic('t-draw',30)}</span><span class="eb-l" id="tooll">Draw</span></button>
      <button class="eb-b" id="sizebtn" aria-haspopup="menu" title="Brush size"><span class="ti"><span class="dot" id="sized"></span></span><span class="eb-l" id="sizel">Medium</span></button>
      <span class="eb-gap"></span>
      <button class="eb-b" id="pause" title="Freeze"><span class="ti">${pic('t-pause',30)}</span><span class="eb-l">Freeze</span></button>
      <button class="eb-b" id="stepbtn" title="One step" disabled><span class="ti">${pic('t-step',30)}</span><span class="eb-l">Step</span></button>
      <button class="eb-b" id="speed" title="Speed"><span class="ti">${pic('t-play',30)}</span><span class="eb-l">1×</span></button>
      <button class="eb-b" id="undo" title="Undo"><span class="ti">${pic('t-undo',30)}</span><span class="eb-l">Undo</span></button>
      <button class="eb-b" id="zoom" title="Grain size"><span class="ti">${pic('t-zoom',30)}</span><span class="eb-l">${little?'Small':'Tiny'}</span></button>
      <button class="eb-b" id="scenes" aria-haspopup="menu" title="Worlds"><span class="ti">${pic('t-worlds',30)}</span><span class="eb-l">Worlds</span></button>
      <button class="eb-b" data-pal="1" aria-haspopup="menu" title="Friends"><span class="ti">${pic('t-pal',30)}</span><span class="eb-l">Friends</span></button>
    </div></div></div>`;
  const $=q=>stage.querySelector(q),cv=$('canvas'),screen=cv.getContext('2d'),hintEl=$('#hint'),discEl=$('#disc');
  const eqLog=[];
  /* the two standing info cards: every line is a whole sentence, so it can be recorded and read aloud when the card opens */
  const CARD_HI=['Mix things and watch for a reaction.','Its equation shows up here.'],
    CARD_READ=['First what you start with, then an arrow, then what you get.','In real chemistry, atoms never disappear. They just swap partners.','In this game, fire, acid and the eraser do make things vanish, to keep the screen tidy.'];
  const pauseHtml=v=>`<span class="ti">${pic(v?'t-play':'t-pause',30)}</span><span class="eb-l">${v?'Play':'Freeze'}</span>`;
  stage.querySelector('.simwrap').style.setProperty('--eb-star',`url("${art.css('sand','t-star')}")`);
  const ov=fxOverlay($('.simarea'));
  function ovUpdate(){ov.set((eqLog.length?eqLog.slice(-3).reverse().map(k=>{const e=EQ[k];if(!e)return'';return `<div class="fx ${k===eqLog[eqLog.length-1]?'hot':''}"><span class="tag">${e[0]}</span><div class="row">${e[1]}</div><div class="row note">${e[2]}</div></div>`}).join('')
      :`<div class="fx hot"><span class="tag">Chemistry</span><div class="row">${CARD_HI.join(' ')}</div></div>`)+
      `<div class="fx"><span class="tag">Reading an equation</span><div class="row">${CARD_READ[0]}</div><div class="row note">${CARD_READ[1]} ${CARD_READ[2]}</div></div>`)}
  ovUpdate();
  const hint=makeHint(hintEl);
  /* a hint with a picture in front; say() speaks the line, so the bubble itself stays quiet */
  const hintPic=(p,t,ms)=>{hint('\u200b'+t,ms);if(hintEl.textContent==='\u200b'+t)hintEl.innerHTML=p+' '+t};

  /* ---------- the grid ---------- */
  let ctx=screen;   /* where the drawing functions draw: the screen, or nowhere (see NOWHERE) */
  let dims=fitCanvas(cv),cs=little?3:2,grainI=little?1:0,cols,rows,N,T,Sh,L,C,Q,Qp,V,img,buf,gcv,gctx,glowImg,glowBuf,glowCv,glowCtx,CC,CR,awake,awakeN,G=3;
  let cur=SAND,tool='draw',sizeI=little?3:2,paused=false,speedI=1,tick=1,frame=0,stepN=0,elecOn=false,flash=0;
  const found=new Set();
  function alloc(){N=cols*rows;T=new Uint8Array(N);Sh=new Uint8Array(N);L=new Uint8Array(N);C=new Uint8Array(N);Q=new Uint8Array(N);Qp=new Uint8Array(N);V=new Uint8Array(N);
    CC=Math.ceil(cols/16);CR=Math.ceil(rows/16);awake=new Uint8Array(CC*CR).fill(1);awakeN=new Uint8Array(CC*CR).fill(1);G=Math.max(1,Math.round(5/cs));
    gcv=document.createElement('canvas');gcv.width=cols;gcv.height=rows;gctx=gcv.getContext('2d');img=gctx.createImageData(cols,rows);buf=new Uint32Array(img.data.buffer);
    glowCv=document.createElement('canvas');glowCv.width=cols;glowCv.height=rows;glowCtx=glowCv.getContext('2d');glowImg=glowCtx.createImageData(cols,rows);glowBuf=new Uint32Array(glowImg.data.buffer)}
  /* bring an old picture into a new grid: 'bottom' keeps the floor where it was (resizing), 'scale' stretches it (zoom, loading) */
  function regrid(mode){if(typeof mode==='string')blobs=[];const old=T?{T,Sh,L,cols,rows}:null;cols=Math.ceil(dims.w/cs);rows=Math.ceil(dims.h/cs);alloc();if(!old)return;
    if(mode==='scale'){for(let y=0;y<rows;y++){const oy=Math.min(old.rows-1,(y*old.rows/rows)|0);for(let x=0;x<cols;x++){const a=oy*old.cols+Math.min(old.cols-1,(x*old.cols/cols)|0),b=y*cols+x;T[b]=old.T[a];Sh[b]=old.Sh[a];L[b]=old.L[a]}}}
    else for(let y=0;y<Math.min(rows,old.rows);y++)for(let x=0;x<Math.min(cols,old.cols);x++){const a=(old.rows-1-y)*old.cols+x,b=(rows-1-y)*cols+x;T[b]=old.T[a];Sh[b]=old.Sh[a];L[b]=old.L[a]}}
  regrid();
  const rnd=Math.random;
  function wake(i){const x=i%cols,y=(i/cols)|0,cx=x>>4,cy=y>>4,k=cy*CC+cx;awakeN[k]=1;const lx=x&15,ly=y&15;
    if(lx===0&&cx>0)awakeN[k-1]=1;else if(lx===15&&cx<CC-1)awakeN[k+1]=1;if(ly===0&&cy>0)awakeN[k-CC]=1;else if(ly===15&&cy<CR-1)awakeN[k+CC]=1}
  const wakeAll=()=>{awake.fill(1);awakeN.fill(1)};
  const set=(i,t,l)=>{T[i]=t;L[i]=l||0;Q[i]=0;V[i]=0;if(t!==FLOWER&&t!==STEM)Sh[i]=(rnd()*255)|0;C[i]=tick;wake(i)};
  /* what things are like: density for sinking, and families */
  const D=new Float32Array(64),LIQ=new Uint8Array(64),GASF=new Uint8Array(64),MOV=new Uint8Array(64),COND=new Uint8Array(64),FLAM=new Uint8Array(64),HARD=new Uint8Array(64),IGN=new Uint8Array(64);
  Object.entries({[SAND]:4,[WATER]:2,[OIL]:1,[LAVA]:3,[SEED]:4,[SNOW]:1.5,[FISH]:2.5,[BUG]:4,[SALT]:3.8,[SALTW]:2.2,[ACID]:2.1,[RUST]:3.5,[BOOM]:3.5,[DIRT]:4,[MUD]:3,[NITRO]:2.3,[FIREWORK]:3.5,[THERMITE]:4,[ASH]:1.2,[LN2]:1.5,[HONEY]:2.4,[MERCURY]:9,[CONCRETE]:3.4,[GRAVEL]:4.5,[IRON]:4.2,[ANT]:3}).forEach(([k,v])=>D[k]=v);
  for(const t of [WATER,OIL,LAVA,SALTW,ACID,NITRO,LN2,HONEY,MERCURY,CONCRETE])LIQ[t]=1;for(const t of [STEAM,SMOKE,FIRE,GAS,FWSPARK])GASF[t]=1;
  for(const t of [SAND,WATER,OIL,LAVA,SEED,SNOW,FISH,BUG,SALT,SALTW,ACID,RUST,BOOM,DIRT,MUD,STEAM,SMOKE,FIRE,EMBER,SPARK,NITRO,FIREWORK,FWSPARK,THERMITE,GAS,ASH,LN2,HONEY,MERCURY,CONCRETE,GRAVEL,ANT,IRON])MOV[t]=1;
  COND[METAL]=1;COND[SALTW]=1;COND[MERCURY]=1;COND[IRON]=1;for(const t of [WOOD,PLANT,STEM,FLOWER,SEED,OIL])FLAM[t]=1;for(const t of [WALL,GLASS,STONE,METAL,BATTERY,CLONE,DRAIN,LAMP,BHOLE,FAN,MAGNET])HARD[t]=1;
  for(const t of [TNT,BOOM,NITRO,FUSE,FIREWORK,THERMITE,GAS,COAL])IGN[t]=1;
  const canSink=(t,d)=>t===EMPTY||GASF[t]===1||(LIQ[t]===1&&D[t]<d);
  function mv(i,j){const t=T[j],s=Sh[j],l=L[j],q=Q[j],v=V[j];T[j]=T[i];Sh[j]=Sh[i];L[j]=L[i];Q[j]=Q[i];V[j]=V[i];T[i]=t;Sh[i]=s;L[i]=l;Q[i]=q;V[i]=v;C[j]=tick;wake(i);wake(j);
    if(T[j]===WATER&&t===OIL)discover('float',j)}
  /* falling: V is the speed in sixteenths of a cell per step. It builds up gently, so a stream reads as a stream; every
     grain has its own top speed, so rows of grains stretch into streaks. Light things sink at half pace. */
  /* something falls through flame or steam: the flame goes out, the steam steps aside (it used to be thrown up the stream) */
  const aside=b=>{const x=b%cols;if(T[b]!==FIRE)for(const o of stepN&1?LR:RL)if(x+o>=0&&x+o<cols&&T[b+o]===EMPTY){mv(b,b+o);return}T[b]=EMPTY;L[b]=0};
  const VTOP=()=>Math.min(90,Math.round(130/cs));
  function fall(i,y,d,top){const b=i+cols;if(!canSink(T[b],d))return -1;
    if(LIQ[T[b]]){V[i]=8;if(d<3&&stepN&1){C[i]=tick;wake(i);return i}mv(i,b);V[b]=8;return b}if(GASF[T[b]])aside(b);
    const v=Math.min(Math.max(V[i]+1,8),top||VTOP()-(Sh[i]&7)),n=(v+(stepN*5&15))>>4;if(!n){V[i]=v;C[i]=tick;wake(i);return i}
    let j=b;for(let k=1;k<n&&y+k<rows-1;k++){const q=j+cols;if(T[q]===EMPTY)j=q;else break}
    mv(i,j);V[j]=v;return j}
  /* a grain that starts down a slope keeps running, so heaps spread out while you pour and don't grow into spikes */
  function slide(i,x,y,dx,n){while(n-->0&&y<rows-1){const nx=x+dx;if(nx<0||nx>=cols||T[i+cols]===EMPTY)return;const j=i+cols+dx;if(T[j]!==EMPTY||T[i+dx]!==EMPTY)return;mv(i,j);V[j]=14;i=j;x=nx;y++}}
  /* in mid-air behind a slower grain: queue up behind it, so a stream keeps together */
  const follow=i=>{const b=i+cols;if(!V[b]||!MOV[T[b]]||GASF[T[b]])return false;if(V[i]>V[b])V[i]=V[b];wake(i);return true};
  function powder(i,x,y,d,soft){
    if(y>=rows-1){V[i]=0;return false}if(fall(i,y,d)>=0||follow(i))return true;
    const b=i+cols,s=rnd()<.5?-1:1;for(const dx of [s,-s]){const nx=x+dx;if(nx<0||nx>=cols)continue;if(canSink(T[b+dx],d)&&canSink(T[i+dx],d)){if(LIQ[T[b+dx]]&&d<3&&stepN&1){wake(i);return true}mv(i,b+dx);V[b+dx]=14;slide(b+dx,nx,y+1,dx,5);return true}}
    /* sand rolls on over a gentle step too, so it makes dunes and not spikes */
    if(soft)for(const dx of [s,-s]){const nx=x+dx*2;if(nx<0||nx>=cols)continue;if(T[i+dx]===EMPTY&&T[i+dx*2]===EMPTY&&T[b+dx*2]===EMPTY){mv(i,b+dx*2);V[b+dx*2]=14;return true}}
    V[i]=0;return false}
  /* liquids fall, slip down a side, or look along the surface for the nearest lower spot and run to it. With nothing lower in
     reach they stay put, so a pool lies flat and still. */
  function liquid(i,x,y,d,disp,reach=40,top=0){
    if(y<rows-1){if(fall(i,y,d,top)>=0||follow(i))return true;const b=i+cols;
      const s=rnd()<.5?-1:1;for(const dx of [s,-s]){const nx=x+dx;if(nx<0||nx>=cols)continue;if(canSink(T[b+dx],d)){if(LIQ[T[b+dx]]&&d<3&&stepN&1){wake(i);return true}mv(i,b+dx);V[b+dx]=10;if(disp>1)slide(b+dx,nx,y+1,dx,7);return true}}}
    V[i]=0;if(y>=rows-1)return false;
    let bk=reach+1,bd=0;for(const dx of (Sh[i]&1?RL:LR))for(let k=1;k<bk;k++){const nx=x+dx*k;if(nx<0||nx>=cols)break;const q=i+dx*k;if(T[q]!==EMPTY&&!GASF[T[q]])break;if(canSink(T[q+cols],d)){bk=k;bd=dx;break}}
    if(!bd)return false;mv(i,i+bd*Math.min(bk,disp));return true}
  const LR=[-1,1],RL=[1,-1];
  /* does this lava rest on something, or is it part of a stream that is still coming down? */
  const rests=i=>{for(let k=0,b=i;k<90;k++,b+=cols){if(b>=N)return true;if(V[b]>0)return false;const t=T[b];if(t!==LAVA)return !(t===EMPTY||GASF[t]||LIQ[t])}return true};
  /* new rock closes the thin gaps beside it (water in them boils off), so it sets as one solid lump, not as crumbs */
  const RK=t=>t===STONE||t===LAVA,knit=(i,x)=>{for(const o of[-cols,cols,x>0?-1:0,x<cols-1?1:0]){const j=i+o,t=T[j];if(!o||(t!==WATER&&t!==SALTW&&t!==EMPTY&&!GASF[t]))continue;const X=j%cols;if((X>0&&X<cols-1&&RK(T[j-1])&&RK(T[j+1]))||(j>=cols&&j+cols<N&&RK(T[j-cols])&&RK(T[j+cols])))set(j,STONE,1)}};
  const pooled=j=>{let n=0;for(const o of[-cols,cols,-1,1]){const t=T[j+o];if(t===WATER||t===SALTW)n++}return n>1};
  /* rock that set from lava (L is 1) and hangs on nothing comes down in one piece. Rock a child drew stays where it was drawn */
  let born=false;
  function looseRock(){if(!born||stepN%30)return;const seen=new Uint8Array(N);let any=false;
    for(let i=0;i<N;i++){if(seen[i]||T[i]!==STONE||L[i]!==1)continue;any=true;const c=[i];seen[i]=1;let held=false;
      for(let k=0;k<c.length;k++){const j=c[k],x=j%cols;if(L[j]!==1||j+cols>=N)held=true;else{const u=T[j+cols];if(u!==STONE&&u!==LAVA&&u!==EMPTY&&!GASF[u]&&!LIQ[u])held=true}
        if(held&&L[j]!==1)continue;for(const o of[-cols,cols,x>0?-1:0,x<cols-1?1:0]){const n=j+o;if(o&&n>=0&&n<N&&!seen[n]&&T[n]===STONE){if(L[n]!==1){held=true;continue}seen[n]=1;c.push(n)}}}
      if(!held&&!blobs.some(b=>b.c.includes(c[0]))){c.sort((p,q)=>q-p);blobs.push({t:STONE,c,v:8})}}
    born=any}
  /* water that boils down below sends its steam up from the surface of the pool, not from a hole in it */
  const puffUp=x=>{const y=(sy?sy[x]:0)-1;if(y>0&&T[y*cols+x]===EMPTY)set(y*cols+x,STEAM,80+(rnd()*70|0))};
  /* A pool finds its level: columns of the same liquid that touch share one surface, and the high ones hand grains to the low
     ones, a little every step (lava slowly). No grain is made or lost; a flat pool costs nothing and falls asleep. */
  let sy=null,st=null;const HEAP=new Uint8Array(64);for(const t of [SAND,SALT,DIRT,SNOW,ASH,RUST,IRON,SEED,LAVA])HEAP[t]=1;
  /* do two neighbour columns of a pool touch? (grains on the move leave little holes, so look a few rows down) */
  const joined=(b,t)=>{const y=Math.max(sy[b],sy[b-1]);for(let r=0;r<4&&y+r<rows;r++){const i=(y+r)*cols+b;if(T[i]===t&&T[i-1]===t)return true}return false};
  function level(){if(!sy||sy.length!==cols){sy=new Int16Array(cols);st=new Uint8Array(cols)}
    for(let x=0;x<cols;x++){let y=0,i=x;while(y<rows&&(T[i]===EMPTY||GASF[T[i]]||(MOV[T[i]]&&(V[i]>(T[i]===LAVA?0:18)||V[i]>0&&y<rows-1&&T[i+cols]===EMPTY)))){y++;i+=cols}sy[x]=y;st[x]=y<rows&&LIQ[T[i]]?T[i]:0}
    /* heaps: a grain on a slope steeper than 45 degrees rolls to the next column, all the way down in one go */
    for(let q=0;q<12;q++){const r=(stepN+q)&1;let any=q<1;for(let k=0;k<cols;k++){const x=r?k:cols-1-k,i=sy[x]*cols+x;if(sy[x]>=rows||!HEAP[T[i]])continue;const n=x+(r?1:-1);if(n<0||n>=cols||sy[n]-sy[x]<(T[i]===LAVA?3:2))continue;const j=(sy[n]-1)*cols+n;if(T[j]!==EMPTY)continue;
        mv(i,j);V[j]=0;sy[n]--;sy[x]++;st[n]=0;const u=T[i+cols];st[x]=sy[x]<rows&&LIQ[u]?u:0;any=true}if(!any)break}
    for(let a=0;a<cols;){const t=st[a];if(!t||t===HONEY||t===CONCRETE){a++;continue}let b=a+1,sum=sy[a];
      while(b<cols&&st[b]===t&&joined(b,t))sum+=sy[b++];
      if(b-a>2){const m=sum/(b-a),k=t===LAVA?.012:.05;let give=0,take=0;for(let x=a;x<b;x++){const e=m-sy[x];if(e>.7)give+=e;else if(e<-.7)take-=e}
        if(give>2&&take>2){let n=Math.ceil(Math.min(give,take)*k),lo=a,g2=0;const from=[];
          for(let x=a;x<b&&from.length<n;x++){const e=m-sy[x];if(e>.7){let q=Math.min(8,Math.floor(Math.max(e*k,.2)+rnd()));for(let r=0;r<q&&from.length<n;r++){const i=(sy[x]+r)*cols+x;if(T[i]!==t)break;from.push(i)}}}
          for(let x=a;x<b&&g2<from.length;x++){const e=sy[x]-m;if(e>.7){let q=Math.min(8,Math.ceil(e*k));for(let r=1;r<=q&&g2<from.length;r++){const j=(sy[x]-r)*cols+x;if(j<0||(T[j]!==EMPTY&&!GASF[T[j]]))break;const i=from[g2++];mv(i,j);V[j]=0}}}}}
      a=b}}
  /* gases drift up together on a slow, winding breeze */
  function gas(i,x,y){if(stepN&1){wake(i);return false}
    const w=Math.sin(y*.05*cs/3+x*.013+frame*.011)*.8+(rnd()-.5)*1.7,dx=w<-.55?-1:w>.55?1:0,nx=x+dx;
    if(y>0&&nx>=0&&nx<cols){const j=i-cols+dx,t=T[j];if(t===EMPTY||(LIQ[t]&&t!==LAVA&&rnd()<.4)){mv(i,j);return true}}
    const ex=rnd()<.5?-1:1;if(x+ex>=0&&x+ex<cols&&T[i+ex]===EMPTY&&rnd()<.5){mv(i,i+ex);return true}return false}
  const NB=[0,0,0,0];
  function nbrs(i,x,y){NB[0]=y>0?i-cols:-1;NB[1]=y<rows-1?i+cols:-1;NB[2]=x>0?i-1:-1;NB[3]=x<cols-1?i+1:-1;return NB}
  const has=(i,x,y,t)=>{const n=nbrs(i,x,y);for(const j of n)if(j>=0&&T[j]===t)return j;return -1};

  /* ---------- discoveries ---------- */
  const DISC_IC={icefloat:'🧊',stone:'🪨',steam:'♨️',glass:'🔮',flower:'🌼',grow:'🌱',melt:'💧',freeze:'🧊',rain:'🌧️',burn:'🔥',oil:'🛢️',float:'🔵',dissolve:'🧂',saltice:'🧂',evap:'☀️',acid:'🧪',safe:'🧪',
    rust:'🔩',boom:'💥',circuit:'💡',conduct:'⚡',fulgurite:'⚡',mud:'🟫',meltrock:'🌋',condense:'💧',chain:'💥',fuse:'🧨',firework:'🎆',thermite:'🔥',ln2:'❄️',mercury:'🎉',nitro:'💣',gasboom:'💨',magnet:'🧲'};
  /* a discovery is something the child made: worlds that run by themselves show nothing until someone has touched them.
     Cards come one at a time in one place at the top, never over the reaction; a third one in a row stays in the list only */
  let touched=false,cardAt=-1e9;const cardQ=[];
  function discover(k,i){if(found.has(k)||(!touched&&/^(volcano|garden|winter|tank)$/.test(sceneNow)))return;found.add(k);chal.hit(k);eqLog.push(k);ovUpdate();const d=DISC.find(q=>q[0]===k);if(!d)return;rewards.discover('sand.'+k,DISC_IC[k]||'🔬',d[2]);
    addStar();$('#dcount').textContent=found.size;drawDisc();if(cardQ.length<2)cardQ.push(d);
    if(found.size===DISC.length)g.later(()=>{cheer();party();say('You found every discovery! You are a real scientist!')},2500)}
  function nextCard(){if(!cardQ.length||frame-cardAt<200)return;cardAt=frame;const d=cardQ.shift(),r=cv.getBoundingClientRect();hintEl.classList.remove('show');floaty(stage,r.left+r.width/2,r.top+70,d[1]);say(d[2]);tone(660,.15,'triangle');tone(990,.25,'triangle',.18,.12)}
  function drawDisc(){discEl.innerHTML=`<h3>Discoveries</h3><ul>${DISC.map(d=>`<li class="${found.has(d[0])?'got':''}">${found.has(d[0])?pic('t-star',22)+' '+d[1]:pic('t-q',20)+' '+d[3]}</li>`).join('')}</ul><button class="pbtn" id="dclose">Close</button>`}
  /* Picture challenge cards: the easy discoveries first, shown as pictures. */
  const chal=challengeCards($('.simarea'),g,{game:'sand',cls:'chal-low',isDone:k=>found.has(k),cards:[
    {id:'mud',pic:em('🟫 + 💧 = ❓',38),say:'Mix dirt and water. What do you get?'},{id:'flower',pic:em('🌰 + 💧 = ❓',38),say:'Give the seeds some water. What grows?'},
    {id:'stone',pic:em('🌋 + 💧 = ❓',38),say:'What happens when lava touches water?'},{id:'melt',pic:em('🧊 + 🔥 = ❓',38),say:'What does heat do to ice?'},
    {id:'steam',pic:em('💧 + 🔥 = ❓',38),say:'What does heat do to water?'},{id:'burn',pic:em('🪵 + 🔥 = ❓',38),say:'Put fire on wood. What happens?'},
    {id:'glass',pic:em('🏖️ + 🌋 = ❓',38),say:'What does lava do to sand?'},{id:'dissolve',pic:em('🧂 + 💧 = ❓',38),say:'Put salt in water. Where does it go?'},
    {id:'float',pic:em('🛢️ + 💧 = ❓',38),say:'Pour oil on water. Does it sink or float?'},{id:'rust',pic:em('🔩 + 💧 = ❓',38),say:'Put water on metal and wait. What happens?'},
    {id:'boom',pic:em('🧨 + 🔥 = ❓',38),say:'What happens when fire touches boom powder?'},{id:'rain',pic:em('♨️ ⬆️ = ❓',38),say:'Where does steam go when it floats up high?'}]});
  drawDisc();
  $('#discbtn').addEventListener('click',()=>{discEl.hidden=!discEl.hidden;tone(600,.08,'triangle')});
  discEl.addEventListener('click',e=>{if(e.target.id==='dclose')discEl.hidden=true});
  g.listen(stage,'pointerdown',e=>{if(!discEl.hidden&&!discEl.contains(e.target)&&!e.target.closest('#discbtn'))discEl.hidden=true},true);

  /* ---------- explosions ---------- */
  let boomSnd=0;const ringCache=new Map();
  /* light something that burns or explodes; returns true if it was one of those */
  function ignite(j){const t=T[j];if(!IGN[t])return false;const x=j%cols,y=(j/cols)|0;
    if(t===TNT){if(!L[j]){L[j]=2+(rnd()*5|0);wake(j)}}
    else if(t===BOOM)explode(x,y,4*G+2);
    else if(t===NITRO)explode(x,y,6*G+3);
    else if(t===FUSE||t===FIREWORK||t===THERMITE){if(!L[j]){L[j]=t===FUSE?14:t===THERMITE?120:20+(rnd()*25|0);wake(j)}}
    else if(t===GAS){set(j,FIRE,10+(rnd()*20|0));discover('gasboom',j)}
    else if(t===COAL){if(rnd()<.03)set(j,EMBER,255)}
    return true}
  function explode(x0,y0,r=4*G+2){learn.played('sand','think.cause');
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const d2=dx*dx+dy*dy;if(d2>r*r)continue;const x=x0+dx,y=y0+dy;if(x<0||y<0||x>=cols||y>=rows)continue;const j=y*cols+x,t=T[j];
      if(t===WALL||t===BATTERY||t===CLONE||t===DRAIN||t===BHOLE)continue;
      if(t===TNT){if(d2>0){if(!L[j]){L[j]=2+(rnd()*6|0);wake(j);discover('chain',j)}continue}}
      else if(IGN[t]&&t!==GAS&&t!==COAL){if(d2>0){if(t===BOOM||t===NITRO)set(j,FIRE,3);else ignite(j);continue}}
      if(HARD[t]){if(rnd()<.2)set(j,EMPTY);continue}
      if(t===WATER||t===SALTW){if(rnd()<.5)set(j,STEAM,60);continue}
      if(d2<r*r*.4)set(j,FIRE,8+(rnd()*20|0));else if(t!==EMPTY&&t!==FISH&&t!==BUG)set(j,rnd()<.5?SMOKE:EMPTY,30);else if(t===EMPTY&&rnd()<.3)set(j,SMOKE,25)}
    /* the blast throws loose things outward; the far ring moves first so nothing gets pushed into a moved grain */
    const R2=Math.round(r*2.3);let ring=ringCache.get(r);
    if(!ring){ring=[];for(let dy=-R2;dy<=R2;dy++)for(let dx=-R2;dx<=R2;dx++){const d=Math.hypot(dx,dy);if(d>r&&d<=R2)ring.push([dx,dy,d])}ring.sort((a,b)=>b[2]-a[2]);ringCache.set(r,ring)}
    for(const [dx,dy,d] of ring){const x=x0+dx,y=y0+dy;if(x<0||y<0||x>=cols||y>=rows)continue;const j=y*cols+x,t=T[j];if(!MOV[t]||t===FISH||t===BUG||rnd()<.3)continue;
      const ux=dx/d,uy=dy/d,push=1+Math.round((R2-d)/(R2-r)*6*G);let to=j;
      for(let k=1;k<=push;k++){const nx=Math.round(x+ux*k),ny=Math.round(y+uy*k);if(nx<0||ny<0||nx>=cols||ny>=rows)break;const n=ny*cols+nx;if(T[n]===EMPTY||GASF[T[n]])to=n;else break}
      if(to!==j)mv(j,to)}
    blastPets(x0,y0,r);flash=Math.max(flash,r>5*G?8:5);if(boomSnd<=0){boomSnd=6;noise(.5+r*.01,180,.7,.25);tone(55,.4,'sine',.2)}discover('boom',y0*cols+x0)}
  function burst(x0,y0,hue){const r=5*G+3,n=60*G;for(let k=0;k<n;k++){const a=rnd()*6.283,d=r*(.55+.45*rnd()),x=Math.round(x0+Math.cos(a)*d),y=Math.round(y0+Math.sin(a)*d);
      if(x<0||y<0||x>=cols||y>=rows)continue;const j=y*cols+x;if(T[j]===EMPTY||GASF[T[j]]){set(j,FWSPARK,25+(rnd()*30|0));Sh[j]=(hue+rnd()*24)&255}}
    tone(300+rnd()*400,.3,'sine',.12,0,1200);noise(.25,2500,1,.1);discover('firework',y0*cols+x0)}
  /* a force element reaches out: take a few random cells nearby and nudge loose ones one cell toward (or away from) it */
  function pull(i,x,y,R,test,toward,swallow){for(let k=0;k<5;k++){const a=rnd()*6.283,d=1+rnd()*R,px=Math.round(x+Math.cos(a)*d),py=Math.round(y+Math.sin(a)*d);
      if(px<0||py<0||px>=cols||py>=rows)continue;const j=py*cols+px,t=T[j];if(!test(t))continue;
      if(swallow&&d<2.5){set(j,EMPTY);continue}
      const sx=Math.sign(x-px)*(toward?1:-1),sy=Math.sign(y-py)*(toward?1:-1),n=(py+sy)*cols+(px+sx);if(n>=0&&n<N&&(T[n]===EMPTY||GASF[T[n]]))mv(j,n)}}

  /* ---------- one step ---------- */
  function cell(i,x,y){const t=T[i];
    switch(t){
      case SAND:if(!powder(i,x,y,4,true)&&y<rows-1&&T[i+cols]===MERCURY&&rnd()<.02)discover('mercury',i);break;
      case SALT:{if(powder(i,x,y,3.8))break;const n=nbrs(i,x,y);let near=false;
        for(const j of n){if(j<0)continue;const q=T[j];
          if(q===WATER){near=true;if(rnd()<.03){set(j,SALTW);set(i,EMPTY);discover('dissolve',j);return}}
          else if(q===ICE||q===SNOW){near=true;if(rnd()<.03){set(j,WATER);discover('saltice',j)}}}
        if(near)wake(i);break}
      case DIRT:{if(powder(i,x,y,4))break;const w=has(i,x,y,WATER);if(w>=0){wake(i);if(rnd()<.02){set(w,EMPTY);set(i,MUD);discover('mud',i)}}break}
      case MUD:if(rnd()<.3)powder(i,x,y,3);else wake(i);break;
      case RUST:powder(i,x,y,3.5);break;
      /* rock stays where it is, but a crumb that hangs on nothing drops */
      case STONE:{if(y>=rows-1||(T[i+cols]!==EMPTY&&!GASF[T[i+cols]]&&!LIQ[T[i+cols]]))break;let alone=true;for(const j of nbrs(i,x,y))if(j>=0&&j!==i+cols&&T[j]!==EMPTY&&!GASF[T[j]]&&!LIQ[T[j]])alone=false;if(alone)fall(i,y,5);break}
      case BOOM:{const n=nbrs(i,x,y);for(const j of n){if(j<0)continue;const q=T[j];if(q===FIRE||q===EMBER||q===LAVA||q===SPARK||(q===FUSE&&L[j]>1)){explode(x,y,4*G+2);return}}powder(i,x,y,3.5);break}
      case TNT:{if(L[i]>0){wake(i);if(--L[i]===0){explode(x,y,7*G+4);return}}break}
      case NITRO:{const v=V[i];if(v>=30&&(y>=rows-1||!canSink(T[i+cols],2.3))){explode(x,y,6*G+3);discover('nitro',i);return}liquid(i,x,y,2.3,2+G);break}
      case FUSE:{if(L[i]>1){wake(i);{L[i]--;if(L[i]===12){for(const j of nbrs(i,x,y)){if(j<0)continue;const q=T[j];if(q===FUSE&&!L[j]){L[j]=14;wake(j)}else if(IGN[q]&&q!==FUSE){ignite(j);discover('fuse',j)}else if(FLAM[q]&&rnd()<.3)set(j,FIRE,20)}}
          if(y>0&&T[i-cols]===EMPTY&&rnd()<.25)set(i-cols,FIRE,4+(rnd()*6|0))}}else if(L[i]===1)set(i,rnd()<.5?ASH:SMOKE,20);break}
      case FIREWORK:{if(L[i]>1){wake(i);L[i]--;let j=i,moved=0;for(let k=0;k<3;k++){const u=j-cols;if(u>=0&&(T[u]===EMPTY||GASF[T[u]])){mv(j,u);j=u;moved++}else break}
          if(moved&&j+cols<N&&T[j+cols]===EMPTY&&rnd()<.6)set(j+cols,FIRE,3+(rnd()*4|0));
          if(!moved||L[j]<=1){const hue=Sh[j];set(j,EMPTY);burst(j%cols,(j/cols)|0,hue)}}
        else powder(i,x,y,3.5);break}
      case FWSPARK:{if(L[i]>0)L[i]--;if(L[i]===0){set(i,EMPTY);break}wake(i);if(rnd()<.3&&y<rows-1&&T[i+cols]===EMPTY)mv(i,i+cols);else if(rnd()<.15){const dx=rnd()<.5?-1:1;if(x+dx>=0&&x+dx<cols&&T[i+dx]===EMPTY)mv(i,i+dx)}break}
      case THERMITE:{if(L[i]>1){wake(i);L[i]--;
          for(const j of nbrs(i,x,y)){if(j<0)continue;const q=T[j];
            if(q===METAL||q===IRON){if(rnd()<.08){set(j,LAVA);discover('thermite',j)}}else if(q===STONE&&rnd()<.03)set(j,LAVA);else if(q===SAND&&rnd()<.1)set(j,GLASS);
            else if(q===WATER||q===SALTW||q===ICE||q===SNOW){if(rnd()<.2)set(j,STEAM,60)}else if(IGN[q])ignite(j);else if(FLAM[q])set(j,FIRE,25)}
          if(y>0&&T[i-cols]===EMPTY&&rnd()<.3)set(i-cols,FIRE,6);powder(i,x,y,4)}
        else if(L[i]===1)set(i,rnd()<.5?ASH:LAVA,0);else powder(i,x,y,4);break}
      case GAS:{if(rnd()<.35){const r=rnd(),dx=r<.33?-1:r<.66?1:0,dy=rnd()<.45?-1:rnd()<.5?1:0,nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<cols&&ny<rows){const j=ny*cols+nx;if(T[j]===EMPTY)mv(i,j)}}else wake(i);break}
      case ASH:if(rnd()<.6)powder(i,x,y,1.2);else wake(i);break;
      case GRAVEL:{if(y>=rows-1){V[i]=0;break}if(fall(i,y,4.5)>=0)break;if(rnd()<.3)powder(i,x,y,4.5);break}
      case IRON:{if(powder(i,x,y,4.2))break;const w=has(i,x,y,WATER),sw=has(i,x,y,SALTW);if(w>=0||sw>=0){wake(i);if(rnd()<(sw>=0?.004:.001)){set(i,RUST);discover('rust',i)}}break}
      case LN2:{wake(i);if(rnd()<.004){set(i,rnd()<.3?SMOKE:EMPTY,15);break}
        for(const j of nbrs(i,x,y)){if(j<0)continue;const q=T[j];
          if(q===WATER){if(rnd()<.3){set(j,ICE);discover('ln2',j)}}else if(q===SALTW){if(rnd()<.08)set(j,ICE)}else if(q===STEAM)set(j,SNOW);
          else if(q===LAVA){set(j,STONE);set(i,SMOKE,15);break}else if(q===FIRE||q===EMBER){set(j,EMPTY);if(rnd()<.3){set(i,SMOKE,15);break}}}
        if(T[i]===LN2)liquid(i,x,y,1.5,2+G);break}
      case HONEY:if(rnd()<.12)liquid(i,x,y,2.4,1);else wake(i);break;
      case MERCURY:liquid(i,x,y,9,2+G);break;
      case CONCRETE:{wake(i);if(rnd()<.0015){set(i,STONE);break}if(rnd()<.35)liquid(i,x,y,3.4,1);break}
      case COAL:break;
      case BHOLE:wake(i);if(rnd()<.6)pull(i,x,y,14*G,t=>MOV[t]&&t!==FISH&&t!==BUG,true,true);break;
      case FAN:{wake(i);for(let k=0;k<2;k++){const up=1+(rnd()*18*G|0),py=y-up;if(py<1)continue;const j=py*cols+x+(rnd()<.5?0:rnd()<.5?-1:1);if(j<cols||j>=N)continue;const t=T[j];
          if(MOV[t]&&t!==FISH&&t!==BUG){const n=j-cols-(rnd()<.5?cols:0);if(n>=0&&(T[n]===EMPTY||GASF[T[n]]))mv(j,n)}}break}
      case MAGNET:{wake(i);pull(i,x,y,16*G,t=>t===IRON,true,false);if(rnd()<.02&&has(i,x,y,IRON)>=0)discover('magnet',i);break}
      case ANT:{if(y<rows-1){const b=i+cols;if(T[b]===EMPTY||GASF[T[b]]){mv(i,b);break}}wake(i);if(rnd()>.4)break;
        const dir=L[i]&1?1:-1,nx=x+dir;if(nx<0||nx>=cols){L[i]^=1;break}const j=i+dir,q=T[j];
        if(q===EMPTY)mv(i,j);
        else if((q===DIRT||q===SAND||q===MUD||q===ASH)&&rnd()<.2)mv(i,j);
        else if(y>0&&T[j-cols]===EMPTY&&T[i-cols]===EMPTY)mv(i,j-cols);
        else if(y<rows-1&&(T[i+cols]===DIRT||T[i+cols]===SAND)&&rnd()<.05)mv(i,i+cols);
        else L[i]^=1;break}
      case SEED:{if(powder(i,x,y,4))break;const n=nbrs(i,x,y);let w=-1;for(const j of n)if(j>=0&&(T[j]===WATER||T[j]===MUD)){w=j;break}
        if(w<0&&y<rows-2){const b2=i+cols*2;if(T[b2]===WATER)w=b2}
        if(w>=0){wake(i);if(rnd()<.06){set(w,T[w]===MUD?DIRT:EMPTY);T[i]=STEM;L[i]=(8+(rnd()*16|0))*G;Sh[i]=(rnd()*255)|0;C[i]=tick;discover('flower',i)}}break}
      case SNOW:{if(rnd()<.55){if(!powder(i,x,y,1.5)&&rnd()<.1){const dx=rnd()<.5?-1:1;if(x+dx>=0&&x+dx<cols&&T[i+dx]===EMPTY)mv(i,i+dx)}}else wake(i);
        if(has(i,x,y,WATER)>=0){wake(i);if(rnd()<.004)set(i,WATER)}break}
      case WATER:liquid(i,x,y,2,3+G*2);break;
      case SALTW:liquid(i,x,y,2.2,3+G*2);break;
      case OIL:{if(!liquid(i,x,y,1,2+G*2)&&y<rows-1&&T[i+cols]===WATER&&rnd()<.02)discover('float',i);break}
      case ACID:{const n=nbrs(i,x,y);let busy=false;
        for(const j of n){if(j<0)continue;const q=T[j];
          if(q===GLASS){if(rnd()<.01)discover('safe',j);continue}
          if(q===STONE||q===METAL||q===RUST||q===WOOD||q===DIRT||q===MUD||q===SAND||q===SALT||q===PLANT||q===STEM||q===FLOWER||q===SEED||q===ICE||q===SNOW||q===BOOM||q===LAMP){busy=true;
            if(rnd()<.04){set(j,rnd()<.4?SMOKE:EMPTY,25);discover('acid',j);if(++L[i]>7){set(i,rnd()<.5?WATER:SMOKE,25);return}}}}
        if(busy)wake(i);liquid(i,x,y,2.1,2+G);break}
      case METAL:{const w=has(i,x,y,WATER),sw=has(i,x,y,SALTW);if(w>=0||sw>=0){wake(i);if(rnd()<(sw>=0?.004:.0008)){set(i,RUST);discover('rust',i)}}break}
      /* lava is thick and slow. It sinks through water glowing, and hardens where it lies: rock grows up from the bottom of a
         pond, and a crust forms on a lava lake when water is poured on it */
      case LAVA:{const n=nbrs(i,x,y);let done=false,busy=false,rock=0;const u=y<rows-1?T[i+cols]:WALL,sinking=u===WATER||u===SALTW||u===EMPTY||GASF[u]===1||(u===LAVA&&V[i+cols]>0);   /* still on its way down: no rock forms in mid-air */
        for(const j of n){if(j<0)continue;const q=T[j];
          if(q===STONE)rock++;
          if(q===WATER||q===SALTW){busy=true;if(rnd()<(sinking?.003:.03))puffUp(j%cols);if(sinking)continue;
            if(!pooled(j)){/* a lone drop just hisses away */if(rnd()<.3)set(j,STEAM,60);continue}
            if(rnd()<.12&&rests(i)){set(i,STONE,1);born=true;knit(i,x);discover('stone',i);done=true;break}continue}
          if(IGN[q]&&q!==BOOM){busy=true;ignite(j);continue}
          if(FLAM[q]){busy=true;if(rnd()<.03){if(q===WOOD){set(j,EMBER,190+(rnd()*60|0));discover('burn',j)}else set(j,FIRE,40+(rnd()*40|0))}}
          else if(q===SAND){busy=true;if(rnd()<.004){set(j,GLASS);discover('glass',j)}}
          else if(q===MUD){busy=true;if(rnd()<.05)set(j,DIRT)}
          else if(q===ICE||q===SNOW){busy=true;if(rnd()<.05){set(j,WATER);discover('melt',j)}}}
        /* a pocket of lava with rock round it cools down too */if(!done&&!sinking&&rock>2&&rnd()<.06&&rests(i)){set(i,STONE,1);born=true;knit(i,x);done=true}
        if(done)break;if(busy)wake(i);
        if(sinking||stepN%3===0)liquid(i,x,y,3,1,26,16+(Sh[i]&3));else wake(i);break}
      case FIRE:{if(L[i]>0)L[i]--;if(L[i]===0){if(rnd()<.12)set(i,SMOKE,70+(rnd()*60|0));else set(i,EMPTY);break}
        wake(i);const n=nbrs(i,x,y);let out=false;
        for(const j of n){if(j<0)continue;const q=T[j];
          if(IGN[q]&&q!==BOOM){if(q!==COAL||rnd()<.3)ignite(j);continue}
          if(q===WATER){set(i,rnd()<.4?STEAM:EMPTY,90);if(rnd()<.12)set(j,STEAM,110);discover('steam',i);out=true;break}
          if(q===SALTW&&rnd()<.15){set(j,SALT);set(i,STEAM,70);discover('evap',j);out=true;break}
          if(q===WOOD&&rnd()<.05){set(j,EMBER,160+(rnd()*90|0));discover('burn',j)}
          else if((q===PLANT||q===STEM||q===FLOWER||q===SEED)&&rnd()<.1)set(j,FIRE,25+(rnd()*20|0));
          else if(q===OIL&&rnd()<.45){set(j,FIRE,25+(rnd()*25|0));discover('oil',j)}
          else if(q===MUD&&rnd()<.05)set(j,DIRT);
          else if((q===ICE||q===SNOW)&&rnd()<.15){set(j,WATER);discover('melt',j)}}
        if(out)break;if(rnd()<.2)gas(i,x,y);break}
      case EMBER:{if(L[i]>0)L[i]--;if(L[i]===0){const r=rnd();set(i,r<.3?ASH:r<.5?SMOKE:EMPTY,110);break}if(stepN&1&&rnd()<.6)L[i]++;wake(i);
        if(y>0&&T[i-cols]===EMPTY&&rnd()<.03)set(i-cols,FIRE,12+(rnd()*14|0));
        const n=nbrs(i,x,y);for(const j of n){if(j<0)continue;const q=T[j];
          if(IGN[q]&&q!==BOOM){ignite(j);continue}
          if(q===WATER){set(i,rnd()<.5?STEAM:ASH,100);if(rnd()<.2)set(j,STEAM,110);discover('steam',i);break}
          if(q===WOOD&&rnd()<.006)set(j,EMBER,160+(rnd()*90|0));
          else if((q===ICE||q===SNOW)&&rnd()<.08){set(j,WATER);discover('melt',j)}
          else if((q===PLANT||q===OIL||q===SEED)&&rnd()<.1)set(j,FIRE,30)}
        break}
      case SPARK:{if(L[i]>0)L[i]--;if(L[i]===0){set(i,EMPTY);break}wake(i);const n=nbrs(i,x,y);
        for(const j of n){if(j<0)continue;const q=T[j];
          if(IGN[q]&&q!==BOOM){ignite(j);continue}
          if(q===SAND&&rnd()<.05){set(j,GLASS);discover('fulgurite',j)}
          else if((q===WOOD||q===OIL||q===PLANT)&&rnd()<.04)set(j,FIRE,25)
          else if(q===LAMP){L[j]=14;wake(j)}}
        break}
      case STEAM:{if(L[i]>0&&stepN&1)L[i]--;if(L[i]===0||(y<2&&rnd()<.01)){if(y<rows*.5&&rnd()<.3){set(i,WATER);V[i]=16;discover('rain',i)}else set(i,EMPTY);break}wake(i);gas(i,x,y);break}
      case SMOKE:{if(L[i]>0&&stepN&1)L[i]--;if(L[i]===0){set(i,EMPTY);break}wake(i);gas(i,x,y);break}
      case PLANT:{const w=has(i,x,y,WATER);if(w<0)break;wake(i);if(rnd()<.03){const n=nbrs(i,x,y),j=n[(rnd()*4)|0];if(j>=0&&T[j]===WATER){const jx=j%cols;let pn=0;
          for(const o of [j-cols,j+cols,jx>0?j-1:-1,jx<cols-1?j+1:-1])if(o>=0&&o<N&&T[o]===PLANT)pn++;if(pn<=1){set(j,PLANT);discover('grow',j)}}}break}
      case STEM:{wake(i);if(rnd()<.25){const h=L[i],hue=Sh[i];
          if(h>0&&y>1){let j=i-cols;const r=rnd();if(r<.2&&x>0)j--;else if(r<.4&&x<cols-1)j++;
            if(T[j]===EMPTY||T[j]===WATER){T[j]=STEM;L[j]=h-1;Sh[j]=hue;C[j]=tick;wake(j);T[i]=PLANT;L[i]=0;
              if(rnd()<.18){const sd=rnd()<.5?-1:1;if(x+sd>=0&&x+sd<cols&&T[i+sd]===EMPTY)set(i+sd,PLANT)}}
            else L[i]=0}
          else{T[i]=FLOWER;L[i]=1;const R=2*G;
            for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const m=Math.abs(dx)+Math.abs(dy);if(m>R||(!dx&&!dy))continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=cols||ny>=rows)continue;const j=ny*cols+nx;
              if(T[j]===EMPTY||T[j]===WATER){T[j]=FLOWER;Sh[j]=hue;L[j]=m<=G?2:3;C[j]=tick;wake(j)}}}}break}
      /* ice is lighter than water (0.92 vs 1.0): with water above it, it rises, so ice floats; in water it slowly melts */
      case ICE:{const w=has(i,x,y,WATER);if(w<0)break;wake(i);
        if(y>0&&(T[i-cols]===WATER||T[i-cols]===SALTW)&&rnd()<.35){mv(i,i-cols);if(rnd()<.02)discover('icefloat',i-cols);break}
        /* a big lump also freezes a little of the water it touches (less than melts, so ice still goes in the end) */if(rnd()<.0004&&has(i,x,y,ICE)>=0){set(w,ICE);discover('freeze',w)}
        if(rnd()<.0015){set(i,WATER);discover('melt',i)}break}
      case CLOUD:{wake(i);if(y<rows-1&&T[i+cols]===EMPTY&&rnd()<.012)set(i+cols,WATER);break}
      case LAMP:if(L[i]>0){L[i]--;wake(i)}break;
      case CLONE:{wake(i);const n=nbrs(i,x,y);if(!L[i]){for(const j of n){if(j<0)continue;const q=T[j];if(q&&q!==CLONE&&q!==WALL&&q!==DRAIN&&q!==BATTERY&&q!==FLOWER&&q!==STEM&&q!==LAMP&&q!==FISH&&q!==BUG&&q!==ANT&&q!==BHOLE&&q!==FAN&&q!==MAGNET&&q!==FWSPARK){L[i]=q;break}}break}
        if(rnd()<.25){const j=n[(rnd()*4)|0];if(j>=0&&T[j]===EMPTY){const q=L[i];set(j,q,q===FIRE?30:q===STEAM?80:q===SMOKE?40:q===EMBER?150:q===SPARK?5:0)}}break}
      case DRAIN:{const n=nbrs(i,x,y);let any=false;for(const j of n)if(j>=0&&MOV[T[j]]){any=true;if(rnd()<.6)set(j,EMPTY)}if(any)wake(i);break}
      case FISH:{wake(i);const n=nbrs(i,x,y);let wet=0;for(const j of n)if(j>=0&&(T[j]===WATER||T[j]===SALTW))wet++;
        if(wet){if(rnd()<.45){const dir=L[i]&1?1:-1,opts=[i+dir,i+dir,i-cols,i+cols,i-cols+dir,i+cols+dir];const j=opts[(rnd()*opts.length)|0];
            const jx=j%cols;if(j>=0&&j<N&&Math.abs(jx-x)<=1&&(T[j]===WATER||T[j]===SALTW))mv(i,j);else if(rnd()<.3)L[i]^=1}}
        else if(!powder(i,x,y,4)&&rnd()<.03&&y>1){const dx=rnd()<.5?-1:1;const j=i-cols+dx;if(x+dx>=0&&x+dx<cols&&T[j]===EMPTY)mv(i,j)}break}
      case BUG:{wake(i);if(y<rows-1){const b=i+cols;if(T[b]===EMPTY||GASF[T[b]]){mv(i,b);break}if(LIQ[T[b]]){if(y>0&&LIQ[T[i-cols]]){mv(i,i-cols);break}}}
        if(rnd()<.3){const dir=L[i]&1?1:-1,nx=x+dir;if(nx<0||nx>=cols){L[i]^=1;break}const j=i+dir;
          if(T[j]===EMPTY)mv(i,j);else if(y>0&&T[j-cols]===EMPTY&&T[i-cols]===EMPTY)mv(i,j-cols);else L[i]^=1}break}
    }}
  function step(){
    tick=tick%255+1;frame++;stepN++;
    const a=awake;awake=awakeN;awakeN=a;awakeN.fill(0);   /* this step reads last step's wake marks; new marks go to next step */
    const aw=awake;
    for(let y=rows-1;y>=0;y--){const ltr=(y+frame)&1,row=(y>>4)*CC,base=y*cols;
      if(ltr){for(let c=0;c<CC;c++){if(!aw[row+c])continue;const x1=Math.min(cols,(c<<4)+16);for(let x=c<<4;x<x1;x++){const i=base+x;if(T[i]&&C[i]!==tick)cell(i,x,y)}}}
      else{for(let c=CC-1;c>=0;c--){if(!aw[row+c])continue;const x0=c<<4;for(let x=Math.min(cols,x0+16)-1;x>=x0;x--){const i=base+x;if(T[i]&&C[i]!==tick)cell(i,x,y)}}}}
    looseRock();if(blobs.length)blobStep();level();
    if(elecOn)electric();
  }
  /* electricity: a battery pulses every 24 steps; heads become tails, tails rest, resting conductors next to a head light up */
  function electric(){Qp.set(Q);const pulse=stepN%24===0;
    for(let i=0;i<N;i++){const t=T[i];if(!COND[t])continue;const q=Qp[i];if(q===1){Q[i]=2;continue}if(q===2){Q[i]=0;continue}
      const x=i%cols,y=(i/cols)|0;let fire=false;
      for(const j of nbrs(i,x,y)){if(j<0)continue;const u=T[j];if((COND[u]&&Qp[j]===1)||u===SPARK||(pulse&&u===BATTERY)){fire=true;break}}
      if(!fire)continue;Q[i]=1;if(t===SALTW&&rnd()<.05)discover('conduct',i);
      for(const j of nbrs(i,x,y)){if(j<0)continue;const u=T[j];
        if(u===LAMP){L[j]=14;wake(j);if(t===METAL)discover('circuit',j)}
        else if(IGN[u]){ignite(j)}
        else if((u===WOOD||u===OIL)&&rnd()<.01)set(j,FIRE,25)}}}

  /* ---------- colors ---------- */
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const pack=(r,g2,b,a=255)=>(a<<24)|(clamp(b|0,0,255)<<16)|(clamp(g2|0,0,255)<<8)|clamp(r|0,0,255);
  const BASE={[SAND]:'#F2C86B',[WATER]:'#3D7BFF',[STONE]:'#8A8FA8',[WOOD]:'#A8693A',[STEAM]:'#C9D6FF',[PLANT]:'#2FBF5B',[SEED]:'#8B5A2B',[ICE]:'#BDEFFF',[SNOW]:'#FFFFFF',
    [OIL]:'#4A3420',[SMOKE]:'#6B6B80',[CLOUD]:'#E9EDFF',[GLASS]:'#9FE8F0',[FISH]:'#FF8A2B',[BUG]:'#FF4F5E',[STEM]:'#249E48',
    [SALT]:'#F4F4F8',[SALTW]:'#4F9BE8',[ACID]:'#7CFF3A',[METAL]:'#9AA6B8',[RUST]:'#B5542B',[BOOM]:'#4A4458',[BATTERY]:'#2BD16B',[CLONE]:'#E879F9',[DRAIN]:'#14102E',[WALL]:'#5B5F73',[DIRT]:'#7A5232',[MUD]:'#5A3B22',[LAMP]:'#5E5A3A',
    [FUSE]:'#6B4F2A',[TNT]:'#D7263D',[NITRO]:'#C6F65B',[FIREWORK]:'#FF5DA2',[THERMITE]:'#8A5A44',[GAS]:'#B6E36F',[COAL]:'#2B2B2E',[ASH]:'#C9C4BE',[LN2]:'#D9F2FF',[HONEY]:'#F2A81D',
    [MERCURY]:'#C9CDD6',[CONCRETE]:'#A9A59C',[GRAVEL]:'#77736C',[BHOLE]:'#0A0514',[FAN]:'#7FD3E8',[MAGNET]:'#E23B3B',[IRON]:'#5D6470',[ANT]:'#1A1208'};
  const VAR={[SAND]:28,[STONE]:26,[WOOD]:22,[PLANT]:30,[SEED]:20,[ICE]:14,[SNOW]:6,[OIL]:12,[CLOUD]:10,[GLASS]:20,[STEAM]:14,[SMOKE]:20,[WATER]:5,[STEM]:16,
    [SALT]:14,[SALTW]:6,[ACID]:20,[METAL]:22,[RUST]:30,[BOOM]:30,[DIRT]:26,[MUD]:14,[WALL]:18,[BATTERY]:10,[DRAIN]:8,[CLONE]:10,[LAMP]:10,[FUSE]:20,[TNT]:16,[NITRO]:10,[FIREWORK]:40,[THERMITE]:26,[GAS]:16,[COAL]:14,[ASH]:20,[LN2]:8,[HONEY]:12,[MERCURY]:16,[CONCRETE]:14,[GRAVEL]:44,[FAN]:16,[MAGNET]:10,[IRON]:24};
  const PAL={};for(const k in BASE){const c=hex(BASE[k]),v=VAR[k]||0;PAL[k]=new Uint32Array(16);for(let s=0;s<16;s++){const f=(s/15-.5)*v;PAL[k][s]=pack(c[0]+f,c[1]+f,c[2]+f,k==STEAM?190:k==SMOKE?150:k==GAS?90:k==LN2?220:255)}}
  PAL[WOOD]=PAL[WOOD].map((c,s)=>s%5===0?pack(140,82,40):c);PAL[TNT]=PAL[TNT].map((c,s)=>s%4===0?pack(250,240,230):c);PAL[FIREWORK]=PAL[FIREWORK].map((c,s)=>s%3===0?pack(255,230,90):s%3===1?pack(90,200,255):c);PAL[BOOM]=PAL[BOOM].map((c,s)=>s%6===0?pack(200,190,210):c);
  const FLOWERC=[];for(let h=0;h<64;h++){const a=h/64*6.283;FLOWERC.push([pack(200+55*Math.cos(a),120+100*Math.cos(a+2.1),160+95*Math.cos(a+4.2)),pack(255,220,80)])}
  const FIREC=[pack(255,240,150),pack(255,200,60),pack(255,140,40),pack(255,90,30),pack(220,50,30)];
  const HEAD=pack(255,245,140),TAIL=pack(255,170,70);const HUES=[];for(let h=0;h<256;h++){const a=h/256*6.283;HUES.push(pack(190+65*Math.cos(a),190+65*Math.cos(a+2.1),190+65*Math.cos(a+4.2)))}
  /* lighter and darker copies of every palette: grains at the top of a heap catch the light, the ones on the right side
     and underneath are in shade, so heaps read as solid shapes */
  const lift=(c,k)=>pack((c&255)+k,((c>>8)&255)+k,((c>>16)&255)+k,c>>>24),PALT={},PALS={};
  for(const k in PAL){PALT[k]=PAL[k].map(c=>lift(c,34));PALS[k]=PAL[k].map(c=>lift(c,-30))}
  const pk=h=>pack(...hex(h)),WD=[null,['#fbe08c','#e8bc54','#c89434','#9a6a22'],['#ff8a6a','#ee5548','#c22f3a','#8a1f34'],['#8a5a38','#6e4228','#55301f','#3f2318'],['#fbe6b4','#efcf94','#dcb478','#b98a5c'],['#d2924e','#b0743e','#8c5830','#6a4026'],['#b8743c','#96582c','#7c4622','#5c3218']].map(a=>a&&a.map(pk));
  const WATC=['#5ab4f8','#3f98f0','#2f7fe0','#2669cc','#2056b0','#1b4796'].map(h=>pack(...hex(h),232)),SALTC=['#7cc8f4','#5cb0e8','#4898d8','#3c84c4','#3470ac','#2c5e94'].map(h=>pack(...hex(h),232));
  const FOAM=pack(222,244,255),LEAF=['#a6dc3c','#62c94b','#2f9a48','#1d6a40'].map(pk),GLASSN=pack(255,214,110),STONEC=['#4c4f6a','#62667f','#7b8099','#969bb2','#b2b7ca'].map(pk),ICEC=['#7ab8e8','#9ad0f4','#b4e4fc','#e4f8ff','#ffffff'].map(pk),CRUST=[pack(110,28,30),pack(168,44,28)];
  let TX=null,TB=null,dep=null,dso=null;
  /* textures that stay put. TX: soft facets (wood, leaves, ice). TB: rounded boulders packed together, each lit from the top
     left with a dark seam around it: 0 seam, 1 shade, 2 body, 3 light */
  function makeTex(){TX=new Uint8Array(N);TB=new Uint8Array(N);dep=new Uint16Array(cols);dso=new Uint16Array(cols);const u=cs/3,S=60/cs;
    const px=(a,b)=>(a+.5+(h2(a,b,31)-.5)*.72+(b&1)*.5)*S,py=(a,b)=>(b+.5+(h2(a,b,32)-.5)*.6)*S*.78;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const X=x*u,Y=y*u,a=vn(X*.13,Y*.17,1),b=vn(X*.3+9,Y*.34,2),e=Math.abs(vn(X*.075,Y*.1,3)-.5);TX[y*cols+x]=clamp((a*3+b*2.2-.5)|0,0,4)|(e<.022?8:0);
      const gx=Math.floor(x/S),gy=Math.floor(y/S/.78),wx=x+(vn(X*.12,Y*.12,6)-.5)*7/u*.6;let d1=1e9,d2=1e9,lx=0,ly=0,id=0;for(let q=-1;q<=1;q++)for(let p=-2;p<=1;p++){const dx=wx-px(gx+p,gy+q),dy=(y-py(gx+p,gy+q))*1.2,d=Math.sqrt(dx*dx+dy*dy);if(d<d1){d2=d1;d1=d;lx=dx;ly=dy;id=h2(gx+p,gy+q,33)}else if(d<d2)d2=d}
      const l=(lx+ly*1.3)/S,ed=d2-d1;TB[y*cols+x]=ed<3.4/cs?0:l>.34||ed<9/cs&&l>.05?1:l<-.36&&ed>9/cs?3:id>.82?1:2}}
  /* five tones per loose material: rim light, light, body, shade, deep */
  const tones=(a)=>a.map(pk),TONE={[SAND]:tones(['#fff3c4','#fbdf92','#f3cb6e','#e3b257','#cc9644']),[DIRT]:tones(['#b98256','#99663f','#805033','#6a4029','#553220']),[SNOW]:tones(['#ffffff','#f6fbff','#e8f2fc','#d3e2f4','#bcd0ea']),[STONE]:tones(['#b9bed0','#969cb4','#7d839d','#6c718b','#555972'])};
  const toneOf=t=>TONE[t]||(TONE[t]=(c=>[46,20,0,-20,-40].map(k=>pack(c[0]+k,c[1]+k,c[2]+k)))(hex(BASE[t]||'#888888')));
  const LAVC=['#fff6b8','#ffd24e','#ff9a2c','#f56a1e','#d8431c','#9c2a1c'].map(pk);
  /* loose grains: a bright rim, then a body that gets a little darker further down. Hardly any speckle */
  function grain(t,i,x,y,d,edge){const p=toneOf(t),q=Sh[i],k=d/G;let v=k<=1?0:k<=3?1:2+Math.min(1.7,Math.max(0,(k-14)/26));if(k>3){v+=(TX[i]&7)>3?-.3:0;if(q>248)v-=1;else if(q<7)v+=1}if(edge)v+=1;
    return p[clamp(Math.floor(v+(vnT(x,y)-.5)*.9+.5),0,4)]}
  const vnT=(x,y)=>((TX[y*cols+x]&7)+.5)/5;

  /* ---------- flames: a little map of heat, one art pixel each. Burning grains are the hot spots, heat climbs and cools
     as it goes, and the colour follows the heat: one living flame, not a cloud of flickering squares ---------- */
  let FW=0,FH=0,heat=null,fCv=null,fCx,fImg,fBuf,fb=null,seedR=1;const hot=[];
  const FLC=['#8a2a30','#c23a26','#ec5e24','#ff9628','#ffc840','#fff2ac'].map(pk);
  function flames(){const w=Math.ceil(dims.w/AP),h=Math.ceil(dims.h/AP);if(w!==FW||h!==FH){FW=w;FH=h;heat=new Uint8Array(w*h);fCv=document.createElement('canvas');fCv.width=w;fCv.height=h;fCx=fCv.getContext('2d');fImg=fCx.createImageData(w,h);fBuf=new Uint32Array(fImg.data.buffer);fb=null}
    if(!hot.length&&!fb)return;
    if(frame%2===0||!fb){let x0=w,x1=-1,y0=h,y1=-1;const src=[];
      for(const q of hot){const i=q<0?-q:q,x=((i%cols)*cs/AP)|0,y=((i/cols|0)*cs/AP)|0;if(x>=w||y>=h)continue;src.push(y*w+x,q<0?19:28);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
      if(fb){x0=Math.min(x0,fb[0]);x1=Math.max(x1,fb[1]);y0=Math.min(y0,fb[2]);y1=Math.max(y1,fb[3])}x0=Math.max(0,x0-1);x1=Math.min(w-1,x1+1);y0=Math.max(0,y0-1);
      const lean=Math.sin(frame*.021)*.35;let X0=w,X1=-1,Y0=h,Y1=-1;
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){seedR=(seedR*1103515245+12345)&0x7fffffff;const r=(seedR>>12)&255,sx=clamp(x+(r<60-lean*60?-1:r>195-lean*60?1:0),0,w-1),v=y+1<h?heat[(y+1)*w+sx]-(1+((seedR>>21)&1)+(((seedR>>24)&3)===0?1:0)):0;heat[y*w+x]=v>0?v:0}
      for(let k=0;k<src.length;k+=2)if(heat[src[k]]<src[k+1])heat[src[k]]=src[k+1]-((seedR>>(k&15))&3);
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const j=y*w+x,v0=heat[j],v=(v0*2+(x>0?heat[j-1]:0)+(x<w-1?heat[j+1]:0)+(y>0?heat[j-w]:0)+(y<h-1?heat[j+w]:v0))/6;fBuf[j]=v<4?0:FLC[v<6?0:v<8?1:v<12?2:v<16?3:v<21?4:5];if(v0>0){if(x<X0)X0=x;if(x>X1)X1=x;if(y<Y0)Y0=y;if(y>Y1)Y1=y}}
      fCx.clearRect(0,0,w,h);fb=X1<0?null:[X0,X1,Y0,Y1];if(fb)fCx.putImageData(fImg,0,0,x0,y0,x1-x0+1,y1-y0+1)}
    if(fb){ctx.imageSmoothingEnabled=false;ctx.drawImage(fCv,fb[0],fb[2],fb[1]-fb[0]+1,fb[3]-fb[2]+1,fb[0]*AP,fb[2]*AP,(fb[1]-fb[0]+1)*AP,(fb[3]-fb[2]+1)*AP)}}

  /* ---------- steam, smoke and gas: the grains only say how thick the air is; what you see are soft round puffs ---------- */
  const PUFF=6;let pw=0,ph=0,pf=null,pCv,pCx,pImg,pBuf,pTmp;const air=[[],[],[]];
  const PUFC=[['#ffffff','#e6f1fb','#c3d6ec'],['#a7a3b4','#87839a','#68647e'],['#dff5a8','#c3e47c','#9cc65a']].map(a=>a.map(h=>pack(...hex(h),a[0]==='#ffffff'?225:200)));
  function puffs(){const w=Math.ceil(dims.w/PUFF)+1,h=Math.ceil(dims.h/PUFF)+1;if(w!==pw||h!==ph){pw=w;ph=h;pf=[0,1,2].map(()=>({v:new Float32Array(w*h),n:0}));pTmp=new Float32Array(w*h);pCv=document.createElement('canvas');pCv.width=w*2;pCv.height=h*2;pCx=pCv.getContext('2d');pImg=pCx.createImageData(w*2,h*2);pBuf=new Uint32Array(pImg.data.buffer)}
    const k0=cs*cs/(PUFF*PUFF)*.9;let any=false;
    for(let g2=0;g2<3;g2++){const F=pf[g2],A=air[g2];if(!A.length&&!F.n)continue;if(!any){any=true;pBuf.fill(0)}const v=F.v;pTmp.fill(0);
      for(const i of A){const x=((i%cols)*cs/PUFF)|0,y=((i/cols|0)*cs/PUFF)|0,j=y*w+x;pTmp[j]+=k0;if(x>0)pTmp[j-1]+=k0*.55;if(x<w-1)pTmp[j+1]+=k0*.55;if(y>0)pTmp[j-w]+=k0*.55;if(y<h-1)pTmp[j+w]+=k0*.55}
      let most=0;for(let j=0;j<v.length;j++){const q=v[j]+((pTmp[j]>1?1:pTmp[j])-v[j])*.09;v[j]=q<.004?0:q;if(q>most)most=q}F.n=most>.02?1:0;if(!F.n){v.fill(0);continue}
      const C=PUFC[g2],W2=w*2,at=(X,Y)=>{const x=X>>1,y=Y>>1,j=y*w+x,a=v[j],b=x<w-1?v[j+1]:a,c=y<h-1?v[j+w]:a,d=x<w-1&&y<h-1?v[j+w+1]:a;return X&1?(Y&1?(a+b+c+d)/4:(a+b)/2):Y&1?(a+c)/2:a};
      for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){const j=y*w+x;if(v[j]<.05&&v[j+1]<.05&&v[j+w]<.05)continue;for(let q=0;q<4;q++){const X=x*2+(q&1),Y=y*2+(q>>1),z=at(X,Y);if(z<.13)continue;const up=Y>1?at(X,Y-2):0,dn=Y<h*2-3?at(X,Y+2):0;pBuf[Y*W2+X]=C[up<.13?0:dn<.13?2:z>.42?0:1]}}}
    if(!any)return;pCx.putImageData(pImg,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(pCv,0,0,pCv.width*PUFF/2,pCv.height*PUFF/2)}
  function render(){const cr=[];let elec=false;if(!TX||TX.length!==N)makeTex();dep.fill(0);dso.fill(0);hot.length=0;for(const a of air)a.length=0;const nightD=dark(),lampOn=nightD>.4;
    let top=rows,gx0=cols,gx1=-1,gy0=rows,gy1=-1;   /* the first row with a grain in it, and the box that holds everything that glows */
    for(let y=0,i=0;y<rows;y++)for(let x=0;x<cols;x++,i++){const t=T[i];if(!t){buf[i]=0;glowBuf[i]=0;dep[x]=0;dso[x]=0;continue}let c;glowBuf[i]=0;if(y<top)top=y;const u=y?T[i-cols]:1,open=u===EMPTY||GASF[u]===1,fast=V[i]>19;if(LIQ[t]){dep[x]=fast?1:!dep[x]&&!open?4*G:dep[x]+1;dso[x]=0}else{if(t!==PLANT&&t!==STEM&&t!==FLOWER&&!GASF[t])dso[x]=open?1:u!==t?2*G+1:dso[x]+1}if(LIQ[t]);else if(t!==FISH&&t!==PLANT&&t!==STEM&&t!==FLOWER)dep[x]=0;
      switch(t){
        case FIRE:c=0;hot.push(i);glowBuf[i]=pack(255,150,50);break;
        case STEAM:c=0;air[0].push(i);break;case SMOKE:c=0;air[1].push(i);break;case GAS:c=0;air[2].push(i);break;
        /* lava: a bright skin, glowing orange under it, and dark plates of crust that drift by slowly */
        case LAVA:{const d=dep[x]/G;if(fast)c=LAVC[Sh[i]>150?1:2];else{const w=Math.sin(frame*.007+x*.075/G+Math.sin(y*.09/G+frame*.005)*1.7)+Math.sin(y*.17/G-frame*.006+x*.03/G);
          c=LAVC[open?0:d<=2.4?1:w>1.25?5:w>1?4:w<-.7?2:d<=5?2:3]}glowBuf[i]=pack(255,90,20);break}
        case WATER:case SALTW:{const pal=t===WATER?WATC:SALTC;if(fast){c=Sh[i]>226?FOAM:Sh[i]>90?pal[0]:pal[1];if(open&&y&&!buf[i-cols])buf[i-cols]=c;break}const d=dep[x]/G;if(open)c=FOAM;else if(d<=2.4)c=pal[0];else{const q=d/11+BAY[(y&3)*4+(x&3)]*.55;c=pal[clamp(q|0,0,5)];if(((x+(frame>>4)+y*5)%(46*G|0))<4*G&&(y%(9*G|0))===3)c=pal[Math.max(0,(q|0)-1)]}break}
        case EMBER:{const w=Math.sin(frame*.035+(TX[i]&7)*1.3+x*.09)*.5+.5;c=(TX[i]&7)>2||Sh[i]>210?pack(92+w*40,36+w*12,36):pack(214+w*41,72+w*70,24);if(open)hot.push(-i);glowBuf[i]=pack(255,80,20);break}
        case FLOWER:c=FLOWERC[Sh[i]>>2][L[i]===1?1:0];if(open&&L[i]!==1)c=lift(c,30);else if(L[i]===3)c=lift(c,-26);break;
        case FISH:case BUG:c=0;cr.push(i);break;
        case STONE:{const p=TONE[STONE],k=dso[x]/G,q=TB[i];c=k<=1?p[0]:x<cols-1&&T[i+1]===EMPTY?p[4]:q===0?p[4]:q===3||k<=2.4?p[1]:q===1?p[3]:p[2];break}
        case WOOD:{const st=WD[L[i]]||WD[5];if(L[i]===1)c=st[open?0:(x+((y/(2*G)|0)&1)*2)%5===0?2:(y/G|0)%3===2?2:(Sh[i]>200?0:1)];
          else if(L[i]===2)c=st[open?0:(y/G|0)%4===3?3:(x+((y/(4*G)|0)&1)*(4*G|0))%(8*G|0)===0?2:1];else if(L[i]===4)c=st[(y/G|0)%5===4?3:Sh[i]>220?2:(y/G|0)%5===0?0:1];
          else if(L[i]===6)c=st[(x/G|0)%4===0?3:1];else if(L[i]===3)c=st[open?0:1+(Sh[i]>150?1:0)];else{const g2=(TX[i]&7)+((y/G|0)%4===3?2:0);c=st[open?0:x<cols-1&&T[i+1]===EMPTY?3:g2>4?2:g2>1?1:0]}break}
        case PLANT:c=LEAF[open?0:L[i]===1?0:L[i]===2?2:(TX[i]&7)>2?1:Sh[i]>150?1:2];if(!open&&y<rows-1&&T[i+cols]===EMPTY)c=LEAF[3];break;
        case ICE:{const v=(x+y)%Math.round(19*G);c=open?ICEC[4]:v<2*G?ICEC[4]:v<5*G?ICEC[3]:TX[i]&8?ICEC[0]:ICEC[1+((TX[i]&7)>2?1:0)];break}
        case GLASS:if(L[i]===1){c=lampOn?GLASSN:(x-y)%5===0?pack(236,250,255):pack(140,214,244);if(lampOn)glowBuf[i]=pack(255,190,80)}else{const v=(x+y+(frame>>4))%Math.round(23*G);c=open?ICEC[4]:v<2?pack(255,255,255,240):pack(150,226,236,205)}break;
        case CLOUD:c=open?pack(255,255,255):y<rows-1&&T[i+cols]===EMPTY?pack(150,166,206):PAL[CLOUD][Sh[i]>>4];break;
        case METAL:case WALL:{const o=t===METAL?PAL[METAL]:PAL[WALL],q=8*G|0;c=o[Sh[i]>>4];if(open||y%q===0)c=lift(c,30);else if(y%q===q-1||x%(q*2)===0)c=lift(c,-34);break}
        case ACID:c=open?pack(220,255,150):PAL[ACID][Sh[i]>>4];if(((x*5+y*3+(frame>>3))%67)===0)c=pack(230,255,190);glowBuf[i]=pack(60,160,20);break;
        case SPARK:c=HEAD;glowBuf[i]=pack(255,250,160);elec=true;break;
        case BATTERY:c=PAL[BATTERY][Sh[i]>>4];elec=true;if(open)c=pack(230,240,250);if(stepN%24<3)glowBuf[i]=pack(80,255,140);break;
        case LAMP:if(L[i]>0){c=pack(255,228,92);glowBuf[i]=pack(255,235,120)}else c=PAL[LAMP][Sh[i]>>4];break;
        case CLONE:{const w=Math.sin(frame*.1+i*.01)*.5+.5;c=pack(200+w*40,100+w*40,240);break}
        case FWSPARK:c=HUES[Sh[i]];glowBuf[i]=c;break;
        case FUSE:if(L[i]>1){c=pack(255,170+(rnd()*80|0),60);glowBuf[i]=pack(255,140,40)}else c=(x+y)%4<2?WD[5][1]:WD[5][3];break;
        case TNT:{const q=12*G|0,b=y%q;c=L[i]&&(frame&2)?pack(255,255,255):b>q*.38&&b<q*.66?pack(255,246,214):open?pack(255,140,110):x%(5*G|0)===0?pack(150,28,46):pack(226,58,62);break}
        case FIREWORK:c=PAL[FIREWORK][Sh[i]>>4];if(L[i]>1){c=pack(255,240,200);glowBuf[i]=c}break;
        case THERMITE:if(L[i]>1){c=pack(255,250,230);glowBuf[i]=pack(255,220,160)}else c=PAL[THERMITE][Sh[i]>>4];break;
        case MERCURY:{const w=Math.sin(frame*.05+x*.4/G+Sh[i]*.02);c=open?pack(255,255,255):w>.9?pack(245,248,255):PAL[MERCURY][Sh[i]>>4];break}
        case BHOLE:{const w=Math.sin(frame*.12+i*.003)*.5+.5;c=pack(20+w*40,0,40+w*60);glowBuf[i]=pack(110,40,200);break}
        case FAN:c=PAL[FAN][((Sh[i]>>4)+(frame>>1))&15];break;
        case ANT:c=PAL[ANT][0];cr.push(i);break;
        case SAND:case DIRT:case SNOW:case SALT:case GRAVEL:case ASH:case MUD:case RUST:case COAL:c=fast?toneOf(t)[Sh[i]>160?1:2]:grain(t,i,x,y,dso[x],x<cols-1&&T[i+1]===EMPTY);break;
        default:c=open?PALT[t][Sh[i]>>4]:x<cols-1&&T[i+1]===EMPTY?PALS[t][Sh[i]>>4]:PAL[t][Sh[i]>>4]}
      if(Q[i]){elec=true;c=Q[i]===1?HEAD:TAIL;glowBuf[i]=Q[i]===1?pack(255,240,120):0}
      if(glowBuf[i]){if(x<gx0)gx0=x;if(x>gx1)gx1=x;if(y<gy0)gy0=y;if(y>gy1)gy1=y}
      buf[i]=c}
    elecOn=elec;
    gctx.putImageData(img,0,0);
    if(nightD>.05){gctx.save();gctx.globalCompositeOperation='source-atop';gctx.fillStyle=`rgba(18,22,80,${(nightD*.46).toFixed(2)})`;gctx.fillRect(0,0,cols,rows);gctx.restore()}
    ctx.setTransform(dims.d,0,0,dims.d,0,0);drawBack();drawGuest();
    ctx.imageSmoothingEnabled=false;if(top<rows)ctx.drawImage(gcv,0,top,cols,rows-top,0,top*cs,cols*cs,(rows-top)*cs);
    for(const i of cr){const x=(i%cols+.5)*cs,y=((i/cols|0)+.5)*cs;if(T[i]===ANT){ctx.fillStyle='#1A1208';ctx.fillRect(x-cs*1.5,y-cs,cs*3,cs*2);ctx.fillStyle='#5A2A10';ctx.fillRect(x+(L[i]&1?cs:-cs*2),y-cs,cs,cs);continue}
      if(T[i]===FISH)put2('fish'+(Sh[i]&3)+((frame>>3)+(Sh[i]>>2)&1?'a':'b'),x,y,{ay:.5,fl:!(L[i]&1)});else put2('bug'+((frame>>3)+Sh[i]&1),x,y+cs,{fl:!(L[i]&1)})}
    flames();puffs();drawLife();
    if(gx1>=0){glowCtx.putImageData(glowImg,0,0);const sm=glowSm,sw=Math.max(1,cols>>2),sh=Math.max(1,rows>>2);if(sm.width!==sw||sm.height!==sh){sm.width=sw;sm.height=sh}const sx=sm.getContext('2d');sx.clearRect(0,0,sw,sh);sx.imageSmoothingEnabled=true;sx.drawImage(glowCv,0,0,sw,sh);
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.26+nightD*.3;ctx.imageSmoothingEnabled=true;
      const kx=cols/sw,ky=rows/sh,a=clamp(Math.floor(gx0/kx)-2,0,sw-1),b=clamp(Math.floor(gy0/ky)-2,0,sh-1),e=clamp(Math.ceil((gx1+1)/kx)+2,a+1,sw),f=clamp(Math.ceil((gy1+1)/ky)+2,b+1,sh);
      ctx.drawImage(sm,a,b,e-a,f-b,a*kx*cs,b*ky*cs,(e-a)*kx*cs,(f-b)*ky*cs);ctx.restore()}
    if(flash>0){ctx.fillStyle=`rgba(255,240,200,${flash*.06})`;ctx.fillRect(0,0,dims.w,dims.h);flash--}
    /* brush outlines, tool rings and line/box previews */
    for(const f of fmap.values()){if(f.data.pet||f.data.sky)continue;const r=radius()*cs;ctx.lineWidth=AP;ctx.setLineDash([AP*2,AP*2]);
      ctx.strokeStyle=tool==='heat'?'rgba(255,120,60,.9)':tool==='cool'?'rgba(140,220,255,.9)':'rgba(255,255,255,.8)';
      if(f.data.shape==='line'){ctx.lineWidth=Math.max(2,r*2);ctx.setLineDash([]);ctx.globalAlpha=.4;ctx.strokeStyle=swatchCol(cur);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(f.sx,f.sy);ctx.lineTo(f.x,f.y);ctx.stroke();ctx.globalAlpha=1}
      else if(f.data.shape==='box'){ctx.setLineDash([]);ctx.globalAlpha=.4;ctx.fillStyle=swatchCol(cur);ctx.fillRect(Math.min(f.sx,f.x),Math.min(f.sy,f.y),Math.abs(f.x-f.sx),Math.abs(f.y-f.sy));ctx.globalAlpha=1}
      else{ctx.beginPath();ctx.arc(f.x,f.y,r,0,7);ctx.stroke()}ctx.setLineDash([])}
  }
  const swatchCol=t=>{const c=EL[t]&&EL[t][1];return c&&c[0]==='#'?c:'#ffffff'};
  const glowSm=document.createElement('canvas');
  const drawBg=()=>{skyAt=-1e9};
  /* ============================================================
     THE PIXEL WORLD round the box of grains: a dithered sky that turns from day to night, hills far away, and small
     creatures that feel what the grains do (run from lava, swim, put out fires, dig). Nothing here changes the rules of
     the grains; creatures only read the grid, and what they throw or dig goes through set().
     One art pixel is AP screen pixels, the same size as a grain in the little box.
     ============================================================ */
  const AP=3,calm=typeof calmMotion==='function'&&calmMotion();
  const spC=new Map();
  /* one picture at its real pixel size (the atlas keeps it four times larger), flipped and tinted copies kept */
  function spr(n,fl,dk=0){const key=n+(fl?'<':'')+dk;let c=spC.get(key);if(c!==undefined)return c;c=null;
    if(art.has('sand',n)&&art._A.get('sand').ok){const[w,h]=art.size('sand',n).map(v=>Math.round(v/4));c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;if(fl){x.translate(w,0);x.scale(-1,1)}art.draw(x,'sand',n,0,0,w,{ax:0,ay:0,h});
      if(dk){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(22,26,84,${dk*.15})`;x.fillRect(0,0,w,h)}}
    spC.set(key,c);return c}
  const snap=v=>Math.round(v/AP)*AP;
  /* o: fl flip, k size, ay anchor (1 = feet), sq squash, dk night tint, rot quarter turns off */
  function put2(n,x,y,o={}){const c=spr(n,o.fl,o.dk||0);if(!c)return false;const k=AP*(o.k||1),q=o.sq||0,w=c.width*k*(1+q),h=c.height*k*(1-q);ctx.imageSmoothingEnabled=false;
    if(o.rot){ctx.save();ctx.translate(snap(x),snap(y));ctx.rotate(o.rot);ctx.drawImage(c,-w/2,-h*(o.ay==null?1:o.ay),w,h);ctx.restore()}else ctx.drawImage(c,snap(x-w/2),snap(y-h*(o.ay==null?1:o.ay)),w,h);return[w,h]}

  /* ---------- time of day ---------- */
  let tod=.16+rnd()*.12,biome='sea',shades=false;
  const KEYT=[[0,'#5a4a9a','#f08a9a','#ffd8a0'],[.1,'#2f7fe4','#6cc0f6','#d4f2ff'],[.4,'#2f7fe4','#6cc0f6','#d4f2ff'],[.5,'#3a2a7a','#e8607e','#ffc070'],[.6,'#0e1240','#232f74','#5566b4'],[.92,'#0e1240','#232f74','#5566b4'],[1,'#5a4a9a','#f08a9a','#ffd8a0']];
  const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  function skyCols(){let i=0;while(i<KEYT.length-2&&tod>=KEYT[i+1][0])i++;const a=KEYT[i],b=KEYT[i+1],t=(tod-a[0])/(b[0]-a[0]);return[1,2,3].map(k=>mix3(hex(a[k]),hex(b[k]),t))}
  const dark=()=>tod<.1?(.1-tod)*6:tod<.42?0:tod<.6?(tod-.42)/.18:tod<.92?1:(1-tod)/.08*.4+.6;
  const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
  const h2=(x,y=0,s=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177)|0;n=Math.imul(n^n>>>13,1103515245);return((n^n>>>16)>>>0)/4294967296};
  const vn=(x,y,s)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,f=t=>t*t*(3-2*t);return lerp(lerp(h2(a,b,s),h2(a+1,b,s),f(u)),lerp(h2(a,b+1,s),h2(a+1,b+1,s),f(u)),f(v))};
  let sky=null,layers=[],skyAt=-1e9,seed0=(rnd()*1e5)|0;
  const BIO={volcano:'meadow',garden:'meadow',winter:'snow',tank:'reef',circuit:'city',lab:'room',boom:'desert',xdis:'room',xoil:'room',xice:'room',xburn:'room'};
  /* paint a low-resolution layer dot by dot */
  let later=false;   /* true: layer() hands back the painting as a job instead of doing it */
  const layer=(w,h,fn)=>later?()=>paintLayer(w,h,fn):paintLayer(w,h,fn);
  function paintLayer(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),d=new Uint32Array(im.data.buffer);fn((X,Y,col)=>{if(X>=0&&Y>=0&&X<w&&Y<h&&col)d[Y*w+X]=(255<<24)|(clamp(col[2]|0,0,255)<<16)|(clamp(col[1]|0,0,255)<<8)|clamp(col[0]|0,0,255)},d);x.putImageData(im,0,0);return c}
  function buildSky(){const W=Math.ceil(dims.w/AP),H=Math.ceil(dims.h/AP),[c0,c1,c2]=skyCols(),dk=dark(),PADX=12,hz=Math.round(H*(biome==='sea'?.66:.74)),N0=[20,24,78];
    const shade=(c,far)=>mix3(mix3(c,c2,far),N0,dk*.62);   /* haze with distance, blue at night */
    const ramp=(a,far)=>a.map(h=>shade(hex(h),far));
    const dith=(X,Y,v,cols)=>{const f=Math.floor(v),t=v-f>BAY[(Y&3)*4+(X&3)]?f+1:f;return cols[clamp(t,0,cols.length-1)]};
    layers=[];
    if(biome==='room'){/* the pixel laboratory: brick wall, shelves of flasks, a window with the real sky */
      const wall=[[74,64,120],[92,82,142],[108,98,160]].map(c=>mix3(c,N0,dk*.35)),wx0=Math.round(W*.36),wx1=Math.round(W*.64),wy0=Math.round(H*.12),wy1=Math.round(H*.4),bands=[...Array(9)].map((_,i)=>i<4?mix3(c0,c1,i/4):mix3(c1,c2,(i-4)/4));
      sky=layer(W,H,(p)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(x>wx0&&x<wx1&&y>wy0&&y<wy1){const f=Math.abs(x-(wx0+wx1>>1))<2||Math.abs(y-(wy0+wy1>>1))<1;p(x,y,f?[232,196,138]:dith(x,y,(y-wy0)/(wy1-wy0)*8,bands));continue}
          if(x>wx0-4&&x<wx1+4&&y>wy0-4&&y<wy1+5){p(x,y,y>wy1+1||x>wx1+1?[140,92,52]:[232,196,138]);continue}
          const r=y>>3,bx=(x+(r&1)*8)&15,by=y&7,b=h2((x+(r&1)*8)>>4,r,3);p(x,y,by===0||bx===0?mix3(wall[0],[30,24,60],.35):by===1||bx===1?wall[2]:b>.8?wall[2]:b<.25?mix3(wall[0],wall[1],.4):wall[1])}
        for(const[sx,sy,sw]of[[.03,.3,.28],[.68,.24,.29],[.7,.52,.27],[.02,.58,.27]]){const x0=W*sx|0,y0=H*sy|0,x1=x0+W*sw|0;for(let x=x0;x<x1;x++)for(let k=0;k<5;k++)p(x,y0+k,k===0?[244,200,130]:k<3?[190,130,72]:[104,64,46]);
          for(let x=x0+4,i=0;x<x1-12;x+=11+((h2(i,y0,5)*7)|0),i++){const hh=8+((h2(i,y0,1)*9)|0),ww=7+((h2(i,y0,2)*4)|0),q=[[238,85,72],[98,201,75],[74,154,234],[255,204,52],[176,106,222],[60,196,176]][(h2(i,y0,4)*6)|0],neck=h2(i,y0,6)<.5;
            for(let a=0;a<ww;a++)for(let b=0;b<hh;b++){if(neck&&b>hh*.6&&(a<ww*.3||a>ww*.65))continue;const e=a===0||a===ww-1||b===hh-1||b===0;p(x+a,y0-1-b,e?[38,34,70]:a===1?[238,248,255]:b<hh*.45?(a>ww-3?mix3(q,[20,16,50],.3):q):[176,206,232])}}}});return}
    if(biome==='reef'){const wt=[[170,236,250],[96,200,240],[44,150,220],[26,104,190],[20,70,150],[18,48,112]].map(c=>mix3(c,N0,dk*.5));
      sky=layer(W,H,p=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ray=Math.max(0,Math.sin((x+y*.55)*.052+seed0)-.55)*(1-y/H)*2.4;p(x,y,dith(x,y,y/H*5.2-ray,wt))}
        for(const[far,base,amp,s]of[[.5,.66,.2,1],[.25,.8,.16,2]]){const R4=ramp(['#1d3a7a','#2a5a9e','#3c86bc'],far*.6);for(let x=0;x<W;x++){const top=H*(base-amp*vn(x*.035,s,s+seed0)-.05*vn(x*.13,2,s));for(let y=top|0;y<H;y++)p(x,y,dith(x,y,vn(x*.09,y*.07,s)*2.6-(y-top<2?-1:0),R4))}
          for(let k=0;k<W/26;k++){const x0=h2(k,s,8)*W|0,hh=H*(.12+.2*h2(k,s,9)),b=H*(base+.02);for(let q=0;q<hh;q++){const xx=x0+Math.round(Math.sin(q*.16+k)*3);for(let a=0;a<3;a++)p(xx+a,(b-q)|0,shade(a===0?[98,201,75]:[29,110,88],far*.6))}}}});return}
    const bands=[...Array(11)].map((_,i)=>i<6?mix3(c0,c1,i/6):mix3(c1,c2,(i-6)/4));
    sky=layer(W,H,(p)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)p(x,y,dith(x,y,Math.min(1,y/hz)*10.2,bands));
      if(dk>.25)for(let i=0;i<150;i++){const x=h2(i,1,seed0)*W|0,y=(h2(i,2,seed0)**1.4*hz*.9)|0,b=h2(i,3)*dk,c=mix3(c0,i%7===0?[255,220,150]:[255,255,255],Math.min(1,.35+b));p(x,y,c);if(i%17===0)for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]])p(x+a,y+e,mix3(c0,[190,210,255],.55*dk))}
      if(biome==='snow'&&dk>.5)for(let x=0;x<W;x++){const y0=hz*.3+Math.sin(x*.03+seed0)*9+Math.sin(x*.011)*12,l=10+8*vn(x*.08,1,seed0);for(let k=0;k<l;k++)if(k/l<BAY[((y0+k)&3)*4+(x&3)]*1.2)p(x,(y0-k)|0,mix3([90,250,190],[120,120,255],k/l))}
      if(biome==='sea'){const S=[mix3(c2,[90,220,240],.45),[64,180,226],[40,140,206],[28,104,176],[22,78,146]].map((c,i)=>i?mix3(c,N0,dk*.62):mix3(c,N0,dk*.3));const sunx=sunPos()[0]/AP;
        for(let y=hz;y<H;y++)for(let x=0;x<W;x++){const v=(y-hz)/(H-hz);let c=dith(x,y,v*4.4,S);const g=h2(x>>2,y,7);if((y-hz)%3===1&&g>.93-v*.05)c=S[0];if(Math.abs(x-sunx)<3+v*30&&h2(x>>1,y,9)>.62)c=mix3(c2,[255,250,210],.5);p(x,y,c)}for(let x=0;x<W;x++)p(x,hz,mix3(S[0],[255,255,255],.35))}});
    const LW=W+PADX*2;
    /* mountains: lit from the left, ridges and gullies by noise, snow on top */
    const mount=(pk,cols,far,base,o={})=>layer(LW,H,p=>{const C=ramp(cols,far),SN=ramp(o.snow||['#7a90c4','#b8cae8','#ffffff'],far);
      for(let x=0;x<LW;x++){let top=H*2,sel=null;for(const k of pk){const px=k.x*LW,w=k.w*LW,dx=Math.abs(x-px)/w;if(dx>1)continue;const y=base-k.h*H*(o.flat?Math.min(1,(1-dx)*2.6)*(.9+.1*vn(x*.06,k.x*9,1)):(1-dx)**(o.pow||1.12))+(vn(x*.11,k.x*20,2)-.5)*k.h*H*.16+(h2(x,k.x*99)-.5)*1.4;if(y<top){top=y;sel=k}}
        if(!sel)continue;for(let y=Math.max(0,top|0);y<=base;y++){const d=(y-top),px=sel.x*LW+(vn(y*.12,sel.x*7,4)-.5)*14,side=x<px-1?1:0;let v=(side?2.5:.9)+(vn(x*.1+y*.05,y*.07,5)-.5)*2.6-(1-Math.min(1,d/3))*-.6;
          if(o.strata)v=(Math.floor(y/4+vn(x*.03,1,2)*2)%3)*.9+(side?1:.1);
          const snowline=sel.h*H*(o.sl||0)*(.75+.5*vn(x*.2,3,6));p(x,y,d<snowline?dith(x,y,side?2.2:.7,SN):dith(x,y,v,C))}}});
    const hills=(base,amp,f,cols,far,s,tree)=>layer(LW,H,p=>{const C=ramp(cols,far),top=x=>base-amp*H*(.5+.5*Math.sin(x*f+s))-amp*H*.5*vn(x*f*1.8,s,s);for(let x=0;x<LW;x++){const t=top(x)|0;for(let y=t;y<H;y++)p(x,y,dith(x,y,y-t<2?3:2.3-(y-t)/(H*.1)+(vn(x*.07,y*.11,s)-.5)*1.7,C))}
      if(tree)tree(p,top,C)});
    const pines=(n,cols,far,s,hh)=>(p,top)=>{const C=ramp(cols,far);for(let i=0;i<n;i++){const x0=h2(i,s,11)*LW|0,t=top(x0)|0,h=hh*(.7+.6*h2(i,s,12))|0;for(let y=0;y<h;y++){const w=((y%5)*.55+y*.3)|0;for(let a=-w;a<=w;a++)p(x0+a,t-h+y+1,a<-w*.2?C[2]:a<w*.4?C[1]:C[0])}}};
    const balls=(n,cols,far,s,r0)=>(p,top)=>{const C=ramp(cols,far);for(let i=0;i<n;i++){const x0=h2(i,s,11)*LW|0,t=top(x0)|0,r=r0*(.7+.6*h2(i,s,12));for(let y=0;y<r;y++)p(x0,t-y,C[0]);for(let a=-r|0;a<=r;a++)for(let b=-r|0;b<=r;b++)if(a*a+b*b<r*r+h2(a,b,i)*r)p(x0+a,(t-r*1.6+b)|0,dith(x0+a,b+64,1.6-(a+b)/r*1.1,C))}};
    const rp=(n,h,w,s)=>[...Array(n)].map((_,i)=>({x:(i+.5+(h2(i,s,seed0)-.5)*.7)/n,h:h*(.65+.5*h2(i,s+1,seed0)),w:w*(.8+.5*h2(i,s+2,seed0))}));
    if(biome==='sea')layers=[[mount([{x:.09,h:.17,w:.13},{x:.2,h:.1,w:.12},{x:.93,h:.13,w:.12}],['#3a5a8a','#4f7ea8','#74a8c0','#9cc8c8'],.45,hz),1],[mount([{x:.4,h:.075,w:.12},{x:.49,h:.05,w:.08}],['#1f6a5a','#2f9a58','#62c060','#a8e070'],.22,hz+2,{pow:.8}),3]];
    else if(biome==='meadow')layers=[[mount(rp(5,.3,.2,1),['#4a5a9a','#6a86bc','#94b4d8','#c4dcee'],.4,hz,{sl:.3}),1],[hills(hz-H*.02,.09,.03,['#2f7a5a','#4a9e5c','#7cc45e','#b0e070'],.28,seed0%9,balls(26,['#1f6a4a','#3a9a4e','#7ccc58'],.24,3,5)),2],[hills(hz+H*.1,.08,.022,['#2a8a3e','#4cb444','#86d850','#c4f070'],.05,seed0%7+2,balls(12,['#1d6a3a','#35a044','#86d850'],.03,5,9)),5]];
    else if(biome==='snow')layers=[[mount(rp(4,.46,.27,2),['#38508e','#5474b4','#7c9ed2','#b0cbea'],.3,hz,{sl:.42}),1],[hills(hz,.09,.026,['#7a9ad0','#a4c0e6','#d4e6f8','#ffffff'],.15,seed0%9,pines(46,['#1f4a66','#2f6a7a','#5a9a94'],.22,3,13)),2],[hills(hz+H*.11,.07,.02,['#88a8dc','#b8d0ee','#e4f0fc','#ffffff'],0,seed0%5+1,pines(16,['#173f52','#22605e','#4a9a78'],0,6,24)),5]];
    else if(biome==='desert')layers=[[mount(rp(4,.3,.13,3),['#8a3a5a','#b8506a','#dc7a6c','#f4a87c'],.35,hz,{flat:1,strata:1}),1],[mount(rp(3,.24,.1,4),['#7a2c34','#a8443a','#d86a42','#f89a5c'],.06,hz+4,{flat:1,strata:1}),2],[hills(hz+H*.08,.06,.022,['#c0703c','#dc9048','#f4b45c','#ffd884'],0,seed0%6),5]];
    else if(biome==='city')layers=[1,2].map(s=>[layer(LW,H,p=>{const C=ramp(s===1?['#3a3a7c','#4c4c94','#6464ac']:['#1c1c4a','#28285e','#383876'],s===1?.25:0);for(let i=0,x=-4;x<LW;i++){const w=(12+h2(i,s,21)*20)|0,h=(H*(s===1?.5:.32)*(.45+.6*h2(i,s,22)))|0,t=(s===1?hz:H)-h;for(let a=0;a<w-(s===1?0:2);a++)for(let y=t;y<H;y++){const win=a>1&&a<w-4&&a%4>1&&(y-t)%6>1&&(y-t)%6<5&&y>t+3,on=h2(i*31+(a>>2),(y-t)/6|0,s)>.5;p(x+a,y,win?(on?(h2(a>>2,y/6|0,i)>.8?[255,150,120]:[255,214,110]):C[0]):a<2?C[2]:a>w-6?C[0]:C[1])}if(h2(i,s,23)>.6)for(let k=0;k<9;k++)p(x+(w>>1),t-k,k===8?[255,90,90]:C[2]);x+=w+(s===2?(h2(i,s,24)*7)|0:0)}}),s*2]);
  }
  /* The sky changes colour with the hour. Its pictures are painted again only when a colour (or, over the sea, the glitter
     under the sun) really changed, and then one picture a frame, because painting them all at once made the game stop for
     a moment every second and a half. A new scene or a dragged sun is painted at once. */
  let jobs=[],hueKey='',sunKey=0;
  const hues=()=>skyCols().flat().map(v=>Math.round(v)).join()+'|'+dark().toFixed(2);
  function keepSky(){
    if(!sky||frame<skyAt||skyAt<0){skyAt=frame;jobs=[];later=false;buildSky();hueKey=hues();sunKey=sunPos()[0];return}
    if(jobs.length){jobs.shift()();return}
    if(frame-skyAt<=90)return;skyAt=frame;const h=hues(),sx=sunPos()[0],hue=h!==hueKey,sun=biome==='sea'&&Math.abs(sx-sunKey)>=AP*8;if(!hue&&!sun)return;
    const s0=sky,l0=layers;later=true;try{buildSky()}finally{later=false}const s1=sky,l1=layers;sky=s0;layers=l0;hueKey=h;sunKey=sx;
    jobs.push(()=>{sky=s1()});if(hue)l1.forEach((q,i)=>jobs.push(()=>{layers[i]=[q[0](),q[1]]}))}
  /* sky and hills together in one small picture (one art pixel = one pixel), and the hills alone, to hide the foot of the sun */
  const backC=document.createElement('canvas'),foreC=document.createElement('canvas');let backId=[];
  function backdrop(){const w=sky.width,h=sky.height,id=[sky];for(const[c,k]of layers)id.push(c,-12);if(id.length===backId.length&&id.every((v,i)=>v===backId[i]))return;backId=id;
    const fx=foreC.getContext('2d'),bx=backC.getContext('2d');for(const c of[backC,foreC])if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    fx.clearRect(0,0,w,h);for(let i=1;i<id.length;i+=2)fx.drawImage(id[i],id[i+1],0);
    /* a haze over the hills, so what the child pours is the strongest thing on the screen */
    if(!indoors()&&layers.length){const[r,g2,b]=skyCols()[2];fx.globalCompositeOperation='source-atop';fx.fillStyle=`rgba(${r|0},${g2|0},${b|0},${(.34-dark()*.2).toFixed(2)})`;fx.fillRect(0,0,w,h);fx.globalCompositeOperation='source-over'}
    bx.clearRect(0,0,w,h);bx.drawImage(sky,0,0);bx.drawImage(foreC,0,0)}
  function hillsOver(x,y,w,h){if(!layers.length)return;const a=Math.max(0,Math.floor(x/AP)-1),b=Math.max(0,Math.floor(y/AP)-1),e=Math.min(foreC.width,Math.ceil((x+w)/AP)+1),f=Math.min(foreC.height,Math.ceil((y+h)/AP)+1);if(e>a&&f>b)ctx.drawImage(foreC,a,b,e-a,f-b,a*AP,b*AP,(e-a)*AP,(f-b)*AP)}
  /* the sun (or moon) goes over in an arc; drag it to change the time */
  function sunPos(){const night=tod>.56&&tod<.98,t=night?(tod-.56)/.42:(tod<.5?tod+.04:tod-.98+.02)/.52;return[dims.w*(.05+.9*clamp(t,0,1)),dims.h*(.3-.2*Math.sin(Math.PI*clamp(t,0,1)))+20,night]}
  const indoors=()=>biome==='room'||biome==='reef';
  const clouds=[...Array(2)].map((_,i)=>({x:.12+i*.5+rnd()*.2,y:.04+rnd()*.2,v:(.00003+rnd()*.00004)*(rnd()<.8?1:-1),n:'cloud'+(i%3),rain:0,sq:art.spring()}));
  function drawBack(){tod=(tod+(calm?0:1/40000))%1;keepSky();
    backdrop();ctx.imageSmoothingEnabled=false;ctx.drawImage(backC,0,0,backC.width*AP,backC.height*AP);const dk=Math.round(dark()*2);
    if(!indoors()){const[x,y,n]=sunPos();const z=put2(n?'moon':shades?'sun1':'sun0',x,y,{ay:.5,sq:sunSq.step()});if(z)hillsOver(x-z[0]/2-AP,y-z[1]/2-AP,z[0]+AP*2,z[1]+AP*2);
      if(!calm&&dark()>.6&&frame%7===0){/* a star that twinkles */const i=(frame/7|0)%40,sx=h2(i,1,seed0)*dims.w,sy=h2(i,2,seed0)**1.4*dims.h*.5;ctx.fillStyle='#fff';ctx.fillRect(snap(sx),snap(sy)-AP,AP,AP*3);ctx.fillRect(snap(sx)-AP,snap(sy),AP*3,AP);hillsOver(snap(sx)-AP,snap(sy)-AP,AP*3,AP*3)}}
    if(!indoors())for(const c of clouds){c.x+=calm?0:c.v;if(c.x>1.15)c.x=-.15;if(c.x<-.15)c.x=1.15;put2(c.n,c.x*dims.w,c.y*dims.h+46,{ay:.5,dk,sq:c.sq.step()});
      if(c.rain>0){c.rain--;const w=spr(c.n);if(w)for(let k=0;k<2;k++){const X=(c.x*dims.w+(rnd()-.5)*w.width*AP*.7)/cs|0,Y=(c.y*dims.h+46+w.height*AP*.4)/cs|0,i=Y*cols+X;if(X>=0&&X<cols&&Y>=0&&Y<rows&&T[i]===EMPTY)set(i,biome==='snow'?SNOW:WATER)}}}}
  const sunSq=art.spring();

  /* ---------- creatures ---------- */
  let pets=[],drops=[],marks=[];
  const HARDW=t=>t!==EMPTY&&!GASF[t]&&!LIQ[t]&&t!==PLANT&&t!==FLOWER&&t!==STEM&&t!==SEED&&t!==WOOD&&t!==GLASS&&t!==FISH&&t!==BUG&&t!==ANT&&t!==CLOUD&&t!==SPARK&&t!==EMBER&&t!==LAMP&&t!==FUSE&&t!==FIREWORK&&t!==FWSPARK;
  const STRUCT=t=>t===WOOD||t===GLASS;
  const tAt=(cx,cy)=>cx<0||cx>=cols||cy<0?EMPTY:cy>=rows?WALL:T[cy*cols+cx];
  /* the row something can stand on in this column, nearest to row y (walls of houses are walked past, roofs can be stood on) */
  function surf(cx,y,up,dn){let best=-1,bd=1e9;for(let r=y-up;r<=y+dn;r++){const t=tAt(cx,r),a=tAt(cx,r-1);if((HARDW(t)&&!HARDW(a))||(STRUCT(t)&&!STRUCT(a)&&!HARDW(a)&&!(t===WOOD&&L[r*cols+cx]===5))){const d=Math.abs(r-y)+(r<y?.1:0);if(d<bd){bd=d;best=r}}}return best}
  const KIND={dino:{sp:.7,wk:['0','1','0','2'],w:36,h:36},kid:{sp:1,wk:['0','1','0','2'],w:36,h:36,k:.6},ann:{sp:.55,wk:['0','1','0','2'],man:1},bo:{sp:.5,wk:['0','1','0','2'],man:1},oma:{sp:.32,wk:['0','1','0','2'],man:1},kim:{sp:.75,wk:['0','1','0','2'],man:1},crab:{sp:.5},dig:{sp:1.6},boat:{},gull:{bird:1},parrot:{bird:1},egg:{item:1},chest:{item:1},bone:{item:1},gem:{item:1},shell:{item:1},bfly:{air:1},bflyb:{air:1}};
  const PEOPLE=['ann','bo','oma','kim'];
  const newPet=(k,fx,fy,o)=>Object.assign({k,x:fx*dims.w,y:fy*dims.h,vx:0,vy:0,dir:rnd()<.5?-1:1,go:0,t:(rnd()*120)|0,act:'',at:0,ph:rnd()*99,sq:art.spring(),fire:null,wet:0,load:[],hits:0},o);
  function addPet(k,fx,fy,o){if(pets.length>=16){const i=pets.findIndex(p=>(KIND[p.k].item||KIND[p.k].air)&&!p.held);pets.splice(i<0?0:i,1)}const p=newPet(k,fx,fy,o);pets.push(p);return p}
  const mark=(p,n,dy=0)=>marks.push({n,x:p.x,y:p.y-(p.hh||60)-dy,t:0});
  const pixPuff=(x,y,cs2,n=8,sp=2.4,up=1)=>{for(let i=0;i<n&&bits.length<260;i++){const a=rnd()*6.283,v=sp*(.3+rnd());bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up*1.2,c:cs2[(rnd()*cs2.length)|0],l:22+rnd()*22,g:.13})}};let bits=[];
  /* water thrown from a bucket: real drops that put out fire and become water where they land */
  const throwWater=(p,tx,ty)=>{for(let i=0;i<16;i++){const t=22+rnd()*10,dx=tx-p.x+(rnd()-.5)*30,dy=ty-(p.y-45);drops.push({x:p.x+p.dir*30,y:p.y-45,vx:dx/t,vy:(dy-.5*.32*t*t)/t,g:.32,n:0})}};
  function dropStep(){for(let i=drops.length;i--;){const d=drops[i];let hit=false;for(let s=0;s<2;s++){d.x+=d.vx/2;d.y+=d.vy/2;d.vy+=d.g/2;const cx=d.x/cs|0,cy=d.y/cs|0;if(cx<0||cx>=cols||cy>=rows||d.n++>240){hit=true;break}if(cy<0)continue;const j=cy*cols+cx,t=T[j];
        if(t===FIRE||t===EMBER){for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const k=j+b*cols+a;if(k>=0&&k<N&&(T[k]===FIRE||T[k]===EMBER))set(k,T[k]===EMBER&&rnd()<.6?WOOD:STEAM,40)}hit=true;break}
        if(t!==EMPTY&&!GASF[t]&&!(STRUCT(t)&&d.n<16)&&t!==PLANT){if(j>=cols&&T[j-cols]===EMPTY)set(j-cols,WATER);hit=true;break}}
      if(hit)drops.splice(i,1)}}
  /* look round for heat; answers the nearest hot cell */
  function sense(p){let bd=1e9,b=null;const cx=p.x/cs,cy=(p.y-30)/cs,rx=150/cs,ry=110/cs,st=Math.max(2,Math.round(9/cs));for(let y=cy-ry;y<=cy+ry*.6;y+=st)for(let x=cx-rx;x<=cx+rx;x+=st){const X=x|0,Y=y|0;if(X<0||Y<0||X>=cols||Y>=rows)continue;const t=T[Y*cols+X];
      if(t===FIRE||t===LAVA||t===EMBER||t===ACID||t===SPARK||(t===TNT&&L[Y*cols+X])){if(t===LAVA){const j=Y*cols+X;if(![j-cols,j-1,j+1].some(q=>q>=0&&(T[q]===EMPTY||GASF[T[q]])))continue}const d=Math.hypot(x-cx,y-cy);if(d<bd){bd=d;b={x:X*cs,y:Y*cs,t,d:d*cs}}}}return b}
  function wander(p,K){if(p.t-->0)return;const r=rnd();p.t=50+(rnd()*170|0);if(r<.45){p.go=1;if(rnd()<.45)p.dir*=-1}else p.go=0;if(r>.9&&!K.item)p.act='J',p.at=30}
  function walk(p,v){const cx=p.x/cs|0,fy=Math.round(p.y/cs),CL=Math.max(3,Math.round(12/cs)),n=(p.x+p.dir*(14+v))/cs|0;
    if(p.x+p.dir*20<0||p.x+p.dir*20>dims.w){p.dir*=-1;return false}const s=surf(n,fy,CL+2,CL*4);if(s<0){let block=false;for(let r=1;r<=CL+3;r++)if(HARDW(tAt(n,fy-r))){block=true;break}if(block||rnd()<.85){p.dir*=-1;p.go=0;return false}}
    if(!p.run&&!p.wet){for(let r=0;r<CL*3;r++)if(LIQ[tAt(n,fy+r)]&&rnd()<.6){p.dir*=-1;return false}}
    p.x+=p.dir*v;return true}
  function petStep(p){const K=KIND[p.k];p.ph+=.1;if(p.at>0&&--p.at===0)p.act='';if(p.held){p.vy=0;return}
    const cx=clamp(p.x/cs|0,0,cols-1),fy=Math.round(p.y/cs),night=dark()>.75;
    if(K.bird){birdStep(p);return}if(K.air){const f=p;f.x+=Math.sin(p.ph*.37)*1.1;f.y+=Math.cos(p.ph*.53)*.9+Math.sin(p.ph*1.9)*.8;f.x=clamp(f.x,20,dims.w-20);f.y=clamp(f.y,dims.h*.3,dims.h*.8);if(night&&frame%300===0&&rnd()<.3)p.gone=true;return}
    /* in water? */
    let dep=0;const wetT=t=>LIQ[t]&&t!==LAVA;for(let r=1;r<40/cs*2;r++)if(wetT(tAt(cx,fy-r)))dep++;p.wet=dep*cs;const deep=p.k==='boat'?6:p.k==='dino'?54:26;
    if(wetT(tAt(cx,fy-1))&&dep*cs>deep*.6&&!K.item&&p.k!=='crab'&&p.k!=='dig'||p.k==='boat'&&wetT(tAt(cx,fy))){const want=(dep*cs-deep);p.vy=lerp(p.vy,-want*.09,.2);p.y+=clamp(p.vy,-2.4,2.4);p.swim=true;p.vx*=.95;p.x=clamp(p.x+p.vx,20,dims.w-20);
      if(tAt(cx,fy-2)===LAVA||tAt(cx,fy-2)===ACID)ouch(p);
      if(p.k==='boat'){const b=Math.sin(p.ph*.3);if(p.go||frame%600<200){const nx=(p.x+p.dir*60)/cs|0;if(LIQ[tAt(nx,fy)]||LIQ[tAt(nx,fy-2)])p.x+=p.dir*.35;else p.dir*=-1}return}
      if(p.t--<0){p.t=60+rnd()*120|0;p.dir=p.x<dims.w/2?1:-1;if(rnd()<.3)p.dir*=-1}p.x+=p.dir*.5;if(p.x<24||p.x>dims.w-24)p.dir*=-1;if(frame%26===0)pixPuff(p.x,p.y-deep,['#bfe8ff','#fff'],2,1);
      /* climb out on a shore */const s=surf((p.x+p.dir*20)/cs|0,fy,14,2);if(s>=0&&!LIQ[tAt((p.x+p.dir*20)/cs|0,s-1)]){p.x+=p.dir*3;p.y=s*cs}return}
    p.swim=false;
    /* falling and landing */
    let g0=surf(cx,fy,p.vy>1?2:4,1);
    /* rock set around it: climb out on top */if(g0<0&&HARDW(tAt(cx,fy-1))&&HARDW(tAt(cx,fy-3))){p.vy=0;p.y-=cs;return}
    if(g0<0){p.vy=Math.min(9,p.vy+.34);p.x=clamp(p.x+p.vx,16,dims.w-16);const y1=p.y+p.vy;for(let r=fy;r<=(y1/cs|0)+1;r++){const s=surf(cx,r,0,0);if(s>=0&&(s*cs>=p.y-2)){p.y=s*cs;land(p);break}}if(p.vy>0){p.y=Math.min(y1,dims.h);if(p.y>=dims.h)land(p)}else p.y=y1;
      if(HARDW(tAt(cx,(p.y-10)/cs|0))&&p.vy>=0){p.vy=0}return}
    if(Math.abs(g0*cs-p.y)>1){p.y=lerp(p.y,g0*cs,.5)}else p.y=g0*cs;if(p.vy>1)land(p);p.vy=0;p.vx*=.8;
    /* buried: wriggle up */let bur=0;for(let r=1;r<7;r++)if(HARDW(tAt(cx,fy-r)))bur++;if(bur>3){p.y-=cs*.7;if(frame%9===0)pixPuff(p.x,p.y,['#e8bc54','#b0743e'],2,1.4);return}
    if(K.item){itemStep(p,cx,fy);return}
    if((frame+(p.ph*7|0))%8===0&&p.k!=='dig'){const d=sense(p);p.heat=d;
      if(d){const fire=d.t===FIRE||d.t===EMBER;if(d.d<34){ouch(p)}if(K.man&&fire&&d.d>36&&!p.run){if(!p.buck){p.buck=70;p.dir=d.x>p.x?1:-1;mark(p,'bang')}p.fire=d}else{p.run=60;p.dir=d.x>p.x?-1:1}}
      /* water from above: umbrellas up */if(K.man&&!p.umb){for(let r=22;r<60;r+=2)for(const a of[-3,0,3]){const t=tAt(cx+a,fy-(r*3/cs|0));if(t===WATER){p.umb=170;break}if(t===FWSPARK){p.act='J';p.at=50}}}}
    if(p.umb>0)p.umb--;
    if(p.buck>0){p.buck--;if(p.buck===40&&p.fire){throwWater(p,p.fire.x,p.fire.y);noise(.25,900,1,.12);p.sq.kick(.12)}if(p.buck===0)p.fire=null;return}
    if(p.run>0){p.run--;p.zz=false;const v=(K.sp||.6)*2.7;if(!walk(p,v))p.run-=8;return}
    if(p.k==='dig'){if(!p.tx){if(rnd()<.004){p.act='1';p.at=40}}return}
    if(p.k==='dino'||p.k==='kid'){if(night&&!p.held&&p.at<=0){p.zz=true;if(frame%110===(p.ph*9|0)%110)mark(p,'zzz',-60);return}p.zz=false;
      /* hungry: a mouthful of plant */if(p.go&&rnd()<.02){const x=(p.x+p.dir*48)/cs|0,y=(p.y-24)/cs|0;let n=0;for(let b=-5;b<9;b++)for(let a=-4;a<4;a++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=cols||Y>=rows)continue;const j=Y*cols+X,t=T[j];if((t===PLANT||t===FLOWER||t===STEM)&&n<26){set(j,EMPTY);n++}}if(n>6){p.act='R';p.at=26;p.go=0;p.t=60;squish();pixPuff(x*cs,y*cs,['#62c94b','#b4ee62','#2f9a48'],7);if(rnd()<.3)g.later(()=>{if(pets.includes(p)){mark(p,'heart')}},500)}}
      const b=pets.find(q=>q.k==='bone'&&!q.held&&Math.abs(q.x-p.x)<260&&Math.abs(q.y-p.y)<60);if(b){p.dir=b.x>p.x?1:-1;if(Math.abs(b.x-p.x)<46){b.gone=true;p.act='R';p.at=40;mark(p,'heart');chime(2)}else walk(p,K.sp*1.8);p.go=1;return}}
    if(K.man&&night&&!p.umb){p.go=0;p.nap=true;if(frame%150===(p.ph*9|0)%150)mark(p,'zzz',-10);return}p.nap=false;
    wander(p,K);if(p.go)walk(p,K.sp||.5)}
  function land(p){if(p.vy>3){p.sq.kick(Math.min(.3,p.vy*.04));if(KIND[p.k].item?p.vy>4:true)thudQ();const c=[clamp(p.x/cs|0,0,cols-1),Math.round(p.y/cs)],t=tAt(c[0],c[1]);pixPuff(p.x,p.y,[BASE[t]||'#e8bc54','#fff6d6'],5,1.6)}p.vy=0;p.vx=0}
  let thQ=0;const thudQ=()=>{if(thQ<=0){thQ=10;thud()}};
  function ouch(p){if(p.hot>0)return;p.hot=50;p.vy=-6;p.y-=8;p.sq.kick(-.25);p.run=90;p.swim=false;pixPuff(p.x,p.y-20,['#6b6b80','#3a3654','#ff9a3c'],10);tone(500,.15,'square',.05,0,1000);if(KIND[p.k].item&&p.k==='egg')p.warm=60}
  function itemStep(p,cx,fy){if(p.k==='egg'){/* a warm egg hatches */const near=(frame+(p.ph*3|0))%10===0&&sense(p);if(near&&near.d<80&&near.t!==ACID)p.warm=(p.warm||0)+10;if(p.warm>0&&frame%20<10)p.sq.kick(.03);if(p.warm>60)hatch(p)}}
  function hatch(p){p.gone=true;pixPuff(p.x,p.y-20,['#fbe6b4','#fffbe0','#62c94b'],22,4);const k=addPet('kid',p.x/dims.w,p.y/dims.h);k.vy=-5;k.y-=10;k.act='R';k.at=50;mark(k,'heart');sparkle();tone(300,.2,'sawtooth',.06,0,620);learn.saw('sand','think.cause','egg')}
  function birdStep(p){if(p.at>0){}const fly=p.fly;if(fly){const tx=p.tx,ty=p.ty,d=Math.hypot(tx-p.x,ty-p.y);if(d<8){p.fly=false;p.t=150+rnd()*300|0;p.x=tx;p.y=ty;return}p.dir=tx>p.x?1:-1;const v=Math.min(3.2,1.2+d*.02);p.x+=(tx-p.x)/d*v;p.y+=(ty-p.y)/d*v+Math.sin(p.ph*2)*.8;return}
    const cx=clamp(p.x/cs|0,0,cols-1),fy=Math.round(p.y/cs),t=tAt(cx,fy);let scare=p.t--<0;if((frame+(p.ph*7|0))%10===0){if(t===EMPTY||GASF[t]||LIQ[t])scare=true;const h=sense(p);if(h&&h.d<70)scare=true}if(!scare)return;perch(p)}
  function perch(p){for(let i=0;i<14;i++){const x=(.05+.9*rnd())*cols|0;let y=2;while(y<rows-1&&(T[y*cols+x]===EMPTY||GASF[T[y*cols+x]]))y++;const t=T[y*cols+x];if(y<12||LIQ[t]||t===FIRE||t===EMBER)continue;p.tx=x*cs;p.ty=y*cs;p.fly=true;return}p.tx=rnd()*dims.w;p.ty=dims.h*(.2+rnd()*.3);p.fly=true}
  /* the digger: drag it by the body to drive; the bucket digs when your finger is low and tips out when it is high */
  const DIGT=t=>t===SAND||t===DIRT||t===SNOW||t===GRAVEL||t===ASH||t===MUD||t===SALT||t===SEED||t===COAL||t===IRON||t===BOOM||t===FLOWER||t===PLANT||t===STONE&&rnd()<.25;
  function digDrive(p,f){const dx=f.x-p.x;if(Math.abs(dx)>18)p.dir=dx>0?1:-1;if(Math.abs(dx)>70){p.go=1;walk2(p,2.4);if(frame%9===0)noise(.06,180,1.2,.05)}else p.go=0;
    const low=f.y>p.y-26,high=f.y<p.y-110,a=low?'1':high?'2':'0';if(a!==p.arm){p.arm=a;tone(a==='2'?240:180,.12,'square',.03)}
    const bx=(p.x+p.dir*(a==='2'?84:82))/cs|0,by=(p.y-(a==='1'?2:a==='2'?84:36))/cs|0,r=Math.round(14/cs);
    if(a==='1'&&p.load.length<700&&frame%2===0){let n=0;for(let y=-r;y<=r+2;y++)for(let x=-r;x<=r;x++){const X=bx+x,Y=by+y;if(x*x+y*y>r*r+2||X<0||Y<0||X>=cols||Y>=rows)continue;const j=Y*cols+X,t=T[j];if(t!==EMPTY&&DIGT(t)){p.load.push(t);set(j,EMPTY);n++}}
      if(n){if(frame%8===0)noise(.08,1200,1,.08);p.dug=(p.dug||0)+n;p.sq.kick(.015);if(p.dug>260&&rnd()<.03){p.dug=0;const k=['bone','gem','shell','chest','egg'][(rnd()*5)|0],q=addPet(k,(bx*cs)/dims.w,(by*cs-20)/dims.h);q.vy=-6;q.vx=-p.dir*1.5;mark(q,'bang');chime(3)}}}
    if(a==='2'||p.dump)tip(p)}
  function walk2(p,v){const n=(p.x+p.dir*(40+v))/cs|0,fy=Math.round(p.y/cs),CL=Math.round(24/cs);if(p.x+p.dir*30<0||p.x+p.dir*30>dims.w)return;const s=surf(n,fy,CL,CL*4);if(s<0&&HARDW(tAt(n,fy-2)))return;p.x+=p.dir*v}
  function tip(p){for(let k=0;k<12&&p.load.length;k++){const X=(p.x+p.dir*(84+(rnd()-.5)*26))/cs|0,Y=(p.y-72+rnd()*14)/cs|0,j=Y*cols+X;if(X>=0&&X<cols&&Y>=0&&Y<rows&&T[j]===EMPTY)set(j,p.load.pop())}if(p.load.length&&frame%6===0)noise(.07,2200,1,.06)}
  function drawPet(p){const K=KIND[p.k],dk=Math.round(dark()*2),fl=p.dir<0;let n,o={fl,dk,sq:p.sq.step()+(calm?0:Math.sin(p.ph*.6)*.012),k:K.k||1},y=p.y;if(p.hot>0)p.hot--;const bl=(frame+(p.ph*31|0))%170<7,mv=p.go&&!p.held;
    if(p.k==='dino'||p.k==='kid')n=p.k+(p.held||p.run>0||p.hot>0||p.vy<-1?'S':p.zz?'Z':p.act==='R'||p.act==='J'?'R':mv||p.swim?K.wk[(p.ph*(p.run?2:1.1)|0)%4]:bl?'B':'0');
    else if(K.man)n=p.k+(p.held||p.act==='J'?'J':p.run>0||p.hot>0?'S':p.buck>0?'W':p.umb>0?'U':p.nap?'B':mv||p.swim?K.wk[(p.ph*1.3|0)%4]:bl?'B':'0');
    else if(p.k==='dig'){n='dig'+(p.held?(p.arm||'0'):p.at>0?'1':p.load.length?'2':bl?'B':'0');if(n==='dig0'&&p.go&&frame&4)n='dig0b';if(!p.held&&p.load.length&&frame%2===0)tip(p);if((p.held||p.at>0)&&frame%12===0)bits.push({x:p.x-p.dir*46,y:p.y-84,vx:-p.dir*.4,vy:-1,c:'#98a2bc',l:26,g:-.01})}
    else if(K.bird)n=p.k+(p.fly||p.held?1+((p.ph*4|0)%2):0);else if(K.air)n=p.k+((p.ph*3|0)%2);else if(p.k==='crab')n='crab'+(mv||p.held?((p.ph*4|0)%2):0);else if(p.k==='boat'){n='boat'+((p.ph*.7|0)%2);y+=calm?0:Math.sin(p.ph*.4)*2;o.fl=!fl?false:true}
    else if(p.k==='egg')n=p.warm>0||p.hits?'egg1':'egg';else if(p.k==='chest')n=p.open?'chest1':'chest0';else n=p.k;
    if(p.held)o.rot=p.k==='dig'?0:Math.sin(frame*.25)*.1;const c=spr(n);if(!c)return;p.ww=c.width*AP*(o.k||1);p.hh=c.height*AP*(o.k||1);
    const cx=clamp(p.x/cs|0,0,cols-1);if(!K.bird&&!K.air&&!p.swim&&!p.held){ctx.fillStyle='rgba(16,14,50,.28)';ctx.fillRect(snap(p.x-p.ww*.36),snap(p.y),snap(p.ww*.72),AP)}
    put2(n,p.x,p.k==='dig'||p.k==='boat'?y+AP:y+(p.held?p.hh*.5:0),o)}
  function pokePet(p){const K=KIND[p.k];p.sq.kick(.2);learn.played('sand','think.cause','poke');
    if(p.k==='dino'){p.act='R';p.at=45;p.zz=false;tone(130,.45,'sawtooth',.12,0,70);noise(.35,240,.8,.12);for(const q of pets)if(KIND[q.k].bird&&Math.hypot(q.x-p.x,q.y-p.y)<300)perch(q)}
    else if(p.k==='kid'){p.act='R';p.at=30;p.vy=-5;p.y-=6;tone(420,.16,'sawtooth',.06,0,700);mark(p,'note')}
    else if(K.man){p.act='J';p.at=60;p.vy=-4;p.y-=6;p.nap=false;mark(p,rnd()<.5?'heart':'note');tone(620,.09,'square',.04);tone(820,.12,'square',.04,.1);if(rnd()<.4)p.umb=120}
    else if(p.k==='dig'){tone(330,.12,'square',.06);tone(330,.2,'square',.06,.16);p.act='1';p.at=36}
    else if(p.k==='boat'){tone(220,.5,'sawtooth',.05);mark(p,'note');p.dir*=-1;p.go=1}
    else if(K.bird){tone(1500+rnd()*500,.07,'sine',.08,0,2400);tone(1800,.08,'sine',.07,.1,2600);perch(p)}
    else if(p.k==='crab'){p.dir*=-1;p.run=50;boing();mark(p,'bang')}
    else if(p.k==='egg'){p.hits++;tone(300+p.hits*140,.07,'square',.05);if(p.hits>=3)hatch(p)}
    else if(p.k==='chest'&&!p.open){p.open=true;fanfare();pixPuff(p.x,p.y-40,['#ffcc34','#fff08a','#ff82b4','#4a9aea'],30,4.5);const t=[SEED,SNOW,FIREWORK,SALT][(rnd()*4)|0];for(let i=0;i<60;i++){const X=(p.x+(rnd()-.5)*70)/cs|0,Y=(p.y-90-rnd()*70)/cs|0,j=Y*cols+X;if(X>=0&&X<cols&&Y>=0&&Y<rows&&T[j]===EMPTY)set(j,t,lifeOf(t))}g.later(()=>{const q=pets.indexOf(p);if(q>=0)pets.splice(q,1)},9000)}
    else if(p.k==='gem'){chime(3);pixPuff(p.x,p.y-20,['#ff82b4','#fff','#ffc4dc'],16,3)}else if(p.k==='bone'){p.vy=-6;p.y-=6;pop()}else plink(.8+rnd())}
  const petAt=(x,y)=>{for(let i=pets.length;i--;){const p=pets[i],w=(p.ww||40)*.5+6,h=(p.hh||40)+8;if(!p.held&&Math.abs(x-p.x)<w&&y<p.y+10&&y>p.y-h)return p}return null};
  /* what the sky answers when you tap it */
  function skyAt2(x,y){if(indoors())return null;const[sx,sy,n]=sunPos();if(Math.hypot(x-sx,y-sy)<52)return{k:'sun',n};
    const c=clouds.find(c=>{const s=spr(c.n);return s&&Math.abs(x-c.x*dims.w)<s.width*AP*.45&&Math.abs(y-c.y*dims.h-46)<s.height*AP*.45});if(c)return{k:'cloud',c};
    if(guest){const s=spr(guest.k==='balloon'?'balloon':guest.k==='ufo'?'ufo':'whale0');if(s&&Math.abs(x-guest.x)<s.width*AP*.5&&Math.abs(y-guest.y)<s.height*AP*.5)return{k:'guest'}}return null}
  function pokeSky(h){if(h.k==='sun'){sunSq.kick(.25);if(h.n){tone(500,.3,'sine',.08,0,760);tod=.98}else{shades=!shades;tone(700,.15,'triangle',.1);tone(930,.2,'triangle',.1,.12)}}
    else if(h.k==='cloud'){h.c.rain=90;h.c.sq.kick(.2);noise(.5,1400,.6,.08);if(biome!=='snow'&&rnd()<.12){const X=h.c.x*cols|0;for(let y=(h.c.y*dims.h+80)/cs|0;y<rows;y++){const j=y*cols+clamp(X+Math.round(Math.sin(y*.5)*2),0,cols-1);if(T[j]!==EMPTY)break;set(j,SPARK,5)}noise(.4,3000,1,.15);flash=4}}
    else{const q=guest;q.sq.kick(.25);if(q.k==='whale'){q.spout=60;tone(180,.6,'sine',.12,0,320);tone(320,.7,'sine',.1,.4,170)}
      else if(q.k==='balloon'){const p=addPet(rnd()<.5?'chest':'egg',q.x/dims.w,q.y/dims.h+.1);p.vy=0;whoosh();mark(p,'bang')}
      else{q.beam=110;tone(400,.8,'sine',.08,0,1200)}}}
  /* visitors: a balloon by day, a saucer by night, a whale far out at sea */
  let guest=null;
  function drawGuest(){if(!guest){if(!indoors()&&!ex&&sceneNow!=='empty'&&frame%5400===3000&&!fmap.size){const k=dark()>.6?'ufo':biome==='sea'&&rnd()<.4?'whale':'balloon',l=rnd()<.5;guest={k,x:l?-60:dims.w+60,y:k==='whale'?dims.h*.69:dims.h*(.16+rnd()*.16),v:l?.4:-.4,sq:art.spring(),t:0,spout:0,beam:0}}return}
    const q=guest;q.t++;q.x+=calm?q.v*.5:q.v;if(q.x<-90||q.x>dims.w+90||q.k==='whale'&&q.t>900){guest=null;return}const dk=Math.round(dark()*2);
    if(q.k==='whale'){const y=q.y+30-Math.sin(Math.min(1,q.t/60)*Math.PI/2)*30+Math.sin(q.t*.04)*4;put2('whale0',q.x,y,{fl:q.v<0,dk,k:.7,sq:q.sq.step()});ctx.fillStyle='#bfe8ff';ctx.fillRect(snap(q.x-50),snap(q.y+12),99,AP);if(q.spout>0||q.t%260<34){if(q.spout>0)q.spout--;for(let i=0;i<2;i++)bits.push({x:q.x+(q.v>0?10:-10),y:y-46,vx:(rnd()-.5)*2,vy:-3-rnd()*1.6,c:'#dff4ff',l:36,g:.14})}}
    else if(q.k==='balloon')put2('balloon',q.x,q.y+Math.sin(q.t*.03)*7,{ay:.5,dk,sq:q.sq.step()});
    else{const y=q.y+Math.sin(q.t*.06)*9;if(q.beam>0){q.beam--;ctx.fillStyle='rgba(180,255,160,.28)';ctx.beginPath();ctx.moveTo(q.x-20,y+10);ctx.lineTo(q.x+20,y+10);ctx.lineTo(q.x+70,dims.h);ctx.lineTo(q.x-70,dims.h);ctx.fill();const X=(q.x+(rnd()-.5)*60)/cs|0,Y=(y+40)/cs|0,j=Y*cols+X;if(frame%3===0&&X>=0&&X<cols&&Y<rows&&T[j]===EMPTY)set(j,q.b||(q.b=[SEED,SNOW,FIREWORK,SAND][(rnd()*4)|0]));for(const p of pets)if(Math.abs(p.x-q.x)<60&&!p.held&&p.y>y+90&&!KIND[p.k].bird){p.y-=3.4;p.vy=0}}else q.b=0;put2('ufo',q.x,y,{ay:.5,sq:q.sq.step()})}}
  function drawLife(){if(thQ>0)thQ--;for(const p of pets)petStep(p);if(pets.some(p=>p.gone))pets=pets.filter(p=>!p.gone);
    /* fingers holding a creature */for(const f of fmap.values())if(f.data.pet&&f.data.pet.held){const p=f.data.pet;if(p.k==='dig'){digDrive(p,f);const cx=clamp(p.x/cs|0,0,cols-1),fy=Math.round(p.y/cs),s=surf(cx,fy,8,3);if(s>=0)p.y=lerp(p.y,s*cs,.4);else{p.vy=Math.min(8,p.vy+.4);p.y=Math.min(dims.h,p.y+2+p.vy)}}else{p.x=lerp(p.x,f.x,.5);p.y=lerp(p.y,f.y+10,.5);if(Math.abs(f.vx)>1)p.dir=f.vx>0?1:-1}}
    dropStep();for(const p of pets)drawPet(p);
    /* flowers bring butterflies */if(frame%240===17&&dark()<.4&&pets.filter(p=>KIND[p.k].air).length<2){let n=0,k=-1;for(let q=0;q<900;q++){const i=(rnd()*N)|0;if(T[i]===FLOWER){n++;k=i}}if(n>2)addPet(rnd()<.5?'bfly':'bflyb',(k%cols)/cols,((k/cols)|0)/rows-.05)}
    ctx.fillStyle='#4a9aea';for(const d of drops)ctx.fillRect(snap(d.x),snap(d.y),AP,AP);
    for(let i=bits.length;i--;){const b=bits[i];b.x+=b.vx;b.y+=b.vy;b.vy+=b.g;if(--b.l<=0){bits.splice(i,1);continue}ctx.fillStyle=b.c;const s=b.l>12?AP*2:AP;ctx.fillRect(snap(b.x),snap(b.y),s,s)}
    for(let i=marks.length;i--;){const m=marks[i];if((m.t+=.016)>=1){marks.splice(i,1);continue}ctx.globalAlpha=Math.min(1,(1-m.t)*4);put2(m.n,m.x+Math.sin(m.t*8)*4,m.y-m.t*40);ctx.globalAlpha=1}}
  /* a blast throws everyone */
  function blastPets(x0,y0,r){const X=x0*cs,Y=y0*cs,R=r*cs*2.6+40;for(const p of pets){const dx=p.x-X,dy=p.y-20-Y,d=Math.hypot(dx,dy);if(d>R||p.held)continue;const k=1-d/R;p.vx=(dx/(d||1))*7*k;p.vy=-4-7*k;p.y-=8;p.hot=60;p.run=90;p.zz=p.nap=false;p.sq.kick(-.3);if(KIND[p.k].bird)perch(p)}}

  /* ---------- things built out of grains (houses burn, trees drink) ---------- */
  const box2=(x0,y0,w,h,t,st)=>{for(let y=Math.max(0,y0|0);y<Math.min(rows,(y0|0)+Math.round(h));y++)for(let x=Math.max(0,x0|0);x<Math.min(cols,(x0|0)+Math.round(w));x++){const i=y*cols+x;if(t===EMPTY){T[i]=0;continue}set(i,t,st||0)}};
  /* WOOD remembers a look in L: 1 straw roof, 2 red roof, 3 dark beam, 4 plank wall, 5 trunk, 6 door; GLASS with 1 is a window */
  function hut(cx,by,wpx,hpx,roof){const u=3/cs,w=Math.round(wpx/cs),h=Math.round(hpx/cs),x0=Math.round(cx-w/2),y0=by-h,b=Math.max(1,Math.round(2*u));
    box2(x0,y0,w,h,WOOD,4);for(const x of[x0,x0+w-b])box2(x,y0,b,h,WOOD,3);box2(x0,y0+Math.round(h*.45),w,1,WOOD,3);box2(x0,by-b,w,b,STONE);
    const dw=Math.round(w*.24),dh=Math.round(h*.66),dx=x0+Math.round(w*.16);box2(dx-1,by-dh-1,dw+2,dh+1,WOOD,3);box2(dx,by-dh,dw,dh,WOOD,6);
    const gx=x0+Math.round(w*.56),gw=Math.round(w*.27),gy=y0+Math.round(h*.22),gh=Math.round(h*.34);box2(gx-1,gy-1,gw+2,gh+2,WOOD,3);box2(gx,gy,gw,gh,GLASS,1);box2(gx+(gw>>1),gy,1,gh,WOOD,3);
    const rh=Math.round(h*.85),ov=Math.round(5*u);box2(x0+w*.7,y0-rh*1.02,Math.round(5*u),rh*.8,STONE);for(let k=0;k<rh;k++){const a=Math.round((w/2+ov)*(1-k/rh*.86));box2(cx-a,y0-k,a*2,1,WOOD,k===0?3:roof)}}
  function palm(cx,by,hpx,lean=1){const h=Math.round(hpx/cs),u=3/cs;let X=cx;for(let k=0;k<h;k++){X=cx+lean*(k/h)**1.8*h*.3;box2(X-u,by-k,Math.max(2,Math.round((3-k/h)*u)),1,WOOD,5)}const Y=by-h;for(const[a,l]of[[-1,1],[1,1],[-.55,.95],[.55,.95],[-1.25,.75],[1.25,.75],[0,.7]])for(let k=0;k<h*.52*l;k++){const t=k/(h*.52),x=X+a*k*.95,y=Y-Math.sin(t*2.3)*h*.17*(1.4-Math.abs(a)*.6)+t*t*h*.32*Math.abs(a);box2(x-u*.5,y-u,Math.max(1,Math.round(u*1.6)),Math.max(2,Math.round((3.4-t*2.2)*u)),PLANT,k%3?1:2)}box2(X-2*u,Y,2*u,2*u,WOOD,3);box2(X+u,Y+u,2*u,2*u,WOOD,3)}
  function tree(cx,by,hpx){const h=Math.round(hpx/cs),u=3/cs;box2(cx-1.5*u,by-h*.5,Math.round(3*u),h*.5,WOOD,5);for(const[a,b,r]of[[0,.72,.3],[-.24,.56,.21],[.24,.58,.22],[-.1,.85,.18],[.14,.83,.2]]){const X=cx+a*h,Y=by-b*h,R=r*h;for(let y=-R|0;y<=R;y++)for(let x=-R|0;x<=R;x++)if(x*x+y*y<R*R*(.86+.2*h2(x,y,3))){const i=((Y+y)|0)*cols+((X+x)|0);if((X+x)>=0&&(X+x)<cols&&(Y+y)>=0&&(Y+y)<rows)set(i,PLANT,x+y<-R*.5?1:x+y>R*.6?2:0)}}}
  /* grass on top of what is there */
  const grass=(x0,x1,n=2)=>{for(let x=Math.max(0,x0*cols|0);x<Math.min(cols,x1*cols);x++){let y=3;while(y<rows&&(T[y*cols+x]===EMPTY))y++;if(y>=rows||T[y*cols+x]!==DIRT)continue;const h=Math.max(1,Math.round(n*3/cs*(.6+h2(x,3,1)*.9)));for(let k=1;k<=h;k++)set((y-k)*cols+x,PLANT,k===h?1:0)}};
  const topAt=fx=>{const x=clamp(fx*cols|0,0,cols-1);let y=2;while(y<rows-1&&!HARDW(T[y*cols+x]))y++;return y};

  /* ---------- painting and tools ---------- */
  const radius=()=>SIZES[sizeI][1]/cs;
  const lifeOf=t=>t===FIRE?30+(rnd()*40|0):t===STEAM?Math.min(250,(60+rnd()*60)*G*.7|0):t===SPARK?4+(rnd()*4|0):t===SMOKE?40:t===EMBER?150:0;
  const SOLIDISH=t=>t===STONE||t===WOOD||t===ICE||t===CLOUD||t===GLASS||t===METAL||t===WALL||t===BATTERY||t===CLONE||t===DRAIN||t===LAMP||t===TNT||t===FUSE||t===COAL||t===BHOLE||t===FAN||t===MAGNET;
  let critterTick=0;
  function critters(){let n=0;for(let k=0;k<N;k++)if(T[k]===FISH||T[k]===BUG)n++;return n}
  function put(i,t,dense){if(t===ERASE){if(T[i])set(i,EMPTY);return}
    if(T[i]!==EMPTY&&!SOLIDISH(t)&&t!==SPARK)return;if(T[i]===FISH||T[i]===BUG)return;if(rnd()>dense)return;
    if(t===SPARK&&T[i]!==EMPTY){if(COND[T[i]]){Q[i]=1;elecOn=true}else if(IGN[T[i]])ignite(i);else if(T[i]===SAND&&rnd()<.3){set(i,GLASS);discover('fulgurite',i)}return}
    set(i,t,lifeOf(t))}
  function circle(px,py,fn){const cx=px/cs,cy=py/cs,r=radius();
    for(let y=Math.max(0,(cy-r)|0);y<=Math.min(rows-1,(cy+r)|0);y++)for(let x=Math.max(0,(cx-r)|0);x<=Math.min(cols-1,(cx+r)|0);x++){if((x+.5-cx)**2+(y+.5-cy)**2>r*r+.5)continue;fn(y*cols+x,x,y)}}
  const MAX_ANTS=300;
  const density=t=>t===SEED?.01:t===FIREWORK?.03:t===ANT?.02:t===GAS?.3:(t===SAND||t===SNOW||t===WATER||t===OIL||t===SALT||t===DIRT||t===SALTW||t===ACID||t===BOOM||t===MUD||t===NITRO||t===THERMITE||t===ASH||t===LN2||t===HONEY||t===MERCURY||t===CONCRETE||t===GRAVEL||t===IRON)?.45:t===SPARK?.25:1;
  function paintAt(px,py,f){
    if(cur===FISH||cur===BUG){if(critterTick>0)return;critterTick=8;const x=(px/cs)|0,y=(py/cs)|0;if(x<0||y<0||x>=cols||y>=rows)return;const i=y*cols+x;
      if(critters()>=40)return;if(T[i]===EMPTY||T[i]===WATER||T[i]===SALTW){set(i,cur,rnd()<.5?1:0);pop(1.3)}return}
    /* ants: at most MAX_ANTS on the screen. Count every ant this dab adds, so a big brush can't overshoot the cap */
    if(cur===ANT&&tool!=='erase'){let n=0;for(let k=0;k<N;k++)if(T[k]===ANT)n++;if(n>=MAX_ANTS)return;
      circle(px,py,i=>{if(n>=MAX_ANTS)return;const was=T[i];put(i,ANT,density(ANT));if(T[i]===ANT&&was!==ANT)n++});return}
    const t=tool==='erase'?ERASE:cur;
    /* loose things come out of a spout under the finger in a steady stream (a bigger brush is a wider spout) */
    if(MOV[t]&&t!==SPARK&&t!==EMBER&&t!==SEED&&t!==FIREWORK){const r=radius(),k=t===FIRE?.5:t===LAVA?.36:LIQ[t]?.3:.24,q=Math.max(1.2,r*k),X=px/cs,Y=py/cs,wide=t===GAS||t===STEAM?.25:t===FIRE?.4:1;
      for(let y=Math.max(0,(Y-q)|0);y<=Math.min(rows-1,(Y+q)|0);y++)for(let x=Math.max(0,(X-q)|0);x<=Math.min(cols-1,(X+q)|0);x++){if((x+.5-X)**2+(y+.5-Y)**2>q*q+.5)continue;const i=y*cols+x,was=T[i];put(i,t,wide);if(T[i]===t&&was!==t)V[i]=22}return}
    /* in the little box rock, ice and leaves are lumps: they hang on the finger while it draws and drop when it lifts */
    if(littleOn&&f&&(t===STONE||t===ICE||t===PLANT)){const b=f.data.lump||(f.data.lump={t,c:[],v:8});circle(px,py,i=>{if(T[i]===EMPTY||GASF[T[i]]){set(i,t);b.c.push(i)}});return}
    const dn=density(t);circle(px,py,i=>put(i,t,dn))}
  /* a lump falls in one piece until something holds it up; a rock pushes through water, ice and leaves lie on top of it */
  let blobs=[];
  const letGo=f=>{const b=f.data.lump;if(!b)return;f.data.lump=null;b.c.sort((p,q)=>q-p);blobs.push(b)};
  function blobStep(){for(let q=blobs.length;q--;){const b=blobs[q],d=b.t===STONE?5:.5;b.v=Math.min(b.v+1,b.wet?14:VTOP());const n=(b.v+(stepN*5&15))>>4;
      for(let k=0;k<n;k++){b.c=b.c.filter(i=>T[i]===b.t);const own=new Set(b.c);let stop=!b.c.length,wet=false;
        for(const i of b.c){const u=i+cols;if(own.has(u))continue;if(u>=N||!canSink(T[u],d)){stop=true;break}if(LIQ[T[u]])wet=true}
        if(stop){if(b.c.length&&b.v>16){thudQ();const i=b.c[0];pixPuff((i%cols)*cs,((i/cols|0)+1)*cs,['#fff6d6','#d8c4a0'],4,1.2)}blobs.splice(q,1);break}
        b.wet=wet;for(let m=0;m<b.c.length;m++){mv(b.c[m],b.c[m]+cols);b.c[m]+=cols}}}}
  function heatCool(px,py,hot){circle(px,py,(i,x,y)=>{if(rnd()>.12)return;const t=T[i];
    if(hot){if(t===ICE||t===SNOW){set(i,WATER);discover('melt',i)}else if(t===WATER){set(i,STEAM,80);discover('steam',i)}else if(t===SALTW){set(i,SALT);if(y>0&&T[i-cols]===EMPTY)set(i-cols,STEAM,80);discover('evap',i)}
      else if(t===WOOD){set(i,EMBER,160);discover('burn',i)}else if(FLAM[t])set(i,FIRE,30);else if(IGN[t])ignite(i);else if(t===MUD)set(i,DIRT);
      else if(t===STONE&&rnd()<.04){set(i,LAVA);discover('meltrock',i)}else if(t===SAND&&rnd()<.03){set(i,GLASS);discover('glass',i)}else if(t===EMPTY&&rnd()<.04)set(i,FIRE,6)}
    else{if(t===WATER){set(i,ICE);discover('freeze',i)}else if(t===SALTW){if(rnd()<.08)set(i,ICE)}else if(t===STEAM){set(i,WATER);discover('condense',i)}else if(t===LAVA||t===CONCRETE)set(i,STONE)
      else if(t===FIRE||t===EMBER)set(i,rnd()<.5?SMOKE:EMPTY,20);else if(t===EMPTY&&rnd()<.01)set(i,SNOW)}})}
  /* wind: pushes loose things the way your finger moves, up to 2 cells a frame; the far side moves first so nothing is pushed twice */
  function windAt(f){const dx=Math.sign(f.vx)*(Math.abs(f.vx)>.6?1:0),dy=Math.sign(f.vy)*(Math.abs(f.vy)>.6?1:0);if(!dx&&!dy)return;
    const cx=f.x/cs,cy=f.y/cs,r=radius()*1.4,x0=Math.max(0,(cx-r)|0),x1=Math.min(cols-1,(cx+r)|0),y0=Math.max(0,(cy-r)|0),y1=Math.min(rows-1,(cy+r)|0);
    for(let a=0;a<=y1-y0;a++){const y=dy>0?y1-a:y0+a;for(let b=0;b<=x1-x0;b++){const x=dx>0?x1-b:x0+b;if((x-cx)**2+(y-cy)**2>r*r)continue;const i=y*cols+x;if(!MOV[T[i]]||rnd()<.15)continue;
      let j=i;for(let k=0;k<3;k++){const jx=j%cols,jy=(j/cols)|0;let moved=false;
        for(const [ox,oy] of [[dx,dy],[dx||(rnd()<.5?-1:1),dy?dy:-1]]){const nx=jx+ox,ny=jy+oy;if(nx<0||ny<0||nx>=cols||ny>=rows)continue;const n=ny*cols+nx;if(T[n]===EMPTY||GASF[T[n]]){j=n;moved=true;break}}
        if(!moved)break}
      if(j!==i)mv(i,j)}}}
  function lineCells(x0,y0,x1,y1,fn){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/(cs*.8)));for(let k=0;k<=n;k++)fn(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n)}
  function boxFill(x0,y0,x1,y1){const t=cur;for(let y=Math.max(0,Math.min(y0,y1)/cs|0);y<=Math.min(rows-1,Math.max(y0,y1)/cs|0);y++)for(let x=Math.max(0,Math.min(x0,x1)/cs|0);x<=Math.min(cols-1,Math.max(x0,x1)/cs|0);x++)put(y*cols+x,t,t===SEED?.02:1)}
  function pickAt(px,py){const x=(px/cs)|0,y=(py/cs)|0;if(x<0||y<0||x>=cols||y>=rows)return;let t=T[y*cols+x];if(t===FLOWER||t===STEM)t=PLANT;if(t===EMBER)t=FIRE;if(t===SMOKE)t=STEAM;if(t===FWSPARK)t=FIREWORK;
    if(!EL[t]){buzz();return}setEl(t);setTool('draw',true)}

  /* ---------- undo ---------- */
  const hist=[];
  function remember(){hist.push({T:T.slice(),L:L.slice(),Sh:Sh.slice(),cols,rows});if(hist.length>8)hist.shift();$('#undo').disabled=false}
  function undo(){blobs=[];const s=hist.pop();if(!s){buzz();return}if(s.cols===cols&&s.rows===rows){T.set(s.T);L.set(s.L);Sh.set(s.Sh);Q.fill(0);V.fill(0);wakeAll();tone(500,.1,'triangle')}else buzz();$('#undo').disabled=!hist.length}

  /* ---------- touch ---------- */
  let sndT=0;
  /* the element's name rides along under the painting finger, so its word is seen every time it's used */
  const nameTag=document.createElement('div');nameTag.className='eb-name';cv.parentNode.appendChild(nameTag);let tagId=null,tagT=0;
  const tagAt=e=>{const r=cv.parentNode.getBoundingClientRect();nameTag.style.transform=`translate(${e.clientX-r.left}px,${e.clientY-r.top-64}px) translate(-50%,-50%)`};
  g.listen(cv,'pointerdown',e=>{if(tool!=='draw'||!EL[cur])return;const el=EL[cur],cr0=cv.getBoundingClientRect(),X0=e.clientX-cr0.left,Y0=e.clientY-cr0.top;if(!ex&&(petAt(X0,Y0)||skyAt2(X0,Y0)))return;nameTag.innerHTML=`${jar(cur,28)} ${el[0]}`;tagId=e.pointerId;tagAt(e);nameTag.classList.add('show');clearTimeout(tagT);tagT=g.later(()=>nameTag.classList.remove('show'),1100)});
  g.listen(cv,'pointermove',e=>{if(e.pointerId===tagId)tagAt(e)});
  for(const t of ['pointerup','pointercancel'])g.listen(cv,t,e=>{if(e.pointerId!==tagId)return;tagId=null;clearTimeout(tagT);tagT=g.later(()=>nameTag.classList.remove('show'),500)});
  const fmap=fingers(cv,{/* the tool stays with the finger that started the stroke (two children, one screen) */
    keep:{get:()=>[tool,cur],set:v=>{[tool,cur]=v}},
    down(f){f.data.lx=f.x;f.data.ly=f.y;touched=true;
      /* a creature under the finger is picked up or poked; the sun, a cloud or a visitor in the sky waits for the lift */
      if(!ex){const p=petAt(f.x,f.y);if(p){f.data.pet=p;f.data.done=true;p.sq.kick(.1);return}const k=skyAt2(f.x,f.y);if(k&&T[clamp((f.y/cs|0)*cols+(f.x/cs|0),0,N-1)]===EMPTY){f.data.sky=k;f.data.done=true;return}}
      if(tool==='pick'){pickAt(f.x,f.y);f.data.done=true;return}
      remember();
      if(tool==='line'||tool==='box'){f.data.shape=tool;return}
      if(tool==='draw'||tool==='erase')paintAt(f.x,f.y,f);elSound()},
    move(f){if(f.data.pet){const p=f.data.pet;if(!p.held&&Math.hypot(f.x-f.sx,f.y-f.sy)>9){p.held=true;p.fly=false;p.run=0;p.zz=p.nap=false;p.act='';tone(420,.1,'sine',.09,0,680)}return}
      if(f.data.sky){if(Math.hypot(f.x-f.sx,f.y-f.sy)<14&&!f.data.time)return;if(f.data.sky.k==='sun'){f.data.time=true;const t=clamp((f.x/dims.w-.05)/.9,0,1);tod=f.data.sky.n?.56+t*.415:t<.077?.98+t*.25:t*.52-.04;if(Math.abs(tod-(f.data.tb??-1))>.035){f.data.tb=tod;skyAt=-1e9}return}
        /* a drag that began on a cloud is painting after all */f.data.sky=null;f.data.done=false;remember()}
      if(f.data.done||f.data.shape)return;if(tool==='draw'||tool==='erase'){const dx=f.x-f.data.lx,dy=f.y-f.data.ly,d=Math.hypot(dx,dy),st=Math.max(1,Math.ceil(d/Math.max(2,radius()*cs*.6)));
      for(let k=1;k<=st;k++)paintAt(f.data.lx+dx*k/st,f.data.ly+dy*k/st,f)}f.data.lx=f.x;f.data.ly=f.y},
    up(f){letGo(f);if(f.data.pet){const p=f.data.pet;f.data.pet=null;if(p.held){p.held=false;p.vx=clamp(f.vx,-9,9);p.vy=clamp(f.vy,-9,6);if(p.k==='dig'){p.vx=0;p.vy=0}if(KIND[p.k].bird)perch(p)}else if(!f.cancelled)pokePet(p);return}
      if(f.data.sky){const k=f.data.sky;f.data.sky=null;if(!f.data.time&&!f.cancelled)pokeSky(k);return}
      if(f.cancelled){f.data.shape=null;return}   /* a touch the system took away leaves no half-made line or box */
      if(f.data.shape==='line'){const t=cur,dn=t===SEED?.03:1;lineCells(f.sx,f.sy,f.x,f.y,(x,y)=>circle(x,y,i=>put(i,t,dn)));tone(700,.1,'triangle')}
      else if(f.data.shape==='box'){boxFill(f.sx,f.sy,f.x,f.y);tone(700,.1,'triangle')}f.data.shape=null}});
  function elSound(){if(sndT>0)return;sndT=5;const t=tool==='erase'?ERASE:tool==='heat'?FIRE:tool==='cool'?ICE:tool==='wind'?STEAM:cur;
    const s={[SAND]:()=>noise(.1,3000,1,.06),[SALT]:()=>noise(.08,5000,1,.05),[DIRT]:()=>noise(.1,1500,1,.06),[WATER]:()=>noise(.12,900+rnd()*900,2,.08),[SALTW]:()=>noise(.12,800+rnd()*600,2,.08),
      [ACID]:()=>noise(.15,3500,4,.06),[FIRE]:()=>noise(.15,400,.6,.12),[LAVA]:()=>{noise(.2,200,.8,.12);tone(60,.2,'sine',.08)},[STONE]:()=>noise(.06,600,3,.08),[WOOD]:()=>tone(200,.06,'triangle',.08),
      [METAL]:()=>tone(1400,.08,'square',.03),[ICE]:()=>tone(2200,.06,'sine',.05),[SNOW]:()=>noise(.1,5000,1,.04),[OIL]:()=>noise(.12,400,3,.06),[SEED]:()=>tone(900,.05,'sine',.06),
      [PLANT]:()=>tone(500,.08,'sine',.06,0,700),[CLOUD]:()=>noise(.2,1200,.5,.05),[STEAM]:()=>noise(.2,2500,.5,.05),[SPARK]:()=>noise(.06,6000,2,.08),[BOOM]:()=>noise(.08,800,1,.05),
      [ERASE]:()=>noise(.1,1800,1,.06,0,400)}[t];s?s():tone(600,.05,'triangle',.05)}

  /* ---------- the bar and its menus ---------- */
  function setEl(t){learn.played('sand','talk.vocab');cur=t;if(tool==='erase'||tool==='pick'||tool==='heat'||tool==='cool'||tool==='wind')tool='draw';syncUI();const e=EL[t];hintPic(jar(t,30),`${e[0]}: ${e[2]}`);say(`${e[0]}. ${e[2]}`);   /* the name and what it does, both recorded */tone(600,.08,'triangle')}
  function setTool(k,quiet){tool=k;syncUI();if(!quiet){const tl=TOOLS.find(x=>x[0]===k);hint({line:'Drag to draw a straight line.',box:'Drag to fill a box.',heat:'Hold it on things to heat them up.',cool:'Hold it on things to cool them down.',
    wind:'Swipe to blow things around and stir them.',pick:'Tap anything to pick that element.',erase:'Rub things out.',draw:'Draw with your finger.'}[k]);say(tl[2]);tone(650,.08,'triangle')}}
  function syncUI(){const e=EL[cur];const sw=$('.eb-sw');sw.innerHTML=jar(cur,42);$('#elname').textContent=e[0];
    const tl=TOOLS.find(x=>x[0]===tool);$('#tooli').innerHTML=pic(tl[1],30);$('#tooll').textContent=tl[0]==='pick'?'Copy':tl[2];
    $('#toolbtn').classList.toggle('on',tool!=='draw');const px=Math.min(26,Math.max(5,SIZES[sizeI][1]*.5));$('#sized').style.cssText=`width:${px}px;height:${px}px`;$('#sizel').textContent=SIZES[sizeI][0];
    $('#elbtn').classList.toggle('dim',tool==='erase'||tool==='heat'||tool==='cool'||tool==='wind'||tool==='pick')}
  let tab=little?'easy':'powder';
  function elMenu(){const tb=TABS.find(x=>x[0]===tab);return `<div class="eb-tabs">${TABS.map(([k,i,n])=>`<button class="eb-tab${k===tab?' on':''}" data-tab="${k}">${pic(i,24)} ${n}</button>`).join('')}</div>
    <div class="popgrid">${tb[3].map(t=>{const e=EL[t];return `<button class="popitem${t===cur&&tool!=='erase'?' on':''}" data-e="${t}" title="${e[2]}"><span class="pe">${jar(t,48)}</span>${e[0]}</button>`}).join('')}</div>`}
  const bar=$('#bar'),lbar=$('#lbar');
  /* bar buttons act when the finger lifts on the same button (a slow toddler press is a long press, and browsers send no click after one).
     Each finger keeps its own button, so two children can press two buttons at once. */
  for(const el of [bar,lbar]){if(!el)continue;const downB=new Map();
    el.addEventListener('pointerdown',e=>{downB.set(e.pointerId,e.target.closest('button'))});el.addEventListener('pointercancel',e=>{downB.delete(e.pointerId)});
    el.addEventListener('pointerup',e=>{const b=e.target.closest('button');if(b&&b===downB.get(e.pointerId)&&!b.disabled)barPress(b);downB.delete(e.pointerId)});
    el.addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('button');if(b&&!b.disabled)barPress(b,true)}});
    el.addEventListener('contextmenu',e=>e.preventDefault())}
  /* friends drop in from the sky */
  const FRIENDS=[['dino','dino0'],['egg','egg'],['ann','ann0'],['bo','bo0'],['oma','oma0'],['kim','kim0'],['dig','dig0'],['boat','boat0'],['parrot','parrot0'],['crab','crab0'],['chest','chest0'],['bone','bone']];
  function palMenu(b){popMenu(b,`<div class="popgrid eb-pals">${FRIENDS.map(([k,n])=>`<button class="popitem" data-p="${k}" aria-label="${n.slice(0,-1)}"><span class="pe">${pic(n,60)}</span></button>`).join('')}</div>`,x=>{if(!x.dataset.p)return;const p=addPet(x.dataset.p,.2+rnd()*.6,.12);if(KIND[p.k].bird)perch(p);whoosh();learn.played('sand','create.make','friends')})}
  function barPress(b,key){if(b.dataset.pal){palMenu(b);return}
    if(b.dataset.le){pickLittle(+b.dataset.le);return}
    if(b.id==='rain'){rainNow();return}
    if(b.id==='more'){if(key)setLittle(false);return}   /* a finger has to hold it (below); a keyboard press opens it */
    if(b.id==='lmode'){setLittle(true);tone(700,.08,'triangle');return}
    if(b.id==='elbtn'){const tb=TABS.find(x=>x[3].includes(cur)&&(little||x[0]!=='easy'));if(tb)tab=tb[0];popMenu(b,elMenu(),x=>{if(x.dataset.tab){tab=x.dataset.tab;x.closest('.pop').innerHTML=elMenu();tone(700,.05,'triangle');return false}if(x.dataset.e){setEl(+x.dataset.e)}})}
    else if(b.id==='toolbtn')popMenu(b,`<div class="popgrid">${TOOLS.map(([k,i,n])=>`<button class="popitem${k===tool?' on':''}" data-t="${k}"><span class="pe">${pic(i,44)}</span>${n}</button>`).join('')}</div>`,x=>{if(x.dataset.t)setTool(x.dataset.t)});
    else if(b.id==='sizebtn')popMenu(b,`<div class="popgrid">${SIZES.map(([n,p],k)=>`<button class="popitem${k===sizeI?' on':''}" data-b="${k}"><span class="pe"><span class="eb-dot ink" style="width:${Math.min(40,Math.max(6,p*.7))}px;height:${Math.min(40,Math.max(6,p*.7))}px"></span></span>${n}</button>`).join('')}</div>`,
      x=>{if(x.dataset.b){sizeI=+x.dataset.b;syncUI();tone(300+sizeI*120,.08,'triangle')}});
    else if(b.id==='pause'){paused=!paused;b.classList.toggle('on',paused);b.innerHTML=pauseHtml(paused);$('#stepbtn').disabled=!paused;tone(paused?400:600,.08,'triangle')}
    else if(b.id==='stepbtn'){if(paused){step();render();tone(800,.04,'triangle')}}
    else if(b.id==='speed'){speedI=(speedI+1)%SPEEDS.length;const s=SPEEDS[speedI];b.innerHTML=`<span class="ti">${pic(s[0],30)}</span><span class="eb-l">${s[1]}</span>`;b.classList.toggle('on',speedI!==1);tone(400+speedI*150,.08,'triangle');hint(`Speed ${s[1]}`)}
    else if(b.id==='undo')undo();
    else if(b.id==='zoom'){setGrain((grainI+1)%GRAINS.length)}
    else if(b.id==='scenes'){const slot=k=>{try{const s=localStorage.getItem('wb-sand-slot'+k);return s?JSON.parse(s):null}catch(e){return null}};
      popMenu(b,`<div class="eb-mh">Worlds</div><div class="popgrid">${SCENES.map(t=>`<button class="popitem" data-s="${t[0]}"><span class="pe">${pic(t[1],46)}</span>${t[2]}</button>`).join('')}
        ${autoSaved()?'<button class="popitem" data-s="last"><span class="pe">'+pic("t-last",40)+'</span>Last time</button>':''}</div>
        <div class="eb-mh">My saves</div><div class="popgrid">${[1,2,3].map(k=>`<button class="popitem" data-save="${k}"><span class="pe">${pic('t-save',38)}</span>Save ${k}</button>`).join('')}
        ${[1,2,3].map(k=>`<button class="popitem" data-load="${k}" ${slot(k)?'':'disabled'}><span class="pe">${pic('t-open',38)}</span>Open ${k}</button>`).join('')}</div>`,
        x=>{if(x.dataset.s){if(x.dataset.s==='last')loadFrom('wb-sand-auto');else{remember();scene(x.dataset.s)}}else if(x.dataset.save)saveTo('wb-sand-slot'+x.dataset.save,true);else if(x.dataset.load)loadFrom('wb-sand-slot'+x.dataset.load)})}}
  syncUI();$('#undo').disabled=true;

  /* ---------- the little box (players under 6) ---------- */
  let littleOn=false,rainLeft=0,rainSaid=0;
  function syncLittle(){if(!lbar)return;const now=tool==='erase'?ERASE:cur;lbar.querySelectorAll('[data-le]').forEach(b=>b.classList.toggle('on',+b.dataset.le===now&&(tool==='draw'||tool==='erase')))}
  function pickLittle(t){const row=LITTLE.find(r=>r[0]===t);if(!row)return;learn.played('sand','talk.vocab');
    if(t===ERASE)tool='erase';else{cur=t;tool='draw'}syncUI();syncLittle();say(row[2]);tone(t===ERASE?420:520+LITTLE.indexOf(row)*60,.1,'triangle')}
  /* Rain: whatever is picked falls from the sky for about a second (fire drops embers, ice snows, a plant rains seeds and water) */
  function rainNow(){touched=true;const row=LITTLE.find(r=>r[0]===(tool==='erase'?ERASE:cur))||LITTLE[1];rainLeft=Math.min(200,rainLeft+75);rainT=row[3];
    learn.played('sand','think.cause');if(frame-rainSaid>90){rainSaid=frame;say(row[4])}noise(.6,1400,.6,.09);tone(880,.12,'sine',.08);tone(660,.16,'sine',.08,.1);
    const r=$('#rain');if(r){r.classList.remove('go');void r.offsetWidth;r.classList.add('go')}}
  let rainT=WATER;
  function rainStep(){if(rainLeft<=0)return;rainLeft--;const n=rainT===EMBER?(frame%6?0:1):Math.max(4,(cols/36)|0);
    for(let k=0;k<n;k++){const x=(rnd()*cols)|0,y=(rnd()*3)|0,i=y*cols+x;if(T[i]!==EMPTY)continue;const t=rainT===SEED&&rnd()>.03?WATER:rainT;set(i,t,lifeOf(t));V[i]=40}}
  function setLittle(on,quiet){if(!lbar)return;littleOn=on;lbar.hidden=!on;bar.hidden=on;ov.el.style.display=on?'none':'';$('#discbtn').style.display=on?'none':'';if(on)discEl.hidden=true;
    closePop();if(on){if(tool!=='erase')tool='draw';if(sizeI<3)sizeI=3;syncUI();syncLittle()}else if(!quiet){say('All the elements!');tone(880,.1,'triangle')}}
  /* the 🧰 button opens the full box of 50 only when a finger holds it (so a toddler's tap does nothing), for an older child playing too */
  if(lbar){const more=$('#more'),holds=new Map();
    const stop=e=>{const t=holds.get(e.pointerId);if(t!=null){clearTimeout(t);holds.delete(e.pointerId)}if(!holds.size)more.classList.remove('hold')};
    more.addEventListener('pointerdown',e=>{more.classList.add('hold');holds.set(e.pointerId,g.later(()=>{holds.clear();more.classList.remove('hold');setLittle(false)},900))});
    for(const t of ['pointerup','pointercancel','pointerleave'])more.addEventListener(t,stop);
    g.onEnd(()=>{holds.forEach(clearTimeout);holds.clear()});
    setLittle(true,true)}

  /* ---------- zoom (grain size) ---------- */
  function setGrain(k){grainI=k;cs=GRAINS[k][1];regrid('scale');hist.length=0;$('#undo').disabled=true;const z=$('#zoom');z.querySelector('.eb-l').textContent=GRAINS[k][0].split(' ')[0];hint(GRAINS[k][0]+'. '+(k===0?'Lots of room!':'Bigger grains, easier to see.'));tone(500+k*120,.1,'triangle')}

  /* ---------- save and load: run-length coded types; lifetimes come back as fresh defaults ---------- */
  function encode(){let out='',run=0,last=-1;for(let i=0;i<N;i++){const t=T[i];if(t===last&&run<1295)run++;else{if(last>=0)out+=String.fromCharCode(48+last)+run.toString(36)+'.';last=t;run=1}}
    out+=String.fromCharCode(48+last)+run.toString(36)+'.';return JSON.stringify({v:1,cols,rows,d:out})}
  function decode(s){const o=JSON.parse(s);const t=new Uint8Array(o.cols*o.rows);let p=0;for(const part of o.d.split('.')){if(!part)continue;const ty=part.charCodeAt(0)-48,n=parseInt(part.slice(1),36);t.fill(ty,p,p+n);p+=n}return{cols:o.cols,rows:o.rows,T:t}}
  function saveTo(key,loud){try{localStorage.setItem(key,encode());if(loud){hint('Saved!');tone(880,.12,'triangle');tone(1320,.15,'triangle',.15,.1)}return true}catch(e){if(loud){hint('Not enough room to save. Try a smaller world or clear a slot.');buzz()}return false}}
  function autoSaved(){try{return !!localStorage.getItem('wb-sand-auto')}catch(e){return false}}
  function loadFrom(key){let o;try{const s=localStorage.getItem(key);if(!s){buzz();return false}o=decode(s)}catch(e){buzz();return false}
    remember();exStop();T.fill(0);L.fill(0);Q.fill(0);V.fill(0);sceneId++;
    for(let y=0;y<rows;y++){const oy=Math.min(o.rows-1,(y*o.rows/rows)|0);for(let x=0;x<cols;x++){const t=o.T[oy*o.cols+Math.min(o.cols-1,(x*o.cols/cols)|0)];if(t)set(y*cols+x,t,lifeOf(t))}}
    wakeAll();hint('Here is your world!');tone(660,.1,'triangle');return true}
  g.onEnd(()=>{let any=false;for(let i=0;i<N;i+=7)if(T[i]){any=true;break}if(any)saveTo('wb-sand-auto')});

  /* ---------- scenes ---------- */
  function fillShape(test,t,density=1,life=0){for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){if(test(x/cols,y/rows,x,y)&&rnd()<density)set(y*cols+x,t,life)}}
  /* ---------- 🔬 guess-then-see tests (in Worlds) ----------
     Each test builds two glass jars (or one), freezes, and asks for a picture guess. ▶ lets it run; the jars show how much
     is left as a percentage, and the answer comes from counting grains, not from a script. ↺ builds it again. */
  var ex=null,expEl=null;
  const EXPS={
    xdis:{say:'Salt in one jar, sand in the other. Which one disappears into the water?',q:'🧂 🏖️ 💧 ❓',ch:[['a','🧂'],['b','🏖️'],['same','🤝']],
      build(J){J(.1,.45,.55);J(.55,.9,.55);fillShape((x,y)=>x>.115&&x<.435&&y>.72&&y<.915,WATER);fillShape((x,y)=>x>.565&&x<.885&&y>.72&&y<.915,WATER);
        fillShape((x,y)=>x>.15&&x<.4&&y>.6&&y<.66,SALT,.2);fillShape((x,y)=>x>.6&&x<.85&&y>.6&&y<.66,SAND,.2);return{a:SALT,b:SAND}},
      win:(fa,fb)=>fa<.25&&fb>.6?'a':fb<.25&&fa>.6?'b':null,
      msg:{a:'The salt disappears! It dissolves into the water. The sand just sinks to the bottom.',b:'The sand vanished this time!',same:'Both are still there!'}},
    xoil:{say:'Oil at the bottom, water on top. Which one ends up on top?',q:'🛢️ 💧 ⬆️ ❓',ch:[['a','🛢️'],['b','💧']],
      build(J){J(.3,.7,.35);fillShape((x,y)=>x>.315&&x<.685&&y>.65&&y<.915,OIL);fillShape((x,y)=>x>.315&&x<.685&&y>.4&&y<=.65,WATER);return{a:OIL,b:WATER,layers:true}},
      msg:{a:'Oil floats on top! It is lighter than water, so the water sinks under it.',b:'The water stayed on top this time!'}},
    xice:{say:'Two ice blocks. One gets salt. Which one melts first?',q:'🧊 🧂 🧊 ❓',ch:[['a','🧂'],['b','🧊'],['same','🤝']],
      build(J){J(.1,.45,.55);J(.55,.9,.55);fillShape((x,y)=>x>.18&&x<.37&&y>.7&&y<.915,ICE);fillShape((x,y)=>x>.63&&x<.82&&y>.7&&y<.915,ICE);
        fillShape((x,y)=>x>.18&&x<.37&&y>.58&&y<.66,SALT,.8);return{a:ICE,b:ICE}},tie:.02,
      win:(fa,fb)=>fa<.7&&fb>.9?'a':fb<.7&&fa>.9?'b':null,
      msg:{a:'The salty ice melts! Salt makes ice melt even when it is cold. That is why we put salt on icy roads.',b:'The plain ice melted first this time!',same:'They melted the same!'}},
    xburn:{say:'Fire under wood and fire under stone. Which one burns?',q:'🪵 🪨 🔥 ❓',ch:[['a','🪵'],['b','🪨'],['same','🤝']],
      build(J){fillShape((x,y)=>y>.93,STONE);fillShape((x,y)=>x>.15&&x<.4&&y>.5&&y<.62,WOOD);fillShape((x,y)=>x>.6&&x<.85&&y>.5&&y<.62,STONE);
        fillShape((x,y)=>x>.15&&x<.4&&y>.62&&y<.67,FIRE,.8,200);fillShape((x,y)=>x>.6&&x<.85&&y>.62&&y<.67,FIRE,.8,200);return{a:WOOD,b:STONE}},tie:.03,
      win:(fa,fb)=>fa<.75&&fb>.95?'a':null,
      msg:{a:'Wood burns! It is a fuel. Stone is not, so fire cannot burn it.',b:'The stone burned? What a surprise!',same:'Both burned!'}}};
  function setPause(v){paused=v;const b=$('#pause');if(!b)return;b.classList.toggle('on',v);b.innerHTML=pauseHtml(v);$('#stepbtn').disabled=!v}
  function exCount(t,left){let n=0;const h=cols>>1;for(let y=0;y<rows;y++){const r=y*cols,x0=left?0:h,x1=left?h:cols;for(let x=x0;x<x1;x++)if(T[r+x]===t)n++}return n}
  function exMeanY(t){let s=0,n=0;for(let i=0;i<N;i++)if(T[i]===t){s+=(i/cols)|0;n++}return n?s/n:0}
  function exStop(){ex=null;if(expEl)expEl.hidden=true}
  function buildExp(k){const X=EXPS[k];fillShape((x,y)=>y>.93,STONE);
    const J=(x0,x1,top)=>fillShape((x,y)=>x>x0&&x<x1&&y>top&&y<=.93&&!(x>x0+.015&&x<x1-.015&&y<.915),GLASS);
    const e=X.build(J);e.k=k;e.X=X;e.guess=null;e.on=false;e.out=null;
    if(!e.layers){e.na=exCount(e.a,true)||1;e.nb=exCount(e.b,false)||1}ex=e;setPause(true);
    if(!expEl){expEl=document.createElement('div');expEl.className='eb-exp';$('.simarea').appendChild(expEl);
      ['pointerdown','touchstart'].forEach(t=>expEl.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}));
      expEl.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||!ex)return;
        if(b.dataset.g){if(ex.on)return;ex.guess=b.dataset.g;expEl.querySelectorAll('.eb-xc').forEach(x=>x.classList.toggle('on',x===b));tone(700,.08,'triangle');return}
        if(b.classList.contains('eb-xgo')){if(ex.on)return;ex.on=true;ex.s0=stepN;setPause(false);b.disabled=true;tone(520,.1,'triangle');tone(780,.12,'triangle',.12,.08)}
        if(b.classList.contains('eb-xre')){remember();scene(ex.k)}})}
    expEl.hidden=false;expEl.innerHTML=`<span class="eb-xq">${em(X.q,38)}</span><span class="eb-xch">${X.ch.map(c=>`<button class="eb-xc" data-g="${c[0]}">${em(c[1],46)}</button>`).join('')}</span><button class="eb-xgo" aria-label="Go">${pic('t-play',38)}</button><button class="eb-xre" aria-label="Again">${pic('t-undo',38)}</button>`;
    hint(X.say,6000,true);say(X.say)}
  function expTick(){if(!ex||!ex.on||ex.out||(ex.tk=(ex.tk||0)+1)%5)return;const s=(stepN-ex.s0)/60;let o=null;if(!ex.layers){ex.fa=exCount(ex.a,true)/ex.na;ex.fb=exCount(ex.b,false)/ex.nb}if(s<4)return;
    if(ex.layers){if(exMeanY(ex.a)<exMeanY(ex.b)-rows*.06)o='a';else if(s>15)o='b'}
    else{o=ex.X.win(ex.fa,ex.fb);if(!o&&s>12)o=Math.abs(ex.fa-ex.fb)<(ex.X.tie??.1)?'same':ex.fa<ex.fb?'a':'b'}
    if(!o)return;ex.out=o;const right=ex.guess?ex.guess===o:null;learn.saw('sand','think.cause',ex.k);if(right!=null)learn.tried('sand','think.predict',right,ex.k);
    const ch=ex.X.ch.find(c=>c[0]===o);expEl.querySelector('.eb-xq').innerHTML=em(`${ch?ch[1]:'🤝'} ${right?'🎯':right===false?'😮':''}`,42);
    if(right){addStar();g.later(()=>say('You guessed it!'),3000)}const m=ex.X.msg[o];g.later(()=>{if(ex&&ex.out===o){say(m);hint(m,7000,true)}},300);rewards.discover('sand.'+ex.k,'🔬',m)}
  function drawExp(){if(!ex||ex.layers)return;ctx.setTransform(dims.d,0,0,dims.d,0,0);ctx.font='bold 16px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';
    const fa=ex.fa??1,fb=ex.fb??1;for(const [f,x] of [[fa,dims.w*.275],[fb,dims.w*.725]]){const t=`${Math.round(f*100)}%`,w=ctx.measureText(t).width+14;
      ctx.fillStyle='rgba(255,255,255,.94)';ctx.fillRect(x-w/2,dims.h*.42-18,w,24);ctx.fillStyle='#1D1842';ctx.fillText(t,x,dims.h*.42)}}
  var sceneId=0,sceneNow='';
  function scene(k){
    T.fill(0);L.fill(0);Q.fill(0);V.fill(0);wakeAll();const my=++sceneId;const asp=cols/rows;exStop();sceneNow=k;biome=k==='empty'?['sea','meadow','snow','desert'][(rnd()*4)|0]:BIO[k]||'sea';seed0=(rnd()*1e5)|0;skyAt=-1e9;pets=[];drops=[];bits=[];marks=[];guest=null;blobs=[];cardQ.length=0;touched=false;
    if(EXPS[k]){buildExp(k);tone(440,.1,'triangle');return}
    const cast=l=>{for(const[n,fx,fy]of l){const p=addPet(n,fx,0);p.y=fy!=null?fy*dims.h:topAt(fx)*cs;if(KIND[n].bird&&rnd()<.6)perch(p)}};
    const rowOf=f=>Math.round(f*rows),wide=dims.w>dims.h*1.2;
    if(k==='volcano'){/* a quiet valley to pour in: a grassy bank with a house, a pond in a sandy hollow, open sky over it, and a volcano with a
         still lake of lava on the far side */
      const VX=wide?.86:.84,VW=wide?.19:.25,VT=.45,sm=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
      const land=fx=>.755+(.93-.755)*sm(.2,.36,fx)-(.93-.8)*sm(.52,.66,fx)+(vn(fx*30,1,seed0)-.5)*.008,cone=fx=>{const d=Math.abs(fx-VX)/VW;return d>=1?2:VT+(1-VT-.19)*(Math.max(0,d-.4)/.6)**.85+(vn(fx*46,3,seed0)-.5)*.016};
      for(let x=0;x<cols;x++){const fx=x/cols,a=land(fx),c=cone(fx),t0=rowOf(Math.min(a,c)),ta=rowOf(a);for(let y=t0;y<rows;y++){const under=(y-ta)/rows;set(y*cols+x,y<ta||c<a||(!wide&&fx>=.15&&fx<.2)?STONE:under>.1+.03*vn(fx*12,5,seed0)?STONE:a<.8&&fx<(wide?.4:.15)&&fx<.2+under*1.2+.012*vn(y*.1,2,1)?DIRT:SAND)}
        if(fx>.2&&fx<.66)for(let y=rowOf(.85);y<ta;y++)if(T[y*cols+x]===EMPTY)set(y*cols+x,WATER)}
      fillShape((x,y)=>((x-VX)/(VW*.27))**2+((y-VT-.03)/.13)**2<1&&y>VT+.03,LAVA);fillShape((x,y)=>Math.abs(x-VX)<VW*.27&&y<=VT+.03,EMPTY);
      grass(0,.215,2);hut((wide?.095:.12)*cols,topAt(wide?.095:.12)+1,wide?92:64,wide?46:36,2);if(wide)palm(.195*cols,topAt(.195)+1,104,1);
      for(let i=0;i<(wide?2:1);i++){const j=rowOf(.89)*cols+((.4+i*.08)*cols|0);if(T[j]===WATER)set(j,FISH,i&1)}
      cast(wide?[['ann',.155],['boat',.47,.85]]:[]);
      hint('Pick something and draw with your finger!');say('A volcano! What happens when lava touches water?')}
    if(k==='garden'){for(let x=0;x<cols;x++){const f=x/cols,t0=rowOf(.8-.035*Math.sin(f*7+seed0%5)*(f<.5?1:.4)+(Math.abs(f-.72)<.1?.05*Math.cos((f-.72)*15.7):0));for(let y=t0;y<rows;y++)set(y*cols+x,y>t0+16*G?STONE:DIRT)}
      for(let x=(.63*cols)|0;x<.81*cols;x++)for(let y=rowOf(.812);y<rows&&T[y*cols+x]===EMPTY;y++)set(y*cols+x,WATER);
      hut(.24*cols,topAt(.24)+1,96,48,2);tree(.08*cols,topAt(.08),130);if(wide)tree(.92*cols,topAt(.92),150);tree(.45*cols,topAt(.45),96);grass(0,1,2);
      const lay=(x0,x1)=>{for(let q=0;q<cols*(x1-x0)*.07;q++){const x=(x0+rnd()*(x1-x0))*cols|0,y=topAt(x/cols)-3*G;if(y>0&&T[y*cols+x]===EMPTY)set(y*cols+x,SEED)}};lay(.3,.62);lay(.82,.98);
      const puff=(cx,cy,r)=>(x,y)=>((x-cx)*asp)**2+(y-cy)**2<r*r;for(const [cx0,w] of [[.34,.2],[.66,.2]])for(let k=0;k<6;k++){const cx=cx0+w*k/5,r=.03+.028*Math.sin(k*1.7+1)**2;fillShape(puff(cx,.12-(k%2)*.02,r),CLOUD)}
      for(let i=0;i<3;i++){const j=rowOf(.84)*cols+((.68+i*.04)*cols|0);if(T[j]===WATER)set(j,FISH,i&1)}
      cast([['oma',.35],['bfly',.5,.6]]);
      hint('The clouds make rain. Watch the seeds grow!');say('A garden! Rain helps the seeds grow into flowers.')}
    if(k==='winter'){const pond=(x,y)=>x>.33&&x<.67&&y>.76&&y<.9;fillShape((x,y)=>y>.9,STONE);fillShape((x,y)=>pond(x,y)&&!(x>.35&&x<.65&&y<.88),STONE);
      fillShape((x,y)=>x>.35&&x<.65&&y>.8&&y<.88,WATER);fillShape((x,y)=>x>.35&&x<.65&&y>.77&&y<=.8,ICE);
      for(const[f,h]of[[.045,120],[.72,96],[.96,140]]){const b=rowOf(f>.4&&f<.8?.86:.8),n=h/cs|0;box2(f*cols-G,b-n*.2,Math.round(3*G),n*.2,WOOD,5);for(let r=0;r<n*.86;r++){const w=((r%(n*.2))*.32+r*.17+1)|0,y=b-n+r;box2(f*cols-w,y,w*2,1,PLANT,r%5===0?1:0);if(r%Math.round(n*.2)<2*G&&r>2)box2(f*cols-w*.8,y-1,w*1.6,1,ICE)}}
      fillShape((x,y)=>y>.8-.05*Math.sin(x*9+1)&&y<=.9&&!pond(x,y),SNOW);hut(.17*cols,topAt(.17)+3,100,48,1);
      fillShape((x,y)=>x>.78&&x<.88&&y>.74&&y<.79&&(y>.765||Math.abs(x-.83)<.03),WOOD);fillShape((x,y)=>x>.79&&x<.87&&y>.71&&y<.76,EMBER,.5,200);
      fillShape((x,y)=>x>.08&&x<.2&&y>.86&&y<=.9,SALT);cast([['bo',.7]]);
      let n=0;const snow=()=>{if(!g.alive||my!==sceneId||n++>200)return;for(let i=0;i<cols/14;i++){const x=(rnd()*cols)|0;if(T[x]===EMPTY)set(x,SNOW)}g.later(snow,60)};snow();
      hint('Snow is falling. Can fire or salt melt it?');say('Brr! Snow and ice. What melts ice?')}
    if(k==='tank'){fillShape((x,y)=>y>.2,WATER);fillShape((x,y)=>y>.88-.04*Math.sin(x*12),SAND);
      /* a sunken castle */const cx=(wide?.7:.68)*cols,by=rowOf(.9),u=3/cs;for(const[a,w,h]of[[-22,14,46],[0,30,30],[24,14,58]]){box2(cx+a*u-w*u/2,by-h*u,w*u,h*u,STONE);for(let q=0;q<w;q+=5)box2(cx+a*u-w*u/2+q*u,by-(h+3)*u,3*u,3*u,STONE)}box2(cx-5*u,by-14*u,10*u,14*u,WATER);box2(cx-24*u,by-34*u,4*u,7*u,WATER);box2(cx+22*u,by-46*u,4*u,7*u,WATER);
      for(const[f,h]of[[.08,.3],[.13,.2],[.34,.34],[.4,.22],[.5,.16],[.9,.36],[.95,.22]])for(let y=0;y<h*rows;y++)box2(f*cols+Math.sin(y*.13/G)*4*G,rowOf(.9)-y,Math.max(1,Math.round((3-y/(h*rows)*2)*G)),1,PLANT,y%7<2*G?1:0);
      for(let i=0;i<5;i++){const x=(.1+i*.19)*cols|0,y=(.36+(i%4)*.11)*rows|0;set(y*cols+x,FISH,i&1)}
      cast([['crab',.25],['chest',.46]]);
      hint('Fish swim in water. Add oil and see where it goes!');say('A fish tank! Fish need water.')}
    if(k==='circuit'){const w=Math.max(2,G),hl=(y0)=>(x,y,X,Y)=>Y>=(y0*rows|0)&&Y<(y0*rows|0)+w;
      fillShape((x,y)=>y>.93,WALL);
      fillShape((x,y)=>x>.06&&x<.12&&y>.3&&y<.42,BATTERY);
      fillShape((x,y,X,Y)=>x>.12&&x<.45&&hl(.35)(x,y,X,Y),METAL);fillShape((x,y)=>x>.45&&x<.5&&y>.31&&y<.39,LAMP);
      fillShape((x,y,X,Y)=>x>.12&&x<.3&&hl(.39)(x,y,X,Y),METAL);fillShape((x,y,X,Y)=>X>=(.3*cols|0)&&X<(.3*cols|0)+w&&y>.39&&y<.8,METAL);
      fillShape((x,y)=>x>.25&&x<.55&&y>.7&&y<.93&&!(x>.27&&x<.53&&y<.91),GLASS);fillShape((x,y)=>x>.27&&x<.53&&y>.75&&y<.91,SALTW);
      fillShape((x,y,X,Y)=>x>.42&&x<.75&&hl(.6)(x,y,X,Y),METAL);fillShape((x,y,X,Y)=>X>=(.42*cols|0)&&X<(.42*cols|0)+w&&y>.6&&y<.8,METAL);
      fillShape((x,y)=>x>.72&&x<.86&&y>.86&&y<=.93,BOOM);fillShape((x,y,X,Y)=>X>=(.75*cols|0)&&X<(.75*cols|0)+w&&y>.6&&y<.86,METAL);
      fillShape((x,y)=>x>.9&&y>.6&&y<.93,STONE);
      hint('The battery sends electricity along the metal. Follow it!');say('A circuit! Electricity flows along metal.')}
    if(k==='lab'){fillShape((x,y)=>y>.93,STONE);
      const jar=(x0,x1)=>(x,y)=>x>x0&&x<x1&&y>.55&&y<=.93&&!(x>x0+.015&&x<x1-.015&&y<.915);
      fillShape(jar(.08,.3),GLASS);fillShape((x,y)=>x>.095&&x<.285&&y>.7&&y<.915,ACID);
      fillShape((x,y)=>x>.4&&x<.52&&y>.75&&y<=.93,METAL);fillShape((x,y)=>x>.56&&x<.66&&y>.8&&y<=.93,WOOD);
      fillShape(jar(.72,.94),GLASS);fillShape((x,y)=>x>.735&&x<.925&&y>.78&&y<.915,WATER);fillShape((x,y)=>x>.78&&x<.88&&y>.2&&y<.26,SALT);
      hint('Acid stays in the glass jar. Pour some on the metal!');say('A science lab! Careful with the acid.')}
    if(k==='boom'){fillShape((x,y)=>y>.93,STONE);
      for(let b=0;b<3;b++){const x0=.42+b*.15;fillShape((x,y)=>x>x0&&x<x0+.1&&y>.45+b*.05&&y<=.93&&!(x>x0+.015&&x<x0+.085&&y>.5+b*.05&&y<.9),b===1?WOOD:STONE);fillShape((x,y)=>x>x0+.03&&x<x0+.07&&y>.86&&y<.9,TNT)}
      fillShape((x,y,X,Y)=>x>.06&&x<.47&&Y>=(.93*rows|0)-G&&Y<(.93*rows|0),FUSE);fillShape((x,y,X,Y)=>x>.45&&x<.89&&Y>=(.9*rows|0)&&Y<(.9*rows|0)+G,FUSE);fillShape((x,y,X,Y)=>X>=(.45*cols|0)&&X<(.45*cols|0)+G&&Y>=(.9*rows|0)&&Y<(.93*rows|0),FUSE);
      fillShape((x,y)=>x>.04&&x<.07&&y>.89&&y<.93,FIRE,1,250);fillShape((x,y)=>x>.08&&x<.3&&y>.86&&y<.92,FIREWORK,.05);
      hint('The fuse is lit! Watch the towers.');say('Demolition! The fuse is burning.')}
    if(k==='circuit')cast([['bo',.62]]);if(k==='lab')cast([['oma',.36]]);if(k==='boom')cast([['dig',.34]]);
    if(k==='empty'){hint('Pick something and draw with your finger!');say('All clean!')}
    tone(440,.1,'triangle');tone(660,.14,'triangle',.18,.08);
  }
  function resize(){const nd=fitCanvas(cv),ow=dims.w,oh=dims.h;if(Math.abs(nd.w-dims.w)<2&&Math.abs(nd.h-dims.h)<2&&nd.d===dims.d)return;dims=nd;for(const p of pets){p.x*=nd.w/ow;p.y+=nd.h-oh}regrid('bottom');hist.length=0;$('#undo').disabled=true;drawBg()}
  const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  scene('volcano');
  kbPointer(g,cv);
  g.key(e=>{const k=e.key;if(/^[0-9]$/.test(k)){setEl(KEYS[k==='0'?9:+k-1]);return true}
    if(k==='['||k==='-'){sizeI=Math.max(0,sizeI-1);syncUI();return true}if(k===']'||k==='='){sizeI=Math.min(SIZES.length-1,sizeI+1);syncUI();return true}
    const l=k.toLowerCase();
    if(l==='f'){barPress($('#pause'));return true}if(l==='s'||k==='.'){barPress($('#stepbtn'));return true}if(l==='z'&&!e.shiftKey){undo();return true}
    if(l==='e'){setTool(tool==='erase'?'draw':'erase');return true}if(l==='h'){setTool('heat');return true}if(l==='c'){setTool('cool');return true}if(l==='w'){setTool('wind');return true}if(l==='p'){setTool('pick');return true}
    if(k==='>'){barPress($('#speed'));return true}return false});
  let half=0;const simA=$('.simarea');
  /* a slow tablet runs two steps for one picture: the second time everything lives on (sky, creatures) but is drawn nowhere */
  const NOWHERE={globalAlpha:1};for(const k of['save','restore','translate','rotate','scale','setTransform','drawImage','fillRect','beginPath','moveTo','lineTo','arc','fill','stroke','setLineDash','fillText','strokeText'])NOWHERE[k]=()=>{};
  let lastT=null;
  g.loop((dt,t)=>{if(critterTick>0)critterTick--;if(sndT>0)sndT--;if(boomSnd>0)boomSnd--;
    for(const f of fmap.values()){if(f.data.done||f.data.shape)continue;fmap.with(f,()=>{
      if(tool==='draw'||tool==='erase')paintAt(f.x,f.y,f);else if(tool==='heat'||tool==='cool')heatCool(f.x,f.y,tool==='heat');else if(tool==='wind')windAt(f);
      if(frame%6===0)elSound()})}
    rainStep();nextCard();simA.classList.toggle('eb-busy',fmap.size>0||frame-cardAt<200);
    if(!paused){const s=SPEEDS[speedI][2];if(s<1){if(half^=1)step()}else for(let k=0;k<s;k++)step()}else frame++;
    if(t==null||t!==lastT){lastT=t;render();expTick();drawExp()}else{ctx=NOWHERE;try{drawBack();drawGuest();drawLife()}finally{ctx=screen}if(flash>0)flash--;expTick()}});
  /* helping hand: drag a finger across the middle of the play area */
  g.hint=()=>{const c=stage.querySelector('canvas');if(!c)return null;const r=c.getBoundingClientRect();return{from:{x:r.left+r.width*.3,y:r.top+r.height*.45},to:{x:r.left+r.width*.7,y:r.top+r.height*.5}}};
  GAMES.sand._debug={get T(){return T},get L(){return L},get Q(){return Q},get found(){return found},scene,get cols(){return cols},get rows(){return rows},get cs(){return cs},get paused(){return paused},get exp(){return ex},expGo(gs){if(!ex||ex.on)return;ex.guess=gs||null;ex.on=true;ex.s0=stepN;setPause(false)},
    get pets(){return pets},addPet,get tod(){return tod},set tod(v){tod=v;skyAt=-1e9},get size(){return sizeI},get frame(){return frame},get tool(){return tool},get cur(){return cur},get speed(){return SPEEDS[speedI][1]},get little(){return littleOn},pickLittle,rain:rainNow,setLittle,get rainLeft(){return rainLeft},DISC,E:{EMPTY,SAND,WATER,STONE,WOOD,FIRE,LAVA,STEAM,PLANT,SEED,FLOWER,ICE,SNOW,OIL,SMOKE,CLOUD,GLASS,FISH,BUG,STEM,EMBER,SALT,SALTW,ACID,METAL,RUST,BOOM,SPARK,BATTERY,CLONE,DRAIN,WALL,DIRT,MUD,LAMP,FUSE,TNT,NITRO,FIREWORK,FWSPARK,THERMITE,GAS,COAL,ASH,LN2,HONEY,MERCURY,CONCRETE,GRAVEL,BHOLE,FAN,MAGNET,ANT,IRON},
    /* fill a box given as fractions of the world (test hook) */
    place(t,x0,y0,x1,y1,dense=1){touched=true;for(let y=Math.floor(y0*rows);y<Math.ceil(y1*rows);y++)for(let x=Math.floor(x0*cols);x<Math.ceil(x1*cols);x++)if(x>=0&&y>=0&&x<cols&&y<rows&&rnd()<dense)set(y*cols+x,t,lifeOf(t))},
    applyTool(kind,fx,fy,n=20){touched=true;const px=fx*dims.w,py=fy*dims.h;for(let k=0;k<n;k++)heatCool(px,py,kind==='heat')},
    awakeChunks(){let n=0;for(const v of awake)n+=v;return{n,total:awake.length}},count(t){let n=0;for(const v of T)if(v===t)n++;return n}};
}});
