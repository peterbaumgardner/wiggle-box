# Shape Lab (`geo`)

**What it is:** a felt picture on a quilt: loose pieces of felt to stick together, dress and wake up, and one big shape to
pull about by its buttons. Then a shape quest (make the shape the game asks for, with the voice reading every prompt), circles and π, and for older children Pythagoras and the unit circle.
**Home tile:** Math Lab · ages 5+ · "Make the shape the game asks for. Corners, sides, area."

## How it plays
- **Free (opens here):** drag the button corners of the big shape (the seam sews itself again behind the fox's needle), or drag
  the whole shape; its name is on a cloth label. Tap a cloth on the washing line to dress it, or drag the cloth onto any
  piece. **Scraps:** tap one and it wakes into a creature that fits its shape (triangle bird, square robot, rectangle car,
  rhombus fish, kite, trapezoid boat, hexagon turtle, octagon octopus); tap again and it sleeps, turned a little. Drop two so
  that two sides lie close and they are sewn together (`stick`): square + triangle = house (tap: the door opens, a mouse
  looks out), hexagons = honeycomb with bees, two squares side by side = train, on top = tower with a crown, rhombus +
  triangle = big fish, three triangles = windmill, anything else = a creature with feet. Two fingers turn a piece. The
  basket gives a new scrap (drop one in to put it away), the scissors snip a corner off (a square becomes a pentagon) or
  unpick a seam, "Cut it out" turns the big shape into a creature. Keep / My makes save the whole cloth.
- **Scenery to poke:** fox, pincushion hedgehog (pins fly), spool (changes the yarn), tape-measure snail (a tape in grid
  units), sun, two clouds (rain makes the flowers big), tree (drops buttons), pines, mushroom, flowers, button beetle, basket.
  Three skies (day, sunset, dusk) and other cloths, scraps and flowers each visit.
- **Quest:** rounds of five challenges. Levels follow `learn.level('math.geometry')` (up after three right,
  down after two misses): 0 count corners (big ➕ ➖ buttons), 1-3 name shapes (square, rectangle, right and isosceles
  triangles, kite, rhombus, parallelogram, trapezoid), 4 rectangle area, 5 rectangle perimeter, 6 triangle area. Every
  prompt and hint is a whole recorded sentence; the shape's name is said when it changes. 🔊 says the prompt again (free).
  💡 Help reads a hint (that answer then counts as a miss), ↷ Next skips (a miss); after every third try that doesn't fit,
  the hint is read for free. An answer counts only once every finger has let go. Sides of the same length get tick marks; angles show from level 3,
  side lengths only for perimeter. A round ends in a party; its star comes the first time each level's round is finished
  (`learn.firsts('geo.round')`). Level 7 mixes every challenge. The 📗 shape book (14 shapes) fills as shapes are made in
  the quest or the free board (kept between visits). The helping hand taps ➕/➖ or drags a corner outward.
- **Free, the maths:** the shape is named (triangle, square, pentagon...); "Make it perfect" makes it regular
  (3-8 corners); two fingers on empty space twist the whole shape.
- **Pythagoras:** drag the two legs; the squares on the sides add up (finds 3-4-5, 6-8-10).
- **Circle:** drag the radius; C = 2πr and A = πr²; unroll the circle to measure the circumference.
- **Unit circle:** drag the angle; cos, sin and tan with exact forms at special angles.

## Code map
- `geo.js`: modes `poly`, `pyth`, `circ`, `unit`; a coordinate plane from `plane()` in `js/ui.js`. The view only
  re-zooms after the finger lifts, so handles never run away from the finger.
- The felt world: `patch` (one piece of felt), `yarnLine`, `stitch`, `tag`, scraps (`toys`, `groups`, `stick`, `recipe`,
  `drawToy`, `drawGroup`), scenery (`scenery` paints sky and hills once per size, `place` lays out who sits where for
  landscape and upright screens, `act` is what a poke does), fingers (`grab`, `carry`, `drop`).
- Pictures: `art-src/geo/` (`felt.py` = the felt, thread and button brushes, `make.py` + `make2.py` = every picture), then
  `python3 tools/art/pack.py geo --quality 56`. `games/geo/art/`, `geo-art.js` and `tile.webp` are made, not edited.
- Styles in `geo.css`. Test hook: `GAMES.geo._debug` (setMode, poly, tri, unit, circ, nameOf, area).

## Done (covered by tests, `13-math-lab` › 16 Shape Lab)
- **Dec 29 2026, speed (measured in `tools/shots`, not on a tablet):** the sky, trees, sun and washing line are one kept picture, half of it repainted every other frame, and a finished shape is kept until it changes: about 24 to 10 ms a frame. When a slow tablet runs two steps for one picture, only one is painted.
- **Dec 29 2026 (jsdom smoke and rules tests, and looked at in `tools/shots` pictures; no real browser yet):** the felt world above:
  100 drawn pictures, no emoji on the board or buttons, opens in Free with scraps out, picture card (square + triangle = ?)
  from `js/challenges.js`, Keep / My makes, quilt bars and Life Savers title. The quest prompt hangs on a cloth banner with
  five buttons for the round; circles are a yarn ball that unrolls, Pythagoras is three patchwork squares, the unit circle is
  an embroidery hoop. Corners now stop at the edge of the cloth.
- **Dec 28 (not yet in the test suite; checked in jsdom):** name challenges (quest levels 1-3 and 🎯 Shape hunt) no longer
  show or say the live name. The panel shows 🔍 Clues instead: corners, square corners, matching sides and (for four
  corners) pairs of sides pointing the same way, counted but never named. The name appears in gold once the shape is
  right, and the voice says it ("A kite!"). Corners, area and perimeter challenges still show the name.
- **Dec 28:** hints point at what is missing: a square-corner shape with corners that aren't square yet hears "Some corners
  are not square yet. Make them like the corner of a book!", a same-sides shape with no matching sides hears "Make two
  sides the same length. Tick marks show which sides match!"; otherwise the shape's own hint.
- **Dec 28:** a chunkier board: the shape has a dark outline and a soft shadow, corners are bigger (17 px quest, 14 px
  free) with a shine, a held corner grows and glows, a corner pops each time it snaps to a new spot, and letting go
  clicks. A right answer bounces the shape and sends sparks and a rising note from every corner.
- **Dec 26 (Node test `tests/node/logic.mjs`):** every quest challenge has an answer on the half-unit grid, a fresh jumble
  never already answers it, names follow school geometry, and three right answers move the quest up a level. The
  Playwright tests open Free and the 🎓 button before the older modes.
- **Dec 26:** guests and children under 9 see Pythagoras and the unit circle only after tapping 🎓; named children under 8
  don't see the angle-sum card in Free. Corners catch a finger within 30 px and the nearest corner wins.
- **Dec 25 (not yet in the test suite):** 🔢 Guess the area (Polygon): three answers for how many squares fit inside (the area in the panel hides as ?); right is a party and a sticker, wrong shows the area with a tip about half squares; moving a corner cancels the question (`math.measure`).
- **Dec 25 (not yet in the test suite):** 🎯 Shape hunt (Polygon): a target (right or isosceles triangle, square, rectangle, rhombus, parallelogram, trapezoid, kite) and a jumbled shape with the right number of corners; drag the corners until the name matches for a fanfare and a sticker (`math.geometry`).
- Every drag of a shape feeds the pet. (Dec 2026, not yet in the test suite.)
- Dragging corners: names, area, perimeter and angle sum match independent geometry.
- "Make it perfect" gives regular polygons for 3 to 8 corners.
- Pythagoras finds 3-4-5 and 6-8-10; the squares add up.
- Circle formulas hold for every radius; unrolling measures the circumference.
- Unit circle values at every special angle, with exact forms.

## Several children at once
Each finger drags its own corner in polygon mode (per-finger handle), so two children can pull different corners.

## History (audit)
- Dec 30: the texture behind the header and toolbars never loaded in a real browser (asked for from `css/art/`), only its plain color; fixed in the game's CSS.
- Dec 28, 2026: name challenges were "wiggle until it says Rhombus" (the live name was drawn and spoken): now clues.
  Unrolling the circle paid a star for each of ten radii; now only the first unroll ever pays a star (each new radius still
  gets the party). Free corners were 11 px: now 14.
- Dec 28, 2026: emoji newer than Emoji 13 (Android 11) swapped for older ones, so old Android tablets show a picture instead of a box.
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- Dec 26 (pass 3): a wrong area guess showed the answer and the next guess paid a sure star (now that shape's star is
  spent); ➕ moved a held corner; the free board didn't fill the shape book; some starting shapes had a flat corner;
  Pythagoras stars paid again each visit (now once, kept); a round could repeat a challenge.
- Dec 26 (Shape Lab re-score): ➕ put the new corner on the side, so a square with a dot on one side was called a pentagon
  (now the corner is pushed out, and a flat corner is named "Flat corner" and never answers a challenge); a finger holding a
  removed corner threw on every move; the shape's name cut off long prompts; a two-finger twist left corners off the grid
  (they snap back when the fingers lift); a round paid its party and star with no right answers (now needs 3 of 5); Guess the
  area and Unroll paid a star every time (now once per answer, kept between visits); "a isosceles" in Shape hunt. The
  live count in area and perimeter challenges shows only after 💡 Help, the prompt stays drawn on the board, Circle waits
  behind 🎓 for named children under 7, and a level-up is announced.
- "Make it perfect" on a triangle wasn't called equilateral; circle/Pythagoras handles ran away from the finger: fixed.

## Not done / known gaps
- The scraps have no spoken names yet (new lines would need recording); the picture card is silent.
- The Playwright suite has not been run on the felt version. Free is now the first chip; the tests click it themselves.
- No 3-D shapes, no transformations (reflect/translate) mode.
- Circle, Pythagoras and the unit circle are still explore-only boards (no challenges of their own).
- Two children share one quest shape (each can drag a corner; the prompt is shared).
- New hint lines (above) wait for the voice recording pass (device voice until then).
- The shape book is still text pills; no picture of each shape.

## Keep it this way
- Sides of scraps that should fit are 3 squares long (hexagons 1.9): keep new pieces to that, so they stick edge to edge.
- Big-shape corners win over everything else under a finger; nothing in the page may cover the top middle of the board.
- `patch` draws every piece of felt; textures are baked in the fabric pictures. No shadowBlur or filters per frame.
- Keep re-zooming only after the finger lifts.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ● · Creative ◐ · Critical ◐
**Aims at ages:** 7-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 1 · Social 1

What it teaches now:
- Polygons with live names, area, perimeter and angle sums; Pythagoras; circles and π; the unit circle with exact values.

Upgrades, most learning first:
1. ~~Shape hunt~~ (done Dec 25 for quadrilaterals and triangles) (`math.shapes`, younger layer): "make a shape with 5 corners"; the shape is named when it matches.
2. ~~Estimate area~~ (done Dec 25: 🔢 Guess the area).
3. **Symmetry lines** (`math.spatial`): show and count lines of symmetry as corners move.
4. **Make a picture from shapes** (`create.design`).

"Talk about it" questions (`learn.talk`):
- How many triangles can you find in this room?
- Why are wheels round and not square?
- Which shape has the most corners you can think of?

---
_Checked against the code on 2026-12-29._
