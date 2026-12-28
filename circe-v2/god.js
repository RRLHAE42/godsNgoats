// ============================================================
//  CIRCE, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Circe is she/her;
//  her lion is he/him (the design's wording).
//  Built from Figma "Greece", pages "Circe · Maze, version 2" (A to E, marked READY TO BUILD) and "Circe · Pieces".
//  Kelly's rules:
//   - Dec 28: "Yes, keep the spell" (to "Does Circe's spell on a clock work for you?", 25 seconds, everyone turns into goats).
//     The design: "35 seconds quiet, then 25 seconds where everybody is a goat, round and round." "While it lasts you and the
//     lion are goats, honey is toffee, and new cakes grow." "When it wears off, everybody pops back. Goats within 2 squares of
//     the lion faint." (Picked by Kelly; the lengths are an AI assumption.)
//   - Dec 28: "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." The lion
//     never blocks, pushes or bounces the shepherd; he only makes goats faint. The spell is Circe's deliberate effect on the
//     shepherd, so it stays.
//   - Dec 28: "Just use my placeholder goat, the one from the original Persephone level, anywhere where I haven't defined a god
//     specific goat." (Persephone's goat stands in for the design's Nubian goats.)
//   - Every level: goats you bring to a shrine poof into the pen; a long herd drops goats; the score is just a count.
//  The design's (AI assumptions, not said yes to yet), built as written:
//   - a honey cake turns you into a goat for 8 s (a ring around you counts down); a new cake grows after 15, 20 or 25 s;
//   - on four feet you fit through goat gaps and nobody drops off your herd; you can't push walls or hop fences, and a scare
//     makes you faint for 3 s too; time runs out in a gap and you pop out on the far side first, then change back;
//   - step on a shrine as a goat and you land in the pen along with the herd, and walk out again;
//   - moly turns you back at once; on two feet it waits in your pocket, one at a time;
//   - the lion: tame, loves visitors, never hurts anyone. He bounds over to say hello and every goat inside his ring (1.6
//     squares) faints. Stand still and let him lick you for 2 s: he rolls over and naps (12, 10, 8 s). He can't fit through a
//     goat gap. Goats yell when more than half scared; he hears a yell from 8 squares and comes running;
//   - Circe walks around inside her house at half your speed and never chases anyone;
//   - the one stop is the first time you meet the lion; you can't lose a goat for good here (the cost of a mistake is time).
//  AI assumptions of this build (not in the design): the lion notices you from 4 squares; he strolls 3 steps around where he
//   starts at half his running speed; after a nap he walks home and won't notice anyone for 3 s; he gives up on you after 4 s
//   if he can't reach you (in her house, in the pen); a pocket moly is eaten when, as a goat, you lean into a fence or a wall
//   that slides for 0.4 s (things only two feet can do; there is no button); a moly regrows after 20 s; the "scare" that makes
//   a goat-you faint is a thud into a wall (running near the herd scares the herd, not you); the spell's scene is 2.8 s the first
//   time and 1.6 s after; goats in a gap when you change back pop out on your side; the design's "one goat at a time" through
//   a gap is not built (they go through as they follow you); you as a goat are Persephone's goat with a shepherd's hat drawn
//   in code (no sketch of "You, as a goat" yet).
// ============================================================
window.GOD = (() => {
  // ---------- the rule numbers, easy to change (index 0 Easy, 1 Medium, 2 Hard) ----------
  const RULES = {
    QUIET_SECS: 35,          // the quiet half of the clock (design, AI assumption)
    SPELL_SECS: 25,          // Circe's spell: everyone is a goat (Kelly: "Yes, keep the spell"; the seconds are an AI assumption)
    CAKE_GOAT_SECS: 8,       // a honey cake makes you a goat for this long (design)
    CAKE_REGROW: [15, 20, 25], // a new cake grows after (design)
    MOLY_REGROW: 20,         // AI assumption of this build
    MOLY_LEAN: 0.4,          // lean this long into a fence or a sliding wall, as a goat, to eat a pocket moly (AI assumption)
    HERO_FAINT_SECS: 3,      // a goat-you faints this long from a thud (design: "a scare makes you faint for 3 seconds too")
    TOFFEE_PACE: "ice",      // the terrain kind spilled honey becomes in the spell: 1.5 times as fast (design)
    LION_SPEED: [2.0, 2.4, 2.8], // squares a second when he bounds over (design)
    LION_NAP: [12, 10, 8],   // seconds he naps after licking you (design)
    LION_RING: 1.6,          // goats inside it faint while he says hello (design: "there is always a way past")
    LION_LICK: 2,            // stand still this long next to him (design)
    LION_ROLL: 0.7,          // the roll over before the nap (AI assumption)
    LION_NOTICE: 4,          // he sees you from this far (AI assumption)
    LION_HEAR_YELL: 8,       // he hears a yell from this far (design)
    LION_RANGE: 3,           // steps he strolls around where he starts (AI assumption)
    LION_GIVE_UP: 4,         // seconds before he gives up on someone he can't reach (AI assumption)
    YELL_FEAR: 50,           // a goat yells when more than half scared (design)
    WAKE_RING: 2,            // when the spell wears off, goats this near the lion faint (design)
    CIRCE_SPEED: 1.5,        // half your walking speed (design)
    CIRCE_RANGE: 6,          // steps she walks around her house (AI assumption)
    SCENE_FIRST: 2.8, SCENE_LATER: 1.6   // the spell's scene, seconds (AI assumption)
  };

  let E = null, L = null, lv = 0, circe = null, lion = null, circeHome = new Set(), lionHome = new Set();
  let wallArt = [], pushPic = new Map(), cakes = [], moly = null, pocket = false, goatT = 0, molyBack = false, heroFaint = 0, faintAt = null;
  let scene = null, spellSeen = false, met = false, stood = false, lean = 0, lastShake = 0, heroWasGoat = false, outside = -1, said = -9;
  let penBox = null, ownShake = false, shrineAt = -1, lionHomeNow = null;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const spellOn = () => !!E && E.phaseId === "spell";
  const heroGoat = () => !!E && ((spellOn() && !molyBack) || goatT > 0);
  const live = g => g.st !== "dead" && g.st !== "saved";
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const SHEP = ["shepWalk", "shepBack", "shepStand"], shepFrames = {};

  // ---------- the shepherd's picture: hidden while you are a goat (drawn here instead, with a hat) ----------
  function showShep(on) {
    for (const k of SHEP) { if (!shepFrames[k]) shepFrames[k] = ASSETS.sprites[k].frames; ASSETS.sprites[k].frames = on ? shepFrames[k] : ["art/clean/none.png"]; }
  }

  // ---------- which of Kelly's pictures stands on each wall square (design page A) ----------
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.quiet.walls;
    wallArt = []; pushPic = new Map(); cakes = []; moly = null;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x, edge = y === 0 || y === H - 1 || x === 0 || x === W - 1;
      if (c === "X") wallArt[i] = A.x[pick(A.x.length, x, y)];
      else if (c === "#") wallArt[i] = edge ? A.edge[0] : A.inside[0];
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "c") cakes.push({ i, x: x + .5, y: y + .5, on: true, t: 0 });
      else if (c === "y") moly = { i, x: x + .5, y: y + .5, on: true, t: 0 };
    }
  }
  function mapChanged() {   // a slide keeps its picture when it moves (the engine moves one at a time)
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
  }
  function findPen() {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === "P") { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
    return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  // ---------- getting out of a square you no longer fit (a goat gap on two feet, a fence on four) ----------
  function overlaps(o, r, blocks) {
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (blocks(E.tileAt(o.x + sx * r, o.y + sy * r))) return true;
    return false;
  }
  // move o to the nearest open square; among the nearest, the one farthest from `away` or nearest to `toward`
  function unstick(o, r, blocks, away, toward) {
    if (!overlaps(o, r, blocks)) return false;
    const W = E.W, cx = Math.floor(o.x), cy = Math.floor(o.y);
    if (!blocks(E.tileAt(cx + .5, cy + .5)) && !(E.push && E.push.has(cy * W + cx))) { o.x = cx + .5; o.y = cy + .5; return true; }
    const s0 = cy * W + cx, dep = new Map([[s0, 0]]), q = [s0], cand = []; let best = 1e9;
    for (let k = 0; k < q.length; k++) {
      const c = q[k], d = dep.get(c); if (d > best) break;
      const x = c % W, y = (c / W) | 0;
      if (c !== s0 && !blocks(E.grid[c]) && !(E.push && E.push.has(c))) { cand.push(c); best = d; continue; }
      for (const [dx, dy] of N4) { const n = (y + dy) * W + x + dx; if (x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < E.H && !dep.has(n)) { dep.set(n, d + 1); q.push(n); } }
    }
    if (!cand.length) return false;
    const score = c => { const x = c % W + .5, y = ((c / W) | 0) + .5;
      return away ? -Math.hypot(x - away.x, y - away.y) : toward ? Math.hypot(x - toward.x, y - toward.y) : 0; };
    cand.sort((a, b) => score(a) - score(b));
    o.x = cand[0] % W + .5; o.y = ((cand[0] / W) | 0) + .5;
    if ("vx" in o) { o.vx = 0; o.vy = 0; }
    return true;
  }
  // after you change (two feet <-> four), nobody is left standing inside something they no longer fit
  function settle() {
    const h = E.hero, from = outside >= 0 ? { x: outside % E.W + .5, y: ((outside / E.W) | 0) + .5 } : null;
    if (unstick(h, E.TUNE.heroR, t => E.heroBlocks(t), from)) E.pop(h.x, h.y, "pop!");
    for (const g of E.goats) if (live(g) && g.st !== "shrine") unstick(g, E.TUNE.goatR, t => E.goatBlocks(t), null, h);
  }
  function becomeGoat(why) {
    showShep(false); heroWasGoat = true; settle();
    E.puff(E.hero.x, E.hero.y - .3, 8, 1.4);
    if (why) E.say(why);
  }
  function becomeShepherd(why) {
    showShep(true); heroWasGoat = false; heroFaint = 0; settle();
    E.puff(E.hero.x, E.hero.y - .3, 8, 1.4);
    if (why) E.say(why);
  }
  function syncShape() {   // call after anything that may change heroGoat()
    const now = heroGoat();
    if (now && !heroWasGoat) becomeGoat();
    else if (!now && heroWasGoat) becomeShepherd();
  }

  // ---------- the lion ----------
  // a walk along paths (floor or honey; never a goat gap, fence, shrine or the pen) toward a spot
  function lionPath(to) {
    const W = E.W, s0 = E.idx(lion.x, lion.y), prev = new Map([[s0, -1]]), q = [s0]; let best = s0, bd = Math.hypot(lion.x - to.x, lion.y - to.y);
    for (let k = 0; k < q.length && k < 2000; k++) {
      const c = q[k], x = c % W, y = (c / W) | 0, d = Math.hypot(x + .5 - to.x, y + .5 - to.y);
      if (d < bd) { bd = d; best = c; }
      for (const [dx, dy] of N4) { const n = (y + dy) * W + x + dx; if (!prev.has(n) && E.walks(E.tileAt(x + dx, y + dy))) { prev.set(n, c); q.push(n); } }
    }
    const path = []; for (let c = best; c !== -1 && c !== s0; c = prev.get(c)) path.unshift({ x: c % W + .5, y: ((c / W) | 0) + .5 });
    return { path, gap: bd };
  }
  function lionMove(dt, speed) {
    const p = lion.path && lion.path[0]; if (!p) return false;
    const dx = p.x - lion.x, dy = p.y - lion.y, d = Math.hypot(dx, dy), mv = speed * dt * E.groundPace(lion);
    if (Math.abs(dx) > .02) lion.face = Math.sign(dx);
    if (d <= mv) { lion.x = p.x; lion.y = p.y; lion.path.shift(); } else { lion.x += dx / d * mv; lion.y += dy / d * mv; }
    return true;
  }
  const lionAwake = () => lion && !lion.goat && (lion.st === "come" || lion.st === "hello" || lion.st === "lick");
  function lionCome(why) {
    if (!lion || lion.goat || lion.st !== "stroll" || lion.calm > 0) return;
    lion.st = "come"; lion.t = 0; lion.repath = 0; lion.stuck = 0;
    E.pop(lion.x, lion.y, why || "hi!");
  }
  function stepLion(dt) {
    const h = E.hero, spd = RULES.LION_SPEED[lv];
    lion.calm = Math.max(0, (lion.calm || 0) - dt); lion.bob += dt;
    if (lion.goat) { E.stroll(lion, spd * .35, dt, lionHomeNow || lionHome); return; }   // the spell: a harmless goat, strolling
    if (lion.st === "stroll") {
      E.stroll(lion, spd * .5, dt, lionHome);
      if (lion.calm <= 0 && E.dist(lion, h) < RULES.LION_NOTICE && E.canHear(lion, h) && E.tileAt(h.x, h.y) !== "pen") lionCome();
      return;
    }
    if (lion.st === "nap") { if ((lion.t -= dt) <= 0) { lion.st = "home"; lion.calm = 3; lion.path = lionPath(lion.home).path; E.pop(lion.x, lion.y, "yawn"); } return; }
    if (lion.st === "roll") { if ((lion.t -= dt) <= 0) { lion.st = "nap"; lion.t = RULES.LION_NAP[lv]; E.pop(lion.x, lion.y, "zzz"); } return; }
    if (lion.st === "home") {
      if (!lionMove(dt, spd * .5)) { lion.st = "stroll"; lion.tx = Math.floor(lion.x); lion.ty = Math.floor(lion.y); lion.px = -1; lion.py = -1; E.pickStep(lion, lionHome); }
      return;
    }
    // come, hello, lick: he is with you (or on his way), and goats inside his ring faint
    const d = E.dist(lion, h);
    if (lion.st === "come") {
      if ((lion.repath -= dt) <= 0) { lion.repath = .3; const r = lionPath(h); lion.path = r.path; lion.far = r.gap; }
      lionMove(dt, spd);
      if (d < 1.0) { lion.st = "hello"; lion.lick = 0; if (!stood && met) { stood = true; E.speak("stand", null); } }
      else if (lion.far > 1.5 || d > 10) { if ((lion.stuck += dt) > RULES.LION_GIVE_UP) { lion.st = "home"; lion.calm = 2; lion.path = lionPath(lion.home).path; } }
      else lion.stuck = 0;
    } else {   // hello / lick: stay beside you, wagging; stand still and he licks you
      const want = { x: h.x + (lion.x >= h.x ? .55 : -.55), y: h.y };
      const dx = want.x - lion.x, dy = want.y - lion.y, dd = Math.hypot(dx, dy);
      if (dd > .05 && E.walks(E.tileAt(want.x, want.y))) { const mv = Math.min(dd, spd * dt); lion.x += dx / dd * mv; lion.y += dy / dd * mv; }
      if (Math.abs(h.x - lion.x) > .05) lion.face = Math.sign(h.x - lion.x);
      if (d > 1.8) { lion.st = "come"; lion.repath = 0; lion.lick = 0; }
      else if (Math.hypot(h.vx, h.vy) < .3 && heroFaint <= 0) {
        lion.st = "lick"; lion.lick += dt;
        if ((lion.lickPop = (lion.lickPop || 0) - dt) <= 0) { lion.lickPop = .55; E.pop(h.x, h.y - .2, "lick!"); }
        if (lion.lick >= RULES.LION_LICK) { lion.st = "roll"; lion.t = RULES.LION_ROLL; E.say(`The lion rolled over for a nap. Walk your goats past him now.`); }
      } else { lion.st = "hello"; lion.lick = Math.max(0, lion.lick - dt * 2); }
    }
    if (lionAwake()) for (const g of E.goats) {
      if (!(g.st === "follow" || g.st === "idle" || g.st === "scatter") || E.tileAt(g.x, g.y) === "pen" || E.dist(g, lion) > RULES.LION_RING) continue;
      E.faint(g, E.TUNE.faintTime, true);
      if (E.time - said > 2.5) { said = E.time; E.say("The lion said hello and your goats fainted. Stand still and let him lick you, and he'll nap."); }
    }
  }

  return {
    letters: { G: "gap", c: "floor", y: "floor", E: "floor", M: "floor" },
    next: { href: "../phanes-v2/", name: "Phanes" },
    RULES,
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(60,24,80,.40)",
    phases: () => [
      { id: "quiet", label: "Quiet", secs: RULES.QUIET_SECS, bar: "#1d3b18", pill: "#0f240c", flash: "255,214,90" },
      { id: "spell", label: "Spell", secs: RULES.SPELL_SECS, bar: "#4a2a66", pill: "#2e1742", flash: "190,120,255" }
    ],
    kindOf(t) {
      if (t === "gap") return heroGoat() ? "path" : "wall";   // you fit only as a goat; goats go through behind you then
      if (t === "fence") return heroGoat() ? "wall" : "fence";   // no hopping fences on four feet
      if (t === "mud") return spellOn() ? RULES.TOFFEE_PACE : "mud";   // spilled honey sets into toffee
      return t;
    },
    parse(c, x, y) {
      if (c === "E") circe = { x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1 };
      if (c === "M") lion = { x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, home: { x: x + .5, y: y + .5 }, st: "stroll", face: -1, bob: 0, goat: false, calm: 0 };
    },
    init(e) {
      E = e; L = E.L; lv = Math.max(0, LEVELS.indexOf(L));
      scene = null; spellSeen = false; met = false; stood = false; pocket = false; goatT = 0; molyBack = false; heroFaint = 0; lean = 0;
      lastShake = 0; outside = -1; said = -9; shrineAt = -1; lionHomeNow = null; heroWasGoat = false; showShep(true);
      E.TUNE.loseTrail = 3.4;
      penBox = findPen(); pickWalls();
      if (circe) { circeHome = E.homeAround(circe, RULES.CIRCE_RANGE); E.pickStep(circe, circeHome); }
      if (lion) { lionHome = E.homeAround(lion, RULES.LION_RANGE); E.pickStep(lion, lionHome); }
      E.art("art/clean/none.png");
      // four feet can't push: the shared pushable walls only feel you lean while you are on two feet. As a goat, leaning
      // into a sliding wall (or a fence) eats a moly from your pocket (AI assumption).
      const P = E.push, press = P.press.bind(P);
      P.press = (dt, ix, iy) => {
        if (!heroGoat()) { lean = 0; return press(dt, ix, iy); }
        press(dt, 0, 0);
        if (!pocket) return;
        const h = E.hero, ax = Math.abs(ix), ay = Math.abs(iy); let dx = 0, dy = 0;
        if (ax >= .3 && ax >= ay * 1.5) dx = Math.sign(ix); else if (ay >= .3 && ay >= ax * 1.5) dy = Math.sign(iy);
        const tx = Math.floor(h.x) + dx, ty = Math.floor(h.y) + dy, i = ty * E.W + tx, k = E.grid[i];
        const face = dx > 0 ? tx - (h.x + E.TUNE.heroR) : dx < 0 ? (h.x - E.TUNE.heroR) - (tx + 1) : dy > 0 ? ty - (h.y + E.TUNE.heroR) : (h.y - E.TUNE.heroR) - (ty + 1);
        if ((dx || dy) && (k === "fence" || P.has(i)) && face < .12) { lean += dt; if (lean >= RULES.MOLY_LEAN) eatMoly(true); }
        else lean = 0;
      };
    },
    pushBodies: () => [circe, lion].filter(Boolean).map(o => ({ x: o.x, y: o.y, r: .3 })),
    mapChanged,
    god: () => circe,
    afterOpen() {
      if (circe) { circe.px = -1; circe.py = -1; E.pickStep(circe, circeHome); }
      if (lion) { lion.px = -1; lion.py = -1; E.pickStep(lion, lionHome); }
    },

    // ---------- the halves: quiet, then Circe's spell (design page A, "The spell cycle") ----------
    phaseEnd(id) {
      if (id === "quiet" && circe) { scene = { t: 0, first: !spellSeen }; spellSeen = true; E.speak("spell", circe); return true; }
      return false;
    },
    phaseStart(id) {
      if (id === "spell") {   // you and the lion are goats, honey is toffee, new cakes grow
        goatT = 0; molyBack = false; heroFaint = 0;
        for (const c of cakes) { c.on = true; c.t = 0; }
        if (lion) { lion.goat = true; lion.st = "stroll"; lion.path = null; lion.tx = Math.floor(lion.x); lion.ty = Math.floor(lion.y); lion.px = -1; lion.py = -1; lionHomeNow = E.homeAround(lion, RULES.LION_RANGE); E.pickStep(lion, lionHomeNow); E.puff(lion.x, lion.y - .3, 8, 1.4); }
        syncShape();
        E.speak("spelltime", null);
        E.say("Spell time! You're a goat: goat gaps let you through and nobody drops off your herd. No hopping fences or pushing walls.");
      } else {   // it wears off: everybody pops back; goats near the lion faint
        molyBack = false;
        if (lion) {
          lion.goat = false; lion.st = "home"; lion.calm = 1.5; lion.path = lionPath(lion.home).path; lionHomeNow = null; E.puff(lion.x, lion.y - .3, 10, 1.6); E.pop(lion.x, lion.y, "ROAR... hi!");
          let n = 0;
          for (const g of E.goats) if (live(g) && g.st !== "shrine" && g.st !== "fainted" && E.tileAt(g.x, g.y) !== "pen" && E.dist(g, lion) <= RULES.WAKE_RING) { E.faint(g, E.TUNE.faintTime, true); n++; }
          if (n) { ownShake = true; E.shake = .3; }
        }
        syncShape();
        E.speak("back", circe);
        E.say("The spell wore off. You're back on two feet.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) {
      scene.t += dt;
      if (scene.t > (scene.first ? RULES.SCENE_FIRST : RULES.SCENE_LATER)) { scene = null; E.nextPhase(); }
    },
    focus: () => scene ? circe : null,
    barNow: () => scene ? "Spell now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      const h = E.hero, W = E.W;
      E.TUNE.loseTrail = heroGoat() ? 999 : 3.4;   // on four feet nobody drops off your herd (design)
      // a goat-you faints from a thud into a wall (the engine shakes the view for a thud)
      if (RULES.HERO_FAINT_SECS > 0 && heroGoat() && !ownShake && E.shake >= .245 && lastShake < .2 && heroFaint <= 0) {
        heroFaint = RULES.HERO_FAINT_SECS; faintAt = { x: h.x, y: h.y }; E.pop(h.x, h.y, "faint!"); E.say("Thud! You fainted too. Goats faint, and right now you're a goat.");
      }
      ownShake = false; lastShake = E.shake;
      if (heroFaint > 0) { heroFaint -= dt; if (faintAt) { h.x = faintAt.x; h.y = faintAt.y; } h.vx = 0; h.vy = 0; h.walk = 0; }
      // where you last stood outside a goat gap (so a gap pops you out on the far side)
      const hi = E.idx(h.x, h.y); if (E.grid[hi] !== "gap") outside = hi;
      // the cake's countdown: time runs out (in a gap: you pop out on the far side first)
      if (goatT > 0 && (goatT -= dt) <= 0) { goatT = 0; syncShape(); if (!heroGoat()) E.say("The cake wore off. You're back on two feet."); }
      // honey cakes: walk onto one on two feet and you are a goat (design)
      for (const c of cakes) {
        if (!c.on) { if ((c.t -= dt) <= 0) { c.on = true; E.puff(c.x, c.y - .2, 5, .8); } continue; }
        if (heroGoat() || E.dist(h, c) > .45) continue;
        c.on = false; c.t = RULES.CAKE_REGROW[lv]; goatT = RULES.CAKE_GOAT_SECS;
        E.pop(c.x, c.y, "nom!"); syncShape(); E.speak("cake", circe);
        E.say(`You ate a honey cake: you're a goat for ${RULES.CAKE_GOAT_SECS} seconds. Goat gaps let you through, and nobody drops off your herd.`);
      }
      // moly: as a goat it turns you back at once; on two feet it goes in your pocket, one at a time (design)
      if (moly) {
        if (!moly.on) { if ((moly.t -= dt) <= 0) { moly.on = true; E.puff(moly.x, moly.y - .2, 5, .8); } }
        else if (E.dist(h, moly) < .45) {
          if (heroGoat()) { moly.on = false; moly.t = RULES.MOLY_REGROW; E.pop(moly.x, moly.y, "moly!"); eatMoly(false); }
          else if (!pocket) { moly.on = false; moly.t = RULES.MOLY_REGROW; pocket = true; E.pop(moly.x, moly.y, "moly!"); E.say("Moly in your pocket. As a goat, lean on a fence or a sliding wall to eat it and stand up."); }
        }
      }
      // a shrine as a goat: you land in the pen along with the herd (design). The engine has just sent the herd.
      if (heroGoat() && E.grid[hi] === "shrine" && shrineAt !== hi && penBox) {
        for (const g of [...E.flock]) { g.st = "idle"; g.grace = 1; E.flock.splice(E.flock.indexOf(g), 1); }
        E.puff(h.x, h.y, 8, 1.4);
        h.x = penBox.x + penBox.w - .5; h.y = penBox.y + .5; h.vx = 0; h.vy = 0; E.trail.length = 0;
        E.puff(h.x, h.y, 8, 1.4); E.pop(h.x, h.y, "poof!"); E.say("You're a goat, so the shrine sent you to the pen too. Walk out again.");
      }
      shrineAt = E.grid[E.idx(h.x, h.y)] === "shrine" ? E.idx(h.x, h.y) : -1;
      if (circe) E.stroll(circe, RULES.CIRCE_SPEED, dt, circeHome);
      // goats yell when more than half scared; the lion hears it (design)
      for (const g of E.goats) {
        g.yellT = Math.max(0, (g.yellT || 0) - dt);
        if (!live(g) || g.st === "fainted" || g.st === "shrine" || g.fear <= RULES.YELL_FEAR || g.yellT > 0) continue;
        g.yellT = 3; E.pop(g.x, g.y, "MEHHH!");
        if (lion && !lion.goat && E.dist(g, lion) <= RULES.LION_HEAR_YELL) lionCome("a yell!");
      }
      if (lion) stepLion(dt);
      // a goat walks on toffee
      if (spellOn()) for (const g of E.flock) if (E.tileAt(g.x, g.y) === "mud") { E.speak("crunchy", g); break; }
    },
    // the one stop: the first time you meet the lion (design page B, screen 10)
    meet() {
      if (met || !lion || lion.goat || lion.st === "nap" || lion.st === "roll") return null;
      if (E.dist(E.hero, lion) > 2.5 || !E.canHear(E.hero, lion)) return null;
      met = true; if (lion.st === "stroll") lionCome();
      return { first: "see", at: lion, rule: "rule" };
    },

    // ---------- the opening (design page B, screens 1 to 4): the goats smell Circe's honey cake ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? circe : null,
      food: () => circe ? { x: circe.x + .75, y: circe.y + .15 } : null,
      scent: "rgba(232,170,40,.6)",
      drawFood(f) { const T = E.T; E.drawFit(E.art(ASSETS.quiet.cake), (f.x - .35) * T, (f.y - .45) * T, T * .7, T * .7); }
    },
    endCard({ saved, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goats/goat-faint.png",
        text: all ? "None of them is the lion. We checked." : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Circe: "A soft hum on each word"; the lion: "A happy thump of his tail on each word"; the goats: "A Nubian yell instead
    // of a bleat" (design page D). AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "hum") {
        o.type = "sine"; o.frequency.setValueAtTime([294, 330, 349, 392][n % 4], t0);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.09, t0 + .08); g.gain.setValueAtTime(.09, t0 + .2); g.gain.exponentialRampToValueAtTime(.0001, t0 + .34); o.start(t0); o.stop(t0 + .36);
        return true;
      }
      if (kind === "thump") {
        o.type = "sine"; o.frequency.setValueAtTime(120, t0); o.frequency.exponentialRampToValueAtTime(55, t0 + .09);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.22, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + .1); o.start(t0); o.stop(t0 + .12);
        return true;
      }
      if (kind === "yell") {
        o.type = "sawtooth"; o.frequency.setValueAtTime(520 + (n % 3) * 50, t0); o.frequency.linearRampToValueAtTime(440, t0 + .14);
        const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 22; lg.gain.value = .05; lfo.connect(lg); lg.connect(g.gain); lfo.start(t0); lfo.stop(t0 + .16);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.08, t0 + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + .15); o.start(t0); o.stop(t0 + .16);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floors = [].concat(A.floor), honey = E.art(A.mud);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        const floor = E.art(floors[E.tileHash(x, y) % floors.length]);
        if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = "#dacf64"; ctx.fillRect(px, py, T + .5, T + .5); }
        if (k === "mud") { if (honey) ctx.drawImage(honey, px, py, T + .5, T + .5); else { ctx.fillStyle = "#e0a838"; ctx.fillRect(px, py, T + .5, T + .5); } continue; }
        if (k === "gap") {
          const busy = [E.hero, ...E.goats.filter(live)].some(o => E.idx(o.x, o.y) === i);
          const im = E.art(busy ? A.walls.gapInUse : A.walls.gap); if (im) ctx.drawImage(im, px, py, T + .5, T + .5);
          continue;
        }
        if (k !== "wall" || push.has(i)) continue;
        const src = wallArt[i] || A.walls.inside[0], im = E.art(src);
        if (A.walls.x.includes(src)) { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(im, px + T * .02, py + T * .02, T * .96, T * .96); }
        else if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#4e6a32"; ctx.fillRect(px, py, T + .5, T + .5); }
      }
      drawKit();
      // cakes and the moly (the design's sketches stand in)
      for (const c of cakes) if (c.on) E.drawFit(E.art(A.cake), (c.x - .42) * T, (c.y - .5) * T, T * .84, T * .84);
      if (moly && moly.on) E.drawFit(E.art(A.moly), (moly.x - .42) * T, (moly.y - .5) * T, T * .84, T * .84);
      // the lion's ring while he says hello (goats inside it faint; there is always a way past)
      if (lionAwake()) { ctx.save(); ctx.strokeStyle = "rgba(196,80,26,.9)"; ctx.fillStyle = "rgba(196,80,26,.10)"; ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .2, T * .15]); ctx.lineDashOffset = -E.time * T * .3;
        ctx.beginPath(); ctx.arc(lion.x * T, lion.y * T, RULES.LION_RING * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    },
    drawables() {
      const out = [];
      if (circe) out.push({ y: circe.y, d: drawCirce });
      if (lion) out.push({ y: lion.y + .02, d: drawLion });
      if (heroGoat() || heroWasGoat) out.push({ y: E.hero.y + .012, d: drawHeroGoat });
      return out;
    },
    drawOver() {   // the wand's sparkle in the spell's scene, and the moly in your pocket
      const { ctx, T } = E;
      if (scene && circe) {
        const k = Math.min(1, scene.t / .8), x = (circe.x + .3) * T, y = (circe.y - 1.1) * T;
        ctx.save(); ctx.strokeStyle = `rgba(190,120,255,${.9 - k * .4})`; ctx.lineWidth = Math.max(2, T / 12);
        for (const r of [.4, .9, 1.5]) { ctx.beginPath(); ctx.arc(x, y, T * r * (.3 + k), 0, 7); ctx.stroke(); }
        ctx.fillStyle = "#f2c230"; for (let j = 0; j < 6; j++) { const a = j * 1.047 + E.time * 3; ctx.beginPath(); ctx.arc(x + Math.cos(a) * T * .5 * k, y + Math.sin(a) * T * .5 * k, T * .06, 0, 7); ctx.fill(); }
        ctx.restore();
      }
      if (pocket && E.state === "play") { const h = E.hero; E.drawFit(E.art(ASSETS.quiet.moly), (h.x + .25) * T, (h.y - 1.25) * T, T * .42, T * .42); }
    },
    peek: () => ({ circe: circe && { x: circe.x, y: circe.y }, lion: lion && { x: lion.x, y: lion.y, st: lion.st, goat: lion.goat }, scene: scene && { ...scene },
      spell: E && spellOn(), heroGoat: E && heroGoat(), goatT, pocket, molyBack, heroFaint, met, moly: moly && { ...moly }, cakes: cakes.map(c => ({ x: c.x, y: c.y, on: c.on })),
      actors: { circe, lion }, RULES, setGoat: s => { goatT = s; syncShape(); } })
  };

  function eatMoly(fromPocket) {
    if (fromPocket) pocket = false;
    goatT = 0; if (spellOn()) molyBack = true; lean = 0;
    syncShape(); E.pop(E.hero.x, E.hero.y, "moly!");
    E.say("Moly! You're back on two feet.");
  }
  function drawKit() {   // the pen, shrines, fences and the three slides (Kelly's pictures)
    const { ctx, T, W, H } = E, A = E.assets, fence = E.art(A.fence), shrine = E.art(A.shrine);
    if (penBox) E.drawFit(E.art(A.pen), penBox.x * T, penBox.y * T, penBox.w * T, penBox.h * T);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = E.grid[y * W + x], px = x * T, py = y * T;
      if (k === "shrine") {
        if (E.usedShrines.has(y * W + x)) { ctx.save(); for (const [r, a] of [[.62, .25], [.48, .45], [.34, .7]]) { ctx.fillStyle = `rgba(255,214,70,${a})`; ctx.beginPath(); ctx.arc(px + T / 2, py + T * .55, T * r, 0, 7); ctx.fill(); } ctx.restore(); }
        E.drawFit(shrine, px + T * .04, py + T * .04, T * .92, T * .92);
      }
      if (k === "fence") E.drawFit(fence, px + T * .02, py + T * .06, T * .96, T * .9);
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
  function drawCirce() {
    const { T } = E, x = circe.x * T, foot = circe.y * T + T * .42;
    const moving = Math.hypot(circe.x - (circe.lx ?? circe.x), circe.y - (circe.ly ?? circe.y)) > .0005;
    circe.lx = circe.x; circe.ly = circe.y;
    const bob = moving && E.state === "play" ? Math.abs(Math.sin(E.time * 5)) * T * .04 : 0, lift = scene ? Math.min(1, scene.t / .5) * T * .08 : 0;
    E.shadow(x, foot - T * .04, T * .34);
    E.drawFeet(E.sprite("circe"), x, foot - bob - lift, T * 1.25, false);
  }
  function drawLion() {
    const { ctx, T } = E, x = lion.x * T, foot = lion.y * T + T * .42;
    E.shadow(x, foot - T * .04, T * .4);
    if (lion.goat) { E.drawFeet(E.sprite("lionGoat"), x, foot, T * 1.1, false); return; }   // the sketches carry their names, so they never flip
    const im = E.sprite("lion");
    if (lion.st === "nap" || lion.st === "roll") {   // rolled over (drawn in code: the sketch tipped on its side)
      const a = lion.st === "roll" ? (1 - lion.t / RULES.LION_ROLL) * Math.PI * .5 : Math.PI * .5;
      ctx.save(); ctx.translate(x, foot - T * .45); ctx.rotate(a * (lion.face < 0 ? -1 : 1)); E.drawFeet(im, 0, T * .45, T * 1.1, false); ctx.restore();
      if (lion.st === "nap") { ctx.save(); ctx.fillStyle = "#1d1b18"; ctx.font = `700 ${T * .3}px Inter, sans-serif`; ctx.globalAlpha = .5 + .5 * Math.sin(E.time * 3);
        ctx.fillText("z z", x + T * .3, foot - T * 1.0 - Math.sin(E.time * 2) * T * .1); ctx.restore(); }
      return;
    }
    const hop = lion.st === "come" ? Math.abs(Math.sin(E.time * 9)) * T * .12 : lion.st !== "stroll" ? Math.abs(Math.sin(E.time * 6)) * T * .04 : 0;
    E.drawFeet(im, x, foot - hop, T * 1.15, false);
  }
  function drawHeroGoat() {   // you, as a goat: the placeholder goat with your shepherd's hat (drawn in code), and the cake's ring
    if (!heroGoat()) return;
    const { ctx, T } = E, h = E.hero, x = h.x * T, foot = (h.y + .3) * T, faint = heroFaint > 0, hgt = T * (faint ? .6 : .86);
    const moving = h.walk > 0, flip = h.face < 0;
    const im = E.sprite(faint ? "goatFaint" : moving ? "goatWalk" : "goatIdle", h.walk);
    E.drawFeet(im, x, foot, hgt, flip);
    if (!faint) {   // the hat: a brown felt hat with a band, on the goat's head (the goat faces right in Kelly's picture)
      const hx = x + (flip ? -1 : 1) * hgt * .28, hy = foot - hgt * .98;
      ctx.save(); ctx.fillStyle = "#7a4a22"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30);
      ctx.beginPath(); ctx.ellipse(hx, hy, T * .2, T * .055, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(hx - T * .11, hy - T * .16, T * .22, T * .16, T * .05); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2c55c9"; ctx.fillRect(hx - T * .11, hy - T * .06, T * .22, T * .04); ctx.restore();
    }
    if (goatT > 0) {   // "A ring around you counts down"
      ctx.save(); ctx.strokeStyle = "#f2c230"; ctx.lineWidth = Math.max(2.5, T / 14);
      ctx.beginPath(); ctx.arc(x, foot - hgt * .45, T * .55, -Math.PI / 2, -Math.PI / 2 + (goatT / RULES.CAKE_GOAT_SECS) * 6.283); ctx.stroke(); ctx.restore();
    }
    if (faint) { ctx.save(); ctx.strokeStyle = "#2f7d3a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, foot - hgt * .45, T * .42, -Math.PI / 2, -Math.PI / 2 + (1 - heroFaint / RULES.HERO_FAINT_SECS) * 6.283); ctx.stroke(); ctx.restore(); }
  }
})();
