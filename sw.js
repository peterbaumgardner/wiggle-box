/* Wiggle Box offline cache.
   - Install stores the whole app (fresh from the network, never from a stale browser cache) under one versioned name.
   - The page itself is network-first, so a connected device always gets the newest version; offline it gets the stored copy.
   - Everything else is cache-first. A new version replaces the old cache in one step, so files from two versions never mix,
     and it takes over only when the page is on the home screen (the page asks; see index.html).
   The version below is the content hash of the app files; `npm run stamp` updates it, and a test fails if it is stale. */
const VERSION='811ad1097f66';
const CACHE='wigglebox-'+VERSION,VOICE='wbvoice-1';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/apple-touch-icon.png','css/fonts.css','css/app.css','js/util.js','js/sound.js','js/music.js','audio/voice/clips.js','js/voice.js','js/players.js','js/effects.js','js/input.js','js/ui.js','js/data.js','js/learn.js','js/rewards.js','js/shop.js','js/challenges.js','js/makes.js','js/island.js','js/grownups.js','js/coach.js','js/games.js','games/registry.js','js/app.js','js/kids.js','games/splash/splash.js','games/splash/splash.css','games/physics/physics.js','games/physics/physics.css','games/sand/sand.js','games/sand/sand.css','games/space/space.js','games/space/space.css','games/cannon/cannon.js','games/circuit/circuit.js','games/laser/laser.js','games/atoms/atoms-sci.js','games/atoms/atoms.js','games/atoms/atoms.css','games/bridge/bridge.js','games/bridge/bridge.css','games/waves/waves.js','games/waves/waves.css','games/graph/graph.js','games/graph/graph.css','games/balance/balance.js','games/geo/geo.js','games/geo/geo.css','games/potion/potion.js','games/forge/forge.js','games/forge/forge.css','games/primes/primes.js','games/primes/primes.css','games/art/art.js','games/art/art.css','games/chance/chance.js','games/chance/chance.css','games/robo/robo.js','games/puzzles/puzzles.js','games/puzzles/puzzles.css','games/bubbles/bubbles.js','games/bubbles/bubbles.css','games/fireworks/fireworks.js','games/fireworks/fireworks.css','games/paint/paint-book.js','games/paint/paint.js','games/paint/paint.css','games/feed/feed.js','games/feed/feed.css','games/shapes/shapes.js','games/shapes/shapes.css','games/music/music.js','games/music/music.css','games/trace/trace.js','games/words/words.js','games/words/words.css','matter.min.js','fonts/Baloo2.woff2','fonts/Nunito.woff2','fonts/STIXTwoText.woff2','fonts/STIXTwoText-i.woff2','icons/icon-512.png','icons/maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))))))});
/* a new version waits until the page says the child is on the home screen (no game open), so a game never loads files from two versions */
self.addEventListener('message',e=>{if(e.data==='wb-skip')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('wigglebox-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  if(r.mode==='navigate'){
    /* only a real page is stored: a 404 or a captive-portal error must never replace the app */
    e.respondWith(fetch(r).then(res=>{if(res.ok&&res.type==='basic'){const cp=res.clone();caches.open(CACHE).then(c=>c.put('index.html',cp))}return res})
      .catch(()=>caches.match('index.html',{cacheName:CACHE}).then(hit=>hit||caches.match('index.html'))));return}
  /* recorded voice clips: named by their content, so they never go stale; kept in their own cache across versions */
  if(r.url.includes('/audio/voice/')&&r.url.endsWith('.mp3')){e.respondWith(caches.open(VOICE).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  e.respondWith(caches.match(r,{cacheName:CACHE}).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))});
