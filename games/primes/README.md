# Prime Garden (`primes`)

**What it is:** a glasshouse from an old botanical book. Plant, water and move flowers; blocks of flowers show rows × columns.
Then primes as a garden. Tap a number to wilt its multiples (the sieve of Eratosthenes); build factor trees;
find the GCD and LCM of pairs.
**Home tile:** Math Lab · ages 7+ · "Wilt the multiples. Only the primes keep blooming."

## How it plays
- **Garden (opens here, free play):** seven seed packets hang on a string: tap one to throw a seed, drag it to sow a line, or tap
  the soil to plant the chosen kind. Plants grow by themselves, faster under the watering-can bird (keep pouring and a
  flower turns giant). Drag flowers into place; any block that fills its rectangle gets a wooden sign (2×3=6) and butterflies
  (`check`). Every garden starts with a block that has one gap. Drop a flower on another kind and they make the rainbow
  Mirabilis; on the snail, the cactus or the mole and they wear it; in a pot and it stands there; on the flytrap and it
  spits out two seedlings. The trowel digs plants up (and a worm). Poke: cactus, flytrap, snail, mole (throws a seedling),
  two pots, two hanging ferns, bees. ↺ makes a new garden.
- **Rectangles:** rounds of five numbers that adapt (`learn.level('math.multiply')`: 0 small even
  numbers, 1 twelve and friends, 2 small primes mixed in, 3 up to 36, 4 up to 48). Tap a number of rows; every tap is said
  ("It fits! Four in each row." / "Two left over. It does not fit."), and the end says whether the number is prime. A
  number counts as tidy when the child tapped about √n row counts or fewer. A round with 3 of 5 tidy ends in a party; its
  star comes the first time each level is finished (`learn.firsts('primes.round')`). The helping hand taps a row button.
- **🔗 Common** is now a question: tap the biggest number in both lists (the GCD stays hidden until found); each tap is
  said; a first-try answer earns a star once per pair. Hidden for named children under 8.
- **🌸 Sieve:** each prime tapped is said aloud.
- **Sieve:** 1-100; tapping 2, 3, 5 and 7 leaves exactly the 25 primes, which get crowned.
- **Factor tree:** split a number until every leaf is prime.
- **GCD / LCM:** twelve pairs (12 & 18, 8 & 12 ... 45 & 60); the next pair always differs from the last.

## Code map
- `primes.js`: five modes (Garden, Rectangles, Factor tree, Sieve, Common); `PAIRS` list. One canvas behind everything draws the
  glasshouse, the soil (`bedY` slides per mode, like a camera), the garden, the flowers of Rectangles walking into rows
  (`arrPlants`, `drawArray`) and the bark and leaves of the factor tree (`drawTree`, between the number fruit in the page).
  The page layer (`.garden.pg`) lets fingers through except on its own buttons.
- Pictures: `art-src/primes/` (`engrave.py` = ink line, hatching and tint brushes, `make.py` + `make2.py` = every plate), then
  `python3 tools/art/pack.py primes --quality 74`.
  Taps go through one handler per mode (`H.sieve`, `H.tree`, `H.venn`, `H.array`), fired on the finger lifting on the
  same button (per `pointerId`) or on click. Styles: `primes.css` on top of the shared
  `.pot/.fn/.pb` looks in `css/app.css`, scoped under `.garden.pg`. Test hook: `GAMES.primes._debug`
  (setMode, dead, tree, pair, PAIRS, crowned, AR, POOLS, arrRound).

## Done (covered by tests, `14-think-lab` › 21 Prime Garden)
- **Dec 29 2026, speed (measured in `tools/shots`, not on a tablet):** the glasshouse and the soil with its planting holes are kept pictures: about 18 to 10 ms a frame. When a slow tablet runs two steps for one picture, only one is painted.
- **Dec 29 2026 (jsdom smoke and rules tests, and looked at in `tools/shots` pictures; no real browser yet):** the glasshouse and the
  free garden above; seven engraved flower kinds and a crossbred one, seed packets, snail in a top hat, mole, watering-can
  bird, cactus, flytrap. The sieve fills the screen (twenty or ten across, no scrollbar; only a small phone scrolls, five
  across). Rectangles: a counting tag at the end of each row (4, 8, 12). The factor tree grows upward as a real tree.
- **Dec 28 look and feel (jsdom smoke and a jsdom play-through only; no real browser yet):** a sunny garden (sky, sun,
  clouds, hills). Sieve: a wooden-framed soil bed of 100 pots, each at least 56 px (ten across when they fit, else five
  across, scrolling on short screens); every pot starts as a sprout, a prime blooms (petal colour by number) with a
  squash-and-stretch pop, a chime that climbs with each prime found and a few star sparks, a multiple wilts with a
  droop and a soft falling tone; 1 is a pebble. A "🌸 k of 25 primes" flower meter fills above the bed; finishing
  blooms the rest one after another. Bees fly to the blooms (a new bloom calls one over with a buzz). Rectangles: SVG
  flowers in soil rows (one colour per row), leftovers wait in a little clay pot beside the bed, the bed turns to grass
  when the rows fit and butterflies come; flowers size to the screen; row buttons 56 px. Factor tree: green buds on
  brown branches, prime leaves are blooming flowers, new splits sprout in with a bounce, bees visit the prime flowers.
  Common: factor buttons 56 px, tinted circles. Several sieve waves can run at once, so two children can each tap a
  number. Helping hand also works in the sieve (smallest number still growing) and the tree.
- **Dec 25 (not yet in the test suite):** 🟦 Rectangles: a bed of 6 to 36 flowers; tap a number of rows and the flowers line up (leftovers shown faded); find every rectangle (each new one chimes), then the game says whether the number is prime (only one row) or not; sticker for a prime (`math.multiply`).
- **Dec 25:** 🔁 in GCD/LCM now makes a new pair half the time (a shared factor times two different numbers, both under 100).
- Every sieve check feeds the pet. (Dec 2026, not yet in the test suite.)
- Sieve leaves exactly the 25 primes up to 100.
- Tapping 1, a wilted number or a composite first all behave sensibly.
- Factor trees give the true prime factorisation.
- GCD and LCM are right for every pair, and GCD × LCM = a × b.

## Several children at once
Tap-based on a shared board. Each finger's press is tracked by `pointerId` and acts when that finger lifts on the
same button; several wilting waves can run at the same time (the sieve no longer ignores a second child's tap).

## History (audit)
- **Dec 30 2026, voice:** "Forty-eight! Not prime, so it wilts!" in place of a separate recording for every number. When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 28, 2026 (visual pass): pots were 34 px on phones (Dec 26 re-score); now at least 56 px. The sieve ignored taps
  while a wave of wilting ran (a second child's tap did nothing); waves now run side by side and the round check waits
  for the last one. Rectangles drew leftovers in the bed's grid, which could bend a row of one into two columns; they
  now sit in their own pot. Composite, already-wilted and prime-leaf taps were text only; they now speak through
  `learn.sayN` (recorded to 100 for this game). Factor trees for under-9s (and guests) stay at 100 or below so every
  number in them can be said; a new tree is never the same number twice in a row.
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- A mode switch mid-sieve kept wilting; the common-factor pair could repeat: both fixed.
- Dec 26 2026 (critic panel fixes): Rectangle mode starts with nothing found, so primes are no longer a free win.
- Dec 26 2026 (re-score #2): Rectangles: a round is won only after every rectangle is found and each row count up to the square root has been tried, so tapping 1 row no longer proves a prime.

## Not done / known gaps
- The free garden is not saved between visits, and only its rectangles speak ("It fits! ... in each row.").
- The Playwright suite has not been run on the glasshouse version.
- The sieve stops at 100; the GCD/LCM pairs are twelve hand-picked ones plus made-up pairs under 100.
- New spoken lines need recording (`node tools/voice-lines.mjs` lists them; until then they use the device voice):
  "{n} is not prime. It wilts!", "{n} already wilted.", "{n} is prime. It cannot split.", "What two numbers make {n}?",
  "All the leaves are prime! {n} is made of primes."
- Win labels with factors ("60 = 2 × 2 × 3 × 5", "GCD = 6") are shown, not spoken.

## Keep it this way
- `.garden.pg` stays `pointer-events:none` with its buttons switched back on, or the scene can't be poked.
- A new flower kind needs `f<n>` (200x300, foot at the bottom middle), a packet and a petal colour in `petals`.
- Animated wilting steps are tied to the mode; keep them stopping on a mode switch.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ○ · Reading ○ · Talking ○ · Maths ● · Creative ○ · Critical ◐
**Aims at ages:** 7-10 · **Four pillars (estimate, 0-3):** Active 2 · Engaged 2 · Meaningful 1 · Social 1

What it teaches now:
- The sieve of Eratosthenes to 100, factor trees, GCD and LCM of twelve pairs.

Upgrades, most learning first:
1. ~~Arrays~~ (done Dec 25: 🟦 Rectangles).
2. **Predict the next prime** (`think.predict`) before the sieve reaches it.
3. **Skip-counting songs** (`math.patterns`): multiples light up with a rhythm.
4. **Generated pairs** (`learn.level`) beyond the fixed twelve.

"Talk about it" questions (`learn.talk`):
- Why can't you make a rectangle out of 7 dots?
- What do all the numbers that wilt after you tap 2 have in common?
- Is 1 a prime? Why or why not?

---
_Checked against the code on 2026-12-30._
