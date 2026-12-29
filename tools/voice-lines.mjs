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
  'js/rewards.js', 'js/kids.js', 'js/app.js', 'js/sound.js', 'js/grownups.js', 'js/island.js', 'js/makes.js', 'js/challenges.js',
].filter(f => { try { readFileSync(join(root, f)); return true } catch { return false } });

const out = new Map();   // key -> text as it should be spoken
/* words shown on screen but never spoken (a drawn icon replaced the emoji that used to mark them as labels) */
const LABELS = new Set(['shortcut', 'going up', 'going down', 'taller', 'soap', 'tap the water to drop the soap', 'put anyone in a basket',
  'when both sides weigh the same the bough is level', 'a key opens a lock', 'every mission done', 'build anything', 'only primes left', 'near or far',
  'big or small', 'in time with the drum', 'what did you see', 'hold for a big one', 'drag for sparkles']);
const add = t => { for (const s of sentences(t)) { const k = keyOf(s); if (k && !LABELS.has(k) && k.length <= 160 && !out.has(k)) out.set(k, s) } };

/* (1) literals that read like something said to a child */
const looksSpoken = s => s.length >= 2 && s.length <= 160 && /^[A-Z0-9"']/.test(s) && !/[<>{}#=;\\|@$`_]|px\b|\.js|\.css|https?:/.test(s)
  && /[.!?]$/.test(s) && !/^[A-Z0-9_ ]+$/.test(s.replace(/[.!?]/g, ''));
/* a small scanner instead of one regex: it skips comments and follows ${...} inside template literals, so a quote in
   a comment or in a template's HTML never pairs up with the next string. Plain templates (no ${}) count as strings. */
function literals(src) {
  const found = [], stack = [];   // stack: brace depth for each open ${ ... }
  let i = 0, depth = 0;
  const str = q => { let t = ''; i++; while (i < src.length && src[i] !== q && src[i] !== '\n') { if (src[i] === '\\') { t += src[i] + src[i + 1]; i += 2 } else t += src[i++] } i++; return t };
  const tpl = () => { let t = '', plain = true; i++; while (i < src.length) { const c = src[i];
      if (c === '\\') { t += c + src[i + 1]; i += 2 } else if (c === '`') { i++; break }
      else if (c === '$' && src[i + 1] === '{') { plain = false; i += 2; stack.push(depth); depth = 0; return null }
      else { t += c; i++ } }
    return plain ? t : '' };
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') i++; continue }
    if (c === '/' && n === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; continue }
    if (c === "'" || c === '"') { found.push(str(c)); continue }
    if (c === '`') { const t = tpl(); if (t) found.push(t); continue }
    if (c === '{') { depth++; i++; continue }
    if (c === '}') { if (depth === 0 && stack.length) { depth = stack.pop(); i++; // back inside the template: read to its end or next ${
        while (i < src.length) { const d = src[i]; if (d === '\\') i += 2; else if (d === '`') { i++; break } else if (d === '$' && src[i + 1] === '{') { i += 2; stack.push(depth); depth = 0; break } else i++ }
        continue } depth--; i++; continue }
    i++;
  }
  return found;
}
for (const f of files) {
  for (const lit of literals(readFileSync(join(root, f), 'utf8'))) {
    const s = lit.replace(/\\'/g, "'").replace(/\\n/g, ' ').trim();
    if (looksSpoken(s)) add(s);
  }
}
/* whole sentences inside templates ("New sticker! ${name}" -> "New sticker!"): the fixed parts between the ${...} */
for (const f of files) {
  const src = readFileSync(join(root, f), 'utf8');
  for (const m of src.matchAll(/`([^`]*\$\{[^`]*)`/g)) {
    const t = m[1].replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, '\u0000').replace(/<[^>]+>/g, ' ');
    for (const sen of sentences(t)) if (!sen.includes('\u0000') && looksSpoken(sen)) add(sen);
  }
}

/* (2) templates from the shared word lists (js/data.js) */
const data = {};
vm.runInNewContext(readFileSync(join(root, 'js/data.js'), 'utf8') + ';this.LETTERS=LETTERS;this.ANIMALS=ANIMALS;this.NUMW=NUMW', data);
const { LETTERS, ANIMALS, NUMW } = data;
const NUM = n => n <= 10 ? NUMW[n] : ['eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][n - 11] || String(n);
const cap = s => s[0].toUpperCase() + s.slice(1);
for (const [L, word] of LETTERS) {
  add(`${L}.`); add(`${L}!`); add(`${L} is for ${word}!`); add(`Let's trace ${L}.`); add(`Let's trace little ${L}.`); add(`Find ${L}.`); add(`Try ${L}.`); add(`Can you find ${L}?`);
  add(`Look for the letter ${L}.`); add(`I want something that starts with ${L}!`); add(`What letter starts ${word}?`);
}
for (let n = 0; n <= 20; n++) { add(cap(NUM(n)) + '!'); add(String(n)); }
/* every game's name, said when it opens (js/app.js) */
for (const m of readFileSync(join(root, 'games/registry.js'), 'utf8').matchAll(/title:\s*'([^']+)'/g)) add(m[1] + '!');
/* Feed Munch: two-thing wishes (colour and taste) */
for (const [c, t] of [['red','crunchy'],['red','sweet'],['red','juicy'],['yellow','soft'],['yellow','sweet'],['yellow','sour'],['yellow','crunchy'],['orange','crunchy'],['orange','sour'],['orange','juicy'],['purple','juicy'],['green','juicy'],['brown','sweet'],['pink','sweet']]) {
  add(`I want something ${c} and ${t}!`); add(`${c[0].toUpperCase() + c.slice(1)} and ${t}! Thank you!`) }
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

/* Dec 25 overhaul: Shape Sorter colours and sizes, Rainbow Piano songs, Word Builder rhymes and reading, Bubble Pop finds */
const sorterCols = ['red', 'blue', 'yellow', 'green', 'purple', 'orange', 'pink'], sizes = ['tiny', 'small', 'medium', 'big'];
for (const c of sorterCols) { for (const s of shapes) add(`${cap(c)} ${s}!`); }
for (const z of sizes) for (const s of ['circle', 'square', 'triangle', 'star', 'heart', 'diamond']) add(`${cap(z)} ${s}!`);
const pianoSrc = readFileSync(join(root, 'games/music/music.js'), 'utf8');
for (const m of pianoSrc.matchAll(/\['[^']+','([A-Z][^']+)',\[/g)) { add(m[1] + '!'); add(`Tap the glowing color to play ${m[1]}!`); add(`Bravo! You played ${m[1]}!`) }
const wordsSrc = readFileSync(join(root, 'games/words/words.js'), 'utf8');
const allWords = [...wordsSrc.matchAll(/\['([a-z]{3,4})','/g)].map(m => m[1]);
for (const w of allWords) { add(w + '.'); add(w + '!'); add(`Can you spell ${w}?`); add(`${[...w].map(x => x.toUpperCase()).join(', ')}. ${w}!`) }
for (const m of wordsSrc.matchAll(/\['([a-z]{2})',\[((?:\['[a-z]+','[^']+'\],?)+)\]\]/g)) {
  const end = m[1], ws = [...m[2].matchAll(/'([a-z]+)','/g)].map(x => x[1]);
  add(`What else ends in ${end}?`);
  for (const a of ws) for (const b of ws) if (a !== b) add(`${a}, ${b}.`);
}
for (const h of ['right triangle', 'isosceles triangle', 'square', 'rectangle', 'rhombus', 'parallelogram', 'trapezoid', 'kite']) add(`Can you make ${/^[aeiou]/.test(h) ? 'an' : 'a'} ${h}?`);
for (const p of ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']) add(p + '.');
/* Element Box element names ("Gravel.") from its table */
for (const m of readFileSync(join(root, 'games/sand/sand.js'), 'utf8').matchAll(/\[[A-Z]+\]:\['([A-Z][a-z][^']*)','/g)) add(m[1] + '.');
/* learn.sayN('It has {n} points!', n): the line for every number from zero to twenty, and to one hundred in the games
   whose numbers go that high (the same words as js/learn.js numWord) */
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const WORD = n => n <= 20 ? NUM(n) : n === 100 ? 'one hundred' : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + NUM(n % 10) : '');
const BIG = /games\/(forge|primes|puzzles|art)\//;
for (const f of files) {
  const src = readFileSync(join(root, f), 'utf8');
  for (const m of src.matchAll(/sayN\(\s*(['`])([^'`$]*\{n\}[^'`$]*)\1/g))
    for (let n = 0; n <= (BIG.test(f) ? 100 : 20); n++) add(m[2].replace('{n}', WORD(n)).replace(/(^|[.!?]\s+)([a-z])/g, (x, a, b) => a + b.toUpperCase()));
}
for (const [k, t] of out) process.stdout.write(`${k}\t${t}\n`);
