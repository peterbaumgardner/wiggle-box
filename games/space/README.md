# Space Orbits (`space`)

**What it is:** a gravity playground. Fling planets around the Sun, watch real orbits form, tap planets for facts.
**Home tile:** Science Lab · ages 4+ · "Fling planets around the Sun and learn about them"

## How it plays
- Flick from empty space to throw a planet (a tap makes a circular orbit).
- 🎯 Aim (Dec 28 2026; on by default when the youngest child playing is under 6): drag a line out from where the planet
  starts. Dots show its whole trip before letting go: green when it stays in orbit, red with a 🔥 when it would fall into
  the Sun, gold when it snaps to a perfect circle (within 15% of circle speed and nearly sideways). The throw is capped at
  0.9 × escape speed, so it can never leave the sky. Tap 🎯 again for Flick (any speed, short preview). Tap a planet or the Sun for a fact.
- Options: black hole instead of the Sun, fast forward, planet names, orbit paths, clear, planet menu (the eight real
  planets).
- 👁️ Forces (Dec 2026): a red arrow to the Sun (longer when closer) and a blue arrow for the way each planet moves.
- 🏁 Near or far? (Dec 2026): Mars near the Sun and Neptune far out start side by side; children tap the one they think
  goes round first, press ▶ and watch the lap counters. Near wins (stronger pull, shorter trip); a right guess gives a
  star and `think.predict`. ↺ runs it again. Planets are capped at 16 so the sky stays readable.
- ⚖️ Big or small? (Dec 28 2026): a big planet and a small one at the same distance, on opposite sides of the Sun.
  Children tap big, small or 🤝 a tie, press ▶; they go round together and finish at the same moment (how big a planet is
  doesn't change its orbit). A right guess (🤝) gives a star and `think.predict`; a sticker explains it.

## Code map
- `space.js`: Earth's orbit radius = 1 in the solar-system layout; integration of every body each step.
  Resizing rescales positions and speeds by k and GM by k³, so orbits keep their shape and timing.
- Styles: shared lab styles in `css/app.css`; the race bar in `space.css` (`spc-` prefix).
- Test hook: `GAMES.space._debug` (bodies, simT, gm, hole, fast, names, paths, focus, aim, race, aimVel...).

## Done (covered by tests, `16-science-labs` › 25 Space Orbits)
- **Dec 28 2026, just hard enough (checked in jsdom: smoke, logic and a scripted probe that moves the staircase up and down; not yet in the Playwright suite):** 🔢 Order follows `learn.level('think.sort')` (up after three right picks in a row, down after two wrong ones): the four rocky planets first, then six, then all eight. The real-distance line scales to the farthest planet in the set. Two wrong picks for the same place make the right planet glow (`.sp-glow`). Finishing a short set says "Those are the four rocky planets, closest to the Sun!" or "Six planets in order! Two more live farther out."; the 🔢 sticker is still for all eight.
- **Dec 28 2026 (jsdom check, not yet in the Playwright suite):** Aim mode snaps a near-circle throw and caps a huge one at 1.27 × circle speed (bound); the ⚖️ race ends in a tie (both lap counters 1.00).
- On small screens each inner orbit keeps a clear gap outside the Sun (it used to sit inside it on portrait phones), Dec 26 2026.
- **Dec 25 (not yet in the test suite):** laps are counted round the sun; each time Earth finishes one, a note (the first three laps, then every fifth) says how many times a faster planet went round meanwhile ("Earth went around once. Mercury went around 4 times!") (`math.compare`).
- **Dec 25 (not yet in the test suite):** 🔢 Order: tap the eight planets in order from the Sun (balls sized to the real planets' relative sizes, a chime up the scale for each), then a line shows the real distances; a wrong pick gets a gentle nudge (`think.sort`, a sticker at the end).
- Adding a body feeds the pet; each planet fact becomes a sticker (`rewards.discover`). (Dec 2026, not yet in the test suite.)
- Kepler's third law: T²/a³ is the same for all eight planets and equals 4π²/GM.
- A thrown planet keeps its energy and angular momentum over a long run (no drift).
- Tap makes a circular orbit; black hole, fast, names, paths, clear, planet menu and facts work.
- Rotating the screen keeps every orbit (same shape, same timing).

## Several children at once
Several fingers can aim and throw planets at the same time (each finger is its own throw).

## History
- Dec 28, 2026: Order always asked for all eight planets, even of a three-year-old; it now starts with four and grows (above).
- Dec 28, 2026: the black hole, the Sun and flying off now say recorded lines ("Gulp! The black hole ate it!", "Too hot! It fell into the Sun.", "Bye bye! Off into deep space!") instead of lines with the planet's name built in, which went to the device voice; "Normal speed." now ends in a full stop so it can be recorded.
- Rotating the screen used to fling planets out of orbit: fixed with the k / k³ rescale (audit D19).
- Dec 26 2026 (critic panel fixes): Inner planets orbit at true distance ratios (Mercury about 4 laps per Earth lap). The 17th body never removes a planet. The race picks a new near and far pair and shuffles the buttons.

## Not done / known gaps
- The two new Order lines need recording (tools/make-voice.py); until then they use the device voice.
- The Playwright drags still pass in Aim mode (guests count as age 4), but no Playwright test covers Aim or the ⚖️ race yet.
- Order mode still says each planet's name built from data ("Mercury."), not a recorded literal.

## Keep it this way
- Any change to the integrator must keep the energy/angular-momentum test passing (long-run drift).

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ◐ · Talking ○ · Maths ◐ · Creative ◐ · Critical ◐
**Aims at ages:** 4-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 3 · Meaningful 2 · Social 1

What it teaches now:
- Real orbits (Kepler's laws) from flicks; planet facts and names; black hole mode.
- Several children throw planets at once.

Upgrades, most learning first:
1. ~~Planet names as print~~ (names are on by default; the 🏷 button hides them).
2. ~~Order the planets~~ (done Dec 25) (`think.sort`, `math.numberline`): put the planets in order from the Sun, then see the real distances on a line. Dec 28: four, six or eight planets by `learn.level('think.sort')`.
3. ~~Speed comparisons~~ (done Dec 25: lap notes when Earth goes round). Size comparisons still to do.
4. **Make a moon** (`think.plan`): a challenge to put a moon around a planet.
5. **Facts read aloud** (voice switch) and short fact cards kept in a collection.

"Talk about it" questions (`learn.talk`):
- Why do you think the closer planets move faster?
- Which planet would you visit? What would you pack?
- What would happen if the Sun disappeared?

---
_Checked against the code on 2026-12-28._
