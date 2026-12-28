{
// ============================================================
//  GODS N GOATS, VERSION 2 ENGINE (Dec 28). One engine for every version 2 level; each god brings its own rules in god.js.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?" Hades is first; Pan, Dionysus, Athena, Hera and Circe follow.
//  Kelly (Dec 27): "we're just doing Persephone right now, and once we get that right, we'll skin all the others the same way."
//  This engine is Persephone version 2's game.js (persephone/, branch persephone-v2-tilt, commit 6055232) with everything
//  that was Persephone's own (the Siren, Persephone, summer and winter) moved out into a god module. Persephone's own level
//  is not changed and still runs its own game.js.
//  Shared here, as Kelly set them for version 2:
//   - the long, thin maze you walk out through and back to the pen; the view looks down and slides with you ("make it look
//     down on the maze for now"); the bar along the top;
//   - shrines poof goats into the pen ("leave them poofing into the pen at a shrine for now");
//   - a long herd drops goats ("I kind of like that they drop off."): followGap 0.72, loseTrail 3.4, as they were;
//   - the thumb stick first on a phone, tilt in the Menu, the TV's drone tilt, the hooks for the iPhone TV app (window.GNG);
//   - speech word by word on the wall rows ("Sentences arrive word by word."), with faces, colors and browser-made sounds;
//   - one stop, the first time you meet the level's threat; a clock that cycles between two halves; the end card.
//  A level folder holds index.html, assets.js, levels.js and god.js, and loads ../nav.js, ../terrain/terrain.js and this file.
//
//  THE GOD MODULE (window.GOD, in the level's god.js). Every hook is optional unless marked.
//    letters        extra map letters and the tile kind each one is, e.g. { L: "lava", E: "floor" }
//    pushPlain      map letters a pushable wall may cover (the plain maze ones are already in)
//    phases(L)      REQUIRED: the two halves of the clock, [{ id, label, secs, bar, pill, flash }] (ASSETS has a set per id)
//    parse(c,x,y)   called for every map square (to place the god and the threat)
//    init(E)        after the map is read; E is the engine (below)
//    kindOf(tile)   the terrain kind a tile is right now (terrain.js decides who it blocks and how fast it is)
//    phaseStart(id) a half has begun;   phaseEnd(id) its clock ran out: return true if a scene starts (call E.nextPhase() at its end)
//    scene()        true while a scene holds the game still;  stepScene(dt);  focus() where the view looks meanwhile;  barNow()
//    step(dt)       every frame of play, after the shepherd and the shrines, before the goats
//    goat(g,dt,t)   return true if the god moved this goat itself this frame (lured, carried and so on)
//    calm()         true while goats can't be scared;  onFright(g) a goat fainted from a fright
//    shrineTakes(g) optional: false keeps a goat from being sent home by a shrine (Hera: gold goats only); default every goat
//    meet()         the one stop: return { first, at, rule } the first time you meet the threat
//    drawTiles(), drawables() [{ y, d }], drawOver(), goatArt(g, key) a sprite name in place of the plain goat's
//    pushBodies(), pushMaybeOpen(i), pushFloorOK(i), mapChanged()
//    open           the opening: { lines: [[start, id, end]], at(id, goats), food(), drawFood(f, t), scent }; god() the god
//                   open.noFaint: true and no goat faints at the bang (Hera's Boer goats bolt instead)
//    over()         optional: true ends the round early, with the card (Thanatos: three sorries, a tea break); default never
//    afterOpen(), endCard(o) { img, text };  sound(kind, AC, n) a voice the engine doesn't have (return true);  peek()
//    diagonalSkipsPush  a near-diagonal stick push (the app's 8-way pad) whose main way is a pushable wall goes the open
//                   way it leans instead (Dec 28, Pan). On for every version 2 god since Dec 28 (batch 1); false turns it off
//  THE ENGINE, E (window.GNGV2): L, grid, W, H, T, hero, goats, flock, time, state, phaseId, phaseT, and idx, tileAt, dist,
//    canHear, say, pop, popBig, puff, speak, kill, faint, art, sprite, drawFeet, drawFit, shadow, drawKit, homeAround,
//    pickStep, stroll, spotNear, distField, downhill, scatterSpot, nearestOpen, nextPhase, shake, heroBlocks, goatBlocks.
// ============================================================
// ---------- tuning (tile units, seconds) ----------
const TUNE = {
  accel: 16, maxSpeed: 3.0, runSpeed: 4.6, friction: 7, iceFriction: 0.9, heroR: 0.26, goatR: 0.22,
  rushFear: 32, assist: 6,
  thudSpeed: 3.7, thudFear: 48, thudRange: 3.2,
  followGap: 0.72, goatSpeed: 6.5, pickup: 1.0, loseTrail: 3.4,
  calmRate: 14, shrineRate: 90, faintTime: 3.0, seasonFaint: 3.5, startle: 26, startleRange: 1.3,
  lureSpeed: 3.4, eatRange: 0.55, chompRange: 1.5, grabRange: 0.8, grace: 1.5, scatterSpeed: 3.2,
  tiltMax: 22, tiltDead: 3,
  // the thumb stick (version 2, Current B). AI assumptions: a dead zone of 0.12, running at 0.9 of the way out or more
  // ("pushed to the edge"), the stick's reach about one tile (44 to 70 px)
  stickDead: 0.12, stickRun: 0.9
};

const GOD = window.GOD || {};
const cv = document.getElementById("game"), ctx = cv.getContext("2d");
const $ = id => document.getElementById(id);
const hud = { saved: $("saved"), total: $("total"), alive: $("alive"), msg: $("msg") };
const overlay = $("overlay"), ovTitle = $("ovTitle"), ovText = $("ovText"), ovRule = $("ovRule"), ovImg = $("ovImg"), ovIcons = $("ovIcons");

// ---------- art loading ----------
const IMG = {};
function load(src) {
  if (!src || IMG[src]) return;
  const im = new Image(); im.onload = () => { im.ok = true; }; im.src = src; IMG[src] = im;
}
for (const s in ASSETS) if (s !== "sprites") for (const k in ASSETS[s]) [].concat(ASSETS[s][k]).forEach(v => { if (typeof v === "string" && /\.(png|svg)$/.test(v)) load(v); });
for (const k in ASSETS.sprites) ASSETS.sprites[k].frames.forEach(load);
const SPEECH = window.SPEECH || { voices: {}, lines: {} };
for (const v of Object.values(SPEECH.voices)) for (const f of Object.values(v.faces || {})) load(f[0]);
const SHEP_FACE = GOD.shepFace || ["art/clean/shep-front.png", .25, 0, .5, .5];   // the shepherd's face on the bar (AI assumption: the top middle of his front pose)
load(SHEP_FACE[0]);
// pushable walls (Dec 25): one shared placeholder symbol for every realm (Kelly: "just make them all a unified symbol")
const PUSH_ART = TERRAIN.kitArt(TERRAIN.kit.push.art); load(PUSH_ART);
// a steady per-tile pick, so a tile keeps the same art every frame
const tileHash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
const art = src => { const im = IMG[src]; if (!im && src) load(src); return im && im.ok ? im : null; };
const sprite = (k, t = 0) => { const a = ASSETS.sprites[k]; if (!a) return null; const f = a.frames.length > 1 ? Math.floor(t * (a.fps || 6)) % a.frames.length : 0; return art(a.frames[f]); };

// ---------- state ----------
let level = 1, L, grid, W, H, T = 40, hero, goats, trail, flock, state = "ready";
let levelT = 0, puffs = [], phases = [], phase = 0, phaseT = 0, flipFx = 0, shake = 0, time = 0, popups = [], lastCause = "", heroTile = -1, ranOnce = false;
let usedShrines = new Set();   // version 2 (AI assumption): a shrine turns gold once used, and works again as often as you like
const keys = new Set();
const input = { kx: 0, ky: 0, tx: 0, ty: 0, sx: 0, sy: 0, ex: 0, ey: 0 };
const KIND = Object.assign({ "I": "wall", "#": "wall", ".": "floor", "m": "mud", "F": "fence", "S": "shrine", "P": "pen", "@": "floor", "g": "floor", "X": "wall" }, GOD.letters || {});   // maze kit (Dec 23): X obstacle, F fence, S shrine, m mud
let penBox = null;
const phaseId = () => phases[phase] ? phases[phase].id : "";
const A_ = () => ASSETS[phaseId()] || ASSETS[Object.keys(ASSETS).find(k => k !== "sprites")];

function box(ch) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// ---------- pushable walls (Dec 25): Kelly's rule, the shared mechanic in ../terrain/terrain.js ----------
// AI assumption: tiles the shepherd must keep reaching are every map letter that isn't plain maze (the pen, shrines, fences,
// the god's and creatures' own spots, water and so on) plus every goat still to save.
let PUSHW = null;
const PUSH_PLAIN = "#.I@gmqsXTBp" + (GOD.pushPlain || "");
function makePush() {
  const keyStatic = [];
  L.map.forEach((row, y) => [...row].forEach((c, x) => { if (!PUSH_PLAIN.includes(c)) keyStatic.push(y * W + x); }));
  const live = () => goats.filter(g => g.st !== "dead" && g.st !== "saved");
  PUSHW = TERRAIN.pushWalls({ W, H, grid: () => grid, heroR: TUNE.heroR, hero: () => hero,
    bodies: () => [{ x: hero.x, y: hero.y, r: TUNE.heroR }, ...live().map(g => ({ x: g.x, y: g.y, r: TUNE.goatR })), ...(GOD.pushBodies ? GOD.pushBodies() : [])],
    heroPass: i => !heroBlocks(grid[i]), goatPass: i => !goatBlocks(grid[i]),
    maybeOpen: i => !!(GOD.pushMaybeOpen && GOD.pushMaybeOpen(i)),
    dynGroup: i => (GOD.pushMaybeOpen && GOD.pushMaybeOpen(i)) ? grid[i] : null,
    floorOK: i => GOD.pushFloorOK ? GOD.pushFloorOK(i) : ["floor", "mud"].includes(grid[i]),
    goatTiles: () => live().map(g => idx(g.x, g.y)),
    homes: () => { const o = []; for (let i = 0; i < W * H; i++) if (grid[i] === "pen" || grid[i] === "shrine") o.push(i); return o; },
    keys: () => keyStatic, say, pop, moved: () => { if (GOD.mapChanged) GOD.mapChanged(); } });
  L.map.forEach((row, y) => [...row].forEach((c, x) => { if (c === "I") PUSHW.add(y * W + x, "floor"); }));
}
function loadLevel(i) {
  L = LEVELS[i];
  H = L.map.length; W = L.map[0].length;
  grid = []; goats = []; trail = []; flock = []; popups = []; puffs = [];
  L.map.forEach((row, y) => [...row].forEach((c, x) => {
    grid[y * W + x] = KIND[c] || "floor";
    if (c === "@") hero = { x: x + .5, y: y + .5, vx: 0, vy: 0, face: 1, walk: 0, lift: 0 };
    if (c === "g") goats.push({ x: x + .5, y: y + .5, fear: 0, st: "idle", t: 0, face: Math.random() < .5 ? -1 : 1, grace: 0, stuck: 0, id: goats.length });
    if (GOD.parse) GOD.parse(c, x, y);
  }));
  penBox = box("P"); makePush();
  for (const p of phases) document.body.classList.remove("ph-" + p.id);
  phases = GOD.phases(L); phase = 0; phaseT = phases[0].secs; levelT = L.time; flipFx = 0; heroTile = -1; usedShrines = new Set(); ranOnce = false;
  document.body.classList.add("ph-" + phaseId());
  if (GOD.init) GOD.init(E);
  $("levelName").textContent = `${L.name} · ${L.difficulty}`;
  resize(); updateHud();
}

const tileAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? "wall" : grid[(y | 0) * W + (x | 0)];
const idx = (x, y) => (y | 0) * W + (x | 0);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const safeTile = t => t === "pen" || t === "shrine";
// shared terrain pack (../terrain/terrain.js): each tile is a lane with a speed, or an obstacle that blocks
const kindOf = t => GOD.kindOf ? GOD.kindOf(t) : t;
const groundPace = o => TERRAIN.pace(kindOf(tileAt(o.x, o.y)), o === hero ? "hero" : "herd");
const heroBlocks = t => TERRAIN.blocks(kindOf(t), "hero");
const goatBlocks = t => TERRAIN.blocks(kindOf(t), "herd");
// sound and sight stop at walls
function canHear(a, b) {
  const n = Math.ceil(dist(a, b) / .2);
  for (let i = 1; i < n; i++) if (tileAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n) === "wall") return false;
  return true;
}
// how far each tile is from someone, walking as a goat (a god redoes it when the map changes)
function distField(o) {
  const d = new Array(W * H).fill(1e9); if (!o) return d;
  const q = [idx(o.x, o.y)]; d[q[0]] = 0;
  while (q.length) {
    const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || goatBlocks(grid[n]) || d[n] <= d[c] + 1) continue;
      d[n] = d[c] + 1; q.push(n);
    }
  }
  return d;
}
// the next step downhill on a distance field, keeping to the middle of the path at corners
function downhill(g, field, to) {
  const c = idx(g.x, g.y), cx = c % W, cy = (c / W) | 0;
  if (field[c] <= 1) return to;
  let best = null, bd = field[c];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = (cy + dy) * W + cx + dx;
    if (field[n] < bd) { bd = field[n]; best = { x: cx + dx + .5, y: cy + dy + .5 }; }
  }
  if (best && (Math.abs(g.x - (cx + .5)) > .15 && best.y !== cy + .5 || Math.abs(g.y - (cy + .5)) > .15 && best.x !== cx + .5)) return { x: cx + .5, y: cy + .5 };
  return best || to;
}
const walks = t => t === "floor" || t === "mud";   // AI assumption: gods and creatures keep to paths (no water, fences, shrines or pen)
// the paths someone strolls: up to `range` steps from where they stand
function homeAround(w, range, ok = walks) {
  const home = new Set(), s0 = idx(w.x, w.y), d = { [s0]: 0 }, q = [s0]; home.add(s0);
  while (q.length) {
    const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    if (d[c] >= range) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = (cy + dy) * W + cx + dx;
      if (!(n in d) && ok(tileAt(cx + dx, cy + dy))) { d[n] = d[c] + 1; home.add(n); q.push(n); }
    }
  }
  return home;
}
// pick the next square for a stroller (o.tx, o.ty the square it is heading to; o.px, o.py the one it came from)
function pickStep(o, home, ok = walks) {
  const cx = o.tx, cy = o.ty, opts = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = cx + dx, ny = cy + dy;
    if (ok(tileAt(nx, ny)) && home.has(ny * W + nx) && !(nx === o.px && ny === o.py)) opts.push([nx, ny]);
  }
  const pick = opts.length ? opts[(Math.random() * opts.length) | 0] : (o.px >= 0 ? [o.px, o.py] : [cx, cy]);
  o.px = cx; o.py = cy; o.tx = pick[0]; o.ty = pick[1];
}
// walk a stroller toward its next square; true when it arrived
function stroll(o, speed, dt, home, ok = walks) {
  const gx = o.tx + .5, gy = o.ty + .5, dx = gx - o.x, dy = gy - o.y, d = Math.hypot(dx, dy), mv = speed * dt * groundPace(o);
  if (d <= mv) { o.x = gx; o.y = gy; pickStep(o, home, ok); return true; }
  o.x += dx / d * mv; o.y += dy / d * mv; return false;
}
// a path tile between lo and hi steps from someone (avoid: a spot to keep clear of, with its radius r)
function spotNear(o, lo, hi, avoid) {
  const s0 = idx(o.x, o.y), d = { [s0]: 0 }, q = [s0]; let best = null;
  while (q.length) {
    const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    if (d[c] >= lo && walks(grid[c]) && (!avoid || Math.hypot(cx + .5 - avoid.x, cy + .5 - avoid.y) > avoid.r)) { best = { x: cx, y: cy }; if (d[c] >= hi - 1) break; }
    if (d[c] >= hi) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (cy + dy) * W + cx + dx; if (!(n in d) && walks(tileAt(cx + dx, cy + dy))) { d[n] = d[c] + 1; q.push(n); } }
  }
  return best;
}
// a path tile a few steps away, for a goat to run to when something scares it off (Kelly: goats "scatter")
function scatterSpot(g) {
  const s0 = idx(g.x, g.y), d = { [s0]: 0 }, q = [s0], far = [];
  while (q.length) {
    const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    if (d[c] >= 3 && grid[c] === "floor") far.push(c);
    if (d[c] >= 5) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (cy + dy) * W + cx + dx; if (!(n in d) && !goatBlocks(tileAt(cx + dx, cy + dy))) { d[n] = d[c] + 1; q.push(n); } }
  }
  const c = far.length ? far[(Math.random() * far.length) | 0] : s0;
  return { x: c % W + .5, y: ((c / W) | 0) + .5 };
}
// the nearest square everyone may stand on (bad: tiles that are no good either)
function nearestOpen(o, bad) {
  let best = null, bd = 1e9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = grid[y * W + x]; if (heroBlocks(t) || goatBlocks(t) || (bad && bad(t)) || (PUSHW && PUSHW.has(y * W + x))) continue;
    const d = Math.hypot(x + .5 - o.x, y + .5 - o.y); if (d < bd) { bd = d; best = { x: x + .5, y: y + .5 }; }
  }
  return best;
}
function popBig(x, y, t) { popups.push({ x, y, t, life: 1.8, big: true }); }
function puff(x, y, n = 6, s = 1.2) { for (let k = 0; k < n; k++) puffs.push({ x, y, vx: Math.cos(k * 6.283 / n) * s, vy: Math.sin(k * 6.283 / n) * s - .8, life: .7 }); }

// ---------- input: keyboard ----------
// Arrow keys work as they do now on a computer (Current B: "Keyboard stays"). Shift runs. Enter or Space finishes a line.
const KEYMAP = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
addEventListener("keydown", e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  wakeSound();
  if (KEYMAP[k]) { keys.add(k); e.preventDefault(); }
  if (window.levelPaused) return;   // the Menu (nav.js) is open
  if (state === "open") { if (!e.repeat) { e.preventDefault(); skipOpen(); } return; }   // any key skips the opening
  if (stop) { if (!e.repeat) { e.preventDefault(); tapStop(); } return; }   // the stop: any key finishes the lines, then goes on
  if (state === "play" && (k === "Enter" || k === " ")) { e.preventDefault(); tapLine(); return; }
  if (state !== "play" && (k === "Enter" || k === " ")) { e.preventDefault(); go(level); }
  if (state !== "play" && "123".includes(k)) go(+k - 1);
  if (k === "r" && state === "play") start();
});
addEventListener("keyup", e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));

// ---------- how you steer on a phone (version 2, Current B) ----------
// Kelly: "On phone, do whatever's most natural based on the research." "The joystick's great."
// The design: a stick that appears under your thumb (touch anywhere on the left half; push to walk, push to the edge to run,
// let go to stop) is the first way to steer. The marble tilt stays in the Menu under "Steer: Thumb or Tilt"; the TV's drone
// tilt is the same Tilt with "Playing on a TV?" on. AI assumptions: the choice is kept on the phone (localStorage gngSteer);
// thumb is the default.
// Dec 28 (Kelly: "tilt on the TV doesn't work"): Tilt is kept only once the phone's tilt really arrives. Choosing it asks
// for motion from that tap (iPhone: DeviceOrientationEvent.requestPermission; on a claude.ai test page the page's own
// "motion" permission first, which reloads the page once allowed). If tilt can't come through, Steer stays on Thumb and
// one plain line by the choice says why. AI assumptions: those lines; a second and a half of no tilt counts as none.
const STEER_KEY = "gngSteer", ASK_KEY = "gngTiltAsk";
const steerMode = () => { try { return localStorage.getItem(STEER_KEY) === "tilt" ? "tilt" : "thumb"; } catch (_) { return window.GNG_STEER === "tilt" ? "tilt" : "thumb"; } };
function setSteer(m) {   // Thumb at once; Tilt only once tilt arrives (call it from a tap, so an iPhone can ask)
  if (m === "tilt") { chooseTilt("menu"); return; }
  keepSteer("thumb"); input.tx = input.ty = 0; tiltWhy = ""; zeroTilt(); steerNote(); syncSteerUI();
}
function keepSteer(m) { window.GNG_STEER = m; try { if (m === "tilt") localStorage.setItem(STEER_KEY, "tilt"); else localStorage.removeItem(STEER_KEY); } catch (_) { /* this page only */ } }
const store = (k, v) => { for (const s of ["sessionStorage", "localStorage"]) try { if (v) window[s].setItem(k, v); else window[s].removeItem(k); } catch (_) { /* not kept here */ } };
const stored = k => { for (const s of ["sessionStorage", "localStorage"]) try { const v = window[s].getItem(k); if (v) return v; } catch (_) { /* not kept here */ } return ""; };

// ---------- input: phone tilt (only when Steer is Tilt; works where the page is allowed motion, on HTTPS) ----------
let tiltBase = null, tiltSeen = false, tiltOn = false, tiltLast = 0, tiltWhy = "", tiltBusy = false;
const zeroTilt = () => { tiltBase = null; if (window.TERRAIN && TERRAIN.steer && TERRAIN.steer.zero) TERRAIN.steer.zero(); };   // "still" is how the phone is held next
addEventListener("levelresume", () => { zeroTilt(); });   // hold the phone comfortably again after the Menu
const tiltLive = () => tiltSeen && Date.now() - tiltLast < 3000;   // tilt readings are arriving now
function onTilt(e) {
  if (e.beta == null || e.gamma == null) { input.tx = input.ty = 0; return; }   // a computer sends one empty reading
  tiltSeen = true; tiltLast = Date.now();
  if (steerMode() !== "tilt") { input.tx = input.ty = 0; return; }
  if (window.TERRAIN && TERRAIN.steer && TERRAIN.steer.tilt) { [input.tx, input.ty] = TERRAIN.steer.tilt(e.beta, e.gamma, rot, TUNE); return; }   // Dec 27: kept steady when the screen turns (terrain.js)
  let b = e.beta, g = e.gamma;
  const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  if (ang === 90) [b, g] = [-g, b]; else if (ang === -90 || ang === 270) [b, g] = [g, -b];
  if (rot) [b, g] = [-g, b];
  if (!tiltBase) tiltBase = { b, g };
  const f = v => { const a = Math.abs(v) < TUNE.tiltDead ? 0 : v - Math.sign(v) * TUNE.tiltDead; return Math.max(-1, Math.min(1, a / TUNE.tiltMax)); };
  input.tx = f(g - tiltBase.g); input.ty = f(b - tiltBase.b);
}

// The claude.ai test page: motion is the page's "motion" capability. Its permissions namespace answers state("motion")
// ("granted", "unavailable" inside the Claude apps, or not asked yet) and request(["motion"]) (asks once; allowing reloads
// the page). The self-hosted game (Cloudflare) has no window.claude: there the browser's own ask is the only one.
const onClaude = !!(window.claude && typeof window.claude.use === "function");
let PERMS = null, platMotion = onClaude ? "unknown" : "none";
function readPlat() {
  if (!PERMS || typeof PERMS.state !== "function") return;
  try { const s = PERMS.state("motion"), put = v => { if (typeof v === "string") { platMotion = v; steerNote(); syncSteerUI(); } };
    if (s && typeof s.then === "function") s.then(put, () => {}); else put(s); } catch (_) { /* keep what we knew */ }
}
if (onClaude) try { Promise.resolve(window.claude.use("permissions")).then(p => { PERMS = p || null; if (!PERMS) platMotion = "none"; if (tiltWhy === "wait") tiltWhy = ""; readPlat(); afterReload(); syncSteerUI(); }, () => { platMotion = "none"; if (tiltWhy === "wait") tiltWhy = ""; syncSteerUI(); }); } catch (_) { platMotion = "none"; }

// the plain lines (AI assumption wording)
const WHY = {
  app: "Tilt needs Safari. Open this game in Safari to steer by tilting. Your thumb controls still steer.",
  denied: "Tilt wasn't allowed, so your thumb controls still steer. To ask again, reload this game (or close and reopen Safari) and pick Tilt.",
  blocked: "Motion is blocked for this game. Allow motion in its Permissions menu on claude.ai, then pick Tilt again.",
  silent: "No tilt is coming through in this browser, so your thumb controls still steer. Tilt needs Safari on an iPhone.",
  again: "Motion is allowed. Pick Tilt once more to turn it on.",
  play: "Motion is allowed. Tilt turns on when you tap a map to start.",
  asking: "Asking this phone for tilt…",
  wait: "Still checking this phone for tilt. Pick Tilt again in a moment.",
  tvThumb: "On a TV, your thumb controls are still steering. To fly by tilting, pick Tilt above."
};
function failTilt(why) {
  tiltBusy = false; keepSteer("thumb"); input.tx = input.ty = 0;
  tiltWhy = onClaude && (why === "silent" || why === "denied") && platMotion !== "granted" ? "app" : why;
  steerNote(); syncSteerUI();
}
// Ask the phone for tilt and wait for a reading. Call it straight from a tap: an iPhone only asks inside one.
function askDevice(done) {
  const hasEv = "DeviceOrientationEvent" in window;
  if (!hasEv) return done("silent");
  let p = null;
  try {
    const Ev = typeof DeviceOrientationEvent.requestPermission === "function" ? DeviceOrientationEvent
      : window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === "function" ? DeviceMotionEvent : null;
    if (Ev) p = Ev.requestPermission();
  } catch (_) { return done("silent"); }
  const listen = () => {
    if (!tiltOn) { addEventListener("deviceorientation", onTilt); tiltOn = true; }
    if (tiltLive()) return done("ok");
    const t0 = Date.now(), look = () => { if (tiltLive()) done("ok"); else if (Date.now() - t0 > 1500) done("silent"); else setTimeout(look, 100); };
    setTimeout(look, 100);
  };
  if (p && typeof p.then === "function") p.then(r => r === "granted" ? listen() : done("denied"), () => done("silent"));   // rejects inside the Claude app
  else listen();
}
function tiltDone(r) {
  if (r === "ok") { tiltBusy = false; tiltWhy = ""; store(ASK_KEY, ""); keepSteer("tilt"); zeroTilt(); steerNote(); syncSteerUI(); }
  else failTilt(r);
}
// from a tap on Tilt (or on "Playing on a TV?")
function chooseTilt(from) {
  if (tiltBusy) return;
  if (tiltLive()) { tiltDone("ok"); return; }
  if (platMotion === "unavailable") { failTilt("app"); return; }
  if (platMotion === "denied") { failTilt("blocked"); return; }
  if (platMotion === "unknown") { tiltWhy = "wait"; keepSteer("thumb"); syncSteerUI(); return; }   // claude.ai has not said yet
  if (onClaude && PERMS && platMotion !== "granted" && typeof PERMS.request === "function") {
    tiltBusy = true; tiltWhy = "asking"; steerNote(); syncSteerUI();
    store(ASK_KEY, from || "menu");   // if allowing reloads the page, the next tap on a map turns tilt on
    let r;
    try { r = PERMS.request(["motion"]); } catch (_) { store(ASK_KEY, ""); failTilt("app"); return; }
    Promise.resolve(r).then(() => { tiltBusy = false; readPlat();
      setTimeout(() => { if (platMotion === "granted") { tiltWhy = "again"; steerNote(); syncSteerUI(); } else { store(ASK_KEY, ""); failTilt(platMotion === "unavailable" ? "app" : "blocked"); } }, 150);
    }, () => { store(ASK_KEY, ""); failTilt("blocked"); });
    return;
  }
  tiltBusy = true; tiltWhy = "asking"; syncSteerUI();
  askDevice(tiltDone);
}
// back from the claude.ai ask (the page reloaded): on a phone that needs a tap to ask, the tap on a map does it
function afterReload() {
  if (!stored(ASK_KEY)) return;
  if (platMotion === "granted") { tiltWhy = "play"; steerNote(); syncSteerUI(); }
  else if (platMotion !== "unknown") { store(ASK_KEY, ""); tiltWhy = platMotion === "unavailable" ? "app" : platMotion === "denied" ? "blocked" : ""; syncSteerUI(); }
}
// a tap on a map: Tilt (kept from before, or just allowed) starts here
function tiltOnPlay() {
  const want = steerMode() === "tilt" || (stored(ASK_KEY) && platMotion === "granted");
  if (!want || tiltBusy) return;
  if (tiltLive()) { tiltDone("ok"); return; }
  if (platMotion === "unavailable") { failTilt("app"); return; }
  tiltBusy = true; askDevice(tiltDone);
}

function toLocal(x, y) {   // a screen point to canvas pixels (the canvas turns a quarter turn on an upright phone)
  const r = cv.getBoundingClientRect(), sx = x - (r.left + r.width / 2), sy = y - (r.top + r.height / 2);
  const [lx, ly] = rot ? [sy, -sx] : [sx, sy];
  return { x: lx + VW / 2, y: ly + (BH + VH) / 2 };
}

// ---------- input: the thumb stick ----------
// Touch anywhere on the left half of the maze and a stick shows up right there. Push to walk that way; past the dashed ring
// (the edge) the ring turns gold and you run. Let go and it's gone. A touch on the right half finishes the line being spoken.
// ?stick=off (or GNG.showStick(false)) hides it, for an app that brings its own stick.
let stick = null, stickShown = !(typeof location === "object" && /[?&]stick=off\b/.test(location.search)), extStick = false;
const stickR = () => Math.max(44, Math.min(70, T * 1.1));
cv.addEventListener("pointerdown", e => {
  wakeSound();
  if (window.levelPaused) return;
  if (state === "open") { skipOpen(); e.stopImmediatePropagation(); return; }   // a tap skips the opening
  if (stop) { tapStop(); e.stopImmediatePropagation(); return; }   // the stop: a tap finishes the lines, then goes on
});
cv.addEventListener("pointerdown", e => {
  if (state !== "play") return;
  const p = toLocal(e.clientX, e.clientY);
  if (e.pointerType === "mouse" || !stickShown || p.x > VW / 2 || p.y < BH) { tapLine(); return; }   // right half, or a mouse: finish the line
  stick = { id: e.pointerId, x: p.x, y: p.y, cx: p.x, cy: p.y };
  input.sx = input.sy = 0;
  try { cv.setPointerCapture(e.pointerId); } catch (_) { /* a made-up pointer in a test */ }
});
cv.addEventListener("pointermove", e => {
  if (!stick || e.pointerId !== stick.id) return;
  const p = toLocal(e.clientX, e.clientY); stick.cx = p.x; stick.cy = p.y;
  const dx = stick.cx - stick.x, dy = stick.cy - stick.y, r = stickR(), m = Math.hypot(dx, dy);
  const k = m > r ? r / m : 1;
  input.sx = dx * k / r; input.sy = dy * k / r;
});
const endStick = e => { if (stick && e.pointerId === stick.id) { stick = null; input.sx = input.sy = 0; } };
cv.addEventListener("pointerup", endStick); cv.addEventListener("pointercancel", endStick);

// The stick lines up with the paths (Current B: "Push roughly left and you walk straight left. Near a corner, the stick picks
// the open path, so you don't scrape along hedges."). Pushing into a pushable wall keeps pushing ("There's no extra button").
// AI assumption: the larger of across and down is the way you go; if that way is a wall and the other way you lean (by more
// than about 15 degrees) is open, you go that way instead.
function lineUp(x, y) {
  const m = Math.min(1, Math.hypot(x, y)); if (m < TUNE.stickDead) return [0, 0, 0];
  const horiz = Math.abs(x) >= Math.abs(y), main = horiz ? [Math.sign(x), 0] : [0, Math.sign(y)], other = horiz ? [0, Math.sign(y)] : [Math.sign(x), 0];
  const lean = (horiz ? Math.abs(y) : Math.abs(x)) / (Math.hypot(x, y) || 1);
  const ahead = d => { const i = idx(Math.floor(hero.x) + .5 + d[0], Math.floor(hero.y) + .5 + d[1]); return { open: !heroBlocks(tileAt(Math.floor(hero.x) + .5 + d[0], Math.floor(hero.y) + .5 + d[1])), push: PUSHW && PUSHW.has(i) }; };
  const a = ahead(main);
  // Dec 28, Pan (GOD.diagonalSkipsPush, on unless a god sets it false): a near-diagonal push (lean 0.6 or more, as the app's 8-way pad sends) whose
  // main way is a pushable wall takes the open way it leans instead, so a diagonal at a corner never wedges you on a wall that
  // can't slide. A straight push still pushes.
  if (!a.open && a.push && GOD.diagonalSkipsPush !== false && lean >= .6 && (other[0] || other[1]) && ahead(other).open) return [other[0] * m, other[1] * m, m];
  if (a.open || a.push) return [main[0] * m, main[1] * m, m];
  if (lean > .26 && (other[0] || other[1]) && ahead(other).open) return [other[0] * m, other[1] * m, m];
  return [main[0] * m, main[1] * m, m];
}

let shiftDown = false;
addEventListener("keydown", e => { shiftDown = e.shiftKey; }); addEventListener("keyup", e => { shiftDown = e.shiftKey; });
function moveInput() {
  let x = 0, y = 0;
  for (const k of keys) { x += KEYMAP[k][0]; y += KEYMAP[k][1]; }
  let run = shiftDown, push = 0;
  const sx = extStick ? input.ex : input.sx, sy = extStick ? input.ey : input.sy;
  if (stick || extStick) { const [lx, ly, m] = lineUp(sx, sy); x += lx; y += ly; push = m; }
  const tiltOnNow = steerMode() === "tilt" && tiltSeen && !keys.size && !stick && !extStick;
  if (tiltOnNow) { x += input.tx; y += input.ty; }
  if (push >= TUNE.stickRun) run = true;
  if (tiltOnNow && Math.hypot(input.tx, input.ty) > .96) run = true;
  const m = Math.hypot(x, y);
  return m > 1 ? [x / m, y / m, run, tiltOnNow] : [x, y, run, tiltOnNow];
}

// ---------- hooks for the iPhone TV app (documented in the level's levels.js and README) ----------
const GNG = window.GNG = {
  setStick(dx, dy) { dx = +dx || 0; dy = +dy || 0; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } input.ex = dx; input.ey = dy; extStick = true; },
  releaseStick() { input.ex = input.ey = 0; extStick = false; },
  showStick(on) { stickShown = on !== false; if (!stickShown) { stick = null; input.sx = input.sy = 0; } },
  tap() { if (state === "open") skipOpen(); else if (stop) tapStop(); else if (state === "play") tapLine(); },
  get state() { return state; },
  get stickShown() { return stickShown; }
};
addEventListener("message", e => {
  const d = e && e.data; if (!d || typeof d !== "object" || typeof d.type !== "string") return;
  if (d.type === "gng-stick") GNG.setStick(d.dx, d.dy);
  else if (d.type === "gng-stick-release") GNG.releaseStick();
  else if (d.type === "gng-show-stick") GNG.showStick(d.on);
  else if (d.type === "gng-tap") GNG.tap();
});

// ---------- the Steer choice in the Menu (nav.js builds the Menu; this adds Thumb or Tilt to it on touch screens) ----------
// Dec 28: one plain line under the choice says why Tilt isn't on (needs Safari, wasn't allowed, nothing coming through),
// and turning on "Playing on a TV?" also picks Tilt, asking for it from that same tap. AI assumption: TV on means "fly by
// tilting" (the TV's drone steering is tilt); if tilt can't come, the thumb stick keeps steering and the line says so.
const steerUI = [];
let steerWhy = null;
function syncSteerUI() {
  const m = steerMode();
  for (const r of steerUI) { r.checked = r.value === m; if (r.value === "tilt") { r.disabled = platMotion === "unavailable"; r.parentNode.classList.toggle("off", r.disabled); } }
  if (!steerWhy) return;
  const tvOn = window.TERRAIN && TERRAIN.steer && TERRAIN.steer.tv ? TERRAIN.steer.tv() : false;
  const text = tiltWhy ? WHY[tiltWhy] || "" : platMotion === "unavailable" ? WHY.app : tvOn && m === "thumb" ? WHY.tvThumb : "";
  steerWhy.textContent = text; steerWhy.hidden = !text;
}
(function addSteerChoice() {
  const nav = document.getElementById("nav"); if (!nav || !matchMedia("(pointer: coarse)").matches) return;
  const st = document.createElement("style");
  st.textContent = `#nav .steer{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 10px;padding:6px 12px;border:2px solid #0b0805;border-radius:14px;background:#fbf6e6;color:#1d1b18;font:700 15px/1.3 Inter,system-ui,sans-serif}
#nav .steer label{display:flex;align-items:center;gap:6px;min-height:40px;cursor:pointer}#nav .steer input{width:22px;height:22px;margin:0;accent-color:#2c5424}
#nav .steer label.off{opacity:.45;cursor:default}
#nav .steer small{flex-basis:100%;font-weight:500;font-size:13px;color:#4a4036}
#nav .steer .why{flex-basis:100%;margin:0;padding:6px 10px;border-radius:10px;background:#f2e3a6;color:#1d1b18;font:600 14px/1.35 Inter,system-ui,sans-serif}
#nav .steer .why[hidden]{display:none}`;
  document.head.append(st);
  const f = document.createElement("div"); f.className = "steer"; f.setAttribute("role", "radiogroup"); f.setAttribute("aria-label", "Steer");
  const t = document.createElement("span"); t.textContent = "Steer:"; f.append(t);
  for (const [v, name] of [["thumb", "Thumb controls"], ["tilt", "Tilt"]]) {
    const l = document.createElement("label"), i = document.createElement("input"); i.type = "radio"; i.name = "gngsteer"; i.value = v;
    // click, not change: a second tap on Tilt (after "Pick Tilt once more") must ask again
    i.addEventListener("click", () => setSteer(v)); l.append(i, document.createTextNode(name)); f.append(l); steerUI.push(i);
  }
  const s = document.createElement("small"); s.textContent = "Thumb controls: pick arrows or a joystick, on the left or the right, below. Tilt: tilt the phone to roll the shepherd (on a TV, turn on Playing on a TV)."; f.append(s);
  steerWhy = document.createElement("p"); steerWhy.className = "why"; steerWhy.setAttribute("role", "status"); steerWhy.hidden = true; f.append(steerWhy);
  const tv = nav.querySelector(".tvmode"), top = nav.querySelector(".top");
  if (tv) tv.before(f); else if (top) top.after(f); else nav.prepend(f);
  // "Playing on a TV?" turned on: fly by tilting, asked from this same tap
  const box = tv && tv.querySelector("input");
  if (box) box.addEventListener("change", () => { if (box.checked && steerMode() !== "tilt") chooseTilt("tv"); else { if (!box.checked && tiltWhy === "tvThumb") tiltWhy = ""; syncSteerUI(); } });
  addEventListener("gngtv", () => { steerNote(); syncSteerUI(); });
  const open = document.getElementById("navOpen"); if (open) open.addEventListener("click", () => { readPlat(); syncSteerUI(); });
  syncSteerUI();
})();
function steerNote() {
  const n = $("controlsNote"); if (!n) return;
  const tilt = steerMode() === "tilt" && isPhone();
  n.textContent = tilt && tiltLive() ? (TERRAIN.steer ? TERRAIN.steer.how() : "Tilt phone to steer.")
    : tilt ? "Tilt is picked. It turns on when you tap a map to start; if no tilt comes through, your thumb controls steer."
    : isPhone() ? "The arrows or the joystick walk. Hold Run to hurry: running scares the goats. Change your controls in the Menu."
    : "Arrow keys or WASD to move, Shift to run. R restarts.";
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
  document.body.classList.toggle("rot", rot);
  document.body.classList.toggle("phone", isPhone());
  document.body.classList.toggle("playing", state === "open" || state === "play");   // version 2: on a phone the maze fills the screen
  placeMenu();
  if (was !== rot) tiltBase = null;   // the old reader only; TERRAIN.steer keeps "still" across a turn
  if (rot && !was && window.scrollTo) scrollTo(0, 0);   // the sideways game starts at the top of the page
  if (L) resize();
}
// version 2: while you play, the Menu button sits at the right end of the bar along the top of the maze (Current C);
// on the level's card it stays in the page header
function placeMenu() {
  const b = $("navOpen"), st = $("stage"); if (!b || !st) return;
  const inPlay = state === "open" || state === "play";
  if (inPlay && b.parentNode !== st) { st.append(b); b.classList.add("inbar"); }
  if (!inPlay && b.parentNode === st) { const h = document.querySelector("header"); if (h) h.append(b); b.classList.remove("inbar"); b.style.cssText = ""; }
}
function lockLandscape() {
  if (!isPhone()) return;
  const el = document.documentElement;
  try {
    const go = el.requestFullscreen ? el.requestFullscreen({ navigationUI: "hide" }) : null;
    if (go && go.then) go.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape")).catch(() => {});
  } catch (_) { /* not allowed here; the sideways layout covers it */ }
}
// Dec 26: back to an upright page (end of level): stop holding the screen sideways, show the card from its top
function unturn() {
  try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (_) { /* not locked */ }
  try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (_) { /* a full-screen page does not scroll in Chromium; Play goes full screen again */ }
  overlay.scrollTop = 0; layout(); if (window.scrollTo) scrollTo(0, 0);
}
addEventListener("orientationchange", () => setTimeout(layout, 150));
if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", layout);

// ---------- sounds: one per word, made in the browser (no sound files) ----------
// Persephone's set (Current D): "harp" a plucked harp note, "sung" a low held sung note, "bleat" a tiny bleat; the
// storyteller has no sound. A god adds its own voices with GOD.sound(kind, AC, n). AI assumption: the notes, pitches and
// loudness. Sound starts after the first tap or key (browsers need one).
let AC = null;
function wakeSound() {
  try { if (!AC && (window.AudioContext || window.webkitAudioContext)) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC && AC.state === "suspended") AC.resume(); } catch (_) { AC = null; }
}
function voiceNote(kind, n) {
  if (!AC || AC.state !== "running" || !kind) return;
  try {
    if (GOD.sound && GOD.sound(kind, AC, n)) return;
    const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
    if (kind === "harp") {   // a plucked string: bright, quick to fade, a pentatonic step per word
      const f = [523, 587, 659, 784, 880][n % 5]; o.type = "triangle"; o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.16, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + .32); o.start(t0); o.stop(t0 + .34);
    } else if (kind === "sung") {   // a low held note with a little vibrato, two notes taking turns
      const f = n % 2 ? 196 : 220, lfo = AC.createOscillator(), lg = AC.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f, t0);
      lfo.frequency.value = 5.5; lg.gain.value = 4; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t0); lfo.stop(t0 + .42);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.14, t0 + .08); g.gain.setValueAtTime(.14, t0 + .28); g.gain.exponentialRampToValueAtTime(.0001, t0 + .4); o.start(t0); o.stop(t0 + .42);
    } else if (kind === "bleat") {   // a tiny bleat: a short buzzy wobble
      o.type = "sawtooth"; o.frequency.setValueAtTime(420 + (n % 3) * 40, t0); o.frequency.linearRampToValueAtTime(360, t0 + .09);
      const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 28; lg.gain.value = .06; lfo.connect(lg); lg.connect(g.gain); lfo.start(t0); lfo.stop(t0 + .11);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.07, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + .1); o.start(t0); o.stop(t0 + .11);
    } else { o.disconnect(); g.disconnect(); }
  } catch (_) { /* no sound */ }
}

// ---------- speech (version 2, Current D): word by word, on the wall rows, one voice at a time ----------
// The lines, faces, colors, paces and sounds live in SPEECH (levels.js). Kelly: "Sentences arrive word by word."
// AI assumptions: a line stays up long enough to read twice (1.6 s plus 0.35 s a word, 2.4 to 4.5 s) and then shuts by itself;
// a line waiting behind another is dropped if it waited more than 3 s (it was about a moment that has passed); a tap while
// words are still arriving shows the rest at once, a tap on a whole line closes it. A voice's pace may be a function of the
// half of the clock (Hades is slow alone and quick with Persephone).
let talk = null, talkQ = [], heard = new Set();
function makeLine(id, at) {
  const L0 = SPEECH.lines[id]; if (!L0) return null;
  const v = SPEECH.voices[L0.who] || {}, p = (typeof v.pace === "function" ? v.pace(phaseId()) : v.pace) || { word: .2, gap: .6 }, rows = L0.text.map(r => r.split(" "));
  const times = []; let t = 0, n = 0;
  rows.forEach((ws, r) => { if (r) t += p.gap || .6; ws.forEach((w, i) => {
    if (n) t += (p.think && n === 1) ? p.think : (p.word || .2);
    times.push(t); n++; }); });
  const words = n, done = t, hold = Math.max(2.4, Math.min(4.5, 1.6 + words * .35));
  return { id, who: L0.who, v, face: v.faces && (v.faces[L0.face] || Object.values(v.faces)[0]), rows, times, t: 0, done, life: done + hold, at, sounded: 0, close: null, waited: 0 };
}
function speak(id, at) {   // once a game; waits its turn behind the line being spoken
  if (heard.has(id) || !SPEECH.lines[id]) return; heard.add(id);
  const s = makeLine(id, at); if (!s) return;
  if (!talk) talk = s; else talkQ.push(s);
}
function speakNow(id, at, closeAt) {   // the opening: this line takes over at once (the one before it is done by then)
  heard.add(id); const s = makeLine(id, at); if (!s) return; if (closeAt) s.life = closeAt; talk = s; talkQ = [];
}
function stepTalk(dt) {
  for (const q of talkQ) q.waited += dt;
  talkQ = talkQ.filter(q => q.waited < 3 || q.who === "storyteller");
  if (!talk) { if (talkQ.length) talk = talkQ.shift(); else return; }
  talk.t += dt;
  while (talk.sounded < talk.times.length && talk.t >= talk.times[talk.sounded]) { voiceNote(talk.v.sound, talk.sounded); talk.sounded++; }
  if (talk.t >= talk.life + .25) talk = talkQ.length ? talkQ.shift() : null;
}
function tapLine() {   // a tap finishes the line (it isn't needed: lines leave by themselves)
  if (!talk) return false;
  if (talk.t < talk.done) { talk.t = talk.done; talk.sounded = talk.times.length; }
  else talk.life = Math.min(talk.life, talk.t);
  return true;
}

// ---------- the one stop: the first time you meet the level's threat (Current C screen 10, Current D) ----------
// The threat speaks first, then the rule in one line from the storyteller, with Keep going. The game, the clock and the
// halves wait. GOD.meet() says when. A tap while words are still arriving shows them all; once the rule and Keep going are
// showing, one tap goes on.
let stop = null, stopShown = 0;
function checkStop() {
  if (!GOD.meet || (GOD.scene && GOD.scene())) return;
  const m = GOD.meet(); if (!m) return;
  heard.add(m.first); heard.add(m.rule); stopShown++;
  if (HEADLESS) return;   // the test autopilot has nobody to tap
  talk = null; talkQ = [];
  stop = { t: 0, first: makeLine(m.first, m.at), rule: makeLine(m.rule, null), ruleAt: 0 };
  stop.ruleAt = stop.first.done + .6;
}
function stepStop(dt) {
  const s = stop; s.t += dt;
  for (const [ln, t0] of [[s.first, 0], [s.rule, s.ruleAt]]) {
    ln.t = Math.max(0, s.t - t0);
    while (ln.sounded < ln.times.length && ln.t >= ln.times[ln.sounded]) { if (s.t >= t0) voiceNote(ln.v.sound, ln.sounded); ln.sounded++; }
  }
}
const stopReady = () => stop && stop.t >= stop.ruleAt + stop.rule.done;
function tapStop() {
  if (!stop) return false;
  if (!stopReady()) { stop.t = Math.max(stop.t, stop.ruleAt + stop.rule.done); stop.first.sounded = stop.first.times.length; stop.rule.sounded = stop.rule.times.length; stop.goT = stop.t; return true; }
  if (stop.goT != null && stop.t - stop.goT < .3) return true;   // the same tap doesn't also go on
  stop = null; zeroTilt(); return true;
}
// ---------- start / end ----------
function start(withIntro) {
  loadLevel(level); overlay.hidden = true; $("ovGoal").hidden = false; $("nextGod").hidden = true;
  stop = null; talk = null; talkQ = []; heard = new Set(); opn = null;
  if (withIntro) { beginOpen(); layout(); zeroTilt(); return; }
  state = "play"; layout(); zeroTilt(); speak("goal", null);
}
// ---------- the opening (version 2, Current C screens 1 to 4): you watch, words arrive word by word, a tap skips ----------
// 1 the pen is shut: the storyteller says Kelly's premise. 2 somebody smells something: a goat. 3 the gate loses: they shove
// out and bolt down the maze; one faints at the bang; the storyteller says what these goats are. 4 the view runs ahead:
// it follows the goats, meets the god, then slides back to you. The four lines are the level's (GOD.open.lines).
// Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something." The
// goats start it, not the god. AI assumptions: the timings (about 15 s), which goat faints at the bang (the one nearest the
// gate) and for how long (1.6 s).
const HEADLESS = typeof process === "object" && !!(process && process.versions && process.versions.node);
const OPEN = {
  len: 15.2, scent: [3.2, 6.6], press: [4.3, 6.4], gate: [6.4, 6.9], bolt: [6.7, 10.2], faintFor: 1.6,
  lines: (GOD.open && GOD.open.lines) || [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
  run: [6.6, 10.2], back: 13.9
};
let opn = null;
const godActor = () => GOD.god ? GOD.god() : null;
function beginOpen() {
  state = "open"; opn = { t: 0, gate: 0, food: null, said: 0 };
  const gx = penBox.x + penBox.w, n = goats.length;
  goats.forEach((g, i) => {
    g.home = { x: g.x, y: g.y };
    g.x = penBox.x + .35 + (i % 4) * .43; g.y = penBox.y + .5 + ((i / 4) | 0) * .5; g.face = 1;
    g.rest = { x: g.x, y: g.y }; g.press = { x: gx - .22 - (i % 4) * .17, y: g.y };   // where it shoves against the gate
    // the goat's way out: through the gate, then along goat paths to where it hides (BFS from its spot back to the pen)
    const s = idx(g.home.x, g.home.y), prev = new Map([[s, -1]]), q = [s]; let end = -1;
    for (let k = 0; k < q.length && end < 0; k++) { const c = q[k]; if (grid[c] === "pen") { end = c; break; }
      const cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy, m = ny * W + nx;
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && !prev.has(m) && !goatBlocks(grid[m])) { prev.set(m, c); q.push(m); } } }
    const pts = [{ x: g.press.x, y: g.press.y }];
    if (end >= 0) for (let c = end; c !== -1; c = prev.get(c)) if (grid[c] !== "pen") pts.push({ x: c % W + .5, y: ((c / W) | 0) + .5 });
    pts.push({ x: g.home.x, y: g.home.y });
    let len = 0; const cum = [0]; for (let k = 1; k < pts.length; k++) { len += dist(pts[k], pts[k - 1]); cum.push(len); }
    const d0 = OPEN.bolt[0] + i * Math.min(.14, 1.2 / n);
    g.bolt = { pts, cum, len, t0: d0, t1: OPEN.bolt[1] }; g.st = "penned";
  });
  // the goat nearest the gate faints at the bang, then gets up and runs after the others
  const first = goats.slice().sort((a, b) => b.press.x - a.press.x)[0];
  // GOD.open.noFaint (optional, Hera's Boer goats): nobody faints at the bang
  if (first && !(GOD.open && GOD.open.noFaint)) { first.bang = true; first.bolt.t0 = OPEN.gate[0] + OPEN.faintFor; first.bolt.t1 = Math.max(first.bolt.t1, first.bolt.t0 + 2.4); }
  opn.food = GOD.open && GOD.open.food ? GOD.open.food() : null;   // what the goats smell from the pen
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
  for (const [s, id, end] of OPEN.lines) if (at(s) || (s === 0 && t0 === 0)) speakNow(id, GOD.open && GOD.open.at ? GOD.open.at(id, goats) : null, end - s);
  if (at(OPEN.gate[0])) { shake = .25; pop(penBox.x + penBox.w, penBox.y + .6, "BANG!"); }   // the goats shove the gate open themselves
  const k = Math.max(0, Math.min(1, (t - OPEN.press[0]) / (OPEN.press[1] - OPEN.press[0]))), e = k * k * (3 - 2 * k);
  for (const g of goats) if (g.bolt) {
    if (g.bang && t >= OPEN.gate[0] && t < g.bolt.t0) { if (g.st !== "fainted") { g.st = "fainted"; g.t = OPEN.faintFor; g.tMax = OPEN.faintFor; pop(g.x, g.y, "faint!"); } g.t = g.bolt.t0 - t; continue; }
    if (t >= g.bolt.t0) { g.st = "bolt"; const p = boltAt(g, t); if (Math.abs(p.x - g.x) > .01) g.face = Math.sign(p.x - g.x); g.x = p.x; g.y = p.y; }
    else { const w = k > 0 && k < 1 ? Math.sin(t * 22 + g.rest.y * 7) * .03 : t >= OPEN.press[1] ? Math.sin(t * 30 + g.rest.y * 5) * .04 : 0;   // nosing toward the smell, then shoving
      g.x = g.rest.x + (g.press.x - g.rest.x) * e + w; g.y = g.rest.y; g.face = 1; }
  }
  if (talk) stepTalk(dt);
  if (t >= OPEN.len) endOpen();
}
function endOpen() {
  if (state !== "open") return;
  for (const g of goats) { if (g.home) { g.x = g.home.x; g.y = g.home.y; } g.st = "idle"; g.fear = 0; delete g.bolt; delete g.home; delete g.rest; delete g.press; delete g.bang; }
  if (GOD.afterOpen) GOD.afterOpen();
  opn = null; state = "play"; talk = null; talkQ = []; layout(); zeroTilt(); input.tx = input.ty = 0;   // hold the phone the way you like: that's "stand still"
  speak("goal", null);
}
function skipOpen() { if (state === "open") endOpen(); }
const clampView = (o) => { const cl = (v, view, world) => world <= view ? world / 2 : Math.max(view / 2, Math.min(world - view / 2, v)); const E = window.GNG_edge, wide = v => Math.max(VW / 2 - E.l, Math.min(W * T - VW / 2 + E.r, v));   // Dec 28, web: with thumb controls over the maze (v2/pad.js) the view may slide past its two ends
  return { x: E && W * T > VW ? wide(o.x * T) : cl(o.x * T, VW, W * T), y: cl(o.y * T, VH, H * T), z: 1 }; };
const openView = () => {
  const t = opn ? opn.t : 0, pen = { x: penBox.x + penBox.w * .5 + .5, y: penBox.y + penBox.h * .5 }, god = godActor();
  if (t < OPEN.run[0]) return clampView(pen);
  if (t < OPEN.run[1]) { const k = (t - OPEN.run[0]) / (OPEN.run[1] - OPEN.run[0]), e = k * k * (3 - 2 * k), to = god || hero; return clampView({ x: pen.x + (to.x - pen.x) * e, y: pen.y }); }
  if (t < OPEN.back && god) return clampView(god);
  return clampView(hero);
};
function drawFood() {   // what the goats smell, and its smell drifting from down the maze into the pen
  const f = opn.food, t = opn.t; if (!f) return;
  if (t >= OPEN.scent[0] && t < OPEN.scent[1]) {
    ctx.save(); ctx.strokeStyle = (GOD.open && GOD.open.scent) || "rgba(200,40,70,.55)"; ctx.lineWidth = Math.max(1.5, T / 18); ctx.lineCap = "round";
    const x0 = Math.min(f.x * T, cam.x + VW / 2 / cam.z), x1 = (penBox.x + penBox.w * .5) * T;
    for (let k = 0; k < 3; k++) { const ph = ((t * .45 + k / 3) % 1), y0 = (penBox.y + .4 + k * .45) * T;
      ctx.globalAlpha = Math.sin(ph * Math.PI) * .9; ctx.beginPath();
      for (let j = 0; j <= 14; j++) { const u = j / 14, x = x0 + (x1 - x0) * Math.min(1, ph * 1.3) * u, y = y0 + Math.sin(u * 11 + t * 4 + k) * T * .12; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); }
    ctx.restore();
  }
  if (GOD.open && GOD.open.drawFood) GOD.open.drawFood(f, t);
}
let gateShut = 0;   // the end: the gate swings shut when the last goat is in (AI assumption: drawn in code)
function drawGate() {   // the pen's gate on its right side: shut in the opening, then the goats shove it open
  if (!penBox) return;
  let a;
  if (state === "open" && opn) { drawFood(); a = opn.gate; }
  else if (gateShut > 0) a = 1 - Math.min(1, gateShut);
  else return;
  const hx = (penBox.x + penBox.w) * T - T * .06, hy = penBox.y * T + T * .18, len = penBox.h * T - T * .36, r = a * Math.PI * .55;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(-r); ctx.fillStyle = "#a5642c"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 26);
  const bw = T * .16; ctx.beginPath(); ctx.roundRect(-bw / 2, 0, bw, len, bw / 3); ctx.fill(); ctx.stroke();
  for (const k of [.18, .5, .82]) { ctx.beginPath(); ctx.roundRect(-bw * .9, len * k - bw * .3, bw * 1.8, bw * .6, bw / 4); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function go(i) {
  level = i; wakeSound(); tiltOnPlay(); lockLandscape(); start(true);
  setTimeout(steerNote, 300);
}
document.querySelectorAll("[data-level]").forEach(b => b.addEventListener("click", () => go(+b.dataset.level)));
function markLevel() { document.querySelectorAll("[data-level]").forEach(b => b.classList.toggle("on", +b.dataset.level === level)); }
// the end (Current C screen 16): "The pen where it started. Just a count, as Kelly asked." The words are the god's (GOD.endCard).
function finish(won, timeUp) {
  state = won ? "won" : "lost"; stop = null; stick = null; input.sx = input.sy = 0;
  const s = goats.filter(g => g.st === "saved").length, all = s === goats.length;
  const c = GOD.endCard ? GOD.endCard({ saved: s, total: goats.length, all, timeUp, cause: lastCause }) : {};
  ovImg.src = c.img || (s ? "art/pen.png" : "art/clean/goat-faint.png");
  ovTitle.textContent = `${s} of ${goats.length} goats home`;
  ovText.textContent = c.text || (timeUp ? "The clock ran out." : "Just a count.");
  ovRule.textContent = all ? SPEECH.lines.end.text.join(" ") : s ? "Go again and get them all home." : "Try again.";
  ovIcons.hidden = true; $("ovGoal").hidden = true; $("nextGod").hidden = !s;
  $("pickLabel").textContent = all ? "Play again, or try another map:" : "Try again, or pick another map:"; markLevel(); overlay.hidden = false; unturn();
}
let msgTimer = 0;
function say(t) { hud.msg.textContent = t; msgTimer = 3.5; }
function pop(x, y, t) { popups.push({ x, y, t, life: 1.2 }); }

// ---------- the two halves of the clock ----------
// Persephone: "Winter comes on the clock. And it cycles." Every version 2 level has two halves that take turns on one steady
// clock (GOD.phases). When a half runs out the god may hold the game for a scene (the clock and the goats wait); then the next
// half begins.
function nextPhase() {
  document.body.classList.remove("ph-" + phaseId());
  phase = (phase + 1) % phases.length; phaseT = phases[phase].secs; flipFx = 1.4;
  document.body.classList.add("ph-" + phaseId());
  if (GOD.phaseStart) GOD.phaseStart(phaseId());
}
// ---------- simulation ----------
function step(dt) {
  time += dt;
  if (msgTimer > 0 && (msgTimer -= dt) <= 0) hud.msg.textContent = "";
  if (gateShut > 0) { gateShut += dt; if (gateShut > 1.2) { gateShut = 0; finish(true); } return; }   // the gate swings shut, then the card
  // the god's scenes hold the game still, the clock too, and the view on them, so you always see them (Hades' design: "The
  // clock and the goats wait." Persephone version 2's own game.js lets the level clock run during her scenes.)
  if (GOD.scene && GOD.scene()) { GOD.stepScene(dt); return; }
  if ((levelT -= dt) <= 0) { levelT = 0; updateHud(); finish(goats.some(g => g.st === "saved"), true); return; }
  if ((phaseT -= dt) <= 0) {
    phaseT = 0;
    if (!(GOD.phaseEnd && GOD.phaseEnd(phaseId()))) nextPhase();
    if (GOD.scene && GOD.scene()) return;
  }
  flipFx = Math.max(0, flipFx - dt);
  const calm = GOD.calm ? GOD.calm() : false;

  // shepherd
  const [ix, iy, run, tilted] = moveInput();
  const slip = TERRAIN.slip(kindOf(tileAt(hero.x, hero.y))), onIce = slip > 0;
  // Dec 27: tilt steers through the shared TERRAIN.steer (terrain.js): a marble on the phone's own screen, a drone in TV mode.
  // Keys and the thumb stick stay direct (a drone's remote has thumb sticks: push to go, let go to stop).
  let sp;
  if (tilted && TERRAIN.steer) { const pace = groundPace(hero); sp = TERRAIN.steer.move(hero, ix, iy, dt, { walk: TUNE.maxSpeed * pace, run: TUNE.runSpeed * pace, pace, ice: slip }); }
  else {
    hero.vx += ix * TUNE.accel * dt * (onIce ? .45 : 1); hero.vy += iy * TUNE.accel * dt * (onIce ? .45 : 1);
    const fk = onIce ? TUNE.iceFriction : TUNE.friction;
    const fr = Math.max(0, 1 - fk * dt * (ix || iy ? 0.35 : 1));
    hero.vx *= fr; hero.vy *= fr;
    sp = Math.hypot(hero.vx, hero.vy);
    // walking is the normal pace; Shift, or the stick pushed to the edge, runs. The stick's push sets the speed (a small push walks slowly).
    const push = Math.min(1, Math.hypot(ix, iy));
    const top = (run ? TUNE.runSpeed : TUNE.maxSpeed * (push > 0 && push < 1 && !keys.size ? Math.max(.35, push / TUNE.stickRun) : 1)) * groundPace(hero);
    if (sp > top) { hero.vx *= top / sp; hero.vy *= top / sp; }
  }
  if (Math.abs(hero.vx) > .3) hero.face = Math.sign(hero.vx);
  hero.walk = sp > .5 ? hero.walk + dt : 0;
  // corner help: when you push along a path, ease toward the middle of it so you don't snag on wall corners
  const cx = Math.floor(hero.x) + .5, cy = Math.floor(hero.y) + .5, ea = Math.min(1, TUNE.assist * dt);
  if (Math.abs(ix) > Math.abs(iy) && !heroBlocks(tileAt(hero.x + Math.sign(ix) * .6, cy))) hero.y += (cy - hero.y) * ea;
  if (Math.abs(iy) > Math.abs(ix) && !heroBlocks(tileAt(cx, hero.y + Math.sign(iy) * .6))) hero.x += (cx - hero.x) * ea;
  const hitX = moveAxis(hero, "x", hero.vx * dt, TUNE.heroR, heroBlocks, true), hitY = moveAxis(hero, "y", hero.vy * dt, TUNE.heroR, heroBlocks, true);
  PUSHW.press(dt, ix, iy); PUSHW.step(dt);   // pushable walls (Dec 25)
  if (Math.max(hitX, hitY) > TUNE.thudSpeed) thud();
  // rushing scares the herd: run near your goats and they start to shake, and can faint
  if (sp > TUNE.maxSpeed * 1.15) {
    if (!calm) for (const g of flock) if (dist(g, hero) < 3.5) g.fear += TUNE.rushFear * dt;
    if (!ranOnce) { ranOnce = true; speak("run", godActor()); }   // the first time you run
  }
  const onFence = tileAt(hero.x, hero.y) === "fence";
  hero.lift += ((onFence ? 1 : 0) - hero.lift) * Math.min(1, dt * 14);

  const last = trail[trail.length - 1];
  if (!last || Math.hypot(last.x - hero.x, last.y - hero.y) > .06) { trail.push({ x: hero.x, y: hero.y }); if (trail.length > 600) trail.shift(); }

  // shrines (Kelly: "leave them poofing into the pen at a shrine for now"): the goats with you go straight to the pen and
  // count, going out or coming back; you stay where you are. The shrine turns gold (AI assumption) and keeps working.
  const ht = idx(hero.x, hero.y);
  if (ht !== heroTile) {
    heroTile = ht;
    if (grid[ht] === "shrine") {
      const near = flock.filter(g => dist(g, hero) < TUNE.loseTrail + .5 && (!GOD.shrineTakes || GOD.shrineTakes(g)));   // GOD.shrineTakes (optional, Hera): which goats a shrine sends
      usedShrines.add(ht);
      near.forEach(g => teleport(g, ht, true));
      if (near.length) { pop(hero.x, hero.y, `+${near.length} home`); say(`The shrine sent ${near.length} goat${near.length === 1 ? "" : "s"} to the pen!`); speak("shrine", hero); }
    }
  }

  if (GOD.step) GOD.step(dt);
  if (GOD.over && GOD.over()) { updateHud(); finish(goats.some(g => g.st === "saved"), false); return; }   // GOD.over (optional, Dec 28, Thanatos): true ends the round early

  for (const g of goats) {
    if (g.st === "dead") continue;
    if (g.st === "saved") { const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy); if (d > .02) { const mv = Math.min(d, 2.5 * dt); g.x += dx / d * mv; g.y += dy / d * mv; } continue; }
    g.grace = Math.max(0, g.grace - dt);
    const tile = tileAt(g.x, g.y);
    if (g.st === "shrine") {
      const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy);
      if (d > .02) { const mv = Math.min(d, 3 * dt); g.x += dx / d * mv; g.y += dy / d * mv; g.face = Math.sign(dx) || g.face; }
      g.fear = Math.max(0, g.fear - TUNE.shrineRate * dt);
      continue;
    }
    if (GOD.goat && GOD.goat(g, dt, tile)) continue;
    if (calm && g.st !== "fainted") g.fear = 0;
    if (g.st !== "lured" && g.st !== "fainted") g.fear = Math.max(0, Math.min(100, g.fear - (tile === "shrine" ? TUNE.shrineRate : TUNE.calmRate) * dt));

    if (g.st === "fainted") {
      if ((g.t -= dt) <= 0) { g.st = "idle"; g.fear = 25; }
      continue;
    }
    if (g.fear >= 100 && !calm) { faint(g, TUNE.faintTime); continue; }
    if (g.st === "scatter") {   // scared off (a howl and the like): it runs to a spot a few squares away, then waits there
      const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy);
      if (d > .05) { const mv = Math.min(d, TUNE.scatterSpeed * dt * groundPace(g)); goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
      if ((g.t -= dt) <= 0 || d <= .05) g.st = "idle";
      continue;
    }
    if (g.st === "idle" && dist(g, hero) < TUNE.pickup && hero.lift < .5) { g.st = "follow"; flock.push(g); pop(g.x, g.y, "baa"); }
    if (g.st === "follow") {
      const home = tileAt(hero.x, hero.y) === "pen";
      const tgt = home ? hero : trailPoint((flock.indexOf(g) + 1) * TUNE.followGap);
      const dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
      if (d > .01) { const mv = Math.min(d, TUNE.goatSpeed * dt * groundPace(g) * Math.min(1, d * 2)); goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
      if (tileAt(g.x, g.y) === "shrine" && (!GOD.shrineTakes || GOD.shrineTakes(g))) { usedShrines.add(idx(g.x, g.y)); teleport(g, idx(g.x, g.y)); speak("shrine", g); continue; }
      if (tileAt(g.x, g.y) === "pen") {
        flock.splice(flock.indexOf(g), 1); pop(g.x, g.y, "home!"); speak("home", g);
        g.spot = penSpot(); g.st = "saved"; continue;
      }
      // Kelly: "I kind of like that they drop off. It's annoying and makes you have to go recollect them." (unchanged)
      if (dist(g, hero) > TUNE.loseTrail) {
        g.st = "idle"; flock.splice(flock.indexOf(g), 1); pop(g.x, g.y, "baa?");
        const fenceNear = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([ox, oy]) => tileAt(g.x + ox, g.y + oy) === "fence");
        say(fenceNear ? "Goats can't jump fences. Go back the long way." : "A goat lost the trail. Go back for it.");
      }
    }
  }
  updateHud();
  const saved = goats.filter(g => g.st === "saved").length, dead = goats.filter(g => g.st === "dead").length;
  // the round ends once every goat is in the pen or gone: the gate shuts (AI assumption), and the score is the count saved
  if (saved + dead === goats.length) { if (saved > 0) gateShut = .001; else finish(false); }
}

function moveAxis(o, ax, d, r, blocks, bounce) {
  o[ax] += d;
  const x0 = Math.floor(o.x - r), x1 = Math.floor(o.x + r), y0 = Math.floor(o.y - r), y1 = Math.floor(o.y + r);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!blocks(tileAt(tx, ty))) continue;
    const v = bounce ? (ax === "x" ? o.vx : o.vy) : 0;
    if (ax === "x") o.x = d > 0 ? tx - r - 1e-4 : tx + 1 + r + 1e-4; else o.y = d > 0 ? ty - r - 1e-4 : ty + 1 + r + 1e-4;
    if (bounce) { if (ax === "x") o.vx = 0; else o.vy = 0; }   // slide along the wall instead of bouncing off it
    return Math.abs(v);
  }
  return 0;
}
function goatMove(g, dx, dy) { moveAxis(g, "x", dx, TUNE.goatR, goatBlocks, false); moveAxis(g, "y", dy, TUNE.goatR, goatBlocks, false); }

function trailPoint(back) {
  let acc = 0;
  for (let i = trail.length - 1; i > 0; i--) {
    const a = trail[i], b = trail[i - 1], s = Math.hypot(a.x - b.x, a.y - b.y);
    if (acc + s >= back) { const k = (back - acc) / s; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; }
    acc += s;
  }
  return trail[0] || hero;
}

function penSpot() {
  const n = goats.filter(o => o.st === "saved").length;
  return { x: penBox.x + .45 + (n % 3) * .55, y: penBox.y + .7 + ((n / 3) | 0) * .5 };
}
function teleport(g, at, quiet) {
  const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
  puff(g.x, g.y);
  if (!quiet) pop(g.x, g.y, "home!");
  const sp = penSpot(); g.st = "saved"; g.spot = sp; g.x = sp.x; g.y = sp.y;
  puff(g.x, g.y);
}
function thud() {
  shake = .25; say("Thud! Easy on the walls.");
  if (GOD.calm && GOD.calm()) return;
  for (const g of flock) if (dist(g, hero) < TUNE.thudRange) g.fear += TUNE.thudFear * (1 - dist(g, hero) / TUNE.thudRange / 1.5);
}
function faint(g, secs, quiet) {
  g.st = "fainted"; g.t = secs; g.tMax = secs; g.fear = 100;
  const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
  pop(g.x, g.y, "faint!");
  if (quiet) return;
  if (GOD.onFright) GOD.onFright(g);   // a goat fainted from a fright (running or a thud)
  say("A goat fainted. It'll get back up in a moment.");
  for (const o of goats) if (o !== g && (o.st === "follow" || o.st === "idle") && dist(o, g) < TUNE.startleRange) o.fear += TUNE.startle;
}
function kill(g, why, cause) {
  g.st = "dead"; g.t = 0; lastCause = cause; shake = .35;
  const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
  say(`Oh no, a goat ${why}.`);
}

function updateHud() {   // the page's own chips (hidden in version 2; the bar on the canvas shows the same things)
  hud.saved.textContent = goats.filter(g => g.st === "saved").length;
  hud.alive.textContent = goats.filter(g => g.st !== "dead").length;
  hud.total.textContent = goats.length;
  const s = Math.max(0, Math.ceil(phaseT));
  $("seasonName").textContent = phases[phase] ? phases[phase].label : "";
  $("seasonTime").textContent = `${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}`;
  const lt = Math.max(0, Math.ceil(levelT)); $("levelTime").textContent = `${(lt / 60) | 0}:${String(lt % 60).padStart(2, "0")}`;
  $("levelTime").parentNode.classList.toggle("low", lt <= 15);
  const ic = A_().icon; if (ic && !$("seasonIcon").src.endsWith(ic)) $("seasonIcon").src = ic;
}

// ---------- drawing ----------
// Version 2 view (Kelly: "make it look down on the maze for now, but we might do a side scroll a little later."): every map
// is 7 rows high and the whole height always shows; the view slides left and right with the shepherd. A bar sits along the
// top (BH pixels); the maze is below it. On a phone the maze fills the screen. AI assumptions: the bar is about 7% of the
// height (24 to 40 px); on a computer a tile is at most 84 px.
let VW = 400, VH = 300, BH = 30, cam = { x: 0, y: 0, z: 1 };
// make-app: no narrow mazes (version 2 fills the phone's screen itself while you play, so tools/make-app.mjs skips that edit)
// make-app: no little map (version 2 has the bar along the top in place of the little map)
function resize() {
  const st = $("stage"), dpr = Math.min(devicePixelRatio || 1, 2), phonePlay = isPhone() && document.body.classList.contains("playing");
  const fullW = rot ? innerHeight : innerWidth, fullH = rot ? innerWidth : innerHeight;
  let availW, availH;
  if (phonePlay) { availW = fullW; availH = fullH; }
  else { availW = Math.min(st.clientWidth - 16, fullW - (isPhone() ? 30 : 0)); availH = fullH - st.offsetTop - (isPhone() ? 40 : 70); }
  BH = Math.round(Math.max(24, Math.min(40, availH * .068)));
  T = Math.max(10, Math.min(phonePlay ? 200 : 84, Math.floor((availH - BH) / H)));
  VW = Math.max(200, Math.floor(phonePlay ? availW : Math.min(W * T, availW))); VH = H * T;
  cv.style.width = VW + "px"; cv.style.height = (BH + VH) + "px";
  cv.width = VW * dpr; cv.height = (BH + VH) * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const b = $("navOpen");
  if (b && b.parentNode === st) { const bh = Math.max(22, BH - 6); Object.assign(b.style, { position: "absolute", top: (cv.offsetTop + (BH - bh) / 2) + "px", right: Math.max(4, st.clientWidth - cv.offsetLeft - VW + 6) + "px", height: bh + "px", minHeight: "0", padding: "0 14px", fontSize: Math.round(bh * .5) + "px", zIndex: 5 }); }
  aimCamera(1);
}
const toScreen = (x, y) => ({ x: (x * T - cam.x) * cam.z + VW / 2, y: (y * T - cam.y) * cam.z + BH + VH / 2 });
function camTarget() {
  if (state === "open" && opn) return openView();
  const f = state === "play" && GOD.focus ? GOD.focus() : null;
  if (f) return clampView(f);
  return clampView(hero);
}
function aimCamera(k) {
  if (!hero || !grid) return;
  const t = camTarget(); cam.x += (t.x - cam.x) * k; cam.y += (t.y - cam.y) * k; cam.z += (t.z - cam.z) * k;
}
addEventListener("resize", window.TERRAIN && TERRAIN.steer && TERRAIN.steer.calm ? TERRAIN.steer.calm(layout) : layout);   // Dec 27: the bars showing or hiding don't reshape a maze being played

// ---------- the bar along the top (Current A "The bar at the top", AI assumption) ----------
// "The pen is the left end. Your face moves right on the way out and left on the way back. Pink dots are goats still out.
// The half has its own countdown beside it." Shrines sit on the line as white dots, gold once used. The Menu button
// (nav.js) sits at its right end. In the opening it shows only "Tap to skip". Each half has its own bar color.
const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}`; };
function pill(x, y, h, text, bg, fg, fs, border) {
  ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`; const w = ctx.measureText(text).width + h * .9;
  ctx.fillStyle = bg; ctx.strokeStyle = border || "rgba(251,246,230,.55)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText(text, x + h * .45, y + h / 2 + .5);
  return w;
}
function faceDot(f, cx, cy, r, bg, line) {   // f: [drawing, left, top, width, height] (levels.js SPEECH), cut while drawing
  ctx.save(); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  const im = f && art(f[0]);
  if (im) { const iw = im.width, ih = im.height, sx = f[1] * iw, sy = f[2] * ih, sw = Math.min(f[3] * iw, iw - sx), sh = Math.min(f[4] * ih, ih - sy);
    ctx.clip(); ctx.drawImage(im, sx, sy, sw, sh, cx - r, cy - r, r * 2 * sw / (f[3] * iw), r * 2 * sh / (f[4] * ih)); }
  ctx.restore(); ctx.strokeStyle = line; ctx.lineWidth = Math.max(1.5, r * .16); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
}
function drawBar() {
  const P = phases[phase] || {}, h = Math.round(BH * .72), y = (BH - h) / 2, fs = Math.max(10, Math.round(BH * .36)), menuW = Math.max(64, BH * 2.3);
  ctx.save();
  ctx.fillStyle = P.bar || "#1d3b18"; ctx.fillRect(0, 0, VW, BH);
  ctx.fillStyle = "#0b0805"; ctx.fillRect(0, BH - 2, VW, 2);
  if (state === "open") {
    ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`; const sk = isPhone() ? "Tap to skip" : "Any key skips", w = ctx.measureText(sk).width + h;
    pill(VW - menuW - w - 8, y, h, sk, "rgba(11,8,5,.55)", "#fbf6e6", fs); ctx.restore(); return;
  }
  const saved = goats.filter(g => g.st === "saved").length, dark = P.pill || "#0f240c";
  let x = 8;
  x += pill(x, y, h, `Home ${saved} of ${goats.length}`, dark, "#fbf6e6", fs) + 6;
  const now = GOD.barNow ? GOD.barNow() : "", low = phaseT <= 5 || !!now;
  x += pill(x, y, h, now || `${P.label} ${mmss(phaseT)}`, low ? "#f2c230" : dark, low ? "#1d1b18" : "#fbf6e6", fs, low ? "#0b0805" : null) + 10;
  ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
  const tt = mmss(levelT), tw = ctx.measureText(tt).width + h * .9, tx = VW - menuW - tw - 6;
  pill(tx, y, h, tt, levelT <= 15 ? "#e8335f" : dark, "#fbf6e6", fs);
  // the line: the pen at the left end, then the whole maze
  const x0 = x + h * .6, x1 = tx - 14, cy = BH * .42, along = gx => x0 + h * .5 + (x1 - x0 - h * .5) * Math.max(0, Math.min(1, gx / W));
  if (x1 - x0 > 60) {
    const pen = art(A_().pen); if (pen) drawFit(pen, x0 - h * .45, cy - h * .45, h * .9, h * .9); else { ctx.fillStyle = "#e9b23a"; ctx.fillRect(x0 - h * .3, cy - h * .3, h * .6, h * .6); }
    ctx.strokeStyle = "rgba(251,246,230,.75)"; ctx.lineWidth = Math.max(2, BH * .08); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0 + h * .5, cy); ctx.lineTo(x1, cy); ctx.stroke();
    for (let i = 0; i < W * H; i++) if (grid[i] === "shrine") {   // shrines: white, gold once used
      const sx = along(i % W + .5); ctx.fillStyle = usedShrines.has(i) ? "#f2c230" : "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sx, cy, h * .2, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = "#ff7aa8"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1;   // pink dots: goats still out (not with you, not home)
    for (const g of goats) if (g.st !== "saved" && g.st !== "dead" && g.st !== "follow") { ctx.beginPath(); ctx.arc(along(g.x), BH * .8, Math.max(2, h * .1), 0, 7); ctx.fill(); ctx.stroke(); }
    faceDot(SHEP_FACE, along(hero.x), cy, h * .42, "#fbf6e6", "#0b0805");   // you
  }
  ctx.restore();
}

// ---------- drawing speech ----------
const voiceOf = ln => ln.v || {};
function lineBox(ln) {   // the bubble's size from its whole text, so words never jump as it fills
  const fs = Math.max(11, Math.min(22, T * .29)), v = voiceOf(ln), face = ln.face ? T * .74 : 0;
  ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`;
  const pad = fs * .62, lh = fs * 1.18, tw = Math.max(...ln.rows.map(r => ctx.measureText(r.join(" ")).width));
  const w = Math.min(VW - 16, (face ? face + pad * .7 : 0) + tw + pad * 2), h = Math.min(T * .96, Math.max(face + 6, ln.rows.length * lh + pad * .9));
  return { fs, pad, lh, w, h, face, v };
}
function drawLine(ln, place) {
  const b = lineBox(ln), { fs, pad, lh, w, h, face, v } = b, t = ln.t;
  const alpha = Math.min(1, t / .12, place.fade != null ? place.fade : Math.max(0, (ln.life + .25 - t) / .25));
  if (alpha <= 0) return null;
  const top = v.row !== "bottom", rowY = top ? toScreen(0, .5).y : toScreen(0, H - .5).y, y = rowY - h / 2;
  let x, side = 0, sx = null;
  if (top) {
    const who = ln.at && (ln.at.x != null) ? ln.at : null;
    sx = who ? toScreen(who.x, 0).x : VW / 2;
    if (who && sx < 4) side = -1; else if (who && sx > VW - 4) side = 1;   // off screen: the tail points the way
    x = Math.max(8 + (side < 0 ? T * .25 : 0), Math.min(VW - w - 8 - (side > 0 ? T * .25 : 0), sx - w / 2));
  } else {
    const z0 = VW * .235;   // the storyteller's place: the bottom wall row, clear of the thumb's corner
    x = Math.max(z0, z0 + (VW - 8 - z0 - w) / 2);
    if (place.rightRoom) x = Math.max(z0, Math.min(x, VW - 8 - w - place.rightRoom));
  }
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = v.bg || "#fbf6e6"; ctx.strokeStyle = v.line || "#0b0805"; ctx.lineWidth = Math.max(2, fs * .17);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(h / 2, fs * .9)); ctx.fill(); ctx.stroke();
  if (top && ln.at && ln.at.x != null) {   // the tail: down toward the speaker, or out to the side they're off toward
    ctx.beginPath();
    if (side) { const ex = side < 0 ? x : x + w, d = side * T * .24; ctx.moveTo(ex - side * 1, y + h * .3); ctx.lineTo(ex + d, y + h / 2); ctx.lineTo(ex - side * 1, y + h * .7); }
    else { const tx = Math.max(x + h * .5, Math.min(x + w - h * .5, sx)); ctx.moveTo(tx - T * .1, y + h - 1); ctx.lineTo(tx, y + h + T * .2); ctx.lineTo(tx + T * .1, y + h - 1); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = v.bg || "#fbf6e6"; if (!side) { const tx = Math.max(x + h * .5, Math.min(x + w - h * .5, sx)); ctx.fillRect(tx - T * .09, y + h - ctx.lineWidth * 1.2, T * .18, ctx.lineWidth * 1.4); }
  }
  let tx0 = x + pad;
  if (face) {   // a round face beside the words, cropped from Kelly's drawings
    const r = Math.min(face, h - 6) / 2, fx = x + pad * .45 + r;
    faceDot(ln.face, fx, y + h / 2, r, v.faceBg || v.bg, v.line || "#0b0805"); tx0 = fx + r + pad * .55;
  }
  // the words: each pops in whole (Kelly: "Sentences arrive word by word.")
  let n = 0; while (n < ln.times.length && t >= ln.times[n]) n++;
  ctx.fillStyle = "#0b0805"; ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
  const y0 = y + h / 2 - (ln.rows.length - 1) * lh / 2; let k = 0;
  ln.rows.forEach((r, ri) => { const show = r.filter(() => k++ < n); if (show.length) ctx.fillText(show.join(" "), tx0, y0 + ri * lh); });
  ctx.restore();
  return (ln.rect = { x, y, w, h, side });
}
function drawTalk() {
  if (stop) return drawStop();
  if (talk && (state === "play" || state === "open")) drawLine(talk, {});
}
function drawStop() {   // the one stop: the maze waits, darker; the threat speaks first, then the rule, then Keep going
  const s = stop;
  ctx.save(); ctx.fillStyle = GOD.stopShade || "rgba(30,8,16,.38)"; ctx.fillRect(0, BH, VW, VH); ctx.restore();
  drawLine(s.first, { fade: 1 });
  if (s.t >= s.ruleAt) {
    const fs = Math.max(11, Math.min(20, T * .27)); ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
    const kw = ctx.measureText("Keep going").width + fs * 1.6, ready = stopReady();
    const r = drawLine(s.rule, { fade: 1, rightRoom: kw + 10 });
    if (r && ready) {
      const bx = Math.min(VW - kw - 8, r.x + r.w + 10), bh = Math.min(r.h, fs * 2.2), by = r.y + (r.h - bh) / 2;
      ctx.save(); ctx.fillStyle = "#f2c230"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(bx, by, kw, bh, bh / 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1d1b18"; ctx.textBaseline = "middle"; ctx.textAlign = "center"; ctx.fillText("Keep going", bx + kw / 2, by + bh / 2 + .5); ctx.restore();
      s.button = { x: bx, y: by, w: kw, h: bh };
    }
  }
}
function drawStick() {   // the thumb stick, where the thumb is; gold when pushed to the edge (running)
  if (!stick || !stickShown || state !== "play") return;
  const R = stickR(), dx = stick.cx - stick.x, dy = stick.cy - stick.y, m = Math.hypot(dx, dy), k = m > R ? R / m : 1, kx = stick.x + dx * k, ky = stick.y + dy * k;
  const runAt = TUNE.stickRun, running = Math.min(1, m / R) >= runAt;
  ctx.save();
  ctx.fillStyle = running ? "rgba(242,194,48,.28)" : "rgba(251,246,230,.18)"; ctx.strokeStyle = running ? "#f2c230" : "rgba(251,246,230,.85)"; ctx.lineWidth = running ? 4 : 2.5;
  ctx.beginPath(); ctx.arc(stick.x, stick.y, R, 0, 7); ctx.fill(); ctx.stroke();
  ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(11,8,5,.5)"; ctx.beginPath(); ctx.arc(stick.x, stick.y, R * runAt, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = running ? "#f2c230" : "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(kx, ky, R * .42, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// draw an image by its feet: (x, footY) in pixels, height h, keeping its shape
function drawFeet(im, x, footY, h, flip, alpha = 1) {
  if (!im) return false;
  const w = h * im.width / im.height;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, footY); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
  return true;
}
function drawFit(im, x, y, w, h) {
  if (!im) return false;
  const k = Math.min(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k;
  ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); return true;
}
function shadow(x, y, r) { ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * .35, 0, 0, 7); ctx.fill(); }

// the plain pieces every level has: the pen, shrines (gold once used), fences and the pushable walls. A god's drawTiles draws
// its own ground and walls, then calls this.
function drawKit() {
  const A = A_(), fence = art(A.fence), shrine = art(A.shrine);
  if (penBox) { const p = penBox; drawFit(art(A.pen), p.x * T, p.y * T, p.w * T, p.h * T); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = grid[y * W + x], px = x * T, py = y * T;
    if (k === "shrine") {
      if (usedShrines.has(y * W + x)) {   // a used shrine turns gold (version 2, AI assumption)
        ctx.save(); for (const [r, a] of [[.62, .25], [.48, .45], [.34, .7]]) { ctx.fillStyle = `rgba(255,214,70,${a})`; ctx.beginPath(); ctx.arc(px + T / 2, py + T * .55, T * r, 0, 7); ctx.fill(); } ctx.restore();
      }
      drawFit(shrine, px - T * .08, py - T * .28, T * 1.16, T * 1.2);
    }
    if (k === "fence") { if (A.fenceAlong) TERRAIN.drawFence(ctx, fence, art(A.fenceAlong), px, py, T, TERRAIN.fenceAlong(tileAt, x, y)); else drawFit(fence, px - T * .04, py + T * .08, T * 1.08, T * .84); }
  }
  PUSHW.draw(ctx, T, art(PUSH_ART));   // pushable walls (Dec 25)
}
function drawTiles() {
  if (GOD.drawTiles) { GOD.drawTiles(); return; }
  const A = A_(), floors = [].concat(A.floor), mud = art(A.mud), hedges = [].concat(A.hedge);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = PUSHW.has(y * W + x) ? PUSHW.under(y * W + x) : grid[y * W + x], px = x * T, py = y * T;
    const floor = k === "mud" && mud ? mud : art(floors[tileHash(x, y) % floors.length]);
    if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = "#dacf64"; ctx.fillRect(px, py, T + .5, T + .5); }
    if (k === "wall") { ctx.fillStyle = A.hedgeBase || "#4f7f35"; ctx.fillRect(px, py + T * .15, T + .5, T * .75); drawFit(art(hedges[tileHash(x, y) % hedges.length]), px - T * .04, py - T * .02, T * 1.08, T * 1.04); }
  }
  drawKit();
}

function drawGoat(g) {
  const x = g.x * T, foot = (g.y + .3) * T, h = T * (g.st === "fainted" ? .6 : .82);
  const key = g.st === "dead" ? null : g.st === "fainted" ? "faint" : (g.st === "lured" || g.st === "scatter" || g.fear > 55) ? "scared" : "calm";
  if (g.st === "dead") return;
  shadow(x, foot, T * .3);
  const moving = (g.st === "follow" || g.st === "lured" || g.st === "scatter" || g.st === "shrine" || g.st === "bolt" || g.st === "penned") && Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002;
  g.lx = g.x; g.ly = g.y;
  const kinds = { faint: "goatFaint", scared: "goatScared", walk: "goatWalk", calm: "goatIdle" }, pick = key === "calm" && moving ? "walk" : key;
  const sk = (GOD.goatArt && GOD.goatArt(g, pick)) || kinds[pick];
  const im = sprite(sk, time + g.x * .13);
  const jit = key === "scared" ? Math.sin(time * 60) * T * .025 : 0;
  if (!drawFeet(im, x + jit, foot, h, g.face < 0)) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, foot - h / 2, h / 3, 0, 7); ctx.fill(); }
  if (g.st === "idle") { ctx.fillStyle = "#1d1b18"; ctx.globalAlpha = .5 + .5 * Math.sin(time * 4); ctx.font = `700 ${T * .32}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.fillText("?", x, foot - h - T * .05); ctx.globalAlpha = 1; ctx.textAlign = "start"; }
  if (g.st === "lured" || g.st === "scatter") { ctx.fillStyle = g.st === "lured" ? "#c2185b" : "#b8860b"; ctx.font = `700 ${T * .34}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.fillText("!", x + Math.sin(time * 6) * T * .15, foot - h - T * .05); ctx.textAlign = "start"; }
  if (g.fear > 2 && g.st !== "fainted" && g.st !== "lured" && g.st !== "shrine") {
    const w = T * .6, f = g.fear / 100, bh = Math.max(3, T / 10);
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(x - w / 2, foot - h - bh - 2, w, bh);
    ctx.fillStyle = f > .6 ? "#d2452b" : "#e3b23c"; ctx.fillRect(x - w / 2, foot - h - bh - 2, w * f, bh);
  }
  if (g.st === "fainted") { ctx.strokeStyle = "#2f7d3a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, foot - h * .45, T * .42, -Math.PI / 2, -Math.PI / 2 + (1 - g.t / (g.tMax || TUNE.faintTime)) * 6.283); ctx.stroke(); }
}

function drawHero() {
  const x = hero.x * T, foot = (hero.y + .32) * T - hero.lift * T * .38, h = T * 1.18;
  shadow(x, (hero.y + .32) * T, T * .32 * (1 - hero.lift * .3));
  const up = hero.walk > 0 && hero.vy < -.3 && -hero.vy > Math.abs(hero.vx) * .8;   // walking up the screen: show his back
  const im = hero.walk > 0 ? sprite(up ? "shepBack" : "shepWalk", hero.walk) : sprite("shepStand");
  if (!drawFeet(im, x, foot, h, !up && hero.face < 0 && hero.walk > 0)) { ctx.fillStyle = "#2c55c9"; ctx.beginPath(); ctx.arc(x, foot - h / 2, h / 3, 0, 7); ctx.fill(); }
}

function drawFlip() {
  if (flipFx <= 0) return;
  const k = flipFx / 1.4, c = (phases[phase] || {}).flash || "255,235,150";
  ctx.fillStyle = `rgba(${c},${.45 * k})`; ctx.fillRect(0, 0, W * T, H * T);
}

function draw() {
  ctx.fillStyle = "#2f4a22"; ctx.fillRect(0, 0, VW, BH + VH);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, BH, VW, VH); ctx.clip();
  ctx.translate(VW / 2, BH + VH / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  if (shake > 0) ctx.translate((Math.random() - .5) * T * .25, (Math.random() - .5) * T * .25);
  drawTiles();
  const tint = A_().tint; if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W * T, H * T); }
  const things = goats.filter(g => g.st !== "dead").map(g => ({ y: g.y, d: () => drawGoat(g) }));
  things.push({ y: hero.y + .01, d: drawHero });
  if (GOD.drawables) things.push(...GOD.drawables());
  things.sort((a, b) => a.y - b.y).forEach(t => t.d());
  ctx.font = `600 ${Math.max(11, T * .34)}px Inter, system-ui, sans-serif`; ctx.textAlign = "center";
  for (const f of puffs) { ctx.globalAlpha = Math.max(0, f.life / .8); ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x * T, f.y * T, T * .14 * (1.6 - f.life), 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (const p of popups) {   // little tags over the map ("baa?", "+1 goat", "home!"): small, not a voice
    ctx.globalAlpha = Math.min(1, p.life);
    if (p.big) { ctx.save(); ctx.font = `800 ${T * .6}px Inter, system-ui, sans-serif`; ctx.lineWidth = T * .1; ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#e8335f"; const yy = (p.y - 1.1 - (1.4 - p.life) * .3) * T; ctx.strokeText(p.t, p.x * T, yy); ctx.fillText(p.t, p.x * T, yy); ctx.restore(); continue; }
    const yy = (p.y - .9 - (1.2 - p.life) * .5) * T, tw = ctx.measureText(p.t).width + T * .3, th = T * .42;
    ctx.fillStyle = "rgba(251,246,230,.92)"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(p.x * T - tw / 2, yy - th * .72, tw, th, th / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1d1b18"; ctx.textBaseline = "alphabetic"; ctx.fillText(p.t, p.x * T, yy);
  }
  ctx.globalAlpha = 1; ctx.textAlign = "start";
  drawGate(); drawFlip(); if (GOD.drawOver) GOD.drawOver();
  ctx.restore();
  ctx.save(); drawBar(); drawTalk(); drawStick(); ctx.restore();
}

// ---------- the engine, for the god module ----------
const E = {
  TUNE, ctx, idx, tileAt, dist, canHear, say, pop, popBig, puff, speak, kill, faint, art, sprite, drawFeet, drawFit, shadow, drawKit, tileHash,
  homeAround, pickStep, stroll, spotNear, distField, downhill, scatterSpot, nearestOpen, nextPhase, heroBlocks, goatBlocks, safeTile, walks, goatMove, groundPace,
  get L() { return L; }, get grid() { return grid; }, get W() { return W; }, get H() { return H; }, get T() { return T; }, get hero() { return hero; },
  get goats() { return goats; }, get flock() { return flock; }, get time() { return time; }, get state() { return state; }, get phaseId() { return phaseId(); },
  get phaseT() { return phaseT; }, get push() { return PUSHW; }, get assets() { return A_(); }, get usedShrines() { return usedShrines; },
  get shake() { return shake; }, set shake(v) { shake = v; }, set lastCause(v) { lastCause = v; }, get trail() { return trail; }, set trail(v) { trail = v; }
};
window.GNGV2 = E;

// ---------- loop ----------
let prev = performance.now();
function frame(now) {
  const dt = window.levelPaused ? 0 : Math.min(.05, (now - prev) / 1000); prev = now;   // paused while the Menu is open (nav.js)
  if (stop) { if (dt) stepStop(dt); time += dt; }
  else if (state === "play") { if (dt) { step(dt); if (state === "play") { if (!gateShut) checkStop(); if (!stop) stepTalk(dt); } } }
  else { time += dt; if (state === "open" && opn && dt) stepOpen(dt); }
  aimCamera(Math.min(1, dt * (state === "open" ? 2.4 : GOD.scene && GOD.scene() ? 3 : 8)));
  shake = Math.max(0, shake - dt);
  for (const p of popups) p.life -= dt; popups = popups.filter(p => p.life > 0);
  for (const f of puffs) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; } puffs = puffs.filter(f => f.life > 0);
  draw();
  requestAnimationFrame(frame);
}
layout();
loadLevel(level); markLevel(); steerNote();
requestAnimationFrame(frame);
// read-only peek for testing in the console
const lineText = ln => { if (!ln) return null; let n = 0; while (n < ln.times.length && ln.t >= ln.times[n]) n++; let k = 0; return ln.rows.map(r => r.filter(() => k++ < n).join(" ")).filter(Boolean).join(" / "); };
window.GAME = { tiltEvent: e => onTilt(e), get push() { return PUSHW; }, get state() { return state; }, get grid() { return grid; }, get W() { return W; }, get H() { return H; }, get T() { return T; }, get BH() { return BH; }, get VW() { return VW; }, get VH() { return VH; }, get cam() { return cam; }, get penBox() { return penBox; }, heroBlocks: t => heroBlocks(t), goatBlocks: t => goatBlocks(t), get hero() { return hero; }, get goats() { return goats; }, get flock() { return flock; }, get phase() { return phaseId(); }, get phaseT() { return phaseT; }, get season() { return phaseId(); }, get pauseShown() { return stopShown; }, get pauseCard() { return stop; }, get clock() { return levelT; }, get seen() { return [...heard]; }, get usedShrines() { return [...usedShrines]; }, get god() { return GOD.peek ? GOD.peek() : null; },
  get line() { return talk ? { id: talk.id, who: talk.who, row: (talk.v || {}).row, shown: lineText(talk), full: talk.rows.map(r => r.join(" ")).join(" / "), t: talk.t, done: talk.done, box: (() => { const b = lineBox(talk); return { w: b.w, h: b.h }; })() } : null; },
  get stop() { return stop ? { t: stop.t, ready: stopReady(), first: lineText(stop.first), rule: stop.t >= stop.ruleAt ? lineText(stop.rule) : null } : null; },
  get stick() { return stick ? { x: stick.x, y: stick.y, cx: stick.cx, cy: stick.cy, r: stickR() } : null; }, get steer() { return steerMode(); }, setSteer, input, get tilt() { return { live: tiltLive(), seen: tiltSeen, why: tiltWhy, line: tiltWhy ? WHY[tiltWhy] : "", plat: platMotion, claude: onClaude, busy: tiltBusy }; },
  get openT() { return opn ? opn.t : null; }, get gate() { return opn ? opn.gate : null; }, skip: () => skipOpen(), tap: () => GNG.tap(), speak, step, go, nextPhase,
  get rects() { return { line: talk && talk.rect, first: stop && stop.first.rect, rule: stop && stop.rule.rect }; } };
}
