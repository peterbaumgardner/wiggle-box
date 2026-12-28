/* ============================================================
   NUMBER FORGE — combine number cards to hit the target
   ============================================================ */
defineGame('forge',{
init(stage,g){
  const OPS={'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>b&&a%b===0?a/b:null,'^':(a,b)=>b<=6&&Math.abs(a)<=12?a**b:null};
  const PREC={'+':1,'−':1,'×':2,'÷':2,'^':3};
  let mode='climb',lvl=0,tier=0,slips=0,cards=[],target=0,sel=null,op=null,steps=[],hist=[],done=false,start=[],rid=0,moves=0,par=1,fast=1;const medals={g:0,s:0,b:0};
  const ui=labShell(stage,{label:'Forge',top:`${chips('fm',[['climb','🔨 Forge'],['24','🃏 Make 24']],'climb')}<span class="sep"></span><span class="lvl" id="lv"></span>
    <button class="pbtn small" id="undo">↩ Undo</button><button class="pbtn small" id="reset">↺ Start over</button><button class="pbtn small" id="hintb">💡 Hint</button><button class="pbtn small" id="next">➜ New</button>`,
    panel:`<div class="fx big hot"><span class="tag">Make this number</span><div class="row"><span class="num" id="tg" style="font-size:1.6em"></span></div></div>
      <div class="fx"><span class="tag">Your forging</span><div id="st"></div></div>
      <div class="fx"><span class="tag">All in one line</span><div class="row" id="one"><span class="note">…</span></div></div>
      <div class="fx"><span class="tag">Order of operations</span><div class="row">( ) first → ^ → × ÷ → + −</div><div class="row note">Brackets tell you what to do first.</div></div>`});
  const {cv,panel,area}=ui;cv.hidden=true;
  /* the smithy: a brick wall, a glowing hearth with embers rising, the cards on an iron anvil */
  area.insertAdjacentHTML('beforeend',`<div class="forge"><div class="fembers" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
    <div class="fheat" id="heat" aria-hidden="true"><span>🧊</span><i><b></b></i><span>🔥</span></div>
    <div class="fpar" id="par"></div>
    <div class="fcards" id="cards"></div>
    <svg class="fanvil" viewBox="0 0 200 64" aria-hidden="true"><path d="M4 9Q26 6 44 6H178V24H152L140 40L162 46V60H38V46L60 40L50 24H44Q22 22 4 9Z" fill="#4A4F68" stroke="#1D1842" stroke-width="4" stroke-linejoin="round"/><path d="M46 11H172" stroke="#8C93B5" stroke-width="4" stroke-linecap="round"/><path d="M60 13H150" stroke="#FF8A2B" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>
    <div class="fops" id="ops"></div></div>`);
  const forgeEl=area.querySelector('.forge'),cardsEl=area.querySelector('#cards'),opsEl=area.querySelector('#ops'),heatEl=area.querySelector('#heat'),parEl=area.querySelector('#par');
  /* the shortcut: the smallest number of hammer hits that makes the target (fewer than using every card, sometimes) */
  function minSteps(nums,goal,ops){const reach=(arr,d)=>{for(let i=0;i<arr.length;i++)for(let j=0;j<arr.length;j++){if(i===j)continue;for(const o of ops){const v=OPS[o](arr[i],arr[j]);if(v===null||v<0||!Number.isInteger(v)||v>2000)continue;
      if(v===goal)return true;if(d>1&&reach([...arr.filter((_,k)=>k!==i&&k!==j),v],d-1))return true}}return false};
    for(let d=1;d<nums.length;d++)if(reach(nums,d))return d;return Math.max(1,nums.length-1)}
  /* the gold line: one hammer per hit it takes to use every card, lit as hits are used (Undo gives a hit back); and this visit's medals */
  function parHTML(){const h=[...Array(Math.max(par,moves))].map((_,k)=>`<i class="${k<moves?'on':''} ${k>=par?'over':''}">🔨</i>`).join('');
    parEl.innerHTML=`<span class="fgold">Every card: ${par} ${par===1?'hit':'hits'}</span><span class="fhits">${h}</span><span class="fshelf">🥇 ${medals.g}</span>`}
  /* hot and cold: how close the newest card is to the target */
  function heat(v){const d=Math.abs(v-target)/Math.max(target,6),h=Math.max(0,Math.min(1,1-d));heatEl.querySelector('b').style.width=(8+h*92)+'%';heatEl.classList.toggle('hot',h>.85);heatEl.classList.remove('bump');void heatEl.offsetWidth;heatEl.classList.add('bump')}
  /* the two cards fly together on the anvil, sparks fly and the new card pops out */
  function clang(i,j){if(!document.body.animate)return;const A=cardsEl.children[i],B=cardsEl.children[j];if(!A||!B)return;const ra=A.getBoundingClientRect(),rb=B.getBoundingClientRect(),mx=(ra.left+rb.left)/2,my=(ra.top+rb.top)/2;
    for(const[el,r]of[[A,ra],[B,rb]]){const c=el.cloneNode(true);c.classList.add('ffly');c.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.appendChild(c);
      c.animate([{transform:'none'},{transform:`translate(${mx-r.left}px,${my-r.top}px) scale(.8) rotate(${r===ra?-12:12}deg)`}],{duration:220,easing:'ease-in'}).onfinish=()=>c.remove();setTimeout(()=>c.remove(),400)}
    /* the hammer swings down on the two cards */
    if(!calmMotion()){const hm=document.createElement('div');hm.className='fhammer';hm.textContent='🔨';hm.style.cssText=`left:${mx+ra.width/2+10}px;top:${my-70}px`;document.body.appendChild(hm);
      hm.animate([{transform:'rotate(-70deg)',opacity:1},{transform:'rotate(18deg)',opacity:1,offset:.55},{transform:'rotate(0deg)',opacity:0}],{duration:420,easing:'ease-in'}).onfinish=()=>hm.remove();setTimeout(()=>hm.remove(),700)}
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
    {const t=target;g.later(()=>{if(target===t&&!done)mode==='24'?say('Use all four cards to make twenty four!'):learn.sayN('Can you make {n}?',t)},500)}}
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
    sel=null;op=null;tone(300+Math.min(v,60)*12,.14,'triangle',.18);noise(.15,1800,1,.1);if(v!==target&&v<=100)learn.sayN('You made {n}!',v);
    /* Make 24 means all four cards: a 24 with cards left over is close, not a win */
    if(v===target&&!done&&mode==='24'&&cards.length>1){ui.hint('That makes 24! Now use every card.',3000,true);learn.played('forge','math.add')}
    else if(v===target&&!done){done=true;learn.tried('forge',mode==='24'?'think.plan':'math.add',slips<=1,String(target));const all=cards.length===1,my=rid,mineC=cards.find(c=>c.v===target&&!c.leaf),alt=mineC?otherWay(mineC):null;g.later(()=>{if(my!==rid||!done)return;win(stage,null,null,all?'Used every number!':String(target),all,{star:all||mode==='24'});if(alt){ui.hint(`Another way to make ${target}: ${alt}`,2300);learn.saw('forge','create.remix','another way')}lvl++;g.later(()=>{if(my===rid)gen()},2400)},350);
      /* every solve is gold: moves counts only the hits on the anvil now (Undo and Start over give them back), so trying
         things never costs a medal; making it in the fewest possible hits is cheered as a shortcut */
      const md='g',short=moves<par&&moves===fast;
      g.later(()=>{if(my!==rid)return;medals[md]++;const r=cardsEl.getBoundingClientRect();floaty(stage,r.left+r.width/2,r.top,'🥇 Gold!'+(short?' ⚡ Shortcut!':''));
        burst(r.left+r.width/2,r.top+r.height/2,30,['#FFC83D','#FFE9A8','#fff'],7,'star');say('Gold medal!');parHTML()},1500)}
    heat(v);render();cards.forEach(c=>delete c.fresh)}
  cardsEl.addEventListener('click',e=>{const b=e.target.closest('.fcard');if(!b||done)return;const i=+b.dataset.i;
    if(sel===null||op===null){sel=sel===i?null:i;op=null;tone(500,.06,'triangle')}else if(i!==sel)combine(sel,i);render()});
  opsEl.addEventListener('click',e=>{const b=e.target.closest('.fop');if(!b||sel===null)return ui.hint('Pick a number first!');op=b.dataset.o;tone(700,.06,'triangle');render()});
  stage.querySelector('#undo').addEventListener('click',()=>{const h=hist.pop();if(!h)return;if(!done)slips++;cards=JSON.parse(h);moves=hist.length;steps.pop();sel=null;op=null;if(done){done=false;rid++}render();tone(400,.08,'triangle')});
  stage.querySelector('#reset').addEventListener('click',()=>{if(hist.length&&!done)slips++;reset();tone(400,.08,'triangle')});
  /* skipping a round after trying it counts as a miss, so the next one is gentler (nothing is lost) */
  stage.querySelector('#next').addEventListener('click',()=>{if(!done&&mode!=='24'&&(hist.length||slips))learn.tried('forge','math.add',false,'skipped '+target);gen();tone(500,.08,'triangle')});
  stage.querySelector('#hintb').addEventListener('click',()=>{if(!done)slips++;const s=solve(cards.map(c=>c.v),target,opsFor(),false);if(!s||s.leaf){ui.hint('Hmm, try Start over.');return}
    let c=s;while(!c.a.leaf||!c.b.leaf){c=!c.a.leaf?c.a:c.b}ui.hint(`Try ${c.a.v} ${c.op} ${c.b.v}`,4000);tone(880,.1,'sine')});
  bindChips(ui.top,'fm',m=>{mode=m;gen()});
  g.hint=()=>cardsEl.children[0];
  gen();ui.hint('Tap a number, then a sign, then another number!',4500);
  /* keyboard: Tab/arrows pick cards, + - * / ^ pick a sign, Enter combines, Backspace undoes */
  let kc=0;
  g.key(e=>{const k=e.key,cs=[...cardsEl.children];if(done)return false;
    if(k==='ArrowRight'||k==='ArrowLeft'){kc=(kc+(k==='ArrowRight'?1:-1)+cs.length)%cs.length;cs[kc]?.focus();return true}
    const o={'+':'+','-':'−','*':'×','x':'×','/':'÷','^':'^'}[k];if(o&&opsFor().includes(o)){if(sel===null){const f=document.activeElement;if(f&&f.classList.contains('fcard'))sel=+f.dataset.i;else return ui.hint('Pick a number first!'),true}op=o;tone(700,.06,'triangle');render();cardsEl.children[(sel+1)%cardsEl.children.length]?.focus();return true}
    if(k==='Backspace'){stage.querySelector('#undo').click();return true}if(k.toLowerCase()==='h'){stage.querySelector('#hintb').click();return true}
    if(/^[0-9]$/.test(k)){const i=cards.findIndex(c=>String(c.v)===k);if(i>=0){cardsEl.children[i].click();return true}}return false});
  GAMES.forge._debug={get cards(){return cards},get target(){return target},get par(){return par},get fast(){return fast},get moves(){return moves},medals,minSteps,solve,pick:(i,o,j)=>{sel=i;op=o;combine(i,j)},opsFor,get tier(){return tier}};
}});
