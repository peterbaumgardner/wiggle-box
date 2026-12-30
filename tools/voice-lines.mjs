// Prints the voice script, one line per sentence: key, a tab, the words. See tools/voice-script.mjs.
import { buildScript } from './voice-script.mjs';
export { sentences, keyOf } from './voice-script.mjs';
for (const l of buildScript().lines) process.stdout.write(`${l.key}\t${l.text}\n`);
