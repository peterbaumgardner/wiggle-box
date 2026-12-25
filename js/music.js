/* Background music: gentle, generative, never the same twice and never annoying.

   Every screen has a mood (home, and one per home-screen section: play, lab, math, think). A mood is a key, a tempo,
   a loop of four chords and a sound for the tune. The tune is made of short motifs that repeat with small changes, the
   way kids' songs do, so it sounds like music and not like random notes. Everything is synthesised (no files), quiet,
   and runs through the warm master chain in js/sound.js.

   bgm.mood('lab')       switch mood (app.js does this when a game opens; registry `music:'off'` silences it)
   bgm.hush(true|false)  a game that makes its own music (Rainbow Piano) turns the background down while it plays
   bgm.on / bgm.toggle() the 🎵 buttons; remembered in localStorage 'wb-music'. Sound off silences music too.
   The music ducks under the voice, stops in a hidden tab and at bedtime. */
const bgm=(()=>{
  let on=true;try{if(localStorage.getItem('wb-music')==='off')on=false}catch(e){}
  const MAJ=[0,2,4,7,9],MIN=[0,3,5,7,10];
  /* chords as semitones above the key note */
  const I=[0,4,7],ii=[2,5,9],iii=[4,7,11],IV=[5,9,12],V=[7,11,14],vi=[9,12,16],Imaj7=[0,4,7,11],IVmaj7=[5,9,12,16],i=[0,3,7],VI=[8,12,15],III=[3,7,10],VII=[10,14,17];
  const MOODS={
    home:{bpm:96,key:60,scale:MAJ,prog:[[I,vi,IV,V],[I,IV,vi,V]],lead:'pluck',shaker:.5,bass:'bounce'},
    play:{bpm:104,key:65,scale:MAJ,prog:[[I,IV,I,V],[I,vi,IV,V]],lead:'marimba',shaker:.7,bass:'bounce'},
    lab:{bpm:84,key:62,scale:MAJ,prog:[[Imaj7,IVmaj7,vi,V],[Imaj7,iii,IVmaj7,V]],lead:'bell',shaker:0,bass:'long'},
    math:{bpm:92,key:67,scale:MAJ,prog:[[I,iii,IV,V],[vi,IV,I,V]],lead:'marimba',shaker:.35,bass:'walk'},
    think:{bpm:76,key:57,scale:MIN,prog:[[i,VI,III,VII],[i,VI,VII,i]],lead:'bell',shaker:0,bass:'long'},
  };
  let mood='home',hushed=false,stopped=false,bus=null,timer=0,nextBar=0,bar=0,motif=null,motifB=null,progI=0,duck=-1;
  const midi=n=>440*Math.pow(2,(n-69)/12);

  function busNode(a){if(!bus){bus=a.createGain();bus.gain.value=0;const o=typeof out==='function'&&out();bus.connect(o||a.destination)}return bus}
  function env(a,g,t,att,peak,dec){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+att+dec)}
  function osc(a,type,f,t,dur,peak,att=.01,dest){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);env(a,g,t,att,peak,dur);
    o.connect(g).connect(dest||busNode(a));o.start(t);o.stop(t+att+dur+.05);return o}
  /* instruments */
  function pad(a,notes,t,dur){const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=950;lp.Q.value=.3;lp.connect(busNode(a));
    for(const n of notes)for(const det of[-7,7]){const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=midi(n);o.detune.value=det;
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.022,t+.7);g.gain.setValueAtTime(.022,t+dur-.4);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.6);
      o.connect(g).connect(lp);o.start(t);o.stop(t+dur+.7)}}
  function lead(a,kind,n,t,v=1){const f=midi(n);
    if(kind==='bell'){osc(a,'sine',f,t,1.1,.05*v,.005);osc(a,'sine',f*2.76,t,.4,.012*v,.005);osc(a,'sine',f*2,t,.6,.012*v,.005)}
    else if(kind==='marimba'){osc(a,'sine',f,t,.32,.07*v,.004);osc(a,'sine',f*4,t,.06,.018*v,.002);osc(a,'triangle',f*2,t,.12,.012*v,.003)}
    else{osc(a,'triangle',f,t,.38,.055*v,.006);osc(a,'sine',f*2,t,.18,.016*v,.004)}}
  function bassNote(a,n,t,dur){osc(a,'sine',midi(n),t,dur,.09,.01);osc(a,'triangle',midi(n),t,dur*.5,.02,.01)}
  let nbuf=null;
  function shake(a,t,v){if(!nbuf){nbuf=a.createBuffer(1,a.sampleRate*.2,a.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const s=a.createBufferSource(),h=a.createBiquadFilter(),g=a.createGain();s.buffer=nbuf;h.type='highpass';h.frequency.value=6500;env(a,g,t,.004,.035*v,.06);
    s.connect(h).connect(g).connect(busNode(a));s.start(t);s.stop(t+.12)}

  /* a motif: 8 eighth-note steps per bar, two bars. Each step is a scale degree or a rest. Strong beats like chord tones. */
  function makeMotif(M){const steps=[];let d=Math.floor(Math.random()*3)+2;
    for(let s=0;s<16;s++){const strong=s%4===0,rest=Math.random()<(strong?.12:s%2?.55:.35);
      if(rest&&s){steps.push(null);continue}
      d+=[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)];d=Math.max(0,Math.min(9,d));steps.push(d)}
    if(steps[15]!=null&&Math.random()<.6)steps[15]=null;return steps}
  const degree=(M,d)=>M.key+12+Math.floor(d/5)*12+M.scale[((d%5)+5)%5];
  /* snap a note to the nearest chord tone on a strong beat, so the tune sits on the harmony */
  function snap(n,chord,key){let best=n,bd=99;for(const c of chord)for(const o of[-12,0,12,24]){const m=key+c+o,dd=Math.abs(m-n);if(dd<bd){bd=dd;best=m}}return bd<=2?best:n}

  function scheduleBar(a,t){const M=MOODS[mood],beat=60/M.bpm,barLen=beat*4;
    if(bar%8===0){motif=makeMotif(M);motifB=makeMotif(M);progI=Math.floor(Math.random()*M.prog.length)}
    const prog=M.prog[progI],chord=prog[bar%4],root=M.key+chord[0];
    pad(a,chord.map(c=>M.key+c),t,barLen);
    if(M.bass==='bounce'){bassNote(a,root-12,t,beat*.9);bassNote(a,root-12+7,t+beat*2,beat*.8);if(Math.random()<.5)bassNote(a,root-12+12,t+beat*3.5,beat*.4)}
    else if(M.bass==='walk'){for(let k=0;k<4;k++)bassNote(a,root-12+[0,4,7,4][k],t+beat*k,beat*.8)}
    else bassNote(a,root-12,t,barLen*.95);
    if(M.shaker)for(let k=0;k<8;k++)if(k%2||Math.random()<.3)shake(a,t+k*beat/2+(k%2?beat*.06:0),M.shaker*(k%2?1:.6));
    /* tune: phrase A A' B A over 8 bars, quiet every other 4 bars so it breathes */
    const phrase=[motif,motif,motifB,motif][Math.floor((bar%8)/2)],half=bar%2,rest=(bar%16)>=12&&(bar%16)<14;
    if(!rest)for(let s=0;s<8;s++){const d=phrase[half*8+s];if(d==null)continue;let n=degree(M,d+(bar%8>=4&&phrase===motif&&s===0?1:0));
      if(s%4===0)n=snap(n,chord,M.key+12);lead(a,M.lead,n,t+s*beat/2+(s%2?beat*.04:0),s%4===0?1:.75)}
    bar++;return barLen}

  function tick(){const a=typeof actx!=='undefined'&&actx;
    const want=on&&!hushed&&!stopped&&mood!=='off'&&typeof soundOn!=='undefined'&&soundOn&&!document.hidden;
    if(!a||a.state!=='running'){return}
    const b=busNode(a),now=a.currentTime;
    /* duck under the voice */
    const talking=typeof voice==='object'&&voice.busy&&voice.busy();const target=want?(talking?.35:1):0;
    if(target!==duck){const fast=target<duck;duck=target;b.gain.cancelScheduledValues(now);b.gain.setValueAtTime(b.gain.value,now);b.gain.setTargetAtTime(target*.9,now,fast?.08:.5)}
    if(!want){nextBar=0;return}
    if(!nextBar||nextBar<now)nextBar=now+.15;
    while(nextBar<now+.45)nextBar+=scheduleBar(a,nextBar)}
  function run(){if(!timer)timer=setInterval(tick,120)}
  run();
  document.addEventListener('pointerdown',()=>setTimeout(tick,30),{capture:true});

  const btns=()=>document.querySelectorAll('.bgm-btn');
  function paint(){btns().forEach(b=>{b.classList.toggle('off',!on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Music on':'Music off')})}
  function toggle(){on=!on;try{localStorage.setItem('wb-music',on?'on':'off')}catch(e){}duck=-1;paint();tick()}
  document.addEventListener('click',e=>{if(e.target.closest('.bgm-btn'))toggle()});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paint);else paint();
  /* new mood starts on a fresh phrase */
  function setMood(m){m=MOODS[m]||m==='off'?m:'home';if(m===mood)return;mood=m;bar=0;nextBar=0;duck=-1}
  return{mood:setMood,hush(v){hushed=!!v;duck=-1},stop(v){stopped=!!v;duck=-1},toggle,get on(){return on},get current(){return mood},MOODS};
})();
