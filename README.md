# Wiggle Box

Touchscreen games for curious kids: painting, physics, chemistry, math and puzzles. Every game is built for several
children touching the screen at once.

**Play:** https://peterbaumgardner.github.io/wiggle-box/

Open it in Chrome, Edge or Safari and install it (address-bar install icon, "Install app" on Android, or Share → Add to Home Screen on iPad/iPhone). After the first visit it works offline.

## How the code is laid out

```
index.html                 the page: home screen markup and the platform scripts
games/registry.js          THE GAME LIST: one line per game (title, icon, section...). The home screen is built from it.
games/<key>/<key>.js       one folder per game: its code ...
games/<key>/<key>.css      ... its own styles (when the registry line says css:true)
games/<key>/README.md      ... and its notes: what it is, what is done and not done. Read it before changing the game.
games/_template/           the starting point for a new game (a working multi-touch sample, its styles, its tests)
js/                        the platform every game shares (see js/README.md):
  util.js  sound.js  effects.js  input.js  ui.js  data.js   helpers: maths, sound, stars and confetti, touch, toolbars
  players.js               the children on this device: each one's stars, pet, loot, stickers and practice record
  learn.js  grownups.js    the learning layer (practice records, adaptive levels, voice, talk prompts) and the grown-ups view
  rewards.js  kids.js      the pet, loot and sticker book; "Who's playing?", the add-a-player form and bedtime
  games.js                 the registry and the loader that fetches a game's files when it opens
  app.js                   home screen, opening and closing games, keyboard, test hook (loaded last)
css/app.css                shared styles (layout, home screen, game shell, lab shell, toolbars)
sw.js                      offline cache (its file list is generated, see npm run stamp)
art-src/                   the drawings (SVG) behind each game's pictures; tools/art/pack.py packs them (docs/art-direction.md)
tools/                     new-game, check, stamp, art/ (pack pictures), shots/ (look at a game without a browser)
tests/                     browser tests; tests/games/<key>.spec.mjs for games made from the template
```

A game's files load only when a child opens it. A mistake in one game shows "Oops" in that game; the home screen and
every other game keep working.

## Extras and Google Play

Every game is free. Grown-ups can buy optional looks (new pets, pet patterns, hats, home screen worlds, island looks, a
Supporter bundle) from the grown-ups area; children never see prices. Purchases go through Google Play Billing in the
Android app, which wraps this site as a Trusted Web Activity. The rules, prices and plan: [docs/PLAY_STORE.md](docs/PLAY_STORE.md);
building the Android app: [android/README.md](android/README.md); the listing text: [store/listing.md](store/listing.md).
Fonts are bundled (css/fonts.css, SIL Open Font License), so the app calls no outside server.

## Learning

Wiggle Box is built as a research template for incidental learning (ages 3-10): motor skills, reading, talking, maths,
creative and critical thinking. The research, the skill map and the rules every game follows are in
[docs/LEARNING_FRAMEWORK.md](docs/LEARNING_FRAMEWORK.md); each game's README has its own Learning plan. Grown-ups can see
what was practised, switch spoken words and "Talk about it" questions on or off, and export the data: hold the ⭐
counter on the home screen for two seconds. Nothing leaves the device.

## Players, pets and stickers

A family adds each child once (name or nickname, age, an emoji face). The home screen then opens on "Who's playing?":
each child sees the games that fit their age (a grown-up can change the list), earns their own stars, and has a pet
that hatches on the first play, cheers in the top bar and grows the more they play. Games drop loot that matches the
lesson (water from Splash Lab, planks from Bridge Builder, fruit from Hungry Monster) and every new idea a child meets
becomes a sticker with a picture and one plain line. Stickers unlock hats for the pet and stars unlock colours.
"Together" lets two or more children play on one screen and all earn. Everything is a picture first, so a child who
can't read yet gets it all. Rewards are surprises and growth only: no streaks, no loot boxes, no timers calling a
child back.

Grown-ups (hold the ⭐ for two seconds) add, change and remove players, pick each child's games, set a bedtime (the pet
falls asleep and the home screen says goodnight; hold the moon for two seconds for 20 more minutes), see each child's
practice, and save a child to a file to load on another tablet. It all stays on the device.

Each child's home screen shows a short shelf of games picked for little ones or big kids first (🎁 More games opens the
rest). Loot is spent on a garden island (🏝️ in the sticker book): plant seeds and water them, stack five blocks to make
a building, bring animal friends with fruit, decorate and light it up. Plants grow a step each new day. Sandboxes show
picture challenge cards (🌋 + 💧 = ❓), some games ask "what will happen?" before you see, Bridge Builder, Circuit Lab,
Physics Lab and Math Art keep a child's makes (💾), and Bubble Pop and Rainbow Piano have two-kid zones (👫).

## Music, feel and flow

Every screen has soft background music made on the fly (no files): a calm mood on the home screen and one for each
section, a key, a tempo and a loop of chords with a little tune that repeats with small changes. It ducks under the voice,
stops in a hidden tab and at bedtime, and the 🎵 buttons switch it off (games with their own sound, Rainbow Piano and
Wave Lab, have none). Every tap in a game gets a soft ring; stars fly from the finger to the counter and stars in a row
climb a happy scale (×3, ×6...); level wins get a fanfare. When a little one stops touching, a 👆 helping hand shows
what to do, with no words. Home tiles show up to three medal stars per game (1, 5 and 15 stars won there) and a ✨ on
games a child has never opened, a big ▶ Keep playing button goes back to the last game, and each child has a level that
grows forever with a fanfare at each new one. Tap your pet in the game bar for a hop and a heart.

Across the games, three kinds of thinking come back again and again (each game's README lists its own):
- **Guess first, then see:** Wave Lab (faster or slower?), Atom Builder (what will it make?), Cannon Range (🚩 where
  will it land?), Shape Lab (how many squares?), Chance Lab (🕵️ is this coin fair?), plus the earlier Splash, Bridge,
  Physics and Element Box tests.
- **Find the bug:** 🐞 Fix it in Robo Coder and 🔧 Fix it in Circuit Lab start from something that almost works.
- **See the numbers:** Bridge Builder's 💰 money bar, Potion Lab's fraction number line, Laser Lab's equal angles,
  Physics Lab's 🏁 tower height, Graph Rider's "too high by 1.5", Prime Garden's 🟦 rectangles, Space Orbits' lap notes.
Little ones get easier first layers where it matters (picture number grids and 2-disk towers in Puzzle Box, a
⭐ Favourites tab in Element Box) and word play in the background (taste words in Feed Munch, up and down words on the
piano, element names under the finger, lower-case letters in Letter Trace).

## The voice

Everything the games say is a recorded clip in `audio/voice/` (one MP3 per sentence, listed in `audio/voice/clips.js`).
Today that is the open **Kokoro-82M** model (voice `af_heart`, Apache License 2.0,
https://huggingface.co/hexgrad/Kokoro-82M) run through **kokoro-onnx** (MIT). A line with no clip stays silent; the
device's robot voice is never mixed in. The service worker keeps the clips, so they work offline.

**What is said** comes from the code: `node tools/voice-script.mjs --json` lists every sentence the games can say, with real
number ranges. `tools/voice-skip.txt` holds text that is only shown, `tools/voice-say.json` how to pronounce hard ones.
**When it is said** is decided in one place, `js/voice.js` (rules at the top of the file). Measure changes with
`tools/voice-timing` (simulated play on a virtual clock: chopped, late, overlapping and lost lines).

**A new ElevenLabs voice.** The script is in 22 blocks of up to 3,000 characters (`voice-scripts/`, two more are optional).

```
# by hand: paste each block on the site, save the audio as wb-01.mp3, wb-02.mp3 ... then
python3 tools/cut-voice.py ~/Downloads

# or all in one go; the key is only read from your own terminal
export ELEVENLABS_API_KEY=...
python3 tools/record-voice.py --plan
python3 tools/record-voice.py --voice VOICE_ID

# listen in voice-takes/check.html, then swap the voice (refuses until every line is there)
node tools/voice-install.mjs
```

**After changing what a game says:** `node tools/voice-blocks.mjs` adds a block with only the new lines, then record that
block the same way. With the Kokoro voice: `python3 tools/make-voice.py --plan` and the steps at the top of that file.
Then `python3 tools/check-voice.py kokoro-takes MODELS` listens to every clip with two speech recognisers and lists the ones
that don't match their words (`--again` in make-voice records those another way). It can't judge single letter sounds
(sss, buh): a person has to listen to those.

## Everyday commands

No build step: plain files, any static web server.

```
npm ci                 # once: installs the test runner
npm run serve          # play locally at http://127.0.0.1:4173/  (index.html#paint opens a game directly)
npm run check          # a few seconds, no browser: registry, files, syntax, offline cache
npm run stamp          # after changing any app file: refreshes the offline cache so devices pick up the change
npm run test:game -- "Magic Paint"   # the browser tests whose names match
npm run test:fast      # every desktop test (about 30 minutes); npm test runs every screen size too
npm run test:node      # no browser needed: plays all 28 games in jsdom (many fingers, every button, Back, leaks) and checks level rules
```

## Add a game

```
npm run new-game -- bugs "Bug Hunt" --section play --icon 🐞 --age 3+
```

That creates `games/bugs/` from the template, adds its line to `games/registry.js`, a test file in `tests/games/`,
and refreshes the offline cache. Open `index.html#bugs` and start changing it. The full guide is in
[games/README.md](games/README.md).

## Work on one game

Everything for a game is in its folder: `games/<key>/<key>.js` and `<key>.css`. Change it, then:

```
npm run check && npm run stamp
npm run test:game -- "<the game's title>"
```

Styles in a game's own CSS file start with the game's class prefix (Magic Paint uses `pp-`), so they can't change
another game. Older games still keep some styles in `css/app.css`; move them into the game's folder when you work on
that game.
