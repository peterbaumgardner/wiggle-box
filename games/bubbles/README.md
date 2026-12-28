# Bubble Pop (`bubbles`)

**What it is:** bubbles float up the screen carrying letters, numbers or animals; tap them to pop. The simplest game in
the box, for the youngest children.
**Home tile:** Play & Learn · ages 2+ · "Pop letters, numbers and animals"

## How it plays
- Four modes (chips at the top): ABC (A-Z in order, "A is for Apple"), 123 (1-10 with stars), Animals, 🌈 Colours.
- 🔍 Find shows what to hunt for; 👂 Listen is the same hunt by ear only ("Can you find B?"), for children who can't read yet.
- 🍯 My jar (bottom right): each letter, number, colour or animal a child pops for the first time flies into their own jar
  and stays there between visits. A full jar is a party, a star and a sticker. One jar per mode.
- Up to 8 bubbles at once; each pop shows a floating label and confetti; every 10 pops earns a star.
- Keyboard: type the letter or number you see, or Space to pop the nearest bubble.

## Code map
- `bubbles.js` (small): each bubble is a `<button>` moved with a CSS transform; `place(b)` sets its position the moment
  it exists. Words and pictures come from `LETTERS`, `NUMW` and `ANIMALS` in `js/data.js`.
- Styles in `bubbles.css` (`.bub-*`; the base `.bubble` in `css/app.css`). Test hook: `GAMES.bubbles._debug` (bubs, pops,
  target, found, mode, ear, `jar()` = what is in this mode's jar, `spawn(kind)`).
- The jar is kept with `learn.firsts('bubbles.jar.<mode>')` (per child; with two children together it shows what both have).

## Done (covered by tests, `12-play-and-learn` › 07 Bubble Pop)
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
- Dec 28 2026: Find's card no longer only works by reading: 👂 Listen added; Find's target line now goes through one
  `sayTarget()` (numbers in Listen use `learn.sayN`).
- Bubbles flashed in the top-left corner for one frame when made: fixed (commit "Bubble Pop: place each bubble when it
  is made").

## Not done / known gaps
- No speed setting (Find and Listen do get harder with `learn.level`).
- Listen uses letter *names*, not letter sounds (/b/): sounds need new recordings (Learning plan 1).
- The jar in two-kid zones is shared: it shows only what both children have popped, not one jar per side.
- A full jar stays full; there is no second jar to fill after that.
- The jar sits over the bottom-right corner, so a bubble passing behind it can't be tapped for a moment.

## Keep it this way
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
_Checked against the code on 2026-12-28._
