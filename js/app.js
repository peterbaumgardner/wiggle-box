/* Wiggle Box app: home screen, game sessions (open/close), keyboard and the test hook. Loaded after the platform;
   js/kids.js (who's playing, each child's games, bedtime) comes after it and filters the tiles built here. */
/* ---------- home screen: built from games/registry.js ---------- */
const tileHTML=([k,v])=>`<button class="tile t-art" data-g="${k}" style="--c:${v.c}"><img class="tile-art" src="games/${k}/tile.webp" width="640" height="480" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.remove('t-art');this.remove()"><span class="age">Ages ${v.age}</span><span class="medals" aria-hidden="true"></span><span class="ico" aria-hidden="true">${v.icon}</span><h3>${v.title}</h3><p>${v.blurb}</p></button>`;
$('#jump').innerHTML=`<button class="jump" data-j="all">⭐ All</button>`+SECTIONS.map(s=>`<button class="jump" data-j="${s.key}">${s.icon} ${s.title}</button>`).join('');
let homeTab='all';try{homeTab=localStorage.getItem('wb-tab')||'all'}catch(e){}
function setTab(k,save){homeTab=k;document.querySelectorAll('#jump .jump').forEach(b=>b.classList.toggle('on',b.dataset.j===k));document.querySelectorAll('#sections .sec').forEach(s=>s.hidden=k!=='all'&&!s.classList.contains('sec-'+k));if(save){try{localStorage.setItem('wb-tab',k)}catch(e){}$('#home').scrollTop=0}}
$('#jump').addEventListener('click',e=>{const a=e.target.closest('[data-j]');if(!a)return;setTab(a.dataset.j,true);tone(520,.08,'sine',.1)});
$('#sections').innerHTML=SECTIONS.map(({key:k,title:t,blurb:d})=>`<section class="sec sec-${k}" id="sec-${k}"><div class="sec-h"><h2>${t}</h2><p>${d}</p></div>
  <div class="grid grid-${k}">${Object.entries(GAMES).filter(([,v])=>v.section===k).sort((a,b)=>a[1].order-b[1].order).map(tileHTML).join('')}</div></section>`).join('');
setTab(SECTIONS.some(x=>x.key===homeTab)?homeTab:'all');
document.querySelectorAll('#sections .tile').forEach((t,i)=>t.style.setProperty('--i',i%12));
/* ---------- progress on the tiles: up to three medal stars per game (1, 5 and 15 stars won there) and a ✨ on
   games this child has never opened. Growth only: nothing on a tile ever goes down. ---------- */
let guestPlays={};try{guestPlays=JSON.parse(localStorage.getItem('wb-plays')||'{}')||{}}catch(e){}
const playsOf=k=>{const a=players.active;return a.length?Math.max(...a.map(kid=>(players.rec(kid).plays||{})[k]||0)):(guestPlays[k]||0)};
function notePlay(k){const a=players.active;if(a.length)for(const kid of a){const r=players.rec(kid);r.plays=r.plays||{};r.plays[k]=(r.plays[k]||0)+1;players.touch(kid)}
  else{guestPlays[k]=(guestPlays[k]||0)+1;try{localStorage.setItem('wb-plays',JSON.stringify(guestPlays))}catch(e){}}}
function paintMedals(){document.querySelectorAll('#sections .tile').forEach(t=>{const k=t.dataset.g,n=gameStars(k),m=[1,5,15].filter(x=>n>=x).length,el=t.querySelector('.medals');
  if(el)el.innerHTML=(playsOf(k)?'':'<i class="tnew">✨</i>')+[0,1,2].map(i=>`<i class="${i<m?'on':''}">★</i>`).join('');t.classList.toggle('t-gold',m===3)})}
paintMedals();document.addEventListener('wb-players',paintMedals);
/* a little seasonal magic on the home screen: snow in December and January */
{const m=new Date().getMonth();if(m===11||m===0){const sn=document.createElement('div');sn.className='snow';sn.setAttribute('aria-hidden','true');
  sn.innerHTML=Array.from({length:22},(_,i)=>`<i style="left:${(i*4.6+Math.random()*3).toFixed(1)}%;animation-delay:${(-Math.random()*14).toFixed(1)}s;animation-duration:${(9+Math.random()*8).toFixed(1)}s;font-size:${(10+Math.random()*16).toFixed(0)}px">❄</i>`).join('');$('#home').prepend(sn)}}
/* ▶ Keep playing: one big button back into the game this child played last */
const againEl=document.createElement('button');againEl.className='keepgo';againEl.hidden=true;$('#sections').before(againEl);
const lastKey=()=>'wb-last-'+(players.active.length?players.active.map(k=>k.id).sort().join('+'):'guest');
function paintAgain(){let k=null;try{k=localStorage.getItem(lastKey())}catch(e){}const G=k&&GAMES[k],t=G&&document.querySelector(`#sections .tile[data-g="${k}"]`);
  againEl.hidden=!G||!t||t.classList.contains('kid-off')||document.body.classList.contains('wb-picking');if(G){againEl.dataset.g=k;againEl.style.setProperty('--c',G.c);againEl.innerHTML=`<span class="keepgo-ico" aria-hidden="true"><img src="games/${k}/tile.webp" alt=""></span><span class="keepgo-t"><small>▶ Keep playing</small><b>${G.title}</b></span>`}}
againEl.addEventListener('click',()=>{if(againEl.dataset.g)open(againEl.dataset.g)});
document.addEventListener('wb-players',()=>setTimeout(paintAgain,0));setTimeout(paintAgain,0);
function animIn(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),900)}
let cur=null,homeScroll=0,lastTile=null;
/* One game session. Everything a game starts (timers, frames, listeners, observers, sounds) is registered here,
   so leaving the game stops all of it, even if the child taps Back before the game has finished starting. */
const STEP=1000/60;
function session(){
  const timers=new Set(),ends=[],frames=new Set(),loops=new Set();
  return {alive:true,kl:[],ku:[],key(fn){this.kl.push(fn)},keyFirst(fn){this.kl.unshift(fn)},keyUp(fn){this.ku.push(fn)},
    later(fn,ms){if(!this.alive)return 0;const t=setTimeout(()=>{timers.delete(t);if(this.alive)fn()},ms);timers.add(t);return t},clear(){timers.forEach(clearTimeout);timers.clear()},
    raf(fn){if(!this.alive)return 0;const id=requestAnimationFrame(t=>{frames.delete(id);if(this.alive)fn(t)});frames.add(id);return id},
    /* Fixed 60-steps-per-second game loop. fn(dt,t) always gets dt = 1/60 s, so motion and physics run at the same speed
       on 60 Hz, 120 Hz and slow screens. A slow frame runs at most two steps (never a spiral), and a long pause
       (hidden tab, sleeping tablet) resumes without a jump. */
    loop(fn){const L={id:0,last:performance.now(),acc:STEP};loops.add(L);
      const tick=t=>{if(!this.alive)return;let dt=t-L.last;L.last=t;if(dt<0||dt>250)dt=STEP;
        if(document.hidden)L.acc=0;else{L.acc+=dt;let n=0;while(L.acc>=STEP-1&&n<2){L.acc-=STEP;n++;
          /* one bad frame no longer kills the game: the error is logged once and play goes on; only a frame that keeps
             failing (half a second in a row) stops the loop */
          try{fn(STEP,t);L.err=0}catch(e){if(!L.err)console.error(e);if(++L.err>30){loops.delete(L);
            /* say so instead of freezing: the child taps Back and the game starts fresh */
            const st=$('#stage');if(st&&!st.querySelector('.loading'))st.insertAdjacentHTML('beforeend','<div class="loading">Oops! Tap ← and try again.</div>');
            try{learn.say('Oops! Tap the back arrow and try again.')}catch(e){}return}}}if(L.acc>STEP)L.acc=0}
        if(this.alive)L.id=requestAnimationFrame(tick)};
      L.id=requestAnimationFrame(tick)},
    /* listen on something that outlives the game (window, document, the stage); removed automatically on exit */
    listen(target,type,fn,opts){target.addEventListener(type,fn,opts);ends.push(()=>target.removeEventListener(type,fn,opts))},
    onEnd(fn){if(!this.alive){try{fn()}catch(e){}return}ends.push(fn)},
    stop(){if(!this.alive)return;this.alive=false;this.clear();frames.forEach(cancelAnimationFrame);frames.clear();loops.forEach(L=>cancelAnimationFrame(L.id));loops.clear();
      ends.splice(0).forEach(f=>{try{f()}catch(e){console.warn('cleanup',e)}});try{voice.stop()}catch(e){}}};
}
/* Open a game: show its screen at once, load its files (only the first time), then start it.
   If the child taps Back while it loads, nothing starts. */
function open(k){
  const G=GAMES[k];if(!G)return;
  if(cur){closePop();cur.stop();cur=null}   /* a second tap while a game is still starting: start it once, cleanly */
  homeScroll=$('#home').scrollTop;lastTile=k;$('#home').hidden=true;$('#game').hidden=false;$('#gtitle').textContent=G.title;
  $('#game').dataset.layout=G.layout||'';$('#game').dataset.g=k;animIn($('#game'),'enter');notePlay(k);try{localStorage.setItem(lastKey(),k)}catch(e){}
  if(typeof bgm==='object')bgm.mood(G.music==='off'?'off':G.music||G.section);
  const stage=$('#stage');stage.className='stage'+(G.stageClass?' '+G.stageClass:'');
  const g=cur=session();
  stage.innerHTML=typeof G.init==='function'?'':'<div class="loading">Getting the game ready…</div>';
  tone(520,.12,'triangle');tone(780,.15,'triangle',.2,.08);
  /* say the game's name with the tap, so a child who can't read hears where they are; the game's first line follows it (recorded: tools/voice-lines.mjs) */
  if(typeof voice==='object')voice.prime(k);if(typeof learn==='object')learn.say(G.title+'!',{lead:true});
  /* each game gets its own history entry, so the Android Back button (and a browser's back) comes home instead of leaving the app */
  try{if(history.state&&history.state.wb==='game')history.replaceState({wb:'game'},'','#'+k);else history.pushState({wb:'game'},'','#'+k)}catch(e){}
  if(typeof rewards!=='undefined')rewards.enter(k);   /* the players' pets ride along in the top bar */
  const oops=(e,what)=>{console.error(e);if(g.alive&&cur===g)stage.innerHTML=`<div class="loading">Oops! This game ${what}. Tap ← and try again.</div>`};
  loadGame(k).then(()=>requestAnimationFrame(()=>{if(!g.alive||cur!==g)return;
    stage.innerHTML='';
    try{G.init(stage,g)}catch(e){oops(e,'got stuck');return}
    stage.querySelectorAll('.dock .drow.els').forEach(compactBar);if(typeof coach==='object')try{coach.start(k,stage,g)}catch(e){console.warn('coach',e)}try{stage.setAttribute('tabindex','-1');stage.focus({preventScroll:true})}catch(e){}if(window.WiggleBox)WiggleBox.ready=k}),
    e=>oops(e,'could not load'));
}
function home(){closePop();if(window.WiggleBox)WiggleBox.ready=null;if(cur){cur.stop();cur=null}if(typeof rewards!=='undefined')rewards.leave();$('#stage').innerHTML='';$('#game').dataset.layout='';$('#game').dataset.g='';$('#game').hidden=true;$('#home').hidden=false;animIn($('#home'),'enter');paintMedals();paintAgain();if(typeof bgm==='object')bgm.mood('home');$('#home').scrollTop=homeScroll;tone(400,.12,'triangle');
  const t=lastTile&&document.querySelector(`.tile[data-g="${lastTile}"]`);if(t)try{t.focus({preventScroll:true})}catch(e){}
  try{if(history.state&&history.state.wb==='game')history.back();else history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(typeof kids!=='undefined')kids.onHome()}
$('#sections').addEventListener('click',e=>{const t=e.target.closest('.tile');if(t)open(t.dataset.g)});
$('#back').addEventListener('click',home);
addEventListener('keyup',e=>{if(cur)for(const fn of cur.ku)fn(e)});
addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(openPop){e.preventDefault();closePop();return}const panel=document.querySelector('.discpanel:not([hidden])');if(panel){e.preventDefault();panel.hidden=true;return}
    if(cur){e.preventDefault();home()}return}
  const tag=(e.target&&e.target.tagName)||'',inField=tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT';
  if(cur){if(inField&&!/^(Enter| )$/.test(e.key))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
    /* let Enter/Space activate a focused button normally */
    if((e.key==='Enter'||e.key===' ')&&tag==='BUTTON'&&!e.target.closest('.stage canvas'))return;
    for(const fn of cur.kl){if(fn(e)===true){e.preventDefault();return}}return}
  /* home: arrow keys move between game tiles */
  if(/^Arrow/.test(e.key)){const tiles=[...document.querySelectorAll('.tile')].filter(t=>t.offsetParent),i=tiles.indexOf(document.activeElement);if(i<0){tiles[0].focus();e.preventDefault();return}
    const r=tiles[i].getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let best=null,bd=1e9;
    for(const t of tiles){if(t===tiles[i])continue;const q=t.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy;
      const ok={ArrowLeft:dx<-5&&Math.abs(dy)<r.height*.6,ArrowRight:dx>5&&Math.abs(dy)<r.height*.6,ArrowUp:dy<-5,ArrowDown:dy>5}[e.key];if(!ok)continue;const d=Math.abs(dx)+Math.abs(dy)*1.5;if(d<bd){bd=d;best=t}}
    if(best){best.focus();best.scrollIntoView({block:'nearest',behavior:'smooth'});e.preventDefault()}}
});
/* read-only handle for the automated test suite: lets tests read game state; nothing here changes gameplay */
window.WiggleBox={games:GAMES,sections:SECTIONS,ready:null,get current(){return cur},load:loadGame};
const start=location.hash.slice(1);if(GAMES[start])open(start);
addEventListener('popstate',()=>{if(cur&&!(history.state&&history.state.wb==='game'))home()});
addEventListener("hashchange",()=>{const k=location.hash.slice(1);if(GAMES[k]){if(cur)home();open(k)}else if(cur)home()});
