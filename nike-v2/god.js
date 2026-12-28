// ============================================================
//  NIKE, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Nike is she/her.
//  Built from Figma "Greece", pages "Nike · Maze, version 2" (A to E) and "Nike · Pieces".
//  Kelly has given no rules of her own for Nike: every rule below is the design's, and the design marks them all
//  "AI ASSUMPTION" (Kelly hasn't reviewed them). Kelly's rules that hold here are the ones every version 2 level keeps: her
//  premise, shrines poof goats into the pen, a long herd drops goats, they scare easily and fall over, the stick, speech word
//  by word, the view looking down, "Use the new walls and columns throughout", and her placeholder goat (Dec 28: "Just use my
//  placeholder goat, the one from the original Persephone level, anywhere where I haven't defined a god specific goat.").
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
//   Nothing here blocks, pushes or bounces the shepherd: not Nike, not Zeus's chariot. The chariot faints goats only.
//  The design's rules (AI assumptions, not said yes to yet):
//   - Race on the clock: 35 s of warm-up, then 25 s of race, round and round. When warm-up runs out the view slides to Nike
//     (the clock and the goats wait) and a trumpet blows; in race the herd and the chariot both go 1.5 times as fast; then the
//     trumpet blows again, everybody walks, and the wreath goat stops to brag.
//   - The victory wreath: lead a goat over it and it puts it on (it goes on by itself when a goat walks over it). The herd
//     chases whichever goat wears the wreath, and that goat follows you. Goats within 6 squares of the wreath chase it, even
//     away from you. The wreath goat runs a little ahead and stops to brag every 10 seconds. Nike moves the wreath to a new
//     goat each time a race starts, and the whole herd turns around.
//   - The finish line, in front of the pen's gate: get the wreath over it and the whole herd in sight heads for the pen.
//   - Nike flies over the hedges and lands nowhere for long.
//   - Zeus's chariot laps the big track without slowing down. You hear it 2 seconds before you see it. Every goat within its
//     ring (1.6 squares) faints as it thunders past. It never hits anyone. The one stop is the first time it comes by.
//  AI assumptions of this build are marked "this build" in RULES below. Every number is here, at the top, to change easily.
// ============================================================
window.GOD = (() => {
  // ---------- Nike's rules and numbers. All AI assumptions: the design's unless marked "this build". ----------
  const RULES = {
    raceSpeed: 1.5,       // design: in race the herd and the chariot both go 1.5 times as fast
    chariotRing: 1.6,     // design: the ring around the chariot, squares; every goat inside it faints as it passes
    hearAhead: 2,         // design: you hear the chariot 2 seconds before you see it
    chase: 6,             // design: goats within 6 squares of the wreath chase it, even away from you (this build: with no wall between)
    bragEvery: 10,        // design: the wreath goat stops to brag every 10 seconds (and once when race ends)
    bragFor: 0.8,         // this build: a brag lasts 0.8 s (longer and a walking shepherd leaves it behind)
    chaseSpeed: 3.2,      // this build: how fast a goat runs after the wreath goat, squares a second (warm-up pace)
    joinAt: 1.2,          // this build: a goat that catches the wreath goat while it follows you joins your herd
    finishSight: 12,      // this build: "the whole herd in sight" = goats within 12 squares of the finish line, no wall between
    homeSpeed: 3.2,       // this build: how fast goats walk themselves into the pen after the wreath crosses the line
    nikeHop: 5,           // this build: Nike lands nowhere for long: a new spot every 5 seconds
    nikeRange: 7,         // this build: ... within 7 squares of where she starts
    nikeFly: 9,           // this build: Nike flies 9 squares a second
    meetRange: 4.5,       // this build: the one stop comes when the chariot is within 4.5 squares of you, no wall between
    faintSecs: 3          // this build: a goat the chariot faints is down for 3 s (the engine's usual faint)
  };

  let E = null, L = null, nike = null, ch = null, wreath = null, finishI = -1, onFinish = false;
  let wallArt = [], pushPic = new Map(), lapSet = new Set(), scene = null, met = false, raceSeen = false;
  let bragT = 0, brag = 0, penField = null, chase = { i: -1, f: null }, saidChase = 0, saidFaint = 0, clopT = 0, popT = 0, heard = 0, base = null, myAC = null;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const race = () => E.phaseId === "race";
  const mult = () => race() ? RULES.raceSpeed : 1;
  const live = g => g && g.st !== "dead" && g.st !== "saved";
  const out = g => live(g) && g.st !== "shrine" && E.tileAt(g.x, g.y) !== "pen";
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const inFlock = g => E.flock.indexOf(g) >= 0;
  const wearer = () => wreath && wreath.on;

  // ---------- the map ----------
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.warm.walls;
    wallArt = []; pushPic = new Map(); finishI = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x, edge = y === 0 || y === H - 1 || x === 0 || x === W - 1;
      if (c === "X") wallArt[i] = { kind: "column", src: A.columns[pick(A.columns.length, x, y)] };
      else if (c === "#") wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] };
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "L") finishI = i;
    }
  }
  function mapChanged() {   // a slide keeps its picture when it moves (the engine moves one at a time); paths change
    penField = null; chase = { i: -1, f: null };
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
  }
  // the chariot's lap (levels.js). A square it may use: path, mud or a shrine (design: shrines have "no effect" on it; it goes
  // around the finish line and stays out of the pen). A lap that doesn't fit the map: up and down its row instead (this build).
  const lapOK = (x, y) => { const c = (L.map[y] || "")[x]; return c !== undefined && ".mgwEMS".includes(c); };
  function makeLap() {
    let lap = (L.lap || []).map(([x, y]) => ({ x, y }));
    const fits = lap.length >= 4 && lap.every((p, k) => { const q = lap[(k + 1) % lap.length]; return lapOK(p.x, p.y) && Math.abs(p.x - q.x) + Math.abs(p.y - q.y) === 1; });
    if (!fits && ch) {
      let x0 = ch.sx, x1 = ch.sx; const y = ch.sy;
      while (lapOK(x0 - 1, y)) x0--; while (lapOK(x1 + 1, y)) x1++;
      lap = []; for (let x = x0; x <= x1; x++) lap.push({ x, y }); for (let x = x1 - 1; x > x0; x--) lap.push({ x, y });
      if (lap.length < 2) lap = [{ x: ch.sx, y }, { x: ch.sx, y }];
    }
    lapSet = new Set(lap.map(p => p.y * E.W + p.x));
    return lap;
  }

  // ---------- the wreath ----------
  function crown(g) {
    wreath.on = g; wreath.spot = null; nike.carry = false; nike.to = null;
    E.puff(g.x, g.y - .4, 5, .8); E.pop(g.x, g.y, "crowned!");
    const i = E.flock.indexOf(g); if (i > 0) { E.flock.splice(i, 1); E.flock.unshift(g); }   // the wreath goat runs a little ahead
    bragT = RULES.bragEvery; brag = 0;
    E.speak("crown", nike);
    E.say("A goat put on the wreath. The herd chases it, and it follows you.");
  }
  // design: Nike moves the wreath to a new goat each time a race starts, and the whole herd turns around. This build: she
  // picks the goat out in the maze nearest you (so you see the herd turn), else the last goat in your herd.
  function moveWreath() {
    const now = wearer(), cand = E.goats.filter(g => out(g) && g !== now && g.st !== "home");
    if (!cand.length) return;
    const loose = cand.filter(g => !inFlock(g)).sort((a, b) => E.dist(a, E.hero) - E.dist(b, E.hero));
    const to = loose.length && E.dist(loose[0], E.hero) < 14 ? loose[0] : (E.flock.filter(g => g !== now).pop() || loose[0]);
    if (!to) return;
    if (wreath.spot) E.puff(wreath.spot.x, wreath.spot.y, 5, .8);
    wreath.on = null; wreath.spot = null; nike.carry = true; nike.to = to; nike.landed = false;
  }
  // design: get the wreath over the finish line at the pen and the rest follow it in ("the whole herd in sight heads for the pen")
  function homeRun() {
    const fx = finishI % E.W + .5, fy = ((finishI / E.W) | 0) + .5, at = { x: fx, y: fy };
    let n = 0;
    for (const g of E.goats) {
      if (!out(g) || g.st === "fainted" || g.st === "home" || E.dist(g, at) > RULES.finishSight || !E.canHear(at, g)) continue;
      const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
      g.st = "home"; n++;
    }
    if (n) { E.popBig(fx, fy, "FINISH!"); E.say(`The wreath crossed the finish line: ${n} goat${n === 1 ? "" : "s"} head${n === 1 ? "s" : ""} for the pen.`); }
  }
  function fieldFrom(g) {   // goat paths to the wreath goat, redone when it moves to a new square
    const i = E.idx(g.x, g.y); if (chase.i !== i) chase = { i, f: E.distField(g) }; return chase.f;
  }
  function walkTo(g, field, to, speed, dt) {
    const p = E.downhill(g, field, to), dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy);
    if (d < .02) { g.mv = false; return; }
    const mv = Math.min(d, speed * dt * E.groundPace(g)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .03) g.face = Math.sign(dx); g.mv = true;
  }

  // ---------- sounds (design page D: Nike "A drum tap on each word", the chariot "Hooves first, then the word". AI assumption:
  // the notes). The trumpet and the chariot's hooves off screen use their own sound, started by the first tap or key. ----------
  function ac() {
    try { if (!myAC && (window.AudioContext || window.webkitAudioContext)) myAC = new (window.AudioContext || window.webkitAudioContext)(); if (myAC && myAC.state === "suspended") myAC.resume(); } catch (_) { myAC = null; }
    return myAC && myAC.state === "running" ? myAC : null;
  }
  if (typeof addEventListener === "function") for (const ev of ["pointerdown", "keydown"]) addEventListener(ev, () => { ac(); }, { passive: true });
  function clop(A, t0, vol, f) {
    const o = A.createOscillator(), g = A.createGain(); o.connect(g); g.connect(A.destination); o.type = "square"; o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f * .55, t0 + .05);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + .06); o.start(t0); o.stop(t0 + .07);
  }
  function trumpet() {
    const A = ac(); if (!A) return;
    try {
      const t0 = A.currentTime;
      [[392, 0], [523, .14], [659, .28], [784, .42]].forEach(([f, d], k) => {
        const o = A.createOscillator(), g = A.createGain(), lp = A.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2200;
        o.connect(lp); lp.connect(g); g.connect(A.destination); o.type = "sawtooth"; o.frequency.setValueAtTime(f, t0 + d);
        const len = k === 3 ? .45 : .13;
        g.gain.setValueAtTime(.0001, t0 + d); g.gain.exponentialRampToValueAtTime(.09, t0 + d + .02); g.gain.setValueAtTime(.09, t0 + d + len - .04); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + len); o.start(t0 + d); o.stop(t0 + d + len + .02);
      });
    } catch (_) { /* no sound */ }
  }
  // where the view is (the engine's own numbers, for "you hear it before you see it")
  function offView(o) {
    const G = window.GAME; if (!G || !G.cam || !G.T) return 0;
    const half = G.VW / 2 / (G.cam.z || 1) / G.T, d = Math.abs(o.x - G.cam.x / G.T);
    return Math.max(0, d - half);   // squares outside the view, 0 when it shows
  }

  return {
    letters: { E: "floor", M: "floor", w: "floor", L: "floor" },
    pushPlain: "w",
    next: { href: "../selene-v2/", name: "Selene" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(60,22,8,.42)",
    phases: Lv => [
      { id: "warm", label: "Warm-up", secs: Lv.warm, bar: "#1d3b18", pill: "#0f240c", flash: "255,214,90" },
      { id: "race", label: "Race", secs: Lv.race, bar: "#8a3414", pill: "#5a1f08", flash: "255,140,60" }
    ],
    parse(c, x, y) {
      if (x === 0 && y === 0) { nike = null; ch = null; wreath = { spot: null, on: null, home: null }; }
      if (c === "E") nike = { x: x + .5, y: y + .5, hx: x + .5, hy: y + .5, tx: x + .5, ty: y + .5, hopT: RULES.nikeHop, carry: false, to: null, landed: true, lx: x + .5 };
      if (c === "M") ch = { x: x + .5, y: y + .5, sx: x, sy: y, k: 0, face: 1, lap: null };
      if (c === "w") wreath.spot = wreath.home = { x: x + .5, y: y + .5 };
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; raceSeen = false; onFinish = false; brag = 0; bragT = RULES.bragEvery;
      penField = null; chase = { i: -1, f: null }; saidChase = saidFaint = clopT = popT = 0;
      if (!base) base = { goat: E.TUNE.goatSpeed, scatter: E.TUNE.scatterSpeed };
      E.TUNE.goatSpeed = base.goat; E.TUNE.scatterSpeed = base.scatter;
      pickWalls();
      if (ch) { ch.lap = makeLap(); ch.k = 0; const p = ch.lap[0]; ch.x = p.x + .5; ch.y = p.y + .5; }
    },
    mapChanged,
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !lapSet.has(i) && i !== finishI,   // no slide onto the chariot's track or the line
    god: () => nike,
    afterOpen() { if (nike) { nike.hopT = RULES.nikeHop; } if (ch) ch.k = 0; for (const g of E.goats) g.mv = false; },

    // ---------- the halves: warm-up, then race (design page A, "The race cycle") ----------
    phaseEnd(id) {
      if (id === "warm" && nike) { scene = { t: 0, first: !raceSeen, blown: false }; raceSeen = true; if (scene.first) E.speak("getset", nike); return true; }
      return false;
    },
    phaseStart(id) {
      E.TUNE.goatSpeed = base.goat * mult(); E.TUNE.scatterSpeed = base.scatter * mult();
      if (id === "race") {
        moveWreath();
        E.speak("racego", null);
        E.say("Race! The herd and the chariot go half as fast again. Nike is moving the wreath.");
      } else {   // cool down: the trumpet blows again and everybody walks; the wreath goat stops to brag
        trumpet(); bragT = 0;
        E.speak("breathe", nike);
        E.say("Warm-up. Everybody walks again.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) {
      scene.t += dt;
      if (!scene.blown && scene.t >= .5) { scene.blown = true; trumpet(); E.shake = .3; E.popBig(nike.x + .8, nike.y - .2, "GO!"); }
      if (scene.t > (scene.first ? 2.6 : 1.5)) { scene = null; E.nextPhase(); }
    },
    focus: () => scene ? nike : null,
    barNow: () => scene ? "Race now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      const W = E.W;
      // Nike: she flies over the hedges and lands nowhere for long; in race she carries the wreath to its new goat
      if (nike) {
        if (nike.carry && nike.to && !out(nike.to)) { nike.to = null; const c = E.goats.filter(g => out(g) && g.st !== "home"); if (c.length) nike.to = c.sort((a, b) => E.dist(a, E.hero) - E.dist(b, E.hero))[0]; }
        const goal = nike.carry && nike.to ? nike.to : { x: nike.tx, y: nike.ty };
        const dx = goal.x - nike.x, dy = goal.y - nike.y, d = Math.hypot(dx, dy);
        nike.lx = nike.x;
        if (d > .05) { const mv = Math.min(d, RULES.nikeFly * dt); nike.x += dx / d * mv; nike.y += dy / d * mv; nike.landed = false; if (Math.abs(dx) > .02) nike.face = Math.sign(dx); }
        else nike.landed = true;
        if (nike.carry && nike.to && d < .35) crown(nike.to);
        if (!nike.carry && nike.landed && (nike.hopT -= dt) <= 0) {   // a new spot: a path square near where she started
          nike.hopT = RULES.nikeHop;
          const opts = [];
          for (let y = 1; y < E.H - 1; y++) for (let x = Math.max(1, Math.floor(nike.hx - RULES.nikeRange)); x <= Math.min(W - 2, nike.hx + RULES.nikeRange); x++)
            if (E.walks(E.grid[y * W + x]) && !lapSet.has(y * W + x) && Math.hypot(x + .5 - nike.x, y + .5 - nike.y) > 1.5) opts.push([x, y]);
          if (opts.length) { const [x, y] = opts[(Math.random() * opts.length) | 0]; nike.tx = x + .5; nike.ty = y + .5; }
        }
      }
      // the wreath on the ground: a goat that walks over it puts it on
      if (wreath.spot) {
        const g = E.goats.find(o => out(o) && (o.st === "idle" || o.st === "follow" || o.st === "chase") && E.dist(o, wreath.spot) < .55);
        if (g) crown(g);
      }
      // the wreath goat got home (pen or shrine): Nike takes the wreath back for the next race (this build)
      const w = wearer();
      if (w && !live(w)) { wreath.on = null; if (nike) { nike.carry = true; nike.to = null; } E.say("The wreath goat is home. Nike takes the wreath back for the next race."); }
      // the finish line
      const wn = wearer();
      if (wn && finishI >= 0) { const on = E.idx(wn.x, wn.y) === finishI; if (on && !onFinish) homeRun(); onFinish = on; } else onFinish = false;
      // brag: every 10 seconds the wreath goat stops and shows off (only while it follows you)
      if (wn && inFlock(wn) && brag <= 0 && (bragT -= dt) <= 0) { bragT = RULES.bragEvery; brag = RULES.bragFor; E.pop(wn.x, wn.y, "I'm first!"); }
      // Zeus's chariot: it laps the big track without slowing down, and every goat in its ring faints as it thunders past
      if (ch) {
        const n = ch.lap.length, sp = L.chariot.speed * mult();
        ch.k = (ch.k + sp * dt) % n;
        const a = ch.lap[Math.floor(ch.k) % n], b = ch.lap[(Math.floor(ch.k) + 1) % n], f = ch.k - Math.floor(ch.k);
        const nx = a.x + .5 + (b.x - a.x) * f, ny = a.y + .5 + (b.y - a.y) * f;
        if (Math.abs(nx - ch.x) > .001) ch.face = Math.sign(nx - ch.x);
        ch.x = nx; ch.y = ny;
        for (const g of E.goats) {
          if (!out(g) || g.st === "fainted" || E.dist(g, ch) >= RULES.chariotRing) continue;
          E.faint(g, RULES.faintSecs, true);
          if (E.time - saidFaint > 4) { saidFaint = E.time; E.say("The chariot thundered past and a goat fainted. Cross behind it."); }
        }
        // you hear it 2 seconds before you see it (this build: hoofbeats and a "clop clop" tag at the side it comes from)
        const off = offView(ch);
        if (off > 0 && off <= sp * RULES.hearAhead && Math.abs(ch.y - E.hero.y) < E.H) {
          if ((clopT -= dt) <= 0) { clopT = .2; const A = ac(); if (A) try { const v = .05 * (1 - off / (sp * RULES.hearAhead + .01)) + .01; clop(A, A.currentTime, v, 780); clop(A, A.currentTime + .08, v * .8, 640); } catch (_) { /* no sound */ } }
          if ((popT -= dt) <= 0) { popT = 1.1; heard++; E.pop(E.hero.x + Math.sign(ch.x - E.hero.x) * 2.6, Math.max(2, E.hero.y + .3), "clop clop"); }
        }
      }
      if (E.flock.length && E.hero.x > W - 8) E.speak("win", E.flock[0]);
    },
    goat(g, dt) {
      // over the finish line with the wreath: it walks itself into the pen
      if (g.st === "home") {
        if (!penField) { const pb = E.L.map.findIndex(r => r.includes("P")), py = E.L.map.findIndex((r, y) => y > pb && !r.includes("P")) - 1, px = E.L.map[py].lastIndexOf("P"); penField = E.distField({ x: px + .5, y: py + .5 }); }
        if (E.tileAt(g.x, g.y) === "pen") { g.x = Math.floor(g.x) + .5; g.y = Math.floor(g.y) + .5; g.st = "follow"; E.flock.push(g); return false; }   // well inside: the engine counts it home
        walkTo(g, penField, { x: g.x - 1, y: g.y }, RULES.homeSpeed * mult(), dt);
        return true;
      }
      const w = wearer();
      if (g === w && brag > 0) { brag -= dt; g.mv = false; return true; }   // bragging: it stands still
      if (g.st === "chase" && (!w || !live(w))) { g.st = "idle"; g.mv = false; return true; }
      if (!w || g === w || !out(g)) return false;
      const wIn = inFlock(w), d = E.dist(g, w), near = d <= RULES.chase && E.canHear(g, w);
      if (g.st === "chase") {
        if (d > RULES.chase + 3) { g.st = "idle"; g.mv = false; return true; }
        if (wIn && d < RULES.joinAt) { g.st = "follow"; E.flock.push(g); g.mv = false; E.pop(g.x, g.y, "baa"); return true; }
        if (d < .9) { g.mv = false; return true; }
        walkTo(g, fieldFrom(w), w, RULES.chaseSpeed * mult(), dt);
        return true;
      }
      if (g.st === "idle" && near) { g.st = "chase"; E.pop(g.x, g.y, "!"); return true; }
      if (g.st === "follow" && near && !wIn) {   // the wreath goat isn't with you: your goats leave you for it
        const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
        g.st = "chase"; E.pop(g.x, g.y, "the wreath!");
        if (E.time - saidChase > 4) { saidChase = E.time; E.say("Your goats ran after the wreath goat. Go and get it."); }
        return true;
      }
      return false;
    },
    // the one stop: the first time the chariot comes by (design page B, screen 10)
    meet() {
      if (met || !ch || E.dist(E.hero, ch) > RULES.meetRange || !E.canHear(E.hero, ch)) return null;
      met = true; return { first: "cloppity", at: ch, rule: "behind" };
    },
    goatArt(g, key) {
      if ((g.st === "chase" || g.st === "home") && key !== "faint" && key !== "scared") return g.mv ? "goatWalk" : "goatIdle";
      if (g === wearer() && brag > 0) return "goatIdle";
      return null;
    },

    // ---------- the opening (design page B, screens 1 to 4): the goats smell a picnic basket in the stands ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? nike : null,
      food: () => nike ? { x: nike.x + .75, y: nike.y + .2 } : null,
      scent: "rgba(200,120,40,.6)",
      drawFood(f, t) {   // a picnic basket with a checked cloth (AI assumption: drawn in code, no picture yet)
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, w = T * .42, h = T * .26;
        ctx.save(); ctx.lineWidth = Math.max(1, T / 30); ctx.strokeStyle = "#0b0805";
        ctx.beginPath(); ctx.arc(x, y - h * .1, w * .38, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = "#b9853f"; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h * .1, w, h, h * .2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#d93a3a"; for (let k = 0; k < 4; k++) { ctx.fillRect(x - w / 2 + k * w / 4, y - h * .22, w / 8, h * .18); }
        ctx.globalAlpha = .5 + .5 * Math.sin(t * 6); ctx.fillStyle = "#fffbe6"; ctx.beginPath(); ctx.arc(x + w * .3, y - h * .5, T * .04, 0, 7); ctx.fill();
        ctx.restore();
      }
    },
    endCard({ saved, all, timeUp }) {
      return { img: saved ? "art/pen.png" : "art/goats/goat-faint.png", text: all ? "Everyone is first. Nike checked." : timeUp ? "The clock ran out." : "Just a count." };
    },
    sound(kind, A, n) {
      try {
        const t0 = A.currentTime;
        if (kind === "drum") {   // Nike: a drum tap on each word
          const o = A.createOscillator(), g = A.createGain(); o.connect(g); g.connect(A.destination); o.type = "sine";
          o.frequency.setValueAtTime(n % 2 ? 150 : 120, t0); o.frequency.exponentialRampToValueAtTime(55, t0 + .12);
          g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.3, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + .16); o.start(t0); o.stop(t0 + .17);
          return true;
        }
        if (kind === "hooves") { clop(A, t0, .06, 820); clop(A, t0 + .09, .05, 660); return true; }   // the chariot: hooves first, then the word
      } catch (_) { /* no sound */ }
      return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floors = [].concat(A.floor), mud = E.art(A.mud);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        const floor = k === "mud" && mud ? mud : E.art(floors[E.tileHash(x, y) % floors.length]);
        if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = "#dacf64"; ctx.fillRect(px, py, T + .5, T + .5); }
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#4e6a32"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      // the big track: faint wheel ruts along the chariot's lap (this build, so you can see where it runs)
      if (ch && ch.lap.length > 2) {
        ctx.save(); ctx.strokeStyle = "rgba(110,70,30,.28)"; ctx.lineWidth = Math.max(1.5, T / 14); ctx.setLineDash([T * .16, T * .12]);
        for (const off of [-.16, .16]) { ctx.beginPath(); ch.lap.forEach((p, k) => { const X = (p.x + .5 + off) * T, Y = (p.y + .5 + off) * T; k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.stroke(); }
        ctx.restore();
      }
      // the finish line, in front of the pen's gate
      if (finishI >= 0) { const fx = finishI % W, fy = (finishI / W) | 0; E.drawFit(E.art(A.finish), fx * T + T * .04, fy * T + T * .04, T * .92, T * .92); }
      drawKit();
      // the wreath on the ground, bobbing a little
      if (wreath.spot) {
        const s = wreath.spot, bob = Math.sin(E.time * 3) * T * .05;
        ctx.save(); const gl = ctx.createRadialGradient(s.x * T, s.y * T, T * .05, s.x * T, s.y * T, T * .6); if (gl) { gl.addColorStop(0, "rgba(255,214,70,.7)"); gl.addColorStop(1, "rgba(255,214,70,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(s.x * T, s.y * T, T * .6, 0, 7); ctx.fill(); } ctx.restore();
        E.drawFit(E.sprite("wreath"), s.x * T - T * .36, s.y * T - T * .42 + bob, T * .72, T * .72);
      }
      // a soft gold glow under the wreath goat, so you can pick the leader out of the herd (this build)
      const lead = wearer();
      if (lead && live(lead)) { const gx = lead.x * T, gy = (lead.y + .25) * T, gl = ctx.createRadialGradient(gx, gy, T * .05, gx, gy, T * .55);
        if (gl) { gl.addColorStop(0, "rgba(255,214,70,.7)"); gl.addColorStop(1, "rgba(255,214,70,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(gx, gy, T * .55, T * .3, 0, 0, 7); ctx.fill(); } }
      // the chariot's ring: a dashed red circle (every goat inside it faints)
      if (ch) { ctx.save(); ctx.strokeStyle = "rgba(190,60,20,.8)"; ctx.fillStyle = "rgba(190,60,20,.07)"; ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .2, T * .15]); ctx.lineDashOffset = -E.time * T * .6;
        ctx.beginPath(); ctx.arc(ch.x * T, ch.y * T, RULES.chariotRing * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    },
    drawables() {
      const out_ = [];
      if (ch) out_.push({ y: ch.y + .02, d: drawChariot });
      const w = wearer(); if (w && w.st !== "dead") out_.push({ y: w.y + .004, d: () => drawWreathOn(w) });
      if (nike) out_.push({ y: nike.landed ? nike.y : 99, d: drawNike });   // in the air she draws over everything
      return out_;
    },
    // the autopilot check (/home/user/scripts/forkbot2.js): nothing extra
    peek: () => ({ nike: nike && { x: nike.x, y: nike.y, carry: nike.carry, to: nike.to ? E.goats.indexOf(nike.to) : -1, landed: nike.landed },
      chariot: ch && { x: ch.x, y: ch.y, k: ch.k, lap: ch.lap.length }, wreath: wreath && { spot: wreath.spot, on: wreath.on ? E.goats.indexOf(wreath.on) : -1 },
      scene: scene && { ...scene }, race: E && race(), met, heard, brag, bragT, rules: RULES, goatSpeed: E && E.TUNE.goatSpeed,
      states: E ? E.goats.map(g => g.st) : [], pushPic: [...pushPic], lapSet: [...lapSet], actors: { nike, ch, wreath }, homeRun, crown, moveWreath })
  };

  function drawKit() {   // the pen, torch altars (shrines), flag ropes and the three slides (stand-ins until they are drawn)
    const { ctx, T, W, H } = E, A = E.assets, fence = E.art(A.fence), shrine = E.art(A.shrine), pb = penBox();
    if (pb) E.drawFit(E.art(A.pen), pb.x * T, pb.y * T, pb.w * T, pb.h * T);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = E.grid[y * W + x], px = x * T, py = y * T;
      if (k === "shrine") {
        if (E.usedShrines.has(y * W + x)) { ctx.save(); for (const [r, a] of [[.62, .25], [.48, .45], [.34, .7]]) { ctx.fillStyle = `rgba(255,214,70,${a})`; ctx.beginPath(); ctx.arc(px + T / 2, py + T * .55, T * r, 0, 7); ctx.fill(); } ctx.restore(); }
        E.drawFit(shrine, px + T * .04, py + T * .04, T * .92, T * .92);
      }
      if (k === "fence") E.drawFit(fence, px + T * .04, py + T * .04, T * .92, T * .92);
    }
    const pics = A.walls.push, real = ctx;
    const pctx = {   // hands the engine's push-wall drawing each wall's own picture
      set fillStyle(v) { real.fillStyle = v; }, set strokeStyle(v) { real.strokeStyle = v; }, set lineWidth(v) { real.lineWidth = v; },
      fillRect: (...a) => real.fillRect(...a), strokeRect: (...a) => real.strokeRect(...a),
      drawImage(_, x, y, w, h) {
        const fx = (x + T * .02) / T, fy = (y + T * .02) / T; let best = null, bd = 1e9;
        for (const [i, p] of pushPic) { const d = Math.hypot(i % W - fx, ((i / W) | 0) - fy); if (d < bd) { bd = d; best = p; } }
        const im = E.art(pics[best == null ? pick(pics.length, Math.round(fx), Math.round(fy)) : best]);
        if (im) real.drawImage(im, x, y, w, h);
      }
    };
    E.push.draw(pctx, T, { ok: true, width: 1 });
  }
  function penBox() {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === "P") { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
    return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  function drawNike() {   // the design's sketch; in the air she bobs over a shadow on the ground
    const { ctx, T } = E, x = nike.x * T, ground = nike.y * T + T * .42, lift = nike.landed ? 0 : T * (.55 + Math.sin(E.time * 9) * .06);
    E.shadow(x, ground - T * .04, T * (nike.landed ? .34 : .24));
    E.drawFeet(E.sprite("nike"), x, ground - lift, T * 1.45, (nike.face || 1) < 0);
    if (nike.carry) { const im = E.sprite("wreath"); if (im) E.drawFit(im, x + T * .3, ground - lift - T * 1.3, T * .5, T * .5); }
    if (scene && !nike.landed) { ctx.save(); ctx.globalAlpha = .6; ctx.strokeStyle = "#f2c230"; ctx.lineWidth = Math.max(2, T / 12); ctx.beginPath(); ctx.arc(x, ground - lift - T * .7, T * .9, 0, 7); ctx.stroke(); ctx.restore(); }
  }
  function drawChariot() {   // the design's sketch, sparks behind it
    const { ctx, T } = E, x = ch.x * T, foot = ch.y * T + T * .42;
    E.shadow(x, foot - T * .04, T * .55);
    if (E.state === "play") { ctx.save(); ctx.strokeStyle = "rgba(242,194,48,.9)"; ctx.lineWidth = Math.max(1.5, T / 20);
      for (let k = 0; k < 3; k++) { const ox = -ch.face * T * (.6 + k * .18), oy = -T * (.15 + k * .12) + Math.sin(E.time * 30 + k) * T * .05; ctx.beginPath(); ctx.moveTo(x + ox, foot + oy); ctx.lineTo(x + ox - ch.face * T * .18, foot + oy); ctx.stroke(); } ctx.restore(); }
    const bob = E.state === "play" ? Math.abs(Math.sin(E.time * 14)) * T * .04 : 0;
    E.drawFeet(E.sprite("chariot"), x, foot - bob, T * 1.0, ch.face < 0);
  }
  function drawWreathOn(g) {   // the wreath on its goat's head
    const { T } = E, h = T * (g.st === "fainted" ? .6 : .82), foot = (g.y + .3) * T, im = E.sprite("wreath");
    if (!im) return;
    const x = g.x * T + (g.face < 0 ? -1 : 1) * T * .2, y = foot - h * (g.st === "fainted" ? .7 : 1.02);
    E.drawFit(im, x - T * .24, y - T * .26, T * .48, T * .48);
  }
})();
