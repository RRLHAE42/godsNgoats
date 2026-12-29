// Plays Hera's palace through with the game's own code (headless.cjs): node tools/checks/hera-play.cjs [modes]
// modes: normal | nowalls (never pushes a wall) | apples (leads goats straight over the apples) | linger (stands about in her house for 45 s first: more rages)
//        | mess (bumps and wanders at random for 40 s first, then has to finish)
// MAPS=0,1,2 picks maps. SEEDS=n (default 4). REAL=thumb drives the on-screen arrows (v2/pad.js) frame by frame; REAL=keys the arrow keys. TIMELIMIT=9999 lifts the clock to look for dead ends.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const bot = ({ lv, mode, limit, seed, real }, g0) => {
  let s = seed; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const clock0 = LEVELS[lv].time; if (limit) LEVELS[lv].time = limit; GAME.go(lv); GAME.skip(); window.levelPaused = !real; let down = false, held = new Set();
  const G = GAME, W = G.W, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], ti = o => (o.y | 0) * W + (o.x | 0), TR = G.treats; let t = 0, stall = 0, maxStall = 0, pushT = 0, bad = new Set(), rages = 0, lastMood = 'calm', maxGold = 0, cured = 0, lastGold = 0, waited = 0;
  const inHouse = i => i % W <= G.palaceEnd, apple = i => mode !== 'apples' && G.apples.has(i);
  const bird = i => { const b = G.bird; return b && (b.warn > 0 || b.scream > 0 || b.next < 2.5) && Math.hypot(i % W + .5 - b.x, ((i / W) | 0) + .5 - b.y) < G.BIRD.REACH + .4; };
  const bfs = (from, ok, herd) => { const d = new Map([[from, -1]]), q = [from]; for (let k = 0; k < q.length; k++) { const c = q[k]; if (ok(c)) { const p = [c]; let x = c; while (d.get(x) !== -1) { x = d.get(x); p.push(x); } return p.reverse(); }
    for (const [dx, dy] of dirs) { const n = c + dy * W + dx; if (d.has(n) || G.heroBlocks(G.grid[n]) || G.push.has(n)) continue; if (herd && (G.goatBlocks(G.grid[n]) || apple(n) || bird(n))) continue; d.set(n, c); q.push(n); } } return null; };
  const near = ok => { const from = ti(G.hero); return (G.flock.length && bfs(from, ok, true)) || (G.flock.length && G.bird && bird(from) === false && G.bird.next < 2.5 && null) || bfs(from, ok, false); };
  const dt = 1 / 60; let path = null, pushing = null, re = 0, hold = false, roam = null;
  while (G.state === 'play' && t < 2000) {
    if (G.mood.k !== lastMood) { if (G.mood.k === 'rage') rages++; lastMood = G.mood.k; }
    const st = G.goats.filter(o => o.st === 'statue'); maxGold = Math.max(maxGold, st.length); if (st.length < lastGold) cured++; lastGold = st.length;
    if (--re <= 0 || !path) { re = 15; pushing = null; hold = false; path = null; const g = G.goats, bag = TR.bag, flock = G.flock.length;
      const out = g.filter(o => o.st === 'idle'), gettable = out.filter(o => o.won || bag > 0), homeT = i => G.grid[i] === 'pen' || G.grid[i] === 'shrine', side = new Set(G.springSide);
      if (mode === 'linger' && t < 45) path = near(i => inHouse(i) && i % W < G.palaceEnd - 3 && ((i / W) | 0) === 3);
      else if (mode === 'mess' && t < 40) { if (!roam || ti(G.hero) === roam || Math.random() < .02) { const c = []; for (let i = 0; i < W * G.H; i++) if (!G.heroBlocks(G.grid[i]) || G.push.has(i)) c.push(i); roam = c[(Math.random() * c.length) | 0]; }
        if (G.push.has(roam)) { path = near(i => dirs.some(([dx, dy]) => i + dy * W + dx === roam)); if (path) { const e = path[path.length - 1]; pushing = { d: dirs.find(([dx, dy]) => e + dy * W + dx === roam), w: roam, e }; } } else path = near(i => i === roam); }
      else {
        const danger = G.mood.k !== 'calm' && inHouse(ti(G.hero));
        if (flock >= 3 || (flock && danger) || (flock && !gettable.length && !(G.water && st.length)) || (flock && G.clock < 25)) path = near(homeT);
        else if (G.water && st.length && (!gettable.length || inHouse(ti(G.hero)))) path = near(i => st.some(o => Math.hypot(i % W + .5 - o.x, ((i / W) | 0) + .5 - o.y) < .9));
        else if (gettable.length) path = near(i => gettable.some(o => ti(o) === i));
        if (!path && out.some(o => !o.won) && bag === 0 && mode !== 'nowalls') {
          const lit = i => TR.items.has(i), pushAt = i => dirs.some(([dx, dy]) => { const w = i + dy * W + dx; return TR.hidden.has(w) && G.push.has(w) && !bad.has(i + ':' + w); });
          path = near(i => lit(i) || pushAt(i));
          if (path && !lit(path[path.length - 1])) { const e = path[path.length - 1], d = dirs.find(([dx, dy]) => { const w = e + dy * W + dx; return TR.hidden.has(w) && G.push.has(w) && !bad.has(e + ':' + w); }); pushing = { d, w: e + d[1] * W + d[0], e }; }
        }
        if (!path && bag === 0 && [...TR.items.keys()].length) path = near(i => TR.items.has(i));
        if (!path && st.length && !G.water) path = near(i => side.has(i));
        if (!path && st.length && G.water) path = near(i => st.some(o => Math.hypot(i % W + .5 - o.x, ((i / W) | 0) + .5 - o.y) < .9));
        if (!path && G.push.plan && !G.push.slides.length) { const pl = G.push.plan(); if (pl && pl.length) { const b = pl[0], q = near(i => i === b.from); if (q) { path = q; pushing = { d: b.d, w: b.wall, e: b.from }; } } }
        if (!path && flock) path = near(homeT);
      }
      if (!path) { path = [ti(G.hero)]; hold = true; waited += .25; } }
    const h = G.hero, c = ti(h); let k = path.indexOf(c), v = [0, 0];
    if (k < 0) { path = [c]; k = 0; re = 0; }
    if (pushing && c === pushing.e) { v = pushing.d; pushT += dt; if (pushT > 3) { bad.add(pushing.e + ':' + pushing.w); pushT = 0; re = 0; roam = null; } }
    else if (!hold) { pushT = 0; const n = path[Math.min(k + 1, path.length - 1)], dx = n % W + .5 - h.x, dy = ((n / W) | 0) + .5 - h.y, m = Math.hypot(dx, dy); if (m > .08) v = [dx / m, dy / m]; }
    if (!real) GNG.setStick(v[0] * .85, v[1] * .85);
    else if (real === 'keys') { const want = new Set(); if (Math.abs(v[0]) > .35) want.add(v[0] > 0 ? 'ArrowRight' : 'ArrowLeft'); if (Math.abs(v[1]) > .35) want.add(v[1] > 0 ? 'ArrowDown' : 'ArrowUp'); if (G.stop) { g0.key('keydown', 'Enter'); g0.key('keyup', 'Enter'); } for (const k of held) if (!want.has(k)) g0.key('keyup', k); for (const k of want) if (!held.has(k)) g0.key('keydown', k); held = want; }
    else {
      const PAD = g0.win.GNG_PAD, z = g0.zone(), at = PAD.spots.pad || PAD.spots, fire = (tp, x, y) => (z._l[tp] || []).forEach(f => f({ pointerId: 5, clientX: x, clientY: y, preventDefault() {}, stopPropagation() {} })), on = v[0] || v[1];
      if (G.stop) { if (down) { fire('pointerup', at.x, at.y); down = false; } g0.touch('pointerdown', 700, 200); g0.touch('pointerup', 700, 200); }
      else if (on && PAD.mode === 'play') { const X = at.x + v[0] * 60, Y = at.y + v[1] * 60; if (!down) { fire('pointerdown', X, Y); down = true; } else fire('pointermove', X, Y); } else if (down) { fire('pointerup', at.x, at.y); down = false; }
    }
    const hx = h.x, hy = h.y; if (real) g0.frames(1); else G.step(dt); t += dt;
    if (v[0] || v[1]) { if (Math.hypot(h.x - hx, h.y - hy) < .001 && !G.stop) stall += dt; else stall = 0; maxStall = Math.max(maxStall, stall); }
  }
  const left = G.clock; let endT = 0; if (G.state === 'end') { window.levelPaused = false; while (G.state === 'end' && endT < 30) { g0.frames(6); endT += .1; if (G.ending && G.ending.ready) G.tap(); } }
  const gs = G.goats; if (process.env.DBG && G.state !== 'won') console.log('NOTWON', lv, mode, seed, G.state, 'hero', h2(G.hero), 'bag', TR.bag, 'water', G.water, gs.map(o => o.st + (o.won ? '!' : '') + h2(o)).join(' '));
  GNG.releaseStick(); window.levelPaused = false; LEVELS[lv].time = clock0;
  return { map: LEVELS[lv].difficulty, mode, seed, secs: Math.round(t), left: Math.round(left), clock: limit || clock0, home: gs.filter(o => o.st === 'saved').length, goal: G.goal, state: G.state, stall: +maxStall.toFixed(1), rages, maxGold, cured, waited: Math.round(waited) };
};
const h2 = o => '@' + o.x.toFixed(1) + ',' + o.y.toFixed(1);
if (!isMainThread) { const { load } = require('./headless.cjs'); const out = []; for (const j of workerData) { const g = load({ level: 'hera-palace', touch: j.real !== 'keys', dpr: 1, store: j.real === 'thumb' ? { gngPad: 'arrows-left' } : {} }); global.GAME = g.GAME; global.GNG = g.GNG; global.LEVELS = g.win.LEVELS; global.window = g.win; out.push(bot(j, g)); } parentPort.postMessage(out); }
else {
  const jobs = [], modes = (process.argv[2] || 'normal').split(','), seeds = Array.from({ length: +(process.env.SEEDS || 4) }, (_, i) => 11 + i * 211), lvs = (process.env.MAPS || '0,1,2').split(',').map(Number);
  for (const lv of lvs) for (const mode of modes) for (const seed of seeds) jobs.push({ lv, mode, seed, limit: +(process.env.TIMELIMIT || 0), real: process.env.REAL });
  const N = Math.min(4, jobs.length), all = []; let left = N; for (let k = 0; k < N; k++) new Worker(__filename, { workerData: jobs.filter((_, i) => i % N === k) }).on('message', r => { all.push(...r); if (!--left) report(all); });
  const report = a => { let bad = 0; for (const lv of lvs) for (const m of modes) { const r = a.filter(x => x.mode === m && x.map === ['Easy', 'Medium', 'Hard'][lv]), won = r.filter(x => x.home >= x.goal); if (won.length < r.length) bad++;
    console.log(`${r[0].map.padEnd(7)}${m.padEnd(8)} all home ${won.length}/${r.length}  play secs ${r.map(x => x.secs).join(' ')}  clock left ${r.map(x => x.left).join(' ')} of ${r[0].clock}  stall ${Math.max(...r.map(x => x.stall))}  rages ${r.map(x => x.rages).join(' ')}  gold ${r.map(x => x.maxGold).join(' ')}  cured ${r.map(x => x.cured).join(' ')}  waited ${r.map(x => x.waited).join(' ')}`); }
    console.log(bad ? bad + ' rows fell short' : 'every round finished'); };
}
