/* ============================================================
   BRIDGE BUILDER — trusses, stress and why triangles win
   ============================================================ */
defineGame('bridge',{
init(stage,g){
  /* gap in grid squares, truck mass in tonnes */
  const LEVELS=[{cells:5,load:1,budget:900},{cells:7,load:1,budget:1200},{cells:8,load:1.6,budget:1500},{cells:9,load:2.2,budget:1700},{cells:10,load:3,budget:2000}];
  /* After level 5, levels keep coming: the gap grows to 11 squares and the truck to 4 tonnes, with more money to spend. */
  const lvAt=i=>i<LEVELS.length?LEVELS[i]:{cells:Math.min(11,10+((i-LEVELS.length)>>1)),load:Math.min(4,3+.25*(i-LEVELS.length+1)),budget:2000+250*(i-LEVELS.length+1)};
  /* EA: how hard a beam resists stretching or squashing (in truck-tonnes per unit of strain); lim: the strain where it
     snaps; rho: its own weight per grid square. Steel is twice as stiff and much stronger than wood, and costs more. */
  const MATS={wood:{n:'Wood',c:'#C98B4F',cost:1,EA:500,lim:.0042,rho:.004},steel:{n:'Steel',c:'#8A9BC2',cost:2.2,EA:1000,lim:.01,rho:.01},road:{n:'Road',c:'#3B3770',cost:1.5,EA:500,lim:.0055,rho:.008}};
  let peak=0,li=0,mat='road',nodes=[],beams=[],running=false,truck=null,frame=0,result=null,maxStress=0,spent=0,grid=40,ground=0,L;const drags=new Set();
  /* a tapped dot waiting for the beam's other end: one per half of the screen, so two children tapping at once each build their own beam */
  const nowKey=()=>{const a=typeof players==='object'&&players.active;return'wb-bridge-now-'+(a&&a.length?a[0].id:'guest')};
  const pends=new Map(),sideOf=f=>f.x<(cv.clientWidth||innerWidth)/2?0:1;
  const ui=labShell(stage,{label:'Bridge site',top:`${chips('bm',Object.entries(MATS).map(([k,m])=>[k,`${k==='road'?'🛣️':k==='wood'?'🪵':'🔩'} ${m.n}`]),'road')}<button class="opt" data-bm="erase">🧽 Erase</button><span class="sep"></span><span class="lvl" id="lv"></span>
    <button class="pbtn go small" id="go">🚚 Test it!</button><button class="pbtn small" id="stop">✋ Stop</button><button class="pbtn small" id="undo">↩ Undo</button><button class="pbtn small" id="clr">🧹 Clear</button><button class="pbtn small" id="nx">➜ Next</button>`,panel:'<div id="pn"></div>'});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  /* The gap is measured in grid squares when a level starts. Rotating the tablet or opening an info tab only rescales
     the picture: the bridge the child built keeps its shape (it used to be wiped). */
  let cells=0,cur=null;
  /* just hard enough (learn.level('create.design'), a staircase: up after three trucks across in a row, down after two
     that fall): the level number only goes up, but a child the game has seen struggle gets a shorter gap and a lighter
     truck (down to 0.7 of it), and one who keeps building bridges that hold gets one more square of gap and a heavier
     truck on the five first levels. Worked out once when a level starts, so it never changes under a bridge. */
  let fixedLv=false;  /* test hook: the levels as written, without adapting */
  function adapt(i,c){const b=lvAt(i),ez=fixedLv?2:learn.level('create.design',6),up=ez>=4&&i<LEVELS.length?1:0;
    return{cells:c>0?c:clamp(b.cells-(ez<2?2-ez:0)+up,4,11),load:+(b.load*[.7,.85,1,1,1.15,1.15,1.2][ez]).toFixed(2),budget:b.budget+150*up}}
  function geo(keep){const W=dims.w,H=dims.h,lv=cur||lvAt(li);const g0=Math.max(26,Math.round(Math.min(W,H)/13));
    if(!keep||!cells)cells=lv.cells;
    grid=Math.max(12,Math.min(g0,Math.floor(W/(cells+4)),Math.floor(H*.62/7)));ground=Math.round(H*.62/grid)*grid;
    const gw=cells*grid;L={x0:Math.round((W/2-gw/2)/grid)*grid,x1:0,W,H,lv};L.x1=L.x0+gw}
  /* forces, speeds and limits are in grid squares, so the same bridge behaves the same on every screen size */
  const PS=()=>grid/40;
  function load(i,c){li=i;pends.clear();cells=0;cur=adapt(i,c);geo();running=false;truck=null;result=null;
    nodes=[{x:L.x0,y:ground,fixed:true},{x:L.x1,y:ground,fixed:true},{x:L.x0,y:ground+grid*2,fixed:true},{x:L.x1,y:ground+grid*2,fixed:true}];beams=[];reset();
    stage.querySelector('#lv').textContent=`Level ${li+1}`;info()}
  function reset(){for(const n of nodes){n.ox??=n.x;n.oy??=n.y;n.x=n.ox;n.y=n.oy;n.px=n.x;n.py=n.y;n.ux=n.uy=n.vx=n.vy=0}for(const b of beams){b.broken=false;b.s=0}truck=null;running=false;result=null;maxStress=0;falling=false}
  const cost=b=>Math.hypot(b.a.ox-b.b.ox,b.a.oy-b.b.oy)/grid*10*MATS[b.m].cost;
  function info(){spent=beams.reduce((s,b)=>s+cost(b),0);const lv=L.lv,tri=countTris();const sel=beams.find(b=>b.sel);
    patchPanel(panel.querySelector('#pn'),`<div class="fx big ${spent>lv.budget?'':'hot'}"><span class="tag">Budget</span><div class="row"><span class="num" style="color:${spent>lv.budget?'#E8384F':'#1FA463'}">$${Math.round(spent)}</span> of $${lv.budget}</div></div>
      <div class="fx"><span class="tag">Stress in a beam</span><div class="row">${V('σ','#E8384F')} = ${frac(V('F','#FF8A2B'),V('A','#2F6FE0'))}</div><div class="row note">force spread over the beam. Too much and it snaps!</div>
        <div class="row"><span class="num" style="color:#E8384F">${running?Math.round(maxStress*100):0}%</span> of its breaking point, worst beam right now</div><div class="row note">Bends are drawn ${AMP}× bigger so you can see them.</div></div>
      <div class="fx"><span class="tag">Triangles</span><div class="row"><span class="num">${tri}</span> triangles in your bridge</div><div class="row note">A triangle cannot change shape without a side changing length. A square can squish flat!</div></div>
      <div class="fx"><span class="tag">Weight of the truck</span><div class="row">${V('W','#9A5BFF')} = ${V('m','#9A5BFF')} × ${V('g','#9A5BFF')} = ${fmt(lv.load*1000,0)} × 9.8 = <span class="num">${fmt(lv.load*9800,0)}</span> N</div></div>
      <div class="fx"><span class="tag">Colors</span><div class="row"><span style="color:#2F6FE0">■ blue = squeezed</span> &nbsp; <span style="color:#E8384F">■ red = stretched</span></div></div>
      <p class="note">Drag from a dot to make a beam. The truck drives on Road pieces only.</p>`)}
  const triFlash=[];
  function trisList(){const adj=new Map(),out=[];for(const b of beams){if(b.broken)continue;(adj.get(b.a)||adj.set(b.a,new Set()).get(b.a)).add(b.b);(adj.get(b.b)||adj.set(b.b,new Set()).get(b.b)).add(b.a)}
    const seen=new Set();for(const b of beams){if(b.broken)continue;for(const n of adj.get(b.a))if(adj.get(b.b).has(n)){const T=[b.a,b.b,n],k=T.map(q=>nodes.indexOf(q)).sort((x,y)=>x-y).join(',');if(!seen.has(k)){seen.add(k);out.push(T)}}}return out}
  function countTris(){let c=0;const adj=new Map();for(const b of beams){(adj.get(b.a)||adj.set(b.a,new Set()).get(b.a)).add(b.b);(adj.get(b.b)||adj.set(b.b,new Set()).get(b.b)).add(b.a)}
    for(const b of beams){const A=adj.get(b.a),B=adj.get(b.b);for(const n of A)if(B.has(n))c++}return c/3}
  bindChips(ui.top,'bm',k=>{mat=k});
  stage.querySelector('#go').addEventListener('click',()=>{if(running)return;if(spent>L.lv.budget){buzz();ui.hint('Over budget! Remove some beams.');return}reset();running=true;truck={x:Math.max(-grid*1.5,L.x0-grid*5),v:0,on:false};noise(.8,150,.6,.15,0,300);askHold()});
  /* Predict, then see: while the truck drives up, a bubble asks "will it hold? 👍 👎". It never stops the test; a guess
     made before the end is checked against what happens. */
  let guess=null;const gEl=document.createElement('div');gEl.className='brg-guess';gEl.hidden=true;ui.area.appendChild(gEl);
  gEl.innerHTML='<span class="brg-q">🚚❓</span><button class="brg-gb" data-g="yes" aria-label="It will hold">👍</button><button class="brg-gb" data-g="no" aria-label="It will break">👎</button>';
  function askHold(){guess=null;gEl.hidden=false;learn.say('Will it hold?')}
  gEl.addEventListener('click',e=>{const b=e.target.closest('.brg-gb');if(!b)return;guess=b.dataset.g;gEl.hidden=true;tone(700,.08,'triangle')});
  ['pointerdown','touchstart'].forEach(t=>gEl.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  function judge(held){gEl.hidden=true;if(!guess)return;const right=(guess==='yes')===held;guess=null;learn.tried('bridge','think.predict',right);
    if(right)g.later(()=>{const r=ui.cv.getBoundingClientRect();floaty(stage,r.left+r.width/2,r.top+60,'🎯');learn.say(held?'You called it! It held.':'You called it! Now make it stronger.')},900)}
  stage.querySelector('#stop').addEventListener('click',()=>{reset();info()});
  stage.querySelector('#clr').addEventListener('click',()=>{load(li);whoosh(false);saveNow()});
  function undo(){if(running){reset()}const b=beams.pop();if(!b){buzz();return}nodes=nodes.filter(n=>n.fixed||beams.some(q=>q.a===n||q.b===n));tone(380,.08,'triangle');info();saveNow()}
  stage.querySelector('#undo').addEventListener('click',undo);
  stage.querySelector('#nx').addEventListener('click',()=>load(li+1));
  const snap=(x,y)=>[Math.round(x/grid)*grid,Math.round(y/grid)*grid];
  const nodeAt=(x,y)=>nodes.find(n=>Math.hypot(n.ox-x,n.oy-y)<grid*.4);
  fingers(cv,{/* the tool stays with the finger that started the stroke (two children, one screen) */
    keep:{get:()=>mat,set:v=>{mat=v}},down(f){if(running){reset();info()}if(mat==='erase'){erase(f.x,f.y);return}/* a dot catches any finger within 24 px (a 48 px target), whatever the grid size on a small phone */
    let n0=null,bd=Math.max(24,grid*.55);for(const q of nodes){const d=Math.hypot(q.ox-f.x,q.oy-f.y);if(d<bd){bd=d;n0=q}}
    const[x,y]=n0?[n0.ox,n0.oy]:snap(f.x,f.y);let n=n0||nodeAt(x,y);if(n)sfxClick();if(!n&&!nearBuilt(x,y)&&!pends.has(sideOf(f))){ui.hint('Start from a dot on the cliff or on your bridge.');return}f.data.d={from:n||null,x:f.x,y:f.y,sx:x,sy:y};drags.add(f.data.d)},
    move(f){if(mat==='erase'){erase(f.x,f.y);return}const d=f.data.d;if(d){d.x=f.x;d.y=f.y}},
    up(f){const dragN=f.data.d;if(!dragN)return;drags.delete(dragN);const[x,y]=snap(f.x,f.y);
      /* tap a dot, then tap where the beam should end: builds it without dragging */
      if(x===dragN.sx&&y===dragN.sy){const sd=sideOf(f),p=pends.get(sd);if(p&&!(p.ox===x&&p.oy===y)){pends.delete(sd);addBeam(p,x,y)}else{const np=dragN.from&&p!==dragN.from?dragN.from:null;if(np){pends.set(sd,np);tone(880,.05,'sine',.08)}else pends.delete(sd)}return}
      pends.delete(sideOf(f));if(!dragN.from)return;addBeam(dragN.from,x,y)}});
  function addBeam(a,x,y){learn.played('bridge','create.design');if(x===a.ox&&y===a.oy)return;const len=Math.hypot(x-a.ox,y-a.oy)/grid;
      if(len>4.3){buzz();ui.hint('That beam is too long. Beams can be at most 4 squares.');return}if(y>ground+grid*2.1&&!(nodeAt(x,y)?.fixed)){ui.hint('That is underground!');return}
      const b2=nodeAt(x,y)||mk(x,y);if(beams.some(b=>(b.a===a&&b.b===b2)||(b.a===b2&&b.b===a)))return;const t0=countTris();beams.push({a,b:b2,m:mat,rest:Math.hypot(b2.ox-a.ox,b2.oy-a.oy),s:0,born:performance.now()});
      placeSound(mat);rings.push({x:a.ox,y:a.oy,t:0},{x:b2.ox,y:b2.oy,t:6});info();saveNow();
      /* a new triangle: it lights up, chimes and is counted (triangles keep their shape, that is the lesson) */
      if(countTris()>t0){const T=trisList().find(t=>t.includes(a)&&t.includes(b2));if(T){const r=cv.getBoundingClientRect(),cx=(T[0].ox+T[1].ox+T[2].ox)/3,cy=(T[0].oy+T[1].oy+T[2].oy)/3;
        triFlash.push({T,t:0});chime(Math.min(10,countTris()+1));burst(r.left+cx,r.top+cy,16,['#FFC83D','#fff','#24C786'],5,'star');floaty(stage,r.left+cx,r.top+cy-30,`▲ ${countTris()}`);learn.saw('bridge','math.shapes','triangle')}}}
  function mk(x,y){const n={x,y,ox:x,oy:y,px:x,py:y,ux:0,uy:0,vx:0,vy:0};nodes.push(n);return n}
  const nearBuilt=(x,y)=>!!nodeAt(x,y);
  function erase(x,y){const before=beams.length;beams=beams.filter(b=>{const ax=b.a.ox,ay=b.a.oy,bx=b.b.ox,by=b.b.oy,l2=(bx-ax)**2+(by-ay)**2,t=clamp(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/l2,0,1);return Math.hypot(x-(ax+(bx-ax)*t),y-(ay+(by-ay)*t))>10});
    nodes=nodes.filter(n=>n.fixed||beams.some(b=>b.a===n||b.b===n));if(beams.length<before){noise(.1,1500,1,.08);info();saveNow()}}
  /* ---------- physics: a pin-jointed truss ----------
     Every beam is a spring along its length with real stiffness (EA). Each frame the truss settles under the truck's
     weight and its own weight (dynamic relaxation, warm-started from the last frame), using exact beam lengths, so a
     road with nothing holding its joints up has to sag and stretch like a rope, while triangles carry the load with
     tiny stretches. A beam snaps when its strain passes its material's limit. Distances are in grid squares and
     forces in truck-tonnes, so the result is the same on every screen. Bends are tiny, so they are drawn bigger. */
  let falling=false;const AMP=20;
  const restOf=n=>[(n.ox-L.x0)/grid,(n.oy-ground)/grid];
  function wheelLoads(){const out=[];if(!truck||!truck.wb)return out;for(const s of truck.wb)if(s&&s.b&&!s.b.broken)out.push([s.b,s.t,L.lv.load/2]);return out}
  function settle(iter){const live=beams.filter(b=>!b.broken);
    for(const n of nodes){n.kk=0;n.lx=0;n.ly=0;[n.rx,n.ry]=restOf(n);n.ux??=0;n.uy??=0;n.vx??=0;n.vy??=0}
    for(const b of live){const M=MATS[b.m];b.r=b.rest/grid;const k=M.EA/b.r;b.a.kk+=k;b.b.kk+=k;const w=M.rho*b.r/2;b.a.ly+=w;b.b.ly+=w}
    for(const [b,t,w] of wheelLoads()){b.a.ly+=w*(1-t);b.b.ly+=w*t}
    for(let it=0;it<iter;it++){
      for(const n of nodes){n.fx=n.lx;n.fy=n.ly}
      for(const b of live){const A=b.a,B=b.b,dx=B.rx+B.ux-A.rx-A.ux,dy=B.ry+B.uy-A.ry-A.uy,d=Math.hypot(dx,dy)||1e-9,e=(d-b.r)/b.r,T=MATS[b.m].EA*e;
        A.fx+=T*dx/d;A.fy+=T*dy/d;B.fx-=T*dx/d;B.fy-=T*dy/d}
      for(const n of nodes){if(n.fixed||!n.kk)continue;n.vx=n.vx*.9+n.fx/n.kk;n.vy=n.vy*.9+n.fy/n.kk;
        /* a joint with nothing holding it up can only fall so far per step, so a broken bridge comes down, it does not explode */
        const sp=Math.hypot(n.vx,n.vy);if(sp>.05){n.vx*=.05/sp;n.vy*=.05/sp}n.ux+=n.vx;n.uy+=n.vy}}
    maxStress=0;let worst=null,wr=1;
    for(const b of live){const A=b.a,B=b.b,d=Math.hypot(B.rx+B.ux-A.rx-A.ux,B.ry+B.uy-A.ry-A.uy),e=(d-b.r)/b.r,r=Math.abs(e)/MATS[b.m].lim;b.s=e;peak=Math.max(peak,Math.abs(e));maxStress=Math.max(maxStress,r);if(r>wr){wr=r;worst=b}}
    if(worst&&!window.__nobreak){worst.broken=true;snapPieces(worst);noise(.3,worst.m==='steel'?2500:700,1.2,.35);tone(worst.m==='steel'?300:120,.25,'square',.06);shakeEl(cv)}
    /* where to draw each joint: small bends magnified so you can see them, big movements shown as they are */
    for(const n of nodes){const u=Math.hypot(n.ux,n.uy),k=u>1e-9?Math.min(AMP*u,Math.max(.5,u))/u:0;n.x=L.x0+(n.rx+n.ux*k)*grid;n.y=ground+(n.ry+n.uy*k)*grid}}
  /* how far the road really sank under a wheel (grid squares) */
  function sinkAt(s){if(!s||!s.b)return null;const{b,t}=s;return b.a.uy*(1-t)+b.b.uy*t}
  /* after a failure the pieces fall for real (gravity and rigid beams), from where the analysis left them */
  function fall(){const G=.25*PS(),sub=10;
    for(let s=0;s<sub;s++){
      for(const n of nodes){if(n.fixed)continue;const vx=(n.x-n.px)*.995,vy=(n.y-n.py)*.995;n.px=n.x;n.py=n.y;n.x+=vx;n.y+=vy+G/sub*.6}
      for(let it=0;it<3;it++)for(const b of beams){if(b.broken)continue;const dx=b.b.x-b.a.x,dy=b.b.y-b.a.y,d=Math.hypot(dx,dy)||1,diff=(d-b.rest)/d,k=.45;
        const ia=b.a.fixed?0:1,ib=b.b.fixed?0:1,sw=ia+ib;if(!sw)continue;b.a.x+=dx*diff*k*ia/sw*2;b.a.y+=dy*diff*k*ia/sw*2;b.b.x-=dx*diff*k*ib/sw*2;b.b.y-=dy*diff*k*ib/sw*2}}
    for(const n of nodes)if(!n.fixed&&n.y>ground+grid*8){n.y=ground+grid*8;n.py=n.y}}
  function sim(){if(falling){fall();return}settle(160)}
  /* The truck drives along the surface it is on, like a real truck: the ground, then a road piece that joins it, then the
     next. It used to jump onto whichever road was highest above it, so a road floating three squares above the ground
     still carried it across. Now a road has to meet the ground (or the road before it) at the same height, can't be
     steeper than a truck can climb, and a road that ends in mid-air drops the truck. */
  const STEP=.45,MAXSLOPE=Math.tan(35*Math.PI/180);
  function surfaces(x){const out=[];if(x<=L.x0||x>=L.x1)out.push({y:ground,b:null});
    for(const b of beams){if(b.broken||b.m!=='road')continue;const x0=Math.min(b.a.x,b.b.x),x1=Math.max(b.a.x,b.b.x);
      if(x>=x0&&x<=x1&&x1>x0){const t=(x-b.a.x)/(b.b.x-b.a.x);out.push({b,t,y:b.a.y+(b.b.y-b.a.y)*t})}}
    return out}
  const steep=b=>b&&Math.abs(b.b.oy-b.a.oy)>MAXSLOPE*Math.abs(b.b.ox-b.a.ox);
  function wheel(i,x){const prev=truck.wy[i],all=surfaces(x);let best=null;
    for(const s of all){const d=Math.abs(s.y-prev);if(d<=grid*STEP&&(!best||d<Math.abs(best.y-prev)))best=s}
    if(best){truck.wy[i]=best.y;truck.wb[i]=best;return 'ok'}
    truck.wb[i]=null;
    if(all.some(s=>s.y<prev-grid*STEP))return 'wall';                     // something to climb, but it is a cliff
    const below=all.filter(s=>s.y>prev).sort((a,b)=>a.y-b.y)[0];
    if(below&&x>L.x0&&x<L.x1)return 'drop';
    return below?'crash':'drop'}
  function failTruck(msg){learn.tried('bridge','create.design',false);judge(false);result='fail';falling=true;if(truck){truck.vy=0;truck.drop=truck.x>L.x0+grid*.3&&truck.x<L.x1-grid*.3}for(const n of nodes){n.px=n.x;n.py=n.y}
    ui.hint(msg,4500);buzz();g.later(()=>{if(result==='fail'){reset();info()}},2500)}
  function driveTruck(){if(!truck||result)return;if(!truck.wy){truck.wy=[ground,ground];truck.wb=[null,null]}
    truck.v=Math.min(truck.v+.05*PS(),2.2*PS());truck.x+=truck.v;
    const st=[wheel(0,truck.x-grid*.9),wheel(1,truck.x+grid*.9)];
    if(st.includes('wall')){truck.x-=truck.v;return failTruck('Bump! The road has to start at the ground. Trucks can\'t jump up onto it.')}
    if(truck.wb.some(s=>s&&steep(s.b)))return failTruck('Too steep! A truck can only drive up a gentle slope.');
    if(st.includes('crash'))return failTruck('Crash! The road ends up in the air. Bring it back down to the ground.');
    if(st.includes('drop')){truck.fall=(truck.fall||0)+1;for(let i=0;i<2;i++)if(!truck.wb[i])truck.wy[i]+=grid*.25*truck.fall}else truck.fall=0;
    truck.y=(truck.wy[0]+truck.wy[1])/2;truck.a=Math.atan2(truck.wy[1]-truck.wy[0],grid*1.8);
    const sunk=Math.max(sinkAt(truck.wb[0])??0,sinkAt(truck.wb[1])??0);
    if(truck.fall>4||sunk>.8||truck.y>ground+grid*3)return failTruck('Splash! The bridge was not strong enough. Add triangles or steel!');
    if(truck.x>Math.min(L.W+grid*1.5,L.x1+grid*5)){result='win';cheerT=frame;honk();learn.tried('bridge','create.design',true);learn.spot('bridge',li+1);judge(true);const lv=L.lv,stars=spent<lv.budget*.7?'Cheap and strong!':'It held!',was=li;win(stage,null,null,stars,true);g.later(()=>{if(li===was&&result==='win')load(li+1)},2600)}
    if(frame%8===0)noise(.1,120+truck.v/PS()*30,.6,.05)}
  /* ---------- sounds and little effects ---------- */
  const INK='#1D1842',hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
  const rings=[],drops=[],pieces=[],puffs=[];let cheerT=-999;
  /* every material clicks in with its own sound: wood knocks, steel clangs, road thunks */
  function placeSound(m){if(m==='steel'){tone(880,.18,'sine',.09);tone(1320,.22,'sine',.05,.005);tone(2093,.12,'sine',.03,.01);noise(.03,5000,2,.05)}
    else if(m==='road'){tone(160,.12,'sine',.2,0,90);noise(.06,500,1,.1)}else{tone(300,.07,'triangle',.18,0,190);noise(.05,1300,3,.08)}
    tone(1250,.04,'sine',.05,.03)}
  const creak=()=>{tone(95+Math.random()*35,.32,'sawtooth',.03,0,70);noise(.2,420,7,.035)};
  const honk=()=>{tone(440,.12,'square',.05);tone(554,.2,'square',.05,.15)};
  function splash(x,big){const y=riverY();for(let i=0;i<(big?28:9);i++)drops.push({x:x+(Math.random()-.5)*grid*(big?1.2:.5),y,vx:(Math.random()-.5)*(big?7:3)*PS(),vy:-(2+Math.random()*(big?7:3.5))*PS(),l:1});
    rings.push({x,y,t:0,w:1});
    if(big){noise(.7,900,.7,.3,0,180,'lowpass');tone(180,.25,'sine',.15,0,80);tone(620,.08,'sine',.08,.28,300)}else noise(.25,1400,1,.08,0,400)}
  /* a snapped beam breaks in two and the halves tumble into the river */
  function snapPieces(b){const mx=(b.a.x+b.b.x)/2,my=(b.a.y+b.b.y)/2;
    for(const [x1,y1] of [[b.a.x,b.a.y],[b.b.x,b.b.y]])pieces.push({x:(x1+mx)/2,y:(y1+my)/2,len:Math.hypot(x1-mx,y1-my),ang:Math.atan2(y1-my,x1-mx),vx:(x1-mx)*.02,vy:-1*PS(),va:(Math.random()-.5)*.12,m:b.m,l:1,wet:false});
    const r=cv.getBoundingClientRect();burst(r.left+mx,r.top+my,10,b.m==='steel'?['#8A9BC2','#fff','#5D6C92']:['#C98B4F','#8B5A2B','#FFC83D'],4)}
  const riverY=()=>Math.round(L.H*.86);
  function dropTruck(){if(!truck||!truck.drop)return;truck.vy=(truck.vy||0)+.35*PS();if(truck.y==null)truck.y=ground;
    if(!truck.wet){truck.y+=truck.vy;truck.x+=(truck.v||0)*.4;truck.spin=(truck.spin||0)+.012;if(truck.y>=riverY()+grid*.3){truck.wet=true;splash(truck.x,true)}}
    else{truck.y+=.25*PS();truck.sink=(truck.sink||0)+.02}}
  function stepFx(){const G=.35*PS();
    for(let i=rings.length-1;i>=0;i--)if(++rings[i].t>24)rings.splice(i,1);
    for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.vy+=G;d.x+=d.vx;d.y+=d.vy;if(d.y>riverY()+4&&d.vy>0)d.l-=.15;if(d.l<=0)drops.splice(i,1)}
    for(let i=pieces.length-1;i>=0;i--){const p=pieces[i];
      if(!p.wet){p.vy+=G;p.x+=p.vx;p.y+=p.vy;p.ang+=p.va;
        if(p.y>riverY()&&p.x>L.x0-grid&&p.x<L.x1+grid){p.wet=true;splash(p.x,false)}else if(p.y>ground&&(p.x<L.x0-grid||p.x>L.x1+grid))p.l=0}
      else{p.y+=.3*PS();p.x+=.5*PS();p.l-=.012}
      if(p.l<=0)pieces.splice(i,1)}
    if(truck&&running&&!result&&frame%9===0&&truck.y!=null)puffs.push({x:truck.x-grid*1.35,y:truck.y-grid*.5,r:grid*.1,l:1});
    for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.x-=.4*PS();p.y-=.5*PS();p.r+=.15*PS();p.l-=.03;if(p.l<=0)puffs.splice(i,1)}}
  /* ---------- draw ---------- */
  const mix=(h1,h2,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=p(h1),b=p(h2);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`};
  function scene(){const W=L.W,H=L.H,ry=riverY();
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#7CC8FF');sky.addColorStop(.6,'#CFEFFF');sky.addColorStop(1,'#E8F7FF');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    /* sun and slow clouds */
    const sx=W*.12,sy=H*.13,sr=Math.max(18,grid*.8),glow=ctx.createRadialGradient(sx,sy,sr*.5,sx,sy,sr*2.4);glow.addColorStop(0,'rgba(255,236,150,.7)');glow.addColorStop(1,'rgba(255,236,150,0)');
    ctx.fillStyle=glow;ctx.fillRect(sx-sr*2.5,sy-sr*2.5,sr*5,sr*5);ctx.fillStyle='#FFD84D';ctx.beginPath();ctx.arc(sx,sy,sr,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.92)';for(let i=0;i<3;i++){const cw=grid*(2.2+i*.5),x=((hs(i)*W+frame*(.12+i*.05))%(W+cw*2))-cw,y=H*(.1+.09*i);
      for(const [dx,dy,r] of [[0,0,.5],[.45,-.22,.42],[.9,0,.45],[.45,.1,.4]]){ctx.beginPath();ctx.arc(x+dx*cw,y+dy*cw*.6,r*cw*.55,0,7);ctx.fill()}}
    /* far hills rolling down into the valley */
    for(const [c,base,amp,f] of [['#A9DDB0',ground-grid*1.2,grid*.9,.011],['#86C98F',ground-grid*.3,grid*.7,.017]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,H);
      for(let x=0;x<=W+10;x+=10){const v=(x-(L.x0+L.x1)/2)/Math.max(1,L.x1-L.x0),q=Math.max(0,1-v*v*2.2),dip=q*q*(3-2*q)*(ry-base)*.75;ctx.lineTo(x,base+Math.sin(x*f+base)*amp*.5+dip)}ctx.lineTo(W,H);ctx.fill()}
    /* the river */
    const wg=ctx.createLinearGradient(0,ry,0,H);wg.addColorStop(0,'#4AB0F0');wg.addColorStop(1,'#2A6FBF');ctx.fillStyle=wg;ctx.fillRect(0,ry,W,H-ry);
    ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(L.x0-grid,ry+6);for(let x=L.x0-grid;x<=L.x1+grid;x+=8)ctx.lineTo(x,ry+Math.sin(x*.06+frame*.07)*3);ctx.lineTo(L.x1+grid,ry+6);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.45)';for(let x=L.x0;x<L.x1-20;x+=44){const xx=x+((frame*.6)%44);ctx.beginPath();ctx.roundRect(xx,ry+grid*.45+(x%3)*6,16,3,2);ctx.fill()}
    cliff(0);cliff(1)}
  /* a cliff: rock with layers and pebbles, a grass top that hangs over the edge, tufts and flowers */
  function cliff(side){const W=L.W,H=L.H,ex=side?L.x1:L.x0,far=side?W:0,out=side?-1:1,top=ground+grid*2.3;
    const face=[[ex,ground],[ex,top]];for(let k=1;k<=6;k++)face.push([ex+out*(k*grid*.2+hs(k+side*9)*grid*.35),top+(H-top)*k/6]);
    ctx.save();ctx.beginPath();ctx.moveTo(far,ground);for(const[x,y]of face)ctx.lineTo(x,y);ctx.lineTo(far,H);ctx.closePath();
    const rg=ctx.createLinearGradient(0,ground,0,H);rg.addColorStop(0,'#A8754A');rg.addColorStop(1,'#6E4A2E');ctx.fillStyle=rg;ctx.fill();
    ctx.clip();ctx.strokeStyle='rgba(70,40,20,.28)';ctx.lineWidth=Math.max(2,grid*.1);
    for(let y=ground+grid*.7,k=0;y<H;y+=grid*.8,k++){ctx.beginPath();ctx.moveTo(far,y);for(let x=far;side?x>=ex-grid*2:x<=ex+grid*2;x+=side?-grid*.5:grid*.5)ctx.lineTo(x,y+Math.sin(x*.04+k)*grid*.12);ctx.stroke()}
    ctx.fillStyle='rgba(255,235,210,.16)';const span=Math.abs(ex-far);for(let i=0;i<14;i++){const x=far+out*hs(i*3+side*50)*span,y=ground+grid*.5+hs(i*7+side*20)*(H-ground);ctx.beginPath();ctx.ellipse(x,y,grid*.22,grid*.13,0,0,7);ctx.fill()}
    ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.lineJoin='round';ctx.beginPath();for(const[x,y]of face)ctx.lineTo(x,y);ctx.stroke();
    /* grass */
    const gx0=Math.min(far,ex),gx1=Math.max(far,ex),lx0=gx0-(side?grid*.12:4),lx1=gx1+(side?4:grid*.12),gt=ground-grid*.22,gb=ground+grid*.08;
    ctx.fillStyle='#5DBB63';ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(lx0,gt);ctx.lineTo(lx1,gt);ctx.lineTo(lx1,gb);
    for(let x=lx1;x>lx0+grid*.2;x-=grid*.5)ctx.arc(x-grid*.25,gb,grid*.25,0,Math.PI,false);ctx.lineTo(lx0,gb);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#8BE08F';ctx.fillRect(gx0,ground-grid*.18,gx1-gx0,grid*.07);
    for(let i=0;i<8;i++){const x=far+out*(grid*.4+hs(i*5+side*30)*Math.max(0,span-grid*.8)),y=ground-grid*.22;
      if(i%3===0){ctx.fillStyle=['#FF4F7B','#FFC83D','#FFFFFF'][i%9/3|0];ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y-grid*.12,grid*.09,0,7);ctx.fill();ctx.stroke()}
      else{ctx.strokeStyle='#3E9A47';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-grid*.1,y-grid*.16);ctx.lineTo(x,y+1);ctx.lineTo(x+grid*.1,y-grid*.18);ctx.stroke()}}}
  /* a beam: thick outline, its material's look, stress as colour while the truck drives, and a squeezed beam bows a little */
  function beam(b){const M=MATS[b.m],road=b.m==='road',w=road?grid*.34:grid*.22;let col=M.c,r=0;
    if(running){r=clamp(b.s/M.lim,-1,1);col=mix(M.c,r>0?'#E8384F':'#2F6FE0',Math.min(1,Math.pow(Math.abs(r),.7)))}
    let ax=b.a.x,ay=b.a.y,bx=b.b.x,by=b.b.y;const grow=b.born?Math.min(1,(performance.now()-b.born)/140):1;
    if(grow<1){const e=1+2.7*Math.pow(grow-1,3)+1.7*Math.pow(grow-1,2);bx=ax+(bx-ax)*e;by=ay+(by-ay)*e}
    const dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1;let nx=-dy/l,ny=dx/l;if(ny<0){nx=-nx;ny=-ny}
    const bow=r<0?-r*grid*.22:0,cx=(ax+bx)/2+nx*bow,cy=(ay+by)/2+ny*bow;
    const path=(o=0)=>{ctx.beginPath();ctx.moveTo(ax-nx*o,ay-ny*o);ctx.quadraticCurveTo(cx-nx*o,cy-ny*o,bx-nx*o,by-ny*o)};
    ctx.lineCap='round';
    if(running&&Math.abs(r)>.75){ctx.strokeStyle=`rgba(232,56,79,${.25+.25*Math.sin(frame*.4)})`;ctx.lineWidth=w+14;path();ctx.stroke()}
    ctx.strokeStyle=INK;ctx.lineWidth=w+5;path();ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=Math.max(2,w*.22);path(w*.22);ctx.stroke();
    if(b.m==='wood'){ctx.strokeStyle='rgba(90,50,20,.4)';ctx.lineWidth=2;ctx.setLineDash([grid*.28,grid*.22]);path(-w*.12);ctx.stroke();ctx.setLineDash([])}
    else if(b.m==='steel'){ctx.fillStyle='#4E5B80';const n=Math.max(2,Math.round(l/(grid*.5)));for(let i=1;i<n;i++){const t=i/n,px=(1-t)*(1-t)*ax+2*t*(1-t)*cx+t*t*bx,py=(1-t)*(1-t)*ay+2*t*(1-t)*cy+t*t*by;ctx.beginPath();ctx.arc(px,py,Math.max(1.8,grid*.045),0,7);ctx.fill()}}
    else{ctx.strokeStyle=running?'rgba(255,214,90,.5)':'rgba(255,214,90,.9)';ctx.lineWidth=2.5;ctx.setLineDash([grid*.22,grid*.2]);path();ctx.stroke();ctx.setLineDash([])}}
  /* the truck: a happy face on the cab, wheels that turn, a bounce over the joints; it looks worried when the bridge strains */
  function drawTruck(){const s=grid,moving=running&&!result,bounce=moving&&!calmMotion()?Math.abs(Math.sin(truck.x/grid*2.4))*grid*.07:0,
      scared=result==='fail',worried=!scared&&running&&maxStress>.7,happy=result==='win';
    ctx.save();ctx.globalAlpha=Math.max(0,1-(truck.sink||0));ctx.translate(truck.x,(truck.y??ground)-grid*.55-bounce);ctx.rotate((truck.a||0)+(truck.spin||0));
    ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.lineJoin='round';
    ctx.fillStyle='#FF8A2B';ctx.beginPath();ctx.roundRect(-1.32*s,-.98*s,1.78*s,1.02*s,.16*s);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.roundRect(-1.2*s,-.88*s,1.54*s,.14*s,.07*s);ctx.fill();
    ctx.fillStyle=INK;ctx.font=`900 ${s*.36}px Nunito,system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(`${L.lv.load} t`,-.42*s,-.38*s);
    ctx.fillStyle='#FFC83D';ctx.beginPath();ctx.roundRect(.5*s,-.8*s,.88*s,.85*s,[.34*s,.22*s,.1*s,.1*s]);ctx.fill();ctx.stroke();
    /* face */
    const er=(scared?.2:.16)*s,ex=1.0*s,ey=-.5*s;ctx.fillStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(ex,ey,er,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle=INK;ctx.beginPath();ctx.arc(ex+.05*s,ey+(worried?.05*s:0),(scared?.06:.085)*s,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex+.08*s,ey-.04*s,.03*s,0,7);ctx.fill();
    if(worried||scared){ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(ex-.15*s,ey-.27*s);ctx.lineTo(ex+.12*s,ey-.22*s);ctx.stroke()}
    ctx.fillStyle='rgba(255,79,123,.45)';ctx.beginPath();ctx.arc(1.16*s,-.22*s,.07*s,0,7);ctx.fill();
    ctx.strokeStyle=INK;ctx.fillStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();
    if(scared){ctx.ellipse(1.15*s,-.16*s,.07*s,.09*s,0,0,7);ctx.fill()}
    else if(worried){ctx.moveTo(1.02*s,-.15*s);ctx.quadraticCurveTo(1.08*s,-.2*s,1.14*s,-.15*s);ctx.quadraticCurveTo(1.2*s,-.1*s,1.26*s,-.15*s);ctx.stroke()}
    else{ctx.arc(1.12*s,-.24*s,(happy?.13:.1)*s,.15*Math.PI,.85*Math.PI);ctx.stroke()}
    ctx.fillStyle='#FFF6B0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(1.36*s,-.06*s,.06*s,0,7);ctx.fill();ctx.stroke();
    /* wheels */
    const spin=truck.x/(.27*s);for(const wx of [-.9*s,.9*s]){ctx.fillStyle='#2A2550';ctx.lineWidth=3;ctx.beginPath();ctx.arc(wx,.15*s,.27*s,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle='#C9C4E8';ctx.beginPath();ctx.arc(wx,.15*s,.11*s,0,7);ctx.fill();ctx.strokeStyle='#C9C4E8';ctx.lineWidth=2;
      for(let k=0;k<3;k++){const a=spin+k*2.094;ctx.beginPath();ctx.moveTo(wx,.15*s);ctx.lineTo(wx+Math.cos(a)*.21*s,.15*s+Math.sin(a)*.21*s);ctx.stroke()}}
    ctx.restore()}
  /* two little friends on the near cliff (out of the truck's parking spot): they wait, look worried when the bridge strains, and jump and cheer when the truck makes it */
  function buddies(){const cheer=frame-cheerT<150;for(let i=0;i<2;i++){const x=grid*(.7+i*.95);if(x>L.x0-grid*.8)continue;
    const r=grid*.34,jump=cheer&&!calmMotion()?Math.abs(Math.sin((frame-cheerT)*.22+i))*grid*.7:Math.sin(frame*.06+i*2)*1.5,y=ground-grid*.22-r-jump;
    ctx.strokeStyle=INK;ctx.lineWidth=3;if(cheer){ctx.beginPath();ctx.moveTo(x-r*.8,y);ctx.lineTo(x-r*1.4,y-r*1.1);ctx.moveTo(x+r*.8,y);ctx.lineTo(x+r*1.4,y-r*1.1);ctx.stroke()}
    ctx.fillStyle=['#9A5BFF','#24C786'][i];ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();
    const scared=running&&!result&&maxStress>.7;ctx.fillStyle='#fff';ctx.lineWidth=1.5;for(const d of [-.35,.35]){ctx.beginPath();ctx.arc(x+d*r,y-r*.15,r*(scared?.3:.24),0,7);ctx.fill();ctx.stroke();ctx.fillStyle=INK;ctx.beginPath();ctx.arc(x+d*r-r*.06,y-r*.12,r*.11,0,7);ctx.fill();ctx.fillStyle='#fff'}
    ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();if(cheer){ctx.fillStyle=INK;ctx.arc(x,y+r*.25,r*.25,0,Math.PI);ctx.fill()}else if(scared){ctx.arc(x,y+r*.4,r*.12,0,7);ctx.stroke()}else{ctx.arc(x,y+r*.15,r*.25,.2*Math.PI,.8*Math.PI);ctx.stroke()}}}
  function draw(){ctx.setTransform(dims.d,0,0,dims.d,0,0);scene();buddies();
    // build grid
    if(!running){ctx.fillStyle='rgba(29,24,66,.2)';for(let x=L.x0-grid*2;x<=L.x1+grid*2;x+=grid)for(let y=ground-grid*6;y<=ground+grid*2;y+=grid){ctx.beginPath();ctx.arc(x,y,2.5,0,7);ctx.fill()}}
    /* triangles glow softly; a brand-new one flashes */
    for(const T of trisList()){const fl=triFlash.find(f=>f.T.every(q=>T.includes(q)));const a=fl?Math.max(.14,.6-fl.t/60):.14+Math.sin(frame*.05)*.04;
      ctx.fillStyle=`rgba(255,200,61,${a})`;ctx.beginPath();ctx.moveTo(T[0].x,T[0].y);ctx.lineTo(T[1].x,T[1].y);ctx.lineTo(T[2].x,T[2].y);ctx.closePath();ctx.fill()}
    for(let i=triFlash.length-1;i>=0;i--)if(++triFlash[i].t>60)triFlash.splice(i,1);
    for(const b of beams)if(!b.broken&&b.m!=='road')beam(b);
    for(const b of beams)if(!b.broken&&b.m==='road')beam(b);
    /* broken halves tumbling down */
    for(const p of pieces){ctx.save();ctx.globalAlpha=Math.max(0,p.l);ctx.translate(p.x,p.y);ctx.rotate(p.ang);const w=p.m==='road'?grid*.34:grid*.22;ctx.lineCap='round';
      ctx.strokeStyle=INK;ctx.lineWidth=w+5;ctx.beginPath();ctx.moveTo(-p.len/2,0);ctx.lineTo(p.len/2,0);ctx.stroke();ctx.strokeStyle=MATS[p.m].c;ctx.lineWidth=w;ctx.stroke();ctx.restore()}
    const t=performance.now(),bare=!beams.length&&!running;
    for(const n of nodes){const R=n.fixed?(bare?9+Math.sin(t/220)*2:8):6;ctx.fillStyle=n.fixed?'#E8384F':'#fff';ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(n.x,n.y,R,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(n.x-R*.3,n.y-R*.3,R*.28,0,7);ctx.fill()}
    for(const q of rings){const k=q.t/24;ctx.strokeStyle=q.w?`rgba(255,255,255,${.8*(1-k)})`:`rgba(255,200,61,${1-k})`;ctx.lineWidth=q.w?3:4;ctx.beginPath();
      if(q.w)ctx.ellipse(q.x,q.y,grid*(.4+k*1.6),grid*(.12+k*.4),0,0,7);else ctx.arc(q.x,q.y,8+k*grid*.6,0,7);ctx.stroke()}
    if(!running)for(const pend of pends.values()){const r=10+Math.sin(t/160)*3;ctx.strokeStyle='#FFB020';ctx.lineWidth=4;ctx.beginPath();ctx.arc(pend.ox,pend.oy,r,0,7);ctx.stroke();ctx.setLineDash([6,6]);ctx.strokeStyle='rgba(255,176,32,.6)';ctx.beginPath();ctx.arc(pend.ox,pend.oy,grid*4.3,0,7);ctx.stroke();ctx.setLineDash([])}
    for(const dragN of drags){const a=dragN.from||{x:dragN.sx,y:dragN.sy},[x,y]=snap(dragN.x,dragN.y),len=Math.hypot(x-a.x,y-a.y)/grid,ok=len<=4.3,w=grid*.24;
      ctx.lineCap='round';ctx.globalAlpha=.75;ctx.strokeStyle=INK;ctx.lineWidth=w+5;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(x,y);ctx.stroke();ctx.strokeStyle=ok?MATS[mat==='erase'?'wood':mat].c:'#E8384F';ctx.lineWidth=w;ctx.stroke();ctx.globalAlpha=1;
      ctx.fillStyle=ok?'#fff':'#E8384F';ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();ctx.stroke();
      const lab=`${fmt(len,1)} m · $${Math.round(len*10*(MATS[mat]?.cost||1))}`;ctx.font='900 14px Nunito,system-ui,sans-serif';ctx.textAlign='left';ctx.textBaseline='alphabetic';const tw=ctx.measureText(lab).width||60;
      ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.roundRect(x+10,y-30,tw+12,22,8);ctx.fill();ctx.fillStyle=INK;ctx.fillText(lab,x+16,y-14)}
    for(const p of puffs){ctx.fillStyle=`rgba(255,255,255,${.7*p.l})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}
    if(truck)drawTruck();
    /* a truck that fell in sits in the water, not on top of it */
    if(truck&&truck.wet){const ry=riverY(),x0=Math.max(L.x0+grid*.5,truck.x-grid*1.8),x1=Math.min(L.x1-grid*.5,truck.x+grid*1.8);if(x1>x0){ctx.fillStyle='rgba(58,150,230,.78)';ctx.fillRect(x0,ry+grid*.05,x1-x0,L.H-ry)}}
    for(const d of drops){ctx.fillStyle=`rgba(190,232,255,${d.l})`;ctx.beginPath();ctx.arc(d.x,d.y,Math.max(2,grid*.08),0,7);ctx.fill()}
    drawBudget()}
  /* the money jar: every beam's cost adds up on a bar at the top, so the budget is maths you can see */
  let shownSpent=0;
  function drawBudget(){const b=L.lv.budget,W=L.W;shownSpent+=(spent-shownSpent)*.2;const f=shownSpent/b,bw=Math.min(220,W*.36),bh=22,x=W-bw-14,y=12;
    ctx.save();ctx.fillStyle='rgba(255,255,255,.92)';ctx.strokeStyle='#1D1842';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x-34,y-4,bw+42,bh+8,14);ctx.fill();ctx.stroke();
    ctx.font='20px system-ui';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText('💰',x-17,y+bh/2+1);
    ctx.fillStyle='#E9E6F5';ctx.beginPath();ctx.roundRect(x,y,bw,bh,10);ctx.fill();
    ctx.fillStyle=f>1?'#E8384F':f>.85?'#FF8A2B':f<.7?'#24C786':'#FFC83D';ctx.beginPath();ctx.roundRect(x,y,Math.max(0,Math.min(1,f))*bw,bh,10);ctx.fill();
    ctx.strokeStyle='rgba(29,24,66,.5)';ctx.lineWidth=2;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(x+bw*.7,y);ctx.lineTo(x+bw*.7,y+bh);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#1D1842';ctx.font='900 13px Nunito,system-ui,sans-serif';ctx.fillText('$'+Math.round(spent)+' of $'+b,x+bw/2,y+bh/2+1);ctx.restore()}
  function resize(){const nd=fitCanvas(cv);const ch=Math.abs(nd.w-dims.w)>2||Math.abs(nd.h-dims.h)>2;dims=nd;if(!ch||!L)return;
    /* remember every dot in grid squares, rescale, put them back */
    const ox0=L.x0,og=ground,ogr=grid;const cellsOf=n=>[Math.round((n.ox-ox0)/ogr),Math.round((n.oy-og)/ogr)];const keep=nodes.map(cellsOf);
    geo(true);nodes.forEach((n,i)=>{const[cx,cy]=keep[i];n.ox=L.x0+cx*grid;n.oy=ground+cy*grid});
    for(const b of beams)b.rest=Math.hypot(b.b.ox-b.a.ox,b.b.oy-b.a.oy);for(const[sd,p]of pends)if(!nodes.includes(p))pends.delete(sd);reset();info()}
  const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  kbPointer(g,cv);
  g.key(e=>{const k=e.key.toLowerCase();const m={1:'road',2:'wood',3:'steel',x:'erase'}[k];if(m){ui.top.querySelector(`[data-bm="${m}"]`).click();return true}
    if(k==='z'||k==='backspace'){undo();return true}if(k==='t'||(k==='enter'&&!document.querySelector('.kcur:not([hidden])'))){stage.querySelector('#go').click();return true}
    if(k==='n'){stage.querySelector('#nx').click();return true}return false});
  load(learn.spot('bridge'));ui.hint('Drag from the red dots to build. Make triangles, then test it!',5500);
  g.loop(()=>{frame++;if(running){sim();driveTruck();if(frame%6===0)info();
    /* the bridge creaks when a beam is close to its breaking point: the closer, the more often */
    if(!result&&maxStress>.55&&frame%Math.max(10,Math.round(46-maxStress*30))===0)creak()}
    if(result==='fail')dropTruck();stepFx();draw()});
  /* Keep and bring back bridges (js/makes.js): nodes in grid squares from the left bank, beams by node index. */
  function snapshot(){if(!beams.length)return null;const gx=n=>+((n.ox-L.x0)/grid).toFixed(2),gy=n=>+((n.oy-ground)/grid).toFixed(2);
    return{li,c:cells,n:nodes.map(n=>[gx(n),gy(n),n.fixed?1:0]),b:beams.map(b=>[nodes.indexOf(b.a),nodes.indexOf(b.b),b.m])}}
  function rebuild(d){load(d.li|0,(d.c|0)||lvAt(d.li|0).cells);const map=d.n.map(([x,y,f])=>{const X=L.x0+x*grid,Y=ground+y*grid;return nodeAt(X,Y)||(f?null:mk(X,Y))});
    for(const [a,b,m] of d.b){const A=map[a],B=map[b];if(A&&B&&MATS[m])beams.push({a:A,b:B,m,rest:Math.hypot(B.ox-A.ox,B.oy-A.oy),s:0})}info()}
  makesBar(ui.top,{game:'bridge',canvas:ui.cv,get:snapshot,put(d){rebuild(d);saveNow()}});
  /* The bridge on screen is kept for each child, so leaving and coming back finds it again (on the same level). */
  function saveNow(){try{const d=snapshot();if(d)localStorage.setItem(nowKey(),JSON.stringify(d));else localStorage.removeItem(nowKey())}catch(e){}}
  g.onEnd(saveNow);g.listen(document,'visibilitychange',()=>{if(document.hidden)saveNow()});
  try{const d=JSON.parse(localStorage.getItem(nowKey())||'null');if(d&&d.li===li&&Array.isArray(d.n)&&Array.isArray(d.b)&&d.b.length){rebuild(d);g.later(()=>{const t='Here is your bridge from last time!';ui.hint(t,4000);if(!(typeof voice==='object'&&voice.has(t)))learn.say(t)},300)}}catch(e){}
  GAMES.bridge._debug={peak:()=>peak,get nodes(){return nodes},get beams(){return beams},L:()=>L,grid:()=>grid,addBeam(ax,ay,bx,by,m){const a=nodeAt(ax,ay)||mk(ax,ay),b=nodeAt(bx,by)||mk(bx,by);beams.push({a,b,m,rest:Math.hypot(bx-ax,by-ay),s:0});info()},go(){stage.querySelector('#go').click()},get result(){return result},load,set fixed(v){fixedLv=!!v}};
}});
