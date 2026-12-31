#!/usr/bin/env node
/* Measures when the spoken lines land. Runs the real app in a simulated page on a virtual clock, lets a pretend child play
   one game (taps, drags, buttons, the same every time), and logs every spoken line: when it was asked for, when it was
   heard, whether it was cut off, and whether two spoke at once. Clip lengths are real (ffprobe); nothing is audible.

   Setup, once: mkdir -p /tmp/rig2 && cd /tmp/rig2 && npm init -y && npm i happy-dom       (RIG=/tmp/rig2; ffprobe on PATH)
   node tools/voice-timing/play.mjs <game> [--secs 60] [--net 120] [--seed 7] [--pace 1300 (ms between touches)] [--age 4] [--root <another checkout>] [--log]
   node tools/voice-timing/all.mjs [--secs 60] [--net 120] ...                         every game, with a summary table
   --net: milliseconds a clip takes to arrive the first time it is needed (0 = already on the device). */
import { createRequire } from 'node:module';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, existsSync, writeFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
const HERE = dirname(fileURLToPath(import.meta.url)), RIG = process.env.RIG || '/tmp/rig2';
const { Window } = createRequire(join(RIG, 'package.json'))('happy-dom');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1] };
const key = args[0], SECS = +opt('secs', 60), NET = +opt('net', 120), ROOT = resolve(opt('root', join(HERE, '../..'))), W = 1024, H = 720, AGE = +opt('age', 4), PACE = +opt('pace', 1300);
let seed = +opt('seed', 7); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let mseed = 99; const mrnd = () => (mseed = (mseed * 48271) % 2147483647) / 2147483647;

/* real clip lengths, measured once and kept beside the rig */
const durs = (() => { const f = join(RIG, 'durations.json'), d = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}; return d })();
const SCRIPT = args.includes('--script') ? (await import('../voice-script.mjs')).buildScript().lines : null;   /* pretend tools/voice-script.mjs has been recorded: lengths estimated from the text */
const durOf = id => { if (SCRIPT && /^x\d+$/.test(id)) return .425 + .0515 * SCRIPT[+id.slice(1)].text.length;  if (!(id in durs)) { const f = join(ROOT, 'audio/voice', id + '.mp3'); durs[id] = existsSync(f) ? +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }) : 0 } return durs[id] };

/* ---------- virtual clock ---------- */
let now = 1000, tid = 1; const timers = new Map(); let rafs = new Map(); const errors = [];
const later = (f, ms) => { timers.set(tid, { t: now + ms, f, a: [] }); return tid++ };

/* ---------- what was heard ---------- */
const asked = [], clips = [], robot = [];
const param = () => new Proxy({ value: 0 }, { get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => (t[k] = v, true) });
const node = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'connect' ? x => x || node() : /^(gain|frequency|detune|Q|playbackRate|pan|threshold|knee|ratio|attack|release|delayTime|offset)$/.test(k) ? (t[k] = param()) : /^(buffer|curve|onended|then)$/.test(String(k)) ? undefined : (t[k] = () => node()), set: (t, k, v) => (t[k] = v, true) });
function source() { const n = node(); let rec = null;
  n.start = (t = 0) => { if (!n.buffer || !n.buffer.__id) return; const at = Math.max(t * 1000, now), rate = n.playbackRate.value || 1; rec = { id: n.buffer.__id, at, end: at + n.buffer.duration * 1000 / rate, cut: 0 }; clips.push(rec); later(() => { if (rec && !rec.cut && n.onended) n.onended() }, rec.end - now) };
  n.stop = (t = 0) => { if (!rec) return; const at = Math.max(t * 1000, now); if (at < rec.end - 1) { rec.cut = rec.end - at; rec.end = Math.max(rec.at, at); if (n.onended) later(() => n.onended(), Math.max(0, at - now)) } }; return n }
class Audio2 { constructor() { this.state = 'running'; this.sampleRate = 44100; this.destination = node() } get currentTime() { return now / 1000 } resume() { return Promise.resolve() } suspend() { return Promise.resolve() } close() { return Promise.resolve() } addEventListener() {}
  createBuffer(c, n) { return { duration: n / 44100, length: n, sampleRate: 44100, numberOfChannels: c, getChannelData: () => new Float32Array(n) } }
  decodeAudioData(b, ok) { const id = b && b.__id, r = { duration: id ? durOf(id) : .1, length: 1, sampleRate: 24000, numberOfChannels: 1, getChannelData: () => new Float32Array(1), __id: id }; return new Promise(res => later(() => { ok && ok(r); res(r) }, 4)) } createBufferSource() { return source() } }
for (const n of ['Gain', 'Oscillator', 'BiquadFilter', 'DynamicsCompressor', 'Convolver', 'Delay', 'StereoPanner', 'WaveShaper', 'ConstantSource', 'ChannelMerger', 'ChannelSplitter', 'Panner', 'Analyser']) Audio2.prototype['create' + n] = () => node();
Audio2.prototype.createPeriodicWave = () => ({});
/* the network: up to 6 clips at a time, each NET ms the first time, 5 ms once kept */
const kept = new Set(); let lines = 0; const waiting = [];
const pump = () => { while (lines < 6 && waiting.length) { lines++; const w = waiting.shift(); later(() => { lines--; kept.add(w.id); w.ok(); pump() }, NET) } };
const fetchClip = u => { const m = String(u).match(/audio\/voice\/(\w+)\.mp3/); if (!m) return Promise.reject(new Error('offline')); const id = m[1], res = { ok: true, status: 200, arrayBuffer: () => Promise.resolve({ __id: id }) };
  return new Promise((ok, no) => { if (!SCRIPT && !existsSync(join(ROOT, 'audio/voice', id + '.mp3'))) return no(new Error('404')); if (!NET || kept.has(id)) later(() => ok(res), 5); else { waiting.push({ id, ok: () => ok(res) }); pump() } }) };

/* ---------- the page ---------- */
const T00=Date.now(),dbg=m=>process.env.DBG&&console.error(m,Date.now()-T00);
const win = new Window({ width: W, height: H, url: 'http://localhost/', settings: { disableCSSFileLoading: true, disableJavaScriptFileLoading: true, disableComputedStyleRendering: true, enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true } }), doc = win.document;
vm.isContext(win) || vm.createContext(win);
const F = f => typeof f === 'function' ? f : () => run(String(f));
const run = (code, name = 'x') => new vm.Script(code, { filename: name }).runInContext(win);
const RealDate = run('Date'), t0 = Date.UTC(2026, 11, 30, 18);
win.setTimeout = (f, ms = 0, ...a) => { timers.set(tid, { t: now + Math.max(0, +ms || 0), f: F(f), a }); return tid++ };
win.setInterval = (f, ms = 0, ...a) => { timers.set(tid, { t: now + Math.max(4, +ms || 0), f: F(f), a, every: Math.max(4, +ms || 0) }); return tid++ };
win.clearTimeout = win.clearInterval = i => { timers.delete(i) }; win.requestAnimationFrame = f => { rafs.set(tid, f); return tid++ }; win.cancelAnimationFrame = i => { rafs.delete(i) };
Object.defineProperty(win.performance, 'now', { value: () => now, configurable: true });
win.__now = () => now; win.__rnd = mrnd; win.__t0 = t0; run('Date.now=()=>__t0+Math.round(__now());Math.random=()=>__rnd()');
win.AudioContext = win.webkitAudioContext = Audio2; win.fetch = fetchClip; win.__noArt = true;
win.speechSynthesis = { getVoices: () => [], speaking: false, speak(u) { const d = 350 + String(u.text).split(/\s+/).length * 330; robot.push({ text: u.text, at: now, end: now + d }); win.speechSynthesis.speaking = true; later(() => { win.speechSynthesis.speaking = false }, d) }, cancel() { const r = robot[robot.length - 1]; if (r && r.end > now) { r.cut = r.end - now; r.end = now } win.speechSynthesis.speaking = false }, addEventListener() {} };
win.SpeechSynthesisUtterance = class { constructor(t) { this.text = t } };
const ctx2 = cv => { const grad = { addColorStop() {} }, im = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4)) });
  const b = { canvas: cv, measureText: t => ({ width: String(t).length * 7, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }), createLinearGradient: () => grad, createRadialGradient: () => grad, createConicGradient: () => grad, createPattern: () => ({ setTransform() {} }), getImageData: (x, y, w, h) => im(w, h), createImageData: (w, h) => im(w.width || w, h || w.height), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, invertSelf() { return this } }), isPointInPath: () => false, getLineDash: () => [] };
  return new Proxy(b, { get: (t, k) => k in t ? t[k] : (t[k] = () => {}), set: (t, k, v) => { t[k] = v; return true } }) };
win.HTMLCanvasElement.prototype.getContext = function (t) { return t === '2d' ? this.__c || (this.__c = ctx2(this)) : null }; win.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,'; win.HTMLCanvasElement.prototype.toBlob = cb => cb(new win.Blob([]));
win.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
win.ResizeObserver = win.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
{ /* watchers run once a frame, and a watcher's own changes don't wake it again (a browser reports no change when a class stays the same) */
  const M = win.MutationObserver; win.MutationObserver = class { constructor(f) { let due = false, mute = -1; this.m = new M(r => { if (due || now <= mute) return; due = true; later(() => { due = false; mute = now + 20; f(r, this) }, 1) }) } observe(...a) { this.m.observe(...a) } disconnect() { this.m.disconnect() } takeRecords() { return this.m.takeRecords() } } }
win.Path2D = win.Path2D || class { moveTo() {} lineTo() {} arc() {} closePath() {} bezierCurveTo() {} quadraticCurveTo() {} rect() {} ellipse() {} addPath() {} roundRect() {} arcTo() {} };
win.DOMMatrix = win.DOMMatrix || class { translate() { return this } scale() { return this } rotate() { return this } translateSelf() { return this } scaleSelf() { return this } rotateSelf() { return this } };
const EP = win.Element.prototype, HP = win.HTMLElement.prototype;
EP.setPointerCapture = EP.releasePointerCapture = EP.scrollIntoView = EP.scrollTo = function () {}; EP.hasPointerCapture = () => false;
EP.animate = function (k, o) { const d = typeof o === 'number' ? o : (o && o.duration) || 0, a = { onfinish: null, cancel() {}, pause() {}, play() {}, finish() {}, addEventListener(t, f) { if (t === 'finish') a.onfinish = f } }; a.finished = new Promise(r => win.setTimeout(() => { a.onfinish && a.onfinish({}); r(a) }, d)); return a }; EP.getAnimations = () => [];
const big = e => e.tagName === 'CANVAS' || e.classList?.contains('simarea') || e.id === 'stage' || e.classList?.contains('stage') || /area|board|wrap|play/.test(e.className || '');
/* no real layout: big boxes fill the screen, small ones sit on a grid, each always in the same place */
let nbox = 0; const box = new WeakMap(); const rectOf = e => { if (big(e)) return { left: 0, top: 60, width: W, height: H - 60, right: W, bottom: H, x: 0, y: 60 }; let i = box.get(e); if (i == null) box.set(e, i = nbox++); const x = 20 + (i % 9) * 108, y = 80 + (Math.floor(i / 9) % 6) * 100; return { left: x, top: y, width: 90, height: 80, right: x + 90, bottom: y + 80, x, y } };
EP.getBoundingClientRect = function () { return rectOf(this) }; EP.getClientRects = function () { return [rectOf(this)] };
for (const k of ['clientWidth', 'offsetWidth', 'scrollWidth']) Object.defineProperty(k === 'offsetWidth' ? HP : EP, k, { get() { return rectOf(this).width }, configurable: true });
for (const k of ['clientHeight', 'offsetHeight', 'scrollHeight']) Object.defineProperty(k === 'offsetHeight' ? HP : EP, k, { get() { return rectOf(this).height }, configurable: true });
Object.defineProperty(HP, 'offsetParent', { get() { return this.closest('[hidden]') ? null : this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null }, configurable: true });
doc.elementFromPoint = (x, y) => { let best = null; for (const e of doc.querySelectorAll('#stage *')) { if (e.closest('[hidden]')) continue; const r = rectOf(e); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && (!best || !big(e))) best = e } return best || doc.querySelector('#stage') };
doc.elementsFromPoint = (x, y) => [doc.elementFromPoint(x, y)];
Object.defineProperty(win, 'innerWidth', { value: W, configurable: true }); Object.defineProperty(win, 'innerHeight', { value: H, configurable: true }); Object.defineProperty(win, 'devicePixelRatio', { value: 1, configurable: true });
Object.defineProperty(doc, 'fonts', { value: { ready: Promise.resolve(), load: () => Promise.resolve([]), check: () => true, addEventListener() {} }, configurable: true });
win.history.pushState = win.history.replaceState = win.history.back = () => {};   /* no address bar here */
win.addEventListener('error', e => errors.push('uncaught: ' + (e.error && e.error.stack || e.message)));

/* game files load as real script text, a moment after they are asked for */
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
const inline = [], srcs = []; const body = html.replace(/<script(?:\s+src="([^"]+)")?[^>]*>([\s\S]*?)<\/script>/g, (m, s, c) => { if (s) srcs.push(s); else inline.push(c); return '' });
doc.write(body);
const ap = win.Node.prototype.appendChild; const headAppend = function (el) { const src = el.getAttribute && (el.getAttribute('src') || el.getAttribute('href')); later(() => { try { if (el.tagName === 'SCRIPT') run(readFileSync(join(ROOT, src), 'utf8'), src); el.dispatchEvent(new win.Event('load')) } catch (e) { errors.push(e.stack); el.dispatchEvent(new win.Event('error')) } }, 30); return el };
doc.head.appendChild = headAppend;
try { win.localStorage.setItem('wb-guest-age', String(AGE)) } catch (e) {}
for (const s of srcs) try { run(readFileSync(join(ROOT, s), 'utf8'), s) } catch (e) { errors.push(s + ': ' + e.stack.slice(0, 400)) }

dbg("scripts "+errors.map(e=>e.slice(0,300)).join("\n"));
if (SCRIPT) { win.__clips = Object.fromEntries(SCRIPT.map((l, i) => [l.key, 'x' + i])); win.__sets = {}; SCRIPT.forEach((l, i) => l.games.forEach(g => (win.__sets[g] ??= []).push('x' + i)));
  run('for(const k in VOICE_CLIPS)delete VOICE_CLIPS[k];Object.assign(VOICE_CLIPS,__clips);if(typeof VOICE_SETS==="object"){for(const k in VOICE_SETS)delete VOICE_SETS[k];Object.assign(VOICE_SETS,__sets)}') }
/* every request for a line, wherever it comes from */
win.__asked = (t, o, r) => { const st = new Error().stack.split('\n').slice(3).find(l => !/js\/(learn|voice|sound|ui)\.js|evalmachine|play\.mjs/.test(l)) || ''; asked.push({ at: now, text: String(t).replace(/<[^>]+>/g, ''), from: (st.match(/((?:games|js)\/[\w/.-]+:\d+)/) || [])[1] || '', now: !!(o && o.now), goal: !!(o && o.goal) }) };
run('{const s=voice.speak;voice.speak=(t,o)=>{if(t&&soundOn)__asked(t,o);return s(t,o)}}');
/* every other sound: wrong numbers (a sound that would be silent, endless or an error), and taps on a button that make no sound at all */
const fx = [], odd = new Map(); win.__fx = (kind, a) => { const [f, d, t, v] = kind === 'tone' ? a : [a[1], a[0], 'x', a[3]]; fx.push(now); const from = (new Error().stack.split('\n').slice(2).find(l => /games\/|js\//.test(l) && !/js\/sound\.js/.test(l)) || '').match(/((?:games|js)\/[\w/.-]+:\d+)/)?.[1] || 'js/sound.js';
  const f2 = a[5], bad = !(f > 0) || !isFinite(f) ? 'pitch ' + f : d !== undefined && !(d > 0 && d < 6) ? 'length ' + d : kind === 'tone' && t !== undefined && !['sine', 'triangle', 'square', 'sawtooth'].includes(t) ? 'wave ' + t : v !== undefined && !(v > 0 && v <= 1) ? 'loudness ' + v : f2 !== undefined && !(f2 > 0) ? 'glide to ' + f2 : a[4] !== undefined && !(a[4] >= 0 && a[4] < 20) ? 'delay ' + a[4] : kind === 'tone' && (f < 30 || f > 9000) ? 'pitch ' + Math.round(f) : '';
  if (bad) odd.set(from + ' ' + kind + ' ' + bad, 1) };
run('{const t=tone,n=noise;tone=(...a)=>{__fx("tone",a);return t(...a)};noise=(...a)=>{__fx("noise",a);return n(...a)}}');
const mute = new Map();
const tick = () => new Promise(r => setImmediate(r));
async function frame() { now += 1000 / 60; for (let n = 0; n < 400; n++) { let due = null, id; for (const [i, t] of timers) if (t.t <= now && (!due || t.t < due.t)) { due = t; id = i } if (!due) break; if (due.every) due.t += due.every; else timers.delete(id); try { due.f(...due.a) } catch (e) { errors.push('timer: ' + e.stack.slice(0, 500)) } for (let i = 0; i < 4; i++) await null }
  const q = rafs; rafs = new Map(); for (const f of q.values()) try { f(now) } catch (e) { errors.push('raf: ' + e.stack.slice(0, 500)) } await tick() }
const step = async n => { for (let i = 0; i < n; i++) await frame() };

/* ---------- play ---------- */
run('try{players.setGuestAge&&players.setGuestAge(' + AGE + ')}catch(e){}');
await step(1);dbg("one frame");await step(179);dbg("3 s at home"); asked.length = clips.length = robot.length = 0; run(`open(${JSON.stringify(key)})`); const opened = now;
for (let i = 0; i < 600 && run('WiggleBox.ready') !== key; i++) await frame();
if (run('WiggleBox.ready') !== key) { console.error(key, 'never became ready', errors.slice(0, 2)); process.exit(1) }
dbg("ready");
const stage = doc.querySelector('#stage'), ev = (el, t, x, y, id) => { try { el.dispatchEvent(new win.PointerEvent(t, { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, pointerId: id, pointerType: 'touch', isPrimary: true, button: 0, buttons: t === 'pointerup' ? 0 : 1 })) } catch (e) { errors.push(e.stack.slice(0, 500)) } };
const switches = [], click = el => { if (el.dataset && (el.dataset.mode || el.dataset.m || el.dataset.set) || /^(next|prev|nx|pv|skip|qskip)$/.test(el.id) || el.id === 'abc-voice') switches.push(now); const r = rectOf(el), x = r.left + r.width / 2, y = r.top + r.height / 2; ev(el, 'pointerdown', x, y, 1); ev(el, 'pointerup', x, y, 1); try { el.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y })) } catch (e) { errors.push(e.stack.slice(0, 500)) } };
const start = now; let nextAct = now + 2500, n = 0; setTimeout(() => { console.error(key, 'too slow, stopped at', Math.round((now - start) / 1000), 's of play'); process.exit(1) }, 110000).unref();
while (now - start < SECS * 1000) {
  if (now >= nextAct) { n++; const r = rnd(), cvs = [...stage.querySelectorAll('canvas')].filter(c => !c.closest('[hidden]')), cv = cvs[Math.floor(rnd() * cvs.length)] || stage;
    const x = 40 + rnd() * (W - 80), y = 80 + rnd() * (H - 120), btn = [...stage.querySelectorAll('button,[role=button],.piece,.bub,[data-hint]')].filter(b => !b.disabled && b.isConnected && !b.closest('[hidden]') && !/^#?(back|home)$/.test(b.id));
    if (r < .45 && btn.length) { const b = btn[Math.floor(rnd() * btn.length)], name = (b.id ? '#' + b.id : '.' + String(b.className.baseVal ?? b.className).split(' ').join('.')) + JSON.stringify({ ...b.dataset }).slice(0, 60), n0 = fx.length, a0 = asked.length; click(b); await step(20); const m = mute.get(name) || [0, 0]; m[fx.length === n0 && asked.length === a0 ? 0 : 1]++; mute.set(name, m) }
    else if (r < .8) { ev(cv, 'pointerdown', x, y, 1); await step(3); ev(cv, 'pointerup', x, y, 1); try { cv.dispatchEvent(new win.MouseEvent('click', { bubbles: true, clientX: x, clientY: y })) } catch (e) {} }
    else { let px = x, py = y; ev(cv, 'pointerdown', px, py, 1); for (let i = 0; i < 16; i++) { px += (rnd() - .5) * 60; py += (rnd() - .4) * 60; ev(cv, 'pointermove', px, py, 1); await step(1) } ev(cv, 'pointerup', px, py, 1) }
    nextAct = now + PACE * (.4 + rnd() * 1.2) }
  await frame() }

/* ---------- the numbers ---------- */
const S = t => run('voice.sentences(' + JSON.stringify(t) + ')'), K = t => run('voice.keyOf(' + JSON.stringify(t) + ')'), C = run('VOICE_CLIPS');
for (const a of asked) { a.parts = S(a.text); a.ids = a.parts.map(s => C[K(s)]); a.got = [] }
for (const c of [...clips].sort((a, b) => a.at - b.at)) { const a = asked.filter(a => a.at <= c.at + 1 && a.ids.includes(c.id) && a.got.length < a.ids.filter(Boolean).length && !a.got.some(g => g.id === c.id && a.ids.filter(i => i === c.id).length <= a.got.filter(g => g.id === c.id).length)).pop(); if (a) { a.got.push(c); c.of = a } }
for (const r of robot) { const a = asked.filter(a => a.at <= r.at + 1 && !a.got.length && !a.robot && a.parts.join(' ') === r.text).pop(); if (a) a.robot = r }
const all = [...clips, ...robot].filter(c => c.end - c.at > 5).sort((a, b) => a.at - b.at);
let overlap = 0; for (let i = 1; i < all.length; i++) for (let j = Math.max(0, i - 6); j < i; j++) if (all[j].end - all[i].at > 90) { overlap++; break }
const heard = asked.filter(a => a.got.some(c => c.end - c.at > 5) || a.robot), first = a => a.robot ? a.robot.at : a.got[0].at, end = a => a.robot ? a.robot.end : Math.max(...a.got.map(c => c.end));
/* chopped: stopped in the middle of a word; tapped: the same, but because the child asked for another line, switched mode, or the question changed to another letter; gave way: ended early, at the end of a sentence */
const stem = t => t.split(' ').slice(0, 3).join(' '), taps = [...asked.filter(a => a.now || asked.some(b => b !== a && b.at < a.at && a.at - b.at < 6000 && stem(b.text) === stem(a.text) && b.text !== a.text)).map(a => a.at), ...switches], midword = a => a.robot ? a.robot.cut > 60 : a.got.some(c => c.cut > 60 && c.end - c.at > 5), byTap = a => !a.robot && a.got.filter(c => c.cut > 60 && c.end - c.at > 5).every(c => taps.some(t => Math.abs(t - c.end) < 160));
const tapped = heard.filter(a => midword(a) && byTap(a)), cut = heard.filter(a => midword(a) && !byTap(a)), gave = heard.filter(a => !a.robot && !midword(a) && a.got.filter(c => c.end - c.at > 5).length < a.ids.filter(Boolean).length);
const DO = /^(let'?s|tap|drag|draw|make|find|use|hit|pop|knock|match|pick|put|give|pour|count|hang|try|catch|drop|build|turn|press|push|pull|hold|move|place|fill|mix|add|copy|choose|spell|help|now|next|get|go|join|rub|swipe|flick|set|start|split|paint|colou?r|play|can you) /i, isGoal = a => /\?\W*$/.test(a.text) || a.goal || DO.test(a.parts[a.parts.length - 1] || ''), react = heard.filter(a => !isGoal(a)), goals = heard.filter(isGoal);
const wait = a => first(a) - a.at, late = react.map(wait), srt = [...late].sort((x, y) => x - y), pc = q => srt.length ? Math.round(srt[Math.min(srt.length - 1, Math.floor(q * srt.length))]) : 0;
const ord = [...heard].sort((a, b) => first(a) - first(b)); let rushed = 0, repeats = 0; for (let i = 1; i < ord.length; i++) { const gap = first(ord[i]) - end(ord[i - 1]); if (gap < 250 && gap > -30) rushed++; if (ord.slice(0, i).some(o => o.text === ord[i].text && first(ord[i]) - first(o) < 8000)) repeats++ }
/* lost: a goal nobody heard, with no newer goal soon after and the same words not heard around then */
const lost = asked.filter(a => isGoal(a) && a.ids[0] && !heard.includes(a) && a.at < now - 4000 && !asked.some(b => b.at > a.at && b.at < a.at + 4000 && isGoal(b)) && !heard.some(b => b.text === a.text && Math.abs(b.at - a.at) < 9000));
const talk = all.reduce((s, c) => s + c.end - c.at, 0) / (now - opened);
const out = { game: key, asked: asked.length, heard: heard.length, chopped: cut.length, tapped: tapped.length, gave: gave.length, overlap, late700: late.filter(l => l > 700).length, goalLost: lost.length, goalLate: goals.filter(a => wait(a) > 3000).length, median: pc(.5), p95: pc(.95), rushed, repeats, partial: heard.filter(a => !a.robot && a.ids.some(i => !i)).length, robot: asked.filter(a => a.robot).length, talk: Math.round(talk * 100), errors: [...new Set(errors)].length };
if (args.includes('--log')) for (const a of asked) { const h = heard.includes(a); console.log(`${((a.at - opened) / 1000).toFixed(2).padStart(6)}s ${h ? '+' + String(Math.round(first(a) - a.at)).padStart(5) + 'ms' : '  silent'} ${cut.includes(a) ? 'CUT ' : tapped.includes(a) ? 'TAP ' : lost.includes(a) ? 'LOST' : gave.includes(a) ? 'GAVE' : '    '}${a.robot ? 'ROBOT ' : ''}${h && !a.robot && a.ids.some(i => !i) ? 'PART ' : ''}${JSON.stringify(a.text.slice(0, 110))}  ${a.from}`) }
if (args.includes('--errors') || args.includes('--log')) for (const e of [...new Set(errors)].slice(0, 5)) console.log('ERR', e.slice(0, 500));
if (args.includes('--missing')) for (const t of new Set(asked.filter(a => a.ids.some(i => !i)).map(a => a.text + '   << ' + a.from))) console.log('MISSING', key, t);
if (args.includes('--sounds')) { for (const o of odd.keys()) console.log('ODD', key, o); for (const [n, m] of mute) if (!m[1]) console.log('MUTE', key, n, m[0]) }
console.log(JSON.stringify(out));
process.exit(0);
