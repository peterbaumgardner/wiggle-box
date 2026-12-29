// Shared jsdom setup for the Node tests: loads index.html with every script, fakes canvas, Web Audio, speech and
// layout sizes, and collects errors. boot() resolves once the home screen is up.
import { JSDOM, VirtualConsole } from 'jsdom';
import { join } from 'node:path';
import { root } from '../../tools/games.mjs';
export const W = 1024, H = 720;
export async function boot() {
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
    win.__noArt = true;   /* jsdom can't decode pictures: games start without waiting for them */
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
    /* count live listeners on window and document, so a game that leaves one behind after Back is caught */
    win.__live = new Map();
    for (const T of [win, win.document]) {
      const add = T.addEventListener.bind(T), rem = T.removeEventListener.bind(T), tag = T === win ? 'window' : 'document';
      T.addEventListener = (type, fn, o) => { const k = tag + ':' + type; if (fn && !/^mouse(over|out)$/.test(type)) {   /* jsdom adds those two itself */ const s = win.__live.get(k) || new Set(); s.add(fn); win.__live.set(k, s) } return add(type, fn, o) };
      T.removeEventListener = (type, fn, o) => { win.__live.get(tag + ':' + type)?.delete(fn); return rem(type, fn, o) };
    }
    win.addEventListener('error', e => errors.push('uncaught: ' + (e.error && e.error.stack || e.message).slice(0, 400)));
    win.addEventListener('unhandledrejection', e => { const m = String(e.reason && e.reason.message || e.reason); if (!/offline in node test/.test(m)) errors.push('rejection: ' + m) });
  },
});
const win = dom.window, doc = win.document;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (fn()) return true; await sleep(20) } return false };

await until(() => win.WiggleBox && doc.querySelectorAll('.tile').length > 0, 15000);
if (!win.WiggleBox) { console.error('✗ the app did not start in jsdom:\n  ' + errors.join('\n  ')); process.exit(1) }
/* open a game the way a child does and wait until it is ready */
const open = async k => { win.WiggleBox.ready = null; if (win.WiggleBox.current) doc.querySelector('#back').click(); doc.querySelector(`.tile[data-g="${k}"]`).click(); if (!await until(() => win.WiggleBox.ready === k)) throw new Error(k + ' never became ready'); return win.WiggleBox.games[k]._debug };
const listeners = () => [...win.__live.values()].reduce((n, s) => n + s.size, 0);
return { win, doc, errors, sleep, until, open, listeners };
}
