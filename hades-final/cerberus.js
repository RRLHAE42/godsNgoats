// ============================================================
//  CERBERUS AND HIS PEN (Dec 29). His behaviour on its own, so another level or a battle mode can use it: window.CERBERUS.
//  Kelly (Dec 29, 3:33 PM): "that's what he's guarding, is he chases them there and then guards them there, and you don't get them
//   back until he falls asleep." Earlier the same day: "he goes and picks them up one at a time"; "Honey cake."; "you should feed him
//   the cake so he passes out. And then you get the [goats] back." He eats nobody. "I should be able to walk past [monsters], but the
//   goats can't."
//  How it works (everything not in quotes is an AI assumption):
//  - His pen is data (maps.json dogPen): its squares, a 2 by 2 doghouse, the square he guards on its open side, and a fence that runs
//    on the squares' edges (it takes up no square). Goats can't cross the fence; the shepherd hops it.
//  - Awake, he sits on guard. He goes for the nearest loose goat within `reach` steps of his post, one at a time, and chases it back
//    to his pen: the goat runs ahead of him, in through the open side. Goats inside stay there while he is awake: you can't get
//    them back.
//  - Walk into his ring without the honey cake: he growls (his guarding picture); if goats are following you he barks and those near
//    you scatter (then they are loose, so he may chase them).
//  - Walk into his ring with the cake: he eats it and falls asleep, lying along his own row one square each way. The goats in his pen
//    are yours again, no carrot needed: lead them out past him on the rows above and below.
//  - He wakes after `sleep` seconds (her four waking pictures) and goes straight back on guard: awake, he always chases and guards
//    (there is no "wakes happy" any more, now that he has a pen). Goats still inside his pen are trapped again; the ones already out
//    are free, though he may chase a loose one in again.
//  - Always winnable: whenever he is awake with goats in his pen and there is no honey cake on the map or in your hands, a new one
//    appears in Hades' house after CAKE_BACK seconds (the host's respawnCake). So with every goat in his pen and the cake used, a new
//    cake is always on its way.
//
//  Use: const dog = CERBERUS.create(host); host.goats are plain objects { x, y, st, ... } in squares. CERBERUS.pen(data) reads a pen.
//  The host gives (all functions): W(), H(), grid(i) kind of square i, dogTile(i) may he stand there, goatPass(i) may a goat stand
//  there, goats(), hero(), flock() (the array of goats following the shepherd; he takes goats out of it), safe(i) a goat there is
//  home (pen or shrine), pace(o) how fast the ground lets o go (1 plain), goatMove(g, dx, dy) moves a goat with the walls (and the
//  fence: call CERBERUS.clamp), scatter(g, from), cakeHeld(), cakeExists(), eatCake(), respawnCake(), mapVer(),
//  on(event, ...) for the level's words and sounds: took, kept, bark, growl, fed, sleep, waking, wake, retrap, nope, cake.
//  The dog's state is dog.c (x, y, face, mode, eatT, sleepT, slept, wakeT, cakeT, moving, met); dog.step(dt) each frame,
//  dog.stepGoat(g, dt) for goats he has (st "chased" or "kept"), dog.blocksGoat(x, y) for the squares his sleeping body takes.
// ============================================================
(function () {
  const NUM = {
    COLLECT_RANGE: 0.75,   // squares: how close he gets to a goat to take it
    PICK_PAUSE: 0.6,       // seconds he stands and woofs when he takes a goat ("one at a time")
    RETHINK: 0.5,          // seconds between looks for the nearest loose goat
    CHASE_PACE: 1.15,      // times his speed: the chased goat runs ahead of him
    CHASE_BEHIND: 0.85,    // squares he keeps behind the goat he chases
    CHASE_GIVEUP: 12,      // seconds: a chase that can't reach the pen (a wall moved) ends with the goat in his pen, in a puff
    KEPT_PACE: 1.1,        // squares a second: a goat inside walks to its place
    GROWL: 1.0,            // seconds he stands and growls when you walk into his ring without the cake
    GROWL_EVERY: 3,        // seconds before he growls again
    BARK_EVERY: 3,         // seconds before he can bark again
    BARK_REACH: 3.5,       // squares from you: goats following you this close scatter at his bark
    EAT_SECS: 1.6,         // he eats the honey cake (Kelly's picture), then falls asleep
    SLEEP_FRAMES: [0.7, 0.7],      // "yawns", "lies down"; then "fast asleep" until he wakes (Kelly's three pictures)
    WAKE_FRAMES: [0.8, 1.0, 0.9, 0.6],   // "opens an eye", "stretches", "shakes", "sits happy" (Kelly's four pictures); then back on guard
    CAKE_BACK: 4           // seconds: a new honey cake appears in Hades' house when he is awake with goats and no cake is left
  };
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // ---- the pen, from maps.json dogPen: { squares, doghouse, guard, openSide, fence: [{ from, to }], holds } ----
  function pen(d, W) {
    if (!d) return null;
    const sq = d.squares, hs = d.doghouse || { x: -9, y: -9, w: 0, h: 0 }, g = { x: d.guard[0], y: d.guard[1] }, open = d.openSide || "right";
    const hEdges = [], vEdges = [];
    for (const s of d.fence || []) { const [ax, ay] = s.from, [bx, by] = s.to; if (ay === by) hEdges.push({ y: ay, x0: Math.min(ax, bx), x1: Math.max(ax, bx) }); else vEdges.push({ x: ax, y0: Math.min(ay, by), y1: Math.max(ay, by) }); }
    const inSq = (x, y) => x >= sq.x && x < sq.x + sq.w && y >= sq.y && y < sq.y + sq.h, inHouse = (x, y) => x >= hs.x && x < hs.x + hs.w && y >= hs.y && y < hs.y + hs.h;
    const step = { right: [1, 0], left: [-1, 0], top: [0, -1], bottom: [0, 1] }[open], front = { x: g.x - step[0], y: g.y - step[1] };   // the square inside, in front of him
    const spots = [];
    // where goats stand inside: every pen square but the doghouse, the square in front of him and his own (on Easy he sits in the opening)
    for (let y = sq.y; y < sq.y + sq.h; y++) for (let x = sq.x; x < sq.x + sq.w; x++) if (!inHouse(x, y) && !(x === front.x && y === front.y) && !(x === g.x && y === g.y)) spots.push({ x: x + .5, y: y + .5 });
    const lie = step[0] ? [[g.x - 1, g.y], [g.x, g.y], [g.x + 1, g.y]] : [[g.x, g.y - 1], [g.x, g.y], [g.x, g.y + 1]];   // asleep: along his own row, one square each way
    return { sq, house: hs, guard: g, open, step, front, hEdges, vEdges, spots, holds: d.holds || spots.length, inSq, inHouse, lie, W,
      inside: o => inSq(Math.floor(o.x), Math.floor(o.y)), guardI: g.y * W + g.x };
  }
  // does the fence stand between neighbouring squares a and b?
  function edgeBlocked(P, a, b) {
    if (!P) return false; const W = P.W, ax = a % W, ay = (a / W) | 0, bx = b % W, by = (b / W) | 0;
    if (ax === bx) { const y = Math.max(ay, by); return P.hEdges.some(e => e.y === y && ax >= e.x0 && ax < e.x1); }
    if (ay === by) { const x = Math.max(ax, bx); return P.vEdges.some(e => e.x === x && ay >= e.y0 && ay < e.y1); }
    return false;
  }
  // after o moved along axis ax (from `old`), keep it on its own side of every fence line; true if it met one
  function clamp(P, o, ax, old, r) {
    if (!P) return false; let hit = false;
    const lines = ax === "y" ? P.hEdges.map(e => [e.y, e.x0, e.x1]) : P.vEdges.map(e => [e.x, e.y0, e.y1]), along = ax === "y" ? o.x : o.y;
    for (const [at, a, b] of lines) {
      if (!(along > a - r * .5 && along < b + r * .5)) continue;
      const s0 = old - at, s1 = o[ax] - at;
      if (s0 <= -r && s1 > -r) { o[ax] = at - r - 1e-4; hit = true; }
      else if (s0 >= r && s1 < r) { o[ax] = at + r + 1e-4; hit = true; }
      else if (s0 * s1 < 0) { o[ax] = old; hit = true; }
    }
    return hit;
  }
  // did a straight move from a to b cross the fence (the shepherd hops it)?
  function crossed(P, a, b) {
    if (!P) return false;
    for (const e of P.hEdges) if ((a.y - e.y) * (b.y - e.y) < 0) { const x = (a.x + b.x) / 2; if (x > e.x0 && x < e.x1) return true; }
    for (const e of P.vEdges) if ((a.x - e.x) * (b.x - e.x) < 0) { const y = (a.y + b.y) / 2; if (y > e.y0 && y < e.y1) return true; }
    return false;
  }

  function create(h) {
    const P = h.pen, cfg = h.cfg, K = Object.assign({}, NUM, h.num || {}), W = () => h.W();
    const c = { x: P.guard.x + .5, y: P.guard.y + .5, face: P.step[0] ? -P.step[0] : 1, mode: "guard", target: null, chase: null, chaseT: 0, pause: 0, thinkT: 0,
      growlT: 0, growlCool: 0, barkT: 0, barkAt: null, eatT: 0, sleepT: 0, slept: 0, wakeT: -1, cakeT: 0, moving: false, met: false };
    let homeField = null, homeKey = "", fieldCache = { key: "", f: null }, penField = null, penKey = "";
    const at = o => (o.y | 0) * W() + (o.x | 0), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    function bfs(from, ok) {   // steps over the squares `ok` lets you stand on, never through the fence
      const w = W(), n = w * h.H(), d = new Array(n).fill(1e9), q = [].concat(from).filter(i => i >= 0);
      for (const i of q) d[i] = 0;
      for (let k = 0; k < q.length; k++) {
        const cur = q[k], cx = cur % w, cy = (cur / w) | 0;
        for (const [dx, dy] of N4) { const nx = cx + dx, ny = cy + dy, m = ny * w + nx;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h.H() || d[m] <= d[cur] + 1 || !ok(m) || edgeBlocked(P, cur, m)) continue; d[m] = d[cur] + 1; q.push(m); }
      }
      return d;
    }
    function downhill(o, f, to) {   // the next square on a distance field, kept to the middle of the path round corners
      const w = W(), cur = at(o), cx = cur % w, cy = (cur / w) | 0; let best = null, bd = f[cur];
      for (const [dx, dy] of N4) { const m = (cy + dy) * w + cx + dx; if (f[m] < bd && !edgeBlocked(P, cur, m)) { bd = f[m]; best = { x: cx + dx + .5, y: cy + dy + .5 }; } }
      if (best && (Math.abs(o.x - (cx + .5)) > .15 && best.y !== cy + .5 || Math.abs(o.y - (cy + .5)) > .15 && best.x !== cx + .5)) return { x: cx + .5, y: cy + .5 };
      return best || to;
    }
    const home = () => { const k = h.mapVer(); if (homeKey !== k) { homeKey = k; homeField = bfs(P.guardI, h.dogTile); } return homeField; };
    const fieldTo = i => { const key = h.mapVer() + ":" + i; if (fieldCache.key !== key) fieldCache = { key, f: bfs(i, h.dogTile) }; return fieldCache.f; };
    const toPen = () => { const k = h.mapVer(); if (penKey !== k) { penKey = k; penField = bfs(P.spots.map(s => (s.y | 0) * W() + (s.x | 0)), h.goatPass); } return penField; };
    function go(i, speed, dt) {   // one step toward square i along his paths; true once he stands on it
      const f = fieldTo(i), here = at(c), w = W(), to = { x: i % w + .5, y: ((i / w) | 0) + .5 };
      if (f[here] >= 1e9) return true;   // he can't get there from here (a wall moved): give up on it
      const tg = f[here] === 0 ? to : downhill(c, f, to), dx = tg.x - c.x, dy = tg.y - c.y, d = Math.hypot(dx, dy), mv = speed * dt * h.pace(c);
      if (d <= mv) { c.x = tg.x; c.y = tg.y; } else { c.x += dx / d * mv; c.y += dy / d * mv; }
      if (Math.abs(dx) > .02) c.face = Math.sign(dx);
      return f[here] === 0 && d <= mv;
    }
    function standFor(g) {   // where he can stand to take a goat: its own square, or a path square next to it
      const i = at(g), w = W(); if (h.dogTile(i)) return i;
      let best = -1, bd = 9;
      for (const [dx, dy] of N4) { const m = i + dy * w + dx, d = Math.hypot(m % w + .5 - g.x, ((m / w) | 0) + .5 - g.y); if (h.dogTile(m) && !edgeBlocked(P, i, m) && d < bd) { bd = d; best = m; } }
      return best;
    }
    const loose = g => (g.st === "idle" || g.st === "scatter") && !g.shove && !h.safe(at(g)) && !P.inside(g);
    function nextGoat() {   // the nearest loose goat near his post that he can walk to
      const mine = bfs(at(c), h.dogTile), hf = home(); let best = null, bd = 1e9;
      for (const g of h.goats()) { if (!loose(g)) continue; const s = standFor(g); if (s < 0 || mine[s] >= bd || !(hf[s] <= cfg.reach)) continue; bd = mine[s]; best = { g, s }; }
      return best;
    }
    const kept = () => h.goats().filter(g => g.st === "kept" || g.st === "chased");
    const freeSpot = g => { const used = new Set(h.goats().filter(o => o !== g && o.st === "kept").map(o => o.slot)); let n = 0; while (used.has(n)) n++; g.slot = n;
      const s = P.spots[n % P.spots.length], k = (n / P.spots.length) | 0; return { x: s.x + [0, -.22, .22, 0][k % 4], y: s.y + [0, .18, .18, -.2][k % 4] }; };
    const unflock = g => { const f = h.flock(), i = f.indexOf(g); if (i >= 0) f.splice(i, 1); };
    function keep(g, poof) { unflock(g); g.st = "kept"; g.fear = 0; g.spot = freeSpot(g); if (poof) { g.x = g.spot.x; g.y = g.spot.y; } h.on("kept", g, poof, kept().length); }
    function take(g) { unflock(g); g.st = "chased"; g.fear = 60; c.chase = g; c.chaseT = 0; c.target = null; c.pause = K.PICK_PAUSE; c.mode = "drive"; h.on("took", g, kept().length); }
    function release(why) {   // his pen opens: the goats inside are yours again, won (no carrot needed)
      let n = 0; for (const g of h.goats()) if (g.st === "kept" || g.st === "chased") { g.st = "idle"; g.won = true; g.met = true; g.fear = 0; g.slot = null; n++; }
      c.chase = null; return n;
    }
    function retrap() {   // he woke up: goats still inside his pen are his again
      let n = 0; for (const g of h.goats()) if (["idle", "follow", "scatter", "fainted"].includes(g.st) && P.inside(g)) { keep(g, false); n++; } return n;
    }
    function feed() {
      h.eatCake(); const n = release(); c.eatT = K.EAT_SECS; c.growlT = 0; c.target = null; c.mode = "eat";
      c.x = P.guard.x + .5; c.y = P.guard.y + .5;   // he eats where he guards, so he lies across the open side
      h.on("fed", n);
    }
    function bark() {   // goats following you, near you, scatter; then they are loose, so he may chase them
      let n = 0; const hero = h.hero();
      for (const g of [...h.flock()]) { if (dist(g, hero) > K.BARK_REACH || h.safe(at(g))) continue; unflock(g); h.scatter(g, c); n++; }
      h.on("bark", n); return n;
    }
    const asleep = () => c.sleepT > 0, eating = () => c.eatT > 0, waking = () => c.wakeT >= 0;
    const busy = () => asleep() || eating() || waking();
    function step(dt) {
      const hero = h.hero(), near = dist(hero, c) < cfg.radius;
      c.barkT = Math.max(0, c.barkT - dt); c.growlCool = Math.max(0, c.growlCool - dt); c.moving = false;
      if (eating()) { if ((c.eatT -= dt) <= 0) { c.eatT = 0; c.sleepT = cfg.sleep; c.slept = 0; c.mode = "sleep"; h.on("sleep"); } return; }
      if (asleep()) { c.slept += dt; if ((c.sleepT -= dt) <= 0) { c.sleepT = 0; c.wakeT = 0; c.mode = "wake"; h.on("waking"); } return; }
      if (waking()) {
        c.wakeT += dt; if (c.wakeT < K.WAKE_FRAMES.reduce((a, b) => a + b, 0)) return;
        c.wakeT = -1; const n = retrap(); c.mode = "guard"; c.thinkT = 0; c.cakeT = 0; h.on("wake", n);
        return;
      }
      if (h.cakeHeld() && near) { feed(); return; }
      // always winnable: awake, with goats in his pen and no honey cake anywhere, a new one comes to Hades' house after CAKE_BACK seconds
      if (kept().length && !h.cakeExists() && !h.cakeHeld()) { if ((c.cakeT += dt) >= K.CAKE_BACK) { c.cakeT = 0; h.respawnCake(); } } else c.cakeT = 0;
      if (near && c.growlT <= 0 && c.growlCool <= 0) { c.growlT = K.GROWL; c.growlCool = K.GROWL_EVERY; c.barkAt = c.barkT <= 0 && h.flock().length ? K.GROWL * .5 : null; if (c.barkAt != null) c.barkT = K.BARK_EVERY; h.on("growl"); }
      if (c.growlT > 0) { const g0 = c.growlT; c.growlT -= dt; if (c.barkAt != null && g0 > c.barkAt && c.growlT <= c.barkAt) { c.barkAt = null; bark(); } c.face = Math.sign(hero.x - c.x) || c.face; c.show = "growl"; return; }
      c.show = null;
      if (c.pause > 0) { c.pause -= dt; return; }
      if (c.mode === "drive") {   // the goat runs ahead into his pen, he trots behind it
        const g = c.chase; if (!g || g.st !== "chased") { c.chase = null; c.mode = "return"; return; }
        c.chaseT += dt;
        if (c.chaseT > K.CHASE_GIVEUP) { keep(g, true); c.chase = null; c.mode = "return"; return; }
        if (dist(c, g) > K.CHASE_BEHIND) { go(at(g), cfg.speed * 1.1, dt); c.moving = true; }
        if (P.inside(g)) { keep(g, false); c.chase = null; c.mode = "return"; }
        return;
      }
      if (c.mode === "fetch") {
        const tg = c.target; if (!tg || !loose(tg.g)) { c.target = null; c.mode = "return"; return; }
        if ((c.thinkT -= dt) <= 0) { c.thinkT = K.RETHINK; const nx = nextGoat(); if (!nx) { c.target = null; c.mode = "return"; return; } c.target = nx; }
        const t2 = c.target; t2.s = standFor(t2.g); const arrived = t2.s < 0 || go(t2.s, cfg.speed, dt); c.moving = true;
        if (dist(c, t2.g) < K.COLLECT_RANGE || (arrived && dist(c, t2.g) < 1.05)) take(t2.g); else if (arrived) { c.target = null; c.mode = "return"; }
        return;
      }
      // on guard, or walking back to his post: look for a loose goat now and then
      if ((c.thinkT -= dt) <= 0) { c.thinkT = K.RETHINK; const nx = nextGoat(); if (nx) { c.target = nx; c.mode = "fetch"; return; } }
      if (c.mode === "return" || Math.hypot(c.x - P.guard.x - .5, c.y - P.guard.y - .5) > .05) { c.mode = "return"; c.moving = true; if (go(P.guardI, cfg.speed, dt)) { c.mode = "guard"; c.face = P.step[0] ? -P.step[0] : c.face; } }
      else c.mode = "guard";
    }
    function stepGoat(g, dt) {   // a goat he has: the one he chases runs to his pen, the ones inside stand at their places
      if (g.st === "chased") {
        if (c.pause > 0 || c.growlT > 0) return;   // it freezes while he woofs or growls
        const f = toPen(), i = at(g), tg = f[i] >= 1e9 ? null : f[i] === 0 ? P.spots[0] : downhill(g, f, P.spots[0]);
        if (!tg) return;
        const dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy);
        if (d > .01) { const mv = Math.min(d, cfg.speed * K.CHASE_PACE * dt * h.pace(g)); h.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
        return;
      }
      if (g.st === "kept") {
        g.fear = 0; const s = g.spot, dx = s.x - g.x, dy = s.y - g.y, d = Math.hypot(dx, dy);
        if (d > .03) { const mv = Math.min(d, K.KEPT_PACE * dt); const x0 = g.x, y0 = g.y; h.goatMove(g, dx / d * mv, dy / d * mv); if (Math.hypot(g.x - x0, g.y - y0) < mv * .2) { g.x += dx / d * mv; g.y += dy / d * mv; } if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
        return;
      }
    }
    // the squares his body takes from goats: asleep (eating, waking) along his own row, one square each way. Awake, he stands in the
    // opening and goats he has stay put (they are "kept"), so his body needs no squares.
    function blocksGoat(x, y) {
      if (asleep() || eating() || waking()) return P.lie.some(([lx, ly]) => lx === x && ly === y);
      return false;
    }
    return { c, P, K, step, stepGoat, feed, kept, keptCount: () => kept().length, busy, asleep, blocksGoat, release, retrap, bark, edge: (a, b) => edgeBlocked(P, a, b) };
  }

  // ---- his pen in pictures: the pen floor in its squares, the doghouse, and the fence on the edges (Kelly's pen pieces at half size,
  // a post every half square, centered on the edge line; the two ends on the open side use the fence end). pics: { floor, house, rail, post, end } ----
  function drawPen(ctx, P, T, pic) {
    if (!P) return;
    const s = P.sq, fl = pic.floor;
    if (fl) for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) ctx.drawImage(fl, x * T, y * T, T + .5, T + .5);
    const rail = pic.rail, post = pic.post, ph = T * .5, pw = post ? ph * post.width / post.height : ph * .3, rh = T * .5;
    const posts = [];
    for (const e of P.hEdges) { if (rail) ctx.drawImage(rail, e.x0 * T, e.y * T - rh * .55, (e.x1 - e.x0) * T, rh); for (let x = e.x0; x <= e.x1 + 1e-6; x += .5) posts.push([x, e.y]); }
    for (const e of P.vEdges) { if (rail) { ctx.save(); ctx.translate(e.x * T, e.y0 * T); ctx.rotate(Math.PI / 2); ctx.drawImage(rail, 0, -rh * .5, (e.y1 - e.y0) * T, rh); ctx.restore(); } for (let y = e.y0; y <= e.y1 + 1e-6; y += .5) posts.push([e.x, y]); }
    // the two ends on the open side: Kelly's fence end, flipped so its post stands on the end and its rail runs into the pen's fence
    // (its post is 105 of 256 pixels wide, centered at 122, and 225 tall, its foot at 248: matched to the plain post here)
    const ends = new Set(), oe = P.open === "left" ? P.hEdges.map(e => [e.x0, e.y]) : P.open === "right" ? P.hEdges.map(e => [e.x1, e.y]) : [];
    for (const [x, y] of oe) ends.add(x + "," + y);
    const seen = new Set();
    for (const [x, y] of posts.sort((a, b) => a[1] - b[1])) { const k = x + "," + y; if (seen.has(k)) continue; seen.add(k);
      if (ends.has(k) && pic.end) { const eh = ph * 256 / 225, ew = eh, flipX = P.open === "left"; ctx.save(); ctx.translate(x * T, y * T - ph * .62 + ph - eh * 248 / 256); if (flipX) ctx.scale(-1, 1); ctx.drawImage(pic.end, -ew * 122 / 256, 0, ew, eh); ctx.restore(); }
      else if (post) ctx.drawImage(post, x * T - pw / 2, y * T - ph * .62, pw, ph); }
    const hs = P.house; if (pic.house && hs.w) ctx.drawImage(pic.house, hs.x * T - T * .04, hs.y * T - T * .12, hs.w * T + T * .08, hs.h * T + T * .1);
  }
  window.CERBERUS = { NUM, pen, create, drawPen, edgeBlocked, clamp, crossed };
})();
