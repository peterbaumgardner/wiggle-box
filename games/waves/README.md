# Wave Lab (`waves`)

**What it is:** three wave toys: a pendulum (and a pendulum wave), a ripple tank with interference, and a vibrating
sound string you can hear.
**Home tile:** Science Lab · ages 8+ · "Swing pendulums, make ripples, see sound."

## How it plays
- **Pendulum:** drag the bob to set length and angle, let go to swing; choose the world (Moon, Mars, Earth, Jupiter);
  a pendulum-wave option with many strings.
- **Ripples:** tap to add a drip source (up to 4; tap one to remove it); watch crests and calm interference stripes.
- **String:** pluck it; harmonics n × f with n + 1 nodes, played as a real tone.

## Code map
- `waves.js`: three simulations `PD` (pendulum), `RP` (ripples), `ST` (string). The string's oscillator fades out and
  really stops, even after leaving the game, and the sound button silences it.
- Look: `waves.css`, pictures `waves-art.js`; `sp()` draws a picture and its eyes (table `EYE`: they follow the last finger and blink); `paintStill` paints sky and mountain once. Test hook: `GAMES.waves._debug` (PD, RP, ST, setMode, t, mode, dims).

## Done, Dec 29 2026: the woodblock sea (looked at in tools/shots pictures and played in jsdom; not in the test suite)
- **Dec 29 2026, speed (software canvas rig, not a real tablet):** drawing went from about 13 to 7 ms a frame. Upright pictures are scaled once and copied; the pond water, koi and lily pads are repainted every other frame or when they have turned. When a slow tablet runs two steps in one frame, only one is drawn.
- **One world, three prints.** Pendulum: toys hang on ropes under a temple roof over a rolling sea with a great wave, a mountain, a pagoda isle, a heron, a crab, a drum and a boat. Ripples: a pond from above. Sound string: a string between two dragon posts at night, and a whale that sings it.
- **Pendulum toys:** the middle rope is `PD` (exact, always the one measured). Two to four more ropes (`HX`) carry other toys with their own length and swing; every finger can grab, stretch and throw its own. Seven toys (lantern, bell, monkey, daruma, octopus, teapot, fish) are dealt at random; the two left over sit in the boat: drag one to a rope, or tap it to send it to the middle rope.
- **Surprises** (only for a swing a child made in the last 9 s): lantern + bell = evening falls and every lantern lights; monkey + any toy = the monkey jumps across and they change ropes; a toy dipped in the sea splashes, and the crab may ride along; the teapot fills and pours; a dipped lantern hisses out. Three picture riddles (challengeCards) show some of them.
- **Pokes:** sun/moon (day and night), clouds, mountain, isle, great wave, sea (fish jump), boat, heron, crab, drum. Moon, Mars and Jupiter have their own skies; the earthly sky is one of four at random.
- **Pond:** five flat inks for the water; floating lanterns are the drips (tap to add or remove, drag to move). Splashes from fingers, frogs and rain are extra rings that fade. Lily pads, leaves, buds, frog and turtle ride the waves and can be dragged; koi dart from splashes and come to a finger that stays; the rain cloud opens the buds; a dragonfly near the frog gets the tongue.
- **String:** birds sit on the n + 1 still points (tap one: it sings its harmonic), numbered lanterns hang where the string swings most, the near sea takes the string's shape, the whale is bigger for low notes and opens its mouth while it sounds.
- Numbers are quieter: length and angle show while a finger holds the rope or the panel is open; energy tubes only while the panel is open.
- **Art:** `art-src/waves/make.py` draws everything (88 pictures, eyes in eyes.json); pack with `python3 tools/art/pack.py waves --quality 76`.

## Done (covered by tests, `16-science-labs` › 28 Wave Lab)
- **Dec 28 (not yet in the test suite):** 🥁 Match the beat is matched by ear: while the drum plays, the bottom readout says "Listen to the drum!" instead of "drum 2.0 s · swing 1.8 s", and the panel swaps the period formula and stopwatch for a 🥁 Listen card (keep time with the drum, longer = slower) and a tries count. The numbers come back when the drum stops or the match is made.
- 🥁 Match the beat (Pendulum, Dec 26 2026, not yet in the test suite): a drum beats at a period chosen by `learn.level('think.cause')` (2, 1.6, 2.6, 1.2, 3 s, Earth gravity); drag the string longer or shorter; each lift says "Too fast! Make the string longer." or "Too slow!"; within 6% wins (a star once per beat, kept); the drum pulses and the swing time sits beside the beat time. Ripples are worked out every other frame.
- **Dec 25 (not yet in the test suite):** 🤔 Guess (Pendulum): the string is about to get longer or shorter; guess 🐇 faster or 🐢 slower, then watch (`think.predict`; right = fanfare and a sticker).
- Dropping a source or changing the tone feeds the pet. (Dec 2026, not yet in the test suite.)
- Pendulum period matches T = 4√(L/g)·K(sin θ/2) on four worlds; big swings take longer by the right amount; energy is
  conserved.
- Pendulum wave: string lengths give 40, 41, … 51 swings a minute.
- Ripples: crests are λ = v/f apart; two drips make calm stripes where waves cancel.
- String: harmonics are n × f, nodes are n + 1, and the tone really stops.

## Several children at once
Ripples: every finger can add or remove sources. Pendulum and string: one pendulum / one string, so fingers share it.

## History (audit)
- Dec 30: the texture behind the header and toolbars never loaded in a real browser (asked for from `css/art/`), only its plain color; fixed in the game's CSS.
- Dec 28 2026: the on-screen "drum 2.0 s · swing 1.8 s" (and the panel's period) let a reader match numbers instead of listening; both are hidden during the match.
- Turning sound off, or leaving the game, left the string humming: fixed (audit D18).
- Dec 26 2026 (critic panel fixes): Ripples now spread out from each drip at the wave speed instead of appearing everywhere at once. One guess box at a time.

## Not done / known gaps
- The water is look-ups per pixel (about 90,000 cells every other frame): not timed on a real cheap tablet.

## Keep it this way
- Nothing decorative may change `PD`, `RP.sources` or `ST`: a bump pushes only the other toys, never the middle pendulum.
- Water colours: the blue channel is 200 where the water is flat, higher on crests, lower in troughs (the ripple tests read it).
- Any long sound must register in `soundHooks` (see `js/sound.js`) so the sound button and a hidden tab can stop it.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ◐ · Creative ◐ · Critical ◐
**Aims at ages:** 7-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Pendulum period on four worlds, pendulum waves, ripple interference, string harmonics you can hear.

Upgrades, most learning first:
1. ~~Predict the swing~~ (done Dec 25) (`think.predict`): longer or shorter string: faster or slower? Choose, then see the count.
2. **Count swings** (`math.count`, `math.measure`): a big swing counter and a timer; "10 swings in 20 seconds".
3. **Make music with the string** (`create.music`): harmonics as notes children can play in order.
4. **Calm and busy water** (`talk.vocab`): words for where waves add up and cancel.
5. **Younger layer**: one pendulum and a "tick-tock" sound, no numbers.

"Talk about it" questions (`learn.talk`):
- Why does a long swing go slower?
- Where do you see waves at home or outside?
- How does a guitar make different notes?

---
_Checked against the code on 2026-12-29._
