/* ============================================================
   LASER LAB — reflection, refraction and rainbows
   24 hand-made puzzles in four worlds (a picture map), medals for using few pieces, a humming glowing beam.
   The world is a glow cave: moles hold the mirrors, beetles the splitters, a firefly makes the light (docs/art-direction.md).
   ============================================================ */
defineGame('laser',{
init(stage,g){
  const COLS=10,ROWS=7,EPS=1e-6;
  const SPEC=[['#FF3B3B',1.50],['#FF8A2B',1.505],['#FFE23D',1.51],['#3BE06A',1.517],['#2FB4FF',1.525],['#3B5BFF',1.533],['#B04BFF',1.542]];
  const INK='#1D1842';
  /* piece: {k:'laser'|'mirror'|'split'|'glass'|'prism'|'target'|'wall', i,j, a (angle deg), fixed, col (target needs color index or null), white}
     Each hand-made puzzle has par (the fewest pieces that solve it, found by a search over every cell the beam crosses
     with mirrors and splitters at 45° and 135° and prisms at every 15°) and sol (one solution with that many pieces:
     [kind, i, j, angle]). Mirrors start at 45° and each tap adds 22.5°, so 135° is four taps. */
  const W=(...c)=>c.map(([i,j])=>({k:'wall',i,j}));
  const LEVELS=[
    /* World 1: Mirror Meadow */
    {t:'Put a mirror where the laser can bounce up to the crystal.',p:[{k:'laser',i:0,j:5,a:0},{k:'target',i:6,j:1}],inv:{mirror:1},par:1,sol:[['mirror',6,5,135]]},
    {t:'Two mirrors. Go around the wall!',p:[{k:'laser',i:0,j:1,a:0},{k:'wall',i:5,j:1},{k:'wall',i:5,j:2},{k:'wall',i:5,j:3},{k:'target',i:8,j:1}],inv:{mirror:4},par:3,sol:[['mirror',1,1,45],['mirror',1,4,45],['mirror',8,4,135]]},
    {t:'A splitter lets half the light through and bounces the other half. Light both crystals!',p:[{k:'laser',i:0,j:3,a:0},{k:'target',i:9,j:3},{k:'target',i:4,j:0}],inv:{split:1},par:1,sol:[['split',4,3,135]]},
    {t:'Zig-zag through the walls.',p:[{k:'laser',i:0,j:0,a:0},{k:'wall',i:3,j:0},{k:'wall',i:3,j:1},{k:'wall',i:3,j:2},{k:'wall',i:6,j:4},{k:'wall',i:6,j:5},{k:'wall',i:6,j:6},{k:'target',i:9,j:6}],inv:{mirror:4},par:3,sol:[['mirror',1,0,45],['mirror',1,3,45],['mirror',9,3,45]]},
    {t:'White light hides a rainbow! Tap the prism to turn it until red and violet each reach their crystal.',p:[{k:'laser',i:0,j:3,a:0,white:true},{k:'prism',i:3,j:3,a:330,fixed:false},{k:'target',i:6,j:6,col:0},{k:'target',i:2,j:6,col:6}],inv:{},par:0,sol:[]},
    {t:'Light all three crystals.',p:[{k:'laser',i:0,j:6,a:0},{k:'target',i:9,j:6},{k:'target',i:2,j:0},{k:'target',i:9,j:0}],inv:{mirror:3,split:2},par:3,sol:[['split',2,6,135],['split',3,6,135],['mirror',3,0,135]]},
    /* World 2: Crystal Caves (walls, glass windows, two lasers) */
    {t:'Glass is not a wall. Light goes right through it! Now bounce it down to the crystal.',p:[{k:'laser',i:0,j:2,a:0},{k:'glass',i:3,j:2,a:0},...W([8,2],[8,3]),{k:'target',i:6,j:6}],inv:{mirror:2},par:1,sol:[['mirror',6,2,45]]},
    {t:'Two lasers and two crystals. Help each beam find its crystal!',p:[{k:'laser',i:0,j:1,a:0},{k:'laser',i:9,j:5,a:180},...W([4,3],[6,2]),{k:'target',i:4,j:6},{k:'target',i:6,j:0}],inv:{mirror:3},par:2,sol:[['mirror',6,1,135],['mirror',4,5,135]]},
    {t:'The laser points up. Climb over the rocks to the crystal!',p:[{k:'laser',i:1,j:6,a:270},...W([1,1],[3,0],[3,1],[3,2],[3,3],[6,3],[6,4],[6,5],[6,6]),{k:'target',i:8,j:6}],inv:{mirror:5},par:4,sol:[['mirror',1,5,135],['mirror',4,5,135],['mirror',4,2,135],['mirror',8,2,45]]},
    {t:'The crystal hides in a cave. Find the way in!',p:[{k:'laser',i:0,j:0,a:0},...W([6,2],[7,2],[8,2],[6,3],[6,4],[7,4],[8,4]),{k:'target',i:7,j:3}],inv:{mirror:4},par:2,sol:[['mirror',9,0,45],['mirror',9,3,135]]},
    {t:'Shine through both glass windows to the crystal.',p:[{k:'laser',i:0,j:5,a:0},{k:'glass',i:1,j:5,a:0},{k:'glass',i:8,j:1,a:0},...W([9,0],[9,2],[4,4],[4,5],[4,6]),{k:'target',i:9,j:1}],inv:{mirror:3},par:2,sol:[['mirror',2,5,135],['mirror',2,1,135]]},
    {t:'A big cave maze! Use as few mirrors as you can.',p:[{k:'laser',i:0,j:3,a:0},...W([2,2],[2,3],[2,4],[5,0],[5,1],[5,2],[5,3],[5,4],[8,2],[8,3],[8,4],[8,5],[8,6]),{k:'target',i:9,j:3}],inv:{mirror:6},par:5,sol:[['mirror',1,3,45],['mirror',1,5,45],['mirror',6,5,135],['mirror',6,1,135],['mirror',9,1,45]]},
    /* World 3: Splitter Sea */
    {t:'One splitter makes two beams. Light the crystal up top and the crystal down below!',p:[{k:'laser',i:0,j:3,a:0},{k:'target',i:5,j:0},{k:'target',i:8,j:6}],inv:{split:1,mirror:1},par:2,sol:[['split',5,3,135],['mirror',8,3,45]]},
    {t:'Three crystals in a line. Split the light to reach them all!',p:[{k:'laser',i:0,j:0,a:0},{k:'target',i:2,j:6},{k:'target',i:5,j:6},{k:'target',i:8,j:6}],inv:{split:2,mirror:2},par:3,sol:[['split',2,0,45],['split',5,0,45],['mirror',8,0,45]]},
    {t:'Split the beam around the island!',p:[{k:'laser',i:0,j:3,a:0},...W([4,2],[4,3],[4,4],[5,2],[5,3],[5,4]),{k:'target',i:9,j:3},{k:'target',i:4,j:6}],inv:{split:1,mirror:4},par:4,sol:[['mirror',1,3,45],['split',1,5,45],['mirror',1,6,45],['mirror',9,5,135]]},
    {t:'The laser points up. Split it left and right to light three crystals!',p:[{k:'laser',i:4,j:6,a:270},{k:'target',i:0,j:4},{k:'target',i:9,j:1},{k:'target',i:0,j:1}],inv:{split:3,mirror:2},par:4,sol:[['split',4,5,135],['split',4,4,45],['split',4,1,45],['mirror',9,5,135]]},
    {t:'Send the light into the corners of the sea.',p:[{k:'laser',i:0,j:3,a:0},...W([3,3],[6,3]),{k:'target',i:0,j:0},{k:'target',i:9,j:6}],inv:{split:2,mirror:3},par:4,sol:[['split',1,3,45],['split',2,3,135],['mirror',2,0,45],['mirror',1,6,45]]},
    {t:'The big splash! Light all the crystals with as few pieces as you can.',p:[{k:'laser',i:0,j:1,a:0},...W([3,3],[4,3],[5,3],[6,3]),{k:'target',i:9,j:0},{k:'target',i:2,j:6},{k:'target',i:7,j:6},{k:'target',i:9,j:4}],inv:{split:3,mirror:3},par:4,sol:[['split',2,1,45],['split',7,1,45],['mirror',9,1,135],['split',7,4,45]]},
    /* World 4: Rainbow Ridge (white light and prisms) */
    {t:'Put the prism in the white light. Turn it until red light reaches the red crystal!',p:[{k:'laser',i:0,j:3,a:0,white:true},{k:'target',i:6,j:6,col:0}],inv:{prism:1},par:1,sol:[['prism',2,3,15]]},
    {t:'Violet bends the most. Turn the prism to light the violet crystal!',p:[{k:'laser',i:0,j:3,a:0,white:true},{k:'target',i:6,j:0,col:6}],inv:{prism:1},par:1,sol:[['prism',3,3,30]]},
    {t:'Mirrors bounce every color. Bounce the white light, then make a rainbow!',p:[{k:'laser',i:0,j:0,a:0,white:true},...W([3,0],[3,1],[3,2]),{k:'target',i:6,j:6,col:0},{k:'target',i:2,j:6,col:6}],inv:{mirror:2,prism:1},par:3,sol:[['mirror',1,0,45],['mirror',1,3,45],['prism',3,3,0]]},
    {t:'Light the red crystal and the green crystal.',p:[{k:'laser',i:0,j:3,a:0,white:true},...W([5,3]),{k:'target',i:6,j:6,col:0},{k:'target',i:6,j:0,col:3}],inv:{split:1,prism:2,mirror:2},par:3,sol:[['split',1,3,45],['prism',2,3,45],['mirror',1,6,45]]},
    {t:'A rainbow behind the wall! Bounce the light up first.',p:[{k:'laser',i:0,j:6,a:0,white:true},...W([2,6],[5,4],[5,5],[5,6]),{k:'target',i:7,j:0,col:0},{k:'target',i:5,j:1,col:6}],inv:{mirror:2,prism:1},par:3,sol:[['mirror',1,6,135],['prism',1,5,60],['mirror',2,4,135]]},
    {t:'The grand finale! Light every crystal in Rainbow Ridge.',p:[{k:'laser',i:0,j:3,a:0,white:true},{k:'target',i:9,j:3},{k:'target',i:4,j:0},{k:'target',i:8,j:6,col:6}],inv:{split:1,mirror:2,prism:1},par:4,sol:[['split',1,3,45],['mirror',8,3,45],['mirror',1,6,45],['prism',7,6,60]]}];
  const WORLDS=[{name:'Mirror Meadow',bg:'meadow',icon:'flow-on',col:'#c8ff6a',slab:'#8fe0b4'},{name:'Crystal Caves',bg:'caves',icon:'clus-on',col:'#ff9af0',slab:'#cf9cf4'},
    {name:'Splitter Sea',bg:'sea',icon:'jelly',col:'#6ff0ff',slab:'#84c4ff'},{name:'Rainbow Ridge',bg:'ridge',icon:'prism',col:'#ffd070',slab:'#f494b4'}];
  const worldOf=i=>Math.min(WORLDS.length-1,Math.floor(i/6));
  /* Past the hand-made puzzles, puzzles are made from the puzzle number: a laser on the left, a bent path to a
     crystal with one mirror per bend, walls on the straight shots so mirrors are needed. More bends as puzzles go on. */
  function makePuzzle(n){let t=(n+7)*2246822519>>>0;const rnd=()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296},ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
    const bends=Math.min(5,1+((n-LEVELS.length)>>1)),D=[[1,0],[0,1],[-1,0],[0,-1]],inB=(i,j)=>i>=0&&j>=0&&i<COLS&&j<ROWS;
    for(let tries=0;tries<300;tries++){let i=0,j=ri(0,ROWS-1),d=0;const used=new Set([i+','+j]),mir=[],walls=new Set();let ok=true;
      for(let b=0;b<=bends&&ok;b++){const len=ri(2,5);let k=0;
        for(;k<len;k++){const ni=i+D[d][0],nj=j+D[d][1];if(!inB(ni,nj)||used.has(ni+','+nj))break;i=ni;j=nj;used.add(i+','+j)}
        if(k<2){ok=false;break}
        /* the mirror for this bend: "\" (45°) when the turn keeps dx+dy the same sign (right↔down, left↔up), "/" (135°) otherwise */
        if(b<bends){const wi=i+D[d][0],wj=j+D[d][1];if(inB(wi,wj))walls.add(wi+','+wj);const nd=(d+(rnd()<.5?1:3))%4;
          mir.push(['mirror',i,j,(D[d][0]+D[d][1])===(D[nd][0]+D[nd][1])?45:135]);d=nd}}
      if(!ok)continue;const end=i+','+j;if([...walls].some(w=>used.has(w)))continue;
      for(let w=0;w<bends;w++){const wi=ri(1,COLS-1),wj=ri(0,ROWS-1),key=wi+','+wj;if(!used.has(key))walls.add(key)}
      const start=[...used][0].split(',').map(Number),p=[{k:'laser',i:0,j:start[1],a:0}];
      walls.forEach(w=>{const [a,b]=w.split(',').map(Number);p.push({k:'wall',i:a,j:b})});const [ti,tj]=end.split(',').map(Number);p.push({k:'target',i:ti,j:tj});
      return{t:bends>1?`A new puzzle! The light needs ${bends} bounces to reach the crystal.`:'A new puzzle! One bounce reaches the crystal.',n:bends,p,inv:{mirror:bends+(n%3===0?1:0)},par:bends,sol:mir,made:true}}
    return LEVELS[n%LEVELS.length]}
  const pic=(n,px)=>art.html('laser',n,px);
  let mode='free',view='board',li=0,L=LEVELS[0],pieces=[],inv={},pick_='mirror',rays=[],lit=new Set(),frame=0,sel=null,sels=new Map(),events=[],white=true,done=false;
  let traceAt=0,ghost=null,banner=null,party_=null,nodes=[],bonusBox=null;const sparks=[];
  const laserWon=learn.firsts('laser.win');   /* a star the first time each puzzle is solved, kept between visits */
  const laserGold=learn.firsts('laser.gold'),laserSilver=learn.firsts('laser.silver');
  const medalOf=i=>laserGold.has(i)?'gold':laserSilver.has(i)?'silver':laserWon.has(i)?'bronze':null;
  /* how far the map is open: the next puzzle not yet solved, and every puzzle already solved */
  let reach=learn.spot('laser');
  const ui=labShell(stage,{label:'Optics bench',top:`${chips('lm',[['free',pic('i-free',26)+'Free play'],['puz',pic('i-puz',26)+'Puzzles']],'free')}<span class="sep"></span><span id="inv" class="pbar"></span><span class="lvl" id="lv"></span><span class="lvl" id="lgoal" title="Fewest pieces for a gold medal"></span><button class="pbtn small" id="lnext">${pic('i-next',24)}Next</button><button class="pbtn small" id="lhelp" aria-label="Show me where a piece goes">${pic('i-help',26)}Help</button><button class="pbtn small" id="lmap">${pic('i-map',28)}Map</button>`,
    panel:`<div id="ev"></div>
      <div class="fx"><span class="tag">Medals</span><div class="row">Use as few pieces as you can for a gold medal.</div><div class="row">${pic('m-gold',26)} fewest &nbsp; ${pic('m-silver',26)} one more &nbsp; ${pic('m-bronze',26)} more.</div><div class="row note">Play a puzzle again from the map to win a better medal.</div></div>
      <div class="fx"><span class="tag">Mirrors</span><div class="row">angle in = angle out</div><div class="row">${V('θ','#E8384F')}<sub>in</sub> = ${V('θ','#2F6FE0')}<sub>out</sub></div><div class="row note">Tap an empty square to place a piece. Tap a piece to turn it. Drag it off the board to take it back.</div></div>
      <div class="fx"><span class="tag">Glass bends light (Snell)</span><div class="row">${V('n','#9A5BFF')}<sub>1</sub> sin ${V('θ','#E8384F')}<sub>1</sub> = ${V('n','#9A5BFF')}<sub>2</sub> sin ${V('θ','#2F6FE0')}<sub>2</sub></div><div class="row note">air: n = 1.00 &nbsp; glass: n = 1.50</div></div>
      <div class="fx"><span class="tag">Rainbows</span><div class="row">Violet bends the most, red the least.</div><div class="row note">Each color has its own n, so a prism fans them out.</div></div>
`});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv),cs=60,ox=0,oy=0;
  const $q=s=>stage.querySelector(s);
  /* board units to screen. In free play on a tall screen the whole board lies on its side (a quarter turn), so every
     square is much bigger; puzzles never turn, because their words say up and down */
  let turned=false;const X=(x,y)=>turned?ox+(ROWS-y)*cs:ox+x*cs,Y=(x,y)=>turned?oy+x*cs:oy+y*cs;
  function layout(){turned=mode==='free'&&dims.h>dims.w*1.12;
    if(turned){cs=Math.min(dims.w/(ROWS+.3),(dims.h-Math.min(150,dims.h*.2))/COLS);ox=(dims.w-ROWS*cs)/2;oy=(dims.h-COLS*cs)*.52}
    else{cs=Math.min(dims.w/(COLS+.4),dims.h/(ROWS+.4));ox=(dims.w-COLS*cs)/2;oy=(dims.h-ROWS*cs)/2}
    place();bake()}
  const TOOL={mirror:['i-mirror','Mirror'],split:['i-split','Splitter'],glass:['glass','Glass'],prism:['prism','Prism'],wall:['rock0','Rock'],target:['i-crystal','Crystal'],shroom:['i-shroom','Mushroom'],egg:['i-egg','Egg'],disco:['disco','Disco'],laser:['lamp','Laser']};
  /* the medal goal in pictures: 🥇 and one picture per piece the fewest-pieces answer uses (and the best medal won so far) */
  function goalUI(){const el=$q('#lgoal');if(mode!=='puz'){el.hidden=true;return}el.hidden=false;const m=medalOf(li);
    const pics=(L.sol||[]).map(s=>pic(TOOL[s[0]][0],24)).join('')||pic('prism',24)+pic('i-turn',18);el.innerHTML=`${pic('m-gold',20)}${pics}${m?' '+pic('m-'+m,20):''}`}
  function load(i){li=i;L=i<LEVELS.length?LEVELS[i]:makePuzzle(i);pieces=L.p.map(p=>({...p,fixed:p.fixed??true}));inv={...L.inv};done=false;sel=null;sels.clear();ghost=null;party_=null;view='board';
    reach=Math.max(reach,i);pick_=Object.keys(inv)[0]||'none';$q('#lv').textContent=`Puzzle ${i+1}`;invUI();goalUI();banner=null;hatch=[];setWorld(WORLDS[i<LEVELS.length?worldOf(i):i%4]);trace();
    ui.hint(L.t,6000);if(L.made&&L.n>1)learn.sayN('A new puzzle! The light needs {n} bounces to reach the crystal.',L.n);
    if(i<LEVELS.length&&i%6===0)banner={w:worldOf(i),t0:frame}}
  /* ---------- free play: the cave is full of toys from the start. One of three set-ups, turned or not, every visit.
     The middle row stays clear except for the prism, so the white beam always makes its rainbow first ---------- */
  let begun=false,visit=0;
  const SETS=[
    [['prism',4,3,0],['shroom',7,6],['shroom',6,6],['target',3,5],['target',9,4],['mirror',1,1,45],['glass',7,1,15],['shroom',4,0],['egg',8,2],['wall',0,5],['disco',9,0],['split',2,0,45],['target',5,1],['wall',9,6]],
    [['prism',4,3,60],['shroom',7,0],['shroom',6,0],['egg',3,1],['target',9,2],['mirror',8,5,135],['glass',1,5,30],['target',5,6],['disco',0,6],['wall',0,0],['shroom',4,5],['split',6,5,45],['wall',9,6]],
    [['prism',4,3,0],['mirror',6,5,0],['shroom',9,2],['target',3,5],['egg',1,5],['target',7,1],['shroom',2,1],['wall',9,5],['glass',5,0,15],['disco',3,0],['target',0,1],['shroom',7,6],['split',4,6,135]]];
  let setN=Math.floor(Math.random()*SETS.length);
  function free(){view='board';ghost=null;party_=null;banner=null;mode='free';done=false;sel=null;sels.clear();hatch=[];
    pieces=[{k:'laser',i:0,j:3,a:0,white,fixed:false},...SETS[(setN+visit)%SETS.length].map(([k,i,j,a=0])=>({k,i,j,a,hue:hueAt(i,j)}))];
    inv={mirror:99,split:99,prism:99,target:99,shroom:99,glass:99,wall:99,egg:99,disco:99,laser:99};pick_='mirror';
    setWorld(Math.random()<(visit?1:.5)?pick(WORLDS):{name:'',bg:'home',slab:'#ab9cf2',col:'#9a8bff'});visit++;invUI();goalUI();trace()}
  function invUI(){$q('#inv').innerHTML=Object.entries(inv).map(([k,n])=>`<button class="opt ${k===pick_?'on':''}" data-inv="${k}">${pic(TOOL[k][0],k==='laser'?36:28)}<span class="laser-tn">${TOOL[k][1]}</span>${mode==='puz'?` ×${n}`:''}</button>`).join('')+
    (mode==='free'?`<button class="opt" id="wl">${white?pic('i-white',28)+'White light':pic('i-red',28)+'Red light'}</button><button class="opt ${pick_==='del'?'on':''}" id="del">${pic('i-del',28)}Remove</button>`:'');
    $q('#lv').hidden=mode!=='puz';$q('#lnext').hidden=mode!=='puz';$q('#lhelp').hidden=mode!=='puz'}
  $q('#inv').addEventListener('click',e=>{const b=e.target.closest('[data-inv]');if(b){pick_=b.dataset.inv;invUI();tone(560,.07,'triangle');return}
    if(e.target.closest('#wl')){white=!white;pieces.forEach(p=>{if(p.k==='laser')p.white=white});invUI();trace();humKick()}if(e.target.closest('#del')){pick_='del';invUI()}});
  bindChips(ui.top,'lm',m=>{mode=m;m==='puz'?load(begun?li:learn.spot('laser')):free();begun=true});
  /* skipping a puzzle after trying it counts as a miss, so the record shows where it got hard */
  $q('#lnext').addEventListener('click',()=>{if(mode==='puz'&&!done&&pieces.some(p=>!p.fixed))learn.tried('laser','think.plan',false,'skipped '+(li+1));load(li+1)});
  $q('#lmap').addEventListener('click',()=>{if(view==='map'){view='board';place();whoosh(false);return}
    if(mode!=='puz'){mode='puz';ui.top.querySelectorAll('[data-lm]').forEach(x=>x.classList.toggle('on',x.dataset.lm==='puz'));load(begun?li:learn.spot('laser'));begun=true}
    view='map';ghost=null;place();whoosh(true);ui.hint('Pick a puzzle!',2500)});
  /* help: a glowing ghost shows where the next piece of a fewest-pieces answer goes, and which way it faces */
  /* a mirror looks the same turned half way round, a prism a third of the way, a glass block a quarter */
  const sameAngle=(k,a,b)=>{const per=k==='mirror'||k==='split'?180:k==='prism'?120:k==='glass'?90:360,d=((a-b)%per+per)%per;return d<1e-6||per-d<1e-6};
  function nextSol(){return(L.sol||[]).find(([k,i,j,a])=>!pieces.some(p=>p.k===k&&p.i===i&&p.j===j&&sameAngle(k,p.a,a)))}
  $q('#lhelp').addEventListener('click',()=>{if(mode!=='puz'||done)return;view='board';
    if(!(L.sol||[]).length){ui.hint('Tap the prism to turn it!',3500,true);sparkle();return}
    const s=nextSol();if(!s){ui.hint('Every piece is in place. Look at the crystals!',3500,true);return}
    ghost={k:s[0],i:s[1],j:s[2],a:s[3],t0:frame};if(inv[s[0]]!=null){pick_=s[0];invUI()}sparkle();ui.hint('Put a piece on the glowing square and turn it to match!',4000,true)});
  /* ---------- geometry ---------- */
  function segs(p){const cx=p.i+.5,cy=p.j+.5,out=[];
    if(p.k==='mirror'||p.k==='split'){const a=p.a*Math.PI/180,ux=Math.cos(a)*.46,uy=Math.sin(a)*.46;out.push({x1:cx-ux,y1:cy-uy,x2:cx+ux,y2:cy+uy,p,t:p.k})}
    /* a glass block turns like the other pieces (it used to ignore its angle, so tapping it did nothing) */
    else if(p.k==='glass'||p.k==='wall'){const h=p.k==='glass'?.42:.5,a=p.k==='glass'?(p.a||0)*Math.PI/180:0,C=Math.cos(a),S=Math.sin(a),c=[[-h,-h],[h,-h],[h,h],[-h,h]].map(([x,y])=>[cx+x*C-y*S,cy+x*S+y*C]);for(let q=0;q<4;q++)out.push({x1:c[q][0],y1:c[q][1],x2:c[(q+1)%4][0],y2:c[(q+1)%4][1],p,t:p.k})}
    else if(p.k==='prism'){const r=.46,c=[0,1,2].map(q=>{const a=(p.a-90+q*120)*Math.PI/180;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]});for(let q=0;q<3;q++)out.push({x1:c[q][0],y1:c[q][1],x2:c[(q+1)%3][0],y2:c[(q+1)%3][1],p,t:'prism'})}
    return out}
  function hitSeg(x,y,dx,dy,s){const ex=s.x2-s.x1,ey=s.y2-s.y1,den=dx*ey-dy*ex;if(Math.abs(den)<1e-12)return null;const t=((s.x1-x)*ey-(s.y1-y)*ex)/den,u=((s.x1-x)*dy-(s.y1-y)*dx)/den;
    if(t>EPS&&u>=-1e-9&&u<=1+1e-9)return t;return null}
  /* the ray tracer. Each beam piece also keeps how far the light has travelled (d0 to d1), so the drawing can grow the
     beam out of the laser */
  function trace(){rays=[];lit=new Set();events=[];traceAt=frame;outs=[];hits=new Map();const all=pieces.flatMap(segs),targets=pieces.filter(p=>SOAK[p.k]),land=(p,ci)=>{if(!hits.has(p))hits.set(p,new Set());hits.get(p).add(ci)};
    for(const L of pieces.filter(p=>p.k==='laser')){const a=L.a*Math.PI/180,cols=L.white?SPEC.map((s,i)=>i):[0];
      for(const ci of cols){const q=[{x:L.i+.5+Math.cos(a)*.4,y:L.j+.5+Math.sin(a)*.4,dx:Math.cos(a),dy:Math.sin(a),inside:null,depth:0,pw:1,d:0}];
        while(q.length){const r=q.pop();if(r.depth>60||r.pw<.1)continue;let best=null,bt=1e9;
          for(const s of all){const t=hitSeg(r.x,r.y,r.dx,r.dy,s);if(t!==null&&t<bt){bt=t;best=s}}
          // crystals
          let tg=null;for(const T of targets){const cx=T.i+.5,cy=T.j+.5,fx=r.x-cx,fy=r.y-cy,b=fx*r.dx+fy*r.dy,c=fx*fx+fy*fy-.09,d=b*b-c;if(d>=0){const t=-b-Math.sqrt(d);if(t>EPS&&t<bt){bt=t;tg=T}}}
          // board edge
          const tb=Math.min(r.dx>0?(COLS-r.x)/r.dx:r.dx<0?-r.x/r.dx:1e9,r.dy>0?(ROWS-r.y)/r.dy:r.dy<0?-r.y/r.dy:1e9);if(tb<bt){bt=tb;best=null;tg=null}
          const nx=r.x+r.dx*bt,ny=r.y+r.dy*bt,d1=r.d+bt;rays.push({x1:r.x,y1:r.y,x2:nx,y2:ny,ci:L.white?ci:-1,pw:r.pw,d0:r.d,d1});
          if(tg){land(tg,L.white?ci:-1);if(tg.k!=='target')continue;if(tg.col==null||(L.white&&tg.col===ci))lit.add(tg);continue}
          if(!best){outs.push({x:nx,y:ny,dx:r.dx,dy:r.dy,ci:L.white?ci:-1,pw:r.pw,d0:d1});continue}land(best.p,L.white?ci:-1);if(best.t==='wall')continue;
          let ex=best.x2-best.x1,ey=best.y2-best.y1,el=Math.hypot(ex,ey),Nx=-ey/el,Ny=ex/el;
          if(best.t==='mirror'||best.t==='split'){if(Nx*r.dx+Ny*r.dy>0){Nx=-Nx;Ny=-Ny}const dd=r.dx*Nx+r.dy*Ny,rx=r.dx-2*dd*Nx,ry=r.dy-2*dd*Ny;
            const inc=Math.acos(Math.min(1,Math.abs(dd)))*180/Math.PI;events.push({p:best.p,type:'reflect',in:inc,out:inc,x:nx,y:ny,Nx,Ny,dx:r.dx,dy:r.dy});
            q.push({x:nx,y:ny,dx:rx,dy:ry,inside:r.inside,depth:r.depth+1,pw:best.t==='split'?r.pw*.5:r.pw,d:d1});if(best.t==='split')q.push({x:nx+r.dx*1e-4,y:ny+r.dy*1e-4,dx:r.dx,dy:r.dy,inside:r.inside,depth:r.depth+1,pw:r.pw*.5,d:d1});continue}
          // refraction: outward normal of the piece
          const pc=best.p,cx=pc.i+.5,cy=pc.j+.5;if((nx-cx)*Nx+(ny-cy)*Ny<0){Nx=-Nx;Ny=-Ny}
          const entering=r.dx*Nx+r.dy*Ny<0,ng=best.t==='prism'||L.white?SPEC[L.white?ci:0][1]:1.5,n1=entering?1:ng,n2=entering?ng:1;
          const nnx=entering?Nx:-Nx,nny=entering?Ny:-Ny,cosi=-(r.dx*nnx+r.dy*nny),eta=n1/n2,k=1-eta*eta*(1-cosi*cosi),th1=Math.acos(Math.min(1,cosi))*180/Math.PI;
          if(k<0){const rx=r.dx+2*cosi*nnx,ry=r.dy+2*cosi*nny;events.push({p:pc,type:'tir',in:th1,crit:Math.asin(1/ng)*180/Math.PI});q.push({x:nx,y:ny,dx:rx,dy:ry,inside:r.inside,depth:r.depth+1,pw:r.pw,d:d1});continue}
          const tx=eta*r.dx+(eta*cosi-Math.sqrt(k))*nnx,ty=eta*r.dy+(eta*cosi-Math.sqrt(k))*nny,tl=Math.hypot(tx,ty),th2=Math.acos(Math.min(1,Math.sqrt(k)))*180/Math.PI;
          if(!L.white||ci===0)events.push({p:pc,type:'refract',n1,n2,in:th1,out:th2});
          q.push({x:nx,y:ny,dx:tx/tl,dy:ty/tl,inside:entering?pc:null,depth:r.depth+1,pw:r.pw*.96,d:d1})}}}
    showEv();shineOut();
    /* a crystal that just lit chimes, sparkles and wakes up smiling (once until it goes dark again) */
    for(const t of pieces.filter(p=>p.k==='target')){if(lit.has(t)&&!t.wasLit){t.wasLit=true;t.pop=frame;const r=cv.getBoundingClientRect();chime(pieces.filter(p=>p.k==='target'&&p.wasLit).length+2);plink(1.5);burst(r.left+X(t.i+.5,t.j+.5),r.top+Y(t.i+.5,t.j+.5),14,['#9AF7FF','#fff',glowOf(t)||'#FF7FC8'],5,'star')}else if(!lit.has(t))t.wasLit=false}
    if(ghost&&!nextSol())ghost=null;else if(ghost){const s=nextSol();if(s&&(s[1]!==ghost.i||s[2]!==ghost.j||s[0]!==ghost.k))ghost=null}
    if(mode==='puz'&&!done){const ts=pieces.filter(p=>p.k==='target');if(ts.length&&ts.every(t=>lit.has(t)))solved()}}
  /* all crystals lit: a medal for how few pieces were used, a party, then the next puzzle */
  function solved(){done=true;ghost=null;learn.tried('laser','think.plan',true,'level '+(li+1));const my=li;
    const used=pieces.filter(p=>!p.fixed&&p.k!=='laser'&&p.k!=='target'&&p.k!=='wall').filter(p=>L.inv[p.k]!=null).length,par=L.par??used;
    const medal=used<=par?'gold':used===par+1?'silver':'bronze';
    g.later(()=>{if(li!==my||mode!=='puz')return;learn.spot('laser',li+1);reach=Math.max(reach,li+1);const first=!laserWon.has(li);laserWon.add(li);
      if(medal==='gold')laserGold.add(li);if(medal!=='bronze')laserSilver.add(li);
      party_={t0:frame,medal};goalUI();
      win(stage,null,null,'All crystals lit!',true,{star:first});
      g.later(()=>{if(li!==my||mode!=='puz')return;tone(medal==='gold'?1568:medal==='silver'?1318:1047,.5,'sine',.12);tone(medal==='gold'?2093:1760,.4,'triangle',.05,.08);
        if(medal==='gold')learn.say('Gold medal! You used the fewest pieces!');else if(medal==='silver')learn.say('Silver medal! Can you do it with fewer pieces?');else learn.say('Bronze medal! Try it again with fewer pieces for gold!')},1100);
      g.later(()=>{if(li===my&&done&&mode==='puz'&&view==='board')load(li+1)},2700)},300)}
  function showEv(){const el=panel.querySelector('#ev'),p=sel;const ev=events.filter(e=>!p||e.p===p).slice(-1)[0];
    if(!ev){el.innerHTML=`<div class="fx hot"><span class="tag">Measure</span><div class="row">Tap a mirror or glass the laser touches to see its angles.</div></div>`;return}
    el.innerHTML=ev.type==='reflect'?`<div class="fx big hot"><span class="tag">This mirror</span><div class="row">${V('θ','#E8384F')}<sub>in</sub> = <span class="num" style="color:#E8384F">${fmt(ev.in,1)}°</span></div><div class="row">${V('θ','#2F6FE0')}<sub>out</sub> = <span class="num" style="color:#2F6FE0">${fmt(ev.out,1)}°</span></div><div class="row note">measured from the line straight out of the mirror</div></div>`
      :ev.type==='tir'?`<div class="fx big hot"><span class="tag">Trapped light!</span><div class="row">${V('θ','#E8384F')} = <span class="num">${fmt(ev.in,1)}°</span> is too steep</div><div class="row note">Past ${fmt(ev.crit,1)}° light cannot leave this glass, so it bounces back inside. Fiber optic cables work this way.</div></div>`
      :`<div class="fx big hot"><span class="tag">Light bending</span><div class="row"><span class="num" style="color:#9A5BFF">${fmt(ev.n1,2)}</span> × sin <span class="num" style="color:#E8384F">${fmt(ev.in,1)}°</span> = <span class="num" style="color:#9A5BFF">${fmt(ev.n2,2)}</span> × sin <span class="num" style="color:#2F6FE0">${fmt(ev.out,1)}°</span></div>
        <div class="row"><span class="num">${fmt(ev.n1*Math.sin(ev.in*Math.PI/180),3)} = ${fmt(ev.n2*Math.sin(ev.out*Math.PI/180),3)}</span></div><div class="row note">${ev.n2>ev.n1?'Going into glass, light slows and bends toward the normal.':'Leaving glass, light speeds up and bends away.'}</div></div>`}
  /* ---------- the beam's hum: a soft warm tone while the light moves, a little higher for every bounce ---------- */
  const hum={gn:null,last:-999,quiet:true};
  function humKick(){hum.last=frame;if(!soundOn)return;const a=audio();if(!a)return;
    if(!hum.gn){const gn=a.createGain(),lp=a.createBiquadFilter(),o=a.createOscillator(),o2=a.createOscillator();gn.gain.value=0;lp.type='lowpass';lp.frequency.value=800;lp.Q.value=2;
      o.type='sawtooth';o.frequency.value=110;o2.type='sine';o2.frequency.value=220;o.connect(lp);o2.connect(lp);lp.connect(gn);gn.connect(out()||a.destination);o.start();o2.start();Object.assign(hum,{gn,lp,o,o2})}
    const b=Math.min(8,events.filter(e=>e.type==='reflect').length),f=110*Math.pow(2,[0,2,4,7,9,12,14,16,19][b]/12),t=a.currentTime;
    hum.o.frequency.setTargetAtTime(f,t,.05);hum.o2.frequency.setTargetAtTime(f*2.01,t,.05);hum.lp.frequency.setTargetAtTime(650+b*160+lit.size*200,t,.08);
    hum.gn.gain.setTargetAtTime(.05,t,.03);hum.quiet=false}
  function humStop(){if(!hum.gn)return;const {gn,lp,o,o2}=hum;hum.gn=null;hum.quiet=true;try{gn.gain.setTargetAtTime(0,actx.currentTime,.03)}catch(e){}
    /* a plain timer, so the tone really stops after leaving the game too */
    setTimeout(()=>{try{o.stop();o2.stop();o.disconnect();o2.disconnect();lp.disconnect();gn.disconnect()}catch(e){}},250)}
  const onSound=on=>{if(!on)humStop()};soundHooks.add(onSound);g.onEnd(()=>{soundHooks.delete(onSound);humStop()});
  /* ---------- input ---------- */
  const STEP=k=>k==='prism'?15:k==='laser'?45:k==='glass'?15:22.5;
  const canTurn=p=>p&&(p.k==='laser'||p.k==='prism'||p.k==='mirror'||p.k==='split'||p.k==='glass')&&(!p.fixed||mode==='free');
  function turn(p,dir){learn.played('laser','think.cause');if(!canTurn(p))return;p.a=((p.a+dir*STEP(p.k))%360+360)%360;p.spin=frame;tone(700+dir*80,.05,'triangle');trace();humKick()}
  const cellAt=(x,y)=>{const i=Math.floor(turned?(y-oy)/cs:(x-ox)/cs),j=Math.floor(turned?ROWS-(x-ox)/cs:(y-oy)/cs);return(i<0||j<0||i>=COLS||j>=ROWS)?null:[i,j]};
  /* two children, one board: each half of the screen keeps its own selected piece, so a second child's finger never
     twists or measures the first child's mirror; `sel` is the piece touched last (keys, wheel and the measure panel) */
  const sideOf=f=>players.active.length<2?0:f.x<(cv.clientWidth||innerWidth)/2?0:1;   /* halves only when two or more children play */
  const select=(f,p)=>{sels.set(sideOf(f),p);sel=p};
  const unSel=p=>{for(const[k,q]of sels)if(q===p)sels.delete(k)};
  function takeBack(p){if(mode==='puz'&&inv[p.k]!=null&&!p.fixed){pieces=pieces.filter(q=>q!==p);inv[p.k]++;invUI();if(sel===p)sel=null;unSel(p);trace();tone(300,.08,'triangle');tone(600,.12,'sine',.08,.04,300);return true}
    if(mode==='free'&&(p.k!=='laser'||pieces.filter(q=>q.k==='laser').length>1)){poof(p);pieces=pieces.filter(q=>q!==p);if(sel===p)sel=null;unSel(p);trace();return true}return false}
  /* on the map: tap a puzzle to play it; puzzles past the next unsolved one stay locked */
  function mapTap(x,y){if(bonusBox&&x>bonusBox.x&&x<bonusBox.x+bonusBox.w&&y>bonusBox.y&&y<bonusBox.y+bonusBox.h){if(reach>=LEVELS.length){pop();load(Math.max(LEVELS.length,reach))}else{buzz();ui.hint('Solve all the puzzles to open the bonus puzzles!',3000,true)}return}
    const n=nodes.find(n=>Math.hypot(x-n.x,y-n.y)<n.r*1.25);if(!n)return;
    if(n.i>reach){buzz();ui.hint('Solve the puzzle before it to open this one!',3000,true);return}
    pop();load(n.i)}
  const fm=fingers(cv,{down(f){tx=f.x;ty=f.y;tt=frame;if(view==='map'){mapTap(f.x,f.y);f.data.map=true;return}const c=cellAt(f.x,f.y);
      /* a second finger twists the piece selected on its own half, and only when close to it, so a second child tapping
         elsewhere (or on the other half) never turns the first child's mirror */
      const mine=sels.get(sideOf(f));
      if(fm.size>1&&mine&&pieces.includes(mine)&&canTurn(mine)&&Math.hypot(f.x-(X(mine.i+.5,mine.j+.5)),f.y-(Y(mine.i+.5,mine.j+.5)))<cs*2.2){f.data.twist={p:mine,a:Math.atan2(f.y-(Y(mine.i+.5,mine.j+.5)),f.x-(X(mine.i+.5,mine.j+.5))),acc:0};return}
      if(!c){const q=propAt(f.x,f.y);if(q){pokeProp(q);f.data.map=true}else drip(f.x,f.y);return}const[i,j]=c,p=pieces.find(q=>q.i===i&&q.j===j);
      if(p){if(pick_==='del'&&mode==='free'){takeBack(p);return}select(f,p);f.data.p=p;f.data.moved=false;trace();return}
      if(pick_==='del'||pick_==='none')return;if(mode==='puz'&&!(inv[pick_]>0)){ui.hint('No more of those. Drag one of yours off the board to get it back.');buzz();return}
      const np={k:pick_,i,j,a:pick_==='mirror'||pick_==='split'?45:0,fixed:false,born:frame,hue:hueAt(i,j)};if(pick_==='laser')np.white=white;pieces.push(np);if(mode==='puz'){inv[pick_]--;invUI()}select(f,np);f.data.p=np;f.data.moved=true;tone(500,.08,'triangle');tone(1250,.12,'sine',.06,.03);trace();humKick()},
    move(f){tx=f.x;ty=f.y;tt=frame;if(f.data.map)return;if(f.data.twist){const t=f.data.twist,tp=t.p,a=Math.atan2(f.y-(Y(tp.i+.5,tp.j+.5)),f.x-(X(tp.i+.5,tp.j+.5)));let d=a-t.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;t.a=a;t.acc+=d*180/Math.PI;
        const st=STEP(tp.k);while(t.acc>st*.6){t.acc-=st;turn(tp,1)}while(t.acc<-st*.6){t.acc+=st;turn(tp,-1)}return}
      const p=f.data.p;if(!p||(p.fixed&&mode==='puz'))return;if(Math.hypot(f.x-f.sx,f.y-f.sy)>cs*.35)f.data.moved=true;if(!f.data.moved)return;
      const c=cellAt(f.x,f.y);if(!c){if(takeBack(p))f.data.p=null;return}const[i,j]=c;if((i!==p.i||j!==p.j)&&!pieces.some(q=>q.i===i&&q.j===j)){p.i=i;p.j=j;tone(400,.03,'sine',.04);trace();humKick()}},
    up(f){if(f.data.map)return;const p=f.data.p;if(p&&!f.data.moved){if(canTurn(p))turn(p,1);else pokePiece(p)}},
    wheel(w){if(view==='map')return;const c=cellAt(w.x,w.y);const p=c&&pieces.find(q=>q.i===c[0]&&q.j===c[1])||sel;if(p){sel=p;turn(p,w.dy>0?1:-1)}}});
  kbPointer(g,cv);
  g.key(e=>{const k=e.key.toLowerCase();if(view==='map')return false;if((k==='q'||k==='e')&&sel){turn(sel,k==='e'?1:-1);return true}
    if((k==='delete'||k==='backspace')&&sel){takeBack(sel);return true}
    const ks=Object.keys(inv);if(/^[1-9]$/.test(k)&&ks[+k-1]){pick_=ks[+k-1];invUI();return true}return false});
  /* the helping hand points at the help ghost, or on the map at the next puzzle */
  g.hint=()=>{const r=cv.getBoundingClientRect();if(view==='map'){const n=nodes.find(n=>n.i===Math.min(reach,LEVELS.length-1));return n?{x:r.left+n.x,y:r.top+n.y}:null}
    if(ghost)return{x:r.left+X(ghost.i+.5,ghost.j+.5),y:r.top+Y(ghost.i+.5,ghost.j+.5)};return $q('#inv [data-inv]')||null};
  /* ---------- the glow cave ----------
     Things that light can fall on are painted in greys (…-off asleep, …-on lit) and dyed here with the colour of the light
     that hits them; each dyed copy is made once and kept. Backgrounds load when their world is first visited. */
  var SOAK={target:1,shroom:1,egg:1,disco:1},outs=[],hits=new Map(),hatch=[],props=[],tx=0,ty=0,tt=-9999,dance=0,world=null,begun_=0;
  const RED='#ff4a5a',HUES=['#6ff0ff','#ff8ae0','#c8ff5a','#ffc75a','#a98bff','#ff9a6a'],calm=calmMotion();
  function hueAt(i,j){return HUES[(i*5+j*3)%HUES.length]}
  const spr=(n,x,y,w,o)=>art.draw(ctx,'laser',n,x,y,w,o),ratio=n=>{const z=art.size('laser',n);return z[1]/z[0]};
  const dyed=new Map();
  function dye(n,col){const id=n+col;if(dyed.has(id))return dyed.get(id);const a=art._A.get('laser'),z=art.size('laser',n);if(!a||!a.ok)return null;const c=document.createElement('canvas');c.width=z[0];c.height=z[1];const q=c.getContext('2d'),r=a.map[n],put=()=>q.drawImage(a.img,r[0],r[1],r[2],r[3],0,0,z[0],z[1]);
    put();q.globalCompositeOperation='multiply';q.fillStyle=col;q.fillRect(0,0,z[0],z[1]);if(/on$|baby|jelly|moth/.test(n)){q.globalCompositeOperation='lighter';q.globalAlpha=.24;put();q.globalAlpha=1}
    q.globalCompositeOperation='destination-in';put();if(dyed.size>150)dyed.delete(dyed.keys().next().value);dyed.set(id,c);return c}
  function tint(n,col,x,y,w,o={}){const c=dye(n,col);if(!c)return;const h=w*c.height/c.width;ctx.save();if(o.alpha!=null)ctx.globalAlpha*=clamp(o.alpha,0,1);ctx.translate(x,y);if(o.rot)ctx.rotate(o.rot);ctx.scale((o.flip?-1:1)*(o.sx??1),o.sy??1);ctx.drawImage(c,-w*(o.ax??.5),-h*(o.ay??.5),w,h);ctx.restore()}
  const lum=(x,y,w,col,al)=>{if(al<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';tint('glow',col,x,y,w,{alpha:al});ctx.restore()};
  /* colours of light add up: red and green make yellow, all seven make white */
  const mix=new Map();
  function blend(set){const k=[...set].sort().join();if(mix.has(k))return mix.get(k);let c;if(set.size>=6)c='#ffffff';else{let q=[0,0,0];for(const ci of set){const h=ci<0?RED:SPEC[ci][0];q=q.map((v,i)=>v+parseInt(h.substr(1+i*2,2),16))}const m=Math.max(...q,1);c='#'+q.map(v=>Math.round(clamp(v/m*255,40,255)).toString(16).padStart(2,'0')).join('')}mix.set(k,c);return c}
  function glowOf(p){return hits.has(p)?blend(hits.get(p)):null}
  const bgs={};
  function bgOf(n){if(!bgs[n]){const im=bgs[n]=new Image();im.addEventListener('load',()=>{if(g.alive){if(world&&world.bg===n)bake()}});im.src=`games/laser/art/bg-${n}.webp`}return bgs[n]}
  function setWorld(w){world=w;layout()}
  const cover=(c,im,x,y,w,h)=>{if(!im.naturalWidth)return;const k=Math.max(w/im.naturalWidth,h/im.naturalHeight),sw=w/k,sh=h/k;c.drawImage(im,(im.naturalWidth-sw)/2,(im.naturalHeight-sh)*.6,sw,sh,x,y,w,h)};
  /* the still layer: the cave behind, and the board as worn flagstones of its floor */
  const still=document.createElement('canvas');
  function bake(){const d=dims.d,W=dims.w,H=dims.h;if(!W||!H||!world)return;still.width=Math.max(1,Math.round(W*d));still.height=Math.max(1,Math.round(H*d));const c=still.getContext('2d');if(!c)return;c.setTransform(d,0,0,d,0,0);c.fillStyle='#120a2e';c.fillRect(0,0,W,H);cover(c,bgOf(world.bg),0,0,W,H);
    const bw=(turned?ROWS:COLS)*cs,bh=(turned?COLS:ROWS)*cs;c.fillStyle='#0a0418';for(let k=0;k<5;k++){c.globalAlpha=.06;c.beginPath();c.roundRect(ox-cs*(.34-k*.09),oy-cs*(.34-k*.09),bw+cs*(.68-k*.18),bh+cs*(.68-k*.18),cs*.5);c.fill()}c.globalAlpha=1;
    for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const h=(i*7+j*13+i*j*3)%20,s=dye('slab'+h%5,world.slab);if(!s)continue;c.save();c.globalAlpha=.86;c.translate(X(i+.5,j+.5),Y(i+.5,j+.5));c.scale(h%2?1:-1,h%3?1:-1);const w=cs*1.05;c.drawImage(s,-w/2,-w/2,w,w);c.restore()}
    /* little things grow between the stones */
    for(let j=0;j<=ROWS;j++)for(let i=0;i<=COLS;i++){const h=(i*31+j*17+i*j*7)%23;if(h>5)continue;const n=['sh-on','clus-off','sh-off','flow-off','sh-on','clus-on'][h],q=dye(n,HUES[(i+j*2)%6]);if(!q)continue;const w=cs*(.2+h*.022);for(let k=0;k<(h%2?2:1);k++)c.drawImage(q,X(i,j)-w/2+k*w*.7,Y(i,j)-w*(k?.5:.8),w*(k?.7:1),w*(k?.7:1)*q.height/q.width)}
    /* moss and tiny lights in the cracks */
    c.save();c.globalCompositeOperation='lighter';const gl=dye('glow',world.col);if(gl)for(let j=0;j<=ROWS;j++)for(let i=0;i<=COLS;i++){const h=(i*11+j*17)%7;if(h>2)continue;c.globalAlpha=.28+h*.16;const w=cs*(.16+h*.07);c.drawImage(gl,X(i,j)-w/2,Y(i,j)-w/2,w,w)}c.restore()}
  /* ---------- who lives around the board ---------- */
  function place(){const W=dims.w,H=dims.h,bw=(turned?ROWS:COLS)*cs,bh=(turned?COLS:ROWS)*cs,side=ox,top=oy,bot=H-oy-bh,prev=props,wide=side>110;props=[];if(!W||!H)return;const wb=world?world.bg:'home';
    const add=(id,n,x,y,w,o={})=>{const q=prev.find(p=>p.id===id&&p.n===n);props.push(Object.assign(q||{id,n,sq:art.spring(.14,.85),t:Math.random()*99,own:0,lit:null},{hx:x,hy:y,x,y,w},o))};
    const he=stage.querySelector('.simhint');if(he){const s=side>190&&view!=='map';he.style.cssText=s?`left:${side/2}px;top:${H*.4}px;width:${Math.min(side-22,300)}px`:''}
    const F=wb==='meadow'?'flow':wb==='caves'||wb==='ridge'?'clus':null;
    if(wide){const u=clamp(Math.min(side/262,H/500),.35,1.6),R=ox+bw;
      add('bat','bat',side*.4,-6,168*u,{ay:0});add('gw1','gw',side*.84,-4,54*u,{ay:0,hue:HUES[2]});add('gw2','gw',R+side*.22,-10,58*u,{ay:0,hue:HUES[1]});add('gw3','gw',R+side*.52,-34*u,50*u,{ay:0,hue:HUES[0]});
      add('big1','big'+(wb==='sea'?2:0),side*.44,H+10,252*u,{ay:1,hue:wb==='meadow'?'#ff8ae0':'#6ff0ff'});
      add('side1',F||(wb==='sea'?'jelly':'big1'),side*.74,F?H+4:wb==='sea'?H*.6:H+8,(F==='flow'?96:wb==='sea'?96:F?110:108)*u,{ay:F||wb!=='sea'?1:.5,hue:HUES[3],float:wb==='sea'});
      add('frog','frog',R+side*.36,H-6,176*u,{ay:1});add('side2',wb==='sea'?'jelly':wb==='ridge'?'snail':wb==='meadow'?'flow':'clus',R+side*.76,wb==='sea'?H*.5:H+(wb==='ridge'?-4:6),(wb==='sea'?130:wb==='ridge'?130:wb==='meadow'?124:150)*u,{ay:wb==='sea'?.5:1,hue:wb==='meadow'?'#c8a0ff':'#ff8ae0',float:wb==='sea'});
      if(wb!=='ridge'&&wb!=='sea'){add('perch','rock1',R+side*.98,H*.66,200*u,{ay:1});add('snail','snail',R+side*.72,H*.66-140*u,96*u,{ay:1})}add('moth','moth',R+side*.5,H*.34,84*u,{hue:pick(HUES),fly:1})}
    else{const tb=Math.max(top,46),bb=Math.max(bot,46),u=clamp(Math.min(tb,bb)/128,.42,1.5);
      add('gw2','gw',W*.52,-6,44*u,{ay:0,hue:HUES[1]});add('gw3','gw',W*.66,-26*u,40*u,{ay:0,hue:HUES[0]});add('bat','bat',W*.2,-4,Math.min(tb*.86,150),{ay:0});add('moth','moth',W*.85,top*.45,66*u,{hue:pick(HUES),fly:1});
      add('big1','big'+(wb==='sea'?2:0),W*.19,H+8,Math.min(bb*1.04,190),{ay:1,hue:'#6ff0ff'});add('side2',F||'clus',W*.5,H+4,Math.min(bb*.8,120),{ay:1,hue:'#ff8ae0'});add('frog','frog',W*.81,H-4,Math.min(bb*1.05,190),{ay:1})}}
  const boxOf=p=>{const n=nameOf(p),h=p.w*ratio(n),ay=p.ay??.5;return{x:p.x,y:p.y+h*(.5-ay),w:p.w,h}};
  function nameOf(p){const on=p.lit||p.own>0;if(p.n==='bat')return p.fly?(frame>>2)%4<2?'bat0':'bat1':on||p.up>0?'bat-hang':'bat-sleep';if(p.n==='frog')return p.joy>0||on?'frog-joy':'frog-open';if(p.n==='moth')return(frame>>3)%2?'moth0':'moth1';if(p.n==='snail'||p.n==='jelly'||p.n==='rock1')return p.n;return p.n+(on?'-on':'-off')}
  function propAt(x,y){for(let i=props.length-1;i>=0;i--){const b=boxOf(props[i]);if(Math.abs(x-b.x)<Math.max(b.w*.46,24)&&Math.abs(y-b.y)<Math.max(b.h*.48,24))return props[i]}return null}
  const puffs=art.puffs(180),note=(x,y,col)=>puffs.add({key:'laser',name:'note',x,y,vx:(Math.random()-.5)*1.6,vy:-1.8,size:26,life:60,vr:(Math.random()-.5)*.04});
  const spores=(x,y,k,s)=>{for(let i=0;i<k;i++)puffs.add({key:'laser',name:'spore',x:x+(Math.random()-.5)*s,y,vx:(Math.random()-.5)*2.4,vy:-1-Math.random()*2.4,g:-.004,size:8+Math.random()*12,life:70+Math.random()*50})};
  const poof=p=>{const x=X(p.i+.5,p.j+.5),y=Y(p.i+.5,p.j+.5);for(let i=0;i<7;i++)puffs.add({key:'laser',name:'spark',x,y,vx:Math.cos(i*.9)*3,vy:Math.sin(i*.9)*3,size:18,life:26})};
  function drip(x,y){plink(1.2+Math.random()*.6);for(let i=0;i<5;i++)puffs.add({key:'laser',name:'spark',x,y,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,size:14,life:30,vr:.1})}
  function pokeProp(p){p.sq.kick(.22);p.own=110;p.pokes=(p.pokes||0)+1;const b=boxOf(p);
    if(p.n==='bat'){if(!p.fly){p.fly={t:0};whoosh(true);[1760,2093,1760].forEach((f,i)=>tone(f,.05,'sine',.08,i*.08))}return}
    if(p.n==='frog'){p.joy=80;p.hop=1;tone(150,.16,'triangle',.2,0,95);tone(170,.22,'triangle',.2,.2,90);return}
    if(p.n==='gw'){chime(+p.id.slice(2)*2+p.pokes%3);note(b.x,b.y+b.h*.3);return}
    if(p.n==='rock1'){thud();return}
    if(p.n==='snail'){p.hide=90;squish();return}
    if(p.n==='jelly'){p.kick=30;tone(300,.5,'sine',.16,0,620);spores(b.x,b.y+b.h*.3,6,p.w*.5);return}
    if(p.n==='moth'){p.loop=60;tone(900,.3,'sine',.08,0,1600);return}
    if(p.n==='clus'){[0,2,4,6].forEach((n,i)=>g.later(()=>plink(.8+n*.13),i*70));return}
    if(p.n==='flow'){chime(p.pokes%8);spores(b.x,b.y-b.h*.2,9,p.w*.6);return}
    tone([196,247,294,330,392][p.pokes%5],.5,'sine',.22,0);tone([392,494,587,659,784][p.pokes%5],.3,'triangle',.06,.02);spores(b.x,b.y-b.h*.25,10,p.w*.8)}
  function pokePiece(p){p.poke=frame;const x=X(p.i+.5,p.j+.5),y=Y(p.i+.5,p.j+.5);
    if(p.k==='shroom'){tone([196,247,294,330,392,440,494,587,659,784][p.i%10],.5,'sine',.22);spores(x,y-cs*.2,5,cs*.5)}
    else if(p.k==='target'){chime(p.i%9);note(x,y-cs*.4)}
    else if(p.k==='egg'){tone(180,.1,'triangle',.2,0,140);p.warm=(p.warm||0)+14;noise(.05,1400,2,.1)}
    else if(p.k==='baby'){p.joy=90;boing();tone(880,.14,'sine',.12,.1,1320)}
    else if(p.k==='disco'){p.spun=120;sparkle()}
    else if(p.k==='wall'){thud()}}
  /* beams that leave the board go on across the cave and light up whoever they reach */
  function shineOut(){for(const p of props)p.lit=null;if(view==='map')return;const got=new Map(),W=dims.w,H=dims.h;
    for(const o of outs){const x=X(o.x,o.y),y=Y(o.x,o.y),dx=turned?-o.dy:o.dx,dy=turned?o.dx:o.dy;let best=Math.min(dx>0?(W-x)/dx:dx<0?-x/dx:1e9,dy>0?(H-y)/dy:dy<0?-y/dy:1e9)+20,hit=null;
      for(const p of props){if(p.n==='moth')continue;const b=boxOf(p),t=(b.x-x)*dx+(b.y-y)*dy;if(t<=0||t-b.w*.2>best)continue;if(Math.hypot(x+dx*t-b.x,y+dy*t-b.y)<Math.min(b.w,b.h)*.42){best=Math.max(4,t-b.w*.14);hit=p}}
      o.sx=x;o.sy=y;o.len=best;o.ux=dx;o.uy=dy;if(hit){if(!got.has(hit))got.set(hit,new Set());got.get(hit).add(o.ci)}}
    for(const[p,s]of got){p.lit=blend(s);if(!p.was)p.sq.kick(.16)}for(const p of props)p.was=!!p.lit}
  /* one frame of cave life */
  function live(){if(view==='map')return;const W=dims.w,H=dims.h;let party=false;
    for(const p of props){p.sq.step();if(p.own>0)p.own--;if(p.joy>0)p.joy--;if(p.hide>0)p.hide--;if(p.kick>0)p.kick--;if(p.lit&&frame%46===0&&/big|flow|gw/.test(p.n)){const b=boxOf(p);spores(b.x,b.y-b.h*.2,1,b.w*.6)}
      if(p.n==='bat'){if(p.lit)p.up=90;else if(p.up>0)p.up--;if(p.fly){const q=++p.fly.t/260,a=q*Math.PI*2;if(q>=1){p.fly=null;p.x=p.hx;p.y=p.hy;p.up=120}else{p.x=p.hx+(W*.5-p.hx)*(1-Math.cos(a))*.9+Math.sin(a*3)*30;p.y=H*.32-Math.cos(a)*H*.2+Math.sin(a*2)*H*.12}}}
      else if(p.hop){p.hop+=.06;p.y=p.hy-Math.abs(Math.sin(p.hop*Math.PI))*46*Math.max(0,1.9-p.hop);if(p.hop>2){p.hop=0;p.y=p.hy}}
      else if(p.float){p.y=p.hy+Math.sin(frame*.016+p.t)*H*.05-(p.kick>0?Math.sin(p.kick/30*Math.PI)*34:0);p.x=p.hx+Math.sin(frame*.009+p.t)*12}
      else if(p.n==='snail'&&p.id==='snail')p.x=p.hx+Math.sin(frame*.0022+p.t)*p.w*.16;
      else if(p.n==='moth'){if(frame%260===1||!p.goal){const lit=[...hits.keys()].filter(q=>SOAK[q.k]),q=lit.length&&Math.random()<.7?pick(lit):null;p.goal=q?[X(q.i+.5,q.j),Y(q.i+.5,q.j)-cs*.1]:[p.hx,p.hy]}const w=p.loop>0?(p.loop--,60):10;p.x+=(p.goal[0]+Math.sin(frame*.09)*w-p.x)*.03;p.y+=(p.goal[1]+Math.cos(frame*.07)*w-p.y)*.03}}
    for(const p of pieces){const on=hits.has(p);
      if(p.k==='disco'){if(on||p.spun>0){party=true;if(p.spun>0)p.spun--}}
      if(p.k==='shroom'){p.fat=clamp((p.fat||0)+(on?.006:-.012),0,1);if(on&&!p.was){tone([196,247,294,330,392,440,494,587,659,784][p.i%10],.4,'sine',.16)}if(on&&frame%50===p.i*4)spores(X(p.i+.5,p.j+.5),Y(p.i+.5,p.j+.5)-cs*.3,2,cs*.4)}
      if(p.k==='egg'&&on){p.warm=(p.warm||0)+1;if(p.warm%40===0)tone(300+p.warm*2,.07,'triangle',.12)}
      if(p.k==='egg'&&p.warm>190){p.k='baby';p.col2=glowOf(p)||p.hue;p.born=frame;p.joy=120;hits.delete(p);poof(p);cheer();trace()}
      if(p.k==='baby'){if(p.joy>0)p.joy--;if((frame+p.i*31)%150===0&&![...fm.values()].some(f=>f.data.p===p)){const o=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[p.i+a,p.j+b]).filter(([a,b])=>a>=0&&b>=0&&a<COLS&&b<ROWS&&!pieces.some(q=>q.i===a&&q.j===b));if(o.length){const[a,b]=pick(o);p.from=[p.i,p.j];p.hopT=frame;p.i=a;p.j=b;tone(520,.08,'sine',.06,0,780)}}}
      p.was=on}
    dance=clamp(dance+(party?.05:-.03),0,1);if(party&&frame%30===0){tone(92,.16,'sine',.2,0,50);if(frame%60===0)noise(.05,5000,1,.05,.25)}}

  /* ---------- drawing ---------- */
  const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
  function star4(x,y,s){ctx.beginPath();ctx.moveTo(x,y-s);ctx.quadraticCurveTo(x,y,x+s,y);ctx.quadraticCurveTo(x,y,x,y+s);ctx.quadraticCurveTo(x,y,x-s,y);ctx.quadraticCurveTo(x,y,x,y-s);ctx.fill()}
  const words=(t,x,y,px,col)=>{ctx.font=`${Math.round(px)}px Audiowide,Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#120a24';ctx.lineWidth=px*.28;ctx.strokeText(t,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(t,x,y)};
  function look(x,y){const on=frame-tt<260,a=on?Math.atan2(ty-y,tx-x):frame*.012+x*.02;return[Math.cos(a),Math.sin(a)*(on?1:.5)]}
  const blink=k=>(frame+k*37)%200<8;
  /* a soft strip of light per colour, drawn once: stretched along a beam it gives a hot white core and a wide bloom */
  const strips=new Map();
  function strip(col){if(strips.has(col))return strips.get(col);const c=document.createElement('canvas');c.width=4;c.height=96;const q=c.getContext('2d'),gr=q.createLinearGradient(0,0,0,96);for(const[o,a]of[[0,'00'],[.16,'10'],[.3,'3c'],[.4,'96'],[.46,'ff'],[.54,'ff'],[.6,'96'],[.7,'3c'],[.84,'10'],[1,'00']])gr.addColorStop(o,col+a);q.fillStyle=gr;q.fillRect(0,0,4,96);const g2=q.createLinearGradient(0,43,0,53);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(.5,'rgba(255,255,255,.85)');g2.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g2;q.fillRect(0,43,4,10);strips.set(col,c);return c}
  function beam(x1,y1,x2,y2,col,w,al){const l=Math.hypot(x2-x1,y2-y1);if(l<.5)return;ctx.save();ctx.globalAlpha=al;ctx.translate(x1,y1);ctx.rotate(Math.atan2(y2-y1,x2-x1));ctx.drawImage(strip(col),0,-w/2,l,w);ctx.restore()}
  const jig=k=>dance>0&&!calm?dance*Math.sin(frame*.21+k)*.07:0;
  function face(n,x,y,w,al=1){spr(n,x,y,w,{alpha:al});if(n==='f-wake'){const[lx,ly]=look(x,y);for(const s of[-1,1])spr('pupil',x+s*w*.2125+lx*w*.045,y-w*.094+ly*w*.045,w*.17)}}
  function drawCrystal(p,x,y){const on=lit.has(p),part=!on&&hits.has(p),base=p.col==null?(p.hue||hueAt(p.i,p.j)):SPEC[p.col][0],col=on?(p.col==null&&mode==='free'?glowOf(p)||base:base):base;
    const age=frame-(p.pop??-999),hop=on&&age<30?Math.sin(age/30*Math.PI)*cs*.16:0,cheerUp=party_&&frame-party_.t0<150?Math.abs(Math.sin((frame-party_.t0)*.18+p.i))*cs*.14:0,s=1+(on&&age<12?.25*(1-age/12):0)+jig(p.i),k=(p.i*3+p.j)%4,poke=Math.max(0,1-(frame-(p.poke??-99))/18)*.16,yy=y-hop-cheerUp-cs*.04;
    if(on)lum(x,yy,cs*(1.9+.12*Math.sin(frame*.1)),col,.6);const w=cs*.98;
    tint(`c${k}-${on?'on':'off'}`,col,x,yy,w,{sx:s+poke,sy:s-poke+(on?0:Math.sin(frame*.035+p.i)*.012)});
    const sing=on&&(frame+p.i*23)%110<46;face(on?(sing?'f-sing':'f-wake'):part?'f-wake':'f-sleep',x,yy+cs*(k===3?-.02:.08),cs*.5*s);
    if(sing&&(frame+p.i*23)%110===2)note(x+cs*.2,yy-cs*.4);
    if(!on){const q=(frame*.012+p.i*.3)%1;ctx.font=`${Math.round(cs*(.17+q*.1))}px Audiowide,Nunito,sans-serif`;ctx.textAlign='center';ctx.fillStyle=`rgba(226,236,255,${1-q})`;ctx.fillText('z',x+cs*(.32+q*.14),yy-cs*(.3+q*.26))}}
  function bearer(p,kind,x,y,a){const isM=kind==='mirror',on=hits.has(p),w=cs*1.06,yy=y-cs*.27,sq=Math.max(0,1-(frame-(p.spin??-99))/16)*.1,mood=on?'cool':blink(p.i*3+p.j)?'shut':'open',who=(isM?'mole-':'beetle-')+mood,br=Math.sin(frame*.05+p.i)*.012+jig(p.j);
    spr(who,x,yy+w*.49,w,{ay:1,sx:1+sq-br,sy:1-sq+br});
    if(mood==='open'){const h=w*256/260,[lx,ly]=look(x,yy);for(const ex of isM?[98,162]:[100,160])spr('pupil',x+(ex/260-.5)*w+lx*w*.026,yy+((isM?86:88)/256-.5)*h+ly*w*.026,w*.085)}
    spr(isM?'mirror':'split',x,y+cs*.02,cs*1.02,{rot:a});spr(isM?'paws':'claws',x,y+cs*.02,cs*.44,{rot:Math.abs(Math.cos(a))>.35?((a+Math.PI/2)%Math.PI+Math.PI)%Math.PI-Math.PI/2:0})}
  function drawPiece(p,x,y){const a=(p.a||0)*Math.PI/180+(turned?Math.PI/2:0),born=p.born!=null&&frame-p.born<14?.5+.5*Math.sin(Math.min(1,(frame-p.born)/14)*Math.PI*.6)*1.05:1,poke=Math.max(0,1-(frame-(p.poke??-99))/18)*.16;
    const lift=[...fm.values()].some(f=>f.data.p===p&&f.data.moved)?cs*.1:0;y-=lift;
    if(p.k==='target'){drawCrystal(p,x,y);return}if(p.k==='mirror'||p.k==='split'){bearer(p,p.k,x,y,a);return}
    if(p.k==='laser'){const c=Math.cos(a);lum(x,y,cs*1.7,'#ffb14a',.34+.08*Math.sin(frame*.13));spr('lamp',x,y,cs*1.18*born,{rot:a,sy:c<-.01?-1:1,ax:.55});lum(x+Math.cos(a)*cs*.44,y+Math.sin(a)*cs*.44,cs*(.8+.1*Math.sin(frame*.3)),p.white?'#ffffff':RED,.8);return}
    if(p.k==='glass'){spr('glass',x,y,cs*.97*born,{rot:a});return}
    if(p.k==='prism'){const w=cs*.46*340/150;if(hits.has(p))lum(x,y,cs*1.5,'#d8c8ff',.4);spr('prism',x,y,w*born,{rot:a});face(hits.has(p)?'f-sing':blink(p.i)?'f-sleep':'f-wake',x,y+cs*.02,cs*.3);return}
    if(p.k==='wall'){const on=hits.has(p),k=(p.i*5+p.j*3)%3;spr('rock'+k,x,y+cs*.52,cs*1.08*born,{ay:1,sx:1+poke,sy:1-poke});if(on)lum(x,y,cs*1.1,glowOf(p),.34);if((p.i+p.j)%2===0||on||frame-(p.poke??-999)<80)face(on||frame-(p.poke??-999)<80?'f-wake':'f-sleep',x,y+cs*.14,cs*.42,.92);return}
    if(p.k==='shroom'){const c=glowOf(p),z=1+(p.fat||0)*.32+jig(p.i+p.j),w=cs*.98*born;if(c)lum(x,y-cs*.1,cs*2*z,c,.55);tint(c?'sh-on':'sh-off',c||p.hue||hueAt(p.i,p.j),x,y+cs*.46,w,{ay:1,sx:z*(1+poke),sy:z*(1-poke)});face(c?((frame+p.i*9)%90<40?'f-sing':'f-wake'):'f-sleep',x,y+cs*.24,cs*.27);return}
    if(p.k==='egg'){const q=(p.warm||0)/190,c=glowOf(p);if(c)lum(x,y,cs*(1.2+q),c,.35+q*.4);tint(q>.5?'egg-crack':'egg',c||p.hue||hueAt(p.i,p.j),x,y+cs*.45,cs*.88*born,{ay:1,rot:(c||poke)?Math.sin(frame*(.2+q*.5))*(.05+q*.14+poke):0});return}
    if(p.k==='baby'){let q=p.hopT!=null?clamp((frame-p.hopT)/22,0,1):1;if(q<1&&p.from){const fx=X(p.from[0]+.5,p.from[1]+.5),fy=Y(p.from[0]+.5,p.from[1]+.5);x=fx+(x-fx)*q;y=fy+(y-fy)*q-Math.sin(q*Math.PI)*cs*.4}
      const w=cs*1.02*born,s=1+Math.sin(frame*.08)*.02+jig(p.i),n=p.joy>0||dance>.4?'baby-joy':'baby';lum(x,y,cs*1.5,p.col2,.4);tint(n,p.col2,x,y+cs*.46,w,{ay:1,sx:2-s,sy:s,rot:p.joy>0?Math.sin(frame*.4)*.12:0});if(n==='baby'){const[lx,ly]=look(x,y),h=w*266/280;for(const ex of[102,180])spr('pupil',x+(ex/280-.5)*w+lx*w*.028,y+cs*.46-h+108/266*h+ly*w*.028,w*.085)}return}
    if(p.k==='disco'){const on=hits.has(p)||p.spun>0;if(on)lum(x,y,cs*1.8,glowOf(p)||'#ffffff',.6);spr('disco',x,y,cs*.98*born,{rot:Math.sin(frame*.03+p.i)*.08*(on?2:1)})}}
  function drawProp(p){const n=nameOf(p),col=p.lit||p.hue||'#ffffff',b=boxOf(p),z=jig(p.t),br=Math.sin(frame*.03+p.t)*.014,sx=1+p.sq.x+z-br,sy=1-p.sq.x-z+br,ay=p.ay??.5;
    if(p.lit||p.own>0&&/big|gw|flow|clus|jelly|moth/.test(p.n))lum(b.x,b.y-b.h*.08,Math.max(b.w,b.h)*1.5,col,.5);
    if(/^(big|gw|flow|clus|jelly|moth)/.test(p.n)){tint(n,col,p.x,p.y,p.w,{ay,sx,sy,rot:p.n==='gw'?Math.sin(frame*.018+p.t)*.07:p.n==='moth'?Math.sin(frame*.05)*.2:p.n==='flow'?Math.sin(frame*.02+p.t)*.05:0});
      if(p.n==='gw'){const w=p.w*.5,fy=p.y+b.h*sy*(88/270);face(p.lit||p.own>0?'f-sing':blink(p.t|0)?'f-sleep':'f-wake',p.x,fy,w)}
      else if(/big/.test(p.n)){const [fx,fy]=p.n==='big0'?[196/400,238/400]:p.n==='big1'?[128/320,300/410]:[196/400,262/400];face(p.lit||p.own>0?(frame%80<40?'f-sing':'f-wake'):blink(3)?'f-sleep':'f-wake',p.x+(fx-.5)*p.w*sx,p.y-b.h*sy*(1-fy),p.w*.2)}return}
    if(p.n==='snail'){spr('snail',p.x,p.y,p.w,{ay,sx:p.hide>0?.86:sx,sy,flip:Math.cos(frame*.0022+p.t)<0&&p.id==='snail'});return}
    const flyRot=p.fly?Math.sin(frame*.06)*.16:p.n==='bat'?Math.sin(frame*.02)*.05:0;
    spr(n,p.x,p.y,p.fly?p.w*1.7:p.w,{ay:p.fly?.5:ay,sx,sy,rot:flyRot});
    if(n==='frog-open'){const[lx,ly]=look(p.x,b.y);for(const ex of[108,212])spr('pupil',p.x+(ex/320-.5)*p.w*sx+lx*p.w*.03,p.y-b.h*sy*(1-74/256)+ly*p.w*.03,p.w*.09)}}
  function drawBoard(){const W=dims.w,H=dims.h;ctx.drawImage(still,0,0,W,H);
    // drifting lights in the air
    for(let i=0;i<16;i++){const x=((i*.381+frame*.00016*(1+i%3))%1)*W,y=(.5+.5*Math.sin(i*2.4+frame*.004*(1+i%2)))*H;lum(x,y,(14+i%4*8),HUES[i%6],.35+.3*Math.sin(frame*.03+i))}
    for(const p of props)if(p.n!=='moth'&&!p.fly)drawProp(p);
    // help ghost: where the next piece goes and which way it faces
    if(ghost){const gx=X(ghost.i+.5,ghost.j+.5),gy=Y(ghost.i+.5,ghost.j+.5),pul=.5+.5*Math.sin((frame-ghost.t0)*.15);lum(gx,gy,cs*2,'#c8ff4a',.4+.4*pul);ctx.save();ctx.strokeStyle=`rgba(200,255,74,${.6+.4*pul})`;ctx.lineWidth=4;rr(gx-cs/2+3,gy-cs/2+3,cs-6,cs-6,cs*.2);ctx.stroke();
      ctx.globalAlpha=.45+.25*pul;drawPiece({k:ghost.k,a:ghost.a,i:ghost.i,j:ghost.j},gx,gy);ctx.restore()}
    for(const p of new Set([sel,...sels.values()]))if(p&&pieces.includes(p)){const x=X(p.i+.5,p.j+.5),y=Y(p.i+.5,p.j+.5);lum(x,y,cs*1.7,'#c8ff4a',.4);ctx.strokeStyle='#c8ff4a';ctx.lineWidth=3;rr(x-cs/2+2,y-cs/2+2,cs-4,cs-4,cs*.2);ctx.stroke()}
    // beams: grow out of the laser with a white-hot core and a soft bloom, motes flow along them
    ctx.save();ctx.globalCompositeOperation='lighter';const reveal=(frame-traceAt)*1.6+1.5,rainbow=party_&&frame-party_.t0<90;
    const one=(x1,y1,x2,y2,ci,pw,d0)=>{let col=ci<0?RED:SPEC[ci][0];if(rainbow&&ci<0)col=SPEC[Math.floor((frame/4+d0*2))%7][0];const w=cs*(ci<0?1.02:.52)*(1+.07*Math.sin(frame*.3+d0));beam(x1,y1,x2,y2,col,w,(ci<0?1:.9)*Math.min(1,.35+pw*.75));
      if(ci<=0||ci===3){const l=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/(l||1),uy=(y2-y1)/(l||1),st=cs*.9;ctx.fillStyle='#fff';for(let s=((frame*.06*cs+d0*cs)%st+st)%st;s<l;s+=st){const tw=.5+.5*Math.sin(frame*.25+s*.1);ctx.globalAlpha=(.4+.6*tw)*pw;star4(x1+ux*s,y1+uy*s,cs*(.05+.06*tw))}}};
    for(const r of rays){if(r.d0>reveal)continue;const f=Math.min(1,(reveal-r.d0)/Math.max(1e-6,r.d1-r.d0)),ex=r.x1+(r.x2-r.x1)*f,ey=r.y1+(r.y2-r.y1)*f;one(X(r.x1,r.y1),Y(r.x1,r.y1),X(ex,ey),Y(ex,ey),r.ci,r.pw,r.d0)}
    for(const o of outs){if(o.d0>reveal||!o.len)continue;const l=Math.min(o.len,(reveal-o.d0)*cs*2);one(o.sx,o.sy,o.sx+o.ux*l,o.sy+o.uy*l,o.ci,o.pw*.8,o.d0)}
    ctx.restore();ctx.globalAlpha=1;
    // back row first, so heads peek over the thing in front
    for(const p of pieces.slice().sort((a,b)=>Y(a.i,a.j)-Y(b.i,b.j)))drawPiece(p,X(p.i+.5,p.j+.5),Y(p.i+.5,p.j+.5));
    // a flare where light bounces, and sparks that fly off it
    for(const e of events)if(e.type==='reflect'&&e.x!=null)lum(X(e.x,e.y),Y(e.x,e.y),cs*(.62+.1*Math.sin(frame*.4)),'#ffffff',.5);
    if(frame%5===0&&sparks.length<120)for(const e of events)if(e.type==='reflect'&&e.x!=null)sparks.push({x:e.x,y:e.y,vx:(Math.random()-.5)*.06,vy:(Math.random()-.5)*.06,life:28,c:'#FFF4B0'});
    ctx.save();ctx.globalCompositeOperation='lighter';for(let k=sparks.length-1;k>=0;k--){const s=sparks[k];s.x+=s.vx;s.y+=s.vy;s.life--;if(s.life<=0){sparks.splice(k,1);continue}ctx.globalAlpha=s.life/28;ctx.fillStyle=s.c;star4(X(s.x,s.y),Y(s.x,s.y),cs*.07)}ctx.restore();
    if(dance>0){const ds=pieces.filter(p=>p.k==='disco'&&(hits.has(p)||p.spun>0)),d=ds[0]||pieces.find(p=>p.k==='disco');if(d){const x=X(d.i+.5,d.j+.5),y=Y(d.i+.5,d.j+.5);for(let i=0;i<30;i++){const a=i*2.4+frame*(calm?.002:.011)*(i%2?1:-1),R=(.16+(i*.37%1)*.8)*Math.max(W,H)*.75;lum(x+Math.cos(a)*R,y+Math.sin(a)*R*.62,cs*(.9+i%3*.45),HUES[i%6],dance*.95)}}}
    for(const p of props)if(p.n==='moth'||p.fly)drawProp(p);
    puffs.draw(ctx);
    // the world's name when a new world starts
    if(banner&&frame-banner.t0<150){const w=WORLDS[banner.w],t=frame-banner.t0,al=Math.min(1,t/15,(150-t)/20),px=Math.min(cs*.72,W/13),y=H*.42;ctx.save();ctx.globalAlpha=al;lum(W/2,y,px*16,w.col,.45);tint(w.icon,w.icon==='prism'?'#ffffff':w.col,W/2,y-px*1.5,px*1.9);words(w.name,W/2,y+px*.2,px,'#fff');ctx.restore()}
    // the medal drops in when the puzzle is solved
    if(party_&&frame-party_.t0<160){const t=frame-party_.t0,drop=Math.min(1,t/22),bounce=t<22?0:Math.sin((t-22)*.35)*Math.exp(-(t-22)/14)*cs*.3,al=Math.min(1,(160-t)/20);
      ctx.save();ctx.globalAlpha=al;ctx.fillStyle='rgba(11,4,28,.45)';ctx.fillRect(0,0,W,H);const w=Math.min(cs*3.2,Math.min(W,H)*.42),y=-w+(H*.46+w)*(1-Math.pow(1-drop,3))-bounce;
      lum(W/2,y+w*.2,w*3.4,'#ffe27a',.7);for(let q=0;q<10;q++){const a=q*.628+t*.02;spr('spark',W/2+Math.cos(a)*w*.95,y+w*.2+Math.sin(a)*w*.95,w*(.16+.08*Math.sin(t*.2+q)),{rot:t*.03})}
      spr('m-'+party_.medal,W/2,y,w,{rot:Math.sin(t*.12)*.12*(1-drop*.6)});words(party_.medal==='gold'?'Gold!':party_.medal==='silver'?'Silver!':'Bronze!',W/2,y+w*.95,w*.24,'#ffe27a');ctx.restore()}}
  /* the world map: the four caves one above the other, a glowing path through 24 stones, each with its medal */
  function drawMap(){const W=dims.w,H=dims.h,land=W>=H*.9,cols=land?6:3,rpw=6/cols,bandH=H/WORLDS.length;nodes=[];
    WORLDS.forEach((w,b)=>{const y0=b*bandH,im=bgOf(w.bg);ctx.fillStyle='#120a2e';ctx.fillRect(0,y0,W,bandH+1);cover(ctx,im,0,y0,W,bandH);ctx.fillStyle='rgba(10,4,24,.28)';ctx.fillRect(0,y0,W,bandH);if(b){lum(W*.5,y0,W*1.1,w.col,.12);ctx.fillStyle='rgba(10,4,24,.8)';ctx.fillRect(0,y0-3,W,6)}
      const px=Math.max(14,Math.min(24,bandH*.17));ctx.font=`${Math.round(px)}px Audiowide,Nunito,sans-serif`;const tw=ctx.measureText(w.name).width;tint(w.icon,w.icon==='prism'?'#ffffff':w.col,8+px,y0+px*1.1,px*1.6);words(w.name,16+px*2+tw/2,y0+px*1.1,px,w.col);
      for(let k=0;k<6;k++){const i=b*6+k,row=Math.floor(k/cols),gRow=b*rpw+row;let c=k%cols;if(gRow%2)c=cols-1-c;
        const top=y0+Math.max(30,bandH*.2),hh=bandH-Math.max(30,bandH*.2);nodes.push({i,x:(b===3?W-Math.min(W*.46,240)*(land?.9:0):W)*(c+.5)/cols,y:top+hh*(row+.5)/rpw,r:Math.max(20,Math.min(W/cols*.26,hh/rpw*.38))})}});
    ctx.save();ctx.strokeStyle='rgba(230,240,255,.9)';ctx.lineWidth=6;ctx.setLineDash([1,14]);ctx.lineCap='round';ctx.beginPath();nodes.forEach((n,k)=>k?ctx.lineTo(n.x,n.y):ctx.moveTo(n.x,n.y));ctx.stroke();ctx.restore();
    for(const n of nodes){const m=medalOf(n.i),open=n.i<=reach,cur=n.i===li,bob=cur?Math.sin(frame*.1)*3:0,y=n.y+bob;
      if(open)lum(n.x,y,n.r*(cur?4.4:3),cur?'#ffd070':'#c8ff4a',cur?.7:.35);spr(open?(cur?'n-now':'n-open'):'n-lock',n.x,y,n.r*2.3);
      if(open)words(String(n.i+1),n.x,y+n.r*.05,n.r*.86,'#fff');else spr('i-lock',n.x,y+n.r*.02,n.r*.7,{alpha:.75});if(m)spr('m-'+m,n.x+n.r*.92,y+n.r*.42,n.r*.86)}
    // bonus: made-up puzzles after the last world
    const bw=Math.min(W*.46,240),bh=Math.max(40,Math.min(52,H*.08));bonusBox={x:W-bw-10,y:H-bh-8,w:bw,h:bh};const bOpen=reach>=LEVELS.length;
    ctx.fillStyle=bOpen?'#c8ff4a':'#2b1c5c';ctx.strokeStyle=bOpen?'#fff':'#8f7be8';ctx.lineWidth=3;rr(bonusBox.x,bonusBox.y,bw,bh,bh*.35);ctx.fill();ctx.stroke();spr(bOpen?'i-free':'i-lock',bonusBox.x+bh*.55,bonusBox.y+bh/2,bh*.56);
    ctx.fillStyle=bOpen?'#120a24':'#efe8ff';ctx.font=`${Math.round(bh*.34)}px Audiowide,Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Bonus puzzles',bonusBox.x+bw/2+bh*.3,bonusBox.y+bh/2+1)}
  function draw(){ctx.setTransform(dims.d,0,0,dims.d,0,0);if(view==='map'){drawMap();return}drawBoard()}
  function resize(){dims=fitCanvas(cv);layout();shineOut()}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  /* angle in = angle out: on the mirror you last touched, a dashed line straight out of the mirror and the two equal angles */
  /* the angles show on every child's selected mirror, not only the last one touched */
  function drawAngles(){if(view==='map')return;for(const p of new Set([sel,...sels.values()]))anglesOf(p)}
  function anglesOf(p){if(!p||(p.k!=='mirror'&&p.k!=='split'))return;const seen=new Set();
    for(const e0 of events){if(e0.type!=='reflect'||e0.p!==p||e0.x==null)continue;const e=turned?{...e0,dx:-e0.dy,dy:e0.dx,Nx:-e0.Ny,Ny:e0.Nx}:e0;const key=Math.round(e.x*20)+','+Math.round(e.y*20);if(seen.has(key))continue;seen.add(key);
      const hx=X(e.x,e.y),hy=Y(e.x,e.y),dd=e.dx*e.Nx+e.dy*e.Ny,rx=e.dx-2*dd*e.Nx,ry=e.dy-2*dd*e.Ny,L=cs*.62;
      ctx.save();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2.5;ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+e.Nx*L,hy+e.Ny*L);ctx.stroke();ctx.setLineDash([]);
      const lab=(vx,vy)=>{const m=Math.hypot(vx,vy)||1,x=hx+vx/m*cs*.5,y=hy+vy/m*cs*.5,t=Math.round(e.in)+'°';ctx.font=`900 ${Math.round(Math.max(13,cs*.2))}px Nunito,system-ui`;const w=ctx.measureText(t).width+10;
        ctx.fillStyle='#c8ff4a';ctx.beginPath();ctx.roundRect(x-w/2,y-Math.max(10,cs*.15),w,Math.max(20,cs*.3),8);ctx.fill();ctx.fillStyle='#120a24';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y+1)};
      lab(-e.dx+e.Nx,-e.dy+e.Ny);lab(rx+e.Nx,ry+e.Ny);ctx.restore()}}
  /* free play is what you see first: the whole cave to play with. Puzzles are one tap away */
  free();
  g.loop(()=>{frame++;live();draw();drawAngles();
    /* the hum fades a moment after the light stops moving, and switches off after a few seconds of quiet */
    if(hum.gn){const idle=frame-hum.last;if(idle>16&&!hum.quiet){try{hum.gn.gain.setTargetAtTime(0,actx.currentTime,.15)}catch(e){}hum.quiet=true}if(idle>300)humStop()}});
  GAMES.laser._debug={get rays(){return rays},get pieces(){return pieces},trace,get lit(){return lit},load,get events(){return events},add(k,i,j,a){pieces.push({k,i,j,a,fixed:false});if(inv[k])inv[k]--;trace()},setMode(m){mode=m;m==='puz'?load(li):free()},get props(){return props},get hits(){return hits},X:(x,y)=>X(x,y),Y:(x,y)=>Y(x,y),pokeProp,live,
    LEVELS,get view(){return view},get level(){return L},get li(){return li},medalOf,get reach(){return reach},get nodes(){return nodes},mapTap,get party(){return party_}};
}});
