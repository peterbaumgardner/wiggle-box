# Math Art (`art`)

**What it is:** formulas that make pictures: a sunflower (golden angle), spirographs, fractal trees and the Mandelbrot
set.
**Home tile:** Math Lab · ages 6+ · "Turn a formula into art. Find the golden angle."

Opens in free play on the tree, in a stained-glass window. The Quest waits as a small brass plaque under the window.

## How it plays
- **Quest (tap the plaque or the Quest button):** rounds of five challenges that adapt with `learn.level('math.patterns')` (up after three
  right, down after two misses): 0 grow the tree to 2, 4 or 8 tips (➕ ➖, doubling); 1 bigger trees and stars with 3, 4
  or 6 points (drag sideways to change the gear); 2 guess the tips after one more level; 3 stars with 10 or 12 points
  and the golden angle; 4 a mix. Every prompt is a recorded sentence, numbers included (`learn.sayN`), and the tree's
  tips or the star's points are said when they change. 🔊 says it again, ↷ skips (a miss). The plaque shows
  the goal as a picture and a number, a live count and five jewels; free play can win the same goal without entering the Quest. A round with 3 of 5 right ends in a party; its star comes the first
  time each level's round is finished (`learn.firsts('art.round')`). Mandelbrot waits behind 🎓 for guests and under-8s.
- No sliders: you change the art by dragging on it, and the numbers you're changing show on the picture while you drag.
- **Sunflower:** sliding changes the angle and seed count; a golden-angle button finds 137.5°.
- **Spirograph:** pick gear and ring; the star has R / gcd(R, r) points.
- **Fractal tree:** more and fewer levels; counts follow 2ⁿ⁻¹ tips and 2ⁿ − 1 branches.
- **Mandelbrot:** tap to zoom (mouse wheel too); the tapped point is classified in or out.
- Arrow keys change the art in every mode.

## Code map
- `art.js`: the maths and quest first (four modes in `S`), then the window (`plan`, `layPanes`, `build`), who lives there (`C`, `touchToy`,
  `dragToy`, `dropToy`, `meets`), the four pictures, and the frame loop. Styles in `art.css`. Pictures: `art-src/art/make.py` (all our own). Test hook: `GAMES.art._debug` (S, setMode, orbit, mode).

## Done
- **Dec 29 2026, speed (software canvas rig, not a real tablet):** drawing went from about 25 to 14 ms a frame. Upright pictures are scaled once and copied; the stone wall sits in front of the glass instead of a window-shaped clip, and the peacock tail, sunflower head and floor light have their own sheets. When a slow tablet runs two steps in one frame, only one is drawn.
- **Dec 29 2026, stained glass (seen in tools/shots pictures, not on a real tablet):** the whole screen is three leaded windows in a stone hall;
  the picture throws its own colours on the floor. Tree with leaded branches, leaves, blossoms, fruit, lanterns and nests; spirograph as a rose
  window that fills with panes; sunflower of cut jewels; Mandelbrot in jewel bands with lead lines. Day or night at random.
  - **Toys:** pull a branch (it springs back and drops fruit), tap a tip (it changes), tap a pane (new colour), slide over panes (they ring), spin
    the rose by its rim, spill sunflower seeds (they grow into flowers on the floor), throw fruit and jewels, move the sun, moon and butterflies.
  - **Surprises:** fruit on the peacock = a new tail; fruit to the gargoyle = munch; a butterfly on a tip = a lantern or a nest; sun on moon = an
    eclipse; fruit on the mouse = a hat.
  - **Who lives there:** peacock, sun and moon (tap to swap day and night), owl, fox, snail, birds, bee, fish, stone gargoyle and mouse.
- Fixed: a tree with one tip says 'The tree has one tip!' (it used to say 'one tips'), Dec 26 2026.
- **Dec 26 (Node test `tests/node/logic.mjs`):** every tree and star challenge can be reached with the game's controls; three right answers level the quest up. (covered by tests, `13-math-lab` › 18 Math Art)
- **Dec 25 (not yet in the test suite):** 🤔 Guess the points (Spirograph): a new gear is picked, the child guesses how many points the star will have from three answers, then it draws and the guess is checked (`think.predict`; right = fanfare and a sticker). Golden angle plays a fanfare. Styles in `art.css`.
- Every change of mode or zoom feeds the pet (`learn.played`). (Dec 2026, not yet in the test suite.)
- 💾 Keep / 📂 My makes (`js/makes.js`): saves the mode and its numbers with a small picture, per player, up to 8. (Dec 2026, not yet in the test suite.)
- Sunflower angle and seed count; the golden-angle button finds 137.5°.
- Spirograph point count is R / gcd(R, r) for every gear and ring.
- Fractal tree counts follow 2^(n−1) and 2^n − 1.
- Mandelbrot: tapping zooms and classifies the point correctly.
- Arrow keys work in every mode.

## Several children at once
Fingers are tracked (two-finger pinch/twist), but each mode has one picture: fingers act on it together.

## History (audit)
- **Dec 31 2026, sound check:** dragging a toy away and back passed "not a number" to the sound and the picture; fixed where the finger's last place is read. Stars with more than 20 points and trees with more than 64 tips now have a line. Checked in simulated play (`tools/voice-timing`) and by speech recognition, not by ear.
- **Dec 30 2026, voice:** the "guess the points" answer is said in fewer lines. When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 28 2026: the helping hand on "One more level: how many tips?" pointed at the first button, and the buttons are shuffled, so it was often a wrong number; it now points at the right answer (double the tips now).
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- The leaf-tip count on the panel didn't match the tree; arrow keys did nothing in three modes: fixed.
- Dec 26 2026 (critic panel fixes): Golden angle earns a star only when found by dragging (the button shows it with no star). The points guess needs two right in a row for a star; guess boxes never stack.
- Dec 26 2026: After the ✨ button shows the golden angle, sliding onto it pays no star until the child slides away and finds it again.

## Not done / known gaps
- Colours a child gives the panes last until the screen changes size or they leave; Keep saves the maths picture, not the panes.
- Speed on a cheap tablet has not been measured (the still glass is drawn once; trees of 9 levels or more draw simple jewels on the tips).
- No way to save or print a picture (Magic Paint has a Save button; Math Art doesn't).

## Keep it this way
- The Quest never moves a child who is playing freely: `Q.go` false means the plaque only invites. A challenge counts only in its own mode (`NEED`).
- Pokes on creatures must not stop a drag from changing the maths; only things that are picked up (toys, sun, moon, tips, the rose's rim) do.
- Branches are numbered (1 = trunk, 2h and 2h+1 = its two), so tips, bends and shapes stay put when a level is added.
- "No sliders" is a design decision: change values by dragging on the art.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ● · Creative ● · Critical ◐
**Aims at ages:** 6-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 3 · Meaningful 2 · Social 1

What it teaches now:
- Formulas as art: sunflower golden angle, spirograph points (R / gcd), fractal tree counts, the Mandelbrot set; changed by dragging on the art.

Upgrades, most learning first:
1. **Save to a gallery** (`create.make`): reuse Paint's picture book so math art is kept.
2. ~~Predict the points~~ (done Dec 25) (`think.predict`): before drawing a spirograph, guess how many points it will have.
3. **Patterns in nature** (`talk.explain`): a photo of a real sunflower or fern next to the art.
4. **Younger layer** (ages 4-6): just turn and watch, colour by number of petals (counting).

"Talk about it" questions (`learn.talk`):
- Where do you see spirals in nature?
- Why does the tree have more and more branches at each level?
- What would you change to make your own pattern?

---
_Checked against the code on 2026-12-31._
