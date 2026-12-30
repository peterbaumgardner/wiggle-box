# Number Forge (`forge`)

**What it is:** combine number cards with + − × ÷ (and powers) to make a target number; a "Make 24" mode with four cards.
**Home tile:** Math Lab · ages 6+ · "Smash numbers together to make the target."

## How it plays
- Tap a card, an operation, then another card: they forge into a new card. Hit the target (using every card earns a
  star). Undo, Start over, Hint.
- Two modes: 🔨 Forge (fifteen climbing levels) and 🃏 Make 24 (four cards, make 24).
- Refused moves (uneven division, negative answers, huge powers) give a hint and clear the selection.

## Code map
- `forge.js`: `solve()` finds a solution (used to guarantee solvable deals and for Hint); `minSteps()` finds the
  shortcut (fewest hits). Base card and sign styles in the shared `css/app.css`; the smithy look in `forge.css`.
  Test hook: `GAMES.forge._debug` (cards, target, par, fast, moves, medals, minSteps, solve, pick, opsFor).

## The smithy (sandbox around the round)
- The round is an order on the hanging board; its number ingots lie on the anvil (page buttons, `.fcard`), the signs on its foot.
- Everything else is painted on the canvas and is free play: loose ingots carry their number. Drop or tap one onto another and
  the mole hits them together (they add up); in the water tub an ingot becomes a thing as big as its number (nail, key,
  horseshoe, bell, pan, sword, shield, crown, helmet, anchor, giant gong); in the furnace it comes back in two parts that
  still add up. Things ring, hang on the wall hooks (wide screens) or are worn by the dragon and the mole. The crate gives new ones.
- Pictures: `forge-art.js` + `art/`, drawn by `art-src/forge/make.py` (facets lit from the furnace), packed with
  `python3 tools/art/pack.py forge --quality 82`.

## Done (covered by tests, `13-math-lab` › 14 Number Forge)
- **Dec 29 2026, a new world (looked at in screenshots at 1280x800, 390x780 and 800x1200; smoke and logic pass; not yet in the
  Playwright suite or a real browser):** 92 own drawings and a painted cave replace the cards, the brick wall and every emoji
  the child plays with. Dragon (7 faces), mole (5 faces, swinging hammer), ember imps, bat, bellows, lamp, gears, chain, tub, crate and
  board all answer a poke. Ingots on the anvil can also be dragged onto each other (chosen sign, or + when none). A solved
  round becomes a thing and flies to the wall. First ingots, wall and hats differ every visit.
- **Dec 28 2026, just hard enough (checked in jsdom: smoke, logic and a scripted probe that moves the staircase up and down; not yet in the Playwright suite):** Forge rounds follow `learn.level('math.add')` in six tiers: 2 cards + −, 3 cards + −, 3 cards + − ×, 4 cards + − ×, 4 cards with ÷ and numbers to 12, then powers (8 and up only). Up after three tidy forges (one Undo, Start over, Hint or refused move at most), down after two messy ones; pressing Next after trying a round counts as a miss, so the next one is gentler. A returning child starts at their own tier. The Level number is the round count. Make 24 is unchanged. Test hook `_debug.tier`.
- **Dec 28 (not yet in the test suite; checked in jsdom):** a blacksmith's smithy: a brick wall, a flickering hearth glow
  and embers rising, the cards are hot metal (made cards glow and pulse) sitting on a drawn iron anvil, and a 🔨 swings
  down on each clang with a small shake (all motion off with reduced motion).
- **Dec 28:** medals. A line shows one 🔨 per hit it takes to use every card and lights them as hits are used; Undo
  gives a hit back and Start over clears them (`moves` is `hist.length`). Every solve earns gold, floated up and said
  ("Gold medal!"); a ⚡ Shortcut! shows when the target was made in the fewest possible hits. This visit's 🥇 count sits
  beside the line. Stars are unchanged.
- **Dec 28:** Forge targets now stay at 100 or less, so every "Can you make …?" is a recorded line (forge numbers are
  recorded to one hundred); "You made …!" is only said for numbers up to 100.
- **Dec 28:** children under 7 (and guests) see dots on every card up to ten, so they can count instead of read.
- Each round says its target ("Can you make twelve?" / "Use all four cards to make twenty four!") and each make says the number ("You made seven!"), numbers up to twenty recorded, Dec 26 2026.
- **Dec 25 (not yet in the test suite):** many ways: after a win, the hint shows a different way to make the same number from the starting cards (`create.remix`).
- **Dec 25 (not yet in the test suite):** the two cards fly together on the anvil with sparks and a clang, the new card pops
  out; a 🧊→🔥 meter shows how close the newest card is to the target; making the target with every card plays a fanfare.
  Styles in `forge.css`.
- Every combine feeds the pet. (Dec 2026, not yet in the test suite.)
- Fifteen climbing levels: every puzzle is solvable with all its cards; the one-line formula is right.
- Make 24: every deal can make 24, and playing the solution wins.
- Uneven division, negative answers and huge powers are refused with a hint; Undo, Start over and Hint work.

## Several children at once
Tap-based with one selection: it's a take-turns game.

## History (audit)
- **Dec 30 2026, voice:** the target is its own sentence ("Can you make this number? Nine!") and results are the number alone. When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 28, 2026: every solve counted as a success (the check `hist.length <= cards` was always true), so the record never saw a struggle; a round now counts as tidy only with at most one Undo, Start over, Hint or refused move.
- 2026-12-28: medals counted Undo and Start over as wasted hits (silver or bronze, "Next time, try fewer hits!"),
  which punished trying things. Hits now follow the board (`moves = hist.length`), every solve is gold, and the
  "wasted" and "fewer hits" lines are gone.
- Dec 28, 2026: from level 4 some targets went past 100 and a big make ("You made 154!") went to the device voice: targets
  are capped at 100 and only recorded numbers are said.
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- After a refused move every tap repeated it, and the hint suggested something impossible: fixed.
- Dec 26 2026: Guests have no age, so powers wait until level 16 for them.
- Dec 26 2026 (re-score #2): One star per round at most: a star for using every number (or a 24 round), none for a partial make; the second star is gone.

## Not done / known gaps
- Phones and upright tablets have no wall hooks (no room): made things stay on the floor there. The wall is for this visit only.
- Free forging only adds; the other signs live in the round on the anvil.
- The Playwright test "uneven division ... huge powers" expects the xʸ sign after 12 solves; with tiers that needs a child of 8+ at tier 5, so that test will need a player of 8 (it already needed one before, guests saw powers only from level 17).
- Two children share one puzzle on purpose (one pick and one operation at a time, taking turns); a race mode with a puzzle per side is not built (Dec 28).
- No fractions or decimals (by design: only whole-number results are allowed).
- Medals are counted for this visit only (not kept between visits); no medal record per level.

## Keep it this way
- The canvas is under `.forge`, which lets touches through (`pointer-events:none`); only its buttons catch them.
- Merging, melting and quenching never change the total: 7 melts into parts that make 7.
- `layout()` places everything and hands the anvil's position to the css (`--fx`, `--ftop`, `--fops`, `--fbar`, `--fch`).
- Every deal must be solvable (`solve()`); keep refusing non-whole and negative results.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ○ · Reading ○ · Talking ○ · Maths ● · Creative ◐ · Critical ●
**Aims at ages:** 6-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 1 · Social 1

What it teaches now:
- Combining numbers with + − × ÷ to hit a target; fifteen climbing levels and a Make 24 mode; refused moves explained.

Upgrades, most learning first:
1. **Many ways** (`create.remix`, rule 3): showing another way after a win is done (Dec 25); still to do: a star for finding a second way yourself.
2. ~~Adaptive targets~~ (done Dec 28: card count, signs and number size follow `learn.level('math.add')`).
3. **Younger layer** (ages 5-6): two cards, plus only (levels 1-3); dots on each card up to ten done Dec 28 (rule 6).
4. **Say the sum** (`talk.explain`): the one-line formula read aloud with voice on.

"Talk about it" questions (`learn.talk`):
- Can you find another way to make this number?
- Which is faster, adding or times? Why?
- Make 10 with the fingers on your hands in two different ways.

---
_Checked against the code on 2026-12-30._
