# Puzzle Box (`puzzles`)

**What it is:** four classic logic puzzles: Tower of Hanoi, Lights Out, Binary, and Sudoku-style number grids.
**Home tile:** Think Lab · ages 6+ · "Towers, lights, binary and number grids."

## How it plays
- **Tower of Hanoi:** 3 to 7 disks; illegal moves are refused; solving in the fewest moves (2ⁿ − 1) earns a star.
- **Lights Out:** 3×3, 4×4 and 5×5 boards (always solvable); a new board follows a win.
- **Binary:** light bits to make the target number; place values are powers of two.
- **Number grids:** 4×4 and 6×6 Sudoku with exactly one solution; clashes turn red; Erase.

## Code map
- `puzzles.js`: state objects `H`, `LO`, `BI`, `SU`; `countSol` checks uniqueness. Sizing uses container queries
  (`.pzl` in the shared `css/app.css`; new hint and animation styles in `puzzles.css`). Test hook: `GAMES.puzzles._debug` (H, LO, BI, SU, press, setMode, countSol).

## Done (covered by tests, `14-think-lab` › 22 Puzzle Box)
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

## Several children at once
Tap-based on one shared board.

## History (audit)
- Dec 28, 2026: the age this game plans for now comes from `players.youngest()`. Guests count as little kids (age 4) unless the grown-ups switch "Guests play as big kids" on, so a guest no longer gets the full tools by accident.
- Switching puzzles right after winning Lights Out swapped the new puzzle back: fixed (post-win timers check the mode).
- Dec 26 2026 (critic panel fixes): Tower pays one star per tower size (or a new best). Lights, Binary and Sudoku log their tries.

## Not done / known gaps
- No 9×9 Sudoku; no difficulty choice for Lights Out beyond board size.

## Keep it this way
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
_Checked against the code on 2026-12-28._
