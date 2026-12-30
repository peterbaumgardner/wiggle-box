# Physics Lab (`physics`)

**World:** the Cardboard workshop. Everything is cut from corrugated card: fluted edges, tape, brass split pins, marker
mouths, paper eyes. A garage wall with a pegboard, a window, a cuckoo clock, a cat in a box.
**What it is:** a physics sandbox built on the Matter.js engine with a custom renderer. Throw, stack, crash and launch
things; draw ramps; switch gravity; solve ramp puzzles.
**Home tile:** Science Lab · ages 3+ · "Build, crash, launch and solve puzzles"

## How it plays
- Tools: grab (throw and twist), add (bouncy ball, crate, brick, ice block, triangle, plank, balloon, Bloop buddy, car, rocket, bomb, dominoes, tower,
  swing, seesaw, fan, trampoline, jelly, egg), pin, boom, erase,
  draw (solid shapes) and ramp (static lines).
- Gravity menu: Earth, Moon (1.62 m/s², no air), space (floats), upside down. Freeze and slow-mo.
- Scenes: Playground, Dominoes, Tower, Race, Empty. Plus twelve puzzles: draw ramps so the ball reaches the star, then Go.
- Experiments (in Scenes, Dec 2026): Drop race (brick vs ball), Ramp race (ice vs crate), Swings (short vs long),
  Bounce (ball, brick, crate). Each one sets up, asks for a picture guess, runs on ▶, shows times or bounce heights and
  says what happened. ↺ runs it again.
- 👁️ Forces shows a red gravity arrow (longer = heavier), a blue motion arrow (longer = faster) and each thing's mass in kg.
  ↺ Again rebuilds the current scene or experiment.

## Code map
- `physics.js`: `loadMatter()` loads `matter.min.js` (repo root) the first time, with a real retry if the load failed;
  `physicsLab(stage, g)` is the game. Scale: 153 px per metre (`PXM`).
- Styles: shared lab styles in `css/app.css`; the experiment bar in `physics.css` (`phx-` prefix).
- Drawing: `T(name,x,y)` draws a toy picture (150 px per unit `u`, times the scale 0.74 in `art-src/physics/pack.json`, which must match `AS`); `room` holds the wall things; `strip()` draws ramps and drawn shapes (cached per body in `w.img`).
- Test hook: `GAMES.physics._debug` (engine, world, spawn, scene, startPuzzle, LEVELS, tool...).

## Done (covered by tests, `15-laser-physics`)
- **Dec 29 2026, speed (software canvas rig, not a real tablet):** drawing went from about 13 to 10 ms a frame. Upright pictures are scaled once and copied; the lamp glow pulses in brightness instead of size. When a slow tablet runs two steps in one frame, only one is drawn.
- **Dec 29 2026, the Cardboard workshop (seen in tools/shots pictures on desktop, tablet and phone sizes; jsdom smoke run; not in the Playwright suite):**
  - Art: 170 pictures of our own, all drawn by `art-src/physics/make.py` + `make_scene.py`, packed in `art/atlas.webp`; `art/bg-wall|bg-peg|bg-bench|bg-front.webp`; `tile.webp`. Every body has a card picture (5 balls, 5 crates, 3 bricks, 3 triangles, 3 cars, 2 rockets, 4 balloons, 3 jellies, 2 eggs, castle blocks, dominoes), picked at random. Bloop is a split-pin puppet in three outfits who stands up by himself (a soft lift on the head, `forces()`).
  - Things to poke (grab tool, empty space, `pokeRoom`): window (day, rain, night, snow), cuckoo clock, three paper planes that fly a lap, bunting that plays notes, sun doodle, marker jar, glue, tape-dispenser snail, wind-up mouse, desk lamp, the cat, and five pegboard tools that come off into the hand as real bodies and hang up again when dropped on their peg.
  - Surprises: hammer (or a boom, or a hard-dropped brick) opens a crate and something is inside; a balloon let go just above a thing ties on and lifts it (a brick needs three); two jellies make a bigger jelly; an egg under the lit lamp hatches; the cat bats at what rolls past, chases the mouse and throws back what is dropped in its box.
  - Idle life after about 9 s without a finger; all big motion off with prefers-reduced-motion. Puzzles and experiments show the room pale and still.
  - Free play (Playground, Empty) uses toys 1.3 times bigger; other scenes, puzzles and experiments keep the old size. The formula tabs are hidden in little mode.
- The Earth-gravity note in experiments is a whole recorded sentence, Dec 26 2026.
- **Dec 25 (not yet in the test suite):** 🏁 How tall? In free play, the highest thing standing still is measured on the ruler; a new record (10 cm or more higher) draws a gold flag line with its height in metres, chimes and says "Taller!"; sticker at 2 m (`math.measure`). Resets with each scene; off in puzzles, experiments and zero or upside-down gravity.
- **Dec 25:** seven more puzzles (twelve in all: cave, gap, hill, stairs, two walls, middle start, long trip); solving one
  plays a fanfare with a star burst and records `think.plan`.
- A ruler up the left edge, soft shadows under things, fading motion trails that show the curved path of a throw.
- Experiments checked in a headless run of the same engine settings (Dec 2026): brick and ball land together (0.85 s from
  3.7 m), ice beats the crate down the ramp (0.6 s vs 1.7 s), the short swing makes 7 crossings to the long one's 5 in 8 s,
  the ball bounces back to about 59% and the brick and crate barely bounce. Right guesses give a star and `think.predict`.
- Things pile up less: past 70 moving things (90 in an experiment) the oldest goes.
- Picture challenge cards: balloon on the Moon, brick in space, ball upside down, tower + bomb, balloon + fan, ball + trampoline. (Dec 2026, not yet in the test suite.)
- 💾 Keep / 📂 My makes: the scene, gravity, and every ramp and thing added are replayed. Puzzles are not kept. (Dec 2026, not yet in the test suite.)
- Falling: g = 9.8 m/s² on Earth and 1.62 m/s² on the Moon; height energy turns into moving energy.
- A rubber ball bounces back to about e² of its drop height (restitution 0.82).
- Gravity menu, Freeze and Slow-mo behave as labelled.
- Every scene runs three seconds with nothing escaping or turning into NaN; every Add item settles without errors.
- Grab, pin, boom, erase, draw and ramp work with the mouse; a finger draws a ramp on touch screens.
- All five puzzles can be solved; a miss resets the ball; Try again works; a resize keeps the child's ramps.
- If the engine can't load (offline before caching), the child sees a message and Try again really retries.
- Little mode (Dec 28 2026, checked in jsdom, not yet in the Playwright suite): when `players.youngest()` is under 5 (guests count as 4 unless the grown-ups chose big kids), the bar is five big picture tools, centred: ✋ Grab, ➕ Add, 📏 Ramp, 💥 Boom, ↺ Again (icons 44 px, buttons 88 × 84 px; `.phx-little` in physics.css). Pin, Draw, Erase, Earth, Slow-mo, Freeze, Forces, Scenes and 💾/📂 are hidden. The Add menu shows ten toys with big pictures (ball, balloon, Bloop, jelly, egg, car, crate, rocket, trampoline, tower).
- Toys with faces and squash (Dec 28 2026, checked in jsdom): brick and ice now have faces, triangles often do; every moving thing squashes along the hit for a moment after a bump and springs back (`w.sq`, drawn in `drawBody`, physics untouched). New 🍮 Jelly (bouncy, squashes twice as much, hops when tapped) and 🥚 Egg: a hard bump (dropped from about half a metre) hatches it into a 🐣 chick with a face that says "Peep peep! A chick hatched!", gives a sticker once and hops when tapped.
- "Slow motion!" and "Normal speed!" are whole sentences now, so they can be recorded (Dec 28 2026).
- First-time experiment stars are remembered per child between visits (learn.firsts), so they really come once. (Dec 26 2026, not yet in the test suite.)

## Several children at once
Every finger is tracked; each finger can grab and throw its own body. A second finger on empty space while something is
held becomes a twist handle for that body.
- The tool (and item) a finger started with stays with that finger, so a second child picking another tool mid-stroke no longer changes the first child's line (fingers keep option, Dec 26 2026).

## History (from `WIGGLE_BOX_AUDIT.md`)
- Dec 30: the texture behind the header and toolbars never loaded in a real browser (asked for from `css/art/`), only its plain color; fixed in the game's CSS.
- Dec 28, 2026: little mode cut to five big picture tools and a ten-toy box; jelly, egg and chick added; squash and stretch on every bump; faces on bricks, ice and triangles; the slow-motion lines end in "!" so the voice tool records them.
- Dec 28, 2026: emoji newer than Emoji 13 (Android 11) swapped for older ones, so old Android tablets show a picture instead of a box.
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- The tap that added a balloon popped it, a new bomb went off at once, a new car flipped: fixed (the spawning tap is not
  a tap on the new thing).
- The Moon had air drag and floating balloons: fixed (no air on the Moon or in space).
- A puzzle broke when the screen turned; an offline first load hung forever: both fixed.

## Not done / known gaps
- Little mode, the jelly, the egg and the squash are not in the Playwright suite (the suite sets guests to big kids). The new lines "Slow motion!", "Peep peep! A chick hatched!" (and the unused item lines "Wibble wobble!", "Drop it and see what hatches!") still need recording; until then the device voice says them.
- Little mode has no puzzles or experiments (Scenes is hidden); a 4-year-old who wants them needs a grown-up to switch guests to big kids.
- The experiments aren't in the Playwright suite yet. Sizes follow the screen, so on very short screens the Swings
  experiment has short strings.
- The seven puzzles added Dec 25 (cave, gap, hill, stairs, two walls, middle start, long trip) were checked by layout only, not
  solved in the suite; `PUZZLE_RAMPS` in the test covers the first five.

## Keep it this way
- No emoji and no bare shapes for things children play with: add a picture to `make.py` and pack with `python3 tools/art/pack.py physics --quality 50`.
- Crates only open for a hammer, a boom or a hard brick, never from a fall: the bounce experiment and the suite drop crates.
- Tied balloons and pegboard tools are not saved in My makes.
- Top speed is capped (~16 m/s) so nothing tunnels through a wall in one frame; keep that cap if you add faster things.
- `matter.min.js` must stay in the offline list (`tools/games.mjs` adds it); the offline test opens Physics Lab offline.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ◐ · Creative ● · Critical ●
**Aims at ages:** 3-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 3 · Meaningful 2 · Social 2

What it teaches now:
- Real gravity (Earth, Moon, space, upside down), bouncing, throwing, stacking and crashing; five ramp puzzles.
- Many fingers grab and throw at once.

Upgrades, most learning first:
1. ~~Predict the fall~~ done as the four experiments.
2. **More puzzles, adaptive** (`think.plan`): generate puzzles from `learn.level('think.plan')` instead of five fixed ones.
3. **Words for forces** (`talk.vocab`): push, pull, heavy, bounce, balance said as things happen.
4. ~~Build a tower challenge~~ (done Dec 25: 🏁 record height on the ruler).
5. **Fair test helper** (`think.evidence`, ages 7+): change one thing (gravity) and compare two runs side by side.

"Talk about it" questions (`learn.talk`):
- Why did the tower fall?
- What would happen on the Moon?
- Which is heavier, the brick or the balloon? How can you tell?

---
_Checked against the code on 2026-12-29._
