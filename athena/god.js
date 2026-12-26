// ============================================================
//  ATHENA's own rules for the shared engine, drawn with Kelly's art (art/clean/). Athena is she/her. Every number lives
//  in levels.js (GOD.owl, GOD.fog, GOD.gorgon, GOD.arachne, GOD.kids, GOD.shade, GOD.route, and per map in LEVELS).
//  Kelly's rules (voice, Dec 25):
//   - "It has a baby in this level, so there's a baby that walks around. Like you can make baby goats walk around."
//   - "there's a bunch of loom walls, there's a bunch of olive hedges, there's a movable wall, there's Athena's power up,
//     which coincides with the taunt with the owls." "Oh, I'll let you hide the map... obscure it however you need."
//   - "Her goats don't faint, but they have babies, and then the babies wander around away from their mother, so you have
//     to collect them separately."
//  AI assumptions: how the map is hidden (night fog with a small light round the shepherd and a dim memory of where you
//  have been), how the owl reveals it, the sapling and agora, the feathers, how the kids come and stray, that adults still get scared and that kids can faint, Arachne, the Gorgon statue,
//  the loom beat, and every timing and size.
// ============================================================
(() => {
const A = "art/clean/";
// Kelly's art in two pictures: sprites.png (her poses and strips, frames side by side) and tiles.png (her olive hedges and looms).
// h = drawn height in tiles (AI assumption: a goat is about a tile tall, Athena about two).
const SP = {
  athena: { src: "athena", n: 1, h: 1.95 }, walk: { src: "athena-walk", n: 2, h: 1.85, fps: 3 }, wait: { src: "athena-wait", n: 1, h: 1.95 },
  power: { src: "athena-power", n: 5, h: 2.0 }, owl: { src: "owl", n: 5, h: 1.5 }, angora: { src: "angora", n: 1, h: 1.02 },
  bleat: { src: "bleat", n: 5, h: 1.02 }, kid: { src: "kid", n: 2, h: .7, fps: 6 }
};
const ATLAS = {"athena": [0, 0, 169, 300], "athena-wait": [171, 0, 151, 300], "athena-walk": [324, 0, 312, 270], "athena-power": [0, 302, 1350, 160], "owl": [0, 464, 775, 150], "angora": [777, 464, 138, 150], "bleat": [0, 616, 925, 140], "kid": [927, 616, 304, 120]};
const TILES = {"hedge-border": [0, 0, 128, 128], "hedge": [130, 0, 128, 128], "loom": [260, 0, 128, 128], "loom-1": [390, 0, 128, 128], "loom-2": [520, 0, 128, 128], "loom-3": [650, 0, 128, 128], "loom-4": [0, 130, 128, 128], "loom-5": [130, 130, 128, 128], "loom-6": [260, 130, 128, 128], "loom-7": [390, 130, 128, 128], "loom-8": [520, 130, 128, 128], "loom-9": [650, 130, 128, 128]};
const img = src => { const im = new Image(); im.onload = () => { im.ok = true; }; im.src = A + src; return im; };
const SHEET = img("sprites.png"), TSHEET = img("tiles.png");
// her loom pack, frames 1 to 6 (empty, part woven, owl, Athena, goats, owl at night) and her loom square for the plain looms;
// frames 7 to 9 (frayed, webbed with spiders, purple web with spider) for Arachne's looms
const LOOMS = ["loom-1", "loom-2", "loom-3", "loom-4", "loom-5", "loom-6", "loom"], ARACHNE = ["loom-7", "loom-8"];
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
const TAUNTS = ["Hoo! Lost in the dark, shepherd?", "Hoo-hoo! I can see every goat. Can you?", "Wisdom sees in the dark. Hoo!", "Hoo! Your goats are hiding from you."];   // AI assumption: the owl's taunt
const cfg = (PH, k) => Object.assign({}, GOD[k], PH.L[k]);

function sprite(ctx, T, key, k, x, footY, flip, scale = 1) {
  const S = SP[key], R = ATLAS[S.src]; if (!SHEET.ok || !SHEET.width || !R) return false;
  const fw = R[2] / S.n, fh = R[3], dh = S.h * T * scale, dw = dh * fw / fh;
  ctx.save(); ctx.translate(x, footY); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(SHEET, R[0] + (k % S.n) * fw, R[1], fw, fh, -dw / 2, -dh, dw, dh); ctx.restore(); return true;
}
function tile(ctx, T, name, px, py) {
  const R = TILES[name]; if (!TSHEET.ok || !TSHEET.width || !R) return false;
  ctx.drawImage(TSHEET, R[0], R[1], R[2], R[3], px - T * .02, py - T * .02, T * 1.04, T * 1.04); return true;
}
const frameAt = (key, t) => Math.floor(t * (SP[key].fps || 6)) % SP[key].n;

window.GOD_HOOK = {
  init(PH) {
    const f = PH.flags, W = PH.W, H = PH.H, L = PH.L, O = cfg(PH, "owl");
    f.seen = new Uint8Array(W * H); f.fc = null; f.revealT = 0; f.route = null; f.planted = false; f.spun = 0; f.saidStone = 0;
    f.owl = { st: "perch", t: 0, x: 0, y: 0, k: 0 }; f.owlNext = O.first; f.pose = "stand"; f.powerT = 0; f.taunt = 0;
    f.agora = null; f.statues = []; f.arachne = []; f.loomSlots = [];
    L.map.forEach((r, y) => [...r].forEach((c, x) => { const i = y * W + x;
      if (c === "A") f.agora = { i, x: x + .5, y: y + .5 };
      if (c === "Y") f.statues.push({ i, x: x + .5, y: y + .5, dir: -1, t: 0, gaze: [], re: 0 });
      if (c === "Z") f.arachne.push(i);
      if (c === "W" || c === "V") f.loomSlots.push(i); }));
    f.arNext = cfg(PH, "arachne").every;
    // the hidden map: the shepherd's own corner is known from the start (AI assumption)
    f.light = L.fogLight || GOD.fog.light;
    // expecting mothers: spread through the herd (AI assumption)
    const K = cfg(PH, "kids"), gs = PH.goats.slice(), n = Math.min(K.mothers, gs.length);
    f.moms = [];
    for (let k = 0; k < n; k++) { const g = gs[Math.floor((k + .5) * gs.length / n)]; g.mom = { due: K.dueMin + Math.random() * (K.dueMax - K.dueMin), bleat: -1, kid: null }; f.moms.push(g); }
    if (PH.god) { PH.god.lx = PH.god.x; PH.god.ly = PH.god.y; PH.god.face = 1; }
    PH.setDark(true, 999, 0, { hideMap: true });   // the engine's own mini-map shows everything, so this level draws its own (only what you've seen)
  },
  focus(fo, PH) {
    const f = PH.flags;
    if (fo === "agora") return f.agora;
    if (fo === "gorgon") return f.statues[0] ? { x: f.statues[0].x, y: f.statues[0].y } : null;
    if (fo === "arachne") return f.arachne.length ? PH.ctr(f.arachne[0]) : null;
    if (fo === "kid") return f.moms[0];
    if (fo === "marble") { const l = PH.pushWalls.list().map(i => PH.ctr(i)); l.sort((a, b) => PH.dist(a, PH.hero) - PH.dist(b, PH.hero)); return l[0]; }
    return null;
  },
  penLock(PH) {
    const f = PH.flags; if (!f || f.planted) return "";
    return PH.hero.items.sapling ? "Plant Athena's olive sapling in the agora, beside her, to open the pen." : "The pen opens once Athena's olive sapling is planted in the agora. Find the sapling in the dark maze.";
  },
  pickup(p, PH) {
    const f = PH.flags;
    if (p.type === "feather") { f.route = { t: GOD.route.secs, path: null, re: 0 }; PH.see("feather-route"); PH.say("An owl feather! A golden trail shows your way for a few seconds."); }
    if (p.type === "sapling") { PH.see("sapling"); PH.say("You have Athena's olive sapling. Carry it to the agora, beside Athena, and plant it to open the pen."); }
  },
  step(dt, PH) {
    const f = PH.flags, h = PH.hero, W = PH.W, H = PH.H, god = PH.god, O = cfg(PH, "owl");
    // ---- the hidden map (AI assumption): mark what the light round the shepherd touches ----
    const r = f.light, x0 = Math.max(0, Math.floor(h.x - r)), x1 = Math.min(W - 1, Math.ceil(h.x + r)), y0 = Math.max(0, Math.floor(h.y - r)), y1 = Math.min(H - 1, Math.ceil(h.y + r));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (Math.hypot(x + .5 - h.x, y + .5 - h.y) <= r) f.seen[y * W + x] = 1;
    // ---- Athena's power-up and the owl's taunt (Kelly's rule); the reveal and every timing are AI assumption ----
    const owl = f.owl, spear = () => ({ x: god.x + .9 * (god.face || 1), y: god.y - 1.5 });
    f.taunt = Math.max(0, f.taunt - dt);
    if (owl.st === "perch" && god && f.pose === "stand" && (f.owlNext -= dt) <= 0) { f.pose = "power"; f.powerT = 0; god.stopT = 1e9; PH.see("power"); PH.popBig(god.x, god.y - .8, "Power-up!"); }
    if (f.pose === "power" && (f.powerT += dt) >= O.pose) {
      const s = spear(); Object.assign(owl, { st: "fly", x: s.x, y: s.y, t: 0 }); f.pose = "wait"; f.taunt = 3.2; f.tauntText = TAUNTS[(Math.random() * TAUNTS.length) | 0];
      PH.see("owl-launch"); PH.see("taunt"); PH.popBig(s.x, s.y, "Hoo!");
      PH.say(`Athena's owl: "${f.tauntText}" Its eyes will light up the whole maze for ${O.reveal} seconds.`);
    }
    if (owl.st !== "perch") {
      owl.t += dt;
      const above = { x: h.x, y: h.y - 2.1 }, home = god ? spear() : above;
      const fly = (to, sp) => { const dx = to.x - owl.x, dy = to.y - owl.y, d = Math.hypot(dx, dy), mv = Math.min(d, sp * dt); if (d > .001) { owl.x += dx / d * mv; owl.y += dy / d * mv; owl.face = dx >= 0 ? 1 : -1; } return d - mv < .25; };
      if (owl.st === "fly" && fly(above, O.fly)) { owl.st = "beam"; owl.t = 0; f.revealT = O.reveal; PH.see("owl-reveal"); PH.say("The owl's eyes beam down: the whole maze is lit. Look for your goats!"); }
      if (owl.st === "beam") { owl.x += (above.x - owl.x) * Math.min(1, dt * 6); owl.y += (above.y - owl.y) * Math.min(1, dt * 6); if (owl.t >= O.reveal) { owl.st = "home"; owl.t = 0; PH.see("owl-done"); } }
      if (owl.st === "home" && fly(home, O.fly * .8)) { owl.st = "perch"; f.pose = "stand"; if (god) god.stopT = 0; f.owlNext = O.every; PH.see("owl-home"); }
    }
    f.revealT = Math.max(0, f.revealT - dt);
    if (f.revealT > 0) f.seen.fill(1);   // what the owl lit stays remembered
    // ---- the Gorgon statue (AI assumption, from her spec): turns, and a goat in its gaze turns to stone ----
    const G = cfg(PH, "gorgon");
    for (const s of f.statues) {
      s.t -= dt; s.re -= dt;
      if (s.t <= 0) { for (let k = 1; k <= 4; k++) { const d = (s.dir + k) % 4, [dx, dy] = N4[[0, 2, 1, 3][d]]; if (!PH.heroBlocks(PH.grid[s.i + dy * W + dx])) { s.dir = d; break; } } s.t = G.turn; s.re = 0; PH.see("gorgon-turn"); }
      if (s.re <= 0) { s.re = .2; s.gaze = []; if (s.dir >= 0) { const [dx, dy] = N4[[0, 2, 1, 3][s.dir]]; let x = s.i % W, y = (s.i / W) | 0; for (let k = 0; k < G.reach; k++) { x += dx; y += dy; const i = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || PH.heroBlocks(PH.grid[i]) || PH.grid[i] === "pen") break; s.gaze.push(i); } } }
      for (const g of PH.goats) {
        if (!PH.live(g) || g.st === "fainted" || g.stoneT > 0 || (g.stoneImm || 0) > 0 || g.hidden || !s.gaze.includes(PH.idx(g.x, g.y))) continue;
        PH.flockRemove(g); g.st = "idle"; g.stoneT = G.stone; g.stunT = G.stone; g.fear = 0; PH.see("gorgon-stone"); PH.pop(g.x, g.y, "stone!");
        if (PH.time - f.saidStone > 6) { f.saidStone = PH.time; PH.say("The Gorgon's gaze turned a goat to stone! It wakes in a moment; go back for it."); }
      }
    }
    for (const g of PH.goats) {
      if (g.stoneT > 0 && (g.stoneT -= dt) <= 0) { g.stoneT = 0; g.stoneImm = G.immune; PH.see("gorgon-thaw"); PH.pop(g.x, g.y, "phew"); }
      else if (g.stoneImm > 0) g.stoneImm -= dt;
    }
    // ---- Arachne spins another web beside her looms or her webs (AI assumption) ----
    const AR = cfg(PH, "arachne");
    if (f.arachne.length && f.spun < AR.more && (f.arNext -= dt) <= 0) {
      f.arNext = AR.every; const pb = PH.penBox, cand = [];
      for (let i = 0; i < W * H; i++) {
        if (PH.grid[i] !== "floor" || PH.grp[i] || (f.agora && f.agora.i === i)) continue;
        const x = i % W, y = (i / W) | 0; if (x >= pb.x - 1 && x <= pb.x + pb.w + 1 && y >= pb.y - 1 && y <= pb.y + pb.h) continue;
        if (PH.pickups.some(p => !p.taken && PH.idx(p.x, p.y) === i)) continue;
        if (N4.some(([dx, dy]) => { const n = i + dy * W + dx; return PH.grid[n] === "web" || f.arachne.includes(n); })) cand.push(i);
      }
      if (cand.length) { const i = cand[(Math.random() * cand.length) | 0]; PH.grid[i] = "web"; f.spun++; PH.see("arachne-spin"); const c = PH.ctr(i); PH.pop(c.x, c.y, "web!"); }
    }
    // ---- the olive sapling and the agora (AI assumption, from her spec) ----
    if (!f.planted && f.agora && h.items.sapling && PH.dist(h, f.agora) < .75) {
      f.planted = true; PH.see("plant"); PH.popBig(f.agora.x, f.agora.y, "Planted!");
    }
    if (f.planted) { const S = GOD.shade; for (const g of PH.goats) if (PH.live(g) && g.st !== "fainted" && PH.dist(g, f.agora) < S.radius) { g.fear = Math.max(0, g.fear - S.calm * dt); PH.see("olive-shade"); } }
    // ---- angora kids (Kelly's rule: kids walk around); how they come and count is AI assumption ----
    const K = cfg(PH, "kids");
    for (const g of f.moms) {
      const m = g.mom; if (m.bleat >= 3 || !PH.live(g)) continue;
      if (m.bleat < 0) {
        if (PH.dist(h, g) < K.near && (g.st === "idle" || g.st === "follow") && !(g.stunT > 0) && g.fear < 40 && PH.lane(PH.tileAt(g.x, g.y))) m.due -= dt;
        if (m.due <= 0) { m.bleat = 0; g.stunT = K.bleat; PH.see("bleat"); PH.pop(g.x, g.y, "baa-aa!"); }
        continue;
      }
      m.bleat += dt;
      if (m.bleat >= 1.5 && !m.kid) {   // the "pop": a kid appears beside her (drawn in her strip until it ends)
        let x = g.x - (g.face || 1) * .45, y = g.y; if (PH.goatBlocks(PH.tileAt(x, y))) { x = g.x; y = g.y; }
        m.kid = { x, y, fear: 0, st: "idle", t: 0, face: g.face || 1, grace: 1.5, lullT: 0, kid: true, mother: g, hidden: true, pf: 0, strayT: 0 };
        m.kid.stunT = K.bleat - 1.5 + .05;   // it stays put, out of reach, until the strip ends
        PH.goats.push(m.kid); PH.see("kid-pop");
      }
      if (m.bleat >= K.bleat) { m.bleat = 3; if (m.kid) { m.kid.hidden = false; m.kid.strayT = K.stray; m.kid.lullT = K.stray; } PH.see("kid"); PH.say("An angora kid! It wanders off away from its mother: go back and collect it on its own. It counts like any goat."); }
    }
    for (const k of PH.goats) {
      if (!k.kid || k.hidden || !PH.live(k)) continue;
      // easily scared: fear builds faster
      if (k.st !== "fainted") { const d = k.fear - (k.pf ?? k.fear); if (d > 0) k.fear = Math.min(100, k.fear + d * (K.fear - 1)); }
      k.pf = k.fear;
      if (k.strayT > 0) k.strayT -= dt;
      // Kelly's rule: kids wander around away from their mother, so you collect them separately (they never join her).
      // AI assumption: for its first few seconds (K.stray) a kid trots off and can't be picked up yet; after that it is
      // collected like any goat when you walk up to it, and while loose it keeps wandering, never back towards her.
      if (k.st !== "idle" || k.stunT > 0 || (k.lullT > 0 && !(k.strayT > 0))) { k.wTo = null; continue; }
      const mom = k.mother, away = mom && mom.st !== "saved" && mom.st !== "dead";
      if (!k.wTo || (k.wT -= dt) <= 0 || PH.dist(k, k.wTo) < .06) {
        const c = PH.idx(k.x, k.y), here = away ? PH.dist(PH.ctr(c), mom) : 0;
        const opts = N4.map(([dx, dy]) => c + dy * W + dx).filter(n => PH.goatPass(n) && PH.lane(PH.grid[n]) && PH.grid[n] !== "pen");
        // close to her (or still straying): only steps that take it farther from her, when there are any
        const far = away && (k.strayT > 0 || here < K.stray2) ? opts.filter(n => PH.dist(PH.ctr(n), mom) > here + .01) : [];
        const pick = far.length ? far : opts.filter(n => !away || PH.dist(PH.ctr(n), mom) >= Math.min(here, K.stray2) - .01);
        const use = pick.length ? pick : opts;
        k.wTo = use.length ? PH.ctr(use[(Math.random() * use.length) | 0]) : PH.ctr(c); k.wT = k.strayT > 0 ? .8 : 1.2 + Math.random() * 1.8;
      }
      const dx = k.wTo.x - k.x, dy = k.wTo.y - k.y, d = Math.hypot(dx, dy), sp = K.wander * (k.strayT > 0 ? 1.6 : 1);
      if (d > .02) { const mv = Math.min(d, sp * dt * TERRAIN.pace(PH.kindOf(PH.tileAt(k.x, k.y)), "herd")); PH.goatMove(k, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .02) k.face = Math.sign(dx); PH.see("kid-wander"); if (away && PH.dist(k, mom) > K.stray2 - .5) PH.see("kid-away"); }
    }
    // ---- Kelly's rule: her (adult angora) goats don't faint. AI assumption: they still get scared (they freeze and can
    //      lose your trail) but fear stops just short of a faint; the engine faints a goat only at 100 ----
    for (const g of PH.goats) if (!g.kid && PH.live(g) && g.st !== "fainted" && g.fear >= GOD.noFaint) { g.fear = GOD.noFaint - .01; PH.see("no-faint"); }
    for (const g of PH.goats) if (!g.kid && g.st === "fainted") { g.st = "idle"; g.fear = GOD.noFaint - .01; g.t = 0; }   // safety: never left fainted
    // ---- the feather's golden route (AI assumption) ----
    if (f.route) { f.route.t -= dt; if (f.route.t <= 0) f.route = null; else if ((f.route.re -= dt) <= 0) { f.route.re = .4; f.route.path = this.routeTo(PH); } }
  },
  // where the feather points: the sapling, then the agora, then the pen if you lead goats, otherwise the nearest lost goat
  routeTo(PH) {
    const f = PH.flags, h = PH.hero, W = PH.W, goal = new Set();
    let goatsOnly = false;
    if (!f.planted) { const s = PH.pickups.find(p => p.type === "sapling" && !p.taken); goal.add(s ? PH.idx(s.x, s.y) : f.agora.i); }
    else if (PH.flock.length) { for (let i = 0; i < W * PH.H; i++) if (PH.grid[i] === "pen" || PH.grid[i] === "shrine") goal.add(i); goatsOnly = true; }
    else for (const g of PH.goats) if (PH.live(g) && g.st !== "follow" && !g.hidden) goal.add(PH.idx(g.x, g.y));
    if (!goal.size) return null;
    const s0 = PH.idx(h.x, h.y), prev = new Map([[s0, -1]]), q = [s0];
    const pass = i => goal.has(i) || (goatsOnly ? !PH.goatBlocks(PH.grid[i]) : !PH.heroBlocks(PH.grid[i]));
    for (let k = 0; k < q.length; k++) { const c = q[k];
      if (goal.has(c)) { const out = []; for (let n = c; n >= 0; n = prev.get(n)) out.push(PH.ctr(n)); return out.reverse(); }
      for (const [dx, dy] of N4) { const n = c + dy * W + dx; if (!prev.has(n) && pass(n)) { prev.set(n, c); q.push(n); } } }
    return null;
  },
  goal(PH) {
    const f = PH.flags;
    if (!f.planted) return PH.hero.items.sapling ? "Plant the sapling in the agora" : "Find the olive sapling";
    if (f.owl.st === "fly" || f.owl.st === "beam") return "The owl lights the maze!";
    return `Owl in ${Math.max(0, Math.ceil(f.owlNext))} s`;
  },

  // ---------- drawing ----------
  drawWall(ctx, T, px, py, x, y, gd, PH) {
    const W = PH.W, H = PH.H, c = PH.L.map[y][x], i = y * W + x, f = PH.flags;
    ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(px + T * .04, py + T * .12, T * .96, T * .9);
    if (gd) return tile(ctx, T, "loom", px, py);   // a weaving loom, shut (her loom square, with its shuttle)
    if (c === "Y") return this.drawStatue(ctx, T, px, py, f.statues.find(s => s.i === i), PH);
    if (c === "Z") return tile(ctx, T, f.arachne[0] === i ? "loom-9" : ARACHNE[hash(x, y) % ARACHNE.length], px, py);
    if (c === "X") return tile(ctx, T, LOOMS[hash(x, y) % LOOMS.length], px, py);
    return tile(ctx, T, x === 0 || y === 0 || x === W - 1 || y === H - 1 ? "hedge-border" : "hedge", px, py);
  },
  // STAND-IN Gorgon statue (AI assumption, for Kelly to draw): a stone bust with snake hair on a plinth, looking the way her gaze goes
  drawStatue(ctx, T, px, py, s, PH) {
    if (!tile(ctx, T, "hedge", px, py)) { ctx.fillStyle = "#46632f"; ctx.fillRect(px, py, T, T); }
    const cx = px + T / 2, cy = py + T * .5, lw = Math.max(1.5, T / 22);
    ctx.save(); ctx.strokeStyle = "#1b1712"; ctx.lineWidth = lw;
    ctx.fillStyle = "#c9c2b4"; ctx.beginPath(); ctx.rect(px + T * .2, py + T * .66, T * .6, T * .24); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 7; k++) { const a = Math.PI + k * Math.PI / 6, r = T * .3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * T * .18, cy - T * .06 + Math.sin(a) * T * .18);
      ctx.quadraticCurveTo(cx + Math.cos(a) * r * 1.2 + Math.sin(PH.time * 3 + k) * T * .04, cy - T * .06 + Math.sin(a) * r * 1.2, cx + Math.cos(a + .25) * r, cy - T * .06 + Math.sin(a + .25) * r); ctx.strokeStyle = "#6f7f5a"; ctx.lineWidth = lw * 1.6; ctx.stroke(); }
    ctx.fillStyle = "#d8d2c4"; ctx.strokeStyle = "#1b1712"; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy - T * .06, T * .18, 0, 7); ctx.fill(); ctx.stroke();
    if (s && s.dir >= 0) { const [dx, dy] = N4[[0, 2, 1, 3][s.dir]]; ctx.fillStyle = "#e4d23a"; for (const o of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + dx * T * .07 + (dy ? o : 0) * T * .06, cy - T * .08 + dy * T * .06 + (dx ? 0 : 0), T * .035, 0, 7); ctx.fill(); }
      ctx.strokeStyle = "rgba(228,210,58,.9)"; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(cx + dx * T * .22, cy - T * .06 + dy * T * .22); ctx.lineTo(cx + dx * T * .46, cy - T * .06 + dy * T * .46); ctx.stroke(); }
    ctx.restore();
    PH.label("Gorgon", cx, py + T * .9, Math.max(7, T * .18), "#fff", "rgba(80,90,60,.9)");
    return true;
  },
  drawUnder(ctx, T, PH) {
    this.ctx = ctx; this.T = T;
    const f = PH.flags, W = PH.W, g = PH.grid;
    // Arachne's webs across the lanes (AI-made overlay on the grove path)
    for (let i = 0; i < W * PH.H; i++) {
      if (g[i] !== "web") continue; const px = (i % W) * T, py = ((i / W) | 0) * T, cx = px + T / 2, cy = py + T / 2;
      ctx.save(); ctx.strokeStyle = "rgba(245,245,255,.85)"; ctx.lineWidth = Math.max(1, T / 40);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * T * .5, cy + Math.sin(a) * T * .5); ctx.stroke(); }
      for (const r of [.14, .26, .38]) { ctx.beginPath(); for (let k = 0; k <= 8; k++) { const a = k * Math.PI / 4, rr = T * r * (k % 2 ? .9 : 1); ctx[k ? "lineTo" : "moveTo"](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } ctx.stroke(); }
      ctx.restore();
    }
    // the weaving looms' open slots: a dashed frame on the path, pulsing just before the beat
    const beat = PH.ev.find(e => e.type === "shift"), soon = beat && beat.next != null && beat.next < 2.5;
    for (const i of f.loomSlots) { if (g[i] === "wall") continue; const px = (i % W) * T, py = ((i / W) | 0) * T;
      ctx.save(); ctx.setLineDash([T * .12, T * .09]); ctx.lineWidth = Math.max(1.5, T / 24); ctx.strokeStyle = soon ? `rgba(240,200,90,${.6 + .4 * Math.sin(PH.time * 12)})` : "rgba(150,90,40,.7)";
      ctx.strokeRect(px + T * .1, py + T * .1, T * .8, T * .8); ctx.restore(); }
    // the agora (STAND-IN): a round marble floor
    if (f.agora) { const x = f.agora.x * T, y = f.agora.y * T; ctx.save(); ctx.fillStyle = "#ece6d6"; ctx.strokeStyle = "#7a6a4a"; ctx.lineWidth = Math.max(1.5, T / 22);
      ctx.beginPath(); ctx.arc(x, y, T * .44, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, T * .28, 0, 7); ctx.stroke(); ctx.restore();
      if (!f.planted) PH.label("agora", x, y + T * .32, Math.max(7, T * .18), "#3a2a00", "rgba(255,240,200,.9)"); }
    // the Gorgon's gaze: a pale green-gold stripe down the lane she looks at
    for (const s of f.statues) for (const i of s.gaze) { const px = (i % W) * T, py = ((i / W) | 0) * T; ctx.fillStyle = `rgba(200,220,90,${.16 + .06 * Math.sin(PH.time * 5)})`; ctx.fillRect(px, py, T + .5, T + .5); }
  },
  things(list, PH) {
    const f = PH.flags, self = this;
    // the olive tree that grows from the planted sapling (STAND-IN): a trunk and a silver-green crown, labeled
    if (f.planted && f.agora) list.push({ y: f.agora.y + .1, d: () => { const T = self.T, ctx = self.ctx, x = f.agora.x * T, y = f.agora.y * T;
      ctx.save(); ctx.fillStyle = "#6a4a2a"; ctx.fillRect(x - T * .06, y - T * .5, T * .12, T * .55);
      ctx.fillStyle = "#7f9a5a"; ctx.strokeStyle = "#1b1712"; ctx.lineWidth = Math.max(1.5, T / 22); for (const [ox, oy, r] of [[0, -.85, .38], [-.3, -.62, .28], [.3, -.62, .28]]) { ctx.beginPath(); ctx.arc(x + ox * T, y + oy * T, r * T, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = "#3c4a2a"; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * 1.1) * T * .26, y - T * .78 + Math.sin(k * 1.7) * T * .18, T * .035, 0, 7); ctx.fill(); }
      ctx.restore(); PH.ring(x, y, GOD.shade.radius * T, "#5a8a3a", .04, true, PH.time * T * .3); PH.label("olive tree", x, y + T * .3, Math.max(7, T * .18), "#fff", "rgba(70,100,40,.9)"); } });
    // Arachne (STAND-IN, AI assumption): a weaver-spider token sitting on her purple loom
    if (f.arachne.length) { const c = PH.ctr(f.arachne[0]); list.push({ y: c.y + .3, d: () => { const T = self.T, ctx = self.ctx, x = c.x * T, y = (c.y - .55) * T;
      ctx.save(); ctx.strokeStyle = "#1b1712"; ctx.lineWidth = Math.max(1.5, T / 26);
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + s * T * .2, y - T * .14 + k * T * .08, x + s * T * .3, y + T * .02 + k * T * .07 + Math.sin(PH.time * 4 + k) * T * .02); ctx.stroke(); }
      ctx.fillStyle = "#6a3a8a"; ctx.beginPath(); ctx.ellipse(x, y, T * .13, T * .11, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#e9d6f5"; ctx.beginPath(); ctx.arc(x, y - T * .13, T * .07, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      PH.label("Arachne", x, y - T * .3, Math.max(7, T * .18), "#fff", "rgba(106,58,138,.9)"); } }); }
  },
  drawGoat(ctx, T, g, PH) {
    if (g.hidden) return true;   // a kid not yet popped in: her mother's strip draws it
    const kid = !!g.kid, x = g.x * T, foot = (g.y + .3) * T, flip = g.face < 0, stone = g.stoneT > 0;
    const moving = Math.hypot(g.x - (g.dlx ?? g.x), g.y - (g.dly ?? g.y)) > .002; g.dlx = g.x; g.dly = g.y;
    if (!stone && (g.st === "fainted" || g.fear > 50)) {
      if (!kid) return false;   // the shared scared goat (still to draw for the angora goats; Kelly's rule: they never faint)
      const im = PH.art("../ph/art/clean/" + (g.st === "fainted" ? "goat-faint.png" : "goat-scared.png")); if (!im) return false;
      PH.drawFeet(im, x, foot, T * (g.st === "fainted" ? .5 : .7), flip); return true;
    }
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(x, foot, T * (kid ? .2 : .3), T * .09, 0, 0, 7); ctx.fill();
    if (stone && "filter" in ctx) ctx.filter = "grayscale(1) brightness(.85) contrast(1.2)";
    let ok;
    if (g.mom && g.mom.bleat >= 0 && g.mom.bleat < 3) ok = sprite(ctx, T, "bleat", Math.min(4, [0, .5, 1.1, 1.5, 2.1].filter(t => g.mom.bleat >= t).length - 1), x + (flip ? 1 : -1) * T * .22, foot, flip, 1.28);
    else if (kid) ok = sprite(ctx, T, "kid", moving ? frameAt("kid", PH.time + g.x * .1) : 1, x, foot, flip);
    else { const hop = moving && !stone ? Math.abs(Math.sin(PH.time * 9 + g.x)) * T * .07 : 0; ok = sprite(ctx, T, "angora", 0, x, foot - hop, flip); }   // STAND-IN walk: a little hop until Kelly draws an angora walk
    if (stone && "filter" in ctx) ctx.filter = "none";
    if (!ok) return false;
    const hh = T * (kid ? .72 : 1.05);
    if (stone) PH.label("stone", x, foot + T * .2, Math.max(7, T * .18), "#fff", "rgba(90,90,90,.9)");
    if (g.st === "idle" && !stone) { ctx.fillStyle = "#f3efe0"; ctx.globalAlpha = .5 + .5 * Math.sin(PH.time * 4); ctx.font = `700 ${T * .32}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.fillText("?", x, foot - hh - T * .05); ctx.globalAlpha = 1; ctx.textAlign = "start"; }
    if (g.fear > 2) { const w = T * .6, fr = Math.min(1, g.fear / 100), bh = Math.max(3, T / 10); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(x - w / 2, foot - hh - bh - 2, w, bh); ctx.fillStyle = fr > .6 ? "#d2452b" : "#e3b23c"; ctx.fillRect(x - w / 2, foot - hh - bh - 2, w * fr, bh); }
    return true;
  },
  drawGod(ctx, T, god, PH) {
    const f = PH.flags, x = god.x * T, foot = (god.y + .38) * T, dx = god.x - god.lx, moving = Math.hypot(dx, god.y - god.ly) > .001;
    if (Math.abs(dx) > .001) god.face = Math.sign(dx); god.lx = god.x; god.ly = god.y;
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(x, foot, T * .4, T * .13, 0, 0, 7); ctx.fill();
    let ok;
    if (f.pose === "power") { ctx.save(); const gl = ctx.createRadialGradient(x, foot - T, T * .2, x, foot - T, T * 1.7); gl.addColorStop(0, "rgba(255,220,120,.55)"); gl.addColorStop(1, "rgba(255,220,120,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, foot - T, T * 1.7, 0, 7); ctx.fill(); ctx.restore();
      ok = sprite(ctx, T, "power", Math.min(4, Math.floor(f.powerT / (cfg(PH, "owl").pose / 5))), x, foot, god.face < 0); }
    else if (f.pose === "wait") ok = sprite(ctx, T, "wait", 0, x, foot, god.face < 0);
    else if (moving) ok = sprite(ctx, T, "walk", frameAt("walk", PH.time), x, foot, god.face < 0);
    else ok = sprite(ctx, T, "athena", 0, x, foot, god.face < 0);
    if (!ok) return false;
    PH.label("Athena", x, foot - T * 2.05, Math.max(9, T * .24), "#2a1a00", "rgba(246,236,210,.95)");
    return true;
  },
  // after everyone: the night fog, then the owl, the feather's trail and the sapling you carry over it, then this level's mini-map
  draw(ctx, T, PH) {
    const f = PH.flags, W = PH.W, H = PH.H, h = PH.hero, F = GOD.fog;
    if (PH.state === "intro") return;   // the intro shows the whole maze (Kelly: "introduce you to the map")
    // ---- the night fog (AI assumption): 4 pixels a tile, smoothed when it is drawn ----
    const S = 4; if (!f.fc) { f.fc = document.createElement("canvas"); f.fc.width = W * S; f.fc.height = H * S; }
    const fx = f.fc.getContext("2d"), rk = Math.min(1, f.revealT / .6);
    fx.globalCompositeOperation = "source-over"; fx.clearRect(0, 0, W * S, H * S);
    for (let i = 0; i < W * H; i++) { const a = (f.seen[i] ? F.seen : F.dark) * (1 - rk) + F.lit * rk; fx.fillStyle = `rgba(8,10,30,${a.toFixed(3)})`; fx.fillRect((i % W) * S, ((i / W) | 0) * S, S, S); }
    fx.globalCompositeOperation = "destination-out"; const R = f.light * S, gr = fx.createRadialGradient(h.x * S, h.y * S, R * .5, h.x * S, h.y * S, R * 1.05);
    gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); fx.fillStyle = gr; fx.beginPath(); fx.arc(h.x * S, h.y * S, R * 1.05, 0, 7); fx.fill();
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(f.fc, 0, 0, W * T, H * T); ctx.restore();
    // ---- the feather's golden trail ----
    if (f.route && f.route.path) { ctx.save(); ctx.fillStyle = `rgba(255,210,90,${Math.min(1, f.route.t)})`; ctx.strokeStyle = "rgba(60,30,0,.6)"; ctx.lineWidth = 1;
      f.route.path.forEach((p, k) => { if (k === 0) return; const r = T * (.07 + .03 * Math.sin(PH.time * 6 - k * .7)); ctx.beginPath(); ctx.arc(p.x * T, p.y * T, r, 0, 7); ctx.fill(); ctx.stroke(); }); ctx.restore(); }
    // ---- the sapling you carry ----
    if (h.items.sapling && !f.planted) PH.token(h.x * T + T * .35, (h.y - 1.25) * T, T * .16, "#6a9a3a", "tri", "sapling");
    // ---- the owl (Kelly's 5 frames: flying, glowing, halo, eyes beaming, sparkle) ----
    const owl = f.owl;
    if (owl.st !== "perch") {
      const k = owl.st === "fly" ? frameAt("owl", owl.t * .5) % 2 : owl.st === "beam" ? (owl.t < .35 ? 1 : owl.t < .7 ? 2 : 3) : owl.t < .5 ? 4 : frameAt("owl", owl.t * .5) % 2;
      if (owl.st === "beam" && owl.t >= .7) { ctx.save(); const gx = owl.x * T, gy = (owl.y + .1) * T, gl = ctx.createRadialGradient(gx, gy + T * 1.6, T * .2, gx, gy + T * 1.6, T * 2.4); gl.addColorStop(0, "rgba(255,230,140,.35)"); gl.addColorStop(1, "rgba(255,230,140,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(gx, gy + T * 1.6, T * 2.4, 0, 7); ctx.fill(); ctx.restore(); }
      sprite(ctx, T, "owl", k, owl.x * T, (owl.y + .75) * T, owl.face < 0);
      if (f.taunt > 0) PH.label(`"${f.tauntText}"`, owl.x * T, (owl.y - .95) * T, Math.max(10, T * .24), "#2a1a00", "rgba(255,244,214,.96)");
    }
    // ---- this level's mini-map (AI assumption): only what you have seen; goats only in your light or the owl's ----
    const c = ctx.canvas, dpr = Math.min(window.devicePixelRatio || 1, 2), VW = c && typeof c.width === "number" ? c.width / dpr : 0, VH = c && typeof c.height === "number" ? c.height / dpr : 0;
    if (!(VW > 0)) return;
    const z = Math.max(3, Math.floor(Math.min(VW * .26 / W, VH * .34 / H))), mx = VW - W * z - 8, my = 8;
    const col = { wall: "#46632f", floor: "#d9c79a", web: "#d8d2ee", mud: "#7a5a3a", fence: "#a5642c", shrine: "#b07ad8", pen: "#e9b23a" };
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = .9; ctx.fillStyle = "#05060f"; ctx.fillRect(mx - 3, my - 3, W * z + 6, H * z + 6);
    for (let i = 0; i < W * H; i++) { if (!f.seen[i]) continue; ctx.fillStyle = PH.pushWalls.has(i) ? "#e8e0d0" : col[PH.grid[i]] || col.floor; ctx.fillRect(mx + (i % W) * z, my + ((i / W) | 0) * z, z, z); }
    const dot = (o, r, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(mx + o.x * z, my + o.y * z, r, 0, 7); ctx.fill(); ctx.strokeStyle = "#05060f"; ctx.lineWidth = 1; ctx.stroke(); };
    const lit = o => f.revealT > 0 || PH.dist(o, h) <= f.light;
    if (f.agora && f.seen[f.agora.i]) dot(f.agora, Math.max(1.5, z * .35), f.planted ? "#5a8a3a" : "#ffffff");
    for (const g of PH.goats) if (PH.live(g) && !g.hidden && lit(g)) dot(g, Math.max(1.5, z * (g.kid ? .25 : .35)), "#ffffff");
    if (PH.god && lit(PH.god)) dot(PH.god, Math.max(2.5, z * .6), "#d9a43a");
    dot(h, Math.max(3, z * .6), "#2c55c9");
    ctx.restore();
  }
};
})();
