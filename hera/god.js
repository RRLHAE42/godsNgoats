// ============================================================
//  HERA's own rules for the shared engine (low fidelity: shapes and names stand in for the art). Hera is she/her.
//  Every number lives in levels.js (GOD.gold, GOD.apples, GOD.peacock, and per map in LEVELS).
//  Kelly's rules (Dec 27 call; may be misheard):
//   - The goats got out to eat Hera's golden apples, "and she was pissed... the apples also like had effects on the goats".
//   - Her "Yes": feeding a goat an apple turns it gold and brave; a gold goat can walk past the Argus peacock, which stands at
//     the pen's mouth (no way into the pen misses it); the gold wears off after a while.
//   - One Argus peacock ("Yeah"): a single creature, Hera's peacock covered in the eyes of Argus, always watching.
//   - "a power up where it screams and produces a giant eye, and then that eye should make your goats be afraid. So I'm making
//     Boer goats this level. Not all the goats faint."
//  AI assumptions: how a goat is fed (it eats from a tree as you lead it past), apples per tree and how fast they grow back, how
//  long the gold lasts, how close is too close to the peacock and what a plain goat does there (it balks and runs back), the
//  power-up's timing, where the giant eye opens (over your herd) and its reach, that frightened goats run off a few tiles
//  rather than faint, that the shrines send only gold goats, and every line of text.
// ============================================================
(() => {
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const cfg = (PH, k) => Object.assign({}, GOD[k], PH.L[k]);
const SL = () => (window.STORY && window.STORY.lines) || {};
const gold = g => (g.goldT || 0) > 0;
const line = (PH, key, at, text) => { if (PH.story) PH.floatLine(key, at, text); };

// a frightened or balking goat drops out of your herd and runs a few tiles away from what scared it, along goat paths
function flee(PH, g, from, run, why) {
  PH.flockRemove(g);
  const W = PH.W, s0 = PH.idx(g.x, g.y), prv = new Map([[s0, -1]]), dep = new Map([[s0, 0]]), q = [s0];
  let best = s0, bv = -1;
  for (let k = 0; k < q.length; k++) {
    const c = q[k], d = dep.get(c), p = PH.ctr(c), v = PH.dist(p, from) + (d >= 2 ? 1 : 0);
    if (d >= 1 && v > bv) { bv = v; best = c; }
    if (d >= run) continue;
    for (const [dx, dy] of N4) { const n = c + dy * W + dx; if (!prv.has(n) && PH.goatPass(n)) { prv.set(n, c); dep.set(n, d + 1); q.push(n); } }
  }
  const path = []; for (let c = best; c !== -1 && c !== s0; c = prv.get(c)) path.unshift(PH.ctr(c));
  g.st = "flee"; g.fleePath = path; g.fleeT = 3; g.drawn = false;
  PH.pop(g.x, g.y, why);
}

window.GOD_HOOK = {
  init(PH) {
    const f = PH.flags, W = PH.W, L = PH.L, A = cfg(PH, "apples"), K = cfg(PH, "peacock");
    f.trees = [];
    L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === "A") f.trees.push({ i: y * W + x, x: x + .5, y: y + .5, apples: A.per, t: 0 }); }));
    const pb = PH.penBox;
    f.peacock = { x: pb.x + pb.w + .5, y: pb.y + 1, face: -1 };   // at the pen's mouth (Kelly's rule), across both gate tiles
    f.peacockIn = true; f.pc = { phase: "idle", next: K.first, t: 0, id: 0 }; f.eye = null;
    for (const g of PH.goats) { g.goldT = 0; g.eyeId = -1; }
    if (PH.god) PH.god.K.speed = cfg(PH, "god").speed;
  },
  focus(fo, PH) {
    const f = PH.flags;
    if (fo === "peacock") return f.peacockIn ? f.peacock : null;
    if (fo === "tree") { const t = f.trees.slice().sort((a, b) => PH.dist(a, f.peacock) - PH.dist(b, f.peacock))[0]; return t || null; }
    return null;
  },
  // AI assumption: a pushable wall may not shut the last goat lane beside an apple tree, so every tree can still feed goats
  pushOK(from, to, PH) {
    const W = PH.W;
    for (const t of PH.flags.trees) {
      const ln = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => t.i + dy * W + dx);
      if (!ln.includes(to)) continue;
      if (!ln.some(n => n !== to && (PH.goatPass(n) || n === from))) return false;
    }
    return true;
  },
  // Kelly's rule: only gold goats walk past the peacock; AI assumption: in Hera's realm the shrines send only gold goats too
  shrineOK(g) { return gold(g) ? "" : "Only gold goats are brave enough to go to the pen from Hera's shrine. Feed them a golden apple first!"; },
  // the cold open: the peacock flies in to the pen's mouth after the goats have bolted (AI assumption, at 7 seconds)
  openStep(t, PH) {
    const f = PH.flags, was = f.peacockIn; f.peacockIn = t >= 7;
    if (f.peacockIn && !was) { PH.popBig(f.peacock.x, f.peacock.y - .3, "Peacock!"); PH.see("peacock-in"); }
  },
  openEnd(PH) { PH.flags.peacockIn = true; },
  discover(PH) {
    const f = PH.flags, S = SL();
    const o = PH.nearTile(i => f.trees.some(t => t.i === i), 2.4);
    if (o) { const t = f.trees.find(t => t.x === o.x && t.y === o.y); line(PH, t && t.apples ? "tree" : "bare", o, t && t.apples ? S.tree : S.bare); }
  },
  step(dt, PH) {
    const f = PH.flags, h = PH.hero, G = cfg(PH, "gold"), A = cfg(PH, "apples"), K = cfg(PH, "peacock"), S = SL();
    // ---- golden apples grow back on the trees (AI assumption) ----
    for (const t of f.trees) if (t.apples < A.per && (t.t += dt) >= A.regrow) { t.apples++; t.t = 0; PH.see("regrow"); }
    // ---- Kelly's rule: a goat that eats an apple turns gold and brave; AI assumption: a goat that follows you eats from a tree
    //      it passes (within GOD.gold.eat tiles); a gold goat in its last few seconds may eat again ----
    for (const g of PH.flock) {
      if (gold(g) && g.goldT > G.blink) continue;
      const t = f.trees.find(t => t.apples > 0 && PH.dist(g, t) <= G.eat); if (!t) continue;
      t.apples--; t.t = 0; g.goldT = G.secs; PH.pop(g.x, g.y, "gold!"); PH.see("eat"); PH.see("gold");
      line(PH, "gold", g, S.gold);
    }
    // ---- Kelly's rule: the gold wears off after a while ----
    for (const g of PH.goats) if (g.goldT > 0 && PH.live(g) && (g.goldT -= dt) <= 0) { g.goldT = 0; PH.pop(g.x, g.y, "gold gone"); PH.see("wear"); line(PH, "wear", g, S.wear); }
    // ---- Kelly's rule: a plain goat won't walk past the peacock at the pen's mouth. AI assumption: within GOD.peacock.balk tiles
    //      it balks, drops out of your herd and runs a few tiles back. Gold goats walk right by ----
    const pk = f.peacock;
    for (const g of PH.goats) {
      if (!PH.live(g) || gold(g) || (g.st !== "follow" && g.st !== "scatter" && g.st !== "drawn") || PH.dist(g, pk) > K.balk) continue;
      flee(PH, g, pk, K.run, "won't pass!"); g.fear = Math.max(g.fear, 60); PH.see("balk"); line(PH, "balk", g, S.balk);
    }
    // ---- Kelly's rule: the peacock's power-up: it screams and a giant eye appears that makes your goats afraid.
    //      AI assumption: the eye opens over your herd after the scream; plain goats in its reach run off away from it ----
    const pc = f.pc;
    if (pc.phase === "idle" && (pc.next -= dt) <= 0) { pc.phase = "scream"; pc.t = 0; pc.id++; PH.popBig(pk.x, pk.y - .2, "SCREE!"); PH.see("scream"); line(PH, "scream", pk, S.scream); }
    else if (pc.phase === "scream" && (pc.t += dt) >= K.scream) {
      const fl = PH.flock.length ? PH.flock : [h], cx = fl.reduce((a, o) => a + o.x, 0) / fl.length, cy = fl.reduce((a, o) => a + o.y, 0) / fl.length;
      pc.phase = "open"; pc.t = 0; f.eye = { x: cx, y: cy, t: 0 }; PH.see("eye");
    } else if (pc.phase === "open") {
      pc.t += dt; f.eye.t = pc.t;
      for (const g of PH.goats) {
        if (!PH.live(g) || gold(g) || g.eyeId === pc.id || g.st === "flee" || PH.tileAt(g.x, g.y) === "pen" || PH.dist(g, f.eye) > K.reach) continue;
        g.eyeId = pc.id; flee(PH, g, f.eye, K.run + 1, "eek!"); g.fear = Math.max(g.fear, K.fear); PH.see("eye-scare");
      }
      for (const g of PH.goats) if (gold(g) && PH.live(g) && PH.dist(g, f.eye) <= K.reach && g.eyeId !== pc.id) { g.eyeId = pc.id; PH.see("gold-brave"); }
      if (pc.t >= K.open) { pc.phase = "idle"; pc.next = K.every; f.eye = null; }
    }
    // ---- a running goat follows its path, then stands (AI assumption: 3 seconds at most) ----
    for (const g of PH.goats) {
      if (g.st !== "flee") continue;
      const p = g.fleePath && g.fleePath[0];
      if (!p || (g.fleeT -= dt) <= 0) { g.st = "idle"; g.grace = 1; g.fleePath = null; continue; }
      const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy);
      if (d < .08) { g.fleePath.shift(); continue; }
      const mv = Math.min(d, 4 * dt * TERRAIN.pace(PH.kindOf(PH.tileAt(g.x, g.y)), "herd")); PH.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .02) g.face = Math.sign(dx);
    }
    // ---- Kelly's rule: Boer goats don't faint. AI assumption: they still get scared, but fear stops just short of a faint ----
    for (const g of PH.goats) if (PH.live(g) && g.st !== "fainted" && g.fear >= GOD.noFaint) { g.fear = GOD.noFaint - .01; PH.see("no-faint"); }
    for (const g of PH.goats) if (g.st === "fainted") { g.st = "idle"; g.fear = GOD.noFaint - .01; g.t = 0; }   // safety: never left fainted
  },
  goal(PH) {
    const f = PH.flags, n = PH.flock.filter(gold).length;
    if (f.pc.phase !== "idle") return "The peacock's eye!";
    return PH.flock.length ? `Gold goats ${n} of ${PH.flock.length}` : "Feed goats golden apples";
  },

  // ---------- drawing (low fidelity: plain shapes with names) ----------
  drawWall(ctx, T, px, py, x, y, gd, PH) {   // PLACEHOLDER golden apple tree: a round crown with its apples, labeled
    if (PH.L.map[y][x] !== "A") return false;
    const t = PH.flags.trees.find(t => t.i === y * PH.W + x), cx = px + T / 2, cy = py + T * .45, lw = Math.max(1.5, T / 22);
    ctx.save(); ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(cx, py + T * .9, T * .42, T * .12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#6a4a2a"; ctx.fillRect(cx - T * .07, cy, T * .14, T * .45);
    ctx.fillStyle = "#4f7f34"; ctx.strokeStyle = "#1b1712"; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy - T * .05, T * .4, 0, 7); ctx.fill(); ctx.stroke();
    const n = t ? t.apples : 0;
    for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k - 1) * 1.1, ax = cx + Math.cos(a) * T * .22, ay = cy - T * .05 + Math.sin(a) * T * .2 + T * .12;
      ctx.fillStyle = k < n ? "#f0c030" : "rgba(30,50,20,.45)"; ctx.beginPath(); ctx.arc(ax, ay, T * .085, 0, 7); ctx.fill(); if (k < n) ctx.stroke(); }
    ctx.restore();
    PH.label(n ? "apple tree" : "bare tree", cx, py + T * .92, Math.max(7, T * .17), "#3a2a00", "rgba(255,236,170,.92)");
    return true;
  },
  drawUnder(ctx, T, PH) {
    this.ctx = ctx; this.T = T;
    const f = PH.flags, K = cfg(PH, "peacock"), G = cfg(PH, "gold");
    // the peacock's watch: a dashed blue ring at the pen's mouth (plain goats won't come inside it)
    if (f.peacockIn) PH.ring(f.peacock.x * T, f.peacock.y * T, K.balk * T, "#2f6fb0", .07, true, PH.time * T * .3);
    // gold goats: a gold glow under them, blinking in the last seconds
    for (const g of PH.goats) if (gold(g) && PH.live(g) && g.st !== "saved") {
      if (g.goldT < G.blink && Math.sin(PH.time * 14) < 0) continue;
      ctx.save(); const gl = ctx.createRadialGradient(g.x * T, (g.y + .1) * T, T * .05, g.x * T, (g.y + .1) * T, T * .55); gl.addColorStop(0, "rgba(255,210,60,.85)"); gl.addColorStop(1, "rgba(255,210,60,0)");
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(g.x * T, (g.y + .1) * T, T * .55, 0, 7); ctx.fill(); ctx.restore();
    }
    // the giant eye's reach on the ground
    if (f.eye) { const k = Math.min(1, f.eye.t / .3); ctx.save(); ctx.globalAlpha = .9 * k; PH.ring(f.eye.x * T, f.eye.y * T, K.reach * T, "#7a2a8a", .1, true, -PH.time * T); ctx.restore(); }
  },
  things(list, PH) {
    const f = PH.flags, self = this; if (!f.peacockIn) return;
    // PLACEHOLDER Hera's peacock: a blue body with a fan of eyes on its tail (the hundred eyes of Argus), labeled
    list.push({ y: f.peacock.y + .2, d: () => { const T = self.T, ctx = self.ctx, x = f.peacock.x * T, y = (f.peacock.y + .1) * T, pc = f.pc;
      const fan = pc.phase === "scream" ? 1.35 : pc.phase === "open" ? 1.2 : 1, lw = Math.max(1.5, T / 24);
      ctx.save(); ctx.strokeStyle = "#0b0805"; ctx.lineWidth = lw;
      for (let k = 0; k < 9; k++) { const a = Math.PI + (k + .5) * Math.PI / 9, r = T * .72 * fan, ex = x + Math.cos(a) * r, ey = y - T * .2 + Math.sin(a) * r * .9;
        ctx.strokeStyle = "#2f7a5a"; ctx.lineWidth = lw * 1.4; ctx.beginPath(); ctx.moveTo(x, y - T * .2); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = "#2f8a6a"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(ex, ey, T * .13, T * .1, a, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e8b830"; ctx.beginPath(); ctx.arc(ex, ey, T * .06, 0, 7); ctx.fill(); ctx.fillStyle = "#1a3a8a"; ctx.beginPath(); ctx.arc(ex, ey, T * .032, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#2f6fb0"; ctx.beginPath(); ctx.ellipse(x, y, T * .2, T * .26, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x - T * .06, y - T * .36, T * .1, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e8b830"; ctx.beginPath(); ctx.moveTo(x - T * .15, y - T * .38); ctx.lineTo(x - T * .25, y - T * .34); ctx.lineTo(x - T * .15, y - T * .32); ctx.fill();
      ctx.restore();
      PH.label("peacock", x, y + T * .42, Math.max(8, T * .19), "#fff", "rgba(47,111,176,.92)");
    } });
  },
  draw(ctx, T, PH) {
    const f = PH.flags;
    // the giant eye (PLACEHOLDER): it opens over your herd, looks about, then closes
    if (f.eye) {
      const K = cfg(PH, "peacock"), t = f.eye.t, open = Math.min(1, t / .35, (K.open - t) / .35), x = f.eye.x * T, y = Math.max(1.1, f.eye.y - 1.9) * T, w = T * 1.5, hh = T * .75 * Math.max(.05, open);
      ctx.save(); ctx.lineWidth = Math.max(2, T / 14); ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#fbf6e6";
      ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - hh * 2, x + w, y); ctx.quadraticCurveTo(x, y + hh * 2, x - w, y); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip(); const lx = Math.sin(PH.time * 3) * T * .35;
      ctx.fillStyle = "#2f8a6a"; ctx.beginPath(); ctx.arc(x + lx, y, T * .5, 0, 7); ctx.fill(); ctx.fillStyle = "#e8b830"; ctx.beginPath(); ctx.arc(x + lx, y, T * .3, 0, 7); ctx.fill();
      ctx.fillStyle = "#0b0805"; ctx.beginPath(); ctx.arc(x + lx, y, T * .17, 0, 7); ctx.fill(); ctx.restore(); ctx.restore();
      PH.label("giant eye", x, y + T * .95, Math.max(9, T * .24), "#fff", "rgba(122,42,138,.92)");
    }
  }
};
})();
