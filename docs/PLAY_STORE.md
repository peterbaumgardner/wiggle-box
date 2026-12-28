# Wiggle Box on Google Play: the plan in short

Full research, sources and revenue projections: the Claude Doc "Wiggle Box: Google Play plan and revenue"
(Dec 28, 2026). This file is the part the code depends on.

## Model
- Every game free, forever. Money comes from cosmetic Extras bought by a grown-up (js/shop.js): Pet friends $1.99,
  Pet patterns $0.99, Hat wardrobe $1.99, Home screen worlds $1.99, Island seasons $1.99, No ads $0.99,
  Supporter bundle $9.99 (everything, plus future packs). Prices are set in Play Console with local prices on.
- Ads: none at launch. A TWA can't host a native banner, and Play allows only Families-certified ad SDKs in kids apps.
  The banner space (js/shop.js CONFIG.ads, home screen bottom only) stays off. Mid-case year-1 ad revenue was about
  $350 against about $1,960 from Extras.

## Rules the code keeps (Play Families policy, COPPA, FTC/EU kids-purchase cases)
- Shop only inside the grown-ups area; every purchase asks the typed grown-ups check again (js/grownups.js gate:
  typed answer, no choices shown, locks for a minute after 3 wrong tries).
- Every pack lists exactly what is in it and its real price before buying. No random items, no coins, no bundles that
  leave a balance.
- Children never see a price, an offer, a countdown or "ask a grown-up". In the sticker book a paid look is a grey
  picture with no words and no button.
- Kid-facing loops reward play only: pet levels and level hats, today's three picture goals (nothing lost when
  skipped, no streak), a weekly island present that waits until opened (same contents for everyone that week).
- A refund never removes anything a child earned or chose.
- No data leaves the device except the purchase token to the purchase-check server (server/ack-worker.js), which
  stores and logs nothing. Fonts are bundled (css/fonts.css), so the app calls no font server.

## Android
android/README.md has the steps; android/twa-manifest.json the Bubblewrap config; android/assetlinks.json the
template; server/ack-worker.js the purchase check; store/listing.md the listing text; privacy.html the policy.
