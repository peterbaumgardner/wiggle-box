# Hungry Monster (`feed`)

**What it is:** an always-open shared toy. Feed Munch the monster, mix silly snacks in a bowl, plant things in the garden
and make discoveries, all at the same time, with no turns, no rounds and no wrong answers.
**Home tile:** Play & Learn · ages 3+ · "Feed Munch, mix silly snacks, and make discoveries together."

**The world (Dec 29 2026): the monster diner.** The child is the cook. Munch, a big furry puppet, and friends who drop in
(tall Noodle, tiny one-eyed Dot, five-eyed Blink, Mop with the hair over their eyes) sit across the counter.

## How it plays
- Drag food from the shelf to Munch to feed him, or just tap a food and it flies into his mouth (every food is accepted,
  no waiting for a round). While carried, a food rides just above the fingertip with its name under it (first letter
  bold); Munch opens wide when it comes close.
- **Munch's wishes** (a thought bubble above him): "I want 3 🍓" with dots that fill as the children count the food
  in ("1 strawberry! 2 strawberries!"), "something RED", "something that starts with B", and for older children
  "2 🍎 + 3 🍎" with two groups of dots and the sum at the end. Wishes are invitations, never locks: Munch eats
  everything, any child can help, and a wish nobody goes for changes by itself. The first wish, and every third after,
  gives a surprise star.
- Drag two ingredients together to mix a recipe; drop a third in the garden to plant it.
- Tap Munch to pat him (he repeats his wish), tap the bowl to stir, tap the garden to grow; his mood changes with what
  happens. The bowl and garden count too ("1 in the bowl, add 1 more", "2 planted, 1 more to grow a snack").
- Discovered recipes are remembered between visits.
- **Munch's patch:** four plots of soil under Munch. Every wish the children finish gives a seed of the food he asked for;
  it flies into the first empty plot and sprouts. A few minutes later (or when it rains) it buds; the next day it is ripe.
  Tap a ripe plant to pick a golden home-grown food; Munch calls it his favourite and gives a star. Tap a growing plant to
  water it. Kept per child between visits; plants never wilt.

## Code map
- `feed.js`: a per-pointer action registry (every finger owns the item it holds; feeding commits exactly once).
  **All positions are measured from the stage's top-left, and food is drawn in a layer covering the whole stage**
  (`.feed-items` is a direct child of `.feed-v2`, not of the world), so a food is always where the finger is. Drops are
  judged where the food is. Let-go food rests inside the play world (`restInWorld`).
- Wishes: `pickWish()` chooses by `learn.level('math.count', 4)`: level 0 counts 1-3 or a colour; 1 counts 2-5, colour
  or a first letter; 2 counts 4-7 or a letter; 3 counts 5-10; 4 counts 5-10 or adds two groups. A finished wish calls
  `learn.tried` (so the level follows the children); 8 unrelated foods count as a miss and bring a new wish.
- Test hook: fed, mixed, planted, pats, simultaneous, activePointers, looseFood, recipes, bowlItems, mood, wish,
  wishes, foodAt(), sampleWish(), setWish().
- **The diner** (one block in `feed.js`): `layout()` works out where everything stands and keeps the wall and the counter
  in off-screen canvases; `frame()` draws the rest on `.feed-cv`; `drawMonster()` / `stepMonster()` move one monster (`KINDS`
  holds the places of eyes, mouth and hat on each picture); `eatShow()` is a food flying in and being bitten; `toys` are the
  things a finger can carry; `pokeScene()` is what the room does when touched. The buttons (`#mon`, `.feed-source`,
  `.feed-plot`, `#feed-bowl`, `#feed-garden`) are see-through touch targets over the drawing.
- Pictures: `art-src/feed/` (`make.py` draws them all with `kit.py`; `python3 tools/art/pack.py feed --quality 82`).
- `feed.css`: all `.feed-v2` styles, including a reduced-motion rule. `layout()` sets `.feed-tall` (upright) and `.feed-low`
  (a phone on its side) from the stage's size, in place of media queries.
- Saved in `localStorage`: `wb-feed-recipes-v2` (discoveries). Munch's patch is per child in `learn.firsts('feed.garden')`
  as events `p<n>.<plot>.<food>.<minute>` and `h<n>` (picked), replayed by `readPatch()`; the first child playing's
  garden is shown, and planting or picking is written for every child playing.
- Test hook additions: `patch`, `giveSeed(foodId)`, `tapPlot(i)`, `agePlot(i, minutes)` (in memory only).
- Design spec: `docs/HUNGRY_MONSTER_2_PLAN.md`. CI: `.github/workflows/hungry-monster.yml` runs this game's tests on
  every push to main that touches `games/feed/**`, then refreshes the offline cache version.

## Done (covered by tests, `12-play-and-learn` › 09 Hungry Monster)
- **Dec 29 2026 (looked at in `tools/shots`, jsdom smoke; no Playwright run):** the monster diner. 98 own pictures and three
  backgrounds; no emoji left on screen. Munch chews, his cheeks fill, he burps a rainbow every fifth food, turns the colour of
  what he ate, waves when bored, looks at the finger. Two seats for visitors who want a food (a cloud over their head),
  can be fed and tickled (each has its own trick), leave and make room for the next.
  - To poke: window (day, dusk, night), neon sign, two lamps, clock, photo, pie case (a mouse lives in it), jukebox (everybody
    dances), bell (calls the next visitor), napkins, mixer, window box, pots, plates, visitors, Munch.
  - To carry: pepper pot (sneeze: food and napkins blow about), ketchup and mustard (on a monster or on a food), and two of four
    things to wear (sunglasses, chef's hat, party hat, bow tie) that go on anybody and come off again.
  - Combinations: two foods in the mixer make a milkshake, a sundae (cookie or cupcake) or a skewer (carrot or corn) showing both;
    pepper + monster; sauce + food = rainbow burp; the burp cloud colours the visitor it reaches; hat + anybody.
  - Different each visit: visitors, what they wear and want, time of day, the things to wear.
- **Dec 28 2026 (jsdom smoke only, no Playwright test yet):** Munch's patch (cross-day goal from the plan's garden phase):
  seed packet flies from Munch to the plot ("A seed for our garden!"), soil mounds with ink outlines, swaying stem and
  leaves, a 🌼 bud, a glowing ripe food with a sparkle; coming back to a ripe plant: "Look! Our garden grew!"; picking makes
  a golden home-grown food (sticker "Seeds grow into food!" the first time); feeding it: fanfare, "My favourite!" and a star.
- Counting lines and food names now use the recorded sentences ('Three apples!', 'Apple.'), Dec 26 2026.
- **Dec 25 (not yet in the test suite):** taste words: each food has one (crunchy, sour, juicy, sweet, soft); the caption shows it after a bite and Munch says it now and then (once per food every 15 s, never over a wish line) (`talk.vocab`). From counting level 2, Munch also wishes for two things at once: a colour and a taste word that one food has ("I want something red and crunchy!") (`think.sort`).
- **Dec 25 (not yet in the test suite):** surprises in Munch's world, at most one every 36-56 s and only while children are
  playing: a 🦋 butterfly (tap it and it lands on Munch's horn), 🌧️ rain that waters the garden (one sprout) and leaves a
  🌈, a 🎈 balloon (pop it and a food falls out), a 🐦 bird that tweets on Munch's head, and a sneeze. `_debug.surprise(kind)`.
  Helping hand drags a shelf food to Munch.
- Each new recipe becomes a sticker (`rewards.discover`). (Dec 2026, not yet in the test suite.)
- Feeding never waits for a round and accepts every food once.
- Independent food actions: mix two ingredients, then plant a third.
- Two fingers really drag two foods at once into Munch, and each food stays just above its own finger the whole way.
- A food let go over the shelf rests back inside the play world, still visible and draggable.
- Wishes: counting fills the dots and is said; other food is still eaten ("I still want 2"); colour, first-letter and
  adding wishes work; the first wish gives a star; a new wish follows by itself.
- Wishes grow with the children: counts of 1-3 at first, 4-7 at level 2, adding at level 4.
- Opens/closes cleanly, no leaks; fits every screen size.

## Several children at once
Yes, by design (the whole point of version 2): separate fingers move separate food at the same time.

## History
- **Dec 30 2026, voice:** orders are two short sentences ("I want some bananas! Five!"). When lines start, wait or give way is decided in `js/voice.js` for every game. Measured with `tools/voice-timing` (simulated play), not heard.
- Dec 29, 2026: the sky-and-grass stage with emoji food became the monster diner; the bowl is now a milkshake mixer and the GROW box a window box (same ids and rules).
- Dec 28, 2026: Munch's patch added (nothing to work toward across days was the Replay gap in the Dec 26 review).
- Dec 28, 2026: in Together a seed could land in a plot where another child had a plant growing and replace it; seeds now go only into a plot that is empty for every child playing (no such plot, no seed that time). Plots and the patch are at least 48 px on every screen.
- Dec 28, 2026: emoji newer than Emoji 13 (Android 11) swapped for older ones, so old Android tablets show a picture instead of a box.
- **Touch and drag fix (2026-11-28):** food was positioned from the stage's corner but drawn inside the play world,
  so it appeared about 70 px below and right of the finger, was invisible (clipped) while leaving the shelf, and drops
  were judged at the finger rather than at the food. Food now lives in a full-stage layer, rides just above the
  fingertip, and drops are judged where it is. The old two-finger test never moved its fingers (it tapped), so it
  didn't catch this; the new test drags.
- **Learning brought back:** version 2 had removed the counting rounds ("Feed me 3 🍓", adding). They returned as
  wishes that never lock play, plus food names, colour words and counting in the bowl and garden.
- Replaced turn-like counting rounds with continuous shared touch play (feat(feed) commits); responsive kitchen
  layout; every ingredient visible on narrow portrait screens.
- Dec 26 2026 (critic panel fixes): Counting wishes say the number as a word, so the recorded voice speaks the whole line.

## Not done / known gaps (compared with `docs/HUNGRY_MONSTER_2_PLAN.md`)
The plan's phases 4-7 are only partly built. Not found in the code:
- the garden's world reactions beyond planting and rain; the discovery book screen; decorating;
- monster invitations and idle behaviours from the plan's personality table (moods exist, but in a reduced form);
- full keyboard play: Enter or Space on a focused food feeds Munch, but food can't be moved into the bowl or garden
  without a finger or mouse;
- the plan's real-device and observed-play validation (phase 7) has not been done.
- Shelf food can only be picked by dragging or tapping; on a very narrow phone the shelf wraps to two rows.
- Wishes don't yet use the bowl (e.g. "mix me something yellow"); the patch only takes seeds from wishes, not food dragged onto it.
- With two children together the patch shows the first child's garden only.
- Ripe means a new calendar day on this device; a child who plays at 11 pm sees it ripe at midnight.

- Feeding a visitor counts in the total but not for Munch's wish.
- The mixer can take a mixed snack again; the picture then shows only its first food.

## Keep it this way
- Everything in the room is drawn in stage coordinates on one canvas; no `shadowBlur`, `filter` or gradients per frame.
- A toy or a visitor in front of Munch gets the touch first; shelf food, pots, mixer and window box keep their DOM buttons.
- No global locks, no turns, no scolding: plan section 3's hard requirements.
- Every finger owns what it holds; a feed must commit exactly once, even if two fingers drop at once.

## Learning plan
See `docs/LEARNING_FRAMEWORK.md` for the research, the skill ids and the rules every game follows.

**Learning areas today:** Motor ● · Reading ◐ · Talking ◐ · Maths ● · Creative ● · Critical ◐
**Aims at ages:** 3-6 · **Four pillars (estimate, 0-3):** Active 3 · Engaged 3 · Meaningful 2 · Social 3

What it teaches now:
- Counting visible sets with Munch's counting wishes (`math.count`), adding two groups (`math.add`, older children),
  colour words (`talk.vocab`), first letters (`reading.letters`), food names on every pick-up; all recorded with
  `learn.saw` / `learn.tried`, and the wish size follows the children.
- Shared play with no turns: feeding, mixing two ingredients into recipes, planting; recipe discoveries kept between visits.
- Many fingers at once (each finger owns its food).

Upgrades, most learning first:
1. **Done (2026-11-28):** counting wishes with visible dots, colour and letter wishes, adding.
2. **Two-property wishes and favourites** (`think.sort`, research #15): colour-and-taste wishes done Dec 25; still to do: Munch remembers
   which foods the children gave him most and says so (teach-a-character).
3. **Food words and feelings** (`talk.vocab`): taste words done Dec 25; still to do: Munch's face names a feeling.
4. **Recipe cards as print** (`reading.words`): discovered recipes get a card with the words and pictures.
5. **Weather and garden from the plan** (`think.predict`): the unbuilt parts of `docs/HUNGRY_MONSTER_2_PLAN.md` (weather, surprise events, discovery book) as predict-then-see moments.

"Talk about it" questions (`learn.talk`):
- What should we cook for Munch next? Why?
- Which snack do you think Munch likes best?
- How many things did Munch eat? Let's count.

---
_Checked against the code on 2026-12-30._
