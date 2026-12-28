// Node test for the Extras shop, the typed grown-ups check and the new pet/goal/gift loops (jsdom, no real browser).
// Usage: node tests/node/extras.mjs
import { boot } from './env.mjs';
const { win, doc, errors, sleep } = await boot();
const fail = m => { console.error('✗ ' + m); process.exit(1) };
const [players, rewards, shop, G] = ['players', 'rewards', 'shop', 'WiggleBoxGrownups'].map(n => win.eval(n));
const kid = players.add({ name: 'Ana', age: 4, face: '🦊', color: '#FF8A2B' }); players.pick([kid.id]);
// the grown-ups check: no answer is shown, a wrong typed answer does not pass, the right one does
let passed = 0; G.gate(() => passed++);
const q = doc.querySelector('.gw-gate p').textContent.match(/(\d) × (\d)/); if (!q) fail('gate shows no question');
const press = s => { for (const ch of s) doc.querySelector(`.gw-gate [data-key="${ch}"]`).click() };
if (doc.querySelectorAll('.gw-gate [data-key]').length !== 13) fail('gate should be a 12-key pad plus Back');
press('1'); doc.querySelector('.gw-gate [data-key="OK"]').click(); if (passed) fail('wrong answer passed');
// a wrong answer brings a new question
const q2 = doc.querySelector('.gw-gate p').textContent.match(/(\d) × (\d)/);
press(String(q2[1] * q2[2])); doc.querySelector('.gw-gate [data-key="OK"]').click(); if (passed !== 1) fail('right answer did not pass');
// three wrong answers lock it
G.gate(() => passed++); for (let i = 0; i < 3; i++) { press('1'); doc.querySelector('.gw-gate [data-key="OK"]')?.click() }
G.gate(() => passed++); if (!/Too many tries/.test(doc.querySelector('.gw-gate').textContent)) fail('three wrong answers did not lock'); doc.querySelector('.gw-gate button').click();
// the shop: web build says Extras come with the app, demo unlocks
shop.open(); if (doc.querySelectorAll('.shop-p').length !== shop.PACKS.length) fail('shop does not list every pack');
if (!/\$\d/.test(doc.querySelector('.shop-p button').textContent)) fail('price not shown in money');
const msg = await shop.buy('pets'); if (!/Google Play/.test(msg)) fail('web buy should point to the Android app: ' + msg);
win.__wbShopDemo = true; await shop.buy('supporter'); if (!shop.owns('pets') || !shop.owns('noads')) fail('supporter should cover every pack');
doc.querySelector('.shop [data-x="done"]').click();
// the sticker book: pick a paid pet and a pattern once the pet has hatched
const r = players.rec(kid); r.pet.born = Date.now(); rewards.openBook(kid);
doc.querySelector('.book [data-kind="6"]').click(); if (r.pet.kind !== 6) fail('could not pick the octopus');
doc.querySelector('.book [data-pat="stars"]').click(); if (r.pet.pat !== 'stars') fail('could not pick a pattern');
if (!/clipPath/.test(rewards.petSVG(kid, r))) fail('pattern not drawn');
// weekly gift: ready once, then not again the same week
if (!doc.querySelector('.book-gift')) fail('no gift on a new pet'); doc.querySelector('.book-gift').click();
if (rewards.giftReady(r) || doc.querySelector('.book-gift')) fail('gift should wait a week');
doc.querySelector('.book [data-home="sea"]').click(); if (!doc.querySelector('.wb-deco')) fail('home world not shown');
doc.querySelector('.book-x').click();
// today's goals: three games from the shelf, on the home bar
const g = rewards.goals(kid); if (g.list.length !== 3 || new Set(g.list).size !== 3) fail('want 3 different goals');
if (doc.querySelectorAll('#players .goal').length !== 3) fail('goals not on the home bar');
if (!doc.querySelector('#players .who-isl')) fail('no island button on the home bar');
await sleep(50);
if (errors.length) fail('errors: ' + errors.join(' | '));
console.log('✓ Extras: typed check, shop, demo unlock, pets, patterns, gift, home world, goals (jsdom, no real browser)');
process.exit(0);
