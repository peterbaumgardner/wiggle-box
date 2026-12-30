# Chance Machine (`chance`)

**What it is:** probability you can watch: a bean machine (Galton board) builds a bell curve, dice sums, coin flips.
**Home tile:** Math Lab · ages 7+ · "Drop 1,000 balls. Watch a bell curve appear."

## The world: an old carnival at evening (Dec 29 2026)
Painted wood, brass, bunting and bulbs. Six named wooden horses with mouse jockeys, a walrus barker (somebody sits under his
hat), a goldfish in a bag, a counter cat, a mole, a moon who winks.

## How it plays
- **Toys in every mode:** dice are real cubes: grab one, roll it under your finger, throw it. Thrown dice bump what they
  hit and then count as a roll (with no horse picked it is only play: the horse with that number rears). The teddy or chick can
  be dropped on a horse (it rides instead of the mouse) or on the walrus (a present); a balloon lifts a horse or carries
  the teddy up; a thrown toy or die pops balloons. None of it moves a horse along the track.
- **Pokes:** walrus, his hat, popcorn cart, Ferris wheel, moon, goldfish, cat, drum, bunting, mole, high striker (rings if it goes to the top).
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
- Pictures: `art-src/chance/` (`make.py`, `make2.py`, `kit.py`), packed by `python3 tools/art/pack.py chance --quality 80` into `art/atlas.webp` and
  `chance-art.js`; `bg-fair` is the evening sky, `bg-planks` the page.
- `chance.js`: rules first, then the drawing half: `raceGeom()`/`beanGeom()`/`chartBox()` say where things go, `lay()` places props and
  toys each frame, `bake()` paints the still scenery once per size and mode, `POKE` says what a tap on a prop does,
  `scenery()`/`dragOn()`/`dragEnd()` are the finger, `tumble()` rolls the cubes to the faces the rules picked.
- `chance.css` holds the whole theme. Test hook: `GAMES.chance._debug` (bins, total, sums, rolls, coins, p).

## Done (covered by tests, `11-cannon-chance-circuit` › 05 Chance Machine)
- **Dec 29 2026 (seen in `tools/shots`, not in a browser; the Playwright suite has not been run on it):** the carnival: 117 drawn pictures, the four
  modes redrawn (derby, brass and glass bean cabinet with bells and mice in the buckets, dice on a drum, medal toss), charts as chalkboards, loose toys and pokes.
- **Dec 28 (checked in a jsdom run, not in the test suite):** race level 0 (one die) is honest now: picks there are not marked right or wrong, a losing pick hears a calm "Not this time. Try again!", and after three races a question card asks "Did one horse have a better chance, or were they all the same?" (🟰 All the same / 🏇 One was better). Right moves the child on to two dice for good (`learn.firsts('chance.race')` key `lv0`) with a first-time star and a 🎲 sticker; wrong is a calm "Not quite... Try again!" and the card stays. On two-dice levels a smart pick that loses hears "Good pick! Luck went the other way this time.", and a round without 3 smart picks ends with "Good try! Look at the ways, then pick again." The helping hand points at the right answer on the question card.
- Fixed: on race levels where every horse has the same number of ways, no pick counts as the smart one, so random picks no longer earn the round star, Dec 26 2026.
- **Dec 25 (not yet in the test suite):** 🕵️ Secret coin (Coins): the coin is secretly fair or tricky (70% or 30% heads); flip it, then press ⚖️ Fair or 🎭 Tricky; the answer says which it was and what you saw; a right call after 50+ flips is "Detective!" with a sticker, before that it is a lucky guess (`think.evidence`).
- **Dec 25 (not yet in the test suite):** 🤔 Guess in the bean machine: tap the bin where most balls will land, 200 balls fall, and the guess is checked (`think.predict`; right = fanfare, star and a sticker; one off = "So close!").
- Every bean drop feeds the pet (`learn.played`). (Dec 2026, not yet in the test suite.)
- 1,000 balls make a binomial bell curve (chi-square); average and chart agree.
- Sliding sideways tilts the machine; a tilted machine averages 10·p.
- 1, 2 and 3 dice follow the exact sum distributions.
- 1,000 coin flips land near 50% heads; streaks and Clear work.

## Several children at once
Any finger drops balls or tilts the board; all share one machine. The Dice race stays one shared race with one roll
(the dice are the point), but with two children picked each child picks their own horse (Dec 28): the left half of the
lanes is the first child's, the right half the second's, each pick shows that child's face beside the horse number,
and the panel says who picked what. Picks close at the first roll. Each pick counts as its own try; a race counts as
smart only when every pick was a horse with the most ways. A third child shares the second child's half. Checked in jsdom with two players picked (scratch script, not in the suite).

## History (audit)
- **Dec 30 2026, voice:** horses and dice are named by number clips ("Horse two!", "Five! That horse moves."). When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 28 2026: two children shared one horse pick in the race; now each picked child has their own.
- With one die the panel claimed 1 was the most likely roll: ties are now reported as ties.
- Dec 28 2026: race level 0 paid nothing and could never be passed (no pick there is smart, so the level stayed at 0); now it ends in the all-the-same question above.
- Dec 26 2026 (critic panel fixes): Peak guess is right for the expected or the observed tallest bin. No secret-coin verdict before 20 flips; a star only after 50. Tilting only from the top of the board.

## Not done / known gaps
- The secret coin shows a magnifier until the first flip, but has no picture of its own.
- Guests count as one child, so two guests share one pick.
- No custom dice (e.g. 4- or 20-sided) and no spinner.

## Keep it this way
- The faces and flips always come from the rules (`raceRoll`, the buttons); `tumble()` only shows them. A toy or poke never changes a result or a position.
- Taps on the track pick a horse; the bean board above `.36` of the height tilts, a tap on it drops a ball. Keep props off those places.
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
_Checked against the code on 2026-12-30._
