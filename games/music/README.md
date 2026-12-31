# Rainbow Piano (`music`)

**What it is:** eight big rainbow keys (C major, C4 to C5) to play freely, learn a song, or play "copy me".
**Home tile:** Play & Learn · ages 2+ · "Play, copy me, and learn a song"

**The world (Dec 29 2026): a rubber-hose jazz band.** 1930s cartoon ink and sepia, one bright colour per singer. Low notes are big
animals and high notes small ones: bull C, lion D, giraffe E, frog F, elephant G, hound A, rabbit B, pig high C.

## How it plays
- **Free play:** every key plays its note; slide a finger across the keys for a glissando.
- **Learn a song:** pick one of nine songs and follow the glowing key; finishing earns a star.
- **Copy me:** listen, repeat the notes; the tune grows by one each time; a wrong note replays it; every third win
  earns a star.
- Keyboard: A S D F G H J K, or 1-8.

## Code map
- `music.js` (small): `N` (notes), `SONGS` (picture, title, notes, spoken title), `SONG` (the one picked); pointer handling by `pointerId` so every finger slides on its own.
- **The band** (one block in `music.js`): `layout()` places everything, `drawSinger()` / `stepSinger()` one singer (`WHO` holds the
  places of eyes, mouth and hat on each head), `drawBand()` the cat, chicken, owls, gramophone and shelf, `pokeBand()` what they do
  when touched, `land()` what a thrown thing does. All on `.mus-cv`, behind the see-through `.pad` buttons.
- Pictures: `art-src/music/make.py`, then `python3 tools/art/pack.py music --quality 82`.
- `music.css`: the theatre look. `layout()` sets `.mus-tall`, `.mus-mid`, `.mus-low`, `.mus-slim` and `--sw` (the width of a stand, which
  places the letters on the medals). Grid basics in the shared `css/app.css` (`.pads`, `.pad`). Test hook: `GAMES.music._debug` (N, SONG, SONGS, seq, pos, mode, locked, inst, tune, rec, band, bpm, throwAt(name, i), scene(point)).

## Done (covered by tests, `12-play-and-learn` › 11 Rainbow Piano)
- **Dec 29 2026, speed (software canvas rig, not a real tablet):** drawing went from about 15 to 12 ms a frame. Upright pictures are scaled once and copied. When a slow tablet runs two steps in one frame, only one is drawn.
- **Dec 29 2026 (looked at in `tools/shots`, jsdom smoke; no Playwright run):** the jazz band. 89 own pictures and a backdrop; no emoji
  left on screen. A mouth stays open while a finger holds its key (the note goes on softly), the neck stretches, the lamps follow.
  - The chicken conducts at the children's tempo: four even notes (or taps on the chicken) set the beat for the cat's drums too.
  - To poke: every drum and cymbal, the cat, the chicken (lays eggs), the owls (throw things), the gramophone, lamps (light changes),
    curtains, the moon, and an empty spot on the wall (a sandbag drops).
  - To throw or drag from the shelf: tomato, cream pie, rose, two of six hats; a tap throws it at somebody.
  - Combinations: three keys held together and everybody links arms; the whole ladder from low C to high C is a curtain call with roses;
    beat + tempo; hats and faces stay as they are until changed.
  - Different each visit: who wears which hat, which hats are on the shelf.
- **Dec 28 2026 (jsdom check, not yet in the Playwright suite):** nine songs, all traditional public-domain children's tunes, notes only: Twinkle Twinkle, Mary Had a Little Lamb, Old MacDonald, Jingle Bells, Hot Cross Buns, and new Row Row Row Your Boat (⛵), Frère Jacques (😴; the low "ding dang dong" is played an octave up, C5 G4 C5), London Bridge (🌉) and This Old Man (👴). Picking a song says its title as a recorded line; the end says "Bravo! You played the whole song!".
- **Dec 28 2026 (jsdom check):** my own tune: ⏺ glows red while recording ("Play a tune! Tap the red button when you are done."), ⏺ again stops, and the tune plays straight back with the keys lighting ("Listen to your tune!"). 💾 Keep / 📂 My makes (js/makes.js) keep up to 8 tunes per child, each shown as a little picture of its coloured notes; opening one plays it. Little mode (under 4) now keeps ⏺ and ▶ but hides Keep / My makes.
- Copy me starts with 2 to 5 notes by learn.level('think.memory') and says how many were remembered; with a child under 4 playing, guitar, kitty and duet are hidden (Dec 26 2026; the recorder was hidden too until Dec 28).
- **Dec 25 (not yet in the test suite):** music words in free play: four notes going up, going down, very fast or very slow get a line ("Going up! Higher and higher!", "So fast!", "Slow and gentle."), at most one every 5 s, spoken the first six times (`talk.vocab`).
- **Dec 25 overhaul (not yet in the test suite):** night-sky stage, notes float up as coloured ♪, Pip the bird sings and
  bobs; five sounds (🎹 piano, 🔔 bells, 🪈 flute, 🎸 guitar, 🐱 kitty; piano unchanged so the tuning test holds); 🥁 a soft
  beat with a walking bass to play over; ⏺ record and ▶ play back a tune; five songs (Twinkle, Mary, Old MacDonald, Jingle
  Bells, Hot Cross Buns) with a 👂 listen button and the next notes shown as dots; Copy me records `think.memory`. The Duet
  keyboard uses `data-k` so `.pad[data-i]` matches one key.
- 👫 Duet: a second keyboard turned to face a child across the screen; a key played on one side glows on the other so they can echo each other. (Dec 2026, not yet in the test suite.)
- All eight keys play the right C-major notes (equal temperament, A4 = 440 Hz).
- Learn a song plays Twinkle Twinkle to the end for a star.
- Copy me: repeat, grow, wrong note replays.
- Sliding a finger plays each key; switching modes leaves no key stuck lit.

## Several children at once
Yes: every finger plays; 👫 Duet gives each child their own keyboard.

## History (audit)
- **Dec 31 2026, sound check:** the kitty voice glides up to the note instead of away from it, so tunes are in tune; Copy me waits (up to 3 s) for the voice before it plays its tune. Checked in simulated play (`tools/voice-timing`) and by speech recognition, not by ear.
- **Dec 30 2026, voice:** shorter mode lines. When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 29, 2026: the night sky, jelly keys and Pip the bird were replaced by the jazz band.
- Dec 28, 2026: the song title and "Bravo" lines were built from the song's name (device voice); they are now recorded literals.
- Dec 28, 2026: emoji newer than Emoji 13 (Android 11) swapped for older ones, so old Android tablets show a picture instead of a box.
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- Lit keys stayed lit after switching mode: fixed.
- Dec 26 2026 (critic panel fixes): Switching modes clears only that mode's timers, so the helping hand and recorder keep going.
- Dec 26 2026 (found by the jsdom smoke test): The 👂 Listen button crashed the song picker (its data attribute was empty, so it fell through to the song code). Fixed.

## Not done / known gaps
- The new songs and kept tunes have no Playwright tests yet (localStorage can't be checked in jsdom).
- Copy me's demo notes are recorded too if ⏺ is on while Copy me plays the tune.

## Keep it this way
- The letter, its colour and its place stay on every stand; the whole column is the key.
- `voiceNote` first plays the note, then the octave (tests read that order); the soft held note comes later and only while held.
- No `shadowBlur`, `filter` or gradients per frame; textures are baked into the pictures.
- Notes must stay in tune: the test checks every frequency.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ● · Reading ○ · Talking ○ · Maths ◐ · Creative ◐ · Critical ◐
**Aims at ages:** 2-7 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 3 · Meaningful 2 · Social 1

What it teaches now:
- Eight in-tune C-major notes; following a glowing melody (Twinkle Twinkle); Copy me memory sequences that grow (`think.memory`).
- Glissando with any number of fingers.

Upgrades, most learning first:
1. ~~Make your own song~~ (done Dec 28: record, play back, keep up to 8 per child).
2. ~~High and low, fast and slow words~~ (done Dec 25).
3. **Rhythm echo** (`motor.timing`): clap-back rhythms on one key, adaptive with `learn.level`.
4. **Number songs** (`math.count`, `math.patterns`): songs that count up the scale and patterns (do-mi-do-mi).
5. **Copy me adaptive start** (`think.memory`): start length from `learn.level` so older children begin at 4 notes.
6. **Duet zones** (rule 9): two half-keyboards in different colours for two children.

"Talk about it" questions (`learn.talk`):
- Which notes sound happy? Which sound sleepy?
- Can you hum the song back without the piano?
- What song should we learn next?

---
_Checked against the code on 2026-12-31._
