/* ============================================================
   LETTER TRACE — follow the arrows, stroke by stroke
   ============================================================ */
defineGame('trace',{
init(stage,g){
  const arc=(cx,cy,rx,ry,a0,a1)=>{const n=Math.max(8,Math.ceil(Math.abs(a1-a0)/7)),o=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;o.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return o};
  const GL={
    /* lower case: tall parts start at 0, the small letters sit between the dashed line (55) and the baseline (110); tails go to 140 */
    a:[arc(45,83,27,28,-20,-380),[[72,55],[72,110]]],
    b:[[[20,0],[20,110]],arc(46,83,26,27,180,540)],
    c:[arc(50,83,28,28,-35,-325)],
    d:[arc(45,83,27,28,-20,-380),[[72,0],[72,110]]],
    e:[[[22,83],[78,83],...arc(50,83,28,28,0,-320)]],
    f:[[...arc(54,22,18,20,-20,-180),[36,110]],[[18,56],[62,56]]],
    g:[arc(45,80,26,25,-20,-380),[[71,55],[71,122],...arc(48,122,23,18,0,160)]],
    h:[[[20,0],[20,110]],[[20,82],...arc(46,82,26,24,180,360),[72,110]]],
    i:[[[50,55],[50,110]],[[50,26],[50,38]]],
    j:[[[58,55],[58,122],...arc(38,122,20,18,0,160)],[[58,26],[58,38]]],
    k:[[[20,0],[20,110]],[[68,55],[20,90]],[[38,78],[72,110]]],
    l:[[[50,0],[50,110]]],
    m:[[[12,55],[12,110]],[[12,74],...arc(31,74,19,17,180,360),[50,110]],[[50,74],...arc(69,74,19,17,180,360),[88,110]]],
    n:[[[18,55],[18,110]],[[18,80],...arc(45,80,27,23,180,360),[72,110]]],
    o:[arc(50,83,28,28,-90,-450)],
    p:[[[20,55],[20,140]],arc(46,83,26,27,180,540)],
    q:[arc(45,83,27,28,-20,-380),[[72,55],[72,140]]],
    r:[[[22,55],[22,110]],[[22,82],...arc(48,82,26,22,180,300)]],
    s:[[...arc(50,69,22,14,-20,-270),...arc(50,96,24,14,-90,140)]],
    t:[[[45,18],[45,110]],[[24,56],[68,56]]],
    u:[[[20,55],[20,84],...arc(46,84,26,26,180,0),[72,55]],[[72,55],[72,110]]],
    v:[[[18,55],[50,110],[82,55]]],
    w:[[[8,55],[29,110],[50,70],[71,110],[92,55]]],
    x:[[[20,55],[80,110]],[[80,55],[20,110]]],
    y:[[[18,55],[50,110]],[[82,55],[34,140]]],
    z:[[[20,55],[80,55],[20,110],[80,110]]],
    A:[[[50,0],[8,140]],[[50,0],[92,140]],[[24,92],[76,92]]],
    B:[[[15,0],[15,140]],[[15,0],[50,0],...arc(50,35,32,35,-90,90),[15,70]],[[15,70],[55,70],...arc(55,105,33,35,-90,90),[15,140]]],
    C:[arc(58,70,46,68,-40,-320)],
    D:[[[15,0],[15,140]],[[15,0],[38,0],...arc(38,70,50,70,-90,90),[15,140]]],
    E:[[[15,0],[15,140]],[[15,0],[85,0]],[[15,70],[72,70]],[[15,140],[85,140]]],
    F:[[[15,0],[15,140]],[[15,0],[85,0]],[[15,70],[72,70]]],
    G:[[...arc(56,70,44,68,-40,-360),[62,70]]],
    H:[[[15,0],[15,140]],[[85,0],[85,140]],[[15,70],[85,70]]],
    I:[[[50,0],[50,140]],[[22,0],[78,0]],[[22,140],[78,140]]],
    J:[[[72,0],[72,100],...arc(45,100,27,40,0,180)]],
    K:[[[15,0],[15,140]],[[85,0],[15,82]],[[42,56],[88,140]]],
    L:[[[15,0],[15,140],[85,140]]],
    M:[[[10,0],[10,140]],[[10,0],[50,92],[90,0],[90,140]]],
    N:[[[15,0],[15,140]],[[15,0],[85,140],[85,0]]],
    O:[arc(50,70,42,68,-90,-450)],
    P:[[[15,0],[15,140]],[[15,0],[52,0],...arc(52,36,33,36,-90,90),[15,72]]],
    Q:[arc(50,70,42,68,-90,-450),[[58,102],[92,142]]],
    R:[[[15,0],[15,140]],[[15,0],[52,0],...arc(52,36,33,36,-90,90),[15,72]],[[45,72],[88,140]]],
    S:[[...arc(50,36,36,36,-20,-270),...arc(50,106,38,34,-90,140)]],
    T:[[[10,0],[90,0]],[[50,0],[50,140]]],
    U:[[[15,0],[15,95],...arc(50,95,35,45,180,0),[85,0]]],
    V:[[[10,0],[50,140],[90,0]]],
    W:[[[5,0],[27,140],[50,45],[73,140],[95,0]]],
    X:[[[15,0],[85,140]],[[85,0],[15,140]]],
    Y:[[[10,0],[50,70],[50,140]],[[90,0],[50,70]]],
    Z:[[[15,0],[85,0],[15,140],[85,140]]],
    0:[arc(50,70,38,68,-90,-450)],
    1:[[[28,28],[56,0],[56,140]]],
    2:[[...arc(50,40,36,38,-165,20),[15,140],[88,140]]],
    3:[[...arc(48,36,34,36,-150,90),...arc(48,105,38,35,-90,150)]],
    4:[[[60,0],[10,96],[92,96]],[[68,40],[68,140]]],
    5:[[[82,0],[28,0],[24,62],...arc(48,96,38,42,-130,140)]],
    6:[[...arc(55,75,42,65,-60,-270),...arc(52,105,36,35,90,-270)]],
    7:[[[12,0],[88,0],[38,140]]],
    8:[[...arc(50,35,30,35,90,-270),...arc(50,105,35,35,-90,270)]],
    9:[[...arc(50,40,34,38,0,-360),[84,40],[80,140]]]};
  const SETS={abc:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),low:'abcdefghijklmnopqrstuvwxyz'.split(''),num:'0123456789'.split('')};
  const PAINTS=['#FF4F7B','#FF8A2B','#FFC83D','#24C786','#18BFD6','#3E67F0','#9A5BFF'];
  stage.innerHTML=`<div class="simwrap"><style>
  .abc-play{position:absolute;inset:0;overflow:auto;display:none;flex-direction:column;align-items:center;justify-content:safe center;gap:clamp(9px,2vh,18px);padding:clamp(10px,2.5vw,22px);background:radial-gradient(circle at 50% 28%,#fff3cf,#fdfbf4 78%);text-align:center}
  .abc-play.active{display:flex}.abc-prompt{font-family:'Baloo 2',system-ui,sans-serif;font-weight:900;font-size:clamp(23px,5vw,38px);line-height:1.15;margin:0}
  .abc-caption{font-weight:900;font-size:clamp(15px,2.5vw,21px);color:#514b70;margin:0}
  .abc-hero{font-size:clamp(52px,13vh,110px);line-height:1.1;min-height:1.1em}
  .abc-choices{display:flex;gap:clamp(8px,2vw,20px);flex-wrap:wrap;justify-content:center;max-width:100%}
  .abc-choice{min-width:clamp(72px,17vw,132px);min-height:clamp(76px,17vh,135px);border:4px solid #1d1842;border-radius:26px;box-shadow:0 7px 0 #1d1842;background:var(--choice,#ffc83d);font-family:'Baloo 2',system-ui,sans-serif;font-weight:900;font-size:clamp(36px,9vw,76px);line-height:1;display:grid;place-items:center;padding:10px;touch-action:manipulation}
  .abc-choice:active{transform:translateY(5px);box-shadow:0 2px 0 #1d1842}.abc-choice.good{background:#a9efc6}.abc-choice.retry{animation:abc-wiggle .27s}
  .abc-choice small{display:block;font-size:clamp(12px,2vw,18px);font-family:system-ui,sans-serif;line-height:1.2}
  .abc-feedback{min-height:1.6em;font-size:clamp(16px,3vw,23px);font-weight:900}
  .abc-action{border:3px solid #1d1842;border-radius:999px;background:#fff;padding:8px 18px;font-weight:900;font-size:18px}
  .abc-status{font-size:15px;font-weight:900;opacity:.75}
  @keyframes abc-wiggle{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
  @media(max-height:530px){.abc-play{gap:5px;padding:7px}.abc-hero{font-size:48px}.abc-choice{min-height:62px;min-width:64px;font-size:34px}.abc-prompt{font-size:22px}}
  @media(prefers-reduced-motion:reduce){.abc-choice.retry{animation:none}}
  </style><div class="simarea"><canvas class="simcv" aria-label="Tracing board"></canvas><div class="abc-play" id="abc-play" aria-live="polite"></div><div class="simhint" id="hint"></div></div>
    <div class="dock"><div class="drow" aria-label="Alphabet activities">
      <button class="opt on" data-mode="trace">✍️ Trace</button>
      <button class="opt" data-mode="explore">🎈 Discover</button>
      <button class="opt" data-mode="find">🔎 Find</button>
      <button class="opt" data-mode="match">🧩 Match</button>
      <button class="opt" data-mode="words">🐱 Words</button>
      <button class="opt" id="abc-voice" aria-pressed="true">🔊 Voice</button>
    </div><div class="drow" id="abc-trace-controls"><button class="opt on" data-set="abc"><span class="oe">🔤</span>ABC</button><button class="opt" data-set="low"><span class="oe">🔡</span>abc</button><button class="opt" data-set="num"><span class="oe">🔢</span>123</button><span class="sep"></span>
      <button class="tool" id="prev"><span class="ti">◀️</span>Back</button><button class="tool" id="again"><span class="ti">🔁</span>Again</button><button class="tool" id="next"><span class="ti">▶️</span>Next</button><button class="tool" id="two" aria-pressed="false"><span class="ti">👫</span>Two</button>
      <span class="otext">Start at the green dot and follow the arrows.</span></div></div></div>`;
  const cv=stage.querySelector('canvas'),ctx=cv.getContext('2d'),hintEl=stage.querySelector('#hint');
  const hint=makeHint(hintEl),play=stage.querySelector('#abc-play'),traceControls=stage.querySelector('#abc-trace-controls');
  let mode='trace',spoken=true,roundId=0,goal='',choices=[],successes=0,tries=0,wordRound=null,solved=false;
  const PALETTE=['#ffcf66','#a9efc6','#b7e8ff','#e6c8ff','#ffb9d4'];
  const BASIC=['A','B','C','D','E','F','G','H','M','O','P','S','T','Y'];
  /* each word with its two spoken prompts as whole sentences (so tools/voice-lines.mjs records them): the first letter,
     then any missing letter once the child has found three */
  const EASY_WORDS=[['CAT','🐱','cat','What letter starts cat?','Which letter is missing in cat?'],['DOG','🐶','dog','What letter starts dog?','Which letter is missing in dog?'],
    ['SUN','☀️','sun','What letter starts sun?','Which letter is missing in sun?'],['BUS','🚌','bus','What letter starts bus?','Which letter is missing in bus?'],
    ['PIG','🐷','pig','What letter starts pig?','Which letter is missing in pig?'],['HAT','🎩','hat','What letter starts hat?','Which letter is missing in hat?'],
    ['COW','🐮','cow','What letter starts cow?','Which letter is missing in cow?'],['BEE','🐝','bee','What letter starts bee?','Which letter is missing in bee?'],
    ['FOX','🦊','fox','What letter starts fox?','Which letter is missing in fox?'],['EGG','🥚','egg','What letter starts egg?','Which letter is missing in egg?']];
  /* letter sounds (reading.sounds), said with the letter's name and picture word: Ah. A is for Apple! I is the long sound
     of Ice cream, Q and X the sounds that start Queen and X-ray */
  const SND={A:'Ah.',B:'Buh.',C:'Kuh.',D:'Duh.',E:'Eh.',F:'Fff.',G:'Guh.',H:'Huh.',I:'Eye.',J:'Juh.',K:'Kuh.',L:'Lll.',M:'Mmm.',N:'Nnn.',O:'Aw.',P:'Puh.',
    Q:'Kwuh.',R:'Rrr.',S:'Sss.',T:'Tuh.',U:'Uh.',V:'Vvv.',W:'Wuh.',X:'Eks.',Y:'Yuh.',Z:'Zzz.'};
  /* the picture alphabet parade: each letter traced for the first time comes alive as its picture and joins a parade
     that marches along the bottom of the board, kept for each child (learn.firsts) so it fills over days */
  const JOIN={A:'Apple joins the parade!',B:'Bear joins the parade!',C:'Cat joins the parade!',D:'Dog joins the parade!',E:'Elephant joins the parade!',
    F:'Fish joins the parade!',G:'Grapes join the parade!',H:'Horse joins the parade!',I:'Ice cream joins the parade!',J:'Juice joins the parade!',
    K:'Key joins the parade!',L:'Lion joins the parade!',M:'Moon joins the parade!',N:'Nose joins the parade!',O:'Octopus joins the parade!',
    P:'Pig joins the parade!',Q:'Queen joins the parade!',R:'Rainbow joins the parade!',S:'Sun joins the parade!',T:'Turtle joins the parade!',
    U:'Umbrella joins the parade!',V:'Volcano joins the parade!',W:'Whale joins the parade!',X:'X-ray joins the parade!',Y:'Yarn joins the parade!',
    Z:'Zebra joins the parade!'};
  function speak(t){
    if(!spoken||!soundOn||!learn.settings.voice)return;
    voice.speak(t,{rate:.9})
  }
  g.onEnd(()=>{voice.stop()});
  function choiceHtml(letter,i,sub=''){return '<button class="abc-choice" data-choice="'+letter+'" style="--choice:'+PALETTE[i%PALETTE.length]+'" aria-label="'+letter+'">'+letter+(sub?'<small>'+sub+'</small>':'')+'</button>'}
  function shuffleChoices(answer,pool,count=3){return shuffle([answer,...shuffle(pool.filter(x=>x!==answer)).slice(0,count-1)])}
  function nextRound(){
    roundId++;solved=false;tries=0;
    const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const subset=successes<5?BASIC:alphabet;
    goal=pick(subset);
    const info=LETTERS.find(l=>l[0]===goal);
    let heading='',hero='',subtitle='',options=[],prompt='';
    if(mode==='explore'){
      /* Discover is free play: no letter is asked for, so any tap is right; each one shows and says its letter and picture */
      heading='Tap any letter!';hero='🔤';subtitle='Discover its name and picture';
      options=shuffleChoices(goal,alphabet,5);prompt='Tap any letter!';
    }else if(mode==='find'){
      heading='Find the letter '+goal+'!';hero=goal;subtitle='Look carefully. Tap the matching letter.';
      options=shuffleChoices(goal,alphabet,successes<4?2:3);prompt='Find '+goal;
    }else if(mode==='match'){
      heading='What starts '+info[1]+'?';hero=info[2];subtitle=info[1]+' begins with which letter?';
      options=shuffleChoices(goal,alphabet,3);prompt='What letter starts '+info[1]+'?';
    }else if(mode==='words'){
      const word=pick(EASY_WORDS);const index=successes<3?0:rint(0,word[0].length-1);
      goal=word[0][index];wordRound={word:word[0],index,picture:word[1],meaning:word[2],ask:index?word[4]:word[3]};
      heading='Finish the word!';hero=word[1];subtitle=[...word[0]].map((c,i)=>i===index?'＿':c).join('  ');
      options=shuffleChoices(goal,alphabet,3);prompt=wordRound.ask+' Find '+goal+'.';
    }
    choices=options;
    play.innerHTML='<p class="abc-prompt">'+heading+'</p><div class="abc-hero" aria-hidden="true">'+hero+'</div><p class="abc-caption">'+subtitle+'</p>'+
      '<div class="abc-choices">'+options.map((l,i)=>choiceHtml(l,i)).join('')+'</div>'+
      '<div class="abc-feedback" id="abc-feedback" role="status"></div>'+
      '<button class="abc-action" id="abc-repeat">🔊 Hear it again</button><div class="abc-status">Stars earned: '+successes+' ⭐</div>';
    if(mode==='explore')speak('Can you find '+goal+'? '+prompt+'.');
    else speak(prompt);
  }
  function selectLetter(letter,button){
    if(mode==='trace'||solved)return;
    if(mode==='explore'){
      const item=LETTERS.find(l=>l[0]===letter);
      if(!item)return;
      goal=letter;solved=true;button.classList.add('good');
      play.querySelector('.abc-hero').textContent=item[2];
      play.querySelector('.abc-caption').textContent=letter+' is for '+item[1];
      play.querySelector('#abc-feedback').textContent='Wonderful! '+letter+' is for '+item[1]+'!';
      speak(letter+'. '+letter+' is for '+item[1]+'!');tone(660,.14,'triangle');learn.saw('trace','reading.letters',letter)
      const id=roundId;g.later(()=>{if(mode==='explore'&&id===roundId)nextRound()},2800);return;
    }
    if(letter===goal){
      solved=true;button.classList.add('good');successes++;tone(660,.12,'triangle');tone(880,.18,'triangle',.15,.12);
      let msg=goal+'! You found it!';
      if(mode==='match'){const info=LETTERS.find(l=>l[0]===goal);msg=info[1]+' starts with '+goal+'!'}
      if(mode==='words'){msg=wordRound.word.split('').join(', ')+'. '+wordRound.meaning+'!';play.querySelector('.abc-caption').textContent=wordRound.word}
      play.querySelector('#abc-feedback').textContent=msg;speak(msg);
      if(successes%4===0){addStar();cheer();party()}
      const id=roundId;g.later(()=>{if(mode!=='trace'&&id===roundId)nextRound()},2600);
    }else{
      tries++;button.classList.remove('retry');void button.offsetWidth;button.classList.add('retry');
      play.querySelector('#abc-feedback').textContent=tries===1?'Good try! Find '+goal+'.':'Look for '+goal+'. You can do it!';
      tone(330,.1,'sine',.08);if(tries>=2){const right=[...play.querySelectorAll('[data-choice]')].find(b=>b.dataset.choice===goal);if(right)right.style.outline='5px dashed #1d1842'}
      speak('Try '+goal);
    }
  }
  play.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.choice){selectLetter(b.dataset.choice,b);return}
    if(b.id==='abc-repeat'){if(mode==='explore'){const info=LETTERS.find(l=>l[0]===goal);speak('Find '+goal+'. '+goal+' is for '+info[1])}
      else if(mode==='match'){const info=LETTERS.find(l=>l[0]===goal);speak('What letter starts '+info[1])}
      else if(mode==='words')speak(wordRound.ask+' Find '+goal+'.');
      else speak('Find '+goal)}
  });
  function changeMode(next){
    if(mode===next)return;
    mode=next;roundId++;successes=0;solved=false;
    stage.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===mode));
    traceControls.style.display=mode==='trace'?'':'none';play.classList.toggle('active',mode!=='trace');
    cv.style.visibility=mode==='trace'?'visible':'hidden';
    if(mode==='trace'){speak("Let's trace a letter!");load(lanes[0].idx)}else nextRound();
  }
  stage.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>changeMode(b.dataset.mode)));
  stage.querySelector('#abc-voice').addEventListener('click',e=>{spoken=!spoken;e.currentTarget.setAttribute('aria-pressed',String(spoken));e.currentTarget.textContent=spoken?'🔊 Voice':'🔇 Voice';if(!spoken)voice.stop();else if(mode!=='trace')speak('Find '+goal)});
  
  /* ---------- the tracing board: one lane, or two side by side (👫) so two children each trace their own letter ---------- */
  let dims=fitCanvas(cv),set='abc',frame=0,two=false;
  const trail=[],mkLane=i=>({i,idx:i?1:0,ch:'A',strokes:[],si:0,p:0,k:1,ox:0,oy:0,x0:0,w:0,done:false,celebrate:0,tracing:null,nudge:0,rid:0,bug:null,pop:0});
  const lanes=[mkLane(0),mkLane(1)],live=()=>two?lanes:[lanes[0]];
  const PH=()=>Math.max(46,Math.min(80,dims.h*.13));   /* height of the parade road along the bottom */
  function layout(){const top=dims.h-PH();for(const L of live()){L.w=two?dims.w/2:dims.w;L.x0=two?L.i*dims.w/2:0;
    L.k=Math.min(top*.74/140,L.w*(two?.62:.5)/100);L.ox=L.x0+L.w*(two?.5:.5)-50*L.k;L.oy=top/2-70*L.k}}
  /* ---------- the parade: letters this child (or every child playing) has traced, marching as their pictures ---------- */
  const parade=learn.firsts('trace.parade'),still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  let members=Object.keys(JOIN).filter(c=>parade.has(c)),march=0,cheerT=0;const arrivals=[],jump={};
  const gap=()=>PH()*1.15,roadY=()=>dims.h-PH()/2;
  function memberX(i,n){const G=gap(),len=Math.max(dims.w+G,n*G);return((n-1-i)*G+march)%len-G/2}
  function memberAt(x){let best=null,bd=gap()*.6;members.forEach((c,i)=>{const d=Math.abs(memberX(i,members.length)-x);if(d<bd){bd=d;best=c}});return best}
  function paradeTap(x){const c=memberAt(x);if(!c){tone(300,.08,'sine',.06);return}
    const X=LETTERS.find(l=>l[0]===c);jump[c]=36;tone(620,.1,'triangle',.12);speak(SND[c]+' '+c+' is for '+X[1]+'!');learn.saw('trace','reading.sounds',c)}
  function joinParade(L,U){const X=LETTERS.find(l=>l[0]===U);if(!X)return;
    if(members.includes(U)){jump[U]=50;return}
    parade.add(U);const from={x:L.ox+50*L.k+(two?0:70*L.k),y:L.oy+40*L.k};arrivals.push({c:U,e:X[2],x:from.x,y:from.y,t:-55});
    g.later(()=>{if(!g.alive)return;speak(JOIN[U]);if(members.length+arrivals.length===26){speak('The whole alphabet is in the parade!');addStar();party();
      rewards.discover('trace.parade','🎪','Traced every letter from A to Z: the whole picture alphabet marches in the parade')}},1700)}
  function landed(a){members.push(a.c);members.sort();jump[a.c]=40;cheerT=40;const r=cv.getBoundingClientRect(),i=members.indexOf(a.c);
    burst(r.left+memberX(i,members.length),r.top+roadY(),22,['#FFC83D','#FF4F7B','#24C786','#fff'],5,'star');chime(5)}
  function drawParade(){const W=dims.w,H=dims.h,ph=PH(),y0=H-ph;if(!still)march+=.7;
    ctx.fillStyle='#f3e6c4';ctx.fillRect(0,y0,W,ph);ctx.fillStyle='rgba(29,24,66,.12)';ctx.fillRect(0,y0,W,3);
    ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=3;ctx.setLineDash([14,12]);ctx.beginPath();ctx.moveTo(0,y0+ph*.86);ctx.lineTo(W,y0+ph*.86);ctx.stroke();ctx.setLineDash([]);
    ctx.textAlign='center';ctx.textBaseline='middle';const n=members.length;
    if(!n){ctx.globalAlpha=.35;ctx.font=`${Math.round(ph*.55)}px serif`;ctx.fillText('🥁',W/2-ph*.6,y0+ph*.48);ctx.fillText('🎺',W/2+ph*.6,y0+ph*.48);ctx.globalAlpha=1}
    members.forEach((c,i)=>{const X=LETTERS.find(l=>l[0]===c),x=memberX(i,n),j=jump[c]>0?Math.sin(jump[c]/40*Math.PI)*ph*.35:0;if(jump[c]>0)jump[c]--;
      const step=still?0:Math.abs(Math.sin(frame*.18+i))*ph*.08,wob=still?0:Math.sin(frame*.18+i)*.12;
      ctx.save();ctx.translate(x,y0+ph*.44-step-j);ctx.rotate(wob);ctx.font=`${Math.round(ph*.52)}px serif`;ctx.fillText(X[2],0,0);ctx.restore();
      ctx.fillStyle='#1D1842';ctx.font=`900 ${Math.round(ph*.22)}px 'Baloo 2',system-ui,sans-serif`;ctx.fillText(c,x,y0+ph*.86)});
    /* how full the parade is: a flag and a count, a star burst of colour when someone new arrives */
    ctx.fillStyle=cheerT>0?'#FFC83D':'rgba(255,255,255,.9)';if(cheerT>0)cheerT--;ctx.strokeStyle='#1D1842';ctx.lineWidth=3;
    const bw=ph*1.5,bx=W-bw-6,by=y0+ph*.16;ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,bw,ph*.68,ph*.2):ctx.rect(bx,by,bw,ph*.68);ctx.fill();ctx.stroke();
    ctx.fillStyle='#1D1842';ctx.font=`900 ${Math.round(ph*.3)}px Nunito,system-ui,sans-serif`;ctx.fillText('🎪 '+n,bx+bw/2,by+ph*.34);
    for(let i=arrivals.length-1;i>=0;i--){const a=arrivals[i];a.t++;if(a.t<0){continue}const T=Math.min(1,a.t/50),k2=members.length+1,tx=memberX(Math.min(members.length,[...members,a.c].sort().indexOf(a.c)),k2),ty=y0+ph*.44;
      const x=a.x+(tx-a.x)*T,y=a.y+(ty-a.y)*T-Math.sin(T*Math.PI)*H*.22;ctx.font=`${Math.round(ph*(1.1-.58*T))}px serif`;ctx.fillText(a.e,x,y);
      if(T>=1){arrivals.splice(i,1);landed(a)}}}
  function dens(poly){const o=[];for(let i=1;i<poly.length;i++){const a=poly[i-1],b=poly[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/2));for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}o.push(poly[poly.length-1]);return o}
  function load(i,L=lanes[0],quiet){const n=SETS[set].length;L.idx=(i+n)%n;L.ch=SETS[set][L.idx];L.strokes=GL[L.ch].map(dens);L.si=0;L.p=0;L.done=false;L.celebrate=0;L.rid++;L.tracing=null;L.pop=0;
    layout();if(!quiet)say(set==='abc'?`Let's trace ${L.ch}.`:set==='low'?`Let's trace little ${L.ch.toUpperCase()}.`:`Let's trace the number ${NUMW[+L.ch]}`);}
  const toPxL=(L,q)=>[L.ox+q[0]*L.k,L.oy+q[1]*L.k],tolL=L=>Math.max(16,L.k*(19-learn.level('motor.trace',4)*1.5));   /* wide path to start; narrows as tracing gets steady (levels 0 to 4) */
  const laneAt=x=>two&&x>=dims.w/2?lanes[1]:lanes[0];
  function startTrace(f){learn.played('trace','motor.trace');const L=laneAt(f.x);if(L.done)return;const s=L.strokes[L.si],q=toPxL(L,s[L.p]);
    if(Math.hypot(f.x-q[0],f.y-q[1])<tolL(L)*1.7){L.tracing=f.id;tone(500,.06,'triangle',.1)}
    else{L.nudge=40;hint('Start at the green dot!');tone(240,.12,'sine',.08)}}
  function follow(f){const L=lanes.find(l=>l.tracing===f.id);if(!L||L.done)return;const s=L.strokes[L.si];let best=-1;
    for(let j=L.p;j<Math.min(s.length,L.p+24);j++){const q=toPxL(L,s[j]),d=Math.hypot(f.x-q[0],f.y-q[1]);if(d<tolL(L)&&j>=best){best=j}}
    if(best>L.p){if(((best/6)|0)!==((L.p/6)|0))tone(400+L.si*90+best*2,.05,'triangle',.06);L.p=best}
    else{const q=toPxL(L,s[L.p]);if(Math.hypot(f.x-q[0],f.y-q[1])>tolL(L)*3){L.tracing=null;L.nudge=30;L.slips=(L.slips||0)+1}}
    trail.push({x:f.x,y:f.y,l:1,c:PAINTS[(frame>>2)%PAINTS.length]});
    if(L.p>=s.length-3)strokeDone(L)}
  function strokeDone(L){const s=L.strokes[L.si],e=toPxL(L,s[s.length-1]),r=cv.getBoundingClientRect();
    L.tracing=null;L.si++;L.p=0;chime(L.si+1);burst(r.left+e[0],r.top+e[1],18,[PAINTS[(L.si-1)%PAINTS.length],'#fff','#FFC83D'],5,'star');
    if(L.si>=L.strokes.length){L.done=true;finish(L)}else{hint(`Great! Now line ${L.si+1}.`,1600)}}
  function finish(L){L.celebrate=1;addStar();cheer();const r=cv.getBoundingClientRect();burst(r.left+L.ox+50*L.k,r.top+L.oy+70*L.k,70);burst(r.left+L.ox+50*L.k,r.top+L.oy+70*L.k,16,['#fff','#FFE27A'],3,'glow');
    if(set!=='num'){const U=L.ch.toUpperCase(),X=LETTERS.find(l=>l[0]===U);say(`${U}! ${SND[U]} ${U} is for ${X[1]}!`);joinParade(L,U);if(set==='low'&&L.idx===25)rewards.discover('trace.low','🔡','Traced every little letter from a to z')}else say(`${NUMW[+L.ch]}! You traced ${NUMW[+L.ch]}!`);
    learn.saw('trace',set!=='num'?'reading.letters':'math.count',L.ch);learn.tried('trace','motor.trace',(L.slips||0)<=1,L.ch);L.slips=0;
    const my=L.rid;g.later(()=>{if(g.alive&&L.done&&my===L.rid)load(L.idx+(two?2:1),L)},3800)}
  fingers(cv,{down(f){if(f.y>dims.h-PH()){paradeTap(f.x);return}startTrace(f)},move(f){follow(f)},up(f){const L=lanes.find(l=>l.tracing===f.id);if(L)L.tracing=null}});
  traceControls.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const L=lanes[0];
    if(b.dataset.set){set=b.dataset.set;stage.querySelectorAll('[data-set]').forEach(x=>x.classList.toggle('on',x===b));load(0);if(two)load(1,lanes[1],true)}
    if(b.id==='prev'){for(const l of live())load(l.idx-(two?2:1),l,l.i)}if(b.id==='next'){for(const l of live())load(l.idx+(two?2:1),l,l.i)}if(b.id==='again'){for(const l of live())load(l.idx,l,l.i)}
    if(b.id==='two'){two=!two;b.setAttribute('aria-pressed',String(two));b.classList.toggle('on',two);if(two){load(L.idx,L,true);load(L.idx+1,lanes[1],true);say('Two players! One letter each.')}else load(L.idx,L)}
    tone(560,.08,'triangle')});
  function polyPath(L,pts,upto){ctx.beginPath();for(let i=0;i<=Math.min(upto,pts.length-1);i++){const q=toPxL(L,pts[i]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}}
  function drawLane(L){const W=dims.w,H=dims.h,k=L.k,ox=L.ox,oy=L.oy,tol=tolL(L),cxL=L.ox+50*k,cyL=oy+70*k;
    const sc=L.celebrate?1+Math.sin(Math.min(L.celebrate,30)/30*Math.PI)*.1:1;if(L.celebrate)L.celebrate++;
    ctx.save();ctx.translate(cxL,cyL);ctx.scale(sc,sc);if(L.celebrate)ctx.rotate(Math.sin(L.celebrate*.25)*.06*Math.max(0,1-L.celebrate/60));ctx.translate(-cxL,-cyL);
    ctx.lineCap='round';ctx.lineJoin='round';
    if(set==='low'){ctx.save();ctx.strokeStyle='rgba(29,24,66,.18)';ctx.lineWidth=2;for(const [y,d] of [[0,0],[55,1],[110,0],[140,0]]){ctx.setLineDash(d?[10,10]:[]);ctx.beginPath();ctx.moveTo(ox-20*k,oy+y*k);ctx.lineTo(ox+120*k,oy+y*k);ctx.stroke()}ctx.restore()}
    // guide: a soft groove, then the dotted centre line
    for(const s of L.strokes){polyPath(L,s,1e9);ctx.strokeStyle='#E4E7FA';ctx.lineWidth=tol*1.9;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=tol*.5;ctx.stroke()}
    for(const s of L.strokes){polyPath(L,s,1e9);ctx.strokeStyle='rgba(29,24,66,.28)';ctx.lineWidth=3;ctx.setLineDash([2,10]);ctx.stroke();ctx.setLineDash([])}
    // painted: each stroke a rainbow ribbon with a shine
    L.strokes.forEach((s,i)=>{if(i<L.si||L.done){polyPath(L,s,1e9)}else if(i===L.si&&L.p>0){polyPath(L,s,L.p)}else return;
      const a=toPxL(L,s[0]),b=toPxL(L,s[s.length-1]),gr=ctx.createLinearGradient(a[0],a[1],b[0]+1,b[1]+1);gr.addColorStop(0,PAINTS[i%PAINTS.length]);gr.addColorStop(1,PAINTS[(i+2)%PAINTS.length]);
      ctx.strokeStyle=gr;ctx.lineWidth=tol*1.5;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=tol*.35;ctx.stroke();
      if(L.done&&L.celebrate>0){ctx.strokeStyle=`rgba(255,255,255,${.5*Math.max(0,Math.sin(L.celebrate*.2))})`;ctx.lineWidth=tol*.8;ctx.stroke()}});
    if(!L.done){const s=L.strokes[L.si];
      for(let j=L.p+10;j<s.length-6;j+=22){const a=toPxL(L,s[j]),b=toPxL(L,s[Math.min(s.length-1,j+3)]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(an);
        ctx.fillStyle='rgba(29,24,66,.55)';ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-5,-7);ctx.lineTo(-2,0);ctx.lineTo(-5,7);ctx.closePath();ctx.fill();ctx.restore()}
      /* the end: a flower waiting; the start: the green dot with a ladybug that walks the line as the child traces */
      const e=toPxL(L,s[s.length-1]);ctx.font=`${Math.round(tol*1.1)}px serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('🌼',e[0],e[1]);
      const q=toPxL(L,s[L.p]),pul=(Math.sin(frame*.12)*.5+.5)*(L.nudge?2:1);ctx.fillStyle='rgba(36,199,134,.25)';ctx.beginPath();ctx.arc(q[0],q[1],tol*(1+pul*.5),0,7);ctx.fill();
      ctx.fillStyle='#24C786';ctx.strokeStyle='#1D1842';ctx.lineWidth=4;ctx.beginPath();ctx.arc(q[0],q[1],tol*.75,0,7);ctx.fill();ctx.stroke();
      const n=toPxL(L,s[Math.min(s.length-1,L.p+4)]),an=Math.atan2(n[1]-q[1],n[0]-q[0]);ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(an+Math.PI/2);ctx.font=`${Math.round(tol*1.05)}px serif`;ctx.fillText('🐞',0,Math.sin(frame*.3)*1.5);ctx.restore();
      ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(tol*.6)}px Nunito,system-ui,sans-serif`;ctx.fillText(L.si+1,q[0]+tol*.8,q[1]-tol*.8)}
    ctx.restore();
    // picture helper: beside the letter, or (when done) it hops up over the letter
    const X=set!=='num'?LETTERS.find(l=>l[0]===L.ch.toUpperCase()):null;ctx.textAlign='center';ctx.textBaseline='middle';
    const side=two?L.x0+L.w-(L.w-100*k)/4:ox+100*k+(L.x0+L.w-(ox+100*k))/2,hop=L.done?Math.max(0,Math.sin(Math.min(L.celebrate,60)/60*Math.PI))*k*30:0;
    if(X){ctx.font=`${Math.round(k*(two?24:34)*(L.done?1.3:1))}px serif`;ctx.fillText(X[2],L.done?cxL+k*(two?0:70):side,cyL-hop-(L.done&&two?k*80:0));ctx.font=`900 ${Math.round(k*11)}px Nunito,system-ui,sans-serif`;ctx.fillStyle='#1D1842';if(!two)ctx.fillText(X[1],L.done?cxL+k*70:side,cyL+k*30-hop)}
    else if(!two){const n=+L.ch,sd=W-(ox+100*k),cell=Math.min(k*15,sd/5.6),cx0=ox+100*k+sd/2;ctx.font=`${Math.round(cell*.9)}px serif`;for(let i=0;i<n;i++){const col=i%5,row=(i/5)|0;ctx.fillText('⭐',cx0+(col-2)*cell,cyL+(row-.5)*cell*1.15-(L.done?Math.sin((frame+i*6)*.2)*4:0))}}
    if(!two){ctx.fillStyle='#1D1842';ctx.font=`800 ${Math.round(k*40)}px 'Baloo 2',system-ui,sans-serif`;ctx.fillText(L.ch,ox/2,cyL)}
    if(L.nudge>0)L.nudge--}
  function draw(){
    if(mode!=='trace')return;
    const W=dims.w,H=dims.h,L0=lanes[0];ctx.setTransform(dims.d,0,0,dims.d,0,0);ctx.fillStyle='#FFFDF6';ctx.fillRect(0,0,W,H);
    // writing-paper lines
    ctx.strokeStyle='rgba(62,103,240,.18)';ctx.lineWidth=2;for(const y of [L0.oy,L0.oy+140*L0.k]){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    ctx.setLineDash([10,10]);ctx.beginPath();ctx.moveTo(0,L0.oy+70*L0.k);ctx.lineTo(W,L0.oy+70*L0.k);ctx.stroke();ctx.setLineDash([]);
    ctx.strokeStyle='rgba(255,79,123,.25)';ctx.beginPath();ctx.moveTo(W*.08,0);ctx.lineTo(W*.08,H);ctx.stroke();
    if(two){ctx.strokeStyle='rgba(29,24,66,.18)';ctx.lineWidth=5;ctx.setLineDash([16,12]);ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();ctx.setLineDash([])}
    for(const L of live())drawLane(L);
    drawParade();
    // sparkle trail
    for(let i=trail.length-1;i>=0;i--){const t=trail[i];t.l-=.05;if(t.l<=0){trail.splice(i,1);continue}ctx.globalAlpha=t.l;ctx.fillStyle=t.c||PAINTS[i%PAINTS.length];ctx.beginPath();ctx.arc(t.x+(Math.random()-.5)*6,t.y+(Math.random()-.5)*6,3+3*t.l,0,7);ctx.fill()}
    ctx.globalAlpha=1;if(trail.length>300)trail.splice(0,trail.length-300);
  }
  function resize(){const nd=fitCanvas(cv);if(Math.abs(nd.w-dims.w)<2&&Math.abs(nd.h-dims.h)<2&&nd.d===dims.d)return;dims=nd;layout()}
  const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  /* keyboard: hold Space to trace along the line, arrows change the letter */
  g.key(e=>{const L=lanes[0];if(mode!=='trace'){if(/^[a-z]$/i.test(e.key)){const b=[...play.querySelectorAll('[data-choice]')].find(x=>x.dataset.choice===e.key.toUpperCase());if(b){selectLetter(b.dataset.choice,b);return true}}return false}if(e.key==='ArrowRight'){load(L.idx+1);return true}if(e.key==='ArrowLeft'){load(L.idx-1);return true}
    if((e.key===' '||e.key==='Enter')&&!L.done){const s=L.strokes[L.si];L.p=Math.min(s.length-1,L.p+6);const q=toPxL(L,s[L.p]);trail.push({x:q[0],y:q[1],l:1});tone(400+L.si*90+L.p*2,.05,'triangle',.06);
      if(L.p>=s.length-3)strokeDone(L);return true}
    if(/^[a-z0-9]$/i.test(e.key)){const c=set==='low'&&/[a-z]/i.test(e.key)?e.key.toLowerCase():e.key.toUpperCase(),inSet=SETS[set].indexOf(c);if(inSet<0){set=set!=='num'?'num':'abc';stage.querySelectorAll('[data-set]').forEach(x=>x.classList.toggle('on',x.dataset.set===set))}load(SETS[set].indexOf(c));return true}return false});
  load(0);g.loop(()=>{frame++;draw()});
  g.hint=()=>{if(mode!=='trace')return play.querySelector('[data-choice]');const L=lanes[0];if(L.done)return null;const r=cv.getBoundingClientRect(),s=L.strokes[L.si],a=toPxL(L,s[L.p]),b=toPxL(L,s[Math.min(s.length-1,L.p+40)]);return{from:{x:r.left+a[0],y:r.top+a[1]},to:{x:r.left+b[0],y:r.top+b[1]}}};
  GAMES.trace._debug={get state(){const L=lanes[0];return{ch:L.ch,si:L.si,p:L.p,done:L.done,n:L.strokes.map(s=>s.length)}},toPx:q=>toPxL(lanes[0],q),get strokes(){return lanes[0].strokes},get literacy(){return {mode,goal,successes,solved,tries,wordRound}},tol:()=>tolL(lanes[0]),SETS,lanes,get two(){return two},get parade(){return members.slice()},get arrivals(){return arrivals.length}};
}});
