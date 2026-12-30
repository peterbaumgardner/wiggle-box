/* Picture challenge cards for sandbox games. A small card in the corner of the play area shows one goal as pictures
   (no reading needed), e.g. "🌋 + 💧 = ❓". Tapping it reads the goal aloud. When the game reports that goal with
   hit(id), the card cheers, gives a star and moves to the next goal not done yet. Cards never nag or time out.
   challengeCards(host, g, {game, cards:[{id, pic, say}], isDone(id), cls}) → {hit(id), next(), el} */
function challengeCards(host,g,{game,cards,isDone=()=>false,cls=''}){
  if(getComputedStyle(host).position==='static')host.style.position='relative';
  const el=document.createElement('button');el.type='button';el.className='chal-card '+cls;el.hidden=true;el.setAttribute('aria-label','Challenge');host.appendChild(el);
  const got=new Set();let cur=null,busy=false;
  const left=()=>cards.filter(c=>!got.has(c.id)&&!isDone(c.id));
  function next(){busy=false;el.classList.remove('chal-win');cur=left()[0]||null;if(!cur){el.hidden=true;return}
    el.hidden=false;el.innerHTML=`<span class="chal-tag">🎯</span><span class="chal-pic">${cur.pic}</span>`;el.classList.remove('chal-in');void el.offsetWidth;el.classList.add('chal-in')}
  el.addEventListener('click',e=>{e.stopPropagation();if(cur){learn.say(cur.say,{now:true});tone(700,.06,'triangle')}});
  ['pointerdown','touchstart'].forEach(t=>el.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  function hit(id){if(!cards.some(c=>c.id===id)||got.has(id))return;got.add(id);
    if(!cur||cur.id!==id||busy){if(cur&&isDone(cur.id))next();return}
    busy=true;el.classList.add('chal-win');el.querySelector('.chal-tag').textContent='✅';tone(880,.12,'triangle');tone(1320,.2,'triangle',.15,.1);addStar();
    learn.tried(game,GAMES[game]&&GAMES[game].skill||'think.cause',true,'challenge '+id);g.later(next,2200)}
  g.later(next,1200);
  return{hit,next,el}}
