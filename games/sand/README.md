# Element Box (`sand`)

**What it is:** a falling-sand chemistry sandbox with 50 elements: sand, water, lava, plants, ice, fire, oil, acid,
electricity, TNT, fuses, fireworks, forces, black holes, ants and more. Mixing things makes discoveries (each earns a
star).
**Home tile:** Science Lab · ages 3+ · "50 elements: TNT, fuses, fireworks, circuits, black holes and more!"

## How it plays
- **A quiet valley to pour in (Dec 30 2026).** Opens on a grassy bank with a house, a pond in a sandy hollow, open sky over it and a
  volcano with a still lake of lava. Nothing happens until a child does something. One villager, one boat and two fish live there
  (one fish on a phone); drag, throw or tap them. Friends (the dino button) drops in more. Drag the sun or moon to change the time of day.
- **Little box (players under 6, and guests unless the grown-ups set guests to big kids):** the bar is eight big picture
  buttons (sand, water, fire, ice, plant, lava, stone, eraser) and a big 🌧️ Rain button, with no text panels (the
  chemistry cards and the 🔬 list are hidden). Each button says its name ("Sand!"). Rain drops the picked thing from the
  sky for about a second (fire drops embers, ice snows, a plant rains seeds and water, stone drops gravel) and says so
  ("It is raining sand!"). Bigger grains (3 px) and a big brush. Rock, ice and leaves drawn here hang on the finger and drop in one lump when it lifts. Holding 🧰 for about a second opens the full box of 50
  for an older child; ⭐ Little on the full bar goes back.
- One slim bar; elements, tools, sizes and worlds open as pop-up menus.
- Tools: draw, erase, line, box, eyedropper ("copy what I tap"), wind (push and stir), heat and cool brushes.
- Freeze + single step, speed, undo (8 steps), zoom (grain size), save slots 1-3 and "last time".
- Worlds: volcano, garden, winter, tank, circuit, lab, boom, empty.
- Tests (Dec 2026, in Worlds): Salt or sand?, Oil or water?, Melt the ice, Will it burn?. Each builds glass jars, freezes,
  and asks for a picture guess; ▶ runs it, each jar shows how much is left, and the answer comes from counting grains.
  A right guess gives a star and `think.predict`; ↺ builds it again.

## Code map
- `sand.js`: one byte per cell for type `T`, life `L`, shade `Sh`, charge `Q`, fall speed `V`; updated bottom-up,
  alternating direction per row; 16×16 chunks that didn't change are skipped (settled piles cost nothing).
  Electricity follows wireworld rules (head → tail → rest).
- `sand.js` › "The pixel world": sky and hills (`buildSky`, one look per world in `BIO`), time of day (`tod`), creatures
  (`KIND`, `petStep`, `sense`, `surf`, `pokePet`), the digger (`digDrive`), sky visitors (`drawGuest`), and stamps made of
  grains (`hut`, `palm`, `tree`, `grass`). `render()` shades each grain by its neighbours.
- `sand.css`: the bar and menus (`eb-` classes).
- Saves: `localStorage` keys `wb-sand-slot1..3` and `wb-sand-auto` (run-length coded types).
- Test hook: `GAMES.sand._debug` (T, L, Q, found, scene, cols, rows, awakeChunks, exp, expGo(guess)...).

- `sand.js` › moving: `fall` (V is speed in sixteenths of a cell per step), `follow` (a stream keeps together), `powder`, `slide`,
  `liquid`, `gas` (a shared slow breeze), `level` (pools find their level, heaps roll down to 45 degrees; grains are moved, never made or lost), `looseRock`
  and `blobStep` (lumps that fall in one piece).
- `sand.js` › looks: `grain` (five tones by depth), `makeTex` (boulders), `flames` (a heat map), `puffs` (steam, smoke and gas as soft puffs).

## Done (covered by tests, `16-science-labs` › 24 Element Box)
- **Dec 30 2026, calmed down** (Peter: the particles are chaos, the sand and lava look horrible, it feels like a mad house). Looked at frame by frame in
  tools/shots, tablet and phone upright, before and after; not in a real browser, not on a tablet:
  - Pouring is one steady stream from the finger and no longer a cloud of dots as wide as the brush.
  - Pools lie flat within about a second and fall asleep; sand runs down its heap; lava is slow and thick, sinks glowing and sets into one solid lump;
    a drop of rain on lava only hisses. Rock that sets from lava never hangs in the air.
  - Sand, dirt, snow, stone, lava and water are smooth shapes with a bright rim, almost no speckle. Fire is one flame. Steam and smoke are soft puffs.
  - 13 creatures became 4 (in every world far fewer), 4 clouds became 2, a sky visitor comes at most every 90 seconds, the hills are hazy and stand still.
  - Discoveries show one card at a time at the top, never over the play; worlds that run by themselves show none until someone has touched them. The
    challenge card and the hint fade while a finger pours.
  - In a jsdom run all 34 discoveries can still be made, the four tests give the same answers, and oil, water, salt water and sand are conserved.
- Dec 29 2026, speed (seeded before/after pictures, smoke test; rules of the grains untouched): sky and hills are one ready picture, repainted a layer a frame and only when the light changes (it used to stop the game every 1.5 s); only the part that glows is lit.
- Dec 29 2026 (seen in tools/shots pictures and the smoke test; not in a real browser): **new world**. 182 pixel pictures
  (`art-src/sand/make.py`, `pix.py`): every element is a jar, every tool a pixel sign, dinos, four villagers, a digger,
  fish, birds, crab, boat, whale, balloon, saucer. Dithered sky with day and night, six backgrounds (sea, meadow, snow,
  desert, city, laboratory) and a reef. Water has a surface and depth, rock has cracks, wood is planks and roofs.
- Dec 29 2026: creatures react: people throw water at fire and put umbrellas up in rain, dinos run from heat, eat plants
  and fetch bones, everyone swims, flies when something explodes and sleeps at night; a warm egg hatches; the digger digs
  and sometimes finds a bone, gem, chest or egg; flowers bring butterflies; a tapped cloud rains (snow in the snow).
- **Dec 28 2026 (jsdom only, not in the Playwright suite):** little box for under-6s. Checked in a jsdom run: a guest
  (age 4) opens on 10 big buttons with the full bar and info cards hidden, grains 3 px, brush Big; picking water then
  🌧️ Rain fills about 1,200 cells of water; 🧰 (keyboard press) opens the full bar and ⭐ Little returns; a big-kid guest
  (age 7) gets the old bar unchanged, no little box. Every line on the two standing info cards (Chemistry, Reading an
  equation) is now a whole sentence that tools/voice-lines.mjs lists, so the card reads aloud when opened once clips are
  made (js/ui.js reads only recorded sentences). The reaction cards' notes were already listed.
- A touch the system takes away (pointercancel) leaves no half-made line or box; picking an element says its name and what it does, both recorded, Dec 26 2026.
- **Dec 25 (not yet in the test suite):** the element's name (with its picture) rides above the painting finger while you paint, then fades (`reading.words`). When a player under 6 is playing, the element menu opens on a ⭐ Favourites tab of eight (sand, water, fire, plant, seed, ice, lava, stone).
- The four tests, checked in a headless run of `sand.js` with a stubbed page (Dec 2026, not yet in the Playwright suite):
  salt dissolves to about 11% left while sand stays, oil rises above water, salted ice drops to about 66% while plain ice
  stays, wood burns to about 74% while stone stays. Each answer comes after about 2 seconds of play.
- Picture challenge cards (`js/challenges.js`): 12 easy discoveries shown as pictures (🌋 + 💧 = ❓), tap to hear the goal, a star when done. Each discovery is also a sticker. (Dec 2026, not yet in the test suite.)
- Fine 2 px grains fill a big world; zoom changes grain size and keeps the picture.
- Sand and water are conserved; liquids layer by density; sand sinks through them.
- Every discovery can be made, each earns a star, and the list shows them.
- Freeze, step, speed, undo, eraser, sizes, line, box, eyedropper and wind work.
- Every world runs; winter snow stops when you leave; saves round-trip; resize keeps the floor; settled worlds sleep.
- Ants never pass the cap of 300 (`MAX_ANTS`), even with a big brush.
- A finger paints sand on touch screens.

## Several children at once
Every finger paints, erases or draws a line/box on its own (per-finger state in `fingers()`). Undo is shared: it
undoes the last change by anyone.
- The tool (and item) a finger started with stays with that finger, so a second child picking another tool mid-stroke no longer changes the first child's line (fingers keep option, Dec 26 2026).

## History
- Dec 28, 2026: ice floating in water froze the game (the 'icefloat' discovery had no equation card); the card list now skips it.
- Dec 28, 2026: the two standing info cards spoke nothing (their lines sat inside HTML strings, and one started with a
  bracket), so voice-lines never found them. They are now plain sentence strings.
- Dec 28, 2026: bar buttons now track the press per finger (pointerId), so two children pressing two buttons at once both work.
- Dec 28, 2026: emoji newer than Emoji 13 (Android 11) swapped for older ones, so old Android tablets show a picture instead of a box.
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- Reworked twice: "fine 2px grains, 30 elements, electricity, tools people ask for", then "19 more elements".
- The oil equation was wrong and winter snow kept falling into the next scene: both fixed (audit).
- Ant cap could overshoot with a big brush: fixed by counting every ant a dab adds.
- Dec 26 2026 (re-score #2): The held-finger tool now also holds in the frame loop, so another child tapping Erase no longer turns a held finger into an eraser.

## Not done / known gaps
- Creatures and house colours are not saved with a world. On a phone the pond in the volcano world is small.
- A fish that gets sand poured on it stays in the sand until it is dug out.
- A steep heap poured very fast stands as a narrow cone for a second or two before it runs out.
- The little box's new lines need clips (run tools/voice-lines.mjs and tools/make-voice.py); until then they use the
  device voice, and the info cards stay silent.
- The little box has no Playwright test yet (Playwright guests are age 7, so the suite only sees the full box).
- Little box has no undo or clear button; the eraser and Rain are the only tools. Picture challenge cards still show.
- One of the two heaviest games (with Splash Lab); frame rate never measured on a real tablet.
- Too much salt in one place stops dissolving (the water round it is already salty); the salt test uses a light sprinkle.
- The registry blurb says 50 elements; if you add or remove elements, update the blurb in `games/registry.js`.

## Keep it this way
- Creatures only read the grid; anything they change goes through `set()`. No creatures in "empty" and in the tests
  (`EXPS`), so painting there is never caught by one. At most 16 creatures.
- WOOD uses `L` for its look (1 straw roof, 2 red roof, 3 beam, 4 plank, 5 trunk, 6 door), GLASS 1 is a window, PLANT 1 / 2
  light and dark leaves. Saves keep only the types, so a loaded house comes back as plain wood.
- New elements need: an entry in the element table (name, swatch, what it does), density/family if it moves, and a
  place in a menu group. Keep chunk sleeping working (`awakeChunks` test).
- Saves are versionless run-length codes: changing element numbers breaks old saves on children's devices. Add new
  elements at the end of the numbering.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ○ · Creative ● · Critical ◐
**Aims at ages:** 3-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 3 · Meaningful 2 · Social 1

What it teaches now:
- 50 elements that react (fire, water, plants, electricity, explosives), with discoveries that each earn a star; density layering.
- Freeze, single step and undo for watching causes.

Upgrades, most learning first:
1. ~~Element names as print~~ (done Dec 25: name tag above the painting finger).
2. **Discovery cards** (`think.cause`): each discovery shows "A + B = C" with pictures and a sentence, kept in a book.
3. **Predict mode** (`think.predict`): "what happens if lava touches water?" with three picture choices before trying.
4. **Challenges** (`think.plan`, `create.design`): "put out the fire", "grow a garden", "make a circuit light up".
5. ~~First layer for 3-5s~~ (done Dec 25: ⭐ Favourites tab; Dec 28: little box of 8 big buttons and Rain).

"Talk about it" questions (`learn.talk`):
- What happened when the water touched the lava?
- Can you make something that has never been made before?
- How could we stop the fire spreading?

---
_Checked against the code on 2026-12-30._
