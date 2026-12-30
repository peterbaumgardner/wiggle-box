# Bridge Builder (`bridge`)

**What it is:** build a bridge across a gap from beams, then send a truck over it. Stress colours show which beams are
working hardest, and the lesson is real: triangles win.
**Home tile:** Science Lab · ages 7+ · "Build with triangles. Watch the stress, then send the truck."

## How it plays
- Drag from a dot (on a cliff or on your bridge) to make a beam, or tap a dot then tap where the beam should end.
- Three materials: wood (cheap), road (the deck the truck drives on) and steel (strong, costs more); each level has a budget and a truck mass. Erase, undo, clear.
- Go sends the truck; Stop puts everything back; Next changes level. A cheap bridge that holds gets "Cheap and strong!".

## Code map
- `bridge.js`: pin-jointed truss model (stiffness, strain limits, self-weight, real collapse). Everything is measured in
  grid squares, so the same bridge behaves the same on every screen. After a failure the pieces fall for real.
- Theme in `bridge.css`; pictures in `bridge-art.js` + `art/` (packed from `art-src/bridge/`). Drawing: `skyLayer()` (sky and
  cliffs, cached), `scene()`, `front()`, `beam()`/`lay()` (texture along a bowed line), `drawTruck()`, `drawToy()`; toys in
  `stepToys()` (states home, held, fall, on, ride, swim, hop, cross), sky and river life in `stepLife()`, touching in `grabs`/`thing`. Test hook: `GAMES.bridge._debug` (nodes, beams, addBeam, go, result, peak).

## Done: the watercolour canyon (Dec 29 2026; looked at in tools/shots pictures at 1280x800, 390x780, 800x1200; smoke test passes; not run in a real browser)
- **World:** ink-and-wash pictures drawn by `art-src/bridge/make.py` (76 in the atlas, day and evening skies, CaveatBrush title, sketchbook bars). Waterfall, river with a trout and an otter, birds that perch on the bridge and trees, a mole, fox, fossil and crystals under the grass; which props stand where changes every visit.
- **Drop anything on the bridge:** two goats (0.12 t), pumpkin (0.3), piano (0.5), hippo (1.1), elephant (1.6). They land on the beam under them with their real weight through the same truss model (`toyLoads`), stack on each other, ride on the truck (it gets heavier: `truckRide`), fall in the river and climb home. A goat on the piano plays it. If the bridge breaks under a toy it is mended by itself; it is never logged as a failed try and never blocked by the budget.
- Goats walk out over a finished deck and hurry back when it strains. A bear drives one of three trucks (honey, ice cream, hay) and worries, yells or cheers. Clouds rain when poked, then a rainbow. Tap the truck to start the test.

## Done (covered by tests, `10-atoms-balance-bridge` › 03 Bridge Builder)
- **Dec 28 2026, just hard enough (checked in jsdom: smoke, logic and a scripted probe that moves the staircase up and down; not yet in the Playwright suite):** `learn.level('create.design')` (up after three trucks across in a row, down after two that fall) shapes each level when it starts: at level 0 the gap is two squares shorter (never under 4) and the truck 0.7 as heavy, at 1 one square shorter and 0.85, from 4 the first five levels get one more square of gap, more budget and a heavier truck (1.15 to 1.2). Worked out once per level, so it never changes under a bridge being built; a kept bridge remembers its gap (`c` in the snapshot). Test hook `_debug.fixed = true` keeps the levels as written (the Playwright bridge tests use it).
- **Dec 28 2026 (not yet in the test suite), new look and feel:** a valley scene (sky, sun, drifting clouds, two layers of
  hills, a river with a moving wave line and foam) between layered rock cliffs with pebbles, a scalloped grass lip, tufts
  and flowers. Beams are chunky with a dark outline and a shine line: wood shows grain, steel shows rivets, road shows a
  yellow centre line. While the truck drives each beam blends towards red (stretched) or blue (squeezed) by how hard it
  works, a squeezed beam bows a little, and a beam past 75% of its limit glows red. A new beam grows out from its dot with
  a small overshoot, a ring pops at both ends and each material has its own sound (wood knock, steel clang, road thunk);
  touching a dot clicks. The red cliff dots pulse while nothing is built. The truck has a face (eye, blush, smile; a frown
  when the worst beam passes 70%, a wide eye and an "O" when it falls), spinning wheels, a bounce over the joints and
  exhaust puffs. A strained bridge creaks (more often the closer it is to snapping). A snapped beam breaks in two and the
  halves tumble and splash into the river; a truck that falls over the gap drops, splashes and sinks. Two little friends
  on the left cliff look worried when the bridge strains and jump and cheer with their arms up when the truck makes it,
  and the truck honks. Physics, results and the test hook are unchanged (drawing only).
- **Dec 28 2026 (not yet in the test suite):** the bridge on screen is kept for each child (`wb-bridge-now-<player>`)
  when they leave the game or the tablet sleeps, and comes back on the same level next visit ("Here is your bridge from
  last time!"). Keep / My makes now share the same save and rebuild code.
- **Dec 25 (not yet in the test suite):** 💰 money bar at the top of the picture: the cost of every beam fills it (green under 70%, the "cheap and strong" mark, then yellow, orange, and red when over budget), with the amount spent of the budget (`math.add`).
- **Dec 25 (not yet in the test suite):** shape detective: every triangle in the bridge glows softly; a new triangle flashes, chimes up a scale, bursts stars and shows the count (▲ 3), recording `math.shapes`. A bridge that holds plays a fanfare.
- Predict, then see: while the truck drives up, a 👍/👎 "will it hold?" bubble; a guess is checked against the result (`think.predict`). It never blocks the test. (Dec 2026, not yet in the test suite.)
- 💾 Keep / 📂 My makes: nodes in grid squares and beams by index, rebuilt on the same level. (Dec 2026, not yet in the test suite.)
- Levels keep coming after 5 (`lvAt`): gap up to 11 squares, truck up to 4 tonnes, budget +$250 a level. Not yet
  checked in the suite that each one can be built in budget.
- A road with nothing holding it up sags and breaks; the same span with triangles holds, on every level.
- A wood truss that fails the heaviest truck holds in steel.
- The same bridge gives the same result and the same stretch on a different screen size.
- Building with real drags and taps: beams, materials, too long, underground, erase, undo, clear, budget.
- The truck only drives on road that meets the ground (no jumping onto a floating road, no cliffs, no ramps over 35°).
- Stop during a run puts everything back; Next changes the level.
- Each child picks up at the next level they have not solved (learn.spot), so a returning player no longer starts at level 1. Children playing together start at the lowest of their levels. (Dec 26 2026, not yet in the test suite.)

## Several children at once
Each finger keeps its own beam-in-progress (a set of drags), so two children can lay beams at the same time. Tap-to-place works for two at once too (Dec 28): a tapped dot waits for its other end separately on each half of the screen, so one child's tap no longer finishes the other child's part.
- The tool (and item) a finger started with stays with that finger, so a second child picking another tool mid-stroke no longer changes the first child's line (fingers keep option, Dec 26 2026).

## History (audit)
- Dec 30: on wide screens a strip at the right edge had no far canyon; the canyon now covers both sides of the gap. The wash and paper textures never loaded in a browser (asked for from `css/art/`); fixed in `bridge.css`.
- Dec 28, 2026: bridges saved before the gap could change load at their own gap again, so no beams are lost.
- Dec 28, 2026: the gap and truck were the same for every child; they now follow the staircase (above).
- Dec 28, 2026: Visual scored 5 (flat rectangles for cliffs and river, thin beams, a box truck); redrawn as above.
- Dec 28, 2026: one shared "waiting dot" for tap-to-place let a second child finish the first child\'s part; now each half of the screen has its own.
- **The physics used to be backwards** (a bare road held and adding triangles made bridges fail); results changed with
  screen size; opening an info tab erased the bridge: all fixed with the new truss model.
- The truck used to jump onto whichever road was highest: it now follows the surface it's on.
- Dec 26 2026 (critic panel fixes): Wins are logged as tries. Dots catch a finger within 24 px.

## Not done / known gaps
- The saved bridge lives in its own key (wb-bridge-now-<player id>, cleared when the player is removed), is not in the player file, and in Together it belongs to the first child picked (Dec 28).
- The new scene, sounds and saved bridge have no Playwright test yet; checked by eye in rendered frames from a Node
  canvas (build, drive, win, fall), not on a real tablet.
- Only three materials; no cables (tension-only parts), so suspension bridges can't be built.

## Keep it this way
- A finger within 24 px of a dot always builds; toys and scenery only get the touches that miss the dots.
- Everybody hops off the deck before the truck drives (`clearBridge`), so a level's result is the bridge's own; only what was put on the truck counts.
- Change pictures in `make.py`, run it, then `python3 tools/art/pack.py bridge --quality 80`.
- Keep all physics in grid units (the screen-size test checks it).
- The "bare road fails, truss holds" test is the core lesson; never tune materials so a bare road passes.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ◐ · Creative ◐ · Critical ●
**Aims at ages:** 6-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 3 · Meaningful 2 · Social 1

What it teaches now:
- Real truss physics: triangles hold, bare roads sag; materials and budgets; stress colours show which beams work hardest.

Upgrades, most learning first:
1. **Predict then test** (`think.predict`): before Go, children tap the beam they think will break first.
2. ~~Budget maths made visible~~ (done Dec 25: 💰 money bar).
3. ~~Shape detective~~ (done Dec 25: triangles glow and are counted as they form).
4. ~~Generated levels~~ (done Dec 2026: after level 5 the gap grows to 11 squares and the truck to 4 tonnes; Dec 28: gap and truck follow `learn.level('create.design')`).
5. **Real bridges** (`talk.explain`): after a win, a picture of a real bridge with the same idea.

"Talk about it" questions (`learn.talk`):
- Why are triangles so strong?
- Where have you seen a bridge like yours?
- Which beam do you think works hardest? Why?

---
_Checked against the code on 2026-12-29._
