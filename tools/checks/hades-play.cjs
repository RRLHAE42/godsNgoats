// Plays Hades' final level through with the game's own code (headless.cjs): node tools/checks/hades-play.cjs [modes]
// modes: normal | nowalls (never pushes a wall: carrots only from Cerberus' herd) | late (lets Cerberus take goats first, then feeds him)
// REAL=thumb drives the on-screen arrows (v2/pad.js) frame by frame; otherwise GNG.setStick and the game's step(). SEEDS=n (default 5).
// MAPS=0,1,2 picks maps (1 and 2 are Medium and Hard, held off the menu: they load with ?held=1). GARDEN=1: only check that the bot
// reaches every garden goat (for the held maps, whose palace halves will change).
// It prints, per map and mode, whether every goat got home, and the clock left at the end.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const bot = ({ lv, mode, limit, seed, real }, g0) => {
  let s = seed; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const clock0 = LEVELS[lv].time; if (limit) LEVELS[lv].time = limit; GAME.go(lv); GAME.skip(); window.levelPaused = !real; let down = false;
  const G = GAME, W = G.W, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], ti = o => (o.y | 0) * W + (o.x | 0), TR = G.treats; let t = 0, stall = 0, maxStall = 0, pushT = 0, bad = new Set(), log = [], fed = 0, waited = 0;
  const herd = () => G.flock.length, Lv = LEVELS[lv];
  const ring = i => { const c = G.cerb; if (!c || G.cakeHeld || c.sleepT > 0 || c.eatT > 0 || c.wakeT >= 0) return false; return Math.hypot(i % W + .5 - c.x, ((i / W) | 0) + .5 - c.y) < Lv.cerberus.radius + .9; };
  const bfs = (from, ok, avoid) => { const d = new Map([[from, -1]]), q = [from]; for (let k = 0; k < q.length; k++) { const c = q[k]; if (ok(c)) { const p = [c]; let x = c; while (d.get(x) !== -1) { x = d.get(x); p.push(x); } return p.reverse(); } for (const [dx, dy] of dirs) { const n = c + dy * W + dx; if (d.has(n) || G.heroBlocks(G.grid[n]) || (herd() && (G.grid[n] === 'fence' || G.edgeBlocked(c, n) || G.goatStop(n % W, (n / W) | 0))) || (avoid && ring(n))) continue; d.set(n, c); q.push(n); } } return null; };
  const near = ok => bfs(ti(G.hero), ok, herd() > 0) || bfs(ti(G.hero), ok, false);
  const doorX = Math.max(...Lv.map.map(r => r.indexOf('D'))), gardenIds = G.goats.filter(o => o.x > doorX).map(o => o.id), reached = new Set();
  const dt = 1 / 60; let path = null, pushing = null, re = 0, hold = false;
  while (G.state === 'play' && t < 2000) {
    if (--re <= 0 || !path) { re = 20; pushing = null; hold = false; path = null; const g = G.goats, bag = TR ? TR.bag : 99;
      const out = g.filter(o => ['idle', 'scatter', 'fainted'].includes(o.st)), homing = [], cerbHas = G.herd.length;
      const gettable = out.filter(o => o.st !== 'fainted' && (!TR || o.won || bag > 0)), homeT = i => G.grid[i] === 'pen' || G.grid[i] === 'shrine';
      const late = mode === 'late' && t < 50;
      if (homing.length) { path = near(i => homing.some(o => ti(o) === i)) || [ti(G.hero)]; }
      else if (herd() >= 3 || (herd() && !gettable.length) || (herd() && G.clock < 20)) path = near(homeT);
      else if (gettable.length && !late) path = near(i => gettable.some(o => ti(o) === i));
      if (!path && TR && out.some(o => !o.won) && bag === 0 && mode !== 'nowalls') {
        const lit = i => TR.items.has(i) && TR.items.get(i).kind === 'treat';
        const pushAt = i => dirs.some(([dx, dy]) => { const w = i + dy * W + dx; return TR.hidden.has(w) && G.push.has(w) && !bad.has(i + ':' + w); });
        path = near(i => lit(i) || pushAt(i));
        if (path && !lit(path[path.length - 1])) { const e = path[path.length - 1]; const d = dirs.find(([dx, dy]) => { const w = e + dy * W + dx; return TR.hidden.has(w) && G.push.has(w) && !bad.has(e + ':' + w); }); pushing = { d, w: e + d[1] * W + d[0], e }; }
      }
      if (!path && cerbHas && !herd() && (!gettable.length || late)) {   // the boss: get the cake, then walk into him
        if (!G.cakeHeld && G.cake) path = near(i => i === ti(G.cake)); else if (G.cakeHeld) { fed++; path = near(i => i === ti(G.cerb)); }
      }
      if (!path && G.push.plan && !G.push.slides.length) { const pl = G.push.plan(); if (pl && pl.length) { const b = pl[0], q = near(i => i === b.from); if (q) { path = q; pushing = { d: b.d, w: b.wall, e: b.from }; } } }
      if (!path && herd()) path = near(homeT);
      if (!path) { path = [ti(G.hero)]; hold = true; waited += dt * 20; } }
    const h = G.hero, c = ti(h); let k = path.indexOf(c), v = [0, 0];
    if (k < 0) { path = [c]; k = 0; }
    if (pushing && c === pushing.e) { v = pushing.d; pushT += dt; if (pushT > 4) { bad.add(pushing.e + ':' + pushing.w); pushT = 0; re = 0; } }
    else if (!hold) { pushT = 0; const n = path[Math.min(k + 1, path.length - 1)], dx = n % W + .5 - h.x, dy = ((n / W) | 0) + .5 - h.y, m = Math.hypot(dx, dy); if (m > .08) v = [dx / m, dy / m]; }
    if (!real) GNG.setStick(v[0] * .85, v[1] * .85);
    else {   // a thumb on the arrows (v2/pad.js); a tap elsewhere goes on past the stop
      const PAD = g0.win.GNG_PAD, z = g0.zone(), at = PAD.spots.pad || PAD.spots, fire = (tp, x, y) => (z._l[tp] || []).forEach(f => f({ pointerId: 5, clientX: x, clientY: y, preventDefault() {}, stopPropagation() {} })), on = v[0] || v[1];
      if (G.stop) { if (down) { fire('pointerup', at.x, at.y); down = false; } g0.touch('pointerdown', 700, 200); g0.touch('pointerup', 700, 200); }
      else if (on && PAD.mode === 'play') { const X = at.x + v[0] * 60, Y = at.y + v[1] * 60; if (!down) { fire('pointerdown', X, Y); down = true; } else fire('pointermove', X, Y); } else if (down) { fire('pointerup', at.x, at.y); down = false; }
    }
    const hx = h.x, hy = h.y; if (real) g0.frames(1); else G.step(dt); t += dt; for (const o of G.goats) if (o.st === 'follow' || o.st === 'saved') reached.add(o.id);
    if (v[0] || v[1]) { if (Math.hypot(h.x - hx, h.y - hy) < .001 && !G.scene && !G.stop) stall += dt; else stall = 0; maxStall = Math.max(maxStall, stall); }
  }
  // the ending plays on to its card
  let endT = 0; if (G.state === 'end') { window.levelPaused = false; while (G.state === 'end' && endT < 30) { g0.frames(6); endT += .1; if (G.ending && G.ending.ready) G.tap(); } }
  if (process.env.DBG && G.state !== 'won') console.log('NOTWON', lv, mode, seed, G.state, 'hero', G.hero.x.toFixed(1), G.hero.y.toFixed(1), 'bag', TR && TR.bag, 'cerb', G.cerb && [G.cerb.x.toFixed(1), G.cerb.y.toFixed(1), G.cerb.mode], 'herd', G.herd.length, G.goats.map(o => o.st + (o.won ? '!' : '') + '@' + o.x.toFixed(1) + ',' + o.y.toFixed(1)).join(' '));
  GNG.releaseStick(); window.levelPaused = false; const gs = G.goats; LEVELS[lv].time = clock0;
  return { map: LEVELS[lv].difficulty, mode, seed, secs: Math.round(t), left: Math.round(G.clock), clock: limit || clock0, home: gs.filter(o => o.st === 'saved').length, goal: G.goal, state: G.state, stall: +maxStall.toFixed(1), fedAt: fed ? 'yes' : 'no', garden: [...reached].filter(i => gardenIds.includes(i)).length + '/' + gardenIds.length, hidden: TR ? TR.hidden.size : null };
};
if (!isMainThread) { const { load } = require('./headless.cjs'); const out = []; for (const j of workerData) { const g = load(j.real ? { level: 'hades-final', touch: true, dpr: 1, store: { gngPad: 'arrows-left' }, query: j.lv ? '?held=1' : '' } : { level: 'hades-final', touch: true, dpr: 1, query: j.lv ? '?held=1' : '' }); global.GAME = g.GAME; global.GNG = g.GNG; global.LEVELS = g.win.LEVELS; global.window = g.win; out.push(bot(j, g)); } parentPort.postMessage(out); }
else {
  const jobs = [], modes = (process.argv[2] || 'normal,nowalls,late').split(','), seeds = Array.from({ length: +(process.env.SEEDS || 5) }, (_, i) => 11 + i * 211), lvs = (process.env.MAPS || '0').split(',').map(Number);
  for (const lv of lvs) for (const mode of modes) for (const seed of seeds) jobs.push({ lv, mode, seed, limit: +(process.env.LIMIT || 0), real: process.env.REAL });
  const N = 3, all = []; let left = N; for (let k = 0; k < N; k++) new Worker(__filename, { workerData: jobs.filter((_, i) => i % N === k) }).on('message', r => { all.push(...r); if (!--left) report(all); });
  const report = a => { let bad = 0; for (const m of modes) { const r = a.filter(x => x.mode === m), won = r.filter(x => x.home >= x.goal); if (won.length < r.length) bad++;
    console.log(`${r[0].map.padEnd(7)}${m.padEnd(9)} all home ${won.length}/${r.length}  play secs ${r.map(x => x.secs).join(' ')}  clock left ${r.map(x => x.left).join(' ')} of ${r[0].clock}  stall ${Math.max(...r.map(x => x.stall))}  fed ${r.map(x => x.fedAt).join(' ')}  garden goats reached ${r.map(x => x.garden).join(' ')}`); }
    console.log(bad ? bad + ' rows fell short' : 'every round finished'); };
}
