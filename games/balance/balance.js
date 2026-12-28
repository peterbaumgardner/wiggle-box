/* ============================================================
   BALANCE SCALE — algebra with mystery boxes, and torque
   ============================================================ */
defineGame('balance',{
init(stage,g){
  const LEVELS=[[1,2,0,5],[1,4,0,9],[2,0,0,8],[2,1,0,7],[3,2,0,14],[1,6,2,2],[2,5,3,1],[4,3,2,11],[3,1,1,9],[5,2,3,10]];
  let fixedLv=false,tips=0,mode='alg',li=learn.spot('balance'),x=0,L,R,tilt=0,tiltV=0,steps=[],hist=[],solved=false,frame=0,fly=[];
  /* look and feel state: when each thing on a pan dropped in (for the plop), fingers holding a thing, the glow after a
     good move, the = badge pop, which pan is being read out */
  let born={},bornQ=0,gen=0,readL=0,readR=0,glowT=-1e4,badgeT=-1e4,lastBal=true,speakT=-1e4,solvedT=0;const holds=new Map();
  const calm=typeof calmMotion==='function'&&calmMotion();
  // torque mode
  let tq={left:[],right:[],pick:1,bank:[],ang:0,av:0,solved:false};let tqGlowT=-1e4;
  const ui=labShell(stage,{label:'Scale',top:`${chips('mode',[['alg','📦 Mystery box'],['torque','🎢 Seesaw']],'alg')}<span class="sep"></span><span class="lvl" id="lv"></span>
    <button class="pbtn small" id="hear">🔊 Hear it</button><button class="pbtn small" id="undo">↩ Undo</button><button class="pbtn small" id="split" hidden>÷ Split into groups</button><button class="pbtn small" id="next">➜ Next</button>`,
    panel:`<div id="tqbank" class="keep" hidden></div><div class="fx big hot" id="eqc"><span class="tag">The scale says</span><div class="row" id="eq"></div><div class="row note" id="how"></div></div>
      <div class="fx"><span class="tag">Your steps</span><div id="steps"></div></div>
      <div class="fx" id="rule"><span class="tag">The secret</span><div class="row">Whatever you do to one side, do to the other side too.</div></div>`});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  const xC='#9A5BFF',uC='#FFC83D',INK='#1D1842';
  const sideStr=s=>{const p=[];if(s.b)p.push(s.b===1?V('x',xC):`<span class="num">${s.b}</span>${V('x',xC)}`);if(s.u||!s.b)p.push(`<span class="num">${s.u}</span>`);return p.join(' + ')};
  const weight=s=>s.b*x+s.u;
  const now=()=>performance.now();
  /* ---------- the puzzle, said out loud ----------
     Every sentence is a literal or a one-number template, so tools/voice-lines.mjs finds it and the warm voice records
     it (its scan matches "sayN(" in eq.sayN too, for 0 to 20). eq.sayN only builds the text; the whole line is said once,
     so the sentences play back to back. */
  const eq={sayN:(t,n)=>String(t).replace('{n}',learn.numWord(n))};
  function sideLine(s,first){const p=[];
    if(s.b>1)p.push(first?eq.sayN('This side has {n} boxes.',s.b):eq.sayN('The other side has {n} boxes.',s.b));
    else if(s.b===1)p.push(first?'This side has one box.':'The other side has one box.');
    if(s.b){if(s.u>1)p.push(eq.sayN('And {n} coins.',s.u));else if(s.u===1)p.push('And one coin.')}
    else if(s.u>1)p.push(first?eq.sayN('This side has {n} coins.',s.u):eq.sayN('The other side has {n} coins.',s.u));
    else if(s.u===1)p.push(first?'This side has one coin.':'The other side has one coin.');
    else p.push(first?'This side is empty.':'The other side is empty.');
    return p.join(' ')}
  /* read the scale: left pan, then right pan (each glows while it is read), then the question or how it stands */
  function readScale(intro,end){const a=sideLine(L,true),b=sideLine(R,false),w=t=>t?t.split(' ').length*380+250:0;
    speakT=now()+w(intro);readL=w(a);readR=readL+w(b);say([intro,a,b,end].filter(Boolean).join(' '))}
  function readSeesaw(intro){const tl=tor(tq.left);readL=readR=0;
    say([intro,tl<=20?eq.sayN('This side pushes {n}.',tl):'',tl<=20?'Hang blocks on the other side to match it!':'Make the seesaw level!'].filter(Boolean).join(' '))}
  /* ---------- algebra mode ---------- */
  function loadAlg(i){li=i;/* past the ten fixed levels the puzzles keep growing: bigger x, more boxes, boxes on both sides more often */
    /* capped so a pan never holds more than 20 coins: big piles made tiny coins too small to tap, and every number the
       scale reads out stays at 20 or under, so it is a recorded clip */
    /* just hard enough (learn.level('math.algebra'), a staircase: up after three levels solved with no tip, down after two
       with tips). The level number only goes up; what changes is how many coins hide in a box. On the ten fixed levels
       a child who is finding it hard gets the same puzzle with smaller boxes (x at most 2, then 3, then 4), and one who
       solves cleanly gets one more coin per box. Made-up levels grow only as fast as the staircase lets them. */
    const ez=fixedLv?3:learn.level('math.algebra',10);
    const lv=LEVELS[i]||(()=>{const k=Math.min(i-LEVELS.length,2*ez);for(let t=0;;t++){const xx=rint(2,Math.min(9,6+(k>>1))),a=rint(2,Math.min(6,4+(k>>1))),c=k>2&&Math.random()<.6?rint(1,a-1):rint(0,a-1),b=rint(0,Math.min(12,6+k)),d=(a-c)*xx+b;
      if((d<=20&&a+b<=18&&c+d<=24)||t>400)return[a,b,c,d]}})();
    let [a,b,c,d]=lv;x=(d-b)/(a-c);if(!Number.isInteger(x)||x<=0){x=rint(2,8);d=(a-c)*x+b}
    if(i<LEVELS.length){const nx=ez<3?Math.min(x,2+ez):ez>=4?x+1:x;if(nx!==x&&(a-c)*nx+b<=20&&(a-c)*nx+b>=0){x=nx;d=(a-c)*x+b}}
    L={b:a,u:b};R={b:c,u:d};hist=[];steps=[];solved=false;tilt=0;tiltV=0;tips=0;gen++;holds.clear();born={};lastBal=true;
    g.later(()=>{if(mode==='alg'&&!solved&&li===i)readScale(li===0?'Each purple box hides the same number of coins. Take the same thing from both sides, so it stays balanced!':'',
      'How many coins hide in each box?')},700);
    g.later(()=>{if(mode==='alg')thud()},380);
    stage.querySelector('#lv').textContent=`Level ${li+1}`;log();sync()}
  function log(){if(weight(L)===weight(R))steps.push(`${sideStr(L)} = ${sideStr(R)}`)}
  function sync(){if(mode!=='alg')return;const bal=weight(L)===weight(R);
    if(bal!==lastBal){badgeT=now();lastBal=bal}
    panel.querySelector('#eq').innerHTML=`${sideStr(L)} <b style="color:${bal?'#1FA463':'#E8384F'}">${bal?'=':'≠'}</b> ${sideStr(R)}`;
    panel.querySelector('#eqc').classList.toggle('hot',bal);
    panel.querySelector('#steps').innerHTML=steps.map((s,i)=>`<div class="row">${i?'<span class="note">then</span>':''} ${s}</div>`).join('');
    const canSplit=bal&&!solved&&((L.u===0&&L.b>1&&R.b===0&&R.u%L.b===0)||(R.u===0&&R.b>1&&L.b===0&&L.u%R.b===0));
    stage.querySelector('#split').hidden=!canSplit;
    if(bal&&!solved&&((L.b===1&&L.u===0&&R.b===0)||(R.b===1&&R.u===0&&L.b===0))){solved=true;solvedT=now();holds.clear();
      learn.spot('balance',li+1);const lv=li;g.later(()=>{if(mode!=='alg'||li!==lv||!solved)return;panel.querySelector('#steps').innerHTML+=`<div class="row"><b>${V('x',xC)} = <span class="num">${x}</span></b> 🎉</div>`;
        const box=items.find(o=>o.kind==='b'),r=cv.getBoundingClientRect();
        win(stage,box?r.left+box.x:null,box?r.top+box.y:null,`x = ${x}`,true);learn.tried('balance','math.algebra',tips===0,'x='+x);g.later(()=>learn.sayN('Each box hides {n} coins!',x),600);g.later(()=>{if(mode==='alg'&&li===lv)loadAlg(li+1)},3400);noise(.3,1200,1,.1)},500)}}
  /* take one thing off a pan. idx: which slot a finger took (so other children's held things keep their slot) */
  function take(side,kind,idx){learn.played('balance','math.algebra');if(solved)return;const s=side==='L'?L:R;if(!s[kind])return;hist.push(JSON.stringify([L,R,steps.length]));s[kind]--;
    for(const [id,h] of holds)if(h.side===side&&h.kind===kind){if(idx==null?h.idx>=s[kind]:h.idx===idx)holds.delete(id);else if(idx!=null&&h.idx>idx)h.idx--}
    /* the pan that got lighter springs up a little, so every single tap moves the scale */
    tiltV+=(side==='L'?1:-1)*(kind==='b'?.035:.02)*(calm?.3:1);
    kind==='b'?thud():plink(1.15);
    const was=steps.length,balBefore=hist.length<2||(()=>{const[l0,r0]=JSON.parse(hist[hist.length-1]);return weight(l0)===weight(r0)})();log();
    if(steps.length>was){/* balanced again: good move, and each good move rings a higher note */chime(Math.min(steps.length,10));glowT=now();glowBurst();if(!balBefore)say('Balanced again!')}
    else{tone(260,.22,'sine',.12,0,170);
      /* tipping it is a miss to learn from: said once per tip, counted for the record */if(balBefore){tips++;say('It tips! Take the same thing from the other side.')}}sync()}
  function split(){const n=L.u===0?L.b:R.b;hist.push(JSON.stringify([L,R,steps.length]));gen++;holds.clear();
    if(L.u===0){L.b=1;R.u/=n}else{R.b=1;L.u/=n}steps.push(`<span class="note">÷ ${n} on both sides:</span> ${sideStr(L)} = ${sideStr(R)}`);
    born={};tone(520,.1,'triangle');tone(780,.14,'triangle',.15,.08);glowT=now();say(eq.sayN('Split both sides into {n} groups.',n));sync()}
  /* a few soft sparks over the middle of the scale when it comes level (on the shared confetti layer) */
  function glowBurst(){try{const r=cv.getBoundingClientRect();burst(r.left+dims.w/2,r.top+dims.h*.36,calm?3:12,['#3BD98A','#FFE27A','#fff'],4,'glow')}catch(e){}}
  stage.querySelector('#undo').addEventListener('click',()=>{if(mode==='torque'){if(tq.solved)return;tq.right.pop();tone(400,.08,'triangle');syncTq();return}const h=hist.pop();if(!h)return;const[l,r,n]=JSON.parse(h);L=l;R=r;steps.length=n;solved=false;gen++;holds.clear();sync();sfxSlide(false)});
  stage.querySelector('#split').addEventListener('click',split);
  stage.querySelector('#next').addEventListener('click',()=>{mode==='alg'?loadAlg(li+1):loadTq(tq.lvl+1)});
  stage.querySelector('#hear').addEventListener('click',()=>{if(mode==='alg'){const bal=weight(L)===weight(R);readScale('',solved?'':bal?'They weigh the same.':'They do not weigh the same.')}else readSeesaw('')});
  /* layout of things on the pans (for drawing and tapping). Slots stay put while a thing plops in, so a tap always lands. */
  let items=[];
  function layoutAlg(cx,py,side){const s=side==='L'?L:R,out=[];const n=s.b+s.u,per=Math.max(4,Math.ceil(Math.sqrt(n*2))),sz=Math.min(42,dims.w*.045);
    const kinds=[...Array(s.b).fill('b'),...Array(s.u).fill('u')],t=now();
    for(const kind of ['b','u']){const k=side+kind,a=born[k]||(born[k]=[]),cnt=s[kind];a.length=Math.min(a.length,cnt);
      while(a.length<cnt){bornQ=Math.max(t,bornQ+38);a.push(calm?0:bornQ)}if(bornQ>t+700)bornQ=t+700}
    let ib=0,iu=0;
    kinds.forEach((kind,k)=>{const row=Math.floor(k/per),inRow=Math.min(per,n-row*per),col=k%per,idx=kind==='b'?ib++:iu++;
      out.push({kind,side,idx,born:born[side+kind][idx]||0,x:cx+(col-(inRow-1)/2)*sz*1.05,y:py-sz*.55-row*sz*1.02,sz})});return out}
  const heldAt=it=>{for(const h of holds.values())if(h.side===it.side&&h.kind===it.kind&&h.idx===it.idx)return h;return null};
  /* ---------- torque mode ---------- */
  const TQ=[{l:[[3,2]],bank:[3]},{l:[[4,3]],bank:[2,6]},{l:[[2,5],[1,2]],bank:[3,4]},{l:[[3,4]],bank:[2,2,2]},{l:[[5,2],[2,4]],bank:[3,6]},{l:[[4,5]],bank:[5,1,3]}];
  function loadTq(i){tq.lvl=i;const L0=TQ[i]||(()=>{const m=rint(1,5),d=rint(1,5),bm=pick([1,2,3,4,5].filter(v=>(m*d)%v===0&&(m*d)/v<=5));return{l:[[m,d]],bank:[bm,rint(1,5)]}})();
    tq.left=L0.l.map(([m,d])=>({m,d,t:now()}));tq.right=[];tq.bank=L0.bank.slice();tq.pick=tq.bank[0];tq.solved=false;stage.querySelector('#lv').textContent=`Level ${i+1}`;drawBank();syncTq();
    g.later(()=>{if(mode==='torque'&&tq.lvl===i&&!tq.solved)readSeesaw(i===0?'A block far from the middle pushes harder. Weight times distance is the push.':'')},600)}
  const tor=a=>a.reduce((s,o)=>s+o.m*o.d,0);
  function drawBank(){const el=panel.querySelector('#tqbank');el.innerHTML=`<p class="tagline">Your blocks: tap one, then tap a peg on the right</p><div class="pbar">${tq.bank.map((m,i)=>`<button class="opt ${tq.pick===m&&!tq.used?.includes(i)?'on':''}" data-blk="${i}">${'■'.repeat(Math.min(m,6))} ${m}<span class="unit">&nbsp;kg</span></button>`).join('')}</div>`}
  panel.querySelector('#tqbank').addEventListener('click',e=>{const b=e.target.closest('[data-blk]');if(!b)return;tq.pick=tq.bank[+b.dataset.blk];tq.pi=+b.dataset.blk;
    panel.querySelectorAll('[data-blk]').forEach(o=>o.classList.toggle('on',o===b));tone(560,.07,'triangle')});
  function hang(d){tq.right.push({m:tq.pick,d,t:now()});tq.av+=(calm?.004:.018)*Math.min(tq.pick,4)/2;tone(300+d*80,.1,'triangle');thud();syncTq();
    const tl=tor(tq.left),tr=tor(tq.right);if(tr!==tl&&tr<=20)say(eq.sayN('Now that side pushes {n}.',tr))}
  function syncTq(){const tl=tor(tq.left),tr=tor(tq.right),bal=tl===tr;
    panel.querySelector('#eq').innerHTML=`${tq.left.map(o=>`<span class="num" style="color:#E8384F">${o.m}</span>×<span class="num" style="color:#2F6FE0">${o.d}</span>`).join(' + ')} = <span class="num">${tl}</span> <b style="color:${bal?'#1FA463':'#E8384F'}">${bal?'=':tl>tr?'>':'<'}</b> <span class="num">${tr}</span>${tq.right.length?' = '+tq.right.map(o=>`<span class="num" style="color:#E8384F">${o.m}</span>×<span class="num" style="color:#2F6FE0">${o.d}</span>`).join(' + '):''}`;
    panel.querySelector('#steps').previousElementSibling.textContent='The rule';panel.querySelector('#steps').innerHTML=`<div class="row">${V('m','#E8384F')}<sub>1</sub>·${V('d','#2F6FE0')}<sub>1</sub> = ${V('m','#E8384F')}<sub>2</sub>·${V('d','#2F6FE0')}<sub>2</sub></div><div class="row note">weight × distance from the middle</div>`;
    if(bal&&tq.right.length&&!tq.solved){tq.solved=true;tqGlowT=now();const lv=tq.lvl;g.later(()=>{if(mode!=='torque'||tq.lvl!==lv)return;chime(6);win(stage,null,null,'Balanced!');g.later(()=>{if(mode==='torque'&&tq.lvl===lv)loadTq(lv+1)},2200)},600)}}
  function setMode(m){mode=m;gen++;holds.clear();panel.querySelector('#steps').previousElementSibling.textContent='Your steps';panel.querySelector('#tqbank').hidden=m!=='torque';panel.querySelector('#rule').hidden=m==='torque';
    stage.querySelector('#split').hidden=true;
    panel.querySelector('#how').textContent=m==='alg'?'Tap a box or a coin (or drag it off) to take it off the scale. Make one side just a single box. Each purple box weighs the same.':'Weight × distance must match on both sides. Far from the middle pushes harder.';
    if(m==='alg')loadAlg(li);else loadTq(tq.lvl||0)}
  bindChips(ui.top,'mode',setMode);
  /* ---------- input ----------
     Mystery box: each finger can pick up its own box or coin. A quick tap takes it off; a drag carries it, and letting go
     away from its pan takes it off (back over its pan puts it back). Several children can hold things at once. */
  const panAt=side=>{const W=dims.w,H=dims.h,cx=W/2,cy=H*.36,arm=Math.min(W*.36,H*.75),sg=side==='L'?-1:1;const ex=cx+sg*arm*Math.cos(tilt),ey=cy+sg*arm*Math.sin(tilt);return{x:ex,y:ey+H*.28,w:arm*.75}};
  fingers(cv,{down(f){
    if(mode==='alg'){if(solved)return;const it=items.slice().reverse().find(o=>!heldAt(o)&&Math.abs(o.x-f.x)<o.sz*.6&&Math.abs(o.y-f.y)<o.sz*.6);
      if(it){holds.set(f.id,{side:it.side,kind:it.kind,idx:it.idx,x:f.x,y:f.y,ox:it.x-f.x,oy:it.y-f.y,sz:it.sz,gen,moved:false,t:now()});tone(it.kind==='b'?520:900,.05,'triangle',.08)}return}
    // torque: tap a peg on the right side to hang the chosen block, or a hung block to take it back
    /* tap a peg to hang the chosen block (again to stack another); tap the blocks hanging under a peg to take the last one back */
    if(tq.solved)return;const g0=geomTq();for(let d=1;d<=5;d++){const px=g0.cx+Math.cos(g0.a)*d*g0.sp,py=g0.cy+Math.sin(g0.a)*d*g0.sp;
      const at=[];tq.right.forEach((o,k)=>{if(o.d===d)at.push(k)});
      if(at.length&&Math.abs(f.x-px)<g0.sp*.45&&f.y>py+g0.sp*.35&&f.y<py+g0.sp*(.6+at.length*.55)){tq.right.splice(at[at.length-1],1);tq.av-=calm?.003:.012;tone(400,.08,'triangle');syncTq();return}
      if(Math.hypot(f.x-px,f.y-(py+10))<g0.sp*.55){hang(d);return}}},
    move(f){const h=holds.get(f.id);if(!h)return;h.x=f.x;h.y=f.y;if(Math.hypot(f.x-f.sx,f.y-f.sy)>14)h.moved=true},
    up(f){const h=holds.get(f.id);if(!h)return;holds.delete(f.id);if(h.gen!==gen||mode!=='alg'||solved||f.cancelled)return;
      const s=h.side==='L'?L:R;if(h.idx>=s[h.kind])return;
      if(h.moved){const p=panAt(h.side);if(Math.abs(f.x-p.x)<p.w*.55&&f.y>p.y-dims.h*.22&&f.y<p.y+30){tone(480,.07,'triangle',.1);return}/* back on its pan: put back */
        fly.push({kind:h.kind,side:h.side,sz:h.sz,x:f.x+h.ox,y:f.y+h.oy,vx:f.vx*.6+(h.side==='L'?-1:1)*2,vy:Math.min(f.vy*.6,-3),l:1,r:0,vr:(h.side==='L'?-1:1)*.15})}
      else{const it=items.find(o=>o.side===h.side&&o.kind===h.kind&&o.idx===h.idx);const o=it||{x:f.x,y:f.y,sz:h.sz};
        fly.push({kind:h.kind,side:h.side,sz:o.sz,x:o.x,y:o.y,vy:-6,vx:(h.side==='L'?-1:1)*3,l:1,r:0,vr:(h.side==='L'?-1:1)*.12})}
      take(h.side,h.kind,h.idx)}});
  /* ---------- drawing ---------- */
  function geomTq(){const W=dims.w,H=dims.h;return{cx:W/2,cy:H*.48,sp:Math.min(W*.085,H*.14),a:tq.ang}}
  const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
  /* squash and stretch after a thing lands: returns k (sx = 1+k, sy = 1-k) and the drop height above its slot */
  function plop(t0,t){if(!t0||calm)return{k:0,dy:0};const a=(t-t0)/1000;if(a<0)return{k:0,dy:-9999};
    if(a<.26){const p=a/.26;return{k:-.12*(1-p),dy:-90*(1-p*p)}}const p=(a-.26)/.42;if(p>1)return{k:0,dy:0};return{k:.26*(1-p)*Math.cos(p*Math.PI*2.2),dy:0}}
  function background(W,H){const gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#E6F1FF');gr.addColorStop(.7,'#FDFBF4');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba(255,255,255,.55)';for(const [fx,fy,fr] of [[.12,.16,.09],[.86,.12,.07],[.72,.3,.05],[.25,.42,.04]]){ctx.beginPath();ctx.arc(W*fx,H*fy,Math.min(W,H)*fr,0,7);ctx.fill()}
    ctx.fillStyle='#EADFC2';ctx.fillRect(0,H*.88,W,H*.12);ctx.fillStyle='#F3EBD6';ctx.fillRect(0,H*.88,W,6);ctx.strokeStyle='#CDBF9C';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,H*.88);ctx.lineTo(W,H*.88);ctx.stroke()}
  function shadow(x,y,w,a=.13){ctx.fillStyle=`rgba(29,24,66,${a})`;ctx.beginPath();ctx.ellipse(x,y,Math.max(4,w),Math.max(2,w*.18),0,0,7);ctx.fill()}
  /* the scale's own face on the pivot: eyes look at the heavier side, smiles when level */
  function face(x,y,r,look,happy,t){ctx.fillStyle='#FFC83D';ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(x-r*.35,y-r*.38,r*.28,0,7);ctx.fill();
    const blink=Math.sin(t/900)>.985;const ex=clamp(look,-1,1)*r*.16;
    for(const s of [-1,1]){ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x+s*r*.36,y-r*.12,r*.2,blink?r*.04:r*.24,0,0,7);ctx.fill();ctx.lineWidth=2;ctx.stroke();
      if(!blink){ctx.fillStyle=INK;ctx.beginPath();ctx.arc(x+s*r*.36+ex,y-r*.08,r*.1,0,7);ctx.fill()}}
    ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();
    if(happy)ctx.arc(x,y+r*.18,r*.34,.15*Math.PI,.85*Math.PI);else{ctx.ellipse(x,y+r*.42,r*.13,r*.15,0,0,7)}ctx.stroke();ctx.lineCap='butt'}
  function badge(x,y,bal,t){const p=clamp((t-badgeT)/350,0,1),s=1+(1-p)*.45*Math.sin(p*Math.PI)+(bal?.04*Math.sin(t/260):0),r=22*s;
    ctx.save();ctx.translate(x,y);ctx.rotate(bal?0:-.12+.05*Math.sin(t/120));ctx.fillStyle=bal?'#24C786':'#FF5A6E';ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.font=`900 ${r*1.25}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bal?'=':'≠',0,2);ctx.restore()}
  function drawBlock(x,y,m,sz,t0,t){const h=sz*(.6+m*.18),q=plop(t0,t),k=q.dy<-1000?0:q.k;ctx.save();ctx.translate(x,y);ctx.scale(1-k*.6,1+k);
    const col=['#FF4F7B','#FF8A2B','#FFC83D','#24C786','#18BFD6','#9A5BFF'][m%6];ctx.fillStyle=col;ctx.strokeStyle=INK;ctx.lineWidth=3;
    rr(-sz/2,0,sz,h,7);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.35)';rr(-sz/2+4,3,sz-8,Math.max(3,h*.16),4);ctx.fill();
    ctx.fillStyle='rgba(29,24,66,.15)';rr(-sz/2+3,h-Math.max(4,h*.18),sz-6,Math.max(3,h*.15),4);ctx.fill();
    ctx.fillStyle=INK;for(const s of [-1,1]){ctx.beginPath();ctx.arc(s*sz*.17,h*.3,Math.max(1.6,sz*.055),0,7);ctx.fill()}
    ctx.font=`900 ${sz*.36}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(m,0,h*.66);ctx.restore();return h}
  function draw(){
    const W=dims.w,H=dims.h,t=now();ctx.setTransform(dims.d,0,0,dims.d,0,0);background(W,H);
    if(mode==='alg'){
      const diff=weight(R)-weight(L),bal=diff===0,target=.32*Math.tanh(diff/5);tiltV+=(target-tilt)*.08;tiltV*=.85;tilt+=tiltV;
      const cx=W/2,cy=H*.36,arm=Math.min(W*.36,H*.75),ca=Math.cos(tilt),sa=Math.sin(tilt),fy=H*.88;
      // stand: chunky base, post and a soft shadow
      shadow(cx,fy+4,90,.12);ctx.strokeStyle=INK;ctx.lineWidth=4;
      ctx.fillStyle='#9AA6D6';rr(cx-14,cy,28,fy-14-cy,8);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.35)';rr(cx-9,cy+18,6,fy-50-cy,3);ctx.fill();
      ctx.fillStyle='#7E8BB8';rr(cx-78,fy-22,156,26,12);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.3)';rr(cx-68,fy-18,136,6,3);ctx.fill();
      // the level glow after a good move, and a soft green glow while it is level
      const ga=clamp(1-(t-glowT)/900,0,1);if(ga>0&&!calm){ctx.strokeStyle=`rgba(59,217,138,${ga*.7})`;ctx.lineWidth=10*ga+2;ctx.beginPath();ctx.arc(cx,cy,30+(1-ga)*arm*.9,0,7);ctx.stroke()}
      // beam
      ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt);if(bal){ctx.shadowColor='rgba(59,217,138,.75)';ctx.shadowBlur=14+6*Math.sin(t/300)}
      ctx.fillStyle='#C98B4F';ctx.strokeStyle=INK;ctx.lineWidth=4;rr(-arm-10,-11,arm*2+20,22,11);ctx.fill();ctx.shadowBlur=0;ctx.stroke();
      ctx.fillStyle='#E4AE75';rr(-arm,-7,arm*2,6,3);ctx.fill();ctx.fillStyle='rgba(29,24,66,.18)';rr(-arm,4,arm*2,4,2);ctx.fill();
      for(const s of [-1,1]){ctx.fillStyle='#7E8BB8';ctx.beginPath();ctx.arc(s*arm,0,7,0,7);ctx.fill();ctx.stroke()}ctx.restore();
      items=[];
      for(const side of ['L','R']){const sgn=side==='L'?-1:1,ex=cx+sgn*arm*ca,ey=cy+sgn*arm*sa,pw=arm*.75,py=ey+H*.28;
        shadow(ex,fy+6,pw*.36*clamp(1-(fy-py)/(H*.6),.4,1),.1);
        const rt=t-speakT,reading=rt<0?'':rt<readL?'L':rt<readR?'R':'';
        ctx.strokeStyle='#5B5F86';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex-pw/2+6,py-2);ctx.moveTo(ex,ey);ctx.lineTo(ex+pw/2-6,py-2);ctx.moveTo(ex,ey);ctx.lineTo(ex,py-6);ctx.stroke();
        if(reading===side){ctx.fillStyle=`rgba(255,200,61,${.25+.15*Math.sin(t/150)})`;ctx.beginPath();ctx.ellipse(ex,py-H*.06,pw*.62,H*.11,0,0,7);ctx.fill()}
        ctx.strokeStyle=INK;ctx.lineWidth=4;const pg=ctx.createLinearGradient(0,py,0,py+16);pg.addColorStop(0,'#B9C3EC');pg.addColorStop(1,'#7E8BB8');ctx.fillStyle=pg;
        ctx.beginPath();ctx.ellipse(ex,py,pw/2,16,0,0,Math.PI);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle='#D6DCF5';ctx.beginPath();ctx.ellipse(ex,py,pw/2,5,0,0,7);ctx.fill();ctx.stroke();
        items.push(...layoutAlg(ex,py,side))}
      const box1=solved?items.find(o=>o.kind==='b'):null;
      if(box1){/* the answer box: golden rays behind it and a little hop */const a=t/1400,R0=box1.sz*1.5;ctx.save();ctx.translate(box1.x,box1.y);ctx.fillStyle='rgba(255,200,61,.35)';
        for(let i=0;i<10;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R0*1.6,a+i*Math.PI/5,a+i*Math.PI/5+.22);ctx.closePath();ctx.fill()}
        ctx.fillStyle='rgba(255,226,122,.5)';ctx.beginPath();ctx.arc(0,0,R0*.8,0,7);ctx.fill();ctx.restore()}
      for(const it of items){if(heldAt(it))continue;const q=plop(it.born,t);if(q.dy<-1000)continue;
        drawItem(it.x,it.y+q.dy-(it===box1&&!calm?Math.abs(Math.sin((t-solvedT)/170))*8:0),it.kind,it.sz,q.k)}
      for(const h of holds.values()){if(h.gen!==gen)continue;shadow(h.x+h.ox,h.y+h.oy+h.sz*.7,h.sz*.4,.15);drawItem(h.x+h.ox,h.y+h.oy-4,h.kind,h.sz*1.18,.04*Math.sin(t/90))}
      for(let i=fly.length-1;i>=0;i--){const o=fly[i];o.x+=o.vx;o.y+=o.vy;o.vy+=.5;o.l-=.03;o.r+=o.vr||0;if(o.l<=0){fly.splice(i,1);continue}ctx.globalAlpha=Math.max(0,o.l);
        ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.r||0);drawItem(0,0,o.kind,o.sz*(.7+.3*o.l),0);ctx.restore();ctx.globalAlpha=1}
      face(cx,cy,19,diff/3,bal,t);if(!solved)badge(cx,cy-52,bal,t);
      if(box1){ctx.fillStyle='#fff';ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.arc(box1.x,box1.y-box1.sz*1.15,box1.sz*.7,0,7);ctx.fill();ctx.stroke();
        ctx.fillStyle=xC;ctx.font=`900 ${box1.sz*.75}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(x,box1.x,box1.y-box1.sz*1.15)}
    }else{
      const tl=tor(tq.left),tr=tor(tq.right),bal=tl===tr&&tq.right.length>0;const target=.3*Math.tanh((tr-tl)/8);tq.av+=(target-tq.ang)*.06;tq.av*=.88;tq.ang+=tq.av;
      const G=geomTq(),fy=H*.88;shadow(G.cx,fy+4,100,.12);ctx.strokeStyle=INK;ctx.lineWidth=4;
      ctx.fillStyle='#7E8BB8';ctx.beginPath();ctx.moveTo(G.cx,G.cy);ctx.lineTo(G.cx-56,fy);ctx.lineTo(G.cx+56,fy);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.moveTo(G.cx-4,G.cy+20);ctx.lineTo(G.cx-34,fy-6);ctx.lineTo(G.cx-20,fy-6);ctx.closePath();ctx.fill();
      const ga=clamp(1-(t-tqGlowT)/1100,0,1);if(ga>0&&!calm){ctx.strokeStyle=`rgba(59,217,138,${ga*.7})`;ctx.lineWidth=10*ga+2;ctx.beginPath();ctx.arc(G.cx,G.cy,30+(1-ga)*G.sp*5,0,7);ctx.stroke()}
      ctx.save();ctx.translate(G.cx,G.cy);ctx.rotate(G.a);if(bal){ctx.shadowColor='rgba(59,217,138,.75)';ctx.shadowBlur=16}
      ctx.fillStyle='#C98B4F';rr(-G.sp*5.6,-11,G.sp*11.2,22,11);ctx.fill();ctx.shadowBlur=0;ctx.stroke();ctx.fillStyle='#E4AE75';rr(-G.sp*5.4,-7,G.sp*10.8,6,3);ctx.fill();
      for(let d=-5;d<=5;d++){if(!d)continue;ctx.fillStyle=d>0?'#2F6FE0':'#7E8BB8';ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.arc(d*G.sp,0,6,0,7);ctx.fill();ctx.stroke();
        ctx.fillStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(d*G.sp,-26,11,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=INK;ctx.font='900 14px Nunito,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(Math.abs(d),d*G.sp,-25)}ctx.restore();
      for(const [arr,sg] of [[tq.left,-1],[tq.right,1]]){const stack={};for(const o of arr){const px=G.cx+Math.cos(G.a)*o.d*sg*G.sp,py=G.cy+Math.sin(G.a)*o.d*sg*G.sp+12;const off=stack[o.d]||0;
        ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py-4);ctx.lineTo(px,py+off+6);ctx.stroke();stack[o.d]=off+drawBlock(px,py+off+6,o.m,G.sp*.62,o.t,t)+4}}
      face(G.cx,G.cy,17,(tr-tl)/6,tl===tr,t);
      // pulsing pegs to tap
      if(!tq.solved)for(let d=1;d<=5;d++){const px=G.cx+Math.cos(G.a)*d*G.sp,py=G.cy+Math.sin(G.a)*d*G.sp;ctx.strokeStyle=`rgba(47,111,224,${.3+.3*Math.sin(frame*.1+d)})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(px,py+20,G.sp*.32,0,7);ctx.stroke()}
    }
  }
  /* a mystery box (purple crate with peeking eyes and its x) or a gold coin; k squashes it after a landing */
  function drawItem(x,y,kind,sz,k=0){ctx.save();ctx.translate(x,y+sz*.42*k);ctx.scale(1+k,1-k);ctx.strokeStyle=INK;ctx.lineWidth=3;
    if(kind==='b'){const s=sz*.92;ctx.fillStyle=xC;rr(-s/2,-s/2,s,s,8);ctx.fill();ctx.stroke();
      ctx.fillStyle='#7A3FE0';rr(-s/2+1.5,-s/2+1.5,s-3,s*.2,6);ctx.fill();ctx.fillStyle='rgba(255,255,255,.3)';rr(-s/2+4,-s/2+s*.26,s*.14,s*.5,3);ctx.fill();
      for(const e of [-1,1]){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(e*s*.18,-s*.12,s*.11,0,7);ctx.fill();ctx.fillStyle=INK;ctx.beginPath();ctx.arc(e*s*.18,-s*.1,s*.055,0,7);ctx.fill()}
      ctx.fillStyle='#fff';ctx.font=`900 ${sz*.46}px 'STIX Two Text',serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('x',0,s*.2)}
    else{const r=sz*.42;ctx.fillStyle='#E9A21E';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=uC;ctx.beginPath();ctx.arc(0,-1,r*.78,0,7);ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-1,r*.6,Math.PI*1.05,Math.PI*1.55);ctx.stroke();
      ctx.fillStyle=INK;ctx.font=`900 ${sz*.45}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('1',0,1)}
    ctx.restore()}
  function resize(){dims=fitCanvas(cv)}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  setMode('alg');ui.hint('Each purple box hides the same number. Find it!',5000);
  kbPointer(g,cv);
  g.key(e=>{const k=e.key.toLowerCase();if(k==='z'||k==='backspace'){stage.querySelector('#undo').click();return true}if(k==='n'){stage.querySelector('#next').click();return true}
    if(k==='h'){stage.querySelector('#hear').click();return true}
    if(mode==='alg'){const m={q:['L','b'],w:['L','u'],o:['R','b'],p:['R','u']}[k];if(m){take(...m);return true}if(k==='s'||k==='/'){const b=stage.querySelector('#split');if(!b.hidden){b.click();return true}}}
    if(mode==='torque'&&/^[1-5]$/.test(k)){if(tq.solved)return true;hang(+k);return true}
    if(k==='1'||k==='2'){if(mode==='alg'&&/^[12]$/.test(k)){ui.top.querySelectorAll('[data-mode]')[+k-1].click();return true}}return false});
  g.loop(()=>{frame++;draw()});
  GAMES.balance._debug={get L(){return L},get R(){return R},get x(){return x},take,split,get solved(){return solved},setMode,get tq(){return tq},get items(){return items},geomTq,get li(){return li},get holds(){return holds.size},set fixed(v){fixedLv=!!v}};
}});
