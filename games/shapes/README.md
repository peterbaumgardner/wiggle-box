# Shape Sorter (`shapes`)

**What it is:** the classic toddler shape sorter. Drag each shape into the hole that matches it, whatever its tilt.
**Home tile:** Play & Learn · ages 2+ · "Drag each shape to its home"

## How it plays
- Each round picks 4 to 6 of: circle, square, triangle, star, heart, diamond (more as the child places shapes without
  mistakes, via `learn.level('math.shapes')`). Shapes are tilted; they fit only their own hole.
- A full board gives cheers, a star and a new round.
- Keyboard: Tab to a shape, Enter to pick it up, Tab to a home, Enter to drop.

## Code map
- `shapes.js`: rounds, homes, pieces and scoring first, then "the wooden world" (one canvas, `.sh-cv`). The homes and the
  shape people are see-through page elements over the painting (dragging uses `draggable()`; keyboard and tests use them).
  `board()` places everything, `tickWorld()` moves it, `person()` / `wagon()` / `engine()` / `paintWorld()` paint it.
- Falling and stacking: `matter.min.js`, loaded when the game opens; without it things stay where they are put.
- Pictures: `art-src/shapes/` (`make.py`, `wood.py`, all our own drawings) packed into `art/` by
  `python3 art-src/shapes/make.py && python3 tools/art/pack.py shapes`. Grey pictures are painted in any colour by `tint()`.
- Styles in `shapes.css` (`sh-` prefix, or under `#game[data-g="shapes"]`).
- Test hook `_debug` (mode, turn, look, gaps (always 0 now), place, blocks, items, poke, addBlock, M).

## Done (covered by tests)
- **Dec 29 2026, speed (software canvas rig, not a real tablet):** drawing went from about 13 to 9 ms a frame. Upright pictures are scaled once and copied. When a slow tablet runs two steps in one frame, only one is drawn.
- **Dec 29 2026, "Wooden toy box" (looked at in tools/shots pictures and played by the Node smoke test; not in the Playwright
  suite):** the homes are holes in the wagons of a painted wooden train; the shapes are people with peg legs, faces and hats who
  look at the finger. A full train whistles and chugs off with everyone aboard, and the next one rolls in. Colours mode has
  open wagons, Sizes has small-to-big holes. Upright screens get two tracks and a ledge.
  - Free building on the table, always: people and blocks can be put anywhere, stacked and tipped. Two blocks that belong
    together become a toy: triangle on square = house, circle on triangle = ice cream, triangle on triangle = tree, rectangle
    and circle = car, triangle on rectangle = boat, triangle on circle = rocket, half circle and circle = snail. Tap a toy and
    it does its thing; press it long and it comes apart.
  - Pokeable: sun, two clouds (drop a new block), fir, oak, station (clock, mouse), windmill, signal, engine (whistle), dog.
- **Dec 28 (checked in a jsdom run, not in the test suite):** a held shape never moves. A shape that goes home leaves a same-size invisible gap in the pile (`.sh-gap`), so the pile doesn't reflow under another child's finger; the gaps close once no shape is being dragged. Test hook `_debug.gaps`.
- **Dec 28 (not yet in the test suite):** lookalike boards. From shapes level 2, about 45% of shape boards hold a square and a rectangle, or a circle and an oval, side by side; the game says "Look closely! A square has four sides the same. A rectangle has two long sides." (or the circle/oval line) and logs `math.spatial`.
- Clue and outline rounds say what to do; tapping a clue home reads its clue aloud, Dec 26 2026.
- **Dec 25 (not yet in the test suite):** feel for it: from shapes level 2, some rounds show the homes as outlines only; from level 3 (when the holes are not turned) some rounds show a clue in words instead ("3 sides", "round, no corners") (`think.sort`, `reading.words`).
- **Dec 25 overhaul (not yet in the test suite):** wooden toy look, recessed holes, shapes with faces that blink and smile
  when placed; holes glow and pull a shape in when it is close (magnet for small hands); new shapes (oval, rectangle,
  hexagon, pentagon, moon) at level 2; turned holes at level 3 (tap a shape to turn it 45°, R on the keyboard); 🎨 Colours
  mode (sort mixed shapes into coloured baskets, `think.sort`) and 📏 Sizes mode (3-4 sizes into nests, smallest to
  biggest). A full board makes the pieces dance with a fanfare. Styles moved to `shapes.css`.
- `12-play-and-learn` › 10: every shape fits only its own hole, whatever its tilt; a full board gives a star and a new
  round; keyboard pick-and-drop works.
- `20-layout-touch`: a shape dragged by a finger drops into its hole.
- `30-learning`: placing a shape records `math.shapes` in the learning layer.

## Several children at once
Yes: each shape is its own draggable, so different children can drag different shapes at once.

## History (audit)
- **Dec 30 2026, voice:** one doubled line removed. When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- A shape dropped in its hole turned into a grey dashed outline (looked like the hole was still empty): fixed.
- Dec 28 2026: placing a shape reflowed the pile, so a shape another child was holding jumped (the drag is a transform from its own spot): fixed with gaps that wait until every finger lifts.
- Dec 26 2026 (critic panel fixes): Word-clue rounds can happen now (the turn round no longer blocks them).

## Not done / known gaps
- At most six shapes, all different kinds. Lookalikes are square/rectangle and circle/oval only; no bigger rotations yet.
- Test hook `_debug` (mode, turn, gaps, place); the Playwright tests still read the DOM.

## Keep it this way
- `#pile` holds only the pieces of the round; building blocks live in the canvas. Each piece's svg keeps exactly one shape.
- While a new train rolls in its holes carry `data-f="0"`, so nothing is dropped on a moving hole.
- A shape dropped on a wrong hole goes back to its own spot; dropped anywhere else it stays where the child put it.
- The page elements stay see-through (`.piece .rot`, `.hole>svg` opacity 0): the canvas is what the child sees.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ● · Reading ○ · Talking ○ · Maths ◐ · Creative ○ · Critical ◐
**Aims at ages:** 2-5 · **Four pillars (estimate, 0-3):** Active 2 · Engaged 3 · Meaningful 2 · Social 1

What it teaches now:
- Matching six shapes to holes regardless of tilt (early mental rotation); colour and shape names on each piece.
- Wired to the learning layer: each drop records `math.shapes` (right or wrong); rounds grow from 4 to 6 shapes as the child gets them right; a "find this shape in the room" question after a full board (off-screen follow-up).

Upgrades, most learning first:
1. **Bigger rotations** (`math.spatial`, rule 7): at higher levels shapes turn further (lookalikes done Dec 28).
2. ~~Feel-for-it holes~~ (done Dec 25: outline and clue rounds).
3. **Sort by two rules** (`think.sort`): later rounds sort by colour *and* shape into a 2×2 grid.
4. **Build a picture** (`create.make`): shapes placed on a board make a house or a rocket, then the game names what each shape became.
5. **Count the sides** (`math.count`): placing a shape counts its sides and corners out loud.

"Talk about it" questions (`learn.talk`):
- Can you find something shaped like a circle in the room?
- Which shape was the trickiest? Why?
- What would a house look like made only of triangles?

---
_Checked against the code on 2026-12-30._
