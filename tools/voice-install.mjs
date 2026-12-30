#!/usr/bin/env node
/* Puts a finished new voice into the app: swaps every clip in audio/voice/ at once and rewrites audio/voice/clips.js.
   Does nothing until every needed line is there, so the app never mixes two voices. Undo: git checkout -- audio sw.js
     node tools/voice-install.mjs [--credit "Voice: ... (ElevenLabs)"]     from voice-takes/ (cut-voice.py or record-voice.py) */
import { readFileSync, writeFileSync, readdirSync, rmSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { root } from './games.mjs';
import { buildScript } from './voice-script.mjs';
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1] };
const from = process.env.VOICE_TAKES || join(root, 'voice-takes'), out = join(root, 'audio/voice'), { lines } = buildScript();
if (!existsSync(join(from, 'done.json'))) { console.error('Nothing recorded yet: ' + from + ' has no done.json.'); process.exit(1) }
const done = JSON.parse(readFileSync(join(from, 'done.json'), 'utf8')), ok = l => done[l.key] && done[l.key].say === l.say && existsSync(join(from, 'clips', done[l.key].id + '.mp3'));
const missing = lines.filter(l => !l.extra && !ok(l));
if (missing.length) { console.error(`Not yet: ${missing.length} needed lines have no recording, so the app keeps its old voice. For example: ${missing.slice(0, 5).map(l => `"${l.text}"`).join(', ')}`); process.exit(1) }
export const clipsFile = (have, credit) => { const sets = {}; for (const l of have) for (const g of l.games) (sets[g] ??= []).push(l.id);
  return `/* The recorded voice: sentence key -> clip file in audio/voice/, and the clips each game may need (fetched when it opens).\n   ${credit}. Written by tools/voice-install.mjs; do not edit. */\nconst VOICE_CLIPS={\n${have.map(l => JSON.stringify(l.key) + ':' + JSON.stringify(l.id)).join(',\n')}};\nconst VOICE_SETS={\n${Object.entries(sets).map(([g, ids]) => g + ':' + JSON.stringify([...new Set(ids)].join(' ')) + ".split(' ')").join(',\n')}};\n` };
const have = lines.filter(ok).map(l => ({ ...l, id: done[l.key].id })), ids = new Set(have.map(l => l.id));
for (const f of readdirSync(out)) if (f.endsWith('.mp3') && !ids.has(f.slice(0, -4))) rmSync(join(out, f));
for (const id of ids) copyFileSync(join(from, 'clips', id + '.mp3'), join(out, id + '.mp3'));
writeFileSync(join(out, 'clips.js'), clipsFile(have, opt('credit', 'Voice: recorded with ElevenLabs')));
execFileSync(process.execPath, [join(root, 'tools/stamp-sw.mjs')], { stdio: 'inherit' });
console.log(`The new voice is in: ${have.length} lines, ${(readdirSync(out).reduce((s, f) => s + statSync(join(out, f)).size, 0) / 1e6).toFixed(1)} MB. Open the app, listen, then commit audio/voice and sw.js.`);
