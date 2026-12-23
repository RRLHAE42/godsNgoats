// ============================================================
//  GANESHA's own rule for the placeholder engine: he walks from obstacle to obstacle, and they fade where he walks.
//  AI assumption (spec): "He removes obstacles: walls fade where he walks." Foe: "Vighna, the obstacles themselves:
//  walls that grow back after he passes." He picks a Vighna wall, walks the paths to stand beside it (walk, tiles a
//  second), lingers (linger seconds), then picks another. Any Vighna wall within clearR tiles of him fades for regrow
//  seconds, and the engine grows it back once nobody stands in it. The level opens with his blessing: goats start calm.
// ============================================================
window.GOD_HOOK = {
  init(PH) { PH.flags.gan = { to: null, wait: 0, re: 0 }; for (const g of PH.goats) g.fear = 0; },
  step(dt, PH) {
    const g = PH.god; if (!g) return;
    const K = g.K, st = PH.flags.gan, walls = PH.groupTiles.vighna || [];
    for (const i of walls) {
      const p = PH.ctr(i); if (PH.dist(p, g) >= K.clearR) continue;
      if (PH.grid[i] === "wall") { PH.tempOpen(i, K.regrow, "floor"); PH.see("vighna-fade"); PH.pop(p.x, p.y, "it fades"); }
      else if (PH.temp.has(i)) PH.temp.set(i, K.regrow);
    }
    if (st.wait > 0) { st.wait -= dt; return; }
    const walks = i => PH.lane(PH.grid[i]) && PH.grid[i] !== "pen";
    if (!st.to) {   // the next obstacle: a path tile beside a Vighna wall
      const spots = [];
      for (const i of walls) { const p = PH.ctr(i); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = PH.idx(p.x + dx, p.y + dy); if (walks(n)) spots.push(n); } }
      const reach = PH.reach(g, walks), ok = spots.filter(n => reach.has(n) && PH.dist(PH.ctr(n), g) > 1);
      if (!ok.length) { st.wait = 2; return; }
      st.to = ok[(Math.random() * ok.length) | 0];
    }
    if ((st.re -= dt) <= 0 || !st.nx) { st.re = .3; st.nx = PH.idx(g.x, g.y) === st.to ? PH.ctr(st.to) : PH.route(g, i => i === st.to, walks, 4000); }
    if (!st.nx) { st.to = null; st.wait = 1; return; }
    const dx = st.nx.x - g.x, dy = st.nx.y - g.y, d = Math.hypot(dx, dy), mv = K.walk * dt;
    if (d <= mv) { g.x = st.nx.x; g.y = st.nx.y; st.nx = null; if (PH.idx(g.x, g.y) === st.to) { st.to = null; st.wait = K.linger; PH.see("ganesha-walk"); } }
    else { g.x += dx / d * mv; g.y += dy / d * mv; }
  }
};
