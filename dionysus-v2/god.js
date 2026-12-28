// ============================================================
//  DIONYSUS, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD).
//  Built from Figma "Greece", pages "Dionysus · Maze, version 2" (A to E) and "Dionysus · Pieces". Dionysus is they/them,
//  Kitty he/him (Kelly).
//  Kelly's rules (Dec 25, her words), kept from the Dionysus level:
//   - Dionysus has a standing pose, a walking pose and a power pose; "When they make a power pose, all the grapes on the vines
//     need to bulge and grow." The vines "slowly swell. And then wither and die. And then grow back... to the phase before
//     they have flowers."
//   - Vines on stakes "interspersed throughout the map. You can walk past them, but if you drag a goat past it and there's
//     grapes on it, the goat eats it." Only purple grapes ("No, just purple grapes").
//   - Goats "gorge themselves on grapes, which leads to their drunk and drunk asleep".
//   - Kitty "stalks. Kitty pounces. Kitty picks up goats and playfully moves them around the map. And Kitty plays with goats
//     like a mouse, leaving them dizzy."
//   - "the walls that you can move are the cracked barrels... that section where the barrel was should be kind of slippery.
//     And have wine through it, but you should still be able to walk through it."
//  Kelly (Dec 28): "Let them move" (the carved stone, amphora, crate and trellis slide too, letter J; no wine from them, AI
//   assumption); "Use my goat" (her black Nigerian Dwarf goat); "you should be able to walk past monsters... I should be able
//   to walk past her, but the goats can't" (Kitty never blocks or pushes you; he still takes goats).
//  The design's (AI assumptions, not said yes to yet): 35 s leafy, then 25 s of harvest, round and round. When leafy runs
//  out the view slides to Dionysus as they strike their power pose (the clock and the goats wait); then every vine flowers
//  (2 s), grows green grapes (3 s), purple grapes (14 s) and withers (6 s), and goes back to leaves. The one stop is the
//  first time you meet Kitty.
//  AI assumptions of this build: Dionysus strolls a few squares around where they start; a goat eats when it comes within
//  0.75 of a purple vine while it follows you, and shows its "spots grapes" pose within 1.6; an eaten vine stays leafy until
//  the next harvest; a drunk goat wobbles (it still follows you) and stays calm; Kitty only goes after goats once you've met
//  him (the one stop), like Cerberus; his ring (1.6 squares) is how close he must get to pounce and how far a pounce startles
//  goats; walk within 1.3 of him to shoo him; the wine spreads to up to 2 path squares beside a barrel, as in version 1
//  (Kelly then: "it should flood the map a little"); the scene's timings (about 3.4 s). (Dec 28: the grape column and dolphin edge are
//  Kelly's pictures now; the code-drawn ones below are only a fallback.)
// ============================================================
window.GOD = (() => {
  let E = null, L = null, dio = null, kitty = null, dioHome = new Set(), vines = [], vineAt = new Set(), wine = new Map(), kinds = new Map();
  let scene = null, met = false, ate = 0, spilled = false, shakeI = -1, shakeT = 0, refusedSeen = 0;
  // version 1's numbers, kept (AI assumptions)
  const DIO = {
    god: { range: 3, speed: .55 },
    eatReach: .75, spotReach: 1.6, eat: 2, drunk: 8, sleep: 7, wobble: 1.6, yawn: 1.1,
    wine: { spread: 2, dry: 40, fear: 8 },
    kitty: { prowl: 1.3, crouch: .45, leap: .5, fright: 35, carryMin: 5, carryMax: 9, play: 3, dizzy: 4, rest: 6, shoo: 1.3, retreat: 2.5, drop: .85 }
  };
  const LEAFY = 0, FLOWERS = 1, GREEN = 2, PURPLE = 3, WITHERED = 4;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const harvest = () => E.phaseId === "harvest";
  const K = () => Object.assign({}, DIO.kitty, L.kitty);

  // ---------- Kelly's drawings in one sheet (art/clean/sprites.png, from the Dionysus level): [x, y, w, h] of each strip ----------
  // h = drawn height in tiles, or w = drawn width (Kitty). AI assumption: the sizes (version 1's).
  const SP = {
    dio: { src: "dionysus", n: 1, h: 1.9 }, dioWalk: { src: "dionysus-walk", n: 2, h: 1.85, fps: 3 }, dioPower: { src: "dionysus-power", n: 1, h: 2.1 },
    kitty: { src: "kitty", n: 1, w: 1.35 }, kStalk: { src: "kitty-stalk", n: 5, w: 1.75, fps: 7 }, kPounce: { src: "kitty-pounce", n: 5, w: 2.1 },
    kCarryWalk: { src: "kitty-carry-walk", n: 4, w: 2.0, fps: 7 }, kPlay: { src: "kitty-play", n: 4, w: 2.3, fps: 3 },
    vine: { src: "vine", n: 5, h: 1.45 }
  };
  const ATLAS = {"dionysus-power":[0,0,253,380],"dionysus":[255,0,217,360],"dionysus-walk":[474,0,460,340],"kitty":[936,0,232,240],"kitty-carry":[0,382,295,200],"vine":[297,382,555,200],"kitty-play":[0,584,1036,170],"goat-walk":[1038,584,370,170],"goat-dizzy":[0,756,628,170],"goat-eat":[630,756,177,160],"goat-tipsy":[809,756,604,160],"kitty-pounce":[0,928,1255,150],"kitty-carry-walk":[0,1080,884,150],"goat-stand":[886,1080,136,150],"goat-snooze":[0,1232,812,150],"kitty-stalk":[0,1384,1420,120]};
  const SHEET = "art/clean/sprites.png";
  function sheet(key, k, x, footY, flip, scale = 1, alpha = 1) {
    const S = SP[key], R = ATLAS[S.src], im = E.art(SHEET), ctx = E.ctx, T = E.T; if (!im || !R) return false;
    const fw = R[2] / S.n, fh = R[3], dh = S.h ? S.h * T * scale : (S.w * T * scale) * fh / fw, dw = dh * fw / fh;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, footY); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, R[0] + (k % S.n) * fw, R[1], fw, fh, -dw / 2, -dh, dw, dh); ctx.restore(); return true;
  }
  const frameAt = (key, t) => Math.floor(t * (SP[key].fps || 6)) % SP[key].n;

  // ---------- which picture stands on each square (the design's formula) ----------
  const pickN = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;
  let wallArt = [];
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.leafy.walls; wallArt = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = pickN(2, x, y) === 0 ? { kind: "column", src: A.column } : { kind: "vat", src: A.vat };
      else if (c === "#") wallArt[i] = (y === 0 || y === H - 1 || x === 0 || x === W - 1) ? { kind: "edge", src: A.edge } : { kind: "inside", src: A.inside };
    }
  }

  // ---------- the vines: Kelly's growth strip, all at once on the clock (the design's harvest) ----------
  function stageOf(v) {
    if (scene) return scene.t > 1.1 ? FLOWERS : LEAFY;
    if (!harvest() || v.eaten) return LEAFY;
    const into = L.harvest - E.phaseT;
    return into < 2 ? FLOWERS : into < 5 ? GREEN : into < 19 ? PURPLE : WITHERED;
  }
  const purpleNear = (g, r) => vines.find(v => v.stage === PURPLE && E.dist(v, g) < r);

  // ---------- paths for Kitty (no walls, no pen, no shrine; he never treads on a wall that slides) ----------
  const kPass = i => { const t = E.grid[i]; return t !== "pen" && t !== "shrine" && !E.goatBlocks(t) && !E.push.has(i); };
  const ctr = i => ({ x: i % E.W + .5, y: ((i / E.W) | 0) + .5 });
  function route(from, goal, pass, max = 1500) {   // the first square on the way to the nearest goal square
    const W = E.W, H = E.H, s = E.idx(from.x, from.y), prev = new Map([[s, -1]]), q = [s];
    for (let k = 0; k < q.length && k < max; k++) {
      const c = q[k];
      if (c !== s && goal(c)) { let n = c; while (prev.get(n) !== s && prev.get(n) !== -1) n = prev.get(n); return ctr(n); }
      const cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of N4) { const nx = cx + dx, ny = cy + dy, n = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !prev.has(n) && pass(n)) { prev.set(n, c); q.push(n); } }
    }
    return null;
  }
  function reach(starts, pass) {
    const W = E.W, H = E.H, seen = new Set(starts), q = [...starts];
    for (let k = 0; k < q.length; k++) { const c = q[k], cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of N4) { const nx = cx + dx, ny = cy + dy, n = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen.has(n) && pass(n)) { seen.add(n); q.push(n); } } }
    return seen;
  }

  // ---------- the walls that slide: a picture for each, and wine from the barrels ----------
  function setupPush() {
    const P = E.push, W = E.W, A = ASSETS.leafy.walls; kinds = new Map();
    L.map.forEach((row, y) => [...row].forEach((c, x) => {
      const i = y * W + x;
      if (c === "I") kinds.set(i, { k: "barrel", src: A.I });
      if (c === "J") { P.add(i, "floor"); kinds.set(i, { k: "piece", src: A.J[pickN(A.J.length, x, y)] }); }
    }));
    // Kelly: where a cracked barrel was turns slippery with wine (the engine's push guard decides whether it may move)
    const tryPush = P.tryPush.bind(P);
    P.tryPush = (i, dx, dy) => {
      const res = tryPush(i, dx, dy);
      if (res === "moved") moved(i, i + dy * W + dx);
      return res;
    };
    P.draw = drawPush;
  }
  function moved(from, to) {
    const P = E.push, W = E.W, kd = kinds.get(from) || { k: "piece", src: ASSETS.leafy.walls.J[0] };
    kinds.delete(from); kinds.set(to, kd);
    if (kd.k !== "barrel") return;
    const S = P.slides.find(s => s.from === from); if (S) S.under = "wine";
    wine.set(from, DIO.wine.dry);
    const near = N4.map(([dx, dy]) => from + dy * W + dx).filter(n => n !== to && E.grid[n] === "floor" && !vineAt.has(n) && !P.has(n) && !L.map[(n / W) | 0][n % W].match(/[SPEM@]/));
    near.sort(() => Math.random() - .5);
    for (const n of near.slice(0, DIO.wine.spread)) { E.grid[n] = "wine"; wine.set(n, DIO.wine.dry); }
    E.pop(from % W + .5, ((from / W) | 0) + .5, "splash!");
    E.speak("barrel", dio);
    if (!spilled) { spilled = true; E.say("The cracked barrel spilled its wine. Slippery! You can still walk through it."); }
  }
  function drawPush(ctx, T) {
    const P = E.push, W = E.W, moving = new Set(P.slides.map(s => s.to));
    const one = (i, x, y) => {
      const kd = kinds.get(i), im = kd && E.art(kd.src);
      ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(x * T + T / 2, y * T + T * .86, T * .42, T * .14, 0, 0, 7); ctx.fill();
      if (im) E.drawFit(im, x * T - T * .03, y * T - T * .06, T * 1.06, T * 1.06);
      else { ctx.fillStyle = "#c98a3a"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(2, T / 14); ctx.fillRect(x * T + T * .12, y * T + T * .12, T * .76, T * .76); ctx.strokeRect(x * T + T * .12, y * T + T * .12, T * .76, T * .76); }
    };
    for (const i of P.at.keys()) if (!moving.has(i)) {
      let x = i % W, y = (i / W) | 0;
      if (i === shakeI && shakeT > 0) x += Math.sin(shakeT * 55) * .05 * (shakeT / .35);   // it won't budge: one short shake
      one(i, x, y);
    }
    for (const s of P.slides) { const e = 1 - Math.pow(1 - Math.min(1, s.t), 2), fx = s.from % W, fy = (s.from / W) | 0, tx = s.to % W, ty = (s.to / W) | 0; one(s.to, fx + (tx - fx) * e, fy + (ty - fy) * e); }
  }

  // ---------- Kitty, Dionysus's purple panther (Kelly's rules; his loop is version 1's, AI assumption) ----------
  function kittyStep(m, dt) {
    const k = K(), h = E.hero;
    m.anim += dt; m.t -= dt; m.cool = Math.max(0, m.cool - dt);
    const step = (to, sp) => { const dx = to.x - m.x, dy = to.y - m.y, d = Math.hypot(dx, dy); if (d < .03) return true; const mv = Math.min(d, sp * dt); m.x += dx / d * mv; m.y += dy / d * mv; if (Math.abs(dx) > .02) m.face = Math.sign(dx); return d - mv < .03; };
    const valid = g => g && (g.st === "idle" || g.st === "follow" || g.st === "scatter") && !g.kitty && !E.safeTile(E.tileAt(g.x, g.y));
    const goTo = (ti, sp) => {   // walk square by square toward square ti; true when there
      if (E.idx(m.x, m.y) === ti && step(ctr(ti), sp)) return true;
      if (!m.nx || (m.re = (m.re || 0) - dt) <= 0 || Math.hypot(m.nx.x - m.x, m.nx.y - m.y) < .04) { m.re = .3; m.nx = E.idx(m.x, m.y) === ti ? ctr(ti) : route(m, i => i === ti, i => kPass(i) || i === ti); }
      if (m.nx) step(m.nx, sp); return false;
    };
    const release = (g, dizzy) => { g.kitty = null; g.fear = 0; g.grace = 1;
      if (dizzy) { g.st = "busy"; g.dio = "dizzy"; g.dioT = k.dizzy; E.pop(g.x, g.y, "dizzy!"); } else { g.st = "idle"; g.dio = null; } };
    // the shepherd walks right through him (Kelly, Dec 28); touch him while he carries a goat and he drops it; walk at him to shoo him
    const hd = E.dist(h, m);
    if (m.st === "carry" && hd < k.drop) { const g = m.prey; const c = ctr(E.idx(m.x, m.y)); g.x = c.x; g.y = c.y; release(g, false); m.prey = null; m.st = "shooed"; m.t = k.retreat; m.nx = null; E.pop(m.x, m.y, "drop it, Kitty!"); E.say("Kitty dropped your goat."); return; }
    if (["prowl", "stalk", "crouch", "rest"].includes(m.st) && hd < k.shoo) { m.st = "shooed"; m.t = k.retreat; m.nx = null; m.prey = null; E.pop(m.x, m.y, "shoo, Kitty!"); return; }
    if (m.st === "shooed") {
      if (!m.nx || Math.hypot(m.nx.x - m.x, m.nx.y - m.y) < .04) { const c = E.idx(m.x, m.y); let best = ctr(c), bd = E.dist(best, h);
        for (const [dx, dy] of N4) { const n = c + dy * E.W + dx; if (!kPass(n)) continue; const p = ctr(n), d = E.dist(p, h); if (d > bd) { bd = d; best = p; } } m.nx = best; }
      step(m.nx, k.carry * 1.1); if (m.t <= 0) { m.st = "prowl"; m.cool = 2; m.nx = null; } return;
    }
    if (m.st === "rest") { if (m.t <= 0) { m.st = "prowl"; m.nx = null; } return; }
    if (m.st === "prowl") {
      if (!m.nx || Math.hypot(m.nx.x - m.x, m.nx.y - m.y) < .04) { const c = E.idx(m.x, m.y), opts = N4.map(([dx, dy]) => c + dy * E.W + dx).filter(n => kPass(n) && n !== m.last);
        m.last = c; const n = opts.length ? opts[(Math.random() * opts.length) | 0] : c; m.nx = ctr(n); }
      step(m.nx, k.prowl);
      if (met && m.cool <= 0 && (m.look = (m.look || 0) - dt) <= 0) { m.look = .3; let best = null, bd = k.sight;
        for (const g of E.goats) { if (!valid(g)) continue; const d = E.dist(g, m); if (d < bd && E.canHear(m, g)) { bd = d; best = g; } }
        if (best) { m.prey = best; m.st = "stalk"; m.nx = null; } }
      return;
    }
    const g = m.prey;
    if (m.st === "stalk") {
      if (!valid(g)) { m.st = "prowl"; m.prey = null; m.nx = null; return; }
      for (const o of E.goats) if ((o.st === "idle" || o.st === "follow") && E.dist(o, m) < k.ring) o.fear += 8 * dt;   // a stalking panther unsettles goats
      if (E.dist(g, m) < k.ring && E.canHear(m, g)) { m.st = "crouch"; m.t = k.crouch; m.face = Math.sign(g.x - m.x) || m.face; return; }
      goTo(E.idx(g.x, g.y), k.stalk); return;
    }
    if (m.st === "crouch") { if (m.t > 0) return; if (!valid(g) || !E.canHear(m, g)) { m.st = "stalk"; return; }
      m.st = "leap"; m.t = k.leap; m.from = { x: m.x, y: m.y }; m.to = { x: g.x, y: g.y }; E.popBig(m.x, m.y, "Pounce!"); return; }
    if (m.st === "leap") {
      const f = 1 - Math.max(0, m.t) / k.leap; m.x = m.from.x + (m.to.x - m.from.x) * f; m.y = m.from.y + (m.to.y - m.from.y) * f;
      if (m.t > 0) return;
      for (const o of E.goats) if (o !== g && (o.st === "idle" || o.st === "follow") && E.dist(o, m) < k.ring) o.fear += k.fright;   // the pounce startles goats nearby
      if (!valid(g) || E.dist(g, m) > .95) { m.st = "rest"; m.t = 1.5; m.prey = null; E.pop(m.x, m.y, "missed!"); return; }
      // the grab: a spot 5 to 9 squares away that a goat can walk home from (so the map stays finishable)
      const fi = E.flock.indexOf(g); if (fi >= 0) E.flock.splice(fi, 1);
      g.st = "carried"; g.kitty = m; g.dio = null; g.dioT = 0;
      const homes = []; for (let i = 0; i < E.W * E.H; i++) if (E.grid[i] === "pen" || E.grid[i] === "shrine") homes.push(i);
      const home = reach(homes, i => !E.goatBlocks(E.grid[i]) && !E.push.has(i));
      const s0 = E.idx(m.x, m.y), d0 = new Map([[s0, 0]]), q = [s0], spots = [];
      for (let j = 0; j < q.length; j++) { const c = q[j], dc = d0.get(c);
        if (dc >= k.carryMin && ["floor", "mud", "wine"].includes(E.grid[c]) && home.has(c) && !vineAt.has(c)) spots.push(c);
        if (dc >= k.carryMax) continue;
        for (const [dx, dy] of N4) { const n = c + dy * E.W + dx; if (!d0.has(n) && kPass(n)) { d0.set(n, dc + 1); q.push(n); } } }
      m.dest = spots.length ? spots[(Math.random() * spots.length) | 0] : s0;
      m.st = "carry"; m.nx = null; E.say("Kitty picked up a goat to play with! Touch him to make him drop it."); return;
    }
    if (m.st === "carry") {
      g.x = m.x + m.face * .35; g.y = m.y;
      if (goTo(m.dest, k.carry)) { m.st = "play"; m.t = k.play; m.anim = 0; E.pop(m.x, m.y, "play time!"); }
      return;
    }
    if (m.st === "play") {
      g.x = m.x; g.y = m.y; if (m.t > 0) return;
      const c = ctr(E.idx(m.x, m.y)); g.x = c.x; g.y = c.y; release(g, true); m.prey = null; m.st = "rest"; m.t = k.rest; m.cool = 3;
      E.say("Kitty played with your goat until it's dizzy. Give it a moment.");
    }
  }

  const GOD = {
    letters: { J: "wall", v: "floor", E: "floor", M: "floor" },
    pushPlain: "J",
    next: { href: "../athena/", name: "Athena" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(40,8,40,.42)",
    phases: Lv => [
      { id: "leafy", label: "Leafy", secs: Lv.leafy, bar: "#2c4a1d", pill: "#1a3010", flash: "190,235,150" },
      { id: "harvest", label: "Harvest", secs: Lv.harvest, bar: "#4d1f4f", pill: "#2f0f31", flash: "200,90,210" }
    ],
    parse(c, x, y) {
      if (c === "E") dio = { x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, poseT: 0, face: 1 };
      if (c === "M") kitty = { x: x + .5, y: y + .5, st: "prowl", t: 0, cool: 2, prey: null, nx: null, face: 1, anim: 0 };
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; ate = 0; spilled = false; wine = new Map(); shakeI = -1; shakeT = 0;
      vines = []; vineAt = new Set();
      L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === "v") { vines.push({ i: y * E.W + x, x: x + .5, y: y + .5, stage: LEAFY, bulge: 0, eaten: false }); vineAt.add(y * E.W + x); } }));
      pickWalls(); setupPush(); refusedSeen = E.push.refused;
      if (dio) { dioHome = E.homeAround(dio, DIO.god.range); E.pickStep(dio, dioHome); }
    },
    kindOf: t => t,
    pushFloorOK: i => ["floor", "mud", "wine"].includes(E.grid[i]) && !vineAt.has(i),
    pushBodies: () => [kitty, dio].filter(Boolean).map(o => ({ x: o.x, y: o.y, r: .32 })),
    god: () => dio,
    afterOpen() { if (dio) { dio.px = -1; dio.py = -1; E.pickStep(dio, dioHome); } },

    // ---------- the halves: leafy, then harvest (design page A, "The harvest cycle") ----------
    phaseEnd(id) {
      if (id === "leafy" && dio) { scene = { t: 0 }; return true; }   // the view slides to Dionysus as they strike their power pose
      return false;
    },
    phaseStart(id) {
      for (const v of vines) { v.eaten = false; v.bulge = 1; }
      if (id === "harvest") { E.speak("harvest", null); E.say("Harvest! Every vine swells with grapes. Keep your goats away from the purple ones."); }
      else { E.speak("gone", dio); E.say("The grapes are gone. The vines are only leaves again."); }
    },
    scene: () => !!scene,
    stepScene(dt) {
      const t0 = scene.t; scene.t += dt;
      if (t0 < .5 && scene.t >= .5 && dio) { dio.poseT = 2.6; E.popBig(dio.x, dio.y - .6, "Revel!"); E.shake = .3; }
      if (t0 < .6 && scene.t >= .6) E.speak("grapes", dio);
      if (t0 < 1.1 && scene.t >= 1.1) for (const v of vines) v.bulge = 1;   // Kelly: every vine bulges and grows
      for (const v of vines) { v.stage = stageOf(v); v.bulge = Math.max(0, v.bulge - dt * 1.5); }
      if (dio) dio.poseT = Math.max(0, dio.poseT - dt);
      if (scene.t > 3.4) { scene = null; E.nextPhase(); }
    },
    focus: () => scene && dio ? dio : null,
    barNow: () => scene ? "Harvest now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      if (dio) { dio.poseT = Math.max(0, dio.poseT - dt); if (dio.poseT <= 0) E.stroll(dio, DIO.god.speed, dt, dioHome); }
      // the vines (all at once, on the clock)
      for (const v of vines) { const s = stageOf(v); if (s !== v.stage) { v.stage = s; v.bulge = 1; } v.bulge = Math.max(0, v.bulge - dt * 2); }
      // a goat you lead past purple grapes eats them (Kelly's rule); it shows it has seen them first
      for (const g of E.goats) {
        g.spots = false;
        if (g.st !== "follow" || g.dio) continue;
        if (purpleNear(g, DIO.spotReach)) g.spots = true;
        const v = purpleNear(g, DIO.eatReach); if (!v) continue;
        const fi = E.flock.indexOf(g); if (fi >= 0) E.flock.splice(fi, 1);
        g.st = "busy"; g.dio = "eat"; g.dioT = DIO.eat; g.fear = 0; g.face = v.x >= g.x ? 1 : -1; g.ate = true;
        v.eaten = true; v.stage = LEAFY; v.bulge = 1; ate++;
        E.pop(g.x, g.y, "gorging!"); E.say("A goat is gorging itself on purple grapes! It'll be drunk, then fall asleep.");
      }
      // spilled wine: goats on it are a little nervous; it dries after 40 s (version 1)
      for (const g of E.goats) if ((g.st === "follow" || g.st === "idle") && !g.dio && E.tileAt(g.x, g.y) === "wine") g.fear += DIO.wine.fear * dt;
      for (const [i, t] of wine) {
        if (t - dt > 0) { wine.set(i, t - dt); continue; }
        wine.delete(i);
        if (E.grid[i] === "wine") E.grid[i] = "floor";
        else { const b = E.push.at.get(i); if (b && b.under === "wine") b.under = "floor"; const s = E.push.slides.find(s => s.from === i); if (s && s.under === "wine") s.under = "floor"; }
      }
      // a wall that won't slide (it would cut off a goat, a shrine or the pen): one short shake on the wall you lean on
      shakeT = Math.max(0, shakeT - dt);
      if (E.push.refused !== refusedSeen) {
        refusedSeen = E.push.refused; const h = E.hero; let best = -1, bd = 1.4;
        for (const i of E.push.at.keys()) { const d = Math.hypot(i % E.W + .5 - h.x, ((i / E.W) | 0) + .5 - h.y); if (d < bd) { bd = d; best = i; } }
        shakeI = best; shakeT = .35;
      }
      // near the far end, with a goat following you
      if (E.flock.length && E.hero.x > E.W - 8) E.speak("full", E.flock[0]);
      if (kitty) kittyStep(kitty, dt);
    },
    goat(g, dt) {
      if (g.st === "carried") { g.fear = 0; return true; }   // Kitty has it (his drawing shows it)
      if (!g.dio) return false;
      g.dioT -= dt;
      if (g.dio === "drunk") {
        if (g.st === "fainted" || g.st === "lured") return false;
        g.fear = Math.max(0, g.fear - 20 * dt);   // drunk goats stay calm (version 1)
        const a = E.time * 1.9 + (g.seedW || 0), s = DIO.wobble * dt * (g.st === "follow" ? 1 : .45);
        E.goatMove(g, Math.cos(a) * s, Math.sin(a * 1.3) * s);
        if (g.dioT <= 0) {   // drunk, then drunk asleep
          const fi = E.flock.indexOf(g); if (fi >= 0) E.flock.splice(fi, 1);
          g.st = "busy"; g.dio = "sleep"; g.dioT = DIO.sleep; E.pop(g.x, g.y, "zzz"); return true;
        }
        return false;
      }
      // eating, asleep or dizzy: it stays put and can't be led or scared
      g.fear = 0;
      if (g.dioT > 0) return true;
      if (g.dio === "eat") { g.st = "idle"; g.dio = "drunk"; g.dioT = DIO.drunk; g.seedW = Math.random() * 6; g.grace = .5; E.pop(g.x, g.y, "hic!"); return false; }
      if (g.dio === "sleep") E.pop(g.x, g.y, "yawn");
      g.st = "idle"; g.dio = null; g.grace = .5; return false;
    },
    // the one stop: the first time you meet Kitty (his ring plus 2 squares of you with no wall between, or his ring plus 1
    // square of a goat following you; Persephone version 2's rule, AI assumption)
    meet() {
      if (met || !kitty) return null;
      const R = K().ring, m = (E.dist(kitty, E.hero) < R + 2 && E.canHear(E.hero, kitty)) || E.flock.some(g => E.dist(g, kitty) < R + 1);
      if (!m) return null;
      met = true; return { first: "kitty", at: kitty, rule: "rule" };
    },
    goatArt(g, key) {
      if (g.st === "carried") return "goatNone";
      if (key === "faint") return null;
      if (g.dio === "eat") return "goatEat";
      if (g.dio === "sleep") return (DIO.sleep - g.dioT < DIO.yawn || g.dioT < DIO.yawn) ? "goatYawn" : "goatSleep";
      if (g.dio === "dizzy") return "goatDizzy";
      if (key === "scared") return null;
      if (g.dio === "drunk") return "goatDrunk";
      if (g.spots) return "goatSpots";
      return null;
    },

    // ---------- the opening: grapes on a vine by Dionysus (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? dio : null,
      food: () => dio ? { x: dio.x + .75, y: dio.y + .3 } : null,
      scent: "rgba(140,40,150,.6)",
      drawFood(f) { sheet("vine", PURPLE, f.x * E.T, (f.y + .15) * E.T, false, .8); }   // Kelly's vine with purple grapes
    },
    endCard({ saved, total, all, timeUp }) {
      const n = E.goats.filter(g => g.ate && g.st === "saved").length, words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-sleep.png",
        text: all ? (n ? `${words[n] || n} of them ${n === 1 ? "is" : "are"} still hiccuping.` : "Not one grape eaten. Dionysus is a little hurt.") : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Dionysus: "Big and generous, every word a toast. A low cello note on each." Kitty: "A purr, then all at once."
    // (design page D). AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "cello") {
        const f = [131, 147, 165, 196, 175][n % 5], lfo = AC.createOscillator(), lg = AC.createGain();
        o.type = "sawtooth"; o.frequency.setValueAtTime(f, t0); lfo.frequency.value = 5; lg.gain.value = 2.5; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t0); lfo.stop(t0 + .5);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.08, t0 + .06); g.gain.setValueAtTime(.08, t0 + .25); g.gain.exponentialRampToValueAtTime(.0001, t0 + .48); o.start(t0); o.stop(t0 + .5);
        return true;
      }
      if (kind === "purr") {
        if (n === 0) {   // the purr: a low rumble that flutters
          const lfo = AC.createOscillator(), lg = AC.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(55, t0);
          lfo.frequency.value = 24; lg.gain.value = .05; lfo.connect(lg); lg.connect(g.gain); lfo.start(t0); lfo.stop(t0 + .6);
          g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.06, t0 + .05); g.gain.exponentialRampToValueAtTime(.0001, t0 + .58); o.start(t0); o.stop(t0 + .6);
        } else {         // then all at once: quick bright chirps
          o.type = "triangle"; o.frequency.setValueAtTime(700 + (n % 3) * 120, t0); o.frequency.exponentialRampToValueAtTime(980, t0 + .05);
          g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.08, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + .07); o.start(t0); o.stop(t0 + .08);
        }
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floors = [].concat(A.floor), mud = E.art(A.mud), wi = E.art(A.wine);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        const fl = E.art(floors[E.tileHash(x, y) % floors.length]);
        if (k === "mud" && mud) ctx.drawImage(mud, px, py, T + .5, T + .5);
        else if (fl) ctx.drawImage(fl, px, py, T + .5, T + .5); else { ctx.fillStyle = "#b98d5c"; ctx.fillRect(px, py, T + .5, T + .5); }
        if (k === "wine") { if (wi) ctx.drawImage(wi, px, py, T + .5, T + .5); else { ctx.fillStyle = "rgba(110,20,80,.6)"; ctx.fillRect(px, py, T + .5, T + .5); } }
        else if (k === "wall" && !push.has(i)) drawWall(i, px, py);
      }
      E.drawKit();
    },
    drawables() {
      const out = vines.map(v => ({ y: v.y + .05, d: () => drawVine(v) }));
      if (kitty) out.push({ y: kitty.y, d: drawKitty });
      if (dio) out.push({ y: dio.y, d: drawDio });
      return out;
    },
    peek: () => ({ dio: dio && { x: dio.x, y: dio.y, poseT: dio.poseT }, kitty: kitty && { x: kitty.x, y: kitty.y, st: kitty.st, prey: kitty.prey ? kitty.prey.id : null }, scene: scene && { ...scene }, met, ate,
      vines: vines.map(v => ({ x: v.x, y: v.y, stage: v.stage, eaten: v.eaten })), wine: [...wine.keys()], kinds: [...kinds.entries()].map(([i, k]) => ({ i, k: k.k, src: k.src })), actors: { dio, kitty, kinds, vines } })
  };

  function drawWall(i, px, py) {
    const { ctx, T } = E, w = wallArt[i] || { kind: "inside", src: ASSETS.leafy.walls.inside };
    if (w.kind === "column" || w.kind === "vat") {
      const im = w.src && E.art(w.src);
      E.shadow(px + T / 2, py + T * .86, T * .42);
      if (im) { E.drawFit(im, px - T * .03, py - T * .06, T * 1.06, T * 1.06); return; }
      // fallback only (Kelly's grape column is art/pieces/col-grape.png): a pale stone column, grapes on top, if it fails to load
      const lw = Math.max(1.5, T / 26); ctx.save(); ctx.lineWidth = lw; ctx.strokeStyle = "#0b0805";
      ctx.fillStyle = "#e9dcc2"; ctx.beginPath(); ctx.roundRect(px + T * .3, py + T * .22, T * .4, T * .62, T * .04); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(11,8,5,.35)"; for (const f of [.4, .5, .6]) { ctx.beginPath(); ctx.moveTo(px + T * f, py + T * .26); ctx.lineTo(px + T * f, py + T * .8); ctx.stroke(); }
      ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#d8c7a4";
      ctx.beginPath(); ctx.roundRect(px + T * .22, py + T * .78, T * .56, T * .12, T * .03); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(px + T * .22, py + T * .14, T * .56, T * .11, T * .03); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#7a2a8a"; for (const [a, b] of [[.42, .1], [.52, .1], [.62, .1], [.47, .02], [.57, .02], [.52, -.06]]) { ctx.beginPath(); ctx.arc(px + T * a, py + T * (b + .06), T * .055, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = "#4d8a2a"; ctx.beginPath(); ctx.ellipse(px + T * .66, py + T * .02, T * .08, T * .045, -.5, 0, 7); ctx.fill(); ctx.stroke();
      ctx.restore(); return;
    }
    const src = w.kind === "edge" ? (w.src || ASSETS.leafy.walls.inside) : w.src, im = E.art(src);
    if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#3f5a26"; ctx.fillRect(px, py, T + .5, T + .5); }
    if (w.kind === "edge" && !w.src) { ctx.fillStyle = "rgba(18,30,52,.45)"; ctx.fillRect(px, py, T + .5, T + .5); }   // stand-in for Kelly's dolphin wall: her grapevine wall, darker
  }
  function drawVine(v) {
    const { ctx, T } = E, b = 1 + .14 * Math.sin(v.bulge * Math.PI);
    if (!sheet("vine", v.stage, v.x * T, (v.y + .45) * T, false, b)) { ctx.fillStyle = v.stage === PURPLE ? "#7a2a8a" : "#5a8a2a"; ctx.fillRect(v.x * T - T * .2, v.y * T - T * .6, T * .4, T); }
    if (v.stage === PURPLE) {   // purple grapes: a ring of the reach where a goat you lead will stop and eat
      ctx.save(); ctx.strokeStyle = `rgba(150,40,150,${.55 + .3 * Math.sin(E.time * 6)})`; ctx.lineWidth = Math.max(2, T / 14); ctx.setLineDash([T * .12, T * .1]);
      ctx.beginPath(); ctx.arc(v.x * T, v.y * T, DIO.eatReach * T, 0, 7); ctx.stroke(); ctx.restore();
    }
  }
  function drawKitty() {
    const { ctx, T } = E, m = kitty, k = K(), x = m.x * T, foot = (m.y + .32) * T, flip = m.face < 0;
    if (met && ["prowl", "stalk", "crouch"].includes(m.st)) {   // his ring (1.6 squares): a goat inside it can be pounced on
      ctx.save(); ctx.fillStyle = m.st === "prowl" ? "rgba(150,40,150,.06)" : "rgba(150,40,150,.13)"; ctx.beginPath(); ctx.arc(x, m.y * T, k.ring * T, 0, 7); ctx.fill();
      ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = -E.time * T * .5; ctx.strokeStyle = m.st === "prowl" ? "rgba(150,40,150,.35)" : "rgba(150,40,150,.8)"; ctx.lineWidth = Math.max(2, T / 16);
      ctx.beginPath(); ctx.arc(x, m.y * T, k.ring * T, 0, 7); ctx.stroke(); ctx.restore();
    }
    E.shadow(x, foot, T * .55);
    let ok;
    if (m.st === "crouch") ok = sheet("kPounce", 0, x, foot, flip);
    else if (m.st === "leap") { const f = 1 - Math.max(0, m.t) / k.leap; ok = sheet("kPounce", 1 + Math.min(3, (f * 4) | 0), x, foot - Math.sin(f * Math.PI) * T * .35, flip); }
    else if (m.st === "carry") ok = sheet("kCarryWalk", frameAt("kCarryWalk", m.anim), x, foot, flip);   // stand-in: his drawing carries the cream goat
    else if (m.st === "play") ok = sheet("kPlay", frameAt("kPlay", m.anim), x, foot, flip);              // stand-in: the same
    else if (m.st === "rest" || E.state !== "play") ok = sheet("kitty", 0, x, foot, flip);
    else ok = sheet("kStalk", frameAt("kStalk", m.anim * (m.st === "stalk" ? .7 : 1)), x, foot, flip);
    if (!ok) { ctx.fillStyle = "#b03aa8"; ctx.beginPath(); ctx.arc(x, m.y * T, T * .35, 0, 7); ctx.fill(); }
  }
  function drawDio() {
    const { ctx, T } = E, x = dio.x * T, foot = (dio.y + .38) * T, dx = dio.x - (dio.lx ?? dio.x), moving = Math.hypot(dx, dio.y - (dio.ly ?? dio.y)) > .0005;
    if (Math.abs(dx) > .0005) dio.face = Math.sign(dx); dio.lx = dio.x; dio.ly = dio.y;
    E.shadow(x, foot, T * .4);
    if (dio.poseT > 0) {   // the power pose, with a glow
      ctx.save(); for (const [r, a] of [[1.6, .12], [1.2, .16], [.8, .22]]) { ctx.fillStyle = `rgba(220,120,220,${a})`; ctx.beginPath(); ctx.arc(x, foot - T, T * r, 0, 7); ctx.fill(); } ctx.restore();
      sheet("dioPower", 0, x, foot, false); return;
    }
    if (moving && E.state === "play") sheet("dioWalk", frameAt("dioWalk", E.time), x, foot, dio.face > 0);
    else sheet("dio", 0, x, foot, false);
  }
  return GOD;
})();
