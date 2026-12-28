// ============================================================
//  HERACLES, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Heracles is
//  he/him (the strongest hero); the Nemean lion is the trouble.
//  Built from Figma "Greece", pages "Heracles · Maze, version 2" (A to E) and "Heracles · Pieces".
//  Heracles is one of the newer Greek gods: Kelly hasn't said anything about him yet, so every rule below is the design's
//  (AI assumption, not said yes to yet) unless it says Kelly. Kelly's rules that hold here as in every version 2 level:
//   - "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." (Dec 28): neither
//     the lion nor Heracles ever blocks, pushes or bounces the shepherd; the lion frightens goats only;
//   - shrines poof goats into the pen, a long herd drops goats, speech word by word, the one stop, the view looking down;
//   - "Use the new walls and columns throughout." (Dec 28).
//  The design's rules (AI assumptions):
//   - the clock: 35 s of walls down, then 20 s of walls up, round and round. When walls down runs out the view slides to
//     Heracles, wherever you are, and he lifts every wall he can lift at once (the clock and the goats wait); the short cuts
//     stay open until he puts them down. He puts them all down with a thump, and every goat within 3 squares faints for a
//     second. He waits if somebody is underneath;
//   - call Heracles (the Call button, C on a keyboard, GNG.call() or { type: "gng-call" } from the app): he comes to you, picks
//     up the nearest wall he can lift and drops it 3 squares away;
//   - Kikos faint and get up after 1 second;
//   - the Nemean lion prowls the lanes; when it roars every goat within 4 squares faints; its ring is 1.6 squares; nothing
//     hurts it and it never eats a goat; it never roars while the walls are up (he is showing off);
//   - the lion runs from you when you walk straight at it with Heracles beside you;
//   - the two-door cave: you and the goats walk straight through; the lion walks in and gets stuck; shut its doors with it
//     inside and it stays inside. Once the lion is shut in, Heracles wears its skin, and goats faint at him instead ("Shut the
//     lion in, then pen the herd before he comes over to show off his outfit");
//   - the one stop: the first time you meet the lion.
//  AI assumptions of this build (not in the design), all in RULES just below:
//   - the design says "Push a boulder into a cave door to shut it", but no map has a boulder next to a cave door, so while the
//     lion is stuck inside you shut a door by walking onto it (a stone rolls across it). A door that a slide or a wall fills
//     counts as shut too. The stones stop only the lion, so a shut cave never cuts the path for you or the goats;
//   - the lion stays stuck in the cave 8 s, then walks out by an open door; stones stay where they were rolled;
//   - goats that step into the lion's ring faint (1 s), then ignore it for 1.5 s; the lion prowls up to 12 steps from its start;
//   - Heracles moves a wall only within 10 squares of you, and only to a square that keeps every goat, shrine and the pen in
//     reach (3 squares away first, then 2 or 4); after a call he walks beside you for 15 s, then goes back to his spot;
//     while the walls are up a call gets "I'm holding them all!"; he walks 5.5 squares a second;
//   - in the lion skin he scares goats that come within 1.4 squares; he shows off his coat beside you for 10 s, then goes home;
//   - the waiting at walls down: he waits for you, the goats following you and the lion; a goat left standing under a wall
//     hops off to the nearest open square;
//   - the sandwich in the opening is drawn in code; the lion skin is drawn in code as a golden mane round his sketch.
// ============================================================
window.GOD = (() => {
  // ---------- Heracles's numbers: easy to change. Seconds and squares. ----------
  const RULES = {
    faint: 1.0,          // Kikos faint and get up after this long (design: "They faint and get up after 1 second")
    thumpFaint: 1.0,     // goats near him faint this long when he puts the walls down (design: "faints for a second")
    upScene: 2.6,        // the walls-up scene: the view rests on Heracles as he lifts them (AI assumption)
    downScene: 2.2,      // the walls-down scene, thump at 1.1 s (AI assumption)
    walk: 5.5,           // how fast Heracles walks, squares a second (AI assumption)
    reach: 10,           // he moves a wall only within this many squares of you (AI assumption)
    carry: 0.9,          // seconds he carries a wall (AI assumption)
    follow: 15,          // after a call he walks beside you this long (AI assumption)
    beside: 2.5,         // "with Heracles beside you": within this many squares of you (AI assumption)
    flee: 4,             // the lion runs when you walk at it from this close (AI assumption)
    fleeSpeed: 1.5,      // ... this many times its prowl speed (AI assumption)
    fleeFor: 1.2,        // ... and keeps running this long after you stop (AI assumption)
    caveStuck: 8,        // the lion stays stuck in the cave this long if you don't shut it in (AI assumption)
    caveCool: 6,         // after it walks out it keeps away from the cave this long (AI assumption)
    ringGrace: 1.5,      // a goat that got up from the lion's ring ignores it this long (AI assumption)
    skinFright: 1.4,     // in the lion skin he scares goats this close (AI assumption)
    showOff: 10,         // he shows off his new coat beside you this long, then goes home (AI assumption)
    think: 0.25          // how often Heracles works out his way to you (AI assumption)
  };
  let E = null, L = null, her = null, lion = null, scene = null, met = false, waiting = false, skin = false, called = false;
  let wallArt = [], pushPic = new Map(), caves = [], stones = new Set(), lionHome = new Set(), herField = [], fieldT = 0;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine";
  const up = () => E && E.phaseId === "up" && !(scene && scene.k === "down" && scene.fallen);
  const tileOf = o => E.idx(o.x, o.y);
  // how high the lifted walls hang (0 down on their squares, 1 all the way up): they rise in the walls-up scene, as he lifts them
  const rise = () => !E ? 0 : scene && scene.k === "up" ? Math.max(0, Math.min(1, (scene.t - 1.2) / .8)) : up() ? 1 : 0;
  // the lion keeps to the paths (and the cave, and the lifted walls' squares while they are up)
  const lionOK = t => t === "floor" || t === "mud" || t === "cave" || (t === "lift" && up() && !waiting);
  // Heracles walks the paths, hops fences like you, walks past shrines, and under the lifted walls while they are up
  const herPass = i => { const t = E.grid[i]; return !(E.push && E.push.has(i)) && (t === "floor" || t === "mud" || t === "cave" || t === "fence" || t === "shrine" || (t === "lift" && up())); };

  // which of Kelly's pictures (and the design's stand-ins) stands on each wall square (design page A)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.down.walls;
    wallArt = []; pushPic = new Map(); caves = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "column", src: A.columns[pick(A.columns.length, x, y)] };
      else if (c === "#") { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] }; }
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "C") caves.push({ i, x: x + .5, y: y + .5 });
    }
  }
  // a slide keeps its picture when it moves (the engine moves one at a time)
  function mapChanged() {
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
  }
  // ---------- the lion's patrol ----------
  function homeLion() {
    if (!lion) return;
    lionHome = E.homeAround(lion, L.lion.range, lionOK);
    for (const s of stones) lionHome.delete(s);
    if (lion.caveCool > 0) for (const c of caves) lionHome.delete(c.i);
    if (!lionHome.has(lion.ty * E.W + lion.tx) || !lionOK(E.grid[lion.ty * E.W + lion.tx])) { lion.tx = Math.floor(lion.x); lion.ty = Math.floor(lion.y); }
  }
  const doorsOf = c => N4.map(([dx, dy]) => (Math.floor(c.y) + dy) * E.W + Math.floor(c.x) + dx).filter(n => lionOK(E.grid[n]) || E.grid[n] === "lift" || stones.has(n));
  const doorShut = d => stones.has(d) || (E.push && E.push.has(d)) || !lionOK(E.grid[d]);
  function lionStep(dt) {
    const S = L.lion, hero = E.hero;
    // the lion runs from you when you walk straight at it with Heracles beside you (design)
    if (her && E.dist(her, hero) < RULES.beside && E.dist(hero, lion) < RULES.flee) {
      const sp = Math.hypot(hero.vx, hero.vy), dx = lion.x - hero.x, dy = lion.y - hero.y, d = Math.hypot(dx, dy) || 1;
      if (sp > 0.8 && (hero.vx * dx + hero.vy * dy) / (sp * d) > 0.6) { if (lion.fleeT <= 0) E.pop(lion.x, lion.y, "eek!"); lion.fleeT = RULES.fleeFor; }
    }
    const fleeing = lion.fleeT > 0;
    if (fleeing) lion.fleeT = Math.max(0, lion.fleeT - dt);
    const speed = S.speed * (fleeing ? RULES.fleeSpeed : 1);
    const gx = lion.tx + .5, gy = lion.ty + .5, dx = gx - lion.x, dy = gy - lion.y, d = Math.hypot(dx, dy), mv = speed * dt * E.groundPace(lion);
    if (Math.abs(dx) > .05) lion.face = Math.sign(dx);
    if (d > mv) { lion.x += dx / d * mv; lion.y += dy / d * mv; return; }
    lion.x = gx; lion.y = gy;
    // arrived on a square: into the cave?
    if (E.grid[lion.ty * E.W + lion.tx] === "cave" && lion.caveCool <= 0) { enterCave(); return; }
    if (fleeing) {   // away from you: the open square farthest from the shepherd (never back toward you)
      let best = null, bd = -1;
      for (const [ox, oy] of N4) { const nx = lion.tx + ox, ny = lion.ty + oy, n = ny * E.W + nx;
        if (!lionOK(E.tileAt(nx, ny)) || stones.has(n) || (E.push && E.push.has(n))) continue;
        const dd = Math.hypot(nx + .5 - hero.x, ny + .5 - hero.y); if (dd > bd) { bd = dd; best = [nx, ny]; } }
      if (best && bd > Math.hypot(lion.x - hero.x, lion.y - hero.y) - .2) { lion.px = lion.tx; lion.py = lion.ty; lion.tx = best[0]; lion.ty = best[1]; return; }
      lion.fleeT = 0;   // cornered: it stops running
    }
    if (!lionHome.has(lion.ty * E.W + lion.tx)) homeLion();
    E.pickStep(lion, lionHome, lionOK);
    const n = lion.ty * E.W + lion.tx; if (stones.has(n) || (E.push && E.push.has(n))) { lion.tx = Math.floor(lion.x); lion.ty = Math.floor(lion.y); }
  }
  function enterCave() {
    const c = caves.find(c => c.i === tileOf(lion)); if (!c) return;
    lion.cave = c; lion.stuckT = RULES.caveStuck; lion.fleeT = 0; lion.x = c.x; lion.y = c.y;
    c.doors = doorsOf(c);
    E.pop(c.x, c.y, "stuck!");
    E.say("The lion walked into the cave and got stuck! Walk onto each door to roll a stone across it and shut him in.");
  }
  function leaveCave() {
    const c = lion.cave, open = c.doors.filter(d => !doorShut(d));
    lion.cave = null; lion.caveCool = RULES.caveCool;
    if (!open.length) return;
    const d = open[(Math.random() * open.length) | 0];
    lion.px = Math.floor(c.x); lion.py = Math.floor(c.y); lion.tx = d % E.W; lion.ty = (d / E.W) | 0;
    homeLion();
    E.say("The lion got out of the cave.");
  }
  function shutIn() {
    lion.shut = true; lion.stuckT = 0; lion.roarT = 0; skin = true;
    E.popBig(lion.x, lion.y, "SHUT IN!"); E.shake = .3;
    E.say("The lion is shut in the cave! Heracles is wearing its skin now, and goats faint at him. Pen the herd before he comes over to show it off.");
    if (her) { her.mode = "show"; her.t = RULES.showOff; E.speak("coat", her); }
  }
  // ---------- Heracles ----------
  function fieldFrom(starts, pass) {   // steps from the given squares, over squares pass() allows
    const W = E.W, H = E.H, d = new Array(W * H).fill(1e9), q = [];
    for (const s of starts) { d[s] = 0; q.push(s); }
    for (let k = 0; k < q.length; k++) { const c = q[k], cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of N4) { const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || d[n] <= d[c] + 1 || !pass(n)) continue; d[n] = d[c] + 1; q.push(n); } }
    return d;
  }
  function herMove(field, to, dt, speed) {   // a step downhill on a field; true once there
    const tg = E.downhill(her, field, to), dx = tg.x - her.x, dy = tg.y - her.y, d = Math.hypot(dx, dy);
    if (d < .02) return true;
    const mv = Math.min(d, speed * dt); her.x += dx / d * mv; her.y += dy / d * mv; if (Math.abs(dx) > .05) her.face = Math.sign(dx);
    return false;
  }
  // a square to drop a wall on: about `L.heracles.lift` steps from it, plain path, nobody standing there, and the level still
  // finishable (every goat, shrine and the pen still in reach, with the walls up or down: the push guard's own test)
  function dropSpot(from) {
    const W = E.W, d = fieldFrom([from], i => ["floor", "mud"].includes(E.grid[i]) && !(E.push && E.push.has(i)));
    const want = L.heracles.lift, hero = E.hero, avoid = new Set(caves.flatMap(c => c.doors || doorsOf(c)));
    for (const k of [want, want - 1, want + 1]) {
      const cands = [];
      for (let i = 0; i < d.length; i++) if (d[i] === k && E.push.free(i) && !avoid.has(i) && !(her && i === tileOf(her)) && !(lion && i === tileOf(lion))) cands.push(i);
      cands.sort((a, b) => Math.hypot(b % W + .5 - hero.x, ((b / W) | 0) + .5 - hero.y) - Math.hypot(a % W + .5 - hero.x, ((a / W) | 0) + .5 - hero.y));
      for (const to of cands) if (liftSafe(from, to)) return to;
    }
    return -1;
  }
  function liftSafe(from, to) {
    const g = E.grid, a = g[from], b = g[to], before = E.push.state();
    g[from] = "floor"; g[to] = "lift";
    const after = E.push.state();
    g[from] = a; g[to] = b;
    for (const v in before.views) { const B = before.views[v], A = after.views[v] || { R: new Set(), G: new Set(), F: new Set() };
      for (const k of before.keys) if (k !== to && B.R.has(k) && !A.R.has(k)) return false;
      for (const t of before.goats) if (B.G.has(t) && !A.G.has(t)) return false;
      for (const t of B.F) if (t !== to && t !== from && !A.F.has(t) && !A.R.has(t)) return false;
    }
    return true;
  }
  function call() {
    if (!E || E.state !== "play" || !her || scene || window.levelPaused || (window.GAME && GAME.stop)) return false;
    if (up()) { E.pop(her.x, her.y, "I'm holding them all!"); E.say("Heracles is holding every wall up. Go under!"); return true; }
    if (her.mode === "go" || her.mode === "carry") return true;
    if (!called) { called = true; E.speak("call", her); }
    her.mode = "come"; her.t = 0; fieldT = 0;
    E.say("You called Heracles. He's coming!");
    return true;
  }
  function liftNearest() {   // he is beside you: the nearest wall he can lift, within reach
    const hero = E.hero, W = E.W; let best = -1, bd = RULES.reach;
    for (let i = 0; i < E.grid.length; i++) if (E.grid[i] === "lift") { const d = Math.hypot(i % W + .5 - hero.x, ((i / W) | 0) + .5 - hero.y); if (d < bd) { bd = d; best = i; } }
    if (best < 0) { E.pop(her.x, her.y, "Nothing to lift!"); E.say("No wall he can lift is near you."); her.mode = "follow"; her.t = RULES.follow; return; }
    her.mode = "go"; her.wall = best; her.wallField = fieldFrom([best], herPass);
  }
  function stepHer(dt) {
    const hero = E.hero;
    if ((fieldT -= dt) <= 0) { fieldT = RULES.think; herField = fieldFrom([tileOf(hero)], herPass); }
    switch (her.mode) {
      case "come": {
        if (E.dist(her, hero) < 1.1) { liftNearest(); break; }
        if (!(herField[tileOf(her)] < 1e8)) { E.puff(her.x, her.y, 8); const s = E.nearestOpen(hero); if (s) { her.x = s.x; her.y = s.y; } E.puff(her.x, her.y, 8); break; }   // no way round: he leaps over
        herMove(herField, hero, dt, RULES.walk); break;
      }
      case "go": {
        if (E.grid[her.wall] !== "lift") { liftNearest(); break; }
        const f = her.wallField, at = tileOf(her);
        if (f[at] <= 1 || !(f[at] < 1e8)) {
          const to = dropSpot(her.wall);
          if (to < 0) { E.pop(her.x, her.y, "It won't fit!"); E.say("Heracles can't find a place to put that wall down."); her.mode = "follow"; her.t = RULES.follow; break; }
          E.grid[her.wall] = "floor"; her.carry = { from: her.wall, to, t: 0 }; her.mode = "carry"; E.shake = .2;
          E.pop(her.x, her.y, "hup!"); E.say("Heracles picked the wall up. The short cut is open!");
          mapChanged(); homeLion(); break;
        }
        herMove(f, { x: her.wall % E.W + .5, y: ((her.wall / E.W) | 0) + .5 }, dt, RULES.walk); break;
      }
      case "carry": {
        const c = her.carry; c.t = Math.min(1, c.t + dt / RULES.carry);
        if (c.t < 1) break;
        if (!E.push.free(c.to)) break;   // somebody is standing there: he waits
        E.grid[c.to] = "lift"; her.carry = null; her.mode = "follow"; her.t = RULES.follow; E.shake = .3;
        E.puff(c.to % E.W + .5, ((c.to / E.W) | 0) + .5, 8); E.pop(c.to % E.W + .5, ((c.to / E.W) | 0) + .5, "thump!");
        mapChanged(); homeLion(); break;
      }
      case "follow": case "show": {
        if ((her.t -= dt) <= 0) { her.mode = "back"; her.homeField = fieldFrom([her.home], herPass); break; }
        if (E.dist(her, hero) > 1.3 && herField[tileOf(her)] < 1e8) herMove(herField, hero, dt, RULES.walk * (her.mode === "show" ? .55 : 1));
        break;
      }
      case "back": {
        const f = her.homeField; if (!f || !(f[tileOf(her)] < 1e8) || f[tileOf(her)] === 0) { her.mode = "home"; break; }
        herMove(f, { x: her.home % E.W + .5, y: ((her.home / E.W) | 0) + .5 }, dt, RULES.walk * .6); break;
      }
      default: break;   // "home" and "hold": he stands where he is
    }
  }
  // ---------- walls down: he puts them all down with a thump ----------
  function underneath() {
    const onLift = o => E.grid[tileOf(o)] === "lift";
    return onLift(E.hero) || E.flock.some(onLift) || (lion && !lion.cave && (onLift(lion) || E.grid[lion.ty * E.W + lion.tx] === "lift"));
  }
  function thump() {
    scene.fallen = true; E.shake = .6;
    // a goat left standing under a wall hops off to the nearest open square (AI assumption)
    for (const g of E.goats) if (live(g) && E.grid[tileOf(g)] === "lift") { const to = E.nearestOpen(g, t => t === "lift"); if (to) { g.x = to.x; g.y = to.y; } }
    let n = 0;
    if (her) for (const g of E.goats) {
      if (!live(g) || g.st === "fainted" || E.safeTile(E.tileAt(g.x, g.y)) || E.dist(g, her) > L.heracles.thump) continue;
      E.faint(g, RULES.thumpFaint, true); n++;
    }
    if (her) { E.popBig(her.x, her.y, "THUMP!"); E.puff(her.x, her.y + .3, 10, 1.6); }
    E.say(n ? `Heracles put the walls down with a thump, and ${n} goat${n === 1 ? "" : "s"} fainted for a second.` : "Heracles put the walls down with a thump.");
  }

  return {
    letters: { L: "lift", C: "cave", E: "floor", M: "floor" },
    pushPlain: "L",
    next: { href: "../themis-v2/", name: "Themis" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(60,30,6,.42)",
    rules: RULES,
    phases: Lv => [
      { id: "down", label: "Walls down", secs: Lv.down, bar: "#4a5a24", pill: "#2c3814", flash: "255,236,190" },
      { id: "up", label: "Walls up", secs: Lv.up, bar: "#8a4b1c", pill: "#5a2e0e", flash: "255,200,120" }
    ],
    parse(c, x, y) {
      if (c === "E") her = { x: x + .5, y: y + .5, home: 0, face: 1, mode: "home", t: 0 };
      if (c === "M") lion = { x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, face: -1, roarT: 0, nextRoar: 0, fleeT: 0, cave: null, stuckT: 0, caveCool: 0, shut: false };
    },
    init(e) {
      callable(false); E = e; L = E.L; scene = null; met = false; waiting = false; skin = false; called = false; stones = new Set(); fieldT = 0; herField = [];
      E.TUNE.faintTime = RULES.faint;   // Kikos get straight back up (this page only)
      pickWalls();
      if (her) { her.home = tileOf(her); her.mode = "home"; }
      if (lion) { lion.nextRoar = L.lion.roarEvery; homeLion(); E.pickStep(lion, lionHome, lionOK); }
      if (window.GNG) window.GNG.call = call;
      mapChanged();
    },
    kindOf: t => t === "lift" ? (up() ? "floor" : "wall") : t === "cave" ? "floor" : t,
    pushMaybeOpen: i => E.grid[i] === "lift",
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !caves.some(c => c.i === i),
    pushBodies: () => [her, lion].filter(Boolean).map(o => ({ x: o.x, y: o.y, r: .32 })),
    mapChanged,
    god: () => her,
    afterOpen() { if (her) { her.mode = "home"; } callable(true); },
    call,

    // ---------- the halves: walls down, then walls up (design page A, "The walls up cycle") ----------
    phaseEnd(id) {
      if (id === "down") {
        if (her && her.carry) { const c = her.carry; E.grid[E.push.free(c.to) ? c.to : c.from] = "lift"; her.carry = null; mapChanged(); }   // a wall in his hands goes down first
        scene = { k: "up", t: 0 }; if (her) her.mode = "hold"; E.speak("watch", her); return true;
      }
      if (id === "up") {
        if (underneath()) {   // "He waits if somebody is underneath."
          if (!waiting) { waiting = true; homeLion(); E.say("Heracles is waiting to put the walls down. Step out from under them!"); }
          return true;
        }
        waiting = false; scene = { k: "down", t: 0 }; E.speak("phew", her); return true;
      }
      return false;
    },
    phaseStart(id) {
      if (id === "up") { E.speak("under", null); E.say("Walls up! Heracles is holding every wall he can lift. Walk under them and take the short cuts."); if (her) her.mode = "hold"; }
      else { E.say("Walls down. Call Heracles and he moves the nearest wall he can lift."); if (her) her.mode = skin ? "back" : "home"; if (her && skin) her.homeField = fieldFrom([her.home], herPass); }
      homeLion(); mapChanged();
    },
    scene: () => !!scene,
    stepScene(dt) {
      const t0 = scene.t; scene.t += dt;
      if (scene.k === "up") { if (t0 < 1.2 && scene.t >= 1.2) { E.shake = .35; if (her) E.puff(her.x, her.y - .6, 10); } if (scene.t > RULES.upScene) { scene = null; E.nextPhase(); } return; }
      if (t0 < 1.1 && scene.t >= 1.1) thump();
      if (scene.t > RULES.downScene) { scene = null; E.nextPhase(); }
    },
    focus: () => scene && her ? her : null,
    barNow: () => scene ? (scene.k === "up" ? "Walls up now" : "Down they come") : waiting ? "He waits" : "",

    // ---------- every frame of play ----------
    step(dt) {
      callable(true);
      if (her) stepHer(dt);
      // near the far end, with a goat following you
      if (E.flock.length && E.hero.x > E.W - 8) E.speak("twice", E.flock[0]);
      if (!lion) return;
      lion.roarT = Math.max(0, lion.roarT - dt); lion.caveCool = Math.max(0, lion.caveCool - dt);
      if (lion.shut) return;
      // the roar: every goat within 4 squares faints (design); never while the walls are up (he is showing off)
      if (!up() && (lion.nextRoar -= dt) <= 0) {
        lion.nextRoar = L.lion.roarEvery; lion.roarT = 1.3; E.shake = .35;
        let n = 0;
        for (const g of E.goats) {
          if (!(g.st === "follow" || g.st === "idle" || g.st === "scatter") || E.safeTile(E.tileAt(g.x, g.y)) || E.dist(g, lion) > L.lion.roar) continue;
          E.faint(g, RULES.faint, true); g.grace = RULES.faint + RULES.ringGrace; n++;
        }
        E.popBig(lion.x, lion.y, "ROAR!");
        E.say(n ? `The lion roared and ${n} goat${n === 1 ? "" : "s"} fainted. Kikos get straight back up.` : "The lion roared.");
      }
      if (lion.cave) {   // stuck in the cave: walk onto each door to shut it
        const c = lion.cave, hi = tileOf(E.hero);
        if (c.doors.includes(hi) && !stones.has(hi)) { stones.add(hi); E.puff(hi % E.W + .5, ((hi / E.W) | 0) + .5, 8); E.pop(hi % E.W + .5, ((hi / E.W) | 0) + .5, "shut!"); }
        if (c.doors.every(doorShut)) { shutIn(); return; }
        if ((lion.stuckT -= dt) <= 0) leaveCave();
        return;
      }
      lionStep(dt);
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // The lion and Heracles never block, push or bounce the shepherd; they are not walls and nothing here moves you.
    },
    goat(g, dt, tile) {
      if (!(g.st === "follow" || g.st === "idle") || g.grace > 0 || E.safeTile(tile)) return false;
      // the lion's ring: a goat that steps into it faints (AI assumption of this build; nothing hurts the lion and it eats nobody)
      if (lion && !lion.shut && E.dist(g, lion) < L.lion.ring) { E.faint(g, RULES.faint, true); g.grace = RULES.faint + RULES.ringGrace; return true; }
      // in the lion skin, goats faint at Heracles instead (design)
      if (skin && her && E.dist(g, her) < RULES.skinFright) { E.faint(g, RULES.faint, true); g.grace = RULES.faint + RULES.ringGrace; E.pop(g.x, g.y, "eek!"); return true; }
      return false;
    },
    // the one stop: the first time you meet the lion (its ring plus 2 squares of you with no wall between, or its ring plus 1
    // square of a goat following you; Persephone version 2's rule)
    meet() {
      if (met || !lion) return null;
      const R = L.lion.ring, m = (E.dist(lion, E.hero) < R + 2 && E.canHear(E.hero, lion)) || E.flock.some(g => E.dist(g, lion) < R + 1);
      if (!m) return null;
      met = true; setTimeout(() => E.say("Call Heracles and walk straight at the lion with him beside you: it runs. Chase it into the cave, then walk onto each door."), 0);
      return { first: "roar", at: lion, rule: "rule" };
    },

    // ---------- the opening: Heracles's lunch (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? her : null,
      food: () => her ? { x: her.x + .7, y: her.y + .25 } : null,
      scent: "rgba(240,200,120,.75)",
      drawFood(f, t) {   // the sandwich (AI assumption: drawn in code until Kelly draws one): bread, lettuce, tomato, a bite out of it
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T + Math.sin(t * 3) * T * .02, w = T * .5, h = T * .12;
        ctx.save(); ctx.lineWidth = Math.max(1, T / 40); ctx.strokeStyle = "#0b0805";
        const slab = (yy, c, hh) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x - w / 2, yy, w, hh, hh / 2); ctx.fill(); ctx.stroke(); };
        slab(y + h * .9, "#e3b064", h);
        ctx.fillStyle = "#6cbf3c"; ctx.beginPath(); for (let k = 0; k <= 8; k++) { const xx = x - w / 2 - T * .03 + k * (w + T * .06) / 8, yy = y + h * .75 + (k % 2 ? T * .05 : 0); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x - w / 2, y + h); ctx.closePath(); ctx.fill(); ctx.stroke();
        slab(y + h * .45, "#e04a3a", h * .6);
        slab(y - h * .2, "#f0c27a", h * .9);
        ctx.fillStyle = "#2c5424"; ctx.beginPath(); ctx.arc(x + w / 2, y - h * .05, h * .55, 0, 7); ctx.fill();   // the bite
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-faint.png",
        text: all ? "Heracles wants to do it again." : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Heracles: "Loud and cheerful. A thump on each word." The lion: "One huge word, then a small one." (design page D)
    // AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "thump") {   // a low drum thump with a bright tick on top
        o.type = "sine"; o.frequency.setValueAtTime(n % 2 ? 150 : 130, t0); o.frequency.exponentialRampToValueAtTime(55, t0 + .16);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.32, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + .2); o.start(t0); o.stop(t0 + .22);
        return true;
      }
      if (kind === "roar") {   // the first word a big growl, then small ones
        const big = n === 0, len = big ? .7 : .14, lfo = AC.createOscillator(), lg = AC.createGain();
        lfo.frequency.value = big ? 23 : 30; lg.gain.value = big ? .12 : .03; lfo.connect(lg); lg.connect(g.gain); lfo.start(t0); lfo.stop(t0 + len + .02);
        o.type = "sawtooth"; o.frequency.setValueAtTime(big ? 95 : 160, t0); o.frequency.linearRampToValueAtTime(big ? 70 : 140, t0 + len);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(big ? .2 : .06, t0 + .04); g.gain.exponentialRampToValueAtTime(.0001, t0 + len); o.start(t0); o.stop(t0 + len + .02);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floors = [].concat(A.floor), mud = E.art(A.mud), liftIm = E.art(A.lift), caveIm = E.art(A.cave), isUp = rise() > 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        const floor = k === "mud" && mud ? mud : E.art(floors[E.tileHash(x, y) % floors.length]);
        if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = "#c9b57a"; ctx.fillRect(px, py, T + .5, T + .5); }
        if (k === "lift") {   // down: the wall stands here; up: its shadow, the wall hangs over it (drawOver)
          if (isUp) { ctx.fillStyle = "rgba(11,8,5,.22)"; ctx.beginPath(); ctx.ellipse(px + T / 2, py + T * .62, T * .42, T * .2, 0, 0, 7); ctx.fill(); }
          else if (liftIm) ctx.drawImage(liftIm, px, py, T + .5, T + .5); else { ctx.fillStyle = "#6a3fa0"; ctx.fillRect(px, py, T + .5, T + .5); }
          continue;
        }
        if (k === "cave") { if (caveIm) ctx.drawImage(caveIm, px, py, T + .5, T + .5); continue; }
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px + T * .02, py + T * .02, T * .96, T * .96); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#4f6a2a"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      drawKit();
      // the stones rolled across the cave's doors (they stop only the lion): a boulder pressed into the doorway
      const st = E.art(A.stone);
      for (const s of stones) { const c = caves.find(c => c.doors && c.doors.includes(s)); if (!c) continue;
        const sx = s % W + .5, sy = ((s / W) | 0) + .5, mx = (sx + c.x) / 2, my = (sy + c.y) / 2;
        E.shadow(mx * T, (my + .25) * T, T * .3); E.drawFit(st, (mx - .32) * T, (my - .32) * T, T * .64, T * .64); }
      // the lion's ring (1.6 squares): goats inside it faint
      if (lion && !lion.shut && E.state !== "ready") { ctx.save(); ctx.fillStyle = "rgba(190,120,10,.08)"; ctx.strokeStyle = "rgba(190,120,10,.75)"; ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = -E.time * T * .25;
        ctx.beginPath(); ctx.arc(lion.x * T, lion.y * T, L.lion.ring * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    },
    drawables() {
      const out = [];
      if (lion) out.push({ y: lion.y - .01, d: drawLion });
      if (her) out.push({ y: her.y + .02, d: drawHeracles });
      return out;
    },
    drawOver() {
      const { ctx, T, W } = E, A = E.assets, liftIm = E.art(A.lift);
      // while the walls are up they hang in the air over their squares
      if (rise() > 0 && E.state !== "ready") {
        const lift = rise(), bob = Math.sin(E.time * 2) * T * .03 * lift;
        ctx.save(); ctx.globalAlpha = .9;
        for (let i = 0; i < E.grid.length; i++) if (E.grid[i] === "lift") { const px = (i % W) * T, py = ((i / W) | 0) * T - T * .55 * lift + bob;
          if (liftIm) ctx.drawImage(liftIm, px + T * .08, py + T * .08, T * .84, T * .84); }
        ctx.restore();
      }
      // a wall in Heracles's hands, on its way to where he drops it
      if (her && her.carry) { const c = her.carry, fx = c.from % W + .5, fy = ((c.from / W) | 0) + .5, tx = c.to % W + .5, ty = ((c.to / W) | 0) + .5, k = c.t;
        const x = fx + (tx - fx) * k, y = fy + (ty - fy) * k - Math.sin(k * Math.PI) * 1.1;
        E.shadow(x * T, (fy + (ty - fy) * k + .3) * T, T * .3); if (liftIm) E.drawFit(liftIm, (x - .42) * T, (y - .42) * T, T * .84, T * .84); }
      if (lion && lion.roarT > 0) {   // the roar rings out to 4 squares
        const k = 1 - lion.roarT / 1.3; ctx.save(); ctx.strokeStyle = `rgba(200,130,10,${1 - k})`; ctx.lineWidth = Math.max(2, T / 10);
        ctx.beginPath(); ctx.arc(lion.x * T, lion.y * T, L.lion.roar * T * k, 0, 7); ctx.stroke(); ctx.restore();
      }
      if (lion && lion.cave && !lion.shut) {   // how long it stays stuck
        const x = lion.x * T, y = (lion.y - .75) * T; ctx.save(); ctx.strokeStyle = "rgba(242,194,48,.95)"; ctx.lineWidth = Math.max(2, T / 14);
        ctx.beginPath(); ctx.arc(x, y, T * .2, -Math.PI / 2, -Math.PI / 2 + 6.283 * lion.stuckT / RULES.caveStuck); ctx.stroke(); ctx.restore();
      }
    },
    // the autopilot check (/home/user/scripts/forkbot2.js) asks this, never the game: with any goat following, lead it to a
    // shrine or the pen first (the long grove's log fences otherwise make the autopilot drop a lone goat at a fence again and again)
    bot: { goal: () => E && E.flock.length ? (i => E.grid[i] === "pen" || E.grid[i] === "shrine") : null },
    peek: () => ({ heracles: her && { x: her.x, y: her.y, mode: her.mode, t: her.t, carry: her.carry && { ...her.carry } }, lion: lion && { x: lion.x, y: lion.y, cave: lion.cave ? lion.cave.i : null, stuckT: lion.stuckT, shut: lion.shut, fleeT: lion.fleeT, roarT: lion.roarT, nextRoar: lion.nextRoar },
      scene: scene && { ...scene }, up: E && up(), waiting, met, skin, stones: [...stones], caves: caves.map(c => ({ i: c.i, x: c.x, y: c.y, doors: c.doors || doorsOf(c) })),
      lifts: E ? E.grid.map((t, i) => t === "lift" ? i : -1).filter(i => i >= 0) : [], pushPic: [...pushPic], actors: { her, lion },
      // test helpers: put the lion in a cave, or Heracles beside you (used by the browser checks, never by the game)
      testCave: i => { const c = caves[i || 0]; if (!c || !lion) return; lion.x = c.x; lion.y = c.y; lion.tx = Math.floor(c.x); lion.ty = Math.floor(c.y); lion.caveCool = 0; enterCave(); },
      testBeside: () => { if (her) { her.x = E.hero.x; her.y = E.hero.y; her.mode = "follow"; her.t = RULES.follow; } } })
  };

  // the Call button shows only while you play (not in the opening): body.callable
  function callable(on) { const b = typeof document === "object" && document.body; if (b && b.classList && b.classList.contains("callable") !== on) b.classList.toggle("callable", on); }
  function drawKit() {   // the pen, the lion altars, the log fences and the three kinds of slide (each slide keeps its own picture)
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
  function drawHeracles() {   // the design's sketch, until he is drawn; a golden mane once he wears the lion skin; a wall over his head while he holds them up
    const { ctx, T } = E, x = her.x * T, y = her.y * T, im = E.art(ASSETS.sprites.heracles.frames[0]), bob = her.mode === "come" || her.mode === "go" || her.mode === "back" ? Math.abs(Math.sin(E.time * 9)) * T * .05 : 0;
    E.shadow(x, y + T * .34, T * .4);
    if (skin) { ctx.save(); ctx.fillStyle = "#d9a21f"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30); ctx.beginPath();
      for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283, r = T * (k % 2 ? .6 : .8); ctx.lineTo(x + Math.cos(a) * r, y - T * .08 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.translate(x, y - bob);
    if (her.face < 0) ctx.scale(-1, 1);
    if (im) E.drawFit(im, -T * .62, -T * .66, T * 1.24, T * 1.24); else { ctx.fillStyle = "#c8742a"; ctx.beginPath(); ctx.arc(0, 0, T * .45, 0, 7); ctx.fill(); }
    ctx.restore();
    if (her.mode === "hold" && rise() > 0) { const li = E.art(E.assets.lift); if (li) E.drawFit(li, x - T * .3, y - T * 1.25 + Math.sin(E.time * 3) * T * .04, T * .6, T * .6); }
  }
  function drawLion() {   // the design's sketch, until it is drawn; inside its cave when it is stuck or shut in
    const { ctx, T } = E, inCave = !!lion.cave || lion.shut, x = lion.x * T, y = lion.y * T, im = E.art(ASSETS.sprites.lion.frames[0]);
    const s = inCave ? .9 : 1.2, step = !inCave && E.state === "play" ? Math.abs(Math.sin(E.time * 8)) * T * .04 : 0;
    if (!inCave) E.shadow(x, y + T * .32, T * .42);
    ctx.save(); ctx.translate(x, y - step); if (lion.face > 0) ctx.scale(-1, 1);
    if (inCave) ctx.globalAlpha = .9;
    if (im) E.drawFit(im, -T * s / 2, -T * s / 2 - T * .08, T * s, T * s); else { ctx.fillStyle = "#d9a21f"; ctx.beginPath(); ctx.arc(0, 0, T * .45, 0, 7); ctx.fill(); }
    ctx.restore();
    if (lion.shut) { ctx.save(); ctx.font = `800 ${T * .26}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = Math.max(1.5, T / 30); ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#fbf6e6";
      ctx.strokeText("shut in", x, y - T * .62); ctx.fillText("shut in", x, y - T * .62); ctx.restore(); }
  }
})();

// the Call button and the app's call (this level only): call Heracles
addEventListener("keydown", e => { if (!e.repeat && (e.key === "c" || e.key === "C") && window.GOD && GOD.call()) e.preventDefault(); });
addEventListener("message", e => { const d = e && e.data; if (d && typeof d === "object" && d.type === "gng-call" && window.GOD) GOD.call(); });
(() => {
  const b = typeof document === "object" && document.getElementById ? document.getElementById("callBtn") : null;
  if (b && b.addEventListener) b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (window.GOD) GOD.call(); });
})();
