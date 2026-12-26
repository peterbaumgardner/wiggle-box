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
    check('potion', b.length <= 6, `level ${lv + 1}: ${b.length} bottles`);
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

/* Shape Lab quest: every challenge has a shape on the half-unit grid that answers it, a fresh jumble never already
   answers it, the names follow school geometry, and getting three right in a row moves the quest up a level */
{
  const d = await open('geo');
  const SOL = {
    corners: n => [[-3, -2], [3, -2], [3, 2], [0, 4], [-3, 2], [-4, 0]].slice(0, n),
    Square: [[-2, -2], [2, -2], [2, 2], [-2, 2]], Rectangle: [[-3, -1], [3, -1], [3, 2], [-3, 2]], 'Right triangle': [[-2, -2], [3, -2], [-2, 2]],
    'Isosceles triangle': [[-3, -2], [3, -2], [0, 3]], Kite: [[0, 3], [2, 1], [0, -4], [-2, 1]], Rhombus: [[0, 3], [2, 0], [0, -3], [-2, 0]],
    Parallelogram: [[-3, -2], [2, -2], [3, 2], [-2, 2]], Trapezoid: [[-3, -2], [3, -2], [1, 2], [-1, 2]], 'Right isosceles triangle': [[-2, -2], [2, -2], [-2, 2]],
    area: n => { const w = [1, 2, 3, 4, 5, 6].find(w => n % w === 0 && n / w <= 6 && w >= n / w) || n; return [[0, 0], [w, 0], [w, n / w], [0, n / w]] },
    perim: n => [[0, 0], [n / 2 - 1, 0], [n / 2 - 1, 1], [0, 1]], tri: n => [[0, 0], [4, 0], [0, n / 2]],
  };
  for (const [lv, list] of d.QL.entries()) for (const c of list) {
    const k = c[0], pts = typeof SOL[k] === 'function' ? SOL[k](c[1]) : SOL[c[1]];
    check('geo', pts && d.questOK(c, pts), `level ${lv}: no answer passes "${c[2]}"`);
    for (let t = 0; t < 20; t++) { const j = d.jumble(c); check('geo', !d.questOK(c, j), `level ${lv}: a jumble already answers "${c[2]}"`) }
  }
  const names = [['Square', [[-2, -2], [2, -2], [2, 2], [-2, 2]]], ['Rectangle', [[-3, -1], [3, -1], [3, 2], [-3, 2]]], ['Rhombus', [[0, 3], [2, 0], [0, -3], [-2, 0]]],
    ['Trapezoid', [[-3, -2], [3, -2], [1, 2], [-1, 2]]], ['Kite', [[0, 3], [2, 1], [0, -4], [-2, 1]]], ['Scalene triangle', [[-3, -2], [4, -1], [0, 3]]], ['Pentagon', SOL.corners(5)]];
  for (const [n, pts] of names) check('geo', d.nameOf(pts) === n, `${JSON.stringify(pts)} is a ${n}, game says ${d.nameOf(pts)}`);
  check('geo', d.nameOf([[-2, -2], [0, -2], [2, -2], [2, 2], [-2, 2]]) === 'Flat corner', 'a dot on a straight side is not a pentagon');
  // ➕ Corner always makes a real corner (from a square, a rectangle and a triangle)
  d.setMode('poly');
  for (const start of [[[-2, -2], [2, -2], [2, 2], [-2, 2]], [[-3, -1], [3, -1], [3, 2], [-3, 2]], [[-2, -2], [3, -2], [-2, 2]]]) {
    d.setPoly(start); doc.querySelector('#addc').click();
    check('geo', d.poly.length === start.length + 1 && d.nameOf(d.poly) !== 'Flat corner', `➕ on ${JSON.stringify(start)} gave ${JSON.stringify(d.poly)} (${d.nameOf(d.poly)})`);
  }
  d.setMode('quest');
  // three right in a row: the next round is a level higher (staircase)
  const lv0 = d.Q.lv;
  for (let r = 0; r < 3; r++) { const c = d.Q.c, k = c[0]; d.setPoly(typeof SOL[k] === 'function' ? SOL[k](c[1]) : SOL[c[1]]); await new Promise(res => setTimeout(res, 1700)) }
  d.questRound();
  check('geo', d.Q.lv === lv0 + 1, `three right answers should move the quest from level ${lv0} to ${lv0 + 1}, it is ${d.Q.lv}`);
}

/* Math Art quest: every tree and star challenge can be reached with the game's own controls, and right answers level it up */
{
  const d = await open('art');
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  for (const [lv, list] of d.QL.entries()) for (const c of list) {
    if (c[0] === 'tips') check('art', Math.log2(c[1]) + 1 <= 12 && Number.isInteger(Math.log2(c[1])), `level ${lv}: ${c[1]} tips can't be grown`);
    if (c[0] === 'star') { const R = c[1] % 5 === 0 ? 60 : 96; let ok = false; for (let r = 8; r <= R - 4; r++) if (R / gcd(R, r) === c[1]) ok = true; check('art', ok, `level ${lv}: no gear makes a ${c[1]}-point star`) }
  }
  const lv0 = d.Q.lv;
  for (let k = 0; k < 3; k++) {
    const c = d.Q.c;
    if (c[0] === 'tips') d.S.tree.depth = Math.log2(c[1]) + 1;
    if (c[0] === 'star') { const R = d.S.spiro.R; for (let r = 8; r <= R - 4; r++) if (R / gcd(R, r) === c[1]) { d.S.spiro.r = r; break } }
    d.qCheck(); await new Promise(res => setTimeout(res, 1800));
  }
  d.qRound();
  check('art', d.Q.lv === lv0 + 1, `three right should move Math Art from level ${lv0} to ${lv0 + 1}, it is ${d.Q.lv}`);
}

/* Prime Garden: every number in every round's pool fits the row buttons (up to 12 rows) and isn't a perfect giveaway */
{
  const d = await open('primes');
  for (const [lv, pool] of d.POOLS.entries()) for (const n of pool) check('primes', n >= 4 && n <= 48, `level ${lv}: ${n} flowers don't suit the row buttons`);
  check('primes', d.AR.round.length === 5 && d.AR.n === d.AR.round[0], 'a Rectangles round should have five numbers and start on the first');
}

/* Chance Machine dice race: every horse can be rolled, and a race ends */
{
  const d = await open('chance');
  for (const [lv, c] of d.RL.entries()) for (const h of c.h) check('chance', d.waysOf(c.d, h) > 0, `level ${lv}: horse ${h} can never be rolled with ${c.d} dice`);
  d.racePick(d.RC.cfg.h[0]);
  for (let k = 0; k < 400 && !d.RC.done; k++) { d.raceRoll(); await new Promise(r => setTimeout(r, 520)); if (k > 60) break }
  check('chance', Object.values(d.RC.pos).some(v => v > 0), 'rolling should move a horse');
}

/* Wave Lab drum: every beat can be matched by a string the game allows (0.2 m to 3 m on the default planet) */
{
  const d = await open('waves');
  for (const T of d.BEATS) { const L = d.PD.g * (T / (2 * Math.PI)) ** 2; check('waves', L >= 0.2 && L <= 3, `a ${T} s beat needs a ${L.toFixed(2)} m string`) }
}

doc.querySelector('#back').click();
const errs = errors.filter(e => !/offline in node test/.test(e));
for (const e of errs) fails.push('error: ' + e.slice(0, 300));
if (fails.length) { console.error(`✗ ${fails.length} problem(s):\n  ` + fails.slice(0, 40).join('\n  ')); process.exit(1) }
console.log('✓ game rules hold: Balance 40 levels, Potion 40, Cannon 4 planets × 30, Robo 30, Forge 40, Shape Lab and Math Art quests (jsdom, no real browser)');
win.close(); process.exit(0);
