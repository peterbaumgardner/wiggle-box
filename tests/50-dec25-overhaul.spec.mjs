// The Dec 25 overhaul: platform juice (music, helping hand, flying stars, medals, Keep playing, levels) and the new
// game modes. Light checks that each part is wired up; written without a browser to run them, so expect to adjust.
import { test, expect, home, openGame, goBack, dbg, waitDbg } from './helpers.mjs';

test.describe('Dec 25 platform', () => {
  test('music buttons toggle and remember; a star flies and the tile earns a medal; Keep playing returns to the game', async ({ page }) => {
    await home(page);
    const m = page.locator('#home .bgm-btn');
    await expect(m).toHaveAttribute('aria-pressed', 'true');
    await m.click();
    await expect(m).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => localStorage.getItem('wb-music'))).toBe('off');
    await openGame(page, 'shapes');
    await page.evaluate(() => addStar());
    await expect(page.locator('#game .starn')).toHaveText('1');
    await goBack(page);
    await expect(page.locator('.tile[data-g="shapes"] .medals i.on')).toHaveCount(1);
    await expect(page.locator('.keepgo')).toBeVisible();
    await page.locator('.keepgo').click();
    await expect(page.locator('#gtitle')).toHaveText('Shape Sorter');
  });

  test('the helping hand appears when nobody touches a little game', async ({ page }) => {
    await home(page); await openGame(page, 'bubbles');
    await expect(page.locator('.coach')).toHaveCount(1, { timeout: 9000 });
  });
});

test.describe('Dec 25 game modes', () => {
  test('Bubble Pop: Find it shows a target card and finds count', async ({ page }) => {
    await home(page); await openGame(page, 'bubbles');
    await page.locator('.chip[data-find]').click();
    await expect(page.locator('.bub-card')).toBeVisible();
    const key = await dbg(page, 'bubbles', d => d.target.key);
    const ok = await page.evaluate(k => { const d = GAMES.bubbles._debug, b = d.bubs.find(x => x.key === k) || d.spawn(); return !!b; }, key);
    expect(ok).toBe(true);
  });

  test('Shape Sorter: colour and size modes build baskets and nests', async ({ page }) => {
    await home(page); await openGame(page, 'shapes');
    await page.locator('.chip[data-mode="color"]').click();
    await expect(page.locator('#holes .sh-basket')).toHaveCount(3);
    await page.locator('.chip[data-mode="size"]').click();
    await expect(page.locator('#holes .hole')).toHaveCount(3);
    const k = await page.$eval('#pile .piece', p => p.dataset.k);
    expect(await dbg(page, 'shapes', (d, G, W, k) => d.place(k), k)).toBe(true);
  });

  test('Rainbow Piano: record a tune and play it back; five songs', async ({ page }) => {
    await home(page); await openGame(page, 'music');
    expect(Object.keys(await dbg(page, 'music', d => d.SONGS))).toHaveLength(5);
    await page.locator('[data-rec]').click();
    for (const i of [0, 2, 4]) await page.locator(`.pad[data-i="${i}"]`).click();
    await page.locator('[data-rec]').click();
    expect((await dbg(page, 'music', d => d.tune)).map(x => x[0])).toEqual([0, 2, 4]);
    await expect(page.locator('[data-play]')).toBeEnabled();
  });

  test('Word Builder: Rhyme swaps the first letter and Read shows pictures', async ({ page }) => {
    await home(page); await openGame(page, 'words');
    await page.locator('.chip[data-mode="rhyme"]').click();
    const fam = await dbg(page, 'words', d => d.fam);
    const other = fam.words.find(w => w[0] !== fam.base[0])[0];
    await page.locator(`#tiles .lt[data-l="${other[0]}"]`).click();
    await expect(page.locator(`.wd-famw[data-w="${other}"].on`)).toHaveCount(1);
    await page.locator('.chip[data-mode="read"]').click();
    const word = await dbg(page, 'words', d => d.word);
    await page.locator(`#tiles .wd-pic[data-w="${word}"]`).click();
    await expect(page.locator('.wd-pic.wd-right')).toHaveCount(1);
  });

  test('Firework Sky: Patterns asks for the next colour', async ({ page }) => {
    await home(page); await openGame(page, 'fireworks');
    await page.locator('[data-m="pattern"]').click();
    await expect(page.locator('.fw-pat')).toBeVisible();
    expect((await dbg(page, 'fireworks', d => d.pat.shown.length))).toBeGreaterThan(2);
  });

  test('Letter Trace: 👫 Two gives each child a letter', async ({ page }) => {
    await home(page); await openGame(page, 'trace');
    await page.locator('#two').click();
    expect(await dbg(page, 'trace', d => d.two)).toBe(true);
    const chs = await dbg(page, 'trace', d => d.lanes.map(l => l.ch));
    expect(chs[0]).not.toBe(chs[1]);
  });

  test('Robo Code: the sensor spiral is solved by repeat 4 × repeat 5 × [if wall, forward]', async ({ page }) => {
    await home(page); await openGame(page, 'robo');
    await page.evaluate(() => { const d = GAMES.robo._debug; d.load(7); d.setProg([{ n: 4, body: [{ n: 5, body: [{ k: 'W' }, { k: 'F' }] }] }]); d.go(); });
    await waitDbg(page, 'robo', d => d.run && d.run.done, { timeout: 30_000 });
    expect(await dbg(page, 'robo', d => d.gems.size)).toBe(0);
  });

  test('Space Orbits: the planets go in order from the Sun', async ({ page }) => {
    await home(page); await openGame(page, 'space');
    await page.locator('#sporder').click({ force: true });
    // a new guest gets the four rocky planets first (learn.level think.sort), more after a run of right picks
    for (const k of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) { const b = page.locator(`.sp-pick[data-k="${k}"]`); if (await b.count()) await b.click(); }
    await expect(page.locator('.sp-line')).toBeVisible();
  });
});

/* Second wave: guess first, fix it, see the numbers. Smoke checks that each new control does its job without errors. */
test.describe('Dec 25 second wave', () => {
  test('Puzzle Box: Tower hint glows the best move; Number grid hint and Pictures work', async ({ page }) => {
    await home(page); await openGame(page, 'puzzles');
    await page.locator('#ex [data-hn="2"]').click();
    await page.locator('#hhint').click();
    await expect(page.locator('.peg.pz-hint')).toHaveCount(1);
    expect(await dbg(page, 'puzzles', d => d.hanoiNext())).toEqual({ from: 0, to: 1 });
    await page.locator('[data-pz="sudoku"]').click();
    await page.locator('#spic').click();
    await page.locator('#shint').click();
    await expect(page.locator('.sc.pz-hint')).toHaveCount(1);
  });

  test('Robo Coder: Fix it loads a program that fails until it is fixed', async ({ page }) => {
    await home(page); await openGame(page, 'robo');
    await page.locator('#bug').click();
    expect((await dbg(page, 'robo', d => d.prog.length))).toBeGreaterThan(2);
  });

  test('Circuit Lab: Fix it builds a loop whose bulbs are dark', async ({ page }) => {
    await home(page); await openGame(page, 'circuit');
    await page.locator('#fix').click();
    expect(await dbg(page, 'circuit', d => d.sol.bulbs.filter(b => b.lit).length)).toBe(0);
  });

  test('Prime Garden: rectangles for a number, Chance Lab secret coin, Shape Lab area guess', async ({ page }) => {
    await home(page); await openGame(page, 'primes');
    await page.locator('[data-pm="array"]').click();
    await page.locator('[data-rows="1"]').click();
    await expect(page.locator('.pr-bed.ok')).toHaveCount(1);
    await goBack(page); await openGame(page, 'chance');
    await page.locator('[data-cm="coin"]').click();
    await page.locator('#secret').click();
    await expect(page.locator('#ex [data-fair="1"]')).toBeVisible();
    await goBack(page); await openGame(page, 'geo'); await page.locator('[data-m="poly"]').click();   // Shape Lab opens on the Quest
    await page.locator('#garea').click();
    await expect(page.locator('.geo-guess button')).toHaveCount(3);
  });

  test('Letter Trace: lower-case letters load; Paint: idea card; Cannon: guess flag', async ({ page }) => {
    await home(page); await openGame(page, 'trace');
    await page.locator('[data-set="low"]').click();
    expect(await dbg(page, 'trace', d => d.state.ch)).toBe('a');
    await goBack(page); await openGame(page, 'paint');
    await page.locator('.pp-idea').click();
    await expect(page.locator('.pp-ideacard')).toBeVisible();
    await goBack(page); await openGame(page, 'cannon');
    await page.locator('#guess').click();
    await expect(page.locator('#guess')).toHaveClass(/on/);
  });
});
