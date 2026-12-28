// ============================================================
//  HEPHAESTUS, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD).
//  Hephaestus is he/him (the smith god; the design calls him "he"); the bronze bulls are the trouble.
//  Built from Figma "Greece", pages "Hephaestus · Maze, version 2" (A to E) and "Hephaestus · Pieces". The Pieces page's status
//  still reads "NOT BUILT YET"; the maze pages are marked "CURRENT, version 2", and this build follows them.
//  Hephaestus is one of the newer Greek gods: Kelly hasn't said anything about him yet, so every rule below is the design's
//  (AI assumption, not said yes to yet) unless it says Kelly. Kelly's rules that hold here as in every version 2 level:
//   - "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." (Dec 28): no bull,
//     helper, bronze goat or god ever blocks, pushes or bounces the shepherd; the bulls frighten goats only;
//   - shrines poof goats into the pen, a long herd drops goats, speech word by word, the one stop, the view looking down;
//   - "Use the new walls and columns throughout." (Dec 28).
//  The design's rules (AI assumptions):
//   - the clock: 35 s of work, then 20 s of hammering, round and round. When work runs out the view slides to Hephaestus,
//     wherever you are, and he starts hammering (the clock and the goats wait). While he hammers the bronze goat runs without
//     winding, the fire grates stay dark (he needs all the fire) and the bulls march twice as fast. When he stops ("There.
//     Perfect.") the bronze goat has 5 seconds left in it, and the grates start again;
//   - touch the bronze goat to wind it up: it walks where you walk for 25, 20 or 18 s (by map). While it runs your herd follows
//     it and nobody faints. When it winds down they remember to be scared. Walk it into the pen and the herd marches in behind it;
//   - fire grates: walk through; dark for 5 s, lit for 2; they glow for 1 s before they flame; goats on one when it flames faint;
//   - bronze bulls march up and down one lane each and breathe fire at the end of it; goats within 2 squares (in front of it)
//     faint; the ring around a bull is 1.6 squares; they are machines and never chase anybody;
//   - a golden helper carries one goat; Hephaestus works at the forge and never leaves it;
//   - the one stop: the first time you meet a bronze bull.
//  AI assumptions of this build (not in the design), all in RULES just below:
//   - goats that step into a bull's ring faint too (as goats do in the other version 2 levels), then ignore it for 1.5 s;
//   - "nobody faints" while the bronze goat runs means the goats in your herd and any goat within 2.5 squares of it; goats
//     elsewhere can still faint at a bull;
//   - once it winds down, you wind it again by stepping away from it and touching it again, after 3 s;
//   - while hammering, a bronze goat that isn't with you walks to you by itself;
//   - a golden helper: walk into her and she fetches the nearest goat that isn't with you (up to 36 steps away, along goat
//     paths) and carries it to you; then she goes back to her spot and rests 6 s. She keeps to goat paths (never over a rail);
//   - a bull's lane: the straight run through its start square, across or up and down (the longer), up to 6 squares each way;
//     a pushed wall in the lane turns it round early;
//   - the hot metal in the opening and the flames are drawn in code.
// ============================================================
window.GOD = (() => {
  // ---------- Hephaestus's numbers: easy to change. Seconds and squares. ----------
  const RULES = {
    hammerScene: 2.4,    // the hammering scene: the view rests on Hephaestus as he starts (AI assumption)
    hitEvery: 0.55,      // a hammer blow this often in the scene; the floor shakes (AI assumption)
    shakeEvery: 1.1,     // while hammering, the floor shakes this often (AI assumption)
    reach: 0.85,         // touching the bronze goat or a helper: within this many squares (AI assumption)
    bronzeGap: 0.5,      // the bronze goat walks this far behind you on your trail (AI assumption)
    bronzeSpeed: 6.5,    // how fast it keeps up, squares a second (AI assumption)
    bronzeSelf: 3.2,     // while hammering, how fast it walks to you by itself (AI assumption)
    afterHammer: 5,      // seconds the bronze goat has left when hammering ends (design: "The bronze goat has 5 seconds left in it")
    rest: 3,             // after it winds down it can be wound again after this long (AI assumption)
    guard: 2.5,          // goats this close to the running bronze goat never faint (AI assumption)
    grateDark: 5,        // a fire grate is dark this long (design: "Dark for 5 seconds, lit for 2.")
    grateLit: 2,         // ... and flames this long
    grateGlow: 1,        // it glows for the last second of the dark (design: "they glow for 1 second before they flame")
    hammerFast: 2,       // bulls march this many times as fast while he hammers (design: "twice as fast")
    fireTime: 1.2,       // a bull breathes fire this long at each end of its lane (AI assumption)
    ringGrace: 1.5,      // a goat that got up from a fright ignores bulls and grates this long (AI assumption)
    helperSpeed: 3.4,    // a golden helper walks this fast, squares a second (AI assumption)
    helperReach: 36,     // she fetches a goat up to this many steps from her (AI assumption)
    helperRest: 6,       // she rests this long at her spot after a fetch (AI assumption)
    think: 0.3           // how often the helpers and the bronze goat work out their way (AI assumption)
  };
  let E = null, L = null, heph = null, bronze = null, bulls = [], helpers = [], scene = null, met = false;
  let wallArt = [], pushPic = new Map(), grates = [], gT = 0, penField = null, shakeT = 0, flameSaid = false;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const tileOf = o => E.idx(o.x, o.y);
  const hammering = () => !!E && (E.phaseId === "hammer" || !!scene);
  const cyc = () => gT % (RULES.grateDark + RULES.grateLit);
  const grateLit = () => !!E && E.phaseId === "work" && !scene && cyc() >= RULES.grateDark;
  const grateGlow = () => !!E && E.phaseId === "work" && !scene && cyc() >= RULES.grateDark - RULES.grateGlow && cyc() < RULES.grateDark;
  const bronzeOn = () => !!bronze && (bronze.windT > 0 || (E && E.phaseId === "hammer"));
  // "While it is wound up your herd follows it and nobody faints."
  const guarded = g => bronzeOn() && (E.flock.includes(g) || E.dist(g, bronze) < RULES.guard);
  const goatOK = i => !E.goatBlocks(E.grid[i]) && !(E.push && E.push.has(i));
  const laneOK = i => ["floor", "mud", "grate"].includes(E.grid[i]) && !(E.push && E.push.has(i));

  // which of Kelly's pictures (and the design's stand-ins) stands on each wall square (design page A)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.work.walls;
    wallArt = []; pushPic = new Map(); grates = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "column", src: A.columns[pick(A.columns.length, x, y)] };
      else if (c === "#") { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] }; }
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "T") grates.push(i);
    }
  }
  // a slide keeps its picture when it moves (the engine moves one at a time)
  function mapChanged() {
    if (E.push) {
      const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
      if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
      else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
    }
    penField = null;
  }
  function fieldFrom(starts, pass) {   // steps from the given squares, over squares pass() allows
    const W = E.W, H = E.H, d = new Array(W * H).fill(1e9), q = [];
    for (const s of starts) { d[s] = 0; q.push(s); }
    for (let k = 0; k < q.length; k++) { const c = q[k], cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of N4) { const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || d[n] <= d[c] + 1 || !pass(n)) continue; d[n] = d[c] + 1; q.push(n); } }
    return d;
  }
  function moveOn(o, field, to, dt, speed) {   // a step downhill on a field; true once there
    const tg = E.downhill(o, field, to), dx = tg.x - o.x, dy = tg.y - o.y, d = Math.hypot(dx, dy);
    if (d < .02) return true;
    const mv = Math.min(d, speed * dt * E.groundPace(o)); o.x += dx / d * mv; o.y += dy / d * mv; if (Math.abs(dx) > .05) o.face = Math.sign(dx);
    o.moving = true;
    return false;
  }
  function trailBack(back) {   // a point this far back along your trail (the herd's own way of following)
    const tr = E.trail; let acc = 0;
    for (let i = tr.length - 1; i > 0; i--) { const a = tr[i], b = tr[i - 1], s = Math.hypot(a.x - b.x, a.y - b.y);
      if (acc + s >= back) { const k = (back - acc) / s; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; } acc += s; }
    return tr[0] || E.hero;
  }
  const scare = (g, word) => { E.faint(g, E.TUNE.faintTime, true); g.grace = E.TUNE.faintTime + RULES.ringGrace; if (word) E.pop(g.x, g.y, word); };

  // ---------- the bronze goat ----------
  function wind() {
    bronze.windT = L.bronze.run; bronze.with = true; bronze.away = false;
    E.pop(bronze.x, bronze.y, "whirr!"); E.puff(bronze.x, bronze.y, 6, .8);
    E.speak("wind", heph);
    E.say(`You wound up the bronze goat. It walks where you walk for ${L.bronze.run} seconds, and your herd won't faint.`);
  }
  function stepBronze(dt) {
    const hero = E.hero, d = E.dist(hero, bronze);
    bronze.moving = false;
    if (d > RULES.reach + .35) bronze.away = true;
    bronze.restT = Math.max(0, bronze.restT - dt);
    if (!bronzeOn() && bronze.away && bronze.restT <= 0 && d < RULES.reach) wind();
    if (!bronzeOn()) return;
    if (E.phaseId !== "hammer") {
      bronze.windT = Math.max(0, bronze.windT - dt);
      if (bronze.windT <= 0) {   // "When it winds down they remember to be scared."
        bronze.with = false; bronze.restT = RULES.rest; bronze.away = false;
        E.pop(bronze.x, bronze.y, "tick... tick..."); E.say("The bronze goat wound down. Step away and touch it to wind it up again.");
        return;
      }
    }
    if (!bronze.with) {   // hammering: it runs by itself, to you
      if (d < 1.2) { bronze.with = true; return; }
      if ((bronze.think -= dt) <= 0 || !bronze.field) { bronze.think = RULES.think; bronze.field = fieldFrom([tileOf(hero)], goatOK); }
      if (bronze.field[tileOf(bronze)] < 1e8) moveOn(bronze, bronze.field, hero, dt, RULES.bronzeSelf);
      return;
    }
    // with you: it walks where you walk, just behind you on your trail
    const tg = trailBack(RULES.bronzeGap), dx = tg.x - bronze.x, dy = tg.y - bronze.y, dd = Math.hypot(dx, dy);
    if (dd > .02) { const mv = Math.min(dd, RULES.bronzeSpeed * dt * E.groundPace(bronze) * Math.min(1, dd * 2)); E.goatMove(bronze, dx / dd * mv, dy / dd * mv); if (Math.abs(dx) > .05) bronze.face = Math.sign(dx); bronze.moving = mv > .002; }
    // "Walk the bronze goat into the pen and the herd marches in behind it."
    // AI assumption of this build: it counts once you or the bronze goat is in the pen; the goats with you march in from
    // wherever they are behind you, without dropping off
    if ((E.grid[tileOf(bronze)] === "pen" || E.grid[tileOf(hero)] === "pen") && E.flock.length) for (const g of E.flock) g.march = true;
  }
  // ---------- the golden helpers ----------
  function strayFor(h) {
    const f = fieldFrom([tileOf(h)], goatOK); let best = null, bd = RULES.helperReach + 1;
    for (const g of E.goats) if ((g.st === "idle" || g.st === "scatter") && !helpers.some(o => o.goal === g)) { const k = f[tileOf(g)]; if (k < bd) { bd = k; best = g; } }
    return best;
  }
  function stepHelper(h, dt) {
    const hero = E.hero, d = E.dist(hero, h);
    h.moving = false;
    if (d > RULES.reach + .35) h.away = true;
    if ((h.think -= dt) <= 0) h.think = RULES.think, h.field = null;
    switch (h.mode) {
      case "post": {
        h.restT = Math.max(0, h.restT - dt);
        if (h.restT > 0 || !h.away || d >= RULES.reach) break;
        h.away = false;
        const g = strayFor(h);
        if (!g) { E.pop(h.x, h.y, "Nobody to fetch!"); E.say("The golden helper has no stray goat near her to fetch."); h.restT = 2; break; }
        h.goal = g; h.mode = "go"; h.field = null;
        E.pop(h.x, h.y, "I'll fetch one!"); E.say("A golden helper is fetching a stray goat for you. Wait for her, or keep going and she'll find you.");
        break;
      }
      case "go": {
        const g = h.goal;
        if (!g || !(g.st === "idle" || g.st === "scatter")) { h.goal = null; h.mode = "back"; h.field = null; break; }
        if (E.dist(h, g) < .5) { g.st = "carried"; g.carrier = h; h.mode = "carry"; h.field = null; E.pop(h.x, h.y, "up you go"); break; }
        if (!h.field) h.field = fieldFrom([tileOf(g)], goatOK);
        if (!(h.field[tileOf(h)] < 1e8)) { h.goal = null; h.mode = "back"; h.field = null; break; }
        moveOn(h, h.field, g, dt, RULES.helperSpeed); break;
      }
      case "carry": {
        const g = h.goal;
        if (!h.field) h.field = fieldFrom([tileOf(hero)], goatOK);
        const lost = !(h.field[tileOf(h)] < 1e8);
        if (d < 1.1 || lost) {   // she sets it down beside you (or, if she can't reach you, where she stands)
          if (g) { g.st = "idle"; g.carrier = null; g.x = lost ? h.x : (h.x + hero.x) / 2; g.y = lost ? h.y : (h.y + hero.y) / 2; g.fear = 0; g.grace = 1.5; }
          if (lost) { E.pop(h.x, h.y, "I can't reach you!"); E.say("The golden helper couldn't reach you and set the goat down."); }
          h.goal = null; h.mode = "back"; h.field = null; break;
        }
        moveOn(h, h.field, hero, dt, RULES.helperSpeed); break;
      }
      case "back": {
        if (!h.field) h.field = fieldFrom([h.home], goatOK);
        const at = h.field[tileOf(h)];
        if (!(at < 1e8) || at === 0 && Math.hypot(h.x - (h.home % E.W + .5), h.y - (((h.home / E.W) | 0) + .5)) < .05) { h.mode = "post"; h.restT = RULES.helperRest; h.away = d > RULES.reach; break; }
        moveOn(h, h.field, { x: h.home % E.W + .5, y: ((h.home / E.W) | 0) + .5 }, dt, RULES.helperSpeed * .8); break;
      }
      default: break;
    }
  }
  // ---------- the bronze bulls ----------
  function laneFor(b) {
    const W = E.W, cx = Math.floor(b.x), cy = Math.floor(b.y), reach = L.bull.lane;
    const run = (dx, dy) => { let n = 0; while (n < reach && laneOK((cy + dy * (n + 1)) * W + cx + dx * (n + 1))) n++; return n; };
    const l = run(-1, 0), r = run(1, 0), u = run(0, -1), dn = run(0, 1);
    if (u + dn > l + r) { b.ax = [0, 1]; b.lo = -u; b.hi = dn; } else { b.ax = [1, 0]; b.lo = -l; b.hi = r; }
    b.at = 0; b.dir = b.hi >= -b.lo ? 1 : -1; if (!b.hi && !b.lo) b.dir = 0;
    b.ox = cx; b.oy = cy; b.tx = cx; b.ty = cy;
  }
  function bullNext(b, dir) {   // the square after the one it is on, along its lane (null at the end or where a wall was pushed)
    const k = b.at + dir; if (k < b.lo || k > b.hi) return null;
    const x = b.ox + b.ax[0] * k, y = b.oy + b.ax[1] * k; return laneOK(y * E.W + x) ? { k, x, y } : null;
  }
  function stepBull(b, dt) {
    b.moving = false;
    if (b.fireT > 0) {
      b.fireT -= dt;
      burn(b);
      if (b.fireT <= 0) { b.dir = -b.dir; b.fired = false; }
      return;
    }
    if (b.waitT > 0) { b.waitT -= dt; return; }
    if (!b.dir) return;
    const speed = L.bull.speed * (hammering() ? RULES.hammerFast : 1), gx = b.tx + .5, gy = b.ty + .5, dx = gx - b.x, dy = gy - b.y, d = Math.hypot(dx, dy), mv = speed * dt;
    if (Math.abs(dx) > .05) b.face = Math.sign(dx);
    if (d > mv) { b.x += dx / d * mv; b.y += dy / d * mv; b.moving = true; return; }
    b.x = gx; b.y = gy;
    const n = bullNext(b, b.dir);
    if (n) { b.at = n.k; b.tx = n.x; b.ty = n.y; return; }
    // the end of its lane: it breathes fire, then turns round ("It breathes fire at the end of its lane. Cross behind it.")
    if (!bullNext(b, -b.dir)) { b.waitT = 1; return; }
    b.fireT = RULES.fireTime; b.fired = false; if (b.ax[0]) b.face = b.dir;
  }
  function burn(b) {   // goats within 2 squares in front of a bull breathing fire faint (design)
    let n = 0;
    for (const g of E.goats) {
      if (!(g.st === "follow" || g.st === "idle" || g.st === "scatter") || g.grace > 0 || guarded(g) || E.safeTile(E.tileAt(g.x, g.y))) continue;
      const rx = g.x - b.x, ry = g.y - b.y, ahead = rx * b.ax[0] * b.dir + ry * b.ax[1] * b.dir;
      if (Math.hypot(rx, ry) > L.bull.fire || ahead < -.25 || !E.canHear(b, g)) continue;
      scare(g, "hot!"); n++;
    }
    if (!b.fired) { b.fired = true; E.pop(b.x, b.y - .2, "FWOOSH!"); }
    if (n) E.say(`A bronze bull breathed fire and ${n} goat${n === 1 ? "" : "s"} fainted. Cross behind it.`);
  }

  return {
    letters: { B: "forge", T: "grate", E: "floor", M: "floor", b: "floor", h: "floor" },
    next: { href: "../hecate-v2/", name: "Hecate" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(60,20,6,.42)",
    rules: RULES,
    phases: Lv => [
      { id: "work", label: "Work", secs: Lv.work, bar: "#5a2a1a", pill: "#341409", flash: "255,226,180" },
      { id: "hammer", label: "Hammering", secs: Lv.hammer, bar: "#8a3a12", pill: "#5a2208", flash: "255,170,90" }
    ],
    parse(c, x, y) {
      if (x === 0 && y === 0) { heph = null; bronze = null; bulls = []; helpers = []; }
      if (c === "E") heph = { x: x + .5, y: y + .5, face: 1 };
      if (c === "M") bulls.push({ x: x + .5, y: y + .5, face: -1, fireT: 0, waitT: 0, fired: false, id: bulls.length });
      if (c === "b") bronze = { x: x + .5, y: y + .5, face: 1, windT: 0, with: false, away: true, restT: 0, think: 0, field: null };
      if (c === "h") helpers.push({ x: x + .5, y: y + .5, home: 0, face: 1, mode: "post", restT: 0, away: true, think: 0, field: null, goal: null });
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; gT = 0; penField = null; shakeT = 0; flameSaid = false;
      pickWalls();
      for (const b of bulls) laneFor(b);
      for (const h of helpers) h.home = tileOf(h);
      if (heph) { const f = L.map[Math.floor(heph.y)].indexOf("B"); if (f >= 0) heph.face = f > heph.x ? 1 : -1; }
      if (window.FLOORS) FLOORS.preload(["lava"]);
      mapChanged();
    },
    kindOf: t => t === "forge" ? "wall" : t === "grate" ? "floor" : t,
    pushBodies: () => [heph, bronze, ...bulls, ...helpers].filter(Boolean).map(o => ({ x: o.x, y: o.y, r: .32 })),
    mapChanged,
    god: () => heph,
    calm: () => bronzeOn(),

    // ---------- the halves: work, then hammering (design page A, "The hammering cycle") ----------
    phaseEnd(id) {
      if (id === "work") { scene = { t: 0, hits: 0 }; E.speak("hammer", heph); return true; }
      return false;
    },
    phaseStart(id) {
      if (id === "hammer") {
        E.speak("hammering", null);
        E.say("Hephaestus is hammering! The grates are dark, the bronze goat runs by itself, and the bulls march twice as fast.");
      } else {
        gT = 0;
        if (bronze && bronze.with) bronze.windT = RULES.afterHammer; else if (bronze) bronze.windT = 0;
        E.speak("perfect", heph);
        E.say(bronze && bronze.with ? "Hephaestus stopped to look at his work. The bronze goat has 5 seconds left in it, and the grates start again." : "Hephaestus stopped to look at his work. The grates start again.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) {
      scene.t += dt;
      if (scene.t > .5 + scene.hits * RULES.hitEvery && scene.t < RULES.hammerScene - .2) { scene.hits++; E.shake = .25; if (heph) { E.puff(heph.x + heph.face * .5, heph.y, 5, 1.4); E.pop(heph.x + heph.face * .4, heph.y - .3, "CLANG!"); } }
      if (scene.t > RULES.hammerScene) { scene = null; E.nextPhase(); }
    },
    focus: () => scene && heph ? heph : null,
    barNow: () => scene ? "Hammering now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      if (E.phaseId === "work") {
        const was = grateLit(); gT += dt; const now = grateLit();
        if (now && !was) { for (const i of grates) E.puff(i % E.W + .5, ((i / E.W) | 0) + .5, 5, .9); if (!flameSaid) { flameSaid = true; E.say("The fire grates flame for 2 seconds, then go dark for 5. Lead your goats over while they're dark."); } }
      } else if ((shakeT -= dt) <= 0) { shakeT = RULES.shakeEvery; E.shake = Math.max(E.shake, .12); }   // the floor shakes while he hammers
      if (bronze) stepBronze(dt);
      for (const h of helpers) stepHelper(h, dt);
      for (const b of bulls) stepBull(b, dt);
      // near the far end, with a goat following you
      if (E.flock.length && E.hero.x > E.W - 8) E.speak("warm", E.flock[0]);
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // The bulls, the helpers, the bronze goat and Hephaestus never block, push or bounce the shepherd; nothing here moves you.
    },
    goat(g, dt, tile) {
      if (g.st === "carried") {   // in a golden helper's arms
        const h = g.carrier; if (!h) { g.st = "idle"; return false; }
        g.x = h.x + h.face * .12; g.y = h.y + .05; g.face = h.face; g.fear = 0; return true;
      }
      if (g.march) {   // the bronze goat walked into the pen: the herd marches in behind it
        if (g.st !== "follow" || tile === "pen") { g.march = false; return false; }
        const p = E.grid.indexOf("pen"); if (!penField) penField = fieldFrom([p], goatOK);
        const to = { x: p % E.W + .5, y: ((p / E.W) | 0) + .5 }, tg = E.downhill(g, penField, to), dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy);
        if (d > .01) { const mv = Math.min(d, E.TUNE.goatSpeed * .7 * dt * E.groundPace(g)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
        return true;
      }
      if (!(g.st === "follow" || g.st === "idle") || g.grace > 0 || E.safeTile(tile) || guarded(g)) return false;
      // a fire grate flames under it (design: "Faint if it flames")
      if (tile === "grate" && grateLit()) { scare(g, "hot!"); return true; }
      // a bull's ring (AI assumption of this build: goats that step into it faint; nothing hurts the bulls and they eat nobody)
      for (const b of bulls) if (E.dist(g, b) < L.bull.ring) { scare(g, "eek!"); return true; }
      return false;
    },
    // the one stop: the first time you meet a bronze bull (its ring plus 2 squares of you with no wall between, or its ring plus
    // 1 square of a goat following you; Persephone version 2's rule)
    meet() {
      if (met || !bulls.length) return null;
      const R = L.bull.ring, b = bulls.find(b => (E.dist(b, E.hero) < R + 2 && E.canHear(E.hero, b)) || E.flock.some(g => E.dist(g, b) < R + 1));
      if (!b) return null;
      met = true; setTimeout(() => E.say("Bronze bulls march up and down their lane and breathe fire at each end. Lead your goats across behind one."), 0);
      return { first: "bull", at: b, rule: "rule" };
    },

    // ---------- the opening: hot metal on the anvil (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? heph : null,
      food: () => heph ? { x: heph.x + heph.face * .75, y: heph.y + .2 } : null,
      scent: "rgba(255,150,60,.75)",
      drawFood(f, t) {   // hot metal on the anvil, glowing like toast (AI assumption: drawn in code)
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, w = T * .5, h = T * .2, glow = .55 + .25 * Math.sin(t * 5);
        ctx.save(); ctx.lineWidth = Math.max(1, T / 40); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = `rgba(255,170,60,${glow * .35})`; ctx.beginPath(); ctx.ellipse(x, y, w * .9, h * 1.6, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#2a2a30"; ctx.beginPath(); ctx.roundRect(x - w * .6, y + h * .2, w * 1.2, h * .9, h * .2); ctx.fill(); ctx.stroke();   // the anvil
        ctx.fillStyle = `rgb(255,${150 + 60 * glow | 0},60)`; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h * .75, w, h, h * .45); ctx.fill(); ctx.stroke();   // the hot bar
        ctx.strokeStyle = "rgba(251,246,230,.6)"; ctx.lineWidth = Math.max(1, T / 30);
        for (let k = 0; k < 3; k++) { const sx = x - w * .3 + k * w * .3, ph = (t * .8 + k * .33) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.moveTo(sx, y - h * .8 - ph * T * .4); ctx.quadraticCurveTo(sx + T * .06, y - h - ph * T * .4 - T * .08, sx, y - h * .9 - ph * T * .6 - T * .16); ctx.stroke(); }
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-faint.png",
        text: all ? "The bronze goat counts too. He insists." : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Hephaestus: "Gruff and gentle. A hammer tap on each word." The bull: "Clockwork: every word the same length." (design page D)
    // AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "tap") {   // a small hammer on an anvil: a bright ping that rings a moment
        o.type = "triangle"; o.frequency.setValueAtTime(n % 2 ? 1180 : 990, t0); o.frequency.exponentialRampToValueAtTime(n % 2 ? 1120 : 950, t0 + .25);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.12, t0 + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + .3); o.start(t0); o.stop(t0 + .32);
        return true;
      }
      if (kind === "clank") {   // clockwork: the same short clank on every word
        o.type = "square"; o.frequency.setValueAtTime(210, t0); o.frequency.exponentialRampToValueAtTime(140, t0 + .08);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.07, t0 + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + .1); o.start(t0); o.stop(t0 + .12);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, lit = grateLit(), glow = grateGlow();
      if (window.FLOORS) FLOORS.engine(E, { on: { mud: "mud", grate: lit ? "lava" : "cooled-lava" } });   // the ground: the new floor pack, with round edges (terrain/floors.js, Dec 28)
      else { ctx.fillStyle = "#bdb4c2"; ctx.fillRect(0, 0, W * T, H * T); }
      const forge = E.art(A.forge), grate = E.art(A.grate);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        if (k === "grate") {   // the fire grate: its stand-in over the cooled lava, glowing before it flames
          if (glow || lit) { ctx.save(); ctx.fillStyle = lit ? "rgba(255,120,30,.45)" : `rgba(255,170,60,${.25 + .2 * Math.sin(E.time * 14)})`; ctx.fillRect(px, py, T + .5, T + .5); ctx.restore(); }
          ctx.save(); ctx.globalAlpha = .82; E.drawFit(grate, px + T * .14, py + T * .14, T * .72, T * .72); ctx.restore();
          continue;
        }
        if (k === "forge") { E.shadow(px + T / 2, py + T * .86, T * .44); E.drawFit(forge, px + T * .02, py + T * .02, T * .96, T * .96);
          if (hammering()) { ctx.save(); ctx.fillStyle = `rgba(255,140,40,${.2 + .15 * Math.sin(E.time * 9)})`; ctx.beginPath(); ctx.arc(px + T / 2, py + T * .55, T * .5, 0, 7); ctx.fill(); ctx.restore(); }
          continue; }
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px + T * .02, py + T * .02, T * .96, T * .96); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = w.kind === "edge" ? "#8a3a22" : "#b0402a"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      drawKit();
      // each bull's lane (faint) and ring (1.6 squares): goats inside the ring faint
      if (E.state !== "ready") for (const b of bulls) {
        ctx.save(); ctx.strokeStyle = "rgba(160,80,20,.35)"; ctx.lineWidth = Math.max(2, T / 14); ctx.setLineDash([T * .12, T * .18]);
        const x0 = (b.ox + b.ax[0] * b.lo + .5) * T, y0 = (b.oy + b.ax[1] * b.lo + .5) * T, x1 = (b.ox + b.ax[0] * b.hi + .5) * T, y1 = (b.oy + b.ax[1] * b.hi + .5) * T;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.fillStyle = "rgba(190,90,10,.08)"; ctx.strokeStyle = "rgba(190,90,10,.75)"; ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = -E.time * T * .25;
        ctx.beginPath(); ctx.arc(b.x * T, b.y * T, L.bull.ring * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    },
    drawables() {
      const out = [];
      for (const b of bulls) out.push({ y: b.y - .01, d: () => drawBull(b) });
      for (const h of helpers) out.push({ y: h.y + .01, d: () => drawHelper(h) });
      if (heph) out.push({ y: heph.y + .02, d: drawHeph });
      if (bronze) out.push({ y: bronze.y, d: drawBronze });
      return out;
    },
    drawOver() {
      const { ctx, T } = E;
      // grate flames
      if (grateLit()) for (const i of grates) {
        const x = (i % E.W + .5) * T, y = (((i / E.W) | 0) + .5) * T;
        ctx.save();
        for (let k = 0; k < 5; k++) { const ox = (k - 2) * T * .16, hgt = T * (.45 + .25 * Math.sin(E.time * 17 + k * 2.1));
          ctx.fillStyle = k % 2 ? "rgba(255,210,70,.85)" : "rgba(255,110,30,.85)"; ctx.beginPath(); ctx.moveTo(x + ox - T * .09, y + T * .25); ctx.quadraticCurveTo(x + ox - T * .05, y + T * .25 - hgt * .6, x + ox, y + T * .25 - hgt); ctx.quadraticCurveTo(x + ox + T * .05, y + T * .25 - hgt * .6, x + ox + T * .09, y + T * .25); ctx.fill(); }
        ctx.restore();
      }
      // a bull breathing fire: flames out to 2 squares in front of it
      for (const b of bulls) if (b.fireT > 0) {
        const k = Math.min(1, (RULES.fireTime - b.fireT) / .25), dx = b.ax[0] * b.dir, dy = b.ax[1] * b.dir, len = L.bull.fire * T * k;
        const x = b.x * T + dx * T * .35, y = b.y * T + dy * T * .35 - T * .12;
        ctx.save();
        const gr = ctx.createLinearGradient ? ctx.createLinearGradient(x, y, x + dx * len, y + dy * len) : null;
        if (gr && gr.addColorStop) { gr.addColorStop(0, "rgba(255,240,140,.95)"); gr.addColorStop(.5, "rgba(255,140,30,.85)"); gr.addColorStop(1, "rgba(220,50,20,0)"); ctx.fillStyle = gr; } else ctx.fillStyle = "rgba(255,130,30,.8)";
        const wob = Math.sin(E.time * 30) * T * .05, px = -dy, py = dx;
        ctx.beginPath(); ctx.moveTo(x + px * T * .08, y + py * T * .08);
        ctx.quadraticCurveTo(x + dx * len * .5 + px * (T * .45 + wob), y + dy * len * .5 + py * (T * .45 + wob), x + dx * len, y + dy * len);
        ctx.quadraticCurveTo(x + dx * len * .5 - px * (T * .45 - wob), y + dy * len * .5 - py * (T * .45 - wob), x - px * T * .08, y - py * T * .08);
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      // the bronze goat's wind: a little gold ring that empties as it runs down
      if (bronze && bronzeOn() && E.state === "play") {
        const x = bronze.x * T, y = (bronze.y - .78) * T, f = E.phaseId === "hammer" ? 1 : bronze.windT / L.bronze.run;
        ctx.save(); ctx.strokeStyle = "rgba(242,194,48,.95)"; ctx.lineWidth = Math.max(2, T / 14);
        ctx.beginPath(); ctx.arc(x, y, T * .16, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.max(0, Math.min(1, f))); ctx.stroke(); ctx.restore();
      }
    },
    // the autopilot check (/home/user/scripts/forkbot2.js) asks this, never the game: with any goat following, lead it to a
    // shrine or the pen first (the long forge's chain rails otherwise make the autopilot drop a lone goat at a rail again and again)
    bot: { goal: () => E && E.flock.length ? (i => E.grid[i] === "pen" || E.grid[i] === "shrine") : null },
    peek: () => ({
      heph: heph && { x: heph.x, y: heph.y }, scene: scene && { ...scene }, met, gT, lit: grateLit(), glow: grateGlow(), grates: [...grates],
      bronze: bronze && { x: bronze.x, y: bronze.y, windT: bronze.windT, with: bronze.with, on: bronzeOn(), restT: bronze.restT },
      bulls: bulls.map(b => ({ x: b.x, y: b.y, fireT: b.fireT, dir: b.dir, ax: b.ax, lo: b.lo, hi: b.hi, ox: b.ox, oy: b.oy })),
      helpers: helpers.map(h => ({ x: h.x, y: h.y, mode: h.mode, restT: h.restT, home: h.home, goal: h.goal ? h.goal.id : null })),
      pushPic: [...pushPic], actors: { heph, bronze, bulls, helpers },
      // test helpers (used by the browser checks, never by the game)
      testLit: () => { gT = RULES.grateDark + .05; }, testDark: () => { gT = 0; }, testRunDown: () => { if (bronze) bronze.windT = .01; }
    })
  };

  function drawKit() {   // the pen, the small furnaces, the chain rails and the three kinds of slide (each slide keeps its own picture)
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
  // the design's map sketches stand in for Hephaestus, the bulls, the bronze goat and the helpers until they are drawn
  // AI assumption of this build: the sketches are never mirrored, because each carries its name on a label that would read backwards
  function sketch(key, o, size, flip, bob) {
    flip = false;
    const { ctx, T } = E, im = E.art(ASSETS.sprites[key].frames[0]), x = o.x * T, y = o.y * T;
    E.shadow(x, y + T * .34, T * .38);
    ctx.save(); ctx.translate(x, y - (bob || 0)); if (flip) ctx.scale(-1, 1);
    if (im) E.drawFit(im, -T * size / 2, -T * size / 2 - T * .1, T * size, T * size); else { ctx.fillStyle = "#c8742a"; ctx.beginPath(); ctx.arc(0, 0, T * .4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawHeph() {   // he works at the forge; while he hammers he bobs with each blow
    const blow = hammering() ? Math.abs(Math.sin(E.time * (scene ? 11 : 7))) * E.T * .07 : 0;
    sketch("hephaestus", heph, 1.2, heph.face < 0, blow);
    if (hammering() && Math.sin(E.time * 7) > .8) { const { ctx, T } = E; ctx.save(); ctx.fillStyle = "#ffd34a"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc((heph.x + heph.face * (.45 + k * .08)) * T, (heph.y - .2 - k * .09) * T, T * .03, 0, 7); ctx.fill(); } ctx.restore(); }
  }
  function drawBull(b) {
    const step = b.moving ? Math.abs(Math.sin(E.time * 9)) * E.T * .04 : 0;
    sketch("bull", b, 1.15, b.face < 0, step);   // the sketch faces right
  }
  function drawBronze() {
    const on = bronzeOn(), step = bronze.moving ? Math.abs(Math.sin(E.time * 12)) * E.T * .04 : 0;
    if (on) { const { ctx, T } = E; ctx.save(); ctx.fillStyle = "rgba(242,194,48,.22)"; ctx.beginPath(); ctx.arc(bronze.x * T, bronze.y * T, T * .5, 0, 7); ctx.fill(); ctx.restore(); }
    sketch("bronzeGoat", bronze, .95, bronze.face < 0, step);
  }
  function drawHelper(h) {
    const step = h.moving ? Math.abs(Math.sin(E.time * 9)) * E.T * .04 : 0;
    sketch("helper", h, 1.1, h.face < 0, step);
    if (h.mode === "post" && h.restT > 0) { const { ctx, T } = E; ctx.save(); ctx.strokeStyle = "rgba(242,194,48,.85)"; ctx.lineWidth = Math.max(2, T / 16);
      ctx.beginPath(); ctx.arc(h.x * T, (h.y - .8) * T, T * .14, -Math.PI / 2, -Math.PI / 2 + 6.283 * (1 - h.restT / RULES.helperRest)); ctx.stroke(); ctx.restore(); }
  }
})();
