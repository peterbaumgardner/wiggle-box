// Turns the voice script (tools/voice-script.mjs) into blocks to paste into ElevenLabs by hand, one recording per block.
// tools/cut-voice.py cuts the recordings back into one clip per line, using tools/voice-blocks.json.
//   node tools/voice-blocks.mjs           adds blocks for lines no block has yet; blocks already there never change, so
//                                         recordings made from them stay good
//   node tools/voice-blocks.mjs --fresh   starts over (only before anything has been recorded)
// Writes voice-scripts/block-NN.txt (paste the whole file) and tools/voice-blocks.json.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './games.mjs';
import { buildScript, keyOf } from './voice-script.mjs';

/* Eleven v4 takes up to 3,000 characters at a time. One direction at the top sets the whole read; the words do the rest. */
const MAX = 2950, GAP = ' [pause]\n', HEAD = '[warm, friendly preschool teacher, clear and unhurried, smiling]\n';
const jsonFile = join(root, 'tools/voice-blocks.json'), outDir = join(root, 'voice-scripts');
const { lines, unusedSkips } = buildScript(), byKey = new Map(lines.map(l => [l.key, l]));
if (unusedSkips.length) console.warn('voice-skip.txt lists lines that are no longer in the code:', unusedSkips.join(' | '));
const TITLES = Object.fromEntries([...readFileSync(join(root, 'games/registry.js'), 'utf8').matchAll(/key:\s*'(\w+)',[^\n]*?title:\s*'([^']+)'/g)].map(m => [m[1], m[2]])); TITLES.home = 'Home, island and rewards';

const fresh = process.argv.includes('--fresh') || !existsSync(jsonFile), old = fresh ? [] : JSON.parse(readFileSync(jsonFile, 'utf8')).blocks;
/* a line that is written differently now keeps its place, so a recording made from the older script still fits */
for (const b of old) for (const l of b.lines) { const now = byKey.get(l[0]); if (now && now.say !== l[1]) { console.log(`${b.file}: "${l[1]}" is now "${now.say}"`); l[1] = now.say } }
const taken = new Set(old.flatMap(b => b.lines.map(l => l[0]))), left = lines.filter(l => !taken.has(l.key)), blocks = [...old];
const cost = l => l.say.length + GAP.length, take = f => { const r = []; for (let i = 0; i < left.length;) if (f(left[i])) r.push(...left.splice(i, 1)); else i++; return r };
const put = (list, title, extra) => blocks.push({ n: blocks.length + 1, title, extra: !!extra, lines: list.map(l => [l.key, l.say]) });
/* Neighbours differ in length on purpose (short, long, short, long): if a recording ever drops or repeats a line, every
   line after it is the wrong length for its place, so the cutter can't slide out of step without noticing. */
function mix(list) { const s = [...list].sort((a, b) => a.say.length - b.say.length || (a.key < b.key ? -1 : 1)), h = Math.ceil(s.length / 2), lo = s.slice(0, h), hi = s.slice(h);
  let seed = 11; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  sh(lo); sh(hi); const o = []; for (let i = 0; i < h; i++) { o.push(lo[i]); if (hi[i]) o.push(hi[i]) } return o }

if (fresh) {
  const pick = t => { const i = left.findIndex(l => l.key === keyOf(t)); if (i < 0) throw new Error('test line not in the script: ' + t); return left.splice(i, 1)[0] };
  /* 1: the test block. Real lines, so nothing is wasted: the hard cases first */
  put(['A.', 'Can you find the letter A?', 'Seven!', 'Hi!', 'If the tree grows one more level, how many tips will it have?', 'Ah.', 'Apple.', 'Buh.', 'Ball!', 'Sss.', 'Wow!',
    'A kite has two short sides next to each other, and two long sides next to each other.', 'Twelve!', 'Which horse will win?', 'You did it!', 'Seventy-three!', "Let's trace the letter W.", 'W.', 'Bravo!',
    'Twinkle Twinkle Little Star!', 'Yes!', 'Drag the atoms together so they hold hands!', 'Fox.', 'Uranus spins on its side, like a ball rolling around the Sun!', 'Oops!', 'What color comes next?', 'Fifteen!', 'Will it float or sink?', 'Gold medal!', 'The salt dissolves: it is still in the water, too small to see!', 'X.', 'I want some bananas!'].map(pick), 'Test block');
  /* 2: the alphabet, in order, so a single letter is read as a letter */
  const abc = []; for (const L of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { const r = new RegExp(`^(${L}\\.|Can you find the letter ${L}\\?|${L} is for (?!Banana|Strawberry|Lemon|Carrot|Watermelon|Cookie|Cherries|Corn|Pear|Cupcake)[A-Z].*|Let's trace the letter ${L}\\.)$`); abc.push(...take(l => r.test(l.text)).sort((a, b) => a.text.length === 2 ? -1 : b.text.length === 2 ? 1 : a.text.localeCompare(b.text) * -1)) }
  put(abc, 'The alphabet');
}
const isNum = l => /^[A-Z][a-z]+(-[a-z]+| hundred)?!$/.test(l.text) && l.games.includes('forge');
const pack = (list, extra) => { let cur = [], n = HEAD.length; const done = () => { if (!cur.length) return; const g = {}; for (const l of cur) { const k = l.games.length > 2 || isNum(l) ? '' : l.games[0]; if (k) g[k] = (g[k] || 0) + 1 }
      put(mix(cur), extra ? 'Sticker book' : Object.entries(g).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => TITLES[k] || k).join(', ') || 'Everywhere', extra); cur = []; n = HEAD.length };
  for (const l of list) { if (n + cost(l) > MAX) done(); cur.push(l); n += cost(l) } done() };
const extras = take(l => l.extra);
const nums = take(isNum), order = ['trace', 'words', 'bubbles', 'feed', 'paint', 'fireworks', 'music', 'shapes', 'physics', 'splash', 'sand', 'space', 'cannon', 'circuit', 'laser', 'atoms', 'bridge', 'waves', 'graph', 'balance', 'geo', 'potion', 'forge', 'primes', 'art', 'chance', 'robo', 'puzzles', 'home'];
const rest = left.splice(0).sort((a, b) => order.indexOf(a.games[0]) - order.indexOf(b.games[0]) || 0);
/* the numbers are spread evenly through the other lines */
const all = []; const every = Math.max(1, Math.floor(rest.length / Math.max(1, nums.length))); rest.forEach((l, i) => { all.push(l); if (i % every === every - 1 && nums.length) all.push(nums.shift()) }); all.push(...nums);
pack(all); pack(extras, true);

const textOf = b => HEAD + b.lines.map(l => l[1]).join(GAP) + '\n', pad = n => String(n).padStart(2, '0');
mkdirSync(outDir, { recursive: true }); for (const f of readdirSync(outDir)) if (/^block-\d+\.txt$/.test(f)) rmSync(join(outDir, f));
for (const b of blocks) { b.file = `wb-${pad(b.n)}`; const t = textOf(b); if (t.length > 3000) throw new Error(`block ${b.n} is ${t.length} characters`); writeFileSync(join(outDir, `block-${pad(b.n)}.txt`), t) }
writeFileSync(jsonFile, '{"blocks":[\n' + blocks.map(b => JSON.stringify(b)).join(',\n') + '\n]}\n');
const chars = f => blocks.filter(f).reduce((s, b) => s + textOf(b).length, 0), count = f => blocks.filter(f).reduce((s, b) => s + b.lines.length, 0);
for (const b of blocks) console.log(b.file, String(b.lines.length).padStart(4), 'lines', String(textOf(b).length).padStart(5), 'characters ', b.title);
console.log(`${blocks.length} blocks (${blocks.filter(b => b.extra).length} optional). Needed: ${count(b => !b.extra)} lines, ${chars(b => !b.extra)} characters. Optional: ${count(b => b.extra)} lines, ${chars(b => b.extra)} characters.`);
const missing = lines.filter(l => !blocks.some(b => b.lines.some(x => x[0] === l.key))); if (missing.length) throw new Error('not in any block: ' + missing.length);
