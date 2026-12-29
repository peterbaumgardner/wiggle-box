/* ============================================================
   POTION LAB — fractions, decimals and percents by pouring
   ============================================================ */
defineGame('potion',{
init(stage,g){
  const pic=(n,px)=>{const u=art.css('potion',n);return u?`<img class=spr alt="" src="${u}" style="width:${px}px;height:auto">`:''};
  const U=24;  // everything is counted in 24ths so sums stay exact
  const BOT={12:['1','2','#FF4F7B'],8:['1','3','#24C786'],6:['1','4','#3E67F0'],4:['1','6','#FF8A2B'],3:['1','8','#9A5BFF'],2:['1','12','#18BFD6'],16:['2','3','#1FA463'],18:['3','4','#2F4FD6'],9:['3','8','#B278FF']};
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const simp=n=>{if(n===0)return[0,1];const g2=gcd(n,U);return[n/g2,U/g2]};
  const fr=n=>{const[a,b]=simp(n);return b===1?`<span class="num">${a}</span>`:frac(a,b)};
  const mixed=n=>{if(n<=U)return fr(n);const w=Math.floor(n/U),r=n%U;return r?`<span class="num">${w}</span>${fr(r)}`:`<span class="num">${w}</span>`};
  let hide=false,undos=0,magic=0,magicPic='',lvl=0,target=0,pours=[],cap=U,bottles=[],level=0,show=0,done=false,frame=0,anim=[],rid=0;
  const ui=labShell(stage,{label:'Potion beaker',top:`<span class="lvl" id="lv">Level 1</span><button class="pbtn small" id="undo">${pic('ic-undo',26)}Undo</button><button class="pbtn small" id="empty">${pic('ic-empty',26)}Empty</button><button class="pbtn small" id="next">${pic('ic-next',26)}Next</button>`,
    panel:`<div class="fx big hot"><span class="tag">Fill to the line</span><div class="row" id="tg"></div><div class="row note" id="tn">Tap a bottle to pour it in. Hit the line exactly!</div></div>
      <div class="fx"><span class="tag">In the beaker</span><div class="row" id="sum"></div></div>
      <div class="fx"><span class="tag">Same amount, other ways</span><div class="row" id="alt"></div></div>
      <div class="fx"><span class="tag">Twins (equivalent)</span><div class="row" id="eqv"></div></div>`});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv),hits=[];
  /* just hard enough: the level number only goes up, but how hard a potion is (e) follows learn.level('math.fractions'),
     a staircase that goes up after three clean potions (no undo, four pours or fewer) and down after two messy ones.
     e is never above the level number, and two staircase steps open two more levels of bottles, so a child who is
     struggling keeps getting halves and quarters, and one who pours cleanly climbs at full speed. */
  let e=0;
  function gen(){e=Math.min(lvl,2+2*learn.level('math.fractions',20));
    const pools=[[12,6],[12,6,3],[8,4,12],[6,4,3,12],[8,6,4,3,2],[12,8,6,4,3,2,16,18,9]],pool=pools[Math.min(e>>1,pools.length-1)];
    const maxT=e>=12?3*U:e>=6?2*U:U;let need,tries=0;do{const k=e<2?2:e<6?pick([2,3]):e<12?pick([2,3,4]):pick([3,4,5]);need=[...Array(k)].map(()=>pick(pool));target=need.reduce((a,b)=>a+b,0)}while((target>maxT||target===0)&&++tries<200);
    if(target>maxT||target===0){need=[pool[0]];target=pool[0]}
    cap=Math.max(U,Math.ceil(target/U)*U);magic=0;bottles=shuffle([...new Set([...need,...shuffle(pool).slice(0,3)])]).slice(0,6);if(!need.every(n=>bottles.includes(n)))bottles=[...new Set([...need,...bottles])].slice(0,Math.max(6,new Set(need).size));   /* never more than 6 bottles on the shelf */
    /* decimals and percents only for players 8 and up (and guests past level 8); fractions for everyone else */
    {const old=players.youngest()>=8;show=e<4||!old?0:pick([0,0,1,2])}pours=[];undos=0;level=0;done=false;rid++;stage.querySelector('#lv').textContent=`Level ${lvl+1}`;
    /* the hidden line: with the gold line showing, pour-and-undo finds any target by eye. From a level that suits the age, the
       line hides and the child pours from the number alone (the ticks stay). Under-6s always see it. */
    const was=hide,yg=players.youngest(),from=yg>=8?4:yg>=6?8:Infinity;hide=e>=from;
    panel.querySelector('#tn').textContent=hide?'The line is hidden! Read the number, then pour exactly that much.':'Tap a bottle to pour it in. Hit the line exactly!';
    if(hide&&!was)g.later(()=>say('The line is hidden! Read the number, then pour.'),900);sync()}
  function tgHTML(){const[a,b]=simp(target);if(show===1)return `<span class="num">${fmt(target/U,3)}</span>`;if(show===2)return `<span class="num">${fmt(target/U*100,1)}%</span>`;return mixed(target)}
  function sync(){const sum=pours.reduce((a,b)=>a+b,0);
    panel.querySelector('#tg').innerHTML=tgHTML()+(show?` <span class="note">(that's ${mixed(target)})</span>`:'');
    panel.querySelector('#sum').innerHTML=pours.length?pours.map(fr).join(' + ')+' = '+mixed(sum)+(sum===target?` <span class="potion-ok">✅${pic('star',24)}</span>`:sum>target?' <b style="color:#E8384F">too much!</b>':''):'<span class="note">nothing yet</span>';
    panel.querySelector('#alt').innerHTML=`<span class="num">${fmt(sum/U,3)}</span> &nbsp;=&nbsp; <span class="num">${fmt(sum/U*100,1)}%</span>`;
    const[a,b]=simp(sum);panel.querySelector('#eqv').innerHTML=sum?[1,2,3,4].map(k=>frac(a*k,b*k)).join(' = '):'<span class="note">pour something!</span>';
    if(sum===target&&!done){done=true;learn.tried('potion','math.fractions',undos===0&&pours.length<=4,String(target));learn.spot('potion',lvl+1);const my=rid;g.later(()=>{if(my!==rid||!done)return;magic=1;magicPic=pick(MAGIC);magicShown();const rb=cv.getBoundingClientRect();burst(rb.left+L.vx,rb.top+L.by,40,['#FFC83D','#fff',BOT[pours[pours.length-1]][2]],8,'glow');win(stage,null,null,'Perfect potion! '+pic(magicPic,46),true,{star:undos===0});say(undos===0?'Perfect potion! You got it first time.':'You made it! Next time, try to work it out before you pour.');lvl++;g.later(()=>{if(my===rid)gen()},2400)},700)}}
  function pourB(n,i){learn.played('potion','math.fractions');if(done)return;pours.push(n);anim.push({i,n,t:0,c:BOT[n][2],x:null});noise(.5,700,1.5,.12,0,300);tone(330+n*25,.2,'sine',.12,.15);sync();
    if(pours.reduce((a,b)=>a+b,0)>target){g.later(()=>{buzz();ui.hint('Too much! Undo or empty the beaker.')},500)}}
  stage.querySelector('#undo').addEventListener('click',()=>{undos++;pours.pop();if(done){done=false;rid++}sync();tone(400,.08,'triangle')});
  stage.querySelector('#empty').addEventListener('click',()=>{undos++;pours=[];if(done){done=false;rid++}sync();noise(.4,500,1,.1,0,150)});
  stage.querySelector('#next').addEventListener('click',()=>{lvl++;gen()});
  /* ---------------- the apothecary: everything below draws the room and lets fingers play with it ----------------
     The glass vessel and the fraction bottles are the maths; the cauldron, the jars, the cat and the owl are the sandbox.
     Drag (or tap) an ingredient: into the cauldron it brews, into the vessel it floats, onto the cat or owl they react.
     Three things in the cauldron make a brew; a brew given to the cat or the owl changes them for a while. */
  const K='potion',calm=()=>calmMotion(),R=Math.random,sp=(n,x,y,w,o)=>art.draw(ctx,K,n,x,y,w,o),ratio=n=>{const[a,b]=art.size(K,n);return b/a};
  const HOLD={12:.424,8:.383,6:.466,4:.308,3:.25,2:.295,16:.404,18:.552,9:.409};   // share of each bottle picture that is potion: make.py prints it, so bottles are drawn at their true sizes
  const MAGIC=['m-butterfly','m-dragon','m-frogking','m-ghost','m-rainbow','m-unicorn'];
  const ING={'i-feather':['float',[92,216,222]],'i-frog':['frog',[120,205,70]],'i-star':['stars',[96,84,214]],'i-eyeflower':['ghost',[214,170,240]],'i-slime':['tiny',[182,236,60]],'i-shroom':['grow',[240,92,84]],'i-chili':['fire',[250,120,36]],'i-ice':['stripy',[150,205,255]]};
  const BREWS=Object.values(ING).map(v=>v[0]),INGS=shuffle(Object.keys(ING)),JARS=shuffle(['jar-eyes','jar-glow','jar-tent','jar-snail']);
  const puffs=art.puffs(260),scene=document.createElement('canvas'),bg=new Image();bg.addEventListener('load',()=>bake());bg.src='games/potion/art/bg-room.webp';
  const pot={col:[134,216,74],to:[134,216,74],in:[],face:'calm',ft:0,brew:0,sq:art.spring(.16,.8),stir:0,geyser:0},vsq=art.spring(.2,.8);
  let L=null,loose=[],brews=[],floaters=[],visitors=[],pokes=[],idle=0,look=null,lookT=0,uidN=0,sway=0,drops=[];const held=new Map();
  const who=[{k:'cat',eff:'',et:0,mood:'',mt:0,sq:art.spring(.15,.82),bl:80,s:1},{k:'owl',eff:'',et:0,mood:'',mt:0,sq:art.spring(.15,.82),bl:150,s:1}];
  const spider={y:0,to:.08,sq:art.spring()},mouse={t:0},book={t:0},broom={t:0},wick=[1,1,1],herbs=[art.spring(.05,.95),art.spring(.05,.95)],jarS=JARS.map(()=>art.spring(.2,.8)),moon={t:0};
  function layout(){const W=dims.w,H=dims.h,land=W>H*1.12;const l={W,H,land};
    if(land){l.cy=H*.8;l.cx0=W*.335;l.bh=H*.585;l.bw=Math.min(l.bh*.654,W*.2);l.bh=Math.min(l.bh,l.bw/.654);l.vx=W*.535;l.by=H*.69-l.bh;
      l.pw=Math.min(W*.27,H*.62);l.px=W*.17;l.py=H*.985;l.hw=Math.min(W*.36,H*.86);l.hx=W*.165;l.hy=H*1.03;
      l.sh=[{x:W*.83,y:H*.385,w:W*.36},{x:W*.83,y:H*.655,w:W*.36}];const mant=l.hy-l.hw*.965,iw=Math.min(W*.075,H*.16);l.iw=iw;l.mant=mant;
      l.ing=INGS.map((n,i)=>i<4?{n,x:l.hx+(i-1.5)*l.hw*.235,y:mant+4,w:iw}:{n,x:W*.83+(i-5.5)*W*.083,y:H*.655,w:iw});
      l.ch=[{x:W*.772,y:H*.385,h:Math.min(H*.375,W*.165)},{x:W*.93,y:H*.385-H*.055,h:Math.min(H*.31,W*.135)}];l.books={x:W*.93,y:H*.385,w:W*.11};
      l.jars=[{x:W*.853,y:H*.385,w:Math.min(W*.054,H*.13)},{x:W*.375,y:H*.835,w:Math.min(W*.062,H*.145)}];
      l.win={x:W*.4,y:H*.05,w:Math.min(W*.155,H*.4)};l.herb=[{x:W*.315,w:H*.24},{x:W*.655,w:H*.2}];l.spx=W*.853;l.web={x:W,w:H*.24};
      l.cand=[{n:'candle-a',x:W*.655,y:H*.85,w:H*.13},{n:'candle-c',x:W*.962,y:H*.86,w:H*.15}];l.broom={x:W*.335,y:H*.83,h:H*.5};
      l.mouse={x:W*.425,y:H*.82,w:H*.13};l.bx=[W*.355,W*.815];l.bb=H*.905;l.brew={x:W*.865,y:H*.965,g:W*.075,w:H*.2}}
    else{const u=Math.min(W,H*.66);l.cy=H*.755;l.cx0=0;l.bh=H*.36;l.bw=Math.min(l.bh*.654,W*.36);l.bh=l.bw/.654;l.vx=W*.665;l.by=H*.69-l.bh;
      l.pw=Math.min(W*.42,H*.3);l.px=W*.215;l.py=H*.77;l.hw=Math.min(W*.56,H*.4);l.hx=W*.2;l.hy=H*.79;
      l.sh=[{x:W*.5,y:H*.18,w:W*1.04},{x:W*.5,y:H*.3,w:W*1.04}];l.iw=Math.min(W*.115,H*.085);l.mant=0;
      l.ing=INGS.map((n,i)=>({n,x:W*(.065+i*.124),y:H*.3,w:l.iw}));
      const bw2=Math.min(W*.17,H*.1);l.ch=[{x:W*.2,y:H*.18,h:H*.17},{x:W*.63,y:H*.18-bw2*.56,h:H*.18-bw2*.56-4}];l.books={x:W*.63,y:H*.18,w:bw2};
      l.jars=[{x:W*.41,y:H*.18,w:Math.min(W*.12,H*.075)},{x:W*.87,y:H*.18,w:Math.min(W*.12,H*.075)}];
      l.win=null;l.herb=[{x:W*.43,w:0},{x:W*.95,w:0}];l.spx=W*.93;l.web={x:W,w:W*.3};l.cand=[{n:'candle-a',x:W*.415,y:H*.78,w:H*.06},{n:'candle-c',x:W*.94,y:H*.785,w:H*.055}];l.broom=null;
      l.mouse={x:W*.5,y:H*.765,w:H*.07};l.bx=[W*.02,W*.76];l.bb=H*.915;l.brew={x:W*.9,y:H*.93,g:-W*.0,w:Math.min(W*.19,H*.12)}}
    l.unit=l.bh/cap;l.base=l.by+l.bh;l.rim=l.py-l.pw*ratio('cauldron')*.81;return l}
  function bake(){L=layout();const{W,H}=L,d=dims.d;scene.width=Math.max(1,Math.round(W*d));scene.height=Math.max(1,Math.round(H*d));const c=scene.getContext('2d');c.setTransform(d,0,0,d,0,0);
    c.fillStyle='#3a2147';c.fillRect(0,0,W,H);if(bg.naturalWidth){const k=Math.max(W/bg.naturalWidth,H/bg.naturalHeight);c.drawImage(bg,0,0,bg.naturalWidth*k,bg.naturalHeight*k)}
    const p=(n,x,y,w,o)=>art.draw(c,K,n,x,y,w,o);
    if(L.win)p('window',L.win.x,L.win.y,L.win.w,{ay:0});
    p('hearth',L.hx,L.hy,L.hw,{ay:1});p('web',L.web.x,0,L.web.w,{ax:1,ay:0,flip:true,...{ax:0}});
    for(const s of L.sh){c.globalAlpha=.35;c.fillStyle='#0c0614';c.fillRect(s.x-s.w/2,s.y+s.w*.03,s.w,L.H*.035);c.globalAlpha=1;p('shelf',s.x,s.y-s.w*.022,s.w,{ay:0})}
    p('books',L.books.x,L.books.y+3,L.books.w,{ay:1});
    const cw=Math.max(W-L.cx0+30,(H-L.cy)*5.2);p('counter',L.cx0-8,L.cy,cw,{ax:0,ay:0,h:Math.max(H-L.cy+12,cw*.2)});
    if(L.land){c.globalAlpha=.5;c.fillStyle='#0c0614';c.fillRect(L.cx0-14,L.cy+8,8,H);c.globalAlpha=1}}
  const near=(x,y,X,Y,r)=>Math.hypot(x-X,y-Y)<r;
  const inVessel=(x,y)=>Math.abs(x-L.vx)<L.bw*.62&&y>L.by-L.bh*.35&&y<L.base+10,inPot=(x,y)=>Math.abs(x-L.px)<L.pw*.5&&y>L.rim-L.pw*.45&&y<L.py;
  const charBox=i=>{const c=L.ch[i],w=who[i],h=c.h*w.s,fl=w.eff==='float'?Math.sin(frame*.04)*6-Math.min(1,(720-w.et)/40)*c.h*.18:0;return{x:c.x,y:c.y+fl,h,w:h*.9}};
  const over=(x,y)=>{for(let i=0;i<2;i++){const b=charBox(i);if(Math.abs(x-b.x)<b.w*.55&&y>b.y-b.h*1.05&&y<b.y+12)return i}return -1};
  const smoke=(x,y,n,s,o)=>{for(let i=0;i<(calm()?Math.min(n,2):n);i++)puffs.add({x:x+(R()-.5)*s,y:y+(R()-.5)*s*.3,vx:(R()-.5)*1.6,vy:-1-R()*1.8,life:46+R()*30,size:s*(.35+R()*.3),grow:.35,rot:(R()-.5)*.6,vr:(R()-.5)*.03,key:K,name:'puff',alpha:.75,...o})};
  const sparks=(x,y,n,v=4,name='spark',sz=20)=>{for(let i=0;i<(calm()?Math.min(n,3):n);i++){const a=R()*6.28;puffs.add({x,y,vx:Math.cos(a)*R()*v,vy:Math.sin(a)*R()*v-1.5,g:.05,life:40+R()*30,size:sz*(.6+R()*.8),vr:.05,key:K,name})}};
  const mood=(i,m,t=70)=>{who[i].mood=m;who[i].mt=t;who[i].sq.kick(.12)};
  const meow=()=>{tone(520,.16,'triangle',.12,0,820);tone(820,.26,'triangle',.12,.15,430)},hoot=()=>{tone(330,.18,'sine',.16,0,300);tone(300,.4,'sine',.18,.24,240)},croak=()=>{tone(150,.09,'sawtooth',.1,0,110);tone(170,.14,'sawtooth',.12,.13,95)},plop=()=>{tone(420,.12,'sine',.18,0,130);noise(.18,700,1,.1,.04,250)};
  const face=(f,t=80)=>{pot.face=f;pot.ft=t;pot.sq.kick(.1)};
  /* ---- the cauldron: anything can go in ---- */
  function dropIn(n){learn.played('potion','math.fractions');idle=0;const v=ING[n];plop();sparks(L.px,L.rim,6,3,'bub',22);pot.stir=60;
    if(!v){face(pick(['yum','wow']));return}
    pot.in.push(n);const k=pot.in.length;pot.to=pot.to.map((c,i)=>Math.round(k===1?v[1][i]:(c*(k-1)+v[1][i])/k));
    const has=(a,b)=>pot.in.includes(a)&&pot.in.includes(b)&&pot.in.slice(-1)[0]!==undefined&&(n===a||n===b);
    /* surprises: some pairs do something at once */
    if(has('i-chili','i-ice')){pot.geyser=110;face('wow',110);noise(1.2,900,.8,.16,0,2600);tone(200,.9,'sine',.1,0,700);buzz();who.forEach((w,i)=>mood(i,'wow',110))}
    else if(has('i-star','i-feather')){for(let i=0;i<(calm()?3:16);i++)g.later(()=>{const x=L.px+(R()-.5)*L.pw*.5;puffs.add({x,y:L.rim,vx:(R()-.2)*7,vy:-5-R()*5,g:.07,drag:.995,life:130,size:20+R()*26,vr:.08,key:K,name:'star'});tone(700+i*60,.12,'triangle',.07)},i*70);face('yum',120)}
    else if(has('i-frog','i-slime')){for(let i=0;i<5;i++)g.later(()=>{throwOut('i-frog',.5+R()*.2);croak()},i*170);face('yuck',110)}
    else if(has('i-shroom','i-eyeflower')){for(const s of L.sh)for(let i=0;i<4;i++)sprouts.push({x:s.x+(R()-.5)*s.w*.85,y:s.y,t:-i*12-R()*20,n:pick(['i-shroom','i-eyeflower']),w:L.iw*(.45+R()*.35)});tone(300,.5,'sine',.12,0,900);face('wow')}
    else if(has('i-slime','i-chili')){pot.ooze=200;face('yuck',150);for(let i=0;i<8;i++)tone(160+R()*160,.12,'sine',.1,i*.11,90)}
    else face(pick(n==='i-slime'||n==='i-eyeflower'?['yuck','wow']:['yum','wow','yum']));
    if(k>=3)pot.brew=80}
  let sprouts=[];
  function throwOut(n,s=1){if(loose.length>13)loose.shift();loose.push({id:++uidN,n,x:L.px,y:L.rim-10,vx:(L.land?2+R()*6:(R()-.3)*5),vy:-9-R()*4,rot:0,vr:(R()-.5)*.2,s,gy:L.cy+(L.H-L.cy)*(.05+R()*.16),life:0})}
  function finish(){const c={};pot.in.forEach(n=>{const e=ING[n][0];c[e]=(c[e]||0)+1});const best=Math.max(...Object.values(c)),ks=Object.keys(c).filter(k=>c[k]===best),kind=ks.length===1?ks[0]:ks[ks.length-1];
    pot.in=[];addBrew(kind,L.px,L.rim);face('yum',110);smoke(L.px,L.rim-10,10,L.pw*.4);sparks(L.px,L.rim-20,16,6);[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.14,i*.09))}
  function addBrew(kind,x,y){if(brews.length>=(L.land?2:1))brews.shift();brews.push({id:++uidN,k:kind,x,y,t:0,fx:x,fy:y});}
  const brewSpot=i=>({x:L.brew.x+i*L.brew.g,y:L.brew.y});
  /* give a brew to the cat or the owl */
  function give(i,kind){const w=who[i];w.eff=kind;w.et=720;w.sq.kick(.3);mood(i,'wow',46);const b=charBox(i);smoke(b.x,b.y-b.h*.5,9,b.h*.7);sparks(b.x,b.y-b.h*.6,14,5);
    ({grow:()=>tone(140,.7,'sine',.2,0,420),tiny:()=>tone(700,.6,'sine',.16,0,1700),float:()=>tone(300,.9,'sine',.16,0,800),frog:croak,fire:()=>noise(.8,500,.7,.18,0,1500),ghost:()=>tone(500,1,'sine',.12,0,260),stars:()=>[880,1175,1568].forEach((f,k)=>tone(f,.25,'sine',.1,k*.12)),stripy:()=>[300,400,300,400].forEach((f,k)=>tone(f,.1,'triangle',.14,k*.1))})[kind]()}
  /* something let go: over the cauldron, the glass vessel, a friend, or it just falls */
  function letGo(h,vx,vy){const{x,y}=h;
    if(h.brew){const i=over(x,y);if(i>=0){give(i,h.brew.k);return}if(inPot(x,y)){const e=Object.keys(ING).find(n=>ING[n][0]===h.brew.k);pot.to=ING[e][1];pot.geyser=40;face('yum');plop();return}brews.push(Object.assign(h.brew,{t:0,fx:x,fy:y}));return}
    if(h.bottle!=null){if(inVessel(x,y)){pourB(h.bottle,h.i);const a=anim[anim.length-1];if(a){a.x=x;a.y=y}return}
      if(inPot(x,y)){const c=BOT[h.bottle][2];pot.to=[1,3,5].map(k=>parseInt(c.slice(k,k+2),16));pot.stir=60;plop();face('yum');sparks(L.px,L.rim,8,3,'bub',22);return}tone(260,.06,'triangle');return}
    const i=over(x,y);
    if(inPot(x,y)){dropIn(h.n);return}
    if(inVessel(x,y)){intoVessel(h.n,x);return}
    if(i>=0){mood(i,h.n==='i-chili'||h.n==='i-slime'?'wow':'happy',90);i?hoot():meow();if(h.n==='i-chili'){const b=charBox(i);smoke(b.x,b.y-b.h*.9,5,b.h*.3)}}
    loose.push({id:++uidN,n:h.n,x,y,vx:Math.max(-14,Math.min(14,vx)),vy:Math.max(-16,Math.min(12,vy)),rot:0,vr:vx*.01,s:h.s||1,gy:L.cy+(L.H-L.cy)*(.05+R()*.16),life:0});if(loose.length>14)loose.shift()}
  function intoVessel(n,x){if(floaters.length>=5)floaters.shift();floaters.push({n,x:Math.max(-.34,Math.min(.34,(x-L.vx)/L.bw)),y:L.by-20,vy:2,rot:0,ph:R()*6});plop();vsq.kick(.08);sparks(L.vx,L.by+20,5,3,'bub',18)}
  function magicShown(){visitors.push({n:magicPic,t:-90,x:L.vx,y:L.by,ph:R()*6,sq:art.spring()});if(visitors.length>3)visitors.shift();if(brews.length<2)g.later(()=>{if(L)addBrew(pick(BREWS),L.vx,L.by)},1500)}
  function calmStart(){/* two visits never start alike */pot.col=[...(pot.to=pick(Object.values(ING))[1])];addBrew(pick(BREWS),brewSpot(0).x,brewSpot(0).y);
    for(const[k,n]of shuffle([...INGS]).slice(0,2).entries()){const x=L.land?L.W*(.735+k*.062):L.W*(.44+k*.09);loose.push({id:++uidN,n,x,y:L.cy,vx:0,vy:0,rot:0,vr:0,s:.8,gy:L.cy+(L.H-L.cy)*(.07+R()*.05),life:0})}
    const f=frame;g.later(()=>{if(L)face('yum',90)},900)}
  /* the things in the room that answer a poke; first hit wins */
  function poke(x,y){
    for(const v of visitors)if(v.px&&near(x,y,v.px,v.py,L.iw*.8)){v.sq.kick(.4);v.spin=1;sparks(v.px,v.py,12,5);[700,900,1200].forEach((f,i)=>tone(f,.12,'triangle',.12,i*.06));return true}
    for(let i=0;i<2;i++)if(over(x,y)===i){const w=who[i];
      if(w.eff==='float'){w.et+=60}mood(i,pick(i?['happy','read','wow']:['happy','sly','wow']),80);w.sq.kick(.2);w.eff==='frog'?croak():i?hoot():meow();const b=charBox(i);if(w.eff==='fire')smoke(b.x,b.y-b.h*.35,4,b.h*.3);if(i&&!book.t)book.t=1;return true}
    for(let k=0;k<L.jars.length;k++){const j=L.jars[k],h=j.w*1.25;if(near(x,y,j.x,j.y-h/2,h*.62)){jarS[k].kick(.35);const n=JARS[k];if(n==='jar-glow'){sparks(j.x,j.y-h*.6,16,5);tone(1200,.2,'sine',.08);tone(1500,.3,'sine',.07,.1)}else if(n==='jar-tent'){tone(200,.3,'sine',.16,0,420);sparks(j.x,j.y-h,6,3,'bub',16)}else if(n==='jar-eyes'){[500,620,540,700].forEach((f,i)=>tone(f,.06,'triangle',.1,i*.07))}else tone(260,.5,'sine',.14,0,200);return true}}
    for(let k=0;k<L.cand.length;k++){const c=L.cand[k],h=c.w*ratio(c.n);if(near(x,y,c.x,c.y-h*.6,h*.75)){wick[k]=wick[k]?0:1;wick[k]?(noise(.2,1800,1,.1),sparks(c.x,c.y-h,6,3)):(noise(.35,1200,.6,.12,0,400),smoke(c.x,c.y-h,4,c.w*.5));return true}}
    if(near(x,y,L.spx,spider.y*L.H,L.H*.07)){spider.to=spider.to>.07?.02:.13;spider.sq.kick(.4);tone(spider.to>.07?900:500,.3,'triangle',.12,0,spider.to>.07?400:1100);return true}
    if(L.win){const m=moonAt();if(near(x,y,m.x,m.y,m.w*.6)){moon.t=90;[392,494,587].forEach((f,i)=>tone(f,.5,'sine',.1,i*.16));return true}if(Math.abs(x-L.win.x)<L.win.w/2&&y>L.win.y&&y<L.win.y+L.win.w*1.4){puffs.add({x:L.win.x-L.win.w*.3,y:L.win.y+L.win.w*.25,vx:3,vy:.7,g:.01,life:40,size:22,key:K,name:'star'});tone(1300,.4,'sine',.09,0,700);return true}}
    for(let k=0;k<2;k++){const h=L.herb[k];if(h.w&&Math.abs(x-h.x)<h.w*.45&&y<h.w*.95){herbs[k].kick(.12*(x<h.x?1:-1));noise(.25,2600,.8,.08);for(let i=0;i<5;i++)puffs.add({x:h.x+(R()-.5)*h.w*.6,y:h.w*.7,vx:(R()-.5),vy:.5,g:.03,life:90,size:8,color:k?'#8a9ad0':'#a8c86a'});return true}}
    if(L.broom&&Math.abs(x-L.broom.x)<L.broom.h*.13&&y>L.broom.y-L.broom.h&&y<L.broom.y){broom.t=130;[0,.18,.36,.54].forEach(w=>noise(.12,2200,.7,.1,w));return true}
    if(near(x,y,L.books.x,L.books.y-L.books.w*.3,L.books.w*.5)){if(!book.t)book.t=1;return true}
    if(mouse.t&&near(x,y,L.mouse.x,L.mouse.y-L.mouse.w*.4,L.mouse.w*.8)){mouse.t=Math.min(mouse.t,16);tone(1500,.08,'triangle',.12);tone(1900,.1,'triangle',.12,.1);return true}
    if(inPot(x,y)){pot.stir=70;face(pick(['yum','wow','yuck','yum']),70);pot.sq.kick(.25);tone(110,.35,'sawtooth',.14,0,70);sparks(L.px,L.rim,7,4,'bub',26);smoke(L.px,L.rim-8,2,L.pw*.25);if(pot.in.length===2)pot.brew=50;return true}
    if(inVessel(x,y)){vsq.kick(.12);const k=Math.max(0,Math.min(1,(L.base-y)/L.bh));tone(500+k*600,.4,'sine',.12);if(level>1)sparks(x,Math.max(y,L.base-level*L.unit),5,2,'bub',16);floaters.forEach(f=>{f.vy-=4;f.vr=.1});return true}
    if(y>L.cy-10&&!mouse.t){mouse.t=150;tone(1700,.07,'triangle',.08);tone(120,.08,'sine',.14);return true}
    if(L.land&&near(x,y,L.hx,L.hy-L.hw*.3,L.hw*.4)){noise(.4,500,.6,.14,0,1200);sparks(x,y,10,5);return true}
    sparks(x,y,4,3);tone(180,.06,'sine',.1);return true}
  const moonAt=()=>({x:L.win.x+L.win.w*.2,y:L.win.y+L.win.w*(.36+.04*Math.sin(frame*.004)),w:L.win.w*.34*(1+(moon.t?Math.sin(moon.t*.2)*.12:0))});
  fingers(cv,{down(f){idle=0;look=f;lookT=200;if(!L)return;const x=f.x,y=f.y;let h=null;
      const bo=hits.find(o=>Math.hypot(o.x-x,o.y-y)<o.r);
      if(bo)h={bottle:bo.n,i:bo.i,w:bo.w};
      else{const bi=brews.findIndex((b,i)=>b.X!=null&&near(x,y,b.X,b.Y-L.brew.w*.45,L.brew.w*.55));if(bi>=0)h={brew:brews.splice(bi,1)[0]};
        else{const li=loose.findLastIndex?loose.findLastIndex(o=>near(x,y,o.x,o.y-L.iw*o.s*.45,L.iw*o.s*.62)):-1;if(li>=0){const o=loose.splice(li,1)[0];h={n:o.n,s:o.s,was:o}}
          else{const it=L.ing.find(o=>Math.abs(o.x-x)<L.iw*.56&&y<o.y+10&&y>o.y-L.iw*1.25);if(it){h={n:it.n,s:1,from:it};it.pop=0}}}}
      if(h){h.x=x;h.y=y;h.t=0;held.set(f.id,h);tone(620,.05,'triangle',.1)}else poke(x,y)},
    move(f){look=f;lookT=200;const h=held.get(f.id);if(h){h.x=f.x;h.y=f.y;if(Math.hypot(f.x-f.sx,f.y-f.sy)>14)h.drag=true}
      else{const m=f.data;if(inPot(f.x,f.y)&&f.y<L.rim+L.pw*.3){pot.stir=Math.min(120,pot.stir+4);m.st=(m.st||0)+1;if(m.st%14===0){tone(200+R()*160,.1,'sine',.08);sparks(f.x,L.rim,2,3,'bub',20)}}}},
    up(f){const h=held.get(f.id);if(!h)return;held.delete(f.id);
      if(h.drag){letGo(h,f.vx,f.vy);return}
      /* just a tap: a bottle pours into the vessel, an ingredient hops into the cauldron, a brew flies to a friend */
      if(h.bottle!=null){pourB(h.bottle,h.i);return}
      if(h.brew){const i=pick([0,1]);hops.push({brew:h.brew,x:h.x,y:h.y,sx:h.x,sy:h.y,i,t:0});return}
      hops.push({n:h.n,s:h.s,x:h.x,y:h.y,sx:h.x,sy:h.y,t:0});tone(400,.2,'sine',.12,0,900)}});
  let hops=[];
  const rgb=(c,k=1)=>`rgb(${c.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')})`;
  /* a fraction written the school way, centred on x,y */
  function fracText(n,x,y,s,col){const w=Math.floor(n/U),r=n%U,[a,b]=simp(r);ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';
    if(!r){ctx.font=`900 ${s*1.5}px Nunito,system-ui`;ctx.fillText(String(w),x,y);return}
    let X=x;if(w){ctx.font=`900 ${s*1.4}px Nunito,system-ui`;ctx.fillText(String(w),x-s*.5,y);X=x+s*.5}
    ctx.font=`900 ${s}px Nunito,system-ui`;const q=Math.max(ctx.measureText(String(a)).width,ctx.measureText(String(b)).width)+4;ctx.fillText(String(a),X,y-s*.56);ctx.fillRect(X-q/2,y-s*.06,q,Math.max(2,s*.1));ctx.fillText(String(b),X,y+s*.62)}
  function tick(){idle++;if(lookT>0)lookT--;const L0=L;
    if(!calm()&&R()<.0009&&!mouse.t)mouse.t=150;if(mouse.t)mouse.t--;if(broom.t)broom.t--;if(moon.t)moon.t--;if(book.t){book.t++;if(book.t>260)book.t=0}else if(R()<.0006)book.t=1;
    if(idle%420===419){spider.to=pick([.03,.08,.13]);const i=pick([0,1]);who[i].mood=pick(i?['read','happy']:['sly','happy']);who[i].mt=90}
    spider.y=lerp(spider.y,spider.to,.04);spider.sq.step();pot.sq.step();vsq.step();herbs.forEach((h,k)=>{h.step()});jarS.forEach(j=>j.step());
    if(pot.ft&&!--pot.ft)pot.face=idle>900?'sleep':'calm';if(pot.stir)pot.stir--;pot.col=pot.col.map((c,i)=>lerp(c,pot.to[i],.06));
    if(pot.brew&&!--pot.brew&&pot.in.length)finish();if(pot.brew&&frame%5===0)smoke(L.px,L.rim-6,1,L.pw*.35);
    if(pot.geyser){pot.geyser--;if(frame%2===0)puffs.add({x:L.px+(R()-.5)*L.pw*.3,y:L.rim-10,vx:(R()-.5)*3,vy:-9-R()*6,life:60,size:L.pw*(.2+R()*.18),grow:.8,rot:R(),vr:.02,key:K,name:'puff',alpha:.85})}
    if(pot.ooze>0)pot.ooze--;
    if(frame%(calm()?160:46)===0)smoke(L.px,L.rim-6,1,L.pw*.3,{alpha:.4});if(!calm()&&frame%9===0)puffs.add({x:L.hx+(R()-.5)*L.hw*.4,y:L.py-6,vx:(R()-.5)*.8,vy:-1.6-R()*1.6,life:60+R()*40,size:4+R()*4,color:R()<.5?'#ffd257':'#ff9a3a'});
    who.forEach((w,i)=>{w.sq.step();if(w.mt&&!--w.mt)w.mood='';if(--w.bl<-7)w.bl=90+R()*200;if(w.et&&!--w.et){w.eff='';const b=charBox(i);smoke(b.x,b.y-b.h*.5,7,b.h*.6);mood(i,'happy',60);tone(500,.2,'sine',.12,0,250)}
      const to=w.eff==='grow'?1.5:w.eff==='tiny'?.48:1;w.s=lerp(w.s,to,.08);const b=charBox(i);if(w.eff==='fire'&&frame%46<14)puffs.add({x:b.x+(i?-1:1)*b.w*.1,y:b.y-b.h*.42,vx:(i?-1:1)*(3+R()*2),vy:(R()-.6)*1.2,life:26,size:b.h*.16,grow:.7,key:K,name:'fire'+(frame%3)});if(w.eff==='stars'&&frame%12===0)puffs.add({x:b.x+(R()-.5)*b.w,y:b.y-R()*b.h,vy:-.4,life:50,size:18,key:K,name:'spark'})});
    for(const o of loose){o.life++;if(o.rest)continue;o.vy+=.55;o.x+=o.vx;o.y+=o.vy;o.rot+=o.vr;if(o.x<20||o.x>L.W-20){o.vx*=-.7;o.x=Math.max(20,Math.min(L.W-20,o.x))}
      if(o.vy>0&&Math.abs(o.x-L.px)<L.pw*.36&&o.y>L.rim-6&&o.y<L.rim+24&&o.life>30){o.gone=1;dropIn(o.n);continue}
      if(o.vy>0&&Math.abs(o.x-L.vx)<L.bw*.5&&o.y>L.by&&o.y<L.by+30){o.gone=1;intoVessel(o.n,o.x);continue}
      const gy=L.land&&o.x<L.cx0?L.H-6:o.gy;if(o.y>gy){o.y=gy;if(o.vy>2.4){o.vy*=-.42;o.sq=.25;o.n==='i-frog'?croak():tone(150,.05,'sine',.1)}else{o.vy=0;if(Math.abs(o.vx)<.3)o.rest=1}o.vx*=.7;o.vr=0;o.rot*=.5}}
    loose=loose.filter(o=>!o.gone);
    if(!calm())for(const o of loose)if(o.n==='i-frog'&&o.rest&&R()<.004){o.rest=0;o.vy=-7;o.vx=(R()-.5)*7;o.life=0;croak()}
    for(const h of hops){h.t+=.034;const b=h.brew?charBox(h.i):{x:L.px,y:L.rim},ty=h.brew?b.y-b.h*.45:L.rim,k=Math.min(1,h.t);h.x=lerp(h.sx,b.x,k);h.y=lerp(h.sy,ty,k)-Math.sin(k*Math.PI)*L.H*.22;if(k>=1){h.gone=1;h.brew?give(h.i,h.brew.k):dropIn(h.n)}}hops=hops.filter(h=>!h.gone);
    for(const s of sprouts)s.t++;sprouts=sprouts.filter(s=>s.t<620)}
  /* eyes: pupils sit in the drawn whites and follow the finger */
  function eyes(x,y,w,px,py,k,n,rx,ry){const t=lookT&&look?look:{x:x+Math.sin(frame*.011)*300,y:y+60+Math.sin(frame*.007)*90};const X=x+(px-.5)*w,Y=y+py,a=Math.atan2(t.y-Y,t.x-X),m=Math.min(1,Math.hypot(t.x-X,t.y-Y)/90);sp(n,X+Math.cos(a)*rx*m,Y+Math.sin(a)*ry*m,k)}
  function character(i){const w=who[i],b=charBox(i),cat=!i;let n=cat?'cat-idle':'owl-idle',pup=true;const e=w.eff;
    if(e==='frog'){n=cat?'cat-frog':'owl-frog';pup=false}else if(e==='stripy'||e==='stars')n=(cat?'cat-':'owl-')+e;
    else if(w.mood){n=(cat?'cat-':'owl-')+w.mood;pup=w.mood==='sly'}else if(w.bl<0||(idle>1500&&cat)){n=cat?'cat-blink':'owl-blink';pup=false}
    const h=b.h*(1+w.sq.x*.6+(calm()?0:Math.sin(frame*.045+i*2)*.012)),W=b.h/ratio(n)*(e==='frog'?.78:1)*(1-w.sq.x*.5),al=e==='ghost'?.3+.12*Math.sin(frame*.06):1,rot=e==='float'?Math.sin(frame*.03)*.14:0,H=e==='frog'?W*ratio(n):h;
    if(cat&&e!=='frog')sp('cat-tail',b.x+W*.2,b.y-H*.06,W*.42,{ax:.72,ay:.95,flip:true,rot:Math.sin(frame*.04)*.12+w.sq.x,alpha:al});
    sp(n,b.x,b.y,W,{h:H,ay:1,alpha:al,rot});
    if(pup&&!rot&&al===1){if(cat){for(const p of[154/420,266/420])eyes(b.x,b.y-H+H*.382,W,p,0,W*.125,'pupil',W*.028,H*.022)}else for(const p of[.355,.645])eyes(b.x,b.y-H+H*.385,W,p,0,W*.13,'pupil-o',W*.04,H*.035)}
    else if(e==='ghost'||e==='float'){for(const p of cat?[154/420,266/420]:[.355,.645])if(pup)sp('pupil-o',b.x+(p-.5)*W,b.y-H*.615,W*.1)}}
  function draw(){const W=dims.w,H=dims.h;if(!L||L.W!==W||L.H!==H)bake();else{L.unit=L.bh/cap}tick();
    ctx.setTransform(dims.d,0,0,dims.d,0,0);ctx.drawImage(scene,0,0,W,H);
    const sum=pours.reduce((a,b)=>a+b,0);level=lerp(level,Math.min(sum,cap*1.06),.08);
    const{bh,bw,by,vx}=L,bx=vx-bw/2,unitH=L.unit,fl=calm()?0:Math.sin(frame*.21)*.04+Math.sin(frame*.083)*.05;
    if(L.win){const m=moonAt();sp('moon',m.x,m.y,m.w)}
    /* the fire and the cauldron */
    sp('glow',L.hx,L.py-L.pw*.2,L.hw*1.9,{alpha:.8+fl*2});
    for(let k=0;k<3;k++)sp('fire'+((frame>>3)+k)%3,L.hx+(k-1)*L.pw*.36,L.py-L.pw*.06,L.pw*(k===1?.5:.46),{ay:1,sy:1+fl*2+(pot.stir?.12:0),flip:k===2});
    const pw=L.pw*(1+pot.sq.x*.3),ph=L.pw*ratio('cauldron')*(1-pot.sq.x*.4),shx=pot.brew||pot.geyser?(R()-.5)*3:0,px=L.px+shx,rim=L.py-ph*.81;
    sp('cauldron-in',px,L.py,pw,{h:ph,ay:1});ctx.fillStyle=rgb(pot.col,.62);ctx.beginPath();ctx.ellipse(px,rim+ph*.012,pw*.352,ph*.098,0,0,7);ctx.fill();ctx.fillStyle=rgb(pot.col);ctx.beginPath();ctx.ellipse(px,rim+ph*.03,pw*.34,ph*.08,0,0,7);ctx.fill();
    ctx.strokeStyle=rgb(pot.col,1.35);ctx.lineWidth=Math.max(2,pw*.012);const sw=frame*(pot.stir?.16:.03);for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(px,rim+ph*.03,pw*(.1+k*.09),ph*(.022+k*.02),0,sw+k*1.7,sw+k*1.7+2.4);ctx.stroke()}
    for(let k=0;k<5;k++){const t=((frame*.018*(pot.stir?2:1)+k*.37)%1);sp('bub',px+Math.sin(k*2.4)*pw*.26,rim+ph*.03+Math.cos(k*1.9)*ph*.04,pw*.09*Math.sin(t*3.14))}
    pot.in.forEach((n,k)=>sp(n,px+(k-1)*pw*.18+Math.sin(frame*.05+k*2)*4,rim+ph*.05,L.iw*.6,{ay:.8,rot:Math.sin(frame*.06+k)*.3}));
    if(pot.stir)sp('spoon',px+Math.cos(sw)*pw*.16,rim+ph*.08+Math.sin(sw)*4,pw*.2,{ay:.94,rot:Math.cos(sw)*.35});
    sp('cauldron',px,L.py,pw,{h:ph,ay:1});
    if(pot.ooze>0){const k=Math.min(1,(200-pot.ooze)/30)*Math.min(1,pot.ooze/30);ctx.fillStyle=rgb(pot.col);for(let i=0;i<6;i++){const X=px+(i-2.5)*pw*.13,l=ph*k*(.3+.22*Math.sin(i*2.3+1));ctx.beginPath();ctx.moveTo(X-pw*.05,rim+ph*.08);ctx.lineTo(X-pw*.04,rim+ph*.1+l);ctx.arc(X,rim+ph*.1+l,pw*.04,3.14,0,true);ctx.lineTo(X+pw*.05,rim+ph*.08);ctx.fill()}}
    for(let k=0;k<4;k++)sp('fire'+((frame>>3)+k+1)%3,L.hx+(k-1.5)*L.pw*.25,L.py+L.pw*.03,L.pw*[.3,.2,.22,.28][k],{ay:1,sy:1+fl*3,flip:k%2});
    {const f=pot.brew?'wow':pot.face,fw=pw*.5,fy=rim+ph*.42;sp('f-'+f,px,fy,fw);if(f==='calm')for(const p of[80/300,220/300])eyes(px,fy-fw*.633/2+fw*.22,fw,p,0,fw*.085,'pupil',fw*.05,fw*.045)}
    /* hanging things */
    for(let k=0;k<2;k++){const h=L.herb[k];if(h.w)sp('herb-'+'ab'[k],h.x,6,h.w,{ay:0,rot:herbs[k].x+(calm()?0:Math.sin(frame*.02+k)*.04)})}
    {const y=spider.y*H;ctx.strokeStyle='rgba(232,220,255,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(L.spx,0);ctx.lineTo(L.spx,y);ctx.stroke();sp('spider',L.spx,y,Math.min(H*.13,W*.12),{sy:1+spider.sq.x,rot:Math.sin(frame*.03)*.08})}
    if(L.broom){const t=broom.t,j=t&&!calm()?Math.abs(Math.sin(t*.15))*30:0;sp('broom',L.broom.x+(t?Math.sin(t*.1)*22:0),L.broom.y-j,L.broom.h/ratio('broom'),{ay:1,rot:.1+(t?Math.sin(t*.22)*.3:0)})}
    /* shelves: ingredients, jars, friends */
    for(const it of L.ing){it.pop=Math.min(1,(it.pop==null?1:it.pop)+.05);const wig=idle>300&&((idle+it.x|0)%260)<26?Math.sin(idle*.7)*.12:0,k=it.pop<1?1+Math.sin(it.pop*3.14)*.25:1;sp(it.n,it.x,it.y+4,it.w*it.pop,{ay:1,rot:wig,sy:k*(1+(calm()?0:Math.sin(frame*.05+it.x)*.015))})}
    sp('glow',L.jars[0].x,L.jars[0].y-20,L.iw*1.6,{alpha:JARS[0]==='jar-glow'?.7:0});
    L.jars.forEach((j,k)=>sp(JARS[k],j.x,j.y+4,j.w,{ay:1,sy:1+jarS[k].x*.5,rot:jarS[k].x*.3}));
    for(const s of sprouts)if(s.t>0){const k=Math.min(1,s.t/20)*Math.min(1,(620-s.t)/30);sp(s.n,s.x,s.y+4,s.w,{ay:1,sy:k*(1+Math.sin(s.t*.12)*.06),sx:k,rot:Math.sin(s.t*.05+s.x)*.1})}
    character(1);character(0);
    if(book.t){const t=book.t,k=Math.min(1,t/40)*Math.min(1,(260-t)/40),X=lerp(L.books.x,W*.5+Math.cos(t*.045)*W*.3,k),Y=lerp(L.books.y-L.books.w*.6,H*.2+Math.sin(t*.09)*H*.09,k);sp((t>>3)%2?'book-up':'book-down',X,Y,L.iw*1.15,{rot:Math.cos(t*.045)*.2})}
    if(mouse.t){const k=Math.min(1,mouse.t/12,(150-mouse.t)/12);sp('mouse',L.mouse.x,L.cy+6+L.mouse.w*(1-k),L.mouse.w,{ay:1});/* hidden behind the counter edge */ctx.save();ctx.beginPath();ctx.rect(L.mouse.x-L.mouse.w,L.cy+5,L.mouse.w*2,L.mouse.w*1.1);ctx.clip();ctx.drawImage(scene,0,0,W,H);ctx.restore()}
    /* the glass vessel over its flame: fractions stack up inside */
    const kk=bw/340,base=L.base,st=L.cy+(H-L.cy)*.1-base;
    if(L.land||1){const cw=bw*.3;sp('candle-c',vx,base+st+2,cw,{ay:1});sp('wick'+((frame>>3)%2),vx,base+st-cw*ratio('candle-c')*.8,cw*.4,{ay:1,sy:1+fl})}
    sp('stand',vx,base+2,bw*1.36,{ay:0,h:Math.max(st+4,bw*.3)});
    ctx.save();const wob=1+vsq.x*.25;ctx.translate(vx,base);ctx.scale(2-wob,wob);ctx.translate(-vx,-base);
    ctx.save();const rr2=34*kk;ctx.beginPath();ctx.moveTo(bx,by-bh*.02);ctx.lineTo(bx,base-rr2);ctx.quadraticCurveTo(bx,base,bx+rr2,base);ctx.lineTo(bx+bw-rr2,base);ctx.quadraticCurveTo(bx+bw,base,bx+bw,base-rr2);ctx.lineTo(bx+bw,by-bh*.02);ctx.closePath();ctx.fillStyle='rgba(28,14,44,.55)';ctx.fill();ctx.clip();
    let acc=0;for(let i=0;i<pours.length;i++){const n=pours[i],h0=Math.min(acc,level),h1=Math.min(acc+n,level);if(h1>h0){const y0=base-h0*unitH,y1=base-h1*unitH,top=acc+n>=level;ctx.fillStyle=BOT[n][2];ctx.beginPath();ctx.moveTo(bx,y0+1);const am=top?4+Math.abs(vsq.x)*60:1.5;ctx.lineTo(bx,y1);for(let k=0;k<=8;k++)ctx.lineTo(bx+bw*k/8,y1+(calm()?0:Math.sin(frame*.07+k*1.1+i)*am));ctx.lineTo(bx+bw,y0+1);ctx.fill();
        ctx.fillStyle='rgba(20,6,40,.18)';ctx.fillRect(bx+bw*.72,y1,bw*.28,y0-y1);ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(bx+bw*.1,y1,bw*.12,y0-y1);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2.5;ctx.beginPath();for(let k=0;k<=8;k++)ctx.lineTo(bx+bw*k/8,y1+(calm()?0:Math.sin(frame*.07+k*1.1+i)*am)+1);ctx.stroke();
        if((h1-h0)*unitH>17){const z=Math.min(19,(h1-h0)*unitH*.36);ctx.font=`900 ${Math.max(14,z*1.15)}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=5;ctx.strokeStyle='rgba(23,13,32,.75)';const tx=BOT[n][0]+'/'+BOT[n][1];ctx.strokeText(tx,vx+bw*.12,(y0+y1)/2);ctx.fillStyle='#fff';ctx.fillText(tx,vx+bw*.12,(y0+y1)/2)}}acc+=n}
    if(level>.5)for(let k=0;k<8;k++){const t=((frame*.8+k*47)%Math.max(8,level*unitH))/(level*unitH);sp('bub',bx+bw*(.12+((k*29)%76)/100)+Math.sin(frame*.05+k)*4,base-t*level*unitH,7+(k%4)*4,{alpha:.8})}
    const ls=base-level*unitH;for(const f of floaters){const on=level*unitH>14,ty=on?ls+Math.sin(frame*.05+f.ph)*3:base-4;f.vy+=on&&f.y>ty?-.7:.5;f.vy*=.9;f.y+=f.vy;if(!on&&f.y>base-4){f.y=base-4;f.vy*=-.3}sp(f.n,vx+f.x*bw,f.y+L.iw*.2,L.iw*.72,{ay:on?.72:1,rot:Math.sin(frame*.03+f.ph)*.16});if(on&&frame%40===0&&R()<.4)puffs.add({x:vx+f.x*bw,y:ls,vy:-1,life:40,size:14,key:K,name:f.n==='i-star'?'spark':'bub'})}
    if(sum>target&&frame%6===0)puffs.add({x:bx+R()*bw,y:ls,vx:(R()-.5)*2,vy:-2-R()*2,g:.06,life:40,size:16+R()*14,key:K,name:'bub'});
    ctx.restore();
    /* marks etched in the glass */
    const lcm=(a,b)=>a/gcd(a,b)*b,tb=[target,...bottles].map(v=>simp(v)[1]).reduce(lcm,1),den=tb*(cap/U);ctx.strokeStyle='rgba(255,255,255,.85)';for(let k=1;k<den;k++){const y=base-k*bh/den;ctx.lineWidth=k%tb===0?4:2;ctx.beginPath();ctx.moveTo(bx,y);ctx.lineTo(bx+bw*(k%tb===0?.3:.14),y);ctx.stroke()}
    sp('vessel',vx,base+20*kk,420*kk,{ay:1});ctx.restore();
    /* the measuring stick: 0 at the bottom, every whole marked, a pointer that rides the level */
    {const nw=Math.max(34,Math.min(58,W*.05)),nx=bx-nw*.5-Math.max(12,24*kk),txt=n=>{if(!n)return '0';const w=Math.floor(n/U),r=n%U,[a2,b2]=simp(r);return (w?w+' ':'')+(r?a2+'/'+b2:'')||'0'},pad=13;
      ctx.fillStyle='#170d20';ctx.beginPath();ctx.roundRect?ctx.roundRect(nx-nw/2-4,by-pad-4,nw+8,bh+pad*2+8,9):ctx.rect(nx-nw/2-4,by-pad-4,nw+8,bh+pad*2+8);ctx.fill();ctx.fillStyle='#f6e2b4';ctx.beginPath();ctx.roundRect?ctx.roundRect(nx-nw/2,by-pad,nw,bh+pad*2,6):ctx.rect(nx-nw/2,by-pad,nw,bh+pad*2);ctx.fill();ctx.fillStyle='rgba(150,90,40,.28)';ctx.fillRect(nx-nw/2,by-pad,nw*.14,bh+pad*2);
      const fs=Math.max(11,Math.min(16,nw*.3)),room=bh/den;ctx.textAlign='right';ctx.textBaseline='middle';
      for(let k=0;k<=den;k++){const v=k*cap/den,y=base-v*unitH,whole=v%U===0;ctx.fillStyle='#2a1410';ctx.fillRect(nx+nw/2-(whole?13:8),y-1.5,whole?13:8,3);if(whole||room>fs*1.05){ctx.font=`900 ${whole?fs*1.25:fs}px Nunito,system-ui`;ctx.fillText(txt(v),nx+nw/2-(whole?16:11),y)}}
      const ly=base-level*unitH;ctx.fillStyle=sum>target?'#ff6a5a':sum===target?'#8edb4a':'#ffbe5c';ctx.strokeStyle='#170d20';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(nx-nw/2+2,ly);ctx.lineTo(nx-nw/2-16,ly-11);ctx.lineTo(nx-nw/2-16,ly+11);ctx.closePath();ctx.fill();ctx.stroke();
      if(sum){ctx.font='900 17px Nunito,system-ui';ctx.textAlign='right';ctx.lineWidth=5;ctx.strokeText(txt(sum),nx-nw/2-20,ly);ctx.fillText(txt(sum),nx-nw/2-20,ly)}}
    /* the magic line, and a note that says how much */
    {const ty=base-target*unitH,nw=L.land?Math.min(110,W*.085):W*.17,x1=bx+bw+10*kk,nx=Math.min(x1+nw*.62,W-nw*.5-2),hid=hide&&!done,ny=hid?by+bh*.2:ty;
      if(!hid){ctx.lineCap='round';for(const[c,w]of[['#170d20',9],['#ffd257',5]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash([12,11]);ctx.lineDashOffset=calm()?0:-frame*.35;ctx.beginPath();ctx.moveTo(bx-4,ty);ctx.lineTo(x1+8,ty);ctx.stroke()}ctx.setLineDash([]);ctx.lineCap='butt'}
      sp('note',nx,ny,nw,{rot:calm()?0:Math.sin(frame*.03)*.03});if(show&&show<3){ctx.fillStyle='#2a1410';ctx.font=`900 ${nw*.24}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(show===1?String(fmt(target/U,3)):fmt(target/U*100,1)+'%',nx,ny)}else fracText(target,nx,ny,nw*.2,'#2a1410');
      sp('star',nx+nw*.42,ny-nw*.28,nw*.36*(1+(calm()?0:Math.sin(frame*.08)*.08)))}
    if(magic){magic++;const a=Math.max(0,1-magic/120);sp('glow',vx,ls,bw*(2.4+magic/40),{alpha:a});if(magic%3===0&&magic<60)sparks(vx+(R()-.5)*bw,ls,1,5)}
    /* candles */
    L.cand.forEach((c,k)=>{const h=c.w*ratio(c.n);sp(c.n,c.x,c.y,c.w,{ay:1});if(wick[k]){sp('glow',c.x,c.y-h,c.w*3,{alpha:.65+fl*2});sp('wick'+((frame>>3)+k)%2,c.x,c.y-h*.9,c.w*.42,{ay:1,sy:1+fl*2})}});
    /* fraction bottles, each drawn at its real size next to the others, with its tag */
    hits=[];const n=bottles.length,span=L.bx[1]-L.bx[0],gap=Math.min(span/n,L.land?150:130),mid=(L.bx[0]+L.bx[1])/2,unit=Math.min(bw*bh,W*H*.09),wid=v=>Math.sqrt(v/U*unit/HOLD[v]),mx=Math.max(...bottles.map(wid)),k0=Math.min(.62,gap*1.02/mx,(L.bb-L.cy+H*(L.land?.1:.02))/(mx*1.093)),tg=Math.min(gap*.46,L.land?46:38);
    bottles.forEach((v,i)=>{const x=mid+(i-(n-1)/2)*gap,w=wid(v)*k0,h=w*1.093,fly=anim.some(a=>a.i===i&&a.t<.75)||[...held.values()].some(q=>q.i===i&&q.bottle!=null&&q.drag);hits.push({x,y:L.bb-h*.42,r:Math.min(gap*.55,Math.max(38,w*.6)),n:v,i,w});
      const grow=fly?.0:1;if(!fly||n)sp('b'+v,x,L.bb,w*(fly?.9:1),{ay:1,alpha:fly?.28:1,sy:1+(calm()?0:Math.sin(frame*.05+i)*.012)});
      sp('tag',x,L.bb+tg*.42,tg);fracText(v,x,L.bb+tg*.52,tg*.33,'#2a1410')});
    /* loose toys, brews, visitors, things in the air */
    for(const o of loose){o.sq=(o.sq||0)*.86;const w=L.iw*o.s;sp(o.n,o.x,o.y+2,w*(1+(o.sq||0)*.6),{ay:1,h:w*ratio(o.n)*(1-(o.sq||0)*.7),rot:o.rot})}
    brews.forEach((b,i)=>{b.t=Math.min(1,b.t+.03);const s=brewSpot(i);b.X=lerp(b.fx,s.x,b.t);b.Y=lerp(b.fy,s.y,b.t)-Math.sin(b.t*3.14)*H*.2;if(b.t>=1)sp('glow',b.X,b.Y-L.brew.w*.4,L.brew.w*1.9,{alpha:.45+.2*Math.sin(frame*.06)});sp('p-'+b.k,b.X,b.Y,L.brew.w*Math.min(1,.4+b.t),{ay:1,rot:b.t<1?Math.sin(b.t*9)*.4:(calm()?0:Math.sin(frame*.05+i)*.03)})});
    for(const v of visitors){v.t++;v.sq.step();if(v.t<0){const k=(v.t+90)/90;v.px=vx;v.py=ls-Math.min(H*.2,k*H*.25)}else{const k=Math.min(1,v.t/90);v.px=lerp(v.px,W*(.5+.4*Math.sin(v.t*.006+v.ph)),.02*k+.004);v.py=lerp(v.py,H*(.24+.1*Math.sin(v.t*.017+v.ph)),.03)}
      if(v.spin){v.spin+=.05;if(v.spin>2)v.spin=0}sp(v.n,v.px,v.py,L.iw*1.35*(1+v.sq.x*.5)*(v.t<0?Math.min(1,(v.t+95)/40):1),{rot:v.spin?v.spin*6.28:Math.sin(frame*.05+v.ph)*.12})}
    if(visitors.length&&visitors[0].t>2600)visitors.shift();
    for(let k=anim.length-1;k>=0;k--){const a=anim[k];a.t+=.024;if(a.t>1){anim.splice(k,1);continue}const h=hits[a.i];if(!h){continue}const w=h.w*1.12,sx=a.x??h.x,sy=a.y??h.y,tx=vx-w*.5,ty=by-w*.22,mv=Math.min(1,a.t/.32),bk=Math.max(0,(a.t-.74)/.26),e1=mv*mv*(3-2*mv),X=lerp(lerp(sx,tx,e1),h.x,bk),Y=lerp(lerp(sy,ty,e1),h.y,bk)-Math.sin(mv*3.14)*20,tilt=Math.max(0,Math.min(1,(a.t-.24)/.12))*(1-Math.min(1,bk*3))*1.9;
      if(a.t>.34&&a.t<.76){ctx.strokeStyle=a.c;ctx.lineCap='round';ctx.lineWidth=Math.max(4,w*.13)*(1-Math.abs(a.t-.55)*2.2);ctx.beginPath();ctx.moveTo(vx-w*.02,ty+w*.12);ctx.quadraticCurveTo(vx+w*.08,by,vx+w*.06,ls);ctx.stroke();ctx.lineCap='butt';if(frame%4===0)sparks(vx+w*.06,ls,1,3,'bub',16)}
      if(!calm()||tilt)sp('b'+a.n,X,Math.max(Y,w*.4),w,{rot:tilt})}
    for(const h of hops)sp(h.brew?'p-'+h.brew.k:h.n,h.x,h.y,L.iw*(h.s||1),{rot:h.t*6.28*(h.brew?0:1)});
    puffs.draw(ctx);
    for(const h of held.values()){h.t++;const k=1.18;if(h.bottle!=null){if(h.drag)sp('b'+h.bottle,h.x,h.y,h.w*1.15,{rot:inVessel(h.x,h.y)?.5:0})}else sp(h.brew?'p-'+h.brew.k:h.n,h.x,h.y-10,(h.brew?L.brew.w:L.iw*(h.s||1))*k,{rot:Math.sin(h.t*.2)*.08});
      if(h.drag){const i=over(h.x,h.y);if(i>=0&&!who[i].mood)mood(i,'wow',24)}}
  }
  function resize(){dims=fitCanvas(cv);bake()}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  g.hint=()=>{const sum=pours.reduce((a,b)=>a+b,0),left=target-sum;if(done)return null;if(left<0)return stage.querySelector('#undo');
    const can=new Set([0]);for(let v=0;v<=left;v++)if(can.has(v))for(const b of bottles)can.add(v+b);
    const h=hits.find(o=>o.n<=left&&can.has(left-o.n));if(!h)return stage.querySelector('#empty');const r=cv.getBoundingClientRect();return{x:r.left+h.x,y:r.top+h.y}};
  bake();
  lvl=learn.spot('potion');gen();ui.hint(hide?'Tap bottles to pour. The line is hidden: read the number!':'Tap bottles to pour. Fill exactly to the gold line!',4500);
  g.key(e=>{const k=e.key.toLowerCase();if(/^[1-9]$/.test(k)&&bottles[+k-1]!=null){pourB(bottles[+k-1],+k-1);return true}
    if(k==='z'||k==='backspace'){stage.querySelector('#undo').click();return true}if(k==='e'||k==='0'){stage.querySelector('#empty').click();return true}if(k==='n'){stage.querySelector('#next').click();return true}return false});
  g.loop(()=>{frame++;draw()});calmStart();
  GAMES.potion._debug={get hide(){return hide},get target(){return target},get bottles(){return bottles},pourB,get lvl(){return lvl},get ease(){return e},gen,setLvl(v){lvl=v;gen()},get hits(){return hits},get pours(){return pours},U,get cap(){return cap},get room(){return{L,loose,brews,pot,who,floaters,visitors,drop:dropIn,give}}};
}});
