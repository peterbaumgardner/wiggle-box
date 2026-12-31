// The voice script: every sentence the games can say out loud, once each, with the games that say it.
// Two sources: (1) sentence-like string literals in the game and platform code, minus tools/voice-skip.txt (words that are
// only on screen, or small print a child doesn't need read out), and (2) templates filled from the shared word lists
// (letters, numbers, animals, foods...), only for values that can really come up.
// Both ways of recording read this list: tools/voice-blocks.mjs (scripts to paste) and tools/record-voice.py (one command).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { root } from './games.mjs';

/* the same rules the player uses (js/voice.js): split into sentences, then normalise each one into a key */
export const sentences = t => String(t).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  .split(/(?<=[.!?])\s+(?=\S)/).map(s => s.trim()).filter(s => /[a-z0-9]/i.test(s));
export const keyOf = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/colour/g, 'color').replace(/favourite/g, 'favorite');

export function buildScript() {
  const read = f => readFileSync(join(root, f), 'utf8');
  const skip = new Set(read('tools/voice-skip.txt').split('\n').filter(l => l && !l.startsWith('#')).map(keyOf));
  const out = new Map(), used = new Set();   // key -> { key, text, games:Set, from }
  let game = 'home', from = 'fixed';
  const add = t => { for (const s of sentences(t)) { const k = keyOf(s); if (!k || k.length > 200) continue; if (from === 'fixed' && skip.has(k)) { used.add(k); continue }
    if (!out.has(k)) out.set(k, { key: k, text: s, games: new Set(), from }); out.get(k).games.add(game) } };
  const inGame = (g, f) => { game = g; from = 'list'; f(); game = 'home'; from = 'fixed' };

  /* (1) literals that read like something said to a child */
  const files = [
    ...readdirSync(join(root, 'games')).filter(d => !d.includes('.') && d !== '_template')
      .flatMap(d => readdirSync(join(root, 'games', d)).filter(f => f.endsWith('.js') && !f.endsWith('-art.js')).map(f => `games/${d}/${f}`)),
    'js/rewards.js', 'js/kids.js', 'js/app.js', 'js/sound.js', 'js/grownups.js', 'js/island.js', 'js/makes.js'];
  const looksSpoken = s => s.length >= 2 && s.length <= 200 && /^[A-Z0-9"']/.test(s) && !/[<>{}#=;\\|@$`_]|px\b|\.js|\.css|https?:/.test(s)
    && /[.!?]$/.test(s) && !/^[A-Z0-9_ ]+$/.test(s.replace(/[.!?]/g, ''));
  /* a small scanner instead of one regex: it skips comments and follows ${...} inside template literals, so a quote in
     a comment or in a template's HTML never pairs up with the next string. Plain templates (no ${}) count as strings. */
  function literals(src) {
    const found = [], stack = []; let i = 0, depth = 0;
    const str = q => { let t = ''; i++; while (i < src.length && src[i] !== q && src[i] !== '\n') { if (src[i] === '\\') { t += src[i] + src[i + 1]; i += 2 } else t += src[i++] } i++; return t };
    const tpl = () => { let t = '', plain = true; i++; while (i < src.length) { const c = src[i];
      if (c === '\\') { t += c + src[i + 1]; i += 2 } else if (c === '`') { i++; break }
      else if (c === '$' && src[i + 1] === '{') { plain = false; i += 2; stack.push(depth); depth = 0; return null } else { t += c; i++ } } return plain ? t : '' };
    while (i < src.length) { const c = src[i], n = src[i + 1];
      if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') i++; continue }
      if (c === '/' && n === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; continue }
      if (c === "'" || c === '"') { found.push(str(c)); continue }
      if (c === '`') { const t = tpl(); if (t) found.push(t); continue }
      if (c === '{') { depth++; i++; continue }
      if (c === '}') { if (depth === 0 && stack.length) { depth = stack.pop(); i++;
          while (i < src.length) { const d = src[i]; if (d === '\\') i += 2; else if (d === '`') { i++; break } else if (d === '$' && src[i + 1] === '{') { i += 2; stack.push(depth); depth = 0; break } else i++ }
          continue } depth--; i++; continue }
      i++ }
    return found }
  for (const f of files) { const src = read(f); game = f.startsWith('games/') ? f.split('/')[1] : 'home';
    for (const lit of literals(src)) { const s = lit.replace(/\\'/g, "'").replace(/\\n/g, ' ').trim().replace(/^[.!?] +(?=[A-Z])/, ''); if (looksSpoken(s)) add(s) }
    /* whole sentences inside templates (`${learn.num(n)} That horse moves.`): the fixed parts between the ${...} */
    for (const m of src.matchAll(/`([^`]*\$\{[^`]*)`/g)) { const t = m[1].replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, '\u0000').replace(/<[^>]+>/g, ' ');
      for (const sen of sentences(t)) if (!sen.includes('\u0000') && looksSpoken(sen)) add(sen) } }
  game = 'home';

  /* (2) templates from the shared word lists (js/data.js) and from the lists inside the games */
  const data = {}; vm.runInNewContext(read('js/data.js') + ';this.LETTERS=LETTERS;this.ANIMALS=ANIMALS;this.NUMW=NUMW', data);
  const { LETTERS, ANIMALS } = data, cap = s => s[0].toUpperCase() + s.slice(1);
  const W20 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const word = n => n <= 20 ? W20[n] : n === 100 ? 'one hundred' : n > 100 ? String(n) : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + W20[n % 10] : '');
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const say = (g, list) => inGame(g, () => list.forEach(add));

  for (const m of read('games/registry.js').matchAll(/key:\s*'(\w+)',[^\n]*?title:\s*'([^']+)'/g)) if (existsSync(join(root, 'games', m[1]))) say('home', [m[2] + '!']);
  say('home', ['New sticker!']);
  /* numbers on their own: 0 to 20 everywhere, 21 to 100 in the number games */
  for (const n of range(0, 100)) for (const g of n <= 20 ? ['bubbles', 'paint', 'feed', 'trace', 'fireworks', 'balance', 'chance', 'forge', 'primes', 'puzzles'] : ['forge', 'primes', 'puzzles', 'art']) say(g, [cap(word(n)) + '!']);
  /* letters: the name, the sound, the picture word */
  for (const [L, w] of LETTERS) { for (const g of ['bubbles', 'trace', 'words']) say(g, [`${L}.`]);
    for (const g of ['bubbles', 'trace', 'words']) say(g, [`Can you find the letter ${L}?`]);
    for (const g of ['bubbles', 'trace', 'paint', 'feed']) say(g, [`${L} is for ${w}!`]);
    say('trace', [`Let's trace the letter ${L}.`, `${w}.`]) }
  say('trace', ['The little one!', 'Come and join the parade!', 'What letter does it start with?', 'Which letter is missing?']);
  for (const n of range(0, 9)) say('trace', [`Let's trace the number ${word(n)}.`]);
  for (const n of range(1, 9)) say('bubbles', [`Can you find ${word(n)}?`]);
  for (const [, a] of ANIMALS) { say('bubbles', [a + '!']); say('trace', [a + '.']); say('paint', [a + '.']) }
  /* learn.sayN('... {n} ...', n): only the numbers that game can reach */
  const N = { 'Grow the tree until it has {n} tips!': [2, 4, 8, 16, 32, 64], 'The tree has {n} tips!': [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048], 'Make a star with {n} points!': [3, 4, 5, 6, 8, 10, 12],
    'This star has {n} points!': range(2, 20), 'Each box hides {n} coins!': range(1, 10), 'Split both sides into {n} groups.': range(2, 6), 'Can you find {n}?': range(1, 9),
    'Horse {n}! Now roll the dice.': range(1, 18), 'Horse {n} wins!': range(1, 18), 'A new puzzle! The light needs {n} bounces to reach the crystal.': range(2, 6), 'Yes! {n} notes!': range(2, 12) };
  const horses = [...new Set([...read('games/chance/chance.js').match(/RL=\[.*?\];/)[0].matchAll(/h:\[([\d,]+)\]/g)].flatMap(m => m[1].split(',').map(Number)))];
  for (const f of files.filter(f => f.startsWith('games/'))) for (const m of read(f).matchAll(/sayN\(\s*'([^']*\{n\}[^']*)'/g)) {
    const r = N[m[1]]; if (!r) throw new Error(`${f}: say which numbers "${m[1]}" can hold, in tools/voice-script.mjs`);
    for (const n of /^Horse/.test(m[1]) ? horses : r) say(f.split('/')[1], [m[1].replace('{n}', word(n)).replace(n === 1 ? /coins/ : /$^/, 'coin').replace(/(^|[.!?]\s+)([a-z])/g, (x, a, b) => a + b.toUpperCase())]) }

  /* Hungry Monster: foods, wishes and sums */
  const foods = [...read('games/feed/feed.js').matchAll(/name:'([^']+)', many:'([^']+)', colour:'([^']+)'(?:[^\n]*?taste:'([^']+)')?/g)].map(m => ({ name: m[1], many: m[2], colour: m[3] }));
  for (const c of ['red', 'yellow', 'orange', 'green', 'purple']) say('feed', [`I want something ${c}!`]);
  for (const [c, t] of [['red', 'crunchy'], ['red', 'sweet'], ['red', 'juicy'], ['yellow', 'soft'], ['yellow', 'sweet'], ['yellow', 'sour'], ['yellow', 'crunchy'], ['orange', 'crunchy'], ['orange', 'sour'], ['orange', 'juicy'], ['purple', 'juicy'], ['green', 'juicy'], ['brown', 'sweet'], ['pink', 'sweet']]) say('feed', [`I want something ${c} and ${t}!`]);
  for (const f of foods) { say('feed', [f.name + '.']); if (['red', 'yellow', 'orange', 'green', 'purple'].includes(f.colour)) say('feed', [`${f.name} ${/s$/.test(f.name) ? 'are' : 'is'} ${f.colour}!`]);
    say('feed', [`${f.name[0]} is for ${f.name}!`, `I want something that starts with the letter ${f.name[0]}!`]);
    if (!/ of /.test(f.many) && f.name !== 'Corn') say('feed', [`I want one ${f.name.toLowerCase()}!`, `I want some ${f.many}!`]) }
  for (const b of range(1, 5)) { say('feed', [`Plus ${word(b)} more!`]); for (const a of range(1, 5)) say('feed', [`${cap(word(a))} plus ${word(b)} is ${word(a + b)}!`]) }

  /* colours and shapes */
  const shapes = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'oval', 'rectangle', 'hexagon', 'pentagon', 'moon'];
  for (const s of shapes) say('shapes', [`${/^[aeiou]/.test(s) ? 'An' : 'A'} ${s}!`]);
  for (const s of ['circle', 'heart', 'star', 'square', 'triangle', 'smiley face']) say('fireworks', [`A ${s}!`]);
  for (const c of ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink']) for (const g of ['bubbles', 'fireworks', 'shapes', 'paint']) say(g, [cap(c) + '!']);
  say('shapes', ['Tiny!', 'Small!', 'Medium!', 'Big!']);

  /* Magic Paint: names of paints, brushes, papers and stamps */
  const P = read('games/paint/paint.js'), list = (name, i) => [...P.match(new RegExp(`const ${name}=\\[[\\s\\S]*?\\]\\];`))[0].matchAll(/\['([^']*)','([^']*)'(?:,'([^']*)')?/g)].map(m => m[i + 1]);
  say('paint', list('COLS', 1).map(c => c + '.')); say('paint', list('BRUSHES', 2).map(c => c + '.')); say('paint', list('SHAPES', 1).map(c => c + '.')); say('paint', list('THINGS', 1).map(c => c + '.'));
  say('paint', ['Rainbow!', 'Red, orange, yellow, green, blue, purple.', 'Eraser.', ...['Small', 'Medium', 'Big', 'Huge'].map(s => s + ' brush.'), ...list('PAPERS', 1).map(s => s + ' paper.')]);
  for (const n of range(1, 10)) say('paint', [`You counted ${word(n)}!`]);
  for (const p of list('PAGES', 2)) if (!/paper|number/i.test(p)) say('paint', [`You colored the whole ${p.toLowerCase()}!`]);
  for (const m of P.match(/const MIX=\{[\s\S]*?\};/)[0].matchAll(/'(\w+)\+(\w+)':\['[^']*','([^']+)'/g)) { const [a, b, r] = [m[1], m[2], m[3]];
    say('paint', [`${a} and ${b.toLowerCase()} make ${r.toLowerCase()}.`, r + '.']) }

  /* Word Builder: every word it can teach */
  const Wd = read('games/words/words.js'), words = new Set([...Wd.matchAll(/\['([a-z]{3,5})','/g)].map(m => m[1])); for (const w of words) say('words', [cap(w) + '.']);
  for (const m of read('games/trace/trace.js').matchAll(/\['([A-Z]{3})','[^']+','([a-z]{3})'\]/g)) say('trace', [cap(m[2]) + '.']);

  /* what each sticker in the sticker book says when it is tapped: the one part that can be left for later */
  const book = new Set([...read('js/rewards.js').match(/const STICKERS=\{[\s\S]*?\n\s*(?:\}|const )/)[0].matchAll(/:\['[^']*',(?:'([^']*)'|"([^"]*)")\]/g)].flatMap(m => sentences(m[1] || m[2])).map(keyOf));

  /* names of things: island items, splash toys, planets, elements, songs */
  for (const m of read('js/rewards.js').matchAll(/:\['[^']+','([^']+)','(?:grow|plant|feed|build|decorate|power)'\]/g)) say('home', [m[1] + '.']);
  for (const p of ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']) say('space', [p + '.']);
  for (const m of read('games/sand/sand.js').matchAll(/\[[A-Z]+\d?\]:\['([A-Z][^']*)','/g)) say('sand', [m[1] + '.']);
  for (const h of ['right triangle', 'isosceles triangle', 'square', 'rectangle', 'rhombus', 'parallelogram', 'trapezoid', 'kite']) say('geo', [`Can you make ${/^[aeiou]/.test(h) ? 'an' : 'a'} ${h}?`]);

  const how = JSON.parse(read('tools/voice-say.json'));   /* how a line is written for the voice, where the plain words aren't enough */
  return { lines: [...out.values()].map(l => ({ ...l, games: [...l.games], extra: book.has(l.key), say: how.lines[l.key] || l.text.replace(/([Cc])olour/g, '$1olor').replace(/avourite/g, 'avorite').replace(/\.\.\.$/, '.').replace(/[:;] /g, ', ') })), unusedSkips: [...skip].filter(k => !used.has(k)), how } }

/* node tools/voice-script.mjs --json : for the Python tools */
if (process.argv[1] && process.argv[1].endsWith('voice-script.mjs') && process.argv.includes('--json')) process.stdout.write(JSON.stringify(buildScript().lines.map(({ key, text, say, games, extra }) => ({ key, text, say, games, extra }))));
