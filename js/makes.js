/* Saved makes: a child's bridges, circuits, physics worlds and maths pictures, kept in this browser (nothing leaves the
   device). Each game keeps up to 8 per player, newest first, each with a small picture so no reading is needed.
   makesBar(bar, {game, canvas, get(), put(data)}) adds 💾 Keep and 📂 My makes to a game's top bar.
   get() returns plain JSON for what is on screen (or null if there is nothing to keep); put(data) rebuilds it. */
function makesBar(bar,{game,canvas,get,put}){
  const MAX=8,key=()=>{const a=typeof players==='object'&&players.active;return'wb-make-'+(a&&a.length?a[0].id:'guest')+'-'+game};
  const load=()=>{try{const v=JSON.parse(localStorage.getItem(key())||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}};
  const store=v=>{try{localStorage.setItem(key(),JSON.stringify(v));return true}catch(e){return false}};
  function thumb(){try{const t=document.createElement('canvas'),w=120,h=Math.max(40,Math.round(w*canvas.height/Math.max(1,canvas.width)));t.width=w;t.height=Math.min(h,120);
    t.getContext('2d').drawImage(canvas,0,0,t.width,t.height);return t.toDataURL('image/jpeg',.6)}catch(e){return''}}
  const keep=document.createElement('button'),open=document.createElement('button');
  keep.className=open.className='pbtn small';keep.type=open.type='button';keep.innerHTML='💾 Keep';open.innerHTML='📂 My makes';keep.dataset.mk='keep';open.dataset.mk='open';
  bar.append(keep,open);
  keep.addEventListener('click',()=>{const d=get();if(!d){buzz();return}const v=load();v.unshift({d,p:thumb(),t:Date.now()});
    while(v.length>MAX)v.pop();if(!store(v)){v.pop();store(v)}tone(880,.1,'triangle');tone(1175,.14,'triangle',.12,.08);
    const r=keep.getBoundingClientRect();floaty(keep.closest('.stage')||document.body,r.left+r.width/2,r.top+40,'💾');learn.say('Saved!')});
  open.addEventListener('click',()=>{const v=load();
    popMenu(open,v.length?`<div class="mk-grid">${v.map((m,i)=>`<div class="mk-item"><button class="mk-pic" data-i="${i}" aria-label="Make ${i+1}">${m.p?`<img src="${m.p}" alt="">`:'🧩'}</button><button class="mk-del" data-del="${i}" aria-label="Remove">🗑</button></div>`).join('')}</div>`
      :`<div class="mk-empty">💾 ➜ 📂</div>`,b=>{
      if(b.dataset.del!=null){const w=load();w.splice(+b.dataset.del,1);store(w);tone(300,.08);return true}
      if(b.dataset.i!=null){const m=load()[+b.dataset.i];if(m)try{put(m.d);tone(660,.1,'triangle')}catch(e){buzz()}}})});
  return{keep,open}}
