// ============================================================
//  INANNA's own rule for the placeholder engine: the descent through the seven gates, the throne, and the galla.
//  AI assumption (spec): "The descent: at each of seven gates the shepherd gives something up... then gets it all back on
//  the way up... Pass all seven gates down and back up with the goats."
//  The map's gates 1 to 7 sit on tiles every road down must pass (inanna.py), so the maze splits into depths: Uruk (0)
//  above gate 1, then one depth past each gate. Going down, each new depth takes one thing (GOD.descent.gifts); touch
//  Ereshkigal's throne (e), then each gate you climb back through gives its thing back. Back in Uruk with all seven
//  returned, the pen opens and the gates stand open from then on (they take nothing more).
//  What the gates take is set on the shepherd for the engine (hero.noRun, hero.speedK, hero.loseTrail, hero.noShoo) and
//  through the darkness (the mini-map hidden, then a small light). Goats grow more nervous the deeper they are.
//  The galla rise at the throne (GOD.mobs.galla) and chase you; Uruk is a safe zone, so they never come up there.
//  PLACEHOLDER: each gate is two posts and a lintel with its number; the throne is a plain seat with a label.
// ============================================================
window.GOD_HOOK = {
  init(PH) {
    const f = PH.flags, W = PH.W, H = PH.H, D = GOD.descent;
    f.gates = []; f.throneAt = null; f.gave = 0; f.throne = false; f.up = false; f.galla = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = PH.L.map[y][x], i = y * W + x;
      if (c >= "1" && c <= "7") f.gates[+c - 1] = { i, x: x + .5, y: y + .5, n: +c };
      if (c === "e") f.throneAt = { i, x: x + .5, y: y + .5 }; }
    // depth of every tile: Uruk is what you reach from the start without crossing a gate; each gate opens the next depth
    const seg = f.seg = new Array(W * H).fill(-1), gateI = new Set(f.gates.map(g => g.i)), open = i => PH.grid[i] !== "wall";
    const flood = (s, k) => { const q = [s]; seg[s] = k; while (q.length) { const c = q.pop(), cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (cy + dy) * W + cx + dx; if (seg[n] < 0 && open(n) && !gateI.has(n)) { seg[n] = k; q.push(n); } } } };
    flood(PH.idx(PH.hero.x, PH.hero.y), 0); f.gates.forEach(g => flood(g.i, g.n));
    // Kur is drawn as ash (the level's alt ground); Uruk is a safe zone the galla can't enter
    for (let i = 0; i < W * H; i++) { if (seg[i] > 0 && PH.grid[i] === "floor") PH.grid[i] = "alt"; if (seg[i] === 0) PH.zone[i] = "uruk"; }
    // pushable walls (Dec 25, AI assumption): each one belongs to the depth around it, and only slides inside that depth,
    // so a push never opens a way round a gate. A wall that stands between two depths stays put.
    if (PH.pushWalls) for (const i of PH.pushWalls.list()) { const s = this.segAround(PH, i, -1); PH.pushWalls.at.get(i).under = s > 0 ? "alt" : "floor"; }
    this.apply(PH);
  },
  segAround(PH, i, skip) {   // the one depth a tile's open neighbours share, or -2 if they belong to two
    const W = PH.W, seg = PH.flags.seg, set = new Set(); for (const n of [i + 1, i - 1, i + W, i - W]) if (n !== skip && seg[n] >= 0) set.add(seg[n]);
    return set.size === 1 ? [...set][0] : set.size ? -2 : -1;
  },
  pushOK(from, to, PH) { const seg = PH.flags.seg, s = this.segAround(PH, from, to); return seg[to] >= 0 && (s === -1 || s === seg[to]); },
  pushMoved(from, to, PH) { const seg = PH.flags.seg; seg[from] = seg[to]; PH.zone[from] = PH.zone[to]; seg[to] = -1; },
  depth(PH, o) { const k = PH.flags.seg[PH.idx(o.x, o.y)]; return k < 0 ? 0 : k; },
  apply(PH) {   // set what the gates have taken on the shepherd
    const h = PH.hero, n = PH.flags.gave, D = GOD.descent;
    h.noRun = n >= 2; h.speedK = n >= 3 ? D.speed : 1; h.loseTrail = n >= 4 ? D.trail : 0; h.noShoo = n >= 6;
    if (n >= 1) PH.setDark(true, n >= 7 ? D.lastLight : n >= 5 ? D.light : 999, 0, { hideMap: true }); else PH.setDark(false);
  },
  focus(f, PH) { const F = PH.flags; if (f.startsWith("gate:")) return F.gates[+f.slice(5) - 1]; if (f === "throne") return F.throneAt; return null; },
  step(dt, PH) {
    const f = PH.flags, D = GOD.descent, h = PH.hero, k = this.depth(PH, h);
    if (!f.up) {
      if (!f.throne && k > f.gave) {   // going down: each new gate takes its thing
        for (let n = f.gave + 1; n <= k; n++) { const G = D.gifts[n - 1], gt = f.gates[n - 1];
          PH.popBig(gt.x, gt.y, "Gate " + n); PH.say(`The ${["first", "second", "third", "fourth", "fifth", "sixth", "seventh"][n - 1]} gate: as Inanna gave up ${G.hers}, you give up ${G.yours}.`); PH.see("gate-take"); }
        f.gave = k; this.apply(PH);
      }
      if (!f.throne && PH.dist(h, f.throneAt) < .8) {   // the bottom of Kur
        f.throne = true; PH.see("throne"); PH.popBig(f.throneAt.x, f.throneAt.y, "The throne");
        PH.say("Ereshkigal's throne. Now go back up through the seven gates. The galla are rising!");
        const n = PH.L.galla || 2; for (let j = 0; j < n; j++) PH.after(.6 + j * D.gallaGap, () => this.rise(PH));
      }
      if (f.throne && k < f.gave) {   // coming up: each gate gives its thing back
        for (let n = f.gave; n > k; n--) { const G = D.gifts[n - 1], gt = f.gates[n - 1]; PH.pop(gt.x, gt.y, "back: " + G.short); PH.see("gate-return"); }
        PH.say(`The gate gives back ${D.gifts[k].yours.split(":")[0]}.`);
        f.gave = k; this.apply(PH);
        if (k === 0) { f.up = true; PH.see("ascent"); PH.popBig(h.x, h.y, "Back in Uruk!"); }
      }
    }
    // goats grow more nervous at each gate: the deeper a goat is, the faster its fear rises
    // (AI assumption: a goat's fear can't settle below GOD.descent.nerve for each gate above it)
    for (const g of PH.goats) { if (!PH.live(g) || g.st === "fainted") continue; const d = this.depth(PH, g); if (d > 0 && g.fear < D.nerve * d) { g.fear = Math.min(D.nerve * d, g.fear + 30 * dt); PH.see("nerves"); } }
    // a galla that just knocked you back backs off for a moment
    for (const m of PH.mobs) if (m.kind === "galla" && m.mode === "hunt" && h.stunT > .9 && PH.dist(m, h) < 1.2) { m.mode = "retreat"; m.from = h; m.t = 2; m.nx = null; PH.see("galla-stun"); }
  },
  rise(PH) {   // a galla rises at the throne
    const t = PH.flags.throneAt, K = PH.mobCfg("galla");
    PH.mobs.push({ kind: "galla", K, x: t.x, y: t.y, hx: t.x, hy: t.y, mode: "hunt", t: 0, face: 1, hp: 0, nx: null });
    PH.flags.galla++; PH.see("galla-rise"); PH.pop(t.x, t.y, "galla!");
  },
  penLock(PH) { const f = PH.flags; return f.up ? "" : !f.throne ? "Go down through the seven gates to Ereshkigal's throne first." : "Now come back up through the seven gates to Uruk."; },
  goal(PH) { const f = PH.flags; return f.up ? "Back in Uruk: pen open" : !f.throne ? `Going down · gate ${f.gave} of 7` : `Coming up · ${f.gave} gate${f.gave === 1 ? "" : "s"} to go`; },
  drawUnder(ctx, T, PH) {
    const f = PH.flags;
    // PLACEHOLDER gates: two posts and a lintel with the gate's number. Grey before you pass it, red-brown while it holds
    // what it took, green once it has given it back (or once you are back up)
    for (const g of f.gates) {
      const x = g.x * T, y = g.y * T, held = !f.up && g.n <= f.gave, col = f.up || (f.throne && g.n > f.gave) ? "#4a9a5a" : held ? "#a0503a" : "#9a9080";
      ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 20);
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.rect(x + s * T * .34 - T * .08, y - T * .38, T * .16, T * .74); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.rect(x - T * .46, y - T * .48, T * .92, T * .16); ctx.fill(); ctx.stroke(); ctx.restore();
      PH.label(f.up || (f.throne && g.n > f.gave) ? "✓" : "gate " + g.n, x, y - T * .62, Math.max(8, T * .2), "#1d1b18", held ? "rgba(240,200,180,.92)" : "rgba(255,236,170,.92)");
      if (held) PH.label(GOD.descent.gifts[g.n - 1].short, x, y + T * .5, Math.max(7, T * .17), "#fff", "rgba(120,50,40,.85)");
    }
    // PLACEHOLDER throne of Ereshkigal: a plain seat with a back, labeled (no figure)
    const t = f.throneAt, x = t.x * T, y = t.y * T;
    ctx.save(); ctx.fillStyle = f.throne ? "#6a5a8a" : "#4a3a5a"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 18);
    ctx.beginPath(); ctx.rect(x - T * .28, y - T * .42, T * .56, T * .5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(x - T * .36, y + T * .04, T * .72, T * .2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(x - T * .32, y + T * .24, T * .1, T * .16); ctx.rect(x + T * .22, y + T * .24, T * .1, T * .16); ctx.fill(); ctx.stroke(); ctx.restore();
    PH.label("Ereshkigal's throne", x, y - T * .62, Math.max(8, T * .2), "#fff", "rgba(60,40,90,.9)");
  }
};
