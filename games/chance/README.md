# Chance Machine (`chance`)

**What it is:** probability you can watch: a bean machine (Galton board) builds a bell curve, dice sums, coin flips.
**Home tile:** Math Lab · ages 7+ · "Drop 1,000 balls. Watch a bell curve appear."

## How it plays
- **🏇 Dice race (opens here):** tap the horse you think will win, then 🎲 Roll (or Roll 5). Each horse is a sum; a roll
  moves the horse with that number one step, and every roll is said ("Seven! That horse moves." / "No horse has that
  number."). Levels follow `learn.level('think.predict')`: one die (all equal), two dice with 2, 7, 12, then 3, 6, 8, 11,
  then 4, 5, 7, 10, then three dice. A pick counts as right when it is a horse with the most ways to be rolled, whoever
  wins, and the end says which number has the most ways; the panel shows the ways after the first race. Five races make a
  round; 3 smart picks earn the round's star the first time each level is finished (`learn.firsts('chance.race')`).
- **Bean machine:** Drop 1 / 10 / 200 balls (a tap drops one). Slide a finger sideways to tilt the board: that sets p,
  the chance each ball bounces right.
- **Dice:** roll 1, 2 or 3 dice, 1 / 100 / 1,000 times; the sums chart fills in.
- **Coins:** flip 1 / 10 / 1,000; percentage heads and streaks.
- Clear resets.

## Code map
- `chance.js`. Styles in the shared `css/app.css`. Test hook: `GAMES.chance._debug` (bins, total, sums, rolls, coins, p).

## Done (covered by tests, `11-cannon-chance-circuit` › 05 Chance Machine)
- Fixed: on race levels where every horse has the same number of ways, no pick counts as the smart one, so random picks no longer earn the round star, Dec 26 2026.
- **Dec 25 (not yet in the test suite):** 🕵️ Secret coin (Coins): the coin is secretly fair or tricky (70% or 30% heads); flip it, then press ⚖️ Fair or 🎭 Tricky; the answer says which it was and what you saw; a right call after 50+ flips is "Detective!" with a sticker, before that it is a lucky guess (`think.evidence`).
- **Dec 25 (not yet in the test suite):** 🤔 Guess in the bean machine: tap the bin where most balls will land, 200 balls fall, and the guess is checked (`think.predict`; right = fanfare, star and a sticker; one off = "So close!").
- Every bean drop feeds the pet (`learn.played`). (Dec 2026, not yet in the test suite.)
- 1,000 balls make a binomial bell curve (chi-square); average and chart agree.
- Sliding sideways tilts the machine; a tilted machine averages 10·p.
- 1, 2 and 3 dice follow the exact sum distributions.
- 1,000 coin flips land near 50% heads; streaks and Clear work.

## Several children at once
Any finger drops balls or tilts the board; all share one machine.

## History (audit)
- With one die the panel claimed 1 was the most likely roll: ties are now reported as ties.
- Dec 26 2026 (critic panel fixes): Peak guess is right for the expected or the observed tallest bin. No secret-coin verdict before 20 flips; a star only after 50. Tilting only from the top of the board.

## Not done / known gaps
- No custom dice (e.g. 4- or 20-sided) and no spinner.

## Keep it this way
- Statistical tests use chi-square; seeded randomness comes from the test helper, not from the game.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ○ · Reading ○ · Talking ○ · Maths ● · Creative ○ · Critical ◐
**Aims at ages:** 6-10 · **Four pillars (estimate, 0-3):** Active 2 · Engaged 2 · Meaningful 2 · Social 2

What it teaches now:
- Bell curves from a bean machine (tiltable), dice sum distributions, coin flips and streaks.

Upgrades, most learning first:
1. **Bet first** (`think.predict`): before dropping 100 balls, place three counters where most will land.
2. ~~Fair or not?~~ (done Dec 25: 🕵️ Secret coin).
3. **Younger layer** (ages 5-6): one die, "which number comes up most?" with tally marks.
4. **Bar charts as graphs** (`math.graphs`): name the tallest bar and compare two bars.

"Talk about it" questions (`learn.talk`):
- Why does 7 come up most with two dice?
- Is it fair to choose who goes first with a coin?
- What games use chance?

---
_Checked against the code on 2026-12-26._
