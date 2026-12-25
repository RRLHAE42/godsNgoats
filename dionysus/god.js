// ============================================================
//  DIONYSUS's own rules for the shared engine, drawn with Kelly's art (art/clean/). Pronouns: Dionysus they/them,
//  Kitty he/him (Kelly). Each rule says where it came from; the numbers live in levels.js (GOD.vines, GOD.drunk,
//  GOD.wine, GOD.god.power, GOD.mobs.kitty).
//  Kelly's rules (voice, Dec 25):
//   - Dionysus has a standing pose, a walking pose and a power pose; at the power pose all the grapes on the vines bulge and grow.
//   - Vines on stakes are all over the map; you walk past them, but a goat you drag past a vine with (purple) grapes eats them.
//     The vines swell, then wither and die, then grow back to the stage before the flowers; flowers only come with the next pose.
//   - Goats gorge themselves on grapes, then are drunk, then drunk asleep. Kitty stalks, pounces, picks goats up and moves
//     them around the map, and plays with them like a mouse, leaving them dizzy.
//   - Only the cracked barrels move; where a barrel was turns slippery with wine, and you can still walk through it.
//  AI assumptions: all timings and speeds, how drunk goats wobble, Kitty's loop and the shoo, how far wine spreads and dries.
// ============================================================
(() => {
const A = "art/clean/";
// Kelly's art. Strips are frames side by side (each one's place in the atlas below); h = drawn height in tiles (goats, Dionysus, vines) or w = drawn width (Kitty).
// AI assumption: the sizes, matched so a goat is one tile tall in every pose and Kitty is about 1.7 tiles long.
const SP = {
  goatStand: { src: "goat-stand", n: 1, h: 1.03 }, goatWalk: { src: "goat-walk", n: 2, h: 1.02, fps: 5 }, goatEat: { src: "goat-eat", n: 1, h: 1.13 },
  goatTipsy: { src: "goat-tipsy", n: 4, h: 1.09, fps: 5 }, goatSnooze: { src: "goat-snooze", n: 4, h: 1.03 }, goatDizzy: { src: "goat-dizzy", n: 4, h: 1.26 },
  dio: { src: "dionysus", n: 1, h: 1.9 }, dioWalk: { src: "dionysus-walk", n: 2, h: 1.85, fps: 3 }, dioPower: { src: "dionysus-power", n: 1, h: 2.1 },
  kitty: { src: "kitty", n: 1, w: 1.35 }, kStalk: { src: "kitty-stalk", n: 5, w: 1.75, fps: 7 }, kPounce: { src: "kitty-pounce", n: 5, w: 2.1 },
  kCarry: { src: "kitty-carry", n: 1, w: 2.0 }, kCarryWalk: { src: "kitty-carry-walk", n: 4, w: 2.0, fps: 7 }, kPlay: { src: "kitty-play", n: 4, w: 2.3, fps: 3 },
  vine: { src: "vine", n: 5, h: 1.45 }
};
// All of it in one picture, art/clean/sprites.png (fewer files for the upload limits): [x, y, w, h] of each strip in it
const ATLAS = {"dionysus-power":[0,0,253,380],"dionysus":[255,0,217,360],"dionysus-walk":[474,0,460,340],"kitty":[936,0,232,240],"kitty-carry":[0,382,295,200],"vine":[297,382,555,200],"kitty-play":[0,584,1036,170],"goat-walk":[1038,584,370,170],"goat-dizzy":[0,756,628,170],"goat-eat":[630,756,177,160],"goat-tipsy":[809,756,604,160],"kitty-pounce":[0,928,1255,150],"kitty-carry-walk":[0,1080,884,150],"goat-stand":[886,1080,136,150],"goat-snooze":[0,1232,812,150],"kitty-stalk":[0,1384,1420,120]};
const SHEET = new Image(); SHEET.onload = () => { SHEET.ok = true; }; SHEET.src = A + "sprites.png";
const LEAFY = 0, FLOWERS = 1, GREEN = 2, PURPLE = 3, WITHERED = 4;   // Kelly's growth strip, frames 2 to 6 (her frame 1, the short stake, is not used)
const STAGE_NAME = ["leafy", "flowers", "green grapes", "purple grapes", "withered"];
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// draw frame k of a sprite with its feet at (x, footY), flipped if asked; returns false if the art isn't loaded
function sprite(ctx, T, key, k, x, footY, flip, scale = 1) {
  const S = SP[key], R = ATLAS[S.src], im = SHEET; if (!im.ok || !im.width || !R) return false;
  const fw = R[2] / S.n, fh = R[3], dh = S.h ? S.h * T * scale : (S.w * T * scale) * fh / fw, dw = dh * fw / fh;
  ctx.save(); ctx.translate(x, footY); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, R[0] + (k % S.n) * fw, R[1], fw, fh, -dw / 2, -dh, dw, dh); ctx.restore(); return true;
}
const frameAt = (key, t) => Math.floor(t * (SP[key].fps || 6)) % SP[key].n;

window.GOD_HOOK = {
  init(PH) {
    const f = PH.flags, W = PH.W;
    f.vines = []; PH.L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === "v") f.vines.push({ i: y * W + x, x: x + .5, y: y + .5, stage: LEAFY, t: 0, bulge: 0 }); }));
    f.powerNext = GOD.god.power.first; f.pose = 0; f.wine = new Map(); f.eaten = 0;
    if (PH.god) { PH.god.lx = PH.god.x; PH.god.ly = PH.god.y; PH.god.face = 1; }
    for (const m of PH.mobs) if (m.kind === "kitty") Object.assign(m, { st: "prowl", t: 0, cool: 2, prey: null, nx: null, face: 1, anim: 0 });
  },
  focus(f, PH) {
    if (f === "vine") return PH.flags.vines[0];
    if (f === "barrel") { const l = PH.pushWalls.list().map(i => PH.ctr(i)); l.sort((a, b) => PH.dist(a, PH.hero) - PH.dist(b, PH.hero)); return l[0]; }
    return null;
  },
  step(dt, PH) {
    const f = PH.flags, V = GOD.vines, D = GOD.drunk, P = GOD.god.power, god = PH.god;
    // ---- Dionysus's power pose (Kelly's rule; timing AI assumption) ----
    f.pose = Math.max(0, f.pose - dt);
    if ((f.powerNext -= dt) <= 0) {
      f.powerNext = P.every; f.pose = P.hold; if (god) god.stopT = P.hold;
      PH.see("power"); if (god) PH.popBig(god.x, god.y - .6, "Revel!");
      let n = 0; for (const v of f.vines) if (v.stage === LEAFY) { v.stage = FLOWERS; v.t = V.flowers; v.bulge = 1; n++; }
      PH.say("Dionysus strikes their power pose: the vines swell. Purple grapes are coming, keep your goats away from them!");
    }
    // ---- the vines grow, swell, wither and come back leafy (Kelly's rule; stage times AI assumption) ----
    for (const v of f.vines) {
      v.bulge = Math.max(0, v.bulge - dt * 2);
      if (v.stage === LEAFY) continue;
      if ((v.t -= dt) > 0) continue;
      v.stage = v.stage === WITHERED ? LEAFY : v.stage + 1; v.bulge = 1;
      v.t = [0, V.flowers, V.green, V.purple, V.withered][v.stage];
      PH.see("vine-" + STAGE_NAME[v.stage].replace(" grapes", ""));
    }
    // ---- a goat you lead past purple grapes eats them (Kelly's rule) ----
    for (const g of PH.goats) {
      if (g.st !== "follow" || g.dio) continue;
      const v = f.vines.find(v => v.stage === PURPLE && PH.dist(v, g) < V.reach);
      if (!v) continue;
      PH.flockRemove(g); g.st = "idle"; g.dio = "eat"; g.dioT = D.eat; g.stunT = D.eat; g.face = v.x >= g.x ? 1 : -1;
      v.stage = LEAFY; v.t = 0; v.bulge = 1; f.eaten++;
      PH.see("eat"); PH.pop(g.x, g.y, "gorging!"); PH.say("A goat is gorging itself on purple grapes! It'll be drunk, then fall asleep.");
    }
    // ---- gorged, drunk, asleep; and dizzy after Kitty's game (Kelly's rules; durations and effects AI assumption) ----
    for (const g of PH.goats) {
      if (!g.dio || !PH.live(g)) continue;
      g.dioT -= dt;
      if (g.dio === "tipsy") {
        g.fear = Math.max(0, g.fear - 20 * dt);   // AI assumption: drunk goats stay calm
        if (g.st !== "fainted") { const a = PH.time * 1.9 + g.seedW, s = D.wobble * dt * (g.st === "follow" ? 1 : .45); PH.goatMove(g, Math.cos(a) * s, Math.sin(a * 1.3) * s); }
      }
      if (g.dioT > 0) continue;
      if (g.dio === "eat") { g.dio = "tipsy"; g.dioT = D.tipsy; g.paceK = D.pace; g.seedW = Math.random() * 6; PH.see("tipsy"); PH.pop(g.x, g.y, "hic!"); }
      else if (g.dio === "tipsy") { PH.flockRemove(g); if (g.st !== "fainted") g.st = "idle"; g.dio = "sleep"; g.dioT = D.sleep; g.stunT = D.sleep; g.paceK = 1; PH.see("sleep"); PH.pop(g.x, g.y, "zzz"); }
      else { if (g.dio === "sleep") { PH.see("wake"); PH.pop(g.x, g.y, "yawn"); } else PH.see("dizzy-over"); g.dio = null; g.paceK = 1; g.grace = .5; }
    }
    // ---- spilled wine: goats on it get a little nervous; it soaks away (AI assumption) ----
    for (const g of PH.goats) if (PH.live(g) && g.st !== "fainted" && PH.grid[PH.idx(g.x, g.y)] === "wine") { g.fear += GOD.wine.fear * dt; PH.see("wine-goat"); }
    if (PH.hero.slipT > .3) PH.see("wine-slide");
    for (const [i, t] of f.wine) {
      if (t - dt > 0) { f.wine.set(i, t - dt); continue; }
      f.wine.delete(i);
      if (PH.grid[i] === "wine") { PH.grid[i] = "floor"; PH.see("wine-dry"); }
      else { const b = PH.pushWalls.at.get(i); if (b && b.under === "wine") b.under = "floor"; }
    }
  },
  // a cracked barrel slides (the shared TERRAIN.pushWalls mechanic and its guard): the tile it leaves turns to wine,
  // and a little spreads to the path beside it (Kelly's rule: "it should flood the map a little")
  pushMoved(from, to, PH) {
    const f = PH.flags, W = PH.W, S = PH.pushWalls.slides.find(s => s.from === from);
    if (S) S.under = "wine";
    f.wine.set(from, GOD.wine.dry);
    const vineAt = new Set(f.vines.map(v => v.i));
    const near = N4.map(([dx, dy]) => from + dy * W + dx).filter(n => n !== to && PH.grid[n] === "floor" && !vineAt.has(n) && !PH.pushWalls.has(n));
    near.sort(() => Math.random() - .5);
    for (const n of near.slice(0, GOD.wine.spread)) { PH.grid[n] = "wine"; f.wine.set(n, GOD.wine.dry); }
    PH.see("wine-spill"); PH.pop(PH.ctr(from).x, PH.ctr(from).y, "splash!");
    if (!f.wineSaid) { f.wineSaid = true; PH.say("The cracked barrel spilled its wine. Slippery! You can still walk through it."); }
  },

  // ---------- Kitty, Dionysus's purple panther (Kelly's rules; his loop is AI assumption) ----------
  mobStep(m, dt, PH) {
    const K = m.K, h = PH.hero, f = PH.flags;
    m.anim += dt; m.t -= dt; m.cool = Math.max(0, m.cool - dt);
    const pass = i => { const t = PH.grid[i]; return t !== "pen" && t !== "shrine" && !PH.goatBlocks(t); };
    const step = (to, sp) => { const dx = to.x - m.x, dy = to.y - m.y, d = Math.hypot(dx, dy); if (d < .03) return true; const mv = Math.min(d, sp * dt); m.x += dx / d * mv; m.y += dy / d * mv; if (Math.abs(dx) > .02) m.face = Math.sign(dx); return d - mv < .03; };
    const valid = g => g && PH.live(g) && g.st !== "fainted" && !(g.dio === "dizzy") && PH.tileAt(g.x, g.y) !== "pen" && PH.tileAt(g.x, g.y) !== "shrine";
    const goTo = (ti, sp) => {   // walk tile by tile toward tile ti; true when there
      if (PH.idx(m.x, m.y) === ti && step(PH.ctr(ti), sp)) return true;
      if (!m.nx || (m.re = (m.re || 0) - dt) <= 0 || Math.hypot(m.nx.x - m.x, m.nx.y - m.y) < .04) { m.re = .3; m.nx = PH.idx(m.x, m.y) === ti ? PH.ctr(ti) : PH.route(m, i => i === ti, i => pass(i) || i === ti, 1500); }
      if (m.nx) step(m.nx, sp); return false;
    };
    const release = (g, dizzy) => { g.st = "idle"; g.kitty = null; g.fear = 0; g.grace = 1;
      if (dizzy) { g.dio = "dizzy"; g.dioT = K.dizzy; g.stunT = K.dizzy; PH.see("kitty-release"); PH.pop(g.x, g.y, "dizzy!"); } else { g.dio = null; g.stunT = 0; } };
    // the shepherd: walk at Kitty to shoo him; touch him while he carries a goat and he drops it
    const hd = PH.dist(h, m);
    if (m.st === "carry" && hd < .85 && h.stunT <= 0) { const g = m.prey; g.x = m.x; g.y = m.y; release(g, false); m.prey = null; m.st = "shooed"; m.t = K.retreat; m.nx = null; PH.see("kitty-drop"); PH.pop(m.x, m.y, "drop it, Kitty!"); PH.say("Kitty dropped your goat."); return; }
    if (["prowl", "stalk", "crouch", "rest"].includes(m.st) && hd < K.shoo && h.stunT <= 0) { m.st = "shooed"; m.t = K.retreat; m.nx = null; m.prey = null; PH.see("kitty-shoo"); PH.pop(m.x, m.y, "shoo, Kitty!"); return; }
    if (m.st === "shooed") {
      if (!m.nx || Math.hypot(m.nx.x - m.x, m.nx.y - m.y) < .04) { const c = PH.idx(m.x, m.y); let best = PH.ctr(c), bd = PH.dist(best, h);
        for (const [dx, dy] of N4) { const n = c + dy * PH.W + dx; if (!pass(n)) continue; const p = PH.ctr(n), d = PH.dist(p, h); if (d > bd) { bd = d; best = p; } } m.nx = best; }
      step(m.nx, K.carry * 1.1); if (m.t <= 0) { m.st = "prowl"; m.cool = 2; m.nx = null; } return;
    }
    if (m.st === "rest") { if (m.t <= 0) { m.st = "prowl"; m.nx = null; } return; }
    if (m.st === "prowl") {
      if (!m.nx || Math.hypot(m.nx.x - m.x, m.nx.y - m.y) < .04) { const c = PH.idx(m.x, m.y), opts = N4.map(([dx, dy]) => c + dy * PH.W + dx).filter(n => pass(n) && n !== m.last);
        m.last = c; const n = opts.length ? opts[(Math.random() * opts.length) | 0] : c; m.nx = PH.ctr(n); }
      step(m.nx, K.prowl);
      if (m.cool <= 0 && (m.look = (m.look || 0) - dt) <= 0) { m.look = .3; let best = null, bd = K.sight;
        for (const g of PH.goats) { if (!valid(g) || g.kitty) continue; const d = PH.dist(g, m); if (d < bd && PH.canSee(m, g)) { bd = d; best = g; } }
        if (best) { m.prey = best; m.st = "stalk"; m.nx = null; PH.see("kitty-stalk"); } }
      return;
    }
    const g = m.prey;
    if (m.st === "stalk") {
      if (!valid(g)) { m.st = "prowl"; m.prey = null; m.nx = null; return; }
      for (const o of PH.goats) if (PH.live(o) && o.st !== "fainted" && PH.dist(o, m) < K.frightR) o.fear += 8 * dt;   // AI assumption: a stalking panther unsettles goats
      if (PH.dist(g, m) < K.pounceAt && PH.canSee(m, g)) { m.st = "crouch"; m.t = K.crouch; m.face = Math.sign(g.x - m.x) || m.face; return; }
      goTo(PH.idx(g.x, g.y), K.stalk); return;
    }
    if (m.st === "crouch") { if (m.t > 0) return; if (!valid(g) || !PH.canSee(m, g)) { m.st = "stalk"; return; }
      m.st = "leap"; m.t = K.leap; m.from = { x: m.x, y: m.y }; m.to = { x: g.x, y: g.y }; PH.see("kitty-pounce"); PH.popBig(m.x, m.y, "Pounce!"); return; }
    if (m.st === "leap") {
      const k = 1 - Math.max(0, m.t) / K.leap; m.x = m.from.x + (m.to.x - m.from.x) * k; m.y = m.from.y + (m.to.y - m.from.y) * k;
      if (m.t > 0) return;
      for (const o of PH.goats) if (o !== g && PH.live(o) && o.st !== "fainted" && PH.dist(o, m) < K.frightR) o.fear += K.fright;   // the pounce startles goats nearby
      if (!valid(g) || PH.dist(g, m) > .95) { m.st = "rest"; m.t = 1.5; m.prey = null; PH.pop(m.x, m.y, "missed!"); return; }
      // grab: pick a spot 5 to 9 tiles away that a goat can walk home from (so the map stays finishable)
      PH.flockRemove(g); g.st = "carried"; g.kitty = m; g.dio = null; g.paceK = 1; g.stunT = 0;
      const pb = PH.penBox, home = PH.reach({ x: pb.x + 2.5, y: pb.y + .5 }, i => PH.goatPass(i));
      for (let i = 0; i < PH.W * PH.H; i++) if (PH.grid[i] === "shrine") for (const t of PH.reach(PH.ctr(i), j => PH.goatPass(j))) home.add(t);
      const d0 = new Map([[PH.idx(m.x, m.y), 0]]), q = [PH.idx(m.x, m.y)], spots = [];
      for (let k2 = 0; k2 < q.length; k2++) { const c = q[k2], dc = d0.get(c); if (dc >= K.carryMin && PH.lane(PH.grid[c]) && home.has(c) && !f.vines.some(v => v.i === c)) spots.push(c);
        if (dc >= K.carryMax) continue; for (const [dx, dy] of N4) { const n = c + dy * PH.W + dx; if (!d0.has(n) && pass(n)) { d0.set(n, dc + 1); q.push(n); } } }
      m.dest = spots.length ? spots[(Math.random() * spots.length) | 0] : PH.idx(m.x, m.y);
      m.st = "carry"; m.nx = null; PH.see("kitty-grab"); PH.say("Kitty picked up a goat to play with! Touch him to make him drop it."); return;
    }
    if (m.st === "carry") {
      g.x = m.x + m.face * .35; g.y = m.y;
      if (goTo(m.dest, K.carry)) { m.st = "play"; m.t = K.play; m.anim = 0; PH.see("kitty-play"); PH.pop(m.x, m.y, "play time!"); }
      return;
    }
    if (m.st === "play") {
      g.x = m.x; g.y = m.y; if (m.t > 0) return;
      const c = PH.ctr(PH.idx(m.x, m.y)); g.x = c.x; g.y = c.y; release(g, true); m.prey = null; m.st = "rest"; m.t = K.rest; m.cool = 3;
      PH.say("Kitty played with your goat until it's dizzy. Give it a moment.");
    }
  },
  // ---------- drawing ----------
  things(list, PH) {
    for (const v of PH.flags.vines) list.push({ y: v.y + .05, d: () => {
      const T = this.T, ctx = this.ctx, b = 1 + .14 * Math.sin(v.bulge * Math.PI) * (v.bulge > 0 ? 1 : 0);
      if (!sprite(ctx, T, "vine", v.stage, v.x * T, (v.y + .45) * T, false, b)) { ctx.fillStyle = v.stage === PURPLE ? "#7a2a8a" : "#5a8a2a"; ctx.fillRect(v.x * T - T * .2, v.y * T - T * .6, T * .4, T); }
      if (v.stage === PURPLE) { ctx.save(); ctx.strokeStyle = `rgba(150,40,150,${.55 + .3 * Math.sin(PH.time * 6)})`; ctx.lineWidth = Math.max(2, T / 14); ctx.setLineDash([T * .12, T * .1]); ctx.beginPath(); ctx.arc(v.x * T, v.y * T, GOD.vines.reach * T, 0, 7); ctx.stroke(); ctx.restore(); }
    } });
  },
  drawUnder(ctx, T, PH) { this.ctx = ctx; this.T = T; },
  drawGoat(ctx, T, g, PH) {
    this.ctx = ctx; this.T = T;
    if (g.st === "carried" && g.kitty) return true;   // Kitty's art carries it
    if (g.st === "fainted" || (g.fear > 50 && !g.dio)) return false;   // the shared scared and fainted goat (to draw for this level)
    const x = g.x * T, foot = (g.y + .3) * T, flip = g.face < 0;
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(x, foot, T * .3, T * .1, 0, 0, 7); ctx.fill();
    const moving = Math.hypot(g.x - (g.dlx ?? g.x), g.y - (g.dly ?? g.y)) > .002; g.dlx = g.x; g.dly = g.y;
    let ok;
    if (g.dio === "eat") ok = sprite(ctx, T, "goatEat", 0, x, foot, flip);
    else if (g.dio === "tipsy") ok = sprite(ctx, T, "goatTipsy", frameAt("goatTipsy", PH.time + g.x * .1), x, foot, flip);
    else if (g.dio === "sleep") { const k = GOD.drunk.sleep - g.dioT; ok = sprite(ctx, T, "goatSnooze", k < 1.5 ? Math.min(3, (k / .5) | 0) : 3, x, foot, flip); }
    else if (g.dio === "dizzy") ok = sprite(ctx, T, "goatDizzy", Math.min(3, ((1 - g.dioT / GOD.mobs.kitty.dizzy) * 4) | 0), x, foot, flip);
    else if (moving && (g.st === "follow" || g.st === "scatter" || g.st === "drawn")) ok = sprite(ctx, T, "goatWalk", frameAt("goatWalk", PH.time + g.x * .13), x, foot, flip);
    else ok = sprite(ctx, T, "goatStand", 0, x, foot, flip);
    if (!ok) return false;
    const hh = T * 1.05;
    if (g.st === "idle" && !g.dio) { ctx.fillStyle = "#1d1b18"; ctx.globalAlpha = .5 + .5 * Math.sin(PH.time * 4); ctx.font = `700 ${T * .32}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.fillText("?", x, foot - hh - T * .05); ctx.globalAlpha = 1; ctx.textAlign = "start"; }
    if (g.dio === "sleep" || g.dio === "dizzy") PH.label(g.dio === "sleep" ? "asleep" : "dizzy", x, foot + T * .2, Math.max(7, T * .18), "#fff", "rgba(110,40,110,.85)");
    if (g.dio === "tipsy") PH.label("drunk", x, foot + T * .2, Math.max(7, T * .18), "#fff", "rgba(150,40,90,.85)");
    if (g.fear > 2) { const w = T * .6, fr = Math.min(1, g.fear / 100), bh = Math.max(3, T / 10); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(x - w / 2, foot - hh - bh - 2, w, bh); ctx.fillStyle = fr > .6 ? "#d2452b" : "#e3b23c"; ctx.fillRect(x - w / 2, foot - hh - bh - 2, w * fr, bh); }
    return true;
  },
  drawGod(ctx, T, god, PH) {
    const f = PH.flags, x = god.x * T, foot = (god.y + .38) * T, dx = god.x - god.lx, moving = Math.hypot(dx, god.y - god.ly) > .001;
    if (Math.abs(dx) > .001) god.face = Math.sign(dx); god.lx = god.x; god.ly = god.y;
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(x, foot, T * .4, T * .13, 0, 0, 7); ctx.fill();
    if (f.pose > 0) { ctx.save(); const gl = ctx.createRadialGradient(x, foot - T, T * .2, x, foot - T, T * 1.6); gl.addColorStop(0, "rgba(220,120,220,.5)"); gl.addColorStop(1, "rgba(220,120,220,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, foot - T, T * 1.6, 0, 7); ctx.fill(); ctx.restore(); }
    const ok = f.pose > 0 ? sprite(ctx, T, "dioPower", 0, x, foot, false) : moving ? sprite(ctx, T, "dioWalk", frameAt("dioWalk", PH.time), x, foot, god.face > 0) : sprite(ctx, T, "dio", 0, x, foot, false);
    if (!ok) return false;
    PH.label("Dionysus", x, foot - T * 2.05, Math.max(9, T * .24), "#3a0a2a", "rgba(245,224,238,.95)");
    return true;
  },
  mobDraw(ctx, T, m, PH) {
    const x = m.x * T, foot = (m.y + .32) * T, flip = m.face < 0;
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(x, foot, T * .55, T * .14, 0, 0, 7); ctx.fill();
    let ok;
    if (m.st === "crouch") ok = sprite(ctx, T, "kPounce", 0, x, foot, flip);
    else if (m.st === "leap") { const k = 1 - Math.max(0, m.t) / m.K.leap; ok = sprite(ctx, T, "kPounce", 1 + Math.min(3, (k * 4) | 0), x, foot - Math.sin(k * Math.PI) * T * .35, flip); }
    else if (m.st === "carry") ok = sprite(ctx, T, "kCarryWalk", frameAt("kCarryWalk", m.anim), x, foot, flip);
    else if (m.st === "play") ok = sprite(ctx, T, "kPlay", frameAt("kPlay", m.anim), x, foot, flip);
    else if (m.st === "rest") ok = sprite(ctx, T, "kitty", 0, x, foot, flip);
    else ok = sprite(ctx, T, "kStalk", frameAt("kStalk", m.anim * (m.st === "stalk" ? .7 : 1)), x, foot, flip);
    if (!ok) { PH.token(x, m.y * T, T * .4, "#b03aa8", "circle", "Kitty"); return; }
    PH.label("Kitty", x, foot + T * .22, Math.max(8, T * .2), "#fff", "rgba(150,40,150,.9)");
    if (m.st === "shooed") PH.label("!", x + T * .5, foot - T, Math.max(8, T * .22), "#fff", "rgba(40,120,60,.9)");
  },
  goal(PH) {
    const f = PH.flags, st = Math.max(...f.vines.map(v => v.stage));
    if (f.vines.some(v => v.stage === PURPLE)) return "Purple grapes! Keep goats off the vines";
    if (st > LEAFY && st < PURPLE) return "The vines are swelling";
    return `Next revel in ${Math.max(0, Math.ceil(f.powerNext))} s`;
  }
};
})();
