/* ============================================================
   FIREWORKS — tap the sky: colors, shapes, counting and patterns
   ------------------------------------------------------------
   A night city by a lake. Tap the sky and a rocket whistles up and bursts; hold your finger longer for a bigger one
   (a glowing ring shows it charging). Bursts come in kinds (peony, golden willow, crackling glitter, ring, palm) with
   glowing trails, and the whole show is mirrored in the lake. City windows light up as the show goes on.
   Modes: 🌈 Colours (named), ⭐ Shapes (named), 🔢 Counting (1 to 10 for a star; later "How many?" with three answers),
   🔁 Patterns (red, blue, red, blue, ?: pick the next colour, then launch it; `math.patterns`).
   Two fingers at once: a double burst. Five fingers: a finale.
   The child chooses: in Colours and Shapes a strip of big swatches picks what the next fireworks will be (🎲 = surprise).
   My sky: every show of eight bursts earns a star in the child's own night sky, kept between visits (learn.firsts, per
   child). Six stars join into a star picture (dipper, house, W, kite, crown): one new picture a night at most.
   ============================================================ */
defineGame('fireworks',{
init(stage,g){
  const COLS=[['red','#FF4F5E'],['orange','#FF9A3D'],['yellow','#FFD93D'],['green','#3FE07A'],['blue','#4F8BFF'],['purple','#B278FF'],['pink','#FF7FC8']];
  const SHAPES=['circle','heart','star','square','triangle','smiley'];
  stage.innerHTML=`<div class="simwrap fw-wrap"><div class="simarea"><canvas class="simcv" aria-label="Night sky"></canvas><div class="simhint" id="hint"></div>
      <div class="fw-pat" hidden></div><div class="fw-quiz" hidden></div><div class="fw-pick"></div></div>
    <div class="dock"><div class="drow"><button class="opt on" data-m="colors"><span class="oe">🌈</span>Colors</button><button class="opt" data-m="shapes"><span class="oe">⭐</span>Shapes</button><button class="opt" data-m="count"><span class="oe">🔢</span>Counting</button><button class="opt" data-m="pattern"><span class="oe">🔁</span>Patterns</button>
    <span class="otext">Tap the sky! Hold for a big one. Drag for sparkles.</span></div></div></div>`;
  const cv=stage.querySelector('canvas'),ctx=cv.getContext('2d'),hintEl=stage.querySelector('#hint'),patEl=stage.querySelector('.fw-pat'),quizEl=stage.querySelector('.fw-quiz');
  const hint=makeHint(hintEl);
  let dims=fitCanvas(cv),W=dims.w,H=dims.h,mode='colors',count=0,frame=0,shapeI=0,colorI=0,lit=0,bursts=0;
  const rockets=[],sparks=[],charging=new Map();let city=[],stars=[],lake=0;
  function setup(){W=dims.w;H=dims.h;lake=Math.round(H*.16);city=[];let x=0;while(x<W){const w=30+Math.random()*60,h=30+Math.random()*90;city.push([x,w,h,Math.random()]);x+=w}
    stars=[];for(let i=0;i<Math.round(W*H/5000);i++)stars.push([Math.random()*W,Math.random()*(H-lake)*.7,Math.random()*6])}
  setup();
  /* soft glow sprites, one per colour, drawn once */
  const sprites=new Map();
  function sprite(c){let s=sprites.get(c);if(s)return s;s=document.createElement('canvas');s.width=s.height=32;const x=s.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);
    gr.addColorStop(0,'#fff');gr.addColorStop(.25,c);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);sprites.set(c,s);return s}
  function shapePts(kind,n){const pts=[];
    const edge=(vs)=>{const per=[];let L=0;for(let i=0;i<vs.length;i++){const a=vs[i],b=vs[(i+1)%vs.length];const l=Math.hypot(b[0]-a[0],b[1]-a[1]);per.push([a,b,l]);L+=l}
      for(let k=0;k<n;k++){let t=k/n*L;for(const [a,b,l] of per){if(t<=l){pts.push([a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]);break}t-=l}}};
    if(kind==='circle')for(let k=0;k<n;k++){const a=k/n*6.283;pts.push([Math.cos(a),Math.sin(a)])}
    if(kind==='heart')for(let k=0;k<n;k++){const t=k/n*6.283;pts.push([16*Math.sin(t)**3/17,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/17])}
    if(kind==='star'){const vs=[];for(let i=0;i<10;i++){const r=i%2?.42:1,a=-Math.PI/2+i*Math.PI/5;vs.push([Math.cos(a)*r,Math.sin(a)*r])}edge(vs)}
    if(kind==='square')edge([[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]]);
    if(kind==='triangle')edge([[0,-.95],[.9,.7],[-.9,.7]]);
    if(kind==='smiley'){const m=Math.floor(n*.6);for(let k=0;k<m;k++){const a=k/m*6.283;pts.push([Math.cos(a),Math.sin(a)])}
      for(let k=0;k<n-m-10;k++){const a=.2*Math.PI+k/(n-m-10)*.6*Math.PI;pts.push([Math.cos(a)*.55,Math.sin(a)*.55])}
      for(let k=0;k<5;k++){pts.push([-.35+Math.cos(k*1.25)*.07,-.3+Math.sin(k*1.25)*.07]);pts.push([.35+Math.cos(k*1.25)*.07,-.3+Math.sin(k*1.25)*.07])}}
    return pts}
  function launch(tx,ty,power=1,col){learn.played('fireworks',mode==='count'?'math.count':mode==='shapes'?'math.shapes':mode==='pattern'?'math.patterns':'talk.vocab');
    ty=Math.min(ty,(H-lake)*.62);if(rockets.length>12)return false;
    const sd=tx<W/2?0:1;if(!col&&mode==='colors'&&pickCs[sd])col=pickCs[sd];const shape=mode==='shapes'&&pickSs[sd]?pickSs[sd]:null;
    rockets.push({x:tx+(Math.random()-.5)*40,y:H+10,tx,ty,t:0,power,col,shape});
    tone(300,.6,'sine',.06,0,1400+power*300);noise(.5,2000,1,.04,0,6000);return true}
  function explode(r){
    const s=Math.min(W,H)*(.16+Math.random()*.06)*r.power;let label='',speakT='';
    let ci=0;
    if(mode==='colors'){const c=r.col||COLS[colorI++%COLS.length];ci=COLS.indexOf(c);kindBurst(r.x,r.y,s,c[1],r.power);label=c[0];speakT=c[0]}
    if(mode==='pattern'){const c=r.col||pick(COLS);ci=COLS.indexOf(c);kindBurst(r.x,r.y,s,c[1],r.power,'peony');label=c[0];speakT=c[0]}
    if(mode==='shapes'){const sh=r.shape||SHAPES[shapeI++%SHAPES.length],c=pick(COLS);ci=COLS.indexOf(c);ring(r.x,r.y,s,c[1],sh,110);label=sh;speakT='A '+sh+'!'}
    if(mode==='count'){if(quizOn)return;count=count%10+1;const n=count,cs=COLS.slice();for(let k=0;k<n;k++){const a=-Math.PI/2+k/n*6.283,d=n===1?0:s*.75;
        const ex=r.x+Math.cos(a)*d,ey=r.y+Math.sin(a)*d;g.later(()=>{ring(ex,ey,s*.32,cs[k%cs.length][1],'circle',36);tone(500+k*60,.12,'triangle',.12)},k*170)}
      ci=(n-1)%COLS.length;label=String(n);speakT=NUMW[n];if(n===10){g.later(()=>{addStar();say('Ten! You counted to ten!');showAdd(3)},n*170+900)}}
    const rc=cv.getBoundingClientRect();floaty(stage,rc.left+r.x,rc.top+r.y-s-20,label.charAt(0).toUpperCase()+label.slice(1));say(speakT);
    noise(.9,900,.4,.45*Math.min(1.4,r.power),0,60,'lowpass');tone(70,.5,'sine',.3,0,40);
    for(let k=0;k<6;k++)g.later(()=>noise(.04,3000+Math.random()*3000,2,.08),600+Math.random()*700);
    bursts++;if(bursts%3===0)lit=Math.min(1,lit+.12);
    lastBurst=[r.x,r.y];showAdd(r.power>1.4?2:1,ci,r.power>1.4);
  }
  /* burst kinds: peony (a round ball), willow (gold, long and drooping), glitter (crackles), ring, palm (thick arms) */
  function kindBurst(x,y,s,col,power,kind){kind=kind||pick(['peony','peony','willow','glitter','ring','palm']);
    if(kind==='ring'){ring(x,y,s,col,'circle',80);return}
    const n=kind==='palm'?9:Math.round(80*Math.min(1.6,power));
    for(let k=0;k<n;k++){const a=k/n*6.283+Math.random()*.1,v=(kind==='palm'?3.4:2+Math.random()*1.6)*s/90;
      if(kind==='palm'){for(let j=0;j<10;j++)sparks.push({x,y,vx:Math.cos(a)*v*(1-j*.06),vy:Math.sin(a)*v*(1-j*.06),l:1,c:col,r:2.6,trail:1,drag:.975,grav:.03})}
      else sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:col,r:kind==='willow'?2:2.8,trail:1,drag:kind==='willow'?.965:.982,grav:kind==='willow'?.02:.035,fade:kind==='willow'?.0075:.012,glit:kind==='glitter'})}
    for(let k=0;k<26;k++){const a=Math.random()*6.283,v=Math.random()*2;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.8,c:'#FFF6D0',r:1.6})}
    if(kind==='glitter')for(let k=0;k<8;k++)g.later(()=>noise(.03,5000+Math.random()*3000,3,.06),400+k*90)}
  function ring(x,y,s,col,shape,n){for(const [px,py] of shapePts(shape,n))sparks.push({x,y,tx:x+px*s,ty:y+py*s,vx:0,vy:0,l:1,c:col,form:28,r:3.2})
    for(let k=0;k<26;k++){const a=Math.random()*6.283,v=Math.random()*2;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.8,c:'#FFF6D0',r:1.6})}}

  /* ---------- 🔁 Patterns: continue the colour pattern ---------- */
  let pat=null,patPick=null;
  const MARK={red:'●',orange:'▲',yellow:'★',green:'■',blue:'◆',purple:'♥',pink:'✚'};
  function newPattern(){const L=learn.level('math.patterns',3);let cs;do cs=shuffle(COLS.slice());while(cs.slice(0,3).some(c=>c[0]==='red')&&cs.slice(0,3).some(c=>c[0]==='green'));const unit=[[0,1],[0,0,1],[0,1,2],[0,1,1,2]][L].map(i=>cs[i]);
    const shown=[];while(shown.length<unit.length*2+(L>1?1:0))shown.push(unit[shown.length%unit.length]);pat={unit,shown,want:unit[shown.length%unit.length]};pat.opts=shuffle([...new Map([...unit,pick(COLS.filter(c=>!unit.includes(c)))].map(c=>[c[0],c])).values()]);patPick=null;drawPat();   /* the choices are picked once, so they never jump around under a finger */say('What colour comes next?')}
  function drawPat(){const opts=pat.opts;
    patEl.innerHTML=`<div class="fw-row">${pat.shown.map(c=>`<i style="--c:${c[1]}">${MARK[c[0]]}</i>`).join('')}<i class="fw-q" style="--c:${patPick?patPick[1]:'transparent'}">${patPick?'':'?'}</i></div>
      <div class="fw-opts">${opts.map(c=>`<button class="fw-opt${patPick===c?' on':''}" data-c="${c[0]}" style="--c:${c[1]}" aria-label="${c[0]}">${MARK[c[0]]}</button>`).join('')}</div>`}
  patEl.addEventListener('click',e=>{const b=e.target.closest('.fw-opt');if(!b)return;patPick=COLS.find(c=>c[0]===b.dataset.c);drawPat();tone(700,.1,'triangle');say(b.dataset.c+'.');hint('Now tap the sky!',2500,true)});
  function patLaunch(x,y,power){if(!patPick){hint('Pick the next colour first!',2500,true);shakeEl(patEl);return}
    const ok=patPick===pat.want;learn.tried('fireworks','math.patterns',ok,pat.want[0]);
    if(launch(x,y,power,patPick)){if(ok){pat.shown.push(patPick);patPick=null;pat.want=pat.unit[pat.shown.length%pat.unit.length];chime(pat.shown.length%8);
        if(pat.shown.length>=pat.unit.length*4){showAdd(4);g.later(()=>{const r=patEl.getBoundingClientRect();win(stage,r.left+r.width/2,r.top+30,'🔁',true);say('You made the pattern!');rewards.discover('fireworks.pattern','🔁','A pattern repeats: red, blue, red, blue...')},1200);g.later(newPattern,3200)}else drawPat()}
      else{patPick=null;drawPat();g.later(()=>say('Hmm, look at the pattern again.'),900)}}}

  /* ---------- 🔢 How many? After counting well, sometimes a burst of dots asks the child to count it ---------- */
  let quizOn=false,quizDots=[];   /* the dots stay lit until the answer, so a child can count them again */
  function quiz(){const n=rint(3,Math.min(10,4+learn.level('math.count',6)));quizOn=true;const cx=W*.5,cy=(H-lake)*.38,s=Math.min(W,H)*.22;
    quizDots=[];for(let k=0;k<n;k++){const a=-Math.PI/2+k/n*6.283;g.later(()=>{ring(cx+Math.cos(a)*s,cy+Math.sin(a)*s,s*.25,COLS[k%COLS.length][1],'circle',30);quizDots.push([cx+Math.cos(a)*s,cy+Math.sin(a)*s,COLS[k%COLS.length][1]]);tone(520+k*50,.1,'triangle',.1)},k*250)}
    g.later(()=>{const opts=shuffle([...new Set([n,n+1,Math.max(1,n-1),n+2])].slice(0,3));
      quizEl.innerHTML=`<b>How many?</b>${opts.map(o=>`<button class="fw-ans" data-n="${o}">${o}</button>`).join('')}`;quizEl.hidden=false;say('How many?')},n*250+600);
    quizEl.onclick=e=>{const b=e.target.closest('.fw-ans');if(!b)return;const ok=+b.dataset.n===n;learn.tried('fireworks','math.count',ok,n);
      if(ok){quizEl.hidden=true;quizOn=false;quizDots=[];showAdd(3);const r=b.getBoundingClientRect();win(stage,r.left+r.width/2,r.top,String(n));say(cap(NUMW[n])+'!')}else{shakeEl(b);b.disabled=true;buzz()}}}
  const cap=s=>s[0].toUpperCase()+s.slice(1);

  /* ---------- the child chooses what comes next: big swatches along the top (🎲 = surprise me) ---------- */
  /* two or more children playing: one strip on each half of the lake, and a rocket takes the pick of the half it is
     launched on, so each child chooses their own next firework. One child: one strip for the whole sky. */
  const pickEl=stage.querySelector('.fw-pick'),split=players.active.length>=2,pickEls=[pickEl],pickCs=[null,null],pickSs=[null,null];
  if(split){const r=pickEl.cloneNode(false);pickEl.after(r);pickEls.push(r);pickEl.classList.add('fw-half','fw-l');r.classList.add('fw-half','fw-r')}
  const SVG={circle:'<circle cx="20" cy="20" r="13"/>',heart:'<path d="M20 33C8 24 5 17 9 11c4-5 10-3 11 2 1-5 7-7 11-2 4 6 1 13-11 22z"/>',
    star:'<polygon points="20,5 24,15 35,15 26,22 29,33 20,26 11,33 14,22 5,15 16,15"/>',square:'<rect x="8" y="8" width="24" height="24" rx="2"/>',
    triangle:'<polygon points="20,6 34,32 6,32"/>',smiley:'<circle cx="20" cy="20" r="14"/><circle class="fw-ink" cx="15" cy="16" r="2.2"/><circle class="fw-ink" cx="25" cy="16" r="2.2"/><path class="fw-line" d="M13 23q7 7 14 0"/>'};
  function drawPick(){pickEls.forEach((el,sd)=>{el.hidden=mode!=='colors'&&mode!=='shapes';if(el.hidden)return;const pc=pickCs[sd],ps=pickSs[sd];
    const dice=`<button class="fw-sw fw-dice${(mode==='colors'?!pc:!ps)?' on':''}" data-v="" aria-label="Surprise">🎲</button>`;
    el.innerHTML=dice+(mode==='colors'?COLS.map(c=>`<button class="fw-sw${pc===c?' on':''}" data-v="${c[0]}" style="--c:${c[1]}" aria-label="${c[0]}"></button>`).join('')
      :SHAPES.map(sh=>`<button class="fw-sw fw-shp${ps===sh?' on':''}" data-v="${sh}" aria-label="${sh}"><svg viewBox="0 0 40 40" aria-hidden="true">${SVG[sh]}</svg></button>`).join(''))})}
  /* sd: which half's strip was pressed; with one strip the pick is for the whole sky */
  function choose(v,sd=0){const sides=split?[sd]:[0,1];let on_=false;
    if(mode==='colors'){const c=COLS.find(x=>x[0]===v)||null,nc=pickCs[sd]===c?null:c;for(const s_ of sides)pickCs[s_]=nc;on_=!!nc;if(nc){say(cap(nc[0])+'!');learn.saw('fireworks','talk.vocab',nc[0])}}
    else if(mode==='shapes'){const sh=SHAPES.includes(v)?v:null,ns=pickSs[sd]===sh?null:sh;for(const s_ of sides)pickSs[s_]=ns;on_=!!ns;if(ns){say('A '+ns+'!');learn.saw('fireworks','math.shapes',ns)}}
    drawPick();const on=pickEls[split?sd:0].querySelector('.fw-sw.on');if(on){on.classList.remove('fw-boing');void on.offsetWidth;on.classList.add('fw-boing')}
    tone(on_?760:520,.1,'triangle',.1);if(on_)tone(1140,.12,'sine',.05,.06)}
  pickEls.forEach((el,sd)=>el.addEventListener('click',e=>{const b=e.target.closest('.fw-sw');if(b)choose(b.dataset.v,sd)}));
  drawPick();

  /* ---------- My sky: a constellation that grows with every big show, kept per child between visits ---------- */
  const SKY='fireworks.sky',GOAL=8,PER=6,PICS=5,DAYCAP=PER;
  /* star pictures, points inside each picture's box (0-1): a dipper, a house, a W, a kite, a crown */
  const PIC=[[[0,.2],[.28,.3],[.5,.26],[.68,.5],[1,.55],[.84,.92]],[[.15,.95],[.15,.5],[.5,.1],[.85,.5],[.85,.95],[.5,.7]],
    [[0,.25],[.22,.8],[.45,.38],[.62,.85],[.85,.28],[1,.6]],[[0,.5],[.32,.18],[.66,.45],[1,.15],[1,.85],[.66,.58]],[[0,.85],[.1,.2],[.35,.6],[.5,.08],[.65,.6],[.92,.2]]];
  const CLOSE=[false,true,false,true,false];
  const today=()=>{const d=new Date();return String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')};
  const skyKeys=()=>{try{const a=players.active;return a.length?a.map(k=>players.learnKey(k)):['wb-learn-v1']}catch(e){return['wb-learn-v1']}};
  function readSky(){const seen=new Map();for(const key of skyKeys()){let l=[];try{l=((learn.dataFor(key)||{}).firsts||{})[SKY]||[]}catch(e){}
      for(const id of l){const m=/^(\d)\.(\d):(\d)\.(\d)@(\d{4})$/.exec(id);if(!m)continue;const k=+m[1],j=+m[2];if(k>=PICS||j>=PER||seen.has(k+'.'+j))continue;seen.set(k+'.'+j,{k,j,c:+m[3]%COLS.length,s:+m[4],day:m[5]})}}
    return[...seen.values()].sort((a,b)=>a.k*PER+a.j-(b.k*PER+b.j))}
  let skyStars=readSky(),showN=0,showBig=false;const showCol=new Array(COLS.length).fill(0);let shoot=null,lastBurst=[0,0];
  const slotXY=(k,j)=>{const sky=H-lake,bw=W*.15,bx=W*(.035+k*.19),by=sky*.07,bh=sky*.26,p=PIC[k][j];return[bx+p[0]*bw,by+p[1]*bh]};
  /* the next star goes in the first slot that is empty in the sky shown (for one child their own sky; together, every
     child's sky merged), so it is free for each child playing and is saved for all of them, even when a child's sky has gaps */
  const nextSlot=()=>{const have=new Set(skyStars.map(s=>s.k*PER+s.j));for(let i=0;i<PICS*PER;i++)if(!have.has(i))return i;return-1};
  const canGrow=()=>nextSlot()>=0&&skyStars.filter(s=>s.day===today()).length<DAYCAP&&!shoot;
  function showAdd(n,ci,big){if(ci!=null&&ci>=0)showCol[ci]++;if(big)showBig=true;
    if(!canGrow())return;showN=Math.min(GOAL,showN+n);if(showN>=GOAL)earnStar()}
  function earnStar(){const next=nextSlot();if(next<0)return;const k=Math.floor(next/PER),j=next%PER;
    const c=showCol.indexOf(Math.max(...showCol)),size=1+(showBig?1:0)+(showCol.filter(x=>x>0).length>=3?1:0);
    const star={k,j,c,s:size,day:today()};showN=0;showBig=false;showCol.fill(0);
    const [tx,ty]=slotXY(k,j);shoot={x:lastBurst[0]||W/2,y:lastBurst[1]||H*.4,sx:lastBurst[0]||W/2,sy:lastBurst[1]||H*.4,t:0,star,tx,ty};
    whoosh(true);learn.firsts(SKY).add(`${k}.${j}:${c}.${size}@${star.day}`)}
  function stepShoot(){if(!shoot)return;const S=shoot;S.t+=1/50;const e=1-(1-Math.min(1,S.t))**2,[tx,ty]=slotXY(S.star.k,S.star.j);
    S.x=lerp(S.sx,tx,e);S.y=lerp(S.sy,ty,e)-Math.sin(Math.min(1,S.t)*Math.PI)*60;
    for(let k=0;k<3;k++)sparks.push({x:S.x,y:S.y,vx:(Math.random()-.5)*.8,vy:(Math.random()-.5)*.8,l:.7,c:k?'#FFF6D0':COLS[S.star.c][1],r:2,fade:.02});
    if(S.t>=1){shoot=null;landStar(S.star,tx,ty)}}
  function landStar(st,x,y){skyStars.push(st);skyStars.sort((a,b)=>a.k*PER+a.j-(b.k*PER+b.j));ring(x,y,22,COLS[st.c][1],'star',40);chime(4);tone(1568,.3,'sine',.06,.1);
    learn.saw('fireworks','create.make','sky star');
    if(st.j===PER-1){glowK=st.k;glowT=0;g.later(()=>{fanfare();say('You made a star picture!');const r=cv.getBoundingClientRect();floaty(stage,r.left+x,r.top+y+30,'✨');addStar();
        rewards.discover('fireworks.sky'+st.k,'✨','Your stars made a picture in the sky!')},400)}
    else g.later(()=>say('A new star for your sky!'),250)}
  let glowK=-1,glowT=0;
  function drawSky(){if(!skyStars.length&&!canGrow())return;const tw=frame*.05;
    for(let k=0;k<PICS;k++){const arr=skyStars.filter(s=>s.k===k);if(!arr.length)continue;const full=arr.length>=PER,hot=k===glowK&&glowT<1;if(hot)glowT+=1/90;
      ctx.save();ctx.lineWidth=full?2.2:1.4;ctx.strokeStyle=hot?`rgba(255,236,150,${.5+.5*Math.sin(glowT*20)})`:full?'rgba(255,236,170,.5)':'rgba(255,255,255,.25)';if(!full)ctx.setLineDash([4,6]);
      ctx.beginPath();arr.forEach((s,i)=>{const p=slotXY(k,s.j);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});if(full&&CLOSE[k]){const p=slotXY(k,arr[0].j);ctx.lineTo(p[0],p[1])}ctx.stroke();ctx.restore()}
    ctx.globalCompositeOperation='lighter';
    for(const st of skyStars){const [x,y]=slotXY(st.k,st.j),c=COLS[st.c][1],R=(5+st.s*3)*(1+.12*Math.sin(tw+st.k*3+st.j));
      ctx.globalAlpha=.9;ctx.drawImage(sprite(c),x-R*1.6,y-R*1.6,R*3.2,R*3.2);ctx.strokeStyle='#FFF6D0';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-R,y);ctx.lineTo(x+R,y);ctx.moveTo(x,y-R);ctx.lineTo(x,y+R);ctx.stroke()}
    /* the next star waits as a dashed ring that gets brighter with every burst of the show */
    if(canGrow()){const n=nextSlot(),[x,y]=slotXY(Math.floor(n/PER),n%PER),p=showN/GOAL;
      ctx.globalAlpha=.25+.55*p;ctx.strokeStyle='#FFF6D0';ctx.lineWidth=2;ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(x,y,9+3*Math.sin(tw*1.5),0,6.283);ctx.stroke();ctx.setLineDash([]);
      if(p>0){ctx.globalAlpha=p;const R=4+8*p;ctx.drawImage(sprite('#FFF6D0'),x-R*1.5,y-R*1.5,R*3,R*3)}}
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}

  /* fingers: hold to charge (bigger burst), drag for sparkles, several fingers at once for a double burst or a finale */
  const fm=fingers(cv,{down(f){charging.set(f.id,f);if(fm&&fm.size>=5){finale()}},move(f){
    for(let k=0;k<3;k++)sparks.push({x:f.x,y:f.y,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3,l:.7,c:pick(COLS)[1],r:1.8});
    if(frame%3===0)tone(1800+Math.random()*1500,.04,'sine',.025)},
    up(f){charging.delete(f.id);const moved=Math.hypot(f.x-f.sx,f.y-f.sy);if(moved>60){hint('Sparkly!',1200);return}
      const held=(performance.now()-f.t0)/1000,power=Math.min(1.7,1+Math.max(0,held-.25)*.8);
      if(mode==='pattern'){patLaunch(f.x,f.y,power);return}if(quizOn)return;launch(f.x,f.y,power);if(power>1.4)learn.played('fireworks','motor.timing','hold')}});
  cv.addEventListener('pointerdown',e=>{const f=fm.get(e.pointerId);if(f)f.t0=performance.now()});
  function finale(){hint('Finale!',1500,true);for(let k=0;k<6;k++)g.later(()=>launch(W*(.1+k*.16),(H-lake)*(.15+Math.random()*.25),1.2),k*160);sparkle()}
  stage.querySelector('.drow').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;mode=b.dataset.m;count=0;quizOn=false;quizEl.hidden=true;
    stage.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));patEl.hidden=mode!=='pattern';if(mode==='pattern')newPattern();drawPick();
    say({colors:'Colors!',shapes:'Shapes!',count:'Let us count!',pattern:'Patterns!'}[mode]);tone(600,.08,'triangle')});
  /* after a full count to ten, a "How many?" now and then for children who count well */
  let tens=0;
  function draw(){
    ctx.setTransform(dims.d,0,0,dims.d,0,0);ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(14,10,46,.26)';ctx.fillRect(0,0,W,H-lake);
    for(const s of stars){ctx.fillStyle=`rgba(255,255,255,${.3+.5*Math.abs(Math.sin(frame*.02+s[2]))})`;ctx.fillRect(s[0],s[1],1.6,1.6)}
    drawSky();
    ctx.globalCompositeOperation='lighter';
    for(const r of rockets){ctx.drawImage(sprite(r.col?r.col[1]:'#FFE7A8'),r.x-8*r.power,r.y-8*r.power,16*r.power,16*r.power)}
    if(quizOn)for(const [x,y,c] of quizDots){const R=Math.min(W,H)*.035;ctx.drawImage(sprite(c),x-R,y-R,R*2,R*2)}
    for(const p of sparks){const a=Math.max(0,p.l);if(p.glit&&Math.random()<.4)continue;
      if(p.trail&&p.px!=null){ctx.globalAlpha=a*.5;ctx.strokeStyle=p.c;ctx.lineWidth=p.r*.7;ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke()}
      ctx.globalAlpha=a;const z=p.r*(p.l*.5+.6)*3.2;ctx.drawImage(sprite(p.c),p.x-z,p.y-z,z*2,z*2)}
    /* the charging ring under each held finger */
    for(const f of charging.values()){if(!f.t0)continue;const h=Math.min(1,(performance.now()-f.t0)/1200);ctx.globalAlpha=.8;ctx.strokeStyle='#FFE7A8';ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,14+h*34,-Math.PI/2,-Math.PI/2+h*6.283);ctx.stroke()}
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    const base=H-lake;ctx.fillStyle='#0B0826';for(const [x,w,h,q] of city){ctx.fillRect(x,base-h,w+1,h);ctx.fillStyle='#FFD93D';for(let wy=base-h+8;wy<base-8;wy+=14)for(let wx=x+6;wx<x+w-8;wx+=12){if(((wx*7+wy*3)|0)%5===0||(((wx*13+wy*7)|0)%10)/10<lit*.5)ctx.fillRect(wx,wy,4,6)}ctx.fillStyle='#0B0826'}
    /* the lake: the sky and city mirrored, darker, with ripples */
    ctx.save();ctx.setTransform(1,0,0,1,0,0);const d=dims.d;ctx.globalAlpha=.55;ctx.translate(0,base*d*2);ctx.scale(1,-1);
    ctx.drawImage(cv,0,(base-lake)*d,W*d,lake*d,0,(base-lake)*d,W*d,lake*d);ctx.restore();
    ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='rgba(8,20,60,.55)';ctx.fillRect(0,base,W,lake);
    ctx.strokeStyle='rgba(255,255,255,.08)';ctx.lineWidth=1;for(let y=base+4;y<H;y+=6){ctx.beginPath();const o=Math.sin(frame*.05+y)*8;ctx.moveTo(o,y);ctx.lineTo(W+o,y);ctx.stroke()}
  }
  function resize(){const nd=fitCanvas(cv);if(Math.abs(nd.w-W)<2&&Math.abs(nd.h-H)<2&&nd.d===dims.d)return;dims=nd;setup();ctx.fillStyle='#0E0A2E';ctx.fillRect(0,0,W,H)}
  const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  ctx.fillStyle='#0E0A2E';ctx.fillRect(0,0,W,H);
  hint('Tap the sky to launch a firework!',4000);
  g.later(()=>{if(!rockets.length&&!sparks.length)launch(W*.5,H*.35)},900);
  g.hint=()=>{const r=cv.getBoundingClientRect();return{x:r.left+r.width*.5,y:r.top+r.height*.3}};
  g.key(e=>{if(e.key===' '||e.key==='Enter'){if(mode==='pattern')patLaunch(W*(.15+Math.random()*.7),H*(.15+Math.random()*.4),1);else launch(W*(.15+Math.random()*.7),H*(.15+Math.random()*.4));return true}
    const m={c:'colors',s:'shapes',n:'count',p:'pattern'}[e.key.toLowerCase()];if(m){stage.querySelector(`[data-m="${m}"]`).click();return true}return false});
  GAMES.fireworks._debug={get rockets(){return rockets},get sparks(){return sparks},get count(){return count},get mode(){return mode},get pat(){return pat},quiz,
    get sky(){return skyStars.slice()},get show(){return showN},showAdd,get pick(){return{colour:pickCs[0]&&pickCs[0][0],shape:pickSs[0]}},get picks(){return[0,1].map(i=>({colour:pickCs[i]&&pickCs[i][0],shape:pickSs[i]}))},split,choose:(v,sd)=>choose(v,sd)};
  g.loop(()=>{frame++;
    for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.t+=.028;const e=1-(1-r.t)**2;const sx=r.x,sy=r.y;r.y=lerp(H+10,r.ty,e);r.x=lerp(r.x,r.tx,.06);
      sparks.push({x:sx,y:sy,vx:(Math.random()-.5),vy:1+Math.random(),l:.5,c:'#FFB45C',r:1.6});if(r.t>=1){rockets.splice(i,1);explode(r);
        if(mode==='count'&&count===10){tens++;if(tens>=1&&learn.level('math.count',6)>=1&&Math.random()<.6)g.later(()=>{if(mode==='count'&&!quizOn){count=0;quiz()}},3200)}}}
    for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.px=p.x;p.py=p.y;
      if(p.form>0){p.form--;p.x+=(p.tx-p.x)*.14;p.y+=(p.ty-p.y)*.14;if(p.form===0){p.vx=(p.tx-p.x)*.1+(Math.random()-.5)*.4;p.vy=(Math.random()-.5)*.4}}
      else{p.vy+=p.grav??.035;const dr=p.drag??.985;p.vx*=dr;p.vy*=dr;p.x+=p.vx;p.y+=p.vy;p.l-=p.fade??.012}
      if(p.l<=0)sparks.splice(i,1)}
    if(sparks.length>4000)sparks.splice(0,sparks.length-4000);
    stepShoot();
    draw()});
}});
