// Node smoke test: runs the whole app in jsdom (no real browser), opens every game, plays it the rough way a group of
// children would (several fingers at once, every button, keys), comes home, and checks for thrown errors, games that
// keep running after Back, and stuck timers. It can't see pixels or real touch timing; the Playwright suite does that.
// Usage: npm run test:node [-- key key ...]     (needs: npm i --no-save jsdom)
import { boot, W, H } from './env.mjs';

const only = process.argv.slice(2);
const { win, doc, errors, sleep, until, listeners } = await boot();
const keys = Object.keys(win.WiggleBox.games).filter(k => !only.length || only.includes(k));

const ptr = (el, type, id, x, y) => el.dispatchEvent(new win.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y + 60, buttons: type === 'pointerup' ? 0 : 1 }));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const results = [];
for (const k of keys) {
  const before = errors.length;
  const live0 = listeners(), snap0 = new Map([...win.__live].map(([k, v]) => [k, v.size]));
  win.WiggleBox.ready = null;
  doc.querySelector(`.tile[data-g="${k}"]`).click();
  const ok = await until(() => win.WiggleBox.ready === k);
  const stage = doc.querySelector('#stage');
  let note = ok ? '' : 'never became ready';
  if (ok) {
    const g = win.WiggleBox.current;
    const cv = stage.querySelector('canvas') || stage;
    // three children: fingers going down, wandering and lifting at overlapping times
    for (let round = 0; round < 6; round++) {
      const ids = [1, 2, 3].map(i => i + round * 3), pos = ids.map(() => [rnd() * W, rnd() * (H - 80)]);
      ids.forEach((id, i) => ptr(cv, 'pointerdown', id, ...pos[i]));
      for (let s = 0; s < 8; s++) ids.forEach((id, i) => { pos[i][0] += (rnd() - .5) * 90; pos[i][1] += (rnd() - .5) * 90; ptr(cv, 'pointermove', id, ...pos[i]) });
      ids.forEach((id, i) => ptr(cv, 'pointerup', id, ...pos[i]));
      await sleep(30);
    }
    // every button and chip in the game, once each, like a curious kid
    const btns = [...stage.querySelectorAll('button')].filter(b => !b.disabled).slice(0, 60);
    for (const b of btns) { try { b.click() } catch (e) { errors.push(`click ${b.className}: ${e.message}`) } await sleep(5) }
    // a short burst of taps in a pop-up menu, if one opened
    for (const b of [...doc.querySelectorAll('.popitem')].slice(0, 6)) b.click();
    for (const key of ['ArrowLeft', 'ArrowRight', ' ', 'Enter', 'z', 'n', '1', '2']) doc.dispatchEvent(new win.KeyboardEvent('keydown', { key, bubbles: true }));
    for (let i = 0; i < 6; i++) { const x = rnd() * W, y = rnd() * (H - 80); ptr(cv, 'pointerdown', 50 + i, x, y); ptr(cv, 'pointerup', 50 + i, x, y) }
    await sleep(700);
    doc.querySelector('#back').click();
    await sleep(80);
    if (g.alive) note = 'still running after Back';
    else if (stage.children.length) note = 'stage not cleared after Back';
    else if (listeners() > live0) note = `left ${listeners() - live0} window/document listener(s) behind after Back: ${[...win.__live].filter(([k, v]) => v.size > (snap0.get(k) || 0)).map(([k]) => k).join(', ')}`;
  }
  const errs = errors.slice(before);
  results.push({ k, ok: ok && !note && !errs.length, note, errs });
  process.stdout.write(ok && !note && !errs.length ? '.' : 'x');
}
process.stdout.write('\n');
const bad = results.filter(r => !r.ok);
for (const r of bad) console.error(`✗ ${r.k}: ${[r.note, ...r.errs].filter(Boolean).join('\n    ').slice(0, 1500)}`);
console.log(`${results.length - bad.length}/${results.length} games played cleanly in jsdom (no real browser)`);
win.close();
process.exit(bad.length ? 1 : 0);
