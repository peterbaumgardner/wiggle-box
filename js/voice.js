/* Voice: every spoken word in the app goes through voice.speak(text).

   Lines are recorded clips (audio/voice/, listed in audio/voice/clips.js), all in one voice. A line is split into
   sentences, one clip each, played back to back with a natural pause. A line whose first sentence isn't recorded is not
   spoken: the device's robot voice never mixes in (it is only used when the app has no clips at all).

   One line at a time, on time or not at all. Games ask freely; this file decides:
   - a line plays at once if nobody is talking. Otherwise it waits for the current SENTENCE to end (the rest of that line is
     let go, so nobody is chopped mid-word) and only if that is soon: a name ("Red!") waits 0.7 s, a reaction 1.5 s, a goal
     or question 6 s. A line that would land later than that is dropped, because its moment has passed.
   - only the newest reaction and the newest goal wait; older ones are replaced, so lines never pile up.
   - a line that just played, or that the current line already covers, is skipped.
   Options: now:true   the child asked for exactly this (a "read it again" button, the letter under a finger): it starts
                       right away and the old line fades out in 60 ms.
            soft:true  words that echo the screen (a hint bubble, a win label): only if the game says nothing itself.
            goal:true  what to do next; a line that ends in "?" counts as one anyway.
            onstart(t) called when the sound starts, t = [[from, to], ...] in ms from now, one pair per sentence, so a game
                       can light things up exactly while they are named.

   Clips for a game are fetched when it opens (voice.prime) and kept by the service worker (sw.js, cache "wbvoice-1");
   voice.warm() quietly fetches the rest so they work offline later. Respects the sound button (soundOn).
   Measure any change here with tools/voice-timing. */
const voice=(()=>{
  const DIR='audio/voice/',clips=typeof VOICE_CLIPS==='object'&&VOICE_CLIPS?VOICE_CLIPS:{},sets=typeof VOICE_SETS==='object'&&VOICE_SETS?VOICE_SETS:{};
  const sentences=t=>String(t).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().split(/(?<=[.!?])\s+(?=\S)/).map(s=>s.trim()).filter(s=>/[a-z0-9]/i.test(s));
  const keyOf=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim().replace(/colour/g,'color').replace(/favourite/g,'favorite');
  const parts=t=>sentences(t).map(s=>({s,id:clips[keyOf(s)]}));

  /* ---------- clips: the small files wait in memory for the open game, and are decoded when used ---------- */
  const files=new Map(),bufs=new Map();
  function file(id){let p=files.get(id);if(!p){p=fetch(DIR+id+'.mp3').then(r=>{if(!r.ok)throw new Error('clip '+r.status);return r.arrayBuffer()});
      p.catch(()=>files.delete(id));files.set(id,p);if(files.size>1500)files.delete(files.keys().next().value)}return p}
  function load(id){let p=bufs.get(id);if(p){bufs.delete(id);bufs.set(id,p);return p}
    p=file(id).then(b=>new Promise((res,rej)=>audio().decodeAudioData(b.slice?b.slice(0):b,res,rej)));p.catch(()=>bufs.delete(id));bufs.set(id,p);
    if(bufs.size>60)bufs.delete(bufs.keys().next().value);return p}
  /* fetch what a game may say, a few at a time, as soon as its tile is tapped; the first lines of the list come first */
  let primeRun=0;
  function prime(name){const list=(sets[name]||[]).slice(0,700),my=++primeRun;let i=0;
    const more=()=>{if(my!==primeRun)return;while(i<list.length&&files.has(list[i]))i++;if(i<list.length)file(list[i++]).then(more,()=>{})};
    for(let k=0;k<8;k++)more()}

  /* ---------- the one speaker ---------- */
  const GAP=.32,END={'!':.26,'?':.34,'.':.34};                  /* silence between lines, and after a sentence */
  const WAIT={name:.7,line:1.5,goal:6};
  let cur=null,next=null,goal=null,timer=0,lastEnd=-9,lastAsk=-9;const said=new Map();
  const T=()=>audio().currentTime,guess=s=>.3+s.length*.062;    /* seconds, before the clip is there to be measured */
  const kindOf=(t,p,o)=>o.goal||/\?\W*$/.test(t)?'goal':p.length===1&&p[0].s.split(' ').length<=3?'name':'line';

  function speak(text,opts={}){if(typeof soundOn!=='undefined'&&!soundOn||!text)return;const a=typeof audio==='function'&&audio();if(!a)return;
    let p=parts(text);const gapAt=p.findIndex(x=>!x.id);if(gapAt===0||!p.length){if(!Object.keys(clips).length)device(text);return}
    if(gapAt>0)p=p.slice(0,gapAt);
    const now=T(),key=p.map(x=>x.id).join(),r={text:String(text),key,p,o:opts,kind:kindOf(String(text),p,opts),at:now};
    if(opts.soft){if(now-lastAsk<.7)return;r.soft=setTimeout(()=>{if(lastAsk<=r.at)ask(r)},160);return}
    lastAsk=now;ask(r)}
  const covers=(q,r)=>q&&r.p.every(x=>q.p.some(y=>y.id===x.id));
  function ask(r){const now=T();
    if(r.o.now){if(cur&&cur.key===r.key&&(cur.start==null||now-cur.start<.4))return;next=null;fade();play(r);return}
    if(covers(cur,r)||covers(next,r)||goal&&goal.key===r.key)return;
    const again=said.get(r.key);if(again!=null&&now-again<(r.kind==='name'?2.5:r.kind==='goal'?8:5))return;
    r.until=r.at+WAIT[r.kind];
    if(!cur){if(now>=lastEnd+GAP-.05){play(r);return}}
    else if(r.kind!=='goal'||cur.end-now>WAIT.goal-1){
      /* let the current sentence finish, then give way; if even that is too long, this line has missed its moment */
      const q=cur.start==null?null:cur.p.find(x=>x.to>now),cutAt=q?q.to:cur.start==null?cur.p[0].to:cur.end;
      if(cutAt+GAP>r.until+.3)return;
      if(cur.start!=null&&cutAt<cur.end-.05){for(const x of cur.p)if(x.from>=cutAt-.01&&x.src){try{x.src.stop()}catch(e){}x.src=null}cur.p=cur.p.filter(x=>x.from<cutAt-.01);cur.end=cutAt}}
    if(r.kind==='goal')goal=r;else next=r;arm()}

  function play(r){const a=audio(),now=T();cur=r;r.start=null;let t=now;for(const x of r.p){x.from=t;t=x.to=t+guess(x.s)}r.end=t;
    const late=r.o.now?1.5:WAIT[r.kind]+.4,give=setTimeout(()=>{if(cur===r&&r.start==null){cur=null;arm()}},late*1000);
    const awake=a.state==='running'?Promise.resolve():Promise.resolve(a.resume()).catch(()=>{});
    Promise.all([awake,...r.p.map(x=>load(x.id))]).then(([,...list])=>{clearTimeout(give);if(cur!==r)return;
      const g=r.out=a.createGain();g.gain.value=1;g.connect(a.destination);let t=T()+.02;const t0=t;r.start=t;
      r.p.forEach((x,i)=>{const s=x.src=a.createBufferSource();s.buffer=list[i];s.connect(g);s.start(t);x.from=t;x.to=t+list[i].duration;t=x.to+(END[x.s.slice(-1)]||.22)});
      r.end=r.p[r.p.length-1].to;if(r.o.onstart)try{r.o.onstart(r.p.map(x=>[(x.from-t0)*1000,(x.to-t0)*1000]))}catch(e){}arm()})
      .catch(()=>{clearTimeout(give);if(cur===r){cur=null;arm()}});}
  /* one timer looks after the end of a line and whoever waits for it */
  function arm(){clearTimeout(timer);const now=T();
    if(cur){if(cur.start==null)return;if(now<cur.end-.01){timer=setTimeout(arm,Math.max(15,(cur.end-now)*1000));return}done()}
    const wait=lastEnd+GAP-now;if((next||goal)&&wait>.02){timer=setTimeout(arm,wait*1000);return}
    let r=next;next=null;if(r&&now>r.until+.3)r=null;if(!r){r=goal;goal=null;if(r&&now>r.until+.3)r=null}
    if(r)play(r)}
  function done(){lastEnd=cur.end;said.set(cur.key,cur.end);if(said.size>60)said.delete(said.keys().next().value);cur=null}
  function fade(){if(!cur)return;const now=T();if(cur.start!=null&&cur.end>now){try{cur.out.gain.setValueAtTime(1,now);cur.out.gain.linearRampToValueAtTime(0,now+.06)}catch(e){}
      for(const x of cur.p)if(x.src)try{x.src.stop(now+.07)}catch(e){}}lastEnd=now;cur=null}
  function stop(){clearTimeout(timer);next=goal=null;if(cur)fade();lastAsk=-9;said.clear();try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
  function busy(){return !!(cur||next||goal)}

  /* the device's own voice, only for an app without any clips */
  function device(text){try{const s=window.speechSynthesis,u=new SpeechSynthesisUtterance(sentences(text).join(' '));u.lang='en-US';u.rate=.92;s.cancel();s.speak(u)}catch(e){}}

  /* fetch every clip once, slowly, so the service worker keeps them for offline play; clips of an older recording are cleared out */
  function warm(){const sw=navigator.serviceWorker;if(!sw||!sw.controller||!navigator.onLine||navigator.connection&&navigator.connection.saveData)return;
    const all=[...new Set(Object.values(clips))],mark='wb-voice-warm',ver=all.length+':'+(all[0]||'');try{if(localStorage.getItem(mark)===ver)return}catch(e){}
    const tidy=()=>caches.open('wbvoice-1').then(c=>c.keys().then(ks=>{const keep=new Set(all);for(const k of ks){const m=k.url.match(/(\w+)\.mp3$/);if(m&&!keep.has(m[1]))c.delete(k)}})).catch(()=>{});
    let i=0;const step=()=>{if(i>=all.length){tidy();try{localStorage.setItem(mark,ver)}catch(e){}return}if(!navigator.onLine)return;
      const batch=all.slice(i,i+6);i+=6;Promise.all(batch.map(id=>fetch(DIR+id+'.mp3').catch(()=>{}))).then(()=>setTimeout(step,250))};
    setTimeout(step,8000)}
  addEventListener('load',()=>{prime('home');warm()});

  return{speak,stop,busy,prime,has:t=>{const p=parts(t);return p.length>0&&p.every(x=>x.id)},sentences,keyOf,warm,get count(){return Object.keys(clips).length}};
})();
