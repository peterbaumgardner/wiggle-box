/* Players: the children who play on this device, each with their own stars, pet, loot, stickers and practice record.

   Privacy: everything stays in this browser's localStorage. A player is a first name (or any nickname), an age and an
   emoji face. No photos, no accounts, nothing sent anywhere. A grown-up can save a player to a file and load it on
   another device (export / import).

   Storage keys
     wb-players-v1        the player list, who is playing now, bedtime
     wb-kid-<id>          one player's rewards: stars, pet, inventory (loot), stickers
     wb-learn-v1:<id>     one player's practice record (js/learn.js); plain wb-learn-v1 is the guest's and the
                          device settings (spoken words, Talk about it)
   With no players the app works exactly as before (guest): stars in wb-stars, practice in wb-learn-v1. The first
   player added takes over the guest's stars and practice record. */
const players=(()=>{
  const KEY='wb-players-v1';
  const FACES=['🦊','🐼','🐸','🦁','🐯','🐨','🐵','🐰','🐶','🐱','🦄','🐲','🐙','🐧','🐢','🦖','🐝','🦉'];
  const COLORS=['#FF8A2B','#3E67F0','#24C786','#9A5BFF','#FF4F7B','#18BFD6','#FFC83D'];
  const AGES=[2,3,4,5,6,7,8,9,10];
  const blank=()=>({v:1,kids:[],current:[],bedtime:{on:false,sleep:'19:30',wake:'07:00'},skipped:false,guestAge:4});
  function cleanKid(k){const age=Math.round(+k.age);
    return{id:String(k.id||newId()).replace(/[^a-z0-9]/gi,'').slice(0,24)||newId(),name:String(k.name||'').trim().slice(0,20)||'Player',
      age:AGES.includes(age)?age:age>10?10:4,face:FACES.includes(k.face)?k.face:FACES[0],color:COLORS.includes(k.color)?k.color:COLORS[0],
      games:Array.isArray(k.games)?k.games.filter(x=>typeof x==='string').slice(0,200):null,created:+k.created||Date.now()}}
  function newId(){return 'k'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36)}
  const okTime=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t);

  let st=blank();
  try{const s=JSON.parse(localStorage.getItem(KEY)||'null');
    if(s&&s.v===1&&Array.isArray(s.kids))st={...blank(),...s,kids:s.kids.filter(k=>k&&typeof k==='object').map(cleanKid),
      current:Array.isArray(s.current)?s.current.map(String):[],bedtime:{...blank().bedtime,...(s.bedtime||{})}}}catch(e){}
  if(!okTime(st.bedtime.sleep))st.bedtime.sleep='19:30';if(!okTime(st.bedtime.wake))st.bedtime.wake='07:00';
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
  const find=id=>st.kids.find(k=>k.id===id);
  let active=st.current.map(find).filter(Boolean);

  /* ---------- one player's rewards record (batched saves, like js/learn.js) ---------- */
  const recs=new Map(),dirty=new Set();let saveT=0;
  const blankRec=()=>({v:1,stars:0,xp:0,pet:{born:0,kind:0,hat:'',color:'',pat:''},inv:{},stickers:{},island:[],gs:{},plays:{},gift:0,goals:null,look:{}});
  function cleanRec(s){const r=blankRec();if(!s||typeof s!=='object')return r;
    r.stars=Math.max(0,Math.floor(+s.stars)||0);r.xp=Math.max(0,Math.floor(+s.xp)||0);
    const p=s.pet||{};r.pet={born:+p.born||0,kind:Math.max(0,Math.min(7,Math.floor(+p.kind)||0)),hat:typeof p.hat==='string'?p.hat.slice(0,12):'',color:typeof p.color==='string'&&/^#[0-9a-f]{6}$/i.test(p.color)?p.color:'',pat:typeof p.pat==='string'&&/^[a-z]{0,12}$/.test(p.pat)?p.pat:''};
    /* the weekly gift (day number it was last opened), today's three picture goals, and the looks the child picked (home and island themes) */
    r.gift=Math.max(0,Math.floor(+s.gift)||0);
    const G=s.goals;if(G&&typeof G==='object'&&Array.isArray(G.list))r.goals={d:Math.floor(+G.d)||0,list:G.list.filter(k=>typeof k==='string'&&/^[a-z][a-z0-9-]{0,20}$/.test(k)).slice(0,3),done:Array.isArray(G.done)?G.done.filter(k=>typeof k==='string').slice(0,3):[],paid:!!G.paid};
    for(const f of['home','isl'])if(s.look&&typeof s.look[f]==='string'&&/^[a-z]{0,12}$/.test(s.look[f]))r.look[f]=s.look[f];
    for(const[k,n]of Object.entries(s.inv||{}))if(/^[a-z]{1,16}$/.test(k)&&+n>0)r.inv[k]=Math.floor(+n);
    for(const[k,v]of Object.entries(s.stickers||{}))if(/^[a-z0-9.:_-]{1,40}$/i.test(k)){
      const x=v&&typeof v==='object'?v:{t:+v||Date.now()};r.stickers[k]={t:+x.t||Date.now(),...(x.i?{i:String(x.i).slice(0,8),x:String(x.x||'').slice(0,120)}:{})}}
    /* stars won in each game (home-tile medals) and how many times each game was opened */
    for(const f of['gs','plays'])for(const[k,n]of Object.entries(s[f]||{}))if(/^[a-z][a-z0-9-]{0,20}$/.test(k)&&+n>0)r[f][k]=Math.floor(+n);
    /* the garden island (js/island.js): 24 to 60 squares, each empty or {k: item, n: count or growth, d: day planted} */
    if(Array.isArray(s.island))r.island=s.island.slice(0,60).map(t=>t&&typeof t==='object'&&/^[a-z]{1,16}$/.test(t.k)?{k:t.k,n:Math.max(0,Math.min(5,Math.floor(+t.n)||0)),...(+t.d?{d:Math.floor(+t.d)}:{})}:null);
    return r}
  function rec(kid){if(!recs.has(kid.id)){let s=null;try{s=JSON.parse(localStorage.getItem('wb-kid-'+kid.id)||'null')}catch(e){}recs.set(kid.id,cleanRec(s))}return recs.get(kid.id)}
  function flush(){clearTimeout(saveT);saveT=0;for(const id of dirty){const r=recs.get(id);if(r)try{localStorage.setItem('wb-kid-'+id,JSON.stringify(r))}catch(e){}}dirty.clear()}
  function touch(kid){dirty.add(kid.id);if(!saveT)saveT=setTimeout(flush,1000)}
  addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});

  const learnKey=kid=>'wb-learn-v1:'+kid.id;
  /* the level a new skill starts at for this child: older children skip the very easiest steps (js/learn.js level) */
  const startLevel=kid=>Math.max(0,Math.floor((kid.age-3)/2));
  const learnList=()=>active.map(k=>({key:learnKey(k),start:startLevel(k)}));
  const changed=()=>document.dispatchEvent(new CustomEvent('wb-players'));

  /* which games a child sees: the grown-up's choice, or every game whose age tag (games/registry.js) fits */
  const minAge=g=>parseInt(g.age,10)||0;
  const ageGames=age=>Object.keys(GAMES).filter(k=>minAge(GAMES[k])<=age);
  const gamesFor=kid=>(kid.games||ageGames(kid.age)).filter(k=>GAMES[k]);
  /* the home shelf: a few games to start with, so the good ones don't get lost. A grown-up's own list is the shelf;
     otherwise the registry's picks for the child's age (pick 'little' under 5, 'big' from 5), the rest go under More */
  const shelfFor=kid=>{const all=gamesFor(kid);if(kid.games)return all;const want=kid.age<5?'little':'big';
    const s=all.filter(k=>GAMES[k].pick===want);return s.length>=4?s:all};

  function pick(ids){flush();active=ids.map(find).filter(Boolean);st.current=active.map(k=>k.id);save();
    if(typeof learn!=='undefined')learn.use(learnList());changed()}
  function add(fields,{fromFile=false}={}){const first=!st.kids.length,kid=cleanKid({...fields,id:newId(),created:Date.now()});
    st.kids.push(kid);save();
    /* the first player takes over what was played before players existed */
    if(first&&!fromFile){const r=rec(kid);if(typeof takeGuestStars==='function')r.stars+=takeGuestStars();touch(kid);flush();
      if(typeof learn!=='undefined')learn.moveGuest(learnKey(kid))}
    changed();return kid}
  function edit(id,fields){const k=find(id);if(!k)return null;Object.assign(k,cleanKid({...k,...fields,id:k.id,created:k.created}));save();changed();return k}
  function remove(id){const i=st.kids.findIndex(k=>k.id===id);if(i<0)return;const kid=st.kids[i];st.kids.splice(i,1);
    if(active.includes(kid))pick(active.filter(k=>k!==kid).map(k=>k.id));
    recs.delete(id);dirty.delete(id);try{localStorage.removeItem('wb-kid-'+id);localStorage.removeItem(learnKey(kid));
      /* a game's own saves for this child (Bridge Builder's bridge, Word Builder's shelf, saved makes, the last game played) go too */
      for(let j=localStorage.length-1;j>=0;j--){const k=localStorage.key(j);if(k&&/^wb-(bridge-now|circuit-now|words|last|make)-/.test(k)&&k.split(/[-+]/).includes(id))localStorage.removeItem(k)}}catch(e){}save();changed()}

  /* ---------- a player's file: move a child to another device ---------- */
  function fileFor(id){const kid=find(id);if(!kid)return null;flush();if(typeof learn!=='undefined')learn.flush();
    let practice=null;try{practice=JSON.parse(localStorage.getItem(learnKey(kid))||'null')}catch(e){}
    const{name,age,face,color,games}=kid;
    return{app:'wiggle-box',kind:'player',format:1,exported:new Date().toISOString(),player:{name,age,face,color,games},rewards:rec(kid),learning:practice}}
  function exportKid(id){const f=fileFor(id);if(!f)return;
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(f)],{type:'application/json'}));
    a.download='wiggle-box-'+f.player.name.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'-'+new Date().toISOString().slice(0,10)+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
  /* returns the new player, or an error message for the grown-up */
  function importKid(f){
    if(!f||f.app!=='wiggle-box'||f.kind!=='player'||!f.player||typeof f.player!=='object')return'That file is not a Wiggle Box player file.';
    const kid=add(f.player,{fromFile:true}),r=cleanRec(f.rewards);recs.set(kid.id,r);touch(kid);flush();
    const L=f.learning;if(L&&L.v===1&&L.skills&&typeof L.skills==='object'){
      const skills={};for(const[k,v]of Object.entries(L.skills))if(/^[a-z]+\.[a-z0-9]+$/.test(k)&&v&&typeof v==='object')
        skills[k]={seen:+v.seen||0,tries:+v.tries||0,ok:+v.ok||0,run:0,level:Math.max(0,Math.min(50,+v.level||0)),last:+v.last||0};
      const log=Array.isArray(L.log)?L.log.filter(Array.isArray).slice(-3000):[];
      try{localStorage.setItem(learnKey(kid),JSON.stringify({v:1,skills,log,variants:{},settings:{},
        /* first-time records and how far each game got travel with the child (names and numbers only) */
        firsts:Object.fromEntries(Object.entries(L.firsts&&typeof L.firsts==='object'?L.firsts:{}).filter(([k,v])=>/^[a-z.]{1,24}$/.test(k)&&Array.isArray(v)).map(([k,v])=>[k,v.slice(-400).map(x=>String(x).slice(0,24))])),
        spot:Object.fromEntries(Object.entries(L.spot&&typeof L.spot==='object'?L.spot:{}).filter(([k,v])=>/^[a-z]{1,16}$/.test(k)&&Number.isFinite(+v)).map(([k,v])=>[k,Math.max(0,Math.min(999,Math.floor(+v)))]))}))}catch(e){}}
    changed();return kid}

  /* ---------- bedtime ---------- */
  let snoozed=0;
  const mins=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
  function isBedtime(now=new Date()){const b=st.bedtime;if(!b.on||Date.now()<snoozed)return false;
    const m=now.getHours()*60+now.getMinutes(),s=mins(b.sleep),w=mins(b.wake);if(s===w)return false;return s<w?m>=s&&m<w:m>=s||m<w}
  function setBedtime(fields){const b={...st.bedtime,...fields};if(!okTime(b.sleep)||!okTime(b.wake))return;st.bedtime={on:!!b.on,sleep:b.sleep,wake:b.wake};snoozed=0;save();changed()}
  function snooze(min){snoozed=Date.now()+min*60000;changed()}

  /* the age games plan for: the youngest child playing, or for guests the grown-ups' choice (little kids by default, so a
     3-year-old who was never added still gets the simple tools). Every game asks this instead of working it out itself. */
  const youngest=()=>active.length?Math.min(...active.map(k=>k.age)):(st.guestAge===7?7:4);
  function setGuestAge(a){st.guestAge=a>=7?7:4;save();changed()}
  return{youngest,setGuestAge,get guestAge(){return st.guestAge===7?7:4},FACES,COLORS,AGES,find,add,edit,remove,pick,rec,touch,flush,gamesFor,shelfFor,ageGames,startLevel,learnKey,learnList,
    exportKid,fileFor,importKid,isBedtime,setBedtime,snooze,
    skip(){st.skipped=true;save();changed()},
    get kids(){return st.kids.slice()},get active(){return active.slice()},get bedtime(){return{...st.bedtime}},get skipped(){return st.skipped}};
})();
