// ============================================================
//  AMALTHEA, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD).
//  Amalthea is she/her. Built from Figma "Greece", pages "Amalthea · Maze, version 2" (A to E) and "Amalthea · Pieces".
//  From the myth (the design's "Worth knowing"): the goat who nursed baby Zeus in a cave on Crete; the horn of plenty came
//  from her.
//  Kelly has said nothing about Amalthea's own rules yet. Her rules that every version 2 level keeps:
//   - "goats are dumb. The world is dangerous. Get them home."; the goats let themselves out because they want to eat;
//   - a long herd drops goats ("I kind of like that they drop off."); shrines poof goats into the pen, going out or back;
//   - you walk out and back; the view looks down and slides with you; speech arrives word by word; one stop;
//   - (Dec 28) "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
//     Nothing here blocks or pushes the shepherd: not Amalthea, not baby Zeus. His cave cradle is a piece of the maze and
//     blocks like a wall (the design's piece table: "Cave cradle: Blocks").
//  Everything below is the design's AI assumption (page E, "The rules"), not said yes to yet, plus this build's own
//  readings, marked "this build". To change a rule, change its number in RULES.
// ============================================================
window.GOD = (() => {
  // ---------- the rules, as numbers (AI assumptions; change them here) ----------
  const RULES = {
    // Amalthea (design): "She strolls from room to room at half your speed, and goats within 3 tiles join her." "They follow
    // Amalthea first and you second." Her stroll speed is in levels.js (1.5, 1.5, 1.8 tiles a second).
    joinRange: 3,          // goats within this many tiles of her join her herd (your own herd too: she comes first)
    pauseEvery: 5,         // this build: she stops for a moment every 5 squares she strolls...
    pauseSecs: 1.6,        // ...for this long, and while she stops her goats climb onto a boulder, bowl or column beside them
                           // (design: "They stop to stand on boulders until she moves on.")
    // The horn of plenty (design): "Pick up the horn: Amalthea walks toward you for 8 seconds, and every goat near her comes
    // too." "Walk Amalthea into the pen while Zeus is asleep and the whole herd trots in behind her."
    hornSecs: 8,
    hornSpeed: 2.6,        // this build: how fast she comes to you, tiles a second (you walk at 3)
    handRange: 2.5,        // this build: when the 8 seconds end with her this close to you, her herd joins yours
    handGrace: 6,          // this build: ...and for this long she won't take them back
    hornShrine: 4,         // this build: step onto a shrine while she is coming to you and her herd within this many tiles poofs too
    hornRefill: true,      // this build: each horn is used up when you pick it up and fills again when feast comes
    // Baby Zeus (design): "Noise wakes him: a pushed wall within 5 tiles of the cave, or you running past." "If he cries,
    // thunder rolls and every goat faints for 3 seconds. Then he goes back to sleep." "Ring around baby Zeus: 2 squares".
    pushWake: 5,           // tiles from the cave
    runWake: 2.5,          // tiles from the middle of the cave (his ring of 2 squares, from the cave's edge)
    fussSecs: 2.2,         // this build: he fusses this long first (bring milk now and he settles), then cries
    cryFaint: 3,           // every goat faints this long
    crySecs: 1.6,          // this build: the cry and thunder, drawn this long
    sleepAgain: 3,         // this build: after crying he sleeps; noise can't wake him again for this long
    // Milk (design): "Carry milk to the cave: the baby settles for 40 seconds." "Walk over a pail to carry it. Walk to the cave
    // to give it." This build: each pail is used once; you give it from within 1.4 tiles of the cave's middle.
    milkSettle: 40,
    giveRange: 1.4,
    // Feast (design): "The feast tips food into every lane. Goats eat for 4 seconds, then follow you." "While it lasts noise
    // can't wake the baby." "Push walls and run as much as you like."
    eatSecs: 4,
    feastCall: 6,          // this build: after eating, a goat this near you (no wall between) comes to you
    feastScene: 3.0        // this build: the view slides to Amalthea as the horn tips over (the clock and the goats wait)
  };

  let E = null, L = null, amal = null, cave = null, zeus = null, amalHome = new Set(), homeField = [], heroField = [], heroFieldAt = -1;
  let wallArt = [], pushPic = new Map(), pickups = [], scene = null, met = false, carrying = false, heroTileWas = -1, feastSeen = false;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const feasting = () => E.phaseId === "feast";
  const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine";
  const amalWalks = t => t === "floor" || t === "mud" || t === "pen" || t === "shrine";

  // which picture stands on each wall square (design page A, "Which picture goes on which square")
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.nap.walls;
    wallArt = []; pushPic = new Map(); pickups = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "column", src: A.columns[pick(A.columns.length, x, y)] };
      else if (c === "M") wallArt[i] = { kind: "cave" };
      else if (c === "#") { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] }; }
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "h") pickups.push({ i, x: x + .5, y: y + .5, kind: "horn", full: true });
      else if (c === "k") pickups.push({ i, x: x + .5, y: y + .5, kind: "milk", full: true });
    }
  }
  // a slide keeps its picture when it moves (the engine moves one at a time); a push near the sleeping baby wakes him
  function mapChanged() {
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
    if (amal) homeField = E.distField({ x: amal.sx + .5, y: amal.sy + .5 });
    heroFieldAt = -1;
    if (added.length && cave && E.state === "play") {
      const at = added[0], d = Math.hypot(at % E.W + .5 - cave.x, ((at / E.W) | 0) + .5 - cave.y);
      if (d <= RULES.pushWake + .5) wake("A pushed wall");
    }
  }

  // ---------- baby Zeus ----------
  // asleep -> (noise) fuss -> cry (thunder: every goat faints) -> asleep. Milk settles him; feast keeps him asleep.
  function wake(why) {
    if (!zeus || feasting() || scene || zeus.st !== "asleep" || zeus.settleT > 0 || zeus.quietT > 0) return;
    zeus.st = "fuss"; zeus.t = RULES.fussSecs; zeus.why = why;
    E.pop(cave.x, cave.y - .6, "fuss...");
    E.say(`${why} woke baby Zeus! Bring him milk before he cries.`);
  }
  function settle(how) {
    zeus.st = "asleep"; zeus.t = 0; zeus.settleT = RULES.milkSettle;
    E.pop(cave.x, cave.y - .6, "glug glug");
    E.say(how);
  }
  function cry() {
    zeus.st = "cry"; zeus.t = RULES.crySecs; E.shake = .6; E.popBig(cave.x, cave.y - .2, "BOOM!");
    let n = 0;
    for (const g of E.goats) {
      if (!live(g) || g.st === "fainted" || E.tileAt(g.x, g.y) === "pen") continue;
      unperch(g); g.eatT = 0;
      E.faint(g, RULES.cryFaint, true); n++;
    }
    E.say(n ? `Baby Zeus cried. Thunder rolled and ${n} goat${n === 1 ? "" : "s"} fainted.` : "Baby Zeus cried. Thunder rolled.");
  }
  function stepZeus(dt) {
    if (!zeus) return;
    zeus.settleT = Math.max(0, zeus.settleT - dt); zeus.quietT = Math.max(0, zeus.quietT - dt);
    if (feasting() && zeus.st === "fuss") zeus.st = "asleep";
    if (zeus.st === "fuss" && (zeus.t -= dt) <= 0) cry();
    else if (zeus.st === "cry" && (zeus.t -= dt) <= 0) { zeus.st = "asleep"; zeus.quietT = RULES.sleepAgain; E.say("Baby Zeus went back to sleep."); }
    // running past the cave wakes him (design: "you running past")
    const h = E.hero, sp = Math.hypot(h.vx, h.vy);
    if (!feasting() && sp > E.TUNE.maxSpeed * 1.15 && E.dist(h, cave) < RULES.runWake) wake("Running");
    // milk
    if (carrying && E.dist(h, cave) < RULES.giveRange) {
      carrying = false;
      settle(zeus.st === "fuss" ? "You gave baby Zeus his milk just in time. He'll sleep for a while." : "You gave baby Zeus his milk. He'll sleep through anything for a while.");
    }
  }

  // ---------- Amalthea ----------
  function heroFieldNow() {
    const t = E.idx(E.hero.x, E.hero.y);
    if (t !== heroFieldAt) { heroField = E.distField(E.hero); heroFieldAt = t; }
    return heroField;
  }
  function moveToward(o, tg, speed, dt) {
    const dx = tg.x - o.x, dy = tg.y - o.y, d = Math.hypot(dx, dy); if (d < 1e-4) return 0;
    const mv = Math.min(d, speed * dt * E.groundPace(o)); o.x += dx / d * mv; o.y += dy / d * mv; return mv;
  }
  function trailPush(o) { const t = o.trail, last = t[t.length - 1]; if (!last || Math.hypot(last.x - o.x, last.y - o.y) > .06) { t.push({ x: o.x, y: o.y }); if (t.length > 300) t.shift(); } }
  function trailPoint(o, back) {
    const t = o.trail; let acc = 0;
    for (let i = t.length - 1; i > 0; i--) { const a = t[i], b = t[i - 1], s = Math.hypot(a.x - b.x, a.y - b.y); if (acc + s >= back) { const k = (back - acc) / s; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; } acc += s; }
    return t[0] || o;
  }
  const herd = () => E.goats.filter(g => g.st === "amal");
  // a goat standing on a boulder (or hopping) steps straight back down to where it climbed from
  function unperch(g) { const to = g.perch ? g.perch.from : g.hop ? g.hop.to : null; if (to) { g.x = to.x; g.y = to.y; } g.perch = null; g.hop = null; }
  function penSpot() {
    const pb = penBox(), n = E.goats.filter(o => o.st === "saved").length;
    return { x: pb.x + .45 + (n % 3) * .55, y: pb.y + .7 + ((n / 3) | 0) * .5 };
  }
  function sendHome(g, poof) {
    if (poof) E.puff(g.x, g.y);
    g.perch = null; g.hop = null; g.st = "saved"; g.spot = penSpot();
    if (poof) { g.x = g.spot.x; g.y = g.spot.y; E.puff(g.x, g.y); }
  }
  function stepAmal(dt) {
    if (!amal) return;
    const T = E.TUNE;
    amal.pauseT = Math.max(0, amal.pauseT - dt); amal.spillT = Math.max(0, amal.spillT - dt); amal.calmT = Math.max(0, amal.calmT - dt);
    if (amal.hornT > 0) {
      amal.hornT -= dt;
      // she comes to you along the paths, and stops a step short of you
      // (into the pen behind you, she walks right up to you)
      if (E.dist(amal, E.hero) > (E.tileAt(E.hero.x, E.hero.y) === "pen" ? .3 : 1.0)) { const f = heroFieldNow(), tg = E.downhill(amal, f, E.hero); moveToward(amal, tg, RULES.hornSpeed, dt); }
      // walked into the pen while baby Zeus sleeps: the whole herd trots in behind her (design)
      if (E.tileAt(amal.x, amal.y) === "pen" && zeus.st === "asleep") {
        const hs = herd();
        if (hs.length) { hs.forEach(g => sendHome(g, false)); E.pop(amal.x, amal.y - .4, `+${hs.length} home`); E.say(`Amalthea walked into the pen and ${hs.length} goat${hs.length === 1 ? "" : "s"} trotted in behind her.`); E.speak("home", hs[0]); }
      }
      if (amal.hornT <= 0) {   // the horn is done: if she's beside you, her herd is yours now (this build)
        amal.hornT = 0; amal.going = "home";
        const hs = herd();
        if (hs.length && E.dist(amal, E.hero) <= RULES.handRange) {
          for (const g of hs) { unperch(g); g.st = "follow"; g.amalGrace = RULES.handGrace; E.flock.push(g); }
          amal.calmT = RULES.handGrace; E.say(`Amalthea handed you ${hs.length} goat${hs.length === 1 ? "" : "s"}.`);
        }
      }
    } else if (amal.going === "home") {   // back to her own rooms after coming to you
      if (amalHome.has(E.idx(amal.x, amal.y)) && Math.abs(amal.x % 1 - .5) < .2 && Math.abs(amal.y % 1 - .5) < .2) {
        amal.going = null; amal.tx = Math.floor(amal.x); amal.ty = Math.floor(amal.y); amal.px = -1; amal.py = -1; E.pickStep(amal, amalHome);
      } else moveToward(amal, E.downhill(amal, homeField, { x: amal.sx + .5, y: amal.sy + .5 }), L.amalthea.speed, dt);
    } else if (amal.pauseT <= 0 && amal.spillT <= 0) {
      if (E.stroll(amal, L.amalthea.speed, dt, amalHome)) { if (++amal.steps % RULES.pauseEvery === 0) amal.pauseT = RULES.pauseSecs; }
    }
    trailPush(amal);
    // goats near her join her herd: idle goats, and your own herd too (design: "They follow Amalthea first and you second.")
    if (amal.hornT <= 0 && amal.calmT <= 0 && !scene) {
      for (const g of E.goats) {
        if (!(g.st === "idle" || g.st === "follow") || (g.amalGrace || 0) > 0 || (g.eatT || 0) > 0) continue;
        if (E.dist(g, amal) > RULES.joinRange || !E.canHear(g, amal) || E.safeTile(E.tileAt(g.x, g.y))) continue;
        const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
        g.st = "amal"; E.pop(g.x, g.y, "maa!");
        if (i >= 0) E.say("A goat left you for Amalthea. They follow her first. Pick up her horn and she'll bring them to you.");
      }
    }
    // shrines while she comes to you: her herd poofs too (this build)
    const ht = E.idx(E.hero.x, E.hero.y);
    if (ht !== heroTileWas) {
      heroTileWas = ht;
      if (E.grid[ht] === "shrine" && amal.hornT > 0) {
        const hs = herd().filter(g => E.dist(g, E.hero) <= RULES.hornShrine);
        if (hs.length) { E.usedShrines.add(ht); hs.forEach(g => sendHome(g, true)); E.pop(E.hero.x, E.hero.y - .4, `+${hs.length} home`); E.speak("shrine", hs[0]); }
      }
      // pick-ups: the horn and the milk
      const p = pickups.find(q => q.i === ht && q.full);
      if (p && p.kind === "horn" && amal.hornT <= 0) {
        if (RULES.hornRefill) p.full = false;
        amal.hornT = RULES.hornSecs; amal.going = null; amal.pauseT = 0;
        for (const g of herd()) unperch(g);
        E.speak("horn", amal); E.say("You picked up the horn of plenty. Amalthea is coming to you, with every goat near her.");
      } else if (p && p.kind === "milk" && !carrying) {
        p.full = false; carrying = true; E.pop(E.hero.x, E.hero.y - .6, "milk!");
        E.say("You're carrying milk. Walk it to baby Zeus's cave.");
      }
    }
    for (const g of E.goats) if (g.amalGrace > 0) g.amalGrace -= dt;
  }
  // a goat in Amalthea's herd: it walks behind her; while she stops it climbs a boulder beside it (design)
  function herdGoat(g, dt) {
    const T = E.TUNE;
    g.fear = Math.max(0, g.fear - T.calmRate * dt);
    if (g.hop) {   // hopping up onto a boulder, or back down
      g.hop.t += dt; const k = Math.min(1, g.hop.t / .3);
      g.x = g.hop.from.x + (g.hop.to.x - g.hop.from.x) * k; g.y = g.hop.from.y + (g.hop.to.y - g.hop.from.y) * k - Math.sin(k * Math.PI) * .35;
      if (k >= 1) { g.y = g.hop.to.y; g.hop = null; }
      return;
    }
    const still = amal.pauseT > 0 || amal.spillT > 0 || (amal.eatT || 0) > 0;
    if (still && !g.perch && amal.hornT <= 0) {
      const cx = Math.floor(g.x), cy = Math.floor(g.y);
      for (const [dx, dy] of N4) { const n = (cy + dy) * E.W + cx + dx; const w = wallArt[n];
        if (w && w.kind === "column" && !(E.push && E.push.has(n))) { g.perch = { x: cx + dx + .5, y: cy + dy + .5, from: { x: g.x, y: g.y } }; g.hop = { from: { x: g.x, y: g.y }, to: { x: g.perch.x, y: g.perch.y - .15 }, t: 0 }; E.pop(g.x, g.y, "climb!"); break; } }
      if (g.perch) return;
    }
    if (g.perch) {
      if (still && amal.hornT <= 0) return;
      const back = g.perch.from; g.perch = null; g.hop = { from: { x: g.x, y: g.y }, to: back, t: 0 }; return;
    }
    const idx = herd().indexOf(g), tg = trailPoint(amal, (idx + 1) * T.followGap + .3), dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy);
    if (d > .01) { const mv = Math.min(d, T.goatSpeed * .6 * dt * E.groundPace(g) * Math.min(1, d * 2)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
    if (E.dist(g, amal) > 5) { g.st = "idle"; E.pop(g.x, g.y, "baa?"); }   // left far behind (a fence, a pushed wall): it waits where it is
  }

  return {
    RULES,
    letters: { h: "floor", k: "floor", E: "floor", M: "wall" },
    pushPlain: "EM",
    next: { href: "../nike-v2/", name: "Nike" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(40,22,60,.42)",
    phases: Lv => [
      { id: "nap", label: "Naptime", secs: Lv.nap, bar: "#33305a", pill: "#1f1c3d", flash: "190,170,255" },
      { id: "feast", label: "Feast", secs: Lv.feast, bar: "#7a4a14", pill: "#4d2c08", flash: "255,190,80" }
    ],
    parse(c, x, y) {
      if (c === "E") amal = { x: x + .5, y: y + .5, sx: x, sy: y, tx: x, ty: y, px: -1, py: -1, hornT: 0, pauseT: 0, spillT: 0, calmT: 0, steps: 0, going: null, trail: [], eatT: 0 };
      if (c === "M") cave = { x: x + .5, y: y + .5 };
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; carrying = false; heroTileWas = -1; feastSeen = false; heroFieldAt = -1;
      pickWalls();
      zeus = cave ? { st: "asleep", t: 0, settleT: 0, quietT: 0, why: "" } : null;
      if (amal) { amal.trail = []; amalHome = E.homeAround(amal, L.amalthea.range); E.pickStep(amal, amalHome); homeField = E.distField({ x: amal.sx + .5, y: amal.sy + .5 }); }
      for (const g of E.goats) { g.eatT = 0; g.amalGrace = 0; g.perch = null; g.hop = null; }
    },
    pushBodies: () => amal ? [{ x: amal.x, y: amal.y, r: .3 }] : [],
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !pickups.some(p => p.i === i && p.full),
    mapChanged,
    god: () => amal,
    afterOpen() {
      if (amal) { amal.px = -1; amal.py = -1; amal.trail = []; E.pickStep(amal, amalHome); }
      for (const g of E.goats) { g.eatT = 0; g.amalGrace = 0; }
    },

    // ---------- the halves: naptime, then feast (design page A, "The feast cycle") ----------
    phaseEnd(id) {
      if (id === "nap" && amal) { scene = { t: 0, first: !feastSeen }; feastSeen = true; amal.spillT = RULES.feastScene; if (zeus && zeus.st === "fuss") zeus.st = "asleep"; return true; }
      return false;
    },
    phaseStart(id) {
      if (id === "feast") {   // food in every lane: every goat stops to eat, then follows you with its mouth full
        if (RULES.hornRefill) for (const p of pickups) if (p.kind === "horn") p.full = true;
        if (zeus && zeus.st !== "asleep") { zeus.st = "asleep"; zeus.t = 0; }
        let n = 0;
        for (const g of E.goats) {
          if (!(g.st === "idle" || g.st === "amal" || g.st === "scatter") || E.tileAt(g.x, g.y) === "pen") continue;
          unperch(g); g.eatT = RULES.eatSecs; g.wasSt = g.st === "amal" ? "amal" : "idle"; n++;
        }
        if (amal) amal.eatT = RULES.eatSecs;
        E.speak("feast", null);
        E.say(n ? `Feast! The horn of plenty tipped over. ${n} goat${n === 1 ? " is" : "s are"} eating. Baby Zeus can't wake up now.` : "Feast! The horn of plenty tipped over. Baby Zeus can't wake up now.");
      } else {
        for (const g of E.goats) if (g.st === "come") g.st = "idle";
        E.speak("yawn", amal);
        E.say("The food is gone and baby Zeus is sleepy again. Tiptoe.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) {
      const t0 = scene.t; scene.t += dt;
      if (t0 < 1.0 && scene.t >= 1.0) { E.popBig(amal.x + .3, amal.y - .4, "Dinner!"); if (scene.first) E.speak("dinner", amal); }
      if (scene.t > RULES.feastScene) { scene = null; amal.spillT = 0; E.nextPhase(); }
    },
    focus: () => scene && amal ? amal : null,
    barNow: () => scene ? "Feast now" : "",
    calm: () => feasting(),   // feast: "Push walls and run as much as you like." Nothing scares the goats while they eat

    // ---------- every frame of play ----------
    step(dt) {
      if (amal) amal.eatT = Math.max(0, (amal.eatT || 0) - dt);
      stepAmal(dt);
      stepZeus(dt);
      if (E.flock.length && E.hero.x > E.W - 8) E.speak("hill", E.flock[0]);   // near the far end, with a goat following you
    },
    goat(g, dt) {
      if (g.st === "fainted") { unperch(g); return false; }
      if ((g.eatT || 0) > 0) {   // eating the feast: it stands and eats
        g.eatT -= dt; g.fear = 0;
        if (g.eatT <= 0) {
          g.eatT = 0;
          if (g.wasSt === "amal" && amal) g.st = "amal";
          else if (feasting() && E.dist(g, E.hero) < RULES.feastCall && E.canHear(g, E.hero)) { g.st = "come"; E.pop(g.x, g.y, "nom!"); }
          else g.st = "idle";
        }
        return true;
      }
      if (g.st === "amal") { herdGoat(g, dt); return true; }
      if (g.st === "come") {   // full of feast, it trots to you and joins your herd
        const f = heroFieldNow(), tg = E.downhill(g, f, E.hero), dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy) || 1;
        const mv = Math.min(d, E.TUNE.lureSpeed * dt * E.groundPace(g)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx);
        if (E.dist(g, E.hero) < E.TUNE.pickup && E.hero.lift < .5) { g.st = "follow"; E.flock.push(g); E.pop(g.x, g.y, "baa"); }
        return true;
      }
      return false;
    },
    // the one stop: the first time the baby fusses (design: "The one stop: the first time the baby fusses.")
    meet() {
      if (met || !zeus || zeus.st !== "fuss") return null;
      met = true; return { first: "cry", at: cave, rule: "rule" };
    },
    goatArt: (g, key) => (g.eatT || 0) > 0 || g.perch ? "goatIdle" : null,
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? amal : null,
      food: () => amal ? { x: amal.x + .7, y: amal.y + .2 } : null,
      scent: "rgba(214,110,40,.55)",
      drawFood(f) { fruitPile(f.x, f.y, 1); }   // fruit, drawn in code (AI assumption: the design says what they smell is fruit)
    },
    endCard({ saved, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goats/goat-faint.png",
        text: all ? "The baby slept through it. Mostly." : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Amalthea: "Soft and kind, almost a whisper. A low warm note on each word." Baby Zeus: "Tiny, then very, very big."
    // (design page D). AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "warm") {
        const f = [196, 220, 247, 220][n % 4]; o.type = "sine"; o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.12, t0 + .06); g.gain.exponentialRampToValueAtTime(.0001, t0 + .42); o.start(t0); o.stop(t0 + .45);
        return true;
      }
      if (kind === "baby") {
        const big = Math.min(1, n / 2), f = 620 - big * 180; o.type = "triangle"; o.frequency.setValueAtTime(f, t0); o.frequency.linearRampToValueAtTime(f * 1.25, t0 + .12); o.frequency.linearRampToValueAtTime(f * .8, t0 + .3);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.05 + big * .17, t0 + .03); g.gain.exponentialRampToValueAtTime(.0001, t0 + .34); o.start(t0); o.stop(t0 + .36);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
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
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px + T * .02, py + T * .02, T * .96, T * .96); }
        else if (w.kind === "cave") E.drawFit(E.art(A.cave), px - T * .04, py - T * .04, T * 1.08, T * 1.08);
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#4e6a32"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      drawKit();
      // the feast: food in every lane (drawn in code until there is a picture; AI assumption)
      if (feasting() || scene) {
        const k = scene ? Math.min(1, scene.t / RULES.feastScene) : 1;
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
          const i = y * W + x, t = E.grid[i]; if (!(t === "floor" || t === "mud") || push.has(i) || (E.tileHash(x, y) % 3)) continue;
          if (scene && (E.tileHash(x, y) % 97) / 97 > k) continue;
          fruitPile(x + .3 + (E.tileHash(x, y) % 5) * .1, y + .62, .55);
        }
      }
      // the pick-ups: the horn of plenty and pails of milk (the design's sketches)
      for (const p of pickups) {
        if (!p.full) continue;
        const bob = Math.sin(E.time * 3 + p.x) * T * .04;
        E.drawFeet(E.sprite(p.kind), p.x * T, (p.y + .38) * T + bob, T * .86, false);
      }
      // baby Zeus's ring: where running wakes him (naptime only)
      if (cave && !feasting() && !scene) {
        ctx.save(); const calm = zeus.settleT > 0 || zeus.quietT > 0;
        ctx.strokeStyle = calm ? "rgba(107,63,160,.3)" : "rgba(194,65,12,.75)"; ctx.fillStyle = calm ? "rgba(107,63,160,.04)" : "rgba(194,65,12,.07)";
        ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .2, T * .15]); ctx.lineDashOffset = -E.time * T * .2;
        ctx.beginPath(); ctx.arc(cave.x * T, cave.y * T, RULES.runWake * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    },
    drawables() {
      const out = [];
      if (amal) out.push({ y: amal.y, d: drawAmal });
      if (cave) out.push({ y: cave.y + .45, d: drawZeus });
      if (carrying) out.push({ y: E.hero.y + .02, d: () => E.drawFeet(E.sprite("milk"), (E.hero.x + .32) * E.T, (E.hero.y - .25) * E.T, E.T * .55, false) });
      return out;
    },
    drawOver() {   // the thunder: a flash over the mountain while he cries
      if (!zeus || zeus.st !== "cry") return;
      const { ctx, T, W, H } = E, k = zeus.t / RULES.crySecs;
      ctx.save(); ctx.fillStyle = `rgba(235,235,255,${.35 * k * (Math.sin(E.time * 40) > 0 ? 1 : .4)})`; ctx.fillRect(0, 0, W * T, H * T); ctx.restore();
    },
    // the autopilot check (/home/user/scripts/forkbot2.js): a goat set on a shrine to check it is taken from Amalthea first
    bot: { prep(g) { if (amal) amal.calmT = 99; g.amalGrace = 99; } },
    peek: () => ({ amal: amal && { x: amal.x, y: amal.y, hornT: amal.hornT, pauseT: amal.pauseT, going: amal.going, herd: E ? herd().length : 0 },
      zeus: zeus && { ...zeus }, cave, carrying, scene: scene && { ...scene }, feast: E && feasting(), met, rules: RULES,
      pickups: pickups.map(p => ({ kind: p.kind, x: p.x, y: p.y, full: p.full })), pushPic: [...pushPic], actors: { amal },
      wake: why => wake(why || "Test") })
  };

  function fruitPile(x, y, s) {   // a fig and an apple (drawn in code: no picture of the feast's food yet)
    const { ctx, T } = E, r = T * .12 * s;
    ctx.save(); ctx.lineWidth = Math.max(1, T / 40) * s; ctx.strokeStyle = "#0b0805";
    ctx.fillStyle = "#7a2f6b"; ctx.beginPath(); ctx.ellipse(x * T - r * .9, y * T, r, r * 1.15, -.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#d8402a"; ctx.beginPath(); ctx.arc(x * T + r * .8, y * T + r * .2, r * 1.05, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#3b6b2a"; ctx.beginPath(); ctx.moveTo(x * T + r * .8, y * T - r * .8); ctx.lineTo(x * T + r * 1.1, y * T - r * 1.5); ctx.stroke();
    ctx.restore();
  }
  function drawKit() {   // the pen, shrines, ropes and the three slides (the engine's drawKit draws one sign for every slide)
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
  function drawAmal() {   // the design's sketch of Amalthea (a round token with her name) until Kelly draws her
    const { ctx, T } = E, x = amal.x * T, foot = amal.y * T + T * .42;
    const moving = Math.hypot(amal.x - (amal.lx ?? amal.x), amal.y - (amal.ly ?? amal.y)) > .0005, flip = amal.x < (amal.lx ?? amal.x) - .0005;
    amal.lx = amal.x; amal.ly = amal.y;
    if (amal.hornT > 0) {   // coming to you: a gold glow and the seconds left
      ctx.save(); ctx.fillStyle = "rgba(242,194,48,.28)"; ctx.beginPath(); ctx.arc(x, foot - T * .6, T * .82, 0, 7); ctx.fill(); ctx.restore();
    }
    E.shadow(x, foot - T * .04, T * .4);
    const bob = moving && E.state === "play" ? Math.abs(Math.sin(E.time * 4)) * T * .04 : 0, spill = amal.spillT > 0 || scene;
    E.drawFeet(E.sprite("amalthea"), x, foot - bob, T * 1.3 * (spill ? 1.08 : 1), flip && !spill);
    if (spill) E.drawFeet(E.sprite("horn"), x + T * .55, foot - T * .1, T * .7, true);
  }
  function drawZeus() {   // baby Zeus in his cave: the design's sketch, small, over the cave cradle
    const { ctx, T } = E, x = cave.x * T, top = cave.y * T - T * .28, st = zeus.st;
    const shake = st === "fuss" ? Math.sin(E.time * 30) * T * .04 : st === "cry" ? Math.sin(E.time * 50) * T * .07 : 0;
    E.drawFeet(E.sprite("zeus"), x + shake, top + T * .2, T * (st === "cry" ? .78 : .6), false);
    ctx.save(); ctx.textAlign = "center"; ctx.font = `800 ${T * .3}px Inter, system-ui, sans-serif`; ctx.lineWidth = T * .06; ctx.strokeStyle = "#0b0805";
    if (st === "asleep") { ctx.fillStyle = zeus.settleT > 0 ? "#cdb9f0" : "#fbf6e6"; const z = (E.time * .8) % 1; ctx.globalAlpha = 1 - z; ctx.strokeText("z", x + T * .3, top - T * .3 - z * T * .3); ctx.fillText("z", x + T * .3, top - T * .3 - z * T * .3); }
    if (st === "fuss") { ctx.fillStyle = "#f2c230"; ctx.strokeText("!", x + T * .35, top - T * .3); ctx.fillText("!", x + T * .35, top - T * .3); }
    if (st === "cry") {   // a tiny lightning bolt (drawn in code)
      ctx.fillStyle = "#f2c230"; ctx.lineWidth = Math.max(1.5, T / 30); const bx = x + T * .45, by = top - T * .55;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - T * .14, by + T * .28); ctx.lineTo(bx - T * .02, by + T * .28); ctx.lineTo(bx - T * .1, by + T * .52); ctx.lineTo(bx + T * .12, by + T * .2); ctx.lineTo(bx, by + T * .2); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
})();
