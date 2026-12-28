# Brief (kept by the second in command)

Read before every step. Dated lines, newest first. Rules change only on Peter's own words.

## Rules
- 2026-12-28 Peter: everything legit, "no bending rules, at all", "always in the clear but getting the absolute most".
- 2026-12-28 Every game free. Extras are cosmetic, bought by grown-ups behind the typed check, real price and contents
  shown first. No paid randomness, coins, countdowns, guilt, punishing streaks, or "ask a grown-up" (Play Families
  policy, FTC Epic/Apple/Google cases, EU UCPD; docs/PLAY_STORE.md).
- 2026-12-28 No data off the device except the purchase token to server/ack-worker.js (COPPA). No outside scripts or SDKs.
- 2026-12-28 Ads off (js/shop.js CONFIG.ads false): a TWA can't host a certified native banner. Changing that needs Peter.
- 2026-12-28 Branch claude/project-thread-cd5zxz only. No merge to main, no Play Console, payment or developer accounts.
- 2026-12-28 Light checks: npm run check, npm run stamp, npm run test:node (no browser on the cloud computer).
- 2026-12-28 Every new spoken line recorded with Kokoro af_heart; no robot voice for common lines.
- 2026-12-25 Stop on any usage-limit failure and don't resume without Peter.
- 2026-12-25 No new games (polish the 28).

## Decisions
- 2026-12-28 Gate round 5 (adaptive levels in 6 games, per-child picks in 5; uncommitted) and fb63a71, ae9a838, cc253a8:
  FAIL on 5 items in Open items. Passed: levels only go up, easier after misses, Forge skips silent to the child (gold
  kept, no line), 1/2/3 children in Chance, Fireworks, Puzzles, sales, data, ads, voice (check 0 unrecorded), READMEs,
  smoke 28/28, logic, extras. Round 4 FAILs (Robo, Graph faces, Forge medals, circuit-now regex) confirmed fixed.
- 2026-12-28 Gate round 4 (7 games, uncommitted): FAIL on 4 items in Open items. Passed: paint pack hook (owned only, no
  price or lock), sales, data, ads, per-finger, cleanup, youngest(), READMEs, smoke 7/7, logic. Round 3 FAILs fixed in d06e098.
- 2026-12-28 No sad or crying faces on a child's mistake (our no-guilt rule, framework rule 6): a miss shows a puzzled
  or surprised face. Dizzy after a bonk is fine (comedy, shows why). Not a Play Families purchase-context issue.
- 2026-12-28 Medals must never count take-backs: Undo and Start over are free (framework rule 3, never punish experimenting).
- 2026-12-28 Gate round 3 (11 games, uncommitted): pressure, sales, data, public-domain songs (notes only), youngest(),
  READMEs, smoke 11/11, logic pass. Failed on 4 items in Open items. Round 2 FAILs confirmed fixed.
- 2026-12-28 Gate passed: island goals (stickerFor, owner only, loop stops; literal done lines). Round 2 passed on
  pressure, sales, data, per-finger, cleanup, voice ranges, youngest(), emoji 14+ gone; smoke/logic/extras pass.
- 2026-12-28 Cannon (8+) and Balance (6+) don't read players.youngest(); age gating is the shelf's. Puzzle Box still
  does (Sudoku pictures, 2-disk tower under 6). Gate of the island/voice/3-game batch checked this.
- 2026-12-28 Guests play as little kids (age 4) unless grown-ups switch guests to big kids (players.youngest()).
- 2026-12-28 Number Forge stays one shared puzzle for two kids (turn taking).
- 2026-12-28 Prices: Pet friends $1.99, Pet patterns $0.99, Hat wardrobe $1.99, Home worlds $1.99, Island seasons $1.99,
  No ads $0.99 (Peter's price; $2.99 modelled at about twice the revenue), Supporter $9.99.

## Open items
- 2026-12-28 FAIL (gate, round 5) game-designer: games/bridge/bridge.js:325 rebuild() of a bridge saved without `c`
  (every save before round 5, makes library) uses the adapted gap, so anchors move and bank beams drop. Fix:
  load(d.li|0,(d.c|0)||lvAt(d.li|0).cells).
- 2026-12-28 FAIL (gate, round 5) game-designer: games/paint/paint.js:558 learn.tried('paint','create.design') has no ok,
  so each idea card is a miss and now eases Bridge. Fix: learn.played('paint','create.design'); paint README History.
- 2026-12-28 FAIL (gate, round 5) platform: js/app.js:50 after 30 failing frames the loop is dropped silently: frozen
  game, child sees nothing. Fix: on stop show a big "Play again" button (recorded line) that reopens the game.
- 2026-12-28 FAIL (gate, round 5) game-designer: games/laser/laser.js:187 and games/circuit/circuit.js:7 split by half
  even for one child: a second finger across the middle places a new mirror instead of twisting; a Circuit tap-tap on
  neighbour dots either side of the middle no longer places the part. Fix: sideOf returns 0 when players.active.length<2.
- 2026-12-28 FAIL (gate, round 5) qa: tests/13-math-lab.spec.mjs:54 Forge powers test expects xʸ after 12 guest solves;
  guests now reach tier 4 (no ^). Fix: pick an age-8 player or add a _debug tier setter and use it.
- 2026-12-28 note: Cannon README says only Puzzle Box shares think.plan; Robo, Laser, Circuit, Physics, Forge 24 do too.
  js/grownups.js:24 a clock set back keeps the lock past a minute: cap lockUntil at now+60 s on load.
- 2026-12-28 voice-audio: record island goals, onboarding, game names, numbers 21-100 for Forge/Primes/Puzzles/Art.
- 2026-12-28 product-lead: next gaps from the plan Doc: little-kid modes per game, emoji to SVG for old tablets,
  Visual-5 games (Bridge, Puzzle Box, Balance, Primes, Cannon), adaptive levels (6 of 15 built in round 5), replay for
  little-kid games.
- 2026-12-28 Store assets: feature graphic 1024x500, phone and tablet screenshots, manifest screenshots.

## Pushed
- 2026-12-28 27143b3 Round 5: adaptive levels in 6 games, per-child picks in 5, loop failure message; round-5 gate fixes. 5,945 clips.
- 2026-12-28 cc253a8 Extras test reads the new question after a wrong answer.
- 2026-12-28 ae9a838 Platform: g.loop survives a bad frame (stops after 30 in a row); reading panels closed under 9;
  guest shelf up to guest age + 1.
- 2026-12-28 fb63a71 Re-score fixes: Element Box ice freeze, Paint shape lines, gate new question per try + lock kept over reload, Potion age rule; feature graphic.
- 2026-12-28 b7c6125 Round 4: Robo, Graph, Forge, Geo, Physics, Paint, Circuit. Independent re-score at b7c6125: 6.6 (was 6.3).
- 2026-12-28 d06e098 Round 3: 5 bug fixes, Bubble/Fireworks/Feed come-back reasons, Splash toy box, Space aim, 9 songs; 5,829 clips.
- 2026-12-28 d880011 Round 1 and 2: eight games rebuilt, island goals, spoken onboarding, lines recorded.
- 2026-12-28 ffe63cb Circuit and Bridge: tap-to-place for two kids at once.
- 2026-12-28 9451c45 players.youngest(): one age rule; guests little by default.
- 2026-12-28 07c5584 Extras shop, typed check, pet kinds/patterns, level hats, weekly present, daily goals, island button,
  ad space (off), Android TWA config, purchase-check worker, privacy page, listing draft, bundled fonts.

## Blocked (waits on Peter)
- Play developer account, payments profile, in-app products, service account, Cloudflare account for the worker.
- assetlinks home: user-site repo peterbaumgardner.github.io or a custom domain.
- 12 testers for 14 days (closed test) before production.
- Playwright suite needs a real browser (his machine).
