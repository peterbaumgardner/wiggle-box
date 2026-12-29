/* ============================================================
   ROBO CODE — program a robot with blocks, loops and functions
   ============================================================ */
defineGame('robo',{
init(stage,g){
  /* map legend: # wall, . floor, * gem, S start (facing right) */
  const LV=[
    {m:['S..*'],par:3,tip:'Tap ⬆️ three times, then press Run.',sol:'FFF'},
    {m:['S.#','..#','..*'],par:6,tip:'Turn with ↩️ and ↪️.',sol:'FRFFLF'},
    {m:['S.....*'],par:2,tip:'Six steps is a lot of blocks. Try 🔁 Repeat to say it once!',loops:true,sol:'6(F)'},
    {m:['S..*','.##.','.##.','*..*'],par:4,tip:'Go around the edge. Move three, turn. Again and again!',loops:true,sol:'3(3(F)R)'},
    {m:['S#####','.*####','#.*###','##.*##','###.*#','####.*'],par:5,tip:'A staircase! What pattern repeats?',loops:true,sol:'5(RFLF)'},
    {m:['S.*.*','.###.','*###*','.###.','*.*.*'],par:4,tip:'A square path! Put a repeat inside a repeat.',loops:true,sol:'4(4(F)R)'},
    {m:['S.*.*.*','######.','*.*.*.*'],par:8,tip:'Teach the robot a new move with ⭐ My move, then use it!',loops:true,fn:true,sol:'PRFFRP',fsol:'6(F)'},
    /* the robot can look: 🧱↪️ means "if a wall is ahead, turn right". Put it in a loop with ⬆️ and it finds its own way. */
    {m:['S...*','####.','..*#.','.###.','*...*'],par:4,tip:'New block! 🧱↪️ looks ahead: if there is a wall, turn right. Try 🔁 [🧱↪️ ⬆️].',loops:true,sense:true,sol:'2(8(WF))'},
    {m:['S.....*','######.','....*#.','.###.#.','.#*..#.','.#####.','*.....*'],par:4,tip:'A big spiral. Let the robot look and decide. Repeat inside repeat!',loops:true,sense:true,sol:'5(6(WF))'}];
  const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
  /* Past the seven hand-made levels, levels are made from the level number: a winding path that grows longer with
     more turns, gems at the corners and the end. Par is the plain program with a 🔁 for every straight run of 3+. */
  function makeLevel(i){let t=(i+1)*2654435761>>>0;const rnd=()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296};
    const k=i-LV.length,N=Math.min(9,5+(k>>1)),segs=Math.min(8,2+(k>>1));
    for(let tries=0;tries<200;tries++){const seen=new Set(['0,0']),path=[[0,0]],gemAt=[];let x=0,y=0,d=0,par=0,ok=true,sol='';
      for(let s=0;s<segs&&ok;s++){if(s){const turn=rnd()<.5?-1:1;d=(d+turn+4)%4;par++;sol+=turn<0?'L':'R'}
        const len=1+Math.floor(rnd()*Math.min(4,N-1));let n=0;
        for(;n<len;n++){const nx=x+DIRS[d][0],ny=y+DIRS[d][1];if(nx<0||ny<0||nx>=N||ny>=N||seen.has(nx+','+ny)||[...DIRS].some(([a,b])=>!(a===-DIRS[d][0]&&b===-DIRS[d][1])&&seen.has((nx+a)+','+(ny+b))&&!(nx+a===x&&ny+b===y)))break;x=nx;y=ny;seen.add(x+','+y);path.push([x,y])}
        if(!n){ok=false;break}par+=n>=3?2:n;sol+=n>=3?n+'(F)':'F'.repeat(n);gemAt.push([x,y])}
      if(!ok||path.length<4)continue;
      const m=Array.from({length:N},()=>Array(N).fill('#'));path.forEach(([a,b])=>m[b][a]='.');gemAt.forEach(([a,b])=>m[b][a]='*');m[0][0]='S';
      while(m.length&&m[m.length-1].every(c=>c==='#'))m.pop();while(m.every(r=>r[r.length-1]==='#'))m.forEach(r=>r.pop());
      return{m:m.map(r=>r.join('')),par,sol,tip:'A new path! Count the steps, and use 🔁 for long straight bits.',loops:true,made:true}}
    return LV[i%LV.length]}
  let L=LV[0];
  let fails=0,li=0,map,rob,gems,prog=[],fnBody=[],target=null,run=null,frame=0,trail=[],speed=1;
  /* juice: dust puffs behind each step, gems that fly to the counter, the medal that drops in, and the level map */
  let dust=[],flies=[],hudPop=0,gemTotal=0,medalPop=null,mapOpen=false,page=0,mapHits=[];
  /* one picture of the atlas as html (written as a plain style string) */
  const pic=(n,px)=>{const a=art._A&&art._A.get('robo'),r=a&&a.map[n];if(!r)return '';const k=px/r[2],f=v=>(v*k).toFixed(1)+'px';return `<span class="spr robo-i" aria-hidden="true" style="display:inline-block;flex:none;width:${px}px;height:${f(r[3])};background:url('${a.url}') ${f(-r[0])} ${f(-r[1])}/${f(a.map._[0])} ${f(a.map._[1])} no-repeat"></span>`};
  const PIC={'⬆️':'i-fwd','↩️':'i-left','↪️':'i-right','🔁':'i-loop','⭐':'i-star','🧱':'i-wall'};
  /* the same words as before, with our own arrows in place of the emoji */
  const drawn=(t,px=24)=>t.replace(/⬆️|↩️|↪️|🔁|⭐|🧱/gu,e=>`<i class="robo-ib k-${PIC[e].slice(2)}">${pic(PIC[e],px)}</i>`);
  const ui=labShell(stage,{label:'Robot world',top:`<span class="lvl" id="lv"></span><button class="pbtn go small" id="run">${pic('i-play',22)} Run</button><button class="pbtn small robo-play" id="play">${pic('tree1',24)} Play</button><button class="pbtn small" id="stop">${pic('i-stop',22)} Reset</button><button class="pbtn small" id="map">${pic('i-map',26)} Levels</button><button class="pbtn small" id="nx">${pic('i-next',24)} Next</button><button class="pbtn small" id="bug">${pic('i-bug',22)} Fix it</button><button class="pbtn small" id="fast">${pic('i-fast',24)} Fast</button><button class="pbtn small" id="clr">${pic('i-clr',18)} Clear code</button>`,
    panel:`<div class="keep rkeep"><div class="pal" id="pal"></div><div class="fx hot"><span class="tag">Your program</span><div id="code" class="code"></div></div><div id="fnwrap" hidden class="fx"><span class="tag">${pic('i-star',16)} My move</span><div id="fcode" class="code"></div></div></div><div class="fx"><span class="tag">Code size</span><div class="row" id="size"></div></div>
      <div class="fx"><span class="tag">Big idea</span><div class="row" id="idea">A program is a list of steps the computer follows in order.</div></div>`});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  const BL={F:[pic('i-fwd',30),'fwd','fwd'],L:[pic('i-left',34),'left','left'],R:[pic('i-right',34),'right','right'],P:[pic('i-star',36),'call','star'],W:[pic('i-wall',34)+pic('i-right',28),'if wall turn right','wall']};
  /* the hint bubble, with drawn arrows */
  const tip=(t,ms)=>{ui.hint(t,ms);const h=ui.area.querySelector('.simhint');if(h&&h.textContent===t)h.innerHTML=drawn(t,22)};
  function load(i){li=i;L=i<LV.length?LV[i]:makeLevel(i);stage.querySelector('#nx')?.classList.remove('pulse');map=L.m.map(r=>r.split(''));gems=new Set();map.forEach((r,y)=>r.forEach((c,x)=>{if(c==='S')rob={x,y,d:L.dir??0,sx:x,sy:y,sd:L.dir??0};if(c==='*')gems.add(x+','+y)}));
    rob.ax=rob.x;rob.ay=rob.y;rob.ad=rob.d;prog=[];fnBody=[];target=null;run=null;trail=[];gemTotal=gems.size;dust=[];flies=[];medalPop=null;mapOpen=false;stage.querySelector('#lv').textContent=`Level ${li+1}`;
    panel.querySelector('#fnwrap').hidden=!L.fn;render();lvB=levelBoard();groundKey='';if(view==='level')tip(L.tip,5000);
    panel.querySelector('#idea').innerHTML=L.sense?'A sensor lets a program decide: IF a wall is ahead, THEN turn. The same few blocks work on any path.':L.fn?'A function is a name for a group of steps. Write it once, use it many times.':L.loops?drawn('A loop repeats steps. 🔁×6 ⬆️ is 2 blocks instead of 6!',18):'A program is a list of steps the computer follows in order.'}
  /* stars: one for the first win on a level and one for the first perfect program, never again for re-running it */
  const wonLv=learn.firsts('robo.win'),perfLv=learn.firsts('robo.perfect'),nearLv=learn.firsts('robo.near');   /* kept between visits */
  /* medals on the level map: 🥇 gold = the best block count, 🥈 silver = within two blocks of it, 🥉 bronze = all gems */
  const medal=i=>perfLv.has(i)?3:nearLv.has(i)?2:wonLv.has(i)?1:0;
  const count=list=>list.reduce((s,b)=>s+1+(b.body?count(b.body):0),0);
  /* Turns the blocks into the list of moves the robot will make. It stops at MAXSTEPS (nine loops of nine inside each
     other used to build billions of moves and freeze the browser) and a ⭐ inside My move does nothing (it used to
     call itself forever and crash Run). */
  const MAXSTEPS=2000;
  function expand(list,inFn=false,out=[],fn=fnBody){for(const b of list){if(out.length>MAXSTEPS)break;
      if(b.body){for(let i=0;i<b.n&&out.length<=MAXSTEPS;i++)expand(b.body,inFn,out,fn)}
      else if(b.k==='P'){if(!inFn)expand(fn,true,out,fn)}
      else out.push({k:b.k,b})}
    return out}
  /* a level's best program written short: '3(3(F)R)' is 🔁×3 [🔁×3 [⬆️] ↪️]. parse() turns it into blocks. */
  function parse(t){let i=0;const seq=()=>{const out=[];while(i<t.length&&t[i]!==')'){const c=t[i];
      if(/[0-9]/.test(c)){i++;i++;out.push({n:+c,body:seq()});i++}else{out.push({k:c});i++}}return out};return seq()}
  /* runs a program on the current map with the robot's own rules (bonk on a wall, 🧱↪️ turns right at a wall, stop when
     every gem is collected), without moving the robot on screen. Used to check every level's best block count. */
  function simulate(p,fn=[]){const H=map.length,Wd=map[0].length,wall=(x,y)=>y<0||x<0||y>=H||x>=Wd||map[y][x]==='#';
    let x=rob.sx,y=rob.sy,d=((rob.sd%4)+4)%4;const left=new Set();map.forEach((r,yy)=>r.forEach((c,xx)=>{if(c==='*')left.add(xx+','+yy)}));
    for(const {k} of expand(p,false,[],fn)){if(!left.size)break;const[dx,dy]=DIRS[d];
      if(k==='W'){if(wall(x+dx,y+dy))d=(d+1)%4}else if(k==='L')d=(d+3)%4;else if(k==='R')d=(d+1)%4;
      else if(k==='F'){if(wall(x+dx,y+dy))return{ok:false,bonk:true,left:left.size};x+=dx;y+=dy;left.delete(x+','+y)}}
    return{ok:!left.size,bonk:false,left:left.size}}
  function parCheck(){const p=parse(L.sol||''),f=parse(L.fsol||'');return{...simulate(p,f),used:count(p)+count(f),par:L.par}}
  function blockHTML(list,path){return list.map((b,i)=>{const p=path+'.'+i;
    if(b.body)return `<div class="cb loop ${target===p?'tgt':''}" data-p="${p}"><div class="lh"><button class="lb" data-n="${p}">${pic('i-loop',24)} × ${b.n}</button><button class="lx" data-del="${p}">✕</button></div><div class="lbody" data-in="${p}">${blockHTML(b.body,p)||'<span class="drop">tap to add inside</span>'}</div></div>`;
    return `<button class="cb k-${BL[b.k][2]} ${run&&run.cur===b?'now':''} ${armed===p?'arm':''}" data-del="${p}" aria-label="${armed===p?'Tap again to remove':BL[b.k][1]}">${BL[b.k][0]}${armed===p?'<i class="cbx">✕</i>':''}</button>`}).join('')}
  function render(){panel.querySelector('#code').innerHTML=`<div class="lbody main ${target===null?'tgt':''}" data-in="m">${blockHTML(prog,'m')||'<span class="drop">tap blocks below</span>'}</div>`;
    panel.querySelector('#fcode').innerHTML=`<div class="lbody main ${target==='f'?'tgt':''}" data-in="f">${blockHTML(fnBody,'f')||'<span class="drop">tap here, then add blocks</span>'}</div>`;
    panel.querySelector('#pal').innerHTML=['F','L','R'].map(k=>`<button class="pb2 k-${BL[k][2]}" data-add="${k}" aria-label="${BL[k][1]}">${BL[k][0]}</button>`).join('')+(L.loops?`<button class="pb2 wide k-loop" data-add="loop">${pic('i-loop',34)} Repeat</button>`:'')+(L.fn?`<button class="pb2 k-star" data-add="P" aria-label="My move">${BL.P[0]}</button>`:'')+(L.sense?`<button class="pb2 wide k-wall" data-add="W">${BL.W[0]} If wall</button>`:'');
    panel.querySelector('#pal').style.setProperty('--pal-w',256+(L.loops?148:0)+(L.fn?82:0)+(L.sense?200:0)+'px');
    const n=count(prog)+count(fnBody);panel.querySelector('#size').innerHTML=`<span class="num">${n}</span> blocks &nbsp;·&nbsp; best: <span class="num">${L.par}</span>${run&&run.done?` &nbsp;·&nbsp; robot did <span class="num">${run.did}</span> steps`:''}`}
  function listAt(p){if(p===null||p==='m')return prog;if(p==='f')return fnBody;const parts=p.split('.');let l=parts[0]==='f'?fnBody:prog,b;for(const i of parts.slice(1)){b=l[+i];l=b.body}return l}
  let armed=null;
  panel.addEventListener('click',e=>{if(run&&!run.done)return;mapOpen=false;const t=e.target;if(t.closest('[data-add],[data-n],[data-del],[data-in]'))setView('level');if(armed&&!t.closest('[data-del]')){armed=null;render()}
    const add=t.closest('[data-add]');if(add){const k=add.dataset.add,l=listAt(target),nb=k==='loop'?{n:2,body:[]}:{k};if(count(prog)+count(fnBody)>=30){buzz();ui.hint('That is 30 blocks, the most the robot can hold. Try a loop!');return}
      if(k==='P'&&target&&target.startsWith('f')){buzz();ui.hint('My move cannot use itself. Put ⭐ in Your program instead.');return}l.push(nb);
      if(k==='loop'){target=(target===null?'m':target)+'.'+(l.length-1)}tone(500+'FLRPW'.indexOf(k)*80,.06,'triangle');render();return}
    const ln=t.closest('[data-n]');if(ln){const parts=ln.dataset.n.split('.'),i=+parts.pop(),b=listAt(parts.length===1?parts[0]:parts.join('.'))[i];b.n=b.n>=9?2:b.n+1;tone(600+b.n*40,.06,'triangle');render();return}
    const del=t.closest('[data-del]');if(del&&del.classList.contains('cb')&&armed!==del.dataset.del){armed=del.dataset.del;tone(520,.05,'triangle');render();return}
    if(del){armed=null;const parts=del.dataset.del.split('.'),i=+parts.pop(),l=listAt(parts.length===1?parts[0]:parts.join('.'));l.splice(i,1);if(target&&target.startsWith(del.dataset.del))target=null;tone(300,.06,'triangle');render();return}
    const tin=t.closest('[data-in]');if(tin){target=tin.dataset.in==='m'?null:tin.dataset.in;tone(700,.04,'sine');render()}});
  stage.querySelector('#run').addEventListener('click',()=>{setView('level');reset();mapOpen=false;const steps=expand(prog);if(!steps.length){ui.hint('Add some blocks first!');return}
    if(steps.length>MAXSTEPS){steps.length=MAXSTEPS;ui.hint('That is a very long program! The robot will do the first 2,000 moves.',4000)}run={steps,i:0,t:0,done:false,did:0,cur:null};tone(660,.1,'triangle');render()});
  stage.querySelector('#stop').addEventListener('click',()=>{if(view==='free'){frB=freeBoard(pick(BKEYS));groundKey='';swoop=1;whoosh();homeBot();return}reset();render()});
  stage.querySelector('#play').addEventListener('click',()=>{mapOpen=false;setView('free')});
  stage.querySelector('#fast').addEventListener('click',e=>{speed=speed===1?3:1;e.currentTarget.innerHTML=pic(speed===1?'i-fast':'snail0',24)+(speed===1?' Fast':' Slow')});
  /* 🐞 Fix it: the robot gets a program that almost works (one block wrong, missing or extra). Run it, spot the bug, fix it. */
  let bugMode=false;
  function flatSolution(){const H=map.length,W=map[0].length,free=(x,y)=>y>=0&&x>=0&&y<H&&x<W&&map[y][x]!=='#';
    let x=rob.sx,y=rob.sy,d=((rob.sd%4)+4)%4;const left=new Set();map.forEach((r,yy)=>r.forEach((c,xx)=>{if(c==='*')left.add(xx+','+yy)}));const out=[];
    while(left.size){const prev=new Map([[x+','+y,null]]),q=[[x,y]];let goal=null;
      while(q.length&&!goal){const[cx,cy]=q.shift();for(const[dx,dy]of DIRS){const nx=cx+dx,ny=cy+dy,k=nx+','+ny;if(!free(nx,ny)||prev.has(k))continue;prev.set(k,cx+','+cy);if(left.has(k)){goal=k;break}q.push([nx,ny])}}
      if(!goal)return null;const path=[];for(let k=goal;k!==x+','+y;k=prev.get(k))path.unshift(k.split(',').map(Number));
      for(const[nx,ny]of path){const want=DIRS.findIndex(([a,b])=>a===nx-x&&b===ny-y);const t=(want-d+4)%4;if(t===1)out.push('R');else if(t===3)out.push('L');else if(t===2)out.push('R','R');d=want;out.push('F');x=nx;y=ny;left.delete(x+','+y)}}
    return out}
  function simOK(p){const H=map.length,W=map[0].length;let x=rob.sx,y=rob.sy,d=((rob.sd%4)+4)%4;const left=new Set();map.forEach((r,yy)=>r.forEach((c,xx)=>{if(c==='*')left.add(xx+','+yy)}));
    for(const k of p){if(k==='L')d=(d+3)%4;else if(k==='R')d=(d+1)%4;else{const nx=x+DIRS[d][0],ny=y+DIRS[d][1];if(ny<0||nx<0||ny>=H||nx>=W||map[ny][nx]==='#')return false;x=nx;y=ny;left.delete(x+','+y)}}return left.size===0}
  function bugProgram(){const sol=flatSolution();if(!sol||sol.length<3)return null;
    for(let t=0;t<40;t++){const p=sol.slice(),i=rint(1,p.length-1),kind=rint(0,2);
      if(kind===0)p.splice(i,1);else if(kind===1){const j=p.findIndex((k,n)=>n>=i&&k!=='F');if(j<0)continue;p[j]=p[j]==='L'?'R':'L'}else p.splice(i,0,'F');
      if(!simOK(p))return p}return null}
  stage.querySelector('#bug').addEventListener('click',()=>{setView('level');mapOpen=false;const p=bugProgram();if(!p){ui.hint('No bug to fix on this level. Try another level!');return}
    prog=p.map(k=>({k}));fnBody=[];target=null;bugMode=true;reset();render();tone(300,.12,'square',.06);tone(240,.14,'square',.05,.1);learn.saw('robo','think.debug','bug');
    ui.hint('This program has one bug! Run it, watch where it goes wrong, then fix it.',5000)});
  stage.querySelector('#clr').addEventListener('click',()=>{setView('level');bugMode=false;prog=[];fnBody=[];target=null;reset();render()});
  stage.querySelector('#nx').addEventListener('click',()=>{load(li+1);setView('level')});
  /* 🗺️ Levels: every level as a bubble on a winding path, with the medal won there (pictures, no reading needed) */
  stage.querySelector('#map').addEventListener('click',()=>{if(mapOpen)mapOpen=false;else{reset();mapOpen=true;page=Math.floor(li/12);learn.say('Pick a level!')}tone(mapOpen?640:480,.08,'triangle');render()});
  const hitAt=(x,y)=>mapHits.find(h=>Math.hypot(x-h.x,y-h.y)<h.r);
  fingers(cv,{down(f){if(mapOpen)f.data.hit=hitAt(f.x,f.y)?.key;else boardDown(f)},move(f){if(!mapOpen&&!('hit' in f.data))boardMove(f)},
    up(f){if('hit' in f.data){if(!mapOpen||!f.data.hit||f.cancelled)return;const h=hitAt(f.x,f.y);if(h&&h.key===f.data.hit)h.act()}else boardUp(f)}});
  function reset(){run=null;dust=[];flies=[];medalPop=null;rob.hmm=0;rob.dizzy=0;rob.bump=0;rob.x=rob.sx;rob.y=rob.sy;rob.d=rob.sd;rob.ax=rob.x;rob.ay=rob.y;rob.ad=rob.d;gems=new Set();map.forEach((r,y)=>r.forEach((c,x)=>{if(c==='*')gems.add(x+','+y)}));trail=[]}
  function tick(){if(!run||run.done)return;run.t+=.06*speed;rob.ax=lerp(rob.ax,rob.x,.3);rob.ay=lerp(rob.ay,rob.y,.3);rob.ad=lerp(rob.ad,rob.d,.3);
    if(run.t<1)return;run.t=0;if(run.i>=run.steps.length){finish();return}const st=run.steps[run.i++],k=st.k;run.did++;if(run.cur!==st.b){run.cur=st.b;render()}
    if(k==='W'){const[dx,dy]=DIRS[((rob.d%4)+4)%4],nx=rob.x+dx,ny=rob.y+dy;rob.look=12;if(ny<0||ny>=map.length||nx<0||nx>=map[0].length||map[ny][nx]==='#'){rob.d++;tone(700,.06,'sine',.06);tone(900,.06,'sine',.05,.05)}else tone(420,.04,'sine',.03)}
    if(k==='L'){rob.d--;tone(500,.05,'square',.04)}if(k==='R'){rob.d++;tone(560,.05,'square',.04)}
    if(k==='F'){const[dx,dy]=DIRS[((rob.d%4)+4)%4],nx=rob.x+dx,ny=rob.y+dy;if(ny<0||ny>=map.length||nx<0||nx>=map[0].length||map[ny][nx]==='#'){run.done=true;buzz();shakeEl(cv);ui.hint('Bonk! The robot hit a wall. Fix the code and try again.');fails++;rob.dizzy=90;rob.bump=1;thud();render();return}
      for(let n=0;n<3;n++)dust.push({x:rob.x,y:rob.y,vx:(Math.random()-.5)*.03-dx*.01,vy:(Math.random()-.5)*.015-dy*.01,l:1});rob.hop=1;trail.push([rob.x,rob.y]);rob.x=nx;rob.y=ny;tone(300+run.i*10,.05,'triangle',.08);rob.squash=1;if(gems.delete(nx+','+ny)){run.got=(run.got||0)+1;{const[fx,fy]=P(nx,ny,.6);flies.push({x:fx,y:fy,t:0})};chime(run.got);rob.joy=20;const sp=toScreen(nx,ny,.6);burst(sp.x,sp.y,24,['#ff2f7e','#fff','#ffb0d0'],6,'star')}}
    if(!gems.size)finish()}
  function finish(){learn.played('robo','think.plan');run.done=true;run.cur=null;render();if(gems.size){ui.hint(`The program ended with ${gems.size} gem${gems.size>1?'s':''} left.`);buzz();fails++;rob.hmm=150;if(gems.size===1)learn.say('One gem is left. Change the program and try again!');else learn.sayN('{n} gems are left. Change the program and try again!',gems.size);return}
    const n=count(prog)+count(fnBody);rob.dance=80;const sp=toScreen(rob.x,rob.y);if(bugMode){bugMode=false;learn.tried('robo','think.debug',true);rewards.discover('robo.debug','🐞','Found and fixed a bug in a program');g.later(()=>ui.hint('Bug fixed! Programmers call this debugging.',3500),900)}learn.spot('robo',li+1);learn.tried('robo','think.plan',fails===0&&n<=L.par+2,'level '+(li+1));fails=0;const kind=n<=L.par?3:n<=L.par+2?2:1,had=medal(li);if(kind>=2)nearLv.add(li);medalPop={kind,t:0,better:had>0&&kind>had};if(kind===3)g.later(sparkle,300);
    g.later(()=>{if(kind===3)learn.say('Gold medal! That is the fewest blocks!');else if(kind===2)learn.sayN('Silver medal! You used {n} blocks. Can you use fewer?',n);else learn.sayN('Bronze medal! You used {n} blocks. Can you use fewer?',n)},1300);const firstWin=!wonLv.has(li);wonLv.add(li);win(stage,sp.x,sp.y,n<=L.par?'Perfect code!':'All gems!',n<=L.par,{star:firstWin});if(L.sense){learn.saw('robo','think.debug','sensor');rewards.discover('robo.sensor','🧱','A sensor lets a robot look and decide what to do.')}stage.querySelector('#nx').classList.add('pulse');if(n<=L.par&&!perfLv.has(li)){perfLv.add(li);addStar()}else if(n>L.par)g.later(()=>ui.hint(`You used ${n} blocks. Can you do it in ${L.par}?`,4000),1800)}
  /* ============================================================
     THE LOOK: a toy-block island in isometric view. The map, the levels and the code above don't know about it: a cell
     (x, y) is drawn at P(x, y, height). x goes down-right on screen, y goes down-left.
     Two boards: the FREE board (opens first: put toys on it, drive the robot by tapping) and the LEVEL board.
     ============================================================ */
  /* where the ground centre sits in each picture, and how many pixels wide one tile is in it (art-src/robo/anchors.json) */
  const AN={alien:[0.4701,0.7548,168],balloon:[0.4984,1.0674,150],blk0:[0.5002,0.6679,168],blk1:[0.5002,0.6679,168],blk2:[0.5002,0.6679,168],bush:[0.4971,0.6025,168],cactus:[0.4203,0.7834,168],cactus2:[0.5002,0.6561,168],chick0:[0.5135,0.599,130],chick1:[0.4872,0.599,130],cloud1:[0.4756,0.8967,150],cloud2:[0.4748,0.8981,110],crys1:[0.4913,0.6598,168],crys2:[0.4708,0.6627,168],dead:[0.288,0.8412,168],egg:[0.4857,0.6837,130],flag:[0.2975,0.8121,120],flow1:[0.5066,0.5265,168],flow2:[0.5066,0.5516,168],frog0:[0.5002,0.5797,168],frog1:[0.4934,0.5797,168],frogC:[0.5003,0.5271,168],frogJ0:[0.4972,0.6377,168],frogJ1:[0.4577,0.6377,168],"g-gr0":[0.4987,0.2774,168],"g-gr1":[0.4987,0.2774,168],"g-la0":[0.4987,0.2774,168],"g-la1":[0.4987,0.2774,168],"g-lava":[0.5017,0.2565,168],"g-mo0":[0.5017,0.2774,168],"g-mo1":[0.5017,0.2774,168],"g-sa0":[0.5046,0.2825,168],"g-sa1":[0.4987,0.2774,168],"g-sn0":[0.4987,0.2774,168],"g-sn1":[0.4987,0.2774,168],"g-water":[0.5017,0.2456,168],gem0:[0.4621,0.6888,150],gem1:[0.4657,0.6854,150],gem2:[0.4621,0.6888,150],gem3:[0.4657,0.6854,150],gemI:[0.4959,0.4873,150],house:[0.5019,0.7071,168],house2:[0.5019,0.7071,168],houseL:[0.5019,0.7071,168],"i-bug":[0.5034,0.5981,150],"i-clr":[0.3865,0.5045,150],"i-fast":[0.493,0.5,150],"i-fwd":[0.4972,0.5152,150],"i-left":[0.5816,0.3767,150],"i-lock":[0.496,0.4936,150],"i-loop":[0.4978,0.5,150],"i-map":[0.5026,0.5,150],"i-next":[0.4976,0.5,150],"i-play":[0.4239,0.5,150],"i-right":[0.4177,0.3767,150],"i-star":[0.4976,0.5464,150],"i-stop":[0.5038,0.5001,150],"i-wall":[0.498,0.4521,150],igloo:[0.4537,0.5378,168],medal1:[0.4973,0.6696,150],medal2:[0.4973,0.6696,150],medal3:[0.4973,0.6696,150],mill0:[0.3723,0.8139,168],mill1:[0.3723,0.7762,168],mill2:[0.3723,0.7679,168],mush:[0.4746,0.677,168],"p-gr":[0.4987,0.2825,168],"p-la":[0.4987,0.2825,168],"p-mo":[0.5017,0.2825,168],"p-sa":[0.5046,0.2825,168],"p-sn":[0.4987,0.2825,168],palm:[0.3492,0.7841,168],pine:[0.4203,0.7766,168],pineS:[0.4234,0.7766,168],r0:[0.4193,0.8035,200],r0blink:[0.4193,0.8035,200],r0dizzy:[0.4193,0.8035,200],r0hmm:[0.4193,0.8035,200],r0look:[0.4193,0.8035,200],r1:[0.437,0.8035,200],r1blink:[0.437,0.8035,200],r1dizzy:[0.437,0.8035,200],r1hmm:[0.437,0.8175,200],r1look:[0.437,0.8035,200],r2:[0.437,0.8127,200],r3:[0.4193,0.8127,200],rfblink:[0.4675,0.8415,200],rfcheer:[0.4391,0.8415,200],rfdanceA:[0.4675,0.8404,200],rfdanceB:[0.4391,0.8404,200],rfdizzy:[0.4675,0.841,200],rfwave:[0.4391,0.841,200],rfwave2:[0.4391,0.8415,200],"rock-gr":[0.5327,0.6652,168],"rock-la":[0.5103,0.7013,168],"rock-mo":[0.5382,0.652,168],"rock-sa":[0.4363,0.7634,168],"rock-sn":[0.4767,0.6685,168],rocket:[0.4387,0.7462,168],rt0:[0.4675,0.8415,200],rt1:[0.375,0.784,200],rt2:[0.4675,0.8043,200],rt3:[0.4327,0.784,200],rw0a:[0.4496,0.8035,200],rw0b:[0.437,0.7873,200],rw1a:[0.437,0.7873,200],rw1b:[0.4617,0.8035,200],rw2a:[0.4617,0.8015,200],rw2b:[0.437,0.7933,200],rw3a:[0.437,0.7933,200],rw3b:[0.4496,0.8015,200],sheep0:[0.4447,0.644,168],sheep1:[0.5118,0.6468,168],sheepB0:[0.4447,0.644,168],sheepB1:[0.5118,0.6468,168],sheepE0:[0.4447,0.6288,168],sheepE1:[0.5309,0.6317,168],sheepH0:[0.4447,0.66,168],sheepH1:[0.4972,0.6627,168],sheepP0:[0.4447,0.644,168],sheepP1:[0.5118,0.6468,168],sheepY0:[0.4447,0.644,168],sheepY1:[0.5118,0.6468,168],snail0:[0.4138,0.5534,168],snail1:[0.583,0.5534,168],snowman:[0.3938,0.7996,168],stump:[0.5041,0.5588,168],tent:[0.5002,0.6149,168],tree1:[0.376,0.8417,168],tree2:[0.3328,0.849,168],tree3:[0.337,0.853,168],"u-gr":[0.4988,-0.1505,130],"u-la":[0.4988,-0.1505,130],"u-mo":[0.4988,-0.1505,130],"u-sa":[0.4988,-0.1505,130],"u-sn":[0.4988,-0.1505,130],volc:[0.5002,0.6683,168]};
  const ZH=.612;   /* one tile of height, in tile widths */
  let geo={ox:0,oy:0,tw:90};
  const P=(x,y,z=0,q=geo)=>[q.ox+(x-y)*q.tw/2,q.oy+(x+y)*q.tw/4-z*q.tw*ZH];
  const cellAt=(px,py,q=geo)=>{const a=(px-q.ox)/(q.tw/2),b=(py-q.oy)/(q.tw/4);return[Math.round((a+b)/2),Math.round((b-a)/2)]};
  const toScreen=(x,y,z=.3)=>{const r=cv.getBoundingClientRect(),[a,b]=P(x,y,z);return{x:r.left+a,y:r.top+b}};
  const spr=(c,n,x,y,tw,o)=>{const a=AN[n];if(!a)return false;const s=art.size('robo',n);return art.draw(c,'robo',n,x,y,s[0]*tw/a[2],Object.assign({ax:a[0],ay:a[1]},o))};
  const hash=(x,y,s=0)=>((x*73856093)^(y*19349663)^(s*83492791))>>>0;
  const calm=typeof calmMotion==='function'&&calmMotion();
  const R=Math.random,puffs=art.puffs(200);
  const visit=(R()*1e6)|0;   /* another look every visit */
  const BIO={gr:{sky:['#4db8f2','#bdeaff'],tree:['tree1','tree2','tree3','pine','tree1'],low:['bush','rock-gr','stump','mush','bush'],deco:['flow1','flow2','mush'],big:['house','mill0','house2'],pet:['sheep','chick','frog'],far:'#8fd6f7'},
    sa:{sky:['#38b6e8','#ffe9b8'],tree:['palm','cactus','palm'],low:['cactus2','rock-sa','cactus2','egg'],deco:['cactus2','flow1'],big:['tent','house'],pet:['chick','snail','chick'],far:'#f7d9a0'},
    sn:{sky:['#6f9df0','#e6f3ff'],tree:['pineS','pineS','pineS','snowman'],low:['rock-sn','crys1','rock-sn','stump'],deco:['crys2','crys1'],big:['igloo','house2'],pet:['sheep','sheep','chick'],far:'#c3dcfb'},
    la:{sky:['#4a2450','#ff8f5a'],tree:['dead','volc','dead'],low:['rock-la','crys2','rock-la'],deco:['crys2','rock-la'],big:['volc','tent'],pet:['snail','frog','chick'],far:'#a04a5a'},
    mo:{sky:['#1b1650','#7a5fd0'],tree:['alien','crys2','rocket'],low:['rock-mo','crys1','crys2'],deco:['alien','crys1'],big:['rocket','igloo'],pet:['frog','sheepB','snail'],far:'#5a48b0'}},BKEYS=Object.keys(BIO);
  const biomeOf=i=>i<LV.length?['gr','gr','sa','sa','sn','sn','mo','la','la'][i]:BKEYS[Math.floor((i-LV.length)/3)%5];
  const TALL=new Set(['tree1','tree2','tree3','pine','pineS','palm','cactus','house','house2','houseL','mill0','igloo','rocket','snowman','dead','volc','alien','tent','flag']);
  const PETS=new Set(['sheep','frog','snail','chick']);
  const isPet=t=>PETS.has(t.k);
  const thing=(k,x,y,o)=>{let col='';if(/^sheep[PBY]$/.test(k)){col=k[5];k='sheep'}return Object.assign({k,col,x,y,z:0,tz:0,vz:0,wx:x,wy:y,d:rint(0,3),s:1,sp:art.spring(),ph:R()*6,t:rint(40,300),act:'',hop:0,free:false},o)};

  /* ---------- a board: which tiles there are and what stands on them ---------- */
  /* level: the puzzle's floor is made of raised plates, walls are bushes and rocks, and a garden runs round it */
  function levelBoard(){const RR=map.length,C=map[0].length,M=RR*C>40?1:2,bi=biomeOf(li),B=BIO[bi],s=visit+li*77,w={bi,x0:-M,y0:-M,x1:C-1+M,y1:RR-1+M,cells:new Map(),things:[],level:true};
    const floor=(x,y)=>x>=0&&y>=0&&x<C&&y<RR&&map[y][x]!=='#',inn=(x,y)=>x>=0&&y>=0&&x<C&&y<RR;
    const wet=bi==='la'?'lava':'water',pond=[hash(1,2,s)%2?w.x0:w.x1,hash(3,1,s)%2?w.y0:w.y1];let big=0;
    for(let y=w.y0;y<=w.y1;y++)for(let x=w.x0;x<=w.x1;x++){const h=hash(x,y,s),cor=(x===w.x0||x===w.x1)&&(y===w.y0||y===w.y1);
      if(!inn(x,y)&&cor&&h%3===0&&M>1)continue;
      const wt=!inn(x,y)&&Math.abs(x-pond[0])+Math.abs(y-pond[1])<2&&!(cor&&h%2);
      w.cells.set(x+','+y,floor(x,y)?'p':wt?wet:'g'+(h>>>4)%2);if(floor(x,y)||wt)continue;
      const hides=floor(x-1,y-1)||floor(x-1,y)||floor(x,y-1)||floor(x-2,y-2)||floor(x-2,y-1)||floor(x-1,y-2);
      if(inn(x,y)){const L0=hides?B.low:[...B.low,...B.tree];w.things.push(thing(L0[(h>>>3)%L0.length],x,y,{wall:true,s:.92}));continue}
      const back=x<0||y<0,q=(h>>>6)%10;
      if(back&&!hides&&big<2&&q<3){w.things.push(thing(B.big[(big+++(s%3))%B.big.length],x,y));continue}
      if(back&&!hides&&q<7)w.things.push(thing(B.tree[(h>>>8)%B.tree.length],x,y,{s:.8+(h%5)*.07}));
      else if(q<4)w.things.push(thing(B.deco[(h>>>8)%B.deco.length],x,y,{s:.75+(h%4)*.08}));
      else if(q===5&&!hides)w.things.push(thing(B.low[(h>>>8)%B.low.length],x,y,{s:.7}));
      else if(q===8||q===6)w.things.push(thing(B.pet[(h>>>8)%B.pet.length],x,y,{s:.82}))}
    return w}
  /* the free board: a new little country every time */
  function freeBoard(bi,keep){const port=dims.w<dims.h*1.15,n=port?7:8,B=BIO[bi],w={bi,x0:0,y0:0,x1:n-1,y1:n-1,cells:new Map(),things:[]};
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){if((x===0||x===n-1)&&(y===0||y===n-1)&&R()<.5)continue;w.cells.set(x+','+y,'g'+rint(0,1))}
    if(keep){w.things=keep.things;for(const[k,v]of keep.cells)if(!w.cells.has(k)){w.cells.set(k,'g0')}for(const[k,v]of keep.cells)if(v[0]!=='g')w.cells.set(k,v);return w}
    /* a pond at one side, a path through the middle, a home, trees at the back, animals */
    const px=R()<.5?n-2:1,py=px===1?n-2:rint(1,n-3),wet=bi==='la'?'lava':'water';for(const[a,b]of[[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1]])if((R()<.8||!a)&&w.cells.has((px+a)+','+(py+b)))w.cells.set((px+a)+','+(py+b),wet);
    const mid=n>>1;for(let x=1;x<n-1;x++)if(w.cells.get(x+','+mid)?.[0]==='g'&&R()<.85)w.cells.set(x+','+mid,'p');
    const free=(a,b)=>w.cells.get(a+','+b)?.[0]==='g'&&!w.things.some(t=>t.x===a&&t.y===b)&&!(Math.abs(a-mid)<2&&Math.abs(b-mid)<2);
    const add=(k,xs,ys,o)=>{for(let i=0;i<40;i++){const x=rint(...xs),y=rint(...ys);if(free(x,y)){w.things.push(thing(k,x,y,Object.assign({free:true},o)));return}}};
    shuffle(B.big.slice()).slice(0,2).forEach((k,i)=>add(k,i?[0,2]:[1,n-3],i?[1,n-3]:[0,1]));
    for(let i=0;i<5;i++)add(pick(B.tree),i%2?[0,1]:[0,n-1],i%2?[0,n-1]:[0,1],{s:.85+R()*.25});
    for(let i=0;i<3;i++)add(pick(B.deco),[0,n-1],[0,n-1]);add(pick(B.low),[2,n-1],[2,n-1]);
    add('sheep',[1,n-2],[1,n-2]);add('sheep',[1,n-2],[1,n-2],{col:pick(['','P','B','Y'])});add('frog',[1,n-1],[1,n-1]);add('snail',[1,n-2],[mid+1,n-1]);add('chick',[1,n-1],[1,n-1]);
    add('egg',[2,n-1],[2,n-1]);const bx=mid+1,by=1;for(let i=0;i<2;i++)add('blk'+i,[bx,n-1],[by,mid-1]);add('gem',[1,n-1],[1,n-1]);
    return w}
  let view='free',lvB=null,frB=null,fr=null,ground=null,groundKey='',flip=0,flipTo=null,idleT=0,lastTouch={x:0,y:0,t:-999};
  const board=()=>view==='free'?frB:lvB;
  const BOX=()=>{const top=view==='free'?6:10;return dims.w<dims.h*1.15?{x:6,y:top,w:dims.w-12,h:dims.h-top-(view==='free'?shelfH():8)}:view==='free'?{x:SW(),y:top,w:dims.w-SW()*2,h:dims.h-top-6}:{x:10,y:top,w:dims.w-20,h:dims.h-top-6}};
  function fit(b,bx=BOX()){const nx=b.x1-b.x0+1,ny=b.y1-b.y0+1,s=nx+ny,up=1.25,dn=.72,tw=Math.max(14,Math.min(bx.w*2/s,bx.h/(s/4+(up+dn)*ZH),b.level?128:190)),h=tw*(s/4+(up+dn)*ZH);
    return{tw,ox:bx.x+bx.w/2-((b.x0+b.x1)-(b.y0+b.y1))/2*tw/2,oy:bx.y+(bx.h-h)/2+up*ZH*tw+tw/4-(b.x0+b.y0)*tw/4}}
  const tileName=(v,bi)=>v==='p'?'p-'+bi:v[0]==='g'?'g-'+bi+v[1]:'g-'+v;
  /* the still ground, drawn once to its own canvas. dz lets a tile bounce while the island changes */
  function drawGround(c,b,q,dz){for(let s=b.x0+b.y0;s<=b.x1+b.y1;s++)for(let x=b.x0;x<=b.x1;x++){const y=s-x,v=b.cells.get(x+','+y);if(v&&(!b.cells.has((x+1)+','+y)||!b.cells.has(x+','+(y+1)))){const[a,e]=P(x,y,0,q);spr(c,'u-'+b.bi,a,e,q.tw)}}
    for(let s=b.x0+b.y0;s<=b.x1+b.y1;s++)for(let x=b.x0;x<=b.x1;x++){const y=s-x,v=b.cells.get(x+','+y);if(!v)continue;const o=dz?dz(x,y):0;if(o===null)continue;const[a,e]=P(x,y,o,q);spr(c,tileName(v,b.bi),a,e,q.tw)}}
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*dims.d));c.height=Math.max(1,Math.round(h*dims.d));const x=c.getContext('2d');x.setTransform(dims.d,0,0,dims.d,0,0);return[c,x]};
  /* the sky of a biome with soft haze and small far-away islands: also drawn once */
  let skyC=null,skyKey='';
  function sky(bi){const key=bi+dims.w+'x'+dims.h+dims.d;if(key===skyKey)return skyC;skyKey=key;const W=dims.w,H=dims.h,B=BIO[bi],[c,x]=mk(W,H),gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,B.sky[0]);gr.addColorStop(1,B.sky[1]);x.fillStyle=gr;x.fillRect(0,0,W,H);
    const gl=x.createRadialGradient(W*.16,H*.05,10,W*.16,H*.05,Math.max(W,H)*.55);gl.addColorStop(0,bi==='mo'?'rgba(255,190,240,.45)':'rgba(255,250,215,.75)');gl.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gl;x.fillRect(0,0,W,H);
    if(bi==='mo'||bi==='la')for(let i=0;i<70;i++){const h=hash(i,7,visit);x.fillStyle=`rgba(255,255,240,${.25+(h%6)*.11})`;x.beginPath();x.arc(h%W,(h>>>9)%(H*.8),.6+(h%3)*.7,0,7);x.fill()}
    if(bi==='mo'){const px=W*.84,py=H*.2,r=Math.min(W,H)*.11,pg=x.createRadialGradient(px-r*.4,py-r*.5,r*.1,px,py,r);pg.addColorStop(0,'#ffd9a0');pg.addColorStop(1,'#e0609a');x.fillStyle=pg;x.beginPath();x.arc(px,py,r,0,7);x.fill();x.strokeStyle='rgba(255,236,190,.8)';x.lineWidth=r*.16;x.beginPath();x.ellipse(px,py,r*1.7,r*.42,-.35,-.35,3.5);x.stroke()}
    /* far islands, small and pale */
    for(const[fx,fy,s,k]of[[.08,.55,.32,1],[.93,.62,.36,2],[.7,.1,.2,3],[.3,.13,.18,4]]){const h=hash(k,3,visit),tw=Math.min(130,W*.1)*s*1.6,q={tw,ox:W*fx,oy:H*fy},b={bi,x0:0,y0:0,x1:2,y1:2,cells:new Map()};for(let a=0;a<3;a++)for(let e=0;e<3;e++)if((h>>(a*3+e))&1||a===1)b.cells.set(a+','+e,'g'+(a+e)%2);
      x.globalAlpha=.72;drawGround(x,b,q);for(const[a,e]of[[1,0],[1,2]]){const[u,v]=P(a,e,0,q);spr(x,B.tree[(h+a+e)%B.tree.length],u,v,tw)}x.globalAlpha=1}
    const hz=x.createLinearGradient(0,H*.5,0,H);hz.addColorStop(0,'rgba(255,255,255,0)');hz.addColorStop(1,bi==='mo'||bi==='la'?'rgba(255,200,220,.18)':'rgba(255,255,255,.55)');x.fillStyle=hz;x.fillRect(0,H*.5,W,H*.5);return skyC=c}
  function groundCv(){const b=board(),key=view+b.bi+[geo.ox,geo.oy,geo.tw,dims.w,dims.h,dims.d].map(Math.round)+(b.rev||0)+li;if(key!==groundKey){groundKey=key;const[c,x]=mk(dims.w,dims.h);drawGround(x,b,geo);ground=c}return ground}
  const touchBoard=()=>{const b=board();b.rev=(b.rev||0)+1};

  /* ---------- clouds and a balloon that cross the sky; poke them ---------- */
  const air=[...Array(4)].map((_,i)=>({k:'cloud'+(1+i%2),x:R()*1.2-.1,y:[.06,.5,.2,.8][i]+R()*.08,v:(.00012+R()*.00016)*(i%2?1:-1),s:.7+R()*.5,sp:art.spring(),rain:0}));
  air.push({k:'balloon',x:.12+R()*.1,y:.32,v:.0002,s:1,sp:art.spring(),rain:0});
  const airAt=a=>{const u=Math.min(130,dims.w*.13)*a.s;return[a.x*dims.w,a.y*dims.h+(a.k==='balloon'?Math.sin(frame*.018)*8:0),u]};
  function drawAir(front){for(const a of air){a.x+=calm?0:a.v;if(a.x>1.15)a.x=-.15;if(a.x<-.15)a.x=1.15;if((a.k==='balloon')!==front)continue;const[x,y,u]=airAt(a),q=a.sp.step();
      spr(ctx,a.k,x,y,u,{alpha:front?1:.93,sx:1+q,sy:1-q,rot:front?Math.sin(frame*.014)*.05:0});
      if(a.rain>0){a.rain--;if(frame%2===0)puffs.add({x:x+(R()-.5)*u*1.1,y:y-u*.1,vy:4,g:.12,life:46,size:6,color:board().bi==='sn'?'#ffffff':'#7fd4ff',drag:1});
        if(view==='free'&&a.rain===20)rainOn(x)}}}
  const drip=(x,y,col,n=8,sp=3)=>{for(let i=0;i<n;i++){const a=R()*6.283;puffs.add({x,y,vx:Math.cos(a)*sp*R(),vy:-Math.abs(Math.sin(a))*sp-1,g:.16,life:30+R()*20,size:4+R()*7,color:Array.isArray(col)?pick(col):col})}};
  const steam=(x,y,n=9,col='#ffffff')=>{for(let i=0;i<n;i++)puffs.add({x:x+(R()-.5)*24,y,vx:(R()-.5)*1.2,vy:-1-R()*1.4,life:55+R()*30,size:14+R()*16,grow:.25,color:col,alpha:.75})};
  const sprk=[];const glint=(x,y,s=10,c='#fff')=>sprk.push({x,y,s,c,t:0});
  function drawGlints(){for(let i=sprk.length;i--;){const p=sprk[i];if((p.t+=.05)>=1){sprk.splice(i,1);continue}const r=p.s*Math.sin(p.t*Math.PI);ctx.fillStyle=p.c;ctx.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4+p.t,q=k%2?r*.24:r;ctx.lineTo(p.x+Math.cos(a)*q,p.y+Math.sin(a)*q)}ctx.fill()}}
  /* small drawn signs over a head: heart, note, zz, ! */
  const signs=[];const sign=(x,y,z,k)=>signs.push({x,y,z,k,t:0});
  function drawSigns(){for(let i=signs.length;i--;){const s=signs[i];if((s.t+=.014)>=1){signs.splice(i,1);continue}const[x,y]=P(s.x,s.y,s.z+s.t*.7),r=geo.tw*.13*Math.min(1,s.t*6);ctx.save();ctx.globalAlpha=Math.min(1,(1-s.t)*3);ctx.translate(x+Math.sin(s.t*9)*5,y);ctx.scale(r,r);ctx.lineJoin='round';ctx.strokeStyle='#fff';ctx.lineWidth=.42;
      const p=new Path2D(s.k==='heart'?'M0 .9C-1.5 -.1 -1 -1.1 -.45 -1C-.15 -.95 0 -.6 0 -.6C0 -.6 .15 -.95 .45 -1C1 -1.1 1.5 -.1 0 .9Z':s.k==='note'?'M-.6 .9A.38 .3 0 1 1 -.25 .55L-.25 -1L.75 -1.2L.75 .3A.38 .3 0 1 1 .4 .05L.4 -.6L.1 -.55L.1 .6A.38 .3 0 0 1 -.6 .9Z':'M-.2 -1.1L.3 -1.1L.2 .25L-.1 .25ZM.05 .5A.26 .26 0 1 1 .04 .5Z');
      ctx.stroke(p);ctx.fillStyle=s.k==='heart'?'#ff4f7b':s.k==='note'?'#2f6fe0':'#ff8a2a';ctx.fill(p);ctx.restore()}}

  /* ---------- things: sway, hop, wander, react ---------- */
  const at=(b,x,y,skip)=>b.things.filter(t=>t!==skip&&!t.gone&&Math.round(t.wx)===x&&Math.round(t.wy)===y);
  const stackH=(b,x,y,skip)=>at(b,x,y,skip).reduce((s,t)=>s+(/^blk/.test(t.k)?.68:0),0);
  const wetAt=(b,x,y)=>{const v=b.cells.get(x+','+y);return v==='water'||v==='lava'?v:null};
  const solid=(b,x,y,skip)=>at(b,x,y,skip).some(t=>!isPet(t)&&!/^(blk|flow|gem|flag)/.test(t.k));
  function petStep(b,t){if(t.held)return;t.t--;const moving=Math.abs(t.wx-t.x)+Math.abs(t.wy-t.y)>.02;
    if(moving){const v=t.k==='snail'?.012:.045,dx=t.wx-t.x,dy=t.wy-t.y,m=Math.hypot(dx,dy);t.x+=dx/m*Math.min(v,m);t.y+=dy/m*Math.min(v,m);if(t.k!=='snail'){t.hop+=.17;t.z=t.tz+Math.abs(Math.sin(t.hop))*(t.k==='frog'?.34:.14);if(Math.hypot(t.wx-t.x,t.wy-t.y)<=.02){t.x=t.wx;t.y=t.wy;t.z=t.tz=stackH(b,t.wx,t.wy,t);t.hop=0;t.sp.kick(.09);if(wetAt(b,t.wx,t.wy)==='water'){const[x,y]=P(t.x,t.y);drip(x,y,['#fff','#7fd4ff'],7)}}}return}
    if(t.t>0)return;t.act='';t.t=rint(70,320);
    const q=R();if(t.k==='sheep'&&q<.35){t.act='eat';t.t=90;
      const f=b.things.find(o=>/^flow/.test(o.k)&&!o.gone&&Math.abs(o.x-t.x)+Math.abs(o.y-t.y)<=1.01);if(f&&!b.level){t.eat=f}return}
    if(t.k==='frog'&&q<.4){t.act='croak';t.t=40;if(q<.12)tone(150,.12,'square',.03,0,210);return}
    if(q>(b.level?.6:.42)){const o=shuffle([[1,0],[0,1],[-1,0],[0,-1]]).find(([a,e])=>{const x=t.x+a,y=t.y+e,v=b.cells.get(x+','+y);
        return v&&v!=='lava'&&!(b.level&&v==='p')&&!at(b,x,y,t).length&&(v!=='water'||t.k==='frog'||wetAt(b,t.x,t.y))&&!(!b.level&&fr.x===x&&fr.y===y)});
      if(o){t.wx=t.x+o[0];t.wy=t.y+o[1];t.d=DIRS.findIndex(d=>d[0]===o[0]&&d[1]===o[1])}else t.d=rint(0,3)}
    else if(q<.42)t.d=rint(0,3)}
  function thingStep(b,t){if(t.held)return;if(isPet(t))petStep(b,t);
    else if(t.z>t.tz||t.vz){t.vz-=.02;t.z+=t.vz;if(t.z<=t.tz){t.z=t.tz;if(t.vz<-.08){t.sp.kick(Math.min(.3,-t.vz*1.4));t.vz=-t.vz*.28;pop(.7+t.tz*.3)}else t.vz=0}}
    if(isPet(t)&&t.fall){t.vz-=.02;t.z+=t.vz;if(t.z<=t.tz){t.z=t.tz;t.vz=0;t.fall=false;t.sp.kick(.25);thud()}}
    if(t.eat&&t.t<30){const f=t.eat;t.eat=null;if(!f.gone&&!f.held&&f.s>.3){f.gone=true;const[x,y]=P(f.x,f.y,.2);drip(x,y,f.k==='flow1'?['#ff5a7a','#ffd23a','#fff']:['#8f7aff','#5ac0ff','#ff8a5a'],12);t.col=pick(f.k==='flow1'?['P','Y']:['B','P']);t.sp.kick(.4);chime(2);sign(t.x,t.y,1,'heart');t.hopT=26}}
    if(t.hopT>0){t.hopT--;t.z=t.tz+Math.abs(Math.sin(t.hopT*.24))*.3}}
  function thingSprite(t){const n=t.d===0||t.d===3?0:1;if(t.k==='sheep')return t.held||t.hopT>0||t.hop?t.col?'sheep'+t.col+n:'sheepH'+n:t.act==='eat'&&!t.col?'sheepE'+n:'sheep'+t.col+n;
    if(t.k==='frog')return t.held||t.hop?'frogJ'+n:t.act==='croak'?'frogC':'frog'+n;if(t.k==='snail'||t.k==='chick')return t.k+n;if(t.k==='water'||t.k==='lava')return 'g-'+t.k;if(t.k==='mill0')return 'mill'+(((frame*(t.fast>0?.5:.11))|0)%3);if(t.k==='gem')return 'gem'+(((frame*.1)|0)%4);if(t.k==='house'&&t.lit>0)return 'houseL';return t.k}
  function drawThing(t,fade){let[x,y]=P(t.x,t.y,t.z);const q=t.sp.step(),wet=isPet(t)&&!t.held&&t.z<=.02&&wetAt(board(),Math.round(t.x),Math.round(t.y));if(t.fast>0)t.fast--;if(t.lit>0)t.lit--;
    const sway=/^(tree|pine|palm|flow|dead|alien|cactus$|flag)/.test(t.k)&&!calm?Math.sin(frame*.025+t.ph)*.022+(t.shake>0?Math.sin(t.shake--*.7)*t.shake*.006:0):0,br=isPet(t)&&!calm?Math.sin(frame*.06+t.ph)*.018:0;
    if(t.k==='gem')y-=6+Math.sin(frame*.07+t.ph)*5;if(wet)y+=geo.tw*.1+Math.sin(frame*.07+t.ph)*2;
    if(t.held){ctx.globalAlpha=.25;ctx.fillStyle='#17203a';const[a,b]=t.over?P(...t.over,t.oz||0):[x,y+geo.tw*.6];ctx.beginPath();ctx.ellipse(a,b,geo.tw*.34,geo.tw*.17,0,0,7);ctx.fill();ctx.globalAlpha=1;
      if(t.over){ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();for(const[u,v]of[[-.46,-.46],[.46,-.46],[.46,.46],[-.46,.46]])ctx.lineTo(...P(t.over[0]+u,t.over[1]+v,t.oz||0));ctx.closePath();ctx.stroke()}}
    spr(ctx,thingSprite(t),x,y,geo.tw*(t.s||1)*(t.pop!=null?t.pop:1),{sx:1+q-br,sy:1-q+br,rot:sway+(t.held?Math.sin(frame*.2)*.08:0),alpha:fade?.45:1});
    if(wet){ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y-geo.tw*.04,geo.tw*(.27+.03*Math.sin(frame*.07)),geo.tw*.12,0,0,7);ctx.stroke()}
    if((t.k==='house'||t.k==='house2')&&frame%50===((t.ph*8)|0)&&!calm)puffs.add({x:x-geo.tw*.02*t.s,y:y-geo.tw*.92*t.s,vx:.25,vy:-.5,life:80,size:7,grow:.13,color:'#ffffff',alpha:.6});
    if(t.k==='volc'&&frame%26===0&&!calm)puffs.add({x,y:y-geo.tw*.5*t.s,vx:(R()-.5)*.6,vy:-1.4,life:44,size:4,grow:.08,alpha:.8,color:pick(['#ffb52e','#ffd98a','#ff7a2a'])})}
  /* a poke: everything on the island answers */
  function poke(t){const[x,y]=P(t.x,t.y,t.z+.5);t.sp.kick(.22);const k=t.k;
    if(k==='sheep'){t.hopT=26;tone(330,.12,'sawtooth',.05,0,290);tone(300,.2,'sawtooth',.05,.13,260);if(R()<.4)sign(t.x,t.y,1,'heart')}
    else if(k==='frog'){t.act='croak';t.t=40;t.hopT=26;tone(150,.1,'square',.05,0,230);tone(170,.12,'square',.05,.15,250)}
    else if(k==='chick'){t.hopT=26;tone(1500,.06,'sine',.08,0,2100);tone(1600,.07,'sine',.08,.1,2300);sign(t.x,t.y,.6,'note')}
    else if(k==='snail'){tone(520,.08,'triangle',.07);tone(780,.12,'triangle',.07,.1);sign(t.x,t.y,.7,'!');t.d=(t.d+1)%4}
    else if(/^(tree|pine|palm|dead|bush)/.test(k)){t.shake=40;noise(.18,2200,1,.09);drip(x,y-geo.tw*.25,k==='tree1'?['#ff4a3d','#6fd047']:k==='tree2'?['#ffb020','#ffd04a']:k==='tree3'?['#ff8fc0','#fff']:k==='pineS'?['#fff','#dff0ff']:k==='dead'?['#ff7a2a','#ffd23a']:['#3fae3a','#7ddb4c'],12,2.4);
      if(k==='tree1'&&R()<.5&&!board().level){const b=board(),c=shuffle(DIRS.slice()).find(([a,e])=>b.cells.has((t.x+a)+','+(t.y+e))&&!at(b,t.x+a,t.y+e).length);if(c&&b.things.length<70){b.things.push(thing('chick',t.x+c[0],t.y+c[1],{free:true,z:1.3,fall:true,pop:1}));tone(1500,.06,'sine',.08,0,2100)}}}
    else if(/^flow/.test(k)){for(let i=0;i<4;i++)glint(x+(R()-.5)*50,y+(R()-.5)*30,9,pick(['#fff','#ffd23a']));plink(1+R()*.6)}
    else if(k==='mill0'){t.fast=140;whoosh()}
    else if(k==='house'||k==='house2'){t.lit=200;thud();tone(520,.1,'triangle',.08,.12);tone(660,.14,'triangle',.08,.24);sign(t.x+.2,t.y+.2,.8,'heart')}
    else if(k==='egg'){t.hits=(t.hits||0)+1;tone(400+t.hits*160,.06,'square',.05);if(t.hits>=3)hatch(t)}
    else if(k==='gem'){plink(1.4);for(let i=0;i<5;i++)glint(x+(R()-.5)*50,y+(R()-.5)*40,12,'#ffd0e4')}
    else if(k==='volc'){noise(.6,160,.7,.2);drip(x,y-geo.tw*.2,['#ffd23a','#ff7a2a','#ff4a2a'],26,5);t.sp.kick(.3)}
    else if(k==='rocket'){t.vz=.34;t.z+=.05;noise(.7,500,.6,.16,0,1800);steam(x,y+geo.tw*.25,12)}
    else if(k==='snowman'){t.shake=40;drip(x,y-20,'#fff',12);tone(700,.1,'sine',.08,0,900)}
    else if(k==='alien'){tone(900,.1,'sine',.08,0,1500);tone(1300,.12,'sine',.07,.12,700);t.shake=40;sign(t.x,t.y,.9,'note')}
    else if(/^crys/.test(k)){[0,1,2].forEach(i=>tone(1100+i*330,.35,'sine',.05,i*.08));for(let i=0;i<5;i++)glint(x+(R()-.5)*50,y+(R()-.5)*50,12)}
    else if(k==='igloo'||k==='tent'){thud();sign(t.x,t.y,.7,'!')}
    else if(/^blk/.test(k)){boing()}
    else pop(.8+R()*.5)}
  function hatch(t){const b=board(),[x,y]=P(t.x,t.y,.4);t.gone=true;drip(x,y,['#fff4e0','#ff8fc0'],16,4);b.things.push(thing('chick',t.x,t.y,{free:true,hopT:40}));sign(t.x,t.y,.7,'heart');tone(1500,.06,'sine',.1,.1,2200);tone(1700,.07,'sine',.1,.25,2400);sparkle()}
  function rainOn(px){let n=0;for(const t of frB.things){const[x]=P(t.x,t.y);if(Math.abs(x-px)>geo.tw*1.4||n>5)continue;if(/^(tree|pine|flow|bush|palm|cactus)/.test(t.k)){grow(t);n++}else if(isPet(t)){t.hopT=26}}
    const b=frB;if(b.bi!=='la')for(let i=0;i<3;i++){const c=[...b.cells].filter(([k,v])=>{const[a,e]=k.split(',').map(Number);return v[0]==='g'&&!at(b,a,e).length&&Math.abs(P(a,e)[0]-px)<geo.tw*1.5});if(c.length&&b.things.length<70){const[a,e]=pick(c)[0].split(',').map(Number);b.things.push(thing(pick(BIO[b.bi].deco),a,e,{free:true,pop:0}))}}chime(3)}
  function grow(t){if((t.s||1)<1.55){t.s=(t.s||1)*1.22}t.sp.kick(-.3);const[x,y]=P(t.x,t.y,.7);for(let i=0;i<5;i++)glint(x+(R()-.5)*60,y+(R()-.5)*60,10,'#fff6a8');tone(420,.2,'sine',.08,0,840)}
  /* what happens when a toy lands: water and lava make rock, water makes plants grow, a warm egg hatches, three blocks
     get a flag, two sheep get a lamb, a snail brings a letter home */
  function landed(t,x,y){const b=frB,[px,py]=P(x,y,.2),near=o=>Math.abs(o.x-x)+Math.abs(o.y-y)<=1.01&&o!==t&&!o.gone;learn.played('robo','create.design','free');
    if(t.k==='water'||t.k==='lava'){const old=b.cells.get(x+','+y);t.gone=true;const other=t.k==='water'?'lava':'water';
      drip(px,py,t.k==='water'?['#fff','#62d0fb']:['#ffb52e','#ff5a14'],14,3.6);noise(.2,t.k==='water'?900:300,1,.14);
      const hot=[[0,0],...DIRS].filter(([a,e])=>b.cells.get((x+a)+','+(y+e))===other);b.cells.set(x+','+y,t.k);
      if(hot.length){for(const[a,e]of[[0,0],...hot]){b.cells.set((x+a)+','+(y+e),'g1');const[u,v]=P(x+a,y+e);steam(u,v,12);b.things.push(thing(pick(['rock-la','crys1','crys2','rock-gr']),x+a,y+e,{free:true,pop:0}))}noise(.9,2600,.5,.16);g.later(()=>chime(4),350)}
      else if(t.k==='water')b.things.filter(o=>near(o)&&/^(tree|pine|flow|bush|palm|cactus)/.test(o.k)).forEach(grow);
      else b.things.filter(near).forEach(o=>{if(o.k==='egg')hatch(o);else if(o.k==='snowman'||o.k==='igloo'||o.k==='rock-sn'){o.gone=true;const[u,v]=P(o.x,o.y,.4);drip(u,v,['#fff','#62d0fb'],20,4);b.cells.set(o.x+','+o.y,'water')}else if(isPet(o))o.hopT=26});
      for(const o of at(b,x,y))if(isPet(o)){o.hopT=26;if(t.k==='lava')flee(o)}else if(!/^blk/.test(o.k)&&t.k==='lava'&&!hot.length){o.gone=true;steam(px,py,6,'#6a5a6a')}
      touchBoard();return}
    t.tz=stackH(b,x,y,t);t.x=t.wx=x;t.y=t.wy=y;t.fall=isPet(t);t.vz=0;const w=wetAt(b,x,y);
    if(w&&!isPet(t)&&!/^blk/.test(t.k)){drip(px,py,w==='water'?['#fff','#62d0fb']:['#ffb52e','#ff5a14'],18,4);noise(.25,w==='water'?700:260,1,.16);if(w==='lava'&&t.k==='egg'){hatch(t);b.cells.set(x+','+y,'g0');touchBoard();return}
      if(w==='lava'){t.gone=true;steam(px,py,8,'#6a5a6a')}}
    else if(w==='water')drip(px,py,['#fff','#62d0fb'],14,3.4);
    if(w==='lava'&&isPet(t)){flee(t)}
    if(/^blk/.test(t.k)){if(w){/* a block in the water is a stepping stone */b.cells.set(x+','+y,'p');t.gone=true;touchBoard();chime(1);return}
      const n=at(b,x,y).filter(o=>/^blk/.test(o.k)).length;tone(260+n*110,.1,'triangle',.12);for(const o of at(b,x,y,t))if(!/^blk/.test(o.k)){o.tz=stackH(b,x,y);o.z=Math.max(o.z,o.tz)}
      if(n===3){b.things.push(thing('flag',x,y,{free:true,z:3.4,tz:2.04,pop:1}));g.later(()=>{if(g.alive)fanfare()},300);for(let i=0;i<10;i++)glint(px+(R()-.5)*120,py-geo.tw*1.2+(R()-.5)*100,14,pick(['#fff','#ffd23a','#ff8fc0']))}}
    if(t.k==='sheep'){const o=b.things.find(o=>near(o)&&o.k==='sheep'&&o.s>.7);if(o&&t.s>.7&&b.things.filter(o=>o.k==='sheep').length<9){sign(t.x,t.y,1,'heart');sign(o.x,o.y,1,'heart');const c=DIRS.find(([a,e])=>b.cells.has((x+a)+','+(y+e))&&!at(b,x+a,y+e).length);if(c)g.later(()=>{if(!g.alive)return;b.things.push(thing('sheep',x+c[0],y+c[1],{free:true,s:.55,pop:0,col:pick([t.col,o.col])}));tone(620,.12,'sawtooth',.04,0,540)},700)}}
    if(t.k==='snail'){const h=b.things.find(o=>near(o)&&/^house/.test(o.k));if(h){h.lit=400;sign(h.x,h.y,1.3,'heart');sign(t.x,t.y,.7,'!');fanfare()}}
    if(t.k==='egg'&&DIRS.some(([a,e])=>b.cells.get((x+a)+','+(y+e))==='lava'))g.later(()=>{if(g.alive&&!t.gone)hatch(t)},600);
    if(fr&&fr.x===x&&fr.y===y&&!isPet(t)&&!/^(flow|gem|flag)/.test(t.k)){fr.tz=stackH(b,x,y);const c=DIRS.find(([a,e])=>canGo(x,y,x+a,y+e));if(c&&!/^blk/.test(t.k)){fr.path=[[x+c[0],y+c[1]]];fr.oops=40;boing()}}}
  function flee(t){const b=board(),c=shuffle(DIRS.slice()).find(([a,e])=>{const v=b.cells.get((t.wx+a)+','+(t.wy+e));return v&&v!=='lava'});tone(700,.12,'sawtooth',.05,0,1100);if(c){t.wx+=c[0];t.wy+=c[1]}sign(t.x,t.y,1,'!')}

  /* ---------- the toy shelf of the free board: drag a toy out, or tap it and it drops from the sky ---------- */
  const SHELF=['tree','blk','sheep','flow','water','lava','egg','frog','home','gem'],SHOW={tree:()=>BIO[frB.bi].tree[0],blk:()=>'blk'+((frame/90|0)%3),sheep:()=>'sheep0',flow:()=>'flow1',water:()=>'g-water',lava:()=>'g-lava',egg:()=>'egg',frog:()=>'frog0',home:()=>BIO[frB.bi].big[0],gem:()=>'gem'+((frame*.08|0)%4)};
  const MAKE={tree:()=>pick(BIO[frB.bi].tree),blk:()=>'blk'+rint(0,2),sheep:()=>'sheep'+pick(['','','P','B','Y']),flow:()=>pick(['flow1','flow2','mush']),water:()=>'water',lava:()=>'lava',egg:()=>'egg',frog:()=>pick(['frog','frog','chick','snail']),home:()=>pick(BIO[frB.bi].big),gem:()=>'gem'};
  const shelfSp=SHELF.map(()=>art.spring());
  const port=()=>dims.w<dims.h*1.15;
  const SW=()=>clamp(dims.h/5+14,58,118);const shelfH=()=>dims.w/5*2*.82+14;
  function slots(){if(port()){const c=(dims.w-12)/5,h=c*.82;return SHELF.map((k,i)=>({k,i,x:6+c*(i%5+.5),y:dims.h-shelfH()+6+h*((i/5|0)+.5),r:Math.min(c,h)*.48}))}
    const h=(dims.h-20)/5,r=Math.min(h,SW()-14)*.47;return SHELF.map((k,i)=>({k,i,x:i<5?SW()/2:dims.w-SW()/2,y:10+h*(i%5+.5),r}))}
  function drawShelf(){const S=slots();ctx.lineJoin='round';const tray=(x,y,w,h)=>{const r=Math.min(26,w/3,h/3);ctx.fillStyle='rgba(20,40,90,.22)';ctx.beginPath();ctx.roundRect(x,y+6,w,h,r);ctx.fill();ctx.fillStyle='#e6a65c';ctx.beginPath();ctx.roundRect(x,y+3,w,h,r);ctx.fill();ctx.fillStyle='#ffd9a0';ctx.beginPath();ctx.roundRect(x,y,w,h-2,r);ctx.fill()};
    if(port())tray(4,dims.h-shelfH()+2,dims.w-8,shelfH()-8);else{const w=SW()-10;tray(5,7,w,dims.h-20);tray(dims.w-5-w,7,w,dims.h-20)}
    for(const s of S){ctx.fillStyle='#e9b677';ctx.beginPath();ctx.roundRect(s.x-s.r,s.y-s.r,s.r*2,s.r*2,s.r*.4);ctx.fill();ctx.fillStyle='#fff0d2';ctx.beginPath();ctx.roundRect(s.x-s.r,s.y-s.r+3,s.r*2,s.r*2-3,s.r*.4);ctx.fill();
      const n=SHOW[s.k](),a=AN[n];if(!a)continue;const z=art.size('robo',n),big=/^(g-|blk|sheep)/.test(n)?1.62:1.78,w=Math.min(s.r*big,s.r*big*z[0]/z[1]),q=shelfSp[s.i].step();art.draw(ctx,'robo',n,s.x+(/^(tree|house|gem|mill)/.test(n)?s.r*.12:0),s.y+s.r*.9,w,{ay:1,sx:1+q,sy:1-q,rot:Math.sin(frame*.03+s.i)*.03})}}

  /* ---------- a small island in the corner: it flies you between free play and the levels ---------- */
  const gate=()=>{const r=clamp(Math.min(dims.w,dims.h*1.6)*.075,27,62);return{x:dims.w-(view==='free'&&!port()?SW():0)-r*1.25,y:r*1.5+4,r}};
  let gateSp=art.spring();
  function drawGate(){const q=gate(),tw=q.r*.62,bob=calm?0:Math.sin(frame*.035)*5,sq=gateSp.step(),lv=view==='free',bi=lv?biomeOf(li):'gr',o={tw,ox:q.x,oy:q.y-tw*.3+bob},b={bi,x0:-1,y0:-1,x1:1,y1:1,cells:new Map()};
    ctx.save();ctx.translate(q.x,q.y);ctx.scale(1+sq,1-sq);ctx.translate(-q.x,-q.y);for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)if(!(x===-1&&y===-1))b.cells.set(x+','+y,lv&&(y===0||x===1&&y===1)?'p':'g'+(x+y&1));drawGround(ctx,b,o);
    if(lv){spr(ctx,'gem'+((frame*.1|0)%4),...P(1,0,.15,o),tw*1.3);spr(ctx,'flag',...P(-1,0,0,o),tw*1.5);spr(ctx,BIO[bi].low[0],...P(0,1,0,o),tw)}else{spr(ctx,'tree1',...P(-1,0,0,o),tw);spr(ctx,'blk0',...P(1,-1,0,o),tw*.9);spr(ctx,'sheep1',...P(0,1,0,o),tw*1.2)}ctx.restore()}
  function setView(v){if(view===v)return;view=v;groundKey='';skyKey='';swoop=1;puffs.clear();signs.length=0;stage.querySelector('#play').classList.toggle('on',v==='free');whoosh(v!=='free');if(v==='level')tip(L.tip,5000);idleT=0}
  let swoop=0;

  /* ---------- the robot ---------- */
  function drawBot(sx,sy,tw,n,o={}){spr(ctx,n,sx,sy,tw,o)}
  const face4=d=>((Math.round(d)%4)+4)%4;
  /* a turn shows the in-between view */
  const turnName=(ad,rest)=>{const m=((ad%4)+4)%4,f=m-Math.floor(m);return f>.25&&f<.75?'rt'+Math.floor(m):rest(face4(m))};
  const newBot=(x,y)=>({x,y,ax:x,ay:y,z:0,tz:0,d:0,ad:0,path:[],hop:0,sp:art.spring(),wheel:0,joy:0,wave:90,dance:0,oops:0,dizzy:0,idle:0});
  function canGo(x,y,a,e){const v=frB.cells.get(a+','+e);if(!v||solid(frB,a,e))return false;return Math.abs(stackH(frB,a,e)-stackH(frB,x,y))<.7}
  function driveTo(x,y){const s=fr.x+','+fr.y,prev=new Map([[s,null]]),q=[[fr.x,fr.y]];let best=[fr.x,fr.y],bd=1e9;
    while(q.length){const[cx,cy]=q.shift(),m=Math.abs(cx-x)+Math.abs(cy-y);if(m<bd){bd=m;best=[cx,cy]}if(!m)break;for(const[a,e]of DIRS){const k=(cx+a)+','+(cy+e);if(prev.has(k)||!canGo(cx,cy,cx+a,cy+e))continue;prev.set(k,cx+','+cy);q.push([cx+a,cy+e])}}
    const path=[];for(let k=best.join(',');k!==s;k=prev.get(k))path.unshift(k.split(',').map(Number));fr.path=path;fr.goal=[x,y];fr.dance=0;fr.wave=0;fr.idle=0;if(!path.length&&bd>0){fr.oops=50;boing()}else tone(520,.06,'triangle',.08);learn.played('robo','think.plan','free drive')}
  function botStep(){const r=fr;if(r.held)return;r.idle++;for(const k of['joy','wave','dance','oops','dizzy'])if(r[k]>0)r[k]--;
    const far=Math.hypot(r.x-r.ax,r.y-r.ay);
    if(far>.02){const v=.062;r.ax+=clamp(r.x-r.ax,-v,v);r.ay+=clamp(r.y-r.ay,-v,v);r.hop=Math.min(1,r.hop+v);r.wheel+=.35;r.z=lerp(r.z,r.tz,.2);if(Math.hypot(r.x-r.ax,r.y-r.ay)<=.02){r.ax=r.x;r.ay=r.y;r.hop=0;r.sp.kick(.1);arrive()}}
    else if(r.path.length){const[x,y]=r.path[0],want=DIRS.findIndex(([a,b])=>a===x-r.x&&b===y-r.y);if(want<0){r.path=[];return}
      let df=((want-r.ad)%4+6)%4-2;if(Math.abs(df)>.06){r.ad+=clamp(df,-.13,.13);r.d=want;return}r.ad=r.d=want;
      const block=at(frB,x,y).filter(isPet);if(block.length){for(const p of block){const c=shuffle(DIRS.slice()).find(([a,b])=>frB.cells.has((x+a)+','+(y+b))&&!at(frB,x+a,y+b).length&&!(x+a===r.x&&y+b===r.y));if(c){p.wx=x+c[0];p.wy=y+c[1];poke(p)}else{r.path=[]}}if(!r.path.length)return}
      r.path.shift();r.x=x;r.y=y;r.tz=stackH(frB,x,y);r.hop=0;tone(300+R()*80,.04,'triangle',.05);const[a,b]=P(r.ax,r.ay);if(!wetAt(frB,Math.round(r.ax),Math.round(r.ay)))for(let i=0;i<2;i++)puffs.add({x:a+(R()-.5)*16,y:b,vx:(R()-.5),vy:-.4,life:24,size:8,grow:.2,color:'#fff',alpha:.6})}
    else{r.z=lerp(r.z,r.tz,.2);if(r.idle>300&&r.idle%260===0)R()<.5?r.wave=70:r.dance=100}}
  function arrive(){const x=fr.x,y=fr.y,[px,py]=P(x,y,.5);for(const t of at(frB,x,y)){if(t.k==='gem'){t.gone=true;chime(3);fr.joy=50;for(let i=0;i<9;i++)glint(px+(R()-.5)*90,py+(R()-.5)*90,14,pick(['#fff','#ff9ac2']));for(const s of frB.things)if(isPet(s)&&R()<.7)s.hopT=26}else if(/^flow/.test(t.k)){t.sp.kick(.3);plink(1.3)}}
    const w=wetAt(frB,x,y);if(w){drip(px,py+20,w==='water'?['#fff','#62d0fb']:['#ffb52e','#ff5a14'],12,3.5);noise(.15,w==='water'?900:300,1,.12);if(w==='lava'){fr.oops=30;fr.sp.kick(.3);if(!fr.path.length){const c=DIRS.find(([a,b])=>frB.cells.get((x+a)+','+(y+b))!=='lava'&&canGo(x,y,x+a,y+b));if(c)fr.path=[[x+c[0],y+c[1]]]}}}
    if(!fr.path.length&&/^house/.test(frB.things.find(t=>Math.abs(t.x-x)+Math.abs(t.y-y)===1&&/^house/.test(t.k))?.k||''))poke(frB.things.find(t=>Math.abs(t.x-x)+Math.abs(t.y-y)===1&&/^house/.test(t.k)))}
  function drawFreeBot(){const r=fr,mv=Math.hypot(r.x-r.ax,r.y-r.ay)>.02,lift=(r.held?.9:0)+(mv&&!calm?Math.sin(r.hop*Math.PI)*.16:0)+(r.joy?Math.abs(Math.sin(r.joy*.2))*.3:0)+(r.dance?Math.abs(Math.sin(r.dance*.2))*.14:0),wet=!r.held&&r.z<.05&&wetAt(frB,Math.round(r.ax),Math.round(r.ay));
    let[x,y]=r.held?r.held:P(r.ax,r.ay,r.z+lift-(wet?.18:0));const q=r.sp.step(),k=(r.wheel*.6|0)%2;let n;
    if(r.held||r.joy)n='rfcheer';else if(r.dizzy)n='rfdizzy';else if(r.dance)n=(r.dance>>4)%2?'rfdanceA':'rfdanceB';else if(r.wave)n=(r.wave>>3)%2?'rfwave':'rfwave2';
    else if(mv||r.path.length)n=turnName(r.ad,d=>'rw'+d+'ab'[k]);
    else{/* at rest it faces the finger, or you */const t=frame-lastTouch.t<120?lastTouch:null;const w=t?(t.x>x+geo.tw?0:t.x<x-geo.tw?1:.5):.5;if(r.oops)n='r0hmm';else n=w===.5?(frame%170<7?'rfblink':'rt0'):'r'+w+(frame%170<7?'blink':r.idle%400>340?'look':'')}
    const br=mv||calm?0:Math.sin(frame*.05)*.012;drawBot(x,y,geo.tw*1.12,n,{sx:1+q-br,sy:1-q+br,rot:r.held?Math.sin(frame*.25)*.12:0});
    if(wet){ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y-geo.tw*.06,geo.tw*.36,geo.tw*.16,0,0,7);ctx.stroke()}}

  /* ---------- drawing a frame ---------- */
  function draw(){const W=dims.w,H=dims.h,b=board();ctx.setTransform(dims.d,0,0,dims.d,0,0);geo=fit(b);ctx.drawImage(sky(b.bi),0,0,W,H);drawAir(false);
    if(swoop>0){swoop=Math.max(0,swoop-.05);const e=swoop*swoop;geo.oy+=e*H*.5;geo.ox+=0}
    if(flipTo){flip+=.035;const span=b.x1+b.y1-b.x0-b.y0,dz=(x,y)=>{const t=flip*(span+5)-(x+y-b.x0-b.y0);return t<0?0:t<5?-Math.sin(t/5*Math.PI)*.7:0};
      /* the island changes tile by tile: each one dips and comes back as another place */
      const nb={...b,bi:flipTo};drawGround(ctx,b,geo,(x,y)=>flip*(span+5)-(x+y-b.x0-b.y0)<2.5?dz(x,y):null);drawGround(ctx,nb,geo,(x,y)=>flip*(span+5)-(x+y-b.x0-b.y0)>=2.5?dz(x,y):null);if(flip>=1){b.bi=flipTo;flipTo=null;touchBoard();sparkle()}}
    else if(swoop>0)drawGround(ctx,b,geo);else ctx.drawImage(groundCv(),0,0,W,H);
    /* light on the water */
    if(!calm&&frame%9===0){const ws=[...b.cells].filter(([,v])=>v==='water'||v==='lava');if(ws.length){const[k,v]=pick(ws),[x,y]=k.split(',').map(Number),[a,e]=P(x+(R()-.5)*.6,y+(R()-.5)*.6,-.06);if(v==='water')glint(a,e,7);else puffs.add({x:a,y:e,vy:-.8,life:40,size:5,color:'#ffd23a'})}}
    for(const t of b.things){thingStep(b,t);if(t.pop!=null&&t.pop<1)t.pop=Math.min(1,t.pop+.07)}if(b.things.some(t=>t.gone))b.things=b.things.filter(t=>!t.gone);
    const items=[];
    if(view==='level'){levelItems(items);const rx=Math.round(rob.ax),ry=Math.round(rob.ay);for(const t of b.things){const dx=Math.round(t.x)-rx,dy=Math.round(t.y)-ry;items.push([t.x+t.y+.02,()=>drawThing(t,TALL.has(t.k)&&dx>=0&&dy>=0&&dx<3&&dy<3&&dx+dy>0&&Math.abs(dx-dy)<2)])}}
    else{botStep();for(const t of b.things)if(!t.held)items.push([t.x+t.y+t.z*.02+(t.k==='flag'?.05:0),()=>drawThing(t)]);if(!fr.held)items.push([Math.max(fr.ax+fr.ay,fr.x+fr.y-.6)+.1,drawFreeBot])}
    items.sort((p,q)=>p[0]-q[0]);for(const i of items)i[1]();
    puffs.draw(ctx);drawGlints();drawSigns();drawAir(true);
    if(view==='free'){if(fr.path.length){const[x,y]=P(...fr.path[fr.path.length-1],.05);ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.setLineDash([9,7]);ctx.lineDashOffset=-frame*.5;ctx.beginPath();ctx.ellipse(x,y,geo.tw*.36,geo.tw*.18,0,0,7);ctx.stroke();ctx.setLineDash([])}
      drawShelf();for(const t of b.things)if(t.held)drawThing(t);if(fr.held)drawFreeBot()}
    else drawHud();
    if(!mapOpen)drawGate();idleT++}
  /* the puzzle: gems, trail, arrow and the robot, all from the level's own state */
  function levelItems(items){const tw=geo.tw;ctx.lineCap='round';
    trail.forEach(([x,y],i)=>{const n=trail[i+1]||[rob.ax,rob.ay];for(const k of[.25,.75]){const[a,b]=P(lerp(x,n[0],k),lerp(y,n[1],k),.07);ctx.fillStyle='rgba(255,122,42,.75)';ctx.beginPath();ctx.ellipse(a,b,tw*.055,tw*.028,0,0,7);ctx.fill()}});
    for(const s of gems){const[x,y]=s.split(',').map(Number);items.push([x+y,()=>{const[a,b]=P(x,y,.12+(calm?0:Math.sin(frame*.07+x)*.05));spr(ctx,'gem'+((frame*.1+x|0)%4),a,b,tw*1.3);if(!calm&&(frame+x*13+y*7)%70===0)glint(a+(R()-.5)*tw*.4,b-tw*.3+(R()-.5)*tw*.3,tw*.12)}])}
    if(!run){rob.ax=rob.x;rob.ay=rob.y;rob.ad=rob.d}
    const sq=rob.squash||0,joy=rob.joy||0,dance=rob.dance||0,hop=rob.hop||0,bump=rob.bump||0;rob.squash=sq*.82;if(joy)rob.joy--;if(dance)rob.dance--;if(rob.dizzy)rob.dizzy--;if(rob.look)rob.look--;if(rob.hmm)rob.hmm--;if(rob.wave)rob.wave--;
    rob.hop=Math.max(0,hop-.07*speed);rob.bump=Math.max(0,bump-.05);const mv=run&&!run.done&&Math.hypot(rob.x-rob.ax,rob.y-rob.ay)>.02;if(mv)rob.wheel=(rob.wheel||0)+.35;
    const a=rob.ad*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a),bk=Math.sin(bump*Math.PI)*.18,bx=rob.ax+ca*bk,by=rob.ay+sa*bk,lift=.07+Math.sin(hop*Math.PI)*.14+(joy?Math.sin(joy/20*Math.PI)*.35:0)+(dance?Math.abs(Math.sin(dance*.2))*.22:0);
    for(const p of dust){const[u,v]=P(p.x,p.y,.05);puffs.add({x:u+(R()-.5)*14,y:v,vx:p.vx*tw,vy:p.vy*tw-.4,life:26,size:tw*.09,grow:.2,color:'#fff',alpha:.7})}dust=[];
    /* the yellow arrow lies on the floor and shows which way it will go */
    if(!rob.dizzy&&!dance){const z=.075,k=.56+(run?0:Math.sin(frame*.12)*.05),pt=(f,s)=>P(bx+ca*(k+f)-sa*s,by+sa*(k+f)+ca*s,z);const arrow=()=>{ctx.beginPath();[[.3,0],[0,.24],[.05,.09],[-.12,.09],[-.12,-.09],[.05,-.09],[0,-.24]].forEach(([f,s])=>ctx.lineTo(...pt(f,s)));ctx.closePath()};ctx.lineJoin='round';ctx.lineWidth=tw*.07;ctx.strokeStyle='#fff';arrow();ctx.stroke();ctx.fillStyle='#ff8a1c';ctx.fill()}
    items.push([Math.max(bx+by,rob.x+rob.y-.6)+.1,()=>{const[x,y]=P(bx,by,lift),k=((rob.wheel||0)*.6|0)%2;let n;
      if(rob.dizzy)n='rfdizzy';else if(dance)n=(dance>>4)%2?'rfdanceA':'rfdanceB';else if(joy||medalPop&&medalPop.t<150)n='rfcheer';else if(rob.wave)n=(rob.wave>>3)%2?'rfwave':'rfwave2';
      else n=turnName(rob.ad,d=>mv?'rw'+d+'ab'[k]:d<2?'r'+d+(rob.look?'look':rob.hmm?'hmm':frame%160<7?'blink':''):'r'+d);
      drawBot(x,y,tw*1.2,n,{sx:1+sq*.14-Math.sin(hop*Math.PI)*.05,sy:1-sq*.14+Math.sin(hop*Math.PI)*.1});
      if(rob.dizzy)for(let i=0;i<3;i++){const an=frame*.13+i*2.1;art.draw(ctx,'robo','i-star',x+Math.cos(an)*tw*.42,y-tw*1.22+Math.sin(an)*tw*.12,tw*.2,{rot:an})}}])}
  function pill(x,y,w,h,c='#fff8ea',e='#e6a65c'){ctx.fillStyle='rgba(20,40,90,.22)';ctx.beginPath();ctx.roundRect(x,y+6,w,h,h/2);ctx.fill();ctx.fillStyle=e;ctx.beginPath();ctx.roundRect(x,y+3,w,h,h/2);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h-1,h/2);ctx.fill()}
  function drawHud(){const W=dims.w,H=dims.h,hx=40,hy=38,F='"Baloo 2",Nunito,system-ui,sans-serif',gemPic=(x,y,w)=>art.draw(ctx,'robo','gemI',x,y,w);
    flies=flies.filter(f=>{f.t+=.045;if(f.t>=1){hudPop=1;tone(1200,.06,'sine',.05);return false}return true});
    if(gemTotal){hudPop*=.86;const got=gemTotal-gems.size-flies.length;pill(12,14,128,46);gemPic(hx,hy,40*(1+hudPop*.4));ctx.fillStyle='#3a2a55';ctx.font=`800 ${Math.round(25*(1+hudPop*.3))}px ${F}`;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(`${got} / ${gemTotal}`,68,hy+2)}
    for(const f of flies){const e=1-(1-f.t)**3;gemPic(lerp(f.x,hx,e),lerp(f.y,hy,e)-Math.sin(f.t*Math.PI)*60,geo.tw*.6*(1-f.t*.5))}
    if(medalPop){const t=++medalPop.t;if(t>180)medalPop=null;else{const k=t<22?1-(1-t/22)**3*Math.cos(t/22*Math.PI*2.5):1,r=Math.min(W,H)*.17*k,al=t>150?(180-t)/30:1;
      ctx.save();ctx.globalAlpha=Math.max(0,al);if(medalPop.kind===3||medalPop.better){ctx.translate(W/2,H*.4);ctx.rotate(t*.02);ctx.fillStyle='rgba(255,226,120,.5)';for(let i=0;i<10;i++){ctx.rotate(Math.PI/5);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(r*2.2,-r*.3);ctx.lineTo(r*2.2,r*.3);ctx.fill()}ctx.setTransform(dims.d,0,0,dims.d,0,0)}
      drawMedal(W/2,H*.4,r,medalPop.kind);ctx.restore()}}}
  /* a medal: 1 bronze, 2 silver, 3 gold. r is the disc's radius */
  function drawMedal(x,y,r,kind){const a=AN['medal'+kind];if(a)art.draw(ctx,'robo','medal'+kind,x,y,r*2.05,{ay:a[1]})}
  /* the level map: a page of 12 floating blocks on a winding path; the next level to solve and the ones before it can be picked */
  function drawMap(){const W=dims.w,H=dims.h,per=12,bi=biomeOf(page*per+4);ctx.setTransform(dims.d,0,0,dims.d,0,0);ctx.drawImage(sky(bi),0,0,W,H);drawAir(false);
    const top=Math.max(li,learn.spot('robo')),cols=W>=H*1.1?4:3,rows=Math.ceil(per/cols),cw=(W-120)/cols,ch=(H-40)/rows,r=Math.max(20,Math.min(cw,ch)*.36),pts=[];
    for(let i=0;i<per;i++){const row=Math.floor(i/cols),c=i%cols,col=row%2?cols-1-c:c;pts.push([60+cw*(col+.5),34+ch*(row+.5)+Math.sin(i*1.7)*ch*.06])}
    ctx.lineCap='round';for(const[c,w]of[['rgba(30,60,120,.25)',.34],['#fff3d0',.24]]){ctx.strokeStyle=c;ctx.lineWidth=r*w;ctx.setLineDash([r*.02,r*.5]);ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}ctx.setLineDash([]);
    mapHits=[];
    pts.forEach(([x,y],i)=>{const lv=page*per+i,open=lv<=top,cur=lv===li,m=medal(lv),b=biomeOf(lv),bob=calm?0:Math.sin(frame*.03+i)*3,tw=r*(cur?2.5:2.2),Y=y+bob;
      spr(ctx,'u-'+b,x,Y,tw,{alpha:open?1:.55});spr(ctx,open?'p-'+b:'g-'+b+'0',x,Y,tw,{alpha:open?1:.55});const h=hash(lv,5,1),dk=BIO[b].low[h%BIO[b].low.length];
      if(!cur&&open)spr(ctx,dk,...P(-.33,-.33,0,{ox:x,oy:Y,tw}),tw*.5);
      const ny=Y+(open?r*.04:0);ctx.font=`800 ${Math.round(r*.72)}px "Baloo 2",Nunito,system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
      if(open&&!cur){ctx.lineWidth=r*.16;ctx.lineJoin='round';ctx.strokeStyle='#fff';ctx.strokeText(lv+1,x,ny+2);ctx.fillStyle='#4a2f7a';ctx.fillText(lv+1,x,ny+2)}
      else if(!open)art.draw(ctx,'robo','i-lock',x,Y-r*.12,r*.5);
      if(cur){spr(ctx,(frame>>4)%2?'rfwave':'rfwave2',x,Y,tw*.62);pill(x-r*.42,Y+r*.42,r*.84,r*.5,'#ff5a4a','#b52f2a');ctx.fillStyle='#fff';ctx.font=`800 ${Math.round(r*.42)}px "Baloo 2",Nunito,system-ui,sans-serif`;ctx.fillText(lv+1,x,Y+r*.69)}
      if(m)drawMedal(x+R0(r,.86),Y+r*.42,r*.27,m);
      if(open)mapHits.push({key:'lv'+lv,x,y,r:r*1.15,act:()=>{load(lv);view='free';setView('level');tone(760,.08,'triangle');chime(3)}})});
    const arrowBtn=(x,key,fl,act)=>{art.draw(ctx,'robo','i-next',x,H/2,46,{flip:fl});mapHits.push({key,x,y:H/2,r:36,act})};
    if(page>0)arrowBtn(32,'prev',true,()=>{page--;tone(560,.06,'triangle')});
    if((page+1)*per<=top)arrowBtn(W-32,'next',false,()=>{page++;tone(620,.06,'triangle')})}
  const R0=(r,k)=>r*k;

  /* ---------- fingers on the board (each finger has its own toy) ---------- */
  const thingAt=(x,y)=>{const b=board();let best=null,bz=-1e9;for(const t of b.things){if(t.gone||t.held)continue;const n=thingSprite(t),a=AN[n];if(!a)continue;const s=art.size('robo',n),k=geo.tw*(t.s||1)/a[2],[px,py]=P(t.x,t.y,t.z),w=s[0]*k,h=s[1]*k,l=px-w*a[0],u=py-h*a[1],pad=geo.tw*.04;
      if(x>l-pad&&x<l+w*.86+pad&&y>u-pad&&y<u+h+pad&&t.x+t.y+t.z>bz){bz=t.x+t.y+t.z;best=t}}return best};
  const botAt=(x,y)=>{const[px,py]=view==='free'?P(fr.ax,fr.ay,fr.z):P(rob.ax,rob.ay);return Math.abs(x-px)<geo.tw*.42&&y<py+geo.tw*.15&&y>py-geo.tw*1.3};
  function boardDown(f){const q=gate();lastTouch={x:f.x,y:f.y,t:frame};idleT=0;if(fr)fr.idle=0;if(Math.hypot(f.x-q.x,f.y-q.y)<q.r*1.1){f.data.gate=true;gateSp.kick(.15);return}
    if(view==='free'){const s=slots().find(s=>Math.abs(f.x-s.x)<s.r*1.12&&Math.abs(f.y-s.y)<s.r*1.12);if(s){shelfSp[s.i].kick(.2);tone(480+s.i*40,.06,'triangle',.1);f.data.slot=s.k;return}}
    if(botAt(f.x,f.y)){f.data.bot=true;return}
    const t=thingAt(f.x,f.y);if(t){f.data.t=t;t.sp.kick(.1);return}
    const a=air.find(a=>{const[x,y,u]=airAt(a);return a.k==='balloon'?Math.abs(f.x-x)<u*.36&&f.y<y&&f.y>y-u*1.15:Math.abs(f.x-x)<u*.7&&f.y<y&&f.y>y-u*.7});if(a){f.data.air=a;pokeAir(a);return}
    f.data.cell=cellAt(f.x,f.y)}
  function pokeAir(a){a.sp.kick(.2);if(a.k==='balloon'){const[x,y,u]=airAt(a);noise(.4,700,.6,.12);if(view==='free'&&!flipTo){/* the balloon takes the island somewhere else */flip=0;flipTo=pick(BKEYS.filter(k=>k!==frB.bi));whoosh()}else drip(x,y-u*.4,['#ff5a4a','#ffd23a'],14)}
    else{a.rain=70;noise(.6,1400,.6,.07)}}
  function newThing(slot,x,y){const b=frB;if(b.things.length>=70){const o=b.things.find(t=>/^(flow|chick|mush)/.test(t.k)&&!t.held);if(o)o.gone=true}const t=thing(MAKE[slot](),x,y,{free:true,pop:1});if(t.k==='water'||t.k==='lava')t.tile=t.k;b.things.push(t);return t}
  function hold(f,t){f.data.t=t;f.data.carry=true;t.held=true;t.act='';t.hop=0;t.over=null;carry(f)}
  function carry(f){const t=f.data.t,up=geo.tw*.42,gy=f.y-up*.2;const a=(f.x-geo.ox)/(geo.tw/2),b=(gy-geo.oy)/(geo.tw/4);t.x=(a+b)/2;t.y=(b-a)/2;t.z=.35;t.wx=t.x;t.wy=t.y;let c=[Math.round(t.x),Math.round(t.y)];
    /* over a tower the toy goes on top of it, not on the ground behind */
    const px=f.x,py=f.y-up*.2;let top=-1e9;for(const o of frB.things)if(o!==t&&/^blk/.test(o.k)&&!o.held&&!o.gone){const X=Math.round(o.wx),Y=Math.round(o.wy),[ax,ay]=P(X,Y,stackH(frB,X,Y,t)),[,by]=P(X,Y,0),k=Math.abs(px-ax)/(geo.tw/2);if(k<.9&&py>ay-(1-k)*geo.tw/4-geo.tw*.12&&py<by+(1-k)*geo.tw/4&&X+Y>top){top=X+Y;c=[X,Y]}}
    t.over=frB.cells.has(c.join())&&!flipTo?c:null;t.oz=t.over?stackH(frB,c[0],c[1],t):0}
  function dropToy(t){const c=t.over;t.held=false;if(!c||(/^blk/.test(t.k)&&t.oz>2.6)){/* let go over the edge: it tumbles off with a pop */t.gone=true;const[x,y]=P(t.x,t.y,.6);steam(x,y,6);tone(500,.25,'sine',.1,0,160);return}
    if(!isPet(t)&&!/^(blk|water|lava|flow|gem)/.test(t.k)&&solid(frB,c[0],c[1],t)){const n=[...DIRS,[1,1],[-1,-1],[1,-1],[-1,1]].find(([a,b])=>frB.cells.has((c[0]+a)+','+(c[1]+b))&&!solid(frB,c[0]+a,c[1]+b,t));if(n){c[0]+=n[0];c[1]+=n[1]}}
    t.z=Math.max(t.z,t.oz+.3);landed(t,c[0],c[1])}
  function boardMove(f){lastTouch={x:f.x,y:f.y,t:frame};const m=Math.hypot(f.x-f.sx,f.y-f.sy);if(view!=='free')return;
    if(f.data.carry){carry(f);return}if(f.data.botUp){fr.held=[f.x,f.y+geo.tw*.5];return}if(m<9)return;
    if(f.data.slot){const s=f.data.slot;f.data.slot=null;hold(f,newThing(s,0,0));whoosh()}
    else if(f.data.t&&f.data.t.free&&!f.data.t.held){tone(420,.08,'sine',.1,0,620);hold(f,f.data.t);touchBoard()}
    else if(f.data.bot){f.data.botUp=true;fr.path=[];fr.held=[f.x,f.y+geo.tw*.5];tone(500,.1,'square',.04,0,800)}
    else if(f.data.cell){const c=cellAt(f.x,f.y);if(frB.cells.has(c.join())&&(!fr.goal||c.join()!==fr.goal.join()))driveTo(c[0],c[1])}}
  function boardUp(f){const d=f.data;if(d.carry){dropToy(d.t);return}
    if(d.botUp){const[a,b]=cellAt(fr.held[0],fr.held[1]);let c=[a,b];fr.held=null;if(!frB.cells.has(c.join())){let bd=1e9;for(const k of frB.cells.keys()){const[x,y]=k.split(',').map(Number),m=Math.hypot(x-a,y-b);if(m<bd){bd=m;c=[x,y]}}}fr.x=fr.ax=c[0];fr.y=fr.ay=c[1];fr.tz=stackH(frB,...c);fr.z=fr.tz+.5;fr.sp.kick(.35);fr.dizzy=60;thud();arrive();return}
    if(f.cancelled)return;
    if(d.gate){setView(view==='free'?'level':'free');return}
    if(d.slot){/* a tap: the toy falls from the sky onto a free place */const b=frB,c=shuffle([...b.cells].filter(([k,v])=>v!=='lava'&&v!=='water').map(([k])=>k.split(',').map(Number)).filter(([x,y])=>!at(b,x,y).length&&!(fr.x===x&&fr.y===y)))[0];
      if(!c){buzz();return}const t=newThing(d.slot,c[0],c[1]);if(t.tile)landed(t,c[0],c[1]);else{landed(t,c[0],c[1]);if(!t.gone)t.z=t.tz+2.4}return}
    if(d.bot){if(view==='free'){fr.path=[];R()<.5?fr.dance=110:fr.wave=80;fr.sp.kick(.2)}else{if(!run)rob.wave=70;rob.squash=1}tone(700,.08,'square',.04);tone(1050,.1,'square',.04,.09);return}
    if(d.t){if(d.t.gone)return;poke(d.t);if(view==='free'&&/^(gem|flow)/.test(d.t.k))driveTo(Math.round(d.t.x),Math.round(d.t.y));return}
    if(d.cell&&view==='free'){const c=d.cell;if(frB.cells.has(c.join()))driveTo(c[0],c[1]);else{const q=[c[0],c[1]];if(Math.abs(q[0])<20)driveTo(clamp(q[0],frB.x0,frB.x1),clamp(q[1],frB.y0,frB.y1))}}
    else if(d.cell){const v=lvB.cells.get(d.cell.join());if(v){const[x,y]=P(...d.cell);if(v==='water'||v==='lava')drip(x,y,v==='water'?['#fff','#62d0fb']:['#ffb52e','#ff5a14'],10);else glint(x,y,14);plink(.8+R()*.6)}}}
  function resize(){dims=fitCanvas(cv)}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  g.hint=()=>{if(mapOpen){const h=mapHits.find(h=>h.key==='lv'+li)||mapHits[0],r=cv.getBoundingClientRect();return h?{x:r.left+h.x,y:r.top+h.y}:null}if(view==='free'){const r=cv.getBoundingClientRect(),s=slots()[2],[a,b]=P(4,3);return{from:{x:r.left+s.x,y:r.top+s.y},to:{x:r.left+a,y:r.top+b}}}return panel.querySelector('[data-add="F"]')};
  const homeBot=()=>{const b=frB,m=[...b.cells].map(([k])=>k.split(',').map(Number)).filter(([x,y])=>!at(b,x,y).some(t=>!isPet(t))&&!wetAt(b,x,y)).sort((p,q)=>Math.hypot(p[0]-3.6,p[1]-3.6)-Math.hypot(q[0]-3.6,q[1]-3.6))[0]||[3,3];fr=newBot(m[0],m[1])};
  /* mostly a green meadow the first time you look, another country on other visits */
  frB=freeBoard(R()<.4?'gr':pick(BKEYS));homeBot();
  load(learn.spot('robo'));g.loop(()=>{frame++;tick();if(mapOpen)drawMap();else draw()});  /* picks up at the next level this child hasn't solved */
  /* keyboard: arrows add moves, R adds a repeat, Enter runs, Backspace removes the last block */
  g.key(e=>{if(run&&!run.done&&e.key!=='Enter')return false;const add=k=>{const b=panel.querySelector(`[data-add="${k}"]`);if(b){b.click();return true}return false};
    const m={ArrowUp:'F',ArrowLeft:'L',ArrowRight:'R'}[e.key];if(m)return add(m);const k=e.key.toLowerCase();if(k==='m'){stage.querySelector('#map').click();return true}
    if(k==='r')return add('loop');if(k==='p'||k==='*')return add('P');if(e.key==='Enter'||e.key===' '){stage.querySelector('#run').click();return true}
    if(e.key==='Backspace'){const l=listAt(target);if(l.length){l.pop();render();tone(300,.06,'triangle')}else if(target){target=null;render()}return true}
    if(/^[2-9]$/.test(k)&&target&&target.includes('.')){const parts=target.split('.'),i=+parts.pop(),b=listAt(parts.length===1?parts[0]:parts.join('.'))[i];if(b&&b.body){b.n=+k;render()}return true}
    if(e.key==='ArrowDown'){target=null;render();return true}if(k==='n'){stage.querySelector('#nx').click();return true}return false});
  GAMES.robo._debug={flatSolution,setProg(p,f){prog=p;fnBody=f||[];render()},go(){stage.querySelector('#run').click()},load,get gems(){return gems},get run(){return run},LV,makeLevel,get li(){return li},get prog(){return prog},get fnBody(){return fnBody},get rob(){return rob},parse,simulate,parCheck,medal,get mapOpen(){return mapOpen},get mapHits(){return mapHits},get medalPop(){return medalPop},get view(){return view},setView,get free(){return frB},get bot(){return fr},driveTo,setBiome(b){frB=freeBoard(b);groundKey='';homeBot()},P,slots};
}});
