/* ---------------- Shape Sorter ----------------
   A chunky toy sorter. Three ways to sort, each a real early-maths and organising skill:
     🔺 Shapes   drag each friendly shape (it has a face) to its hole. Holes glow when a shape is near the right one
                 and pull it in, so small hands succeed. As the child gets good: more shapes, new ones (oval, hexagon,
                 moon...), then turned holes: tap a shape to turn it until it fits (spatial thinking).
     🎨 Colours  sort a pile of mixed shapes into coloured baskets (sorting by one rule while ignoring another).
     📏 Sizes    the same shape in three or four sizes; each goes in its own nest, smallest to biggest (ordering).
   A full board: fanfare, the pieces dance, a star, and a new board slides in. */
defineGame('shapes',{
init(stage,g){
  const poly=(n,r=44,rot=-90,cx=50,cy=52)=>'M'+Array.from({length:n},(_,i)=>{const a=(rot+i*360/n)*Math.PI/180;return(cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1)}).join(' L')+'Z';
  const star=(()=>{let p='';for(let i=0;i<10;i++){const r=i%2?20:47,a=-Math.PI/2+i*Math.PI/5;p+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(1)+' '+(54+r*Math.sin(a)).toFixed(1)}return p+'Z'})();
  /* shape, symmetry in degrees (a turn by this looks the same), where the face sits */
  const SH={circle:['<circle cx="50" cy="50" r="44"/>',45,50],square:['<rect x="8" y="8" width="84" height="84" rx="8"/>',90,50],triangle:['<path d="M50 6 L94 90 L6 90Z"/>',120,62],
    star:[`<path d="${star}"/>`,72,54],heart:['<path d="M50 90 C20 68 6 50 6 31 C6 16 18 6 31 6 C40 6 46 11 50 19 C54 11 60 6 69 6 C82 6 94 16 94 31 C94 50 80 68 50 90Z"/>',360,42],
    diamond:['<path d="M50 4 L92 50 L50 96 L8 50Z"/>',90,50],oval:['<path d="M50 18 C80 18 96 32 96 50 C96 68 80 82 50 82 C20 82 4 68 4 50 C4 32 20 18 50 18Z"/>',180,50],
    rectangle:['<rect x="4" y="24" width="92" height="52" rx="6"/>',180,50],hexagon:[`<path d="${poly(6,46,0,50,50)}"/>`,60,50],pentagon:[`<path d="${poly(5,46)}"/>`,72,54],
    moon:['<path d="M62 6 C34 10 16 30 16 52 C16 76 36 94 62 94 C44 84 36 68 36 50 C36 32 44 16 62 6Z"/>',360,50]};
  const BASIC=['circle','square','triangle','star','heart','diamond'],MORE=['oval','rectangle','hexagon','pentagon','moon'];
  const COL=[['red','#FF4F5E'],['blue','#3D7BFF'],['yellow','#FFC83D'],['green','#24C786'],['purple','#9A5BFF'],['orange','#FF8A2B'],['pink','#FF7FC8']];
  const SIZES=['tiny','small','medium','big'];
  const face=(n,happy)=>{const y=SH[n][2];return`<g class="sh-face"><ellipse cx="40" cy="${y-4}" rx="4.5" ry="6" fill="#1D1842" stroke="none"/><ellipse cx="60" cy="${y-4}" rx="4.5" ry="6" fill="#1D1842" stroke="none"/>
    <ellipse cx="41.5" cy="${y-6}" rx="1.6" ry="2" fill="#fff" stroke="none"/><ellipse cx="61.5" cy="${y-6}" rx="1.6" ry="2" fill="#fff" stroke="none"/>
    <polyline points="${happy?`41,${y+5} 50,${y+11} 59,${y+5}`:`43,${y+6} 50,${y+9} 57,${y+6}`}" fill="none" stroke="#1D1842" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`};
  const shine='<ellipse class="sh-shine" cx="34" cy="26" rx="12" ry="7" fill="#fff" opacity=".45" stroke="none" transform="rotate(-25 34 26)"/>';

  stage.innerHTML=`<div class="shapes sh-wood"><div class="chips sh-modes"><button class="chip on" data-mode="shape" aria-label="Shapes">🔺</button><button class="chip" data-mode="color" aria-label="Colours">🎨</button><button class="chip" data-mode="size" aria-label="Sizes">📏</button></div>
    <div class="holes" id="holes"></div><p class="hint">Drag each shape to its home.</p><div class="pile" id="pile"></div></div>`;
  const holesEl=stage.querySelector('#holes'),pile=stage.querySelector('#pile'),hint=stage.querySelector('.hint');let done=0,count=0,rid=0,mode='shape',turnRound=false,held=null;
  stage.querySelectorAll('.chip[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;stage.querySelectorAll('.chip[data-mode]').forEach(c=>c.classList.toggle('on',c===b));
    say(mode==='shape'?'Shapes!':mode==='color'?'Colours!':'Big and small!');round()}));

  function makePiece(key,shapeName,col,label,scale=1,angle=0){const p=document.createElement('div');p.className='piece';p.dataset.s=key;p.dataset.k=key;p.tabIndex=0;p.setAttribute('role','button');p.setAttribute('aria-label',label);
    p._ang=angle;p._shape=shapeName;p.style.setProperty('--sc',scale);
    p.innerHTML=`<div class="rot" style="transform:rotate(${angle||rint(-12,12)}deg) scale(${scale})"><svg viewBox="0 0 100 100" style="fill:${col}">${SH[shapeName][0]}${shine}${face(shapeName)}</svg></div>`;return p}
  function makeHole(key,shapeName,label,{angle=0,scale=1,basket=null}={}){const h=document.createElement('div');h.className='hole'+(basket?' sh-basket':'');h.dataset.s=key;h.dataset.k=key;h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-label',label);
    h._ang=angle;h._shape=shapeName;h.style.setProperty('--sc',scale);
    h.innerHTML=basket?`<span class="sh-bk" style="--bc:${basket}"><span class="sh-bk-in"></span></span>`:`<svg viewBox="0 0 100 100" style="transform:rotate(${angle}deg) scale(${scale})">${SH[shapeName][0]}</svg>`;return h}

  function round(){
    done=0;rid++;const my=rid;holesEl.innerHTML='';pile.innerHTML='';held=null;
    holesEl.classList.toggle('sh-baskets',mode==='color');
    if(mode==='shape'){
      /* adaptive (js/learn.js): 4 shapes to start, 5 and 6 as the child places them without mistakes, then new shapes,
         then turned holes */
      const L=learn.level('math.shapes',3);turnRound=L>=3;
      const pool=L>=2?shuffle([...shuffle(BASIC).slice(0,3),...shuffle(MORE).slice(0,3)]):shuffle(BASIC);
      let names=pool.slice(0,[4,5,6,6][L]);
      /* lookalikes (math.spatial): from level 2 some boards hold a square and a rectangle, or a circle and an oval, side by
         side, so the child has to look at the sides, not just "four corners" or "round" */
      const twin=L>=2&&Math.random()<.45?pick([['square','rectangle'],['circle','oval']]):null;
      if(twin){names=[...twin,...names.filter(n=>!twin.includes(n))].slice(0,names.length);names=shuffle(names)}
      if(turnRound&&names.includes('square')&&names.includes('diamond'))names=names.filter(n=>n!=='diamond');count=names.length;
      hint.textContent=turnRound?'Tap a shape to turn it. Then drag it home.':'Drag each shape to its home.';
      /* feel for it: from level 2 some rounds show only the outline of each home, and from level 3 (not turned) some show a clue in words */
      const look=L>=3&&Math.random()<.3?'clue':L>=2&&Math.random()<.4?'outline':'';if(look==='clue')turnRound=false;   /* a clue round is never also a turned round */holesEl.classList.toggle('sh-outline',look==='outline');
      const CLUE_SAY={circle:'Round, with no corners.',square:'Four sides, all the same.',triangle:'Three sides.',star:'Five points.',heart:'A love shape.',diamond:'Four sides, standing on a point.',oval:'Round and stretched.',rectangle:'Four sides, two of them long.',hexagon:'Six sides.',pentagon:'Five sides.',moon:'A curved crescent.'};
      const CLUE={circle:'round, no corners',square:'4 equal sides',triangle:'3 sides',star:'5 points',heart:'a love shape',diamond:'4 sides, standing on a point',oval:'round and stretched',rectangle:'4 sides, 2 long',hexagon:'6 sides',pentagon:'5 sides',moon:'a curved crescent'};
      if(twin&&!look){if(!turnRound)hint.textContent=twin[0]==='square'?'Look closely! A square and a rectangle.':'Look closely! A circle and an oval.';learn.saw('shapes','math.spatial','lookalike '+twin.join('/'));
        g.later(()=>say(twin[0]==='square'?'Look closely! A square has four sides the same. A rectangle has two long sides.':'Look closely! A circle is round all the way. An oval is stretched.'),500)}
      if(look){hint.textContent=look==='clue'?'Read the clues! Which shape fits each home?':'Only the outlines! Which shape fits each home?';const t=look==='clue'?'Tap a home to hear its clue. Which shape fits?':'Only the outlines! Which shape fits each home?';g.later(()=>say(t),500)}
      names.forEach(n=>{const ang=turnRound&&SH[n][1]<360?pick([45,90,135,180,225,270,315].filter(a=>a%SH[n][1])):0;const h=makeHole(n,n,n+' home',{angle:ang||0});
        if(look==='clue'){h.classList.add('sh-clue');h.innerHTML=`<span class="sh-cw">${CLUE[n]||n}</span>`;h.addEventListener('pointerdown',()=>{if(CLUE_SAY[n])say(CLUE_SAY[n])})}holesEl.appendChild(h)});
      if(look==='clue')learn.saw('shapes','reading.words','clues');
      const cols=shuffle(COL);
      shuffle(names).forEach((n,i)=>{const c=cols[i%cols.length],h=holesEl.querySelector(`[data-k="${n}"]`);const start=turnRound&&SH[n][1]<360?(h._ang+pick([45,90,135]))%360:0;
        const p=makePiece(n,n,c[1],c[0]+' '+n,1,start);p._say=`${c[0]} ${n}`;p._col=c[1];pile.appendChild(p);wire(p)})}
    else if(mode==='color'){
      const L=learn.level('think.sort',2),cs=shuffle(COL).slice(0,3+(L>=1?1:0));count=4+L*2+cs.length;
      hint.textContent='Put each shape in the basket of its colour.';
      cs.forEach(c=>holesEl.appendChild(makeHole(c[0],null,c[0]+' basket',{basket:c[1]})));
      for(let i=0;i<count;i++){const c=cs[i%cs.length],n=pick(L>=2?[...BASIC,...MORE]:BASIC);const p=makePiece(c[0],n,c[1],c[0]+' '+n,.72);p._say=`${c[0]}`;p._col=c[1];p.classList.add('sh-small');pile.appendChild(p);wire(p)}
      [...pile.children].sort(()=>Math.random()-.5).forEach(p=>pile.appendChild(p))}
    else{
      const L=learn.level('think.sort',2),n=pick(BASIC),c=pick(COL),k=L>=1?4:3,sz=SIZES.slice(4-k);count=k;
      hint.textContent='Smallest to biggest: each one has its own nest.';
      sz.forEach((s,i)=>holesEl.appendChild(makeHole(s,n,s+' '+n+' home',{scale:.45+.55*(i+1)/k})));
      shuffle(sz.map((s,i)=>[s,i])).forEach(([s,i])=>{const p=makePiece(s,n,c[1],s+' '+n,.45+.55*(i+1)/k);p._say=`${s} ${n}`;p._col=c[1];pile.appendChild(p);wire(p)})}
    if(my>1){holesEl.classList.remove('sh-in');void holesEl.offsetWidth;holesEl.classList.add('sh-in');pile.classList.remove('sh-in');void pile.offsetWidth;pile.classList.add('sh-in')}
  }
  const fits=(p,h)=>{if(h.dataset.k!==p.dataset.k||(h.dataset.f&&!h.classList.contains('sh-basket')))return false;if(mode!=='shape'||!turnRound)return true;
    const sym=SH[p._shape][1],d=((p._ang-h._ang)%360+360)%360;return sym>=360?true:d%sym<1||sym-d%sym<1};
  function place(p,h){
    if(!fits(p,h)){if(!h.dataset.f)learn.tried('shapes',mode==='shape'?'math.shapes':'think.sort',false,p.dataset.k);
      if(h.dataset.k===p.dataset.k&&turnRound){boing();floaty(stage,center(h).x,center(h).y-40,'↻');shakeEl(p)}else{buzz();shakeEl(h)}return false}
    const sk=mode==='shape'?'math.shapes':mode==='size'?'math.measure':'think.sort';learn.tried('shapes',sk,true,p.dataset.k);learn.saw('shapes','talk.vocab',p._say);
    keepSpot(p);p.style.transform='';p.tabIndex=-1;p.classList.remove('sh-near');
    if(h.classList.contains('sh-basket')){p.classList.add('sh-in-bk');h.querySelector('.sh-bk-in').appendChild(p);h.classList.remove('bk-pop');void h.offsetWidth;h.classList.add('bk-pop')}
    else{h.dataset.f=1;h.appendChild(p);const r=p.querySelector('.rot');if(r)r.style.setProperty('--placed',`rotate(${h._ang}deg) scale(${p.style.getPropertyValue('--sc')||1})`)}
    const cc=center(h);burst(cc.x,cc.y,26,[p._col,'#fff','#FFC83D'],6);burst(cc.x,cc.y,6,['#fff'],2,'glow');
    const svg=p.querySelector('.sh-face');if(svg)svg.outerHTML=face(p._shape,true);
    thud();chime(done);floaty(stage,cc.x,cc.y-40,p._say);say(cap(p._say)+'!');
    if(++done===count){const pieces=[...holesEl.querySelectorAll('.piece')];pieces.forEach((q,i)=>{q.style.setProperty('--d',i*70+'ms');q.classList.add('sh-dance')});
      g.later(()=>{const r=holesEl.getBoundingClientRect();win(stage,r.left+r.width/2,r.top+r.height/2,null,true);learn.saw('shapes','think.sort','board');if(turnRound)rewards.discover('shapes.turn','🔄','A shape turned around is still the same shape.');if(mode==='size')rewards.discover('shapes.size','📏','Put things in order: smallest, bigger, biggest.');if(mode==='color')rewards.discover('shapes.sort','🧺','Sorting means putting things that match together.')},700);
      g.later(()=>{if(rid===myRid())learn.talk('shapes',mode==='shape'?`Can you find something shaped like a <b>${pick(pieces).dataset.k}</b> in the room?`:mode==='color'?'What else could we sort by colour at home?':'Who is the biggest in your family? Who is the smallest?')},1500);
      const r0=rid;g.later(()=>{if(r0===rid)round()},3300)}
    tidy();return true}
  /* a piece leaving the pile leaves a same-size gap, so the pile never reflows under another child's finger (a dragged piece
     is moved by a transform from its own spot, so a reflow would make it jump). The gaps close once no piece is held. */
  function keepSpot(p){if(p.parentElement!==pile)return;const gp=document.createElement('div');gp.className='sh-gap';gp.setAttribute('aria-hidden','true');
    gp.style.width=p.offsetWidth+'px';gp.style.height=p.offsetHeight+'px';pile.insertBefore(gp,p)}
  function tidy(){if(pile.querySelector('.piece.dragging'))return;pile.querySelectorAll('.sh-gap').forEach(x=>x.remove())}
  const myRid=()=>rid,cap=s=>s[0].toUpperCase()+s.slice(1);
  /* the hole under a finger, or the right hole when the finger is close to it (a gentle magnet for small hands) */
  function holeAt(p,x,y){const hs=[...holesEl.children];const under=hs.find(h=>inRect(x,y,h,24));if(under)return under;
    let best=null,bd=1e9;for(const h of hs){if(!fits(p,h))continue;const c=center(h),r=h.getBoundingClientRect(),d=Math.hypot(c.x-x,c.y-y);if(d<Math.max(r.width,90)*.85&&d<bd){bd=d;best=h}}return best}
  function wire(p){
    draggable(p,{onTap:()=>{
        if(turnRound&&mode==='shape'&&SH[p._shape][1]<360){p._ang=(p._ang+45)%360;p.querySelector('.rot').style.transform=`rotate(${p._ang}deg)`;sfxSlide(true);learn.played('shapes','math.spatial','turn')}
        else{tone(600,.12,'triangle');p.classList.remove('wig');void p.offsetWidth;p.classList.add('wig')}
        const cc=center(p);floaty(stage,cc.x,cc.y-50,p._say)},
      onStart:()=>{squish()},
      onMove:(x,y)=>{const h=holeAt(p,x,y);holesEl.querySelectorAll('.hole').forEach(o=>o.classList.toggle('sh-glow',o===h&&fits(p,o)))},
      onEnd:()=>{holesEl.querySelectorAll('.sh-glow').forEach(o=>o.classList.remove('sh-glow'));g.later(tidy,0)},
      onDrop:(x,y)=>{const h=holeAt(p,x,y);if(!h)return false;return place(p,h)}})}
  round();
  g.hint=()=>{const p=pile.querySelector('.piece');if(!p)return null;const h=[...holesEl.children].find(h=>fits(p,h));return h?{from:p,to:h}:p};
  GAMES.shapes._debug={get mode(){return mode},get gaps(){return pile.querySelectorAll('.sh-gap').length},get turn(){return turnRound},place:(k)=>{const p=pile.querySelector(`.piece[data-k="${k}"]`),h=[...holesEl.children].find(h=>p&&fits(p,h));return p&&h?place(p,h):false}};
  /* keyboard: Tab to a shape, Enter to pick it up, Tab to a home, Enter to drop; R turns the held shape */
  g.key(e=>{const t=document.activeElement;
    if((e.key==='r'||e.key==='R')&&(held||t&&t.classList.contains('piece'))){const p=held||t;if(turnRound){p._ang=(p._ang+45)%360;p.querySelector('.rot').style.transform=`rotate(${p._ang}deg)`;sfxSlide(true)}return true}
    if(e.key!=='Enter'&&e.key!==' ')return false;
    if(t&&t.classList.contains('piece')&&t.parentElement===pile){held&&held.classList.remove('held');held=t;t.classList.add('held');tone(600,.08,'triangle');holesEl.querySelector('.hole:not([data-f])')?.focus();return true}
    if(t&&t.classList.contains('hole')&&held){const ok=place(held,t);held.classList.remove('held');if(ok){held=null;pile.querySelector('.piece')?.focus()}return true}
    if(!held){pile.querySelector('.piece')?.focus();return true}return false});
}});
