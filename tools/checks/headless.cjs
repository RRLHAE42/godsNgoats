// Runs a level's real code in Node with real canvas drawing (no browser): the page's own scripts, a small stand-in for the page.
// load({ w, h, touch, level, query, store }) -> { win, GAME, GNG, frames(n), shot(file), touch(type, x, y) }
const fs = require('fs'), path = require('path'), vm = require('vm');
const { createCanvas, Image, Path2D } = require(process.env.CANVAS || '/opt/node-tools/node_modules/@napi-rs/canvas');
const root = path.resolve(__dirname, '../..');
exports.load = ({ w = 844, h = 390, touch = true, level = 'persephone', query = '', store = {}, dpr = 2 } = {}) => {
  const els = {}, L = {}, on = (o, t, f) => ((o[t] = o[t] || []).push(f)), canvas = createCanvas(w, h);
  const el = id => { const cls = new Set(), ls = {}; const e = { id, style: {}, dataset: {}, hidden: false, textContent: '', src: '', clientWidth: w, offsetTop: 0, offsetLeft: 0, parentNode: { classList: { toggle() {} } }, _l: ls,
    classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c), toggle: (c, v) => { v = v === undefined ? !cls.has(c) : v; v ? cls.add(c) : cls.delete(c); return v; } },
    addEventListener: (t, f) => on(ls, t, f), append() {}, prepend() {}, before() {}, after() {}, setAttribute() {}, querySelector(q) { return kids[q] || (kids[q] = el(q)); }, querySelectorAll: () => [], setPointerCapture() {}, get firstChild() { return kids.first || (kids.first = el('first')); }, clientHeight: h, getBoundingClientRect: () => ({ left: 0, top: 0, width: w, height: h }) }, kids = {}; return e; };
  // a drawing surface the game makes for itself (terrain/floors.js): real, and it takes the game's Image objects too
  const surface = () => { const c = createCanvas(8, 8), x = c.getContext('2d'), d = x.drawImage.bind(x); x.drawImage = (im, ...a) => d(im && im.im ? im.im : im, ...a); c.getContext = () => x; return c; };
  const cv = el('game'); cv.getContext = () => canvas.getContext('2d'); Object.defineProperty(cv, 'width', { get: () => canvas.width, set: v => { canvas.width = v; } }); Object.defineProperty(cv, 'height', { get: () => canvas.height, set: v => { canvas.height = v; } });
  cv.getBoundingClientRect = () => ({ left: 0, top: 0, width: parseFloat(cv.style.width) || w, height: parseFloat(cv.style.height) || h }); els.game = cv;
  let raf = [], now = 0; const made = []; const errors = [], missing = [];
  class Img { constructor() { this.im = null; } set src(v) { this._s = v; const f = path.join(root, level, v.split('?')[0]); try { const b = fs.readFileSync(f), im = new Image(); im.src = b; this.im = im; Object.setPrototypeOf(im, Img2.prototype); setImmediate(() => { this.width = im.width; this.height = im.height; this.onload && this.onload(); }); } catch (e) { missing.push(v); } } get src() { return this._s; } } class Img2 extends Image {}
  const win = { console, Math: Object.create(Math, Object.getOwnPropertyDescriptors(Math)), JSON, Date, setTimeout: () => 0, clearTimeout() {}, innerWidth: w, innerHeight: h, devicePixelRatio: dpr, performance: { now: () => now }, location: { search: query, href: '', pathname: '/' }, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: {}, screen: {}, Image: Img, Path2D, matchMedia: q => ({ matches: /coarse/.test(q) ? touch : false, addEventListener() {} }), addEventListener: (t, f) => on(L, t, f), removeEventListener() {}, dispatchEvent() {}, requestAnimationFrame: f => { raf.push(f); }, getComputedStyle: () => ({}), scrollTo() {},
    document: { getElementById: id => id === 'nav' || id === 'navOpen' ? null : els[id] || (els[id] = el(id)), querySelector: () => null, querySelectorAll: () => [], createElement: t => { const e = t === 'canvas' ? surface() : el('x'); made.push(e); return e; }, head: el('head'), body: el('body'), documentElement: el('html'), addEventListener() {} } };
  win.window = win.self = win; vm.createContext(win);
  const scripts = [...fs.readFileSync(path.join(root, level, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !/nav\.js$/.test(f));
  for (const f of scripts) { const p = path.join(root, level, f); if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), win, { filename: f }); }
  // the page's canvas takes the game's Image objects: hand napi the real picture
  const c2 = canvas.getContext('2d'), di = c2.drawImage.bind(c2); c2.drawImage = (im, ...a) => di(im && im.im ? im.im : im, ...a);
  let drawn = 0; const flush = () => { if (canvas.width * canvas.height < 9e5) canvas.toBuffer("image/png"); };   // this canvas keeps every drawing order in memory until someone looks at the picture
  const frames = (n, dt = 1000 / 60) => { for (let i = 0; i < n; i++) { now += dt; const q = raf; raf = []; try { q.forEach(f => f(now)); } catch (e) { errors.push(e); throw e; } if (++drawn % 60 === 0) flush(); } };
  return { win, GAME: win.GAME, GNG: win.GNG, frames, errors, missing, canvas, els, zone: () => { const p = made.find(e => e.id === 'pad'); return p && p.querySelector('.zone'); },   // zone: where thumbs land on the arrows or joystick (v2/pad.js)
    ready: () => new Promise(r => setTimeout(r, 60)), key: (t, k, shiftKey) => (L[t] || []).forEach(f => f({ key: k, shiftKey, preventDefault() {}, repeat: false })),
    touch: (t, x, y, id = 1) => cv._l[t] && (() => { let stop = false; for (const f of cv._l[t]) { if (stop) break; f({ clientX: x, clientY: y, pointerId: id, pointerType: touch ? 'touch' : 'mouse', stopImmediatePropagation() { stop = true; }, preventDefault() {} }); } })(), shot: f => fs.writeFileSync(f, canvas.toBuffer('image/png')) };
};
