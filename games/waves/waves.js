/* ============================================================
   WAVE LAB — pendulum, ripple tank interference, sound strings
   ============================================================ */
defineGame('waves',{
init(stage,g){
  /* drawn pictures (art-src/waves/make.py). ic() puts one in a button */
  const K='waves',ic=(n,px=30)=>art.html(K,n,px),rnd=(a,b)=>a+Math.random()*(b-a),calm=typeof calmMotion==='function'&&calmMotion();
  let mode='pend',frame=0,t=0;
  const PD={L:1.5,g:9.8,amp:25,th:25*Math.PI/180,w:0,swings:0,lastSign:1,t0:0,many:false};
  const RP={f:1.2,sp:2.2,sources:[],gap:false};
  const ST={n:1,f:220,on:false,osc:null,gain:null};
  const ui=labShell(stage,{label:'Wave lab',top:`${chips('wm',[['pend',ic('lantern',22)+' Pendulum'],['ripple',ic('frog',30)+' Ripples'],['string',ic('whale_sing',38)+' Sound string']],'pend')}<span class="sep"></span><span id="ex" class="pbar"></span>`,panel:'<div id="pn"></div>'});
  const {cv,panel}=ui,real=cv.getContext('2d'),nul=document.createElement('canvas').getContext('2d');let ctx=real,dims=fitCanvas(cv);
  const RED='#E8384F',BLUE='#2F6FE0',GRN='#1FA463',PUR='#9A5BFF',ORG='#FF8A2B';
  function ex(){const e=stage.querySelector('#ex');
    const gp=pickName(PLANETS,PD.g),dp=pickName(DRIPS,RP.f),np=pickName(NOTES,ST.f);
    e.innerHTML=mode==='pend'?`<button class="pbtn small go" id="beat">${BT.on?ic('drum_hit',32)+' Stop drum':ic('drum',28)+' Match the beat'}</button><button class="pbtn small" id="gmenu">${ic(gp[0],26)} ${gp[1]} <span class="caret">▾</span></button><button class="pbtn small" id="many">${PD.many?ic('monkey',28)+' One pendulum':ic('l3',22)+' Pendulum wave'}</button><button class="pbtn small" id="rel">${ic('i_go',24)} Let go</button>${PD.many?'':'<button class="pbtn small go" id="pguess">'+ic('i_think',24)+' Guess</button>'}`
      :mode==='ripple'?`<button class="pbtn small" id="fmenu">${ic(dp[0])} ${dp[1]} drips <span class="caret">▾</span></button><button class="pbtn small" id="two">${ic('i_two')} Two drips</button><button class="pbtn small" id="slit">${ic('bamboo',38)} ${RP.gap?'Remove wall':'Wall with gaps'}</button><button class="pbtn small" id="clr">${ic('i_broom')} Clear</button>`
      :`<button class="pbtn small go" id="play">${ST.on?ic('i_mute',28)+' Stop sound':ic('i_play',28)+' Play sound'}</button><button class="pbtn small" id="nmenu">${ic(np[0])} ${np[1]} note <span class="caret">▾</span></button><span class="hbar">${[1,2,3,4,5,6].map(n=>`<button class="pbtn small ${n===ST.n?'on':''}" data-hn="${n}" aria-label="${n} loops">${ic('h'+n,30)}${n}</button>`).join('')}</span>`}
  function info(){const pn=panel.querySelector('#pn');
    if(mode==='pend'){const T=2*Math.PI*Math.sqrt(PD.L/PD.g),meas=PD.swings>1?(t-PD.t0)/((PD.swings-1)/2):0;
      /* Match the beat: no seconds anywhere while the drum plays, so the match is made by ear (the numbers come back after) */
      if(BT.on){patchPanel(pn,`<div class="fx big hot"><span class="tag">${ic('drum',30)} Listen!</span><div class="row">Listen to the swing's ticks. Do they keep time with the drum?</div><div class="row note">Too fast? Make the string longer. Too slow? Make it shorter.</div></div>
        <div class="fx"><span class="tag">Tries</span><div class="row"><span class="num">${BT.tries}</span></div></div>`);return}
      patchPanel(pn,`
        <div class="fx big hot"><span class="tag">One swing (period)</span><div class="row">${V('T',GRN)} = 2${V('π','#1D1842')}√${frac(V('L',BLUE),V('g',PUR))} = <span class="num" style="color:${GRN}">${fmt(T,2)}</span> s</div><div class="row note">Exact for small swings. Big swings take a little longer.</div></div>
        <div class="fx"><span class="tag">Stopwatch says</span><div class="row"><span class="num">${meas?fmt(meas,2):'…'}</span> s per swing <span class="note">(${Math.floor(PD.swings/2)} swings)</span></div></div>
        <div class="fx"><span class="tag">Surprise!</span><div class="row">The starting angle ${V('θ',RED)} is not in the formula.</div><div class="row note">Big swing or small swing, it takes about the same time. Galileo noticed this in 1602.</div></div>
        <div class="fx"><span class="tag">Swings per second</span><div class="row">${V('f',ORG)} = ${frac(1,V('T',GRN))} = <span class="num">${fmt(1/T,2)}</span> Hz</div></div>`)}
    if(mode==='ripple'){const lam=RP.sp/RP.f;
      patchPanel(pn,`
        <div class="fx big hot"><span class="tag">Wave speed</span><div class="row">${V('v',GRN)} = ${V('f',ORG)} × ${V('λ',BLUE)}</div><div class="row"><span class="num">${fmt(RP.sp,1)}</span> = <span class="num" style="color:${ORG}">${fmt(RP.f,1)}</span> × <span class="num" style="color:${BLUE}">${fmt(lam,2)}</span></div><div class="row note">Faster drips make shorter waves. The speed stays the same.</div></div>
        <div class="fx"><span class="tag">Two waves meet</span><div class="row">top + top = <b>BIG</b> &nbsp; top + bottom = <b>flat</b></div><div class="row note">This is called interference. Tap two spots and look for the calm stripes.</div></div>
        <p class="note">Tap the water to make a drip. Tap a drip to remove it.</p>`)}
    if(mode==='string'){const f=ST.f*ST.n,Lm=.65,lam=2*Lm/ST.n;
      patchPanel(pn,`
        <div class="fx big hot"><span class="tag">Pitch you hear</span><div class="row">${V('f',ORG)}<sub>${V('n',PUR)}</sub> = ${V('n',PUR)} × ${V('f',ORG)}<sub>1</sub> = ${ST.n} × ${ST.f} = <span class="num" style="color:${ORG}">${f}</span> Hz</div></div>
        <div class="fx"><span class="tag">Wave length on the string</span><div class="row">${V('λ',BLUE)} = ${frac('2'+V('L','#1D1842'),V('n',PUR))} = ${frac('2 × 0.65 m',ST.n)} = <span class="num" style="color:${BLUE}">${fmt(lam,3)}</span> m</div></div>
        <div class="fx"><span class="tag">Still points (nodes)</span><div class="row"><span class="num">${ST.n+1}</span> spots never move</div><div class="row note">Doubling n jumps up one octave. That is how guitars make harmonics.</div></div>`)}}
  /* menus instead of sliders */
  const PLANETS=[['p_moon','Moon',1.6],['p_mars','Mars',3.7],['p_earth','Earth',9.8],['p_jup','Jupiter',24.8]],DRIPS=[['turtle_s','Slow',.6],['heron','Medium',1.2],['rabbit','Fast',2.2]],NOTES=[['whale','Low',110],['octo','Middle',220],['plover','High',440]];
  const pickName=(L,v)=>L.reduce((a,b)=>Math.abs(b[2]-v)<Math.abs(a[2]-v)?b:a);
  function menuOf(btn,L,cur,cb){popMenu(btn,`<div class="popgrid">${L.map(([e,n,v])=>`<button class="popitem ${Math.abs(v-cur)<1e-6?'on':''}" data-v="${v}"><span class="pe">${ic(e,56)}</span>${n}</button>`).join('')}</div>`,b=>{cb(+b.dataset.v);ex();info()})}
  /* drum periods by level (learn.level think.cause): easy middling beats first, then very slow and very fast ones */
  const BEATS=[2,1.6,2.6,1.2,3],BT={on:false,T:2,next:0,lv:0,tries:0};const beatStars=learn.firsts('waves.beat');
  const period=()=>2*Math.PI*Math.sqrt(PD.L/PD.g);
  function beatTick(){if(!BT.on||mode!=='pend'||PD.many)return;if(t>=BT.next){BT.next=t+BT.T;tone(110,.12,'sine',.35);noise(.05,200,.5,.25);BT.flash=1}}
  function beatJudge(){if(!BT.on)return;BT.tries++;const r=period()/BT.T;
    if(Math.abs(r-1)<.06){BT.on=false;learn.tried('waves','think.cause',BT.tries<=3,'beat '+BT.T);const key=String(BT.T),first=!beatStars.has(key);beatStars.add(key);ex();
      win(stage,null,null,'In time with the drum! '+ic('drum',40),true,{star:first});say('Perfect! The swing matches the drum.');rewards.discover('waves.beat','🥁','A longer string swings slower, so you can tune a pendulum to a beat.')}
    else say(r<1?'Too fast! Make the string longer.':'Too slow! Make the string shorter.');info()}
  function release(){learn.played('waves','think.cause');PD.th=PD.amp*Math.PI/180;PD.w=0;PD.swings=0;PD.t0=t;PD.lastSign=1;PD.bobs=null;HX.forEach(h=>{if(!h.f&&Math.abs(h.th)<.12)h.w+=rnd(-1,1)*.6})}
  stage.querySelector('#ex').addEventListener('click',e=>{const hb=e.target.closest('[data-hn]');if(hb){ST.n=+hb.dataset.hn;if(ST.on)setOsc();tone(ST.f*ST.n,.4,'triangle',.15);sing(30);ex();info();return}
    const id=e.target.closest('button')?.id;if(!id)return;tone(560,.07,'triangle');
    if(id==='gmenu'){menuOf(e.target.closest('button'),PLANETS,PD.g,v=>{PD.g=v;PD.swings=0;release()});return}
    if(id==='fmenu'){menuOf(e.target.closest('button'),DRIPS,RP.f,v=>{RP.f=v});return}
    if(id==='nmenu'){menuOf(e.target.closest('button'),NOTES,ST.f,v=>{ST.f=v;if(ST.on)setOsc()});return}
    if(id==='rel')release();
    if(id==='beat'){if(BT.on){BT.on=false;ex();info();return}if(PD.g!==9.8||PD.many){PD.g=9.8;PD.many=false;release()}   /* drum beats are tuned for Earth */
      BT.lv=learn.level('think.cause',BEATS.length-1);BT.T=BEATS[BT.lv];BT.on=true;BT.next=t+.5;BT.tries=0;ex();info();
      say('Make the swing match the drum! Drag the string longer or shorter.');return}
    /* 🤔 Guess: the string is about to get longer or shorter. Will it swing faster or slower? Then watch. */
    if(id==='pguess'){stage.querySelector('.wv-guess')?.remove();const longer=PD.L<1.6?true:PD.L>2.4?false:Math.random()<.5,nl=clamp(+(PD.L*(longer?1.8:.5)).toFixed(2),.25,3);
      const box=document.createElement('div');box.className='wv-guess';box.innerHTML=`<b>${longer?'A longer string!':'A shorter string!'} Faster or slower?</b><button data-g="fast" aria-label="Faster">${ic('rabbit',50)}</button><button data-g="slow" aria-label="Slower">${ic('turtle_s',54)}</button>`;
      cv.parentElement.appendChild(box);say(longer?'A longer string! Faster or slower?':'A shorter string! Faster or slower?');
      box.addEventListener('click',ev=>{const b=ev.target.closest('[data-g]');if(!b)return;const ok=(b.dataset.g==='slow')===longer;box.remove();PD.L=nl;PD.bobs=null;release();info();learn.tried('waves','think.predict',ok,longer?'longer':'shorter');
        g.later(()=>{if(ok){win(stage,null,null,longer?'Longer = slower '+ic('turtle_s',44):'Shorter = faster '+ic('rabbit',40),true);rewards.discover('waves.length','🕰️','A longer string swings slower. A shorter string swings faster.')}else ui.hint(longer?'Watch: the longer string swings slower!':'Watch: the shorter string swings faster!',4000)},3000)});return}if(id==='many'){PD.many=!PD.many;PD.bobs=null;release();ex()}
    if(id==='two'){RP.sources=[{x:.38,y:.35,ph:0},{x:.62,y:.35,ph:0}];RP.t0=t}if(id==='clr'){RP.sources=[]}if(id==='slit'){RP.gap=!RP.gap;if(RP.gap)RP.sources=[{x:.5,y:.12,ph:0}];ex()}
    if(id==='play'){ST.on=!ST.on;ST.on?setOsc():stopOsc();if(ST.on&&!soundOn)ui.hint('Sound is off. Tap 🔇 at the top to hear the string.',3500,true);ex()}});
  function setOsc(){learn.played('waves','create.music');const a=audio();if(!a||!soundOn)return;if(!ST.osc){ST.osc=a.createOscillator();ST.gain=a.createGain();ST.osc.type='triangle';ST.gain.gain.value=0;ST.osc.connect(ST.gain).connect(a.destination);ST.osc.start()}
    ST.osc.frequency.setTargetAtTime(ST.f*ST.n,a.currentTime,.03);ST.gain.gain.setTargetAtTime(.12,a.currentTime,.05)}
  /* fades out and really stops the oscillator; works after leaving the game too (plain timer, not a game timer) */
  function stopOsc(){if(ST.osc){const a=audio(),o=ST.osc,gn=ST.gain;try{gn.gain.cancelScheduledValues(a.currentTime);gn.gain.setTargetAtTime(0,a.currentTime,.03)}catch(e){}setTimeout(()=>{try{o.stop();o.disconnect();gn.disconnect()}catch(e){}},250);ST.osc=null;ST.gain=null}}
  /* the sound button silences the string, and turning sound back on resumes it if Play is still on */
  const onSound=on=>{if(!on)stopOsc();else if(ST.on&&mode==='string')setOsc()};soundHooks.add(onSound);
  g.onEnd(()=>{soundHooks.delete(onSound);stopOsc()});
  bindChips(ui.top,'wm',m=>{mode=m;stage.querySelector('.wv-guess')?.remove();if(m!=='string'){stopOsc();ST.on=false}puffs.clear();stat.key='';chalFit();ex();info()});
  /* ============================================================ the woodblock sea ============================================================
     Pictures only decorate: PD, RP and ST above hold the exact physics, and nothing here changes them except a finger. */
  const INK='#17243f',PAPER='#f3e6ca',puffs=art.puffs(160),SHO='Shojumaru,Nunito,system-ui';
  /* eyes: [x, y, r] as parts of the picture (r of its width), from art-src/waves/eyes.json; the pupils look at the last finger and blink */
  const TWO=(x1,x2,y,r,lid)=>({e:[[x1,y,r],[x2,y,r]],lid}),ONE=(x,y,r,lid)=>({e:[[x,y,r]],lid});
  const EYE={lantern:TWO(.358,.642,.464,.0895,'#ea8f43'),lantern_on:TWO(.358,.642,.464,.0895,'#fff0b0'),bell:TWO(.4,.6,.513,.075,'#6a9a86'),monkey:TWO(.412,.588,.321,.064,'#e8937a'),monkey_joy:TWO(.412,.588,.321,.064,'#e8937a'),monkey_eek:TWO(.412,.588,.321,.08,'#e8937a'),
    daruma:TWO(.37,.63,.426,.08,PAPER),daruma_joy:TWO(.37,.63,.426,.08,PAPER),octo:TWO(.413,.587,.345,.0645,'#e4683c'),octo_eek:TWO(.413,.587,.345,.0774,'#e4683c'),teapot:TWO(.418,.618,.526,.0636,'#234a80'),fish:ONE(.161,.4545,.047,'#d9542c'),
    heron:ONE(.3154,.226,.0423,'#fbf5e6'),heron_up:ONE(.3154,.226,.0423,'#fbf5e6'),crab:TWO(.4167,.5833,.278,.0625,'#d9542c'),crab_up:TWO(.4167,.5833,.278,.0625,'#d9542c'),frog:TWO(.352,.648,.2455,.068,'#8fb04c'),frog_jump:TWO(.352,.648,.2455,.068,'#8fb04c'),
    rain:TWO(.408,.6,.49,.0577,'#a9cdd2'),rain_on:TWO(.408,.6,.49,.0577,'#a9cdd2'),whale:ONE(.3786,.4588,.0429,'#2c558a'),whale_sing:ONE(.3786,.4588,.0429,'#2c558a'),whale_wow:ONE(.3786,.4588,.0429,'#2c558a'),plover:ONE(.3288,.418,.0685,'#fbf5e6'),plover_up:ONE(.3288,.418,.0685,'#fbf5e6'),spost:ONE(.5474,.1429,.0895,'#5b9c8e')};
  const look={x:0,y:0,till:-9};const seeds=new Map();
  /* ---------- speed: a picture drawn upright at a steady size is scaled once, then copied dot for dot on whole screen dots
     (many times cheaper than scaling the big atlas every frame). A size has to hold for a few frames before it is kept. */
  const SC=new Map();let scPx=0;
  function copy(n,pw,ph,flip){const id=n+(flip?'-':'+')+pw+'x'+ph;let e=SC.get(id);if(!e)SC.set(id,e={n:0,c:null,t:frame});if(!e.c&&frame-e.t>2)e.n=0;e.t=frame;if(e.c)return e.c;if(++e.n<3||pw*ph>1.2e6)return null;
    e.c=document.createElement('canvas');e.c.width=pw;e.c.height=ph;const x=e.c.getContext('2d');if(flip){x.translate(pw,0);x.scale(-1,1)}art.draw(x,K,n,pw/2,ph/2,pw,{h:ph});scPx+=pw*ph;
    if(scPx>5e6||SC.size>260)for(const[k,q]of[...SC].sort((a,b)=>a[1].t-b[1].t)){if(q===e||(scPx<=3.5e6&&SC.size<=160))break;if(q.c){scPx-=q.c.width*q.c.height;q.c.width=q.c.height=0}SC.delete(k)}
    return e.c}
  const dots=(c,X,Y)=>{ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,X,Y);ctx.setTransform(dims.d,0,0,dims.d,0,0)};
  /* like art.draw(ctx,K,...), only for the plain page position (no ctx.translate around it) */
  function pic(n,x,y,w,o={}){const s=art.size(K,n),d=dims.d,sx=o.sx==null?1:o.sx,sy=o.sy==null?1:o.sy;
    if(!(o.rot>.004||o.rot<-.004)&&sx>0&&sy>0){const h=o.h||w*s[1]/s[0],pw=Math.round(w*sx*d),ph=Math.round(h*sy*d),c=pw>0&&ph>0&&copy(n,pw,ph,!!o.flip);
      if(c){const ax=o.ax==null?.5:o.ax,ay=o.ay==null?.5:o.ay;if(o.alpha!=null)ctx.globalAlpha=Math.max(0,Math.min(1,o.alpha));dots(c,Math.round(x*d-pw*(o.flip?1-ax:ax)),Math.round(y*d-ph*ay));if(o.alpha!=null)ctx.globalAlpha=1;return true}}
    return art.draw(ctx,K,n,x,y,w,o)}
  function sp(n,x,y,w,o={}){const s=art.size(K,n),h=w*s[1]/s[0],ax=o.ax==null?.5:o.ax,ay=o.ay==null?.5:o.ay,e=EYE[n];
    if(!e){pic(n,x,y,w,o);return}
    const body=pic(n,x,y,w,o);
    const id=o.id||n;let sd=seeds.get(id);if(sd==null)seeds.set(id,sd=Math.random()*9);
    ctx.save();ctx.translate(x,y);if(o.alpha!=null)ctx.globalAlpha*=o.alpha;if(o.rot)ctx.rotate(o.rot);ctx.scale((o.flip?-1:1)*(o.sx==null?1:o.sx),o.sy==null?1:o.sy);
    if(body){const shut=o.shut||((t+sd)%(3.4+sd*.25))<.13,seen=t<look.till;
      const lx=seen?look.x-x:Math.cos(t*.5+sd)*90,ly=seen?look.y-y+h*(ay-.4):Math.sin(t*.37+sd*2)*60,a=Math.atan2(ly,lx)-(o.rot||0),m=Math.min(1,Math.hypot(lx,ly)/60);
      for(const[ex,ey,er]of e.e){const cx=(ex-ax)*w,cy=(ey-ay)*h,r=er*w;
        if(shut){ctx.fillStyle=e.lid;ctx.beginPath();ctx.arc(cx,cy,r*1.12,0,7);ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=Math.max(1.5,r*.26);ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy-r*.25,r*.85,.35,Math.PI-.35);ctx.stroke()}
        else{const px=cx+Math.cos(a)*r*.4*m*(o.flip?-1:1),py=cy+Math.sin(a)*r*.38*m;ctx.fillStyle=INK;ctx.beginPath();ctx.arc(px,py,r*.54,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px-r*.17,py-r*.2,r*.17,0,7);ctx.fill()}}}
    ctx.restore()}
  const unit=()=>clamp(Math.min(dims.w/760,dims.h/480),.66,1.5),wide=()=>dims.w>=640;
  const drops=(x,y,n,v=5)=>{for(let i=0;i<n;i++)puffs.add({x:x+rnd(-14,14),y,vx:rnd(-v,v)*.6,vy:rnd(-v*1.3,-v*.4),g:.3,life:rnd(26,46),size:rnd(5,12),color:pick(['#fbf5e6','#a9cdd2','#fbf5e6'])})};
  const petals=(n,x,y,v=2)=>{for(let i=0;i<n;i++)puffs.add({key:K,name:pick(['petal0','petal1','petal0','leaf']),x:x==null?rnd(-40,dims.w):x+rnd(-20,20),y:y==null?rnd(-30,dims.h*.4):y+rnd(-20,20),vx:rnd(.6,v),vy:rnd(.3,1),g:.012,drag:.995,life:rnd(140,260),size:rnd(12,22)*unit(),vr:rnd(-.05,.05),rot:rnd(0,6)})};
  const starry=(x,y,n=5,nm='star')=>{for(let i=0;i<n;i++)puffs.add({key:K,name:nm==='note'?pick(['note0','note1']):nm,x,y,vx:rnd(-3,3),vy:rnd(-4,-1),g:.03,life:rnd(40,70),size:rnd(16,28)*unit(),vr:rnd(-.06,.06)})};
  /* one row of a sea strip (the pictures join up sideways); it slides and heaves */
  function row(n,y,w,off,sy=1){const s=art.size(K,n),h=w*s[1]/s[0]*sy,d=dims.d,pw=Math.round(w*d),c=copy(n,pw,Math.round((h+1)*d));
    if(c){const Y=Math.round(y*d-d/2);ctx.setTransform(1,0,0,1,0,0);for(let X=-Math.round((((off%(w-1))+w-1)%(w-1))*d);X<cv.width;X+=pw-1)ctx.drawImage(c,X,Y);ctx.setTransform(d,0,0,d,0,0);return h}
    for(let x=-(((off%w)+w)%w);x<dims.w;x+=w-1)art.draw(ctx,K,n,x+w/2,y+h/2,w,{h:h+1});return h}
  /* ---------- still scenery, painted once to its own canvas ---------- */
  const still=document.createElement('canvas'),sc2=still.getContext('2d'),stat={key:'x'};
  const SKY={dawn:['#5f9fb0','#cfe0d0','#f8e3c0','#f0b08a'],day:['#2f6f98','#9cc8c8','#f3e6ca','#f3cf9c'],dusk:['#24476f','#7ba7ae','#f3cf9a','#e0713f'],night:['#0f1b38','#1c3866','#3f6f93','#a9c0b8'],moon:['#0d1428','#1f2d4d','#4b5a78','#aeb6ba'],mars:['#7c2f24','#c9623c','#eeb184','#f5dcb0'],jup:['#6a3f36','#c98a55','#f0cf98','#f7e8c4'],deep:['#0f1b38','#18305a','#2c5a86','#6f9fb0']};
  const today=pick(['dawn','day','dusk','day']);const WD={night:false,sunT:-9,surge:0,shake:0};
  const isNight=()=>mode==='string'||WD.night||PD.g===1.6;
  const skyOf=()=>mode==='string'?'deep':PD.g===1.6?'moon':PD.g===3.7?'mars':PD.g===24.8?'jup':WD.night?'night':today;
  function paintStill(){const W=dims.w,H=dims.h,k=[mode,skyOf(),W,H,dims.d].join();if(k===stat.key)return;stat.key=k;still.width=Math.max(1,Math.round(W*dims.d));still.height=Math.max(1,Math.round(H*dims.d));const c=sc2;c.setTransform(dims.d,0,0,dims.d,0,0);
    const cs=SKY[skyOf()],gr=c.createLinearGradient(0,0,0,H*.72);[0,.34,.72,1].forEach((p,i)=>gr.addColorStop(p,cs[i]));c.fillStyle=gr;c.fillRect(0,0,W,H);
    /* the grain of the printing block */
    for(let i=0;i<150;i++){c.fillStyle=i%3?'rgba(255,248,226,.10)':'rgba(20,30,60,.05)';const y=Math.random()*H*.75,w=rnd(60,420);c.fillRect(rnd(-100,W),y,w,rnd(.8,2.2))}
    if(isNight()){c.fillStyle='#ecc05c';for(let i=0;i<34;i++){const r=rnd(.8,2.6);c.globalAlpha=rnd(.4,1);c.beginPath();c.arc(Math.random()*W,Math.random()*H*.45,r,0,7);c.fill()}c.globalAlpha=1}
    const hz=H*(mode==='string'?.66:.7),U=unit(),mw=Math.min(W*.62,560*U);art.draw(c,K,'mount',W*(wide()?.34:.42),hz+(mode==='string'?44:14)*U,mw,{ay:1});
    if(isNight()){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(18,34,72,.55)';c.fillRect(0,hz-mw*.52,W,H);c.globalCompositeOperation='source-over'}}
  function backdrop(){paintStill();dots(still,0,0)}

  /* ---------------------------------------------------------------- 1. pendulums: toys on ropes under a temple roof */
  const BOB={lantern:{w:100,r:44,cy:.45},bell:{w:104,r:46,cy:.5},monkey:{w:126,r:48,cy:.42},daruma:{w:98,r:44,cy:.52},octo:{w:132,r:50,cy:.42},teapot:{w:116,r:44,cy:.6},fish:{w:158,r:42,cy:.5}};
  let mk='lantern',mm={m:'',till:0,lit:false},HX=[],SP=[],crabOn=null,heronT=-9,crabT=-9,drumT=-9,lastHit=new Map(),leap=null;const FJ=[],CL=[];
  function geom(){const W=dims.w,H=dims.h,b=clamp(H*.15,50,86);return{b,px:W/2,py:b*.74,sc:Math.min((H*.93-b*.74)/3.1,W*.3)}}
  function place(){const us=dims.w<640?[.2,.8]:[.2,.345,.655,.8];
    if(HX.length!==us.length){const ks=shuffle(Object.keys(BOB).filter(k=>k!==mk&&k!=='monkey'));if(mk!=='monkey')ks.splice(rint(0,us.length-1),0,'monkey');
      HX=us.map((u,i)=>({u,L:+rnd(.75,i===0||i===us.length-1?1.15:1.9).toFixed(2),th:rnd(.14,.3)*(i%2?1:-1)*(us.length<3?.5:1),w:0,k:ks[i],m:'',till:0,lit:Math.random()<.5,id:'h'+i,f:null}));SP=ks.slice(us.length,us.length+2)}
    else HX.forEach((h,i)=>h.u=us[i]);
    CL.length=0;for(let i=0;i<3;i++)CL.push({n:i%2?'cloud_b':'cloud_a',x:(i*.36+Math.random()*.16)*dims.w,y:rnd(.2,.42)*dims.h,v:rnd(.08,.2),b:0})}
  const seaY=()=>dims.h*.87;
  function bobs(){const G=geom(),o=[{h:null,k:mk,L:PD.L,th:PD.th,px:G.px}];for(const h of HX)o.push({h,k:h.k,L:h.L,th:h.th,px:h.u*dims.w});
    for(const b of o){b.x=b.px+Math.sin(b.th)*b.L*G.sc;b.y=G.py+Math.cos(b.th)*b.L*G.sc;b.r=BOB[b.k].r*unit();b.s=b.h||mm}return o}
  const face=(s,m,sec=1.4)=>{s.m=m;s.till=t+sec};
  const picOf=(k,s)=>{const m=t<s.till?s.m:'';return k==='monkey'?(m==='joy'?'monkey_joy':m==='eek'?'monkey_eek':'monkey'):k==='lantern'?(s.lit||isNight()?'lantern_on':'lantern'):k==='daruma'?(m==='joy'?'daruma_joy':'daruma'):k==='octo'?(m==='eek'?'octo_eek':'octo'):k};
  /* what each toy says when it is touched or bumped */
  function voiceOf(k,s,x,y){const c=k;if(c==='bell'){tone(196,1.6,'sine',.2);tone(392.7,1.1,'sine',.09,.01);tone(589,.7,'sine',.05,.01);starry(x,y,3,'note')}
    else if(c==='lantern'){s.lit=!s.lit;tone(s.lit?784:523,.2,'sine',.12);starry(x,y,3)}
    else if(c==='monkey'){face(s,'joy');tone(520,.09,'square',.05,0,900);tone(700,.12,'square',.05,.11,1100)}
    else if(c==='daruma'){face(s,'joy',2);boing()}
    else if(c==='octo'){face(s,'eek');squish();for(let i=0;i<5;i++)puffs.add({x,y:y+20,vx:rnd(-2,2),vy:rnd(.5,3),g:.05,life:50,size:rnd(8,18),grow:.2,color:'#17243f',alpha:.6})}
    else if(c==='teapot'){tone(1400,.5,'sine',.06,0,2100);for(let i=0;i<6;i++)puffs.add({x:x-46*unit(),y:y-14*unit(),vx:rnd(-1.6,-.2),vy:rnd(-2.4,-1),life:55,size:rnd(8,14),grow:.35,color:'#fbf5e6',alpha:.75})}
    else{tone(300,.12,'sine',.12,0,620);drops(x,y,5)}}
  /* two toys touch: they bounce, and some pairs do something special */
  function bump(a,b){const key=(a.h?a.h.id:'m')+(b.h?b.h.id:'m');if(t-(lastHit.get(key)||-9)<.45)return;lastHit.set(key,t);const dir=Math.sign(b.x-a.x)||1,G=geom();
    /* the middle pendulum is the one being measured, so a bump never changes its swing: only the other toys are pushed */
    const push=(o,d)=>{if(o.h&&!o.h.f)o.h.w=clamp(d*rnd(1.1,1.7)/Math.sqrt(o.h.L),-3,3)};push(a,-dir);push(b,dir);/* the surprises are for a child's own swing, not for toys drifting by themselves */if(t-Math.max(a.s.tt||-99,b.s.tt||-99)>9)return;tone(240,.08,'triangle',.12,0,120);const x=(a.x+b.x)/2,y=(a.y+b.y)/2;starry(x,y,3);
    const has=k=>a.k===k?a:b.k===k?b:null;
    if(has('lantern')&&has('bell')){/* the bell wakes every lantern, and the evening comes */voiceOf('bell',{},x,y);WD.night=!WD.night;stat.key='';WD.sunT=t;for(const o of[mm,...HX])o.lit=true;sparkle();starry(x,y,10);chal.hit('bell')}
    else if(has('monkey')&&!leap){/* the monkey jumps over and the two toys change ropes */const m=has('monkey'),o=m===a?b:a;leap={a:m,b:o,k:o.k,t0:t,x0:m.x,y0:m.y,x1:o.x,y1:o.y};const ko=o.k;setKind(o.h,'monkey');setKind(m.h,ko);face(o.s,'joy',2);sfxSlide(true);chal.hit('monkey')}
    else if(has('octo')&&has('teapot')){voiceOf('teapot',{},has('teapot').x,has('teapot').y);voiceOf('octo',has('octo').s,has('octo').x,has('octo').y)}
    else for(const o of[a,b])if(o.k!=='lantern')voiceOf(o.k,o.s,o.x,o.y)}
  const setKind=(h,k)=>{if(h)h.k=k;else mk=k};
  function dunk(o){const y=seaY(),fast=clamp(Math.abs(o.h?o.h.w:PD.w)*3+4,4,9);drops(o.x,y,10,fast);puffs.add({key:K,name:'splash',x:o.x,y:y-10,vy:-.6,life:26,size:110*unit(),grow:1});noise(.3,900,.8,.12);learn.played('waves','think.cause');
    if(o.k==='octo'){face(o.s,'eek',2);chal.hit('sea')}if(o.k==='lantern'&&o.s.lit){o.s.lit=false;noise(.5,3800,1,.08);for(let i=0;i<6;i++)puffs.add({x:o.x,y,vx:rnd(-1,1),vy:rnd(-3,-1),life:60,size:12,grow:.4,color:'#fbf5e6',alpha:.7})}
    if(o.k==='teapot')o.s.full=true;if(!crabOn&&Math.random()<.6){crabOn={o:o.h,till:t+7};crabT=t;tone(900,.06,'square',.05);tone(1200,.06,'square',.05,.08)}else fishJump(o.x+rnd(-90,90))}
  const fishJump=x=>{FJ.push({x:clamp(x,60,dims.w-60),t0:t,d:Math.random()<.5?-1:1,h:rnd(.22,.4)*dims.h});if(FJ.length>4)FJ.shift();noise(.18,1200,1,.06)};
  /* where the things you can poke stand */
  const drumAt=()=>{const U=unit();return{x:dims.w-(wide()?92:62)*U,y:seaY()-38*U,r:60*U}},heronAt=()=>({x:dims.w-(wide()?230:150)*unit(),y:seaY()+26*unit(),h:(wide()?168:140)*unit()}),
    sunAt=()=>({x:dims.w*(wide()?.6:.68),y:dims.h*(wide()?.44:.34),r:(wide()?96:70)*unit()}),boatAt=()=>({x:dims.w*(wide()?.5:.44)+Math.sin(t*.17)*dims.w*.05,y:seaY()-30*unit()+Math.sin(t*1.1)*4,w:(wide()?270:210)*unit()}),
    waveAt=()=>{const U=unit(),w=(wide()?390:250)*U;return{x:w*.36,w,y:dims.h*.97}},isleAt=()=>({x:dims.w*(wide()?.85:.86),y:dims.h*.7,w:(wide()?300:180)*unit()});
  const crabAt=()=>({x:dims.w-(wide()?330:225)*unit(),y:dims.h-16*unit()});
  function pokePend(x,y){const U=unit(),near=(p,r)=>Math.hypot(x-p.x,y-p.y)<r;const d=drumAt(),h=heronAt(),s=sunAt(),b=boatAt(),w=waveAt(),is=isleAt(),cr=crabAt();
    if(near(d,d.r)){drumT=t;tone(110,.16,'sine',.35);noise(.06,220,.5,.25);HX.forEach(o=>{if(!o.f)o.w+=rnd(-.5,.5)});return}
    if(near({x:cr.x,y:cr.y-30*U},48*U)){crabT=t;tone(900,.06,'square',.05);tone(1300,.07,'square',.05,.09);return}
    if(wide()&&Math.abs(x-h.x)<50*U&&y>h.y-h.h&&y<h.y+10){heronT=t;tone(700,.1,'sawtooth',.05,0,420);tone(640,.12,'sawtooth',.05,.13,380);petals(4,h.x,h.y-h.h*.6);fishJump(h.x-90*U);return}
    if(Math.abs(x-w.x)<w.w*.42&&y>dims.h*.4){WD.surge=1;noise(.9,500,.6,.16,0,1500);drops(w.x+w.w*.35,dims.h*.5,16,8);HX.forEach((o,i)=>{if(!o.f&&o.u<.5)o.tt=t;if(!o.f&&o.u<.5)o.w+=rnd(1.2,2.2)/Math.sqrt(o.L)});return}
    for(const c of CL)if(Math.abs(x-c.x)<100*U&&Math.abs(y-c.y)<40*U){c.b=1;c.v+=.6;whoosh(true);petals(12,c.x,c.y,4);HX.forEach(o=>{if(!o.f)o.w+=rnd(.3,1)});return}
    if(near(s,s.r)){WD.sunT=t;if(PD.g===9.8){WD.night=!WD.night;stat.key='';[mm,...HX].forEach(o=>o.lit=WD.night)}chime(rint(2,7));return}
    if(Math.abs(x-is.x)<is.w*.45&&y>is.y-is.w*.55&&y<is.y+10){WD.isle=t;[0,2,4].forEach((n,i)=>tone([523,659,784][i],.2,'triangle',.08,i*.08));starry(is.x,is.y-is.w*.5,6);return}
    if(y>dims.h*.66||Math.abs(x-b.x)<b.w*.5&&Math.abs(y-b.y)<40*U){drops(x,Math.max(y,dims.h*.72),8);fishJump(x);WD.boat=t;return}
    const mx=dims.w*(wide()?.34:.42);if(Math.abs(x-mx)<130*U&&y>dims.h*.42){WD.shake=1;thud();for(let i=0;i<10;i++)puffs.add({x:mx+rnd(-14,14),y:dims.h*.7-Math.min(dims.w*.62,560*U)*.42,vx:rnd(-1,1),vy:rnd(-3,-1),life:80,size:rnd(10,20),grow:.25,color:pick(['#fbf5e6','#efb9a2']),alpha:.8});return}
    petals(3,x,y);tone(rnd(600,900),.08,'sine',.06)}
  const F=fingers(cv,{down(f){look.x=f.x;look.y=f.y;look.till=t+2.5;
      if(mode==='pend'){const U=unit(),b=boatAt();
        if(!PD.many){for(let i=0;i<SP.length;i++){const s=spareAt(i,b);if(Math.hypot(f.x-s.x,f.y-s.y)<40*U){f.data.sp=i;f.data.k=SP[i];tone(660,.06,'triangle',.1);return}}
          let best=null,bd=1e9;for(const o of bobs()){const d=Math.hypot(f.x-o.x,f.y-o.y);if(d<o.r*1.35&&d<bd&&!(o.h?o.h.f:PD.hold)){best=o;bd=d}}
          if(best&&best.h){best.h.f=f.id;best.h.tt=t;f.data.h=best.h;f.data.k=best.k;voiceOf(best.k,best.h,best.x,best.y);this.move(f);return}
          if(best){f.data.p=true;mm.tt=t;voiceOf(mk,mm,best.x,best.y);this.move(f);return}}
        pokePend(f.x,f.y);return}
      if(mode==='ripple'){downPond(f);return}
      downSong(f)},
    move(f){look.x=f.x;look.y=f.y;look.till=t+2.5;const G=geom();
      if(f.data.p){PD.L=clamp(Math.round(Math.hypot(f.x-G.px,f.y-G.py)/G.sc*20)/20,.2,3);PD.bobs=null;PD.th=clamp(Math.atan2(f.x-G.px,f.y-G.py),-1.4,1.4);PD.w=0;PD.amp=Math.round(Math.abs(PD.th)*180/Math.PI);PD.swings=0;PD.t0=t;PD.hold=true}
      if(f.data.h){const h=f.data.h,x=h.u*dims.w;h.L=clamp(Math.hypot(f.x-x,f.y-G.py)/G.sc,.35,3);h.th=clamp(Math.atan2(f.x-x,f.y-G.py),-1.5,1.5);h.w=0}
      if(f.data.pond)movePond(f);if(f.data.s&&ST.pluck){ST.pluck.x=f.x;ST.pluck.y=f.y}},
    up(f){const G=geom();if(f.data.p){PD.hold=false;mm.tt=t;PD.t0=t;PD.lastSign=Math.sign(PD.th)||1;info();beatJudge()}
      if(f.data.h){const h=f.data.h;h.f=null;h.tt=t;h.w=clamp((f.vx*Math.cos(h.th)-f.vy*Math.sin(h.th))*60/(h.L*G.sc),-5,5);learn.played('waves','think.cause')}
      if(f.data.sp!=null&&mode==='pend'){/* a toy from the boat: dropped on a rope it takes that place; a tap sends it to the middle rope */const tap=Math.hypot(f.x-f.sx,f.y-f.sy)<16;let best=null,bd=tap?1e9:130*unit();
        for(const o of bobs()){if(tap){if(!o.h){best=o}continue}const d=Math.min(Math.hypot(f.x-o.x,f.y-o.y),Math.abs(f.x-(o.px+(f.y-G.py)*Math.tan(o.th)))+(f.y>o.y?999:20));if(d<bd){best=o;bd=d}}
        if(best){const k=SP[f.data.sp];SP[f.data.sp]=best.k;setKind(best.h,k);best.s.lit=true;face(best.s,'joy',2);thud();starry(best.x,best.y,6);if(best.h)best.h.w+=rnd(-1,1)}else{fishJump(f.x);tone(400,.08,'triangle')}}
      if(f.data.pond)upPond(f);if(f.data.s&&ST.pluck){ST.pluck.rel=true;sing(80);tone(ST.f*ST.n,1.2,'triangle',.2);flutter(f)}}});
  const spareAt=(i,b)=>({x:b.x-b.w*.14+i*b.w*.32,y:b.y-26*unit()});
  function rope(x0,y0,x1,y1){ctx.lineCap='round';ctx.strokeStyle=INK;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.strokeStyle='#ecc05c';ctx.lineWidth=3.4;ctx.stroke();ctx.setLineDash([3,7]);ctx.strokeStyle='#b5332a';ctx.lineWidth=3.4;ctx.stroke();ctx.setLineDash([]);ctx.lineCap='butt'}
  function toy(k,s,x,y,rot,m=1){const b=BOB[k],n=picOf(k,s),w=b.w*unit()*m;
    if(n==='lantern_on'){ctx.fillStyle='rgba(255,214,120,.22)';ctx.beginPath();ctx.arc(x,y,w*.95+Math.sin(t*3)*3,0,7);ctx.fill();ctx.beginPath();ctx.arc(x,y,w*.68,0,7);ctx.fill()}
    sp(n,x,y,w,{rot,ay:b.cy,id:s.id||'main'})}
  const reading=()=>!ui.area.closest('.lab').querySelector('.idock').classList.contains('closed');
  function drawPend(dt){const W=dims.w,H=dims.h,U=unit(),G=geom(),{px,py,sc}=G,night=isNight(),mv=calm?.25:1;backdrop();
    /* sun or moon (another world in the sky when the gravity is another world's) */
    const S=sunAt(),pop_=Math.max(0,1-(t-WD.sunT)*2),disc=PD.g===1.6?'p_earth':PD.g===24.8?'p_jup':night?'moon':'sun';sp(disc,S.x,S.y,S.r*2*(1+pop_*.18)*(PD.g===24.8?1.5:PD.g===3.7?.6:1),{rot:pop_*.6});
    for(const c of CL){c.x+=c.v*mv;c.v+=(.12-c.v)*.02;c.b*=.93;const w=190*U*(1+c.b*.12);if(c.x>W+w)c.x=-w;sp(c.n,c.x,c.y,w,{alpha:night?.55:.95})}
    const is=isleAt(),ip=Math.max(0,1-(t-(WD.isle||-9))*1.5);row(night?'nsea_b':'sea_c',H*.67+Math.sin(t*.7)*2,300*U,t*9*mv,.8);sp('isle',is.x,is.y+30*U,is.w,{ay:1,sy:1+ip*.12*Math.sin(t*30),sx:1-ip*.05*Math.sin(t*30)});
    row(night?'nsea_b':'sea_b',H*.735+Math.sin(t*.9)*4,360*U,-t*15*mv,.9);
    /* jumping fish */
    for(let i=FJ.length-1;i>=0;i--){const j=FJ[i],a=(t-j.t0)/1.1;if(a>1){FJ.splice(i,1);drops(j.x+j.d*90*U,seaY(),6);continue}const vy=Math.cos(a*Math.PI);sp('fish',j.x+j.d*(a-.5)*170*U,seaY()+20-Math.sin(a*Math.PI)*j.h,110*U,{flip:j.d>0,rot:-j.d*vy*.9*-1*(j.d>0?1:1)*(1),id:'fj'})}
    /* the boat with the spare toys */
    const B=boatAt(),br=Math.sin(t*1.1+.6)*.03+Math.max(0,1-(t-(WD.boat||-9)))*.12*Math.sin(t*12);if(!PD.many)SP.forEach((k,i)=>{if([...F.values()].some(f=>f.data.sp===i&&Math.hypot(f.x-f.sx,f.y-f.sy)>=8))return;const s=spareAt(i,B);sp(picOf(k,{till:0,lit:false}),s.x,s.y,BOB[k].w*U*.78,{rot:br,id:'s'+i})});
    sp('boat',B.x,B.y,B.w,{ay:.25,rot:br});
    /* the great wave: breathes, and surges when poked */
    WD.surge*=.96;const wv=waveAt(),he=(Math.sin(t*.8)*.02+WD.surge*.13*Math.sin(Math.min(1,1-WD.surge)*3.1+.6))*mv;sp('bigwave',wv.x+WD.surge*26*U,wv.y,wv.w,{ay:1,sy:1+he,sx:1+he*.6,rot:WD.surge*.05});
    if(frame%9===0&&!calm)puffs.add({x:wv.x+wv.w*.42,y:wv.y-wv.w*.62,vx:rnd(.2,1.4),vy:rnd(-1.4,0),g:.06,life:60,size:rnd(4,8),color:'#fbf5e6'});
    if(PD.many){if(!PD.bobs){PD.bobs=[...Array(12)].map((_,i)=>{const n=40+i,T=60/n;return{L:PD.g*(T/(2*Math.PI))**2,th:.45,w:0}})}
      const x0=wide()?.22:.08,dots=[],lw=Math.min(54*U,W*(1-2*x0)/11*.98),k2=Math.min(1.9,(H*.6)/(PD.bobs[0].L*sc));
      PD.bobs.forEach((b,i)=>{for(let s=0;s<8;s++){const h=dt/8;b.w+=-PD.g/b.L*Math.sin(b.th)*h;b.th+=b.w*h}const x=W*x0+i*(W*(1-2*x0)/11),Lp=b.L*sc*k2,bx=x+Math.sin(b.th)*Lp*.35,by=py+Math.cos(b.th)*Lp;rope(x,py,bx,by-lw*.4);dots.push([bx,by,i,b.th])});
      beam(G);for(const[x,y,i,th]of dots){if(night){ctx.fillStyle='rgba(255,214,120,.1)';ctx.beginPath();ctx.arc(x,y,lw,0,7);ctx.fill()}sp('l'+i%6,x,y,lw,{rot:-th*.5})}
      front(G,dt);label('Each one is a little longer, so it swings a little slower. Watch the patterns!',W/2,H-18);return}
    if(!PD.hold){for(let s=0;s<10;s++){const h=dt/10;PD.w+=-PD.g/PD.L*Math.sin(PD.th)*h;PD.th+=PD.w*h}const sg=Math.sign(PD.th);if(sg&&sg!==PD.lastSign){PD.lastSign=sg;PD.swings++;if(PD.swings===1)PD.t0=t;tone(PD.swings%2?880:660,.04,'sine',.05);info()}}
    for(const h of HX){if(h.f!=null)continue;for(let s=0;s<6;s++){const d=dt/6;h.w+=-PD.g/h.L*Math.sin(h.th)*d;h.th+=h.w*d}h.w*=1-dt*.05;if(Math.abs(h.th)<.05&&Math.abs(h.w)<.06)h.w+=rnd(-.5,.5);if(Math.abs(h.th)>1.6)h.w*=.9}
    const BS=bobs(),me=BS[0],A=PD.amp*Math.PI/180;
    for(let i=0;i<BS.length;i++)for(let j=i+1;j<BS.length;j++)if(Math.hypot(BS[i].x-BS[j].x,BS[i].y-BS[j].y)<(BS[i].r+BS[j].r)*.86)bump(BS[i],BS[j]);
    for(const o of BS){const s=o.s,wet=o.y+o.r*.3>seaY();if(wet&&!s.wet)dunk(o);s.wet=wet;if(o.k==='teapot'&&s.full&&!wet){if(frame%3===0)puffs.add({x:o.x-50*U,y:o.y-6*U,vx:-1,vy:0,g:.25,life:44,size:8,color:'#a9cdd2'});if(Math.random()<.008)s.full=false}}
    /* the quiet drawing of the swing: a chalky arc, and the plumb line while someone holds it or reads the panel */
    const num=PD.hold||reading();ctx.lineCap='round';ctx.strokeStyle=night?'rgba(251,245,230,.35)':'rgba(23,36,63,.22)';ctx.lineWidth=3;ctx.setLineDash([2,9]);ctx.beginPath();ctx.arc(px,py,PD.L*sc,Math.PI/2-A,Math.PI/2+A);ctx.stroke();if(num){ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,py+PD.L*sc);ctx.stroke()}ctx.setLineDash([]);ctx.lineCap='butt';
    for(const o of BS){const Bk=BOB[o.k],hh=Bk.w*U*art.size(K,picOf(o.k,o.s))[1]/art.size(K,picOf(o.k,o.s))[0]*Bk.cy-6*U,d=Math.max(0,o.L*sc-hh);rope(o.px,py,o.px+Math.sin(o.th)*d,py+Math.cos(o.th)*d)}
    beam(G);
    for(const o of BS)if(o.h||o===me){const w=o.h?o.h.w:PD.w;toy(o.k,o.s,o.x,o.y,-o.th-clamp(w,-3,3)*.05)}
    /* a crab that got picked up rides along for a bit */
    if(crabOn){const o=BS.find(b=>b.h===crabOn.o)||me;if(t>crabOn.till){crabOn=null;drops(o.x,seaY(),6)}else sp('crab_up',o.x,o.y+o.r*1.05+6*U,72*U,{rot:-o.th+Math.sin(t*9)*.1,id:'crab'})}
    if(leap){const a=(t-leap.t0)/.5;if(a>=1)leap=null;else{const x=lerp(leap.x1,leap.x0,a),y=lerp(leap.y1,leap.y0,a)-Math.sin(a*Math.PI)*70*U;toy(leap.k,{till:0,lit:true},x,y,a*6.28,.9)}}
    if(num&&reading()){const v=PD.w*PD.L;arrow(ctx,me.x,me.y,me.x+Math.cos(PD.th)*v*30,me.y-Math.sin(PD.th)*v*30,'#2f6a68',4)}
    front(G,dt);
    if(num)label(`L = ${fmt(PD.L,2)} m · ${Math.round(Math.abs(PD.th)*180/Math.PI)}°`,px,py+Math.min(PD.L*sc*.45,H*.3));
    if(reading()){/* energy: two bamboo tubes that fill */const hgt=PD.L*(1-Math.cos(PD.th)),hmax=PD.L*(1-Math.cos(A)),pe=hmax?hgt/hmax:0,ke=1-pe,bw=16,bh=H*.2,x0=W*.94-bw*2.6,y0=G.b+bh+26;
      for(const[k,val,col,lab]of[[0,pe,'#234a80','height'],[1,ke,'#d9542c','speed']]){const x=x0+k*bw*2.6;ctx.fillStyle=INK;ctx.beginPath();ctx.roundRect(x-3,y0-bh-3,bw+6,bh+6,7);ctx.fill();ctx.fillStyle=PAPER;ctx.fillRect(x,y0-bh,bw,bh);ctx.fillStyle=col;ctx.fillRect(x,y0-bh*clamp(val,0,1),bw,bh*clamp(val,0,1));ctx.fillStyle=night?PAPER:INK;ctx.font='900 12px Nunito,system-ui';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText(lab,x+bw/2,y0+17)}}
    /* toys carried from the boat */
    for(const f of F.values())if(f.data.sp!=null&&Math.hypot(f.x-f.sx,f.y-f.sy)>=8)toy(SP[f.data.sp],{till:t+1,m:'joy',lit:true},f.x,f.y,Math.sin(t*8)*.1,1.1)}
  function beam(G){const s=art.size(K,'beam'),w=G.b*s[0]/s[1],pw=Math.round(w*dims.d),c=copy('beam',pw,Math.round(G.b*dims.d));if(c){ctx.setTransform(1,0,0,1,0,0);for(let X=0;X<cv.width;X+=pw-1)ctx.drawImage(c,X,0);ctx.setTransform(dims.d,0,0,dims.d,0,0);return}for(let x=0;x<dims.w;x+=w-1)art.draw(ctx,K,'beam',x+w/2,G.b/2,w,{h:G.b})}
  /* the near sea and who stands in front of it */
  function front(G){const H=dims.h,U=unit(),night=isNight(),mv=calm?.25:1;row(night?'nsea_a':'sea_a',seaY()-18*U+Math.sin(t*1.2)*4,430*U,t*24*mv);
    const d=drumAt(),h=heronAt(),c=crabAt();pic('rock_a',dims.w-(wide()?130:90)*U,H-2*U,(wide()?330:230)*U,{ay:.72});
    const up=t-heronT<1.4;if(wide())sp(up?'heron_up':'heron',h.x,h.y-(up?Math.abs(Math.sin((t-heronT)*7))*16*U:0),h.h*art.size(K,'heron')[0]/art.size(K,'heron')[1],{ay:1,rot:Math.sin(t*.9)*.02});
    const k=Math.max(0,1-(t-drumT)*5);pic(k>.2?'drum_hit':'drum',d.x,d.y+58*U,122*U*(1+k*.16),{ay:1});
    if(!crabOn){const cu=t-crabT<1.2;sp(cu?'crab_up':'crab',c.x+Math.sin(t*.6)*16*U,c.y-(cu?Math.abs(Math.sin((t-crabT)*8))*22*U:0),84*U,{ay:1,id:'crab'})}
    if(!calm&&Math.random()<.02)petals(1);if(Math.random()<.0016)fishJump(rnd(.3,.75)*dims.w)
    /* the drum pulses on its beat */
    if(BT.on&&BT.flash===1){drumT=t;BT.flash=0;starry(d.x,d.y-20*U,3,'note')}if(BT.on)label('Listen to the drum!',dims.w-(wide()?150:110)*U,H-14)}
  function label(s,x,y,px=15){ctx.font=`900 ${px}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';let w=ctx.measureText(s).width+20;if(w>dims.w-12){px*=(dims.w-12)/w;ctx.font=`900 ${px}px Nunito,system-ui`;w=dims.w-12}x=clamp(x,w/2+6,dims.w-w/2-6);ctx.fillStyle=INK;ctx.fillRect(x-w/2-2,y-px*.85-2,w+4,px*1.7+4);ctx.fillStyle=PAPER;ctx.fillRect(x-w/2,y-px*.85,w,px*1.7);ctx.fillStyle=INK;ctx.fillText(s,x,y+1);ctx.textBaseline='alphabetic'}

  /* ---------------------------------------------------------------- 2. the pond from above */
  const rbuf=document.createElement('canvas');let rimg=null,vmap=null,rw=0,rh=0,rs=4;const PU=[];/* rings from splashes: {x,y,t0,a} */
  let FL=[],KO=[],frogS=null,DF=null,rainT=-9,cloudP=0,tongue=null,pondKey='';
  function stockPond(){const k=(dims.w>=640)+'';if(pondKey===k&&FL.length)return;pondKey=k;const big=dims.w>=640,U0=unit();
    const spots=big?[[.13,.24,'pad_a',150],[.24,.13,'pad_b',112],[.86,.6,'pad_c',160],[.74,.78,'pad_a',118],[.12,.8,'pad_b',150],[.95,.8,'pad_b',110],[.25,.72,'pad_c',100]]:[[.17,.1,'pad_a',118],[.8,.34,'pad_c',112],[.2,.62,'pad_b',122],[.78,.8,'pad_a',128],[.45,.93,'pad_c',90]];
    FL=spots.map(([x,y,n,w],i)=>({n,x,y,hx:x,hy:y,w:w*rnd(.9,1.1),rot:rnd(0,6),vr:rnd(-.001,.001),i}));
    for(const[x,y]of(big?[[.2,.36],[.8,.45],[.66,.9]]:[[.4,.2],[.85,.6],[.4,.76]]))FL.push({n:'bud',x,y,hx:x,hy:y,w:78,rot:rnd(0,1),vr:.0006,open:Math.random()<.3?1:0});
    for(let i=0;i<4;i++){const x=rnd(.1,.9),y=rnd(.1,.9);FL.push({n:'leaf',x,y,hx:x,hy:y,w:rnd(34,50),rot:rnd(0,6),vr:rnd(-.004,.004),light:1})}
    FL.push({n:'turtle',x:big?.4:.5,y:big?.86:.48,hx:.5,hy:.6,w:132,rot:0,vr:0,swim:1,a:rnd(0,6)});
    frogS={on:0,t0:-9,from:null,up:-9,held:null};KO=(big?['koi_a','koi_b','koi_c','koi_a','koi_b']:['koi_a','koi_b','koi_c']).map((n,i)=>({n,i,x:rnd(.2,.8)*dims.w,y:rnd(.2,.8)*dims.h,a:rnd(0,6),v:1,ph:rnd(0,6),len:rnd(130,185),sc:0,ta:rnd(0,6)}));DF={x:.5,y:.3,held:null,flee:0,hx:.55,hy:.35}}
  const ringAt=(x,y,a=1)=>{PU.push({x,y,t0:t,a});if(PU.length>9)PU.shift()};
  const spook=(x,y,r=190)=>{for(const k of KO){const d=Math.hypot(k.x-x,k.y-y);if(d<r*unit()){k.sc=1;k.ta=Math.atan2(k.y-y,k.x-x)+rnd(-.5,.5)}}};
  const flAt=(x,y)=>{for(let i=FL.length-1;i>=0;i--){const o=FL[i],r=o.w*unit()*.44;if(Math.hypot(x-o.x*dims.w,y-o.y*dims.h)<r)return i}return-1};
  const frogXY=()=>{const f=frogS;if(f.held)return[f.hx,f.hy,1.15];const o=FL[f.on],bx=o.x*dims.w,by=o.y*dims.h-14*unit();if(f.from){const a=(t-f.t0)/.55;if(a<1)return[lerp(f.from[0],bx,a),lerp(f.from[1],by,a)-Math.sin(a*Math.PI)*90*unit(),1+Math.sin(a*Math.PI)*.4];f.from=null;ringAt(bx,by,.9);tone(180,.12,'sine',.14,0,120);if(o.n==='turtle')starry(bx,by,6)}return[bx,by,1]};
  function frogJump(to){const p=frogXY();const pads=FL.map((o,i)=>i).filter(i=>/pad|turtle/.test(FL[i].n)&&i!==frogS.on);frogS.from=[p[0],p[1]];frogS.on=to==null?pick(pads):to;frogS.t0=t;ringAt(p[0],p[1],.7);tone(240,.14,'square',.07,0,420);tone(200,.16,'square',.06,.12,380)}
  function downPond(f){stockPond();const x=f.x/dims.w,y=f.y/dims.h,U=unit(),D=f.data;D.pond=true;const i=RP.sources.findIndex(s=>Math.hypot((s.x-x)*dims.w,(s.y-y)*dims.h)<28);
    if(i>=0){D.src=RP.sources[i];return}
    if(Math.hypot(f.x-(dims.w-90*U),f.y-64*U)<72*U){rainT=t+6;cloudP=1;noise(1.6,2400,.6,.06);return}
    if(DF&&Math.hypot(f.x-DF.x*dims.w,f.y-DF.y*dims.h)<42*U){DF.held=f.id;D.df=true;tone(1500,.1,'sine',.05);return}
    const fr=frogXY();if(Math.hypot(f.x-fr[0],f.y-fr[1])<46*U&&!frogS.from){D.fr=true;return}
    const o=flAt(f.x,f.y);if(o>=0){D.fl=FL[o];D.ox=FL[o].x*dims.w-f.x;D.oy=FL[o].y*dims.h-f.y;const m=FL[o];m.p=1;if(m.n==='bud'){m.open=m.open?0:1;chime(m.open?5:2);if(m.open)petals(4,f.x,f.y)}else tone(m.n==='turtle'?160:420,.09,'triangle',.1);return}
    for(const k of KO)if(Math.hypot(f.x-k.x,f.y-k.y)<36*U){k.sc=1.4;k.ta=k.a+rnd(-1.4,1.4);ringAt(f.x,f.y,1);drops(f.x,f.y,8);squish();return}
    if(RP.sources.length>=4)RP.sources.shift();RP.sources.push({x,y,ph:0,c:(RP.c=((RP.c||0)+1)%6)});learn.played('waves','think.cause');tone(900,.06,'sine',.08);spook(f.x,f.y);D.lx=f.x;D.ly=f.y;D.tr=true}
  function movePond(f){const D=f.data,W=dims.w,H=dims.h,far=Math.hypot(f.x-f.sx,f.y-f.sy)>12;if(!far&&!D.go)return;D.go=true;
    if(D.src){D.src.x=clamp(f.x/W,0,1);D.src.y=clamp(f.y/H,0,1);D.src.t0=t;D.src.d=null}
    else if(D.df){DF.x=f.x/W;DF.y=f.y/H}
    else if(D.fr){frogS.held=f.id;frogS.hx=f.x;frogS.hy=f.y}
    else if(D.fl){D.fl.x=D.fl.hx=clamp((f.x+D.ox)/W,.02,.98);D.fl.y=D.fl.hy=clamp((f.y+D.oy)/H,.02,.98);if(Math.hypot(f.x-(D.lx||0),f.y-(D.ly||0))>44){D.lx=f.x;D.ly=f.y;ringAt(f.x,f.y,.5)}}
    else if(D.tr&&Math.hypot(f.x-D.lx,f.y-D.ly)>34){D.lx=f.x;D.ly=f.y;ringAt(f.x,f.y,.8);if(frame%3===0)tone(rnd(500,800),.05,'sine',.05)}}
  function upPond(f){const D=f.data;if(D.src&&!D.go){const i=RP.sources.indexOf(D.src);if(i>=0)RP.sources.splice(i,1);tone(900,.06,'sine',.08)}
    if(D.df){DF.held=null;DF.hx=DF.x;DF.hy=DF.y}
    if(D.fr){if(frogS.held){const i=flAt(f.x,f.y);frogS.held=null;frogS.from=[f.x,f.y];frogS.t0=t;if(i>=0&&/pad|turtle/.test(FL[i].n))frogS.on=i;else{ringAt(f.x,f.y,1.2);drops(f.x,f.y,12);spook(f.x,f.y)}tone(240,.14,'square',.07,0,420)}else frogJump()}
    if(D.fl&&D.go)ringAt(f.x,f.y,.8)}
  /* the water: every drip's rings spread out from it at the wave speed (nothing moves beyond the front yet); heights are
     cut into five flat inks. Distances are worked out once per drip, so a frame is only look-ups. */
  const FLAT=[111,169,200],C1=[176,212,214],C2=[249,241,222],D1=[63,126,174],D2=[34,76,130],Q=40;
  const distMap=(s,x,y,ux)=>{if(s.d&&s.dk===rw*4096+rh)return s.d;const d=s.d||new Uint16Array(rw*rh);const a=d.length===rw*rh?d:new Uint16Array(rw*rh);for(let j=0,i=0;j<rh;j++)for(let k=0;k<rw;k++,i++)a[i]=Math.min(4000,Math.hypot(k-x,j-y)*rs/ux*Q);s.dk=rw*4096+rh;return s.d=a};
  const SL=[{},{}];
  function water(){const W=dims.w,H=dims.h;rs=Math.max(3,Math.sqrt(W*H/90000));const w=Math.ceil(W/rs),h=Math.ceil(H/rs);if(rw!==w||rh!==h){rw=rbuf.width=w;rh=rbuf.height=h;rimg=rbuf.getContext('2d').createImageData(w,h);vmap=new Float32Array(w*h);RP.sources.forEach(s=>s.d=null);PU.forEach(s=>s.d=null);SL[0].d=SL[1].d=null}
    const k=2*Math.PI*RP.f/RP.sp,om=2*Math.PI*RP.f,ux=Math.min(W,H)/6,wallY=Math.round(.42*h),slits=[.42*w,.58*w],L=[];
    const prof=(R,off,g)=>{const p=new Float32Array(4001);const n=Math.min(4000,Math.max(0,(R-off)*Q));for(let i=0;i<=n;i++){const r=i/Q;p[i]=g*Math.sin(k*(r+off)-om*t)/Math.sqrt(1+r*.6)*Math.min(1,(R-off-r)*2)}return p};
    let src=RP.sources.map(s=>({s,x:s.x*W/rs,y:s.y*H/rs,R:RP.sp*(t-s.t0)}));if(RP.gap)src=src.filter(s=>s.y<wallY);
    for(const s of src)L.push([distMap(s.s,s.x,s.y,ux),prof(s.R,0,1),0,RP.gap?wallY:h]);
    if(RP.gap&&src.length)slits.forEach((sx,i)=>L.push([distMap(SL[i],sx,wallY,ux),prof(src[0].R,Math.hypot(sx-src[0].x,wallY-src[0].y)*rs/ux,1.4),wallY,h]));
    for(let i=PU.length-1;i>=0;i--){const p=PU[i],age=t-p.t0;if(age>2.6){PU.splice(i,1);continue}const R=RP.sp*1.15*age,f=p.a*Math.min(1,age*8)*(1-age/2.6),a=new Float32Array(4001);for(let j=Math.max(0,Math.floor((R-1)*Q));j<=(R+1)*Q;j++){const q=(j/Q-R)/.32;a[j]=2.2*f*(1-1.6*q*q)*Math.exp(-q*q)}L.push([distMap(p,p.x/rs,p.y/rs,ux),a,0,h])}
    vmap.fill(0);for(const[d,p,y0,y1]of L)for(let i=y0*w,e=y1*w;i<e;i++)vmap[i]+=p[d[i]];
    const d=rimg.data;for(let y=0,i=0,o=0;y<h;y++){const sh=(y/h-.5)*34;for(let x=0;x<w;x++,i++,o+=4){const v=vmap[i]*.55,c=v>.3?C2:v>.1?C1:v<-.3?D2:v<-.1?D1:FLAT;d[o]=c[0]-(c===FLAT?sh:0);d[o+1]=c[1]-(c===FLAT?sh*.8:0);d[o+2]=c[2];d[o+3]=255}}
    rbuf.getContext('2d').putImageData(rimg,0,0)}
  const hAt=(x,y)=>{if(!vmap)return 0;const i=clamp(Math.round(y/rs),0,rh-1)*rw+clamp(Math.round(x/rs),0,rw-1);return clamp(vmap[i]*.55,-1,1)};
  const strokes=[...Array(46)].map(()=>[Math.random(),Math.random(),rnd(24,70)]).filter(s=>Math.abs(s[1]-.5)>.02&&Math.abs(s[1]-.65)>.02);
  /* a koi seen from above, bending from head to tail */
  /* (the bent fish is put together on its own small sheet, every other frame, then turned in one go) */
  function koi(o,U){const a=art._A.get(K),r=a&&a.map[o.n];if(!r||!a.ok)return;const L=o.len*U,h=L*r[3]/r[2],N=14,m=h*.26,d=dims.d,pw=Math.ceil((L+2)*d),ph=Math.ceil((h+m*2)*d);if(!o.c)o.c=document.createElement('canvas');
    if(o.c.width!==pw||o.c.height!==ph||(frame+o.i)%2===0){const c=o.c.getContext('2d');if(o.c.width!==pw||o.c.height!==ph){o.c.width=pw;o.c.height=ph}c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,L+4,h+m*2+4);
      for(let i=0;i<N;i++){const u=i/N,dy=Math.sin(o.ph-u*3.4)*h*.24*(u**1.6+.05);c.drawImage(a.img,r[0]+r[2]*u,r[1],r[2]/N,r[3],L*u,m+dy,L/N+.8,h)}}
    ctx.save();ctx.translate(o.x,o.y);
    for(const pass of[0,1]){ctx.save();if(!pass){ctx.translate(5*U,9*U);ctx.globalAlpha=.16}ctx.rotate(o.a+Math.PI);if(!pass){ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(-L*.06,0,L*.4,h*.24,0,0,7);ctx.fill()}
      else ctx.drawImage(o.c,-L/2,-h/2-m,pw/d,ph/d);ctx.restore()}
    ctx.restore()}
  /* floating things turn very slowly: each keeps a turned copy, made again only when it has turned most of a screen dot */
  function floater(o,n,x,y,w0,k){const d=dims.d,s=art.size(K,n),e=o.tc||(o.tc={c:document.createElement('canvas'),n:'',w:0,r:0}),h0=w0*s[1]/s[0],R=Math.hypot(w0,h0)/2;
    if(e.n!==n||e.w!==w0||Math.abs(o.rot-e.r)*R*d>.9){e.n=n;e.w=w0;e.r=o.rot;const q=Math.ceil(R*2*d)+2,c=e.c.getContext('2d');if(e.c.width!==q)e.c.width=e.c.height=q;else{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,q,q)}c.setTransform(d,0,0,d,0,0);art.draw(c,K,n,q/2/d,q/2/d,w0,{rot:o.rot})}
    const q=e.c.width;if(Math.abs(k-1)*R*d<.8)dots(e.c,Math.round(x*d-q/2),Math.round(y*d-q/2));else ctx.drawImage(e.c,x-q/2/d*k,y-q/2/d*k,q/d*k,q/d*k)}
  function drawRipple(){for(const s of RP.sources)if(s.t0==null)s.t0=t;stockPond();const W=dims.w,H=dims.h,U=unit(),mv=calm?.4:1;/* the water is worked out every other frame, so it is also spread out to full size only then (on the sheet the other scenes use for their sky) */
    if(frame%2===0||!vmap||rw!==Math.ceil(W/rs)||stat.key!=='pond'||still.width!==cv.width||still.height!==cv.height){water();if(still.width!==cv.width||still.height!==cv.height){still.width=cv.width;still.height=cv.height}stat.key='pond';
      const c=sc2;c.setTransform(dims.d,0,0,dims.d,0,0);c.imageSmoothingEnabled=true;c.drawImage(rbuf,0,0,W,H);c.strokeStyle='rgba(35,74,128,.28)';c.lineWidth=2;c.lineCap='round';c.beginPath();for(const[x,y,l]of strokes){const X=x*W,Y=y*H;c.moveTo(X,Y);c.quadraticCurveTo(X+l*.25,Y-6,X+l*.5,Y);c.quadraticCurveTo(X+l*.75,Y+6,X+l,Y)}c.stroke()}
    dots(still,0,0);
    /* koi: wander, dart away from a splash, come to a finger that stays */
    const held=[...F.values()].find(f=>f.data.tr);
    for(const o of KO){let tx=o.ta;if(held&&o.sc<.2)tx=Math.atan2(held.y-o.y,held.x-o.x)+(Math.hypot(held.x-o.x,held.y-o.y)<90*U?1.4:0);else if(Math.random()<.01)o.ta+=rnd(-1.2,1.2);
      const m=60*U;if(o.x<m||o.x>W-m||o.y<m||o.y>H-m)o.ta=tx=Math.atan2(H/2-o.y+rnd(-60,60),W/2-o.x+rnd(-90,90));
      const da=Math.atan2(Math.sin(tx-o.a),Math.cos(tx-o.a));o.a+=clamp(da,-.045-o.sc*.1,.045+o.sc*.1);o.sc*=.975;o.v=(.75+o.sc*6)*mv*U;o.x+=Math.cos(o.a)*o.v;o.y+=Math.sin(o.a)*o.v;o.ph+=.09+o.sc*.35;koi(o,U)}
    /* rocks at the rim */
    for(const[n,x,y,w]of wide()?[['rock_b',.02,.02,260],['rock_a',1,1,300],['rock_b',.0,1,240],['rock_a',.55,1.05,200]]:[['rock_b',0,1,190],['rock_a',1.02,1.02,210]])pic(n,x*W,y*H,w*U);
    if(RP.gap){const y=.42*H,bw=74*U,sl=[.42*W,.58*W],g=1.6*rs+6;let segs=[[0,sl[0]-g],[sl[0]+g,sl[1]-g],[sl[1]+g,W]];for(const[a,b]of segs){const n=Math.max(1,Math.round((b-a)/bw)),w=(b-a)/n;for(let i=0;i<n;i++)pic('bamboo',a+w*(i+.5),y,w+2,{h:34*U})}}
    /* things that float ride the rings: up, down and a little along */
    const rain=t<rainT;for(const o of FL){const x=o.x*W,y=o.y*H,v=hAt(x,y),g=6,gx=hAt(x+g,y)-hAt(x-g,y),gy=hAt(x,y+g)-hAt(x,y-g);o.p=(o.p||0)*.92;o.b=(o.b||0)+(v-(o.b||0))*.35;
      if(o.swim){o.a+=Math.sin(t*.3)*.004;if(o.x<.08||o.x>.92||o.y<.12||o.y>.92)o.a=Math.atan2(.5-o.y,.5-o.x);o.x+=Math.cos(o.a)*.00035*mv;o.y+=Math.sin(o.a)*.00055*mv;o.rot=o.a+Math.sin(t*2)*.05}
      else{o.rot+=o.vr*mv;const m=o.light?.0011:.0005;o.x-=gx*m*2;o.y-=gy*m*2;if(!o.light){o.x+=(o.hx-o.x)*.01;o.y+=(o.hy-o.y)*.01}else{o.x=clamp(o.x,.03,.97);o.y=clamp(o.y,.04,.96)}}
      const bk=1+o.b*.09+o.p*.12,w=o.w*U*bk,n=o.n==='bud'&&o.open?'lotus':o.n;ctx.fillStyle='rgba(23,36,63,.2)';ctx.beginPath();ctx.ellipse(x+5*U,y+(8+o.b*5)*U,w*.44,w*.42,0,0,7);ctx.fill();floater(o,n,x+gx*8,y-o.b*7*U,o.w*U*(n==='lotus'?1.35:1),bk)}
    /* floating lanterns are the drips: they bob and send out the rings */
    RP.sources.forEach((s,i)=>{const ph=Math.sin(-2*Math.PI*RP.f*t),x=s.x*W,y=s.y*H;ctx.fillStyle='rgba(255,226,140,.35)';ctx.beginPath();ctx.arc(x,y,40*U,0,7);ctx.fill();pic('l'+((s.c==null?i:s.c)%6),x,y-ph*8*U,56*U,{sx:1+ph*.05,sy:1-ph*.05,ay:.56})});
    /* frog, and the dragonfly it can't leave alone */
    const fr=frogXY(),fj=frogS.from||frogS.held;sp(fj?'frog_jump':'frog',fr[0],fr[1],96*U*fr[2],{sy:fj?1:1+Math.sin(t*2.2)*.02-hAt(fr[0],fr[1])*.05,rot:hAt(fr[0]+8,fr[1])*.1});
    if(DF.held==null){const w=t*.7;DF.flee*=.97;const tx=DF.hx+Math.sin(w)*.16+Math.sin(w*2.3)*.04,ty=DF.hy+Math.cos(w*1.3)*.13-DF.flee*.3;DF.x+=(tx-DF.x)*.03;DF.y+=(clamp(ty,.06,.95)-DF.y)*.03;if(Math.random()<.002){DF.hx=rnd(.2,.8);DF.hy=rnd(.2,.7)}}
    const dx=DF.x*W,dy=DF.y*H-26*U,dd=Math.hypot(dx-fr[0],dy-fr[1]);if(!tongue&&dd<120*U&&!frogS.from&&t-(frogS.tq||-9)>3){tongue={t0:t,x:dx,y:dy};frogS.tq=t;tone(900,.1,'sine',.12,0,300);DF.flee=1;DF.hx=rnd(.25,.75);DF.hy=rnd(.2,.6);DF.held=null}
    if(tongue){const a=(t-tongue.t0)/.32;if(a>1)tongue=null;else{const q=Math.sin(a*Math.PI);ctx.lineCap='round';for(const[c,w]of[[INK,13],['#e0655c',8]]){ctx.strokeStyle=c;ctx.lineWidth=w*U;ctx.beginPath();ctx.moveTo(fr[0],fr[1]+12*U);ctx.lineTo(lerp(fr[0],tongue.x,q),lerp(fr[1]+12*U,tongue.y,q));ctx.stroke()}ctx.lineCap='butt'}}
    ctx.fillStyle='rgba(23,36,63,.16)';ctx.beginPath();ctx.ellipse(dx+8,dy+46*U,24*U,8*U,0,0,7);ctx.fill();art.draw(ctx,K,'dfly',dx,dy,82*U,{rot:Math.sin(t*3)*.2-.6,sy:1+Math.sin(t*44)*.08});
    /* the rain cloud: poke it for rain, and rain opens the buds */
    cloudP*=.94;const cx=W-90*U+Math.sin(t*.5)*8,cy=64*U;sp(rain?'rain_on':'rain',cx,cy,136*U*(1+cloudP*.15),{id:'cl'});
    if(rain){if(frame%8===0){const x=rnd(0,W),y=rnd(0,H);ringAt(x,y,.55);puffs.add({x,y,life:12,size:16,grow:1,color:'#fbf5e6',alpha:.7});tone(rnd(900,1600),.03,'sine',.03)}
      ctx.strokeStyle='rgba(251,245,230,.75)';ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<34;i++){const x=(i*97+t*60)%W,y=((i*61.7+t*900)%(H+60))-30;ctx.moveTo(x,y);ctx.lineTo(x-6,y+22)}ctx.stroke();
      for(const o of FL)if(o.n==='bud'&&!o.open&&Math.random()<.012){o.open=1;o.p=1;chime(rint(3,8));petals(5,o.x*W,o.y*H)}}
    else if(!RP.sources.length&&!PU.length&&frame%70===0){const o=pick(KO);ringAt(o.x,o.y,.5)}
    if(!RP.sources.length)label('Tap the water to make it drip!',W/2,H-22);
    else{/* one wave long: the bamboo ruler */const lamPx=RP.sp/RP.f*Math.min(W,H)/6,y=H-22,x0=wide()?130*U:60;ctx.fillStyle=INK;ctx.fillRect(x0-2,y-7,lamPx+4,14);ctx.fillStyle='#ecc05c';ctx.fillRect(x0,y-5,lamPx,10);ctx.fillStyle=INK;for(let i=0;i<=4;i++)ctx.fillRect(x0+lamPx*i/4-1,y-7,2,i%4?7:14);label('λ (one wave)',x0+lamPx+66,y,13)}}

  /* ---------------------------------------------------------------- 3. the long string and the whale that sings it */
  let singN=0,hop=[],whaleT=-9,starS=null;const sing=n=>{singN=Math.max(singN,n)};
  const strY=()=>dims.h*(wide()?.36:.33),strX=()=>dims.w>1000?[dims.w*.09,dims.w*.91]:[dims.w*.17,dims.w*.83],strA=()=>dims.h*(wide()?.17:.13);
  const whaleW=()=>Math.min(dims.w*(dims.w>dims.h*1.5?.4:.68),dims.h*.8)*(ST.f<200?1.12:ST.f>400?.78:1),whaleXY=()=>[dims.w*(wide()?.58:.52),dims.h*(wide()?.88:.8)];
  const birdXY=k=>{const[x0,x1]=strX();return[x0+k/ST.n*(x1-x0),strY()]};
  function flutter(f){const pull=Math.abs(f.y-strY());if(pull>strA()*.9){for(let k=0;k<=ST.n;k++)hop[k]=t+Math.random()*.25;tone(1800,.08,'sine',.06,0,2400)}}
  function downSong(f){const U=unit(),W=dims.w,H=dims.h;/* birds sit on the still points: each sings its own harmonic */
    for(let k=0;k<=ST.n;k++){const[x,y]=birdXY(k);if(Math.hypot(f.x-x,f.y-(y-26*U))<36*U){hop[k]=t;const q=ST.f*(k+1)*(ST.f<200?4:ST.f>400?1:2);tone(q,.22,'sine',.14,0,q*1.02);tone(q*2,.1,'sine',.04,.03);starry(x,y-40*U,2,'note');learn.played('waves','create.music');return}}
    const mo={x:W*(wide()?.24:.76),y:H*(wide()?.62:.12)};if(!wide()&&Math.hypot(f.x-mo.x,f.y-mo.y)<46*U||wide()&&Math.hypot(f.x-W*.5,f.y-H*.13)<60*U){WD.sunT=t;chime(6);starS={x:rnd(.1,.5)*W,y:rnd(.05,.2)*H,t0:t};return}
    const[wx,wy]=whaleXY(),ww=whaleW();if(Math.abs(f.x-wx)<ww*.46&&f.y>wy-ww*.5){whaleT=t;sing(60);ST.pluck={x:W/2,y:strY()+strA()*.7,a:.9,rel:true};tone(ST.f*ST.n/2,1.1,'sine',.2,0,ST.f*ST.n/2*1.25);tone(ST.f*ST.n,.9,'triangle',.08,.1);drops(wx-ww*.02,wy-ww*.46,10,7);return}
    if(f.y>H*.8){drops(f.x,f.y,10,6);noise(.2,900,1,.1);WD.bx=f.x;WD.boat=t;return}
    f.data.s=true;ST.pluck={x:f.x,y:f.y,a:1}}
  function drawString(){const W=dims.w,H=dims.h,U=unit(),[x0,x1]=strX(),y=strY(),A=strA(),mv=calm?.25:1;backdrop();
    const mp=Math.max(0,1-(t-WD.sunT)*2);sp('moon',W*(wide()?.5:.76),H*.13,150*U*(1+mp*.15)*(wide()?1:.7),{rot:mp});if(starS){const a=(t-starS.t0)/.8;if(a>1)starS=null;else{art.draw(ctx,K,'star',starS.x+a*W*.4,starS.y+a*H*.2,40*U,{rot:a*8,alpha:1-a*.5});puffs.add({x:starS.x+a*W*.4,y:starS.y+a*H*.2,life:30,size:5,color:'#ecc05c'})}}
    row('nsea_b',H*.63+Math.sin(t*.8)*3,340*U,t*9*mv,.9);
    const n=ST.n,ph=t*2*Math.PI*(.6+n*.35)*(ST.f/220),amp=ST.on?1:ST.pluck?(ST.pluck.rel?(ST.pluck.a*=.985):1):.15;if(singN>0)singN--;
    /* the whale: the lower the note the bigger the whale; it opens its mouth while the string sounds */
    const loud=ST.on||singN>0,[wx,wy]=whaleXY(),ww=whaleW(),wb=Math.sin(t*1.1)*5*U,wow=t-whaleT<.5;sp(wow?'whale_wow':loud?'whale_sing':'whale',wx,wy+wb,ww,{ay:.92,rot:Math.sin(t*.7)*.025,sy:1+(loud?Math.sin(t*22)*.012:Math.sin(t*1.7)*.012),id:'whale'});
    if(t-whaleT<1.1){const q=Math.min(1,(t-whaleT)*4)*(1-Math.max(0,t-whaleT-.7)*2.5);art.draw(ctx,K,'spout',wx-ww*.06,wy+wb-ww*.5,86*U,{ay:1,sy:Math.max(.05,q)})}
    if(loud&&frame%14===0)puffs.add({key:K,name:pick(['note0','note1']),x:wx-ww*.44,y:wy-ww*.22,vx:rnd(-2,-.6),vy:rnd(-2.6,-1.2),life:80,size:rnd(20,32)*U,vr:rnd(-.03,.03)});
    /* the near sea takes the shape of the sound */
    const by=H*(wide()?.875:.86),wa=H*.045*Math.min(1,amp+.12),wf=(u,o)=>by+o+wa*(1-o/(H*.3))*Math.sin(n*Math.PI*u)*Math.cos(ph)*-1+Math.sin(u*9+t*1.4)*2.5*mv;
    for(const[o,c,l]of[[0,'#1b3563',6],[H*.032,'#3f78a8',0],[H*.052,'#1b3563',0],[H*.075,'#7fb0bf',0],[H*.092,'#1b3563',0]]){ctx.beginPath();ctx.moveTo(0,H+9);for(let i=0;i<=90;i++)ctx.lineTo(i/90*W,wf(i/90,o));ctx.lineTo(W,H+9);ctx.closePath();ctx.fillStyle=c;ctx.fill();if(l){ctx.strokeStyle=INK;ctx.lineWidth=l;ctx.stroke()}}
    ctx.fillStyle='#fbf5e6';ctx.strokeStyle=INK;ctx.lineWidth=2.5;for(let i=0;i<=44;i++){const u=i/44,fy=wf(u,0),up=clamp((by-fy)/Math.max(6,wa),0,1);if(up<.35)continue;ctx.beginPath();ctx.arc(u*W,fy+1,(3+8*up)*(.6+.55*Math.abs(Math.sin(i*2.4)))*U,0,7);ctx.stroke();ctx.fill()}
    const bu=((t*.012*mv)%1.2)-.1,s1=wf(bu+.02,0)-wf(bu-.02,0);pic('boat',bu*W,wf(bu,0)+10*U,190*U,{ay:.86,rot:Math.atan2(s1,W*.04)+Math.max(0,1-(t-(WD.boat||-9)))*.15*Math.sin(t*14)});
    /* posts, string, still points */
    for(const s of[0,1]){const px=s?x1:x0,sh=(wide()?150:104)*U;sp('spost',px+(s?1:-1)*sh*.36,y-sh*.55,sh,{ay:0,flip:!!s,id:'post'+s})}
    const bow=(c,w,f)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let k=0;k<=120;k++){const u=k/120;ctx.lineTo(x0+u*(x1-x0),y+f(u))}ctx.stroke()},still_=u=>A*amp*Math.sin(n*Math.PI*u)*Math.cos(ph);ctx.lineCap='round';ctx.lineJoin='round';
    if(ST.pluck&&!ST.pluck.rel){const px=clamp(ST.pluck.x,x0+1,x1-1),py=ST.pluck.y;for(const[c,w]of[[INK,9],['#ecc05c',5]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(px,py);ctx.lineTo(x1,y);ctx.stroke()}}
    else{ctx.fillStyle='rgba(169,205,210,.16)';ctx.beginPath();for(let k=0;k<=120;k++)ctx.lineTo(x0+k/120*(x1-x0),y+A*amp*Math.sin(n*Math.PI*k/120));for(let k=120;k>=0;k--)ctx.lineTo(x0+k/120*(x1-x0),y-A*amp*Math.sin(n*Math.PI*k/120));ctx.fill();bow(INK,9,still_);bow('#ecc05c',5,still_)}
    ctx.lineCap='butt';
    /* little lanterns hang where the string swings most, numbered loop by loop */
    for(let k=0;k<n;k++){const u=(k+.5)/n,x=x0+u*(x1-x0);let oy=still_(u);if(ST.pluck&&!ST.pluck.rel){const px=clamp(ST.pluck.x,x0+1,x1-1);oy=x<px?(ST.pluck.y-y)*(x-x0)/(px-x0):(ST.pluck.y-y)*(x1-x)/(x1-px)}const lw=Math.min(62*U,(x1-x0)/n*.55);sp('l'+k%6,x,y+oy,lw,{ay:0,rot:Math.sin(t*2+k)*.06});ctx.fillStyle='#fbf5e6';ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.font=`900 ${lw*.42}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeText(k+1,x,y+oy+lw*.64);ctx.fillText(k+1,x,y+oy+lw*.64);ctx.textBaseline='alphabetic'}
    /* a bird on every spot that never moves */
    for(let k=0;k<=n;k++){const[bx]=birdXY(k),q=t-(hop[k]||-9),up=q<.7;sp(up?'plover_up':'plover',bx,y-3-(up?Math.sin(q/.7*Math.PI)*60*U:0),62*U,{ay:.96,flip:k>n/2,id:'b'+k,rot:up?Math.sin(t*30)*.12:Math.sin(t*1.3+k)*.03})}
    label(`${Math.round(ST.f*n)} Hz`,W-60,H-20,14);
    if(ST.pluck&&ST.pluck.rel&&ST.pluck.a<.05)ST.pluck=null}
  /* three picture riddles in the corner (pendulums only) */
  const line='Drag the orange ball and let go. Pull it farther out for a longer string!',pc=(a,b)=>ic(a,30)+' + '+ic(b,32)+' = ?';
  const chal=challengeCards(ui.area,g,{game:'waves',cards:[{id:'bell',pic:pc('lantern','bell'),say:line},{id:'monkey',pic:pc('monkey','daruma'),say:line},{id:'sea',pic:pc('octo','splash'),say:line}],cls:'waves-chal'});
  const chalFit=()=>{chal.el.style.display=mode==='pend'?'':'none'};
  place();
  g.hint=()=>{const q=cv.getBoundingClientRect(),at=(x,y)=>({x:q.left+x,y:q.top+y});if(mode==='pend'&&!PD.many){const b=bobs()[0];return{from:at(b.x,b.y),to:at(b.px+dims.w*.16,b.y+dims.h*.08)}}if(mode==='string')return{from:at(dims.w*.45,strY()),to:at(dims.w*.45,strY()+strA())};return at(dims.w*.5,dims.h*.4)};
  function resize(){dims=fitCanvas(cv);stat.key='';SC.clear();scPx=0;place()}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  release();ex();info();
  kbPointer(g,cv,{arrows:false});
  g.key(e=>{const k=e.key;if(/^[1-3]$/.test(k)){ui.top.querySelectorAll('[data-wm]')[+k-1].click();return true}
    if(k===' '||k==='Enter'){if(mode==='pend'){release();info()}else if(mode==='ripple'){RP.sources.push({x:.3+Math.random()*.4,y:.25+Math.random()*.4,ph:0});if(RP.sources.length>4)RP.sources.shift()}else{ST.pluck={x:dims.w/2,y:dims.h*.25,a:1,rel:true};sing(80);tone(ST.f*ST.n,1.2,'triangle',.2)}return true}
    if(mode==='pend'&&(k==='ArrowUp'||k==='ArrowDown')){PD.L=clamp(PD.L+(k==='ArrowUp'?-.05:.05),.2,3);PD.swings=0;info();return true}
    if(mode==='string'&&(k==='ArrowUp'||k==='ArrowDown')){ST.n=clamp(ST.n+(k==='ArrowUp'?1:-1),1,6);if(ST.on)setOsc();ex();info();return true}return false});ui.hint('Drag the orange ball and let go. Pull it farther out for a longer string!',4500);
  let last=performance.now();
  let lastT=-1;g.loop((_,T)=>{/* two steps in one displayed frame (slow tablet): the second only moves things, it draws nowhere */ctx=T===lastT?nul:real;lastT=T;frame++;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;beatTick();ctx.setTransform(dims.d,0,0,dims.d,0,0);
    if(mode==='pend')drawPend(dt);if(mode==='ripple')drawRipple();if(mode==='string')drawString(dt);
    puffs.draw(ctx);ctx=real});
  GAMES.waves._debug={BT,BEATS,period,PD,RP,ST,setMode(m){stage.querySelector(`[data-wm="${m}"]`).click()},get t(){return t},get mode(){return mode},get dims(){return dims}};
}});
