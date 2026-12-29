// Reads the game list (games/registry.js) and the page's own files, for the tools and the tests.
// The registry is a browser script; here it runs in a sandbox with stand-ins for registerSections/registerGames.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, posix } from 'node:path';
import vm from 'node:vm';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const REGISTRY = 'games/registry.js';

/* [{key, title, ..., files:[every file the game loads, in order]}] exactly as the app will see them */
export function readRegistry() {
  const out = { sections: [], games: [] };
  const ctx = { registerSections: s => { out.sections = s; }, registerGames: g => { out.games.push(...g); } };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(root, REGISTRY), 'utf8'), ctx, { filename: REGISTRY });
  for (const g of out.games) {
    const dir = `games/${g.key}/`;
    g.files = [...(g.files || []), dir + g.key + '.js', ...(g.css ? [dir + g.key + '.css'] : [])];
  }
  return out;
}

export const gameKeys = () => readRegistry().games.map(g => g.key);

/* files index.html itself loads (scripts, styles, icons, manifest), in page order */
export function pageFiles() {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  return [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]);
}

/* a game's pictures: everything in games/<key>/art/ and its home tile */
export function artFiles(key) {
  const d = `games/${key}/art`, out = existsSync(join(root, d)) ? readdirSync(join(root, d)).map(f => `${d}/${f}`) : [];
  if (existsSync(join(root, `games/${key}/tile.webp`))) out.push(`games/${key}/tile.webp`);
  return out;
}
/* local files a stylesheet points at (fonts, pictures) */
const cssRefs = f => [...readFileSync(join(root, f), 'utf8').matchAll(/url\(["']?(?!data:|https?:|#)([^"')]+)["']?\)/g)].map(m => posix.normalize(posix.join(posix.dirname(f), m[1])));

/* everything the app can ever load: the offline cache must hold all of it */
export function appFiles() {
  const files = ['index.html', ...pageFiles(), ...readRegistry().games.flatMap(g => g.files),
    'matter.min.js',   // Physics Lab loads its engine itself
    'fonts/Baloo2.woff2', 'fonts/Nunito.woff2', 'fonts/STIXTwoText.woff2', 'fonts/STIXTwoText-i.woff2',   // css/fonts.css
    'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
  files.push(...gameKeys().flatMap(artFiles), ...files.filter(f => f.endsWith('.css') && existsSync(join(root, f))).flatMap(cssRefs));
  return [...new Set(files)].filter(f => f !== './');
}

export const exists = f => existsSync(join(root, f));
