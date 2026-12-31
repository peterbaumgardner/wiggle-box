# The Wiggle Box platform

Plain scripts that every game can use, loaded by `index.html` in this order. Everything is global (no modules), so the
app runs from any static host and offline.

| file | what's in it |
|---|---|
| `util.js` | `$(sel)`, `clamp`, `lerp`, `rint(a,b)`, `pick(list)`, `shuffle(list)`, `inRect(x,y,el)`, `center(el)` |
| `players.js` | the children who play on this device: `players.kids`, `players.active` (who is playing now, one child or several together), `players.rec(kid)` (their stars, pet, loot, stickers), `players.gamesFor(kid)`, `players.shelfFor(kid)` (the 5-7 games shown first; the rest sit under 🎁 More games), player files (`exportKid` / `importKid`), bedtime. With no players everything works as a guest, as before. |
| `voice.js` | the recorded voice and the one place that decides when a line plays: `voice.speak(text, {now, soft, goal, lead, onstart})`, `voice.stop()`, `voice.prime(game)`. One line at a time; a new line waits for the end of the current sentence or is dropped if its moment has passed; a question or instruction waits longer. The same kind of question with a new letter or number replaces the old one at once, and tapping a mode, set or next button stops the voice. Lines without a clip stay silent. See "The voice" in the main README. |
| `sound.js` | `tone(freq, dur, type, vol, when, freqEnd)`, `noise(...)`, `pop()`, `cheer()`, `buzz()`, `chime(step)`, `sparkle()`, `whoosh(up)`, `boing()`, `plink(p)`, `fanfare()`, `thud()`, `squish()`, `sfxClick()`, `sfxSlide(up)`, `say(text)`, `soundOn`, `soundHooks`. The sound buttons. A button that makes no sound of its own gets a soft click. |
| `music.js` | `bgm`: gentle generative background music, one mood per section (`bgm.mood`, `bgm.hush`, the 🎵 buttons). Ducks under the voice, off at bedtime. Registry `music:'off'` for games with their own sound. |
| `coach.js` | the helping hand: a 👆 that taps or drags where a game says (`g.hint = () => element / {x,y} / {from,to}`, or `data-hint`) when nobody touches for a few seconds. Registry `coach:false` turns it off. |
| `effects.js` | `addStar()`, `burst(x, y, n, colours)`, `party()`, `floaty(stage, x, y, html)`, `shakeEl(el)`, `win(stage, x, y, label, big)` (confetti + cheer + star; big adds a fanfare), `ripple(x, y)`, `gameStars(key)`. `addStar()` flies a star from the last touch to the counter and climbs a scale for stars in a row; `burst(..., kind)` takes 'mix', 'star' or 'glow' |
| `art.js` | the games' drawn pictures: `art.draw(ctx,key,name,x,y,w,{rot,sx,sy,flip,alpha,ax,ay})`, `art.el` / `art.html` for page elements, `art.spring` (squash and stretch), `art.puffs` (particles). Packed by `tools/art/pack.py`, listed in `games/<key>/<key>-art.js` |
| `input.js` | `fingers(el, {down, move, up, keep})` tracks every finger (returns a Map of live fingers; `keep:{get,set}` lets each finger keep the tool it started with), `twoFinger(map)` pinch/twist, `draggable(el, {onTap, onDrop...})`, `fitCanvas(canvas)` sharp canvas sizing, `kbPointer(g, canvas)` keyboard finger |
| `ui.js` | `labShell` (canvas + info panel), `compactBar` (toolbars that fold instead of wrapping), `infoDock`, `fxOverlay`, `chips`/`bindChips`, `slider`, `plane` (graph paper), `arrow`, `popMenu(anchor, html, onPick)`, `makeHint(el)`, `fmt`, `frac` |
| `data.js` | `LETTERS` (A is for Apple 🍎), `ANIMALS`, `NUMW` (number words) |
| `learn.js` | the learning layer: `learn.saw`, `learn.tried`, `learn.level` (adaptive difficulty), `learn.say` (spoken words through `voice.js`, on by default), `learn.played` (a light "they did something" for the pet, at most once every 6 s), `learn.talk` ("Talk about it" questions), `learn.variant` (research A/B). Skill ids and rules: `docs/LEARNING_FRAMEWORK.md` |
| `rewards.js` | player levels (`levelOf(rec)`, `levelPart(rec)`: level n needs 15·n·(n+1) xp; a level-up gets a toast and a fanfare), tap-the-pet in the game bar, the pet (hatches, cheers and grows; drawn in SVG), loot that matches what a game teaches, the sticker book, hats and colours; pet kinds and patterns the child picks (four free kinds, the rest from Extras), hats from levels 5-30, today's three picture goals (`rewards.goals(kid)`), the weekly island present (`giftReady`, `openGift`). Fed by `learn.saw` / `learn.tried` and `addStar()`, so games need no changes. A game may add its own sticker: `rewards.discover(id, emoji, text)` |
| `challenges.js` | `challengeCards(host, g, {game, cards, isDone})`: a picture goal card in the corner of a sandbox (🌋 + 💧 = ❓); the game calls `hit(id)` when it happens |
| `makes.js` | `makesBar(bar, {game, canvas, get, put})`: 💾 Keep and 📂 My makes buttons; up to 8 saved makes per player and game, with a small picture, in this browser |
| `island.js` | the garden island (🏝️ on the home bar and in the sticker book; island looks from the Island seasons pack): 24 squares per player where loot is planted, stacked (5 blocks make a building), watered and decorated; plants grow a step each new day |
| `grownups.js` | the grown-ups view (hold the home ⭐ counter for two seconds, then type the answer to a times-table question on a number pad; 3 wrong answers lock it for a minute): practice per area, Extras, voice and talk switches, export, reset. `WiggleBoxGrownups.gate(pass, title)` asks the check |
| `shop.js` | Extras (docs/PLAY_STORE.md): cosmetic packs bought by a grown-up through Google Play Billing (Digital Goods API in the Android app; a note on the web; `localStorage wb-shop-demo=1` unlocks for trying). `shop.owns(id)`, `shop.open()`, `shop.restore()`, `shop.PACKS`, `shop.CONFIG` (acknowledge server URL, the switched-off home-screen banner space), home screen worlds per child |
| `games.js` | `GAMES`, `SECTIONS`, `registerSections`, `registerGames`, `defineGame(key, {init})`, `loadGame(key)` |
| `kids.js` | "Who's playing?" on the home screen, the first-run welcome, the add-a-player form, each child's own set of game tiles, bedtime. Loaded after `app.js`. |
| `app.js` | home screen (tile medals: 1, 5 and 15 stars won in a game; ✨ on games never opened; ▶ Keep playing for the last game, per player in `wb-last-<ids>`), `open(key)` / `home()`, the play session `g`, keyboard routing, `window.WiggleBox` test hook. Loaded last. |

## The play session `g`

Every game's `init(stage, g)` gets one. Anything started through it stops when the child leaves the game.

| | |
|---|---|
| `g.loop(fn)` | `fn(dt, t)` at a fixed 60 steps a second on every screen; pauses in a hidden tab |
| `g.later(fn, ms)` / `g.raf(fn)` | a timer / one animation frame |
| `g.listen(target, type, fn, opts)` | a listener on `window`, `document` or anything outside the stage |
| `g.onEnd(fn)` | your own clean-up (ResizeObserver, audio nodes) |
| `g.key(fn)`, `g.keyFirst(fn)`, `g.keyUp(fn)` | keyboard; return `true` when the key was used |
| `g.alive` | false once the child has left |

## Changing the platform

A change here reaches every game. Run the whole desktop suite (`npm run test:fast`) and `npm run stamp` afterwards.
New helpers belong in the file whose topic they share; add a line to the table above.
