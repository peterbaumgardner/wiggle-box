# Firework Sky (`fireworks`)

**What it is:** a lantern festival in an ink-dark harbour. Tap the night sky to launch fireworks that burst into named colours, shapes, or numbers you can count.
**Home tile:** Play & Learn · ages 2+ · "Tap for colors, shapes and counting fireworks"

## How it plays
- Three modes: Colors (each burst names its colour), Shapes (bursts form shapes), Count (bursts count up to ten; ten
  earns a star).
- Tap or scribble anywhere: every tap launches a rocket toward it. If the sky is empty for a while, one launches by itself.
- In Colors and Shapes, a counter of powder pots (or paper shapes) stands on the pier: tap a colour (or a shape) and every firework is that
  one until you change it; 🎲 goes back to surprises.
- My sky: eight bursts (a held, big burst counts two; a finished pattern, a count to ten or a right "How many?" add more) make
  a show, and a show earns a star that shoots into the child's own night sky. Six stars join into a star picture
  (dipper, house, W, kite, crown). Kept per child between visits; at most six new stars a day, five pictures in all.

- The harbour is a sandbox: light and drag lanterns, poke the crowd, the cat, the drum, the moon, the houses and the water,
  draw with a sparkler, fill a rocket.

## Code map
- The harbour is one block near the top of `fireworks.js`: lists `lamps` (on the strings), `fly` (lanterns in the air),
  `crowd`, `town`, `lotus`, `boat`; `place()` lays it out (wide and tall), `hitAt()`/`touch()`/`drag()`/`letGo()` are the fingers,
  `drawWater()` mirrors the finished sky in rippling bands. Sparks are drawn on their own fading canvas (`lc`).
- Pictures: `art-src/fireworks/` (python3 make.py, then `tools/art/pack.py fireworks --quality 80`): `kit.py` has the ink, cloth and
  washi-paper brushes; `folk.py`, `lamps.py`, `town.py`, `scene.py`; `light.py` samples the spark pictures (`PIX`).
- `fireworks.js`: rockets and sparks in arrays, drawn every frame with `g.loop`. Limits: at most 12 rockets and 4,000
  sparks (the oldest are dropped). Styles in `fireworks.css`. Test hook: `GAMES.fireworks._debug`
  (rockets, sparks, count, mode, pat, quiz, sky, show, `showAdd(n)`, pick, `choose(value)`).
- My sky is kept with `learn.firsts('fireworks.sky')`, ids `k.j:c.s@MMDD` (picture, star, colour, size, day); read back per
  child through `learn.dataFor` (children together see everyone's stars).

## Done (covered by tests, `12-play-and-learn` › 13 Firework Sky)
- Dec 29 2026, speed (seeded before/after pictures, smoke test): the lake mirrors one small copy of the sky, buildings, pier and big glows are kept as ready pictures, a quiet harbour is painted every second frame.
- **Dec 29 2026, Lantern festival (looked at in tools/shots, jsdom smoke; no real browser yet):** new world, 75 pictures. Every
  third colour burst or so is a picture in light (dragon, fish, cat, flower, butterfly, rabbit). Paper lanterns: tap one on a string to
  light it (all lit = golden rain), pull it off and let it float; tap a floating one and it becomes its picture; two put
  together make a big dragon, butterfly or rabbit; put one on the cat's boat or in someone's hand. The rocket on the pier
  fills with up to four layers of the powders you tap (and a shape): tap it to send it up. A sparkler follows a moving finger, and what it
  draws goes up as a firework. Drum (four beats = a volley), moon rabbit, owl, carp kites, bridge parade, lotus lights,
  jumping fish, windows, a crowd of animals that turns round and cheers.
- **Dec 28 2026 (jsdom smoke only, no Playwright test yet):** pick the next colour or shape (swatches with thick outlines;
  shapes drawn in SVG; the picked one boings and says "Blue!" / "A heart!"; the rocket glows in the picked colour). My sky:
  the next star waits as a dashed ring that brightens with each burst; when the show is big enough a shooting star flies from
  the last burst to its place, lands with a star-shaped burst and "A new star for your sky!"; the sixth star of a picture
  joins the lines, glows, plays a fanfare, gives a star and a sticker ("You made a star picture!"). Star colour = the show's
  most used colour; bigger star for a held burst or three or more colours.
- The 'what comes next' choices are picked once per pattern, so they no longer shuffle under a finger, Dec 26 2026.
- **Dec 25 overhaul (not yet in the test suite):** glowing sprite sparks with trails; burst kinds (peony, golden willow,
  crackling glitter, ring, palm); hold a finger to charge a bigger burst (a ring shows the charge); the show is mirrored in
  a lake; city windows light up as the show goes on; 🔁 Patterns mode (continue AB, AAB, ABC, ABBC colour patterns, then
  launch the colour; `math.patterns`, adaptive); in Counting, after a full count to ten a "How many?" burst with three
  answers for children who count well; five fingers at once launch a finale. Launch now happens when the finger lifts
  (a drag of more than 60 px is a sparkle scribble, not a launch).
- Every launch feeds the pet (skill by mode). (Dec 2026, not yet in the test suite.)
- A tap launches a rocket that bursts into a named colour, shape or number.
- Two hundred frantic taps and scribbles never grow sparks or rockets without limit.

## Several children at once
Yes: every finger launches its own rockets. With two or more children picked (Dec 28), the lake shows two pick strips, one on each half, and a rocket takes the colour or shape picked on the half it is launched from, so each child chooses their own next firework. One child or guests: one strip for the whole sky. Checked in jsdom with two players picked (scratch script, not in the suite).

## Not done / known gaps
- The harbour has only been seen in tools/shots, not on a real tablet: check the speed (the water mirrors the canvas in 22 bands every frame).
- On a phone the opening hint covers the moon for a few seconds. Phone held sideways and the two-children counters not looked at.
- Guests count as one child, so two guests share one strip.
- The two half-strips wrap to two or three rows on a narrow phone; not seen in a real browser yet.
- The star pictures have no names said out loud yet.
- Once five pictures are made (30 stars), the sky stops growing.

## History
- **Dec 30 2026, voice:** shape bursts are named with one short line ("A smiley face!"). When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 28 2026: two children shared one pick strip; now one strip per half when two children are picked.
- Dec 28 2026: after a Together sky a child's star list could have gaps, so a new star could aim at a slot they already had and not be saved; the next star now takes the first slot empty in the sky shown (free for every child playing). Pick swatches are at least 48 px and the strip wraps to two rows on narrow phones.
- Dec 28 2026: "No way to choose which colour or shape comes next" closed (pick strip); My sky added.

## Keep it this way
- Lanterns in the air only catch a tap in Colors; in Shapes, Counting and Patterns the tap goes through to the sky.
- Taps on the water and the pier do not launch (they make lotus lights, cheers, drum beats); the sky does.
- Keep the rocket and spark caps: they protect slow tablets when several children tap at once.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ● · Reading ○ · Talking ○ · Maths ◐ · Creative ◐ · Critical ○
**Aims at ages:** 2-5 · **Four pillars (estimate, 0-3):** Active 2 · Engaged 3 · Meaningful 1 · Social 1

What it teaches now:
- Colour names, shape names (bursts form shapes) and counting to ten with a star at ten.
- Tapping and scribbling anywhere; many children at once.

Upgrades, most learning first:
1. **Say and show the total** after each burst in Count mode with the number written large (`math.count`), and count *sets* of 4-10 sparks (rule 6).
2. **Pattern sky** (`math.patterns`): the sky shows red-blue-red-?; the next tap's colour continues or breaks the pattern, and the game says which.
3. **Mix colours in the sky** (`create.remix`): two bursts that overlap make the mixed colour, named out loud.
4. **Spatial words** (`math.spatial`): "high up", "low down", "next to the moon" said for where the firework went (rule 2: spatial vocabulary).
5. **Predict before it bursts** (`think.predict`): at higher levels the rocket pauses and asks "what colour will it be?" by showing two choices.

"Talk about it" questions (`learn.talk`):
- Which colour was your favourite? Why?
- How many fireworks did you make? Count them with me.
- What shape would you like to see in the sky?

---
_Checked against the code on 2026-12-30._
