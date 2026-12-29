# Potion Lab (`potion`)

**What it is:** fractions by pouring. Tap fraction bottles (1/2, 1/3, 1/4...) to fill a beaker exactly to the magic
line; the beaker shows the sum as a fraction, decimal and percent.
**Home tile:** Math Lab · ages 6+ · "Pour fraction bottles to hit the magic line."

## How it plays
- Tap a bottle to pour it. Too much warns ("Too much! Undo or empty the beaker."); Undo and Empty fix it.
- Levels climb through bottle sets: halves and sixths first, later thirds, quarters, eighths, twelfths and more.

- **The room is a sandbox around that.** Drag or tap an ingredient: into the cauldron it brews (three make a brew), into the
  glass vessel it floats, onto the cat or the owl they react. Give a finished brew to the cat or the owl and they grow,
  shrink, float, turn stripy, starry, see-through, into a frog, or breathe fire for a while. Nothing there needs a level.

## Code map
- `potion.js`: `gen()` builds each level from a pool of denominators that grows with the level. Look in `potion.css`, pictures in
  `potion-art.js` + `art/` (made from `art-src/potion/make.py`; pack with `tools/art/pack.py potion --quality 74`). Test hook: `GAMES.potion._debug` (target, bottles, pourB, lvl, gen, setLvl, pours).

## Done (covered by tests, `13-math-lab` › 15 Potion Lab)
- **Dec 29 2026, a new world (looked at in screenshots at 1280x800, 390x780 and 800x1200; smoke and logic pass; not yet in
  the Playwright suite or a real browser):** a candlelit apothecary in storybook ink. 97 own drawings and a painted wall
  replace every shape and emoji. Fraction bottles have nine shapes and are drawn at their true sizes next to each other
  (`HOLD`), the vessel sits over a flame with a wooden measuring stick, and a paper note always shows the amount to make.
  Bottles can be tapped (as before) or dragged to the vessel or the cauldron.
- Same day, sandbox: eight ingredients, eight brews, five surprise pairs (chili+ice, star+feather, frog+slime,
  mushroom+eye flower, slime+chili), dropped things fall, bounce and can be picked up again, one held thing per finger.
  Pokeable: cat, owl, jars, candles, spider, herbs, moon and window, broom, flying book, mouse, cauldron, vessel, fire.
  Shelves, jars, first brew and loose toys are shuffled every visit.
- **Dec 28 2026, just hard enough (checked in jsdom: smoke, logic and a scripted probe that moves the staircase up and down; not yet in the Playwright suite):** how hard a potion is follows `learn.level('math.fractions')` (up after three clean potions, no Undo and four pours or fewer; down after two messy ones). The level number still only goes up, but the potion is built at `e = min(level, 2 + 2 × staircase)`: a child who keeps overfilling stays on halves and quarters with two pours, one who pours cleanly climbs as fast as before. The hidden line and decimals/percents also follow `e`. Test hook `_debug.ease`.
- **Dec 28 (checked in a jsdom run, not in the test suite):** the hidden line. From level 5 for a youngest player of 8+, and from level 9 for 6-7, the gold line and its ★ are hidden (a gold ? sits by the beaker instead) until the potion is made, so the child pours from the number in the panel, not by eye with Undo. The ticks and the number line stay. Under-6s and guests set to little kids always see the line. The first hidden level says "The line is hidden! Read the number, then pour." The helping hand now points at a bottle that still leads to the target (Undo when it is too full, Empty when no bottle fits), not just the first bottle.
- A level done with an undo still finishes but pays no star, and the voice suggests working it out before pouring; a first-time potion says so, Dec 26 2026.
- **Dec 25 (not yet in the test suite):** a number line beside the beaker: 0 at the bottom, each whole marked, the same fraction ticks labelled, and a pointer with the fraction riding up as you pour (yellow, green on target, red over) (`math.numberline`).
- **Dec 25 (not yet in the test suite):** from level 13 targets go up to three wholes with 3-5 pours (a line for each
  whole); bubbles rise through the potion; a perfect potion glows and a magic surprise (🐸 🦄 🐉 🧚...) rises out of it with a
  fanfare.
- Every pour feeds the pet. (Dec 2026, not yet in the test suite.)
- Twelve levels: the target can always be poured exactly by tapping bottles; the beaker shows the right sums.
- Too much warns; Undo and Empty fix it.
- Each child picks up at the next level they have not solved (learn.spot), so a returning player no longer starts at level 1. Children playing together start at the lowest of their levels. (Dec 26 2026, not yet in the test suite.)

## Several children at once
Tap-based: every tap pours one bottle into the shared beaker.

## History (audit)
- Dec 28, 2026: bottle sets only ever grew with the level number; they now come back down after messy potions (above).
- Dec 28, 2026: the hidden-line rule now uses players.youngest(), like every game (guests count as little kids).
- Dec 28 2026: pour-and-undo could solve every level by watching the gold line; the line now hides at higher levels (above). The hint always pointed at the first bottle, often a wrong one.
- Dec 28, 2026: emoji newer than Emoji 13 (Android 11) swapped for older ones, so old Android tablets show a picture instead of a box.
- A win's delayed timers kept running after Start over or a level change and could jump to the wrong level: fixed.
- Dec 26 2026 (critic panel fixes): Decimals and percents appear only for players 8 and up. Wins are logged as tries.
- Dec 26 2026 (re-score #2): Never more than 6 bottles on the shelf (one level could show 8).

## Not done / known gaps
- After the last bottle set the bottles stay the same; only the target size and the number of pours keep growing.

## Keep it this way
- Bottles are checked first in `fingers().down`, so nothing in the room can steal a tap meant for a bottle; pouring happens on lift.
- Change a bottle's body in `make.py` and you must copy its printed share into `HOLD`, or its size lies about the fraction.
- Every target must be exactly pourable from the bottles offered (the test checks twelve levels).

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ○ · Reading ○ · Talking ○ · Maths ● · Creative ○ · Critical ◐
**Aims at ages:** 6-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Adding fractions by pouring to an exact line, with fraction, decimal and percent shown.

Upgrades, most learning first:
1. ~~Fraction number line~~ (done Dec 25: number line beside the beaker).
2. **Younger layer** (`math.compare`, ages 4-6): halves and quarters only, "full", "half full" words.
3. ~~Adaptive pools~~ (done Dec 28: bottle sets, pours and the hidden line follow `learn.level('math.fractions')`).
4. **Recipes** (`create.design`): make your own potion recipe card that adds to 1.

"Talk about it" questions (`learn.talk`):
- Is a half bigger or smaller than a third? How do you know?
- Where do you use halves in the kitchen?
- How many quarters make a whole?

---
_Checked against the code on 2026-12-29._
