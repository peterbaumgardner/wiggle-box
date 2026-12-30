/* ============================================================
   PUZZLE BOX: the temple of the monkeys. Free play in the hall, Tower of Hanoi, Lights Out, Binary, Sudoku.
   The four puzzles are page elements dressed as carved stone (puzzles.css); the hall behind them, its monkeys and the loose
   toys of Free play are drawn on the canvas (second half of this file).
   ============================================================ */
defineGame('puzzles',{
init(stage,g){
  let mode='play';const pic=(n,px=30)=>art.html('puzzles',n,px),calm=calmMotion();
  const ui=labShell(stage,{label:'Puzzle',top:`${chips('pz',[['play',pic('i-play')+' Play'],['hanoi',pic('i-tower')+' Tower'],['lights',pic('i-lights')+' Lights out'],['binary',pic('i-binary')+' Binary'],['sudoku',pic('i-grid')+' Number grid']],'play')}<span class="sep"></span><span id="ex" class="pbar"></span>`,panel:'<div id="pn"></div>'});
  const {cv,panel,area}=ui;area.insertAdjacentHTML('beforeend','<div class="pzl" id="pz"></div>');const pz=area.querySelector('#pz'),pn=panel.querySelector('#pn'),ex=stage.querySelector('#ex');
  const COL=['#FF4F5E','#FF8A2B','#FFC83D','#24C786','#18BFD6','#3E67F0','#9A5BFF','#FF7FC8'];
  const theme=m=>{pz.className='pzl pz-box pz-m-'+m+(dims.h>dims.w*1.02?' pz-tall':'');fit()};
  /* ---------- medals: gold, silver or bronze for each tower size and board, kept per child between visits ---------- */
  const MD=learn.firsts('puzzles.medal'),RANK={g:3,s:2,b:1},ICON=(m,px)=>pic('medal-'+m,px);
  const bestOf=k=>MD.has(k+'g')?'g':MD.has(k+'s')?'s':MD.has(k+'b')?'b':'';
  const shelf=k=>{const m=bestOf(k);return m?` <span class="pz-md">${ICON(m,18)}</span>`:''};
  function award(key,m,html){const before=bestOf(key),fresh=!before||RANK[m]>RANK[before];MD.add(key+m);
    area.querySelector('.pz-win')?.remove();const d=document.createElement('div');d.className='pz-win pz-w-'+m;d.setAttribute('role','status');
    d.innerHTML=`<div class="pz-rays"></div><div class="pz-medal">${ICON(m,104)}</div>${fresh?'<div class="pz-new">NEW</div>':''}<div class="pz-podium">${['b','s','g'].map(k=>`<span class="${k===m?'on':''}">${ICON(k,k===m?34:26)}</span>`).join('')}</div><div class="pz-wtxt">${html}</div>`;
    area.appendChild(d);party2();g.later(()=>d.classList.add('out'),2400);g.later(()=>d.remove(),2800);return fresh}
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
  /* one strip of little towers instead of six buttons: pick how tall by looking */
  const sizes=on=>`<span class="pz-sizes">${[2,3,4,5,6,7].map(n=>`<button class="opt pz-size ${n===on?'on':''}" data-hn="${n}" aria-label="${n} disks">${pic('stack-'+n,34)}${shelf('h'+n)}</button>`).join('')}</span>`;
  function hanoi(){const min=2**H.n-1;
    theme('hanoi');ex.innerHTML=sizes(H.n)+(H.done?(H.best&&H.n<7?`<button class="pbtn small pz-next" data-next="${H.n+1}">${pic('i-next',26)} Try ${H.n+1}</button>`:`<button class="pbtn small" data-next="${H.n}">${pic('i-again',26)} Again</button>`):`<button class="pbtn small" id="hhint">${pic('i-hint')} Hint</button>`);
    pz.innerHTML=`<div class="hanoi ${H.done?'pz-won':''}" style="--n:${H.n}">${H.pegs.map((p,i)=>`<button class="peg ${H.held&&H.held.from===i?'from':''} ${H.tip&&H.tip.from===i?'pz-hint':''} ${H.tip&&H.tip.to===i?'pz-to':''} ${i===2?'pz-home':''}" data-peg="${i}"><span class="pole"></span><span class="pz-base"></span>${p.map((d,k)=>{const top=k===p.length-1;return`<span class="disk ${H.held&&H.held.from===i&&top?'lift':''} ${H.drop===i&&top?'drop':''} ${H.bad===i&&top?'pz-no':''} ${dragging(i)&&top?'pz-gone':''}" style="--w:${30+d*(60/H.n)}%;--r:var(--ring${d});--f:var(--face${d%4});--k:${k}"><b>${d}</b></span>`}).join('')}</button>`).join('')}</div>`;reghost();H.drop=-1;H.bad=-1;
    patchPanel(pn,`<div class="fx big hot"><span class="tag">Moves</span><div class="row"><span class="num">${H.moves}</span> &nbsp;<span class="note">fewest possible: ${min}</span></div></div>
      <div class="fx"><span class="tag">Fewest moves</span><div class="row">2<sup>${V('n','#9A5BFF')}</sup> − 1 = 2<sup>${H.n}</sup> − 1 = <span class="num">${min}</span></div><div class="row note">${[1,2,3,4,5,6,7].map(n=>`${n} → ${2**n-1}`).join(' · ')}</div></div>
      <div class="fx"><span class="tag">Rules</span><div class="row">Move the whole tower to the right peg. Never put a big disk on a small one.</div></div>
      <div class="fx"><span class="tag">The secret (recursion)</span><div class="row">To move ${V('n','#9A5BFF')} disks: move ${V('n','#9A5BFF')}−1 out of the way, move the big one, then move ${V('n','#9A5BFF')}−1 back on top.</div></div>`)}
  /* ---------- Lights Out ---------- */
  const PL=()=>learn.level('think.plan',2),young=players.youngest()<7;
  const LO={n:3,b:[],moves:0,pressed:[],gen:[],tip:-1,done:false,hints:0,flip:null,hit:-1};
  function lightsNew(n=LO.n){LO.n=n;LO.b=Array(n*n).fill(0);LO.pressed=Array(n*n).fill(0);LO.gen=Array(n*n).fill(0);LO.tip=-1;LO.moves=0;LO.done=false;LO.hints=0;LO.flip=null;LO.hit=-1;const k=n===3?rint(2,4):rint(4,9);for(let i=0;i<k;i++){const j=rint(0,n*n-1);press(j,true);LO.gen[j]^=1}LO.pressed.fill(0);if(LO.b.every(v=>!v))lightsNew(n);else lights()}
  function press(i,silent){learn.played('puzzles','think.plan');const n=LO.n,x=i%n,y=(i/n)|0;const fl=[];for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<n&&Y<n){LO.b[Y*n+X]^=1;fl.push(Y*n+X)}}if(!silent){LO.moves++;LO.pressed[i]^=1;LO.flip=fl;LO.hit=i}}
  function lights(){const on=LO.b.filter(Boolean).length;theme('lights');ex.innerHTML=(young?[3,4]:[3,4,5]).map(n=>`<button class="opt ${n===LO.n?'on':''}" data-ln="${n}">${n} × ${n}${shelf('l'+n)}</button>`).join('')+`<button class="pbtn small" id="lhint">${pic('i-hint')} Hint</button>`;
    pz.innerHTML=`<div class="lgrid ${on?'':'pz-won'}" style="--n:${LO.n}">${LO.b.map((v,i)=>`<button class="lamp ${v?'on':''} ${LO.tip===i?'pz-hint':''} ${LO.flip&&LO.flip.includes(i)?(LO.hit===i?'pz-hit':'pz-flip'):''}" data-lamp="${i}" style="--k:${(i%LO.n)+((i/LO.n)|0)}"></button>`).join('')}</div>`;LO.flip=null;LO.hit=-1;
    patchPanel(pn,`<div class="fx big hot"><span class="tag">Lights still on</span><div class="row"><span class="num">${on}</span> &nbsp;<span class="note">${LO.moves} presses</span></div></div>
      <div class="fx"><span class="tag">How it works</span><div class="row">Each press flips a light and its four neighbors.</div></div>
      <div class="fx"><span class="tag">Clever fact</span><div class="row">Pressing twice = not pressing.</div><div class="row">on + 1 + 1 = on</div><div class="row note">So order never matters. Only which buttons you press an odd number of times.</div></div>
      <div class="fx"><span class="tag">Possible boards</span><div class="row">2<sup>${LO.n*LO.n}</sup> = <span class="num">${(2**(LO.n*LO.n)).toLocaleString('en-US')}</span></div></div>`);
    if(on===0&&!LO.done){LO.done=true;learn.tried('puzzles','think.plan',LO.moves<=LO.gen.filter(Boolean).length+2,LO.n+'x'+LO.n);if(LO.n>=4)rewards.discover('puzzles.lights','💡','Switched off a '+LO.n+' by '+LO.n+' board');
      const opt=LO.gen.filter(Boolean).length,m=LO.moves<=opt&&!LO.hints?'g':LO.moves<=opt+4?'s':'b';win(stage,null,null,null,true);award('l'+LO.n,m,`${pic('i-lights',34)} <b>${LO.moves}</b> taps`);
      say({g:'Lights out! Gold medal! Every light is off.',s:'Lights out! Silver medal! Can you do it with fewer taps?',b:'Lights out! Bronze medal! Can you do it with fewer taps?'}[m]);g.later(()=>{if(mode==='lights'&&LO.done)lightsNew()},2400)}}
  /* ---------- Binary ---------- */
  const BI={bits:Array(8).fill(0),target:0,lvl:0,done:false,last:-1};
  function binNew(){const mx=BI.lvl<3?15:BI.lvl<6?63:255;BI.target=rint(1,mx);BI.bits.fill(0);BI.done=false;binary();learn.sayN('Light the bulbs that add up to {n}!',BI.target)}
  function binary(){const v=BI.bits.reduce((s,b,i)=>s+(b<<(7-i)),0),used=BI.lvl<3?4:BI.lvl<6?6:8;fireLight=BI.bits.filter(Boolean).length;theme('binary');ex.innerHTML=`<button class="pbtn small" id="bnew">${pic('i-dice')} New number</button>`;
    pz.innerHTML=`<div class="bintarget pz-goal">Make <b>${BI.target}</b></div><div class="bins" style="--u:${used}">${BI.bits.map((b,i)=>{const w=2**(7-i);return i<8-used?'':`<button class="bit ${b?'on':''} ${BI.last===i?'pz-pop':''}" data-bit="${i}"><span class="bv">${w}</span><span class="pz-fire"></span><span class="bb">${b}</span></button>`}).join('')}</div>
      <div class="bintarget sm ${v===BI.target?'pz-yes':''}">Now: <b>${v}</b></div>`;BI.last=-1;
    patchPanel(pn,`<div class="fx big hot"><span class="tag">In binary</span><div class="row"><span class="num">${BI.bits.slice(8-used).join('')}</span><sub>2</sub> = <span class="num">${v}</span><sub>10</sub></div><div class="row note">Read it like any number: the biggest place is on the left.</div></div>
      <div class="fx"><span class="tag">Add up the lit bulbs</span><div class="row">${BI.bits.map((b,i)=>b?2**(7-i):null).filter(Boolean).join(' + ')||'0'} = <span class="num">${v}</span></div></div>
      <div class="fx"><span class="tag">Each bulb is double</span><div class="row">2<sup>0</sup>=1, 2<sup>1</sup>=2, 2<sup>2</sup>=4 … 2<sup>7</sup>=128</div><div class="row note">Computers store every number, picture and song with only 0s and 1s.</div></div>
      <div class="fx"><span class="tag">Biggest number</span><div class="row">${used} bulbs: 2<sup>${used}</sup> − 1 = <span class="num">${2**used-1}</span></div></div>`);
    if(v===BI.target&&!BI.done){BI.done=true;BI.lvl++;learn.tried('puzzles','math.place',true,String(BI.target));party2();win(stage,null,null,`${BI.target} = ${BI.bits.slice(8-used).join('')}`);learn.sayN('Yes! The bulbs add up to {n}.',BI.target);g.later(()=>{if(mode==='binary'&&BI.done)binNew()},2200)}}
  /* ---------- Sudoku 4×4 and 6×6 ---------- */
  const PIC=['dog','cat','rabbit','frog','monkey','fox'];
  /* Number grid with two or more children: the grid is split down the middle and each half has its own number pad, so each
     child keeps their own picked square (SU.sels, one per half by column); SU.sel is the square picked last (keys, hint) */
  const split=players.active.length>=2,half=c=>split&&c>=SU.n/2?1:0;
  const SU={n:4,sol:[],grid:[],fixed:[],sel:null,sels:[null,null],done:false,pic:players.youngest()<6,cheered:new Set(),tip:null,hints:0,slips:0,last:null};
  const face=v=>v?(SU.pic?`<i class="pz-ani" style="background-image:var(--ani${v-1})"></i>`:v):'';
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
  function sudoku(){const n=SU.n,bw=n===4?2:3,bh=2;theme('sudoku');ex.innerHTML=`<button class="opt ${n===4?'on':''}" data-sn="4">4 × 4${shelf('s4')}</button>${young?'':`<button class="opt ${n===6?'on':''}" data-sn="6">6 × 6${shelf('s6')}</button>`}<button class="opt ${SU.pic?'on':''}" id="spic">${pic('ani-monkey')} Pictures</button><button class="pbtn small" id="shint">${pic('i-hint')} Hint</button>`;
    const clash=(r,c)=>{const v=SU.grid[r][c];if(!v)return false;SU.grid[r][c]=0;const bad=!ok(SU.grid,r,c,v);SU.grid[r][c]=v;return bad};
    pz.innerHTML=`<div class="sgrid ${split?'pz-sgrid2':''}" style="--n:${n}">${SU.grid.map((row,r)=>row.map((v,c)=>`<button class="sc ${SU.pic?'pic':''} ${SU.tip&&SU.tip[0]===r&&SU.tip[1]===c?'pz-hint':''} ${SU.fixed[r][c]?'fx2':''} ${isSel(r,c)?'sel':''} ${split?'pz-s'+half(c):''} ${clash(r,c)?'bad':''} ${SU.last&&SU.last[0]===r&&SU.last[1]===c&&v?'pz-pop':''} ${c%bw===bw-1&&c<n-1?'br':''} ${r%bh===bh-1&&r<n-1?'bb':''}" data-sc="${r},${c}" style="--t:${v?`var(--tile${v})`:'var(--hole)'}">${face(v)}</button>`).join('')).join('')}</div>
      ${split?'<div class="pz-pads">':''}${(split?[0,1]:[0]).map(sd=>`<div class="spad ${split?'pz-pad pz-s'+sd:''}" data-side="${sd}">${[...Array(n)].map((_,i)=>`<button class="sp ${SU.pic?'pic':''} ${SU.tip&&SU.tip[2]===i+1&&(!split||half(SU.tip[1])===sd)?'pz-hint':''}" data-sv="${i+1}" style="--t:var(--tile${i+1})">${face(i+1)}</button>`).join('')}<button class="sp" data-sv="0" aria-label="Erase" style="--t:var(--blank)"><i class="pz-ani" style="background-image:var(--brush)"></i></button></div>`).join('')}${split?'</div>':''}`;SU.last=null;reghost();
    const empty=SU.grid.flat().filter(v=>!v).length;
    patchPanel(pn,`<div class="fx big hot"><span class="tag">Empty squares</span><div class="row"><span class="num">${empty}</span></div></div>
      <div class="fx"><span class="tag">Rules</span><div class="row">Every row, every column and every box has 1 to ${n} exactly once.</div></div>
      <div class="fx"><span class="tag">Think like a detective</span><div class="row">Find a square where only one number can fit. Rule out, then fill in.</div></div>
      <div class="fx"><span class="tag">Every row adds to</span><div class="row">1 + 2 + … + ${n} = ${frac(`${n} × ${n+1}`,'2')} = <span class="num">${n*(n+1)/2}</span></div></div>`);
    if(!empty&&!SU.done&&SU.grid.every((row,r)=>row.every((v,c)=>!clash(r,c)))){SU.done=true;learn.tried('puzzles','think.plan',!SU.hints&&!SU.slips,SU.n+'x'+SU.n);const m=!SU.hints&&!SU.slips?'g':SU.hints+SU.slips<=2?'s':'b';
      win(stage,null,null,null,true);award('s'+SU.n,m,`${pic(SU.pic?'ani-monkey':'i-grid',34)} <b>${SU.n} × ${SU.n}</b>`);
      say({g:'Solved! Gold medal! Every row and every column has each one once.',s:'Solved! Silver medal! Every row and every column has each one once.',b:'Solved! Bronze medal! Every row and every column has each one once.'}[m]);g.later(()=>{if(mode==='sudoku'&&SU.done)suNew()},2600)}}
  /* ---------- events ---------- */
  pz.addEventListener('click',e=>{const t=e.target;
    const muted=k=>performance.now()<quiet.until&&quiet.kind===k;
    const peg=t.closest('[data-peg]');if(peg&&mode==='hanoi'&&!H.done){const i=+peg.dataset.peg,p=H.pegs[i];if(muted('disk')&&quiet.ids.includes(i))return;
      if(!H.held){if(p.length&&!dragging(i)){H.held={from:i};tone(500+p[p.length-1]*40,.06,'triangle')}}
      else if(i===H.held.from)H.held=null;else tryMove(H.held.from,i);
      hanoi();return}
    const lamp=t.closest('[data-lamp]');if(lamp&&!LO.done){const before=LO.b.filter(Boolean).length;press(+lamp.dataset.lamp);LO.tip=-1;const after=LO.b.filter(Boolean).length;if(after<before){chime(Math.max(0,8-after));if(after<3)wake(after)}else tone(400,.06,'square',.05);lights();return}
    const bit=t.closest('[data-bit]');if(bit&&!BI.done){const i=+bit.dataset.bit;BI.bits[i]^=1;BI.last=BI.bits[i]?i:-1;tone(BI.bits[i]?300+(8-i)*80:200,.07,'square',.05);binary();return}
    const sc=t.closest('[data-sc]');if(sc){const[r,c]=sc.dataset.sc.split(',').map(Number);if(!SU.fixed[r][c]){suPick(r,c);tone(600,.04,'sine');sudoku()}return}
    /* a pad fills the square picked on its own half (one pad when one child plays) */
    const sv=t.closest('[data-sv]'),mine=sv&&(split?SU.sels[+(sv.closest('[data-side]')?.dataset.side||0)]:SU.sel);if(sv&&mine&&!SU.done){if(muted('num')&&quiet.ids.includes(+sv.dataset.sv))return;SU.sel=mine;place(mine[0],mine[1],+sv.dataset.sv)}});
  /* one disk move, from a tap-tap or a drag. A refused move bounces the disk and the peg. */
  function tryMove(from,to){const fromP=H.pegs[from],p=H.pegs[to],d=fromP[fromP.length-1];if(d===undefined||from===to||H.done)return false;
    if(p.length&&p[p.length-1]<d){buzz();H.bad=from;gasp();g.later(()=>{const el=pz.querySelector(`[data-peg="${to}"]`);if(el)shakeEl(el)},0);ui.hint('A big disk cannot go on a smaller one!');return false}
    p.push(fromP.pop());H.moves++;H.held=null;H.drop=to;H.tip=null;tone(400+d*60,.1,'triangle',.15);g.later(()=>tone(180+d*20,.05,'sine',.08),140);
    if(to===2&&p.length>1&&p.every((v,k)=>v===H.n-k)){chime(Math.min(9,p.length));wake(p.length)}
    if(H.pegs[2].length===H.n)hanoiWin();return true}
  function hanoiWin(){H.done=true;const min=2**H.n-1,best=H.moves===min;H.best=best;
    const m=best&&!H.hints?'g':best||H.moves<=min+Math.max(2,Math.ceil(min/2))?'s':'b';
    if(best&&H.n>=4)rewards.discover('puzzles.hanoi','🗼','Moved a '+H.n+'-disk tower in the fewest moves');learn.tried('puzzles','think.plan',best,H.n+' disks');
    const first=!H.stars.has(H.n+(best?'b':''));H.stars.add(H.n+(best?'b':''));
    g.later(()=>{win(stage,null,null,null,best,{star:first});award('h'+H.n,m,`${pic('i-tower',34)} <b>${H.moves}</b> moves`);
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
      g.later(()=>{if(mode!=='sudoku')return;chime(4+SU.cheered.size%5);wake(k);for(const [y,x] of cells){const el=pz.querySelector(`[data-sc="${y},${x}"]`);if(el){el.classList.add('pz-row');const b=el.getBoundingClientRect();burst(b.left+b.width/2,b.top+b.height/2,4,undefined,3,'star')}}},140*k++)}}
  function suHint(){const n=SU.n;for(let r=0;r<n;r++)for(let c=0;c<n;c++){if(SU.grid[r][c])continue;const can=[];for(let v=1;v<=n;v++)if(ok(SU.grid,r,c,v))can.push(v);if(can.length===1)return[r,c,can[0]]}
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!SU.grid[r][c])return[r,c,SU.sol[r][c]];return null}
  ex.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;tone(560,.07,'triangle');if(t.dataset.hn||t.dataset.next||t.dataset.ln||t.dataset.sn||t.id==='bnew')dropAll();
    if((t.dataset.hn||t.dataset.next)&&mode!=='hanoi'){mode='hanoi';setHall('hanoi');ui.top.querySelectorAll('[data-pz]').forEach(b=>b.classList.toggle('on',b.dataset.pz==='hanoi'));ui.hint('Move the tower to the right peg, one disk at a time!',4500)}
    if(t.dataset.hn||t.dataset.next)hanoiNew(+(t.dataset.hn||t.dataset.next));if(t.dataset.ln)lightsNew(+t.dataset.ln);if(t.id==='bnew')binNew();if(t.dataset.sn)suNew(+t.dataset.sn);
    if(t.id==='hhint'&&!H.done){H.held=null;H.hints++;H.tip=hanoiNext();ui.hint(H.tip?`Move the top disk from the ${['left','middle','right'][H.tip.from]} peg to the ${['left','middle','right'][H.tip.to]} peg.`:'',3500);hanoi()}
    if(t.id==='lhint'&&!LO.done){LO.hints++;const todo=LO.gen.map((v,i)=>v^LO.pressed[i]?i:-1).filter(i=>i>=0);LO.tip=todo.length?pick(todo):-1;ui.hint('Try the glowing one!',2500);lights()}
    if(t.id==='spic'){SU.pic=!SU.pic;sudoku()}
    if(t.id==='shint'&&!SU.done){const h=suHint();if(h){SU.hints++;SU.tip=h;suPick(h[0],h[1]);ui.hint('Only one fits in the glowing square. Which one?',3500);sudoku()}}});
  bindChips(ui.top,'pz',m=>{mode=m;dropAll();setHall(m);({play:freePlay,hanoi:()=>hanoiNew(),lights:()=>lightsNew(young?Math.min(4,3+PL()):3+PL()),binary:binNew,sudoku:()=>suNew()})[m]();if(m!=='play')ui.hint({hanoi:'Move the tower to the right peg, one disk at a time!',lights:'Tap a light. It flips itself and its neighbors. Turn them all off!',binary:'Tap the bulbs to turn them on. Add up the lit numbers to make the target!',sudoku:'Each row, column and box needs every number once. Tap a square, then a number.'}[m],4500,true)});
  /* ============================================================ the hall ============================================================
     Everything below lives on the canvas behind the puzzles. The painted hall is copied once to an off-screen canvas; the rest moves. */
  const real=cv.getContext('2d'),nul=document.createElement('canvas').getContext('2d');let ctx=real,lastT=-1,dims=fitCanvas(cv),frame=0,fireLight=0;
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
      draw(c,n,x,y,w,o){o=o||{};const r=o.rot||0,sx=o.sx==null?1:o.sx,sy=o.sy==null?1:o.sy,s=art.size('puzzles',n);if(o.alpha!=null&&o.alpha<=.003)return true;
        if(r<.005&&r>-.005&&sx>0&&sy>0&&s[0]>1){const W=w*sx,H=(o.h||w*s[1]/s[0])*sy,ax=o.ax==null?.5:o.ax,ay=o.ay==null?.5:o.ay;if(blit(c,n,(q,pw,ph)=>art.draw(q,'puzzles',n,pw/2,ph/2,pw,{h:ph}),x-W*(o.flip?1-ax:ax),y-H*ay,W,H,o.flip,o.alpha))return true}
        return art.draw(c,'puzzles',n,x,y,w,o)}}})();
  const D=(n,x,y,w,o)=>Q.draw(ctx,n,x,y,w,o),TAU=Math.PI*2,R0=(a,b)=>a+Math.random()*(b-a),P=art.puffs(220);
  /* the page pieces wear these pictures (puzzles.css) */
  {const v=(k,n)=>{const u=art.css('puzzles',n);if(u)area.style.setProperty('--'+k,`url(${u})`)};for(let i=1;i<8;i++)v('ring'+i,'ring-'+i);'abcd'.split('').forEach((f,i)=>v('face'+i,'face-'+f));for(let i=1;i<7;i++){v('tile'+i,'plaq-'+i);v('ani'+(i-1),'ani-'+PIC[i-1])}
    v('hole','plaq-hole');v('blank','plaq-blank');v('brush','brush');v('polepic','pole');v('plinth','plinth');v('plinthsun','plinth-sun');v('disc1','disc-on');v('disc0','disc-off');v('bowl','bowl');v('fire','fire-a')}
  const H_n=()=>H.n;
  /* sizes of the boards in pixels, from the size of the hall (no container units, so old tablets get them too) */
  function fit(){const W=dims.w,H=dims.h,t=H>W*1.02,low=H<430,top=low?10:clamp(H*.09,40,58),bw=t?W*.94:W*(mode==='hanoi'?.56:.5),bh=(t?H*.7:H*.95)-top,v=(k,x)=>pz.style.setProperty('--'+k,Math.max(1,Math.floor(x))+'px');v('top',top);v('gap',t?H*.29:H*.03);v('bwid',bw);
    const gl=Math.max(2,bw*.012);const lc=Math.floor(Math.min((Math.min(bw,bh)-40)/LO.n-gl,150));v('lg',gl);v('lc',lc);v('lw',LO.n*(lc+Math.floor(gl))+28);
    const side=low&&!t,pad=side?0:clamp(H*.11,52,68)+(split&&!t?0:0);v('sp',pad||44);const room=bh-(side?14:pad*(split&&t?2:1)+58);const sc=Math.floor((Math.min(side?bw*.8:bw-40,room,560)-30)/SU.n-2);v('sc',sc);v('sw',SU.n*(sc+2)+(SU.n===4?7:7)+18);
    const u=BI.lvl<3?4:BI.lvl<6?6:8,w=Math.min(bw/u-14,(bh-196)/1.5,170);v('bw',w);v('bns',u*(Math.floor(w)+8));
    const hh=Math.min(bh,t?bw*1.05:560),base=Math.min(bw/3*.262,hh*.16),rh=Math.min((hh*.86-base)/(H_n()+.8),bw/3*.3,70);v('hh',hh);v('base',base);v('rh',rh);v('pole',hh*.15);v('num',clamp(rh*.42,11,19))}
  const wallPic=new Image(),back=document.createElement('canvas');let backOk=false;wallPic.addEventListener('load',()=>{backOk=true;N.W=0});wallPic.src='games/puzzles/art/bg-temple.webp';
  const GEM=['ruby','turq','lap','jade','amber'],TINT={day:[255,214,140,0],dusk:[92,18,62,.34],night:[12,14,62,.6]};
  const A={gx:0,gy:0,tint:[255,214,140,0],time:'day',spin:0,spinV:0,shake:0,dance:0};let N={},look={x:0,y:0,t:0};
  const mk=o=>Object.assign({s:art.spring(.16,.84)},o);
  const pose=shuffle(['see','hear','speak']),coat=shuffle([0,1,3]);const M=[0,1,2].map(i=>mk({i,pose:pose[i],c:coat[i],alive:0,mood:0,face:'',hop:0,hat:null}));M[rint(0,1)].alive=900;
  const lion=mk({pour:0,heap:R0(.15,.4)}),door=mk({o:0,to:0,t:0,knock:0,inside:'chest',won:false}),snake=mk({up:0,to:0,t:200,hoop:null,ph:0}),gong=mk({}),drum=mk({}),disc=mk({}),bug=mk({x:0,y:0,tx:0,ty:0,a:0,fly:0}),bird=mk({at:0,x:0,y:0,t:300,flip:false}),fires=[mk({lit:1,c:'a'}),mk({lit:1,c:'a'})];
  let vines=[],toys=[],flies=[...Array(9)].map(()=>({x:Math.random(),y:Math.random()*.7,p:Math.random()*9}));
  const setHall=m=>{A.time={lights:'night',binary:'dusk',hanoi:'day',sudoku:'day'}[m]||A.free;for(const q of toys)q.held=null;fireLight=0};A.free=A.time=pick(['day','day','dusk','night']);A.tint=TINT[A.time].slice();
  function build(){const W=dims.w,H=dims.h,t=H>W*1.02,oW=N.oW||W,oH=N.oH||H;N={W,H,tall:t,oW:W,oH:H};
    if(t){N.F=H*.965;N.B=H*.665;N.pw=Math.min(W*.31,H*.3);N.ph=H*.34;N.pb=H*.7}else{N.F=H*.93;N.B=H*.8;N.pw=Math.min(W*.155,H*.4);N.ph=H*.54;N.pb=N.F}
    const pl=N.pw*.98;N.plH=pl*110/420;N.pegs=[-1,0,1].map(i=>({x:W/2+i*N.pw*1.02,y:N.pb-N.plH*.88,w:pl}));N.rh=Math.min(N.ph*.155,N.pw*.27);
    const mh=t?Math.min(H*.27,W*.4):Math.min(H*.42,W*.2);N.mh=mh;Object.assign(M[0],{x:t?mh*.42:W*.185,y:N.F+4,h:mh});Object.assign(M[1],{x:t?W-mh*.42:W*.815,y:N.F+4,h:mh});
    const dh=t?H*.27:H*.5,dw=dh*360/440;Object.assign(door,{x:t?W-dw*.56:W-dw*.56,y:N.B+(t?6:14),w:dw,h:dh});Object.assign(M[2],{x:door.x,y:door.y-dh*.985,h:mh*(t?.56:.5)});
    Object.assign(lion,{x:t?W*.14:W*.075,y:t?H*.25:H*.33,w:t?W*.24:Math.min(W*.13,H*.3)});N.heapX=lion.x+(t?0:W*.012);N.heapW=lion.w*1.25;N.heapY=t?N.B+H*.03:N.F-2;
    const w2=!t||W>600;Object.assign(snake,{x:t?W*.5:W*.945,y:t?H*.875:N.F+6,w:t?mh*.5:H*.2});Object.assign(gong,{x:w2?(t?W*.35:W/2-N.pw*.5):-999,y:t?N.F:N.B+H*.03,w:t?mh*.7:H*.27});Object.assign(drum,{x:w2?(t?W*.65:W/2+N.pw*.51):-999,y:t?N.F:N.B+H*.035,w:t?mh*.55:H*.17});
    Object.assign(disc,{x:W/2,y:t?H*.075:H*.085,w:t?H*.13:H*.2});fires.forEach((f,i)=>Object.assign(f,{x:t?(i?W*.93:W*.07):W*(i?.752:.248),y:t?H*.47:H*.5,w:t?W*.09:H*.085}));
    vines=(t?[[.3,.13,'b'],[.03,.42,'a'],[.72,.12,'b'],[.985,.26,'b']]:[[.315,.36,'b'],[.012,.62,'a'],[.68,.3,'b'],[.985,.4,'a'],[.155,.24,'b']]).map(([x,l,n],i)=>({x:x*W,l:l*H,n:'vine-'+n,a:R0(-.1,.1),v:0,held:null,mk:i===0,s:art.spring(.2,.8)}));
    bug.x=bug.tx=t?W*.5:W*.16;bug.y=bug.ty=H*.2;const c=back.getContext('2d');back.width=Math.max(1,Math.round(W*dims.d));back.height=Math.max(1,Math.round(H*dims.d));c.setTransform(dims.d,0,0,dims.d,0,0);
    c.fillStyle='#b9813f';c.fillRect(0,0,W,H);if(backOk){const k=t?Math.max(W/780,H*.86/900):Math.max(W/1600,H/800),y0=N.B-660*k,w=1600*k,h=900*k,x0=(W-w)/2;if(y0>0)c.drawImage(wallPic,0,0,1600,14,x0,0,w,y0+1);c.drawImage(wallPic,x0,y0,w,h);if(y0+h<H)c.drawImage(wallPic,0,880,1600,20,x0,y0+h-1,w,H-y0-h+2);N.vx=W/2+160*k;N.vy=y0+200*k;N.k=k}
    for(const q of toys){q.x*=W/oW;q.y=q.y*H/oH-8;q.x=clamp(q.x,q.w/2,W-q.w/2);q.peg=-1;q.w*=N.pw/(q.pw||N.pw);q.h*=N.pw/(q.pw||N.pw);q.pw=N.pw}if(!toys.length)scatter();theme(mode)}
  /* ---------- the loose toys: carved rings, animal tiles, fruit, treasure. Boxes that fall, stack, slide and fly. ---------- */
  function toy(n,x,y,o={}){let w,h;const u=N.pw;if(n[0]==='R'){const i=+n[1];w=u*(.46+.075*i);h=N.rh}else if(n[0]==='T'){w=h=u*.34}else{[w,h]={coconut:[.27,.27],mango:[.26,.28],banana:[.36,.25],idol:[.27,.34],crown:[.4,.28],coin:[.17,.17],peel:[.3,.2],cocohalf:[.3,.2]}[n]||[.2,.19];w*=u;h*=u}
    const q=Object.assign({n,x,y,w,h,pw:N.pw,vx:0,vy:0,rot:0,vr:0,held:null,peg:-1,rest:0,s:art.spring(.2,.8),face:'abcd'[rint(0,3)],round:/coco|mango|coin/.test(n)},o);toys.push(q);if(toys.length>26)toys.splice(toys.findIndex(t=>!t.held&&!/^R/.test(t.n)),1);return q}
  function scatter(){toys=[];for(const q of [gong,drum,lion])q.cool=150;if(!N.pegs)return;const rings=shuffle([1,2,3,4,5,6,7]).slice(0,5),[a,b,c]=N.pegs;
    rings.slice(0,3).sort((x,y)=>Math.random()<.65?y-x:x-y).forEach((r,i)=>toy('R'+r,a.x,a.y-N.rh*(i+.5)-2,{peg:0}));toy('R'+rings[3],c.x,c.y-N.rh*.5-2,{peg:2});
    const t=N.tall,L=t?N.W*.36:N.W*.3,Rr=t?N.W*.66:N.W*.7;toy('R'+rings[4],b.x,-N.rh*2,{});
    const an=shuffle([0,1,2,3,4,5]),bx=t?N.W*.5:N.W*.345;toy('T'+an[0],t?N.W*.4:a.x+N.pw*.56,N.F-N.pw*.17);if(!t)toy('T'+an[1],a.x+N.pw*.55,N.F-N.pw*.52);toy('T'+an[2],t?N.W*.62:c.x-N.pw*.52,N.F-N.pw*.17);
    const ex2=shuffle(['coconut','mango','banana','idol','gem-'+pick(GEM),'coconut','banana']);ex2.slice(0,t?2:4).forEach((n,i)=>toy(n,t?N.W*(.34+.3*i):N.W*[.265,.735,.6,.4][i],N.H*R0(-.3,.1),{vr:R0(-.05,.05)}));for(const q of toys)q.fresh=110}
  const boxes=()=>mode==='play'?N.pegs.map(p=>({x:p.x,y:p.y,w:p.w*.94})):[];
  function clack(q,v){if(v<1.6)return;q.s.kick(Math.min(.16,v*.011));const p=q.n[0];if(p==='R')tone(520-q.w*1.1,.12,'triangle',Math.min(.2,v*.02));else if(p==='T')tone(700,.07,'triangle',Math.min(.16,v*.016));else if(/gem|coin|crown|idol/.test(q.n))plink(1.5);else tone(170,.12,'sine',Math.min(.2,v*.02),0,110);if(v>5)for(let i=0;i<5;i++)P.add({x:q.x+R0(-.5,.5)*q.w,y:q.y+q.h/2,vx:R0(-1.6,1.6),vy:R0(-1.2,-.1),life:26,size:R0(5,10),grow:.3,color:'rgba(238,205,150,.5)'})}
  function physics(){const st=boxes(),gone=new Set();toys.sort((a,b)=>(b.y+b.h/2)-(a.y+a.h/2));
    for(let i=0;i<toys.length;i++){const q=toys[i];if(q.held)continue;const oy=q.y+q.h/2;q.vy=Math.min(q.vy+.62,26);if(q.peg>=0){q.x=lerp(q.x,N.pegs[q.peg].x,.4);q.vx=0;q.vr=0;q.rot=lerp(q.rot,0,.3)}q.x+=q.vx;q.y+=q.vy;q.rot+=q.vr;const v=Math.hypot(q.vx,q.vy);
      /* a ring let go over a pole threads itself on */
      if(q.n[0]==='R'&&q.peg<0&&q.vy>0)N.pegs.forEach((p,k)=>{if(Math.abs(q.x-p.x)<q.w*.3&&q.y<p.y-N.rh&&oy>p.y-N.ph*1.35&&Math.abs(q.vx)<13){q.peg=k;tone(880,.15,'sine',.1);q.s.kick(.1)}});
      let fl=N.F,sup=null;if(q.peg>=0&&oy>st[q.peg].y){q.y=st[q.peg].y-q.h/2-1;q.vy=0}if(q.vy>=0){for(const b of st)if(Math.abs(q.x-b.x)<b.w/2+q.w*.1&&oy<=b.y+q.vy+3&&b.y<fl){fl=b.y;sup=b}
        for(let j=0;j<i;j++){const b=toys[j];if(b.held||(q.peg>=0)!==(b.peg>=0)&&(q.peg>=0||b.peg>=0)&&Math.abs(q.x-b.x)>b.w*.45)continue;const top=b.y-b.h/2,ov=Math.min(q.x+q.w/2,b.x+b.w/2)-Math.max(q.x-q.w/2,b.x-b.w/2);if(ov>Math.min(q.w,b.w)*.22&&oy<=top+q.vy+b.h*.4&&top<fl){fl=top;sup=b}}}
      if(q.y+q.h/2>=fl){const hit=q.vy;q.y=fl-q.h/2;clack(q,hit);if(sup&&sup.s&&hit>3)sup.s.kick(.06);q.vy=hit>3?-hit*(q.round?.42:.2):0;q.vx*=q.round?.985:.8;
        if(q.round)q.vr=q.vx/(q.h/2);else{q.vr=0;const r90=Math.round(q.rot/(q.n[0]==='T'?Math.PI/2:Math.PI))*(q.n[0]==='T'?Math.PI/2:Math.PI);q.rot=lerp(q.rot,/gem|T|R|crown|idol|ban|peel/.test(q.n)?r90:q.rot,.25)}
        /* half off the edge of what it stands on: it slides away */
        if(sup&&q.peg<0){const off=q.x-sup.x,lim=(sup.w||0)/2;if(Math.abs(off)>lim*.98||q.round&&Math.abs(off)>4&&sup.h){q.vx+=Math.sign(off)*.5;if(!q.round)q.rot+=Math.sign(off)*.05}}}
      /* side bumps on the floor */
      if(q.peg<0)for(let j=0;j<i;j++){const b=toys[j];if(b.held||b.peg>=0)continue;const dx=q.x-b.x,mw=(q.w+b.w)/2*.94,dy=Math.abs(q.y-b.y),mh=(q.h+b.h)/2;if(Math.abs(dx)<mw&&dy<mh*.6){const p=(mw-Math.abs(dx))*.16*Math.sign(dx||1);q.x+=p;b.x-=p;if(Math.abs(q.vx-b.vx)>3){const t=q.vx;q.vx=b.vx*.6;b.vx=t*.6;clack(b,Math.abs(t))}}}
      if(q.x<q.w/2||q.x>N.W-q.w/2){q.x=clamp(q.x,q.w/2,N.W-q.w/2);if(Math.abs(q.vx)>3)clack(q,Math.abs(q.vx));q.vx*=-.6;q.vr*=-1}
      if(q.fresh>0)q.fresh--;else if(A.live&&v>4.5&&meet(q,v))gone.add(q)}
    if(gone.size)toys=toys.filter(q=>!gone.has(q))}
  const near=(c,x,y,r,dy=0)=>Math.hypot(x-c.x,y-(c.y-dy))<r;
  const spark=(x,y,n=8,f)=>{for(let i=0;i<n;i++)P.add({key:'puzzles',name:f||pick(['coin','gem-ruby','gem-turq','gem-lap','gem-jade','gem-amber']),x,y,vx:R0(-5,5),vy:R0(-8,-2),g:.3,life:rint(34,60),size:N.pw*R0(.05,.1),vr:R0(-.2,.2)})};
  /* two things meet: true = the toy is used up */
  function meet(q,v){for(const m of M)if(near(m,q.x,q.y,m.h*.32,m.h*.5)){if(m.last===q&&m.cool>0)continue;m.last=q;m.cool=60;m.alive=Math.max(m.alive,1200);
        if(/banana|mango|cocohalf/.test(q.n)){m.face='joy';m.mood=110;m.hop=1;squish();tone(500,.1,'triangle',.12,.18);tone(660,.14,'triangle',.12,.3);if(q.n==='banana')toy('peel',m.x+(m.x<N.W/2?1:-1)*m.h*.3,m.y-m.h*.7,{vx:(m.x<N.W/2?1:-1)*R0(2,5),vy:-7});return true}
        if(/^R|crown|cocoh|peel/.test(q.n)&&!m.hat&&q.y<m.y-m.h*.5){m.hat=q;m.face='joy';m.mood=90;boing();return true}
        m.face='wow';m.mood=60;m.s.kick(.2);q.vx=(m.x<N.W/2?1:-1)*R0(5,9);q.vy=-R0(9,13);q.vr=R0(-.2,.2);tone(520,.12,'triangle',.14);return false}
    if(gong.x>0&&near(gong,q.x,q.y,gong.w*.34,gong.w*.45)&&!(gong.cool>0)){hitGong();q.vx*=-.5;return false}
    if(drum.x>0&&near(drum,q.x,q.y,drum.w*.45,drum.w*.6)&&q.vy>0&&!(drum.cool>0)){hitDrum();q.vy=-R0(11,15);return false}
    if(near(lion,q.x,q.y,lion.w*.42)&&!(lion.cool>0)){lion.cool=120;lion.s.kick(.25);noise(.2,500,1,.1);lion.full=q.n;lion.wait=34;return true}
    if(snake.up>.4&&/^R/.test(q.n)&&!snake.hoop&&Math.abs(q.x-snake.x)<snake.w*.7&&q.y<snake.y-snake.w*.7){snake.hoop=q;snake.to=1;snake.t=900;boing();return true}
    for(const f of fires)if(f.lit&&near(f,q.x,q.y,f.w*1.3,f.w*2)){if(q.n==='coconut'){noise(.25,1200,1,.16);tone(300,.2,'triangle',.2,0,900);spark(q.x,q.y,6,'fire-a');toy('cocohalf',q.x-20,q.y,{vx:-4,vy:-9});toy('cocohalf',q.x+20,q.y,{vx:4,vy:-10});return true}if(/gem/.test(q.n)&&f.c==='a'){f.c='c';f.t=1500;f.s.kick(.4);sparkle();return true}}
    return false}
  function hitGong(){gong.cool=40;gong.s.kick(.3);gong.ring=1;tone(131,1.8,'sine',.24);tone(196,1.5,'sine',.12);tone(277,1.1,'triangle',.05);A.shake=14;for(const q of toys)if(!q.held){q.vy-=R0(6,11);q.vx+=R0(-2,2);q.peg=-1;if(!/^R/.test(q.n))q.vr+=R0(-.1,.1)}for(const m of M){if(m.alive){m.face='wow';m.mood=60}m.s.kick(.12)}bird.t=0}
  function hitDrum(){drum.cool=12;drum.s.kick(.3);tone(110,.3,'sine',.28,0,60);noise(.07,400,1,.1);A.dance=Math.min(420,A.dance+110);snake.to=1;snake.t=Math.max(snake.t,300)}
  /* the monkeys: stone until something wakes them */
  function wake(k=0){const m=M[k%2];m.alive=1500;m.face='joy';m.mood=80;m.hop=1;const o=M[(k+1)%2];o.s.kick(.12)}
  function gasp(){for(const m of M)if(m.alive&&m.i<2){m.face='wow';m.mood=50}}
  function party2(){for(const m of M){m.alive=1800;m.face='joy';m.mood=200;m.hop=1}A.spinV=.2;snake.to=1;snake.t=300;g.later(()=>openDoor(),900)}
  /* the secret door */
  function openDoor(){if(door.to)return;door.to=1;door.t=620;door.won=false;door.inside=pick(['chest','chest','crown','scarab','idol','monkey','gems']);noise(1.1,140,1,.2);tone(90,1.1,'triangle',.18,0,150);A.shake=20;for(let i=0;i<10;i++)P.add({x:door.x+R0(-.4,.4)*door.w,y:door.y,vx:R0(-1.5,1.5),vy:R0(-1.5,0),life:60,size:R0(8,18),grow:.3,color:'rgba(226,190,130,.4)'})}
  function takeTreasure(){door.won=true;fanfare();spark(door.x,door.y-door.h*.35,26);door.t=Math.max(door.t,200);const f=(n,i)=>toy(n,door.x-door.w*.2,door.y-door.h*.4,{vx:-R0(5,10)-i,vy:-R0(9,14),vr:R0(-.1,.1)});if(mode==='play'){const k=door.inside;(k==='crown'?['crown','coin']:k==='idol'?['idol','gem-jade']:k==='gems'?['gem-ruby','gem-lap','gem-amber']:k==='monkey'?['banana','mango','banana']:['coin','coin','gem-'+pick(GEM),'crown']).forEach(f)}if(door.inside==='scarab'){bug.fly=1;bug.x=door.x;bug.y=door.y-door.h*.4}}
  /* a tower of three or more, biggest at the bottom, on one pole: the door hears it */
  let proud='';function checkTowers(){if(mode!=='play')return;N.pegs.forEach((p,k)=>{const on=toys.filter(q=>q.peg===k&&!q.held&&Math.abs(q.vy)<1).sort((a,b)=>b.y-a.y);if(on.length<4)return;const id=k+on.map(q=>q.n).join('');if(id===proud||!on.every((q,i)=>!i||+on[i-1].n[1]>+q.n[1]))return;proud=id;on.forEach((q,i)=>g.later(()=>{chime(i*2);q.s.kick(.2);spark(q.x,q.y,3)},i*160));g.later(party2,on.length*160)})}
  /* ---------- fingers ---------- */
  /* A.live: nothing sets off the gong or drum by itself before the first touch */
  const fm=fingers(cv,{down(f){A.live=true;look={x:f.x,y:f.y,t:120};const {x,y}=f,h=f.data;if(!N.pegs)return;
      if(mode==='play'){let b=null;for(const q of toys){if(q.held)continue;const mx=Math.max(q.w/2,24),my=Math.max(q.h/2,20);if(Math.abs(x-q.x)<mx&&Math.abs(y-q.y)<my&&(!b||Math.abs(y-q.y)<Math.abs(y-b.y)))b=q}if(b){b.held=f.id;b.peg=-1;b.gx=b.x-x;b.gy=b.y-y;h.toy=b;b.s.kick(.12);tone(b.n[0]==='R'?640-b.w*1.1:600,.06,'triangle',.12);return}}
      if(near(snake,x,y,snake.w*.6,snake.w*.5)||snake.up>.3&&near(snake,x,y,snake.w*.6,snake.w*1.5)){if(snake.hoop){const q=snake.hoop;snake.hoop=null;if(mode==='play'){Object.assign(q,{x:snake.x,y:snake.y-snake.w*1.9,vx:-7,vy:-9,peg:-1});toys.push(q)}}snake.to=snake.to?0:1;snake.t=500;snake.s.kick(.2);noise(.4,5200,2,.08);return}
      for(const m of M)if(near(m,x,y,m.h*.36,m.h*.45)){m.s.kick(.2);if(m.hat){const q=m.hat;m.hat=null;if(mode==='play'){Object.assign(q,{x:m.x,y:m.y-m.h*1.1,vx:(m.x<N.W/2?1:-1)*R0(3,7),vy:-9,peg:-1,held:null});toys.push(q)}}if(!m.alive){m.alive=1500;m.face='wow';m.mood=50;dust(m);boing()}else{m.face=pick(['joy','joy','wow']);m.mood=80;m.hop=1;tone(600+m.i*90,.09,'triangle',.14,0,900);tone(760+m.i*90,.12,'triangle',.12,.12,1100)}return}
      for(const v of vines){const ex=v.x+Math.sin(v.a)*v.l,ey=Math.cos(v.a)*v.l;if(Math.hypot(x-ex,y-ey-(v.mk?N.mh*.2:0))<(v.mk?N.mh*.34:44)||Math.abs(x-(v.x+Math.sin(v.a)*y))<24&&y<ey){v.held=f.id;h.vine=v;if(v.mk)tone(500,.25,'triangle',.14,0,900);else noise(.15,900,1,.06);return}}
      if(door.o>.7&&near(door,x,y,door.w*.42,door.h*.4)&&!door.won){takeTreasure();return}
      if(Math.abs(x-door.x)<door.w*.42&&y<door.y&&y>door.y-door.h){door.s.kick(.06);thud();tone(140,.1,'triangle',.2);dust({x,y:y+10,h:40});if(++door.knock>=3){door.knock=0;openDoor()}return}
      if(near(lion,x,y,lion.w*.5)){lion.s.kick(.2);lion.pour=lion.pour?0:260;tone(120,.4,'triangle',.2,0,70);noise(.5,300,1,.1);return}
      if(lion.heap>.1&&Math.abs(x-N.heapX)<N.heapW*.5&&y>N.heapY-N.heapW*.6*lion.heap-20&&y<N.heapY+10){lion.heap*=.7;noise(.3,2400,1,.1);for(let i=0;i<16;i++)grain(x,y,R0(-4,4),R0(-6,-1));if(Math.random()<.6){if(mode==='play')toy(pick(['coin','gem-'+pick(GEM),'idol']),x,y-20,{vx:R0(2,6),vy:-R0(9,13),vr:.1});else spark(x,y,6);plink(1.3)}return}
      if(gong.x>0&&mode==='play'&&near(gong,x,y,gong.w*.36,gong.w*.48)){hitGong();return}if(drum.x>0&&mode==='play'&&near(drum,x,y,drum.w*.5,drum.w*.55)){hitDrum();return}
      for(const q of fires)if(near(q,x,y,q.w*1.5,q.w*1.4)){q.lit=q.lit?0:1;q.s.kick(.2);if(q.lit)noise(.35,700,1,.12,0,1800);else noise(.3,1400,1,.08,0,300);return}
      if(near(bug,x,y,40)){bug.fly=1;newBug(true);tone(300,.35,'triangle',.1,0,700);return}
      if(near(bird,x,y,N.pw*.24,N.pw*.18)){bird.s.kick(.25);bird.t=20;tone(900,.1,'triangle',.14,0,600);tone(850,.14,'triangle',.14,.14,500);return}
      if(near(disc,x,y,disc.w*.55)){A.spinV+=.25;disc.s.kick(.15);const o=['day','dusk','night'];A.time=o[(o.indexOf(A.time)+1)%3];A.free=mode==='play'?A.time:A.free;tone({day:660,dusk:494,night:330}[A.time],.7,'sine',.16);sparkle();return}
      /* bare stone: a puff of dust and a knock */
      dust({x,y:y+8,h:30});tone(R0(150,210),.07,'triangle',.12)},
    move(f){look={x:f.x,y:f.y,t:120};const h=f.data;if(h.toy){const q=h.toy;q.vx=f.x+q.gx-q.x;q.vy=f.y+q.gy-q.y;q.x=f.x+q.gx;q.y=Math.min(f.y+q.gy,N.F-q.h/2);q.rot=lerp(q.rot,clamp(q.vx*.02,-.4,.4),.3)}if(h.vine){h.vine.a=clamp(Math.atan2(f.x-h.vine.x,Math.max(30,f.y)),-1.2,1.2);h.vine.v=0}},
    up(f){const h=f.data;if(h.toy){const q=h.toy;q.held=null;q.vx=clamp(f.vx,-24,24);q.vy=clamp(f.vy,-26,20);q.vr=q.round?q.vx*.02:/^[RT]/.test(q.n)?0:q.vx*.012;if(Math.hypot(q.vx,q.vy)<4.5&&meet(q,0))toys=toys.filter(t=>t!==q);learn.played('puzzles','think.plan');h.toy=null}if(h.vine){h.vine.held=null;h.vine.v=clamp(f.vx*.006,-.09,.09);h.vine=null}}});
  const grain=(x,y,vx,vy)=>P.add({x,y,vx,vy,g:.35,life:rint(24,40),size:R0(3,6),color:pick(['#f0c878','#e0b060','#f8dca0'])}),dust=m=>{for(let i=0;i<9;i++)P.add({x:m.x+R0(-.3,.3)*m.h,y:m.y-R0(0,.8)*m.h,vx:R0(-1.5,1.5),vy:R0(-1.4,.2),life:36,size:R0(6,13),grow:.25,color:'rgba(236,208,160,.5)'})};
  function newBug(far){const t=N.tall;bug.tx=N.W*(t?R0(.1,.9):pick([R0(.03,.24),R0(.76,.86)]));bug.ty=N.H*(t?R0(.1,.4):R0(.12,.55));bug.t=far?120:rint(200,500)}
  function playHint(){const q=toys.find(t=>/^R/.test(t.n)&&t.peg===2)||toys[0],r=cv.getBoundingClientRect();return q&&N.pegs?{from:{x:r.left+q.x,y:r.top+q.y},to:{x:r.left+N.pegs[1].x,y:r.top+N.pegs[1].y-N.ph*.8}}:null}
  function freePlay(){theme('play');pz.innerHTML='';ex.innerHTML=(dims.w<760?'':sizes(0))+`<button class="pbtn small" id="ptoys">${pic('i-again',26)} Again</button>`;pn.innerHTML='';A.time=A.free}
  ex.addEventListener('click',e=>{if(e.target.closest('#ptoys')&&mode==='play'){whoosh(true);scatter()}});
  /* ---------- drawing ---------- */
  const pupil=(x,y,r,shut,col='#3a2114')=>{if(shut){ctx.fillStyle='rgba(0,0,0,0)';ctx.strokeStyle=col;ctx.lineWidth=r*.7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-r*1.3,y);ctx.lineTo(x+r*1.3,y);ctx.stroke();return}const tx=A.gx-x,ty=A.gy-y,d=Math.hypot(tx,ty)||1,k=Math.min(1,d/80)*r*.62;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x+tx/d*k,y+ty/d*k,r,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+tx/d*k-r*.32,y+ty/d*k-r*.36,r*.34,0,7);ctx.fill()};
  const glow=(x,y,w,a)=>{ctx.globalCompositeOperation='lighter';D('halo',x,y,w,{alpha:a});ctx.globalCompositeOperation='source-over'};
  const shadow=(x,y,w,a=.32)=>{ctx.fillStyle=`rgba(50,22,8,${a})`;ctx.beginPath();ctx.ellipse(x,y,w,w*.16,0,0,7);ctx.fill()};
  function drawToy(q){const s=q.s.step(),lift=q.held?1.08:1,w=q.w*lift,h=q.h*lift,o={h,rot:q.rot,sx:1+s,sy:1-s};if(q.n[0]==='R'){D('ring-'+q.n[1],q.x,q.y,w,o);D('face-'+q.face,q.x+Math.sin(q.rot)*0,q.y-h*.02,h*1.46,{rot:q.rot,sx:1+s,sy:1-s})}else if(q.n[0]==='T'){const i=+q.n[1];D('plaq-'+(i+1),q.x,q.y,w,o);D('ani-'+PIC[i],q.x,q.y,w*.76,{rot:q.rot,sx:1+s,sy:1-s})}else D(q.n,q.x,q.y,w,o)}
  function drawMonkey(m){const s=m.s.step(),h=m.h,w=h*300/366,al=m.alive>0,dn=A.dance>0?Math.abs(Math.sin(frame*.16+m.i))*.12:0;if(m.cool>0)m.cool--;if(m.mood>0&&--m.mood===0)m.face='';if(al&&--m.alive<=0){m.alive=0;m.pose=pick(['see','hear','speak']);dust(m);thud()}if(m.hop>0)m.hop=Math.max(0,m.hop-.04);
    const face=!al?'':A.dance>0&&!m.face?'joy':m.face==='wow'&&m.c===3?'sit':m.face||'sit',y=m.y-Math.sin(m.hop*Math.PI)*h*.16-dn*h,br=al?Math.sin(frame*.05+m.i*2)*.012:0,rot=A.dance>0&&al?Math.sin(frame*.16+m.i)*.09:0;shadow(m.x,m.y-3,w*.4);
    D(al?`mk${m.c}-${face}`:'stone-'+m.pose,m.x,y,w,{ay:.985,sx:1-s-br,sy:1+s+br,rot});const k=w/300,ey=e=>y-h*(1+s+br)*(.985-e/366);if(al&&face==='sit'||al&&face==='wow'||!al&&m.pose==='speak'){const e=face==='wow'?98:102,sh=(frame+m.i*77)%210<7;for(const ex2 of [118,182])pupil(m.x+(ex2-150)*k+rot*h*.7,ey(e),(face==='wow'?11:9.5)*k,sh,al?'#2a1610':'#7a5428')}
    if(m.hat){const q=m.hat;D(/^R/.test(q.n)?'ring-'+q.n[1]:q.n,m.x+rot*h,ey(q.n==='crown'?14:30)-q.h*.3,Math.min(q.w,w*.72),{h:q.h*Math.min(1,w*.72/q.w),rot:rot-.08})}}
  function drawHall(){const {W,H,F}=N,fr=frame;
    /* sun disc over the opening */
    A.spin+=.0015+A.spinV;A.spinV*=.96;const ds=disc.s.step();glow(disc.x,disc.y,disc.w*2.4,.4+(A.time==='night'?-.15:.1));D('sundisc',disc.x,disc.y,disc.w*(1+ds),{rot:A.spin});D('sunface',disc.x,disc.y,disc.w*.44);
    /* door */
    {if(door.t>0&&--door.t===0){door.to=0;noise(.7,140,1,.16)}const o0=door.o;door.o=lerp(door.o,door.to,.035);if(Math.abs(door.o-door.to)<.004)door.o=door.to;const {x,y,w,h}=door,iw=w*.62,ih=h*.76,s=door.s.step();
      if(door.o>.01){ctx.fillStyle='#2a130c';ctx.fillRect(x-iw/2,y-ih,iw,ih);ctx.save();ctx.beginPath();ctx.rect(x-iw/2,y-ih*door.o,iw,ih*door.o);ctx.clip();glow(x,y-ih*.35,iw*2.4,.8);const b=Math.sin(fr*.07)*.03,k=door.inside;if(k==='monkey'){D('mk2-'+(door.won?'joy':'sit'),x,y-4,iw*.96,{ay:1,sy:1+b});if(!door.won){const kk=iw*.96/300;for(const e of [118,182])pupil(x+(e-150)*kk,y-4-iw*.96*1.22*(1-102/366),9*kk)}D('crown',x,y-iw*1.13,iw*.4,{rot:b})}
          else if(k==='crown'||k==='idol'){D('plinth',x,y,iw*.9,{ay:1});D(k,x,y-iw*.24-Math.abs(b)*60,iw*.62,{ay:1,rot:b,alpha:door.won?.0:1})}else if(k==='gems'){['ruby','lap','amber','jade','turq'].forEach((c,i)=>D('gem-'+c,x+(i%3-1)*iw*.28,y-iw*(.14+(i>2?.25:0)),iw*.32))}else if(k==='scarab'&&!door.won)D('scarab',x,y-iw*.5,iw*.6,{rot:b*3});else D(door.won?'chest-open':'chest',x,y-2,iw*.92,{ay:1,sy:1+b});ctx.restore()}
      ctx.save();ctx.beginPath();ctx.rect(x-iw/2-1,y-ih-1,iw+2,ih+1);ctx.clip();D('door',x+s*40,y-ih*door.o,iw*1.03,{ay:1,h:ih*1.02});ctx.restore();D('doorframe',x,y+2,w,{ay:1,h})}
    drawMonkey(M[2]);
    /* lion spout and its heap of sand */
    {const s=lion.s.step(),w=lion.w;if(lion.cool>0)lion.cool--;if(lion.wait>0&&--lion.wait===0&&lion.full){const n=lion.full;lion.full=null;lion.s.kick(.35);noise(.3,500,1,.2);tone(100,.3,'sine',.28,0,50);if(mode==='play')toy(n,lion.x+w*.4,lion.y+w*.2,{vx:R0(12,18),vy:-R0(5,10),vr:.12});for(let i=0;i<14;i++)grain(lion.x+w*.2,lion.y+w*.25,R0(4,10),R0(-5,1))}
      if(lion.pour>0){lion.pour--;lion.heap=Math.min(1,lion.heap+.0022);for(let i=0;i<2;i++)grain(lion.x+R0(-5,5),lion.y+w*.3,R0(-.5,.5),R0(2,4));ctx.strokeStyle='#eec679';ctx.lineWidth=w*.13;ctx.lineCap='round';const y1=N.heapY-N.heapW*.55*lion.heap,g1=lion.y+w*.3;ctx.beginPath();ctx.moveTo(lion.x,g1);ctx.quadraticCurveTo(lion.x+w*.05+Math.sin(fr*.4)*1.5,(g1+y1)/2,N.heapX,y1+6);ctx.stroke();ctx.strokeStyle='#fbe3ae';ctx.lineWidth=w*.045;ctx.stroke()}
      if(fr%3===0&&lion.heap>.02&&!lion.pour&&lion.heap>.5)lion.heap-=.00008;const hw=N.heapW*(.35+.3*lion.heap),hh=N.heapW*.6*lion.heap+4,hx=N.heapX,hy=N.heapY;ctx.fillStyle='#d9a655';ctx.beginPath();ctx.moveTo(hx-hw,hy);ctx.bezierCurveTo(hx-hw*.5,hy-hh*.3,hx-hw*.3,hy-hh,hx,hy-hh);ctx.bezierCurveTo(hx+hw*.3,hy-hh,hx+hw*.5,hy-hh*.3,hx+hw,hy);ctx.fill();ctx.fillStyle='#f3d08a';ctx.beginPath();ctx.moveTo(hx-hw*.9,hy);ctx.bezierCurveTo(hx-hw*.45,hy-hh*.3,hx-hw*.3,hy-hh*.96,hx-2,hy-hh*.97);ctx.bezierCurveTo(hx-hw*.05,hy-hh*.5,hx-hw*.2,hy-hh*.2,hx-hw*.1,hy);ctx.fill();D('gem-amber',hx+hw*.3,hy-hh*.2,hw*.22,{rot:.5});D('coin',hx-hw*.34,hy-hh*.18,hw*.2);
      D('lion',lion.x,lion.y,w,{sx:1+s,sy:1-s})}
    for(const f of fires){const s=f.s.step(),w=f.w;if(f.t>0&&--f.t===0)f.c='a';if(f.lit){const fl=1+Math.sin(fr*.31+f.x)*.06;glow(f.x,f.y-w*2.2,w*9.2,(A.time==='day'?.34:.7)*(N.tall?.7:1)*(1+Math.sin(fr*.2+f.x)*.1));D('fire-'+(f.c==='c'?'c':(fr+Math.round(f.x))%16<8?'a':'b'),f.x,f.y-w*1.28,w*1.75*(1+s),{ay:.93,sy:fl});if(fr%14===0)P.add({x:f.x+R0(-6,6),y:f.y-w*2.4,vx:R0(-.3,.3),vy:R0(-1.8,-.9),life:40,size:4,color:f.c==='c'?'#8ff0ff':'#ffc04a'})}D('sconce',f.x,f.y,w,{ay:.8})}
    /* scarab */
    {bug.s.step();const dx=bug.tx-bug.x,dy=bug.ty-bug.y,d=Math.hypot(dx,dy);if(--bug.t<0&&d<8)newBug();if(d>6){const v=bug.fly?5:.7;bug.x+=dx/d*v;bug.y+=dy/d*v;bug.a=Math.atan2(dy,dx)+Math.PI/2}else bug.fly=0;const w=(N.tall?W*.1:H*.085)*(bug.fly?1.25:1);if(bug.fly)for(const s of [-1,1])D('scarabwing',bug.x,bug.y,w*1.1,{ax:.04,ay:.7,flip:s<0,sx:1,sy:.4+Math.abs(Math.sin(fr*.9))*.8});D('scarab',bug.x,bug.y,w,{rot:bug.a+Math.sin(fr*.3)*.05})}}
  function drawFront(){const {W,H,F}=N,fr=frame;
    if(mode==='play'){if(gong.cool>0)gong.cool--;if(drum.cool>0)drum.cool--;if(gong.x>0){const s=gong.s.step();shadow(gong.x,gong.y-2,gong.w*.45);D('gong',gong.x,gong.y,gong.w,{ay:1,rot:s*.1,sx:1+s*.25});if(gong.ring>0){gong.ring-=.02;ctx.strokeStyle=`rgba(255,226,140,${gong.ring*.7})`;ctx.lineWidth=5;for(const k of [0,.35]){ctx.beginPath();ctx.arc(gong.x,gong.y-gong.w*.48,gong.w*(.3+(1-gong.ring+k)*.9),0,7);ctx.stroke()}}}if(drum.x>0){const s=drum.s.step();shadow(drum.x,drum.y-2,drum.w*.4);D('drum',drum.x,drum.y,drum.w,{ay:.96,sx:1+s*.5,sy:1-s})}
      N.pegs.forEach((p,i)=>{shadow(p.x,N.pb-2,p.w*.52,.4);D('pole',p.x,p.y+6,N.ph*.15,{ay:1,h:N.ph});D(i===1?'plinth-sun':'plinth',p.x,N.pb,p.w,{ay:1})})}
    /* the snake in the pot */
    {const s=snake.s.step(),w=snake.w;if(--snake.t<0){snake.to=snake.to?0:Math.random()<.5?1:0;snake.t=rint(260,700)}snake.up=lerp(snake.up,snake.to,.06);snake.ph+=A.dance>0?.16:.05;shadow(snake.x,snake.y-4,w*.5);const top=snake.y-w*.86,L=w*1.35*snake.up;if(snake.up>.03){const n=9;for(let i=0;i<n;i++){const u=i/(n-1),sx=snake.x+Math.sin(snake.ph+u*4)*w*.2*u,sy=top+w*.12-L*u;D('snakebit',sx,sy,w*(.36-.09*u));if(snake.hoop&&i===5){const hw=Math.min(snake.hoop.w,w*1.1);D('ring-'+snake.hoop.n[1],sx+Math.sin(fr*.25)*w*.14,sy,hw,{h:w*.2,rot:Math.sin(fr*.25)*.14})}}const hx=snake.x+Math.sin(snake.ph+4)*w*.2,hy=top+w*.12-L-w*.1,fl=hx>A.gx;D('snakehead',hx,hy,w*.66,{flip:fl,rot:Math.sin(snake.ph+4.6)*.12});pupil(hx+(fl?-1:1)*(98/170-.5)*w*.66,hy+(46/150-.5)*w*.58,w*.038,(fr+30)%170<7)}D('pot',snake.x,snake.y,w,{ay:.97,sx:1+s*.5,sy:1-s*.5});if(snake.up>.03){ctx.save();ctx.beginPath();ctx.rect(snake.x-w,snake.y-w*.8,w*2,w);ctx.clip();D('pot',snake.x,snake.y,w,{ay:.97,sx:1+s*.5,sy:1-s*.5});ctx.restore()}}
    for(const v of vines){if(v.mk&&!N.tall){v.x=lerp(v.x,W*(mode==='play'?.315:.2),.06);v.l=lerp(v.l,H*(mode==='play'?.36:.17),.06)}if(!v.held){v.v+=-Math.sin(v.a)*.0042+Math.sin(fr*.013+v.x)*.00018*(calm?0:1);v.v*=.992;v.a+=v.v}const s=v.s.step();D(v.n,v.x,-14,v.l*120/(v.n==='vine-a'?444:324)*1.02,{ay:0,h:v.l+14,rot:-v.a});if(v.mk){const ex2=v.x+Math.sin(v.a)*v.l*.93,ey=Math.cos(v.a)*v.l*.93,w=N.mh*(N.tall?.52:.5),k=w/260;D('mk2-swing',ex2,ey,w,{ax:.45,ay:.07,rot:-v.a*1.5+s});const a=-v.a*1.5,cs=Math.cos(a),sn=Math.sin(a),sh=(fr+20)%230<7;for(const e of [104,148]){const px=(e-117)*k,py=(114-23)*k;pupil(ex2+px*cs-py*sn,ey+px*sn+py*cs,7*k,sh)}}}
    if(mode==='play'){physics();checkTowers();for(const q of toys)if(!q.held&&q.peg<0){const u=clamp(1-(F-q.y-q.h/2)/(H*.5),0,1);if(u>.05)shadow(q.x,F+1,q.w*.48*u,.34*u)}for(const q of toys)if(!q.held)drawToy(q);
      /* toucan: hops from pole to pole */
      {if(--bird.t<0){bird.t=rint(300,700);bird.at=(bird.at+rint(1,2))%3}const p=N.pegs[bird.at],tx=p.x,ty=p.y-N.ph+N.ph*.045,d=Math.hypot(tx-bird.x,ty-bird.y);if(!bird.x){bird.x=tx;bird.y=ty}const fly=d>10;if(fly)bird.flip=tx<bird.x;bird.x=lerp(bird.x,tx,.07);bird.y=lerp(bird.y,ty-(fly?Math.min(50,d*.4):0),.07);const s=bird.s.step(),w=N.pw*.42;D('toucan',bird.x,bird.y,w,{ay:.95,flip:bird.flip,rot:fly?(bird.flip?-1:1)*.25:Math.sin(fr*.04)*.03,sx:1+s,sy:1-s+(fly?Math.sin(fr*.6)*.12:0)});pupil(bird.x+(bird.flip?-1:1)*w*.005,bird.y-w*.87*(.95-56/200),w*.036,(fr+50)%200<7)}}
    else if(bird.x)bird.x=0;
    drawMonkey(M[0]);drawMonkey(M[1]);
    const fw=N.tall?W*.42:H*.42;D('fern-a',-fw*.02,H+fw*.06,fw,{ay:1,rot:Math.sin(fr*.017)*.02});D('fern-b',W+fw*.02,H+fw*.08,fw*.8,{ay:1,rot:Math.sin(fr*.02+1)*.02});if(mode==='play')for(const q of toys)if(q.held)drawToy(q)}
  g.loop((_,T)=>{/* two steps in one displayed frame (slow tablet): the second only moves things, it draws nowhere */ctx=T===lastT?nul:real;lastT=T;frame++;if(dims.w<60||dims.h<60)return;if(N.W!==dims.w||N.H!==dims.h)build();const {W,H}=N;ctx.setTransform(dims.d,0,0,dims.d,0,0);if(look.t>0)look.t--;
    const f0=fm.values().next().value,tx=f0?f0.x:look.t>0?look.x:W/2+Math.sin(frame*.012)*W*.4,ty=f0?f0.y:look.t>0?look.y:H*.55+Math.cos(frame*.019)*H*.3;A.gx=lerp(A.gx||tx,tx,.14);A.gy=lerp(A.gy||ty,ty,.14);if(A.dance>0)A.dance--;
    if(A.shake>0){A.shake--;if(!calm)ctx.translate(Math.sin(A.shake*2.1)*A.shake*.22,Math.cos(A.shake*2.7)*A.shake*.16)}
    ctx.drawImage(back,0,0,W,H);const t=TINT[A.time];for(let i=0;i<4;i++)A.tint[i]=lerp(A.tint[i],t[i],.05);if(A.tint[3]>.01){ctx.fillStyle=`rgba(${A.tint.slice(0,3).map(Math.round)},${A.tint[3].toFixed(3)})`;ctx.fillRect(-20,-20,W+40,H+40)}
    if(A.tint[3]>.45&&N.vx){glow(N.vx,N.vy,170*N.k*2.4,.7);ctx.fillStyle='#fff8dc';ctx.beginPath();ctx.arc(N.vx,N.vy,56*N.k,0,7);ctx.fill()}
    if(fireLight)glow(W/2,H*.5,W*.7,.1+.06*fireLight);drawHall();drawFront();
    if(A.tint[3]>.3)for(const q of flies){const x=(q.x+Math.sin(frame*.006+q.p)*.08)*W,y=(.12+q.y+Math.cos(frame*.009+q.p*2)*.06)*H;glow(x,y,26,.35+.35*Math.sin(frame*.06+q.p*5))}P.draw(ctx)});
  const ro=new ResizeObserver(()=>{dims=fitCanvas(cv);Q.clear();N.W=0;fit()});ro.observe(cv);g.onEnd(()=>ro.disconnect());
  /* the first tower size is ready for when the child picks Tower; the game itself opens in Free play */
  H.n=PL()>=2?4:players.youngest()<6&&PL()===0?2:3;freePlay();
  g.hint=()=>{if(mode==='play')return playHint();if(mode==='hanoi'&&!H.done){const m=hanoiNext();if(!m)return null;return pz.querySelector(`[data-peg="${H.held?m.to:m.from}"]`)}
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
  GAMES.puzzles._debug={H,LO,BI,SU,press,hanoiNext,get mode(){return mode},A,N:()=>N,get toys(){return toys},M,openDoor,hanoiNext,suHint,tryMove,bestOf,drags,setMode(m){stage.querySelector(`[data-pz="${m}"]`).click()},countSol};
}});
