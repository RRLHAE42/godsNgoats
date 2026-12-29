// ============================================================
//  HADES, CERBERUS BOSS (Dec 29): a copy of Hades with skeleton goats (hades-bones/, kept as it was) with Cerberus reworked.
//  Kelly (Dec 29, voice, 9:22 to 9:24 AM):
//   "I think we should change Cerberus from eating the goats to herding the goats."
//   "Okay, so Cerberus will herd the goats because he's a helpful good boy. But whether they're skeletons or not."
//   "No, Cerberus herds them all in the opposite direction unless you get, I don't know, is it a bone or something that makes
//    him follow you?" ... "Yeah, but he goes and picks them up one at a time. So he kind of ends up with a herd while you do
//    something. And then you gotta, he's like your final boss, if you will." Bone or honey cake: "Honey cake."
//   Told that in the Aeneid the Sibyl throws Cerberus a drugged honey cake and he passes out: "Oh, well, if that's the myth,
//    then you should feed him the cake so he passes out. And then you get the [goats] back."
//  So: Cerberus eats nobody. He goes round the map and collects goats one at a time, skeletons or fur alike; his herd follows
//  him and he keeps it away from the pen. You find the honey cake and walk into him carrying it: he passes out, and the goats
//  he collected walk back to you (the coordinating session's reading, told Kelly), and you lead them home.
//  AI assumptions of this build (each is a named constant in CERB below, or a number in levels.js `cerberus`):
//   - he collects loose goats only (standing about or scattered), never one following you, one fainted, one in the pen or on
//     a shrine; he picks the nearest by his own paths, walks to it, takes it, stops a moment, then the next;
//   - with nobody left to collect he takes his herd to his den, the paths farthest from the pen that he can reach, and strolls
//     there; he keeps to plain paths and mud (no lava, fences, shrines or pen), so his herd never ends up somewhere you can't
//     reach;
//   - his herd follows his trail, spaced out, and never drops a goat; a goat that falls behind walks his paths to him;
//   - you can't take goats out of his herd yourself; a shrine or the pen doesn't take them either (only goats following you);
//   - walk into his ring without the cake and he trots off with his herd for a moment; if goats are following you he barks
//     too and they scatter (then they're loose, and he may collect them); no eating;
//   - his howl stays: goats near him scatter, yours too, and by accident one goat slips out of his own herd;
//   - one honey cake per map, placed in a pocket away from the start; carry it into his ring and he eats it and passes out
//     for `sleep` seconds; his goats walk to you and follow you as usual (a long line still drops goats); when he wakes he
//     starts collecting again and a new honey cake waits where the first one was;
//   - Hades' power-up (10 s, while Persephone is here) now means Cerberus can't collect glowing goats, and his bark and howl
//     can't scatter them.
//  Kelly's older rules and the skeleton goats are unchanged from hades-bones/ (see that file's notes, kept below).
// ------------------------------------------------------------
//  HADES, SKELETON GOATS (Dec 29): a copy of Hades version 2 (hades-v2/, kept as it was) with one change.
//  Kelly (Dec 29, voice): "Oh, so this means in Hades' world they should just all be skeletons. And then when Persephone
//   shows up, they toggle back to the other style of goat."
//   - While Hades is alone every goat is a skeleton (Kelly's Hades skeleton set). When Persephone arrives they turn back into
//     the regular goat (assets.js, REGULAR_GOAT), and back to skeletons when she leaves.
//   - AI assumptions: goats in the pen follow the same rule; the goats change when she appears in the arrival scene (2.1 s
//     in), with a small puff on each goat.
//   - Kelly's older power-up, "all the goats turn to skeletons for 10 seconds", comes only in the together half: still 10 s,
//     drawn with a green ghost-fire glow and rising sparks (AI assumption: the look). It blinks in its last 2 seconds.
//  HADES, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD).
//  Kelly's rules (Dec 23, her words), kept from the Hades level:
//   - "when he's alone, his heart breaks, he poofs out of the frame" (his heart breaks, he poofs out, and the view slides to
//     him as he comes back with Persephone; the clock and the goats wait);
//   - thorns when Persephone's gone (thorns stand only in the lanes, and turn to leaves when she comes);
//   - lava "bright pink when they first show up, and then... hardened over" (pink 4 s, then you can walk across it);
//   - Cerberus "When he howls, the goats scatter... just like the siren" (kept; the eating is gone since Dec 29);
//   - power-up "all the goats turn to skeletons for 10 seconds".
//  The design's (AI assumptions): 35 s alone, 25 s together, round and round; when she leaves the lava melts again, and a goat
//  still standing on it hops off the nearest side and faints; Cerberus' ring 1.6 squares.
// ============================================================
window.GOD = (() => {
  // ---------- skeleton goats (Dec 29): the switches ----------
  const SKELETONS_ALONE = true;      // Kelly: while Hades is alone, every goat is a skeleton
  const PEN_GOATS_TOO = true;        // AI assumption: goats already in the pen change with the rest
  const SWITCH_AT = 2.1;             // AI assumption: seconds into the arrival scene, when Hades and Persephone appear
  const POOF_ON_SWITCH = true;       // AI assumption: a small puff on each goat as it changes
  const POWER_UP_IN = { alone: false, together: true };   // the 10 s power-up comes only while Persephone is here
  const GLOW = "110,255,150";        // AI assumption: the power-up's ghost-fire glow (Hades' green fire walls)
  // ---------- Cerberus the herder (Dec 29): the switches (all AI assumptions; the per-map numbers are in levels.js) ----------
  const CERB = {
    COLLECT_RANGE: 0.75,   // squares: how close he gets to a goat to take it into his herd
    PICK_PAUSE: 0.8,       // seconds he stands after taking each goat ("one at a time")
    RETHINK: 0.5,          // seconds between looks for the nearest loose goat
    HERD_GAP: 0.62,        // squares between goats in his herd, along his trail
    HERD_SNAP: 1.3,        // a herd goat farther than this from its place on his trail walks his paths to him instead
    TROT_SECS: 2.5,        // walk into his ring without the cake: he trots off for this long
    TROT_PACE: 1.6,        // times his speed while he trots off
    BARK: true,            // ... and if goats are following you, he barks and they scatter
    BARK_REACH: 3.5,       // squares from you: your followers this close scatter at the bark
    BARK_EVERY: 3,         // seconds before he can bark again
    HOWL_SLIPS: 1,         // goats that slip out of his own herd at a howl (by accident); the rest of his herd is used to it
    HOWL_SLIP_FROM: 3,     // ... only once his herd is this big (he can't watch them all)
    CAKE_REACH: 0.75,      // squares: how close you walk to the honey cake to pick it up
    CAKE_BACK: true,       // when he wakes up, a new honey cake waits where the first one was
    RETURN_SECS: 8,        // after he passes out, his goats walk to you for up to this long (then they wait where they are)
    RETURN_PACE: 0.75,     // times the goats' follow speed, while they walk to you
    GLOW_SAFE: true,       // Hades' power-up: he can't collect glowing goats, and his bark and howl can't scatter them
    ZZZ: "#6a2fb0"   // the sleep letters' color
  };
  let fur = false;                   // true while the goats are the regular goat (Persephone is here)
  const tinted = new Map();          // the power-up's green copies of the skeleton pictures, made once each
  let E = null, L = null, hades = null, cerb = null, hadesHome = new Set();
  let pinkT = 0, boneT = 0, scene = null, bonesDone = false, met = false, rivers = [], wallArt = [];
  // Cerberus' own state
  let herd = [], dogTrail = [], den = null, denHome = new Set(), penField = [], fieldCache = { key: "", f: null }, heroField = null, heroFieldT = 0, heroFieldK = "";
  let cake = null, cakeHeld = false, cakeEver = false, mapVer = 0, stats = null;
  const together = () => E.phaseId === "together";
  const lavaHot = () => !together() || pinkT > 0;
  const R = () => L.cerberus.radius;
  const C = () => L.cerberus;
  const glowing = () => CERB.GLOW_SAFE && boneT > 0;
  const asleep = () => !!cerb && cerb.sleepT > 0;

  // every river on the map, squared to the tiles; its size picks Kelly's art (small 2 x 2, medium 4 x 2, large 6 x 3)
  function findRivers() {
    const seen = new Set(), out = [], W = E.W, H = E.H;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (L.map[y][x] !== "O" || seen.has(y * W + x)) continue;
      let x0 = x, y0 = y, x1 = x, y1 = y; const q = [[x, y]]; seen.add(y * W + x);
      while (q.length) {
        const [a, b] = q.pop(); x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && L.map[ny][nx] === "O" && !seen.has(ny * W + nx)) { seen.add(ny * W + nx); q.push([nx, ny]); } }
      }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, n = w * h;
      out.push({ x: x0, y: y0, w, h, size: n <= 4 ? "small" : n <= 8 ? "medium" : "large" });
    }
    return out;
  }
  // which of Kelly's wall pictures stands on each wall square (the design's formula; see assets.js)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.alone.walls, pick = (list, x, y) => list[(x * 7 + y * 13 + (x * y) % 5) % list.length];
    wallArt = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x];
      if (c === "X") wallArt[y * W + x] = { kind: "column", src: pick(A.columns, x, y) };
      else if (c === "#") {
        const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1;
        if (edge) wallArt[y * W + x] = { kind: "edge", src: pick(A.edge, x, y) };
        else if ((y === 1 || y === 3 || y === 5) && x >= 5) wallArt[y * W + x] = { kind: "lane" };
        else wallArt[y * W + x] = { kind: "inside", src: pick(A.inside, x, y) };
      }
    }
  }

  // ---------- Cerberus' paths (Dec 29) ----------
  // he keeps to plain paths and mud, as before: no lava (hot or cooled), fences, rivers, shrines, the pen or a pushable wall
  const dogTile = i => i >= 0 && i < E.W * E.H && E.walks(E.grid[i]) && !(E.push && E.push.has(i));
  function bfs(from, ok) {   // steps from one square (or a list of squares) to every square `ok` lets you walk
    const W = E.W, H = E.H, d = new Array(W * H).fill(1e9), q = [].concat(from).filter(i => i >= 0);
    for (const i of q) d[i] = 0;
    for (let k = 0; k < q.length; k++) {
      const c = q[k], cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || d[n] <= d[c] + 1 || !ok(n)) continue;
        d[n] = d[c] + 1; q.push(n);
      }
    }
    return d;
  }
  const at = o => E.idx(o.x, o.y);
  function fieldTo(i) {   // a distance field on his paths toward square i (kept until the map changes or i does)
    const key = mapVer + ":" + i;
    if (fieldCache.key !== key) fieldCache = { key, f: bfs(i, dogTile) };
    return fieldCache.f;
  }
  // where he can stand to take a goat: its own square, or a path square next to it
  function standFor(g) {
    const i = at(g); if (dogTile(i)) return i;
    const W = E.W; let best = -1, bd = 9;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = i + dy * W + dx, cx = (n % W) + .5, cy = ((n / W) | 0) + .5;
      const d = Math.hypot(cx - g.x, cy - g.y); if (dogTile(n) && d < bd) { bd = d; best = n; } }
    return best;
  }
  // his den: the squares he can reach that are farthest from the pen (Kelly: he herds them "in the opposite direction")
  function findDen() {
    if (!cerb) return;
    const W = E.W, pens = []; for (let i = 0; i < W * E.H; i++) if (E.grid[i] === "pen") pens.push(i);
    penField = bfs(pens, i => !E.goatBlocks(E.grid[i]) || E.grid[i] === "lava");   // walking from the pen, lava counted as path
    const mine = bfs(at(cerb), dogTile);
    let best = -1, bd = -1;
    for (let i = 0; i < mine.length; i++) if (mine[i] < 1e9 && penField[i] < 1e9 && penField[i] > bd) { bd = penField[i]; best = i; }
    if (best < 0) best = at(cerb);
    den = { x: best % W + .5, y: ((best / W) | 0) + .5, i: best };
    denHome = E.homeAround(den, C().range, t => E.walks(t));
  }
  function mapChanged() { mapVer++; if (cerb) findDen(); }

  // ---------- Cerberus' herd ----------
  function addToHerd(g) {
    const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
    g.st = "herded"; g.fear = 0; g.grace = 0; herd.push(g); stats.collected++;
    E.pop(g.x, g.y, "woof!");
    E.say(`Cerberus herded a goat. He has ${herd.length}.`);
    E.speak("herd", cerb);
  }
  function freeHerd() {   // he passed out: his goats walk back to you (AI assumption: the coordinating session's reading)
    for (const g of herd) if (g.st === "herded") { g.st = "homing"; g.t = CERB.RETURN_SECS; g.fear = 0; E.pop(g.x, g.y, "baa!"); }
    herd = []; dogTrail = [{ x: cerb.x, y: cerb.y }];
  }
  function dogTrailPoint(back) {
    let acc = 0; const tr = dogTrail;
    for (let i = tr.length - 1; i > 0; i--) {
      const a = tr[i], b = tr[i - 1], s = Math.hypot(a.x - b.x, a.y - b.y);
      if (acc + s >= back) { const k = (back - acc) / s; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; }
      acc += s;
    }
    return tr[0] || cerb;
  }
  // walk him one step toward square i along his paths; true once he stands on it
  function dogGo(i, speed, dt) {
    const f = fieldTo(i), here = at(cerb), to = { x: i % E.W + .5, y: ((i / E.W) | 0) + .5 };
    if (f[here] >= 1e9) return true;   // he can't get there from here (the map changed): give up on it
    const tg = f[here] === 0 ? to : E.downhill(cerb, f, to), dx = tg.x - cerb.x, dy = tg.y - cerb.y, d = Math.hypot(dx, dy);
    const mv = speed * dt * E.groundPace(cerb);
    if (d <= mv) { cerb.x = tg.x; cerb.y = tg.y; } else { cerb.x += dx / d * mv; cerb.y += dy / d * mv; }
    if (Math.abs(dx) > .02) cerb.face = Math.sign(dx);
    return f[here] === 0 && d <= mv;
  }
  // the nearest loose goat he can walk to (none while the goats glow)
  function nextGoat() {
    if (glowing()) return null;
    const mine = bfs(at(cerb), dogTile); let best = null, bd = 1e9;
    for (const g of E.goats) {
      if (!(g.st === "idle" || g.st === "scatter") || E.safeTile(E.tileAt(g.x, g.y))) continue;
      const s = standFor(g); if (s < 0 || mine[s] >= bd) continue;
      bd = mine[s]; best = { g, s };
    }
    return best;
  }
  // the bark (Dec 29, AI assumption): your followers near you scatter; they are loose then, so he may collect them
  function bark() {
    let n = 0;
    for (const g of [...E.flock]) {
      if (E.dist(g, E.hero) > CERB.BARK_REACH || E.safeTile(E.tileAt(g.x, g.y))) continue;
      E.flock.splice(E.flock.indexOf(g), 1);
      g.st = "scatter"; g.spot = E.scatterSpot(g); g.t = C().scatter; g.fear = Math.min(90, g.fear + 30); n++;
    }
    if (n) { stats.barks++; E.popBig(cerb.x, cerb.y - .4, "WOOF!"); E.shake = .3; E.say(`Cerberus barked and ${n} of your goat${n === 1 ? "" : "s"} scattered! Bring him the honey cake.`); E.speak("nocake", cerb); }
    return n;
  }
  function fallAsleep() {
    cakeHeld = false; cake = null; stats.fed++;
    cerb.sleepT = C().sleep; cerb.mode = "sleep"; cerb.trotT = 0; cerb.howlT = 0; cerb.target = null;
    E.popBig(cerb.x, cerb.y - .5, "Z z z"); E.puff(cerb.x, cerb.y - .2, 8, 1.2); E.shake = .25;
    const n = herd.length; freeHerd();
    E.say(n ? `Cerberus ate the honey cake and passed out. ${n} goat${n === 1 ? " is" : "s are"} coming back to you!` : "Cerberus ate the honey cake and passed out.");
    E.speak("nap", cerb);
  }
  function wakeUp() {
    cerb.sleepT = 0; cerb.mode = "look"; cerb.thinkT = 0; cerb.nextHowl = C().howlEvery; stats.woke++;
    E.popBig(cerb.x, cerb.y - .5, "WOOF?"); E.shake = .2;
    if (CERB.CAKE_BACK && C().cake) placeCake();
    E.say(CERB.CAKE_BACK ? "Cerberus woke up and is herding again. A new honey cake waits where you found the first." : "Cerberus woke up and is herding again.");
    E.speak("wake", cerb);
  }
  function placeCake() { const [x, y] = C().cake; cake = { x: x + .5, y: y + .5 }; }
  function heroPaths(kind) {   // a distance field from the shepherd (refreshed four times a second)
    if (!heroField || heroFieldK !== kind || E.time - heroFieldT > .25) {
      heroField = bfs(at(E.hero), kind === "hero" ? (i => !E.heroBlocks(E.grid[i])) : (i => !E.goatBlocks(E.grid[i]))); heroFieldT = E.time; heroFieldK = kind;
    }
    return heroField;
  }

  // ---------- every frame: Cerberus ----------
  function stepCerberus(dt) {
    const hero = E.hero, near = E.dist(hero, cerb) < R();
    herd = herd.filter(g => g.st === "herded");   // a goat that fainted (the lava melting) or scattered has left his herd
    cerb.howlT = Math.max(0, cerb.howlT - dt); cerb.barkT = Math.max(0, cerb.barkT - dt); cerb.pause = Math.max(0, cerb.pause - dt);
    // the honey cake: walk over it to pick it up; walk into his ring carrying it and he eats it (the myth: he passes out)
    if (cake && !cakeHeld && E.dist(hero, cake) < CERB.CAKE_REACH) {
      cakeHeld = true; cakeEver = true; E.pop(hero.x, hero.y - .6, "honey cake!"); E.say("You found the honey cake. Walk into Cerberus' ring to feed it to him.");
      E.speak("cake", hades);
    }
    if (asleep()) {
      if ((cerb.sleepT -= dt) <= 0) wakeUp();
      return;
    }
    if (cakeHeld && near) { fallAsleep(); return; }
    // walk into his ring without the cake: he barks if goats are following you, and trots off with his herd
    if (near && cerb.trotT <= 0) {
      cerb.trotT = CERB.TROT_SECS; stats.trots++;
      if (CERB.BARK && cerb.barkT <= 0 && E.flock.length && !glowing()) { cerb.barkT = CERB.BARK_EVERY; bark(); }
    }
    // the howl (Kelly's rule, kept): goats near him scatter; one of his own slips out by accident
    if (cerb.howlT <= 0 && cerb.trotT <= 0 && (cerb.nextHowl -= dt) <= 0) {
      cerb.nextHowl = C().howlEvery; cerb.howlT = 1.3; E.shake = .4; stats.howls++;
      let n = 0, slip = 0;
      if (!glowing()) for (const g of E.goats) {
        const his = g.st === "herded";
        if (!(g.st === "follow" || g.st === "idle" || his) || E.safeTile(E.tileAt(g.x, g.y))) continue;
        if (E.dist(g, cerb) > C().howl || !E.canHear(cerb, g)) continue;
        if (his) { if (slip >= CERB.HOWL_SLIPS || herd.length < CERB.HOWL_SLIP_FROM || g !== herd[herd.length - 1]) continue; slip++; herd.pop(); }
        const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
        g.st = "scatter"; g.spot = E.scatterSpot(g); g.t = C().scatter; g.fear = Math.min(90, g.fear + 30); n++;
      }
      stats.slipped += slip;
      E.say(n ? `Cerberus howled and ${n} goat${n === 1 ? "" : "s"} scattered!${slip ? " One slipped out of his herd." : ""}` : "Cerberus howled.");
    }
    if (cerb.howlT > 0) return;
    let moved = false;
    if (cerb.trotT > 0) {   // trotting off: the next square that is farthest from you on his paths
      cerb.trotT -= dt; cerb.mode = "trot";
      const hf = heroPaths("hero"), here = at(cerb), W = E.W; let best = here, bd = hf[here];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = here + dy * W + dx; if (dogTile(n) && hf[n] < 1e9 && hf[n] > bd) { bd = hf[n]; best = n; } }
      dogGo(best, C().speed * CERB.TROT_PACE, dt); moved = true;
    } else if (cerb.pause > 0) {
      cerb.mode = "pause";
    } else {
      // collect: look for the nearest loose goat now and then; walk to it and take it
      const tg0 = cerb.target;
      if ((cerb.thinkT -= dt) <= 0 || (tg0 && !(tg0.g.st === "idle" || tg0.g.st === "scatter"))) { cerb.thinkT = CERB.RETHINK; cerb.target = nextGoat(); }
      const tg = cerb.target;
      if (tg) {
        cerb.mode = "collect"; tg.s = standFor(tg.g);
        const arrived = tg.s < 0 || dogGo(tg.s, C().speed, dt); moved = true;
        if (E.dist(cerb, tg.g) < CERB.COLLECT_RANGE || (arrived && E.dist(cerb, tg.g) < 1.05)) {
          addToHerd(tg.g); cerb.target = null; cerb.thinkT = 0; cerb.pause = CERB.PICK_PAUSE;
        } else if (arrived) cerb.target = null;   // it got away: look again
      } else if (den) {   // nobody to collect: to his den, away from the pen, then stroll there
        if (cerb.mode !== "den") {
          cerb.mode = "home";
          if (dogGo(den.i, C().speed, dt)) { cerb.mode = "den"; cerb.tx = den.i % E.W; cerb.ty = (den.i / E.W) | 0; cerb.px = -1; cerb.py = -1; E.pickStep(cerb, denHome); }
        } else E.stroll(cerb, C().speed * .7, dt, denHome);
        moved = true;
      }
    }
    if (moved) { const l = dogTrail[dogTrail.length - 1]; if (!l || Math.hypot(l.x - cerb.x, l.y - cerb.y) > .06) { dogTrail.push({ x: cerb.x, y: cerb.y }); if (dogTrail.length > 500) dogTrail.shift(); } }
  }
  // a goat in his herd follows his trail; one that fell behind walks his paths to him
  function stepHerdGoat(g, dt) {
    const k = herd.indexOf(g), tgt = dogTrailPoint((k + 1) * CERB.HERD_GAP);
    let dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
    if (d > CERB.HERD_SNAP) {
      const f = fieldTo(at(cerb)), step = f[at(g)] < 1e9 ? E.downhill(g, f, cerb) : tgt;
      dx = step.x - g.x; dy = step.y - g.y; d = Math.hypot(dx, dy);
    }
    if (d > .01) { const mv = Math.min(d, E.TUNE.goatSpeed * .8 * dt * E.groundPace(g) * Math.min(1, d * 2)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
    g.fear = 0;
  }
  // after he passes out, his goats walk to you; they join you when they reach you, or wait where they are
  function stepHomingGoat(g, dt) {
    const hero = E.hero;
    if ((g.t -= dt) <= 0) { g.st = "idle"; return; }
    if (E.dist(g, hero) < E.TUNE.pickup && hero.lift < .5) { g.st = "follow"; E.flock.push(g); E.pop(g.x, g.y, "baa"); stats.returned++; return; }
    const f = heroPaths("goat"), i = at(g);
    const tg = f[i] >= 1e9 ? null : f[i] <= 1 ? hero : E.downhill(g, f, hero);
    if (!tg) { g.st = "idle"; return; }
    const dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy);
    if (d > .01) { const mv = Math.min(d, E.TUNE.goatSpeed * CERB.RETURN_PACE * dt * E.groundPace(g)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
  }

  return {
    letters: { L: "lava", O: "pond", E: "floor", M: "floor" },
    next: { href: "../pan/", name: "Pan" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(30,8,16,.42)",
    phases: Lv => [
      { id: "alone", label: "Alone", secs: Lv.alone, bar: "#1d3b18", pill: "#0f240c", flash: "120,40,90" },
      { id: "together", label: "Together", secs: Lv.together, bar: "#1f3a5f", pill: "#13263f", flash: "255,170,210" }
    ],
    parse(c, x, y) {
      if (c === "E") hades = { x: x + .5, y: y + .5, sx: x, sy: y, tx: x, ty: y, px: -1, py: -1, poseT: 0 };
      if (c === "M") cerb = { x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, face: -1, howlT: 0, nextHowl: 0, barkT: 0, trotT: 0, pause: 0, thinkT: 0, sleepT: 0, target: null, mode: "look" };
    },
    init(e) {
      E = e; L = E.L; pinkT = 0; boneT = 0; scene = null; bonesDone = false; met = false; fur = !SKELETONS_ALONE;
      herd = []; dogTrail = []; den = null; fieldCache = { key: "", f: null }; heroField = null; mapVer = 0; cakeHeld = false; cakeEver = false; cake = null;
      stats = { collected: 0, fed: 0, woke: 0, barks: 0, trots: 0, howls: 0, slipped: 0, returned: 0 };
      rivers = findRivers(); pickWalls();
      if (hades) { hadesHome = E.homeAround(hades, L.hades.range); E.pickStep(hades, hadesHome); }
      if (cerb) { cerb.nextHowl = C().howlEvery; dogTrail = [{ x: cerb.x, y: cerb.y }]; }
      if (C().cake) placeCake();
      mapChanged();
    },
    kindOf: t => t === "lava" ? (lavaHot() ? "lava" : "hardened-lava") : t,
    pushMaybeOpen: i => E.grid[i] === "lava",
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]),
    pushBodies: () => [cerb, hades].filter(Boolean).map(o => ({ x: o.x, y: o.y, r: .32 })),
    mapChanged,
    god: () => hades,
    afterOpen() { if (hades) { hades.px = -1; hades.py = -1; E.pickStep(hades, hadesHome); } },

    // ---------- the halves: alone, then together (design page A, "The together cycle") ----------
    phaseEnd(id) {
      if (id === "alone" && hades) { scene = { k: "arrive", t: 0 }; return true; }   // his heart breaks, he poofs, he comes back with her
      return false;
    },
    phaseStart(id) {
      bonesDone = false;
      if (id === "together") {   // Kelly: the lava glows bright pink when they first show up, then hardens over
        setFur(true);   // (already done in the arrival scene; this covers a level with no scene)
        pinkT = L.hades.pink; E.say("Persephone is here! The goats have their fur back. The lava glows pink, then hardens so you can walk across it.");
        E.speak("cooling", null);
      } else {   // she leaves for spring: the lava melts again; a goat still on it hops off the nearest side and faints (design)
        pinkT = 0; boneT = 0;
        setFur(!SKELETONS_ALONE);
        if (hades) E.puff(hades.x + .45, hades.y - .2, 8);
        let hopped = 0;
        for (const g of E.goats) {
          if (g.st === "dead" || g.st === "saved" || g.st === "shrine") continue;
          if (E.tileAt(g.x, g.y) !== "lava") continue;
          const to = E.nearestOpen(g); if (to) { g.x = to.x; g.y = to.y; }
          E.faint(g, E.TUNE.faintTime, true); hopped++;
        }
        if (E.tileAt(E.hero.x, E.hero.y) === "lava") { const to = E.nearestOpen(E.hero); if (to) { Object.assign(E.hero, { x: to.x, y: to.y, vx: 0, vy: 0 }); E.trail = []; } }
        E.speak("back", hades);
        E.say(hopped ? `Persephone went back up. The goats are bones again. The lava melted and ${hopped} goat${hopped === 1 ? "" : "s"} hopped off it and fainted.` : "Persephone went back up. The goats are bones again, the thorns are back and the lava has melted.");
      }
      mapChanged();
    },
    scene: () => !!scene,
    stepScene(dt) {
      const t0 = scene.t; scene.t += dt;
      if (t0 < 2.1 && scene.t >= 2.1) { E.speak("here", hades); E.shake = .3; }
      if (t0 < SWITCH_AT && scene.t >= SWITCH_AT) setFur(true);   // Dec 29: she's here, the goats get their fur back
      if (t0 < 1.2 && scene.t >= 1.2 && hades) E.puff(hades.x, hades.y - .4, 8);
      if (scene.t > 3.6) { scene = null; E.nextPhase(); }
    },
    focus: () => scene && hades ? hades : null,
    barNow: () => scene ? "Together now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      if (pinkT > 0 && (pinkT -= dt) <= 0) { pinkT = 0; mapChanged(); E.say("The lava has hardened. You can walk across it."); }
      if (boneT > 0 && (boneT -= dt) <= 0) { boneT = 0; E.say(fur ? "The goats have their fur back." : "The glow is gone. The goats are plain skeletons again."); }
      // Kelly: Hades' power-up, "all the goats turn to skeletons for 10 seconds". Since Dec 29 only while Persephone is here.
      // Since the Cerberus boss (Dec 29, AI assumption): Cerberus can't collect glowing goats, and his bark and howl can't
      // scatter them.
      const half = E.phaseId, into = (half === "together" ? L.together : L.alone) - E.phaseT;
      if (hades && !bonesDone && POWER_UP_IN[half] && into >= L.hades.bonesAt[half]) {
        bonesDone = true; hades.poseT = 1.5; boneT = L.hades.bones; E.shake = .3;
        for (const g of E.goats) if (g.st !== "dead" && g.st !== "saved") g.fear = 0;
        if (cerb) cerb.target = null;
        E.speak("thin", hades); E.say("Hades raised his arms: every goat is a glowing skeleton for 10 seconds. Cerberus can't herd them and they can't be scared.");
      }
      if (hades) { hades.poseT = Math.max(0, hades.poseT - dt); if (hades.poseT <= 0) E.stroll(hades, L.hades.speed, dt, hadesHome); }
      // near the far end, with a goat following you
      if (E.flock.length && E.hero.x > E.W - 8) E.speak("toasty", E.flock[0]);
      if (cerb) stepCerberus(dt);
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // So Cerberus never nudges, pushes or blocks the shepherd (nor do Hades or Persephone).
    },
    goat(g, dt) {
      if (g.st === "herded") { if (herd.includes(g)) stepHerdGoat(g, dt); else g.st = "idle"; return true; }
      if (g.st === "homing") { stepHomingGoat(g, dt); return true; }
      return false;
    },
    calm: () => boneT > 0,
    // the one stop: the first time you meet Cerberus (his ring plus 2 squares of you with no wall between, or his ring plus 1
    // square of a goat following you; Persephone version 2's rule, AI assumption)
    meet() {
      if (met || !cerb) return null;
      const m = (E.dist(cerb, E.hero) < R() + 2 && E.canHear(E.hero, cerb)) || E.flock.some(g => E.dist(g, cerb) < R() + 1);
      if (!m) return null;
      met = true; return { first: "woof", at: cerb, rule: "rule" };
    },
    // Dec 29: a skeleton while Hades is alone (and while his power-up glows); the regular goat while Persephone is here.
    // Goats in Cerberus' herd or walking back to you walk (the engine only animates its own walking goats).
    goatArt(g, key) {
      if ((g.st === "herded" || g.st === "homing") && key === "calm" && Math.hypot(g.x - (g.hx ?? g.x), g.y - (g.hy ?? g.y)) > .002) key = "walk";
      g.hx = g.x; g.hy = g.y;
      const bone = boneT > 0 || (!fur && (PEN_GOATS_TOO || g.st !== "saved"));
      if (bone) return { faint: "boneFaint", scared: "boneScared", walk: "boneWalk", calm: "boneIdle" }[key];
      return key === "walk" ? "goatWalk" : null;
    },
    bonesNow: () => !E || boneT > 0 || !fur,   // the goat's face in the speech bubbles reads this (levels.js)

    // ---------- the opening: a pomegranate pie cooling by Hades (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? hades : null,
      food: () => hades ? { x: hades.x + .62, y: hades.y + .22 } : null,
      scent: "rgba(220,60,90,.55)",
      drawFood(f, t) {   // the pie (AI assumption: drawn in code until Kelly draws one): a golden crust with pomegranate seeds, and steam
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, r = T * .26;
        ctx.save(); ctx.lineWidth = Math.max(1.2, T / 30); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#c98a3a"; ctx.beginPath(); ctx.ellipse(x, y, r, r * .62, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e7b25a"; ctx.beginPath(); ctx.ellipse(x, y - r * .08, r * .82, r * .48, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#b3132f"; for (const [a, b] of [[-.4, -.12], [-.1, .05], [.25, -.15], [.4, .08], [.05, -.25], [-.25, .14]]) { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, r * .1, 0, 7); ctx.fill(); }
        ctx.strokeStyle = "rgba(251,246,230,.8)"; ctx.lineWidth = Math.max(1.2, T / 36);
        for (let k = 0; k < 3; k++) { const sx = x + (k - 1) * r * .45, ph = (t * .8 + k * .33) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.beginPath();
          for (let j = 0; j <= 8; j++) { const u = j / 8, yy = y - r * .5 - u * r * 1.4 - ph * r * .4, xx = sx + Math.sin(u * 6 + t * 3 + k) * r * .12; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
        ctx.restore();
      }
    },
    // the end card (Dec 29, AI assumption: the words). No eating any more: Cerberus keeps what he herded.
    endCard({ saved, all, timeUp }) {
      const kept = herd.length;
      return {
        img: saved ? "art/pen.png" : kept ? "art/clean/dog.png" : "art/clean/goat-faint.png",
        text: all ? "Cerberus counted too. Then he went back to sleep."
          : timeUp && kept ? `Cerberus kept ${kept}. He thinks he did a great job.`
          : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Hades: "a deep plucked string on each word"; Cerberus: "each word comes from a different head, big to small"
    // (design page D). AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "pluck") {
        const up = together(), f = (up ? [147, 165, 196, 220, 247] : [98, 110, 123, 110, 98])[n % 5];
        o.type = "triangle"; o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.22, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + (up ? .35 : .6)); o.start(t0); o.stop(t0 + .62);
        return true;
      }
      if (kind === "bark3") {
        const f = [140, 210, 320][n % 3];
        o.type = "sawtooth"; o.frequency.setValueAtTime(f * 1.4, t0); o.frequency.exponentialRampToValueAtTime(f * .7, t0 + .14);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.12, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + .16); o.start(t0); o.stop(t0 + .18);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push;
      FLOORS.engine(E, { on: { mud: "underworld-mud", lava: !together() ? "lava" : pinkT > 0 ? "pink-lava" : "cooled-lava" } });
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        if (k === "wall" && !push.has(i)) {
          const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
          if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
          else if (w.kind === "lane") { ctx.fillStyle = together() ? "#4a1d1d" : "#2a1414"; ctx.fillRect(px + T * .08, py + T * .2, T * .84, T * .7); E.drawFit(E.art(A.lane), px - T * .04, py - T * .02, T * 1.08, T * 1.04); }
          else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#3b3f46"; ctx.fillRect(px, py, T + .5, T + .5); } }
        }
      }
      for (const r of rivers) {   // Kelly's rivers, squared to the tiles
        const im = E.art((A.river || {})[r.size]);
        if (im) E.drawFit(im, r.x * T - T * .08, r.y * T - T * .1, r.w * T + T * .16, r.h * T + T * .2);
        else { ctx.fillStyle = "#5a3a8a"; ctx.fillRect(r.x * T, r.y * T, r.w * T, r.h * T); }
      }
      E.drawKit();
    },
    drawables() {
      const out = [];
      if (cerb) out.push({ y: cerb.y, d: drawCerberus });
      if (cake && !cakeHeld) out.push({ y: cake.y - .1, d: () => drawCake(cake.x * E.T, (cake.y + .12) * E.T, E.T * 1.45, true) });
      if (cakeHeld) out.push({ y: E.hero.y + .02, d: () => drawCake((E.hero.x + .34 * (E.hero.face || 1)) * E.T, (E.hero.y - .12) * E.T, E.T * .75, false) });
      for (const g of herd) out.push({ y: g.y - .0007, d: () => drawCollar(g) });
      if (boneT > 0) for (const g of E.goats) if (g.st !== "dead") {   // Dec 29: the power-up's glow under each goat, sparks over it
        out.push({ y: g.y - .0005, d: () => drawGlow(g, false) }, { y: g.y + .0005, d: () => drawGlow(g, true) });
      }
      if (hades) out.push({ y: hades.y, d: drawHades });
      return out;
    },
    // the autopilot (tools: forkbot): with goats in his herd, go get the cake, then go to him (seek: with nobody following you;
    // goal: with goats following you and the cake in hand, feed him first if his herd is bigger than yours)
    bot: {
      seek: () => {
        if (!cerb || asleep() || !herd.length) return null;
        if (cakeHeld) { const c = at(cerb); return i => i === c; }
        if (cake) { const c = at(cake); return i => i === c; }
        return null;
      },
      goal: () => {
        if (!cerb || asleep() || !cakeHeld || herd.length < 2 || herd.length <= E.flock.length) return null;
        const c = at(cerb); return i => i === c;
      }
    },
    peek: () => ({ fur, bonesNow: !fur || boneT > 0, hades: hades && { x: hades.x, y: hades.y, poseT: hades.poseT },
      cerb: cerb && { x: cerb.x, y: cerb.y, mode: cerb.mode, howlT: cerb.howlT, nextHowl: cerb.nextHowl, sleepT: cerb.sleepT, trotT: cerb.trotT, pause: cerb.pause, target: cerb.target && cerb.target.g.id },
      herd: herd.map(g => g.id), cake: cake && { ...cake }, cakeHeld, cakeEver, den, stats: stats && { ...stats }, boneT, pinkT, scene: scene && { ...scene }, lavaHot: lavaHot(), rivers, met, actors: { hades, cerb } })
  };

  // the goats change: a small puff on each (Dec 29, AI assumption)
  function setFur(on) {
    if (fur === on) return; fur = on;
    if (POOF_ON_SWITCH && E) for (const g of E.goats) if (g.st !== "dead" && (PEN_GOATS_TOO || g.st !== "saved")) E.puff(g.x, g.y - .15, 6, .9);
  }
  // the power-up's look (Dec 29, AI assumption): the skeletons glow ghost-fire green with sparks rising off them; it blinks
  // in the last 2 seconds so you can see it ending. Everyday skeletons have none of this.
  function tint(im) {
    if (!im || !im.width) return null;
    let c = tinted.get(im); if (c) return c;
    try {
      c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d");
      x.drawImage(im, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = `rgb(${GLOW})`; x.fillRect(0, 0, c.width, c.height);
    } catch (_) { c = null; }
    tinted.set(im, c); return c;
  }
  function drawGlow(g, over) {
    const { ctx, T } = E, x = g.x * T, foot = (g.y + .3) * T, fainted = g.st === "fainted", h = T * (fainted ? .6 : .82);
    const blink = boneT < 2 ? .35 + .65 * Math.abs(Math.sin(E.time * 9)) : 1, pulse = .85 + .15 * Math.sin(E.time * 5 + g.x);
    ctx.save();
    if (!over) {   // under the goat: the aura and the ring at its feet
      g.__mv = Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002;
      const cy = foot - h * .45, r = T * .72 * pulse, gr = ctx.createRadialGradient(x, cy, r * .15, x, cy, r);
      if (gr && gr.addColorStop) { gr.addColorStop(0, `rgba(${GLOW},${.75 * blink})`); gr.addColorStop(.55, `rgba(${GLOW},${.35 * blink})`); gr.addColorStop(1, `rgba(${GLOW},0)`); ctx.fillStyle = gr; }
      else ctx.fillStyle = `rgba(${GLOW},${.3 * blink})`;
      ctx.beginPath(); ctx.ellipse(x, cy, r * 1.2, r, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(${GLOW},${.9 * blink})`; ctx.lineWidth = Math.max(2, T / 16);
      ctx.beginPath(); ctx.ellipse(x, foot, T * .38 * pulse, T * .12 * pulse, 0, 0, 7); ctx.stroke();
    } else {   // over the goat: the green ghost-fire tint, then the sparks
      const name = fainted ? "boneFaint" : g.__mv ? "boneWalk" : "boneIdle", im = E.sprite(name, E.time + g.x * .13), tc = tint(im);
      if (tc) { ctx.globalAlpha = .45 * blink; const w = h * im.width / im.height; ctx.translate(x, foot); if (g.face < 0) ctx.scale(-1, 1); ctx.drawImage(tc, -w / 2, -h, w, h); }
    }
    ctx.restore();
    if (over) {
      ctx.save();
      for (let k = 0; k < 6; k++) {
        const ph = (E.time * .9 + k / 6 + g.x * .37) % 1, sx = x + Math.sin(k * 2.1 + E.time * 2 + g.y) * T * .3, sy = foot - h * (.3 + ph * 1.0);
        ctx.globalAlpha = Math.sin(ph * Math.PI) * blink; ctx.fillStyle = k % 2 ? "#eafff0" : `rgb(${GLOW})`;
        const r = T * .06 * (1 - ph * .5); ctx.beginPath(); ctx.moveTo(sx, sy - r * 2); ctx.lineTo(sx + r, sy); ctx.lineTo(sx, sy + r * 2); ctx.lineTo(sx - r, sy); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }
  // a goat in Cerberus' herd wears a little red ring at its feet, so you can tell his goats from loose ones (AI assumption)
  function drawCollar(g) {
    const { ctx, T } = E, x = g.x * T, foot = (g.y + .3) * T;
    ctx.save(); ctx.strokeStyle = "rgba(200,40,80,.9)"; ctx.lineWidth = Math.max(2, T / 18);
    ctx.beginPath(); ctx.ellipse(x, foot, T * .32, T * .1, 0, 0, 7); ctx.stroke(); ctx.restore();
  }
  // CERBERUS' HONEY CAKE: a stand-in drawn in code until Kelly draws it (on the still-to-draw list). Made to look nothing like
  // Circe's honey cake (her tall layered cake on a plate with a bee): a round, dark honey cake seen from above at a slant, a
  // purple drizzle, a red poppy on top (the sleepy flower) and a little purple "z". On the ground it glows and bobs.
  function drawCake(x, y, s, onGround) {
    const ctx = E.ctx, r = s * .3, t = E.time, bob = onGround ? Math.sin(t * 3) * s * .04 : 0;
    ctx.save(); ctx.translate(x, y + bob);
    if (onGround) {
      const p = .5 + .5 * Math.sin(t * 4), gr = ctx.createRadialGradient(0, -r * .3, r * .2, 0, -r * .3, r * 2.4);
      if (gr && gr.addColorStop) { gr.addColorStop(0, `rgba(255,214,90,${.55 + .3 * p})`); gr.addColorStop(1, "rgba(255,214,90,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, -r * .3, r * 2.4, 0, 7); ctx.fill(); }
      E.shadow(0, r * .55, r * 1.1);
    }
    ctx.lineWidth = Math.max(1.2, s / 30); ctx.strokeStyle = "#0b0805";
    ctx.fillStyle = "#9a5a12"; ctx.beginPath(); ctx.moveTo(-r, -r * .25); ctx.lineTo(-r, r * .2); ctx.ellipse(0, r * .2, r, r * .55, 0, Math.PI, 0, true); ctx.lineTo(r, -r * .25); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e0a238"; ctx.beginPath(); ctx.ellipse(0, -r * .25, r, r * .55, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#7b3fa0"; ctx.strokeStyle = "#7b3fa0"; ctx.lineWidth = Math.max(1.5, s / 18);   // the purple drizzle: a ring on top and drips down the side
    ctx.beginPath(); ctx.ellipse(0, -r * .27, r * .7, r * .36, 0, 0, 7); ctx.stroke();
    for (const a of [-.75, -.3, .2, .65]) { ctx.beginPath(); ctx.ellipse(a * r, r * .05 + Math.abs(a) * r * .05, r * .09, r * .2, 0, 0, 7); ctx.fill(); }
    ctx.lineWidth = Math.max(1, s / 40); ctx.strokeStyle = "#0b0805";
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; ctx.fillStyle = "#d8252c"; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * .18, -r * .32 + Math.sin(a) * r * .1, r * .2, r * .13, a, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = "#1d1b18"; ctx.beginPath(); ctx.arc(0, -r * .32, r * .08, 0, 7); ctx.fill();
    ctx.fillStyle = "#7b3fa0"; ctx.font = `800 ${Math.round(r * .9)}px Inter, system-ui, sans-serif`; ctx.textAlign = "center";
    ctx.fillText("z", r * .85, -r * .8 - (onGround ? Math.sin(t * 2) * r * .15 : 0));
    if (onGround && window.GNG_PLAYER === false) { ctx.font = `600 ${Math.round(s * .16)}px Inter, system-ui, sans-serif`; ctx.fillStyle = "#fbf6e6"; ctx.fillText("honey cake (stand-in)", 0, r * 1.35); }
    ctx.restore();
  }
  function drawCerberus() {
    const { ctx, T } = E, x = cerb.x * T, y = cerb.y * T, Rp = R() * T;
    if (asleep()) { drawSleeping(x, y); return; }
    const feed = cakeHeld, warn = !feed && E.flock.length > 0 && !glowing();
    ctx.save();   // his ring: gold while you carry the cake (walk in to feed him); pink while goats follow you (he'd bark)
    ctx.fillStyle = feed ? "rgba(242,194,48,0.16)" : warn ? "rgba(150,30,70,0.14)" : "rgba(120,40,80,0.05)"; ctx.beginPath(); ctx.arc(x, y, Rp, 0, 7); ctx.fill();
    ctx.setLineDash([T * .25, T * .18]); ctx.lineDashOffset = -E.time * T * .6;
    ctx.strokeStyle = feed ? "rgba(242,194,48,0.95)" : warn ? "rgba(150,30,70,0.8)" : "rgba(150,30,70,0.3)"; ctx.lineWidth = Math.max(2, T / 14); ctx.beginPath(); ctx.arc(x, y, Rp, 0, 7); ctx.stroke();
    ctx.restore();
    if (cerb.howlT > 0) {   // the howl rings out
      const k = 1 - cerb.howlT / 1.3; ctx.save(); ctx.strokeStyle = `rgba(184,134,11,${1 - k})`; ctx.lineWidth = Math.max(2, T / 10);
      ctx.beginPath(); ctx.arc(x, y, L.cerberus.howl * T * k, 0, 7); ctx.stroke(); ctx.restore();
    }
    if (cerb.target && cerb.mode === "collect") {   // the goat he is going for: a dotted line from him to it
      const g = cerb.target.g; ctx.save(); ctx.strokeStyle = "rgba(200,40,80,.55)"; ctx.lineWidth = Math.max(1.5, T / 20); ctx.setLineDash([T * .08, T * .14]); ctx.lineDashOffset = E.time * T;
      ctx.beginPath(); ctx.moveTo(x, y - T * .2); ctx.lineTo(g.x * T, g.y * T); ctx.stroke(); ctx.restore();
    }
    const moving = Math.hypot(cerb.x - (cerb.lx ?? cerb.x), cerb.y - (cerb.ly ?? cerb.y)) > .0005, flip = cerb.x < (cerb.lx ?? cerb.x) - .0005;
    cerb.lx = cerb.x; cerb.ly = cerb.y;
    const pose = cerb.howlT > 0 ? "dogHowl" : moving && E.state === "play" ? "dogWalk" : "dog";
    E.shadow(x, y + T * .36, T * .44);
    E.drawFeet(E.sprite(pose, E.time * (cerb.mode === "trot" ? 1.6 : 1)), x, y + T * .42, T * 1.15, flip);
  }
  // SLEEPING CERBERUS: a stand-in until Kelly draws one (on the still-to-draw list): his standing picture lying low and
  // squashed, a little darker, breathing, with "z z z" rising off him.
  function drawSleeping(x, y) {
    const { ctx, T } = E, im = E.sprite("dog"), br = 1 + .03 * Math.sin(E.time * 2.2);
    E.shadow(x, y + T * .36, T * .5);
    if (im && im.width) {
      const h = T * 1.15, w = h * im.width / im.height;
      ctx.save(); ctx.translate(x, y + T * .42); ctx.rotate(-.06); ctx.scale(1.14, .56 * br); ctx.filter = "brightness(.7) saturate(.8)";
      ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
    }
    ctx.save(); ctx.fillStyle = CERB.ZZZ; ctx.strokeStyle = "#fbf6e6"; ctx.lineWidth = Math.max(2, T / 16); ctx.lineJoin = "round"; ctx.textAlign = "center";
    for (let k = 0; k < 3; k++) {
      const ph = (E.time * .45 + k / 3) % 1, fs = Math.round(T * (.3 + ph * .3));
      ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.font = `800 ${fs}px Inter, system-ui, sans-serif`;
      const zx = x + T * (.25 + ph * .45) + Math.sin(ph * 6 + k) * T * .06, zy = y - T * (.25 + ph * .9);
      ctx.strokeText("z", zx, zy); ctx.fillText("z", zx, zy);
    }
    ctx.globalAlpha = 1;
    if (window.GNG_PLAYER === false) { ctx.font = `600 ${Math.round(T * .16)}px Inter, system-ui, sans-serif`; ctx.fillStyle = "#fbf6e6"; ctx.fillText("sleeping Cerberus (stand-in)", x, y + T * .75); }
    ctx.restore();
  }
  function drawHades() {
    const { T } = E, x = hades.x * T, foot = hades.y * T + T * .42;
    E.shadow(x, foot - T * .04, T * .38);
    if (scene) {   // the clock ran out: his heart breaks (1.2 s), he poofs (0.9 s), and comes back with Persephone (1.5 s)
      const t = scene.t;
      if (t < 1.2) E.drawFeet(E.sprite("hadesHeartbreak"), x, foot, T * 1.55);
      else if (t < 2.1) E.drawFeet(E.sprite("hadesPoof"), x, foot, T * 1.5 * (1 + (t - 1.2) * .3), false, Math.max(0, 1 - (t - 1.2) / .9));
      else E.drawFeet(E.sprite("hadesAndP"), x, foot, T * 1.7, false, Math.min(1, (t - 2.1) * 4));
      return;
    }
    if (hades.poseT > 0) { E.drawFeet(E.sprite("hadesPowerUp"), x, foot, T * 1.65); return; }
    const moving = Math.hypot(hades.x - (hades.lx ?? hades.x), hades.y - (hades.ly ?? hades.y)) > .0005, flip = hades.x < (hades.lx ?? hades.x) - .0005;
    hades.lx = hades.x; hades.ly = hades.y;
    const walk = moving && E.state === "play";
    if (together()) {   // she walks beside him (AI assumption)
      E.drawFeet(E.sprite(walk ? "hadesWalk" : "hades", E.time), x - T * .22, foot, T * 1.5, flip);
      E.drawFeet(E.sprite(walk ? "persephoneWalk" : "persephone", E.time), x + T * .3, foot + T * .02, T * 1.32, flip);
    } else E.drawFeet(E.sprite(walk ? "hadesWalk" : "hades", E.time), x, foot, T * 1.5, flip);
  }
})();
