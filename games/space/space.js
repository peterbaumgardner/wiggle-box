/* ============================================================
   SPACE ORBITS — gravity playground with planet facts, printed like a 1962 space poster
   ============================================================ */
defineGame('space',{
init(stage,g){
  const P={
    mercury:{n:'Mercury',r:5,c:['#C9C2BA','#8E857C'],f:'Mercury is the closest planet to the Sun. A year there is only 88 days!'},
    venus:{n:'Venus',r:8,c:['#FFE3A3','#D9A653'],f:'Venus is the hottest planet. It is hotter than an oven!'},
    earth:{n:'Earth',r:8.5,c:['#6FB8FF','#1F5FCC'],land:true,f:'Earth is our home. It is the only planet we know with living things!'},
    mars:{n:'Mars',r:6.5,c:['#FF9A6B','#C2452D'],f:'Mars is the red planet. Its dust is rusty, like an old nail!'},
    jupiter:{n:'Jupiter',r:17,c:['#F4D9B0','#C98B4F'],bands:true,f:'Jupiter is the biggest planet. More than a thousand Earths could fit inside!'},
    saturn:{n:'Saturn',r:14,c:['#FFF0B8','#D9B45C'],rings:true,f:'Saturn has beautiful rings made of ice and rock!'},
    uranus:{n:'Uranus',r:11,c:['#C8FFFB','#4FC3D9'],f:'Uranus spins on its side, like a ball rolling around the Sun!'},
    neptune:{n:'Neptune',r:11,c:['#8FB2FF','#2F4FD6'],f:'Neptune is the windiest planet. Its winds are super fast!'},
    moon:{n:'Moon',r:4,c:['#F2F2F2','#A0A0A8'],f:'The Moon goes around the Earth. People have walked on it!'},
    comet:{n:'Comet',r:5,c:['#FFFFFF','#BDEFFF'],comet:true,f:'Comets are big balls of ice and dust. Their tails always point away from the Sun!'},
    rock:{n:'Asteroid',r:5,c:['#B8A898','#6E6258'],lumpy:true,f:'Asteroids are space rocks. Lots of them circle the Sun between Mars and Jupiter!'}};
  const ORDER=['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'];
  const small=innerWidth<=600||innerHeight<=520,pic=(n,px)=>art.html('space',n,px),ti=n=>`<span class="ti">${pic(n,small?25:36)}</span>`;
  const tool=(a,ic,t,cls='')=>`<button class="tool ${cls}" data-a="${a}">${ti(ic)}${t}</button>`;
  stage.innerHTML=`<div class="simwrap"><div class="simarea"><canvas class="simcv" aria-label="Space"></canvas><div class="simhint" id="hint"></div></div>
    <div class="dock"><div class="drow wrap" id="tools"><button class="tool" id="planet" aria-haspopup="menu"><span class="ti pdot2"></span><span id="pname">Earth</span><span class="caret">▾</span></button>${tool('aim','i-aim','Aim')}<span class="sep"></span>${tool('system','i-system','Solar system','scene')}${tool('hole','i-hole','Black hole')}
      <button class="tool" id="sporder">${ti('i-order')}Order</button>${tool('fast','i-fast','Fast')}${tool('names','i-names','Names','on')}${tool('paths','i-paths','Paths')}${tool('see','i-see','Forces')}${tool('race','i-race','Near or far?','scene')}${tool('race2','i-size','Big or small?','scene')}${tool('clear','i-clear','Clear','scene')}
      </div></div></div>`;
  const cv=stage.querySelector('canvas'),ctx=cv.getContext('2d'),hintEl=stage.querySelector('#hint');
  const ov=fxOverlay(stage.querySelector('.simarea'));let focus=null;
  /* ---------- 🔢 Order: put the eight planets in order from the Sun, then see how far apart they really are ---------- */
  const ordEl=document.createElement('div');ordEl.className='sp-ord';ordEl.hidden=true;stage.querySelector('.simarea').appendChild(ordEl);let ordN=0;
  const ball=(k,px)=>`<span class="sp-ball">${pic(k,px||Math.round(26+P[k].r*3))}</span>`;
  /* just hard enough (learn.level('think.sort'), a staircase: up after three planets put in the right place in a row, down
     after two wrong picks in a row): the four rocky planets first, then six, then all eight. Two wrong picks for the same
     place make the right planet glow (a late, small hint). */
  let ordList=ORDER,ordMiss=0;
  function orderOpen(){ordN=0;ordMiss=0;const lv=learn.level('think.sort',2);ordList=ORDER.slice(0,[4,6,8][lv]);ordEl.hidden=false;
    ordEl.innerHTML=`<div class="sp-ord-in"><button class="back sp-ord-x" aria-label="Close">${pic('i-x',26)}</button><p class="sp-ord-t">Which planet comes next from the Sun?</p>
      <div class="sp-row"><span class="sp-sun">${pic('sun',64)}</span>${ordList.map((k,i)=>`<span class="sp-slot" data-i="${i}"></span>`).join('')}</div>
      <div class="sp-pile">${shuffle(ordList.slice()).map(k=>`<button class="sp-pick" data-k="${k}" aria-label="${P[k].n}">${ball(k)}<small>${P[k].n}</small></button>`).join('')}</div>
      <div class="sp-line" hidden></div></div>`;say('Which planet comes next from the Sun?')}
  ordEl.addEventListener('click',e=>{if(e.target.closest('.sp-ord-x')){ordEl.hidden=true;return}const b=e.target.closest('.sp-pick');if(!b||b.disabled)return;const k=b.dataset.k;
    if(k===ordList[ordN]){const slot=ordEl.querySelector(`.sp-slot[data-i="${ordN}"]`);slot.innerHTML=ball(k,(slot.clientWidth||52)*.94);slot.classList.add('on');b.disabled=true;b.classList.add('used');b.classList.remove('sp-glow');chime(ordN);say(P[k].n+'.');learn.tried('space','think.sort',true,k);ordN++;ordMiss=0;
      if(ordN===ordList.length){const line=ordEl.querySelector('.sp-line'),far=AU[ordList[ordList.length-1]],all=ordList.length===ORDER.length;line.hidden=false;line.innerHTML=`<b>Real distances</b><div class="sp-au">${ordList.map(q=>`<i style="left:${(AU[q]/far*100).toFixed(1)}%;--a:${P[q].c[0]};--b:${P[q].c[1]}" title="${P[q].n}">${pic(q,30)}</i>`).join('')}<span class="sp-au-sun">${pic('sun',34)}</span></div><small>${all?'Neptune is 30 times as far from the Sun as Earth':ordList.length===4?'The four rocky planets are the closest to the Sun':'Two more planets live even farther out'}</small>`;
        const r=ordEl.getBoundingClientRect();win(stage,r.left+r.width/2,r.top+60,pic('sun',56)+pic('saturn',56),true);
        if(all)rewards.discover('space.order','🔢','Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune: the planets in order from the Sun.');
        else g.later(()=>say(ordList.length===4?'Those are the four rocky planets, closest to the Sun!':'Six planets in order! Two more live farther out.'),900)}}
    else{shakeEl(b);boing();learn.tried('space','think.sort',false,k);ordMiss++;floaty(stage,center(b).x,center(b).y-40,ordN?'Farther out? Closer in?':'The closest one is small and grey');
      if(ordMiss>=2)ordEl.querySelector(`.sp-pick[data-k="${ordList[ordN]}"]`)?.classList.add('sp-glow')}});
  stage.querySelector('#sporder').addEventListener('click',()=>{tone(600,.08,'triangle');orderOpen()});
  const AU={mercury:0.39,venus:0.72,earth:1,mars:1.52,jupiter:5.2,saturn:9.6,uranus:19.2,neptune:30.1};
  function ovUpdate(){const b=focus&&bodies.includes(focus)&&!focus.parent?focus:bodies.find(x=>x.kind==='earth'&&!x.parent);const GM=gm(),U=(Math.min(W,H)/2-26*S)*(.2+.8*2/7);  /* Earth's orbit radius in the solar system layout = 1 */
    if(!b){ov.set(`<div class="fx hot"><span class="tag">Gravity</span><div class="row">${V('F','#E8384F')} = ${V('G','#1D1842')}${frac(V('M','#FF8A2B')+V('m','#2F6FE0'),V('r','#1FA463')+'²')}</div><div class="row note">Twice as far away, only a quarter of the pull.</div></div>`);return}
    const r=Math.hypot(b.x-cx,b.y-cy),v=Math.hypot(b.vx,b.vy),a=1/(2/r-v*v/GM);const bound=a>0,T=bound?2*Math.PI*Math.sqrt(a*a*a/GM):Infinity;
    ov.set(`<div class="fx hot"><span class="tag">${b.p.n}</span><div class="row">${V('r','#1FA463')} = <span class="num" style="color:#1FA463">${fmt(r/U,2)}</span> &nbsp;${V('v','#2F6FE0')} = <span class="num" style="color:#2F6FE0">${fmt(v/U,2)}</span></div>
        <div class="row note">distance and speed here (1 = Earth's orbit)${AU[b.kind]?`. Real ${b.p.n} is <b>${AU[b.kind]}</b> times as far as Earth. The sandbox squeezes space so everything fits!`:''}</div></div>
      <div class="fx"><span class="tag">Pull of the ${hole?'black hole':'Sun'}</span><div class="row">${V('F','#E8384F')} = ${V('G','#1D1842')}${frac(V('M','#FF8A2B')+V('m','#2F6FE0'),V('r','#1FA463')+'²')}</div><div class="row">${frac('1',fmt(r/U,2)+'²')} = <span class="num" style="color:#E8384F">${fmt((U/r)**2,2)}</span> × Earth's pull</div></div>
      <div class="fx"><span class="tag">Kepler's 3rd law</span><div class="row">${V('T','#9A5BFF')}² ∝ ${V('a','#1FA463')}³</div>${bound?`<div class="row">one trip: <span class="num" style="color:#9A5BFF">${fmt(T,1)}</span> s &nbsp; ${V('T','#9A5BFF')}²÷${V('a','#1FA463')}³ = <span class="num">${fmt(T*T/(a/U)**3,1)}</span></div><div class="row note">That last number is the same for every planet!</div>`:'<div class="row"><b>Escaping!</b> Too fast to stay in orbit.</div>'}</div>
      <div class="fx"><span class="tag">Circle orbit speed</span><div class="row">${V('v','#2F6FE0')} = √${frac(V('G','#1D1842')+V('M','#FF8A2B'),V('r','#1FA463'))}</div></div>`)}
  const hint=makeHint(hintEl);
  let dims=fitCanvas(cv),W=dims.w,H=dims.h,cx=W/2,cy=H/2,S=Math.min(W,H)/600,GM=0;
  let pick_='earth',hole=false,fast=false,names=true,paths=true,frame=0;
  /* 🎯 Aim (on by default for children under 6): drag out a line from where the planet starts; dots show its whole trip
     before letting go (green: it stays in orbit, red: it falls into the Sun), it can never be thrown out of the sky, and
     a throw close to the right speed snaps to a perfect circle. Off, a swipe flicks the planet at any speed. */
  let aimMode=players.youngest()<6,snaps=0;
  const bodies=[];
  /* ---------- the poster: ink colours of this print run, the still layer, and who lives here ----------
     Every visit is printed in one of four night inks. The still layer (sky discs, orbit rings, moon, paper grain) is
     drawn once per size to its own canvas; everything that moves is a picture from the atlas. */
  const INKS=pick([['#3b1f3c','#482747','#583153','#6c3f60'],['#172b52','#1b3560','#22426f','#2c5380'],['#173f33','#1c4b3b','#245a46','#2e6d53'],...Array(4).fill(['#0f3b49','#134754','#185561','#1f6670'])]);
  const CREAM='#f8ebcb',TOMATO='#e5482d',MUSTARD='#f2ae2e',NIGHT='#0a1f29',calm=calmMotion();
  /* how big each planet is drawn, when an orbit of Neptune's size is 295 px: true order of sizes, big enough for a face.
     b.r (the size the physics uses) stays small, so orbits and the near-Sun rules are unchanged */
  const SHOW={mercury:16,venus:24,earth:26,mars:20.5,jupiter:48,saturn:34,uranus:30,neptune:29,moon:10,comet:20,rock:19};
  const orbMax=()=>Math.min(W,H)/2-26*S;
  const Rof=b=>SHOW[b.kind]*orbMax()/295*(b.solar||b.parent?1:1.25)*b.big;
  const puffs=art.puffs(200),still=document.createElement('canvas'),moonPic=new Image(),grainPic=new Image();
  for(const [im,n] of [[moonPic,'moon'],[grainPic,'grain']]){im.addEventListener('load',()=>{if(g.alive)bake()});im.src=`games/space/art/bg-${n}.webp`}
  const sun={sq:art.spring(.16,.84),joy:0,eat:0,blink:0};
  let toys=[],moonBox=null,U=1,touchX=0,touchY=0,touchT=-9999,shoot=null;
  const old=id=>toys.find(t=>t.id===id);
  /* who is on the poster and where. Things on the sides of the solar system on a wide screen, above and below it on a tall one */
  const seats=shuffle(['ufo1','ufo2','ufo3']),starMix=shuffle(['st1','st2','st3','st5','st1','st2','st5']);
  function place(){const wide=W>H*1.2,m=orbMax(),prev=toys;toys=[];
    U=wide?clamp(Math.min((W/2-m-20)/300,H/560),.34,1.5):clamp(Math.min(W/420,(H/2-m*.84)/150),.5,1.7);const u=U;
    const add=(id,x,y,w,o={})=>{const q=prev.find(t=>t.id===id),t=Object.assign(q||{id,sq:art.spring(.15,.84),mood:'idle',t:Math.random()*99,moodT:0,rot:0},{hx:x,hy:y,w,r:w*.42},o);if(!t.held){t.x=x;t.y=y;t.fly=null}toys.push(t)};
    if(wide){const side=W/2-m;moonBox={w:700*u,x:W-215*u,y:H-196*u};
      /* poster stars */
      [[.1,.1,96],[.42,.36,60],[.2,.88,64],[.72,.12,52],[.9,.62,56]].forEach(([a,b,w],i)=>add('star'+i,side*a+10,H*b,w*u,{star:starMix[i]}));
      [[.95,.09,60]].forEach(([a,b,w],i)=>add('star'+(i+5),W-side*a,H*b,w*u,{star:starMix[i+5]}));
      add('bear',W-side*.26,H*.43,160*u,{flat:1});
      add('sat',W-side*.76,H*.345,132*u);
      add(seats[0],side*.62,H*.2,168*u,{drag:1,ufo:1});add(seats[1],W-side*.4,H*.17,178*u,{drag:1,ufo:1});add(seats[2],side*.74,H*.8,142*u,{drag:1,ufo:1});
      add('dog',side*.36,H*.54,205*u,{drag:1})}
    else{moonBox={w:Math.max(W*1.25,600*u),x:W*.62,y:H-118*u-30};
      [[.5,.045,44],[.07,.3,40],[.94,.27,46],[.06,.72,44]].forEach(([a,b,w],i)=>add('star'+i,W*a,H*b,w*u,{star:starMix[i]}));
      add(seats[0],W*.17,92*u,122*u,{drag:1,ufo:1});add(seats[1],W*.83,96*u,126*u,{drag:1,ufo:1});
      if(H/2-m>190*u)add(seats[2],W*.5,(H/2-m)*.62,110*u,{drag:1,ufo:1});
      add('dog',W*.15,H-98*u-26,124*u,{drag:1})}
    /* the moon base, standing on the round edge of the moon */
    const M=moonBox,top=dx=>{const q=clamp(dx*u/(M.w/2),-1,1);return M.y+M.w*.385*(1-Math.sqrt(1-q*q*.985))+6*u},B=(id,dx,dy,w,o)=>add(id,M.x+dx*u,top(dx)+dy*u,w*u,{ay:1,...o});
    if(wide){B('dish',-128,14,92);B('dome',-28,18,148);B('rocket',96,34,98);B('rover',34,74,112);B('cow',-196,58,112);B('worm',-74,116,76);B('worm2',140,136,70)}
    else{B('dish',-62,14,64);B('dome',10,16,104);B('rocket',94,24,70);B('rover',62,66,80);B('cow',-108,40,82);B('worm',-22,76,56)}
    toys.sort((a,b)=>(a.drag?1:0)-(b.drag?1:0))}
  function bake(){const d=dims.d;if(!W||!H)return;still.width=Math.max(1,Math.round(W*d));still.height=Math.max(1,Math.round(H*d));const c=still.getContext('2d');if(!c)return;c.setTransform(d,0,0,d,0,0);const m=orbMax();
    const disc=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
    c.fillStyle=INKS[0];c.fillRect(0,0,W,H);disc(cx,cy,m*1.62,INKS[1]);disc(cx,cy,m*1.09,INKS[2]);disc(cx,cy,m*.6,INKS[3]);
    /* a flight path in three inks sweeping up behind everything */
    c.lineCap='butt';[[TOMATO,0],[MUSTARD,15],[CREAM,30]].forEach(([f,o],i)=>{c.strokeStyle=f;c.globalAlpha=.9;c.lineWidth=(i===2?4:10)*U;c.beginPath();c.arc(-W*.1,H*1.55,Math.hypot(W*.62,H*1.12)+o*U,-Math.PI*.5,-.1);c.stroke()});c.globalAlpha=1;disc(cx,cy,m*1.09,INKS[2]);disc(cx,cy,m*.6,INKS[3]);
    /* where each planet's road round the Sun runs */
    c.lineWidth=1.6;ORDER.forEach((k,i)=>{const RF={mercury:.387*.45,venus:.723*.45,earth:.45,mars:1.524*.45,jupiter:.76,saturn:.84,uranus:.92,neptune:1};c.strokeStyle=CREAM;c.globalAlpha=.34;c.setLineDash(i%2?[7,7]:[]);c.beginPath();c.arc(cx,cy,Math.max(m*RF[k],sunR()+P[k].r*S+14+i*16*S),0,7);c.stroke()});c.setLineDash([]);
    let q=7;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<W*H/5200;i++){c.globalAlpha=.35+rnd()*.55;disc(rnd()*W,rnd()*H,.7+rnd()*1.7,rnd()<.2?MUSTARD:CREAM)}c.globalAlpha=1;
    if(moonPic.naturalWidth&&moonBox)c.drawImage(moonPic,moonBox.x-moonBox.w/2,moonBox.y-moonBox.w*.036,moonBox.w,moonBox.w*420/1040);
    if(moonBox&&moonBox.y+moonBox.w*.36<H){c.fillStyle='#d8c99e';c.fillRect(moonBox.x-moonBox.w/2,moonBox.y+moonBox.w*.36,moonBox.w,H)}
    if(grainPic.naturalWidth){const pt=c.createPattern(grainPic,'repeat');if(pt){c.fillStyle=pt;c.fillRect(0,0,W,H)}}}

  function setup(){W=dims.w;H=dims.h;cx=W/2;cy=H/2;S=clamp(Math.min(W,H)/560,.6,1.8);const R0=Math.min(W,H)*.32,T0=7,v0=2*Math.PI*R0/T0;GM=v0*v0*R0;
    place();bake()}
  const sunR=()=>(hole?18:30)*S,gm=()=>GM*(hole?2.2:1);
  setup();
  function add(kind,x,y,vx,vy){learn.played('space','think.cause');const p=P[kind];const b={kind,p,x,y,vx,vy,r:p.r*S*1.25,trail:[],born:frame,ang:Math.random()*6,z:1,wake:Math.random()<.6?300+Math.random()*900:0,big:1,sq:art.spring(.2,.8)};if(bodies.length>=16){const j=bodies.findIndex(o=>!o.solar&&o.kind!=='moon');if(j<0)return b;bodies.splice(j,1)}bodies.push(b);   /* the 17th thing replaces the oldest added one, never a real planet */if(kind!=='moon')focus=b;return b}
  /* the throw in Aim mode: the drag sets the speed and way, capped below the speed that escapes (so it always comes
     back round), and snapped to a circle when it is close to the circle speed and nearly sideways */
  function aimVel(x,y,dx,dy){let vx=dx*2.4,vy=dy*2.4;const rx=x-cx,ry=y-cy,r=Math.hypot(rx,ry)||1,g2=gm(),vc=Math.sqrt(g2/r),vmax=.9*Math.SQRT2*vc,v=Math.hypot(vx,vy)||1;
    if(v>vmax){vx*=vmax/v;vy*=vmax/v}const tx=-ry/r,ty=rx/r,vt=vx*tx+vy*ty,vr=(vx*rx+vy*ry)/r,sp=Math.hypot(vx,vy);
    if(Math.abs(sp/vc-1)<.15&&Math.abs(vr)<.25*sp){const sg=Math.sign(vt)||1;return{vx:tx*vc*sg,vy:ty*vc*sg,snap:true}}return{vx,vy,snap:false}}
  function circular(x,y,dir=1){const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)||1,v=Math.sqrt(gm()/d);return[-dy/d*v*dir,dx/d*v*dir]}
  function solar(){bodies.length=0;const m=Math.min(W,H)/2-26*S;
    /* the four inner planets sit at their true distances compared with Earth (so Mercury really goes round about 4 times a year);
       the giants are squeezed in beyond them to fit the screen */
    const RF={mercury:.387*.45,venus:.723*.45,earth:.45,mars:1.524*.45,jupiter:.76,saturn:.84,uranus:.92,neptune:1};
    /* on a small screen the inner orbits never sit inside the Sun: each keeps a clear gap, in order */
    const a0=Math.random()*6.28;ORDER.forEach((k,i)=>{const R=Math.max(m*(RF[k]??(.2+.8*(i/7))),sunR()+P[k].r*S+14+i*16*S),a=a0+[0,2.2,4.3,.9,3.3,5.2,1.7,6.0][i]+(Math.random()-.5)*.5,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;const[vx,vy]=circular(x,y);const b=add(k,x,y,vx,vy);b.solar=true;b.r=P[k].r*S;
      if(k==='earth'){const mo=add('moon',x,y,0,0);mo.parent=b;mo.ma=0;mo.r=P.moon.r*S*.8}});
    hint('Planets close to the Sun go around faster!',5000);say('The solar system! Planets close to the Sun go around faster.')}
  const fact=(b,x,y)=>{say(b.f);if(b.n&&b.f)rewards.discover('space.'+b.n,'🪐',b.f);const r=cv.getBoundingClientRect();floaty(stage,r.left+x,r.top+y-30,b.n);tone(700,.1,'triangle');tone(1050,.14,'triangle',.15,.08)};

  /* ---------- input ---------- */
  const aims=new Set();
  const fm=fingers(cv,{
    down(f){touchX=f.x;touchY=f.y;touchT=frame;const hit=bodies.slice().reverse().find(b=>Math.hypot(b.x-f.x,b.y-f.y)<Math.max(Rof(b)+6,22));
      if(hit){hit.wake=1200;hit.show=150;hit.mood='joy';hit.moodT=frame;hit.sq.kick(.16);fact(hit.p,hit.x,hit.y);hit.flash=40;focus=hit;f.data.done=true;return}
      if(Math.hypot(f.x-cx,f.y-cy)<sunR()*1.2+6){sun.sq.kick(.14);sun.joy=90;for(let k=0;k<5;k++)puffs.add({key:'space',name:'st5',x:cx,y:cy,vx:Math.cos(k*1.26)*5*S,vy:Math.sin(k*1.26)*5*S,size:34*S,vr:.1,life:50});if(hole){say('A black hole pulls so hard that not even light can escape!')}else{say('The Sun is a star! It gives us light and keeps us warm.')}tone(300,.3,'sine',.2,0,600);f.data.done=true;return}
      const to=toyAt(f.x,f.y);if(to){f.data.done=true;if(to.drag){f.data.toy=to;to.held=f;to.dx=to.x-f.x;to.dy=to.y-f.y;to.sq.kick(.1);pop(.8)}else poke(to);return}
      aims.add(f);f.data.t=performance.now()},
    move(f){touchX=f.x;touchY=f.y;touchT=frame;const t=f.data.toy;if(t){if(t.fly)t.fly=null;t.x=f.x+t.dx;t.y=f.y+t.dy}},
    up(f){aims.delete(f);if(f.data.toy){dropToy(f.data.toy,f);return}if(f.data.done)return;const dx=f.x-f.sx,dy=f.y-f.sy,d=Math.hypot(dx,dy);let vx,vy;
      let snap=false;
      if(d<14){[vx,vy]=circular(f.sx,f.sy)}else if(aimMode){const a=aimVel(f.sx,f.sy,dx,dy);vx=a.vx;vy=a.vy;snap=a.snap}else{vx=dx*2.4;vy=dy*2.4}
      add(pick_,f.sx,f.sy,vx,vy);noise(.3,900,.6,.12,0,2500);tone(400,.25,'sine',.1,0,900);
      if(snap){tone(1047,.18,'triangle',.1,.15);tone(1319,.25,'triangle',.08,.28);if(snaps++<3)say('A perfect circle orbit!')}
      if(d<14)tone(800,.1,'triangle',.08,.2)}});

  /* ---------- UI ---------- */
  function syncOpts(){const p=P[pick_],d=stage.querySelector('#planet .pdot2');if(d)d.innerHTML=pic(pick_,small?28:38);const n=stage.querySelector('#pname');if(n)n.textContent=p.n}
  function planetMenu(btn){popMenu(btn,`<div class="popgrid">${Object.entries(P).map(([k,p])=>`<button class="popitem ${k===pick_?'on':''}" data-p="${k}"><span class="pe">${pic(k,56)}</span>${p.n}</button>`).join('')}</div>`,b=>{pick_=b.dataset.p;syncOpts();hint('Tap the sky to put '+(P[pick_].comet||P[pick_].lumpy?'it':P[pick_].n)+' in orbit. Swipe to throw it!',2600,true)})}
  stage.querySelector('#tools').addEventListener('click',e=>{const b=e.target.closest('.tool');if(!b)return;if(b.id==='planet'){planetMenu(b);return}const a=b.dataset.a;
    if(a!=='see'&&a!=='fast'&&a!=='names'&&a!=='paths'&&a!=='hole'&&a!=='aim')raceStop();
    if(a==='system')solar();
    if(a==='see'){see=!see;b.classList.toggle('on',see);if(see)say('The red arrow is the pull of the Sun. The blue arrow is where the planet is going.')}
    if(a==='race')raceStart('near');if(a==='race2')raceStart('size');
    if(a==='aim'){aimMode=!aimMode;b.classList.toggle('on',aimMode);say(aimMode?'Aim! Drag a line and the dots show where it goes.':'Flick! Swipe fast to throw.')}
    if(a==='hole'){hole=!hole;b.classList.toggle('on',hole);if(hole){say('A black hole! It pulls really hard.');hint('A black hole! Get too close and it swallows you.')}else say('The Sun is back!');tone(hole?120:500,.6,'sine',.2,0,hole?40:900)}
    if(a==='fast'){fast=!fast;b.classList.toggle('on',fast);say(fast?'Faster!':'Normal speed.')}
    if(a==='names'){names=!names;b.classList.toggle('on',names)}
    if(a==='paths'){paths=!paths;b.classList.toggle('on',paths);bodies.forEach(x=>x.trail.length=0)}
    if(a==='clear'){for(const b of bodies)puffs.add({key:'space',name:'puff',x:b.x,y:b.y,size:Rof(b)*2,grow:.6,life:34});bodies.length=0;say('All clear!')}
    tone(520,.08,'triangle')});
  stage.querySelector('[data-a=paths]').classList.add('on');stage.querySelector('[data-a=aim]').classList.toggle('on',aimMode);
  syncOpts();

  /* ---------- physics ---------- */
  function step(dt){
    const g2=gm(),sr=sunR();
    for(let i=bodies.length-1;i>=0;i--){const b=bodies[i];
      if(b.hold)continue;if(b.parent){if(!bodies.includes(b.parent)){b.parent=null;continue}b.ma+=dt*2.4;const R=Rof(b.parent)+13*S;b.x=b.parent.x+Math.cos(b.ma)*R;b.y=b.parent.y+Math.sin(b.ma)*R;b.vx=b.parent.vx;b.vy=b.parent.vy;continue}
      const dx=cx-b.x,dy=cy-b.y,d2=dx*dx+dy*dy+25,d=Math.sqrt(d2),a=g2/d2;b.vx+=dx/d*a*dt;b.vy+=dy/d*a*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.ang+=dt*1.5;
      if(d<sr+b.r*.4){bodies.splice(i,1);const r=cv.getBoundingClientRect();burst(r.left+b.x,r.top+b.y,18,hole?['#7cc9b8','#e5482d','#f8ebcb']:['#f2ae2e','#e5482d','#f8ebcb'],6);sun.eat=70;sun.sq.kick(.22);puffs.add({key:'space',name:'boom',x:b.x,y:b.y,size:70*S,grow:2,vr:.05,life:26});
        noise(.4,hole?150:1500,.5,.2,0,hole?60:300);if(hole)say('Gulp! The black hole ate it!');else if(Math.random()<.5)say('Too hot! It fell into the Sun.');continue}
      if(Math.hypot(b.x-cx,b.y-cy)>Math.max(W,H)*2.5){bodies.splice(i,1);say('Bye bye! Off into deep space!');continue}
    }
  }

  /* ---------- toys: the dog in her pod, three saucers, the moon base, poster stars ---------- */
  const spr=(n,x,y,w,o)=>art.draw(ctx,'space',n,x,y,w,o),ratio=n=>{const z=art.size('space',n);return z[1]/z[0]};
  const picOf=t=>t.id==='dog'?'dog-'+(t.mood==='idle'&&(frame+t.t*9|0)%210<9?'blink':t.mood):t.ufo?t.id+'-'+(t.mood==='joy'?'joy':'idle'):t.star||(t.id==='dome'?(t.on?'dome-on':'dome'):t.id==='cow'?(t.mood==='joy'?'cow-joy':'cow-idle'):t.id==='worm2'?'worm':t.id);
  function toyAt(x,y){for(let i=toys.length-1;i>=0;i--){const t=toys[i];if(t.gone)continue;const h=t.w*ratio(picOf(t)),cyy=t.ay?t.y-h/2:t.y,pad=t.flat?-8:8;if(Math.abs(x-t.x)<Math.max(t.w*.44+pad,24)&&Math.abs(y-cyy)<Math.max(h*.44+pad,24))return t}return null}
  const mood=(t,m,n=80)=>{t.mood=m;t.moodT=n},toyId=id=>toys.find(t=>t.id===id);
  const spray=(n,x,y,k,v,size,o={})=>{for(let i=0;i<k;i++){const a=i/k*6.283+Math.random()*.4;puffs.add({key:'space',name:n,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,size,vr:(Math.random()-.5)*.2,life:44,...o})}};
  /* one silly thing each */
  function poke(t){t.sq.kick(.2);t.pokes=(t.pokes||0)+1;const u=U;
    if(t.star){t.spin=.5;const i=+t.id.slice(4)||0;chime((i+t.pokes)%9);spray('st4',t.x,t.y,6,3*u,20*u);return}
    if(t.id==='bear'){t.glow=120;[0,2,4,6,8].forEach((n,i)=>g.later(()=>plink(.7+n*.12),i*90));return}
    if(t.id==='dome'){t.on=!t.on;tone(t.on?660:330,.14,'triangle',.14);tone(t.on?990:220,.16,'triangle',.1,.09);return}
    if(t.id==='rocket'){if(!t.launch){t.launch=1;noise(1.6,300,.6,.2,0,1400);tone(120,1.4,'sine',.14,0,620)}return}
    if(t.id==='dish'){t.wave=70;[880,1175,880].forEach((f,i)=>tone(f,.1,'sine',.12,i*.13));toys.forEach(o=>{if(o.ufo){mood(o,'joy',110);o.sq.kick(.14)}});return}
    if(t.id==='rover'){t.wheel=60;t.run=-(t.run||1);noise(.5,220,2,.12,0,500);tone(150,.4,'triangle',.1,0,260);return}
    if(t.id==='cow'){mood(t,'joy',90);t.hop=1;tone(196,.5,'triangle',.18,0,146);tone(233,.4,'sine',.1,.05,174);return}
    if(t.id==='worm'||t.id==='worm2'){t.down=t.down?0:200;const o=toyId(t.id==='worm'?'worm2':'worm');if(o&&t.down)o.down=0;squish();boing();return}
    if(t.id==='sat'){t.spin=.4;[1320,1760,1320,1980].forEach((f,i)=>tone(f,.07,'sine',.1,i*.09));t.wave=60;return}
    if(t.id==='dog'){mood(t,'joy',90);[0,.13].forEach((w,i)=>{tone(420-i*40,.09,'triangle',.2,w,240);noise(.06,900,1.4,.1,w)});return}
    if(t.ufo){mood(t,'joy',100);const cow=toyId('cow');[0,1,2,3].forEach(i=>tone(500+(i%2)*220,.09,'sine',.12,i*.08));
      if(!t.job&&cow&&!cow.job&&!cow.up){t.job={k:'cow',t:0};cow.job=t}return}}
  /* a finger lets go: a quick flick throws the dog into the sky (real gravity takes over); a saucer dropped over a planet
     leaves it a present; anything small dropped where it was tapped counts as a poke */
  function dropToy(t,f){t.held=null;const still=Math.hypot(f.x-f.sx,f.y-f.sy)<12;if(still){t.x=t.hx;t.y=t.hy;poke(t);return}
    if(t.id==='dog'){t.fly={vx:clamp(f.vx,-26,26)*34,vy:clamp(f.vy,-26,26)*34,t:0};mood(t,'joy',200);whoosh(true);return}
    const b=bodies.find(b=>b.kind!=='moon'&&Math.hypot(b.x-t.x,b.y-t.y)<t.w*.62+Rof(b));if(b){t.job={k:'gift',t:0,b};return}
    const c=toyId('cow'),d=toyId('dog');if(c&&!c.job&&Math.hypot(c.x-t.x,c.y-t.y)<t.w){t.job={k:'cow',t:0};c.job=t;return}
    if(d&&!d.fly&&Math.hypot(d.x-t.x,d.y-t.y)<t.w*.8){mood(d,'dizzy',120);d.sq.kick(.3);mood(t,'joy',120);spray('st5',d.x,d.y-d.w*.3,5,3,26*U);boing();cheer()}
    t.hx=clamp(t.x,t.w*.5,W-t.w*.5);t.hy=clamp(t.y,t.w*.4,H-t.w*.4)}
  const GIFTS=['ring','flag','cap'];
  function gift(b,k){const give=k||pick(GIFTS.filter(x=>!b[x])||GIFTS)||'ring';b[give]=true;b.sq.kick(.3);b.wake=1200;b.show=Math.max(b.show||0,120);b.mood='joy';b.moodT=frame;spray('st4',b.x,b.y,8,3.5*S,22*S);sparkle()}
  function dogHello(){const d=toyId('dog');if(d)mood(d,'joy',120)}
  /* things that meet. A rock thrown at a planet breaks into a ring, a comet leaves an ice hat, two of the children's own
     planets melt into one bigger mixed planet (momentum kept), and the solar system's planets just go boing */
  function meet(){for(let i=bodies.length-1;i>=0;i--){const a=bodies[i];if(!a||a.parent||a.hold||race||frame-a.born<45)continue;
      for(let j=i-1;j>=0;j--){const b=bodies[j];if(b.parent||b.hold||a.parent)continue;const d=Math.hypot(a.x-b.x,a.y-b.y),R=Rof(a)+Rof(b);
        if(d>R*.72)continue;const sm=x=>x.p.lumpy||x.p.comet,loose=x=>!x.solar&&frame-x.born>45;
        const s=sm(a)&&loose(a)?a:sm(b)&&loose(b)?b:null,o=s===a?b:a;
        if(s&&!sm(o)){bodies.splice(bodies.indexOf(s),1);puffs.add({key:'space',name:'boom',x:(a.x+b.x)/2,y:(a.y+b.y)/2,size:50*S,grow:3,vr:.06,life:24});spray(s.p.comet?'st4':'rock',o.x,o.y,7,4*S,14*S);gift(o,s.p.comet?'cap':'ring');o.mood='oh';o.moodT=frame;thud();return}
        if(!s&&loose(a)&&loose(b)&&!sm(a)&&!sm(b)){const ma=Rof(a)**2,mb=Rof(b)**2,M=ma+mb,[k,x]=ma>=mb?[a,b]:[b,a];const nv={x:(a.x*ma+b.x*mb)/M,y:(a.y*ma+b.y*mb)/M,vx:(a.vx*ma+b.vx*mb)/M,vy:(a.vy*ma+b.vy*mb)/M};Object.assign(k,nv);k.mix=x.kind;k.big=Math.min(2,k.big*1.22);k.trail.length=0;k.show=130;k.wake=1200;k.mood='joy';k.moodT=frame;k.sq.kick(.35);
          for(const m of bodies)if(m.parent===x)m.parent=k;if(focus===x)focus=k;bodies.splice(bodies.indexOf(x),1);spray('st5',k.x,k.y,8,4*S,26*S);squish();chime(4);return}
        if(frame-(a.bump||-999)>240&&frame-(b.bump||-999)>240){a.bump=b.bump=frame;a.sq.kick(.18);b.sq.kick(.18);a.mood=b.mood='oh';a.moodT=b.moodT=frame;a.wake=b.wake=500}}}}
  /* everything that moves by itself, once a frame */
  function live(){const u=U,cow=toyId('cow'),dog=toyId('dog');
    for(const b of bodies){b.sq.step();if(b.wake>0)b.wake--;if(b.show>0)b.show--;const want=b.show>0?Math.max(1,Math.min(Math.min(W,H)*.135,130)/Rof(b)):1;b.z+=(want-b.z)*.12}
    if(frame%430===0&&bodies.length&&!race){const b=pick(bodies);if(!b.parent){b.wake=700;b.show=Math.max(b.show||0,80);b.mood='joy';b.moodT=frame}}
    sun.sq.step();if(sun.joy>0)sun.joy--;if(sun.eat>0)sun.eat--;
    for(const t of toys){t.sq.step();if(t.moodT>0&&--t.moodT<=0)t.mood='idle';if(t.wave>0)t.wave--;if(t.glow>0)t.glow--;if(t.spin){t.rot+=t.spin;t.spin*=.95;if(t.spin<.004)t.spin=0}
      if(t.held)continue;
      if(t.star)t.rot+=calm?0:.003;
      else if(t.id==='dog'&&t.fly)flyDog(t);
      else if(t.job&&t.ufo)work(t,cow);
      else if(t.drag){t.x+=(t.hx+Math.sin(frame*.012+t.t)*16*u-t.x)*.06;t.y+=(t.hy+Math.sin(frame*.02+t.t)*10*u-t.y)*.06;t.rot=Math.sin(frame*.015+t.t)*.09}
      else if(t.id==='sat'){t.y=t.hy+Math.sin(frame*.011)*12*u;if(!t.spin)t.rot+=(Math.sin(frame*.008)*.16-.1-t.rot)*.1}
      else if(t.id==='rover'){if(t.wheel>0)t.wheel--;const v=(t.wheel>0?1.8:.22)*u*(t.run||1);t.x+=v;if(Math.abs(t.x-t.hx)>46*u){t.x=t.hx+46*u*Math.sign(t.x-t.hx);t.run=-Math.sign(t.x-t.hx)}t.rot=t.wheel>0?-.3*Math.sin(t.wheel/60*Math.PI)*(t.run||1):Math.sin(frame*.2)*.012}
      else if(t.id==='rocket'&&t.launch){t.launch++;const q=t.launch;if(q<34)t.x=t.hx+Math.sin(q*2.4)*2*u;else{const k=q-34;t.y=t.hy-(k<120?k*k*.055*u:Math.max(0,(H+t.hy)*(1-(k-120)/130)))}
        if(q%3===0&&t.y>-40)puffs.add({key:'space',name:'puff',x:t.x+(Math.random()-.5)*20*u,y:t.y+8*u,vx:(Math.random()-.5)*2,vy:1.2,size:26*u,grow:.7,life:36,alpha:.9});if(q>286){t.launch=0;t.x=t.hx;t.y=t.hy;t.sq.kick(.25);thud()}}
      else if((t.id==='worm'||t.id==='worm2')){if(t.down>0)t.down--;else if((frame+(t.t*50|0))%700===0)t.down=120}
      else if(t.id==='cow'&&!t.job){if(t.hop){t.hop+=.07;t.y=t.hy-Math.abs(Math.sin(t.hop*2.6))*34*u*Math.max(0,1-(t.hop-1)/1.6);if(t.hop>2.6){t.hop=0;t.y=t.hy}}else{t.x=t.hx+Math.sin(frame*.004+t.t)*14*u;t.y=t.hy}}}
    if(!shoot&&frame%520===200)shoot={x:-40,y:H*(.05+Math.random()*.3),v:5*S+2,s:1};if(shoot){shoot.x+=shoot.v;shoot.y+=shoot.v*.22;if(shoot.x>W+200)shoot=null}}
  function flyDog(t){const f=t.fly,h=1/60,dx=cx-t.x,dy=cy-t.y,d=Math.hypot(dx,dy)||1,sr=sunR(),a=Math.min(gm()/(d*d+400),2600);f.t++;
    if(f.t<260){f.vx+=dx/d*a*h;f.vy+=dy/d*a*h;t.x+=f.vx*h;t.y+=f.vy*h;t.rot+=(f.vx+f.vy)*.00012;
      if(t.x<t.w*.4||t.x>W-t.w*.4){f.vx*=-.8;t.x=clamp(t.x,t.w*.4,W-t.w*.4);t.sq.kick(.16);boing()}if(t.y<t.w*.4||t.y>H-t.w*.4){f.vy*=-.8;t.y=clamp(t.y,t.w*.4,H-t.w*.4);t.sq.kick(.16);boing()}
      if(frame%4===0)puffs.add({key:'space',name:'puff',x:t.x-f.vx*.04,y:t.y-f.vy*.04+t.w*.3,size:16*U,grow:.4,life:26,alpha:.8});
      if(d<sr*1.3+t.w*.2){if(hole){t.fly=null;t.x=t.hx;t.y=t.hy;mood(t,'dizzy',260);sun.eat=60;t.sq.kick(.5);t.pop=1;tone(700,.7,'sine',.2,0,80);g.later(()=>{pop();spray('puff',t.x,t.y,8,3*U,34*U)},420);return}
        const v=Math.hypot(f.vx,f.vy)||1;f.vx=-dx/d*Math.max(420,v*.9);f.vy=-dy/d*Math.max(420,v*.9);t.x=cx-dx/d*(sr*1.4+t.w*.24);t.y=cy-dy/d*(sr*1.4+t.w*.24);mood(t,'toast',300);sun.sq.kick(.2);sun.joy=80;noise(.5,1800,.6,.18,0,300);boing();spray('puff',t.x,t.y,5,3*U,24*U);f.t=Math.max(f.t,150)}
      const b=bodies.find(b=>!b.parent&&!b.flag&&Math.hypot(b.x-t.x,b.y-t.y)<Rof(b)+t.w*.26);if(b){gift(b,'flag');f.vx*=-.7;f.vy*=-.7;t.sq.kick(.2);mood(t,'joy',140);cheer()}
      for(const o of toys)if(o!==t&&!o.flat&&!o.launch&&Math.hypot(o.x-t.x,(o.ay?o.y-o.w*.4:o.y)-t.y)<o.w*.4+t.w*.22&&frame-(o.hit||-99)>50){o.hit=frame;poke(o);f.vx*=.96}}
    else{t.x+=(t.hx-t.x)*.05;t.y+=(t.hy-t.y)*.05;t.rot*=.92;if(Math.hypot(t.x-t.hx,t.y-t.hy)<6)t.fly=null}}
  /* a saucer at work: fetch the cow (up, a cuddle, down again) or leave a present on a planet */
  function work(t,cow){const j=t.job;j.t++;if(j.k==='gift'){if(!bodies.includes(j.b)||j.t>90){if(j.t>90&&bodies.includes(j.b))gift(j.b);mood(t,'joy',90);t.job=null;t.hx=clamp(t.x,t.w*.5,W-t.w*.5);t.hy=clamp(t.y,t.w*.4,H-t.w*.4);return}
      const y=j.b.y-Rof(j.b)*j.b.z-t.w*.62;t.x+=(j.b.x-t.x)*.2;t.y+=(Math.max(t.w*.35,y)-t.y)*.2;t.beam=j.t>12?Math.max(10,j.b.y-t.y):0;if(j.t%16===0)tone(500+j.t*6,.12,'sine',.08,0,800+j.t*6);return}
    if(!cow){t.job=null;return}const up=cow.hy-150*U,n=j.t;t.rot*=.9;
    if(n<60){t.x+=(cow.hx-t.x)*.09;t.y+=(up-t.w*.55-t.y)*.09;t.beam=0;cow.x+=(cow.hx-cow.x)*.2}
    else if(n<260){t.x+=(cow.hx-t.x)*.2;t.y+=(up-t.w*.55-t.y)*.2;t.beam=cow.hy-t.y;const q=n<130?(n-60)/70:n<190?1:1-(n-190)/70,e=q*q*(3-2*q);cow.y=cow.hy-e*120*U;cow.x=cow.hx+Math.sin(n*.2)*8*U*e;cow.rot=Math.sin(n*.11)*.35*e;cow.mood='joy';cow.moodT=40;if(n%14===0)tone(420+e*500,.14,'sine',.07,0,500+e*600)}
    else{cow.job=null;cow.y=cow.hy;cow.rot=0;cow.sq.kick(.25);t.beam=0;t.job=null;mood(t,'joy',80);thud()}}

  /* ---------- drawing ---------- */
  /* where everyone looks: the newest finger, or else the way things drift */
  function look(x,y){const on=frame-touchT<240,a=on?Math.atan2(touchY-y,touchX-x):frame*.01+x*.01;return[Math.cos(a),Math.sin(a)*(on?1:.5)]}
  const FY={saturn:-.24,jupiter:-.14,comet:0,rock:0,neptune:.06,uranus:0};
  function face(kind,x,y,R,o){const w=R*1.36,fy=y+(FY[kind]??-.04)*R-R*.1,blink=(frame+(x*3|0))%190<7,m=o.mood;
    if(m==='shut'||blink){spr('f-shut',x,fy,w);if(m==='shut'){spr('m-smile',x,fy+R*.4,R*.36);return}}
    else if(m==='joy')spr('f-joy',x,fy,w);
    else{spr('f-open',x,fy,w);const[lx,ly]=look(x,y);for(const s of[-1,1])spr('pupil',x+s*w*.21+lx*w*.06,fy+ly*w*.06,w*.2)}
    if(R>30&&kind!=='mars')for(const s of[-1,1])spr('cheek',x+s*R*.68,fy+R*.34,R*.32);
    if(m==='joy')spr('m-grin',x,fy+R*.52,R*.72);else if(m==='oh')spr('m-oh',x,fy+R*.5,R*.36);else if(!blink||m!=='shut')spr('m-smile',x,fy+R*.46,R*.58)}
  function planet(b){const p=b.p,R=Rof(b)*b.z;let x=b.x,y=b.y;if(b.z>1.05){const e=R*1.15;x=lerp(x,clamp(x,Math.min(e,W/2),Math.max(W-e,W/2)),b.z-1>1?1:b.z-1);y=lerp(y,clamp(y,Math.min(e,H/2),Math.max(H-e-20,H/2)),b.z-1>1?1:b.z-1)}
    const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)||1,away=Math.atan2(dy,dx);
    ctx.save();ctx.translate(x,y);
    /* near the black hole everything is pulled out like taffy */
    if(hole&&!b.hold){const q=clamp(Math.pow(sunR()*3.4/d,2),0,1.7);if(q>.06){ctx.rotate(away);ctx.scale(1+q,1/(1+q*.7));ctx.rotate(-away)}}
    ctx.scale(1+b.sq.x,1-b.sq.x);
    if(p.comet){const l=clamp(9000*S/d,34,150)*S+R*2;spr('tail',0,0,l,{ax:.08,rot:away,h:R*2.3})}
    if(b.kind==='saturn'||b.ring)spr(b.kind==='saturn'?'ring-b':'ring2-b',0,0,R*4.1,{rot:-.3});
    const w=b.kind==='moon'?R*2.75:p.comet||p.lumpy?R*2.9:R*2.8,rot=p.lumpy?Math.sin(b.ang*.4)*.5:0;
    spr(b.kind,0,0,w,{rot});
    if(b.mix){ctx.save();ctx.beginPath();ctx.moveTo(R*.5,-R*1.5);ctx.quadraticCurveTo(-R*.45,-R*.4,R*.1,0);ctx.quadraticCurveTo(R*.5,R*.5,-R*.4,R*1.5);ctx.lineTo(R*2,R*1.5);ctx.lineTo(R*2,-R*1.5);ctx.fill&&ctx.clip();spr(b.mix,0,0,w);ctx.restore()}
    if(!p.comet&&!p.lumpy)spr('night',0,0,R*2.8,{rot:away,alpha:b.z>1.4?.45:.85});
    if(b.cap)spr('icecap',0,-R*.62,R*1.7);
    if(b.kind!=='moon')face(b.kind,0,0,R*(p.comet||p.lumpy?.9:1),{mood:frame-(b.moodT??-999)<120?b.mood:b.wake>0||b.show>0||race?'open':'shut'});
    if(b.kind==='saturn'||b.ring)spr(b.kind==='saturn'?'ring-f':'ring2-f',0,0,R*4.1,{rot:-.3});
    if(b.flag)spr('pflag',R*.42,-R*.78,R*.8,{ax:.22,ay:.96,rot:.4});
    ctx.restore();
    if(b.flash>0){b.flash--;ctx.strokeStyle=CREAM;ctx.globalAlpha=b.flash/40;ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,R*1.2+8+(40-b.flash)*.6,0,7);ctx.stroke();ctx.globalAlpha=1}
    if(names&&!b.parent)caps.push([p.n,x,y+R*(b.kind==='saturn'||b.ring?1.16:1.1)+Math.max(13,14*S),Math.round(clamp(12*S+3,12,22)*(b.z>1.4?1.35:1))])}
  let caps=[];const caption=(t,x,y,px)=>{ctx.font=`${px}px Righteous,Nunito,sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle=INKS[0];ctx.lineWidth=px*.34;ctx.strokeText(t,x,y);ctx.fillStyle=CREAM;ctx.fillText(t,x,y)};
  function toy(t){const n=picOf(t),h=t.w*ratio(n),sx=1+t.sq.x,sy=1-t.sq.x;
    if(t.wave>0)for(let k=0;k<3;k++){const q=((70-t.wave)+k*16)%48;ctx.strokeStyle=k%2?MUSTARD:CREAM;ctx.globalAlpha=Math.max(0,1-q/48)*Math.min(1,t.wave/12);ctx.lineWidth=4*U;ctx.beginPath();ctx.arc(t.x-(t.ay?t.w*.2:0),t.ay?t.y-h*.92:t.y,(12+q*2.2)*U,t.ay?-2.9:0,t.ay?-.6:7);ctx.stroke();ctx.globalAlpha=1}
    if(t.id==='bear'){spr(n,t.x,t.y,t.w,{alpha:t.glow>0?1:.5,sx,sy});if(t.glow>0)spr('st1',t.x-t.w*.3+(120-t.glow)/120*t.w*.6,t.y-t.w*.1,t.w*.24,{rot:t.glow*.05});return}
    if(t.id==='worm'||t.id==='worm2'){const q=t.down>0?Math.min(1,t.down/14):0;spr('crater',t.x,t.y-t.w*.06,t.w);if(q<1)spr(n,t.x,t.y,t.w,{ay:1,sx:1+q*.3+sx-1,sy:Math.max(.05,(1-q)*sy)});return}
    if(t.beam>0)spr('beam',t.x,t.y+h*.36,t.w*.85,{ay:0,h:t.beam,alpha:.8+.2*Math.sin(frame*.4)});
    if(t.id==='rocket'&&t.launch)spr('flame',t.x,t.y-6*U,t.w*.36,{ay:0,sy:.8+.3*Math.sin(frame*1.3)});
    if(t.id==='dog')spr('flame',t.x-Math.sin(t.rot)*h*.43,t.y+Math.cos(t.rot)*h*.43,t.w*.24,{ay:0,rot:t.rot,sy:(t.fly||t.held?1.2:.55)+.18*Math.sin(frame*.9)});
    ctx.save();ctx.translate(t.x,t.y);ctx.rotate(t.rot);
    if(t.id==='dog'&&hole&&(t.fly||t.held)){const dx=t.x-cx,dy=t.y-cy,d=Math.hypot(dx,dy)||1,q=clamp(Math.pow(sunR()*6/d,2),0,1.6),a=Math.atan2(dy,dx)-t.rot;ctx.rotate(a);ctx.scale(1+q,1/(1+q*.7));ctx.rotate(-a)}
    const br=t.star||t.ay&&t.id!=='cow'?0:Math.sin(frame*.05+t.t)*.012;ctx.scale(sx+br,sy-br);spr(n,0,0,t.w,{ay:t.ay?1:.5});
    /* eyes follow the finger */
    if((t.id==='dog'&&n==='dog-idle')||(t.ufo&&n.endsWith('idle'))){const k=t.w/380,H0=t.id==='dog'?460:320,[lx,ly]=look(t.x,t.y),E=t.id==='dog'?[[146,126,27],[236,126,27]]:t.id==='ufo1'?[[192,106,37]]:t.id==='ufo2'?[[131,92,15],[163,92,15],[229,72,15],[261,72,15]]:[[146,130,22],[192,112,26],[240,130,22]];
      for(const[a,b,r]of E)spr('pupil',(a-190+lx*r*.36)*k,(b-H0/2+ly*r*.36)*k,r*1.3*k)}
    ctx.restore()}
  function star(){const sr=sunR(),z=1+sun.sq.x,R=sr*1.22*z;
    if(hole){for(const[a,k,al]of[[.012,1,1],[-.007,1.5,.55]])spr('swirl',cx,cy,R*(4.7*k),{rot:calm?0:frame*a,alpha:al});spr('hole',cx,cy,R*2.5+Math.sin(frame*.06)*2);
      const w=R*1.25,[lx,ly]=look(cx,cy);if(frame%170>7){spr('f-open',cx,cy-R*.16,w);for(const s of[-1,1])spr('pupil',cx+s*w*.21+lx*w*.06,cy-R*.16+ly*w*.06,w*.2)}
      ctx.fillStyle=CREAM;if(sun.eat>0)spr('m-yum',cx,cy+R*.42,R*.8);else spr('m-grin',cx,cy+R*.42,R*.5);return}
    spr('rays',cx,cy,sr*8.6,{rot:calm?0:frame*.0022,alpha:.55});spr('sun',cx,cy,R*2.6,{rot:calm?0:Math.sin(frame*.01)*.1});
    const w=R*1.3,fy=cy-R*.14,[lx,ly]=look(cx,cy);
    if(sun.joy>0||sun.eat>0)spr('f-joy',cx,fy,w);else if(frame%230<8)spr('f-shut',cx,fy,w);else{spr('f-open',cx,fy,w);for(const s of[-1,1])spr('pupil',cx+s*w*.21+lx*w*.06,fy+ly*w*.06,w*.2)}
    spr(sun.eat>0?'m-yum':sun.joy>0?'m-grin':'m-smile',cx,cy+R*.4,R*.78)}
  function draw(){
    ctx.setTransform(dims.d,0,0,dims.d,0,0);ctx.drawImage(still,0,0,W,H);
    for(let i=0;i<14;i++){const x=(i*.618+.07)%1*W,y=(i*.414+.13)%1*H*.8,q=Math.sin(frame*.03+i*1.7);if(q>0)spr('st4',x,y,(8+i%4*4)*q*U+2)}
    if(shoot){spr('tail',shoot.x,shoot.y,120*U,{ax:.08,rot:Math.PI+.216,h:30*U});spr('st5',shoot.x,shoot.y,34*U,{rot:frame*.1})}
    // trails: printed dots, bigger when newer
    if(paths)for(const b of bodies){const T=b.trail,n=T.length;if(n<2)continue;ctx.fillStyle=b.p.c[0];for(let i=n%5;i<n;i+=5){const q=i/n;ctx.globalAlpha=q*.8;ctx.beginPath();ctx.arc(T[i][0],T[i][1],(1+q*2.6)*Math.max(.8,S),0,7);ctx.fill()}ctx.globalAlpha=1}
    for(const t of toys)if(!t.drag)toy(t);
    star();
    const order=bodies.slice().sort((a,b)=>(a.z>1.1?1:0)-(b.z>1.1?1:0));for(const b of order)if(b.z<=1.1)planet(b);
    for(const t of toys)if(t.drag)toy(t);
    for(const b of order)if(b.z>1.1)planet(b);
    for(const c of caps)caption(...c);caps=[];drawSee();puffs.draw(ctx);
    // aiming
    for(const aim of aims){const dx=aim.x-aim.sx,dy=aim.y-aim.sy,d=Math.hypot(dx,dy);
      if(aimMode){drawAim(aim,dx,dy,d);continue}
      ghost(aim);
      if(d>14){let x=aim.sx,y=aim.sy,vx=dx*2.4,vy=dy*2.4;ctx.fillStyle=CREAM;const g2=gm(),h=1/60;
        for(let i=0;i<220;i++){const ddx=cx-x,ddy=cy-y,d2=ddx*ddx+ddy*ddy+25,dd=Math.sqrt(d2),a=g2/d2;vx+=ddx/dd*a*h;vy+=ddy/dd*a*h;x+=vx*h;y+=vy*h;if(dd<sunR())break;if(i%4===0){ctx.beginPath();ctx.arc(x,y,2.6,0,7);ctx.fill()}}
        ctx.strokeStyle=MUSTARD;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(aim.sx,aim.sy);ctx.lineTo(aim.x,aim.y);ctx.stroke()}}
  }
  /* the planet waiting under a finger, squashed back against the pull like a slingshot */
  function ghost(aim){const R=Rof({kind:pick_,big:1}),pulse=1+.05*Math.sin(frame*.2);if(pick_==='saturn')spr('ring-b',aim.sx,aim.sy,R*4.1,{rot:-.3});spr(pick_,aim.sx,aim.sy,R*2.8*pulse);if(pick_!=='moon')face(pick_,aim.sx,aim.sy,R,{mood:'oh'});if(pick_==='saturn')spr('ring-f',aim.sx,aim.sy,R*4.1,{rot:-.3})}
  /* Aim mode's preview: a stretchy line goes to the finger, and dots trace the whole
     trip (up to one lap): green when it stays in orbit, red when it would fall into the Sun, gold for a perfect circle. */
  function drawAim(aim,dx,dy,d){const p=P[pick_],r=p.r*S*1.25;
    if(d<14){ghost(aim);return}const a=aimVel(aim.sx,aim.sy,dx,dy),g2=gm(),h=1/60,sr=sunR();let x=aim.sx,y=aim.sy,vx=a.vx,vy=a.vy,crash=false,turn=0,last=Math.atan2(y-cy,x-cx);const pts=[];
    for(let i=0;i<1400;i++){const ddx=cx-x,ddy=cy-y,d2=ddx*ddx+ddy*ddy+25,dd=Math.sqrt(d2),ac=g2/d2;vx+=ddx/dd*ac*h;vy+=ddy/dd*ac*h;x+=vx*h;y+=vy*h;
      if(dd<sr+r*.4){crash=true;break}const an=Math.atan2(y-cy,x-cx);let q=an-last;if(q>Math.PI)q-=2*Math.PI;if(q<-Math.PI)q+=2*Math.PI;turn+=q;last=an;if(Math.abs(turn)>2*Math.PI)break;if(i%5===0)pts.push([x,y])}
    const col=a.snap?MUSTARD:crash?'#ff7a5c':'#a5e88a';ctx.fillStyle=col;pts.forEach(([px,py],k)=>{ctx.globalAlpha=1-.5*k/pts.length;ctx.beginPath();ctx.arc(px,py,a.snap?4.6:4,0,7);ctx.fill()});ctx.globalAlpha=1;
    if(crash)spr('boom',x,y,(60+6*Math.sin(frame*.3))*S);
    ctx.strokeStyle=col;ctx.lineWidth=7;ctx.lineCap='round';ctx.setLineDash([2,13]);ctx.beginPath();ctx.moveTo(aim.sx,aim.sy);ctx.lineTo(aim.x,aim.y);ctx.stroke();ctx.setLineDash([]);
    ghost(aim);spr(a.snap?'st5':'st3',aim.x,aim.y,(34+4*Math.sin(frame*.2))*Math.max(.8,S),{rot:frame*.04})}
  /* ---------- 👁️ forces and the 🏁 near-or-far race ----------
     Forces: a red arrow points at the Sun (longer when closer: the pull is stronger), a blue arrow shows the way the
     planet moves. Together they show why an orbit bends into a circle. Race: two planets start side by side, one near
     the Sun and one far; children guess which goes round first, then watch the lap counters (Kepler: near is faster). */
  var see=false,race=null;
  function arrow(x,y,dx,dy,col){const l=Math.hypot(dx,dy);if(l<5)return;const ux=dx/l,uy=dy/l,h=Math.min(11,l*.45);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=4;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx-ux*h*.6,y+dy-uy*h*.6);ctx.stroke();ctx.beginPath();ctx.moveTo(x+dx,y+dy);ctx.lineTo(x+dx-ux*h-uy*h*.55,y+dy-uy*h+ux*h*.55);ctx.lineTo(x+dx-ux*h+uy*h*.55,y+dy-uy*h-ux*h*.55);ctx.closePath();ctx.fill()}
  function drawSee(){const g2=gm(),ref=Math.min(W,H)*.32;
    if(see)for(const b of bodies){if(b.parent)continue;const dx=cx-b.x,dy=cy-b.y,d=Math.hypot(dx,dy)||1,a=g2/(d*d),a0=g2/(ref*ref),len=clamp(28*S*a/a0,8*S,90*S);
      arrow(b.x,b.y,dx/d*len,dy/d*len,'#e5482d');const v=Math.hypot(b.vx,b.vy)||1,v0=Math.sqrt(g2/ref),lv=clamp(34*S*v/v0,8*S,110*S);arrow(b.x,b.y,b.vx/v*lv,b.vy/v*lv,'#7cc9b8')}
    if(!race)return;ctx.textAlign='center';
    ctx.setLineDash([6,8]);ctx.strokeStyle='rgba(248,235,203,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(race.type==='size'?cx-Math.max(W,H):cx,cy);ctx.lineTo(cx+Math.max(W,H),cy);ctx.stroke();ctx.setLineDash([]);
    for(const k of ['a','b']){const b=race[k];if(!bodies.includes(b))continue;const h=Math.max(26,30*S),w=h*2.1,y=b.y-Rof(b)-h-6;ctx.fillStyle='#e5482d';ctx.fillRect(b.x-w/2-3,y+3,w,h);ctx.fillStyle='#f8ebcb';ctx.fillRect(b.x-w/2,y,w,h);ctx.fillStyle='#0a1f29';ctx.font=`${Math.round(h*.74)}px Righteous,sans-serif`;ctx.fillText(String(Math.floor(race.lap[k])),b.x-h*.42,y+h*.78);art.draw(ctx,'space','i-again',b.x+h*.42,y+h/2,h*.7)}}
  var raceEl=document.createElement('div');raceEl.className='spc-exp';raceEl.hidden=true;stage.querySelector('.simarea').appendChild(raceEl);
  ['pointerdown','touchstart'].forEach(t=>raceEl.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  function raceStop(){race=null;raceEl.hidden=true;hintEl.style.top=''}
  /* two kinds of race. near: one planet near the Sun, one far (near wins). size: a big and a small planet at the same
     distance, on opposite sides of the Sun (a tie: how big a planet is doesn't change its orbit) */
  function raceStart(type='near'){hintEl.style.top=small?'150px':'108px';bodies.length=0;if(hole){hole=false;stage.querySelector('[data-a=hole]').classList.remove('on')}
    const m=Math.min(W,H)/2-26*S,mk=(kind,R,ang=0)=>{const b=add(kind,cx+Math.cos(ang)*R,cy+Math.sin(ang)*R,0,0);b.vx=0;b.vy=0;b.hold=true;return b};
    const dot=(k,px)=>`<span class="spc-dot">${pic(k,px||46)}</span>`;let t;
    if(type==='size'){const pr=pick([['jupiter','mercury'],['saturn','mars'],['jupiter','mars'],['uranus','mercury']]),R=Math.max(m*(.55+Math.random()*.12),sunR()+P[pr[0]].r*S*1.25+24*S);
      race={type,a:mk(pr[0],R,0),b:mk(pr[1],R,Math.PI),lap:{a:0,b:0},last:{},guess:null,on:false,out:null};
      raceEl.hidden=false;raceEl.innerHTML=`<span class="spc-q">${pic('sun',46)}?</span>${shuffle([`<button class="spc-c" data-g="a" aria-label="Big">${dot(pr[0],62)}</button>`,`<button class="spc-c" data-g="b" aria-label="Small">${dot(pr[1],30)}</button>`]).join('')}<button class="spc-c" data-g="t" aria-label="Same time">${pic('i-tie',46)}</button><button class="spc-go" aria-label="Go">${pic('i-go',34)}</button><button class="spc-re" aria-label="Again">${pic('i-again',38)}</button>`;
      t='A big planet and a small planet, the same distance from the Sun. Which one goes all the way around first? Or is it a tie?'}
    else{/* a different near/far pair each time, and the buttons in a random order, so the answer can't be learned by position */
      const pr=pick([['mercury','saturn'],['venus','uranus'],['mars','neptune'],['earth','jupiter'],['mercury','neptune'],['venus','saturn']]);
      race={type,a:mk(pr[0],m*(.3+Math.random()*.1)),b:mk(pr[1],m*(.8+Math.random()*.1)),lap:{a:0,b:0},last:{},guess:null,on:false,out:null};
      raceEl.hidden=false;raceEl.innerHTML=`<span class="spc-q">${pic('sun',46)}?</span>${shuffle([`<button class="spc-c" data-g="a">${dot(pr[0])}</button>`,`<button class="spc-c" data-g="b">${dot(pr[1])}</button>`]).join('')}<button class="spc-go" aria-label="Go">${pic('i-go',34)}</button><button class="spc-re" aria-label="Again">${pic('i-again',38)}</button>`;
      t='Two planets, one near the Sun and one far away. Which one goes all the way around first?'}
    hint(t,6000,true);say(t)}
  function raceGo(){if(!race||race.on)return;race.on=true;for(const k of ['a','b']){const b=race[k];b.hold=false;[b.vx,b.vy]=circular(b.x,b.y,-1);race.last[k]=Math.atan2(b.y-cy,b.x-cx)}
    raceEl.querySelector('.spc-go').disabled=true;tone(520,.1,'triangle');tone(780,.12,'triangle',.12,.08)}
  function raceTick(){if(!race||!race.on)return;for(const k of ['a','b']){const b=race[k];if(!bodies.includes(b))continue;const an=Math.atan2(b.y-cy,b.x-cx);let d=race.last[k]-an;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;race.lap[k]+=d/(2*Math.PI);race.last[k]=an}
    if(race.out)return;
    if(race.type==='size'){if(Math.max(Math.abs(race.lap.a),Math.abs(race.lap.b))<1)return;race.out='t';const right=race.guess?race.guess==='t':null;learn.saw('space','think.cause','race2');if(right!=null)learn.tried('space','think.predict',right,'race2');
      raceEl.querySelector('.spc-q').innerHTML=pic('i-tie',42)+pic(right?'st5':right===false?'m-oh':'i-race',36);if(right)addStar();
      const t='A tie! Big or small, planets the same distance from the Sun go around at the same speed.';g.later(()=>{if(race&&race.out){say(t);hint(t,7000,true)}},300);
      rewards.discover('space.race2','⚖️',t);return}
    if(race.lap.a<1)return;race.out='a';const right=race.guess?race.guess==='a':null;learn.saw('space','think.cause','race');if(right!=null)learn.tried('space','think.predict',right,'race');
    raceEl.querySelector('.spc-q').innerHTML=pic(race.a.kind,46)+pic(right?'st5':right===false?'m-oh':'i-race',36);if(right)addStar();
    const t='The near planet wins! Close to the Sun the pull is stronger, so planets go faster and have a shorter trip.';g.later(()=>{if(race&&race.out){say(t);hint(t,7000,true)}},300);
    rewards.discover('space.race','🏁',t)}
  raceEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!race)return;
    if(b.dataset.g){if(race.on)return;race.guess=b.dataset.g;raceEl.querySelectorAll('.spc-c').forEach(x=>x.classList.toggle('on',x===b));tone(700,.08,'triangle');return}
    if(b.classList.contains('spc-go'))raceGo();if(b.classList.contains('spc-re'))raceStart(race.type)});
  /* Rotating or resizing rescales space: positions and speeds by k and GM by k³ keeps every orbit's shape and timing
     exactly (it used to change gravity under the planets and fling them away). */
  function resize(){const nd=fitCanvas(cv);if(Math.abs(nd.w-W)<2&&Math.abs(nd.h-H)<2&&nd.d===dims.d)return;const ox=cx,oy=cy,oS=S,oR=Math.min(W,H);dims=nd;setup();
    const k=Math.min(W,H)/oR;for(const b of bodies){b.x=cx+(b.x-ox)*k;b.y=cy+(b.y-oy)*k;b.vx*=k;b.vy*=k;b.r*=S/oS;b.trail=b.trail.map(([x,y])=>[cx+(x-ox)*k,cy+(y-oy)*k])}}
  const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  solar();dogHello();
  let simT=0,loopN=0;
  /* count laps round the sun: when Earth finishes one, say how many times a faster planet went round meanwhile */
  const NAME=k=>k[0].toUpperCase()+k.slice(1);
  function lapTick(){if(hole)return;for(const b of bodies){if(b.kind==='moon'||b.parent)continue;const a=Math.atan2(b.y-cy,b.x-cx);
      if(b.prevA!=null){let d=a-b.prevA;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;b.sweep=(b.sweep||0)+d;const laps=Math.floor(Math.abs(b.sweep)/(2*Math.PI));
        if(laps>(b.laps||0)){b.laps=laps;if(b.kind==='earth'){let best=null;for(const o of bodies)if(o!==b&&o.kind!=='moon'&&!o.parent){const n=(o.laps||0)-(o.mark||0);if(n>=2&&(!best||n>best.n))best={o,n}}
            for(const o of bodies)o.mark=o.laps||0;
            if(best&&(b.laps<=3||b.laps%5===0)){const r=cv.getBoundingClientRect();floaty(stage,r.left+b.x,r.top+b.y-30,`${pic('earth',40)} Earth went around once. ${NAME(best.o.kind)} went around <b>${best.n}</b> times!`);chime(5);learn.saw('space','math.compare','laps')}}}}
      b.prevA=a}}
  GAMES.space._debug={get bodies(){return bodies},get simT(){return simT},get loopN(){return loopN},gm,get cx(){return cx},get cy(){return cy},get hole(){return hole},get fast(){return fast},get names(){return names},get paths(){return paths},get pick(){return pick_},get aim(){return aimMode},get race(){return race},aimVel,get focus(){return focus},sunR,get W(){return W},get H(){return H},get S(){return S},Rof,get toys(){return toys},poke,toy:id=>toys.find(t=>t.id===id)};
  kbPointer(g,cv);
  const PK=Object.keys(P);
  g.key(e=>{const k=e.key.toLowerCase();if(/^[0-9]$/.test(k)){const i=k==='0'?9:+k-1;if(PK[i]){pick_=PK[i];syncOpts();return true}}
    const a={s:'system',h:'hole',f:'fast',c:'clear',n:'names',p:'paths'}[k];if(a){stage.querySelector(`[data-a="${a}"]`).click();return true}return false});
  g.loop(dt=>{frame++;if(frame%8===0)ovUpdate();const sub=fast?6:3,h=Math.min(dt,40)/1000/3;for(let i=0;i<sub;i++){step(h);simT+=h;raceTick()}loopN++;lapTick();meet();live();
    if(frame%2===0)for(const b of bodies){if(b.parent)continue;b.trail.push([b.x,b.y]);if(b.trail.length>90)b.trail.shift()}
    draw()});
}});
