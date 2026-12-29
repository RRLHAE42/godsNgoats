// The test player's head for Hera's palace: heraBrain(GAME, mode, random) gives a function that says which way to steer now ([x, y], each -1 to 1).
// Used by hera-play.cjs (Node) and in a real browser page (load it as a script). Modes: see hera-play.cjs.
(root => {
  root.heraBrain = (G, mode = 'normal', rnd = Math.random) => {
  const W = G.W, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], ti = o => (o.y | 0) * W + (o.x | 0), TR = G.treats, bad = new Set(), info = { waited: 0 }; let pushT = 0, t = 0;
  const inHouse = i => i % W <= G.palaceEnd, apple = i => mode !== 'apples' && G.apples.has(i);
  const bird = i => { const b = G.bird; return b && (b.warn > 0 || b.scream > 0 || b.next < 2.5) && Math.hypot(i % W + .5 - b.x, ((i / W) | 0) + .5 - b.y) < G.BIRD.REACH + .4; };
  const bfs = (from, ok, herd) => { const d = new Map([[from, -1]]), q = [from]; for (let k = 0; k < q.length; k++) { const c = q[k]; if (ok(c)) { const p = [c]; let x = c; while (d.get(x) !== -1) { x = d.get(x); p.push(x); } return p.reverse(); }
    for (const [dx, dy] of dirs) { const n = c + dy * W + dx; if (d.has(n) || G.heroBlocks(G.grid[n]) || G.push.has(n)) continue; if (herd && (G.goatBlocks(G.grid[n]) || apple(n) || bird(n))) continue; d.set(n, c); q.push(n); } } return null; };
  const near = ok => { const from = ti(G.hero); return (G.flock.length && bfs(from, ok, true)) || (G.flock.length && G.bird && bird(from) === false && G.bird.next < 2.5 && null) || bfs(from, ok, false); };
  let path = null, pushing = null, re = 0, hold = false, roam = null;
  const steer = dt => { t += dt; const st = G.goats.filter(o => o.st === 'statue');
    if (--re <= 0 || !path) { re = 15; pushing = null; hold = false; path = null; const g = G.goats, bag = TR.bag, flock = G.flock.length;
      const out = g.filter(o => o.st === 'idle'), gettable = out.filter(o => o.won || bag > 0), homeT = i => G.grid[i] === 'pen' || G.grid[i] === 'shrine', side = new Set(G.springSide);
      if (mode === 'linger' && t < 45) path = near(i => inHouse(i) && i % W < G.palaceEnd - 3 && ((i / W) | 0) === 3);
      else if (mode === 'mess' && t < 40) { if (!roam || ti(G.hero) === roam || rnd() < .02) { const c = []; for (let i = 0; i < W * G.H; i++) if (!G.heroBlocks(G.grid[i]) || G.push.has(i)) c.push(i); roam = c[(rnd() * c.length) | 0]; }
        if (G.push.has(roam)) { path = near(i => dirs.some(([dx, dy]) => i + dy * W + dx === roam)); if (path) { const e = path[path.length - 1]; pushing = { d: dirs.find(([dx, dy]) => e + dy * W + dx === roam), w: roam, e }; } } else path = near(i => i === roam); }
      else {
        const inn = inHouse(ti(G.hero)), danger = ((G.mood.k !== 'calm' && G.mood.k !== 'apple') || G.mad > .3) && inn, close = i => st.some(o => Math.hypot(i % W + .5 - o.x, ((i / W) | 0) + .5 - o.y) < .9), nextSt = flock && inn && !danger && G.water && st.length ? near(close) : null;
        if (nextSt && nextSt.length < 9) path = nextSt;
        else if (flock && inn && mode !== 'linger') path = near(homeT);
        else if (flock >= 3 || (flock && danger) || (flock && !gettable.length && !(G.water && st.length)) || (flock && G.clock < 25)) path = near(homeT);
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
      if (!path) { path = [ti(G.hero)]; hold = true; info.waited += .25; } }
    const h = G.hero, c = ti(h); let k = path.indexOf(c), v = [0, 0];
    if (k < 0) { path = [c]; k = 0; re = 0; }
    if (pushing && c === pushing.e) { v = pushing.d; pushT += dt; if (pushT > 3) { bad.add(pushing.e + ':' + pushing.w); pushT = 0; re = 0; roam = null; } }
    else if (!hold) { pushT = 0; const n = path[Math.min(k + 1, path.length - 1)], dx = n % W + .5 - h.x, dy = ((n / W) | 0) + .5 - h.y, m = Math.hypot(dx, dy); if (m > .08) v = [dx / m, dy / m]; }
    return v; };
  steer.info = info; return steer; };
})(typeof window === 'object' && window.document && !(typeof module === 'object' && module.exports) ? window : module.exports);
