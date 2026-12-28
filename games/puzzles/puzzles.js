/* ============================================================
   PUZZLE BOX — Tower of Hanoi, Lights Out, Binary, Sudoku
   ============================================================ */
defineGame('puzzles',{
init(stage,g){
  let mode='hanoi';
  const ui=labShell(stage,{label:'Puzzle',top:`${chips('pz',[['hanoi','🗼 Tower'],['lights','💡 Lights out'],['binary','🔢 Binary'],['sudoku','🔲 Number grid']],'hanoi')}<span class="sep"></span><span id="ex" class="pbar"></span>`,panel:'<div id="pn"></div>'});
  const {cv,panel,area}=ui;cv.hidden=true;area.insertAdjacentHTML('beforeend','<div class="pzl" id="pz"></div>');const pz=area.querySelector('#pz'),pn=panel.querySelector('#pn'),ex=stage.querySelector('#ex');
  const COL=['#FF4F5E','#FF8A2B','#FFC83D','#24C786','#18BFD6','#3E67F0','#9A5BFF','#FF7FC8'];
  const theme=m=>{pz.className='pzl pz-box pz-m-'+m};
  /* ---------- medals: gold, silver or bronze for each tower size and board, kept per child between visits ---------- */
  const MD=learn.firsts('puzzles.medal'),RANK={g:3,s:2,b:1},ICON={g:'🥇',s:'🥈',b:'🥉'};
  const bestOf=k=>MD.has(k+'g')?'g':MD.has(k+'s')?'s':MD.has(k+'b')?'b':'';
  const shelf=k=>{const m=bestOf(k);return m?` <span class="pz-md">${ICON[m]}</span>`:''};
  function award(key,m,html){const before=bestOf(key),fresh=!before||RANK[m]>RANK[before];MD.add(key+m);
    area.querySelector('.pz-win')?.remove();const d=document.createElement('div');d.className='pz-win pz-w-'+m;d.setAttribute('role','status');
    d.innerHTML=`<div class="pz-rays"></div><div class="pz-medal">${ICON[m]}</div>${fresh?'<div class="pz-new">⭐ NEW</div>':''}<div class="pz-podium">${['b','s','g'].map(k=>`<span class="${k===m?'on':''}">${ICON[k]}</span>`).join('')}</div><div class="pz-wtxt">${html}</div>`;
    area.appendChild(d);g.later(()=>d.classList.add('out'),2400);g.later(()=>d.remove(),2800);return fresh}
  /* ---------- dragging: each finger carries its own disk or number, so two children can move at once ---------- */
  const drags=new Map();let quiet={kind:'',ids:[],until:0};
  const dragging=i=>[...drags.values()].some(D=>D.kind==='disk'&&D.moved&&D.from===i);
  const reghost=()=>{for(const D of drags.values())if(D.el)pz.appendChild(D.el)};
  /* ---------- Tower of Hanoi ---------- */
  const H={n:3,pegs:[[],[],[]],held:null,moves:0,done:false,drop:-1,tip:null,best:false,hints:0,bad:-1,stars:learn.firsts('puzzles.tower')};   /* one star per tower size, plus one more for its fewest-moves solve */
  function hanoiNew(n=H.n){H.n=n;H.pegs=[[...Array(n)].map((_,i)=>n-i),[],[]];H.held=null;H.moves=0;H.done=false;H.drop=-1;H.tip=null;H.best=false;H.hints=0;H.bad=-1;hanoi()}
  /* the best next move from any position: put the biggest disk that is not home on peg 2, clearing the smaller ones to the spare peg first */
  function hanoiNext(){const pos=[];H.pegs.forEach((p,i)=>p.forEach(d=>pos[d]=i));
    const go=(k,t)=>{if(!k)return null;const p=pos[k];if(p===t)return go(k-1,t);const o=3-p-t;for(let d=1;d<k;d++)if(pos[d]!==o)return go(k-1,o);return{from:p,to:t}};return go(H.n,2)}
  function hanoi(){const min=2**H.n-1;
    theme('hanoi');ex.innerHTML=[2,3,4,5,6,7].map(n=>`<button class="opt ${n===H.n?'on':''}" data-hn="${n}">${n} disks${shelf('h'+n)}</button>`).join('')+(H.done?(H.best&&H.n<7?`<button class="pbtn small pz-next" data-next="${H.n+1}">➡️ Try ${H.n+1}</button>`:`<button class="pbtn small" data-next="${H.n}">↺ Again</button>`):`<button class="pbtn small" id="hhint">💡 Hint</button>`);
    pz.innerHTML=`<div class="hanoi ${H.done?'pz-won':''}" style="--n:${H.n}">${H.pegs.map((p,i)=>`<button class="peg ${H.held&&H.held.from===i?'from':''} ${H.tip&&H.tip.from===i?'pz-hint':''} ${H.tip&&H.tip.to===i?'pz-to':''} ${i===2?'pz-home':''}" data-peg="${i}"><span class="pole"></span><span class="pz-base"></span>${p.map((d,k)=>{const top=k===p.length-1;return`<span class="disk ${H.held&&H.held.from===i&&top?'lift':''} ${H.drop===i&&top?'drop':''} ${H.bad===i&&top?'pz-no':''} ${dragging(i)&&top?'pz-gone':''}" style="--w:${30+d*(60/H.n)}%;--c:${COL[d-1]};--k:${k}">${d}</span>`}).join('')}</button>`).join('')}</div>`;reghost();H.drop=-1;H.bad=-1;
    patchPanel(pn,`<div class="fx big hot"><span class="tag">Moves</span><div class="row"><span class="num">${H.moves}</span> &nbsp;<span class="note">fewest possible: ${min}</span></div></div>
      <div class="fx"><span class="tag">Fewest moves</span><div class="row">2<sup>${V('n','#9A5BFF')}</sup> − 1 = 2<sup>${H.n}</sup> − 1 = <span class="num">${min}</span></div><div class="row note">${[1,2,3,4,5,6,7].map(n=>`${n} → ${2**n-1}`).join(' · ')}</div></div>
      <div class="fx"><span class="tag">Rules</span><div class="row">Move the whole tower to the right peg. Never put a big disk on a small one.</div></div>
      <div class="fx"><span class="tag">The secret (recursion)</span><div class="row">To move ${V('n','#9A5BFF')} disks: move ${V('n','#9A5BFF')}−1 out of the way, move the big one, then move ${V('n','#9A5BFF')}−1 back on top.</div></div>`)}
  /* ---------- Lights Out ---------- */
  const PL=()=>learn.level('think.plan',2),young=players.youngest()<7;
  const LO={n:3,b:[],moves:0,pressed:[],gen:[],tip:-1,done:false,hints:0,flip:null,hit:-1};
  function lightsNew(n=LO.n){LO.n=n;LO.b=Array(n*n).fill(0);LO.pressed=Array(n*n).fill(0);LO.gen=Array(n*n).fill(0);LO.tip=-1;LO.moves=0;LO.done=false;LO.hints=0;LO.flip=null;LO.hit=-1;const k=n===3?rint(2,4):rint(4,9);for(let i=0;i<k;i++){const j=rint(0,n*n-1);press(j,true);LO.gen[j]^=1}LO.pressed.fill(0);if(LO.b.every(v=>!v))lightsNew(n);else lights()}
  function press(i,silent){learn.played('puzzles','think.plan');const n=LO.n,x=i%n,y=(i/n)|0;const fl=[];for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<n&&Y<n){LO.b[Y*n+X]^=1;fl.push(Y*n+X)}}if(!silent){LO.moves++;LO.pressed[i]^=1;LO.flip=fl;LO.hit=i}}
  function lights(){const on=LO.b.filter(Boolean).length;theme('lights');ex.innerHTML=(young?[3,4]:[3,4,5]).map(n=>`<button class="opt ${n===LO.n?'on':''}" data-ln="${n}">${n} × ${n}${shelf('l'+n)}</button>`).join('')+`<button class="pbtn small" id="lhint">💡 Hint</button>`;
    pz.innerHTML=`<div class="lgrid ${on?'':'pz-won'}" style="--n:${LO.n}">${LO.b.map((v,i)=>`<button class="lamp ${v?'on':''} ${LO.tip===i?'pz-hint':''} ${LO.flip&&LO.flip.includes(i)?(LO.hit===i?'pz-hit':'pz-flip'):''}" data-lamp="${i}" style="--k:${(i%LO.n)+((i/LO.n)|0)}"></button>`).join('')}</div>`;LO.flip=null;LO.hit=-1;
    patchPanel(pn,`<div class="fx big hot"><span class="tag">Lights still on</span><div class="row"><span class="num">${on}</span> &nbsp;<span class="note">${LO.moves} presses</span></div></div>
      <div class="fx"><span class="tag">How it works</span><div class="row">Each press flips a light and its four neighbors.</div></div>
      <div class="fx"><span class="tag">Clever fact</span><div class="row">Pressing twice = not pressing.</div><div class="row">on + 1 + 1 = on</div><div class="row note">So order never matters. Only which buttons you press an odd number of times.</div></div>
      <div class="fx"><span class="tag">Possible boards</span><div class="row">2<sup>${LO.n*LO.n}</sup> = <span class="num">${(2**(LO.n*LO.n)).toLocaleString('en-US')}</span></div></div>`);
    if(on===0&&!LO.done){LO.done=true;learn.tried('puzzles','think.plan',LO.moves<=LO.gen.filter(Boolean).length+2,LO.n+'x'+LO.n);if(LO.n>=4)rewards.discover('puzzles.lights','💡','Switched off a '+LO.n+' by '+LO.n+' board');
      const opt=LO.gen.filter(Boolean).length,m=LO.moves<=opt&&!LO.hints?'g':LO.moves<=opt+4?'s':'b';win(stage,null,null,null,true);award('l'+LO.n,m,`💡 <b>${LO.moves}</b> taps`);
      say({g:'Lights out! Gold medal! Every light is off.',s:'Lights out! Silver medal! Can you do it with fewer taps?',b:'Lights out! Bronze medal! Can you do it with fewer taps?'}[m]);g.later(()=>{if(mode==='lights'&&LO.done)lightsNew()},2400)}}
  /* ---------- Binary ---------- */
  const BI={bits:Array(8).fill(0),target:0,lvl:0,done:false,last:-1};
  function binNew(){const mx=BI.lvl<3?15:BI.lvl<6?63:255;BI.target=rint(1,mx);BI.bits.fill(0);BI.done=false;binary();learn.sayN('Light the bulbs that add up to {n}!',BI.target)}
  function binary(){const v=BI.bits.reduce((s,b,i)=>s+(b<<(7-i)),0),used=BI.lvl<3?4:BI.lvl<6?6:8;theme('binary');ex.innerHTML=`<button class="pbtn small" id="bnew">🎲 New number</button>`;
    pz.innerHTML=`<div class="bintarget">Make <b>${BI.target}</b></div><div class="bins" style="--u:${used}">${BI.bits.map((b,i)=>{const w=2**(7-i);return i<8-used?'':`<button class="bit ${b?'on':''} ${BI.last===i?'pz-pop':''}" data-bit="${i}"><span class="bv">${w}</span><span class="bb">${b}</span></button>`}).join('')}</div>
      <div class="bintarget sm ${v===BI.target?'pz-yes':''}">${v===BI.target?'✅ ':''}Now: <b>${v}</b></div>`;BI.last=-1;
    patchPanel(pn,`<div class="fx big hot"><span class="tag">In binary</span><div class="row"><span class="num">${BI.bits.slice(8-used).join('')}</span><sub>2</sub> = <span class="num">${v}</span><sub>10</sub></div><div class="row note">Read it like any number: the biggest place is on the left.</div></div>
      <div class="fx"><span class="tag">Add up the lit bulbs</span><div class="row">${BI.bits.map((b,i)=>b?2**(7-i):null).filter(Boolean).join(' + ')||'0'} = <span class="num">${v}</span></div></div>
      <div class="fx"><span class="tag">Each bulb is double</span><div class="row">2<sup>0</sup>=1, 2<sup>1</sup>=2, 2<sup>2</sup>=4 … 2<sup>7</sup>=128</div><div class="row note">Computers store every number, picture and song with only 0s and 1s.</div></div>
      <div class="fx"><span class="tag">Biggest number</span><div class="row">${used} bulbs: 2<sup>${used}</sup> − 1 = <span class="num">${2**used-1}</span></div></div>`);
    if(v===BI.target&&!BI.done){BI.done=true;BI.lvl++;learn.tried('puzzles','math.place',true,String(BI.target));win(stage,null,null,`${BI.target} = ${BI.bits.slice(8-used).join('')}`);learn.sayN('Yes! The bulbs add up to {n}.',BI.target);g.later(()=>{if(mode==='binary'&&BI.done)binNew()},2200)}}
  /* ---------- Sudoku 4×4 and 6×6 ---------- */
  const PIC=['🐶','🐱','🐰','🐸','🐵','🦊'];
  /* Number grid with two or more children: the grid is split down the middle and each half has its own number pad, so each
     child keeps their own picked square (SU.sels, one per half by column); SU.sel is the square picked last (keys, hint) */
  const split=players.active.length>=2,half=c=>split&&c>=SU.n/2?1:0;
  const SU={n:4,sol:[],grid:[],fixed:[],sel:null,sels:[null,null],done:false,pic:players.youngest()<6,cheered:new Set(),tip:null,hints:0,slips:0,last:null};
  const face=v=>v?(SU.pic?PIC[v-1]:v):'';
  function suNew(n=SU.n){SU.n=n;const bw=n===4?2:3,bh=2;let base=[...Array(n)].map((_,r)=>[...Array(n)].map((_,c)=>((r%bh)*bw+Math.floor(r/bh)+c)%n+1));
    const perm=shuffle([...Array(n)].map((_,i)=>i+1));base=base.map(r=>r.map(v=>perm[v-1]));
    const band=k=>shuffle([...Array(k)].map((_,i)=>i));const rows=[].concat(...band(n/bh).map(b=>band(bh).map(r=>b*bh+r))),cols=[].concat(...band(n/bw).map(b=>band(bw).map(c=>b*bw+c)));
    SU.sol=rows.map(r=>cols.map(c=>base[r][c]));SU.grid=SU.sol.map(r=>r.slice());const holes=n===4?(PL()===0?rint(4,6):rint(7,10)):rint(16,20);   /* fewer gaps while a child is new to it */
    let k=0;for(const i of shuffle([...Array(n*n).keys()])){if(k>=holes)break;const r=(i/n)|0,c=i%n,keep=SU.grid[r][c];SU.grid[r][c]=0;if(countSol(SU.grid.map(x=>x.slice()),2)!==1)SU.grid[r][c]=keep;else k++}
    SU.fixed=SU.grid.map(r=>r.map(v=>!!v));SU.sel=null;SU.sels=[null,null];SU.done=false;SU.cheered=new Set();SU.tip=null;SU.hints=0;SU.slips=0;SU.last=null;sudoku()}
  function ok(G,r,c,v){const n=SU.n,bw=n===4?2:3,bh=2;for(let i=0;i<n;i++)if(G[r][i]===v||G[i][c]===v)return false;const r0=r-r%bh,c0=c-c%bw;for(let y=r0;y<r0+bh;y++)for(let x=c0;x<c0+bw;x++)if(G[y][x]===v)return false;return true}
  function countSol(G,lim){const n=SU.n;for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!G[r][c]){let s=0;for(let v=1;v<=n;v++)if(ok(G,r,c,v)){G[r][c]=v;s+=countSol(G,lim-s);G[r][c]=0;if(s>=lim)return s}return s}return 1}
  const isSel=(r,c)=>(split?SU.sels:[SU.sel]).some(q=>q&&q[0]===r&&q[1]===c);
  const suPick=(r,c)=>{SU.sel=[r,c];SU.sels[half(c)]=[r,c]};
  function sudoku(){const n=SU.n,bw=n===4?2:3,bh=2;theme('sudoku');ex.innerHTML=`<button class="opt ${n===4?'on':''}" data-sn="4">4 × 4${shelf('s4')}</button>${young?'':`<button class="opt ${n===6?'on':''}" data-sn="6">6 × 6${shelf('s6')}</button>`}<button class="opt ${SU.pic?'on':''}" id="spic">🐾 Pictures</button><button class="pbtn small" id="shint">💡 Hint</button>`;
    const clash=(r,c)=>{const v=SU.grid[r][c];if(!v)return false;SU.grid[r][c]=0;const bad=!ok(SU.grid,r,c,v);SU.grid[r][c]=v;return bad};
    pz.innerHTML=`<div class="sgrid ${split?'pz-sgrid2':''}" style="--n:${n}">${SU.grid.map((row,r)=>row.map((v,c)=>`<button class="sc ${SU.pic?'pic':''} ${SU.tip&&SU.tip[0]===r&&SU.tip[1]===c?'pz-hint':''} ${SU.fixed[r][c]?'fx2':''} ${isSel(r,c)?'sel':''} ${split?'pz-s'+half(c):''} ${clash(r,c)?'bad':''} ${SU.last&&SU.last[0]===r&&SU.last[1]===c&&v?'pz-pop':''} ${c%bw===bw-1&&c<n-1?'br':''} ${r%bh===bh-1&&r<n-1?'bb':''}" data-sc="${r},${c}" style="${v?`--c:${COL[v-1]}`:''}">${face(v)}</button>`).join('')).join('')}</div>
      ${split?'<div class="pz-pads">':''}${(split?[0,1]:[0]).map(sd=>`<div class="spad ${split?'pz-pad pz-s'+sd:''}" data-side="${sd}">${[...Array(n)].map((_,i)=>`<button class="sp ${SU.pic?'pic':''} ${SU.tip&&SU.tip[2]===i+1&&(!split||half(SU.tip[1])===sd)?'pz-hint':''}" data-sv="${i+1}" style="--c:${COL[i]}">${face(i+1)}</button>`).join('')}<button class="sp" data-sv="0" aria-label="Erase">⌫</button></div>`).join('')}${split?'</div>':''}`;SU.last=null;reghost();
    const empty=SU.grid.flat().filter(v=>!v).length;
    patchPanel(pn,`<div class="fx big hot"><span class="tag">Empty squares</span><div class="row"><span class="num">${empty}</span></div></div>
      <div class="fx"><span class="tag">Rules</span><div class="row">Every row, every column and every box has 1 to ${n} exactly once.</div></div>
      <div class="fx"><span class="tag">Think like a detective</span><div class="row">Find a square where only one number can fit. Rule out, then fill in.</div></div>
      <div class="fx"><span class="tag">Every row adds to</span><div class="row">1 + 2 + … + ${n} = ${frac(`${n} × ${n+1}`,'2')} = <span class="num">${n*(n+1)/2}</span></div></div>`);
    if(!empty&&!SU.done&&SU.grid.every((row,r)=>row.every((v,c)=>!clash(r,c)))){SU.done=true;learn.tried('puzzles','think.plan',!SU.hints&&!SU.slips,SU.n+'x'+SU.n);const m=!SU.hints&&!SU.slips?'g':SU.hints+SU.slips<=2?'s':'b';
      win(stage,null,null,null,true);award('s'+SU.n,m,`${SU.pic?'🐾':'🔢'} <b>${SU.n} × ${SU.n}</b>`);
      say({g:'Solved! Gold medal! Every row and every column has each one once.',s:'Solved! Silver medal! Every row and every column has each one once.',b:'Solved! Bronze medal! Every row and every column has each one once.'}[m]);g.later(()=>{if(mode==='sudoku'&&SU.done)suNew()},2600)}}
  /* ---------- events ---------- */
  pz.addEventListener('click',e=>{const t=e.target;
    const muted=k=>performance.now()<quiet.until&&quiet.kind===k;
    const peg=t.closest('[data-peg]');if(peg&&mode==='hanoi'&&!H.done){const i=+peg.dataset.peg,p=H.pegs[i];if(muted('disk')&&quiet.ids.includes(i))return;
      if(!H.held){if(p.length&&!dragging(i)){H.held={from:i};tone(500+p[p.length-1]*40,.06,'triangle')}}
      else if(i===H.held.from)H.held=null;else tryMove(H.held.from,i);
      hanoi();return}
    const lamp=t.closest('[data-lamp]');if(lamp&&!LO.done){const before=LO.b.filter(Boolean).length;press(+lamp.dataset.lamp);LO.tip=-1;const after=LO.b.filter(Boolean).length;if(after<before)chime(Math.max(0,8-after));else tone(400,.06,'square',.05);lights();return}
    const bit=t.closest('[data-bit]');if(bit&&!BI.done){const i=+bit.dataset.bit;BI.bits[i]^=1;BI.last=BI.bits[i]?i:-1;tone(BI.bits[i]?300+(8-i)*80:200,.07,'square',.05);binary();return}
    const sc=t.closest('[data-sc]');if(sc){const[r,c]=sc.dataset.sc.split(',').map(Number);if(!SU.fixed[r][c]){suPick(r,c);tone(600,.04,'sine');sudoku()}return}
    /* a pad fills the square picked on its own half (one pad when one child plays) */
    const sv=t.closest('[data-sv]'),mine=sv&&(split?SU.sels[+(sv.closest('[data-side]')?.dataset.side||0)]:SU.sel);if(sv&&mine&&!SU.done){if(muted('num')&&quiet.ids.includes(+sv.dataset.sv))return;SU.sel=mine;place(mine[0],mine[1],+sv.dataset.sv)}});
  /* one disk move, from a tap-tap or a drag. A refused move bounces the disk and the peg. */
  function tryMove(from,to){const fromP=H.pegs[from],p=H.pegs[to],d=fromP[fromP.length-1];if(d===undefined||from===to||H.done)return false;
    if(p.length&&p[p.length-1]<d){buzz();H.bad=from;g.later(()=>{const el=pz.querySelector(`[data-peg="${to}"]`);if(el)shakeEl(el)},0);ui.hint('A big disk cannot go on a smaller one!');return false}
    p.push(fromP.pop());H.moves++;H.held=null;H.drop=to;H.tip=null;tone(400+d*60,.1,'triangle',.15);g.later(()=>tone(180+d*20,.05,'sine',.08),140);
    if(to===2&&p.length>1&&p.every((v,k)=>v===H.n-k))chime(Math.min(9,p.length));
    if(H.pegs[2].length===H.n)hanoiWin();return true}
  function hanoiWin(){H.done=true;const min=2**H.n-1,best=H.moves===min;H.best=best;
    const m=best&&!H.hints?'g':best||H.moves<=min+Math.max(2,Math.ceil(min/2))?'s':'b';
    if(best&&H.n>=4)rewards.discover('puzzles.hanoi','🗼','Moved a '+H.n+'-disk tower in the fewest moves');learn.tried('puzzles','think.plan',best,H.n+' disks');
    const first=!H.stars.has(H.n+(best?'b':''));H.stars.add(H.n+(best?'b':''));
    g.later(()=>{win(stage,null,null,null,best,{star:first});award('h'+H.n,m,`🗼 <b>${H.moves}</b> moves`);
      /* each line is its own sayN template so tools/voice-lines.mjs records it (0 to 100 moves) */
      if(m==='g')learn.sayN('Gold medal! You did it in {n} moves. That is the fewest!',H.moves);
      else if(best)learn.sayN('Silver medal! {n} moves is the fewest. Now try it with no hints!',H.moves);
      else if(m==='s')learn.sayN('Silver medal! You moved the tower in {n} moves. Can you do it in fewer?',H.moves);
      else learn.sayN('Bronze medal! You moved the tower in {n} moves. Can you do it in fewer?',H.moves);
      if(mode==='hanoi')hanoi()},250)}
  function place(r,c,v){if(SU.fixed[r][c]||SU.done)return;SU.grid[r][c]=v;SU.tip=null;SU.last=[r,c];tone(v?400+v*60:250,.08,'triangle');
    if(v){SU.grid[r][c]=0;const bad=!ok(SU.grid,r,c,v);SU.grid[r][c]=v;if(bad)SU.slips++}sudoku();if(v)cheerUnits(r,c)}
  /* drags: a finger on a disk (Tower) or a number (Number grid) picks it up; it follows that finger and lands where it lifts */
  const pegAt=(x,y)=>{const hz=pz.querySelector('.hanoi');if(!hz)return -1;const R=hz.getBoundingClientRect();if(!R.width||y<R.top-90||y>R.bottom+70||x<R.left-30||x>R.right+30)return -1;
    let best=-1,bd=1e9;for(const el of pz.querySelectorAll('[data-peg]')){const r=el.getBoundingClientRect(),d=Math.abs(x-(r.left+r.width/2));if(d<bd){bd=d;best=+el.dataset.peg}}return best};
  const cellAt=(x,y)=>{for(const el of pz.querySelectorAll('[data-sc]')){const r=el.getBoundingClientRect();if(r.width&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return el.dataset.sc.split(',').map(Number)}return null};
  const topDisk=i=>{const ds=pz.querySelectorAll(`[data-peg="${i}"] .disk`);return ds[ds.length-1]||null};
  const overAt=(D,x,y)=>D.kind==='disk'?pz.querySelector(`[data-peg="${pegAt(x,y)}"]`):(c=>c&&pz.querySelector(`[data-sc="${c}"]`))(cellAt(x,y));
  pz.addEventListener('pointerdown',e=>{const t=e.target;
    if(mode==='hanoi'&&!H.done){const peg=t.closest('[data-peg]');if(!peg)return;const i=+peg.dataset.peg;if(!H.pegs[i].length||[...drags.values()].some(D=>D.kind==='disk'&&D.from===i))return;
      drags.set(e.pointerId,{kind:'disk',from:i,x0:e.clientX,y0:e.clientY,moved:false,el:null})}
    else if(mode==='sudoku'&&!SU.done){const sp=t.closest('[data-sv]');if(!sp||sp.dataset.sv==='0')return;drags.set(e.pointerId,{kind:'num',v:+sp.dataset.sv,x0:e.clientX,y0:e.clientY,moved:false,el:null})}});
  g.listen(window,'pointermove',e=>{const D=drags.get(e.pointerId);if(!D)return;
    if(!D.moved){if(Math.hypot(e.clientX-D.x0,e.clientY-D.y0)<14)return;
      const src=D.kind==='disk'?topDisk(D.from):pz.querySelector(`[data-sv="${D.v}"]`);if(!src){drags.delete(e.pointerId);return}
      const r=src.getBoundingClientRect(),cs=getComputedStyle(src),el=src.cloneNode(true);el.className=src.className.replace(/\b(lift|drop|pz-hint|pz-no|pz-pop)\b/g,'')+' pz-ghost';
      el.removeAttribute('data-sv');el.style.width=(r.width||60)+'px';el.style.height=(r.height||30)+'px';el.style.fontSize=cs.fontSize;D.w=r.width||60;D.h=r.height||30;D.el=el;D.moved=true;
      if(D.kind==='disk'){if(H.held&&H.held.from===D.from)H.held=null;tone(520,.05,'triangle');hanoi()}else{tone(600,.04,'sine');pz.appendChild(el)}}
    const a=pz.getBoundingClientRect();D.el.style.transform=`translate(${e.clientX-a.left-D.w/2}px,${e.clientY-a.top-D.h*.8}px) rotate(-3deg) scale(1.08)`;
    const over=overAt(D,e.clientX,e.clientY);if(over!==D.over){D.over&&D.over.classList.remove('pz-over');over&&over.classList.add('pz-over');D.over=over}});
  const dragEnd=(e,cancel)=>{const D=drags.get(e.pointerId);if(!D)return;drags.delete(e.pointerId);if(!D.moved)return;D.el.remove();D.over&&D.over.classList.remove('pz-over');
    if(D.kind==='disk'){const to=cancel?-1:pegAt(e.clientX,e.clientY);quiet={kind:'disk',ids:[D.from,to],until:performance.now()+400};if(to>=0&&to!==D.from)tryMove(D.from,to);if(mode==='hanoi')hanoi()}
    else{const c=cancel?null:cellAt(e.clientX,e.clientY);quiet={kind:'num',ids:[D.v],until:performance.now()+400};if(c&&mode==='sudoku'){suPick(c[0],c[1]);place(c[0],c[1],D.v)}}};
  g.listen(window,'pointerup',e=>dragEnd(e,false));g.listen(window,'pointercancel',e=>dragEnd(e,true));
  const dropAll=()=>{for(const D of drags.values())if(D.el)D.el.remove();drags.clear();area.querySelector('.pz-win')?.remove()};
  /* a row, column or box finished with no clashes gets its own little party, once */
  function cheerUnits(r,c){const n=SU.n,bw=n===4?2:3,bh=2,r0=r-r%bh,c0=c-c%bw,G=SU.grid;
    const units=[['r'+r,[...Array(n)].map((_,i)=>[r,i])],['c'+c,[...Array(n)].map((_,i)=>[i,c])],['b'+r0+c0,[...Array(n)].map((_,i)=>[r0+((i/bw)|0),c0+i%bw])]];let k=0;
    for(const [id,cells] of units){if(SU.cheered.has(id))continue;const vals=cells.map(([y,x])=>G[y][x]);if(vals.includes(0)||new Set(vals).size!==n)continue;SU.cheered.add(id);
      g.later(()=>{if(mode!=='sudoku')return;chime(4+SU.cheered.size%5);for(const [y,x] of cells){const el=pz.querySelector(`[data-sc="${y},${x}"]`);if(el){el.classList.add('pz-row');const b=el.getBoundingClientRect();burst(b.left+b.width/2,b.top+b.height/2,4,undefined,3,'star')}}},140*k++)}}
  function suHint(){const n=SU.n;for(let r=0;r<n;r++)for(let c=0;c<n;c++){if(SU.grid[r][c])continue;const can=[];for(let v=1;v<=n;v++)if(ok(SU.grid,r,c,v))can.push(v);if(can.length===1)return[r,c,can[0]]}
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!SU.grid[r][c])return[r,c,SU.sol[r][c]];return null}
  ex.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;tone(560,.07,'triangle');if(t.dataset.hn||t.dataset.next||t.dataset.ln||t.dataset.sn||t.id==='bnew')dropAll();
    if(t.dataset.hn||t.dataset.next)hanoiNew(+(t.dataset.hn||t.dataset.next));if(t.dataset.ln)lightsNew(+t.dataset.ln);if(t.id==='bnew')binNew();if(t.dataset.sn)suNew(+t.dataset.sn);
    if(t.id==='hhint'&&!H.done){H.held=null;H.hints++;H.tip=hanoiNext();ui.hint(H.tip?`Move the top disk from the ${['left','middle','right'][H.tip.from]} peg to the ${['left','middle','right'][H.tip.to]} peg.`:'',3500);hanoi()}
    if(t.id==='lhint'&&!LO.done){LO.hints++;const todo=LO.gen.map((v,i)=>v^LO.pressed[i]?i:-1).filter(i=>i>=0);LO.tip=todo.length?pick(todo):-1;ui.hint('Try the glowing one!',2500);lights()}
    if(t.id==='spic'){SU.pic=!SU.pic;sudoku()}
    if(t.id==='shint'&&!SU.done){const h=suHint();if(h){SU.hints++;SU.tip=h;suPick(h[0],h[1]);ui.hint('Only one fits in the glowing square. Which one?',3500);sudoku()}}});
  bindChips(ui.top,'pz',m=>{mode=m;dropAll();({hanoi:()=>hanoiNew(),lights:()=>lightsNew(young?Math.min(4,3+PL()):3+PL()),binary:binNew,sudoku:()=>suNew()})[m]();ui.hint({hanoi:'Move the tower to the right peg, one disk at a time!',lights:'Tap a light. It flips itself and its neighbors. Turn them all off!',binary:'Tap the bulbs to turn them on. Add up the lit numbers to make the target!',sudoku:'Each row, column and box needs every number once. Tap a square, then a number.'}[m],4500,true)});
  hanoiNew(PL()>=2?4:players.youngest()<6&&PL()===0?2:3);ui.hint('Move the tower to the right peg, one disk at a time!',4500);
  g.hint=()=>{if(mode==='hanoi'&&!H.done){const m=hanoiNext();if(!m)return null;return pz.querySelector(`[data-peg="${H.held?m.to:m.from}"]`)}
    if(mode==='lights')return pz.querySelector('.lamp.on');if(mode==='binary')return pz.querySelector('.bit:not(.on)');if(mode==='sudoku')return pz.querySelector('.sc:not(.fx2):empty')||null;return null};
  function gridNav(sel,n,k){const cells=[...pz.querySelectorAll(sel)],i=Math.max(0,cells.indexOf(document.activeElement)),r=(i/n)|0,c=i%n;
    const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[k];if(!d)return false;const nr=clamp(r+d[0],0,n-1),nc=clamp(c+d[1],0,n-1);cells[nr*n+nc]?.focus();return true}
  g.key(e=>{const k=e.key;
    if(mode==='hanoi'&&/^[1-3]$/.test(k)){pz.querySelector(`[data-peg="${+k-1}"]`).click();return true}
    if(mode==='lights'){if(gridNav('[data-lamp]',LO.n,k))return true}
    if(mode==='binary'&&/^[1-8]$/.test(k)){const b=pz.querySelector(`[data-bit="${8-+k}"]`);if(b){b.click();return true}}
    if(mode==='binary'&&k.toLowerCase()==='n'){ex.querySelector('#bnew').click();return true}
    if(mode==='sudoku'){if(gridNav('[data-sc]',SU.n,k)){const a=document.activeElement;if(a&&a.dataset.sc)a.click();setTimeout(()=>pz.querySelector('.sc.sel')?.focus(),0);return true}
      const padOf=v=>pz.querySelector(`.spad[data-side="${SU.sel?half(SU.sel[1]):0}"] [data-sv="${v}"]`);
      if(/^[1-6]$/.test(k)&&+k<=SU.n&&SU.sel){padOf(k).click();pz.querySelector('.sc.sel')?.focus();return true}
      if((k==='Backspace'||k==='Delete'||k==='0')&&SU.sel){padOf(0).click();pz.querySelector('.sc.sel')?.focus();return true}}
    return false});
  GAMES.puzzles._debug={H,LO,BI,SU,press,hanoiNext,suHint,tryMove,bestOf,drags,setMode(m){stage.querySelector(`[data-pz="${m}"]`).click()},countSol};
}});
