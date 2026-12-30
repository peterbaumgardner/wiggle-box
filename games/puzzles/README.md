# Puzzle Box (`puzzles`)

**What it is:** four classic logic puzzles: Tower of Hanoi, Lights Out, Binary, and Sudoku-style number grids.
**Home tile:** Think Lab · ages 6+ · "Towers, lights, binary and number grids."

## How it plays
- **Tower of Hanoi:** 3 to 7 disks; illegal moves are refused; solving in the fewest moves (2ⁿ − 1) earns a star.
- **Lights Out:** 3×3, 4×4 and 5×5 boards (always solvable); a new board follows a win.
- **Binary:** light bits to make the target number; place values are powers of two.
- **Number grids:** 4×4 and 6×6 Sudoku with exactly one solution; clashes turn red; Erase.

## Code map
- `puzzles.js`: state objects `H`, `LO`, `BI`, `SU`; `countSol` checks uniqueness. `tryMove(from,to)` is the one Tower
  move used by taps and drags; `hanoiWin`, `place(r,c,v)` (Number grid). Medals: `MD = learn.firsts('puzzles.medal')`
  holds ids like `h3g`, `l4s`, `s6b` (game, size, medal); `bestOf(key)`, `award(key,medal,html)` shows the medal card.
  Drags: `drags` (Map by pointerId), ghosts live in `#pz` and are put back after each render (`reghost`). Sizing uses container queries
  (`.pzl` in the shared `css/app.css`; new hint and animation styles in `puzzles.css`). Test hook: `GAMES.puzzles._debug` (H, LO, BI, SU, press, setMode, countSol).

## Done (covered by tests, `14-think-lab` › 22 Puzzle Box)
- **Dec 29 2026, speed (software canvas rig, not a real tablet):** drawing went from about 15 to 7 ms a frame. Upright pictures are scaled once and copied; the torch glow flickers in brightness instead of size. When a slow tablet runs two steps in one frame, only one is drawn.
- **Dec 29 2026, temple of the monkeys (seen in tools/shots pictures, not on a real tablet):** the game opens in **Play**, a carved sandstone hall
  with nothing to solve. Rings thread onto three golden poles in any order, animal tiles stack, fruit, idols and gems can be thrown.
  - **Pokeable:** three stone monkeys that wake up, a monkey on a vine (all vines swing), lion that pours sand, sand heap with buried treasure, two
    torches, sun disc (day, dusk, night), snake in its pot, scarab, toucan, gong, drum, the secret door (three knocks, or any win).
  - **Surprises:** banana on a monkey = awake and a peel; ring on a monkey = hat; ring on the snake = hoop; gem in a torch = blue fire; coconut in a
    torch = two halves; anything in the lion's mouth = shot back out; four rings in order on one pole = party and the door opens.
  - The four puzzles are the same rules in new clothes: carved rings with monkey faces, sun lanterns, torch bowls with the value above, glazed
    tiles with drawn animals. Ring counts are one strip of little towers. Medals are drawn. Monkeys cheer, gasp and wake as you play.
  - Pictures: `art-src/puzzles/make.py` (all our own). `puzzles.js` hands them to the page elements as `--ring1`, `--plaq` tiles and so on;
    `fit()` gives every board its size in pixels.
- Guests (age unknown) now get the small boards first, like the other games, Dec 26 2026.
- Adapts and talks (Dec 26 2026, not yet in the test suite): Lights Out opens at 3×3, 4×4 or 5×5 by `learn.level('think.plan')`, Sudoku 4×4 has fewer gaps at first, the tower starts with 4 disks once a child is ready; 5×5 and 6×6 are hidden for named children under 7. Finishing a tower says how many moves; Lights Out, Sudoku and Binary say their results; Binary says each target.
- Every press feeds the pet. (Dec 2026, not yet in the test suite.)
- Hanoi 3-7 disks solved in the fewest moves earns the star; illegal moves refused.
- Lights Out 3×3, 4×4, 5×5 can be cleared; a new board follows (solvability checked over GF(2)).
- Binary targets made by lighting bits.
- Number grids always have one solution; clashes turn red; Erase works; solving wins.

- **Dec 25 (not yet in the test suite):**
  - 💡 Hint in every puzzle: Tower glows the peg to move from and to (best move from any position, `hanoiNext`); Lights Out glows one light from the answer; Number grid glows a square where only one number fits (`suHint`).
  - Tower: 2-disk start for little ones, disks drop with a bounce, a 🏁 marks the home peg, a chime as the tower grows there, ➡️ Try n+1 after a fewest-moves win; stickers for 4+ disks.
  - Number grid: 🐾 Pictures mode (animals in place of numbers, on by default when a player is under 6); each finished row, column and box sparkles with a chime.
  - Lights Out: each light switched off climbs a chime ladder; sticker for 4×4 and up. The helping hand points at the next useful tap.
- First-time tower stars are remembered per child between visits (learn.firsts), so they really come once. (Dec 26 2026, not yet in the test suite.)

- **Dec 28 2026, look and feel pass (checked in jsdom, not yet in the Playwright suite):**
  - A cosy scene per puzzle, all CSS: Tower on a sunny meadow with clouds, wooden pegs with a round knob and a plank base;
    Lights out in a starry night sky; Binary bulbs with screw bases on a workshop shelf; Number grid as a wooden tray on a
    picnic blanket.
  - Chunky outlined pieces with a shine on top and a shade below (disks, lanterns, bulbs, number tiles).
  - Squash and stretch: a lifted disk bobs, a dropped disk lands with a squash and a little bounce, a refused move wobbles
    the disk and shakes the peg, the finished tower hops on the home peg. Lanterns squash when tapped and their neighbours
    flip a beat later; lit lanterns are awake (eyes and a smile), dark ones are asleep. Bulbs and number squares pop when set.
  - Medals (the replay hook): every Tower size, Lights board and Number grid gives 🥇 🥈 or 🥉, kept per child between
    visits and shown as a picture on its size button. A medal card pops in with spinning rays, all three medals in a row
    (the won one lit), the moves or taps, and ⭐ NEW when it beats the child's best. Tower: gold = fewest moves with no
    hints, silver = fewest with hints or within half again, bronze = the rest. Lights: gold = no more taps than the
    board's own answer and no hints, silver = up to 4 more, bronze = the rest. Number grid: gold = no hints and no
    clashes, silver = up to 2 of those, bronze = the rest. Stars are unchanged (Tower star still only for fewest moves).
  - Two kids at once: drag a disk peg to peg, or drag a number from the pad onto a square. Each finger carries its own
    piece (tracked by pointerId), so two children no longer steal each other's held disk or picked square. Tap-tap still
    works for one child.
  - Children under 6 who are new to it start the Tower with 2 disks.
  - Every win line is spoken from recorded clips: the Tower end lines are four separate `learn.sayN` templates (0 to 100
    moves recorded), the Lights and Number grid lines are plain sentences with the medal in them.

## Several children at once
One shared board. Lights out and Binary are tap-only, so taps never clash. Tower and Number grid also take drags, one
piece per finger. Number grid with two or more children picked (Dec 28): the grid is split down the middle, each half
has its own number pad (yellow left, blue right) and its own picked square, so one child's number never lands in the
other child's square; keys follow the square picked last. Checked in jsdom with two players picked (scratch script, not in the suite).
The Tower's tap-tap disk stays one per board on purpose: there is one tower and only one disk may move at a time, and the
goal peg is on the right, so a per-half disk would stop a child on the left from tapping their disk home. Two children
take turns there, or each drag a disk with their own finger.

## History (audit)
- **Dec 30 2026, voice:** targets are spoken as number clips; goals are the last sentence, so they are never dropped for a reaction. When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 28, 2026: two children shared one picked square in the Number grid; now one square and one pad per half.
- Dec 28, 2026: the Tower end line was a sayN with a ternary first argument, so tools/voice-lines.mjs never recorded it and
  it always went to the device voice or silence: now four literal sayN templates. Two children picking at once took each
  other's held disk or picked square: drags now carry one piece per finger.
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- Switching puzzles right after winning Lights Out swapped the new puzzle back: fixed (post-win timers check the mode).
- Dec 26 2026 (critic panel fixes): Tower pays one star per tower size (or a new best). Lights, Binary and Sudoku log their tries.

## Not done / known gaps
- The recorded hint for Binary still says "bulbs" while the picture shows torch bowls (no new voice lines were made).
- Loose toys in Play are not saved. The new look has no Playwright test and its speed on a cheap tablet has not been measured.
- No 9×9 Sudoku; no difficulty choice for Lights Out beyond board size.
- Binary gives no medal yet (only the pop and the ✅ line).
- Tower tap-tap (`H.held`) is one per board (see above). Guests count as one child, so two guests share one Number grid pad.
- The two pads under a 6×6 grid on a narrow phone have not been seen in a real browser.
- Lights gold compares with the board's own answer (`LO.gen`), which on 4×4 and 5×5 may not be the fewest taps.
- Medals, drags and the new look have no Playwright test yet; drag hit-testing was checked in jsdom with stubbed sizes.
- The info panel is still mostly text (formulas, rules).

## Keep it this way
- `.pzl` lets touches through (`pointer-events:none`); only its children catch them, so the hall behind stays pokeable.
- Files in `art-src/puzzles/` must not start with `tile` unless they are the home tile (pack.py takes them for it).
- New Sudoku boards must keep exactly one solution (`countSol`).

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ○ · Reading ○ · Talking ○ · Maths ◐ · Creative ○ · Critical ●
**Aims at ages:** 6-10 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 2 · Meaningful 1 · Social 1

What it teaches now:
- Tower of Hanoi (fewest moves), Lights Out, binary place value, 4×4 and 6×6 Sudoku with one solution.

Upgrades, most learning first:
1. ~~Younger layer~~ (done Dec 25: picture grids, 2-disk towers).
2. **Plan aloud** (`think.plan`, `talk.explain`): before the tower, the game asks "which disk moves first?".
3. **Adaptive** (`learn.level`): disks, board sizes and grids follow the child.
4. **Binary to the real world** (`math.place`): show binary next to fingers counting (5 = 101).

"Talk about it" questions (`learn.talk`):
- What was your plan for the tower?
- Why does the smallest disk move so often?
- How would you explain Sudoku to a friend?

---
_Checked against the code on 2026-12-30._
