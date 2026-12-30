# Balance Scale (`balance`)

**What it is:** algebra on a pan balance. Find the weight of the mystery box x by taking the same thing off both sides,
and a seesaw mode that teaches torque (weight × distance).
**Home tile:** Math Lab · ages 6+ · "Find the mystery box. Keep the scale level."

## How it plays
- **Algebra (📦 Mystery box):** ten levels of the form ax + b = cx + d, some with boxes on both sides. Tap (or drag off) coins or a box on a pan to take them off both sides together; split
  groups; an unbalanced move shows ≠ and the scale tilts. Undo. The equation steps are written out as you go.
- **Seesaw (🛝):** put blocks on pegs so the seesaw balances; the torque maths is shown.

## Code map
- `balance.js`: three modes (`play`, `alg`, `torque`). Look: `balance.css`, pictures `balance-art.js`; `sp()` draws a picture and its eyes (table `EYE`), `geo` / `panAt` place the bough and baskets, `scale` draws them, `movePlay` moves free play. Test hook: `GAMES.balance._debug`
  (L, R, x, take, split, solved, setMode, tq, items, li, holds = how many things fingers are holding).
- Spoken puzzle: `sideLine` / `readScale` / `readSeesaw` build one line from literal sentences and `eq.sayN('...{n}...')`
  templates (named so `tools/voice-lines.mjs` finds them, 0 to 20), said with one `say` so the clips play back to back.
- Look: all canvas, drawn each frame (`draw`, `drawItem`, `drawBlock`, `judge`). Item slots (`layoutAlg`) never
  move during the plop animation (`plop`), so taps and tests always hit; only the drawing is offset.

## Done, Dec 29 2026: the gouache jungle and free play (looked at in tools/shots pictures and played in jsdom; not in the test suite)
- **🐒 Play is the opening mode** (`mode === 'play'`, new): the scale is a bough on a tree with two big baskets, and animals and fruit are the weights, with weights that are about right for real ones: feather 0, frog ½, coconut 1, banana 1, pineapple 2, tortoise 3, monkey 4, melon 5, sloth 6, baby elephant 100 (`KG`). Drag, throw or tap (a tap hops into the lighter basket, or back out). Each basket shows its kg. A different pair starts in the baskets each time; New friends deals again.
- They slide to the low side, hold on, land with a squash. The toucan judge leans to the heavy side and holds up = or ≠.
- **Surprises:** the elephant lands and the other side flies out; monkey + banana = eaten, and the scale does not move (its weight is now in the monkey); elephant + feather = a sneeze that empties the baskets; a coconut dropped hard cracks open; tortoises hide from heavy landings. Three picture riddles (challengeCards).
- **Pokes:** toucan, knothole eyes, vines, bushes, butterflies, ground, rock, and the ruler snake (pull its head: one number per step).
- **Mystery box** kept as it was, in the same tree: purple crates with peeking eyes, number fruits (golden coins with leaves); the solved crate opens and its coins hop out.
- **Seesaw:** a log on a rock. The snake along the log is the ruler (its stripes are the pegs). Weights are the same animals with the same kg, and can be dragged from the ground to a stripe, or from stripe to stripe; tapping still works.
- **Art:** `art-src/balance/make.py` draws everything (54 pictures and the jungle); pack with `python3 tools/art/pack.py balance --quality 80`.

## Done (covered by tests, `10-atoms-balance-bridge` › 02 Balance Scale)
- **Dec 29 2026, speed (measured in `tools/shots`, not on a tablet):** the wall and swaying plants are one kept picture, repainted in turns, and the tree stump is kept at its size: about 17 to 11 ms a frame. When a slow tablet runs two steps for one picture, only one is painted.
- **Dec 28 2026, just hard enough (checked in jsdom: smoke, logic and a scripted probe that moves the staircase up and down; not yet in the Playwright suite):** `learn.level('math.algebra')` (up after three levels solved with no tip, down after two with tips) sets how many coins hide in a box. On the ten fixed levels a child the game has seen struggle gets the same puzzle with smaller boxes (x at most 2 at level 0, 3 at 1, 4 at 2), and a child at level 4 or more gets one more coin per box (pans stay at 20 coins or fewer). Made-up levels after ten grow only as fast as the staircase allows. The level number still only goes up. Test hook `_debug.fixed = true` keeps the levels as written (the Playwright level test uses it).
- **Dec 28 2026 look, feel and voice (checked in jsdom: smoke, logic and a scripted play of all ten levels, a two-finger
  drag and all six seesaw levels; not yet in the Playwright suite):**
  - Chunky outlined scale: sky-to-cream background, floor with soft shadows under the stand and each pan, a thick wooden
    beam with highlight, chains, shaded pans. The pivot has a face: its eyes look at the heavier side, it smiles when
    level and makes an "o" when tipped. A big = (green) or ≠ (red, wobbling) badge sits over it and pops when it changes.
  - Mystery boxes are purple crates with peeking eyes and their x; coins are gold with a rim, a shine and their 1.
  - Things drop onto the pans one after another and plop with squash and stretch (new level, Undo, Split).
  - The beam is a snappier spring (tilt follows tanh of the weight difference, so every coin counts) and gets a small
    kick on every take, so even a balanced move wobbles and settles.
  - Every finger can pick up its own box or coin: a tap takes it off; a drag carries it (it grows and casts a shadow) and
    letting go away from its pan takes it off, back over its pan puts it back. Several children can hold things at once.
  - Sounds: a pick-up tick, a thud for a box, a coin plink, a falling wobble when it tips, a chime that climbs one note
    for every good step (pentatonic), a slide on Undo, a thud when the pans fill.
  - A good move sends a green ring out from the pivot, the beam glows green while level, and soft sparkles rise. Solving
    gives the box golden spinning rays, a hop, its number in a bubble, and the confetti starts at the box.
  - **Spoken puzzle:** each level reads the scale out ("This side has two boxes. And one coin. The other side has seven
    coins. How many coins hide in each box?"), and the pan being read glows. 🔊 Hear it (key H) reads it again and says
    whether they weigh the same. Split says "Split both sides into two groups." Seesaw levels say the push to match
    ("This side pushes six. Hang blocks on the other side to match it!"), each hung block says the new push, the first
    level explains weight times distance. Seesaw blocks have faces, shading and bounce when hung; the pivot has the face.
  - Made-up levels now keep every pan at 20 coins or fewer (was about 30), so every number said is a recorded clip.
- Voice and record (Dec 26 2026, not yet in the test suite): each level says its question (the first explains the rule); a move that tips the scale says "It tips! Take the same thing from the other side." and counts as a slip; getting it back says "Balanced again!"; the answer is said ("Each box hides four coins!"). A level counts as right only with no slips.
- **Dec 25 (not yet in the test suite):** past level 10 the made-up equations keep growing (x up to 15, up to 8 boxes,
  boxes on both sides more often); solving plays a fanfare and records `math.algebra`.
- Every move feeds the pet. (Dec 2026, not yet in the test suite.)
- All ten mystery-box levels can be solved by tapping, and x is right.
- Unbalanced moves show ≠ and the scale tilts; Undo puts things back.
- Every seesaw level can be balanced by tapping blocks and pegs, and the torque maths is right.
- Each child picks up at the next level they have not solved (learn.spot), so a returning player no longer starts at level 1. Children playing together start at the lowest of their levels. (Dec 26 2026, not yet in the test suite.)

## Several children at once
Every tap is one move on the shared scale. In Mystery box each finger can also hold its own box or coin (per-pointerId
holds); when one child takes a thing, the others keep holding theirs. Undo, Split, a new level or a mode change drops all
holds.

## History (audit)
- **Dec 30 2026, voice:** the scale is no longer read out after every change; it says what to do, and numbers in the balance beam game stand alone ("Six!"). When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 28, 2026: every child got the same numbers; they now follow the staircase (above).
- Dec 28, 2026: emoji newer than Emoji 13 (Android 11) swapped for older ones, so old Android tablets show a picture instead of a box.
- Tapping an empty pan added a dead Undo step; Undo on the seesaw left the equation wrong; the seesaw block picker sat
  in a panel that was always hidden: all fixed.
- Dec 28 2026: the review scored Feel and Visual 5 and asked for the equations to be spoken; this pass is the answer
  (see Done).
- Dec 26 2026 (critic panel fixes): Made-up levels are capped at about 30 coins so coins stay big enough to tap. Blocks can stack on one peg; tapping the stack takes the last one back.

## Not done / known gaps
- Every answer is a positive whole number (x = 3, 4 or 5): no negatives or fractions yet.
- The new spoken lines need recording (tools/make-voice.py); until then they fall back to the device voice or stay silent.
- The pan glow while reading is timed by word count, not by the clip, so it can run a little ahead or behind.
- The voice scan also records "one boxes" / "one coins" from the templates; the game never says those (it uses the
  singular literals), so they are wasted clips.
- No Playwright tests yet for dragging, the spoken puzzle or Hear it.
- The Playwright test "unbalanced moves show ≠" taps the Mystery box right after opening: it now has to press `[data-mode="alg"]` first, because the game opens in Play.

## Keep it this way
- Free play weights are the same as the seesaw's (coconut 1 … sloth 6): change both or neither (`KG`, `WHO`).
- Eating never changes the weight in a basket.
- Undo must record only real moves (that was a past bug).
- Hit-testing uses the item slots from `layoutAlg`, never the animated drawing position.
- Every spoken sentence stays a literal or an `eq.sayN` / `learn.sayN` template with numbers 20 or under.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ○ · Reading ○ · Talking ○ · Maths ● · Creative ○ · Critical ●
**Aims at ages:** 6-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 3 · Meaningful 2 · Social 1

What it teaches now:
- Solving ax + b = cx + d by taking the same from both pans; torque on a seesaw. Ten fixed algebra levels.

Upgrades, most learning first:
1. ~~Generated levels~~ (done Dec 28: made-up levels and the size of x follow `learn.level('math.algebra')`).
2. **Younger layer** (ages 4-6, `math.compare`): plain blocks, "which side is heavier?", make it level by adding.
3. **Explain a step** (`talk.explain`): after each move, the equation and a sentence ("took 2 from both sides, still level").
4. **Number line for x** (`math.numberline`): show x's value on a line when found.

"Talk about it" questions (`learn.talk`):
- Why do you have to do the same thing to both sides?
- How could you find out how heavy a mystery box is at home?
- What makes the seesaw tip?

---
_Checked against the code on 2026-12-30._
