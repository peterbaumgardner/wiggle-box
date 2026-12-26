/* Voice: every spoken word in the app goes through voice.speak(text).

   Most lines are recorded clips (audio/voice/, listed in audio/voice/clips.js) in one warm, clear voice: Kokoro-82M
   (af_heart, Apache 2.0), made by tools/make-voice.py from the list in tools/voice-lines.mjs. A line is split into
   sentences; the recorded ones play back to back and an unrecorded sentence (a child's name, a rare combination) is left
   out. A short line with nothing recorded uses the device's best built-in voice, so the two voices never mix inside one line.

   Clips are fetched when first needed and kept by the service worker (sw.js, cache "wbvoice-1"); voice.warm() quietly
   fetches the rest in the background so they work offline later. Respects the sound button (soundOn). */
const voice=(()=>{
  const DIR='audio/voice/',clips=typeof VOICE_CLIPS==='object'&&VOICE_CLIPS?VOICE_CLIPS:{};
  const sentences=t=>String(t).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().split(/(?<=[.!?])\s+(?=\S)/).map(s=>s.trim()).filter(s=>/[a-z0-9]/i.test(s));
  const keyOf=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
  const idsFor=t=>{const ids=sentences(t).map(s=>clips[keyOf(s)]);return ids.length&&ids.every(Boolean)?ids:null};

  const bufs=new Map();let gen=0,playing=[],out=null,until=0;
  function load(id){let p=bufs.get(id);if(!p){p=fetch(DIR+id+'.mp3').then(r=>{if(!r.ok)throw new Error('clip '+r.status);return r.arrayBuffer()})
      .then(b=>new Promise((res,rej)=>audio().decodeAudioData(b,res,rej)));p.catch(()=>bufs.delete(id));bufs.set(id,p);
      if(bufs.size>80)bufs.delete(bufs.keys().next().value)}return p}
  function bus(a){if(!out){out=a.createGain();out.gain.value=1;out.connect(a.destination)}return out}

  /* the device's own voice, picked for warmth: natural/enhanced voices first, novelty voices never */
  let best;const NOVELTY=/albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|fred|kathy/i;
  function pick(){const vs=(window.speechSynthesis&&speechSynthesis.getVoices())||[];if(!vs.length)return null;
    const en=vs.filter(v=>/^en[-_]/i.test(v.lang)&&!NOVELTY.test(v.name));const score=v=>(/natural|neural|enhanced|premium|siri/i.test(v.name)?8:0)
      +(/samantha|ava|allison|aria|jenny|google us english|zira|karen|serena|moira/i.test(v.name)?4:0)+(/en[-_]us/i.test(v.lang)?2:0)+(v.localService?1:0);
    return en.sort((a,b)=>score(b)-score(a))[0]||vs[0]}
  try{speechSynthesis.addEventListener('voiceschanged',()=>{best=pick()})}catch(e){}
  function device(text,rate){try{const s=window.speechSynthesis;if(!s)return;if(best===undefined)best=pick();
    const u=new SpeechSynthesisUtterance(sentences(text).join(' '));if(best)u.voice=best;u.lang=best?best.lang:'en-US';u.rate=.92*rate;u.pitch=1.05;s.speak(u)}catch(e){}}

  function stop(){gen++;until=0;for(const s of playing)try{s.stop()}catch(e){}playing=[];try{speechSynthesis.cancel()}catch(e){}}
  /* A new line used to cut off the one playing. Now a short tail (under 2.5 s left) finishes first and the new line follows;
     the same line again while it plays is skipped; {now:true} still interrupts. */
  let lastText='';
  function speak(text,{rate=1,now=false}={}){if(typeof soundOn!=='undefined'&&!soundOn||!text)return;const a=typeof audio==='function'&&audio(),ids=idsFor(text);
    const left=a&&until?until-a.currentTime:0;if(text===lastText&&left>0)return;const queue=!now&&left>0&&left<2.5;if(!queue)stop();lastText=text;const my=gen;
    /* recorded sentences play; an unrecorded sentence inside a line (a name, a rare number) is left out rather than switching
       to the robot voice mid-line. Only a short line with nothing recorded at all uses the device voice. */
    let use=ids;if(!use&&a){const part=sentences(text).map(x=>clips[keyOf(x)]).filter(Boolean);if(part.length)use=part}
    if(!use||!a){if(String(text).split(/\s+/).length<=8)device(text,rate);return}
    const idsUse=use;
    Promise.all(idsUse.map(load)).then(list=>{if(my!==gen)return;let t=Math.max(a.currentTime+.03,queue?until+.15:0);
      for(const b of list){const s=a.createBufferSource();s.buffer=b;s.playbackRate.value=rate;s.connect(bus(a));s.start(t);playing.push(s);t+=b.duration/rate+.12}until=t;
    }).catch(()=>{if(my===gen)device(text,rate)})}

  /* fetch every clip once, slowly, so the service worker keeps them for offline play */
  function warm(){const sw=navigator.serviceWorker;if(!sw||!sw.controller||!navigator.onLine||navigator.connection&&navigator.connection.saveData)return;
    const all=[...new Set(Object.values(clips))],mark='wb-voice-warm',ver=all.length+':'+(all[0]||'');try{if(localStorage.getItem(mark)===ver)return}catch(e){}
    let i=0;const step=()=>{if(i>=all.length){try{localStorage.setItem(mark,ver)}catch(e){}return}if(!navigator.onLine)return;
      const batch=all.slice(i,i+6);i+=6;Promise.all(batch.map(id=>fetch(DIR+id+'.mp3').catch(()=>{}))).then(()=>setTimeout(step,250))};
    setTimeout(step,8000)}
  addEventListener('load',warm);

  function busy(){try{if(window.speechSynthesis&&speechSynthesis.speaking)return true}catch(e){}return !!(until&&typeof actx!=='undefined'&&actx&&actx.currentTime<until)}
  return{speak,stop,busy,has:t=>!!idsFor(t),sentences,keyOf,warm,get count(){return Object.keys(clips).length}};
})();
