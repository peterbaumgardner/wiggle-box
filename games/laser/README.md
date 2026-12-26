# Laser Lab (`laser`)

**What it is:** a light puzzle grid. Place and turn mirrors, splitters, glass blocks and prisms to steer laser beams onto
crystals; split white light into a rainbow.
**Home tile:** Science Lab · ages 7+ · "Bounce lasers off mirrors. Split light into a rainbow."

## How it plays
- Puzzle mode (six puzzles) and free play.
- Pieces: laser, mirror, splitter, glass, prism, target crystal (may need a colour), wall. Tap a piece to turn it; a
  second finger twists the selected piece. Puzzles give a limited stock of pieces; dragging one off the board returns it.
  Fixed pieces can't be moved.

## Code map
- `laser.js`: ray tracer over a grid of pieces `{k, i, j, a (angle), fixed, col, white}`; reflection, Snell refraction
  with dispersion (violet bends most), total internal reflection past the critical angle.
- Styles in the shared `css/app.css`. Test hook: `GAMES.laser._debug` (rays, pieces, trace, lit, load, add, setMode).

## Done (covered by tests, `15-laser-physics` › 19 Laser Lab)
- **Dec 25 (not yet in the test suite):** angle in = angle out on the canvas: on the mirror or splitter you last touched, a dashed line straight out of the mirror and the two equal angles in degrees, one each side (`math.geometry`).
- Puzzle 7 on: `makePuzzle(n)` builds a bent path from the left-edge laser to a crystal, one mirror per bend, a wall
  past each bend so mirrors are needed, and up to 5 bends. Checked by running it in node; not in the suite.
- All six puzzles can be solved by tapping; every bounce obeys angle in = angle out.
- The prism fans white light: violet bends most, red least; red matches Snell through a 60° prism.
- Glass turns, bends red light by Snell's law and lets it out parallel; light is trapped only past the critical angle.
- Pieces run out, come back when dragged off the board; fixed pieces can't be moved.
- Each child picks up at the next level they have not solved (learn.spot), so a returning player no longer starts at level 1. Children playing together start at the lowest of their levels. (Dec 26 2026, not yet in the test suite.)
- Each solved puzzle is logged as a try (think.plan). (Dec 26 2026, not yet in the test suite.)
- First-time puzzle stars are remembered per child between visits (learn.firsts), so they really come once. (Dec 26 2026, not yet in the test suite.)

## Several children at once
Fingers are tracked, but there is one selected piece: a second finger twists the selection rather than acting as a
second player.

## History (audit)
- Glass blocks ignored their angle, so tapping one did nothing: fixed.
- Dec 26 2026 (critic panel fixes): Auto-advance can no longer skip a level. A second finger only twists a mirror it is near.
- Dec 26 2026 (re-score #2): Skipping a puzzle after moving pieces logs a miss.

## Not done / known gaps
- Only six puzzles.
- No lenses (only flat surfaces and prisms).

## Keep it this way
- Optics are tested against independent Snell/critical-angle maths: keep refractive indices and dispersion as they are
  unless you update the tests with sourced values.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ◐ · Creative ◐ · Critical ●
**Aims at ages:** 6-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Reflection (angle in = angle out), refraction (Snell), prisms and the colours of white light; six puzzles and free play.

Upgrades, most learning first:
1. **Predict the beam** (`think.predict`): before turning a mirror, a ghost line shows where the child thinks the beam will go; then the real beam.
2. ~~Generated puzzles~~ (done Dec 2026: from puzzle 7 on, by puzzle number, more bounces as they go).
3. ~~Angle words and numbers~~ (done Dec 25: angles drawn on the touched mirror).
4. **Rainbow order** (`talk.vocab`, `think.sort`): the prism's colours named in order (red to violet).
5. **Younger layer**: one mirror, one target, a big "turn" button.

"Talk about it" questions (`learn.talk`):
- Where else have you seen a rainbow?
- Why does the mirror send the light that way?
- How could you get the light around a corner?

---
_Checked against the code on 2026-12-26._
