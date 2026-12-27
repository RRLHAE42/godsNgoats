{
// ---------- tuning (tile units, seconds) ----------
const TUNE = {
  accel: 16, maxSpeed: 3.0, runSpeed: 4.6, friction: 7, iceFriction: 0.9, heroR: 0.26, goatR: 0.22,
  rushFear: 32, assist: 6,
  thudSpeed: 3.7, thudFear: 48, thudRange: 3.2,
  followGap: 0.72, goatSpeed: 6.5, pickup: 1.0, loseTrail: 3.4,
  calmRate: 14, shrineRate: 90, faintTime: 3.0, seasonFaint: 3.5, startle: 26, startleRange: 1.3,
  lureSpeed: 3.4, eatRange: 0.55, chompRange: 1.5, grabRange: 0.8, grace: 1.5,
  tiltMax: 22, tiltDead: 3
};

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
for (const s of ["summer", "winter"]) for (const k in ASSETS[s]) [].concat(ASSETS[s][k]).forEach(v => { if (/\.(png|svg)$/.test(v)) load(v); });
for (const k in ASSETS.sprites) ASSETS.sprites[k].frames.forEach(load);
// a steady per-tile pick, so a tile keeps the same hedge art every frame
// pushable walls (Dec 25): one shared placeholder symbol for every realm (Kelly: "just make them all a unified symbol")
const PUSH_ART = TERRAIN.kitArt(TERRAIN.kit.push.art); load(PUSH_ART);
const tileHash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
const art = src => { const im = IMG[src]; return im && im.ok ? im : null; };
const sprite = (k, t = 0) => { const a = ASSETS.sprites[k], f = a.frames.length > 1 ? Math.floor(t * (a.fps || 6)) % a.frames.length : 0; return art(a.frames[f]); };

// ---------- state ----------
let level = 1, L, grid, W, H, T = 40, hero, goats, siren, trail, flock, state = "ready";
let levelT = 0, thieves = [], per = null, perHome = new Set(), puffs = [], hintedPen = false, season, seasonT, flipFx = 0, shake = 0, time = 0, popups = [], lastCause = "", heroTile = -1;
const keys = new Set();
const input = { kx: 0, ky: 0, tx: 0, ty: 0, sx: 0, sy: 0 };
const KIND = { "I": "wall", "G": "floor", "K": "floor", "#": "wall", ".": "floor", "m": "mud", "F": "fence", "V": "fence", "O": "pond", "S": "shrine", "P": "pen", "M": "floor", "E": "floor", "@": "floor", "g": "floor", "X": "wall" };   // maze kit (Dec 23): X obstacle, F fence, S shrine, m mud
let penBox = null, pondBox = null, ponds = [];

function box(ch) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// every pond on the map, each squared to the tiles; its size picks Kelly's art (small, medium or large)
function findPonds() {
  const seen = new Set(), out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (L.map[y][x] !== "O" || seen.has(y * W + x)) continue;
    let x0 = x, y0 = y, x1 = x, y1 = y; const q = [[x, y]]; seen.add(y * W + x);
    while (q.length) {
      const [a, b] = q.pop(); x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = a + dx, ny = b + dy;
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && L.map[ny][nx] === "O" && !seen.has(ny * W + nx)) { seen.add(ny * W + nx); q.push([nx, ny]); }
      }
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, n = w * h;
    out.push({ x: x0, y: y0, w, h, size: n <= 4 ? "Small" : n <= 8 ? "Medium" : "Large" });
  }
  return out;
}

// ---------- pushable walls (Dec 25): Kelly's rule, the shared mechanic in ../terrain/terrain.js ----------
// AI assumption: tiles the shepherd must keep reaching are every map letter that isn't plain maze (the pen, shrines, fences,
// the god's and creatures' own spots, water and so on) plus every goat still to save.
let PUSHW = null;
const PUSH_PLAIN = "#.I@gmqsXTBp";
function makePush() {
  const keyStatic = [];
  L.map.forEach((row, y) => [...row].forEach((c, x) => { if (!PUSH_PLAIN.includes(c)) keyStatic.push(y * W + x); }));
  const live = () => goats.filter(g => g.st !== "dead" && g.st !== "saved");
  PUSHW = TERRAIN.pushWalls({ W, H, grid: () => grid, heroR: TUNE.heroR, hero: () => hero,
    bodies: () => [{ x: hero.x, y: hero.y, r: TUNE.heroR }, ...live().map(g => ({ x: g.x, y: g.y, r: TUNE.goatR })), ...pushBodies()],
    heroPass: i => !heroBlocks(grid[i]), goatPass: i => !goatBlocks(grid[i]),
    maybeOpen: i => pushMaybeOpen(i),
    dynGroup: i => pushMaybeOpen(i) ? (pushFieldGroup(i) || grid[i]) : null,
    floorOK: i => pushFloorOK(i),
    goatTiles: () => live().map(g => idx(g.x, g.y)),
    homes: () => { const o = []; for (let i = 0; i < W * H; i++) if (grid[i] === "pen" || grid[i] === "shrine") o.push(i); return o; },
    keys: () => keyStatic, say, pop, moved: (a, b) => pushMoved(a, b) });
  L.map.forEach((row, y) => [...row].forEach((c, x) => { if (c === "I") PUSHW.add(y * W + x, "floor"); }));
}
// this level's side of the pushable walls: who stands on tiles, what may open later, where a wall may slide (AI assumption)
const pushBodies = () => [siren, per && !per.gone && per, ...thieves].filter(o => o && o.x != null).map(o => ({ x: o.x, y: o.y, r: .32 }));
const pushMaybeOpen = i => grid[i] === "pond";   // the pond freezes over in winter
const pushFloorOK = i => ["floor", "mud"].includes(grid[i]);
const pushFieldGroup = i => null;
const pushMoved = (a, b) => {};
function loadLevel(i) {
  L = LEVELS[i];
  H = L.map.length; W = L.map[0].length;
  grid = []; goats = []; trail = []; flock = []; popups = []; puffs = []; siren = null; per = null; thieves = [];
  L.map.forEach((row, y) => [...row].forEach((c, x) => {
    grid[y * W + x] = KIND[c] || "floor";
    if (c === "@") hero = { x: x + .5, y: y + .5, vx: 0, vy: 0, face: 1, walk: 0, lift: 0 };
    if (c === "g") goats.push({ x: x + .5, y: y + .5, fear: 0, st: "idle", t: 0, face: Math.random() < .5 ? -1 : 1, grace: 0, stuck: 0 });
    if (c === "M") siren = { x: x + .5, y: y + .5, mode: "sing", eatT: 0, tx: x, ty: y, px: -1, py: -1 };
    // ghost hounds (G) and Cernunnos (K) share the wandering code that Pan and the satyr used
    if (c === "G" || c === "K") thieves.push({ who: c === "G" ? "dog" : "cern", x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, home: null, mode: "walk", t: 0, next: 0, prey: null, calmT: 0 });
    if (c === "E") per = { x: x + .5, y: y + .5, sx: x, sy: y, tx: x, ty: y, px: -1, py: -1, gone: false, scene: null, poseT: 0, born: 0, spawnT: 0 };
  }));
  penBox = box("P"); makePush(); pondBox = box("O"); ponds = findPonds();
  season = "summer"; seasonT = L.summer; levelT = L.time; flipFx = 0; heroTile = -1; hintedPen = false;
  document.body.classList.remove("winter");
  if (siren) { mapSirenHome(); pickSirenStep(); }
  for (const th of thieves) { th.home = homeAround(th, L[th.who].range); th.next = th.who === "dog" ? L.dog.first + Math.random() * 4 : L.cern.first; pickThiefStep(th); }
  if (per) { perHome = homeAround(per, L.persephone.range); per.spawnT = L.persephone.every; pickPerStep(); }
  mapSiren();
  $("levelName").textContent = `${L.name} · ${L.difficulty}`;
  resize(); updateHud();
}

const tileAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? "wall" : grid[(y | 0) * W + (x | 0)];
const idx = (x, y) => (y | 0) * W + (x | 0);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const safeTile = t => t === "pen" || t === "shrine";
const heroInSong = () => siren && dist(hero, siren) < L.siren.radius;   // while you stand in her circle you can't win goats back
// Kelly's rule: mud slows everything down; in winter the mud turns to ice and speeds everything up.
// The amounts (half speed, one and a half) are AI assumption.
// shared terrain pack (../terrain/terrain.js): each tile is a lane with a speed, or an obstacle that blocks
const kindOf = t => t === "mud" ? (season === "summer" ? "mud" : "ice") : t === "pond" ? (season === "summer" ? "pond" : "frozen-pond") : t;
const groundPace = o => TERRAIN.pace(kindOf(tileAt(o.x, o.y)), o === hero ? "hero" : "herd");
// the Siren's song stops at hedges
function canHear(a, b) {
  const n = Math.ceil(dist(a, b) / .2);
  for (let i = 1; i < n; i++) if (tileAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n) === "wall") return false;
  return true;
}
// how far each tile is from the Siren, walking as a goat (redone when the pond freezes or thaws)
let sirenDist = [];
function mapSiren() {
  sirenDist = new Array(W * H).fill(1e9);
  if (!siren) return;
  const q = [idx(siren.x, siren.y)]; sirenDist[q[0]] = 0;
  while (q.length) {
    const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || goatBlocks(grid[n]) || sirenDist[n] <= sirenDist[c] + 1) continue;
      sirenDist[n] = sirenDist[c] + 1; q.push(n);
    }
  }
}
let sirenHome = new Set();   // the paths she patrols: up to L.siren.range steps from her start
function mapSirenHome() {
  sirenHome = new Set(); if (!siren) return;
  const s0 = idx(siren.x, siren.y), d = { [s0]: 0 }, q = [s0]; sirenHome.add(s0);
  while (q.length) {
    const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    if (d[c] >= L.siren.range) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = (cy + dy) * W + cx + dx;
      if (!(n in d) && sirenWalks(tileAt(cx + dx, cy + dy))) { d[n] = d[c] + 1; sirenHome.add(n); q.push(n); }
    }
  }
}
const sirenWalks = t => t === "floor" || t === "mud";   // AI assumption: she keeps to paths (no pond, fences, shrines or pen)
// the paths Persephone strolls: up to `range` steps from where she starts (same idea as the Siren's patrol)
function homeAround(w, range) {
  const home = new Set(), s0 = idx(w.x, w.y), d = { [s0]: 0 }, q = [s0]; home.add(s0);
  while (q.length) {
    const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    if (d[c] >= range) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = (cy + dy) * W + cx + dx;
      if (!(n in d) && sirenWalks(tileAt(cx + dx, cy + dy))) { d[n] = d[c] + 1; home.add(n); q.push(n); }
    }
  }
  return home;
}
function pickThiefStep(th) {
  const cx = th.tx, cy = th.ty, opts = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = cx + dx, ny = cy + dy;
    if (sirenWalks(tileAt(nx, ny)) && th.home.has(ny * W + nx) && !(nx === th.px && ny === th.py)) opts.push([nx, ny]);
  }
  const pick = opts.length ? opts[(Math.random() * opts.length) | 0] : (th.px >= 0 ? [th.px, th.py] : [cx, cy]);
  th.px = cx; th.py = cy; th.tx = pick[0]; th.ty = pick[1];
}
// a path tile a few steps away, for a goat to run to when it scatters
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
function pickPerStep() {
  const cx = per.tx, cy = per.ty, opts = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = cx + dx, ny = cy + dy;
    if (sirenWalks(tileAt(nx, ny)) && perHome.has(ny * W + nx) && !(nx === per.px && ny === per.py)) opts.push([nx, ny]);
  }
  const pick = opts.length ? opts[(Math.random() * opts.length) | 0] : (per.px >= 0 ? [per.px, per.py] : [cx, cy]);
  per.px = cx; per.py = cy; per.tx = pick[0]; per.ty = pick[1];
}
// a path tile between lo and hi steps from someone, to put Persephone where you can see her
function spotNear(o, lo, hi) {
  const s0 = idx(o.x, o.y), d = { [s0]: 0 }, q = [s0]; let best = null;
  while (q.length) {
    const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    if (d[c] >= lo && sirenWalks(grid[c]) && (!siren || Math.hypot(cx + .5 - siren.x, cy + .5 - siren.y) > L.siren.radius + 1)) { best = { x: cx, y: cy }; if (d[c] >= hi - 1) break; }
    if (d[c] >= hi) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (cy + dy) * W + cx + dx; if (!(n in d) && sirenWalks(tileAt(cx + dx, cy + dy))) { d[n] = d[c] + 1; q.push(n); } }
  }
  return best;
}
// leave: Hades a (1 s), Hades b (1 s), then the season turns and the poof (0.9 s). back: poof (0.7 s), then she arrives (1.3 s)
function stepScene(dt) {
  const sc = per.scene, t0 = sc.t; sc.t += dt;
  if (sc.k === "leave" && t0 < 2 && sc.t >= 2) flipSeason();
  if (sc.k === "leave" && sc.t > 2.9) { per.scene = null; per.gone = true; }
  else if (sc.k === "back" && sc.t > 2.0) per.scene = null;
}
function popBig(x, y, t) { popups.push({ x, y, t, life: 1.8, big: true }); }
function pickSirenStep() {
  const cx = siren.tx, cy = siren.ty, opts = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = cx + dx, ny = cy + dy;
    if (sirenWalks(tileAt(nx, ny)) && sirenHome.has(ny * W + nx) && !(nx === siren.px && ny === siren.py)) opts.push([nx, ny]);
  }
  const pick = opts.length ? opts[(Math.random() * opts.length) | 0] : [siren.px, siren.py];
  siren.px = cx; siren.py = cy; siren.tx = pick[0]; siren.ty = pick[1];
}
function lureTarget(g) {
  const c = idx(g.x, g.y), cx = c % W, cy = (c / W) | 0;
  if (sirenDist[c] <= 1) return siren;
  let best = null, bd = sirenDist[c];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = (cy + dy) * W + cx + dx;
    if (sirenDist[n] < bd) { bd = sirenDist[n]; best = { x: cx + dx + .5, y: cy + dy + .5 }; }
  }
  // stay in the middle of the path while turning corners
  if (best && (Math.abs(g.x - (cx + .5)) > .15 && best.y !== cy + .5 || Math.abs(g.y - (cy + .5)) > .15 && best.x !== cx + .5)) return { x: cx + .5, y: cy + .5 };
  return best || siren;
}
const heroBlocks = t => TERRAIN.blocks(kindOf(t), "hero");
const goatBlocks = t => TERRAIN.blocks(kindOf(t), "herd");

// ---------- input: keyboard ----------
const KEYMAP = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
addEventListener("keydown", e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYMAP[k]) { keys.add(k); e.preventDefault(); }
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
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      if (await DeviceOrientationEvent.requestPermission() !== "granted") return;
    }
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
cv.addEventListener("pointerdown", e => { if (state === "intro") { nextIntro(); return; } });
cv.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse" || state !== "play") return;
  const p = toLocal(e.clientX, e.clientY);
  stick = { id: e.pointerId, x: p.x, y: p.y, cx: p.x, cy: p.y };
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener("pointermove", e => {
  if (!stick || e.pointerId !== stick.id) return;
  const p = toLocal(e.clientX, e.clientY); stick.cx = p.x; stick.cy = p.y;
  const dx = stick.cx - stick.x, dy = stick.cy - stick.y, r = 70, m = Math.hypot(dx, dy);
  const k = m > r ? r / m : 1;
  input.sx = dx * k / r; input.sy = dy * k / r;
});
const endStick = e => { if (stick && e.pointerId === stick.id) { stick = null; input.sx = input.sy = 0; } };
cv.addEventListener("pointerup", endStick); cv.addEventListener("pointercancel", endStick);

let shiftDown = false;
addEventListener("keydown", e => { shiftDown = e.shiftKey; }); addEventListener("keyup", e => { shiftDown = e.shiftKey; });
function moveInput() {
  let x = 0, y = 0;
  for (const k of keys) { x += KEYMAP[k][0]; y += KEYMAP[k][1]; }
  const ax = input.tx + input.sx, ay = input.ty + input.sy;
  x += ax; y += ay;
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
  document.body.classList.toggle("rot", rot);
  document.body.classList.toggle("phone", isPhone());
  if (was !== rot) tiltBase = null;   // the old reader only; TERRAIN.steer keeps "still" across a turn
  if (rot && !was && window.scrollTo) scrollTo(0, 0);   // the sideways game starts at the top of the page
  if (L) resize();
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

// ---------- start / end ----------
function start(withIntro) {
  loadLevel(level); overlay.hidden = true; layout(); zeroTilt(); $("ovGoal").hidden = false;
  if (withIntro) { state = "intro"; intro = { i: 0, t: 0 }; const o = overview(); cam.x = o.x; cam.y = o.y; cam.z = o.z; return; }
  state = "play"; zeroTilt(); say("Find the goats and get every one into the pen.");
}
// ---------- level opening: show the map, the god and the rules, then drop in ----------
// Kelly's ask: "introduce you to the map... the god and the concept... then drop you into the map."
// Wording, order and timing are AI assumption. Tap, click, Space or Enter moves on; Esc skips.
let intro = { i: 0, t: 0 };
const firstOf = ch => { for (let y = 0; y < H; y++) { const x = L.map[y].indexOf(ch); if (x >= 0) return { x: x + .5, y: y + .5 }; } return null; };
const INTRO = [
  { view: () => overview(), title: () => `${L.name} · ${L.difficulty}`, text: () => `This is the whole maze. ${goats.length} goats are lost in Cernunnos's forest. Save as many as you can before the clock runs out: you have ${Math.round(L.time / 60 * 10) / 10} minutes.` },
  { view: () => focus(thieves.find(t => t.who === "cern")), art: "art/clean/cern.png", title: () => "Cernunnos", text: () => "The horned lord of the wild walks his forest. Goats in his green circle stay calm, and the wolves leave them alone. Now and then he poofs, the animals of the forest appear, and the goats nearby run to him. Pick them up there." },
  { view: () => focus(thieves.find(t => t.who === "dog")), art: "art/clean/ghost-dog-howl.png", title: () => "The wolf pack", text: () => "Ghost wolves roam the forest as a pack. When they howl, they split into three and run through the hedges to hunt one goat. Stand right beside that goat to protect it, walk into a wolf to chase it off, or get the goat to the pen or to Cernunnos." },
  { view: () => focus(penBox && { x: penBox.x + 1, y: penBox.y + 1 }), title: () => "The pen is the goal", text: () => "Lead goats in through its gate. A shrine sends any goats with you straight to the pen. Goats can't cross a fence, but you can hop it. When the clock runs out, your score is how many are in the pen." },
  { view: () => focus(firstOf("m") || firstOf("O")), title: () => "Mud", text: () => "Mud slows you and your goats down. The ghost hounds float over it." },
  { view: () => focus(PUSHW.list().map(i => ({ x: i % W + .5, y: ((i / W) | 0) + .5 })).sort((p, q) => dist(p, hero) - dist(q, hero))[0]), art: PUSH_ART, title: () => "Walls that slide", text: () => "Walls with the push symbol slide one tile when you walk into them and lean for a moment. They won't slide if that would shut off a goat or the pen, and your goats can't push them." },
  { view: () => focus(hero, 1), art: "art/clean/shep-front.png", title: () => "Off you go", text: () => isPhone() ? (TERRAIN.steer ? TERRAIN.steer.how() : "Tilt phone to steer; tilt all the way to run. Running scares your herd.") : "Arrow keys or WASD to move, Shift to run. Running scares your herd. R restarts." }
];
const INTRO_SECS = 4.5;
function nextIntro() {
  if (state !== "intro") return;
  intro.i++; intro.t = 0;
  if (intro.i >= INTRO.length) { state = "play"; zeroTilt(); say("Find the goats and get every one into the pen."); }
}
function skipIntro() { if (state === "intro") { intro.i = INTRO.length - 1; nextIntro(); } }
function drawIntro() {
  if (state !== "intro" || !INTRO[intro.i]) return;
  const s = INTRO[intro.i], im = s.art && art(s.art), pad = 14, bw = Math.min(VW - 24, 620);
  const fs = Math.max(13, Math.min(17, VW / 48)), lh = fs * 1.35;
  ctx.save(); ctx.font = `500 ${fs}px Inter, system-ui, sans-serif`;
  const tw = bw - pad * 2 - (im ? 84 : 0), words = s.text().split(" "), lines = [];
  let ln = ""; for (const w of words) { const t = ln ? ln + " " + w : w; if (ctx.measureText(t).width > tw && ln) { lines.push(ln); ln = w; } else ln = t; } lines.push(ln);
  const bh = Math.max(im ? 96 : 0, pad * 2 + fs * 1.5 + lines.length * lh + fs * 1.2), bx = (VW - bw) / 2, by = VH - bh - 12;
  ctx.globalAlpha = Math.min(1, intro.t * 5);
  ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill(); ctx.stroke();
  let tx = bx + pad;
  if (im) { drawFit(im, bx + 8, by + 8, 72, bh - 16); tx += 84; }
  ctx.fillStyle = "#1d1b18"; ctx.font = `800 ${fs * 1.2}px Inter, system-ui, sans-serif`; ctx.fillText(s.title(), tx, by + pad + fs * 1.1);
  ctx.font = `500 ${fs}px Inter, system-ui, sans-serif`; lines.forEach((l, i) => ctx.fillText(l, tx, by + pad + fs * 1.5 + (i + 1) * lh));
  ctx.fillStyle = "#6b6153"; ctx.font = `600 ${fs * .8}px Inter, system-ui, sans-serif`; ctx.textAlign = "right";
  ctx.fillText(`${intro.i + 1} of ${INTRO.length} · tap to go on · Esc skips`, bx + bw - pad, by + bh - pad * .7);
  ctx.restore();
}
function go(i) {
  level = i; askTilt(); lockLandscape(); start(true);
  setTimeout(() => {
    $("controlsNote").textContent = tiltSeen ? (TERRAIN.steer ? TERRAIN.steer.on() : "Tilt is on. Hold the phone the way you started to stand still.")
      : isPhone() ? "Tilt phone to steer. If it doesn't move you, drag on the maze." : "Arrow keys or WASD to move. R restarts.";
  }, 1200);
}
document.querySelectorAll("[data-level]").forEach(b => b.addEventListener("click", () => go(+b.dataset.level)));
function markLevel() { document.querySelectorAll("[data-level]").forEach(b => b.classList.toggle("on", +b.dataset.level === level)); }
function finish(won, timeUp) {
  state = won ? "won" : "lost";
  const s = goats.filter(g => g.st === "saved").length, all = s === goats.length;
  ovImg.src = all || won ? "art/pen.png" : (lastCause === "siren" ? "art/clean/ghost-dog-eat.png" : "art/clean/goat-faint.png");
  ovTitle.textContent = timeUp ? "Time's up!" : all ? "Every goat saved!" : won ? "Level complete" : lastCause === "siren" ? "The ghost hounds took the herd" : "The forest took the herd";
  ovText.textContent = `You saved ${s} of ${goats.length} goats.`;
  ovRule.textContent = all ? "" : "Try again to save them all."; ovIcons.hidden = true; $("ovGoal").hidden = true;
  $("pickLabel").textContent = all ? "Play again, or try another map:" : "Try again, or pick another map:"; markLevel(); overlay.hidden = false; unturn();
}
let msgTimer = 0;
function say(t) { hud.msg.textContent = t; msgTimer = 3.5; }
function pop(x, y, t) { popups.push({ x, y, t, life: 1.2 }); }

// ---------- seasons ----------
function flipSeason() {
  const thaw = season === "winter";
  season = thaw ? "summer" : "winter"; seasonT = L[season]; flipFx = 1.4; shake = .3;
  // Kelly's season scene plays first; the maze waits under it (pause is AI assumption)
  // Persephone: she goes below with Hades for the winter and comes back up for the summer, on the map
  if (per) {
    if (thaw) {
      // she comes back up near the shepherd, so you see her arrive (AI assumption)
      const sp = spotNear(hero, 2, 4) || { x: per.sx, y: per.sy };
      Object.assign(per, { x: sp.x + .5, y: sp.y + .5, tx: sp.x, ty: sp.y, px: -1, py: -1, gone: false, scene: { k: "back", t: 0 }, spawnT: L.persephone.every });
      perHome = homeAround(per, L.persephone.range);
      popBig(per.x, per.y, "Persephone is back!"); pickPerStep();
    }
  }
  document.body.classList.toggle("winter", season === "winter");
  let fainted = 0;
  for (const g of goats) {
    if (g.st === "dead" || g.st === "saved" || g.st === "shrine") continue;
    if (thaw && tileAt(g.x, g.y) === "pond") { kill(g, "fell through the thawing ice", "season"); continue; }
    if (safeTile(tileAt(g.x, g.y))) continue;
    faint(g, TUNE.seasonFaint, true); fainted++;
  }
  if (thaw && tileAt(hero.x, hero.y) === "pond") pushOffPond();
  mapSiren();
  say(thaw ? `The thaw! ${fainted} goat${fainted === 1 ? "" : "s"} fainted. The pond is water again.` : `Winter! ${fainted} goat${fainted === 1 ? "" : "s"} fainted. The pond froze over.`);
}
function pushOffPond() {
  let best = null, bd = 1e9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = grid[y * W + x]; if (t === "wall" || t === "pond") continue;
    const d = Math.hypot(x + .5 - hero.x, y + .5 - hero.y); if (d < bd) { bd = d; best = { x: x + .5, y: y + .5 }; }
  }
  if (best) { hero.x = best.x; hero.y = best.y; hero.vx = hero.vy = 0; trail = []; }
}

// ---------- simulation ----------
function step(dt) {
  time += dt;
  if (msgTimer > 0 && (msgTimer -= dt) <= 0) hud.msg.textContent = "";
  if ((levelT -= dt) <= 0) { levelT = 0; updateHud(); finish(goats.some(g => g.st === "saved"), true); return; }
  // Persephone's season scenes hold the game still and the camera on her, so you always see them
  if (per && per.scene) { stepScene(dt); return; }
  if (L.seasons !== false && (seasonT -= dt) <= 0) {
    if (per && season === "summer" && !per.gone) { per.scene = { k: "leave", t: 0 }; popBig(per.x, per.y, "Hades comes for Persephone!"); return; }
    flipSeason();
  }
  flipFx = Math.max(0, flipFx - dt);

  // shepherd
  const [ix, iy, run, tilted] = moveInput();
  const onIce = season === "winter" && tileAt(hero.x, hero.y) === "pond";
  // Dec 27: tilt steers through the shared TERRAIN.steer (terrain.js): a marble on the phone's own screen, a drone in TV mode.
  // Keys and the drag stick stay direct, as before.
  let sp;
  if (tilted && TERRAIN.steer) { const pace = groundPace(hero); sp = TERRAIN.steer.move(hero, ix, iy, dt, { walk: TUNE.maxSpeed * pace, run: TUNE.runSpeed * pace, pace, ice: onIce ? 1 : 0 }); }
  else {
    hero.vx += ix * TUNE.accel * dt * (onIce ? .45 : 1); hero.vy += iy * TUNE.accel * dt * (onIce ? .45 : 1);
    const fk = onIce ? TUNE.iceFriction : TUNE.friction;
    const fr = Math.max(0, 1 - fk * dt * (ix || iy ? 0.35 : 1));
    hero.vx *= fr; hero.vy *= fr;
    sp = Math.hypot(hero.vx, hero.vy);
    // AI assumption: walking is the normal pace; Shift, or pushing the drag or tilt all the way, runs
    const top = (run ? TUNE.runSpeed : TUNE.maxSpeed) * groundPace(hero);
    if (sp > top) { hero.vx *= top / sp; hero.vy *= top / sp; }
  }
  if (Math.abs(hero.vx) > .3) hero.face = Math.sign(hero.vx);
  hero.walk = sp > .5 ? hero.walk + dt : 0;
  // corner help: when you push along a path, ease toward the middle of it so you don't snag on hedge corners
  const cx = Math.floor(hero.x) + .5, cy = Math.floor(hero.y) + .5, ea = Math.min(1, TUNE.assist * dt);
  if (Math.abs(ix) > Math.abs(iy) && !heroBlocks(tileAt(hero.x + Math.sign(ix) * .6, cy))) hero.y += (cy - hero.y) * ea;
  if (Math.abs(iy) > Math.abs(ix) && !heroBlocks(tileAt(cx, hero.y + Math.sign(iy) * .6))) hero.x += (cx - hero.x) * ea;
  const hitX = moveAxis(hero, "x", hero.vx * dt, TUNE.heroR, heroBlocks, true), hitY = moveAxis(hero, "y", hero.vy * dt, TUNE.heroR, heroBlocks, true);
  PUSHW.press(dt, ix, iy); PUSHW.step(dt);   // pushable walls (Dec 25)
  if (Math.max(hitX, hitY) > TUNE.thudSpeed) thud();
  // rushing scares the herd: run near your goats and they start to shake, and can faint
  if (sp > TUNE.maxSpeed * 1.15) for (const g of flock) if (dist(g, hero) < 3.5) g.fear += TUNE.rushFear * dt;
  const onFence = tileAt(hero.x, hero.y) === "fence";
  hero.lift += ((onFence ? 1 : 0) - hero.lift) * Math.min(1, dt * 14);

  const last = trail[trail.length - 1];
  if (!last || Math.hypot(last.x - hero.x, last.y - hero.y) > .06) { trail.push({ x: hero.x, y: hero.y }); if (trail.length > 600) trail.shift(); }

  // shrines: bring goats to one and they're sent straight into the pen
  const ht = idx(hero.x, hero.y);
  if (ht !== heroTile) {
    heroTile = ht;
    if (grid[ht] === "shrine") {
      const near = flock.filter(g => dist(g, hero) < 3);
      near.forEach(teleport);
      if (near.length) say(`The shrine sent ${near.length} goat${near.length === 1 ? "" : "s"} to the pen!`);
    }
  }

  // Siren
  if (siren) {
    siren.eatT = Math.max(0, siren.eatT - dt);
    // she wanders the paths, singing the whole time (she stops to eat)
    if (siren.eatT <= 0) {
      const gx = siren.tx + .5, gy = siren.ty + .5, dx = gx - siren.x, dy = gy - siren.y, d = Math.hypot(dx, dy), mv = L.siren.speed * dt * groundPace(siren);
      if (d <= mv) { siren.x = gx; siren.y = gy; pickSirenStep(); mapSiren(); }
      else { siren.x += dx / d * mv; siren.y += dy / d * mv; }
    }
    // walk into her circle with goats and they all leave you for her
    // Kelly's rule: walk into her circle and every goat with you breaks away, runs to her and is eaten
    if (flock.length && heroInSong() && !safeTile(tileAt(hero.x, hero.y))) {
      const n = flock.length;
      if (n) { for (const g of [...flock]) { g.st = "lured"; g.grace = 0; flock.splice(flock.indexOf(g), 1); pop(g.x, g.y, "♪"); }
        say(`You walked into the Siren's song and ${n} goat${n === 1 ? "" : "s"} left you for her! Get out of her circle, then touch them to pull them back.`); }
    }
    const hd = dist(siren, hero);
    if (hd < .8) { hero.vx += (hero.x - siren.x) / hd * 6; hero.vy += (hero.y - siren.y) / hd * 6; }
  }

  // Cernunnos and the wolf pack.
  // Kelly (Dec 23): "the wolf should howl, it should split into three, it should chase down a goat and eat it";
  // "the dogs should move in packs". And for Cernunnos: "Cernunnos poofs, all the animals appear, and all of
  // the goats come to him." AI assumption: timings, speeds and ranges in levels.js; the two side wolves swing
  // wide to cut the goat off; standing right next to the hunted goat keeps the pack off it; walking into a
  // wolf chases it off; goats come to him from up to 10 steps away and wait, calm, in his circle.
  const cern = thieves.find(t => t.who === "cern");
  const inCalm = o => cern && cern.mode !== "magic" && dist(o, cern) < L.cern.radius || (cern && cern.mode === "magic" && cern.t < MAGIC - .7 && dist(o, cern) < L.cern.radius);
  for (const th of thieves) {
    const P = L[th.who];
    th.t = Math.max(0, th.t - dt); th.calmT = Math.max(0, th.calmT - dt);
    const wander = () => {
      const gx = th.tx + .5, gy = th.ty + .5, dx = gx - th.x, dy = gy - th.y, d = Math.hypot(dx, dy), mv = P.speed * dt * groundPace(th);
      if (d <= mv) { th.x = gx; th.y = gy; pickThiefStep(th); } else { th.x += dx / d * mv; th.y += dy / d * mv; }
    };
    if (th.who === "cern") {
      if (th.mode === "magic") {
        if (!th.called && th.t <= MAGIC - .7) { th.called = true; callGoats(th); }
        if (th.t <= 0) th.mode = "walk";
        continue;
      }
      wander();
      if ((th.next -= dt) <= 0) {
        th.next = P.every; th.mode = "magic"; th.t = MAGIC; th.called = false;
        for (let i = 0; i < 14; i++) puffs.push({ x: th.x, y: th.y - .3, vx: Math.cos(i * .45) * 1.8, vy: Math.sin(i * .45) * 1.4 - .4, life: .8 });
        for (const h of thieves) if (h.who === "dog") { h.calmT = P.calm; if (h.mode === "howl" || h.mode === "hunt") regroup(h); }
        popBig(th.x, th.y, "Cernunnos calls the wild!");
        say("Cernunnos poofs, the animals of the forest appear, and the goats nearby come to him.");
      }
      continue;
    }
    // the wolf pack
    const W3 = th.wolves;
    if (th.mode === "walk") {
      wander(); trailPack(th, dt);
      if (th.calmT <= 0 && (th.next -= dt) <= 0) {
        let best = null, bd = P.sight;
        for (const g of goats) {
          if (!(g.st === "follow" || g.st === "idle" || g.st === "fainted" || g.st === "scatter") || safeTile(tileAt(g.x, g.y)) || inCalm(g)) continue;
          const d = dist(g, th); if (d < bd) { bd = d; best = g; }
        }
        th.next = best ? P.every : 2;
        if (best) {
          th.mode = "howl"; th.t = 1.2; th.prey = best; shake = .3;
          popups.push({ x: th.x, y: th.y - .4, t: "AWOOO!", life: 1.6, big: true });
          for (const g of goats) if ((g.st === "follow" || g.st === "idle") && dist(g, th) < P.howl) g.fear += P.fright;
          say("The wolf pack howled and is splitting up to hunt a goat! Stand right beside the goat to protect it.");
        }
      }
      continue;
    }
    if (th.mode === "howl") {
      trailPack(th, dt);
      if (th.t <= 0) {   // split into three
        th.mode = "hunt"; th.t = P.chaseTime;
        th.wolves = [0, -1, 1].map((side, k) => ({ x: k ? th.f[k - 1].x : th.x, y: k ? th.f[k - 1].y : th.y, side, flank: side !== 0, gone: false, face: 1 }));
      }
      continue;
    }
    if (th.mode === "hunt") {
      const g = th.prey;
      if (!g || g.st === "dead" || g.st === "saved" || g.st === "shrine" || safeTile(tileAt(g.x, g.y)) || inCalm(g) || th.t <= 0 || W3.every(w => w.gone)) { regroup(th); continue; }
      const guarded = dist(hero, g) < P.guard;
      const ax = g.x - th.x, ay = g.y - th.y, al = Math.hypot(ax, ay) || 1;
      for (const w of W3) {
        if (w.gone) { const dx = th.x - w.x, dy = th.y - w.y, d = Math.hypot(dx, dy) || 1; const mv = Math.min(d, P.speed * 2 * dt); w.x += dx / d * mv; w.y += dy / d * mv; continue; }
        if (dist(hero, w) < P.shoo) { w.gone = true; pop(w.x, w.y, "shoo!"); continue; }
        let tx = g.x, ty = g.y;
        if (w.flank) { tx = g.x - ay / al * w.side * 1.6; ty = g.y + ax / al * w.side * 1.6; if (Math.hypot(tx - w.x, ty - w.y) < .6) w.flank = false; }
        if (guarded) { const dx = w.x - g.x, dy = w.y - g.y, d = Math.hypot(dx, dy) || 1; tx = g.x + dx / d * 1.3; ty = g.y + dy / d * 1.3; }   // circle, held off
        const dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy) || 1, mv = Math.min(d, P.chase * dt);
        w.x += dx / d * mv; w.y += dy / d * mv; if (Math.abs(dx) > .01) w.face = Math.sign(dx);   // ghosts: straight through hedges
        if (!guarded && dist(g, w) < TUNE.eatRange) {
          kill(g, "was caught by the wolf pack", "siren"); th.mode = "eat"; th.t = 1.6; th.eater = w; th.prey = null; shake = .5;
          popups.push({ x: w.x, y: w.y - .4, t: "CHOMP!", life: 1.4, big: true });
          for (let i = 0; i < 8; i++) puffs.push({ x: g.x, y: g.y, vx: Math.cos(i * .785) * 1.6, vy: Math.sin(i * .785) * 1.6 - .6, life: .8 });
          break;
        }
      }
      if (th.mode === "hunt") { const lead = W3.find(w => !w.gone) || W3[0]; th.x = lead.x; th.y = lead.y; }
      continue;
    }
    if (th.mode === "eat") {
      for (const w of W3) if (w !== th.eater) { const dx = th.eater.x - w.x, dy = th.eater.y - w.y, d = Math.hypot(dx, dy) || 1, gap = wolfGap() * 1.1; if (d > gap) { const mv = Math.min(d - gap, P.speed * 2 * dt); w.x += dx / d * mv; w.y += dy / d * mv; } }
      if (th.t <= 0) { th.x = th.eater.x; th.y = th.eater.y; regroup(th); }
      continue;
    }
    if (th.mode === "regroup") {
      // the three run back together to a path tile at home, then walk on as one pack again
      let all = true;
      // Dec 24 (AI assumption): the first wolf runs to the home tile and the other two stop one and two wolf gaps
      // short of it, so they line up as a pack again instead of piling onto one spot
      W3.forEach((w, k) => { const dx = th.home2.x - w.x, dy = th.home2.y - w.y, d = Math.hypot(dx, dy), stop = k * wolfGap(); if (d > stop + .15) { all = false; const mv = Math.min(d - stop, P.speed * 2.5 * dt); w.x += dx / d * mv; w.y += dy / d * mv; if (Math.abs(dx) > .01) w.face = Math.sign(dx); } });
      th.x = W3[0].x; th.y = W3[0].y;
      if (all) { th.x = th.home2.x; th.y = th.home2.y; th.tx = th.x - .5; th.ty = th.y - .5; th.px = -1; th.f = W3.slice(1).map(w => ({ x: w.x, y: w.y, face: w.face })); th.wolves = null; th.mode = "walk"; pickThiefStep(th); trailPack(th, 0); }
    }
  }
  spreadWolves();
  // the shepherd can't walk through a hound
  for (const th of thieves) if (th.who === "dog") { const hd = dist(th, hero); if (hd < .7 && hd > 0) { hero.vx += (hero.x - th.x) / hd * 4; hero.vy += (hero.y - th.y) / hd * 4; } }
  // Cernunnos's circle keeps goats calm: they can't be scared there
  if (cern) for (const g of goats) if (g.st !== "dead" && inCalm(g)) g.fear = 0;

  // Persephone strolls the paths in summer; goats in her circle multiply
  if (per) {
    per.poseT = Math.max(0, per.poseT - dt);
    if (!per.gone) {
      if (per.poseT <= 0) {
        const gx = per.tx + .5, gy = per.ty + .5, dx = gx - per.x, dy = gy - per.y, d = Math.hypot(dx, dy), mv = L.persephone.speed * dt * groundPace(per);
        if (d <= mv) { per.x = gx; per.y = gy; pickPerStep(); } else { per.x += dx / d * mv; per.y += dy / d * mv; }
      }
      const P = L.persephone, near = flock.filter(g => dist(g, per) < P.radius && canHear(per, g));   // Kelly's rule: only goats you bring her
      if (near.length && per.born < P.max && (per.spawnT -= dt) <= 0) {
        per.spawnT = P.every; per.born++; per.poseT = 1.2;
        const m = near[(Math.random() * near.length) | 0], a = Math.random() * 6.28;
        const kid = { x: m.x, y: m.y, fear: 0, st: "follow", t: 0, face: -m.face || 1, grace: 1.2, stuck: 0 };
        goatMove(kid, Math.cos(a) * .3, Math.sin(a) * .3); goats.push(kid); flock.push(kid);
        for (let k = 0; k < 6; k++) puffs.push({ x: kid.x, y: kid.y, vx: Math.cos(k * 1.05) * 1.2, vy: Math.sin(k * 1.05) * 1.2 - .8, life: .7 });
        pop(kid.x, kid.y, "+1 goat!"); say("Persephone blessed your herd with a new goat!"); updateHud();
      }
    }
  }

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
    // the song
    // any goat her circle touches runs to her (only the pen and shrines keep them safe)
    if (siren && (g.st === "follow" || g.st === "idle") && g.grace <= 0 && !safeTile(tile)
        && dist(g, siren) < L.siren.radius) {
      g.st = "lured"; const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
      pop(g.x, g.y, "♪"); say("A goat is running to the Siren! Touch it to pull it back.");
    }
    if (g.st !== "lured" && g.st !== "fainted") g.fear = Math.max(0, Math.min(100, g.fear - (tile === "shrine" ? TUNE.shrineRate : TUNE.calmRate) * dt));

    if (g.st === "fainted") {
      if ((g.t -= dt) <= 0) { g.st = "idle"; g.fear = 25; }
      continue;
    }
    if (g.fear >= 100) { faint(g, TUNE.faintTime); continue; }
    if (g.st === "called") {
      const c = g.caller, f = c.field, gi = idx(g.x, g.y);
      if (dist(g, c) < L.cern.radius * .7 || (g.t -= dt) <= 0) { g.st = "idle"; g.fear = 0; continue; }
      let tx = c.x, ty = c.y, best = f.get(gi) ?? 99;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = gi + dy * W + dx; if (f.has(n) && f.get(n) < best) { best = f.get(n); tx = n % W + .5; ty = ((n / W) | 0) + .5; } }
      const dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy) || 1, mv = Math.min(d, TUNE.lureSpeed * .7 * dt * groundPace(g));
      goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .02) g.face = Math.sign(dx);
      continue;
    }
    if (g.st === "stolen") {
      const th = g.thief, n = goats.filter(o => o.st === "stolen" && o.thief === th).indexOf(g);
      const tx = th.x - Math.cos(time * .8 + n * 1.3) * (.7 + n * .15), ty = th.y + Math.sin(time * .8 + n * 1.3) * (.5 + n * .1);
      const dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy);
      if (d > .02) { const mv = Math.min(d, TUNE.goatSpeed * .6 * dt * groundPace(g)); goatMove(g, dx / d * mv, dy / d * mv); g.face = Math.sign(dx) || g.face; }
      if ((g.t -= dt) <= 0) { g.st = "scatter"; g.spot = scatterSpot(g); g.t = 4; pop(g.x, g.y, "scatter!"); }
      continue;
    }
    if (g.st === "scatter") {
      const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy);
      if (d > .05) { const mv = Math.min(d, TUNE.goatSpeed * .7 * dt * groundPace(g)); goatMove(g, dx / d * mv, dy / d * mv); g.face = Math.sign(dx) || g.face; }
      if (d <= .05 || (g.t -= dt) <= 0) { g.st = "idle"; g.grace = 2; }
      continue;
    }
    if (g.st === "lured") {
      const tg = lureTarget(g), dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy) || 1;
      const mv = Math.min(d, TUNE.lureSpeed * dt * groundPace(g));
      goatMove(g, dx / d * mv, dy / d * mv);
      g.face = Math.sign(dx) || g.face;
      if (dist(g, siren) < TUNE.eatRange) {
        kill(g, "was eaten by the Siren", "siren"); siren.eatT = 1.4; shake = .5;
        popups.push({ x: siren.x, y: siren.y - .4, t: "CHOMP!", life: 1.4, big: true });
        for (let i = 0; i < 8; i++) puffs.push({ x: g.x, y: g.y, vx: Math.cos(i * .785) * 1.6, vy: Math.sin(i * .785) * 1.6 - .6, life: .8 });
        continue;
      }
      if (dist(g, hero) < TUNE.grabRange && !heroInSong()) { g.st = "follow"; g.grace = TUNE.grace; flock.push(g); pop(g.x, g.y, "got you"); }
      continue;
    }
    if (g.st === "idle" && dist(g, hero) < TUNE.pickup && hero.lift < .5) { g.st = "follow"; flock.push(g); pop(g.x, g.y, "baa"); }
    if (g.st === "follow") {
      const home = tileAt(hero.x, hero.y) === "pen";
      const tgt = home ? hero : trailPoint((flock.indexOf(g) + 1) * TUNE.followGap);
      const dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
      if (d > .01) { const mv = Math.min(d, TUNE.goatSpeed * dt * groundPace(g) * Math.min(1, d * 2)); goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
      if (tileAt(g.x, g.y) === "shrine") { teleport(g); continue; }
      if (tileAt(g.x, g.y) === "pen") {
        flock.splice(flock.indexOf(g), 1); pop(g.x, g.y, "saved!");
        g.spot = penSpot(); g.st = "saved"; continue;
      }
      if (dist(g, hero) > TUNE.loseTrail) {
        g.st = "idle"; flock.splice(flock.indexOf(g), 1); pop(g.x, g.y, "baa?");
        const fenceNear = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([ox, oy]) => tileAt(g.x + ox, g.y + oy) === "fence");
        say(fenceNear ? "Goats can't jump fences. Go back the long way." : "A goat lost the trail. Go back for it.");
      }
    }
  }
  updateHud();
  const saved = goats.filter(g => g.st === "saved").length, dead = goats.filter(g => g.st === "dead").length;
  // the level ends once every goat is in the pen or gone; the score is the count saved
  if (saved + dead === goats.length) finish(saved > 0);
}

function moveAxis(o, ax, d, r, blocks, bounce) {
  o[ax] += d;
  const x0 = Math.floor(o.x - r), x1 = Math.floor(o.x + r), y0 = Math.floor(o.y - r), y1 = Math.floor(o.y + r);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!blocks(tileAt(tx, ty))) continue;
    const v = bounce ? (ax === "x" ? o.vx : o.vy) : 0;
    if (ax === "x") o.x = d > 0 ? tx - r - 1e-4 : tx + 1 + r + 1e-4; else o.y = d > 0 ? ty - r - 1e-4 : ty + 1 + r + 1e-4;
    if (bounce) { if (ax === "x") o.vx = 0; else o.vy = 0; }   // slide along the hedge instead of bouncing off it
    return Math.abs(v);
  }
  return 0;
}
const MAGIC = 4.2;
// the pack's two followers trail the leader while it walks as one
function trailPack(th, dt) {
  if (!th.f) th.f = [{ x: th.x, y: th.y }, { x: th.x, y: th.y }];
  let lead = th;
  const gap = wolfGap();
  for (const f of th.f) { const dx = lead.x - f.x, dy = lead.y - f.y, d = Math.hypot(dx, dy); if (d > gap) { const mv = Math.min(d - gap, (L.dog.speed + .4) * dt * 2); f.x += dx / d * mv; f.y += dy / d * mv; } if (Math.abs(dx) > .01) f.face = Math.sign(dx); lead = f; }
}
// Kelly (Dec 23): "it seems like the dogs are a little on top of each other. So can you spread them out when they run around?"
// Dec 24, AI assumption: wolves keep about one tile apart (L.dog.spread, tiles; 1 if a map leaves it out), walking as a pack,
// howling, hunting, eating and regrouping, and wolves of different packs keep apart too. Each frame any two wolves closer than
// that are pushed apart. The wolf that leads (the walking pack's leader, the hunter nearest the hunted goat, the eater, the
// first wolf home) holds its ground and the others make room, so the chase and the bite work as before.
const wolfGap = () => L.dog.spread || 1;
function spreadWolves() {
  const all = [];
  for (const th of thieves) if (th.who === "dog") {
    if (th.wolves) {
      let lead = th.wolves[0];
      if (th.mode === "hunt" && th.prey) { let bd = 1e9; for (const w of th.wolves) if (!w.gone) { const d = dist(w, th.prey); if (d < bd) { bd = d; lead = w; } } }
      if (th.mode === "eat" && th.eater) lead = th.eater;
      for (const w of th.wolves) all.push({ o: w, fixed: w === lead });
    } else {
      all.push({ o: th, fixed: true });
      for (const f of th.f || []) all.push({ o: f, fixed: false });
    }
  }
  const gap = wolfGap();
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
    const A = all[a], B = all[b]; let dx = B.o.x - A.o.x, dy = B.o.y - A.o.y, d = Math.hypot(dx, dy);
    if (d >= gap) continue;
    if (d < 1e-3) { const ang = (a * 2.4 + b * 1.3); dx = Math.cos(ang); dy = Math.sin(ang); d = 1; } else { dx /= d; dy /= d; }
    const push = gap - Math.min(d, gap), wa = A.fixed && !B.fixed ? 0 : !A.fixed && B.fixed ? 1 : .5;
    A.o.x -= dx * push * wa; A.o.y -= dy * push * wa; B.o.x += dx * push * (1 - wa); B.o.y += dy * push * (1 - wa);
  }
  // the pack leader's own position (th.x) follows whoever leads the hunt, as before
  for (const th of thieves) if (th.who === "dog" && th.wolves && th.mode === "hunt") { const lead = th.wolves.find(w => !w.gone) || th.wolves[0]; th.x = lead.x; th.y = lead.y; }
}
function regroup(th) {
  if (!th.wolves) th.wolves = [{ x: th.x, y: th.y, face: 1 }, ...(th.f || [{ x: th.x, y: th.y }, { x: th.x, y: th.y }]).map(f => ({ x: f.x, y: f.y, face: 1 }))];
  let best = null, bd = 1e9;
  for (const c of th.home) { const cx = c % W + .5, cy = ((c / W) | 0) + .5, d = Math.hypot(cx - th.x, cy - th.y); if (d < bd) { bd = d; best = { x: cx, y: cy }; } }
  th.home2 = best || { x: th.x, y: th.y }; th.mode = "regroup"; th.prey = null;
}
// Cernunnos calls the goats near him (by the paths) into his circle
function callGoats(c) {
  const s0 = idx(c.x, c.y), d = new Map([[s0, 0]]), q = [s0];
  for (let k = 0; k < q.length; k++) { const cc = q[k], cx = cc % W, cy = (cc / W) | 0; if (d.get(cc) >= L.cern.call) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (cy + dy) * W + cx + dx; if (!d.has(n) && !goatBlocks(grid[n])) { d.set(n, d.get(cc) + 1); q.push(n); } } }
  c.field = d; let n = 0;
  for (const g of goats) {
    if (!(g.st === "follow" || g.st === "idle" || g.st === "fainted" || g.st === "scatter") || !d.has(idx(g.x, g.y))) continue;
    const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
    g.st = "called"; g.fear = 0; g.caller = c; g.t = 6; n++;
  }
  if (n) say(`${n} goat${n === 1 ? "" : "s"} heard Cernunnos and ran to his circle. Pick them up there.`);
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
function teleport(g) {
  const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
  for (let k = 0; k < 6; k++) puffs.push({ x: g.x, y: g.y, vx: Math.cos(k * 1.05) * 1.2, vy: Math.sin(k * 1.05) * 1.2 - .8, life: .7 });
  pop(g.x, g.y, "to the pen!");
  const sp = penSpot(); g.st = "saved"; g.spot = sp; g.x = sp.x; g.y = sp.y;
  for (let k = 0; k < 6; k++) puffs.push({ x: g.x, y: g.y, vx: Math.cos(k * 1.05) * 1.2, vy: Math.sin(k * 1.05) * 1.2 - .8, life: .7 });
}
function thud() {
  shake = .25; say("Thud! Easy on the hedges.");
  for (const g of flock) if (dist(g, hero) < TUNE.thudRange) g.fear += TUNE.thudFear * (1 - dist(g, hero) / TUNE.thudRange / 1.5);
}
function faint(g, secs, quiet) {
  g.st = "fainted"; g.t = secs; g.tMax = secs; g.fear = 100;
  const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
  pop(g.x, g.y, "faint!");
  if (quiet) return;
  say("A goat fainted. It'll get back up in a moment.");
  for (const o of goats) if (o !== g && (o.st === "follow" || o.st === "idle") && dist(o, g) < TUNE.startleRange) o.fear += TUNE.startle;
}
function kill(g, why, cause) {
  g.st = "dead"; g.t = 0; lastCause = cause; shake = .35;
  const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
  say(`Oh no, a goat ${why}.`);
}

function updateHud() {
  hud.saved.textContent = goats.filter(g => g.st === "saved").length;
  hud.alive.textContent = goats.filter(g => g.st !== "dead").length;
  hud.total.textContent = goats.length;
  const s = Math.max(0, Math.ceil(seasonT));
  $("seasonName").parentNode.hidden = L.seasons === false;
  $("seasonName").textContent = season === "summer" ? "Summer" : "Winter";
  $("seasonTime").textContent = `${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}`;
  const lt = Math.max(0, Math.ceil(levelT)); $("levelTime").textContent = `${(lt / 60) | 0}:${String(lt % 60).padStart(2, "0")}`;
  $("levelTime").parentNode.classList.toggle("low", lt <= 15);
  const ic = ASSETS[season].icon; if (!$("seasonIcon").src.endsWith(ic)) $("seasonIcon").src = ic;
}

// ---------- drawing ----------
function resize() {
  const st = $("stage"), dpr = Math.min(devicePixelRatio || 1, 2);
  const availW = (rot ? innerHeight : innerWidth) - (isPhone() ? 30 : 0);
  const wrapW = Math.min(st.clientWidth - 16, availW);
  const availH = (rot ? innerWidth : innerHeight) - st.offsetTop - (isPhone() ? 40 : 70);
  // Kelly's ask: zoom in so the art is bigger; the view scrolls with the shepherd and a
  // little map shows the whole maze. About 13 x 8 tiles in view is AI assumption.
  const fitT = Math.floor(Math.min(wrapW / W, availH / H));
  T = Math.max(10, fitT, Math.min(96, Math.floor(Math.min(wrapW / 13, availH / 8))));
  VW = Math.min(W * T, Math.floor(wrapW)); VH = Math.min(H * T, Math.floor(availH));
  cv.style.width = VW + "px"; cv.style.height = VH + "px";
  cv.width = VW * dpr; cv.height = VH * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  aimCamera(1);
}
let VW = 400, VH = 300, cam = { x: 0, y: 0, z: 1 };
// where the camera wants to be: on the shepherd during play, or on the intro's subject
function camTarget() {
  if (state === "intro" && INTRO[intro.i]) return INTRO[intro.i].view();
  if (state === "play" && per && per.scene) { const cl0 = (v, view, world) => world <= view ? world / 2 : Math.max(view / 2, Math.min(world - view / 2, v)); return { x: cl0(per.x * T, VW, W * T), y: cl0(per.y * T, VH, H * T), z: 1 }; }
  const cl = (v, view, world) => world <= view ? world / 2 : Math.max(view / 2, Math.min(world - view / 2, v));
  return { x: cl(hero.x * T, VW, W * T), y: cl(hero.y * T, VH, H * T), z: 1 };
}
const overview = () => ({ x: W * T / 2, y: H * T / 2, z: Math.min(1, VW / (W * T), VH / (H * T)) });
const focus = (o, z = .85) => o ? { x: o.x * T, y: o.y * T, z } : overview();
function aimCamera(k) {
  if (!hero || !grid) return;
  const t = camTarget(); cam.x += (t.x - cam.x) * k; cam.y += (t.y - cam.y) * k; cam.z += (t.z - cam.z) * k;
}
function drawMiniMap() {
  if ((VW >= W * T && VH >= H * T) || state === "intro") return;   // the whole maze already shows
  const c = Math.max(3, Math.floor(Math.min(VW * .26 / W, VH * .34 / H))), mw = W * c, mh = H * c, mx = VW - mw - 8, my = 8;
  const winter = season === "winter";
  const col = { wall: winter ? "#4d5a4a" : "#3f7a2c", floor: winter ? "#eef1f4" : "#efc27a", mud: winter ? "#a9d3ee" : "#7a4a2a", pond: winter ? "#bfe3f5" : "#2f8fd0", fence: "#a5642c", shrine: "#b07ad8", pen: "#e9b23a" };
  ctx.save(); ctx.globalAlpha = .9; ctx.fillStyle = "#0b0805"; ctx.fillRect(mx - 3, my - 3, mw + 6, mh + 6);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { ctx.fillStyle = PUSHW.has(y * W + x) ? PUSHW.miniColor : col[grid[y * W + x]] || col.floor; ctx.fillRect(mx + x * c, my + y * c, c, c); }
  const dot = (o, r, f) => { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(mx + o.x * c, my + o.y * c, r, 0, 7); ctx.fill(); ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1; ctx.stroke(); };
  for (const g of goats) if (g.st !== "dead") dot(g, Math.max(1.5, c * .35), g.st === "lured" || g.st === "stolen" ? "#ff7aa8" : "#ffffff");
  if (siren) dot(siren, Math.max(2.5, c * .55), "#e8335f");
  for (const th of thieves) dot(th, Math.max(2.5, c * .55), th.who === "cern" ? "#4caf50" : "#5fe0c8");
  if (per && !per.gone) dot(per, Math.max(2.5, c * .55), "#7ccf5a");
  dot(hero, Math.max(3, c * .6), "#2c55c9");
  ctx.globalAlpha = 1; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
  const vw = VW / cam.z / T, vh = VH / cam.z / T;
  ctx.strokeRect(mx + (cam.x / T - vw / 2) * c, my + (cam.y / T - vh / 2) * c, vw * c, vh * c);
  ctx.restore();
}
addEventListener("resize", window.TERRAIN && TERRAIN.steer && TERRAIN.steer.calm ? TERRAIN.steer.calm(layout) : layout);   // Dec 27: the bars showing or hiding don't reshape a maze being played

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

function drawTiles() {
  const A = ASSETS[season], floors = [].concat(A.floor), mud = art(A.mud), fence = art(A.fence), shrine = art(A.shrine), hedges = [].concat(A.hedge);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = PUSHW.has(y * W + x) ? PUSHW.under(y * W + x) : grid[y * W + x], px = x * T, py = y * T;   // a pushable wall: its floor here, the wall after the tiles
    const floor = k === "mud" && mud ? mud : art(floors[tileHash(x, y) % floors.length]);
    if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = season === "summer" ? "#dacf64" : "#eaf1f6"; ctx.fillRect(px, py, T + .5, T + .5); }
    if (k === "wall") {
      if (L.map[y][x] === "X") {   // maze kit obstacle (X): a prop that blocks everyone, on the path
        const pr = [].concat(A.prop || []); shadow(px + T / 2, py + T * .84, T * .42);
        drawFit(art(pr[tileHash(x, y) % pr.length]), px - T * .06, py - T * .12, T * 1.12, T * 1.12); continue;
      }
      ctx.fillStyle = A.hedgeBase; ctx.fillRect(px, py + T * .15, T + .5, T * .75);
      const edge = A.border && (x === 0 || y === 0 || x === W - 1 || y === H - 1);   // a border art, when a level has one, rings the maze
      drawFit(edge ? art(A.border) : art(hedges[tileHash(x, y) % hedges.length]), px - T * .04, py - T * .02, T * 1.08, T * 1.04);
    }
  }
  // the pond is squared to the tiles: water in summer, ice in winter, inked on its outer edges
  for (const p of ponds) {
    const big = art(ASSETS[season]["pond" + p.size]);
    if (big) drawFit(big, p.x * T - T * .1, p.y * T - T * .12, p.w * T + T * .2, p.h * T + T * .24);
    else for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) drawPondTile(x, y);
  }
  if (penBox) { const p = penBox; drawFit(art(A.pen), p.x * T, p.y * T, p.w * T, p.h * T); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = grid[y * W + x], px = x * T, py = y * T;
    if (k === "shrine") drawFit(shrine, px - T * .08, py - T * .28, T * 1.16, T * 1.2);
    if (k === "fence" && L.map[y][x] === "V" && art(A.fenceV)) {
      // Kelly's V fence (AI assumption: it marks a fence where the path bends)
      drawFit(art(A.fenceV), px - T * .1, py - T * .2, T * 1.2, T * 1.2);
    } else if (k === "fence" && fence) {
      // Kelly's fence is drawn face-on, so it stays upright on both kinds of path
      TERRAIN.drawFence(ctx, fence, art(A.fenceAlong), px, py, T, TERRAIN.fenceAlong(tileAt, x, y));   // fence v2 (Dec 23, AI assumption)
    }
  }
  PUSHW.draw(ctx, T, art(PUSH_ART));   // pushable walls (Dec 25)
}

function drawPondTile(x, y) {
  const im = art(ASSETS[season].pond), px = x * T, py = y * T;
  if (!im) { ctx.fillStyle = season === "winter" ? "#cfe9f5" : "#58bfe6"; ctx.fillRect(px, py, T + .5, T + .5); return; }
  // Kelly's pond art is one tile with a stone rim. Each quarter of a tile takes the rim
  // from the art where it touches land, and plain water from the middle where it doesn't.
  const iw = im.width, ih = im.height, h = T / 2;
  const open = (dx, dy) => tileAt(x + dx, y + dy) === "pond";
  for (const qy of [0, 1]) for (const qx of [0, 1]) {
    const dx = qx ? 1 : -1, dy = qy ? 1 : -1;
    const sx = open(dx, 0) ? iw * .3 : (qx ? iw / 2 : 0);
    const sy = open(0, dy) ? ih * .3 : (qy ? ih / 2 : 0);
    ctx.drawImage(im, sx, sy, iw / 2 - (open(dx, 0) ? iw * .1 : 0), ih / 2 - (open(0, dy) ? ih * .1 : 0), px + qx * h, py + qy * h, h + .5, h + .5);
  }
  // Kelly's lily pad and flower, on about one pond tile in three
  const decor = art(ASSETS[season].pondDecor);
  if (decor && tileHash(x, y) % 3 === 0) drawFit(decor, px + T * .18, py + T * .3, T * .64, T * .4);
}
function shadow(x, y, r) { ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * .35, 0, 0, 7); ctx.fill(); }

function drawGoat(g) {
  const x = g.x * T, foot = (g.y + .3) * T, h = T * (g.st === "fainted" ? .6 : .82);
  const key = g.st === "dead" ? null : g.st === "fainted" ? "faint" : (g.st === "lured" || g.fear > 55) ? "scared" : "calm";
  if (g.st === "dead") return;
  shadow(x, foot, T * .3);
  const moving = (g.st === "follow" || g.st === "lured" || g.st === "shrine" || g.st === "stolen" || g.st === "scatter") && Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002;
  g.lx = g.x; g.ly = g.y;
  const im = key === "faint" ? sprite("goatFaint") : key === "scared" ? sprite("goatScared") : moving ? sprite("goatWalk", time + g.x * .13) : sprite("goatIdle");
  const bob = 0;
  const jit = key === "scared" ? Math.sin(time * 60) * T * .025 : 0;
  if (!drawFeet(im, x + jit, foot - bob, h, g.face < 0)) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, foot - h / 2, h / 3, 0, 7); ctx.fill(); }
  if (g.st === "idle") { ctx.fillStyle = "#1d1b18"; ctx.globalAlpha = .5 + .5 * Math.sin(time * 4); ctx.font = `700 ${T * .32}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.fillText("?", x, foot - h - T * .05); ctx.globalAlpha = 1; ctx.textAlign = "start"; }
  if (g.st === "stolen") { ctx.fillStyle = g.thief.who === "pan" ? "#b7791f" : "#7b3fa0"; ctx.font = `700 ${T * .34}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.fillText("♫", x + Math.sin(time * 6) * T * .15, foot - h - T * .05); ctx.textAlign = "start"; }
  if (g.st === "lured") { ctx.fillStyle = "#c2185b"; ctx.font = `700 ${T * .34}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.fillText("♪", x + Math.sin(time * 6) * T * .15, foot - h - T * .05); ctx.textAlign = "start"; }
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

function drawSiren() {
  if (!siren) return;
  const x = siren.x * T, y = siren.y * T, R = L.siren.radius * T, singing = siren.mode === "sing";
  // song radius
  ctx.save();
  ctx.fillStyle = singing ? "rgba(214,40,110,0.14)" : "rgba(120,40,80,0.05)"; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
  ctx.setLineDash([T * .25, T * .18]); ctx.lineDashOffset = -time * T * (singing ? 1.2 : .2);
  ctx.strokeStyle = singing ? "rgba(150,30,70,0.75)" : "rgba(150,30,70,0.25)"; ctx.lineWidth = Math.max(2, T / 14); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke();
  ctx.restore();
  if (singing) {
    ctx.fillStyle = "#1d1b18"; ctx.font = `700 ${T * .5}px Inter, sans-serif`; ctx.textAlign = "center";
    for (let i = 0; i < 4; i++) { const a = time * .9 + i * 1.57, rr = R * (.45 + .4 * ((time * .5 + i * .25) % 1)); ctx.globalAlpha = .75; ctx.fillText(i % 2 ? "♪" : "♫", x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.globalAlpha = 1; ctx.textAlign = "start";
  }
  // the pull: a wavy ribbon of song from her to every goat she has hooked
  for (const g of goats) if (g.st === "lured") {
    const gx = g.x * T, gy = g.y * T, d = Math.hypot(gx - x, gy - y), n = Math.max(6, d / (T * .2));
    ctx.save(); ctx.strokeStyle = "rgba(194,24,91,0.8)"; ctx.lineWidth = Math.max(2, T / 12); ctx.setLineDash([T * .18, T * .12]); ctx.lineDashOffset = time * T * 2;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const k = i / n, w = Math.sin(k * 9 - time * 10) * T * .12 * Math.sin(k * Math.PI); ctx[i ? "lineTo" : "moveTo"](x + (gx - x) * k - (gy - y) / d * w, y - T * .3 * (1 - k) + (gy - y) * k + (gx - x) / d * w); }
    ctx.stroke(); ctx.restore();
  }
  const near = goats.some(g => g.st === "lured" && dist(g, siren) < TUNE.chompRange);
  const pulling = goats.some(g => g.st === "lured");
  const pose = state !== "play" ? "sirenIdle" : siren.eatT > 0 ? "sirenEat" : near ? "sirenChomp" : pulling ? "sirenSing" : singing ? "sirenWander" : "sirenIdle";
  shadow(x, y + T * .38, T * .4);
  const bob = singing ? Math.sin(time * 5) * T * .04 : 0;
  const big = siren.eatT > 0 ? 1 + .18 * Math.sin(Math.min(1, (1.4 - siren.eatT) * 3) * Math.PI) : 1;
  const flipH = pose === "sirenWander" && siren.x < (siren.lx ?? siren.x) - .001;   // her wander art faces right
  siren.lx = siren.x;
  drawFeet(sprite(pose, time), x, y + T * .45 + bob, T * 1.55 * big, flipH);
}

function drawThief(th) {
  const x = th.x * T, y = th.y * T, P = L[th.who];
  if (th.who === "cern") {
    const R = P.radius * T;
    ctx.save(); ctx.fillStyle = "rgba(90,170,60,0.14)"; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = time * T * .5; ctx.strokeStyle = "rgba(50,120,30,0.7)"; ctx.lineWidth = Math.max(2, T / 14);
    ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke(); ctx.restore();
    if (th.mode === "magic") {
      const e = MAGIC - th.t;   // 0 to .7: he poofs; .7 to 1.2: the animals pop in; then they stay while goats come
      if (e < .7) { const k = e / .7; shadow(x, y + T * .38, T * .4); drawFeet(sprite("cern"), x, y + T * .45, T * 1.7 * (1 + k * .2), false, 1 - k); return; }
      const pop = Math.min(1, (e - .7) / .5), sc = pop < 1 ? Math.sin(pop * Math.PI * .5) * 1.12 : 1 + .03 * Math.sin(time * 4);
      const ring = Math.min(1, (e - .7) / 1.4);
      ctx.save(); ctx.strokeStyle = `rgba(240,200,60,${.8 * (1 - ring)})`; ctx.lineWidth = Math.max(3, T / 8); ctx.beginPath(); ctx.arc(x, y, L.cern.call * T * .9 * ring, 0, 7); ctx.stroke(); ctx.restore();
      const fade = th.t < .4 ? th.t / .4 : 1;
      drawFeet(sprite("cernMagic"), x, y + T * .5, T * 2.6 * sc, false, fade); return;
    }
    const mv = Math.hypot(th.x - (th.lx ?? th.x), th.y - (th.ly ?? th.y)) > .0005, flip = th.x < (th.lx ?? th.x) - .0005; th.lx = th.x; th.ly = th.y;
    shadow(x, y + T * .38, T * .4);
    drawFeet(sprite(mv && state === "play" ? "cernWalk" : "cern", time), x, y + T * .45, T * 1.7, flip);
    return;
  }
  // the wolf pack: three see-through ghost wolves, fainter while Cernunnos has them quiet
  const alpha = th.calmT > 0 ? .4 : .88;
  const wolf = (o, key, flip, sc = 1) => { shadow(o.x * T, o.y * T + T * .38, T * .38 * sc); drawFeet(sprite(key, time + (o.side || 0) * .3), o.x * T, o.y * T + T * .45, T * 1.2 * sc, flip, alpha); };
  if (th.wolves) {
    for (const w of th.wolves) {
      if (th.mode === "hunt" && th.prey && !w.gone) { ctx.save(); ctx.strokeStyle = "rgba(95,224,200,0.5)"; ctx.lineWidth = Math.max(2, T / 14); ctx.setLineDash([T * .18, T * .12]); ctx.lineDashOffset = time * T * 3; ctx.beginPath(); ctx.moveTo(w.x * T, w.y * T); ctx.lineTo(th.prey.x * T, th.prey.y * T); ctx.stroke(); ctx.restore(); }
      wolf(w, th.mode === "eat" ? (w === th.eater ? "dogEat" : "dogHowl") : "dogRun", (w.face || 1) < 0);
    }
    return;
  }
  const mv = Math.hypot(th.x - (th.lx ?? th.x), th.y - (th.ly ?? th.y)) > .0005, flip = th.x < (th.lx ?? th.x) - .0005; th.lx = th.x; th.ly = th.y;
  if (th.f) for (let k = th.f.length - 1; k >= 0; k--) wolf(th.f[k], th.mode === "howl" ? "dogHowl" : mv && state === "play" ? "dogWalk" : "dog", (th.f[k].face || 1) < 0, .85);
  wolf(th, th.mode === "howl" ? "dogHowl" : mv && state === "play" ? "dogWalk" : "dog", (mv && state === "play") && flip);
}
function drawPersephone() {
  const x = per.x * T, y = per.y * T, sc = per.scene, P = L.persephone;
  if (!sc && !per.gone) {
    const R = P.radius * T;
    ctx.save(); ctx.fillStyle = "rgba(120,190,70,0.14)"; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = time * T * .6; ctx.strokeStyle = "rgba(60,130,40,0.7)"; ctx.lineWidth = Math.max(2, T / 14);
    ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke(); ctx.restore();
    ctx.fillStyle = "#d9577a"; ctx.font = `700 ${T * .42}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.globalAlpha = .8;
    for (let i = 0; i < 3; i++) { const a = -time * .6 + i * 2.09; ctx.fillText("✿", x + Math.cos(a) * R * .8, y + Math.sin(a) * R * .8); }
    ctx.globalAlpha = 1; ctx.textAlign = "start";
  }
  let key = "persephone", h = T * 1.35, flip = false;
  if (sc && sc.k === "leave" && sc.t < 2) { key = sc.t < 1 ? "hadesA" : "hadesB"; h = T * 1.75; }
  else if (sc && sc.k === "leave") { key = "hadesPoof"; h = T * 1.7 * (1 + (sc.t - 2) * .3); }
  else if (sc && sc.k === "back") { const p = sc.t < .7; key = p ? "hadesPoof" : "comesBack"; h = T * (p ? 1.7 * (1.3 - sc.t * .4) : 1.7); }
  else if (per.poseT > 0) { key = "spawnGoats"; h = T * 1.6; }
  else { const mv = Math.hypot(per.x - (per.lx ?? per.x), per.y - (per.ly ?? per.y)) > .0005; if (mv) { key = "persephoneWalk"; flip = per.x < per.lx - .0005; } }
  per.lx = per.x; per.ly = per.y;
  const fade = sc && sc.k === "leave" && sc.t >= 2 ? Math.max(0, 1 - (sc.t - 2) / .9) : sc && sc.k === "back" ? Math.min(1, sc.t * 4) : 1;
  shadow(x, y + T * .38, T * .38);
  drawFeet(sprite(key, time), x, y + T * .45, h, flip, fade);
}

function drawFlip() {
  if (flipFx <= 0) return;
  const k = flipFx / 1.4;
  ctx.fillStyle = season === "winter" ? `rgba(225,240,250,${.55 * k})` : `rgba(255,235,150,${.45 * k})`; ctx.fillRect(0, 0, W * T, H * T);
}

function draw() {
  ctx.fillStyle = "#2f4a22"; ctx.fillRect(0, 0, VW, VH);
  ctx.save();
  ctx.translate(VW / 2, VH / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  if (shake > 0) ctx.translate((Math.random() - .5) * T * .25, (Math.random() - .5) * T * .25);
  drawTiles();
  ctx.fillStyle = ASSETS[season].tint; ctx.fillRect(0, 0, W * T, H * T);
  const things = goats.filter(g => g.st !== "dead").map(g => ({ y: g.y, d: () => drawGoat(g) }));
  things.push({ y: hero.y + .01, d: drawHero });
  if (siren) things.push({ y: siren.y, d: drawSiren });
  for (const th of thieves) things.push({ y: th.y, d: () => drawThief(th) });
  if (per && (!per.gone || per.scene)) things.push({ y: per.y, d: drawPersephone });
  things.sort((a, b) => a.y - b.y).forEach(t => t.d());
  ctx.font = `600 ${Math.max(11, T * .34)}px Inter, system-ui, sans-serif`; ctx.textAlign = "center";
  for (const f of puffs) { ctx.globalAlpha = Math.max(0, f.life / .8); ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x * T, f.y * T, T * .14 * (1.6 - f.life), 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (const p of popups) {
    ctx.globalAlpha = Math.min(1, p.life);
    if (p.big) { ctx.save(); ctx.font = `800 ${T * .7}px Inter, system-ui, sans-serif`; ctx.lineWidth = T * .12; ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#e8335f"; const yy = (p.y - 1.3 - (1.4 - p.life) * .4) * T; ctx.strokeText(p.t, p.x * T, yy); ctx.fillText(p.t, p.x * T, yy); ctx.restore(); continue; }
    ctx.fillStyle = "#1d1b18"; ctx.fillText(p.t, p.x * T, (p.y - .9 - (1.2 - p.life) * .6) * T);
  }
  ctx.globalAlpha = 1; ctx.textAlign = "start";
  drawFlip();
  ctx.restore(); ctx.save();
  drawMiniMap(); drawIntro();
  if (stick) { ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(stick.x, stick.y, 40, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(stick.cx, stick.cy, 14, 0, 7); ctx.stroke(); }
  ctx.restore();
}

// ---------- loop ----------
let prev = performance.now();
function frame(now) {
  const dt = window.levelPaused ? 0 : Math.min(.05, (now - prev) / 1000); prev = now;   // paused while the Menu is open (nav.js)
  if (state === "play") { if (dt) step(dt); } else time += dt;
  if (state === "intro" && (intro.t += dt) > INTRO_SECS) nextIntro();
  aimCamera(Math.min(1, dt * 8));
  shake = Math.max(0, shake - dt);
  for (const p of popups) p.life -= dt; popups = popups.filter(p => p.life > 0);
  for (const f of puffs) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; } puffs = puffs.filter(f => f.life > 0);
  draw();
  requestAnimationFrame(frame);
}
layout();
loadLevel(level); markLevel();
requestAnimationFrame(frame);
// read-only peek for testing in the console
window.GAME = { tiltEvent: e => onTilt(e), get push() { return PUSHW; }, get state() { return state; }, get grid() { return grid; }, get W() { return W; }, get H() { return H; }, get penBox() { return penBox; }, heroBlocks: t => heroBlocks(t), goatBlocks: t => goatBlocks(t), get hero() { return hero; }, get goats() { return goats; }, get flock() { return flock; }, get season() { return season; }, get siren() { return siren; }, get per() { return per; }, get thieves() { return thieves; }, step, go };
}
