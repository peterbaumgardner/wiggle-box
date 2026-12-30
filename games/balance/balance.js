/* ============================================================
   BALANCE SCALE — algebra with mystery boxes, and torque
   ============================================================ */
defineGame('balance',{
init(stage,g){
  const LEVELS=[[1,2,0,5],[1,4,0,9],[2,0,0,8],[2,1,0,7],[3,2,0,14],[1,6,2,2],[2,5,3,1],[4,3,2,11],[3,1,1,9],[5,2,3,10]];
  const K='balance',ic=(n,px=30)=>art.html(K,n,px);
  let fixedLv=false,tips=0,mode='play',li=learn.spot('balance'),x=0,L,R,tilt=0,tiltV=0,steps=[],hist=[],solved=false,frame=0,fly=[];
  /* look and feel state: when each thing on a pan dropped in (for the plop), fingers holding a thing, the glow after a
     good move, the = badge pop, which pan is being read out */
  let born={},bornQ=0,gen=0,readL=0,readR=0,glowT=-1e4,badgeT=-1e4,lastBal=true,speakT=-1e4,solvedT=0;const holds=new Map();
  const calm=typeof calmMotion==='function'&&calmMotion();
  // torque mode
  let tq={left:[],right:[],pick:1,bank:[],ang:0,av:0,solved:false};let tqGlowT=-1e4;
  const ui=labShell(stage,{label:'Scale',top:`${chips('mode',[['play',ic('monkey',28)+' Play'],['alg',ic('crate',26)+' Mystery box'],['torque',ic('sloth',30)+' Seesaw']],'play')}<span class="sep"></span><span class="lvl" id="lv"></span>
    <button class="pbtn small" id="hear">${ic('i_hear',28)} Hear it</button><button class="pbtn small" id="undo">${ic('i_undo',26)} Undo</button><button class="pbtn small" id="split" hidden>${ic('i_split',30)} Split into groups</button><button class="pbtn small" id="next">${ic('i_next',26)} Next</button><button class="pbtn small" id="mix">${ic('hibi',28)} New friends</button>`,
    panel:`<div id="tqbank" class="keep" hidden></div><div class="fx big hot" id="eqc"><span class="tag">The scale says</span><div class="row" id="eq"></div><div class="row note" id="how"></div></div>
      <div class="fx"><span class="tag">Your steps</span><div id="steps"></div></div>
      <div class="fx" id="rule"><span class="tag">The secret</span><div class="row">Whatever you do to one side, do to the other side too.</div></div>`});
  const {cv,panel}=ui,real=cv.getContext('2d');let ctx=real,dims=fitCanvas(cv);
  /* a slow tablet runs the loop twice for one picture: the second time everything moves on, but nothing is painted (BLANK) */
  const BLANK=new Proxy({globalAlpha:1},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:1}):()=>{},set:(t,k,v)=>(t[k]=v,true)});
  const xC='#7d4fa0';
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
    panel.querySelector('#eq').innerHTML=`${sideStr(L)} <b style="color:${bal?'#2f6b4c':'#b8462f'}">${bal?'=':'≠'}</b> ${sideStr(R)}`;
    panel.querySelector('#eqc').classList.toggle('hot',bal);
    panel.querySelector('#steps').innerHTML=steps.map((s,i)=>`<div class="row">${i?'<span class="note">then</span>':''} ${s}</div>`).join('');
    const canSplit=bal&&!solved&&((L.u===0&&L.b>1&&R.b===0&&R.u%L.b===0)||(R.u===0&&R.b>1&&L.b===0&&L.u%R.b===0));
    stage.querySelector('#split').hidden=!canSplit;
    if(bal&&!solved&&((L.b===1&&L.u===0&&R.b===0)||(R.b===1&&R.u===0&&L.b===0))){solved=true;solvedT=now();holds.clear();
      learn.spot('balance',li+1);const lv=li;g.later(()=>{if(mode!=='alg'||li!==lv||!solved)return;panel.querySelector('#steps').innerHTML+=`<div class="row"><b>${V('x',xC)} = <span class="num">${x}</span></b></div>`;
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
  function glowBurst(){try{const r=cv.getBoundingClientRect();burst(r.left+dims.w/2,r.top+dims.h*.25,calm?3:12,['#f6cd4e','#fdf6e4','#a3b85a'],4,'glow')}catch(e){}}
  stage.querySelector('#mix').addEventListener('click',()=>{stock(true);playSync();leaves(dims.w/2,40,20,9);whoosh(true)});
  stage.querySelector('#undo').addEventListener('click',()=>{if(mode==='torque'){if(tq.solved)return;tq.right.pop();tone(400,.08,'triangle');syncTq();return}const h=hist.pop();if(!h)return;const[l,r,n]=JSON.parse(h);L=l;R=r;steps.length=n;solved=false;gen++;holds.clear();sync();sfxSlide(false)});
  stage.querySelector('#split').addEventListener('click',split);
  stage.querySelector('#next').addEventListener('click',()=>{mode==='torque'?loadTq(tq.lvl+1):loadAlg(li+1)});
  stage.querySelector('#hear').addEventListener('click',()=>{if(mode==='alg'){const bal=weight(L)===weight(R);readScale('',solved?'':bal?'They weigh the same.':'They do not weigh the same.')}else readSeesaw('')});
  /* layout of things on the pans (for drawing and tapping). Slots stay put while a thing plops in, so a tap always lands. */
  let items=[];
  function layoutAlg(cx,py,side){const s=side==='L'?L:R,out=[];const n=s.b+s.u,per=Math.max(3,Math.ceil(Math.sqrt(n*2))),G=geo(),sz=Math.min(98*G.U,G.pw*.88/per/1.05,G.hang*1.2/Math.max(1,Math.ceil(n/per)));
    const kinds=[...Array(s.b).fill('b'),...Array(s.u).fill('u')],t=now();
    for(const kind of ['b','u']){const k=side+kind,a=born[k]||(born[k]=[]),cnt=s[kind];a.length=Math.min(a.length,cnt);
      while(a.length<cnt){bornQ=Math.max(t,bornQ+38);a.push(calm?0:bornQ)}if(bornQ>t+700)bornQ=t+700}
    let ib=0,iu=0;
    kinds.forEach((kind,k)=>{const row=Math.floor(k/per),inRow=Math.min(per,n-row*per),col=k%per,idx=kind==='b'?ib++:iu++;
      out.push({kind,side,idx,born:born[side+kind][idx]||0,x:cx+(col-(inRow-1)/2)*sz*1.05,y:py-sz*.3-row*sz*1.02,sz})});return out}
  const heldAt=it=>{for(const h of holds.values())if(h.side===it.side&&h.kind===it.kind&&h.idx===it.idx)return h;return null};
  /* ---------- torque mode ---------- */
  const TQ=[{l:[[3,2]],bank:[3]},{l:[[4,3]],bank:[2,6]},{l:[[2,5],[1,2]],bank:[3,4]},{l:[[3,4]],bank:[2,2,2]},{l:[[5,2],[2,4]],bank:[3,6]},{l:[[4,5]],bank:[5,1,3]}];
  function loadTq(i){tq.lvl=i;const L0=TQ[i]||(()=>{const m=rint(1,5),d=rint(1,5),bm=pick([1,2,3,4,5].filter(v=>(m*d)%v===0&&(m*d)/v<=5));return{l:[[m,d]],bank:[bm,rint(1,5)]}})();
    tq.left=L0.l.map(([m,d])=>({m,d,t:now()}));tq.right=[];tq.bank=L0.bank.slice();tq.pick=tq.bank[0];tq.solved=false;stage.querySelector('#lv').textContent=`Level ${i+1}`;drawBank();syncTq();
    g.later(()=>{if(mode==='torque'&&tq.lvl===i&&!tq.solved)readSeesaw(i===0?'A block far from the middle pushes harder. Weight times distance is the push.':'')},600)}
  const tor=a=>a.reduce((s,o)=>s+o.m*o.d,0);
  function drawBank(){const el=panel.querySelector('#tqbank');el.innerHTML=`<p class="tagline">Your blocks: tap one, then tap a peg on the right</p><div class="pbar">${tq.bank.map((m,i)=>`<button class="opt ${tq.pick===m&&!tq.used?.includes(i)?'on':''}" data-blk="${i}">${ic(WHO[m]||'coco',34)} ${m}<span class="unit">&nbsp;kg</span></button>`).join('')}</div>`}
  panel.querySelector('#tqbank').addEventListener('click',e=>{const b=e.target.closest('[data-blk]');if(!b)return;tq.pick=tq.bank[+b.dataset.blk];tq.pi=+b.dataset.blk;
    panel.querySelectorAll('[data-blk]').forEach(o=>o.classList.toggle('on',o===b));tone(560,.07,'triangle')});
  function hang(d){tq.right.push({m:tq.pick,d,t:now()});tq.av+=(calm?.004:.018)*Math.min(tq.pick,4)/2;tone(300+d*80,.1,'triangle');thud();syncTq();
    const tl=tor(tq.left),tr=tor(tq.right);if(tr!==tl&&tr<=20)say(eq.sayN('Now that side pushes {n}.',tr))}
  function syncTq(){const tl=tor(tq.left),tr=tor(tq.right),bal=tl===tr;
    panel.querySelector('#eq').innerHTML=`${tq.left.map(o=>`<span class="num" style="color:#b8462f">${o.m}</span>×<span class="num" style="color:#1f6b66">${o.d}</span>`).join(' + ')} = <span class="num">${tl}</span> <b style="color:${bal?'#2f6b4c':'#b8462f'}">${bal?'=':tl>tr?'>':'<'}</b> <span class="num">${tr}</span>${tq.right.length?' = '+tq.right.map(o=>`<span class="num" style="color:#b8462f">${o.m}</span>×<span class="num" style="color:#1f6b66">${o.d}</span>`).join(' + '):''}`;
    panel.querySelector('#steps').previousElementSibling.textContent='The rule';panel.querySelector('#steps').innerHTML=`<div class="row">${V('m','#b8462f')}<sub>1</sub>·${V('d','#1f6b66')}<sub>1</sub> = ${V('m','#b8462f')}<sub>2</sub>·${V('d','#1f6b66')}<sub>2</sub></div><div class="row note">weight × distance from the middle</div>`;
    if(bal&&tq.right.length&&!tq.solved){tq.solved=true;tqGlowT=now();const lv=tq.lvl;g.later(()=>{if(mode!=='torque'||tq.lvl!==lv)return;chime(6);win(stage,null,null,'Balanced!');g.later(()=>{if(mode==='torque'&&tq.lvl===lv)loadTq(lv+1)},2200)},600)}}
  function setMode(m){mode=m;ui.hint.hide&&ui.hint.hide();gen++;holds.clear();puffs.clear();const q=k=>panel.querySelector(k),steps=q('#steps');steps.previousElementSibling.textContent='Your steps';steps.parentElement.hidden=m==='play';q('#tqbank').hidden=m!=='torque';q('#rule').hidden=m==='torque';
    ui.top.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===m));
    for(const k of['#lv','#hear','#undo','#next'])stage.querySelector(k).hidden=m==='play';stage.querySelector('#mix').hidden=m!=='play';stage.querySelector('#split').hidden=true;chal.el.style.display=m==='play'?'':'none';
    q('#how').textContent=m==='play'?'Put anyone in a basket. When both sides weigh the same, the bough is level.':m==='alg'?'Tap a box or a coin (or drag it off) to take it off the scale. Make one side just a single box. Each purple box weighs the same.':'Weight × distance must match on both sides. Far from the middle pushes harder.';
    if(m==='alg'){loadAlg(li);ui.hint('Each purple box hides the same number. Find it!',5000)}else if(m==='torque')loadTq(tq.lvl||0);else{tilt=tiltV=0;stock();playSync()}}
  bindChips(ui.top,'mode',setMode);
  /* ============================================================ the gouache jungle ============================================================ */
  const puffs=art.puffs(160),FT="'Spicy Rice',Nunito,system-ui",WALL=new Image();WALL.src='games/balance/art/bg-jungle.webp';WALL.addEventListener('load',()=>{if(g.alive!==false)stat.key=''});
  const TWO=(x1,x2,y,r,lid)=>({e:[[x1,y,r],[x2,y,r]],lid}),ONE=(x,y,r,lid)=>({e:[[x,y,r]],lid});
  /* eyes: [x, y, r] as parts of the picture, from art-src/balance/eyes.json */
  const MK=TWO(.42,.58,.327,.0567,'#c58e55'),SL=TWO(.419,.581,.3,.0469,'#7d6a52'),EL=ONE(.2087,.3476,.037,'#8fa3ad'),TC=ONE(.4467,.2897,.05,'#2f7f78'),FR=TWO(.35,.65,.2667,.075,'#c93f35');
  const EYE={monkey:MK,monkey_joy:MK,monkey_eek:TWO(.42,.58,.327,.07,'#c58e55'),monkey_eat:MK,sloth:SL,sloth_joy:SL,sloth_eek:TWO(.419,.581,.3,.0563,'#7d6a52'),ele:EL,ele_up:EL,ele_achoo:EL,toucan:TC,toucan_fly:TC,tort:ONE(.16,.382,.0433,'#b9b06a'),tort_shy:ONE(.26,.673,.03,'#23201c'),frog:FR,frog_up:FR,
    pine:TWO(.398,.602,.614,.0741,'#e2a63a'),coco:TWO(.38,.62,.467,.0761,'#8a5230'),melon:TWO(.352,.535,.522,.0599,'#2f6b4c'),banana:{e:[[.38,.437,.055],[.51,.447,.055]],lid:'#f6cd4e'},crate:TWO(.408,.592,.532,.0583,'#1d0f28'),stump:TWO(.491,.5576,.4727,.0273,'#23201c'),rock:TWO(.423,.564,.575,.046,'#7f8f8c'),snake:ONE(.44,.364,.0933,'#a3b85a'),snake_sing:ONE(.44,.364,.0933,'#a3b85a')};
  const look={x:0,y:0,till:-9},seeds=new Map(),DARK='#23201c';let T=0;
  /* a big picture that stands still, kept at the size it is shown (o.keep) */
  const keeps={};
  function kept(n,w,h){const a=Math.round(w*dims.d),b=Math.round(h*dims.d),k=keeps[n];if(k&&k.width===a&&k.height===b)return k;if(a<1||b<1)return null;const c=document.createElement('canvas');c.width=a;c.height=b;if(!art.draw(c.getContext('2d'),K,n,0,0,a,{h:b,ax:0,ay:0}))return null;return keeps[n]=c}
  function sp(n,x,y,w,o={}){const s=art.size(K,n),h=o.h||w*s[1]/s[0],ax=o.ax==null?.5:o.ax,ay=o.ay==null?.5:o.ay,e=EYE[n];if(!e){art.draw(ctx,K,n,x,y,w,o);return h}
    const id=o.id||n;let sd=seeds.get(id);if(sd==null)seeds.set(id,sd=Math.random()*9);
    const c=o.keep&&!o.rot&&kept(n,w,h);if(c){const d=dims.d;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,Math.round((x-w*ax)*d),Math.round((y-h*ay)*d));ctx.setTransform(d,0,0,d,0,0)}
    ctx.save();ctx.translate(x,y);if(o.alpha!=null)ctx.globalAlpha*=o.alpha;if(o.rot)ctx.rotate(o.rot);ctx.scale((o.flip?-1:1)*(o.sx==null?1:o.sx),o.sy==null?1:o.sy);
    if(c||art.draw(ctx,K,n,-w*(ax-.5),-h*(ay-.5),w,o.h?{h}:null)){const shut=o.shut||((T+sd)%(3.2+sd*.25))<.13,seen=T<look.till,tx=o.look?o.look[0]:look.x,ty=o.look?o.look[1]:look.y,
      lx=o.look||seen?tx-x:Math.cos(T*.5+sd)*90,ly=o.look||seen?ty-(y-h*(ay-.4)):Math.sin(T*.37+sd*2)*60,a=Math.atan2(ly,lx)-(o.rot||0),m=Math.min(1,Math.hypot(lx,ly)/60);
      for(const[ex,ey,er]of e.e){const cx=(ex-ax)*w,cy=(ey-ay)*h,r=er*w;
        if(shut){ctx.fillStyle=e.lid;ctx.beginPath();ctx.arc(cx,cy,r*1.14,0,7);ctx.fill();ctx.strokeStyle=DARK;ctx.lineWidth=Math.max(1.5,r*.26);ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy-r*.25,r*.85,.35,Math.PI-.35);ctx.stroke();ctx.lineCap='butt'}
        else{const px=cx+Math.cos(a)*r*.38*m*(o.flip?-1:1),py=cy+Math.sin(a)*r*.36*m;ctx.fillStyle=DARK;ctx.beginPath();ctx.arc(px,py,r*.58,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px-r*.18,py-r*.22,r*.19,0,7);ctx.fill()}}}
    ctx.restore();return h}
  const rnd=(a,b)=>a+Math.random()*(b-a),wide=()=>dims.w>=dims.h*1.15&&dims.w>=620,unit=()=>clamp(Math.min(dims.w/(wide()?1000:480),dims.h/(wide()?500:640)),.6,1.5);
  const leaves=(x,y,n,v=3)=>{for(let i=0;i<n;i++)puffs.add({key:K,name:Math.random()<.7?'leaf0':'leaf1',x:x+rnd(-20,20),y:y+rnd(-14,14),vx:rnd(-v,v),vy:rnd(-v,0),g:.07,drag:.97,life:rnd(50,100),size:rnd(14,26)*unit(),vr:rnd(-.09,.09),rot:rnd(0,6)})};
  const stars=(x,y,n)=>{for(let i=0;i<n;i++)puffs.add({key:K,name:'star',x,y,vx:rnd(-4,4),vy:rnd(-6,-1),g:.12,life:rnd(40,70),size:rnd(14,28)*unit(),vr:rnd(-.1,.1)})};
  const dust=(x,y,n)=>{for(let i=0;i<n;i++)puffs.add({x:x+rnd(-20,20),y,vx:rnd(-2,2),vy:rnd(-1.4,-.2),life:rnd(24,40),size:rnd(8,18),grow:.3,color:'#ecd9a6',alpha:.75})};
  const text=(s,x,y,px,c='#23201c',f=FT)=>{ctx.font=`${f===FT?'':'900 '}${px}px ${f}`;ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y);ctx.textBaseline='alphabetic'};
  /* ---------- the big scale (free play and the mystery box): where everything hangs ---------- */
  function geo(){const W=dims.w,H=dims.h,w=wide(),U=unit(),cx=W/2,cy=H*(w?.25:.17),arm=w?Math.min(W*.27,H*.68):W*.27,pw=w?Math.min(W*.27,arm*1.02):W*.45;return{W,H,U,cx,cy,arm,pw,hang:H*(w?.29:.2),ground:H*(w?.93:.72)}}
  const panAt=side=>{const G=geo(),sg=side==='L'?-1:1;return{x:G.cx+sg*G.arm*Math.cos(tilt),y:G.cy+sg*G.arm*Math.sin(tilt)+G.hang,w:G.pw}};
  /* ---------- free play: who came today ---------- */
  const KG={feather:0,frog:.5,coco:1,banana:1,pine:2,tort:3,monkey:4,melon:5,sloth:6,ele:100},BW={feather:92,frog:88,coco:82,banana:86,pine:92,tort:130,monkey:128,melon:122,sloth:138,ele:236},HARD=new Set(['coco','melon','pine']);
  let PL=[],side0={L:0,R:0},wasLevel=false,moved=false,joyT=-9,sneeze=null,flyT=-9,lvT=-9,poke={},snakeN=3,snakeV=0,snakeF=null,stockKey='';const kg=n=>(Math.floor(n)||(n%1?'':'0'))+(n%1?'½':'');
  const FLY=[0,1,2].map(i=>({n:'bfly'+i,x:Math.random(),y:.2+Math.random()*.3,hx:Math.random(),hy:rnd(.15,.5),b:0,s:rnd(0,9)}));
  function spots(){return wide()?{sloth:[.065,.885],tort:[.17,.985],frog:[.25,.985],coco:[.318,.985],banana:[.378,.99],pine:[.43,.985],pine2:[.575,.985],coco2:[.638,.99],feather:[.695,.98],melon:[.77,.985],monkey:[.36,.87],ele:[.9,.955]}
    :{ele:[.78,.86],sloth:[.17,.8],tort:[.17,.905],melon:[.47,.89],pine:[.62,.985],banana:[.9,.985],coco:[.1,.985],frog:[.29,.985],feather:[.76,.98],coco2:[.45,.985],monkey:[.4,.8],pine2:[.6,.8]}}
  function stock(fresh){const k=wide()+'';if(!fresh&&PL.length&&stockKey===k)return;
    if(!fresh&&PL.length){stockKey=k;const S=spots();for(const p of PL){const s=S[p.slot];p.hx=s[0];p.hy=s[1];if(p.st!=='in'){p.st='home';p.x=s[0]*dims.w;p.y=s[1]*dims.h}}return}
    stockKey=k;const S=spots();const in0=pick([['monkey','pine'],['pine','monkey'],['tort','monkey'],['monkey','coco'],['monkey','melon']]);let names=['ele','sloth','tort','melon','monkey','pine','pine2','banana','coco','coco2','frog','feather'];if(!wide())names=names.filter(n=>n!=='pine2'&&n!=='coco2');
    PL=names.map((slot,i)=>{const kind=slot.replace('2',''),s=S[slot],p={slot,k:kind,id:'p'+i,st:'home',x:s[0]*dims.w,y:s[1]*dims.h,hx:s[0],hy:s[1],vx:0,vy:0,rot:0,bx:0,fall:0,eat:0,m:'',till:0,sq:art.spring(.16,.8),flip:Math.random()<.3,crack:false,t0:0};const q=in0.indexOf(slot);if(q>=0){p.st='in';p.side=q?'R':'L';p.fall=-60-i*20;p.fv=0;p.seq=i}return p});wasLevel=false;moved=false}
  const sum=s=>PL.reduce((a,p)=>p.st==='in'&&p.side===s?a+KG[p.k]+p.eat:a,0);
  const mood=(p,m,s=1.6)=>{p.m=m;p.till=T+s},isM=(p,m)=>p.m===m&&T<p.till;
  const picOf=p=>{const up=p.st==='held'||p.st==='air',tip=p.st==='in'&&Math.abs(tilt)>.2&&Math.abs(tiltV)>.004;if(p.k==='monkey')return isM(p,'joy')?'monkey_joy':isM(p,'eat')||p.eat?'monkey_eat':up||tip?'monkey_eek':'monkey';if(p.k==='sloth')return isM(p,'joy')?'sloth_joy':up||tip?'sloth_eek':'sloth';if(p.k==='ele')return isM(p,'achoo')?'ele_achoo':isM(p,'joy')||up?'ele_up':'ele';
    if(p.k==='tort')return up||tip||isM(p,'shy')?'tort_shy':'tort';if(p.k==='frog')return isM(p,'joy')||up?'frog_up':'frog';if(p.k==='coco')return p.crack?'coco_cup':'coco';return p.k};
  const widthOf=p=>BW[p.k]*geo().U*(wide()?1:p.k==='ele'?.86:1)*(1+Math.min(.3,p.eat*.1));
  function callOf(p){const k=p.k;p.sq.kick(.18);if(k==='ele'){mood(p,'joy');tone(330,.5,'sawtooth',.06,0,620);tone(340,.45,'square',.03,.05,640)}else if(k==='monkey'){mood(p,'joy');tone(520,.09,'square',.05,0,900);tone(700,.12,'square',.05,.11,1100)}else if(k==='sloth'){mood(p,'joy',2.4);tone(300,.7,'sine',.12,0,170)}
    else if(k==='tort'){mood(p,'shy',1.2);thud()}else if(k==='frog'){mood(p,'joy');tone(210,.1,'square',.06,0,380);tone(210,.1,'square',.06,.13,420)}else if(k==='feather')tone(1300,.2,'sine',.06,0,1800);else if(k==='banana')squish();else tone(k==='melon'?150:k==='coco'?320:260,.1,'triangle',.18,0,90)}
  /* everything that happens when somebody lands in a basket */
  function landed(p){const a=p.side,mates=PL.filter(q=>q!==p&&q.st==='in'&&q.side===a),w=KG[p.k];p.seq=++seqN;p.sq.kick(.3);moved=true;learn.played('balance','math.algebra');w>3?thud():plink(1.2-w*.1);tiltV+=(a==='L'?-1:1)*Math.min(.05,.008+w*.004)*(calm?.3:1);
    if(w>20){/* the elephant: whoever sat on the other side goes flying */thud();noise(.4,180,.8,.25);const o=PL.filter(q=>q.st==='in'&&q.side!==a);g.later(()=>{if(mode!=='play')return;o.forEach((q,i)=>{if(q.st==='in')toss(q,rnd(-5,5),-rnd(12,17),i*30)});if(o.length)sfxSlide(true)},170)}
    if(w>=5)mates.filter(q=>q.k==='tort').forEach(q=>mood(q,'shy',1.4));
    const all=[p,...mates],mk=all.find(q=>q.k==='monkey'),bn=all.find(q=>q.k==='banana'),el=all.find(q=>q.k==='ele'),fe=all.find(q=>q.k==='feather');
    if(mk&&bn)g.later(()=>{if(mode!=='play'||mk.st!=='in'||bn.st!=='in'||mk.side!==bn.side)return;/* eaten, but its weight is still in the basket */mk.eat+=1;mk.sq.kick(.5);mood(mk,'eat',9);bn.st='gone';bn.t0=T;squish();tone(180,.25,'sine',.12,.15,120);stars(panAt(a).x,panAt(a).y-60,5);chal.hit('eat');playSync()},900);
    if(el&&fe)g.later(()=>{if(mode!=='play'||el.st!=='in'||fe.st!=='in'||el.side!==fe.side)return;mood(el,'achoo',1.4);el.sq.kick(-.4);tone(500,.5,'sine',.08,0,900);g.later(()=>{if(mode!=='play')return;noise(.5,1400,.6,.3,0,300);el.sq.kick(.7);sneeze=T;leaves(panAt(a).x-60,panAt(a).y-60,18,11);PL.forEach(q=>{if(q.st==='in'&&q!==el)toss(q,rnd(-9,9),-rnd(9,15))});poke.vl=poke.vr=poke.bl=poke.br=T;flyT=T;chal.hit('achoo')},620)},700);
    playSync()}
  let seqN=20;
  function toss(p,vx,vy,ms=0){const go=()=>{if(p.st!=='in')return;const q=panAt(p.side);p.x=q.x+p.bx;p.y=q.y;p.st='air';p.vx=vx*unit();p.vy=vy*unit();p.vr=rnd(-.2,.2);playSync()};ms?g.later(go,ms):go()}
  function playSync(){if(mode!=='play')return;const l=sum('L'),r=sum('R'),n=PL.some(p=>p.st==='in');side0={L:l,R:r};const bal=l===r&&l>0;panel.querySelector('#eq').innerHTML=`<span class="num">${kg(l)}</span> kg <b style="color:${bal?'#2f6b4c':'#b8462f'}">${l===r?'=':l>r?'&gt;':'&lt;'}</b> <span class="num">${kg(r)}</span> kg`;
    if(bal&&!wasLevel&&moved){lvT=T;g.later(()=>{if(mode!=='play'||sum('L')!==sum('R')||!sum('L'))return;joyT=T;glowT=now();chime(6);sparkle();glowBurst();PL.forEach(p=>{if(p.st==='in'){mood(p,'joy',2.4);p.sq.kick(.3)}});say('They weigh the same.');chal.hit('level')},700)}
    if(n&&l!==r&&wasLevel)tone(260,.22,'sine',.12,0,170);wasLevel=bal}
  function hop(p){/* a tap: from the ground into the lighter basket, from a basket back to the ground */if(p.st==='in'){const q=panAt(p.side);p.x=q.x+p.bx;p.y=q.y;const tx=p.hx*dims.w;p.st='air';p.vy=-11*unit();p.vx=(tx-p.x)/46;p.vr=0;playSync();return}
    const s=side0.L<=side0.R?'L':'R',q=panAt(s);p.st='leap';p.side=s;p.x0=p.x;p.y0=p.y;p.t0=T;callOf(p)}
  function movePlay(dt){const G=geo(),gy=G.ground;
    for(const p of PL){p.sq.step();const w=widthOf(p);
      if(p.st==='gone'){if(T-p.t0>5){p.st='air';p.x=p.hx*dims.w;p.y=-60;p.vx=0;p.vy=0;p.vr=.05}continue}
      if(p.st==='leap'){const a=(T-p.t0)/.55,q=panAt(p.side);if(a>=1){p.st='in';p.bx=0;p.fall=0;p.fv=0;landed(p);continue}p.x=lerp(p.x0,q.x,a);p.y=lerp(p.y0,q.y,a)-Math.sin(a*Math.PI)*(dims.h*.16);p.rot=Math.sin(a*6.28)*.2;continue}
      if(p.st==='air'){const y0=p.y,light=p.k==='feather';p.vy+=light?.05:.55*G.U;if(light){p.vy=Math.min(p.vy,1.5);p.vx=Math.sin(T*2.4)*1.6}p.x+=p.vx;p.y+=p.vy;p.vx*=.992;p.rot=(p.rot||0)+(p.vr||0);if(p.x<w*.3||p.x>dims.w-w*.3){p.vx*=-.6;p.x=clamp(p.x,w*.3,dims.w-w*.3)}
        if(p.vy>0)for(const s of['L','R']){const q=panAt(s);if(y0<q.y+8&&p.y>=q.y&&Math.abs(p.x-q.x)<q.w*.47){p.st='in';p.side=s;p.bx=p.x-q.x;p.fall=0;p.fv=0;p.rot=0;landed(p);break}}
        if(p.st==='air'&&p.y>=p.hy*dims.h){p.y=p.hy*dims.h;if(p.k==='coco'&&!p.crack&&p.vy>13*G.U){p.crack=true;noise(.12,2200,2,.2);for(let i=0;i<10;i++)puffs.add({x:p.x,y:p.y-30,vx:rnd(-4,4),vy:rnd(-6,-2),g:.3,life:40,size:rnd(5,10),color:'#fdf6e4'})}
          if(p.vy>4){p.sq.kick(Math.min(.5,p.vy*.03));dust(p.x,p.y,5);KG[p.k]>3?thud():tone(200,.07,'triangle',.12,0,100);if(KG[p.k]>20){tiltV+=.03;PL.forEach(q=>{if(q!==p&&q.st==='home')q.sq.kick(.3)})}p.vy*=HARD.has(p.k)?-.42:-.22;p.vx*=.6;p.vr=0}else{p.st='home';p.vy=0;p.rot=0;p.hx=clamp(p.x/dims.w,.04,.96)}}
        continue}
      if(p.st==='home'){p.rot*=.8;if(!calm&&Math.random()<.0012&&p.k!=='feather'){p.sq.kick(.14);if(p.k==='frog'||p.k==='monkey')mood(p,'joy',.9)}}}
    /* seats: side by side in the order they came, a second row on top when the basket is full; everyone slides to the low side */
    for(const s of['L','R']){const q=panAt(s),IN=PL.filter(p=>p.st==='in'&&p.side===s).sort((a,b)=>(b.k==='ele')-(a.k==='ele')||a.seq-b.seq),cap=q.w*.84,rows=[];let row=[],tw=0;const ws=IN.map(p=>widthOf(p)*.8),tot=ws.reduce((a,b)=>a+b,0),k=Math.min(1,cap*2.3/Math.max(1,tot));IN.forEach((p,i)=>{const w=ws[i]*k;if(tw+w>cap&&row.length){rows.push([row,tw]);row=[];tw=0}row.push([p,w]);tw+=w});if(row.length)rows.push([row,tw]);
      rows.forEach(([r,w0],ri)=>{const free=Math.max(0,(cap-w0)/2),sl=clamp(tilt*3.4,-1,1)*free;let x=-w0/2+sl;for(const[p,w]of r){const tx=x+w/2;x+=w;p.bx+=(tx-p.bx)*.13;p.k2=k;p.by=ri*58*G.U;p.fv=(p.fv||0)+1.2;p.fall=Math.min(0,(p.fall||0)+p.fv);if(p.fall===0){if(p.fv>9)p.sq.kick(.25);p.fv=0}}})}}
  const posOf=p=>{if(p.st!=='in')return[p.x,p.y,p.rot];const q=panAt(p.side);return[q.x+p.bx,q.y+18*unit()-p.by+p.fall,tilt*.5]};
  function drawOne(p,m=1){const[x,y,r]=posOf(p),w=widthOf(p)*(p.st==='in'?p.k2||1:1)*m,s=clamp(p.sq.x,-.4,.4),br=Math.sin(T*2+p.hx*20)*.012;sp(picOf(p),x,y,w,{ay:1,rot:(r||0)+(isM(p,'joy')?Math.sin(T*16)*.05:0),sx:1+s-br,sy:1-s+br,flip:p.flip&&p.k!=='melon'&&p.k!=='ele',id:p.id})}
  /* ---------- still scenery, painted once ---------- */
  const still=document.createElement('canvas'),sc2=still.getContext('2d'),stat={key:''};
  function paintStill(){const G=geo(),{W,H}=G,k=[W,H,dims.d,WALL.naturalWidth||0].join();if(k===stat.key)return;stat.key=k;still.width=Math.max(1,Math.round(W*dims.d));still.height=Math.max(1,Math.round(H*dims.d));const c=sc2;c.setTransform(dims.d,0,0,dims.d,0,0);c.fillStyle='#9fd0c4';c.fillRect(0,0,W,H);
    if(WALL.naturalWidth){const horizon=wide()?.79:.62,k2=Math.max(W/1400,H*horizon/624,H*(1-horizon)/196),x=(W-1400*k2)*.72;c.drawImage(WALL,x,H*horizon-624*k2,1400*k2,820*k2);}
    c.fillStyle='rgba(18,48,44,.16)';c.beginPath();c.ellipse(W/2,G.ground+4,G.arm*.62,13*G.U,0,0,7);c.fill()}
  const wob=(t0,s=1)=>{const a=T-(t0||-99);return a<1.6?Math.sin(a*15)*(1-a/1.6)*.1*s:0};
  /* the wall and the plants that sway in front of it are one kept picture. Its left and right part take turns to be painted
     afresh, each 15 times a second (the plants sway slowly), or on every frame while a finger has just rustled that side */
  const lay=document.createElement('canvas'),layAt=[-99,-99];let layKey='';
  function backdrop(){const key=stat.key+mode,busy=[['vl','bl','fe'],['vr','br']].map(a=>a.some(k=>T-(poke[k]||-99)<1.65)),mid=Math.round(cv.width*.6);
    if(ctx!==BLANK){if(key!==layKey){layKey=key;lay.width=cv.width;lay.height=cv.height;layAt[0]=-99;layAt[1]=-99}
      for(const i of[0,1])if(busy[i]||layAt[i]<0||frame-layAt[i]>3&&frame-layAt[1-i]>1){const main=ctx,x=i?mid:0,w=i?cv.width-mid:mid;ctx=lay.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(still,x,0,w,cv.height,x,0,w,cv.height);ctx.setTransform(dims.d,0,0,dims.d,0,0);greenery(i);ctx=main;layAt[i]=frame}}
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(lay,0,0);ctx.setTransform(dims.d,0,0,dims.d,0,0)}
  function greenery(right){const G=geo(),{W,H,U}=G,sw=calm?.3:1;
    {const v=wide()?1.05:.8;if(!right)sp('vines',70*U*v,-6,190*U*v,{ay:0,rot:Math.sin(T*.7)*.03*sw+wob(poke.vl,2)});if(right)sp('vines',W-60*U*v,-6,190*U*v,{ay:0,flip:true,rot:Math.sin(T*.6+2)*.03*sw+wob(poke.vr,2)});
      const gy=wide()?H*.985:H*.74;if(!right)sp('bush',W*(wide()?.05:.04),gy,(wide()?450:245)*U,{ay:1,rot:Math.sin(T*.8)*.012*sw+wob(poke.bl),sx:1+wob(poke.bl)});if(right)sp('bush',W*(wide()?.955:.97),gy,(wide()?500:245)*U,{ay:1,flip:true,rot:Math.sin(T*.7+1)*.012*sw+wob(poke.br),sx:1+wob(poke.br)});if(!right)sp('hibi',W*(wide()?.13:.12),gy-(wide()?90:20)*U,58*U,{rot:Math.sin(T*.5)*.1+wob(poke.bl,3)});if(right)sp('hibi',W*(wide()?.86:.9),gy-(wide()?96:24)*U,50*U,{rot:Math.sin(T*.4)*.1+wob(poke.br,3)});
      if(mode==='torque'&&!right)sp('fern',W*.25,H+12*U,300*U,{ay:1,rot:wob(poke.fe)})}}
  function around(front){const{W,H,U}=geo();
    for(const b of FLY){if(front!==(b.s>4.5))continue;b.b*=.96;if(Math.random()<.006){b.hx=rnd(.06,.94);b.hy=rnd(.08,.6)}b.x+=(b.hx-b.x)*(.008+b.b*.05)+Math.sin(T*3+b.s)*.0008;b.y+=(b.hy-b.y)*(.008+b.b*.05)+Math.cos(T*4+b.s)*.0014;sp(b.n,b.x*W,b.y*H,44*U,{sx:.35+.65*Math.abs(Math.sin(T*(8+b.b*14)+b.s)),rot:Math.sin(T+b.s)*.3})}}
  function pokeWorld(x,y){const G=geo(),{W,H,U}=G,hit=(px,py,r)=>Math.hypot(x-px,y-py)<r;
    for(const b of FLY)if(hit(b.x*W,b.y*H,36*U)){b.b=1;b.hx=rnd(.06,.94);b.hy=rnd(.08,.5);tone(1500,.1,'sine',.06,0,2200);stars(x,y,2);return}
    const J=judgeAt();if(hit(J[0],J[1]-40*U,52*U)){flyT=T;tone(880,.1,'sawtooth',.04,0,620);tone(820,.14,'sawtooth',.04,.14,560);leaves(J[0],J[1],3);return}
    if(mode!=='torque'&&Math.abs(x-G.cx)<G.arm*.3&&y>G.cy+10&&y<G.ground){poke.st=T;tone(420,.16,'sine',.14,0,360);tone(380,.3,'sine',.14,.2,330);leaves(G.cx,G.cy,4);return}
    if(mode==='torque'){const q=geomTq();if(hit(q.cx,q.cy+90*U,90*U)){poke.st=T;thud();dust(q.cx,H*.92,6);return}}
    if(y<H*.3&&x<150*U){poke.vl=T;leaves(x,y,8);noise(.25,2600,1,.07);return}if(y<H*.3&&x>W-150*U){poke.vr=T;leaves(x,y,8);noise(.25,2600,1,.07);return}
    if(y>H*.55&&x<170*U){poke.bl=T;leaves(x,y,6);noise(.25,1800,1,.08);FLY[0].x=x/W;FLY[0].y=y/H;FLY[0].b=1;FLY[0].hy=.15;return}if(y>H*.55&&x>W-190*U){poke.br=T;leaves(x,y,6);noise(.25,1800,1,.08);FLY[1].x=x/W;FLY[1].y=y/H;FLY[1].b=1;FLY[1].hy=.2;return}
    if(y>H*.8){dust(x,y,8);tone(180,.07,'triangle',.1);return}leaves(x,y,2);tone(rnd(500,900),.08,'sine',.06)}
  /* the toucan judge stands where the bough turns, leans to the heavy side and holds up = or ≠ */
  const judgeAt=()=>{if(mode==='torque'){const q=geomTq();return[q.cx,q.cy-(q.sp*.34+6)]}const G=geo();return[G.cx,G.cy-20*G.U]};
  function judge(diff,show,bal){const U=unit()*(wide()?1:.85),[x,y]=judgeAt(),a=T-flyT,fl=a<1.5,k=fl?Math.sin(a/1.5*Math.PI):0,p=clamp((now()-badgeT)/350,0,1),pop_=1+(1-p)*.4*Math.sin(p*Math.PI),jump=T-joyT<1.6?Math.abs(Math.sin((T-joyT)*9))*16*U:0;
    if(show)sp(bal?'s_eq':'s_ne',x+(wide()?54:42)*U,y-6,(wide()?64:52)*U*pop_,{ay:1,rot:bal?Math.sin(T*2)*.04:.1+Math.sin(T*8)*.05});sp(fl||jump?'toucan_fly':'toucan',x-(wide()?20:32)*U+k*150*U*Math.sin(a*4.2),y-k*46*U-jump,102*U,{ay:.98,rot:clamp(diff/12,-.16,.16)+Math.sin(T*1.3)*.02,flip:fl?Math.cos(a*4.2)>0:diff>0,id:'judge'})}
  /* the snake that is a ruler: pull its head and it gets longer, one number for each step */
  const snakeAt=()=>{const G=geo(),U=G.U*(wide()?1:.8),s=40*U;return{x0:wide()?G.W*.0+10:4,y:G.H*(wide()?.115:.06),s,U,hx:(wide()?10:4)+s*(snakeN+.9)}};
  function drawSnake(){const S=snakeAt(),n=Math.max(1,Math.round(snakeN)),s=S.s*(snakeN/n);if(!snakeF){snakeV+=(3-snakeN)*.05;snakeV*=.86;snakeN+=snakeV}ctx.strokeStyle='#54301f';ctx.lineWidth=20*S.U;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-10,S.y+30*S.U);ctx.quadraticCurveTo(S.hx*.5,S.y+18*S.U,Math.max(S.hx+20*S.U,S.s*5),S.y+34*S.U);ctx.stroke();ctx.lineCap='butt';
    for(let i=0;i<n;i++){const x=S.x0+s*i,y=S.y+Math.sin(T*3-i*.8)*3*S.U;art.draw(ctx,K,i%2?'snake_b1':'snake_b0',x+s/2,y,s+1.5,{h:42*S.U});text(i+1,x+s/2,y+3*S.U,23*S.U,'#23201c')}
    sp(snakeF?'snake_sing':'snake',S.x0+s*n+s*.7,S.y-4*S.U+Math.sin(T*3-n*.8)*3*S.U,74*S.U,{flip:true,id:'snake'})}
  /* the bough, its ropes and baskets. fill(side) draws what is in a basket, between its back and its front */
  function scale(fill,ang){const G=geo(),{cx,cy,arm,U,pw}=G,t=now(),stH=(G.ground-cy)+30*U,stW=Math.min(stH*.8,G.W*(wide()?.24:.42));
    sp('stump',cx,G.ground+8,stW,{h:stH,ay:1,look:null,rot:wob(poke.st,.3),keep:1});
    const ga=clamp(1-(t-glowT)/900,0,1);if(ga>0&&!calm){ctx.strokeStyle=`rgba(246,232,200,${ga*.8})`;ctx.lineWidth=12*ga+2;ctx.beginPath();ctx.arc(cx,cy,30+(1-ga)*arm*.9,0,7);ctx.stroke()}
    const P2={};for(const s of['L','R']){const q=P2[s]=panAt(s),sg=s==='L'?-1:1,ex=cx+sg*arm*Math.cos(tilt),ey=cy+sg*arm*Math.sin(tilt),rt=t-speakT,reading=rt<0?'':rt<readL?'L':rt<readR?'R':'';
      ctx.fillStyle='rgba(18,48,44,.15)';ctx.beginPath();ctx.ellipse(q.x,G.ground+6,pw*.4,9*U,0,0,7);ctx.fill();
      if(reading===s){ctx.fillStyle=`rgba(246,205,78,${.35+.15*Math.sin(t/150)})`;ctx.beginPath();ctx.ellipse(q.x,q.y-30*U,pw*.62,100*U,0,0,7);ctx.fill()}
      const a=ang?tilt*.5:0,c=Math.cos(a)*pw*.47,z=Math.sin(a)*pw*.47;for(const m of[-1,0,1]){ctx.strokeStyle='#1d4a3f';ctx.lineWidth=(m?7:5)*U;ctx.beginPath();ctx.moveTo(ex,ey);ctx.quadraticCurveTo(ex+m*pw*.12,q.y-G.hang*.5,q.x+m*c,q.y+m*z);ctx.stroke()}
      for(let i=1;i<4;i++)for(const m of[-1,1]){const u=i/4;art.draw(ctx,K,'leaf0',lerp(ex,q.x+m*c,u)+m*5*U,lerp(ey,q.y+m*z,u),18*U,{rot:m*1.2+i,flip:m<0})}
      sp('bas_back',q.x,q.y+6*U,pw,{rot:a})}
    ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt);art.draw(ctx,K,'bough',0,-8*U,arm*2+90*U,{h:(arm*2+90*U)*.2*(wide()?.8:1)});ctx.restore();
    for(const s of['L','R']){const q=P2[s],a=ang?tilt*.5:0;fill(s);sp('bas_front',q.x,q.y-6*U,pw*1.02,{ay:.1,rot:a,h:pw*(wide()?.4:.44)})}}
  /* ---------- the screen in each mode ---------- */
  function draw(){const W=dims.w,H=dims.h,t=now();T=t/1000;ctx.setTransform(dims.d,0,0,dims.d,0,0);paintStill();backdrop();around(false);const G=geo(),U=G.U;
    if(mode==='play'){stock();movePlay();const l=sum('L'),r=sum('R'),diff=r-l,target=.27*Math.tanh(diff/5);tiltV+=(target-tilt)*.07;tiltV*=.86;tilt+=tiltV;if(Math.abs(tilt)>.31){tilt=Math.sign(tilt)*.31;tiltV*=-.4}drawSnake();
      scale(s=>{PL.filter(p=>p.st==='in'&&p.side===s).sort((a,b)=>(b.by||0)-(a.by||0)).forEach(p=>drawOne(p))},true);
      for(const s of['L','R']){const q=panAt(s),v=s==='L'?l:r;ctx.save();ctx.translate(q.x,q.y+G.pw*(wide()?.2:.23));ctx.rotate(tilt*.5-.03);const w=(wide()?74:58)*U*(v>=99?1.4:v>9?1.15:1),h=(wide()?38:30)*U;ctx.fillStyle='#54301f';ctx.beginPath();ctx.roundRect(-w/2-3,-h/2-3,w+6,h+6,9);ctx.fill();ctx.fillStyle='#fdf6e4';ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,7);ctx.fill();text(kg(v)+' kg',0,2,h*.72);ctx.restore()}
      judge(diff,l+r>0,diff===0);
      PL.filter(p=>p.st==='home').sort((a,b)=>a.hy-b.hy).forEach(p=>{ctx.fillStyle='rgba(18,48,44,.2)';ctx.beginPath();ctx.ellipse(p.x,p.y-2,widthOf(p)*.42,8*U,0,0,7);ctx.fill();drawOne(p)});PL.filter(p=>p.st==='air'||p.st==='leap').forEach(p=>drawOne(p));
      PL.filter(p=>p.st==='held').forEach(p=>{ctx.fillStyle='rgba(18,48,44,.16)';ctx.beginPath();ctx.ellipse(p.x,Math.max(p.y+20,p.hy*H),widthOf(p)*.36,7*U,0,0,7);ctx.fill();drawOne(p,1.1)})}
    else if(mode==='alg'){const diff=weight(R)-weight(L),bal=diff===0,target=.32*Math.tanh(diff/5);tiltV+=(target-tilt)*.08;tiltV*=.85;tilt+=tiltV;
      items=[];for(const s of['L','R']){const q=panAt(s);items.push(...layoutAlg(q.x,q.y,s))}const box1=solved?items.find(o=>o.kind==='b'):null;
      scale(s=>{for(const it of items){if(it.side!==s||heldAt(it))continue;const q=plop(it.born,t);if(q.dy<-1000)continue;
        if(it===box1){const a=t/1400;ctx.save();ctx.translate(it.x,it.y);ctx.fillStyle='rgba(246,205,78,.55)';for(let i=0;i<10;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,it.sz*2.3,a+i*Math.PI/5,a+i*Math.PI/5+.24);ctx.closePath();ctx.fill()}ctx.restore()}
        drawItem(it.x,it.y+q.dy-(it===box1&&!calm?Math.abs(Math.sin((t-solvedT)/170))*8:0),it===box1?'o':it.kind,it.sz,q.k)}});
      judge(diff,!solved,bal);
      for(const h of holds.values())if(h.gen===gen)drawItem(h.x+h.ox,h.y+h.oy-4,h.kind,h.sz*1.2,.04*Math.sin(t/90));
      for(let i=fly.length-1;i>=0;i--){const o=fly[i];o.x+=o.vx;o.y+=o.vy;o.vy+=.5;o.l-=.02;o.r+=o.vr||0;if(o.l<=0){fly.splice(i,1);continue}ctx.save();ctx.globalAlpha=Math.min(1,o.l*2);ctx.translate(o.x,o.y);ctx.rotate(o.r||0);drawItem(0,0,o.kind,o.sz,0);ctx.restore()}
      if(box1){/* the answer: x coins hop out of the open box */const a=Math.min(1,(t-solvedT)/700),n=Math.min(x,16);for(let i=0;i<n;i++){const u=n>1?i/(n-1)-.5:0;sp('coin',box1.x+u*Math.min(n*34*U,G.pw*1.1)*a,box1.y-a*(box1.sz*1.5+Math.cos(u*3)*34*U)+Math.sin(t/200+i)*3,34*U)}text(x,box1.x,box1.y+box1.sz*.18,box1.sz*.6,'#fdf6e4')}
      if(!calm&&frame%50===0)leaves(rnd(0,W),-10,1,.6)}
    else{const tl=tor(tq.left),tr=tor(tq.right),bal=tl===tr&&tq.right.length>0;const target=.3*Math.tanh((tr-tl)/8);tq.av+=(target-tq.ang)*.06;tq.av*=.88;tq.ang+=tq.av;const Q=geomTq(),fy=H*.93,sz=Q.sp;
      ctx.fillStyle='rgba(18,48,44,.18)';ctx.beginPath();ctx.ellipse(Q.cx,fy,sz*5,11*U,0,0,7);ctx.fill();const rh=fy-Q.cy+8;sp('rock',Q.cx,fy+8,Math.min(rh*1.6,W*(wide()?.42:.6)),{h:rh,ay:1,sx:1+wob(poke.st)});
      const ga=clamp(1-(t-tqGlowT)/1100,0,1);if(ga>0&&!calm){ctx.strokeStyle=`rgba(246,232,200,${ga*.8})`;ctx.lineWidth=12*ga+2;ctx.beginPath();ctx.arc(Q.cx,Q.cy,30+(1-ga)*Q.sp*5,0,7);ctx.stroke()}
      const at=(d,up)=>[Q.cx+Math.cos(Q.a)*d*Q.sp+Math.sin(Q.a)*up,Q.cy+Math.sin(Q.a)*d*Q.sp-Math.cos(Q.a)*up];
      ctx.save();ctx.translate(Q.cx,Q.cy);ctx.rotate(Q.a);art.draw(ctx,K,'log',0,sz*.18,sz*11.9,{h:sz*1.15});
      /* the ruler snake lies along the log: its stripes are the pegs, numbered from the middle */
      const hh=sz*.62;for(let d=-5;d<=5;d++){art.draw(ctx,K,Math.abs(d)%2?'snake_b1':'snake_b0',d*sz,sz*.16,sz+1.5,{h:hh});if(d)text(Math.abs(d),d*sz,sz*.2,Math.min(30,sz*.46))}art.draw(ctx,K,'snake_t',-5.5*sz-sz*.45,sz*.16,sz*.95,{h:hh,flip:true});ctx.restore();
      {const[hx,hy]=at(6.05,-sz*.1);sp(T-tqGlowT/1000<2?'snake_sing':'snake',hx,hy,sz*1.15,{flip:true,rot:Q.a,id:'snake'})}
      judge(tr-tl,tq.right.length>0||tl>0,tl===tr);
      for(const[arr,sg]of[[tq.left,-1],[tq.right,1]]){const st={};for(const o of arr){const up=st[o.d]||0,q=plop(o.t,t),[px,py]=at(o.d*sg,sz*.3+up);st[o.d]=up+drawBlock(px,py+(q.dy<-1000?-90:q.dy),o.m,o.w=tqW(o.m),q.k,Q.a,o)}}
      if(!tq.solved)for(let d=1;d<=5;d++){const[px,py]=at(d,-sz*.18);ctx.strokeStyle=`rgba(253,246,228,${.45+.4*Math.sin(frame*.09+d)})`;ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(px,py,sz*.36,0,7);ctx.stroke()}
      bankAt().forEach(b=>{const on=tq.pi===b.i||tq.pi==null&&b.m===tq.pick;ctx.fillStyle=on?'rgba(246,205,78,.6)':'rgba(18,48,44,.18)';ctx.beginPath();ctx.ellipse(b.x,b.y-3,b.w*.62,12*U,0,0,7);ctx.fill();drawBlock(b.x,b.y+(on?-Math.abs(Math.sin(T*4))*5:0),b.m,b.w,0,0,b)});
      for(const f of F.values())if(f.data.tq&&f.data.far)drawBlock(f.x,f.y+tqW(f.data.tq)*.5,f.data.tq,tqW(f.data.tq)*1.15,.04*Math.sin(T*9),Math.sin(T*7)*.08,f)}
    around(true);puffs.draw(ctx)}
  /* ---------- seesaw: the same animals and fruit, each worth its own weight ---------- */
  const WHO=['feather','coco','pine','tort','monkey','melon','sloth'];
  function geomTq(){const W=dims.w,H=dims.h;return{cx:W/2,cy:H*(wide()?.66:.58),sp:Math.min(W*.079,H*.16),a:tq.ang}}
  const tqW=m=>geomTq().sp*(wide()?1.45:1.7)*({1:.85,2:.8,3:1.15,4:1.15,5:1.2,6:1.3}[m]||1);
  const bankAt=()=>{const n=tq.bank.length,U=unit();return tq.bank.map((m,i)=>({m,i,x:dims.w*(wide()?.74:.36)+i*(wide()?.095:.26)*dims.w,y:dims.h*(wide()?.965:.95),w:(wide()?96:92)*U*({1:.8,2:.8}[m]||1.1)}))};
  /* one animal or fruit with its feet at x,y and its weight on a tag; returns how much higher the next one sits */
  function drawBlock(x,y,m,w,k,a,o){const n=WHO[m]||'coco',s=art.size(K,n),h=w*s[1]/s[0],pn=tq.solved&&n==='monkey'?'monkey_joy':tq.solved&&n==='sloth'?'sloth_joy':n;sp(pn,x,y,w,{ay:1,rot:a,sx:1+k,sy:1-k,id:'b'+m});
    const r=Math.max(9,w*.17),cx=x+w*.36,cy=y-h*.16;ctx.fillStyle='#b8462f';ctx.beginPath();ctx.arc(cx,cy,r+2,0,7);ctx.fill();ctx.fillStyle='#fdf6e4';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();text(m,cx,cy+1,r*1.5);return h*.86}
  /* ---------- input ----------
     Every finger carries its own thing. Free play: anything, anywhere. Mystery box: a quick tap takes a box or coin off, a
     drag carries it, and letting go away from its basket takes it off (back over it puts it back). Seesaw: drag to a stripe, or tap. */
  const F=fingers(cv,{down(f){look.x=f.x;look.y=f.y;look.till=T+2.5;const U=unit();
    if(mode==='play'){const S=snakeAt();if(!snakeF&&Math.hypot(f.x-S.hx,f.y-S.y)<48*U){snakeF=f.id;f.data.snake=true;tone(500,.2,'sine',.08,0,800);return}
      const c=PL.filter(p=>p.st!=='held'&&p.st!=='gone').map(p=>{const[x,y]=posOf(p),w=widthOf(p)*(p.st==='in'?p.k2||1:1),s=art.size(K,picOf(p)),h=Math.max(w*s[1]/s[0],20),dx=Math.abs(f.x-x)/(w*.5),dy=Math.abs(f.y-(y-h/2))/(h*.52);return{p,x,y,q:Math.max(dx,dy)+(p.st==='in'?.15:0)}}).filter(o=>o.q<1.12).sort((a,b)=>a.q-b.q)[0];
      if(c){const p=c.p;f.data.p=p;f.data.from=p.st;f.data.ox=c.x-f.x;f.data.oy=c.y-f.y;p.was=p.st;if(p.st!=='in'){p.x=c.x;p.y=c.y;p.st='held';p.vx=p.vy=0}callOf(p);return}
      pokeWorld(f.x,f.y);return}
    if(mode==='alg'){if(!solved){const it=items.slice().reverse().find(o=>!heldAt(o)&&Math.abs(o.x-f.x)<o.sz*.6&&Math.abs(o.y-f.y)<o.sz*.6);
      if(it){holds.set(f.id,{side:it.side,kind:it.kind,idx:it.idx,x:f.x,y:f.y,ox:it.x-f.x,oy:it.y-f.y,sz:it.sz,gen,moved:false,t:now()});tone(it.kind==='b'?520:900,.05,'triangle',.08);return}}
      pokeWorld(f.x,f.y);return}
    /* seesaw: a stripe takes the chosen animal; an animal already sitting there comes along with the finger */
    if(tq.solved){pokeWorld(f.x,f.y);return}
    for(const b of bankAt())if(Math.abs(f.x-b.x)<b.w*.62&&f.y>b.y-b.w*1.3&&f.y<b.y+14){f.data.tq=b.m;f.data.bank=b.i;panel.querySelector(`[data-blk="${b.i}"]`)?.click();return}
    const q=geomTq();for(let d=1;d<=5;d++){const px=q.cx+Math.cos(q.a)*d*q.sp,py=q.cy+Math.sin(q.a)*d*q.sp;const at=[];tq.right.forEach((o,k)=>{if(o.d===d)at.push(k)});
      if(at.length&&Math.abs(f.x-px)<q.sp*.5&&f.y<py-q.sp*.25&&f.y>py-q.sp*(.4+at.length*1.9)){const o=tq.right.splice(at[at.length-1],1)[0];f.data.tq=o.m;tq.av-=calm?.003:.012;tone(400,.08,'triangle');syncTq();return}
      if(Math.hypot(f.x-px,f.y-(py+10))<q.sp*.55||!at.length&&Math.abs(f.x-px)<q.sp*.48&&f.y<py&&f.y>py-q.sp*1.3){hang(d);return}}
    pokeWorld(f.x,f.y)},
    move(f){look.x=f.x;look.y=f.y;look.till=T+2.5;if(Math.hypot(f.x-f.sx,f.y-f.sy)>12)f.data.far=true;
      if(f.data.snake){const S=snakeAt();const n=clamp((f.x-S.x0)/S.s-.9,1,Math.min(12,(dims.w-S.x0)/S.s-1.6));if(Math.round(n)!==Math.round(snakeN))plink(.6+Math.round(n)*.09);snakeN=n;snakeV=0;return}
      const p=f.data.p;if(p&&f.data.far){if(p.st==='in'){const c=posOf(p);p.st='held';p.x=c[0];p.y=c[1];f.data.oy=Math.min(f.data.oy,40);playSync()}if(p.st==='held'){p.x=f.x+f.data.ox;p.y=Math.min(dims.h+10,f.y+f.data.oy);p.rot=clamp(f.vx*.02,-.4,.4)}}
      const h=holds.get(f.id);if(!h)return;h.x=f.x;h.y=f.y;if(Math.hypot(f.x-f.sx,f.y-f.sy)>14)h.moved=true},
    up(f){if(f.data.snake){snakeF=null;boing();return}
      const p=f.data.p;if(p){if(mode!=='play')return;if(!f.data.far){if(p.st==='held')p.st='home';if(p.st==='home'||p.st==='in')hop(p);return}
        if(p.st!=='held')return;const w=widthOf(p);for(const s of['L','R']){const q=panAt(s);if(Math.abs(p.x-q.x)<q.w*.52&&p.y>q.y-10&&p.y<q.y+q.w*.45){p.st='in';p.side=s;p.bx=p.x-q.x;p.fall=-14;p.fv=0;p.rot=0;landed(p);return}}
        p.st='air';p.vx=clamp(f.vx,-16,16);p.vy=clamp(f.vy,-18,12);p.vr=clamp(f.vx*.012,-.2,.2);p.hy=clamp(p.hy,.7,.99);return}
      if(f.data.tq&&mode==='torque'){if(!f.data.far||tq.solved)return;const q=geomTq(),d=Math.round((f.x-q.cx)/q.sp/Math.cos(q.a));if(d>=1&&d<=5&&f.y<q.cy+q.sp*2&&f.y>q.cy-q.sp*5){const was=[tq.pick];tq.pick=f.data.tq;hang(d);tq.pick=was[0]}else tone(300,.1,'triangle',.1,0,180);return}
      const h=holds.get(f.id);if(!h)return;holds.delete(f.id);if(h.gen!==gen||mode!=='alg'||solved||f.cancelled)return;
      const s=h.side==='L'?L:R;if(h.idx>=s[h.kind])return;
      if(h.moved){const p=panAt(h.side);if(Math.abs(f.x-p.x)<p.w*.55&&f.y>p.y-dims.h*.22&&f.y<p.y+p.w*.4){tone(480,.07,'triangle',.1);return}/* back on its pan: put back */
        fly.push({kind:h.kind,side:h.side,sz:h.sz,x:f.x+h.ox,y:f.y+h.oy,vx:f.vx*.6+(h.side==='L'?-1:1)*2,vy:Math.min(f.vy*.6,-3),l:1,r:0,vr:(h.side==='L'?-1:1)*.15})}
      else{const it=items.find(o=>o.side===h.side&&o.kind===h.kind&&o.idx===h.idx);const o=it||{x:f.x,y:f.y,sz:h.sz};
        fly.push({kind:h.kind,side:h.side,sz:o.sz,x:o.x,y:o.y,vy:-8,vx:(h.side==='L'?-1:1)*3,l:1,r:0,vr:(h.side==='L'?-1:1)*.12})}
      take(h.side,h.kind,h.idx)}});
  /* squash and stretch after a thing lands: returns k (sx = 1+k, sy = 1-k) and the drop height above its slot */
  function plop(t0,t){if(!t0||calm)return{k:0,dy:0};const a=(t-t0)/1000;if(a<0)return{k:0,dy:-9999};
    if(a<.26){const p=a/.26;return{k:-.12*(1-p),dy:-90*(1-p*p)}}const p=(a-.26)/.42;if(p>1)return{k:0,dy:0};return{k:.26*(1-p)*Math.cos(p*Math.PI*2.2),dy:0}}
  /* a mystery crate (b), an opened one (o) or a golden number fruit; k squashes it after a landing */
  function drawItem(x,y,kind,sz,k=0){const w=sz*(kind==='u'?.98:.97),n=kind==='u'?'coin':kind==='o'?'crate_open':'crate',s=art.size(K,n),h=w*s[1]/s[0];sp(n,x,y+sz*.5,w,{ay:1,sx:1+k,sy:1-k,id:kind+Math.round(x/sz)})}
  /* picture riddles in the corner of free play */
  const pc=(a,b,e='?')=>`${ic(a,30)} + ${ic(b,30)} = ${e}`;
  const chal=challengeCards(ui.area,g,{game:'balance',cls:'balance-chal',cards:[{id:'level',pic:`${ic('pine',24)}${ic('pine',24)} = ${ic('monkey',34)}`,say:'They weigh the same.'},{id:'eat',pic:pc('monkey','banana'),say:''},{id:'achoo',pic:pc('ele','feather'),say:''}]});
  g.hint=()=>{const r=cv.getBoundingClientRect(),at=(x,y)=>({x:r.left+x,y:r.top+y});if(mode==='play'){const p=PL.find(p=>p.st==='home'&&KG[p.k]>=2&&KG[p.k]<7);if(!p)return null;const q=panAt(side0.L<=side0.R?'L':'R');return{from:at(p.x,p.y-30),to:at(q.x,q.y)}}
    if(mode==='alg'){const it=items.find(o=>o.kind==='u');return it?at(it.x,it.y):null}const b=bankAt()[0],q=geomTq();return b?{from:at(b.x,b.y-20),to:at(q.cx+3*q.sp,q.cy)}:null};
  function resize(){dims=fitCanvas(cv)}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  loadAlg(li);setMode('play');
  kbPointer(g,cv);
  g.key(e=>{const k=e.key.toLowerCase();if(k==='z'||k==='backspace'){stage.querySelector('#undo').click();return true}if(k==='n'){stage.querySelector('#next').click();return true}
    if(k==='h'){stage.querySelector('#hear').click();return true}
    if(mode==='alg'){const m={q:['L','b'],w:['L','u'],o:['R','b'],p:['R','u']}[k];if(m){take(...m);return true}if(k==='s'||k==='/'){const b=stage.querySelector('#split');if(!b.hidden){b.click();return true}}}
    if(mode==='torque'&&/^[1-5]$/.test(k)){if(tq.solved)return true;hang(+k);return true}
    if(k==='0'||mode!=='torque'&&(k==='1'||k==='2')){ui.top.querySelector(`[data-mode="${['play','alg','torque'][+k]}"]`).click();return true}return false});
  let lastT=-1;g.loop((dt,t)=>{ctx=t===lastT?BLANK:real;lastT=t;frame++;draw();ctx=real});
  GAMES.balance._debug={get L(){return L},get R(){return R},get x(){return x},take,split,get solved(){return solved},setMode,get tq(){return tq},get items(){return items},geomTq,get li(){return li},get holds(){return holds.size},set fixed(v){fixedLv=!!v},get mode(){return mode},get play(){return PL},get tilt(){return tilt},panAt};
}});
