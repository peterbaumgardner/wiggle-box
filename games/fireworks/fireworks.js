/* ============================================================
   FIREWORKS — tap the sky: colors, shapes, counting and patterns
   ------------------------------------------------------------
   A night city by a lake. Tap the sky and a rocket whistles up and bursts; hold your finger longer for a bigger one
   (a glowing ring shows it charging). Bursts come in kinds (peony, golden willow, crackling glitter, ring, palm) with
   glowing trails, and the whole show is mirrored in the lake. City windows light up as the show goes on.
   Modes: 🌈 Colours (named), ⭐ Shapes (named), 🔢 Counting (1 to 10 for a star; later "How many?" with three answers),
   🔁 Patterns (red, blue, red, blue, ?: pick the next colour, then launch it; `math.patterns`).
   Two fingers at once: a double burst. Five fingers: a finale.
   ============================================================ */
defineGame('fireworks',{
init(stage,g){
  const COLS=[['red','#FF4F5E'],['orange','#FF9A3D'],['yellow','#FFD93D'],['green','#3FE07A'],['blue','#4F8BFF'],['purple','#B278FF'],['pink','#FF7FC8']];
  const SHAPES=['circle','heart','star','square','triangle','smiley'];
  stage.innerHTML=`<div class="simwrap fw-wrap"><div class="simarea"><canvas class="simcv" aria-label="Night sky"></canvas><div class="simhint" id="hint"></div>
      <div class="fw-pat" hidden></div><div class="fw-quiz" hidden></div></div>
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
    ty=Math.min(ty,(H-lake)*.62);if(rockets.length>12)return false;rockets.push({x:tx+(Math.random()-.5)*40,y:H+10,tx,ty,t:0,power,col});
    tone(300,.6,'sine',.06,0,1400+power*300);noise(.5,2000,1,.04,0,6000);return true}
  function explode(r){
    const s=Math.min(W,H)*(.16+Math.random()*.06)*r.power;let label='',speakT='';
    if(mode==='colors'){const c=COLS[colorI++%COLS.length];kindBurst(r.x,r.y,s,c[1],r.power);label=c[0];speakT=c[0]}
    if(mode==='pattern'){const c=r.col||pick(COLS);kindBurst(r.x,r.y,s,c[1],r.power,'peony');label=c[0];speakT=c[0]}
    if(mode==='shapes'){const sh=SHAPES[shapeI++%SHAPES.length],c=pick(COLS);ring(r.x,r.y,s,c[1],sh,110);label=sh;speakT='A '+sh+'!'}
    if(mode==='count'){if(quizOn)return;count=count%10+1;const n=count,cs=COLS.slice();for(let k=0;k<n;k++){const a=-Math.PI/2+k/n*6.283,d=n===1?0:s*.75;
        const ex=r.x+Math.cos(a)*d,ey=r.y+Math.sin(a)*d;g.later(()=>{ring(ex,ey,s*.32,cs[k%cs.length][1],'circle',36);tone(500+k*60,.12,'triangle',.12)},k*170)}
      label=String(n);speakT=NUMW[n];if(n===10){g.later(()=>{addStar();say('Ten! You counted to ten!')},n*170+900)}}
    const rc=cv.getBoundingClientRect();floaty(stage,rc.left+r.x,rc.top+r.y-s-20,label.charAt(0).toUpperCase()+label.slice(1));say(speakT);
    noise(.9,900,.4,.45*Math.min(1.4,r.power),0,60,'lowpass');tone(70,.5,'sine',.3,0,40);
    for(let k=0;k<6;k++)g.later(()=>noise(.04,3000+Math.random()*3000,2,.08),600+Math.random()*700);
    bursts++;if(bursts%3===0)lit=Math.min(1,lit+.12);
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
        if(pat.shown.length>=pat.unit.length*4){g.later(()=>{const r=patEl.getBoundingClientRect();win(stage,r.left+r.width/2,r.top+30,'🔁',true);say('You made the pattern!');rewards.discover('fireworks.pattern','🔁','A pattern repeats: red, blue, red, blue...')},1200);g.later(newPattern,3200)}else drawPat()}
      else{patPick=null;drawPat();g.later(()=>say('Hmm, look at the pattern again.'),900)}}}

  /* ---------- 🔢 How many? After counting well, sometimes a burst of dots asks the child to count it ---------- */
  let quizOn=false,quizDots=[];   /* the dots stay lit until the answer, so a child can count them again */
  function quiz(){const n=rint(3,Math.min(10,4+learn.level('math.count',6)));quizOn=true;const cx=W*.5,cy=(H-lake)*.38,s=Math.min(W,H)*.22;
    quizDots=[];for(let k=0;k<n;k++){const a=-Math.PI/2+k/n*6.283;g.later(()=>{ring(cx+Math.cos(a)*s,cy+Math.sin(a)*s,s*.25,COLS[k%COLS.length][1],'circle',30);quizDots.push([cx+Math.cos(a)*s,cy+Math.sin(a)*s,COLS[k%COLS.length][1]]);tone(520+k*50,.1,'triangle',.1)},k*250)}
    g.later(()=>{const opts=shuffle([...new Set([n,n+1,Math.max(1,n-1),n+2])].slice(0,3));
      quizEl.innerHTML=`<b>How many?</b>${opts.map(o=>`<button class="fw-ans" data-n="${o}">${o}</button>`).join('')}`;quizEl.hidden=false;say('How many?')},n*250+600);
    quizEl.onclick=e=>{const b=e.target.closest('.fw-ans');if(!b)return;const ok=+b.dataset.n===n;learn.tried('fireworks','math.count',ok,n);
      if(ok){quizEl.hidden=true;quizOn=false;quizDots=[];const r=b.getBoundingClientRect();win(stage,r.left+r.width/2,r.top,String(n));say(cap(NUMW[n])+'!')}else{shakeEl(b);b.disabled=true;buzz()}}}
  const cap=s=>s[0].toUpperCase()+s.slice(1);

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
    stage.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));patEl.hidden=mode!=='pattern';if(mode==='pattern')newPattern();
    say({colors:'Colors!',shapes:'Shapes!',count:'Let us count!',pattern:'Patterns!'}[mode]);tone(600,.08,'triangle')});
  /* after a full count to ten, a "How many?" now and then for children who count well */
  let tens=0;
  function draw(){
    ctx.setTransform(dims.d,0,0,dims.d,0,0);ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(14,10,46,.26)';ctx.fillRect(0,0,W,H-lake);
    for(const s of stars){ctx.fillStyle=`rgba(255,255,255,${.3+.5*Math.abs(Math.sin(frame*.02+s[2]))})`;ctx.fillRect(s[0],s[1],1.6,1.6)}
    ctx.globalCompositeOperation='lighter';
    for(const r of rockets){ctx.drawImage(sprite('#FFE7A8'),r.x-8*r.power,r.y-8*r.power,16*r.power,16*r.power)}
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
  GAMES.fireworks._debug={get rockets(){return rockets},get sparks(){return sparks},get count(){return count},get mode(){return mode},get pat(){return pat},quiz};
  g.loop(()=>{frame++;
    for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.t+=.028;const e=1-(1-r.t)**2;const sx=r.x,sy=r.y;r.y=lerp(H+10,r.ty,e);r.x=lerp(r.x,r.tx,.06);
      sparks.push({x:sx,y:sy,vx:(Math.random()-.5),vy:1+Math.random(),l:.5,c:'#FFB45C',r:1.6});if(r.t>=1){rockets.splice(i,1);explode(r);
        if(mode==='count'&&count===10){tens++;if(tens>=1&&learn.level('math.count',6)>=1&&Math.random()<.6)g.later(()=>{if(mode==='count'&&!quizOn){count=0;quiz()}},3200)}}}
    for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.px=p.x;p.py=p.y;
      if(p.form>0){p.form--;p.x+=(p.tx-p.x)*.14;p.y+=(p.ty-p.y)*.14;if(p.form===0){p.vx=(p.tx-p.x)*.1+(Math.random()-.5)*.4;p.vy=(Math.random()-.5)*.4}}
      else{p.vy+=p.grav??.035;const dr=p.drag??.985;p.vx*=dr;p.vy*=dr;p.x+=p.vx;p.y+=p.vy;p.l-=p.fade??.012}
      if(p.l<=0)sparks.splice(i,1)}
    if(sparks.length>4000)sparks.splice(0,sparks.length-4000);
    draw()});
}});
