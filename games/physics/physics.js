/* ============================================================
   PHYSICS LAB — Matter.js sandbox with a custom renderer
   ============================================================ */
const MATTER_URL='matter.min.js';
/* Loads the physics engine once. If a load failed (offline before the app was cached), the next attempt really
   retries instead of waiting forever on the dead script tag. */
function loadMatter(ok,fail){
  if(window.Matter)return ok();
  let s=document.querySelector('script[data-matter]');
  if(s&&s.dataset.failed){s.remove();s=null}
  if(!s){s=document.createElement('script');s.src=MATTER_URL;s.dataset.matter='1';s.addEventListener('error',()=>{s.dataset.failed='1'},{once:true});document.head.appendChild(s)}
  s.addEventListener('load',ok,{once:true});s.addEventListener('error',fail,{once:true});
}
defineGame('physics',{
init(stage,g){
  stage.innerHTML='<div class="loading">Getting the lab ready…</div>';
  const tryLoad=()=>loadMatter(()=>{if(g.alive)physicsLab(stage,g)},()=>{if(!g.alive)return;stage.innerHTML='<div class="loading"><div>The physics engine could not load.<br>Check the internet connection, then <button class="pbtn go" id="retry">Try again</button></div></div>';
    stage.querySelector('#retry').addEventListener('click',()=>{stage.innerHTML='<div class="loading">Getting the lab ready…</div>';tryLoad()})});
  tryLoad();
}});

function physicsLab(stage,g){
  const {Engine,Bodies,Body,Composite,Constraint,Query,Events,Vector,Sleeping}=Matter;
  const wake=b=>{if(b&&b.isSleeping)Sleeping.set(b,false)};const wakeAll=()=>Composite.allBodies(world).forEach(wake);
  const CC=o=>{const w=o.plugin&&o.plugin.wb;delete o.plugin;const c=Constraint.create(o);c.plugin={wb:w||{}};return c};
  const TOOLS=[['grab','✋','Grab'],['add','➕','Add'],['ramp','📏','Ramp'],['shape','✏️','Draw'],['pin','📌','Pin'],['boom','💥','Boom'],['erase','🧽','Erase']];
  const SCENES=[['play','🎢','Playground'],['domino','🁢','Dominoes'],['tower','🏰','Tower'],['cars','🏁','Race'],['puzzle','🧩','Puzzles'],['exdrop','⬇️','Drop race'],['exramp','⛷️','Ramp race'],['exswing','🕰️','Swings'],['exbounce','🏀','Bounce'],['empty','🧹','Empty']];
  const GRAV=[['earth','🌍','Earth',1,'On Earth, things fall down.'],['moon','🌙','Moon',.165,'On the Moon, gravity is only 1/6 as strong and there is no air. Things fall slowly, and even balloons fall!'],['space','🚀','Space',0,'In space, there is no gravity. Everything floats!'],['flip','🙃','Upside down',-1,'Upside down! Now things fall up!']];
  const ITEMS=[
    ['ball','⚽','Bouncy ball','Rubber is bouncy!'],['crate','📦','Crate','Wood!'],['brick','🧱','Brick','Stone is heavy!'],['ice','🧊','Ice block','Ice is slippery!'],
    ['tri','🔺','Triangle','A triangle!'],['plank','🪵','Plank','A long plank!'],['balloon','🎈','Balloon','Balloons float up!'],['buddy','🙂','Bloop','Hi, I am Bloop!'],
    ['car','🚗','Car','Vroom!'],['rocket','🚀','Rocket','Three, two, one, blast off!'],['bomb','💣','Bomb','Careful! It goes boom!'],['domino','🁢','Dominoes','Push the first one!'],
    ['tower','🏰','Tower','A tall tower!'],['rope','🪢','Swing','Swing it!'],['seesaw','⚖️','Seesaw','Up and down!'],['fan','🌀','Fan','Fans push air!'],['tramp','🤸','Trampoline','Boing!'],
    ['jelly','🍮','Jelly','Wibble wobble!'],['egg','🥚','Egg','Drop it and see what hatches!']];
  /* little mode (a child under 5 playing): five big picture tools and a short toy box of things with faces */
  const LITTLE=players.youngest()<5,LITTLE_ITEMS=['ball','balloon','buddy','jelly','egg','car','crate','rocket','tramp','tower'];
  const COLORS=['#FF4F7B','#FFC83D','#24C786','#2FE0E8','#B78CFF','#FF8A2B','#FF9AD5','#9BEA6E','#FFFFFF'];
  const MAT={
    wood:{density:.002,friction:.6,restitution:.12,snd:'wood'},rubber:{density:.0012,friction:.9,restitution:.82,snd:'boing'},
    stone:{density:.006,friction:.8,restitution:.04,snd:'thud'},ice:{density:.0018,friction:0,frictionStatic:0,restitution:.15,snd:'tink'},
    metal:{density:.004,friction:.5,restitution:.2,snd:'clank'},soft:{density:.0015,friction:.8,restitution:.3,snd:'oof'},air:{density:.0004,friction:.3,restitution:.6,frictionAir:.03,snd:'squeak'}};

  stage.innerHTML=`<div class="simwrap"><div class="simarea"><canvas class="simcv" aria-label="Physics play area"></canvas><div class="simhint" id="hint"></div>
      <div class="puzhud" id="puz" hidden><span class="plv" id="plv"></span><button class="pbtn go" id="pgo">▶ Go!</button><button class="pbtn" id="preset">↺ Try again</button><button class="pbtn" id="pnext">Next ➜</button></div></div>
    <div class="dock"><div class="drow wrap" id="tools">
      ${TOOLS.map(t=>`<button class="tool" data-t="${t[0]}"${t[0]==='add'?' aria-haspopup="menu"':''}><span class="ti">${t[1]}</span>${t[2]}${t[0]==='add'?'<span class="caret">▾</span>':''}</button>`).join('')}<span class="sep"></span>
      <button class="tool" id="grav"><span class="ti">🌍</span>Earth</button><button class="tool" id="slow"><span class="ti">🐢</span>Slow-mo</button><button class="tool" id="pause"><span class="ti">⏸️</span>Freeze</button><button class="tool" id="see"><span class="ti">👁️</span>Forces</button><button class="tool" id="again"><span class="ti">↺</span>Again</button><span class="sep"></span>
      <button class="tool scene" id="scenes" aria-haspopup="menu"><span class="ti">🎬</span>Scenes<span class="caret">▾</span></button></div></div></div>`;
  const cv=stage.querySelector('canvas'),ctx=cv.getContext('2d'),hintEl=stage.querySelector('#hint');
  const puzEl=stage.querySelector('#puz');
  /* little mode: with a child under 5 playing, only the big simple tools show (grab, add, ramp, boom, erase, again, scenes) */
  if(LITTLE){stage.querySelectorAll('.tool[data-t="pin"],.tool[data-t="shape"],.tool[data-t="erase"],#grav,#slow,#see,#pause,#scenes,.dock .sep').forEach(b=>b.hidden=true);stage.querySelector('.dock').classList.add('phx-little')}
  /* Picture challenge cards: try a thing in a new world. Hits come from spawn() and boom(). */
  var chal=challengeCards(stage.querySelector('.simarea'),g,{game:'physics',cards:[
    {id:'moon',pic:'🌙 + 🎈 = ❓',say:'Go to the Moon and let go of a balloon. Does it float?'},{id:'space',pic:'🚀 + 🧱 = ❓',say:'Go to space and drop a brick. Where does it go?'},
    {id:'flip',pic:'🙃 + ⚽ = ❓',say:'Turn the world upside down and drop a ball.'},{id:'towerboom',pic:'🏰 + 💣 = ❓',say:'Build a tower, then put a bomb next to it.'},
    {id:'fan',pic:'🌀 + 🎈 = ❓',say:'Put a balloon in front of a fan.'},{id:'tramp',pic:'🤸 + ⚽ = ❓',say:'Drop a ball on the trampoline.'}]}),chalTower=false,chalSeen={},mkLog=[['c','play']];
  function chalSpawn(k){if(!chal)return;const w=GRAV[gi][0];chalSeen[k]=true;if(k==='tower')chalTower=true;
    if(k==='balloon'&&w==='moon')chal.hit('moon');if(k==='brick'&&w==='space')chal.hit('space');if(k==='ball'&&w==='flip')chal.hit('flip');
    if((k==='balloon'&&chalSeen.fan)||(k==='fan'&&chalSeen.balloon))chal.hit('fan');if((k==='ball'&&chalSeen.tramp)||(k==='tramp'&&chalSeen.ball))chal.hit('tramp')}
  const ov=fxOverlay(stage.querySelector('.simarea'));let focus=null,eMax=0;
  /* the engine accelerates at GS*1e6 px/s^2 when gravity is 1, so this many pixels make one meter at Earth's 9.8 m/s^2 */
  const PXM=.0015*1e6/9.8;  /* = 153 px per meter, matches GS below */
  function ovUpdate(){const b=focus&&Composite.allBodies(world).includes(focus)?focus:null;const gEff=Math.abs(engine.gravity.y)*GS*1e6/PXM;
    if(!b){ov.set(`<div class="fx hot"><span class="tag">Measure it</span><div class="row">Grab anything to see its numbers.</div></div>
      <div class="fx"><span class="tag">Newton's 2nd law</span><div class="row">${V('F','#E8384F')} = ${V('m','#1D1842')} × ${V('a','#2F6FE0')}</div><div class="row note">Push harder, it speeds up faster. Heavier things need a bigger push.</div></div>`);return}
    const ts=engine.timing.timeScale||1,m=b.mass,v=Math.hypot(b.velocity.x,b.velocity.y)*60/ts/PXM,h=Math.max(0,(H-b.position.y)/PXM),ke=.5*m*v*v,pe=m*gEff*h,tot=ke+pe;eMax=Math.max(eMax*.995,tot,1);
    const bar=(x,c)=>`<span style="display:inline-block;height:12px;width:${Math.round(clamp(x/eMax,0,1)*150)}px;background:${c};border:2px solid #1D1842;border-radius:6px;vertical-align:middle"></span>`;
    ov.set(`<div class="fx hot"><span class="tag">This ${(wbOf(b).kind||'thing').replace('head','buddy').replace('limb','buddy')}</span>
        <div class="row">${V('m','#1D1842')} = <span class="num">${fmt(m,1)}</span> kg &nbsp; ${V('v','#2F6FE0')} = <span class="num" style="color:#2F6FE0">${fmt(v,1)}</span> m/s</div><div class="row">${V('h','#1FA463')} = <span class="num" style="color:#1FA463">${fmt(h,1)}</span> m up</div></div>
      <div class="fx"><span class="tag">Moving energy</span><div class="row">KE = ½${V('m','#1D1842')}${V('v','#2F6FE0')}² = <span class="num">${fmt(ke,0)}</span> J</div><div class="row">${bar(ke,'#2F6FE0')}</div></div>
      <div class="fx"><span class="tag">Height energy</span><div class="row">PE = ${V('m','#1D1842')}${V('g','#9A5BFF')}${V('h','#1FA463')} = <span class="num">${fmt(pe,0)}</span> J</div><div class="row">${bar(pe,'#1FA463')}</div><div class="row note">Drop it! Height energy turns into moving energy.</div></div>
      <div class="fx"><span class="tag">Momentum</span><div class="row">${V('p','#E8384F')} = ${V('m','#1D1842')}${V('v','#2F6FE0')} = <span class="num">${fmt(m*v,0)}</span> kg·m/s</div><div class="row note">gravity here ${V('g','#9A5BFF')} = ${fmt(gEff,2)} m/s²</div></div>`)}
  let dims=fitCanvas(cv),W=dims.w,H=dims.h,u=clamp(Math.min(W,H)/12,26,58);
  const hint=makeHint(hintEl);

  const engine=Engine.create({positionIterations:12,velocityIterations:10,constraintIterations:4,enableSleeping:true});const world=engine.world;const GS=.0015;engine.gravity.scale=GS;
  let tool='grab',item='ball',gi=0,slow=false,paused=false,frame=0,shake=0;
  const parts=[],pins=[];let inks=[];   // fx particles, pins, ink strokes (static ramps)

  /* ---------- boundaries ---------- */
  const B={};
  function bounds(){
    for(const k in B)Composite.remove(world,B[k]);
    const o={isStatic:true,friction:.8,plugin:{wb:{kind:'bound'}}};
    B.floor=Bodies.rectangle(W/2,H+200,W*4,400,o);B.left=Bodies.rectangle(-200,H/2-H,400,H*4,o);B.right=Bodies.rectangle(W+200,H/2-H,400,H*4,o);
    B.top=Bodies.rectangle(W/2,-200,W*4,400,o);
    Composite.add(world,Object.values(B));
  }
  bounds();
  const tag=(b,wb)=>{b.plugin=b.plugin||{};b.plugin.wb=Object.assign({born:frame},wb);return b};
  const wbOf=b=>(b.parent||b).plugin&&(b.parent||b).plugin.wb||{};
  /* real air barely slows a falling ball; the engine default (1% speed lost every frame) drained energy far too fast */
  const opts=(m,extra)=>Object.assign({frictionAir:.0015},MAT[m],extra||{});

  /* ---------- makers ---------- */
  const MK={
    ball(x,y){return roller(tag(Bodies.circle(x,y,u*.62,opts('rubber')),{kind:'ball',mat:'rubber',color:pick(COLORS),face:true}))},
    crate(x,y){return tag(Bodies.rectangle(x,y,u*1.3,u*1.3,opts('wood',{chamfer:{radius:4}})),{kind:'crate',mat:'wood',color:'#D9A066',face:Math.random()<.35})},
    brick(x,y){return tag(Bodies.rectangle(x,y,u*1.8,u*.9,opts('stone',{chamfer:{radius:3}})),{kind:'brick',mat:'stone',color:'#E0664F',face:true,fr:u*.4})},
    ice(x,y){return tag(Bodies.rectangle(x,y,u*1.3,u*1.3,opts('ice',{chamfer:{radius:6}})),{kind:'ice',mat:'ice',color:'#BDEFFF',face:true,fr:u*.5})},
    tri(x,y){return tag(Bodies.polygon(x,y,3,u*.95,opts('wood')),{kind:'poly',mat:'wood',color:pick(COLORS),face:Math.random()<.6})},
    /* a wobbly jelly: soft and bouncy, it squashes twice as much as anything else */
    jelly(x,y){return tag(Bodies.rectangle(x,y,u*1.4,u*1.15,opts('rubber',{chamfer:{radius:u*.42},restitution:.55,density:.0016})),{kind:'jelly',mat:'rubber',color:pick(['#FF7FC8','#9BEA6E','#FFC83D','#B78CFF','#2FE0E8']),face:true,fr:u*.5,squish:2})},
    /* an egg: a hard bump hatches it into a chick */
    egg(x,y){return roller(tag(Bodies.circle(x,y,u*.62,opts('soft',{restitution:.25})),{kind:'egg',mat:'soft',color:'#FFF6E0',face:true}))},
    chick(x,y){return roller(tag(Bodies.circle(x,y,u*.55,opts('soft',{restitution:.45})),{kind:'chick',mat:'soft',color:'#FFD84D',face:true}))},
    plank(x,y){return tag(Bodies.rectangle(x,y,u*5,u*.38,opts('wood',{chamfer:{radius:4}})),{kind:'plank',mat:'wood',color:'#C98B4F'})},
    balloon(x,y){return tag(Bodies.circle(x,y,u*.7,opts('air')),{kind:'balloon',mat:'air',color:pick(COLORS),face:true})},
    bomb(x,y){return roller(tag(Bodies.circle(x,y,u*.55,opts('metal')),{kind:'bomb',mat:'metal',color:'#2A2550',fuse:200}))},
    rocket(x,y){return tag(Bodies.rectangle(x,y,u*.75,u*2,opts('metal',{chamfer:{radius:[u*.36,u*.36,4,4]},density:.0015,frictionAir:.01})),{kind:'rocket',mat:'metal',color:'#F4F6FF',thrust:150})},
  };
  function addOne(k,x,y){const b=MK[k](x,y);Composite.add(world,b);return b}
  function buddy(x,y){
    const grp=Body.nextGroup(true),col=pick(COLORS),o=m=>opts('soft',Object.assign({collisionFilter:{group:grp}},m||{}));
    const head=tag(Bodies.circle(x,y-u*.95,u*.52,o()),{kind:'head',mat:'soft',color:col,face:true,buddy:true});
    const torso=tag(Bodies.rectangle(x,y,u*.8,u*1.05,o({chamfer:{radius:u*.3}})),{kind:'limb',mat:'soft',color:col});
    const limb=(dx,dy,w,h)=>tag(Bodies.rectangle(x+dx,y+dy,w,h,o({chamfer:{radius:w*.48}})),{kind:'limb',mat:'soft',color:col});
    const la=limb(-u*.58,-u*.05,u*.26,u*.75),ra=limb(u*.58,-u*.05,u*.26,u*.75),ll=limb(-u*.22,u*.85,u*.3,u*.75),rl=limb(u*.22,u*.85,u*.3,u*.75);
    const J=(a,pa,b2,pb)=>CC({bodyA:a,pointA:pa,bodyB:b2,pointB:pb,stiffness:.7,length:0,render:{visible:false},plugin:{wb:{kind:'joint'}}});
    const cs=[J(torso,{x:0,y:-u*.5},head,{x:0,y:u*.45}),J(torso,{x:-u*.4,y:-u*.38},la,{x:0,y:-u*.3}),J(torso,{x:u*.4,y:-u*.38},ra,{x:0,y:-u*.3}),
      J(torso,{x:-u*.22,y:u*.48},ll,{x:0,y:-u*.3}),J(torso,{x:u*.22,y:u*.48},rl,{x:0,y:-u*.3})];
    const all=[la,ra,ll,rl,torso,head];all.forEach(b=>b.plugin.wb.group=grp);head.plugin.wb.mates=all;
    Composite.add(world,[...all,...cs]);return head;
  }
  function car(x,y){
    const grp=Body.nextGroup(true),col=pick(['#FF4F5E','#FFC83D','#24C786','#FF8A2B','#B78CFF']);
    const body=tag(Bodies.rectangle(x,y,u*3,u*.85,opts('metal',{collisionFilter:{group:grp},chamfer:{radius:u*.35},density:.0022})),{kind:'car',mat:'metal',color:col,dir:1});
    const wh=dx=>tag(Bodies.circle(x+dx,y+u*.5,u*.55,opts('rubber',{collisionFilter:{group:grp},friction:1,frictionStatic:2,restitution:.2,density:.002})),{kind:'wheel',mat:'rubber',color:'#2A2550'});
    const w1=wh(-u*1.05),w2=wh(u*1.05);
    const ax=(w,dx)=>CC({bodyA:body,pointA:{x:dx,y:u*.5},bodyB:w,stiffness:.5,damping:.08,length:0,plugin:{wb:{kind:'axle'}}});
    body.plugin.wb.wheels=[w1,w2];body.plugin.wb.mates=[body,w1,w2];w1.plugin.wb.car=body;w2.plugin.wb.car=body;
    Composite.add(world,[body,w1,w2,ax(w1,-u*1.05),ax(w2,u*1.05)]);return body;
  }
  function landY(x,y0){const list=Composite.allBodies(world);for(let y=y0;y<H;y+=5){if(Query.point(list,{x,y}).length)return y}return H}
  function dominoes(x,y){const sp=u*.72,n=Math.max(4,Math.min(14,Math.floor((W-x-u)/sp)));for(let i=0;i<n;i++){const xx=x+i*sp,gy=landY(xx,y);
    Composite.add(world,tag(Bodies.rectangle(xx,gy-u*.86,u*.24,u*1.7,opts('wood',{density:.003,friction:.3})),{kind:'domino',mat:'wood',color:COLORS[i%COLORS.length]}))}}
  function tower(x,y){const gy=landY(x,y),bw=u*1.1,bh=u*.62;for(let r=0;r<7;r++)for(let c=0;c<2;c++){const off=r%2?bw*.5:0;
    Composite.add(world,tag(Bodies.rectangle(x+(c-.5)*bw+off-bw*.25,gy-bh*(r+.5)-1,bw-2,bh-1,opts('wood',{chamfer:{radius:3},friction:.8})),{kind:'block',mat:'wood',color:COLORS[(r*2+c)%COLORS.length]}))}}
  function rope(x,y){
    const grp=Body.nextGroup(true),links=[],n=11,sp=u*.42;let prev=null;
    for(let i=0;i<n;i++){const l=tag(Bodies.circle(x,y+sp*(i+1),u*.16,{density:.002,frictionAir:.01,collisionFilter:{group:grp}}),{kind:'link',mat:'soft'});links.push(l);
      Composite.add(world,[l,CC(prev?{bodyA:prev,bodyB:l,length:sp,stiffness:.95,plugin:{wb:{kind:'rope'}}}:{pointA:{x,y},bodyB:l,length:sp,stiffness:.95,plugin:{wb:{kind:'rope',anchor:true}}})]);prev=l}
    const bob=roller(tag(Bodies.circle(x,y+sp*(n+1)+u*.4,u*.55,opts('rubber',{density:.004,collisionFilter:{group:grp}})),{kind:'ball',mat:'rubber',color:pick(COLORS),face:true}));
    Composite.add(world,[bob,CC({bodyA:prev,bodyB:bob,length:u*.55,stiffness:.95,plugin:{wb:{kind:'rope'}}})]);
    links.forEach(l=>l.plugin.wb.rope=links);
  }
  function seesaw(x,y){const gy=landY(x,y),py=gy-u*1.15;
    const base=tag(Bodies.fromVertices(x,gy-u*.4,[[{x:0,y:-u*1.1},{x:u*.8,y:0},{x:-u*.8,y:0}]],{isStatic:true,friction:.8}),{kind:'base',color:'#7E8BB8'});
    const pl=tag(Bodies.rectangle(x,py,u*7,u*.36,opts('wood',{chamfer:{radius:4},density:.002})),{kind:'plank',mat:'wood',color:'#C98B4F'});
    Composite.add(world,[base,pl]);addPin(pl,{x,y:py},true);
    Composite.add(world,addOne('crate',x-u*2.8,py-u*1.5));
  }
  function fan(x,y){const dir=x<W/2?1:-1;return Composite.add(world,tag(Bodies.rectangle(x,y,u*1.3,u*1.6,{isStatic:true,chamfer:{radius:8}}),{kind:'fan',color:'#9AA6D6',dir}))}
  function tramp(x,y){return Composite.add(world,tag(Bodies.rectangle(x,y,u*3.2,u*.4,{isStatic:true,restitution:.98,chamfer:{radius:u*.18}}),{kind:'tramp',color:'#24C786',mat:'tramp'}))}
  function spawn(k,x,y){learn.played('physics','think.cause');chalSpawn(k);if(mkLog)mkLog.push(['s',k,+(x/W).toFixed(4),+(y/H).toFixed(4)]);
    switch(k){case'buddy':return buddy(x,y);case'car':return car(x,y);case'domino':dominoes(x,y);return null;case'tower':tower(x,y);return null;
      case'rope':rope(x,y);return null;case'seesaw':seesaw(x,y);return null;case'fan':fan(x,y);return null;case'tramp':tramp(x,y);return null;
      default:return addOne(k,x,y)}
  }

  /* ---------- ink: static ramps & dynamic drawn shapes ---------- */
  function segBody(a,b,th,o){const l=Math.hypot(b.x-a.x,b.y-a.y)+th;return Bodies.rectangle((a.x+b.x)/2,(a.y+b.y)/2,l,th,Object.assign({angle:Math.atan2(b.y-a.y,b.x-a.x),chamfer:{radius:th*.45}},o))}
  function simplify(pts,step){const o=[pts[0]];for(const p of pts){const l=o[o.length-1];if(Math.hypot(p.x-l.x,p.y-l.y)>=step)o.push(p)}const e=pts[pts.length-1];if(o[o.length-1]!==e&&Math.hypot(e.x-o[o.length-1].x,e.y-o[o.length-1].y)>4)o.push(e);return o}
  function makeInk(pts,dynamic,color){
    pts=simplify(pts,u*.55);if(pts.length<2){pts=[{x:pts[0].x-u*.5,y:pts[0].y},{x:pts[0].x+u*.5,y:pts[0].y}]}
    if(pts.length>48)pts=pts.filter((p,i)=>i%2===0||i===pts.length-1);
    const th=dynamic?u*.42:u*.5,segs=[];for(let i=1;i<pts.length;i++)segs.push(segBody(pts[i-1],pts[i],th,{}));
    const b=Body.create({parts:segs,isStatic:!dynamic,friction:.7,restitution:.1,density:.0025});
    const local=pts.map(p=>({x:p.x-b.position.x,y:p.y-b.position.y}));
    tag(b,{kind:dynamic?'drawn':'ink',mat:dynamic?'wood':'ink',color,pts:local,th,a0:b.angle});
    Composite.add(world,b);return b;
  }

  /* ---------- pins, grabs ---------- */
  function addPin(b,p,quiet){const c=CC({pointA:{x:p.x,y:p.y},bodyB:b,pointB:{x:p.x-b.position.x,y:p.y-b.position.y},length:0,stiffness:1,plugin:{wb:{kind:'pin'}}});
    Composite.add(world,c);pins.push(c);if(!quiet){tone(900,.08,'square',.05);tone(1400,.1,'triangle',.12,.05)}return c}
  function removeBody(b){g.later(wakeAll,0);
    const w=wbOf(b),group=w.mates||(w.car&&wbOf(w.car).mates)||(w.rope)||[b];
    for(const x of group){Composite.remove(world,x);for(const c of Composite.allConstraints(world))if(c.bodyA===x||c.bodyB===x){Composite.remove(world,c);const i=pins.indexOf(c);if(i>=0)pins.splice(i,1)}}
    // whole buddy if a limb was erased
    if(w.group&&!w.mates){for(const o of Composite.allBodies(world))if(wbOf(o).group===w.group)removeBody(o)}
  }
  const grabs=new Map();
  function bodiesAt(p){return Query.point(Composite.allBodies(world).filter(b=>wbOf(b).kind!=='bound'),p)}

  /* ---------- fx ---------- */
  function puff(x,y,n,col,spd=3,size=6){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=Math.random()*spd;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:1,r:size*(.5+Math.random()),c:col||'rgba(255,255,255,.8)',d:.025+Math.random()*.02})}}
  const SND={
    wood:v=>{noise(.07,900,3,v*.5);tone(170,.08,'triangle',v*.4)},boing:v=>tone(200,.18,'sine',v*.5,0,520),thud:v=>{noise(.14,250,1,v*.6);tone(80,.14,'sine',v*.5)},
    tink:v=>{tone(1900,.12,'sine',v*.25);tone(2700,.08,'sine',v*.18,.02)},clank:v=>{tone(520,.2,'square',v*.08);tone(1250,.15,'triangle',v*.2)},
    oof:v=>tone(420,.14,'triangle',v*.4,0,190),squeak:v=>tone(900,.1,'sine',v*.25,0,1300),ink:v=>noise(.06,500,2,v*.35),tramp:v=>tone(150,.3,'sine',v*.6,0,620)};
  let sndBudget=0;
  /* Round things roll without the solver's fake friction loss: contacts are frictionless and the spin is set to match the
     surface speed (v = omega x r), so a ball on flat ground keeps its speed and only air drag slows it. Matter.js otherwise
     bleeds most of a rolling ball's energy away and uses 4x the real moment of inertia. */
  function roller(b){b.friction=0;b.frictionStatic=0;wbOf(b).roll=true;return b}
  const rolling=new Map();
  function noteRoll(ev){for(const pr of ev.pairs){const a=pr.bodyA.parent,b=pr.bodyB.parent,n=pr.collision.normal;
    if(wbOf(b).roll&&!wbOf(a).roll||wbOf(b).roll&&a.isStatic)rolling.set(b,{nx:n.x,ny:n.y,o:a});else if(wbOf(a).roll)rolling.set(a,{nx:-n.x,ny:-n.y,o:b})}}
  Events.on(engine,'collisionActive',noteRoll);
  function spinRollers(){for(const [b,c] of rolling){if(b.isStatic||!b.circleRadius){continue}
      const tx=-c.ny,ty=c.nx,ov=c.o.isStatic?{x:0,y:0}:c.o.velocity,w=((b.velocity.x-ov.x)*tx+(b.velocity.y-ov.y)*ty)/b.circleRadius;
      Body.setAngularVelocity(b,Math.max(-.6,Math.min(.6,w)))}rolling.clear()}
  Events.on(engine,'collisionStart',ev=>{noteRoll(ev);
    for(const pr of ev.pairs){const a=pr.bodyA.parent,b=pr.bodyB.parent;const wa=wbOf(a),wb=wbOf(b);
      const n=pr.collision.normal,rv=(a.velocity.x-b.velocity.x)*n.x+(a.velocity.y-b.velocity.y)*n.y,sp=Math.abs(rv);
      if(sp<2.2)continue;const sup=pr.collision.supports[0]||a.position;
      if(sp>5)puff(sup.x,sup.y,Math.min(10,sp|0),'rgba(255,255,255,.7)',sp*.35,5);
      for(const w of [wa,wb]){if(w.face&&sp>7)w.ouch=40;if(sp>3.2&&w.kind&&w.kind!=='bound'&&w.kind!=='ink'){w.sq=Math.min(.34,sp/38*(w.squish||1));w.sqa=Math.atan2(n.y,n.x)}}
      if(wa.kind==='egg'&&sp>8.5)hatch(a);if(wb.kind==='egg'&&sp>8.5)hatch(b);
      if(wa.kind==='balloon'&&sp>14)popBalloon(a);if(wb.kind==='balloon'&&sp>14)popBalloon(b);
      if(sndBudget>0){sndBudget--;const v=Math.min(1,sp/18);const s=wa.mat==='tramp'||wb.mat==='tramp'?'tramp':(MAT[wa.mat]||{}).snd||(MAT[wb.mat]||{}).snd||'ink';(SND[s]||SND.ink)(v)}
    }});
  /* 🥚 → 🐣: the shell breaks into bits and a chick with a face pops out */
  function hatch(b){const w=b.plugin.wb;if(!w||w.hatched)return;w.hatched=true;const p={...b.position},v={...b.velocity};
    puff(p.x,p.y,18,'#FFF6E0',5,6);puff(p.x,p.y,8,'#FFD84D',3,5);tone(1500,.05,'square',.05);[0,1].forEach(i=>tone(1700+i*300,.07,'sine',.14,.12+i*.12));
    g.later(()=>{removeBody(b);if(!g.alive)return;const c=addOne('chick',p.x,p.y);Body.setVelocity(c,{x:v.x*.3,y:-6});wbOf(c).happy=90;
      say('Peep peep! A chick hatched!');rewards.discover('physics.chick','🐣','Hatched a chick');learn.saw('physics','think.cause','hatch')},0)}
  function popBalloon(b){if(!b||b.plugin.wb.popped)return;b.plugin.wb.popped=true;const p=b.position;puff(p.x,p.y,24,b.plugin.wb.color,7,7);noise(.15,2500,.6,.35,0,600);tone(1400,.06,'square',.06);
    g.later(()=>removeBody(b),0)}
  function boom(x,y,power=1){learn.played('physics','think.cause');if(chal&&chalTower)chal.hit('towerboom');
    const R=u*5.5*power;shake=Math.max(shake,14*power);
    for(const b of Composite.allBodies(world)){if(b.isStatic)continue;const d=Vector.sub(b.position,{x,y}),l=Vector.magnitude(d);if(l>R)continue;wake(b);
      const f=(1-l/R)*.05*power,dir=l>1?Vector.div(d,l):{x:0,y:-1};Body.applyForce(b,b.position,{x:dir.x*f*b.mass,y:(dir.y-.35)*f*b.mass});Body.setAngularVelocity(b,b.angularVelocity+(Math.random()-.5)*.4*(1-l/R));
      const w=wbOf(b);if(w.kind==='balloon')popBalloon(b);if(w.face)w.ouch=60;if(w.kind==='bomb'&&!w.lit&&l>2){w.fuse=Math.min(w.fuse,8)}}
    for(let i=0;i<46;i++){const a=Math.random()*6.28,v=2+Math.random()*9*power;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,r:5+Math.random()*9,c:pick(['#FFC83D','#FF8A2B','#FF4F5E','#FFF3B0']),d:.03})}
    for(let i=0;i<14;i++){const a=Math.random()*6.28,v=Math.random()*2.5;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:1,r:14+Math.random()*16,c:'rgba(90,90,120,.45)',d:.012})}
    parts.push({x,y,vx:0,vy:0,l:1,r:R*.55,c:'rgba(255,240,180,.55)',d:.09,flash:true});
    noise(.9,1400,.4,.6,0,80,'lowpass');tone(70,.6,'sine',.5,0,35);
  }

  /* ---------- input ---------- */
  const toWorld=(x,y)=>({x,y});
  const fmap=fingers(cv,{/* the tool stays with the finger that started the stroke (two children, one screen) */
    keep:{get:()=>[tool,item],set:v=>{[tool,item]=v}},
    down(f){const p=toWorld(f.x,f.y);f.data.t0=performance.now();
      if(puzzle&&tool!=='ramp'&&tool!=='erase'){tool='ramp';syncTools()}
      if(tool==='grab'||tool==='add'){
        const hit=bodiesAt(p).filter(b=>!b.isStatic);
        if(hit.length){grabBody(f,hit[hit.length-1],p);return}
        /* a second finger on empty space while something is held = twist handle */
        if(grabs.size&&tool==='grab'){const gb=[...grabs.values()][0].bodyB;f.data.twist={b:gb,a:Math.atan2(p.y-gb.position.y,p.x-gb.position.x)};return}
        if(tool==='add'){const b=spawn(item,p.x,p.y);pop(.8);if(b&&!b.isStatic){grabBody(f,b,b.position);f.data.spawned=true}return}
        puff(p.x,p.y,8,'rgba(255,255,255,.6)',2.5,5);tone(300,.06,'sine',.08);return}
      if(tool==='ramp'||tool==='shape'){f.data.pts=[p];f.data.col=tool==='shape'?pick(COLORS):'#FFC83D';return}
      if(tool==='pin'){const near=pins.findIndex(c=>Math.hypot(c.pointA.x-p.x,c.pointA.y-p.y)<u*.5);
        if(near>=0){Composite.remove(world,pins[near]);pins.splice(near,1);wakeAll();tone(500,.1,'triangle');return}
        const hit=bodiesAt(p).filter(b=>!b.isStatic);if(hit.length){addPin(hit[hit.length-1],p);say('Pinned!')}else hint('Tap on a thing to pin it in place. It will spin around the pin!');return}
      if(tool==='boom'){boom(p.x,p.y,1);return}
      if(tool==='erase'){eraseAt(p)}
    },
    move(f){const p=toWorld(f.x,f.y);const gr=grabs.get(f.id);if(gr){gr.pointA.x=p.x;gr.pointA.y=p.y;return}
      if(f.data.twist){const t=f.data.twist,b=t.b;if(!Composite.allBodies(world).includes(b)){f.data.twist=null;return}const a=Math.atan2(p.y-b.position.y,p.x-b.position.x);let d=a-t.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;t.a=a;spin(b,d);return}
      if(f.data.pts){const l=f.data.pts[f.data.pts.length-1];if(Math.hypot(p.x-l.x,p.y-l.y)>6){f.data.pts.push(p);if(frame%3===0)tone(220+Math.random()*80,.03,'triangle',.04)}}
      if(tool==='erase')eraseAt(p)},
    wheel(w){const hit=bodiesAt(toWorld(w.x,w.y)).filter(b=>!b.isStatic);const b=hit[hit.length-1]||(grabs.size?[...grabs.values()][0].bodyB:null);if(b){spin(b,w.dy*.12);focus=b}},
    up(f){const gr=grabs.get(f.id);const tapped=performance.now()-f.data.t0<280&&Math.hypot(f.x-f.sx,f.y-f.sy)<10;
      /* the tap that adds a thing is not also a tap on it (it used to pop a new balloon, set off a new bomb and flip a new car) */
      if(gr){Composite.remove(world,gr);grabs.delete(f.id);if(tapped&&!f.data.spawned)tapAction(gr.bodyB)}
      if(f.data.pts){const pts=f.data.pts;if(pts.length>1||tool==='ramp'){makeInk(pts,tool==='shape',f.data.col);if(mkLog)mkLog.push(['i',pts.map(p=>[+(p.x/W).toFixed(4),+(p.y/H).toFixed(4)]),tool==='shape',f.data.col]);tone(500,.1,'triangle');tone(750,.12,'triangle',.15,.06)}}
    }});
  /* turn a body (and keep it turning a little after you let go) */
  function spin(b,d){if(b.isStatic)return;wake(b);d=clamp(d,-.5,.5);Body.setAngle(b,b.angle+d);Body.setAngularVelocity(b,d*.6);if(Math.abs(d)>.02&&frame%4===0)tone(500+d*400,.03,'sine',.04)}
  function grabBody(f,b,p){
    const root=b;
    const c=CC({pointA:{x:p.x,y:p.y},bodyB:root,pointB:{x:p.x-root.position.x,y:p.y-root.position.y},stiffness:.22,damping:.12,length:0,plugin:{wb:{kind:'grab'}}});
    wake(root);Composite.add(world,c);grabs.set(f.id,c);focus=root;const w=wbOf(root);if(w.face)w.happy=40;tone(440,.06,'triangle',.1);
  }
  function tapAction(b){const w=wbOf(b);wake(b);if(w.mates)w.mates.forEach(wake);if(w.car)wbOf(w.car).mates?.forEach(wake);
    if(w.kind==='balloon')return popBalloon(b);
    if(w.kind==='bomb'){w.fuse=Math.min(w.fuse,1);return}
    if(w.kind==='rocket'){w.thrust=150;say('Blast off!');return}
    const carB=w.kind==='car'?b:w.car;if(carB){const cw=wbOf(carB);cw.dir=-cw.dir;tone(660,.12,'square',.06);tone(660,.12,'square',.06,.18);return}
    if(w.buddy||w.group){const head=w.buddy?b:Composite.allBodies(world).find(o=>wbOf(o).group===w.group&&wbOf(o).buddy);if(head){Body.applyForce(head,head.position,{x:0,y:-.06*head.mass});wbOf(head).happy=60;
      [0,1,2].forEach(i=>tone(700+i*120,.08,'triangle',.12,i*.09))}return}
    if(w.kind==='ball'){Body.setVelocity(b,{x:b.velocity.x,y:-14});tone(300,.15,'sine',.2,0,700)}
    if(w.kind==='chick'){Body.setVelocity(b,{x:(Math.random()-.5)*4,y:-10});w.happy=60;[0,1].forEach(i=>tone(1700+i*250,.06,'sine',.12,i*.1))}
    if(w.kind==='jelly'){Body.setVelocity(b,{x:b.velocity.x,y:-9});w.sq=.3;w.sqa=Math.PI/2;w.happy=40;tone(180,.25,'sine',.25,0,90)}
    if(w.kind==='egg'){Body.setVelocity(b,{x:b.velocity.x,y:-7});w.happy=30;tone(900,.05,'sine',.08)}
  }
  let eraseTick=0;
  function eraseAt(p){if(eraseTick>0)return;const hit=Query.point(Composite.allBodies(world).filter(b=>wbOf(b).kind!=='bound'&&!wbOf(b).fixed),p);
    if(hit.length){const b=hit[hit.length-1];puff(p.x,p.y,16,wbOf(b).color||'#fff',4,7);removeBody(b);noise(.2,1600,1,.2,0,300);eraseTick=4}
    const ni=pins.findIndex(c=>Math.hypot(c.pointA.x-p.x,c.pointA.y-p.y)<u*.5);if(ni>=0){Composite.remove(world,pins[ni]);pins.splice(ni,1)}}

  /* ---------- puzzles ---------- */
  const LEVELS=[
    {t:'Draw a ramp so the ball rolls to the star.',ball:[.14,.12],star:[.8,.9],walls:[]},
    {t:'Build a bridge over the gap!',ball:[.08,.42],star:[.86,.62],walls:[[[0,.5],[.36,.7]],[[.62,.7],[1,.7]]]},
    {t:'Get the ball over the wall.',ball:[.16,.1],star:[.82,.9],walls:[[[.5,1],[.5,.45]]]},
    {t:'The star is up high. Make the ball zoom up!',ball:[.08,.1],star:[.84,.36],walls:[[[.7,.46],[1,.46]]]},
    {t:'Zig-zag down to the star!',ball:[.88,.24],star:[.12,.9],walls:[[[.25,.42],[.75,.42]],[[.4,.68],[1,.68]]]},
    {t:'Roll into the cave!',ball:[.1,.1],star:[.86,.88],walls:[[[.55,.72],[1,.72]],[[.55,.72],[.55,.62]]]},
    {t:'Find the gap in the wall.',ball:[.1,.14],star:[.86,.86],walls:[[[.5,0],[.5,.44]],[[.5,.64],[.5,1]]]},
    {t:'Over the hill and down the other side!',ball:[.08,.12],star:[.88,.9],walls:[[[.32,1],[.5,.58],[.68,1]]]},
    {t:'Climb the stairs to the star!',ball:[.08,.08],star:[.9,.42],walls:[[[.58,.72],[.76,.72]],[[.76,.52],[1,.52]]]},
    {t:'Jump two walls!',ball:[.08,.1],star:[.88,.9],walls:[[[.36,1],[.36,.62]],[[.64,1],[.64,.62]]]},
    {t:'Start in the middle. Which way will you go?',ball:[.5,.08],star:[.9,.9],walls:[[[.28,.34],[.72,.34]],[[0,.6],[.6,.6]]]},
    {t:'A long trip, far and high!',ball:[.06,.06],star:[.92,.24],walls:[[[.8,.32],[1,.32]]]}];
  let puzzle=null;
  /* 🏁 how tall? Whatever stands still the highest above the floor is the tower; a new record gets a flag and a chime */
  const tall={best:0,quiet:0,top:0,x:0};
  function towerTick(){if(puzzle||ex)return;
    const held=new Set(Composite.allConstraints(world).filter(c=>c.plugin&&c.plugin.wb&&c.plugin.wb.kind==='grab').map(c=>c.bodyB&&c.bodyB.id));
    let top=0,tx=0;for(const b of Composite.allBodies(world)){if(!showable(b)||held.has(b.id)||b.speed>.18||b.angularSpeed>.04)continue;const h=(H-10-b.bounds.min.y)/PXM;if(h>top){top=h;tx=b.position.x}}
    if(engine.gravity.y<=0)return;
    if(frame<tall.quiet){tall.best=Math.max(tall.best,top);return}
    if(top>tall.best+.1&&top>.35){const first=tall.best<.35;tall.best=top;tall.top=top;tall.x=tx;
      if(!first){chime(Math.min(9,Math.round(top*3)));const r=cv.getBoundingClientRect();floaty(stage,r.left+tx,r.top+H-10-top*PXM,`🏁 Taller! ${top.toFixed(1)} m`);
        if(top>=2)rewards.discover('physics.tower','🏁','Built a tower 2 metres tall');learn.tried('physics','math.measure')}}}
  function drawTower(){if(puzzle||ex||tall.best<.35||engine.gravity.y<=0)return;const y=H-10-tall.best*PXM;if(y<10)return;
    ctx.save();ctx.strokeStyle='rgba(255,200,61,.8)';ctx.lineWidth=2;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(22,y);ctx.lineTo(W,y);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#FFC83D';ctx.font='bold 14px system-ui,sans-serif';ctx.textAlign='left';ctx.textBaseline='bottom';ctx.fillText(`🏁 ${tall.best.toFixed(1)} m`,28,y-3);ctx.restore()}
  function startPuzzle(i){
    clearWorld();const L=LEVELS[i];puzzle={i,done:false,go:false,t0:0};puzEl.hidden=false;ov.el.classList.add('closed');
    for(const w of L.walls){const pts=w.map(([x,y])=>({x:x*W,y:y*H}));const b=makeInk(pts,false,'#7E8BB8');wbOf(b).fixed=true}
    const ball=tag(Bodies.circle(L.ball[0]*W,L.ball[1]*H,u*.55,{isStatic:true,restitution:.25,friction:0,frictionStatic:0,frictionAir:.002,density:.002}),{kind:'ball',mat:'rubber',color:'#FF4F7B',face:true,hero:true,roll:true,fixed:true});
    Composite.add(world,ball);puzzle.ball=ball;puzzle.star={x:L.star[0]*W,y:L.star[1]*H};puzzle.start={...ball.position};
    stage.querySelector('#plv').textContent=`Puzzle ${i+1} of ${LEVELS.length}`;stage.querySelector('#pnext').hidden=true;stage.querySelector('#pgo').hidden=false;
    tool='ramp';syncTools();hint(L.t,6000);say(L.t+' Then press Go!');
  }
  function resetBall(){if(!puzzle)return;const b=puzzle.ball;Body.setStatic(b,true);Body.setPosition(b,puzzle.start);Body.setVelocity(b,{x:0,y:0});Body.setAngularVelocity(b,0);Body.setAngle(b,0);puzzle.go=false;stage.querySelector('#pgo').hidden=false}
  stage.querySelector('#pgo').addEventListener('click',()=>{if(!puzzle||puzzle.go)return;Body.setStatic(puzzle.ball,false);Body.setDensity(puzzle.ball,.002);wakeAll();puzzle.go=true;puzzle.t0=frame;stage.querySelector('#pgo').hidden=true;tone(523,.1,'triangle');tone(784,.14,'triangle',.18,.08)});
  stage.querySelector('#preset').addEventListener('click',()=>{resetBall();tone(400,.1,'triangle')});
  stage.querySelector('#pnext').addEventListener('click',()=>{if(puzzle)startPuzzle((puzzle.i+1)%LEVELS.length)});
  function puzzleTick(){if(!puzzle||!puzzle.go||puzzle.done)return;const b=puzzle.ball,s=puzzle.star;
    if(Math.hypot(b.position.x-s.x,b.position.y-s.y)<u*1.45){puzzle.done=true;const r=cv.getBoundingClientRect();burst(r.left+s.x,r.top+s.y,60);burst(r.left+s.x,r.top+s.y,30,['#FFC83D','#fff'],7,'star');fanfare();addStar();say('You did it! Great building!');learn.tried('physics','think.plan',true,'puzzle '+(puzzle.i+1));
      stage.querySelector('#pnext').hidden=false;wbOf(b).happy=200;return}
    const sp=Vector.magnitude(b.velocity);if(b.position.y>H+u||b.position.x<-u||b.position.x>W+u||(frame-puzzle.t0>120&&sp<.08)){if(!puzzle.miss){puzzle.miss=true;g.later(()=>{puzzle.miss=false;if(puzzle&&!puzzle.done){resetBall();say('So close! Try changing your ramp.')}},900)}}
  }

  /* ---------- scenes ---------- */
  function clearWorld(){for(const b of Composite.allBodies(world))if(wbOf(b).kind!=='bound')Composite.remove(world,b);for(const c of Composite.allConstraints(world))Composite.remove(world,c);
    pins.length=0;grabs.clear();parts.length=0;puzzle=null;puzEl.hidden=true;exStop()}
  function scene(k){
    tall.best=0;tall.quiet=frame+150;
    clearWorld();tool='grab';mkLog=[['c',k]];if(EXPS&&EXPS[k]){buildExp(k);syncTools();return}
    if(k==='play'){makeInk([{x:0,y:H*.55},{x:W*.18,y:H*.62},{x:W*.34,y:H*.8}],false,'#FFC83D');seesaw(W*.66,H*.5);
      for(let i=0;i<3;i++)addOne('crate',W*.1+i*u*1.4,H*.3);buddy(W*.86,H*.4);addOne('ball',W*.22,H*.2);addOne('balloon',W*.45,H*.75);
      hint('Grab things and throw them! Tap Bloop to make him jump.');say('Welcome to the physics lab! Grab things and throw them.')}
    if(k==='domino'){makeInk([{x:W*.01,y:H*.3},{x:W*.2,y:H*.82},{x:W*.3,y:H-u*.3}],false,'#FFC83D');dominoes(W*.4,H*.5);addOne('ball',W*.04,H*.15);
      hint('The ball will knock them down. Watch the chain reaction!');say('Dominoes! Watch the chain reaction.')}
    if(k==='tower'){tower(W*.5,H*.5);tower(W*.75,H*.5);addOne('bomb',W*.62,H*.3);tool='boom';
      hint('Knock the towers down! Try Boom, or throw things.');say('Knock down the towers!')}
    if(k==='cars'){makeInk([{x:0,y:H*.45},{x:W*.3,y:H*.72},{x:W*.42,y:H*.66}],false,'#FFC83D');makeInk([{x:W*.62,y:H*.92},{x:W*.78,y:H*.78}],false,'#FFC83D');
      car(W*.08,H*.3);tramp(W*.9,H*.97);for(let i=0;i<3;i++)addOne('crate',W*.55+i*u*1.35,H*.85);
      hint('Tap a car to turn it around. Draw ramps for big jumps!');say('Race time! Tap a car to turn it around.')}
    if(k==='puzzle'){startPuzzle(0);return}
    if(k==='empty'){hint('An empty lab. Add anything you like!');say('All clean!')}
    syncTools();
  }

  /* ---------- UI ---------- */
  const TIP={grab:'Drag things around. Use two fingers to grab two things! Tap a balloon to pop it.',ramp:'Draw a ramp with your finger. Ramps stay put.',shape:'Draw any shape. It turns into a real thing that falls!',pin:'Tap a thing to pin it. It spins around the pin. Tap the pin to remove it.',boom:'Tap anywhere to make a BOOM!',erase:'Rub things to make them disappear.'};
  function syncTools(){stage.querySelectorAll('.tool[data-t]').forEach(b=>{b.classList.toggle('on',b.dataset.t===tool);b.classList.toggle('dim',!!puzzle&&b.dataset.t!=='ramp'&&b.dataset.t!=='erase')});
    const it=ITEMS.find(t=>t[0]===item),ab=stage.querySelector('.tool[data-t="add"] .ti');if(ab&&it)ab.textContent=it[1]}
  function itemMenu(btn){popMenu(btn,`<div class="popgrid${LITTLE?' phx-toys':''}">${ITEMS.filter(t=>!LITTLE||LITTLE_ITEMS.includes(t[0])).map(t=>`<button class="popitem ${t[0]===item?'on':''}" data-item="${t[0]}"><span class="pe">${t[1]}</span>${t[2]}</button>`).join('')}</div>`,b=>{
    item=b.dataset.item;tool='add';syncTools();const it=ITEMS.find(t=>t[0]===item);hint('Tap the lab to add a '+it[2].toLowerCase()+'.',2600,true)})}
  function sceneMenu(btn){popMenu(btn,`<div class="popgrid">${SCENES.map(t=>`<button class="popitem" data-s="${t[0]}"><span class="pe">${t[1]}</span>${t[2]}</button>`).join('')}</div>`,b=>{scene(b.dataset.s);tone(440,.1,'triangle');tone(660,.14,'triangle',.18,.08)})}
  stage.querySelector('#tools').addEventListener('click',e=>{const b=e.target.closest('.tool');if(!b)return;
    if(b.id==='scenes'){sceneMenu(b);return}
    if(b.id==='see'){see=!see;b.classList.toggle('on',see);say(see?'Now you can see the forces. Red pulls down, blue shows where it is going.':'Forces hidden.');tone(see?700:400,.12,'triangle');return}
    if(b.id==='again'){scene(mkLog&&mkLog[0]&&mkLog[0][1]||'play');tone(500,.1,'triangle');return}
    if(b.id==='grav'){wakeAll();gi=(gi+1)%GRAV.length;const G=GRAV[gi];b.innerHTML=`<span class="ti">${G[1]}</span>${G[2]}`;say(G[4]);hint(G[4]);tone(330+gi*110,.2,'triangle');
      if(G[0]==='space')for(const o of Composite.allBodies(world))if(!o.isStatic)Body.setVelocity(o,{x:o.velocity.x+(Math.random()-.5)*2,y:o.velocity.y-Math.random()*2});return}
    if(b.id==='slow'){slow=!slow;b.classList.toggle('on',slow);say(slow?'Slow motion!':'Normal speed!');tone(slow?300:600,.25,'sine',.15,0,slow?150:900);return}
    if(b.id==='pause'){paused=!paused;b.classList.toggle('on',paused);b.innerHTML=paused?'<span class="ti">▶️</span>Play':'<span class="ti">⏸️</span>Freeze';say(paused?'Frozen!':'Go!');return}
    if(puzzle&&b.dataset.t!=='ramp'&&b.dataset.t!=='erase'){hint('In puzzles you can only draw ramps and erase them. Pick a scene to play freely.',3500,true);buzz();return}
    if(b.dataset.t==='add'){if(tool!=='add'){tool='add';syncTools()}itemMenu(b);return}
    tool=b.dataset.t;syncTools();tone(520,.08,'triangle');hint(TIP[tool],2600)});

  /* ---------- per-step forces ---------- */
  /* top speed ~16 m/s: fast enough for great throws, slow enough that nothing tunnels through a wall in one frame */
  const VMAX=40;
  function forces(){
    for(const b of Composite.allBodies(world)){if(b.isStatic)continue;const v=b.velocity,sp=Math.hypot(v.x,v.y);if(sp>VMAX)Body.setVelocity(b,{x:v.x*VMAX/sp,y:v.y*VMAX/sp});if(Math.abs(b.angularVelocity)>.6)Body.setAngularVelocity(b,Math.sign(b.angularVelocity)*.6)}
    /* experiments always run on Earth (their answers are Earth answers); free play follows the world button */
    const G=ex?GRAV[0][3]:GRAV[gi][3];engine.gravity.y=G;
    /* the Moon and space have no air: no drag, and nothing for a balloon to float on */
    const air=ex||GRAV[gi][0]==='earth'||GRAV[gi][0]==='flip';
    for(const b of Composite.allBodies(world)){if(b.isStatic||!b.plugin||!b.plugin.wb)continue;const w=b.plugin.wb;if(w.fa0==null)w.fa0=b.frictionAir;b.frictionAir=air?w.fa0:0}
    for(const b of Composite.allBodies(world)){const w=wbOf(b);if(!w.kind||b.isStatic&&w.kind!=='fan')continue;
      if(w.kind==='balloon'&&air){Body.applyForce(b,b.position,{x:Math.sin(frame*.03+b.id)*b.mass*.00005,y:-b.mass*GS*(G===0?0:Math.sign(G)*Math.max(Math.abs(G),.5))*1.7})}
      if(w.kind==='car'){for(const wh of w.wheels)Body.setAngularVelocity(wh,lerp(wh.angularVelocity,w.dir*.27,.2))}
      if(w.kind==='rocket'&&w.thrust>0){w.thrust--;const a=b.angle,dir={x:Math.sin(a),y:-Math.cos(a)};Body.applyForce(b,b.position,{x:dir.x*b.mass*GS*2.4,y:dir.y*b.mass*GS*2.4});
        const tail={x:b.position.x-dir.x*u,y:b.position.y-dir.y*u};if(frame%2===0)parts.push({x:tail.x,y:tail.y,vx:-dir.x*4+(Math.random()-.5)*2,vy:-dir.y*4+(Math.random()-.5)*2,l:1,r:7+Math.random()*6,c:pick(['#FFC83D','#FF8A2B','#FFF3B0']),d:.05});
        if(frame%6===0)noise(.12,500+Math.random()*300,.7,.12)}
      if(w.kind==='bomb'){if(--w.fuse<=0){removeBody(b);boom(b.position.x,b.position.y,1.15)}else if(w.fuse%(w.fuse<60?10:30)===0)tone(w.fuse<60?1200:900,.04,'square',.05)}
      if(w.kind==='fan'&&air){for(const o of Composite.allBodies(world)){if(o.isStatic)continue;const dx=(o.position.x-b.position.x)*w.dir,dy=o.position.y-b.position.y;
        if(dx>0&&dx<u*10&&Math.abs(dy)<u*1.6+dx*.18){wake(o);const f=(1-dx/(u*10))*.0006*(wbOf(o).kind==='balloon'?2.5:1);Body.applyForce(o,o.position,{x:w.dir*f*o.mass,y:0})}}
        if(frame%4===0)parts.push({x:b.position.x+w.dir*u*.8,y:b.position.y+(Math.random()-.5)*u*1.4,vx:w.dir*(7+Math.random()*3),vy:0,l:1,r:2,c:'rgba(255,255,255,.55)',d:.03,streak:true})}
      // forget far-away things
      if(b.position.y>H+u*8||b.position.y<-H*1.4||b.position.x<-u*8||b.position.x>W+u*8){removeBody(b);if(w.kind==='balloon'){say('Bye bye balloon!')}}
    }
  }

  /* ---------- drawing ---------- */
  const bgc=document.createElement('canvas');
  /* a calm lab wall: soft light, a faint metre grid, a ruler up the left edge and a solid floor to land on */
  function drawBg(){bgc.width=cv.width;bgc.height=cv.height;const b=bgc.getContext('2d');b.setTransform(dims.d,0,0,dims.d,0,0);
    const gr=b.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#28409E');gr.addColorStop(1,'#3A5BD0');b.fillStyle=gr;b.fillRect(0,0,W,H);
    const lt=b.createRadialGradient(W*.5,H*.15,0,W*.5,H*.15,Math.max(W,H)*.75);lt.addColorStop(0,'rgba(255,255,255,.14)');lt.addColorStop(1,'rgba(255,255,255,0)');b.fillStyle=lt;b.fillRect(0,0,W,H);
    b.strokeStyle='rgba(255,255,255,.06)';b.lineWidth=1;const m=PXM;for(let x=m/2;x<W;x+=m/2){b.beginPath();b.moveTo(x+.5,0);b.lineTo(x+.5,H);b.stroke()}for(let y=H-m/2;y>0;y-=m/2){b.beginPath();b.moveTo(0,y+.5);b.lineTo(W,y+.5);b.stroke()}
    // ruler: a tick every 10 cm, a long one each half metre, a number each metre
    b.fillStyle='rgba(255,255,255,.9)';b.fillRect(0,0,22,H);b.fillStyle='#1D1842';b.font='bold 12px system-ui,sans-serif';b.textAlign='left';
    for(let k=1;H-k*m/10>0;k++){const y=H-k*m/10,big=k%5===0;b.fillRect(0,Math.round(y),big?16:8,big?2:1);if(k%10===0){b.save();b.translate(19,y+3);b.rotate(-Math.PI/2);b.fillText(`${k/10} m`,0,0);b.restore()}}
    const fl=b.createLinearGradient(0,H-10,0,H);fl.addColorStop(0,'#4A3B8C');fl.addColorStop(1,'#1D1842');b.fillStyle=fl;b.fillRect(0,H-10,W,10);b.fillStyle='rgba(255,255,255,.35)';b.fillRect(0,H-10,W,2)}
  drawBg();
  const INK='#1D1842';
  function path(vs){ctx.beginPath();ctx.moveTo(vs[0].x,vs[0].y);for(let i=1;i<vs.length;i++)ctx.lineTo(vs[i].x,vs[i].y);ctx.closePath()}
  function face(x,y,r,ang,b,w){
    const v=b.velocity,sp=Math.hypot(v.x,v.y),lx=clamp(v.x*.06,-1,1),ly=clamp(v.y*.06,-1,1);
    ctx.save();ctx.translate(x,y);ctx.rotate(ang*.0);const er=r*.24,ex=r*.36,ey=-r*.12;
    const ouch=(w.ouch||0)>0,happy=(w.happy||0)>0,blink=(frame+b.id*37)%220<6;
    for(const s of [-1,1]){
      if(ouch){ctx.strokeStyle=INK;ctx.lineWidth=Math.max(2,r*.1);ctx.beginPath();ctx.moveTo(s*ex-er*.7,ey-er*.6);ctx.lineTo(s*ex+er*.3*s+0,ey);ctx.lineTo(s*ex-er*.7,ey+er*.6);ctx.stroke();continue}
      ctx.fillStyle='#fff';ctx.strokeStyle=INK;ctx.lineWidth=Math.max(2,r*.08);ctx.beginPath();ctx.ellipse(s*ex,ey,er,blink?er*.15:er*1.15,0,0,7);ctx.fill();ctx.stroke();
      if(!blink){ctx.fillStyle=INK;ctx.beginPath();ctx.arc(s*ex+lx*er*.45,ey+ly*er*.5,er*.5,0,7);ctx.fill()}}
    ctx.strokeStyle=INK;ctx.lineWidth=Math.max(2,r*.09);ctx.lineCap='round';ctx.beginPath();
    if(sp>11||ouch){ctx.fillStyle='#3A0F2E';ctx.ellipse(0,r*.35,r*.17,r*.22,0,0,7);ctx.fill();ctx.stroke()}
    else{ctx.arc(0,r*.18,r*(happy?.3:.22),.15*Math.PI,.85*Math.PI);ctx.stroke()}
    ctx.restore();
  }
  /* squash and stretch: a hard bump flattens a toy along the hit for a moment, then it springs back */
  function drawBody(b){const w=wbOf(b);if(!(w.sq>.01)||b.isStatic)return drawBody0(b);
    const x=b.position.x,y=b.position.y,a=w.sqa||0,s=w.sq,t=Math.sin(frame*.9)*s*.25;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(1-s+t,1+s*.55-t);ctx.rotate(-a);ctx.translate(-x,-y);drawBody0(b);ctx.restore()}
  function drawBody0(b){
    const w=wbOf(b),k=w.kind,col=w.color||'#ccc';if(!k||k==='bound')return;
    ctx.lineJoin='round';ctx.lineCap='round';
    if(k==='ink'||k==='drawn'){ctx.save();ctx.translate(b.position.x,b.position.y);ctx.rotate(b.angle-w.a0);ctx.beginPath();w.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
      ctx.strokeStyle=INK;ctx.lineWidth=w.th+6;ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=w.th;ctx.stroke();
      if(k==='ink'&&!w.fixed){ctx.strokeStyle='rgba(29,24,66,.25)';ctx.lineWidth=w.th*.3;ctx.setLineDash([w.th*.5,w.th*.7]);ctx.stroke();ctx.setLineDash([])}
      else{ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=w.th*.22;ctx.stroke()}ctx.restore();return}
    if(b.circleRadius&&b.parts.length===1){const r=b.circleRadius,x=b.position.x,y=b.position.y;
      if(k==='link'){ctx.fillStyle='#C98B4F';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();return}
      if(k==='egg'){ctx.save();ctx.translate(x,y);ctx.rotate(b.angle);ctx.fillStyle=col;ctx.strokeStyle=INK;ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(0,-r*.06,r*.9,r*1.06,0,0,7);ctx.fill();ctx.stroke();
        ctx.fillStyle='#FFB3C7';for(const[dx,dy]of[[-.4,.35],[.35,.5],[.1,-.6]]){ctx.beginPath();ctx.arc(dx*r,dy*r,r*.11,0,7);ctx.fill()}ctx.restore();gloss(x,y,r);face(x,y+r*.08,r*.8,0,b,w);return}
      if(k==='chick'){ctx.fillStyle=col;ctx.strokeStyle=INK;ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();
        ctx.fillStyle='#FFB020';ctx.beginPath();ctx.ellipse(x-r*.92,y+r*.05,r*.32,r*.18,-.4,0,7);ctx.ellipse(x+r*.92,y+r*.05,r*.32,r*.18,.4,0,7);ctx.fill();
        ctx.fillStyle='#FF8A2B';ctx.beginPath();ctx.moveTo(x-r*.16,y+r*.12);ctx.lineTo(x+r*.16,y+r*.12);ctx.lineTo(x,y+r*.36);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.25,y-r*1.35,x+r*.05,y-r*1.4);ctx.stroke();gloss(x,y,r);face(x,y-r*.12,r*.85,0,b,w);return}
      if(k==='balloon'){ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+r);for(let i=1;i<=6;i++)ctx.lineTo(x+Math.sin(frame*.1+i)*4,y+r+i*r*.22);ctx.stroke();
        ctx.fillStyle=col;ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,r,r*1.12,0,0,7);ctx.fill();ctx.stroke();
        ctx.fillStyle=INK;ctx.beginPath();ctx.moveTo(x-5,y+r*1.18);ctx.lineTo(x+5,y+r*1.18);ctx.lineTo(x,y+r*1.05);ctx.fill();
        ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(x-r*.4,y-r*.45,r*.18,r*.3,-.5,0,7);ctx.fill();face(x,y+r*.1,r*.8,0,b,w);return}
      ctx.save();ctx.translate(x,y);ctx.rotate(b.angle);ctx.fillStyle=col;ctx.strokeStyle=INK;ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
      if(k==='ball'){ctx.save();ctx.clip();ctx.fillStyle='rgba(255,255,255,.3)';ctx.fillRect(-r,-r*.22,r*2,r*.44);ctx.restore()}
      if(k==='wheel'){ctx.fillStyle='#9AA6D6';ctx.beginPath();ctx.arc(0,0,r*.5,0,7);ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(i*2.09)*r*.5,Math.sin(i*2.09)*r*.5);ctx.stroke()}}
      if(k==='bomb'){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(-r*.35,-r*.35,r*.25,0,7);ctx.fill();ctx.fillStyle='#7E8BB8';ctx.fillRect(-r*.25,-r*1.15,r*.5,r*.3);ctx.strokeRect(-r*.25,-r*1.15,r*.5,r*.3);
        ctx.strokeStyle='#C98B4F';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-r*1.15);ctx.quadraticCurveTo(r*.3,-r*1.5,r*.5,-r*1.45);ctx.stroke();
        if(frame%6<4){ctx.fillStyle=pick(['#FFC83D','#FF8A2B','#fff']);ctx.beginPath();ctx.arc(r*.5,-r*1.45,4+Math.random()*4,0,7);ctx.fill()}}
      ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();ctx.restore();gloss(x,y,r);
      if(w.face)face(x,y,r,b.angle,b,w);return}
    // polygons (single or compound)
    for(let i=b.parts.length>1?1:0;i<b.parts.length;i++){const p=b.parts[i];path(p.vertices);ctx.fillStyle=col;ctx.fill();ctx.fillStyle=shade(p);ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=3.5;ctx.stroke()}
    ctx.save();ctx.translate(b.position.x,b.position.y);ctx.rotate(b.angle);
    if(k==='crate'){const s=u*.65;ctx.strokeStyle='rgba(29,24,66,.45)';ctx.lineWidth=3;ctx.strokeRect(-s*.78,-s*.78,s*1.56,s*1.56);ctx.beginPath();ctx.moveTo(-s*.78,-s*.78);ctx.lineTo(s*.78,s*.78);ctx.moveTo(s*.78,-s*.78);ctx.lineTo(-s*.78,s*.78);ctx.stroke()}
    if(k==='brick'){ctx.strokeStyle='rgba(29,24,66,.35)';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-u*.9,0);ctx.lineTo(u*.9,0);ctx.moveTo(0,-u*.45);ctx.lineTo(0,0);ctx.moveTo(-u*.45,0);ctx.lineTo(-u*.45,u*.45);ctx.moveTo(u*.45,0);ctx.lineTo(u*.45,u*.45);ctx.stroke()}
    if(k==='ice'){ctx.fillStyle='rgba(255,255,255,.65)';ctx.beginPath();ctx.ellipse(-u*.3,-u*.3,u*.14,u*.24,.7,0,7);ctx.fill();ctx.fillRect(u*.05,-u*.45,u*.1,u*.1)}
    if(k==='plank'||k==='domino'){ctx.strokeStyle='rgba(29,24,66,.25)';ctx.lineWidth=2;const l=k==='plank'?u*2.3:0;if(l){ctx.beginPath();ctx.moveTo(-l,0);ctx.lineTo(l,0);ctx.stroke()}else{ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(0,-u*.35,u*.07,0,7);ctx.arc(0,u*.35,u*.07,0,7);ctx.fill()}}
    if(k==='car'){ctx.fillStyle='#BDEFFF';ctx.strokeStyle=INK;ctx.lineWidth=3;const d=w.dir;ctx.beginPath();ctx.moveTo(-u*.75,-u*.42);ctx.lineTo(-u*.5,-u*.95);ctx.lineTo(u*.45,-u*.95);ctx.lineTo(u*.8,-u*.42);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#FFE7A8';ctx.beginPath();ctx.arc(d*u*1.3,-u*.05,u*.13,0,7);ctx.fill();ctx.stroke();
      ctx.save();ctx.translate(d*u*.15,-u*.62);face(0,0,u*.3,0,b,w);ctx.restore()}
    if(k==='rocket'){ctx.fillStyle='#FF4F5E';ctx.strokeStyle=INK;ctx.lineWidth=3;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*u*.36,u*.35);ctx.lineTo(s*u*.75,u*1.05);ctx.lineTo(s*u*.36,u*.95);ctx.closePath();ctx.fill();ctx.stroke()}
      ctx.fillStyle='#5C8DFF';ctx.beginPath();ctx.arc(0,-u*.2,u*.2,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#FF4F5E';ctx.beginPath();ctx.ellipse(0,-u*.82,u*.3,u*.14,0,Math.PI,0);ctx.fill()}
    if(k==='fan'){ctx.fillStyle=INK;ctx.beginPath();ctx.arc(w.dir*u*.1,0,u*.52,0,7);ctx.fill();ctx.save();ctx.translate(w.dir*u*.1,0);ctx.rotate(frame*.5*w.dir);ctx.fillStyle='#FFC83D';
      for(let i=0;i<3;i++){ctx.rotate(2.094);ctx.beginPath();ctx.ellipse(0,-u*.26,u*.12,u*.24,0,0,7);ctx.fill()}ctx.restore()}
    if(k==='tramp'){ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-u*1.3,u*.2);ctx.lineTo(-u*1.5,u*.75);ctx.moveTo(u*1.3,u*.2);ctx.lineTo(u*1.5,u*.75);ctx.stroke()}
    if(k==='poly'&&w.face)face(0,0,u*.5,0,b,w);
    if(k==='jelly'){ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.ellipse(-u*.38,-u*.28,u*.12,u*.2,.5,0,7);ctx.fill()}
    ctx.restore();
    if((k==='jelly'||k==='brick'||k==='ice')&&w.face)face(b.position.x,b.position.y+(k==='brick'?u*.05:0),w.fr||u*.45,0,b,w);
    if(k==='crate'&&w.face)face(b.position.x,b.position.y,u*.55,b.angle,b,w);
    if(k==='head')face(b.position.x,b.position.y,b.circleRadius,b.angle,b,w);
  }
  function draw(){
    ctx.setTransform(dims.d,0,0,dims.d,0,0);
    const sx=shake?(Math.random()-.5)*shake:0,sy=shake?(Math.random()-.5)*shake:0;shake*=.86;if(shake<.4)shake=0;
    ctx.drawImage(bgc,0,0,W,H);ctx.translate(sx,sy);
    if(puzzle){const s=puzzle.star;ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.sin(frame*.05)*.2);const R=u*1.1;ctx.fillStyle='rgba(255,200,61,.18)';ctx.beginPath();ctx.arc(0,0,R*1.2+Math.sin(frame*.1)*4,0,7);ctx.fill();
      ctx.beginPath();for(let i=0;i<10;i++){const rr=i%2?R*.42:R*.9,a=-Math.PI/2+i*Math.PI/5;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();
      ctx.fillStyle='#FFC83D';ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.lineJoin='round';ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(-R*.18,-R*.2,R*.12,0,7);ctx.fill();ctx.restore()}
    // rope + constraints
    for(const c of Composite.allConstraints(world)){const w=c.plugin&&c.plugin.wb||{};
      if(w.kind==='rope'){const a=c.bodyA?Vector.add(c.bodyA.position,c.pointA):c.pointA,b2=Vector.add(c.bodyB.position,c.pointB);ctx.strokeStyle=INK;ctx.lineWidth=u*.26+5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b2.x,b2.y);ctx.stroke();ctx.strokeStyle='#C98B4F';ctx.lineWidth=u*.26;ctx.stroke();
        if(w.anchor){ctx.fillStyle='#FFC83D';ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.arc(a.x,a.y,u*.25,0,7);ctx.fill();ctx.stroke()}}
      if(w.kind==='grab'){const a=c.pointA,b2=Vector.add(c.bodyB.position,c.pointB);ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=3;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b2.x,b2.y);ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(a.x,a.y,8,0,7);ctx.fill()}}
    const all=Composite.allBodies(world);
    drawShadows(all);
    for(const b of all)if(wbOf(b).kind==='ink'||wbOf(b).kind==='base')drawBodyOrBase(b);
    for(const b of all){const k=wbOf(b).kind;if(k!=='ink'&&k!=='base')drawBody(b)}
    drawExtras(all);drawTower();
    for(const c of pins){const a=c.pointA;ctx.fillStyle='#FFC83D';ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.arc(a.x,a.y,u*.2,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=INK;ctx.beginPath();ctx.arc(a.x,a.y,u*.06,0,7);ctx.fill()}
    // particles
    for(const p of parts){ctx.globalAlpha=Math.max(0,p.l);ctx.fillStyle=p.c;
      if(p.streak){ctx.fillRect(p.x,p.y,18,2)}else{ctx.beginPath();ctx.arc(p.x,p.y,p.flash?p.r*(1.4-p.l*.4):p.r*(p.l*.6+.4),0,7);ctx.fill()}}
    ctx.globalAlpha=1;
    // live strokes
    for(const f of fmap.values()){if(!f.data.pts)continue;const pts=f.data.pts;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
      ctx.strokeStyle=INK;ctx.lineWidth=u*.5+6;ctx.stroke();ctx.strokeStyle=f.data.col;ctx.lineWidth=u*.5;ctx.stroke()}
  }
  function drawBodyOrBase(b){const w=wbOf(b);if(w.kind==='base'){path(b.vertices);ctx.fillStyle=w.color;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=3.5;ctx.stroke();return}drawBody(b)}

  /* ---------- loop ---------- */
  let acc=0;
  /* A puzzle is laid out in fractions of the screen. When the screen turns or resizes, the puzzle is laid out again
     for the new size and the child's ramps come along, so the walls, the star and the ramps never end up off screen. */
  function resize(){const nd=fitCanvas(cv);if(Math.abs(nd.w-W)<2&&Math.abs(nd.h-H)<2&&nd.d===dims.d)return;
    const W0=W,H0=H,keep=puzzle&&Composite.allBodies(world).filter(b=>wbOf(b).kind==='ink'&&!wbOf(b).fixed).map(b=>wbOf(b).pts.map(p=>({x:(p.x+b.position.x)/W0,y:(p.y+b.position.y)/H0})));
    dims=nd;W=nd.w;H=nd.h;if(keep)u=clamp(Math.min(W,H)/12,26,58);bounds();drawBg();
    if(keep){const i=puzzle.i;startPuzzle(i);for(const r of keep)makeInk(r.map(p=>({x:p.x*W,y:p.y*H})),false,'#FFC83D')}}
  const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>{ro.disconnect();Events.off(engine);Engine.clear(engine)});
  scene('play');
  kbPointer(g,cv);
  const TK=TOOLS.map(t=>t[0]);
  g.key(e=>{const k=e.key.toLowerCase();
    if(/^[1-7]$/.test(k)){stage.querySelector(`.tool[data-t="${TK[+k-1]}"]`).click();return true}
    if(k==='q'||k==='e'){const b=grabs.size?[...grabs.values()][0].bodyB:focus;if(b&&Composite.allBodies(world).includes(b)){spin(b,k==='q'?-.15:.15);return true}return false}
    const id={g:'#grav',s:'#slow',f:'#pause'}[k];if(id){stage.querySelector(id).click();return true}
    if(k==='r'&&puzzle){stage.querySelector('#preset').click();return true}
    if(k==='enter'&&puzzle&&!puzzle.go){stage.querySelector('#pgo').click();return true}return false});
  g.loop(dt=>{
    if(frame%6===0)ovUpdate();
    frame++;sndBudget=3;if(eraseTick>0)eraseTick--;
    for(const b of Composite.allBodies(world)){const w=wbOf(b);if(w.ouch>0)w.ouch--;if(w.happy>0)w.happy--;if(w.sq>0)w.sq=w.sq<.01?0:w.sq*.84}
    if(!paused){engine.timing.timeScale=slow?.28:1;acc+=dt;let n=0;while(acc>=1000/60&&n<3){forces();Engine.update(engine,1000/60);spinRollers();acc-=1000/60;n++}if(n===3)acc=0;puzzleTick();expTick();if(frame%15===0)towerTick()}
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx*(slow?.3:1);p.y+=p.vy*(slow?.3:1);p.vx*=.95;p.vy=p.vy*.95+(p.streak?0:.05);p.l-=p.d;if(p.l<=0)parts.splice(i,1)}
    if(parts.length>500)parts.splice(0,parts.length-500);
    // keep the lab tidy
    const dyn=Composite.allBodies(world).filter(b=>!b.isStatic&&wbOf(b).kind);trails(dyn);if(dyn.length>(ex?90:70)){dyn.sort((a,b)=>wbOf(a).born-wbOf(b).born);removeBody(dyn[0])}
    draw();
  });
  /* Keep and bring back a world (js/makes.js): the scene, the world (gravity) and every ramp and thing the child added,
     as a list replayed in order. Puzzles are not kept. */
  const mk=makesBar(stage.querySelector('#tools'),{game:'physics',canvas:cv,get(){return puzzle||!mkLog||mkLog.length<2?null:{gi,log:mkLog.slice()}},
    put(d){const log=d.log||[];scene(log[0]&&log[0][0]==='c'?log[0][1]:'empty');const gb=stage.querySelector('#grav');for(let n=0;gb&&gi!==d.gi&&n<GRAV.length;n++)gb.click();
      for(const e of log.slice(1)){if(e[0]==='s')spawn(e[1],e[2]*W,e[3]*H);if(e[0]==='i'){makeInk(e[1].map(([x,y])=>({x:x*W,y:y*H})),e[2],e[3]);mkLog.push(e)}}}});
  if(LITTLE&&mk){mk.keep.hidden=true;mk.open.hidden=true}
  /* ---------- a learning lab, not a chaos box ----------
     👁️ Forces: arrows for gravity (red, longer = heavier) and motion (blue, longer = faster), with each thing's mass.
     Motion trails show the path of anything thrown (a curve: gravity bends it). Shadows on the floor. ↺ Again rebuilds
     the scene. 🔬 experiments (in Scenes): set up, guess with a picture, ▶ run, see the numbers, ↺ run again. */
  var see=false,ex=null;
  function arrow(x,y,dx,dy,col,w){const l=Math.hypot(dx,dy);if(l<6)return;const ux=dx/l,uy=dy/l,h=Math.min(14,l*.45);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx-ux*h*.6,y+dy-uy*h*.6);ctx.stroke();ctx.beginPath();ctx.moveTo(x+dx,y+dy);ctx.lineTo(x+dx-ux*h-uy*h*.55,y+dy-uy*h+ux*h*.55);ctx.lineTo(x+dx-ux*h+uy*h*.55,y+dy-uy*h-ux*h*.55);ctx.closePath();ctx.fill()}
  function showable(b){const k=wbOf(b).kind;return!b.isStatic&&k&&!['bound','ink','base','link','limb','wheel'].includes(k)}
  function gloss(x,y,r){const gr=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.45)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.18)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
  function shade(p){const gr=ctx.createLinearGradient(0,p.bounds.min.y,0,p.bounds.max.y);gr.addColorStop(0,'rgba(255,255,255,.28)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.16)');return gr}
  function drawShadows(all){if(engine.gravity.y<=0)return;ctx.fillStyle='rgba(10,12,40,.28)';
    for(const b of all){if(b.isStatic||!wbOf(b).kind||wbOf(b).kind==='bound')continue;const bw=b.bounds.max.x-b.bounds.min.x,gap=H-b.bounds.max.y;if(gap<0||gap>H*.8)continue;const f=1-gap/(H*.8);
      ctx.globalAlpha=.25+.6*f;ctx.beginPath();ctx.ellipse(b.position.x,H-3,bw*(.3+.25*f),4+5*f,0,0,7);ctx.fill()}ctx.globalAlpha=1}
  function trails(all){if(paused)return;for(const b of all){if(!showable(b))continue;const w=wbOf(b),sp=Math.hypot(b.velocity.x,b.velocity.y);w.tr=w.tr||[];
      if(sp>3.5&&!w.held){if(frame%2===0){w.tr.push(b.position.x,b.position.y);if(w.tr.length>40)w.tr.splice(0,2)}}else if(w.tr.length&&frame%3===0)w.tr.splice(0,2)}}
  function drawExtras(all){const gEff=engine.gravity.y,ts=engine.timing.timeScale||1;
    for(const b of all){if(!showable(b))continue;const w=wbOf(b),tr=w.tr;
      if(tr&&tr.length>4){ctx.lineCap='round';for(let i=2;i<tr.length;i+=2){ctx.globalAlpha=i/tr.length*(see?.9:.5);ctx.strokeStyle=see?'#9FD3FF':'rgba(255,255,255,.8)';ctx.lineWidth=see?4:3;ctx.beginPath();ctx.moveTo(tr[i-2],tr[i-1]);ctx.lineTo(tr[i],tr[i+1]);ctx.stroke()}ctx.globalAlpha=1}
      if(!see)continue;const x=b.position.x,y=b.position.y,m=b.mass;
      if(gEff)arrow(x,y,0,Math.sign(gEff)*clamp(10*Math.sqrt(m)*Math.sqrt(Math.abs(gEff)),10,u*2.6),'#FF4F5E',5);
      const vx=b.velocity.x*60/ts/PXM,vy=b.velocity.y*60/ts/PXM,v=Math.hypot(vx,vy);if(v>.3)arrow(x,y,clamp(vx*u*.28,-u*3,u*3),clamp(vy*u*.28,-u*3,u*3),'#3DA0FF',5);
      ctx.font='bold 13px system-ui,sans-serif';ctx.textAlign='center';const t=`${fmt(m,1)} kg`,tw=ctx.measureText(t).width+10;ctx.fillStyle='rgba(255,255,255,.92)';ctx.fillRect(x-tw/2,b.bounds.min.y-24,tw,18);ctx.fillStyle=INK;ctx.fillText(t,x,b.bounds.min.y-10)}
    if(ex)drawExp()}
  /* ---------- 🔬 experiments ---------- */
  var expEl=document.createElement('div');expEl.className='phx-exp';expEl.hidden=true;stage.querySelector('.simarea').appendChild(expEl);
  ['pointerdown','touchstart'].forEach(t=>expEl.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  const settle=b=>{Body.setStatic(b,true);return b};
  function rampPts(x0,y0,dy){const dx=Math.min(W*.6,dy*1.43);return[{x:x0,y:y0},{x:x0+dx,y:y0+dy}]}
  function onRamp(k,p,d){const a=Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x),x=p[0].x+Math.cos(a)*u*1.6+Math.sin(a)*d,y=p[0].y+Math.sin(a)*u*1.6-Math.cos(a)*d;const b=addOne(k,x,y);Body.setAngle(b,a);return settle(b)}
  const expStars=learn.firsts('physics.exp');   /* a right guess earns a star once per experiment, not on every re-run */
  var EXPS={
    exdrop:{icon:'⬇️',name:'Drop race',q:'🧱 ⚽ ⬇️ ❓',say:'Heavy brick, light ball. Which lands first? Make a guess, then press go.',ch:[['a','🧱'],['b','⚽'],['same','🤝']],
      build(){const y=H*.2;return{a:settle(addOne('brick',W*.36,y-u*.45)),b:settle(addOne('ball',W*.64,y-u*.62)),top:y}},
      tick(e,t){for(const k of ['a','b'])if(e.land[k]==null&&e[k].bounds.max.y>=H-4)e.land[k]=t;
        if(e.land.a!=null&&e.land.b!=null)return Math.abs(e.land.a-e.land.b)<.04?'same':e.land.a<e.land.b?'a':'b';if(t>8)return'same'},
      msg:{same:'Same time! Heavy and light things fall just as fast.',a:'The brick won this time. Try it again!',b:'The ball won this time. Try it again!'}},
    exramp:{icon:'⛷️',name:'Ramp race',q:'🧊 📦 ⛷️ ❓',say:'Ice block and wooden crate on the same slide. Which gets to the bottom first?',ch:[['a','🧊'],['b','📦'],['same','🤝']],
      build(){const dy=H*.28,p1=rampPts(W*.08,H*.1,dy),p2=rampPts(W*.08,H*.56,dy);makeInk(p1,false,'#FFC83D');makeInk(p2,false,'#FFC83D');
        return{a:onRamp('ice',p1,u*.95),b:onRamp('crate',p2,u*.95),fa:p1[1].x-u*.8,fb:p2[1].x-u*.8}},
      tick(e,t){if(e.land.a==null&&e.a.position.x>=e.fa)e.land.a=t;if(e.land.b==null&&e.b.position.x>=e.fb)e.land.b=t;
        if(e.land.a!=null&&e.land.b!=null)return Math.abs(e.land.a-e.land.b)<.05?'same':e.land.a<e.land.b?'a':'b';
        if(t>6)return e.land.a!=null?'a':e.land.b!=null?'b':'same'},
      msg:{a:'The ice wins! Ice is slippery, so there is less friction to slow it down.',b:'The crate wins this time!',same:'A tie!'}},
    exswing:{icon:'🕰️',name:'Swings',q:'〰️ 🪢 🕰️ ❓',say:'A short swing and a long swing. Which one goes back and forth faster?',ch:[['a','⬆️'],['b','⬇️'],['same','🤝']],
      build(){const top=H*.07,mk=(px,L,col)=>{const a=.42,bob=addOne('ball',px+Math.sin(a)*L,top+Math.cos(a)*L);Body.setStatic(bob,true);
          const c=Constraint.create({pointA:{x:px,y:top},bodyB:bob,length:L,stiffness:1});c.plugin={wb:{kind:'rope',anchor:true}};Composite.add(world,c);wbOf(bob).color=col;return bob};
        const e={pa:W*.24,pb:W*.66};e.a=mk(e.pa,H*.28,'#FF4F7B');e.b=mk(e.pb,H*.66,'#2FE0E8');e.n={a:0,b:0};e.s={a:1,b:1};return e},
      tick(e,t){for(const k of ['a','b']){const s=Math.sign(e[k].position.x-e['p'+k]);if(s&&s!==e.s[k]){e.s[k]=s;e.n[k]++}}
        if(t>10)return e.n.a>e.n.b+1?'a':e.n.b>e.n.a+1?'b':'same'},
      msg:{a:'The short swing goes back and forth faster!',b:'The long swing was faster this time!',same:'They kept the same beat!'}},
    exbounce:{icon:'🏀',name:'Bounce',q:'⚽ 🧱 📦 ⬆️ ❓',say:'Drop a ball, a brick and a crate. Which bounces highest?',ch:[['a','⚽'],['b','🧱'],['c','📦']],
      build(){const y=H*.18;return{a:settle(addOne('ball',W*.25,y)),b:settle(addOne('brick',W*.5,y)),c:settle(addOne('crate',W*.75,y)),top:y,peak:{},hit:{}}},
      tick(e,t){for(const k of ['a','b','c']){const b=e[k];if(!e.hit[k]&&b.bounds.max.y>=H-5)e.hit[k]=1;
          else if(e.hit[k]===1&&b.velocity.y<0)e.hit[k]=2;if(e.hit[k]===2){const bot=b.bounds.max.y;if(e.peak[k]==null||bot<e.peak[k])e.peak[k]=bot;if(b.velocity.y>0)e.hit[k]=3}}
        if(t>3.5){const h=k=>e.peak[k]==null?0:H-e.peak[k];return['a','b','c'].sort((p,q)=>h(q)-h(p))[0]}},
      msg:{a:'The rubber ball bounces highest. Rubber is springy!',b:'The brick bounced highest this time!',c:'The crate bounced highest this time!'}}};
  function exStop(){ex=null;if(expEl){expEl.hidden=true;expEl.parentNode.classList.remove('phx-exping')}}
  function buildExp(k){const X=EXPS[k],e=X.build();e.k=k;e.X=X;e.land={};e.guess=null;e.on=false;e.out=null;ex=e;wakeAll();
    expEl.hidden=false;expEl.parentNode.classList.add('phx-exping');expEl.innerHTML=`<span class="phx-q">${X.q}</span><span class="phx-ch">${X.ch.map(c=>`<button class="phx-c" data-g="${c[0]}">${c[1]}</button>`).join('')}</span><button class="phx-go" aria-label="Go">▶</button><button class="phx-re" aria-label="Again">↺</button>`;
    hint(X.say+(gi?' Experiments use Earth gravity.':''),6000,true);say(X.say+(gi?' Experiments use Earth gravity.':''))}
  function expGo(){if(!ex||ex.on||ex.out)return;ex.on=true;ex.t0=engine.timing.timestamp;for(const k of ['a','b','c'])if(ex[k]&&ex[k].isStatic){Body.setStatic(ex[k],false);Sleeping.set(ex[k],false)}
    expEl.querySelector('.phx-go').disabled=true;tone(520,.1,'triangle');tone(780,.12,'triangle',.12,.08)}
  function expTick(){if(!ex||!ex.on||ex.out)return;const t=(engine.timing.timestamp-ex.t0)/1000,o=ex.X.tick(ex,t);if(!o)return;ex.out=o;ex.tEnd=t;
    const right=ex.guess?ex.guess===o:null,msg=ex.X.msg[o];learn.saw('physics','think.cause',ex.k);if(right!=null)learn.tried('physics','think.predict',right,ex.k);
    const ch=ex.X.ch.find(c=>c[0]===o);expEl.querySelector('.phx-q').innerHTML=`${ch?ch[1]:'🤝'} ${right?'🎯':right===false?'😮':''}`;
    if(right){if(!expStars.has(ex.k)){expStars.add(ex.k);addStar()}g.later(()=>say('You guessed it!'),2600)}g.later(()=>{if(ex&&ex.out===o){say(msg);hint(msg,6000,true)}},300);
    if(chal)chal.hit(ex.k);rewards.discover('physics.'+ex.k,ex.X.icon,msg)}
  expEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!ex)return;
    if(b.dataset.g){if(ex.on)return;ex.guess=b.dataset.g;expEl.querySelectorAll('.phx-c').forEach(x=>x.classList.toggle('on',x===b));tone(700,.08,'triangle');return}
    if(b.classList.contains('phx-go'))expGo();if(b.classList.contains('phx-re'))scene(ex.k)});
  function drawExp(){const e=ex,t=e.on?((e.out?e.tEnd:(engine.timing.timestamp-e.t0)/1000)):0;ctx.font='bold 16px system-ui,sans-serif';ctx.textAlign='center';
    const tag=(x,y,s)=>{const w=ctx.measureText(s).width+14;ctx.fillStyle='rgba(255,255,255,.95)';ctx.fillRect(x-w/2,y-17,w,24);ctx.fillStyle=INK;ctx.fillText(s,x,y)};
    if(e.k==='exdrop'||e.k==='exbounce'){ctx.setLineDash([8,8]);ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,e.top+(e.k==='exdrop'?0:u*.6));ctx.lineTo(W,e.top+(e.k==='exdrop'?0:u*.6));ctx.stroke();ctx.setLineDash([])}
    if(e.k==='exdrop'||e.k==='exramp')for(const k of ['a','b']){const b=e[k],s=e.land[k]!=null?`${fmt(e.land[k],2)} s`:e.on?`${fmt(t,2)} s`:'0 s';tag(b.position.x,b.bounds.min.y-12,s)}
    if(e.k==='exramp'){ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.setLineDash([10,8]);for(const f of [e.fa,e.fb]){ctx.beginPath();ctx.moveTo(f+u*.8,0);ctx.lineTo(f+u*.8,H);ctx.stroke()}ctx.setLineDash([]);
      ctx.font='28px system-ui';ctx.fillText('🏁',e.fa+u*.8,H*.08);ctx.font='bold 16px system-ui,sans-serif'}
    if(e.k==='exswing')for(const k of ['a','b'])tag(e['p'+k],H*.05,`${Math.floor(e.n[k]/2)} 🔁`);
    if(e.k==='exbounce'){const drop=H-(e.top+u*.6);for(const k of ['a','b','c']){if(e.peak[k]==null)continue;const y=e.peak[k],x=e[k].position.x;ctx.strokeStyle='#FFC83D';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-u,y);ctx.lineTo(x+u,y);ctx.stroke();
      tag(x,y-10,`${Math.round(clamp((H-y)/Math.max(1,drop),0,1)*100)}%`)}}
    if(e.on||e.out)tag(W/2,H-16,`⏱️ ${fmt(t,1)} s`)}
  /* helping hand: draw a ramp across the play area */
  g.hint=()=>{const c=stage.querySelector('canvas');if(!c)return null;const r=c.getBoundingClientRect();return{from:{x:r.left+r.width*.25,y:r.top+r.height*.4},to:{x:r.left+r.width*.65,y:r.top+r.height*.6}}};
  GAMES.physics._debug={engine,world,get frame(){return frame},spawn,scene,startPuzzle,boom,get puzzle(){return puzzle},makeInk,LEVELS,get W(){return W},get H(){return H},get u(){return u},get tool(){return tool},get paused(){return paused},get slow(){return slow},get gi(){return gi},PXM,GS,get pins(){return pins},get item(){return item}};
}
