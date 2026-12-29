// Hades' final level, the furnished palace: checks every map's furniture with the game's own code. node tools/checks/hades-furniture.cjs
//  - walk-past pieces (rugs, mat, coins, bone; and what hangs on the top wall) block nobody; blocking pieces stop the shepherd and goats
//  - only his movable walls push: the shepherd leans on every blocking piece and nothing moves
//  - every goat, the honey cake and every movable wall can be reached; every goat can get to the pen (through the shrines or the gate)
//  - Cerberus keeps to the garden, so no furniture is in his way: palace goats are left alone, garden goats by the doors chased into his pen
const { load } = require('./headless.cjs');
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { bad++; process.exitCode = 1; } };
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
(async () => {
  for (const lv of [0, 1, 2]) {
    const g = load({ level: 'hades-final', dpr: 1 }); await g.ready(); const G = g.GAME, win = g.win;
    G.go(lv); G.skip(); win.levelPaused = true; const L = win.LEVELS[lv], W = G.W, H = G.H, name = L.difficulty, F = G.furniture;
    const run = s => { for (let i = 0; i < s * 60; i++) G.step(1 / 60); };
    console.log(`--- ${name}: ${F.length} pieces drawn from pictures (${L.furniture.length} in the list, the shrine and the soul pool drawn as shrine and lake)`);
    ok(F.every(f => f.pic), `${name}: every piece's picture loads (${F.filter(f => !f.pic).map(f => f.name).join(', ') || 'all'})`);
    const walk = F.filter(f => f.kind === 'floor'), hung = F.filter(f => f.kind === 'wall'), block = F.filter(f => f.kind === 'block');
    const sqBlocked = f => f.sq.filter(i => G.heroBlocks(G.grid[i]) || G.goatBlocks(G.grid[i]));
    const blockSq = new Set(block.flatMap(f => f.sq));
    ok(walk.every(f => f.sq.every(i => blockSq.has(i) || (!G.heroBlocks(G.grid[i]) && !G.goatBlocks(G.grid[i])))), `${name}: walk-past pieces block nobody (${walk.map(f => f.name).join(', ')})`);
    ok(hung.every(f => f.sq.every(i => ((i / W) | 0) === 0)), `${name}: hung pieces are on the top wall (${hung.map(f => f.name).join(', ')})`);
    ok(block.every(f => sqBlocked(f).length === f.sq.length), `${name}: blocking pieces stop the shepherd and goats (${block.length} pieces, ${blockSq.size} squares)`);
    // only movable walls push
    const pushes = [...G.push.at.keys()].sort((a, b) => a - b), letters = []; L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'I') letters.push(y * W + x); }));
    ok(JSON.stringify(pushes) === JSON.stringify(letters), `${name}: the movable walls are exactly the I squares (${letters.map(i => (i % W) + ',' + ((i / W) | 0)).join(' ')})`);
    const grid0 = G.grid.join(); let leaned = 0;
    for (const f of block) for (const i of f.sq) for (const [dx, dy] of N4) {
      const n = i - dy * W - dx; if (f.sq.includes(n) || G.heroBlocks(G.grid[n])) continue;
      G.start(false); win.levelPaused = true; Object.assign(G.hero, { x: n % W + .5, y: ((n / W) | 0) + .5, vx: 0, vy: 0 }); g.GNG.setStick(dx, dy); run(.7); g.GNG.releaseStick(); leaned++;
      if (G.grid.join() !== grid0 || G.push.slides.length) { ok(false, `${name}: leaning on ${f.name} moved something`); break; }
      if (Math.floor(G.hero.x) + Math.floor(G.hero.y) * W === i) { ok(false, `${name}: the shepherd walked into ${f.name} at ${i % W},${(i / W) | 0}`); break; }
      break;
    }
    ok(G.grid.join() === grid0, `${name}: leaning on blocking furniture (${leaned} tries, one side of each square) moves nothing and the shepherd never stands in it`);
    // reach: the shepherd (hops fences) from his start; goats (not fences, not his fence edges) to the pen or a shrine, with the movable walls where they start and, if needed, pushed away
    G.start(false); win.levelPaused = true;
    const bfs = (from, pass) => { const seen = new Set([from]), q = [from]; for (let k = 0; k < q.length; k++) { const c = q[k]; for (const [dx, dy] of N4) { const nx = c % W + dx, ny = ((c / W) | 0) + dy, n = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen.has(n) && pass(n, c)) { seen.add(n); q.push(n); } } } return seen; };
    const ti = o => (o.y | 0) * W + (o.x | 0), isPush = i => G.push.has(i);
    const heroR = bfs(ti(G.hero), n => !G.heroBlocks(G.grid[n]) || G.grid[n] === 'fence');
    const nextTo = i => N4.some(([dx, dy]) => heroR.has(i + dy * W + dx));
    ok(G.goats.every(o => heroR.has(ti(o))), `${name}: the shepherd reaches all ${G.goats.length} goats`);
    ok(G.cake && heroR.has(ti(G.cake)), `${name}: the shepherd reaches the honey cake (${G.cake.sx},${G.cake.sy})`);
    ok(letters.every(nextTo), `${name}: the shepherd reaches every movable wall`);
    const homes = new Set(); for (let i = 0; i < W * H; i++) if (G.grid[i] === 'pen' || G.grid[i] === 'shrine') homes.add(i);
    const goatPass = open => (n, c) => (homes.has(n) || !G.goatBlocks(G.grid[n]) || (open && isPush(n))) && !G.edgeBlocked(c, n);
    const shut = G.goats.filter(o => ![...bfs(ti(o), goatPass(false))].some(i => homes.has(i))), opened = shut.filter(o => ![...bfs(ti(o), goatPass(true))].some(i => homes.has(i)));
    ok(!opened.length, `${name}: every goat can get home (${shut.length ? shut.length + ' only once a movable wall is pushed: ' + shut.map(o => (o.x | 0) + ',' + (o.y | 0)).join(' ') : 'all with the walls where they start'})`);
    const carrots = G.treats ? G.treats.hidden.size : 0;
    ok(G.treats && [...G.treats.hidden.keys()].every(i => letters.includes(i)), `${name}: carrots hide under ${G.treats.hidden.size} movable walls (${L.treats.hide && Object.keys(L.treats.hide).join(' ')}), three each: ${carrots * 3} for ${G.goats.length} goats`);
    ok(carrots * 3 >= G.goats.length, `${name}: enough carrots for every goat`);
    // Cerberus stays out of the palace (his squares are the garden's: game.js dogTile), so furniture never stands in his way: a loose goat on
    // a palace square is left alone and he never sets foot inside; one loose in the garden near the big doors he chases into his pen
    const P = G.dogPen, post = P.guard.y * W + P.guard.x, door = Math.max(...L.map.map(r => r.indexOf('D')));
    const dogR = (() => { const d = new Map([[post, 0]]), q = [post]; for (let k = 0; k < q.length; k++) { const c = q[k]; for (const [dx, dy] of N4) { const n = c + dy * W + dx; if (!d.has(n) && ['floor', 'mud'].includes(G.grid[n]) && !isPush(n)) { d.set(n, d.get(c) + 1); q.push(n); } } } return d; })();
    const palaceSq = [...dogR].filter(([i]) => i % W < door).map(([i]) => i), gardenSq = [...dogR].filter(([i, d]) => d <= L.cerberus.reach && i % W > door && i % W <= door + 4 && !P.inSq(i % W, (i / W) | 0)).map(([i]) => i);
    const chaseFrom = i => { G.start(false); win.levelPaused = true; const pen = G.goats.find(o => o.st === 'idle'); for (const o of G.goats) if (o !== pen) { o.st = 'saved'; o.x = o.y = 1.5; o.spot = { x: 1.5, y: 1.5 }; }
      Object.assign(pen, { x: i % W + .5, y: ((i / W) | 0) + .5, st: 'idle' }); Object.assign(G.hero, { x: W - 6.5, y: 3.5 }); G.phaseT = 999;
      let t = 0, inside = false; while (t < 25 && pen.st !== 'kept') { G.step(1 / 60); t += 1 / 60; if (G.cerb.x < door) inside = true; } return { kept: pen.st === 'kept' && P.inside(pen), inside, t, at: `${i % W},${(i / W) | 0}` }; };
    const inPal = palaceSq.filter((_, k) => k % 3 === 0).map(chaseFrom), inGar = gardenSq.filter((_, k) => k % 2 === 0).map(chaseFrom);
    ok(inPal.every(r => !r.kept && !r.inside), `${name}: Cerberus leaves a loose goat inside the palace alone and never walks in (${inPal.length} squares tried${inPal.filter(r => r.kept || r.inside).map(r => '; ' + r.at).join('')})`);
    ok(inGar.every(r => r.kept && !r.inside), `${name}: a loose goat in the garden by the big doors is chased into his pen (${inGar.filter(r => r.kept).length} of ${inGar.length}, slowest ${Math.max(...inGar.map(r => r.t)).toFixed(1)} s)`);
    ok(!g.errors.length && !g.missing.length, `${name}: no errors or missing pictures (${g.errors.length} errors, missing ${g.missing.slice(0, 4).join(' ')})`);
  }
  console.log(bad ? bad + ' FAILED' : 'all furniture checks pass');
})().catch(e => { console.error('ERR', e); process.exit(1); });
