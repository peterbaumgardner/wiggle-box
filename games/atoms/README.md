# Atom Builder (`atoms`)

**What it is:** the deepest science game. Build atoms from protons, neutrons and electrons (elements 1-20), snap atoms
into molecules that take their real 3-D shape, then send molecules to a reaction chamber and run experiments.
**Home tile:** Science Lab · ages 8+ · "Build real atoms, snap them into molecules, then make them react."
Children under 8 start in **😊 Picture atoms**, a simpler mode with big atoms that have faces and hands.

## How it plays
**Picture atoms** (starts when `players.youngest() < 8`; guests start here unless the grown-ups' switch "Guests play as
big kids" is on, guest age 7, which the Playwright suite uses, so tests start in the full lab):
- Four atom boxes at the bottom: H, O, C, N, each a big round face with as many arms as bonds it makes (1, 2, 4, 3).
  Tap a box (or press H, O, C, N) and an atom pops onto the table; or drag one straight out of its box. The table
  starts with one oxygen and two hydrogens.
- Drag an atom onto another: the target glows, and on letting go they hold hands (a bond, drawn as a line with a
  hand in the middle; as many hands as both have free, up to 3, so O=O, O=C=O and N≡N come out right). Tap an atom
  to let go of its hands; drag it back into the boxes to put it away. Each finger holds its own atom.
- When every hand in a group is held: a molecule a child knows (water, hydrogen, oxygen, carbon dioxide, ammonia,
  methane, nitrogen) grins, pops into a picture of the real thing (💧 🎈 🫁 🫧 🌱 🔥 🌍) with a spoken line, and flies
  to the shelf at the top (count badge for repeats; tap a shelf picture to hear it again). Any other real molecule the
  lab knows (HCN, acetylene, methanol...) pops into ✨ on the shelf. A group the lab doesn't know shakes and comes apart.
- A goal bubble under the shelf shows the next one as a picture = its atoms (💧 = H H O); tap it to hear it.
- Top bar: 🧹 Clear the table, 🔬 Big lab. The full lab's panel has 😊 Picture atoms to come back.

**Full lab**, three modes in the top bar:
- **Atom:** drag particles from the bins into the atom (or pull them out); tap a bin to add one. Shell picture or
  orbital clouds. Info cards: element, isotope stability, ion charge, chemistry, electron shells, elements discovered.
- **Molecule:** add atoms, drag between them to bond; tap an atom to undo its newest bond; flick it off the edge to
  remove it; drag empty space to turn the molecule in 3-D. Molecules are recognised from their structure.
- **Reactions:** a gas chamber with experiments; Spark, Hotter, Cooler, Reset, pause; energy diagram with real ΔH.

## Code map
- `atoms-sci.js`: **all the science** (element data, isotopes, electron configuration, molecule recognition, VSEPR
  shapes, bond lengths, reactions and the chamber), no DOM. Loaded first via the registry's `files`. Tested on its own in
  Node by `tests/31-atoms-science.spec.mjs`. Sources and intentional simplifications: `docs/ATOM_BUILDER_SCIENCE.md`.
- `atoms.js`: drawing and input only. `atoms.css`: keeps the "You built" note a steady height so the canvas never
  jumps under a finger.
- Test hook: `GAMES.atoms._debug` (set, mol, add, bond, atom, found, chamber, sci...).

## Done (covered by tests)
- **Dec 28 (not yet in the Playwright suite; checked with the jsdom smoke run and a one-off jsdom script):** Picture
  atoms: starts for under-8s and little-kid guests, guest age 7 starts the full lab; two fingers dragging two hydrogens
  onto the seeded oxygen make water; a box tap and a box drag add atoms; tap lets go; drop in the boxes removes; all
  seven picture molecules, a bonus (HCN) and an unknown group (H₂C=C=O, which comes apart); table full at 16; Clear;
  switching to the lab and back. Making one feeds `learn.tried('atoms','math.count', made the goal?)` and the same
  `atoms.m.<formula>` sticker as the lab. Test hook: `GAMES.atoms._debug.pic` (set, add, snap, atoms, bonds, made, goal).
- **Dec 25 (not yet in the test suite):** 🤔 Guess first in every Reactions experiment: a card asks what will happen (2-3 picture answers); when the run shows it (the experiment's reaction fires), it says whether the guess was right, with a one-line why, a party and a 🔮 sticker (`think.predict`).
- Adding or sending an atom feeds the pet; each new element and molecule becomes a sticker (`rewards.discover`). (Dec 2026, not yet in the test suite.)
- `10-atoms-balance-bridge` › 01: all 20 elements built with the buttons (names, mass numbers, charge, shells,
  discoveries); ions, unstable nuclei, remove buttons; every molecule in the list built by dragging bonds; a full atom
  refuses a fourth bond; tap undoes a bond, flick removes an atom.
- `31-atoms-science` (no browser): molecules recognised by connectivity (ethanol vs dimethyl ether), Hill-order formulas
  and masses, bond lengths vs measured values, VSEPR shapes, formation enthalpies vs NIST, balanced reactions with
  literature ΔH, conservation of atoms/charge/energy every second, nothing burns without a spark.
- `32-atoms-ui`: building by hand with the canvas and atom staying put, experiments (pause, reset replays exactly, heat,
  catalyst, light, keys), lifecycle, touch screens, offline reactions.

## Several children at once
Picture atoms: every finger holds its own atom (`f.data.pa`), so two children can bring atoms together at once; the
shelf is shared.
Atom mode moves one particle at a time (a single `grab`). Molecule mode keeps a set of bond drags, so several fingers
can drag bonds at once. Reactions: any finger can spark the chamber.

## History
- Dec 28, 2026: emoji newer than Emoji 13 (Android 11) swapped for older ones, so old Android tablets show a picture instead of a box.
- Science model, drag-to-build, connectivity-based molecules, reaction chamber: a dedicated rework.
- Dragging an atom onto another used to push the target away: held atoms no longer repel (audit).
- The info card resized as text changed, moving the bins under the child's finger: fixed with the steady note row.
- Dec 28 2026: Picture atoms for children under 8 (Age fit 4 in the Dec 26 review, "no simpler mode").
- Dec 26 2026 (critic panel fixes): Guesses are logged right or wrong once the reaction shows the answer; tapping a guess counts as practice.

## Not done / known gaps
- Elements 1-20 only.
- Simplifications listed in `docs/ATOM_BUILDER_SCIENCE.md` (e.g. the shell and orbital pictures are not to scale; the
  reaction barrier is a model).
- Picture atoms has no Playwright test yet (needs `tests/`), and its shelf lasts one visit (stickers stay).
- Picture atoms speaks names and facts but has no `learn.level`; goals go in a fixed order, then at random.
- Sticker ids strip non-ASCII: `atoms.m.H₂O` and `atoms.m.H₂O₂` both become `d.atoms.m.HO`, so water and hydrogen
  peroxide share one sticker (lab and picture atoms alike). Fixing it would change existing children's sticker ids.

## Keep it this way
- Science goes in `atoms-sci.js`, drawing in `atoms.js`. Never put a number a child reads into `atoms.js`.
- Every value in `atoms-sci.js` has a source next to it; new values need one too, and `31-atoms-science` must pass.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ◐ · Talking ○ · Maths ◐ · Creative ◐ · Critical ●
**Aims at ages:** 4-7 (Picture atoms), 8-10+ (full lab) · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Building elements 1-20 from particles; isotopes and ions; molecules recognised by structure with real 3-D shapes; reactions with real energies. All science sourced and tested (`docs/ATOM_BUILDER_SCIENCE.md`).

Upgrades, most learning first:
1. **Teach Robo-Atom** (research #15): the child explains to a character why an atom is an ion; the character asks one follow-up question.
2. ~~Predict the reaction~~ (done Dec 25: Guess first card in each experiment).
3. ~~Younger layer~~ (done Dec 28 as Picture atoms: molecules by hands; next: atoms by count, "2 protons makes helium").
4. **Element cards as print** (`reading.words`): each discovered element gets a card with its name and an everyday use.
5. **Counting and balance** (`math.count`, `math.algebra`): show reaction equations as balanced piles of atoms.

"Talk about it" questions (`learn.talk`):
- What is everything around you made of?
- Why do you think some atoms like to share electrons?
- What do you think happens to atoms when something burns?

---
_Checked against the code on 2026-12-28._
