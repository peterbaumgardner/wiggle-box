/* ============================================================
   ROBO CODE — program a robot with blocks, loops and functions
   ============================================================ */
defineGame('robo',{
init(stage,g){
  /* map legend: # wall, . floor, * gem, S start (facing right) */
  const LV=[
    {m:['S..*'],par:3,tip:'Tap ⬆️ three times, then press Run.'},
    {m:['S.#','..#','..*'],par:6,tip:'Turn with ↩️ and ↪️.'},
    {m:['S.....*'],par:2,tip:'Six steps is a lot of blocks. Try 🔁 Repeat to say it once!',loops:true},
    {m:['S..*','.##.','.##.','*..*'],par:4,tip:'Go around the edge. Move three, turn. Again and again!',loops:true},
    {m:['S#####','.*####','#.*###','##.*##','###.*#','####.*'],par:5,tip:'A staircase! What pattern repeats?',loops:true},
    {m:['S.*.*','.###.','*###*','.###.','*.*.*'],par:4,tip:'A square path! Put a repeat inside a repeat.',loops:true},
    {m:['S.*.*.*','######.','*.*.*.*'],par:8,tip:'Teach the robot a new move with ⭐ My move, then use it!',loops:true,fn:true},
    /* the robot can look: 🧱↪️ means "if a wall is ahead, turn right". Put it in a loop with ⬆️ and it finds its own way. */
    {m:['S...*','####.','..*#.','.###.','*...*'],par:4,tip:'New block! 🧱↪️ looks ahead: if there is a wall, turn right. Try 🔁 [🧱↪️ ⬆️].',loops:true,sense:true},
    {m:['S.....*','######.','....*#.','.###.#.','.#*..#.','.#####.','*.....*'],par:4,tip:'A big spiral. Let the robot look and decide. Repeat inside repeat!',loops:true,sense:true}];
  const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
  /* Past the seven hand-made levels, levels are made from the level number: a winding path that grows longer with
     more turns, gems at the corners and the end. Par is the plain program with a 🔁 for every straight run of 3+. */
  function makeLevel(i){let t=(i+1)*2654435761>>>0;const rnd=()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296};
    const k=i-LV.length,N=Math.min(9,5+(k>>1)),segs=Math.min(8,2+(k>>1));
    for(let tries=0;tries<200;tries++){const seen=new Set(['0,0']),path=[[0,0]],gemAt=[];let x=0,y=0,d=0,par=0,ok=true;
      for(let s=0;s<segs&&ok;s++){if(s){const turn=rnd()<.5?-1:1;d=(d+turn+4)%4;par++}
        const len=1+Math.floor(rnd()*Math.min(4,N-1));let n=0;
        for(;n<len;n++){const nx=x+DIRS[d][0],ny=y+DIRS[d][1];if(nx<0||ny<0||nx>=N||ny>=N||seen.has(nx+','+ny)||[...DIRS].some(([a,b])=>!(a===-DIRS[d][0]&&b===-DIRS[d][1])&&seen.has((nx+a)+','+(ny+b))&&!(nx+a===x&&ny+b===y)))break;x=nx;y=ny;seen.add(x+','+y);path.push([x,y])}
        if(!n){ok=false;break}par+=n>=3?2:n;gemAt.push([x,y])}
      if(!ok||path.length<4)continue;
      const m=Array.from({length:N},()=>Array(N).fill('#'));path.forEach(([a,b])=>m[b][a]='.');gemAt.forEach(([a,b])=>m[b][a]='*');m[0][0]='S';
      while(m.length&&m[m.length-1].every(c=>c==='#'))m.pop();while(m.every(r=>r[r.length-1]==='#'))m.forEach(r=>r.pop());
      return{m:m.map(r=>r.join('')),par,tip:'A new path! Count the steps, and use 🔁 for long straight bits.',loops:true,made:true}}
    return LV[i%LV.length]}
  let L=LV[0];
  let fails=0,li=0,map,rob,gems,prog=[],fnBody=[],target=null,run=null,frame=0,trail=[],speed=1;
  const ui=labShell(stage,{label:'Robot world',top:`<span class="lvl" id="lv"></span><button class="pbtn go small" id="run">▶ Run</button><button class="pbtn small" id="stop">⏹ Reset</button><button class="pbtn small" id="fast">🐇 Fast</button><button class="pbtn small" id="clr">🧹 Clear code</button><button class="pbtn small" id="bug">🐞 Fix it</button><button class="pbtn small" id="nx">➜ Next</button>`,
    panel:`<div class="keep rkeep"><div class="pal" id="pal"></div><div class="fx hot"><span class="tag">Your program</span><div id="code" class="code"></div></div><div id="fnwrap" hidden class="fx"><span class="tag">⭐ My move</span><div id="fcode" class="code"></div></div></div><div class="fx"><span class="tag">Code size</span><div class="row" id="size"></div></div>
      <div class="fx"><span class="tag">Big idea</span><div class="row" id="idea">A program is a list of steps the computer follows in order.</div></div>`});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  const BL={F:['⬆️','fwd'],L:['↩️','left'],R:['↪️','right'],P:['⭐','call'],W:['🧱↪️','if wall turn right']};
  function load(i){li=i;L=i<LV.length?LV[i]:makeLevel(i);stage.querySelector('#nx')?.classList.remove('pulse');map=L.m.map(r=>r.split(''));gems=new Set();map.forEach((r,y)=>r.forEach((c,x)=>{if(c==='S')rob={x,y,d:L.dir??0,sx:x,sy:y,sd:L.dir??0};if(c==='*')gems.add(x+','+y)}));
    rob.ax=rob.x;rob.ay=rob.y;rob.ad=rob.d;prog=[];fnBody=[];target=null;run=null;trail=[];stage.querySelector('#lv').textContent=`Level ${li+1}`;
    panel.querySelector('#fnwrap').hidden=!L.fn;render();ui.hint(L.tip,5000);
    panel.querySelector('#idea').innerHTML=L.sense?'A sensor lets a program decide: IF a wall is ahead, THEN turn. The same few blocks work on any path.':L.fn?'A function is a name for a group of steps. Write it once, use it many times.':L.loops?`A loop repeats steps. 🔁×6 ⬆️ is 2 blocks instead of 6!`:'A program is a list of steps the computer follows in order.'}
  /* stars: one for the first win on a level and one for the first perfect program, never again for re-running it */
  const wonLv=learn.firsts('robo.win'),perfLv=learn.firsts('robo.perfect');   /* kept between visits */
  const count=list=>list.reduce((s,b)=>s+1+(b.body?count(b.body):0),0);
  /* Turns the blocks into the list of moves the robot will make. It stops at MAXSTEPS (nine loops of nine inside each
     other used to build billions of moves and freeze the browser) and a ⭐ inside My move does nothing (it used to
     call itself forever and crash Run). */
  const MAXSTEPS=2000;
  function expand(list,inFn=false,out=[]){for(const b of list){if(out.length>MAXSTEPS)break;
      if(b.body){for(let i=0;i<b.n&&out.length<=MAXSTEPS;i++)expand(b.body,inFn,out)}
      else if(b.k==='P'){if(!inFn)expand(fnBody,true,out)}
      else out.push({k:b.k,b})}
    return out}
  function blockHTML(list,path){return list.map((b,i)=>{const p=path+'.'+i;
    if(b.body)return `<div class="cb loop ${target===p?'tgt':''}" data-p="${p}"><div class="lh"><button class="lb" data-n="${p}">🔁 × ${b.n}</button><button class="lx" data-del="${p}">✕</button></div><div class="lbody" data-in="${p}">${blockHTML(b.body,p)||'<span class="drop">tap to add inside</span>'}</div></div>`;
    return `<button class="cb ${run&&run.cur===b?'now':''} ${armed===p?'arm':''}" data-del="${p}" aria-label="${armed===p?'Tap again to remove':BL[b.k][1]}">${BL[b.k][0]}${armed===p?'<i class="cbx">✕</i>':''}</button>`}).join('')}
  function render(){panel.querySelector('#code').innerHTML=`<div class="lbody main ${target===null?'tgt':''}" data-in="m">${blockHTML(prog,'m')||'<span class="drop">tap blocks below</span>'}</div>`;
    panel.querySelector('#fcode').innerHTML=`<div class="lbody main ${target==='f'?'tgt':''}" data-in="f">${blockHTML(fnBody,'f')||'<span class="drop">tap here, then add blocks</span>'}</div>`;
    panel.querySelector('#pal').innerHTML=['F','L','R'].map(k=>`<button class="pb2" data-add="${k}">${BL[k][0]}</button>`).join('')+(L.loops?`<button class="pb2 wide" data-add="loop">🔁 Repeat</button>`:'')+(L.fn?`<button class="pb2" data-add="P">⭐</button>`:'')+(L.sense?`<button class="pb2 wide" data-add="W">🧱↪️ If wall</button>`:'');
    const n=count(prog)+count(fnBody);panel.querySelector('#size').innerHTML=`<span class="num">${n}</span> blocks &nbsp;·&nbsp; best: <span class="num">${L.par}</span>${run&&run.done?` &nbsp;·&nbsp; robot did <span class="num">${run.did}</span> steps`:''}`}
  function listAt(p){if(p===null||p==='m')return prog;if(p==='f')return fnBody;const parts=p.split('.');let l=parts[0]==='f'?fnBody:prog,b;for(const i of parts.slice(1)){b=l[+i];l=b.body}return l}
  let armed=null;
  panel.addEventListener('click',e=>{if(run&&!run.done)return;const t=e.target;if(armed&&!t.closest('[data-del]')){armed=null;render()}
    const add=t.closest('[data-add]');if(add){const k=add.dataset.add,l=listAt(target),nb=k==='loop'?{n:2,body:[]}:{k};if(count(prog)+count(fnBody)>=30){buzz();ui.hint('That is 30 blocks, the most the robot can hold. Try a loop!');return}
      if(k==='P'&&target&&target.startsWith('f')){buzz();ui.hint('My move cannot use itself. Put ⭐ in Your program instead.');return}l.push(nb);
      if(k==='loop'){target=(target===null?'m':target)+'.'+(l.length-1)}tone(500+'FLRPW'.indexOf(k)*80,.06,'triangle');render();return}
    const ln=t.closest('[data-n]');if(ln){const parts=ln.dataset.n.split('.'),i=+parts.pop(),b=listAt(parts.length===1?parts[0]:parts.join('.'))[i];b.n=b.n>=9?2:b.n+1;tone(600+b.n*40,.06,'triangle');render();return}
    const del=t.closest('[data-del]');if(del&&del.classList.contains('cb')&&armed!==del.dataset.del){armed=del.dataset.del;tone(520,.05,'triangle');render();return}
    if(del){armed=null;const parts=del.dataset.del.split('.'),i=+parts.pop(),l=listAt(parts.length===1?parts[0]:parts.join('.'));l.splice(i,1);if(target&&target.startsWith(del.dataset.del))target=null;tone(300,.06,'triangle');render();return}
    const tin=t.closest('[data-in]');if(tin){target=tin.dataset.in==='m'?null:tin.dataset.in;tone(700,.04,'sine');render()}});
  stage.querySelector('#run').addEventListener('click',()=>{reset();const steps=expand(prog);if(!steps.length){ui.hint('Add some blocks first!');return}
    if(steps.length>MAXSTEPS){steps.length=MAXSTEPS;ui.hint('That is a very long program! The robot will do the first 2,000 moves.',4000)}run={steps,i:0,t:0,done:false,did:0,cur:null};tone(660,.1,'triangle');render()});
  stage.querySelector('#stop').addEventListener('click',()=>{reset();render()});
  stage.querySelector('#fast').addEventListener('click',e=>{speed=speed===1?3:1;e.target.textContent=speed===1?'🐇 Fast':'🐢 Slow'});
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
  stage.querySelector('#bug').addEventListener('click',()=>{const p=bugProgram();if(!p){ui.hint('No bug to fix on this level. Try another level!');return}
    prog=p.map(k=>({k}));fnBody=[];target=null;bugMode=true;reset();render();tone(300,.12,'square',.06);tone(240,.14,'square',.05,.1);learn.saw('robo','think.debug','bug');
    ui.hint('This program has one bug! Run it, watch where it goes wrong, then fix it.',5000)});
  stage.querySelector('#clr').addEventListener('click',()=>{bugMode=false;prog=[];fnBody=[];target=null;reset();render()});
  stage.querySelector('#nx').addEventListener('click',()=>load(li+1));
  function reset(){run=null;rob.x=rob.sx;rob.y=rob.sy;rob.d=rob.sd;rob.ax=rob.x;rob.ay=rob.y;rob.ad=rob.d;gems=new Set();map.forEach((r,y)=>r.forEach((c,x)=>{if(c==='*')gems.add(x+','+y)}));trail=[]}
  function tick(){if(!run||run.done)return;run.t+=.06*speed;rob.ax=lerp(rob.ax,rob.x,.3);rob.ay=lerp(rob.ay,rob.y,.3);rob.ad=lerp(rob.ad,rob.d,.3);
    if(run.t<1)return;run.t=0;if(run.i>=run.steps.length){finish();return}const st=run.steps[run.i++],k=st.k;run.did++;if(run.cur!==st.b){run.cur=st.b;render()}
    if(k==='W'){const[dx,dy]=DIRS[((rob.d%4)+4)%4],nx=rob.x+dx,ny=rob.y+dy;rob.look=12;if(ny<0||ny>=map.length||nx<0||nx>=map[0].length||map[ny][nx]==='#'){rob.d++;tone(700,.06,'sine',.06);tone(900,.06,'sine',.05,.05)}else tone(420,.04,'sine',.03)}
    if(k==='L'){rob.d--;tone(500,.05,'square',.04)}if(k==='R'){rob.d++;tone(560,.05,'square',.04)}
    if(k==='F'){const[dx,dy]=DIRS[((rob.d%4)+4)%4],nx=rob.x+dx,ny=rob.y+dy;if(ny<0||ny>=map.length||nx<0||nx>=map[0].length||map[ny][nx]==='#'){run.done=true;buzz();shakeEl(cv);ui.hint('Bonk! The robot hit a wall. Fix the code and try again.');fails++;rob.dizzy=90;thud();render();return}
      trail.push([rob.x,rob.y]);rob.x=nx;rob.y=ny;tone(300+run.i*10,.05,'triangle',.08);rob.squash=1;if(gems.delete(nx+','+ny)){run.got=(run.got||0)+1;chime(run.got);rob.joy=20;const sp=toScreen(nx,ny);burst(sp.x,sp.y,24,['#2FE0E8','#fff','#9AF7FF'],6,'star')}}
    if(!gems.size)finish()}
  function finish(){learn.played('robo','think.plan');run.done=true;run.cur=null;render();if(gems.size){ui.hint(`The program ended with ${gems.size} gem${gems.size>1?'s':''} left.`);buzz();fails++;learn.sayN(gems.size===1?'One gem is left. Change the program and try again!':'{n} gems are left. Change the program and try again!',gems.size);return}
    const n=count(prog)+count(fnBody);rob.dance=80;const sp=toScreen(rob.x,rob.y);if(bugMode){bugMode=false;learn.tried('robo','think.debug',true);rewards.discover('robo.debug','🐞','Found and fixed a bug in a program');g.later(()=>ui.hint('Bug fixed! Programmers call this debugging.',3500),900)}learn.spot('robo',li+1);learn.tried('robo','think.plan',fails===0&&n<=L.par+2,'level '+(li+1));fails=0;g.later(()=>learn.sayN('All the gems! You used {n} blocks.',n),700);const firstWin=!wonLv.has(li);wonLv.add(li);win(stage,sp.x,sp.y,n<=L.par?'Perfect code!':'All gems!',n<=L.par,{star:firstWin});if(L.sense){learn.saw('robo','think.debug','sensor');rewards.discover('robo.sensor','🧱','A sensor lets a robot look and decide what to do.')}stage.querySelector('#nx').classList.add('pulse');if(n<=L.par&&!perfLv.has(li)){perfLv.add(li);addStar()}else g.later(()=>ui.hint(`You used ${n} blocks. Can you do it in ${L.par}?`,4000),1800)}
  let geo={ox:0,oy:0,cs:40};
  const toScreen=(x,y)=>{const r=cv.getBoundingClientRect();return{x:r.left+geo.ox+(x+.5)*geo.cs,y:r.top+geo.oy+(y+.5)*geo.cs}};
  const hash=(x,y)=>((x*73856093)^(y*19349663))>>>0;
  function draw(){const W=dims.w,H=dims.h,R=map.length,C=map[0].length,cs=Math.max(4,Math.min((W-30)/C,(H-30)/R,90)),ox=(W-C*cs)/2,oy=(H-R*cs)/2;geo={ox,oy,cs};ctx.setTransform(dims.d,0,0,dims.d,0,0);
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#BFE9FF');bg.addColorStop(1,'#E6F8EC');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    for(let y=0;y<R;y++)for(let x=0;x<C;x++){const c=map[y][x],px=ox+x*cs,py=oy+y*cs,h=hash(x,y);
      if(c==='#'){/* a rock block: shadow, body, light top */
        ctx.fillStyle='rgba(29,24,66,.25)';ctx.beginPath();ctx.roundRect(px+4,py+6,cs-6,cs-6,9);ctx.fill();
        ctx.fillStyle=['#6B62A3','#5E5597','#7469AE'][h%3];ctx.beginPath();ctx.roundRect(px+2,py+2,cs-4,cs-5,9);ctx.fill();
        ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.roundRect(px+5,py+4,cs-10,cs*.28,6);ctx.fill();
        ctx.fillStyle='rgba(29,24,66,.18)';ctx.beginPath();ctx.arc(px+cs*(.3+(h%5)/12),py+cs*.62,cs*.07,0,7);ctx.fill()}
      else{ctx.fillStyle=(x+y)%2?'#8EDC8A':'#9BE597';ctx.fillRect(px,py,cs+.5,cs+.5);
        if(h%7===0){ctx.font=`${Math.round(cs*.22)}px serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(['🌼','🌸','🍀'][h%3],px+cs*.78,py+cs*.78)}
        ctx.strokeStyle='rgba(29,24,66,.08)';ctx.strokeRect(px,py,cs,cs)}
      if(gems.has(x+','+y)){const bob=Math.sin(frame*.08+x)*3;ctx.save();ctx.translate(px+cs/2,py+cs/2+bob);
        ctx.fillStyle='rgba(47,224,232,.25)';ctx.beginPath();ctx.arc(0,0,cs*.32+Math.sin(frame*.1+y)*2,0,7);ctx.fill();
        ctx.rotate(Math.PI/4+Math.sin(frame*.03+x)*.2);const q=cs*.18;ctx.fillStyle='#2FE0E8';ctx.strokeStyle='#1D1842';ctx.lineWidth=3;ctx.fillRect(-q,-q,q*2,q*2);ctx.strokeRect(-q,-q,q*2,q*2);
        ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(-q*.7,-q*.7,q*.6,q*.6);ctx.restore();
        if((frame+x*13+y*7)%90<8){ctx.fillStyle='#fff';ctx.font=`${Math.round(cs*.2)}px serif`;ctx.textAlign='center';ctx.fillText('✨',px+cs*.72,py+cs*.28)}}}
    ctx.strokeStyle='rgba(255,138,43,.55)';ctx.lineWidth=cs*.12;ctx.lineCap='round';ctx.setLineDash([cs*.12,cs*.16]);ctx.beginPath();trail.forEach(([x,y],i)=>i?ctx.lineTo(ox+(x+.5)*cs,oy+(y+.5)*cs):ctx.moveTo(ox+(x+.5)*cs,oy+(y+.5)*cs));if(trail.length)ctx.lineTo(ox+(rob.ax+.5)*cs,oy+(rob.ay+.5)*cs);ctx.stroke();ctx.setLineDash([]);
    if(!run){rob.ax=rob.x;rob.ay=rob.y;rob.ad=rob.d}
    /* the robot: shadow, squash when it steps, a happy hop for a gem, a spin dance at the end, dizzy stars after a bonk */
    const sq=rob.squash||0,joy=rob.joy||0,dance=rob.dance||0;rob.squash=sq*.82;if(joy)rob.joy--;if(dance)rob.dance--;if(rob.dizzy)rob.dizzy--;if(rob.look)rob.look--;
    const cx=ox+(rob.ax+.5)*cs,cy=oy+(rob.ay+.5)*cs-(joy?Math.sin(joy/20*Math.PI)*cs*.25:0)-(dance?Math.abs(Math.sin(dance*.2))*cs*.15:0);
    ctx.fillStyle='rgba(29,24,66,.2)';ctx.beginPath();ctx.ellipse(ox+(rob.ax+.5)*cs,oy+(rob.ay+.5)*cs+cs*.34,cs*.3,cs*.09,0,0,7);ctx.fill();
    ctx.save();ctx.translate(cx,cy);ctx.rotate(rob.ad*Math.PI/2+(dance?dance*.16:0));ctx.scale(1+sq*.12,1-sq*.12);const s=cs*.36;
    ctx.fillStyle='#1D1842';ctx.fillRect(-s*.9,-s*1.1,s*.7,s*.25);ctx.fillRect(-s*.9,s*.85,s*.7,s*.25);ctx.fillRect(s*.2,-s*1.1,s*.7,s*.25);ctx.fillRect(s*.2,s*.85,s*.7,s*.25);
    const body=ctx.createLinearGradient(0,-s,0,s);body.addColorStop(0,'#C8D2FF');body.addColorStop(1,'#8B98D6');ctx.fillStyle=body;ctx.strokeStyle='#1D1842';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(-s,-s,s*2,s*2,s*.4);ctx.fill();ctx.stroke();
    ctx.fillStyle='#1D1842';ctx.beginPath();ctx.roundRect(-s*.1,-s*.75,s*.95,s*1.5,s*.3);ctx.fill();
    const blink=(frame%160)<6;ctx.fillStyle=rob.look?'#FFC83D':'#7CF7FF';
    if(blink){ctx.fillRect(s*.25,-s*.45,s*.32,s*.08);ctx.fillRect(s*.25,s*.37,s*.32,s*.08)}else{ctx.beginPath();ctx.arc(s*.42,-s*.38,s*.2,0,7);ctx.arc(s*.42,s*.38,s*.2,0,7);ctx.fill()}
    if(rob.look){ctx.fillStyle='rgba(255,200,61,.35)';ctx.beginPath();ctx.moveTo(s,0);ctx.lineTo(s*2.6,-s*.7);ctx.lineTo(s*2.6,s*.7);ctx.closePath();ctx.fill()}
    ctx.strokeStyle='#1D1842';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-s*.5,0);ctx.lineTo(-s*1.25,0);ctx.stroke();ctx.fillStyle=frame%40<20?'#FF4F7B':'#FFC83D';ctx.beginPath();ctx.arc(-s*1.3,0,s*.18,0,7);ctx.fill();
    ctx.restore();
    if(rob.dizzy){for(let k=0;k<3;k++){const a=frame*.15+k*2.1;ctx.font=`${Math.round(cs*.22)}px serif`;ctx.textAlign='center';ctx.fillText('⭐',cx+Math.cos(a)*cs*.35,cy-cs*.45+Math.sin(a)*cs*.12)}}}
  function resize(){dims=fitCanvas(cv)}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  g.hint=()=>panel.querySelector('[data-add="F"]');
  load(learn.spot('robo'));g.loop(()=>{frame++;tick();draw()});  /* picks up at the next level this child hasn't solved */
  /* keyboard: arrows add moves, R adds a repeat, Enter runs, Backspace removes the last block */
  g.key(e=>{if(run&&!run.done&&e.key!=='Enter')return false;const add=k=>{const b=panel.querySelector(`[data-add="${k}"]`);if(b){b.click();return true}return false};
    const m={ArrowUp:'F',ArrowLeft:'L',ArrowRight:'R'}[e.key];if(m)return add(m);const k=e.key.toLowerCase();
    if(k==='r')return add('loop');if(k==='p'||k==='*')return add('P');if(e.key==='Enter'||e.key===' '){stage.querySelector('#run').click();return true}
    if(e.key==='Backspace'){const l=listAt(target);if(l.length){l.pop();render();tone(300,.06,'triangle')}else if(target){target=null;render()}return true}
    if(/^[2-9]$/.test(k)&&target&&target.includes('.')){const parts=target.split('.'),i=+parts.pop(),b=listAt(parts.length===1?parts[0]:parts.join('.'))[i];if(b&&b.body){b.n=+k;render()}return true}
    if(e.key==='ArrowDown'){target=null;render();return true}if(k==='n'){stage.querySelector('#nx').click();return true}return false});
  GAMES.robo._debug={flatSolution,setProg(p,f){prog=p;fnBody=f||[];render()},go(){stage.querySelector('#run').click()},load,get gems(){return gems},get run(){return run},LV,makeLevel,get li(){return li},get prog(){return prog},get fnBody(){return fnBody},get rob(){return rob}};
}});
