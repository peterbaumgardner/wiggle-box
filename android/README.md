# Wiggle Box for Android (Google Play)

The Android app is the same web app wrapped as a Trusted Web Activity (TWA) with
[Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap). It opens full screen in Chrome, works offline, and buys
Extras through Google Play Billing (js/shop.js). The plan, rules and revenue model: docs/PLAY_STORE.md.

Steps marked **Peter** need his accounts, money or signature; the rest is commands.

1. **Peter:** make a Google Play developer account (personal), verify identity, and set up the payments profile
   (Play Console > Setup > Payments profile, with bank details).
2. **Peter:** pick where Android checks the app belongs to the site. `assetlinks.json` must be served at the domain
   root: `https://<host>/.well-known/assetlinks.json`. A GitHub Pages project site can't do that, so either
   - make the user-site repo `peterbaumgardner/peterbaumgardner.github.io` with `.well-known/assetlinks.json` and a
     `.nojekyll` file, or
   - point a custom domain at the site (then change `host`, `startUrl` and the icon URLs in twa-manifest.json).
   If this check fails the app still opens, but with a browser bar on top.
3. Install Node 18+, then `npm i -g @bubblewrap/cli` and `bubblewrap doctor` (Bubblewrap 1.28+ targets Android API 36,
   which Play requires; it needs JDK 17 and downloads the Android tools itself).
4. In this folder: `bubblewrap init --manifest https://peterbaumgardner.github.io/wiggle-box/manifest.webmanifest`,
   accept the values from `twa-manifest.json` here (Play Billing on, notifications off). It makes `android.keystore`.
   **Peter:** choose its passwords and keep the keystore and passwords safe and out of git (.gitignore covers them).
5. `bubblewrap build` makes `app-release-bundle.aab`.
6. **Peter:** create the app in Play Console, turn on Play App Signing, upload the .aab to Closed testing.
7. Copy both SHA-256 fingerprints (Release > Setup > App integrity: app signing key and upload key) into
   `assetlinks.json` here, publish it at the root from step 2, and check with
   `adb logcat -v brief | grep -e OriginVerifier -e digital_asset_links`.
8. **Peter:** in Play Console > Monetize > In-app products, make one managed product per pack, ids as in js/shop.js:
   `wb_pets` $1.99, `wb_patterns` $0.99, `wb_hats` $1.99, `wb_homes` $1.99, `wb_islands` $1.99, `wb_noads` $0.99,
   `wb_supporter` $9.99. Turn on local prices.
9. **Peter:** set up the purchase-check server (server/ack-worker.js, a free Cloudflare Worker) and put its URL in
   js/shop.js `CONFIG.ackUrl`. Without it, Play refunds every purchase after 3 days.
10. **Peter:** App content: target audience **5 and under, 6-8**; Ads: **No**; IARC questionnaire; Data safety (see
    store/listing.md); privacy policy URL `https://peterbaumgardner.github.io/wiggle-box/privacy.html`.
11. **Peter:** new personal accounts need a closed test with at least 12 testers opted in for 14 days in a row before
    production. Then apply for production and, after launch, opt in to Teacher Approved.

Testing purchases on a phone: Android 9+, Chrome 101+, the tester's account in License testing, and for a
sideloaded build `chrome://flags/#enable-debug-for-store-billing`.

Ads: a TWA can't show a native ad banner, and Play only allows Families-certified ad SDKs in kids apps. js/shop.js
keeps a switched-off banner space at the bottom of the home screen (`CONFIG.ads`). Turning ads on means moving to a
WebView shell with a certified SDK (AdMob with child-directed treatment and max rating G, Kidoz or SuperAwesome);
see docs/PLAY_STORE.md before doing that.
