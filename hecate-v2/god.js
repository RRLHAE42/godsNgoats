// ============================================================
//  HECATE, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Hecate is
//  she/her (the goddess of magic, night and crossroads); Empusa is the shapeshifter who fools the goats.
//  Built from Figma "Greece", pages "Hecate · Maze, version 2" (A to E, marked CURRENT, version 2; not marked ready to build)
//  and "Hecate · Pieces".
//  Hecate is one of the newer Greek gods: Kelly hasn't said anything about her yet, so every rule below is the design's
//  (AI assumption, not said yes to yet) unless it says Kelly. Kelly's rules that hold here as in every version 2 level:
//   - "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." (Dec 28): neither
//     Empusa nor Hecate nor her black dog ever blocks, pushes or bounces the shepherd; Empusa fools goats only;
//   - shrines poof goats into the pen, a long herd drops goats, speech word by word, the one stop, the view looking down.
//  The design's rules (AI assumptions):
//   - the clock: 35 s of night, then 15 s of torches, round and round. At night you see about 4 squares (4.5, 4 and 3.5 by
//     map). When the night runs out the view slides to Hecate, wherever you are, so you see it happen (the clock and the
//     goats wait). With the torches lit you see the whole road and Empusa shows her real face: goats aren't fooled. The
//     torches go out one by one, from the far end to the pen;
//   - stand still on a crossroads marker for 2 seconds: three torches light, and the brightest points to the pen or, with no
//     herd, to the nearest goat;
//   - Empusa: goats in her ring (1.6 squares) follow her for 6 seconds, then she changes shape and they scatter;
//   - shout (tap the Shout button) when Empusa is close and she runs, and is driven off for 10 seconds; goats near you jump a
//     little too;
//   - the goats stop at every crossroads and look all three ways; they faint at full fear for 3 seconds;
//   - Hecate never hurts anyone; her black dog finds lost goats;
//   - the one stop: the first time you meet Empusa.
//  AI assumptions of this build (not in the design), all in RULES just below: a lit crossroads stays lit 8 s and lights the
//  road 6 squares along the brightest torch's way; you must stand still (slower than 0.35 squares a second); the goats' look
//  round lasts 0.7 s; a shout reaches Empusa 3.5 squares away and makes goats within 2.2 squares jump (fear +30, never a
//  faint); Empusa strolls 5 squares round where she starts and fools goats only once you've met her (the one stop), as Pan's
//  satyr does; a goat she has when you shout, or when the torches light, stops where it is ("baa?") for you to pick up;
//  the black dog waits at its spot until you come near, then trots after you, and runs to sit by any goat that has lost the
//  trail within 9 squares of it, with a little light so you see the goat in the dark (it never herds or scares goats); the
//  dark covers the goats too (pink dots on the bar still show them); torch stands, the green fire columns, Hecate, the
//  used shrines and the dog's light make small lights in the dark; the torches scene lasts 2.6 s; the torches go out over
//  2.5 s; the cakes in the opening are drawn in code; Empusa's "real face" is her sketch with a red glow.
// ============================================================
window.GOD = (() => {
  // ---------- Hecate's numbers: easy to change. Seconds and squares. ----------
  const RULES = {
    standStill: 2,      // stand still on a crossroads this long and the torches light (design)
    stillSpeed: 0.35,   // slower than this counts as standing still (AI assumption)
    litTime: 8,         // how long a lit crossroads stays lit (AI assumption)
    litLight: 2.4,      // how far a lit crossroads lights the dark (AI assumption)
    trailSteps: 6,      // how many squares of road the brightest torch lights along its way (AI assumption)
    look: 0.7,          // the goats stop at every crossroads and look all three ways, this long (design; length AI assumption)
    shoutRange: 3.5,    // a shout reaches Empusa this far away (AI assumption)
    shoutJump: 2.2,     // goats this close to you jump a little at a shout (design: "Goats near you get a bit scared too")
    shoutFear: 30,      // how much they jump (fear out of 100; AI assumption)
    shoutCool: 1.2,     // seconds between shouts (AI assumption)
    empusaSpeed: 1.3,   // Empusa's stroll (AI assumption)
    fleeSpeed: 3.4,     // how fast she runs off when you shout (AI assumption)
    scene: 2.6,         // the torches scene: the view rests on Hecate (AI assumption)
    outSecs: 2.5,       // the torches go out one by one, from the far end to the pen, over this long (design; length AI)
    dark: 0.9,          // how dark the night is (AI assumption)
    hecateLight: 1.9,   // her torches light the dark round her (AI assumption)
    torchLight: 1.1,    // torch stands and green fire columns light the dark round them (AI assumption)
    shrineLight: 0.8,   // a used shrine glows a little in the dark (AI assumption)
    dogWake: 2.5,       // the black dog gets up when you come this close (AI assumption)
    dogFind: 9,         // it finds lost goats this many steps from it (AI assumption)
    dogSpeed: 3.6,      // how fast it trots (AI assumption)
    dogLight: 1.3,      // the little light where it sits by a lost goat (AI assumption)
    think: 0.3          // how often the dog looks again (AI assumption)
  };
  let E = null, L = null, hecate = null, empusas = [], dog = null, crosses = [], wallArt = [], pushPic = new Map(), lights = [];
  let dogDark = null, scene = null, met = false, standT = 0, standAt = -1, shoutCool = 0, outT = 0, dark = 0, fog = null, dogT = 0, dogField = [], penField = [];
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const torches = () => E.phaseId === "torches";
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine";
  const lost = g => live(g) && (g.st === "idle" || g.st === "scatter") && !E.flock.includes(g);
  const okWalk = t => t === "floor" || t === "mud" || t === "crossroads";   // Empusa and the dog keep to the road, crossroads too
  const ER = () => L.empusa.ring;

  // which of Kelly's pictures (and the design's stand-ins) stands on each wall square (design page E)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.night.walls;
    wallArt = []; pushPic = new Map(); crosses = []; lights = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") { const n = pick(A.columns.length, x, y); wallArt[i] = { kind: "column", src: A.columns[n] }; if (n >= 1) lights.push({ x: x + .5, y: y + .5, green: n === 2 }); }
      else if (c === "#") { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] }; }
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "T") crosses.push({ i, x: x + .5, y: y + .5, litT: 0, roads: [], best: -1, trail: [], goal: "" });
    }
  }
  // a slide keeps its picture when it moves (the engine moves one at a time)
  function mapChanged() {
    penField = E.distField(penCenter());
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
  }
  function penCenter() { const p = penBox(); return p ? { x: p.x + p.w - .5, y: p.y + .5 } : null; }

  // ---------- the crossroads: stand still for 2 seconds and three torches light; the brightest points the way ----------
  function light(c) {
    const W = E.W, hero = E.hero;
    let field = penField, goal = "pen";
    if (!E.flock.length) {   // no herd: the nearest goat still out
      const hf = E.distField(hero); let best = null, bd = 1e9;
      for (const g of E.goats) if (live(g) && !E.flock.includes(g)) { const d = hf[E.idx(g.x, g.y)]; if (d < bd) { bd = d; best = g; } }
      if (best) { field = E.distField(best); goal = "goat"; }
    }
    const cx = c.i % W, cy = (c.i / W) | 0;
    c.roads = N4.filter(([dx, dy]) => !E.goatBlocks(E.tileAt(cx + dx, cy + dy)) || !E.heroBlocks(E.tileAt(cx + dx, cy + dy)));
    let bi = -1, bd = field[c.i];
    c.roads.forEach(([dx, dy], k) => { const d = field[(cy + dy) * W + cx + dx]; if (d < bd) { bd = d; bi = k; } });
    c.best = bi; c.goal = goal; c.trail = [];
    if (bi >= 0) {   // light the road along the brightest torch's way
      let at = (cy + c.roads[bi][1]) * W + cx + c.roads[bi][0];
      for (let s = 0; s < RULES.trailSteps && field[at] > 0 && field[at] < 1e8; s++) {
        c.trail.push(at); const ax = at % W, ay = (at / W) | 0; let nx = -1, nd = field[at];
        for (const [dx, dy] of N4) { const n = (ay + dy) * W + ax + dx; if (field[n] < nd) { nd = field[n]; nx = n; } }
        if (nx < 0) break; at = nx;
      }
    }
    c.litT = RULES.litTime;
    E.pop(c.x, c.y, goal === "pen" ? "this way home" : "a goat, this way");
    E.speak("choose", hecate);
    E.say(goal === "pen" ? "Three torches light. The brightest one points home to the pen." : "Three torches light. With no herd, the brightest one points to the nearest goat.");
  }

  // ---------- Empusa: goats in her ring follow her for 6 seconds, then she changes shape and they scatter ----------
  function steal(g, em) {
    const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
    g.st = "lured"; g.em = em; g.t = L.empusa.hold; g.tMax = L.empusa.hold; g.fear = 0; g.look = 0;
    E.pop(g.x, g.y, "friend?");
  }
  function letGo(g, why) { g.st = "idle"; g.grace = 1.5; g.fear = Math.min(g.fear, 20); delete g.em; E.pop(g.x, g.y, why || "baa?"); }
  // where a fooled goat walks: in Empusa's footsteps, one behind the other (as Pan's satyr does)
  function footstep(em, n) {
    const back = (n + 1) * .55, tr = em.trail; let acc = 0;
    for (let i = tr.length - 1; i > 0; i--) {
      const a = tr[i], b = tr[i - 1], s = Math.hypot(a.x - b.x, a.y - b.y);
      if (acc + s >= back) { const k = (back - acc) / (s || 1); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; }
      acc += s;
    }
    return tr[0] || em;
  }
  function rehome(em) { em.home = E.homeAround(em, L.empusa.range, okWalk); em.tx = Math.floor(em.x); em.ty = Math.floor(em.y); em.px = -1; em.py = -1; E.pickStep(em, em.home, okWalk); }

  // ---------- the shout (the Shout button, H on a keyboard, GNG.shout() or { type: "gng-shout" } from the app) ----------
  let AC = null;
  function shoutSound() {
    try { if (!AC && (window.AudioContext || window.webkitAudioContext)) AC = new (window.AudioContext || window.webkitAudioContext)(); if (!AC) return; if (AC.state === "suspended") AC.resume();
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      o.type = "square"; o.frequency.setValueAtTime(330, t0); o.frequency.linearRampToValueAtTime(250, t0 + .22);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.08, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .26); o.start(t0); o.stop(t0 + .28);
    } catch (_) { /* no sound */ }
  }
  function shout() {
    if (!E || E.state !== "play" || scene || shoutCool > 0 || (window.GAME && window.GAME.stop)) return false;
    shoutCool = RULES.shoutCool; shoutSound();
    const hero = E.hero; E.pop(hero.x, hero.y, "HEY!"); E.shake = Math.max(E.shake, .1);
    for (const g of E.goats) if ((g.st === "follow" || g.st === "idle") && E.dist(g, hero) < RULES.shoutJump) { g.fear = Math.min(80, g.fear + RULES.shoutFear); g.jump = .35; }
    let ran = 0;
    for (const em of empusas) {
      if (E.dist(em, hero) >= RULES.shoutRange) continue;
      ran++; em.offT = L.empusa.off; em.morphT = .6; E.puff(em.x, em.y, 8); E.pop(em.x, em.y, "eek!");
      em.flee = E.spotNear(em, 5, 9, { x: hero.x, y: hero.y, r: 3 }); em.fleeField = em.flee ? E.distField({ x: em.flee.x + .5, y: em.flee.y + .5 }) : null;
      for (const g of E.goats) if (g.st === "lured" && g.em === em) letGo(g);
    }
    E.say(ran ? `Empusa ran off. She can't fool your goats for ${L.empusa.off} seconds.` : "You shouted. Empusa is too far away to hear.");
    shownShout = true;
    return true;
  }
  let shownShout = false;

  return {
    letters: { T: "crossroads", k: "floor", E: "floor", M: "floor" },
    next: { href: "../gods/", name: "another god" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(10,14,40,.45)",
    rules: RULES,
    shout,
    phases: Lv => [
      { id: "night", label: "Night", secs: Lv.night, bar: "#1b2547", pill: "#0f1630", flash: "20,24,60" },
      { id: "torches", label: "Torches", secs: Lv.torches, bar: "#6a3a12", pill: "#3d2008", flash: "255,190,90" }
    ],
    parse(c, x, y) {
      if (x === 0 && y === 0) { hecate = null; dog = null; empusas = []; }   // a new map: forget the last map's cast
      if (c === "E") hecate = { x: x + .5, y: y + .5 };
      if (c === "M") empusas.push({ x: x + .5, y: y + .5, x0: x + .5, y0: y + .5, tx: x, ty: y, px: -1, py: -1, trail: [], offT: 0, morphT: 0, form: 0, face: 1 });
      if (c === "k") dog = { x: x + .5, y: y + .5, x0: x + .5, y0: y + .5, mode: "wait", target: null, face: 1, sat: false };
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; standT = 0; standAt = -1; shoutCool = 0; outT = 0; dark = 0; dogT = 0; dogField = []; shownShout = false;
      shoutable(false);
      pickWalls();
      for (const em of empusas) { em.x = em.x0; em.y = em.y0; em.trail = [{ x: em.x, y: em.y }]; em.offT = 0; rehome(em); }
      if (dog) { dog.x = dog.x0; dog.y = dog.y0; dog.mode = "wait"; dog.target = null; dog.sat = false; }
      if (window.GNG) window.GNG.shout = shout;
      mapChanged();
    },
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && ![hecate, dog, ...empusas].some(o => o && E.idx(o.x, o.y) === i),
    pushBodies: () => [hecate, dog, ...empusas].filter(Boolean).map(o => ({ x: o.x, y: o.y, r: .32 })),
    mapChanged,
    god: () => hecate,
    afterOpen() { shoutable(true); for (const em of empusas) rehome(em); },

    // ---------- the halves: night, then torches (design page A, "The torches cycle") ----------
    phaseEnd(id) {
      if (id === "night" && hecate) { scene = { t: 0 }; E.speak("torches", hecate); return true; }   // the view slides to Hecate
      return false;
    },
    phaseStart(id) {
      if (id === "torches") {
        outT = 0; E.speak("bright", null);
        let freed = 0; for (const g of E.goats) if (g.st === "lured") { letGo(g, "oh!"); freed++; }
        E.say(freed ? `Torches! Empusa shows her real face, and ${freed} goat${freed === 1 ? "" : "s"} stopped following her.` : "Torches! You see the whole road, and Empusa can't fool anyone.");
      } else { outT = RULES.outSecs; E.speak("dark", hecate); E.say("The torches go out, from the far end to the pen. Follow them home."); }
    },
    scene: () => !!scene,
    stepScene(dt) { scene.t += dt; if (scene.t > RULES.scene) { scene = null; E.nextPhase(); } },
    focus: () => scene && hecate ? hecate : null,
    barNow: () => scene ? "Torches now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      const hero = E.hero, W = E.W;
      shoutCool = Math.max(0, shoutCool - dt); outT = Math.max(0, outT - dt);
      for (const g of E.goats) if (g.jump) g.jump = Math.max(0, g.jump - dt);
      // the crossroads: stand still on one for 2 seconds
      const hi = E.idx(hero.x, hero.y), c = crosses.find(o => o.i === hi);
      if (c && Math.hypot(hero.vx, hero.vy) < RULES.stillSpeed && hi === standAt) { standT += dt; if (standT >= RULES.standStill && c.litT <= 0) { standT = 0; light(c); } }
      else { standT = 0; standAt = hi; }
      for (const o of crosses) if (o.litT > 0) o.litT = Math.max(0, o.litT - dt);
      // Empusa strolls; a shout sends her running to a spot away from you
      for (const em of empusas) {
        const x0 = em.x;
        if (em.offT > 0) {
          em.offT = Math.max(0, em.offT - dt);
          if (em.flee && em.fleeField) {
            const tg = E.downhill(em, em.fleeField, { x: em.flee.x + .5, y: em.flee.y + .5 }), dx = tg.x - em.x, dy = tg.y - em.y, d = Math.hypot(dx, dy) || 1, mv = Math.min(d, RULES.fleeSpeed * dt);
            E.goatMove(em, dx / d * mv, dy / d * mv);
            if (Math.hypot(em.flee.x + .5 - em.x, em.flee.y + .5 - em.y) < .15) { em.flee = null; em.fleeField = null; rehome(em); }
          } else E.stroll(em, RULES.empusaSpeed * .6, dt, em.home, okWalk);
        } else E.stroll(em, RULES.empusaSpeed, dt, em.home, okWalk);
        if (Math.abs(em.x - x0) > .001) em.face = Math.sign(em.x - x0);
        em.morphT = Math.max(0, em.morphT - dt);
        const last = em.trail[em.trail.length - 1];
        if (Math.hypot(last.x - em.x, last.y - em.y) > .08) { em.trail.push({ x: em.x, y: em.y }); if (em.trail.length > 80) em.trail.shift(); }
        // goats in her ring follow her (only once you've met her; never while the torches burn; never while driven off)
        if (!met || torches() || em.offT > 0) continue;
        let caught = 0;
        for (const g of E.goats) {
          if ((g.st !== "follow" && g.st !== "idle") || g.grace > 0 || E.safeTile(E.tileAt(g.x, g.y))) continue;
          if (E.dist(g, em) >= ER() || !E.canHear(em, g)) continue;
          steal(g, em); caught++;
        }
        if (caught) E.say(`Empusa looks like a friend to ${caught} goat${caught === 1 ? "" : "s"}! Shout to drive her off before she changes shape.`);
      }
      // Hecate's black dog: waits, then trots after you, and runs to sit by a goat that lost the trail
      if (dog) stepDog(dt);
      // near the far end, with a goat following you
      if (E.flock.length && hero.x > W - 8) E.speak("far", E.flock[0]);
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // Empusa, Hecate and the dog never block, push or bounce the shepherd; they are not walls and nothing here moves you.
    },
    goat(g, dt, tile) {
      if (g.st === "lured") {   // following Empusa, in her footsteps
        const em = g.em; if (!em) { letGo(g); return true; }
        const n = E.goats.filter(o => o.st === "lured" && o.em === em).indexOf(g);
        const to = footstep(em, n), dx = to.x - g.x, dy = to.y - g.y, d = Math.hypot(dx, dy);
        if (d > .02) { const mv = Math.min(d, E.TUNE.goatSpeed * .6 * dt * E.groundPace(g)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .02) g.face = Math.sign(dx); }
        if ((g.t -= dt) <= 0) {   // she changes shape, and they scatter
          g.st = "scatter"; g.spot = E.scatterSpot(g); g.t = 4; g.grace = 5.5; delete g.em; E.pop(g.x, g.y, "scatter!");
          if (em.morphT <= 0) { em.morphT = .6; em.form = (em.form + 1) % 3; E.puff(em.x, em.y, 8); E.say("Empusa changed shape, and the goats scattered. Go and collect them."); }
        }
        return true;
      }
      // the goats stop at every crossroads and look all three ways
      if (g.st === "follow" && tile === "crossroads") {
        const i = E.idx(g.x, g.y);
        if (g.lookAt !== i) { g.lookAt = i; g.look = RULES.look; }
        if (g.look > 0) { g.look = Math.max(0, g.look - dt); g.face = Math.floor(g.look * 7) % 2 ? 1 : -1; return true; }
      } else if (tile !== "crossroads") g.lookAt = -1;
      return false;
    },
    // the one stop: the first time you meet Empusa (her ring plus 2 squares of you with no wall between, or her ring plus 1
    // square of a goat following you; Persephone version 2's rule)
    meet() {
      if (met) return null;
      for (const em of empusas) {
        const m = (E.dist(em, E.hero) < ER() + 2 && E.canHear(E.hero, em)) || E.flock.some(g => E.dist(g, em) < ER() + 1);
        if (m) { met = true; return { first: "empusa", at: em, rule: "rule" }; }
      }
      return null;
    },
    goatArt: g => g.jump > 0 ? "goatScared" : null,   // a goat that jumped at your shout

    // ---------- the opening: little cakes left at a crossroads (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? hecate : null,
      food: () => {   // the crossroads nearest Hecate
        if (!crosses.length) return hecate ? { x: hecate.x + .7, y: hecate.y + .25 } : null;
        const c = crosses.slice().sort((a, b) => Math.hypot(a.x - hecate.x, a.y - hecate.y) - Math.hypot(b.x - hecate.x, b.y - hecate.y))[0];
        return { x: c.x + .05, y: c.y + .2 };
      },
      scent: "rgba(255,214,150,.75)",
      drawFood(f, t) {   // little cakes on a plate (AI assumption: drawn in code), each with a tiny candle flame
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T;
        ctx.save(); ctx.lineWidth = Math.max(1, T / 40); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#e9e2cf"; ctx.beginPath(); ctx.ellipse(x, y + T * .06, T * .32, T * .12, 0, 0, 7); ctx.fill(); ctx.stroke();
        for (const [a, b] of [[-.15, 0], [.15, 0], [0, -.06]]) {
          const cx = x + a * T, cy = y + b * T;
          ctx.fillStyle = "#d9a35a"; ctx.beginPath(); ctx.ellipse(cx, cy, T * .1, T * .07, 0, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fbf6e6"; ctx.beginPath(); ctx.ellipse(cx, cy - T * .03, T * .07, T * .035, 0, 0, 7); ctx.fill();
          flame(ctx, cx, cy - T * .07, T * .06 * (1 + .15 * Math.sin(t * 9 + a * 20)), 1, false);
        }
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-faint.png",
        text: all ? "She knew the way the whole time." : timeUp ? "The torches burned down." : "Just a count."
      };
    },
    // Hecate: "Three voices, one after the other. A match being struck on each word." Empusa: "Tries very hard to sound like a
    // goat." (design page D) AI assumption: the sounds.
    sound(kind, AC, n) {
      const t0 = AC.currentTime;
      if (kind === "match") {   // a match being struck: a short scratch of noise, then a soft whoomph; three pitches take turns
        const len = .16, buf = AC.createBuffer(1, Math.floor(AC.sampleRate * len), AC.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
        const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = buf; f.type = "bandpass"; f.frequency.value = [2400, 3000, 1900][n % 3]; f.Q.value = 1.2;
        s.connect(f); f.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.12, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + len); s.start(t0); s.stop(t0 + len);
        const o = AC.createOscillator(), og = AC.createGain(); o.connect(og); og.connect(AC.destination); o.type = "sine"; o.frequency.setValueAtTime([180, 220, 150][n % 3], t0 + .05);
        og.gain.setValueAtTime(.0001, t0 + .05); og.gain.exponentialRampToValueAtTime(.05, t0 + .09); og.gain.exponentialRampToValueAtTime(.0001, t0 + .3); o.start(t0 + .05); o.stop(t0 + .32);
        return true;
      }
      if (kind === "fakebaa") {   // a bleat a bit too low and a bit too long, like someone pretending
        const o = AC.createOscillator(), g = AC.createGain(), lfo = AC.createOscillator(), lg = AC.createGain(); o.connect(g); g.connect(AC.destination);
        lfo.frequency.value = 9; lg.gain.value = .05; lfo.connect(lg); lg.connect(g.gain); lfo.start(t0); lfo.stop(t0 + .3);
        o.type = "sawtooth"; o.frequency.setValueAtTime(250 + (n % 2) * 30, t0); o.frequency.linearRampToValueAtTime(200, t0 + .26);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.07, t0 + .03); g.gain.exponentialRampToValueAtTime(.0001, t0 + .28); o.start(t0); o.stop(t0 + .3);
        return true;
      }
      return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push;
      FLOORS.engine(E);   // the ground: the new floor pack, with round edges (terrain/floors.js, Dec 28)
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#24402a"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      drawKit();
      drawCrosses();
    },
    drawables() {
      const out = [];
      if (hecate) out.push({ y: hecate.y + .02, d: drawHecate });
      for (const em of empusas) out.push({ y: em.y, d: () => drawEmpusa(em) });
      if (dog) out.push({ y: dog.y - .01, d: drawDog });
      return out;
    },
    drawOver() { drawDark(); },
    peek: () => ({ hecate: hecate && { x: hecate.x, y: hecate.y }, met, scene: scene && { ...scene }, torches: E && torches(), dark, outT, standT, shoutCool,
      empusas: empusas.map(em => ({ x: em.x, y: em.y, offT: em.offT, form: em.form })), dog: dog && { x: dog.x, y: dog.y, mode: dog.mode, sat: dog.sat, target: dog.target ? E.goats.indexOf(dog.target) : -1 },
      crosses: crosses.map(c => ({ x: c.x, y: c.y, litT: c.litT, best: c.best, goal: c.goal, trail: c.trail.slice() })),
      states: E ? E.goats.map(g => g.st) : [], looking: E ? E.goats.filter(g => g.look > 0).length : 0, pushPic: [...pushPic], actors: { hecate, empusas, dog },
      // test helpers (used by the browser checks, never by the game)
      testEmpusaBeside: () => { const em = empusas[0]; if (em) { em.x = E.hero.x + .4; em.y = E.hero.y; em.trail = [{ x: em.x, y: em.y }]; rehome(em); } },
      testLight: k => { const c = crosses[k || 0]; if (c) light(c); } })
  };

  // the Shout button shows only while you play (not in the opening): body.shoutable
  function shoutable(on) { const b = typeof document === "object" && document.body; if (b && b.classList && b.classList.contains("shoutable") !== on) b.classList.toggle("shoutable", on); }

  function stepDog(dt) {
    const hero = E.hero;
    if (dog.mode === "wait") { if (E.dist(dog, hero) < RULES.dogWake) { dog.mode = "follow"; E.pop(dog.x, dog.y, "woof!"); } else return; }
    if ((dogT -= dt) <= 0) {
      dogT = RULES.think;
      if (dog.mode === "find" && !(dog.target && lost(dog.target))) { dog.mode = "follow"; dog.target = null; dog.sat = false; }
      if (dog.mode === "follow") {   // a goat that lost the trail near the dog?
        const df = E.distField(dog); let best = null, bd = RULES.dogFind + .5;
        for (const g of E.goats) if (lost(g)) { const d = df[E.idx(g.x, g.y)]; if (d < bd) { bd = d; best = g; } }
        if (best) { dog.mode = "find"; dog.target = best; dog.sat = false; }
      }
      const to = dog.mode === "find" ? dog.target : hero;
      dogField = E.distField(to);
    }
    const to = dog.mode === "find" ? dog.target : hero, stopAt = dog.mode === "find" ? .6 : 1.3, d0 = E.dist(dog, to);
    if (d0 > stopAt && dogField.length) {
      const tg = E.downhill(dog, dogField, to), dx = tg.x - dog.x, dy = tg.y - dog.y, d = Math.hypot(dx, dy) || 1, mv = Math.min(d, RULES.dogSpeed * dt * E.groundPace(dog));
      const x0 = dog.x; E.goatMove(dog, dx / d * mv, dy / d * mv); if (Math.abs(dog.x - x0) > .001) dog.face = Math.sign(dog.x - x0);
    } else if (dog.mode === "find" && !dog.sat) {
      dog.sat = true; E.pop(dog.x, dog.y, "woof!"); E.say("Hecate's black dog found a goat that lost the trail. It's sitting with it.");
    }
  }
  // a little flame (torches and candles), drawn in code
  function flame(ctx, x, y, r, a, big) {
    ctx.save(); ctx.globalAlpha = a;
    if (big && ctx.createRadialGradient) { const gl = ctx.createRadialGradient(x, y, r * .2, x, y, r * 4); if (gl) { gl.addColorStop(0, "rgba(255,220,120,.55)"); gl.addColorStop(1, "rgba(255,200,90,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 7); ctx.fill(); } }
    ctx.fillStyle = "#f28a1d"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1, r / 4);
    ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.quadraticCurveTo(x + r, y - r * .2, x, y + r * .6); ctx.quadraticCurveTo(x - r, y - r * .2, x, y - r * 1.6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffe27a"; ctx.beginPath(); ctx.ellipse(x, y, r * .4, r * .6, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawCrosses() {   // the crossroads markers, and their three torches once lit (the brightest points the way)
    const { ctx, T, W } = E, im = E.art(E.assets.crossroads);
    for (const c of crosses) {
      const px = (c.i % W) * T, py = ((c.i / W) | 0) * T;
      if (c.litT > 0) {   // the road the brightest torch lights: glowing arrows along the way, one square apart
        const k = Math.min(1, c.litT / 1.2), pts = [c.i, ...c.trail];
        ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
        for (let s = 1; s < pts.length; s++) {
          const a0 = pts[s - 1], a1 = pts[s], x = (a1 % W + .5) * T, y = (((a1 / W) | 0) + .5) * T, dx = Math.sign(a1 % W - a0 % W), dy = Math.sign(((a1 / W) | 0) - ((a0 / W) | 0));
          const al = k * Math.max(.25, .95 - s * .1) * (.7 + .3 * Math.sin(E.time * 6 - s * 1.1)), r = T * .2;
          ctx.fillStyle = `rgba(255,200,80,${(al * .35).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, T * .32, 0, 7); ctx.fill();
          ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(3, T / 9); ctx.globalAlpha = al;
          const chev = () => { ctx.beginPath(); ctx.moveTo(x - dx * r + dy * r, y - dy * r + dx * r); ctx.lineTo(x + dx * r, y + dy * r); ctx.lineTo(x - dx * r - dy * r, y - dy * r - dx * r); ctx.stroke(); };
          chev(); ctx.strokeStyle = "#ffd25a"; ctx.lineWidth = Math.max(1.5, T / 18); chev(); ctx.globalAlpha = 1;
        }
        ctx.restore();
      }
      E.drawFit(im, px + T * .05, py + T * .05, T * .9, T * .9);
      if (c.litT > 0) {
        const k = Math.min(1, c.litT / 1.2);
        c.roads.slice(0, 4).forEach(([dx, dy], j) => {
          const best = j === c.best, x = c.x * T + dx * T * .42, y = c.y * T + dy * T * .42 - T * .08, r = T * (best ? .2 : .1) * (1 + .1 * Math.sin(E.time * 11 + j));
          flame(ctx, x, y, r, k * (best ? 1 : .6), best);
        });
      }
    }
  }
  // the dark: drawn over the whole maze (goats too: pink dots on the bar still show where they are), with the light round
  // you (about 4 squares), Hecate's torches, the torch stands, lit crossroads and the dog's light left open. The torches go out
  // from the far end to the pen.
  function darkTarget() {
    if (E.state !== "play") return 0;
    if (scene) return 1 - Math.min(1, scene.t / RULES.scene);
    return torches() ? 0 : 1;
  }
  function drawDark() {
    const { ctx, T, W, H } = E, want = darkTarget();
    const dt = Math.max(0, Math.min(.1, E.time - (drawDark.last ?? E.time))); drawDark.last = E.time;
    dark += Math.max(-dt * 2.5, Math.min(dt * 2.5, want - dark));   // eases in and out over about half a second
    if (dark < .01) return;
    const S = 12;
    if (!fog) fog = document.createElement("canvas");
    if (fog.width !== W * S || fog.height !== H * S) { fog.width = W * S; fog.height = H * S; }
    const fx = fog.getContext && fog.getContext("2d"); if (!fx || !fx.createRadialGradient) return;
    fx.globalCompositeOperation = "source-over"; fx.clearRect(0, 0, fog.width, fog.height);
    const a = (RULES.dark * dark).toFixed(3);
    if (outT > 0) {   // the torches going out, far end first: dark only beyond this column, with a soft edge
      const edge = W * (outT / RULES.outSecs), gl = fx.createLinearGradient((edge - 1.5) * S, 0, (edge + .5) * S, 0);
      if (gl) { gl.addColorStop(0, "rgba(6,8,26,0)"); gl.addColorStop(1, `rgba(6,8,26,${a})`); fx.fillStyle = gl; fx.fillRect((edge - 1.5) * S, 0, fog.width, fog.height); }
    } else { fx.fillStyle = `rgba(6,8,26,${a})`; fx.fillRect(0, 0, fog.width, fog.height); }
    fx.globalCompositeOperation = "destination-out";
    const hole = (x, y, r, al) => { const gl = fx.createRadialGradient(x * S, y * S, r * S * .45, x * S, y * S, r * S); if (!gl) return;
      gl.addColorStop(0, `rgba(0,0,0,${al})`); gl.addColorStop(1, "rgba(0,0,0,0)"); fx.fillStyle = gl; fx.beginPath(); fx.arc(x * S, y * S, r * S, 0, 7); fx.fill(); };
    hole(E.hero.x, E.hero.y, L.see, 1);
    if (hecate) hole(hecate.x, hecate.y, RULES.hecateLight, 1);
    for (const o of lights) hole(o.x, o.y, RULES.torchLight, .85);
    for (const i of E.usedShrines) hole(i % W + .5, ((i / W) | 0) + .5, RULES.shrineLight, .7);
    for (const c of crosses) if (c.litT > 0) { const k = Math.min(1, c.litT / 1.2); hole(c.x, c.y, RULES.litLight, k); c.trail.forEach(i => hole(i % W + .5, ((i / W) | 0) + .5, .9, .8 * k)); }
    if (dog && dog.mode === "find" && dog.sat) hole(dog.x, dog.y, RULES.dogLight, .9);
    fx.globalCompositeOperation = "source-over";
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(fog, 0, 0, W * T, H * T); ctx.restore();
    // the little flames on the torch stands and green fire columns, over the dark
    ctx.save(); for (const o of lights) flame(ctx, o.x * T, (o.y - .32) * T, T * .07 * (1 + .12 * Math.sin(E.time * 10 + o.x)), dark * .9, false); ctx.restore();
  }
  function drawKit() {   // the pen, the doorstep shrines, the key fences and the three kinds of slide (each slide keeps its own picture)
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
    const pctx = {   // hands the engine's push-wall drawing each wall's own picture (as Hera's and Selene's levels do)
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
  function drawHecate() {   // the design's sketch, until she is drawn, with her two torches; she lifts them during the torches scene
    const { ctx, T } = E, x = hecate.x * T, y = hecate.y * T, im = E.art(ASSETS.sprites.hecate.frames[0]);
    const up = scene ? Math.min(1, scene.t / .8) : torches() && E.state === "play" ? 1 : 0, bob = Math.sin(E.time * 1.4) * T * .03;
    E.shadow(x, y + T * .34, T * .4);
    if (im) E.drawFit(im, x - T * .72, y - T * .82 + bob, T * 1.44, T * 1.08); else { ctx.fillStyle = "#5c7d3a"; ctx.beginPath(); ctx.arc(x, y, T * .42, 0, 7); ctx.fill(); }
    for (const s of [-1, 1]) flame(ctx, x + s * T * .34, y - T * (.12 + .32 * up) + bob, T * .09 * (1 + .12 * Math.sin(E.time * 10 + s)), 1, up > .5);
  }
  function drawEmpusa(em) {   // the design's sketch, until she is drawn; she wobbles as she changes shape; her real face (a red glow) in the torches
    const { ctx, T } = E, x = em.x * T, y = em.y * T, im = E.art(ASSETS.sprites.empusa.frames[0]), real = torches() && E.state === "play";
    const quiet = !met || real || em.offT > 0;
    if (!quiet) {   // her ring: goats that come into it follow her
      ctx.save(); ctx.fillStyle = "rgba(194,24,91,.08)"; ctx.strokeStyle = "rgba(194,24,91,.75)"; ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .2, T * .14]); ctx.lineDashOffset = E.time * T * .3;
      ctx.beginPath(); ctx.arc(x, y, ER() * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    if (real && ctx.createRadialGradient) { const gl = ctx.createRadialGradient(x, y, T * .1, x, y, T * .8); if (gl) { gl.addColorStop(0, "rgba(220,30,40,.55)"); gl.addColorStop(1, "rgba(220,30,40,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y - T * .1, T * .8, 0, 7); ctx.fill(); } }
    E.shadow(x, y + T * .34, T * .36);
    ctx.save(); ctx.translate(x, y); if (em.offT > 0) ctx.globalAlpha = .55;
    if (em.morphT > 0) { const k = em.morphT / .6; ctx.rotate(Math.sin(k * 18) * .35 * k); ctx.scale(1 - .3 * Math.sin(k * Math.PI), 1 + .2 * Math.sin(k * Math.PI)); }
    if (em.face < 0) ctx.scale(-1, 1);
    if (im) E.drawFit(im, -T * .72, -T * .82, T * 1.44, T * 1.08); else { ctx.fillStyle = "#c2185b"; ctx.beginPath(); ctx.arc(0, 0, T * .42, 0, 7); ctx.fill(); }
    ctx.restore();
    if (real) { ctx.save(); ctx.font = `800 ${T * .24}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = Math.max(1.5, T / 30); ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#ffd9d9";
      ctx.strokeText("not a goat", x, y - T * .72); ctx.fillText("not a goat", x, y - T * .72); ctx.restore(); }
  }
  function drawDog() {   // the design's sketch, until it is drawn, darkened to a black dog; it sits by a goat it has found
    const { ctx, T } = E, x = dog.x * T, y = dog.y * T, im = E.art(ASSETS.sprites.dog.frames[0]);
    if (im && !dogDark && typeof document === "object" && document.createElement) {
      const c = document.createElement("canvas"); c.width = im.width || 164; c.height = im.height || 123; const g = c.getContext && c.getContext("2d");
      if (g && g.drawImage) { g.drawImage(im, 0, 0, c.width, c.height); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(24,22,30,.78)"; g.fillRect(0, 0, c.width, c.height); dogDark = c; }
    }
    const moving = dog.mode !== "wait" && !dog.sat && E.state === "play", hop = moving ? Math.abs(Math.sin(E.time * 10)) * T * .04 : 0;
    E.shadow(x, y + T * .3, T * .34);
    ctx.save(); ctx.translate(x, y - hop); if (dog.face < 0) ctx.scale(-1, 1);
    const pic = dogDark || im;
    if (pic) E.drawFit(pic, -T * .6, -T * .62, T * 1.2, T * .9); else { ctx.fillStyle = "#1d1b22"; ctx.beginPath(); ctx.arc(0, 0, T * .34, 0, 7); ctx.fill(); }
    ctx.restore();
  }
})();

// the Shout button and the app's shout (this level only): Empusa runs if she is close
addEventListener("keydown", e => { if (!e.repeat && (e.key === "h" || e.key === "H") && window.GOD && GOD.shout && GOD.shout()) e.preventDefault(); });
addEventListener("message", e => { const d = e && e.data; if (d && typeof d === "object" && d.type === "gng-shout" && window.GOD) GOD.shout(); });
(() => {
  const b = typeof document === "object" && document.getElementById ? document.getElementById("shoutBtn") : null;
  if (!b || !b.addEventListener) return;
  b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (window.GOD && GOD.shout()) { b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 160); } });
  for (const t of ["touchstart", "touchmove"]) b.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  // on a phone the Shout button sits with the pad's Run and Skip (v2/pad.js), just above Run; on a computer, bottom right
  const stage = document.getElementById("stage");
  function place() {
    const pad = document.getElementById("pad"), run = pad && pad.querySelector && pad.querySelector(".run");
    const onPad = !!(pad && !pad.hidden && run && run.style.width), home = onPad ? pad : stage;
    if (home && b.parentNode !== home) home.append(b);
    b.classList.toggle("onpad", onPad);
    if (onPad) {
      const w = parseFloat(run.style.width), d = Math.round(w * .78), top = (window.GAME && window.GAME.BH) || 30;
      Object.assign(b.style, { left: parseFloat(run.style.left) + (w - d) / 2 + "px", top: Math.max(top + 4, parseFloat(run.style.top) - d - 12) + "px", width: d + "px", height: d + "px" });
    } else if (b.style.left) Object.assign(b.style, { left: "", top: "", width: "", height: "" });
  }
  setInterval(place, 200); place();   // a timer, not a frame callback: the pad moves only when the screen turns or the player picks a side
})();
