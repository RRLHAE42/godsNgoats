// Winter walls: Kelly's rule ("Ones you already moved stay movable, ones you haven't moved yet freeze." "They should stay where they are.") and
// whether anybody can ever be shut in. node tools/checks/frozen.cjs [map 0-2] [bumps] [seed]
// It bumps walls at random from wherever the shepherd can get to, turns the season every few bumps (over the ice too), and after every bump and every
// turn asks: is there a way, bumping only walls that slide right now, to where everything can be reached again?
const H = require('./headless.cjs');
(async () => {
  const lv = +process.argv[2] || 0, N = +process.argv[3] || 200; let s = +process.argv[4] || 7, bad = 0; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n); };
  const g = H.load({ touch: true, dpr: 1, w: 320, h: 160 }); await g.ready(); g.frames(2); const G = g.GAME, D = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let P, W;
  const reach = () => { const h = G.hero, seen = new Set([(h.y | 0) * W + (h.x | 0)]), q = [...seen]; while (q.length) { const c = q.pop(); for (const [dx, dy] of D) { const n = c + dx + dy * W; if (!seen.has(n) && !G.heroBlocks(G.grid[n])) { seen.add(n); q.push(n); } } } return seen; };
  const face = w => { const R = reach(); return D.map(d => [d, w - d[0] - d[1] * W]).filter(([, f]) => R.has(f)); }, stand = i => { G.hero.x = i % W + .5; G.hero.y = (i / W | 0) + .5; G.hero.vx = G.hero.vy = 0; };
  const turn = to => { G.goats.forEach(o => { o.won = true; }); while (G.season !== to) G.flipSeason(); };
  // the rule, wall by wall
  G.go(lv); G.skip(); P = G.push; W = G.W; const all = P.list(); let moved = null; for (const w of all) { const f = face(w)[0]; if (!f) continue; stand(f[1]); if (P.tryBump(w, ...f[0]) === 'moved') { P.settle(); moved = P.list().find(i => !all.includes(i)); break; } }
  const before = P.list().join(); turn('winter'); ok('winter comes and no wall goes back', P.list().join() === before); ok('every wall he never moved is frozen, the moved one is not', P.list().every(i => P.stuck(i) === (i !== moved)));
  ok('a frozen wall says so and stays', P.list().filter(i => i !== moved).every(w => { const f = face(w)[0]; if (!f) return true; stand(f[1]); return P.tryBump(w, ...f[0]) === 'frozen'; }) && P.list().join() === before);
  { const w = moved, r = face(w).some(f => { stand(f[1]); return P.tryBump(w, ...f[0]) === 'moved'; }); P.settle(); ok('the moved one still slides', r); }
  turn('summer'); ok('summer: they all slide again', P.list().every(i => !P.stuck(i))); const m2 = P.list().filter(i => !all.includes(i)); turn('winter'); ok('moved once is moved for the round', m2.every(i => !P.stuck(i)));
  // a wall still sliding as the season turns
  G.go(lv); G.skip(); P = G.push; { const w = P.list()[0], f = face(w)[0]; stand(f[1]); P.tryBump(w, ...f[0]); const to = P.slides[0].to; P.step(.05); G.flipSeason(); P.step(.05); ok('the season turns mid-slide: it lands and still slides', P.slides.length === 1); for (let i = 0; i < 60; i++) P.step(1 / 60); ok('  and leaves an open path behind it', P.at.has(to) && !P.stuck(to) && G.grid[w] !== 'wall'); }
  // the thaw with somebody half over the water's edge: they step back onto their square and stay on the map, whichever way they were going
  { let off = 0, n = 0; const ps = []; G.go(lv); G.skip(); P = G.push; G.grid.forEach((k, i) => { if (k === 'pond') ps.push(i); });
    for (const i of ps) for (const [dx, dy] of [...D, [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const j = i + dx + dy * W; if (G.grid[j] !== 'floor' || P.has(j)) continue;
      while (G.season !== 'winter') G.flipSeason(); const o = G.goats.find(o => o.st !== 'dead') || G.goats[0]; o.st = 'idle'; o.won = true; o.shove = null; for (const q of [o, G.hero]) { q.x = i % W + .5 + dx * .56; q.y = (i / W | 0) + .5 + dy * .56; } G.flipSeason(); n++;
      const half = q => { const r = .2; for (const a of [-r, r]) for (const b of [-r, r]) if (G.grid[(q.y + b | 0) * W + (q.x + a | 0)] === 'pond') return true; return q.x < 1 || q.y < 1 || q.x > W - 1 || q.y > G.H - 1; };
      if (half(o) || half(G.hero)) off++; o.st = 'follow'; if (!G.flock.includes(o)) G.flock.push(o); for (let k = 0; k < 25; k++) { G.step(1 / 60); if (o.x < 0 || o.y < 0 || o.x > W || o.y > G.H) { off++; break; } } }
    ok(`the thaw at every edge of the water (${n}): nobody is left half in it or thrown off the map`, !off); }
  // nobody shut in
  G.go(lv); G.skip(); P = G.push; const n = { bumps: 0, moved: 0, frozen: 0, refused: 0, turns: 0, ice: 0, limbo: 0, trapped: 0, inWall: 0 };
  for (let k = 0; k < N; k++) {
    const R = [...reach()], o = []; for (const w of P.list()) for (const d of D) { const f = w - d[0] - d[1] * W; if (R.includes(f)) o.push([w, d, f]); }
    if (!o.length) { n.trapped++; break; }
    const [w, d, f] = o[rnd() * o.length | 0]; stand(f); const r = P.tryBump(w, ...d); n.bumps++; n[r] = (n[r] || 0) + 1; P.settle(); if (G.grid[f] === 'wall') stand(w);
    for (const x of G.goats) if (x.shove) { x.x = x.shove.x; x.y = x.shove.y; x.shove = null; }
    if (k % 7 === 6) {   // the season turns with him anywhere he can be, the ice included
      const now = [...reach()], pond = now.filter(i => G.grid[i] === 'pond'); const at = pond.length && rnd() < .7 ? pond[rnd() * pond.length | 0] : now[rnd() * now.length | 0]; if (at === undefined) continue; if (G.grid[at] === 'pond') n.ice++; stand(at); G.flipSeason(); n.turns++;
      const t = G.grid[(G.hero.y | 0) * W + (G.hero.x | 0)]; if (t === 'wall' || (t === 'pond' && G.season === 'summer')) n.inWall++; }
    let p = P.plan();
    if (p === null) { n.tight = (n.tight || 0) + 1; const h0 = { x: G.hero.x, y: G.hero.y }, w0 = P.list();   // more than two walls to sort out: can he really bump his way free?
      for (let t = 0; t < 60 && p === null; t++) { const R = reach(), o = []; for (const w of P.list()) for (const d of D) { const f = w - d[0] - d[1] * W; if (R.has(f)) o.push([w, d, f]); } if (!o.length) break; const [w, d, f] = o[rnd() * o.length | 0]; stand(f); P.tryBump(w, ...d); P.settle(); if (G.grid[f] === 'wall') stand(w); for (const x of G.goats) if (x.shove) { x.x = x.shove.x; x.y = x.shove.y; x.shove = null; } p = P.plan(); }
      if (p === null) console.log('     from', h0, w0.map(i => i % W + ',' + (i / W | 0)).join(' ')); }
    if (p === null) { n.trapped++; if (n.trapped < 4) console.log('     no way out:', G.season, 'he is at', G.hero.x, G.hero.y, 'walls', P.list().map(i => i % W + ',' + (i / W | 0) + (P.stuck(i) ? ' frozen' : '')).join(' | ')); } else if (p.length) n.limbo++;
    if (k % 20 === 0) await new Promise(r => setImmediate(r));
  }
  console.log('    ', ['Easy', 'Medium', 'Hard'][lv], JSON.stringify(n)); ok('nobody shut in, in either season', !n.trapped && !n.inWall); ok('no errors', !g.errors.length);
  console.log(bad ? bad + ' problems' : 'the frozen walls hold'); process.exit(bad ? 1 : 0);
})();
