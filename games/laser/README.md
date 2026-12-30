# Laser Lab (`laser`)

**What it is:** a light puzzle grid. Place and turn mirrors, splitters, glass blocks and prisms to steer laser beams onto
crystals; split white light into a rainbow.
**Home tile:** Science Lab · ages 7+ · "Bounce lasers off mirrors. Split light into a rainbow."

## How it plays
- Opens in ✨ free play (Dec 29 2026): ten kinds of toys in the tray, a beam already making its rainbow. 🧩 Puzzles is one tap away.
- Puzzle mode (24 hand-made puzzles in four worlds, then made-up bonus puzzles) and free play.
- Worlds: 🌼 Mirror Meadow (1-6), 💎 Crystal Caves (7-12: walls, glass windows, two lasers), 🌊 Splitter Sea (13-18),
  🌈 Rainbow Ridge (19-24: white light and prisms, color crystals). 🗺️ Map shows them as a painted map with a dotted
  path, one stop per puzzle with its medal; puzzles past the next unsolved one are locked (🔒); ✨ Bonus puzzles opens
  after puzzle 24.
- Medals: each puzzle has `par`, the fewest pieces that solve it. Using par or fewer pieces wins 🥇, one more 🥈, more 🥉.
  The top bar shows the gold goal in pictures (🥇 🔀🪞 = one splitter and one mirror) and the best medal won.
- 💡 Help: a glowing ghost shows where the next piece of a fewest-pieces answer goes and which way it faces.
- Pieces: laser, mirror, splitter, glass, prism, target crystal (may need a colour), wall. Tap a piece to turn it; a
  second finger twists the selected piece. Puzzles give a limited stock of pieces; dragging one off the board returns it.
  Fixed pieces can't be moved.

## Code map
- **World:** a glow cave. All pictures come from `art-src/laser/make.py`, packed by `python3 tools/art/pack.py laser --quality 62`.
  Things light can fall on are painted in greys and dyed at run time with the colour of the light (`dye`, `tint`, `blend`).
  `setWorld` picks one of five painted caves; `bake()` draws cave + flagstones once per size; `place()` seats the cave
  animals; `shineOut()` carries beams that leave the board to the animals they reach; `live()` moves everything.
- `X(x,y)`/`Y(x,y)` turn board units into pixels. In free play on a tall screen the board lies on its side (`turned`) so
  squares are about 40% bigger; puzzles never turn (their words say up and down). Always use X/Y, never `ox+i*cs`.
- `SOAK` lists the pieces that swallow light (crystal, mushroom, egg, disco); `hits` maps each lit thing to its colours; `lit` still holds only crystals.
- `laser.js`: ray tracer over a grid of pieces `{k, i, j, a (angle), fixed, col, white}`; reflection, Snell refraction
  with dispersion (violet bends most), total internal reflection past the critical angle.
- `LEVELS`: each puzzle has `t` (said aloud once recorded), `p` (pieces), `inv`, `par` and `sol` (one fewest-pieces
  answer, `[kind, i, j, angle]`). Par was found by a search over every cell the beam crosses (mirrors and splitters at
  45° and 135°, prisms every 15°), so a child using 22.5° turns may beat it; that still counts as gold.
- `makePuzzle(n)` also returns `sol` (one 45°/135° mirror per bend) and `par` = bends.
- Rays carry `d0`/`d1` (distance travelled), used only to draw the beam growing out of the laser.
- The hum: one sawtooth + sine through a lowpass, raised a step per bounce, fades 16 frames after the beam stops moving
  and stops after 5 s of quiet; registered in `soundHooks`, stopped in `g.onEnd`.
- Styles in `laser.css` (theme) on top of `css/app.css`.
  Test hook: `GAMES.laser._debug` (rays, pieces, trace, lit, load, add, setMode, LEVELS, level, li, view, medalOf, reach,
  nodes, mapTap, party).

## Done (covered by tests, `15-laser-physics` › 19 Laser Lab)
- **Dec 29 2026, the glow cave (seen in `tools/shots`; smoke test passes; a scratch jsdom script re-solved all 24 puzzles and
  re-checked Snell in free play; not in the Playwright suite):** moles hold the mirrors and put on shades when light hits them,
  beetles hold the splitters, a firefly sits in the laser, a fish sleeps in the glass, rocks wake up. Beams have a hot core and bloom.
  - New free-play toys: mushroom (lights, grows and toots in the colour that hits it; colours add up), egg (about 3 s of light
    hatches a baby axolotl in that colour, which hops about), disco ball (lit: the whole cave dances), extra lasers.
  - Around the board: bat (flies), frog, glow-worms, mushrooms, crystals, flowers, jellyfish, snail, moth. All pokeable, all
    light up when a beam reaches them. Each puzzle world has its own cave; three free-play set-ups in random order.
- **Dec 28 (checked in jsdom with a scratch script, not in the suite):** 24 hand-made puzzles. For every one of them and
  made-up puzzles 25-60: it does not start solved, its `sol` fits its pieces and lights every crystal, and for 1-24 `par`
  equals the length of `sol`. Medals checked: puzzle 2 with 4 mirrors gives silver, with 3 gold.
- Dec 28: the look. A glowing beam in three layers that grows out of the laser, sparkles drifting along it, sparks off
  each bounce; crystals asleep (closed eyes, a floating z) until the light reaches them, then wide awake and smiling with a
  hop, a chime and a plink; chunky outlined pieces (laser with a pulsing lens, silver mirror with a sliding shine,
  splitter, glass, prism with a rainbow edge, brick walls); world name banner at each new world.
- Dec 28: the solve: a medal drops in and bounces with light rays behind it, the crystals cheer, red beams flash
  rainbow, then a spoken medal line and the next puzzle.
- Dec 28: the sound: the hum while a piece moves or turns, rising with each bounce and brighter with each lit crystal;
  a clink when a piece goes down, a whoop when one comes back, a whoosh for the map.
- **Dec 25 (not yet in the test suite):** angle in = angle out on the canvas: on the mirror or splitter you last touched, a dashed line straight out of the mirror and the two equal angles in degrees, one each side (`math.geometry`).
- Puzzle 25 on (was 7 on before Dec 28): `makePuzzle(n)` builds a bent path from the left-edge laser to a crystal, one mirror per bend, a wall
  past each bend so mirrors are needed, and up to 5 bends. Checked by running it in node; not in the suite.
- All six puzzles can be solved by tapping; every bounce obeys angle in = angle out.
- The prism fans white light: violet bends most, red least; red matches Snell through a 60° prism.
- Glass turns, bends red light by Snell's law and lets it out parallel; light is trapped only past the critical angle.
- Pieces run out, come back when dragged off the board; fixed pieces can't be moved.
- Each child picks up at the next level they have not solved (learn.spot), so a returning player no longer starts at level 1. Children playing together start at the lowest of their levels. (Dec 26 2026, not yet in the test suite.)
- Each solved puzzle is logged as a try (think.plan). (Dec 26 2026, not yet in the test suite.)
- First-time puzzle stars are remembered per child between visits (learn.firsts), so they really come once. (Dec 26 2026, not yet in the test suite.)

## Several children at once
Each half of the screen keeps its own selected piece (Dec 28), the way Circuit and Bridge keep a dot per half: two
children each see a gold frame and the angles on their own mirror, and a second finger only twists the piece selected on
its own half, and only when it is within about two cells of it. Taps, drags and tap-to-turn act on the piece under that
finger. Keys, the wheel and the measure panel follow the piece touched last. On the map each finger taps on its own. Checked in jsdom with two players picked (scratch script, not in the suite).

## History (audit)
- Dec 30: the texture behind the header and toolbars never loaded in a real browser (asked for from `css/art/`), only its plain color; fixed in the game's CSS.
- Dec 28, 2026: the screen only splits into halves when two or more children play.
- Dec 28 2026: two children shared one selection, so one child's second finger twisted the other child's mirror; now one selection per half of the screen and the twist remembers its own piece.
- Glass blocks ignored their angle, so tapping one did nothing: fixed.
- Dec 26 2026 (critic panel fixes): Auto-advance can no longer skip a level. A second finger only twists a mirror it is near.
- Dec 26 2026 (re-score #2): Skipping a puzzle after moving pieces logs a miss.
- Dec 28 2026: Sound 4.5 in the Dec 26 review (no hum, puzzle lines silent, no voice for made-up puzzles): hum,
  medal lines, help lines, and every puzzle line is now a recordable sentence; made-up puzzles say how many bounces with
  `learn.sayN`. Only six puzzles and no level needing glass or a prism past puzzle 5: now 24, with glass in 7 and 11 and
  prisms in 19-24.

## Not done / known gaps
- The Playwright laser tests in `15-laser-physics` expect the game to open in Puzzle 1. It now opens in free play, so the puzzle
  tests need one more line first: click `[data-lm="puz"]`.
- On phones the toy tray folds into one menu button. Egg, disco and mushroom have no Playwright tests.
- No lenses (only flat surfaces and prisms).
- Glass in puzzles is only a window the beam passes straight through: a glass block shifts a beam by under half a
  square, too little to aim at a crystal on this grid, so no puzzle needs a turned glass block.
- New puzzle lines, medal lines and help lines need recording (tools/voice-lines.mjs lists them).
- The 24 puzzles, medals, map and help have no Playwright tests yet; the solve check above lives in a scratch script.
- The miss record (`learn.tried` skips) is still not read by anything (no easier puzzle after misses).

## Keep it this way
- Free-play set-ups keep row 3 (the middle) empty except for the prism at 4,3: a test measures the beam there.
- Optics are tested against independent Snell/critical-angle maths: keep refractive indices and dispersion as they are
  unless you update the tests with sourced values.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ◐ · Creative ◐ · Critical ●
**Aims at ages:** 6-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Reflection (angle in = angle out), refraction (Snell), prisms and the colours of white light; 24 puzzles in four
  worlds, medals for planning with few pieces (`think.plan`), and free play.

Upgrades, most learning first:
1. **Predict the beam** (`think.predict`): before turning a mirror, a ghost line shows where the child thinks the beam will go; then the real beam.
2. ~~Generated puzzles~~ (done Dec 2026: now from puzzle 25 on, by puzzle number, more bounces as they go).
3. ~~Angle words and numbers~~ (done Dec 25: angles drawn on the touched mirror).
4. **Rainbow order** (`talk.vocab`, `think.sort`): the prism's colours named in order (red to violet).
5. **Younger layer**: one mirror, one target, a big "turn" button.

"Talk about it" questions (`learn.talk`):
- Where else have you seen a rainbow?
- Why does the mirror send the light that way?
- How could you get the light around a corner?

---
_Checked against the code on 2026-12-29._
