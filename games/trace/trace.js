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
  const A='trace',FONT="Gaegu,'Baloo 2',system-ui,sans-serif";
  /* the crayon box: the colour in hand paints the road and anything else the finger touches */
  const BOX=[['red','#ee3b46'],['orange','#ff8a1f'],['yellow','#f7b500'],['green','#2f9e44'],['blue','#2b74d8'],['purple','#8443c4'],['pink','#f2559a'],['brown','#8a5530'],['rainbow',''],['rubber','']];
  const PAINTS=['#ee3b46','#ff8a1f','#f7b500','#2f9e44','#2b74d8','#8443c4','#f2559a'],rnd=(a,b)=>a+Math.random()*(b-a);
  /* one picture out of the atlas as page markup; big = longest side */
  const spr=(n,px)=>{const a=art._A.get(A),r=a&&a.map[n];if(!r)return '';const k=px/Math.max(r[2],r[3]),z=a.map._,f=v=>(v*k).toFixed(1)+'px';return `<span class="spr" aria-hidden="true" style="display:inline-block;flex:none;width:${f(r[2])};height:${f(r[3])};background-image:url(${a.url});background-position:${f(-r[0])} ${f(-r[1])};background-size:${f(z[0])} ${f(z[1])};background-repeat:no-repeat"></span>`};
  /* the crayon picture of each spoken word */
  const PIC=w=>({'ice cream':'icecream','x-ray':'xray'})[w.toLowerCase()]||w.toLowerCase();
  const but=(ic,t)=>`${spr(ic,30)}<span class="tr-t">${t}</span>`;
  stage.innerHTML=`<div class="simwrap tr-wrap"><div class="simarea"><canvas class="simcv" aria-label="Tracing board"></canvas><div class="abc-play" id="abc-play" aria-live="polite"></div><div class="simhint" id="hint"></div></div>
    <div class="dock"><div class="drow" aria-label="Alphabet activities">
      <button class="opt on" data-mode="trace">${but('itrace','Trace')}</button>
      <button class="opt" data-mode="explore">${but('iexplore','Discover')}</button>
      <button class="opt" data-mode="find">${but('ifind','Find')}</button>
      <button class="opt" data-mode="match">${but('imatch','Match')}</button>
      <button class="opt" data-mode="words">${but('iwords','Words')}</button>
      <button class="opt" id="abc-voice" aria-pressed="true">${but('ivoice','Voice')}</button>
    </div><div class="drow" id="abc-trace-controls"><button class="opt on" data-set="abc" aria-label="ABC">${spr('iabc',54)}</button><button class="opt" data-set="low" aria-label="abc">${spr('ilow',54)}</button><button class="opt" data-set="num" aria-label="123">${spr('inum',54)}</button>
      <button class="tool" id="prev">${but('iback','Back')}</button><button class="tool" id="again">${but('iagain','Again')}</button><button class="tool" id="next">${but('inext','Next')}</button><button class="tool" id="two" aria-pressed="false">${but('itwo','Two')}</button></div></div></div>`;
  const cv=stage.querySelector('canvas'),ctx=cv.getContext('2d'),hintEl=stage.querySelector('#hint');
  const hint=makeHint(hintEl),play=stage.querySelector('#abc-play'),traceControls=stage.querySelector('#abc-trace-controls');
  let mode='trace',spoken=true,roundId=0,goal='',choices=[],successes=0,tries=0,wordRound=null,solved=false;
  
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
  function choiceHtml(letter,i,sub=''){return '<button class="abc-choice" data-choice="'+letter+'" data-c="'+i%5+'" aria-label="'+letter+'">'+letter+(sub?'<small>'+sub+'</small>':'')+'</button>'}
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
      heading='Tap any letter!';hero=spr('iabc',134);subtitle='Discover its name and picture';
      options=shuffleChoices(goal,alphabet,5);prompt='Tap any letter!';
    }else if(mode==='find'){
      heading='Find the letter '+goal+'!';hero=goal;subtitle='Look carefully. Tap the matching letter.';
      options=shuffleChoices(goal,alphabet,successes<4?2:3);prompt='Find '+goal;
    }else if(mode==='match'){
      heading='What starts '+info[1]+'?';hero=spr(PIC(info[1]),134);subtitle=info[1]+' begins with which letter?';
      options=shuffleChoices(goal,alphabet,3);prompt='What letter starts '+info[1]+'?';
    }else if(mode==='words'){
      const word=pick(EASY_WORDS);const index=successes<3?0:rint(0,word[0].length-1);
      goal=word[0][index];wordRound={word:word[0],index,picture:word[1],meaning:word[2],ask:index?word[4]:word[3]};
      heading='Finish the word!';hero=spr(word[2],134);subtitle=[...word[0]].map((c,i)=>i===index?'＿':c).join('  ');
      options=shuffleChoices(goal,alphabet,3);prompt=wordRound.ask+' Find '+goal+'.';
    }
    choices=options;
    play.innerHTML='<div class="abc-card"><p class="abc-prompt">'+heading+'</p><div class="abc-hero" aria-hidden="true">'+hero+'</div><p class="abc-caption">'+subtitle+'</p>'+
      '<div class="abc-choices">'+options.map((l,i)=>choiceHtml(l,i)).join('')+'</div>'+
      '<div class="abc-feedback" id="abc-feedback" role="status"></div>'+
      '<div class="abc-foot"><button class="abc-action" id="abc-repeat">'+spr('ivoice',28)+' Hear it again</button><div class="abc-status">Stars earned: '+successes+' '+spr('star',26)+'</div></div></div>';
    if(mode==='explore')speak('Can you find '+goal+'? '+prompt+'.');
    else speak(prompt);
  }
  function selectLetter(letter,button){
    if(mode==='trace'||solved)return;
    if(mode==='explore'){
      const item=LETTERS.find(l=>l[0]===letter);
      if(!item)return;
      goal=letter;solved=true;button.classList.add('good');
      play.querySelector('.abc-hero').innerHTML=spr(PIC(item[1]),134);wake(PIC(item[1]));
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
      tone(330,.1,'sine',.08);if(tries>=2){const right=[...play.querySelectorAll('[data-choice]')].find(b=>b.dataset.choice===goal);if(right)right.classList.add('tr-here')}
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
    bake();
    if(mode==='trace'){speak("Let's trace a letter!");load(lanes[0].idx)}else nextRound();
  }
  stage.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>changeMode(b.dataset.mode)));
  stage.querySelector('#abc-voice').addEventListener('click',e=>{spoken=!spoken;e.currentTarget.setAttribute('aria-pressed',String(spoken));e.currentTarget.innerHTML=but(spoken?'ivoice':'ivoiceoff','Voice');if(!spoken)voice.stop();else if(mode!=='trace')speak('Find '+goal)});
  
  /* ---------- the tracing board: one lane, or two side by side (👫) so two children each trace their own letter ---------- */
  {const el=stage.firstElementChild,r=stage.getBoundingClientRect();el.classList.toggle('tr-nar',r.width<700);el.classList.toggle('tr-low',r.width>=700&&r.height<400)}
  let dims=fitCanvas(cv),set='abc',frame=0,two=false;
  const mkLane=i=>({i,idx:i?1:0,ch:'A',strokes:[],si:0,p:0,k:1,ox:0,oy:0,x0:0,w:0,done:false,cols:[],celebrate:0,tracing:null,nudge:0,rid:0,bug:null,pop:0});
  const lanes=[mkLane(0),mkLane(1)],live=()=>two?lanes:[lanes[0]];
  const PH=()=>Math.max(46,Math.min(80,dims.h*.13));   /* height of the parade road along the bottom */
  function layout(){const top=dims.h-PH();for(const L of live()){L.w=two?dims.w/2:dims.w;L.x0=two?L.i*dims.w/2:0;
    L.k=Math.min(top*.74/140,L.w*(two?.62:.5)/100);L.ox=L.x0+L.w*(two?.5:.5)-50*L.k;L.oy=top/2-70*L.k;
    /* upright screens: the letter sits lower, so the sky has room for its picture */
    if(!two&&dims.w<=dims.h*1.05){L.k=Math.min(top*.62/140,dims.w*.5/100);L.ox=dims.w*.47-50*L.k;L.oy=top*.3}}}
  /* ---------- the parade: letters this child (or every child playing) has traced, marching as their pictures ---------- */
  const parade=learn.firsts('trace.parade'),still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  let members=Object.keys(JOIN).filter(c=>parade.has(c)),march=0,cheerT=0;const arrivals=[],jump={};
  const gap=()=>PH()*1.3,roadY=()=>dims.h-PH()/2;
  function memberX(i,n){const G=gap(),len=Math.max(dims.w+G,n*G);return((n-1-i)*G+march)%len-G/2}
  function memberAt(x){let best=null,bd=gap()*.6;members.forEach((c,i)=>{const d=Math.abs(memberX(i,members.length)-x);if(d<bd){bd=d;best=c}});return best}
  function paradeTap(x){const c=memberAt(x);if(!c){band=60;tone(150,.1,'sine',.24,0,80);tone(150,.1,'sine',.24,.16,80);[523,659,784].forEach((f,i)=>tone(f,.16,'triangle',.13,.34+i*.12));return}
    const X=LETTERS.find(l=>l[0]===c);jump[c]=36;tone(620,.1,'triangle',.12);speak(SND[c]+' '+c+' is for '+X[1]+'!');learn.saw('trace','reading.sounds',c)}
  function joinParade(L,U){const X=LETTERS.find(l=>l[0]===U);if(!X)return;
    if(members.includes(U)){jump[U]=50;return}
    parade.add(U);const from={x:L.ox+50*L.k+(two?0:70*L.k),y:L.oy+40*L.k};arrivals.push({c:U,e:PIC(X[1]),x:from.x,y:from.y,t:-55});
    g.later(()=>{if(!g.alive)return;speak(JOIN[U]);if(members.length+arrivals.length===26){speak('The whole alphabet is in the parade!');addStar();party();
      rewards.discover('trace.parade','🎪','Traced every letter from A to Z: the whole picture alphabet marches in the parade')}},1700)}
  function landed(a){members.push(a.c);members.sort();jump[a.c]=40;cheerT=40;const r=cv.getBoundingClientRect(),i=members.indexOf(a.c);
    burst(r.left+memberX(i,members.length),r.top+roadY(),22,['#FFC83D','#FF4F7B','#24C786','#fff'],5,'star');chime(5)}

  /* ---------- crayon wax: a colour with the paper's tooth showing through, as a pattern fixed to the page ---------- */
  let hand=rint(0,6),night=false,marks=0,band=0;const WAX=new Map(),crumbs=art.puffs(220);
  const ink=()=>hand===8?'rainbow':BOX[hand===9?0:hand][1],tint=(c,i=0)=>!c?PAINTS[i%7]:c==='rainbow'?PAINTS[(i*2+(frame>>3))%7]:c;
  const TOOTH=(()=>{const n=96,a=new Float32Array(n*n);for(let i=0;i<a.length;i++)a[i]=Math.random();const o=new Uint8Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const g=(i,j)=>a[((y+j+n)%n)*n+(x+i+n)%n],v=(g(0,0)*2+g(1,0)+g(0,1)+g(-1,0)+g(0,-1))/6+Math.sin((x+y*2)*Math.PI*2/n*9)*.05;o[y*n+x]=v<.4?20+v*110:v<.47?150:v<.62?232:255}return o})();
  function wax(col){if(WAX.has(col))return WAX.get(col);let p=col;try{const c=document.createElement('canvas');c.width=c.height=96;const k=c.getContext('2d'),d=k.createImageData(96,96),h=parseInt(col.slice(1),16);for(let i=0;i<TOOTH.length;i++){const j=i*4;d.data[j]=h>>16;d.data[j+1]=h>>8&255;d.data[j+2]=h&255;d.data[j+3]=TOOTH[i]}k.putImageData(d,0,0);p=ctx.createPattern(c,'repeat')||col}catch(e){}WAX.set(col,p);return p}
  /* one rub of a crayon from a to b: a full stroke, and a ragged edge either side */
  function rubLine(c,x0,y0,x1,y1,w,col){c.lineCap='round';c.strokeStyle=wax(col);for(const[z,o,a]of [[w,0,1],[w*.3,w*.42,.8],[w*.3,-w*.42,.8]]){const j=o?rnd(-2,2):0,d=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/d*(o+j),ny=(x1-x0)/d*(o+j);c.globalAlpha=a;c.lineWidth=z;c.beginPath();c.moveTo(x0+nx,y0+ny);c.lineTo(x1+nx+.01,y1+ny);c.stroke()}c.globalAlpha=1}
  /* ---------- the page: paper, ruled lines, hills and the letter's road, drawn once; and the children's own marks ---------- */
  const PGS={};for(const n of ['paper','ground']){PGS[n]=new Image();PGS[n].addEventListener('load',()=>g.alive&&bake());PGS[n].src='games/trace/art/bg-'+n+'.webp'}
  const page=document.createElement('canvas'),marksCv=document.createElement('canvas'),px=page.getContext('2d'),mx=marksCv.getContext('2d');
  const top=()=>dims.h-PH(),wide=()=>dims.w>dims.h*1.05,floor=()=>top()-PH()*.1;
  function fitMarks(){const w=Math.round(dims.w*dims.d),h=Math.round(dims.h*dims.d);if(marksCv.width===w&&marksCv.height===h)return;const old=document.createElement('canvas');old.width=marksCv.width;old.height=marksCv.height;if(marks&&old.width>1)old.getContext('2d').drawImage(marksCv,0,0);marksCv.width=w;marksCv.height=h;mx.setTransform(1,0,0,1,0,0);if(marks&&old.width>1)mx.drawImage(old,0,0,w,h);mx.setTransform(dims.d,0,0,dims.d,0,0)}
  function wipeRoad(L){fitMarks();if(!marks)return;mx.globalCompositeOperation='destination-out';mx.lineCap=mx.lineJoin='round';mx.lineWidth=tolL(L)*2.7;for(const s of L.strokes){mx.beginPath();s.forEach((q,i)=>{const p=toPxL(L,q);i?mx.lineTo(p[0],p[1]):mx.moveTo(p[0],p[1])});mx.stroke()}mx.globalCompositeOperation='source-over'}
  function bake(){fitMarks();const W=dims.w,H=dims.h,c=px,L0=lanes[0];page.width=Math.round(W*dims.d);page.height=Math.round(H*dims.d);c.setTransform(dims.d,0,0,dims.d,0,0);
    c.fillStyle=night?'#262b4d':'#fff9ea';c.fillRect(0,0,W,H);if(!night&&PGS.paper.naturalWidth)c.drawImage(PGS.paper,0,0,W,H);
    if(night)for(let i=0;i<70;i++)art.draw(c,A,'star',(i*397)%W,(i*131)%(top()*.8),6+(i%5)*4,{rot:i,alpha:.75});
    c.lineWidth=2.4;const gapY=35*L0.k,ruled=(y,a,dash)=>{c.globalAlpha=a;c.strokeStyle=wax(night?'#6d79c0':'#5b9bdc');c.setLineDash(dash||[]);c.beginPath();c.moveTo(0,y);for(let x=0;x<=W;x+=60)c.lineTo(x,y+Math.sin(x*.013+y)*1.3);c.stroke();c.setLineDash([])};
    if(gapY>12)for(let y=L0.oy%gapY;y<top();y+=gapY)ruled(y,.5);
    if(set==='low'&&mode==='trace')for(const[y,d]of [[0,0],[55,1],[110,0]]){c.lineWidth=4;ruled(L0.oy+y*L0.k,.95,d?[14,12]:null)}
    if(W>560){c.globalAlpha=.6;c.lineWidth=3;c.strokeStyle=wax('#ee5b78');c.beginPath();c.moveTo(W*.035,0);c.lineTo(W*.037,H);c.stroke()}c.globalAlpha=1;
    if(two&&mode==='trace'){c.setLineDash([18,16]);rubLine(c,W/2,6,W/2,top()-PH()*.5,6,'#8443c4');c.setLineDash([])}
    const gs=PH()/122;if(PGS.ground.naturalWidth)for(let x=0;x<W;x+=1600*gs)c.drawImage(PGS.ground,x,H-250*gs,1600*gs+1,250*gs);else{c.fillStyle='#a9a5bd';c.fillRect(0,top(),W,PH())}
    if(night){c.globalCompositeOperation='multiply';c.fillStyle='#8f97d6';c.fillRect(0,H-250*gs,W,250*gs);c.globalCompositeOperation='source-over'}
    /* the letter is a road: kerb, tarmac, white dashes */
    if(mode==='trace')for(const L of live()){const t=tolL(L);c.lineJoin='round';c.lineCap='round';const all=(w,col,flat,dash)=>{for(const s of L.strokes){c.beginPath();s.forEach((q,i)=>{const p=toPxL(L,q);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.setLineDash(dash||[]);c.lineWidth=w;if(flat){c.strokeStyle=flat;c.stroke()}c.strokeStyle=wax(col);c.stroke();c.setLineDash([])}};
      all(t*2.06,'#5d5878','#7f7a99');all(t*1.7,'#b4b0c8','#d3d0e0');all(Math.max(3,t*.13),'#ffffff',null,[t*.42,t*.5])}}

  /* ---------- doodle friends: they live on the page, wake up when poked, can be dragged about and put together ---------- */
  const EYES={apple:[[.3833,.5077,.0583,'#f2656b'],[.6,.5077,.0559,'#f2656b']],bear:[[.372,.3143,.056,'#b08360'],[.628,.3143,.0534,'#b08360']],cat:[[.2714,.3923,.05,'#ffa559'],[.4714,.3923,.0477,'#ffa559']],dog:[[.2759,.336,.0448,'#b08360'],[.4414,.336,.0481,'#b08360']],elephant:[[.1742,.352,.0419,'#a4b4d1'],[.3161,.352,.0412,'#a4b4d1']],fish:[[.2345,.4476,.0586,'#63a0e2']],grapes:[[.4417,.4714,.05,'#a879d2'],[.6083,.4714,.0531,'#a879d2']],horse:[[.34,.2071,.04,'#c89166']],icecream:[[.4095,.2267,.0524,'#fff2ce'],[.581,.2267,.0531,'#fff2ce']],juice:[[.4105,.7143,.0526,'#ffa559'],[.6211,.7143,.052,'#ffa559']],lion:[[.3517,.3241,.0448,'#ffd454'],[.531,.3241,.0456,'#ffd454']],moon:[[.3304,.4222,.0522,'#ffd454']],octopus:[[.3966,.3704,.0586,'#e77996'],[.6034,.3704,.0564,'#e77996']],pig:[[.2643,.3833,.0429,'#ffb1c5'],[.4786,.3833,.0418,'#ffb1c5']],queen:[[.4167,.3133,.0458,'#f8d4b2'],[.5833,.3133,.0439,'#f8d4b2']],rainbow:[[.7548,.8,.0226,'#fffaf0'],[.8323,.8,.0234,'#fffaf0'],[.1419,.8,.0226,'#fffaf0'],[.2194,.8,.0214,'#fffaf0']],sun:[[.4143,.4571,.05,'#ffd454'],[.5857,.4571,.0479,'#ffd454']],turtle:[[.8,.4571,.0367,'#8fcc7b'],[.8733,.4667,.0333,'#8fcc7b']],volcano:[[.4207,.7259,.0448,'#a47d6a'],[.5862,.7259,.0472,'#a47d6a']],whale:[[.2323,.5391,.0419,'#63a0e2']],yarn:[[.3259,.55,.0519,'#a879d2'],[.5185,.55,.0559,'#a879d2']],zebra:[[.3333,.2222,.04,'#fcf8f2']],bus:[[.7065,.3143,.029,'#bce6fc'],[.7903,.3143,.0303,'#bce6fc']],cow:[[.2379,.328,.0379,'#fdfaf3'],[.3759,.328,.0405,'#fdfaf3']],bee:[[.7407,.5545,.0519,'#ffd454']],fox:[[.269,.3538,.0448,'#ffa559'],[.4483,.3538,.0413,'#ffa559']],egg:[[.4091,.3231,.0545,'#fce8c8'],[.5909,.3231,.0582,'#fce8c8']],mum:[[.4292,.2903,.05,'#f6caa7'],[.5958,.2903,.0516,'#f6caa7']],dad:[[.4292,.2903,.05,'#f6caa7'],[.5958,.2903,.0464,'#f6caa7']],girl:[[.4292,.2903,.05,'#f6caa7'],[.5958,.2903,.0531,'#f6caa7']],boy:[[.4292,.2903,.05,'#bb8866'],[.5958,.2903,.0462,'#bb8866']],dragon:[[.2833,.2929,.0444,'#76c37b']],rocket:[[.4476,.4061,.0381,'#bce6fc'],[.5524,.4061,.0374,'#bce6fc']],cloud:[[.3926,.5765,.0444,'#e9f1fc'],[.5556,.5765,.0462,'#e9f1fc']],flower:[[.44,.2952,.04,'#ffd454'],[.56,.2952,.0424,'#ffd454']],snail:[[.7714,.2143,.0429,'#f3cd8c'],[.9143,.2429,.0429,'#f3cd8c']],bird:[[.67,.4118,.055,'#80c5ee']],kite:[[.4059,.2857,.0529,'#ff94b3'],[.5824,.2857,.0512,'#ff94b3']],spider:[[.4071,.4933,.0714,'#8b7dad'],[.5929,.4933,.0767,'#8b7dad']],car:[[.4048,.3935,.0714,'#cdeefc'],[.5952,.3935,.075,'#cdeefc']]};
  const SZ={house:1.7,tree:1.3,dragon:1.6,rocket:.95,kite:.72,cloud:1.25,sun:1.25,moon:1,mum:.95,dad:.95,girl:.9,boy:.9,cat:1.1,flower:.55,snail:.78,bird:.9,spider:.6,key:.95,rainbow:1.4,nose:.8,volcano:1.35,whale:1.4,elephant:1.45,horse:1.35,zebra:1.35,lion:1.3,icecream:.8,juice:.7,umbrella:1.1,xray:.85,bus:1.5,hat:.9},AIRY=new Set(['sun','moon','cloud','kite','bird','bee','rainbow','spider','star','whale']);
  const WHO=new Set(['mum','dad','girl','boy','dragon','cat','bear','dog','elephant','horse','lion','pig','queen','turtle','zebra','fox','cow','snail','octopus','fish','bird','bee','whale']),YUM=new Set(['apple','grapes','icecream','juice','egg']);
  let friends=[],look={x:300,y:200,t:-999};
  const U=()=>wide()?Math.min(top()*.31,dims.w*.12):Math.min(dims.w*.19,top()*.18);
  const mk=(n,x,y,o)=>({n,x,y,w:U()*(SZ[n]||1.1),air:AIRY.has(n),h:0,vh:0,vx:0,q:art.spring(.2,.8),t:Math.random()*600|0,rot:0,act:'',at:0,grow:1,happy:0,flip:false,...o});
  const hgt=o=>{const z=art.size(A,o.n);return o.w*o.grow*z[1]/z[0]},feet=o=>o.on?feet(o.on)-hgt(o.on)*.62:o.y-o.h,cx=o=>o.on?cx(o.on)+(o.dx||0):o.x;
  /* who is out today: a different crowd and different places every visit */
  function settle(){const W=dims.w,T=top(),f=floor(),air=(n,x,y)=>friends.push(mk(n,x*W,y*T)),gr=(n,x,dy=0)=>friends.push(mk(n,x*W,f+dy)),fam=shuffle(['mum','dad','girl','boy']);friends=[];
    if(wide()){air('sun',.082,.4);air('cloud',.225,.27);air(pick(['kite','bird','rocket']),.335,.42);if(Math.random()<.7)air('spider',.425,.3);gr('house',.085);gr(fam[0],.175,6);gr(fam[1],.238,10);gr(fam[2],.3,4);gr(pick(['cat','snail','cat']),.36,14);gr('flower',.128,14);gr('dragon',.69,8);gr(pick(['tree','volcano','tree']),.835);gr(pick(['snail','flower',fam[3]]),.765,14)}
    else{air('sun',.17,.17);air('cloud',.45,.11);gr('house',.13);gr(fam[0],.31,6);gr(fam[1],.45,8);gr('cat',.62,8);gr('dragon',.83,8)}
    if(Math.random()<.35)friends.find(o=>/mum|dad|girl/.test(o.n)).hat=1;shift()}
  /* keep clear of the letters (two children, narrow pages) */
  function shift(){const busy=mode==='trace'?live():[];for(const o of friends)o.sh=false;for(const o of friends){if(o.bx==null)o.bx=o.x;o.x=o.bx;o.w=U()*(SZ[o.n]||1.1);o.out=false;if(!o.air)o.y=Math.min(dims.h-PH()*.55,Math.max(floor(),o.y));if(o.back)continue;
      for(const L of busy){const c0=L.ox+50*L.k,r=(two?62:56)*L.k+o.w*.36;if((two||wide()&&!o.air)&&Math.abs(o.x-c0)<r&&feet(o)>L.oy-10)o.x=c0+(o.x<c0?-r:r);if(two){const H=helper(L);if(o.air&&Math.abs(o.x-H.x)<H.s*.5+o.w*.4&&feet(o)-hgt(o)<H.y+H.s*.7)o.out=true}}
      if(two&&(o.x<o.w*.4||o.x>dims.w-box().see-o.w*.2||friends.some(q=>q!==o&&!q.out&&q.sh&&q.air===o.air&&Math.abs(q.x-o.x)<(q.w+o.w)*.4)))o.out=true;o.sh=!o.out}}
  let lastDim=null,was=wide();function rescale(){if(was!==wide()&&!friends.some(o=>o.c||o.f||o.on)){was=wide();lastDim=[dims.w,dims.h];settle();return}was=wide();if(lastDim)for(const o of friends){o.x*=dims.w/lastDim[0];o.bx=o.x;o.y*=dims.h/lastDim[1];if(!o.air)o.y=Math.max(o.y,floor())}lastDim=[dims.w,dims.h];shift()}lastDim=[dims.w,dims.h];
  const fly=(n,name,x,y,sp=4,o={})=>{for(let i=0;i<(still?Math.ceil(n/3):n);i++)crumbs.add({key:A,name,x:x+rnd(-12,12),y,vx:rnd(-sp,sp)*.7,vy:-rnd(.3,1)*sp,g:.1,vr:rnd(-.1,.1),size:rnd(16,30),life:rnd(36,64),...o})};
  const seq=(...f)=>f.forEach(([p,d,w=0,t='triangle',to])=>tone(p,d,t,.15,w+.011,to));
  const NOISE={dog:()=>seq([320,.1,0,'sawtooth',180],[340,.12,.18,'sawtooth',170]),cat:()=>seq([620,.14,0,'triangle',900],[900,.3,.13,'triangle',470]),lion:()=>{tone(130,.8,'sawtooth',.25,.01,70);noise(.7,260,1,.18,.01,120)},pig:()=>noise(.2,500,3,.2,.01,300),elephant:()=>seq([420,.5,0,'sawtooth',700]),horse:()=>seq([900,.5,0,'triangle',420]),cow:()=>seq([190,.7,0,'sawtooth',120]),bee:()=>seq([230,.5,0,'sawtooth',260]),bird:()=>seq([1400,.08,0,'sine',1900],[1700,.1,.12,'sine',2200]),dragon:()=>{tone(180,.4,'sawtooth',.2,.01,90);noise(.5,900,1,.16,.05,300)},whale:()=>seq([300,.8,0,'sine',480]),bear:()=>seq([140,.4,0,'sawtooth',90]),rocket:()=>noise(1.1,300,1,.22,.01,2000),cloud:()=>noise(.8,2600,.6,.1,.01,1400),sun:()=>sparkle(),house:()=>{thud();g.later(thud,170)},snail:()=>squish(),spider:()=>boing()};
  const call=n=>(NOISE[n]||(()=>seq([rnd(500,700),.09],[rnd(700,950),.12,.1])))(),leap=(o,v=8)=>{if(!o.air&&!o.on&&o.h<3)o.vh=v;o.q.kick(.25)};
  function wake(n){const o=friends.find(q=>q.n===n);if(o)poke(o)}
  function poke(o,quiet){o.q.kick(.35);o.happy=60;const x=cx(o),y=feet(o),t=y-hgt(o);if(!quiet)call(o.n);if(o.c&&!quiet){const X=LETTERS.find(l=>l[0]===o.c);speak(SND[o.c]+' '+o.c+' is for '+X[1]+'!')}
    switch(o.n){
      case 'sun':o.act='spin';o.at=0;fly(10,'star',x,y-o.w*.5,6,{g:0});if(night){night=false;bake()}break;
      case 'moon':night=!night;bake();o.act='rock';o.at=0;fly(8,'star',x,y-o.w*.5,5,{g:0});break;
      case 'cloud':o.act='rain';o.at=0;break;
      case 'rocket':o.act='launch';o.at=0;o.x0=o.x;o.y0=o.y;break;
      case 'dragon':o.act='fire';o.at=0;break;
      case 'kite':case 'bird':case 'bee':o.act='loop';o.at=0;o.x0=o.x;o.y0=o.y;break;
      case 'spider':o.act='yoyo';o.at=0;break;
      case 'tree':for(let i=0;i<3;i++)crumbs.add({key:A,name:'apple',x:x+rnd(-.35,.35)*o.w,y:t+hgt(o)*.4,vy:0,vx:rnd(-.6,.6),g:.3,size:U()*.3,life:46});o.act='rock';o.at=0;break;
      case 'house':fly(6,'heart',x+o.w*.28,t+10,2,{g:-.03});if(friends.length<26&&Math.random()<.5){const p=friends.find(q=>q.inn);if(p)comeOut(p)}break;
      case 'volcano':o.act='rock';o.at=0;fly(12,'fire',x,t+hgt(o)*.2,8,{g:.2});noise(.7,200,1,.22,.01,700);break;
      case 'nose':o.act='rock';o.at=0;noise(.35,1800,.7,.22,.3,500);g.later(()=>{fly(16,'drop',x,y-hgt(o)*.2,8,{size:14});for(const q of friends)if(q!==o&&Math.hypot(cx(q)-x,feet(q)-y)<dims.w*.3){q.vx=(cx(q)<x?-1:1)*rnd(5,9);leap(q,7)}},300);break;
      case 'key':case 'xray':case 'umbrella':case 'yarn':o.act=o.n==='yarn'?'roll':'rock';o.at=0;o.dir=Math.random()<.5?-1:1;fly(4,'zap',x,t,3);break;
      case 'lion':case 'queen':leap(o);friends.forEach((q,i)=>q!==o&&g.later(()=>leap(q,rnd(5,9)),120+i*40));break;
      case 'bus':case 'hat':case 'egg':leap(o,10);fly(5,'star',x,t,4);break;
      case 'flower':o.act='rock';o.at=0;fly(5,'heart',x,t,3,{g:-.02});break;
      case 'whale':fly(12,'drop',x-o.w*.1,t,7,{size:16});break;
      default:leap(o,10);if(Math.random()<.4)o.flip=!o.flip;fly(3,WHO.has(o.n)?'heart':'star',x,t+8,3)}}
  function comeOut(p){p.inn=null;p.h=10;p.vh=9;p.vx=rnd(2,4);p.happy=60;fly(6,'star',p.x,p.y-30,5);boing()}
  /* two doodles put together */
  function meet(a,b){const two_=(p,q)=>a.n===p&&b.n===q?[a,b]:a.n===q&&b.n===p?[b,a]:null,one=(S,n)=>S.has(a.n)&&b.n===n?[a,b]:S.has(b.n)&&a.n===n?[b,a]:null;let r;const x=(cx(a)+cx(b))/2,y=Math.min(feet(a)-hgt(a),feet(b)-hgt(b));a.q.kick(.3);b.q.kick(.3);
    if(two_('sun','cloud')){sparkle();chime(6);const o=mk('rainbow',dims.w*.5,top()*.62);o.w=Math.min(dims.w*.8,top()*1.1);o.fade=420;o.back=true;friends.unshift(o);return}
    if(two_('sun','moon')){night=!night;bake();chime(5);fly(20,'star',x,y,8,{g:0});return}
    if(r=two_('cloud','flower')||two_('cloud','tree')){r[0].act='rain';r[0].at=0;NOISE.cloud();r[1].grow=Math.min(2,r[1].grow*1.25);r[1].q.kick(.5);chime(3);return}
    if(r=two_('cat','fish')||two_('cat','yarn')||two_('dog','cat')||two_('cat','bird')||two_('spider','bee')){const d=cx(r[1])<cx(r[0])?-1:1;r.forEach((o,i)=>{o.act='chase';o.at=i?0:-12;o.dir=d});call(r[0].n);return}
    if(r=two_('key','house')){seq([700,.06],[900,.08,.1],[1200,.2,.2]);r[1].happy=90;const n=pick(['pig','bear','dog','fox','turtle']);g.later(()=>{const o=mk(n,cx(r[1])+20,r[1].y+8);friends.push(o);comeOut(o);call(n)},500);return}
    if(r=two_('umbrella','cloud')){r[1].act='rain';r[1].at=0;fly(14,'drop',cx(r[0]),feet(r[0])-hgt(r[0]),6,{size:14});return}
    if(r=one(WHO,'umbrella')||one(WHO,'kite')){r[0].on=r[1];r[0].dx=0;r[1].act='float';r[1].at=0;r[1].x0=r[1].x;r[1].y0=r[1].y;r[1].rider=r[0];whoosh();return}
    if(r=one(WHO,'rocket')||one(WHO,'bus')){r[0].on=r[1];r[0].dx=0;call(r[0].n);r[1].act=r[1].n==='bus'?'drive':'launch';r[1].at=-20;r[1].dir=1;r[1].x0=r[1].x;r[1].y0=r[1].y;r[1].rider=r[0];return}
    if(r=one(WHO,'hat')){r[0].hat=1;r[1].gone=true;leap(r[0]);call(r[0].n);plink(1.4);return}
    if(r=one(WHO,'house')){r[0].inn=r[1];r[1].q.kick(.4);squish();g.later(()=>{if(r[0].inn)comeOut(r[0])},3500);return}
    if(a.n==='dragon'||b.n==='dragon'){const[d,o]=a.n==='dragon'?[a,b]:[b,a];d.flip=cx(o)>cx(d);d.act='fire';d.at=0;NOISE.dragon();g.later(()=>{fly(8,'puff',cx(o),feet(o)-hgt(o)*.6,4,{size:30});if(o.n==='icecream'){fly(14,'drop',cx(o),feet(o)-30,4);o.grow*=.7}else if(o.n==='egg'){o.gone=true;const c=mk('bird',cx(o),o.y-60);friends.push(c);fly(10,'star',cx(o),o.y-40,6);NOISE.bird()}else leap(o,13)},420);return}
    const f=YUM.has(a.n)&&WHO.has(b.n)?[b,a]:YUM.has(b.n)&&WHO.has(a.n)?[a,b]:null;if(f){f[1].eat=1;f[1].by=f[0];return}
    if(WHO.has(a.n)&&WHO.has(b.n)){call(a.n);g.later(()=>call(b.n),260);leap(a);leap(b,6);fly(8,'heart',x,y+20,4,{g:-.02});return}
    plink();fly(8,'star',x,y+20,5);poke(b,true)}

  function stepF(o){o.t++;o.q.step();if(o.happy>0)o.happy--;o.rot*=.86;if(o.fade!=null&&--o.fade<=0)o.gone=true;if(o.inn){o.x=o.inn.x;o.y=o.inn.y+4;return}if(o.f)return;
    if(o.on){if(o.on.gone||o.on.rider!==o){o.x=cx(o);o.on=null;o.h=Math.max(0,o.y-o.on_y||0)}return}
    if(o.eat){o.eat++;if(o.eat%15===0){noise(.07,1500,2,.16,.01,500);o.by.q.kick(.3);o.bite=(o.bite||0)+1;fly(4,'zap',o.x,feet(o)-20,3,{size:12})}if(o.eat>60){o.gone=true;o.by.happy=80;leap(o.by);fly(7,'heart',cx(o.by),feet(o.by)-hgt(o.by),4,{g:-.02});if(o.by.grow<1.5)o.by.grow*=1.08}return}
    if(o.vx){o.x+=o.vx;o.vx*=.94;if(Math.abs(o.vx)<.1)o.vx=0;if(o.x<30||o.x>dims.w-70)o.vx*=-1;o.x=Math.max(30,Math.min(dims.w-50,o.x))}
    if(!o.air&&(o.h>0||o.vh)){o.vh-=.6;o.h+=o.vh;if(o.h<=0){o.h=0;if(o.vh<-4){o.q.kick(.3);tone(170,.06,'sine',.12,0,90);o.vh=-o.vh*.35}else o.vh=0}}
    const t=++o.at,R=U();switch(o.act){
      case 'spin':o.spin=t*.12;if(t>52){o.act='';o.spin=0}break;case 'rock':o.rot=Math.sin(t*.25)*.24*(1-t/70);if(t>70)o.act='';break;
      case 'rain':if(t%2===0)crumbs.add({key:A,name:'drop',x:o.x+rnd(-.35,.35)*o.w,y:feet(o),vy:4,g:.2,size:13,life:40});if(t%20===0)for(const q of friends)if(/flower|tree/.test(q.n)&&Math.abs(q.x-o.x)<o.w){q.grow=Math.min(2,q.grow*1.06);q.q.kick(.12)}if(t>110)o.act='';break;
      case 'fire':if(t>12&&t<64&&t%3===0){const d=o.flip?1:-1;crumbs.add({key:A,name:'fire',x:o.x+d*o.w*.5,y:feet(o)-hgt(o)*.55,vx:d*rnd(4,7),vy:rnd(-1,1),g:-.03,size:16,grow:1.3,life:30})}o.rot=t<12?.12*(o.flip?-1:1):0;if(t>70)o.act='';break;
      case 'launch':{if(t<0)break;if(t<26){o.dxs=rnd(-2,2);break}const k=(t-26)/150,a=k*Math.PI*2;if(k<1){o.x=o.x0+Math.sin(a)*Math.min(dims.w*.26,o.x0>dims.w/2?o.x0*.4:9e9);o.y=o.y0-(1-Math.cos(a))*o.y0*.36;o.spin=Math.sin(a/2)>0?a:0;if(t%2===0)crumbs.add({key:A,name:t%4?'flame':'puff',x:o.x-Math.sin(a)*8,y:feet(o)-hgt(o)*(.5-.5*Math.cos(a)),vx:-Math.sin(a)*3,vy:Math.cos(a)*3,size:24,grow:.4,life:26})}else{o.x=o.x0;o.y=o.y0;o.act='';o.spin=0;o.dxs=0;o.q.kick(.4);thud();if(o.rider){const p=o.rider;o.rider=null;p.on=null;p.x=o.x+o.w*.8;p.y=floor()+8;p.h=Math.max(0,p.y-o.y);p.happy=80}}break}
      case 'float':{const k=t/210;o.x=o.x0+Math.sin(k*Math.PI*2)*dims.w*.1;o.y=o.y0-Math.sin(k*Math.PI)*top()*.45;o.rot=Math.sin(t*.06)*.16;if(k>=1){o.act='';const p=o.rider;o.rider=null;if(p){p.on=null;p.x=o.x+o.w*.7;p.y=floor()+8;p.h=Math.max(0,p.y-o.y);p.happy=80}}break}
      case 'drive':if(t<0)break;o.x+=o.dir*5;o.dxs=0;if(t%6===0)crumbs.add({key:A,name:'puff',x:o.x-o.dir*o.w*.5,y:feet(o)-10,vx:-o.dir,vy:-.5,size:16,grow:.5,life:26});if(o.x>dims.w-o.w*.6||o.x<o.w*.5)o.dir*=-1;if(t>190){o.act='';const p=o.rider;o.rider=null;if(p){p.on=null;p.x=o.x+o.w*.7;p.h=o.w*.4}}break;
      case 'loop':{const a=t/80*Math.PI*2;o.x=o.x0+Math.sin(a)*R*.8;o.y=o.y0-(1-Math.cos(a))*R*.4;o.rot=Math.sin(a)*.3;if(t>=80){o.x=o.x0;o.y=o.y0;o.act=''}break}
      case 'yoyo':o.drop=Math.sin(Math.min(1,t/120)*Math.PI)*top()*.32;if(t>120){o.act='';o.drop=0}break;
      case 'roll':case 'chase':{if(t<0)break;o.x+=o.dir*(o.act==='roll'?4:6);if(o.act==='roll')o.spin=(o.spin||0)+o.dir*.12;else if(!o.air)o.h=Math.abs(Math.sin(t*.3))*16;if(o.act==='chase')o.flip=o.dir>0&&!/bird|bee/.test(o.n);if(o.x<40||o.x>dims.w-80)o.dir*=-1;if(t>(o.act==='roll'?60:130)){o.act='';o.h=0;o.spin=0;if(WHO.has(o.n))fly(4,'heart',o.x,feet(o)-hgt(o),3,{g:-.02})}break}
      default:if(!still&&!o.air&&WHO.has(o.n)&&o.t%240===0&&Math.random()<.55)Math.random()<.25&&!o.c?o.flip=!o.flip:leap(o,rnd(4,7))}}
  /* a hand-drawn line never sits still: every picture is nudged a hair a few times a second */
  function drawF(o){if(o.out||o.inn)return;const x=cx(o)+(o.dxs||0),y=feet(o)+(o.drop||0)+(o.air&&!still?Math.sin(o.t*.03+o.w)*5:0),w=o.w*o.grow*(o.eat?1-(o.bite||0)*.24:1),h=hgt(o)*(w/(o.w*o.grow)),b=still?0:((o.t/11|0)*37+o.w)%3-1,k=o.f?1.1:1,dir=o.flip?-1:1;
    if(o.n==='spider'){ctx.strokeStyle=wax(night?'#cfd4ff':'#3b3350');ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,y-h*.8);ctx.stroke()}
    ctx.save();if(o.fade!=null)ctx.globalAlpha=Math.min(1,o.fade/60,(420-o.fade)/30);ctx.translate(x,y);ctx.rotate(o.rot+b*.012);if(o.spin){ctx.translate(0,-h/2);ctx.rotate(o.spin);ctx.translate(0,h/2)}ctx.scale(dir*k*(1+o.q.x+b*.007),k*(1-o.q.x-b*.007));art.draw(ctx,A,o.n,0,0,w,{ay:1});
    if(EYES[o.n]&&o.n!=='rainbow')eyes(EYES[o.n],w,h,x,y-h*.6,dir,o.happy>30&&WHO.has(o.n),(o.t+o.w|0)%200<7);
    if(o.hat){const E=EYES[o.n];if(E){const ex=E.reduce((s,e)=>s+e[0],0)/E.length;art.draw(ctx,A,'hat',(ex-.5)*w,(Math.min(...E.map(e=>e[1]))-1)*h-w*(/mum|dad|girl|boy/.test(o.n)?.16:.08),w*(/mum|dad|girl|boy|queen/.test(o.n)?.72:.42),{ay:1})}}ctx.restore()}
  function eyes(E,w,h,x,y,dir,shut,blink){const seen=frame-look.t<260,dx=seen?look.x-x:Math.sin(frame*.011+x)*200,dy=seen?look.y-y:Math.cos(frame*.017+x)*80,d=Math.hypot(dx,dy)||1,m=Math.min(1,d/70);ctx.lineCap='round';
    for(const[ex,ey,er,lid]of E){const X=(ex-.5)*w,Y=(ey-1)*h,r=er*w;ctx.strokeStyle='#3b3350';ctx.fillStyle='#3b3350';
      if(shut||blink){ctx.fillStyle=lid;ctx.beginPath();ctx.arc(X,Y,r*1.12,0,7);ctx.fill();ctx.lineWidth=Math.max(1.8,r*.34);ctx.beginPath();shut?ctx.arc(X,Y+r*.5,r*.85,Math.PI*1.1,Math.PI*1.9):ctx.arc(X,Y-r*.4,r*.85,.4,Math.PI-.4);ctx.stroke();continue}
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(X,Y,r*.86,0,7);ctx.fill();ctx.fillStyle='#3b3350';ctx.beginPath();ctx.arc(X+dx/d*m*r*.36*dir,Y+dy/d*m*r*.36,r*.5,0,7);ctx.fill()}}

  function drawParade(){const W=dims.w,H=dims.h,ph=PH(),y0=H-ph,n=members.length;if(!still)march+=.7;if(band>0)band--;ctx.textAlign='center';ctx.textBaseline='middle';
    const fit=(nm,px)=>{const z=art.size(A,nm);return px*Math.min(1,z[0]/z[1])},beat=still?0:Math.abs(Math.sin(frame*(band?.3:.1)));
    if(!n){art.draw(ctx,A,'drum',W/2-ph*.8,y0+ph*.62,ph*.86,{ay:1,sx:1+beat*.05,sy:1-beat*.05,rot:Math.sin(frame*.1)*.06});art.draw(ctx,A,'trumpet',W/2+ph*.6,y0+ph*(.56-beat*.08),ph*1.1,{ay:1,rot:-.08+Math.sin(frame*.1)*.08});if(band&&band%8===0)fly(1,'note',W/2+ph*1.2,y0,4,{g:-.02})}
    members.forEach((c,i)=>{const nm=PIC(LETTERS.find(l=>l[0]===c)[1]),x=memberX(i,n),j=jump[c]>0?Math.sin(jump[c]/40*Math.PI)*ph*.5:0;if(jump[c]>0)jump[c]--;const w=fit(nm,ph*1.06),z=art.size(A,nm),h=w*z[1]/z[0],step=still?0:Math.abs(Math.sin(frame*.18+i))*ph*.09;
      ctx.save();ctx.translate(x,y0+ph*.66-step-j);ctx.rotate(still?0:Math.sin(frame*.18+i)*.1);art.draw(ctx,A,nm,0,0,w,{ay:1});if(EYES[nm])eyes(EYES[nm],w,h,x,y0,1,j>4,(frame+i*31)%190<6);ctx.restore();
      ctx.fillStyle='#fffdf0';ctx.strokeStyle='#3b3350';ctx.lineWidth=5;ctx.lineJoin='round';ctx.font=`700 ${Math.round(ph*.36)}px ${FONT}`;ctx.strokeText(c,x,y0+ph*.8);ctx.fillText(c,x,y0+ph*.8)});
    if(cheerT>0)cheerT--;const tw=ph*.62;ctx.save();ctx.translate(W-tw*1.5,y0+ph*.5);ctx.scale(1+cheerT*.008,1+cheerT*.008);ctx.fillStyle='#fffdf0';ctx.strokeStyle=wax('#ee3b46');ctx.lineWidth=5;ctx.beginPath();ctx.rect(-tw*1.12,-ph*.34,tw*2.3,ph*.68);ctx.fill();ctx.stroke();art.draw(ctx,A,'itent',-tw*.5,0,tw);ctx.fillStyle='#3b3350';ctx.font=`700 ${Math.round(ph*.5)}px ${FONT}`;ctx.fillText(n,tw*.58,2);ctx.restore();
    for(let i=arrivals.length-1;i>=0;i--){const a=arrivals[i];a.t++;if(a.t<0)continue;const T=Math.min(1,a.t/50),k2=members.length+1,tx=memberX(Math.min(members.length,[...members,a.c].sort().indexOf(a.c)),k2),ty=y0+ph*.2,x=a.x+(tx-a.x)*T,y=a.y+(ty-a.y)*T-Math.sin(T*Math.PI)*H*.22;
      art.draw(ctx,A,a.e,x,y,fit(a.e,ph*(2.3-1.24*T)),{rot:Math.sin(T*12)*.2});if(a.t%4===0)fly(1,'star',x,y,2);if(T>=1){arrivals.splice(i,1);landed(a)}}}

  function dens(poly){const o=[];for(let i=1;i<poly.length;i++){const a=poly[i-1],b=poly[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/2));for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}o.push(poly[poly.length-1]);return o}
  function load(i,L=lanes[0],quiet){crowd=pick(COUNT);const n=SETS[set].length;L.idx=(i+n)%n;L.ch=SETS[set][L.idx];L.strokes=GL[L.ch].map(dens);L.si=0;L.p=0;L.done=false;L.celebrate=0;L.rid++;L.tracing=null;L.pop=0;L.cols=[];
    layout();wipeRoad(L);bake();if(!quiet)say(set==='abc'?`Let's trace ${L.ch}.`:set==='low'?`Let's trace little ${L.ch.toUpperCase()}.`:`Let's trace the number ${NUMW[+L.ch]}`);}
  const toPxL=(L,q)=>[L.ox+q[0]*L.k,L.oy+q[1]*L.k],tolL=L=>Math.max(16,L.k*(19-learn.level('motor.trace',4)*1.5));   /* wide path to start; narrows as tracing gets steady (levels 0 to 4) */
  const laneAt=x=>two&&x>=dims.w/2?lanes[1]:lanes[0];
  function startTrace(f){learn.played('trace','motor.trace');const L=laneAt(f.x);if(L.done)return false;const s=L.strokes[L.si],q=toPxL(L,s[L.p]);
    if(Math.hypot(f.x-q[0],f.y-q[1])<tolL(L)*1.7){L.tracing=f.id;L.cols[L.si]=ink();L.rev=0;noise(.18,240,1,.12,.01,520);return true}
    L.nudge=40;hint('Start at the green dot!');return false}
  function follow(f){const L=lanes.find(l=>l.tracing===f.id);if(!L||L.done)return;const s=L.strokes[L.si];let best=-1;
    for(let j=L.p;j<Math.min(s.length,L.p+24);j++){const q=toPxL(L,s[j]),d=Math.hypot(f.x-q[0],f.y-q[1]);if(d<tolL(L)&&j>=best){best=j}}
    if(best>L.p){if(((best/6)|0)!==((L.p/6)|0))tone(400+L.si*90+best*2,.05,'triangle',.06);L.p=best}
    else{const q=toPxL(L,s[L.p]);if(Math.hypot(f.x-q[0],f.y-q[1])>tolL(L)*3){L.tracing=null;L.nudge=30;L.slips=(L.slips||0)+1}}
    {const q=toPxL(L,s[L.p]);if(frame%3===0)crumbs.add({x:q[0]+rnd(-9,9),y:q[1]+rnd(-9,9),vx:rnd(-1,1),vy:rnd(-1.6,0),g:.08,size:rnd(4,9),life:36,color:tint(L.cols[L.si],L.si)});if(frame%9===0)crumbs.add({key:A,name:'puff',x:q[0]-L.hx*L.car*.6,y:q[1]-L.hy*L.car*.6,vx:-L.hx,vy:-L.hy-.3,size:18,grow:.5,life:26,alpha:.8})}
    if(L.p>=s.length-3)strokeDone(L)}
  function strokeDone(L){const s=L.strokes[L.si],e=toPxL(L,s[s.length-1]),r=cv.getBoundingClientRect();
    L.tracing=null;L.si++;L.p=0;chime(L.si+1);burst(r.left+e[0],r.top+e[1],18,[tint(L.cols[L.si-1],L.si-1),'#fff','#FFC83D'],5,'star');
    if(L.si>=L.strokes.length){L.done=true;finish(L)}else{hint(`Great! Now line ${L.si+1}.`,1600)}}
  function finish(L){L.celebrate=1;addStar();cheer();const r=cv.getBoundingClientRect();burst(r.left+L.ox+50*L.k,r.top+L.oy+70*L.k,70);burst(r.left+L.ox+50*L.k,r.top+L.oy+70*L.k,16,['#fff','#FFE27A'],3,'glow');
    if(set!=='num'){const U=L.ch.toUpperCase(),X=LETTERS.find(l=>l[0]===U);say(`${U}! ${SND[U]} ${U} is for ${X[1]}!`);joinParade(L,U);if(set==='low'&&L.idx===25)rewards.discover('trace.low','🔡','Traced every little letter from a to z')}else {say(`${NUMW[+L.ch]}! You traced ${NUMW[+L.ch]}!`)}
    friends.forEach((o,i)=>g.later(()=>o.vh=o.vh||rnd(5,9),i*60));
    learn.saw('trace',set!=='num'?'reading.letters':'math.count',L.ch);learn.tried('trace','motor.trace',(L.slips||0)<=1,L.ch);L.slips=0;
    const my=L.rid;g.later(()=>{if(g.alive&&L.done&&my===L.rid)load(L.idx+(two?2:1),L)},3800)}

  /* ---------- the crayon box stands at the right edge, tips out ---------- */
  const box=()=>{const T=top(),h=Math.min((T-8)/10,dims.w<560?37:47),w=h*2.75;return{h,w,y:(T-h*10)/2,see:w*.52}};
  const boxAt=(x,y)=>{const b=box(),i=Math.floor((y-b.y)/b.h);return x>dims.w-b.see-6&&i>=0&&i<10?i:-1};
  function drawBox(){const b=box();BOX.forEach(([n],i)=>{const on=i===hand,pop=on?b.see*.42:Math.sin(frame*.03+i)*1.5;art.draw(ctx,A,'c_'+n,dims.w+b.w/2-b.see-pop,b.y+b.h*(i+.5),b.w*(on?1.08:1),{rot:on?Math.sin(frame*.08)*.03:0})})}
  /* the picture beside the road, or a crowd to count */
  function helper(L){const k=L.k,W=dims.w,r=L.ox+110*k,edge=two&&!L.i?L.x0+L.w:W-box().see;if(wide()||two){const room=edge-r;return{x:r+room*.5,y:L.oy+(two?50:26)*k,s:Math.min(k*70,room*.72,two?120:999)}}return{x:W*.74,y:L.oy*.4,s:Math.min(W*.3,L.oy*.66)}}
  const COUNT=['apple','star','fish','flower','bird','heart','snail'];let crowd='apple';const hops=[];
  function spots(L){const n=+L.ch,H=helper(L),c=Math.min(H.s*.5,wide()?70:34),o=[];for(let i=0;i<n;i++){const col=i%3,row=i/3|0,rows=Math.ceil(n/3),inRow=Math.min(3,n-row*3);o.push([H.x+(col-(inRow-1)/2)*c*1.12,H.y+(row-(rows-1)/2)*c*1.12,c])}return o}
  /* a loose copy of a picture, held by the finger that pulled it out */
  function pull(n,c,f){const o=mk(n,f.x,f.y);o.c=c;o.y=f.y+hgt(o)/2;friends.push(o);if(friends.length>30){const i=friends.findIndex(q=>q.c&&!q.f);if(i>=0)friends.splice(i,1)}hold(o,f);f.data.moved=true;pop(1.2);return o}
  function hold(o,f){if(o.on){o.x=cx(o);o.y=feet(o);o.on.rider=null;o.on=null}o.f=f;o.act='';o.spin=0;o.dxs=0;o.vx=o.vh=0;const y=o.y-o.h;o.y=y;o.h=0;f.data.o=o;f.data.dx=o.x-f.x;f.data.dy=y-f.y;o.q.kick(.2)}
  const hitF=(x,y)=>{for(let i=friends.length-1;i>=0;i--){const o=friends[i];if(o.out||o.inn||o.back||o.f)continue;const w=o.w*o.grow*(o.n==='sun'?.36:.46),h=hgt(o);if(Math.abs(x-cx(o))<w&&y<feet(o)+8&&y>feet(o)-h*(o.n==='sun'?.86:1))return o}return null};
  fingers(cv,{down(f){look={x:f.x,y:f.y,t:frame};const c=boxAt(f.x,f.y);
      if(c>=0){if(c===9&&hand===9){mx.clearRect(0,0,dims.w,dims.h);if(marks)fly(16,'puff',dims.w/2,top()/2,9,{size:40});marks=0;whoosh()}hand=c;tone(420+c*50,.1,'triangle');crumbs.add({x:dims.w-box().see*1.4,y:f.y,vx:-2,vy:-1,g:.1,size:8,life:30,color:tint(ink())});return}
      if(mode==='trace'&&f.y<=dims.h-PH()){const L=laneAt(f.x),s=L.strokes[L.si],q=!L.done&&s&&toPxL(L,s[L.p]);if(q&&L.tracing==null&&Math.hypot(f.x-q[0],f.y-q[1])<tolL(L)*1.7&&startTrace(f))return}
      const o=hitF(f.x,f.y);if(o){hold(o,f);tone(rnd(420,560),.05,'triangle',.08);return}
      if(f.y>dims.h-PH()){f.data.par=memberAt(f.x);if(!f.data.par)paradeTap(f.x);return}
      if(mode==='trace'){for(const L of live()){const H=helper(L);if(set!=='num'&&Math.hypot(f.x-H.x,f.y-H.y)<H.s*.55){f.data.help=L;return}
          if(set==='num'){const i=spots(L).findIndex(p=>Math.hypot(p[0]-f.x,p[1]-f.y)<p[2]*.55);if(i>=0){hops[i]=30;tone(PENTA[i%10],.2,'triangle',.16);return}}}
        startTrace(f)}
      f.data.wax=hand;f.data.col=ink();f.data.n=0;stroke(f,f.x+.5,f.y)},
    move(f){look={x:f.x,y:f.y,t:frame};const far=Math.hypot(f.x-f.sx,f.y-f.sy)>9,o=f.data.o;if(far)f.data.moved=true;
      if(o){if(f.data.moved){o.x=f.x+f.data.dx;o.y=f.y+f.data.dy;o.rot=Math.max(-.4,Math.min(.4,f.vx*.03))}return}
      if(f.data.par&&f.sy-f.y>18){const X=LETTERS.find(l=>l[0]===f.data.par);pull(PIC(X[1]),f.data.par,f);f.data.par=null;return}
      if(f.data.help&&far){const L=f.data.help,X=LETTERS.find(l=>l[0]===L.ch.toUpperCase());f.data.help=null;pull(PIC(X[1]),X[0],f);return}
      if(f.data.wax!=null){stroke(f,f.x,f.y);return}
      follow(f)},
    up(f){const L=lanes.find(l=>l.tracing===f.id);if(L)L.tracing=null;const o=f.data.o;
      if(o){o.f=null;o.bx=null;if(!f.data.moved){if(!o.air){const y=Math.max(floor(),o.y);o.h=y-o.y;o.y=Math.min(y,dims.h-PH()*.4)}poke(o);return}
        /* dropped back on the road: a letter picture rejoins the parade */
        if(o.c&&f.y>dims.h-PH()*.8){o.gone=true;jump[o.c]=40;chime(2);return}
        if(!o.air){const y=Math.min(dims.h-PH()*.4,Math.max(floor(),o.y));o.h=y-o.y;o.y=y;o.vh=0}
        let best=null,bd=1e9;const mxx=o.x,my=feet(o)-hgt(o)/2;for(const q of friends)if(q!==o&&!q.out&&!q.back&&!q.on&&!q.inn&&!q.eat&&!q.gone){const d=Math.hypot(cx(q)-mxx,feet(q)-hgt(q)/2-my);if(d<(q.w*q.grow+o.w*o.grow)*.42&&d<bd){bd=d;best=q}}if(best)meet(o,best);else o.q.kick(.2);return}
      if(f.data.par)paradeTap(f.x);
      if(f.data.help){const X=LETTERS.find(l=>l[0]===f.data.help.ch.toUpperCase());f.data.help.pop=34;call(PIC(X[1]));speak(SND[X[0]]+' '+X[0]+' is for '+X[1]+'!');fly(5,'star',f.x,f.y-30,5)}}});
  /* free scribbling: this finger's own colour for the whole stroke; the rubber rubs marks out, never the letter or the friends */
  function stroke(f,x,y){const lx=f.data.lx??f.x,ly=f.data.ly??f.y;fitMarks();f.data.lx=x;f.data.ly=y;f.data.n++;if(f.data.wax===9){mx.globalCompositeOperation='destination-out';mx.lineCap='round';mx.lineWidth=40;mx.beginPath();mx.moveTo(lx,ly);mx.lineTo(x+.01,y);mx.stroke();mx.globalCompositeOperation='source-over';if(f.data.n%3===0)crumbs.add({x,y,vx:rnd(-1,1),vy:rnd(0,1),g:.12,size:rnd(4,8),life:34,color:'#ff9dbb'});return}
    marks++;const col=f.data.wax===8?PAINTS[(f.data.n/5|0)%7]:f.data.col;rubLine(mx,lx,ly,x,y,14,col);if(f.data.n%5===0){noise(.05,2600+rnd(-300,300),.8,.05,.01);crumbs.add({x,y,vx:rnd(-1,1),vy:rnd(-1,.5),g:.1,size:rnd(3,6),life:30,color:col})}}

  traceControls.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const L=lanes[0];
    if(b.dataset.set){set=b.dataset.set;stage.querySelectorAll('[data-set]').forEach(x=>x.classList.toggle('on',x===b));load(0);if(two)load(1,lanes[1],true)}
    if(b.id==='prev'){for(const l of live())load(l.idx-(two?2:1),l,l.i)}if(b.id==='next'){for(const l of live())load(l.idx+(two?2:1),l,l.i)}if(b.id==='again'){for(const l of live())load(l.idx,l,l.i)}
    if(b.id==='two'){two=!two;b.setAttribute('aria-pressed',String(two));b.classList.toggle('on',two);if(two){load(L.idx,L,true);load(L.idx+1,lanes[1],true);say('Two players! One letter each.')}else load(L.idx,L);shift()}
    tone(560,.08,'triangle')});
  function polyPath(L,pts,upto){ctx.beginPath();for(let i=0;i<=Math.min(upto,pts.length-1);i++){const q=toPxL(L,pts[i]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}}

  function paint(L,s,upto,col,w,i){const n=Math.min(upto,s.length-1);ctx.lineCap='round';ctx.lineJoin='round';
    const run=(a,b,c)=>{ctx.beginPath();for(let j=a;j<=b;j++){const q=toPxL(L,s[j]);j===a?ctx.moveTo(q[0],q[1]):ctx.lineTo(q[0],q[1])}ctx.lineWidth=w;ctx.globalAlpha=.5;ctx.strokeStyle=c;ctx.stroke();ctx.globalAlpha=1;ctx.strokeStyle=wax(c);ctx.stroke()};
    if(col==='rainbow'){for(let a=0,k=0;a<n;a+=12,k++)run(a,Math.min(n,a+12),PAINTS[(k+i)%7])}else run(0,n,col)}
  function drawLane(L){const k=L.k,tol=tolL(L),cxL=L.ox+50*k,cyL=L.oy+70*k;L.car=tol*1.5;
    const sc=L.celebrate?1+Math.sin(Math.min(L.celebrate,30)/30*Math.PI)*.1:1;if(L.celebrate)L.celebrate++;
    ctx.save();ctx.translate(cxL,cyL);ctx.scale(sc,sc);if(L.celebrate)ctx.rotate(Math.sin(L.celebrate*.25)*.06*Math.max(0,1-L.celebrate/60));ctx.translate(-cxL,-cyL);
    L.strokes.forEach((s,i)=>{if(i<L.si||L.done)paint(L,s,1e9,L.done&&L.celebrate>30&&(L.celebrate/16|0)%L.strokes.length===i&&L.celebrate<110?PAINTS[(L.celebrate/8|0)%7]:L.cols[i]||PAINTS[i%7],tol*1.42,i)});
    if(!L.done){const s=L.strokes[L.si];if(L.p>0)paint(L,s,L.p,L.cols[L.si]||PAINTS[L.si%7],tol*1.42,L.si);
      for(let j=L.p+16;j<s.length-8;j+=22){const a=toPxL(L,s[j]),b=toPxL(L,s[Math.min(s.length-1,j+3)]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),z=tol*(.34+.06*Math.sin(frame*.12-j*.1));ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(an);ctx.strokeStyle=wax('#1f8f3f');ctx.lineWidth=Math.max(4,tol*.17);ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-z*.5,-z);ctx.lineTo(z*.6,0);ctx.lineTo(-z*.5,z);ctx.stroke();ctx.restore()}
      const e=toPxL(L,s[s.length-1]);art.draw(ctx,A,'flag',e[0]+tol*.3,e[1]+tol*.5,tol*1.35,{ay:1,ax:.14,rot:Math.sin(frame*.07)*.06});
      /* the green dot, and the car waiting on it */
      const q=toPxL(L,s[L.p]),n=toPxL(L,s[Math.min(s.length-1,L.p+5)]),d=Math.hypot(n[0]-q[0],n[1]-q[1])||1;const hx=(n[0]-q[0])/d,hy=(n[1]-q[1])/d;L.hx=(L.hx||0)*.7+hx*.3;L.hy=(L.hy||0)*.7+hy*.3;const an=Math.atan2(L.hy,L.hx)+Math.PI/2,on=L.tracing!=null,pul=on?0:(Math.sin(frame*.12)*.5+.5)*(L.nudge?2:1);
      ctx.fillStyle='rgba(47,158,68,.32)';ctx.beginPath();ctx.arc(q[0],q[1],tol*(1.15+pul*.5),0,7);ctx.fill();if(!on){ctx.fillStyle='#2f9e44';ctx.beginPath();ctx.arc(q[0],q[1],tol*1.02,0,7);ctx.fill();ctx.fillStyle=wax('#5fcf74');ctx.fill()}
      const w=L.car*.86,z=art.size(A,'car'),h=w*z[1]/z[0],sh=on?Math.sin(frame*.9)*1.4:Math.sin(frame*.5)*.7;ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(an);ctx.translate(sh,0);ctx.scale(1+(on?Math.sin(frame*.5)*.03:0),1);art.draw(ctx,A,'car',0,0,w);ctx.translate(0,h/2);if(EYES.car){const ea=Math.atan2(look.y-q[1],look.x-q[0])-an,was=look;look={x:q[0]+Math.cos(on?-Math.PI/2:ea)*99,y:q[1]+Math.sin(on?-Math.PI/2:ea)*99,t:frame};eyes(EYES.car,w,h,q[0],q[1],1,false,frame%170<6);look=was}ctx.restore();
      if(L.strokes.length>1){ctx.font=`700 ${Math.round(tol*1.1)}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=6;ctx.lineJoin='round';ctx.strokeStyle=night?'#262b4d':'#fffaf0';const nx=q[0]-tol*1.65*(q[0]<cxL?1:-1),ny=Math.max(tol*.8,q[1]-tol*.7);ctx.strokeText(L.si+1,nx,ny);ctx.fillStyle=night?'#ffe27a':'#1f7a36';ctx.fillText(L.si+1,nx,ny)}}
    ctx.restore();
    /* the picture that starts with this letter, or as many things as the number says */
    const H=helper(L),X=set!=='num'?LETTERS.find(l=>l[0]===L.ch.toUpperCase()):null;ctx.textAlign='center';ctx.textBaseline='middle';if(L.pop>0)L.pop--;
    if(X){const nm=PIC(X[1]),z=art.size(A,nm),w=H.s*Math.min(1,z[0]/z[1]),h=w*z[1]/z[0],gone=L.done&&L.celebrate>50&&arrivals.some(a=>a.e===nm),b=still?0:((frame/11|0)*37)%3-1,hop=Math.abs(Math.sin((L.done?L.celebrate*.14:(L.pop||0)/34*Math.PI*2)))*H.s*.16;
      if(!gone){ctx.save();ctx.translate(H.x,H.y-hop);ctx.rotate(b*.014+Math.sin(frame*.03)*.03);art.draw(ctx,A,nm,0,0,w);ctx.translate(0,h/2);if(EYES[nm]&&nm!=='rainbow')eyes(EYES[nm],w,h,H.x,H.y,1,L.done||L.pop>0,frame%210<7);ctx.restore()}
      if(!two||L.w>420){const fs=Math.max(20,Math.min(k*21,H.s*.36)),t=X[1],y=H.y+H.s*.5+fs*.62;ctx.font=`700 ${Math.round(fs*1.12)}px ${FONT}`;const a=set==='low'?t[0].toLowerCase():t[0],w1=ctx.measureText(a).width,w2=ctx.measureText(t.slice(1)).width,x0=H.x-(w1+w2)/2;ctx.textAlign='left';ctx.lineWidth=7;ctx.lineJoin='round';ctx.strokeStyle=night?'#262b4d':'#fffaf0';ctx.strokeText(a+t.slice(1),x0,y);ctx.fillStyle='#d92536';if(night)ctx.fillStyle='#ff8a90';ctx.fillText(a,x0,y);ctx.fillStyle=night?'#fff3d0':'#3b3350';ctx.fillText(t.slice(1),x0+w1,y)}}
    else spots(L).forEach(([x,y,c],i)=>{if(hops[i]>0)hops[i]--;const z=art.size(A,crowd),hp=(hops[i]>0?Math.sin(hops[i]/30*Math.PI)*c*.5:0)+(L.done?Math.abs(Math.sin((frame+i*6)*.12))*c*.3:0);art.draw(ctx,A,crowd,x,y-hp,c*Math.min(1,z[0]/z[1]),{rot:Math.sin(frame*.04+i)*.08})});
    if(L.nudge>0)L.nudge--}
  function draw(){const W=dims.w,H=dims.h;ctx.setTransform(1,0,0,1,0,0);if(page.width>1)ctx.drawImage(page,0,0,cv.width,cv.height);else{ctx.fillStyle='#fff9ea';ctx.fillRect(0,0,cv.width,cv.height)}if(marks)ctx.drawImage(marksCv,0,0,cv.width,cv.height);ctx.setTransform(dims.d,0,0,dims.d,0,0);
    friends=friends.filter(o=>!o.gone);friends.forEach(stepF);const seen=friends.filter(o=>!(mode!=='trace'&&Math.abs(cx(o)-W/2)<cardW()/2+o.w*.3&&!o.f));
    /* friends stand behind the road, so nobody can hide the letter; only one in the hand comes in front */
    const lift=o=>o.air?feet(o)-1e4:o.y,put=o=>{drawF(o);friends.forEach(q=>q.on===o&&drawF(q))},free=seen.filter(o=>!o.on);for(const o of free)if(o.back)put(o);free.filter(o=>!o.back&&!o.f).sort((a,b)=>lift(a)-lift(b)).forEach(put);
    if(mode==='trace')for(const L of live())drawLane(L);free.filter(o=>o.f).forEach(put);
    drawParade();drawBox();crumbs.draw(ctx)}
  const cardW=()=>Math.min(760,dims.w-16);

  const fitUI=()=>{const el=stage.firstElementChild,r=stage.getBoundingClientRect();el.classList.toggle('tr-nar',r.width<700);el.classList.toggle('tr-low',r.width>=700&&r.height<400)};
  function resize(){fitUI();const nd=fitCanvas(cv);if(Math.abs(nd.w-dims.w)<2&&Math.abs(nd.h-dims.h)<2&&nd.d===dims.d)return;dims=nd;layout();rescale();bake()}
  const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  /* keyboard: hold Space to trace along the line, arrows change the letter */
  g.key(e=>{const L=lanes[0];if(mode!=='trace'){if(/^[a-z]$/i.test(e.key)){const b=[...play.querySelectorAll('[data-choice]')].find(x=>x.dataset.choice===e.key.toUpperCase());if(b){selectLetter(b.dataset.choice,b);return true}}return false}if(e.key==='ArrowRight'){load(L.idx+1);return true}if(e.key==='ArrowLeft'){load(L.idx-1);return true}
    if((e.key===' '||e.key==='Enter')&&!L.done){const s=L.strokes[L.si];L.p=Math.min(s.length-1,L.p+6);const q=toPxL(L,s[L.p]);if(!L.cols[L.si])L.cols[L.si]=ink();crumbs.add({x:q[0],y:q[1],vx:rnd(-1,1),vy:-1,g:.08,size:7,life:34,color:tint(L.cols[L.si],L.si)});tone(400+L.si*90+L.p*2,.05,'triangle',.06);
      if(L.p>=s.length-3)strokeDone(L);return true}
    if(/^[a-z0-9]$/i.test(e.key)){const c=set==='low'&&/[a-z]/i.test(e.key)?e.key.toLowerCase():e.key.toUpperCase(),inSet=SETS[set].indexOf(c);if(inSet<0){set=set!=='num'?'num':'abc';stage.querySelectorAll('[data-set]').forEach(x=>x.classList.toggle('on',x.dataset.set===set))}load(SETS[set].indexOf(c));return true}return false});
  load(0);settle();g.loop(()=>{frame++;draw()});
  g.hint=()=>{if(mode!=='trace')return play.querySelector('[data-choice]');const L=lanes[0];if(L.done)return null;const r=cv.getBoundingClientRect(),s=L.strokes[L.si],a=toPxL(L,s[L.p]),b=toPxL(L,s[Math.min(s.length-1,L.p+40)]);return{from:{x:r.left+a[0],y:r.top+a[1]},to:{x:r.left+b[0],y:r.top+b[1]}}};
  GAMES.trace._debug={get state(){const L=lanes[0];return{ch:L.ch,si:L.si,p:L.p,done:L.done,n:L.strokes.map(s=>s.length)}},toPx:q=>toPxL(lanes[0],q),get strokes(){return lanes[0].strokes},get literacy(){return {mode,goal,successes,solved,tries,wordRound}},tol:()=>tolL(lanes[0]),SETS,lanes,get two(){return two},get parade(){return members.slice()},get arrivals(){return arrivals.length},get friends(){return friends},get marks(){return marks},get night(){return night}};
}});
