# Cannon Launch (`cannon`)

**What it is:** projectile motion with live formulas. Aim a cannon at a target over a wall; the panel shows range,
height and flight time.
**Home tile:** Science Lab · ages 8+ · "Aim, fire, and let the math find the target."

## How it plays
- Drag anywhere to aim: the cannon points at the finger, a longer pull is faster; let go to fire. A quick tap fires.
- Endless random levels: 1-3 a castle on the ground, 4-6 a balloon in the air, 7 and up a castle behind a wall.
  Planets with different gravity; a "show path" toggle (hitting with the path hidden earns a star).
- Keyboard: up/down angle, left/right power, Space fires.

## Code map
- `cannon.js`: the ball's position is the exact formula at each moment; collisions (target, wall, cliff) are checked
  every 4 ms of flight time. Pictures: `cannon-art.js` + `art/` (packed from
  `art-src/cannon/`). `skyLayer` (page, cached), `strip` (sliding waves), `TOYS`/`CAST` (who lives on which planet), `tgt`
  (target size on screen), `drawGun`, `drawWall`; effects are `paper` (scraps, puffs), `bits` (torn target pieces) and `roll`
  (the after-landing skips, for the eyes only). Theme in `cannon.css`. Test hook: `GAMES.cannon._debug` (target, wall, set, fire, range, hmax, tof).

## Done: the pop-up pirate book (Dec 29 2026; looked at in tools/shots pictures at 1280x800, 390x780, 800x1200; smoke and logic tests pass; not run in a real browser)
- **World:** cut-paper pictures drawn by `art-src/cannon/make.py` (93 in the atlas, a background page per planet with the fold down the middle, red cloth cover, parchment bars, Rancho title). Earth sea, Moon dust with the Earth in the sky, Mars mesas, Jupiter clouds: each has its own waves, cast and targets.
- **Targets vary:** ship, fort, palm island, moon fort, rocket, Mars temple, cloud castle, lighthouse on the rock; hot-air balloon, fish airship, saucer. The wall is a sea serpent's neck (it goes dizzy when bonked) or a stack of crates. Never the same target twice running. A hit tears the picture itself into 16 pieces (`smash`).
- **Toys:** every crab, gull, whale, snail, worm, jellyfish, bottle, buoy, boot and the chest can be poked, carried, thrown, and **dropped into the gun to be the next shot** (`loaded`, `shot.toy`). Clouds rain when poked, the sun spins, the parrot gunner cheers, sulks and naps, the serpent hides. Everything looks at the last finger and blinks.
- **Ammo buttons:** cannonball, pie (splats), chicken (honks and skips six times), melon (bursts, crabs come to eat). Same formula for all: only the look after landing differs. Shots passing a cloud make it rain, a gull rides along, a pie sticks to the sun.
- The view zooms to the target and follows a shot that flies past the edge; the numbers are small paper tags and a ruler on the page edge.

## Done (covered by tests, `11-cannon-chance-circuit` › 04 Cannon Launch)
- **Dec 28 2026, just hard enough (checked in jsdom: smoke, logic and a scripted probe that moves the staircase up and down; not yet in the Playwright suite):** the target's size follows `learn.level('think.plan')` (up after three hits in three shots or fewer, down after two slow ones): 1.6× bigger at level 0, 1.35× at 1, 1.15× at 2, as written at 3, then a little smaller (0.92, 0.85, 0.8). Cliff castles keep their size. A child at level 0 or 1 gets the closer target after four misses instead of six. The kind of target (castle, balloon, wall, cliff, drifting) still follows the level number, so nothing is lost. Test hook `_debug.ease`.
- **Dec 28 2026 look and feel (jsdom-played and rendered to PNG with a real 2D canvas; not seen on a device):** each planet has its own backdrop: Earth blue sky, sun, drifting clouds, two rows of green hills with trees; Moon starry sky with Earth hanging in it, twinkling stars, grey hills with craters; Mars dusty sky, pale sun, two little moons, flat-topped mesas, blowing dust; Jupiter banded sky with the red storm and puffy cloud-top hills. The hills slide a little as the ball flies (far row less), so the world has depth. A chunky outlined cannon (gold bands, wooden carriage, spoked wheel) kicks back when it fires, with a star-shaped flash and a puff of smoke. The ball has a shadow on the ground and stretches a little with speed. A landing throws dust and chips, leaves a dent, and the ball hops once or twice (with the planet's own gravity: floaty on the Moon) and rolls to a stop; the shot, its numbers and the dent stay where the formula says. A hit castle comes apart into bricks, towers and flag that tumble and bounce (on the cliff top if they land there); a balloon bursts into scraps and its string falls. Gentle screen shake (off with the device's reduce-motion setting). Labels on the canvas have a white edge so they read on every sky.
- **Dec 28 2026 the cliff is solid:** a ball that hits the rock under a raised castle stops, bounces back and says "Bonk! The cliff is in the way. Aim higher." The cliff is drawn castle-wide at the top so a shot aimed at the castle never clips its corner (checked against the level test's own aiming on 20,000 made-up cliff levels on all four planets).
- **Dec 28 2026 three stars a level:** three stars in the top corner show what a hit is worth now: first shot 3, within three shots 2, after that 1 (a closer target after six misses doesn't refill them). A hit pops the stars up big with a rising chime. A hit within 1.1 m of the middle is a Bullseye (🎯); three bullseyes earn a sticker. The win line says "Bullseye!", "First shot!" or "You hit it!" (with "No path!" when the path was hidden). These stars are a score for the eyes, not extra ⭐ (the ⭐ rules are unchanged).
- Voice (Dec 26 2026, not yet in the test suite): each level says its target ("Pop the balloon behind the wall!"); a miss says short or far and by how much in words a child can act on ("A little short! A bit more power."), with the metres off floating up; after six misses the target moves closer ("Here is a closer target."). Each hit is logged as a try (tidy if within three shots).
- **Dec 25 (not yet in the test suite):** 🚩 Guess: tap the button, then the ground, to plant a flag where you think the ball will land; after the shot the hint says how far off the guess was (within 3 m is a great guess, with a chime; three great guesses earn a sticker) (`think.predict`).
- **Dec 25 (not yet in the test suite):** from level 10 the challenge changes every level: a castle up on a cliff, a balloon
  that drifts side to side, a balloon behind a wall. A hit plays a fanfare.
- Every shot feeds the pet (`learn.played`). (Dec 2026, not yet in the test suite.)
- Panel formulas match independent projectile math on every planet.
- A fired ball follows the parabola exactly and lands at R unless it hits something.
- Dragging aims; levels 1-12 can all be won by aiming with the formula; the level advances.
- A ball on a slow (20 fps) screen still hits the wall instead of passing through.
- Path toggle, next level and planet keys work.
- Each child picks up at the next level they have not solved (learn.spot), so a returning player no longer starts at level 1. Children playing together start at the lowest of their levels. (Dec 26 2026, not yet in the test suite.)

## Several children at once
One cannon: any finger aims it, the last one to let go fires. It's a take-turns game by nature.

## History
- Dec 30: the texture behind the header and toolbars never loaded in a real browser (asked for from `css/art/`), only its plain color; fixed in the game's CSS.
- Dec 28, 2026: targets were the same size for everyone; they now grow after misses and shrink after a run of quick hits (above).
- A fast ball could pass through the wall on a slow frame: fixed (4 ms collision checks).
- Dec 26 2026 (critic panel fixes): Every target can be reached with the strongest shot on any planet (walls lowered to match). Distance labels rounded.
- Dec 26 2026 (found by the jsdom smoke test): Dragging before the first frame drew crashed (no view yet). Fixed.
- Dec 28 2026: the ball passed through the cliff under a raised castle (only drawn): fixed, the cliff is hit-tested.
- Dec 28 2026: dark dots and labels were hard to see on the Moon's night sky: path dots are white there, labels have a white edge.
- Dec 26 2026 (Node logic test): switching planet kept the old planet's target, so Mars's far balloon couldn't be reached on Jupiter; a new planet now re-makes the level's target.

## Not done / known gaps
- `tests/11-...` "aiming by dragging" assumes the gun's pivot at 40 px, 34 px from the corner; the pivot moved to make room for the parrot. Use `_debug.origin()` there (returns the pivot on the canvas).
- The hit area is now as big as the picture (`onTarget`), so level sizes from the staircase are a little easier than before.
- The size staircase uses `think.plan`, which Puzzle Box also moves, so play there shifts Cannon's target size too.
- No air resistance (by design: the formulas shown are the no-drag ones).
- The new look, the cliff stop and the three stars have no Playwright test yet (the jsdom smoke and logic tests pass).
- Still 8+ only: no younger layer (Learning plan 4).

## Keep it this way
- Toys, clouds and ammo never change the flight path: the formula is the lesson.
- Pupils are drawn by the game over empty eye whites; if a picture changes, update its eye spots in `TOYS`.
- Change pictures in `make.py`, run it, then `python3 tools/art/pack.py cannon --quality 77`.
- The panel formulas and the ball must agree: the test compares both against its own math.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ● · Creative ○ · Critical ◐
**Aims at ages:** 7-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Projectile motion with live formulas for range, height and time on several planets; aiming by drag; endless levels.

Upgrades, most learning first:
1. ~~Estimate first~~ (done Dec 25: 🚩 Guess flag).
2. **Adaptive levels** (`learn.level`): target size adapts (done Dec 28); still to do: wall height and target distance from the staircase too.
3. **Angle words and a protractor** (`math.geometry`): the angle shown on a protractor arc while aiming.
4. **Younger layer** (ages 5-6): no formulas, just "more power" / "higher" words and a picture target.
5. **Compare planets** (`think.evidence`): same angle and power on two planets, side by side.

"Talk about it" questions (`learn.talk`):
- Which angle sends the ball furthest? How could we test it?
- Why does the ball go further on the Moon?
- Where would you aim to get over a tall wall?

---
_Checked against the code on 2026-12-29._
