// ============================================================
//  ISIS's own rule for the placeholder engine: the kite, the hidden nest, and her healing wings.
//  AI assumption (spec): "Follows her kite (bird) form to the nest... Find the hidden marsh nest and pen the goats."
//  The kite starts at the map's k and knows the way to the nest (n). Each time the shepherd comes within GOD.kite.near
//  tiles, it flies GOD.kite.hop tiles on along the way and waits. The nest shows only within GOD.nest.show tiles, or once
//  the kite has reached it; stepping on it opens the pen.
//  "Her wings shelter and heal: once per level she revives a fainted goat": fainted goats inside her aura get up at once,
//  and (AI assumption, since fainted goats get up again by themselves here) the first goat that is lost comes back to
//  life at her side, once a level. "Goats regain courage under her wings": her calm aura (levels.js).
//  PLACEHOLDER: the kite is a labeled wing shape, the nest a ring of reeds with eggs.
// ============================================================
window.GOD_HOOK = {
  init(PH) {
    const f = PH.flags, find = ch => { for (let y = 0; y < PH.H; y++) { const x = PH.L.map[y].indexOf(ch); if (x >= 0) return { x: x + .5, y: y + .5 }; } return null; };
    f.nestAt = find("n"); const k = find("k"); f.nest = false; f.nestSeen = false; f.healed = false;
    f.kite = { x: k.x, y: k.y, i: 0, to: null, path: this.way(PH, k, f.nestAt) };
  },
  way(PH, a, b) {   // the tiles from the kite's start to the nest, for the shepherd's feet
    const s0 = PH.idx(a.x, a.y), t = PH.idx(b.x, b.y), prev = new Map([[s0, -1]]), q = [s0], W = PH.W;
    for (let k = 0; k < q.length; k++) { const c = q[k]; if (c === t) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = c + dy * W + dx; if (!prev.has(n) && !PH.heroBlocks(PH.grid[n])) { prev.set(n, c); q.push(n); } } }
    const out = []; for (let n = t; n !== -1 && n !== undefined; n = prev.get(n)) out.unshift(PH.ctr(n)); return out;
  },
  focus(f, PH) { return f === "kite" ? PH.flags.kite : f === "nest" ? PH.flags.nestAt : null; },
  step(dt, PH) {
    const f = PH.flags, K = GOD.kite, kt = f.kite, N = GOD.nest, h = PH.hero;
    // the kite leads the way
    if (kt.to) { const dx = kt.to.x - kt.x, dy = kt.to.y - kt.y, d = Math.hypot(dx, dy), mv = K.speed * dt; if (d <= mv) { kt.x = kt.to.x; kt.y = kt.to.y; kt.to = null; } else { kt.x += dx / d * mv; kt.y += dy / d * mv; } }
    else if (kt.i < kt.path.length - 1 && PH.dist(h, kt) < K.near) { kt.i = Math.min(kt.path.length - 1, kt.i + K.hop); kt.to = kt.path[kt.i]; PH.see("kite-lead"); if (kt.i === kt.path.length - 1) PH.say("The kite flies down into the papyrus. The nest must be there."); }
    if (!f.nestSeen && (PH.dist(h, f.nestAt) < N.show || (kt.i === kt.path.length - 1 && !kt.to))) { f.nestSeen = true; PH.see("nest-seen"); }
    if (!f.nest && PH.dist(h, f.nestAt) < N.find) { f.nest = true; f.nestSeen = true; PH.see("nest-found"); PH.popBig(f.nestAt.x, f.nestAt.y, "The nest!"); }
    const g0 = PH.god; if (!g0) return;
    // under her wings a fainted goat gets up at once
    const R = GOD.god.aura.radius;
    for (const g of PH.goats) if (g.st === "fainted" && PH.dist(g, g0) < R) { g.st = "idle"; g.fear = 0; PH.pop(g.x, g.y, "her wings"); PH.see("wings-wake"); }
    // once a level, the first goat lost comes back to life at her side
    for (const g of PH.goats) {
      if (g.st !== "dead" || g.healSeen) continue; g.healSeen = true;
      if (f.healed) continue;
      f.healed = true; Object.assign(g, { st: "idle", fear: 0, x: g0.x + .3, y: g0.y, grace: 2, lullT: 0 }); g.healSeen = false;
      PH.popBig(g0.x, g0.y, "Healed!"); PH.see("isis-heal"); PH.say("Isis's wings heal the goat you lost: it waits at her side. She can do this once.");
    }
  },
  penLock(PH) { return PH.flags.nest ? "" : "Find the hidden marsh nest first: follow Isis's kite."; },
  goal(PH) { const f = PH.flags; return f.nest ? "Nest found: pen open" : f.nestSeen ? "The nest is close" : "Follow the kite to the nest"; },
  draw(ctx, T, PH) {
    const f = PH.flags, kt = f.kite, n = f.nestAt;
    if (f.nestSeen) {   // PLACEHOLDER nest: a ring of reeds with three eggs
      const x = n.x * T, y = n.y * T;
      ctx.save(); ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 20); ctx.fillStyle = f.nest ? "#9ac07a" : "#b08a4a";
      ctx.beginPath(); ctx.ellipse(x, y + T * .1, T * .38, T * .22, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f4efe0"; for (const o of [-.14, 0, .14]) { ctx.beginPath(); ctx.ellipse(x + o * T, y + T * .02, T * .07, T * .09, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.restore(); PH.label(f.nest ? "nest found" : "nest", x, y - T * .4, Math.max(8, T * .22), "#1d1b18", "rgba(220,240,200,.92)");
    }
    // PLACEHOLDER kite: Isis's bird form, a labeled wing shape
    const bob = Math.sin(PH.time * 4) * T * .06;
    PH.token(kt.x * T, kt.y * T - T * .35 + bob, T * .26, "#c8a24a", "wing", "kite");
    if (!kt.to && kt.i < kt.path.length - 1 && !f.nest) PH.label("follow me", kt.x * T, kt.y * T + T * .3, Math.max(8, T * .2));
  }
};
