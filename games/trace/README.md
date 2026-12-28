# Letter Trace (`trace`)

**What it is:** early literacy. Trace letters and numbers stroke by stroke following arrows, plus playful letter
activities: discover, find, match and simple words.
**Home tile:** Play & Learn · ages 2+ · "Discover letters, find matches, trace shapes, and grow into words"

## How it plays
- Modes: ✍️ Trace (default; A-Z and 0-9, start at the green dot, follow the arrows), 🎈 Discover, 🔎 Find, 🧩 Match,
  🐱 Words (complete a short word).
- Wrong taps give guidance without moving progress forward; a replay button repeats the prompt.
- Keyboard: hold Space to trace along the line; arrows change the letter.

## Code map
- `trace.js`: stroke data per character, a tolerance for wobbly tracing, `SETS` for the activities. Has a reduced-motion
  check. Styles in the shared `css/app.css`. Test hook: `GAMES.trace._debug` (state, toPx, strokes, literacy, tol, SETS).

## Done (covered by tests)
- **Dec 28 (not yet in the Playwright suite; jsdom-checked):** 🎪 picture alphabet parade. A road along the bottom of the
  tracing board. The first time a child traces a letter (capital or little), its picture from `js/data.js` LETTERS flies down
  and joins a parade that marches along the road ("Apple joins the parade!"); a letter already in it jumps. Kept per child
  with `learn.firsts('trace.parade')` (Together shows the letters every child playing has), so it fills over days; a
  🎪 count sits at the right end. Tapping a marcher says its sound and word ("Ah. A is for Apple!", `reading.sounds`).
  All 26: a star, a party, "The whole alphabet is in the parade!" and a sticker (`trace.parade`). Reduced motion: the
  parade stands still. The letter board is sized above the road. `_debug.parade`, `_debug.arrivals`.
- **Dec 28:** letter sounds: a finished letter says name, sound and word ("A! Ah. A is for Apple!", `SND` table).
- **Dec 28:** the two prompts that went to the device voice are now whole recorded-ready sentences: "Let's trace a
  letter!" and, in 🐱 Words, a per-word line ("What letter starts cat?" for the first letter, "Which letter is missing in
  cat?" later) followed by "Find C." (`EASY_WORDS` columns 4 and 5).
- X is for X-ray (was xylophone, which starts with a z sound); 'Can you find A?' is recorded, Dec 26 2026.
- **Dec 25 (not yet in the test suite):** 🔡 abc: all 26 lower-case letters with the same tracing engine, drawn on writing lines (top line, dashed middle line, baseline, tail line) so tall letters, small letters and tails sit where they do in books; each says its capital and word ("A is for…"); sticker for tracing z (`reading.letters`).
- **Dec 25 (not yet in the test suite):** 👫 Two: the board splits into two lanes, each child traces their own letter at the
  same time (per-lane stroke state, `_debug.lanes`); a ladybug walks the line from the start dot and a flower waits at the
  end; strokes paint as rainbow ribbons; each finished line chimes up a scale with a star burst; a finished letter wobbles,
  shines and its picture hops up. Helping hand drags along the first stretch of the current line.
- Speech uses the recorded voice (`js/voice.js`); starting a trace feeds the pet. (Dec 2026, not yet in the test suite.)
- `12-play-and-learn` › 27: every letter A-Z and number 0-9 can be finished with a realistic, wobbly trace; tracing
  backwards or starting away from the green dot doesn't count.
- `33-alphabet-literacy`: every new activity is tappable and moves between rounds; wrong taps guide without advancing,
  replay is available; Trace stays the default and its controls still advance letters; word rounds show a correctly
  sized incomplete word and can be completed.
- Each finished letter or number is logged as a try (steady if the finger left the line at most once). The path starts wider and narrows as the child gets steady (learn.level motor.trace, 0 to 4). (Dec 26 2026, not yet in the test suite.)

## Several children at once
Yes with 👫 Two: two lanes, each with its own letter and its own tracing finger. In one lane, any finger that touches
down on the current point takes the trace over. The tap activities accept any finger.

## History
- Expanded from tracing into interactive literacy activities; concrete early word prompts; toolbar targeting fixed.
- Audit: finishing a letter and quickly the next one skipped a letter: fixed (stale auto-advance timers ignored).
- Dec 28: "Let us trace a letter" and "Find X to finish {word}" (Dec 26 re-score) were built at run time, so the voice
  tool never recorded them and the device voice read them: replaced by literal sentences.

## Not done / known gaps
- Lower-case letters are not traced (A-Z capitals and 0-9 only).
- 👫 Two lanes use only the Back/Again/Next buttons together; the keyboard traces the left lane only.
- New Dec 28 lines (parade lines, "Eye.", "Kwuh.", "Eks.", the Words prompts) have no clip until `tools/make-voice.py`
  is run; until then short ones use the device voice.
- Find mode still asks for letter names, not sounds.
- Numbers (123) don't join the parade.
- The parade is drawn on the canvas, so screen readers don't see it.

## Keep it this way
- Keep the tracing tolerance realistic for small hands (the wobbly-trace test) but still refuse backwards strokes.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ● · Reading ● · Talking ○ · Maths ◐ · Creative ○ · Critical ○
**Aims at ages:** 2-6 · **Four pillars (estimate, 0-3):** Active 2 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Tracing capital letters A-Z and digits 0-9 stroke by stroke in the right direction (`motor.trace`).
- Discover, Find, Match and Words activities for letter knowledge and first words.

Upgrades, most learning first:
1. **Letter sounds** (`reading.sounds`): done for finished letters and parade taps (Dec 28); next, Find mode can ask for a sound instead of a name.
2. ~~Lower-case letters~~ (done Dec 25: 🔡 abc set).
3. **Two tracers** (rule 9): a two-child mode with two letters side by side (today one finger takes over the other).
4. **Adaptive tolerance** (`motor.precision`): `learn.level('motor.trace')` narrows the path as tracing becomes steady.
5. **Own name** (`reading.letters`): trace the letters of a name typed by a grown-up in the grown-ups view.
6. **Off-screen follow-up** (rule 12, research #16): "now write it on paper" card after each letter.

"Talk about it" questions (`learn.talk`):
- What other words start with this letter?
- Which letter was hardest to trace? Why?
- Can you draw this letter in the air with your finger?

---
_Checked against the code on 2026-12-28._
