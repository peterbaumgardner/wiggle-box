#!/usr/bin/env node
/* Look at a game without a browser: runs the real app in jsdom with real canvases (Skia, @napi-rs/canvas) and paints the
   page around them with WeasyPrint. Close to a browser, not the same: no CSS animation, conic-gradient, clip-path,
   filter or :has(). See README.md here for setup.

   node tools/shots/shot.mjs <game|home> [--size 1280x800] [--frames 90] [--play file.mjs] [--out dir] [--age 4] [--name x]
   --play: a module whose default export is async (api) => {...}; api: see below. Every api.shot('name') writes a picture. */
import { createRequire } from 'node:module';
import { join, dirname, resolve, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync, mkdirSync, existsSync, openSync, readSync, writeSync, mkdtempSync, rmSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../..');
const RIG = process.env.RIG || '/tmp/rig', req = createRequire(join(RIG, 'package.json'));
const { JSDOM, VirtualConsole } = req('jsdom'); const cvs = req('@napi-rs/canvas'); const { Resvg } = req('@resvg/resvg-js');
const args = process.argv.slice(2), key = args.find(a => !a.startsWith('--') && !(args[args.indexOf(a) - 1] || '').startsWith('--')) || 'home';
const opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1] };
const [W, H] = opt('size', '1280x800').split('x').map(Number), FR = +opt('frames', 90), OUT = resolve(opt('out', '/tmp/shots')), NAME = opt('name', key);
mkdirSync(OUT, { recursive: true });
const TMP = mkdtempSync(join(tmpdir(), 'shot-'));
/* fonts: the app's woff2 files as ttf, once */
const FONTS = { Baloo2: 'Baloo 2', Nunito: 'Nunito', STIXTwoText: 'STIX Two Text' };
for (const [f, fam] of Object.entries(FONTS)) { const t = join(RIG, f + '.ttf');
  if (!existsSync(t)) execFileSync('python3', ['-c', `from fontTools.ttLib import TTFont;f=TTFont('${ROOT}/fonts/${f}.woff2');f.flavor=None;f.save('${t}')`]);
  cvs.GlobalFonts.registerFromPath(t, fam) }
for (const f of ['/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf']) if (existsSync(f)) cvs.GlobalFonts.registerFromPath(f, 'Noto Color Emoji');
const DISPLAY = { AmaticSC: 'Amatic SC', Audiowide: 'Audiowide', Bangers: 'Bangers', Bungee: 'Bungee', CabinSketch: 'Cabin Sketch', CaesarDressing: 'Caesar Dressing', CaveatBrush: 'Caveat Brush', EmilysCandy: 'Emilys Candy', Gaegu: 'Gaegu', Galindo: 'Galindo', LifeSavers: 'Life Savers', LilitaOne: 'Lilita One', Limelight: 'Limelight', LuckiestGuy: 'Luckiest Guy', MedievalSharp: 'MedievalSharp', MysteryQuest: 'Mystery Quest', PixelifySans: 'Pixelify Sans', Rancho: 'Rancho', Righteous: 'Righteous', Rye: 'Rye', Shojumaru: 'Shojumaru', Sniglet: 'Sniglet', SpicyRice: 'Spicy Rice' };
for (const [f, fam] of Object.entries(DISPLAY)) { const t = join(RIG, 'fonts', f + '.ttf'); if (existsSync(t)) for (const n of new Set([fam, f])) cvs.GlobalFonts.registerFromPath(t, n) }
/* layout helper process, talked to synchronously over two fifos */
const FI = join(TMP, 'in'), FO = join(TMP, 'out'); execFileSync('mkfifo', [FI, FO]);
const py = spawn('python3', [join(HERE, 'layout.py'), FI, FO], { stdio: ['ignore', 'inherit', 'inherit'] });
const fi = openSync(FI, 'w'), fo = openSync(FO, 'r'); let rest = '';
let askMs = 0;
function ask(o) { const t0 = performance.now(); try { return ask1(o) } finally { askMs += performance.now() - t0 } }
function ask1(o) { const hf = join(TMP, 'page.html'); writeFileSync(hf, o.html); o = { ...o, html: undefined, htmlFile: hf, base: ROOT, w: W, h: H }; writeSync(fi, JSON.stringify(o) + '\n');
  const b = Buffer.alloc(1 << 16); while (!rest.includes('\n')) { const n = readSync(fo, b); if (!n) throw new Error('layout helper died'); rest += b.toString('utf8', 0, n) }
  const i = rest.indexOf('\n'), a = JSON.parse(rest.slice(0, i)); rest = rest.slice(i + 1); if (a.error) console.error('layout:', a.error); return a }

/* virtual clock */
let now = 1000; const timers = new Map(); let tid = 1; let rafs = new Map();
const errors = [], vc = new VirtualConsole(); vc.on('jsdomError', e => { const m = String(e.message || e); if (!/Not implemented|Could not parse CSS/.test(m)) errors.push('jsdom: ' + (e.detail && e.detail.stack || m).slice(0, 700)) });
vc.on('error', (...a) => errors.push('console.error: ' + a.map(x => x && x.stack || String(x)).join(' ').slice(0, 700))); vc.on('log', (...a) => console.log('[page]', ...a));
const param = () => new Proxy({ value: 0 }, { get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => (t[k] = v, true) });
const node = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'connect' ? x => x || node() : /^(gain|frequency|detune|Q|playbackRate|pan|threshold|knee|ratio|attack|release|delayTime|offset)$/.test(k) ? (t[k] = param()) : /^(buffer|curve|onended|then)$/.test(String(k)) ? undefined : (t[k] = () => node()), set: (t, k, v) => (t[k] = v, true) });
class Audio2 { constructor() { this.state = 'running'; this.sampleRate = 44100; this.destination = node() } get currentTime() { return now / 1000 } resume() { return Promise.resolve() } suspend() { return Promise.resolve() } close() { return Promise.resolve() }
  createBuffer(c, n) { return { duration: n / 44100, length: n, numberOfChannels: c, getChannelData: () => new Float32Array(n) } } decodeAudioData(b, ok) { const r = this.createBuffer(1, 4410); ok && ok(r); return Promise.resolve(r) } }
for (const n of ['Gain', 'Oscillator', 'BiquadFilter', 'BufferSource', 'DynamicsCompressor', 'Convolver', 'Delay', 'StereoPanner', 'WaveShaper', 'ConstantSource', 'ChannelMerger', 'ChannelSplitter', 'Panner']) Audio2.prototype['create' + n] = () => node();
Audio2.prototype.createAnalyser = () => { const n = node(); n.fftSize = 2048; n.frequencyBinCount = 1024; n.getByteTimeDomainData = a => a.fill(128); n.getByteFrequencyData = a => a.fill(0); n.getFloatTimeDomainData = a => a.fill(0); return n }; Audio2.prototype.createPeriodicWave = () => ({});

let rects = {}, lastLay = -1, lastV = -1, lastT = -1e9, layouts = 0, win, doc, impl;
const ROS = new Set();
function checkSizes() { if (!ROS.size) return; for (const o of [...ROS]) { const ch = []; for (const [e, was] of o.m) { if (!e.isConnected) continue; const r = rectOf(e), k = Math.round(r.width) + 'x' + Math.round(r.height); if (k !== was) { o.m.set(e, k); ch.push({ target: e, contentRect: r }) } } if (ch.length) try { o.f(ch, o) } catch (e) { errors.push('resize: ' + e.stack.slice(0, 500)) } } }
const RID = new WeakMap(); let rid = 0;
const BACK = new WeakMap(), IMGS = new WeakMap();
const urlPath = u => { try { const x = new URL(u, win.document.baseURI); if (x.protocol !== 'file:') return null; return fileURLToPath(x.origin === 'null' ? 'file://' + x.pathname : x) } catch (e) { return null } };
async function loadPic(u) { let buf; if (u.startsWith('data:')) { const m = u.match(/^data:([^,]*),(.*)$/s); buf = /base64/.test(m[1]) ? Buffer.from(m[2], 'base64') : Buffer.from(decodeURIComponent(m[2])); if (/svg/.test(m[1])) buf = svg2png(buf) }
  else if (u.startsWith('blob:')) { const b = win.__blobs.get(u); buf = Buffer.from(await blobBytes(b)); if (/svg/.test(b.type)) buf = svg2png(buf) }
  else { const p = urlPath(u); if (!p || !existsSync(p)) throw new Error('no image ' + u); buf = readFileSync(p); if (extname(p) === '.svg') buf = svg2png(buf) }
  return cvs.loadImage(buf) }
const blobBytes = b => new Promise(ok => { const r = new win.FileReader(); r.onload = () => ok(r.result); r.readAsArrayBuffer(b) });
function svg2png(b) { const s = b.toString('utf8'), r = new Resvg(s, { font: { fontFiles: Object.keys(FONTS).map(f => join(RIG, f + '.ttf')), loadSystemFonts: true } }); const w = r.width, k = Math.max(1, Math.min(4, 1200 / Math.max(w, r.height)));
  const p = new Resvg(s, { fitTo: { mode: 'zoom', value: k }, font: { fontFiles: Object.keys(FONTS).map(f => join(RIG, f + '.ttf')), loadSystemFonts: true } }).render().asPng(); svg2png.k = k; svg2png.size = [w, r.height]; return p }
const raw = x => BACK.get(x) || IMGS.get(x)?.img || x;
function ctxOf(el, type, o) { let c = BACK.get(el); if (!c) { c = cvs.createCanvas(Math.max(1, el.width), Math.max(1, el.height)); BACK.set(el, c) } if (c._ctx) return c._ctx; const x = c.getContext('2d', o); c._ctx = x; wrapCtx(x, el); return x }
function wrapCtx(x, el) { const di = x.drawImage.bind(x), cp = x.createPattern.bind(x);
  x.drawImage = (s, ...a) => { const r = raw(s); if (r === s && s && s.nodeType) { if (!s.complete || !s.naturalWidth) return; return } 
    const im = IMGS.get(s); if (im && im.k !== 1 && a.length === 8) { a[0] *= im.k; a[1] *= im.k; a[2] *= im.k; a[3] *= im.k } else if (im && a.length === 2) a.push(im.w, im.h);
    if (r.width < 1 || r.height < 1) return; for (const v of a) if (!isFinite(v)) return; return di(r, ...a) };
  x.createPattern = (s, r) => cp(raw(s), r || 'repeat'); Object.defineProperty(x, 'canvas', { value: el, configurable: true });
  const fd = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(x), 'font'); Object.defineProperty(x, 'font', { get() { return fd.get.call(x) }, set(v) { fd.set.call(x, /emoji/i.test(v) ? v : String(v) + ', "Noto Color Emoji"') } }) }

function serialize(final) { for (const el of doc.querySelectorAll('body *')) { let r = RID.get(el); if (!r) RID.set(el, r = 'r' + ++rid); el.setAttribute('data-rid', r) }
  const cl = doc.documentElement.cloneNode(true); const src = [...doc.querySelectorAll('canvas')], dst = [...cl.querySelectorAll('canvas')];
  dst.forEach((d, i) => { const im = doc.createElement('img'); for (const a of d.attributes) if (!/^(width|height)$/.test(a.name)) im.setAttribute(a.name, a.value); im.classList.add('cvwas'); const s = src[i];
    if (final) { const f = join(TMP, 'cv' + i + '-' + Date.now() + '.png'); const c = BACK.get(s) || cvs.createCanvas(Math.max(1, s.width), Math.max(1, s.height)); writeFileSync(f, c.toBuffer('image/png')); im.setAttribute('src', 'file://' + f) }
    else im.setAttribute('src', 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns='http://www.w3.org/2000/svg' width='${s.width}' height='${s.height}'/>`).toString('base64')); d.replaceWith(im) });
  if (final) [...cl.querySelectorAll('img:not(.cvwas)')].forEach(im => { const s = im.getAttribute('src'); if (s && s.startsWith('blob:')) im.removeAttribute('src') });
  else [...cl.querySelectorAll('img:not(.cvwas)')].forEach(im => {});
  /* browsers centre a button's content; WeasyPrint doesn't, so wrap it */
  const bs = [...doc.querySelectorAll('button')], bd = [...cl.querySelectorAll('button')]; bs.forEach((b, i) => { if (!bd[i] || /flex|grid|none/.test(win.getComputedStyle(b).display)) return; const w = doc.createElement('span'); w.style.cssText = 'display:block;min-width:0'; const tmp = bd[i]; w.append(...tmp.childNodes); tmp.append(w); tmp.style.display = 'inline-flex'; tmp.style.alignItems = 'center'; tmp.style.justifyContent = 'center' });
  for (const e of doc.querySelectorAll('body *')) e.removeAttribute('data-rid');
  return '<!doctype html>' + cl.outerHTML }
let lastN = -1;
function layout(force) { const v = impl._version, n = doc.getElementsByTagName('*').length; if (!force && layouts && (v === lastV || (now - lastT < 180 && Math.abs(n - lastN) < 4))) return; if (force === true && v === lastV) return; lastN = n; layouts++; rects = ask({ cmd: 'rects', html: serialize(false) }).rects || rects; lastV = impl._version; lastT = now }
const rectOf = el => { layout(); let r = rects[RID.get(el)]; if (!r && el.isConnected && !RID.has(el)) { layout(true); r = rects[RID.get(el)] } r = r || [0, 0, 0, 0];
  let tx = 0, ty = 0; return { left: r[0], top: r[1], width: r[2], height: r[3], right: r[0] + r[2], bottom: r[1] + r[3], x: r[0], y: r[1], toJSON() { return this } } };

const age = opt('age', '');
const dom = await JSDOM.fromFile(join(ROOT, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, url: pathToFileURL(join(ROOT, 'index.html')).href,
  beforeParse(w) { win = w; doc = w.document;
    try { if (age) { w.localStorage.setItem('wb-shot', '1') } } catch (e) {}
    const F = f => typeof f === 'function' ? f : () => w.eval(String(f));
    w.setTimeout = (f, ms = 0, ...a) => { timers.set(tid, { t: now + Math.max(0, +ms || 0), f: F(f), a }); return tid++ }; w.setInterval = (f, ms = 0, ...a) => { timers.set(tid, { t: now + Math.max(4, +ms || 0), f: F(f), a, every: Math.max(4, +ms || 0) }); return tid++ };
    w.clearTimeout = w.clearInterval = i => { timers.delete(i) }; w.requestAnimationFrame = f => { rafs.set(tid, f); return tid++ }; w.cancelAnimationFrame = i => { rafs.delete(i) };
    Object.defineProperty(w.performance, 'now', { value: () => now }); 
    w.HTMLCanvasElement.prototype.getContext = function (t, o) { return t === '2d' ? ctxOf(this, t, o) : null };
    w.HTMLCanvasElement.prototype.toDataURL = function (t, q) { const c = BACK.get(this); return c ? c.toDataURL(t === 'image/jpeg' || t === 'image/webp' ? t : 'image/png', q) : 'data:image/png;base64,' }; w.HTMLCanvasElement.prototype.toBlob = function (cb) { const c = BACK.get(this); cb(new w.Blob(c ? [c.toBuffer('image/png')] : [], { type: 'image/png' })) };
    for (const d of ['width', 'height']) { const D = Object.getOwnPropertyDescriptor(w.HTMLCanvasElement.prototype, d); Object.defineProperty(w.HTMLCanvasElement.prototype, d, { get() { return D.get.call(this) }, set(v) { D.set.call(this, Math.max(0, Math.floor(+v || 0))); const c = BACK.get(this); if (c) c[d] = Math.max(1, Math.floor(+v || 0)) }, configurable: true }) }
    w.OffscreenCanvas = class { constructor(a, b) { const c = doc.createElement('canvas'); c.width = a; c.height = b; c.transferToImageBitmap = () => c; return c } }; w.createImageBitmap = async s => s; w.Path2D = cvs.Path2D; w.ImageData = cvs.ImageData; w.DOMMatrix = cvs.DOMMatrix; w.DOMPoint = cvs.DOMPoint;
    w.__blobs = new Map(); let bn = 0; w.URL.createObjectURL = b => { const u = 'blob:shot/' + ++bn; w.__blobs.set(u, b); return u }; w.URL.revokeObjectURL = () => {};
    const IP = w.HTMLImageElement.prototype, S = Object.getOwnPropertyDescriptor(IP, 'src');
    const go = (el, u) => { const st = { img: null, w: 0, h: 0, k: 1, done: false }; IMGS.set(el, st); el.__dec = loadPic(u).then(im => { st.img = im; const isSvg = /svg/.test(u.slice(0, 40)) || /\.svg(\?|$)/.test(u) || (u.startsWith('blob:') && /svg/.test(w.__blobs.get(u)?.type || '')); st.w = im.width; st.h = im.height; if (isSvg) { const m = svgSize(u); if (m) { st.k = im.width / m[0]; st.w = m[0]; st.h = m[1] } } st.done = true; el.dispatchEvent(new w.Event('load')); }, e => { st.done = true; IMGS.delete(el); errors.push('image: ' + u.slice(0, 120) + ' ' + e.message); el.dispatchEvent(new w.Event('error')) }) };
    const sizes = new Map(); function svgSize(u) { if (sizes.has(u)) return sizes.get(u); let t; if (u.startsWith('data:')) { const m = u.match(/^data:([^,]*),(.*)$/s); t = /base64/.test(m[1]) ? Buffer.from(m[2], 'base64').toString() : decodeURIComponent(m[2]) } else { const p = urlPath(u); if (!p) return null; t = readFileSync(p, 'utf8') } const r = new Resvg(t); const v = [r.width, r.height]; sizes.set(u, v); return v }
    Object.defineProperty(IP, 'src', { get() { return S.get.call(this) }, set(v) { S.set.call(this, v); go(this, String(v)) }, configurable: true });
    Object.defineProperty(IP, 'complete', { get() { const s = IMGS.get(this); return !s || s.done } }); for (const [a, b] of [['naturalWidth', 'w'], ['naturalHeight', 'h'], ['width', 'w'], ['height', 'h']]) { const D = Object.getOwnPropertyDescriptor(IP, a); Object.defineProperty(IP, a, { get() { return IMGS.get(this)?.[b] || 0 }, set(v) { if (D && D.set) D.set.call(this, v) }, configurable: true }) }
    IP.decode = function () { return (this.__dec || Promise.resolve()) };
    w.AudioContext = w.webkitAudioContext = Audio2; w.Audio = class { play() { return Promise.resolve() } pause() {} addEventListener() {} removeEventListener() {} };
    w.matchMedia = q => { let m = false; const g = (k, f) => { const x = q.match(new RegExp(`${k}:\\s*([\\d.]+)px`)); return !x || f(+x[1]) }; m = /reduce/.test(q) ? false : g('max-width', v => W <= v) && g('min-width', v => W >= v) && g('max-height', v => H <= v) && g('min-height', v => H >= v) && !(/portrait/.test(q) && W > H) && !(/landscape/.test(q) && W <= H) && !/hover: ?hover|pointer: ?fine/.test(q); return { matches: m, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } };
    w.speechSynthesis = { getVoices: () => [], speak() {}, cancel() {}, addEventListener() {} }; w.SpeechSynthesisUtterance = class {}; w.fetch = () => Promise.reject(new Error('offline')); w.ResizeObserver = class { constructor(f) { this.f = f; this.m = new Map(); ROS.add(this) } observe(e) { this.m.set(e, '') } unobserve(e) { this.m.delete(e) } disconnect() { this.m.clear(); ROS.delete(this) } }; w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    w.Element.prototype.setPointerCapture = function () {}; w.Element.prototype.releasePointerCapture = function () {}; w.Element.prototype.hasPointerCapture = () => false; w.Element.prototype.scrollIntoView = function () {}; w.Element.prototype.scrollTo = function () {};
    w.Element.prototype.animate = function (k, o) { const a = { onfinish: null, cancel() {}, pause() {}, play() {}, finish() {}, playState: 'running', addEventListener(t, f) { if (t === 'finish') a.onfinish = f } }; a.finished = new Promise(ok => w.setTimeout(() => { a.onfinish && a.onfinish({}); ok(a) }, typeof o === 'number' ? o : ((o && o.duration) || 0) * Math.min(3, (o && o.iterations) || 1) + ((o && o.delay) || 0))); return a }; w.Element.prototype.getAnimations = () => [];
    w.Element.prototype.getBoundingClientRect = function () { return rectOf(this) }; w.Element.prototype.getClientRects = function () { return [rectOf(this)] };
    const HP = w.HTMLElement.prototype; for (const [k, f] of [['offsetWidth', r => r.width], ['offsetHeight', r => r.height]]) Object.defineProperty(HP, k, { get() { return Math.round(f(rectOf(this))) } }); for (const [k, f] of [['clientWidth', r => r.width], ['clientHeight', r => r.height], ['scrollWidth', r => r.width], ['scrollHeight', r => r.height]]) Object.defineProperty(w.Element.prototype, k, { get() { return Math.round(f(rectOf(this))) } });
    Object.defineProperty(HP, 'offsetLeft', { get() { const p = this.offsetParent; return Math.round(rectOf(this).left - (p ? rectOf(p).left : 0)) } }); Object.defineProperty(HP, 'offsetTop', { get() { const p = this.offsetParent; return Math.round(rectOf(this).top - (p ? rectOf(p).top : 0)) } });
    Object.defineProperty(HP, 'offsetParent', { get() { return this.closest('[hidden]') ? null : this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null } });
    w.document.elementFromPoint = (x, y) => { layout(true); let best = null; for (const e of doc.querySelectorAll('body, body *')) { if (e.id === 'fx' || e.closest('[hidden]')) continue; const r = rects[RID.get(e)]; if (!r || x < r[0] || y < r[1] || x > r[0] + r[2] || y > r[1] + r[3]) continue; let pe = ''; for (let p = e; p && !pe; p = p.parentElement) { const v = w.getComputedStyle(p).pointerEvents; if (v && v !== 'auto') pe = v; else if (p === e && v === 'auto' && e.style.pointerEvents === 'auto') pe = 'auto' } if (pe === 'none') continue; best = e } return best };
    w.document.elementsFromPoint = (x, y) => { const b = w.document.elementFromPoint(x, y); const o = []; for (let p = b; p; p = p.parentElement) o.push(p); return o };
    w.innerWidth = W; w.innerHeight = H; w.devicePixelRatio = +opt('dpr', 1.5); Object.defineProperty(w.document, 'fonts', { value: { ready: Promise.resolve(), load: () => Promise.resolve([]), check: () => true, addEventListener() {} } });
    if (!w.PointerEvent) w.PointerEvent = class extends w.MouseEvent { constructor(t, o = {}) { super(t, o); this.pointerId = o.pointerId ?? 1; this.pointerType = o.pointerType || 'touch'; this.isPrimary = o.isPrimary ?? true; this.pressure = .5 } };
    if (w.SVGElement) { w.SVGElement.prototype.getBBox = () => ({ x: 0, y: 0, width: 100, height: 100 }) }
    w.addEventListener('error', e => errors.push('uncaught: ' + (e.error && e.error.stack || e.message).slice(0, 700))); w.addEventListener('unhandledrejection', e => { const m = String(e.reason && e.reason.stack || e.reason); if (!/offline/.test(m)) errors.push('rejection: ' + m.slice(0, 500)) });
  } });
{ const s = Object.getOwnPropertySymbols(doc).find(s => /impl/.test(String(s))); impl = doc[s] }
const tick = () => new Promise(r => setImmediate(r));
let fno = 0;
async function frame() { now += 1000 / 60; for (let n = 0; n < 200; n++) { let due = null, id; for (const [i, t] of timers) if (t.t <= now && (!due || t.t < due.t)) { due = t; id = i } if (!due) break; if (due.every) due.t += due.every; else timers.delete(id); try { due.f(...due.a) } catch (e) { errors.push('timer: ' + e.stack.slice(0, 600)) } }
  if (++fno % 6 === 0) checkSizes(); const q = rafs; rafs = new Map(); for (const f of q.values()) try { f(now) } catch (e) { errors.push('raf: ' + e.stack.slice(0, 600)) } await tick() }
const step = async (n = 1) => { for (let i = 0; i < n; i++) await frame() };
const until = async (f, n = 4000) => { for (let i = 0; i < n; i++) { if (f()) return true; await frame(); await new Promise(r => setTimeout(r, 1)) } return false };
await until(() => win.WiggleBox && doc.querySelectorAll('.tile').length);
const files = [];
const target = (x, y) => doc.elementFromPoint(x, y) || doc.body;
const ev = (el, t, x, y, id) => el.dispatchEvent(new win.PointerEvent(t, { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, pointerId: id, buttons: t === 'pointerup' ? 0 : 1 }));
const mid = s => { const el = typeof s === 'string' ? doc.querySelector(s) : s; if (!el) throw new Error('no element ' + s); layout(true); const r = rectOf(el); return [r.left + r.width / 2, r.top + r.height / 2, el] };
const api = { win, doc, W, H, step, until, errors, get debug() { return win.WiggleBox.games[key]?._debug },
  /** tap page point (px), or a CSS selector */
  async tap(a, b, id = 1) { let x = a, y = b, el; if (typeof a !== 'number') [x, y, el] = mid(a); el = el || target(x, y); ev(el, 'pointerdown', x, y, id); await step(3); ev(el, 'pointerup', x, y, id); el.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y })); await step(2) },
  /** drag along points [[x,y],...] over n frames; hold:true leaves the finger down (then api.up(id)) */
  async drag(pts, { frames = 24, id = 1, hold = false } = {}) { const el = target(...pts[0]); ev(el, 'pointerdown', ...pts[0], id); await step(2); const seg = pts.length - 1, per = Math.max(1, Math.round(frames / seg)); for (let s = 0; s < seg; s++) for (let i = 1; i <= per; i++) { const k = i / per; ev(el, 'pointermove', pts[s][0] + (pts[s + 1][0] - pts[s][0]) * k, pts[s][1] + (pts[s + 1][1] - pts[s][1]) * k, id); await step(1) } api._h = api._h || {}; api._h[id] = [el, ...pts.at(-1)]; if (!hold) await api.up(id) },
  async up(id = 1) { const h = api._h[id]; if (h) { ev(h[0], 'pointerup', h[1], h[2], id); h[0].dispatchEvent(new win.MouseEvent('click', { bubbles: true, clientX: h[1], clientY: h[2] })); delete api._h[id] } await step(2) },
  /** drawing + game code per frame in ms, page layout left out (software drawing: compare games, not devices) */
  async perf(n = 90) { const a0 = askMs, t = performance.now(); await step(n); for (const c of doc.querySelectorAll('#stage canvas')) if (c.width > 1) c.getContext('2d').getImageData(0, 0, 1, 1); return +((performance.now() - t - (askMs - a0)) / n).toFixed(1) },
  rect: s => { layout(true); const r = rectOf(typeof s === 'string' ? doc.querySelector(s) : s); return r },
  async shot(n = '') { const f = join(OUT, NAME + (n ? '-' + n : '') + '.jpg'); ask({ cmd: 'png', html: serialize(true), out: f, scale: +opt('scale', 1) }); files.push(f); return f } };
if (age) win.eval('players.setGuestAge(' + (+age) + ')');
if (key !== 'home') { win.WiggleBox.ready = null; win.eval(`open(${JSON.stringify(key)})`); if (!await until(() => win.WiggleBox.ready === key || /Oops/.test(doc.querySelector('#stage').textContent))) errors.push('game never became ready') }
await step(FR);
try { if (opt('play')) await (await import(pathToFileURL(resolve(opt('play'))).href)).default(api); else await api.shot() } catch (e) { errors.push('play script: ' + e.stack) }
for (const f of files) console.log(f);
if (errors.length) console.log('ERRORS (' + errors.length + '):\n' + [...new Set(errors)].slice(0, 12).join('\n'));
writeSync(fi, ''); py.kill(); rmSync(TMP, { recursive: true, force: true }); process.exit(errors.length ? 1 : 0);
