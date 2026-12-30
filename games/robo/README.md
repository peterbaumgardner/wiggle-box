# Robo Code (`robo`)

**What it is:** first programming. Snap blocks (moves, a repeat loop, and a "My move" function) to guide a robot to the
gems.
**Home tile:** Think Lab · ages 6+ · "Snap code blocks together. Loops make it shorter!"

## How it plays
- **Free play first (Dec 29 2026).** The game opens on a small toy-block island. Drag toys from the two shelves onto it (or tap one
  and it drops from the sky), drag anything about, tap a tile and the robot drives there (it finds its own way, climbs
  one block, wades through water, picks up gems), tap anything to poke it. The small island in the corner, Play, any
  code block, Run, Next and Levels move between free play and the puzzles; the puzzle's state is kept underneath.
- Nine hand-made levels (8 and 9 use the 🧱↪️ sensor), then endless made-up levels (level 10 on) whose winding paths grow longer with each level.
  Tap blocks to add them to the program, Run, and watch the running block light up step by step.
- Walls bonk; leftover gems are reported; Reset stops a running robot; blocks can be deleted.
- 🗺️ Levels opens a level map on the canvas: 12 floating blocks a page on a winding path, each with the medal won there
  (🥇 the best block count, 🥈 within two blocks, 🥉 all gems). Tap a level you have reached; ◀ ▶ turn the page.
- Solving within the level's best block count (par) earns a star; otherwise a hint says how many blocks it could take.
- Keyboard: arrows add moves, R adds a repeat, Enter runs, Backspace removes the last block, M opens the level map.

## Code map
- `robo.js`: `LV` (levels; `sol`/`fsol` is each level's best program written short, e.g. `'3(3(F)R)'`; made-up levels
  build theirs with the par), `prog` (main program), `fnBody` ("My move"). Programs are capped at 2,000 moves and 30 blocks.
  `parse()` reads a short program, `simulate()` runs one on the map with the robot's rules, `parCheck()` checks the level's
  `sol` collects every gem in exactly `par` blocks. The level grid, `prog` and `rob` are unchanged by
  the look. Drawing starts at THE LOOK: `P(x,y,z)` is the isometric projection, `cellAt` its inverse, `AN` the anchor of
  every picture; `levelBoard()` / `freeBoard()` build a board, `landed()` holds what toys do to each other, `poke()` what
  a tap does, `botStep()` the free robot, `levelItems()` the puzzle robot, `drawMap()` the map. Styles: `robo.css` on top
  of the shared `css/app.css`. Test hook: `GAMES.robo._debug`
  (setProg, go, load, gems, run, LV, li, prog, fnBody, rob, parse, simulate, parCheck, medal, mapOpen, mapHits, medalPop).

## Done (covered by tests, `14-think-lab` › 23 Robo Code)
- Dec 29 2026 (seen in tools/shots pictures, smoke and logic tests; not in a real browser): **new world**. Isometric toy-block
  dioramas in five countries (meadow, desert, snow, lava, moon), one per level group (`biomeOf`). 137 pictures rendered
  from our own models: `art-src/robo/make.py` (models), `sdf.py` (a small ray marcher), `tile.py` (home tile). Robot with
  four facings, turning views, faces, wave, cheer and dance.
- Dec 29 2026: free-play surprises: water + lava = rock and steam; water by a plant makes it grow; lava by an egg (or
  three pokes) hatches a chick; lava melts snowmen; a sheep that eats flowers changes colour; two sheep get a lamb;
  three blocks get a flag; a snail brings a letter to a house; a block in water is a stepping stone; a tapped cloud
  rains flowers; the balloon turns the island into another country.
- Dec 28 2026 (not yet in the test suite; checked in jsdom): **pars checked**: every level's best program (`sol`) was run
  with `parCheck()` for levels 1-60 (nine hand-made, 51 made-up): all collect every gem in exactly par blocks.
- Dec 28 2026 (not yet in the test suite): **the robot stands up and has faces**: idle (blinks, eyes look the way it
  faces), happy (^ ^ eyes, open smile, arms up and waving on a gem, at the end and while a medal shows), look (big yellow
  eyes when 🧱↪️ checks), dizzy (X eyes, wobbly mouth, stars) after a bonk, hmm (puzzled: one brow up, a small o mouth) when gems are left.
  A yellow arrow on the ground shows which way it faces. **Juicy steps**: a hop with squash and stretch, spinning wheels,
  dust puffs, a lean forward; a bonk knocks it toward the wall and back. Gems fly into a 💎 counter in the corner that
  jumps when each lands. The win dance sways and bounces instead of spinning.
- Dec 28 2026 (not yet in the test suite): **medals**: a win drops in a gold, silver or bronze medal picture (gold with
  rays), said out loud; medals are kept per child (`robo.perfect`, `robo.near`, `robo.win`) and shown on the level map.
- Dec 26 2026 (not yet in the test suite): blocks are 54 px and go with two taps (the first shows a wiggling ✕); every finished level is logged as a try (right with no bumps or missed gems and within two blocks of par); the end says how many blocks were used, and a run that leaves gems says how many are left.
- **Dec 25 (not yet in the test suite):** 🐞 Fix it: loads a program for the current level that almost works (one block missing, one turn the wrong way, or one extra step, checked to fail); run it, find the bug, fix it; a win says "Bug fixed!" with a sticker (`think.debug`). Works on every level, hand-made and made-up (the solution is found by searching the map).
- **Dec 25 (not yet in the test suite):** 🧱↪️ sensor block ("if a wall is ahead, turn right"), checked as the robot runs, with
  two spiral levels (8 and 9, par 4: repeat inside repeat around [🧱↪️ ⬆️]); made-up levels now start at level 10. New world
  art (grass, rock blocks, glowing gems that sparkle), a robot with wheels, blinking eyes, an antenna light, a squash on each
  step, a hop and a rising chime for each gem, dizzy stars after a bonk and a spin dance at the end.
- Level 8 on: `makeLevel(i)` builds a path from the level number (same level every time), gems at each corner and the
  end, par = the plain program with 🔁 for straight runs of 3 or more. Checked by running it in node; not in the suite.
- All seven levels can be programmed in the best number of blocks.
- Walls, leftover gems, Reset and deleting blocks.
- The block limit, the loop counter and ⭐ inside My move are handled with a hint.
- The running block is highlighted step by step.
- Each child picks up at the next level they have not solved (learn.spot), so a returning player no longer starts at level 1. Children playing together start at the lowest of their levels. (Dec 26 2026, not yet in the test suite.)
- First-time level and perfect-program stars are remembered per child between visits (learn.firsts), so they really come once. (Dec 26 2026, not yet in the test suite.)

## Several children at once
Tap-based on one shared program.

## History (audit)
- **Dec 30 2026, voice:** medal lines are shorter. When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- 2026-12-28: a program that left gems made the robot cry (sad face, falling tear), which read as failing; it now looks
  puzzled instead (one brow up, a small o mouth, no tear). The dizzy face after a bonk is unchanged.
- Dec 28 2026: "{n} gems are left" went through a ternary, so the voice tool never recorded it and only the second sentence
  played: now `learn.say` for one gem and `learn.sayN` for more. Re-solving a level already won with a perfect program
  said "Can you do it in 4?" after using 4 blocks: now that hint only shows above par.
- A "My move" that called itself crashed Run; nine nested loops froze the browser; "My move" showed on every level:
  all fixed (⭐ inside My move refused, 2,000-move cap, 30-block limit).
- Dec 26 2026 (critic panel fixes): Staircase par fixed to 5. Stars come once per level win and once per perfect program, not on every replay.
- Dec 26 2026 (found by the jsdom smoke test): The 🐞 bug button crashed: it gave the program as letters, not blocks. Fixed.

## Not done / known gaps
- The only condition is "if wall ahead, turn right"; no left-turn or "if gem" sensor, and no if/else. An "if gem" block
  was looked at on Dec 28 and left out: no level needs it yet, and every new level shifts the made-up levels' numbers.
- The par check runs only from `_debug.parCheck()`; `tests/node/logic.mjs` still checks "solvable" only (add
  `check('robo', d.parCheck().ok && d.parCheck().used === d.parCheck().par, ...)` there).
- The free board is not saved between visits; programs drive the robot only in the puzzles, not in free play.
- Medals, the map and the new art have not been seen in a real browser yet.
- No younger layer: a guest (age 4 by default) gets the same levels.

## Keep it this way
- `prog`, `map`, `gems` and `rob` belong to the puzzle: free play has its own board and robot (`frB`, `fr`).
- Tall things never stand in front of the path in a level (`hides` in `levelBoard`), and fade when the robot is behind them.
- After changing a model: `make.py`, `tools/art/pack.py robo --quality 86`, then copy `anchors.json` into `AN`.
- Keep the move cap and block limit: they stop runaway programs on a child's device.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ○ · Reading ○ · Talking ○ · Maths ◐ · Creative ◐ · Critical ●
**Aims at ages:** 5-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Sequencing moves, loops and a function (My move) to collect gems; seven levels with a best block count.

Upgrades, most learning first:
1. ~~Generated levels~~ (done Dec 2026, by level number; could use `learn.level` to skip ahead).
2. ~~Find the bug~~ (done Dec 25: 🐞 Fix it).
3. **Turn left / right blocks** (`math.spatial`): relative turns for older children.
4. **Teach Robo** (research #15): Robo "remembers" the child's My move and uses it in later levels.
5. **Younger layer** (ages 4-5): two-step programs with big arrows.

"Talk about it" questions (`learn.talk`):
- How did you know the robot would bump the wall?
- Can you make it with fewer blocks?
- Give someone at home directions to the kitchen like a robot.

---
_Checked against the code on 2026-12-30._
