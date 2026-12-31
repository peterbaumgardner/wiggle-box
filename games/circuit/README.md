# Circuit Lab (`circuit`)

**World (Dec 29 2026):** a pressed-tin toy town at dusk; the pegs of the board stand in the town square.

**What it is:** a breadboard of dots where children wire batteries, bulbs, fans, switches and resistors, and see current
flow. The numbers are real: the board is solved with nodal analysis (V = I·R).
**Home tile:** Science Lab · ages 7+ · "Wire batteries, bulbs and fans. See the current flow."

## How it plays
- **Missions:** the next mission not yet done is drawn on the board, marked 👉 in the list and said aloud (🔊 says it
  again); finishing one says the next. Finished missions are kept between visits (`learn.firsts('circuit.task')`), so each
  mission's star comes once, and each is logged as a try. The first lit bulb says "The bulb lights up! The loop is
  complete." Dots are bigger (8 px with a 13 px ring) and part ends 7 px.
- **Medals (Dec 28):** the Challenges panel is a shelf of round medals, each with a little circuit picture (drawn in SVG by `medalSVG`): grey and dashed until won, then gold with a 🎀; the next one has an orange ring and 👉. The words stay under each medal for readers.
- **Faces and glow (Dec 28):** bulbs have an upright face: asleep when dark, a smile with pink cheeks when lit, a big open grin when bright (power over 2.5 W), crossed eyes when burned out (a screw cap replaces the old filament zigzag; the glass is a little bigger, 0.24 of a dot gap). Wires carrying current glow yellow, wider and brighter with more current, with a slow shimmer.
- **Your circuit comes back (Dec 28):** what is on the board when the child leaves is kept per player (`wb-circuit-now-<player>`) and comes back next visit with "Here is your circuit from last time!", once the first mission is won (before that the starter circuit is the better start). A cleared board or a 🔧 Fix it board is not kept.
- Parts: wire, battery, bulb, resistor, switch, fan (`motor` in code); plus meter and erase tools. Drag from dot to dot to place the chosen part, or tap one dot then a neighbour (no dragging needed).
- Tap a selected battery or resistor again to step its value (no sliders).
- Challenges: the starter circuit, series, parallel, three bulbs, fan and switch; plus four design challenges (fan and bulb together, a soft glow through a resistor, an extra-bright bulb that doesn't pop, two bulbs on two batteries).
- A meter shows voltage and current; short circuits warn; too much power pops a bulb.

## Code map
- `circuit.js`: modified nodal analysis with Norton-equivalent batteries; `solve(skip)` can treat a part as removed to
  find out what depends on what (that's how series vs parallel is read from the real wiring).
- The board never shrinks under placed parts: a narrower screen squeezes the dots closer instead of renumbering them.
- Styles in `circuit.css`. Pictures are placed in the "tin toy town" and "parts" sections. Test hook: `GAMES.circuit._debug` (edges, solve, sol, setTool, place, geom).

## Done (covered by tests, `11-cannon-chance-circuit` › 06 Circuit Lab)
- **Dec 29 2026, tin toy town (seen in `tools/shots` pictures and the Node smoke test, not in a real browser or the Playwright suite):**
  - Art: `art-src/circuit/make.py` draws every picture (four lamp people with seven faces, battery with a face, tortoise resistor,
    knife switch, three wind toys for a fan: propeller, merry-go-round, music box; five houses with lit windows, robot, bird, cat,
    chick, mouse, train, big wheel, moon, airship, tulips, medals, icons), packed into `art/atlas.webp` + `bg-sky`, `bg-square`.
    The theme is `circuit.css` (Bungee, enamel red, cream tin, brass).
  - The town feels the current (`townPower`): every lit bulb lights windows, street lamps glow, the robot dances and his dial shows the
    amps, the bird sings, wheel and train run faster. A short circuit makes everyone jump (`zapAll`).
  - Things to poke: robot, bird, moon, airship, every house (the clock tower bongs), train, big wheel, mouse, tulips, and every part.
  - Parts can be picked up and put down somewhere else (drag a part by its middle; it goes back if the place is taken).
  - Cat and chick can be carried: on a lit bulb they warm up, the chick pecks a dark bulb, a running fan spins them, a live wire or
    battery makes them hop off, the cat chases the mouse. Bulbs next to a running fan lean in the wind; two lit neighbours share hearts;
    a running music box makes all lit bulbs dance.
  - Tall screens get 4 (phone) or 5 (tablet) rows of pegs, the town above and the locals below.
- **Dec 28 (checked in jsdom, not yet in the Playwright suite):** medals render (10, one 🎀 after the first mission); the board saved on leaving comes back whole and still lights its bulb.
- **Dec 25 (not yet in the test suite):** 🔧 Fix it: builds a ready-made loop (one or two bulbs) with one fault: a missing wire, an open switch or a burned-out bulb; when every bulb lights it says "Fixed it!", gives a sticker and names what was wrong (`think.debug`).
- **Dec 25 (not yet in the test suite):** four design challenges (`create.design`): fan + bulb together, dim bulb with a resistor (bulb power under 1.2 W), bright bulb (over 4 W, pops at 14 W), two bulbs on two batteries. Each finished challenge plays a fanfare.
- Placing a part feeds the pet. (Dec 2026, not yet in the test suite.)
- 💾 Keep / 📂 My makes (`js/makes.js`): saves every part on the board, per player, up to 8. (Dec 2026, not yet in the test suite.)
- Closing the starter circuit lights the bulb; the meter agrees with Ohm's law.
- Series, parallel, three bulbs, fan and switch challenges can all be completed with real drags.
- Battery and resistor values step when tapped again; Ohm's law holds with a resistor.
- Short circuits warn, too much power pops a bulb, broken and open circuits read zero, nothing shows NaN.
- A finger draws the wire that lights the bulb on touch screens.

## Several children at once
Each finger is tracked and keeps its own wire-in-progress, so two children can wire different parts at once. Tap-to-place works for two at once too (Dec 28): a tapped dot waits for its other end separately on each half of the screen, so one child's tap no longer finishes the other child's part. A tap only finishes the waiting dot on its own half, even when the other half's waiting dot is right next to it (fixed Dec 28; checked in jsdom, not in the suite). A child working alone across the middle line has to tap both dots on one half, or drag.
- The tool (and item) a finger started with stays with that finger, so a second child picking another tool mid-stroke no longer changes the first child's line (fingers keep option, Dec 26 2026).

## History (audit)
- **Dec 31 2026, sound check:** dragging across the board with the meter chosen threw an error; the meter places nothing now. Checked in simulated play (`tools/voice-timing`) and by speech recognition, not by ear.
- Dec 28, 2026: the screen only splits into halves when two or more children play, so one child's tap-tap works anywhere again.
- Dec 28, 2026 (re-score bug 4): the per-half waiting dots leaked: a tap next to *any* waiting dot finished it, whichever half it was on (circuit.js `up`). Now a tap only looks at its own half's dot.
- Dec 28, 2026: medals as pictures, happy bulb faces, glowing wires, and the board kept between visits.
- Dec 28, 2026: one shared "waiting dot" for tap-to-place let a second child finish the first child\'s part; now each half of the screen has its own.
- Parts at the edge broke when the screen narrowed: fixed (the board never shrinks under parts).
- Two bulbs in series on two batteries counted as "parallel"; two separate loops counted as "series": fixed by reading
  the topology from the solver.

## Not done / known gaps
- No capacitors, LEDs (with direction) or AC.
- The town (houses, robot, cat...) starts fresh each visit; only the circuit itself is kept.
- "Here is your circuit from last time!" still needs recording. Info cards are still silent (0 of 6); no adaptive level; the 7+ formula panel is unchanged.

## Keep it this way
- Who a lamp person is, a fan's toy, wire colours and springs live in the `LIFE` WeakMap, never in the saved part (the save format is unchanged).
- Pegs win over scenery: a touch on a peg always starts a wire; pets on the roofs don't take touches meant for pegs or parts.
- Houses, square and pegs are baked in `bake()`; only draw moving things per frame.
- Series/parallel labels must come from the solver, never from counting parts (that was the old bug).

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ◐ · Reading ○ · Talking ○ · Maths ◐ · Creative ◐ · Critical ●
**Aims at ages:** 6-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 2 · Social 1

What it teaches now:
- Real circuits (nodal analysis): series, parallel, switches, resistors, fans; Ohm's law on a meter; short-circuit and burn-out feedback.

Upgrades, most learning first:
1. **Predict the bulbs** (`think.predict`): before closing a switch, guess which bulbs light and how bright.
2. ~~Fix the broken circuit~~ (done Dec 25: 🔧 Fix it).
3. **Explain the flow** (`talk.explain`): a "why" button shows the current path animated with a one-sentence reason.
4. **Younger layer** (ages 5-6): battery-bulb-wire only, with "a loop makes the light work".
5. ~~Design challenges~~ (four added Dec 25) (`create.design`): "make a fan and a light that switch separately".

"Talk about it" questions (`learn.talk`):
- Why did the bulb go out when you opened the switch?
- How is a circuit like a race track?
- What things at home use circuits?

---
_Checked against the code on 2026-12-31._
