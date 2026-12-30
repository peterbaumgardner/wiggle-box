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
  const TOOLS=[['grab','i-grab','Grab'],['add','i-add','Add'],['ramp','i-ramp','Ramp'],['shape','i-shape','Draw'],['pin','i-pin','Pin'],['boom','i-boom','Boom'],['erase','i-erase','Erase']];
  const SCENES=[['play','i-seesaw','Playground'],['domino','i-domino','Dominoes'],['tower','i-tower','Tower'],['cars','i-car','Race'],['puzzle','i-puzzle','Puzzles'],['exdrop','i-drop','Drop race'],['exramp','i-slide','Ramp race'],['exswing','i-swing','Swings'],['exbounce','ball2','Bounce'],['empty','i-broom','Empty']];
  const GRAV=[['earth','g-earth','Earth',1,'On Earth, things fall down.'],['moon','g-moon','Moon',.165,'On the Moon, gravity is only 1/6 as strong and there is no air. Things fall slowly, and even balloons fall!'],['space','g-space','Space',0,'In space, there is no gravity. Everything floats!'],['flip','g-flip','Upside down',-1,'Upside down! Now things fall up!']];
  const ITEMS=[
    ['ball','ball2','Bouncy ball','Rubber is bouncy!'],['crate','crate3','Crate','Wood!'],['brick','brick1','Brick','Stone is heavy!'],['ice','ice1','Ice block','Ice is slippery!'],
    ['tri','tri3','Triangle','A triangle!'],['plank','i-plank','Plank','A long plank!'],['balloon','bal2','Balloon','Balloons float up!'],['buddy','i-buddy','Bloop','Hi, I am Bloop!'],
    ['car','i-car','Car','Vroom!'],['rocket','rocket1','Rocket','Three, two, one, blast off!'],['bomb','bomb','Bomb','Careful! It goes boom!'],['domino','i-domino','Dominoes','Push the first one!'],
    ['tower','i-tower','Tower','A tall tower!'],['rope','i-swing','Swing','Swing it!'],['seesaw','i-seesaw','Seesaw','Up and down!'],['fan','fan','Fan','Fans push air!'],['tramp','tramp','Trampoline','Boing!'],
    ['jelly','jelly1','Jelly','Wibble wobble!'],['egg','egg1','Egg','Drop it and see what hatches!']];
  /* a picture for a button: px = its longest side */
const ic=(n,px)=>{const A=art._A.get('physics'),r=A&&A.map[n];if(!r)return'<span class="spr"></span>';const k=px/Math.max(r[2],r[3]),f=v=>(v*k).toFixed(1)+'px';
    return`<span class="spr" aria-hidden="true" style="display:inline-block;width:${f(r[2])};height:${f(r[3])};background-image:url('${A.url}');background-position:${f(-r[0])} ${f(-r[1])};background-size:${f(A.map._[0])} ${f(A.map._[1])};background-repeat:no-repeat"></span>`};
  /* little mode (a child under 5 playing): five big picture tools and a short toy box of things with faces */
  const LITTLE=players.youngest()<5,LITTLE_ITEMS=['ball','balloon','buddy','jelly','egg','car','crate','rocket','tramp','tower'];
  /* old colour names stay (saved makes hold them); the workshop paints them in its own way (PAINT) */
  const COLORS=['#FF4F7B','#FFC83D','#24C786','#2FE0E8','#B78CFF','#FF8A2B','#FF9AD5','#9BEA6E','#FFFFFF'];
  const MAT={
    wood:{density:.002,friction:.6,restitution:.12,snd:'wood'},rubber:{density:.0012,friction:.9,restitution:.82,snd:'boing'},
    stone:{density:.006,friction:.8,restitution:.04,snd:'thud'},ice:{density:.0018,friction:0,frictionStatic:0,restitution:.15,snd:'tink'},
    metal:{density:.004,friction:.5,restitution:.2,snd:'clank'},soft:{density:.0015,friction:.8,restitution:.3,snd:'oof'},air:{density:.0004,friction:.3,restitution:.6,frictionAir:.03,snd:'squeak'}};

  stage.innerHTML=`<div class="simwrap"><div class="simarea"><canvas class="simcv" aria-label="Physics play area"></canvas><div class="simhint" id="hint"></div>
      <div class="puzhud" id="puz" hidden><span class="plv" id="plv"></span><button class="pbtn go" id="pgo">Go!</button><button class="pbtn" id="preset">Try again</button><button class="pbtn" id="pnext">Next</button></div></div>
    <div class="dock"><div class="drow wrap" id="tools">
      ${TOOLS.map(t=>`<button class="tool" data-t="${t[0]}"${t[0]==='add'?' aria-haspopup="menu"':''}><span class="ti">${ic(t[1],52)}</span>${t[2]}${t[0]==='add'?'<span class="caret">▾</span>':''}</button>`).join('')}<span class="sep"></span>
      <button class="tool" id="grav"><span class="ti">${ic('g-earth',46)}</span>Earth</button><button class="tool" id="slow"><span class="ti">${ic('i-slow',46)}</span>Slow-mo</button><button class="tool" id="pause"><span class="ti">${ic('i-pause',46)}</span>Freeze</button><button class="tool" id="see"><span class="ti">${ic('i-see',46)}</span>Forces</button><button class="tool" id="again"><span class="ti">${ic('i-again',46)}</span>Again</button><span class="sep"></span>
      <button class="tool scene" id="scenes" aria-haspopup="menu"><span class="ti">${ic('i-scene',46)}</span>Scenes<span class="caret">▾</span></button></div></div></div>`;
  let ctx=null,lastT=-1;
  const cv=stage.querySelector('canvas'),real=cv.getContext('2d'),nul=document.createElement('canvas').getContext('2d'),hintEl=stage.querySelector('#hint');ctx=real;
  const puzEl=stage.querySelector('#puz');
  /* little mode: with a child under 5 playing, only the big simple tools show (grab, add, ramp, boom, erase, again, scenes) */
  if(LITTLE){stage.querySelectorAll('.tool[data-t="pin"],.tool[data-t="shape"],.tool[data-t="erase"],#grav,#slow,#see,#pause,#scenes,.dock .sep').forEach(b=>b.hidden=true);stage.querySelector('.dock').classList.add('phx-little');stage.querySelector('.simwrap').classList.add('phx-lit')}
  const cp=(a,b)=>ic(a,44)+ic('i-plus',22)+ic(b,44)+ic('i-same',22)+ic('i-q',36);
  /* Picture challenge cards: try a thing in a new world. Hits come from spawn() and boom(). */
  var chal=challengeCards(stage.querySelector('.simarea'),g,{game:'physics',cards:[
    {id:'moon',pic:cp('g-moon','bal2'),say:'Go to the Moon and let go of a balloon. Does it float?'},{id:'space',pic:cp('g-space','brick1'),say:'Go to space and drop a brick. Where does it go?'},
    {id:'flip',pic:cp('g-flip','ball2'),say:'Turn the world upside down and drop a ball.'},{id:'towerboom',pic:cp('i-tower','bomb'),say:'Build a tower, then put a bomb next to it.'},
    {id:'fan',pic:cp('fan','bal1'),say:'Put a balloon in front of a fan.'},{id:'tramp',pic:cp('tramp','ball2'),say:'Drop a ball on the trampoline.'}]}),chalTower=false,chalSeen={},mkLog=[['c','play']];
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
  const BALLS=['ball1','ball2','ball3','ball4','ball5'];
  const MK={
    ball(x,y){return roller(tag(Bodies.circle(x,y,u*.62,opts('rubber')),{kind:'ball',mat:'rubber',color:pick(COLORS),face:true,pic:pick(BALLS)}))},
    crate(x,y){return tag(Bodies.rectangle(x,y,u*1.3,u*1.3,opts('wood',{chamfer:{radius:4}})),{kind:'crate',mat:'wood',color:'#D9A066',...(q=>({pic:q,face:q!=='crate1'&&q!=='crate5'&&Math.random()<.7}))(pick(['crate1','crate2','crate3','crate4','crate5']))})},
    brick(x,y){return tag(Bodies.rectangle(x,y,u*1.8,u*.9,opts('stone',{chamfer:{radius:3}})),{kind:'brick',mat:'stone',color:'#E0664F',face:true,pic:pick(['brick1','brick1','brick2','brick3'])})},
    ice(x,y){return tag(Bodies.rectangle(x,y,u*1.3,u*1.3,opts('ice',{chamfer:{radius:6}})),{kind:'ice',mat:'ice',color:'#BDEFFF',face:true,pic:'ice1'})},
    tri(x,y){const b=tag(Bodies.polygon(x,y,3,u*.95,opts('wood')),{kind:'poly',mat:'wood',color:pick(COLORS),face:Math.random()<.7,pic:pick(['tri1','tri2','tri3'])});Body.setAngle(b,Math.PI/2);return b},
    /* a wobbly jelly: soft and bouncy, it squashes twice as much as anything else */
    jelly(x,y,sz=1){return tag(Bodies.rectangle(x,y,u*1.4*sz,u*1.15*sz,opts('rubber',{chamfer:{radius:u*.42*sz},restitution:.55,density:.0016})),{kind:'jelly',mat:'rubber',color:'#ef7fa8',face:true,sz,squish:2,pic:pick(['jelly1','jelly2','jelly3'])})},
    /* an egg: a hard bump hatches it into a chick */
    egg(x,y){return roller(tag(Bodies.circle(x,y,u*.62,opts('soft',{restitution:.25})),{kind:'egg',mat:'soft',color:'#FFF6E0',face:true,mouth:'m-tiny',pic:pick(['egg1','egg2'])}))},
    chick(x,y){return roller(tag(Bodies.circle(x,y,u*.55,opts('soft',{restitution:.45})),{kind:'chick',mat:'soft',color:'#FFD84D',face:true}))},
    plank(x,y){return tag(Bodies.rectangle(x,y,u*5,u*.38,opts('wood',{chamfer:{radius:4}})),{kind:'plank',mat:'wood',color:'#C98B4F',pic:pick(['plank1','plank2'])})},
    balloon(x,y){return tag(Bodies.circle(x,y,u*.7,opts('air')),{kind:'balloon',mat:'air',color:pick(COLORS),face:true,mouth:'m-tiny',pic:pick(['bal1','bal2','bal3','bal4'])})},
    bomb(x,y){return roller(tag(Bodies.circle(x,y,u*.55,opts('metal')),{kind:'bomb',mat:'metal',color:'#2A2550',fuse:200}))},
    rocket(x,y){return tag(Bodies.rectangle(x,y,u*.75,u*2,opts('metal',{chamfer:{radius:[u*.36,u*.36,4,4]},density:.0015,frictionAir:.01})),{kind:'rocket',mat:'metal',color:'#F4F6FF',thrust:150,mouth:'m-tiny',pic:pick(['rocket1','rocket2'])})},
  };
  function addOne(k,x,y){const b=MK[k](x,y);Composite.add(world,b);return b}
  function buddy(x,y){
    const grp=Body.nextGroup(true),col=pick(COLORS),L=pick(['a','a','b','c']),o=m=>opts('soft',Object.assign({collisionFilter:{group:grp}},m||{}));
    const head=tag(Bodies.circle(x,y-u*.95,u*.52,o()),{kind:'head',mat:'soft',color:col,face:true,buddy:true,pic:'head-'+L});
    const torso=tag(Bodies.rectangle(x,y,u*.8,u*1.05,o({chamfer:{radius:u*.3}})),{kind:'limb',mat:'soft',color:col,pic:'body-'+L});
    const limb=(dx,dy,w,h)=>tag(Bodies.rectangle(x+dx,y+dy,w,h,o({chamfer:{radius:w*.48}})),{kind:'limb',mat:'soft',color:col,flip:dx<0&&dy>0,pic:(dy>0?'leg-':'arm-')+L});
    const la=limb(-u*.58,-u*.05,u*.26,u*.75),ra=limb(u*.58,-u*.05,u*.26,u*.75),ll=limb(-u*.22,u*.85,u*.3,u*.75),rl=limb(u*.22,u*.85,u*.3,u*.75);
    const J=(a,pa,b2,pb)=>CC({bodyA:a,pointA:pa,bodyB:b2,pointB:pb,stiffness:.7,length:0,render:{visible:false},plugin:{wb:{kind:'joint'}}});
    const cs=[J(torso,{x:0,y:-u*.5},head,{x:0,y:u*.45}),J(torso,{x:-u*.4,y:-u*.38},la,{x:0,y:-u*.3}),J(torso,{x:u*.4,y:-u*.38},ra,{x:0,y:-u*.3}),
      J(torso,{x:-u*.22,y:u*.48},ll,{x:0,y:-u*.3}),J(torso,{x:u*.22,y:u*.48},rl,{x:0,y:-u*.3})];
    const all=[la,ra,ll,rl,torso,head];all.forEach(b=>b.plugin.wb.group=grp);head.plugin.wb.mates=all;
    Composite.add(world,[...all,...cs]);return head;
  }
  function car(x,y){
    const grp=Body.nextGroup(true),col=pick(['#FF4F5E','#FFC83D','#24C786','#FF8A2B','#B78CFF']);
    const body=tag(Bodies.rectangle(x,y,u*3,u*.85,opts('metal',{collisionFilter:{group:grp},chamfer:{radius:u*.35},density:.0022})),{kind:'car',mat:'metal',color:col,dir:1,face:true,pic:pick(['car1','car2','car3'])});
    const wh=dx=>tag(Bodies.circle(x+dx,y+u*.5,u*.55,opts('rubber',{collisionFilter:{group:grp},friction:1,frictionStatic:2,restitution:.2,density:.002})),{kind:'wheel',mat:'rubber',color:'#2A2550'});
    const w1=wh(-u*1.05),w2=wh(u*1.05);
    const ax=(w,dx)=>CC({bodyA:body,pointA:{x:dx,y:u*.5},bodyB:w,stiffness:.5,damping:.08,length:0,plugin:{wb:{kind:'axle'}}});
    body.plugin.wb.wheels=[w1,w2];body.plugin.wb.mates=[body,w1,w2];w1.plugin.wb.car=body;w2.plugin.wb.car=body;
    Composite.add(world,[body,w1,w2,ax(w1,-u*1.05),ax(w2,u*1.05)]);return body;
  }
  function landY(x,y0){const list=Composite.allBodies(world);for(let y=y0;y<H;y+=5){if(Query.point(list,{x,y}).length)return y}return H}
  function dominoes(x,y){const sp=u*.72,n=Math.max(4,Math.min(14,Math.floor((W-x-u)/sp)));for(let i=0;i<n;i++){const xx=x+i*sp,gy=landY(xx,y);
    Composite.add(world,tag(Bodies.rectangle(xx,gy-u*.86,u*.24,u*1.7,opts('wood',{density:.003,friction:.3})),{kind:'domino',mat:'wood',color:COLORS[i%COLORS.length],pic:'dom'+(1+i%5)}))}}
  function tower(x,y){const gy=landY(x,y),bw=u*1.1,bh=u*.62;for(let r=0;r<7;r++)for(let c=0;c<2;c++){const off=r%2?bw*.5:0;
    Composite.add(world,tag(Bodies.rectangle(x+(c-.5)*bw+off-bw*.25,gy-bh*(r+.5)-1,bw-2,bh-1,opts('wood',{chamfer:{radius:3},friction:.8})),{kind:'block',mat:'wood',color:COLORS[(r*2+c)%COLORS.length],pic:r===6?'blk1':r===0?pick(['blk2','blk4']):pick(['blk3','blk4','blk5','blk3','blk2'])}))}}
  function rope(x,y){
    const grp=Body.nextGroup(true),links=[],n=11,sp=u*.42;let prev=null;
    for(let i=0;i<n;i++){const l=tag(Bodies.circle(x,y+sp*(i+1),u*.16,{density:.002,frictionAir:.01,collisionFilter:{group:grp}}),{kind:'link',mat:'soft'});links.push(l);
      Composite.add(world,[l,CC(prev?{bodyA:prev,bodyB:l,length:sp,stiffness:.95,plugin:{wb:{kind:'rope'}}}:{pointA:{x,y},bodyB:l,length:sp,stiffness:.95,plugin:{wb:{kind:'rope',anchor:true}}})]);prev=l}
    const bob=roller(tag(Bodies.circle(x,y+sp*(n+1)+u*.4,u*.55,opts('rubber',{density:.004,collisionFilter:{group:grp}})),{kind:'ball',mat:'rubber',color:pick(COLORS),face:true,pic:pick(BALLS)}));
    Composite.add(world,[bob,CC({bodyA:prev,bodyB:bob,length:u*.55,stiffness:.95,plugin:{wb:{kind:'rope'}}})]);
    links.forEach(l=>l.plugin.wb.rope=links);
  }
  function seesaw(x,y){const gy=landY(x,y),py=gy-u*1.15;
    const base=tag(Bodies.fromVertices(x,gy-u*.4,[[{x:0,y:-u*1.1},{x:u*.8,y:0},{x:-u*.8,y:0}]],{isStatic:true,friction:.8}),{kind:'base',color:'#7E8BB8'});
    const pl=tag(Bodies.rectangle(x,py,u*7,u*.36,opts('wood',{chamfer:{radius:4},density:.002})),{kind:'plank',mat:'wood',color:'#C98B4F',pic:'plankl'});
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
  function puff(x,y,n,col,spd=3,size=6){const dust=!col||/^rgba\(255/.test(col);if(!dust)for(let i=0;i<Math.min(9,n/2);i++){const a=Math.random()*6.28,v=1+Math.random()*spd;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,l:1,r:u*(.1+Math.random()*.12),n:pick(['scrap2','scrap3','scrap4','scrap1']),d:.02+Math.random()*.015,rot:a,vr:(Math.random()-.5)*.4,g:.22})}
    if(dust)n=Math.min(4,Math.ceil(n/2));else return;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=Math.random()*spd;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:.8,r:size*(1.4+Math.random()*1.4),n:'dust',grow:true,c:'rgba(240,226,196,.8)',rot:(Math.random()-.5),d:.035+Math.random()*.02})}}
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
  const footing=new Map();   /* a puppet's group -> the last step it touched something */
  function noteRoll(ev){for(const pr of ev.pairs){const a=pr.bodyA.parent,b=pr.bodyB.parent,n=pr.collision.normal;
    const ga=wbOf(a).group,gb=wbOf(b).group;if(ga)footing.set(ga,frame);if(gb)footing.set(gb,frame);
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
      for(const w of [wa,wb]){if(w.face&&sp>10)w.ouch=40;if(sp>3.2&&w.kind&&w.kind!=='bound'&&w.kind!=='ink'&&w.kind!=='base'&&w.kind!=='fan'){w.sq=Math.min(.34,sp/38*(w.squish||1));w.sqa=Math.atan2(n.y,n.x)}}
      if(wa.kind==='jelly'&&wb.kind==='jelly'&&!ex)mergeJelly(a,b);
      if(wa.kind==='crate'&&(wb.toolk==='hammer'&&sp>5||wb.kind==='brick'&&sp>17))crack(a);if(wb.kind==='crate'&&(wa.toolk==='hammer'&&sp>5||wa.kind==='brick'&&sp>17))crack(b);
      if(wa.kind==='egg'&&sp>8.5)hatch(a);if(wb.kind==='egg'&&sp>8.5)hatch(b);
      if(wa.kind==='balloon'&&sp>14)popBalloon(a);if(wb.kind==='balloon'&&sp>14)popBalloon(b);
      if(sndBudget>0){sndBudget--;const v=Math.min(1,sp/18);const s=wa.mat==='tramp'||wb.mat==='tramp'?'tramp':(MAT[wa.mat]||{}).snd||(MAT[wb.mat]||{}).snd||'ink';(SND[s]||SND.ink)(v)}
    }});
  /* 🥚 → 🐣: the shell breaks into bits and a chick with a face pops out */
  function hatch(b){const w=b.plugin.wb;if(!w||w.hatched)return;w.hatched=true;const p={...b.position},v={...b.velocity};
    for(const s of[-1,1])parts.push({x:p.x+s*8,y:p.y,vx:s*4,vy:-6,l:1,r:u*.45,n:'shell1',d:.014,rot:s*.6,vr:s*.12,g:.35});puff(p.x,p.y,8,'#FFD84D',3,5);tone(1500,.05,'square',.05);[0,1].forEach(i=>tone(1700+i*300,.07,'sine',.14,.12+i*.12));
    g.later(()=>{removeBody(b);if(!g.alive)return;const c=addOne('chick',p.x,p.y);Body.setVelocity(c,{x:v.x*.3,y:-6});wbOf(c).happy=90;
      say('Peep peep! A chick hatched!');rewards.discover('physics.chick','🐣','Hatched a chick');learn.saw('physics','think.cause','hatch')},0)}
  function popBalloon(b){if(!b||b.plugin.wb.popped)return;b.plugin.wb.popped=true;const p=b.position;parts.push({x:p.x,y:p.y,vx:0,vy:0,l:1,r:u*.9,n:'burst',flash:true,d:.1,rot:Math.random()*6});puff(p.x,p.y,24,b.plugin.wb.color,7,7);noise(.15,2500,.6,.35,0,600);tone(1400,.06,'square',.06);
    g.later(()=>removeBody(b),0)}
  function boom(x,y,power=1){learn.played('physics','think.cause');if(chal&&chalTower)chal.hit('towerboom');
    const R=u*5.5*power;shake=Math.max(shake,14*power);if(room.cat){room.cat.to=0;room.cat.nap=90;room.lampS.kick(1);for(const f of room.flags)f.s.kick((Math.random()-.5)*2);for(const t of room.tools)t.s.kick((Math.random()-.5)*.4)};
    for(const b of Composite.allBodies(world)){if(b.isStatic)continue;const d=Vector.sub(b.position,{x,y}),l=Vector.magnitude(d);if(l>R)continue;wake(b);
      const f=(1-l/R)*.05*power,dir=l>1?Vector.div(d,l):{x:0,y:-1};Body.applyForce(b,b.position,{x:dir.x*f*b.mass,y:(dir.y-.35)*f*b.mass});Body.setAngularVelocity(b,b.angularVelocity+(Math.random()-.5)*.4*(1-l/R));
      const w=wbOf(b);if(w.kind==='balloon')popBalloon(b);if(w.kind==='crate'&&l<R*.55&&l>1)crack(b);if(w.face)w.ouch=60;if(w.kind==='bomb'&&!w.lit&&l>2){w.fuse=Math.min(w.fuse,8)}}
    for(let i=0;i<30;i++){const a=Math.random()*6.28,v=3+Math.random()*11*power;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,l:1,r:u*(.12+Math.random()*.2),n:pick(['scrap1','scrap2','scrap3','scrap4','scrap1']),c:'#e3c190',d:.012+Math.random()*.01,rot:a,vr:(Math.random()-.5)*.5,g:.24})}
    for(let i=0;i<9;i++){const a=i/9*6.28,v=2+Math.random()*3;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:1,r:u*(.5+Math.random()*.4),n:'dust',grow:true,c:'rgba(240,226,196,.7)',d:.022,rot:Math.random()-.5})}
    parts.push({x,y,vx:0,vy:0,l:1,r:Math.min(R*.42,u*2.4),n:'burst',c:'rgba(255,240,180,.4)',d:.05,flash:true,rot:Math.random()*.6});
    noise(.9,1400,.4,.6,0,80,'lowpass');tone(70,.6,'sine',.5,0,35);
  }

  /* ---------- input ---------- */
  const toWorld=(x,y)=>({x,y});
  const fmap=fingers(cv,{/* the tool stays with the finger that started the stroke (two children, one screen) */
    keep:{get:()=>[tool,item],set:v=>{[tool,item]=v}},
    down(f){const p=toWorld(f.x,f.y);f.data.t0=performance.now();eyeAt.x=p.x;eyeAt.y=p.y;eyeAt.t=frame;
      if(puzzle&&tool!=='ramp'&&tool!=='erase'){tool='ramp';syncTools()}
      if(tool==='grab'||tool==='add'){
        const hit=bodiesAt(p).filter(b=>!b.isStatic);
        if(hit.length){grabBody(f,hit[hit.length-1],p);return}
        /* a second finger on empty space while something is held = twist handle */
        if(grabs.size&&tool==='grab'){const gb=[...grabs.values()][0].bodyB;f.data.twist={b:gb,a:Math.atan2(p.y-gb.position.y,p.x-gb.position.x)};return}
        if(tool==='add'){const b=spawn(item,p.x,p.y);pop(.8);if(b&&!b.isStatic){grabBody(f,b,b.position);f.data.spawned=true}return}
        if(pokeRoom(f,p))return;
        puff(p.x,p.y,8,'',2.5,5);tone(300,.06,'sine',.08);return}
      if(tool==='ramp'||tool==='shape'){f.data.pts=[p];f.data.col=tool==='shape'?pick(COLORS):'#FFC83D';return}
      if(tool==='pin'){const near=pins.findIndex(c=>Math.hypot(c.pointA.x-p.x,c.pointA.y-p.y)<u*.5);
        if(near>=0){Composite.remove(world,pins[near]);pins.splice(near,1);wakeAll();tone(500,.1,'triangle');return}
        const hit=bodiesAt(p).filter(b=>!b.isStatic);if(hit.length){addPin(hit[hit.length-1],p);say('Pinned!')}else hint('Tap on a thing to pin it in place. It will spin around the pin!');return}
      if(tool==='boom'){boom(p.x,p.y,1);return}
      if(tool==='erase'){eraseAt(p)}
    },
    move(f){const p=toWorld(f.x,f.y);eyeAt.x=p.x;eyeAt.y=p.y;eyeAt.t=frame;const gr=grabs.get(f.id);if(gr){gr.pointA.x=p.x;gr.pointA.y=p.y;return}
      if(f.data.twist){const t=f.data.twist,b=t.b;if(!Composite.allBodies(world).includes(b)){f.data.twist=null;return}const a=Math.atan2(p.y-b.position.y,p.x-b.position.x);let d=a-t.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;t.a=a;spin(b,d);return}
      if(f.data.pts){const l=f.data.pts[f.data.pts.length-1];if(Math.hypot(p.x-l.x,p.y-l.y)>6){f.data.pts.push(p);if(frame%3===0)tone(220+Math.random()*80,.03,'triangle',.04)}}
      if(tool==='erase')eraseAt(p)},
    wheel(w){const hit=bodiesAt(toWorld(w.x,w.y)).filter(b=>!b.isStatic);const b=hit[hit.length-1]||(grabs.size?[...grabs.values()][0].bodyB:null);if(b){spin(b,w.dy*.12);focus=b}},
    up(f){const gr=grabs.get(f.id);const tapped=performance.now()-f.data.t0<280&&Math.hypot(f.x-f.sx,f.y-f.sy)<10;
      /* the tap that adds a thing is not also a tap on it (it used to pop a new balloon, set off a new bomb and flip a new car) */
      if(gr){Composite.remove(world,gr);grabs.delete(f.id);wbOf(gr.bodyB).held=false;if(tapped&&!f.data.spawned)tapAction(gr.bodyB);else if(!tapped)dropped(gr.bodyB)}
      if(f.data.pts){const pts=f.data.pts;if(pts.length>1||tool==='ramp'){makeInk(pts,tool==='shape',f.data.col);if(mkLog)mkLog.push(['i',pts.map(p=>[+(p.x/W).toFixed(4),+(p.y/H).toFixed(4)]),tool==='shape',f.data.col]);tone(500,.1,'triangle');tone(750,.12,'triangle',.15,.06)}}
    }});
  /* turn a body (and keep it turning a little after you let go) */
  function spin(b,d){if(b.isStatic)return;wake(b);d=clamp(d,-.5,.5);Body.setAngle(b,b.angle+d);Body.setAngularVelocity(b,d*.6);if(Math.abs(d)>.02&&frame%4===0)tone(500+d*400,.03,'sine',.04)}
  function grabBody(f,b,p){
    const root=b;
    const c=CC({pointA:{x:p.x,y:p.y},bodyB:root,pointB:{x:p.x-root.position.x,y:p.y-root.position.y},stiffness:.22,damping:.12,length:0,plugin:{wb:{kind:'grab'}}});
    wake(root);Composite.add(world,c);grabs.set(f.id,c);focus=root;const w=wbOf(root);w.held=true;if(w.face)w.happy=40;tone(440,.06,'triangle',.1);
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
    if(['crate','brick','ice','poly','tool','plank','block','domino'].includes(w.kind)){Body.setVelocity(b,{x:b.velocity.x+(Math.random()-.5)*2,y:b.velocity.y-4});Body.setAngularVelocity(b,(Math.random()-.5)*.12);w.happy=50;w.face=w.face||!!FACEAT[w.kind]&&w.pic!=='crate1'&&w.pic!=='crate5';SND[(MAT[w.mat]||{}).snd]?.(.5)}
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
      if(!first){chime(Math.min(9,Math.round(top*3)));const r=cv.getBoundingClientRect();floaty(stage,r.left+tx,r.top+H-10-top*PXM,`Taller! ${top.toFixed(1)} m`);
        if(top>=2)rewards.discover('physics.tower','🏁','Built a tower 2 metres tall');learn.tried('physics','math.measure')}}}
  function drawTower(){if(puzzle||ex||tall.best<.35||engine.gravity.y<=0)return;const y=H-10-tall.best*PXM;if(y<10)return;
    ctx.save();ctx.strokeStyle='rgba(247,230,192,.85)';ctx.lineWidth=2.5;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(30,y);ctx.lineTo(W,y);ctx.stroke();ctx.setLineDash([]);
    D('flag',62,y-22,46);ctx.fillStyle='#fff6df';ctx.strokeStyle='#2a3f4a';ctx.lineWidth=4;ctx.lineJoin='round';ctx.font=`bold 20px ${FONT}`;ctx.textAlign='left';ctx.textBaseline='bottom';const t=`${tall.best.toFixed(1)} m`;ctx.strokeText(t,88,y-5);ctx.fillText(t,88,y-5);ctx.restore()}
  function startPuzzle(i){
    u=clamp(Math.min(W,H)/12,26,58);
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
    u=clamp(Math.min(W,H)/12,26,58)*(k==='play'||k==='empty'?1.3:1);   /* free play has bigger toys */
    tall.best=0;tall.quiet=frame+150;
    clearWorld();tool='grab';mkLog=[['c',k]];if(EXPS&&EXPS[k]){buildExp(k);syncTools();return}
    if(k==='play'){makeInk([{x:0,y:H*.55},{x:W*.18,y:H*.62},{x:W*.34,y:H*.8}],false,'#FFC83D');seesaw(W*.66,H*.5);
      for(let i=0;i<3;i++)addOne('crate',W*.1+i*u*1.4,H*.3);buddy(W*.86,H*.4);addOne('ball',W*.22,H*.2);addOne('balloon',W*.45,H*.5);
      const more=['egg','jelly','tri','ice','brick','ball','jelly','egg'].sort(()=>Math.random()-.5);addOne(more[0],W*.56,H*.3);if(W>700){addOne(more[1],W*.76,H*.3);if(Math.random()<.5)car(W*.2,H*.88);else addOne('rocket',W*.24,H*.86).plugin.wb.thrust=0}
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
    const it=ITEMS.find(t=>t[0]===item),ab=stage.querySelector('.tool[data-t="add"] .ti');if(ab&&it)ab.innerHTML=tool==='add'?ic(it[1],52):ic('i-add',52)}
  function itemMenu(btn){popMenu(btn,`<div class="popgrid${LITTLE?' phx-toys':''}">${ITEMS.filter(t=>!LITTLE||LITTLE_ITEMS.includes(t[0])).map(t=>`<button class="popitem ${t[0]===item?'on':''}" data-item="${t[0]}"><span class="pe">${ic(t[1],LITTLE?78:62)}</span>${t[2]}</button>`).join('')}</div>`,b=>{
    item=b.dataset.item;tool='add';syncTools();const it=ITEMS.find(t=>t[0]===item);hint('Tap the lab to add a '+it[2].toLowerCase()+'.',2600,true)})}
  function sceneMenu(btn){popMenu(btn,`<div class="popgrid">${SCENES.map(t=>`<button class="popitem" data-s="${t[0]}"><span class="pe">${ic(t[1],62)}</span>${t[2]}</button>`).join('')}</div>`,b=>{scene(b.dataset.s);tone(440,.1,'triangle');tone(660,.14,'triangle',.18,.08)})}
  stage.querySelector('#tools').addEventListener('click',e=>{const b=e.target.closest('.tool');if(!b)return;
    if(b.id==='scenes'){sceneMenu(b);return}
    if(b.id==='see'){see=!see;b.classList.toggle('on',see);say(see?'Now you can see the forces. Red pulls down, blue shows where it is going.':'Forces hidden.');tone(see?700:400,.12,'triangle');return}
    if(b.id==='again'){scene(mkLog&&mkLog[0]&&mkLog[0][1]||'play');tone(500,.1,'triangle');return}
    if(b.id==='grav'){wakeAll();gi=(gi+1)%GRAV.length;const G=GRAV[gi];b.innerHTML=`<span class="ti">${ic(G[1],46)}</span>${G[2]}`;say(G[4]);hint(G[4]);tone(330+gi*110,.2,'triangle');
      if(G[0]==='space')for(const o of Composite.allBodies(world))if(!o.isStatic)Body.setVelocity(o,{x:o.velocity.x+(Math.random()-.5)*2,y:o.velocity.y-Math.random()*2});return}
    if(b.id==='slow'){slow=!slow;b.classList.toggle('on',slow);say(slow?'Slow motion!':'Normal speed!');tone(slow?300:600,.25,'sine',.15,0,slow?150:900);return}
    if(b.id==='pause'){paused=!paused;b.classList.toggle('on',paused);b.innerHTML=`<span class="ti">${ic(paused?'i-play':'i-pause',46)}</span>${paused?'Play':'Freeze'}`;say(paused?'Frozen!':'Go!');return}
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
      if(w.tied&&air){const t=w.tied;if(!Composite.allBodies(world).includes(t))w.tied=null;else{const lift=.0043*u*u*GS*(G===0?0:Math.sign(G)*Math.max(Math.abs(G),.5));Body.applyForce(t,t.position,{x:0,y:-lift});if(frame%20===0)wake(t)}}
      /* Bloop stands up like a puppet on a string: the head is held just high enough for the legs to hang straight */
      if(w.buddy&&G>0&&!w.held&&!(w.ouch>0)&&frame-(footing.get(w.group)||-99)<20){const M=w.mates,low=Math.max(...M.map(m=>m.position.y)),h=low-b.position.y,k=clamp((u*1.86-h)/(u*.5),0,1);let mass=0;for(const m of M)mass+=m.mass;if(k>.25&&frame%30===0)M.forEach(wake);
        Body.applyForce(b,b.position,{x:-b.velocity.x*mass*.00006,y:-mass*GS*G*k*1.7-b.velocity.y*mass*.00012});const t=M[4];Body.setAngularVelocity(t,t.angularVelocity*.86-Math.sin(t.angle)*.05);Body.setAngularVelocity(b,b.angularVelocity*.86-Math.sin(b.angle)*.05);for(const i of[2,3])Body.setAngularVelocity(M[i],M[i].angularVelocity*.9-Math.sin(M[i].angle)*.03)}
      if(w.kind==='car'){for(const wh of w.wheels)Body.setAngularVelocity(wh,lerp(wh.angularVelocity,w.dir*.27,.2))}
      if(w.kind==='rocket'&&w.thrust>0){w.thrust--;const a=b.angle,dir={x:Math.sin(a),y:-Math.cos(a)};Body.applyForce(b,b.position,{x:dir.x*b.mass*GS*2.4,y:dir.y*b.mass*GS*2.4});
        const tail={x:b.position.x-dir.x*u,y:b.position.y-dir.y*u};if(frame%2===0)parts.push({x:tail.x,y:tail.y,vx:-dir.x*4+(Math.random()-.5)*2,vy:-dir.y*4+(Math.random()-.5)*2,l:.9,r:8+Math.random()*8,n:'dust',grow:true,c:'rgba(255,240,200,.8)',rot:Math.random()*6,d:.04});
        if(frame%6===0)noise(.12,500+Math.random()*300,.7,.12)}
      if(w.kind==='bomb'){if(--w.fuse<=0){removeBody(b);boom(b.position.x,b.position.y,1.15)}else if(w.fuse%(w.fuse<60?10:30)===0)tone(w.fuse<60?1200:900,.04,'square',.05)}
      if(w.kind==='fan'&&air){for(const o of Composite.allBodies(world)){if(o.isStatic)continue;const dx=(o.position.x-b.position.x)*w.dir,dy=o.position.y-b.position.y;
        if(dx>0&&dx<u*10&&Math.abs(dy)<u*1.6+dx*.18){wake(o);const f=(1-dx/(u*10))*.0006*(wbOf(o).kind==='balloon'?2.5:1);Body.applyForce(o,o.position,{x:w.dir*f*o.mass,y:0})}}
        if(frame%4===0)parts.push({x:b.position.x+w.dir*u*.8,y:b.position.y+(Math.random()-.5)*u*1.4,vx:w.dir*(7+Math.random()*3),vy:0,l:1,r:2,c:'rgba(255,255,255,.55)',d:.03,streak:true})}
      // forget far-away things
      if(b.position.y>H+u*8||b.position.y<-H*1.4||b.position.x<-u*8||b.position.x>W+u*8){removeBody(b);if(w.kind==='balloon'){say('Bye bye balloon!')}}
    }
  }

  /* ---------- drawing: the cardboard workshop ----------
     Every picture comes from art-src/physics (make.py). Toys are drawn 150 px per unit u with the body's centre in the
     middle, so T(name,x,y) needs no size. The wall is one picture shared with the page (physics.css) and lines up with it. */
  /* ---------- speed ---------- a picture drawn upright at a size that holds still is scaled once and then copied dot for dot on
     whole screen dots (many times cheaper than scaling the big atlas every frame). Turning or quickly growing pictures are drawn
     the usual way. Q.draw = art.draw, Q.img = drawImage of a whole canvas; both read the canvas's own position. */
  const Q=(()=>{const M=new Map();let px=0,ids=0;
    function blit(c,id,paint,x,y,w,h,flip,alpha){const m=c.getTransform&&c.getTransform();if(!m)return false;const a=m.a,d=m.d;if(!(d>0)||!a||Math.abs(m.b)+Math.abs(m.c)>d*.006)return false;
      const pw=Math.round(Math.abs(w*a)),ph=Math.round(h*d);if(!(pw*ph>1200)||pw*ph>2e6)return false;const fl=(a<0)!==!!flip,k=id+(fl?'-':'+')+pw+'x'+ph,now=frame;let e=M.get(k);if(!e)M.set(k,e={n:0,c:null,t:now});
      if(!e.c){if(now-e.t>2)e.n=0;e.t=now;if(++e.n<3)return false;const s=e.c=document.createElement('canvas');s.width=pw;s.height=ph;const q=s.getContext('2d');if(fl){q.translate(pw,0);q.scale(-1,1)}paint(q,pw,ph);px+=pw*ph;
        if(px>6e6||M.size>300)for(const[i,o]of[...M].sort((p,q)=>p[1].t-q[1].t)){if(o===e||px<=4e6&&M.size<=200)break;if(o.c){px-=o.c.width*o.c.height;o.c.width=o.c.height=0}M.delete(i)}}
      e.t=now;const X=x+w/2,Y=y+h/2,ga=c.globalAlpha;if(alpha!=null)c.globalAlpha=ga*Math.max(0,Math.min(1,alpha));c.setTransform(1,0,0,1,0,0);c.drawImage(e.c,Math.round(m.a*X+m.c*Y+m.e-pw/2),Math.round(m.b*X+m.d*Y+m.f-ph/2));c.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);if(alpha!=null)c.globalAlpha=ga;return true}
    return{clear(){M.clear();px=0},
      img(c,im,x,y,w,h){if(!blit(c,im._q||(im._q='#'+ ++ids),(q,pw,ph)=>q.drawImage(im,0,0,pw,ph),x,y,w,h))c.drawImage(im,x,y,w,h)},
      draw(c,n,x,y,w,o){o=o||{};const r=o.rot||0,sx=o.sx==null?1:o.sx,sy=o.sy==null?1:o.sy,s=art.size('physics',n);if(o.alpha!=null&&o.alpha<=.003)return true;
        if(r<.005&&r>-.005&&sx>0&&sy>0&&s[0]>1){const W=w*sx,H=(o.h||w*s[1]/s[0])*sy,ax=o.ax==null?.5:o.ax,ay=o.ay==null?.5:o.ay;if(blit(c,n,(q,pw,ph)=>art.draw(q,'physics',n,pw/2,ph/2,pw,{h:ph}),x-W*(o.flip?1-ax:ax),y-H*ay,W,H,o.flip,o.alpha))return true}
        return art.draw(c,'physics',n,x,y,w,o)}}})();
  const calm=calmMotion(),AS=.74,T=(n,x,y,o)=>Q.draw(ctx,n,x,y,art.size('physics',n)[0]/(150*AS)*u*(o&&o.k||1),o);
  const D=(n,x,y,w,o)=>Q.draw(ctx,n,x,y,w,o);
  const BG={};for(const n of ['wall','peg','bench']){const im=new Image();im.addEventListener('load',()=>{BG[n]=im;if(g.alive)drawBg()});im.src=`games/physics/art/bg-${n}.webp`}
  const INK='#2a2320',KRAFT='#cda06a',FONT="'CabinSketch','Baloo 2',system-ui,sans-serif";
  const bgc=document.createElement('canvas');let BH=44;
  /* still scenery, drawn once: wall, pegboard, a card ruler (a tick every 10 cm) and the bench top */
  function drawBg(){bgc.width=cv.width;bgc.height=cv.height;const b=bgc.getContext('2d');b.setTransform(dims.d,0,0,dims.d,0,0);BH=clamp(H*.11,34,70);
    b.fillStyle='#4a7a8e';b.fillRect(0,0,W,H);
    if(BG.wall){const gr=(stage.closest('#game')||stage).getBoundingClientRect(),r=cv.getBoundingClientRect(),i=BG.wall,k=Math.max(gr.width/i.naturalWidth,gr.height/i.naturalHeight)||1;
      b.drawImage(i,(gr.width-i.naturalWidth*k)/2-(r.left-gr.left),-(r.top-gr.top),i.naturalWidth*k,i.naturalHeight*k)}
    layRoom();const p=room.peg;
    b.fillStyle='rgba(18,38,50,.28)';b.fillRect(p.x-p.w/2+8,p.y-p.h/2+12,p.w-6,p.h-8);
    if(BG.peg)b.drawImage(BG.peg,p.x-p.w/2,p.y-p.h/2,p.w,p.h);
    if(BG.bench)b.drawImage(BG.bench,0,H-BH,Math.max(W,BH*12),BH);else{b.fillStyle='#c99a62';b.fillRect(0,H-BH,W,BH)}
    b.fillStyle='rgba(40,20,5,.22)';b.fillRect(0,H-BH-5,W,5);
    b.fillStyle='rgba(20,30,40,.3)';b.fillRect(4,0,26,H);b.fillStyle='#f0bd45';b.fillRect(0,0,26,H);b.fillStyle='rgba(255,255,255,.35)';b.fillRect(2,0,3,H);b.fillStyle='#8b5e34';b.fillRect(25,0,3,H);
    b.fillStyle=INK;b.font=`bold 15px ${FONT}`;b.textAlign='left';
    for(let k=1;H-k*PXM/10>0;k++){const y=H-k*PXM/10,big=k%5===0;b.fillRect(26-(big?15:8),Math.round(y),big?15:8,big?2.5:1.5);if(k%10===0){b.save();b.translate(14,y-4);b.rotate(-Math.PI/2);b.fillText(`${k/10} m`,2,0);b.restore()}}}

  /* ---------- the room: things on the wall and the back of the bench. Every one does something when poked ---------- */
  const sp=(k=.12,d=.86)=>art.spring(k,d);
  var room={peg:{x:0,y:0,w:10,h:5},view:pick(['v-day','v-day','v-rain','v-snow','v-night']),vf:0,lamp:false,warm:null,idle:0,tape:[],planes:[],
    win:{s:sp()},clock:{s:sp(),out:0,spin:0},cat:{up:.6,to:.6,s:sp(),pose:0,bat:null,cool:200,nap:0},snail:{x:.3,dir:1,hide:0,s:sp()},mouse:{x:-.2,run:0,dir:1,s:sp()},
    sun:{s:sp(.1,.9),r:0,vr:.004},lampS:sp(),jar:{s:sp()},glue:{s:sp()},flags:[],tools:[]};
  const TOOLK=['hammer','saw','spanner','scis','brush','roll'];
  room.flags=Array.from({length:22},(_,i)=>({n:'bunt'+(1+(i*3+(i/5|0))%5),s:sp(.09,.92)}));
  room.tools=TOOLK.slice().sort(()=>Math.random()-.5).slice(0,5).map(t=>({k:t,s:sp(.05,.95),body:null}));
  room.planes=[1,2,3].sort(()=>Math.random()-.5).map((n,i)=>({n:'plane'+n,s:sp(.02,.985),fly:0,i}));
  /* where everything goes: wide screens spread the wall out, upright ones stack it */
  function layRoom(){const R=room,wide=W>H*1.25,b=H-BH;
    if(wide){const m=Math.min(W,H*2.1);R.peg={x:W*.53,y:H*.27,w:m*.38,h:m*.38*.46};Object.assign(R.win,{x:W*.17,y:H*.25,w:Math.min(m*.2,H*.42)});Object.assign(R.clock,{x:W*.79,y:H*.27,w:m*.105});
      Object.assign(R.sun,{x:W*.66,y:H*.62,w:m*.1});R.pl=[[.885,.2],[.95,.4],[.89,.55]];R.plw=m*.09;R.lp={x:W*.945,y:b+BH*.35,w:m*.15};Object.assign(R.jar,{x:W*.075,w:m*.062});Object.assign(R.glue,{x:W*.14,w:m*.05});R.catx=W*.435;R.catw=m*.18}
    else{R.peg={x:W*.52,y:H*.15,w:W*.84,h:W*.84*.46};Object.assign(R.win,{x:W*.26,y:H*.4,w:W*.32});Object.assign(R.clock,{x:W*.82,y:H*.38,w:W*.2});Object.assign(R.sun,{x:W*.56,y:H*.42,w:W*.17});
      R.pl=[[.72,.55],[.5,.6],[.9,.62]];R.plw=W*.14;R.lp={x:W*.9,y:b+BH*.35,w:W*.26};Object.assign(R.jar,{x:W*.13,w:W*.105});Object.assign(R.glue,{x:W*.25,w:W*.08});R.catx=W*.55;R.catw=W*.36}
    const n=R.tools.length,cut=W<560?4:n;R.tools.forEach((t,i)=>{t.on=i<cut;t.x=R.peg.x+R.peg.w*(-.42+.84*(i+.5)/cut);t.y=R.peg.y-R.peg.h*.34})}
  /* where the eyes look: the nearest busy finger, else a slow wander */
  const eyeAt={x:0,y:0,t:0};
  function lookFrom(x,y){const d=Math.hypot(eyeAt.x-x,eyeAt.y-y)||1;if(frame-eyeAt.t<150)return[(eyeAt.x-x)/d,(eyeAt.y-y)/d];return[Math.sin(frame*.013+x)*.7,Math.cos(frame*.009+y)*.4]}
  function eyes(x,y,gap,r,mode,l){l=l||lookFrom(x,y);for(const s of[-1,1]){if(mode){D(mode,x+s*gap,y,r*2.3);continue}D('eye',x+s*gap,y,r*2.3);D('pupil',x+s*gap+l[0]*r*.38,y+l[1]*r*.42,r*1.2)}}
  const blinkNow=n=>(frame+n*61)%230<7;
  const scenic=()=>!puzzle&&!ex;   /* puzzles and experiments keep the room still and pale */
  function toolName(k){return't-'+k}
  function drawRoom(){const R=room,q=!scenic();ctx.save();if(q)ctx.globalAlpha=.55;
    /* window */
    {const w=R.win,k=1+w.s.step()*.05,vw=w.w*.76*k;D(R.view,w.x,w.y,vw);if(R.old&&R.vf>0){R.vf-=.05;ctx.save();ctx.globalAlpha*=clamp(R.vf,0,1);D(R.old,w.x,w.y,vw);ctx.restore()}
      if((R.view==='v-rain'||R.view==='v-snow')&&!q){const hw=vw/2-4,hh=vw*.43-4;for(let i=0;i<14;i++){const t=((frame*(R.view==='v-rain'?.03:.006)+i*.37)%1),x=w.x-hw+((i*.618)%1)*hw*2,y=w.y-hh+t*hh*2;ctx.fillStyle='rgba(255,255,255,.85)';if(R.view==='v-rain')ctx.fillRect(x,y,2.4,9);else{ctx.beginPath();ctx.arc(x+Math.sin(frame*.03+i)*4,y,2.6,0,7);ctx.fill()}}}
      D('win',w.x,w.y,w.w*k)}
    /* sun doodle */
    {const s=R.sun;s.r+=s.vr;s.vr+=(.004-s.vr)*.02;const k=1+s.s.step()*.12;D('sun',s.x,s.y,s.w*k,{rot:calm?0:s.r});const f=Math.abs(s.vr)>.05;eyes(s.x,s.y-s.w*.05,s.w*.1,s.w*.062,f?'eyex':blinkNow(3)?'eyec':'');D(f?'m-o':'m-smile',s.x,s.y+s.w*.09,s.w*(f?.12:.22))}
    /* cuckoo clock */
    {const c=R.clock,w=c.w,k=w/260,sw=Math.sin(frame*.055)*.22;c.out=Math.max(0,c.out-1);const o=clamp(Math.min(c.out,110-c.out)/9,0,1),d=new Date();
      for(const s of[-1,1]){const a=s*sw;ctx.strokeStyle='#5b3a1e';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(c.x+s*w*.12,c.y+100*k);ctx.lineTo(c.x+s*w*.12+Math.sin(a)*w*.4,c.y+100*k+w*.42);ctx.stroke();D('weight',c.x+s*w*.12+Math.sin(a)*w*.45,c.y+100*k+w*.5,w*.2,{rot:-a})}
      D('clock',c.x,c.y,w*(1+c.s.step()*.06));c.spin*=.95;const mm=(d.getMinutes()+c.spin)/60*6.283,hh=(d.getHours()%12+d.getMinutes()/60+c.spin/12)/12*6.283;
      D('hand',c.x,c.y+26*k,w*.075,{rot:hh,sy:.72,ay:.52});D('hand',c.x,c.y+26*k,w*.06,{rot:mm,ay:.52});D('brad',c.x,c.y+26*k,w*.08);
      if(o>0){D('bird',c.x+w*.02,c.y-82*k+(1-o)*4+Math.sin(frame*.5)*2*o,w*(.2+.42*o),{flip:R.clock.f});if(o>.6)D('eye',c.x+(R.clock.f?-1:1)*w*.1,c.y-104*k,w*.1),D('pupil',c.x+(R.clock.f?-1:1)*w*.11,c.y-104*k,w*.055)}
      else D('doors',c.x,c.y-82*k,w*.31)}
    /* bunting on a string along the top */
    {const n=Math.min(R.flags.length,Math.max(6,Math.round(W/86))),dx=W/n,yy=x=>6+Math.sin(x/W*Math.PI*3)**2*16;ctx.strokeStyle='#efe0bd';ctx.lineWidth=2.5;ctx.beginPath();for(let x=0;x<=W;x+=24)ctx.lineTo(x,yy(x));ctx.stroke();
      for(let i=0;i<n;i++){const f=R.flags[i],x=dx*(i+.5);f.x=x;f.y=yy(x);D(f.n,x,yy(x)-3,Math.min(46,dx*.62),{rot:f.s.step()*.5+(calm?0:Math.sin(frame*.03+i*.9)*.07),ay:.06})}}
    /* tools on their pegs */
    for(const t of R.tools){if(!t.on)continue;const s=u/(150*AS)*(R.peg.h/(u*3.1));if(t.body&&!Composite.allBodies(world).includes(t.body))t.body=null;
      D('peg',t.x,t.y,R.peg.w*.045);if(!t.body){const sz=art.size('physics',toolName(t.k)),vert=t.k!=='saw';t.w=sz[0]*s*.92;t.h=sz[1]*s*.92;D(toolName(t.k),t.x,t.y+4,t.w,{rot:t.s.step()+(vert?0:1.35),ax:vert?.5:.88,ay:t.k==='roll'?.2:vert?.06:.5})}
      else if(frame%60<30&&t.body.position&&Math.hypot(t.body.position.x-t.x,t.body.position.y-t.y)<u*4){ctx.globalAlpha=.25;D(toolName(t.k),t.x,t.y+4,(t.w||30),{rot:t.k==='saw'?1.35:0,ax:t.k==='saw'?.88:.5,ay:t.k==='saw'?.5:.06});ctx.globalAlpha=q?.55:1}}
    /* paper planes */
    for(const p of R.planes){const[hx,hy]=R.pl[p.i],x0=W*hx,y0=H*hy,a=p.s.step()*.6+(calm?0:Math.sin(frame*.021+p.i*2)*.09);p.hx=x0+Math.sin(a)*y0*.6;p.hy=y0;if(p.fly)continue;
      ctx.strokeStyle='rgba(245,232,203,.75)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(p.hx,p.hy);ctx.stroke();D(p.n,p.hx,p.hy,R.plw,{rot:a*1.4,flip:p.i%2===1});p.x=p.hx;p.y=p.hy}
    /* back of the bench: glue, marker jar, cat box, snail, mouse, lamp */
    const b=H-BH*.55;
    {const s=R.glue.s.step();T0('glue',R.glue.x,b,R.glue.w,s*.35);const j=R.jar.s.step();T0('jar',R.jar.x,b+2,R.jar.w,j*.25,j*.12)}
    drawCat(b);
    {const L=R.lp,k=L.w/300,s=R.lampS.step();D('lamp',L.x,L.y-L.w*.52,L.w,{flip:true});const hx=L.x-L.w*.05,hy=L.y-L.w*.76;L.hx=hx-L.w*.06;L.hy=hy+L.w*.2;D('shade',hx,hy,L.w*.6,{rot:.35+s*.25,ay:.1});const f=[L.hx-L.w*.015,hy+L.w*.2];if(!R.lamp)eyes(f[0],f[1],L.w*.07,L.w*.05,'eyec');else eyes(f[0],f[1],L.w*.08,L.w*.06,blinkNow(9)?'eyec':'')}
    {const s=R.snail,w=R.catw*.62,x=s.x*W;if(s.hide>0)s.hide--;else if(!q&&!paused){s.x+=s.dir*.00022;if(s.x>.72)s.dir=-1;if(s.x<.2)s.dir=1;if(frame%40===0)R.tape.push({x:x-s.dir*w*.4,t:0})}
      for(const t of R.tape){t.t++;D('tapeb',t.x,b+5,w*.2,{alpha:(1-t.t/900)*.8,sy:.45})}R.tape=R.tape.filter(t=>t.t<900);
      const k=s.s.step();D(s.hide?'snailhide':'snail',x,b+6,w,{ax:.49,ay:.79,flip:s.dir<0,sx:1+k*.2+(calm||s.hide?0:Math.sin(frame*.09)*.02),sy:1-k*.3});if(!s.hide){const l=lookFrom(x,b-w*.5);for(const e of[[112,-72],[152,-66]])D('eye',x+s.dir*e[0]/360*w,b+6+(e[1]-92)/360*w,w*.13),D('pupil',x+s.dir*e[0]/360*w+l[0]*w*.018,b+6+(e[1]-92)/360*w+l[1]*w*.018,w*.07)}}
    {const m=R.mouse;if(m.run>0){m.run--;if(!paused)m.x+=m.dir*.0062;const x=m.x*W,w=R.catw*.36,y=b+10-Math.abs(Math.sin(frame*.5))*3;m.px=x;m.py=y-w*.25;D('mouse',x,y,w,{ay:.92,flip:m.dir<0,rot:Math.sin(frame*.5)*.05});D('eye',x+m.dir*w*.22,y-w*.42,w*.14);D('pupil',x+m.dir*w*.24,y-w*.42,w*.08);if(m.x<-.1||m.x>1.1)m.run=0}else m.px=null}
    ctx.restore()}
  /* a thing standing on the bench: feet at y, squashed by s */
  function T0(n,x,y,w,s,r){D(n,x,y,w,{ay:1,sx:1+(s||0),sy:1-(s||0),rot:r||0})}
  function drawCat(b){const R=room,c=R.cat,w=R.catw,x=R.catx,bw=w,rim=b-w*.5,hw=w*.62,s=c.s.step();c.x=x;c.y=rim;
    c.up+=(c.to-c.up)*.12;const hy=rim-hw*(.42*c.up)+hw*.3*(1-c.up),nap=c.up<.2;D('catboxin',x,rim+w*.02,bw);
    ctx.save();ctx.beginPath();ctx.rect(x-w,0,w*2,rim+w*.1);ctx.clip();
    if(c.bat){const q=c.bat;q.t++;const e=Math.sin(Math.min(1,q.t/22)*Math.PI),dx=q.x-x,dy=Math.min(-w*.12,q.y-rim),a=Math.atan2(dy,dx)-Math.PI/2,L=Math.hypot(dx,dy)*e;D('paw',x+Math.cos(a+Math.PI/2)*L,rim+Math.sin(a+Math.PI/2)*L,w*.24,{rot:a,ay:.96});
      if(q.t===11){for(const o of Composite.allBodies(world)){if(o.isStatic||!wbOf(o).kind||Math.hypot(o.position.x-q.x,o.position.y-q.y)>u*1.5)continue;wake(o);Body.setVelocity(o,{x:o.velocity.x*.3+Math.sign(dx||1)*(6+Math.random()*4),y:-7-Math.random()*4});if(wbOf(o).face)wbOf(o).ouch=30}tone(260,.08,'triangle',.2,0,140);puff(q.x,q.y,3,'',3)}
      if(q.t>22)c.bat=null}
    const tilt=calm?0:Math.sin(frame*.02)*.04+s*.2;D(c.pose>0?'cat2':'cat',x,hy,hw*(1+s*.08),{rot:tilt,sy:1-s*.1+(calm?0:Math.sin(frame*.045)*.012)});
    if(c.pose>0)c.pose--;const l=R.mouse.px!=null?(()=>{const d=Math.hypot(R.mouse.px-x,R.mouse.py-hy)||1;return[(R.mouse.px-x)/d,(R.mouse.py-hy)/d]})():null;
    eyes(x,hy-hw*.05,hw*.17,hw*.085*(c.pose?1.15:1),nap||blinkNow(17)?'eyec':'',l);ctx.restore();
    D('catbox',x,b+w*.02,bw,{ay:1,sx:1+s*.03,sy:1-s*.05});if(nap&&!calm){for(let i=0;i<2;i++){const t=(frame*.006+i*.5)%1;D('zzz',x+hw*.5+t*24,rim-hw*.2-t*50,18+t*14,{alpha:Math.sin(t*3.1)})}}}
  /* things in front of everything: a flying plane, the lamp light, night */
  function drawFront(){const R=room;
    for(const p of R.planes){if(!p.fly)continue;p.fly++;const t=p.fly/260,cx=W*.5,cy=H*.38,a=p.a0+t*6.283*1.25*p.dir,px=p.x,py=p.y,tx=cx+Math.cos(a)*W*.42,ty=cy+Math.sin(a*2+p.i)*H*.26;
      const k=t>.85?1:.07;if(t>.85){p.x+=(p.hx-p.x)*.12;p.y+=(p.hy-p.y)*.12}else{p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k}
      const an=Math.atan2(p.y-py,p.x-px),fl=Math.cos(an)<0;D(p.n,p.x,p.y,R.plw*1.35,{rot:fl?an+Math.PI:an,flip:fl});if(p.fly%5===0)parts.push({x:p.x,y:p.y,vx:0,vy:0,l:1,r:3,c:'rgba(255,250,235,.9)',d:.022});
      for(const b of Composite.allBodies(world)){const w=wbOf(b);if(w.face&&Math.hypot(b.position.x-p.x,b.position.y-p.y)<u*3)w.happy=Math.max(w.happy||0,20);if(w.kind==='balloon'&&!w.tied&&p.fly%9===0&&Math.hypot(b.position.x-p.x,b.position.y-p.y)<u*1.6)Body.setVelocity(b,{x:(p.x-px)*.6,y:b.velocity.y-1})}
      if(p.fly>300)p.fly=0}}
  /* evening and the lamp: laid over the room but behind the toys, so the toys stay bright */
  const bar=stage.closest('#game')?.querySelector('.gbar');g.onEnd(()=>{if(bar)bar.style.backgroundColor=''});
  function drawLight(){const R=room,n=R.view==='v-night'&&scenic()?.34:0;if(bar&&R.barN!==n){R.barN=n;bar.style.backgroundColor=n?'rgba(20,22,66,.34)':''}if(!scenic())return;R.dark=(R.dark||0)+(n-(R.dark||0))*.06;if(R.dark>.01){ctx.fillStyle=`rgba(20,22,66,${(R.dark*(R.lamp?.7:1)).toFixed(3)})`;ctx.fillRect(-20,-20,W+40,H+40);if(R.dark>.2)D('glow',R.win.x,R.win.y,R.win.w*1.7,{alpha:.35})}
    if(R.lamp){const L=R.lp,f=1+(calm?0:Math.sin(frame*.11)*.02);D('glow',L.hx-L.w*.35,L.hy+L.w*.3,L.w*3.2,{alpha:.8*f})}
    if(n&&!calm)for(let i=0;i<7;i++){const x=W*(.1+.12*i)+Math.sin(frame*.013+i*2)*40,y=H*(.35+.07*(i%4))+Math.cos(frame*.017+i)*26;D('glow',x,y,26+8*Math.sin(frame*.07+i*1.7))}}
  /* one step of the room: naps, idle surprises, the lamp hatching eggs, the cat batting at what rolls past */
  function roomStep(){const R=room,c=R.cat;if(!scenic()||paused)return;c.cool--;if(fmap.size){R.idle=0}else R.idle++;
    if(c.nap>0){if(--c.nap===0)c.to=.6}
    if(R.mouse.run&&!c.nap){c.to=1;if(c.cool<0&&R.mouse.px!=null&&Math.abs(R.mouse.px-c.x)<R.catw*.8&&!c.bat){c.bat={t:0,x:R.mouse.px,y:c.y+4};c.cool=140;R.mouse.dir*=-1}}
    else if(!c.nap&&frame%120===0)c.to=pick([.6,.6,.8,1,.1]);
    if(frame%12===0&&c.cool<0&&!c.nap&&!c.bat){let best=null,bd=R.catw*1.15;for(const b of Composite.allBodies(world)){const w=wbOf(b);if(b.isStatic||!['ball','egg','chick','balloon','jelly','head'].includes(w.kind)||b.speed<1.2||w.held)continue;const d=Math.hypot(b.position.x-c.x,b.position.y-c.y);if(d<bd&&b.position.y<c.y+u){bd=d;best=b}}
      if(best&&frame>240){c.bat={t:0,x:best.position.x+best.velocity.x*8,y:best.position.y+best.velocity.y*6};c.to=1;c.pose=50;c.cool=260}}
    if(R.lamp&&frame%10===0){let near=null;for(const b of Composite.allBodies(world))if(wbOf(b).kind==='egg'&&Math.hypot(b.position.x-(R.lp.hx-R.lp.w*.2),b.position.y-(R.lp.hy+R.lp.w*.3))<R.lp.w*1.1)near=b;if(near){const w=wbOf(near);w.warm=(w.warm||0)+1;w.sq=.12;w.sqa=0;w.happy=30;wake(near);if(w.warm===1)tone(600,.2,'sine',.1,0,800);if(w.warm>14)hatch(near)}}
    if(!calm&&R.idle>540){R.idle=240;pick([()=>pokePlane(pick(R.planes)),()=>pokeClock(),runMouse,runMouse,()=>{c.to=1;c.pose=70;c.s.kick(.6)},()=>{for(const b of Composite.allBodies(world))if(wbOf(b).buddy&&b.speed<1){tapAction(b);break}},()=>pokeFlags(0)])()}}
  function runMouse(){const m=room.mouse;if(m.run)return;m.dir=pick([-1,1]);m.x=m.dir>0?-.08:1.08;m.run=400;[0,1,2,3].forEach(i=>tone(1500+i%2*300,.04,'square',.03,i*.09))}
  function pokePlane(p){if(p.fly){p.dir*=-1;p.fly=Math.min(p.fly,120);tone(900,.2,'sine',.08,0,1500);return}p.fly=1;p.dir=pick([-1,1]);p.a0=Math.atan2(p.y-H*.38,p.x-W*.5);noise(.4,900,.8,.12,0,2400);tone(500,.4,'sine',.08,0,1100)}
  function pokeClock(){const c=room.clock;c.out=110;c.spin=60;c.f=Math.random()<.5;c.s.kick(1);[0,1].forEach(i=>{tone(784,.16,'sine',.2,.12+i*.55);tone(622,.24,'sine',.2,.3+i*.55)})}
  function pokeFlags(i){for(let k=0;k<room.flags.length;k++){const f=room.flags[k];g.later(()=>f.s.kick(.55*(k%2?1:-1)),Math.abs(k-i)*45)}const N=[523,587,659,784,880,1047];tone(N[i%6],.25,'triangle',.18);tone(N[(i+2)%6],.25,'triangle',.12,.09)}
  /* a finger on empty space: what in the room is under it? Tools come off the wall into the hand. */
  function pokeRoom(f,p){if(!scenic())return false;const R=room,near=(x,y,r)=>Math.hypot(p.x-x,p.y-y)<r,b=H-BH*.55;
    for(const q of R.planes)if(near(q.x,q.y,R.plw*.6)){pokePlane(q);return true}
    for(const t of R.tools)if(t.on&&!t.body&&t.w&&Math.abs(p.x-t.x)<Math.max(24,(t.k==='saw'?t.h:t.w)*.6)&&p.y>t.y-14&&p.y<t.y+(t.k==='saw'?t.w:t.h)){const o=toolBody(t.k,t.x,t.y+(t.k==='saw'?t.w:t.h)*.5);t.body=o;wbOf(o).home=t;Body.setAngularVelocity(o,(Math.random()-.5)*.1);grabBody(f,o,p);f.data.spawned=true;tone(1200,.06,'square',.05);tone(700,.12,'triangle',.15,.05);return true}
    if(near(R.cat.x,R.cat.y-R.catw*.1,R.catw*.42)||p.y>R.cat.y&&p.y<b&&Math.abs(p.x-R.cat.x)<R.catw*.45){const c=R.cat;c.nap=0;c.to=1;c.pose=80;c.s.kick(1);tone(620,.16,'sawtooth',.06,0,880);tone(880,.28,'sawtooth',.06,.14,520);if(c.cool<200)c.cool=Math.min(c.cool,20);for(let i=0;i<3;i++)parts.push({x:R.cat.x+(i-1)*24,y:R.cat.y-R.catw*.4,vx:(i-1),vy:-3,l:1,r:14,n:'heart',d:.018,rot:0});return true}
    {const s=R.snail,w=R.catw*.62;if(near(s.x*W,b-w*.3,w*.5)){s.hide=s.hide?0:140;s.s.kick(1);tone(420,.12,'sine',.18,0,180);for(let i=0;i<3;i++)parts.push({x:s.x*W,y:b-w*.6,vx:(Math.random()-.5)*7,vy:-5-Math.random()*3,l:1,r:16,n:'tapeb',d:.016,rot:Math.random()*6,vr:.15,g:.25});return true}}
    if(R.mouse.px!=null&&near(R.mouse.px,R.mouse.py,R.catw*.25)){R.mouse.dir*=-1;tone(1800,.08,'square',.05);return true}
    {const L=R.lp;if(near(L.x-L.w*.08,L.y-L.w*.6,L.w*.36)){R.lamp=!R.lamp;R.lampS.kick(1);tone(R.lamp?1500:700,.04,'square',.09);tone(R.lamp?880:330,.2,'sine',.12,.05);return true}}
    if(near(R.jar.x,b-R.jar.w*.7,R.jar.w*.8)){R.jar.s.kick(1);for(let i=0;i<5;i++)parts.push({x:R.jar.x+(i-2)*8,y:b-R.jar.w*1.2,vx:(i-2)*1.6+Math.random()-.5,vy:-8-Math.random()*4,l:1,r:R.jar.w*.3,n:'marker',d:.011,rot:(i-2)*.2,vr:(i-2)*.09,g:.4});[0,1,2,3].forEach(i=>tone(500+i*140,.06,'square',.05,i*.05));return true}
    if(near(R.glue.x,b-R.glue.w*.8,R.glue.w*.9)){R.glue.s.kick(1.2);noise(.25,300,2,.25,0,900);tone(160,.25,'sine',.25,0,320);for(let i=0;i<6;i++)parts.push({x:R.glue.x,y:b-R.glue.w*1.5,vx:(Math.random()-.5)*6,vy:-6-Math.random()*4,l:1,r:12+Math.random()*8,n:'glob',d:.015,rot:0,g:.35});return true}
    if(near(R.win.x,R.win.y,R.win.w*.5)){const V=['v-day','v-rain','v-night','v-snow'];R.old=R.view;R.vf=1;R.view=V[(V.indexOf(R.view)+1)%4];R.win.s.kick(1);if(R.view==='v-rain')noise(.8,3000,.6,.12);[0,1,2].forEach(i=>tone({'v-day':660,'v-rain':392,'v-night':330,'v-snow':988}[R.view]*(1+i*.25),.25,'sine',.12,i*.1));return true}
    if(near(R.clock.x,R.clock.y,R.clock.w*.62)){pokeClock();return true}
    if(near(R.sun.x,R.sun.y,R.sun.w*.55)){R.sun.vr=.3;R.sun.s.kick(1);[0,1,2,3,4].forEach(i=>tone(500+i*90,.06,'triangle',.12,i*.05));return true}
    if(p.y<46){const n=Math.min(R.flags.length,Math.max(6,Math.round(W/86)));pokeFlags(clamp(Math.floor(p.x/W*n),0,n-1));return true}
    return false}
  /* letting go: a tool goes back on its peg, the cat throws back what you give it, a balloon ties on to what is under it */
  function dropped(b){const w=wbOf(b),p=b.position,R=room;if(!scenic())return;
    if(w.kind==='tool'&&w.home&&Math.hypot(p.x-w.home.x,p.y-w.home.y-w.home.h*.4)<R.peg.h*.42){const t=w.home;removeBody(b);t.body=null;t.s.kick(.3);chime(3);puff(t.x,t.y,4,'',2);return}
    if(w.kind==='balloon'&&!w.tied){const hit=bodiesAt({x:p.x,y:p.y+u*1.5}).concat(bodiesAt({x:p.x,y:p.y+u*1.05})).filter(o=>!o.isStatic&&!['balloon','link','bound'].includes(wbOf(o).kind))[0];
      if(hit){const at={x:p.x,y:Math.max(hit.bounds.min.y+u*.15,p.y+u)};w.tied=hit;Composite.add(world,CC({bodyA:b,pointA:{x:0,y:u*.8},bodyB:hit,pointB:{x:clamp(at.x-hit.position.x,-u,u),y:hit.bounds.min.y-hit.position.y+u*.1},length:u*1.1,stiffness:.08,damping:.05,plugin:{wb:{kind:'string'}}}));
        for(const m of wbOf(hit).mates||[hit])wake(m);tone(700,.08,'triangle',.15);tone(1050,.14,'triangle',.15,.08);if(wbOf(hit).face)wbOf(hit).happy=90;learn.saw('physics','think.cause','balloon lift');return}}
    if(['ball','egg','chick','jelly','crate','brick','ice','poly','balloon','head','bomb'].includes(w.kind)&&Math.abs(p.x-R.cat.x)<R.catw*.42&&p.y>R.cat.y-R.catw*.7&&p.y<R.cat.y+R.catw*.3){const c=R.cat;c.to=1;c.pose=90;c.s.kick(1.2);c.cool=200;Body.setVelocity(b,{x:pick([-1,1])*(2+Math.random()*3),y:-16});Body.setAngularVelocity(b,.3);tone(620,.16,'sawtooth',.06,0,900);tone(300,.2,'sine',.2,.05,800);
      for(let i=0;i<4;i++)parts.push({x:c.x+(i-1.5)*20,y:c.y-R.catw*.5,vx:(i-1.5),vy:-3-Math.random()*2,l:1,r:13,n:'heart',d:.018})}}
  function toolBody(k,x,y){const S={hammer:[[0,.19,.2,1.17],[-.03,-.56,.9,.39]],saw:[[-.27,0,1.47,.35],[.69,-.04,.62,.75]],spanner:[[0,0,.4,1.7]],scis:[[0,-.38,.32,.9],[0,.47,1.1,.55]],brush:[[0,0,.4,1.72]],roll:null}[k];let b;
    if(!S)b=Bodies.circle(x,y,u*.56,opts('metal',{density:.002}));else{const ps=S.map(([dx,dy,w,h])=>Bodies.rectangle(x+dx*u,y+dy*u,w*u,h*u,{chamfer:{radius:4}}));b=ps.length>1?Body.create({parts:ps}):ps[0];Body.set(b,opts('metal'))}
    tag(b,{kind:'tool',mat:'metal',color:'#8d97a5',pic:toolName(k),toolk:k});w0(b,x,y);Composite.add(world,b);if(k==='roll')roller(b);return b}
  function w0(b,x,y){wbOf(b).ox=x-b.position.x;wbOf(b).oy=y-b.position.y}
  /* a hammer (or a big bang) opens a crate, and there is always something inside */
  function crack(b){const w=wbOf(b);if(!w||w.kind!=='crate'||w.hatched||!scenic())return;w.hatched=true;const p={...b.position};noise(.2,700,1.2,.45);tone(140,.2,'triangle',.3,0,70);
    for(let i=0;i<14;i++){const a=Math.random()*6.28,v=2+Math.random()*7;parts.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,l:1,r:u*(.2+Math.random()*.22),n:pick(['scrap1','scrap1','scrap2','scrap3','scrap4']),d:.014,rot:a,vr:(Math.random()-.5)*.4,g:.3})}
    g.later(()=>{removeBody(b);if(!g.alive)return;const k=pick(['ball','chick','egg','jelly','balloon','ball','buddy']),o=k==='buddy'?buddy(p.x,p.y):addOne(k,p.x,p.y);Body.setVelocity(o,{x:(Math.random()-.5)*4,y:-8});wbOf(o).happy=90;[0,1,2].forEach(i=>tone(660+i*220,.12,'triangle',.16,i*.08))},0)}
  /* two jellies make a bigger jelly */
  function mergeJelly(a,b){const wa=wbOf(a),wb=wbOf(b);if(wa.hatched||wb.hatched||(wa.sz||1)*(wb.sz||1)>2.2)return;wa.hatched=wb.hatched=true;const p={x:(a.position.x+b.position.x)/2,y:Math.min(a.position.y,b.position.y)},sz=Math.min(2,Math.max(wa.sz||1,wb.sz||1)*1.3);tone(160,.4,'sine',.3,0,420);tone(320,.3,'sine',.15,.1,640);
    g.later(()=>{removeBody(a);removeBody(b);if(!g.alive)return;const o=MK.jelly(p.x,p.y-u*.3,sz);wbOf(o).pic=wa.pic;Composite.add(world,o);const w=wbOf(o);w.sq=.34;w.sqa=Math.PI/2;w.happy=80;for(let i=0;i<4;i++)parts.push({x:p.x,y:p.y,vx:(i-1.5)*2,vy:-4,l:1,r:12,n:'heart',d:.02})},0)}

  function path(vs){ctx.beginPath();ctx.moveTo(vs[0].x,vs[0].y);for(let i=1;i<vs.length;i++)ctx.lineTo(vs[i].x,vs[i].y);ctx.closePath()}
  /* paper eyes and a marker mouth: they look at the nearest finger, blink, laugh, and go dizzy after a bump */
  function face(x,y,r,b,w){const v=b.velocity,fast=Math.hypot(v.x,v.y),ouch=(w.ouch||0)>0,happy=(w.happy||0)>0,blink=(frame+b.id*37)%220<6,l=fast>3?[clamp(v.x*.1,-1,1),clamp(v.y*.1,-1,1)]:lookFrom(b.position.x,b.position.y);
    let lx=l[0],ly=l[1];if(w.rotf){const c=Math.cos(-b.angle),s=Math.sin(-b.angle);[lx,ly]=[lx*c-ly*s,lx*s+ly*c]}
    eyes(x,y-r*.14,r*.33,r*.27*(happy?1.1:1),ouch?'eyex':blink?'eyec':'',[lx,ly]);
    const m=ouch?'m-wob':fast>11?'m-o':happy?'m-grin':w.mouth||'m-smile';D(m,x,y+r*(m==='m-o'?.42:.36),r*{'m-wob':.6,'m-o':.34,'m-grin':.68,'m-smile':.55,'m-tiny':.36}[m])}
  /* squash and stretch: a hard bump flattens a toy along the hit for a moment, then it springs back */
  function drawBody(b){const w=wbOf(b);if(!(w.sq>.01)||b.isStatic&&w.kind!=='tramp')return drawBody0(b);
    const x=b.position.x,y=b.position.y,a=w.sqa||0,s=w.sq,t=Math.sin(frame*.9)*s*.25;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(1-s+t,1+s*.55-t);ctx.rotate(-a);ctx.translate(-x,-y);drawBody0(b);ctx.restore()}
  /* a strip of corrugated card along a line of points: dark thickness, flutes on the lower edge, the face, and tape at the joints */
  const PAINT={'#FFC83D':KRAFT,'#7E8BB8':'#4f8fbd','#FF4F7B':'#e2553f','#24C786':'#6fa24c','#2FE0E8':'#4ea79c','#B78CFF':'#8a6bb0','#FF8A2B':'#ec8436','#FF9AD5':'#ef9a96','#9BEA6E':'#a4c45f','#FFFFFF':'#f5e8cb'};
  function strip(c,pts,th,col,taped){const ln=()=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y))},e=th*.24;c.lineJoin='round';c.lineCap='round';
    c.save();c.translate(2,e+2);ln();c.strokeStyle='#4d3118';c.lineWidth=th;c.stroke();c.lineCap='butt';c.setLineDash([3,4]);c.strokeStyle='#c2935b';c.lineWidth=th*.98;ln();c.stroke();c.setLineDash([]);c.restore();
    c.lineCap='round';c.save();ln();c.strokeStyle='#8b5e34';c.lineWidth=th+1;c.stroke();ln();c.strokeStyle='#ecd0a2';c.lineWidth=th-2;c.stroke();ln();c.strokeStyle=PAINT[col]||col;c.lineWidth=th-7;c.stroke();
    c.lineCap='butt';c.setLineDash([7,7]);ln();c.strokeStyle='rgba(60,30,8,.10)';c.lineWidth=th-7;c.stroke();c.setLineDash([]);c.translate(0,-th*.24);c.lineCap='round';ln();c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=th*.14;c.stroke();c.restore();
    if(taped){const n=pts.length,q=n<4?1:Math.ceil(n/4);for(let i=0;i<n;i+=q){const a=pts[Math.max(0,i-1)],z=pts[Math.min(n-1,i+1)],an=Math.atan2(z.y-a.y,z.x-a.x);art.draw(c,'physics',(i/q)%2?'tapem':'tapeb',pts[i].x,pts[i].y,th*1.55,{rot:an+Math.PI/2,h:th*.8})}}}
  function drawInk(b,w){if(!w.img){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of w.pts){x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)}const m=w.th+8,c=document.createElement('canvas');w.ix=x0-m;w.iy=y0-m;w.iw=x1-x0+2*m;w.ih=y1-y0+2*m;c.width=Math.max(1,Math.ceil(w.iw*dims.d));c.height=Math.max(1,Math.ceil(w.ih*dims.d));const k=c.getContext('2d');k.scale(dims.d,dims.d);k.translate(-w.ix,-w.iy);strip(k,w.pts,w.th,w.color,w.kind==='ink');w.img=c}
    ctx.save();ctx.translate(b.position.x,b.position.y);ctx.rotate(b.angle-w.a0);ctx.drawImage(w.img,w.ix,w.iy,w.iw,w.ih);ctx.restore()}
  const FACEAT={brick:[0,.03,.42],ice:[0,.05,.55],jelly:[0,.12,.58],crate:[0,.04,.55],poly:[0,.2,.44],head:[0,.03,.56],car:[.1,-.62,.36]};
  function drawBody0(b){const w=wbOf(b),k=w.kind;if(!k||k==='bound')return;const x=b.position.x,y=b.position.y;
    if(k==='ink'||k==='drawn')return drawInk(b,w);if(k==='link')return;
    if(k==='balloon'){const tl=Math.sin(frame*.04+b.id)*.08+clamp(b.velocity.x*.03,-.3,.3);if(!w.tied){ctx.strokeStyle='#efe0bd';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x,y+u*.85);for(let i=1;i<=7;i++)ctx.lineTo(x+Math.sin(frame*.1+i)*4,y+u*(.85+i*.16));ctx.stroke()}
      T(w.pic,x,y,{rot:tl});face(x,y-u*.02,u*.62,b,w);return}
    if(k==='tool'){ctx.save();ctx.translate(x,y);ctx.rotate(b.angle);T(w.pic,w.ox||0,w.oy||0);ctx.restore();return}
    if(k==='wheel'){T('wheel',x,y,{rot:b.angle});return}
    if(k==='fan'){T('fan',x,y,{sy:1});T('blade',x,y-u*.19,{rot:paused?0:frame*.5*w.dir});T('guard',x,y-u*.19);eyes(x,y+u*.62,u*.17,u*.11,blinkNow(b.id)?'eyec':'');return}
    if(k==='tramp'){T('tramp',x,y);return}
    if(k==='base'){T('pivot',x,y-u*.18);return}
    ctx.save();ctx.translate(x,y);
    if(k==='chick'){ctx.rotate(Math.sin(b.angle)*.25);T('chick',0,u*.02,{sy:1+(calm?0:Math.sin(frame*.12+b.id)*.03)});eyes(0,-u*.12,u*.2,u*.13,w.ouch>0?'eyex':blinkNow(b.id)?'eyec':'');ctx.restore();return}
    if(k==='egg'){ctx.rotate(b.angle);T(w.pic,0,-u*.05);ctx.rotate(-b.angle);face(0,0,u*.5,b,w);ctx.restore();return}
    if(k==='ball'){ctx.rotate(b.angle);T(w.hero?'herob':w.pic||'ball1',0,u*.02);ctx.rotate(-b.angle);face(0,0,b.circleRadius*.9,b,w);ctx.restore();return}
    ctx.rotate(b.angle);
    if(k==='rocket'){if(w.thrust>0){const f=1+Math.random()*.35;T('flame',0,u*.85,{rot:Math.PI,ay:.95,sy:f,sx:.9+Math.random()*.2})}T(w.pic,0,0);face(0,-u*.17,u*.36,b,w);ctx.restore();return}
    if(k==='bomb'){T('bomb',0,0);T('spark',u*.42,-u*.76,{k:.8+Math.random()*.6,rot:frame*.3});eyes(0,-u*.02,u*.17,u*.13,w.fuse<60&&frame%10<5?'eyex':'');D(w.fuse<60?'m-o':'m-tiny',0,u*.24,u*.3);ctx.restore();return}
    if(k==='car'){T(w.pic,0,0,{flip:w.dir<0});const f=FACEAT.car,fx=w.pic==='car2'?.72:w.pic==='car3'?.6:.12;face(w.dir*u*fx,f[1]*u,u*f[2],b,w);ctx.restore();return}
    if(k==='poly')ctx.rotate(-Math.PI/2);
    if(w.sz){ctx.scale(w.sz,w.sz)}
    if(w.pic)T(w.pic,k==='limb'&&w.flip?0:0,0,{flip:!!w.flip});else{ctx.fillStyle=KRAFT;ctx.fillRect(-u*.4,-u*.2,u*.8,u*.4)}
    const f=FACEAT[k];if(f&&w.face){w.rotf=true;face(f[0]*u,f[1]*u,f[2]*u,b,w)}
    ctx.restore()}
  function rope2(a,z,w){ctx.lineCap='round';ctx.strokeStyle='#5b3a1e';ctx.lineWidth=w+3;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(z.x,z.y);ctx.stroke();ctx.lineCap='butt';ctx.strokeStyle='#dcb67c';ctx.lineWidth=w;ctx.setLineDash([6,2]);ctx.stroke();ctx.setLineDash([])}
  function draw(){
    ctx.setTransform(dims.d,0,0,dims.d,0,0);
    const j=calm?0:shake,sx=j?(Math.random()-.5)*j:0,sy=j?(Math.random()-.5)*j:0;shake*=.86;if(shake<.4)shake=0;
    ctx.drawImage(bgc,0,0,W,H);ctx.translate(sx,sy);drawRoom();drawLight();
    if(puzzle){const s=puzzle.star,k=1+Math.sin(frame*.1)*.06;D('glow',s.x,s.y,u*5*k);D('star',s.x,s.y,u*2.3*k,{rot:Math.sin(frame*.05)*.2});eyes(s.x,s.y+u*.04,u*.2,u*.14,puzzle.done?'':blinkNow(5)?'eyec':'');D(puzzle.done?'m-grin':'m-smile',s.x,s.y+u*.34,u*.4)}
    const all=Composite.allBodies(world);drawShadows(all);
    // rope + strings
    for(const c of Composite.allConstraints(world)){const w=c.plugin&&c.plugin.wb||{};
      if(w.kind==='rope'){const a=c.bodyA?Vector.add(c.bodyA.position,c.pointA):c.pointA,b2=Vector.add(c.bodyB.position,c.pointB);rope2(a,b2,u*.17);if(w.anchor)T('hook',a.x,a.y+u*.1)}
      if(w.kind==='string'){const a=Vector.add(c.bodyA.position,c.pointA),b2=Vector.add(c.bodyB.position,c.pointB);ctx.strokeStyle='#efe0bd';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b2.x)/2+Math.sin(frame*.06)*4,(a.y+b2.y)/2+4,b2.x,b2.y);ctx.stroke();T('tapeb',b2.x,b2.y,{k:.6})}}
    for(const b of all)if(wbOf(b).kind==='ink'||wbOf(b).kind==='base')drawBody(b);
    for(const b of all){const k=wbOf(b).kind;if(k!=='ink'&&k!=='base')drawBody(b)}
    for(const c of Composite.allConstraints(world))if(c.plugin&&c.plugin.wb&&c.plugin.wb.kind==='grab'){const a=c.pointA,b2=Vector.add(c.bodyB.position,c.pointB);ctx.strokeStyle='rgba(255,247,225,.85)';ctx.lineWidth=3;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b2.x,b2.y);ctx.stroke();ctx.setLineDash([]);D('brad',a.x,a.y,18)}
    drawExtras(all);drawTower();
    for(const c of pins)D('brad',c.pointA.x,c.pointA.y,u*.46);
    // particles
    for(const p of parts){const al=Math.max(0,p.l);if(p.n){const w=p.flash?p.r*2*(1.25-al*.45):p.r*2*(p.grow?1.5-al*.6:1);if(D(p.n,p.x,p.y,w,{rot:p.rot||0,alpha:Math.min(1,al*2)}))continue}
      ctx.globalAlpha=al;ctx.fillStyle=p.c||'#e3c190';if(p.streak){ctx.fillRect(p.x,p.y,18,2.5)}else{ctx.beginPath();ctx.arc(p.x,p.y,Math.min(p.r,14)*(al*.6+.4),0,7);ctx.fill()}ctx.globalAlpha=1}
    // live strokes
    for(const f of fmap.values()){if(!f.data.pts)continue;strip(ctx,f.data.pts.length>1?f.data.pts:[f.data.pts[0],{x:f.data.pts[0].x+1,y:f.data.pts[0].y}],u*.5,f.data.col,false)}
    drawFront()
  }
  drawBg();

  /* ---------- loop ---------- */
  let acc=0;
  /* A puzzle is laid out in fractions of the screen. When the screen turns or resizes, the puzzle is laid out again
     for the new size and the child's ramps come along, so the walls, the star and the ramps never end up off screen. */
  function resize(){const nd=fitCanvas(cv);if(Math.abs(nd.w-W)<2&&Math.abs(nd.h-H)<2&&nd.d===dims.d)return;
    const W0=W,H0=H,keep=puzzle&&Composite.allBodies(world).filter(b=>wbOf(b).kind==='ink'&&!wbOf(b).fixed).map(b=>wbOf(b).pts.map(p=>({x:(p.x+b.position.x)/W0,y:(p.y+b.position.y)/H0})));
    dims=nd;Q.clear();W=nd.w;H=nd.h;if(keep)u=clamp(Math.min(W,H)/12,26,58);bounds();drawBg();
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
  g.loop((dt,T)=>{ctx=T===lastT?nul:real;lastT=T;   /* two steps in one displayed frame (slow tablet): the second only moves things, it draws nowhere */
    if(frame%6===0)ovUpdate();
    frame++;roomStep();sndBudget=3;if(eraseTick>0)eraseTick--;
    for(const b of Composite.allBodies(world)){const w=wbOf(b);if(w.ouch>0)w.ouch--;if(w.happy>0)w.happy--;if(w.sq>0)w.sq=w.sq<.01?0:w.sq*.84}
    if(!paused){engine.timing.timeScale=slow?.28:1;acc+=dt;let n=0;while(acc>=1000/60&&n<3){forces();Engine.update(engine,1000/60);spinRollers();acc-=1000/60;n++}if(n===3)acc=0;puzzleTick();expTick();if(frame%15===0)towerTick()}
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx*(slow?.3:1);p.y+=p.vy*(slow?.3:1);p.vx*=.95;p.vy=p.vy*.95+(p.streak?0:p.g||.05);if(p.vr)p.rot=(p.rot||0)+p.vr;if(p.g&&p.y>H-8&&p.vy>0){p.y=H-8;p.vy*=-.4;p.vx*=.7}p.l-=p.d;if(p.l<=0)parts.splice(i,1)}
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
  if(mk){mk.keep.innerHTML=ic('i-keep',34)+' Keep';mk.open.innerHTML=ic('i-open',34)+' My makes'}
  if(LITTLE&&mk){mk.keep.hidden=true;mk.open.hidden=true}
  /* ---------- a learning lab, not a chaos box ----------
     👁️ Forces: arrows for gravity (red, longer = heavier) and motion (blue, longer = faster), with each thing's mass.
     Motion trails show the path of anything thrown (a curve: gravity bends it). Shadows on the floor. ↺ Again rebuilds
     the scene. 🔬 experiments (in Scenes): set up, guess with a picture, ▶ run, see the numbers, ↺ run again. */
  var see=false,ex=null;
  function arrow(x,y,dx,dy,col,w){const l=Math.hypot(dx,dy);if(l<6)return;const ux=dx/l,uy=dy/l,h=Math.min(14,l*.45);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx-ux*h*.6,y+dy-uy*h*.6);ctx.stroke();ctx.beginPath();ctx.moveTo(x+dx,y+dy);ctx.lineTo(x+dx-ux*h-uy*h*.55,y+dy-uy*h+ux*h*.55);ctx.lineTo(x+dx-ux*h+uy*h*.55,y+dy-uy*h-ux*h*.55);ctx.closePath();ctx.fill()}
  function showable(b){const k=wbOf(b).kind;return!b.isStatic&&k&&!['bound','ink','base','link','limb','wheel'].includes(k)}
  function drawShadows(all){if(engine.gravity.y<=0)return;ctx.fillStyle='#3a1f08';
    for(const b of all){if(b.isStatic||!wbOf(b).kind||wbOf(b).kind==='bound')continue;const bw=b.bounds.max.x-b.bounds.min.x,gap=H-b.bounds.max.y;if(gap<0||gap>H*.8)continue;const f=1-gap/(H*.8);
      ctx.globalAlpha=.08+.34*f*f;ctx.beginPath();ctx.ellipse(b.position.x+6,H-5,bw*(.3+.26*f),4+7*f,0,0,7);ctx.fill()}ctx.globalAlpha=1}
  function trails(all){if(paused)return;for(const b of all){if(!showable(b))continue;const w=wbOf(b),sp=Math.hypot(b.velocity.x,b.velocity.y);w.tr=w.tr||[];
      if(sp>3.5&&!w.held){if(frame%2===0){w.tr.push(b.position.x,b.position.y);if(w.tr.length>40)w.tr.splice(0,2)}}else if(w.tr.length&&frame%3===0)w.tr.splice(0,2)}}
  function drawExtras(all){const gEff=engine.gravity.y,ts=engine.timing.timeScale||1;
    for(const b of all){if(!showable(b))continue;const w=wbOf(b),tr=w.tr;
      if(tr&&tr.length>4){ctx.lineCap='round';for(let i=2;i<tr.length;i+=2){ctx.globalAlpha=i/tr.length*(see?.9:.5);ctx.strokeStyle=see?'#9FD3FF':'rgba(255,246,223,.8)';ctx.lineWidth=see?4:3;ctx.beginPath();ctx.moveTo(tr[i-2],tr[i-1]);ctx.lineTo(tr[i],tr[i+1]);ctx.stroke()}ctx.globalAlpha=1}
      if(!see)continue;const x=b.position.x,y=b.position.y,m=b.mass;
      if(gEff)arrow(x,y,0,Math.sign(gEff)*clamp(10*Math.sqrt(m)*Math.sqrt(Math.abs(gEff)),10,u*2.6),'#FF4F5E',5);
      const vx=b.velocity.x*60/ts/PXM,vy=b.velocity.y*60/ts/PXM,v=Math.hypot(vx,vy);if(v>.3)arrow(x,y,clamp(vx*u*.28,-u*3,u*3),clamp(vy*u*.28,-u*3,u*3),'#3DA0FF',5);
      ctx.font='bold 13px system-ui,sans-serif';ctx.textAlign='center';const t=`${fmt(m,1)} kg`,tw=ctx.measureText(t).width+10;ctx.fillStyle='#f7e6c0';ctx.fillRect(x-tw/2,b.bounds.min.y-24,tw,18);ctx.fillStyle=INK;ctx.fillText(t,x,b.bounds.min.y-10)}
    if(ex)drawExp()}
  /* ---------- 🔬 experiments ---------- */
  var expEl=document.createElement('div');expEl.className='phx-exp';expEl.hidden=true;stage.querySelector('.simarea').appendChild(expEl);
  ['pointerdown','touchstart'].forEach(t=>expEl.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  const settle=b=>{Body.setStatic(b,true);return b};
  function rampPts(x0,y0,dy){const dx=Math.min(W*.6,dy*1.43);return[{x:x0,y:y0},{x:x0+dx,y:y0+dy}]}
  function onRamp(k,p,d){const a=Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x),x=p[0].x+Math.cos(a)*u*1.6+Math.sin(a)*d,y=p[0].y+Math.sin(a)*u*1.6-Math.cos(a)*d;const b=addOne(k,x,y);Body.setAngle(b,a);return settle(b)}
  const expStars=learn.firsts('physics.exp');   /* a right guess earns a star once per experiment, not on every re-run */
  const eq=(...n)=>n.map(x=>ic(x,46)).join('')+ic('i-q',40);
  var EXPS={
    exdrop:{icon:'⬇️',name:'Drop race',q:eq('brick1','ball2','i-drop'),say:'Heavy brick, light ball. Which lands first? Make a guess, then press go.',ch:[['a','brick1'],['b','ball2'],['same','i-same']],
      build(){const y=H*.2;return{a:settle(addOne('brick',W*.36,y-u*.45)),b:settle(addOne('ball',W*.64,y-u*.62)),top:y}},
      tick(e,t){for(const k of ['a','b'])if(e.land[k]==null&&e[k].bounds.max.y>=H-4)e.land[k]=t;
        if(e.land.a!=null&&e.land.b!=null)return Math.abs(e.land.a-e.land.b)<.04?'same':e.land.a<e.land.b?'a':'b';if(t>8)return'same'},
      msg:{same:'Same time! Heavy and light things fall just as fast.',a:'The brick won this time. Try it again!',b:'The ball won this time. Try it again!'}},
    exramp:{icon:'⛷️',name:'Ramp race',q:eq('ice1','crate3','i-slide'),say:'Ice block and wooden crate on the same slide. Which gets to the bottom first?',ch:[['a','ice1'],['b','crate3'],['same','i-same']],
      build(){const dy=H*.28,p1=rampPts(W*.08,H*.1,dy),p2=rampPts(W*.08,H*.56,dy);makeInk(p1,false,'#FFC83D');makeInk(p2,false,'#FFC83D');
        return{a:onRamp('ice',p1,u*.95),b:onRamp('crate',p2,u*.95),fa:p1[1].x-u*.8,fb:p2[1].x-u*.8}},
      tick(e,t){if(e.land.a==null&&e.a.position.x>=e.fa)e.land.a=t;if(e.land.b==null&&e.b.position.x>=e.fb)e.land.b=t;
        if(e.land.a!=null&&e.land.b!=null)return Math.abs(e.land.a-e.land.b)<.05?'same':e.land.a<e.land.b?'a':'b';
        if(t>6)return e.land.a!=null?'a':e.land.b!=null?'b':'same'},
      msg:{a:'The ice wins! Ice is slippery, so there is less friction to slow it down.',b:'The crate wins this time!',same:'A tie!'}},
    exswing:{icon:'🕰️',name:'Swings',q:eq('i-short','i-long'),say:'A short swing and a long swing. Which one goes back and forth faster?',ch:[['a','i-short'],['b','i-long'],['same','i-same']],
      build(){const top=H*.07,mk=(px,L,col)=>{const a=.42,bob=addOne('ball',px+Math.sin(a)*L,top+Math.cos(a)*L);Body.setStatic(bob,true);
          const c=Constraint.create({pointA:{x:px,y:top},bodyB:bob,length:L,stiffness:1});c.plugin={wb:{kind:'rope',anchor:true}};Composite.add(world,c);wbOf(bob).color=col;return bob};
        const e={pa:W*.24,pb:W*.66};e.a=mk(e.pa,H*.28,'#FF4F7B');e.b=mk(e.pb,H*.66,'#2FE0E8');e.n={a:0,b:0};e.s={a:1,b:1};return e},
      tick(e,t){for(const k of ['a','b']){const s=Math.sign(e[k].position.x-e['p'+k]);if(s&&s!==e.s[k]){e.s[k]=s;e.n[k]++}}
        if(t>10)return e.n.a>e.n.b+1?'a':e.n.b>e.n.a+1?'b':'same'},
      msg:{a:'The short swing goes back and forth faster!',b:'The long swing was faster this time!',same:'They kept the same beat!'}},
    exbounce:{icon:'🏀',name:'Bounce',q:eq('ball2','brick1','crate3'),say:'Drop a ball, a brick and a crate. Which bounces highest?',ch:[['a','ball2'],['b','brick1'],['c','crate3']],
      build(){const y=H*.18;return{a:settle(addOne('ball',W*.25,y)),b:settle(addOne('brick',W*.5,y)),c:settle(addOne('crate',W*.75,y)),top:y,peak:{},hit:{}}},
      tick(e,t){for(const k of ['a','b','c']){const b=e[k];if(!e.hit[k]&&b.bounds.max.y>=H-5)e.hit[k]=1;
          else if(e.hit[k]===1&&b.velocity.y<0)e.hit[k]=2;if(e.hit[k]===2){const bot=b.bounds.max.y;if(e.peak[k]==null||bot<e.peak[k])e.peak[k]=bot;if(b.velocity.y>0)e.hit[k]=3}}
        if(t>3.5){const h=k=>e.peak[k]==null?0:H-e.peak[k];return['a','b','c'].sort((p,q)=>h(q)-h(p))[0]}},
      msg:{a:'The rubber ball bounces highest. Rubber is springy!',b:'The brick bounced highest this time!',c:'The crate bounced highest this time!'}}};
  function exStop(){ex=null;if(expEl){expEl.hidden=true;expEl.parentNode.classList.remove('phx-exping')}}
  function buildExp(k){const X=EXPS[k],e=X.build();e.k=k;for(const q of['a','b','c'])if(e[q]){const w=wbOf(e[q]),p={brick:'brick1',ball:'ball2',crate:'crate3'}[w.kind];if(p&&k!=='exswing'){w.pic=p;w.face=true}}e.X=X;e.land={};e.guess=null;e.on=false;e.out=null;ex=e;wakeAll();
    expEl.hidden=false;expEl.parentNode.classList.add('phx-exping');expEl.innerHTML=`<span class="phx-q">${X.q}</span><span class="phx-ch">${X.ch.map(c=>`<button class="phx-c" data-g="${c[0]}" aria-label="${c[1].replace(/^i-|\d/g,'')}">${ic(c[1],50)}</button>`).join('')}</span><button class="phx-go" aria-label="Go">${ic('i-play',44)}</button><button class="phx-re" aria-label="Again">${ic('i-again',44)}</button>`;
    hint(X.say+(gi?' Experiments use Earth gravity.':''),6000,true);say(X.say+(gi?' Experiments use Earth gravity.':''))}
  function expGo(){if(!ex||ex.on||ex.out)return;ex.on=true;ex.t0=engine.timing.timestamp;for(const k of ['a','b','c'])if(ex[k]&&ex[k].isStatic){Body.setStatic(ex[k],false);Sleeping.set(ex[k],false)}
    expEl.querySelector('.phx-go').disabled=true;tone(520,.1,'triangle');tone(780,.12,'triangle',.12,.08)}
  function expTick(){if(!ex||!ex.on||ex.out)return;const t=(engine.timing.timestamp-ex.t0)/1000,o=ex.X.tick(ex,t);if(!o)return;ex.out=o;ex.tEnd=t;
    const right=ex.guess?ex.guess===o:null,msg=ex.X.msg[o];learn.saw('physics','think.cause',ex.k);if(right!=null)learn.tried('physics','think.predict',right,ex.k);
    const ch=ex.X.ch.find(c=>c[0]===o);expEl.querySelector('.phx-q').innerHTML=`${ic(ch?ch[1]:'i-same',54)}${right?ic('i-ok',46):right===false?ic('i-see',50):''}`;
    if(right){if(!expStars.has(ex.k)){expStars.add(ex.k);addStar()}g.later(()=>say('You guessed it!'),2600)}g.later(()=>{if(ex&&ex.out===o){say(msg);hint(msg,6000,true)}},300);
    if(chal)chal.hit(ex.k);rewards.discover('physics.'+ex.k,ex.X.icon,msg)}
  expEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!ex)return;
    if(b.dataset.g){if(ex.on)return;ex.guess=b.dataset.g;expEl.querySelectorAll('.phx-c').forEach(x=>x.classList.toggle('on',x===b));tone(700,.08,'triangle');return}
    if(b.classList.contains('phx-go'))expGo();if(b.classList.contains('phx-re'))scene(ex.k)});
  function drawExp(){const e=ex,t=e.on?((e.out?e.tEnd:(engine.timing.timestamp-e.t0)/1000)):0;ctx.font=`bold 19px ${FONT}`;ctx.textAlign='center';
    const tag=(x,y,s)=>{const w=ctx.measureText(s).width+18;ctx.fillStyle='rgba(60,32,10,.35)';ctx.fillRect(x-w/2+2,y-17,w,28);ctx.fillStyle='#f7e6c0';ctx.fillRect(x-w/2,y-20,w,28);ctx.fillStyle=INK;ctx.fillText(s,x,y)};
    if(e.k==='exdrop'||e.k==='exbounce'){ctx.setLineDash([8,8]);ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,e.top+(e.k==='exdrop'?0:u*.6));ctx.lineTo(W,e.top+(e.k==='exdrop'?0:u*.6));ctx.stroke();ctx.setLineDash([])}
    if(e.k==='exdrop'||e.k==='exramp')for(const k of ['a','b']){const b=e[k],s=e.land[k]!=null?`${fmt(e.land[k],2)} s`:e.on?`${fmt(t,2)} s`:'0 s';tag(b.position.x,b.bounds.min.y-12,s)}
    if(e.k==='exramp'){ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.setLineDash([10,8]);for(const f of [e.fa,e.fb]){ctx.beginPath();ctx.moveTo(f+u*.8,0);ctx.lineTo(f+u*.8,H);ctx.stroke()}ctx.setLineDash([]);
      D('flag',e.fa+u*1.2,H*.08+10,54)}
    if(e.k==='exswing')for(const k of ['a','b'])tag(e['p'+k],H*.05,`${Math.floor(e.n[k]/2)} swings`);
    if(e.k==='exbounce'){const drop=H-(e.top+u*.6);for(const k of ['a','b','c']){if(e.peak[k]==null)continue;const y=e.peak[k],x=e[k].position.x;ctx.strokeStyle='#FFC83D';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-u,y);ctx.lineTo(x+u,y);ctx.stroke();
      tag(x,y-10,`${Math.round(clamp((H-y)/Math.max(1,drop),0,1)*100)}%`)}}
    if(e.on||e.out)tag(W/2,H-16,`${fmt(t,1)} s`)}
  /* helping hand: draw a ramp across the play area */
  g.hint=()=>{const c=stage.querySelector('canvas');if(!c)return null;const r=c.getBoundingClientRect();return{from:{x:r.left+r.width*.25,y:r.top+r.height*.4},to:{x:r.left+r.width*.65,y:r.top+r.height*.6}}};
  GAMES.physics._debug={engine,world,get frame(){return frame},spawn,scene,startPuzzle,boom,get puzzle(){return puzzle},makeInk,LEVELS,get W(){return W},get H(){return H},get u(){return u},get tool(){return tool},get paused(){return paused},get slow(){return slow},get gi(){return gi},PXM,GS,get pins(){return pins},get item(){return item}};
}
