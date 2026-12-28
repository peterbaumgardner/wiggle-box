/* ============================================================
   CANNON LAUNCH — projectile motion with live formulas
   ============================================================ */
defineGame('cannon',{
init(stage,g){
  const PLANETS=[['earth','🌍 Earth',9.8],['moon','🌙 Moon',1.6],['mars','🔴 Mars',3.7],['jup','🪐 Jupiter',24.8]];
  let th=45,v=20,gi=0,grav=9.8,lvl=0,target=null,wall=null,shot=null,trails=[],showPath=true,frame=0,dragA=null;
  const RED='#E8384F',BLUE='#2F6FE0',GRN='#1FA463',PUR='#9A5BFF',ORG='#FF8A2B';
  const ui=labShell(stage,{label:'Cannon range',top:`<button class="pbtn small" id="plm">🌍 Earth <span class="caret">▾</span></button><span class="sep"></span><span class="lvl" id="lv"></span>
    <button class="pbtn go small" id="fire">💥 Fire!</button><button class="pbtn small" id="guess">🚩 Guess</button><button class="pbtn small" id="path">👁️ Path: on</button><button class="pbtn small" id="skip">➜ Next</button>`,
    panel:`<div id="info"></div>`});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  const rad=d=>d*Math.PI/180;
  const range=()=>v*v*Math.sin(rad(2*th))/grav,hmax=()=>(v*Math.sin(rad(th)))**2/(2*grav),tof=()=>2*v*Math.sin(rad(th))/grav;
  function info(){const vx=v*Math.cos(rad(th)),vy=v*Math.sin(rad(th)),live=shot&&!shot.done;
    patchPanel(panel.querySelector('#info'),`<div class="fx"><span class="tag">Split the speed</span><div class="row">${V('vₓ',RED)} = ${V('v',BLUE)}·cos ${V('θ',RED)} = <span class="num">${fmt(vx,1)}</span> m/s</div><div class="row">${V('vᵧ',BLUE)} = ${V('v',BLUE)}·sin ${V('θ',RED)} = <span class="num">${fmt(vy,1)}</span> m/s</div></div>
      <div class="fx big hot"><span class="tag">It will land at</span><div class="row">${V('R',GRN)} = ${frac(V('v',BLUE)+'² · sin 2'+V('θ',RED),V('g',PUR))} = <span class="num" style="color:${GRN}">${fmt(range(),1)}</span> m</div></div>
      <div class="fx"><span class="tag">Highest point</span><div class="row">${V('H',ORG)} = ${frac('('+V('v',BLUE)+' sin '+V('θ',RED)+')²','2'+V('g',PUR))} = <span class="num" style="color:${ORG}">${fmt(hmax(),1)}</span> m</div></div>
      <div class="fx"><span class="tag">Time in the air</span><div class="row">${V('T','#1D1842')} = ${frac('2'+V('v',BLUE)+' sin '+V('θ',RED),V('g',PUR))} = <span class="num">${fmt(tof(),2)}</span> s</div></div>
      <div class="fx ${live?'hot':''}"><span class="tag">Right now</span><div class="row">${live?`${V('t','#1D1842')} = <span class="num">${fmt(shot.t,2)}</span> s &nbsp; ${V('x','#1D1842')} = <span class="num">${fmt(shot.x,1)}</span> m &nbsp; ${V('y','#1D1842')} = <span class="num">${fmt(shot.y,1)}</span> m`:'Fire to see it fly.'}</div>
        <div class="row note">${V('y','#1D1842')} = ${V('vᵧ',BLUE)}${V('t','#1D1842')} − ½${V('g',PUR)}${V('t','#1D1842')}² &nbsp;(gravity ${V('g',PUR)} = ${grav} m/s²)</div></div>`)}
  function newLevel(){shot=null;trails=[];wall=null;shots=0;lvShots=0;clearFx();const k=lvl;
    if(k<3)target={x:rint(15,45)+(k?rint(0,15):0),y:0,r:2.2,kind:'castle'};
    else if(k<6)target={x:rint(20,50),y:rint(6,20),r:2,kind:'balloon'};
    else if(k<9){target={x:rint(35,60),y:0,r:2.2,kind:'castle'};wall={x:target.x*rint(40,60)/100,h:rint(8,18)}}
    /* from level 10 the challenges change every level: a castle up on a cliff, a balloon that drifts, a balloon behind a wall */
    else{const v=(k-9)%3;
      if(v===0)target={x:rint(30,55),y:rint(6,16),r:2.2,kind:'castle',cliff:true};
      else if(v===1){const x0=rint(28,50);target={x:x0,x0,y:rint(8,18),r:2,kind:'balloon',drift:rint(4,8)}}
      else{target={x:rint(40,60),y:rint(5,12),r:2,kind:'balloon'};wall={x:target.x*rint(45,65)/100,h:target.y+rint(4,10)}}}
    if(k>=9&&k%3===0){const pl=pick(PLANETS.slice(1));setPlanet(pl[0],true)}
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
    stage.querySelector('#lv').textContent=`Level ${lvl+1}`;info()}
  function setPlanet(k,inLevel){gi=PLANETS.findIndex(p=>p[0]===k);grav=PLANETS[gi][2];stage.querySelector('#plm').innerHTML=`${PLANETS[gi][1]} <span class="caret">▾</span>`;
    /* a new planet re-makes this level's target for its gravity: Mars's far balloon can't be reached on Jupiter */
    if(target&&!shot&&!inLevel)newLevel();info()}
  stage.querySelector('#plm').addEventListener('click',e=>popMenu(e.currentTarget,`<div class="popgrid">${PLANETS.map((p,i)=>`<button class="popitem ${i===gi?'on':''}" data-pl="${p[0]}"><span class="pe">${p[1].split(' ')[0]}</span>${p[1].split(' ')[1]}<small>g = ${p[2]}</small></button>`).join('')}</div>`,b=>{setPlanet(b.dataset.pl);tone(500,.08,'triangle')}));
  function syncSl(){}
  function fire(){learn.played('cannon','think.predict');if(shot&&!shot.done)return;shot={t:0,x:0,y:0,done:false,th,v,pts:[]};noise(.6,200,.5,.5,0,60,'lowpass');tone(90,.4,'sine',.4,0,40);onFire()}
  stage.querySelector('#fire').addEventListener('click',fire);
  /* 🚩 Guess first: tap the ground where you think the ball will land, then aim and fire; the gap is measured in metres */
  let guessMode=false,guessX=null,goodGuesses=0,shots=0,eas=0;
  stage.querySelector('#guess').addEventListener('click',e=>{guessMode=!guessMode;e.currentTarget.classList.toggle('on',guessMode);tone(620,.07,'triangle');if(guessMode)ui.hint('Tap the ground where you think the ball will land.',3500)});
  function judgeGuess(x){if(guessX==null)return '';const off=Math.abs(x-guessX),g0=guessX;guessX=null;learn.tried('cannon','think.predict',off<=3);
    if(off<=3){chime(7);goodGuesses++;if(goodGuesses===3)rewards.discover('cannon.guess','🚩','Guessed where the ball would land, three times');return ` You guessed ${fmt(g0,0)} m: only ${fmt(off,1)} m off. Great guess!`}
    return ` You guessed ${fmt(g0,0)} m: ${fmt(off,1)} m ${x>g0?'short':'too far'}.`}
  stage.querySelector('#path').addEventListener('click',e=>{showPath=!showPath;e.target.textContent=`👁️ Path: ${showPath?'on':'off'}`;if(!showPath)ui.hint('Use the formula to aim. Hit it with the path hidden for a bonus star!')});
  stage.querySelector('#skip').addEventListener('click',()=>{lvl++;newLevel()});
  /* ---------- view: meters to pixels ---------- */
  let M;function view(){const W=dims.w,H=dims.h,span=Math.max(80,(target?target.x:50)+15,range()+10),sc=Math.max(1,Math.min((W-60)/span,(H-60)/Math.max(30,span*.55)));M={sc,ox:40,oy:H-34,X:x=>40+x*sc,Y:y=>H-34-y*sc,IX:px=>(px-40)/sc,IY:py=>(H-34-py)/sc}}
  /* Aim with your finger: drag anywhere. The cannon points at your finger and the farther you pull, the faster the shot. Let go to fire. A quick tap just fires. */
  fingers(cv,{down(f){f.data.x0=f.x;f.data.y0=f.y;if(guessMode&&M){f.data.guess=true;guessMode=false;stage.querySelector('#guess').classList.remove('on');guessX=clamp(Math.round(M.IX(f.x)),1,500);plink();ui.hint(`Your flag is at ${guessX} m. Now aim and fire!`,3000)}},
    move(f){if(f.data.guess)return;if(!M)view();if(!dragA&&Math.hypot(f.x-f.data.x0,f.y-f.data.y0)<12)return;dragA=true;const dx=Math.max(1,f.x-M.X(0)),dy=M.Y(0)-f.y,reach=Math.min(dims.w,dims.h*1.6)*.55;
      const nth=clamp(Math.round(Math.atan2(dy,dx)*180/Math.PI),5,85),nv=clamp(Math.round(Math.hypot(dx,dy)/reach*40*2)/2,5,40);if(nth!==th)tone(200+nth*6,.03,'sine',.04);th=nth;v=nv;info()},
    up(f){if(f.data.guess)return;if(dragA){dragA=null;fire()}else fire()}});
  /* ---------- the look: planet backdrops, cannon, castles, puffs and pieces (all drawn here, nothing loaded) ---------- */
  const INK='#1D1842',calm=()=>typeof calmMotion==='function'&&calmMotion();
  const THEME={
    earth:{sky:['#6EC1FF','#DDF3FF'],far:'#A6DE8E',near:'#6CC45E',ground:'#5DBB63',band:'#4A9F50',edge:'#3E8E45',rock:'#A07A52',rock2:'#7E5C3C',cap:'#6FCF6A',dust:'#E9DDBF',wall:'#9AA0BA',dots:'rgba(29,24,66,.45)'},
    moon:{sky:['#0E0B26','#34306A'],far:'#55547A',near:'#7A7994',ground:'#9A9AAD',band:'#84849A',edge:'#6E6E86',rock:'#8C8CA2',rock2:'#6A6A82',cap:'#B4B4C6',dust:'#D9D9E6',wall:'#A9AAC2',dots:'rgba(255,255,255,.7)'},
    mars:{sky:['#E39468','#F8D9BE'],far:'#D58A62',near:'#BE5E36',ground:'#B4532C',band:'#9A4524',edge:'#86391C',rock:'#C0653C',rock2:'#8E3E1E',cap:'#D9825A',dust:'#E8B48E',wall:'#B89A8C',dots:'rgba(29,24,66,.5)'},
    jup:{sky:['#C98B4F','#F6E0BC'],far:'#E8C89A',near:'#D9A86E',ground:'#8B5A2B',band:'#764A22',edge:'#62391A',rock:'#A8743F',rock2:'#7A5128',cap:'#E2B57A',dust:'#F0D7AE',wall:'#A99C8E',dots:'rgba(29,24,66,.5)'}};
  const th0=()=>THEME[PLANETS[gi][0]];
  /* puffs are smoke and dust (soft circles that grow and fade), bits are pieces that fall with gravity and bounce,
     marks are dents where a ball came down; all in screen pixels except marks and the rolling ball, which are metres */
  let puffs=[],bits=[],marks=[],roll=null,shake=0,recoil=0,flash=0,wheel=0,medal=null,par=0,lvShots=0,bulls=0,t0=performance.now();
  function clearFx(){puffs=[];bits=[];marks=[];roll=null;medal=null}
  function puff(x,y,n,col,spd=2,size=10,up=.3){for(let i=0;i<n&&puffs.length<90;i++){const a=Math.random()*6.28,s=Math.random()*spd;puffs.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-up,r:size*(.5+Math.random()*.6),gr:.25+Math.random()*.35,l:1,c:col})}}
  function chips(x,y,n,cols,spd=5,size=5,floor){for(let i=0;i<n&&bits.length<120;i++){const a=-Math.PI*Math.random(),s=1.5+Math.random()*spd;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,w:size*(.6+Math.random()*.8),h:size*(.6+Math.random()*.8),rot:Math.random()*6,vr:(Math.random()-.5)*.4,c:pick(cols),l:1,floor,round:Math.random()<.4})}}
  function bump(n){if(!calm())shake=Math.max(shake,n)}
  /* where the cannon's mouth is right now (for smoke and the flash) */
  function muzzle(){const u=artU(),r=rad(th),L=(58-recoil*12)*u;return[M.X(0)+Math.cos(r)*L,M.Y(0)-14*u-Math.sin(r)*L]}
  function artU(){return clamp(Math.min(dims.w,dims.h)/520,.85,1.35)}
  function onFire(){if(!M)view();recoil=1;flash=1;wheel-=.6;roll=null;const [mx,my]=muzzle(),r=rad(th);
    for(let i=0;i<9&&puffs.length<90;i++){const s=1+Math.random()*3.2,a=-r+(Math.random()-.5)*.7;puffs.push({x:mx,y:my,vx:Math.cos(a)*s,vy:Math.sin(a)*s-.2,r:5+Math.random()*5,gr:.25+Math.random()*.2,l:1,c:pick(['#FFFFFF','#EEEAF7','#DAD5EA'])})}
    bump(2.5);noise(.12,1800,1,.12)}
  /* a cliff is a rock column under a raised castle: wide at the bottom, about castle-wide at the top (metres) */
  const cliffHalf=y=>target.r*2.4-target.r*.9*(y/target.y);
  function inCliff(x,y){return !!target&&!!target.cliff&&y<target.y-.3&&Math.abs(x-target.x)<cliffHalf(Math.max(0,y))-.3}
  /* The ball's position is the exact formula at each moment. Collisions are checked every 4 ms of flight time,
     so a fast ball on a slow screen can no longer skip through the wall, the cliff or the target between frames. */
  function step(dt){if(target&&target.drift&&!target.hit)target.x=target.x0+Math.sin(frame*.012)*target.drift;
    stepRoll(dt);if(!shot||shot.done)return;if(!M)view();const s=shot,r=rad(s.th),T1=s.t+dt*1.4;let hitT=false,hitW=false,hitC=false;
    while(s.t<T1&&!hitT&&!hitW&&!hitC&&s.y>=0){s.t=Math.min(T1,s.t+.004);s.x=s.v*Math.cos(r)*s.t;s.y=s.v*Math.sin(r)*s.t-.5*grav*s.t*s.t;
      hitT=Math.hypot(s.x-target.x,s.y-(target.y+(target.kind==='castle'?target.r*.8:0)))<target.r+.6;
      hitW=!hitT&&!!wall&&Math.abs(s.x-wall.x)<.6&&s.y<wall.h;
      hitC=!hitT&&!hitW&&inCliff(s.x,s.y)}
    s.pts.push([s.x,s.y]);
    if(frame%3===0)info();
    if(hitT||hitW||hitC||s.y<0){s.done=true;if(s.y<0){s.y=0;s.x=s.v*s.v*Math.sin(2*r)/grav}trails.push(s);if(trails.length>5)trails.shift();
      const vx=s.v*Math.cos(r),vy=s.v*Math.sin(r)-grav*s.t;
      const gl=judgeGuess(s.x);if(gl&&hitT)ui.hint(gl.trim(),3500);
      if(hitT){const cy=target.y+(target.kind==='castle'?target.r*.8:0),bull=Math.hypot(s.x-target.x,s.y-cy)<1.1;smash(vx,vy);
        target.hit=true;learn.tried('cannon','think.plan',shots<=3,'level '+(lvl+1));shots=0;
        const n=lvShots===0?3:lvShots<=2?2:1;
        if(bull){bulls++;if(bulls===3)rewards.discover('cannon.bull','🎯','Hit three bullseyes')}
        const label=bull?(showPath?'Bullseye!':'Bullseye! No path!'):n===3?(showPath?'First shot!':'First shot! No path!'):(showPath?'You hit it!':'You hit it! No path!');
        medal={t:0,n,bull};for(let i=0;i<n;i++)g.later(()=>chime(3+i*2),250+i*220);
        const lv=lvl,cr=cv.getBoundingClientRect(),hx=cr.left+M.X(target.x),hy=cr.top+M.Y(cy);
        g.later(()=>{if(lvl!==lv)return;win(stage,hx,hy,label,true);if(!showPath)addStar();learn.spot('cannon',lvl+1);lvl++;g.later(()=>{if(lvl===lv+1)newLevel()},2000)},300)}
      else{noise(.3,300,1,.2);shots++;lvShots++;
        if(hitW||hitC)bonk(s,vx,vy,hitC);else land(s,vx,vy);
        ui.hint((hitW?'Bonk! The wall is in the way. Try a higher angle.':hitC?'Bonk! The cliff is in the way. Aim higher.':`Landed at ${fmt(s.x,1)} m. The target is at ${Math.round(target.x)} m.`)+gl,4500);
        /* said out loud, in words a child can act on: short or far, and by how much */
        const d=s.x-target.x,off=Math.round(Math.abs(d));if(hitW)say('Bonk! The wall is in the way. Try a higher angle.');else if(hitC)say('Bonk! The cliff is in the way. Aim higher.');
        else{say(d<-15?'Much too short! Pull farther, or aim higher.':d<0?'A little short! A bit more power.':d>15?'Much too far! Pull back a little.':'A little too far! A bit less power.');
          floaty(stage,innerWidth/2,innerHeight*.4,`${off} m ${d<0?'short':'too far'}`)}
        /* after six misses on one target (four for a child the game has made it easier for), a closer one: struggling is not the lesson */
        if(shots>=(eas<=1?4:6)&&!target.cliff){shots=0;learn.tried('cannon','think.plan',false,'level '+(lvl+1));target.x=Math.max(12,Math.round(target.x*.75));if(target.x0!=null)target.x0=target.x;if(wall)wall.x=Math.min(wall.x,target.x*.6);
          g.later(()=>say('Here is a closer target. You can do it!'),1800)}}info()}}
  /* after a miss the ball doesn't vanish: it hops once or twice and rolls to a stop. This is only for the eyes; the shot
     (and every number shown) still lands where the formula says, marked with a dent. Hops use this planet's gravity,
     so on the Moon they float and on Jupiter they snap down. */
  function land(s,vx,vy){const T=th0(),px=M.X(s.x),py=M.Y(0);marks.push({x:s.x});if(marks.length>6)marks.shift();
    puff(px,py-4,10,T.dust,2.2,9,.6);chips(px,py-2,9,[T.ground,T.band,T.rock2],4.5,5,py);bump(3);thud();
    roll={x:s.x,y:0,vx:clamp(vx*.25,-2,2),vy:Math.min(Math.abs(vy)*.38,Math.sqrt(2*grav*1.6)),hops:0,sq:1,spin:0,age:0}}
  function bonk(s,vx,vy,cliff){const T=th0(),px=M.X(s.x),py=M.Y(s.y);
    puff(px,py,7,cliff?T.dust:'#E4E1EE',1.8,7,.2);chips(px,py,10,cliff?[T.rock,T.rock2,T.cap]:[T.wall,'#7C819C','#C9CCDA'],4,5,M.Y(0));bump(4);thud();tone(140,.12,'triangle',.1,.03);
    roll={x:s.x,y:s.y,vx:-Math.sign(vx||1)*clamp(Math.abs(vx)*.2,.6,2),vy:Math.max(0,vy*.2),hops:0,sq:.7,spin:0,age:0}}
  function stepRoll(dt){const B=roll;if(!B)return;const h=dt*1.4;B.age+=h;B.vy-=grav*h;B.x+=B.vx*h;B.y+=B.vy*h;B.sq*=.86;
    if(inCliff(B.x,Math.max(.1,B.y))||(wall&&Math.abs(B.x-wall.x)<.8&&B.y<wall.h&&Math.sign(wall.x-B.x)===Math.sign(B.vx))){B.vx=-B.vx*.5}
    if(B.y<=0){B.y=0;if(B.vy<-1.2&&B.hops<2){B.vy=-B.vy*.42;B.vx*=.6;B.hops++;B.sq=.8;tone(150+B.hops*40,.07,'sine',.08);if(M)puff(M.X(B.x),M.Y(0)-3,4,th0().dust,1.2,6,.4)}
      else{B.vy=0;B.vx*=Math.pow(.15,h);if(Math.abs(B.vx)<.05)B.vx=0}}
    B.spin+=B.vx*h/.5}
  /* a hit: the castle comes apart in bricks that tumble and bounce, or the balloon bursts into scraps */
  function smash(vx,vy){const T=th0(),x=M.X(target.x),y=M.Y(target.y),R=target.r*M.sc,dir=Math.sign(vx)||1,base=y,
      floorAt=px=>target.cliff&&Math.abs(px-x)<target.r*1.5*M.sc?y:M.Y(0);bump(7);
    if(target.kind==='castle'){
      for(let row=0;row<2;row++)for(let col=0;col<3;col++){const bx=x-R+R*(col*2+1)/3,by=y-R*1.6+R*.8*(row+.5);
        bits.push({x:bx,y:by,vx:dir*(1.5+Math.random()*3)+(col-1)*1.2,vy:-3-Math.random()*4-row*1.5,w:R*.62,h:R*.74,rot:0,vr:(Math.random()-.5)*.35,c:'#E0664F',l:1,brick:true,floorAt})}
      for(const k of[-1,1])bits.push({x:x+k*R*.66,y:y-R*1.85,vx:dir*2+k*2.5,vy:-6-Math.random()*2,w:R*.6,h:R*.5,rot:0,vr:k*.25,c:'#E0664F',l:1,brick:true,floorAt});
      bits.push({x,y:y-R*2.3,vx:dir*1.2,vy:-8,w:R*.7,h:R*.3,rot:0,vr:.3,c:'#FFC83D',l:1,flag:true,floorAt});
      puff(x,base-R*.6,14,T.dust,2.6,R*.55+6,.5);chips(x,base-R,8,['#B84A36','#FFC83D',T.rock2],5,4,floorAt(x));
      noise(.7,400,.5,.5,0,80,'lowpass');[0,.09,.2,.33].forEach((w,i)=>tone(110-i*12,.14,'sine',.16,w+.05,60))}
    else{for(let i=0;i<10;i++){const a=i/10*6.28;bits.push({x:x+Math.cos(a)*R*.6,y:y+Math.sin(a)*R*.6,vx:Math.cos(a)*(3+Math.random()*3),vy:Math.sin(a)*(3+Math.random()*3)-2,w:R*.55,h:R*.25,rot:a,vr:(Math.random()-.5)*.6,c:'#FF4F7B',l:1,scrap:true,floorAt})}
      bits.push({x,y:y+R*2,vx:dir*.6,vy:0,w:2,h:R*2,rot:0,vr:.04,c:INK,l:1,string:true,floorAt});
      chips(x,y,14,['#FFC83D','#FF4F7B','#FFFFFF','#9A5BFF'],5,4,M.Y(0));pop(1.1);sparkle()}}
  /* ---------- drawing ---------- */
  /* the sky (gradient, sun or Earth, stars, Jupiter's bands) only changes with the planet and the screen size: drawn once */
  let skyC=null,skyKey='';
  function skyLayer(W,H){const key=PLANETS[gi][0]+'|'+W+'|'+H+'|'+dims.d;if(skyC&&skyKey===key)return skyC;skyKey=key;
    skyC=skyC||document.createElement('canvas');skyC.width=Math.max(1,Math.round(W*dims.d));skyC.height=Math.max(1,Math.round(H*dims.d));
    const c=skyC.getContext('2d');if(!c)return skyC;c.setTransform(dims.d,0,0,dims.d,0,0);const T=th0(),k=PLANETS[gi][0];
    const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,T.sky[0]);gr.addColorStop(1,T.sky[1]);c.fillStyle=gr;c.fillRect(0,0,W,H);
    const sx=W*.82,sy=H*.2,sr=clamp(Math.min(W,H)*.07,22,54);c.lineWidth=3;c.strokeStyle=INK;
    if(k==='earth'){c.fillStyle='rgba(255,248,200,.5)';c.beginPath();c.arc(sx,sy,sr*1.6,0,7);c.fill();c.fillStyle='#FFD34D';c.beginPath();c.arc(sx,sy,sr,0,7);c.fill();c.stroke();
      c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(sx-sr*.35,sy-sr*.35,sr*.28,0,7);c.fill()}
    else if(k==='moon'){let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;c.fillStyle='#FFFFFF';for(let i=0;i<70;i++){c.globalAlpha=.35+rnd()*.6;c.beginPath();c.arc(rnd()*W,rnd()*H*.75,rnd()*1.6+.4,0,7);c.fill()}c.globalAlpha=1;
      c.fillStyle='#3E7BEA';c.beginPath();c.arc(sx,sy,sr*.9,0,7);c.fill();c.fillStyle='#46B25A';c.beginPath();c.ellipse(sx-sr*.25,sy-sr*.1,sr*.38,sr*.25,.5,0,7);c.fill();c.beginPath();c.ellipse(sx+sr*.35,sy+sr*.35,sr*.22,sr*.16,0,0,7);c.fill();
      c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.ellipse(sx,sy-sr*.68,sr*.4,sr*.12,0,0,7);c.fill();c.beginPath();c.arc(sx,sy,sr*.9,0,7);c.stroke()}
    else if(k==='mars'){c.fillStyle='rgba(255,240,210,.45)';c.beginPath();c.arc(sx,sy,sr*1.1,0,7);c.fill();c.fillStyle='#FFF1D6';c.beginPath();c.arc(sx,sy,sr*.55,0,7);c.fill();c.stroke();
      c.fillStyle='#B9A48F';c.beginPath();c.arc(W*.3,H*.14,6,0,7);c.fill();c.lineWidth=2;c.stroke();c.beginPath();c.arc(W*.5,H*.09,4,0,7);c.fill();c.stroke()}
    else{for(let i=0;i<7;i++){c.fillStyle=i%2?'rgba(255,240,215,.35)':'rgba(150,90,40,.18)';c.beginPath();const y0=H*(.05+i*.1);c.moveTo(0,y0);for(let x=0;x<=W+20;x+=20)c.lineTo(x,y0+Math.sin(x*.012+i)*5);c.lineTo(W,y0+H*.06);for(let x=W;x>=0;x-=20)c.lineTo(x,y0+H*.06+Math.sin(x*.01+i*2)*5);c.fill()}
      c.fillStyle='#D9603B';c.beginPath();c.ellipse(sx,sy+sr*.3,sr*.9,sr*.5,0,0,7);c.fill();c.stroke();c.fillStyle='rgba(255,220,190,.6)';c.beginPath();c.ellipse(sx-sr*.15,sy+sr*.2,sr*.4,sr*.18,0,0,7);c.fill()}
    return skyC}
  /* two rows of hills that slide a little as the ball flies (the far row less), so the world has depth */
  function hills(W,G,H,T,k){const t=(performance.now()-t0)/1000;
    for(const [lay,amp,base,col,f] of [[0,H*.045,G-H*.12,T.far,.05],[1,H*.025,G-H*.045,T.near,.12]]){const off=par*f;
      ctx.fillStyle=col;ctx.strokeStyle='rgba(29,24,66,.22)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-80,G);
      if(k==='jup'){for(let x=-80;x<=W+80;x+=lay?36:48){const r=(lay?26:38)+Math.sin(x*.07+lay)*8;ctx.moveTo(x+off+r,base);ctx.arc(x+off,base,r,0,Math.PI,true)}ctx.rect(-80,base,W+160,G-base+2);ctx.fill();continue}
      for(let x=-80;x<=W+80;x+=16){const u=(x-off),s=Math.sin(u*.006+lay*2.1)+.5*Math.sin(u*.017+lay),y=base-amp*(k==='mars'?clamp(s*1.8,-1,1):s);ctx.lineTo(x,y)}
      ctx.lineTo(W+80,G);ctx.closePath();ctx.fill();ctx.stroke();
      if(lay===1&&k==='earth'){for(let x=-40;x<W+400;x+=150){const tx=x+off,s=Math.sin(x*.006+2.1)+.5*Math.sin(x*.017+1),y=base-amp*s;if(tx<-30||tx>W+30)continue;
          ctx.fillStyle='#8B5A2B';ctx.fillRect(tx-2,y-16,4,16);ctx.fillStyle='#3FA34D';ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.arc(tx,y-20,9,0,7);ctx.fill();ctx.stroke()}}
      if(lay===1&&k==='moon'){ctx.fillStyle='rgba(29,24,66,.18)';for(let x=20;x<W;x+=130){const u=x+off;ctx.beginPath();ctx.ellipse(u,base+12+(x%3)*6,14,5,0,0,7);ctx.fill()}}}
    if(k==='earth'){ctx.fillStyle='rgba(255,255,255,.92)';ctx.strokeStyle='rgba(29,24,66,.15)';ctx.lineWidth=2;
      for(let i=0;i<4;i++){const cw=W+240,x=((i*cw/4+t*(10+i*3))%cw)-120,y=H*(.1+i*.07),s=1-i*.12;ctx.beginPath();ctx.arc(x,y,18*s,0,7);ctx.arc(x+20*s,y-8*s,22*s,0,7);ctx.arc(x+44*s,y,16*s,0,7);ctx.fill()}}
    if(k==='moon'&&!calm()){ctx.fillStyle='#FFFFFF';for(let i=0;i<6;i++){ctx.globalAlpha=.4+.6*Math.abs(Math.sin(t*1.3+i*1.7));ctx.beginPath();ctx.arc(W*((i*.173+.05)%1),H*(.08+(i*.11)%.5),1.8,0,7);ctx.fill()}ctx.globalAlpha=1}
    if(k==='mars'){ctx.strokeStyle='rgba(255,230,200,.35)';ctx.lineWidth=2;for(let i=0;i<5;i++){const x=((t*40+i*W/5)%(W+100))-50,y=G-H*(.05+i*.05);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+40,y);ctx.stroke()}}}
  function label(t,x,y,col,font='900 12px Nunito'){ctx.font=font;ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.strokeText(t,x,y);ctx.fillStyle=col;ctx.fillText(t,x,y)}
  function starShape(c,r){c.beginPath();for(let i=0;i<10;i++){const rr=i%2?r*.45:r,a=-Math.PI/2+i*Math.PI/5;i?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath()}
  function drawCannon(cx,cy){const u=artU(),r=rad(th),back=recoil*12*u;
    // barrel (it slides back when it fires, then springs forward)
    ctx.save();ctx.translate(cx,cy-14*u);ctx.rotate(-r);ctx.translate(-back,0);ctx.lineWidth=3;ctx.strokeStyle=INK;
    ctx.fillStyle='#3A3470';ctx.beginPath();ctx.roundRect(-8*u,-12*u,56*u,24*u,10*u);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.roundRect(-8*u,-8*u,50*u,6*u,3*u);ctx.fill();
    ctx.fillStyle='#FFC83D';for(const bx of[6,28]){ctx.beginPath();ctx.roundRect(bx*u,-13*u,6*u,26*u,2*u);ctx.fill();ctx.stroke()}
    ctx.fillStyle='#2A2550';ctx.beginPath();ctx.roundRect(44*u,-15*u,14*u,30*u,5*u);ctx.fill();ctx.stroke();
    ctx.fillStyle='#120F2E';ctx.beginPath();ctx.ellipse(58*u,0,3*u,9*u,0,0,7);ctx.fill();
    ctx.fillStyle='#3A3470';ctx.beginPath();ctx.arc(-9*u,0,5.5*u,0,7);ctx.fill();ctx.stroke();ctx.restore();
    // wooden carriage and a big wheel that rolls back a little with the kick
    ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.fillStyle='#B5713A';ctx.beginPath();ctx.moveTo(cx-26*u,cy);ctx.lineTo(cx-14*u,cy-22*u);ctx.lineTo(cx+12*u,cy-20*u);ctx.lineTo(cx+22*u,cy);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(cx-16*u,cy-18*u,26*u,4*u);
    const wx=cx-4*u-back*.3,wy=cy-12*u,wr=13*u;ctx.fillStyle='#8B5A2B';ctx.beginPath();ctx.arc(wx,wy,wr,0,7);ctx.fill();ctx.stroke();
    ctx.lineWidth=2.5;for(let i=0;i<4;i++){const a=wheel+i*Math.PI/4;ctx.beginPath();ctx.moveTo(wx-Math.cos(a)*wr*.85,wy-Math.sin(a)*wr*.85);ctx.lineTo(wx+Math.cos(a)*wr*.85,wy+Math.sin(a)*wr*.85);ctx.stroke()}
    ctx.fillStyle='#FFC83D';ctx.beginPath();ctx.arc(wx,wy,4*u,0,7);ctx.fill();ctx.lineWidth=2;ctx.stroke();
    if(flash>.05){const [mx,my]=muzzle();ctx.save();ctx.translate(mx,my);ctx.rotate(-r);ctx.globalAlpha=Math.min(1,flash*1.4);ctx.fillStyle='#FFC83D';ctx.strokeStyle='#FF8A2B';ctx.lineWidth=3;
      ctx.translate(10*u*flash+6*u,0);starShape(ctx,(10+14*flash)*u);ctx.fill();ctx.stroke();ctx.fillStyle='#FFFFFF';starShape(ctx,(4+6*flash)*u);ctx.fill();ctx.restore();ctx.globalAlpha=1}}
  function drawCastle(x,y,R){const W2=R*2,H2=R*1.6,wave=Math.sin(frame*.12)*R*.12;ctx.lineWidth=3;ctx.strokeStyle=INK;
    ctx.fillStyle='#E0664F';ctx.fillRect(x-R,y-H2,W2,H2);ctx.strokeRect(x-R,y-H2,W2,H2);
    ctx.strokeStyle='rgba(29,24,66,.3)';ctx.lineWidth=1.5;for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(x-R,y-H2*i/3);ctx.lineTo(x+R,y-H2*i/3);ctx.stroke()}
    ctx.strokeStyle=INK;ctx.lineWidth=3;
    for(let k=-1;k<=1;k+=2){ctx.fillStyle='#D85A44';ctx.fillRect(x+k*R*.66-R*.3,y-R*2.1,R*.6,R*.5);ctx.strokeRect(x+k*R*.66-R*.3,y-R*2.1,R*.6,R*.5)}
    ctx.fillStyle='#4A2A1E';ctx.beginPath();ctx.moveTo(x-R*.32,y);ctx.lineTo(x-R*.32,y-R*.55);ctx.arc(x,y-R*.55,R*.32,Math.PI,0);ctx.lineTo(x+R*.32,y);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#FFE08A';for(const k of[-1,1]){ctx.fillRect(x+k*R*.62-R*.12,y-H2*.78,R*.24,R*.3)}
    ctx.beginPath();ctx.moveTo(x,y-H2);ctx.lineTo(x,y-R*2.6);ctx.stroke();ctx.fillStyle='#FFC83D';ctx.beginPath();ctx.moveTo(x,y-R*2.6);ctx.quadraticCurveTo(x+R*.4,y-R*2.6+wave,x+R*.75,y-R*2.38);ctx.quadraticCurveTo(x+R*.35,y-R*2.15+wave,x,y-R*2.12);ctx.closePath();ctx.fill();ctx.lineWidth=2;ctx.stroke()}
  function drawBalloon(x,y,R){const sw=Math.sin(frame*.05)*4;ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y+R*1.15);ctx.quadraticCurveTo(x+sw,y+R*2,x+sw*.5,y+R*3);ctx.stroke();
    ctx.fillStyle='#FF4F7B';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,R,R*1.15,0,0,7);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(x-R*.2,y+R*1.28);ctx.lineTo(x+R*.2,y+R*1.28);ctx.lineTo(x,y+R*1.1);ctx.closePath();ctx.fill();ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.ellipse(x-R*.38,y-R*.42,R*.2,R*.34,-.5,0,7);ctx.fill()}
  function drawBall(bx,by,ang,sx,sy,spin){const br=8*artU();ctx.save();ctx.translate(bx,by);ctx.rotate(ang);ctx.scale(sx,sy);ctx.fillStyle='#2A2550';ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,br,0,7);ctx.fill();ctx.stroke();
    ctx.rotate(spin-ang);ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.arc(-br*.35,-br*.35,br*.3,0,7);ctx.fill();ctx.restore()}
  function draw(){const W=dims.w,H=dims.h;view();const T=th0(),k=PLANETS[gi][0],G=M.Y(0);
    let sx=0,sy=0;if(shake>.3){sx=(Math.random()-.5)*shake;sy=(Math.random()-.5)*shake;shake*=.86}else shake=0;
    recoil*=.84;flash*=.78;if(recoil>.02)wheel+=recoil*.05;
    /* the hills follow the ball a little */
    const want=shot&&!shot.done?-Math.min(400,Math.max(0,M.X(shot.x)-W*.3)):0;par+=(want-par)*.05;
    ctx.setTransform(dims.d,0,0,dims.d,sx*dims.d,sy*dims.d);
    const sk=skyLayer(W,H);try{ctx.drawImage(sk,-8,-8,W+16,H+16)}catch(e){ctx.fillStyle=T.sky[0];ctx.fillRect(-8,-8,W+16,H+16)}
    hills(W,G,H,T,k);
    // ground: a top edge, a darker band and a few pebbles
    ctx.fillStyle=T.ground;ctx.fillRect(-10,G,W+20,H-G+10);ctx.fillStyle=T.band;ctx.fillRect(-10,G+14,W+20,H-G);
    ctx.fillStyle='rgba(29,24,66,.15)';for(let x=17;x<W;x+=53){ctx.beginPath();ctx.ellipse(x,G+7+(x%11)*.4,3+(x%5),2,0,0,7);ctx.fill()}
    ctx.strokeStyle=T.edge;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-10,G);ctx.lineTo(W+10,G);ctx.stroke();
    if(k==='earth'){ctx.strokeStyle='#3E8E45';ctx.lineWidth=2;for(let x=9;x<W;x+=37){ctx.beginPath();ctx.moveTo(x,G);ctx.lineTo(x-3,G-6);ctx.moveTo(x,G);ctx.lineTo(x+3,G-7);ctx.stroke()}}
    // distance ticks
    ctx.fillStyle='rgba(29,24,66,.75)';ctx.font='800 11px Nunito,system-ui';ctx.textAlign='center';const stp=M.sc<6?20:10;for(let x=0;M.X(x)<W&&x<5000;x+=stp){ctx.fillStyle='rgba(29,24,66,.75)';ctx.fillRect(M.X(x)-1,G,2,8);label(x+' m',M.X(x),G+22,INK,'800 11px Nunito,system-ui')}
    // dents where balls came down
    marks.forEach((m,i)=>{const mx=M.X(m.x);ctx.globalAlpha=.25+.12*i;ctx.fillStyle='rgba(29,24,66,.55)';ctx.beginPath();ctx.ellipse(mx,G+2,9,3.5,0,0,7);ctx.fill();ctx.globalAlpha=1});
    // predicted path
    if(showPath){ctx.fillStyle=T.dots;const Tf=tof(),r=rad(th);for(let i=0;i<=40;i++){const t=Tf*i/40,x=v*Math.cos(r)*t,y=v*Math.sin(r)*t-.5*grav*t*t;ctx.beginPath();ctx.arc(M.X(x),M.Y(y),2.5,0,7);ctx.fill()}
      ctx.strokeStyle=ORG;ctx.setLineDash([5,5]);ctx.lineWidth=1.5;const hx=range()/2;ctx.beginPath();ctx.moveTo(M.X(hx),G);ctx.lineTo(M.X(hx),M.Y(hmax()));ctx.stroke();ctx.setLineDash([]);
      label(`H = ${fmt(hmax(),1)} m`,M.X(hx),M.Y(hmax())-8,ORG);label(`R = ${fmt(range(),1)} m`,M.X(range()),G-10,GRN)}
    // old shots
    trails.forEach((s,i)=>{ctx.strokeStyle=`rgba(232,56,79,${.25+.12*i})`;ctx.lineWidth=3;ctx.beginPath();s.pts.forEach(([x,y],j)=>j?ctx.lineTo(M.X(x),M.Y(y)):ctx.moveTo(M.X(x),M.Y(y)));ctx.stroke();
      label(`${s.th}°`,M.X(s.pts[s.pts.length-1][0]),G-6,INK,'800 11px Nunito')});
    // wall: stone blocks
    if(wall){const wx=M.X(wall.x),wt=M.Y(wall.h),ww=Math.max(12,1.2*M.sc);ctx.fillStyle=T.wall;ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.fillRect(wx-ww/2,wt,ww,G-wt);
      ctx.strokeStyle='rgba(29,24,66,.3)';ctx.lineWidth=1.5;for(let y=wt+10,j=0;y<G;y+=10,j++){ctx.beginPath();ctx.moveTo(wx-ww/2,y);ctx.lineTo(wx+ww/2,y);ctx.moveTo(wx+(j%2?-1:1)*ww/4,y-10);ctx.lineTo(wx+(j%2?-1:1)*ww/4,y);ctx.stroke()}
      ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.strokeRect(wx-ww/2,wt,ww,G-wt);ctx.fillStyle=T.wall;ctx.fillRect(wx-ww/2-3,wt-5,ww+6,6);ctx.strokeRect(wx-ww/2-3,wt-5,ww+6,6)}
    // cliff: a rock column, wide at the foot, with a grassy top (the ball really stops here now)
    if(target&&target.cliff){const x=M.X(target.x),top=M.Y(target.y),hb=target.r*2.4*M.sc,ht=target.r*1.5*M.sc;ctx.fillStyle=T.rock;ctx.strokeStyle=INK;ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(x-hb,G);ctx.lineTo(x-ht-(hb-ht)*.45,top+(G-top)*.55);ctx.lineTo(x-ht-(hb-ht)*.1,top+(G-top)*.25);ctx.lineTo(x-ht,top);ctx.lineTo(x+ht,top);ctx.lineTo(x+ht+(hb-ht)*.15,top+(G-top)*.3);ctx.lineTo(x+ht+(hb-ht)*.5,top+(G-top)*.6);ctx.lineTo(x+hb,G);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle=T.rock2;ctx.lineWidth=2;for(const f of[.35,.65]){const yy=top+(G-top)*f,hw=ht+(hb-ht)*f-6;ctx.beginPath();ctx.moveTo(x-hw,yy);ctx.lineTo(x-hw*.2,yy+4);ctx.lineTo(x+hw*.5,yy-2);ctx.stroke()}
      ctx.fillStyle=T.cap;ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(x-ht-3,top-4,ht*2+6,8,4);ctx.fill();ctx.stroke()}
    if(target){const x=M.X(target.x),y=M.Y(target.y),R=target.r*M.sc;
      if(!target.hit){if(target.kind==='castle')drawCastle(x,y,R);else drawBalloon(x,y,R)}
      ctx.textAlign='center';label(target.kind==='balloon'?`(${Math.round(target.x)} m, ${Math.round(target.y)} m)`:`${Math.round(target.x)} m`,x,y-(target.kind==='balloon'?R*1.5:R*2.6+8),INK)}
    // guess flag
    if(guessX!=null){const fx=M.X(guessX),fy=G;ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx,fy-34);ctx.stroke();
      ctx.fillStyle='#FF4F5E';ctx.beginPath();ctx.moveTo(fx,fy-34);ctx.lineTo(fx+20,fy-28);ctx.lineTo(fx,fy-21);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.textAlign='center';label(`${guessX} m?`,fx,fy-40,INK)}
    // cannon, angle arc and speed
    const cx=M.X(0),cy=G,r=rad(th);drawCannon(cx,cy);
    ctx.strokeStyle=RED;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,cy-14*artU(),46*artU(),-r,0);ctx.stroke();ctx.textAlign='left';label(th+'°',cx+50*artU(),cy-16,RED,'900 13px Nunito');label(`v = ${fmt(v,1)} m/s`,cx+50*artU(),cy-34,BLUE,'900 13px Nunito');ctx.textAlign='center';
    // flying pieces, smoke and dust
    for(let i=bits.length-1;i>=0;i--){const b=bits[i],fl=b.floorAt?b.floorAt(b.x):b.floor??G;b.vy+=b.string?.15:.35;b.x+=b.vx;b.y+=b.vy;b.rot+=b.vr;
      if(b.y+b.h/2>fl&&b.vy>0){b.y=fl-b.h/2;b.vy*=-.35;b.vx*=.6;b.vr*=.5;if(Math.abs(b.vy)<1)b.vy=0}
      b.l-=b.brick||b.flag?.006:.014;if(b.l<=0||b.y>H+40){bits.splice(i,1);continue}
      ctx.save();ctx.globalAlpha=Math.min(1,b.l*2);ctx.translate(b.x,b.y);ctx.rotate(b.rot);ctx.fillStyle=b.c;ctx.strokeStyle=INK;ctx.lineWidth=b.brick||b.flag?2.5:1.5;
      if(b.round&&!b.brick){ctx.beginPath();ctx.arc(0,0,b.w/2,0,7);ctx.fill()}else{ctx.fillRect(-b.w/2,-b.h/2,b.w,b.h);if(b.brick||b.flag||b.scrap)ctx.strokeRect(-b.w/2,-b.h/2,b.w,b.h)}ctx.restore()}
    ctx.globalAlpha=1;
    // ball in flight: a shadow below, and it stretches a little with its speed
    if(shot){const s=shot;ctx.strokeStyle='rgba(29,24,66,.55)';ctx.lineWidth=2;ctx.setLineDash([2,6]);ctx.lineCap='round';ctx.beginPath();s.pts.forEach(([x,y],j)=>j?ctx.lineTo(M.X(x),M.Y(y)):ctx.moveTo(M.X(x),M.Y(y)));ctx.stroke();ctx.setLineDash([]);ctx.lineCap='butt';
      if(!s.done){const bx=M.X(s.x),by=M.Y(s.y),r2=rad(s.th),vx=s.v*Math.cos(r2),vy=s.v*Math.sin(r2)-grav*s.t,k2=2.2,sp=Math.hypot(vx,vy),st=1+Math.min(.2,sp/200);
        ctx.fillStyle='rgba(29,24,66,.18)';const sh=clamp(1-s.y/40,.3,1);ctx.beginPath();ctx.ellipse(bx,G+1,10*sh,3*sh,0,0,7);ctx.fill();
        arrow(ctx,bx,by,bx+vx*k2,by,RED,3);arrow(ctx,bx,by,bx,by-vy*k2,BLUE,3);arrow(ctx,bx,by,bx+vx*k2,by-vy*k2,INK,2);
        drawBall(bx,by,-Math.atan2(vy,vx),st,1/st,frame*.2)}
      else if(!roll&&!target.hit)drawBall(M.X(s.x),M.Y(s.y),0,1,1,0)}
    if(roll){const B=roll,bx=M.X(B.x),by=M.Y(B.y)-8*artU()*(1-B.sq*.35);drawBall(bx,by,0,1+B.sq*.4,1-B.sq*.35,B.spin)}
    for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.x+=p.vx;p.y+=p.vy;p.vx*=.93;p.vy=p.vy*.93-.03;p.r+=p.gr;p.l-=.022;if(p.l<=0){puffs.splice(i,1);continue}
      ctx.globalAlpha=p.l*.85;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}ctx.globalAlpha=1;
    // stars for this level: three to win on the first shot, two in three shots, one after that
    {const left=lvShots===0?3:lvShots<=2?2:1,u=artU();for(let i=0;i<3;i++){ctx.save();ctx.translate(18*u+i*24*u,58*u);ctx.fillStyle=i<left?'#FFC83D':'rgba(255,255,255,.35)';ctx.strokeStyle=INK;ctx.lineWidth=2.5;starShape(ctx,10*u);ctx.fill();ctx.stroke();ctx.restore()}}
    if(medal){medal.t+=1/60;const u=artU();for(let i=0;i<3;i++){const ti=medal.t-.25-i*.22;if(ti<0)continue;const sc2=Math.min(1,ti*5)*(1+.25*Math.max(0,1-ti*3));
      ctx.save();ctx.translate(W/2+(i-1)*58*u,H*.3-(i===1?14*u:0));ctx.scale(sc2,sc2);ctx.fillStyle=i<medal.n?'#FFC83D':'rgba(255,255,255,.5)';ctx.strokeStyle=INK;ctx.lineWidth=4;starShape(ctx,24*u);ctx.fill();ctx.stroke();
      if(i<medal.n){ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(-7*u,-7*u,5*u,0,7);ctx.fill()}ctx.restore()}
      if(medal.bull&&medal.t>.2){ctx.textAlign='center';label('🎯',W/2,H*.3+52*u,INK,`900 ${Math.round(30*u)}px Nunito`)}}}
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
  GAMES.cannon._debug={get target(){return target},get wall(){return wall},set(a,b){th=a;v=b;syncSl();info()},fire,get shot(){return shot},grav:()=>grav,setPlanet,get lvl(){return lvl},get ease(){return eas},range,hmax,tof};
}});
