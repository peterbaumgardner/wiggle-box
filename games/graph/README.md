# Graph Rider (`graph`)

**World (Dec 29 2026):** a glossy candy valley; the track is a yellow wafer rail and gummy bears ride it.

**What it is:** a function is a roller-coaster track. Shape the equation so a rider on the track collects every star.
**Home tile:** Math Lab · ages 8+ · "Bend the track with equations. Ride through the stars."

## How it plays
- Five families: Line (y = mx + b), Parabola (y = a(x − h)² + k), Wave (y = A·sin(Bx) + D), V shape (y = a|x − h| + k)
  and Growth (a·rˣ).
- Lines start flat (all stars at one height), then gentle slopes, then any slope; V shapes and parabolas start with
  simple steepness too (counted per family, this visit).
- One finger slides the whole track; the pink dots change its shape (Growth has two: a at x = 0, and r). Two fingers
  twist (slope) or pinch (steepness). Ride sends the rider; slope and area show during the ride.
- Keyboard: arrows slide, +/− bend, Space rides, 1-5 pick a family.

## Code map
- `graph.js`: `FAM` table (parameters with ranges, the function, its derivative, the equation as HTML, a level
  generator). Styles in `graph.css`; pictures are placed in the "candy valley" section. Test hook: `GAMES.graph._debug` (q, target, stars, setQ, ride, FAM...).

## Done (covered by tests, `13-math-lab` › 17 Graph Rider)
- **Dec 29 2026, speed (measured in `tools/shots`, not on a tablet):** kept pictures go on pixel for pixel, the chocolate river is two kept strips that slide, ride numbers change 15 times a second: about 23 to 8 ms a frame. When a slow tablet runs two steps for one picture, only one is painted.
- **Dec 29 2026, candy coaster (seen in `tools/shots` pictures and the Node smoke test, not in a real browser or the Playwright suite):**
  - Art: `art-src/graph/make.py` draws every picture (four gummy bears x four moods, three wafer carts, star sweets, gingerbread
    boy, cupcake, ice-cream mountain, gumdrops, lollipops, clouds, sun, fish, duck, chocolate river, toys, icons), packed into
    `art/atlas.webp` + `bg-candy`. The theme is `graph.css` (Lilita One, pink stripes, icing, mint).
  - The track bends like jelly towards the new equation (`qv` is only what is drawn), sugar sticks grow under it, and the parked train
    sits on it: the bears throw their arms up while it moves. Axes are candy canes, numbers sit on little sweets.
  - Sandbox: a wafer tray with five toys to drag out (jelly, doughnut, marshmallow, chocolate, popper). On the track they change the ride
    (bounce, loop, squash, chocolate hats, confetti); in the river they float; the gingerbread boy eats them, the cupcake wears them, a
    cloud carries them. Back on the tray = put away. At most 12 at once, not saved.
  - Tap the train for a fun ride: it collects stars and can win, but a miss says nothing and logs nothing.
  - Things to poke: sun, clouds (rain sprinkles), ice-cream mountain (erupts), lollipops, canes, gumdrops, gingerbread, cupcake, river,
    duck, stars, the track itself.
- Dec 28 2026 (not yet in the test suite): **ages**: under 7 (and a guest, who is 4 by default) gets no steepness or area
  card and no star coordinates; young players (named under 9, or a guest not set to big kids) see no Wave, Growth or
  area card; a guest set to big kids gets the whole game. **Info cards speak**: each card has one recorded-style sentence
  (`<p class="note">`) that is read aloud when the card opens.
- Dec 28 2026 (not yet in the test suite): **a fun rider**: a round yellow rider with ears in the cart, with faces (smile,
  an O when fast, ^ ^ on a star, a puzzled look, one brow up and a small o, after a miss), arms up when fast, squash on launch, stretch with speed, a hop on each
  star, a rainbow ribbon trail and sparkles; a star counter in the corner where each star jumps when caught; a full win
  ends with a flip, bounces and three star fireworks. "Here we go!" on the first ride.
- Dec 26 2026 (not yet in the test suite): a ride says how many stars were missed or that it got them all; Wave and Growth are hidden for named players under 9.
- **Dec 25 (not yet in the test suite):** sky with drifting clouds and hills; the rider is a cart with spinning wheels and a rainbow trail, and a little gravity (slower uphill, faster downhill, a grin and speed lines when fast); stars collected climb a chime ladder with star bursts; ▶ Ride glows and chimes once every star is on the track; missed stars show a red line and "too high / too low by n"; sticker at level 4; the helping hand points at the pink dot or at Ride.
- Every drag feeds the pet. (Dec 2026, not yet in the test suite.)
- In every family the target track is reachable on the control grid and riding it collects every star.
- Missing a star fails the ride with a hint; slope and area during the ride are right.
- Dragging the track and its pink dots changes the equation; Growth has a dot for a and one for r.
- Extreme settings never show NaN or Infinity.

## Several children at once
One track: fingers act as one- and two-finger gestures on it, not as separate players.

## History (audit)
- **Dec 30 2026, voice:** shorter opening line. When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- 2026-12-28: the rider frowned after a ride that missed a star; it now looks puzzled (one brow up, a small o mouth).
- Dec 28 2026: "{n} stars were missed" went through a ternary, so it was never recorded and only the second sentence
  played: now `learn.say` for one star and `learn.sayN` for more. A finger moving before the first frame threw (`P`
  unset): guarded. Waves and Growth were hidden from guests set to big kids too (the tests play as one): now shown.
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- The growth curve had no handle for its starting value, so some levels could only be solved by luck: fixed with the
  second dot. A stale timer could fire after a level change: fixed (timers tied to the ride).
- Dec 26 2026 (critic panel fixes): Practice is logged on touch, not every frame; rides log a win or a miss.

## Not done / known gaps
- Levels are random within each step of the lesson order; the step resets each visit (not saved per child) and the
  families themselves have no order (lines, then V, then parabolas is still upgrade 3).
- No `learn.level` adaptive difficulty.
- The new card sentences and lines need recording (tools/voice-lines.mjs, make-voice.py) before they are heard.
- The rider and cards have not been seen in a real browser yet.

## Keep it this way
- Toys and pictures never touch the maths: they only lift, turn or squash the drawn train and set `ride.v` inside its usual range. Stars are judged from `q`, not `qv`.
- The hints talk about "the yellow track" and "the pink dot": keep those colours.
- The pink dots win over toys under the finger; the two starting toys sit at x = 1 and 5, where no star is ever placed.
- Every generated target must stay reachable on the control grid (the test checks every family).

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ● · Creative ○ · Critical ◐
**Aims at ages:** 8-10+ · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 1 · Social 1

What it teaches now:
- Five function families (line, parabola, wave, V, growth) shaped by dragging; riding the track collects stars; slope and area shown.

Upgrades, most learning first:
1. **Draw it first** (`think.predict`, `math.graphs`): the child sketches where they think the track goes, then sees the real one.
2. **Story graphs** (`math.graphs`, ages 7-8): "the rider climbs slowly then fast" picks a shape; no equations needed.
3. **Lesson order** (`learn.level`): lines first, then V, then parabolas, waves and growth.
4. **Name the parameters** (`talk.explain`): "m makes it steeper" shown when a handle is dragged.

"Talk about it" questions (`learn.talk`):
- What would the track look like if the rider went faster and faster?
- Where do you see curves like this in real life?
- What does the number in front of x do?

---
_Checked against the code on 2026-12-30._
