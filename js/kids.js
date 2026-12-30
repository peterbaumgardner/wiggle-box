/* The players on the home screen: "Who's playing?" with a big face per child, the first-run welcome, the form a
   grown-up fills in to add a child (also used by the grown-ups view), each child's own set of games, and bedtime.
   Data lives in js/players.js. Loaded after js/app.js, because it filters the tiles app.js builds. */
const kids=(()=>{
  const box=document.getElementById('players');
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let picking=players.kids.length>0,together=false,chosen=new Set();

  /* show only the games the children playing can see (all of them for the guest) */
  /* and of those, the shelf first: the rest wait behind "More games" (js/players.js shelfFor) */
  let more=false;const moreBtn=document.createElement('button');moreBtn.className='kid-morebtn';moreBtn.type='button';
  document.getElementById('sections').after(moreBtn);
  moreBtn.addEventListener('click',()=>{more=!more;tone(more?660:520,.08,'sine');filter();if(more)moreBtn.previousElementSibling.querySelector('.tile.kid-more')?.scrollIntoView({behavior:'smooth',block:'center'})});
  /* a guest (nobody picked) gets the registry's picks up to a year above the guest age (js/players.js youngest), the rest behind More games */
  function filter(){const a=players.active,keys=new Set(a.length?a.flatMap(players.gamesFor):Object.keys(GAMES)),
      shelf=new Set(a.length?a.flatMap(players.shelfFor):Object.keys(GAMES).filter(k=>GAMES[k].pick&&(parseInt(GAMES[k].age)||0)<=players.youngest()+1));
    const extra=keys?[...keys].filter(k=>!shelf.has(k)).length:0;
    document.querySelectorAll('#sections .tile').forEach(t=>{t.classList.toggle('kid-off',!!keys&&!keys.has(t.dataset.g));t.classList.toggle('kid-more',!!keys&&keys.has(t.dataset.g)&&!shelf.has(t.dataset.g))});
    document.body.classList.toggle('wb-more',more);
    moreBtn.hidden=!extra;moreBtn.innerHTML=more?'⬆️ Fewer games':`<span aria-hidden="true">🎁</span> More games <b>${extra}</b>`;
    document.querySelectorAll('#sections .sec').forEach(s=>s.classList.toggle('kid-off',!!keys&&!s.querySelector(more?'.tile:not(.kid-off)':'.tile:not(.kid-off):not(.kid-more)')));
    document.body.classList.toggle('wb-kid',!!keys);
    if(keys)document.querySelectorAll('#sections .sec').forEach(s=>s.hidden=false);else setTab(homeTab)}

  const face=(k,extra='')=>`<span class="who-face" style="--kc:${k.color}">${k.face}${extra}</span>`;
  function render(){const K=players.kids,A=players.active;
    document.body.classList.toggle('wb-picking',picking&&K.length>0);
    if(!K.length){box.innerHTML=players.skipped?`<button class="pill btn who-addsmall" data-p="add">👨‍👩‍👧 Add players</button>`
      :`<div class="who-welcome"><span class="who-wave" aria-hidden="true">👋</span><div><h2>Who's playing?</h2>
        <p>Add each child with a name, age and face. Each one gets their own pet, games and sticker book. It takes a minute and stays on this device.</p></div>
        <div class="who-btns"><button class="who-go" data-p="add">＋ Add a player</button><button class="who-skip" data-p="skip">Just play</button></div></div>`;
      filter();return}
    if(picking){box.innerHTML=`<div class="who-pick"><h2>${together?'Who is playing together?':"Who's playing?"}</h2><div class="who-grid">
        ${K.map(k=>`<button class="who-kid${together&&chosen.has(k.id)?' on':''}" data-kid="${k.id}" aria-label="${esc(k.name)}" aria-pressed="${together&&chosen.has(k.id)}">
          ${face(k)}<span class="who-pet">${rewards.petSVG(k,players.rec(k))}</span><b>${esc(k.name)}</b></button>`).join('')}
        <button class="who-kid who-add" data-p="add" aria-label="Add a player"><span class="who-face">＋</span></button></div>
        ${K.length>1?`<div class="who-btns">${together?`<button class="who-go" data-p="play" ${chosen.size?'':'disabled'}>▶ Play</button><button class="who-skip" data-p="alone">✕</button>`
          :`<button class="who-skip who-tog" data-p="together">👫 Together</button>`}</div>`:''}</div>`;
      filter();return}
    box.innerHTML=`<div class="who-bar">${A.map(k=>`<button class="who-me" data-book="${k.id}" aria-label="${esc(k.name)}'s pet and stickers" style="--kc:${k.color}">
        <span class="who-pet">${rewards.petSVG(k,players.rec(k),{sleep:players.isBedtime()})}</span>${face(k)}<b>${esc(k.name)}</b>
        <span class="who-lv" aria-label="Level ${rewards.levelOf(players.rec(k))}"><i>${rewards.levelOf(players.rec(k))}</i><u><s style="width:${Math.round(rewards.levelPart(players.rec(k))*100)}%"></s></u></span></button>`).join('')}
      ${A.length===1?`<button class="back who-isl" data-isl="${A[0].id}" aria-label="${esc(A[0].name)}'s island">🏝️</button>`:''}<button class="back who-switch" data-p="switch" aria-label="Change player">👥</button></div>
      ${A.length===1?goalsHTML(A[0]):''}`;
    filter()}

  /* today's three picture goals (js/rewards.js goals): tap one to play it; a tick shows it is done */
  function goalsHTML(kid){const G=rewards.goals(kid);if(!G.list.length)return'';
    return`<div class="goals" aria-label="Today's goals">${G.list.map(k=>`<button class="goal${G.done.includes(k)?' done':''}" data-goal="${k}" aria-label="${GAMES[k].title}${G.done.includes(k)?', done':''}" style="--c:${GAMES[k].c}"><img src="games/${k}/tile.webp" alt="">${G.done.includes(k)?'<i aria-hidden="true">✓</i>':''}</button>`).join('')}${G.paid?'<span class="goal-all" aria-hidden="true">🌟</span>':''}</div>`}
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=b.dataset.p;
    if(b.dataset.goal&&GAMES[b.dataset.goal]){tone(660,.08,'triangle');open(b.dataset.goal);return}
    if(b.dataset.isl){const k=players.find(b.dataset.isl);if(k&&typeof island==='object'){tone(700,.1,'triangle');island.open(k)}return}
    if(p==='add'){edit(null,kid=>{if(kid&&!players.active.length&&players.kids.length===1){players.pick([kid.id]);picking=false}render()});return}
    if(p==='skip'){players.skip();return}
    if(p==='switch'){picking=true;together=false;chosen.clear();tone(520,.08,'sine');render();return}
    if(p==='together'){together=true;chosen=new Set();render();return}
    if(p==='alone'){together=false;render();return}
    if(p==='play'&&chosen.size){players.pick([...chosen]);picking=false;together=false;cheer();return}
    if(b.dataset.kid){const id=b.dataset.kid;
      if(together){chosen.has(id)?chosen.delete(id):chosen.add(id);tone(chosen.has(id)?700:450,.08,'triangle');render();return}
      players.pick([id]);picking=false;cheer();return}
    if(b.dataset.book){const k=players.find(b.dataset.book);if(k){tone(700,.1,'triangle');rewards.openBook(k)}}});
  document.addEventListener('wb-players',render);
  /* the first touch on the home screen speaks the screen's one question, so a child who can't read knows what to do */
  let told=false;document.getElementById('home').addEventListener('pointerdown',()=>{if(told)return;told=true;
    setTimeout(()=>{if($('#home').hidden)return;   /* the first touch opened a game */
      if(!players.kids.length&&!players.skipped)learn.say('Hi! A grown-up can add each child here. Or tap Just play to start.');
      else if(picking&&players.kids.length)learn.say("Who's playing? Tap your face.");else learn.say('Pick a game to play!')},250)},{capture:true});

  /* ---------- the add / edit form: name, age, face, colour. Quick: two taps and a name. ---------- */
  function edit(kid,done){const v=kid?{...kid}:{name:'',age:4,face:pick(players.FACES),color:pick(players.COLORS)};
    const el=document.createElement('div');el.className='grown kidform';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','kidform-h');
    const draw=()=>{el.innerHTML=`<form class="grown-in kidform-in"><h2 id="kidform-h">${kid?'Change player':'Add a player'}</h2>
      <label class="kidform-l">Name or nickname<input name="name" maxlength="20" autocomplete="off" value="${esc(v.name)}" placeholder="Name"></label>
      <div class="kidform-l">Age</div><div class="kidform-row">${players.AGES.map(a=>`<button type="button" class="kidform-c${v.age===a?' on':''}" data-age="${a}">${a===10?'10+':a}</button>`).join('')}</div>
      <div class="kidform-l">Face</div><div class="kidform-row">${players.FACES.map(f=>`<button type="button" class="kidform-c kidform-f${v.face===f?' on':''}" data-face="${f}">${f}</button>`).join('')}</div>
      <div class="kidform-l">Colour</div><div class="kidform-row">${players.COLORS.map(c=>`<button type="button" class="kidform-c kidform-dot${v.color===c?' on':''}" data-col="${c}" style="--d:${c}" aria-label="colour ${c}"></button>`).join('')}</div>
      <p class="grown-tip">The age picks which games show at first. You can change them any time: hold the ⭐ for two seconds.</p>
      <div class="grown-row"><button type="button" data-f="cancel">Cancel</button><button type="submit" class="grown-close">${kid?'Save':'Add'}</button></div></form>`};
    draw();document.body.appendChild(el);
    const close=val=>{el.remove();done&&done(val)};
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target===el)close(null);return}
      const name=el.querySelector('[name=name]').value;
      if(b.dataset.age){v.name=name;v.age=+b.dataset.age;draw()}else if(b.dataset.face){v.name=name;v.face=b.dataset.face;draw()}
      else if(b.dataset.col){v.name=name;v.color=b.dataset.col;draw()}else if(b.dataset.f==='cancel')close(null)});
    el.addEventListener('submit',e=>{e.preventDefault();v.name=el.querySelector('[name=name]').value.trim()||'Player '+(players.kids.length+(kid?0:1));
      /* a new age brings that age's games, unless a grown-up picked games by hand */
      const fields={name:v.name,age:v.age,face:v.face,color:v.color};
      close(kid?players.edit(kid.id,fields):players.add(fields));tone(660,.1,'triangle');tone(880,.12,'triangle',.12,.08)});
    el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close(null)}});
    if(!kid)setTimeout(()=>{try{el.querySelector('[name=name]').focus()}catch(e){}},50)}

  /* ---------- bedtime: the pet gets sleepy, play winds down, and the home screen says goodnight ---------- */
  const sleep=document.createElement('div');sleep.className='sleep';sleep.hidden=true;sleep.setAttribute('role','dialog');sleep.setAttribute('aria-label','Bedtime');document.body.appendChild(sleep);
  let bed=false,windT=0,holdT=0;
  function showSleep(){const a=players.active.length?players.active:players.kids;
    sleep.innerHTML=`<div class="sleep-in"><button class="sleep-moon" aria-label="Grown-ups only">🌙</button>
      <div class="sleep-pets">${a.map(k=>`<span class="who-pet">${rewards.petSVG(k,players.rec(k),{sleep:true})}</span>`).join('')}</div>
      <h2>Goodnight!</h2><p>Everyone is sleeping now. See you in the morning.</p></div>`;
    sleep.hidden=false;tone(392,.4,'sine',.08);tone(330,.5,'sine',.08,.3)}
  sleep.addEventListener('pointerdown',e=>{if(!e.target.closest('.sleep-moon'))return;clearTimeout(holdT);holdT=setTimeout(()=>{const go=()=>{players.snooze(20);check()};window.WiggleBoxGrownups?WiggleBoxGrownups.gate(go):go()},2000)});
  for(const t of['pointerup','pointercancel','pointerleave'])sleep.addEventListener(t,()=>clearTimeout(holdT));
  sleep.addEventListener('contextmenu',e=>e.preventDefault());
  function check(){const b=players.isBedtime();rewards.sleepy(b);if(typeof bgm==='object')bgm.stop(b);
    if(!b){bed=false;clearTimeout(windT);sleep.hidden=true;return}
    if(!$('#game').hidden){if(!bed)rewards.toast('🌙','Getting sleepy. Time to say goodnight soon.');bed=true;
      if(!windT)windT=setTimeout(()=>{windT=0;if(players.isBedtime()&&!$('#game').hidden)home()},180000)}
    else{bed=true;showSleep()}}
  setInterval(check,20000);document.addEventListener('wb-players',check);

  render();check();
  return{render,edit,onHome(){if(players.isBedtime())showSleep();render()},get picking(){return picking}};
})();
