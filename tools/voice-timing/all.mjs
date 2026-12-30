#!/usr/bin/env node
/* Every game through play.mjs, four at a time, with one summary table. Same options; see play.mjs. */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gameKeys } from './keys.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), only = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--')), rest = args.filter(a => !only.includes(a));
const todo = only.length ? only : gameKeys(), rows = [], logs = {};
const one = k => new Promise(ok => { let o = ''; const p = spawn(process.execPath, [join(HERE, 'play.mjs'), k, ...rest], { stdio: ['ignore', 'pipe', 'pipe'] }); p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d);
  p.on('close', () => { const l = o.trim().split('\n').pop(); try { rows.push(JSON.parse(l)) } catch (e) { rows.push({ game: k, failed: l.slice(0, 200) }) } logs[k] = o; ok() }) });
const q = [...todo]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()) }));
rows.sort((a, b) => todo.indexOf(a.game) - todo.indexOf(b.game));
if (args.includes('--log')) for (const k of todo) console.log('=== ' + k + '\n' + logs[k]);
const good = rows.filter(r => !r.failed), sum = f => good.reduce((s, r) => s + r[f], 0), cols = ['asked', 'heard', 'chopped', 'tapped', 'gave', 'overlap', 'late700', 'goalLost', 'goalLate', 'median', 'p95', 'rushed', 'repeats', 'partial', 'robot', 'talk', 'errors'];
console.log('game'.padEnd(11) + cols.map(c => c.padStart(9)).join('')); for (const r of rows) console.log(r.game.padEnd(11) + (r.failed ? r.failed : cols.map(c => String(r[c]).padStart(9)).join('')));
console.log('ALL'.padEnd(11) + cols.map(c => String(/median|p95|talk/.test(c) ? Math.round(sum(c) / good.length) : sum(c)).padStart(9)).join(''));
