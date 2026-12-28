/* ============================================================
   LASER LAB — reflection, refraction and rainbows
   24 hand-made puzzles in four worlds (a picture map), medals for using few pieces, a humming glowing beam.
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
  const WORLDS=[{name:'Mirror Meadow',icon:'🌼',sky:['#5BC27A','#2E8F57']},{name:'Crystal Caves',icon:'💎',sky:['#7B5BD6','#45308F']},
    {name:'Splitter Sea',icon:'🌊',sky:['#3BA4E8','#1F5FB0']},{name:'Rainbow Ridge',icon:'🌈',sky:['#FF9A6B','#C2477E']}];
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
  let mode='puz',view='board',li=0,L=LEVELS[0],pieces=[],inv={},pick_='mirror',rays=[],lit=new Set(),frame=0,sel=null,sels=new Map(),events=[],white=true,done=false;
  let traceAt=0,ghost=null,banner=null,party_=null,nodes=[],bonusBox=null;const sparks=[];
  const laserWon=learn.firsts('laser.win');   /* a star the first time each puzzle is solved, kept between visits */
  const laserGold=learn.firsts('laser.gold'),laserSilver=learn.firsts('laser.silver');
  const medalOf=i=>laserGold.has(i)?'gold':laserSilver.has(i)?'silver':laserWon.has(i)?'bronze':null;
  const MEDAL={gold:'🥇',silver:'🥈',bronze:'🥉'};
  /* how far the map is open: the next puzzle not yet solved, and every puzzle already solved */
  let reach=learn.spot('laser');
  const ui=labShell(stage,{label:'Optics bench',top:`${chips('lm',[['puz','🧩 Puzzles'],['free','✨ Free play']],'puz')}<span class="sep"></span><span id="inv" class="pbar"></span><span class="lvl" id="lv"></span><span class="lvl" id="lgoal" title="Fewest pieces for a gold medal"></span><button class="pbtn small" id="lnext">➜ Next</button><button class="pbtn small" id="lhelp" aria-label="Show me where a piece goes">💡 Help</button><button class="pbtn small" id="lmap">🗺️ Map</button>`,
    panel:`<div id="ev"></div>
      <div class="fx"><span class="tag">Medals</span><div class="row">Use as few pieces as you can for a gold medal.</div><div class="row">🥇 fewest &nbsp; 🥈 one more &nbsp; 🥉 more.</div><div class="row note">Play a puzzle again from the map to win a better medal.</div></div>
      <div class="fx"><span class="tag">Mirrors</span><div class="row">angle in = angle out</div><div class="row">${V('θ','#E8384F')}<sub>in</sub> = ${V('θ','#2F6FE0')}<sub>out</sub></div><div class="row note">Tap an empty square to place a piece. Tap a piece to turn it. Drag it off the board to take it back.</div></div>
      <div class="fx"><span class="tag">Glass bends light (Snell)</span><div class="row">${V('n','#9A5BFF')}<sub>1</sub> sin ${V('θ','#E8384F')}<sub>1</sub> = ${V('n','#9A5BFF')}<sub>2</sub> sin ${V('θ','#2F6FE0')}<sub>2</sub></div><div class="row note">air: n = 1.00 &nbsp; glass: n = 1.50</div></div>
      <div class="fx"><span class="tag">Rainbows</span><div class="row">Violet bends the most, red the least.</div><div class="row note">Each color has its own n, so a prism fans them out.</div></div>
`});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv),cs=60,ox=0,oy=0;
  const $q=s=>stage.querySelector(s);
  function layout(){cs=Math.min(dims.w/(COLS+.4),dims.h/(ROWS+.4));ox=(dims.w-COLS*cs)/2;oy=(dims.h-ROWS*cs)/2}
  const ICON={mirror:'🪞 Mirror',split:'🔀 Splitter',glass:'🧊 Glass',prism:'🔺 Prism',wall:'🧱 Wall',target:'💎 Crystal'};
  const PIC={mirror:'🪞',split:'🔀',prism:'🔺',glass:'🧊'};
  /* the medal goal in pictures: 🥇 and one picture per piece the fewest-pieces answer uses (and the best medal won so far) */
  function goalUI(){const el=$q('#lgoal');if(mode!=='puz'){el.hidden=true;return}el.hidden=false;const m=medalOf(li);
    const pics=(L.sol||[]).map(s=>PIC[s[0]]).join('')||'🔺↻';el.textContent=`🥇 ${pics}${m?'  ✔'+MEDAL[m]:''}`}
  function load(i){li=i;L=i<LEVELS.length?LEVELS[i]:makePuzzle(i);pieces=L.p.map(p=>({...p,fixed:p.fixed??true}));inv={...L.inv};done=false;sel=null;sels.clear();ghost=null;party_=null;view='board';
    reach=Math.max(reach,i);pick_=Object.keys(inv)[0]||'none';$q('#lv').textContent=`Puzzle ${i+1}`;invUI();goalUI();trace();
    ui.hint(L.t,6000);if(L.made&&L.n>1)learn.sayN('A new puzzle! The light needs {n} bounces to reach the crystal.',L.n);
    if(i<LEVELS.length&&i%6===0)banner={w:worldOf(i),t0:frame}}
  function free(){view='board';ghost=null;party_=null;pieces=[{k:'laser',i:0,j:3,a:0,white,fixed:false},{k:'prism',i:4,j:3,a:0},{k:'glass',i:7,j:1,a:0},{k:'target',i:9,j:5}];inv={mirror:99,split:99,glass:99,prism:99,wall:99,target:99};pick_='mirror';invUI();goalUI();trace()}
  function invUI(){$q('#inv').innerHTML=Object.entries(inv).map(([k,n])=>`<button class="opt ${k===pick_?'on':''}" data-inv="${k}">${ICON[k]}${mode==='puz'?` ×${n}`:''}</button>`).join('')+
    (mode==='free'?`<button class="opt" id="wl">${white?'⚪ White light':'🔴 Red light'}</button><button class="opt" id="del">🧽 Remove</button>`:'');
    $q('#lv').hidden=mode!=='puz';$q('#lnext').hidden=mode!=='puz';$q('#lhelp').hidden=mode!=='puz'}
  $q('#inv').addEventListener('click',e=>{const b=e.target.closest('[data-inv]');if(b){pick_=b.dataset.inv;invUI();tone(560,.07,'triangle');return}
    if(e.target.closest('#wl')){white=!white;pieces.forEach(p=>{if(p.k==='laser')p.white=white});invUI();trace();humKick()}if(e.target.closest('#del')){pick_='del';invUI()}});
  bindChips(ui.top,'lm',m=>{mode=m;m==='puz'?load(li):free()});
  /* skipping a puzzle after trying it counts as a miss, so the record shows where it got hard */
  $q('#lnext').addEventListener('click',()=>{if(mode==='puz'&&!done&&pieces.some(p=>!p.fixed))learn.tried('laser','think.plan',false,'skipped '+(li+1));load(li+1)});
  $q('#lmap').addEventListener('click',()=>{if(view==='map'){view='board';whoosh(false);return}
    if(mode!=='puz'){mode='puz';ui.top.querySelectorAll('[data-lm]').forEach(x=>x.classList.toggle('on',x.dataset.lm==='puz'));load(li)}
    view='map';ghost=null;whoosh(true);ui.hint('Pick a puzzle!',2500)});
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
  function trace(){rays=[];lit=new Set();events=[];traceAt=frame;const all=pieces.flatMap(segs),targets=pieces.filter(p=>p.k==='target');
    for(const L of pieces.filter(p=>p.k==='laser')){const a=L.a*Math.PI/180,cols=L.white?SPEC.map((s,i)=>i):[0];
      for(const ci of cols){const q=[{x:L.i+.5+Math.cos(a)*.4,y:L.j+.5+Math.sin(a)*.4,dx:Math.cos(a),dy:Math.sin(a),inside:null,depth:0,pw:1,d:0}];
        while(q.length){const r=q.pop();if(r.depth>60||r.pw<.1)continue;let best=null,bt=1e9;
          for(const s of all){const t=hitSeg(r.x,r.y,r.dx,r.dy,s);if(t!==null&&t<bt){bt=t;best=s}}
          // crystals
          let tg=null;for(const T of targets){const cx=T.i+.5,cy=T.j+.5,fx=r.x-cx,fy=r.y-cy,b=fx*r.dx+fy*r.dy,c=fx*fx+fy*fy-.09,d=b*b-c;if(d>=0){const t=-b-Math.sqrt(d);if(t>EPS&&t<bt){bt=t;tg=T}}}
          // board edge
          const tb=Math.min(r.dx>0?(COLS-r.x)/r.dx:r.dx<0?-r.x/r.dx:1e9,r.dy>0?(ROWS-r.y)/r.dy:r.dy<0?-r.y/r.dy:1e9);if(tb<bt){bt=tb;best=null;tg=null}
          const nx=r.x+r.dx*bt,ny=r.y+r.dy*bt,d1=r.d+bt;rays.push({x1:r.x,y1:r.y,x2:nx,y2:ny,ci:L.white?ci:-1,pw:r.pw,d0:r.d,d1});
          if(tg){if(tg.col==null||(L.white&&tg.col===ci))lit.add(tg);continue}
          if(!best||best.t==='wall')continue;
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
    showEv();
    /* a crystal that just lit chimes, sparkles and wakes up smiling (once until it goes dark again) */
    for(const t of pieces.filter(p=>p.k==='target')){if(lit.has(t)&&!t.wasLit){t.wasLit=true;t.pop=frame;const r=cv.getBoundingClientRect();chime(pieces.filter(p=>p.k==='target'&&p.wasLit).length+2);plink(1.5);burst(r.left+ox+(t.i+.5)*cs,r.top+oy+(t.j+.5)*cs,18,['#9AF7FF','#fff','#FF7FC8'],5,'star')}else if(!lit.has(t))t.wasLit=false}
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
  const cellAt=(x,y)=>{const i=Math.floor((x-ox)/cs),j=Math.floor((y-oy)/cs);return(i<0||j<0||i>=COLS||j>=ROWS)?null:[i,j]};
  /* two children, one board: each half of the screen keeps its own selected piece, so a second child's finger never
     twists or measures the first child's mirror; `sel` is the piece touched last (keys, wheel and the measure panel) */
  const sideOf=f=>players.active.length<2?0:f.x<(cv.clientWidth||innerWidth)/2?0:1;   /* halves only when two or more children play */
  const select=(f,p)=>{sels.set(sideOf(f),p);sel=p};
  const unSel=p=>{for(const[k,q]of sels)if(q===p)sels.delete(k)};
  function takeBack(p){if(mode==='puz'&&inv[p.k]!=null&&!p.fixed){pieces=pieces.filter(q=>q!==p);inv[p.k]++;invUI();if(sel===p)sel=null;unSel(p);trace();tone(300,.08,'triangle');tone(600,.12,'sine',.08,.04,300);return true}
    if(mode==='free'&&p.k!=='laser'){pieces=pieces.filter(q=>q!==p);if(sel===p)sel=null;unSel(p);trace();return true}return false}
  /* on the map: tap a puzzle to play it; puzzles past the next unsolved one stay locked */
  function mapTap(x,y){if(bonusBox&&x>bonusBox.x&&x<bonusBox.x+bonusBox.w&&y>bonusBox.y&&y<bonusBox.y+bonusBox.h){if(reach>=LEVELS.length){pop();load(Math.max(LEVELS.length,reach))}else{buzz();ui.hint('Solve all the puzzles to open the bonus puzzles!',3000,true)}return}
    const n=nodes.find(n=>Math.hypot(x-n.x,y-n.y)<n.r*1.25);if(!n)return;
    if(n.i>reach){buzz();ui.hint('Solve the puzzle before it to open this one!',3000,true);return}
    pop();load(n.i)}
  const fm=fingers(cv,{down(f){if(view==='map'){mapTap(f.x,f.y);f.data.map=true;return}const c=cellAt(f.x,f.y);
      /* a second finger twists the piece selected on its own half, and only when close to it, so a second child tapping
         elsewhere (or on the other half) never turns the first child's mirror */
      const mine=sels.get(sideOf(f));
      if(fm.size>1&&mine&&pieces.includes(mine)&&canTurn(mine)&&Math.hypot(f.x-(ox+(mine.i+.5)*cs),f.y-(oy+(mine.j+.5)*cs))<cs*2.2){f.data.twist={p:mine,a:Math.atan2(f.y-(oy+(mine.j+.5)*cs),f.x-(ox+(mine.i+.5)*cs)),acc:0};return}
      if(!c)return;const[i,j]=c,p=pieces.find(q=>q.i===i&&q.j===j);
      if(p){if(pick_==='del'&&mode==='free'){takeBack(p);return}select(f,p);f.data.p=p;f.data.moved=false;trace();return}
      if(pick_==='del'||pick_==='none')return;if(mode==='puz'&&!(inv[pick_]>0)){ui.hint('No more of those. Drag one of yours off the board to get it back.');buzz();return}
      const np={k:pick_,i,j,a:pick_==='mirror'||pick_==='split'?45:0,fixed:false,born:frame};pieces.push(np);if(mode==='puz'){inv[pick_]--;invUI()}select(f,np);tone(500,.08,'triangle');tone(1250,.12,'sine',.06,.03);trace();humKick()},
    move(f){if(f.data.map)return;if(f.data.twist){const t=f.data.twist,tp=t.p,a=Math.atan2(f.y-(oy+(tp.j+.5)*cs),f.x-(ox+(tp.i+.5)*cs));let d=a-t.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;t.a=a;t.acc+=d*180/Math.PI;
        const st=STEP(tp.k);while(t.acc>st*.6){t.acc-=st;turn(tp,1)}while(t.acc<-st*.6){t.acc+=st;turn(tp,-1)}return}
      const p=f.data.p;if(!p||(p.fixed&&mode==='puz'))return;if(Math.hypot(f.x-f.sx,f.y-f.sy)>cs*.35)f.data.moved=true;if(!f.data.moved)return;
      const c=cellAt(f.x,f.y);if(!c){if(takeBack(p))f.data.p=null;return}const[i,j]=c;if((i!==p.i||j!==p.j)&&!pieces.some(q=>q.i===i&&q.j===j)){p.i=i;p.j=j;tone(400,.03,'sine',.04);trace();humKick()}},
    up(f){if(f.data.map)return;const p=f.data.p;if(p&&!f.data.moved)turn(p,1)},
    wheel(w){if(view==='map')return;const c=cellAt(w.x,w.y);const p=c&&pieces.find(q=>q.i===c[0]&&q.j===c[1])||sel;if(p){sel=p;turn(p,w.dy>0?1:-1)}}});
  kbPointer(g,cv);
  g.key(e=>{const k=e.key.toLowerCase();if(view==='map')return false;if((k==='q'||k==='e')&&sel){turn(sel,k==='e'?1:-1);return true}
    if((k==='delete'||k==='backspace')&&sel){takeBack(sel);return true}
    const ks=Object.keys(inv);if(/^[1-9]$/.test(k)&&ks[+k-1]){pick_=ks[+k-1];invUI();return true}return false});
  /* the helping hand points at the help ghost, or on the map at the next puzzle */
  g.hint=()=>{const r=cv.getBoundingClientRect();if(view==='map'){const n=nodes.find(n=>n.i===Math.min(reach,LEVELS.length-1));return n?{x:r.left+n.x,y:r.top+n.y}:null}
    if(ghost)return{x:r.left+ox+(ghost.i+.5)*cs,y:r.top+oy+(ghost.j+.5)*cs};return $q('#inv [data-inv]')||null};
  /* ---------- drawing ---------- */
  const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
  function star4(x,y,s){ctx.beginPath();ctx.moveTo(x,y-s);ctx.quadraticCurveTo(x,y,x+s,y);ctx.quadraticCurveTo(x,y,x,y+s);ctx.quadraticCurveTo(x,y,x-s,y);ctx.quadraticCurveTo(x,y,x,y-s);ctx.fill()}
  function drawMedal(x,y,r,kind,label){const C={gold:['#FFE27A','#E5A800'],silver:['#F4F7FC','#A6B2C6'],bronze:['#F7B37A','#B8662B']}[kind];
    ctx.save();ctx.lineJoin='round';ctx.lineWidth=Math.max(2,r*.12);ctx.strokeStyle=INK;
    for(const [s,col] of [[-1,'#E8384F'],[1,'#2F6FE0']]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x+s*r*.15,y-r*.6);ctx.lineTo(x+s*r*.75,y-r*1.7);ctx.lineTo(x+s*r*.25,y-r*1.7);ctx.lineTo(x-s*r*.35,y-r*.7);ctx.closePath();ctx.fill();ctx.stroke()}
    const gr=ctx.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);gr.addColorStop(0,C[0]);gr.addColorStop(1,C[1]);ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();for(let q=0;q<10;q++){const a=-Math.PI/2+q*Math.PI/5,rad=q%2?r*.26:r*.6;ctx.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad)}ctx.closePath();ctx.fill();ctx.lineWidth=Math.max(1.5,r*.06);ctx.stroke();
    if(label){ctx.font=`900 ${Math.round(r*.55)}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=Math.max(3,r*.14);ctx.strokeStyle='#fff';ctx.strokeText(label,x,y+r*1.5);ctx.fillStyle=INK;ctx.fillText(label,x,y+r*1.5)}
    ctx.restore()}
  /* a crystal with a face: asleep when dark, wide awake and smiling (with a little hop) when the light reaches it */
  function drawCrystal(p){const on=lit.has(p),col=p.col==null?'#7BE0FF':SPEC[p.col][0];const age=frame-(p.pop??-999),hop=on&&age<30?Math.sin(age/30*Math.PI)*cs*.12:0;
    const cheer=party_&&frame-party_.t0<150?Math.abs(Math.sin((frame-party_.t0)*.18))*cs*.1:0,s=1+(on&&age<12?(.25*(1-age/12)):0);
    ctx.translate(0,-hop-cheer);ctx.scale(s,s);
    if(on){const gr=ctx.createRadialGradient(0,0,2,0,0,cs*.7);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.globalAlpha=.75+.25*Math.sin(frame*.1);ctx.beginPath();ctx.arc(0,0,cs*.7,0,7);ctx.fill();ctx.globalAlpha=1}
    const R=cs*.34,pts=[[0,-R],[R*.85,-R*.35],[R*.62,R*.7],[-R*.62,R*.7],[-R*.85,-R*.35]];
    ctx.lineJoin='round';ctx.lineWidth=Math.max(2,cs*.05);ctx.strokeStyle=INK;ctx.fillStyle=on?col:p.col==null?'#3E5E86':'rgba(255,255,255,.18)';
    ctx.beginPath();pts.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fill();if(p.col!=null&&!on){ctx.fillStyle=col;ctx.globalAlpha=.45;ctx.fill();ctx.globalAlpha=1}ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.moveTo(0,-R);ctx.lineTo(R*.85,-R*.35);ctx.lineTo(R*.2,-R*.2);ctx.closePath();ctx.fill();
    // face
    const ex=R*.32,ey=R*.05;ctx.fillStyle=INK;ctx.strokeStyle=INK;ctx.lineWidth=Math.max(1.6,cs*.03);ctx.lineCap='round';
    if(on){for(const sx of [-1,1]){ctx.beginPath();ctx.arc(sx*ex,ey,R*.12,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(sx*ex+R*.04,ey-R*.04,R*.045,0,7);ctx.fill();ctx.fillStyle=INK}
      ctx.beginPath();ctx.arc(0,ey+R*.12,R*.24,.15*Math.PI,.85*Math.PI);ctx.stroke();ctx.fillStyle='rgba(255,110,150,.6)';for(const sx of [-1,1]){ctx.beginPath();ctx.arc(sx*R*.55,ey+R*.22,R*.1,0,7);ctx.fill()}}
    else{for(const sx of [-1,1]){ctx.beginPath();ctx.arc(sx*ex,ey,R*.1,.1*Math.PI,.9*Math.PI);ctx.stroke()}ctx.beginPath();ctx.moveTo(-R*.1,ey+R*.3);ctx.lineTo(R*.1,ey+R*.3);ctx.stroke();
      if(mode==='puz'){ctx.font=`900 ${Math.round(cs*.16)}px Nunito,system-ui`;ctx.fillStyle='rgba(255,255,255,'+(.5+.3*Math.sin(frame*.05))+')';ctx.fillText('z',R*.7,-R*.8-Math.sin(frame*.05)*3)}}
    ctx.lineCap='butt'}
  function drawPiece(p){const a=(p.a||0)*Math.PI/180,born=p.born!=null&&frame-p.born<10?.6+.4*(frame-p.born)/10:1;ctx.scale(born,born);ctx.lineJoin='round';
    if(p.k==='laser'){ctx.rotate(a);const glow=.6+.4*Math.sin(frame*.15);ctx.fillStyle='#8F6BE8';ctx.strokeStyle=INK;ctx.lineWidth=Math.max(2,cs*.05);rr(-cs*.42,-cs*.22,cs*.72,cs*.44,cs*.12);ctx.fill();ctx.stroke();
      ctx.fillStyle='#B9A2FF';rr(-cs*.36,-cs*.17,cs*.5,cs*.12,cs*.06);ctx.fill();ctx.fillStyle='#5A3FB0';rr(cs*.22,-cs*.15,cs*.16,cs*.3,cs*.05);ctx.fill();ctx.stroke();
      const lc=p.white?'#fff':'#FF3B3B';ctx.fillStyle=lc;ctx.globalAlpha=glow;ctx.beginPath();ctx.arc(cs*.38,0,cs*.11,0,7);ctx.fill();ctx.globalAlpha=1;ctx.lineWidth=2;ctx.stroke();
      if(p.white){for(let q=0;q<7;q++){ctx.fillStyle=SPEC[q][0];ctx.fillRect(-cs*.3+q*cs*.06,cs*.06,cs*.05,cs*.08)}}}
    if(p.k==='mirror'||p.k==='split'){ctx.rotate(a);const L=cs*.46,T=cs*(p.k==='split'?.09:.12);
      ctx.fillStyle=p.k==='split'?'rgba(150,235,255,.55)':'#7E8BB8';ctx.strokeStyle=INK;ctx.lineWidth=Math.max(2,cs*.045);rr(-L,-T/2,L*2,T,T/2);ctx.fill();ctx.stroke();
      if(p.k==='mirror'){const gr=ctx.createLinearGradient(-L,0,L,0);gr.addColorStop(0,'#E8F0FF');gr.addColorStop(.5,'#FFFFFF');gr.addColorStop(1,'#BFD0F5');ctx.fillStyle=gr;rr(-L+3,-T/2+2,L*2-6,T*.45,T/4);ctx.fill();
        /* a shine that slides along the glass */ const sx=((frame*1.5)%(L*4))-L*2;if(sx>-L&&sx<L){ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(sx,-T/2+2,T*.4,T*.45)}}
      else{ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(-L+4,0);ctx.lineTo(L-4,0);ctx.stroke();ctx.setLineDash([])}}
    if(p.k==='glass'){ctx.rotate(a);const h=cs*.42;ctx.fillStyle='rgba(150,220,255,.25)';ctx.strokeStyle='rgba(205,245,255,.95)';ctx.lineWidth=Math.max(2,cs*.04);rr(-h,-h,h*2,h*2,cs*.06);ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(-h+4,-h+4);ctx.lineTo(-h*.2,-h+4);ctx.lineTo(-h+4,-h*.2);ctx.closePath();ctx.fill()}
    if(p.k==='prism'){ctx.rotate(a);const pts=[0,1,2].map(q=>{const t=(-90+q*120)*Math.PI/180;return[Math.cos(t)*cs*.46,Math.sin(t)*cs*.46]});
      ctx.fillStyle='rgba(210,235,255,.3)';ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(2,cs*.04);ctx.beginPath();pts.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fill();ctx.stroke();
      ctx.globalAlpha=.55;for(let q=0;q<3;q++){ctx.strokeStyle=SPEC[(q*2+Math.floor(frame/20))%7][0];ctx.lineWidth=2;ctx.beginPath();const [x1,y1]=pts[q],[x2,y2]=pts[(q+1)%3];ctx.moveTo(x1*.8,y1*.8);ctx.lineTo(x2*.8,y2*.8);ctx.stroke()}ctx.globalAlpha=1}
    if(p.k==='wall'){const h=cs/2;ctx.fillStyle='#5A4E8C';ctx.strokeStyle=INK;ctx.lineWidth=Math.max(2,cs*.05);rr(-h+2,-h+2,cs-4,cs-4,cs*.1);ctx.fill();ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-h+5,0);ctx.lineTo(h-5,0);ctx.moveTo(0,-h+5);ctx.lineTo(0,0);ctx.moveTo(-h*.4,0);ctx.lineTo(-h*.4,h-5);ctx.moveTo(h*.5,0);ctx.lineTo(h*.5,h-5);ctx.stroke();
      ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(-h+4,h*.55,cs-8,h*.35)}
    if(p.k==='target')drawCrystal(p)}
  function drawBoard(){const W=dims.w,H=dims.h;
    const bg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.1,W/2,H/2,Math.max(W,H)*.75);bg.addColorStop(0,'#1E1850');bg.addColorStop(1,'#0B0920');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){ctx.fillStyle=(i+j)%2?'#1A1544':'#201A52';rr(ox+i*cs+1,oy+j*cs+1,cs-2,cs-2,cs*.12);ctx.fill()}
    // help ghost: where the next piece goes and which way it faces
    if(ghost){const gx=ox+(ghost.i+.5)*cs,gy=oy+(ghost.j+.5)*cs,pul=.5+.5*Math.sin((frame-ghost.t0)*.15);ctx.save();ctx.strokeStyle=`rgba(255,226,61,${.5+.5*pul})`;ctx.lineWidth=4;rr(gx-cs/2+3,gy-cs/2+3,cs-6,cs-6,cs*.14);ctx.stroke();
      ctx.translate(gx,gy);ctx.globalAlpha=.35+.25*pul;drawPiece({k:ghost.k,a:ghost.a});ctx.restore()}
    // beams: grow out of the laser, glow in three layers, sparkles flow along them
    ctx.globalCompositeOperation='lighter';ctx.lineCap='round';const reveal=(frame-traceAt)*1.6+1.5,rainbow=party_&&frame-party_.t0<90;
    for(const r of rays){if(r.d0>reveal)continue;const f=Math.min(1,(reveal-r.d0)/Math.max(1e-6,r.d1-r.d0));let col=r.ci<0?'#FF3B3B':SPEC[r.ci][0];
      if(rainbow&&r.ci<0)col=SPEC[Math.floor((frame/4+r.d0*2))%7][0];
      const x1=ox+r.x1*cs,y1=oy+r.y1*cs,x2=ox+(r.x1+(r.x2-r.x1)*f)*cs,y2=oy+(r.y1+(r.y2-r.y1)*f)*cs,wob=1+.08*Math.sin(frame*.3+r.d0);
      ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
      ctx.globalAlpha=.16*r.pw;ctx.lineWidth=cs*.34*wob;ctx.stroke();ctx.globalAlpha=.35*r.pw;ctx.lineWidth=cs*.14;ctx.stroke();ctx.globalAlpha=.95*r.pw;ctx.lineWidth=Math.max(2,cs*.05);ctx.stroke();
      if(r.ci<=0||r.ci===3){ctx.strokeStyle='#fff';ctx.globalAlpha=.6*r.pw;ctx.lineWidth=Math.max(1,cs*.018);ctx.stroke()}
      /* sparkles drift along the light, the way it travels */
      if(r.ci<=0||r.ci===3){const len=Math.hypot(r.x2-r.x1,r.y2-r.y1)*f,ux=(r.x2-r.x1)/(len/f||1),uy=(r.y2-r.y1)/(len/f||1);ctx.fillStyle='#fff';
        for(let s=((frame*.06+r.d0)%.9+.9)%.9;s<len;s+=.9){const tw=.5+.5*Math.sin(frame*.25+s*7);ctx.globalAlpha=(.4+.6*tw)*r.pw;star4(ox+(r.x1+ux*s)*cs,oy+(r.y1+uy*s)*cs,cs*(.04+.05*tw))}}}
    // sparks that fly off each bounce
    if(frame%5===0&&sparks.length<160)for(const e of events)if(e.type==='reflect'&&e.x!=null)sparks.push({x:e.x,y:e.y,vx:(Math.random()-.5)*.06,vy:(Math.random()-.5)*.06,life:28,c:'#FFF4B0'});
    for(let k=sparks.length-1;k>=0;k--){const s=sparks[k];s.x+=s.vx;s.y+=s.vy;s.life--;if(s.life<=0){sparks.splice(k,1);continue}ctx.globalAlpha=s.life/28;ctx.fillStyle=s.c;star4(ox+s.x*cs,oy+s.y*cs,cs*.05)}
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.lineCap='butt';
    for(const p of pieces){const cx=ox+(p.i+.5)*cs,cy=oy+(p.j+.5)*cs;ctx.save();ctx.translate(cx,cy);drawPiece(p);ctx.restore();ctx.save();ctx.translate(cx,cy);
      if(!p.fixed&&mode==='puz'){ctx.strokeStyle='rgba(255,200,61,.6)';ctx.setLineDash([4,4]);ctx.lineWidth=2;ctx.strokeRect(-cs/2+3,-cs/2+3,cs-6,cs-6);ctx.setLineDash([])}
      if(sel===p||[...sels.values()].includes(p)){ctx.strokeStyle='#FFC83D';ctx.lineWidth=3;rr(-cs/2+1,-cs/2+1,cs-2,cs-2,cs*.12);ctx.stroke()}
      ctx.restore()}
    // the world's name when a new world starts
    if(banner&&frame-banner.t0<150){const w=WORLDS[banner.w],t=frame-banner.t0,al=Math.min(1,t/15,(150-t)/20);ctx.save();ctx.globalAlpha=al;const txt=`${w.icon} ${w.name}`;
      ctx.font=`900 ${Math.round(cs*.6)}px Baloo2,Nunito,system-ui`;const tw=ctx.measureText(txt).width+cs;const gr=ctx.createLinearGradient(W/2-tw/2,0,W/2+tw/2,0);gr.addColorStop(0,w.sky[0]);gr.addColorStop(1,w.sky[1]);
      ctx.fillStyle=gr;ctx.strokeStyle=INK;ctx.lineWidth=4;rr(W/2-tw/2,H*.42-cs*.55,tw,cs*1.1,cs*.55);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,W/2,H*.42+2);ctx.restore()}
    // the medal drops in when the puzzle is solved
    if(party_&&frame-party_.t0<160){const t=frame-party_.t0,drop=Math.min(1,t/22),bounce=t<22?0:Math.sin((t-22)*.35)*Math.exp(-(t-22)/14)*cs*.3,al=Math.min(1,(160-t)/20);
      ctx.save();ctx.globalAlpha=al;ctx.fillStyle='rgba(11,9,32,.35)';ctx.fillRect(0,0,W,H);
      const r=Math.min(cs*1.1,Math.min(W,H)*.16),y=-r*2+(H*.45+r*2)*(1-Math.pow(1-drop,3))-bounce;
      ctx.translate(W/2,y);ctx.rotate(Math.sin(t*.12)*.12*(1-drop*.6));
      ctx.globalCompositeOperation='lighter';for(let q=0;q<12;q++){const a=q*Math.PI/6+t*.02;ctx.fillStyle='rgba(255,230,120,.18)';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r*2.6,a,a+.18);ctx.closePath();ctx.fill()}ctx.globalCompositeOperation='source-over';
      drawMedal(0,0,r,party_.medal,party_.medal==='gold'?'Gold!':party_.medal==='silver'?'Silver!':'Bronze!');ctx.restore()}}
  /* the world map: four painted worlds, a dotted path through 24 puzzle stops, each with its medal */
  function drawMap(){const W=dims.w,H=dims.h,land=W>=H*.9,cols=land?6:3,rpw=6/cols,bandH=H/WORLDS.length;nodes=[];
    WORLDS.forEach((w,b)=>{const y0=b*bandH,gr=ctx.createLinearGradient(0,y0,0,y0+bandH);gr.addColorStop(0,w.sky[0]);gr.addColorStop(1,w.sky[1]);ctx.fillStyle=gr;ctx.fillRect(0,y0,W,bandH+1);
      ctx.save();ctx.beginPath();ctx.rect(0,y0,W,bandH);ctx.clip();ctx.globalAlpha=.25;ctx.fillStyle='#fff';
      for(let q=0;q<14;q++){const x=((q*137+b*61)%100)/100*W,y=y0+((q*53+b*29)%100)/100*bandH,s=Math.min(W,H)*.012+((q*7)%5);
        if(b===0){ctx.beginPath();for(let k=0;k<5;k++){ctx.arc(x+Math.cos(k*1.26)*s,y+Math.sin(k*1.26)*s,s*.7,0,7)}ctx.fill()}
        else if(b===1){ctx.beginPath();ctx.moveTo(x,y-s*2);ctx.lineTo(x+s,y);ctx.lineTo(x,y+s*.6);ctx.lineTo(x-s,y);ctx.closePath();ctx.fill()}
        else if(b===2){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,s*1.4,Math.PI*1.1,Math.PI*1.9);ctx.arc(x+s*2.6,y,s*1.4,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}
        else{ctx.lineWidth=3;for(let k=0;k<4;k++){ctx.strokeStyle=SPEC[k*2][0];ctx.beginPath();ctx.arc(x,y+s*3,s*3-k*3,Math.PI,0);ctx.stroke()}}}
      ctx.restore();ctx.fillStyle='rgba(29,24,66,.55)';const lab=`${w.icon} ${w.name}`;ctx.font=`900 ${Math.round(Math.max(14,Math.min(22,bandH*.16)))}px Nunito,system-ui`;
      const tw=ctx.measureText(lab).width+18;rr(8,y0+6,tw,Math.max(24,Math.min(32,bandH*.22)),12);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(lab,17,y0+6+Math.max(12,Math.min(16,bandH*.11)));
      for(let k=0;k<6;k++){const i=b*6+k,row=Math.floor(k/cols),gRow=b*rpw+row;let c=k%cols;if(gRow%2)c=cols-1-c;
        const top=y0+Math.max(30,bandH*.2),hh=bandH-Math.max(30,bandH*.2);nodes.push({i,x:W*(c+.5)/cols,y:top+hh*(row+.5)/rpw,r:Math.max(20,Math.min(W/cols*.24,hh/rpw*.32))})}});
    // the path
    ctx.save();ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=5;ctx.setLineDash([2,12]);ctx.lineCap='round';ctx.beginPath();nodes.forEach((n,k)=>k?ctx.lineTo(n.x,n.y):ctx.moveTo(n.x,n.y));ctx.stroke();ctx.restore();
    for(const n of nodes){const m=medalOf(n.i),open=n.i<=reach,cur=n.i===li,bob=cur?Math.sin(frame*.1)*3:0;ctx.save();ctx.translate(0,bob);
      if(cur){ctx.fillStyle='rgba(255,226,61,.45)';ctx.beginPath();ctx.arc(n.x,n.y,n.r*1.35+Math.sin(frame*.1)*2,0,7);ctx.fill()}
      ctx.fillStyle=open?'#fff':'#9C98B8';ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,7);ctx.fill();ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';
      if(open){ctx.fillStyle=INK;ctx.font=`900 ${Math.round(n.r*.85)}px Nunito,system-ui`;ctx.fillText(String(n.i+1),n.x,n.y+1)}else{ctx.font=`${Math.round(n.r*.8)}px system-ui`;ctx.fillText('🔒',n.x,n.y+1)}
      if(m)drawMedal(n.x+n.r*.75,n.y+n.r*.7,n.r*.42,m);ctx.restore()}
    // bonus: made-up puzzles after the last world
    const bw=Math.min(W*.42,220),bh=Math.max(40,Math.min(52,H*.08));bonusBox={x:W-bw-10,y:H-bh-8,w:bw,h:bh};const bOpen=reach>=LEVELS.length;
    ctx.fillStyle=bOpen?'#FFE23D':'rgba(255,255,255,.55)';ctx.strokeStyle=INK;ctx.lineWidth=3;rr(bonusBox.x,bonusBox.y,bw,bh,bh/2);ctx.fill();ctx.stroke();
    ctx.fillStyle=INK;ctx.font=`900 ${Math.round(bh*.38)}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bOpen?'✨ Bonus puzzles':'🔒 Bonus puzzles',bonusBox.x+bw/2,bonusBox.y+bh/2+1)}
  function draw(){ctx.setTransform(dims.d,0,0,dims.d,0,0);if(view==='map'){drawMap();return}drawBoard()}
  function resize(){dims=fitCanvas(cv);layout()}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  /* angle in = angle out: on the mirror you last touched, a dashed line straight out of the mirror and the two equal angles */
  /* the angles show on every child's selected mirror, not only the last one touched */
  function drawAngles(){if(view==='map')return;for(const p of new Set([sel,...sels.values()]))anglesOf(p)}
  function anglesOf(p){if(!p||(p.k!=='mirror'&&p.k!=='split'))return;const seen=new Set();
    for(const e of events){if(e.type!=='reflect'||e.p!==p||e.x==null)continue;const key=Math.round(e.x*20)+','+Math.round(e.y*20);if(seen.has(key))continue;seen.add(key);
      const hx=ox+e.x*cs,hy=oy+e.y*cs,dd=e.dx*e.Nx+e.dy*e.Ny,rx=e.dx-2*dd*e.Nx,ry=e.dy-2*dd*e.Ny,L=cs*.62;
      ctx.save();ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+e.Nx*L,hy+e.Ny*L);ctx.stroke();ctx.setLineDash([]);
      const lab=(vx,vy)=>{const m=Math.hypot(vx,vy)||1,x=hx+vx/m*cs*.5,y=hy+vy/m*cs*.5,t=Math.round(e.in)+'°';ctx.font='900 13px Nunito,system-ui';const w=ctx.measureText(t).width+10;
        ctx.fillStyle='rgba(255,200,61,.95)';ctx.beginPath();ctx.roundRect(x-w/2,y-10,w,20,8);ctx.fill();ctx.fillStyle=INK;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y+1)};
      lab(-e.dx+e.Nx,-e.dy+e.Ny);lab(rx+e.Nx,ry+e.Ny);ctx.restore()}}
  layout();load(learn.spot('laser'));
  g.loop(()=>{frame++;draw();drawAngles();
    /* the hum fades a moment after the light stops moving, and switches off after a few seconds of quiet */
    if(hum.gn){const idle=frame-hum.last;if(idle>16&&!hum.quiet){try{hum.gn.gain.setTargetAtTime(0,actx.currentTime,.15)}catch(e){}hum.quiet=true}if(idle>300)humStop()}});
  GAMES.laser._debug={get rays(){return rays},get pieces(){return pieces},trace,get lit(){return lit},load,get events(){return events},add(k,i,j,a){pieces.push({k,i,j,a,fixed:false});if(inv[k])inv[k]--;trace()},setMode(m){mode=m;m==='puz'?load(li):free()},
    LEVELS,get view(){return view},get level(){return L},get li(){return li},medalOf,get reach(){return reach},get nodes(){return nodes},mapTap,get party(){return party_}};
}});
