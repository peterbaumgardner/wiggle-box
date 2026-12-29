/* ============================================================
   CANNON LAUNCH — projectile motion with live formulas
   ============================================================ */
defineGame('cannon',{
init(stage,g){
  const PLANETS=[['earth','🌍 Earth',9.8],['moon','🌙 Moon',1.6],['mars','🔴 Mars',3.7],['jup','🪐 Jupiter',24.8]];
  let th=45,v=20,gi=0,grav=9.8,lvl=0,target=null,wall=null,shot=null,trails=[],showPath=true,frame=0,dragA=null;
  /* a picture for a button: like art.html, written out as text so the screenshot rig (jsdom) keeps the background too */
  const ic=(n,px)=>{const a=art._A.get('cannon'),r=a&&a.map[n],W=a&&a.map._;if(!r)return art.html('cannon',n,px);const k=px/r[2];return `<span class="spr" aria-hidden="true" style="display:inline-block;flex:none;width:${px}px;height:${(r[3]*k).toFixed(1)}px;background:url('${a.url}') ${(-r[0]*k).toFixed(2)}px ${(-r[1]*k).toFixed(2)}px/${(W[0]*k).toFixed(2)}px ${(W[1]*k).toFixed(2)}px no-repeat"></span>`};
  const RED='#C23A2B',BLUE='#1F6A8C',GRN='#3C7A3A',PUR='#7A4A9A',ORG='#B4560F';
  const ui=labShell(stage,{label:'Cannon range',top:`<button class="pbtn small" id="plm">${ic('p_earth',34)} Earth <span class="caret">▾</span></button><span class="sep"></span><span class="lvl" id="lv"></span>
    <button class="pbtn go small" id="fire">${ic('i_fire',30)} Fire!</button>${[['a_ball','Cannonball'],['a_pie','Pie'],['a_chicken','Chicken'],['a_melon','Melon']].map(([a,n],i)=>`<button class="opt cannon-am ${i?'':'on'}" data-am="${a}" aria-label="${n}">${ic(a,38)}</button>`).join('')}<button class="pbtn small" id="guess">${ic('flag',22)} Guess</button><button class="pbtn small" id="path">${ic('i_eye',30)} Path: on</button><button class="pbtn small" id="skip">${ic('i_next',28)} Next</button>`,
    panel:`<div id="info"></div>`});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  const rad=d=>d*Math.PI/180;
  const range=()=>v*v*Math.sin(rad(2*th))/grav,hmax=()=>(v*Math.sin(rad(th)))**2/(2*grav),tof=()=>2*v*Math.sin(rad(th))/grav;
  function info(){const vx=v*Math.cos(rad(th)),vy=v*Math.sin(rad(th)),live=shot&&!shot.done;
    patchPanel(panel.querySelector('#info'),`<div class="fx"><span class="tag">Split the speed</span><div class="row">${V('vₓ',RED)} = ${V('v',BLUE)}·cos ${V('θ',RED)} = <span class="num">${fmt(vx,1)}</span> m/s</div><div class="row">${V('vᵧ',BLUE)} = ${V('v',BLUE)}·sin ${V('θ',RED)} = <span class="num">${fmt(vy,1)}</span> m/s</div></div>
      <div class="fx big hot"><span class="tag">It will land at</span><div class="row">${V('R',GRN)} = ${frac(V('v',BLUE)+'² · sin 2'+V('θ',RED),V('g',PUR))} = <span class="num" style="color:${GRN}">${fmt(range(),1)}</span> m</div></div>
      <div class="fx"><span class="tag">Highest point</span><div class="row">${V('H',ORG)} = ${frac('('+V('v',BLUE)+' sin '+V('θ',RED)+')²','2'+V('g',PUR))} = <span class="num" style="color:${ORG}">${fmt(hmax(),1)}</span> m</div></div>
      <div class="fx"><span class="tag">Time in the air</span><div class="row">${V('T','#3A2A1C')} = ${frac('2'+V('v',BLUE)+' sin '+V('θ',RED),V('g',PUR))} = <span class="num">${fmt(tof(),2)}</span> s</div></div>
      <div class="fx ${live?'hot':''}"><span class="tag">Right now</span><div class="row">${live?`${V('t','#3A2A1C')} = <span class="num">${fmt(shot.t,2)}</span> s &nbsp; ${V('x','#3A2A1C')} = <span class="num">${fmt(shot.x,1)}</span> m &nbsp; ${V('y','#3A2A1C')} = <span class="num">${fmt(shot.y,1)}</span> m`:'Fire to see it fly.'}</div>
        <div class="row note">${V('y','#3A2A1C')} = ${V('vᵧ',BLUE)}${V('t','#3A2A1C')} − ½${V('g',PUR)}${V('t','#3A2A1C')}² &nbsp;(gravity ${V('g',PUR)} = ${grav} m/s²)</div></div>`)}
  function newLevel(){shot=null;trails=[];wall=null;shots=0;lvShots=0;clearFx();const k=lvl;
    if(k<3)target={x:rint(15,45)+(k?rint(0,15):0),y:0,r:2.2,kind:'castle'};
    else if(k<6)target={x:rint(20,50),y:rint(6,20),r:2,kind:'balloon'};
    else if(k<9){target={x:rint(35,60),y:0,r:2.2,kind:'castle'};wall={x:target.x*rint(40,60)/100,h:rint(8,18)}}
    /* from level 10 the challenges change every level: a castle up on a cliff, a balloon that drifts, a balloon behind a wall */
    else{const v=(k-9)%3;
      if(v===0)target={x:rint(30,55),y:rint(6,16),r:2.2,kind:'castle',cliff:true};
      else if(v===1){const x0=rint(28,50);target={x:x0,x0,y:rint(8,18),r:2,kind:'balloon',drift:rint(4,8)}}
      else{target={x:rint(40,60),y:rint(5,12),r:2,kind:'balloon'};wall={x:target.x*rint(45,65)/100,h:target.y+rint(4,10)}}}
    if(k>=9&&k%3===0){const pl=pick(PLANETS.slice(1));setPlanet(pl[0],true);handy()}
    /* just hard enough (learn.level think.plan, a staircase: up after three hits in three shots or fewer, down after two
       misses): the target is bigger after misses and a little smaller after a run of quick hits. The kind of target still
       follows the level number, so nobody loses progress. */
    eas=learn.level('think.plan',6);if(!target.cliff)target.r*=[1.6,1.35,1.15,1,.92,.85,.8][eas];
    /* every target must be hittable with the strongest shot (40 m/s) under this planet's gravity: the highest a ball can be
       at distance x is v²/2g − g·x²/2v²; move the target closer until it fits (heavy Jupiter used to make some levels impossible) */
    {const top=x=>1600/(2*grav)-grav*x*x/3200,need=()=>target.y+(target.kind==='castle'?target.r*.8:0)+1.5,far=()=>(target.x0??target.x)+(target.drift||0);
      for(let n=0;n<80&&top(far())<need();n++){if(target.x0!=null)target.x0=Math.max(12,target.x0-1);target.x=Math.max(12,target.x-1);if(wall)wall.x=Math.min(wall.x,target.x*.6);if(target.y>4&&n%3===2)target.y--}
      if(wall&&top(wall.x)<wall.h+2)wall.h=Math.max(3,Math.floor(top(wall.x)-3))}
    {const T=target;g.later(()=>{if(target!==T)return;say(T.cliff?'Hit the castle up on the cliff!':T.kind==='balloon'?(T.drift?'Pop the balloon! It is moving.':wall?'Pop the balloon behind the wall!':'Pop the balloon!'):wall?'Knock down the castle behind the wall!':'Knock down the castle!')},700)}
    dress();stage.querySelector('#lv').textContent=`Level ${lvl+1}`;info()}
  function setPlanet(k,inLevel){gi=PLANETS.findIndex(p=>p[0]===k);grav=PLANETS[gi][2];stage.querySelector('#plm').innerHTML=`${ic('p_'+k,34)} ${PLANETS[gi][1].split(' ')[1]} <span class="caret">▾</span>`;
    /* a new planet re-makes this level's target for its gravity: Mars's far balloon can't be reached on Jupiter */
    if(target&&!shot&&!inLevel)newLevel();else if(target&&!inLevel&&(!shot||shot.done))newLevel();if(!inLevel&&target)handy();info()}
  /* on a light planet the same speed flies right off the page, so start with one that stays on it */
  function handy(){const x=target.x*1.35;if(v*v/grav>target.x*2.2||v*v/grav<target.x*.8)v=clamp(Math.round(Math.sqrt(x*grav)*2)/2,5,40)}
  stage.querySelector('#plm').addEventListener('click',e=>popMenu(e.currentTarget,`<div class="popgrid">${PLANETS.map((p,i)=>`<button class="popitem ${i===gi?'on':''}" data-pl="${p[0]}"><span class="pe">${ic('p_'+p[0],54)}</span>${p[1].split(' ')[1]}<small>g = ${p[2]}</small></button>`).join('')}</div>`,b=>{setPlanet(b.dataset.pl);tone(500,.08,'triangle')}));
  function syncSl(){}
  function fire(){learn.played('cannon','think.predict');if(shot&&!shot.done)return;shot={t:0,x:0,y:0,done:false,th,v,pts:[]};noise(.6,200,.5,.5,0,60,'lowpass');tone(90,.4,'sine',.4,0,40);onFire()}
  stage.querySelector('#fire').addEventListener('click',fire);
  /* 🚩 Guess first: tap the ground where you think the ball will land, then aim and fire; the gap is measured in metres */
  let guessMode=false,guessX=null,goodGuesses=0,shots=0,eas=0;
  stage.querySelector('#guess').addEventListener('click',e=>{guessMode=!guessMode;e.currentTarget.classList.toggle('on',guessMode);tone(620,.07,'triangle');if(guessMode)ui.hint('Tap the ground where you think the ball will land.',3500)});
  function judgeGuess(x){if(guessX==null)return '';const off=Math.abs(x-guessX),g0=guessX;guessX=null;learn.tried('cannon','think.predict',off<=3);
    if(off<=3){chime(7);goodGuesses++;if(goodGuesses===3)rewards.discover('cannon.guess','🚩','Guessed where the ball would land, three times');return ` You guessed ${fmt(g0,0)} m: only ${fmt(off,1)} m off. Great guess!`}
    return ` You guessed ${fmt(g0,0)} m: ${fmt(off,1)} m ${x>g0?'short':'too far'}.`}
  stage.querySelector('#path').addEventListener('click',e=>{showPath=!showPath;e.currentTarget.innerHTML=`${ic(showPath?'i_eye':'i_eyeoff',30)} Path: ${showPath?'on':'off'}`;if(!showPath)ui.hint('Use the formula to aim. Hit it with the path hidden for a bonus star!')});
  stage.querySelector('#skip').addEventListener('click',()=>{lvl++;newLevel()});
  /* ---------- view: meters to pixels ---------- */
  let M,zoom=0;
  function view(){const W=dims.w,H=dims.h,wide=W>H,S=clamp(H*(wide?.235:.2),64,150),ox=wide?clamp(W*.145,92,200):clamp(W*.17,56,130),fly=shot&&!shot.done,tx=target?(target.x0??target.x)+(target.drift||0):30,tr=target?target.r:2;
    /* as close as the target, the wall and a sensible part of the path allow; it zooms out when a shot flies past the edge */
    const span=Math.max(wide?34:26,tx+tr*2.6+2,Math.min(range()*1.06+3,tx*1.7+8),fly?shot.x+5:0),up=Math.max(15,target?target.y+tr*(target.kind==='castle'?3.6:2.2):0,wall?wall.h+4:0,Math.min(hmax()+2,tx*.9+8),fly?shot.y+3:0);
    const want=Math.max(.6,Math.min((W-ox-24)/span,(H-S-46)/up));zoom=zoom?zoom+(want-zoom)*(fly?.12:.1):want;const sc=zoom,oy=H-S;M={sc,ox,oy,X:x=>ox+x*sc,Y:y=>oy-y*sc,IX:px=>(px-ox)/sc,IY:py=>(oy-py)/sc}}
  /* Aim with your finger: drag anywhere. The cannon points at your finger and the farther you pull, the faster the shot. Let go to fire. A quick tap just fires. */
  /* A finger that comes down on a toy pokes it (a tap) or carries it (a drag); two children can aim and play at once. */
  const touch=fingers(cv,{down(f){f.data.x0=f.x;f.data.y0=f.y;look=[f.x,f.y];idleT=0;if(guessMode&&M){f.data.guess=true;guessMode=false;stage.querySelector('#guess').classList.remove('on');guessX=clamp(Math.round(M.IX(f.x)),1,500);plink();ui.hint(`Your flag is at ${guessX} m. Now aim and fire!`,3000);return}
      const h=thing(f.x,f.y);if(h){f.data.h=h;touchThing(h,f.x,f.y)}},
    move(f){look=[f.x,f.y];idleT=0;if(f.data.guess)return;const mv=Math.hypot(f.x-f.data.x0,f.y-f.data.y0);if(f.data.h&&(f.data.h.t||f.data.h.c)){if(mv>10)f.data.moved=true;dragThing(f.data.h,f.x,f.y);return}
      if(!M)view();if(!f.data.aim&&mv<12)return;f.data.h=null;f.data.aim=true;dragA=true;const dx=Math.max(1,f.x-M.X(0)),dy=M.Y(0)-f.y,reach=Math.min(dims.w,dims.h*1.6)*.55;
      const nth=clamp(Math.round(Math.atan2(dy,dx)*180/Math.PI),5,85),nv=clamp(Math.round(Math.hypot(dx,dy)/reach*40*2)/2,5,40);if(nth!==th)tone(200+nth*6,.03,'sine',.04);th=nth;v=nv;info()},
    up(f){if(f.data.guess)return;if(f.data.h){dropThing(f.data.h,f.data.moved);return}if(f.cancelled){dragA=null;return}dragA=null;fire()}});
  g.onEnd(()=>touch.clear&&touch.clear());
  stage.querySelectorAll('[data-am]').forEach(b=>b.addEventListener('click',()=>{ammo=b.dataset.am;stage.querySelectorAll('[data-am]').forEach(q=>q.classList.toggle('on',q===b));barrelS.kick(.25);mood('cheer',30);if(ammo==='a_chicken')honk();else squish()}));
  /* ---------- the look: a pop-up pirate book ----------
     Every thing is a cut-paper picture from art-src/cannon (make.py). Distances stay in metres: the sea line (y = 0) is
     where a ball lands; the deck, the gun and the crew stand in front of it on the left. */
  const K='cannon',INK='#1D2433',calm=()=>typeof calmMotion==='function'&&calmMotion(),TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a);
  const pic=(n,x,y,w,o)=>art.draw(ctx,K,n,x,y,w,o);
  const ratio=n=>{const s=art.size(K,n);return s[1]/s[0]};
  const pk=()=>PLANETS[gi][0];
  const SCRAPS=['scrap_a','scrap_b','scrap_c','scrap_d'];
  /* what stands in for the castle and the balloon on each planet */
  const LAND={earth:['t_ship','t_fort','t_island'],moon:['t_moonfort','t_rocket'],mars:['t_mars','t_fort','t_ship'],jup:['t_cloudcastle','t_ship','t_island']};
  const PEAK={earth:['t_light','t_fort'],moon:['t_moonfort','t_light'],mars:['t_mars','t_light'],jup:['t_cloudcastle','t_light']};
  const SKYT={earth:['t_balloon','t_fishship'],moon:['t_saucer','t_balloon'],mars:['t_balloon','t_saucer','t_fishship'],jup:['t_fishship','t_balloon']};
  const WALLS=['serp','crates'];
  let toys=[];let last3=[],skin='',wallSkin='serp',seedW=1;
  function dress(){if(!target)return;const L0=target.kind==='balloon'?SKYT:target.cliff?PEAK:LAND,list=L0[pk()],fresh=list.filter(n=>!last3.includes(n));
    skin=pick(fresh.length?fresh:list);last3.push(skin);if(last3.length>2)last3.shift();if(wall)wallSkin=pick(WALLS);seedW=1+Math.floor(Math.random()*99);target.pop=0;target.wob=art.spring(.16,.86);serpX=serpSpot()}
  /* somewhere in the far waves, clear of the target and the whale */
  function serpSpot(){let b=.5,bd=-1;for(let i=0;i<8;i++){const x=rnd(.38,.84),d=Math.min(M&&target?Math.abs(x-M.X(target.x)/dims.w):1,...toys.filter(t=>t.D.swim&&t.D.w>=120).map(t=>Math.abs(x+.05-t.hx)*1.2));if(d>bd){bd=d;b=x}}return b}
  /* the picture's size on screen: how wide, and which point of it stands at the target's x,y */
  function tgt(){const R=target.r*M.sc,y=M.Y(target.y);if(target.kind==='balloon')return skin==='t_balloon'?{w:R*2.95,ax:.5,ay:.35,y}:skin==='t_saucer'?{w:R*3.5,ax:.5,ay:.5,y}:{w:R*3.5,ax:.47,ay:.42,y};
    const w=skin==='t_light'?R*2.5:skin==='t_rocket'?R*2.6:R*3.7;return{w,ax:.5,ay:1,y:y+(target.cliff?R*.12:sea()*.16)}}
  const sea=()=>dims.h-M.Y(0);
  /* ---------- pictures of sky and land, drawn once per planet and screen size ---------- */
  const pages={};for(const p of PLANETS){const im=new Image();im.src=`games/cannon/art/bg-${p[0]}.webp`;im.addEventListener('load',()=>{skyKey=''});pages[p[0]]=im}
  const SKYC={earth:'#74c1cf',moon:'#22275a',mars:'#dc8558',jup:'#dfa067'};
  let skyC=null,skyKey='';
  function skyLayer(W,H){const im=pages[pk()],ok=!!(im&&im.complete&&im.naturalWidth),key=pk()+'|'+W+'|'+H+'|'+dims.d+ok;if(skyC&&skyKey===key)return skyC;skyKey=key;
    skyC=skyC||document.createElement('canvas');skyC.width=Math.max(1,Math.round((W+60)*dims.d));skyC.height=Math.max(1,Math.round((H+20)*dims.d));
    const c=skyC.getContext('2d');if(!c)return skyC;c.setTransform(dims.d,0,0,dims.d,0,0);c.fillStyle=SKYC[pk()];c.fillRect(0,0,W+60,H+20);
    /* cover the page; the land's edge (77% down the picture) sits just behind the far waves; a tall narrow screen shows the middle and right of the picture, where the light is */
    if(ok){const k=Math.max((W+60)/1600,(M.Y(0)+10)/760),w=1600*k,h=1000*k;c.drawImage(im,-(w-W-60)*(W<H?.62:.5),M.Y(0)+10-760*k,w,h)}
    return skyC}
  /* ---------- the crew and the toys in the scene ----------
     Every toy can be poked, picked up and carried, and dropped into the gun: then it is the next thing to fly. */
  const TOYS={
    crab:{w:92,sea:0,eyes:[[106/260,38/170,18],[154/260,38/170,18]],r:46},
    crab2:{pic:'crab',w:78,eyes:[[106/260,38/170,18],[154/260,38/170,18]],r:42},
    gull:{w:96,eyes:[[212/286,96/190,13]],r:44,fly:true},gull2:{pic:'gull',w:74,eyes:[[212/286,96/190,13]],r:36,fly:true},
    whale:{w:200,eyes:[[82/446,140/270,21]],r:74,swim:true},snail:{w:130,eyes:[[206/260,50/200,16],[240/260,48/200,16]],r:58,swim:true},
    worm:{w:128,eyes:[[108/260,96/220,19],[152/260,96/220,19]],r:58,swim:true},jelly:{w:120,eyes:[[90/240,88/280,20],[148/240,88/280,20]],r:60,float:true},
    bottle:{w:74,r:36,swim:true},buoy:{w:62,r:38,swim:true},chest:{w:112,r:54},coco:{w:46,r:30},boot:{w:54,r:32,swim:true}};
  const CAST={earth:['whale','gull','gull2','bottle','crab','crab2','chest','buoy'],moon:['snail','crab','crab2','chest','boot','buoy'],mars:['worm','gull','crab','crab2','chest','boot'],jup:['jelly','whale','gull','crab','crab2','chest','bottle']};
  let clouds=[],clp=null,skyFace={s:art.spring(.12,.88),rot:0,t:0},serpX=.7,serpT=0,serpDizzy=0,loaded=null,ammo='a_ball',parrot={s:art.spring(.18,.8),mood:'idle',t:0,blink:0},barrelS=art.spring(.2,.8),castFor='';
  const AMMO={a_ball:{w:44},a_pie:{w:62},a_chicken:{w:78},a_melon:{w:58}};
  /* homes are in screen parts so a turned tablet keeps everybody on it */
  function castScene(){castFor=pk();loaded=null;const c=CAST[pk()];
    toys=c.map((k,i)=>{const D=TOYS[k],t={k,pic:D.pic||k,D,s:art.spring(.18,.82),x:0,y:0,hx:0,hy:0,vx:0,vy:0,ph:Math.random()*6,mood:0,open:false,seen:0,dir:Math.random()<.5?-1:1};
      if(D.fly){t.hx=rnd(.3,.9);t.hy=k==='gull'?rnd(.2,.32):rnd(.34,.48)}else if(D.float){t.hx=rnd(.5,.8);t.hy=rnd(.25,.45)}else if(D.swim)t.hx=k==='whale'||k==='snail'||k==='worm'?rnd(.55,.88):rnd(.3,.92);return t});
    clouds=[0,1,2].map(i=>({x:rnd(0,1),y:.1+i*.13+rnd(0,.05),pic:i%2?'cloud_b':'cloud_a',w:[210,150,170][i],v:rnd(.6,1.3)*(i%2?-1:1),rain:0,s:art.spring(.14,.85),dx:0,dy:0}));if(pk()==='moon')clouds.length=0;serpX=serpSpot()}
  const artU=()=>dims.w>dims.h?clamp(dims.h/580,.5,1.3):clamp(dims.w/760,.5,1.1);
  /* where each toy lives when nobody has moved it */
  function homeOf(t){const W=dims.w,u=artU(),G=M.Y(0),S=sea(),T=performance.now()/1000,m=calm()?.2:1,deckY=G+gunH()*u;
    if(t.k==='crab')return[M.X(0)+118*u+Math.sin(T*.5+t.ph)*16*u*m,deckY-24*u];if(t.k==='crab2')return[W*(W>H0()?.7:.55),dims.h-S*.4+Math.sin(T*1.3)*3];
    if(t.k==='chest')return[W*(W>H0()?.87:.82),dims.h-S*.5+Math.sin(T*1.1+1)*3];
    if(t.D.fly)return[((t.hx*W+T*22*t.dir*m)%(W+220)+W+220)%(W+220)-110,dims.h*t.hy+Math.sin(T*1.4+t.ph)*14*m];
    if(t.D.float)return[W*t.hx+Math.sin(T*.4)*30*m,dims.h*t.hy+Math.sin(T*.9)*18*m];
    const big=t.D.w>=120;return[W*t.hx+Math.sin(T*.25+t.ph)*W*.05*m,(big?G-S*.12:G+S*.42)+Math.sin(T*1.2+t.ph)*5*m]}
  const H0=()=>dims.h,gunH=()=>66;
  const toySize=t=>t.D.w*artU()*(1+t.s.x*.5);
  /* a narrow screen has no room for every toy */
  const away=t=>dims.w<dims.h&&(t.k==='buoy'||t.k==='chest'||t.k==='bottle'&&dims.w<500);
  function drawToy(t){if(t===loaded||away(t))return;const w=t.D.w*artU(),T=performance.now()/1000,sx=1+t.s.x*.5,sy=1-t.s.x*.5;let n=t.pic,rot=0,flip=false;
    const by=t.D.swim&&!t.held?Math.sin(T*1.1+t.ph)*.06:0;
    if(t.k==='chest')n=t.open?'chest_open':'chest';
    else if(t.pic==='gull'){n=t.mood>0?'gull_x':Math.sin(T*(t.held?22:7)+t.ph)>0?'gull_a':'gull_b';flip=t.dir<0}
    else if(t.pic==='crab')n=t.mood>40?'crab_dizzy':t.mood>0||t.held?'crab_up':'crab';
    else if(t.k==='whale'){n=t.mood>0||t.held?'whale_happy':'whale'}
    if(t.air)rot=t.rot||0;else rot=by+(t.held?Math.sin(T*9)*.07:0);
    pic(n,t.x,t.y,w,{rot,sx,sy,flip});
    if(t.D.eyes&&!/dizzy|_x|_happy/.test(n))for(const[ex,ey,r]of t.D.eyes){const h=w*ratio(n),k=w/art.size(K,n)[0];if(art.size(K,n)[0]<2)break;pupil(t.x+(flip?-1:1)*(ex-.5)*w*sx,t.y+(ey-.5)*h*sy,r*k,t.ph)}}
  /* eyes: the white is in the picture; the pupil looks at the last finger, and everybody blinks now and then */
  let look=[400,200];
  function pupil(x,y,r,ph=0,lid='#00000000'){const T=performance.now()/1000,bl=((T+ph*1.7)%4.2)<.13,dx=look[0]-x,dy=look[1]-y,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/60)*r*.42;
    if(bl){ctx.strokeStyle=INK;ctx.lineWidth=Math.max(2,r*.3);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-r*.8,y);ctx.lineTo(x+r*.8,y);ctx.stroke();return}
    ctx.fillStyle=INK;ctx.beginPath();ctx.arc(x+dx/d*k,y+dy/d*k,r*.52,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+dx/d*k-r*.16,y+dy/d*k-r*.18,r*.17,0,7);ctx.fill()}
  /* paper bits: scraps, drops, coins, feathers; they fall and flutter */
  const paper=art.puffs(150);
  function toss(n,names,x,y,spd,size,o={}){const u=artU();for(let i=0;i<n;i++){const a=-Math.PI*Math.random();paper.add(Object.assign({key:K,name:pick(names),x:x+rnd(-8,8),y,vx:Math.cos(a)*rnd(.3,1)*spd,vy:Math.sin(a)*rnd(.4,1)*spd-1,g:.22,drag:.97,life:rnd(46,80),size:size*u*rnd(.7,1.25),rot:rnd(0,6),vr:rnd(-.2,.2)},o))}}
  const squawk=()=>{tone(900,.09,'sawtooth',.05,0,1500);tone(1300,.14,'sawtooth',.05,.1,700)},honk=()=>{tone(330,.12,'square',.05,0,520);tone(520,.16,'square',.05,.13,300)};
  function mood(m,t=70){parrot.mood=m;parrot.t=t;parrot.s.kick(.12)}
  /* poke: every toy has its own silly answer */
  function poke(t,hard){t.s.kick(hard?.34:.22);const x=t.x,y=t.y,u=artU();
    if(t.pic==='crab'){t.mood=hard?110:38;tone(700,.05,'square',.06);tone(900,.05,'square',.06,.07);if(hard)toss(3,['star'],x,y-20*u,3,22,{g:.05})}
    else if(t.pic==='gull'){t.mood=60;t.dir=-t.dir;t.hx=((x-performance.now()/1000*22*t.dir)%(dims.w+220))/dims.w;squawk();toss(hard?7:3,['feather'],x,y,3,40,{g:.04,drag:.94,life:110})}
    else if(t.k==='whale'){t.mood=80;spouts.push({x:x-24*u,y:y-46*u,t:0});tone(120,.5,'sine',.2,0,330);noise(.5,2200,1,.12,.1,500)}
    else if(t.k==='snail'){t.mood=60;tone(220,.3,'triangle',.12,0,500);toss(4,['star'],x,y,3,20,{g:.03})}
    else if(t.k==='worm'){t.dive=1;tone(500,.3,'sine',.12,0,120);toss(6,['scrap_d','scrap_a'],x,y+20*u,4,16)}
    else if(t.k==='jelly'){boing();toss(5,['drop'],x,y+30*u,4,18)}
    else if(t.k==='chest'){t.open=!t.open;tone(t.open?300:200,.14,'triangle',.14,0,t.open?520:120);if(t.open){toss(9,['coin'],x,y-26*u,7,34);[0,2,4].forEach(i=>g.later(()=>chime(i),i*60))}}
    else if(t.k==='bottle'){plink(1.3);toss(1,['scrap_b'],x,y-10,4,34,{life:120,g:.06})}
    else if(t.k==='buoy'){[0,.16,.32].forEach(w=>tone(880,.3,'sine',.07,w))}
    else{boing();toss(3,['drop'],x,y,4,18)}}
  const spouts=[];
  /* a cloud: poke it and it rains; the sun or the Earth: poke it and it spins */
  const cloudAt=(x,y)=>clouds.find(c=>Math.abs(x-c.px)<c.w*artU()*.5&&Math.abs(y-c.py)<c.w*artU()*.27);
  const sunPos=()=>{const W=dims.w,H=dims.h,s=clamp(Math.min(W,H)*.26,84,170);return[W*(W>H?.775:.72),H*(W>H?.27:.2),s]};
  const gunAt=(x,y,k=1)=>Math.hypot(x-M.X(0),y-M.Y(0))<96*artU()*k;
  const parrotAt=()=>{const u=artU();return[M.X(0)-(dims.w>dims.h?94:52)*u,M.Y(0)+gunH()*u,(dims.w>dims.h?128:112)*u]};
  /* what is under a finger that just went down */
  function thing(x,y){if(!M)return null;const u=artU();let best=null,bd=1e9;for(const t of toys){if(t===loaded||t.air||away(t))continue;const d=Math.hypot(t.x-x,t.y-y),r=Math.max(26,t.D.r*u);if(d<r&&d<bd){bd=d;best=t}}if(best)return{t:best};
    const c=cloudAt(x,y);if(c)return{c};const[sx,sy,s]=sunPos();if(Math.hypot(x-sx,y-sy)<s*.45)return{sun:true};
    const[px,py,pw]=parrotAt();if(Math.abs(x-px)<pw*.4&&y<py&&y>py-pw*1.3)return{parrot:true};
    if(!(wall&&wallSkin==='serp')&&pk()!=='moon'&&Math.hypot(x-dims.w*serpX,y-(M.Y(0)-52*u))<48*u&&serpT>-10)return{serp:true};return null}
  function touchThing(h,x,y){if(h.t){h.t.held=true;h.dx=h.t.x-x;h.dy=h.t.y-y;h.t.s.kick(.12);sfxClick()}
    else if(h.c){h.c.s.kick(.2);h.c.rain=h.c.rain>0?0:300;h.dx=h.c.px-x;h.dy=h.c.py-y;if(h.c.rain)noise(.9,3200,.6,.06);else pop(.7)}
    else if(h.sun){skyFace.s.kick(.25);skyFace.t=70;skyFace.v=.22;[0,.09,.18].forEach((w,i)=>tone(660+i*140,.12,'triangle',.1,w))}
    else if(h.parrot){mood(pick(['cheer','shock']),60);squawk();toss(3,['feather'],x,y,3,34,{g:.04,drag:.94,life:100})}
    else if(h.serp){serpT=-90;tone(300,.35,'sine',.12,0,90);toss(8,['drop'],x,M.Y(0)-10,5,20)}}
  function dragThing(h,x,y){if(h.t){const t=h.t;t.vx=lerp(t.vx,x+h.dx-t.x,.5);t.vy=lerp(t.vy,y+h.dy-t.y,.5);t.x=x+h.dx;t.y=y+h.dy;if(Math.abs(t.vx)>1.5)t.dir=Math.sign(t.vx);h.near=gunAt(t.x,t.y)}
    else if(h.c){h.c.dx+=(x+h.dx)-h.c.px;h.c.dy+=(y+h.dy)-h.c.py}}
  function dropThing(h,moved){if(!h.t)return;const t=h.t;t.held=false;
    /* dropped into the gun: it is loaded, and the parrot is delighted */
    if(moved&&gunAt(t.x,t.y)&&(!shot||shot.done)){if(loaded){loaded.air=null;loaded.x=M.X(0)+60;loaded.y=M.Y(0)-40;loaded.vy=-6}loaded=t;barrelS.kick(.3);mood('cheer',80);squish();tone(200,.2,'sine',.2,.05,90);toss(6,SCRAPS,M.X(0),M.Y(0),4,18);return}
    if(!moved){poke(t);return}t.vx=clamp(t.vx,-16,16);t.vy=clamp(t.vy,-16,16);t.free=1}
  function stepToys(){const u=artU(),G=M.Y(0);if(castFor!==pk())castScene();
    for(const t of toys){t.s.step();if(t.mood>0)t.mood--;if(t.held||t===loaded)continue;const[hx,hy]=homeOf(t);
      if(t.dive){t.dive+=1;if(t.dive>46){t.dive=0;t.hx=rnd(.4,.9);t.x=dims.w*t.hx}}
      if(!t.seen){t.seen=1;t.x=hx;t.y=hy;continue}
      if(t.free){/* let go in the air: it tumbles down (birds and jellies just fly home), bobs up, then swims home */
        if(t.D.fly||t.D.float){t.free=0;continue}t.vy+=.5;t.x+=t.vx;t.y+=t.vy;t.vx*=.985;if(t.x<20||t.x>dims.w-20){t.vx*=-.6;t.x=clamp(t.x,20,dims.w-20)}
        const fl=Math.max(G+sea()*.12,Math.min(hy,G+sea()*.5));if(t.y>fl&&t.vy>0){t.y=fl;const big=Math.abs(t.vy)>4;if(big)splashAt(t.x,t.y,clamp(Math.abs(t.vy)/10,.5,1.1)*(t.D.w/110));t.vy*=-.35;t.vx*=.6;t.s.kick(.2);if(!big){t.free=0;/* two things together: a crab dropped by the chest opens it; near a melon it cheers */
          const c=toys.find(q=>q.k==='chest'&&!away(q)&&q!==t&&Math.hypot(q.x-t.x,q.y-t.y)<90*u);if(c&&!c.open)poke(c)}}}
      else{const k=t.D.fly?.02:.035;t.x+=clamp((hx-t.x)*k,-7,7);t.y+=clamp((hy-t.y)*k,-7,7)}}
    for(const c of clouds){c.s.step();if(!calm())c.x+=c.v*.00016;if(c.x>1.15)c.x=-.15;if(c.x<-.15)c.x=1.15;c.px=c.x*dims.w+c.dx;c.py=c.y*dims.h+c.dy;c.dx*=.995;c.dy*=.99;
      if(c.rain>0){c.rain--;if(frame%4===0)paper.add({key:K,name:'drop',x:c.px+rnd(-.38,.38)*c.w*u,y:c.py+20*u,vy:3,g:.18,life:70,size:15*u,drag:1});
        /* rain on the chest fills it; rain on a crab makes it dance */
        for(const t of toys)if(Math.abs(t.x-c.px)<c.w*u*.45&&t.y>c.py&&frame%50===0){t.s.kick(.2);if(t.pic==='crab')t.mood=38;if(t.k==='chest'&&!t.open)poke(t)}}}
    skyFace.s.step();skyFace.v=(skyFace.v||0)*.96;skyFace.rot+=(calm()?0:.0016)+skyFace.v;if(skyFace.t>0)skyFace.t--;serpT++;if(serpT===0)serpX=serpSpot();if(serpDizzy>0)serpDizzy--;
    parrot.s.step();barrelS.step();if(parrot.t>0&&--parrot.t===0)parrot.mood='idle';if(target&&target.wob){target.wob.step();target.pop=Math.min(1,(target.pop||0)+.045)}
    /* anything the shot flies through answers too (the path itself never changes) */
    if(shot&&!shot.done){const x=M.X(shot.x),y=M.Y(shot.y);for(const t of toys){if(t===shot.toy||t.held||t.hitBy===shot)continue;if(Math.hypot(t.x-x,t.y-y)<t.D.r*u+12){t.hitBy=shot;poke(t,true);if(t.pic==='gull'&&!shot.rider){shot.rider=t}}}
      for(const c of clouds)if(c.hitBy!==shot&&Math.abs(x-c.px)<c.w*u*.42&&Math.abs(y-c.py)<c.w*u*.24){c.hitBy=shot;c.s.kick(.35);c.rain=260;toss(7,['puff'],c.px,c.py,4,46,{g:0,life:46});noise(.4,1200,.6,.12)}
      const[sx,sy,s]=sunPos();if(shot.sun!==1&&Math.hypot(x-sx,y-sy)<s*.4){shot.sun=1;touchThing({sun:true});if(ammoNow()==='a_pie')skyFace.pie=200}
      if(shot.rider){shot.rider.x=x;shot.rider.y=y-26*u;shot.rider.mood=20}}
    for(let i=spouts.length-1;i>=0;i--)if(++spouts[i].t>70)spouts.splice(i,1);
    for(let i=splashes.length-1;i>=0;i--)if(++splashes[i].t>30)splashes.splice(i,1);if(skyFace.pie>0)skyFace.pie--}
  const splashes=[];
  function splashAt(x,y,k=1){splashes.push({x,y,k,t:0});toss(Math.round(6*k)+2,pk()==='earth'?['drop']:pk()==='jup'?['puff','scrap_b']:['scrap_b','scrap_d'],x,y-10,6*k+2,18)}
  const ammoNow=()=>shot&&shot.toy?'toy':shot?shot.am:ammo;
  /* bits are pieces of the target, torn from its own picture; they tumble, bounce and float; marks are where shots came down */
  let bits=[],marks=[],roll=null,shake=0,recoil=0,flash=0,wheel=0,medal=null,lvShots=0,bulls=0,splats=[],t0=performance.now();
  function clearFx(){bits=[];marks=[];roll=null;medal=null;splats=[]}
  function bump(n){if(!calm())shake=Math.max(shake,n)}
  function muzzle(){const u=artU(),r=rad(th),L=(172-recoil*26)*u;return[M.X(0)+Math.cos(r)*L,M.Y(0)-Math.sin(r)*L]}
  function onFire(){if(!M)view();recoil=1;flash=1;wheel-=.6;roll=null;shot.am=ammo;if(loaded){shot.toy=loaded;loaded.air=true;loaded=null}
    const[mx,my]=muzzle(),r=rad(th),u=artU();for(let i=0;i<8;i++){const s=rnd(1.5,5),a=-r+rnd(-.4,.4);paper.add({key:K,name:'puff',x:mx,y:my,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:-.02,drag:.94,life:rnd(34,60),size:rnd(26,56)*u,grow:.5,rot:rnd(0,6),vr:rnd(-.04,.04)})}
    toss(6,SCRAPS,mx,my,6,16);bump(4);noise(.12,1800,1,.12);mood('cheer',50);if(shot.toy){if(shot.toy.pic==='gull')squawk();else tone(400,.5,'sine',.12,.05,1100)}else if(ammo==='a_chicken')honk();
    for(const t of toys)if(!t.held&&!t.air&&Math.hypot(t.x-mx,t.y-my)<190*u)t.s.kick(.16)}
  /* a cliff is a rock column under a raised castle: wide at the bottom, about castle-wide at the top (metres) */
  const cliffHalf=y=>target.r*2.4-target.r*.9*(y/target.y);
  function inCliff(x,y){return !!target&&!!target.cliff&&y<target.y-.3&&Math.abs(x-target.x)<cliffHalf(Math.max(0,y))-.3}
  /* the target is as big as its picture: a round part for a balloon, a tall one for a castle or a ship */
  function onTarget(x,y){const T=target,r=T.r;return T.kind==='castle'?Math.hypot((x-T.x)/(1.5*r+.4),(y-T.y-1.3*r)/(1.45*r+.4))<1:Math.hypot(x-T.x,y-T.y)<r*1.25+.4}
  /* The ball's position is the exact formula at each moment. Collisions are checked every 4 ms of flight time,
     so a fast ball on a slow screen can no longer skip through the wall, the cliff or the target between frames. */
  function step(dt){if(target&&target.drift&&!target.hit)target.x=target.x0+Math.sin(frame*.012)*target.drift;
    stepRoll(dt);if(!shot||shot.done)return;if(!M)view();const s=shot,r=rad(s.th),T1=s.t+dt*1.4;let hitT=false,hitW=false,hitC=false;
    while(s.t<T1&&!hitT&&!hitW&&!hitC&&s.y>=0){s.t=Math.min(T1,s.t+.004);s.x=s.v*Math.cos(r)*s.t;s.y=s.v*Math.sin(r)*s.t-.5*grav*s.t*s.t;
      hitT=onTarget(s.x,s.y);
      hitW=!hitT&&!!wall&&Math.abs(s.x-wall.x)<.6&&s.y<wall.h;
      hitC=!hitT&&!hitW&&inCliff(s.x,s.y)}
    s.pts.push([s.x,s.y]);
    if(frame%3===0)info();
    if(hitT||hitW||hitC||s.y<0){s.done=true;if(s.y<0){s.y=0;s.x=s.v*s.v*Math.sin(2*r)/grav}trails.push(s);if(trails.length>5)trails.shift();
      const vx=s.v*Math.cos(r),vy=s.v*Math.sin(r)-grav*s.t;
      const gl=judgeGuess(s.x);if(gl&&hitT)ui.hint(gl.trim(),3500);
      if(hitT){const cy=target.y+(target.kind==='castle'?target.r*.8:0),bull=Math.hypot(s.x-target.x,s.y-cy)<1.1||Math.abs(s.x-target.x)<.7;smash(vx,vy);
        target.hit=true;learn.tried('cannon','think.plan',shots<=3,'level '+(lvl+1));shots=0;
        const n=lvShots===0?3:lvShots<=2?2:1;
        if(bull){bulls++;if(bulls===3)rewards.discover('cannon.bull','🎯','Hit three bullseyes')}
        const label=bull?(showPath?'Bullseye!':'Bullseye! No path!'):n===3?(showPath?'First shot!':'First shot! No path!'):(showPath?'You hit it!':'You hit it! No path!');
        medal={t:0,n,bull};for(let i=0;i<n;i++)g.later(()=>chime(3+i*2),250+i*220);
        const lv=lvl,cr=cv.getBoundingClientRect(),hx=cr.left+M.X(target.x),hy=cr.top+Math.max(90,M.Y(cy));
        g.later(()=>{if(lvl!==lv)return;win(stage,hx,hy,label,true);if(!showPath)addStar();learn.spot('cannon',lvl+1);lvl++;g.later(()=>{if(lvl===lv+1)newLevel()},2000)},300)}
      else{noise(.3,300,1,.2);shots++;lvShots++;mood('shock',50);
        if(hitW||hitC)bonk(s,vx,vy,hitC);else land(s,vx,vy);
        ui.hint((hitW?'Bonk! The wall is in the way. Try a higher angle.':hitC?'Bonk! The cliff is in the way. Aim higher.':`Landed at ${fmt(s.x,1)} m. The target is at ${Math.round(target.x)} m.`)+gl,4500);
        /* said out loud, in words a child can act on: short or far, and by how much */
        const d=s.x-target.x,off=Math.round(Math.abs(d));if(hitW)say('Bonk! The wall is in the way. Try a higher angle.');else if(hitC)say('Bonk! The cliff is in the way. Aim higher.');
        else{say(d<-15?'Much too short! Pull farther, or aim higher.':d<0?'A little short! A bit more power.':d>15?'Much too far! Pull back a little.':'A little too far! A bit less power.');
          floaty(stage,innerWidth/2,innerHeight*.4,`${off} m ${d<0?'short':'too far'}`)}
        /* after six misses on one target (four for a child the game has made it easier for), a closer one: struggling is not the lesson */
        if(shots>=(eas<=1?4:6)&&!target.cliff){shots=0;learn.tried('cannon','think.plan',false,'level '+(lvl+1));target.x=Math.max(12,Math.round(target.x*.75));if(target.x0!=null)target.x0=target.x;if(wall)wall.x=Math.min(wall.x,target.x*.6);
          g.later(()=>say('Here is a closer target. You can do it!'),1800)}}info()}}
  /* after a miss the ball doesn't vanish: it skips over the paper waves once or twice (this planet's own gravity) and bobs.
     This is only for the eyes; the shot (and every number shown) still lands where the formula says, marked with a buoy. */
  function land(s,vx,vy){const px=M.X(s.x),py=M.Y(0);marks.push({x:s.x});if(marks.length>5)marks.shift();splashAt(px,py+8,1.25);bump(4);thud();noise(.35,900,.8,.16,0,250);
    const ch=s.am==='a_chicken'&&!s.toy;
    if(!s.toy&&s.am==='a_melon'){burstMelon(px,py-6);return}
    if(!s.toy&&s.am==='a_pie'){splats.push({x:s.x,y:0,t:0,w:80});toss(9,['splat','scrap_b'],px,py-6,6,22);squish();crabParty(px);return}
    roll={toy:s.toy,am:s.am,x:s.x,y:0,vx:clamp(vx*(ch?.45:.25),-4,4),vy:Math.min(Math.abs(vy)*(ch?.7:.4),Math.sqrt(2*grav*(ch?4.5:1.8))),hops:0,max:ch?6:2,sq:1,spin:0,age:0};if(ch)honk()}
  /* a melon bursts into slices, and the crabs come running for a bite */
  function burstMelon(x,y){toss(5,['slice'],x,y,7,58,{life:110});toss(8,['scrap_a','scrap_c'],x,y,6,14);squish();pop(.8);crabParty(x)}
  function crabParty(x){for(const t of toys)if(t.pic==='crab'&&!t.held&&t!==loaded){t.mood=39;t.x+=(x-t.x)*.55;t.y=M.Y(0)+sea()*.2;t.s.kick(.3)}}
  function bonk(s,vx,vy,cliff){const px=M.X(s.x),py=M.Y(s.y);toss(8,cliff?['scrap_b','scrap_d']:SCRAPS,px,py,5,18);bump(5);thud();tone(140,.12,'triangle',.1,.03);
    if(!cliff&&wallSkin==='serp'){serpDizzy=150;tone(520,.4,'sine',.1,.1,180)}
    if(!s.toy&&s.am==='a_pie')splats.push({x:s.x,y:s.y,t:0,w:70});if(!s.toy&&s.am==='a_melon'){burstMelon(px,py);return}
    roll={toy:s.toy,am:s.am,x:s.x,y:s.y,vx:-Math.sign(vx||1)*clamp(Math.abs(vx)*.2,.6,2),vy:Math.max(0,vy*.2),hops:0,max:2,sq:.7,spin:0,age:0}}
  function stepRoll(dt){const B=roll;if(!B)return;const h=dt*1.4;B.age+=h;B.vy-=grav*h;B.x+=B.vx*h;B.y+=B.vy*h;B.sq*=.86;
    if(inCliff(B.x,Math.max(.1,B.y))||(wall&&Math.abs(B.x-wall.x)<.8&&B.y<wall.h&&Math.sign(wall.x-B.x)===Math.sign(B.vx))){B.vx=-B.vx*.5}
    if(B.y<=0){B.y=0;if(B.vy<-1.2&&B.hops<B.max){B.vy=-B.vy*(B.max>2?.72:.42);B.vx*=B.max>2?.9:.6;B.hops++;B.sq=.8;if(B.max>2)honk();else tone(150+B.hops*40,.07,'sine',.08);if(M)splashAt(M.X(B.x),M.Y(0)+6,.6)}
      else{B.vy=0;B.vx*=Math.pow(.15,h);if(Math.abs(B.vx)<.05)B.vx=0}}
    B.spin+=B.vx*h/.5;
    /* a toy that was the shot shakes itself and swims home */
    if(B.toy&&B.age>1.6){const t=B.toy;t.x=M.X(B.x);t.y=M.Y(B.y);t.air=null;t.mood=90;t.s.kick(.3);if(t.pic==='crab')toss(3,['star'],t.x,t.y-30,3,22,{g:.04});roll=null}}
  /* a hit: the pop-up is torn into its own pieces, and whoever was inside comes flying out */
  function smash(vx,vy){const T=tgt(),R=target.r*M.sc,x=M.X(target.x),n=skin,[aw,ah]=art.size(K,n),h=T.w*ah/aw,x0=x-T.w*T.ax,y0=T.y-h*T.ay,dir=Math.sign(vx)||1,onTop=T.y;bump(9);
    const floorAt=px=>target.cliff&&Math.abs(px-x)<R*1.5?onTop:M.Y(0)+sea()*.3,nx=4,ny=4,P=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push([(i+(i%nx?rnd(-.28,.28):0))/nx*T.w,(j+(j%ny?rnd(-.28,.28):0))/ny*h]);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=P[j*(nx+1)+i],b=P[j*(nx+1)+i+1],c=P[(j+1)*(nx+1)+i+1],d=P[(j+1)*(nx+1)+i],mx=(a[0]+b[0]+c[0]+d[0])/4,my=(a[1]+b[1]+c[1]+d[1])/4;
      bits.push({n,w:T.w,h,poly:[a,b,c,d],mx,my,x:x0+mx,y:y0+my,vx:(mx/T.w-.5)*9+dir*rnd(.5,3),vy:-rnd(2,8)-(1-my/h)*3,rot:0,vr:rnd(-.13,.13),l:1.15,floorAt})}
    const cy=T.y-h*(T.ay-.5);toss(16,SCRAPS,x,cy,10,24,{life:100});toss(6,['coin'],x,cy,8,30,{life:90});toss(6,['puff'],x,cy,5,70,{g:-.01,life:50});booms.push({x,y:cy,t:0,w:R*3.2});
    if(shot&&!shot.toy&&shot.am==='a_pie')toss(6,['splat'],x,cy,8,46,{life:100});if(shot&&!shot.toy&&shot.am==='a_melon')toss(5,['slice'],x,cy,8,54,{life:100});
    if(shot&&shot.toy){const t=shot.toy;t.x=x;t.y=cy;t.air=null;t.mood=60;t.free=1;t.vx=rnd(-4,4);t.vy=-9}
    for(const t of toys)if(!t.held&&!t.air&&t!==loaded){t.s.kick(.26);if(t.pic==='crab')t.mood=39;if(t.k==='whale')t.mood=80}
    mood('cheer',150);if(target.kind==='castle'){noise(.7,400,.5,.5,0,80,'lowpass');[0,.09,.2,.33].forEach((w,i)=>tone(110-i*12,.14,'sine',.16,w+.05,60))}else{pop(1.1);sparkle()}splashAt(x,M.Y(0)+10,target.cliff?.1:1.3)}
  const booms=[];
  /* ---------- drawing ---------- */
  /* one strip of paper waves: slides from side to side on its slider and bobs */
  function strip(n,y,w,spd,ph,sway=1){const nm=n+'_'+pk(),h=w*ratio(nm),T=calm()?0:performance.now()/1000,off=((Math.sin(T*spd+ph)*26*sway+T*6*spd*(ph>1?-1:1))%w+w)%w,by=y+Math.sin(T*1.1+ph)*3*sway;
    for(let x=-off;x<dims.w+10;x+=w-1)pic(nm,x,by,w,{ax:0,ay:.27,h})}
  /* a small paper tag, so the numbers read on any sky but stay quiet */
  function label(t,x,y,col,size=13,al='center'){ctx.font=`800 ${size}px Nunito,system-ui`;ctx.textAlign=al;ctx.textBaseline='alphabetic';const w=ctx.measureText(t).width||t.length*size*.6,x0=al==='center'?x-w/2:x;ctx.fillStyle='rgba(30,20,40,.22)';ctx.beginPath();ctx.roundRect(x0-5,y-size-1,w+13,size+9,4);ctx.fill();
    ctx.fillStyle='#FFF7E0';ctx.beginPath();ctx.roundRect(x0-7,y-size-3,w+14,size+9,4);ctx.fill();ctx.fillStyle=col;ctx.fillText(t,x,y)}
  function drawAmmo(n,x,y,rot,sx,sy,k=1){const u=artU(),w=(AMMO[n]||AMMO.a_ball).w*u*k;pic(n,x,y,w,{rot,sx,sy})}
  function drawShot(o,x,y,rot,sx,sy){if(o.toy){const t=o.toy;t.x=x;t.y=y;t.rot=rot;const w=Math.min(110,t.D.w)*artU();pic(t.pic==='gull'?'gull_x':t.pic==='crab'?'crab_dizzy':t.k==='whale'?'whale_happy':t.k,x,y,w,{rot,sx,sy})}else drawAmmo(o.am||'a_ball',x,y,rot,sx,sy)}
  function drawGun(){const cx=M.X(0),cy=M.Y(0),u=artU(),r=rad(th),back=recoil*22*u,by=cy+gunH()*u,land0=dims.w>dims.h;
    const dw=(cx+190*u)*1.06;pic('deck',cx+178*u,by-8*u,Math.max(dw,360*u),{ax:1,ay:.17});
    /* the parrot stands behind the gun and looks at your finger */
    const[px,py,pw]=parrotAt(),br=Math.sin(performance.now()/600)*.012,n='parrot_'+(parrot.mood==='idle'&&idleT>1500?'nap':parrot.mood),s=parrot.s.x;
    pic(n,px,py+4*u,pw,{ay:.97,sx:1+s-br,sy:1-s+br});if(!/nap/.test(n)&&art.size(K,n)[0]>2){const h=pw*ratio(n),big=n==='parrot_shock';pupil(px+(((big?186:188)/300)-.5)*pw*(1+s),py+4*u-(.97-(big?108:110)/400)*h*(1-s+br),(big?27:22)*pw/300,.7)}
    if(/nap/.test(n)&&frame%70===0)paper.add({key:K,name:'puff',x:px+20*u,y:py-pw*1.2,vx:.5,vy:-.8,g:0,life:80,size:14*u,grow:.2});
    /* barrel, then the wooden carriage and a wheel that rolls back with the kick */
    const bs=barrelS.x;ctx.save();ctx.translate(cx,cy);ctx.rotate(-r);
    /* what is loaded peeks out of the mouth */
    if(!shot||shot.done){const q=164*u-back;if(loaded)pic(loaded.pic==='gull'?'gull_x':loaded.pic==='crab'?'crab_up':loaded.k==='whale'?'whale_happy':loaded.k,q+16*u,-2*u,Math.min(loaded.D.w,92)*u,{rot:r*.6});else pic(ammo,q,0,AMMO[ammo].w*u*.92,{rot:r*.6})}
    pic('barrel',-back,0,(236+recoil*-14)*u,{ax:.25,ay:.5,sx:1-bs*.3,sy:1+bs*.6});ctx.restore();
    pic('carriage',cx-14*u-back*.3,by,214*u,{ay:.94});pic('wheel',cx-44*u-back*.45,by-34*u,86*u,{rot:wheel});pic('wheel',cx+44*u-back*.45,by-27*u,66*u,{rot:wheel*1.2});
    if(flash>.05){const[mx,my]=muzzle();pic('boom',mx+Math.cos(r)*22*u,my-Math.sin(r)*22*u,(90+120*flash)*u,{rot:flash*2,alpha:Math.min(1,flash*1.6)})}}
  function drawWall(){const u=artU(),x=M.X(wall.x),top=M.Y(wall.h),G=M.Y(0)+sea()*.3,T=performance.now()/1000;
    if(wallSkin==='serp'){const w=Math.max(58*u,1.5*M.sc)*1.5,seg=w*ratio('serp_neck')*.98,sw=y=>calm()?0:Math.sin(T*1.2+y*.012)*5;const hw=w*1.75;
      if(seg>4)for(let y=G;y>top+hw*.42;y-=seg)pic('serp_neck',x+sw(y),y,w,{ay:1});
      const n=serpDizzy>0?'serp_dizzy':shot&&!shot.done&&Math.abs(shot.x-wall.x)<8?'serp_shy':'serp',hy=top-hw*.12;pic(n,x+sw(top),hy,hw,{ay:0,rot:serpDizzy>0?Math.sin(T*12)*.12:Math.sin(T*.9)*.04});
      if(n==='serp'&&art.size(K,n)[0]>2)for(const e of[106,168])pupil(x+sw(top)+(e/272-.5)*hw,hy+96/250*hw*ratio(n),25*hw/272,2)}
    else{const w=Math.max(46*u,1.7*M.sc);let i=0;for(let y=G;y>top+2;y-=w*.9,i++)pic((i*7+seedW)%3?'crate':'barrelbox',x+((i*13+seedW)%5-2)*w*.025,y,w*1.1,{ay:.93});
      pic((seedW%2)?'coco':'chest',x,top+4,w*(seedW%2?.7:1.2),{ay:1})}}
  let idleT=0,ruler=null;
  function draw(){const W=dims.w,H=dims.h;view();stepToys();idleT++;const G=M.Y(0),S=sea(),u=artU(),T=performance.now()/1000;
    let sx=0,sy=0;if(shake>.3){sx=(Math.random()-.5)*shake;sy=(Math.random()-.5)*shake;shake*=.86}else shake=0;recoil*=.86;flash*=.8;if(recoil>.02)wheel+=recoil*.05;
    ctx.setTransform(dims.d,0,0,dims.d,sx*dims.d,sy*dims.d);const sk=skyLayer(W,H);try{ctx.drawImage(sk,-30,-10,W+60,H+20)}catch(e){ctx.fillStyle=SKYC[pk()];ctx.fillRect(-8,-8,W+16,H+16)}
    /* sun (the Earth, seen from the Moon) */
    {const[x,y,s]=sunPos(),q=1+skyFace.s.x*.4;if(pk()==='moon')pic('earth',x,y,s*.8*q,{rot:skyFace.rot});else{pic('sun',x,y,s*1.45*q,{rot:skyFace.rot});pic('sun_face',x,y,s*.8*q);if(skyFace.pie>0)pic('splat',x,y,s*.7);else if(skyFace.t>0){ctx.strokeStyle=INK;ctx.lineWidth=s*.03;ctx.lineCap='round';for(const d of[-1,1]){ctx.beginPath();ctx.arc(x+d*s*.13,y-s*.02,s*.07,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}}else{for(const d of[-1,1]){ctx.fillStyle='#FFFDF4';ctx.beginPath();ctx.arc(x+d*s*.13,y-s*.05,s*.075,0,7);ctx.fill();pupil(x+d*s*.13,y-s*.05,s*.075,3.1)}}}}
    /* clouds hang on strings from the top of the page */
    for(const c of clouds){const w=c.w*u,q=c.s.x;ctx.strokeStyle='rgba(90,60,40,.5)';ctx.lineWidth=1.5;for(const d of[-.22,.2]){ctx.beginPath();ctx.moveTo(c.px+d*w,-10);ctx.lineTo(c.px+d*w,c.py-w*.1);ctx.stroke()}pic(c.rain>0?'cloud_rain':c.pic,c.px,c.py,w*(1+q*.4),{sy:1-q*.6,rot:calm()?0:Math.sin(T*.8+c.w)*.03})}
    for(const t of toys)if((t.D.fly||t.D.float)&&!t.held&&!t.air)drawToy(t);
    strip('w1',G-S*.2,430*u,.35,0);
    /* the shy sea serpent, when it isn't the wall */
    if(!(wall&&wallSkin==='serp')&&pk()!=='moon'){const up=serpT<0?clamp(serpT/-14-5.4,0,1):clamp(serpT/40,0,1),x=W*serpX,y=G-S*.02+(1-up)*150*u;if(up>0){pic('serp_coil',x+96*u,y+Math.sin(T)*4,92*u,{ay:.9});pic('serp_coil',x+176*u,y+14*u+Math.sin(T+1)*4,64*u,{ay:.9});const n=serpT<60?'serp_shy':'serp',w=112*u,by=y+Math.sin(T*1.1)*4;pic(n,x,by,w,{ay:1,rot:Math.sin(T*.7)*.05});if(n==='serp'&&art.size(K,n)[0]>2)for(const e of[106,168])pupil(x+(e/272-.5)*w,by-(1-96/250)*w*ratio(n),25*w/272,5)}}
    for(const t of toys)if(t.D.swim&&t.D.w>=120&&!t.held&&!t.air){if(t.dive){const y=t.y;t.y+=Math.sin(Math.min(1,t.dive/46)*Math.PI)*130*u;drawToy(t);t.y=y}else drawToy(t)}
    for(const s of spouts){const k=Math.min(1,s.t/8)*(1-Math.max(0,s.t-50)/20);if(k>0)pic('spout',s.x,s.y,86*u,{ay:1,sy:k*(1+Math.sin(s.t*.5)*.05),sx:.6+k*.4})}
    strip('w2',G-S*.02,520*u,.5,2);
    if(target&&target.cliff){const y=M.Y(target.y),hb=target.r*2.4*M.sc,gy=G+S*.32;pic('rock_'+pk(),M.X(target.x),gy,hb*2.05,{ay:.985,h:(gy-y)*1.13})}
    if(target&&!target.hit){const t=tgt(),p=target.pop||0,e=p>=1?1:1-Math.pow(2,-9*p)*Math.cos(p*9),b=calm()||target.cliff?0:Math.sin(T*1.1+1)*.035;pic(skin,M.X(target.x),t.y+(target.kind==='balloon'?Math.sin(T*1.3)*4:Math.sin(T*1.2)*2),t.w,{ax:t.ax,ay:t.ay,sy:Math.max(.02,e),rot:b,sx:1+(target.wob?target.wob.x:0)})}
    if(wall)drawWall();
    /* torn pieces */
    for(let i=bits.length-1;i>=0;i--){const b=bits[i],fl=b.floorAt(b.x);b.vy+=.32;b.vx*=.99;b.x+=b.vx;b.y+=b.vy;b.rot+=b.vr;if(b.y>fl&&b.vy>0){b.y=fl;b.vy*=-.3;b.vx*=.6;b.vr*=.4}b.l-=.008;if(b.l<=0||b.y>H+60){bits.splice(i,1);continue}
      ctx.save();ctx.globalAlpha=Math.min(1,b.l*3);ctx.translate(b.x,b.y);ctx.rotate(b.rot);ctx.beginPath();b.poly.forEach(([x,y],j)=>j?ctx.lineTo(x-b.mx,y-b.my):ctx.moveTo(x-b.mx,y-b.my));ctx.closePath();ctx.clip();pic(b.n,-b.mx,-b.my,b.w,{ax:0,ay:0});ctx.restore()}
    for(const s of splats){s.t++;if(s.y>0)pic('splat',M.X(s.x),M.Y(s.y)+Math.min(40,s.t*.12),s.w*u)}
    /* the predicted path: a dotted line on a treasure map */
    const mz=172*u;if(showPath){const Tf=tof(),r=rad(th),n=clamp(Math.round(range()*M.sc/22),14,60);for(let i=1;i<=n;i++){const t=Tf*i/n,x=v*Math.cos(r)*t,y=v*Math.sin(r)*t-.5*grav*t*t,X=M.X(x),Y=M.Y(y);if(Math.hypot(X-M.X(0),Y-G)<mz+16||X>W+20)continue;ctx.fillStyle='rgba(20,26,48,.35)';ctx.beginPath();ctx.ellipse(X+1.5,Y+2.5,5*u,3.4*u,0,0,7);ctx.fill();ctx.fillStyle='#FFF7E0';ctx.beginPath();ctx.arc(X,Y,4.4*u,0,7);ctx.fill();ctx.fillStyle='#C23A2B';ctx.beginPath();ctx.arc(X,Y,2.7*u,0,7);ctx.fill()}
      const hx=range()/2;if(!shot||shot.done){const X=clamp(M.X(hx),70,W-60),Y=Math.max(30,M.Y(hmax())-12);if(Y<G-60*u)label(`H = ${fmt(hmax(),1)} m`,X,Y,'#9A4A0C',12);if(M.X(range())<W-20){const X2=M.X(range());ctx.strokeStyle='#C23A2B';ctx.lineWidth=6*u;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(X2-9*u,G-9*u);ctx.lineTo(X2+9*u,G+9*u);ctx.moveTo(X2+9*u,G-9*u);ctx.lineTo(X2-9*u,G+9*u);ctx.stroke()}}}
    /* where the last shots came down, and their paths as faint stitches */
    trails.forEach((s,i)=>{ctx.strokeStyle=`rgba(255,247,224,${.18+.1*i})`;ctx.lineWidth=2.5;ctx.setLineDash([7,8]);ctx.beginPath();s.pts.forEach(([x,y],j)=>j?ctx.lineTo(M.X(x),M.Y(y)):ctx.moveTo(M.X(x),M.Y(y)));ctx.stroke();ctx.setLineDash([])});
    marks.forEach((m,i)=>pic('flag',M.X(m.x),G+S*.16+Math.sin(T*1.4+i)*3,30*u,{ax:.2,ay:1,alpha:.55+.1*i,rot:Math.sin(T*1.2+i)*.1}));
    if(guessX!=null){const x=M.X(guessX);pic('flag',x,G+S*.12,66*u,{ax:.18,ay:1,rot:Math.sin(T*2)*.05});label(`${guessX} m?`,x+12*u,G-90*u,INK)}
    /* the shot in flight */
    if(shot){const s=shot;if(!s.done){const bx=M.X(s.x),by=M.Y(s.y),r2=rad(s.th),vx=s.v*Math.cos(r2),vy=s.v*Math.sin(r2)-grav*s.t,sp=Math.hypot(vx,vy),st=1+Math.min(.22,sp/170);
        ctx.fillStyle='rgba(16,26,51,.2)';const sh=clamp(1-s.y/40,.3,1);ctx.beginPath();ctx.ellipse(bx,G+S*.1,24*sh*u,7*sh*u,0,0,7);ctx.fill();
        if(frame%3===0&&Math.hypot(bx-M.X(0),by-G)>mz)paper.add({key:K,name:pick(SCRAPS),x:bx,y:by,vx:rnd(-.5,.5),vy:rnd(-.5,.5),g:.05,life:40,size:11*u,rot:rnd(0,6),vr:.1});
        if(Math.hypot(bx-M.X(0),by-G)>120*u){const k2=2.4;arrow(ctx,bx,by,bx+vx*k2,by,'rgba(194,58,43,.75)',2.5);arrow(ctx,bx,by,bx,by-vy*k2,'rgba(34,96,150,.75)',2.5);
        drawShot({toy:s.toy,am:s.am},bx,by,s.toy?frame*.16:s.am==='a_pie'?-Math.atan2(vy,vx)*.4:s.am==='a_chicken'?Math.sin(frame*.5)*.5:frame*.13,st,1/st)}
        else if(s.toy){s.toy.x=bx;s.toy.y=by}}}
    if(roll){const B=roll;drawShot(B,M.X(B.x),M.Y(B.y)-6*u+(B.y<=0?Math.sin(T*2)*3+8*u:0),B.max>2?B.spin*.5:B.spin,1+B.sq*.3,1-B.sq*.3)}
    for(const s of splashes){const k=s.t/30,q=Math.sin(Math.min(1,k*1.15)*Math.PI);if(q>0)pic(pk()==='earth'?'splash':'puff',s.x,s.y+10*u,130*s.k*u*(.7+k*.4),{ay:pk()==='earth'?1:.7,sy:q,alpha:Math.min(1,q*1.6)})}
    for(const t of toys)if(t.D.swim&&t.D.w<120&&!t.held&&!t.air&&t.k!=='chest')drawToy(t);
    strip('w3',G+S*.36,560*u,.42,1);
    for(const s of splats)if(s.y===0)pic('splat',M.X(s.x),G+S*.36,s.w*u,{sy:.55});
    if(target&&!target.hit){const t=tgt(),h=t.w*ratio(skin);label(target.kind==='balloon'?`${Math.round(target.x)} m, ${Math.round(target.y)} m up`:`${Math.round(target.x)} m`,M.X(target.x),target.kind==='balloon'?t.y+h*(1-t.ay)+18:target.cliff?t.y+22*u:G+S*.42,INK,Math.round(12+3*u))}
    drawGun();for(const t of toys)if(!t.held&&!t.air&&(t.pic==='crab'||t.k==='chest'))drawToy(t);
    /* the ruler on the edge of the page: metres, quietly */
    {const h=Math.max(20,S*.17),y=H-h;ctx.fillStyle='rgba(20,16,40,.25)';ctx.fillRect(0,y-4,W,5);ctx.fillStyle='#F1DDAE';ctx.fillRect(-10,y,W+20,h+12);ctx.fillStyle='#FFF7E0';ctx.fillRect(-10,y,W+20,2);const stp=M.sc<3?100:M.sc<6?20:M.sc<11?10:5;ctx.font=`800 12px Nunito,system-ui`;ctx.textAlign='center';ctx.fillStyle='#6B4A2A';for(let x=0;M.X(x)<W&&x<5000;x+=stp){ctx.fillRect(M.X(x)-1,y,2,6);if(M.X(x)<W-20)ctx.fillText(x+' m',M.X(x),y+h*.5+7)}}
    /* angle and speed on a tag by the gun */
    {const[px]=parrotAt();label(`${th}°  ·  ${fmt(v,1)} m/s`,M.X(0)+10*u,H-Math.max(20,S*.17)-9,'#8C2A1E',Math.round(12+3*u))}
    for(let i=booms.length-1;i>=0;i--){const b=booms[i];if(++b.t>18){booms.splice(i,1);continue}pic('boom',b.x,b.y,b.w*(.5+b.t/14),{rot:b.t*.05,alpha:1-Math.max(0,b.t-8)/10})}
    paper.draw(ctx);for(const t of toys)if(t.held)drawToy(t);
    for(const f of touch.values())if(f.data.h&&f.data.h.near){ctx.strokeStyle='#FFF7E0';ctx.lineWidth=5;ctx.setLineDash([10,8]);ctx.beginPath();ctx.arc(M.X(0),M.Y(0),92*u+Math.sin(T*8)*4,0,7);ctx.stroke();ctx.setLineDash([])}
    // stars for this level: three to win on the first shot, two in three shots, one after that
    {const left=lvShots===0?3:lvShots<=2?2:1,w=34*u;for(let i=0;i<3;i++)pic(i<left?'star':'star_off',26*u+i*w,30*u,w,{rot:Math.sin(T*1.5+i)*.08})}
    if(medal){medal.t+=1/60;for(let i=0;i<3;i++){const ti=medal.t-.25-i*.22;if(ti<0)continue;const k=Math.min(1,ti*5)*(1+.3*Math.max(0,1-ti*3));pic(i<medal.n?'star':'star_off',W/2+(i-1)*92*u,H*.3-(i===1?18*u:0),94*u*k,{rot:(i-1)*.15})}
      if(medal.bull&&medal.t>.2)pic('i_fire',W/2,H*.3+78*u,76*u,{rot:T})}}
  function resize(){dims=fitCanvas(cv)}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  lvl=learn.spot('cannon');newLevel();ui.hint('Drag anywhere to aim. Pull farther for more speed. Let go to fire!',5000);
  /* keyboard: up/down angle, left/right power, Space fires */
  g.key(e=>{const big=e.shiftKey?5:1;
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){th=clamp(th+(e.key==='ArrowUp'?big:-big),5,85);syncSl();info();tone(200+th*6,.03,'sine',.04);return true}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){v=clamp(v+(e.key==='ArrowRight'?.5:-.5)*big,5,40);syncSl();info();tone(300+v*15,.03,'sine',.04);return true}
    if(e.key===' '||e.key==='Enter'){fire();return true}const k=e.key.toLowerCase();
    if(k==='p'){stage.querySelector('#path').click();return true}if(k==='n'){stage.querySelector('#skip').click();return true}
    if(/^[1-4]$/.test(k)){setPlanet(PLANETS[+k-1][0]);return true}return false});
  let last=performance.now();g.loop(()=>{frame++;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;step(dt);draw()});
  GAMES.cannon._debug={get target(){return target},get wall(){return wall},set(a,b){th=a;v=b;syncSl();info()},fire,get shot(){return shot},grav:()=>grav,setPlanet,get lvl(){return lvl},get ease(){return eas},range,hmax,tof,origin:()=>[M.X(0),M.Y(0)],get toys(){return toys},get skin(){return skin},set skin(n){skin=n}};
}});
