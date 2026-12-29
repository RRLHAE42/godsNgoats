// Plays Persephone with treats through on every map, fast, with the game's own code (headless.cjs). node tools/checks/treats-play.cjs [modes]
// modes: normal (open treats and walls) | nowalls (never pushes a wall) | wasted (every treat found is thrown away until all walls are empty)
//   | shuffle, shuffle-lose2 (60 random bumps first) | lose2 (two goats lost at the start) | lose1left (all but one lost, once it is won)
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const bot = ({ lv, mode, limit, seed, real }, g0) => {
  let hold = false, s = seed; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const clock0 = LEVELS[lv].time; LEVELS[lv].time = limit; GAME.go(lv); GAME.skip(); window.levelPaused = !real; let down = false, lastKeys = ''; let killed = false;
  const G = GAME, W = G.W, H = G.H, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], ti = o => (o.y | 0) * W + (o.x | 0), TR = G.treats; let plans = 0, t = 0, stall = 0, last = 0, maxStall = 0, log = [], pushT = 0, wastes = 0, bad = new Set(), target = null, power = [], toHer = false;
  const herd = () => G.flock.length;
  const ring = i => { if (!G.sirens.length || !herd()) return false; if (TR && TR.has('narcissus') ) return false; return G.sirens.some(s => s !== G.spellOn && Math.hypot(i % W + .5 - s.x, ((i / W) | 0) + .5 - s.y) < LEVELS[lv].siren.radius + .7); };
  const bfs = (from, ok, avoid) => { const d = new Map([[from, -1]]), q = [from]; for (let k = 0; k < q.length; k++) { const c = q[k]; if (ok(c)) { const p = [c]; let x = c; while (d.get(x) !== -1) { x = d.get(x); p.push(x); } return p.reverse(); } for (const [dx, dy] of dirs) { const n = c + dy * W + dx; if (d.has(n) || G.heroBlocks(G.grid[n]) || (herd() && G.grid[n] === 'fence') || (avoid && ring(n)) || (herd() && G.poms.some(p => n === p.i || n === p.i + 1 || n === p.i - 1 || n === p.i + W || n === p.i - W)) || (toHer && G.grid[n] === 'shrine')) continue; d.set(n, c); q.push(n); } } return null; };
  const near = ok => bfs(ti(G.hero), ok, true);
  // "shuffle": before he starts, the shepherd bumps walls at random from wherever he can get to
  let mixed = 0, kept = null; if (/^shuffle/.test(mode)) { const P = G.push, h = G.hero; for (let k = 0; k < 60; k++) { const R = new Set([ti(h)]), q = [ti(h)]; while (q.length) { const c = q.pop(); for (const [dx, dy] of dirs) { const n = c + dy * W + dx; if (!R.has(n) && !G.heroBlocks(G.grid[n]) && G.grid[n] !== 'pond') { R.add(n); q.push(n); } } }
    const o = []; for (const w of P.list()) for (const d of dirs) { const f = w - d[0] - d[1] * W; if (R.has(f)) o.push([w, d, f]); } const [w, d, f] = o[(Math.random() * o.length) | 0]; h.x = f % W + .5; h.y = ((f / W) | 0) + .5; if (P.tryBump(w, d[0], d[1]) === 'moved') mixed++; P.settle(); if (G.grid[f] === 'wall') { h.x = w % W + .5; h.y = ((w / W) | 0) + .5; } G.endHop(); for (const o of G.goats) if (o.shove) { o.x = o.shove.x; o.y = o.shove.y; o.shove = null; } } }
  const dt = 1 / 60; let path = null, pushing = null, re = 0;
  while (G.state === 'play' && t < limit) {
    if (mode === 'wasted' && TR) { if (TR.hidden.size && TR.bag) { wastes += TR.bag; TR.bag = 0; } }
    if (!killed && /lose/.test(mode) && G.goats.some(o => o.won)) { killed = true; const v = G.goats.filter(o => o.won)[0], k = /lose2/.test(mode) ? 2 : G.goats.length - 1; G.goats.filter(o => o !== v).slice(0, k).forEach(o => G.kill(o)); }
    if (--re <= 0 || !path) { re = 20; pushing = null; const g = G.goats, bag = TR ? TR.bag : 99, out = g.filter(o => !['saved', 'dead', 'follow'].includes(o.st));
      const goal = new Set(); const homeT = i => G.grid[i] === 'pen' || G.grid[i] === 'shrine';
      const gettable = out.filter(o => o.st !== 'fainted' && (!TR || o.won || bag > 0)); path = null; toHer = false; hold = false;
      const short = G.shortBy(), her = G.per && !G.per.gone && !G.per.scene;
      if (short && her && herd() && !gettable.length) { toHer = true; path = G.dist(G.hero, G.per) < 1 ? [ti(G.hero)] : near(i => i === ti(G.per)) || near(i => Math.hypot(i % W + .5 - G.per.x, (i / W | 0) + .5 - G.per.y) < 1.6); if (!path) toHer = false; else if (path.length < 2) hold = true; }
      if (!path && short && !herd() && !out.length && G.homeCount()) { if (G.visit && G.visit.drop) path = near(i => G.grid[i] === 'floor'); else { path = near(i => G.grid[i] === 'pen'); if (G.visit && !G.visit.drop) { hold = true; path = [ti(G.hero)]; } } }
      if (!path && short && herd() && G.goats.some(o => o.out) && G.visit && G.flock.length < Math.min(3, G.flock.length + G.homeCount())) { hold = true; path = [ti(G.hero)]; }
      const wantTreat = TR && out.some(o => !o.won) && (bag === 0 || mode === 'wasted' && TR.hidden.size);
      if (!path && (herd() >= 3 || (herd() && !out.length) || (herd() && G.clock < 25)) && !(short && !her && !out.length && G.clock > 40)) path = near(homeT);
      if (!path && gettable.length && !(mode === 'wasted' && TR.hidden.size)) path = near(i => gettable.some(o => ti(o) === i));
      if (!path && wantTreat) {
        const lit = i => TR.items.has(i) && TR.items.get(i).kind === 'treat';
        const pushAt = i => mode !== 'nowalls' && dirs.some(([dx, dy]) => { const w = i + dy * W + dx, to = w + dy * W + dx; return TR.hidden.has(w) && G.push.has(w) && !bad.has(i + ':' + w); });
        path = near(i => lit(i) || pushAt(i));
        if (path && !lit(path[path.length - 1])) { const e = path[path.length - 1]; const d = dirs.find(([dx, dy]) => { const w = e + dy * W + dx, to = w + dy * W + dx; return TR.hidden.has(w) && G.push.has(w) && !bad.has(e + ':' + w); }); pushing = { d, w: e + d[1] * W + d[0], e }; }
      }
      if (!path && !toHer && !pushing && (herd() || out.length || short)) { if (kept && (t - kept.t > 12 || !G.push.has(kept.b.wall))) kept = null; const pl = kept ? [kept.b] : G.push.plan && !G.push.slides.length ? G.push.plan() : null; if (pl && pl.length) { if (!kept) kept = { b: pl[0], t };   /* he goes through with a bump he set out to do: two equally good ones had him walking back and forth */ const b = pl[0], q = near(i => i === b.from); if (q) { path = q; pushing = { d: b.d, w: b.wall, e: b.from }; plans++; } } }   // a wall in the way: bump it clear
      if (!path && TR && [...TR.items.values()].some(o => o.kind !== 'treat')) path = near(i => TR.items.has(i));
      if (!path && herd() && !(short && !her)) path = near(homeT);
      if (!path) path = [ti(G.hero)]; }
    const h = G.hero, c = ti(h); let k = path.indexOf(c), v = [0, 0];
    if (k < 0) { path = null; k = 0; path = [c]; }
    if (pushing && c === pushing.e) { v = pushing.d; pushT += dt; if (pushT > 4) { bad.add(pushing.e + ':' + pushing.w); pushT = 0; re = 0; } }
    else if (hold) v = [0, 0]; else { pushT = 0; const n = path[Math.min(k + 1, path.length - 1)], dx = n % W + .5 - h.x, dy = ((n / W) | 0) + .5 - h.y, m = Math.hypot(dx, dy); if (m > .08) v = [dx / m, dy / m]; }
    if (!real) { GNG.setStick(v[0] * .85, v[1] * .85); if (G.myth) G.tapMyth(); }
    else if (real === 'thumb') {   // a thumb on the arrows (v2/pad.js), slid to the way it wants to go; a tap elsewhere goes on past a stop
      const GNG_PAD = g0.win.GNG_PAD, z = g0.zone(), at = GNG_PAD.spots.pad || GNG_PAD.spots, fire = (t, x, y) => (z._l[t] || []).forEach(f => f({ pointerId: 5, clientX: x, clientY: y, preventDefault() {}, stopPropagation() {} })), on = v[0] || v[1];
      if (G.stop || G.myth) { if (down) { fire('pointerup', at.x, at.y); down = false; } g0.touch('pointerdown', 700, 200); g0.touch('pointerup', 700, 200); }
      else if (on && GNG_PAD.mode === 'play') { const X = at.x + v[0] * 60, Y = at.y + v[1] * 60; if (!down) { fire('pointerdown', X, Y); down = true; } else fire('pointermove', X, Y); } else if (down) { fire('pointerup', at.x, at.y); down = false; }
    } else {   // arrow keys
      if (G.stop || G.myth) g0.key('keydown', ' '); const ks = [Math.abs(v[0]) > .35 ? (v[0] > 0 ? 'ArrowRight' : 'ArrowLeft') : '', Math.abs(v[1]) > .35 ? (v[1] > 0 ? 'ArrowDown' : 'ArrowUp') : ''], j = ks.join(); if (j !== lastKeys) { for (const k of ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp']) if (!ks.includes(k)) g0.key('keyup', k); for (const k of ks) if (k) g0.key('keydown', k); lastKeys = j; }
    }
    const hx = h.x, hy = h.y, u = TR ? TR.stat.used.length : 0; if (real) g0.frames(1); else G.step(dt); t += dt; if (TR && TR.stat.used.length > u) power.push(TR.stat.used[u] + '@' + t.toFixed(0));
    if (v[0] || v[1]) { if (Math.hypot(h.x - hx, h.y - hy) < .001 && !(G.per && G.per.scene)) stall += dt; else stall = 0; maxStall = Math.max(maxStall, stall); }
  }
  if (process.env.DBG && G.state === 'play') console.log('STUCK', lv, mode, seed, 'hero', G.hero.x.toFixed(2), G.hero.y.toFixed(2), 'path', path, 'push', pushing && pushing.w, 'hold', hold, 'bag', TR.bag, 'season', G.season, 'items', [...TR.items], 'visit', JSON.stringify(G.visit), G.goats.map(o => o.st + (o.won ? '!' : '') + '@' + o.x.toFixed(1) + ',' + o.y.toFixed(1)).join(' '), 'siren', G.siren.x, G.siren.y);
  GNG.releaseStick(); window.levelPaused = false; LEVELS[lv].time = clock0; const g = G.goats;
  return { map: LEVELS[lv].difficulty, mode, seed, secs: Math.round(t), clock: clock0, home: g.filter(o => o.st === 'saved').length, goal: G.goal, gone: g.filter(o => o.st === 'dead' && !o.run).length, bones: g.filter(o => o.run).length, born: g.filter(o => o.born).length, of: g.length, left: g.filter(o => !['saved', 'dead'].includes(o.st)).length, stall: +maxStall.toFixed(1), hiddenLeft: TR ? TR.hidden.size : null, regrown: TR ? TR.stat.regrown : null, wastes, plans, mixed, power: power.join(' ') };
};
if (!isMainThread) { const { load } = require('./headless.cjs'); const out = []; for (const j of workerData) { const g = load(j.real === 'keys' ? { touch: false, w: 1280, h: 760, dpr: 1 } : { touch: true, dpr: 1, store: { gngPad: 'arrows-left' } }); global.GAME = g.GAME; global.GNG = g.GNG; global.LEVELS = g.win.LEVELS; global.window = g.win; out.push(bot(j, g)); } parentPort.postMessage(out); }
else {
  const jobs = [], modes = (process.argv[2] || 'normal,nowalls,wasted,lose2,lose1left').split(','), seeds = Array.from({ length: +(process.env.SEEDS || 5) }, (_, i) => 11 + i * 211); for (const lv of [0, 1, 2]) for (const mode of modes) for (const seed of seeds) jobs.push({ lv, mode, seed, limit: 1500, real: process.env.REAL });
  const N = 3, all = []; let left = N; for (let k = 0; k < N; k++) new Worker(__filename, { workerData: jobs.filter((_, i) => i % N === k) }).on('message', r => { all.push(...r); if (!--left) report(all); });
  const report = a => { let bad = 0; for (const lv of ['Easy', 'Medium', 'Hard']) for (const m of modes) { const r = a.filter(x => x.map === lv && x.mode === m), won = r.filter(x => x.home >= x.goal); if (won.length < r.length) bad++;
    console.log(`${lv.padEnd(7)}${m.padEnd(10)} reached the number ${won.length}/${r.length}  secs ${r.map(x => x.secs).join(' ')} (clock ${r[0].clock})  eaten+bones ${r.map(x => x.gone + '+' + x.bones).join(' ')}  born ${r.map(x => x.born).join(' ')}  regrown ${r.map(x => x.regrown).join(' ')}  stall ${Math.max(...r.map(x => x.stall))}  walls mixed ${r.map(x => x.mixed).join(' ')} cleared ${r.map(x => x.plans).join(' ')}  ${r[0].power}`); }
    console.log(bad ? bad + ' rows fell short' : 'every round could be finished'); };
}
