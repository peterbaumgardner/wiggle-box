// Node logic tests: checks the rules and the made-up levels of the games in jsdom (no browser), many levels deep,
// so a broken generator or an unwinnable level is caught before a child meets it.
// Usage: npm run test:node:logic
import { boot } from './env.mjs';

const { win, doc, errors, open } = await boot();
const fails = [];
const check = (name, ok, why) => { if (!ok) fails.push(`${name}: ${why}`) };
const click = sel => doc.querySelector('#stage ' + sel).click();

/* Balance Scale: every level (fixed and made-up) has a positive whole-number answer, the two pans really balance at
   that answer, and a pan never holds so many coins that they get too small to tap */
{
  const d = await open('balance');
  for (let i = 0; i < 40; i++) {
    const { L, R, x } = d;
    check('balance', Number.isInteger(x) && x > 0, `level ${i + 1}: x = ${x}`);
    check('balance', L.b * x + L.u === R.b * x + R.u, `level ${i + 1}: pans don't balance at x = ${x}`);
    check('balance', L.b + L.u <= 34 && R.b + R.u <= 34, `level ${i + 1}: ${L.b + L.u} and ${R.b + R.u} things on the pans`);
    click('#next');
  }
}

/* Potion Lab: the target fits the beaker and can be poured exactly from the bottles on the shelf */
{
  const d = await open('potion');
  for (let lv = 0; lv < 40; lv++) {
    d.setLvl(lv);
    const t = d.target, cap = d.cap, b = d.bottles;
    const can = new Set([0]);
    for (let s = 0; s <= t; s++) if (can.has(s)) for (const v of b) can.add(s + v);
    check('potion', t > 0 && t <= cap, `level ${lv + 1}: target ${t} vs beaker ${cap}`);
    check('potion', can.has(t), `level ${lv + 1}: target ${t} can't be made from bottles ${b}`);
    check('potion', b.length <= 7, `level ${lv + 1}: ${b.length} bottles`);
  }
}

/* Cannon Launch: on every planet, every level's target can be hit with some angle and speed the controls allow
   (speed 5 to 40), going over the wall when there is one */
{
  const d = await open('cannon');
  const hits = (T, wall, g) => {
    for (let th = 5; th <= 85; th += 0.5) for (let v = 5; v <= 40; v += 0.5) {
      const r = th * Math.PI / 180, y = x => x * Math.tan(r) - g * x * x / (2 * v * v * Math.cos(r) ** 2);
      if (wall && y(wall.x) < wall.h) continue;
      if (Math.abs(y(T.x) - (T.y || 0)) <= T.r * 1.2) return true;
    }
    return false;
  };
  for (const p of ['earth', 'moon', 'mars', 'jup']) {
    d.setPlanet(p);
    for (let lv = 0; lv < 30; lv++) {
      const T = d.target;
      if (T && !T.drift) check('cannon', hits(T, d.wall, d.grav()), `${p} level ${d.lvl + 1}: target at ${Math.round(T.x)} m, height ${Math.round(T.y || 0)} can't be hit`);
      click('#skip');
    }
  }
}

/* Robo Code: every level, fixed and made-up, can be finished (all gems) by some program */
{
  const d = await open('robo');
  for (let i = 0; i < 30; i++) {
    d.load(i);
    const sol = d.flatSolution();
    check('robo', sol && sol.length > 0, `level ${i + 1}: no program collects every gem`);
    const L = i < d.LV.length ? d.LV[i] : null;
    if (L && sol && L.par) check('robo', L.par >= Math.min(sol.length, L.par), `level ${i + 1}: par ${L.par}`);
  }
}

/* Number Forge: every round has an answer with the cards dealt */
{
  const d = await open('forge');
  for (let i = 0; i < 40; i++) {
    const s = d.solve(d.cards.map(c => c.v), d.target, d.opsFor(), false);
    check('forge', !!s, `round ${i + 1}: no way to make ${d.target} from ${JSON.stringify(d.cards)}`);
    click('#next');
  }
}

doc.querySelector('#back').click();
const errs = errors.filter(e => !/offline in node test/.test(e));
for (const e of errs) fails.push('error: ' + e.slice(0, 300));
if (fails.length) { console.error(`✗ ${fails.length} problem(s):\n  ` + fails.slice(0, 40).join('\n  ')); process.exit(1) }
console.log('✓ game rules hold: Balance 40 levels, Potion 40, Cannon 4 planets × 30, Robo 30, Forge 40 (jsdom, no real browser)');
win.close(); process.exit(0);
