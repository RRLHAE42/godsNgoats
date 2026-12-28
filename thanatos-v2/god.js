// ============================================================
//  THANATOS, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). He/him.
//  Built from Figma "Greece", pages "Thanatos · Maze, version 2" (A to E) and "Thanatos · Pieces".
//  Kelly has given no rules of her own for Thanatos: every rule below is the design's, and the design marks them all
//  "AI ASSUMPTION" (Kelly hasn't reviewed them). Kelly's rules that hold here are the ones every version 2 level keeps: her
//  premise, shrines poof goats into the pen, a long herd drops goats, they scare easily and fall over, the stick, speech word
//  by word, the view looking down, "Use the new walls and columns throughout", and her placeholder goat (Dec 28: "Just use my
//  placeholder goat, the one from the original Persephone level, anywhere where I haven't defined a god specific goat.").
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
//   Nothing here blocks, pushes or bounces the shepherd: not Thanatos, not Sisyphus's boulder. The boulder faints goats only.
//  The design's rules (AI assumptions, not said yes to yet):
//   - Bedtime on the clock: 35 s of evening, then 20 s of bedtime, round and round. When evening runs out the view slides to
//     Thanatos (the clock and the goats wait). At bedtime the night lights come on and every goat outside the pen yawns; one
//     that stands still for 3 seconds falls asleep on its feet until you walk up to it or bedtime ends; Thanatos walks 1.2
//     times as fast, because he thinks he is late. When bedtime ends, goats asleep on their feet wake; fainted ones still
//     need you.
//   - Here a fainted goat stays down and snores until you wake it (walk up to it) or Thanatos collects it.
//   - Thanatos walks to the nearest fainted goat with his list. He never runs. A white butterfly lands on the goat he will
//     visit next. If he gets there first he tucks the goat under his wing, hears it snore, says sorry and puts it back where
//     the level started. He never takes a goat for good. If he says sorry three times he takes a tea break and the level
//     ends early ("Pen the herd before he has to say sorry three times").
//   - Sisyphus's boulder rolls down its lane and stops at the bottom. It never hits a goat, and every goat inside its ring
//     faints as it rolls past. It rolls in the same lane each time, through hedges and all; you can hop out of the way (and
//     you walk straight through it). The one stop is the first time it rolls by.
//   - Sisyphus's sack: pick it up and pop Thanatos in: no goat faints for 10 seconds.
//  The design gives two sizes for the boulder's reach ("every goat within 3 tiles faints" and "Ring around the boulder,
//  squares: 1.6"). This build uses the ring, 1.6 (RULES.ring), and draws it; 3 would faint goats two rows away, through hedges.
//  AI assumptions of this build are marked "this build" in RULES below. Every number is here, at the top, to change easily.
// ============================================================
window.GOD = (() => {
  // ---------- Thanatos's rules and numbers. All AI assumptions: the design's unless marked "this build". ----------
  const RULES = {
    bedFast: 1.2,         // design: at bedtime Thanatos walks 1.2 times as fast
    napAfter: 3,          // design: a goat that stands still for 3 seconds at bedtime falls asleep on its feet
    sackSecs: 10,         // design: pop him in the sack and no goat faints for 10 seconds
    sorries: 3,           // design: "Sorries before it ends: 3" (0 turns the early end off)
    ring: 1.6,            // design: the ring around the boulder, squares; every goat inside it faints as it rolls past
    lane: 12,             // this build: the boulder's lane runs 12 squares from M toward the pen ("rolls back down the lanes")
    rollSpeed: 5,         // this build: it rolls down at 5 squares a second
    restSecs: 2,          // this build: it rests at the bottom for 2 seconds ("Stopped")
    upSpeed: 1.5,         // this build: then creeps back up its lane at 1.5 squares a second (somebody unseen pushes it)
    firstRoll: 0.6,       // this build: the first roll comes 0.6 of the way through its wait (12 s on Easy)
    wakeAt: 0.9,          // this build: walk within 0.9 squares of a fainted goat to wake it (the herd picks it up at 1)
    wakeMove: 0.4,        // this build: ... walking, at 0.4 squares a second or more (standing beside it wakes nobody)
    tuckSecs: 1.4,        // this build: Thanatos takes 1.4 s to tuck a goat in and say sorry
    reachAt: 0.55,        // this build: he reaches a goat at 0.55 squares
    homeRange: 3,         // this build: with nobody to visit he strolls within 3 squares of where he starts...
    strollPace: 0.6,      // ... at 0.6 of his pace
    sackAt: 0.6,          // this build: walk within 0.6 squares of the sack to pick it up; he pops in at once, wherever he is
    meetRange: 6          // this build: the one stop comes when the rolling boulder is within 6 squares of you
  };

  let E = null, L = null, th = null, boulders = [], sacks = [], wallArt = [], pushPic = new Map(), lampAt = [];
  let scene = null, met = false, bedSeen = false, sorry = 0, tea = false, saidFaint = 0, myAC = null, fieldT = null, fieldHome = null;
  const bedtime = () => E.phaseId === "bedtime";
  const live = g => g && g.st !== "dead" && g.st !== "saved";
  const out = g => live(g) && g.st !== "shrine" && E.tileAt(g.x, g.y) !== "pen";
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const inSack = () => !!(th && th.sackT > 0);
  // "walk up to it": you wake a goat by walking up to it, not by standing beside it (this build: moving at 0.4 squares a
  // second or more, and not up on a rope), so a herd that nods off around a shepherd standing still stays asleep
  const walking = () => E.hero.lift < .5 && Math.hypot(E.hero.vx, E.hero.vy) >= RULES.wakeMove;

  // ---------- the map ----------
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.evening.walls;
    wallArt = []; pushPic = new Map(); lampAt = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x, edge = y === 0 || y === H - 1 || x === 0 || x === W - 1;
      if (c === "X") { const k = pick(A.columns.length, x, y); wallArt[i] = { kind: "column", src: A.columns[k] }; if (k === 1) lampAt.push(i); }   // 1: the small lamp
      else if (c === "#") wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] };
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
    }
  }
  function mapChanged() {   // a slide keeps its picture when it moves (the engine moves one at a time); paths change
    fieldT = null; fieldHome = null;
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
  }

  // ---------- sounds (design page D: Thanatos "One quiet cello note on each word"; the boulder "Low rolling, then a small
  // voice". AI assumption: the notes). The boulder's roll uses its own sound, started by the first tap or key. ----------
  function ac() {
    try { if (!myAC && (window.AudioContext || window.webkitAudioContext)) myAC = new (window.AudioContext || window.webkitAudioContext)(); if (myAC && myAC.state === "suspended") myAC.resume(); } catch (_) { myAC = null; }
    return myAC && myAC.state === "running" ? myAC : null;
  }
  if (typeof addEventListener === "function") for (const ev of ["pointerdown", "keydown"]) addEventListener(ev, () => { ac(); }, { passive: true });
  function rumble(A, t0, len, vol) {
    const o = A.createOscillator(), g = A.createGain(), lp = A.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 220;
    o.connect(lp); lp.connect(g); g.connect(A.destination); o.type = "sawtooth"; o.frequency.setValueAtTime(52, t0); o.frequency.linearRampToValueAtTime(40, t0 + len);
    const lfo = A.createOscillator(), lg = A.createGain(); lfo.frequency.value = 11; lg.gain.value = vol * .6; lfo.connect(lg); lg.connect(g.gain); lfo.start(t0); lfo.stop(t0 + len);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .08); g.gain.setValueAtTime(vol, t0 + len - .2); g.gain.exponentialRampToValueAtTime(.0001, t0 + len); o.start(t0); o.stop(t0 + len + .02);
  }
  function rollSound(len) { const A = ac(); if (A) try { rumble(A, A.currentTime, Math.min(3, len), .12); } catch (_) { /* no sound */ } }

  // ---------- a goat faints: here it stays down and snores (design) ----------
  function down(g, why) {
    E.faint(g, 99, true); g.nap = false; g.tMax = 99;
    if (why) { E.say(why); }
  }
  function wake(g, how) {
    g.st = "idle"; g.fear = 20; g.t = 0; g.nap = false; g.grace = .5;
    E.pop(g.x, g.y, how || "awake!");
  }

  // ---------- Thanatos: to the nearest fainted goat, with his list ----------
  function fainted() { return E.goats.filter(g => live(g) && g.st === "fainted" && out(g)); }
  function chooseTarget() {
    const list = fainted(); if (!list.length) return null;
    const f = E.distField(th);
    let best = null, bd = 1e9;
    for (const g of list) { const d = f[E.idx(g.x, g.y)]; const v = d < 1e9 ? d : 1e6 + E.dist(th, g); if (v < bd) { bd = v; best = g; } }
    return best;
  }
  function walkTo(o, to, speed, dt, field) {
    let p = to;
    if (field && field[E.idx(o.x, o.y)] < 1e9) p = E.downhill(o, field, to);   // along goat paths; with no path he glides straight (he has wings)
    const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy);
    if (d < .01) return;
    const mv = Math.min(d, speed * dt); o.x += dx / d * mv; o.y += dy / d * mv; if (Math.abs(dx) > .01) o.face = Math.sign(dx);
  }
  function stepThanatos(dt) {
    if (!th) return;
    th.lx = th.x; th.ly = th.y;
    if (th.sackT > 0) {   // popped into the sack: he waits there
      if ((th.sackT -= dt) <= 0) { th.sackT = 0; E.puff(th.x, th.y, 6, .9); E.pop(th.x, th.y, "out!"); E.say("Thanatos climbed out of the sack. Goats can faint again."); }
      return;
    }
    if (th.tuck) {   // tucking a goat in, under his wing
      const g = th.tuck.g;
      if ((th.tuck.t -= dt) <= 0) {
        th.tuck = null;
        E.puff(g.x, g.y, 6, .9);
        g.x = g.start.x; g.y = g.start.y; g.lx = g.x; g.ly = g.y; g.st = "idle"; g.fear = 0; g.nap = false; g.grace = 2;
        E.puff(g.x, g.y, 6, .9);
        sorry++;
        if (RULES.sorries && sorry >= RULES.sorries) { tea = true; E.lastCause = "tea"; E.pop(th.x, th.y, "tea break"); }
        else E.say(`Thanatos said sorry (${sorry} of ${RULES.sorries}) and put that goat back where it started. Wake fainted goats before he gets there.`);
      }
      return;
    }
    const speed = L.thanatos.speed * (bedtime() ? RULES.bedFast : 1) * E.groundPace(th);
    if ((th.lookT -= dt) <= 0 || (th.to && !(th.to.st === "fainted" && out(th.to)))) {
      th.lookT = .5; const nt = chooseTarget();
      if (nt !== th.to) { th.to = nt; fieldT = null; }
    }
    if (th.to) {
      const g = th.to;
      if (!fieldT || fieldT.g !== g) fieldT = { g, f: E.distField(g) };
      walkTo(th, g, speed, dt, fieldT.f); th.mv = true;
      if (E.dist(th, g) <= RULES.reachAt) {
        g.st = "tucked"; th.tuck = { g, t: RULES.tuckSecs }; th.to = null; th.mv = false;
        E.pop(g.x + .35, g.y + .5, "snore..."); E.pop(th.x - .2, th.y - .45, "sorry!");
      }
      return;
    }
    // nobody to visit: back to where he started, then a little stroll
    const dh = E.dist(th, th.home);
    if (dh > RULES.homeRange + .5 || th.going) {
      if (!fieldHome) fieldHome = E.distField(th.home);
      th.going = dh > .3; walkTo(th, th.home, speed, dt, fieldHome); th.mv = true;
      if (!th.going) { th.x = th.home.x; th.y = th.home.y; th.tx = Math.floor(th.x); th.ty = Math.floor(th.y); th.px = -1; th.py = -1; E.pickStep(th, th.around); }
      return;
    }
    if (th.tx == null) { th.tx = Math.floor(th.x); th.ty = Math.floor(th.y); th.px = -1; th.py = -1; E.pickStep(th, th.around); }
    E.stroll(th, L.thanatos.speed * RULES.strollPace, dt, th.around); th.mv = true;
  }

  // ---------- Sisyphus's boulder: down its lane, a rest at the bottom, slowly back up, and again ----------
  function stepBoulders(dt) {
    for (const b of boulders) {
      b.cyc += dt;
      if (b.st === "top") { if (b.cyc >= b.wait) { b.st = "down"; b.cyc = 0; b.wait = L.boulder.every; b.face = -1; rollSound((b.top - b.bottom) / RULES.rollSpeed); } }
      else if (b.st === "down") {
        b.x = Math.max(b.bottom + .5, b.x - RULES.rollSpeed * dt); b.spin += RULES.rollSpeed * dt;
        if (b.x <= b.bottom + .5) { b.st = "stop"; b.restT = RULES.restSecs; E.shake = Math.max(E.shake, .15); }
        if (!inSack()) for (const g of E.goats) {   // it never hits a goat: every goat inside its ring faints as it passes
          if (!out(g) || g.st === "fainted" || g.st === "tucked" || E.dist(g, b) >= RULES.ring) continue;
          down(g);
          if (E.time - saidFaint > 4) { saidFaint = E.time; E.say("The boulder rolled by and a goat fainted. Walk up to it to wake it, before Thanatos gets there."); }
        }
      }
      else if (b.st === "stop") { if ((b.restT -= dt) <= 0) { b.st = "up"; b.face = 1; } }
      else if (b.st === "up") {
        b.x = Math.min(b.top + .5, b.x + RULES.upSpeed * dt); b.spin -= RULES.upSpeed * dt;
        if (b.x >= b.top + .5) { b.st = "top"; }
      }
    }
  }

  return {
    letters: { E: "floor", M: "floor", s: "floor" },
    next: { href: "../eris-v2/", name: "Eris" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(40,18,40,.42)",
    phases: Lv => [
      { id: "evening", label: "Evening", secs: Lv.evening, bar: "#3b3552", pill: "#25213a", flash: "255,214,150" },
      { id: "bedtime", label: "Bedtime", secs: Lv.bedtime, bar: "#18204a", pill: "#0d1330", flash: "120,140,230" }
    ],
    parse(c, x, y) {
      if (x === 0 && y === 0) { th = null; boulders = []; sacks = []; }
      if (c === "E") th = { x: x + .5, y: y + .5, home: { x: x + .5, y: y + .5 }, face: -1, to: null, tuck: null, sackT: 0, lookT: 0, going: false, tx: null };
      if (c === "M") boulders.push({ x: x + .5, y: y + .5, top: x, bottom: Math.max(5, x - RULES.lane), st: "top", cyc: 0, wait: 0, face: -1, spin: 0, restT: 0 });
      if (c === "s") sacks.push({ x: x + .5, y: y + .5, i: -1, taken: false });
    },
    init(e) {
      if (window.FLOORS && FLOORS.preload) FLOORS.preload(["mountain-path", "night-path", "mud"]);   // the night path shows only at bedtime
      E = e; L = E.L; scene = null; met = false; bedSeen = false; sorry = 0; tea = false; saidFaint = 0; fieldT = null; fieldHome = null;
      pickWalls();
      for (const s of sacks) s.i = Math.floor(s.y) * E.W + Math.floor(s.x);
      for (const b of boulders) { b.wait = L.boulder.every * RULES.firstRoll; b.cyc = 0; b.st = "top"; b.x = b.top + .5; }
      if (th) th.around = E.homeAround(th, RULES.homeRange);
      for (const g of E.goats) { g.start = { x: g.x, y: g.y }; g.nap = false; g.still = 0; }
    },
    mapChanged,
    pushBodies: () => th ? [{ x: th.x, y: th.y, r: .3 }] : [],
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !sacks.some(s => !s.taken && s.i === i),   // no slide onto a sack
    god: () => th,
    afterOpen() {
      if (th) { th.to = null; th.tuck = null; th.lookT = 0; th.tx = null; }
      for (const b of boulders) { b.cyc = 0; b.st = "top"; b.x = b.top + .5; }
      for (const g of E.goats) { g.nap = false; g.still = 0; }
    },
    calm: () => inSack(),   // design: no goat faints while he is in the sack
    over: () => tea && !(th && th.tuck),   // this build's one engine hook: he said sorry three times, the level ends early

    // ---------- the halves: evening, then bedtime (design page A, "The bedtime cycle") ----------
    phaseEnd(id) {
      if (id === "evening" && th) { scene = { t: 0, first: !bedSeen }; bedSeen = true; if (scene.first) E.speak("bedtime", th); return true; }
      return false;
    },
    phaseStart(id) {
      if (id === "bedtime") {   // the night lights come on and every goat outside the pen yawns
        for (const g of E.goats) if (out(g) && g.st !== "fainted" && g.st !== "tucked") { E.pop(g.x, g.y, "yawn"); g.still = 0; }
        E.speak("walking", null);
        E.say("Bedtime! A goat that stands still for 3 seconds nods off. Keep them walking.");
      } else {   // the night lights go out; goats asleep on their feet wake up
        let n = 0; for (const g of E.goats) if (g.nap) { g.nap = false; g.grace = .5; E.pop(g.x, g.y, "awake!"); n++; }
        E.speak("awake", th);
        E.say(n ? "Evening. Goats asleep on their feet woke up. Fainted ones still need you." : "Evening. The night lights go out.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) { scene.t += dt; if (scene.t > (scene.first ? 2.6 : 1.5)) { scene = null; E.nextPhase(); } },
    focus: () => scene ? th : null,
    barNow: () => scene ? "Bedtime now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      stepThanatos(dt);
      stepBoulders(dt);
      // the sack: walk over it to borrow it, and Thanatos pops in, wherever he is
      for (const s of sacks) if (!s.taken && th && E.dist(E.hero, s) <= RULES.sackAt) {
        s.taken = true; E.puff(s.x, s.y, 5, .8);
        if (th.tuck) { th.tuck.g.st = "fainted"; th.tuck = null; }
        th.to = null; th.sackT = RULES.sackSecs; E.puff(th.x, th.y, 8, 1);
        E.pop(th.x, th.y, "in the sack!");
        E.speak("sack", th);
        E.say(`You borrowed his sack and popped Thanatos in. No goat faints for ${RULES.sackSecs} seconds.`);
      }
      if (E.flock.length && E.hero.x > E.W - 8) E.speak("resting", E.flock[0]);
    },
    goat(g, dt) {
      if (g.st === "tucked") return true;   // under his wing
      if (g.st === "fainted") {   // it stays down and snores until you wake it (or he collects it)
        g.t = g.tMax = 99;
        if (E.dist(g, E.hero) <= RULES.wakeAt && walking()) { wake(g); E.say("You woke a fainted goat."); return false; }
        return true;
      }
      if (g.nap) {   // asleep on its feet: walk up to it
        g.fear = 0;
        if (E.dist(g, E.hero) <= 1 && walking()) { g.nap = false; E.pop(g.x, g.y, "awake!"); return false; }
        return true;
      }
      // at bedtime a goat that stands still for 3 seconds falls asleep on its feet
      if (bedtime() && out(g) && (g.st === "follow" || g.st === "idle")) {
        const moved = Math.hypot(g.x - (g.sx ?? g.x), g.y - (g.sy ?? g.y)) > .004;
        g.still = moved ? 0 : (g.still || 0) + dt;
        if (g.still >= RULES.napAfter) {
          const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
          g.st = "idle"; g.nap = true; g.still = 0; g.fear = 0;
          if (i >= 0) E.say("A goat stood still too long and nodded off. Walk up to it to wake it.");
          g.sx = g.x; g.sy = g.y; return true;
        }
      } else g.still = 0;
      g.sx = g.x; g.sy = g.y;
      // a fright (running, a thud): it faints and stays down (the engine's own line says it gets back up; here it doesn't)
      if (!inSack() && g.fear >= 100 && (g.st === "follow" || g.st === "idle")) {
        down(g, "A goat fainted. It stays down and snores: walk up to it to wake it, before Thanatos gets there.");
        for (const o of E.goats) if (o !== g && (o.st === "follow" || o.st === "idle") && !o.nap && E.dist(o, g) < E.TUNE.startleRange) o.fear += E.TUNE.startle;
        return true;
      }
      return false;
    },
    // the one stop: the first time the boulder rolls by (design page B, screen 10)
    meet() {
      if (met) return null;
      const b = boulders.find(b => b.st === "down" && E.dist(E.hero, b) <= RULES.meetRange);
      if (!b) return null;
      met = true; return { first: "rumble", at: b, rule: "lane" };
    },
    goatArt(g, key) {
      if (g.st === "tucked") return "goatFaint";
      if (g.nap) return "goatIdle";
      return null;
    },

    // ---------- the opening (design page B, screens 1 to 4): the goats smell warm bread left out for the night ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? th : null,
      food: () => th ? { x: th.x + .75, y: th.y + .2 } : null,
      scent: "rgba(214,150,70,.6)",
      drawFood(f, t) {   // a warm loaf with a curl of steam (this build: drawn in code, no picture yet)
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, w = T * .44, h = T * .24;
        ctx.save(); ctx.lineWidth = Math.max(1, T / 30); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#c98a3e"; ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, Math.PI, 0); ctx.lineTo(x + w / 2, y + h * .35); ctx.lineTo(x - w / 2, y + h * .35); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(11,8,5,.6)"; for (const k of [-.18, 0, .18]) { ctx.beginPath(); ctx.moveTo(x + w * k - T * .03, y - h * .32); ctx.lineTo(x + w * k + T * .03, y - h * .05); ctx.stroke(); }
        ctx.globalAlpha = .45 + .35 * Math.sin(t * 3); ctx.strokeStyle = "#fbf6e6"; ctx.lineWidth = Math.max(1, T / 22);
        ctx.beginPath(); for (let j = 0; j <= 8; j++) { const u = j / 8, px = x + Math.sin(u * 6 + t * 3) * T * .06, py = y - h * .6 - u * T * .45; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
        ctx.restore();
      }
    },
    endCard({ saved, all, timeUp, cause }) {
      return {
        img: saved ? "art/pen.png" : "art/goats/goat-faint.png",
        text: all ? "He crossed every name off. Then back on." : cause === "tea" ? "Thanatos said sorry three times and took a tea break." : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    sound(kind, A, n) {
      try {
        const t0 = A.currentTime;
        if (kind === "cello") {   // Thanatos: one quiet cello note on each word
          const o = A.createOscillator(), g = A.createGain(), lp = A.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
          o.connect(lp); lp.connect(g); g.connect(A.destination); o.type = "sawtooth"; o.frequency.setValueAtTime([131, 147, 165, 147, 123][n % 5], t0);
          g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.06, t0 + .12); g.gain.setValueAtTime(.06, t0 + .3); g.gain.exponentialRampToValueAtTime(.0001, t0 + .55); o.start(t0); o.stop(t0 + .57);
          return true;
        }
        if (kind === "rumble") { if (n === 0) rumble(A, t0, .5, .1); else { const o = A.createOscillator(), g = A.createGain(); o.connect(g); g.connect(A.destination); o.type = "triangle"; o.frequency.setValueAtTime(330 + n * 30, t0);
          g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.06, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + .12); o.start(t0); o.stop(t0 + .13); } return true; }   // low rolling, then a small voice
      } catch (_) { /* no sound */ }
      return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push;
      FLOORS.engine(E);   // the ground: the new floor pack, with round edges (terrain/floors.js, Dec 28); the night path at bedtime
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#4e6a32"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      // the boulder's lane: a worn track along its row, so you can see where it rolls (this build)
      for (const b of boulders) {
        ctx.save(); ctx.strokeStyle = "rgba(120,60,70,.32)"; ctx.lineWidth = Math.max(1.5, T / 14); ctx.setLineDash([T * .18, T * .14]);
        for (const off of [-.2, .2]) { ctx.beginPath(); ctx.moveTo((b.bottom + .2) * T, (b.y + off) * T); ctx.lineTo((b.top + .8) * T, (b.y + off) * T); ctx.stroke(); }
        ctx.restore();
      }
      drawKit();
      // Sisyphus's sack, waiting to be borrowed
      for (const s of sacks) if (!s.taken) { const bob = Math.sin(E.time * 2 + s.x) * T * .03; E.shadow(s.x * T, (s.y + .34) * T, T * .3); E.drawFeet(E.sprite("sack"), s.x * T, (s.y + .36) * T + bob, T * .72, false); }
      // the boulder's ring: a dashed red circle while it rolls (every goat inside it faints), faint while it waits
      for (const b of boulders) {
        const rolling = b.st === "down";
        ctx.save(); ctx.strokeStyle = rolling ? "rgba(176,40,60,.85)" : "rgba(176,40,60,.3)"; ctx.fillStyle = rolling ? "rgba(176,40,60,.08)" : "rgba(0,0,0,0)";
        ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .2, T * .15]); ctx.lineDashOffset = -E.time * T * (rolling ? .8 : .2);
        ctx.beginPath(); ctx.arc(b.x * T, b.y * T, RULES.ring * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    },
    drawables() {
      const list = [];
      if (th) list.push({ y: th.y, d: drawThanatos });
      for (const b of boulders) list.push({ y: b.y + .03, d: () => drawBoulder(b) });
      for (const g of E.goats) if (live(g) && (g.st === "fainted" || g.st === "tucked" || g.nap)) list.push({ y: g.y + .005, d: () => drawZ(g) });
      if (th && th.to && live(th.to)) list.push({ y: th.to.y + .01, d: () => drawButterfly(th.to) });
      return list;
    },
    drawOver() {   // at bedtime the night lights come on: the small lamps and the night lights (shrines) glow
      if (!bedtime()) return;
      const { ctx, T, W } = E, k = Math.min(1, (E.L.bedtime - E.phaseT) / .6);
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const glow = (i, r) => { const x = (i % W + .5) * T, y = (((i / W) | 0) + .4) * T, gl = ctx.createRadialGradient(x, y, T * .05, x, y, T * r);
        if (!gl) return; gl.addColorStop(0, `rgba(255,214,120,${.45 * k})`); gl.addColorStop(1, "rgba(255,214,120,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, T * r, 0, 7); ctx.fill(); };
      for (const i of lampAt) glow(i, 1.3);
      for (let i = 0; i < E.grid.length; i++) if (E.grid[i] === "shrine") glow(i, 1.5);
      ctx.restore();
    },
    // the autopilot check (/home/user/scripts/forkbot2.js) asks this: with any goat following, lead it to the nearest shrine or the
    // pen first (the autopilot otherwise hops the Medium map's grey rope to fetch the next goat and drops the one it has)
    bot: { goal: () => E.flock.length ? (i => E.grid[i] === "pen" || E.grid[i] === "shrine") : null },
    peek: () => ({ thanatos: th && { x: th.x, y: th.y, to: th.to ? E.goats.indexOf(th.to) : -1, tuck: !!th.tuck, sackT: th.sackT },
      boulders: boulders.map(b => ({ x: b.x, y: b.y, st: b.st, top: b.top, bottom: b.bottom, cyc: b.cyc, wait: b.wait })), sacks: sacks.map(s => ({ x: s.x, y: s.y, taken: s.taken })),
      scene: scene && { ...scene }, bedtime: E && bedtime(), met, sorry, tea, rules: RULES, states: E ? E.goats.map(g => g.st + (g.nap ? "+nap" : "")) : [],
      pushPic: [...pushPic], lampAt: [...lampAt], actors: { th, boulders, sacks } })
  };

  function drawKit() {   // the pen, night lights (shrines), grey ropes and the three slides (stand-ins until they are drawn)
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
        const im = E.art(pics[best == null ? pick(3, Math.round(fx), Math.round(fy)) : best]);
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
  function drawThanatos() {   // the design's sketch; in the sack, the sack (a grumpy lump) stands where he was
    const { ctx, T } = E, x = th.x * T, foot = th.y * T + T * .42;
    if (th.sackT > 0) {
      E.shadow(x, foot - T * .04, T * .34);
      const wob = Math.sin(E.time * 7) * T * .02;
      E.drawFeet(E.sprite("sack"), x + wob, foot, T * .86, false);
      ctx.save(); ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 26);   // how long he stays in: a little ring
      ctx.beginPath(); ctx.arc(x + T * .42, foot - T * .86, T * .13, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#7a6fa8"; ctx.beginPath(); ctx.moveTo(x + T * .42, foot - T * .86); ctx.arc(x + T * .42, foot - T * .86, T * .13, -Math.PI / 2, -Math.PI / 2 + th.sackT / RULES.sackSecs * 6.283); ctx.closePath(); ctx.fill(); ctx.restore();
      return;
    }
    const moving = th.mv && E.state === "play" && Math.hypot(th.x - (th.lx ?? th.x), th.y - (th.ly ?? th.y)) > .0005;
    E.shadow(x, foot - T * .04, T * .34);
    const bob = moving ? Math.abs(Math.sin(E.time * 4)) * T * .035 : 0, bow = th.tuck ? T * .08 : 0;
    E.drawFeet(E.sprite("thanatos"), x, foot - bob + bow, T * 1.45 - bow, (th.face || -1) > 0 ? false : true);
  }
  function drawBoulder(b) {   // the design's sketch (rolling has motion lines behind it; it faces the way it rolls)
    const { T } = E, x = b.x * T, foot = b.y * T + T * .4, bump = b.st === "down" ? Math.abs(Math.sin(b.spin * 3)) * T * .05 : 0;
    E.shadow(x, foot - T * .03, T * .4);
    E.drawFeet(E.sprite("boulder"), x - b.face * T * .12, foot - bump, T * .82, b.face < 0);
  }
  function drawZ(g) {   // fainted goats snore; goats asleep on their feet doze (this build: "Z"s drawn in code)
    const { ctx, T } = E, x = g.x * T, top = (g.y + .3) * T - T * (g.st === "fainted" || g.st === "tucked" ? .6 : .82);
    ctx.save(); ctx.fillStyle = g.nap ? "#9fb3ff" : "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30); ctx.textAlign = "center";
    for (let k = 0; k < 3; k++) { const ph = (E.time * .6 + k / 3 + g.id * .17) % 1, s = T * (.18 + ph * .14);
      ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.font = `800 ${s}px Inter, system-ui, sans-serif`;
      const zx = x + T * (.15 + ph * .3), zy = top - ph * T * .5; ctx.strokeText("z", zx, zy); ctx.fillText("z", zx, zy); }
    ctx.restore();
  }
  function drawButterfly(g) {   // the white butterfly lands on the goat he will visit next (2 frames: wings open and closed)
    const { T } = E, flap = Math.sin(E.time * 9) > 0, x = g.x * T - T * .12, y = (g.y + .3) * T - T * .5 - Math.abs(Math.sin(E.time * 2)) * T * .06;
    const im = E.sprite("butterfly"); if (!im) return;
    const w = T * (flap ? .52 : .24), h = T * .38;
    E.ctx.drawImage(im, x - w / 2, y - h, w, h);
  }
})();
