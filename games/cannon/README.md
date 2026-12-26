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
- `cannon.js`: the ball's position is the exact formula at each moment; collisions are checked every 4 ms of flight
  time. Styles in the shared `css/app.css`. Test hook: `GAMES.cannon._debug` (target, wall, set, fire, range, hmax, tof).

## Done (covered by tests, `11-cannon-chance-circuit` › 04 Cannon Launch)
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
- A fast ball could pass through the wall on a slow frame: fixed (4 ms collision checks).
- Dec 26 2026 (critic panel fixes): Every target can be reached with the strongest shot on any planet (walls lowered to match). Distance labels rounded.
- Dec 26 2026 (found by the jsdom smoke test): Dragging before the first frame drew crashed (no view yet). Fixed.
- Dec 26 2026 (Node logic test): switching planet kept the old planet's target, so Mars's far balloon couldn't be reached on Jupiter; a new planet now re-makes the level's target.

## Not done / known gaps
- No air resistance (by design: the formulas shown are the no-drag ones).
- The cliff under a raised castle is only drawn: the ball passes through it (only the castle and walls are hit-tested).

## Keep it this way
- The panel formulas and the ball must agree: the test compares both against its own math.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ● · Creative ○ · Critical ◐
**Aims at ages:** 7-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Projectile motion with live formulas for range, height and time on several planets; aiming by drag; endless levels.

Upgrades, most learning first:
1. ~~Estimate first~~ (done Dec 25: 🚩 Guess flag).
2. **Adaptive levels** (`learn.level`): wall height and target distance grow with success instead of the fixed three kinds.
3. **Angle words and a protractor** (`math.geometry`): the angle shown on a protractor arc while aiming.
4. **Younger layer** (ages 5-6): no formulas, just "more power" / "higher" words and a picture target.
5. **Compare planets** (`think.evidence`): same angle and power on two planets, side by side.

"Talk about it" questions (`learn.talk`):
- Which angle sends the ball furthest? How could we test it?
- Why does the ball go further on the Moon?
- Where would you aim to get over a tall wall?

---
_Checked against the code on 2026-12-26._
