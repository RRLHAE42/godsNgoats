// ============================================================
//  PLACEHOLDER ENGINE  —  one shared engine for every placeholder god level.
//  Forked from sobek/game.js (Dec 23), the newest engine. The core is the same: the shepherd, the goats
//  that follow, fear and fainting, the 2 x 2 pen, the clock, the level intro, the camera and mini-map,
//  keyboard, tilt and drag. On top of it sits a LIBRARY OF MECHANICS that each god switches on in its
//  own levels.js (window.GOD for the god, window.LEVELS for its three maps and numbers), plus an optional
//  god.js (window.GOD_HOOK) for a rule only that god has.
//
//  Library (see ph/README.md):
//    mobs      chaser (hunts and eats goats inside a visible strike ring), lurer (steals goats for a few
//              seconds, then they scatter), carrier (grabs a goat or an item and drops it far away), boss
//              (has hit points; must be beaten). Any mob can be a "demon" that a charm repels.
//    god       a dignified labeled token that walks its realm, with an optional aura (fear, calm or lull).
//    events    timed: flood (the terrain pack's water tiles), dark (a light radius around the shepherd, or on the god
//              with a small light on the shepherd, tinted night or sand; Egyptian pack, Dec 24),
//              wind (a push), tilt (a slowly turning push), shift (two wall groups swap), beam (a lane burns
//              open through the walls for a while), calm (every goat calms down), hook (god.js).
//    pickups   items to collect; some open the pen (counts), some are a charm, a stone, a herb and so on.
//    mount     the shepherd finds it and rides it.   ally   follows the shepherd, shoos mobs, clears or opens tiles.
//    sites     river tiles that turn into a bridge once the shepherd brings stones.
//    clear     what the pen waits for: pickups, the mount, the charm, the boss, or a god.js rule.
//  MAZE KIT (Dec 23): # hedges (Kelly's hedge art), X obstacles, F fences, S shrines, slow ground; see ../terrain/README.md.
//  PLACEHOLDER ART: everything but Kelly's shepherd, goats, pen, hedges and fence is drawn on the canvas as simple labeled
//  shapes. Gods are a halo with their name, never a face.
// ============================================================
{
const GOD = window.GOD, HOOK = window.GOD_HOOK || {};
// ---------- tuning (tile units, seconds), from sobek/game.js ----------
const TUNE = {
  accel: 16, maxSpeed: 3.0, runSpeed: 4.6, friction: 7, heroR: 0.26, goatR: 0.22,
  rushFear: 32, assist: 6,
  thudSpeed: 3.7, thudFear: 48, thudRange: 3.2,
  followGap: 0.72, goatSpeed: 6.5, pickup: 1.0, loseTrail: 3.4,
  calmRate: 14, faintTime: 3.0, startle: 26, startleRange: 1.3, grace: 1.5,
  tiltMax: 22, tiltDead: 3
};

const cv = document.getElementById("game"), ctx = cv.getContext("2d");
const $ = id => document.getElementById(id);
// Player mode (Dec 26, nav.js): visitors don't see our working notes; the notes stay in levels.js and here.
const PLAYER = typeof window !== "undefined" && !!window.GNG_PLAYER, PCLEAN = t => PLAYER && window.GNG_clean ? window.GNG_clean(t) : t;
const hud = { saved: $("saved"), total: $("total"), alive: $("alive"), msg: $("msg"), goal: $("goal") };
const overlay = $("overlay"), ovTitle = $("ovTitle"), ovText = $("ovText"), ovRule = $("ovRule"), ovImg = $("ovImg");

// ---------- art: Kelly's shepherd, goats and pen (copied from persephone/art) + the shared terrain pack ----------
const ART = "../ph/art/";
const SPR = {
  shepWalk: { frames: ["shep-walk-1.png", "shep-walk-2.png"], fps: 6 }, shepBack: { frames: ["shep-back-a.png", "shep-back-b.png"], fps: 6 },
  shepStand: { frames: ["shep-front.png"] }, goatIdle: { frames: ["goat-idle.png"] }, goatWalk: { frames: ["goat-walk-a.png", "goat-walk-b.png"], fps: 5 },
  goatScared: { frames: ["goat-scared.png"] }, goatFaint: { frames: ["goat-faint.png"] }
};
// Dec 23: Kelly asked to clear the white left inside the outlines; cleaned copies sit in art/clean/, her originals stay in art/
for (const k in SPR) SPR[k].frames = SPR[k].frames.map(f => ART + "clean/" + f);
const LAND = TERRAIN.lands[GOD.land] || TERRAIN.lands.meadow;
const TA = n => TERRAIN.art(n);
const TILE = {
  path: [].concat(LAND.path).map(TA), alt: GOD.alt ? [].concat(GOD.alt).map(TA) : null, mud: TA(GOD.mudArt || "mud"),
  quick: TA("quicksand"), stag: TA("water-stagnant"), full: TA("water-full"), partial: TA("water-partial"), dry: TA("water-dry"), pen: ART + "pen.png",
  // maze kit: Kelly's hedge art toned to the land (GOD.hedge picks another tone), Kelly's fence. AI assumption: the tone per land
  hedge: GOD.hedgeArt ? [].concat(GOD.hedgeArt) : TERRAIN.hedgeFor(GOD.land, GOD.hedge), fence: TERRAIN.kitArt(TERRAIN.kit.fence.art[GOD.land === "winter-meadow" ? "winter" : "default"]),
  fenceAlong: TERRAIN.kitArt(TERRAIN.kit.fence.along[GOD.land === "winter-meadow" ? "winter" : "default"]),
  push: GOD.pushArt || TERRAIN.kitArt(TERRAIN.kit.push.art),   // pushable walls (Dec 25): the one shared symbol (Kelly: "a unified symbol"); a level may draw its own (Dionysus's cracked barrels)
  // Dec 25 (Dionysus): a level with its own art may name its obstacle props, its shrine and the wine its barrels spill
  obst: [].concat(GOD.obstArt || []), shrine: GOD.shrineArt || null, wine: TA(LAND.wine || "wine-puddle")
};
const IMG = {};
function load(src) { if (!src || IMG[src]) return; const im = new Image(); im.onload = () => { im.ok = true; }; im.src = src; IMG[src] = im; }
for (const k in TILE) [].concat(TILE[k] || []).forEach(load);
for (const k in SPR) SPR[k].frames.forEach(load);
for (const c of GOD.intro || []) if (c.art) load(c.art);   // pictures on the level's own intro cards (Dionysus, Dec 25)
const tileHash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
const art = src => { const im = IMG[src]; return im && im.ok ? im : null; };
const sprite = (k, t = 0) => { const a = SPR[k], f = a.frames.length > 1 ? Math.floor(t * (a.fps || 6)) % a.frames.length : 0; return art(a.frames[f]); };

// ---------- state ----------
let level = 1, L, grid, grp, W, H, T = 40, hero, goats, trail, flock, state = "ready";
let levelT = 0, time = 0, shake = 0, popups = [], puffs = [], lastCause = "", heroTile = -1, penBox = null;
let mobs = [], god = null, pickups = [], ally = null, mount = null, flags = {}, seen = {}, ev = [], temp = new Map(), zone = [], prop = [], shrineSaid = 0;
let fl = { state: "none", beat: -1, t: 0, tiles: [], orig: {}, e: null };   // the flood
let PUSHW = null;   // pushable walls (Dec 25, maze kit letter I): TERRAIN.pushWalls
let timers = [], dark = { on: false, r: 3, fear: 0 }, push = { on: false, a: 0, f: 0, spin: 0, kind: "" }, lockWhy = "", lockSaid = 0;
const keys = new Set();
const input = { kx: 0, ky: 0, tx: 0, ty: 0, sx: 0, sy: 0 };
const see = k => { seen[k] = (seen[k] || 0) + 1; };
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// map letters every god shares; GOD.legend adds that god's own letters
// maze kit (TERRAIN.kit, Dec 23): # hedge, X obstacle, F fence (goats can't cross, the shepherd hops it), S shrine
const BASE = { "#": { tile: "wall" }, "I": { tile: "wall", push: true }, "X": { tile: "wall", obst: true }, "F": { tile: "fence" }, "S": { tile: "shrine" }, ".": { tile: "floor" }, ",": { tile: "alt" }, "m": { tile: "mud" }, "q": { tile: "quick" },
  "R": { tile: "river" }, "s": { tile: "stag" }, "P": { tile: "pen" }, "@": { tile: "floor", hero: true }, "g": { tile: "floor", goat: true }, "G": { tile: "floor", god: true } };
const legend = ch => (GOD.legend && GOD.legend[ch]) || BASE[ch] || BASE["."];
const merged = (a, b) => Object.assign({}, a || {}, b || {});
const mobCfg = k => merged(GOD.mobs && GOD.mobs[k], L.mobs && L.mobs[k]);
const clearCfg = () => merged(GOD.clear, L.clear);

const tileAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? "wall" : grid[(y | 0) * W + (x | 0)];
const idx = (x, y) => (y | 0) * W + (x | 0);
const ctr = i => ({ x: i % W + .5, y: ((i / W) | 0) + .5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const wet = t => t === "river" || t === "flood" || t === "stag";
const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "carried";
const safeAt = i => !!(zone[i] && GOD.zones && GOD.zones[zone[i]] && GOD.zones[zone[i]].safe);
// shared terrain pack (../terrain/terrain.js): each tile is a lane with a speed, or an obstacle that blocks
const kindOf = t => t === "floor" || t === "zone" ? (GOD.floorKind || "path") : t === "alt" ? (GOD.altKind || "path") : t === "pen" || t === "bridge" ? "path"
  : t === "river" ? "water-full" : t === "flood" ? "water-" + fl.state : t === "stag" ? "water-stagnant" : t === "quick" ? "quicksand" : t;
const heroBlocks = t => (hero && hero.flyT > 0 && (t === "river" || t === "flood")) ? false : TERRAIN.blocks(kindOf(t), "hero");
const goatBlocks = t => (t === "pen" && lockWhy) ? true : TERRAIN.blocks(kindOf(t), "herd");
const groundPace = o => TERRAIN.pace(kindOf(tileAt(o.x, o.y)), o === hero ? "hero" : "herd") * (o === hero && mount && mount.riding ? (mount.K.speed || 1) : 1);
const lane = t => t === "floor" || t === "alt" || t === "mud" || t === "zone" || t === "bridge" || t === "wine" || t === "web";   // web: Athena's Arachne webs (Dec 25)
const occupied = i => idx(hero.x, hero.y) === i || goats.some(g => live(g) && idx(g.x, g.y) === i) || (ally && ally.won && idx(ally.x, ally.y) === i);
function canSee(a, b) {   // nothing but walls blocks a line of sight
  const n = Math.ceil(dist(a, b) / .2);
  for (let i = 1; i < n; i++) if (tileAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n) === "wall") return false;
  return true;
}
// breadth-first search: the next tile on the way from `from` to the nearest tile that goal() accepts
function route(from, goal, pass, max = 1e9) {
  const s0 = idx(from.x, from.y), prev = new Map([[s0, -1]]), q = [s0];
  for (let k = 0; k < q.length && k < max; k++) {
    const c = q[k];
    if (c !== s0 && goal(c)) { let n = c; while (prev.get(n) !== s0) n = prev.get(n); return ctr(n); }
    const cx = c % W, cy = (c / W) | 0;
    for (const [dx, dy] of N4) { const nx = cx + dx, ny = cy + dy, n = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !prev.has(n) && pass(n)) { prev.set(n, c); q.push(n); } }
  }
  return null;
}
function reach(from, pass) {   // every tile you can walk to
  const s0 = idx(from.x, from.y), seenT = new Set([s0]), q = [s0];
  for (let k = 0; k < q.length; k++) { const c = q[k], cx = c % W, cy = (c / W) | 0;
    for (const [dx, dy] of N4) { const n = (cy + dy) * W + cx + dx; if (cx + dx >= 0 && cy + dy >= 0 && cx + dx < W && cy + dy < H && !seenT.has(n) && pass(n)) { seenT.add(n); q.push(n); } } }
  return seenT;
}
const goatPass = i => !goatBlocks(grid[i]) && grid[i] !== "pen";

// ---------- tile groups: walls or water that open and close (Kelly's and AI rules per god, in levels.js) ----------
const groupTiles = {};
function setOpen(i, open) {   // open = the group's lane; closed = its closed tile
  const gd = (GOD.groups || {})[grp[i]] || {};
  grid[i] = open ? (gd.open || "floor") : (gd.closed || "wall");
}
// a tile opened for a while: it closes again when its time runs out, but never over anyone standing in it
// AI assumption (Dec 25): a pushable wall is never burned or faded open
function tempOpen(i, secs, as) { if ((grid[i] !== "wall" && !temp.has(i)) || (PUSHW && PUSHW.has(i))) return; grid[i] = as || "floor"; temp.set(i, secs); see("temp-open"); }
function stepTemp(dt) {
  for (const [i, s] of temp) {
    const n = s - dt; if (n > 0) { temp.set(i, n); continue; }
    if (occupied(i) || mobs.some(m => idx(m.x, m.y) === i)) { temp.set(i, .4); continue; }
    temp.delete(i); grid[i] = "wall"; see("temp-close");
  }
}
const closeLater = new Set();   // tiles waiting to close once nobody stands in them
function closeTile(i) { if (occupied(i)) { closeLater.add(i); return; } closeLater.delete(i); setOpen(i, false); }
function openGroup(name) { for (const i of groupTiles[name] || []) { closeLater.delete(i); setOpen(i, true); } }
function closeGroup(name) { for (const i of groupTiles[name] || []) closeTile(i); }

// ---------- the pen: it waits for the god's clear conditions ----------
function penWhy() {
  const c = clearCfg();
  if (c.pickups) for (const k in c.pickups) if ((hero.items[k] || 0) < c.pickups[k]) return (c.pickupsWhy || "Collect {n} {what} to open the pen.").replace("{n}", c.pickups[k] - (hero.items[k] || 0)).replace("{what}", (GOD.pickups[k] || {}).plural || k);
  if (c.ally && !(ally && ally.won)) return c.ally;
  if (c.charm && !hero.charm) return c.charm;
  if (c.boss && !flags.bossDown) return c.boss;
  if (c.mount && !(mount && mount.riding)) return c.mount;
  if (HOOK.penLock) { const r = HOOK.penLock(PH); if (r) return r; }
  return "";
}

// ---------- the god: a dignified labeled token (PLACEHOLDER) that walks its realm ----------
const godWalks = t => lane(t);
function homeAround(w, range) {
  const home = new Set(), s0 = idx(w.x, w.y), d = { [s0]: 0 }, q = [s0]; home.add(s0);
  while (q.length) {
    const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    if (d[c] >= range) continue;
    for (const [dx, dy] of N4) { const n = (cy + dy) * W + cx + dx; if (!(n in d) && godWalks(tileAt(cx + dx, cy + dy))) { d[n] = d[c] + 1; home.add(n); q.push(n); } }
  }
  return home;
}
function pickStep(w) {
  const cx = w.tx, cy = w.ty, opts = [];
  for (const [dx, dy] of N4) { const nx = cx + dx, ny = cy + dy; if (godWalks(tileAt(nx, ny)) && w.home.has(ny * W + nx) && !(nx === w.px && ny === w.py)) opts.push([nx, ny]); }
  const pick = opts.length ? opts[(Math.random() * opts.length) | 0] : (w.px >= 0 ? [w.px, w.py] : [cx, cy]);
  w.px = cx; w.py = cy; w.tx = pick[0]; w.ty = pick[1];
}
function placeGod(x, y) { god.x = x; god.y = y; god.tx = Math.floor(x); god.ty = Math.floor(y); god.px = -1; god.home = homeAround(god, god.K.range || 6); pickStep(god); }
function stepGod(dt) {
  if (!god) return;
  const K = god.K;
  if (K.speed && !god.stopT) {
    const gx = god.tx + .5, gy = god.ty + .5, dx = gx - god.x, dy = gy - god.y, d = Math.hypot(dx, dy), mv = K.speed * dt;
    if (d <= mv) { god.x = gx; god.y = gy; pickStep(god); } else { god.x += dx / d * mv; god.y += dy / d * mv; }
    if (!godWalks(tileAt(god.tx + .5, god.ty + .5))) pickStep(god);
  }
  god.stopT = Math.max(0, (god.stopT || 0) - dt);
  const A = K.aura; if (!A) return;
  for (const g of goats) {
    if (!live(g) || g.st === "fainted" || dist(g, god) > A.radius) continue;
    if (A.fear) { g.fear = Math.max(0, g.fear + A.fear * dt); see(A.fear > 0 ? "aura-fear" : "aura-calm"); }
    if (A.lull && g.st === "follow") { flock.splice(flock.indexOf(g), 1); g.st = "idle"; g.lullT = A.lull; pop(g.x, g.y, A.lullSay || "♪"); see("lull"); if (A.lullMsg) say(A.lullMsg); }
  }
}

// ---------- mobs: chasers, lurers, carriers and bosses (PLACEHOLDER shapes) ----------
function mobPass(m, fleeing) {
  const K = m.K, cr = hero.charm && K.demon && !fleeing ? charmR() : 0;
  return i => {
    const t = grid[i];
    if (t === "pen" || t === "shrine" || safeAt(i)) return false;   // AI assumption: creatures don't step on a shrine (maze kit)
    if (cr && Math.hypot(i % W + .5 - hero.x, ((i / W) | 0) + .5 - hero.y) < cr) return false;   // a demon can't step inside the charm's circle
    if (K.walk === "water") return wet(t);
    if (K.walk === "any") return t !== "wall";
    return !goatBlocks(t);
  };
}
// darkness (Egyptian pack, Dec 24): the light can sit on the god (Ra's barque) with a small light on the shepherd too
function lightAt() { return dark.at === "god" && god ? god : hero; }
function inLight(o) { const c = lightAt(); return dist(o, c) <= dark.r || (c !== hero && dark.heroR > 0 && dist(o, hero) <= dark.heroR); }
const charmR = () => hero.charm ? ((GOD.pickups[hero.charm] || {}).radius || 2.5) : 0;
const prey = g => live(g) && tileAt(g.x, g.y) !== "pen" && !safeAt(idx(g.x, g.y));
function nearestGoat(m, r, look) {
  let best = null, bd = r;
  for (const g of goats) { if (!prey(g)) continue; const d = dist(g, m); if (d < bd && (!look || canSee(m, g))) { bd = d; best = g; } }
  return best;
}
function repelledBy(m) {
  const K = m.K;
  if (K.demon && hero.charm && dist(hero, m) < charmR() + .4) { if (m.mode !== "flee") see("repel-charm"); return hero; }
  if (K.allyFear && ally && ally.won && dist(ally, m) < (ally.K.shoo || 2)) { if (m.mode !== "flee") { see("repel-ally"); pop(ally.x, ally.y, ally.K.shooSay || "shoo!"); } return ally; }
  if (mount && mount.riding && K.mountFear !== false && dist(hero, m) < (mount.K.scare || 2)) { if (m.mode !== "flee") see("repel-mount"); return hero; }
  if (god && god.K.repel && K.demon && dist(god, m) < god.K.repel) { if (m.mode !== "flee") see("repel-god"); return god; }
  if (m.fleeFrom && m.fleeT > 0) return m.fleeFrom;
  return null;
}
function moveTo(m, p, sp, dt) {
  const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1, mv = Math.min(d, sp * dt);
  m.x += dx / d * mv; m.y += dy / d * mv; if (Math.abs(dx) > .01) m.face = Math.sign(dx); return d - mv < .04;
}
function moveAway(m, from, dt) {
  if (!m.nx || m.re <= 0 || Math.hypot(m.nx.x - m.x, m.nx.y - m.y) < .05) {
    m.re = .3; const pass = mobPass(m, true), c = idx(m.x, m.y); let best = null, bd = dist(m, from) - .01;
    for (const [dx, dy] of N4) { const n = c + dy * W + dx; if (!pass(n)) continue; const p = ctr(n), d = dist(p, from); if (d > bd) { bd = d; best = p; } }
    m.nx = best || ctr(c);
  }
  moveTo(m, m.nx, (m.K.speed || 1) * 1.15 * TERRAIN.pace(kindOf(tileAt(m.x, m.y)), "herd"), dt);
}
function wander(m, dt) {
  if (!m.nx || Math.hypot(m.nx.x - m.x, m.nx.y - m.y) < .05) {
    const pass = mobPass(m), c = idx(m.x, m.y), K = m.K;
    const opts = N4.map(([dx, dy]) => c + dy * W + dx).filter(n => pass(n) && (!K.post || Math.hypot(n % W + .5 - m.hx, ((n / W) | 0) + .5 - m.hy) <= K.post));
    const n = opts.length ? opts[(Math.random() * opts.length) | 0] : c; m.nx = ctr(n);
  }
  moveTo(m, m.nx, (m.K.speed || 1) * .5, dt);
}
function stunHero(m, secs, msg) {
  hero.stunT = secs; const d = dist(hero, m) || 1; hero.vx = (hero.x - m.x) / d * 5; hero.vy = (hero.y - m.y) / d * 5; shake = .3;
  see("stun"); if (msg) say(msg);
}
function eat(m, g) {
  m.face = Math.sign(g.x - m.x) || m.face; m.x = g.x; m.y = g.y; kill(g, m.K.eatSay || "was taken by a " + (m.K.label || "monster"), m.kind);
  m.mode = "eat"; m.t = m.K.eatTime || 2; shake = .45; popBig(m.x, m.y, m.K.snap || "SNAP!"); see("chase-eat");
}
function stepMobs(dt) {
  for (const m of mobs) {
    const K = m.K; m.t -= dt; m.re = (m.re || 0) - dt; m.hitCool = Math.max(0, (m.hitCool || 0) - dt); m.fleeT = Math.max(0, (m.fleeT || 0) - dt); m.cool = Math.max(0, (m.cool || 0) - dt);
    if (K.role === "hook") { if (HOOK.mobStep) HOOK.mobStep(m, dt, PH); continue; }   // a creature only that god has (Dionysus's Kitty)
    if (m.pinT > 0) { m.pinT -= dt; continue; }
    if (K.role === "carrier") { stepCarrier(m, dt); continue; }
    if (m.mode === "yield") { m.fade -= dt; if (m.fade <= 0) m.gone = true; continue; }
    if (m.mode === "eat") { if (m.t <= 0) { m.mode = "rest"; m.t = K.rest || 4; } continue; }
    if (m.mode === "rest") { if (m.t <= 0) m.mode = "hunt"; continue; }
    const rep = repelledBy(m);
    if (rep) { m.mode = "flee"; m.from = rep; m.t = Math.max(m.t, 1); }
    if (m.mode === "flee" || m.mode === "retreat") {
      if (m.t <= 0 && !rep) { m.mode = "hunt"; m.nx = null; }
      else { moveAway(m, m.from, dt); if (K.role === "lurer") freeStolen(m); continue; }
    }
    // the strike ring: any goat that steps inside it is taken
    if (K.strike > 0) { const g = nearestGoat(m, K.strike); if (g) { eat(m, g); continue; } }
    if (K.scare) for (const g of goats) if (live(g) && g.st !== "fainted" && dist(g, m) < K.scare) g.fear += (K.fright || 20) * dt;
    if (K.stunHero && hero.stunT <= 0 && dist(hero, m) < .7 && !(K.demon && hero.charm) && !(mount && mount.riding)) stunHero(m, K.stunHero, K.stunSay);
    if (K.role === "boss" && dist(hero, m) < .8 && m.hitCool <= 0 && hero.stunT <= 0) { bossHit(m); continue; }
    if (K.shoo > 0 && !hero.noShoo && dist(hero, m) < K.shoo && hero.stunT <= 0) {   // hero.noShoo: Inanna's sixth gate (Dec 25)
      m.mode = "retreat"; m.from = hero; m.t = K.retreat || 2.5; m.nx = null; see("shoo"); pop(m.x, m.y, K.shooSay || "shoo!"); if (K.role === "lurer") freeStolen(m); continue; }
    if (K.role === "lurer") { stepLurer(m, dt); continue; }
    // hunt the nearest goat it can see; otherwise the shepherd (if it hunts people) or wander its post
    const p = K.sight ? nearestGoat(m, K.sight, true) : null, tgt = p || (K.huntHero && dist(hero, m) < K.huntHero && !(K.demon && hero.charm) ? hero : null);
    if (tgt) {
      if (m.re <= 0 || !m.nx || Math.hypot(m.nx.x - m.x, m.nx.y - m.y) < .05) {
        m.re = .3; const ti = idx(tgt.x, tgt.y);
        const pass = mobPass(m);
        m.nx = idx(m.x, m.y) === ti ? { x: tgt.x, y: tgt.y } : route(m, i => i === ti, i => pass(i) || i === ti, 900);
        if (m.nx && K.post && Math.hypot(m.nx.x - m.hx, m.nx.y - m.hy) > K.post + .5) m.nx = null;   // a guard keeps to its post
      }
      if (m.nx) { moveTo(m, m.nx, (K.speed || 1) * TERRAIN.pace(kindOf(tileAt(m.x, m.y)), "herd"), dt); continue; }
    }
    wander(m, dt);
  }
  mobs = mobs.filter(m => !m.gone);
  for (const m of mobs) { if (m.K.role === "carrier" || m.mode === "yield") continue; const hd = dist(m, hero); if (hd < .6 && hd > 0) { hero.vx += (hero.x - m.x) / hd * 3; hero.vy += (hero.y - m.y) / hd * 3; } }
}
function freeStolen(m) {
  const held = goats.filter(g => g.st === "stolen" && g.thief === m);
  for (const g of held) { g.st = "scatter"; g.spot = scatterSpot(g); g.t = 3; see("lure-free"); }
  if (held.length) say(m.K.freeSay || "You got your goats back. Touch them to lead them again.");
}
function stepLurer(m, dt) {
  const K = m.K, held = goats.filter(g => g.st === "stolen" && g.thief === m).length;
  if (dist(hero, m) < .9 && held) { freeStolen(m); m.mode = "retreat"; m.from = hero; m.t = 3; return; }
  if (held < (K.max || 2) && m.cool <= 0) {
    const g = goats.find(g => (g.st === "idle" || g.st === "follow") && g.grace <= 0 && prey(g) && dist(g, m) < K.lure && canSee(g, m));
    if (g) { const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1); g.st = "stolen"; g.thief = m; g.t = K.hold || 6; m.cool = K.cool || 4; pop(g.x, g.y, K.lurePop || "♪"); say(K.lureSay || "A goat was lured away!"); see("lure"); }
  }
  // a lurer with goats walks away from the shepherd; without, it wanders toward goats it can see
  if (held) moveAway(m, hero, dt * .6);
  else { const g = K.sight ? nearestGoat(m, K.sight, true) : null;
    if (g && (m.re <= 0 || !m.nx)) { m.re = .4; const ti = idx(g.x, g.y); m.nx = route(m, i => i === ti, mobPass(m), 900); }
    if (g && m.nx) moveTo(m, m.nx, (K.speed || 1) * .8, dt); else wander(m, dt); }
}
function bossHit(m) {
  const K = m.K;
  if (K.needAlly && !(ally && ally.won && dist(ally, m) < (ally.K.fight || 2.6))) { stunHero(m, 1.1, K.aloneSay); m.hitCool = 1.2; see("boss-alone"); return; }
  m.hp--; m.hitCool = K.hitCool || 1.2; m.mode = "retreat"; m.from = hero; m.t = 1.4; m.nx = null; shake = .4; see("boss-hit");
  popBig(m.x, m.y, K.hitSay || "Hit!"); if (ally && ally.won) pop(ally.x, ally.y, ally.K.fightSay || "!");
  if (m.hp <= 0) { m.mode = "yield"; m.fade = 1.6; flags.bossDown = true; see("boss-down"); say(K.downSay || "The boss is beaten!"); for (let i = 0; i < 10; i++) puffs.push({ x: m.x, y: m.y, vx: Math.cos(i * .63) * 1.6, vy: Math.sin(i * .63) * 1.6, life: .9 }); }
  else say((K.hitMsg || "Hit! {n} to go.").replace("{n}", m.hp));
}
// carriers fly over the walls (from ahpuch's owl): they snatch a goat, or an item, and drop it far away
function dropSpot(from, m) {
  const K = m.K, ok = reach(hero, i => goatPass(i) || grid[i] === "pen"), opts = [];
  for (const i of ok) {
    if (!lane(grid[i]) || occupied(i) || pickups.some(p => !p.taken && idx(p.x, p.y) === i)) continue;
    const p = ctr(i);
    if (K.drop && K.drop.startsWith("zone:")) { if (zone[i] === K.drop.slice(5)) opts.push(p); continue; }
    if (K.drop === "pen") { const pd = penBox ? Math.hypot(p.x - penBox.x - 2.5, p.y - penBox.y - 1) : 0; if (pd >= 1 && pd <= (K.near || 3.5)) opts.push(p); continue; }
    if (Math.hypot(p.x - from.x, p.y - from.y) >= (K.far || 8) && (!penBox || Math.hypot(p.x - penBox.x - 1, p.y - penBox.y - 1) > 3)) opts.push(p);
  }
  return opts.length ? opts[(Math.random() * opts.length) | 0] : { x: from.x, y: from.y };
}
function carrierPrey(m) {
  const K = m.K;
  if (K.carries === "pickup") { const ps = pickups.filter(p => !p.taken && p.type === K.pickup && !p.held); return ps.length ? ps[(Math.random() * ps.length) | 0] : null; }
  let pool = goats.filter(g => (g.st === "idle" || g.st === "follow" || g.st === "scatter") && prey(g));
  if (K.helpful) pool = pool.filter(g => g.st !== "follow" && (!K.wetOnly || fl.beat >= 0));
  if (K.prefer === "flock" && pool.some(g => g.st === "follow")) pool = pool.filter(g => g.st === "follow");
  return pool.length ? pool[(Math.random() * pool.length) | 0] : null;
}
function stepCarrier(m, dt) {
  const K = m.K, perch = { x: m.hx, y: m.hy - .3 };
  if (m.mode === "perch") {
    m.x = perch.x; m.y = perch.y;
    if (m.t <= 0 && (!K.when || HOOK.carrierWhen && HOOK.carrierWhen(m))) { const p = carrierPrey(m); if (!p) { m.t = 2; return; }
      m.prey = p; m.mode = "hunt"; popBig(m.x, m.y, K.goPop || "Swoop!"); say(K.goSay || "Something is flying at a goat! Stand right beside it."); see("carry-go"); }
    return;
  }
  const g = m.prey, isGoat = goats.includes(g);
  if (m.mode === "hunt") {
    if (!g || (isGoat && (!live(g) || tileAt(g.x, g.y) === "pen")) || (!isGoat && g.taken)) { m.mode = "return"; return; }
    if (moveTo(m, { x: g.x, y: g.y - .2 }, K.speed || 4, dt)) {
      if (dist(hero, g) < (K.guard || 1.2) && !K.helpful) { m.mode = "return"; m.prey = null; pop(m.x, m.y, "shoo!"); say(K.guardSay || "You kept it off your goat."); see("carry-guard"); return; }
      m.mode = "grab"; m.t = .9;
      if (isGoat) { const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1); g.st = "carried"; g.fear = 0; } else g.held = true;
    }
    return;
  }
  if (m.mode === "grab") { g.x = m.x; g.y = m.y + .2; if (m.t <= 0) { m.mode = "carry"; m.to = dropSpot(g, m); } return; }
  if (m.mode === "carry") {
    if (moveTo(m, { x: m.to.x, y: m.to.y - .2 }, K.carry || 3, dt)) {
      // Dec 27: a pushable wall may have slid onto the drop spot while it flew: pick another spot (found by the push checks)
      if (isGoat && (goatBlocks(tileAt(m.to.x, m.to.y)) || (PUSHW && PUSHW.has(idx(m.to.x, m.to.y))))) { m.to = dropSpot(g, m); return; }
      g.x = m.to.x; g.y = m.to.y;
      if (isGoat) { g.st = "idle"; g.fear = K.helpful ? 0 : (K.dropFear ?? 50); g.grace = 1; g.lullT = K.dropLull || 0; } else g.held = false;
      pop(g.x, g.y, K.dropPop || "thump!"); m.mode = "return"; m.prey = null; say(K.dropSay || "It dropped your goat far away. Look on the mini-map."); see("carry-drop");
    } else { g.x = m.x; g.y = m.y + .2; }
    return;
  }
  if (m.mode === "return") { if (moveTo(m, perch, K.speed || 4, dt)) { m.mode = "perch"; m.t = K.every || 15; } }
}

// ---------- the ally and the mount ----------
function stepAlly(dt) {
  if (!ally) return;
  const K = ally.K;
  if (!ally.won) { if (dist(hero, ally) < .85 && hero.stunT <= 0) { ally.won = true; see("ally-won"); popBig(ally.x, ally.y, K.winPop || "Friend!"); say(K.winSay || "A friend joins you."); } return; }
  const p = trailPoint(K.gap || .55); ally.x += (p.x - ally.x) * Math.min(1, dt * 8); ally.y += (p.y - ally.y) * Math.min(1, dt * 8);
  if (Math.abs(p.x - ally.x) > .01) ally.face = Math.sign(p.x - ally.x);
  for (const name of K.clears || []) for (const i of groupTiles[name] || []) {
    if (grid[i] !== "wall" || Math.hypot(i % W + .5 - ally.x, ((i / W) | 0) + .5 - ally.y) > (K.reach || 1.6)) { ally.work.delete(i); continue; }
    const t = (ally.work.get(i) || 0) + dt; ally.work.set(i, t);
    if (t >= (K.clearTime || 1.5)) { ally.work.delete(i); setOpen(i, true); grp[i] = null; see("ally-clear"); pop(i % W + .5, ((i / W) | 0) + .5, K.clearPop || "cleared!"); shake = .2; }
  }
  for (const name of K.opens || []) for (const i of groupTiles[name] || []) {
    if (Math.hypot(i % W + .5 - ally.x, ((i / W) | 0) + .5 - ally.y) > (K.reach || 1.6)) continue;
    if (grid[i] === "wall") { see("ally-open"); pop(i % W + .5, ((i / W) | 0) + .5, K.openPop || "squeak!"); }
    if (grid[i] === "wall" || temp.has(i)) { grid[i] = "floor"; temp.set(i, K.hold || 3); }
  }
}
function stepMount(dt) {
  if (!mount) return;
  const K = mount.K;
  if (!mount.riding) { if (dist(hero, mount) < .85) { mount.riding = true; see("mount"); popBig(mount.x, mount.y, K.mountPop || "Up you go!"); say(K.mountSay || "You are riding."); } return; }
  mount.x = hero.x; mount.y = hero.y;
  if (K.calm) for (const g of goats) if (live(g) && dist(g, hero) < K.calm) { g.fear = Math.max(0, g.fear - (K.calmRate || 40) * dt); }
}

// ---------- pickups ----------
function stepPickups(dt) {
  for (const p of pickups) {
    const K = GOD.pickups[p.type] || {};
    if (p.taken) { if (K.respawn && (p.back -= dt) <= 0) p.taken = false; continue; }
    if (p.held) continue;
    if (K.attract) for (const g of goats) if (g.st === "idle" && g.grace <= 0 && dist(g, p) < K.attract && dist(g, p) > .6 && canSee(g, p) && !g.drawn) { callGoat(g, p, 4); see("attract"); }
    if (dist(hero, p) > .6 || hero.stunT > 0) continue;
    p.taken = true; p.back = K.respawn || 0; hero.items[p.type] = (hero.items[p.type] || 0) + 1; see("pickup:" + p.type);
    pop(p.x, p.y, K.pop || ((K.label || p.type) + "!"));
    const fx = K.effect;
    if (fx === "charm" && !hero.charm) { hero.charm = p.type; see("charm"); }
    if (fx === "stone") hero.stones++;
    if (fx === "herb") {   // the herb wakes fainted goats and brings back goats that were taken (up to K.revive)
      for (const g of goats) if (g.st === "fainted") { g.st = "idle"; g.fear = 0; }
      let n = 0; for (const g of goats) { if (n >= (K.revive || 2)) break; if (g.st !== "dead") continue;
        Object.assign(g, { st: "idle", fear: 0, x: hero.x + (Math.random() - .5) * .4, y: hero.y + (Math.random() - .5) * .4, grace: 1, lullT: 0 }); n++; see("revive"); }
      updateHud();
    }
    if (fx === "discus") hero.discus = true;
    if (fx === "fly") { hero.flyT = K.secs || 8; see("fly"); }
    if (fx === "reveal") { flags.revealT = K.secs || 6; see("reveal"); }
    if (fx === "calm") for (const g of goats) if (live(g) && dist(g, p) < (K.radius || 3)) g.fear = 0;
    if (HOOK.pickup) HOOK.pickup(p, PH);
    if (K.say) say(K.say.replace("{n}", hero.items[p.type]));
  }
}
// goats walk to a spot on their own (pulled by a flute, a sweet on the path...)
function callGoat(g, to, secs) { if (g.st === "follow") { flock.splice(flock.indexOf(g), 1); } g.st = "drawn"; g.to = to; g.t = secs; g.drawn = true; }

// ---------- events ----------
function initEvents() { ev = (L.events || []).map(e => Object.assign({}, e, { next: e.first ?? e.every, on: 0 })); }
function stepEvents(dt) {
  for (const e of ev) {
    if (e.on > 0) { e.on -= dt; evTick(e, dt); if (e.on <= 0) evEnd(e); continue; }
    if (e.next == null) continue;
    if ((e.next -= dt) <= 0) { e.next = e.every || null; if (e.type === "flood" && fl.beat >= 0) continue; e.on = e.dur || (e.type === "flood" ? e.rise + e.hold + e.fall : .01); evStart(e); see("event:" + (e.name || e.type)); }
  }
}
const islandAt = (o, set) => { const x = o.x | 0, y = o.y | 0; for (const [dx, dy] of [[0, 0], ...N4]) set.add((y + dy) * W + x + dx); };
const livingAll = () => [hero, ...goats.filter(live)];
function evStart(e) {
  if (e.say) say(e.say);
  if (e.pop) popBig(god ? god.x : hero.x, god ? god.y : hero.y, e.pop);
  if (e.type === "flood") {   // the terrain pack's flood beats: partial, full, partial, gone (from sobek)
    const island = new Set(); for (const o of livingAll()) islandAt(o, island);
    fl = { state: "partial", beat: 0, t: e.rise, tiles: [], orig: {}, e };
    for (let i = 0; i < W * H; i++) if ((lane(grid[i]) || grid[i] === "quick" || grid[i] === "stag") && grid[i] !== "bridge" && !island.has(i) && !safeAt(i) && !(e.only && !e.only.includes(zone[i]))) { fl.orig[i] = grid[i]; grid[i] = "flood"; fl.tiles.push(i); }
    shake = .5;
  }
  if (e.type === "dark") { dark = { on: true, r: e.light || 3, fear: e.fear || 0, at: e.at || null, heroR: e.heroR || 0, tint: e.tint || null, hideMap: !!e.hideMap }; }
  if (e.type === "wind" || e.type === "tilt") { push = { on: true, a: (e.type === "wind" ? ((Math.random() * 4) | 0) * Math.PI / 2 : Math.random() * 6.28), f: e.force || .8, spin: e.spin || 0, kind: e.type, label: e.label }; }
  if (e.type === "shift") {   // two wall groups swap: one opens as the other closes
    flags["shift:" + e.a] = !flags["shift:" + e.a]; const aOpen = flags["shift:" + e.a];
    openGroup(aOpen ? e.a : e.b); closeGroup(aOpen ? e.b : e.a); shake = .35;
  }
  if (e.type === "beam") {   // a lane of walls burns open for a while; never the border or the pen's walls
    const src = god || hero, row = Math.random() < .5, cx = src.x | 0, cy = src.y | 0, list = [];
    for (let k = 1; k < (row ? W : H) - 1; k++) { const x = row ? k : cx, y = row ? cy : k, i = y * W + x;
      if (grid[i] === "wall" && !nearPen(x, y) && !grp[i] && !PUSHW.has(i)) list.push(i); }
    for (const i of list) tempOpen(i, e.dur, "floor");
    flags.beam = { row, at: row ? cy : cx, t: e.dur }; shake = .5;
  }
  if (e.type === "calm") { for (const g of goats) if (live(g)) { g.fear = 0; if (g.st === "fainted") g.st = "idle"; } see("calm"); }
  if (e.type === "hook" && HOOK.event) HOOK.event(e, "start", 0, PH);
}
function evTick(e, dt) {
  if (e.type === "flood") stepFlood(dt);
  if (e.type === "tilt") push.a += push.spin * dt;
  if (e.type === "hook" && HOOK.event) HOOK.event(e, "tick", dt, PH);
  if (e.type === "flood" && e.fear && fl.state === "full") for (const g of goats) if (live(g) && !safeAt(idx(g.x, g.y)) && tileAt(g.x, g.y) !== "pen") g.fear += e.fear * dt;
}
function evEnd(e) {
  if (e.type === "flood") { for (const i of fl.tiles) if (grid[i] === "flood") grid[i] = fl.orig[i]; fl = { state: "none", beat: -1, t: 0, tiles: [], orig: {}, e: null }; if (e.endSay) say(e.endSay); }
  if (e.type === "dark") dark.on = false;
  if (e.type === "wind" || e.type === "tilt") push.on = false;
  if (e.type === "beam") flags.beam = null;
  if (e.type === "hook" && HOOK.event) HOOK.event(e, "end", 0, PH);
  if (e.type !== "flood" && e.endSay) say(e.endSay);
}
function stepFlood(dt) {
  if (fl.beat < 0 || (fl.t -= dt) > 0) return;
  const e = fl.e, beats = [["partial", e.rise], ["full", e.hold], ["partial", e.fall], ["none", 0]];
  const b = beats[++fl.beat]; if (!b) return; fl.t = b[1]; fl.state = b[0];
  if (b[0] === "full") { const isl = new Set(); for (const o of livingAll()) islandAt(o, isl); for (const i of isl) if (grid[i] === "flood") grid[i] = fl.orig[i]; if (e.fullSay) say(e.fullSay); }
}
const nearPen = (x, y) => penBox && x >= penBox.x - 1 && x <= penBox.x + penBox.w && y >= penBox.y - 1 && y <= penBox.y + penBox.h;
function stepGroups(dt) {
  for (const i of closeLater) if (!occupied(i)) { closeLater.delete(i); setOpen(i, false); }
  // tiles that grab or poison goats that come near (Rama's mysterious trees, Kaliya's water...)
  for (const name in GOD.groups) {
    const gd = GOD.groups[name]; if (!gd.near) continue;
    for (const g of goats) {
      if (!live(g) || g.st === "fainted" || g.st === "stolen") continue;
      for (const i of groupTiles[name] || []) {
        if (gd.near.when === "closed" && grid[i] !== (gd.closed || "wall")) continue;
        if (Math.hypot(i % W + .5 - g.x, ((i / W) | 0) + .5 - g.y) > gd.near.range) continue;
        g.fear += (gd.near.fear || 0) * dt;
        if (gd.near.stun && !(g.stunT > 0) && (g.grabCool || 0) <= 0) { g.stunT = gd.near.stun; g.grabCool = gd.near.stun + 2; pop(g.x, g.y, gd.near.pop || "grab!"); see("group-grab"); if (gd.near.say) say(gd.near.say); }
        else see("group-near");
        break;
      }
    }
  }
}

// ---------- level load ----------
function box(ch) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
// ---------- pushable walls (Dec 25): Kelly's rule, the shared mechanic in ../terrain/terrain.js ----------
const PLAIN = "#.,I@gmqsX";   // map letters that are plain maze; every other letter marks a piece of the level the shepherd must keep reaching
function makePush() {
  const keyStatic = [];
  L.map.forEach((row, y) => [...row].forEach((c, x) => { const lg = legend(c); if (!PLAIN.includes(c) && !lg.mob) keyStatic.push(y * W + x); }));
  const bodies = () => [{ x: hero.x, y: hero.y, r: TUNE.heroR }, ...goats.filter(g => g.st !== "dead" && g.st !== "saved").map(g => ({ x: g.x, y: g.y, r: TUNE.goatR })),
    ...mobs.filter(m => m.K.role !== "carrier").map(m => ({ x: m.x, y: m.y, r: .3 })), god && { x: god.x, y: god.y, r: .35 }, ally && { x: ally.x, y: ally.y, r: .3 }, mount && !mount.riding && { x: mount.x, y: mount.y, r: .35 },
    ...pickups.filter(p => !p.taken).map(p => ({ x: p.x, y: p.y, r: .2 }))];
  PUSHW = TERRAIN.pushWalls({ W, H, grid: () => grid, heroR: TUNE.heroR, hero: () => hero, bodies,
    heroPass: i => !heroBlocks(grid[i]), goatPass: i => !TERRAIN.blocks(kindOf(grid[i]), "herd"),
    maybeOpen: i => !!grp[i] || temp.has(i) || grid[i] === "flood" || closeLater.has(i),   // tiles that open later count as open
    dynGroup: i => grp[i] ? "group:" + grp[i] : temp.has(i) ? "temp" : grid[i] === "flood" ? "flood" : closeLater.has(i) ? "closing" : null,
    floorOK: i => ["floor", "alt", "mud", "quick", "zone", "wine"].includes(grid[i]) && !grp[i] && !temp.has(i),
    goatTiles: () => goats.filter(g => g.st !== "dead" && g.st !== "saved").map(g => idx(g.x, g.y)),
    homes: () => { const o = []; for (let i = 0; i < W * H; i++) if (grid[i] === "pen" || grid[i] === "shrine") o.push(i); return o; },
    // AI assumption: the god's own walk (its home tiles) stays open and in reach, so a pushable wall never cages the god
    keys: () => keyStatic.concat(pickups.filter(p => !p.taken).map(p => idx(p.x, p.y)), ally && !ally.won ? [idx(ally.x, ally.y)] : [], mount && !mount.riding ? [idx(mount.x, mount.y)] : [], god && god.home ? [...god.home] : []),
    allow: (from, to) => !HOOK.pushOK || HOOK.pushOK(from, to, PH),
    moved: (from, to) => { if (HOOK.pushMoved) HOOK.pushMoved(from, to, PH); },
    say, pop });
  L.map.forEach((row, y) => [...row].forEach((c, x) => { if (legend(c).push) PUSHW.add(y * W + x, "floor"); }));
}
function loadLevel(i) {
  L = LEVELS[i];
  H = L.map.length; W = L.map[0].length;
  grid = []; grp = []; zone = []; prop = []; goats = []; trail = []; flock = []; popups = []; puffs = []; mobs = []; pickups = []; god = null; ally = null; mount = null;
  flags = {}; seen = {}; temp = new Map(); timers = []; closeLater.clear(); for (const k in groupTiles) delete groupTiles[k];
  hero = { x: 1.5, y: 1.5, vx: 0, vy: 0, face: 1, walk: 0, stunT: 0, flyT: 0, items: {}, stones: 0, charm: null, discus: false };
  L.map.forEach((row, y) => [...row].forEach((c, x) => {
    const lg = legend(c), i = y * W + x, cx = x + .5, cy = y + .5;
    grid[i] = lg.tile || "floor"; grp[i] = lg.group || null; zone[i] = lg.zone || null; prop[i] = !!lg.obst;
    if (lg.zone && grid[i] === "floor") grid[i] = "zone";
    if (lg.group) (groupTiles[lg.group] = groupTiles[lg.group] || []).push(i);
    if (lg.hero) Object.assign(hero, { x: cx, y: cy });
    if (lg.goat) goats.push({ x: cx, y: cy, fear: 0, st: "idle", t: 0, face: Math.random() < .5 ? -1 : 1, grace: 0, lullT: 0 });
    if (lg.god) { god = { x: cx, y: cy, K: merged(GOD.god, L.god), tx: x, ty: y, px: -1, py: -1 }; }
    if (lg.mob) { const K = mobCfg(lg.mob); mobs.push({ kind: lg.mob, K, x: cx, y: cy, hx: cx, hy: cy, mode: K.role === "carrier" ? "perch" : "hunt", t: K.role === "carrier" ? (K.first ?? K.every ?? 10) : 0, face: 1, hp: K.hp || 0, nx: null }); }
    if (lg.pickup) pickups.push({ type: lg.pickup, x: cx, y: cy, taken: false });
    if (lg.ally) ally = { x: cx, y: cy, K: merged(GOD.ally, L.ally), won: false, face: 1, work: new Map() };
    if (lg.mount) mount = { x: cx, y: cy, K: merged(GOD.mount, L.mount), riding: false };
  }));
  if (ally && ally.K.needsWin === false) ally.won = true;
  penBox = box("P"); levelT = L.time; heroTile = -1;
  makePush();
  fl = { state: "none", beat: -1, t: 0, tiles: [], orig: {}, e: null }; dark = { on: false, r: 3, fear: 0 }; push = { on: false, a: 0, f: 0, spin: 0, kind: "" };
  if (god) { god.home = homeAround(god, god.K.range || 6); pickStep(god); }
  initEvents(); lockWhy = penWhy(); lockSaid = 0;
  if (HOOK.init) HOOK.init(PH);
  $("levelName").textContent = `${L.name} · ${L.difficulty}`;
  resize(); updateHud();
}

// ---------- input: keyboard ----------
const KEYMAP = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
addEventListener("keydown", e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYMAP[k]) { keys.add(k); e.preventDefault(); }
  if (STORY && window.levelPaused) return;   // the Menu (nav.js) is open (STORY levels; the others keep their old keys)
  if (state === "open") { if (!e.repeat) { e.preventDefault(); skipOpen(); } return; }   // any key skips the cold open (STORY levels)
  if (pauseCard) { if (!e.repeat) { e.preventDefault(); closePause(); } return; }   // any key closes the one pause card
  if (state === "intro") { if (k === "Enter" || k === " ") { e.preventDefault(); nextIntro(); } if (k === "Escape") skipIntro(); return; }
  if (state !== "play" && (k === "Enter" || k === " ")) { e.preventDefault(); go(level); }
  if (state !== "play" && "123".includes(k)) go(+k - 1);
  if (k === "r" && state === "play") start();
});
addEventListener("keyup", e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));

// ---------- input: phone tilt (works where the page is allowed motion, on HTTPS) ----------
let tiltBase = null, tiltSeen = false, tiltOn = false;
const zeroTilt = () => { tiltBase = null; if (window.TERRAIN && TERRAIN.steer && TERRAIN.steer.zero) TERRAIN.steer.zero(); };   // "still" is how the phone is held next
addEventListener("levelresume", () => { zeroTilt(); });   // hold the phone comfortably again after the Menu
function onTilt(e) {
  if (e.beta == null || e.gamma == null) return;
  tiltSeen = true;
  if (window.TERRAIN && TERRAIN.steer && TERRAIN.steer.tilt) { [input.tx, input.ty] = TERRAIN.steer.tilt(e.beta, e.gamma, rot, TUNE); return; }   // Dec 27: kept steady when the screen turns (terrain.js)
  let b = e.beta, g = e.gamma;
  const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  if (ang === 90) [b, g] = [-g, b]; else if (ang === -90 || ang === 270) [b, g] = [g, -b];
  if (rot) [b, g] = [-g, b];
  if (!tiltBase) tiltBase = { b, g };
  const f = v => { const a = Math.abs(v) < TUNE.tiltDead ? 0 : v - Math.sign(v) * TUNE.tiltDead; return Math.max(-1, Math.min(1, a / TUNE.tiltMax)); };
  input.tx = f(g - tiltBase.g); input.ty = f(b - tiltBase.b);
}
async function askTilt() {
  if (tiltOn || !("DeviceOrientationEvent" in window)) return;
  try {
    if (typeof DeviceOrientationEvent.requestPermission === "function") { if (await DeviceOrientationEvent.requestPermission() !== "granted") return; }
    addEventListener("deviceorientation", onTilt); tiltOn = true;
  } catch (_) { /* blocked inside a viewer frame; dragging still works */ }
}
function toLocal(x, y) {
  const r = cv.getBoundingClientRect(), sx = x - (r.left + r.width / 2), sy = y - (r.top + r.height / 2);
  const [lx, ly] = rot ? [sy, -sx] : [sx, sy];
  return { x: lx + VW / 2, y: ly + VH / 2 };
}
// ---------- input: drag stick ----------
let stick = null;
cv.addEventListener("pointerdown", e => {
  if (STORY && window.levelPaused) return;
  if (state === "open") { skipOpen(); e.stopImmediatePropagation(); return; }   // a tap skips the cold open
  if (pauseCard) { closePause(); e.stopImmediatePropagation(); return; }   // one tap closes the pause card
  if (state === "intro") { nextIntro(); return; } });
cv.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse" || state !== "play") return;
  const p = toLocal(e.clientX, e.clientY); stick = { id: e.pointerId, x: p.x, y: p.y, cx: p.x, cy: p.y }; cv.setPointerCapture(e.pointerId);
});
cv.addEventListener("pointermove", e => {
  if (!stick || e.pointerId !== stick.id) return;
  const p = toLocal(e.clientX, e.clientY); stick.cx = p.x; stick.cy = p.y;
  const dx = stick.cx - stick.x, dy = stick.cy - stick.y, r = 70, m = Math.hypot(dx, dy), k = m > r ? r / m : 1;
  input.sx = dx * k / r; input.sy = dy * k / r;
});
const endStick = e => { if (stick && e.pointerId === stick.id) { stick = null; input.sx = input.sy = 0; } };
cv.addEventListener("pointerup", endStick); cv.addEventListener("pointercancel", endStick);
let shiftDown = false;
addEventListener("keydown", e => { shiftDown = e.shiftKey; }); addEventListener("keyup", e => { shiftDown = e.shiftKey; });
function moveInput() {
  if (PH.auto) { const a = PH.auto(PH); return PH.autoTilt ? [a[0], a[1], false, true] : a; }   // test autopilot (node sims only; autoTilt: through the tilt steering)
  let x = 0, y = 0;
  for (const k of keys) { x += KEYMAP[k][0]; y += KEYMAP[k][1]; }
  const ax = input.tx + input.sx, ay = input.ty + input.sy; x += ax; y += ay;
  const m = Math.hypot(x, y), run = shiftDown || Math.hypot(ax, ay) > .96;
  const tilted = tiltSeen && !keys.size && !stick;   // Dec 27: tilt alone steers as a marble or a drone (TERRAIN.steer)
  return m > 1 ? [x / m, y / m, run, tilted] : [x, y, run, tilted];
}
// ---------- always landscape on phones ----------
let rot = false;
const isPhone = () => matchMedia("(pointer: coarse)").matches;
function layout() {
  if (window.TERRAIN && TERRAIN.steer && TERRAIN.steer.held && TERRAIN.steer.held()) return;   // Dec 27: the maze waits, as it was, while the screen is turned mid-play (TV mode)
  const was = rot;
  const pg = isPhone() && !overlay.hidden;   // Dec 26: the level card is an upright page; the game turns sideways only once Play has closed it
  rot = isPhone() && innerHeight > innerWidth && !pg && !document.body.classList.contains("navopen");   // the Menu (nav.js) is a page too
  document.body.classList.toggle("paged", pg);
  document.body.classList.toggle("rot", rot); document.body.classList.toggle("phone", isPhone());
  if (was !== rot) tiltBase = null;   // the old reader only; TERRAIN.steer keeps "still" across a turn
  if (rot && !was && window.scrollTo) scrollTo(0, 0);   // the sideways game starts at the top of the page
  if (L) resize();
}
function lockLandscape() {
  if (!isPhone()) return;
  const el = document.documentElement;
  try { const g = el.requestFullscreen ? el.requestFullscreen({ navigationUI: "hide" }) : null; if (g && g.then) g.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape")).catch(() => {}); } catch (_) { /* sideways layout covers it */ }
}
// Dec 26: back to an upright page (end of level): stop holding the screen sideways, show the card from its top
function unturn() {
  try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (_) { /* not locked */ }
  try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (_) { /* a full-screen page does not scroll in Chromium; Play goes full screen again */ }
  overlay.scrollTop = 0; layout(); if (window.scrollTo) scrollTo(0, 0);
}
addEventListener("orientationchange", () => setTimeout(layout, 150));
if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", layout);

// ---------- start / intro / end ----------
function start(withIntro) {
  loadLevel(level); overlay.hidden = true; layout(); zeroTilt(); $("ovGoal").hidden = false;
  pauseCard = null; floats = []; floatQ = []; opn = null;
  if (withIntro && STORY) { beginOpen(); return; }   // Dec 27: the story's cold open in place of the intro cards
  if (withIntro) { state = "intro"; intro = { i: 0, t: 0 }; const o = overview(); cam.x = o.x; cam.y = o.y; cam.z = o.z; return; }
  state = "play"; zeroTilt(); say(GOD.startSay || "Find the goats and get them into the pen.");
}
// Kelly's ask (Persephone, Dec 20): "introduce you to the map... the god and the concept... then drop you into the map."
// Each card carries its source: Kelly's rule, AI assumption or placeholder.
let intro = { i: 0, t: 0 };
function focusOf(f) {
  if (!f) return overview();
  if (HOOK.focus) { const o = HOOK.focus(f, PH); if (o) return focus(o); }   // a god.js piece the intro points at (Isis's kite)
  if (f === "god") return focus(god); if (f === "hero") return focus(hero, 1); if (f === "ally") return focus(ally); if (f === "mount") return focus(mount);
  if (f === "pen") return focus(penBox && { x: penBox.x + 1, y: penBox.y + 1 });
  if (f.startsWith("mob:")) return focus(mobs.find(m => m.kind === f.slice(4)));
  if (f.startsWith("pickup:")) return focus(pickups.find(p => p.type === f.slice(7)));
  if (f.startsWith("group:")) { const t = (groupTiles[f.slice(6)] || [])[0]; return focus(t != null ? ctr(t) : null); }
  if (f.startsWith("zone:")) { const t = zone.indexOf(f.slice(5)); return focus(t >= 0 ? ctr(t) : null); }
  return overview();
}
const INTRO = () => [
  { view: () => overview(), title: `${L.name} · ${L.difficulty}`, text: `This is the whole maze: ${GOD.realm}. ${goats.length} goats are loose. Save as many as you can before the clock runs out: you have ${Math.round(L.time / 60 * 10) / 10} minutes.`, src: "placeholder level" },
  ...(GOD.intro || []).map(c => ({ view: () => focusOf(c.focus), art: c.art, title: c.title, text: isPhone() && c.phoneText ? c.phoneText : c.text, src: c.src })),
  GOD.kitText ? { view: () => overview(), title: "The maze kit", text: GOD.kitText, src: GOD.kitSrc || "maze kit (AI assumption)" } : { view: () => overview(), title: "The maze kit", text: "Every maze is built from the same kit: hedges, walls with the push symbol that slide when you walk into them, rocks that block the way, a fence your goats can't cross (you can hop it), ground that slows everyone, and a shrine that sends the goats with you to the pen once the pen is open.", src: "maze kit (AI assumption); pushable walls are Kelly's rule, the symbol is a placeholder" },
  { view: () => focusOf("pen"), title: "The pen is the goal", text: (GOD.penText || "Lead goats in through its gate.") + " When the clock runs out, your score is how many are in the pen.", src: GOD.penSrc || "" },
  { view: () => focus(hero, 1), art: SPR.shepStand.frames[0], title: "Off you go", text: isPhone() ? (TERRAIN.steer ? TERRAIN.steer.how() : "Tilt phone to steer; tilt all the way to run. Running scares your herd.") : "Arrow keys or WASD to move, Shift to run. Running scares your herd. R restarts.", src: "" }
];
let introCards = [];
const playerCards = cards => PLAYER ? cards.map(c => Object.assign({}, c, { text: PCLEAN(c.text), src: "" })) : cards;   // player mode: no source line, no notes in the text
const INTRO_SECS = 5;
function nextIntro() {
  if (state !== "intro") return;
  intro.i++; intro.t = 0;
  if (intro.i >= introCards.length) { state = "play"; zeroTilt(); say(GOD.startSay || "Find the goats and get them into the pen."); }
}
function skipIntro() { if (state === "intro") { intro.i = introCards.length - 1; nextIntro(); } }
function drawIntro() {
  if (state !== "intro" || !introCards[intro.i]) return;
  const s = introCards[intro.i], im = s.art && art(s.art), pad = 14, bw = Math.min(VW - 24, 640);
  const fs = Math.max(13, Math.min(17, VW / 48)), lh = fs * 1.35;
  ctx.save(); ctx.font = `500 ${fs}px Inter, system-ui, sans-serif`;
  const tw = bw - pad * 2 - (im ? 84 : 0), words = s.text.split(" "), lines = [];
  let ln = ""; for (const w of words) { const t = ln ? ln + " " + w : w; if (ctx.measureText(t).width > tw && ln) { lines.push(ln); ln = w; } else ln = t; } lines.push(ln);
  const bh = Math.max(im ? 96 : 0, pad * 2 + fs * 1.5 + lines.length * lh + fs * 1.4), bx = (VW - bw) / 2, by = VH - bh - 12;
  ctx.globalAlpha = Math.min(1, intro.t * 5);
  ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill(); ctx.stroke();
  let tx = bx + pad;
  if (im) { drawFit(im, bx + 8, by + 8, 72, bh - 16); tx += 84; }
  ctx.fillStyle = "#1d1b18"; ctx.font = `800 ${fs * 1.2}px Inter, system-ui, sans-serif`; ctx.fillText(s.title, tx, by + pad + fs * 1.1);
  ctx.font = `500 ${fs}px Inter, system-ui, sans-serif`; lines.forEach((l, i) => ctx.fillText(l, tx, by + pad + fs * 1.5 + (i + 1) * lh));
  ctx.font = `600 ${fs * .8}px Inter, system-ui, sans-serif`;
  if (s.src) { ctx.fillStyle = /Kelly/.test(s.src) ? "#2c5424" : "#8a5a00"; ctx.fillText(s.src, tx, by + bh - pad * .7); }
  ctx.fillStyle = "#6b6153"; ctx.textAlign = "right";
  ctx.fillText(`${intro.i + 1} of ${introCards.length} · tap to go on · Esc skips`, bx + bw - pad, by + bh - pad * .7);
  ctx.restore();
}
function go(i) {
  level = i; askTilt(); lockLandscape(); start(true); introCards = playerCards(INTRO());
  setTimeout(() => { $("controlsNote").textContent = tiltSeen ? (TERRAIN.steer ? TERRAIN.steer.on() : "Tilt is on. Hold the phone the way you started to stand still.") : isPhone() ? "Tilt phone to steer. If it doesn't move you, drag on the maze." : (PLAYER ? "Arrow keys or WASD to move. R restarts." : "Arrow keys or WASD to move. R restarts. Placeholder art: shapes stand in until Kelly draws this god."); }, 1200);
}
document.querySelectorAll("[data-level]").forEach(b => b.addEventListener("click", () => go(+b.dataset.level)));
function markLevel() { document.querySelectorAll("[data-level]").forEach(b => b.classList.toggle("on", +b.dataset.level === level)); }
function finish(won, timeUp) {
  state = won ? "won" : "lost"; see(won ? "won" : "lost");
  const s = goats.filter(g => g.st === "saved").length, all = s === goats.length;
  ovImg.src = all || won ? TILE.pen : SPR.goatFaint.frames[0]; ovImg.hidden = false; if ($("ovToken")) $("ovToken").hidden = true;
  ovTitle.textContent = timeUp ? "Time's up!" : all ? "Every goat saved!" : won ? "Level complete" : (GOD.loseTitle || "The herd is lost");
  ovText.textContent = `You saved ${s} of ${goats.length} goats.`;
  ovRule.textContent = all ? "" : "Try again to save them all."; $("ovGoal").hidden = true;
  $("pickLabel").textContent = all ? "Play again, or try another map:" : "Try again, or pick another map:"; markLevel(); overlay.hidden = false; unturn();
}
let msgTimer = 0;
function say(t) { hud.msg.textContent = PCLEAN(t); msgTimer = 3.5; }
function pop(x, y, t) { popups.push({ x, y, t, life: 1.2 }); }
function popBig(x, y, t) { popups.push({ x, y, t, life: 1.8, big: true }); }

// ---------- level opening (Dec 27, from persephone/game.js): only when the level defines window.STORY ----------
// Kelly's story treatment, brought from Persephone to this engine (Dec 27): no-click cold open where the goats start in the
// shut pen and shove out after food; the intro shows the goat type and the god; the premise "Goats are dumb. The world is
// dangerous. Get them home." (her words); monsters and artifacts are met in play with a short floating line each; one pause
// at most, for a need-to-know rule. A level without window.STORY keeps the old intro cards and nothing here runs.
// AI assumption: the timings (Persephone's, about 9.6 seconds, no clicks; a tap or any key skips), the level clock waiting
// until you have control, one floating line at a time, each line once per visit.
// STORY fields: premise, goat {name, line}, food {name, color}, god {says}, lines {smell, goal, god, rock}, pause {focus, r,
// title, text, icon {shape, fill, name}}. god.js may add HOOK.openStep(t, PH), HOOK.openEnd(PH), HOOK.discover(PH) (it
// calls PH.floatLine and PH.nearTile), HOOK.drawOpen(ctx, T, t, PH) and HOOK.focus(name, PH) for the pause's subject.
const STORY = window.STORY || null;
const HEADLESS = typeof process === "object" && !!(process && process.versions && process.versions.node);   // the test autopilot has nobody to tap
const OPEN = STORY ? {
  len: 9.6, perIn: .5, scent: [1, 5.2], press: [2.9, 4.9], sniff: 3.1, gate: [4.9, 5.4], bolt: [5.2, 8.2],
  caption: [[0, 2.7, STORY.premise], [2.7, 4.9, STORY.goat && STORY.goat.line], [4.9, 7.6, STORY.lines && STORY.lines.smell], [7.6, 99, STORY.lines && STORY.lines.goal]].filter(c => c[2]),
  says: [5.6, 8.8, STORY.god && STORY.god.says]
} : null;
let opn = null, godBack = null, pauseCard = null, pauseShown = 0, floats = [], floatQ = [], floatClock = 0;
const told = new Set();   // floating lines already shown this visit (and the pause)
function goatHome(g) {   // a goat's way out of the pen: through the gate, then along goat paths to where it starts the level
  const s = idx(g.home.x, g.home.y), prv = new Map([[s, -1]]), q = [s]; let end = -1;
  for (let k = 0; k < q.length && end < 0; k++) { const c = q[k]; if (grid[c] === "pen") { end = c; break; }
    const cx = c % W, cy = (c / W) | 0;
    for (const [dx, dy] of N4) { const nx = cx + dx, ny = cy + dy, m = ny * W + nx;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H && !prv.has(m) && (grid[m] === "pen" || !TERRAIN.blocks(kindOf(grid[m]), "herd"))) { prv.set(m, c); q.push(m); } } }
  const pts = [{ x: g.press.x, y: g.press.y }];
  if (end >= 0) for (let c = end; c !== -1; c = prv.get(c)) if (grid[c] !== "pen") pts.push(ctr(c));
  pts.push({ x: g.home.x, y: g.home.y });
  let len = 0; const cum = [0]; for (let k = 1; k < pts.length; k++) { len += dist(pts[k], pts[k - 1]); cum.push(len); }
  return { pts, cum, len };
}
function openSpot() {   // a free lane tile 1 or 2 steps outside the gate, for the god and the food
  const s0 = idx(penBox.x + penBox.w + .5, penBox.y + 1), d = { [s0]: 0 }, q = [s0]; let best = null;
  while (q.length) { const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    if (d[c] >= 1 && lane(grid[c]) && cx > penBox.x + penBox.w) { best = ctr(c); if (d[c] >= 2) break; }
    if (d[c] >= 3) continue;
    for (const [dx, dy] of N4) { const n = (cy + dy) * W + cx + dx; if (!(n in d) && lane(tileAt(cx + dx, cy + dy))) { d[n] = d[c] + 1; q.push(n); } } }
  return best || { x: penBox.x + penBox.w + .5, y: penBox.y + .5 };
}
function beginOpen() {
  state = "open"; opn = { t: 0, gate: 0, food: null };
  const gx = penBox.x + penBox.w, n = goats.length;
  goats.forEach((g, i) => {
    g.home = { x: g.x, y: g.y };
    g.x = penBox.x + .35 + (i % 4) * .43; g.y = penBox.y + .5 + ((i / 4) | 0) % 3 * .5; g.face = 1;
    g.rest = { x: g.x, y: g.y }; g.press = { x: gx - .22 - (i % 4) * .17, y: g.y };   // where it shoves against the gate
    const b = goatHome(g); g.bolt = Object.assign(b, { t0: OPEN.bolt[0] + i * Math.min(.14, 1.2 / n), t1: OPEN.bolt[1] }); g.st = "penned";
  });
  if (god) {   // the god waits just outside the gate with the food the goats want
    godBack = { x: god.x, y: god.y, tx: god.tx, ty: god.ty };
    const sp = openSpot(); Object.assign(god, { x: sp.x, y: sp.y, tx: Math.floor(sp.x), ty: Math.floor(sp.y), hide: true });
    opn.food = { x: god.x + .42, y: god.y + .28 };
  } else opn.food = openSpot();
  const v = openView(); cam.x = v.x; cam.y = v.y; cam.z = v.z;
}
function boltAt(g, t) {
  const b = g.bolt, k = Math.max(0, Math.min(1, (t - b.t0) / (b.t1 - b.t0))), e = 1 - Math.pow(1 - k, 2), want = e * b.len;
  let j = 1; while (j < b.cum.length - 1 && b.cum[j] < want) j++;
  const a = b.pts[j - 1], c = b.pts[j], s = (b.cum[j] - b.cum[j - 1]) || 1, f = Math.max(0, Math.min(1, (want - b.cum[j - 1]) / s));
  return { x: a.x + (c.x - a.x) * f, y: a.y + (c.y - a.y) * f };
}
function stepOpen(dt) {
  const t0 = opn.t; opn.t += dt; const t = opn.t, at = k => t0 < k && t >= k;
  opn.gate = Math.max(0, Math.min(1, (t - OPEN.gate[0]) / (OPEN.gate[1] - OPEN.gate[0])));
  const sparkle = (x, y) => { for (let k = 0; k < 8; k++) puffs.push({ x, y, vx: Math.cos(k * .785) * 1.3, vy: Math.sin(k * .785) * 1.3 - .7, life: .8 }); };
  if (god && at(OPEN.perIn)) { god.hide = false; sparkle(god.x, god.y); }
  if (at(OPEN.sniff)) goats.forEach((g, i) => { if (i % 2 === 0) pop(g.x, g.y, "sniff!"); });
  if (at(OPEN.gate[0])) { shake = .25; pop(penBox.x + penBox.w, penBox.y + .6, "SHOVE!"); }   // the goats shove the gate open themselves
  const k = Math.max(0, Math.min(1, (t - OPEN.press[0]) / (OPEN.press[1] - OPEN.press[0]))), e = k * k * (3 - 2 * k);
  for (const g of goats) if (g.bolt) {
    if (t >= g.bolt.t0) { g.st = "bolt"; const p = boltAt(g, t); if (Math.abs(p.x - g.x) > .01) g.face = Math.sign(p.x - g.x); g.x = p.x; g.y = p.y; }
    else { const w = k > 0 && k < 1 ? Math.sin(t * 22 + g.rest.y * 7) * .03 : t >= OPEN.press[1] ? Math.sin(t * 30 + g.rest.y * 5) * .04 : 0;   // nosing toward the smell, then shoving
      g.x = g.rest.x + (g.press.x - g.rest.x) * e + w; g.y = g.rest.y; g.face = 1; }
  }
  if (HOOK.openStep) HOOK.openStep(t, PH);
  if (t >= OPEN.len) endOpen();
}
function endOpen() {
  if (state !== "open") return;
  for (const g of goats) { if (g.home) { g.x = g.home.x; g.y = g.home.y; } g.st = "idle"; g.fear = 0; delete g.bolt; delete g.home; delete g.rest; delete g.press; }
  if (god && godBack) { Object.assign(god, godBack, { px: -1, py: -1 }); god.hide = false; pickStep(god); }
  opn = null; state = "play"; zeroTilt(); input.tx = input.ty = 0;   // hold the phone the way you like: that's "stand still"
  if (HOOK.openEnd) HOOK.openEnd(PH);
  say(GOD.startSay || "Find the goats and get them into the pen.");
  floatLine("start", hero, (STORY.lines && STORY.lines.goal) || "Find your goats and lead them into the pen!");
}
function skipOpen() { if (state === "open") endOpen(); }
const openView = () => {
  const t = opn ? opn.t : 0, pen = { x: penBox.x + penBox.w * .5 + .5, y: penBox.y + penBox.h * .5 };
  const cl = (v, view, world) => world <= view ? world / 2 : Math.max(view / 2, Math.min(world - view / 2, v));
  const at = o => ({ x: cl(o.x * T, VW, W * T), y: cl(o.y * T, VH, H * T), z: 1 });   // keep the view inside the maze
  if (t < OPEN.bolt[0]) return at(pen);
  if (t < OPEN.bolt[1] - .3) return overview();
  return at(hero);
};
// floating lines: the first time you come near something, a line floats up over it while you keep moving
function floatLine(key, at, text, first) {
  if (told.has(key) || !text) return; told.add(key);
  const f = { at, text, t: 0, life: Math.max(3.6, 1.6 + text.split(" ").length * .22) };
  if (first) floatQ.unshift(f); else floatQ.push(f);
}
const nearTile = (test, r) => {   // the closest tile of a kind you can see, within r tiles
  let best = null, bd = r;
  const x0 = Math.max(0, (hero.x - r) | 0), x1 = Math.min(W - 1, (hero.x + r) | 0), y0 = Math.max(0, (hero.y - r) | 0), y1 = Math.min(H - 1, (hero.y + r) | 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (test(y * W + x, x, y)) {
    const o = { x: x + .5, y: y + .5 }, d = dist(o, hero), k = d > .6 ? (d - .6) / d : 0;   // sight to the tile's near edge, so a wall piece (a tree, a rock) can be seen
    if (d < bd && canSee(hero, { x: hero.x + (o.x - hero.x) * k, y: hero.y + (o.y - hero.y) * k })) { bd = d; best = o; } }
  return best;
};
function discover(dt) {
  if ((floatClock -= dt) > 0) return; floatClock = .2;
  const SL = STORY.lines || {}, near = (o, r) => o && dist(o, hero) < r && canSee(hero, o);
  const g = goats.filter(o => o.st === "idle").sort((a, b) => dist(a, hero) - dist(b, hero))[0];
  if (near(g, 2.6)) floatLine("goat", g, SL.goat || ("A " + ((STORY.goat && STORY.goat.name) || "goats").replace(/s$/, "") + "! Walk up to it and it follows you. Don't spook it."));
  if (penBox && near({ x: penBox.x + penBox.w + .5, y: penBox.y + 1 }, 3.2)) floatLine("pen", { x: penBox.x + 1, y: penBox.y + .3 }, SL.pen || "The pen! Lead your goats in through the gate. Every goat inside is saved.");
  let o;
  if ((o = nearTile(i => grid[i] === "shrine", 2.6))) floatLine("shrine", o, SL.shrine || "A shrine. Step on it and the goats with you go straight to the pen.");
  if ((o = nearTile(i => grid[i] === "mud", 2.4))) floatLine("mud", o, SL.mud || "Mud. Everyone slows down in it.");
  if ((o = nearTile(i => grid[i] === "fence", 2.4))) floatLine("fence", o, SL.fence || "A fence. You can hop it, but your goats can't follow.");
  if ((o = nearTile(i => PUSHW.has(i), 2.2))) floatLine("push", o, SL.push || "See the push sign? Walk into this wall and it slides one tile.");
  if ((o = nearTile((i, x, y) => L.map[y][x] === "X", 1.8))) floatLine("rock", o, SL.rock || `A ${GOD.obstLabel || "rock"}. Nobody gets past it.`);
  if (god && near(god, 3.2)) floatLine("god", god, SL.god);
  if (HOOK.discover) HOOK.discover(PH);
}
function stepFloats(dt) {
  for (const f of floats) f.t += dt; floats = floats.filter(f => f.t < f.life);
  if (!floats.length && floatQ.length) floats.push(floatQ.shift());
}
// the one pause: the thing you need to know about, the first time you meet it (STORY.pause.focus names it, via HOOK.focus)
// AI assumption (as Persephone's Siren): it fires when the shepherd is within pause.r tiles of it with no wall between, or a
// goat that follows you is within pause.r - 1; once per visit.
function checkPause() {
  const P = STORY.pause; if (!P || told.has("pause")) return;
  const o = HOOK.focus ? HOOK.focus(P.focus, PH) : null; if (!o) return;
  const r = P.r || 3.5, meet = (dist(o, hero) < r && canSee(hero, o)) || dist(o, hero) < 1.5 || goats.some(g => g.st === "follow" && dist(g, o) < r - 1);
  if (!meet) return;
  told.add("pause"); pauseShown++; see("story-pause");
  pauseCard = HEADLESS ? null : { t: 0, title: P.title, text: P.text, icon: P.icon };
}
function closePause() { if (!pauseCard || pauseCard.t < .35) return false; pauseCard = null; zeroTilt(); return true; }
const toScreen = (x, y) => ({ x: (x * T - cam.x) * cam.z + VW / 2, y: (y * T - cam.y) * cam.z + VH / 2 });
function wrap(text, width) {
  const words = text.split(" "), lines = []; let ln = "";
  for (const w of words) { const t = ln ? ln + " " + w : w; if (ctx.measureText(t).width > width && ln) { lines.push(ln); ln = w; } else ln = t; }
  lines.push(ln); return lines;
}
function bubble(text, sx, sy, maxW, fs, alpha, tail) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`;
  const lines = wrap(text, maxW), lh = fs * 1.3, pad = fs * .6, w = Math.max(...lines.map(l => ctx.measureText(l).width)) + pad * 2, h = lines.length * lh + pad * 1.4;
  let bx = Math.max(6, Math.min(VW - w - 6, sx - w / 2)), by = sy - h - (tail ? fs * .7 : 0);
  if (by < 6) by = 6; if (by + h > VH - 6) by = VH - h - 6;
  ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, fs * .7); ctx.fill(); ctx.stroke();
  if (tail && sy > by + h) { const tx = Math.max(bx + 14, Math.min(bx + w - 14, sx)); ctx.beginPath(); ctx.moveTo(tx - 8, by + h - 1); ctx.lineTo(tx, Math.min(sy, by + h + fs * .7)); ctx.lineTo(tx + 8, by + h - 1); ctx.fill(); ctx.stroke(); ctx.fillRect(tx - 7, by + h - 3, 14, 4); }
  ctx.fillStyle = "#1d1b18"; ctx.textBaseline = "top"; lines.forEach((l, i) => ctx.fillText(l, bx + pad, by + pad * .7 + i * lh));
  ctx.restore();
}
const uiFont = () => Math.max(13, Math.min(18, VW / 46));
function drawStory() {
  if (!STORY) return;
  const fs = uiFont();
  if (state === "open" && opn) {
    const t = opn.t, [a0, a1, words] = OPEN.says;
    if (words && god && !god.hide && t >= a0 && t < a1) { const p = toScreen(god.x, god.y - 1.2); bubble(words, p.x, p.y, Math.min(VW * .5, 360), fs * 1.05, Math.min(1, (t - a0) * 5, (a1 - t) * 4), true); }
    const cap = OPEN.caption.find(c => t >= c[0] && t < c[1]);
    if (cap) {
      ctx.save(); ctx.font = `600 ${fs * 1.1}px Inter, system-ui, sans-serif`;
      const lines = wrap(cap[2], Math.min(VW - 40, 640)), lh = fs * 1.4, h = lines.length * lh + fs * 1.2;
      ctx.globalAlpha = Math.min(1, (t - cap[0]) * 4) * .9; ctx.fillStyle = "#0b0805"; ctx.fillRect(0, VH - h, VW, h);
      ctx.globalAlpha = Math.min(1, (t - cap[0]) * 4); ctx.fillStyle = "#fbf6e6"; ctx.textAlign = "center"; ctx.textBaseline = "top";
      lines.forEach((l, i) => ctx.fillText(l, VW / 2, VH - h + fs * .6 + i * lh)); ctx.restore();
    }
    ctx.save(); ctx.font = `600 ${fs * .78}px Inter, system-ui, sans-serif`; ctx.textAlign = "right"; ctx.textBaseline = "top";
    const sk = isPhone() ? "Tap to skip" : "Any key skips", sw = ctx.measureText(sk).width + fs;
    ctx.fillStyle = "rgba(11,8,5,.55)"; ctx.beginPath(); ctx.roundRect(VW - sw - 8, 8, sw, fs * 1.5, fs * .75); ctx.fill();
    ctx.fillStyle = "#fbf6e6"; ctx.fillText(sk, VW - 8 - fs / 2, 8 + fs * .33); ctx.restore();
    return;
  }
  for (const f of floats) {   // a line rises a little over the thing it's about, then fades
    const p = toScreen(f.at.x, f.at.y - .9 - Math.min(.35, f.t * .3)), al = Math.min(1, f.t * 4, (f.life - f.t) / .6);
    bubble(f.text, p.x, p.y, Math.min(VW * .55, 380), fs, al, true);
  }
  if (pauseCard) {
    const c = pauseCard, w = Math.min(VW - 40, 520);
    ctx.save(); ctx.fillStyle = "rgba(20,30,40,.55)"; ctx.fillRect(0, 0, VW, VH);
    ctx.font = `500 ${fs * 1.05}px Inter, system-ui, sans-serif`; const lines = wrap(c.text, w - fs * 2.4 - (c.icon ? fs * 2 : 0)), lh = fs * 1.4;
    const h = fs * 2.4 + fs * 1.6 + lines.length * lh + fs * 2.2, x = (VW - w) / 2, y = (VH - h) / 2;
    ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
    if (c.icon) { token(x + w - fs * 2.4, y + fs * 2.4, fs * 1.1, c.icon.fill || "#3a6ad0", c.icon.shape || "circle", null); if (c.icon.name) label(c.icon.name, x + w - fs * 2.4, y + fs * 4.2, Math.max(9, fs * .7)); }
    ctx.fillStyle = "#1d1b18"; ctx.textBaseline = "top"; ctx.font = `800 ${fs * 1.5}px Inter, system-ui, sans-serif`; ctx.fillText(c.title, x + fs * 1.2, y + fs * 1.2);
    ctx.font = `500 ${fs * 1.05}px Inter, system-ui, sans-serif`; lines.forEach((l, i) => ctx.fillText(l, x + fs * 1.2, y + fs * 3.4 + i * lh));
    ctx.fillStyle = "#6b6153"; ctx.font = `700 ${fs * .9}px Inter, system-ui, sans-serif`; ctx.textAlign = "center";
    ctx.fillText(isPhone() ? "Tap to keep playing" : "Click or press any key to keep playing", VW / 2, y + h - fs * 1.7); ctx.restore();
  }
}
function drawGate() {   // in the cold open: the god's food by the gate, its smell drifting into the pen, and the pen's gate (shut, then shoved open)
  if (!STORY || state !== "open" || !opn || !penBox) return;
  const f = opn.food, t = opn.t, col = (STORY.food && STORY.food.color) || "#c62839";
  if (f && !(god && god.hide)) {
    if (t >= OPEN.scent[0] && t < OPEN.scent[1]) {
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, T / 18); ctx.lineCap = "round";
      for (let k = 0; k < 3; k++) { const ph = ((t * .45 + k / 3) % 1), x0 = f.x * T, x1 = (penBox.x + penBox.w * .5) * T, y0 = f.y * T - T * .2, yy = y0 + (penBox.y + 1 - f.y) * T * ph;
        ctx.globalAlpha = Math.sin(ph * Math.PI) * .7; ctx.beginPath();
        for (let j = 0; j <= 10; j++) { const u = j / 10, x = x0 + (x1 - x0) * Math.min(1, ph * 1.3) * u, y = yy + Math.sin(u * 9 + t * 4 + k) * T * .12 - T * .3 * k * u; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke(); }
      ctx.restore();
    }
    for (const [dx, dy] of [[-.14, .04], [.14, .04], [0, -.1]]) {   // the food: plain round fruit with a leaf, in the level's colour
      const x = (f.x + dx) * T, y = (f.y + dy) * T, r = T * .13;
      ctx.fillStyle = col; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.2, T / 30);
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#4a8a2a"; ctx.beginPath(); ctx.ellipse(x + r * .35, y - r * 1.05, r * .45, r * .22, -.5, 0, 7); ctx.fill(); ctx.stroke();
    }
    if (STORY.food && STORY.food.name && t >= OPEN.scent[0]) label(STORY.food.name, (f.x + .7) * T, (f.y - .35) * T, Math.max(8, T * .2));
  }
  if (HOOK.drawOpen) HOOK.drawOpen(ctx, T, t, PH);
  const hx = (penBox.x + penBox.w) * T - T * .06, hy = penBox.y * T + T * .18, len = penBox.h * T - T * .36, a = opn.gate * Math.PI * .55;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(-a); ctx.fillStyle = "#a5642c"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 26);
  const bw = T * .16; ctx.beginPath(); ctx.roundRect(-bw / 2, 0, bw, len, bw / 3); ctx.fill(); ctx.stroke();
  for (const k of [.18, .5, .82]) { ctx.beginPath(); ctx.roundRect(-bw * .9, len * k - bw * .3, bw * 1.8, bw * .6, bw / 4); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// ---------- simulation ----------
function step(dt) {
  time += dt;
  if (msgTimer > 0 && (msgTimer -= dt) <= 0) hud.msg.textContent = "";
  if ((levelT -= dt) <= 0) { levelT = 0; updateHud(); finish(goats.some(g => g.st === "saved"), true); return; }
  const why = penWhy(); if (!why && lockWhy) { see("pen-open"); say(GOD.penOpenSay || "The pen is open! Lead your goats in."); popBig(penBox.x + 1, penBox.y, "Open!"); } lockWhy = why;

  // shepherd (from sobek)
  hero.stunT = Math.max(0, hero.stunT - dt); hero.flyT = Math.max(0, hero.flyT - dt);
  const [ix, iy, run, tilted] = hero.stunT > 0 ? [0, 0, false, false] : moveInput();
  // slippery ground (Dec 25, the terrain pack's slide: Dionysus's spilled wine): less grip to start, turn and stop
  const slip = TERRAIN.slip ? TERRAIN.slip(kindOf(tileAt(hero.x, hero.y))) : 0;
  // Dec 27: tilt steers through the shared TERRAIN.steer (terrain.js): a marble on the phone's own screen, a drone in TV mode.
  // Keys and the drag stick stay direct, as before.
  let sp;
  if (tilted && TERRAIN.steer && hero.stunT <= 0) { const pace = groundPace(hero) * (hero.speedK || 1);
    sp = TERRAIN.steer.move(hero, ix, iy, dt, { walk: TUNE.maxSpeed * pace, run: (hero.noRun ? TUNE.maxSpeed : TUNE.runSpeed) * pace, pace, ice: slip }); }
  else {
    hero.vx += ix * TUNE.accel * (1 - .5 * slip) * dt; hero.vy += iy * TUNE.accel * (1 - .5 * slip) * dt;
    const fr = Math.max(0, 1 - TUNE.friction * (1 - .85 * slip) * dt * (ix || iy ? 0.35 : 1)); hero.vx *= fr; hero.vy *= fr;
    sp = Math.hypot(hero.vx, hero.vy); const top = (run && !hero.noRun ? TUNE.runSpeed : TUNE.maxSpeed) * groundPace(hero) * (hero.speedK || 1);   // noRun, speedK: Inanna's gates (Dec 25)
    if (sp > top && hero.stunT <= 0) { hero.vx *= top / sp; hero.vy *= top / sp; }
  }
  if (Math.abs(hero.vx) > .3) hero.face = Math.sign(hero.vx);
  hero.walk = sp > .5 ? hero.walk + dt : 0;
  const cx = Math.floor(hero.x) + .5, cy = Math.floor(hero.y) + .5, ea = Math.min(1, TUNE.assist * dt);
  if (slip) hero.slipT = (hero.slipT || 0) + dt; else hero.slipT = 0;
  if (Math.abs(ix) > Math.abs(iy) && !heroBlocks(tileAt(hero.x + Math.sign(ix) * .6, cy))) hero.y += (cy - hero.y) * ea;
  if (Math.abs(iy) > Math.abs(ix) && !heroBlocks(tileAt(cx, hero.y + Math.sign(iy) * .6))) hero.x += (cx - hero.x) * ea;
  const hitX = moveAxis(hero, "x", hero.vx * dt, TUNE.heroR, heroBlocks, true), hitY = moveAxis(hero, "y", hero.vy * dt, TUNE.heroR, heroBlocks, true);
  if (Math.max(hitX, hitY) > TUNE.thudSpeed && !(mount && mount.riding)) thud();
  PUSHW.press(dt, ix, iy); PUSHW.step(dt);   // pushable walls (Dec 25)
  if (sp > TUNE.maxSpeed * 1.15 * (mount && mount.riding ? mount.K.speed || 1 : 1)) for (const g of flock) if (dist(g, hero) < 3.5) g.fear += TUNE.rushFear * dt;
  // Vishnu's discus and the like: blockades next to you break
  if (hero.discus) for (const i of groupTiles[GOD.discusBreaks || "blockade"] || []) if (grid[i] === "wall" && Math.hypot(i % W + .5 - hero.x, ((i / W) | 0) + .5 - hero.y) < 1.3) { setOpen(i, true); grp[i] = null; pop(i % W + .5, ((i / W) | 0) + .5, "cleared!"); see("discus"); shake = .3; }
  // stones: stand at the river with a stone and it floats into place as a bridge
  if (hero.stones > 0) for (const i of groupTiles[GOD.siteGroup || "site"] || []) if (grid[i] !== "bridge" && Math.hypot(i % W + .5 - hero.x, ((i / W) | 0) + .5 - hero.y) < 1.35) {
    grid[i] = "bridge"; hero.stones--; see("bridge"); pop(i % W + .5, ((i / W) | 0) + .5, GOD.bridgePop || "it floats!"); say(GOD.bridgeSay || "The stone floats into place."); if (hero.stones <= 0) break; }
  // pushes: wind and the tilting map move everyone a little
  if (push.on) {
    const px = Math.cos(push.a) * push.f * dt, py = Math.sin(push.a) * push.f * dt;
    moveAxis(hero, "x", px, TUNE.heroR, heroBlocks, false); moveAxis(hero, "y", py, TUNE.heroR, heroBlocks, false);
    for (const g of goats) if (live(g) && g.st !== "fainted" && tileAt(g.x, g.y) !== "pen") goatMove(g, px * .8, py * .8);
    see("push:" + push.kind);
  }
  const last = trail[trail.length - 1];
  if (!last || Math.hypot(last.x - hero.x, last.y - hero.y) > .06) { trail.push({ x: hero.x, y: hero.y }); if (trail.length > 600) trail.shift(); }
  const ht = idx(hero.x, hero.y);
  if (ht !== heroTile) { heroTile = ht; if (grid[ht] === "pen" && lockWhy && time - lockSaid > 4) { lockSaid = time; say(lockWhy); see("pen-locked"); }
    if (grid[ht] === "shrine") { const near = flock.filter(g => dist(g, hero) < 3); near.forEach(toShrine); } }
  hero.lift = (hero.lift || 0) + ((grid[ht] === "fence" ? 1 : 0) - (hero.lift || 0)) * Math.min(1, dt * 14);   // the shepherd hops a fence

  stepTemp(dt); stepGroups(dt); stepEvents(dt); stepGod(dt); stepMobs(dt); stepAlly(dt); stepMount(dt); stepPickups(dt);
  flags.revealT = Math.max(0, (flags.revealT || 0) - dt);
  for (const tm of timers) if ((tm.t -= dt) <= 0) { tm.done = true; tm.fn(); } timers = timers.filter(tm => !tm.done);
  if (HOOK.step) HOOK.step(dt, PH);

  for (const g of goats) {
    if (g.st === "dead" || g.st === "carried") continue;
    if (g.st === "saved") { const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy); if (d > .02) { const mv = Math.min(d, 2.5 * dt); g.x += dx / d * mv; g.y += dy / d * mv; } continue; }
    g.grace = Math.max(0, g.grace - dt); g.lullT = Math.max(0, g.lullT - dt); g.grabCool = Math.max(0, (g.grabCool || 0) - dt);
    if (g.stunT > 0) { g.stunT -= dt; continue; }
    if (dark.on && dark.fear && !inLight(g)) g.fear += dark.fear * dt;
    if (g.st !== "fainted") g.fear = Math.max(0, Math.min(100, g.fear - TUNE.calmRate * dt));
    if (g.st === "fainted") { if ((g.t -= dt) <= 0) { g.st = "idle"; g.fear = 25; } continue; }
    if (g.fear >= 100) { faint(g, TUNE.faintTime); continue; }
    if (g.st === "stolen") {   // a lurer holds it close for a few seconds, then it scatters
      const th = g.thief, n = goats.filter(o => o.st === "stolen" && o.thief === th).indexOf(g);
      const tx = th.x - Math.cos(time * .8 + n * 1.3) * (.7 + n * .15), ty = th.y + Math.sin(time * .8 + n * 1.3) * (.5 + n * .1), dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy);
      if (d > .02) { const mv = Math.min(d, TUNE.goatSpeed * .6 * dt * groundPace(g)); goatMove(g, dx / d * mv, dy / d * mv); g.face = Math.sign(dx) || g.face; }
      if ((g.t -= dt) <= 0 || th.gone) { g.st = "scatter"; g.spot = scatterSpot(g); g.t = 4; pop(g.x, g.y, "scatter!"); see("scatter"); }
      continue;
    }
    if (g.st === "scatter") {
      const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy);
      if (d > .05) { const mv = Math.min(d, TUNE.goatSpeed * .7 * dt * groundPace(g)); goatMove(g, dx / d * mv, dy / d * mv); g.face = Math.sign(dx) || g.face; }
      if (d <= .05 || (g.t -= dt) <= 0) { g.st = "idle"; g.grace = 2; }
      continue;
    }
    if (g.st === "drawn") {   // walking to a sweet or to music on its own
      g.t -= dt; const to = g.to;
      if (g.t <= 0 || !to || to.taken || dist(g, to) < (to === god ? 1.3 : .5)) { g.st = "idle"; g.drawn = false; g.grace = .5; }
      else { if (!g.nx || (g.re = (g.re || 0) - dt) <= 0) { g.re = .3; const ti = idx(to.x, to.y); g.nx = route(g, i => i === ti, i => goatPass(i) || i === ti, 600); }
        if (g.nx) { const dx = g.nx.x - g.x, dy = g.nx.y - g.y, d = Math.hypot(dx, dy) || 1, mv = Math.min(d, TUNE.goatSpeed * .35 * dt * groundPace(g)); goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); } }
    }
    if ((g.st === "idle" || g.st === "drawn") && hero.stunT <= 0 && g.lullT <= 0 && dist(g, hero) < TUNE.pickup) { g.st = "follow"; g.drawn = false; flock.push(g); pop(g.x, g.y, "baa"); }
    if (g.st === "follow") {
      const home = tileAt(hero.x, hero.y) === "pen" && dist(g, hero) < 2.2 && canSee(g, hero);   // close by: walk straight in; otherwise keep to the trail
      const tgt = home ? hero : trailPoint((flock.indexOf(g) + 1) * TUNE.followGap + (ally && ally.won ? .5 : 0));
      const dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
      if (d > .01 && g.fear < 65) { const mv = Math.min(d, TUNE.goatSpeed * dt * groundPace(g) * (g.paceK || 1) * Math.min(1, d * 2)); goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
      if (tileAt(g.x, g.y) === "pen") { flock.splice(flock.indexOf(g), 1); pop(g.x, g.y, "saved!"); g.spot = penSpot(); g.st = "saved"; see("saved"); continue; }
      if (tileAt(g.x, g.y) === "shrine" && toShrine(g)) continue;
      if (dist(g, hero) > (hero.loseTrail || TUNE.loseTrail)) {   // hero.loseTrail: Inanna's gates (Dec 25)
        g.st = "idle"; flock.splice(flock.indexOf(g), 1); pop(g.x, g.y, "baa?");
        say([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([ox, oy]) => tileAt(g.x + ox, g.y + oy) === "fence") ? "Goats can't jump fences. Go back the long way." : "A goat lost the trail. Go back for it."); }
    }
  }
  updateHud();
  const saved = goats.filter(g => g.st === "saved").length, dead = goats.filter(g => g.st === "dead").length;
  if (saved + dead === goats.length) finish(saved > 0);
}
function moveAxis(o, ax, d, r, blocks, bounce) {
  if (!d) return 0;
  const before = o[ax]; o[ax] += d;
  const x0 = Math.floor(o.x - r), x1 = Math.floor(o.x + r), y0 = Math.floor(o.y - r), y1 = Math.floor(o.y + r);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!blocks(tileAt(tx, ty))) continue;
    const t0 = ax === "x" ? tx : ty;
    if (t0 + 1 > before - r && t0 < before + r) continue;   // it overlapped before the move (a wall closed on it): don't jump through it
    const v = bounce ? (ax === "x" ? o.vx : o.vy) : 0;
    if (ax === "x") o.x = d > 0 ? tx - r - 1e-4 : tx + 1 + r + 1e-4; else o.y = d > 0 ? ty - r - 1e-4 : ty + 1 + r + 1e-4;
    if (bounce) { if (ax === "x") o.vx = 0; else o.vy = 0; }
    return Math.abs(v);
  }
  return 0;
}
function goatMove(g, dx, dy) { moveAxis(g, "x", dx, TUNE.goatR, goatBlocks, false); moveAxis(g, "y", dy, TUNE.goatR, goatBlocks, false); }
function trailPoint(back) {
  let acc = 0;
  for (let i = trail.length - 1; i > 0; i--) { const a = trail[i], b = trail[i - 1], s = Math.hypot(a.x - b.x, a.y - b.y); if (acc + s >= back) { const k = (back - acc) / s; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; } acc += s; }
  return trail[0] || hero;
}
function scatterSpot(g) {
  const s0 = idx(g.x, g.y), d = { [s0]: 0 }, q = [s0], far = [];
  while (q.length) { const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    if (d[c] >= 3 && lane(grid[c])) far.push(c); if (d[c] >= 5) continue;
    for (const [dx, dy] of N4) { const n = (cy + dy) * W + cx + dx; if (!(n in d) && !goatBlocks(tileAt(cx + dx, cy + dy)) && grid[n] !== "pen") { d[n] = d[c] + 1; q.push(n); } } }
  const c = far.length ? far[(Math.random() * far.length) | 0] : s0; return ctr(c);
}
// maze kit shrine (Kelly's Persephone rule): goats brought to a shrine are sent to the pen. AI assumption: while the pen
// still waits for the god's clear rule (lockWhy), the shrine only calms them, and says what the pen is waiting for.
function toShrine(g) {
  if (lockWhy) { g.fear = 0; if (time - shrineSaid > 5) { shrineSaid = time; say("The shrine calms your goats, but the pen is still shut. " + lockWhy); see("shrine-wait"); } return false; }
  if (HOOK.shrineOK) { const why = HOOK.shrineOK(g, PH); if (why) { g.fear = 0; if (time - shrineSaid > 5) { shrineSaid = time; say(why); see("shrine-refused"); } return false; } }   // Dec 27: a level may send only some goats (Hera: gold goats)
  const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
  for (let k = 0; k < 6; k++) puffs.push({ x: g.x, y: g.y, vx: Math.cos(k * 1.05) * 1.2, vy: Math.sin(k * 1.05) * 1.2 - .8, life: .7 });
  pop(g.x, g.y, "to the pen!"); const sp = penSpot(); g.st = "saved"; g.spot = sp; g.x = sp.x; g.y = sp.y; see("shrine"); see("saved");
  for (let k = 0; k < 6; k++) puffs.push({ x: g.x, y: g.y, vx: Math.cos(k * 1.05) * 1.2, vy: Math.sin(k * 1.05) * 1.2 - .8, life: .7 });
  return true;
}
function penSpot() { const n = goats.filter(o => o.st === "saved").length; return { x: penBox.x + .45 + (n % 3) * .55, y: penBox.y + .7 + ((n / 3) | 0) % 3 * .5 }; }
function thud() { shake = .25; say("Thud! Easy on the walls."); for (const g of flock) if (dist(g, hero) < TUNE.thudRange) g.fear += TUNE.thudFear * (1 - dist(g, hero) / TUNE.thudRange / 1.5); }
function faint(g, secs) {
  g.st = "fainted"; g.t = secs; g.tMax = secs; g.fear = 100; const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
  pop(g.x, g.y, "faint!"); say("A goat fainted. It'll get back up in a moment."); see("faint");
  for (const o of goats) if (o !== g && (o.st === "follow" || o.st === "idle") && dist(o, g) < TUNE.startleRange) o.fear += TUNE.startle;
}
function kill(g, why, cause) { g.st = "dead"; g.t = 0; lastCause = cause; shake = .35; const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1); say(`Oh no, a goat ${why}.`); }
function goalText() {
  if (HOOK.goal) { const t = HOOK.goal(PH); if (t) return t; }
  return lockWhy ? "Pen closed" : "Pen open";
}
function updateHud() {
  hud.saved.textContent = goats.filter(g => g.st === "saved").length;
  hud.alive.textContent = goats.filter(g => g.st !== "dead").length;
  hud.total.textContent = goats.length;
  const lt = Math.max(0, Math.ceil(levelT)); $("levelTime").textContent = `${(lt / 60) | 0}:${String(lt % 60).padStart(2, "0")}`;
  $("levelTime").parentNode.classList.toggle("low", lt <= 15);
  if (hud.goal) hud.goal.textContent = goalText();
}

// ---------- drawing ----------
function resize() {
  const st = $("stage"), dpr = Math.min(devicePixelRatio || 1, 2);
  const availW = (rot ? innerHeight : innerWidth) - (isPhone() ? 30 : 0), wrapW = Math.min(st.clientWidth - 16, availW);
  const availH = (rot ? innerWidth : innerHeight) - st.offsetTop - (isPhone() ? 40 : 70);
  const fitT = Math.floor(Math.min(wrapW / W, availH / H));
  T = Math.max(10, fitT, Math.min(96, Math.floor(Math.min(wrapW / 13, availH / 8))));
  VW = Math.min(W * T, Math.floor(wrapW)); VH = Math.min(H * T, Math.floor(availH));
  cv.style.width = VW + "px"; cv.style.height = VH + "px"; cv.width = VW * dpr; cv.height = VH * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  aimCamera(1);
}
let VW = 400, VH = 300, cam = { x: 0, y: 0, z: 1 };
function camTarget() {
  if (state === "intro" && introCards[intro.i]) return introCards[intro.i].view();
  if (state === "open" && opn) return openView();
  const cl = (v, view, world) => world <= view ? world / 2 : Math.max(view / 2, Math.min(world - view / 2, v));
  return { x: cl(hero.x * T, VW, W * T), y: cl(hero.y * T, VH, H * T), z: 1 };
}
const overview = () => ({ x: W * T / 2, y: H * T / 2, z: Math.min(1, VW / (W * T), VH / (H * T)) });
const focus = (o, z = .85) => o ? { x: o.x * T, y: o.y * T, z } : overview();
function aimCamera(k) { if (!hero || !grid) return; const t = camTarget(); cam.x += (t.x - cam.x) * k; cam.y += (t.y - cam.y) * k; cam.z += (t.z - cam.z) * k; }
const LOOK = GOD.look || {};
function drawMiniMap() {
  if ((VW >= W * T && VH >= H * T) || state === "intro" || state === "open" || (dark.on && dark.hideMap)) return;
  const c = Math.max(3, Math.floor(Math.min(VW * .26 / W, VH * .34 / H))), mw = W * c, mh = H * c, mx = VW - mw - 8, my = 8;
  const col = { wine: "#b0306a", wall: LOOK.wall || "#6a5a3a", floor: LOOK.mini || "#e2cc94", alt: LOOK.altMini || "#c8c0a8", zone: "#e8d49a", mud: "#7a5a3a", quick: "#c9b27a", stag: "#5d8a52", river: "#2f9fb0", bridge: "#b9a98a", fence: "#a5642c", shrine: "#b07ad8", flood: fl.state === "full" ? "#2f9fb0" : "#7cc6c0", pen: "#e9b23a" };
  ctx.save(); ctx.globalAlpha = .9; ctx.fillStyle = "#0b0805"; ctx.fillRect(mx - 3, my - 3, mw + 6, mh + 6);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let k = grid[i]; if (grp[i] && (GOD.groups[grp[i]] || {}).look === "maya" && !flags.revealT && k === "river") k = "floor"; ctx.fillStyle = PUSHW.has(i) ? PUSHW.miniColor : (col[k] || col.floor); ctx.fillRect(mx + x * c, my + y * c, c, c); }
  const dot = (o, r, f) => { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(mx + o.x * c, my + o.y * c, r, 0, 7); ctx.fill(); ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1; ctx.stroke(); };
  for (const p of pickups) if (!p.taken) dot(p, Math.max(1.5, c * .3), (GOD.pickups[p.type] || {}).color || "#f2c230");
  for (const g of goats) if (g.st !== "dead") dot(g, Math.max(1.5, c * .35), "#ffffff");
  for (const m of mobs) dot(m, Math.max(2.5, c * .5), m.K.color || "#c0392b");
  if (god) dot(god, Math.max(2.5, c * .6), LOOK.god || "#f2c230");
  if (ally) dot(ally, Math.max(2, c * .45), ally.K.color || "#8a5a2a");
  if (mount && !mount.riding) dot(mount, Math.max(2.5, c * .55), mount.K.color || "#ddd");
  dot(hero, Math.max(3, c * .6), "#2c55c9");
  ctx.globalAlpha = 1; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
  const vw = VW / cam.z / T, vh = VH / cam.z / T; ctx.strokeRect(mx + (cam.x / T - vw / 2) * c, my + (cam.y / T - vh / 2) * c, vw * c, vh * c);
  ctx.restore();
}
addEventListener("resize", window.TERRAIN && TERRAIN.steer && TERRAIN.steer.calm ? TERRAIN.steer.calm(layout) : layout);   // Dec 27: the bars showing or hiding don't reshape a maze being played
function drawFeet(im, x, footY, h, flip, alpha = 1) {
  if (!im) return false;
  const w = h * im.width / im.height;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, footY); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); return true;
}
function drawFit(im, x, y, w, h) { if (!im) return false; const k = Math.min(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k; ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); return true; }
function label(t, x, y, size, fill = "#1d1b18", bg = "rgba(251,246,230,.85)") {
  ctx.save(); ctx.font = `700 ${size}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(t).width + size * .6; ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * .62, w, size * 1.24, size * .4); ctx.fill();
  ctx.fillStyle = fill; ctx.fillText(t, x, y); ctx.restore();
}
// a placeholder token: a shape, a colour and a short name
function shapePath(shape, x, y, r) {
  ctx.beginPath();
  if (shape === "diamond") { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); }
  else if (shape === "square") ctx.roundRect(x - r, y - r, r * 2, r * 2, r * .3);
  else if (shape === "tri") { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r * .8); ctx.lineTo(x - r, y + r * .8); ctx.closePath(); }
  else if (shape === "wing") { ctx.moveTo(x - r * 1.3, y - r * .2); ctx.quadraticCurveTo(x, y - r * 1.1, x + r * 1.3, y - r * .2); ctx.quadraticCurveTo(x, y + r * .5, x - r * 1.3, y - r * .2); }
  else if (shape === "hex") { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx[k ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); }
  else ctx.arc(x, y, r, 0, 7);
}
function token(x, y, r, fill, shape, name, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; shadow(x, y + r * .9, r * .9);
  shapePath(shape, x, y, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = Math.max(2, T / 16); ctx.strokeStyle = "#0b0805"; ctx.stroke();
  if (name) label(name, x, y - r - T * .2, Math.max(9, T * .24));
  ctx.restore();
}
function ring(x, y, r, color, fillA = .08, dash = true, spin = 0) {
  ctx.save(); if (dash) { ctx.setLineDash([T * .2, T * .14]); ctx.lineDashOffset = spin; }
  ctx.lineWidth = Math.max(2, T / 14); ctx.strokeStyle = color; ctx.globalAlpha = .75; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.globalAlpha = fillA; ctx.fillStyle = color; ctx.fill(); ctx.restore();
}
function drawWall(px, py, x, y, gd) {   // hedges: Kelly's hedge art (maze kit); PLACEHOLDER group walls and obstacles: plain shapes
  if (HOOK.drawWall && HOOK.drawWall(ctx, T, px, py, x, y, gd, PH)) return;   // a level that draws its own walls (Athena's hedges, looms and statue, Dec 25)
  const base = (gd && gd.color) || LOOK.wall || "#6a5a3a", h = tileHash(x, y), i = y * W + x;
  if (!gd && prop[i]) { const ob = TILE.obst.length && art(TILE.obst[h % TILE.obst.length]); if (ob) { ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(px + T * .06, py + T * .12, T * .92, T * .9); drawFit(ob, px - T * .02, py - T * .02, T * 1.04, T * 1.04); return; } drawRock(px, py, h); return; }
  if (!gd) { const im = art(TILE.hedge[h % TILE.hedge.length]); if (im) { ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(px, py + T * .15, T + .5, T * .75); drawFit(im, px - T * .04, py - T * .02, T * 1.08, T * 1.04); return; } }
  ctx.fillStyle = base; ctx.fillRect(px, py, T + .5, T + .5);
  ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(px + T * .08, py + T * .08, T * .84, T * .18);
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(px + T * .08, py + T * .74, T * .84, T * .18);
  if (h % 5 === 0) { ctx.fillStyle = "rgba(0,0,0,.10)"; ctx.fillRect(px + T * .3, py + T * .36, T * .4, T * .3); }
  if (gd && gd.look === "tree") {   // mysterious tree (placeholder): a dark crown with a pair of eyes
    ctx.fillStyle = "#24331c"; ctx.fillRect(px, py, T + .5, T + .5); ctx.fillStyle = gd.color || "#3d6b2c"; ctx.beginPath(); ctx.arc(px + T / 2, py + T * .45, T * .42, 0, 7); ctx.fill();
    ctx.fillStyle = "#f2e36b"; const blink = Math.sin(time * 1.3 + h) > -.9; if (blink) { ctx.fillRect(px + T * .34, py + T * .42, T * .08, T * .06); ctx.fillRect(px + T * .58, py + T * .42, T * .08, T * .06); }
  }
  if (gd && gd.look === "crack") { ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = Math.max(1, T / 20); ctx.beginPath(); ctx.moveTo(px + T * .2, py + T * .1); ctx.lineTo(px + T * .5, py + T * .5); ctx.lineTo(px + T * .35, py + T * .9); ctx.stroke(); }
  if (gd && gd.look === "block") { ctx.fillStyle = "rgba(160,30,40,.55)"; ctx.fillRect(px + T * .1, py + T * .1, T * .8, T * .8); label(gd.label || "block", px + T / 2, py + T / 2, Math.max(7, T * .2)); }
  if (gd && gd.look === "hill") { ctx.fillStyle = "#6f7d4a"; ctx.beginPath(); ctx.moveTo(px, py + T); ctx.lineTo(px + T / 2, py + T * .1); ctx.lineTo(px + T, py + T); ctx.fill(); }
  if (gd && gd.look === "gap") { ctx.fillStyle = "#1d1b18"; ctx.beginPath(); ctx.ellipse(px + T / 2, py + T * .7, T * .14, T * .1, 0, 0, 7); ctx.fill(); }
  if (gd && gd.look === "dune") {   // PLACEHOLDER dune (Set, Egyptian pack): a sand mound with a wind ripple, labeled
    ctx.fillStyle = "#e7c48a"; ctx.fillRect(px, py, T + .5, T + .5); ctx.fillStyle = "#c98f4e"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 20);
    ctx.beginPath(); ctx.moveTo(px + T * .04, py + T * .86); ctx.quadraticCurveTo(px + T * .42, py + T * .02, px + T * .96, py + T * .86); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,240,210,.8)"; ctx.beginPath(); ctx.moveTo(px + T * .3, py + T * .56); ctx.quadraticCurveTo(px + T * .5, py + T * .44, px + T * .72, py + T * .6); ctx.stroke();
    label(gd.label || "dune", px + T / 2, py + T * .72, Math.max(7, T * .19));
  }
}
function drawShrine(px, py) {   // PLACEHOLDER shrine (maze kit S): a plain plinth with a lamp, labeled, until Kelly draws this pack's shrine
  ctx.fillStyle = "rgba(255,230,150,.35)"; ctx.beginPath(); ctx.arc(px + T / 2, py + T / 2, T * .5, 0, 7); ctx.fill();
  ctx.fillStyle = "#e9dcc0"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 20);
  ctx.beginPath(); ctx.rect(px + T * .22, py + T * .42, T * .56, T * .42); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px + T * .14, py + T * .44); ctx.lineTo(px + T * .5, py + T * .16); ctx.lineTo(px + T * .86, py + T * .44); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#f2a83a"; ctx.beginPath(); ctx.arc(px + T / 2, py + T * .62, T * .08, 0, 7); ctx.fill();
  label("shrine", px + T / 2, py + T * .96, Math.max(7, T * .19), "#3a2a00", "rgba(255,236,170,.92)");
}
function drawRock(px, py, h) {   // PLACEHOLDER obstacle (maze kit X): a plain labeled stone until Kelly draws this god's props
  const g = Math.max(5, T * .08);
  ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(px + T / 2, py + T * .8, T * .4, T * .12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = h % 2 ? "#8e8676" : "#9b9282"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 20);
  ctx.beginPath(); ctx.moveTo(px + g, py + T * .78); ctx.lineTo(px + T * .16, py + T * .3); ctx.lineTo(px + T * .5, py + T * .12); ctx.lineTo(px + T * .84, py + T * .32); ctx.lineTo(px + T - g, py + T * .78); ctx.closePath(); ctx.fill(); ctx.stroke();
  label(GOD.obstLabel || "rock", px + T / 2, py + T * .52, Math.max(7, T * .2));
}
function laneArt(k, x, y, i) {
  const h = tileHash(x, y);
  if (k === "alt" && TILE.alt) return TILE.alt[h % TILE.alt.length];
  if (k === "mud") return TILE.mud; if (k === "quick") return TILE.quick; if (k === "stag") return TILE.stag;
  if (k === "river") return TILE.full; if (k === "wine") return TILE.wine; if (k === "flood") return TILE[fl.state] || TILE.partial;
  return TILE.path[h % TILE.path.length];
}
function drawTiles() {
  const pad = T + .5, img = (src, x, y) => { const im = art(src); if (im) { ctx.drawImage(im, x, y, pad, pad); return true; } return false; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, px = x * T, py = y * T, gd = grp[i] && (GOD.groups || {})[grp[i]];
    let k = grid[i];
    if (gd && gd.look === "maya" && !flags.revealT && k === "river") k = "floor";   // maya: it looks like a path
    if (k === "wall" && PUSHW.has(i)) k = PUSHW.under(i);   // a pushable wall: draw its floor here, the wall itself after the tiles
    if (k === "wall") { drawWall(px, py, x, y, gd); continue; }
    if (!img(laneArt(k === "zone" || k === "bridge" || k === "pen" ? "floor" : k, x, y, i), px, py)) { ctx.fillStyle = k === "river" || k === "flood" ? "#3fb8b4" : (LOOK.floor || "#d8c08a"); ctx.fillRect(px, py, pad, pad); }
    if (k === "flood" && fl.state === "partial") { ctx.fillStyle = "rgba(60,180,190,0.25)"; ctx.fillRect(px, py, pad, pad); }
    if (k === "fence") { const im = art(TILE.fence); if (TERRAIN.drawFence(ctx, im, art(TILE.fenceAlong), px, py, T, TERRAIN.fenceAlong(tileAt, x, y))) { /* fence v2 (Dec 23) */ } else { ctx.fillStyle = "#a5642c"; ctx.fillRect(px + 2, py + T * .4, T - 4, T * .2); } }
    if (k === "shrine") { const sh = TILE.shrine && art(TILE.shrine); if (sh) { ctx.fillStyle = "rgba(255,230,150,.3)"; ctx.beginPath(); ctx.arc(px + T / 2, py + T / 2, T * .5, 0, 7); ctx.fill(); drawFit(sh, px - T * .05, py - T * .25, T * 1.1, T * 1.2); } else drawShrine(px, py); }
    if (k === "zone" && zone[i] && GOD.zones[zone[i]].tint) { ctx.fillStyle = GOD.zones[zone[i]].tint; ctx.fillRect(px, py, pad, pad); }
    if (k === "bridge") { ctx.fillStyle = "#9d907a"; ctx.beginPath(); ctx.roundRect(px + T * .06, py + T * .12, T * .88, T * .76, T * .2); ctx.fill(); ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2; ctx.stroke(); label(GOD.bridgeLabel || "stone", px + T / 2, py + T / 2, Math.max(7, T * .22), "#5a2a00", "rgba(255,240,200,.9)"); }
    if (gd && gd.look === "lotus" && k !== "wall") { ctx.fillStyle = k === "river" ? "rgba(240,150,190,.55)" : "rgba(120,190,110,.55)"; ctx.beginPath(); ctx.ellipse(px + T / 2, py + T / 2, T * .38, T * .3, 0, 0, 7); ctx.fill(); if (k !== "river") { ctx.fillStyle = "#f6a6c8"; ctx.beginPath(); ctx.arc(px + T / 2, py + T / 2, T * .12, 0, 7); ctx.fill(); } }
    if (gd && gd.look === "maya" && flags.revealT && k === "river") label("maya", px + T / 2, py + T / 2, Math.max(7, T * .2), "#fff", "rgba(80,40,120,.8)");
    if (gd && gd.look === "site" && k === "river") { ctx.strokeStyle = "rgba(255,240,200,.85)"; ctx.setLineDash([T * .12, T * .1]); ctx.lineWidth = 2; ctx.strokeRect(px + T * .1, py + T * .1, T * .8, T * .8); ctx.setLineDash([]); }
    if (gd && gd.look === "poison") { ctx.fillStyle = "rgba(90,200,60,.32)"; ctx.fillRect(px, py, pad, pad); }
    if (gd && gd.look === "gap") { ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1.5; ctx.strokeRect(px + 2, py + 2, T - 4, T - 4); }
    if (gd && gd.ghost && k !== "wall") { ctx.globalAlpha = .28; drawWall(px, py, x, y, gd); ctx.globalAlpha = 1; }
    if (temp.has(i) && !gd) { ctx.fillStyle = `rgba(255,140,40,${.18 + .1 * Math.sin(time * 6)})`; ctx.fillRect(px, py, pad, pad); }
  }
  PUSHW.draw(ctx, T, art(TILE.push));
  if (penBox) { const p = penBox; drawFit(art(TILE.pen), p.x * T, p.y * T, p.w * T, p.h * T);
    if (lockWhy) { ctx.save(); ctx.strokeStyle = "#b02a2a"; ctx.lineWidth = Math.max(3, T / 9); ctx.beginPath(); ctx.moveTo((p.x + p.w) * T, p.y * T + 4); ctx.lineTo((p.x + p.w) * T, (p.y + p.h) * T - 4); ctx.stroke(); ctx.restore(); label("closed", (p.x + p.w / 2) * T, (p.y - .1) * T, Math.max(9, T * .24), "#fff", "rgba(176,42,42,.9)"); } }
}
function shadow(x, y, r) { ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * .35, 0, 0, 7); ctx.fill(); }
function drawGoat(g) {
  const x = g.x * T, foot = (g.y + .3) * T, h = T * 1.0;
  if (g.st === "dead") return;
  if (HOOK.drawGoat && HOOK.drawGoat(ctx, T, g, PH)) return;   // a level with its own goat art (Dionysus)
  shadow(x, foot, T * .3);
  const moving = (g.st === "follow" || g.st === "scatter" || g.st === "drawn" || g.st === "bolt" || g.st === "penned") && Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002; g.lx = g.x; g.ly = g.y;
  if (g.st === "fainted") { drawFeet(sprite("goatFaint"), x, foot, h * .7, g.face < 0); ctx.strokeStyle = "#2f7d3a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, foot - h * .45, T * .42, -Math.PI / 2, -Math.PI / 2 + (1 - g.t / (g.tMax || TUNE.faintTime)) * 6.283); ctx.stroke(); return; }
  const im = g.fear > 50 ? sprite("goatScared") : moving ? sprite("goatWalk", time + g.x * .13) : sprite("goatIdle");
  const jit = g.fear > 65 || g.stunT > 0 ? Math.sin(time * 60 + g.x) * T * .03 : 0;
  if (!drawFeet(im, x + jit, foot, h, g.face < 0)) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, foot - h / 2, h / 3, 0, 7); ctx.fill(); }
  if (g.st === "idle") { ctx.fillStyle = "#1d1b18"; ctx.globalAlpha = .5 + .5 * Math.sin(time * 4); ctx.font = `700 ${T * .32}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.fillText(g.lullT > 0 ? "♪" : "?", x, foot - h - T * .05); ctx.globalAlpha = 1; ctx.textAlign = "start"; }
  if (g.fear > 2) { const w = T * .6, f = Math.min(1, g.fear / 100), bh = Math.max(3, T / 10); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(x - w / 2, foot - h - bh - 2, w, bh); ctx.fillStyle = f > .6 ? "#d2452b" : "#e3b23c"; ctx.fillRect(x - w / 2, foot - h - bh - 2, w * f, bh); }
}
function drawHero() {
  const x = hero.x * T, foot = (hero.y + .32) * T, h = T * 1.18;
  if (mount && mount.riding) { token(x, (hero.y + .1) * T, T * .42, mount.K.fill || "#eeeae0", mount.K.shape || "square", null); }
  if (hero.charm) ring(x, hero.y * T, charmR() * T, "#e0a020", .06, true, -time * T * .5);
  shadow(x, (hero.y + .32) * T, T * .32);
  const up = hero.walk > 0 && hero.vy < -.3 && -hero.vy > Math.abs(hero.vx) * .8;
  const im = hero.walk > 0 ? sprite(up ? "shepBack" : "shepWalk", hero.walk) : sprite("shepStand");
  const lift = mount && mount.riding ? T * .3 : (hero.lift || 0) * T * .38;
  if (!drawFeet(im, x, foot - lift, h, !up && hero.face < 0 && hero.walk > 0)) { ctx.fillStyle = "#2c55c9"; ctx.beginPath(); ctx.arc(x, foot - h / 2, h / 3, 0, 7); ctx.fill(); }
  if (hero.stunT > 0) { ctx.fillStyle = "#e8335f"; ctx.font = `700 ${T * .4}px Inter`; ctx.textAlign = "center"; ctx.fillText("✱", x + Math.sin(time * 9) * T * .2, foot - h - T * .1); ctx.textAlign = "start"; }
  if (hero.charm) label((GOD.pickups[hero.charm] || {}).label || "charm", x, foot - h - T * .3, Math.max(8, T * .2), "#5a3a00", "rgba(255,220,120,.9)");
  if (mount && mount.riding) label(mount.K.label || "mount", x, foot + T * .1, Math.max(8, T * .2));
  if (hero.stones) label(`${hero.stones} stone${hero.stones > 1 ? "s" : ""}`, x + T * .5, foot - h * .5, Math.max(8, T * .19), "#5a2a00", "rgba(255,240,200,.9)");
}
function drawGod() {   // PLACEHOLDER: a dignified halo with the god's name, no face
  if (god.hide) return;   // the cold open: the god steps in a moment later
  if (HOOK.drawGod && HOOK.drawGod(ctx, T, god, PH)) return;   // a god Kelly has drawn (Dionysus)
  const x = god.x * T, y = god.y * T, K = god.K, c = LOOK.god || "#f2c230";
  if (K.aura) ring(x, y, K.aura.radius * T, K.aura.fear > 0 ? "#7a2a8a" : K.aura.lull ? "#b0307a" : "#3a9a4a", .07, true, time * T * .4);
  ctx.save(); const gl = ctx.createRadialGradient(x, y - T * .4, T * .1, x, y - T * .4, T * .95); gl.addColorStop(0, "rgba(255,240,170,.9)"); gl.addColorStop(1, "rgba(255,240,170,0)");
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y - T * .4, T * .95, 0, 7); ctx.fill();
  shadow(x, y + T * .4, T * .4);
  ctx.fillStyle = LOOK.godFill || "#fff4cf"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(2, T / 16);
  ctx.beginPath(); ctx.moveTo(x - T * .34, y + T * .38); ctx.quadraticCurveTo(x, y - T * .7, x + T * .34, y + T * .38); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, T / 10); ctx.beginPath(); ctx.arc(x, y - T * .48, T * .3, 0, 7); ctx.stroke();
  ctx.restore();
  label(K.label || GOD.name, x, y - T * 1.05, Math.max(10, T * .28), "#3a2a00", "rgba(255,236,170,.95)");
  if (K.mark) label(K.mark, x, y + T * .55, Math.max(8, T * .2));
}
function drawMob(m) {
  if (m.K.role === "hook") { if (HOOK.mobDraw) HOOK.mobDraw(ctx, T, m, PH); return; }
  const K = m.K, x = m.x * T, y = m.y * T, a = m.mode === "yield" ? Math.max(0, m.fade / 1.6) : 1;
  if (K.strike > 0 && m.mode !== "eat" && m.mode !== "yield" && !(m.pinT > 0)) {
    const near = goats.some(g => prey(g) && dist(g, m) < K.strike + .8);
    ctx.save(); ctx.setLineDash([T * .18, T * .12]); ctx.lineWidth = Math.max(2, T / 14);
    ctx.strokeStyle = near ? `rgba(220,40,30,${.65 + .3 * Math.sin(time * 10)})` : "rgba(220,40,30,.45)"; ctx.fillStyle = near ? "rgba(220,40,30,.16)" : "rgba(220,40,30,.07)";
    ctx.beginPath(); ctx.arc(x, y, K.strike * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (K.role === "lurer") ring(x, y, K.lure * T, "#d4a017", .06, true, time * T);
  const r = T * (K.size || .32) * (m.mode === "eat" ? 1.15 : 1);
  if (K.role === "carrier") { if (m.mode !== "perch") shadow(x, y + T * 1.2, T * .3); token(x, y - (m.mode === "perch" ? 0 : T * .3), r, K.fill || "#c9b27a", K.shape || "wing", K.label, a); }
  else token(x, y, r, K.fill || "#7a3a3a", K.shape || "circle", K.label, a);
  if (m.pinT > 0) label("pinned", x, y + r + T * .2, Math.max(8, T * .2), "#fff", "rgba(60,60,160,.9)");
  if (m.mode === "flee" || m.mode === "retreat") label("!", x + r, y - r, Math.max(8, T * .22), "#fff", "rgba(40,120,60,.9)");
  if (K.role === "boss" && m.mode !== "yield") for (let k = 0; k < (K.hp || 1); k++) { ctx.fillStyle = k < m.hp ? "#e8335f" : "rgba(0,0,0,.25)"; ctx.fillRect(x - (K.hp * T * .12) / 2 + k * T * .12, y + r + T * .12, T * .09, T * .09); }
}
function drawPickup(p) {
  if (p.taken) return;
  const K = GOD.pickups[p.type] || {}, x = p.x * T, y = p.y * T + Math.sin(time * 3 + p.x) * T * .04, r = T * (K.size || .18);
  token(x, y, r, K.color || "#f2c230", K.shape || "circle", K.short || null);
}
function drawAlly() {
  const K = ally.K, x = ally.x * T, y = ally.y * T;
  if (ally.won && K.shoo) ring(x, y, K.shoo * T, "#8a5a2a", .04, true, -time * T);
  token(x, y, T * .26, K.fill || "#b07a3a", K.shape || "circle", K.label || "ally");
  if (!ally.won) label(K.waitLabel || "meet me", x, y + T * .55, Math.max(8, T * .2));
}
function drawMountWaiting() { const K = mount.K; token(mount.x * T, mount.y * T, T * .4, K.fill || "#eeeae0", K.shape || "square", K.label || "mount"); label(K.waitLabel || "ride me", mount.x * T, mount.y * T + T * .62, Math.max(8, T * .2)); }
function drawWeather() {
  if (push.on) {   // wind streaks in the push direction
    ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = Math.max(1, T / 30); const dx = Math.cos(push.a), dy = Math.sin(push.a);
    for (let i = 0; i < 70; i++) { const s = ((i * 37.7 + time * 3 * push.f) % 1), rx = ((i * 97.3) % W + dx * s * 6) * T, ry = ((i * 53.1) % H + dy * s * 6) * T; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + dx * T * .6, ry + dy * T * .6); ctx.stroke(); }
    ctx.restore();
  }
  if (fl.beat >= 0 && fl.e && fl.e.rain) { ctx.save(); ctx.globalAlpha = .5; ctx.strokeStyle = "#cfe8ff"; ctx.lineWidth = Math.max(1, T / 30); for (let i = 0; i < 160; i++) { const rx = ((i * 97.3 + time * 2) % W) * T, ry = ((i * 53.1 + time * 9) % H) * T; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - T * .12, ry + T * .45); ctx.stroke(); } ctx.restore(); }
}
function drawDark() {
  if (!dark.on || state === "intro") return;
  const sx = o => (o.x * T - cam.x) * cam.z + VW / 2, sy = o => (o.y * T - cam.y) * cam.z + VH / 2, c = lightAt(), R = dark.r * T * cam.z;
  // tint: "night" (the default, deep blue) or "sand" (Set's sandstorm). Egyptian pack, Dec 24: AI assumption
  const col = dark.tint === "sand" ? "150,96,52" : "8,10,30", full = dark.tint === "sand" ? .9 : .86;
  if (c === hero) {
    ctx.save(); const gr = ctx.createRadialGradient(sx(c), sy(c), R * .6, sx(c), sy(c), R * 1.25); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${full})`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH); ctx.restore(); return;
  }
  // two lights (Ra: the barque and a small light on the shepherd): paint the dark on its own layer and cut both holes out
  const lay = drawDark.lay || (drawDark.lay = document.createElement("canvas")), dpr = Math.min(devicePixelRatio || 1, 2);
  if (lay.width !== cv.width || lay.height !== cv.height) { lay.width = cv.width; lay.height = cv.height; }
  const lc = lay.getContext("2d"); lc.setTransform(dpr, 0, 0, dpr, 0, 0); lc.globalCompositeOperation = "source-over"; lc.clearRect(0, 0, VW, VH);
  lc.fillStyle = `rgba(${col},${full})`; lc.fillRect(0, 0, VW, VH); lc.globalCompositeOperation = "destination-out";
  for (const [o, r] of [[c, R], [hero, dark.heroR * T * cam.z]]) { if (r <= 0) continue;
    const gr = lc.createRadialGradient(sx(o), sy(o), r * .55, sx(o), sy(o), r * 1.2); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    lc.fillStyle = gr; lc.beginPath(); lc.arc(sx(o), sy(o), r * 1.2, 0, 7); lc.fill(); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(lay, 0, 0); ctx.restore();
}
function drawPushArrow() {
  if (!push.on || state === "intro") return;
  const x = 46, y = VH - 46; ctx.save(); ctx.fillStyle = "rgba(251,246,230,.9)"; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2; ctx.stroke();
  ctx.translate(x, y); ctx.rotate(push.a); ctx.fillStyle = "#1d1b18"; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-12, -10); ctx.lineTo(-6, 0); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill(); ctx.restore();
  label(push.label || push.kind, x, y - 38, 11);
}
function draw() {
  ctx.fillStyle = LOOK.bg || "#2f4a22"; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.translate(VW / 2, VH / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  if (shake > 0) ctx.translate((Math.random() - .5) * T * .25, (Math.random() - .5) * T * .25);
  drawTiles();
  if (HOOK.drawUnder) HOOK.drawUnder(ctx, T, PH);
  const things = goats.filter(g => g.st !== "dead").map(g => ({ y: g.y, d: () => drawGoat(g) }));
  things.push({ y: hero.y + .01, d: drawHero });
  for (const p of pickups) things.push({ y: p.y - .2, d: () => drawPickup(p) });
  if (god) things.push({ y: god.y, d: drawGod });
  if (ally) things.push({ y: ally.y - .01, d: drawAlly });
  if (mount && !mount.riding) things.push({ y: mount.y, d: drawMountWaiting });
  for (const m of mobs) things.push({ y: m.K.role === "carrier" && m.mode !== "perch" ? 1e6 : m.y - .01, d: () => drawMob(m) });
  if (HOOK.things) HOOK.things(things, PH);   // tall pieces a god.js draws in depth order with everyone (Dionysus's vines)
  things.sort((a, b) => a.y - b.y).forEach(t => t.d());
  if (HOOK.draw) HOOK.draw(ctx, T, PH);
  ctx.font = `600 ${Math.max(11, T * .34)}px Inter, system-ui, sans-serif`; ctx.textAlign = "center";
  for (const f of puffs) { ctx.globalAlpha = Math.max(0, f.life / .8); ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x * T, f.y * T, T * .14 * (1.6 - f.life), 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (const p of popups) {
    ctx.globalAlpha = Math.min(1, p.life);
    if (p.big) { ctx.save(); ctx.font = `800 ${T * .6}px Inter, system-ui, sans-serif`; ctx.lineWidth = T * .12; ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#e8335f"; const yy = (p.y - 1.3 - (1.4 - p.life) * .4) * T; ctx.strokeText(p.t, p.x * T, yy); ctx.fillText(p.t, p.x * T, yy); ctx.restore(); continue; }
    ctx.fillStyle = "#1d1b18"; ctx.fillText(p.t, p.x * T, (p.y - .9 - (1.2 - p.life) * .6) * T);
  }
  ctx.globalAlpha = 1; ctx.textAlign = "start";
  drawGate();
  drawWeather();
  ctx.restore(); ctx.save();
  drawDark(); drawPushArrow(); drawMiniMap(); drawIntro(); drawStory();
  if (state === "play" && !GOD.realArt && !PLAYER) label("PLACEHOLDER ART", 70, 14, 10, "#fff", "rgba(138,90,0,.85)");
  if (stick) { ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(stick.x, stick.y, 40, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(stick.cx, stick.cy, 14, 0, 7); ctx.stroke(); }
  ctx.restore();
}

// ---------- the API a god.js uses (and the test sims read) ----------
const PH = {
  get L() { return L; }, get W() { return W; }, get H() { return H; }, get grid() { return grid; }, get grp() { return grp; }, get zone() { return zone; },
  get hero() { return hero; }, get goats() { return goats; }, get flock() { return flock; }, get mobs() { return mobs; }, get god() { return god; },
  get pickups() { return pickups; }, get ally() { return ally; }, get mount() { return mount; }, get flags() { return flags; }, get seen() { return seen; },
  get state() { return state; }, get time() { return time; }, get levelT() { return levelT; }, get lockWhy() { return lockWhy; }, get penBox() { return penBox; },
  get ev() { return ev; }, get fl() { return fl; }, get dark() { return dark; }, get push() { return push; }, get groupTiles() { return groupTiles; }, get temp() { return temp; }, get pushWalls() { return PUSHW; },
  auto: null,
  tileAt, idx, ctr, dist, canSee, route, reach, live, see, say, pop, popBig, tempOpen, openGroup, closeGroup, closeTile, setOpen, callGoat, placeGod, stunHero,
  heroBlocks, goatBlocks, goatPass, mobCfg, label, ring, token, safeAt, lane, occupied, penWhy, kindOf, goatMove, moveAxis, drawFeet, drawFit, TUNE, art, load, flockRemove(g) { const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1); },
  after(secs, fn) { timers.push({ t: secs, fn }); },
  setDark(on, r, fear, o = {}) { dark = { on, r: r || dark.r, fear: fear || 0, at: o.at || null, heroR: o.heroR || 0, tint: o.tint || null, hideMap: !!o.hideMap }; if (on) see("dark"); },
  kill, scatterSpot, inLight, faint,
  startEvent(e) { const x = Object.assign({ next: null }, e); x.on = e.dur || (e.type === "flood" ? e.rise + e.hold + e.fall : .01); ev.push(x); evStart(x); see("event:" + (e.name || e.type)); },
  tiltEvent: e => onTilt(e), step, go, skip() { if (state === "open") skipOpen(); if (state === "intro") { intro.i = introCards.length - 1; nextIntro(); } }, start, loadLevel,
  // the story (Dec 27, STORY levels only): floating lines, the one pause, the cold open; read by the browser checks too
  floatLine, nearTile, get told() { return [...told]; }, get pauseShown() { return pauseShown; }, get pauseCard() { return pauseCard; }, get floats() { return floats.map(f => f.text); },
  get caption() { const c = opn && OPEN.caption.find(c => opn.t >= c[0] && opn.t < c[1]); return c ? c[2] : null; }, get says() { return opn && opn.t >= OPEN.says[0] && opn.t < OPEN.says[1] ? OPEN.says[2] : null; },
  get gate() { return opn ? opn.gate : null; }, get openT() { return opn ? opn.t : null; }, tap: () => closePause(), get story() { return STORY; }
};
window.PH = PH;
window.GAME = PH;

// ---------- loop ----------
let prev = performance.now();
function frame(now) {
  const dt = window.levelPaused ? 0 : Math.min(.05, (now - prev) / 1000); prev = now;   // paused while the Menu is open (nav.js)
  if (pauseCard) { pauseCard.t += dt; time += dt; }   // the one pause (STORY levels): the maze waits
  else if (state === "play") { if (dt) { step(dt); if (STORY && state === "play") { discover(dt); checkPause(); stepFloats(dt); } } }
  else { time += dt; if (state === "open" && opn && dt) stepOpen(dt); }
  if (state === "intro" && (intro.t += dt) > INTRO_SECS) nextIntro();
  aimCamera(Math.min(1, dt * (state === "open" ? 3 : 8)));
  shake = Math.max(0, shake - dt);
  for (const p of popups) p.life -= dt; popups = popups.filter(p => p.life > 0);
  for (const f of puffs) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; } puffs = puffs.filter(f => f.life > 0);
  draw();
  requestAnimationFrame(frame);
}
layout();
loadLevel(level); markLevel();
requestAnimationFrame(frame);
}
