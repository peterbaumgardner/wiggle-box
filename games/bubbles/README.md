# Bubble Pop (`bubbles`)

**What it is:** a coral reef full of fish. Bubbles drift up carrying letters, numbers, animals or colours; pop one and what
was inside comes out alive and stays to play with. The simplest game in the box, for the youngest children.
**Home tile:** Play & Learn · ages 2+ · "Pop letters, numbers and animals"

## How it plays
- Four modes (chips at the top): ABC (A-Z in order, "A is for Apple"), 123 (1-10 with stars), Animals, 🌈 Colours.
- 🔍 Find shows what to hunt for; 👂 Listen is the same hunt by ear only ("Can you find B?"), for children who can't read yet.
- 🍯 My jar (bottom right): each letter, number, colour or animal a child pops for the first time flies into their own jar
  and stays there between visits. A full jar is a party, a star and a sticker. One jar per mode.
- Up to 8 bubbles at once; each pop shows a floating label and confetti; every 10 pops earns a star.
- Keyboard: type the letter or number you see, or Space to pop the nearest bubble.

- The reef is a sandbox under the bubbles: poke anything on the sand, drag fish, animals and toys, hold still on a toy to
  catch it in a new bubble, lead the fish with a moving finger.

## Code map
- The reef: one canvas (`.bub-reef`) behind the bubbles that covers the whole screen, header too. Lists `props` (on the sand),
  `fish`, `items` (toys and swimming animals), `crab`; `layout()` places them (one list for wide, one for tall screens);
  `poke()`, `pokeThing()`, `dropped()` (two things together), `merge()` (two bubbles), `release()` (what a pop lets out).
  Test hook: `_debug.reef`, `_debug.hold(name,x,y)` puts a toy out.
- Pictures: `art-src/bubbles/` (python3 make.py, then `tools/art/pack.py bubbles --quality 74`): `kit.py` is the airbrush
  (no outlines: gradient, blue shade below, sea light on top, spray grain), `fish.py`, `animals.py`, `things.py`, `reef.py`,
  `ui.py`, `scene.py`. Fish are drawn with empty eyes; `EYE` in bubbles.js (from eyes.json) says where the pupils go.
- `bubbles.js`: each bubble is a `<button>` moved with a CSS transform; `place(b)` sets its position the moment
  it exists. Words and pictures come from `LETTERS`, `NUMW` and `ANIMALS` in `js/data.js`.
- Styles in `bubbles.css` (`.bub-*`; the base `.bubble` in `css/app.css`). Test hook: `GAMES.bubbles._debug` (bubs, pops,
  target, found, mode, ear, `jar()` = what is in this mode's jar, `spawn(kind)`).
- The jar is kept with `learn.firsts('bubbles.jar.<mode>')` (per child; with two children together it shows what both have).

## Done (covered by tests, `12-play-and-learn` › 07 Bubble Pop)
- Dec 29 2026, speed (seeded before/after pictures, smoke test): plants and corals are kept as ready pictures, a quiet reef is painted every second frame, no page measuring per frame.
- **Dec 29 2026, Coral reef (looked at in tools/shots, jsdom smoke; no real browser yet):** new world and all new pictures: 91
  airbrushed ones (6 reef fish, 7 colour fish, 2 schools, turtle, seahorse, jelly, ray, angler, all 20 animals and all 26
  letter pictures, anemone, clam, chest, crab with a brush, diver's helmet with an eel, corals, weed).
  Pops release their picture: animals paddle in swim rings, things sink and stay as toys, a 5 hatches five little fish,
  colours become colour fish. Pokes: anemone shuts, clam opens and gives a pearl, chest burps bubbles, tubes play notes, weed
  hides fish, table coral drums, eel peeks, puffer puffs, volcano erupts, rainbow recolours the fish, queen calls them, nose
  sneezes. Together: key + chest = gold; thing + chest = burped back in bubbles; thing + clam = chewed and spat out in a new
  colour (food = pearls); thing or fish + crab = painted; moon at the top = night, sun = day; X-ray over a fish = its bones;
  fruit = fish come and eat it. Blown bubbles and a giant's little ones melt together (1 + 1 = 2, red + blue = purple).
  Mirrored or not, five moods of light, other fish and toys each visit.
- **Dec 28 2026 (jsdom smoke only, no Playwright test yet):** 👂 Listen round: the card shows a wiggling ear, the voice
  asks "Can you find B?" (letters, numbers 1-9, colours, animal names), a tap on the card says it again, a right pop shows
  the answer on the card for a moment, two wrong pops or 9 s make the right bubbles glow, five finds give a star ("You listened so
  well!"). 🍯 My jar: a glass jar that fills from the bottom with marbles; each first pop arcs a marble into it with a
  clink and the jar squashes; tap the jar to rattle it and hear how many are inside; full jar = gold jar with a ⭐, confetti,
  fanfare, star and a sticker. Uses `learn.firsts`, so it is each child's own and lasts between visits.
- Fixed: turning Find off right after a new target no longer throws (the spoken target now checks it still exists), Dec 26 2026.
- A gold bubble sparkles but pays no star (luck), Dec 26 2026.
- **Dec 25 overhaul (not yet in the test suite):** a sunny sky over the sea (sun, drifting clouds, waves); real-looking
  wobbly bubbles that nudge each other and burst with drops and a note of a rising tune; 🌈 Colours mode; 🔍 Find it (a
  target card, five finds for a star; glow hints at first, then lower-case letters, dots to count and no glow, adaptive with
  `learn.level`); hold a finger on the sky to blow your own bubble; rare golden bubbles (a star), rainbow bubbles (chain
  pops) and giant bubbles that split (A into a's, 3 into three 1's, purple into red and blue). Helping hand points at a bubble.
- 👫 Two-kid zones: a line down the middle, bubbles alternate sides, each side fills its own ten dots for a star. (Dec 2026, not yet in the test suite.)
- Bubbles float up; a tap on a bubble pops it, a tap just outside its round edge doesn't.
- ABC, 123 and Animals modes; ten pops earn a star; rapid taps all count.
- `30-learning`: a pop records its letter in the learning layer.

## Several children at once
Yes: any finger pops any bubble, and 👫 splits the screen into two zones with their own counts.

## History
- **Dec 30 2026, voice:** finding rounds ask "Can you find ...?" from shared clips; counts are the number alone. When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 28 2026: Find's card no longer only works by reading: 👂 Listen added; Find's target line now goes through one
  `sayTarget()` (numbers in Listen use `learn.sayN`).
- Bubbles flashed in the top-left corner for one frame when made: fixed (commit "Bubble Pop: place each bubble when it
  is made").

## Not done / known gaps
- The reef has only been seen in tools/shots (desktop, phone and tablet upright), not on a real tablet: check the speed with many fish, and touch feel.
- Phone held sideways not looked at.
- No speed setting (Find and Listen do get harder with `learn.level`).
- Listen uses letter *names*, not letter sounds (/b/): sounds need new recordings (Learning plan 1).
- The jar in two-kid zones is shared: it shows only what both children have popped, not one jar per side.
- A full jar stays full; there is no second jar to fill after that.
- The jar sits over the bottom-right corner, so a bubble passing behind it can't be tapped for a moment.

## Keep it this way
- No outlines, no emoji on the reef; keep the animals' emoji as the hidden label in the bubble (tests read it).
- In Find the letter bubble shows no picture (it would give the answer away).
- Bubbles only melt together when both are `mergy` (blown, or out of a giant), so the drifting ones never vanish by themselves.
- Keep the hit test round (a tap in the bubble's square corner must not pop it).

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ● · Reading ● · Talking ○ · Maths ◐ · Creative ○ · Critical ○
**Aims at ages:** 2-5 · **Four pillars (estimate, 0-3):** Active 2 · Engaged 3 · Meaningful 1 · Social 1

What it teaches now:
- Letter-name and letter-word links (A is for Apple) in order A-Z; numbers 1-10 with that many stars; animal names.
- Quick, accurate tapping on moving targets (motor.tap).
- Wired to the learning layer: each pop records `reading.letters`, `math.count` or `talk.vocab`; a "Talk about it" question after 10 pops.

Upgrades, most learning first:
1. **Sound mode for 4-6s** (`reading.sounds`): bubbles say the letter *sound* (/m/), and a picture in the corner shows what to find ("pop the one that starts like 🌙"). Adaptive with `learn.level` from 2 choices up to 4.
2. **Count-and-pop sets** (`math.count`, rule 6): a bubble carries 4-10 dots; the total is said when it pops; at higher levels pop the bubble with *more*.
3. **Number line floor** (`math.numberline`, rule 11): popped numbers drop into their place on a 1-10 line along the bottom.
4. **Own-name letters** (`reading.letters`): a grown-up can type a child's name in the grown-ups view; those letters appear more often.
5. **Zones for two children** (rule 9): left and right halves each get their own stream in 2-player mode.

"Talk about it" questions (`learn.talk`):
- Which letter does your name start with?
- Can you count five things you can see right now?
- Which animal would you like to be? Why?

---
_Checked against the code on 2026-12-30._
