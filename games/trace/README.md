# Letter Trace (`trace`)

**What it is:** early literacy. Trace letters and numbers stroke by stroke following arrows, plus playful letter
activities: discover, find, match and simple words.
**Home tile:** Play & Learn · ages 2+ · "Discover letters, find matches, trace shapes, and grow into words"

## How it plays
- Modes: ✍️ Trace (default; A-Z and 0-9, start at the green dot, follow the arrows), 🎈 Discover, 🔎 Find, 🧩 Match,
  🐱 Words (complete a short word).
- Wrong taps give guidance without moving progress forward; a replay button repeats the prompt.
- **The page (Dec 29):** a crayon notebook. The letter is a road, a crayon car drives it along the finger and leaves wax in
  the colour in hand. The crayon box at the right edge sets the colour (10: eight colours, rainbow, rubber; a second tap on
  the rubber cleans the page). Any other touch scribbles; scribbles stay when the letter changes, only the road is wiped.
- Doodle friends stand behind the road: poke, drag, or put two together. Drag a marcher up out of the parade, or the
  letter's picture off the page, to get a loose copy; drop it on the road at the bottom to put it back.
- Keyboard: hold Space to trace along the line; arrows change the letter.

## Code map
- `trace.js`: stroke data per character, a tolerance for wobbly tracing, `SETS` for the activities. Has a reduced-motion
  check. Styles in the shared `css/app.css`. Test hook: `GAMES.trace._debug` (state, toPx, strokes, literacy, tol, SETS).

- Dec 29 parts of `trace.js`: `wax`/`rubLine` (crayon strokes), `bake` (page, lines and road drawn once), `settle` (today's
  crowd), `poke` (what a doodle does), `meet` (two doodles together), `stroke` (scribbles), `helper` (picture or things to
  count). Styles in `trace.css`; `tr-nar` / `tr-low` classes (set from the stage size) hold the phone layouts.
- Art: `art-src/trace/` (`wax.py` crayon kit, `doodles.py`, `make.py` with paper, ground and buttons).
  `python3 art-src/trace/make.py`, then `python3 tools/art/pack.py trace --quality 76`. `EYES` in trace.js comes from
  `art-src/trace/eyes.json`: copy it again if a face moves.

## Done (covered by tests)
- **Dec 29 2026, crayon notebook (seen in `tools/shots` pictures and jsdom smoke; no browser run yet):** own crayon art for
  all 26 letter words, the quiz words, 25 doodles, crayons, buttons, tile. Friends differ each visit, look at the finger,
  blink, react. Together: sun + cloud (rainbow), sun + moon (black night paper), cloud + flower (it grows), key + house,
  dragon + anything, friend + rocket / umbrella / bus / hat / food, cat + yarn. Numbers show things to count and poke.
  The ladybug, flower and rainbow ribbons below were replaced by the car, the flag and wax. Quiz pages are a card on the
  same page with the doodles alive around it.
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

## Keep (Dec 29)
- The start marker stays green: the spoken hint says "Start at the green dot!".
- Nothing may be drawn over the road except a doodle in the hand.
- Not done: tried only in the picture rig, not on a real tablet; scribbles are not saved between visits.

## Several children at once
Yes with 👫 Two: two lanes, each with its own letter and its own tracing finger. In one lane, any finger that touches
down on the current point takes the trace over. The tap activities accept any finger.

## History
- **Dec 31 2026, sound check:** the next letter waits until the voice has finished with the last one; Discover says "Tap any letter!" (any tap is right there); two players hear both letter names, left one first; "Come and join the parade!" is part of the letter line, so it no longer cuts it off; switching mode or letter stops the old line. Recordings: A said "eye" and F said "E-F-F" in every line, and 11 letter sounds were wrong; all recorded again. Checked in simulated play (`tools/voice-timing`) and by speech recognition, not by ear.
- **Dec 30 2026, voice:** letters are always asked for in a sentence ("Can you find the letter S?", "What letter does it start with?"), so a bare letter name is never mistaken for a word. When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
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
_Checked against the code on 2026-12-31._
