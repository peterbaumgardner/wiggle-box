import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../games.mjs';
export const gameKeys = () => [...readFileSync(join(root, 'games/registry.js'), 'utf8').matchAll(/\bkey:\s*'([a-z]+)'/g)].map(m => m[1]).filter(k => existsSync(join(root, 'games', k, k + '.js')));
