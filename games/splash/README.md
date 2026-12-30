# Splash Lab (`splash`)

**What it is:** a water tank for the youngest scientists. Pour coloured water, watch colours mix, and drop toys in to see
what floats and what sinks. Under the hood it's a real particle fluid with buoyancy.
**Home tile:** Science Lab · ages 2+ · "Pour water, mix colors, see what floats"

## How it plays
- Drag a finger through the water to push it around; pour from the nozzle; tools in the dock: toys, walls (draw a
  wall), springs/fountains, sponge, drains.
- Toys (picked from the toy box: twelve big pictures, no words; dropped with a tap) float or sink by their density; fish and octopus swim inside the water.
- Paint mixing uses RYB rules (yellow + blue = green, red + yellow = orange), with a "colour-mix detective" message.
- Scenes (several presets, including a dam to break).
- 👁️ Forces (Dec 2026): each toy shows a red arrow for its weight and a blue arrow for the water pushing up. A floater
  sinks in until the two match; a sinker's blue arrow never gets as long as its red one. Fish are left out.

## Code map
- `splash.js`: `FluidSim` class at the top (double-density relaxation, Clavet et al. 2005; capsule walls, rigid toys,
  Archimedes buoyancy by measuring the area under the water line), then the game (`defineGame('splash')`).
- Two canvases: `.simcv` (first in the page; the inside of the tub, so its box is the whole tank: water, toys, foam) and
  `.spl-room` behind it (window, shelf, taps, towel, tub). `seat()` places them, `plan()` lays out the room, `statics()` paints
  what never moves, `play()` / `meet()` / `runBrass()` are the life of the toys, `LOOK` says how each toy is drawn.
- Pictures: `art-src/splash/` (`make.py`, `make2.py`, `vinyl.py`, `caustic.py`; all our own drawings) packed into `art/` by
  `python3 art-src/splash/make.py && python3 tools/art/pack.py splash`.
- Styles: `splash.css` (`spl-` prefix and everything under `#game[data-g="splash"]`).
- Test hook: `GAMES.splash._debug` (tankGet, tankPut, sim, perf, scene, TOYS, tool, springs, addToy, items, poke, SOAP, FOAM).

## Done (covered by tests)
- Dec 29 2026, speed (node hash of the water step, seeded before/after pictures, smoke test): the water step gives the same numbers, faster; water, toys and room are redrawn only where and when they change, once per displayed frame.
- **Dec 29 2026, "Bath time" (looked at in tools/shots pictures and played by the Node smoke test; not in the Playwright suite):**
  the game is a tub in a mint-tiled bathroom. The twelve toys are glossy vinyl characters with faces: they look at the finger,
  blink, get dizzy when bumped, gasp when they fall. The bath opens full of them, a different set each visit, with four kinds
  of weather in the window.
  - Pokeable (with the Pour or Push tool): window (wipe the steam, a cat or bird comes), towel (dances), three bottles (squirt
    their colour into the bath and pick that paint), toothbrush cup, plant (grows; the shower waters it), shower, tap, plug
    (a real drain), the outside of the tub (the water sloshes), soap bubbles (pop).
  - Surprises: duck dropped on the boat = captain who sails it; soap dragged in water = foam and bubbles, and foam lands on
    heads (it cheers the octopus up); the octopus steals floating toys and hugs them (poke it); egg on a rock, key or anchor =
    a chick; fish + apple = bites.
  - Walls are copper pipe, fountains are whales, the paints are bath bombs, water has caustics, sunbeams, a bright water line.
- **Dec 28 2026 (jsdom check, not yet in the Playwright suite):** the toy box is twelve big picture buttons (4 across, each on its own soft colour, popping in one after another), with no words to read; picking one says its name ("A rubber duck!"), wiggles it into the Toys button, and the next tap on the water drops it. Dropping no longer says the bare toy name on every tap. The tiles keep `.popitem[data-toy]`, so the toy test still finds them.
- **Dec 28 2026 (jsdom check):** 💾 Keep / 📂 My makes (js/makes.js): each child keeps up to 8 tanks with a picture: the water and its colours, walls, toys, fountains and drains. Water is packed to 5 letters a drop (about 10-16 KB a tank); a tank opens stretched to fit the screen it opens on. Colours already in a saved tank give no new star when it opens.
- Each finger also keeps the water colour it started with, Dec 26 2026.
- **Dec 25 (not yet in the test suite):** sorting tray: every toy tested lands on a ⬆️🌊 Floats or 🌊⬇️ Sinks shelf in the corner (`think.sort`); six toys sorted gives a sticker.
- Picture challenge cards for the four colour mixes (🟥 + 🟦 = ❓). (Dec 2026, not yet in the test suite.)
- Predict, then see: the first time a toy is picked, a ⬆️ float / ⬇️ sink bubble asks for a guess; a right guess earns a star, a wrong one is a happy surprise. Every toy and colour mix becomes a sticker. (Dec 2026, not yet in the test suite.)
- Archimedes: a floating toy sits with the fraction under water equal to its density (`16-science-labs` › 26 Splash Lab).
- Sinkers reach the bottom; fish hover inside the water and never jump out above the surface.
- Water is conserved and stays inside the tank; drains, sponge, walls and fountains work.
- Colour mixing: yellow + blue = green, red + yellow = orange.
- Every scene runs without NaN; breaking the dam lets the water out.
- A toy can be picked from the menu and dropped with a tap.
- Opens, closes and reopens cleanly with nothing left running; fits phone and tablet in both orientations.
- Little mode: with a child under 5 playing, Sponge, Fountain, Drain and Forces are hidden. (Dec 26 2026, not yet in the test suite.)

## Several children at once
Every finger is tracked separately (`fingers()`): each finger can hold its own toy, draw its own wall or stir the water.
A toy already held by one finger can't be grabbed by another.
- The tool (and item) a finger started with stays with that finger, so a second child picking another tool mid-stroke no longer changes the first child's line (fingers keep option, Dec 26 2026).

## History
- Dec 30: the texture behind the header and toolbars never loaded in a real browser (asked for from `css/art/`), only its plain color; fixed in the game's CSS.
- Dec 28, 2026: the 12-item toy menu (small emoji over words) became the big-picture toy box; when a toy's float-or-sink question is going to show, the "tap the water" hint no longer talks over it.
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- Fish and octopus used to wander above the water surface and jump out; they now swim to targets kept inside the water
  every frame (commit "Fix flaky Atom Builder, Hungry Monster lifecycle, Splash Lab...").
- Dec 26 2026 (critic panel fixes): The guess bubble closes if the toy drops without a guess.
- Dec 26 2026 (re-score #2): The held-finger tool now also holds in the frame loop (pour, push, sponge).

## Not done / known gaps
- One of the two heaviest games for frame rate (with Element Box); only measured in a 2-core container with software
  rendering (`WIGGLE_BOX_TEST_REPORT.md` › Performance), never on a real tablet.
- The bathroom, the surprises, the toy box and saved tanks have no Playwright tests yet (checked in jsdom only; localStorage can't be checked there).

## Keep it this way
- The water canvas stays the first canvas and exactly the size of the sim: tests turn canvas fractions into tank places.
- Only the Pour and Push tools poke the room; the other tools must work anywhere on the canvas.
- `SOAP` is `prop:1`: never saved, asked about or sorted. The twelve `TOYS` keep their order (saved tanks use the index).
- `levelNear` ignores fewer than 26 drops, so toys don't float on spray in the air.
- Physics claims are tested against independent formulas: run `npm run test:game -- "Splash Lab"` after any change to
  `FluidSim`.
- Keep the fish target clamped inside the water (see the comment in the fish update) or the "fish hover" test breaks.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ○ · Creative ● · Critical ◐
**Aims at ages:** 3-8 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 3 · Meaningful 2 · Social 2

What it teaches now:
- Sink and float by density (real buoyancy), colour mixing with paint rules, flow and walls.
- Open-ended water play with several children at once.

Upgrades, most learning first:
1. **Predict, then drop** (`think.predict`, rules 3 and 6): before a toy drops, two buttons "float?" / "sink?"; the result is named ("heavy for its size").
2. ~~Sorting tray~~ (done Dec 25) (`think.sort`): after a drop the toy goes into a Floats / Sinks shelf, building a record the children can talk about.
3. **Fill and measure** (`math.measure`): a jug with lines; "fill it to 3"; more and less water words.
4. **Name the mixes** (`talk.vocab`, `create.remix`): each mix is named and kept in a colour collection.
5. **First layer for 3-5s** (roadmap item 3): picture-only predictions, no numbers.

"Talk about it" questions (`learn.talk`):
- Why did the duck float but the rock sink?
- What do you think will happen if we add more water?
- Can you find something at home that floats?

---
_Checked against the code on 2026-12-29._
