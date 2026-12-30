/* Rewards and effects: stars, confetti, floating labels, shake, and win() which does all of them at once. */
/* ---------- stars ---------- */
let stars=0;
try{stars=Math.max(0,parseInt(localStorage.getItem('wb-stars')||'0',10)||0)}catch(e){}
/* with players (js/players.js) each child has their own stars; children playing together see their stars added up */
const starTotal=()=>{const a=players.active;return a.length?a.reduce((n,k)=>n+players.rec(k).stars,0):stars};
function drawStars(b){const n0=starTotal();document.querySelectorAll('.starn').forEach(n=>{n.textContent=n0;if(b){const p=n.parentElement;p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump')}})}
/* where the last finger touched: a star flies from there to the counter */
let lastTouch={x:innerWidth/2,y:innerHeight/2,t:0};
document.addEventListener('pointerdown',e=>{lastTouch={x:e.clientX,y:e.clientY,t:performance.now()}},{capture:true,passive:true});
/* stars in a row: each one within 40 s of the last climbs one step up a happy scale and the counter shows the run.
   Nothing is ever lost: a pause just starts a new run quietly. */
let starRun=0,starRunT=0;
const curGame=()=>{const gv=document.getElementById('game');return gv&&!gv.hidden&&gv.dataset.g||null};
/* stars per game (for the medals on the home tiles): the players' records, or the guest's in wb-gstars */
let guestGS={};try{guestGS=JSON.parse(localStorage.getItem('wb-gstars')||'{}')||{}}catch(e){}
function gameStars(k){const a=players.active;return a.length?Math.max(...a.map(kid=>(players.rec(kid).gs||{})[k]||0)):(guestGS[k]||0)}
function addStar(){const a=players.active,k=curGame();
  if(a.length)for(const kid of a){const r=players.rec(kid);r.stars++;if(k){r.gs=r.gs||{};r.gs[k]=(r.gs[k]||0)+1}players.touch(kid)}
  else{stars++;if(k)guestGS[k]=(guestGS[k]||0)+1;try{localStorage.setItem('wb-stars',stars);if(k)localStorage.setItem('wb-gstars',JSON.stringify(guestGS))}catch(e){}}
  const now=performance.now();starRun=now-starRunT<40000?starRun+1:1;starRunT=now;
  drawStars(false);flyStar(starRun);
  if(typeof rewards!=='undefined')try{rewards.star()}catch(e){console.warn('rewards',e)}}
/* the star flies in an arc from the finger to the visible ⭐ counter, then the counter bumps */
function flyStar(run=1){const pill=[...document.querySelectorAll('.starn')].map(n=>n.parentElement).find(p=>p.offsetParent);
  const recent=performance.now()-lastTouch.t<5000,x0=recent?lastTouch.x:innerWidth/2,y0=recent?lastTouch.y:innerHeight/2;
  const bump=()=>{document.querySelectorAll('.starn').forEach(n=>{const p=n.parentElement;p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump')});
    try{chime(Math.min(run-1,10))}catch(e){}
    if(pill&&run>=2){let c=pill.querySelector('.starrun');if(!c){c=document.createElement('span');c.className='starrun';pill.appendChild(c)}
      c.textContent='×'+run;c.classList.remove('go');void c.offsetWidth;c.classList.add('go');
      if(run===3||run===6||run===10||run%10===0){const r=pill.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height,30,['#FFC83D','#fff','#FF8A2B'],7,'star');try{sparkle()}catch(e){}}}};
  if(!pill||!document.body.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){bump();return}
  const r=pill.getBoundingClientRect(),x1=r.left+22,y1=r.top+r.height/2;
  const el=document.createElement('div');el.className='flystar';el.innerHTML=wbIcon.star;document.body.appendChild(el);
  const mx=(x0+x1)/2+(Math.random()-.5)*120,my=Math.min(y0,y1)-120;
  const an=el.animate([{transform:`translate(${x0}px,${y0}px) scale(.4) rotate(0deg)`,opacity:.2},
    {transform:`translate(${x0}px,${y0-40}px) scale(1.6) rotate(-20deg)`,opacity:1,offset:.18},
    {transform:`translate(${mx}px,${my}px) scale(1.25) rotate(90deg)`,offset:.6},
    {transform:`translate(${x1}px,${y1}px) scale(.7) rotate(200deg)`,opacity:1}],{duration:850,easing:'cubic-bezier(.45,.05,.4,1)'});
  an.onfinish=()=>{el.remove();bump();burst(x1,y1,10,['#FFC83D','#fff'],4,'star')};
  setTimeout(()=>el.remove(),1500)}
/* the first player takes over the stars earned before players were set up */
function takeGuestStars(){const n=stars;stars=0;try{localStorage.setItem('wb-stars','0')}catch(e){}return n}
document.addEventListener('wb-players',()=>drawStars());
drawStars();

/* ---------- confetti ---------- */
const fx=$('#fx'), fctx=fx.getContext('2d'); let parts=[], fxOn=false;
const CONF=['#FF4F7B','#FFC83D','#24C786','#3E67F0','#9A5BFF','#FF8A2B','#18BFD6'];
function sizeFx(){const d=devicePixelRatio||1;fx.width=innerWidth*d;fx.height=innerHeight*d;fctx.setTransform(d,0,0,d,0,0)}
sizeFx(); addEventListener('resize',sizeFx);
/* kind: 'mix' (confetti, dots and a few stars), 'star' (stars only), 'glow' (soft sparks that float, no gravity) */
/* reduced motion (a device setting): a few slow sparkles instead of confetti storms, no screen shake */
const calmMotion=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function burst(x,y,n=40,cols=CONF,spd=9,kind='mix'){if(calmMotion()){n=Math.min(n,6);spd=Math.min(spd,3)}
  if(parts.length>700)n=Math.min(n,8);
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=2+Math.random()*spd,r=Math.random();
    const shape=kind==='star'?'star':kind==='glow'?'glow':r<.12?'star':r<.56?'rect':'dot';
    parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(shape==='glow'?0:3),r:Math.random()*6,vr:(Math.random()-.5)*.4,c:pick(cols),s:(shape==='star'?9:6)+Math.random()*8,l:1,shape,
      g:shape==='glow'?-.02:.35,fade:shape==='glow'?.02:.012})}
  if(!fxOn){fxOn=true;requestAnimationFrame(fxLoop)}
}
/* every tap in a game gets a soft ring, so even the smallest player sees that the screen heard them */
function ripple(x,y,c='#fff'){parts.push({x,y,ring:1,rad:8,l:1,c});if(!fxOn){fxOn=true;requestAnimationFrame(fxLoop)}}
function starPath(c,s){c.beginPath();for(let i=0;i<10;i++){const rr=i%2?s*.42:s,a=-Math.PI/2+i*Math.PI/5;i?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath()}
function party(){if(calmMotion()){burst(innerWidth/2,innerHeight*.45,6);return}for(let i=0;i<5;i++)setTimeout(()=>burst(innerWidth*(.1+.2*i),innerHeight*.45,45),i*90)}
function fxLoop(){
  fctx.clearRect(0,0,innerWidth,innerHeight);
  parts=parts.filter(p=>p.l>0);
  for(const p of parts){
    if(p.ring){p.rad+=3.2;p.l-=.055;fctx.save();fctx.globalAlpha=Math.max(p.l,0)*.7;fctx.strokeStyle=p.c;fctx.lineWidth=5*p.l+1;fctx.beginPath();fctx.arc(p.x,p.y,p.rad,0,7);fctx.stroke();fctx.restore();continue}
    p.vy+=p.g;p.vx*=.985;if(p.shape==='glow')p.vy*=.96;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.l-=p.fade;
    fctx.save();fctx.globalAlpha=Math.max(p.l,0);fctx.translate(p.x,p.y);fctx.rotate(p.r);fctx.fillStyle=p.c;
    if(p.shape==='rect')fctx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);
    else if(p.shape==='star'){starPath(fctx,p.s/1.6);fctx.fill();fctx.lineWidth=1.5;fctx.strokeStyle='rgba(29,24,66,.35)';fctx.stroke()}
    else if(p.shape==='glow'){fctx.globalAlpha=Math.max(p.l,0)*.35;fctx.beginPath();fctx.arc(0,0,p.s*.9,0,7);fctx.fill();fctx.globalAlpha=Math.max(p.l,0);fctx.beginPath();fctx.arc(0,0,p.s*.3,0,7);fctx.fill()}
    else{fctx.beginPath();fctx.arc(0,0,p.s/2.4,0,7);fctx.fill()}fctx.restore()}
  if(parts.length)requestAnimationFrame(fxLoop);else{fxOn=false;fctx.clearRect(0,0,innerWidth,innerHeight)}
}
function floaty(stage,x,y,html){
  /* never more than two labels at once: a pile of them hides the game */
  {const old=stage.querySelectorAll(':scope>.floaty');for(let i=0;i<old.length-1;i++)old[i].remove()}
  const r=stage.getBoundingClientRect();const d=document.createElement('div');d.className='floaty';d.innerHTML=html;
  d.style.maxWidth=(r.width-16)+'px';d.style.top=Math.max(y-r.top,70)+'px';d.style.left='0px';stage.appendChild(d);
  const hw=d.offsetWidth/2;d.style.left=Math.min(Math.max(x-r.left,hw+8),r.width-hw-8)+'px';setTimeout(()=>d.remove(),1650)}
function shakeEl(el){if(calmMotion())return;el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}

/* a big win: confetti, cheer, a star, a label. Pass big=true for the end of a level (fanfare and a party), and {star:false}
   as the last argument for a celebration that earns no star (a lucky guess, a replay, a single press). */
const win=(stage,x,y,label,big,opt)=>{if(big){try{fanfare()}catch(e){}setTimeout(party,200)}const r=stage.getBoundingClientRect();burst(x??r.left+r.width/2,y??r.top+r.height/2,60);cheer();if(!opt||opt.star!==false)addStar();/* say the win out loud when it has a recorded clip (so a pre-reader hears it) */if(label&&typeof voice==='object'&&voice.has(String(label))&&typeof learn==='object')setTimeout(()=>learn.say(String(label),{soft:true}),450);if(label)floaty(stage,(x??r.left+r.width/2),(y??r.top+r.height/2)-40,label)};

/* ripples: taps on the game stage (games can turn them off with ripple:false in games/registry.js) */
document.getElementById('stage').addEventListener('pointerdown',e=>{const k=curGame();if(!k||GAMES[k]&&GAMES[k].ripple===false)return;ripple(e.clientX,e.clientY)},{capture:true,passive:true});
