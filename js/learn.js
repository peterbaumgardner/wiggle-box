/* The learning layer: what each child practised, how hard the next challenge should be, spoken words and "Talk about
   it" questions. Every game can use it; see docs/LEARNING_FRAMEWORK.md (section 7) for the calls and the skill ids.

   Privacy: everything stays in this browser's localStorage on this device (key wb-learn-v1 for the guest and the
   settings, wb-learn-v1:<player id> for each player, see js/players.js). No accounts, no audio, nothing sent anywhere. A grown-up can see it, export it or wipe it in the grown-ups view (js/grownups.js). */
const learn=(()=>{
  const KEY='wb-learn-v1',MAXLOG=3000,TALK_GAP=90000;
  /* friendly names for the grown-ups view; games may use other ids in the same areas, which show as they are */
  const AREAS=[['motor','✋','Hands and eyes'],['reading','🔤','Reading'],['talk','💬','Talking'],['math','🔢','Maths'],
    ['create','🎨','Creative thinking'],['think','🧠','Critical thinking']];
  const NAMES={'motor.tap':'tapping','motor.drag':'dragging','motor.trace':'tracing','motor.precision':'careful control','motor.twohand':'two hands',
    'motor.timing':'timing','reading.letters':'letters','reading.sounds':'letter sounds','reading.words':'words','reading.spelling':'spelling',
    'reading.sentences':'sentences','talk.vocab':'new words','talk.describe':'describing','talk.narrate':'telling what happened','talk.explain':'explaining why',
    'math.count':'counting','math.compare':'more and less','math.numberline':'number line','math.add':'adding','math.shapes':'shapes','math.spatial':'space and turning',
    'math.patterns':'patterns','math.measure':'measuring','math.place':'place value','math.multiply':'times','math.fractions':'fractions','math.geometry':'geometry',
    'math.algebra':'algebra','math.probability':'chance','math.graphs':'graphs','create.make':'making','create.remix':'mixing and remixing',
    'create.pretend':'pretending','create.music':'music','create.design':'designing','think.sort':'sorting','think.predict':'predicting','think.cause':'cause and effect',
    'think.plan':'planning','think.debug':'fixing mistakes','think.evidence':'testing ideas','think.memory':'remembering'};
  const blank=()=>({v:1,skills:{},log:[],variants:{},settings:{voice:true,talk:true}});
  const load=key=>{try{const s=JSON.parse(localStorage.getItem(key)||'null');if(s&&s.v===1)return{...blank(),...s,settings:{...blank().settings,...s.settings}}}catch(e){}return blank()};
  /* base: this device's settings and research variants, and the guest's practice (no players set up).
     act: whose practice is recorded now: the guest, one player, or several players playing together (js/players.js). */
  const base=load(KEY);
  /* Spoken words used to start off; with the recorded voice they start on. Devices that never chose get it once. */
  if(!base.settings.voiceChosen){base.settings.voice=true;base.settings.voiceChosen=true;try{localStorage.setItem(KEY,JSON.stringify(base))}catch(e){}}
  let act=[{key:KEY,d:base,start:0}];

  /* saving is batched: at most once a second, and when the page is hidden or closed */
  let saveT=0;const dirty=new Set();
  function write(key,d){try{localStorage.setItem(key,JSON.stringify(d))}catch(e){
      /* storage full: keep the totals, drop the older half of the event log */
      d.log=d.log.slice(-MAXLOG/2);try{localStorage.setItem(key,JSON.stringify(d))}catch(e2){}}}
  function flush(){clearTimeout(saveT);saveT=0;for(const key of dirty){const a=key===KEY?{d:base}:act.find(x=>x.key===key);if(a)write(key,a.d)}dirty.clear()}
  const save=(key=KEY)=>{dirty.add(key);if(!saveT)saveT=setTimeout(flush,1000)};
  addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveT)flush()});

  /* switch whose practice is recorded: [{key, start}] (start = the level a new skill begins at), or [] for the guest */
  function use(list){flush();act=list.length?list.map(x=>({key:x.key,start:x.start||0,d:x.key===KEY?base:load(x.key)})):[{key:KEY,d:base,start:0}]}
  /* the first player takes over the guest's practice record */
  function moveGuest(key){flush();write(key,{...blank(),skills:base.skills,log:base.log,settings:{}});base.skills={};base.log=[];write(KEY,base)}
  /* a player's record for the grown-ups view, whether or not they are playing now */
  const dataFor=key=>(act.find(a=>a.key===key)||{}).d||(key===KEY?base:load(key));

  const rec=(a,k)=>a.d.skills[k]||(a.d.skills[k]={seen:0,tries:0,ok:0,run:0,level:a.start,last:0});
  const note=(a,game,skill,kind,ok,detail)=>{const log=a.d.log;log.push([Date.now(),game,skill,kind,ok,detail==null?null:String(detail).slice(0,60)]);
    if(log.length>MAXLOG)log.splice(0,log.length-MAXLOG);save(a.key)};
  const reward=(game,skill,kind,ok)=>{if(typeof rewards!=='undefined')try{rewards.learned(game,skill,kind,ok)}catch(e){console.warn('rewards',e)}};

  /* the child met something: heard a word, saw a count, watched a cause and its effect */
  function saw(game,skill,detail){for(const a of act){const r=rec(a,skill);r.seen++;r.last=Date.now();note(a,game,skill,'saw',null,detail)}reward(game,skill,'saw',null)}
  /* open play (throwing, pouring, painting): counts as meeting the skill, at most once every 6 seconds per skill */
  const lastPlay=new Map();
  function played(game,skill,detail){const k=game+'|'+skill,now=Date.now();if(now-(lastPlay.get(k)||0)<6000)return;lastPlay.set(k,now);saw(game,skill,detail)}
  /* the child tried something that can work or not. Difficulty moves like a staircase: up a level after three
     successes in a row, down after two misses in a row, so it settles where the child succeeds most of the time. */
  function tried(game,skill,ok,detail){for(const a of act){const r=rec(a,skill);r.tries++;if(ok)r.ok++;r.last=Date.now();
    if(ok){r.run=r.run>0?r.run+1:1;if(r.run>=3){r.level=Math.min(50,r.level+1);r.run=0}}
    else{r.run=r.run<0?r.run-1:-1;if(r.run<=-2){r.level=Math.max(0,r.level-1);r.run=0}}
    note(a,game,skill,'try',!!ok,detail)}reward(game,skill,'try',!!ok)}
  /* how hard the next challenge should be for this skill: 0 = easiest, never above max. Children playing together
     get the easier of their levels, so the youngest can join in. */
  function level(skill,max=50){let lv=Infinity;for(const a of act){const r=a.d.skills[skill];lv=Math.min(lv,r?Math.min(r.level,max):Math.min(a.start,max))}return lv===Infinity?0:lv}

  /* spoken words (js/voice.js), on unless a grown-up switched them off, and only with sound on */
  function say(text,opts){if(!base.settings.voice||!soundOn||!text)return;voice.speak(text,opts)}

  /* "Talk about it": one open question for the people around the screen. Never graded, never blocking, at most one
     every 90 seconds. It never takes a touch (taps go straight through to the game) and fades after 10 seconds.
     opts.at: 'bottom' (default) or 'top', for games whose own controls are along the bottom. */
  let lastTalk=0;
  function talk(game,question,opts={}){if(!base.settings.talk||!question)return false;const now=Date.now();if(now-lastTalk<TALK_GAP)return false;
    const stage=document.getElementById('stage');if(!stage||stage.closest('[hidden]'))return false;lastTalk=now;
    stage.querySelector('.talk-card')?.remove();
    const el=document.createElement('div');el.className='talk-card'+(opts.at==='top'?' talk-top':'');el.setAttribute('role','status');
    el.innerHTML=`<span class="talk-i" aria-hidden="true">💬</span><span class="talk-q"><small>Talk about it</small>${question}</span>`;
    stage.appendChild(el);setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),400)},10000);
    say(question,{goal:true});for(const a of act)note(a,game,'talk.explain','talk',null,question);return true}

  /* research: a stable choice for this device (each device keeps the option it got first) */
  function variant(name,options){if(!(name in base.variants)){base.variants[name]=options[Math.floor(Math.random()*options.length)];save()}return base.variants[name]}

  function summary(data=act[0].d){return AREAS.map(([id,icon,name])=>{const skills=Object.entries(data.skills).filter(([k])=>k.split('.')[0]===id)
      .map(([k,r])=>({id:k,name:NAMES[k]||k.split('.')[1],seen:r.seen,tries:r.tries,ok:r.ok,level:r.level,last:r.last})).sort((a,b)=>(b.seen+b.tries)-(a.seen+a.tries));
    return{id,icon,name,total:skills.reduce((n,s)=>n+s.seen+s.tries,0),skills}})}
  function exportFile(key=act[0].key){flush();const data=dataFor(key);const blob=new Blob([JSON.stringify({app:'wiggle-box',format:1,exported:new Date().toISOString(),
      settings:base.settings,variants:base.variants,skills:data.skills,log:{columns:['time','game','skill','kind','ok','detail'],rows:data.log}},null,1)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='wiggle-box-learning-'+new Date().toISOString().slice(0,10)+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
  function reset(key=act[0].key){flush();const d=dataFor(key);d.skills={};d.log=[];if(key===KEY)d.variants={};write(key,d)}
  function set(name,value){base.settings[name]=value;if(name==='voice'){base.settings.voiceChosen=true;if(!value)voice.stop()}save()}

  if(typeof players!=='undefined')use(players.learnList());
  /* how far a game has got for the children playing (furthest level reached), so a game can pick up where they left off.
     Children together get the lowest, so nobody skips levels they haven't seen. spot(game) reads, spot(game,n) records. */
  function spot(game,n){if(n==null){let m=Infinity;for(const a of act)m=Math.min(m,(a.d.spot||{})[game]||0);return m===Infinity?0:m}
    for(const a of act){const s=a.d.spot||(a.d.spot={});if(n>(s[game]||0)){s[game]=n;save(a.key)}}}
  /* things each child has done once, kept between visits (first solve of a level, first right guess of an experiment), so a
     star for a first time is really once. Set-like: has(id) is true when every child playing has done it; add(id) marks it
     for all of them. */
  function firsts(name){const ids=a=>(a.d.firsts||(a.d.firsts={}))[name]||(a.d.firsts[name]=[]);
    return{has:id=>act.every(a=>ids(a).includes(String(id))),add:id=>{for(const a of act){const l=ids(a);if(!l.includes(String(id))){l.push(String(id));if(l.length>400)l.shift();save(a.key)}}}}}
  /* say a line with one number in it: learn.sayN('It has {n} points!', 7). Numbers 0 to 20 are said as words, and
     tools/voice-lines.mjs records the line for each of them, so the warm voice reads the whole sentence. */
  const W20=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
  /* 21 to 100 as words too (twenty-one ... one hundred): tools/voice-lines.mjs records them for the games whose numbers
     go that high (Number Forge, Prime Garden, Puzzle Box, Math Art) */
  const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const numWord=n=>!Number.isInteger(n)||n<0||n>100?String(n):n<=20?W20[n]:n===100?'one hundred':TENS[Math.floor(n/10)]+(n%10?'-'+W20[n%10]:'');
  function sayN(t,n,opts){const s=String(t).replace('{n}',numWord(n)).replace(/(^|[.!?]\s+)([a-z])/g,(m,a,b)=>a+b.toUpperCase());say(s,opts);return s}
  /* a number as a sentence of its own ("Twenty-three!"): one clip per number, 0 to 100, shared by every game. Put it beside a
     fixed sentence (`Can you make this number? ${learn.num(23)}`) instead of recording that sentence for every number. */
  const num=n=>numWord(n).replace(/^./,c=>c.toUpperCase())+'!';
  return{num,saw,played,tried,level,spot,firsts,numWord,sayN,say,talk,variant,summary,export:exportFile,reset,set,flush,use,moveGuest,dataFor,AREAS,NAMES,
    get settings(){return{...base.settings}},get data(){return act[0].d},get key(){return act[0].key}};
})();
