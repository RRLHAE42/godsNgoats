// ============================================================
//  ERIS, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Eris is
//  she/her (the design: "She follows the herd around", "the first time she throws the apple").
//  Built from Figma "Greece", pages "Eris · Maze, version 2" (A to E) and "Eris · Pieces" (only read, never changed).
//  Eris is one of the newer Greek gods: Kelly hasn't said anything about her yet, so every rule below is the design's (AI
//  assumption, not said yes to yet) unless it says Kelly. Kelly's rules that hold here as in every version 2 level:
//   - "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." (Dec 28): Eris
//     never blocks, pushes or bounces the shepherd, even when she fills the lane; only goats can't get past her then;
//   - shrines poof goats into the pen, a long herd drops goats, speech word by word, the one stop, the view looking down.
//  The design's rules (AI assumptions):
//   - the clock: 35 s of party, then 15 s of toast, round and round; when the party runs out the view slides to Eris,
//     wherever you are, so you see it happen (the clock and the goats wait);
//   - two goats that touch for more than 3 seconds butt heads; goats with stuck horns can't move until you break them up;
//     walk between two fighting goats to break it up;
//   - Eris follows the herd around: mouse size at first, then goat size, then she fills the lane and nobody gets past (the
//     goats; Kelly's rule lets you through). Each fight makes her one step bigger; every 10 seconds with no fight, one step
//     smaller. Leave her alone for 30 seconds (no fight) and she turns kind, and the goats race each other to the pen;
//   - the apple: she throws it into the herd and every goat within 4 tiles is certain it is the fairest; while it is on the
//     ground those goats fight. Pick it up and carry it away; throw it over a hedge and it is gone for 15 seconds;
//   - toast: no goat fights, nobody drops off your herd, and Eris gets one size smaller each time;
//   - wedding tables block everyone; knock one over by leaning on it, and goats stop to eat there for 4 seconds;
//   - the one stop: the first time she throws the apple.
//  AI assumptions of this build (not in the design), all in RULES just below or said here: the apples start on the map's M
//  squares and she takes one from there to throw (after it is thrown over a hedge it comes back there 15 s later); she throws
//  only into a herd of 2 or more that she can see within 8 squares, never during toast or while kind; the goats it hits walk
//  to the ring round it (1.6 squares, the design's number) and pair off to fight there, and a goat you lead into that ring
//  goes too; picking the apple up calms the goats that weren't fighting yet; to throw it, lean on a hedge, column or lamp wall
//  as you lean on a wall to push it (not on a sliding table or a wedding table); a toast stops every fight; two goats count
//  as touching within 0.5 squares; a goat freed from a fight can't start another for 6 s; she stays kind for 12 s and
//  shrinks to mouse size; while she is kind, the goats following you that are within 14 steps of the pen run in by
//  themselves; at full size a goat can't come within 0.75 squares of her; she walks 2 squares a second (3.2 when far
//  behind), keeping 1.6 squares behind your last goat; the scene's length (2.5 s).
// ============================================================
window.GOD = (() => {
  // ---------- Eris's numbers: easy to change. Seconds and squares. ----------
  const RULES = {
    scene: 2.5,          // the toast scene: the view rests on Eris while somebody taps a glass (AI assumption)
    touchR: 0.5,         // two goats this close are touching (AI assumption)
    touchSecs: 3,        // touch for longer than this and they butt heads (design)
    breakR: 0.45,        // walk this close to the middle of a fight to break it up (AI assumption)
    afterBreak: 6,       // a goat freed from a fight can't start another this long (AI assumption)
    shrinkEvery: 10,     // every this long with no fight, Eris is one step smaller (design)
    kindAfter: 30,       // this long with no fight and she turns kind (design)
    kindSecs: 12,        // she stays kind this long (AI assumption)
    raceSteps: 14,       // while she is kind, goats following you this close to the pen (in steps) race in (AI assumption)
    raceSpeed: 4.0,      // how fast they race, squares a second (AI assumption)
    blockR: 0.75,        // at full size, goats can't come this close to her (AI assumption)
    erisSpeed: 2.0, erisFar: 3.2, behind: 1.6,   // how she follows the herd (AI assumption)
    vainRange: 4,        // goats this close when the apple lands are certain it is the fairest (design)
    ring: 1.6,           // the ring around the apple, where they fight (design's number)
    throwMin: 2, throwReach: 8,   // she throws only into a herd this big, this close, in sight (AI assumption)
    fly: 0.8,            // the apple's flight, seconds (AI assumption)
    grab: 0.5,           // walk this close to the apple to pick it up (AI assumption)
    throwLean: 0.3,      // lean on a hedge this long to throw the apple over (AI assumption)
    away: 15,            // thrown over a hedge, the apple is gone this long (design)
    knockLean: 0.4,      // lean on a wedding table this long to tip it over (AI assumption)
    snack: 4,            // goats stop to eat at a tipped table this long (design)
    snackR: 1.4,         // how close a goat must pass a tipped table to stop and eat (AI assumption)
    vainSpeed: 2.4       // how fast a vain goat walks to the apple (AI assumption)
  };
  let E = null, L = null, eris = null, apples = [], fights = [], tables = [], wallArt = [], pushPic = new Map(), pairT = new Map();
  let scene = null, met = false, meetApple = null, throwT = 0, noFightT = 0, shrinkT = 0, kind = false, kindT = 0, origLose = null;
  let penField = null, erisField = null, erisFieldT = 0, leanI = -1, leanT = 0, sparks = [], pb = null;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const toast = () => E.phaseId === "toast";
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine";
  const fill = () => L.eris.fill;
  const full = () => eris && eris.s >= fill();
  const herdable = g => (g.st === "follow" || g.st === "idle") && !(g.fightGrace > 0);
  const fromFlock = g => { const k = E.flock.indexOf(g); if (k >= 0) E.flock.splice(k, 1); };

  // which of Kelly's pictures (and the design's stand-ins) stands on each wall square (design page A), and the level's pieces
  function readMap() {
    const W = E.W, H = E.H, A = ASSETS.party.walls;
    wallArt = []; pushPic = new Map(); tables = []; apples = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "column", src: A.x[pick(A.x.length, x, y)] };
      else if (c === "#") { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] }; }
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "B") tables.push({ i, x: x + .5, y: y + .5, down: false });
      else if (c === "M") apples.push({ home: { x: x + .5, y: y + .5 }, x: x + .5, y: y + .5, st: "home", t: 0, carriedT: 0 });
    }
  }
  // a slide keeps its picture when it moves (the engine moves one at a time)
  function mapChanged() {
    if (E.push) {
      const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
      if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
      else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
    }
    penField = pb ? E.distField({ x: pb.x + pb.w - .5, y: pb.y + .5 }) : null;
    erisFieldT = 0;
  }
  function penSpot() {   // the same places in the pen as the engine's own
    const n = E.goats.filter(o => o.st === "saved").length;
    return { x: pb.x + .45 + (n % 3) * .55, y: pb.y + .7 + ((n / 3) | 0) * .5 };
  }
  function saveGoat(g) {
    fromFlock(g); E.pop(g.x, g.y, "home!"); E.speak("home", g);
    g.spot = penSpot(); g.st = "saved";
  }

  // ---------- fights (design: "Goats that touch for more than 3 seconds butt heads. Every fight makes Eris bigger.") ----------
  function startFight(a, b) {
    for (const g of [a, b]) { fromFlock(g); g.st = "fight"; g.fear = 0; g.vainOf = null; }
    a.foe = b; b.foe = a;
    const f = { a, b, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: 0 };
    fights.push(f);
    grow(1);
    noFightT = 0; shrinkT = 0; if (kind) { kind = false; kindT = 0; }
    E.pop(f.x, f.y, "butt!"); E.say("Two goats are butting heads. Their horns are stuck: walk between them to break it up.");
  }
  function endFight(f, why) {
    fights = fights.filter(o => o !== f);
    for (const g of [f.a, f.b]) { if (g.st !== "fight") continue; g.st = "idle"; g.foe = null; g.fear = 0; g.fightGrace = RULES.afterBreak; }
    if (why === "break") { E.pop(f.x, f.y, "break!"); E.say("You broke up the fight."); E.speak("break", eris); }
    else if (why === "toast") E.pop(f.x, f.y, "cheers");
  }
  function grow(n) {
    if (!eris) return;
    const was = eris.s; eris.s = Math.max(0, Math.min(fill(), eris.s + n));
    if (eris.s > was) { E.pop(eris.x, eris.y - .6, eris.s >= fill() ? "she fills the lane!" : "bigger"); if (eris.s >= fill()) E.say("Eris fills the lane. Goats can't get past her until she shrinks. You can."); }
    else if (eris.s < was) E.pop(eris.x, eris.y - .6, "smaller");
  }
  function stepFights(dt) {
    const hero = E.hero;
    for (const f of fights.slice()) {
      f.t += dt;
      f.x = (f.a.x + f.b.x) / 2; f.y = (f.a.y + f.b.y) / 2;
      if (f.a.st !== "fight" || f.b.st !== "fight") { endFight(f, "gone"); continue; }
      if (Math.hypot(hero.x - f.x, hero.y - f.y) < RULES.breakR) endFight(f, "break");
    }
    if (toast()) { pairT.clear(); return; }
    // goats that touch for more than 3 seconds butt heads
    const gs = E.goats.filter(g => live(g) && herdable(g));
    const seen = new Set();
    for (let i = 0; i < gs.length; i++) for (let j = i + 1; j < gs.length; j++) {
      const a = gs[i], b = gs[j], key = a.id * 1000 + b.id;
      if (E.dist(a, b) < RULES.touchR) {
        seen.add(key); const t = (pairT.get(key) || 0) + dt; pairT.set(key, t);
        if (t > RULES.touchSecs && herdable(a) && herdable(b)) { pairT.delete(key); startFight(a, b); }
      }
    }
    for (const k of [...pairT.keys()]) if (!seen.has(k)) pairT.delete(k);
  }

  // ---------- Eris: she follows the herd, and grows and shrinks ----------
  function stepEris(dt) {
    if (!eris) return;
    eris.t += dt;
    noFightT += dt; shrinkT += dt;
    if (shrinkT >= RULES.shrinkEvery) { shrinkT = 0; if (eris.s > 0) grow(-1); }
    if (!kind && noFightT >= RULES.kindAfter) {
      kind = true; kindT = 0; eris.s = 0;
      E.pop(eris.x, eris.y - .6, "kind!"); E.say("Eris has been left alone so long she turns kind. Your goats race each other to the pen.");
    }
    if (kind && (kindT += dt) >= RULES.kindSecs) { kind = false; noFightT = 0; E.pop(eris.x, eris.y - .6, "mischief"); }
    // follow the herd: keep a little behind the last goat with you, or you
    const tgt = E.flock.length ? E.flock[E.flock.length - 1] : E.hero;
    if ((erisFieldT -= dt) <= 0 || !erisField) { erisField = E.distField(tgt); erisFieldT = .4; }
    const d = E.dist(eris, tgt);
    if (d > RULES.behind && erisField) {
      const steps = erisField[E.idx(eris.x, eris.y)], sp = (steps > 12 ? RULES.erisFar : RULES.erisSpeed) * E.groundPace(eris);
      const to = steps < 1e9 ? E.downhill(eris, erisField, tgt) : null;
      if (to) { const dx = to.x - eris.x, dy = to.y - eris.y, dd = Math.hypot(dx, dy);
        if (dd > .01) { const mv = Math.min(dd, sp * dt); eris.x += dx / dd * mv; eris.y += dy / dd * mv; if (Math.abs(dx) > .05) eris.face = Math.sign(dx); } }
    }
  }

  // ---------- the apple ----------
  function landAt(o) {   // the middle of the square o stands on (always open: a goat stands there)
    return { x: Math.floor(o.x) + .5, y: Math.floor(o.y) + .5 };
  }
  function stepApples(dt) {
    const hero = E.hero;
    // she throws one into the herd now and then
    if (!toast() && !kind && eris) throwT += dt;
    if (throwT >= L.eris.throwEvery && E.flock.length >= RULES.throwMin) {
      const mid = E.flock[(E.flock.length / 2) | 0], ap = apples.find(a => a.st === "home") || apples.find(a => a.st === "ground");
      if (ap && E.dist(eris, mid) <= RULES.throwReach && E.canHear(eris, mid)) {
        const to = landAt(mid);
        ap.st = "fly"; ap.t = 0; ap.from = { x: eris.x, y: eris.y - .6 }; ap.to = to; throwT = 0;
        E.pop(eris.x, eris.y - .8, "catch!");
      }
    }
    for (const a of apples) {
      if (a.st === "fly") {
        a.t += dt; const k = Math.min(1, a.t / RULES.fly);
        a.x = a.from.x + (a.to.x - a.from.x) * k; a.y = a.from.y + (a.to.y - a.from.y) * k; a.z = Math.sin(k * Math.PI) * 1.2;
        if (k >= 1) land(a);
      } else if (a.st === "ground") {
        // a goat you lead into its ring goes too
        for (const g of E.flock.slice()) if (E.dist(g, a) < RULES.ring && herdable(g)) makeVain(g, a);
        if (E.dist(hero, a) < RULES.grab && hero.lift < .5) {
          a.st = "carried"; a.carriedT = 0; leanI = -1; leanT = 0;
          for (const g of E.goats) if (g.st === "vain" && g.vainOf === a) { g.st = "idle"; g.vainOf = null; g.fear = 0; }
          E.pop(hero.x, hero.y, "got it!"); E.say("You have the apple. Lean on a hedge to throw it over.");
        }
      } else if (a.st === "carried") {
        a.carriedT += dt; a.x = hero.x + .28 * (hero.face || 1); a.y = hero.y - .1; a.z = .7;
      } else if (a.st === "over") {
        a.t += dt; const k = Math.min(1, a.t / .6);
        a.x = a.from.x + (a.to.x - a.from.x) * k; a.y = a.from.y + (a.to.y - a.from.y) * k; a.z = .7 + Math.sin(k * Math.PI) * 1.4;
        if (k >= 1) { a.st = "away"; a.t = RULES.away; E.puff(a.x, a.y, 5, .8); }
      } else if (a.st === "away") {
        if ((a.t -= dt) <= 0) { a.st = "home"; a.x = a.home.x; a.y = a.home.y; a.z = 0; E.puff(a.x, a.y, 6, 1); E.pop(a.x, a.y, "it's back"); }
      }
    }
    // throw it over a hedge: lean on a hedge, column or lamp wall while you carry it
    const c = apples.find(a => a.st === "carried");
    if (c && c.carriedT > .4) {
      const i = leaning(k => k === "wall");
      if (i >= 0) {
        if (i !== leanI) { leanI = i; leanT = 0; }
        if ((leanT += dt) >= RULES.throwLean) {
          const tx = i % E.W + .5, ty = ((i / E.W) | 0) + .5;
          c.st = "over"; c.t = 0; c.from = { x: c.x, y: c.y }; c.to = { x: tx + (tx - hero.x) * 1.4, y: ty + (ty - hero.y) * 1.4 };
          leanI = -1; leanT = 0;
          E.pop(tx, ty, "over it goes!"); E.say(`You threw the apple over the hedge. It's gone for ${RULES.away} seconds.`);
        }
      } else { leanI = -1; leanT = 0; }
    }
  }
  function land(a) {
    a.st = "ground"; a.z = 0; a.x = a.to.x; a.y = a.to.y; a.field = E.distField(a);
    E.puff(a.x, a.y, 6, .9);
    let n = 0;
    for (const g of E.goats) if (live(g) && herdable(g) && E.dist(g, a) <= RULES.vainRange && E.canHear(g, a)) { makeVain(g, a); n++; }
    if (!met) meetApple = a;
    E.say(n ? `Eris threw the apple. ${n} goat${n === 1 ? " is" : "s are"} sure it means them. Carry it away.` : "Eris threw the apple.");
  }
  function makeVain(g, a) {
    fromFlock(g); g.st = "vain"; g.vainOf = a; g.fear = 0; g.arrived = false;
  }
  // which wall the shepherd leans on (touching its face, as he leans to push), as a map square, or -1
  function leaning(ok) {
    const h = E.hero, r = E.TUNE.heroR, hx = Math.floor(h.x), hy = Math.floor(h.y), W = E.W;
    for (const [dx, dy] of N4) {
      const i = (hy + dy) * W + hx + dx; if (hx + dx < 0 || hy + dy < 0 || hx + dx >= W || hy + dy >= E.H) continue;
      if (E.push.has(i) || !ok(E.grid[i])) continue;
      const gap = dx > 0 ? hx + 1 - (h.x + r) : dx < 0 ? (h.x - r) - hx : dy > 0 ? hy + 1 - (h.y + r) : (h.y - r) - hy;
      if (gap < .03) return i;
    }
    return -1;
  }

  // ---------- wedding tables: lean on one and it tips over; goats stop to eat there ----------
  let tipI = -1, tipT = 0;
  function stepTables(dt) {
    const i = leaning(k => k === "table");
    if (i >= 0) {
      if (i !== tipI) { tipI = i; tipT = 0; }
      if ((tipT += dt) >= RULES.knockLean) {
        const t = tables.find(o => o.i === i);
        if (t && !t.down) { t.down = true; E.grid[i] = "snack"; E.shake = .2; E.pop(t.x, t.y, "crash!"); E.say("You tipped the wedding table over. Goats will stop to eat there."); mapChanged(); }
        tipI = -1; tipT = 0;
      }
    } else { tipI = -1; tipT = 0; }
    for (const t of tables) if (t.down) for (const g of E.goats) {
      if (!live(g) || !herdable(g) || (g.ate && g.ate.has(t.i))) continue;
      if (E.dist(g, t) < RULES.snackR) { (g.ate = g.ate || new Set()).add(t.i); fromFlock(g); g.st = "eat"; g.t = RULES.snack; g.fear = 0; g.food = t; E.pop(g.x, g.y, "munch"); }
    }
  }

  // ---------- the one stop: the first time she throws the apple ----------
  function meet() {
    if (met || !meetApple) return null;
    met = true; const a = meetApple; meetApple = null;
    return { first: "fairest", at: a, rule: "carry" };
  }

  return {
    letters: { B: "table", E: "floor", M: "floor" },
    kindOf: k => k === "table" ? "wall" : k === "snack" ? "floor" : k,
    next: { href: "../hephaestus-v2/", name: "Hephaestus" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(60,14,36,.42)",
    rules: RULES,
    phases: Lv => [
      { id: "party", label: "Party", secs: Lv.party, bar: "#6a1f45", pill: "#47122e", flash: "255,214,232" },
      { id: "toast", label: "Toast", secs: Lv.toast, bar: "#2b3768", pill: "#182247", flash: "255,240,200" }
    ],
    parse(c, x, y) {
      if (c === "E") eris = { x: x + .5, y: y + .5, s: 0, face: -1, t: 0 };
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; meetApple = null; throwT = 0; noFightT = 0; shrinkT = 0; kind = false; kindT = 0;
      fights = []; pairT = new Map(); sparks = []; leanI = -1; leanT = 0; tipI = -1; tipT = 0; erisField = null; erisFieldT = 0;
      if (origLose == null) origLose = E.TUNE.loseTrail;
      E.TUNE.loseTrail = origLose;
      pb = null; L.map.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === "P") { if (!pb) pb = { x, y, x1: x, y1: y }; pb.x = Math.min(pb.x, x); pb.y = Math.min(pb.y, y); pb.x1 = Math.max(pb.x1, x); pb.y1 = Math.max(pb.y1, y); } }));
      if (pb) { pb.w = pb.x1 - pb.x + 1; pb.h = pb.y1 - pb.y + 1; }
      readMap(); mapChanged();
      for (const g of E.goats) { g.fightGrace = 0; g.foe = null; g.vainOf = null; g.ate = null; }
    },
    pushFloorOK: i => {
      const k = E.grid[i];
      if (eris && i === E.idx(eris.x, eris.y)) return false;
      if (apples.some(a => (a.st === "home" || a.st === "ground") && E.idx(a.x, a.y) === i)) return false;
      return k === "floor" || k === "mud";
    },
    pushBodies: () => eris ? [{ x: eris.x, y: eris.y, r: .3 }] : [],
    mapChanged,
    god: () => eris,

    // ---------- the halves: party, then toast (design page A, "The toast cycle") ----------
    phaseEnd(id) {
      if (id === "party" && eris) { scene = { t: 0 }; E.speak("toast", eris); return true; }   // the view slides to Eris
      return false;
    },
    phaseStart(id) {
      if (id === "toast") {
        E.speak("polite", null); E.say("A toast! No fights, and nobody drops off your herd.");
        E.TUNE.loseTrail = 99;   // nobody drops off your herd during a toast
        for (const f of fights.slice()) endFight(f, "toast");
        for (const g of E.goats) if (g.st === "vain") { g.st = "idle"; g.vainOf = null; }
        grow(-1);
      } else {
        E.TUNE.loseTrail = origLose;
        E.speak("again", eris); E.say("The music starts again.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) { scene.t += dt; if (scene.t > RULES.scene) { scene = null; E.nextPhase(); } },
    focus: () => scene && eris ? eris : null,
    barNow: () => scene ? "Toast now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      for (const g of E.goats) if (g.fightGrace > 0) g.fightGrace = Math.max(0, g.fightGrace - dt);
      stepEris(dt);
      stepApples(dt);
      stepTables(dt);
      stepFights(dt);
      // while she is kind, the goats with you near the pen race each other in
      if (kind && penField) for (const g of E.flock.slice()) if (penField[E.idx(g.x, g.y)] <= RULES.raceSteps) { fromFlock(g); g.st = "race"; E.pop(g.x, g.y, "race!"); }
      for (const s of sparks) s.t += dt; sparks = sparks.filter(s => s.t < .8);
      // near the far end, with a goat following you
      if (E.flock.length && E.hero.x > E.W - 8) E.speak("far", E.flock[0]);
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // Eris is not a wall and nothing here moves the shepherd, at any size.
    },
    goat(g, dt) {
      if (g.st === "fight") {   // horns stuck: they stay put, face each other and butt
        const f = g.foe; if (f) g.face = f.x > g.x ? 1 : -1;
        g.fear = 0; return true;
      }
      if (g.st === "eat") {
        g.fear = 0; if (g.food) g.face = g.food.x > g.x ? 1 : -1;
        if ((g.t -= dt) <= 0) { g.food = null; if (E.dist(g, E.hero) < E.TUNE.loseTrail) { g.st = "follow"; E.flock.push(g); } else g.st = "idle"; }
        return true;
      }
      if (g.st === "vain") {   // sure it is the fairest: off to the apple's ring
        const a = g.vainOf;
        if (!a || a.st !== "ground") { g.st = "idle"; g.vainOf = null; return false; }
        g.fear = 0;
        if (E.dist(g, a) > RULES.ring * .85) {
          const to = E.downhill(g, a.field, a), dx = to.x - g.x, dy = to.y - g.y, d = Math.hypot(dx, dy);
          if (d > .01) { const mv = Math.min(d, RULES.vainSpeed * dt * E.groundPace(g)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
        } else if (!g.arrived) g.arrived = true;
        // two at the ring pair off and fight (never during a toast)
        if (g.arrived && !toast()) { const o = E.goats.find(q => q !== g && q.st === "vain" && q.vainOf === a && q.arrived); if (o) startFight(g, o); }
        return true;
      }
      if (g.st === "race") {   // Eris is kind: it races the others to the pen
        g.fear = 0;
        if (E.tileAt(g.x, g.y) === "pen") { saveGoat(g); return true; }
        if (!penField) { g.st = "idle"; return false; }
        const to = E.downhill(g, penField, { x: pb.x + .5, y: pb.y + .5 }), dx = to.x - g.x, dy = to.y - g.y, d = Math.hypot(dx, dy);
        if (d > .01) { const mv = Math.min(d, RULES.raceSpeed * dt * E.groundPace(g)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
        return true;
      }
      // at full size she fills the lane: no goat gets past her (Kelly: the shepherd can)
      if (full() && (g.st === "follow" || g.st === "idle")) {
        const d = E.dist(g, eris);
        if (d < RULES.blockR + .2) {
          if (d < RULES.blockR) { const ux = d > .01 ? (g.x - eris.x) / d : -(g.face || 1), uy = d > .01 ? (g.y - eris.y) / d : 0; E.goatMove(g, ux * (RULES.blockR - d), uy * (RULES.blockR - d)); }
          // a goat following you that would have to walk through her waits on its own side
          if (g.st === "follow" && (E.hero.x - g.x) * (eris.x - g.x) + (E.hero.y - g.y) * (eris.y - g.y) > 0) {
            if (E.dist(g, E.hero) > E.TUNE.loseTrail) { fromFlock(g); g.st = "idle"; E.pop(g.x, g.y, "baa?"); }   // left behind, as a long herd drops goats
            return true;
          }
        }
      }
      return false;
    },
    meet,

    // ---------- the opening: wedding cake by Eris (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? eris : null,
      food: () => eris ? { x: eris.x + .8, y: eris.y + .2 } : null,
      scent: "rgba(214,80,140,.6)",
      drawFood(f, t) {   // the wedding cake (AI assumption: drawn in code, three tiers and a candle)
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T;
        ctx.save(); ctx.lineWidth = Math.max(1, T / 40); ctx.strokeStyle = "#0b0805";
        const tiers = [[.5, .16, "#fbf6e6"], [.38, .14, "#f7d7e6"], [.26, .12, "#fbf6e6"]];
        let yy = y + T * .2;
        for (const [w, h, c] of tiers) { ctx.fillStyle = c; ctx.fillRect(x - w * T / 2, yy - h * T, w * T, h * T); ctx.strokeRect(x - w * T / 2, yy - h * T, w * T, h * T); yy -= h * T; }
        ctx.fillStyle = "#e8335f"; ctx.beginPath(); ctx.arc(x, yy - T * .05, T * .05 + Math.sin(t * 9) * T * .01, 0, 7); ctx.fill();
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-faint.png",
        text: all ? "Eris got a slice. She was invited." : timeUp ? "The party's over." : "Just a count."
      };
    },
    // Eris: "Sweet at the start of each line and sharp at the end. A plucked string, slightly off." The apple: "Tiny, golden
    // and very sure of itself." (design page D) AI assumption: the notes (a plucked string that climbs and goes a little
    // sour on each word; a tiny bright ting).
    sound(kind, AC, n) {
      const t0 = AC.currentTime;
      if (kind === "pluck") {
        const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
        o.type = "sawtooth"; const base = 392 * Math.pow(1.06, Math.min(n, 8)) * (n % 3 === 2 ? 1.03 : 1);   // slightly off
        o.frequency.setValueAtTime(base, t0); f.type = "lowpass"; f.frequency.setValueAtTime(2400, t0); f.frequency.exponentialRampToValueAtTime(500, t0 + .25);
        o.connect(f); f.connect(g); g.connect(AC.destination);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.08, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + .3);
        o.start(t0); o.stop(t0 + .32);
        return true;
      }
      if (kind === "ting") {
        const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.setValueAtTime(2093 * (n % 2 ? 1.122 : 1), t0);
        o.connect(g); g.connect(AC.destination);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.06, t0 + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + .22);
        o.start(t0); o.stop(t0 + .24);
        return true;
      }
      return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push;
      if (window.FLOORS) FLOORS.engine(E);   // the ground: the new floor pack, with round edges (terrain/floors.js, Dec 28)
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py_ = y * T;
        if (k === "table") { E.shadow(px + T / 2, py_ + T * .86, T * .44); E.drawFit(E.art(A.table), px, py_, T, T); continue; }
        if (k === "snack") { drawSnack(px, py_); continue; }
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py_ + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py_ - T * .06, T * 1.08, T * 1.08); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py_, T + .5, T + .5); else { ctx.fillStyle = "#3f7a3a"; ctx.fillRect(px, py_, T + .5, T + .5); } }
      }
      drawKit();
      // the ring round an apple on the ground (goats inside it are sure it is the fairest)
      for (const a of apples) if (a.st === "ground") {
        ctx.save(); ctx.strokeStyle = "rgba(242,194,48,.95)"; ctx.fillStyle = "rgba(242,194,48,.10)"; ctx.lineWidth = Math.max(2, T / 16);
        ctx.setLineDash([T * .2, T * .15]); ctx.lineDashOffset = -E.time * T * .3;
        ctx.beginPath(); ctx.arc(a.x * T, a.y * T, RULES.ring * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    },
    drawables() {
      const out = [];
      if (eris) out.push({ y: eris.y + .02, d: drawEris });
      for (const a of apples) if (a.st !== "away") out.push({ y: a.y + (a.st === "carried" ? .02 : .35), d: () => drawApple(a) });   // in front of the goats round it
      return out;
    },
    drawOver() {
      const { ctx, T } = E;
      // the glass being tapped: rings spread from Eris while the toast scene plays
      if (scene && eris) { ctx.save(); ctx.strokeStyle = "rgba(255,236,170,.95)"; ctx.lineWidth = Math.max(2, T / 14);
        for (let k = 0; k < 3; k++) { const ph = (scene.t * .9 + k / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(eris.x * T, (eris.y - .4) * T, T * (.4 + ph * 2.4), 0, 7); ctx.stroke(); }
        ctx.restore(); }
      // butting heads: a star between them, as the design's sketch shows
      for (const f of fights) {
        const s = .22 + .06 * Math.sin(f.t * 14), x = f.x * T, y = (f.y - .55) * T;
        ctx.save(); ctx.fillStyle = "#f2c230"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 28); ctx.beginPath();
        for (let k = 0; k < 10; k++) { const r = (k % 2 ? .45 : 1) * s * T, an = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); }
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      // goats sure they are the fairest: a little gold crown
      for (const g of E.goats) if (g.st === "vain") {
        const x = g.x * T, y = (g.y - .72) * T, w = T * .26;
        ctx.save(); ctx.fillStyle = "#f2c230"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1, T / 36); ctx.beginPath();
        ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - w * .5); ctx.lineTo(x - w / 4, y - w * .2); ctx.lineTo(x, y - w * .6); ctx.lineTo(x + w / 4, y - w * .2); ctx.lineTo(x + w / 2, y - w * .5); ctx.lineTo(x + w / 2, y);
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      // goats eating at a tipped table: a crumb
      for (const g of E.goats) if (g.st === "eat") { ctx.save(); ctx.fillStyle = "#f7d7e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1;
        const bob = Math.sin(E.time * 10 + g.id) * T * .03; ctx.beginPath(); ctx.arc((g.x + .2 * (g.face || 1)) * T, (g.y + .1) * T + bob, T * .07, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    },
    peek: () => ({ eris: eris && { x: eris.x, y: eris.y, s: eris.s, full: full() }, scene: scene && { ...scene }, toast: E && toast(), met, kind, kindT, noFightT, throwT,
      apples: apples.map(a => ({ x: a.x, y: a.y, st: a.st, t: a.t, home: a.home })), fights: fights.map(f => ({ x: f.x, y: f.y, a: f.a.id, b: f.b.id })),
      tables: tables.map(t => ({ i: t.i, x: t.x, y: t.y, down: t.down })), states: E ? E.goats.map(g => g.st) : [], loseTrail: E && E.TUNE.loseTrail,
      pushPic: [...pushPic], startFight, actors: { eris, apples } })
  };

  // a tipped wedding table: the design's labeled stand-in, on its side, with cake on the floor (AI assumption: drawn so)
  function drawSnack(px, py_) {
    const { ctx, T } = E, im = E.art(E.assets.table);
    ctx.save(); ctx.translate(px + T / 2, py_ + T / 2); ctx.rotate(Math.PI / 2.2); ctx.globalAlpha = .9;
    if (im) E.drawFit(im, -T * .45, -T * .45, T * .9, T * .9); ctx.restore();
    ctx.save(); ctx.fillStyle = "#f7d7e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1, T / 40);
    for (const [ox, oy] of [[.25, .75], [.7, .78], [.5, .85]]) { ctx.beginPath(); ctx.arc(px + ox * T, py_ + oy * T, T * .07, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  function drawKit() {   // the pen, the empty plates, the torn garlands and the three slides (each keeps its own picture)
    const { ctx, T, W, H } = E, A = E.assets, fence = E.art(A.fence), shrine = E.art(A.shrine);
    if (pb) E.drawFit(E.art(A.pen), pb.x * T, pb.y * T, pb.w * T, pb.h * T);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = E.grid[y * W + x], px = x * T, py_ = y * T;
      if (k === "shrine") {
        if (E.usedShrines.has(y * W + x)) { ctx.save(); for (const [r, a] of [[.62, .25], [.48, .45], [.34, .7]]) { ctx.fillStyle = `rgba(255,214,70,${a})`; ctx.beginPath(); ctx.arc(px + T / 2, py_ + T * .55, T * r, 0, 7); ctx.fill(); } ctx.restore(); }
        E.drawFit(shrine, px + T * .04, py_ + T * .04, T * .92, T * .92);
      }
      if (k === "fence") E.drawFit(fence, px + T * .04, py_ + T * .04, T * .92, T * .92);
    }
    const pics = A.walls.push, real = ctx;
    const pctx = {   // hands the engine's push-wall drawing each slide's own picture (as Hera's and Themis's levels do)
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
  function drawEris() {   // the design's sketch, until she is drawn: one picture at every size, from mouse to filling the lane
    const { ctx, T } = E, x = eris.x * T, foot = (eris.y + .34) * T, frac = fill() ? eris.s / fill() : 0;
    const h = T * (.62 + 1.3 * frac + (scene ? .05 * Math.sin(scene.t * 12) : 0)), im = E.art(ASSETS.sprites.eris.frames[0]);
    E.shadow(x, foot, T * (.16 + .34 * frac));
    // a soft pink glow behind the grey sketch, so she reads on the pale floor at every size (AI assumption: drawn in code)
    ctx.save(); ctx.fillStyle = "rgba(232,51,95,.22)"; ctx.strokeStyle = "rgba(194,24,91,.6)"; ctx.lineWidth = Math.max(1.5, T / 30);
    ctx.beginPath(); ctx.ellipse(x, foot - h * .48, h * .3, h * .52, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    if (kind) { ctx.save(); ctx.fillStyle = "rgba(255,190,220,.35)"; ctx.beginPath(); ctx.arc(x, foot - h * .5, h * .55, 0, 7); ctx.fill(); ctx.restore(); }
    const bob = Math.sin(eris.t * 5) * T * .02;
    if (!E.drawFeet(im, x, foot + bob, h, eris.face > 0)) { ctx.fillStyle = "#c2185b"; ctx.beginPath(); ctx.arc(x, foot - h / 2, h / 3, 0, 7); ctx.fill(); }
    if (full()) {   // filling the lane: a dashed edge so you can see goats can't pass
      ctx.save(); ctx.strokeStyle = "rgba(194,24,91,.85)"; ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .16, T * .12]);
      ctx.beginPath(); ctx.arc(x, (eris.y) * T, RULES.blockR * T, 0, 7); ctx.stroke(); ctx.restore();
    }
  }
  function drawApple(a) {   // the design's sketch of the apple (it has writing on it), golden, with its shadow
    const { ctx, T } = E, im = E.art(E.assets.apple), z = a.z || 0, x = a.x * T, y = (a.y - z) * T, s = T * (a.st === "carried" ? .45 : .6);
    E.shadow(x, (a.y + .25) * T, T * .18);
    ctx.save();
    if (a.st === "home" || a.st === "ground") { ctx.fillStyle = `rgba(255,214,70,${.3 + .15 * Math.sin(E.time * 4)})`; ctx.beginPath(); ctx.arc(x, y, s * .62, 0, 7); ctx.fill(); }
    // a golden disc under the grey sketch, so the apple reads as golden on the pale floor (AI assumption: drawn in code)
    ctx.fillStyle = "#f2c230"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30); ctx.beginPath(); ctx.arc(x, y, s * .4, 0, 7); ctx.fill(); ctx.stroke();
    E.drawFit(im, x - s * .42, y - s * .42, s * .84, s * .84);
    ctx.restore();
  }
})();
