/* ============================================================
   PRIME GARDEN — sieve, factor trees, GCD and LCM
   ============================================================ */
defineGame('primes',{
init(stage,g){
  const isP=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true};
  const pf=n=>{const o=[];for(let d=2;d*d<=n;d++)while(n%d===0){o.push(d);n/=d}if(n>1)o.push(n);return o};
  const powStr=fs=>{const c={};fs.forEach(p=>c[p]=(c[p]||0)+1);return Object.keys(c).map(Number).sort((a,b)=>a-b).map(p=>c[p]>1?`${p}<sup>${c[p]}</sup>`:p).join(' × ')};
  let mode='array',dead=new Set(),crowned=new Set(),busy=false,tree=null,pair=[12,18],done=false,rid=0;
  const ui=labShell(stage,{label:'Garden',top:`${chips('pm',[['array','🟦 Rectangles'],['tree','🌳 Factor tree'],['sieve','🌸 Sieve'],['venn','🔗 Common']],'array')}<span class="sep"></span><button class="pbtn small" id="again">↺ New</button>`,panel:'<div id="pn"></div>'});
  const {cv,panel,area}=ui;cv.hidden=true;area.insertAdjacentHTML('beforeend','<div class="garden" id="gd"></div>');const gd=area.querySelector('#gd');
  /* ---------- sieve ---------- */
  function sieveHTML(){gd.innerHTML=`<div class="sieve">${[...Array(100)].map((_,i)=>{const n=i+1;return `<button class="pot ${n===1?'one':''} ${dead.has(n)?'dead':''} ${crowned.has(n)?'crown':''}" data-n="${n}"><span>${n}</span></button>`}).join('')}</div>`;sievePanel()}
  function sievePanel(last){const alive=[...Array(99)].map((_,i)=>i+2).filter(n=>!dead.has(n)),primes=alive.filter(isP),left=alive.length-primes.length;
    panel.querySelector('#pn').innerHTML=`<div class="fx big hot"><span class="tag">Still blooming</span><div class="row"><span class="num">${alive.length}</span> flowers</div><div class="row note">${left?`${left} are not prime yet. Keep tapping!`:'Only primes left! 🌸'}</div></div>
      ${last?`<div class="fx"><span class="tag">Multiples of ${last}</span><div class="row">${V('n','#9A5BFF')} × ${last}: <span class="num">${[2,3,4,5,6].map(k=>k*last).filter(v=>v<=100).join(', ')}…</span></div></div>`:''}
      <div class="fx"><span class="tag">What is a prime?</span><div class="row">A number you can only make as 1 × itself.</div><div class="row note">7 = 1 × 7 only. But 6 = 2 × 3.</div></div>
      ${!left?`<div class="fx"><span class="tag">The trick</span><div class="row">You only needed 2, 3, 5 and 7, because √100 = 10.</div><div class="row note">There are <b>25</b> primes up to 100.</div></div>`:''}`}
  gd.addEventListener('click',e=>{if(mode!=='sieve')return;const b=e.target.closest('.pot');if(!b||busy)return;const n=+b.dataset.n;
    if(n===1){ui.hint('1 is special. It is not prime and not composite!');tone(300,.1);return}if(dead.has(n)){buzz();ui.hint(`${n} already wilted. It is a multiple of something smaller.`);return}
    if(crowned.has(n))return;if(isP(n)){crowned.add(n);b.classList.add('crown');tone(660,.12,'triangle');learn.sayN('{n} is prime!',n)}else{const f=pf(n);dead.add(n);b.classList.add('dead');ui.hint(`${n} = ${f[0]} × ${n/f[0]}, so it is not prime. It wilts too!`,4000);tone(250,.15,'sine')}busy=true;let k=2;const my=rid;
    const step=()=>{if(!g.alive||my!==rid)return;if(k*n>100){busy=false;sievePanel(n);checkSieve();return}const m=k*n;if(!dead.has(m)){dead.add(m);const el=gd.querySelector(`[data-n="${m}"]`);el&&el.classList.add('dead');tone(500-k*8,.04,'sine',.05)}k++;g.later(step,n<5?45:80)};step()});
  function checkSieve(){learn.played('primes','math.multiply');const alive=[...Array(99)].map((_,i)=>i+2).filter(n=>!dead.has(n));if(!done&&alive.every(isP)){done=true;alive.forEach(n=>crowned.add(n));sieveHTML();win(stage,null,null,'25 primes!')}}
  /* ---------- factor tree ---------- */
  const COMP=[12,18,20,24,28,30,36,40,42,48,54,56,60,64,72,84,90,96,100,120,144,180,210];
  function newTree(){tree={v:pick(COMP),kids:null};done=false;treeHTML()}
  function nodeHTML(t,path){const p=isP(t.v);return `<div class="ft"><button class="fn ${p?'prime':''} ${t.kids?'split':''}" data-p="${path}">${t.v}</button>${t.kids?`<div class="fk">${t.kids.map((k,i)=>nodeHTML(k,path+i)).join('')}</div>`:''}</div>`}
  const leaves=t=>t.kids?t.kids.flatMap(leaves):[t.v];
  function treeHTML(){gd.innerHTML=`<div class="tree">${nodeHTML(tree,'r')}</div><div class="splits" id="splits"></div>`;const ls=leaves(tree),allP=ls.every(isP);
    panel.querySelector('#pn').innerHTML=`<div class="fx big hot"><span class="tag">${tree.v} is made of</span><div class="row">${allP?`${tree.v} = ${powStr(ls)}`:`${tree.v} = ${ls.sort((a,b)=>a-b).join(' × ')}`}</div></div>
      <div class="fx"><span class="tag">How to play</span><div class="row">Tap a number to split it into two numbers that multiply to make it.</div><div class="row note">Pink flowers are prime. They cannot split.</div></div>
      ${allP?`<div class="fx"><span class="tag">Secret</span><div class="row">Split it a different way. You will always end with the same primes!</div></div>`:''}`;
    if(allP&&!done&&tree.kids){done=true;win(stage,null,null,`${tree.v} = ${ls.join(' × ')}`)}}
  function nodeAt(path){let t=tree;for(const c of path.slice(1))t=t.kids[+c];return t}
  gd.addEventListener('click',e=>{if(mode!=='tree')return;const sp=e.target.closest('[data-split]');
    if(sp){const[path,a]=sp.dataset.split.split(':');const t=nodeAt(path),A=+a;t.kids=[{v:A},{v:t.v/A}];tone(520,.1,'triangle');tone(780,.12,'triangle',.15,.06);treeHTML();return}
    const b=e.target.closest('.fn');if(!b)return;const t=nodeAt(b.dataset.p);if(t.kids)return;if(isP(t.v)){ui.hint(`${t.v} is prime. It only splits into 1 × ${t.v}.`);tone(800,.1,'sine');return}
    const opts=[];for(let d=2;d*d<=t.v;d++)if(t.v%d===0)opts.push(d);
    gd.querySelector('#splits').innerHTML=`<span class="note">Split ${t.v} into:</span>`+opts.map(d=>`<button class="opt" data-split="${b.dataset.p}:${d}">${d} × ${t.v/d}</button>`).join('');tone(600,.07,'triangle')});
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
  gd.addEventListener('click',e=>{if(mode!=='venn')return;const b=e.target.closest('[data-d]');if(!b||vennAns)return;const d=+b.dataset.d,[a,c]=pair,gv=+gd.dataset.gcd;
    if(d===gv){vennAns=true;learn.tried('primes','math.multiply',vennMiss===0,'gcd '+a+' '+c);const key=a+','+c,first=vennMiss===0&&!vennStars.has(key);if(vennMiss===0)vennStars.add(key);vennHTML();
      win(stage,null,null,`GCD = ${gv}`,first,{star:first});learn.sayN('Yes! {n} is the biggest number in both lists.',gv)}
    else if(a%d===0&&c%d===0){vennMiss++;tone(520,.08,'triangle');learn.sayN('{n} is in both lists. Is there a bigger one?',d)}
    else{vennMiss++;tone(260,.08,'triangle');learn.sayN('{n} is only in one list.',d)}});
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
  function arrHTML(){const n=AR.n,r=AR.rows,c=Math.floor(n/r),left=n-r*c,ok=left===0,flowers=['🌷','🌸','🌼','🌻'];
    gd.innerHTML=`<div class="pr-arr"><div class="pr-dots">${AR.round.map((_,k)=>`<i class="${k<AR.ri||(k===AR.ri&&AR.won)?'on':''}"></i>`).join('')}</div><div class="pr-q"><b>${n}</b> flowers. How many ways can they make a rectangle?</div>
      <div class="pr-bed ${ok?'ok':'bad'}" style="--c:${Math.max(c,left)}">${[...Array(n)].map((_,i)=>`<span class="pr-f ${i>=r*c?'extra':''}" style="--d:${(i%Math.max(1,c))*25+Math.floor(i/Math.max(1,c))*40}ms">${flowers[Math.floor(i/Math.max(1,c))%4]}</span>`).join('')}</div>
      <div class="pr-say">${ok?`${r} row${r>1?'s':''} of ${c} = ${n} ✅`:`${r} rows of ${c}, and ${left} left over`}</div>
      <div class="pr-rows"><span>Rows:</span>${[...Array(Math.min(n,12))].map((_,i)=>`<button class="pr-r ${i+1===r?'on':''} ${AR.found.has(i+1)||AR.found.has(n/(i+1))?'got':''}" data-rows="${i+1}">${i+1}</button>`).join('')}</div></div>`;
    const all=pairsOf(n),got=all.filter(a=>AR.found.has(a)),prime=all.length===1;
    patchPanel(pn(),`<div class="fx big hot"><span class="tag">Rectangles found</span><div class="row"><span class="num">${got.length} / ${all.length}</span></div><div class="row">${got.map(a=>`${a} × ${n/a}`).join(' · ')}</div></div>
      <div class="fx"><span class="tag">Prime or not?</span><div class="row">${AR.won?(prime?`${n} is <b>prime</b>: it only makes one long row.`:`${n} is <b>not prime</b>: it makes ${all.length} different rectangles.`):'Find every rectangle to find out.'}</div><div class="row note">Rows × flowers in a row = all the flowers. That is multiplication.</div></div>`)}
  const pn=()=>panel.querySelector('#pn');
  gd.addEventListener('click',e=>{if(mode!=='array')return;const b=e.target.closest('[data-rows]');if(!b||AR.won)return;const r=+b.dataset.rows,n=AR.n;AR.rows=r;AR.tried.add(r);learn.played('primes','math.multiply');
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
          if(good)win(stage,null,null,AR.wins>=5?'Garden master!':'Round done!',true,{star:first});else{chime(4);say('Round done! Let us try some more.')}g.later(()=>{if(mode==='array')arrRound()},2600)},2400)},500)}});
  function setMode(m){mode=m;done=false;rid++;busy=false;if(m==='array'){arrRound();return}if(m==='sieve'){dead.clear();crowned.clear();sieveHTML();ui.hint('Tap 2 to wilt all the numbers you get counting by 2!',4500)}
    if(m==='tree'){newTree();ui.hint('Tap the top number to split it!',3500)}if(m==='venn'){vennAns=false;vennMiss=0;vennHTML();g.later(()=>{if(mode==='venn')say('Tap the biggest number in both lists!')},400)}}
  bindChips(ui.top,'pm',setMode);
  {const ag=players.active.map(k=>k.age);if(ag.length&&Math.min(...ag)<8)ui.top.querySelector('[data-pm="venn"]').hidden=true}
  stage.querySelector('#again').addEventListener('click',()=>{if(mode==='array'){if(!AR.won)learn.tried('primes','math.multiply',false,'skip '+AR.n);AR.ri++;arrNew();tone(500,.08,'triangle');return}if(mode==='venn'){pair=Math.random()<.5?pick(PAIRS.filter(p=>p[0]!==pair[0]||p[1]!==pair[1])):newPair();vennAns=false;vennMiss=0;vennHTML()}else setMode(mode);tone(500,.08,'triangle')});
  setMode('array');
  g.hint=()=>mode==='array'&&!AR.won?gd.querySelector(`.pr-r:not(.on)`):null;
  let typed='';
  g.key(e=>{const k=e.key;if(/^[1-3]$/.test(k)&&e.altKey)return false;
    if(mode==='sieve'&&/^[0-9]$/.test(k)){typed=(typed+k).slice(-3);const n=+typed;gd.querySelectorAll('.pot.typing').forEach(x=>x.classList.remove('typing'));const el=gd.querySelector(`[data-n="${n}"]`);if(el){el.classList.add('typing');el.focus({preventScroll:false})}return true}
    if(mode==='sieve'&&k==='Enter'&&typed){const el=gd.querySelector(`[data-n="${+typed}"]`);typed='';if(el){el.classList.remove('typing');el.click()}return true}
    if(k.toLowerCase()==='n'){stage.querySelector('#again').click();return true}return false});
  GAMES.primes._debug={AR,POOLS,arrRound,get vennAns(){return vennAns},setMode,get dead(){return dead},get tree(){return tree},get pair(){return pair},PAIRS,get crowned(){return crowned}};
}});
