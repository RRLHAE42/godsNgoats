// Plays Hera's palace through with the game's own code (headless.cjs): node tools/checks/hera-play.cjs [modes]
// modes: normal | nowalls (never pushes a wall) | apples (leads goats straight over the apples) | linger (stands about in her house for 45 s first: more rages)
//        | mess (bumps and wanders at random for 40 s first, then has to finish)
// MAPS=0,1,2 picks maps. SEEDS=n (default 4). REAL=thumb drives the on-screen arrows (v2/pad.js) frame by frame; REAL=keys the arrow keys. TIMELIMIT=9999 lifts the clock to look for dead ends.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const bot = ({ lv, mode, limit, seed, real }, g0) => {
  let s = seed; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const clock0 = LEVELS[lv].time; if (limit) LEVELS[lv].time = limit; GAME.go(lv); GAME.skip(); window.levelPaused = !real; let down = false, held = new Set();
  const G = GAME, W = G.W, TR = G.treats; let t = 0, stall = 0, maxStall = 0, rages = 0, lastMood = 'calm', maxGold = 0, cured = 0, lastGold = 0;
  const dt = 1 / 60; const steer = require('./hera-brain.js').heraBrain(G, mode, () => Math.random());
  while (G.state === 'play' && t < 2000) {
    if (G.mood.k !== lastMood) { if (G.mood.k === 'rage') rages++; lastMood = G.mood.k; }
    const st = G.goats.filter(o => o.st === 'statue'); maxGold = Math.max(maxGold, st.length); if (st.length < lastGold) cured++; lastGold = st.length;
    const v = steer(dt), h = G.hero;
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
  return { map: LEVELS[lv].difficulty, mode, seed, secs: Math.round(t), left: Math.round(left), clock: limit || clock0, home: gs.filter(o => o.st === 'saved').length, goal: G.goal, state: G.state, stall: +maxStall.toFixed(1), rages, maxGold, cured, waited: Math.round(steer.info.waited) };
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
