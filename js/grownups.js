/* The grown-ups view: the players (add, change, remove, choose their games, save to a file and load on another
   device), bedtime, what each child practised, the spoken-words and "Talk about it" switches, export and reset.
   Opens with a two-second press on the ⭐ counter on the home screen (or Shift+G there), so a child tapping around
   won't open it by accident. Data comes from js/players.js and js/learn.js and never leaves the device. */
(()=>{
  const pill=document.querySelector('#home .hud .pill:not(.btn)');
  if(!pill)return;
  let holdT=0;
  const cancel=()=>{clearTimeout(holdT);pill.classList.remove('holding')};
  pill.addEventListener('pointerdown',()=>{cancel();pill.classList.add('holding');holdT=setTimeout(()=>{pill.classList.remove('holding');gate(open)},2000)});
  for(const t of ['pointerup','pointercancel','pointerleave'])pill.addEventListener(t,cancel);
  pill.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{if(e.key==='G'&&e.shiftKey&&!document.getElementById('home').hidden&&!document.querySelector('.grown'))open()});

  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let seeing=null;   /* whose practice the view shows: a player id, or null for the guest */
  /* the grown-up check: a times-table answer typed on a number pad (6-9 times 6-9). No choices are shown, so tapping
     around never gets in (a 4-choice question let a random tap through one time in four). Three wrong answers lock it
     for a minute. Purchases (js/shop.js) ask it again every time. */
  /* the lock outlives a reload (saved on this device), and every wrong answer brings a new question */
  let fails=0,lockUntil=0;try{lockUntil=Math.min(+localStorage.getItem('wb-gate-lock')||0,Date.now()+60000)}catch(e){}
  function gate(pass,title){document.querySelector('.gw-gate')?.remove();
    const el=document.createElement('div');el.className='grown gw-gate';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    if(Date.now()<lockUntil){el.innerHTML=`<div class="grown-in"><h2>Grown-ups</h2><p>Too many tries. Try again in a minute.</p><div class="grown-row"><button class="grown-close">OK</button></div></div>`;
      document.body.appendChild(el);el.addEventListener('click',e=>{if(e.target===el||e.target.closest('button'))el.remove()});return}
    let a,b,r,typed='';const ask=()=>{a=6+Math.floor(Math.random()*4);b=6+Math.floor(Math.random()*4);r=a*b};ask();
    const draw=()=>{el.innerHTML=`<div class="grown-in gw-pad"><h2>Grown-ups</h2><p>${title||'Type the answer'}: ${a} × ${b}</p>
      <div class="gw-typed" aria-live="polite">${typed||'&nbsp;'}</div>
      <div class="gw-keys">${[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(k=>`<button data-key="${k}"${k==='OK'?' class="grown-close"':''}>${k}</button>`).join('')}</div>
      <div class="grown-row"><button data-key="back">Back</button></div></div>`};
    draw();document.body.appendChild(el);
    el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t){if(e.target===el)el.remove();return}const k=t.dataset.key;
      if(k==='back'){el.remove();return}
      if(k==='⌫'){typed=typed.slice(0,-1);draw();return}
      if(k==='OK'){if(+typed===r&&typed){fails=0;el.remove();pass();return}
        fails++;typed='';if(fails>=3){fails=0;lockUntil=Date.now()+60000;try{localStorage.setItem('wb-gate-lock',String(lockUntil))}catch(e){}el.remove();return}ask();draw();el.querySelector('.gw-typed').textContent='Not quite, try again';return}
      if(typed.length<3){typed+=k;draw()}});
    el.addEventListener('keydown',e=>{if(/^[0-9]$/.test(e.key)&&typed.length<3){typed+=e.key;draw()}else if(e.key==='Backspace'){typed=typed.slice(0,-1);draw()}
      else if(e.key==='Enter')el.querySelector('[data-key="OK"]').click();else if(e.key==='Escape'){e.stopPropagation();el.remove()}});
    el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}
  function open(){
    const K=players.kids;if(seeing&&!players.find(seeing))seeing=null;if(!seeing&&K.length)seeing=(players.active[0]||K[0]).id;
    const who=seeing&&players.find(seeing),key=who?players.learnKey(who):'wb-learn-v1';
    const S=learn.summary(learn.dataFor(key)),max=Math.max(1,...S.map(a=>a.total)),set=learn.settings,bed=players.bedtime;let armed=false,armedKid=null;
    const el=document.createElement('div');el.className='grown';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','grown-h');
    const toggle=(k,icon,label,help)=>`<button class="grown-t${set[k]?' on':''}" data-set="${k}" aria-pressed="${!!set[k]}"><span>${icon}</span><b>${label}</b><em>${set[k]?'On':'Off'}</em><small>${help}</small></button>`;
    el.innerHTML=`<div class="grown-in">
      <h2 id="grown-h">For grown-ups</h2>
      <p>Everything is kept only on this device: no accounts, no photos, no voices, nothing sent anywhere.</p>
      <h3>Players</h3>
      <div class="gw-kids">${K.length?K.map(k=>{const r=players.rec(k);return`<div class="gw-kid" style="--kc:${k.color}"><span class="who-face">${k.face}</span>
        <div class="gw-who"><b>${esc(k.name)}</b><small>Age ${k.age===10?'10+':k.age} · ⭐ ${r.stars} · ${Object.keys(r.stickers).length} stickers · ${players.gamesFor(k).length} games</small></div>
        <div class="gw-acts"><button data-k="edit" data-id="${k.id}" aria-label="Change ${esc(k.name)}">✏️</button><button data-k="games" data-id="${k.id}" aria-label="Choose ${esc(k.name)}'s games">🎮</button>
        <button data-k="file" data-id="${k.id}" aria-label="Save ${esc(k.name)} to a file">💾</button><button data-k="remove" data-id="${k.id}" aria-label="Remove ${esc(k.name)}">🗑️</button></div></div>`}).join('')
        :'<p class="grown-tip">No players yet: everyone plays as a guest and shares one set of stars.</p>'}</div>
      <div class="grown-row"><button data-k="add">＋ Add a player</button><button data-k="load">📂 Load a player file</button><input type="file" accept=".json,application/json" hidden class="gw-file"></div>
      <p class="grown-tip gw-msg" aria-live="polite">A player file moves a child (pet, stickers, practice) to another tablet. Keep it private: it has their name and age.</p>
      ${typeof shop==='object'?`<h3>Extras</h3><div class="gw-extras"><span aria-hidden="true">🛍️</span><div><b>Every game is free.</b> Extras add looks for the pets, home screen and island, for every child here.${Object.keys(shop.owned).length?` <span class="grown-ok">${shop.owns('supporter')?'Thank you for supporting Wiggle Box':Object.keys(shop.owned).length+' owned.'}</span>`:''}</div><button data-k="shop">See Extras</button></div>`:''}
      <h3>Bedtime</h3>
      <div class="gw-bed">${toggle2('bed','🌙','Bedtime',bed.on,'The pet falls asleep and the games wind down gently.')}
        <label>Sleep at <input type="time" data-k="sleep" value="${bed.sleep}"></label><label>Wake at <input type="time" data-k="wake" value="${bed.wake}"></label></div>
      <h3>Practice${K.length?'':' on this device'}</h3>
      ${K.length?`<div class="gw-see">${K.map(k=>`<button data-k="see" data-id="${k.id}" class="${k.id===seeing?'on':''}">${k.face} ${esc(k.name)}</button>`).join('')}</div>`:''}
      <div class="grown-areas">${S.map(a=>`<div class="grown-a"><div class="grown-ah"><span>${a.icon}</span><b>${a.name}</b><span class="grown-n">${a.total}</span></div>
        <span class="grown-bar"><i style="width:${Math.round(a.total/max*100)}%"></i></span>
        <small>${a.skills.length?a.skills.slice(0,4).map(s=>`${esc(s.name)} ${s.seen+s.tries}${s.tries?` <span class="grown-ok">(${Math.round(s.ok/s.tries*100)}% right${s.level?`, level ${s.level+1}`:''})</span>`:''}`).join(' · '):'nothing yet'}</small></div>`).join('')}</div>
      <h3>Settings</h3>
      <div class="grown-ts">${toggle2('guest','🧒','Guests play as big kids',players.guestAge===7,'Off: anyone playing without a player gets the simple tools for little ones; on: the full tools for 7 and up')}${toggle('voice','🗣️','Spoken words','Games say letters, numbers and names out loud.')}${toggle('talk','💬','Talk about it','Now and then a game shows one open question to talk about together.')}</div>
      <p class="grown-tip">The best way to use Wiggle Box: play alongside, and ask the "Talk about it" questions out loud.</p>
      <p class="grown-tip"><a href="privacy.html" target="_blank" rel="noopener">Privacy policy</a></p>
      <div class="grown-row"><button data-g="export">⬇️ Save learning data</button><button data-g="reset">🗑️ Start fresh</button><button data-g="close" class="grown-close">Done</button></div>
    </div>`;
    document.body.appendChild(el);
    const close=()=>{el.remove();try{pill.focus({preventScroll:true})}catch(e){}};
    const again=()=>{el.remove();open()};
    const msg=t=>{el.querySelector('.gw-msg').textContent=t};
    el.addEventListener('click',e=>{
      if(e.target===el){close();return}
      const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,id=b.dataset.id,kid=id&&players.find(id);
      if(b.dataset.set){const k=b.dataset.set,v=!learn.settings[k];learn.set(k,v);b.classList.toggle('on',v);b.setAttribute('aria-pressed',v);b.querySelector('em').textContent=v?'On':'Off';
        if(k==='voice'&&v)learn.say('Spoken words are on!');tone(v?660:440,.1,'triangle')}
      else if(k==='guest'){players.setGuestAge(players.guestAge===7?4:7);again()}
      else if(k==='bed'){players.setBedtime({on:!players.bedtime.on});again()}
      else if(k==='add')kids.edit(null,kid=>{if(kid)seeing=kid.id;again()});
      else if(k==='edit'&&kid)kids.edit(kid,again);
      else if(k==='games'&&kid)pickGames(kid,again);
      else if(k==='file'&&kid)players.exportKid(id);
      else if(k==='remove'&&kid){if(armedKid!==id){armedKid=id;b.textContent='Tap again';msg(`Tap 🗑️ again to remove ${kid.name} and their pet, stickers and practice from this device.`);
          setTimeout(()=>{if(armedKid===id){armedKid=null;if(b.isConnected)b.textContent='🗑️'}},3000)}else{players.remove(id);again()}}
      else if(k==='shop'){el.remove();shop.open(open)}
      else if(k==='load')el.querySelector('.gw-file').click();
      else if(k==='see'){seeing=id;again()}
      else if(b.dataset.g==='export')learn.export(key);
      else if(b.dataset.g==='reset'){if(!armed){armed=true;b.textContent='Tap again to wipe it';setTimeout(()=>{armed=false;if(b.isConnected)b.textContent='🗑️ Start fresh'},3000)}else{learn.reset(key);again()}}
      else if(b.dataset.g==='close')close()});
    el.addEventListener('change',e=>{const t=e.target;
      if(t.dataset.k==='sleep'||t.dataset.k==='wake')players.setBedtime({[t.dataset.k]:t.value});
      else if(t.classList.contains('gw-file')&&t.files[0]){t.files[0].text().then(txt=>{let f=null;try{f=JSON.parse(txt)}catch(err){}
        const r=players.importKid(f);if(typeof r==='string')msg(r);else{seeing=r.id;again()}})}});
    el.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('.kidform,.gw-games')){e.stopPropagation();close()}});
    el.querySelector('.grown-close').focus({preventScroll:true});
  }
  function toggle2(k,icon,label,on,help){return`<button class="grown-t${on?' on':''}" data-k="${k}" aria-pressed="${on}"><span>${icon}</span><b>${label}</b><em>${on?'On':'Off'}</em><small>${help}</small></button>`}

  /* choose which games a child sees. Starts from the games their age fits; "Fit their age" goes back to that. */
  function pickGames(kid,done){let on=new Set(players.gamesFor(kid));const was=[...on].sort().join();
    const el=document.createElement('div');el.className='grown gw-games';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    const draw=()=>{el.innerHTML=`<div class="grown-in"><h2>${kid.face} ${esc(kid.name)}'s games</h2>
      <p>Fewer games make each one easier to find. Tap to show or hide.</p>
      ${SECTIONS.map(s=>`<h3>${s.icon} ${s.title}</h3><div class="gw-glist">${Object.entries(GAMES).filter(([,g])=>g.section===s.key).sort((a,b)=>a[1].order-b[1].order)
        .map(([k,g])=>`<button class="gw-g${on.has(k)?' on':''}" data-gk="${k}" aria-pressed="${on.has(k)}"><span>${g.icon}</span>${g.title}<small>${g.age}</small></button>`).join('')}</div>`).join('')}
      <div class="grown-row"><button data-x="age">Fit their age (${kid.age===10?'10+':kid.age})</button><button data-x="done" class="grown-close">Done</button></div></div>`};
    draw();document.body.appendChild(el);
    /* save only a real change: Done with nothing changed keeps the child's own home shelf (it used to replace it with every
       game), and a list that is exactly "fits their age" goes back to the default so the shelf of picks comes back */
    const close=()=>{const list=Object.keys(GAMES).filter(k=>on.has(k)),now=[...on].sort().join();
      if(now!==was){const age=players.ageGames(kid.age).slice().sort().join();players.edit(kid.id,{games:now===age?null:list})}el.remove();done()};
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target===el)close();return}
      if(b.dataset.gk){const k=b.dataset.gk;on.has(k)?on.delete(k):on.add(k);b.classList.toggle('on');b.setAttribute('aria-pressed',on.has(k))}
      else if(b.dataset.x==='age'){on=new Set(players.ageGames(kid.age));draw()}else if(b.dataset.x==='done')close()});
    el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}})}
  window.WiggleBoxGrownups={open,gate};
})();
