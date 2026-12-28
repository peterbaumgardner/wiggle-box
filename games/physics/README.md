# Physics Lab (`physics`)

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
- Test hook: `GAMES.physics._debug` (engine, world, spawn, scene, startPuzzle, LEVELS, tool...).

## Done (covered by tests, `15-laser-physics`)
- The Earth-gravity note in experiments is a whole recorded sentence, Dec 26 2026.
- **Dec 25 (not yet in the test suite):** 🏁 How tall? In free play, the highest thing standing still is measured on the ruler; a new record (10 cm or more higher) draws a gold flag line with its height in metres, chimes and says "Taller!"; sticker at 2 m (`math.measure`). Resets with each scene; off in puzzles, experiments and zero or upside-down gravity.
- **Dec 25:** seven more puzzles (twelve in all: cave, gap, hill, stairs, two walls, middle start, long trip); solving one
  plays a fanfare with a star burst and records `think.plan`.
- Calmer look (Dec 2026, not yet in the test suite): soft lit wall, metre grid and a ruler up the left edge, a solid floor,
  soft shadows under things, shading on shapes and a shine on balls, fading motion trails that show the curved path of a throw.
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
_Checked against the code on 2026-12-28._
