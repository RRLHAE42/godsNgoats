// Plays a pack level without a browser: loads its real files, steers with the thumb-stick hook, and reports.
//   node tools/packs/sim.mjs <god>-v2 [runs]    (the player: gets what the pen waits for, gathers goats, brings them home)
import fs from "fs"; import path from "path"; import vm from "vm"; import { fileURLToPath } from "url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export function load(dir) {
  const noop = () => {}, grad = { addColorStop: noop };
  const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === "measureText" ? t => ({ width: String(t).length * 7 }) : /Gradient/.test(String(k)) ? () => grad : k === "getTransform" ? () => ({ a: 1, d: 1, b: 0, c: 0, e: 0, f: 0 }) : k === "createImageData" ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : noop, set: (o, k, v) => { o[k] = v; return true; } });
  const mk = (id, deep) => { const cls = new Set(); return { id, parentNode: deep === true ? null : mk(id + "^", true), style: {}, dataset: {}, classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c), toggle: (c, f) => (f ?? !cls.has(c)) ? (cls.add(c), true) : (cls.delete(c), false) }, addEventListener: noop, append: noop, before: noop, after: noop, prepend: noop, setAttribute: noop, getContext: () => ctx, getBoundingClientRect: () => ({ left: 0, top: 0, width: 844, height: 390 }), querySelector: () => null, querySelectorAll: () => [], clientWidth: 1000, offsetTop: 0, offsetLeft: 0, width: 0, height: 0, textContent: "", hidden: false }; };
  const els = {}, w = { innerWidth: 1000, innerHeight: 560, devicePixelRatio: 1, console, Math, Date, process, performance: { now: () => 0 }, requestAnimationFrame: noop, setTimeout: noop, addEventListener: noop, scrollTo: noop, matchMedia: () => ({ matches: false, addEventListener: noop }), location: { search: "", pathname: "/x/" }, screen: {}, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop }, URLSearchParams, Event: function () {}, Uint8ClampedArray, Float32Array, Image: class { constructor() { this.width = 100; this.height = 100; } set src(s) { this._s = s; (w.IMGS ??= new Set()).add(s); } get src() { return this._s; } } };
  w.document = { getElementById: i => els[i] ??= mk(i), createElement: mk, querySelector: () => null, querySelectorAll: () => [], body: mk("body"), head: mk("head"), documentElement: mk("html"), addEventListener: noop }; w.window = w;
  vm.createContext(w); const html = fs.readFileSync(`${ROOT}/${dir}/index.html`, "utf8");
  for (const m of html.matchAll(/<script src="([^"]+)"/g)) { if (/nav\.js|pad\.js/.test(m[1])) continue; vm.runInContext(fs.readFileSync(path.resolve(ROOT, dir, m[1]), "utf8"), w, { filename: m[1] }); }
  return w;
}
export function play(dir, lvl, o = {}) {
  const w = load(dir), G = w.GAME, S = w.GNG, E = w.GNGV2, GOD = w.GOD, K = GOD.K; G.go(lvl); G.skip(); const T0 = G.clock, W = G.W, dt = 1 / 30;
  let path_ = null, goal = null, repath = 0, stuck = 0, lx = 0, ly = 0, openAt = K.locked() ? null : 0, trace = [], maxStuck = 0, stops = 0; const said = []; const avoid = new Map();
  const bfs = (tests, herd) => { const s = E.idx(G.hero.x, G.hero.y), prev = new Map([[s, -1]]), q = [s]; for (let k = 0; k < q.length; k++) { const c = q[k]; if (tests.has(c)) { const p = []; for (let i = c; i !== -1; i = prev.get(i)) p.push(i); return p.reverse(); } const cx = c % W, cy = (c / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (cy + b) * W + cx + a, t = G.grid[n]; if (prev.has(n) || t === undefined || G.heroBlocks(t) || (herd && G.goatBlocks(t) && !(GOD.eats || []).includes(t)) || (avoid.get(n) || 0) > E.time) continue; prev.set(n, c); q.push(n); } } return null; };
  const tileOf = p => ((p.y | 0) * W + (p.x | 0));
  const near = p => { const o = new Set([tileOf(p)]); if (p.p && p.p.solid) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o.add(tileOf(p) + a + b * W); return o; };
  let f = 0;
  for (; f < 30 * 400 && G.state === "play"; f++) {
    if ((repath -= dt) <= 0 || !path_) {
      repath = .5; path_ = null; const todo = GOD.todo(), locked = K.locked(); let tgt = null, herd = false; if (!locked && openAt === null) openAt = T0 - G.clock;
      if (todo && todo.length) { const u = new Set(); todo.forEach(p => near(p).forEach(i => u.add(i))); path_ = todo.herd ? bfs(u, true) || bfs(u) : bfs(u); }
      if (!path_ && !(o.wait && locked)) {
        const loose = G.goats.filter(g => ["idle", "scatter", "fainted", "led"].includes(g.st) && E.tileAt(g.x, g.y) !== "pen"), n = G.flock.length;
        const homes = new Set(); if (!locked) for (let i = 0; i < G.grid.length; i++) if (G.grid[i] === "shrine" || G.grid[i] === "pen") homes.add(i);
        const toGoat = loose.length ? bfs(new Set(loose.map(tileOf)), n > 0) || (n ? null : bfs(new Set(loose.map(tileOf)))) : null, toHome = n && homes.size ? bfs(homes, true) : null;
        if (toHome && (n >= 3 || !toGoat || toHome.length < toGoat.length || G.clock < 40)) path_ = toHome; else path_ = toGoat || toHome;
      }
    }
    let dx = 0, dy = 0; if (path_ && path_.length) { const h = E.idx(G.hero.x, G.hero.y); let k = path_.indexOf(h); if (k < 0) { path_ = null; } else { const n = path_[Math.min(k + 1, path_.length - 1)]; dx = n % W + .5 - G.hero.x; dy = ((n / W) | 0) + .5 - G.hero.y; const m = Math.hypot(dx, dy) || 1; if (k === path_.length - 1 && m < .1) { dx = dy = 0; } else { dx = dx / m * .85; dy = dy / m * .85; } } }
    if (E.TUNE.accel < 0) { dx = -dx; dy = -dy; }   // a mirror flipped the steering, and a person would notice
    if (dx || dy) S.setStick(dx, dy); else S.releaseStick();
    G.step(dt); if (GOD.meet) { const m = GOD.meet(); if (m) { stops++; said.push(m.first, m.rule); } }
    if (f % 30 === 0) { const mv = Math.hypot(G.hero.x - lx, G.hero.y - ly); lx = G.hero.x; ly = G.hero.y; if (mv < .12 && (dx || dy)) { stuck++; maxStuck = Math.max(maxStuck, stuck); if (stuck > 2 && path_) { const h = E.idx(G.hero.x, G.hero.y), k = path_.indexOf(h); if (k >= 0 && path_[k + 1] != null) avoid.set(path_[k + 1], E.time + 6); path_ = null; } } else stuck = 0; if (E.phaseId !== trace.at(-1)) trace.push(E.phaseId); }
    if (f % 20 === 0) { GOD.drawTiles(); for (const d of GOD.drawables()) d.d(); GOD.drawOver(); }
    if (o.each) o.each(w, f);
  }
  const st = { saved: 0, dead: 0 }; for (const g of G.goats) st[g.st === "saved" ? "saved" : g.st === "dead" ? "dead" : "left"] = (st[g.st === "saved" ? "saved" : g.st === "dead" ? "dead" : "left"] || 0) + 1;
  return { lvl, saved: st.saved, dead: st.dead, left: st.left || 0, total: G.goats.length, openAt: openAt === null ? null : Math.round(openAt), used: Math.round(T0 - G.clock), of: T0, stop: stops, halves: trace.length, maxStuck, got: K.got, seen: [...G.seen, ...said], imgs: [...(w.IMGS || [])] };
}
export function check(dir, runs = 3) {
  const out = [], bad = []; const lines = Object.keys(load(dir).SPEECH.lines), seen = new Set();
  for (let l = 0; l < 3; l++) { const rs = []; for (let r = 0; r < runs; r++) { const x = play(dir, l); rs.push(x); x.seen.forEach(s => seen.add(s)); for (const i of x.imgs) { const f = path.resolve(ROOT, dir, i); if (!fs.existsSync(f)) bad.push("missing picture " + i); } }
    const avg = k => rs.reduce((a, b) => a + b[k], 0) / runs, share = avg("saved") / avg("total"); out.push(`${"EMH"[l]} saved ${avg("saved").toFixed(1)}/${avg("total").toFixed(1)} lost ${avg("dead").toFixed(1)} open@${rs.map(r => r.openAt).join(",")} used ${Math.round(avg("used"))}/${rs[0].of} stop ${rs.filter(r => r.stop).length}/${runs} halves ${Math.round(avg("halves"))} stuck ${Math.max(...rs.map(r => r.maxStuck))}`);
    if (share < [.6, .5, .4][l]) bad.push(`${"EMH"[l]}: only ${Math.round(share * 100)}% home`); if (rs.some(r => r.openAt === null)) bad.push(`${"EMH"[l]}: pen never opened in ${rs.filter(r => r.openAt === null).length}`); if (rs.every(r => !r.stop)) bad.push(`${"EMH"[l]}: never met the one stop`); if (Math.max(...rs.map(r => r.maxStuck)) > 6) bad.push(`${"EMH"[l]}: stuck`); }
  const unsaid = lines.filter(k => !seen.has(k) && !["premise", "sniff", "breed", "hello", "run", "end", "shut", "far", "home", "shrine"].includes(k)); if (unsaid.length) bad.push("never said: " + unsaid.join(" "));
  return { dir, out, bad: [...new Set(bad)] };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const runs = +(process.argv.find(a => /^\d+$/.test(a)) || 3); let fail = 0; for (const d of process.argv.slice(2).filter(a => !/^\d+$/.test(a))) { try { const r = check(d, runs); console.log(`${r.bad.length ? "✗" : "✓"} ${d}\n   ${r.out.join("\n   ")}${r.bad.length ? "\n   ! " + r.bad.join("\n   ! ") : ""}`); if (r.bad.length) fail++; } catch (e) { fail++; console.log("✗ " + d + " " + (e.stack || e).split("\n").slice(0, 4).join(" | ")); } } process.exit(fail ? 1 : 0); }
