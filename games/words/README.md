# Word Builder (`words`)

**What it is:** spell the picture. A picture (🐱) and empty slots; tap letter tiles in order to spell the word.
**Home tile:** Play & Learn · ages 5+ · "Spell the picture, letter by letter"

## How it plays
- Two lists: 28 three-letter words and 23 four-letter words, each with a picture, each living in one picture room. The length follows the child
  (`learn.level('reading.spelling')`: after three perfect words, 4-letter words and one more decoy letter per level)
  until a child picks a length with the chips.
- The right letter fills the next slot; a wrong one shakes; after two misses a hint lights the next letter.
- Tapping the picture lights the next letter too. Keyboard: type the letters.
- A finished word earns a star and a new round, and its picture flies into its room.
- Picture rooms (🐮 farm, 🍎 kitchen, 🧸 house, 🌳 park) along the bottom: shadows of the words still to make, made ones
  in colour. Tap a room tab to fill that room; tap a shadow to spell that word next; tap a made thing to hear its word.

- **The picture (Dec 29):** one wide sticker-scene panorama (jungle, farm, doll's house, town park, seaside) fills the
  screen. Drag an empty spot to pan. Every word made becomes a die-cut sticker that lives there: drag it, pinch it or hold
  it to grow it, tap it and it does its own thing. White gaps are words still to make; tap one to spell it.
- **🧱 Free (letter blocks):** the whole alphabet. Tapped letters line up; dragged ones become blocks in the picture. Any
  word we know, typed or built from blocks side by side, appears as its sticker.

## Code map
- `words.js`: `W3`, `W4` word lists, `FAM` rhyme families, `ROOMS` (words per room and the lines said), `sayOut`/`after`
  (sound-out paced by the voice). Styles in the shared `css/app.css` (`.pic`, `.slots`, `.slot`, `.tiles`, `.lt`) and `words.css`.
- Test hook: `GAMES.words._debug` (W3, W4, FAM, word, posn, tiles, mode, fam, shelf, ROOMS, room).

- `SCENE` in `words.js` (canvas): `HOME` (where each word lives), `SIZE`, tag sets (`BEAST`, `FOOD`, `WEAR`, `RIDE`...),
  `act` (what a tapped sticker does), `together` (what two stickers do), `POKE` (scenery areas), `chain` (blocks to words).
- Art: `art-src/words/` (`kit.py` shared shading and die-cut edge, `animals.py`, `things.py`, `props.py`, `scene.py` the
  panorama). `python3 art-src/words/make.py`, then `python3 tools/art/pack.py words --quality 82`. `EYES` in words.js comes
  from `art-src/words/eyes.json`: copy it again if a face moves.

## Done (covered by tests, `12-play-and-learn` › 12 Word Builder)
- **Dec 29 2026, sticker scene book (seen in `tools/shots` pictures and jsdom smoke; no browser run yet):** own art for all
  67 words, panorama, letter blocks, 40 props and buttons, tile. Starter stickers differ each visit. Things that react:
  hat on an animal, animal on a bus, food and an animal, animal in bed or box, sun + rain (rainbow), sun + moon (night),
  hen + egg, cat + fish, frog + bee, fan + kite, drum + everyone. Where stickers stand is saved in
  `wb-words-scene-<id>` (new key; `wb-words-<id>` is unchanged). The room shelf became the album (📖 button) and the gaps.
- **Dec 28 (not yet in the Playwright suite; jsdom-checked):** picture rooms. Four themed rooms fill a scene as words
  are made, from the same per-player shelf (`wb-words-<id>`, no new storage), so a non-reader sees what's left as
  shadows. Spelling rounds pick a shadow of the current length from the open room first; a full room says its line
  ("The farm is full of animals!"), gives a star, a party and a sticker (`words.room.<id>`), and the next round moves to
  the next room with shadows. A new word's picture flies into its spot ("Welcome to the farm!"); from 👀 Read it lands on
  its room's tab. 15 new words (nut, bun, ham, box, toy, pen, van, jet, pear, rice, soup, sock, book, door, drum).
- **Dec 28:** sound-out paced by the voice: each slot lights, says its sound or letter name (`{now:true}`), and the next
  waits until the clip ends (at least 420 ms, at most 800 ms); tile taps cut the previous letter instead of queueing.
- **Dec 25 overhaul (not yet in the test suite):** letters fly into their slots, the word is sounded out slot by slot
  and the picture dances; 🎵 Rhyme (word families: 🐱 cat → pick the first letter to make hat, bat, rat; `reading.sounds`);
  👀 Read (read the word, tap the matching picture among look-alikes; `reading.words`); 📚 a shelf of every word made, kept
  per player in `wb-words-<id>`, a star every ten words. Styles in `words.css`.
- Every word in both lists is a real lowercase word with a picture.
- Spelling rounds in both lengths: right letters fill, wrong ones shake, two misses show a hint.
- The picture button lights the next letter; the keyboard can spell.
- `30-learning`: after three perfect words it moves on to 4-letter words (unless a length was picked); spelling and
  words are recorded in the learning layer.

## Several children at once
Tap-based on one shared word: it's a take-turns game.

## History
- **Dec 31 2026, sound check:** the sounding-out steps wait up to 1.3 s for the sound before. Recordings: the sounds for a, e, i, f, l, m, n, r, s, v, z and x were wrong (the letter's name instead of its sound); all recorded again. Checked in simulated play (`tools/voice-timing`) and by speech recognition, not by ear.
- **Dec 30 2026, voice:** "Cat. Can you spell it?", "What else rhymes?", "They rhyme!". When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 28: clips queued behind the 420 ms slot lighting (Dec 26 re-score, words.js:64), so sounds ran seconds behind the
  glow and the next word's prompt piled on: fixed (voice-paced `sayOut`, next round chained after it). The talk question
  is now said after the word, not over the sounds. The round picker could loop forever with a one-word pool: fixed.

## Not done / known gaps
- No longer words; 🎵 Rhyme words (rat, log...) have a place in the picture but no album page.
- Gaps for the jungle and the sea are few: most words belong to the farm, house and park.
- The scene has not been tried on a real tablet (speed with 60 stickers, pinch feel).
- New Dec 28 lines (room lines, new words' "Can you spell nut?") have no clip until `tools/make-voice.py` is run.
- Rooms show what's left as shadows, but there's no reward past four full rooms.

## Keep it this way
- A new word needs a sticker in `art-src/words`, a `HOME` place, a `SIZE`, and tags if it should react.
- `wd-nar` / `wd-low` classes (set from the stage size) hold the phone layouts, not media queries.
- Emoji in `W3`/`W4`/`FAM` are data for the tests; nothing on screen uses them.
- Every word needs a picture a young child recognises (the test checks every entry has one).

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ● · Talking ○ · Maths ○ · Creative ○ · Critical ○
**Aims at ages:** 4-7 · **Four pillars (estimate, 0-3):** Active 2 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Spelling 36 picture words (20 three-letter, 16 four-letter) with letter tiles; hints after two misses.
- Wired to the learning layer: each word records `reading.words`; each finished word records `reading.spelling` (perfect or not); after three perfect words it moves on to 4-letter words and more decoy letters (unless the child picked a length); a "Talk about it" question about first sounds.

Upgrades, most learning first:
1. **Sound it out** (`reading.sounds`): with voice on, each tile says its sound when touched, and the finished word is blended slowly then said.
2. **Word families** (`reading.spelling`): cat → hat → bat: change one letter to make the next word, with a picture for each.
3. ~~More words and themes~~ (done Dec 28: four picture rooms, 51 words). Next: a fifth room, longer words.
4. **Use it in a sentence** (`reading.sentences`, ages 6+): the finished word drops into a short sentence with a picture.
5. **Bring words back** (rule 7): words spelled yesterday return first today.

"Talk about it" questions (`learn.talk`):
- What else starts with the same sound as this word?
- Can you think of a word that rhymes with it?
- Where have you seen this thing?

---
_Checked against the code on 2026-12-31._
