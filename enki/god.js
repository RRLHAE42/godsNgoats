// ============================================================
//  ENKI's own rule for the placeholder engine: the sluice gates, the me tablets and the boat, and the enkum.
//  AI assumption (spec): "Opens sweet-water springs and the sluice gates of the canals... Goats cross canals only on open
//  gates. The shepherd works the sluices. His monsters chase the me boat... Carry the me tablets by boat to Uruk."
//  Sluice gates are two tile groups (levels.js): open, a gate is a crossing (bridge); shut, it is canal water. Enki's
//  "shift" event swaps the two sets. Walking up to a shut gate works it open (you, or Enki: GOD.god.opens).
//  The me boat waits at Eridu (b). Come within GOD.boat.load tiles holding me tablets and they go aboard; with every
//  tablet aboard it sets sail down the canal to Uruk (U), moving only while you are within GOD.boat.escort tiles, and a
//  number of enkum (LEVELS[n].enkum) swim after it from Eridu. An enkum that reaches the boat holds it still; walk at it
//  to drive it back (the engine's shoo). Enkum swim only in water, so an open crossing blocks them. At Uruk the pen opens.
//  PLACEHOLDER: the gates are posts with a plank (open) or slats (shut); the boat is a plain hull with a crate.
// ============================================================
window.GOD_HOOK = {
  init(PH) {
    const f = PH.flags, W = PH.W, find = ch => { for (let y = 0; y < PH.H; y++) { const x = PH.L.map[y].indexOf(ch); if (x >= 0) return { x: x + .5, y: y + .5 }; } return null; };
    f.total = PH.pickups.filter(p => p.type === "me").length; f.loaded = 0; f.sail = false; f.arrived = false; f.held = false; f.near = new Set();
    f.sluices = [...(PH.groupTiles.sluA || []), ...(PH.groupTiles.sluB || [])];
    // the boat's way: canal water from the mooring at Eridu (b) to the dock at Uruk (U)
    const b = find("b"), u = find("U"), s0 = PH.idx(b.x, b.y), t = PH.idx(u.x, u.y), canal = i => "RbUuv".includes(PH.L.map[(i / W) | 0][i % W]);
    const prev = new Map([[s0, -1]]), q = [s0];
    for (let k = 0; k < q.length; k++) { const c = q[k]; if (c === t) break; for (const d of [1, -1, W, -W]) { const n = c + d; if (!prev.has(n) && canal(n)) { prev.set(n, c); q.push(n); } } }
    const way = []; for (let n = t; n !== -1 && n !== undefined; n = prev.get(n)) way.unshift(PH.ctr(n));
    f.boat = { x: b.x, y: b.y, way, k: 0 }; f.eridu = b; f.uruk = u;
    if (!window.__enkiWater) { window.__enkiWater = new Image(); window.__enkiWater.src = "../terrain/art/water-full.png"; }
  },
  focus(f, PH) { return f === "boat" ? PH.flags.boat : null; },
  shut(PH, i) { return PH.grid[i] === "river"; },
  step(dt, PH) {
    const f = PH.flags, B = GOD.boat, h = PH.hero, bt = f.boat, W = PH.W;
    // working the sluices: walk up to a shut gate (you) and it opens; Enki opens the shut gates he comes up to
    for (const i of f.sluices) {
      const c = PH.ctr(i), near = PH.dist(h, c) < B.work && h.stunT <= 0;
      if (near && !f.near.has(i) && this.shut(PH, i)) { PH.setOpen(i, true); PH.pop(c.x, c.y, "sluice open!"); PH.see("work-sluice"); PH.say("You worked the sluice gate open: a crossing for you and your goats."); }
      if (near) f.near.add(i); else f.near.delete(i);
      if (PH.god && this.shut(PH, i) && PH.dist(PH.god, c) < GOD.god.opens) { PH.setOpen(i, true); PH.pop(c.x, c.y, "Enki opens it"); PH.see("enki-open"); }
    }
    // loading the me tablets
    if (!f.sail) {
      const held = PH.hero.items.me || 0;
      if (held > f.loaded && PH.dist(h, bt) < B.load) { f.loaded = held; PH.see("me-load"); PH.pop(bt.x, bt.y, `${f.loaded} of ${f.total} aboard`);
        if (f.loaded < f.total) PH.say(`${f.loaded} of ${f.total} me tablets aboard. Find the rest.`); }
      if (f.loaded >= f.total) {
        f.sail = true; PH.see("boat-sail"); PH.popBig(bt.x, bt.y, "Set sail!");
        PH.say("Every me tablet is aboard. The boat sails for Uruk while you stay near it. Enki sends his enkum after it!");
        const K = PH.mobCfg("enkum"), e = f.eridu;
        for (let j = 0; j < (PH.L.enkum || 1); j++) PH.after(3 + j * 7, () => { PH.mobs.push({ kind: "enkum", K, x: e.x, y: e.y, hx: e.x, hy: e.y, mode: "hunt", t: 0, face: 1, hp: 0, nx: null }); PH.pop(e.x, e.y, "enkum!"); PH.see("enkum-rise"); });
      }
    }
    // the enkum swim after the boat; one beside it holds it still
    f.held = false; const bi = PH.idx(bt.x, bt.y);
    for (const m of PH.mobs) {
      if (m.kind !== "enkum" || m.mode !== "hunt") continue;
      if (PH.dist(m, bt) < .9) { f.held = true; m.nx = { x: bt.x, y: bt.y }; continue; }
      if ((m.re2 = (m.re2 || 0) - dt) <= 0) { m.re2 = .3; m.nx = PH.route(m, i => i === bi, i => PH.grid[i] === "river", 3000) || m.nx; }
    }
    if (f.held) { PH.see("boat-held"); if (!f.heldSaid || PH.time - f.heldSaid > 5) { f.heldSaid = PH.time; PH.say("An enkum holds the me boat! Walk straight at it to drive it back."); } }
    // the boat sails down the canal while you are near it
    if (f.sail && !f.arrived && !f.held && PH.dist(h, bt) <= B.escort && bt.k < bt.way.length - 1) {
      const to = bt.way[bt.k + 1], dx = to.x - bt.x, dy = to.y - bt.y, d = Math.hypot(dx, dy), mv = B.speed * dt;
      if (d <= mv) { bt.x = to.x; bt.y = to.y; bt.k++; } else { bt.x += dx / d * mv; bt.y += dy / d * mv; }
      PH.see("boat-move");
      if (bt.k >= bt.way.length - 1) { f.arrived = true; PH.see("boat-uruk"); PH.popBig(bt.x, bt.y, "Uruk!"); }
    }
  },
  penLock(PH) { const f = PH.flags; return f.arrived ? "" : !f.sail ? `Bring the me tablets to the boat at Eridu (${f.loaded} of ${f.total} aboard).` : "Stay near the me boat until it reaches Uruk."; },
  goal(PH) { const f = PH.flags; return f.arrived ? "Boat at Uruk: pen open" : !f.sail ? `me tablets aboard ${f.loaded} of ${f.total} · holding ${(PH.hero.items.me || 0) - f.loaded}` : f.held ? "An enkum holds the boat!" : "Sailing to Uruk: stay near the boat"; },
  drawUnder(ctx, T, PH) {
    const f = PH.flags, W = PH.W, wat = window.__enkiWater;
    // PLACEHOLDER sluice gates: posts on the banks; open, a plank over the water; shut, slats across the water
    for (const i of f.sluices) {
      const x = (i % W) * T, y = ((i / W) | 0) * T, open = PH.grid[i] === "bridge";
      const r = (i / W) | 0, cx = i % W, wl = ch => "RbUuv".includes(ch || "#"), vert = wl(PH.L.map[r - 1][cx]) || wl(PH.L.map[r + 1][cx]);   // the canal runs up and down here
      ctx.save();
      if (wat && wat.complete && wat.naturalWidth) ctx.drawImage(wat, x, y, T + .5, T + .5); else { ctx.fillStyle = "#3fb8b4"; ctx.fillRect(x, y, T + .5, T + .5); }
      ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 20);
      if (open) { ctx.fillStyle = "#b08a5a"; if (vert) ctx.fillRect(x, y + T * .3, T, T * .4); else ctx.fillRect(x + T * .3, y, T * .4, T); ctx.strokeRect(vert ? x : x + T * .3, vert ? y + T * .3 : y, vert ? T : T * .4, vert ? T * .4 : T); }
      else { ctx.fillStyle = "#6a4a2a"; for (let k = 0; k < 4; k++) { const o = T * (.14 + k * .2); if (vert) ctx.fillRect(x + o, y + T * .38, T * .1, T * .24); else ctx.fillRect(x + T * .38, y + o, T * .24, T * .1); } }
      ctx.fillStyle = "#4a3a2a"; for (const s of [0, 1]) { if (vert) ctx.fillRect(x + s * T * .86, y + T * .22, T * .14, T * .56); else ctx.fillRect(x + T * .22, y + s * T * .86, T * .56, T * .14); }
      ctx.restore();
      PH.label(open ? "open" : "shut", x + T / 2, y + T * .5, Math.max(7, T * .18), "#fff", open ? "rgba(40,120,60,.85)" : "rgba(120,50,40,.85)");
    }
    PH.label("Eridu", f.eridu.x * T, f.eridu.y * T + T * .42, Math.max(7, T * .18), "#fff", "rgba(42,106,122,.85)");
    PH.label("Uruk", f.uruk.x * T, f.uruk.y * T + T * .42, Math.max(7, T * .18), "#fff", "rgba(42,106,122,.85)");
  },
  draw(ctx, T, PH) {   // PLACEHOLDER me boat: a plain hull with a crate of tablets, labeled
    const f = PH.flags, bt = f.boat, x = bt.x * T, y = bt.y * T + Math.sin(PH.time * 2) * T * .03;
    ctx.save(); ctx.fillStyle = "#c89a5a"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(2, T / 16);
    ctx.beginPath(); ctx.moveTo(x - T * .45, y - T * .05); ctx.lineTo(x + T * .45, y - T * .05); ctx.quadraticCurveTo(x + T * .3, y + T * .32, x, y + T * .32); ctx.quadraticCurveTo(x - T * .3, y + T * .32, x - T * .45, y - T * .05); ctx.fill(); ctx.stroke();
    ctx.fillStyle = f.loaded ? "#c9a0e0" : "#e8dcc0"; ctx.beginPath(); ctx.rect(x - T * .16, y - T * .3, T * .32, T * .25); ctx.fill(); ctx.stroke(); ctx.restore();
    PH.label("me boat", x, y - T * .55, Math.max(8, T * .2), "#fff", "rgba(42,106,122,.9)");
    if (!f.sail) PH.label(`${f.loaded} of ${f.total} aboard`, x, y + T * .52, Math.max(7, T * .17));
    else if (f.held) PH.label("held!", x, y + T * .52, Math.max(7, T * .18), "#fff", "rgba(176,42,42,.9)");
    else if (!f.arrived && PH.dist(PH.hero, bt) > GOD.boat.escort) PH.label("waits for you", x, y + T * .52, Math.max(7, T * .17));
  }
};
