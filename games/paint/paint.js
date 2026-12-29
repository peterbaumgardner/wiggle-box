/* ---------------- Magic Paint ----------------
   One slim bar of category buttons (colours, brushes, stamps, magic, paper, eraser, undo, redo) plus a strip of quick
   colours, one tap each. Portrait screens put them under the paper, landscape screens down the right side, so the paper
   keeps the long side. Each category opens a pop-up menu over the paper.
   Several children paint at once: every finger keeps the colour, brush and size it started with, so one child picking a
   new colour never changes another child's line half-way. Party mode (in Magic) gives every new finger its own colour.
   Layers, bottom to top: the paper colour (board background), ink (everything the child paints; the eraser cuts it
   back to the paper), outline pages (coloring pictures, letters, numbers; never erased), the mirror guide.
   Passive learning, on screen (spoken too if Talk is switched on in Magic):
   - "art talk": after each stroke the game describes it (colour + line kind: straight across, wavy, zigzag, loop,
     spiral, corners), the way early-years art teachers describe a child's marks instead of judging them
   - colour names on every pick, a mixing pot (red + yellow = orange; add white for light, black for dark)
   - stamps say what they are and count themselves (3 stars!); shape stamps tell their sides; ABC stamps give a word;
     123 stamps come with a ten-frame of dots
   - coloring pages built from named shapes (the roof is a triangle); a number page to count by coloring; letter pages
   - symmetry words for mirror and snowflake magic; size words for brushes
   Picture book (a timeline): New paper, or picking a colouring page, sends the drawing zooming away into the book and
   leaves fresh white paper. The book (📄 menu) keeps every picture, oldest to newest; tapping one brings it back to keep
   drawing on. The picture on the paper is saved too, so it is still there next time. Storage: games/paint/paint-book.js. */
defineGame('paint',{
init(stage,g){
  const INK='#1D1842';
  /* pictures: pic() for page elements that stretch with their box, A() to draw on a canvas */
  const has=n=>art.has('paint',n),pic=(n,cls='')=>{const u=art.css('paint',n);return `<img class="pp-im ${cls}" ${u?`src="${u}"`:''} alt="" draggable="false">`},A=(k,n,x,y,w,o)=>art.draw(k,'paint',n,x,y,w,o);
  const S_={'🐶':'dog','🐱':'cat','🐮':'cow','🐷':'pig','🐸':'frog','🦁':'lion','🐵':'monkey','🐔':'chicken','🦆':'duck','🐘':'elephant','🦒':'giraffe','🐧':'penguin','🐢':'turtle','🐰':'bunny','🐻':'bear','🦊':'fox','🐙':'octopus','🐳':'whale','🦋':'butterfly','🐝':'bee',
    '🌸':'flower','🌻':'sunflower','🌳':'tree','🍄':'mushroom','🌈':'rainbow','☀️':'sun','🌙':'moon','⭐':'star','❄️':'snowflake','⚡':'bolt','🚀':'rocket','🪐':'planet','🚗':'car','🚂':'train','🏠':'house','🎈':'balloon','👑':'crown','💎':'gem','🍓':'strawberry','🍕':'pizza','🧁':'cupcake','🎁':'present','🦖':'dino','🦄':'unicorn','🎵':'note','❤️':'heart'};
  const stampPic=v=>S_[v]&&has('s-'+S_[v])?'s-'+S_[v]:null;
  const LP={A:'apple',B:'bear',C:'cat',D:'dog',E:'elephant',F:'fish',G:'grapes',H:'horse',I:'icecream',J:'juice',K:'key',L:'lion',M:'moon',N:'nose',O:'octopus',P:'pig',Q:'queen',R:'rainbow',S:'sun',T:'turtle',U:'umbrella',V:'volcano',W:'whale',X:'bone',Y:'yarn',Z:'zebra'},letPic=l=>pic('s-'+LP[l[0]],'pp-ic');
  /* a caption that starts with a picture is only shown, not spoken: \\u2060 (an invisible mark) keeps it out of the list of lines to record */
  const ic=n=>pic(n,'pp-ic'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLS=[['rainbow','Rainbow'],['#FF4F5E','Red'],['#FF8A2B','Orange'],['#FFC83D','Yellow'],['#24C786','Green'],['#3D7BFF','Blue'],['#9A5BFF','Purple'],
    ['#FF7FC8','Pink'],['#9B6235','Brown'],['#1D1842','Black'],['#FFFFFF','White'],['#9A9AA8','Gray'],['#18BFD6','Teal']];
  const MIXIN=[['#FF4F5E','Red'],['#FFC83D','Yellow'],['#3D7BFF','Blue'],['#FFFFFF','White'],['#1D1842','Black']];
  const MIX={'Red+Yellow':['#FF8A2B','Orange'],'Blue+Yellow':['#24C786','Green'],'Blue+Red':['#9A5BFF','Purple'],'Red+White':['#FF9EC4','Pink'],
    'Blue+White':['#8EC9FF','Light blue'],'White+Yellow':['#FFE98A','Light yellow'],'Black+White':['#9A9AA8','Gray'],'Black+Red':['#A3202C','Dark red'],
    'Black+Blue':['#1E3A8A','Dark blue'],'Black+Yellow':['#8F8A1E','Olive green']};
  const BRUSHES=[['brush','🖌️','Paint brush'],['neon','💡','Glow pen'],['spray','💨','Spray paint'],['sparkle','✨','Sparkles'],['bubble','🔵','Bubbles'],['glitter','🌟','Glitter'],['fill','🪣','Fill bucket']];
  /* Brush hook for paint packs later. A brush in BRUSH_FX paints one dab at a time: dab(ctx, x, y, colour, size) on the
     paper, called along the stroke every `step` × size pixels (mirror copies are done for it). The free glitter brush
     is the first one. A pack adds brushes through window.PAINT_PACKS = [{pack:'<shop pack id>', brushes:[[id, icon,
     name, {dab, step}], ...]}]; they show in the 🖌️ menu only once shop.owns(pack) is true, and are simply not there
     otherwise (no locks, no ads, free painting never changes). Nothing is sold through this yet. */
  const BRUSH_FX={glitter:{step:.32,dab(k,x,y,c,sz){k.fillStyle=c;k.beginPath();k.arc(x,y,sz*.42,0,Math.PI*2);k.fill();
    for(let i=0;i<3;i++){const a=Math.random()*Math.PI*2,r=Math.random()*sz*.55,rr=1+Math.random()*Math.max(1.5,sz*.09);k.fillStyle=Math.random()<.5?'rgba(255,255,255,.9)':'rgba(255,236,150,.95)';
      k.beginPath();k.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,rr,0,Math.PI*2);k.fill()}}}};
  try{for(const P of (Array.isArray(window.PAINT_PACKS)?window.PAINT_PACKS:[]))if(P&&typeof shop==='object'&&shop.owns(P.pack))for(const B of P.brushes||[])
    if(B&&B[0]&&!BRUSH_FX[B[0]]&&B[3]&&typeof B[3].dab==='function'){BRUSH_FX[B[0]]=B[3];BRUSHES.splice(BRUSHES.length-1,0,[B[0],B[1],B[2]])}}catch(e){}
  /* what a single dot is called out loud: one whole recorded sentence per colour */
  const DOT={Rainbow:'Rainbow dot!',Red:'Red dot!',Orange:'Orange dot!',Yellow:'Yellow dot!',Green:'Green dot!',Blue:'Blue dot!',Purple:'Purple dot!',Pink:'Pink dot!',
    Brown:'Brown dot!',Black:'Black dot!',White:'White dot!',Gray:'Gray dot!',Teal:'Teal dot!','Light blue':'Light blue dot!','Light yellow':'Light yellow dot!',
    'Dark red':'Dark red dot!','Dark blue':'Dark blue dot!','Olive green':'Olive green dot!'};
  const SIZES=[[8,'Small'],[18,'Medium'],[34,'Big'],[60,'Huge']];
  const SHAPES=[['circle','Circle','round, no corners'],['square','Square','4 sides the same'],['triangle','Triangle','3 sides'],['rectangle','Rectangle','4 sides'],
    ['star','Star','5 points'],['heart','Heart',''],['diamond','Diamond','4 sides'],['oval','Oval','like an egg'],['pentagon','Pentagon','5 sides'],['hexagon','Hexagon','6 sides']];
  const THINGS=[['🌸','Flower'],['🌻','Sunflower'],['🌳','Tree'],['🍄','Mushroom'],['🌈','Rainbow'],['☀️','Sun'],['🌙','Moon'],['⭐','Star'],['❄️','Snowflake'],['⚡','Lightning'],
    ['🚀','Rocket'],['🪐','Planet'],['🚗','Car'],['🚂','Train'],['🏠','House'],['🎈','Balloon'],['👑','Crown'],['💎','Gem'],['🍓','Strawberry'],['🍕','Pizza'],
    ['🧁','Cupcake'],['🎁','Present'],['🦖','Dinosaur'],['🦄','Unicorn'],['🎵','Music note'],['❤️','Heart']];
  const PAPERS=[['#FFFFFF','White'],['#FFF5D6','Cream'],['#FFE3EF','Pink'],['#E3F3FF','Sky blue'],['#E2F8EC','Mint'],['#1D1842','Night']];
  const PAGES=[['blank','⬜','Blank paper'],['house','🏠','House'],['snowman','⛄','Snowman'],['rocket','🚀','Rocket'],['fish','🐟','Fish'],['flower','🌼','Flower'],['abc','🔤','Letter'],['num','🔢','Number']];
  const EMOJI='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif',FONT='"Baloo 2","Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif';
  const word=n=>n<=10?NUMW[n]:String(n);
  const plural=(n,s)=>n===1?s:/fish|sheep|deer/i.test(s)?s:/[^aeiou]y$/i.test(s)?s.slice(0,-1)+'ies':/(s|x|ch|sh)$/i.test(s)?s+'es':s+'s';
  const lc=s=>s.toLowerCase();

  /* the quick colour strip: the most-used colours first; whatever doesn't fit on a small screen is in the 🎨 menu */
  const QUICK=['rainbow','#FF4F5E','#FF8A2B','#FFC83D','#24C786','#3D7BFF','#9A5BFF','#FF7FC8','#9B6235','#1D1842','#FFFFFF','#18BFD6','#9A9AA8'];
  stage.innerHTML=`<div class="paint">
    <div class="pp-board">
      <div class="pp-sheet"><canvas class="pp-start" aria-hidden="true"></canvas><canvas class="pp-ink" aria-label="Drawing paper"></canvas><canvas class="pp-lines" aria-hidden="true"></canvas><canvas class="pp-guide" aria-hidden="true"></canvas><canvas class="pp-fx" aria-hidden="true"></canvas>
        <i class="pp-tape a">${pic('strip1')}</i><i class="pp-tape b">${pic('strip2')}</i><i class="pp-tape c">${pic('strip2')}</i>
        <button class="pp-fresh" aria-label="Fresh paper" title="Fresh paper" hidden>${pic('curl')}</button></div>
      <canvas class="pp-kin" aria-hidden="true"></canvas>
      <div class="pp-say" aria-live="polite"></div>
      <button class="pp-idea" aria-label="Give me an idea" title="Give me an idea">${pic('lamp1','off')}${pic('lamp2','lit')}</button><div class="pp-ideacard" hidden></div>
      <div class="pp-shade" hidden></div>
      <div class="pp-menu" hidden role="dialog"></div>
    </div>
    <div class="pp-side">
    <div class="pp-quick" role="group" aria-label="Quick colors">${QUICK.map(v=>{const n=COLS.find(c=>c[0]===v)[1];return `<button class="pp-q${v==='rainbow'?' rainbow':''}" data-q="${v}" style="--c:${v}" aria-label="${n}" title="${n}">${pic('c-'+lc(n))}</button>`}).join('')}</div>
    <div class="pp-bar">
      <button class="pp-b" data-cat="color" aria-label="Colors" title="Colors">${pic('i-color')}<span class="pp-sw"></span></button>
      <button class="pp-b" data-cat="brush" aria-label="Brushes" title="Brushes"><span class="pp-bi">${pic('i-b-brush')}</span><span class="pp-dot"></span></button>
      <button class="pp-b" data-cat="stamp" aria-label="Stamps" title="Stamps"><span class="pp-bi">${pic('i-stamp')}</span></button>
      <button class="pp-b" data-cat="magic" aria-label="Magic" title="Magic">${pic('i-magic')}</button>
      <button class="pp-b" data-cat="paper" aria-label="Paper and pictures" title="Paper and pictures">${pic('i-paper')}</button>
      <button class="pp-b" id="eraser" aria-pressed="false" aria-label="Eraser" title="Eraser">${pic('sponge')}</button>
      <span class="pp-gap"></span>
      <button class="pp-b" id="undo" aria-label="Undo" title="Undo">${pic('i-undo')}</button>
      <button class="pp-b" id="redo" aria-label="Redo" title="Redo">${pic('i-redo')}</button>
    </div></div></div>`;
  const $s=q=>stage.querySelector(q),desk=$s('.pp-board'),board=$s('.pp-sheet'),zv=$s('.pp-start'),kv=$s('.pp-kin'),cv=$s('.pp-ink'),lv=$s('.pp-lines'),gv=$s('.pp-guide'),fv=$s('.pp-fx'),menu=$s('.pp-menu'),shade=$s('.pp-shade'),sayEl=$s('.pp-say');
  const cx=cv.getContext('2d',{willReadFrequently:true}),lx=lv.getContext('2d',{willReadFrequently:true}),gx=gv.getContext('2d'),fx=fv.getContext('2d'),zx=zv.getContext('2d'),kx=kv.getContext('2d');
  let W=0,H=0,D=1;
  /* state */
  let color='rainbow',colorName='Rainbow',tool='brush',lastBrush='brush',size=18,stamp=null,mirror='off',hue=0,paper='#FFFFFF',page={id:'blank',arg:0};
  let words=true,talk=false,partyPaint=false,partyI=0,stampTab='shapes',openCat=null;
  try{talk=localStorage.getItem('wb-paint-talk')==='on';words=localStorage.getItem('wb-paint-words')!=='off'}catch(e){}
  let parts=[],filled=new Set(),doneTold=false,prevTool='brush',letterI=0,numN=0,mixA=null,mixB=null;const mixFound=new Set();
  let streak={key:'',n:0,t:0},dots={n:0,t:0},mirrorTold=false;
  const pts=new Map();
  /* what is alive around the picture (see the desk section): never part of it */
  let start=null,eyesOn=[],run=null,tick=0,look={x:200,y:200,t:-999};const placed=[],live=[],hearts=[];

  /* ---------- talking: a caption over the paper, plus speech if Talk is on ---------- */
  let sayT=0,lastSpoke=0;
  function tell(html,spoken,col){
    if(words){sayEl.innerHTML=html;sayEl.style.setProperty('--sc',col&&col!=='#FFFFFF'?col:INK);sayEl.classList.remove('show');void sayEl.offsetWidth;sayEl.classList.add('show');
      clearTimeout(sayT);sayT=g.later(()=>sayEl.classList.remove('show'),2600)}
    if(spoken&&canSpeak())voice.speak(spoken)
  }
  /* talk is on (here or for the whole app), sound is on, and nothing was said in the last 1.2 s */
  function canSpeak(){if(!((talk||learn.settings.voice)&&soundOn))return false;const now=performance.now();if(now-lastSpoke<1200)return false;lastSpoke=now;return true}
  const cw=(name,col)=>`<b class="pp-cw" style="--c:${col==='rainbow'?INK:col}">${name}</b>`;
  const colorWord=()=>color==='rainbow'?'<b class="pp-rb">Rainbow</b>':cw(colorName,color);

  /* ---------- sizing ---------- */
  function resize(){const r=board.getBoundingClientRect();if(!r.width||!r.height)return;
    const d=Math.min(devicePixelRatio||1,2);if(r.width===W&&r.height===H&&d===D)return;
    const old=document.createElement('canvas');old.width=cv.width;old.height=cv.height;if(cv.width)old.getContext('2d').drawImage(cv,0,0);
    W=r.width;H=r.height;D=d;
    for(const c of [cv,lv,gv,fv,zv]){c.width=Math.round(W*D);c.height=Math.round(H*D)}
    for(const c of [cx,lx,gx,fx,zx]){c.setTransform(D,0,0,D,0,0);c.lineCap=c.lineJoin='round'}
    if(old.width){cx.save();cx.setTransform(1,0,0,1,0,0);cx.drawImage(old,0,0,old.width,old.height,0,0,cv.width,cv.height);cx.restore()}
    drawPage();drawGuide();drawStart()}
  const ro=new ResizeObserver(resize);ro.observe(board);g.onEnd(()=>ro.disconnect());
  /* quick colours: show the ones that fit in their strip; the rest are hidden (never half-cut) and live in the 🎨 menu */
  function fitQuick(){const q=$s('.pp-quick'),bs=[...q.children];bs.forEach(b=>b.hidden=false);
    for(const b of bs)b.hidden=b.offsetLeft+b.offsetWidth>q.clientWidth+1||b.offsetTop+b.offsetHeight>q.clientHeight+1}
  const rq=new ResizeObserver(fitQuick);rq.observe($s('.pp-quick'));g.onEnd(()=>rq.disconnect());

  /* ---------- shapes (stamps and the pieces of coloring pages) ---------- */
  function poly(p,cx0,cy0,r,n,rot=-Math.PI/2){for(let i=0;i<n;i++){const a=rot+i*2*Math.PI/n;i?p.lineTo(cx0+r*Math.cos(a),cy0+r*Math.sin(a)):p.moveTo(cx0+r*Math.cos(a),cy0+r*Math.sin(a))}p.closePath()}
  function shapePath(k,x,y,w,h=w){const p=new Path2D();
    if(k==='circle')p.arc(x,y,w/2,0,Math.PI*2);
    else if(k==='oval')p.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);
    else if(k==='square'||k==='rectangle'){const ww=k==='square'?w:w,hh=k==='square'?w:h;p.rect(x-ww/2,y-hh/2,ww,hh)}
    else if(k==='triangle'){p.moveTo(x,y-h/2);p.lineTo(x+w/2,y+h/2);p.lineTo(x-w/2,y+h/2);p.closePath()}
    else if(k==='tailtri'){p.moveTo(x-w/2,y);p.lineTo(x+w/2,y-h/2);p.lineTo(x+w/2,y+h/2);p.closePath()}
    else if(k==='diamond'){p.moveTo(x,y-h/2);p.lineTo(x+w/2,y);p.lineTo(x,y+h/2);p.lineTo(x-w/2,y);p.closePath()}
    else if(k==='pentagon')poly(p,x,y,w/2,5);
    else if(k==='hexagon')poly(p,x,y,w/2,6,0);
    else if(k==='star'){for(let i=0;i<10;i++){const r=i%2?w*.2:w/2,a=-Math.PI/2+i*Math.PI/5;i?p.lineTo(x+r*Math.cos(a),y+r*Math.sin(a)):p.moveTo(x+r*Math.cos(a),y+r*Math.sin(a))}p.closePath()}
    else if(k==='heart'){const s=w;p.moveTo(x,y+.38*s);p.bezierCurveTo(x-.62*s,y-.02*s,x-.38*s,y-.55*s,x,y-.2*s);p.bezierCurveTo(x+.38*s,y-.55*s,x+.62*s,y-.02*s,x,y+.38*s);p.closePath()}
    return p}

  /* ---------- coloring pages: each piece has a name and the shape it is ---------- */
  /* what a coloured part says: one recorded line per shape (the colour and part show on screen) */
  const SHAPE_SAY={'a circle':"It's a circle!",'a big circle':"It's a big circle!",'a medium circle':"It's a medium circle!",'a small circle':"It's a small circle!",
    'a rectangle':"It's a rectangle!",'a square':"It's a square!",'a star':"It's a star!",'a triangle':"It's a triangle!",'an oval':"It's an oval!"};
  function pageParts(){const S=Math.min(W,H)*.86,ox=W/2,oy=H/2+S*.02,P=(k,name,sh,x,y,w,h,count=true)=>({path:shapePath(k,ox+x*S,oy+y*S,w*S,(h??w)*S),name,shape:sh,count,area:Math.abs(w*(h??w))});
    switch(page.id){
      case 'house':return[P('triangle','roof','a triangle',0,-.27,.7,.3),P('square','wall','a square',0,.13,.5),P('rectangle','door','a rectangle',0,.25,.12,.24),
        P('square','window','a square',-.14,.06,.11),P('square','window','a square',.14,.06,.11),P('rectangle','chimney','a rectangle',.21,-.32,.07,.1),P('circle','sun','a circle',-.38,-.38,.14)];
      case 'snowman':return[P('circle','bottom snowball','a big circle',0,.25,.4),P('circle','middle snowball','a medium circle',0,-.06,.3),P('circle','head','a small circle',0,-.29,.2),
        P('rectangle','hat','a rectangle',0,-.43,.14,.12),P('triangle','carrot nose','a triangle',0,-.28,.05,.06),P('circle','button','a circle',0,-.08,.05),P('circle','button','a circle',0,.02,.05)];
      case 'rocket':return[P('triangle','nose','a triangle',0,-.36,.24,.2),P('rectangle','body','a rectangle',0,-.02,.24,.48),P('circle','window','a circle',0,-.12,.11),
        P('triangle','fin','a triangle',-.17,.18,.12,.16),P('triangle','fin','a triangle',.17,.18,.12,.16),P('triangle','flame','a triangle',0,.32,.14,-.12),P('star','star','a star',.33,-.3,.12),P('star','star','a star',-.32,-.12,.09)];
      case 'fish':return[P('oval','body','an oval',-.06,0,.56,.34),P('tailtri','tail','a triangle',.32,0,.18,.3),P('circle','eye','a circle',-.2,-.05,.07),
        P('triangle','fin','a triangle',-.04,-.2,.14,.1),P('circle','bubble','a circle',-.4,-.25,.07),P('circle','bubble','a circle',-.33,-.36,.05)];
      case 'flower':{const L=[P('rectangle','stem','a rectangle',0,.27,.04,.42),P('oval','leaf','an oval',-.1,.3,.16,.07),P('oval','leaf','an oval',.1,.22,.16,.07)];
        for(let i=0;i<6;i++){const a=i*Math.PI/3;L.push(P('circle','petal','a circle',Math.cos(a)*.15,-.18+Math.sin(a)*.15,.15))}
        L.push(P('circle','middle','a circle',0,-.18,.13));return L}
      case 'num':{const n=numN,L=[];for(let i=0;i<n;i++){const col=i%5,row=Math.floor(i/5);L.push(P('circle','dot','a circle',-.32+col*.16,.18+row*.17,.13))}return L}
      default:return[]}}
  /* the pages are inked by hand: every line goes down twice, a hair apart, so it swells and thins like a brush pen. The parts
     (named, countable) are the big shapes; DECO adds life around and on them: open strokes, or small shapes that can be filled
     too but never have to be. Drawn in a 1000 x 1000 page centred on 0,0. */
  const DECO={house:['M-190-190q18 22 38 0q18 22 38 0q18 22 38 0M-20-190q18 22 38 0q18 22 38 0q18 22 38 0M-110-262q18 22 38 0q18 22 38 0M20-262q18 22 38 0M-262-150q18 20 36 0M170-150q18 20 36 0M-40-340q18 18 36 0',
      'M212-376q-26-30 0-52q40-20 26-54q-14-20-34-8','M-62 372Q-90 430-190 486M62 372Q60 430 120 486','M-490 384Q-380 366-250 380M250 380Q400 362 490 388',
      'M-470 382L-470 282L-446 256L-422 282L-422 380M-400 378L-400 282L-376 256L-352 282L-352 376M-330 376L-330 282L-306 256L-282 282L-282 376M-490 316L-262 316M-490 346L-262 346',
      'M392 372L392 210M392 250L350 206M392 262q-150 30-130-90q-34-96 74-112q54-64 116 4q90 34 38 118q10 78-98 80','M352 86a16 16 0 1 0 .1 0ZM430 130a16 16 0 1 0 .1 0ZM366 170a16 16 0 1 0 .1 0Z',
      'M-206 128L-74 128L-88 168L-192 168ZM74 128L206 128L192 168L88 168Z','M-180 124q-10-26 4-30M-140 124q0-26 0-32M-100 124q10-26-4-30M100 124q-10-26 4-30M140 124q0-26 0-32M180 124q10-26-4-30','M36 250a9 9 0 1 0 .1 0Z','M-60 160Q0 112 60 160',
      'M330-330q-8-44 40-40q14-46 66-22q52-10 46 40q26 34-20 40L346-312q-40-2-16-18Z','M-150-420q16-20 30 0q14-20 30 0','M-380-480l0-26M-462-462l-18-18M-298-462l18-18M-486-380l-10 0','M-404-392l0 6M-356-392l0 6M-406-362q26 26 52 0','M-440 440q8-30 16 0M-300 450q8-30 16 0M260 440q8-30 16 0M420 450q8-30 16 0'],
    snowman:['M-46-312l0 16M46-312l0 16','M-34-236q34 26 68 0','M-110-368L110-368','M-72-396L72-396','M-104-198Q0-150 104-198L112-160Q0-110-112-160Z','M60-150L96 0L50 4L24-136M62-28l4 24M78-32l4 24','M-146-80Q-250-120-300-210M-270-160L-330-150M-288-190L-276-250','M146-80Q250-100 320-60M286-76L330-120M300-68L346-30',
      'M-490 424Q-300 376-150 408M160 410Q330 372 490 420','M380 380L380 330M300 332L460 332L420 264L446 264L400 196L424 196L376 124L330 196L354 196L312 264L338 264Z','M-420 390q-6-60 44-64q50 4 44 64ZM-404 330q-10-44 0-50M-350 330q10-44 0-50M-392 356l0 6M-362 356l0 6M-384 372q8 8 16 0','M-400-380l0 60M-430-350l60 0M-420-370l40 40M-380-370l-40 40M330-420l0 60M300-390l60 0M310-410l40 40M350-410l-40 40M-230-430l0 40M-250-410l40 0M200-200l0 40M180-180l40 0M-430-100l0 40M-450-80l40 0','M-40 330q40 20 80 0M-110 120q-20 40-10 80'],
    rocket:['M-84-10L84-10','M-90 160L90 160','M-70-60l0 1M-70 60l0 1M70-60l0 1M70 60l0 1','M-22-128l0 8M22-128l0 8M-18-104q18 16 36 0','M-60 262q-60 20-50 70q-70 10-50 70q40 40 80 6q20 40 70 20q30 30 70 4q50 26 80-14q30-60-40-84q10-54-52-72','M-460 330A90 80 0 0 1-300 420M-410 376a14 10 0 1 0 .1 0Z',
      'M300 180a86 86 0 1 0 .1 0ZM204 292Q300 330 400 236Q440 190 390 212M204 292Q170 320 210 316Q330 300 420 220','M270 250l0 6M322 244l0 6M276 280q22 18 44 0','M-420-330a56 56 0 1 0 60 76a70 70 0 0 1-60-76Z','M-440 80q0-50 50-50q50 0 50 50ZM-480 80L-300 80Q-330 120-390 120Q-450 120-480 80ZM-408 58l0 8M-374 58l0 8M-450 100l0 4M-390 106l0 4M-330 98l0 4','M180-440l0 30M165-425l30 0M-160-430l0 30M-175-415l30 0M430-60l0 30M415-45l30 0M-230-60l0 30M-245-45l30 0'],
    fish:['M-270 40q30 26 60 0','M-90-90q34 90 0 180M-20-60q22 28 0 56M-20 20q22 28 0 56M50-50q20 24 0 48M50 20q20 24 0 48M116-36q14 18 0 36M116 20q14 18 0 34','M330-60L400-96M340 0L404 0M330 60L400 96','M-90-196l10 34M-40-220l0 50M10-206l-8 36','M-60 176Q-20 250 60 236Q60 190 20 168Z','M-490 400Q-300 350-120 396T250 390T490 404','M-420 390Q-470 310-410 250Q-360 190-410 120M-370 386Q-330 320-370 270Q-400 220-370 180M430 390Q470 300 420 240Q380 180 430 110',
      'M190 400q-10-50 50-54q62 4 52 54ZM196 370q-50 0-44-44q14 20 30 10M288 370q50 0 44-44q-14 20-30 10M224 350l0-24M258 350l0-24M232 384q10 8 20 0','M-240 420l14-34l14 34l36 4l-28 22l10 34l-32-18l-32 18l10-34l-28-22Z','M300-380a30 30 0 1 0 .1 0ZM370-300a16 16 0 1 0 .1 0ZM330-250a10 10 0 1 0 .1 0Z','M-490-440q40-30 80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0'],
    flower:['M-28-194l0 10M28-194l0 10M-26-164q26 26 52 0','M-170 300Q-110 296-40 316M170 220Q110 220 40 246','M-490 480Q-250 440 0 474T490 470','M-440 470q10-60 0-90M-420 470q0-40 20-70M420 470q-10-60 0-90M400 470q0-40-20-70','M280-330Q300-400 350-380Q370-340 310-316ZM290-330Q250-390 220-350Q220-310 280-312ZM230-296Q290-330 350-280Q340-230 270-236Q224-250 230-296ZM270-316L256-240M306-314L300-236M330-286l0 6M340-262q6 6 12 0','M-380-230Q-470-330-480-240Q-466-180-380-206ZM-380-230Q-290-330-280-240Q-294-180-380-206ZM-380-206Q-460-180-440-124Q-400-104-380-190ZM-380-206Q-300-180-320-124Q-360-104-380-190ZM-380-232Q-388-280-412-290M-380-232Q-372-280-348-290',
      'M330 150a56 48 0 1 0 .1 0ZM330 150L330 246M296 180l0 1M362 180l0 1M300 218l0 1M362 216l0 1M288 162Q270 130 300 132M372 162Q390 130 360 132','M-330 330q-6-30 26-30q30 0 26 30ZM-304 330L-304 420M-340 420Q-300 400-268 420','M-140 474q10-40 24-46M120 474q-6-36-24-44']};
  function drawPage(){lx.clearRect(0,0,W,H);parts=pageParts();
    const lineCol=paper==='#1D1842'?'#FFFFFF':INK,lw=Math.max(3,Math.min(W,H)/140);lx.save();lx.strokeStyle=lineCol;
    /* flower petals sit behind the middle: draw back to front so the pieces don't cross out each other */
    const twice=f=>{lx.lineWidth=lw;f();lx.save();lx.translate(lw*.22,lw*.3);lx.lineWidth=lw*.8;f();lx.restore()};
    for(const p of parts)twice(()=>lx.stroke(p.path));
    const S=Math.min(W,H),k=S*.86/1000;
    if(DECO[page.id]){lx.save();lx.translate(W/2,H/2+S*.86*.02);lx.scale(k,k);lx.lineCap=lx.lineJoin='round';for(const d of DECO[page.id]){const p=new Path2D(d);lx.lineWidth=lw*.72/k;lx.stroke(p);lx.save();lx.translate(2.4,3);lx.lineWidth=lw*.5/k;lx.stroke(p);lx.restore()}lx.restore()}
    if(page.id==='abc'||page.id==='num'){const ch=page.id==='abc'?LETTERS[letterI][0]:String(numN),fs=page.id==='abc'?S*.68:S*.42;
      lx.font=`900 ${fs}px ${FONT}`;lx.textAlign='center';lx.textBaseline='middle';
      const y=page.id==='abc'?H/2+S*.03:H/2-S*.2;lx.lineWidth=Math.max(4,S/110);lx.strokeText(ch,W/2,y);lx.strokeText(ch,W/2+lw*.2,y+lw*.3);
      if(page.id==='abc'){const n='s-'+LP[LETTERS[letterI][0]],px=Math.min(W/2+S*.38,W-S*.13);if(!A(lx,n,px,H/2-S*.3,S*.24)){lx.font=`${S*.14}px ${EMOJI}`;lx.fillText(LETTERS[letterI][2],px,H/2-S*.32)}}
      else{A(lx,'x-caterpillar',W/2-S*.36,H/2-S*.18,S*.2);A(lx,'x-ladybug',W/2+S*.36,H/2-S*.24,S*.15,{rot:.3})}}
    lx.restore()}

  /* ---------- mirror magic ---------- */
  function copies(x,y){
    if(mirror==='two')return[[x,y],[W-x,y]];
    if(mirror==='four')return[[x,y],[W-x,y],[x,H-y],[W-x,H-y]];
    if(mirror==='snow'){const c0=W/2,c1=H/2,dx=x-c0,dy=y-c1,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx),L=[];
      for(let k=0;k<6;k++){const b=k*Math.PI/3;L.push([c0+r*Math.cos(a+b),c1+r*Math.sin(a+b)]);L.push([c0+r*Math.cos(-a+b),c1+r*Math.sin(-a+b)])}return L}
    return[[x,y]]}
  const unique=L=>L.filter(([a,b],i)=>L.findIndex(([c,d])=>Math.abs(a-c)<1&&Math.abs(b-d)<1)===i);
  function drawGuide(){gx.clearRect(0,0,W,H);if(mirror==='off')return;
    gx.save();gx.setLineDash([10,10]);gx.lineWidth=2;gx.strokeStyle=paper==='#1D1842'?'rgba(255,255,255,.35)':'rgba(29,24,66,.22)';gx.beginPath();
    if(mirror==='two'||mirror==='four'){gx.moveTo(W/2,0);gx.lineTo(W/2,H)}
    if(mirror==='four'){gx.moveTo(0,H/2);gx.lineTo(W,H/2)}
    if(mirror==='snow'){const R=Math.hypot(W,H);for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;gx.moveTo(W/2,H/2);gx.lineTo(W/2+R*Math.cos(a),H/2+R*Math.sin(a))}}
    gx.stroke();gx.restore()}

  /* ---------- juice: glitter that trails each painting finger, a pop ring for stamps, a splash ring for the bucket ----------
     Drawn on its own top canvas (.pp-fx) and gone in a second: never part of the picture, the book, Save or undo. Free. */
  const sparks=[];let fxOn=false;
  const fxCol=B=>B.tool==='eraser'?null:B.color==='rainbow'?`hsl(${hue},95%,60%)`:B.color==='#FFFFFF'||B.color==='#1D1842'?'#FFE36E':B.color;
  function trail(x,y,B){const c=fxCol(B);if(still||!c||sparks.length>260)return;for(let i=0;i<2;i++){const a=Math.random()*Math.PI*2,v=.3+Math.random()*1.4;
    sparks.push({x:x+(Math.random()-.5)*B.size*.8,y:y+(Math.random()-.5)*B.size*.8,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.4,l:1,d:.025+Math.random()*.02,r:2+Math.random()*3+Math.min(5,B.size*.08),c:Math.random()<.35?'#FFFFFF':c,star:Math.random()<.6})}}
  function ring(x,y,c,R){if(still)return;sparks.push({x,y,vx:0,vy:0,l:1,d:.045,r:R,c:c||'#FFC83D',ring:true})}
  g.loop(()=>{tick++;stepLive();const busy=sparks.length||live.length||run;if(!busy&&!(start&&tick%3===0)){if(fxOn&&!start){fx.clearRect(0,0,W,H);fxOn=false}return}fxOn=true;fx.clearRect(0,0,W,H);drawEyes();drawLive();
    for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.03;p.l-=p.d;if(p.l<=0){sparks.splice(i,1);continue}
      fx.globalAlpha=Math.min(1,p.l*1.4);fx.fillStyle=p.c;fx.strokeStyle=p.c;
      if(p.ring){fx.lineWidth=4*p.l+1;fx.beginPath();fx.arc(p.x,p.y,p.r*(1.25-p.l*.65),0,Math.PI*2);fx.stroke();continue}
      const r=p.r*(.4+p.l*.6),tw=.6+.4*Math.sin(p.l*18);
      if(p.star){fx.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,rr=k%2?r*.3:r*tw;k?fx.lineTo(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr):fx.moveTo(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr)}fx.closePath();fx.fill()}
      else{fx.beginPath();fx.arc(p.x,p.y,r*.55,0,Math.PI*2);fx.fill()}}
    fx.globalAlpha=1});

  /* ---------- painting ---------- */
  /* A brush is what one finger paints with: {tool,color,size}. Each finger keeps its own (see pointerdown). */
  const brushNow=()=>({tool,color,size,stamp,name:colorName});
  const ink=(b=brushNow())=>b.color==='rainbow'?`hsl(${hue},95%,52%)`:b.color;
  function dab(x,y,B=brushNow()){const c=ink(B),tool=B.tool,size=B.size;for(const [a,b] of copies(x,y)){cx.save();
    if(tool==='eraser'){cx.globalCompositeOperation='destination-out';cx.beginPath();cx.arc(a,b,size*.75,0,Math.PI*2);cx.fill()}
    else if(BRUSH_FX[tool]){try{BRUSH_FX[tool].dab(cx,a,b,c,size)}catch(e){}}
    else if(tool==='spray'){cx.fillStyle=c;for(let i=0;i<Math.max(8,size);i++){const an=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*size*1.8;cx.beginPath();cx.arc(a+Math.cos(an)*r,b+Math.sin(an)*r,Math.max(.6,size/20),0,Math.PI*2);cx.fill()}}
    else if(tool==='sparkle'){cx.fillStyle=c;for(let i=0;i<5;i++){const xx=a+(Math.random()-.5)*size*2,yy=b+(Math.random()-.5)*size*2,rr=2+Math.random()*size*.28;cx.beginPath();
      for(let p=0;p<8;p++){const an=p*Math.PI/4,rad=p%2?rr*.28:rr;p?cx.lineTo(xx+Math.cos(an)*rad,yy+Math.sin(an)*rad):cx.moveTo(xx+Math.cos(an)*rad,yy+Math.sin(an)*rad)}cx.closePath();cx.fill()}}
    else if(tool==='bubble'){cx.strokeStyle=c;cx.lineWidth=Math.max(1.5,size/9);cx.beginPath();cx.arc(a,b,Math.max(3,size*(.25+Math.random()*.4)),0,Math.PI*2);cx.stroke()}
    else if(tool==='neon'){cx.fillStyle=c;cx.shadowColor=c;cx.shadowBlur=size*1.5;cx.beginPath();cx.arc(a,b,Math.max(1,size*.325),0,Math.PI*2);cx.fill()}
    else{cx.fillStyle=c;cx.beginPath();cx.arc(a,b,size/2,0,Math.PI*2);cx.fill()}
    cx.restore()}}
  function segment(x0,y0,x1,y1,B=brushNow()){hue=(hue+2)%360;const tool=B.tool,size=B.size;
    if(tool==='spray'||tool==='sparkle'||tool==='bubble'||BRUSH_FX[tool]){const dist=Math.hypot(x1-x0,y1-y0),step=Math.max(2,size*(BRUSH_FX[tool]?+BRUSH_FX[tool].step||.4:.45)),n=Math.min(200,Math.ceil(dist/step));
      for(let i=1;i<=n;i++)dab(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,B);return}
    /* every copy is mapped the same way at both ends, so mirrored lines never jump across the paper */
    const a=copies(x0,y0),b=copies(x1,y1);
    cx.save();cx.lineCap=cx.lineJoin='round';
    if(tool==='eraser'){cx.globalCompositeOperation='destination-out';cx.lineWidth=size*1.5;cx.strokeStyle='#000'}
    else{cx.strokeStyle=ink(B);cx.lineWidth=size;if(tool==='neon'){cx.shadowColor=cx.strokeStyle;cx.shadowBlur=size*1.5;cx.lineWidth=Math.max(2,size*.65)}}
    for(let i=0;i<a.length;i++){cx.beginPath();cx.moveTo(a[i][0],a[i][1]);cx.lineTo(b[i][0],b[i][1]);cx.stroke()}
    cx.restore()}

  /* ---------- stamps ---------- */
  function stampInfo(){if(!stamp)return null;const [kind,v]=stamp;
    if(kind==='shape'){const s=SHAPES.find(x=>x[0]===v);return{key:'s'+v,name:s[1],extra:s[2]}}
    if(kind==='animal'){const a=ANIMALS.find(x=>x[0]===v);return{key:'a'+v,name:a[1]}}
    if(kind==='thing'){const t=THINGS.find(x=>x[0]===v);return{key:'t'+v,name:t[1]}}
    if(kind==='abc'){const l=LETTERS.find(x=>x[0]===v);return{key:'l'+v,name:v,letter:l}}
    return{key:'n'+v,name:String(v),num:+v}}
  function stampAt(x,y,B=brushNow()){const [kind,v]=B.stamp||stamp,s=B.size*2.6+24,c=ink(B);
    for(const [a,b] of unique(copies(x,y))){cx.save();cx.translate(a,b);
      if(kind==='shape'){const p=shapePath(v,0,0,s,v==='rectangle'?s*.62:v==='oval'?s*.68:v==='triangle'?s*.87:s);cx.fillStyle=c;cx.fill(p);cx.lineWidth=2;cx.strokeStyle='rgba(29,24,66,.35)';cx.stroke(p)}
      else if(kind==='abc'||kind==='num'){cx.font=`900 ${s}px ${FONT}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle=c;cx.lineWidth=3;cx.strokeStyle='rgba(29,24,66,.35)';
        cx.strokeText(v,0,kind==='num'?-s*.15:0);cx.fillText(v,0,kind==='num'?-s*.15:0);
        /* a ten-frame of dots under the number: count them */
        if(kind==='num'){const n=+v,r=Math.max(3,s*.06),gap=r*2.7;for(let i=0;i<n;i++){const col=i%5,row=Math.floor(i/5);cx.beginPath();cx.arc((col-2)*gap,s*.42+row*gap,r,0,Math.PI*2);cx.fill()}}}
      else if(stampPic(v)){A(cx,stampPic(v),0,0,s*1.45,{rot:(Math.random()-.5)*.3});placed.push({n:stampPic(v),x:a,y:b,s:s*1.45})}
      else{cx.rotate((Math.random()-.5)*.4);cx.font=`${s}px ${EMOJI}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(v,0,0)}
      cx.restore()}
    ring(x,y,c,s*.7);hue=(hue+25)%360;tone(500+Math.random()*500,.08,'triangle',.12);learn.saw('paint',kind==='abc'?'reading.letters':kind==='num'||kind==='shape'?'math.count':'talk.vocab',v);
    const inf=stampInfo(),now=performance.now();
    if(streak.key===inf.key&&now-streak.t<15000)streak.n++;else streak={key:inf.key,n:1,t:now};streak.t=now;
    const n=streak.n;
    if(stamp[0]==='abc'){const l=inf.letter;tell(`<span class="pp-big">${l[0]}</span> ${l[0]} is for ${l[1]} ${letPic(l)}`,`${l[0]} is for ${l[1]}`,c)}
    else if(stamp[0]==='num'){tell(`<span class="pp-big">${v}</span> ${word(+v)}`,word(+v),c)}
    else{const nm=plural(n,inf.name);tell(`<span class="pp-big">${n}</span> ${n===1?(stamp[0]==='shape'?cw(inf.name,c):inf.name):nm}${n===1&&inf.extra?` <small>${inf.extra}</small>`:''}`,n===1?inf.name:`${word(n)} ${lc(nm)}`,stamp[0]==='shape'?c:null)}}

  /* ---------- fill bucket ---------- */
  function hexRGB(s){if(s.startsWith('hsl')){const [h,sa,l]=s.match(/[\d.]+/g).map(Number),S=sa/100,L=l/100,k=n=>(n+h/30)%12,a=S*Math.min(L,1-L),f=n=>L-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return[f(0),f(8),f(4)].map(v=>Math.round(v*255))}
    return[1,3,5].map(i=>parseInt(s.slice(i,i+2),16))}
  function flood(x,y,rgb){const w=cv.width,h=cv.height,sx=Math.floor(x*D),sy=Math.floor(y*D);if(sx<0||sy<0||sx>=w||sy>=h)return 0;
    const im=cx.getImageData(0,0,w,h),d=im.data,ln=lx.getImageData(0,0,w,h).data,i0=(sy*w+sx)*4;
    /* the dark ink of the picture that was begun counts as a line too, so its empty parts can be filled */
    if(start){const z=zx.getImageData(0,0,w,h).data;for(let i=0;i<z.length;i+=4)if(z[i+3]>140&&z[i]+z[i+1]+z[i+2]<250)ln[i+3]=255}
    if(ln[i0+3]>90)return 0;
    const r0=d[i0],g0=d[i0+1],b0=d[i0+2],a0=d[i0+3];
    if(a0>200&&Math.abs(r0-rgb[0])<6&&Math.abs(g0-rgb[1])<6&&Math.abs(b0-rgb[2])<6)return 0;
    const same=p=>{const i=p*4;if(ln[i+3]>90)return false;const a=d[i+3];if(a0<30)return a<30;return Math.abs(a-a0)<60&&Math.abs(d[i]-r0)<48&&Math.abs(d[i+1]-g0)<48&&Math.abs(d[i+2]-b0)<48};
    const m=new Uint8Array(w*h),st=[sy*w+sx];let n=0;
    while(st.length){let p=st.pop();if(m[p])continue;const y0=(p/w)|0;let l=p,r=p;const rowS=y0*w,rowE=rowS+w-1;
      while(l>rowS&&!m[l-1]&&same(l-1))l--;while(r<rowE&&!m[r+1]&&same(r+1))r++;
      for(let q=l;q<=r;q++){m[q]=1;n++;if(y0>0){const u=q-w;if(!m[u]&&same(u))st.push(u)}if(y0<h-1){const v=q+w;if(!m[v]&&same(v))st.push(v)}}}
    /* grow the fill under soft edges, so no white halo is left next to lines */
    const grow=Math.max(2,Math.round(D*2));for(let k=0;k<grow;k++){const add=[];for(let p=0;p<m.length;p++){if(m[p])continue;const xx=p%w;
      if((xx>0&&m[p-1]===1)||(xx<w-1&&m[p+1]===1)||(p>=w&&m[p-w]===1)||(p<m.length-w&&m[p+w]===1)){if(k===0||ln[p*4+3]>0)add.push(p)}}for(const p of add)m[p]=2;for(const p of add)m[p]=1}
    for(let p=0;p<m.length;p++)if(m[p]){const i=p*4;d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];d[i+3]=255}
    cx.putImageData(im,0,0);return n}
  function partAt(x,y){let best=-1;parts.forEach((p,i)=>{if(lx.isPointInPath(p.path,x*D,y*D)&&(best<0||p.area<parts[best].area))best=i});return best}
  function fillAt(x,y,B=brushNow()){const c=ink(B),rgb=hexRGB(c);let any=0,hit=-1;
    for(const [a,b] of unique(copies(x,y))){const n=flood(a,b,rgb);if(n){any+=n;if(hit<0)hit=partAt(a,b)}}
    hue=(hue+40)%360;
    if(!any){buzz();return}
    ring(x,y,c,40);ring(x,y,'#FFFFFF',24);tone(300,.25,'sine',.15,0,700);
    const name=B.color==='rainbow'?'Rainbow':B.name;
    if(hit>=0){filled.add(hit);const part=parts[hit];
      if(page.id==='num'){const k=filled.size;tell(`<span class="pp-big">${k}</span> ${word(k)}`,word(k),c);
        if(k===parts.length&&!doneTold){doneTold=true;g.later(()=>{tell(`${ic('i-h-party')} You counted ${word(k)}!`,`You counted ${word(k)}!`);cheer();party();addStar()},700)}return}
      tell(`${cw(name,c)} ${part.name} — it's ${part.shape}!`,SHAPE_SAY[part.shape]||'',c);
      if(!doneTold&&parts.every((p,i)=>!p.count||filled.has(i))){doneTold=true;{const pg=PAGES.find(p=>p[0]===page.id);g.later(()=>{tell(`${ic('i-h-party')} You colored the whole ${lc(pg[2])}!`,`You colored the whole ${lc(pg[2])}!`);cheer();party();addStar()},900)}}}
    else if(page.id==='abc'){const l=LETTERS[letterI];tell(`<span class="pp-big">${l[0]}</span> ${l[0]} is for ${l[1]}`,`${l[0]} is for ${l[1]}`,c)}
    else tell(`Splash! ${cw(name,c)} fills the space`,`${name}!`,c)}

  /* ---------- art talk: describe the stroke the child just made ---------- */
  function describe(path,B=brushNow()){const now=performance.now(),name=B.color==='rainbow'?'Rainbow':B.name,C=B.color==='rainbow'?null:B.color,col=B.color==='rainbow'?'<b class="pp-rb">Rainbow</b>':cw(B.name,B.color);
    let L=0;for(let i=1;i<path.length;i++)L+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
    if(L<10){dots.n=now-dots.t<5000?dots.n+1:1;dots.t=now;const n=dots.n;tell(sym(n===1?`${col} dot!`:`<span class="pp-big">${n}</span> ${word(n)} dots!`),n===1?DOT[name]||'A dot!':null,C);
      /* two dots and more: a whole recorded sentence with the number in it (learn.sayN records 0 to 20) */
      if(n>1&&n<=20&&canSpeak()){if(learn.settings.voice)learn.sayN('{n} dots!',n);else voice.speak(learn.numWord(n).replace(/^./,m=>m.toUpperCase())+' dots!')}return}
    dots.n=0;
    /* resample to even steps, then look at how the direction turns */
    const step=Math.max(6,L/60),R=[path[0]];let acc=0;
    for(let i=1;i<path.length;i++){let [ax,ay]=path[i-1];const [bx,by]=path[i];let seg=Math.hypot(bx-ax,by-ay);
      while(acc+seg>=step){const t=(step-acc)/seg;ax+=(bx-ax)*t;ay+=(by-ay)*t;R.push([ax,ay]);seg=Math.hypot(bx-ax,by-ay);acc=0}acc+=seg}
    R.push(path[path.length-1]);
    const ang=[];for(let i=1;i<R.length;i++)ang.push(Math.atan2(R[i][1]-R[i-1][1],R[i][0]-R[i-1][0]));
    const dl=[];for(let i=1;i<ang.length;i++){let x=ang[i]-ang[i-1];while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;dl.push(x)}
    const turn=dl.reduce((a,b)=>a+b,0),absT=dl.reduce((a,b)=>a+Math.abs(b),0);
    /* corners: a sharp bend over a short window */
    let corners=0;for(let i=0;i<dl.length;){const w3=(dl[i]||0)+(dl[i+1]||0)+(dl[i+2]||0);if(Math.abs(w3)>.95){corners++;i+=4}else i++}
    let sign=0,flips=0;for(const x of dl){if(Math.abs(x)<.06)continue;const s=Math.sign(x);if(sign&&s!==sign)flips++;sign=s}
    const [fx0,fy0]=path[0],[lx0,ly0]=path[path.length-1],chord=Math.hypot(lx0-fx0,ly0-fy0);
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [x,y] of path){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
    const diag=Math.hypot(x1-x0,y1-y0)||1,big=Math.hypot(W,H),sz=L>big*.55?'Long ':L<90?'Short ':'';
    const closed=chord<diag*.28&&L>60;
    let html,spk;
    if(absT>Math.PI*7&&Math.abs(turn)<absT*.5){html=`Scribble scrabble! Lots of ${col}`;spk='Scribble scrabble! Lots of colour!'}
    else if(Math.abs(turn)>Math.PI*3.4){html=`${col} spiral — round and round!`;spk='A spiral! Round and round!'}
    else if(closed&&corners>=3&&corners<=5&&absT<Math.PI*2.8){const sh=corners===3?'triangle':corners===4?'square':'pentagon';html=`${col} shape with ${word(corners)} corners — like a ${sh}!`;spk=corners===3?'Three corners, like a triangle!':corners===4?'Four corners, like a square!':'Five corners, like a pentagon!'}
    else if(closed&&Math.abs(turn)>Math.PI*1.4){html=`${col} loop — round like a circle!`;spk='A loop, round like a circle!'}
    else if(chord/L>.93){const dx=Math.abs(lx0-fx0),dy=Math.abs(ly0-fy0),dir=dx>dy*2.2?'going across':dy>dx*2.2?'going up and down':'going slanty';
      html=`${sz}straight ${col} line, ${dir}!`;spk=dx>dy*2.2?'A straight line, going across!':dy>dx*2.2?'A straight line, going up and down!':'A straight line, going slanty!'}
    else if(corners>=3&&flips>=2){html=`${col} zigzag — up, down, up, down!`;spk='A zigzag! Up, down, up, down!'}
    else if(flips>=2){html=`${sz}wavy ${col} line, like the sea!`;spk='A wavy line, like the sea!'}
    else if(corners>=1){html=`${col} line with ${word(corners)} ${corners===1?'corner':'corners'}!`;spk=['','A line with one corner!','A line with two corners!','A line with three corners!','A line with four corners!','A line with five corners!','A line with six corners!'][corners]||'A line with lots of corners!'}
    else{html=`${sz}curvy ${col} line!`;spk='A curvy line!'}
    tell(sym(html.replace(/^(\w)/,m=>m.toUpperCase())),spk,C);learn.saw('paint','talk.describe',spk)}
  function sym(html){if(mirror==='off'||mirrorTold)return html;mirrorTold=true;return html+(mirror==='snow'?' <small>Six parts match — like a snowflake!</small>':' <small>Both sides match — that\'s symmetry!</small>')}

  /* ---------- undo / redo (ink, paper and picture together) ---------- */
  /* undo keeps 5 full-resolution steps: shrinking the copies blurred the picture a little more on every undo, and 16 copies
     could use hundreds of MB on a cheap tablet */
  const hist=[],future=[],MAX=5;
  function snap(){const c=document.createElement('canvas'),k=1;c.width=Math.max(1,Math.round(cv.width*k));c.height=Math.max(1,Math.round(cv.height*k));c.getContext('2d').drawImage(cv,0,0,c.width,c.height);return{c,paper,page:{...page},letterI,numN,filled:new Set(filled),doneTold,start,placed:placed.length}}
  function remember(){hist.push(snap());if(hist.length>MAX)hist.shift();future.length=0;changed=true;saveSoon()}
  function restore(s){cx.save();cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(s.c,0,0,s.c.width,s.c.height,0,0,cv.width,cv.height);cx.restore();
    const pageChanged=s.page.id!==page.id||s.letterI!==letterI||s.numN!==numN||s.paper!==paper;
    paper=s.paper;page={...s.page};letterI=s.letterI;numN=s.numN;board.style.background=paper;
    if(pageChanged){drawPage();drawGuide()}filled=new Set(s.filled);doneTold=s.doneTold;placed.length=Math.min(placed.length,s.placed||0);setStart(s.start||null)}
  /* Undoing a New paper brings the picture back out of the book (no copy is left behind); redoing it puts it back in. */
  function undo(){if(pts.size)return;const s=hist.pop();if(!s){buzz();return}const f=snap();
    if(s.archived){book.remove(s.archived);f.rearchive=true}future.push(f);restore(s);changed=true;saveSoon();tone(500,.1,'triangle')}
  function redo(){if(pts.size)return;const s=future.pop();if(!s){buzz();return}const h=snap();
    if(s.rearchive){const id=archive(true);if(id){h.archived=id;zoomAway()}}hist.push(h);restore(s);changed=true;saveSoon();tone(650,.1,'triangle')}

  /* ---------- the picture book: a timeline of finished pictures, kept on this device ---------- */
  const book=window.PAINT_BOOK||{add(){return Promise.resolve()},remove(){return Promise.resolve()},list(){return Promise.resolve([])},
    get(){return Promise.resolve(null)},saveNow(){return Promise.resolve()},loadNow(){return Promise.resolve(null)},idle(){return Promise.resolve()}};
  let openedFrom=null,changed=false,saveT=0,unsaved=false,bookURLs=[];
  const newId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const blobOf=(c,type='image/png',q)=>new Promise(ok=>{try{c.toBlob(b=>ok(b),type,q)}catch(e){ok(null)}});
  function copyInk(){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);return c}
  /* the picture as the child sees it (paper colour, paint, outlines), w pixels wide */
  function composite(w){const h=Math.max(1,Math.round(w*cv.height/cv.width)),c=document.createElement('canvas');c.width=w;c.height=h;
    const k=c.getContext('2d');k.fillStyle=paper;k.fillRect(0,0,w,h);k.drawImage(zv,0,0,w,h);k.drawImage(cv,0,0,w,h);k.drawImage(lv,0,0,w,h);return c}
  function hasInk(){const n=128,c=document.createElement('canvas');c.width=n;c.height=n;const k=c.getContext('2d');k.drawImage(cv,0,0,n,n);
    const d=k.getImageData(0,0,n,n).data;for(let i=3;i<d.length;i+=4)if(d[i])return true;return false}
  /* everything needed to show this picture again; the canvases are copied now, encoded a moment later */
  function pictureRec(id){const ink=copyInk(),thumb=composite(240),meta={id,t:Date.now(),paper,page:{...page},letterI,numN,filled:[...filled],doneTold,w:W,h:H,...(start?{start}:{})};
    return Promise.all([blobOf(ink),blobOf(thumb,'image/jpeg',.85)]).then(([inkB,thumbB])=>inkB?{...meta,ink:inkB,thumb:thumbB}:null)}
  /* put the picture on the paper into the book; returns its id, or null when there was nothing to keep */
  /* dirty: whether the picture changed since it came out of the book (an untouched one is already in there) */
  function archive(dirty=changed){if(!hasInk()||(openedFrom&&!dirty))return null;const id=newId();
    book.add(pictureRec(id)).catch(()=>tell('The picture book is full','The picture book is full'));return id}
  /* the old picture shrinks away toward the 📄 button (where the book lives), leaving fresh paper */
  function zoomAway(){const c=composite(Math.min(cv.width,1600));c.className='pp-away';board.appendChild(c);
    const br=board.getBoundingClientRect(),bt=$s('[data-cat="paper"]').getBoundingClientRect(),
      dx=bt.left+bt.width/2-(br.left+br.width/2),dy=bt.top+bt.height/2-(br.top+br.height/2),
      still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gone=false;const done=()=>{if(!gone){gone=true;c.remove()}};
    try{c.animate([{transform:'none',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.04)`,opacity:.35}],
      {duration:still?150:750,easing:'cubic-bezier(.55,0,.75,.2)',fill:'forwards'}).onfinish=done}catch(e){done()}
    g.later(done,1200);g.onEnd(done);tone(900,.35,'sine',.12,0,220)}
  /* the picture on the paper is saved a moment after every change, and when the child leaves */
  function saveSoon(){unsaved=true;clearTimeout(saveT);saveT=g.later(saveNow,1200)}
  function saveNow(){if(!unsaved||!cv.width)return;unsaved=false;
    book.saveNow(hasInk()||page.id!=='blank'||paper!=='#FFFFFF'?pictureRec('now').then(r=>r&&{...r,openedFrom,changed}):null).catch(()=>{})}
  g.onEnd(saveNow);
  /* draw a stored paint layer onto the paper, keeping its shape (a picture from a turned tablet is fitted, not stretched) */
  function loadImage(blob){if(window.createImageBitmap)return createImageBitmap(blob);
    return new Promise((ok,no)=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=no;im.src=u})}
  function applyRec(rec,img){paper=rec.paper;page={...rec.page};letterI=rec.letterI;numN=rec.numN;board.style.background=paper;
    cx.save();cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);
    const k=Math.min(cv.width/img.width,cv.height/img.height),dw=img.width*k,dh=img.height*k;cx.drawImage(img,(cv.width-dw)/2,(cv.height-dh)/2,dw,dh);cx.restore();
    drawPage();drawGuide();filled=new Set(rec.filled||[]);doneTold=!!rec.doneTold;placed.length=0;setStart(rec.start||null)}
  /* tap a picture in the book: the picture on the paper goes into the book first, then the old one comes back */
  function openPicture(id){if(pts.size)return;book.get(id).then(rec=>rec&&rec.ink?loadImage(rec.ink).then(img=>{if(!g.alive||pts.size)return;
      const dirty=changed;remember();const old=archive(dirty);if(old){hist[hist.length-1].archived=old;zoomAway()}
      applyRec(rec,img);openedFrom=id;changed=false;saveSoon();tone(660,.15,'triangle');tone(990,.2,'triangle',.12,.1);
      tell(ic('i-book')+'\u2060 Here it is again! Keep drawing','Here it is again')}):null).catch(()=>buzz())}
  /* the book in the 📄 menu: a strip of pictures, oldest on the left, scrolled to the newest */
  function renderBook(){const el=menu.querySelector('.pp-book');if(!el)return;
    book.list().then(list=>{if(openCat!=='paper'||!el.isConnected)return;bookURLs.forEach(u=>URL.revokeObjectURL(u));bookURLs=[];
      const day=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?'Today':d.toLocaleDateString(undefined,{weekday:'short',day:'numeric'})};
      el.innerHTML=list.length?list.map(r=>{const u=r.thumb?URL.createObjectURL(r.thumb):'';if(u)bookURLs.push(u);
        return `<button class="pp-pic" data-pic="${r.id}" aria-label="Picture from ${day(r.t)}" title="Picture from ${day(r.t)}"><img src="${u}" alt="" draggable="false"><span>${day(r.t)}</span></button>`}).join('')
        :'<p class="pp-empty">Your finished pictures will be kept here. Tap New paper when you are done with one.</p>';
      el.scrollLeft=el.scrollWidth}).catch(()=>{})}
  g.onEnd(()=>bookURLs.forEach(u=>URL.revokeObjectURL(u)));

  /* ---------- choosing things ---------- */
  function setColor(c,n,quiet){color=c;colorName=n;learn.saw('paint','talk.vocab',n);if(tool==='eraser')setTool(prevTool,true);syncBar();
    if(!quiet){if(c==='rainbow')tell('<b class="pp-rb">Rainbow!</b> <small>red, orange, yellow, green, blue, purple</small>','Rainbow! Red, orange, yellow, green, blue, purple');
      else tell(`<span class="pp-chip" style="--c:${c}"></span>${cw(n,c)}`,n,c)}}
  function setTool(t,quiet){if(t==='eraser'&&tool!=='eraser')prevTool=tool;tool=t;if(t==='wake')stamp=null;else if(t!=='eraser'&&t!=='stamp'){lastBrush=t;stamp=null}if(t==='stamp'&&!stamp)tool=lastBrush;syncBar();
    if(!quiet){if(t==='eraser')tell(ic('sponge')+'\u2060 Eraser','Eraser');else if(t==='wake')tell(ic('i-m-wake')+'\u2060 Wake up! <small>Tap a stamp, or any paint</small>',null);else{const b=BRUSHES.find(x=>x[0]===t);if(b)tell(`${has('i-b-'+b[0])?ic('i-b-'+b[0]):b[1]} ${b[2]}`,b[2])}}}
  function setSize(s){size=s;syncBar();const n=SIZES.find(x=>x[0]===s)[1];tell(`<span class="pp-chip dot" style="--d:${Math.min(40,s)}px"></span>${n} brush`,`${n} brush`);tone(900-s*10,.1)}
  function setStamp(k,v){stamp=[k,v];tool='stamp';streak={key:'',n:0,t:0};syncBar();const inf=stampInfo();
    tell(k==='abc'?`<span class="pp-big">${v}</span> ${v} is for ${inf.letter[1]} ${letPic(inf.letter)}`:k==='num'?`<span class="pp-big">${v}</span> ${word(+v)}`:`${stampPic(v)?ic(stampPic(v))+' ':''}${k==='shape'?cw(inf.name,ink()):inf.name}${inf.extra?` <small>${inf.extra}</small>`:''}`,
      k==='abc'?`${v} is for ${inf.letter[1]}`:k==='num'?word(+v):inf.name,k==='shape'||k==='abc'||k==='num'?(color==='rainbow'?null:color):null);tone(880,.1,'triangle')}
  function setMirror(m){mirror=m;mirrorTold=false;drawGuide();syncBar();tone(m==='off'?500:990,.2,'triangle');
    tell(m==='off'?'Mirror off':m==='two'?ic('i-m-two')+'\u2060 Two sides match — draw on one side!':m==='four'?'🪞 Four corners match!':ic('s-snowflake')+'\u2060 Snowflake — six parts match!',
      m==='off'?'Mirror off':m==='two'?'Two sides match':m==='four'?'Four corners match':'Snowflake. Six parts match.')}
  /* party mode: every new finger paints in the next colour, so a group of children can tell their lines apart */
  function setParty(on){partyPaint=on;syncBar();tone(on?990:500,.2,'triangle');
    tell(on?ic('i-h-party')+'\u2060 Party paint — every finger gets its own colour!':'Party paint off',on?'Every finger gets its own colour':'Party paint off')}
  function setPaper(c,n){if(pts.size)return;remember();paper=c;board.style.background=c;drawPage();drawGuide();tone(720,.12,'triangle');
    tell(c==='#1D1842'?ic('s-moon')+'\u2060 Night paper — try the glow pen!':`${n} paper`,`${n} paper`)}
  function setPage(id){if(pts.size)return;const dirty=changed;remember();
    {const old=archive(dirty);if(old){hist[hist.length-1].archived=old;zoomAway()}openedFrom=null}
    if(id==='abc'){letterI=page.id==='abc'?(letterI+1)%26:letterI}
    if(id==='num'){numN=page.id==='num'?numN%10+1:Math.max(1,numN||1)}
    page={id,arg:0};filled=new Set();doneTold=false;setStart(null);allOff();cx.save();cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.restore();drawPage();
    if(tool!=='fill'&&id!=='blank'){lastBrush='fill';setTool('fill',true)}
    tone(1200,.3,'sine',.12,0,200);
    const intro={blank:['Fresh paper!','Fresh paper!'],house:[ic('s-house')+'\u2060 A house made of a triangle, squares and rectangles. Tap a part with the bucket to color it!','A house made of shapes'],
      snowman:[ic('s-snowman')+'\u2060 A snowman made of big, medium and small circles!','A snowman made of circles'],rocket:[ic('s-rocket')+'\u2060 A rocket: a rectangle, triangles and a circle!','A rocket made of shapes'],
      fish:[ic('s-fish')+'\u2060 A fish: an oval and triangles!','A fish made of shapes'],flower:[ic('s-flower')+'\u2060 A flower: circles, ovals and a rectangle!','A flower made of shapes']};
    if(id==='abc'){const l=LETTERS[letterI];tell(`<span class="pp-big">${l[0]}</span> ${l[0]} is for ${l[1]} ${letPic(l)} <small>tap it again for the next letter</small>`,`${l[0]} is for ${l[1]}`)}
    else if(id==='num')tell(`<span class="pp-big">${numN}</span> Color ${word(numN)} ${numN===1?'dot':'dots'} and count! <small>tap it again for the next number</small>`,`Color ${word(numN)} dots and count`);
    else tell(...intro[id])}
  function clearPaper(){if(pts.size)return;const dirty=changed;remember();const old=archive(dirty);if(old){hist[hist.length-1].archived=old;zoomAway()}openedFrom=null;
    cx.save();cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.restore();filled=new Set();doneTold=false;setStart(null);allOff();tone(1200,.3,'sine',.12,0,200);
    tell(old?'Fresh paper! <small>Your picture is in the book</small>':'Fresh paper!',old?'Fresh paper! Your picture is in the book':'Fresh paper!');
    if(old){learn.saw('paint','create.make');g.later(()=>learn.talk('paint','Tell someone about the picture you just made. What is happening in it?',{at:'top'}),2500)}}
  function save(){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const k=c.getContext('2d');k.fillStyle=paper;k.fillRect(0,0,c.width,c.height);k.drawImage(zv,0,0);k.drawImage(cv,0,0);k.drawImage(lv,0,0);
    const a=document.createElement('a');a.download='wiggle-box-art-'+Date.now()+'.png';a.href=c.toDataURL('image/png');a.click();tone(920,.15,'triangle');tell(ic('i-save')+'\u2060 Saved your picture!','Saved!')}
  function mixPick(c,n){if(!mixA||mixB){mixA=[c,n];mixB=null}else mixB=[c,n];tone(440+MIXIN.findIndex(x=>x[1]===n)*80,.12,'triangle');
    if(mixB){const key=[mixA[1],mixB[1]].sort().join('+'),res=mixA[1]===mixB[1]?[mixA[0],mixA[1]]:MIX[key];
      setColor(res[0],res[1],true);
      tell(`${cw(mixA[1],mixA[0])} + ${cw(mixB[1],mixB[0])} = ${cw(res[1],res[0])}`,mixA[1]===mixB[1]?`Still ${lc(res[1])}`:`${mixA[1]} and ${lc(mixB[1])} make ${lc(res[1])}`,res[0]);
      learn.saw('paint','create.remix',key+'='+res[1]);
      if(mixA[1]!==mixB[1]&&!mixFound.has(res[1])){mixFound.add(res[1]);rewards.discover('paint.'+res[1],'🎨',`${mixA[1]} and ${lc(mixB[1])} make ${lc(res[1])}!`);addStar();cheer();const r=menu.getBoundingClientRect();burst(r.left+r.width/2,r.top+40,30,[res[0]])}
      renderMenu();g.later(()=>{if(openCat==='color'&&mixB)closeMenu()},1500)}
    else renderMenu()}

  /* ---------- the bar and the pop-up menus ---------- */
  function setIcon(el,n,html){const k=n||html;if(el._k===k)return;el._k=k;el.innerHTML=n?pic(n):html}
  const shapeIcon=k=>`<svg viewBox="-50 -50 100 100" class="pp-shp"><path d="${shapeSVG(k)}" fill="#4386ee" stroke="#234f9c" stroke-width="5" stroke-linejoin="round"/></svg>`;
  function syncBar(){const sw=$s('.pp-sw');sw.classList.toggle('rainbow',color==='rainbow');sw.style.setProperty('--c',color==='rainbow'?'transparent':color);
    const bb=$s('[data-cat="brush"]'),bid=(BRUSHES.find(b=>b[0]===(tool==='eraser'||tool==='stamp'||tool==='wake'?lastBrush:tool))||BRUSHES[0]);setIcon(bb.querySelector('.pp-bi'),has('i-b-'+bid[0])?'i-b-'+bid[0]:null,bid[1]);
    bb.querySelector('.pp-dot').style.setProperty('--d',Math.max(5,Math.min(20,size*.45))+'px');
    const si=$s('[data-cat="stamp"] .pp-bi');if(!stamp)setIcon(si,'i-stamp','⭐');else if(stamp[0]==='shape')setIcon(si,null,shapeIcon(stamp[1]));else setIcon(si,stampPic(stamp[1]),`<b class="pp-let">${stamp[1]}</b>`);
    $s('[data-cat="brush"]').classList.toggle('on',tool!=='eraser'&&tool!=='stamp'&&tool!=='wake');$s('[data-cat="stamp"]').classList.toggle('on',tool==='stamp');
    $s('[data-cat="magic"]').classList.toggle('on',mirror!=='off'||tool==='wake');
    const er=$s('#eraser');er.classList.toggle('on',tool==='eraser');er.setAttribute('aria-pressed',tool==='eraser');
    stage.querySelectorAll('.pp-bar [data-cat]').forEach(b=>b.classList.toggle('open',b.dataset.cat===openCat));
    stage.querySelectorAll('.pp-q').forEach(b=>{const on=!partyPaint&&b.dataset.q===color;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
  const opt=(attrs,inner,on,label)=>`<button class="pp-o${on?' on':''}" ${attrs} aria-label="${label}" title="${label}">${inner}</button>`;
  function renderMenu(){const c=openCat;let h='';
    if(c==='color'){h=`<h3>${ic('i-color')}Colors</h3><div class="pp-grid">${COLS.map(([v,n])=>opt(`data-col="${v}" data-n="${n}"`,`${pic('t-'+lc(n),'pp-tube')}<span class="pp-ol">${n}</span>`,color===v,n)).join('')}</div>
      <h3>${ic('mug')}Mixing pot <small>tap two colors</small></h3><div class="pp-mix"><div class="pp-grid mixin">${MIXIN.map(([v,n])=>opt(`data-mix="${v}" data-n="${n}"`,`${pic('c-'+lc(n),'pp-oi')}<span class="pp-ol">${n}</span>`,false,'Mix '+n)).join('')}</div>
      <div class="pp-eq"><span class="pp-swatch${mixA?'':' empty'}" style="--c:${mixA?mixA[0]:'transparent'}"></span>+<span class="pp-swatch${mixB?'':' empty'}" style="--c:${mixB?mixB[0]:'transparent'}"></span>=<span class="pp-swatch big${mixB?'':' empty'}" style="--c:${mixB?color:'transparent'}">${mixB?'':'?'}</span>
      <span class="pp-res">${mixB?cw(colorName,color):''}</span></div></div>`}
    else if(c==='brush'){h=`<h3>${ic('i-b-brush')}Brushes</h3><div class="pp-grid">${BRUSHES.map(([k,i,n])=>opt(`data-tool="${k}"`,`${has('i-b-'+k)?pic('i-b-'+k,'pp-oi'):`<span class="pp-oi">${i}</span>`}<span class="pp-ol">${n}</span>`,tool===k,n)).join('')}</div>
      <h3>${ic('pencil')}Size</h3><div class="pp-grid">${SIZES.map(([s,n])=>opt(`data-size="${s}"`,`<span class="pp-sdot" style="--d:${Math.min(44,s)}px"></span><span class="pp-ol">${n}</span>`,size===s,n+' brush')).join('')}</div>`}
    else if(c==='stamp'){const tabs=[['shapes',ic('s-star'),'Shapes'],['animals',ic('s-dog'),'Animals'],['things',ic('s-rocket'),'Things'],['abc','','ABC'],['num','','123']];
      h=`<h3>${ic('i-stamp')}Stamps</h3><div class="pp-tabs">${tabs.map(([k,i,n])=>`<button class="pp-tab${stampTab===k?' on':''}" data-tab="${k}">${i} ${n}</button>`).join('')}</div><div class="pp-grid">`;
      const sv=stamp&&stamp[1];
      if(stampTab==='shapes')h+=SHAPES.map(([k,n])=>opt(`data-st="shape" data-v="${k}"`,`${shapeIcon(k)}<span class="pp-ol">${n}</span>`,sv===k,n)).join('');
      if(stampTab==='animals')h+=ANIMALS.map(([e,n])=>opt(`data-st="animal" data-v="${e}"`,`${stampPic(e)?pic(stampPic(e),'pp-oi'):`<span class="pp-oi">${e}</span>`}<span class="pp-ol">${n}</span>`,sv===e,n)).join('');
      if(stampTab==='things')h+=THINGS.map(([e,n])=>opt(`data-st="thing" data-v="${e}"`,`${stampPic(e)?pic(stampPic(e),'pp-oi'):`<span class="pp-oi">${e}</span>`}<span class="pp-ol">${n}</span>`,sv===e,n)).join('');
      if(stampTab==='abc')h+=LETTERS.map(([l,w,e])=>opt(`data-st="abc" data-v="${l}"`,`<span class="pp-oi pp-let">${l}</span><span class="pp-ol">${pic('s-'+LP[l],'pp-ic')}${w}</span>`,sv===l,`${l} is for ${w}`)).join('');
      if(stampTab==='num')h+=Array.from({length:11},(_,i)=>opt(`data-st="num" data-v="${i}"`,`<span class="pp-oi pp-let">${i}</span><span class="pp-ol">${NUMW[i]}</span>`,sv===String(i),NUMW[i])).join('');
      h+='</div>'}
    else if(c==='magic'){const M=[['off','i-m-off','No mirror'],['two','i-m-two','Two sides'],['four','i-m-four','Four corners'],['snow','s-snowflake','Snowflake']];
      h=`<h3>${ic('i-magic')}Magic wand</h3><div class="pp-grid">${opt('data-wake',`${pic('i-m-wake','pp-oi')}<span class="pp-ol">Wake up!</span>`,tool==='wake','Wake up a stamp')}</div>
      <h3>${ic('i-m-two')}Mirror magic</h3><div class="pp-grid">${M.map(([k,i,n])=>opt(`data-mir="${k}"`,`${pic(i,'pp-oi')}<span class="pp-ol">${n}</span>`,mirror===k,n)).join('')}</div>
      <h3>${ic('i-h-words')}Helpers</h3><div class="pp-grid">${opt('data-words',`${pic('i-h-words','pp-oi')}<span class="pp-ol">Words ${words?'on':'off'}</span>`,words,'Words on screen')}
      ${opt('data-talk',`${pic('i-h-talk','pp-oi')}<span class="pp-ol">Talk ${talk?'on':'off'}</span>`,talk,'Talk out loud')}</div>
      <h3>${ic('i-h-party')}Painting together</h3><div class="pp-grid">${opt('data-party',`${pic('i-h-party','pp-oi')}<span class="pp-ol">Party ${partyPaint?'on':'off'}</span>`,partyPaint,'Every finger gets its own colour')}</div>`}
    else if(c==='paper'){h=`<h3>${ic('i-book')}My picture book <small>tap one to keep drawing on it</small></h3><div class="pp-book" role="group" aria-label="My picture book"></div>
      <h3>${ic('i-b-fill')}Pictures to color</h3><div class="pp-grid">${PAGES.map(([k,i,n])=>opt(`data-page="${k}"`,`${k==='abc'?'<span class="pp-oi pp-let">A b</span>':k==='num'?'<span class="pp-oi pp-let">1 2</span>':pic(k==='blank'?'i-new':'s-'+k,'pp-oi')}<span class="pp-ol">${k==='abc'&&page.id==='abc'?'Next letter':k==='num'&&page.id==='num'?'Next number':n}</span>`,page.id===k,n)).join('')}</div>
      <h3>${ic('i-paper')}Paper color</h3><div class="pp-grid">${PAPERS.map(([v,n])=>opt(`data-paper="${v}" data-n="${n}"`,`<span class="pp-swatch sq" style="--c:${v}"></span><span class="pp-ol">${n}</span>`,paper===v,n+' paper')).join('')}</div>
      <div class="pp-grid">${opt('id="clr"',`${pic('i-new','pp-oi')}<span class="pp-ol">${clrArm?'Tap again!':'New paper'}</span>`,clrArm,'New paper')}${opt('id="save"',pic('i-save','pp-oi')+'<span class="pp-ol">Save</span>',false,'Save picture')}</div>`}
    menu.innerHTML=h;if(c==='paper')renderBook()}
  function shapeSVG(k){const p={circle:'M0-40A40 40 0 1 1 0 40A40 40 0 1 1 0-40Z',square:'M-36-36H36V36H-36Z',triangle:'M0-38L42 36H-42Z',rectangle:'M-44-26H44V26H-44Z',
    diamond:'M0-44L36 0L0 44L-36 0Z',oval:'M0-28A44 28 0 1 1 0 28A44 28 0 1 1 0-28Z',heart:'M0 34C-56 0-36-48 0-18C36-48 56 0 0 34Z',
    star:Array.from({length:10},(_,i)=>{const r=i%2?17:44,a=-Math.PI/2+i*Math.PI/5;return(i?'L':'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}).join('')+'Z',
    pentagon:Array.from({length:5},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;return(i?'L':'M')+(42*Math.cos(a)).toFixed(1)+' '+(42*Math.sin(a)).toFixed(1)}).join('')+'Z',
    hexagon:Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return(i?'L':'M')+(42*Math.cos(a)).toFixed(1)+' '+(42*Math.sin(a)).toFixed(1)}).join('')+'Z'};return p[k]}
  let clrArm=false,clrT=0;
  function openMenu(c){if(openCat===c){closeMenu();return}openCat=c;if(c==='color'){mixA=mixB=null}clrArm=false;renderMenu();menu.hidden=false;shade.hidden=false;menu.scrollTop=0;syncBar();tone(620,.08,'triangle')}
  function closeMenu(){openCat=null;menu.hidden=true;shade.hidden=true;clrArm=false;syncBar()}
  /* Buttons act when the finger lifts on the same button, however long it was held. A toddler's slow press is a
     long press, and browsers send no click after a long press, so click alone made buttons feel broken.
     A finger that slides off (or scrolls the menu) picks nothing. Keyboard Enter/Space still works through click. */
  function presses(root,fn){let down=null;
    root.addEventListener('pointerdown',e=>{down=e.target.closest('button')});
    root.addEventListener('pointerup',e=>{const b=e.target.closest('button');if(b&&b===down&&root.contains(b))fn(b);down=null});
    root.addEventListener('pointercancel',()=>{down=null});
    root.addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('button');if(b)fn(b)}});
    root.addEventListener('contextmenu',e=>e.preventDefault())}
  presses($s('.pp-bar'),b=>{if(b.dataset.cat)openMenu(b.dataset.cat);else if(b.id==='eraser'){closeMenu();setTool(tool==='eraser'?prevTool:'eraser');tone(tool==='eraser'?380:620,.1,'triangle')}
    else if(b.id==='undo')undo();else if(b.id==='redo')redo()});
  shade.addEventListener('pointerdown',e=>{e.preventDefault();closeMenu()});
  presses($s('.pp-quick'),b=>{const v=b.dataset.q,c=COLS.find(x=>x[0]===v);if(!c)return;closeMenu();partyPaint=false;
    setColor(c[0],c[1]);tone(330+COLS.indexOf(c)*45,.15,'triangle')});
  presses(menu,b=>{const D_=b.dataset;
    if(D_.col){setColor(D_.col,D_.n);tone(330+COLS.findIndex(x=>x[0]===D_.col)*45,.15,'triangle');closeMenu()}
    else if(D_.mix)mixPick(D_.mix,D_.n);
    else if(D_.tool){setTool(D_.tool);tone(620,.1,'triangle');closeMenu()}
    else if(D_.size){setSize(+D_.size);closeMenu()}
    else if(D_.tab){stampTab=D_.tab;renderMenu();tone(700,.06,'triangle')}
    else if(D_.st){setStamp(D_.st,D_.v);closeMenu()}
    else if('wake' in D_){setTool(tool==='wake'?lastBrush:'wake');sparkle();closeMenu()}
    else if(D_.mir){setMirror(D_.mir);closeMenu()}
    else if('words' in D_){words=!words;if(!words)sayEl.classList.remove('show');try{localStorage.setItem('wb-paint-words',words?'on':'off')}catch(e){}renderMenu();tone(700,.08,'triangle');if(words)tell(ic('i-h-words')+'\u2060 Words on')}
    else if('talk' in D_){talk=!talk;try{localStorage.setItem('wb-paint-talk',talk?'on':'off')}catch(e){};if(!talk)voice.stop();renderMenu();tone(700,.08,'triangle');tell(talk?ic('i-h-talk')+'\u2060 Talking on':'Talking off',talk?'Talking on':null)}
    else if('party' in D_){setParty(!partyPaint);closeMenu()}
    else if(D_.page){setPage(D_.page);closeMenu()}
    else if(D_.paper){setPaper(D_.paper,D_.n);closeMenu()}
    else if(b.id==='clr'){if(!clrArm){clrArm=true;renderMenu();tone(500,.1,'triangle');clearTimeout(clrT);clrT=g.later(()=>{clrArm=false;if(openCat==='paper')renderMenu()},3000)}else{clrArm=false;clearPaper();closeMenu()}}
    else if(b.id==='save'){save();closeMenu()}
    else if(D_.pic){openPicture(D_.pic);closeMenu()}});

  /* ---------- touch input ---------- */
  const pos=e=>{const r=board.getBoundingClientRect();return[Math.max(0,Math.min(W,e.clientX-r.left)),Math.max(0,Math.min(H,e.clientY-r.top))]};
  function movePoint(e){const p=pts.get(e.pointerId);if(!p||p.kind==='fill')return;
    const evs=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];
    for(const s of evs.length?evs:[e]){const [x,y]=pos(s);
      if(p.kind==='stamp'){const dist=Math.hypot(x-p.x,y-p.y),stepD=(p.brush.size*2.4+24)*(p.brush.stamp&&stampPic(p.brush.stamp[1])?1.4:1);if(dist>=stepD){const n=Math.min(100,Math.floor(dist/stepD));for(let j=1;j<=n;j++)stampAt(p.x+(x-p.x)*j/n,p.y+(y-p.y)*j/n,p.brush);p.x=x;p.y=y}}
      else{segment(p.x,p.y,x,y,p.brush);p.x=x;p.y=y;if(p.path.length<4000)p.path.push([x,y])}}
    if(p.kind==='draw'){const [x,y]=pos(e);trail(x,y,p.brush);look={x,y,t:tick};if(tick%6===0)nudge(x,y)}}
  /* the brush this finger keeps until it lifts; in party mode each new finger takes the next colour */
  function fingerBrush(){const b=brushNow();if(partyPaint&&b.tool!=='eraser'){const c=COLS[1+partyI++%(COLS.length-4)];b.color=c[0];b.name=c[1]}return b}
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();
    if(openCat){closeMenu();return}
    try{cv.setPointerCapture(e.pointerId)}catch(err){}
    const [x,y]=pos(e);
    const brush=fingerBrush();
    nudge(x,y);look={x,y,t:tick};
    if(tool==='wake'){wakeAt(x,y);return}
    if(tool==='fill'){if(pts.size)return;remember();pts.set(e.pointerId,{kind:'fill'});fillAt(x,y,brush);return}
    if(!pts.size)remember();
    const kind=tool==='stamp'&&stamp?'stamp':'draw';pts.set(e.pointerId,{x,y,kind,brush,path:[[x,y]]});
    if(kind==='stamp')stampAt(x,y,brush);else dab(x,y,brush)});
  cv.addEventListener('pointermove',e=>{if(pts.has(e.pointerId)){e.preventDefault();movePoint(e)}});
  const end=e=>{const p=pts.get(e.pointerId);if(!p)return;if(e.type==='pointerup')movePoint(e);pts.delete(e.pointerId);
    seeEyes();saveSoon();if(p.kind==='draw'&&p.brush.tool!=='eraser'&&e.type!=='pointercancel')describe(p.path,p.brush)};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);cv.addEventListener('lostpointercapture',end);
  g.onEnd(()=>{pts.clear();voice.stop()});

  /* ---------- keyboard ---------- */
  g.keyFirst(e=>{if(e.key==='Escape'&&openCat){closeMenu();return true}return false});
  g.key(e=>{const k=e.key.toLowerCase();
    if(/^[1-9]$/.test(k)){const c=COLS[+k-1];if(c){setColor(c[0],c[1]);return true}}
    if((e.ctrlKey||e.metaKey)&&k==='z'){e.shiftKey?redo():undo();return true}
    if(k==='z'||k==='backspace'||k==='u'){undo();return true}if(k==='y'){redo();return true}
    if(k==='m'){const M=['off','two','four','snow'];setMirror(M[(M.indexOf(mirror)+1)%4]);return true}
    if(k==='e'||k==='0'){setTool(tool==='eraser'?prevTool:'eraser');return true}if(k==='f'){setTool('fill');return true}
    const si=SIZES.findIndex(x=>x[0]===size);
    if(k==='['||k==='-'){setSize(SIZES[Math.max(0,si-1)][0]);return true}if(k===']'||k==='='||k==='+'){setSize(SIZES[Math.min(SIZES.length-1,si+1)][0]);return true}
    return false});

  /* ---------- a picture somebody began: on fresh paper at the start of a visit, under the child's paint. Painting covers it,
     the bucket fills its empty parts, one tap on the curled corner takes it away. It never counts as the child's own picture:
     a page with only this on it is not kept. ---------- */
  const EY={1:[[590,138,34]],2:[[370,230,56],[510,230,56]],3:[[706,336,28],[770,336,28]]},SIM={};
  function startBox(){const w=Math.min(W*(W<480?.98:.9),H*.8*900/620),h=w*620/900;return{x:(W-w)/2,y:H>W*1.05?(H-h)/2:H-h-H*.05,k:w/900}}
  function setStart(n){start=n;$s('.pp-fresh').hidden=!n;eyesOn=n?EY[n].map(()=>true):[];drawStart();if(n)g.later(seeEyes,60)}
  function drawStart(){zx.clearRect(0,0,W,H);if(!start)return;let im=SIM[start];if(!im){im=SIM[start]=new Image();im.addEventListener('load',()=>{if(g.alive)drawStart()});im.src=`games/paint/art/bg-start${start}.webp`}
    if(!im.naturalWidth)return;const b=startBox();zx.drawImage(im,b.x,b.y,900*b.k,620*b.k)}
  /* its eyes stay awake until somebody paints over them */
  function seeEyes(){if(!start||!W)return;const b=startBox();eyesOn=EY[start].map(([x,y])=>cx.getImageData(Math.floor((b.x+x*b.k)*D),Math.floor((b.y+y*b.k)*D),1,1).data[3]<40)}
  function drawEyes(){if(!start)return;const b=startBox(),bl=tick%260<9;EY[start].forEach(([ex,ey,r],i)=>{if(!eyesOn[i])return;const x=b.x+ex*b.k,y=b.y+ey*b.k,q=r*b.k,dx=look.x-x,dy=look.y-y,d=Math.hypot(dx,dy)||1,m=Math.min(q*.38,d*.1);
      if(bl){fx.fillStyle='#d9d2ea';fx.beginPath();fx.ellipse(x,y,q*.92,q*1.0,0,0,7);fx.fill();fx.strokeStyle=INK;fx.lineWidth=Math.max(3,q*.14);fx.lineCap='round';fx.beginPath();fx.moveTo(x-q*.8,y+q*.1);fx.quadraticCurveTo(x,y+q*.6,x+q*.8,y+q*.1);fx.stroke()}else A(fx,'pupil',x+dx/d*m,y+dy/d*m,q*1.05)})}
  $s('.pp-fresh').addEventListener('click',()=>{if(pts.size)return;if(hasInk()){clearPaper();return}remember();setStart(null);tone(1200,.3,'sine',.12,0,200);tell('Fresh paper!','Fresh paper!')});

  /* ---------- the magic wand: a tapped stamp steps out of its print and walks about; tapped paint wakes a blot in its colour.
     They live on the top canvas, never in the picture, the book or undo. ---------- */
  function wakeAt(x,y){const c=live.slice().reverse().find(c=>Math.hypot(x-c.x,y-c.y+c.s*.5)<Math.max(34,c.s*.6));if(c){hop(c,9);c.spin=c.spin?0:Math.PI*2;boing();return}
    const p=placed.slice().reverse().find(p=>Math.hypot(x-p.x,y-p.y)<Math.max(34,p.s*.55));let n=null,col=null,s=Math.min(W,H)*.13;
    if(p){n=p.n;s=Math.max(56,p.s);x=p.x;y=p.y+s*.5}else{const d=cx.getImageData(Math.floor(clamp(x,0,W-1)*D),Math.floor(clamp(y,0,H-1)*D),1,1).data;col=d[3]>60?`rgb(${d[0]},${d[1]},${d[2]})`:color==='rainbow'?`hsl(${rint(0,359)},85%,58%)`:color;s=Math.max(54,Math.min(110,40+size));y+=s*.4}
    live.push({n,col,x,y,s,vx:0,vy:0,h:0,hv:0,tx:x,ty:y,wait:40,t:0,ph:Math.random()*6,dir:1,seed:Math.random()*9,spin:0,love:0});if(live.length>9)live[0].t=1e6;hop(live[live.length-1],7);sparkle();for(let i=0;i<16;i++){const a=Math.random()*6.3,v=1+Math.random()*3;if(!still)sparks.push({x,y:y-s*.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,d:.02+Math.random()*.02,r:4+Math.random()*5,c:pick(['#FFC83D','#FF7FC8','#9A5BFF','#24C786','#3D7BFF']),star:true})}learn.played('paint','create.make')}
  function hop(c,v){if(c.h<=0)c.hv=v}
  function nudge(x,y){for(const c of live){const dx=c.x-x,dy=c.y-c.s*.5-y,d=Math.hypot(dx,dy);if(d<c.s*.9){hop(c,7);c.tx=clamp(c.x+dx/(d||1)*160,30,W-30);c.ty=clamp(c.y+dy/(d||1)*110,c.s,H-6);c.wait=0;c.fast=50;if(c.t%3===0)tone(700+Math.random()*400,.08,'sine',.08)}}}
  function allOff(){placed.length=0;for(const c of live)c.t=1e6}
  function stepLive(){for(let i=live.length-1;i>=0;i--){const c=live[i];c.t++;if(c.love>0)c.love--;if(c.fast>0)c.fast--;if(c.hv||c.h>0){c.h+=c.hv;c.hv-=.7;if(c.h<=0){c.h=0;c.hv=0}}if(c.spin>0)c.spin=Math.max(0,c.spin-.3);
      if(c.t>3000){c.tx=c.x<W/2?-c.s:W+c.s;c.ty=c.y;c.wait=0;c.fast=c.t>9e5?9:c.fast;if(c.x<-c.s*.7||c.x>W+c.s*.7){live.splice(i,1);continue}}
      if(c.wait>0){c.wait--;c.mv=0;if(c.wait===0&&c.t<3000){c.tx=c.s*.5+Math.random()*(W-c.s);c.ty=c.s+Math.random()*(H-c.s-8)}continue}
      const dx=c.tx-c.x,dy=c.ty-c.y,d=Math.hypot(dx,dy),v=(c.fast>0?3.4:1)*(still?.6:1);if(d<4){c.wait=rint(40,150);continue}c.x+=dx/d*Math.min(v,d);c.y+=dy/d*Math.min(v,d);c.mv=v;c.ph+=v*.16;if(Math.abs(dx)>2)c.dir=dx<0?-1:1;
      /* two that meet jump for joy */
      for(const o of live)if(o!==c&&!o.love&&!c.love&&c.t<3000&&Math.hypot(o.x-c.x,o.y-c.y)<(o.s+c.s)*.4){o.love=c.love=320;hop(o,8);hop(c,8);o.wait=c.wait=60;hearts.push({x:(o.x+c.x)/2,y:Math.min(o.y,c.y)-c.s,t:0});chime(3)}}}
  function drawLive(){if(run)drawRun();live.sort((a,b)=>a.y-b.y);for(const c of live){const s=c.s,ls=s*.17,sw=c.mv?Math.sin(c.ph):0,bob=c.mv?Math.abs(Math.cos(c.ph))*s*.05:Math.sin(tick*.05+c.seed)*s*.012,by=c.y-ls*.75-c.h*2-bob;
      fx.fillStyle='rgba(40,24,60,.2)';fx.beginPath();fx.ellipse(c.x,c.y+1,s*.32,s*.07,0,0,7);fx.fill();
      for(const q of [-1,1])A(fx,'leg',c.x+q*s*.15+sw*q*s*.07,c.y-c.h*2,ls,{ay:1,rot:-q*sw*.5*c.dir,sx:c.dir});
      fx.save();fx.translate(c.x,by);fx.rotate((c.mv?Math.sin(c.ph)*.07:0)+c.spin);
      if(c.n)A(fx,c.n,0,-s*.42,s,{sx:1-(c.hv?.06:0),sy:1+(c.hv?.08:0)});
      else{fx.fillStyle=c.col;fx.beginPath();for(let k=0;k<=24;k++){const a=k/24*Math.PI*2,r=s*(.4+Math.sin(a*3+c.seed)*.035+Math.sin(a*5+c.seed*2+tick*.06)*.025);fx.lineTo(Math.cos(a)*r,-s*.36+Math.sin(a)*r*.92)}fx.closePath();fx.fill();fx.fillStyle='rgba(255,255,255,.55)';fx.beginPath();fx.ellipse(-s*.17,-s*.56,s*.1,s*.05,-.6,0,7);fx.fill();
        for(const q of [-1,1]){const ex=q*s*.13+c.dir*s*.05;A(fx,'eyew',ex,-s*.4,s*.2);A(fx,'pupil',ex+c.dir*s*.03,-s*.39,s*.11)}fx.strokeStyle=INK;fx.lineWidth=s*.035;fx.lineCap='round';fx.beginPath();fx.moveTo(-s*.08+c.dir*s*.05,-s*.2);fx.quadraticCurveTo(c.dir*s*.05,-s*.1,s*.08+c.dir*s*.05,-s*.2);fx.stroke()}
      fx.restore()}
    for(let i=hearts.length-1;i>=0;i--){const h=hearts[i];h.t++;if(h.t>60){hearts.splice(i,1);continue}A(fx,'s-heart',h.x+Math.sin(h.t*.15)*5,h.y-h.t*.7,34,{alpha:Math.min(1,(60-h.t)/20)})}}

  /* ---------- the mouse: sits on the desk with its cheese, and now and then runs right across the paper with paint on its feet.
     The prints fade; they are never in the picture. ---------- */
  function mouseGo(){if(run||!W)return;const d=Math.random()<.5?1:-1,y0=H*(.35+Math.random()*.5);run={x:d>0?-60:W+60,d,y0,y:y0,t:0,p:[],c:color==='rainbow'?null:color==='#FFFFFF'?'#BFE6F2':color,h:rint(0,360),w:Math.random()*6};MOUSE.away=true;for(let i=0;i<4;i++)tone(1500+Math.random()*600,.05,'sine',.07,i*.07)}
  function drawRun(){const r=run,s=clamp(Math.min(W,H)*.2,70,140);r.t++;r.x+=r.d*Math.max(2.4,W/230)*(still?.6:1);r.y=r.y0+Math.sin(r.x*.012+r.w)*H*.08;const gone=r.d>0?r.x>W+80:r.x<-80;if(!gone&&r.t%6===0)r.p.push({x:r.x-r.d*s*.2,y:r.y+(r.t%12?0:-9),t:0,c:r.c||`hsl(${(r.h+=26)%360},90%,58%)`});
    for(const p of r.p){p.t++;const al=clamp((230-p.t)/80,0,1);if(al<=0)continue;fx.save();fx.globalAlpha=al;fx.fillStyle=p.c;fx.translate(p.x,p.y);fx.rotate(r.d*Math.PI/2);for(const [a,b,q] of [[0,3,5],[-5,-4,2.3],[0,-6,2.4],[5,-4,2.3]]){fx.beginPath();fx.ellipse(a,b,q,q*.95,0,0,7);fx.fill()}fx.restore()}
    if(!gone)A(fx,(r.t>>2)%2?'mouse1':'mouse2',r.x,r.y+8,s,{ay:1,flip:r.d<0});else{MOUSE.away=false;r.p=r.p.filter(p=>p.t<230);if(!r.p.length)run=null}}

  /* ---------- who lives on the desk (the strip under the paper): the water frog in the jar, the brush family (one for each
     size), the mouse, tubes, tape, a mug, a pencil. Drawn on .pp-kin; taps on the desk reach them through the board. ---------- */
  const KIN=[],JAR={c:null,n:null,t:0,bl:0},MOUSE={away:false},TUBES=(()=>{const a=COLS.filter(c=>c[0]!=='rainbow').slice();const o=[];while(o.length<3)o.push(a.splice(rint(0,a.length-1),1)[0]);return o})();let kW=0,kH=0,kD=1,lastKin='';
  const kin=(n,x,y,w,h,o={})=>{let k=KIN.find(q=>q.n===n);if(!k){k={n,s:art.spring(.16,.84),r:art.spring(.06,.93),t:0};KIN.push(k)}Object.assign(k,{x,y,w,h,on:true},o)};
  function kinLay(){const r=kv.getBoundingClientRect();if(!r.width)return;kD=Math.min(devicePixelRatio||1,2);kW=r.width;kH=r.height;kv.width=Math.round(kW*kD);kv.height=Math.round(kH*kD);KIN.forEach(k=>k.on=false);
    const st=parseFloat(getComputedStyle(desk).getPropertyValue('--strip'))||110,U=Math.min(kH*.96,st*1.62),b=kH-3,wide=kW>760,mid=kW>560,lampW=st*(mid?1.1:.8);kv._u=U;
    kin('jar',U*.42,b,U*.62,U*.58);const bx=wide?kW*.36:mid?kW*.42:U*.94,bs=U*(mid?1.04:.8),gap=[.27,.33,.42];let x=bx;[1,2,3,4].forEach((i,j)=>{kin('br'+i,x,b+U*.24,bs*[.21,.28,.36,.48][j],bs);x+=bs*(gap[j]||0)*(mid?1:.7)});
    const e=kW-lampW;if(e-x>U*.3)kin('mouse',mid?U*1.18:e-U*.2,b-(mid?U*.04:0),U*.46,U*.5);
    if(wide){kin('tube0',x+U*.5,b,U*.34,U*.6,{rot:-.16});kin('tube1',x+U*.86,b,U*.34,U*.6,{rot:.1});if(e-x>U*2.4)kin('tube2',x+U*1.22,b,U*.34,U*.6,{rot:-.05});if(e-x>U*1.7)kin('mug',e-U*.3,b,U*.52,U*.52);if(e-x>U*3)kin('tape',e-U*.95,b,U*.5,U*.44);if(U*1.62<bx-U*.4)kin('pencil',U*1.9,b-U*.02,Math.min(U*.9,(bx-U*1.7)),U*.16)}else if(mid&&e-x>U*.9)kin('tube0',x+U*.5,b,U*.34,U*.6,{rot:-.12})}
  const rk=new ResizeObserver(kinLay);rk.observe(kv);g.onEnd(()=>rk.disconnect());
  /* a brush's hair in the colour that is on it: the white hair times the colour, kept until the colour changes */
  const hair=new Map();
  function tuft(i,c){const k=i+c;if(hair.has(k))return hair.get(k);if(hair.size>24)hair.clear();const [w,h]=art.size('paint','tf'+i),o=document.createElement('canvas');o.width=w;o.height=h;const q=o.getContext('2d');art.draw(q,'paint','tf'+i,w/2,h/2,w);q.globalCompositeOperation='multiply';q.fillStyle=c==='#1D1842'?'#4a4378':c;q.fillRect(0,0,w,h);q.globalCompositeOperation='destination-in';art.draw(q,'paint','tf'+i,w/2,h/2,w);hair.set(k,o);return o}
  const POK={
    jar(k){k.s.kick(.12);JAR.t=46;tone(150,.12,'square',.2,0,210);tone(140,.16,'square',.2,.16,230);
      const c=color==='rainbow'?`hsl(${Math.round(hue/30)*30},85%,58%)`:color,n=colorName;if(color!=='rainbow'&&JAR.n&&JAR.n!==n){const res=MIX[[JAR.n,n].sort().join('+')];if(res){tell(`${cw(JAR.n,JAR.c)} + ${cw(n,c)} = ${cw(res[1],res[0])}`,`${JAR.n} and ${lc(n)} make ${lc(res[1])}`,res[0]);learn.saw('paint','create.remix',[JAR.n,n].sort().join('+')+'='+res[1]);JAR.c=res[0];JAR.n=res[1];chime(4);return}}
      JAR.c=c;JAR.n=color==='rainbow'?null:n},
    mouse(){mouseGo()},mug(k){k.r.kick(.12);for(let i=0;i<5;i++)DUST.push({x:k.x+(Math.random()-.5)*k.w*.4,y:k.y-k.h*.8,vx:(Math.random()-.5)*.6,vy:-1.4-Math.random(),l:1,d:.02,r:7+Math.random()*8,c:'rgba(255,255,255,.75)'});tone(620,.2,'sine',.14,0,820)},
    tape(k){k.r.kick(k.r.x>0?-.5:.5);noise(.3,2600,3,.12,0,1200)},pencil(k){k.r.kick(.35);tone(900,.05,'triangle',.1);tone(1100,.05,'triangle',.1,.08);tone(900,.05,'triangle',.1,.16)}};
  const DUST=[];
  function kinTap(x,y){let b=null;for(const k of KIN)if(k.on&&Math.abs(x-k.x)<Math.max(24,k.w*.55)&&y>k.y-k.h*1.05&&(!b||Math.abs(x-k.x)<Math.abs(x-b.x)))b=k;if(!b)return;
    if(b.n.startsWith('br')){const i=+b.n[2];b.s.kick(.3);b.hop=1;setSize(SIZES[i-1][0]);if(tool==='eraser'||tool==='wake')setTool(lastBrush,true);return}
    if(b.n.startsWith('tube')){const c=TUBES[+b.n[4]];b.s.kick(-.3);squish();for(let i=0;i<12;i++)DUST.push({x:b.x,y:b.y-b.h,vx:(Math.random()-.5)*4,vy:-2-Math.random()*3.4,g:.22,l:1,d:.022,r:4+Math.random()*6,c:c[0]});partyPaint=false;setColor(c[0],c[1]);return}
    b.s.kick(.12);POK[b.n]&&POK[b.n](b)}
  desk.addEventListener('pointerdown',e=>{if(e.target!==desk)return;e.preventDefault();if(openCat){closeMenu();return}const r=kv.getBoundingClientRect();look={x:e.clientX-board.getBoundingClientRect().left,y:e.clientY-board.getBoundingClientRect().top,t:tick};if(e.clientY>r.top)kinTap(e.clientX-r.left,e.clientY-r.top)});
  function drawKin(){if(!kW)return;kx.setTransform(kD,0,0,kD,0,0);kx.clearRect(0,0,kW,kH);const sr=board.getBoundingClientRect(),kr=kv.getBoundingClientRect(),lk={x:look.x+sr.left-kr.left,y:look.y+sr.top-kr.top};
    kx.fillStyle='rgba(50,24,8,.3)';for(const k of KIN)if(k.on&&!(k.n==='mouse'&&MOUSE.away)&&!k.n.startsWith('br')){kx.beginPath();kx.ellipse(k.x+k.w*.06,k.y-1,k.w*.52,Math.min(9,k.w*.1),0,0,7);kx.fill()}
    for(const k of KIN){if(!k.on)continue;const s=k.s.step(),r=k.r.step(),{x,y,w,h}=k,gz=Math.max(-1,Math.min(1,(lk.x-x)/220)),gy=Math.max(-1,Math.min(1,(lk.y-y+h)/220));
      if(k.n==='jar'){if(JAR.t>0)JAR.t--;if(JAR.bl>0)JAR.bl--;else if(Math.random()<.012)JAR.bl=5;const f=w/220,br=still?0:Math.sin(tick*.05)*.015,up=JAR.t>30?(46-JAR.t)*h*.012:JAR.t>0?JAR.t*h*.0065:0,fy=y-h*.86-up;
        /* the water, in whatever colour was rinsed out last */const c=JAR.c||'#bfe6f2',ty=y-h*.8;kx.save();kx.globalAlpha=JAR.c?.78:.6;kx.fillStyle=c;kx.beginPath();kx.moveTo(x-w*.36,ty);for(let i=0;i<=8;i++)kx.lineTo(x-w*.36+w*.72*i/8,ty+Math.sin(tick*.08+i)*1.6*(1+(JAR.t>0?2:0)));kx.lineTo(x+w*.31,y-h*.07);kx.quadraticCurveTo(x,y-h*.02,x-w*.31,y-h*.07);kx.closePath();kx.fill();kx.restore();
        A(kx,JAR.t>8?'frog2':'frog',x,fy,w*1.02,{ay:.66,sx:1-s-br,sy:1+s+br});const q=w*1.02/220,ey=fy-250*.66*q*(1+s+br)+62*q;for(const d of [-52,52])A(kx,'pupil',x+d*q*(1-s)+gz*8*q,ey+gy*8*q,30*q);if(JAR.bl>0)A(kx,'lids',x,ey,130*q);
        kx.save();kx.globalAlpha=.3;kx.fillStyle=c;kx.beginPath();kx.moveTo(x-w*.35,ty+4);kx.lineTo(x+w*.35,ty+4);kx.lineTo(x+w*.31,y-h*.07);kx.quadraticCurveTo(x,y-h*.02,x-w*.31,y-h*.07);kx.fill();kx.restore();A(kx,'jar',x,y+2,w,{ay:1});for(const d of [-1,1])A(kx,'paw',x+d*w*.23,y-h*.95,w*.26,{sx:d})}
      else if(k.n.startsWith('br')){const i=+k.n[2],on=size===SIZES[i-1][0]&&tool!=='eraser';k.up=(k.up||0)+((on?h*.14:0)-(k.up||0))*.16;if(k.hop>0)k.hop=Math.max(0,k.hop-.045);const j=Math.sin((k.hop||0)*Math.PI)*h*.16,rot=(still?0:Math.sin(tick*.03+i*1.7)*.035)+[-.06,-.02,.02,.05][i-1]+(on&&!still?Math.sin(tick*.09)*.03:0),[iw,ih]=art.size('paint','br'+i),ww=h*iw/ih;
        kx.save();kx.translate(x,y-k.up-j);kx.rotate(rot);kx.scale(1-s*.6,1+s*.6);const c=color==='rainbow'?`hsl(${Math.round(tick*.5/20)*20%360},90%,62%)`:color;if(iw>1)kx.drawImage(tuft(i,c),-ww/2,-h,ww,h);A(kx,'br'+i,0,0,ww,{ay:1});kx.restore()}
      else if(k.n==='mouse'){if(MOUSE.away){A(kx,'cheese',x,y,w*.5,{ay:1});continue}const m=w/172,nib=still?0:Math.max(0,Math.sin(tick*.25))*(tick%200<90?.02:0);A(kx,'mouse3',x,y,w,{ay:1,sx:1-s,sy:1+s-nib});for(const d of [-20,20])A(kx,'pupil',x+d*m+gz*3*m,y-(184-68)*m*(1+s-nib)+gy*3*m,17*m)}
      else if(k.n.startsWith('tube'))A(kx,'t-'+lc(TUBES[+k.n[4]][1]),x,y,w,{ay:1,rot:k.rot,sx:1+s*.7,sy:1-s});
      else if(k.n==='tape')A(kx,'tape',x+r*40,y,w,{ay:1,rot:r*1.6});else if(k.n==='pencil')A(kx,'pencil',x+r*30,y,w,{ay:1,sy:1-Math.abs(r)*.4,rot:r*.12});
      else A(kx,k.n,x,y,w,{ay:1,rot:r*.4,sx:1+s,sy:1-s})}
    for(let i=DUST.length-1;i>=0;i--){const p=DUST[i];p.x+=p.vx;p.y+=p.vy;p.vy+=p.g||0;p.l-=p.d;if(p.l<=0){DUST.splice(i,1);continue}kx.globalAlpha=Math.min(1,p.l*1.6);kx.fillStyle=p.c;kx.beginPath();kx.arc(p.x,p.y,p.r*(.5+p.l*.5),0,7);kx.fill();kx.globalAlpha=1}}
  g.loop(()=>{if(tick%2===0)drawKin();if(tick-look.t>300&&tick%170===0){look.x=Math.random()*W;look.y=Math.random()*H}if(!still&&!pts.size&&!openCat&&tick>900&&tick%1700===0)mouseGo()});
  art.ready('paint').then(()=>{hair.clear();if(g.alive){drawPage();syncBar()}});
  board.style.background=paper;syncBar();resize();
  /* the picture from last time comes back; if the child already started a new one, the old one goes into the book */
  book.loadNow().then(rec=>{if(!g.alive)return;if(!rec||!rec.ink){if(!rec&&!hist.length&&!pts.size&&page.id==='blank')setStart(rint(1,3));return}
    if(hist.length||pts.size){book.add({...rec,id:newId(),t:Date.now()-1});return}
    return loadImage(rec.ink).then(img=>{if(!g.alive||hist.length||pts.size)return;applyRec(rec,img);openedFrom=rec.openedFrom||null;changed=!!rec.changed})}).catch(()=>{if(g.alive&&!hist.length)setStart(rint(1,3))});
  /* the welcome waits for the fonts and the slide-in; a child who is already busy keeps their own caption */
  /* 💡 an idea to draw: no right answer, tap again for another */
  const IDEAS=[['s-fish s-house','Draw a house for a fish!'],['s-dino s-cupcake','Draw a dinosaur birthday party!'],['s-rainbow s-car','Draw a rainbow car!'],['s-cat s-crown','Draw a cat who is a king!'],
    ['s-rocket s-moon','Draw a rocket going to the moon!'],['s-tree s-apple','Draw a tree full of apples!'],['x-caterpillar s-butterfly','Draw a caterpillar and a butterfly!'],['s-umbrella s-frog','Draw a frog in the rain!'],
    ['x-castle s-dino','Draw a castle with a dragon!'],['s-octopus s-pizza','Draw a monster eating pizza!'],['s-bee s-sunflower','Draw a bee visiting flowers!'],['s-octopus s-whale','Draw an octopus waving hello!'],
    ['s-sun s-moon','Draw a happy face and a sad face!'],['s-bunny s-bolt','Draw someone running really fast!'],['s-moon s-star','Draw the night sky!'],['s-balloon s-elephant','Draw an elephant holding balloons!'],
    ['s-icecream','Draw the biggest ice cream ever!'],['s-rocket s-planet','Draw yourself as an astronaut!'],['s-house s-heart','Draw your family at home!'],['x-ladybug','Draw a ladybug with lots of spots!'],
    ['s-unicorn s-rainbow','Draw a unicorn on a cloud!'],['s-train','Draw a train with lots of cars!'],['s-turtle s-star','Draw a turtle winning a race!'],['x-pumpkin','Draw a pumpkin with a funny face!']];
  let ideaN=-1,ideaT=0;const ideaBtn=$s('.pp-idea'),ideaCard=$s('.pp-ideacard');
  ideaBtn.addEventListener('click',()=>{let i;do i=rint(0,IDEAS.length-1);while(i===ideaN&&IDEAS.length>1);ideaN=i;const[e,t]=IDEAS[i];
    ideaCard.innerHTML=`<span class="pp-ie">${e.split(' ').map(n=>pic(n)).join('')}</span><span>${t}</span>`;ideaCard.hidden=false;ideaCard.classList.remove('show');void ideaCard.offsetWidth;ideaCard.classList.add('show');
    ideaBtn.classList.add('lit');g.later(()=>ideaBtn.classList.remove('lit'),2600);sparkle();learn.say(t);learn.played('paint','create.design');clearTimeout(ideaT);ideaT=g.later(()=>{ideaCard.classList.remove('show');g.later(()=>{if(!ideaCard.classList.contains('show'))ideaCard.hidden=true},400)},9000)});
  ideaCard.addEventListener('click',()=>{ideaCard.classList.remove('show');ideaCard.hidden=true});
  g.later(()=>{if(!sayEl.textContent)tell(ic('i-color')+'\u2060 Draw anything! Tap a colour, then paint — lots of fingers can paint at once.')},400);

  /* test hook: read the picture the child made (paper + ink + outlines; the begun picture under the ink is not in it) */
  /* helping hand: drag a finger across the middle of the play area */
  g.hint=()=>{const c=stage.querySelector('canvas');if(!c)return null;const r=c.getBoundingClientRect();return{from:{x:r.left+r.width*.3,y:r.top+r.height*.45},to:{x:r.left+r.width*.7,y:r.top+r.height*.5}}};
  GAMES.paint._debug={
    pixel(x,y){const i=[Math.floor(x*D),Math.floor(y*D)],a=cx.getImageData(i[0],i[1],1,1).data,l=lx.getImageData(i[0],i[1],1,1).data,p=hexRGB(paper);
      const m=(u,v,t)=>u*(1-t)+v*t;let c=[0,1,2].map(j=>m(p[j],a[j],a[3]/255));c=[0,1,2].map(j=>Math.round(m(c[j],l[j],l[3]/255)));return c},
    get state(){return{color,colorName,tool,size,stamp,mirror,paper,page:{...page},letterI,numN,openCat,hist:hist.length,future:future.length,filled:filled.size,parts:parts.length,words,talk,party:partyPaint,mixFound:[...mixFound],start,live:live.length}},
    get caption(){return sayEl.textContent},
    partCenters(){return parts.map((p,i)=>{const own=[];
      for(let y=2;y<H;y+=3)for(let x=2;x<W;x+=3){const k=partAt(x,y);if(k===i&&lx.getImageData(Math.floor(x*D),Math.floor(y*D),1,1).data[3]===0)own.push([x,y])}
      if(!own.length)return{name:p.name,count:p.count,pt:null};const mx=own.reduce((a,q)=>a+q[0],0)/own.length,my=own.reduce((a,q)=>a+q[1],0)/own.length;
      own.sort((a,b)=>Math.hypot(a[0]-mx,a[1]-my)-Math.hypot(b[0]-mx,b[1]-my));return{name:p.name,count:p.count,pt:own[0]}})},
    get kin(){return KIN.map(k=>({n:k.n,x:k.x,y:k.y,w:k.w,h:k.h}))},
    get W(){return W},get H(){return H},
    /* the picture book, oldest first, once every save has finished */
    book(){return book.idle().then(()=>book.list()).then(l=>l.map(r=>({id:r.id,t:r.t,page:r.page.id,paper:r.paper})))},
    flush(){saveNow();return book.idle()}};
}});
