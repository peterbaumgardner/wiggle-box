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
- 2026-12-28 FAIL (gate, round 3) platform: js/players.js:88 remove() skips wb-make-<id>-<game> (js/makes.js:6), so
  saved tanks, tunes, pictures and bridges stay after a child is removed. Fix: add make to the regex.
- 2026-12-28 FAIL (gate, round 3) game-designer: games/feed/feed.js:475 Together writes a seed to every child at the
  first child's free plot, overwriting another child's growing or ripe plant there. Fix: pick a plot free for all.
- 2026-12-28 FAIL (gate, round 3) game-designer: games/fireworks/fireworks.js:134 next star = skyStars.length; after a
  Together sky the slot can already exist, so one earned star is lost each visit. Fix: first free k.j slot.
- 2026-12-28 FAIL (gate, round 3) game-designer: touch targets under 48 px: games/fireworks/fireworks.css:19,30
  (40/36 px), games/feed/feed.css:136,162 (44/34 px). Fix: 48 px minimum, wrap the strip.
- 2026-12-28 voice-audio: record island goals, onboarding, game names, numbers 21-100 for Forge/Primes/Puzzles/Art.
- 2026-12-28 product-lead: next gaps from the plan Doc: little-kid modes per game, emoji to SVG for old tablets,
  Visual-5 games (Bridge, Puzzle Box, Balance, Primes, Cannon), adaptive levels in 15 games, replay for little-kid games.
- 2026-12-28 Store assets: feature graphic 1024x500, phone and tablet screenshots, manifest screenshots.

## Pushed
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
