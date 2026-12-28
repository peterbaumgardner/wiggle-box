/* ============================================================
   PRIME GARDEN — sieve, factor trees, GCD and LCM
   ============================================================ */
defineGame('primes',{
init(stage,g){
  const isP=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true};
  const pf=n=>{const o=[];for(let d=2;d*d<=n;d++)while(n%d===0){o.push(d);n/=d}if(n>1)o.push(n);return o};
  const powStr=fs=>{const c={};fs.forEach(p=>c[p]=(c[p]||0)+1);return Object.keys(c).map(Number).sort((a,b)=>a-b).map(p=>c[p]>1?`${p}<sup>${c[p]}</sup>`:p).join(' × ')};
  let mode='array',dead=new Set(),crowned=new Set(),tree=null,pair=[12,18],done=false,rid=0;
  const ui=labShell(stage,{label:'Garden',top:`${chips('pm',[['array','🟦 Rectangles'],['tree','🌳 Factor tree'],['sieve','🌸 Sieve'],['venn','🔗 Common']],'array')}<span class="sep"></span><button class="pbtn small" id="again">↺ New</button>`,panel:'<div id="pn"></div>'});
  const {cv,panel,area}=ui;cv.hidden=true;area.insertAdjacentHTML('beforeend','<div class="garden" id="gd"></div>');const gd=area.querySelector('#gd');gd.classList.add('pg');
  /* ---------- the art: one set of hand-drawn SVG pieces, used by every mode (thick ink outlines, flat bright fills) ---------- */
  const INK='#1D1842';
  stage.insertAdjacentHTML('beforeend',`<svg class="pg-defs" width="0" height="0" aria-hidden="true"><defs>
    <symbol id="pg-sprout" viewBox="0 0 40 40"><path d="M20 39V24" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M20 27C12 27 7.5 21 8.5 15.5C15 15.5 20 19.5 20 27Z" fill="#3DD68C" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 24C28 24 32.5 18 31.5 12.5C25 12.5 20 16.5 20 24Z" fill="#24C786" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></symbol>
    <symbol id="pg-bloom" viewBox="0 0 40 40"><path d="M20 39V20" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M20 33C13 33 10 29 10.5 25.5C16 25.5 20 28 20 33Z" fill="#24C786" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <g fill="currentColor" stroke="${INK}" stroke-width="2.4"><circle cx="20" cy="6.5" r="6"/><circle cx="28.6" cy="12.8" r="6"/><circle cx="25.3" cy="22.8" r="6"/><circle cx="14.7" cy="22.8" r="6"/><circle cx="11.4" cy="12.8" r="6"/></g>
      <circle cx="20" cy="15" r="5.6" fill="#FFC83D" stroke="${INK}" stroke-width="2.4"/><circle cx="18.2" cy="13.2" r="1.6" fill="#fff"/></symbol>
    <symbol id="pg-wilt" viewBox="0 0 40 40"><path d="M20 39C20 29 21 23 27 20.5" fill="none" stroke="#6B5B47" stroke-width="3.2" stroke-linecap="round"/><path d="M20 33C14 34 10.5 32 9.5 29.5C14 28 18 29.5 20 33Z" fill="#A89A72" stroke="#5A4B3A" stroke-width="2.2" stroke-linejoin="round"/>
      <g fill="#B8A890" stroke="#5A4B3A" stroke-width="2"><ellipse cx="25.5" cy="26.5" rx="3.2" ry="4.6"/><ellipse cx="31.5" cy="26" rx="3.2" ry="4.6"/><circle cx="28.5" cy="22.5" r="4"/></g></symbol>
    <symbol id="pg-pebble" viewBox="0 0 40 40"><ellipse cx="20" cy="31" rx="13" ry="8" fill="#C9C3D6" stroke="${INK}" stroke-width="2.6"/><ellipse cx="15.5" cy="28.5" rx="4" ry="2" fill="#fff" opacity=".8"/></symbol>
    <symbol id="pg-bee" viewBox="0 0 44 34"><g class="pg-wing"><ellipse cx="17" cy="9" rx="7" ry="9" fill="#fff" fill-opacity=".85" stroke="${INK}" stroke-width="2.2"/><ellipse cx="26" cy="9.5" rx="6" ry="8" fill="#fff" fill-opacity=".85" stroke="${INK}" stroke-width="2.2"/></g>
      <path d="M38 21L43 22L38 24Z" fill="${INK}"/><ellipse cx="23" cy="22" rx="15" ry="10" fill="#FFC83D" stroke="${INK}" stroke-width="2.6"/><path d="M20 12.6V31.4M27 12.8V31.2" stroke="${INK}" stroke-width="4"/><circle cx="10.5" cy="20" r="2.2" fill="${INK}"/><path d="M8 25Q11 27.5 14 25" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/></symbol>
    <symbol id="pg-fly" viewBox="0 0 44 36"><g class="pg-wing" fill="currentColor" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M21 17C14 2 3 3 3 11C3 18 12 20 21 18Z"/><path d="M21 19C13 20 7 27 11 32C15 35 20 28 21 20Z"/><path d="M23 17C30 2 41 3 41 11C41 18 32 20 23 18Z"/><path d="M23 19C31 20 37 27 33 32C29 35 24 28 23 20Z"/></g>
      <ellipse cx="22" cy="19" rx="2.6" ry="10" fill="${INK}"/><path d="M21 9Q18 3 15 2M23 9Q26 3 29 2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/></symbol>
  </defs></svg>`);
  const PET=['#FF6FA8','#FFC83D','#9A5BFF','#FF8A2B','#3E67F0','#FF4F7B','#18BFD6'];
  const plant=(kind,col,cls='')=>`<svg class="pg-plant ${cls}" viewBox="0 0 40 40" aria-hidden="true"${col?` style="color:${col}"`:''}><use href="#pg-${kind}"/></svg>`;
  /* bees (sieve, factor tree) and butterflies (rectangles) fly between whatever is blooming in the current mode */
  const calm=calmMotion();
  const bugsHTML=kind=>calm?'':`<div class="pg-bugs" aria-hidden="true">${[0,1,2].map(i=>`<i class="pg-bug pg-${kind}" style="--i:${i};color:${PET[(i*2)%PET.length]}"><svg viewBox="0 0 44 34"><use href="#pg-${kind}"/></svg></i>`).join('')}</div>`;
  const targets=()=>mode==='sieve'?gd.querySelectorAll('.pot.crown'):mode==='tree'?gd.querySelectorAll('.fn.prime'):mode==='array'?gd.querySelectorAll('.pr-bed.ok .pr-f'):[];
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
  const potArt=n=>n===1?plant('pebble'):crowned.has(n)?plant('bloom',PET[n%PET.length]):dead.has(n)?plant('wilt'):plant('sprout');
  /* the bed fits the screen: ten across when ten pots of 56 px or more fit, else five across (the multiples of 2, 5 and
     10 still line up in columns), and the garden scrolls when the screen is short */
  function sieveFit(){const sv=gd.querySelector('.sieve');if(!sv)return;const gap=6,W=gd.clientWidth-52,H=gd.clientHeight-120,cols=W>=10*56+9*gap?10:5,rows=100/cols;
    const ps=Math.max(56,Math.min(84,Math.floor(Math.min((W-(cols-1)*gap)/cols,(H-(rows-1)*gap)/rows))||56));sv.style.setProperty('--cols',cols);sv.style.setProperty('--ps',ps+'px')}
  function meter(){const m=gd.querySelector('.pg-meter');if(!m)return;const k=crowned.size;m.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('on',i<k));m.querySelector('b').textContent=k}
  function sieveHTML(fresh){gd.innerHTML=`<div class="pg-meter" aria-label="Primes found"><span>🌸 <b>0</b> of 25 primes</span><div>${[...Array(25)].map(()=>'<i></i>').join('')}</div></div>
    <div class="pg-bed"><div class="sieve">${[...Array(100)].map((_,i)=>{const n=i+1,f=fresh&&fresh.has(n);return `<button class="pot pg-pot ${potState(n)} ${f?'pg-pop':''}" data-n="${n}" style="--d:${f?fresh.idx.get(n)*70:0}ms">${potArt(n)}<span>${n}</span></button>`}).join('')}</div>${bugsHTML('bee')}</div>`;
    sieveFit();meter();sievePanel();g.later(()=>{if(mode==='sieve')moveBugs()},300)}
  function setPot(el,st,n){el.classList.remove('crown','dead','pg-pop','pg-droop');if(st)el.classList.add(st);el.querySelector('.pg-plant').outerHTML=potArt(n);void el.offsetWidth;el.classList.add(st==='crown'?'pg-pop':'pg-droop')}
  function sievePanel(last){const alive=[...Array(99)].map((_,i)=>i+2).filter(n=>!dead.has(n)),primes=alive.filter(isP),left=alive.length-primes.length;
    panel.querySelector('#pn').innerHTML=`<div class="fx big hot"><span class="tag">Still blooming</span><div class="row"><span class="num">${alive.length}</span> flowers</div><div class="row note">${left?`${left} are not prime yet. Keep tapping!`:'Only primes left! 🌸'}</div></div>
      ${last?`<div class="fx"><span class="tag">Multiples of ${last}</span><div class="row">${V('n','#9A5BFF')} × ${last}: <span class="num">${[2,3,4,5,6].map(k=>k*last).filter(v=>v<=100).join(', ')}…</span></div></div>`:''}
      <div class="fx"><span class="tag">What is a prime?</span><div class="row">A number you can only make as 1 × itself.</div><div class="row note">7 = 1 × 7 only. But 6 = 2 × 3.</div></div>
      ${!left?`<div class="fx"><span class="tag">The trick</span><div class="row">You only needed 2, 3, 5 and 7, because √100 = 10.</div><div class="row note">There are <b>25</b> primes up to 100.</div></div>`:''}`}
  let waves=0;   /* wilting waves running now: several children can each start one at the same time */
  const H={};
  H.sieve=t=>{const b=t.closest('.pot');if(!b)return;const n=+b.dataset.n;
    if(n===1){ui.hint('1 is special. It is not prime and not composite!');plink(.8);shakeEl(b);return}
    if(dead.has(n)){buzz();ui.hint(`${n} already wilted. It is a multiple of something smaller.`);learn.sayN('{n} already wilted.',n);return}
    if(crowned.has(n)){visit(b);tone(880,.08,'sine',.06);return}
    if(isP(n)){crowned.add(n);setPot(b,'crown',n);meter();chime(Math.min(10,crowned.size));tone(420,.09,'sine',.1,0,980);learn.sayN('{n} is prime!',n);visit(b);
      const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.3,14,[PET[n%PET.length],'#FFC83D','#fff'],4,'star')}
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
  function nodeHTML(t,path){const p=isP(t.v),pop=popPath&&path.length===popPath.length+1&&path.startsWith(popPath);return `<div class="ft"><button class="fn pg-fn ${p?'prime':''} ${t.kids?'split':''} ${pop?'pg-pop':''}" data-p="${path}" style="--d:${pop?(+path.slice(-1))*120:0}ms">${p?plant('bloom',PET[t.v%PET.length],'pg-tb'):''}${t.v}</button>${t.kids?`<div class="fk">${t.kids.map((k,i)=>nodeHTML(k,path+i)).join('')}</div>`:''}</div>`}
  const leaves=t=>t.kids?t.kids.flatMap(leaves):[t.v];
  function treeHTML(){gd.innerHTML=`<div class="pg-tw"><div class="tree">${nodeHTML(tree,'r')}</div>${bugsHTML('bee')}</div><div class="splits" id="splits"></div>`;g.later(()=>{if(mode==='tree')moveBugs()},300);const ls=leaves(tree),allP=ls.every(isP);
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
  function arrRound(){AR.lv=learn.level('math.multiply',POOLS.length-1);AR.round=shuffle(POOLS[AR.lv].slice()).slice(0,5);AR.ri=0;AR.wins=0;arrNew(true)}
  function arrNew(first){if(!AR.round.length||AR.ri>=AR.round.length){arrRound();return}const n=AR.round[AR.ri];AR.n=n;AR.rows=1;AR.found=new Set();AR.tried=new Set();AR.won=false;arrHTML();
    g.later(()=>{if(mode==='array'&&AR.n===n&&!AR.won)learn.sayN('{n} flowers. How many ways can they make a rectangle?',n)},first?500:200)}
  /* flowers grow as big as the screen allows: the bed holds rows × flowers-in-a-row, and anything left over waits in a
     little tray beside it */
  function arrFit(){const bed=gd.querySelector('.pr-bed');if(!bed)return;const n=AR.n,r=AR.rows,c=Math.floor(n/r),left=n-r*c;
    const W=Math.min(gd.clientWidth,760)-60-(left?90:0),H=gd.clientHeight-330;
    bed.style.setProperty('--s',Math.max(16,Math.min(54,Math.floor(Math.min(W/c,H/r))-6))+'px')}
  function arrHTML(){const n=AR.n,r=AR.rows,c=Math.floor(n/r),left=n-r*c,ok=left===0;
    const fl=(i,row,extra)=>`<span class="pr-f ${extra?'extra':''}" style="--d:${extra?i*40:(i%c)*25+row*45}ms">${plant(extra?'sprout':'bloom',PET[(row*2+n)%PET.length])}</span>`;
    gd.innerHTML=`<div class="pr-arr"><div class="pr-dots">${AR.round.map((_,k)=>`<i class="${k<AR.ri||(k===AR.ri&&AR.won)?'on':''}"></i>`).join('')}</div><div class="pr-q"><b>${n}</b> flowers. How many ways can they make a rectangle?</div>
      <div class="pg-plot"><div class="pg-bw"><div class="pr-bed ${ok?'ok':'bad'}" style="--c:${c}">${[...Array(r*c)].map((_,i)=>fl(i,Math.floor(i/c))).join('')}</div>${ok?bugsHTML('fly'):''}</div>
      ${left?`<div class="pg-tray" aria-label="Left over"><div class="pg-trayf">${[...Array(left)].map((_,i)=>fl(i,0,true)).join('')}</div><span>${left} left</span></div>`:''}</div>
      <div class="pr-say">${ok?`${r} row${r>1?'s':''} of ${c} = ${n} ✅`:`${r} rows of ${c}, and ${left} left over`}</div>
      <div class="pr-rows"><span>Rows:</span>${[...Array(Math.min(n,12))].map((_,i)=>`<button class="pr-r ${i+1===r?'on':''} ${AR.found.has(i+1)||AR.found.has(n/(i+1))?'got':''}" data-rows="${i+1}">${i+1}</button>`).join('')}</div></div>`;
    arrFit();if(ok)g.later(()=>{if(mode==='array')moveBugs()},350);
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
      const r0=gd.getBoundingClientRect();burst(r0.left+r0.width/2,r0.top+r0.height/2,36,['#FF6FA8','#FFC83D','#24C786','#fff'],6,'star');chime(AR.ri+3);
      g.later(()=>{if(mode!=='array')return;prime?learn.sayN('{n} is prime! It only makes one row.',n):learn.sayN('{n} is not prime. It makes more than one rectangle.',n);if(prime)rewards.discover('primes.rect','🟦','A prime number only makes one row: no rectangles.');
        g.later(()=>{if(mode!=='array'||!AR.won)return;AR.ri++;if(AR.ri<AR.round.length){arrNew();return}
          const key='lv'+AR.lv,good=AR.wins>=3,first=good&&!arRounds.has(key);if(good)arRounds.add(key);
          if(good)win(stage,null,null,AR.wins>=5?'Garden master!':'Round done!',true,{star:first});else{chime(4);say('Round done! Let us try some more.')}g.later(()=>{if(mode==='array')arrRound()},2600)},2400)},500)}};
  tapFn=b=>H[mode]&&H[mode](b);
  function setMode(m){mode=m;done=false;rid++;waves=0;gd.dataset.mode=m;if(m==='array'){arrRound();return}if(m==='sieve'){dead.clear();crowned.clear();sieveHTML();ui.hint('Tap 2 to wilt all the numbers you get counting by 2!',4500)}
    if(m==='tree'){newTree();ui.hint('Tap the top number to split it!',3500)}if(m==='venn'){vennAns=false;vennMiss=0;vennHTML();g.later(()=>{if(mode==='venn')say('Tap the biggest number in both lists!')},400)}}
  bindChips(ui.top,'pm',setMode);
  {if(players.youngest()<8)ui.top.querySelector('[data-pm="venn"]').hidden=true}
  stage.querySelector('#again').addEventListener('click',()=>{if(mode==='array'){if(!AR.won)learn.tried('primes','math.multiply',false,'skip '+AR.n);AR.ri++;arrNew();tone(500,.08,'triangle');return}if(mode==='venn'){pair=Math.random()<.5?pick(PAIRS.filter(p=>p[0]!==pair[0]||p[1]!==pair[1])):newPair();vennAns=false;vennMiss=0;vennHTML()}else setMode(mode);tone(500,.08,'triangle')});
  setMode('array');
  /* the helping hand: a row count not tried yet; in the sieve the smallest number still growing (always the next prime);
     in a tree the first number that can still split */
  g.hint=()=>mode==='array'?(AR.won?null:gd.querySelector(`.pr-r:not(.on)`)):mode==='sieve'?gd.querySelector('.pot:not(.dead):not(.crown):not(.one)'):mode==='tree'?gd.querySelector('.fn:not(.prime):not(.split)'):null;
  g.listen(window,'resize',()=>{if(mode==='sieve')sieveFit();if(mode==='array'&&gd.querySelector('.pr-bed'))arrFit()});
  let typed='';
  g.key(e=>{const k=e.key;if(/^[1-3]$/.test(k)&&e.altKey)return false;
    if(mode==='sieve'&&/^[0-9]$/.test(k)){typed=(typed+k).slice(-3);const n=+typed;gd.querySelectorAll('.pot.typing').forEach(x=>x.classList.remove('typing'));const el=gd.querySelector(`[data-n="${n}"]`);if(el){el.classList.add('typing');el.focus({preventScroll:false})}return true}
    if(mode==='sieve'&&k==='Enter'&&typed){const el=gd.querySelector(`[data-n="${+typed}"]`);typed='';if(el){el.classList.remove('typing');el.click()}return true}
    if(k.toLowerCase()==='n'){stage.querySelector('#again').click();return true}return false});
  GAMES.primes._debug={AR,POOLS,arrRound,get vennAns(){return vennAns},setMode,get dead(){return dead},get tree(){return tree},get pair(){return pair},PAIRS,get crowned(){return crowned}};
}});
