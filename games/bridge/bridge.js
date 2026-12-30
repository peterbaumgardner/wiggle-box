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
  /* a picture for a button (like art.html, as plain text, so the screenshot rig keeps the background too) */
  const ic=(n,px,st='')=>{const a=art._A.get('bridge'),r=a&&a.map[n],W=a&&a.map._;if(!r)return art.html('bridge',n,px);const k=px/r[2];return `<span class="spr" aria-hidden="true" style="display:inline-block;flex:none;width:${px}px;height:${(r[3]*k).toFixed(1)}px;background:url('${a.url}') ${(-r[0]*k).toFixed(2)}px ${(-r[1]*k).toFixed(2)}px/${(W[0]*k).toFixed(2)}px ${(W[1]*k).toFixed(2)}px no-repeat;${st}"></span>`};
  const ui=labShell(stage,{label:'Bridge site',top:`${chips('bm',Object.entries(MATS).map(([k,m])=>[k,`${ic('i_'+k,30)} ${m.n}`]),'road')}<button class="opt" data-bm="erase">${ic('i_erase',28)} Erase</button><span class="sep"></span><span class="lvl" id="lv"></span>
    <button class="pbtn go small" id="go">${ic('v_truck',42)} Test it!</button><button class="pbtn small" id="stop">${ic('i_stop',21)} Stop</button><button class="pbtn small" id="undo">${ic('i_undo',24)} Undo</button><button class="pbtn small" id="clr">${ic('i_clear',24)} Clear</button><button class="pbtn small" id="nx">${ic('i_next',26)} Next</button>`,panel:'<div id="pn"></div>'});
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
  function geo(keep){const W=dims.w,H=dims.h,lv=cur||lvAt(li);const g0=Math.max(26,Math.round(Math.min(W,H)/11.5));
    if(!keep||!cells)cells=lv.cells;
    grid=Math.max(12,Math.min(g0,Math.floor(W/(cells+4)),Math.floor(H*.62/7)));ground=Math.round(H*.62/grid)*grid;
    const gw=cells*grid;L={x0:Math.round((W/2-gw/2)/grid)*grid,x1:0,W,H,lv};L.x1=L.x0+gw}
  /* forces, speeds and limits are in grid squares, so the same bridge behaves the same on every screen size */
  const PS=()=>grid/40;
  let vehicleDone=false;
  function load(i,c){clearBridge();if(vehicleDone){vehicle=pick(['v_truck','v_ice','v_hay'].filter(q=>q!==vehicle));vehicleDone=false}li=i;pends.clear();cells=0;cur=adapt(i,c);geo();running=false;truck=null;result=null;for(const t of toys)if(t.st!=='held'){t.st='home';t.seen=false}
    nodes=[{x:L.x0,y:ground,fixed:true},{x:L.x1,y:ground,fixed:true},{x:L.x0,y:ground+grid*2,fixed:true},{x:L.x1,y:ground+grid*2,fixed:true}];beams=[];reset();
    stage.querySelector('#lv').textContent=`Level ${li+1}`;info()}
  function reset(){for(const n of nodes){n.ox??=n.x;n.oy??=n.y;n.x=n.ox;n.y=n.oy;n.px=n.x;n.py=n.y;n.ux=n.uy=n.vx=n.vy=0}for(const b of beams){b.broken=false;b.s=0}truck=null;running=false;result=null;maxStress=0;falling=false}
  const cost=b=>Math.hypot(b.a.ox-b.b.ox,b.a.oy-b.b.oy)/grid*10*MATS[b.m].cost;
  function info(){spent=beams.reduce((s,b)=>s+cost(b),0);const lv=L.lv,tri=countTris();const sel=beams.find(b=>b.sel);
    patchPanel(panel.querySelector('#pn'),`<div class="fx big ${spent>lv.budget?'':'hot'}"><span class="tag">Budget</span><div class="row"><span class="num" style="color:${spent>lv.budget?'#B8402E':'#4F7A3A'}">$${Math.round(spent)}</span> of $${lv.budget}</div></div>
      <div class="fx"><span class="tag">Stress in a beam</span><div class="row">${V('σ','#B8402E')} = ${frac(V('F','#B4600F'),V('A','#2F67A8'))}</div><div class="row note">force spread over the beam. Too much and it snaps!</div>
        <div class="row"><span class="num" style="color:#B8402E">${running||onBridge?Math.round(maxStress*100):0}%</span> of its breaking point, worst beam right now</div><div class="row note">Bends are drawn ${AMP}× bigger so you can see them.</div></div>
      <div class="fx"><span class="tag">Triangles</span><div class="row"><span class="num">${tri}</span> triangles in your bridge</div><div class="row note">A triangle cannot change shape without a side changing length. A square can squish flat!</div></div>
      <div class="fx"><span class="tag">Weight of the truck</span><div class="row">${V('W','#7A5A9A')} = ${V('m','#7A5A9A')} × ${V('g','#7A5A9A')} = ${fmt(lv.load*1000,0)} × 9.8 = <span class="num">${fmt(lv.load*9800,0)}</span> N</div></div>
      <div class="fx"><span class="tag">Colors</span><div class="row"><span style="color:#2F67A8">■ blue = squeezed</span> &nbsp; <span style="color:#B8402E">■ red = stretched</span></div></div>
      <p class="note">Drag from a dot to make a beam. The truck drives on Road pieces only.</p>`)}
  const triFlash=[];
  function trisList(){const adj=new Map(),out=[];for(const b of beams){if(b.broken)continue;(adj.get(b.a)||adj.set(b.a,new Set()).get(b.a)).add(b.b);(adj.get(b.b)||adj.set(b.b,new Set()).get(b.b)).add(b.a)}
    const seen=new Set();for(const b of beams){if(b.broken)continue;for(const n of adj.get(b.a))if(adj.get(b.b).has(n)){const T=[b.a,b.b,n],k=T.map(q=>nodes.indexOf(q)).sort((x,y)=>x-y).join(',');if(!seen.has(k)){seen.add(k);out.push(T)}}}return out}
  function countTris(){let c=0;const adj=new Map();for(const b of beams){(adj.get(b.a)||adj.set(b.a,new Set()).get(b.a)).add(b.b);(adj.get(b.b)||adj.set(b.b,new Set()).get(b.b)).add(b.a)}
    for(const b of beams){const A=adj.get(b.a),B=adj.get(b.b);for(const n of A)if(B.has(n))c++}return c/3}
  bindChips(ui.top,'bm',k=>{mat=k});
  stage.querySelector('#go').addEventListener('click',()=>{if(running)return;if(spent>L.lv.budget){buzz();ui.hint('Over budget! Remove some beams.');return}clearBridge(true);reset();running=true;vehicleDone=true;truck={x:Math.max(-grid*1.5,L.x0-grid*5),v:0,on:false};noise(.8,150,.6,.15,0,300);askHold()});
  /* Predict, then see: while the truck drives up, a bubble asks "will it hold? 👍 👎". It never stops the test; a guess
     made before the end is checked against what happens. */
  let guess=null;const gEl=document.createElement('div');gEl.className='brg-guess';gEl.hidden=true;ui.area.appendChild(gEl);
  gEl.innerHTML='<span class="brg-q">'+ic('v_truck',64)+' ?</span><button class="brg-gb" data-g="yes" aria-label="It will hold">'+ic('i_thumb',44)+'</button><button class="brg-gb" data-g="no" aria-label="It will break">'+ic('i_thumb',44,'transform:rotate(180deg) scaleX(-1)')+'</button>';
  function askHold(){guess=null;gEl.hidden=false;learn.say('Will it hold?')}
  gEl.addEventListener('click',e=>{const b=e.target.closest('.brg-gb');if(!b)return;guess=b.dataset.g;gEl.hidden=true;tone(700,.08,'triangle')});
  ['pointerdown','touchstart'].forEach(t=>gEl.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  function judge(held){gEl.hidden=true;if(!guess)return;const right=(guess==='yes')===held;guess=null;learn.tried('bridge','think.predict',right);
    if(right)g.later(()=>{const r=ui.cv.getBoundingClientRect();floaty(stage,r.left+r.width/2,r.top+60,ic('star',54));learn.say(held?'You called it! It held.':'You called it! Now make it stronger.')},900)}
  stage.querySelector('#stop').addEventListener('click',()=>{clearBridge();reset();info()});
  stage.querySelector('#clr').addEventListener('click',()=>{load(li);whoosh(false);saveNow()});
  function undo(){if(running){reset()}const b=beams.pop();if(!b){buzz();return}nodes=nodes.filter(n=>n.fixed||beams.some(q=>q.a===n||q.b===n));tone(380,.08,'triangle');info();saveNow()}
  stage.querySelector('#undo').addEventListener('click',undo);
  stage.querySelector('#nx').addEventListener('click',()=>load(li+1));
  const snap=(x,y)=>[Math.round(x/grid)*grid,Math.round(y/grid)*grid];
  const nodeAt=(x,y)=>nodes.find(n=>Math.hypot(n.ox-x,n.oy-y)<grid*.4);
  /* dots come first (that is building); anywhere else a finger can pick up or poke what is under it */
  function grabs(f){if(pends.has(sideOf(f)))return null;if(mat!=='erase'){const r=Math.max(24,grid*.55);if(nodes.some(q=>Math.hypot(q.ox-f.x,q.oy-f.y)<r))return null}
    else if(f.x>L.x0-grid*.2&&f.x<L.x1+grid*.2&&f.y<riverY()-grid*.3&&!toys.some(t=>t.st==='on'&&Math.abs(t.x-f.x)<tw(t)*.4&&f.y<t.y-grid*.2&&f.y>t.y-th(t)))return null;return thing(f.x,f.y)}
  fingers(cv,{/* the tool stays with the finger that started the stroke (two children, one screen) */
    keep:{get:()=>mat,set:v=>{mat=v}},down(f){look=[f.x,f.y];const h=grabs(f);if(h){f.data.h=h;f.data.gx=f.x;f.data.gy=f.y;touchThing(h,f.x,f.y);return}if(running){reset();info()}if(mat==='erase'){erase(f.x,f.y);return}/* a dot catches any finger within 24 px (a 48 px target), whatever the grid size on a small phone */
    let n0=null,bd=Math.max(24,grid*.55);for(const q of nodes){const d=Math.hypot(q.ox-f.x,q.oy-f.y);if(d<bd){bd=d;n0=q}}
    const[x,y]=n0?[n0.ox,n0.oy]:snap(f.x,f.y);let n=n0||nodeAt(x,y);if(n)sfxClick();if(!n&&!nearBuilt(x,y)&&!pends.has(sideOf(f))){ui.hint('Start from a dot on the cliff or on your bridge.');return}f.data.d={from:n||null,x:f.x,y:f.y,sx:x,sy:y};drags.add(f.data.d)},
    move(f){look=[f.x,f.y];if(f.data.h){if(Math.hypot(f.x-f.data.gx,f.y-f.data.gy)>9)f.data.moved=true;dragThing(f.data.h,f.x,f.y);return}if(mat==='erase'){erase(f.x,f.y);return}const d=f.data.d;if(d){d.x=f.x;d.y=f.y}},
    up(f){if(f.data.h){f.data.h.vx=f.vx;f.data.h.vy=f.vy;dropThing(f.data.h,f.data.moved);return}const dragN=f.data.d;if(!dragN)return;drags.delete(dragN);const[x,y]=snap(f.x,f.y);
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
  function wheelLoads(){const out=[];if(!truck||!truck.wb)return out;for(const s of truck.wb)if(s&&s.b&&!s.b.broken)out.push([s.b,s.t,(L.lv.load+truckRide)/2]);return out}
  /* things standing on the bridge press on it too, a little harder in the moment they land */
  const toyLoads=()=>toys.filter(t=>t.st==='on'&&t.b&&!t.b.broken).map(t=>[t.b,t.t,weightOn(t)*(1+.2*t.imp)]);
  function settle(iter){const live=beams.filter(b=>!b.broken);
    for(const n of nodes){n.kk=0;n.lx=0;n.ly=0;[n.rx,n.ry]=restOf(n);n.ux??=0;n.uy??=0;n.vx??=0;n.vy??=0}
    for(const b of live){const M=MATS[b.m];b.r=b.rest/grid;const k=M.EA/b.r;b.a.kk+=k;b.b.kk+=k;const w=M.rho*b.r/2;b.a.ly+=w;b.b.ly+=w}
    for(const [b,t,w] of [...wheelLoads(),...toyLoads()]){b.a.ly+=w*(1-t);b.b.ly+=w*t}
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
    if(truck.x>Math.min(L.W+grid*1.5,L.x1+grid*5)){result='win';for(const t of toys)if(t.D.walk&&t.st==='home'){t.mood=170;t.sp.kick(.3);t.goal=t.x}honk();learn.tried('bridge','create.design',true);learn.spot('bridge',li+1);judge(true);const lv=L.lv,stars=spent<lv.budget*.7?'Cheap and strong!':'It held!',was=li;win(stage,null,null,stars,true);g.later(()=>{if(li===was&&result==='win')load(li+1)},2600)}
    if(frame%8===0)noise(.1,120+truck.v/PS()*30,.6,.05)}
  /* ---------- sounds and little effects ---------- */
  const INK='#3A3230',hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
  const rings=[],drops=[],pieces=[],puffs=[];
  /* every material clicks in with its own sound: wood knocks, steel clangs, road thunks */
  function placeSound(m){if(m==='steel'){tone(880,.18,'sine',.09);tone(1320,.22,'sine',.05,.005);tone(2093,.12,'sine',.03,.01);noise(.03,5000,2,.05)}
    else if(m==='road'){tone(160,.12,'sine',.2,0,90);noise(.06,500,1,.1)}else{tone(300,.07,'triangle',.18,0,190);noise(.05,1300,3,.08)}
    tone(1250,.04,'sine',.05,.03)}
  const creak=()=>{tone(95+Math.random()*35,.32,'sawtooth',.03,0,70);noise(.2,420,7,.035)};
  const honk=()=>{tone(440,.12,'square',.05);tone(554,.2,'square',.05,.15)};
  function splash(x,big){const y=riverY();for(let i=0;i<(big?28:9);i++)drops.push({x:x+(Math.random()-.5)*grid*(big?1.2:.5),y,vx:(Math.random()-.5)*(big?7:3)*PS(),vy:-(2+Math.random()*(big?7:3.5))*PS(),l:1});
    rings.push({x,y,t:0,w:1});
    splashes.push({x,b:big,t:0});if(big){noise(.7,900,.7,.3,0,180,'lowpass');tone(180,.25,'sine',.15,0,80);tone(620,.08,'sine',.08,.28,300)}else noise(.25,1400,1,.08,0,400)}
  /* a snapped beam breaks in two and the halves tumble into the river */
  function snapPieces(b){const mx=(b.a.x+b.b.x)/2,my=(b.a.y+b.b.y)/2;
    for(const [x1,y1] of [[b.a.x,b.a.y],[b.b.x,b.b.y]])pieces.push({x:(x1+mx)/2,y:(y1+my)/2,len:Math.hypot(x1-mx,y1-my),ang:Math.atan2(y1-my,x1-mx),vx:(x1-mx)*.02,vy:-1*PS(),va:(Math.random()-.5)*.12,m:b.m,l:1,wet:false});
    const r=cv.getBoundingClientRect();burst(r.left+mx,r.top+my,10,b.m==='steel'?['#93a5ba','#fff','#5D6C92']:['#C98B4F','#8B5A2B','#FFC83D'],4)}
  const riverY=()=>Math.round(Math.max(ground+grid*2.5,L.H*.845));
  function dropTruck(){if(!truck||!truck.drop)return;truck.vy=(truck.vy||0)+.35*PS();if(truck.y==null)truck.y=ground;
    if(!truck.wet){truck.y+=truck.vy;truck.x+=(truck.v||0)*.4;truck.spin=(truck.spin||0)+.012;if(truck.y>=riverY()+grid*.3){truck.wet=true;splash(truck.x,true)}}
    else{truck.y+=.25*PS();truck.sink=(truck.sink||0)+.02}}
  function stepFx(){const G=.35*PS();for(let i=splashes.length-1;i>=0;i--)if(++splashes[i].t>28)splashes.splice(i,1);
    for(let i=rings.length-1;i>=0;i--)if(++rings[i].t>24)rings.splice(i,1);
    for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.vy+=G;d.x+=d.vx;d.y+=d.vy;if(d.y>riverY()+4&&d.vy>0)d.l-=.15;if(d.l<=0)drops.splice(i,1)}
    for(let i=pieces.length-1;i>=0;i--){const p=pieces[i];
      if(!p.wet){p.vy+=G;p.x+=p.vx;p.y+=p.vy;p.ang+=p.va;
        if(p.y>riverY()&&p.x>L.x0-grid&&p.x<L.x1+grid){p.wet=true;splash(p.x,false)}else if(p.y>ground&&(p.x<L.x0-grid||p.x>L.x1+grid))p.l=0}
      else{p.y+=.3*PS();p.x+=.5*PS();p.l-=.012}
      if(p.l<=0)pieces.splice(i,1)}
    if(truck&&running&&!result&&frame%9===0&&truck.y!=null)puffs.push({x:truck.x-grid*1.35,y:truck.y-grid*.5,r:grid*.1,l:1});
    for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.x-=.4*PS();p.y-=.5*PS();p.r+=.15*PS();p.l-=.03;if(p.l<=0)puffs.splice(i,1)}}
  /* ---------- the look: a watercolour canyon (pictures from art-src/bridge, make.py) ---------- */
  const K='bridge',pic=(n,x,y,w,o)=>art.draw(ctx,K,n,x,y,w,o),ratio=n=>{const s=art.size(K,n);return s[1]/s[0]},rnd=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
  const calm=()=>calmMotion(),now=()=>performance.now()/1000,live=()=>running||onBridge;
  const skies={},dayk=Math.random()<.68?'day':'eve';{const im=new Image();im.src=`games/bridge/art/bg-${dayk}.webp`;im.addEventListener('load',()=>{skyKey=''});skies.im=im}
  let skyC=null,skyKey='';
  /* the far canyon and the two near cliffs are still: painted once for this screen, gap and square size */
  function skyLayer(){const W=L.W,H=L.H,im=skies.im,ok=!!(im.complete&&im.naturalWidth),key=[W,H,L.x0,L.x1,grid,ground,dims.d,ok].join();if(skyC&&key===skyKey)return skyC;skyKey=key;
    skyC=skyC||{a:document.createElement('canvas'),b:document.createElement('canvas')};for(const c of[skyC.a,skyC.b]){c.width=Math.max(1,Math.round(W*dims.d));c.height=Math.max(1,Math.round(H*dims.d))}
    const a=skyC.a.getContext('2d'),b=skyC.b.getContext('2d');if(!a||!b)return skyC;a.setTransform(dims.d,0,0,dims.d,0,0);b.setTransform(dims.d,0,0,dims.d,0,0);
    a.fillStyle='#CFE2E2';a.fillRect(0,0,W,H);if(ok){const mx=(L.x0+L.x1)/2,k=Math.max(mx/821,(W-mx)/779,(ground+grid*.6)/640,(H-ground)/380),w=1600*k;a.drawImage(im,mx-w*.513,ground+grid*.6-640*k,w,1000*k)}
    const cw=940/64*grid;for(const s of[0,1]){const ex=s?L.x1:L.x0,o={ax:900/940,ay:100/800,flip:!!s},n=s?'cliff_r':'cliff_l';for(let j=2;j>=0;j--)if(!j||(s?ex+cw*.93*j<W+cw:ex-cw*.93*j>-cw*.1))art.draw(b,K,n,ex+(s?1:-1)*j*13*grid,ground,cw,o)}
    return skyC}
  /* what stands on the cliffs, picked again every visit. d: squares from the edge, w: squares wide */
  const PROPS=[];{const big=['cabin','tent','tree','pine_a'].sort(()=>Math.random()-.5),mid=['sign','toolbox','logs','bush','rock'].sort(()=>Math.random()-.5),BW={cabin:4.3,tent:3.3,tree:3.2,pine_a:2.5};
    [[0,10.9,big[0]],[0,7.6,'pine_b'],[1,10.4,big[1]],[1,7.2,big[2]]].forEach(([s,d,n])=>PROPS.push({n,s,d:d+rnd(-.4,.4),w:BW[n]||2}));
    [[0,6.1,mid[0]],[1,4.9,mid[1]],[0,9.1,'flowers'],[1,8.9,'flowers'],[0,2.6,'flowers']].forEach(([s,d,n])=>PROPS.push({n,s,d,w:{sign:1.5,toolbox:1.5,logs:2.1,bush:1.7,rock:1.5,flowers:1.5}[n]}));PROPS.forEach(p=>{p.sp=art.spring(.16,.84);p.ph=Math.random()*6})}
  /* and who lives under the grass: y in squares below the ground */
  const DEEP=[['d_mole',2.7],['d_fox',2.8],['d_fossil',3.5],['d_gems',1.9]].sort(()=>Math.random()-.5).map(([n,w],i)=>({n,w,s:i%2,d:[4.1,4.4,8.6,8.9][i]+rnd(-.4,.4),y:[1.9,2.2,2.3,2][i]+rnd(-.2,.2),sp:art.spring(.16,.84),ph:i,up:0}));
  const deepAt=p=>{const room=p.s?L.W-L.x1:L.x0,far=p.d>6;return far&&room<grid*9?null:[p.s?L.x1+Math.min(p.d*grid,room*(far?.78:.4)+(far?0:grid*.4)):L.x0-Math.min(p.d*grid,room*(far?.78:.4)+(far?0:grid*.4)),ground+p.y*grid]};
  const propX=p=>p.s?L.x1+p.d*grid:L.x0-p.d*grid;
  /* ---------- things to drop on the bridge ----------
     Pick any of them up and let go: it falls, lands on a beam and its real weight (tonnes) bends the bridge, or on another
     animal, or on the truck (then the truck is that much heavier). feet: where it stands in the picture. */
  const KIND={goat:{w:1.75,kg:.12,walk:true},nan:{w:1.75,kg:.12,walk:true},pumpkin:{w:1.05,kg:.3},piano:{w:2.1,kg:.5},hippo:{w:2.35,kg:1.1},elephant:{w:3,kg:1.6}};
  const EYES={goat:[[234/290,104/292,10]],goatw:[[234/290,114/292,12]],elephant:[[326/440,120/346,12]],elephant_eek:[[326/440,120/346,18]],hippo:[[238/330,90/250,11]],pumpkin:[[86/220,104/190,12],[134/220,104/190,12]],piano:[[110/340,106/304,9],[232/340,106/304,9]]};
  let toys=[],onBridge=false,truckRide=0,vehicle=pick(['v_truck','v_ice','v_hay']),bearWave=0;
  function setToys(){toys=['goat','nan','elephant','piano','pumpkin','hippo'].map((k,i)=>({k,D:KIND[k],st:'home',x:0,y:0,vx:0,vy:0,sp:art.spring(.18,.8),ph:i*1.9,dir:1,face:i<2?1:-1,goal:null,rest:rnd(20,160),seen:false,imp:0,mood:0,hx:0}))}
  setToys();
  const homeD={goat:[0,1.15],nan:[0,2.75],pumpkin:[1,1.3],elephant:[1,3.3],piano:[1,6],hippo:[1,8.4]};
  function homeX(t){const[s,d]=homeD[t.k],room=s?L.W-L.x1:L.x0,k=Math.min(1,room/(grid*9.8));return s?Math.min(L.W-grid*.5,L.x1+Math.max(grid*.7,d*grid*k)):Math.max(grid*.5,L.x0-Math.max(grid*.7,d*grid*Math.min(1,room/(grid*5))))}
  const small=t=>L.W<L.H&&L.x0<grid*4.2&&(t.k==='hippo'||t.k==='nan'),tw=t=>t.D.w*grid,th=t=>tw(t)*ratio(picOf(t)),floor=()=>ground-grid*.16;
  const picOf=t=>t.D.walk?t.k+'_'+(t.mood>0?'cheer':t.st==='held'||t.st==='fall'||t.st==='swim'||(live()&&maxStress>.62&&!result)?'worry':t.moving&&Math.sin(frame*.3)>0?'walk':'stand'):t.k==='elephant'&&(t.st==='held'||t.st==='fall'||t.st==='swim'||(t.st==='on'&&maxStress>.6))?'elephant_eek':t.k;
  const trumpet=()=>{tone(310,.16,'sawtooth',.07,0,520);tone(540,.3,'sawtooth',.07,.14,430)},bleat=(p=1)=>{for(let i=0;i<4;i++)tone(430*p+(i%2)*40,.07,'sawtooth',.045,i*.065)},plonk=(n=3)=>{for(let i=0;i<n;i++)tone(pick([262,294,330,392,440,523,587]),.4,'triangle',.12,i*.05)};
  const voiceOf=t=>t.k==='elephant'?trumpet():t.D.walk?bleat(t.k==='nan'?1.25:1):t.k==='piano'?plonk(4):t.k==='hippo'?tone(110,.4,'sawtooth',.09,0,70):boing();
  const bitsP=art.puffs(130);
  function toss(names,x,y,n,spd,size,o={}){for(let i=0;i<n;i++){const a=-Math.PI*Math.random();bitsP.add(Object.assign({key:K,name:pick(names),x:x+rnd(-.2,.2)*grid,y,vx:Math.cos(a)*spd*rnd(.3,1),vy:Math.sin(a)*spd*rnd(.4,1),g:.16,life:rnd(40,70),size:size*grid*rnd(.7,1.2),rot:rnd(-.3,.3),vr:rnd(-.04,.04)},o))}}
  const topOf=t=>t.y-th(t)*(t.k==='elephant'?.82:t.k==='piano'?.94:t.D.walk?.56:.8);
  const parked=()=>Math.max(-grid*1.5,L.x0-grid*5),truckPose=()=>truck?{x:truck.x,y:truck.y??ground}:{x:parked(),y:ground};
  function yOn(t){const b=t.b;return b.a.y+(b.b.y-b.a.y)*t.t-grid*(b.m==='road'?.16:.1)}
  function weightOn(t){let w=t.D.kg;for(const q of toys)if(q.st==='ride'&&q.on===t)w+=weightOn(q);return w}
  function hop(t,x,y,then='home'){t.st='hop';t.h={x0:t.x,y0:t.y,x1:x,y1:y,t:0,d:Math.round(clamp(Math.hypot(x-t.x,y-t.y)/grid*4,20,46)),then};t.on=t.b=null}
  const goHome=t=>{t.goal=null;hop(t,homeX(t),floor())};
  /* everybody off: before the truck drives, on Stop, and after a fall */
  function clearBridge(keepTruck){if(!L)return;for(const t of toys){if(t.st==='ride'&&rootOf(t)==='truck'&&keepTruck)continue;if(['on','ride','fall','cross'].includes(t.st)||(t.st==='home'&&t.x>L.x0-grid*.2&&t.x<L.x1+grid*.2))goHome(t)}onBridge=toys.some(t=>t.st==='on')}
  function rootOf(t){let n=t,i=0;while(n&&n.st==='ride'&&i++<9){if(n.on==='truck')return'truck';n=n.on}return n}
  function landOn(t,v){t.vx=t.vy=0;t.sp.kick(clamp(v*.02,.1,.4));t.imp=Math.min(1,v/14);if(t.k==='piano'){plonk(5);toss(['note'],t.x,topOf(t),5,3,.34,{g:-.02,life:70})}else if(t.k==='elephant'){thud();shakeEl(cv);tone(60,.3,'sine',.25,0,35)}else if(t.k==='pumpkin')boing();else thud();toss(['puff'],t.x,t.y,3,2,.5,{g:0,life:34})}
  function stepToys(){const R=riverY()+grid*.2,fl=floor();onBridge=toys.some(t=>t.st==='on');truckRide=toys.reduce((s,t)=>s+(t.st==='ride'&&t.on==='truck'?weightOn(t):0),0);
    for(const t of toys){t.sp.step();t.imp*=.93;if(t.mood>0)t.mood--;t.moving=false;
      if(!t.seen){t.seen=true;t.x=homeX(t);t.y=fl;t.goal=t.x}
      if(t.st==='held')continue;
      if(t.st==='hop'){const h=t.h,k=Math.min(1,++h.t/h.d);t.x=h.x0+(h.x1-h.x0)*k;t.y=h.y0+(h.y1-h.y0)*k-Math.sin(k*Math.PI)*grid*2.2;if(k>=1){t.st=h.then;t.sp.kick(.16);t.goal=t.x}continue}
      if(t.st==='on'){if(!beams.includes(t.b)||t.b.broken||falling){t.st='fall';t.vy=1;t.b=null;continue}t.x=t.b.a.x+(t.b.b.x-t.b.a.x)*t.t;t.y=yOn(t);
        if(!falling&&(t.b.a.uy*(1-t.t)+t.b.b.uy*t.t)>.8)collapse();continue}
      if(t.st==='ride'){const o=t.on;if(o==='truck'){const p=truckPose();if(truck&&truck.wet||result==='fail'&&truck){t.st='fall';t.vy=-3;t.vx=rnd(-1,1);continue}t.x=p.x-grid*.72+t.off;t.y=p.y-grid*(vehicle==='v_ice'?1.62:1.45)}
        else{if(['held','fall','hop','swim'].includes(o.st)&&o.st!=='hop'){t.st='fall';t.vy=0;continue}t.x=o.x+t.off;t.y=topOf(o);
          /* a goat on the piano plays it */
          if(o.k==='piano'&&t.D.walk&&frame%26===0){tone(pick([262,330,392,440,523]),.35,'triangle',.1);toss(['note'],o.x,topOf(o),1,2,.34,{g:-.03,life:70});t.sp.kick(.08)}}continue}
      if(t.st==='fall'){const y0=t.y,sub=3;let done=false;for(let i=0;i<sub&&!done;i++){t.vy+=.2*PS();const py=t.y;t.x+=t.vx/sub;t.y+=t.vy/sub;
          /* lands on the first thing below its feet: another animal, the truck, a beam, the ground */
          for(const q of toys)if(q!==t&&!small(q)&&['home','on','ride','cross'].includes(q.st)&&Math.abs(q.x-t.x)<tw(q)*.36){const y=topOf(q);if(py<=y+2&&t.y>=y){let r=q,loop=false,j=0;while(r&&r!=='truck'&&j++<9){if(r===t)loop=true;r=r.st==='ride'?r.on:null}if(loop)continue;t.st='ride';t.on=q;t.off=t.x-q.x;t.y=y;q.sp.kick(.3);if(q.D.walk)q.mood=30;voiceOf(q);landOn(t,t.vy*.5);done=true;break}}
          if(done)break;if(!running){const p=truckPose(),ty=p.y-grid*1.45;if(Math.abs(t.x-(p.x-grid*.7))<grid*.95&&py<=ty+2&&t.y>=ty){t.st='ride';t.on='truck';t.off=clamp(t.x-(p.x-grid*.7),-grid*.5,grid*.5);bearWave=70;honk();landOn(t,4);done=true;break}}
          if(!running&&!falling)for(const b of beams){if(b.broken)continue;const xa=Math.min(b.a.x,b.b.x),xb=Math.max(b.a.x,b.b.x);if(xb-xa<4||t.x<xa||t.x>xb)continue;const k=(t.x-b.a.x)/(b.b.x-b.a.x),y=b.a.y+(b.b.y-b.a.y)*k-grid*(b.m==='road'?.16:.1);
            if(py<=y+3&&t.y>=y){const v=t.vy;t.st='on';t.b=b;t.t=clamp(k,.02,.98);t.y=y;landOn(t,v);onBridge=true;for(const q of birds)if(q.st==='sit'&&q.node)scare(q);done=true;break}}
          if(!done&&(t.x<=L.x0+grid*.15||t.x>=L.x1-grid*.15)&&t.y>=fl&&py<=fl+grid*1.4){t.y=fl;const v=t.vy;landOn(t,v);t.st='home';t.goal=homeX(t);t.rest=90;done=true}}
        if(!done&&t.y>R){t.st='swim';t.swim=0;t.y=R;splash(t.x,t.D.kg>.5);if(t.k==='hippo'){t.mood=200;toss(['heart'],t.x,t.y-grid,5,3,.4,{g:-.03,life:80})}else if(t.D.kg>1)voiceOf(t)}
        t.x=clamp(t.x,grid*.4,L.W-grid*.4);if(t.y>R-grid*2&&t.y>ground+grid*.6){const c0=L.x0+grid*1.1,c1=L.x1-grid*1.1;if(c0<c1)t.x+=(clamp(t.x,c0,c1)-t.x)*.2}continue}
      if(t.st==='swim'){t.swim++;t.y=R+Math.sin(frame*.1+t.ph)*grid*.08+grid*.35;if(frame%22===0)rings.push({x:t.x,y:R,t:0,w:1});if(t.swim>(t.k==='hippo'?230:95))goHome(t);continue}
      /* on the cliffs: goats stroll, and when the road reaches the other side they walk out on it to look */
      if(t.D.walk){if(t.st==='cross'&&live()&&maxStress>.5||t.st==='cross'&&running)t.goal=t.x<(L.x0+L.x1)/2?L.x0-grid:L.x1+grid;
        if(t.rest>0){t.rest--;continue}if(t.goal==null||Math.abs(t.goal-t.x)<3){t.rest=rnd(60,260);const left=t.x<L.x0,room=left?L.x0:L.W-L.x1,over=!running&&!onBridge&&Math.random()<.5&&deckOpen();t.goal=over?(left?L.x1+rnd(.6,2)*grid:L.x0-rnd(.6,2)*grid):left?L.x0-rnd(.5,Math.min(5,room/grid-.6))*grid:L.x1+rnd(.5,Math.min(4,room/grid-.6))*grid;if(!isFinite(t.goal))t.goal=homeX(t);continue}
        const d=Math.sign(t.goal-t.x),nx=t.x+d*grid*(t.st==='cross'&&live()?.06:.022);t.face=d;const near=surfaces(nx).filter(s=>!s.b||!steep(s.b)).map(s=>s.y-grid*.16).sort((a,b)=>Math.abs(a-t.y)-Math.abs(b-t.y))[0];
        if(near==null||Math.abs(near-t.y)>grid*.6){t.goal=t.x-d*grid*rnd(1,2);if(t.x>L.x0&&t.x<L.x1&&!surfaces(t.x).length){t.st='fall';t.vy=0}continue}t.x=nx;t.y=near;t.moving=true;t.st=t.x>L.x0&&t.x<L.x1?'cross':'home'}
      else if(t.goal!=null&&Math.abs(t.goal-t.x)>3&&!(t.rest-->0)){const h=homeX(t);if(Math.abs(h-t.x)>grid*.3)goHome(t)}}
    if(!running&&!falling){if(onBridge){settle(150);if(frame%6===0)info();if(maxStress>.55&&frame%Math.max(10,Math.round(46-maxStress*30))===0)creak()}else if(wasOn){reset();info()}}
    wasOn=onBridge}
  let wasOn=false;
  /* a road all the way across at ground height */
  function deckOpen(){for(let x=L.x0+grid*.25;x<L.x1;x+=grid*.5)if(!surfaces(x).some(s=>s.b&&!steep(s.b)))return false;return beams.some(b=>b.m==='road')}
  function collapse(){if(falling||running)return;falling=true;for(const n of nodes){n.px=n.x;n.py=n.y}for(const t of toys)if(t.st==='on'){t.st='fall';t.vy=1}noise(.6,500,.8,.25,0,120);onBridge=wasOn=false;g.later(()=>{if(falling&&!running){reset();info()}},2300)}
  function drawToy(t){if(small(t)&&t.st==='home')return;const n=picOf(t),w=tw(t),q=t.sp.x*.5,flip=t.face<0,wob=t.st==='held'?Math.sin(frame*.3)*.09:t.st==='fall'?Math.sin(frame*.4)*.2:t.st==='on'&&maxStress>.7?Math.sin(frame*.9)*.03:t.st==='swim'?Math.sin(frame*.08)*.12:0,br=calm()?0:Math.sin(now()*2+t.ph)*.008;
    const sx=1+q-br,sy=1-q+br,ay=.985;if(t.st==='home'||t.st==='cross'){ctx.fillStyle='rgba(58,60,80,.18)';ctx.beginPath();ctx.ellipse(t.x,t.y+grid*.02,w*.4,grid*.1,0,0,7);ctx.fill()}
    if(t.st==='swim'){ctx.save();ctx.beginPath();ctx.rect(t.x-w,0,w*2,t.y-grid*.28);ctx.clip()}
    pic(n,t.x,t.y,w,{ay,sx,sy,flip,rot:wob});const E=EYES[n]||(t.D.walk?/cheer/.test(n)?null:EYES[/worry/.test(n)?'goatw':'goat']:null),[pw]=art.size(K,n);
    if(E&&pw>2)for(const[ex,ey,r]of E){const dx=(ex-.5)*w*sx*(flip?-1:1),dy=(ey-ay)*w*ratio(n)*sy,c=Math.cos(wob),s=Math.sin(wob);pupil(t.x+dx*c-dy*s,t.y+dx*s+dy*c,r*w/pw,t.ph)}
    if(t.st==='swim')ctx.restore()}
  let look=[500,300];
  function pupil(x,y,r,ph=0){const bl=((now()+ph*1.3)%4.4)<.13,dx=look[0]-x,dy=look[1]-y,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/60)*r*.4;if(bl){ctx.strokeStyle=INK;ctx.lineWidth=Math.max(1.6,r*.35);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-r*.9,y);ctx.lineTo(x+r*.9,y);ctx.stroke();return}
    ctx.fillStyle=INK;ctx.beginPath();ctx.arc(x+dx/d*k,y+dy/d*k,r*.55,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+dx/d*k-r*.18,y+dy/d*k-r*.2,r*.17,0,7);ctx.fill()}
  /* ---------- sky and river life ---------- */
  const clouds=[0,1,2].map(i=>({x:Math.random(),y:.1+i*.1,n:i%2?'cloud_b':'cloud_a',w:[4.6,3.4,3.8][i],v:rnd(.5,1.2),sp:art.spring(.14,.85),dx:0,dy:0,rain:0}));
  let wet=Math.random()<.15?420:0,bow=0,sunT=0,sunS=art.spring(.12,.86),trout={t:-rnd(60,200),x:.5},otter={x:.4,sp:art.spring(.14,.85),mood:0};
  const sunAt=()=>[L.W*(L.W>L.H?.2:.24),L.H*(L.W>L.H?.2:.17),clamp(Math.min(L.W,L.H)*.24,84,150)];
  const birds=[0,1,2].map(i=>({x:-60-i*80,y:120+i*30,st:'fly',tx:0,ty:0,t:rnd(100,400),ph:i*2,sp:art.spring(.18,.8),dir:1,node:null}));
  const scare=q=>{q.st='fly';q.node=null;q.t=rnd(160,420);q.tx=rnd(.1,.9)*L.W;q.ty=rnd(.12,.35)*L.H;q.sp.kick(.2);tone(1900,.07,'sine',.05,0,2500);tone(2300,.08,'sine',.05,.09,1700)};
  function perch(q){const free=nodes.filter(n=>!n.fixed&&!birds.some(r=>r.node===n));if(free.length&&!live()&&Math.random()<.75){const n=free.sort((a,b)=>a.oy-b.oy)[Math.floor(Math.random()*Math.min(3,free.length))];q.node=n;q.tx=n.ox;q.ty=n.oy-grid*.1}
    else{const p=pick(PROPS.filter(p=>/cabin|pine|tree|tent|sign/.test(p.n)&&propX(p)>0&&propX(p)<L.W)||[]);if(!p){q.t=200;return}q.node=null;q.tx=propX(p);q.ty=ground-grid*.2-p.w*grid*ratio(p.n)*.97}q.st='come'}
  function stepLife(){const u=grid;for(const c of clouds){c.sp.step();if(!calm())c.x+=c.v*.00012;if(c.x>1.2)c.x=-.2;c.dx*=.996;c.dy*=.99;c.px=c.x*L.W+c.dx;c.py=c.y*L.H+c.dy;if(c.rain>0){c.rain--;if(frame%4===0)bitsP.add({key:K,name:'rain',x:c.px+rnd(-.4,.4)*c.w*u,y:c.py+u*.5,vx:-.6,vy:5,g:.1,drag:1,life:80,size:u*.16});if(c.rain===1){bow=560;chime(4)}}}
    if(wet>0){wet--;if(frame%2===0)bitsP.add({key:K,name:'rain',x:rnd(0,L.W+60),y:-10,vx:-1.4,vy:9,g:.05,drag:1,life:95,size:u*.18});if(wet===1)bow=620}if(bow>0)bow--;if(sunT>0)sunT--;sunS.step();
    for(const p of PROPS)p.sp.step();otter.sp.step();if(otter.mood>0)otter.mood--;otter.x=.5+Math.sin(now()*.22)*.24;
    if(++trout.t===0){trout.x=rnd(.25,.75);trout.d=Math.random()<.5?1:-1}if(trout.t===2||trout.t===46)splash(L.x0+(L.x1-L.x0)*trout.x+(trout.t>9?trout.d*grid*1.1:0),false);if(trout.t>60)trout.t=-rnd(260,620);
    for(const q of birds){q.sp.step();if(q.st==='sit'){if(q.node){if(!nodes.includes(q.node)){scare(q);continue}q.x=q.node.x;q.y=q.node.y-u*.1;if(running||maxStress>.6&&onBridge)scare(q)}else if(!--q.t)scare(q)}
      else{const dx=q.tx-q.x,dy=q.ty-q.y,d=Math.hypot(dx,dy)||1,v=Math.min(u*.075,d*.06+.4);q.x+=dx/d*v;q.y+=dy/d*v+(q.st==='fly'?Math.sin(now()*3+q.ph)*.4:0);if(Math.abs(dx)>4)q.dir=Math.sign(dx);
        if(q.st==='come'){if(d<3){q.st='sit';q.t=Math.round(rnd(300,900));q.sp.kick(.2)}}else{if(d<20){q.tx=rnd(.08,.92)*L.W;q.ty=rnd(.12,.38)*L.H}if(--q.t<=0)perch(q)}}}}
  function drawBird(q){const T=now(),n=q.st==='sit'?'bird_sit':Math.sin(T*16+q.ph)>0?'bird_a':'bird_b',w=grid*1.05,s=q.sp.x*.5;pic(n,q.x,q.y,w,{ay:q.st==='sit'?.93:.6,flip:q.dir<0,sx:1+s,sy:1-s+(q.st==='sit'?Math.sin(T*3+q.ph)*.015:0)});if(art.size(K,n)[0]>2)pupil(q.x+(q.dir<0?-1:1)*(128/180-.5)*w,q.y+(62/152-(q.st==='sit'?.93:.6))*w*152/180,8*w/180,q.ph)}
  /* ---------- poke and carry ---------- */
  function thing(x,y){let best=null,bd=1e9;for(const t of toys){if(small(t)&&t.st==='home'||t.st==='hop')continue;const cy=t.y-th(t)*.45,dx=Math.abs(t.x-x)/(tw(t)*.46),dy=Math.abs(cy-y)/(th(t)*.52),d=Math.max(dx,dy);if(d<1.05&&d<bd){bd=d;best=t}}if(best)return{t:best};
    for(const q of birds)if(Math.hypot(q.x-x,q.y-grid*.4-y)<Math.max(24,grid*.6))return{bird:q};const p=truckPose();if(!running&&Math.abs(x-p.x)<grid*1.5&&y<p.y&&y>p.y-grid*2.2)return{truck:true};
    for(const c of clouds)if(Math.abs(x-c.px)<c.w*grid*.46&&Math.abs(y-c.py)<c.w*grid*.22)return{c};const[sx,sy,sr]=sunAt();if(Math.hypot(x-sx,y-sy)<sr*.5)return{sun:true};
    for(const o of PROPS){const w=o.w*grid;if(Math.abs(x-propX(o))<w*.45&&y<ground&&y>ground-w*ratio(o.n))return{p:o}}
    for(const o of DEEP){const c=deepAt(o);if(c&&Math.abs(x-c[0])<o.w*grid*.45&&Math.abs(y-c[1])<o.w*grid*ratio(o.n)*.48)return{deep:o}}
    const R=riverY();if(y>R-grid*.3&&x>L.x0&&x<L.x1){const ox=L.x0+(L.x1-L.x0)*otter.x;return Math.abs(x-ox)<grid?{otter:true}:{river:true}}
    if(y>ground+grid*2.3&&Math.abs(x-(L.x0+L.x1)/2)<grid*1.6)return{fall:true};return null}
  function touchThing(h,x,y){const u=grid;if(h.t){const t=h.t;t.st='held';t.b=null;t.on=null;h.dx=t.x-x;h.dy=t.y-y;t.sp.kick(.14);voiceOf(t)}
    else if(h.bird)scare(h.bird);else if(h.c){h.c.sp.kick(.24);h.c.rain=h.c.rain>0?0:300;h.dx=h.c.px-x;h.dy=h.c.py-y;noise(.8,3000,.6,.05)}
    else if(h.sun){sunS.kick(.3);sunT=80;if(wet>0){wet=1}[0,.09,.18].forEach((w,i)=>tone(620+i*130,.12,'triangle',.1,w))}
    else if(h.p){const p=h.p,px=propX(p),top=ground-p.w*u*ratio(p.n);p.sp.kick(.26);if(/pine|tree|bush/.test(p.n)){toss(['leaf'],px,top+u,7,3,.42,{g:.03,drag:.95,life:110});noise(.3,1800,1,.09);const q=birds.find(q=>q.st!=='sit');if(q){q.x=px;q.y=top+u*.6;scare(q)}}
      else if(p.n==='cabin'){toss(['puff'],px+p.w*u*.24,top,5,1.6,.6,{g:-.02,life:80});tone(520,.09,'square',.06);tone(520,.09,'square',.06,.18)}else if(p.n==='tent'){tone(90,.6,'sawtooth',.06,0,60);p.up=90}
      else if(p.n==='toolbox'){tone(1200,.1,'sine',.08);tone(1650,.12,'sine',.06,.09);toss(['bolt'],px,top+u*.3,6,5,.3)}else if(p.n==='logs'){tone(300,.08,'triangle',.16,0,190);tone(240,.08,'triangle',.16,.1,150)}else if(p.n==='flowers'){sparkle();toss(['heart'],px,top,3,2,.3,{g:-.02,life:70})}else{thud();toss(['puff'],px,top,3,2,.4,{g:0})}}
    else if(h.deep){const p=h.deep,[px,py]=deepAt(p);p.sp.kick(.26);p.up=90;if(p.n==='d_gems'){[0,2,4,7].forEach((k,i)=>g.later(()=>chime(k),i*80));toss(['star'],px,py-u*.4,5,3,.3,{g:.02})}else if(p.n==='d_fossil'){for(let i=0;i<6;i++)tone(700+i*110,.05,'triangle',.1,i*.06)}else if(p.n==='d_fox'){tone(620,.12,'triangle',.1,0,900);toss(['heart'],px,py-u*.6,2,2,.3,{g:-.02,life:70})}else{tone(240,.12,'triangle',.12,0,420);toss(['puff'],px-u*.3,py-u*.5,3,1.4,.4,{g:-.02,life:70})}}
    else if(h.otter){otter.sp.kick(.3);otter.mood=70;tone(900,.08,'sine',.08,0,1300);tone(1100,.1,'sine',.08,.1,1500);splash(x,false)}else if(h.river){splash(x,false);if(trout.t<-4)trout.t=-3}
    else if(h.fall){toss(['drop'],x,y,8,5,.3);noise(.5,2400,1,.1,0,600)}else if(h.truck){bearWave=70;honk()}}
  function dragThing(h,x,y){if(h.t){const t=h.t;t.vx=lerp(t.vx,x+h.dx-t.x,.5);t.vy=lerp(t.vy,y+h.dy-t.y,.5);if(Math.abs(t.vx)>2)t.face=Math.sign(t.vx);t.x=x+h.dx;t.y=y+h.dy}else if(h.c){h.c.dx+=x+h.dx-h.c.px;h.c.dy+=y+h.dy-h.c.py}}
  function dropThing(h,moved){if(h.t){const t=h.t;t.st='fall';t.goal=homeX(t);t.vx=moved?clamp((h.vx||0)*.3,-4,4):0;t.vy=moved?clamp((h.vy||0)*.3,-6,5):-5*PS();if(t.y>ground+grid*.2&&(t.x<L.x0||t.x>L.x1)){t.y=ground-grid*.3;t.vy=-3}}
    else if(h.truck&&!moved&&!running)g.later(()=>{if(!running)stage.querySelector('#go').click()},260)}
  /* ---------- drawing ---------- */
  function strip(n,y,w,spd){const h=w*ratio(n),T=calm()?0:now(),off=((T*spd)%w+w)%w;for(let x=L.x0-grid*1.6-off;x<L.x1+grid*1.8;x+=w-1)pic(n,x,y+Math.sin(T*1.3+spd)*2,w,{ax:0,ay:.12,h})}
  function scene(){const W=L.W,H=L.H,ry=riverY(),T=now(),sk=skyLayer();try{ctx.drawImage(sk.a,0,0,W,H)}catch(e){}
    if(bow>0)pic('rainbow',(L.x0+L.x1)/2,ground-grid*.2,Math.min(W*.8,grid*15),{ay:1,alpha:Math.min(1,bow/80)*.85});
    {const[x,y,s]=sunAt(),q=1+sunS.x*.3;pic('sun',x,y,s*q,{rot:Math.sin(T*.4)*.06+sunS.x,alpha:wet>0?.45:1});if(sunT>0){ctx.strokeStyle='#7a3f22';ctx.lineWidth=s*.03;ctx.lineCap='round';for(const d of[-1,1]){ctx.beginPath();ctx.arc(x+d*s*.11,y+s*.0,s*.06,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}}else for(const d of[-1,1]){ctx.fillStyle='#fffdf4';ctx.beginPath();ctx.arc(x+d*s*.11,y-s*.03,s*.062,0,7);ctx.fill();pupil(x+d*s*.11,y-s*.03,s*.062,3)}}
    for(const c of clouds){const q=c.sp.x;pic(c.rain>0||wet>0?'cloud_rain':c.n,c.px,c.py,c.w*grid*(1+q*.4),{sy:1-q*.6})}
    strip('water_b',ry-grid*.12,grid*7,-9);{const ox=L.x0+(L.x1-L.x0)*otter.x,w=grid*1.9*(1+otter.sp.x*.4);pic('otter',ox,ry+grid*.22+Math.sin(T*1.6)*3,w,{ay:.8,rot:Math.sin(T*1.1)*.05+(otter.mood>0?Math.sin(T*14)*.12:0)});if(art.size(K,'otter')[0]>2){pupil(ox+(44/300-.5)*w,ry+grid*.22+Math.sin(T*1.6)*3+(56/130-.8)*w*130/300,7*w/300,1);pupil(ox+(66/300-.5)*w,ry+grid*.22+Math.sin(T*1.6)*3+(58/130-.8)*w*130/300,7*w/300,1)}}
    if(trout.t>=0&&trout.t<48){const k=trout.t/48,x=L.x0+(L.x1-L.x0)*trout.x+trout.d*(k-.1)*grid*1.4;pic('trout',x,ry+grid*.4-Math.sin(k*Math.PI)*grid*2.1,grid*1.35,{flip:trout.d>0,rot:trout.d*(k-.5)*2.2})}}
  function front(){const ry=riverY(),T=now();strip('water_a',ry+grid*.42,grid*6,14);try{ctx.drawImage(skyC.b,0,0,L.W,L.H)}catch(e){}
    for(const p of DEEP){const c=deepAt(p);if(!c)continue;const q=p.sp.step()*.4,w=p.w*grid;if(p.up>0)p.up--;pic(p.n,c[0],c[1],w,{sx:1+q,sy:1-q,rot:p.n==='d_fossil'&&p.up>0?Math.sin(p.up*.5)*.05:0});if(p.n==='d_mole'&&art.size(K,'d_mole')[0]>2)for(const[ex,ey]of[[158,106],[182,104]])pupil(c[0]+(ex/260-.5)*w,c[1]+(ey/200-.5)*w*200/260,9*w/260,6)}
    for(const p of PROPS){const q=p.sp.x*.5,sw=calm()||!/pine|tree|flowers/.test(p.n)?0:Math.sin(T*1.1+p.ph)*.018;pic(p.n,propX(p),ground-grid*.14,p.w*grid,{ay:.985,sx:1+q,sy:1-q,rot:sw+(q&&/pine|tree|sign/.test(p.n)?q*.5:0),flip:p.s===1&&p.n!=='sign'&&p.n!=='cabin'});if(p.up>0){p.up--;pic('bear_ok',propX(p)+grid*.1,ground-grid*.1,grid*1.3,{ay:1,sy:Math.min(1,p.up/12,(90-p.up)/10)})}else if(p.n==='tent'&&art.size(K,'tent')[0]>2){const w=p.w*grid;for(const e of[122,146])pupil(propX(p)+(p.s?-1:1)*(e/270-.5)*w,ground-grid*.14+(158/200-.985)*w*200/270,9*w/270,4)}}}
  /* a painted beam: its texture is laid along the (slightly bowed) line in short pieces */
  function lay(n,p0,c,p1,h,alpha=1){const a=art._A.get(K),r=a&&a.ok&&a.map[n];if(!r)return;const bowed=Math.abs((p0[0]+p1[0])/2-c[0])+Math.abs((p0[1]+p1[1])/2-c[1])>1.5,N=bowed?7:1,at=t=>[(1-t)*(1-t)*p0[0]+2*t*(1-t)*c[0]+t*t*p1[0],(1-t)*(1-t)*p0[1]+2*t*(1-t)*c[1]+t*t*p1[1]],len=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),su=Math.min(r[2],len/grid*(r[2]/4.3));
    ctx.save();ctx.globalAlpha*=alpha;for(let i=0;i<N;i++){const A=at(i/N),B=at((i+1)/N),l=Math.hypot(B[0]-A[0],B[1]-A[1]);ctx.save();ctx.translate(A[0],A[1]);ctx.rotate(Math.atan2(B[1]-A[1],B[0]-A[0]));if(Math.abs(p1[0]-p0[0])>1&&p1[0]<p0[0])ctx.scale(1,-1);ctx.drawImage(a.img,r[0]+su*i/N,r[1],su/N,r[3],-.5,-h/2,l+1,h);ctx.restore()}ctx.restore()}
  const THICK={wood:.3,steel:.34,road:.42};
  function beam(b){const M=MATS[b.m],h=grid*THICK[b.m];let r=0;if(live())r=clamp(b.s/M.lim,-1,1);
    let ax=b.a.x,ay=b.a.y,bx=b.b.x,by=b.b.y;const grow=b.born?Math.min(1,(performance.now()-b.born)/140):1;if(grow<1){const e=1+2.7*Math.pow(grow-1,3)+1.7*Math.pow(grow-1,2);bx=ax+(bx-ax)*e;by=ay+(by-ay)*e}
    const dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1;let nx=-dy/l,ny=dx/l;if(ny<0){nx=-nx;ny=-ny}const bow2=r<0?-r*grid*.22:0,c=[(ax+bx)/2+nx*bow2,(ay+by)/2+ny*bow2];
    const line=(w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(c[0],c[1],bx,by);ctx.stroke()};
    if(Math.abs(r)>.75)line(h+12,`rgba(204,60,50,${.28+.22*Math.sin(frame*.4)})`);lay('b_'+b.m,[ax,ay],c,[bx,by],h);
    /* stress as a wet wash of colour: red is pulled, blue is squeezed */
    if(Math.abs(r)>.04)line(h*.62,`rgba(${r>0?'206,48,44':'38,92,190'},${Math.min(.72,Math.pow(Math.abs(r),.7)*.75)})`)}
  /* the bear and the truck: it looks worried when the bridge strains, yells when it falls */
  function drawTruck(){const s=grid,p=truckPose(),tr=truck||{},moving=running&&!result&&truck,b=moving&&!calm()?Math.abs(Math.sin(p.x/grid*2.4))*s*.06:0,face=result==='fail'&&truck?'yell':result==='win'||bearWave>0?'joy':running&&maxStress>.7?'worry':'ok';if(bearWave>0)bearWave--;
    ctx.save();ctx.globalAlpha=Math.max(0,1-(tr.sink||0));ctx.translate(p.x,p.y-s*.55-b);ctx.rotate((tr.a||0)+(tr.spin||0));const shiver=!truck&&!calm()?Math.sin(frame*.5)*s*.006:0,bw=s*1.28,bx=.86*s,by=-.36*s+shiver;
    pic('bear_'+face,bx,by,bw,{ay:1,rot:face==='joy'?Math.sin(frame*.25)*.06:0});if(face!=='joy'&&art.size(K,'bear_ok')[0]>2){const r=(face==='yell'?15:face==='worry'?12:10)*bw/210,y=by+((face==='yell'?80:82)-236)*bw/210,a=(tr.a||0),lx=look[0],ly=look[1];look=[lx-p.x,ly-(p.y-s*.55)];pupil(bx+(76/210-.5)*bw,y,r,2);pupil(bx+(130/210-.5)*bw,y,r,2);look=[lx,ly]}
    pic(vehicle,0,.15*s+shiver,3.2*s,{ax:234/480,ay:287/346});for(const wx of[-.9,.9])pic('wheel',wx*s,.15*s,.66*s,{rot:p.x/(.3*s)});
    const kg=L.lv.load+truckRide;ctx.font=`${Math.round(s*.34)}px CaveatBrush,Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';const t=`${fmt(kg,1)} t`,w=(ctx.measureText(t).width||s*.6)+s*.22;ctx.fillStyle='#fffaf0';ctx.strokeStyle=INK;ctx.lineWidth=1.8;ctx.beginPath();ctx.roundRect(-.62*s-w/2,-.36*s,w,.38*s,.08*s);ctx.fill();ctx.stroke();ctx.fillStyle=INK;ctx.fillText(t,-.62*s,-.16*s);ctx.restore()}
  function draw(){ctx.setTransform(dims.d,0,0,dims.d,0,0);stepToys();stepLife();scene();front();
    if(!truck)drawTruck();for(const t of toys)if(t.st==='home'&&!t.D.walk)drawToy(t);
    /* build grid: faint pencil crosses */
    if(!running){ctx.strokeStyle='rgba(58,50,48,.3)';ctx.lineWidth=1.6;ctx.beginPath();for(let x=L.x0-grid*2;x<=L.x1+grid*2;x+=grid)for(let y=ground-grid*6;y<=ground+grid*2;y+=grid){if(y>=ground&&(x<L.x0||x>L.x1))continue;ctx.moveTo(x-3.5,y);ctx.lineTo(x+3.5,y);ctx.moveTo(x,y-3.5);ctx.lineTo(x,y+3.5)}ctx.stroke()}
    /* triangles glow softly; a brand-new one flashes */
    for(const T of trisList()){const fl=triFlash.find(f=>f.T.every(q=>T.includes(q)));const a=fl?Math.max(.22,.7-fl.t/60):.22+Math.sin(frame*.05)*.05;
      ctx.fillStyle=`rgba(240,190,69,${a})`;ctx.beginPath();ctx.moveTo(T[0].x,T[0].y);ctx.lineTo(T[1].x,T[1].y);ctx.lineTo(T[2].x,T[2].y);ctx.closePath();ctx.fill()}
    for(let i=triFlash.length-1;i>=0;i--)if(++triFlash[i].t>60)triFlash.splice(i,1);
    for(const b of beams)if(!b.broken&&b.m!=='road')beam(b);for(const b of beams)if(!b.broken&&b.m==='road')beam(b);
    /* broken halves tumbling down */
    for(const p of pieces){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.ang);lay('b_'+p.m,[-p.len/2,0],[0,0],[p.len/2,0],grid*THICK[p.m],Math.max(0,p.l));ctx.restore()}
    const t=now(),bare=!beams.length&&!running;
    for(const n of nodes){if(n.fixed)pic('peg',n.x,n.y,grid*(bare?.52+Math.sin(t*4.5)*.07:.46));else pic('bolt',n.x,n.y,grid*.34,{rot:(n.ox+n.oy)*.7})}
    for(const q of rings){const k=q.t/24;if(q.w)pic('ring',q.x,q.y,grid*(1+k*2),{alpha:1-k});else{ctx.strokeStyle=`rgba(240,190,69,${1-k})`;ctx.lineWidth=5;ctx.beginPath();ctx.arc(q.x,q.y,8+k*grid*.6,0,7);ctx.stroke()}}
    if(!running)for(const pend of pends.values()){const r=grid*.34+Math.sin(t*6)*3;ctx.strokeStyle='#d9702c';ctx.lineWidth=4;ctx.beginPath();ctx.arc(pend.ox,pend.oy,r,0,7);ctx.stroke();ctx.setLineDash([6,8]);ctx.strokeStyle='rgba(217,112,44,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(pend.ox,pend.oy,grid*4.3,0,7);ctx.stroke();ctx.setLineDash([])}
    for(const dragN of drags){const a=dragN.from||{x:dragN.sx,y:dragN.sy},[x,y]=snap(dragN.x,dragN.y),len=Math.hypot(x-a.x,y-a.y)/grid,ok=len<=4.3,m=mat==='erase'?'wood':mat;
      if(len>.1)lay('b_'+m,[a.x,a.y],[(a.x+x)/2,(a.y+y)/2],[x,y],grid*THICK[m],.8);if(!ok){ctx.strokeStyle='rgba(204,60,50,.7)';ctx.lineWidth=grid*.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(x,y);ctx.stroke()}pic(ok?'bolt':'peg',x,y,grid*.42);
      tag(`${fmt(len,1)} m · $${Math.round(len*10*(MATS[mat]?.cost||1))}`,x+14,y-20)}
    for(const p of puffs)pic('puff',p.x,p.y,p.r*4,{alpha:p.l});for(const q of birds)drawBird(q);
    if(truck)drawTruck();for(const t of toys)if(t.D.walk&&(t.st==='home'||t.st==='cross'))drawToy(t);for(const t of toys)if(t.st==='on'||t.st==='hop'||t.st==='swim')drawToy(t);for(const t of toys)if(t.st==='ride'||t.st==='fall')drawToy(t);
    /* a truck that fell in sits in the water, not on top of it */
    if(truck&&truck.wet&&L.x1-L.x0>grid*2)strip('water_a',riverY()+grid*.42,grid*6,14);
    for(const s of splashes){const k=s.t/28,q=Math.sin(Math.min(1,k*1.1)*Math.PI);if(q>0)pic('splash',s.x,riverY()+grid*.5,grid*(s.b?3.4:1.4)*(.7+k*.4),{ay:1,sy:q,alpha:Math.min(1,q*2)})}
    for(const d of drops)pic('drop',d.x,d.y,Math.max(8,grid*.24),{alpha:d.l});bitsP.draw(ctx);
    for(const t of toys)if(t.st==='held'){drawToy(t);const w=weightOn(t);tag(`${fmt(w,2)} t`,t.x+tw(t)*.3,t.y-th(t)*.95)}
    drawBudget()}
  function tag(s,x,y){ctx.font='20px CaveatBrush,Nunito,system-ui';ctx.textAlign='left';ctx.textBaseline='alphabetic';const w=ctx.measureText(s).width||80;x=Math.min(x,L.W-w-16);y=Math.max(26,y);ctx.fillStyle='#fffaf0';ctx.strokeStyle=INK;ctx.lineWidth=1.8;ctx.beginPath();ctx.roundRect(x-8,y-20,w+16,28,[4,9,5,8]);ctx.fill();ctx.stroke();ctx.fillStyle=INK;ctx.fillText(s,x,y)}
  const splashes=[];
  /* the money jar: every beam's cost adds up on a bar at the top, so the budget is maths you can see */
  let shownSpent=0;
  function drawBudget(){const b=L.lv.budget,W=L.W;shownSpent+=(spent-shownSpent)*.2;const f=shownSpent/b,bw=Math.min(220,W*.36),bh=24,x=W-bw-18,y=16;
    ctx.save();ctx.fillStyle='#fffaf0';ctx.strokeStyle=INK;ctx.lineWidth=2.2;ctx.beginPath();ctx.roundRect(x-14,y-6,bw+24,bh+12,[6,14,8,12]);ctx.fill();ctx.stroke();ctx.fillStyle='#ead9b8';ctx.beginPath();ctx.roundRect(x,y,bw,bh,[4,9,5,8]);ctx.fill();
    ctx.fillStyle=f>1?'#d9604c':f>.85?'#e2934a':f<.7?'#9dbb6c':'#f0be45';ctx.beginPath();ctx.roundRect(x,y,Math.max(0,Math.min(1,f))*bw,bh,[4,9,5,8]);ctx.fill();
    ctx.strokeStyle='rgba(58,50,48,.6)';ctx.lineWidth=2;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(x+bw*.7,y);ctx.lineTo(x+bw*.7,y+bh);ctx.stroke();ctx.setLineDash([]);pic('i_money',x-20,y+bh/2,46);
    ctx.fillStyle=INK;ctx.font='20px CaveatBrush,Nunito,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('$'+Math.round(spent)+' of $'+b,x+bw/2+8,y+bh/2+1);ctx.restore()}
  function resize(){const nd=fitCanvas(cv);const ch=Math.abs(nd.w-dims.w)>2||Math.abs(nd.h-dims.h)>2;dims=nd;if(!ch||!L)return;
    /* remember every dot in grid squares, rescale, put them back */
    const ox0=L.x0,og=ground,ogr=grid;const cellsOf=n=>[Math.round((n.ox-ox0)/ogr),Math.round((n.oy-og)/ogr)];const keep=nodes.map(cellsOf);
    geo(true);nodes.forEach((n,i)=>{const[cx,cy]=keep[i];n.ox=L.x0+cx*grid;n.oy=ground+cy*grid});
    clearBridge();for(const t of toys){t.seen=t.st==='held';if(!t.seen)t.st='home'}for(const b of beams)b.rest=Math.hypot(b.b.ox-b.a.ox,b.b.oy-b.a.oy);for(const[sd,p]of pends)if(!nodes.includes(p))pends.delete(sd);reset();info()}
  const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  kbPointer(g,cv);
  g.key(e=>{const k=e.key.toLowerCase();const m={1:'road',2:'wood',3:'steel',x:'erase'}[k];if(m){ui.top.querySelector(`[data-bm="${m}"]`).click();return true}
    if(k==='z'||k==='backspace'){undo();return true}if(k==='t'||(k==='enter'&&!document.querySelector('.kcur:not([hidden])'))){stage.querySelector('#go').click();return true}
    if(k==='n'){stage.querySelector('#nx').click();return true}return false});
  load(learn.spot('bridge'));ui.hint('Drag from the red dots to build. Make triangles, then test it!',5500);
  g.loop(()=>{frame++;if(falling&&!running)fall();if(running){sim();driveTruck();if(frame%6===0)info();
    /* the bridge creaks when a beam is close to its breaking point: the closer, the more often */
    if(!result&&maxStress>.55&&frame%Math.max(10,Math.round(46-maxStress*30))===0)creak()}
    if(result==='fail')dropTruck();stepFx();draw()});
  /* Keep and bring back bridges (js/makes.js): nodes in grid squares from the left bank, beams by node index. */
  function snapshot(){if(!beams.length)return null;const gx=n=>+((n.ox-L.x0)/grid).toFixed(2),gy=n=>+((n.oy-ground)/grid).toFixed(2);
    return{li,c:cells,n:nodes.map(n=>[gx(n),gy(n),n.fixed?1:0]),b:beams.map(b=>[nodes.indexOf(b.a),nodes.indexOf(b.b),b.m])}}
  function rebuild(d){load(d.li|0,(d.c|0)||lvAt(d.li|0).cells);const map=d.n.map(([x,y,f])=>{const X=L.x0+x*grid,Y=ground+y*grid;return nodeAt(X,Y)||(f?null:mk(X,Y))});
    for(const [a,b,m] of d.b){const A=map[a],B=map[b];if(A&&B&&MATS[m])beams.push({a:A,b:B,m,rest:Math.hypot(B.ox-A.ox,B.oy-A.oy),s:0})}info()}
  makesBar(ui.top,{game:'bridge',canvas:ui.cv,get:snapshot,put(d){rebuild(d);saveNow()}});
  for(const[k,i,n]of[['keep','i_keep','Keep'],['open','i_open','My makes']]){const b=ui.top.querySelector(`[data-mk="${k}"]`);if(b)b.innerHTML=`${ic(i,24)} ${n}`}
  /* The bridge on screen is kept for each child, so leaving and coming back finds it again (on the same level). */
  function saveNow(){try{const d=snapshot();if(d)localStorage.setItem(nowKey(),JSON.stringify(d));else localStorage.removeItem(nowKey())}catch(e){}}
  g.onEnd(saveNow);g.listen(document,'visibilitychange',()=>{if(document.hidden)saveNow()});
  try{const d=JSON.parse(localStorage.getItem(nowKey())||'null');if(d&&d.li===li&&Array.isArray(d.n)&&Array.isArray(d.b)&&d.b.length){rebuild(d);g.later(()=>{const t='Here is your bridge from last time!';ui.hint(t,4000);if(!(typeof voice==='object'&&voice.has(t)))learn.say(t)},300)}}catch(e){}
  GAMES.bridge._debug={peak:()=>peak,get nodes(){return nodes},get beams(){return beams},L:()=>L,grid:()=>grid,addBeam(ax,ay,bx,by,m){const a=nodeAt(ax,ay)||mk(ax,ay),b=nodeAt(bx,by)||mk(bx,by);beams.push({a,b,m,rest:Math.hypot(bx-ax,by-ay),s:0});info()},go(){stage.querySelector('#go').click()},get result(){return result},load,get toys(){return toys},get stress(){return maxStress},set fixed(v){fixedLv=!!v}};
}});
