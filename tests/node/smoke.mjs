// Node smoke test: runs the whole app in jsdom (no real browser), opens every game, plays it the rough way a group of
// children would (several fingers at once, every button, keys), comes home, and checks for thrown errors, games that
// keep running after Back, and stuck timers. It can't see pixels or real touch timing; the Playwright suite does that.
// Usage: npm run test:node [-- key key ...]     (needs: npm i --no-save jsdom)
import { JSDOM, VirtualConsole } from 'jsdom';
import { join } from 'node:path';
import { root } from '../../tools/games.mjs';

const only = process.argv.slice(2);
const W = 1024, H = 720;

/* a 2D canvas context that accepts every call and returns sensible shapes */
function fakeCtx(cv) {
  const grad = { addColorStop() {} };
  const base = {
    canvas: cv, measureText: t => ({ width: String(t).length * 7, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }),
    createLinearGradient: () => grad, createRadialGradient: () => grad, createConicGradient: () => grad, createPattern: () => ({}),
    getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }),
    createImageData: (w, h) => ({ width: w.width || w, height: h || w.height, data: new Uint8ClampedArray(Math.max(1, (w.width || w) * (h || w.height) * 4)) }),
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, invertSelf() { return this } }), isPointInPath: () => false, getLineDash: () => [],
  };
  return new Proxy(base, { get: (t, k) => k in t ? t[k] : (t[k] = () => {}), set: (t, k, v) => { t[k] = v; return true } });
}
/* Web Audio: every node connects and every param ramps, nothing plays */
function fakeAudio() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {}, cancelAndHoldAtTime() {} });
  const node = () => new Proxy({}, { get: (t, k) => {
    if (k in t) return t[k];
    if (k === 'connect') return x => x || node();
    if (/^(gain|frequency|detune|Q|playbackRate|pan|threshold|knee|ratio|attack|release|delayTime|offset)$/.test(k)) return (t[k] = param());
    if (k === 'buffer' || k === 'curve' || k === 'onended') return t[k];
    return (t[k] = () => node());
  }, set: (t, k, v) => { t[k] = v; return true } });
  return class { constructor() { this.state = 'running'; this.sampleRate = 44100; this.destination = node(); this.t0 = Date.now() }
    get currentTime() { return (Date.now() - this.t0) / 1000 } resume() { return Promise.resolve() } suspend() { return Promise.resolve() }
    createBuffer(c, n) { return { duration: n / 44100, length: n, numberOfChannels: c, getChannelData: () => new Float32Array(n) } }
    decodeAudioData(b, ok) { const r = this.createBuffer(1, 4410); ok && ok(r); return Promise.resolve(r) }
    createGain() { return node() } createOscillator() { return node() } createBiquadFilter() { return node() } createBufferSource() { return node() }
    createDynamicsCompressor() { return node() } createConvolver() { return node() } createDelay() { return node() } createStereoPanner() { return node() }
    createWaveShaper() { return node() } createAnalyser() { return node() } createPeriodicWave() { return {} } createConstantSource() { return node() } };
}

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdom: ' + (e.message || e)));
vc.on('error', (...a) => errors.push('console.error: ' + a.map(x => x && x.stack || String(x)).join(' ').slice(0, 400)));

const dom = await JSDOM.fromFile(join(root, 'index.html'), {
  runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + join(root, 'index.html'), virtualConsole: vc,
  beforeParse(win) {
    win.HTMLCanvasElement.prototype.getContext = function () { return this._ctx || (this._ctx = fakeCtx(this)) };
    win.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
    win.HTMLCanvasElement.prototype.toBlob = cb => cb(new win.Blob([]));
    win.AudioContext = win.webkitAudioContext = fakeAudio();
    win.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    win.speechSynthesis = { getVoices: () => [], speak() {}, cancel() {}, addEventListener() {}, speaking: false };
    win.SpeechSynthesisUtterance = class { constructor(t) { this.text = t } };
    win.fetch = () => Promise.reject(new Error('offline in node test'));
    win.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
    win.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    win.Element.prototype.setPointerCapture = function () {}; win.Element.prototype.releasePointerCapture = function () {};
    win.Element.prototype.hasPointerCapture = () => false;
    win.Element.prototype.scrollIntoView = function () {};
    win.Element.prototype.getBoundingClientRect = function () {
      const big = this.tagName === 'CANVAS' || this.classList?.contains('simarea') || this.id === 'stage';
      return big ? { left: 0, top: 60, width: W, height: H - 60, right: W, bottom: H, x: 0, y: 60 } : { left: 10, top: 10, width: 60, height: 40, right: 70, bottom: 50, x: 10, y: 10 };
    };
    for (const k of ['clientWidth', 'offsetWidth']) Object.defineProperty(win.HTMLElement.prototype, k, { get() { return W } });
    for (const k of ['clientHeight', 'offsetHeight']) Object.defineProperty(win.HTMLElement.prototype, k, { get() { return H - 60 } });
    Object.defineProperty(win.HTMLElement.prototype, 'offsetParent', { get() { return this.parentNode } });
    win.innerWidth = W; win.innerHeight = H; win.devicePixelRatio = 2;
    if (!win.PointerEvent) win.PointerEvent = class extends win.MouseEvent { constructor(t, o = {}) { super(t, o); this.pointerId = o.pointerId || 1; this.pointerType = o.pointerType || 'touch'; this.isPrimary = !!o.isPrimary } };
    win.addEventListener('error', e => errors.push('uncaught: ' + (e.error && e.error.stack || e.message).slice(0, 400)));
    win.addEventListener('unhandledrejection', e => { const m = String(e.reason && e.reason.message || e.reason); if (!/offline in node test/.test(m)) errors.push('rejection: ' + m) });
  },
});
const win = dom.window, doc = win.document;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (fn()) return true; await sleep(20) } return false };

await until(() => win.WiggleBox && doc.querySelectorAll('.tile').length > 0, 15000);
if (!win.WiggleBox) { console.error('✗ the app did not start in jsdom:\n  ' + errors.join('\n  ')); process.exit(1) }
const keys = Object.keys(win.WiggleBox.games).filter(k => !only.length || only.includes(k));

const ptr = (el, type, id, x, y) => el.dispatchEvent(new win.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y + 60, buttons: type === 'pointerup' ? 0 : 1 }));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const results = [];
for (const k of keys) {
  const before = errors.length;
  win.WiggleBox.ready = null;
  doc.querySelector(`.tile[data-g="${k}"]`).click();
  const ok = await until(() => win.WiggleBox.ready === k);
  const stage = doc.querySelector('#stage');
  let note = ok ? '' : 'never became ready';
  if (ok) {
    const g = win.WiggleBox.current;
    const cv = stage.querySelector('canvas') || stage;
    // three children: fingers going down, wandering and lifting at overlapping times
    for (let round = 0; round < 6; round++) {
      const ids = [1, 2, 3].map(i => i + round * 3), pos = ids.map(() => [rnd() * W, rnd() * (H - 80)]);
      ids.forEach((id, i) => ptr(cv, 'pointerdown', id, ...pos[i]));
      for (let s = 0; s < 8; s++) ids.forEach((id, i) => { pos[i][0] += (rnd() - .5) * 90; pos[i][1] += (rnd() - .5) * 90; ptr(cv, 'pointermove', id, ...pos[i]) });
      ids.forEach((id, i) => ptr(cv, 'pointerup', id, ...pos[i]));
      await sleep(30);
    }
    // every button and chip in the game, once each, like a curious kid
    const btns = [...stage.querySelectorAll('button')].filter(b => !b.disabled).slice(0, 60);
    for (const b of btns) { try { b.click() } catch (e) { errors.push(`click ${b.className}: ${e.message}`) } await sleep(5) }
    // a short burst of taps in a pop-up menu, if one opened
    for (const b of [...doc.querySelectorAll('.popitem')].slice(0, 6)) b.click();
    for (const key of ['ArrowLeft', 'ArrowRight', ' ', 'Enter', 'z', 'n', '1', '2']) doc.dispatchEvent(new win.KeyboardEvent('keydown', { key, bubbles: true }));
    for (let i = 0; i < 6; i++) { const x = rnd() * W, y = rnd() * (H - 80); ptr(cv, 'pointerdown', 50 + i, x, y); ptr(cv, 'pointerup', 50 + i, x, y) }
    await sleep(700);
    doc.querySelector('#back').click();
    await sleep(80);
    if (g.alive) note = 'still running after Back';
    else if (stage.children.length) note = 'stage not cleared after Back';
  }
  const errs = errors.slice(before);
  results.push({ k, ok: ok && !note && !errs.length, note, errs });
  process.stdout.write(ok && !note && !errs.length ? '.' : 'x');
}
process.stdout.write('\n');
const bad = results.filter(r => !r.ok);
for (const r of bad) console.error(`✗ ${r.k}: ${[r.note, ...r.errs].filter(Boolean).join('\n    ').slice(0, 1500)}`);
console.log(`${results.length - bad.length}/${results.length} games played cleanly in jsdom (no real browser)`);
win.close();
process.exit(bad.length ? 1 : 0);
