/* ============================================================
   NUMBER FORGE — combine number cards to hit the target
   ============================================================ */
defineGame('forge',{
init(stage,g){
  const K='forge',pic=(n,px)=>{const u=art.css(K,n);return u?`<img class="spr" alt="" src="${u}" style="width:${px}px;height:auto">`:''};
  const OPS={'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>b&&a%b===0?a/b:null,'^':(a,b)=>b<=6&&Math.abs(a)<=12?a**b:null};
  const PREC={'+':1,'−':1,'×':2,'÷':2,'^':3};
  let mode='climb',lvl=0,tier=0,slips=0,cards=[],target=0,sel=null,op=null,steps=[],hist=[],done=false,start=[],rid=0,moves=0,par=1,fast=1;const medals={g:0,s:0,b:0};
  const ui=labShell(stage,{label:'Forge',top:`${chips('fm',[['climb',pic('ham',26)+'Forge'],['24',pic('ic-cards',28)+'Make 24']],'climb')}<span class="sep"></span><span class="lvl" id="lv"></span>
    <button class="pbtn small" id="undo">${pic('ic-undo',26)}Undo</button><button class="pbtn small" id="reset">${pic('ic-reset',26)}Start over</button><button class="pbtn small" id="hintb">${pic('ic-hint',26)}Hint</button><button class="pbtn small" id="next">${pic('ic-next',26)}New</button>`,
    panel:`<div class="fx big hot"><span class="tag">Make this number</span><div class="row"><span class="num" id="tg" style="font-size:1.6em"></span></div></div>
      <div class="fx"><span class="tag">Your forging</span><div id="st"></div></div>
      <div class="fx"><span class="tag">All in one line</span><div class="row" id="one"><span class="note">…</span></div></div>
      <div class="fx"><span class="tag">Order of operations</span><div class="row">( ) first → ^ → × ÷ → + −</div><div class="row note">Brackets tell you what to do first.</div></div>`});
  const {cv,panel,area}=ui;
  /* the smithy is painted on the canvas (furnace, dragon, mole, tub, loose ingots); the round's number ingots, the signs
     and the hit counter are page buttons that lie on the painted anvil */
  area.insertAdjacentHTML('beforeend',`<div class="forge"><div class="fbar"><div class="fheat" id="heat" aria-hidden="true"><span>${pic('ice',30)}</span><i><b></b></i><span>${pic('imp',30)}</span></div>
    <div class="fpar" id="par"></div></div>
    <div class="fcards" id="cards"></div>
    <div class="fops" id="ops"></div></div>`);
  const forgeEl=area.querySelector('.forge'),cardsEl=area.querySelector('#cards'),opsEl=area.querySelector('#ops'),heatEl=area.querySelector('#heat'),parEl=area.querySelector('#par');
  /* the shortcut: the smallest number of hammer hits that makes the target (fewer than using every card, sometimes) */
  function minSteps(nums,goal,ops){const reach=(arr,d)=>{for(let i=0;i<arr.length;i++)for(let j=0;j<arr.length;j++){if(i===j)continue;for(const o of ops){const v=OPS[o](arr[i],arr[j]);if(v===null||v<0||!Number.isInteger(v)||v>2000)continue;
      if(v===goal)return true;if(d>1&&reach([...arr.filter((_,k)=>k!==i&&k!==j),v],d-1))return true}}return false};
    for(let d=1;d<nums.length;d++)if(reach(nums,d))return d;return Math.max(1,nums.length-1)}
  /* the gold line: one hammer per hit it takes to use every card, lit as hits are used (Undo gives a hit back); and this visit's medals */
  const hamPic=pic('ham',30),medPic=pic('medal',24);
  function parHTML(){const h=[...Array(Math.max(par,moves))].map((_,k)=>`<i class="${k<moves?'on':''} ${k>=par?'over':''}">${hamPic}</i>`).join('');
    parEl.innerHTML=`<span class="fgold">Every card: ${par} ${par===1?'hit':'hits'}</span><span class="fhits">${h}</span><span class="fshelf">${medPic} ${medals.g}</span>`}
  /* hot and cold: how close the newest card is to the target */
  function heat(v){const d=Math.abs(v-target)/Math.max(target,6),h=Math.max(0,Math.min(1,1-d));heatEl.querySelector('b').style.width=(8+h*92)+'%';heatEl.classList.toggle('hot',h>.85);heatEl.classList.remove('bump');void heatEl.offsetWidth;heatEl.classList.add('bump')}
  /* the two cards fly together on the anvil, sparks fly and the new card pops out */
  function clang(i,j){strike();if(!document.body.animate)return;const A=cardsEl.children[i],B=cardsEl.children[j];if(!A||!B)return;const ra=A.getBoundingClientRect(),rb=B.getBoundingClientRect(),mx=(ra.left+rb.left)/2,my=(ra.top+rb.top)/2;
    for(const[el,r]of[[A,ra],[B,rb]]){const c=el.cloneNode(true);c.classList.add('ffly');c.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;c.style.backgroundImage=getComputedStyle(el).backgroundImage;c.style.backgroundSize='100% 100%';document.body.appendChild(c);
      c.animate([{transform:'none'},{transform:`translate(${mx-r.left}px,${my-r.top}px) scale(.8) rotate(${r===ra?-12:12}deg)`}],{duration:220,easing:'ease-in'}).onfinish=()=>c.remove();setTimeout(()=>c.remove(),400)}
    setTimeout(()=>{burst(mx+ra.width/2,my+ra.height/2,26,['#FF8A2B','#FFC83D','#fff','#FF4F5E'],8,'glow');tone(1400,.25,'triangle',.08);tone(2100,.18,'sine',.05);thud();
      if(!calmMotion()){forgeEl.classList.remove('fshake');void forgeEl.offsetWidth;forgeEl.classList.add('fshake')}},210)}
  function exprOf(c,parentPrec=0,right=false,parentOp=''){if(c.leaf)return String(c.v);const p=PREC[c.op],s=`${exprOf(c.a,p,false,c.op)} ${c.op} ${exprOf(c.b,p,true,c.op)}`;
    return p<parentPrec||(p===parentPrec&&right&&(parentOp==='−'||parentOp==='÷'||parentOp==='^'))||(c.op==='^'&&parentPrec===3&&!right)?`(${s})`:s}
  function solve(nums,goal,ops,all=true){const S=nums.map(v=>({v,leaf:true}));const res=[];
    const rec=arr=>{if(res.length)return;for(const c of arr)if(c.v===goal&&(!all||arr.length===1)){res.push(c);return}
      for(let i=0;i<arr.length;i++)for(let j=0;j<arr.length;j++){if(i===j)continue;for(const o of ops){const v=OPS[o](arr[i].v,arr[j].v);if(v===null||v<0||!Number.isInteger(v)||v>2000)continue;
        if((o==='+'||o==='×')&&i>j)continue;const rest=arr.filter((_,k)=>k!==i&&k!==j);rec([...rest,{v,op:o,a:arr[i],b:arr[j]}]);if(res.length)return}}};rec(S);return res[0]}
  /* many ways: after a win, look for a different way to make the same number and show it */
  const canon=c=>c.leaf?String(c.v):(c.op==='+'||c.op==='×')?c.op+'('+[canon(c.a),canon(c.b)].sort().join(',')+')':c.op+'('+canon(c.a)+','+canon(c.b)+')';
  function otherWay(mineC){const ops=opsFor(),mine=canon(mineC);let found=null,tries=0;
    const rec=arr=>{if(found||++tries>40000)return;for(const c of arr)if(c.v===target&&!c.leaf&&canon(c)!==mine){found=exprOf(c);return}
      for(let i=0;i<arr.length;i++)for(let j=0;j<arr.length;j++){if(i===j)continue;for(const o of ops){const v=OPS[o](arr[i].v,arr[j].v);if(v===null||v<0||!Number.isInteger(v)||v>2000)continue;
        if((o==='+'||o==='×')&&i>j)continue;rec([...arr.filter((_,k)=>k!==i&&k!==j),{v,op:o,a:arr[i],b:arr[j]}]);if(found)return}}};
    rec(start.map(v=>({v,leaf:true})));return found}
  function gen(){
    if(mode==='24'){let n;do{n=[...Array(4)].map(()=>rint(1,9))}while(!solve(n,24,['+','−','×','÷']));start=n;target=24}
    /* just hard enough: the round follows learn.level('math.add'), a staircase that goes up after three tidy forges
       (one Undo, Start over or hint at most) and down after two messy ones or skips. Each tier adds a card or a sign:
       2 cards + −, 3 cards + −, then ×, 4 cards, ÷ and bigger numbers, then powers (8 and up). */
    else{tier=learn.level('math.add',TIERS.length-1);const [k,,top]=TIERS[tier],ops=opsFor();
      let n,t,ok;do{n=[...Array(k)].map(()=>rint(1,top));
        // random combination of the cards gives the target
        let arr=n.map(v=>({v,leaf:true}));while(arr.length>1){const i=rint(0,arr.length-1);let j=rint(0,arr.length-2);if(j>=i)j++;const o=pick(ops),v=OPS[o](arr[i].v,arr[j].v);if(v===null||v<0||v>200)continue;
          const c={v,op:o,a:arr[i],b:arr[j]};arr=arr.filter((_,x)=>x!==i&&x!==j);arr.push(c)}t=arr[0].v;ok=t>0&&t<=100&&!n.includes(t)}while(!ok);start=n;target=t}
    moves=0;slips=0;par=start.length-1;fast=mode==='24'?par:minSteps(start,target,opsFor());reset();stage.querySelector('#lv').textContent=mode==='24'?'Make 24':`Level ${lvl+1}`;panel.querySelector('#tg').textContent=target;
    {const t=target;g.later(()=>{if(target===t&&!done)mode==='24'?say('Use all four cards to make twenty four!'):say('Can you make this number? '+learn.num(t),{goal:true})},500)}}
  function reset(){heatEl&&(heatEl.querySelector('b').style.width='8%',heatEl.classList.remove('hot'));cards=start.map((v,i)=>({v,leaf:true,id:i}));steps=[];hist=[];moves=0;sel=null;op=null;done=false;rid++;render()}
  const TIERS=[[2,['+','−'],9],[3,['+','−'],9],[3,['+','−','×'],9],[4,['+','−','×'],9],[4,['+','−','×','÷'],12],[4,['+','−','×','÷','^'],12]];
  function opsFor(){if(mode==='24')return['+','−','×','÷'];const o=TIERS[tier][1];return o.includes('^')&&youngest()<8?TIERS[tier-1][1]:o}
  /* powers (x to the y) only for players 8 and up */
  /* a guest has no age: treat them as 7 until they are deep in the levels */
  const youngest=()=>players.active.length?players.youngest():tier>=5&&lvl>=6?99:players.youngest();
  function render(){
    /* little ones (under 7) see dots for numbers up to ten, so they can count instead of read */
    const dots=youngest()<7;
    cardsEl.innerHTML=cards.map((c,i)=>`<button class="fcard ${sel===i?'sel':''} ${c.v===target?'goal':''} ${c.leaf?'':'made'} ${c.fresh?'fnew':''}" data-i="${i}"><span>${c.v}</span>${dots&&c.v>0&&c.v<=10?`<em class="fpips">${'<b></b>'.repeat(c.v)}</em>`:''}${c.leaf?'':`<small>${exprOf(c)}</small>`}</button>`).join('');
    parHTML();
    opsEl.innerHTML=opsFor().map(o=>`<button class="fop ${op===o?'sel':''}" data-o="${o}">${o==='^'?'xʸ':o}</button>`).join('');
    panel.querySelector('#st').innerHTML=steps.length?steps.map(s=>`<div class="row">${s}</div>`).join(''):'<div class="row note">Tap a number, a sign, then another number.</div>';
    const best=cards.find(c=>c.v===target&&!c.leaf)||(cards.length===1&&!cards[0].leaf?cards[0]:null);
    panel.querySelector('#one').innerHTML=best?`<span class="num">${exprOf(best)} = ${best.v}</span>`:'<span class="note">…</span>'}
  function combine(i,j){learn.played('forge','math.add');const a=cards[i],b=cards[j],v=OPS[op](a.v,b.v);
    if(v===null){slips++;buzz();ui.hint(op==='÷'?'That does not split evenly. Try another pair!':'That number gets too big!',3200,true);shakeEl(cardsEl.children[j]);sel=null;op=null;render();return}
    if(v<0){slips++;buzz();ui.hint('No negative numbers here. Try the other order!',3200,true);sel=null;op=null;render();return}
    clang(i,j);hist.push(JSON.stringify(cards));const nc={v,op,a,b,fresh:true};cards=cards.filter((_,k)=>k!==i&&k!==j);cards.push(nc);moves=hist.length;steps.push(`<span class="num">${a.v} ${op==='^'?'^':op} ${b.v} = ${v}</span>`);
    sel=null;op=null;tone(300+Math.min(v,60)*12,.14,'triangle',.18);noise(.15,1800,1,.1);if(v!==target&&v<=100)say(learn.num(v));
    /* Make 24 means all four cards: a 24 with cards left over is close, not a win */
    if(v===target&&!done&&mode==='24'&&cards.length>1){ui.hint('That makes 24! Now use every card.',3000,true);learn.played('forge','math.add')}
    else if(v===target&&!done){done=true;cheerAll();learn.tried('forge',mode==='24'?'think.plan':'math.add',slips<=1,String(target));const all=cards.length===1,my=rid,mineC=cards.find(c=>c.v===target&&!c.leaf),alt=mineC?otherWay(mineC):null;g.later(()=>{if(my!==rid||!done)return;win(stage,null,null,all?'Used every number!':String(target),all,{star:all||mode==='24'});if(alt){ui.hint(`Another way to make ${target}: ${alt}`,2300);learn.saw('forge','create.remix','another way')}lvl++;g.later(()=>{if(my===rid)gen()},2400)},350);
      /* every solve is gold: moves counts only the hits on the anvil now (Undo and Start over give them back), so trying
         things never costs a medal; making it in the fewest possible hits is cheered as a shortcut */
      const md='g',short=moves<par&&moves===fast;
      g.later(()=>{if(my!==rid)return;medals[md]++;const r=cardsEl.getBoundingClientRect();floaty(stage,r.left+r.width/2,r.top,pic('medal',34)+' Gold!'+(short?' '+pic('spark',30)+' Shortcut!':''));
        burst(r.left+r.width/2,r.top+r.height/2,30,['#FFC83D','#FFE9A8','#fff'],7,'star');say('Gold medal!');parHTML();trophy(target)},1500)}
    heat(v);render();cards.forEach(c=>delete c.fresh)}
  /* an ingot can also be dragged onto another one: that hits them together with the chosen sign (+ when none is chosen).
     One drag per finger; a drag that lands nowhere puts the ingot back. */
  const drags=new Map();let dragged=0;
  cardsEl.addEventListener('pointerdown',e=>{const b=e.target.closest('.fcard');if(b&&!done)drags.set(e.pointerId,{b,i:+b.dataset.i,x:e.clientX,y:e.clientY,on:false,r:rid,n:cards.length})});
  const mv=e=>{const d=drags.get(e.pointerId);if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.on&&Math.hypot(dx,dy)>12)d.on=true;if(d.on){d.b.classList.add('fdrag');d.b.style.transform=`translate(${dx}px,${dy}px) rotate(-3deg) scale(1.06)`}};
  const endDrag=e=>{const d=drags.get(e.pointerId);if(!d)return;drags.delete(e.pointerId);if(!d.on)return;d.b.classList.remove('fdrag');d.b.style.transform='';dragged=performance.now();if(e.type==='pointercancel'||done||d.r!==rid||d.n!==cards.length)return;
    const j=[...cardsEl.children].findIndex((c,k)=>{if(k===d.i)return false;const r=c.getBoundingClientRect();return e.clientX>r.left-14&&e.clientX<r.right+14&&e.clientY>r.top-24&&e.clientY<r.bottom+24});
    if(j>=0){sel=d.i;op=op||'+';combine(d.i,j)}};
  g.listen(window,'pointermove',mv);g.listen(window,'pointerup',endDrag);g.listen(window,'pointercancel',endDrag);
  cardsEl.addEventListener('click',e=>{const b=e.target.closest('.fcard');if(!b||done||performance.now()-dragged<250)return;const i=+b.dataset.i;
    if(sel===null||op===null){sel=sel===i?null:i;op=null;tone(500,.06,'triangle')}else if(i!==sel)combine(sel,i);render()});
  opsEl.addEventListener('click',e=>{const b=e.target.closest('.fop');if(!b||sel===null)return ui.hint('Pick a number first!');op=b.dataset.o;tone(700,.06,'triangle');render()});
  stage.querySelector('#undo').addEventListener('click',()=>{const h=hist.pop();if(!h)return;if(!done)slips++;cards=JSON.parse(h);moves=hist.length;steps.pop();sel=null;op=null;if(done){done=false;rid++}render();tone(400,.08,'triangle')});
  stage.querySelector('#reset').addEventListener('click',()=>{if(hist.length&&!done)slips++;reset();tone(400,.08,'triangle')});
  /* skipping a round after trying it counts as a miss, so the next one is gentler (nothing is lost) */
  stage.querySelector('#next').addEventListener('click',()=>{if(!done&&mode!=='24'&&(hist.length||slips))learn.tried('forge','math.add',false,'skipped '+target);gen();tone(500,.08,'triangle')});
  stage.querySelector('#hintb').addEventListener('click',()=>{if(!done)slips++;const s=solve(cards.map(c=>c.v),target,opsFor(),false);if(!s||s.leaf){ui.hint('Hmm, try Start over.');return}
    let c=s;while(!c.a.leaf||!c.b.leaf){c=!c.a.leaf?c.a:c.b}ui.hint(`Try ${c.a.v} ${c.op} ${c.b.v}`,4000);tone(880,.1,'sine')});
  /* ---------------- the smithy: a sandbox around the round ----------------
     Loose ingots carry their number. Drop one on another: the mole hits them together and the numbers add up. In the water:
     it hisses and becomes a thing as big as its number (nail ... giant gong). In the furnace: the dragon spits it out again
     in two parts that still add up. Things hang on the wall, make their sound, or sit on somebody's head. */
  const ctx=cv.getContext('2d'),R=Math.random,calm=()=>calmMotion(),sp=(n,x,y,w,o)=>art.draw(ctx,K,n,x,y,w,o),ratio=n=>{const[a,b]=art.size(K,n);return b/a};
  const THING=[[2,'nail',.3],[4,'key',.42],[7,'shoe',.78],[10,'bell',.82],[14,'pan',.8],[19,'sword',.6],[27,'shield',1.12],[39,'crown',1.35],[59,'helm',1.35],[79,'anchor',1.5],[1e9,'gong',1.95]],thingOf=n=>THING.find(t=>n<=t[0]);
  let dims=fitCanvas(cv),L=null,items=[],hops=[],frame=0,idle=0,look=null,lookT=0,boost=0,swing=0,seedN=0,gearV=.004,gearA=0,shake=0,wet=[],cook=[];const wall=[null,null,null,null],held=new Map(),puffs=art.puffs(260);
  const scene=document.createElement('canvas'),bg=new Image();bg.addEventListener('load',()=>bake());bg.src='games/forge/art/bg-smithy.webp';
  const dr={mood:'',t:0,sq:art.spring(.15,.82),bl:90,hat:null},mo={mood:'',t:0,sq:art.spring(.15,.82),bl:140,hat:null},who=[dr,mo],anv=art.spring(.25,.78),lamp={on:1,s:art.spring(.04,.95)},chain=art.spring(.05,.93),tub=art.spring(.2,.8),crate=art.spring(.2,.8),bel={t:0},bat={t:0},sign=art.spring(.05,.93),imps=[{t:0,x:-.12},{t:0,x:.13}];
  const metal=()=>pick(['g','g','s','c']);
  function layout(){const W=dims.w,H=dims.h,land=W>H*1.12,l={W,H,land};
    if(land){l.u=Math.min(W*.082,H*.18);l.fu={x:W*.118,y:H*.915,w:Math.min(W*.29,H*.72)};l.dr={x:W*.325,y:H*.91,h:Math.min(H*.53,W*.24)};l.an={x:W*.535,y:H*.955,w:Math.min(W*.27,H*.66)};l.mo={x:W*.745,y:H*.905,h:Math.min(H*.5,W*.22)};
      l.tub={x:W*.885,y:H*.9,w:Math.min(W*.155,H*.37)};l.crate={x:W*.945,y:H*.99,w:Math.min(W*.115,H*.27)};l.bel={x:W*.215,y:H*.99,w:Math.min(W*.15,H*.34)};l.rack={x:W*.845,y:H*.035,w:Math.min(W*.3,H*.78)};
      l.sign={x:W*.535,w:Math.min(W*.22,H*.5)};l.gear=[{x:W*.268,y:H*.15,w:H*.24},{x:W*.268+H*.165,y:H*.265,w:H*.17}];l.bat={x:W*.405,y:H*.0,w:H*.24};l.lamp={x:W*.685,y:H*.0,w:H*.13};l.chain={x:W*.235,h:H*.3};l.fl=[H*.93,H*.985]}
    else{l.u=Math.min(W*.15,H*.11);l.fu={x:W*.2,y:H*.445,w:Math.min(W*.44,H*.35)};l.dr={x:W*.5,y:H*.455,h:Math.min(H*.26,W*.44)};l.an={x:W*.5,y:H*.885,w:Math.min(W*.66,H*.42)};l.mo={x:W*.84,y:H*.455,h:Math.min(H*.235,W*.38)};
      l.tub={x:W*.87,y:H*.815,w:Math.min(W*.25,H*.2)};l.crate={x:W*.125,y:H*.815,w:Math.min(W*.24,H*.19)};l.bel=null;l.rack=null;l.sign={x:W*.7,w:Math.min(W*.5,H*.3)};l.gear=[{x:W*.03,y:H*.05,w:W*.2}];l.bat={x:W*.4,y:0,w:W*.19};l.lamp=null;l.chain=null;l.fl=[H*.91,H*.985]}
    const a=l.an;l.top=a.y-a.w*.632*.915;l.sign.h=l.sign.w*212/360;l.fc={x:l.fu.x,y:l.fu.y-l.fu.w*.36};return l}
  function bake(){L=layout();const{W,H}=L,d=dims.d;scene.width=Math.max(1,Math.round(W*d));scene.height=Math.max(1,Math.round(H*d));const c=scene.getContext('2d');c.setTransform(d,0,0,d,0,0);c.fillStyle='#1a1528';c.fillRect(0,0,W,H);
    if(bg.naturalWidth){/* the painted floor line (at 81% of the picture) lands under everybody's feet */const k=Math.max(W/bg.naturalWidth,H/bg.naturalHeight)*(L.land?1:1.1),fy=(L.land?H*.8:H*.4);let y=fy-bg.naturalHeight*k*.81;const hh=bg.naturalHeight*k;if(y>0)y=0;if(L.land){if(y+hh<H)y=H-hh;c.drawImage(bg,0,y,bg.naturalWidth*k,hh)}else{c.drawImage(bg,0,0,bg.naturalWidth*.62,bg.naturalHeight*.81,0,0,W,fy);const sw=bg.naturalWidth*.62,sh=bg.naturalHeight*.19,rh=sh*W/sw*1.35;for(let y=fy,q=0;y<H;y+=rh-1,q++){c.save();if(q%2){c.translate(W,0);c.scale(-1,1)}c.drawImage(bg,0,bg.naturalHeight*.81,sw,sh,0,y,W,rh);c.restore()}}}
    const p=(n,x,y,w,o)=>art.draw(c,K,n,x,y,w,o);p('furnace',L.fu.x,L.fu.y,L.fu.w,{ay:1});if(L.rack)p('rack',L.rack.x,L.rack.y,L.rack.w,{ay:0});
    forgeEl.style.setProperty('--fx',L.an.x+'px');forgeEl.style.setProperty('--ftop',(H-L.top-4)+'px');forgeEl.style.setProperty('--fops',(H-L.an.y+L.an.w*.02)+'px');forgeEl.style.setProperty('--fbar',(L.land?L.sign.h+H*.015:L.top-Math.max(74,Math.min(H*.15,170))-46)+'px');forgeEl.style.setProperty('--fw',(L.land?Math.min(W*.4,560):W-12)+'px');
    forgeEl.classList.toggle('fnarrow',W<520);area.classList.toggle('ftall',!L.land);forgeEl.style.setProperty('--fch',Math.max(74,Math.min(L.land?H*.215:H*.15,170))+'px')}
  const hookAt=i=>({x:L.rack.x+L.rack.w*((51+i*70)/300-.5),y:L.rack.y+L.rack.w*.25});
  const wBar=n=>L.u*Math.min(2.1,.66+.17*Math.sqrt(n)),wOf=o=>o.kind==='bar'?wBar(o.n):L.u*thingOf(o.n)[2],nameOf=o=>'t-'+thingOf(o.n)[1]+'-'+o.m,hOf=o=>o.kind==='bar'?wBar(o.n)*.61:wOf(o)*ratio(nameOf(o));
  const add=(n,o)=>{const it=Object.assign({id:++seedN,kind:'bar',n,m:metal(),x:0,y:0,vx:0,vy:0,rot:0,vr:0,sq:art.spring(.2,.78),hot:0,gy:L.fl[0]+R()*(L.fl[1]-L.fl[0])},o);items.push(it);const loose=items.filter(q=>!q.gone);if(loose.length>13)loose[0].gone=1;return it};
  const near=(x,y,X,Y,r)=>Math.hypot(x-X,y-Y)<r,mood=(w,m,t=70)=>{w.mood=m;w.t=t;w.sq.kick(.12)};
  const sparks=(x,y,n,v=6,nm='spark',sz=20)=>{for(let i=0;i<(calm()?Math.min(3,n):n);i++){const a=R()*6.28;puffs.add({x,y,vx:Math.cos(a)*R()*v,vy:Math.sin(a)*R()*v-2.5,g:.16,life:30+R()*30,size:sz*(.5+R()*.8),vr:.1,key:K,name:nm})}};
  const cloud=(x,y,n,s,nm='steam')=>{for(let i=0;i<(calm()?Math.min(2,n):n);i++)puffs.add({x:x+(R()-.5)*s,y:y+(R()-.5)*s*.3,vx:(R()-.5)*2,vy:-1.4-R()*2.4,life:44+R()*34,size:s*(.25+R()*.3),grow:.4,rot:R()*6,vr:(R()-.5)*.05,key:K,name:nm,alpha:.85})};
  const clink=(f=1300)=>{tone(f,.22,'triangle',.1);tone(f*1.51,.16,'sine',.06)};
  const sound=n=>({nail:()=>clink(2300),key:()=>[1800,2200,1900].forEach((f,i)=>tone(f,.07,'triangle',.09,i*.06)),shoe:()=>clink(1000),bell:()=>[880,1760,2217].forEach(f=>tone(f,1.2,'sine',.12)),pan:()=>{clink(420);noise(.3,900,2,.1)},sword:()=>tone(1500,.6,'triangle',.1,0,3200),shield:()=>{thud();clink(300)},crown:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.12,i*.09)),helm:()=>clink(240),anchor:()=>{thud();tone(110,.6,'sine',.2)},gong:()=>{[98,147,196,247,311].forEach((f,i)=>tone(f,2.2,'sine',.14-.015*i));if(!calm())shake=26}})[thingOf(n)[1]]();
  function strike(x,y){swing=1;mood(mo,'hit',34);anv.kick(.02);g.later(()=>{anv.kick(.22);if(!L)return;const X=x??L.an.x,Y=y??L.top;sparks(X,Y,x==null?6:22,9);if(x!=null){clink(1400);thud()}},200)}
  function blow(big){if(dr.t>0&&dr.mood==='blow')return;mood(dr,'puff',26);noise(.4,500,.8,.08,0,900);g.later(()=>{mood(dr,'blow',big?80:54);boost=big?160:110;noise(big?1:.7,420,.6,.2,0,1500);imps.forEach(i=>i.t=Math.max(i.t,150));items.forEach(o=>{if(o.kind==='bar')o.hot=300})},430)}
  function cheerAll(){mood(dr,'happy',150);mood(mo,'happy',150);bat.t=bat.t||1}
  const dragonMouth=()=>({x:L.dr.x-L.dr.h*.912*.36,y:L.dr.y-L.dr.h*.53});
  const box=i=>{const b=i?L.mo:L.dr;return{x:b.x,y:b.y,h:b.h,w:b.h*(i?.885:.912)}},over=(x,y)=>[0,1].find(i=>{const b=box(i);return Math.abs(x-b.x)<b.w*.4&&y>b.y-b.h*1.05&&y<b.y});
  const inTub=(x,y)=>Math.abs(x-L.tub.x)<L.tub.w*.5&&y>L.tub.y-L.tub.w*1.05&&y<L.tub.y,inFire=(x,y)=>Math.abs(x-L.fu.x)<L.fu.w*.36&&y>L.fu.y-L.fu.w*.85&&y<L.fu.y;
  /* something is let go (or lands) at x,y. True when the place did something with it. */
  function dropAt(o,x,y){idle=0;
    if(o.kind==='bar'){const b=items.find(q=>q!==o&&!q.gone&&q.kind==='bar'&&Math.abs(q.x-x)<(wOf(q)+wOf(o))*.44&&Math.abs(q.y-hOf(q)*.5-y)<L.u*.75);
      if(b&&b.n+o.n<=300){b.gone=1;const n=b.n+o.n;strike(b.x,b.y-hOf(b)*.6);const nw=add(n,{x:b.x,y:b.y,gy:b.gy,hot:420,vy:-6});nw.sq.kick(.35);tone(300+Math.min(n,60)*12,.16,'triangle',.16,.2);learn.played('forge','math.add');if(n<=100)say(learn.num(n));return true}}
    if(inTub(x,y)){wet.push({o,t:0});noise(1.1,3200,.6,.2,0,900,'highpass');cloud(L.tub.x,L.tub.y-L.tub.w*.62,12,L.tub.w*.8);sparks(L.tub.x,L.tub.y-L.tub.w*.6,12,8,'drop',22);tub.kick(.25);return true}
    if(inFire(x,y)){cook.push({o,t:0});boost=Math.max(boost,60);noise(.6,300,.7,.18,0,1300);sparks(L.fc.x,L.fc.y,16,8);imps.forEach(i=>i.t=160);return true}
    const i=over(x,y);
    if(i!==undefined){const w=who[i];if(o.kind==='t'){if(w.hat)hop(w.hat,box(i).x,box(i).y-box(i).h);w.hat=o;mood(w,'happy',90);sound(o.n);return true}
      if(!i){mood(dr,'puff',40);tone(200,.2,'sine',.16,0,120);g.later(()=>{if(!L)return;blow(true);g.later(()=>{if(L){const m=dragonMouth();hop(Object.assign(o,{hot:500}),m.x,m.y)}},600)},500);return true}
      mood(mo,'wow',60)}
    if(o.kind==='t'&&L.rack&&y<H2()&&x>L.rack.x-L.rack.w*.55){let k=-1,bd=1e9;wall.forEach((q,j)=>{const d=Math.abs(hookAt(j).x-x);if(q===null&&d<bd){bd=d;k=j}});if(k>=0){hang(o,k);return true}}
    return false}
  const H2=()=>L.H*.5;
  function hang(o,k){wall[k]=o;o.sw=art.spring(.03,.96).kick(.09);clink(900)}
  /* out it comes again, in an arc, and lands on the floor */
  function hop(o,x,y,vx){Object.assign(o,{gone:0,x,y,vx:vx??(x>L.W/2?-1:1)*(1.5+R()*4),vy:-7-R()*4,vr:(R()-.5)*.1,rest:0,air:0,sw:null,gy:L.fl[0]+R()*(L.fl[1]-L.fl[0])});if(!items.includes(o))items.push(o);o.sq.kick(.2)}
  /* a finished round becomes a thing and flies to the wall */
  function trophy(n){if(!L)return;const o={id:++seedN,kind:'t',n,m:'g',sq:art.spring(.2,.78),hot:0,rot:0,vr:0};sound(n);let k=L.rack?wall.findIndex(q=>q===null):-1;if(k<0&&L.rack){k=Math.floor(R()*4);const old=wall[k];wall[k]=null;if(old){const h=hookAt(k);hop(old,h.x,h.y+30,-1)}}
    if(k>=0)wall[k]=undefined;hops.push({o,k,t:0,x:L.an.x,y:L.top-20})}
  function wake(){bake();const F=L.land?[.3,.415,.665]:[.32,.55,.72];shuffle([1,2,3,4,5,6]).slice(0,3).forEach((n,i)=>add(n,{x:L.W*F[i],y:L.fl[0]+4,gy:L.fl[0]+R()*(L.fl[1]-L.fl[0])}));
    const T=shuffle([2,4,6,9,12,17,24,33,48]);if(L.rack){wall[3]={kind:'t',n:T[0],m:metal(),sq:art.spring()};wall[1+Math.floor(R()*2)]={kind:'t',n:T[1],m:metal(),sq:art.spring()};wall.forEach(o=>{if(o)o.sw=art.spring(.03,.96).kick(.05)})}else add(T[0],{kind:'t',x:L.W*.88,y:L.fl[0]});
    if(R()<.4)mo.hat={kind:'t',n:pick([13,33]),m:metal(),sq:art.spring()};g.later(()=>{if(L)blow()},1300)}
  function poke(x,y){
    const i=over(x,y);if(i===0){blow();return}if(i===1){strike();mood(mo,pick(['happy','wow','hit']),60);clink(1200);return}
    if(inTub(x,y)){tub.kick(.3);sparks(x,L.tub.y-L.tub.w*.62,10,7,'drop',22);noise(.3,1400,.8,.14,0,400);return}
    if(L.bel&&Math.abs(x-L.bel.x)<L.bel.w*.55&&y>L.bel.y-L.bel.w*.7){bel.t=24;boost=Math.max(boost,90);noise(.5,350,.7,.2,0,1100);sparks(L.fc.x,L.fc.y,10,7);if(R()<.5)mood(dr,pick(['sly','happy']),60);return}
    if(inFire(x,y)){imps.forEach(q=>q.t=170);tone(900,.1,'triangle',.12);tone(1250,.12,'triangle',.12,.1);sparks(x,y,10,6);boost=Math.max(boost,40);return}
    if(L.lamp&&near(x,y,L.lamp.x,L.H*.2,L.H*.12)){lamp.on=lamp.on?0:1;lamp.s.kick(.12);clink(1700);return}
    if(near(x,y,L.bat.x,L.bat.w*.4,L.bat.w*.5)&&!bat.t){bat.t=1;[2200,2600,2300].forEach((f,k)=>tone(f,.06,'triangle',.1,k*.08));return}
    if(L.gear.some(q=>near(x,y,q.x,q.y,q.w*.55))){gearV=.22;for(let k=0;k<6;k++)noise(.04,1800,3,.1,k*.06);return}
    if(L.chain&&Math.abs(x-L.chain.x)<26&&y<L.chain.h){chain.kick(.2);gearV=.3;tone(1100,.5,'sine',.12,0,1500);cloud(L.gear[0].x,L.gear[0].y,7,L.gear[0].w);return}
    if(Math.abs(x-L.sign.x)<L.sign.w*.5&&y<L.sign.h){sign.kick(.06);clink(700);if(!done)mode==='24'?say('Use all four cards to make twenty four!'):say('Can you make this number? '+learn.num(target),{goal:true});return}
    if(Math.abs(x-L.an.x)<L.an.w*.5&&y>L.top&&y<L.an.y){strike(x,L.top);return}
    sparks(x,y,5,5);tone(200,.06,'sine',.1)}
  fingers(cv,{down(f){idle=0;look=f;lookT=200;if(!L)return;const x=f.x,y=f.y;let h=null;
      for(let k=items.length-1;k>=0&&!h;k--){const o=items[k];if(!o.gone&&Math.abs(o.x-x)<Math.max(30,wOf(o)*.55)&&Math.abs(o.y-hOf(o)*.5-y)<Math.max(30,hOf(o)*.6)){items.splice(k,1);h=o}}
      if(!h&&L.rack)wall.forEach((o,k)=>{if(o&&!h){const p=hookAt(k),z=hungW(o);if(Math.abs(p.x-x)<Math.max(26,z*.55)&&y>p.y-14&&y<p.y+z*ratio(nameOf(o))+10){h=o;wall[k]=null;h.from=k}}});
      if(!h&&Math.abs(x-L.crate.x)<L.crate.w*.5&&y>L.crate.y-L.crate.w*.85&&y<L.crate.y){crate.kick(.25);clink(1500);h={id:++seedN,kind:'bar',n:rint(1,9),m:metal(),sq:art.spring(.2,.78),hot:200,rot:0,vr:0,vx:0,vy:0,fromCrate:1}}
      if(h){h.x=x;h.y=y;h.sx=x;h.sy=y;h.drag=false;held.set(f.id,h);tone(560,.05,'triangle',.1)}else poke(x,y)},
    move(f){look=f;lookT=200;const h=held.get(f.id);if(!h)return;h.x=f.x;h.y=f.y;if(Math.hypot(f.x-f.sx,f.y-f.sy)>12)h.drag=true},
    up(f){const h=held.get(f.id);if(!h)return;held.delete(f.id);const vx=Math.max(-16,Math.min(16,f.vx||0)),vy=Math.max(-16,Math.min(12,f.vy||0));
      if(!h.drag){/* a tap: a thing makes its sound, an ingot hops onto its neighbour, the crate throws one out */
        if(h.kind==='t'){sound(h.n);if(h.from!=null&&wall[h.from]===null){wall[h.from]=h;h.sw.kick(.12);h.from=null;return}hop(h,h.x,h.y+hOf(h)*.5,(R()-.5)*3);return}
        const b=h.fromCrate?null:items.filter(q=>!q.gone&&q.kind==='bar').sort((p,q)=>Math.abs(p.x-h.x)-Math.abs(q.x-h.x))[0];if(b){hops.push({o:h,to:b,t:0,x:h.x,y:h.y});tone(400,.2,'sine',.12,0,800);return}
        h.fromCrate=0;hop(h,h.x,h.y,L.crate.x>L.W/2?-3-R()*7:3+R()*5);return}
      h.from=null;h.fromCrate=0;if(dropAt(h,h.x,h.y))return;hop(h,h.x,h.y+hOf(h)*.5,vx);h.vy=vy;h.vr=vx*.008;h.air=1}});
  const hungW=o=>Math.min(wOf(o),L.rack.w*.25,L.H*.25/ratio(nameOf(o)));
  function tick(){idle++;if(lookT)lookT--;if(boost)boost--;if(shake)shake--;gearV=lerp(gearV,calm()?0:.004,.02);gearA+=gearV;if(swing)swing=swing>=1?swing+1:0;if(swing>34)swing=0;if(bel.t)bel.t--;
    [anv,lamp.s,chain,tub,crate,sign].forEach(q=>q.step());imps.forEach((q,k)=>{if(q.t)q.t--;else if(!calm()&&R()<.002)q.t=130});if(bat.t){bat.t++;if(bat.t>300)bat.t=0}else if(!calm()&&R()<.0007)bat.t=1;
    who.forEach((w,i)=>{w.sq.step();if(w.t&&!--w.t)w.mood='';if(--w.bl<-7)w.bl=90+R()*190});if(idle%520===519&&!calm()){pick([()=>blow(),()=>mood(dr,'sly',90),()=>{strike();clink(1100)},()=>mood(mo,'happy',80)])()}
    if(frame%(calm()?40:7)===0)puffs.add({x:L.fc.x+(R()-.5)*L.fu.w*.4,y:L.fc.y,vx:(R()-.3)*1.4,vy:-1.4-R()*2-(boost?2:0),life:70+R()*50,size:4+R()*5,color:R()<.5?'#ffd25a':'#ff7a24'});if(frame%60===0&&!calm())cloud(L.fu.x,4,1,L.fu.w*.4,'smoke');
    if(dr.mood==='blow'&&frame%2===0){const m=dragonMouth();puffs.add({x:m.x,y:m.y,vx:-7-R()*4,vy:(R()-.5)*2+1.4,life:20,size:L.dr.h*.12,grow:1.2,rot:R()*6,key:K,name:pick(['goo','spark','goo'])})}
    for(const o of items){if(o.hot)o.hot--;o.sq.step();if(o.rest||o.gone)continue;o.vy=(o.vy||0)+.6;o.x+=o.vx||0;o.y+=o.vy;o.rot+=o.vr||0;const m=wOf(o)*.4;if(o.x<m||o.x>L.W-m){o.vx*=-.6;o.x=Math.max(m,Math.min(L.W-m,o.x))}
      if(o.air&&o.vy>0&&o.y>L.H*.3&&((inTub(o.x,o.y)&&o.y>L.tub.y-L.tub.w*.6)||(inFire(o.x,o.y)&&Math.abs(o.x-L.fu.x)<L.fu.w*.2))){o.gone=1;o.air=0;dropAt(Object.assign({},o,{gone:0}),o.x,o.y);continue}
      if(o.y>o.gy){o.y=o.gy;if(o.vy>2.6){o.sq.kick(.14);o.vy*=-.34;o.kind==='bar'?(tone(220,.06,'triangle',.12),clink(1100)):clink(1500);sparks(o.x,o.y,3,4);if(o.air){o.air=0;const c=Object.assign({},o);if(items.some(q=>q!==o&&!q.gone&&q.kind==='bar'&&o.kind==='bar'&&Math.abs(q.x-o.x)<(wOf(q)+wOf(o))*.36)){o.gone=1;if(!dropAt(o,o.x,o.y-hOf(o)*.5))o.gone=0}}}else{o.vy=0;if(Math.abs(o.vx)<.3)o.rest=1}o.vx*=.62;o.vr=0;o.rot*=.4}}
    items=items.filter(o=>!o.gone);
    for(const w of wet){w.t++;if(w.t%6===0&&w.t<44)cloud(L.tub.x,L.tub.y-L.tub.w*.6,2,L.tub.w*.6);if(w.t===52){const o=w.o;if(o.kind==='bar')o.kind='t';else o.m={g:'s',s:'c',c:'g'}[o.m];sound(o.n);hop(o,L.tub.x,L.tub.y-L.tub.w*.6,L.land?-2-R()*5:-1-R()*3);sparks(L.tub.x,L.tub.y-L.tub.w*.7,14,7);mood(mo,'happy',60);learn.played('forge','math.add')}}wet=wet.filter(w=>w.t<52);
    for(const c of cook){c.t++;if(c.t===46){blow()}if(c.t===84){const o=c.o,X=L.fc.x+L.fu.w*.1,Y=L.fc.y;if(o.kind==='t'){o.kind='bar';o.hot=500;hop(o,X,Y,4+R()*4)}else if(o.n>1){const a=rint(1,o.n-1);[a,o.n-a].forEach((n,k)=>{const q=add(n,{hot:500});hop(q,X,Y,3+k*4+R()*2)});clink(700);tone(500,.2,'triangle',.14,.1,900)}else{o.hot=500;hop(o,X,Y,4+R()*3);imps.forEach(q=>q.t=120)}mood(dr,'wow',60);sparks(X,Y,16,8)}}cook=cook.filter(c=>c.t<84);
    for(const h of hops){h.t+=h.k!=null?.022:.045;if(h.to){if(h.to.gone||!items.includes(h.to)){h.done=1;hop(h.o,h.o.x,h.o.y);continue}const k=Math.min(1,h.t);h.o.x=lerp(h.x,h.to.x,k);h.o.y=lerp(h.y,h.to.y-hOf(h.to)*.6,k)-Math.sin(k*3.14)*L.H*.16;if(k>=1){h.done=1;if(!dropAt(h.o,h.to.x,h.to.y-hOf(h.to)*.5))hop(h.o,h.o.x,h.o.y)}}
      else{const k=Math.max(0,Math.min(1,(h.t-.45)/.55)),e=k*k*(3-2*k),d=h.k>=0?hookAt(h.k):{x:L.W*.5,y:L.fl[0]};h.o.x=lerp(h.x,d.x,e);h.o.y=lerp(h.y,d.y,e)-Math.sin(e*3.14)*L.H*.1;h.s=k?lerp(1.5,1,e):1.5*Math.min(1,h.t*5);if(k>=1){h.done=1;if(h.k>=0){wall[h.k]=null;hang(h.o,h.k)}else hop(h.o,d.x,d.y-10)}}}hops=hops.filter(h=>!h.done)}
  function eyes(X,Y,w,n,rx,ry){const t=lookT&&look?look:{x:X+Math.sin(frame*.011)*260,y:Y+70+Math.sin(frame*.007)*80},a=Math.atan2(t.y-Y,t.x-X),m=Math.min(1,Math.hypot(t.x-X,t.y-Y)/90);sp(n,X+Math.cos(a)*rx*m,Y+Math.sin(a)*ry*m,w)}
  function hat(o,x,y,w){const n=nameOf(o),k=thingOf(o.n)[1],z=w*({nail:.12,key:.16,shoe:.5,bell:.42,pan:.5,sword:.26,shield:.55,crown:.62,helm:.62,anchor:.5,gong:.8}[k]);sp(n,x,y,z,{ay:{crown:.86,helm:.7,shoe:.8,pan:.55,gong:.75}[k]||.92,rot:-.1+Math.sin(frame*.04)*.03})}
  function dragonDraw(){const b=box(0),h=b.h*(1+dr.sq.x*.5+(calm()?0:Math.sin(frame*.05)*.014)),w=b.w*(1-dr.sq.x*.4),n='dr-'+(dr.mood||(dr.bl<0?'blink':'idle'));sp(n,b.x,b.y,w,{h,ay:1,rot:dr.mood==='blow'?-.05:0});
    if(n==='dr-idle'||n==='dr-sly')for(const[x,y,r]of[[134,150,34],[226,140,40]])eyes(b.x+(x/500-.5)*w,b.y-h+h*y/548,w*r*.00125,'pupil',w*.025,h*.018);
    if(dr.hat)hat(dr.hat,b.x-w*.08,b.y-h*.865,w)}
  function moleDraw(){const b=box(1),h=b.h*(1+mo.sq.x*.5+(calm()?0:Math.sin(frame*.045+1)*.012)),w=b.w*(1-mo.sq.x*.4),n='mo-'+(mo.mood||(mo.bl<0?'blink':'idle'));sp(n,b.x,b.y,w,{h,ay:1});
    if(n==='mo-idle')for(const x of[150,252])eyes(b.x+(x/430-.5)*w,b.y-h+h*160/486,w*.052,'pupil-o',w*.022,h*.018);
    if(mo.hat)hat(mo.hat,b.x+w*.0,b.y-h*.87,w*.95);
  }
  /* the arm and hammer, in front of the anvil: up, down, bounce back */
  function hammerDraw(){const b=box(1),h=b.h,w=b.w;const t=swing,a=!t?.42+Math.sin(frame*.03)*.04:t<9?.42+t/9*.4:t<14?.82-(t-9)/5*1.75:-.93+(t-14)/20*1.35;sp('hammer',b.x-w*.17,b.y-h*.36,w*.98,{ax:330/380,ay:330/380,rot:a})}
  function barDraw(o,x,y,s=1){const w=wBar(o.n)*s,q=o.sq?o.sq.x:0,h=w*.61*(1-q*.8),W2=w*(1+q*.5);ctx.save();ctx.translate(x,y);if(o.rot)ctx.rotate(o.rot);if(o.hot>60)sp('glow',0,-h*.4,w*1.9,{alpha:Math.min(.9,o.hot/300)});sp(o.hot>120?'bar-c':o.id%2?'bar-a':'bar-b',0,0,W2,{h,ay:1});
    ctx.fillStyle='#24100a';ctx.textAlign='center';ctx.textBaseline='middle';const dots=youngest()<7&&o.n<=10,f=h*.52;ctx.font=`800 ${f}px "Baloo 2",system-ui`;ctx.fillText(String(o.n),0,-h*.6);
    if(dots){const g0=Math.min(w*.082,w*.8/o.n),r=Math.max(2,g0*.36);for(let k=0;k<o.n;k++){ctx.beginPath();ctx.arc((k-(o.n-1)/2)*g0,-h*.2,r,0,7);ctx.fill()}}ctx.restore()}
  function plate(n,x,y,s){ctx.font=`800 ${s}px "Baloo 2",system-ui`;const w=ctx.measureText(String(n)).width+s*.7;ctx.fillStyle='#0e0a17';ctx.beginPath();ctx.moveTo(x-w/2+4,y-s*.62);ctx.lineTo(x+w/2-4,y-s*.62);ctx.lineTo(x+w/2,y);ctx.lineTo(x+w/2-4,y+s*.62);ctx.lineTo(x-w/2+4,y+s*.62);ctx.lineTo(x-w/2,y);ctx.closePath();ctx.fill();ctx.fillStyle='#ffd98a';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(n),x,y+s*.06)}
  function itemDraw(o,x,y,s=1){if(o.kind==='bar')return barDraw(o,x,y,s);const w=wOf(o)*s,q=o.sq?o.sq.x:0,n=nameOf(o);sp(n,x,y,w*(1+q*.4),{h:w*ratio(n)*(1-q*.5),ay:1,rot:o.rot});plate(o.n,x,y-4,Math.max(14,L.u*.2))}
  function draw(){const W=dims.w,H=dims.h;if(!L||L.W!==W||L.H!==H)bake();tick();ctx.setTransform(dims.d,0,0,dims.d,0,0);ctx.fillStyle='#0e0a17';ctx.fillRect(0,0,W,H);ctx.save();if(shake)ctx.translate((R()-.5)*shake*.4,(R()-.5)*shake*.3);ctx.drawImage(scene,0,0,W,H);
    const fl=calm()?0:Math.sin(frame*.2)*.05+Math.sin(frame*.083)*.05,B=boost/110;
    sp('glow',L.fc.x,L.fc.y,L.fu.w*(2.1+B*.7),{alpha:.75+fl+B*.2});
    /* the fire, and the ember imps who live in it */
    {const w=L.fu.w,by=L.fu.y-w*.085;ctx.save();ctx.beginPath();ctx.rect(L.fu.x-w*.232,by-w*.72,w*.464,w*.72);ctx.clip();for(let k=0;k<3;k++)sp('fire'+((frame>>3)+k)%3,L.fu.x+(k-1)*w*.13,by+4,w*(.34+B*.08),{ay:1,sy:(1+fl*2+B*.7)*(k===1?1.2:.9),flip:k===2});
      imps.forEach((q,k)=>{const u=Math.min(1,q.t/16,(q.t>130?(170-q.t)/20+.4:1));if(q.t)sp(q.t>120?'imp-wow':q.t>60?'imp-happy':'imp',L.fu.x+q.x*w,by+w*.2*(1-u)-Math.abs(Math.sin(q.t*.12+k))*w*.05,w*.2,{ay:1,rot:Math.sin(q.t*.1+k)*.15})});ctx.restore()}
    L.gear.forEach((q,k)=>sp(k?'gear-b':'gear-a',q.x,q.y,q.w,{rot:k?-gearA*1.33:gearA}));
    if(L.chain)sp('chain',L.chain.x,-H*.12+chain.x*H*.25,L.chain.h*.2,{ay:0,h:L.chain.h});
    if(L.lamp){const r=lamp.s.x+(calm()?0:Math.sin(frame*.025)*.05);ctx.save();ctx.translate(L.lamp.x,-6);ctx.rotate(r);ctx.fillStyle='#0e0a17';ctx.fillRect(-3,0,6,H*.1);if(lamp.on)sp('glow',0,H*.22,H*.62,{alpha:.75+fl});sp('lamp',0,H*.09,L.lamp.w,{ay:0,alpha:lamp.on?1:.75});ctx.restore()}
    if(L.rack)wall.forEach((o,k)=>{if(!o)return;const p=hookAt(k);o.sw&&o.sw.step();const z=hungW(o),n=nameOf(o);ctx.save();ctx.translate(p.x,p.y-10);ctx.rotate((o.sw?o.sw.x:0)+(calm()?0:Math.sin(frame*.02+k)*.02));sp(n,0,0,z,{ay:0});plate(o.n,0,z*ratio(n)-2,Math.max(14,L.u*.19));ctx.restore()});
    dragonDraw();
    /* the order: a hanging board with the number to make and what it will become */
    {const s=L.sign;ctx.save();ctx.translate(s.x,-s.w*.03);ctx.rotate(sign.x+(calm()?0:Math.sin(frame*.018)*.012));sp('sign',0,0,s.w,{ay:0});const o={kind:'t',n:target,m:'g'},n=nameOf(o),hh=s.w*.3,zw=Math.min(hh/ratio(n),s.w*.3);sp(n,s.w*.24,s.w*.365,zw,{h:zw*ratio(n),rot:calm()?0:Math.sin(frame*.04)*.05});
      ctx.fillStyle='#2a120a';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`800 ${s.w*.29}px "Baloo 2",system-ui`;ctx.fillText(String(target),-s.w*.17,s.w*.385);ctx.restore()}
    sp('tub',L.tub.x,L.tub.y,L.tub.w*(1+tub.x*.2),{ay:1,sy:1-tub.x*.3});
    moleDraw();sp('anvil',L.an.x,L.an.y,L.an.w*(1+anv.x*.05),{ay:1,h:L.an.w*.632*(1-anv.x*.12)});hammerDraw();
    if(L.bel)sp(bel.t?'bellows-down':'bellows-up',L.bel.x,L.bel.y,L.bel.w,{ay:1,flip:true});sp('crate',L.crate.x,L.crate.y,L.crate.w,{ay:1,sy:1-crate.x*.4});
    if(bat.t){const t=bat.t,k=Math.min(1,t/40)*Math.min(1,(300-t)/40);sp((t>>2)%2?'bat-up':'bat-down',lerp(L.bat.x,W*.5+Math.cos(t*.05)*W*.36,k),lerp(L.bat.w*.4,H*.2+Math.sin(t*.1)*H*.1,k),L.bat.w)}else sp('bat-hang',L.bat.x,L.bat.w*.3+Math.sin(frame*.03)*2,L.bat.w,{sy:-1});
    items.sort((a,b)=>a.y-b.y);for(const o of items){const wig=idle>300&&(idle+o.id*50)%240<24?Math.sin(idle*.8)*.05:0;o.rot+=wig;itemDraw(o,o.x,o.y);o.rot-=wig}
    for(const h of hops)itemDraw(h.o,h.o.x,h.o.y+hOf(h.o)*.5,h.s||1);
    puffs.draw(ctx);
    for(const h of held.values()){h.rot=Math.sin(frame*.15)*.05;h.hot=Math.max(h.hot||0,100);itemDraw(h,h.x,h.y+hOf(h)*.55,1.12);if(h.drag&&over(h.x,h.y)!==undefined){const w=who[over(h.x,h.y)];if(!w.mood)mood(w,'wow',24)}}
    ctx.restore()}
  function resize(){dims=fitCanvas(cv);bake()}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());g.loop(()=>{frame++;draw()});
  for(const[v,n]of[['--c-card','card'],['--c-made','card-made'],['--c-sel','card-sel'],['--c-goal','card-goal'],['--c-op','op'],['--c-opon','op-on']]){const u=art.css(K,n);if(u)forgeEl.style.setProperty(v,`url(${u})`)}
  bindChips(ui.top,'fm',m=>{mode=m;gen()});
  g.hint=()=>cardsEl.children[0];
  wake();gen();ui.hint('Tap a number, then a sign, then another number!',4500);
  /* keyboard: Tab/arrows pick cards, + - * / ^ pick a sign, Enter combines, Backspace undoes */
  let kc=0;
  g.key(e=>{const k=e.key,cs=[...cardsEl.children];if(done)return false;
    if(k==='ArrowRight'||k==='ArrowLeft'){kc=(kc+(k==='ArrowRight'?1:-1)+cs.length)%cs.length;cs[kc]?.focus();return true}
    const o={'+':'+','-':'−','*':'×','x':'×','/':'÷','^':'^'}[k];if(o&&opsFor().includes(o)){if(sel===null){const f=document.activeElement;if(f&&f.classList.contains('fcard'))sel=+f.dataset.i;else return ui.hint('Pick a number first!'),true}op=o;tone(700,.06,'triangle');render();cardsEl.children[(sel+1)%cardsEl.children.length]?.focus();return true}
    if(k==='Backspace'){stage.querySelector('#undo').click();return true}if(k.toLowerCase()==='h'){stage.querySelector('#hintb').click();return true}
    if(/^[0-9]$/.test(k)){const i=cards.findIndex(c=>String(c.v)===k);if(i>=0){cardsEl.children[i].click();return true}}return false});
  GAMES.forge._debug={get cards(){return cards},get target(){return target},get par(){return par},get fast(){return fast},get moves(){return moves},medals,minSteps,solve,pick:(i,o,j)=>{sel=i;op=o;combine(i,j)},opsFor,get tier(){return tier},get room(){return{L,items,who,wall,dropAt,add,blow}}};
}});
