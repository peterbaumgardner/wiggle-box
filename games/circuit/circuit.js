/* ============================================================
   CIRCUIT LAB — real nodal-analysis circuits: V = I·R
   ============================================================ */
defineGame('circuit',{
init(stage,g){/* a tapped dot waiting for its neighbour: one per half of the screen, so two children tapping dots at the
     same time each finish their own part (a tap only finishes the waiting dot on its own half) */
  const pends=new Map(),sideOf=f=>players.active.length<2?0:f.x<(cv.clientWidth||innerWidth)/2?0:1;   /* halves only when two or more children play */
  const IC=(n,px)=>art.html('circuit',n,px,'ct-ic');
  const KIND={wire:{n:'Wire',i:IC('i-wire',30),R:.001},bat:{n:'Battery',i:IC('bat',34)},bulb:{n:'Bulb',i:IC('l1-on',29),R:6},res:{n:'Resistor',i:IC('tort',34),R:10},sw:{n:'Switch',i:IC('sw-base',32),R:.001},motor:{n:'Fan',i:IC('fan',29),R:4}};
  const TASKS=[['one','Light up one bulb!',s=>s.bulbs.some(b=>b.lit)],['series','Light two bulbs in one single loop!',s=>s.series],['par','Light two bulbs side by side, each in its own loop!',s=>s.par],
    ['fan','Make the fan spin!',s=>s.motors.some(m=>Math.abs(m.I)>.2)],['switch','Turn a bulb on and off with a switch!',s=>s.switchUsed],['three','Light three bulbs at once!',s=>s.bulbs.filter(b=>b.lit).length>=3],
    /* design challenges: more than one part working together */
    ['fanlight','Make a fan spin and a bulb shine at the same time!',s=>s.motors.some(m=>Math.abs(m.I)>.2)&&s.bulbs.some(b=>b.lit)],
    ['dim','Make a bulb glow softly with a resistor in its loop!',s=>{const r=[...edges.values()].some(c=>c.kind==='res'&&Math.abs(c.I||0)>.01);return r&&s.bulbs.some(b=>b.lit&&b.P<1.2)}],
    ['bright','Make a bulb shine extra bright, without popping it!',s=>s.bulbs.some(b=>b.lit&&b.P>4)],
    ['two','Light two bulbs with two batteries!',s=>s.bats.length>=2&&s.bulbs.filter(b=>b.lit).length>=2]];
  /* 🏅 each mission is a medal with a little circuit picture on it: grey and dashed until it is won, then gold */
  const MEDAL={one:['bulb'],series:['bulb','bulb'],par:'par',fan:['fan'],switch:['sw','bulb'],three:['bulb','bulb','bulb'],fanlight:['fan','bulb'],dim:['res','dim'],bright:['big'],two:'two'};
  function medalSVG(id,on){const spec=MEDAL[id]||['bulb'],ink=on?'#1D1842':'#8C88A8',wire=on?'#E8A43A':'#B9B6CC';
    const bulb=(x,y,r=6,glow=on)=>`${glow?`<circle cx="${x}" cy="${y}" r="${r+5}" fill="rgba(255,226,61,.55)"/>`:''}<circle cx="${x}" cy="${y}" r="${r}" fill="${on?'#FFE36E':'#EDEDF5'}" stroke="${ink}" stroke-width="2"/>`;
    const bat=(x,y)=>`<rect x="${x-4}" y="${y-8}" width="8" height="16" rx="2" fill="${on?'#24C786':'#D6D4E2'}" stroke="${ink}" stroke-width="2"/><rect x="${x-2}" y="${y-11}" width="4" height="3" fill="${ink}"/>`;
    const part=(k,x,y)=>k==='bulb'?bulb(x,y):k==='dim'?bulb(x,y,5,false)+(on?`<circle cx="${x}" cy="${y}" r="4" fill="#FFE9A8"/>`:''):k==='big'?bulb(x,y,8)+(on?[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return`<line x1="${x+Math.cos(a)*11}" y1="${y+Math.sin(a)*11}" x2="${x+Math.cos(a)*15}" y2="${y+Math.sin(a)*15}" stroke="#FFB020" stroke-width="2.5" stroke-linecap="round"/>`}).join(''):''):
      k==='fan'?`<circle cx="${x}" cy="${y}" r="7" fill="${on?'#9AA6D6':'#E4E3EE'}" stroke="${ink}" stroke-width="2"/>${[0,1,2].map(i=>`<ellipse cx="${x}" cy="${y-3.5}" rx="2" ry="3.5" fill="${on?'#FFC83D':'#C9C6D8'}" transform="rotate(${i*120} ${x} ${y})"/>`).join('')}`:
      k==='sw'?`<rect x="${x-7}" y="${y-3}" width="14" height="6" fill="#fff"/><line x1="${x-6}" y1="${y}" x2="${x+5}" y2="${y-6}" stroke="${on?'#1FA463':ink}" stroke-width="2.5" stroke-linecap="round"/><circle cx="${x-6}" cy="${y}" r="2" fill="${ink}"/><circle cx="${x+6}" cy="${y}" r="2" fill="${ink}"/>`:
      k==='res'?`<rect x="${x-8}" y="${y-3}" width="16" height="6" fill="#fff"/><polyline points="${x-8},${y} ${x-6},${y-4} ${x-3},${y+4} ${x},${y-4} ${x+3},${y+4} ${x+6},${y-4} ${x+8},${y}" fill="none" stroke="${ink}" stroke-width="2"/>`:'';
    let body;const loop=`<rect x="9" y="10" width="30" height="28" rx="4" fill="none" stroke="${wire}" stroke-width="3"/>`;
    if(spec==='par')body=`<path d="M9 10H39V38H9Z M24 10V38" fill="none" stroke="${wire}" stroke-width="3"/>${bat(9,24)}${bulb(24,24,5)}${bulb(39,24,5)}`;
    else if(spec==='two')body=`${loop}${bat(9,24)}${bat(39,24)}${bulb(18,10,5)}${bulb(30,10,5)}`;
    else{const n=spec.length;body=loop+bat(9,24)+spec.map((k,i)=>part(k,9+30*(i+1)/(n+1),10)).join('')}
    return`<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">${body}</svg>`}
  let tool='wire',edges=new Map(),sel=null,NX=8,NY=6,sp=80,ox=0,oy=0,sol=null,frame=0,switchUsed=false,dots=[],tall=false;
  /* missions: the next one not yet done is shown on the board and said aloud; finished missions are kept between visits
     (learn.firsts), so a star comes once per mission */
  const doneP=learn.firsts('circuit.task'),done=new Set(TASKS.map(t=>t[0]).filter(id=>doneP.has(id)));let glow=0,litOnce=false;
  const mission=()=>TASKS.find(t=>!done.has(t[0]));
  const sayMission=(next)=>{const m=mission();if(m)say((next?'Next mission! ':'')+m[1]);else say('You finished every mission! Build anything you like.')};
  const ui=labShell(stage,{label:'Circuit board',top:`${chips('ct',[...Object.entries(KIND).map(([k,v])=>[k,v.i+' '+v.n]),['meter',IC('i-meter',28)+' Meter'],['erase',IC('i-erase',28)+' Erase']],'wire')}<span class="sep"></span><button class="pbtn small" id="csay" aria-label="Say the mission">${IC('i-say',28)}</button><button class="pbtn small" id="clr">${IC('i-clear',28)} Clear</button><button class="pbtn small" id="fix">${IC('i-fix',28)} Fix it</button>`,
    panel:`<div id="sel"></div><div class="fx"><span class="tag">Challenges</span><div id="tasks"></div></div>
      <div class="fx"><span class="tag">The big rule (Ohm's law)</span><div class="row">${V('V','#E8384F')} = ${V('I','#FF8A2B')} × ${V('R','#2F6FE0')}</div><div class="row note">voltage push = current flow × resistance</div></div>
      <div class="fx"><span class="tag">Power (how bright)</span><div class="row">${V('P','#9A5BFF')} = ${V('V','#E8384F')} × ${V('I','#FF8A2B')}</div></div>
      <div class="fx"><span class="tag">In a line (series)</span><div class="row">${V('R','#2F6FE0')} = ${V('R','#2F6FE0')}<sub>1</sub> + ${V('R','#2F6FE0')}<sub>2</sub></div><div class="row note">Side by side (parallel): ${frac(1,V('R','#2F6FE0'))} = ${frac(1,V('R','#2F6FE0')+'<sub>1</sub>')} + ${frac(1,V('R','#2F6FE0')+'<sub>2</sub>')}</div></div>`});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  /* The board never shrinks under parts already placed: a narrower screen squeezes the dots closer together instead
     (it used to renumber the dots, which silently rewired or broke the child's circuit). */
  function layout(){const W=dims.w,H=dims.h;let ux=0,uy=0;for(const k of edges.keys())for(const[x,y] of ends(k)){ux=Math.max(ux,x+1);uy=Math.max(uy,y+1)}
    NX=Math.max(clamp(Math.floor(W/95),5,10),ux);NY=Math.max(clamp(Math.floor(H/95),4,H>W*1.05?(W<520?4:5):7),uy);sp=Math.min(W/(NX+.3),H/(NY+.3));ox=(W-(NX-1)*sp)/2;const free=H-NY*sp;oy=sp*.5+free*(free>sp*1.4?.5:.5);tall=free>sp*1.4;buildTown()}
  const key=(x,y,d)=>`${x},${y},${d}`,ends=k=>{const[x,y,d]=k.split(',');return d==='h'?[[+x,+y],[+x+1,+y]]:[[+x,+y],[+x,+y+1]]};
  const nid=(x,y)=>y*NX+x;
  /* ---------- solver: modified nodal analysis with Norton batteries ---------- */
  /* node voltages for the board; `skip` is a part to treat as removed (used to test what depends on what) */
  function nodal(skip){const N=NX*NY,G=[...Array(N)].map(()=>new Float64Array(N)),I=new Float64Array(N);
    for(let i=0;i<N;i++)G[i][i]+=1e-7;
    const stamp=(a,b,gc)=>{G[a][a]+=gc;G[b][b]+=gc;G[a][b]-=gc;G[b][a]-=gc};
    for(const [k,c] of edges){if(k===skip)continue;const[[ax,ay],[bx,by]]=ends(k),a=nid(ax,ay),b=nid(bx,by);if(c.broken||(c.kind==='sw'&&!c.on))continue;
      if(c.kind==='bat'){const r=.15,gs=1/r,plus=c.flip?a:b,minus=c.flip?b:a;stamp(a,b,gs);I[plus]+=c.V*gs;I[minus]-=c.V*gs}else stamp(a,b,1/(c.R??KIND[c.kind].R))}
    // gaussian elimination with partial pivoting
    const M=G.map((r,i)=>[...r,I[i]]);for(let c=0;c<N;c++){let p=c;for(let r=c+1;r<N;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];const d=M[c][c];if(Math.abs(d)<1e-14)continue;
      for(let r=c+1;r<N;r++){const f=M[r][c]/d;if(!f)continue;for(let k=c;k<=N;k++)M[r][k]-=f*M[c][k]}}
    const Vn=new Float64Array(N);for(let r=N-1;r>=0;r--){let s=M[r][N];for(let k=r+1;k<N;k++)s-=M[r][k]*Vn[k];Vn[r]=Math.abs(M[r][r])<1e-14?0:s/M[r][r]}
    return Vn}
  const termsOf=k=>{const[[ax,ay],[bx,by]]=ends(k);return[nid(ax,ay),nid(bx,by)]};
  function solve(){const Vn=nodal(null);
    const st={bulbs:[],motors:[],bats:[]};
    for(const [k,c] of edges){const[a,b]=termsOf(k),dv=Vn[a]-Vn[b];
      if(c.broken||(c.kind==='sw'&&!c.on)){c.I=0;c.dV=dv;c.flowAB=0;if(c.kind==='bulb'){c.lit=false;st.bulbs.push(c)}continue}
      if(c.kind==='bat'){const plus=c.flip?a:b,minus=c.flip?b:a;c.I=(c.V-(Vn[plus]-Vn[minus]))/.15;c.dV=Vn[plus]-Vn[minus];c.flowAB=c.flip?-c.I:c.I;st.bats.push(c)}   // current flows minus→plus inside
      else{const R=c.R??KIND[c.kind].R;c.I=dv/R;c.dV=dv;c.flowAB=c.I}
      c.P=Math.abs(c.dV*c.I);if(c.kind==='bulb'){c.lit=c.P>.08;st.bulbs.push(c);if(c.P>14&&!c.broken){c.broken=true;c.lit=false;popBulb(k);pop(1.2);noise(.2,3000,1,.3);ui.hint('Pop! Too much power burned out the bulb. Use fewer batteries or add a resistor.',4500);return solve()}}
      if(c.kind==='motor')st.motors.push(c)}
    /* Series and parallel are about how the bulbs are wired, not just their numbers:
       parallel = both ends of the two bulbs are joined by plain wire (the same two junctions);
       series   = the same current goes through both, so taking either bulb out puts the other one out too. */
    const litK=[...edges].filter(([,c])=>c.kind==='bulb'&&c.lit).map(([k])=>k);
    const par=[...Array(NX*NY).keys()],find=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};
    for(const [k,c] of edges)if((c.kind==='wire'||c.kind==='sw'&&c.on)&&!c.broken){const[a,b]=termsOf(k);par[find(a)]=find(b)}
    const jn=k=>termsOf(k).map(find).sort((x,y)=>x-y).join(':');
    const currentIn=(k,V)=>{const[a,b]=termsOf(k),c=edges.get(k);return Math.abs((V[a]-V[b])/(c.R??KIND[c.kind].R))};
    st.par=false;st.series=false;
    for(let i=0;i<litK.length;i++)for(let j=i+1;j<litK.length;j++){const A=litK[i],B=litK[j];
      if(jn(A)===jn(B)){st.par=true;continue}
      if(!st.series&&Math.abs(Math.abs(edges.get(A).I)-Math.abs(edges.get(B).I))<.02&&currentIn(B,nodal(A))<.01&&currentIn(A,nodal(B))<.01)st.series=true}
    st.short=st.bats.some(b=>Math.abs(b.I)>4);st.switchUsed=switchUsed;const wasShort=sol&&sol.short;sol=st;if(st.short&&!wasShort)zapAll();townPower();
    const was=mission();TASKS.forEach(([id,,test])=>{if(!done.has(id)&&test(st)){done.add(id);const first=!doneP.has(id);doneP.add(id);learn.tried('circuit','think.plan',true,id);
      win(stage,null,null,'Mission done!',true,{star:first});glow=1;if(was&&id===was[0])g.later(()=>sayMission(true),1600);if(!mission())rewards.discover('circuit.all','⚡','Finished every circuit mission.')}});
    if(!litOnce&&st.bulbs.some(b=>b.lit)){litOnce=true;g.later(()=>say('The bulb lights up! The loop is complete.'),300)}drawTasks();showSel()}
  /* the challenge list is a shelf of medals: a gold medal with a ribbon for each mission won, the next one ringed */
  function drawTasks(){const m=mission();panel.querySelector('#tasks').innerHTML=`<div class="ct-medals">${TASKS.map(([id,t])=>{const won=done.has(id),cur=m&&m[0]===id;
      return`<div class="ct-medal ${won?'won':''} ${cur?'cur':''}" title="${t}" aria-label="${(won?'Won: ':cur?'Next: ':'')+t}"><span class="ct-mpic">${art.html('circuit',won?'medal':'medal-off',56)}<i>${medalSVG(id,won)}</i></span><span>${cur?IC('i-point',18)+' ':''}${t}</span></div>`}).join('')}</div>`}
  function showSel(){const el=panel.querySelector('#sel');const c=sel&&edges.get(sel);
    if(!c){el.innerHTML=`<div class="fx hot"><span class="tag">Meter</span><div class="row">Tap a part with the Meter to measure it.</div></div>`;return}
    const R=c.kind==='bat'?null:(c.R??KIND[c.kind].R),Iv=Math.abs(c.I||0),Vv=Math.abs(c.dV||0);
    patchPanel(el,`<div class="fx big hot"><span class="tag">${KIND[c.kind].n}${c.broken?' (burned out)':c.kind==='sw'?(c.on?' (closed)':' (open)'):''}</span>
      <div class="row">${V('V','#E8384F')} = <span class="num" style="color:#E8384F">${fmt(Vv,2)}</span> volts</div><div class="row">${V('I','#FF8A2B')} = <span class="num" style="color:#FF8A2B">${fmt(Iv,2)}</span> amps</div>
      ${R!=null&&c.kind!=='wire'&&c.kind!=='sw'?`<div class="row">${V('R','#2F6FE0')} = <span class="num" style="color:#2F6FE0">${fmt(R,1)}</span> ohms</div><div class="row note">check: ${fmt(Iv,2)} × ${fmt(R,1)} = ${fmt(Iv*R,2)} V</div>`:''}
      <div class="row">${V('P','#9A5BFF')} = ${fmt(Vv,2)} × ${fmt(Iv,2)} = <span class="num" style="color:#9A5BFF">${fmt(Vv*Iv,2)}</span> watts</div></div>
      ${c.kind==='bat'?`<div class="row note">Tap the battery again for more volts.</div>`:c.kind==='res'?`<div class="row note">Tap the resistor again to change its ohms.</div>`:''}`)}
  /* tap a selected battery or resistor again to step its value (no sliders) */
  const VSTEP=[1.5,3,4.5,6,9,12],RSTEP=[1,2,5,10,20,50];
  function bump(c,dir=1){const L=c.kind==='bat'?VSTEP:RSTEP,k=c.kind==='bat'?'V':'R';let i=L.findIndex(x=>x>=c[k]-1e-9);if(i<0)i=0;i=(i+dir+L.length)%L.length;c[k]=L[i];
    tone(c.kind==='bat'?300+i*90:700-i*80,.08,'triangle',.12);solve();ui.hint(c.kind==='bat'?`${c.V} volts`:`${c.R} ohms`,1200,true)}
  cv.addEventListener('wheel',e=>{const c=sel&&edges.get(sel);if(!c||(c.kind!=='bat'&&c.kind!=='res'))return;e.preventDefault();bump(c,e.deltaY<0?1:-1)},{passive:false});
  bindChips(ui.top,'ct',k=>{tool=k;ui.hint({wire:'Drag between dots to draw wires.',bat:'Drag between two dots. The + end is where you finish.',bulb:'Drag between two dots to place a bulb.',res:'Resistors slow the current down.',sw:'Place a switch, then tap it to flip it.',motor:'Place a fan. Current makes it spin!',meter:'Tap any part to measure it.',erase:'Tap a part to remove it.'}[k],2600)});
  stage.querySelector('#clr').addEventListener('click',()=>{fixMode=null;edges.clear();sel=null;solve();tone(400,.08,'triangle')});
  /* ---------- input ---------- */
  const nodeAt=(x,y)=>{const i=Math.round((x-ox)/sp),j=Math.round((y-oy)/sp);if(i<0||j<0||i>=NX||j>=NY)return null;return Math.hypot(x-(ox+i*sp),y-(oy+j*sp))<sp*.32?[i,j]:null};
  const edgeAt=(x,y)=>{let best=null,bd=sp*.3;for(const k of edges.keys()){const[[ax,ay],[bx,by]]=ends(k),mx=ox+(ax+bx)/2*sp,my=oy+(ay+by)/2*sp,d=Math.hypot(x-mx,y-my);if(d<bd){bd=d;best=k}}return best};
  function place(a,b){if(!KIND[tool])return;learn.played('circuit','think.cause');const dx=b[0]-a[0],dy=b[1]-a[1];if(Math.abs(dx)+Math.abs(dy)!==1)return;const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),k=key(x,y,dx?'h':'v');
    const c={kind:tool};life(c).sq.kick(.34);if(tool==='bat'){c.V=3;c.flip=(dx<0||dy<0)}if(tool==='res')c.R=10;if(tool==='sw')c.on=true;edges.set(k,c);if(tool!=='wire'){sel=k}tone(tool==='wire'?300:500,.06,'triangle');solve()}
  const touch=fingers(cv,{/* the tool stays with the finger that started the stroke (two children, one screen) */
    keep:{get:()=>tool,set:v=>{tool=v}},down(f){const n=nodeAt(f.x,f.y),e=edgeAt(f.x,f.y);f.data.n=n;idle=0;if(tool!=='erase'&&grabPet(f)){f.data.n=null;return}if(n)wireCol=(wireCol+1)%WIRES.length;
      if(tool==='erase'){if(e){edges.delete(e);if(sel===e)sel=null;noise(.15,1500,1,.1);solve()}return}
      if(!n&&!e){poke(f.x,f.y);return}
      if(tool==='meter'||(!n&&e)){if(e){const c=edges.get(e);pokePart(e,c);if(tool!=='meter'&&c.kind!=='wire'){f.data.lift=e;f.data.on=c.on;f.data.su=switchUsed}if(e===sel&&(c.kind==='bat'||c.kind==='res')){bump(c);return}if(c.kind==='sw'&&tool!=='meter'){c.on=!c.on;tone(c.on?900:500,.06,'square',.06);const before=sol&&sol.bulbs.some(b=>b.lit);solve();const after=sol.bulbs.some(b=>b.lit);if(before!==after)switchUsed=true;solve()}
        sel=e;showSel();tone(700,.05,'sine')}return}},
    move(f){idle=0;if(f.data.pet){f.data.pet.x=f.x;f.data.pet.y=f.y;return}
      /* a part can be picked up and put down somewhere else on the board */
      if(f.data.lift&&!f.data.carry&&Math.hypot(f.x-f.sx,f.y-f.sy)>16){const c=edges.get(f.data.lift);if(c){if(c.kind==='sw'){c.on=f.data.on;switchUsed=f.data.su}f.data.carry=c;edges.delete(f.data.lift);if(sel===f.data.lift)sel=null;tone(500,.09,'triangle',.1,0,900);solve()}else f.data.lift=null}
      if(f.data.carry)return;
      if(tool==='erase'){const e=edgeAt(f.x,f.y);if(e){edges.delete(e);if(sel===e)sel=null;solve()}return}if(!f.data.n)return;const n=nodeAt(f.x,f.y);if(n&&(n[0]!==f.data.n[0]||n[1]!==f.data.n[1])){place(f.data.n,n);f.data.moved=true;pends.delete(sideOf(f));f.data.n=tool==='wire'?n:null}},
    /* tap one dot, then a dot next to it: places the part without dragging */
    up(f){if(f.data.pet){dropPet(f.data.pet);return}
      if(f.data.carry){const c=f.data.carry,k=slotAt(f.x,f.y,true)||f.data.lift;edges.set(k,c);f.data.carry=null;life(c).sq.kick(.3);thud();puff(f.x,f.y,'spark',4);solve();return}
      if(tool==='erase'||tool==='meter'||f.data.moved||!f.data.n)return;const n=f.data.n;
      /* only the waiting dot on this finger's own half: a tap never finishes the other child's part */
      const sd=sideOf(f),was=pends.get(sd);if(was&&Math.abs(was[0]-n[0])+Math.abs(was[1]-n[1])===1){place(was,n);pends.delete(sd);return}
      if(was&&was[0]===n[0]&&was[1]===n[1])pends.delete(sd);else{pends.set(sd,n);tone(880,.05,'sine',.08)}}});
  /* ---------- the tin toy town (art-src/circuit): scenery is baked once, everything alive is drawn over it ---------- */
  const pic=(n,x,y,w,o)=>art.draw(ctx,'circuit',n,x,y,w,o),calm=calmMotion(),fx=art.puffs(160),TAU=Math.PI*2;
  const WIRES=[['#d5322b','#ffb09a'],['#1f9d90','#a4f2dd'],['#ee8426','#ffdc9c'],['#4d9ad6','#d3f0ff'],['#f0b323','#fff3b8']];let wireCol=0,idle=0,shake=0,fing=null,tune=0;
  const puff=(x,y,name,n=1,o={})=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=n>1?1+Math.random()*2.2:0;fx.add({key:'circuit',name,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(n>1?1:.9),g:name==='spark'?.06:-.004,life:42,size:16,rot:name==='spark'?a:0,vr:name==='spark'?.08:0,...o})}};
  /* what makes each part a character: who the lamp person is, which wind toy a fan became, wire colour, springs.
     Kept beside the part, never saved, so the same circuit wakes up with other people next time */
  const LIFE=new WeakMap(),folk=shuffle(['l1','l2','l3','l4']),toys=['fan',...shuffle(['mg','mb'])];let nFolk=0,nToy=0;
  function life(c){let l=LIFE.get(c);if(!l){l={sq:art.spring(.2,.8),who:'',toy:'',col:wireCol,wow:0,push:0,ph:0,rot:Math.random()*6,off:rint(0,500)};if(c.kind==='bulb')l.who=folk[nFolk++%4];if(c.kind==='motor')l.toy=toys[nToy++%3];LIFE.set(c,l)}return l}
  const mid=k=>{const[[ax,ay],[bx,by]]=ends(k);return[ox+(ax+bx)/2*sp,oy+(ay+by)/2*sp,ax===bx]};
  function slotAt(x,y,free){let best=null,bd=sp*.5;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)for(const d of ['h','v']){if(d==='h'?i>=NX-1:j>=NY-1)continue;const k=key(i,j,d),[mx,my]=mid(k),q=Math.hypot(x-mx,y-my);if(q<bd&&!(free&&edges.has(k)&&edges.get(k).kind!=='wire')){bd=q;best=k}}return best}
  /* one town per visit: which houses stand where, the colour of the evening */
  const SIZE={a:[210,430],b:[262,370],c:[190,560],d:[252,430],e:[154,380]},row=[...shuffle(['a','b','c','d','e']),...shuffle(['a','b','c','d','e']),...shuffle(['a','b','c','d','e'])];
  for(let i=1;i<row.length;i++)if(row[i]===row[i-1]){const j=(i+2)%row.length;[row[i],row[j]]=[row[j],row[i]]}
  const EVE=pick([null,'rgba(30,40,130,.2)','rgba(220,50,110,.12)','rgba(255,150,60,.1)']);
  const T={hs:[],hy:0,k:.4,robot:{sq:art.spring(.16,.84),zap:0,wind:0,arm:0,key:0,hop:0},bird:{sq:art.spring(.16,.84),zap:0,sing:0},moon:{sq:art.spring(),on:0},zep:{x:Math.random(),sq:art.spring(),v:0},wheel:{a:Math.random()*6,v:0,r:90,x:0,y:0},train:{x:Math.random()*.6,v:.6,sq:art.spring(),toot:0},posts:[],flow:0,lit:0,spin:0,run:0};
  const M={x:.5,d:1,v:0,y:0,run:0,sq:art.spring()},FL=Array.from({length:14},(_,i)=>({c:pick(['fl-a','fl-b','fl-c']),u:(i+.5+Math.random()*.5)/14,h:.8+Math.random()*.4,sq:art.spring(.1,.9),x:0,y:0,w:0}));
  const PETS=[{n:'cat',x:0,y:0,w:.8,sq:art.spring(),mood:0,on:null},{n:'ck',x:0,y:0,w:.58,sq:art.spring(),mood:0,on:null,flip:false}];
  const skyC=document.createElement('canvas'),front=document.createElement('canvas'),img={};
  for(const n of ['sky','square']){img[n]=new Image();img[n].addEventListener('load',()=>bake());img[n].src=`games/circuit/art/bg-${n}.webp`}
  function buildTown(){const W=dims.w,H=dims.h;if(W<10||H<10)return;
    const hy=T.hy=Math.round(tall?oy+sp*.3:H*.5),k=T.k=hy/545,old=T.hs;T.hs=[];const wr=T.wheel.r=Math.min(hy*.46,W*.2);T.wheel.x=W*(tall?.74:.665);T.wheel.y=hy-wr*1.16;
    let x=-26*k*2,i=0;while(x<W+10&&i<row.length){const n=row[i],[w,h]=SIZE[n];if(x+w*k*.6>T.wheel.x-wr*.86&&x<T.wheel.x+wr*.8){x=T.wheel.x+wr*.8}T.hs.push(Object.assign(old[i]||{lv:0,tg:0,sq:art.spring(.2,.8),peek:0},{n,x:x+w*k/2,w:w*k,h:h*k,i}));x+=w*k+3;i++}
    const last=oy+(NY-1)*sp,L=ox-sp*.3;
    if(tall){const h=Math.min(H-44-last-sp*.12,H*.3,W*.5);T.robot.w=h*340/490;T.robot.x=Math.max(T.robot.w*.62,W*.17);T.bird.w=h*.92*370/470;T.bird.x=W-Math.max(T.bird.w*.55,W*.17);T.robot.y=T.bird.y=H-44}
    else{const w=clamp(L*1.06,58,H*.36);T.robot.w=w;T.robot.x=Math.max(w*.56,L*.5);T.bird.w=w*1.04;T.bird.x=W-Math.max(w*.52,L*.5);T.robot.y=T.bird.y=H-14}
    T.posts=(tall?[.03,.97]:[ox-sp*.42,W-ox+sp*.42].map(v=>v/W)).map(v=>v*W);
    M.y=tall?last+sp*.5:oy+(NY-1.5)*sp+sp*.28;FL.forEach(f=>{f.w=clamp(sp*.4,24,44)*f.h;f.x=f.u*W;f.y=H+4;f.off=Math.abs(f.x-W/2)<Math.min(W*.5,190)||!tall&&(f.x<T.robot.x+T.robot.w*.6||f.x>T.bird.x-T.bird.w*.6)});
    const roof=T.hs.filter(h=>h.x>40&&h.x<W-40&&Math.abs(h.x-moonAt()[0])>k*230);PETS.forEach((p,q)=>{if(p.moved){p.x=Math.min(p.x,W-20);p.y=Math.min(p.y,H-20);return}const h=q?roof.filter(o=>o.n!=='c'&&Math.abs(o.x-PETS[0].x)>sp*1.1)[0]:roof.filter(o=>o.n==='b').pop()||roof[0]||T.hs[0];if(h){p.x=h.x+(q?0:-h.w*.12);p.y=hy-h.h+(h.n==='b'?h.h*.11-petH(p)*.46:-petH(p)*.4)}else{p.x=T.robot.x;p.y=T.robot.y-T.robot.w*1.44-petH(p)*.32}});
    bake()}
  const petH=p=>p.w*sp*(p.n==='cat'?.95:.88);
  function cover(c,im,x,y,w,h,ay=1){if(!im.naturalWidth)return;const s=Math.max(w/im.naturalWidth,h/im.naturalHeight),sw=w/s,sh=h/s;c.drawImage(im,(im.naturalWidth-sw)/2,(im.naturalHeight-sh)*ay,sw,sh,x,y,w,h)}
  function bake(){const W=dims.w,H=dims.h,d=dims.d;if(!T.hy)return;for(const c of [skyC,front]){c.width=Math.max(1,Math.round(W*d));c.height=Math.max(1,Math.round(H*d));c.getContext('2d').setTransform(d,0,0,d,0,0)}
    let c=skyC.getContext('2d');c.fillStyle='#2d3f8e';c.fillRect(0,0,W,H);cover(c,img.sky,0,0,W,T.hy+30);if(EVE){c.fillStyle=EVE;c.fillRect(0,0,W,T.hy+30)}
    c=front.getContext('2d');const p=(n,x,y,w,o)=>art.draw(c,'circuit',n,x,y,w,o);
    p('wheel-leg',T.wheel.x,T.hy+3,T.wheel.r*1.3,{ay:1,h:T.wheel.r*1.24});
    for(const h of T.hs)p('h-'+h.n,h.x,T.hy+3,h.w,{ay:1,h:h.h});
    c.globalCompositeOperation='source-atop';c.fillStyle='rgba(18,26,92,.3)';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
    c.fillStyle='#25386f';c.fillRect(0,T.hy,W,H-T.hy);if(img.square.naturalWidth){const s=Math.max(W/1600,.72,(H-T.hy)/900);c.drawImage(img.square,(W-1600*s)/2,T.hy-2,1600*s,900*s)}
    /* rails for the town train */c.fillStyle='rgba(8,10,34,.5)';c.fillRect(0,T.hy+18*T.k*2,W,5);
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)p('peg',ox+i*sp,oy+j*sp,clamp(sp*.31,18,34))}
  /* what the town feels: called after every solve */
  let near=new Map();
  function townPower(){let flow=0,lit=0,spin=0;const at=new Map();near=new Map();
    for(const[k,c]of edges){const I=Math.abs(c.I||0);if(c.kind!=='bat')flow=Math.max(flow,I);if(c.kind==='motor')spin+=I;for(const n of termsOf(k))(at.get(n)||at.set(n,[]).get(n)).push([k,c]);
      if(c.kind==='bulb'){const l=life(c);if(c.lit){lit++;if(!l.was)wake(k,c)}l.was=c.lit}}
    for(const[k,c]of edges)if(c.kind==='bulb'){const o={wind:0,pal:null,music:false};for(const n of termsOf(k))for(const[k2,c2]of at.get(n))if(c2!==c){if(c2.kind==='motor'&&Math.abs(c2.I||0)>.15)o.wind=(mid(k)[0]-mid(k2)[0]||.01)<0?-1:1;if(c2.kind==='bulb'&&c2.lit&&c.lit)o.pal=k2}near.set(c,o)}
    T.flow=flow;T.lit=lit;T.spin=spin;const on=Math.min(T.hs.length,Math.ceil(lit*2.2)+(spin>.1?1:0)),ord=T.hs.map((h,i)=>i).sort((a,b)=>(a*7+3)%T.hs.length-(b*7+3)%T.hs.length);T.hs.forEach(h=>h.tg=0);ord.slice(0,on).forEach(i=>T.hs[i].tg=1)}
  const fly=[];
  function wake(k,c){const[x,y]=mid(k),l=life(c);l.sq.kick(.35);l.wow=26;puff(x,y-sp*.3,'spark',calm?2:7,{size:sp*.2});plink(1);T.hs.filter(h=>h.tg<1&&h.lv<.2).slice(0,3).forEach((h,i)=>fly.push({x,y:y-sp*.3,h,t:-i*6}))}
  function popBulb(k){const[x,y]=mid(k);puff(x,y-sp*.3,'smoke',5,{size:sp*.3,life:60});puff(x,y-sp*.3,'spark',8,{size:sp*.24})}
  /* a short circuit: the whole town jumps and its hair stands on end */
  function zapAll(){T.robot.zap=T.bird.zap=80;T.robot.sq.kick(.3);T.bird.sq.kick(.3);if(!calm)shake=14;for(const c of edges.values()){const l=life(c);l.sq.kick(.25+Math.random()*.2);l.wow=50}for(const p of PETS){p.mood=70;p.sq.kick(.4)}for(const h of T.hs)h.sq.kick(.06+Math.random()*.08);noise(.25,2400,2,.14);tone(160,.3,'square',.09,0,60)}
  function pokePart(k,c){const l=life(c),[x,y]=mid(k);l.sq.kick(.26);l.wow=c.kind==='bulb'?46:26;
    if(c.kind==='bulb'&&!c.lit&&!c.broken)tone(520,.12,'sine',.08,0,760);else if(c.kind==='bulb'){tone(880,.1,'triangle',.08);puff(x,y-sp*.5,'heart',1,{size:sp*.22})}
    if(c.kind==='motor'){l.push=.9;whoosh()}if(c.kind==='res')squish();if(c.kind==='bat')puff(x,y,'spark',3)}
  function grabPet(f){for(const p of PETS){const y=p.y;if(Math.hypot(f.x-p.x,f.y-y)<p.w*sp*.5&&(p.moved||!nodeAt(f.x,f.y)&&!edgeAt(f.x,f.y))&&!p.held){p.held=true;p.on=null;p.moved=true;p.x=f.x;p.y=f.y;p.sq.kick(.35);f.data.pet=p;p.n==='cat'?tone(620,.22,'triangle',.1,0,420):tone(1500,.1,'sine',.09,0,2100);return true}}return false}
  function dropPet(p){p.held=false;p.sq.kick(.4);thud();const e=edgeAt(p.x,p.y+petH(p)*.35)||edgeAt(p.x,p.y);if(e){p.on=e;p.t=0;
      if(p.n==='ck'&&edges.get(e).kind==='bulb')tone(1700,.05,'sine',.08)}
    else if(Math.abs(p.x-T.robot.x)<T.robot.w*.5&&p.y<T.robot.y-T.robot.w*.8&&p.y>T.robot.y-T.robot.w*1.9){p.x=T.robot.x;p.y=T.robot.y-T.robot.w*1.44-petH(p)*.32;T.robot.wind=90;T.robot.sq.kick(.3);chime(3)}
    p.y=clamp(p.y,petH(p)*.5,dims.h-petH(p)*.5)}
  /* a finger on the scenery */
  function poke(x,y){const R=T.robot,B=T.bird,W=dims.w,hit=(o,h)=>Math.abs(x-o.x)<o.w*.5&&y<o.y&&y>o.y-h;fing={x,y,t:90};
    if(hit(R,R.w*1.44)){R.sq.kick(.3);R.wind=110;[440,554,659,440].forEach((f,i)=>tone(f,.07,'square',.06,i*.09));return}
    if(hit(B,B.w*1.27)){B.sq.kick(.3);B.sing=80;[1200,1500,1350,1800].forEach((f,i)=>tone(f,.1,'sine',.09,i*.1,f*1.2));puff(B.x-B.w*.4,B.y-B.w*.95,'note',1,{vx:-.8,size:sp*.26,life:80});return}
    if(Math.hypot(x-M.px,y-M.y+sp*.15)<sp*.36){M.run=150;M.d=x<M.px?1:-1;M.sq.kick(.3);tone(2100,.09,'sine',.08);tone(2500,.09,'sine',.07,.1);return}
    const fl=FL.find(f=>!f.off&&Math.abs(x-f.x)<f.w*.6&&y>f.y-f.w*1.8);if(fl){fl.sq.kick(.18);chime(rint(3,8));puff(fl.x,fl.y-fl.w*1.3,'spark',4,{size:sp*.14});return}
    const t=T.train,tx=trainX();if(Math.abs(y-T.hy+20)<60*T.k*2.4&&x>tx-T.k*640&&x<tx+T.k*170){t.v=4;t.toot=40;t.sq.kick(.25);tone(740,.35,'triangle',.12);tone(587,.35,'triangle',.1);puff(tx+T.k*110,T.hy-T.k*190,'smoke',3,{size:sp*.3,life:70});return}
    const h=[...T.hs].reverse().find(h=>Math.abs(x-h.x)<h.w*.5&&y<T.hy+4&&y>T.hy-h.h);
    if(h){h.sq.kick(.11);h.peek=130;if(h.n==='c'){tone(262,.9,'sine',.16);tone(524,.6,'sine',.05);T.bong=60}else chime(h.i%8);if(h.n==='a')puff(h.x+h.w*.25,T.hy-h.h*.9,'smoke',2,{size:sp*.24,life:70});puff(x,y,'spark',3,{size:sp*.14});return}
    const w=T.wheel;if(Math.hypot(x-w.x,y-w.y)<w.r*1.2){w.v=.05;[523,659,784,1047].forEach((f,i)=>tone(f,.14,'triangle',.07,i*.08));return}
    if(Math.hypot(x-moonAt()[0],y-moonAt()[1])<T.k*130){T.moon.sq.kick(.3);T.moon.on=140;chime(6);puff(x,y,'spark',5,{size:sp*.16});return}
    if(Math.hypot(x-zepAt()[0],y-zepAt()[1])<T.k*170){T.zep.sq.kick(.35);T.zep.v=.004;boing();puff(x,y,'heart',2,{size:sp*.2});return}
    if(y>T.hy){tone(180+Math.random()*60,.06,'triangle',.07);puff(x,y,'spark',2,{size:sp*.12,life:22})}else puff(x,y,'spark',4,{size:sp*.14})}
  const moonAt=()=>[dims.w*(tall?.2:.255),T.hy*(tall?.24:.2)],zepAt=()=>[(T.zep.x*1.4-.2)*dims.w,T.hy*.16+Math.sin(frame*.013)*5],trainX=()=>T.train.x*(dims.w+T.k*1100)-T.k*120;
  /* where everybody looks: the newest finger, else something moving */
  function gaze(x,y,r){let t=null;for(const f of touch.values())t=f;if(t)fing={x:t.x,y:t.y,t:60};const q=fing&&fing.t>0?fing:{x:trainX(),y:T.hy};const a=Math.atan2(q.y-y,q.x-x),d=Math.min(1,Math.hypot(q.x-x,q.y-y)/90);return[Math.cos(a)*r*d,Math.sin(a)*r*d]}
  function drawTown(){const W=dims.w,H=dims.h,k=T.k,hy=T.hy,go=calm?.3:1;
    ctx.drawImage(skyC,0,0,W,H);
    /* moon and airship */const[mx,my]=moonAt(),M=T.moon;M.on=Math.max(0,M.on-1);const mq=M.sq.step();pic('halo',mx,my,k*(M.on||T.lit?420:260),{alpha:M.on||T.lit?.8:.4});pic(M.on||T.lit||frame%420<12?'moon-on':'moon',mx,my+Math.sin(frame*.02)*3,k*210,{rot:Math.sin(frame*.015)*.06,sx:1+mq,sy:1-mq});
    const Z=T.zep;Z.v=Math.max(0,Z.v-.00004);Z.x=(Z.x+(.00028+Z.v)*go)%1;const zq=Z.sq.step(),[zx,zy]=zepAt();pic('zep',zx,zy,k*300,{flip:true,rot:Math.sin(frame*.02)*.04,sx:1+zq,sy:1-zq});
    /* big wheel */const w=T.wheel;w.v+=((.0022+Math.min(.03,T.flow*.012))*go-w.v)*.02;w.a+=w.v;pic('wheel',w.x,w.y,w.r*2.1,{rot:w.a});for(let i=0;i<8;i++){const a=w.a+i*TAU/8;pic('gon-'+'abcd'[i%4],w.x+Math.cos(a)*w.r*.92,w.y+Math.sin(a)*w.r*.92,w.r*.44,{ay:.06,rot:Math.sin(frame*.05+i)*.1})}
    ctx.drawImage(front,0,0,W,H);
    for(const h of T.hs){h.peek=Math.max(0,h.peek-1);const tg=h.tg||h.peek>0?1:0;h.lv+=(tg-h.lv)*.08;const q=h.sq.step();if(h.lv>.02||Math.abs(q)>.004){pic('h-'+h.n,h.x,hy+3,h.w,{ay:1,h:h.h,sx:1+q*.6,sy:1-q,alpha:Math.max(h.lv,Math.abs(q)>.004?1:0)});if(h.lv>.02)pic('h-'+h.n+'-on',h.x,hy+3,h.w,{ay:1,h:h.h,sx:1+q*.6,sy:1-q,alpha:h.lv*(.9+Math.sin(frame*.05+h.i*2)*.1)})}
      if(h.n==='c'){const cx=h.x,cy=hy+3-h.h*(1-206/560);ctx.strokeStyle='#131838';ctx.lineCap='round';T.bong=Math.max(0,(T.bong||0)-1);const ta=frame*(.003+T.flow*.02)+(T.bong?frame*.2:0);for(const[l,lw,a]of[[24,5,ta/12],[32,3.5,ta]]){ctx.lineWidth=lw*k;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.sin(a)*l*k,cy-Math.cos(a)*l*k);ctx.stroke()}}}
    /* street lamps */for(const x of T.posts){const on=T.flow>.05;if(on)pic('halo',x,hy+k*40-k*300*.82,k*330,{alpha:.75});pic(on?'post-on':'post-off',x,hy+k*40,k*112,{ay:1})}
    /* the train always putters round; current makes it race */const t=T.train;t.v+=((.7+Math.min(3.4,T.flow*2.6))*go-t.v)*.02;t.x+=t.v/(W+k*1100);if(t.x>1){t.x=0}t.toot=Math.max(0,t.toot-1);const tx=trainX(),tq=t.sq.step(),jog=Math.abs(Math.sin(tx*.09))*1.6;
    [['tr-w2',-440,200],['tr-w1',-218,200],['tr-eng',0,270]].forEach(([n,dx,wd],i)=>pic(n,tx+dx*k*.94,hy+k*46-(i%2?jog:1.6-jog),wd*k,{ay:1,sx:1+tq*.5,sy:1-tq}));const[gx,gy]=[tx+k*62,hy-k*50];pic('tr-face',gx,gy,k*50);if(frame%Math.max(16,Math.round(60-t.v*12))===0)puff(tx+k*84,hy-k*150,'smoke',1,{vx:-t.v*.3,size:k*44,grow:.25,life:60,alpha:.7})}
  function drawFolk(){const go=calm?.3:1,R=T.robot,k=R.w/340,awake=T.flow>.02,party=T.lit>0;
    for(const o of [R,T.bird])o.zap=Math.max(0,o.zap-1);R.wind=Math.max(0,R.wind-1);
    {const q=R.sq.step(),dance=R.zap?0:party||R.wind,hop=dance?Math.abs(Math.sin(frame*.09*go))*10*k*2:0,rot=(R.zap?Math.sin(frame*1.3)*.03:dance?Math.sin(frame*.09*go)*.05:Math.sin(frame*.025)*.012),face=R.zap?'ro-zap':dance?'ro-happy':(idle>1500&&!awake)?'ro-sleep':'ro-idle';
      R.key+=(R.wind?.3:awake?.08:.01)*go;R.nd=lerp(R.nd||0,clamp(T.flow/1.6,0,1),.06);
      ctx.save();ctx.translate(R.x,R.y-hop);ctx.rotate(rot);ctx.scale(k*(1+q*.7),k*(1-q));
      pic('key',104,-215,100,{ax:.5,ay:1,rot:Math.PI/2,sx:Math.cos(R.key)});
      const up=dance?2.5+Math.sin(frame*.2*go)*.35:R.zap?2.2+Math.sin(frame)*.2:face==='ro-sleep'?.05:.16+Math.sin(frame*.03)*.06,pt=!dance&&!R.zap&&face!=='ro-sleep'&&!awake?1.75+Math.sin(frame*.07)*.12:up;
      pic(face,0,0,340,{ay:1});
      pic('ro-arm',-106,-246,84,{ay:.16,rot:up});pic('ro-arm',106,-246,84,{ay:.16,rot:-(tall?up:pt)});
      if(face==='ro-idle'||face==='ro-happy'){const bl=frame%230<7;if(!bl){const[a,b]=gaze(R.x,R.y-R.w*1.1,9);for(const ex of [-44,44])pic('pup',ex+a,-384+b,30)}else for(const ex of [-44,44]){ctx.fillStyle='#8ccbf2';ctx.beginPath();ctx.arc(ex,-384,23,0,7);ctx.fill();ctx.fillStyle='#131838';ctx.fillRect(ex-22,-386,44,5)}}
      const na=(R.nd-.5)*2.2;ctx.strokeStyle='#d5322b';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-170);ctx.lineTo(Math.sin(na)*42,-170-Math.cos(na)*42);ctx.stroke();ctx.fillStyle='#131838';ctx.beginPath();ctx.arc(0,-170,7,0,7);ctx.fill();
      if(dance||R.zap)pic('halo',0,-476,120);ctx.restore()}
    const B=T.bird,b=B.w/370;B.sing=Math.max(0,B.sing-1);{const q=B.sq.step(),sing=(party||B.sing)&&!B.zap,beak=sing&&(frame>>4)%3!==0,sl=!awake&&!sing&&!B.zap&&!(fing&&fing.t>0&&Math.hypot(fing.x-B.x,fing.y-B.y)<B.w*1.6),hop=B.zap?Math.abs(Math.sin(frame*.5))*8:sing?Math.abs(Math.sin(frame*.12*go))*5:0,br=1+Math.sin(frame*.04)*.012;
      ctx.save();ctx.translate(B.x,B.y-hop);ctx.rotate((sing?Math.sin(frame*.12*go)*.05:Math.sin(frame*.02)*.015)+(B.zap?Math.sin(frame*1.4)*.04:0));ctx.scale(b*(1+q*.7),b*(1-q)*br);pic(sl?'bi-sleep':beak||B.zap?'bi-sing':'bi-idle',0,0,370,{ay:1});
      if(!sl){const[a,c]=gaze(B.x,B.y-B.w*.9,8);if(frame%190>6)pic('pup',-57+a,-332+c,B.zap?20:30);else{ctx.fillStyle='#46c2ac';ctx.beginPath();ctx.arc(-57,-332,23,0,7);ctx.fill();ctx.fillStyle='#131838';ctx.fillRect(-79,-334,44,5)}}ctx.restore();
      if(sing&&frame%46===0)puff(B.x-B.w*.44,B.y-B.w*.9,'note',1,{vx:-.7-Math.random()*.5,size:sp*.24,life:90});if(sl&&frame%110===0)puff(B.x-B.w*.2,B.y-B.w*1.15,'zed',1,{vx:-.25,vy:-.5,size:sp*.15,life:90})}
    if(frame%8===0&&T.robot.zap)puff(R.x+(Math.random()-.5)*R.w,R.y-R.w*(.4+Math.random()),'spark',1,{size:sp*.2,life:20})}
  /* a wind-up mouse on errands across the square; the cat watches it, pounces when it stands down there with it */
  function drawMouse(){const W=dims.w,cat=PETS[0],w=sp*.5;M.run=Math.max(0,M.run-1);const near=cat.moved&&!cat.held&&!cat.on&&Math.abs(cat.y-M.y)<sp*1.2&&Math.abs(cat.x-M.x*W)<sp*1.6;
    if(near&&!M.run){M.run=120;M.d=cat.x<M.x*W?1:-1;cat.sq.kick(.35);cat.flip=cat.x>M.x*W;cat.vx=(M.d)*3.4;cat.vy=-5;tone(1800,.12,'sine',.07,0,2600)}
    const go=(frame%500<330||M.run)?1:0;M.v=lerp(M.v,go*(M.run?4.2:1.1)*(calm?.4:1),.08);M.x+=M.d*M.v/W;if(M.x>.88)M.d=-1;if(M.x<.12)M.d=1;const q=M.sq.step(),x=M.x*W;M.px=x;pic('mouse',x,M.y-Math.abs(Math.sin(frame*.3))*M.v*.7,w,{ay:1,flip:M.d>0,sx:1+q,sy:1-q});pic('key',x-M.d*w*.02,M.y-w*.52,w*.34,{ay:.9,sx:Math.cos(frame*.15*(M.v+.05))})}
  function drawFlowers(){for(const f of FL){if(f.off)continue;const q=f.sq.step();pic(f.c,f.x,f.y,f.w,{ay:1,rot:q+Math.sin(frame*.03+f.u*30)*.07})}}
  function drawPets(){for(const p of PETS){const q=p.sq.step(),cat=p.n==='cat';p.mood=Math.max(0,p.mood-1);let n=p.mood?(cat?'cat-zap':'ck-zap'):cat?'cat':'ck-sit',rot=0;
      if(p.held){n=cat?(p.mood?'cat-zap':'cat'):(frame>>3)%2?'ck-up':'ck-sit';rot=Math.sin(frame*.25)*.18}
      else if(p.on){const c=edges.get(p.on);if(!c)p.on=null;else{const[x,y,v]=mid(p.on),I=Math.abs(c.I||0),l=life(c);p.t++;p.x=x;p.y=y-petH(p)*.45-(c.kind==='bulb'?sp*(v?.44:.6):c.kind==='motor'?sp*.44:c.kind==='res'?sp*.24:sp*.12);
          if(c.kind==='bulb'&&c.lit){if(!p.mood)n=cat?'cat-purr':(frame>>5)%2?'ck-up':'ck-sit';rot=Math.sin(frame*.08)*.06;if(frame%70===0){puff(p.x,p.y-petH(p)*.4,'heart',1,{size:sp*.2,life:70});if(cat)tone(98,.3,'sine',.05,0,88)}}
          else if(c.kind==='bulb'&&!c.broken){/* tap tap: wake up! */if(!cat&&p.t%90<24){rot=-.3*Math.abs(Math.sin(p.t*.5));if(p.t%90===8){tone(1500,.03,'square',.05);l.wow=40;l.sq.kick(.08)}}}
          else if(c.kind==='motor'&&I>.1||c.kind==='motor'&&l.push>.05){rot=l.rot*1;p.y-=sp*.06;p.dz=40}
          else if((c.kind==='bat'||c.kind==='wire')&&I>.03){/* it tickles: hop off */p.on=null;p.mood=50;p.sq.kick(.5);p.vy=-7;p.vx=(Math.random()-.5)*5;tone(1900,.12,'square',.05,0,500);puff(p.x,p.y+petH(p)*.4,'spark',6,{size:sp*.22})}}}
      else if(p.vy!=null){p.x=clamp(p.x+p.vx,24,dims.w-24);p.y+=p.vy;p.vy+=.45;if(p.vy>7){p.vy=null;p.y=clamp(p.y,petH(p)*.5,dims.h-petH(p)*.6);p.sq.kick(.3)}}
      else{rot=Math.sin(frame*.03+(cat?0:2))*.04;if(!cat&&frame%260<10)n='ck-up';if(!cat&&frame%260===0){p.sq.kick(.2);p.flip=!p.flip}if(cat&&!p.mood&&frame%330<60)n='cat-purr'}
      const w=p.w*sp;pic(n,p.x,p.y+petH(p)*.5,w,{ay:1,rot,flip:!!p.flip,sx:1+q*.7,sy:1-q})}}
  /* ---------- parts ---------- */
  function cable(x1,y1,x2,y2,col,I,dead){const[a,b]=WIRES[col%WIRES.length],w=clamp(sp*.105,6,12);ctx.lineCap='round';const ln=(c,lw,o=0)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x1+o,y1+o);ctx.lineTo(x2+o,y2+o);ctx.stroke()};
    ctx.globalAlpha=.4;ln('#060920',w+5,3);ctx.globalAlpha=1;if(I>.01){ctx.globalAlpha=clamp(.25+I*.3,.25,.62);ln('#ffdf6a',w+10+clamp(I*7,0,12)+Math.sin(frame*.15+x1*.05)*2);ctx.globalAlpha=1}ln('#131838',w+5);ln(a,w);ln(b,w*.28,-w*.22)}
  function drawPart(k,c,ghost){const[[ax,ay],[bx,by]]=ghost?[[0,0],[1,0]]:ends(k),x1=ghost?ghost[0]-sp/2:ox+ax*sp,y1=ghost?ghost[1]:oy+ay*sp,x2=ghost?ghost[0]+sp/2:ox+bx*sp,y2=ghost?ghost[1]:oy+by*sp,mx=(x1+x2)/2,my=(y1+y2)/2,ang=Math.atan2(y2-y1,x2-x1),v=Math.abs(y2-y1)>1,l=life(c),I=Math.abs(c.I||0);
    l.wow=Math.max(0,l.wow-1);const q=l.sq.step(),go=calm?.35:1;
    if(c.kind==='wire'){cable(x1,y1,x2,y2,l.col,I);return}
    if(!ghost)cable(x1,y1,x2,y2,l.col,c.kind==='bat'?0:I);
    if(sel===k&&!ghost){ctx.globalAlpha=.5+Math.sin(frame*.1)*.12;pic('halo',mx,my,sp*1.7);ctx.globalAlpha=1}
    
    if(c.kind==='bat'){const s=c.flip?-1:1,L=sp*.84;pic('bat',mx,my,L,{rot:ang+(s<0?Math.PI:0),sx:1+q*.5,sy:1-q*.5});
      const hot=sol&&sol.short&&I>4,jig=hot?Math.sin(frame*1.2)*2:0;pic(hot?'med-hot':I>.01||l.wow?'med-on':'med-off',mx+jig,my,sp*.52,{sx:1+q,sy:1-q});
      ctx.fillStyle='#131838';ctx.font=`900 ${sp*.155}px Nunito`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(`${fmt(c.V,1)}V`,mx+jig,my+sp*.095);
      const ux=Math.cos(ang),uy=Math.sin(ang),nx=v?1:0,ny=v?0:-1;pic('plus',mx+ux*s*sp*.36+nx*sp*.24,my+uy*s*sp*.36+ny*sp*.24,sp*.21);pic('minus',mx-ux*s*sp*.36+nx*sp*.24,my-uy*s*sp*.36+ny*sp*.24,sp*.21);
      if(hot&&frame%7===0)puff(mx,my-sp*.2,'smoke',1,{size:sp*.22,grow:.3,life:60})}
    if(c.kind==='bulb'){const p=c.broken?0:clamp((c.P||0)/2.5,0,1.4),on=c.lit&&!c.broken,W=sp*.96,hh=W*(l.who==='l4'?1.35:1.25),ay=v?.52:.67,nb=near.get(c)||{},top=my-hh*ay;
      if(p>.03){ctx.globalCompositeOperation='lighter';pic('halo',mx,top+hh*.4,sp*(1.1+Math.sqrt(p)*1.5)+Math.sin(frame*.1+l.off)*3,{alpha:clamp(.35+p*.45,0,.95)});ctx.globalCompositeOperation='source-over'}
      const swing=(on?Math.sin(frame*(tune>0?.2:.07)*go+l.off)*(tune>0?.11:.035):0)+(nb.wind||0)*(.16+Math.sin(frame*.6)*.03),hop=on&&(p>1||tune>0)?Math.abs(Math.sin(frame*.13*go+l.off))*sp*.05:0,br=1+Math.sin(frame*.045+l.off)*.012;
      ctx.save();ctx.translate(mx,my+hh*(1-ay)-hop);ctx.rotate(swing);ctx.scale(1+q*.8,(1-q)*br);pic(`${l.who}-${on?'on':'off'}`,0,0,W,{ay:1});
      const t=(frame+l.off)%420,f=c.broken?'f-burnt':l.wow?(on?'f-wow':'f-peek'):nb.wind?'f-wow':on?(p>1||tune>0?'f-grin':t%150<7?'f-blink':'f-smile'):t<50?'f-peek':'f-sleep';
      const[gx,gy]=on&&f==='f-smile'?gaze(mx,my,W*.025):[0,0];pic(f,gx,-hh*(l.who==='l4'?.6:.575)+gy,W*.53);ctx.restore();
      if(!on&&!c.broken&&(frame+l.off)%120===0)puff(mx+W*.3,top+hh*.2,'zed',1,{vx:.3,vy:-.55,size:sp*.15,life:80});
      if(nb.pal&&k<nb.pal&&frame%64===0){const m=mid(nb.pal);puff((mx+m[0])/2,Math.min(my,m[1])-sp*.55,'heart',1,{size:sp*.24,life:75})}}
    if(c.kind==='res'){const hot=(c.P||0)>1.2,w=sp*.92,wb=I>.01?Math.sin(frame*.12*go)*.04:0;pic(hot?'tort-hot':'tort',mx,my+sp*.24,w,{ay:1,rot:wb,sx:1+q*.8,sy:1-q});pic('plate',mx,my+sp*.27,sp*.46);
      ctx.fillStyle='#131838';ctx.font=`900 ${sp*.155}px Nunito`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(`${c.R}Ω`,mx,my+sp*.275)}
    if(c.kind==='sw'){l.a=lerp(l.a==null?(c.on?0:1):l.a,c.on?0:1,.3);ctx.save();ctx.translate(mx,my);ctx.rotate(ang);pic('sw-base',0,0,sp*.8,{sy:1-q*.6});pic('sw-arm',-sp*.23,-sp*.03,sp*.66,{ax:.13,ay:.5,rot:-l.a*.85+q*.3});ctx.restore()}
    if(c.kind==='motor'){l.push*=.985;const v0=(c.I||0)*.12+l.push*.22;l.rot+=v0*(calm?.4:1);c.rot=l.rot;const run=Math.abs(v0)>.015;ctx.save();ctx.translate(mx,my);ctx.scale(1+q*.7,1-q);
      if(l.toy==='fan'){const u=sp*.86/200;pic('fan',0,sp*.05,200*u);pic('fan-bl',0,sp*.05-12*u,150*u,{rot:l.rot});pic('fan-face',0,sp*.05-12*u,58*u);if(run&&frame%22===0)puff(mx+sp*.4,my-sp*.1,'spark',1,{vx:2.4,vy:0,g:0,size:sp*.1,life:26})}
      else if(l.toy==='mg'){const u=sp*.98/200;pic('mg-base',0,72*u,200*u);const hs=[0,1,2].map(i=>({i,a:l.rot*.6+i*TAU/3})).sort((a,b)=>Math.sin(a.a)-Math.sin(b.a));for(const h of hs)pic('horse-'+'abc'[h.i],Math.cos(h.a)*62*u,(16+Math.sin(h.a)*9+Math.sin(l.rot*1.8+h.i*2)*7)*u,(66+Math.sin(h.a)*9)*u,{flip:Math.sin(h.a)>0});pic('mg-top',0,-62*u,206*u)}
      else{const u=sp*.9/200;pic('mb-girl',0,(8+(run?-Math.abs(Math.sin(l.rot))*8:0))*u,128*u,{ay:1,sx:run?Math.cos(l.rot):1});pic('mb-box',0,52*u,200*u);if(run){tune=8;if(frame%30===0){puff(mx,my-sp*.5,'note',1,{vx:(Math.random()-.5)*1.4,size:sp*.22,life:70});const S=[523,659,784,659,880,784,659,587];tone(S[(frame/30|0)%8],.3,'sine',.05)}}}
      ctx.restore()}}
  function draw(){const W=dims.w,H=dims.h;idle++;tune=Math.max(0,tune-1);if(fing)fing.t--;ctx.setTransform(dims.d,0,0,dims.d,0,0);ctx.save();if(shake>0){shake--;ctx.translate(Math.sin(frame*2.1)*shake*.4,Math.cos(frame*1.7)*shake*.3)}
    drawTown();
    for(const f of touch.values()){const n=nodeAt(f.x,f.y);if(n)pic('peg',ox+n[0]*sp,oy+n[1]*sp,sp*.46)}
    for(const pend of pends.values()){const px=ox+pend[0]*sp,py=oy+pend[1]*sp,r=sp*(.7+Math.sin(performance.now()/160)*.08);pic('halo',px,py,r);pic('peg',px,py,sp*.42);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const qi=pend[0]+dx,qj=pend[1]+dy;if(qi>=0&&qj>=0&&qi<NX&&qj<NY)pic('halo',ox+qi*sp,oy+qj*sp,r*.7)}}
    drawFlowers();drawMouse();drawFolk();
    const all=[...edges].sort((a,b)=>(a[1].kind==='wire'?0:1)-(b[1].kind==='wire'?0:1)||mid(a[0])[1]-mid(b[0])[1]);for(const[k,c]of all)if(c.kind==='wire')drawPart(k,c);
    /* moving charge: sparks running along the wires the way the current goes, faster with more current */
    for(const[k,c]of all){if(!c.flowAB||Math.abs(c.flowAB)<.01)continue;const[[ax,ay],[bx,by]]=ends(k);c.ph=((c.ph||0)+clamp(c.flowAB,-3,3)*.012)%1;for(let q=0;q<3;q++){const t=(c.ph+q/3+1)%1;pic('bead',ox+lerp(ax,bx,t)*sp,oy+lerp(ay,by,t)*sp,sp*(.2+Math.min(.1,Math.abs(c.flowAB)*.06)),{rot:frame*.05})}}
    for(const[k,c]of all)if(c.kind!=='wire')drawPart(k,c);
    drawPets();
    /* what a finger is holding */
    for(const f of touch.values()){const kt=f.data._k||tool;if(f.data.carry){const k=slotAt(f.x,f.y,true);if(k){const[x,y]=mid(k);pic('halo',x,y,sp*1.2)}drawPart('',f.data.carry,[f.x,f.y-sp*.2])}
      else if(f.data.n&&KIND[kt]&&!(f.data.moved&&kt!=='wire')){const nx=ox+f.data.n[0]*sp,ny=oy+f.data.n[1]*sp,d=Math.hypot(f.x-nx,f.y-ny);if(d>sp*.15){const u=Math.min(1,sp/d);cable(nx,ny,lerp(nx,f.x,u),lerp(ny,f.y,u),wireCol,0);if(kt!=='wire')pic({bat:'bat',bulb:'l1-off',res:'tort',sw:'sw-base',motor:'fan'}[kt],f.x,f.y-sp*.1,sp*.6,{alpha:.85})}}}
    for(let i=fly.length-1;i>=0;i--){const f=fly[i];f.t++;if(f.t<0)continue;const u=f.t/40,x=lerp(f.x,f.h.x,u),y=lerp(f.y,T.hy-f.h.h*.5,u)-Math.sin(u*Math.PI)*50;pic('bead',x,y,sp*.42,{rot:f.t*.2});if(f.t%4===0)puff(x,y,'bead',1,{size:sp*.16,life:18,vy:0});if(u>=1){f.h.sq.kick(.08);puff(x,y,'spark',4,{size:sp*.16});chime(2+i);fly.splice(i,1)}}
    fx.draw(ctx);ctx.restore();
    if(sol&&sol.short&&frame%90===0)ui.hint('Short circuit! The battery is pushing current with nothing to slow it down.',2500)}
  function resize(){dims=fitCanvas(cv);layout();solve()}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  layout();
  kbPointer(g,cv);
  const CT=[...Object.keys(KIND),'meter','erase'];
  g.key(e=>{if(/^[1-8]$/.test(e.key)){ui.top.querySelector(`[data-ct="${CT[+e.key-1]}"]`).click();return true}
    if((e.key==='Delete'||e.key==='Backspace')&&sel){edges.delete(sel);sel=null;solve();return true}
    if(e.key.toLowerCase()==='t'&&sel){const c=edges.get(sel);if(c&&c.kind==='sw'){const before=sol&&sol.bulbs.some(b=>b.lit);c.on=!c.on;tone(c.on?900:500,.06,'square',.06);solve();if(before!==sol.bulbs.some(b=>b.lit)){switchUsed=true;solve()}}return true}return false});
  /* 🔧 Fix it: a ready-made loop with one fault (a missing wire, an open switch or a burned-out bulb). Find it and fix it. */
  let fixMode=null;
  function fixPuzzle(){edges.clear();sel=null;const x0=1,y0=1,w=rint(3,5),h=rint(2,3),loop=[];
    for(let x=x0;x<x0+w;x++)loop.push(key(x,y0,'h'));for(let y=y0;y<y0+h;y++)loop.push(key(x0+w,y,'v'));for(let x=x0+w-1;x>=x0;x--)loop.push(key(x,y0+h,'h'));for(let y=y0+h-1;y>=y0;y--)loop.push(key(x0,y,'v'));
    for(const k of loop)edges.set(k,{kind:'wire'});edges.set(key(x0,y0,'v'),{kind:'bat',V:3,flip:true});
    const nb=w>=4?2:1,tops=loop.slice(0,w),bulbAt=nb===2?[tops[1],tops[w-1]]:[tops[Math.floor(w/2)]];for(const k of bulbAt)edges.set(k,{kind:'bulb'});
    const wires=loop.filter(k=>edges.get(k).kind==='wire'),fault=pick(nb===2?['gap','switch','pop']:['gap','switch','pop']);
    if(fault==='gap')edges.delete(pick(wires));else if(fault==='switch')edges.set(pick(wires),{kind:'sw',on:false});else edges.get(pick(bulbAt)).broken=true;
    fixMode={need:nb,fault};switchUsed=false;solve();tone(300,.12,'square',.06);tone(240,.14,'square',.05,.1);learn.saw('circuit','think.debug','fix');
    ui.hint('This circuit is broken! Find the problem and fix it so every bulb lights.',5000)}
  stage.querySelector('#fix').addEventListener('click',fixPuzzle);
  function fixCheck(){if(!fixMode||!sol)return;const lit=sol.bulbs.filter(b=>b.lit).length;if(lit<fixMode.need)return;const f=fixMode.fault;fixMode=null;learn.tried('circuit','think.debug',true);
    win(stage,null,null,'Fixed it!',true);rewards.discover('circuit.fix','🔧','Found and fixed a broken circuit');
    g.later(()=>ui.hint(f==='gap'?'A gap stops the current. The loop has to be complete.':f==='switch'?'An open switch is a gap you can close.':'A burned-out bulb breaks the loop, so nothing in it lights.',4500),900)}
  // starter circuit with a gap to close
  edges.set(key(1,1,'v'),{kind:'bat',V:3,flip:true});edges.set(key(1,1,'h'),{kind:'wire'});edges.set(key(2,1,'h'),{kind:'bulb'});edges.set(key(3,1,'v'),{kind:'wire'});edges.set(key(1,2,'h'),{kind:'wire'});
  /* the board is kept between visits, per player: what was on it when the child left comes back next time (once the
     first mission is won; before that the starter circuit with its gap is the better start). Same data as 💾 Keep. */
  const nowKey=()=>{const a=players.active;return'wb-circuit-now-'+(a.length?a[0].id:'guest')};
  let back=null;try{back=JSON.parse(localStorage.getItem(nowKey())||'null')}catch(e){}
  if(back&&Array.isArray(back.e)&&back.e.length&&done.has('one')){edges.clear();for(const [k,c] of back.e)if(c&&KIND[c.kind]&&/^\d,\d,[hv]$/.test(k))edges.set(k,c);layout()}else back=null;
  g.onEnd(()=>{try{if(edges.size&&!fixMode)localStorage.setItem(nowKey(),JSON.stringify({e:[...edges].map(([k,c])=>[k,{kind:c.kind,V:c.V,R:c.R,on:c.on,flip:c.flip,broken:c.broken}])}));else localStorage.removeItem(nowKey())}catch(e){}});
  solve();drawTasks();if(back){ui.hint('Here is your circuit from last time!',4000);say('Here is your circuit from last time!')}else ui.hint('Draw a wire to close the gap and light the bulb!',5000);g.later(()=>sayMission(false),5200);
  stage.querySelector('#csay').addEventListener('click',()=>sayMission(false));
  /* the mission, on the board itself, glowing gold for a moment when one is done */
  function drawMission(){const m=mission(),W=dims.w,H=dims.h;if(glow>0)glow=Math.max(0,glow-.012);const t=m?m[1]:'Every mission done! Build anything.';
    ctx.save();ctx.font=`900 ${clamp(W/48,13,18)}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';const w=Math.min(W-16,ctx.measureText(t).width+76),y=H-24,z=1+glow*.08;
    ctx.translate(W/2,y);ctx.scale(z,z);ctx.fillStyle='rgba(6,9,32,.45)';ctx.beginPath();ctx.roundRect(-w/2+2,-14,w,36,9);ctx.fill();ctx.fillStyle='#a8650a';ctx.strokeStyle='#131838';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(-w/2,-18,w,36,9);ctx.fill();ctx.stroke();
    ctx.fillStyle=glow>0?'#ffe88a':'#fbeecb';ctx.beginPath();ctx.roundRect(-w/2+5,-13,w-10,26,6);ctx.fill();pic(m?'i-point':'medal',-w/2+22+Math.sin(frame*.08)*2,m?0:4,m?24:26);
    ctx.fillStyle='#131838';ctx.fillText(t,12,1,w-64);ctx.restore()}
  g.loop(()=>{frame++;draw();drawMission();if(frame%15===0)fixCheck()});
  /* Keep and bring back circuits (js/makes.js): every part on the board, by its grid key. */
  makesBar(ui.top,{game:'circuit',canvas:ui.cv,get(){return edges.size?{e:[...edges].map(([k,c])=>[k,{...c}])}:null},
    put(d){edges.clear();sel=null;for(const [k,c] of d.e)if(c&&KIND[c.kind])edges.set(k,c);solve()}});
  for(const[k,i,n]of[['keep','i-keep','Keep'],['open','i-makes','My makes']]){const b=ui.top.querySelector(`[data-mk="${k}"]`);if(b)b.innerHTML=`${IC(i,28)} ${n}`}
  GAMES.circuit._debug={edges,solve,get sol(){return sol},key,done,setTool(t){tool=t},place:(a,b)=>place(a,b),geom:()=>({ox,oy,sp,NX,NY}),get sel(){return sel}};
}});
