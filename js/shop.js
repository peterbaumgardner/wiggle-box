/* Extras: cosmetic packs a grown-up can buy. Every game stays free; packs only add looks (pet species, patterns, hats,
   home and island themes) and the no-ads switch. The plan and the rules behind it are in docs/PLAY_STORE.md.

   Rules this file keeps (Google Play Families policy, COPPA, FTC kids-purchase cases):
   - the shop lives only inside the grown-ups view, and every purchase asks the typed grown-ups check again
   - every pack shows exactly what is in it and its real-money price before buying; nothing random, no coins
   - a child never sees a price, an offer or "ask a grown-up": in the sticker book a paid look is only a grey lock
   - refunds and restores never take away anything a child earned by playing

   How a purchase works
   - In the Android app (a Trusted Web Activity with Play Billing on) the Digital Goods API is there: prices come from
     Google Play, Buy opens Google Play's own purchase sheet, and the purchase token goes to CONFIG.ackUrl, a small server
     that checks and acknowledges it (Play refunds anything not acknowledged within 3 days; see android/README.md).
     Purchases restore on every start from listPurchases().
   - On the web there is no Play Billing: Buy explains that Extras come with the Android app.
   - Demo: localStorage 'wb-shop-demo' = '1' lets Buy unlock on this device without paying, to try the looks.

   Ownership is for the whole device (every child on the tablet), saved in localStorage 'wb-shop-v1'. */
const shop=(()=>{
  const CONFIG={
    ackUrl:'',          /* the acknowledge server, e.g. https://wigglebox-ack.<account>.workers.dev/ack (server/ack-worker.js) */
    ads:false};         /* the home-screen banner space: off until a Families-certified ad SDK is wired in (docs/PLAY_STORE.md) */
  const PACKS=[
    {id:'pets',pic:'🐲',title:'Pet friends',price:'$1.99',what:'Four new pets to pick from: a dragon, a robot, an octopus and a unicorn.',show:['🐲','🤖','🐙','🦄']},
    {id:'patterns',pic:'🌈',title:'Pet patterns',price:'$0.99',what:'Spots, stripes, stars and rainbow coats for any pet.',show:['🟡','〰️','⭐','🌈']},
    {id:'hats',pic:'👒',title:'Hat wardrobe',price:'$1.99',what:'Twelve more hats: sun hat, helmet, rainbow, butterfly, mushroom, planet, dino, doughnut, strawberry, balloon, snowman and magic wand.',show:['👒','⛑️','🌈','🦋','🍄','🪐','🦕','🍩','🍓','🎈','☃️','🪄']},
    {id:'homes',pic:'🦕',title:'Home screen worlds',price:'$1.99',what:'Dino valley, under the sea, outer space and castle home screens. Each child picks their own.',show:['🦕','🐠','🪐','🏰']},
    {id:'islands',pic:'🏖️',title:'Island seasons',price:'$1.99',what:'Snowy, beach, moon and jungle looks for the garden island.',show:['❄️','🏖️','🌙','🌴']},
    {id:'noads',pic:'🚫',title:'No ads',price:'$0.99',what:'Hides the banner space at the bottom of the home screen for good. (Wiggle Box shows no ads today.)',show:['🚫']},
    {id:'supporter',pic:'💖',title:'Supporter bundle',price:'$9.99',what:'Every pack above, no ads, and every pack added later. Thank you for keeping Wiggle Box free for every family.',show:['🐲','🌈','👒','🦕','🏖️','🚫'],all:true}];
  const SKU=id=>'wb_'+id,KEY='wb-shop-v1',PLAY='https://play.google.com/billing';
  let st={owned:{}};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.owned&&typeof s.owned==='object')st.owned=s.owned}catch(e){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
  const owns=id=>!!(st.owned[id]||st.owned.supporter);
  const demo=()=>{if(window.__wbShopDemo)return true;try{return localStorage.getItem('wb-shop-demo')==='1'}catch(e){return false}};
  const grant=id=>{if(!PACKS.some(p=>p.id===id))return;if(!st.owned[id]){st.owned[id]=Date.now();save();changed()}};
  const changed=()=>{document.dispatchEvent(new CustomEvent('wb-shop'));adSlot()};

  /* ---------- Google Play Billing through the Digital Goods API (Android app only) ---------- */
  let dg=null,prices={};
  const ready=(async()=>{if(!('getDigitalGoodsService'in window))return false;
    try{dg=await window.getDigitalGoodsService(PLAY)}catch(e){dg=null;return false}
    try{for(const d of await dg.getDetails(PACKS.map(p=>SKU(p.id))))prices[d.itemId]=new Intl.NumberFormat(navigator.language,{style:'currency',currency:d.price.currency}).format(d.price.value)}catch(e){}
    await restore(true);return true})();
  async function restore(quiet){if(!dg)return quiet?0:'Restoring works in the Wiggle Box app from Google Play.';let n=0;
    try{for(const p of await dg.listPurchases()){const id=String(p.itemId).replace(/^wb_/,'');if(PACKS.some(x=>x.id===id)){ack(p.itemId,p.purchaseToken);if(!st.owned[id])n++;grant(id)}}}catch(e){return quiet?0:'Google Play could not be reached. Try again with the internet on.'}
    return quiet?n:n?`${n} pack${n>1?'s':''} restored.`:'Everything bought is already here.'}
  /* the server checks the token with Google Play and acknowledges it; sending it again is harmless */
  function ack(sku,token){if(!CONFIG.ackUrl||!token)return Promise.resolve(false);
    return fetch(CONFIG.ackUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sku,token})}).then(r=>r.ok).catch(()=>false)}
  async function buy(id){const p=PACKS.find(x=>x.id===id);if(!p)return'';
    if(owns(id))return`${p.title} is already yours.`;
    if(!dg){if(demo()){grant(id);return`Demo: ${p.title} is unlocked on this tablet.`}return'Extras come with the Wiggle Box app on Google Play. Every game is free here and there.'}
    if(!CONFIG.ackUrl)return'Purchases are not switched on yet. Nothing was charged.';
    let res;try{res=await new PaymentRequest([{supportedMethods:PLAY,data:{sku:SKU(id)}}],{total:{label:'Total',amount:{currency:'USD',value:'0'}}}).show()}catch(e){return'Nothing was bought.'}
    const ok=await ack(SKU(id),res.details&&res.details.purchaseToken);try{await res.complete(ok?'success':'fail')}catch(e){}
    if(ok){grant(id);return`Thank you! ${p.title} is ready.`}
    return'Google Play took the order but it could not be confirmed yet. It will show up after Restore purchases.'}
  const priceOf=p=>prices[SKU(p.id)]||p.price;

  /* ---------- the Extras page (inside the grown-ups view) ---------- */
  function open(back){
    const el=document.createElement('div');el.className='grown shop';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','shop-h');
    let msg=dg?'Prices are from Google Play and include tax where it applies.':'This is the web version: every game is free, and Extras come with the Android app.';
    const draw=()=>{el.innerHTML=`<div class="grown-in">
      <h2 id="shop-h">🛍️ Extras</h2>
      <p>Every game in Wiggle Box is free and stays free. Extras only add looks for the pets, home screen and island, for every child on this tablet. Nothing in them is random, and children never see a price.</p>
      <div class="shop-list">${PACKS.map(p=>`<div class="shop-p${owns(p.id)?' own':''}${p.all?' best':''}"><span class="shop-pic" aria-hidden="true">${p.pic}</span>
        <div class="shop-t"><b>${p.title}</b><small>${p.what}</small><span class="shop-show" aria-hidden="true">${p.show.join(' ')}</span></div>
        ${owns(p.id)?'<span class="shop-own">✓ Yours</span>':`<button data-buy="${p.id}" aria-label="Buy ${p.title} for ${priceOf(p)}">${priceOf(p)}</button>`}</div>`).join('')}</div>
      <p class="grown-tip shop-msg" aria-live="polite">${msg}</p>
      <p class="grown-tip">Purchases go through Google Play and are tied to the Google account on this tablet. Refunds: Google Play, Payments and subscriptions, Budget and order history. A refund never takes away anything a child earned by playing.</p>
      <div class="grown-row"><button data-x="restore">🔄 Restore purchases</button><button data-x="done" class="grown-close">Done</button></div></div>`};
    draw();document.body.appendChild(el);
    const close=()=>{el.remove();back&&back()};
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target===el)close();return}
      if(b.dataset.buy){const id=b.dataset.buy;
        /* a purchase always asks the grown-ups check again, right before Google Play's own sheet */
        WiggleBoxGrownups.gate(()=>{buy(id).then(t=>{msg=t;draw()})},'To buy, type the answer')}
      else if(b.dataset.x==='restore')restore(false).then(t=>{msg=t;draw()});
      else if(b.dataset.x==='done')close()});
    el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
    el.querySelector('.grown-close').focus({preventScroll:true})}

  /* ---------- the banner space: one spot at the very bottom of the home screen, never in a game ---------- */
  function adSlot(){let s=document.getElementById('wb-ad');const on=CONFIG.ads&&!owns('noads');
    if(!on){if(s)s.remove();return}
    if(!s){s=document.createElement('aside');s.id='wb-ad';s.className='wb-ad';s.setAttribute('aria-label','Advertisement');
      s.innerHTML='<small>Ad</small><div class="wb-ad-box"></div>';document.querySelector('#home .home-in').appendChild(s)}}
  adSlot();

  /* ---------- looks a child picks: home screen worlds (applied while that child plays) ---------- */
  const HOMES={dino:['#2FA36B',['🦕','🌋','🌴','🦖','🥚']],sea:['#1B8FD6',['🐠','🐙','🦀','🐚','🐳']],space:['#2B2160',['🪐','⭐','🚀','🌙','☄️']],castle:['#9A5BFF',['🏰','🐉','👑','🛡️','✨']]};
  const ISLANDS={snow:'isl-th-snow',beach:'isl-th-beach',moon:'isl-th-moon',jungle:'isl-th-jungle'};
  function applyHome(){const a=players.active,k=a.length===1?players.rec(a[0]).look.home:'',t=k&&owns('homes')&&HOMES[k];
    document.documentElement.style.setProperty('--sky',t?t[0]:'');if(!t)document.documentElement.style.removeProperty('--sky');
    let d=document.querySelector('.wb-deco');if(!t){if(d)d.remove();return}
    if(!d){d=document.createElement('div');d.className='wb-deco';d.setAttribute('aria-hidden','true');document.body.appendChild(d)}
    if(d.dataset.t!==k){d.dataset.t=k;d.innerHTML=Array.from({length:14},(_,i)=>`<i style="left:${(i*7+3)%96}%;top:${(i*37+11)%88}%;animation-delay:${-i*1.3}s">${t[1][i%t[1].length]}</i>`).join('')}}
  document.addEventListener('wb-players',applyHome);document.addEventListener('wb-shop',applyHome);applyHome();

  return{PACKS,CONFIG,owns,open,buy,restore,ready,HOMES,ISLANDS,get owned(){return{...st.owned}}};
})();
