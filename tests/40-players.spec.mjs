// Players (js/players.js, js/kids.js, js/rewards.js): per-child saves, who's playing, the pet, loot, stickers,
// the grown-ups player tools, player files and bedtime. With no players the app must behave exactly as before.
import { test, expect, home, openGame, goBack } from './helpers.mjs';

const addKid = (page, name, age) => page.evaluate(([n, a]) => players.add({ name: n, age: a }).id, [name, age]);

test('first run: the welcome adds a player, who takes over the guest stars and practice', async ({ page }) => {
  await home(page);
  await page.evaluate(() => { localStorage.setItem('wb-stars', '4'); learn.tried('t', 'math.count', true); learn.flush(); });
  await page.reload();
  await expect(page.locator('.who-welcome')).toBeVisible();
  await page.locator('.who-welcome [data-p="add"]').click();
  await page.locator('.kidform [name="name"]').fill('Ana');
  await page.locator('.kidform [data-age="3"]').click();
  await page.locator('.kidform button[type="submit"]').click();
  await expect(page.locator('.who-me')).toContainText('Ana');
  await expect(page.locator('#home .starn')).toHaveText('4');
  expect(await page.evaluate(() => [learn.key.startsWith('wb-learn-v1:'), learn.data.skills['math.count'].ok])).toEqual([true, 1]);
  // a 3-year-old sees the 2+ and 3+ games only
  const shown = await page.locator('#sections .tile:visible').evaluateAll(t => t.map(x => x.dataset.g));
  expect(shown).toContain('splash'); expect(shown).not.toContain('atoms');
  // the home shelf: a few games first, the rest of their games under 🎁 More games
  expect(shown.length).toBeLessThanOrEqual(8);
  await page.locator('.kid-morebtn').click();
  const all = await page.locator('#sections .tile:visible').evaluateAll(t => t.map(x => x.dataset.g));
  expect(all.length).toBeGreaterThan(shown.length); expect(all).not.toContain('atoms');
});

test('who is playing: each child keeps their own stars; together both earn', async ({ page }) => {
  await home(page);
  await addKid(page, 'Ana', 3); await addKid(page, 'Ella', 7);
  await page.reload();
  await expect(page.locator('.who-kid[data-kid]')).toHaveCount(2);
  await expect(page.locator('#sections')).toBeHidden();
  await page.locator('.who-kid[data-kid]').nth(1).click();
  await expect(page.locator('.who-me')).toContainText('Ella');
  await openGame(page, 'balance');
  await page.evaluate(() => { addStar(); learn.tried('balance', 'math.algebra', true); });
  await expect(page.locator('#gpet .gpet-one')).toHaveCount(1);
  await expect(page.locator('.wbtoast-one').first()).toBeVisible();
  await goBack(page);
  await page.locator('[data-p="switch"]').click();
  await page.locator('[data-p="together"]').click();
  await page.locator('.who-kid[data-kid]').nth(0).click(); await page.locator('.who-kid[data-kid]').nth(1).click();
  await page.locator('[data-p="play"]').click();
  await expect(page.locator('.who-me')).toHaveCount(2);
  await page.evaluate(() => addStar());
  const r = await page.evaluate(() => players.kids.map(k => { const r = players.rec(k); return [r.stars, !!r.pet.born, Object.keys(r.stickers).length > 0]; }));
  expect(r).toEqual([[1, true, true], [2, true, true]]);
  // the pet book opens from the bar and shows the stickers
  await page.locator('.who-me').first().click();
  await expect(page.locator('.book .book-s.got').first()).toBeVisible();
  await page.locator('.book-x').click();
});

test('grown-ups: choose a child\'s games, save a player file and load it back', async ({ page }) => {
  await home(page);
  const id = await addKid(page, 'Ana', 3);
  await page.evaluate(i => players.pick([i]), id);
  await page.keyboard.press('Shift+G');
  const g = page.locator('.grown').first();
  await expect(g.locator('.gw-kid')).toHaveCount(1);
  await g.locator('[data-k="games"]').click();
  await page.locator('.gw-games [data-gk="atoms"]').click();
  await page.locator('.gw-games [data-x="done"]').click();
  expect(await page.evaluate(() => players.gamesFor(players.kids[0]).includes('atoms'))).toBe(true);
  const download = page.waitForEvent('download');
  await page.locator('.grown [data-k="file"]').click();
  const file = await (await download).path();
  await page.locator('.grown .gw-file').setInputFiles(file);
  await expect(page.locator('.grown .gw-kid')).toHaveCount(2);
});

test('bedtime: the home screen says goodnight, and a two-second hold on the moon gives more time', async ({ page }) => {
  await home(page);
  const id = await addKid(page, 'Ana', 3);
  await page.evaluate(i => { players.pick([i]); players.setBedtime({ on: true, sleep: '00:00', wake: '23:59' }); }, id);
  await expect(page.locator('.sleep')).toBeVisible();
  const b = await page.locator('.sleep-moon').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  await page.waitForTimeout(2300); await page.mouse.up();
  { const q = (await page.locator('.gw-gate p').textContent()).match(/(\d) × (\d)/);  // the grown-up check: type the answer
    for (const ch of String(q[1] * q[2])) await page.locator(`.gw-gate [data-key="${ch}"]`).click();
    await page.locator('.gw-gate [data-key="OK"]').click(); }
  await expect(page.locator('.sleep')).toBeHidden();
});
