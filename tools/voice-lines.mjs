// Lists every sentence the games may say out loud, one per line, so tools/make-voice.py can record them.
// Two sources: (1) sentence-like string literals in the game and platform code, (2) templates filled from the shared
// word lists (letters, numbers, animals, foods...). Anything a game says that isn't recorded falls back to the
// device's own voice, so this list only has to cover what children hear most.
// Usage: node tools/voice-lines.mjs > /tmp/lines.txt
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { root } from './games.mjs';

/* the same rules the player uses (js/voice.js): split into sentences, then normalise each one into a key */
export const sentences = t => String(t).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  .split(/(?<=[.!?])\s+(?=\S)/).map(s => s.trim()).filter(s => /[a-z0-9]/i.test(s));
export const keyOf = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

const files = [
  ...readdirSync(join(root, 'games')).filter(d => !d.includes('.') && d !== '_template')
    .flatMap(d => readdirSync(join(root, 'games', d)).filter(f => f.endsWith('.js')).map(f => join('games', d, f))),
  'js/rewards.js', 'js/kids.js', 'js/sound.js', 'js/grownups.js', 'js/island.js', 'js/makes.js', 'js/challenges.js',
].filter(f => { try { readFileSync(join(root, f)); return true } catch { return false } });

const out = new Map();   // key -> text as it should be spoken
const add = t => { for (const s of sentences(t)) { const k = keyOf(s); if (k && k.length <= 160 && !out.has(k)) out.set(k, s) } };

/* (1) literals that read like something said to a child */
const looksSpoken = s => s.length >= 2 && s.length <= 160 && /^[A-Z0-9"']/.test(s) && !/[<>{}#=;\\|@$`_]|px\b|\.js|\.css|https?:/.test(s)
  && /[.!?]$/.test(s) && !/^[A-Z0-9_ ]+$/.test(s.replace(/[.!?]/g, ''));
for (const f of files) {
  const src = readFileSync(join(root, f), 'utf8');
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`([^`$\\]*)`/g)) {
    const s = (m[1] ?? m[2] ?? m[3] ?? '').replace(/\\'/g, "'").replace(/\\n/g, ' ').trim();
    if (looksSpoken(s)) add(s);
  }
}

/* (2) templates from the shared word lists (js/data.js) */
const data = {};
vm.runInNewContext(readFileSync(join(root, 'js/data.js'), 'utf8') + ';this.LETTERS=LETTERS;this.ANIMALS=ANIMALS;this.NUMW=NUMW', data);
const { LETTERS, ANIMALS, NUMW } = data;
const NUM = n => n <= 10 ? NUMW[n] : ['eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][n - 11] || String(n);
const cap = s => s[0].toUpperCase() + s.slice(1);
for (const [L, word] of LETTERS) {
  add(`${L}.`); add(`${L}!`); add(`${L} is for ${word}!`); add(`Let's trace ${L}.`); add(`Find ${L}.`); add(`Try ${L}.`);
  add(`Look for the letter ${L}.`); add(`I want something that starts with ${L}!`); add(`What letter starts ${word}?`);
}
for (let n = 0; n <= 20; n++) { add(cap(NUM(n)) + '!'); add(String(n)); }
for (let n = 0; n <= 10; n++) { add(`Let's trace the number ${NUM(n)}.`); add(`You traced ${NUM(n)}!`); add(`You counted ${NUM(n)}!`) }
for (let n = 2; n <= 20; n++) add(`Wow! You remembered ${n} notes!`);
for (const [, a] of ANIMALS) { add(a + '!'); add(a + '.') }

/* Hungry Monster: foods, wishes and counting (data inside games/feed/feed.js) */
const feedSrc = readFileSync(join(root, 'games/feed/feed.js'), 'utf8');
const foods = [...feedSrc.matchAll(/name:'([^']+)', many:'([^']+)', colour:'([^']+)'/g)].map(m => ({ name: m[1], many: m[2], colour: m[3] }));
const colours = ['red', 'yellow', 'orange', 'green', 'purple', 'pink', 'brown', 'blue', 'white', 'black'];
for (const c of colours) { add(`I want something ${c}!`); add(cap(c) + '!') }
for (const f of foods) {
  add(`${f.name} is ${f.colour}!`); add(`${f.name[0]} is for ${f.name}!`); add(f.name + '.');
  for (let n = 1; n <= 10; n++) { add(`I want ${NUM(n)} ${n === 1 ? f.name.toLowerCase() : f.many}!`); add(`${cap(NUM(n))} ${n === 1 ? f.name.toLowerCase() : f.many}!`) }
  for (let a = 1; a <= 4; a++) for (let b = 1; b <= 4; b++) add(`I want ${NUM(a)} ${a === 1 ? f.name.toLowerCase() : f.many} plus ${NUM(b)} more!`);
}
for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) add(`${cap(NUM(a))} plus ${NUM(b)} is ${NUM(a + b)}!`);

/* Magic Paint and Firework Sky: shapes and stamps that count themselves */
const shapes = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'rectangle', 'oval', 'pentagon', 'hexagon', 'moon', 'flower'];
for (const s of shapes) { add(`A ${s}!`); add(cap(s) + '.'); for (let n = 2; n <= 10; n++) add(`${cap(NUM(n))} ${s}s.`) }

/* Rewards and the island: item names ("Water.") from js/rewards.js; Splash Lab toy names */
const rw = readFileSync(join(root, 'js/rewards.js'), 'utf8');
for (const m of rw.matchAll(/:\['[^']+','([^']+)','(?:grow|plant|feed|build|decorate|power)'\]/g)) add(m[1] + '.');
const spl = readFileSync(join(root, 'games/splash/splash.js'), 'utf8');
for (const m of spl.matchAll(/n:'([^']+)'/g)) { add(m[1] + '.'); add(`Tap the water to drop the ${m[1]}.`) }

for (const [k, t] of out) process.stdout.write(`${k}\t${t}\n`);
