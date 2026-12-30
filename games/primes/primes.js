/* ============================================================
   PRIME GARDEN — sieve, factor trees, GCD and LCM
   ============================================================ */
defineGame('primes',{
init(stage,g){
  const isP=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true};
  const pf=n=>{const o=[];for(let d=2;d*d<=n;d++)while(n%d===0){o.push(d);n/=d}if(n>1)o.push(n);return o};
  const powStr=fs=>{const c={};fs.forEach(p=>c[p]=(c[p]||0)+1);return Object.keys(c).map(Number).sort((a,b)=>a-b).map(p=>c[p]>1?`${p}<sup>${c[p]}</sup>`:p).join(' × ')};
  let mode='garden',dead=new Set(),crowned=new Set(),tree=null,pair=[12,18],done=false,rid=0;
  const K='primes',ic=(n,px=32)=>art.html(K,'i-'+n,px);
  const ui=labShell(stage,{label:'Garden',top:`${chips('pm',[['garden',ic('garden')+' Garden'],['array',ic('array')+' Rectangles'],['tree',ic('tree')+' Factor tree'],['sieve',ic('sieve')+' Sieve'],['venn',ic('venn')+' Common']],'garden')}<span class="sep"></span><button class="pbtn small" id="again">${ic('new')} New</button>`,panel:'<div id="pn"></div>'});
  const {cv,panel,area}=ui;area.insertAdjacentHTML('beforeend','<div class="garden" id="gd"></div>');const gd=area.querySelector('#gd');gd.classList.add('pg');
  /* ---------- the art: engraved plates from art-src/primes (packed in art/atlas.webp) ---------- */
  const PET=['#dd6f72','#f2cf6b','#ee8a5e','#94a6d4','#e9ab3e','#e79ab0','#f3c0bb'];
  const plant=(kind,k,cls='',px=60)=>art.html(K,kind==='bloom'?'f'+(k%7):kind==='wilt'?'wilt'+(k%2):kind==='pebble'?'pebble':'g2',px,'pg-plant pg-k-'+kind+' '+cls).replace('style="',`style="--w:${px}px;`);
  /* bees (sieve, factor tree) and butterflies (rectangles) fly between whatever is blooming in the current mode */
  const calm=calmMotion();
  const bugsHTML=kind=>calm?'':`<div class="pg-bugs" aria-hidden="true">${[0,1,2].map(i=>`<i class="pg-bug pg-${kind}" style="--i:${i}">${art.html(K,'bee'+i%2,44)}</i>`).join('')}</div>`;
  const targets=()=>mode==='sieve'?gd.querySelectorAll('.pot.crown'):mode==='tree'?gd.querySelectorAll('.fn.prime'):[];
  function flyTo(bug,el){const lay=bug.parentElement;if(!lay)return;const L=lay.getBoundingClientRect(),r=el.getBoundingClientRect();
    const x=r.left-L.left+r.width*.5-14+(Math.random()*10-5),y=r.top-L.top-r.height*.15-10;bug.classList.toggle('pg-left',x<(+bug.dataset.x||0));bug.dataset.x=x;bug.style.transform=`translate(${x}px,${y}px)`;bug.classList.add('pg-on')}
  function moveBugs(){const bugs=gd.querySelectorAll('.pg-bug');if(!bugs.length)return;const ts=[...targets()];
    bugs.forEach((b,i)=>{if(ts.length&&i<Math.max(1,Math.ceil(ts.length/3)))flyTo(b,ts[Math.floor(Math.random()*ts.length)]);else b.classList.remove('pg-on')})}
  const bugTick=()=>{if(!g.alive)return;moveBugs();g.later(bugTick,2300)};g.later(bugTick,900);
  /* a new bloom calls the nearest bee straight over, with a little buzz */
  function visit(el){const b=gd.querySelector('.pg-bug:not(.pg-on)')||gd.querySelector('.pg-bug');if(!b)return;g.later(()=>{if(el.isConnected){flyTo(b,el);tone(180,.32,'triangle',.035,.25,230)}},120)}
  /* taps: act on the finger lifting on the same button (a slow press still counts, and every child's finger is its
     own), and on click for keyboards and tests; a click right after a lift is the same press and is skipped */
  const downOn=new Map();let tapFn=null;
  gd.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b)downOn.set(e.pointerId,b)});
  gd.addEventListener('pointerup',e=>{const b=downOn.get(e.pointerId);downOn.delete(e.pointerId);if(!b||!b.isConnected||e.target.closest('button')!==b)return;b._pgT=performance.now();tapFn&&tapFn(b,e)});
  gd.addEventListener('pointercancel',e=>downOn.delete(e.pointerId));
  gd.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b._pgT&&performance.now()-b._pgT<700)return;tapFn&&tapFn(b,e)});
  /* ---------- sieve ---------- */
  const potState=n=>n===1?'one':crowned.has(n)?'crown':dead.has(n)?'dead':'';
  let potW=56;const potArt=n=>n===1?plant('pebble',0,'',potW*.7):crowned.has(n)?plant('bloom',n,'',potW):dead.has(n)?plant('wilt',n,'',potW):plant('sprout',0,'',potW*.98);
  /* the bed fills the screen: twenty, ten or five across, whichever makes the biggest plants (the multiples of 2, 5 and 10
     still line up in columns). Only a small phone scrolls, five across, so a plant never gets too small to tap. */
  function sieveFit(){const sv=gd.querySelector('.sieve');if(!sv)return;const W=gd.clientWidth-20,H=gd.clientHeight-76;let best=null;
    for(const cols of[20,10]){const w=W/cols,h=H/(100/cols),q=Math.min(w,h*.86);if(!best||q>best.q)best={cols,w,h,q}}
    if(best.w<44||best.h<44){const w=W/5;best={cols:5,w,h:Math.max(84,w*1.12)}}
    sv.style.setProperty('--cols',best.cols);sv.style.setProperty('--pw',best.w.toFixed(1)+'px');sv.style.setProperty('--ph',best.h.toFixed(1)+'px');const was=potW;potW=Math.round(Math.min(best.w*.98,(best.h-16)*.7));
    if(was!==potW)sv.querySelectorAll('.pot').forEach(p=>{p.querySelector('.pg-plant').outerHTML=potArt(+p.dataset.n)})}
  function meter(){const m=gd.querySelector('.pg-meter');if(!m)return;const k=crowned.size;m.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('on',i<k));m.querySelector('b').textContent=k}
  function sieveHTML(fresh){gd.innerHTML=`<div class="pg-meter" aria-label="Primes found"><span><b>0</b> of 25 primes</span><div>${[...Array(25)].map((_,i)=>'<i>'+art.html(K,'f'+i%7,17)+'</i>').join('')}</div></div>
    <div class="pg-bed"><div class="sieve">${[...Array(100)].map((_,i)=>{const n=i+1,f=fresh&&fresh.has(n);return `<button class="pot pg-pot ${potState(n)} ${f?'pg-pop':''}" data-n="${n}" style="--d:${f?fresh.idx.get(n)*70:0}ms">${potArt(n)}<span>${n}</span></button>`}).join('')}</div>${bugsHTML('bee')}</div>`;
    sieveFit();meter();sievePanel();g.later(()=>{if(mode==='sieve')moveBugs()},300)}
  function setPot(el,st,n){el.classList.remove('crown','dead','pg-pop','pg-droop');if(st)el.classList.add(st);el.querySelector('.pg-plant').outerHTML=potArt(n);void el.offsetWidth;el.classList.add(st==='crown'?'pg-pop':'pg-droop')}
  function sievePanel(last){const alive=[...Array(99)].map((_,i)=>i+2).filter(n=>!dead.has(n)),primes=alive.filter(isP),left=alive.length-primes.length;
    panel.querySelector('#pn').innerHTML=`<div class="fx big hot"><span class="tag">Still blooming</span><div class="row"><span class="num">${alive.length}</span> flowers</div><div class="row note">${left?`${left} are not prime yet. Keep tapping!`:'Only primes left!'}</div></div>
      ${last?`<div class="fx"><span class="tag">Multiples of ${last}</span><div class="row">${V('n','#7b3f8c')} × ${last}: <span class="num">${[2,3,4,5,6].map(k=>k*last).filter(v=>v<=100).join(', ')}…</span></div></div>`:''}
      <div class="fx"><span class="tag">What is a prime?</span><div class="row">A number you can only make as 1 × itself.</div><div class="row note">7 = 1 × 7 only. But 6 = 2 × 3.</div></div>
      ${!left?`<div class="fx"><span class="tag">The trick</span><div class="row">You only needed 2, 3, 5 and 7, because √100 = 10.</div><div class="row note">There are <b>25</b> primes up to 100.</div></div>`:''}`}
  let waves=0;   /* wilting waves running now: several children can each start one at the same time */
  const H={};
  H.sieve=t=>{const b=t.closest('.pot');if(!b)return;const n=+b.dataset.n;
    if(n===1){ui.hint('1 is special. It is not prime and not composite!');plink(.8);shakeEl(b);return}
    if(dead.has(n)){buzz();ui.hint(`${n} already wilted. It is a multiple of something smaller.`);learn.sayN('{n} already wilted.',n);return}
    if(crowned.has(n)){visit(b);tone(880,.08,'sine',.06);return}
    if(isP(n)){crowned.add(n);setPot(b,'crown',n);meter();chime(Math.min(10,crowned.size));tone(420,.09,'sine',.1,0,980);learn.sayN('{n} is prime!',n);visit(b);
      const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.3,14,[PET[n%PET.length],'#f2cf6b','#fff'],4,'star')}
    else{const f=pf(n);dead.add(n);setPot(b,'dead',n);ui.hint(`${n} = ${f[0]} × ${n/f[0]}, so it is not prime. It wilts too!`,4000);squish();learn.sayN('{n} is not prime. It wilts!',n)}
    waves++;let k=2;const my=rid;
    const step=()=>{if(!g.alive||my!==rid)return;if(k*n>100){waves=Math.max(0,waves-1);sievePanel(n);if(!waves)checkSieve();return}const m=k*n;
      if(!dead.has(m)&&!crowned.has(m)){dead.add(m);const el=gd.querySelector(`[data-n="${m}"]`);el&&setPot(el,'dead',m);tone(520-k*7,.05,'sine',.05);if(k%3===0)noise(.07,900-k*8,1.4,.035)}k++;g.later(step,n<5?45:80)};step()};
  function checkSieve(){learn.played('primes','math.multiply');const alive=[...Array(99)].map((_,i)=>i+2).filter(n=>!dead.has(n));
    if(!done&&alive.every(isP)){done=true;const fresh=new Set(alive.filter(n=>!crowned.has(n)));fresh.idx=new Map([...fresh].map((n,i)=>[n,i]));alive.forEach(n=>crowned.add(n));sieveHTML(fresh);
      [...fresh].forEach((n,i)=>{if(i<12)tone(PENTA[i%PENTA.length],.18,'sine',.06,.05+i*.07)});win(stage,null,null,'25 primes!')}}
  /* ---------- factor tree ---------- */
  /* children under 9 get trees up to 100 (every number on them is said aloud); 9 and up also get 120 to 210 */
  const COMP=[12,18,20,24,28,30,36,40,42,48,54,56,60,64,72,84,90,96,100,120,144,180,210].filter(v=>v<=100||players.youngest()>=9);
  let popPath='';
  function newTree(){let v;do v=pick(COMP);while(tree&&COMP.length>1&&v===tree.v);tree={v,kids:null};done=false;popPath='';treeHTML()}
  function nodeHTML(t,path){const p=isP(t.v),pop=popPath&&path.length===popPath.length+1&&path.startsWith(popPath);return `<button class="fn pg-fn ${p?'prime':''} ${t.kids?'split':''} ${pop?'pg-pop':''}" data-p="${path}" style="--d:${pop?(+path.slice(-1))*120:0}ms">${art.html(K,p?'blos':t.kids?'fr2':'fr0',100,'pg-tb')}<span class="pg-num">${t.v}</span></button>${t.kids?t.kids.map((k,i)=>nodeHTML(k,path+i)).join(''):''}`}
  const leaves=t=>t.kids?t.kids.flatMap(leaves):[t.v];
  function treeHTML(){gd.innerHTML=`<div class="pg-tw"><div class="tree">${nodeHTML(tree,'r')}</div>${bugsHTML('bee')}</div><div class="splits" id="splits"></div>`;treeFit();g.later(()=>{if(mode==='tree')moveBugs()},300);const ls=leaves(tree),allP=ls.every(isP);
    panel.querySelector('#pn').innerHTML=`<div class="fx big hot"><span class="tag">${tree.v} is made of</span><div class="row">${allP?`${tree.v} = ${powStr(ls)}`:`${tree.v} = ${ls.sort((a,b)=>a-b).join(' × ')}`}</div></div>
      <div class="fx"><span class="tag">How to play</span><div class="row">Tap a number to split it into two numbers that multiply to make it.</div><div class="row note">Pink flowers are prime. They cannot split.</div></div>
      ${allP?`<div class="fx"><span class="tag">Secret</span><div class="row">Split it a different way. You will always end with the same primes!</div></div>`:''}`;
    if(allP&&!done&&tree.kids){done=true;win(stage,null,null,`${tree.v} = ${ls.join(' × ')}`);if(tree.v<=100)g.later(()=>{if(mode==='tree')learn.sayN('All the leaves are prime! {n} is made of primes.',tree.v)},700)}}
  function nodeAt(path){let t=tree;for(const c of path.slice(1))t=t.kids[+c];return t}
  H.tree=e=>{const sp=e.closest('[data-split]');
    if(sp){const[path,a]=sp.dataset.split.split(':');const t=nodeAt(path),A=+a;if(t.kids)return;t.kids=[{v:A},{v:t.v/A}];popPath=path;pop();tone(780,.12,'triangle',.15,.06);treeHTML();t.kids.forEach((k,i)=>{if(isP(k.v))g.later(()=>{const el=gd.querySelector(`[data-p="${path+i}"]`);if(el&&mode==='tree'){visit(el);plink(1+i*.25)}},260+i*140)});return}
    const b=e.closest('.fn');if(!b)return;const t=nodeAt(b.dataset.p);if(t.kids)return;if(isP(t.v)){ui.hint(`${t.v} is prime. It only splits into 1 × ${t.v}.`);plink();shakeEl(b);learn.sayN('{n} is prime. It cannot split.',t.v);return}
    gd.querySelectorAll('.fn.pg-pick').forEach(x=>x.classList.remove('pg-pick'));b.classList.add('pg-pick');if(t.v<=100)learn.sayN('What two numbers make {n}?',t.v);
    const opts=[];for(let d=2;d*d<=t.v;d++)if(t.v%d===0)opts.push(d);
    gd.querySelector('#splits').innerHTML=`<span class="note">Split ${t.v} into:</span>`+opts.map(d=>`<button class="opt" data-split="${b.dataset.p}:${d}">${d} × ${t.v/d}</button>`).join('');tone(600,.07,'triangle')};
  /* ---------- GCD / LCM ---------- */
  /* after the twelve hand-picked pairs, new pairs are made: a shared factor times two different small numbers, so the
     GCD is never 1 and both numbers stay under 100 */
  const newPair=()=>{let a,b;do{const g0=pick([2,3,4,5,6,7,8,9,10,12]),x=rint(2,9),y=rint(2,9);a=g0*x;b=g0*y}while(a===b||a>99||b>99);return a<b?[a,b]:[b,a]};
  const PAIRS=[[12,18],[8,12],[6,10],[15,20],[24,36],[9,12],[14,21],[18,30],[16,24],[20,30],[12,30],[45,60]];
  let vennAns=false,vennMiss=0;const vennStars=learn.firsts('primes.gcd');
  function vennHTML(){const[a,b]=pair,fa=pf(a),fb=pf(b),common=[],ra=fa.slice(),rb=fb.slice();
    for(let i=ra.length-1;i>=0;i--){const j=rb.indexOf(ra[i]);if(j>=0){common.push(ra[i]);rb.splice(j,1);ra.splice(i,1)}}
    const gcdv=common.reduce((x,y)=>x*y,1),lcmv=a*b/gcdv;
    const facs=n=>[...Array(n)].map((_,i)=>i+1).filter(d=>n%d===0);const Fa=facs(a),Fb=facs(b);
    gd.innerHTML=`<div class="venn"><div class="vc va"><b>${a}</b><div>${ra.map(p=>`<span class="pb">${p}</span>`).join('')}</div></div><div class="vmid">${common.map(p=>`<span class="pb both">${p}</span>`).join('')||'<span class="note">nothing shared</span>'}</div><div class="vc vb"><b>${b}</b><div>${rb.map(p=>`<span class="pb">${p}</span>`).join('')}</div></div></div>
      <div class="pr-q">Tap the biggest number in both lists!</div>
      <div class="frow"><span class="note">${a} splits evenly by:</span>${Fa.map(d=>`<button class="pb sm ${vennAns&&Fb.includes(d)?'both':''}" data-d="${d}">${d}</button>`).join('')}</div>
      <div class="frow"><span class="note">${b} splits evenly by:</span>${Fb.map(d=>`<button class="pb sm ${vennAns&&Fa.includes(d)?'both':''}" data-d="${d}">${d}</button>`).join('')}</div>
      <div class="frow"><span class="note">Counting by ${a}:</span>${[1,2,3,4,5,6].map(k=>`<span class="pb sm ${(k*a)%b===0?'both':''}">${k*a}</span>`).join('')}</div>
      <div class="frow"><span class="note">Counting by ${b}:</span>${[1,2,3,4,5,6].map(k=>`<span class="pb sm ${(k*b)%a===0?'both':''}">${k*b}</span>`).join('')}</div>`;
    gd.dataset.gcd=gcdv;panel.querySelector('#pn').innerHTML=`<div class="fx big hot"><span class="tag">Biggest shared (GCD)</span><div class="row">${vennAns?`${common.length?common.join(' × ')+' = ':''}<span class="num">${gcdv}</span>`:'<span class="num">?</span>'}</div></div>
      <div class="fx big"><span class="tag">Smallest shared (LCM)</span><div class="row"><span class="num">${lcmv}</span></div><div class="row note">all the primes in both circles multiplied</div></div>
      <div class="fx"><span class="tag">Neat fact</span><div class="row">GCD × LCM = ${a} × ${b}</div><div class="row"><span class="num">${gcdv} × ${lcmv} = ${a*b}</span></div></div>`}
  H.venn=e=>{const b=e.closest('[data-d]');if(!b||vennAns)return;const d=+b.dataset.d,[a,c]=pair,gv=+gd.dataset.gcd;
    if(d===gv){vennAns=true;learn.tried('primes','math.multiply',vennMiss===0,'gcd '+a+' '+c);const key=a+','+c,first=vennMiss===0&&!vennStars.has(key);if(vennMiss===0)vennStars.add(key);vennHTML();
      win(stage,null,null,`GCD = ${gv}`,first,{star:first});learn.sayN('Yes! {n} is the biggest number in both lists.',gv)}
    else if(a%d===0&&c%d===0){vennMiss++;tone(520,.08,'triangle');learn.sayN('{n} is in both lists. Is there a bigger one?',d)}
    else{vennMiss++;tone(260,.08,'triangle');shakeEl(b);learn.sayN('{n} is only in one list.',d)}};
  /* ---------- rectangles: line the flowers up in equal rows; a prime only ever makes one row ---------- */
  /* rounds of five numbers; which numbers come follows learn.level('math.multiply') (up after three tidy rounds of
     tapping, down after two messy ones): 0 small even numbers, 1 a dozen and friends, 2 small primes mixed in, 3 up to
     36, 4 up to 48. A star the first time each level's round is finished with 3 of 5 tidy. */
  const POOLS=[[4,6,8,9,10],[12,14,15,16,18],[5,7,11,13,20,21],[17,19,23,24,30,36],[29,31,40,42,45,48]];
  const AR={n:12,rows:1,found:new Set(),won:false,streak:0,round:[],ri:0,wins:0,lv:0};const arRounds=learn.firsts('primes.round');
  const pairsOf=n=>{const o=[];for(let r=1;r*r<=n;r++)if(n%r===0)o.push(r);return o};
  const arrDeal=()=>{AR.lv=learn.level('math.multiply',POOLS.length-1);AR.round=shuffle(POOLS[AR.lv].slice()).slice(0,5);AR.ri=0;AR.wins=0;AR.n=AR.round[0]};
  function arrRound(){arrDeal();arrNew(true)}
  function arrNew(first){if(!AR.round.length||AR.ri>=AR.round.length){arrRound();return}const n=AR.round[AR.ri];AR.n=n;AR.rows=1;AR.found=new Set();AR.tried=new Set();AR.won=false;arrHTML();
    g.later(()=>{if(mode==='array'&&AR.n===n&&!AR.won)learn.sayN('{n} flowers. How many ways can they make a rectangle?',n)},first?500:200)}
  function arrHTML(){const n=AR.n,r=AR.rows,c=Math.floor(n/r),left=n-r*c,ok=left===0;
    gd.innerHTML=`<div class="pr-arr"><div class="pr-q"><span><b>${n}</b> flowers. How many ways can they make a rectangle?</span><div class="pr-dots">${AR.round.map((_,k)=>`<i class="${k<AR.ri||(k===AR.ri&&AR.won)?'on':''}">${art.html(K,'f'+k,20)}</i>`).join('')}</div></div>
      <div class="pr-bed ${ok?'ok':'bad'}" style="--c:${c}" aria-hidden="true"></div>
      <div class="pr-foot"><div class="pr-say ${ok?'ok':''}">${ok?`${ic('ok',26)} ${r} row${r>1?'s':''} of ${c} = ${n}`:`${r} rows of ${c}, and ${left} left over`}</div>
      <div class="pr-rows"><span>Rows:</span>${[...Array(Math.min(n,12))].map((_,i)=>`<button class="pr-r ${i+1===r?'on':''} ${AR.found.has(i+1)||AR.found.has(n/(i+1))?'got':''}" data-rows="${i+1}">${i+1}</button>`).join('')}</div></div></div>`;
    arrPlants();
    const all=pairsOf(n),got=all.filter(a=>AR.found.has(a)),prime=all.length===1;
    patchPanel(pn(),`<div class="fx big hot"><span class="tag">Rectangles found</span><div class="row"><span class="num">${got.length} / ${all.length}</span></div><div class="row">${got.map(a=>`${a} × ${n/a}`).join(' · ')}</div></div>
      <div class="fx"><span class="tag">Prime or not?</span><div class="row">${AR.won?(prime?`${n} is <b>prime</b>: it only makes one long row.`:`${n} is <b>not prime</b>: it makes ${all.length} different rectangles.`):'Find every rectangle to find out.'}</div><div class="row note">Rows × flowers in a row = all the flowers. That is multiplication.</div></div>`)}
  const pn=()=>panel.querySelector('#pn');
  H.array=e=>{const b=e.closest('[data-rows]');if(!b||AR.won)return;const r=+b.dataset.rows,n=AR.n;AR.rows=r;AR.tried.add(r);learn.played('primes','math.multiply');
    if(n%r===0){const a=Math.min(r,n/r),fresh=!AR.found.has(a);AR.found.add(a);if(fresh){chime(Math.min(9,AR.found.size*2));learn.sayN('It fits! {n} in each row.',n/r)}else tone(600,.06,'sine',.06)}else{tone(260,.08,'triangle',.06);learn.sayN('{n} left over. It does not fit.',n%r)}
    arrHTML();const all=pairsOf(n);
    /* finding every rectangle isn't enough on its own: a child has to have tried each row count up to the square root, so
       a prime can't be "found" by tapping 1 row (the row counts that don't fit are the proof) */
    const checked=[...Array(Math.floor(Math.sqrt(n)))].every((_,i)=>AR.tried.has(i+1)||(n%(i+1)===0&&AR.tried.has(n/(i+1))));
    if(!checked&&all.every(a=>AR.found.has(a))&&!AR.won&&!AR.asked){AR.asked=true;ui.hint('Is that every one? Try the other row numbers to be sure.',2600);say('Is that every one? Try the other row numbers to be sure.')}
    if(checked&&all.every(a=>AR.found.has(a))&&!AR.won){AR.won=true;arrHTML();const prime=all.length===1,tidy=AR.tried.size<=Math.floor(Math.sqrt(n))+2;learn.tried('primes','math.multiply',tidy,String(n));if(tidy)AR.wins++;
      const r0=gd.getBoundingClientRect();burst(r0.left+r0.width/2,r0.top+r0.height/2,36,['#dd6f72','#f2cf6b','#8fb06e','#fff'],6,'star');chime(AR.ri+3);AR.dance=120;
      g.later(()=>{if(mode!=='array')return;prime?learn.sayN('{n} is prime! It only makes one row.',n):learn.sayN('{n} is not prime. It makes more than one rectangle.',n);if(prime)rewards.discover('primes.rect','🟦','A prime number only makes one row: no rectangles.');
        g.later(()=>{if(mode!=='array'||!AR.won)return;AR.ri++;if(AR.ri<AR.round.length){arrNew();return}
          const key='lv'+AR.lv,good=AR.wins>=3,first=good&&!arRounds.has(key);if(good)arRounds.add(key);
          if(good)win(stage,null,null,AR.wins>=5?'Garden master!':'Round done!',true,{star:first});else{chime(4);say('Round done! Let us try some more.')}g.later(()=>{if(mode==='array')arrRound()},2600)},2400)},500)}};
  /* ---------- the glasshouse: one engraved scene behind every mode, and a free garden to plant in ---------- */
  const real=cv.getContext('2d');let ctx=real;
  /* a slow tablet runs the loop twice for one picture: the second time everything moves on, but nothing is painted (BLANK) */
  const BLANK=new Proxy({globalAlpha:1},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:1}):()=>{},set:(t,k,v)=>(t[k]=v,true)});
  const pups=art.puffs(170),A=(n,x,y,w,o)=>art.draw(ctx,K,n,x,y,w,o),asp=n=>{const z=art.size(K,n);return z[1]/z[0]},PI=Math.PI,RN=Math.random;
  let dims=fitCanvas(cv),frame=0,bedY=0,look={x:0,y:0,t:-9e3},SC={},props=[],plants=[],rects=[],sel=rint(0,6),signs=new Map(),flies=[];
  const PIC={};for(const n of['house','bed']){const im=new Image();im.onload=()=>{PIC[n].ok=true};im.src=`games/primes/art/bg-${n}.webp`;PIC[n]={im,ok:false}}
  const BED={garden:.5,array:.36,tree:.82,sieve:.1,venn:.9},BEDP={garden:.40,array:.34,tree:.80,sieve:.07,venn:.92};
  const bedGoal=()=>dims.h*(SC.L?BED:BEDP)[mode];
  function place(){const W=dims.w,H=dims.h,L=W>H*1.15,first=!props.length,was=SC;const by=H*(L?BED:BEDP).garden,cols=L?clamp(Math.round(W/112),7,13):clamp(Math.round(W/104),5,7),rows=L?3:clamp(Math.round((H-by)/(W/cols*1.05)),4,6);
    SC={W,H,L,by,cols,rows,cw:W*.96/cols,rh:(H-by-18)/rows,u:L?Math.min(H,W*.5):Math.min(H*.64,W*1.05)};SC.fh=Math.min(SC.rh*(L?2.05:1.9),SC.cw*1.55);if(first)bedY=by;
    if(was.cols){for(const p of plants){p.c=Math.min(p.c,cols-1);p.r=Math.min(p.r,rows-1)}const seen=new Set();plants=plants.filter(p=>{const k=p.r+','+p.c;if(seen.has(k))return false;seen.add(k);return true})}
    const u=SC.u,ld=0,old=new Map(props.map(q=>[q.id+(q.i??''),q])),add=(id,x,w,n,o={})=>{const z=old.get(id+(o.i??''));const q=Object.assign({id,x,w,n,h:w*asp(n),sp:art.spring(.15,.82),ph:props.length*7+x,dy:0},o);if(z)for(const k of['sp','flower','t','hid','shut'])if(z[k]!=null)q[k]=z[k];P.push(q);return q},P=[];
    if(L){add('cactus',W*.062,u*.215,'cactus');add('pot',W*.155,u*.155,'pot'+rint(0,2),{i:0,k:rint(0,6)});add('snail',W*.36,u*.25,'snail');add('pot',W*.70,u*.155,'pot'+rint(0,2),{i:1,k:rint(0,6)});add('trap',W*.945,u*.225,'trap');
      add('fern',W*.205,u*.30,'fern',{i:0,hang:1});add('fern',W*.795,u*.30,'fern',{i:1,hang:1})}
    else{add('cactus',W*.13,u*.25,'cactus');add('snail',W*.44,u*.31,'snail');add('trap',W*.875,u*.25,'trap');add('fern',W*.11,u*.26,'fern',{i:0,hang:1});add('fern',W*.89,u*.26,'fern',{i:1,hang:1})}
    props=P;
    const n=7,pw=L?Math.min(u*.155,W*.062):Math.min(W/7.6,u*.15),x0=L?W*.5-(n-1)*pw*.56:W*.5-(n-1)*W*.128/2,st=L?pw*1.12:W*.128;SC.pk=[...Array(n)].map((_,i)=>({i,x:x0+i*st,y:SC.L?u*.045:u*.05,w:pw,sp:art.spring(.08,.94),dx:0,dy:0,held:0}));SC.rope=[x0-pw*.8,x0+(n-1)*st+pw*.8];
    Object.assign(can,{hx:L?W*.885:W*.72,hy:by*(L?.985:1.0)-2,w:u*(L?.27:.30)});if(!can.held){can.x=can.hx;can.y=can.hy}
    Object.assign(trow,{hx:L?W*.245:W*.27,hy:by+(L?6:4),w:u*.07});if(!trow.held){trow.x=trow.hx;trow.y=trow.hy}
    for(const p of plants)if(!p.held){p.x=cx(p.c);p.y=cy(p.r)}check(true)}
  const can={x:0,y:0,w:1,held:0,rot:0,sp:art.spring()},trow={x:0,y:0,w:1,held:0},mole={up:0,go:0,t:260,x:0,y:0,joy:0,flower:null,r:0,c:0};let worm=null;
  const cx=c=>SC.W*.02+(c+.5)*SC.cw,cy=r=>SC.by+14+(r+1)*SC.rh-8,at=(r,c)=>plants.find(p=>p.r===r&&p.c===c&&!p.held),empty=()=>{const o=[];for(let r=0;r<SC.rows;r++)for(let c=0;c<SC.cols;c++)if(!at(r,c)&&!(mole.up>.05&&mole.r===r&&mole.c===c))o.push([r,c]);return o};
  const cellOf=(x,y)=>{if(y<SC.by-SC.rh*.1)return null;return[clamp(Math.floor((y-SC.by-6)/SC.rh),0,SC.rows-1),clamp(Math.floor((x-SC.W*.02)/SC.cw),0,SC.cols-1)]};
  function sow(r,c,k,g=.02){if(at(r,c)||mole.up>.05&&mole.r===r&&mole.c===c)return null;const p={r,c,k,g,x:cx(c),y:cy(r),sp:art.spring(.14,.84),ph:rint(0,99),fl:RN()<.5,held:0,big:1,st:0};p.st=stageOf(p);plants.push(p);p.sp.kick(-.2);return p}
  const stageOf=p=>p.g<.18?0:p.g<.45?1:p.g<.8?2:3;
  /* a new garden: a block of flowers with one place left empty (fill it and it is a rectangle), some odd ones, some sprouts */
  function firstBed(){plants=[];signs.clear();rects=[];const rs=2,cs=SC.cols>7?3:2,r0=SC.rows-2-(SC.rows>3?1:0),c0=SC.cols>7?rint(1,2):1,k=rint(0,6),gap=[0,cs-1];for(let r=0;r<rs;r++)for(let c=0;c<cs;c++)if(r!==gap[0]||c!==gap[1])sow(r0+r,c0+c,k,1);
    const pool=shuffle([0,1,2,3,4,5,6].filter(v=>v!==k));let i=0;for(const[r,c]of shuffle(empty())){if(i>=(SC.cols>7?9:6))break;/* odd ones stand alone, so nothing makes a rectangle yet */if([[0,1],[1,0],[0,-1],[-1,0]].some(([a,b])=>at(r+a,c+b)))continue;if(r<=r0+rs&&r>=r0-1&&c>=c0-1&&c<=c0+cs)continue;sow(r,c,pool[i%6],i%4===3?.55:i%4===2&&i>4?.3:1);i++}for(const p of plants)p.sp.x=0;check(true)}
  function freshBed(){plants.forEach((p,i)=>{if(i<14)pups.add({x:p.x,y:p.y-SC.fh*.6,vx:(RN()-.5)*6,vy:-3-RN()*3,g:.12,life:60,size:18,vr:.1,key:K,name:'pt'+p.k%4})});whoosh();firstBed();plants.forEach(p=>p.sp.kick(.3))}
  /* rectangles: every group of plants that touch and fill their box gets a wooden sign, rows × in a row = how many */
  function check(quiet){const seen=new Set(),out=[];for(const p of plants){if(p.held||seen.has(p))continue;const Qe=[p],g0=[];seen.add(p);while(Qe.length){const q=Qe.pop();g0.push(q);for(const[a,b]of[[0,1],[1,0],[0,-1],[-1,0]]){const o=at(q.r+a,q.c+b);if(o&&!seen.has(o)){seen.add(o);Qe.push(o)}}}
      const r0=Math.min(...g0.map(q=>q.r)),r1=Math.max(...g0.map(q=>q.r)),c0=Math.min(...g0.map(q=>q.c)),c1=Math.max(...g0.map(q=>q.c)),R=r1-r0+1,C=c1-c0+1;if(R*C===g0.length&&(R>1&&C>1||g0.length>2))out.push({R,C,n:g0.length,r0,r1,c0,c1,g:g0,key:[r0,c0,R,C].join()})}
    const old=new Set(rects.map(q=>q.key));rects=out;const now=new Set(out.map(q=>q.key));for(const k of signs.keys())if(!now.has(k))signs.delete(k);
    for(const q of out)if(!signs.has(q.key)){signs.set(q.key,{q,sp:art.spring(.12,.8)});signs.get(q.key).sp.x=quiet?0:-.9;if(!quiet&&!old.has(q.key)){thud();if(q.R>1&&q.C>1){chime(Math.min(9,q.n));learn.played('primes','math.multiply');learn.sayN('It fits! {n} in each row.',q.C);q.g.forEach((p,i)=>g.later(()=>{p.sp.kick(.3);tone(PENTA[i%PENTA.length],.12,'sine',.07);for(let k=0;k<2;k++)petals(p)},i*60));flies.push({x:-30,y:SC.by*.5,t:0,q:cx((q.c0+q.c1)/2),c:flies.length%2});if(flies.length>5)flies.shift()}}}}
  const petals=(p,n=1)=>{for(let i=0;i<n;i++)pups.add({x:p.x+(RN()-.5)*30,y:p.y-SC.fh*.7,vx:(RN()-.5)*4,vy:-1.5-RN()*2.5,g:.07,life:70,size:rint(12,20),rot:RN()*6,vr:(RN()-.5)*.2,key:K,name:'pt'+[0,3,1,2,1,0,0,1][p.k]})};
  function water(x,y){for(const p of plants){if(p.held)continue;const dx=Math.abs(p.x-x),dy=y-p.y;if(dx<SC.cw*.75&&dy<20&&dy>-SC.by){if(p.g<1)p.g=Math.min(1,p.g+.012);else p.big=Math.min(1.42,p.big+.004)}}}
  const gardenHint=()=>{const r=cv.getBoundingClientRect(),q=plants.find(p=>p.g>=1),e=empty()[0];if(!q)return{x:r.left+SC.pk[0].x,y:r.top+SC.pk[0].y+30};
    /* the hole in the block: drag or plant there */const ks=plants.filter(p=>p.k===q.k),c1=Math.max(...ks.map(p=>p.c)),r0=Math.min(...ks.map(p=>p.r));return e&&!at(r0,c1)?{x:r.left+cx(c1),y:r.top+cy(r0)-10}:e?{x:r.left+cx(e[1]),y:r.top+cy(e[0])-10}:null};
  /* ---------- fingers on the scene ---------- */
  const ledge=()=>bedY-SC.H*(SC.L?.035:.02);
  function propAt(x,y){for(let i=props.length-1;i>=0;i--){const q=props[i],top=q.hang?hangY(q):ledge()-q.h+q.dy;if(Math.abs(x-q.x)<q.w*.52&&y>top&&y<top+q.h)return q}return null}
  const hangY=()=>bedY-SC.by-6;
  function act(q){q.sp.kick(.28);if(q.id==='cactus'){q.shut=70;boing();buzz();for(let k=0;k<4;k++)pups.add({x:q.x,y:ledge()-q.h*.9,vx:(RN()-.5)*5,vy:-3,g:.1,life:50,size:16,vr:.1,key:K,name:'pt0'})}
    if(q.id==='trap'){q.shut=90;squish();tone(200,.1,'triangle',.12,.1)}if(q.id==='snail'){q.hid=150;plink(.7);tone(500,.2,'sine',.1,0,240)}if(q.id==='fern'){q.sw=60;noise(.3,1500,1,.08);for(let k=0;k<4;k++)pups.add({x:q.x+(RN()-.5)*q.w*.6,y:hangY()+q.h*.7,vy:1,g:.05,life:70,size:16,rot:RN()*6,vr:.06,key:K,name:'pt3'})}
    if(q.id==='pot'){q.k=(q.k+1)%8;pop(1+q.k*.08);for(let k=0;k<3;k++)pups.add({x:q.x,y:ledge()-q.h,vx:(RN()-.5)*4,vy:-3,g:.1,life:50,size:15,vr:.1,key:K,name:'pt1'})}}
  function give(q,p){/* a flower dropped on somebody */p.gone=1;q.sp.kick(.3);q.flower=p.k;chime(5);if(q.id==='trap'){q.shut=110;squish();q.flower=null;g.later(()=>{const E=shuffle(empty()).slice(0,2);for(const[r,c]of E){const n=sow(r,c,p.k,.1);if(n){n.x=q.x;n.y=ledge()-q.h}}boing();check()},900)}if(q.id==='pot')q.k=p.k}
  const fm=fingers(cv,{down(f){look.x=f.x;look.y=f.y;look.t=performance.now();const d=f.data;d.x0=f.x;d.y0=f.y;
      for(const b of bees)if(Math.hypot(b.x-f.x,b.y-f.y)<30){b.spin=60;tone(180,.4,'triangle',.05,0,420);return}
      if(mode==='garden'){learn.played('primes','math.multiply');
        if(!can.held&&Math.abs(f.x-can.x)<can.w*.5&&f.y<can.y&&f.y>can.y-can.w*.8){d.can=1;can.held=1;can.dx=can.x-f.x;can.dy=can.y-f.y;tone(700,.08,'triangle',.1);return}
        if(!trow.held&&Math.abs(f.x-trow.x)<Math.max(24,trow.w*.6)&&Math.abs(f.y-trow.y)<trow.w*1.6){d.trow=1;trow.held=1;tone(900,.05,'triangle',.08);return}
        for(const s of SC.pk)if(Math.abs(f.x-s.x)<s.w*.55&&f.y>s.y-8&&f.y<s.y+s.w*1.4){d.pk=s;sel=s.i;s.sp.kick(.16);noise(.1,2600,1,.09);tone(480+s.i*50,.07,'triangle',.08);return}
        if(mole.up>.3&&Math.abs(f.x-mole.x)<SC.cw*.6&&f.y<mole.y&&f.y>mole.y-SC.fh*1.1){mole.joy=90;mole.go=1;boing();const E=empty().filter(([r,c])=>Math.abs(r-mole.r)+Math.abs(c-mole.c)<4);if(E.length){const e=pick(E),n=sow(e[0],e[1],rint(0,6),.2);if(n){n.x=mole.x;n.y=mole.y-SC.fh*.6}g.later(()=>mode==='garden'&&check(),300)}return}
        const p=plantAt(f.x,f.y);if(p){/* a flower in front can hide an empty hole behind it: a drag takes the flower, a tap plants the hole */const hc=clamp(Math.floor((f.x-SC.W*.02)/SC.cw),0,SC.cols-1);d.hole=null;for(let hr=0;hr<p.r;hr++)if(!at(hr,hc)&&Math.abs(f.y-cy(hr)+8)<SC.rh*.36)d.hole=[hr,hc];d.p=p;d.ox=p.x-f.x;d.oy=p.y-f.y;p.sp.kick(.14);tone(420+p.k*40,.06,'sine',.09);return}
        const q=propAt(f.x,f.y);if(q){act(q);return}
        const c=cellOf(f.x,f.y);if(c){d.sow=1;put(c);return}}
      else{const q=propAt(f.x,f.y);if(q){act(q);return}if(mode==='array'){let b=null,bd=60;for(const a of AR.fl||[]){const z=Math.hypot(a.x-f.x,a.y-AR.fh*.6-f.y);if(z<bd){bd=z;b=a}}if(b){b.sp.kick(.3);plink(1+RN()*.6);pups.add({x:b.x,y:b.y-AR.fh*.8,vx:(RN()-.5)*4,vy:-2,g:.07,life:60,size:16,vr:.1,key:K,name:'pt'+b.k%4});return}}}
      pups.add({x:f.x,y:f.y,vy:-1,life:50,size:18,rot:RN()*6,vr:.06,key:K,name:'pt'+rint(0,3)});tone(520+RN()*200,.05,'sine',.05)},
    move(f){look.x=f.x;look.y=f.y;look.t=performance.now();const d=f.data;if(d.can){can.x=f.x+can.dx;can.y=f.y+can.dy;return}if(d.trow){trow.x=f.x;trow.y=f.y;const p=plantAt(f.x,f.y,true);if(p){plants.splice(plants.indexOf(p),1);petals(p,5);thud();worm={x:p.x,y:p.y,t:0};check()}return}
      if(d.pk){const s=d.pk;s.dx=f.x-s.x;s.dy=f.y-s.y-s.w*.5;if(Math.hypot(f.x-d.x0,f.y-d.y0)>12)s.held=1;if(s.held){const c=cellOf(f.x,f.y);if(c)put(c)}return}
      if(d.p){const p=d.p;if(!p.held&&Math.hypot(f.x-d.x0,f.y-d.y0)>10){p.held=1;plants.splice(plants.indexOf(p),1);plants.push(p);check()}if(p.held){p.x=f.x+d.ox;p.y=f.y+d.oy}return}
      if(d.sow){const c=cellOf(f.x,f.y);if(c)put(c)}},
    up(f){const d=f.data;if(d.can){can.held=0;return}if(d.trow){trow.held=0;return}
      if(d.pk){const s=d.pk;if(!s.held){/* a tap throws one seed */const E=empty();if(E.length){const c=pick(E),n=sow(c[0],c[1],s.i,.02);n.x=s.x;n.y=s.y+s.w;g.later(()=>mode==='garden'&&check(),450);tone(700,.25,'sine',.08,0,260)}}s.held=0;s.dx=s.dy=0;s.sp.kick(.2);return}
      if(d.p){const p=d.p;d.p=null;if(!p.held&&d.hole){put(d.hole);return}if(!p.held){p.sp.kick(.32);petals(p,3);plink(1+p.k*.12);if(p.g<1)p.g=Math.min(1,p.g+.27);return}
        p.held=0;const q=f.y<SC.by&&propAt(f.x,f.y);if(q&&q.id!=='fern'){give(q,p)}else if(mole.up>.3&&Math.abs(p.x-mole.x)<SC.cw*.6&&Math.abs(f.y-mole.y+SC.fh*.4)<SC.fh*.7){mole.flower=p.k;mole.joy=130;p.gone=1;chime(6)}
        else{const c=cellOf(p.x,p.y-SC.rh*.35)||[0,clamp(Math.floor((p.x-SC.W*.02)/SC.cw),0,SC.cols-1)],o=plants.find(z=>z!==p&&!z.held&&z.r===c[0]&&z.c===c[1]);
          if(o){/* two kinds make a new kind; two the same make a giant */p.gone=1;if(o.k!==p.k){o.k=7;o.g=1;fanfareLite()}else{o.big=Math.min(1.42,o.big+.2);boing()}o.sp.kick(.4);petals(o,8)}else{p.r=c[0];p.c=c[1];p.sp.kick(-.2);thud()}}
        if(p.gone)plants.splice(plants.indexOf(p),1);check()}}});
  const fanfareLite=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.1,.01+i*.08));
  const plantAt=(x,y,low)=>{for(const p of plants.slice().sort((a,b)=>b.y-a.y)){if(p.held)continue;const h=SC.fh*[.25,.4,.75,1][stageOf(p)]*p.big;if(Math.abs(x-p.x)<SC.cw*.42&&y<p.y+8&&y>p.y-h*(low?.6:1))return p}return null};
  function put(c){if(at(c[0],c[1]))return;const p=sow(c[0],c[1],sel);if(!p)return;tone(300+c[1]*28,.09,'triangle',.12,0,180+c[1]*20);for(let i=0;i<3;i++)pups.add({x:p.x,y:p.y-6,vx:(RN()-.5)*4,vy:-2-RN()*2,g:.2,life:30,size:5,color:'#7d5637'});check()}
  /* ---------- bees ---------- */
  const bees=[0,1,2].map(i=>({x:200+i*260,y:90+i*30,tx:null,ph:i*2,spin:0,rest:0}));
  function stepBees(){const T=mode==='garden'?plants.filter(p=>p.g>=1).map(p=>[p.x,p.y-SC.fh*.78*p.big]):mode==='array'?(AR.fl||[]).map(p=>[p.x,p.y-AR.fh*.8]):[];if(mode==='sieve'||mode==='tree'||mode==='venn')return;
    for(const b of bees){if(b.rest>0){b.rest--;if(!b.rest)b.tx=null}else if(b.tx==null){const t=T.length&&RN()<.8?pick(T):[RN()*SC.W,SC.by*(.3+RN()*.6)];b.tx=t[0];b.ty=t[1]}else{const d=Math.hypot(b.tx-b.x,b.ty-b.y);if(d<7)b.rest=70+rint(0,90);else{const v=Math.min(3.2,d*.05+.4);b.dir=b.tx<b.x?1:-1;b.x+=(b.tx-b.x)/d*v;b.y+=(b.ty-b.y)/d*v+Math.sin(frame*.12+b.ph)*.9}}
      if(b.spin>0)b.spin--;if(calm){b.x=clamp(b.x,40,SC.W-40)}
      const w=clamp(SC.u*.085,34,62);who((frame>>2)%2&&!b.rest?'bee0':'bee1',b.x,b.y+Math.sin(frame*.15+b.ph)*2,w,[[56,98,13]],212,{ay:.6,flip:b.dir<0,rot:b.spin?b.spin*.21:0,ph:b.ph,lid:'#f2cf6b'})}}
  /* a picture with eyes that follow the last finger, and blink */
  function who(n,x,y,w,eyes,src,o={}){const ax=o.ax??.5,ay=o.ay??1,h=w*asp(n),fl=o.flip?-1:1;ctx.save();ctx.translate(x,y);if(o.rot)ctx.rotate(o.rot);ctx.scale(fl*(o.sx??1),o.sy??1);const ok=art.draw(ctx,K,n,0,0,w,{ax,ay}),k=w/src,bl=((frame+(o.ph||0)*41)%230)<9;
    if(ok)for(const[ex,ey,er]of eyes){const lx=ex*k-w*ax,ly=ey*k-h*ay,dx=(look.x-x-lx*fl)*fl,dy=look.y-y-ly,d=Math.hypot(dx,dy)||1,m=er*k*.42*Math.min(1,d/50);if(bl){ctx.fillStyle=o.lid;ctx.strokeStyle='#3b2a20';ctx.lineWidth=Math.max(1.4,er*k*.2);ctx.beginPath();ctx.arc(lx,ly,er*k*1.04,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(lx-er*k,ly+er*k*.25);ctx.lineTo(lx+er*k,ly+er*k*.25);ctx.stroke()}else art.draw(ctx,K,'pupil',lx+dx/d*m,ly+dy/d*m,er*k*1.25)}ctx.restore()}
  /* ---------- drawing ---------- */
  /* the glasshouse and the soil, painted once and kept (pixel for pixel, so putting them down is cheap) */
  const backC=document.createElement('canvas'),bedC=document.createElement('canvas');backC.key='';
  const blit=(c,y)=>{ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,0,y);ctx.setTransform(dims.d,0,0,dims.d,0,0)};
  function backdrop(){const d=dims.d,key=[mode,SC.cols,SC.rows,dims.w,dims.h,d,bedY,SC.by,PIC.house.ok,PIC.bed.ok].join();if(backC.key===key)return;backC.key=key;backC.width=cv.width;backC.height=cv.height;let c=backC.getContext('2d');c.setTransform(d,0,0,d,0,0);drawHouse(c);
    const y=backC.y=Math.max(0,Math.floor((bedY-34*Math.max(dims.w/1400,.62))*d));bedC.width=cv.width;bedC.height=Math.max(1,cv.height-y);c=bedC.getContext('2d');c.setTransform(d,0,0,d,0,-y);drawBed(c);if(mode==='garden')holes(c)}
  /* planting holes: part of the kept soil in the garden */
  function holes(x){for(let r=0;r<SC.rows;r++)for(let c=0;c<SC.cols;c++)art.draw(x,K,'hole',cx(c),cy(r)+1,SC.cw*.42,{alpha:.75})}
  function drawHouse(c){const W=dims.w,H=dims.h,ly=ledge(),sc=Math.max(W/1400,SC.by*1.0/330),hw=1400*sc,x0=(W-hw)/2,y0=ly-326*sc;c.fillStyle='#d5e4da';c.fillRect(0,0,W,H);
    if(y0>0){/* taller than the picture: the glass roof goes on up */for(let x=x0;x<=W+4;x+=100*sc){const fat=Math.round((x-x0)/(100*sc))%2===0;for(const[k,w]of[['#3b2a20',(fat?13:4)*sc],['#8fa69b',(fat?8:0)*sc]])if(w){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,0);c.lineTo(x,y0+20*sc);c.stroke()}}for(let y=y0-90*sc;y>0;y-=110*sc){c.strokeStyle='#3b2a20';c.lineWidth=3.4*sc;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}}
    if(PIC.house.ok)c.drawImage(PIC.house.im,x0,y0,hw,560*sc);c.fillStyle='rgba(255,247,226,.34)';c.fillRect(0,0,W,ly-8*sc);}
  function drawBed(c){const W=dims.w,H=dims.h;const bs=Math.max(W/1400,.62);if(PIC.bed.ok){const im=PIC.bed.im,x=(W-1400*bs)/2;c.drawImage(im,x,bedY-34*bs,1400*bs,520*bs);/* more soil below, from the lower part of the same picture */for(let y=bedY+484*bs;y<H;y+=388*bs)c.drawImage(im,0,im.height*.24,im.width,im.height*.74,x,y,1400*bs,390*bs)}else{c.fillStyle='#b3835a';c.fillRect(0,bedY,W,H)}}
  function draw(){const W=dims.w,H=dims.h;if(W<4||H<4)return;if(!SC.W||SC.W!==W||SC.H!==H)place();ctx.setTransform(dims.d,0,0,dims.d,0,0);bedY+=(bedGoal()-bedY)*(calm?1:.09);if(Math.abs(bedGoal()-bedY)<.3)bedY=bedGoal();
    if(performance.now()-look.t>2600&&!fm.size){const b=bees[0];look.x+=(b.x-look.x)*.05;look.y+=(b.y-look.y)*.05}
    /* house and bed stand still except while the bed moves to its place for another mode */
    if(bedY===bedGoal())backdrop();else backC.key='';if(backC.key)blit(backC,0);else drawHouse(ctx);
    for(const q of props)if(q.hang)drawProp(q);
    if(mode==='garden'||bedY>SC.by*.8&&mode!=='tree'&&mode!=='venn'){/* the seed packets on their string */}
    for(const q of props)if(!q.hang)drawProp(q);
    if(backC.key)blit(bedC,backC.y);else drawBed(ctx);
    if(mode==='garden')drawGarden();else if(mode==='array')drawArray();else if(mode==='tree')drawTree();
    stepBees();
    for(const b of flies){b.t++;const a=b.t*.02,tx=b.q+Math.sin(a)*SC.W*.1,ty=SC.by*.75+Math.sin(a*2.3)*SC.by*.3;b.x+=(tx-b.x)*.03;b.y+=(ty-b.y)*.03;A('fly'+b.c,b.x,b.y,clamp(SC.u*.1,40,70),{sx:calm?1:.35+.65*Math.abs(Math.sin(b.t*.17)),rot:Math.sin(a)*.3})}
    pups.draw(ctx)}
  function drawProp(q){q.sp.step();const s=clamp(q.sp.x,-.3,.3),sx=1+s,sy=1-s,y=ledge()+4,sw=calm?0:Math.sin(frame*.025+q.ph);
    if(q.hang){if(q.sw>0)q.sw--;A('fern',q.x,hangY(),q.w,{ay:0,rot:sw*.02+(q.sw?Math.sin(q.sw*.3)*.16*q.sw/60:0)});return}
    if(q.id==='snail'){if(q.hid>0)q.hid--;else if(!calm){q.off=(q.off||0)+.09*(q.dir||-1);if(Math.abs(q.off)>SC.W*.11)q.dir=-(q.dir||-1)}const x=q.x0==null?q.x0=q.x:q.x0,R=(q.dir||-1)>0;q.x=x+(q.off||0);if(q.flower!=null)A('f'+q.flower,q.x+(R?-1:1)*q.w*.08,y-q.h*.66,q.w*.4,{ay:.98,rot:sw*.08});
      if(q.hid>0)A('snail-in',q.x,y,q.w,{ay:.96,flip:R,sx,sy,rot:q.hid>130?Math.sin(q.hid)*.05:0});else who('snail',q.x,y,q.w,[[30,86,13],[78,86,13]],316,{ay:.96,flip:R,sx:sx*(1+(calm?0:Math.sin(frame*.09)*.02)),sy,ph:3,lid:'#ead2a6'});return}
    if(q.id==='cactus'){if(q.shut>0)q.shut--;if(q.flower!=null)A('f'+q.flower,q.x+q.w*.2,y-q.h*.78,q.w*.42,{ay:.98,rot:.35+sw*.06});if(q.shut>0)A('cactus-ow',q.x+Math.sin(q.shut*.9)*2,y,q.w,{ay:.985,sx,sy});else who('cactus',q.x,y,q.w,[[82,110,12],[118,110,12]],214,{ay:.985,sx,sy,ph:5,lid:'#9dbb82',rot:sw*.012});return}
    if(q.id==='trap'){if(q.shut>0)q.shut--;if(q.shut>0)A('trap-shut',q.x,y,q.w,{ay:.985,sx:sx*(1+Math.sin(q.shut*.5)*.03),sy});else who('trap',q.x,y,q.w,[[82,102,10],[146,102,10]],228,{ay:.985,sx,sy,ph:9,lid:'#e58a86',rot:sw*.02});return}
    if(q.id==='pot'){A('f'+q.k,q.x,y-q.h*.72,q.w*.78,{ay:.98,rot:sw*.05,sx,sy});A(q.n,q.x,y,q.w,{ay:.96,sx,sy})}}
  function flower(p,fh){const s=stageOf(p);if(s!==p.st){p.st=s;p.sp.kick(.45);if(s===3){plink(1.2+p.k*.1);petals(p,2)}else pop(.8+s*.2)}p.sp.step();const q=clamp(p.sp.x,-.4,.4),sw=calm?0:Math.sin(frame*.03+p.ph)*.045,o={ay:.985,sx:1-q*.6,sy:1+q,rot:sw+(p.held?Math.sin(frame*.2)*.06:0)};
    if(s===3){const w=fh*.667*p.big*(p.g<1?.8+(p.g-.8):1);A('f'+p.k,p.x,p.y,w,{...o,flip:p.fl})}else if(s===2)A('g2',p.x,p.y+4,fh*.56*(.8+p.g*.25),o);else if(s===1)A('g1',p.x,p.y+4,fh*.42*(.75+p.g*.5),o);else A('g0',p.x,p.y+4,fh*.36,o)}
  function sign(x,y,w,t,sy=1){A('stake',x,y,w,{ay:.97,sy});ctx.save();ctx.translate(x,y-w*asp('stake')*.72*sy);ctx.scale(1,sy);ctx.rotate(-.035);let f=w*.34;ctx.font=`900 ${f}px Nunito,system-ui`;const m=ctx.measureText(t).width;if(m>w*.82)f*=w*.82/m;ctx.font=`900 ${f}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#3b2a20';ctx.fillText(t,0,0);ctx.restore()}
  function drawGarden(){const W=SC.W;
    /* string and packets */ctx.lineCap='round';const ry=x=>SC.pk[0].y+Math.sin((x-SC.rope[0])/(SC.rope[1]-SC.rope[0])*PI)*SC.u*.022-6;for(const[c,w]of[['#3b2a20',4.4],['#d9b98a',2.4]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let i=0;i<=20;i++){const x=SC.rope[0]+(SC.rope[1]-SC.rope[0])*i/20;i?ctx.lineTo(x,ry(x)):ctx.moveTo(x,ry(x))}ctx.stroke()}
    for(const s of SC.pk){s.sp.step();if(s.held)continue;const on=s.i===sel,w=s.w*(on?1.14:1);A('pk'+s.i,s.x,ry(s.x)-3,w,{ay:.04,rot:s.sp.x+(calm?0:Math.sin(frame*.028+s.i*1.3)*.025)});if(on){ctx.fillStyle='#dd6f72';ctx.strokeStyle='#3b2a20';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(s.x,ry(s.x)-1,6.5,0,7);ctx.fill();ctx.stroke()}else{ctx.fillStyle='#3b2a20';ctx.beginPath();ctx.arc(s.x,ry(s.x),3.4,0,7);ctx.fill()}}
    if(!backC.key)holes(ctx);
    if(!trow.held){trow.x+=(trow.hx-trow.x)*.14;trow.y+=(trow.hy-trow.y)*.14;A('trowel',trow.x,trow.y,trow.w,{rot:.16})}
    /* mole */if(mole.go===0&&--mole.t<0){const E=empty().filter(([r,c])=>r>0);if(E.length){const e=pick(E);mole.r=e[0];mole.c=e[1];mole.x=cx(e[1]);mole.y=cy(e[0]);mole.go=1;mole.stay=520;mole.up=.01;thud()}else mole.t=200}
    if(mole.go===1){mole.up=Math.min(1,mole.up+.05);if(--mole.stay<0){mole.go=2}}if(mole.go===2){mole.up-=.05;if(mole.up<=0){mole.up=0;mole.go=0;mole.t=420+rint(0,400);mole.flower=null}}if(mole.joy>0)mole.joy--;
    for(const p of plants){if(p.g<1)p.g=Math.min(1,p.g+(p.g<.8?.0011:.004));if(!p.held){const tx=cx(p.c),ty=cy(p.r);p.x+=(tx-p.x)*.16;p.y+=(ty-p.y)*.16}}
    const Z=plants.filter(p=>!p.held).map(p=>[p.y,()=>flower(p,SC.fh)]);if(mole.up>0)Z.push([mole.y+.5,drawMole]);
    for(const S0 of signs.values()){const q=S0.q;S0.sp.step();const w=clamp(SC.cw*.8,52,92),x=Math.min(W-w*.52,cx(q.c1)+SC.cw*.62);Z.push([cy(q.r1)+4,()=>{ctx.save();ctx.translate(0,Math.max(0,-S0.sp.x)*60);sign(x,cy(q.r1)+12,w,q.R>1&&q.C>1?`${q.R}×${q.C}=${q.n}`:String(q.n));ctx.restore()}])}
    if(worm){worm.t++;const k=Math.sin(Math.min(1,worm.t/90)*PI);Z.push([worm.y+1,()=>A('worm',worm.x+Math.sin(worm.t*.2)*4,worm.y+2,SC.cw*.62,{ay:1,sy:Math.max(.02,k)})]);if(worm.t>90)worm=null}
    Z.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]());
    /* the watering-can bird */if(!can.held){can.x+=(can.hx-can.x)*.12;can.y+=(can.hy-can.y)*.12}const pour=can.held&&can.y>SC.by*.55;can.rot+=((pour?-.5:0)-can.rot)*.15;
    if(pour){const px=can.x-can.w*.42,py=can.y-can.w*.18;if(frame%3===0)pups.add({x:px+(RN()-.5)*24,y:py,vx:-.4+(RN()-.5),vy:2,g:.24,drag:1,life:36,size:rint(9,15),key:K,name:'drop'});if(frame%14===0)noise(.16,2600,.6,.03);water(px-6,py+30)}
    who('can',can.x,can.y,can.w*(can.held?1.06:1),[[72,74,12]],384,{ay:.93,rot:can.rot+(can.held||calm?0:Math.sin(frame*.03)*.01),ph:7,lid:'#b99770'});
    for(const p of plants)if(p.held)flower(p,SC.fh*1.1);if(trow.held)A('trowel',trow.x,trow.y,trow.w*1.2,{rot:Math.sin(frame*.4)*.12,ay:.8});for(const s of SC.pk)if(s.held){A('pk'+s.i,s.x+s.dx,s.y+s.dy,s.w*1.1,{rot:PI*.82+Math.sin(frame*.5)*.1});if(frame%4===0)pups.add({x:s.x+s.dx,y:s.y+s.dy+s.w*.6,vx:(RN()-.5)*2,vy:1,g:.2,life:24,size:5,color:'#3b2a20'})}}
  function drawMole(){const w=SC.cw*1.02,h=w*asp('mole'),y=mole.y+2;A('hole',mole.x,y-4,w*1.1);ctx.save();ctx.beginPath();ctx.rect(mole.x-w,y-h*1.8,w*2,h*1.8-6);ctx.clip();const yy=y+h*(1-mole.up)*1.02+(mole.joy?Math.abs(Math.sin(frame*.2))*-6:0)+h*.1;if(mole.flower!=null)A('f'+mole.flower,mole.x+w*.26,yy-h*.86,w*.4,{ay:.98,rot:.3});
    if(mole.joy>0)A('mole-joy',mole.x,yy,w,{ay:1,rot:Math.sin(frame*.2)*.05});else who('mole',mole.x,yy,w,[[98,108,14],[182,108,14]],280,{ay:1,ph:4,lid:'#e8d5c2'});ctx.restore();A('mound',mole.x,y+h*.09,w*1.25,{ay:.9})}
  /* ---------- rectangles: the flowers walk into their rows ---------- */
  function arrPlants(){const n=AR.n,r=AR.rows,c=Math.floor(n/r),k0=n%7;if(!AR.fl||AR.fln!==n||AR.fl.length!==n){AR.fln=n;AR.fl=[...Array(n)].map((_,i)=>({x:dims.w*(.1+.8*RN()),y:dims.h*.6,k:0,sp:art.spring(.14,.84),ph:rint(0,99),fl:RN()<.5,d:i}))}
    AR.measure=1;AR.fl.forEach((f,i)=>{const row=Math.floor(i/c),left=row>=r;f.row=left?-1:row;f.col=left?i-r*c:i%c;f.k=left?1:(row*2+k0)%7;f.sp.kick(.12+.1*RN())})}
  function drawArray(){if(!AR.fl)return;if(AR.measure){AR.measure=0;const e=gd.querySelector('.pr-foot');SC.foot=e&&e.offsetHeight||0}const W=dims.w,H=dims.h,n=AR.n,r=AR.rows,c=Math.floor(n/r),left=n-r*c,top=bedY+(SC.L?4:16),bot=H-Math.max(SC.L?110:150,SC.foot||0)-16,pw=left?Math.min(W*.2,130):0,cw=Math.min((W*.93-pw-50)/c,SC.L?132:92),rh=Math.min((bot-top)/r,SC.L?112:104),fh=AR.fh=clamp(Math.min(rh*(r===1?2.2:r===2?1.5:1.34),cw*1.5),30,180),gw=cw*c,x0=(W-pw-44)/2-gw/2,y0=(top+bot)/2-rh*r/2+(r===1?fh*.18:0);
    if(AR.dance>0)AR.dance--;for(let i=0;i<r;i++){const y=y0+(i+1)*rh;ctx.fillStyle='rgba(43,28,18,.42)';ctx.beginPath();ctx.ellipse(x0+gw/2,y-3,gw/2+16,Math.min(11,rh*.32),0,0,7);ctx.fill()}
    const px=W-pw*.62,py=(top+bot)/2+fh*.55,Z=[];for(const f of AR.fl){const l=f.row<0,m=Math.min(1,7/left),tx=l?px+(f.col-(left-1)/2)*Math.min(20,pw*.62/Math.max(1,left-1)):x0+(f.col+.5)*cw,ty=l?py-pw*.62:y0+(f.row+1)*rh-4;f.x+=(tx-f.x)*.13;f.y+=(ty-f.y)*.13;f.sp.step();const s=clamp(f.sp.x,-.35,.35),j=AR.dance>0&&!calm?Math.abs(Math.sin(frame*.2+f.col*.5))*12:0;Z.push([f.y+(l?-400:0),()=>A('f'+f.k,f.x,f.y-j,(l?Math.min(fh,90):fh)*.667,{ay:.985,flip:f.fl,sx:1-s*.6,sy:1+s,rot:(calm?0:Math.sin(frame*.03+f.ph)*.045)+(l?(f.col-(left-1)/2)*.16:0)})])}
    Z.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]());if(left)A('pot0',px,py,pw*.86,{ay:.97});
    /* counting tags at the end of each row: 4, 8, 12 */const ts=clamp(rh*.52,15,30);for(let i=0;i<r;i++){if(rh<19&&i<r-1&&i%2===0)continue;const x=x0+gw+26,y=y0+(i+1)*rh-ts*.62;ctx.font=`900 ${ts*.8}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';const t=String((i+1)*c),w=Math.max(ts*1.3,ctx.measureText(t).width+ts*.7);ctx.fillStyle='#3b2a20';ctx.fillRect(x-w/2-2,y-ts*.55-2,w+4,ts*1.1+4);ctx.fillStyle=i===r-1&&!left?'#f2cf6b':'#fdf3da';ctx.fillRect(x-w/2,y-ts*.55,w,ts*1.1);ctx.fillStyle='#3b2a20';ctx.fillText(t,x,y+1)}}
  /* ---------- the factor tree: bark and leaves drawn between the number fruit ---------- */
  function depthOf(t){return t.kids?1+Math.max(...t.kids.map(depthOf)):0}
  /* places the number fruit: every leaf gets its own column, a branch sits in the middle of what grows from it */
  let lines=null;
  function treeFit(){const tw=gd.querySelector('.pg-tw');if(!tw)return;const H=dims.h,W=dims.w,dp=depthOf(tree)+1,lv=leaves(tree).length,gy=H*(SC.L?BED:BEDP).tree,fs=clamp(Math.min((gy-16)/(dp*1.16+.2),W*.96/(lv*1.1)),36,SC.L?108:98),st=Math.min(W*.96/lv,fs*1.75),lift=(gy-fs*.62-fs*.76-6)/Math.max(1,dp-1),step=Math.min(fs*1.5,lift);let ix=0;const N=[];
    const walk=(t,p)=>{const q={p,n:leaves(t).length,kids:!!t.kids,prime:isP(t.v),r:fs/2,y:gy-fs*(dp<2?2.1:dp<3?1.15:.62)-(p.length-1)*step};if(t.kids){const K2=t.kids.map((k,i)=>walk(k,p+i));q.x=K2.reduce((s,k)=>s+k.x,0)/K2.length}else q.x=W/2+(ix++-(lv-1)/2)*st;N.push(q);return q};walk(tree,'r');lines=N;tw.style.setProperty('--fs',fs.toFixed(1)+'px');
    for(const q of N){const b=tw.querySelector(`[data-p="${q.p}"]`);if(!b)continue;b.style.left=(q.x-fs/2).toFixed(1)+'px';b.style.top=(q.y-fs/2).toFixed(1)+'px';const s=b.querySelector('.pg-tb');if(s)s.outerHTML=art.html(K,q.prime?'blos':q.kids?'fr2':'fr0',Math.round(fs*(q.prime?1.36:1.1)),'pg-tb');const z=b.querySelector('.pg-tb'),zw=fs*(q.prime?1.36:1.1);if(z){z.style.left=(fs/2-zw/2).toFixed(1)+'px';z.style.top=(fs*.48-zw*asp(q.prime?'blos':'fr0')/2).toFixed(1)+'px'}}}
  function limb(x0,y0,x1,y1,w0,w1){const mx=x0+(x1-x0)*.18,my=y0+(y1-y0)*.62,n=12,L=[],R=[],M=[];for(let i=0;i<=n;i++){const t=i/n,a=(1-t)*(1-t),b=2*t*(1-t),c=t*t,x=a*x0+b*mx+c*x1,y=a*y0+b*my+c*y1,dx=2*(1-t)*(mx-x0)+2*t*(x1-mx),dy=2*(1-t)*(my-y0)+2*t*(y1-my),l=Math.hypot(dx,dy)||1,w=(w0+(w1-w0)*t)/2;L.push([x-dy/l*w,y+dx/l*w]);R.push([x+dy/l*w,y-dx/l*w]);M.push([x,y])}
    ctx.beginPath();L.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));R.slice().reverse().forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle='#b98d62';ctx.fill();ctx.strokeStyle='#3b2a20';ctx.lineWidth=3;ctx.lineJoin='round';ctx.stroke();
    /* the engraver's bark */ctx.lineWidth=1.3;ctx.beginPath();for(const k of[.12,.34,.5,.62,.72,.81,.9])for(let i=0;i<n;i++){if((i*7+k*50|0)%4===0&&k<.6)continue;const p=[L[i][0]+(R[i][0]-L[i][0])*k,L[i][1]+(R[i][1]-L[i][1])*k],q=[L[i+1][0]+(R[i+1][0]-L[i+1][0])*k,L[i+1][1]+(R[i+1][1]-L[i+1][1])*k];ctx.moveTo(...p);ctx.lineTo(...q)}ctx.stroke()}
  function drawTree(){if(!lines||!tree)return;
    const by=new Map(lines.map(q=>[q.p,q])),root=by.get('r');if(!root||!root.r)return;const gy=bedY+8,sw=calm?0:Math.sin(frame*.018),fw=n=>root.r*(.34+.2*Math.sqrt(n));
    /* leaves behind, thicker where there is more tree */for(const q of lines){const s=root.r*(q.kids?4.4:4.8);A('puff'+q.p.length%2,q.x+sw*q.p.length*.8,q.y+root.r*.12,s,{flip:q.p.endsWith('1')})}
    const w0=fw(root.n)*1.5+8;limb(root.x-w0*.9,gy+16,root.x,root.y+root.r*.4,w0*.7,w0*.5);limb(root.x+w0*.9,gy+16,root.x,root.y+root.r*.4,w0*.7,w0*.5);limb(root.x,gy+14,root.x,root.y,w0*1.5,w0*.9);
    for(const q of lines.slice().sort((a,b)=>a.p.length-b.p.length)){if(q.p==='r')continue;const u=by.get(q.p.slice(0,-1));if(u)limb(u.x,u.y,q.x,q.y,fw(u.n)*.95,fw(q.n)*.75)}
    for(const q of lines){if(q.kids)continue;const d=q.p.endsWith('1')?1:-1;A('sprig'+q.p.length%2,q.x+d*q.r*.9,q.y+q.r*.5,q.r*2,{flip:d<0,ax:.1,ay:.7,rot:sw*.04})}}
  tapFn=b=>H[mode]&&H[mode](b);
  function setMode(m){mode=m;done=false;rid++;waves=0;gd.dataset.mode=m;stage.dataset.pg=m;for(const f of fm.values())f.data={};if(m==='garden'){gd.innerHTML='';panel.querySelector('#pn').innerHTML='';if(!plants.length)firstBed();return}if(m==='array'){arrRound();return}if(m==='sieve'){dead.clear();crowned.clear();sieveHTML();ui.hint('Tap 2 to wilt all the numbers you get counting by 2!',4500)}
    if(m==='tree'){newTree();ui.hint('Tap the top number to split it!',3500)}if(m==='venn'){vennAns=false;vennMiss=0;vennHTML();g.later(()=>{if(mode==='venn')say('Tap the biggest number in both lists!')},400)}}
  bindChips(ui.top,'pm',setMode);
  {if(players.youngest()<8)ui.top.querySelector('[data-pm="venn"]').hidden=true}
  stage.querySelector('#again').addEventListener('click',()=>{if(mode==='array'){if(!AR.won)learn.tried('primes','math.multiply',false,'skip '+AR.n);AR.ri++;arrNew();tone(500,.08,'triangle');return}if(mode==='garden'){freshBed();return}if(mode==='venn'){pair=Math.random()<.5?pick(PAIRS.filter(p=>p[0]!==pair[0]||p[1]!==pair[1])):newPair();vennAns=false;vennMiss=0;vennHTML()}else setMode(mode);tone(500,.08,'triangle')});
    /* the helping hand: a row count not tried yet; in the sieve the smallest number still growing (always the next prime);
     in a tree the first number that can still split */
  g.hint=()=>mode==='garden'?gardenHint():mode==='array'?(AR.won?null:gd.querySelector(`.pr-r:not(.on)`)):mode==='sieve'?gd.querySelector('.pot:not(.dead):not(.crown):not(.one)'):mode==='tree'?gd.querySelector('.fn:not(.prime):not(.split)'):null;
  function resize(){dims=fitCanvas(cv);place();if(mode==='sieve')sieveFit();if(mode==='tree')treeFit()}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  g.onEnd(()=>delete stage.dataset.pg);place();arrDeal();setMode('garden');let lastT=-1;g.loop((dt,t)=>{ctx=t===lastT?BLANK:real;lastT=t;frame++;draw();ctx=real});
  let typed='';
  g.key(e=>{const k=e.key;if(/^[1-3]$/.test(k)&&e.altKey)return false;
    if(mode==='sieve'&&/^[0-9]$/.test(k)){typed=(typed+k).slice(-3);const n=+typed;gd.querySelectorAll('.pot.typing').forEach(x=>x.classList.remove('typing'));const el=gd.querySelector(`[data-n="${n}"]`);if(el){el.classList.add('typing');el.focus({preventScroll:false})}return true}
    if(mode==='sieve'&&k==='Enter'&&typed){const el=gd.querySelector(`[data-n="${+typed}"]`);typed='';if(el){el.classList.remove('typing');el.click()}return true}
    if(k.toLowerCase()==='n'){stage.querySelector('#again').click();return true}return false});
  GAMES.primes._debug={AR,POOLS,arrRound,get vennAns(){return vennAns},setMode,get dead(){return dead},get tree(){return tree},get pair(){return pair},PAIRS,get crowned(){return crowned},get plants(){return plants},get rects(){return rects},get scene(){return SC},cellAt:(r,c)=>[cx(c),cy(r)],get mode(){return mode}};
}});
