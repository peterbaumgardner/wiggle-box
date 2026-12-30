/* ---------------- Shape Sorter ----------------
   A chunky toy sorter. Three ways to sort, each a real early-maths and organising skill:
     🔺 Shapes   drag each friendly shape (it has a face) to its hole. Holes glow when a shape is near the right one
                 and pull it in, so small hands succeed. As the child gets good: more shapes, new ones (oval, hexagon,
                 moon...), then turned holes: tap a shape to turn it until it fits (spatial thinking).
     🎨 Colours  sort a pile of mixed shapes into coloured baskets (sorting by one rule while ignoring another).
     📏 Sizes    the same shape in three or four sizes; each goes in its own nest, smallest to biggest (ordering).
   A full board: fanfare, the passengers cheer, a star, and the train chugs away with whoever is aboard; the next one rolls in.
   The world is the Wooden toy box (docs/art-direction.md): one canvas (.sh-cv) paints everything; the holes and the shape
   people are see-through page elements on top of it, so dragging, keyboard and tests work on real elements. On the table
   anything can be stacked (Matter, loaded when the game opens): shape people stand on their legs, blocks tip and roll, and two
   blocks that belong together become a toy (triangle on a square = a house). */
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
  const COL=[['red','#DB4534'],['blue','#2F76C2'],['yellow','#F2B62E'],['green','#4FA553'],['purple','#8A5CBA'],['orange','#EE8230'],['pink','#EE82A8']];
  const SIZES=['tiny','small','medium','big'];
  const AK='shapes',pic=(n,px)=>{const a=art._A.get(AK),r=a&&a.map[n],k=r?px/r[2]:0;return r?`<span class="spr" aria-hidden="true" style="display:inline-block;flex:none;width:${px}px;height:${(r[3]*k).toFixed(1)}px;background:url('${a.url}') ${(-r[0]*k).toFixed(2)}px ${(-r[1]*k).toFixed(2)}px/${(a.map._[0]*k).toFixed(2)}px ${(a.map._[1]*k).toFixed(2)}px no-repeat"></span>`:''};

  stage.innerHTML=`<div class="shapes sh-wood"><div class="sh-table"></div><canvas class="sh-cv" aria-hidden="true"></canvas>
    <div class="holes" id="holes"></div><div class="pile" id="pile"></div>
    <div class="chips sh-modes"><button class="chip on" data-mode="shape" aria-label="Shapes">${pic('i-shape',54)}</button><button class="chip" data-mode="color" aria-label="Colours">${pic('i-color',54)}</button><button class="chip" data-mode="size" aria-label="Sizes">${pic('i-size',54)}</button></div><p class="hint">Drag each shape to its home.</p></div>`;
  const holesEl=stage.querySelector('#holes'),pile=stage.querySelector('#pile'),hint=stage.querySelector('.hint');let look='',done=0,count=0,rid=0,mode='shape',turnRound=false,held=null;
  stage.querySelectorAll('.chip[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;stage.querySelectorAll('.chip[data-mode]').forEach(c=>c.classList.toggle('on',c===b));
    say(mode==='shape'?'Shapes!':mode==='color'?'Colours!':'Big and small!');round()}));

  function makePiece(key,shapeName,col,label,scale=1,angle=0){const p=document.createElement('div');p.className='piece';p.dataset.s=key;p.dataset.k=key;p.style.pointerEvents='auto';p.tabIndex=0;p.setAttribute('role','button');p.setAttribute('aria-label',label);
    p._ang=angle;p._shape=shapeName;p._sc=scale;p._tilt=angle?0:rint(-9,9);p._hat=nextHat();p._ph=rint(0,300);p._sp=art.spring(.15,.84);p.style.setProperty('--sc',scale);
    p.innerHTML=`<div class="rot" style="transform:rotate(${angle||rint(-12,12)}deg) scale(${scale})"><svg viewBox="0 0 100 100" style="fill:${col}">${SH[shapeName][0]}</svg></div>`;return p}
  function makeHole(key,shapeName,label,{angle=0,scale=1,basket=null}={}){const h=document.createElement('div');h.className='hole'+(basket?' sh-basket':'');h.dataset.s=key;h.dataset.k=key;h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-label',label);
    h._ang=angle;h._shape=shapeName;h._sc=scale;h._basket=basket;h.style.setProperty('--sc',scale);
    h.innerHTML=basket?`<span class="sh-bk" style="--bc:${basket}"><span class="sh-bk-in"></span></span>`:`<svg viewBox="0 0 100 100" style="transform:rotate(${angle}deg) scale(${scale})">${SH[shapeName][0]}</svg>`;return h}

  function round(){
    done=0;rid++;const my=rid;holesEl.innerHTML='';pile.innerHTML='';held=null;look='';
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
      look=L>=3&&Math.random()<.3?'clue':L>=2&&Math.random()<.4?'outline':'';if(look==='clue')turnRound=false;   /* a clue round is never also a turned round */holesEl.classList.toggle('sh-outline',look==='outline');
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
      for(let i=0;i<count;i++){const c=cs[i%cs.length],n=pick(L>=2?[...BASIC,...MORE]:BASIC);const p=makePiece(c[0],n,c[1],c[0]+' '+n,.72);p._say=`${c[0]}`;p._col=c[1];p._small=1;p.classList.add('sh-small');pile.appendChild(p);wire(p)}
      [...pile.children].sort(()=>Math.random()-.5).forEach(p=>pile.appendChild(p))}
    else{
      const L=learn.level('think.sort',2),n=pick(BASIC),c=pick(COL),k=L>=1?4:3,sz=SIZES.slice(4-k);count=k;
      hint.textContent='Smallest to biggest: each one has its own nest.';
      sz.forEach((s,i)=>holesEl.appendChild(makeHole(s,n,s+' '+n+' home',{scale:.45+.55*(i+1)/k})));
      shuffle(sz.map((s,i)=>[s,i])).forEach(([s,i])=>{const p=makePiece(s,n,c[1],s+' '+n,.45+.55*(i+1)/k);p._say=`${s} ${n}`;p._col=c[1];pile.appendChild(p);wire(p)})}
    board();
  }
  const fits=(p,h)=>{if(h.dataset.k!==p.dataset.k||(h.dataset.f&&!h.classList.contains('sh-basket')))return false;if(mode!=='shape'||!turnRound)return true;
    const sym=SH[p._shape][1],d=((p._ang-h._ang)%360+360)%360;return sym>=360?true:d%sym<1||sym-d%sym<1};
  function place(p,h){
    if(!fits(p,h)){if(!h.dataset.f)learn.tried('shapes',mode==='shape'?'math.shapes':'think.sort',false,p.dataset.k);
      if(h.dataset.k===p.dataset.k&&turnRound){boing();floaty(stage,center(h).x,center(h).y-40,'↻');p._sp.kick(.2)}else{buzz();h._no=22;p._mood='oh';p._mt=40}return false}
    const sk=mode==='shape'?'math.shapes':mode==='size'?'math.measure':'think.sort';learn.tried('shapes',sk,true,p.dataset.k);learn.saw('shapes','talk.vocab',p._say);
    lift(p);p.style.cssText='';p.tabIndex=-1;p._in=h;p._mood='laugh';p._mt=90;p._sp.kick(-.24);wood(h);
    if(h.classList.contains('sh-basket')){p.classList.add('sh-in-bk');h.querySelector('.sh-bk-in').appendChild(p);h.classList.remove('bk-pop');void h.offsetWidth;h.classList.add('bk-pop')}
    else{h.dataset.f=1;h.appendChild(p)}
    const cc=center(h);burst(cc.x,cc.y,26,[p._col,'#fff','#FFC83D'],6);burst(cc.x,cc.y,6,['#fff'],2,'glow');
    thud();chime(done);floaty(stage,cc.x,cc.y-G.hs*.68,p._say);say(mode==='shape'?`${/^[aeiou]/.test(p.dataset.k)?'An':'A'} ${p.dataset.k}!`:cap(p.dataset.k)+'!');
    if(++done===count){const pieces=[...holesEl.querySelectorAll('.piece')];pieces.forEach((q,i)=>{q._mood='laugh';q._mt=400;q._cheer=frame+i*7});
      g.later(()=>{const r=holesEl.getBoundingClientRect();win(stage,r.left+r.width/2,r.top+r.height/2,null,true);learn.saw('shapes','think.sort','board');if(turnRound)rewards.discover('shapes.turn','🔄','A shape turned around is still the same shape.');if(mode==='size')rewards.discover('shapes.size','📏','Put things in order: smallest, bigger, biggest.');if(mode==='color')rewards.discover('shapes.sort','🧺','Sorting means putting things that match together.')},700);
      g.later(()=>{if(rid===myRid())learn.talk('shapes',mode==='shape'?`Can you find something shaped like a <b>${pick(pieces).dataset.k}</b> in the room?`:mode==='color'?'What else could we sort by colour at home?':'Who is the biggest in your family? Who is the smallest?')},1500);
      const r0=rid;g.later(()=>{if(r0===rid)depart()},1500);g.later(()=>{if(r0===rid){coming=true;round()}},3300)}
    return true}
  const myRid=()=>rid,cap=s=>s[0].toUpperCase()+s.slice(1);
  /* the hole under a finger, or the right hole when the finger is close to it (a gentle magnet for small hands) */
  function holeAt(p,x,y){const hs=[...holesEl.children];const under=hs.find(h=>inRect(x,y,h,24));if(under)return under;
    let best=null,bd=1e9;for(const h of hs){if(!fits(p,h))continue;const c=center(h),r=h.getBoundingClientRect(),d=Math.hypot(c.x-x,c.y-y);if(d<Math.max(r.width,90)*.85&&d<bd){bd=d;best=h}}return best}
  function wire(p){
    draggable(p,{onTap:()=>{p._sp.kick(.24);p._mood='laugh';p._mt=70;hop(p);
        if(turnRound&&mode==='shape'&&SH[p._shape][1]<360){p._ang=(p._ang+45)%360;sfxSlide(true);learn.played('shapes','math.spatial','turn')}
        else tone(600,.12,'triangle')
        const cc=center(p);floaty(stage,cc.x,cc.y-50,p._say)},
      onStart:()=>{squish();lift(p);p._sp.kick(.12)},
      onMove:(x,y)=>{const h=holeAt(p,x,y);seen(x,y);holesEl.querySelectorAll('.hole').forEach(o=>o.classList.toggle('sh-glow',o===h&&fits(p,o)))},
      onEnd:()=>{holesEl.querySelectorAll('.sh-glow').forEach(o=>o.classList.remove('sh-glow'));g.later(()=>settle(p),0)},
      onDrop:(x,y)=>{const h=holeAt(p,x,y);if(!h)return putDown(p);return place(p,h)}})}
  /* ================= the wooden world ================= */
  var HATS=['hat-cap','hat-bobble','hat-crown','hat-top','hat-leaf','hat-bow'];
  var hatQ=[];function nextHat(){if(!hatQ.length)hatQ=shuffle([...HATS,'','']);return hatQ.pop()}
  var frame=0,coming=false,M=null,eng=null,W=600,H=500,G={},BL=[],ITEMS=[],bodies=new Map(),statB=[],ST=null,lastF=null,smokeT=0,whistle=0,sigUp=false,millV=.012,sunV=.002,clockV=0,dogS={x:0,v:0,bark:0,look:1},mouseT=0,train={x:0,v:0,go:'',spin:0,cols:[]};
  const box=stage.querySelector('.shapes'),cv=stage.querySelector('.sh-cv'),real=cv.getContext('2d'),nul=document.createElement('canvas').getContext('2d'),tableEl=stage.querySelector('.sh-table'),PF=art.puffs(260),TINT=new Map();
  let ctx=real,lastT=-1;
  /* ---------- speed ---------- a picture drawn upright at a size that holds still is scaled once and then copied dot for dot on
     whole screen dots (many times cheaper than scaling the big atlas every frame). Turning or quickly growing pictures are drawn
     the usual way. Q.draw = art.draw, Q.img = drawImage of a whole canvas; both read the canvas's own position. */
  const Q=(()=>{const M=new Map();let px=0,ids=0;
    function blit(c,id,paint,x,y,w,h,flip,alpha){const m=c.getTransform&&c.getTransform();if(!m)return false;const a=m.a,d=m.d;if(!(d>0)||!a||Math.abs(m.b)+Math.abs(m.c)>d*.006)return false;
      const pw=Math.round(Math.abs(w*a)),ph=Math.round(h*d);if(!(pw*ph>1200)||pw*ph>2e6)return false;const fl=(a<0)!==!!flip,k=id+(fl?'-':'+')+pw+'x'+ph,now=frame;let e=M.get(k);if(!e)M.set(k,e={n:0,c:null,t:now});
      if(!e.c){if(now-e.t>2)e.n=0;e.t=now;if(++e.n<3)return false;const s=e.c=document.createElement('canvas');s.width=pw;s.height=ph;const q=s.getContext('2d');if(fl){q.translate(pw,0);q.scale(-1,1)}paint(q,pw,ph);px+=pw*ph;
        if(px>6e6||M.size>300)for(const[i,o]of[...M].sort((p,q)=>p[1].t-q[1].t)){if(o===e||px<=4e6&&M.size<=200)break;if(o.c){px-=o.c.width*o.c.height;o.c.width=o.c.height=0}M.delete(i)}}
      e.t=now;const X=x+w/2,Y=y+h/2,ga=c.globalAlpha;if(alpha!=null)c.globalAlpha=ga*Math.max(0,Math.min(1,alpha));c.setTransform(1,0,0,1,0,0);c.drawImage(e.c,Math.round(m.a*X+m.c*Y+m.e-pw/2),Math.round(m.b*X+m.d*Y+m.f-ph/2));c.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);if(alpha!=null)c.globalAlpha=ga;return true}
    return{clear(){M.clear();px=0},
      img(c,im,x,y,w,h){if(!blit(c,im._q||(im._q='#'+ ++ids),(q,pw,ph)=>q.drawImage(im,0,0,pw,ph),x,y,w,h))c.drawImage(im,x,y,w,h)},
      draw(c,n,x,y,w,o){o=o||{};const r=o.rot||0,sx=o.sx==null?1:o.sx,sy=o.sy==null?1:o.sy,s=art.size(AK,n);if(o.alpha!=null&&o.alpha<=.003)return true;
        if(r<.005&&r>-.005&&sx>0&&sy>0&&s[0]>1){const W=w*sx,H=(o.h||w*s[1]/s[0])*sy,ax=o.ax==null?.5:o.ax,ay=o.ay==null?.5:o.ay;if(blit(c,n,(q,pw,ph)=>art.draw(q,AK,n,pw/2,ph/2,pw,{h:ph}),x-W*(o.flip?1-ax:ax),y-H*ay,W,H,o.flip,o.alpha))return true}
        return art.draw(c,AK,n,x,y,w,o)}}})();
  /* grey wood -> painted wood, once per picture and colour */
  function tint(n,col){const id=n+col;let c=TINT.get(id);if(c!==undefined)return c;const a=art._A.get(AK);if(!a||!a.ok||!a.map[n])return null;const s=art.size(AK,n);c=document.createElement('canvas');c.width=s[0];c.height=s[1];const x=c.getContext('2d');
    x.fillStyle=col;x.fillRect(0,0,s[0],s[1]);x.globalCompositeOperation='hard-light';art.draw(x,AK,n,s[0]/2,s[1]/2,s[0]);x.globalCompositeOperation='destination-in';art.draw(x,AK,n,s[0]/2,s[1]/2,s[0]);TINT.set(id,c);return c}
  function put(c,im,x,y,w,o={}){if(!im)return;const h=w*im.height/im.width;c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);c.scale((o.flip?-1:1)*(o.sx||1),o.sy||1);if(o.alpha!=null)c.globalAlpha*=o.alpha;Q.img(c,im,-w*(o.ax==null?.5:o.ax),-h*(o.ay==null?.5:o.ay),w,h);c.restore()}
  const D=(c,n,x,y,w,o)=>c===ctx?Q.draw(c,n,x,y,w,o):art.draw(c,AK,n,x,y,w,o);
  /* where the face sits on each shape: [x, y, eye width] on the 100 x 100 plan; and where each shape ends below and above */
  const FACE={circle:[50,46,.5],square:[50,46,.5],triangle:[50,63,.4],star:[50,53,.36],heart:[50,38,.5],diamond:[50,47,.42],oval:[50,46,.5],rectangle:[50,46,.46],hexagon:[50,46,.5],pentagon:[50,50,.46],moon:[27,50,.24]};
  const FOOT={circle:[6,94],square:[8,92],triangle:[6,90],star:[7,92],heart:[6,88],diamond:[4,96],oval:[18,82],rectangle:[24,76],hexagon:[10,90],pentagon:[6,90],moon:[6,94]},LEG=15;
  const psize=()=>G.hs*(mode==='color'?.66:1);
  const seen=(x,y)=>{const r=box.getBoundingClientRect();lastF={x:x-r.left,y:y-r.top,t:frame}};
  const gaze=(x,y,ph)=>{if(lastF&&frame-lastF.t<220){const dx=lastF.x-x,dy=lastF.y-y,l=Math.hypot(dx,dy)||1,k=Math.min(1,l/70);return[dx/l*k,dy/l*k]}const a=Math.floor((frame+ph)/140)*2.4+ph;return[Math.cos(a)*.7,Math.sin(a*1.7)*.4]};

  /* ---------- layout ---------- */
  function plan(){const r=box.getBoundingClientRect();W=Math.max(120,r.width);H=Math.max(120,r.height);const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*d);cv.height=Math.round(H*d);G={d,wide:W>H*1.02};box.classList.toggle('sh-sm',W<700||H<460)}
  function board(){const hs=[...holesEl.children],n=hs.length||4,ww=1.24,en=1.62,wide=G.wide;
    /* one train, or two tracks when one would make the homes too small */
    const h1=Math.min((W-26)/(en+n*ww+.06),H*(wide?.222:.17)),k1=Math.floor(n/2),h2=Math.min((W-14)/Math.max(en+k1*ww,(n-k1)*ww),H*.128),two=h2>h1*1.12,S=Math.max(44,two?h2:h1);
    const rowH=S*1.44,rail1=wide&&!two?H*.605:H*(two?.075:.16)+rowH,rail2=rail1+rowH*1.04;
    Object.assign(G,{hs:S,two,k1,rails:two?[rail1,rail2]:[rail1],ww:S*ww,ew:S*en,wr:S*.155});
    const pc=pile.children.length,ps=psize(),last=G.rails[G.rails.length-1];G.top=last+S*.1;G.floor=H-(wide?Math.max(12,H*.035):14);
    const gap=ps*1.07;let left=wide?W*.17:W*.02,avail=wide?W*.66:W*.96,cols=Math.max(1,Math.min(pc,Math.floor(avail/gap))),rows=Math.ceil(pc/cols);
    /* upright screens get a ledge for the people, and the blocks lie on the floor under it */
    G.ledge=wide?0:Math.min(G.top+S*.2+rows*ps*(1+LEG/100)*1.0+ps*.1,G.floor-S*.5);const base=G.ledge||G.floor;
    /* the homes: page elements over the painted wagons */
    const total=two?0:S*en+n*G.ww,x0=two?6:Math.max(8,(W-total)/2);G.trainX=x0;
    hs.forEach((h,i)=>{const row=two&&i>=k1?1:0,j=row?i-k1:i,wx=(row?(W-(n-k1)*G.ww)/2:x0+S*en)+j*G.ww,rail=G.rails[row],wy=rail-G.wr*1.3-G.ww*.985;h._row=row;h._w={x:wx,y:wy,rail};
      const bk=h._basket,w=S*(bk?1.12:1),ht=S*(bk?.86:1),cx=wx+G.ww/2,cy=wy+G.ww*(bk?.6:.487);h._r={x:cx,y:cy,s:S};h.style.left=(cx-w/2).toFixed(1)+'px';h.style.top=(cy-ht/2).toFixed(1)+'px';h.style.width=w.toFixed(1)+'px';h.style.height=ht.toFixed(1)+'px'});
    if(!train.cols.length||coming||train.cols.length<n){const c=shuffle(['#4F8FC4','#5FA765','#E3A82E','#D9614B','#9A78BE','#E08A4A','#58AFA8']);train.cols=c}
    /* the people: they stand in a row (or on each other's heads when there are many) */
    [...pile.children].forEach((p,i)=>{const row=Math.floor(i/cols),inrow=Math.min(cols,pc-row*cols),x=left+avail/2+((i%cols)-(inrow-1)/2)*gap,f=FOOT[p._shape],y=base-row*ps*(1+LEG/100)*.99-((f[1]+LEG-50)/100)*ps*p._sc;
      p.style.width=p.style.height=ps.toFixed(1)+'px';p._s=ps;p._x=x;p._y=y;p._dx=x+(coming?W*.2:0);p._dy=y;p._rx=x;seat(p)});
    tableEl.style.top=G.top+'px';
    if(coming){coming=false;train.x=W+40;train.go='in';hs.forEach(h=>h.dataset.f='0')}else{train.x=0;train.go='';train.v=0}
    holesEl.style.transform=train.x?`translateX(${train.x}px)`:'';
    scenery();if(M)world();if(!BL.length)firstBlocks()}
  const seat=p=>{p.style.left=(p._x-p._s/2).toFixed(1)+'px';p.style.top=(p._y-p._s/2).toFixed(1)+'px'};
  function depart(){train.go='out';train.v=0;whistle=50;tone(660,.5,'triangle',.1);tone(880,.5,'triangle',.08,.03);sigUp=true}

  /* ---------- things with weight (Matter) ---------- */
  const KIND={square:{w:1,h:1,p:'b-square',im:[176,184]},tri:{w:1,h:.86,p:'b-tri'},circle:{w:1,h:1,p:'b-circle'},rect:{w:2,h:.5,p:'b-rect'},half:{w:1,h:.5,p:'b-half'},arch:{w:2,h:1,p:'b-arch'}};
  const MADE={house:{w:1.25,h:1.75,p:'c-house'},ice:{w:.95,h:1.75,p:'c-ice'},tree:{w:1.2,h:1.75,p:'c-tree'},car:{w:2,h:1.2,p:'c-car'},boat:{w:1.9,h:1.5,p:'c-boat'},rocket:{w:1.05,h:1.8,p:'c-rocket'},snail:{w:1.9,h:1.4,p:'c-snail'}};
  /* top on bottom makes ...; '*' = any way round */
  const MIX={'tri/square':'house','circle/tri':'ice','tri/tri':'tree','rect/circle':'car','circle/rect':'car','tri/rect':'boat','tri/circle':'rocket','circle/half':'snail','half/circle':'snail'};
  const PAL=COL.map(c=>c[1]),unit=()=>G.wide?Math.min(G.hs*.6,W*.085):Math.min(W*.155,90);
  function addBlock(kind,x,y,col,o={}){const b=Object.assign({kind,made:!!MADE[kind],col:col||pick(PAL),x,y,a:0,sp:art.spring(.16,.84),ph:rint(0,300),t:frame},o);BL.push(b);if(M)embody(b);
    if(BL.length>18){const i=BL.findIndex(q=>q.made&&!q.held);const k=BL[i<0?0:i];if(k!==b){gone(k);poof(k.x,k.y,6)}}return b}
  function dims(b){const k=MADE[b.kind]||KIND[b.kind],u=unit();return[k.w*u,k.h*u]}
  function embody(b){const[w,h]=dims(b),B=M.Bodies,o={friction:.75,frictionStatic:1.1,restitution:.06,density:.002,slop:.04};let q;
    if(b.kind==='circle')q=B.circle(b.x,b.y,w/2,o,28);
    else if(b.kind==='tri'){q=B.fromVertices(b.x,b.y,[[{x:0,y:h},{x:w,y:h},{x:w/2,y:0}]],o);b.off=h/6}
    else if(b.kind==='half'){const v=[{x:0,y:h},{x:w,y:h}];for(let i=1;i<9;i++)v.push({x:w/2+Math.cos(-i*Math.PI/9)*w/2,y:h+Math.sin(-i*Math.PI/9)*h});q=B.fromVertices(b.x,b.y,[v],o);b.off=h*.07}
    else q=B.rectangle(b.x,b.y,w,h,Object.assign(o,{chamfer:{radius:Math.min(w,h)*.06}}));
    if(b.a)M.Body.setAngle(q,b.a);b.body=q;q.plugin={b};M.Composite.add(eng.world,q)}
  function gone(b){if(b.body)M.Composite.remove(eng.world,b.body);b.body=null;const i=BL.indexOf(b);if(i>=0)BL.splice(i,1)}
  function pbody(p){if(!M||bodies.has(p)||p._in)return;const f=FOOT[p._shape],s=p._s*p._sc/100,w=Math.max(34,p._s*p._sc*(p._shape==='moon'?.5:.84)),h=(f[1]+LEG-f[0])*s,off=((f[0]+f[1]+LEG)/2-50)*s;
    const q=M.Bodies.rectangle(p._x,p._y+off,w,h,{inertia:Infinity,friction:.6,frictionStatic:2,restitution:0,density:.0022,slop:.04});p._off=off;q.plugin={p};bodies.set(p,q);M.Composite.add(eng.world,q)}
  function lift(p){const q=bodies.get(p);if(q){M.Composite.remove(eng.world,q);bodies.delete(p)}}
  function hop(p){const q=bodies.get(p);if(q&&M){M.Sleeping.set(q,false);M.Body.setVelocity(q,{x:0,y:-4.2})}}
  const settle=p=>{if(p.isConnected&&!p._in&&!p.classList.contains('dragging'))pbody(p)};
  /* let go over the table: the shape stays where the child put it and drops onto whatever is there */
  function putDown(p){const m=/translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(p.style.transform);if(!m)return false;p._x=clamp(p._x+ +m[1],p._s*.45,W-p._s*.45);p._y=clamp(p._y+ +m[2],p._s*.4,(G.floor||H)-p._s*.6*p._sc);p.style.transform='';seat(p);thud();return true}
  function world(){M.Composite.clear(eng.world,false);bodies.clear();const o={isStatic:true,friction:.9},B=M.Bodies;const th=200;
    const S=[B.rectangle(W/2,G.floor+th/2,W*3,th,o),B.rectangle(-th/2,H/2,th,H*6,o),B.rectangle(W+th/2,H/2,th,H*6,o)];if(G.ledge)S.push(B.rectangle(W/2,G.ledge+7,W*.97,14,o));M.Composite.add(eng.world,S);
    for(const b of BL){b.body=null;const[w,h]=dims(b);b.x=clamp(b.x,w/2,W-w/2);b.y=Math.min(b.y,G.floor-h/2-1);embody(b)}for(const p of pile.children)if(!p.classList.contains('dragging'))pbody(p)}
  function firstBlocks(){const u=unit(),f=G.floor,L=u*.62,Rr=W-u*.62,lay=G.wide?pick([0,1,2]):3;const at=(k,x,y)=>addBlock(k,x,y);
    if(lay===0){at('square',L,f-u*.5);at('square',L+u*1.05,f-u*.5);at('rect',L+u*.52,f-u*1.25);at('tri',Rr,f-u*.43);at('half',Rr-u*1.1,f-u*.25);at('circle',L+u*.52,f-u*2)}
    else if(lay===1){at('arch',L+u*.5,f-u*.5);at('tri',L+u*.5,f-u*1.43);at('square',Rr,f-u*.5);at('circle',Rr-u*1.08,f-u*.5);at('rect',Rr-u*.5,f-u*1.25)}
    else if(lay===2){at('rect',L+u*.5,f-u*.25);at('square',L,f-u);at('half',L+u,f-u*.75);at('square',Rr,f-u*.5);at('tri',Rr-u*1.1,f-u*.43);at('circle',Rr,f-u*1.5)}
    else{at('square',W*.14,f-u*.5);at('tri',W*.36,f-u*.43);at('circle',W*.56,f-u*.5);at('rect',W*.8,f-u*.25);at('half',W*.8,f-u*.75)}}
  /* the engine that makes things fall comes from its own file; without it the table simply keeps things where they are put */
  (function(){const use=()=>{if(!g.alive||M||!window.Matter)return;M=window.Matter;eng=M.Engine.create({enableSleeping:true});eng.gravity.y=1.15;M.Events.on(eng,'collisionStart',e=>{for(const q of e.pairs){const v=Math.hypot(q.bodyA.velocity.x-q.bodyB.velocity.x,q.bodyA.velocity.y-q.bodyB.velocity.y);if(v>3.4&&frame-(use.t||-9)>5){use.t=frame;tone(180+Math.random()*120,.07,'triangle',Math.min(.14,v*.014),0,90);noise(.04,900,2,Math.min(.1,v*.01));for(const b of[q.bodyA,q.bodyB])if(b.plugin&&b.plugin.b)b.plugin.b.sp.kick(Math.min(.12,v*.012))}}});
      if(holesEl.children.length)world()};if(window.Matter)return void g.later(use,0);let s=document.querySelector('script[data-matter]');if(!s){s=document.createElement('script');s.src='matter.min.js';s.dataset.matter='1';document.head.appendChild(s)}s.addEventListener('load',use)})();
  g.onEnd(()=>{if(M&&eng){M.Events.off(eng);M.Composite.clear(eng.world,false);M.Engine.clear(eng)}});

  /* fingers on the painted world: blocks first, then the scenery */
  fingers(cv,{down(f){lastF={x:f.x,y:f.y,t:frame};const b=blockAt(f.x,f.y);if(b){if(b.held)return;f.data.b=b;b.held=f;b.gx=b.x-f.x;b.gy=b.y-f.y;b.sp.kick(.1);b.hold=frame;BL.splice(BL.indexOf(b),1);BL.push(b);tone(420,.07,'triangle');if(b.body)M.Sleeping.set(b.body,false);return}
      const i=itemAt(f.x,f.y);if(i){poke(i);return}for(let k=0;k<3;k++)PF.add({key:AK,name:'shaving',x:f.x,y:f.y,vx:(Math.random()-.5)*4,vy:-2-Math.random()*2,g:.16,size:G.hs*.16,rot:Math.random()*6,vr:.1,life:44});tone(220,.05,'triangle',.08)},
    move(f){lastF={x:f.x,y:f.y,t:frame}},
    up(f){const b=f.data.b;if(!b)return;b.held=null;b.free=frame;if(b.body){M.Body.setVelocity(b.body,{x:clamp(f.vx*.5,-14,14),y:clamp(f.vy*.5,-14,14)})}
      if(Math.hypot(f.x-f.sx,f.y-f.sy)<9){if(frame-b.hold>42&&b.made)split(b);else tapBlock(b)}}});
  function blockAt(x,y){for(let i=BL.length-1;i>=0;i--){const b=BL[i],[w,h]=dims(b),c=Math.cos(-b.a),s=Math.sin(-b.a),dx=x-b.x,dy=y-b.y,X=dx*c-dy*s,Y=dx*s+dy*c;if(Math.abs(X)<Math.max(w/2,24)+6&&Math.abs(Y)<Math.max(h/2,24)+6)return b}return null}
  const jump=(b,x,y,s)=>{if(!b.body)return;M.Sleeping.set(b.body,false);M.Body.setVelocity(b.body,{x,y});if(s!=null)M.Body.setAngularVelocity(b.body,s)};
  const bit=(n,x,y,o)=>PF.add(Object.assign({key:AK,name:n,x,y,vx:(Math.random()-.5)*3,vy:-2.4-Math.random()*1.6,g:.03,size:G.hs*.26,life:58},o));
  function poof(x,y,n=9){for(let i=0;i<n;i++){const a=i/n*6.28;PF.add({key:AK,name:i%3?'shaving':'tstar',x,y,vx:Math.cos(a)*4.4,vy:Math.sin(a)*4.4-1.5,g:.14,size:G.hs*(i%3?.17:.24),rot:a,vr:.12,life:46})}}
  const wood=h=>{for(let i=0;i<7;i++)PF.add({key:AK,name:'shaving',x:h._r.x+train.x,y:h._r.y,vx:(Math.random()-.5)*8,vy:-2-Math.random()*4,g:.2,size:G.hs*.17,rot:Math.random()*6,vr:.15,life:46})};
  function tapBlock(b){b.sp.kick(.24);learn.played('shapes','create.make');const k=b.kind;
    if(!b.made){jump(b,(Math.random()-.5)*2,-5,(Math.random()-.5)*.16);tone({square:330,tri:440,circle:392,rect:294,half:349,arch:262}[k],.16,'triangle',.14);return}
    if(k==='house'){b.act=130;plink(1.5);plink(1.9)}
    if(k==='tree'){sparkle();for(let i=0;i<4;i++)bit('theart',b.x,b.y-G.hs*.4)}
    if(k==='ice'){squish();for(let i=0;i<3;i++)bit('theart',b.x,b.y-G.hs*.5)}
    if(k==='car'){b.act=120;b.dir=b.x>W/2?-1:1;tone(520,.14,'square',.05);tone(440,.2,'square',.05,.16)}
    if(k==='boat'){b.act=160;tone(300,.3,'triangle',.12);tone(380,.4,'triangle',.1,.16)}
    if(k==='rocket'){b.act=60;whoosh(true)}
    if(k==='snail'){b.act=260;b.dir=1;squish()}}
  function split(b){const u=unit(),q=b.from||['square','tri'];gone(b);poof(b.x,b.y,10);pop(.7);q.forEach((k,i)=>{const n=addBlock(k,clamp(b.x+(i?-1:1)*u*.6,u,W-u),b.y-i*u*.3,b.cols&&b.cols[i]);jump(n,(i?-1:1)*3,-5,.05)})}
  /* two blocks that belong together turn into a toy, when a child has just put them there */
  function meet(){for(let i=0;i<BL.length;i++)for(let j=0;j<BL.length;j++){const a=BL[i],b=BL[j];if(i===j||a.made||b.made||!(a.held||b.held||frame-(a.free||-999)<70||frame-(b.free||-999)<70))continue;const m=MIX[a.kind+'/'+b.kind];if(!m)continue;
      const[aw,ah]=dims(a),[bw,bh]=dims(b),dy=b.y-a.y,dx=Math.abs(a.x-b.x);if(dy<(ah+bh)*.2||dy>(ah+bh)*.5+unit()*.16||dx>Math.max(aw,bw)*.4)continue;
      if(a.held&&!a.near){a.near=frame;continue}if(a.held&&frame-a.near<9)continue;
      for(const q of[a,b])if(q.held){q.held.data.b=null;q.held=null}
      const x=b.x,y=Math.min(b.y,G.floor-MADE[m].h*unit()/2-2);gone(a);gone(b);const n=addBlock(m,x,y,null,{from:[a.kind,b.kind],cols:[a.col,b.col]});n.sp.kick(.34);poof(x,y,14);chime(2);chime(5);learn.saw('shapes','create.make',m);rewards.discover('shapes.made.'+m,{house:'🏠',ice:'🍦',tree:'🎄',car:'🚗',boat:'⛵',rocket:'🚀',snail:'🐌'}[m],{house:'Square + triangle = house',ice:'Triangle + circle = ice cream',tree:'Triangle + triangle = tree',car:'Rectangle + circle = car',boat:'Rectangle + triangle = boat',rocket:'Circle + triangle = rocket',snail:'Half circle + circle = snail'}[m]);
      if(BL.filter(q=>!q.made).length<5)g.later(()=>{const c=pick(ITEMS.filter(i=>/^cloud/.test(i.id)));if(c)dropFrom(c)},900);return}
    for(const a of BL)if(a.near&&frame-a.near>30)a.near=0}

  /* ---------- the painted landscape ---------- */
  const itAt=id=>ITEMS.find(i=>i.id===id);
  function itemAt(x,y){let r=null;for(const i of ITEMS){const w=Math.max(i.w,52)/2,h=Math.max(i.h,52)/2;if(Math.abs(x-i.x)<w&&Math.abs(y-i.y)<h)r=i}
    /* the engine and the dog */const ex=G.trainX+train.x,ey=G.rails[0];if(x>ex&&x<ex+G.ew&&y>ey-G.hs*1.5&&y<ey)r={id:'engine',sp:SPE};if(dogS.w&&Math.abs(x-dogS.x)<dogS.w*.6&&y>dogS.y-dogS.w&&y<dogS.y+8)r={id:'dog',sp:SPE2};return r}
  const SPE=art.spring(.14,.86),SPE2=art.spring(.14,.86);
  function dropFrom(c){const b=addBlock(pick(['square','tri','circle','rect','half','square','tri']),clamp(c.x,unit(),W-unit()),c.y+c.h*.3);b.sp.kick(.2);jump(b,(Math.random()-.5)*3,1,(Math.random()-.5)*.05);pop(.8)}
  function poke(i){i.sp.kick(.16);learn.played('shapes','think.cause');const d=i.id;
    if(d==='sun'){sunV=.16;sparkle()}else if(/^cloud/.test(d)){dropFrom(i)}
    else if(d==='fir'||d==='oak'){thud();for(let k=0;k<5;k++)bit(d==='oak'?'theart':'tstar',i.x+(Math.random()-.5)*i.w*.6,i.y-i.h*.1,{vy:-1,g:.16,life:70})}
    else if(d==='station'){clockV=.5;tone(880,.7,'sine',.12);tone(1320,.6,'sine',.06,.02);tone(880,.7,'sine',.1,.4);mouseT=170}
    else if(d==='mill'){millV=.3;whoosh(true)}
    else if(d==='signal'){sigUp=!sigUp;tone(sigUp?700:480,.1,'square',.05);thud();if(sigUp){whistle=40;puffUp(3)}}
    else if(d==='engine'){whistle=60;tone(660,.35,'triangle',.12);tone(880,.35,'triangle',.1,.02);tone(660,.5,'triangle',.12,.42);tone(880,.5,'triangle',.1,.44);puffUp(5);for(const p of holesEl.querySelectorAll('.piece')){p._mood='laugh';p._mt=60;p._sp.kick(.14)}}
    else if(d==='dog'){dogS.bark=70;dogS.v=(dogS.x>W/2?-1:1)*7;tone(420,.09,'square',.07,0,260);tone(460,.12,'square',.07,.16,250);bit('theart',dogS.x,dogS.y-dogS.w)}}
  const puffUp=n=>{for(let k=0;k<n;k++)PF.add({key:AK,name:'puff',x:G.trainX+train.x+G.ew*.28,y:G.rails[0]-G.hs*1.42,vx:.8+Math.random()*1.4,vy:-1.4-Math.random()*1.4-k*.25,drag:.985,size:G.hs*(.26+Math.random()*.2),grow:.35,life:80,rot:Math.random()*.4,alpha:.95})};
  function scenery(){const S=G.hs,wide=G.wide,y0=wide?G.rails[0]-S*1.02:Math.max(H*.1,G.rails[0]-S*1.02),mk=(id,x,y,w,asp,o)=>{const p=itAt(id);return Object.assign({id,x,y:y-w*asp/2,w,h:w*asp,base:y,sp:p?p.sp:art.spring(.12,.9)},o)},k=wide?Math.min(H*.2,W*.13):Math.min(H*.1,W*.2);
    const spots=wide?shuffle0():null;G.y0=y0;
    if(wide){const xs=[.23,.39,.545,.7,.845],ids=spots;ITEMS=[mk('sun',W*.075,k*1.05,k*.95,1),mk('cloud1',W*.285,k*.66,k*.95,170/300,{str:1}),mk('cloud2',W*.685,k*.56,k*.72,130/220,{str:1})];
      const spec={fir:[.75,300/190],oak:[.9,290/230],station:[1.25,1],mill:[.72,330/190],signal:[.42,320/110]};ids.forEach((id,i)=>{const[w,a]=spec[id];ITEMS.push(mk(id,W*xs[i],y0+k*(i%2?.12:.02),k*w,a))})}
    else ITEMS=[mk('sun',W*.13,H*.115,W*.2,1),mk('cloud1',W*.42,H*.07,W*.22,170/300,{str:1}),...(G.two?[mk('fir',W*.93,G.rails[1]-S*1.2,W*.1,300/190)]:[mk('mill',W*.62,y0,k*.7,330/190),mk('oak',W*.84,y0,k*.8,290/230)])];
    dogS.w=wide?S*.86:Math.min(S*.8,W*.17);dogS.y=G.floor+S*.05;if(!dogS.x)dogS.x=wide?W*.83:W*.5;dogS.x=clamp(dogS.x,dogS.w,W-dogS.w);
    /* still things painted once */
    ST=document.createElement('canvas');ST.width=cv.width;ST.height=cv.height;const c=ST.getContext('2d');c.setTransform(G.d,0,0,G.d,0,0);
    c.save();c.beginPath();c.rect(0,0,W,G.top+2);c.clip();const hw=Math.max(W*1.12,H*.9),hy=y0-hw*.05;D(c,'hill1',W*.46,hy-hw*.075,hw,{ay:0});D(c,'hill2',W*.54,hy,hw,{ay:0});c.fillStyle='#5C9049';c.fillRect(0,hy+hw*.21,W,H);
    if(G.top>hy+hw*.21){const q=c.createLinearGradient(0,hy+hw*.18,0,G.top);q.addColorStop(0,'rgba(92,144,73,0)');q.addColorStop(1,'rgba(40,80,40,.55)');c.fillStyle=q;c.fillRect(0,hy+hw*.18,W,G.top)}c.restore();
    for(const r of G.rails){const tw=S*1.5;for(let x=-tw*.2;x<W+tw;x+=tw)D(c,'track',x+tw/2,r-S*.02,tw+1,{ay:0})}
    /* the table: light on its edge, shade under the rails and in the corners */
    let q=c.createLinearGradient(0,G.top,0,G.top+S*.5);q.addColorStop(0,'rgba(70,35,8,.5)');q.addColorStop(1,'rgba(70,35,8,0)');c.fillStyle=q;c.fillRect(0,G.top,W,S*.5);q=c.createRadialGradient(W*.36,G.floor-S,S*.5,W*.5,G.floor-S*.4,W*.75);q.addColorStop(0,'rgba(255,246,214,.42)');q.addColorStop(.55,'rgba(255,246,214,0)');q.addColorStop(1,'rgba(80,40,10,.34)');c.fillStyle=q;c.fillRect(0,G.top,W,H-G.top);
    if(G.ledge){const sg=c.createLinearGradient(0,G.ledge+8,0,G.ledge+S*.4);sg.addColorStop(0,'rgba(60,28,6,.4)');sg.addColorStop(1,'rgba(60,28,6,0)');c.fillStyle=sg;c.fillRect(W*.025,G.ledge+8,W*.95,S*.4);D(c,'bogie',W/2,G.ledge-3,W*1.0,{ay:.06,h:Math.max(44,W*.09)})}}
  let ORDER=null;const shuffle0=()=>ORDER||(ORDER=shuffle(['fir','oak','station','mill','signal']));

  /* ---------- every frame ---------- */
  function tickWorld(_,T){/* two steps in one displayed frame (slow tablet): the second only moves things, it draws nowhere */ctx=T===lastT?nul:real;lastT=T;frame++;if(!G.hs)return;
    /* the train */
    if(train.go==='out'){train.v=Math.min(train.v+.22,W*.016);train.x-=train.v;if(frame%9===0)puffUp(1);if(frame%16===0)noise(.09,500,1.4,.1)}
    else if(train.go==='in'){train.v=Math.max(1.2,train.x*.075);train.x-=train.v;if(frame%12===0){puffUp(1);noise(.08,450,1.4,.08)}if(train.x<=1.2){train.x=0;train.go='';train.v=0;holesEl.querySelectorAll('.hole[data-f="0"]').forEach(h=>delete h.dataset.f);thud();SPE.kick(.12)}}
    if(train.go||train.moved){holesEl.style.transform=train.x?`translateX(${train.x.toFixed(1)}px)`:'';train.moved=!!train.go}
    train.spin-=train.v/(G.wr||20);if(whistle>0&&--whistle%8===0)puffUp(1);else if(!train.go&&frame%110===0)puffUp(1);SPE.step();SPE2.step();
    millV=lerp(millV,.012,.012);sunV=lerp(sunV,.002,.02);clockV=lerp(clockV,.004,.02);if(mouseT>0)mouseT--;else if(frame%900===700)mouseT=150;
    for(const i of ITEMS){i.sp.step();if(/^cloud/.test(i.id))i.sw=Math.sin(frame*.012+i.x)*.05+i.sp.x*.5}
    if(dogS.bark>0)dogS.bark--;if(frame%620===300&&!calmMotion())dogS.v=pick([-1,1])*3.2;dogS.v*=.97;dogS.x+=dogS.v;if(dogS.x<dogS.w*.6||dogS.x>W-dogS.w*.6){dogS.x=clamp(dogS.x,dogS.w*.6,W-dogS.w*.6);dogS.v*=-.8}dogS.spin=(dogS.spin||0)+dogS.v/(dogS.w*.09);if(Math.abs(dogS.v)>.4)dogS.look=dogS.v>0?1:-1;
    /* blocks */
    for(const b of BL){b.sp.step();const q=b.body;if(b.act>0)b.act--;if(!q){if(b.held){b.x=b.held.x+b.gx;b.y=b.held.y+b.gy}continue}
      if(b.held){M.Sleeping.set(q,false);const tx=clamp(b.held.x+b.gx,10,W-10),ty=clamp(b.held.y+b.gy,10,G.floor-8);M.Body.setVelocity(q,{x:clamp((tx-q.position.x)*.34,-34,34),y:clamp((ty-q.position.y)*.34,-34,34)-eng.gravity.y*.28});const st=b.made||b.kind==='tri'||b.kind==='half'||b.kind==='arch'?Math.PI*2:b.kind==='rect'?Math.PI:Math.PI/2;let a=q.angle%st;if(a>st/2)a-=st;if(a<-st/2)a+=st;M.Body.setAngularVelocity(q,-a*.22)}
      else if(b.act>0){if(b.kind==='car'){M.Sleeping.set(q,false);M.Body.setVelocity(q,{x:b.dir*4.6,y:q.velocity.y});if(b.x<unit()*1.1)b.dir=1;if(b.x>W-unit()*1.1)b.dir=-1;b.face=b.dir}
        if(b.kind==='snail'){M.Sleeping.set(q,false);M.Body.setVelocity(q,{x:b.dir*.9,y:q.velocity.y})}
        if(b.kind==='rocket'){M.Sleeping.set(q,false);M.Body.setVelocity(q,{x:q.velocity.x*.9,y:Math.max(-15,q.velocity.y-.95)});M.Body.setAngularVelocity(q,-q.angle*.1);if(frame%3===0)PF.add({key:AK,name:'puff',x:b.x,y:b.y+unit()*.95,vx:(Math.random()-.5)*2,vy:2.4,size:G.hs*.2,grow:.4,life:40})}}
      b.x=q.position.x;b.y=q.position.y;b.a=q.angle;if(b.y>H+200||b.x<-200||b.x>W+200){M.Body.setPosition(q,{x:W/2,y:H*.3});M.Body.setVelocity(q,{x:0,y:0})}}
    if(frame%5===0)meet();
    if(M){M.Engine.update(eng,1000/60);for(const[p,q]of bodies){if(!p.isConnected){lift(p);continue}const x=q.position.x,y=q.position.y-p._off;if(Math.abs(x-p._x)>.25||Math.abs(y-p._y)>.25){p._x=x;p._y=y;seat(p)}}}
    paintWorld()}

  /* a shape person: legs, painted body, face, hat */
  function person(c,p,x,y,s,o={}){const n=p._shape,k=s/100,f=FACE[n],ft=FOOT[n],turn=turnRound&&mode==='shape',ang=(o.rot!=null?o.rot:p._ra||0),q=p._sp.x,im=tint('s-'+n,p._col);
    if(p._mt>0&&--p._mt===0)p._mood='';const m=p._mood||'',bl=(frame+p._ph)%200<7,L=gaze(x,y,p._ph);
    c.save();c.translate(x,y);if(o.legs){const wk=o.walk&&Math.floor(frame/6)%2;D(c,wk?'legs2':'legs',0,(ft[1]-50-4)*k,s*.44,{ay:0,h:(LEG+4.5)*k,flip:wk&&Math.floor(frame/12)%2})}
    c.translate(0,(ft[1]-50)*k);c.scale(1+q,1-q);c.translate(0,-(ft[1]-50)*k);c.rotate(ang*Math.PI/180);
    if(im)Q.img(c,im,-s*268/480,-s*268/480,s*268/240,s*276/240);
    const fx=(f[0]-50)*k,fy=(f[1]-50)*k,e=f[2]*s;D(c,'f-cheeks',fx,fy+e*.17,e*1.28);D(c,m==='laugh'?'f-joy':bl?'f-blink':'f-eyes',fx+(m==='laugh'||bl?0:L[0]*e*.05),fy+(m==='laugh'||bl?0:L[1]*e*.05),e);
    D(c,m==='laugh'?'f-laugh':m==='oh'?'f-oh':'f-smile',fx,fy+e*.3,e*(m==='oh'?.24:.44));
    if(p._hat&&!turn&&!o.nohat){const hx=n==='heart'?-20*k:n==='moon'?8*k:0,hy=(ft[0]-50+(n==='heart'?1:n==='star'||n==='triangle'||n==='diamond'||n==='pentagon'?7:3))*k,hw=s*(p._hat==='hat-leaf'?.26:n==='star'||n==='moon'?.32:.42);D(c,p._hat,hx,hy,hw,{ay:.86,rot:hx?-.24:.07+q*.4})}
    c.restore()}
  function wagon(c,h,i){const w=h._w,x=w.x+train.x,S=G.hs,ww=G.ww,r=G.wr,bob=train.v?Math.sin(frame*.5+i)*1.6:0,no=h._no>0?Math.sin(h._no--*1.3)*5:0,col=h._basket||train.cols[i%train.cols.length];if(x>W+20||x<-ww-40)return;
    D(c,'hook',x+3,w.rail-r*1.7,S*.3,{ax:.7});D(c,'bogie',x+ww/2,w.rail-r*1.95,ww*.94,{ay:0,h:r*1.9});for(const k of[.22,.78])D(c,i%2?'wheel2':'wheel',x+ww*k,w.rail-r,r*2,{rot:train.spin});
    c.save();c.translate(no,bob);const y=w.y;
    if(h._basket){/* an open wagon: whoever is in it looks over the side */const top=y+ww*.42,ps=[...h.querySelectorAll('.piece')];c.fillStyle='rgba(50,25,8,.75)';c.fillRect(x+ww*.07,top+2,ww*.86,ww*.14);
      ps.forEach((p,j)=>{const nn=ps.length,X=x+ww*(.5+(nn>1?(j/(nn-1)-.5)*.52:0)),Y=top-ww*.06+(j%2)*ww*.05+hopY(p);person(c,p,X,Y,S*.5,{rot:(j%2?6:-6)})});
      if(h.classList.contains('sh-glow'))D(c,'tstar',x+ww/2,top-ww*.2+Math.sin(frame*.2)*5,S*.3);put(c,tint('hopper',col),x+ww/2,top,ww*.985,{ay:0})}
    else{put(c,tint('wagon',col),x+ww/2,y,ww*.985,{ay:0});const R=h._r,X=R.x+train.x,Y=R.y;
      if(!h.classList.contains('sh-clue')){const s=S*h._sc*.94,sw=s*268/240,sh=s*276/240,pl=h.classList.contains('sh-glow'),ph=1+Math.sin(frame*.2)*.03;c.save();c.translate(X,Y);c.rotate(h._ang*Math.PI/180);
        if(pl){const gl=tint('s-'+h._shape,'#FFF3B0');if(gl){c.globalAlpha=.9;c.drawImage(gl,-sw*.575*ph,-sw*.575*ph,sw*1.15*ph,sh*1.15*ph);c.globalAlpha=1}}
        const hi=art.size(AK,'h-'+h._shape);c.translate(0,0);D(c,'h-'+h._shape,0,(hi[1]/hi[0]*sw-sw)/2,sw);
        if(look==='outline'&&!h.dataset.f){const cv2=tint('s-'+h._shape,col);if(cv2)Q.img(c,cv2,-sw*.462,-sw*.462,sw*.924,sh*.9)}c.restore()}
      const p=h.querySelector('.piece');if(p)person(c,p,X,Y+hopY(p),S*h._sc*.93,{rot:h._ang,nohat:h._ang})}
    c.restore()}
  const hopY=p=>p._cheer!=null&&frame>p._cheer&&frame<p._cheer+170?-Math.abs(Math.sin((frame-p._cheer)*.13))*G.hs*.09:0;
  function engine(c){const x=G.trainX+train.x,y=G.rails[0],k=G.ew/520,bob=(train.v?Math.sin(frame*.6)*1.8:Math.sin(frame*.06)*.8),q=SPE.x;if(x>W+20||x<-G.ew-20)return;
    c.save();c.translate(x+G.ew/2,y);c.scale(1+q*.5,1-q);c.translate(-G.ew/2,bob);
    D(c,'mouse',412*k,(160-460)*k,100*k,{rot:Math.sin(frame*.03)*.06});c.save();D(c,'engine',G.ew/2,-460*k,G.ew,{ay:0});c.beginPath();c.rect(358*k,(102-460)*k,108*k,104*k);c.clip();D(c,'mouse',412*k,(172-460)*k,104*k,{rot:Math.sin(frame*.03)*.06});const L0=gaze(x+412*k,y-280*k,40);D(c,(frame%230)<7?'f-blink':'f-eyes',412*k+L0[0]*3,(166-460)*k+L0[1]*2,62*k);c.restore();
    /* its face */const fx=196*k,fy=(236-460)*k,L=gaze(x+fx,y+fy,7),joy=whistle>0||train.go,bl=(frame+40)%210<7;D(c,'f-cheeks',fx,fy+34*k,250*k);D(c,joy?'f-joy':bl?'f-blink':'f-eyes',fx+(joy||bl?0:L[0]*9*k),fy+(joy||bl?0:L[1]*9*k),190*k);D(c,joy?'f-laugh':'f-smile',fx,fy+62*k,(joy?96:88)*k);
    c.translate(0,-bob);for(const wx of[118,232,396])D(c,'bigwheel',wx*k,-42*k,84*k,{rot:train.spin*.6+wx});const ra=train.spin*.6;D(c,'rod',(175+Math.cos(ra)*16)*k,(-42+Math.sin(ra)*16)*k,150*k);c.restore()}
  function paintWorld(){const c=ctx,S=G.hs;c.setTransform(G.d,0,0,G.d,0,0);c.clearRect(0,0,W,H);
    const sun=itAt('sun');if(sun){D(c,'sun',sun.x,sun.y,sun.w*(1+sun.sp.x*.5),{rot:sun.ang=(sun.ang||0)+sunV});const e=sun.w*.34,L=gaze(sun.x,sun.y,90),j=sunV>.03;D(c,'f-cheeks',sun.x,sun.y+e*.16,e*1.2);D(c,j?'f-joy':(frame+90)%190<7?'f-blink':'f-eyes',sun.x+L[0]*2,sun.y-e*.05+L[1]*2,e);D(c,j?'f-laugh':'f-smile',sun.x,sun.y+e*.3,e*.46)}
    /* back of the scene: the still picture holds hills and tracks, so what stands on the hills is painted over it */
    if(ST)c.drawImage(ST,0,0,W,H);
    if(sun&&sun.y>G.y0)D(c,'sun',sun.x,sun.y,sun.w);
    for(const i of ITEMS){const s=i.sp.x;if(/^cloud/.test(i.id)){c.strokeStyle='#8B6A45';c.lineWidth=2;c.save();c.translate(i.x,-4);c.rotate(i.sw||0);c.beginPath();for(const q of[-.24,.26]){c.moveTo(i.w*q,0);c.lineTo(i.w*q,i.y-i.h*.18)}c.stroke();D(c,i.id,0,i.y+4,i.w,{sx:1+s*.4,sy:1-s*.6});D(c,(frame+i.x)%230<8?'f-blink':'f-eyes',0,i.y+4+i.h*.1,i.w*.24);D(c,'f-smile',0,i.y+4+i.h*.24,i.w*.12);c.restore()}
      else if(i.id==='mill'){D(c,'mill',i.x,i.base,i.w,{ay:1,sx:1+s*.3,sy:1-s*.4});i.ang=(i.ang||0)+millV;D(c,'blades',i.x,i.base-i.h*.76,i.w*1.35,{rot:i.ang})}
      else if(i.id==='signal'){D(c,'signal',i.x,i.base,i.w,{ay:1,rot:s*.3});i.arm=lerp(i.arm||0,sigUp?-.9:.05,.14);const y=i.base-i.h;D(c,'sarm',i.x+i.w*.05,y+i.h*.17,i.w*1.15,{ax:.1,rot:i.arm});D(c,sigUp?'lampoff':'lampr',i.x,y+i.h*.375,i.w*.4);D(c,sigUp?'lampg':'lampoff',i.x,y+i.h*.51,i.w*.4)}
      else if(i.id==='station'){const u=mouseT>0?Math.min(1,mouseT/14,(170-mouseT)/14):0;if(u>0){D(c,'mouse',i.x-i.w*.3,i.base-i.h*.72-u*i.w*.2,i.w*.27);D(c,'f-eyes',i.x-i.w*.3,i.base-i.h*.72-u*i.w*.2,i.w*.15)}D(c,'station',i.x,i.base,i.w,{ay:1,sx:1+s*.3,sy:1-s*.4});i.ang=(i.ang||0)+clockV;const cx=i.x,cy=i.base-i.h*(1-56/330),r=i.w*.05;c.strokeStyle='#2E1A0E';c.lineCap='round';c.lineWidth=Math.max(2,i.w*.012);c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.sin(i.ang)*r,cy-Math.cos(i.ang)*r);c.moveTo(cx,cy);c.lineTo(cx+Math.sin(i.ang/12+1)*r*.65,cy-Math.cos(i.ang/12+1)*r*.65);c.stroke()}
      else if(i.id!=='sun')D(c,i.id,i.x,i.base,i.w,{ay:1,rot:Math.sin(frame*.014+i.x)*.014+s*.5,sx:1+s*.3,sy:1-s*.4})}
    /* trains stand in front of the hills */
    const hs=[...holesEl.children];hs.forEach((h,i)=>{if(h._w)wagon(c,h,i)});engine(c);
    const drawB=b=>{const k=MADE[b.kind]||KIND[b.kind],u=unit(),w=k.w*u,q=b.sp.x,nat=art.size(AK,k.p),dw=b.made?w*1.12:w*nat[0]/(nat[0]-16);
      if(!b.held&&b.y>G.floor-k.h*u*.62){c.fillStyle='rgba(60,28,6,.22)';c.beginPath();c.ellipse(b.x+4,G.floor+3,w*.54,u*.09,0,0,7);c.fill()}
      const a=b.a+(b.kind==='boat'&&b.act>0?Math.sin(frame*.16)*.12:0),im=b.made?null:tint(k.p,b.col),co=Math.cos(a),si=Math.sin(a),off=-(b.off||0);c.save();c.translate(b.x-si*off,b.y+co*off);c.rotate(a);c.scale((1+q)*(b.made&&b.face===-1?-1:1),1-q);
      if(b.made){if(b.kind==='house'&&b.act>0){const u2=Math.min(1,b.act/12,(130-b.act)/12);D(c,'mouse',w*.1,-k.h*u*.36-u2*u*.26,u*.44);D(c,'f-eyes',w*.1,-k.h*u*.36-u2*u*.26,u*.24)}D(c,k.p,0,0,dw);if(b.kind==='snail'||b.kind==='car'){const X=b.kind==='snail'?w*.38:w*.06,Y=b.kind==='snail'?-u*.02:-u*.32;D(c,(frame+b.ph)%190<7?'f-blink':'f-eyes',X,Y,u*.36)}else if(b.kind==='ice'||b.kind==='rocket'||b.kind==='tree'){const Y=b.kind==='ice'?-u*.38:b.kind==='tree'?u*.36:u*.24;D(c,'f-cheeks',0,Y+u*.07,u*.52);D(c,b.sp.x>.05?'f-joy':(frame+b.ph)%190<7?'f-blink':'f-eyes',0,Y,u*.42);D(c,'f-smile',0,Y+u*.13,u*.2)}}
      else if(im)Q.img(c,im,-dw/2,-dw*im.height/im.width/2+dw*.022,dw,dw*im.height/im.width);c.restore()};
    for(const b of BL)if(!b.held)drawB(b);
    dog(c);
    /* people */
    const ps=[...pile.children],draw1=p=>{const drag=p.classList.contains('dragging'),m=drag&&/translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(p.style.transform);const tx=p._x+(m?+m[1]:0),ty=p._y+(m?+m[2]:0),ox=p._dx;p._dx=lerp(p._dx,tx,drag?.8:.42);p._dy=lerp(p._dy,ty,drag?.8:.5);p._sp.step();const t=p._ang+(turnRound&&mode==='shape'?0:drag?Math.sin(frame*.25)*7:p._tilt*.35+Math.sin((frame+p._ph)*.03)*1.6),a=p._ra==null?t:p._ra;p._ra=lerp(a,t+(Math.abs(t-a)>180?(t>a?-360:360):0),.3);
        const s=p._s*p._sc*(drag?1.12:1);if(!drag){const by=G.ledge&&p._y<G.ledge?G.ledge:G.floor;if(by-p._dy<s*.85){c.fillStyle='rgba(60,28,6,.26)';c.beginPath();c.ellipse(p._dx+5,by+2,s*.36,s*.055,0,0,7);c.fill()}}
        person(c,p,p._dx,p._dy,s,{legs:1,walk:drag||Math.abs(p._dx-ox)>1.4})};
    ps.forEach(p=>{if(!p.classList.contains('dragging'))draw1(p)});for(const p of holesEl.querySelectorAll('.piece'))p._sp.step();
    PF.draw(c);for(const b of BL)if(b.held)drawB(b);ps.forEach(p=>{if(p.classList.contains('dragging'))draw1(p)})}
  function dog(c){const w=dogS.w,x=dogS.x,y=dogS.y,fl=dogS.look<0,q=SPE2.x,h=w*250/330,b=dogS.bark>0;c.fillStyle='rgba(60,28,6,.24)';c.beginPath();c.ellipse(x,y+2,w*.48,w*.06,0,0,7);c.fill();
    c.save();c.translate(x,y);c.scale((fl?-1:1)*(1+q*.5),1-q);D(c,'dog',0,0,w,{ay:.97});const hy=-h*.8-(b?Math.abs(Math.sin(frame*.3))*w*.07:0),hx=w*.33;D(c,'doghead',hx,hy,w*.6,{rot:b?-.14:Math.sin(frame*.03)*.05});const L=gaze(x+(fl?-hx:hx),y+hy,20);D(c,b?'f-joy':(frame+20)%180<7?'f-blink':'f-eyes',hx+w*.05+L[0]*(fl?-1:1)*2,hy-w*.07+L[1]*2,w*.26);c.restore()}
  g.listen(box,'pointermove',e=>seen(e.clientX,e.clientY));g.listen(box,'pointerdown',e=>seen(e.clientX,e.clientY),true);
  const ro=new ResizeObserver(()=>{const r=box.getBoundingClientRect();if(Math.abs(r.width-W)<3&&Math.abs(r.height-H)<3||!r.width)return;const kw=r.width/W,kh=r.height/H;plan();for(const b of BL){b.x*=kw;b.y*=kh;b.a=0}board()});ro.observe(box);g.onEnd(()=>ro.disconnect());

  plan();round();g.loop(tickWorld);
  g.hint=()=>{const p=pile.querySelector('.piece');if(!p)return null;const h=[...holesEl.children].find(h=>fits(p,h));return h?{from:p,to:h}:p};
  GAMES.shapes._debug={get mode(){return mode},get gaps(){return 0},get blocks(){return BL},get items(){return ITEMS},poke,addBlock,get M(){return M},get look(){return look},get turn(){return turnRound},place:(k)=>{const p=pile.querySelector(`.piece[data-k="${k}"]`),h=[...holesEl.children].find(h=>p&&fits(p,h));return p&&h?place(p,h):false}};
  /* keyboard: Tab to a shape, Enter to pick it up, Tab to a home, Enter to drop; R turns the held shape */
  g.key(e=>{const t=document.activeElement;
    if((e.key==='r'||e.key==='R')&&(held||t&&t.classList.contains('piece'))){const p=held||t;if(turnRound){p._ang=(p._ang+45)%360;sfxSlide(true)}return true}
    if(e.key!=='Enter'&&e.key!==' ')return false;
    if(t&&t.classList.contains('piece')&&t.parentElement===pile){held&&held.classList.remove('held');held=t;t.classList.add('held');tone(600,.08,'triangle');holesEl.querySelector('.hole:not([data-f])')?.focus();return true}
    if(t&&t.classList.contains('hole')&&held){const ok=place(held,t);held.classList.remove('held');if(ok){held=null;pile.querySelector('.piece')?.focus()}return true}
    if(!held){pile.querySelector('.piece')?.focus();return true}return false});
}});
