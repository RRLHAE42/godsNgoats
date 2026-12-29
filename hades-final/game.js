{
// ============================================================
//  HADES, THE FINAL LEVEL (Dec 29). Built on Persephone's final level (persephone/game.js, branch persephone-final-level): the same
//  thumb controls, speech, treats, walls that move on every bump, fences, pen and gate, hints, prompts and both end screens, with
//  Hades' own rules. The Cerberus boss comes from hades-cerberus/god.js, moved onto this engine and onto Kelly's final art.
//  Kelly (Dec 29, 2:59 PM): "I updated Cerberus so you can see what happens when he wakes up. If you can add all that to the Hades
//   level, and build that one out for me to play and test."
//  Her rules for this level (her words):
//   - "It's just growth or no growth for her presence, and the growth is literal to her radius and presence. It's not seasonal."
//     Goats are teal skeletons and turn into the rust goat with the teal blanket only inside Persephone's circle; columns, niches
//     and hedges bloom (and glow a little) the same way, with only a couple of flowers at her feet.
//   - "I want the level to start in faded darkness with all the torches out, and then I want Hades to use his power up to turn them on".
//   - The pen and the start far right, Cerberus in the middle, Hades mostly alone in his palace and sometimes with Persephone, the
//     honey cake in his house: "that's what you need for the dog."
//   - Cerberus "goes and picks them up one at a time", herds them away from the pen, "he's like your final boss". "You should feed him
//     the cake so he passes out. And then you get the [goats] back." He eats nobody.
//   - "I should be able to walk past [monsters], but the goats can't."
//   - When Hades is alone, "his heart breaks", and he goes in a puff of smoke; his smoke is teal.
//  Everything else is an AI assumption, named where it is decided (RULES.md lists them all).
// ============================================================
// ---------- tuning (tile units, seconds): Persephone's, unchanged ----------
const TUNE = {
  accel: 16, maxSpeed: 3.0, runSpeed: 4.6, friction: 7, iceFriction: 0.9, heroR: 0.26, goatR: 0.22,
  rushFear: 32, assist: 6,
  thudSpeed: 3.7, thudFear: 48, thudRange: 3.2,
  followGap: 0.72, goatSpeed: 6.5, pickup: 1.0, loseTrail: 3.4,
  calmRate: 14, shrineRate: 90, faintTime: 3.0, startle: 26, startleRange: 1.3,
  tiltMax: 22, tiltDead: 3,
  stickDead: 0.12, stickRun: 0.9
};
// ---------- Cerberus the herder: the switches (all AI assumptions; the per-map numbers are in levels.js `cerberus`) ----------
const CERB = {
  COLLECT_RANGE: 0.75,   // squares: how close he gets to a goat to take it into his herd
  PICK_PAUSE: 0.8,       // seconds he stands after taking each goat ("one at a time")
  RETHINK: 0.5,          // seconds between looks for the nearest loose goat
  HERD_GAP: 0.62,        // squares between goats in his herd, along his trail
  HERD_SNAP: 1.3,        // a herd goat farther than this from its place walks his paths to him instead
  GROWL: 1.0,            // seconds he stands and growls (his guarding picture) when you walk into his ring without the cake
  TROT_SECS: 2.2,        // ... then he trots off with his herd for this long (his run-and-bark pictures)
  TROT_PACE: 1.6,        // times his speed while he trots off
  BARK_REACH: 3.5,       // squares from you: goats following you this close scatter at his bark
  BARK_EVERY: 3,         // seconds before he can bark again
  CAKE_REACH: 0.75,      // squares: how close you walk to the honey cake to pick it up
  EAT_SECS: 1.6,         // he eats the honey cake (Kelly's picture), then falls asleep
  SLEEP_FRAMES: [0.7, 0.7],   // seconds on "yawns" and "lies down"; then "fast asleep" until he wakes
  WAKE_FRAMES: [0.8, 1.0, 0.9],   // seconds on "opens an eye", "stretches", "shakes"; then "sits happy"
  RETURN_SECS: 8,        // after he passes out his goats walk to you for up to this long (then they wait where they are)
  RETURN_PACE: 0.75      // times the goats' follow speed while they walk to you
};
const RULE = window.RULES || { CERBERUS_WAKES_HAPPY: true };
// Hades and Persephone (AI assumptions): how long each scene takes, in seconds
const SCENE = { heart: 1.8, smoke: .9, back: 1.6, kiss: 1.3, leave: .9 };
const BLOOM = { on: .4, off: .9 };   // Persephone's circle: seconds for a square to grow in, and to die back behind her (her level's numbers)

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
(function loadAll(o) { if (typeof o === "string") { if (/\.(png|svg|jpg)$/.test(o)) load(o); } else if (o && typeof o === "object") for (const k in o) loadAll(o[k]); })(ASSETS);
const SPEECH = window.SPEECH || { voices: {}, lines: {} };
for (const v of Object.values(SPEECH.voices)) for (const f of Object.values(v.faces || {})) load(f[0]);
const SHEP_FACE = ["art/shepherd/shep-front.png", .25, 0, .5, .5];
if (window.TREATS) load(TREATS.art);
let TR = null;
const tileHash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
const art = src => { const im = IMG[src]; return im && im.ok ? im : null; };
const sprite = (k, t = 0) => { const a = ASSETS.sprites[k], f = a.frames.length > 1 ? Math.floor(t * (a.fps || 6)) % a.frames.length : 0; return art(a.frames[f]); };
const frameOf = (k, i) => art(ASSETS.sprites[k].frames[Math.max(0, Math.min(ASSETS.sprites[k].frames.length - 1, i))]);

// ---------- state ----------
let level = 0, L, grid, W, H, T = 40, hero, goats, trail, flock, state = "ready";
let levelT = 0, puffs = [], phase = "alone", phaseT = 0, flipFx = 0, shake = 0, time = 0, popups = [], heroTile = -1;
let goal = 0, visit = null;
let hades = null, per = null, cerb = null, cake = null, cakeHeld = false, scene = null;   // the people; the honey cake; Hades' and Persephone's scene (the game waits)
let dark = 0, lit = true, litAt = new Map();   // the opening: how dark it is (0 to 1); whether the torches burn; when each one caught
let look = [], palaceEnd = 0, doors = null, souls = [], deco = new Map();   // what each wall square looks like; the palace's last column; the big doors; the ghosts
let usedShrines = new Set();
const keys = new Set();
const input = { kx: 0, ky: 0, tx: 0, ty: 0, sx: 0, sy: 0, ex: 0, ey: 0 };
const KIND = { "#": "wall", "T": "wall", "K": "wall", "C": "wall", "B": "wall", "I": "wall", ".": "floor", ",": "floor", "~": "mud", "F": "fence", "L": "pond", "S": "shrine", "P": "pen",
  "D": "floor", "H": "floor", "M": "floor", "h": "floor", "@": "floor", "g": "floor" };
let penBox = null;
const together = () => phase === "together";

// ---------- the pen: 4 by 4 with its fence, the gate on its LEFT side, second row (Kelly's final maps). Persephone's terrain/pens.js puts
// the gate on the right; this is the same pen turned round, with the Dec 29 pen pictures (ASSETS.pen). ----------
const PENS = {
  gateAt: b => ({ x: b.x - 1, y: b.y }),
  onRing: (b, x, y) => !!b && x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h && !(x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h),
  piece(im, x, y, flip) { if (!im) return; if (flip) { ctx.save(); ctx.translate((x + 1) * T, y * T); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, T + .5, T + .5); ctx.restore(); } else ctx.drawImage(im, x * T, y * T, T + .5, T + .5); },
  drawPen(b, k) {   // k: 0 the gate is shut, 1 it is open
    const A = ASSETS.pen, x0 = b.x - 1, y0 = b.y - 1, x1 = b.x + b.w, y1 = b.y + b.h, g = PENS.gateAt(b), fl = art(A.floor);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (fl) ctx.drawImage(fl, x * T, y * T, T + .5, T + .5);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!PENS.onRing(b, x, y) || (x === g.x && y === g.y)) continue;
      const side = x === x0 || x === x1, end = y === y0 || y === y1;
      PENS.piece(art(side && end ? (y === y0 ? A.cornerTop : A.cornerBottom) : side ? A.up : A.across), x, y, side && x === x1);
    }
    PENS.piece(art(A.gate[k < .25 ? 0 : k < .75 ? 1 : 2]), g.x, g.y, false);
  },
  // a goat going in or out can't jump the pen's fence: where it should head next to reach `to` through the gate
  viaGate(b, g, to) {
    const d = PENS.gateAt(b), line = d.x + 1, inside = o => o.x >= line, my = d.y + .5;
    if (inside(g) === inside(to) && !(to.x > line - 1 && to.y >= d.y + 1 && !inside(to))) return to;
    const lined = Math.abs(g.y - my) < .2, inDoor = g.x < line && g.x >= line - 1 && g.y < d.y + 1;
    if (inside(to)) return lined || inDoor ? { x: line + .4, y: my } : { x: line - 1.4, y: my };   // going in
    if (inside(g)) return lined ? { x: line - .6, y: my } : { x: line + .45, y: my };             // coming out
    return to;
  }
};
function box(ch) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// ---------- walls that move (terrain/terrain.js, Persephone's: every bump moves the wall) ----------
let PUSHW = null, hopT = null, mapVer = 0;
const PUSH_PLAIN = "#.,I@gT~CBKDHM";   // every other letter (pen, shrines, fences, lakes, the honey cake) must stay in reach
function makePush() {
  const keyStatic = [];
  L.map.forEach((row, y) => [...row].forEach((c, x) => { if (!PUSH_PLAIN.includes(c) && c !== "L") keyStatic.push(y * W + x); }));
  const live = () => goats.filter(g => g.st !== "saved");
  PUSHW = TERRAIN.pushWalls({ W, H, grid: () => grid, heroR: TUNE.heroR, hero: () => hero,
    bodies: () => [{ x: hero.x, y: hero.y, r: TUNE.heroR }, ...live().map(g => ({ x: g.x, y: g.y, r: TUNE.goatR })), ...pushBodies()],
    heroPass: i => !heroBlocks(grid[i]), goatPass: i => !goatBlocks(grid[i]),
    maybeOpen: () => false, dynGroup: () => null,
    floorOK: i => ["floor", "mud"].includes(grid[i]),
    goatTiles: () => live().map(g => idx(g.x, g.y)),
    homes: () => { const o = []; for (let i = 0; i < W * H; i++) if (grid[i] === "pen" || grid[i] === "shrine") o.push(i); return o; },
    icy: () => false, ice: () => {},
    bump: true, link: () => true, hop: (x, y) => { hopT = { x0: hero.x, y0: hero.y, x, y, t: 0 }; hero.vx = hero.vy = 0; },
    lean: (dx, dy) => { const [ix, iy] = moveInput(); const v = dx ? iy : ix; return Math.abs(v) > .08 ? v : dx ? Math.floor(hero.y) + .5 - hero.y : Math.floor(hero.x) + .5 - hero.x; },
    canClear: (t, dx, dy) => (!onTile(t).length || !!backOff(t, dx, dy)) && !pushBodies().some(o => idx(o.x, o.y) === t),
    clear: (t, dx, dy) => { const b = backOff(t, dx, dy); for (const g of onTile(t)) g.shove = { x: b.x + (Math.random() - .5) * .3, y: b.y + (Math.random() - .5) * .2, t: 0 }; },
    allow: () => true,
    keys: () => TR ? [...keyStatic, ...TR.keys()] : keyStatic, say, pop, moved: (a, b) => { if (TR) { if (TR.hidden.has(a)) shake = .12; TR.moved(a); } mapChanged(); } });
  L.map.forEach((row, y) => [...row].forEach((c, x) => { if (c === "I") PUSHW.add(y * W + x, "floor"); }));
}
const onTile = t => goats.filter(g => g.st !== "saved" && Math.abs(g.x - (t % W + .5)) < .5 + TUNE.goatR && Math.abs(g.y - (((t / W) | 0) + .5)) < .5 + TUNE.goatR);
const backOff = (t, dx, dy) => { for (const d of [-dy * W - dx, dx ? W : 1, dx ? -W : -1]) { const n = t + d; if (!goatBlocks(grid[n]) && grid[n] !== "shrine") return { x: n % W + .5, y: ((n / W) | 0) + .5 }; } return null; };
// Kelly ("I should be able to walk past her, but the goats can't"): nobody holds a pushed wall up; they step out of its way
const pushBodies = () => [hades, per && !per.gone && per, cerb].filter(o => o && o.x != null).map(o => ({ x: o.x, y: o.y, r: .32 }));
const inPalace = x => x <= palaceEnd;   // the palace: from the left edge to its big doors

function loadLevel(i) {
  L = LEVELS[i];
  H = L.map.length; W = L.map[0].length;
  grid = []; look = []; goats = []; trail = []; flock = []; popups = []; puffs = []; hades = null; per = null; cerb = null; scene = null;
  bloom = new Float32Array(W * H); deco = new Map(); litAt = new Map();
  const D = L.decor || {}; doors = D.doors ? { x: D.doors[0], y: D.doors[1] } : null;
  palaceEnd = 0; L.map.forEach(r => { const k = r.indexOf("D"); if (k > palaceEnd) palaceEnd = k; }); if (!palaceEnd) palaceEnd = L.map[0].lastIndexOf("#");
  L.map.forEach((row, y) => [...row].forEach((c, x) => {
    const i = y * W + x; grid[i] = KIND[c] || "floor";
    look[i] = c === "#" ? "brick" : c === "T" ? "hedge" : c === "K" ? "throne" : c === "C" ? "column" : c === "B" ? "flame" : null;
    if (c === "@") hero = { x: x + .5, y: y + .5, vx: 0, vy: 0, face: -1, walk: 0, lift: 0 };
    if (c === "g") goats.push({ x: x + .5, y: y + .5, fear: 0, st: "idle", t: 0, face: Math.random() < .5 ? -1 : 1, grace: 0, stuck: 0, id: goats.length, fur: 0 });
    if (c === "H") hades = { x: x + .5, y: y + .5, sx: x, sy: y, tx: x, ty: y, px: -1, py: -1, face: 1, gone: false, home: null };
    if (c === "M") cerb = { x: x + .5, y: y + .5, sx: x, sy: y, tx: x, ty: y, px: -1, py: -1, face: -1, barkT: 0, trotT: 0, growlT: 0, pause: 0, thinkT: 0, target: null, mode: "look", sleepT: 0, eatT: 0, wakeT: -1, happy: false, met: false };
    if (c === "h") cake = { x: x + .5, y: y + .5, sx: x, sy: y };
  }));
  for (const [kind, list] of Object.entries(D)) if (kind !== "doors") for (const [x, y] of list) deco.set(y * W + x, kind);
  // the pen: its 4 by 4 letters are the fence ring and the inside; the gate is the ring's left side, second row
  const pb = box("P"); penBox = pb ? { x: pb.x + 1, y: pb.y + 1, w: pb.w - 2, h: pb.h - 2 } : null;
  if (penBox) for (let y = pb.y; y < pb.y + pb.h; y++) for (let x = pb.x; x < pb.x + pb.w; x++) { const i = y * W + x, g = PENS.gateAt(penBox);
    grid[i] = PENS.onRing(penBox, x, y) ? (x === g.x && y === g.y ? "floor" : "wall") : "pen"; look[i] = PENS.onRing(penBox, x, y) ? "pen" : null; }
  TR = TERRAIN.treats ? TERRAIN.treats({ cfg: L.treats, god: window.TREATS, W, hero: () => hero, goats: () => goats, art, pop, popBig,
    burst: (x, y) => { for (let k = 0; k < 8; k++) puffs.push({ x, y, vx: Math.cos(k * .785) * 1.5, vy: Math.sin(k * .785) * 1.5 - .5, life: .6 }); },
    sound: k => voiceNote("harp", ({ treat: 1, eat: 0, found: 2, power: 4 })[k] || 0), snub: g => speak("snub", g), gotPower: () => {} }) : null;
  goal = goats.length; visit = null; guide = null; hopT = null; cakeHeld = false; mapVer = 0;
  if (cake) { cake.x = cake.sx + .5; cake.y = cake.sy + .5; cake.gone = false; }
  makePush();
  phase = "alone"; phaseT = L.alone; levelT = L.time; flipFx = 0; heroTile = -1; usedShrines = new Set();
  if (hades) { hades.home = homeAround(hades, L.hades.range); pickStep(hades, hades.home); }
  dogInit();
  souls = window.SOULS ? SOULS.place((x, y) => tileAt(x, y) === "pond", W, H) : [];
  $("levelName").textContent = `${L.name} · ${L.difficulty}`;
  resize(); updateHud();
}

const tileAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? "wall" : grid[(y | 0) * W + (x | 0)];
const idx = (x, y) => (y | 0) * W + (x | 0);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const safeTile = t => t === "pen" || t === "shrine";
const kindOf = t => t;
const groundPace = o => TERRAIN.pace(kindOf(tileAt(o.x, o.y)), o === hero ? "hero" : "herd");
const heroBlocks = t => TERRAIN.blocks(kindOf(t), "hero");
const goatBlocks = t => TERRAIN.blocks(kindOf(t), "herd");
const walks = t => t === "floor" || t === "mud";   // Hades, Persephone and Cerberus keep to plain floor and mud (no lakes, fences, shrines or the pen)
function canHear(a, b) {   // nothing solid between two people
  const n = Math.ceil(dist(a, b) / .2);
  for (let i = 1; i < n; i++) if (tileAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n) === "wall") return false;
  return true;
}
// the squares someone strolls: up to `range` steps from where they start
function homeAround(w, range) {
  const home = new Set(), s0 = idx(w.x, w.y), d = { [s0]: 0 }, q = [s0]; home.add(s0);
  while (q.length) {
    const c = q.shift(), cx = c % W, cy = (c / W) | 0;
    if (d[c] >= range) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = (cy + dy) * W + cx + dx;
      if (!(n in d) && walks(tileAt(cx + dx, cy + dy)) && !(PUSHW && PUSHW.has(n))) { d[n] = d[c] + 1; home.add(n); q.push(n); }
    }
  }
  return home;
}
function pickStep(o, home) {
  const cx = o.tx, cy = o.ty, opts = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = cx + dx, ny = cy + dy;
    if (walks(tileAt(nx, ny)) && home.has(ny * W + nx) && !(nx === o.px && ny === o.py) && !(PUSHW && PUSHW.has(ny * W + nx))) opts.push([nx, ny]);
  }
  const pick = opts.length ? opts[(Math.random() * opts.length) | 0] : (o.px >= 0 ? [o.px, o.py] : [cx, cy]);
  o.px = cx; o.py = cy; o.tx = pick[0]; o.ty = pick[1];
}
function stroll(o, speed, dt, home) {   // one step along the paths near home; true if they moved
  const gx = o.tx + .5, gy = o.ty + .5, dx = gx - o.x, dy = gy - o.y, d = Math.hypot(dx, dy), mv = speed * dt * groundPace(o);
  if (d <= mv) { o.x = gx; o.y = gy; pickStep(o, home); } else { o.x += dx / d * mv; o.y += dy / d * mv; }
  if (Math.abs(dx) > .02) o.face = Math.sign(dx);
  return true;
}
function popBig(x, y, t) { popups.push({ x, y, t, life: 1.8, big: true }); }
function mapChanged() { mapVer++; if (cerb) findDen(); }

// ---------- input: keyboard (Persephone's) ----------
const KEYMAP = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
addEventListener("keydown", e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  wakeSound();
  if (KEYMAP[k]) { keys.add(k); e.preventDefault(); }
  if (window.levelPaused) return;   // the Menu (nav.js) is open
  if (state === "open") { if (k === "Enter" && !e.repeat && opn) opn.enter = true; if (k === "Enter" || k === " ") e.preventDefault(); return; }   // keys do nothing in the intro, but holding Enter presses "Skip intro"
  if (e.repeat && k === "Enter") { e.preventDefault(); return; }
  if (state === "end") { if (k === "Enter" || k === " ") { e.preventDefault(); if (!e.repeat) tapEnd(); } return; }
  if (stop) { if (!e.repeat) { e.preventDefault(); tapStop(); } return; }   // Cerberus' stop: any key finishes the lines, then goes on
  if (state === "play" && (k === "Enter" || k === " ")) { e.preventDefault(); tapLine(); return; }
  if (state !== "play" && (k === "Enter" || k === " ")) { e.preventDefault(); go(level); }
  if (state !== "play" && "123".includes(k) && LEVELS[+k - 1]) go(+k - 1);
  if (k === "r" && state === "play") start();
});
addEventListener("keyup", e => { if (opn && e.key === "Enter") opn.enter = false; });
addEventListener("keyup", e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));

// ---------- how you steer on a phone (version 2, Current B) ----------
// Kelly: "On phone, do whatever's most natural based on the research." "The joystick's great."
// The design: a stick that appears under your thumb (touch anywhere on the left half; push to walk, push to the edge to run,
// let go to stop) is the first way to steer. The marble tilt stays in the Menu under "Steer: Thumb or Tilt"; the TV's drone
// tilt is the same Tilt with "Playing on a TV?" on. AI assumptions: the choice is kept on the phone (localStorage gngSteer);
// it is offered on Persephone only for now; thumb is the default.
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
let stopBtn = null;   // "Finish with 4", where it was last drawn
let stick = null, stickShown = !(typeof location === "object" && /[?&]stick=off\b/.test(location.search)), extStick = false;
const stickR = () => Math.max(44, Math.min(70, T * 1.1));
cv.addEventListener("pointerdown", e => {
  wakeSound();
  if (window.levelPaused) return;
  if (state === "open") { if (opn) opn.press = opn.on > .7 && onSkip(e) ? e.pointerId : null; e.stopImmediatePropagation(); return; }   // only the "Skip intro" button skips; a tap anywhere else does nothing
  if (state === "end") { tapEnd(); e.stopImmediatePropagation(); return; }
  if (stop) { tapStop(); e.stopImmediatePropagation(); return; }   // Cerberus' stop: a tap finishes the lines, then goes on
});
const onSkip = e => { const p = toLocal(e.clientX, e.clientY), b = opn && opn.btn; return !!b && p.x >= b.x - 6 && p.x <= b.x + b.w + 8 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6; };
cv.addEventListener("pointerup", e => { if (state !== "open" || !opn || opn.press == null || opn.press !== e.pointerId) return; opn.press = null; if (!window.levelPaused && onSkip(e)) skipOpen(); });
cv.addEventListener("pointercancel", () => { if (opn) opn.press = null; });
cv.addEventListener("pointerdown", e => {
  if (state !== "play") return;
  const p = toLocal(e.clientX, e.clientY);
  if (stopBtn && canStop() && p.x >= stopBtn.x - 8 && p.y >= stopBtn.y - 10 && p.x <= stopBtn.x + stopBtn.w + 8 && p.y <= stopBtn.y + stopBtn.h + 10) { gateShut = .001; return; }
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
// AI assumption: the larger of across and down is the way you go; if that way is a hedge and the other way you lean (by more
// than about 15 degrees) is open, you go that way instead.
function lineUp(x, y) {
  const m = Math.min(1, Math.hypot(x, y)); if (m < TUNE.stickDead) return [0, 0, 0];
  const horiz = Math.abs(x) >= Math.abs(y), main = horiz ? [Math.sign(x), 0] : [0, Math.sign(y)], other = horiz ? [0, Math.sign(y)] : [Math.sign(x), 0];
  const lean = (horiz ? Math.abs(y) : Math.abs(x)) / (Math.hypot(x, y) || 1);
  const ahead = d => { const i = idx(Math.floor(hero.x) + .5 + d[0], Math.floor(hero.y) + .5 + d[1]); return { open: !heroBlocks(tileAt(Math.floor(hero.x) + .5 + d[0], Math.floor(hero.y) + .5 + d[1])), push: PUSHW && PUSHW.has(i) }; };
  const a = ahead(main);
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

// ---------- hooks for the iPhone TV app (documented in levels.js) ----------
const GNG = window.GNG = {
  setStick(dx, dy) { dx = +dx || 0; dy = +dy || 0; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } input.ex = dx; input.ey = dy; extStick = true; },
  releaseStick() { input.ex = input.ey = 0; extStick = false; },
  showStick(on) { stickShown = on !== false; if (!stickShown) { stick = null; input.sx = input.sy = 0; } },
  tap() { if (state === "open") return; if (state === "end") tapEnd(); else if (stop) tapStop(); else if (state === "play") tapLine(); },
  get intro() { return state === "open"; },
  get ending() { return state === "end"; },
  skipIntro() { skipOpen(); },   // only from a button that says "Skip intro"
  finish() { if (canStop()) gateShut = .001; },   // finish with fewer goats (only when every goat left is home)
  get canFinish() { return canStop(); },
  get state() { return state === "end" ? "play" : state; },   // the ending counts as play for an app that drives this level
  get stickShown() { return stickShown; }
};
addEventListener("message", e => {
  const d = e && e.data; if (!d || typeof d !== "object" || typeof d.type !== "string") return;
  if (d.type === "gng-stick") GNG.setStick(d.dx, d.dy);
  else if (d.type === "gng-stick-release") GNG.releaseStick();
  else if (d.type === "gng-show-stick") GNG.showStick(d.on);
  else if (d.type === "gng-tap") GNG.tap();
  else if (d.type === "gng-skip-intro") GNG.skipIntro();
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
  document.body.classList.toggle("playing", state === "open" || state === "play" || state === "end");   // version 2: on a phone the maze fills the screen
  placeMenu();
  if (was !== rot) tiltBase = null;   // the old reader only; TERRAIN.steer keeps "still" across a turn
  if (rot && !was && window.scrollTo) scrollTo(0, 0);   // the sideways game starts at the top of the page
  if (L) resize();
}
// version 2: while you play, the Menu button sits at the right end of the bar along the top of the maze (Current C);
// on the level's card it stays in the page header
function placeMenu() {
  const b = $("navOpen"), st = $("stage"); if (!b || !st) return;
  const inPlay = state === "open" || state === "play" || state === "end";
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
// Current D: Persephone "a plucked harp note on each word"; the Siren "each word is held like a sung note"; the goats "a tiny
// bleat on each"; the storyteller has no sound. AI assumption: these notes, their pitches and loudness. Sound starts after
// the first tap or key (browsers need one).
let AC = null;
function wakeSound() {
  try { if (!AC && (window.AudioContext || window.webkitAudioContext)) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC && AC.state === "suspended") AC.resume(); } catch (_) { AC = null; }
}
function voiceNote(kind, n) {
  if (!AC || AC.state !== "running" || !kind) return;
  try {
    const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
    if (kind === "harp") {   // a plucked string: bright, quick to fade, a pentatonic step per word
      const f = [523, 587, 659, 784, 880][n % 5]; o.type = "triangle"; o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.16, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + .32); o.start(t0); o.stop(t0 + .34);
    } else if (kind === "sung") {   // a low held note with a little vibrato, two notes taking turns
      const f = n % 2 ? 196 : 220, lfo = AC.createOscillator(), lg = AC.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f, t0);
      lfo.frequency.value = 5.5; lg.gain.value = 4; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t0); lfo.stop(t0 + .42);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.14, t0 + .08); g.gain.setValueAtTime(.14, t0 + .28); g.gain.exponentialRampToValueAtTime(.0001, t0 + .4); o.start(t0); o.stop(t0 + .42);
    } else if (kind === "deep") {   // Hades: a low, soft note (AI assumption)
      const f = [98, 110, 123, 131][n % 4]; o.type = "sine"; o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.2, t0 + .03); g.gain.exponentialRampToValueAtTime(.0001, t0 + .36); o.start(t0); o.stop(t0 + .38);
    } else if (kind === "woof") {   // Cerberus: a short low bark (AI assumption)
      o.type = "square"; o.frequency.setValueAtTime(190 - (n % 3) * 20, t0); o.frequency.exponentialRampToValueAtTime(90, t0 + .12);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.09, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + .14); o.start(t0); o.stop(t0 + .15);
    } else if (kind === "bleat") {   // a tiny bleat: a short buzzy wobble
      o.type = "sawtooth"; o.frequency.setValueAtTime(420 + (n % 3) * 40, t0); o.frequency.linearRampToValueAtTime(360, t0 + .09);
      const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 28; lg.gain.value = .06; lfo.connect(lg); lg.connect(g.gain); lfo.start(t0); lfo.stop(t0 + .11);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.07, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + .1); o.start(t0); o.stop(t0 + .11);
    }
  } catch (_) { /* no sound */ }
}

// ---------- speech (version 2, Current D): word by word, on the hedge rows, one voice at a time ----------
// The lines, faces, colors, paces and sounds live in SPEECH (levels.js). Kelly: "Sentences arrive word by word."
// AI assumptions: a line stays up long enough to read twice (1.6 s plus 0.35 s a word, 2.4 to 4.5 s) and then shuts by itself;
// a line waiting behind another is dropped if it waited more than 3 s (it was about a moment that has passed); a tap while
// words are still arriving shows the rest at once, a tap on a whole line closes it.
let talk = null, talkQ = [], heard = new Set();
const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], numWord = n => NUM[n] || String(n), cap = s => s[0].toUpperCase() + s.slice(1);
// "{Short} [is|are] missing": {name} is the number in words ({Name} with a capital), [one|many] picks by the last number named, or by n
const fillIn = (s, v, n) => s.replace(/\{(\w+)\}|\[([^|\]]*)\|([^\]]*)\]/g, (m, k, a, b) => { if (k == null) return n === 1 ? a : b; const x = v[k.toLowerCase()]; if (x == null) return m; n = x; const w = numWord(x); return /^[A-Z]/.test(k) ? cap(w) : w; });
function makeLine(id, at, vars) {
  let L0 = SPEECH.lines[id]; if (!L0) return null; if (vars) L0 = { ...L0, text: L0.text.map(t => fillIn(t, vars, vars.n)) };
  const v = SPEECH.voices[L0.who] || {}, p = v.pace || { word: .2, gap: .6 }, rows = L0.text.map(r => r.split(" "));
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


// ---------- the one stop: the first time you meet Cerberus (Persephone's rule: one stop, he speaks first, then the rule) ----------
// AI assumptions: it starts when he is within his ring plus 2 squares of you with nothing solid between, or his ring plus 1 of a goat
// following you; you hear him from 8 squares first. He herds from the start, stop or no stop ("he kind of ends up with a herd while you do something").
let stop = null, stopShown = 0;
function checkStop() {
  if (!cerb || cerb.met || scene) return;
  const R = L.cerberus.radius;
  if (!heard.has("hear") && dist(cerb, hero) < 8) speak("hear", cerb);
  const meet = (dist(cerb, hero) < R + 2 && canHear(hero, cerb)) || flock.some(g => dist(g, cerb) < R + 1);
  if (!meet) return;
  cerb.met = true; heard.add("woof"); heard.add("rule"); stopShown++;
  if (HEADLESS) return;   // the test autopilot has nobody to tap
  talk = null; talkQ = [];
  stop = { t: 0, first: makeLine("woof", cerb), rule: makeLine("rule", null), ruleAt: 0 };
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

// ---------- start ----------
function start(withIntro) {
  loadLevel(level); overlay.hidden = true; $("ovGoal").hidden = false; $("nextGod").hidden = true;
  stop = null; talk = null; talkQ = []; heard = new Set(); opn = null; fin = null; dark = 0; lit = true;
  if (withIntro) { beginOpen(); layout(); zeroTilt(); return; }
  state = "play"; layout(); zeroTilt(); speak("goal", null);
}

// ---------- the opening: faded darkness, every torch out; Hades uses his power and they all light ----------
// Kelly: "I want the level to start in faded darkness with all the torches out, and then I want Hades to use his power up to turn them
// on". The words, the order and the times are in levels.js (window.INTRO, AI assumptions). It plays by itself; the one way past it is
// "Skip intro" (or holding Enter), as in Persephone's. Cerberus stays out of the picture: you meet him in the game.
const HEADLESS = typeof process === "object" && !!(process && process.versions && process.versions.node);
const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
let opn = null, told = false;
const TORCH = { first: .9, each: .2, fade: 2.4 };   // seconds into his power pose the first torch catches; between torches; how long the dark takes to lift (AI)
function torches() {   // every flame column and wall torch, nearest Hades first
  const o = []; for (let i = 0; i < W * H; i++) if (look[i] === "flame" || deco.get(i) === "lamp") o.push(i);
  const h = hades || hero; return o.sort((a, b) => Math.hypot(a % W - h.x, ((a / W) | 0) - h.y) - Math.hypot(b % W - h.x, ((b / W) | 0) - h.y));
}
function beginOpen() {
  state = "open";
  let t = 0; const beats = INTRO.beats.map(b => { const ln = makeLine(b.line, null), n = ln ? ln.times.length : 0, need = (b.wait || 0) + (ln ? ln.done : 0) + .95 + n * .065, secs = Math.max(b.secs || 0, need), o = { ...b, t0: t, t1: t + secs }; t += secs; return o; });
  opn = { beats, len: t, i: -1, t: told ? (beats.find(b => b.id === INTRO.replay) || beats[0]).t0 : 0, on: 0, enter: false, hold: 0, press: null, btn: null, power: null };
  dark = 1; lit = false; litAt = new Map();
  stepBeat(0); Object.assign(cam, openView());
}
const beat = () => opn.beats[opn.i];
function stepBeat(dt) {
  let i = opn.beats.findIndex(b => opn.t < b.t1); if (i < 0) i = opn.beats.length - 1;
  if (i !== opn.i) {
    opn.i = i; opn.from = { ...cam }; opn.said = false; const b = opn.beats[i];
    if (b.see === "map" || b.cut) opn.from = null;
    if (b.act === "power" && !opn.power) { opn.power = b.t0; torches().forEach((k, n) => litAt.set(k, b.t0 + TORCH.first + n * TORCH.each)); for (let k = 0; k < 12; k++) puffs.push({ x: hades.x, y: hades.y - .3, vx: Math.cos(k * .52) * 2, vy: Math.sin(k * .52) * 1.4 - .6, life: .9, teal: true }); shake = .3; }
  }
  const b = beat(); if (!opn.said && opn.t >= b.t0 + (b.wait || 0)) { opn.said = true; const s = SPEECH.lines[b.line]; speakNow(b.line, s && s.who === "hades" ? hades : null, b.t1 - opn.t - .25); }
}
function stepOpen(dt) {
  flipFx = Math.max(0, flipFx - dt); opn.on += dt; opn.hold = opn.enter && opn.on > .7 ? opn.hold + dt / .8 : 0; if (opn.hold >= 1) { skipOpen(); return; }
  const t0 = opn.t; opn.t += dt; const t = opn.t;
  if (t >= opn.len) { endOpen(); return; }
  stepBeat(dt);
  if (opn.power != null) {
    dark = 1 - smooth((t - opn.power - TORCH.first) / TORCH.fade);
    for (const [i, at] of litAt) if (t0 < at && t >= at) { const x = i % W + .5, y = ((i / W) | 0) + .5; for (let k = 0; k < 5; k++) puffs.push({ x, y: y - .3, vx: Math.cos(k * 1.26) * 1.1, vy: Math.sin(k * 1.26) * 1.1 - .6, life: .6, teal: true }); voiceNote("harp", (litAt.size + [...litAt.keys()].indexOf(i)) % 5); }
  } else dark = 1;
  if (talk) stepTalk(dt);
}
function endOpen() {
  if (state !== "open") return;
  opn = null; told = true; loadLevel(level); dark = 0; lit = true; state = "play"; talk = null; talkQ = []; keys.clear(); layout(); zeroTilt(); input.tx = input.ty = 0;
  speak("goal", null);
}
function skipOpen() { if (state === "open") endOpen(); }
const torchLit = i => state !== "open" || !opn || (litAt.has(i) && opn.t >= litAt.get(i));
const clampView = (o) => { const cl = (v, view, world) => world <= view ? world / 2 : Math.max(view / 2, Math.min(world - view / 2, v)); const E = window.GNG_edge, wide = v => Math.max(VW / 2 - E.l, Math.min(W * T - VW / 2 + E.r, v));   // with thumb controls over the maze (v2/pad.js) the view may slide past its two ends
  return { x: E && W * T > VW ? wide(o.x * T) : cl(o.x * T, VW, W * T), y: cl(o.y * T, VH, H * T), z: 1 }; };
const GODZ = 1.6;   // how close the view comes to Hades
const godView = o => { const half = VW / 2 / GODZ; return { x: Math.max(half, Math.min(W * T - half, o.x * T)), y: o.y * T - VH * .03, z: GODZ }; };
const openView = () => {
  const b = beat(), t = opn.t, god = hades || hero;
  if (b.see === "map") {   // from the pen end, small enough to see the whole palace and garden, along to Hades
    const k = smooth((t - b.t0) / (b.t1 - b.t0)), z = .5 + (GODZ - .5) * smooth(((t - b.t0) / (b.t1 - b.t0) - .6) / .4), half = VW / 2 / z, end = godView(god).x;
    return { x: Math.max(half, W * T - VW / 2 / .5) * (1 - k) + end * k, y: H * T / 2 + (godView(god).y - H * T / 2) * smooth(((t - b.t0) / (b.t1 - b.t0) - .6) / .4), z };
  }
  if (b.see === "goats") { const e = smooth((t - b.t0) / (b.t1 - b.t0)), a = god.x, z = GODZ + (1 - GODZ) * smooth(e * 3); return { ...clampView({ x: a + (hero.x - a) * e, y: H / 2 }), z }; }
  const to = b.see === "god" ? godView(god) : clampView(hero), over = b.see === "god" ? .8 : 1.8;
  const f = opn.from, k = f ? smooth((t - b.t0) / over) : 1;
  return f ? { x: f.x + (to.x - f.x) * k, y: f.y + (to.y - f.y) * k, z: f.z + (to.z - f.z) * k } : to;
};
function drawTitle() {   // a big name and a small one, over the top of the picture
  const b = beat(); if (!b.title) return; const t = opn.t - b.t0, left = b.see === "map" ? b.t0 + (b.t1 - b.t0) * .66 - opn.t : b.t1 - opn.t, a = Math.min(1, t / .4, left / .4); if (a <= 0) return;
  const fs = Math.min(VH * .13, VW * .07), y = BH + fs * .95; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  ctx.font = `800 ${fs}px Fredoka, Inter, system-ui, sans-serif`; ctx.lineWidth = fs * .2; ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#62f8d5"; ctx.strokeText(b.title[0], VW / 2, y); ctx.fillText(b.title[0], VW / 2, y);
  const f2 = fs * .42; ctx.font = `700 ${f2}px Inter, system-ui, sans-serif`; ctx.lineWidth = f2 * .28; ctx.fillStyle = "#fbf6e6"; ctx.strokeText(b.title[1], VW / 2, y + fs * .86); ctx.fillText(b.title[1], VW / 2, y + fs * .86); ctx.restore();
}
// the one way past the opening. A finger or a mouse presses it; on a keyboard or a TV remote, hold Enter until it fills
function drawSkip() {
  const h = Math.max(40, Math.min(54, BH * 1.2)), fs = h * .4, touch = isPhone(), label = "Skip intro"; ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (opn.on - .3) / .4));
  ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`; const tw = ctx.measureText(label).width, w = tw + h * 1.35, x = VW - w - 12, y = BH + 8;
  ctx.fillStyle = opn.press != null ? "#f2c230" : "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  if (opn.hold > 0) { ctx.save(); ctx.clip(); ctx.fillStyle = "#f2c230"; ctx.fillRect(x, y, w * Math.min(1, opn.hold), h); ctx.restore(); ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); }
  ctx.stroke(); ctx.fillStyle = "#1d1b18"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(label, x + h * .42, y + h / 2 + 1);
  const ax = x + h * .42 + tw + h * .2, ay = y + h / 2, r = h * .15; ctx.beginPath(); for (const d of [0, r * 1.25]) { ctx.moveTo(ax + d, ay - r); ctx.lineTo(ax + d + r * 1.2, ay); ctx.lineTo(ax + d, ay + r); ctx.closePath(); } ctx.fill();
  if (!touch) { const f2 = Math.max(11, fs * .72); ctx.font = `600 ${f2}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = 3.5; ctx.lineJoin = "round"; ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#fbf6e6"; ctx.strokeText("or hold Enter", x + w / 2, y + h + f2); ctx.fillText("or hold Enter", x + w / 2, y + h + f2); }
  opn.btn = { x, y, w, h }; ctx.restore();
}

// ---------- Persephone's circle (Kelly: "growth or no growth for her presence, and the growth is literal to her radius and presence") ----------
// Each square inside her circle grows in (hedges take her teal leaves, plant columns and niches flower and glow); behind her it dies
// back. Goats inside it are her rust goat with the teal blanket, outside it teal bones. AI assumptions: the times in BLOOM; a goat changes
// the moment it crosses her circle, with a small puff.
let bloom = new Float32Array(0);
const bloomK = i => bloom[i] || 0;
const perHere = () => !!per && !per.gone && !(scene && scene.hidePer);
const inCircle = o => perHere() && Math.hypot(o.x - per.x, o.y - per.y) <= L.persephone.radius;
function stepBloom(dt) {
  if (bloom.length !== W * H) bloom = new Float32Array(W * H);
  const on = perHere(), r = L.persephone.radius, up = dt / BLOOM.on, down = dt / BLOOM.off;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = on && Math.hypot(x + .5 - per.x, y + .5 - per.y) <= r;
    bloom[i] = a ? Math.min(1, bloom[i] + up) : Math.max(0, bloom[i] - down); }
}
function stepFur() {   // bones or fur, by her circle (also in the pen, and in Cerberus' herd)
  for (const g of goats) { const f = inCircle(g); if (f !== !!g.fur) { g.fur = f;
    if (state === "play") { for (let k = 0; k < 5; k++) puffs.push({ x: g.x, y: g.y - .2, vx: Math.cos(k * 1.26) * 1, vy: Math.sin(k * 1.26) * 1 - .5, life: .45, teal: !f }); if (f && g.st === "follow") speak("bloom", null); } } }
}

// ---------- Hades and Persephone: alone, then together, round and round (35 s and 25 s, version 2's numbers) ----------
// Kelly: "Hades is probably hanging out alone in his place, and then sometimes he's there with Persephone". "when he's alone, his heart
// breaks, he poofs out of the frame"; his smoke is teal. The scenes (AI assumptions, Kelly's pictures): when she has to go back up,
// he comes to her in teal smoke and they kiss, she leaves in her own puff, his heart breaks, and he goes in teal smoke back to his
// palace. When he can't stand it any more he goes in teal smoke and comes back with her ("Back with Persephone"), where she appears.
// The game and the clock wait while a scene plays, and the view goes to it (AI assumption: Persephone's level lets its clock run).
function startScene(k) {
  if (k === "leave") scene = { k, t: 0, at: { x: per.x, y: per.y } };
  else scene = { k, t: 0, at: { x: hades.x, y: hades.y }, to: { x: L.persephone.at[0] + .5, y: L.persephone.at[1] + .5 } };
}
const LEAVE = [SCENE.kiss, SCENE.kiss + SCENE.leave, SCENE.kiss + SCENE.leave + SCENE.heart, SCENE.kiss + SCENE.leave + SCENE.heart + SCENE.smoke];
const FETCH = [SCENE.heart * .8, SCENE.heart * .8 + SCENE.smoke, SCENE.heart * .8 + SCENE.smoke + SCENE.back];
const sayOnce = (id, at) => { if (heard.has(id) || !SPEECH.lines[id]) return; speakNow(id, at, null); };   // a scene's line takes over at once, once a game
const tealPuff = (x, y, n = 10) => { for (let k = 0; k < n; k++) puffs.push({ x, y: y - .3, vx: Math.cos(k * 6.28 / n) * 1.6, vy: Math.sin(k * 6.28 / n) * 1.2 - .7, life: .9, teal: true }); };
function stepScene(dt) {
  const s = scene, t0 = s.t; s.t += dt; const at = k => t0 < k && s.t >= k;
  if (s.k === "leave") {
    if (t0 === 0) { tealPuff(s.at.x + .5, s.at.y); hades.x = s.at.x + .55; hades.y = s.at.y; hades.face = -1; }
    if (at(LEAVE[0])) { for (let k = 0; k < 10; k++) puffs.push({ x: per.x, y: per.y - .4, vx: Math.cos(k * .63) * 1.4, vy: Math.sin(k * .63) * 1.4 - .9, life: .9, pink: true }); per.gone = true; s.hidePer = true; flipFx = 1.4; }
    if (at(LEAVE[1])) sayOnce("heartbreak", hades);
    if (at(LEAVE[2])) { tealPuff(hades.x, hades.y, 12); hades.gone = true; }
    if (s.t >= LEAVE[3]) { const h = hades; h.gone = false; h.x = h.sx + .5; h.y = h.sy + .5; h.tx = h.sx; h.ty = h.sy; h.px = h.py = -1; tealPuff(h.x, h.y, 8); per = null;
      scene = null; phase = "alone"; phaseT = L.alone; say("Persephone went back up. Hades is alone, so nothing grows."); }
  } else {
    if (t0 === 0) sayOnce("fetch", hades);
    if (at(FETCH[0])) { tealPuff(hades.x, hades.y, 12); hades.gone = true; }
    if (at(FETCH[1])) { tealPuff(s.to.x, s.to.y, 14); flipFx = 1.4; s.hug = true; }
    if (s.t >= FETCH[2]) {
      const [px, py] = L.persephone.at;
      per = { x: px + .5, y: py + .5, tx: px, ty: py, px: -1, py: -1, face: -1, gone: false, home: null };
      per.home = homeAround({ x: px + .5, y: py + .5 }, L.persephone.range); pickStep(per, per.home);
      Object.assign(hades, { gone: false, x: px + .5, y: py + .5, face: -1, back: true });   // he walks back to his throne (AI assumption)
      scene = null; phase = "together"; phaseT = L.together; sayOnce("back", per); say("Persephone is back! Near her, things grow.");
    }
  }
}

// ---------- the gate: 0 shut, 1 open. It opens by itself when you, or a goat with you, come within about a block ----------
let gateShut = 0, gateK = 0;
function stepGate(dt) {
  if (!penBox) return;
  if (state === "end" && fin) { gateK += Math.max(-dt * 4, Math.min(dt * 4, (fin.out ? 0 : 1) - gateK)); return; }
  const d = PENS.gateAt(penBox), c = { x: d.x + .5, y: d.y + .5 };
  const want = state === "play" && !gateShut && (dist(hero, c) < 1.35 || goats.some(g => g.st === "follow" && dist(g, c) < 1)) ? 1 : 0;
  gateK += Math.max(-dt * 4, Math.min(dt * 4, want - gateK));
}
function go(i) {
  level = i; wakeSound(); tiltOnPlay(); lockLandscape(); start(true);
  setTimeout(steerNote, 300);
}
document.querySelectorAll("[data-level]").forEach(b => b.addEventListener("click", () => go(+b.dataset.level)));
function markLevel() { document.querySelectorAll("[data-level]").forEach(b => b.classList.toggle("on", +b.dataset.level === level)); }

// ---------- the ending: Persephone's two end screens (back to the pen, the goats counted, then the card), turned round for a pen on
// the right. Kelly (for Persephone): "Five of six goats, better luck next time." "when you finish six of six goats, good job". ----------
let fin = null;
const ENDZ = 1.5;   // how close the view comes to the pen
const endView = () => ({ x: Math.min((penBox.x + penBox.w + 2) * T - VW / 2 / ENDZ, (penBox.x + penBox.w / 2) * T + VW * .02), y: (penBox.y + penBox.h / 2) * T, z: ENDZ });
function endFate() {   // what became of the ones that aren't home, in words
  let left = goal - homeCount(); const by = f => { const n = Math.max(0, Math.min(left, goats.filter(f).length)); left -= n; return n; };
  return { cerberus: by(g => g.st === "herded"), out: by(g => g.st !== "saved" && g.st !== "herded") };
}
function endText() {   // one set of words for the picture and for the card
  const n = homeCount(), all = n >= goal, w = (s, k) => cap(fillIn(s, { n: k, goal }, k)), fate = endFate(), more = [];
  if (!all) { if (fin && fin.timeUp) more.push(ENDING.time); for (const k in fate) if (fate[k]) more.push(w(ENDING[k], fate[k])); }
  return { big: n ? w(ENDING.count, n) : cap(fillIn(ENDING.none, { goal })), small: n > goal ? ENDING.more : all ? ENDING.good : ENDING.bad, more: more.join(" ") };
}
function beginEnd(timeUp) {
  const n = homeCount(), all = n >= goal;
  state = "end"; stop = null; talk = null; scene = null; talkQ = []; stick = null; input.sx = input.sy = input.tx = input.ty = 0; hero.vx = hero.vy = 0; popups = [];
  const d = Math.hypot(cam.x - endView().x, cam.y - endView().y) / T, pan = Math.max(1.5, Math.min(3, 1.1 + d * .07));
  if (dist(hero, { x: penBox.x - 1, y: penBox.y }) > 6) fin = { late: true }; else fin = {};   // he was far off: he comes walking up once the view is there
  const herd = goats.filter(g => g.st === "saved" && g.spot).sort((a, b) => b.spot.x - a.spot.x || a.spot.y - b.spot.y), gap = Math.min(.32, 3 / Math.max(1, n));
  Object.assign(fin, { t: 0, n, all, timeUp: !!timeUp, fate: endFate(), pan, herd, gap, count0: pan + .35, said: 0, from: { ...cam }, out: false, title: pan + .35 + gap * n + .25 });
  fin.ready = fin.title + (all ? 3.4 : 2.4);
  fin.pale = []; if (!all) { const used = new Set(goats.filter(g => g.st === "saved").map(g => g.slot)); let k = 0; for (let i = 0; i < goal - n; i++) { while (used.has(k)) k++; used.add(k); if (k > 11) break; fin.pale.push({ ...slotAt(k), at: fin.title + .3 + i * .15 }); } }
  layout();
}
function stepEnd(dt) {
  const f = fin, t0 = f.t; f.t += dt; const t = f.t, at = k => t0 < k && t >= k;
  const spot = { x: penBox.x - 1.75, y: penBox.y + .62 };   // the shepherd: out through the gate, then beside it, looking in
  if (f.late && t >= f.pan * .8) { f.late = false; hero.x = penBox.x - 4.4; hero.y = penBox.y + .5; }
  if (!f.late) {
    const to = PENS.viaGate(penBox, hero, spot), dx = to.x - hero.x, dy = to.y - hero.y, d = Math.hypot(dx, dy), mv = Math.min(d, 2.4 * dt);
    if (d > .03) { hero.x += dx / d * mv; hero.y += dy / d * mv; hero.vx = dx / d; hero.vy = dy / d; hero.walk += dt; if (Math.abs(dx) > .02) hero.face = Math.sign(dx); } else { hero.vx = hero.vy = 0; hero.walk = 0; hero.face = 1; }
    hero.lift = 0; if (hero.x < penBox.x - .95) f.out = true;
  }
  f.herd.forEach((g, i) => {   // each goat hops as it is counted, then keeps hopping now and then
    const s = g.spot; g.x += (s.x - g.x) * Math.min(1, dt * 5); g.y += (s.y - g.y) * Math.min(1, dt * 5);
    const c = f.count0 + i * f.gap; if (at(c)) { f.said = i + 1; g.face = i % 2 ? 1 : -1; voiceNote("harp", i); popups.push({ x: g.x, y: g.y + .15, t: String(i + 1), life: 1.2 }); }
    const u = t - c, v = t - f.title - .2 - (i % 4) * .17, w = v > 0 && f.all ? v % 1.5 : -1;
    g.up = g.joy ? 0 : u > 0 && u < .42 ? Math.sin(u / .42 * Math.PI) * .42 : w >= 0 && w < .4 ? Math.sin(w / .4 * Math.PI) * .3 : 0; g.fear = 0;
  });
  if (at(f.title)) { for (let k = 0; k < (f.all ? 4 : 3); k++) setTimeout(() => voiceNote("harp", f.all ? k + 1 : 2 - k), k * (f.all ? 110 : 240)); if (f.all) shake = .12; }
  if (f.all) {   // teal sparks fall, and one goat faints from joy (AI assumptions)
    if (t > f.title && t < f.title + 7) for (let k = Math.random() < dt * 26 ? 1 : 0; k > 0; k--) f.fall = (f.fall || []).concat({ x: Math.random(), y: -.05, r: Math.random() * 6, c: (Math.random() * 3) | 0, s: .16 + Math.random() * .12 });
    for (const p of f.fall || []) { p.y += p.s * dt; p.r += dt * 1.4; } if (f.fall) f.fall = f.fall.filter(p => p.y < 1.1);
    if (at(f.title + 1.3) && f.herd.length > 1) { const g = f.herd[(f.herd.length / 2) | 0]; g.joy = true; pop(g.x, g.y, "faint!"); }
    if (at(f.title + 1)) speakNow(ENDING.line, null, 60);
  }
  if (talk) stepTalk(dt);
}
const endCam = () => { const f = fin, to = endView(), k = smooth(f.t / f.pan); return { x: f.from.x + (to.x - f.from.x) * k, y: f.from.y + (to.y - f.from.y) * k, z: f.from.z + (to.z - f.from.z) * smooth(f.t / f.pan * 1.3 - .3) }; };
function tapEnd() { if (state !== "end" || !fin || fin.t < fin.ready + .25) return false; fin.shot = penShot(); finish(); return true; }
function penShot() {   // the card's picture: this very pen, with these goats
  try { const a = toScreen(penBox.x - 1, penBox.y - 1), b = toScreen(penBox.x + penBox.w + 1, penBox.y + penBox.h + 1), k = cv.width / (parseFloat(cv.style.width) || cv.width), c = document.createElement("canvas"); c.width = c.height = 360;
    c.getContext("2d").drawImage(cv, a.x * k, a.y * k, (b.x - a.x) * k, (b.y - a.y) * k, 0, 0, 360, 360); return c.toDataURL("image/png"); } catch (_) { return null; }
}
function drawEnd() {
  const f = fin, t = f.t - f.title; ctx.save(); ctx.save(); ctx.beginPath(); ctx.rect(0, BH, VW, VH); ctx.clip();
  if (!f.all) {
    ctx.fillStyle = `rgba(22,18,50,${.34 * smooth(f.t / f.pan)})`; ctx.fillRect(0, BH, VW, VH);
    for (const p of f.pale) { const k = Math.max(0, Math.min(1, (f.t - p.at) / .5)); if (!k) continue; const q = toScreen(p.x, p.y), z = T * ENDZ; ctx.globalAlpha = k * (.38 + .1 * Math.sin(time * 2.4 + p.x * 9)); drawFeet(sprite("bonesIdle"), q.x, q.y + z * .32, z * ASSETS.tall.goat, false); ctx.globalAlpha = 1; }
  }
  for (const p of f.fall || []) { const x = p.x * VW + Math.sin(p.r) * T * .3, y = BH + p.y * VH, r = T * .1; ctx.fillStyle = ["#62f8d5", "#ffffff", "#ff7aa8"][p.c]; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1.2; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * 1.257 + p.r) * r, y + Math.sin(k * 1.257 + p.r) * r, r * .82, 0, 7); ctx.fill(); ctx.stroke(); } ctx.fillStyle = "#f2c230"; ctx.beginPath(); ctx.arc(x, y, r * .62, 0, 7); ctx.fill(); }
  ctx.restore();
  if (t > 0) {
    const R0 = toScreen(penBox.x - 2.35, 0).x, right = Math.min(R0, VW * .56), cx = right / 2, room = right - 24;
    const words = endText(), big = words.big, small = words.small;
    const bounce = t < .35 ? .6 + Math.sin(t / .35 * 2.1) * .52 : 1, font = s => `800 ${s}px Fredoka, Inter, system-ui, sans-serif`; let fs = VH * .15; ctx.font = font(fs); fs *= Math.min(1, room / ctx.measureText(big).width);
    let rows = [big]; if (fs < VH * .1) { const ws = big.split(" "), h = Math.ceil(ws.length / 2); rows = [ws.slice(0, h).join(" "), ws.slice(h).join(" ")]; fs = VH * .15; ctx.font = font(fs); fs *= Math.min(1, room / Math.max(...rows.map(r => ctx.measureText(r).width))); }
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; const y0 = BH + VH * .32;
    ctx.save(); ctx.translate(cx, y0); ctx.scale(bounce, bounce); ctx.font = font(fs); ctx.lineWidth = fs * .2; ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#62f8d5";
    rows.forEach((r, i) => { const y = (i - (rows.length - 1) / 2) * fs * 1.02; ctx.strokeText(r, 0, y); ctx.fillText(r, 0, y); }); ctx.restore();
    let f2 = Math.max(15, Math.min(fs * .62, VH * .085)), y1 = y0 + rows.length * fs * .55 + f2 * .8; ctx.globalAlpha = Math.max(0, Math.min(1, (t - .4) / .3)); ctx.font = `700 ${f2}px Inter, system-ui, sans-serif`; ctx.lineWidth = f2 * .3; ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#fbf6e6"; ctx.strokeText(small, cx, y1); ctx.fillText(small, cx, y1);
    if (words.more) {
      f2 = Math.max(12, Math.min(fs * .4, VH * .055)); ctx.font = `600 ${f2}px Inter, system-ui, sans-serif`; ctx.lineWidth = f2 * .3; ctx.globalAlpha = Math.max(0, Math.min(1, (t - .9) / .3)); const line = [""]; for (const wd of words.more.split(" ")) { const c = (line[line.length - 1] + " " + wd).trim(); if (ctx.measureText(c).width > room) line.push(wd); else line[line.length - 1] = c; }
      y1 += f2 * .5; for (const r of line) { y1 += f2 * 1.25; ctx.strokeText(r, cx, y1); ctx.fillText(r, cx, y1); }
    }
    if (f.t >= f.ready) {
      const fb = Math.max(16, Math.min(24, T * .34)), h = Math.max(46, fb * 2.4), k = Math.min(1, (f.t - f.ready) / .25); ctx.globalAlpha = k; ctx.font = `700 ${fb}px Inter, system-ui, sans-serif`; const w = ctx.measureText(ENDING.button).width + h * 1.1, y = Math.min(y1 + f2 * 1.3, BH + VH - T * 1.15 - h);
      ctx.fillStyle = "#f2c230"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(cx - w / 2, y, w, h, h / 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#1d1b18"; ctx.fillText(ENDING.button, cx, y + h / 2 + 1); f.btn = { x: cx - w / 2, y, w, h };
    }
  }
  ctx.restore();
}
function finish() {
  state = homeCount() >= goal ? "won" : "lost"; stop = null; stick = null; input.sx = input.sy = 0;
  const all = homeCount() >= goal, w = endText();
  for (const g of goats) g.up = 0;
  ovImg.src = fin && fin.shot ? fin.shot : ASSETS.pen.floor;
  ovTitle.textContent = w.big; ovText.textContent = `${w.small} ${w.more}`.trim();
  ovRule.textContent = all ? SPEECH.lines.end.text.join(" ") : "Go again and get them all home.";
  ovIcons.hidden = true; $("ovGoal").hidden = true; $("nextGod").hidden = true;
  $("pickLabel").textContent = all ? "Play again, or try another map:" : "Try again, or pick another map:"; markLevel(); overlay.hidden = false; unturn();
}
let msgTimer = 0;
function say(t) { hud.msg.textContent = t; msgTimer = 3.5; }
function pop(x, y, t) { popups.push({ x, y, t, life: 1.2 }); }

// ---------- Cerberus (Dec 29): the herder, the honey cake, the nap and the wake-up ----------
// Kelly: "he goes and picks them up one at a time. So he kind of ends up with a herd while you do something." "he's like your final
// boss". "Honey cake." "you should feed him the cake so he passes out. And then you get the [goats] back." He eats nobody.
// Her pictures: sitting, walk, run and bark, guarding, eating the honey cake, falling asleep (yawns, lies down, fast asleep) and
// waking up (opens an eye, stretches, shakes, sits happy). AI assumptions, each a switch in CERB or levels.js `cerberus`:
//  - he walks his paths and takes the nearest loose goat (standing about or scattered), then stops for a moment; his goats follow him
//    in a line, each with a red ring at its feet. With nobody left to take he walks his herd to his den, the squares he can reach that
//    are farthest from the pen ("the opposite direction"), and strolls there;
//  - he keeps to plain floor and mud: no lakes, fences, shrines, the pen or a movable wall. You can't take goats out of his herd yourself;
//  - walk into his ring without the cake: he growls (his guarding picture), then barks and trots off; goats following you near you scatter;
//  - walk into his ring with the cake: he eats it, falls asleep, and his goats walk back to you, won (no carrot needed);
//  - he sleeps L.cerberus.sleep seconds, then wakes up in Kelly's four pictures. RULES.CERBERUS_WAKES_HAPPY (true until Kelly says):
//    he sits happy with his tail wagging and leaves the goats alone for the rest of the round. False: he herds again and a new
//    honey cake waits in the palace where the first one was.
let homeField = [], herd = [], dogTrail = [], den = null, denHome = new Set(), fieldCache = { key: "", f: null }, heroField = null, heroFieldT = 0, heroFieldK = "", gateIdx = -1;
const dogTile = i => i >= 0 && i < W * H && walks(grid[i]) && !(PUSHW && PUSHW.has(i)) && i !== gateIdx && i % W > palaceEnd;   // he stays out in the garden (AI assumption: Kelly put him in the middle)
function bfs(from, ok) {   // steps from one square (or a list of squares) to every square `ok` lets you walk
  const d = new Array(W * H).fill(1e9), q = [].concat(from).filter(i => i >= 0);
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
const at = o => idx(o.x, o.y);
function downhill(o, f, to) {   // the next square on a distance field, kept to the middle of the path round corners
  const c = at(o), cx = c % W, cy = (c / W) | 0; let best = null, bd = f[c];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (cy + dy) * W + cx + dx; if (f[n] < bd) { bd = f[n]; best = { x: cx + dx + .5, y: cy + dy + .5 }; } }
  if (best && (Math.abs(o.x - (cx + .5)) > .15 && best.y !== cy + .5 || Math.abs(o.y - (cy + .5)) > .15 && best.x !== cx + .5)) return { x: cx + .5, y: cy + .5 };
  return best || to;
}
function fieldTo(i) { const key = mapVer + ":" + i; if (fieldCache.key !== key) fieldCache = { key, f: bfs(i, dogTile) }; return fieldCache.f; }
function standFor(g) {   // where he can stand to take a goat: its own square, or a path square next to it
  const i = at(g); if (dogTile(i)) return i;
  let best = -1, bd = 9;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = i + dy * W + dx, cx = (n % W) + .5, cy = ((n / W) | 0) + .5, d = Math.hypot(cx - g.x, cy - g.y); if (dogTile(n) && d < bd) { bd = d; best = n; } }
  return best;
}
function findDen() {   // Kelly: "the dog would be hanging out like somewhere in the middle"; he herds them "in the opposite direction" (away from the pen).
  // AI assumption: his den is the square, within L.cerberus.roam steps of where he starts, that is farthest from the pen; he takes only
  // goats within L.cerberus.reach steps of where he starts, so he stays in the middle and never comes up to the pen.
  if (!cerb) return;
  const pens = []; for (let i = 0; i < W * H; i++) if (grid[i] === "pen") pens.push(i);
  const penField = bfs(pens, i => !goatBlocks(grid[i]) || (PUSHW && PUSHW.has(i)));
  homeField = bfs(cerb.sy * W + cerb.sx, dogTile);
  let best = -1, bd = -1;
  for (let i = 0; i < homeField.length; i++) if (homeField[i] <= L.cerberus.roam && penField[i] < 1e9 && penField[i] > bd) { bd = penField[i]; best = i; }
  if (best < 0) best = cerb.sy * W + cerb.sx;
  den = { x: best % W + .5, y: ((best / W) | 0) + .5, i: best };
  denHome = homeAround(den, L.cerberus.range);
}
function dogInit() {
  herd = []; dogTrail = cerb ? [{ x: cerb.x, y: cerb.y }] : []; den = null; fieldCache = { key: "", f: null }; heroField = null;
  gateIdx = penBox ? (() => { const g = PENS.gateAt(penBox); return g.y * W + g.x; })() : -1;
  if (cerb) findDen();
}
function addToHerd(g) {
  const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
  g.st = "herded"; g.fear = 0; g.grace = 0; herd.push(g);
  pop(g.x, g.y, "woof!"); voiceNote("woof", 0);
  say(`Cerberus herded a goat. He has ${herd.length}.`);
  speak("herd", cerb);
}
function freeHerd() {   // he passed out: his goats walk back to you, won
  for (const g of herd) if (g.st === "herded") { g.st = "homing"; g.t = CERB.RETURN_SECS; g.fear = 0; g.won = true; pop(g.x, g.y, "baa!"); }
  herd = []; dogTrail = [{ x: cerb.x, y: cerb.y }];
}
function dogTrailPoint(back) {
  let acc = 0; const tr = dogTrail;
  for (let i = tr.length - 1; i > 0; i--) { const a = tr[i], b = tr[i - 1], s = Math.hypot(a.x - b.x, a.y - b.y); if (acc + s >= back) { const k = (back - acc) / s; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; } acc += s; }
  return tr[0] || cerb;
}
function dogGo(i, speed, dt) {   // one step toward square i along his paths; true once he stands on it
  const f = fieldTo(i), here = at(cerb), to = { x: i % W + .5, y: ((i / W) | 0) + .5 };
  if (f[here] >= 1e9) return true;   // he can't get there from here (a wall moved): give up on it
  const tg = f[here] === 0 ? to : downhill(cerb, f, to), dx = tg.x - cerb.x, dy = tg.y - cerb.y, d = Math.hypot(dx, dy), mv = speed * dt * groundPace(cerb);
  if (d <= mv) { cerb.x = tg.x; cerb.y = tg.y; } else { cerb.x += dx / d * mv; cerb.y += dy / d * mv; }
  if (Math.abs(dx) > .02) cerb.face = Math.sign(dx);
  return f[here] === 0 && d <= mv;
}
function nextGoat() {   // the nearest loose goat he can walk to
  const mine = bfs(at(cerb), dogTile); let best = null, bd = 1e9;
  for (const g of goats) {
    if (!(g.st === "idle" || g.st === "scatter") || safeTile(tileAt(g.x, g.y)) || g.shove) continue;
    const s = standFor(g); if (s < 0 || mine[s] >= bd || !(homeField[s] <= L.cerberus.reach)) continue;   // only goats near the middle (AI assumption)
    bd = mine[s]; best = { g, s };
  }
  return best;
}
// where a scattered goat runs: a goat path square 2 to 4 steps away, as far from what scared it as it can get (AI assumption)
function scatterSpot(g, from) {
  const s = at(g), d = new Map([[s, 0]]), q = [s]; let best = s, bd = -1;
  for (let k = 0; k < q.length; k++) { const c = q[k], n0 = d.get(c); if (n0 >= 2) { const v = Math.hypot(c % W + .5 - from.x, ((c / W) | 0) + .5 - from.y) + Math.random() * .6; if (v > bd) { bd = v; best = c; } } if (n0 >= 4) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = c + dy * W + dx; if (!d.has(n) && !goatBlocks(grid[n]) && !safeTile(grid[n]) && !(PUSHW && PUSHW.has(n))) { d.set(n, n0 + 1); q.push(n); } } }
  return { x: best % W + .5, y: ((best / W) | 0) + .5 };
}
function scatter(g, from) { const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1); g.st = "scatter"; g.spot = scatterSpot(g, from); g.t = L.cerberus.scatter; g.fear = Math.min(90, g.fear + 30); }
function bark() {   // his bark: goats following you, near you, scatter; then they are loose, so he may take them
  let n = 0;
  for (const g of [...flock]) { if (dist(g, hero) > CERB.BARK_REACH || safeTile(tileAt(g.x, g.y))) continue; scatter(g, cerb); n++; }
  if (n) { popBig(cerb.x, cerb.y - .4, "WOOF!"); shake = .3; voiceNote("woof", 1); say(`Cerberus barked and ${n} of your goat${n === 1 ? "" : "s"} scattered! Bring him the honey cake.`); speak("nocake", cerb); }
  return n;
}
const asleep = () => !!cerb && cerb.sleepT > 0;
const busyDog = () => !cerb || asleep() || cerb.eatT > 0 || cerb.wakeT >= 0 || cerb.happy;
function feed() {   // he eats the honey cake (Kelly's picture), then falls asleep; his goats come back to you
  cakeHeld = false; cake = null; cerb.eatT = CERB.EAT_SECS; cerb.trotT = cerb.growlT = 0; cerb.target = null; cerb.mode = "eat";
  popBig(cerb.x, cerb.y - .5, "nom nom"); shake = .2;
  const n = herd.length; freeHerd();
  say(n ? `Cerberus is eating the honey cake. ${n} goat${n === 1 ? " is" : "s are"} coming back to you!` : "Cerberus is eating the honey cake.");
  speak("nap", cerb);
}
function stepCerberus(dt) {
  const near = dist(hero, cerb) < L.cerberus.radius;
  herd = herd.filter(g => g.st === "herded");
  cerb.barkT = Math.max(0, cerb.barkT - dt); cerb.pause = Math.max(0, cerb.pause - dt);
  if (cake && !cakeHeld && !cake.gone && dist(hero, cake) < CERB.CAKE_REACH) { cakeHeld = true; pop(hero.x, hero.y - .6, "honey cake!"); say("You found the honey cake. Walk into Cerberus' ring to feed it to him."); speak("cake", hades && !hades.gone ? hades : null); }
  if (cerb.eatT > 0) { if ((cerb.eatT -= dt) <= 0) { cerb.eatT = 0; cerb.sleepT = L.cerberus.sleep; cerb.slept = 0; cerb.mode = "sleep"; popBig(cerb.x, cerb.y - .5, "Z z z"); } return; }
  if (asleep()) { cerb.slept += dt; if ((cerb.sleepT -= dt) <= 0) { cerb.sleepT = 0; cerb.wakeT = 0; cerb.mode = "wake"; popBig(cerb.x, cerb.y - .5, "WOOF?"); } return; }
  if (cerb.wakeT >= 0) {   // opens an eye, stretches, shakes, then sits happy
    cerb.wakeT += dt; const end = CERB.WAKE_FRAMES.reduce((a, b) => a + b, 0);
    if (cerb.wakeT >= end) { cerb.wakeT = -1;
      if (RULE.CERBERUS_WAKES_HAPPY) { cerb.happy = true; cerb.mode = "happy"; speak("wake", cerb); say("Cerberus woke up happy. He leaves your goats alone now."); }
      else { cerb.mode = "look"; cerb.thinkT = 0; if (!cake) { const y = L.map.findIndex(r => r.includes("h")); if (y >= 0) { const x = L.map[y].indexOf("h"); cake = { x: x + .5, y: y + .5, sx: x, sy: y }; } } speak("wakeHerd", cerb); say("Cerberus woke up and is herding again. A new honey cake waits in Hades' palace."); } }
    return;
  }
  if (cerb.happy) { cerb.mode = "happy"; if (Math.random() < dt * .25) pop(cerb.x + (Math.random() - .5) * .6, cerb.y - .9, "\u2665"); return; }   // sits where he woke, tail wagging
  if (cakeHeld && near) { feed(); return; }
  if (near && cerb.trotT <= 0 && cerb.growlT <= 0) { cerb.growlT = CERB.GROWL; if (cerb.barkT <= 0 && flock.length) { cerb.barkT = CERB.BARK_EVERY; cerb.barkAt = CERB.GROWL * .5; } }
  let moved = false;
  if (cerb.growlT > 0) {   // he stands and growls (his guarding picture), barks, then trots off with his herd
    cerb.mode = "growl"; const g0 = cerb.growlT; cerb.growlT -= dt;
    if (cerb.barkAt != null && g0 > cerb.barkAt && cerb.growlT <= cerb.barkAt) { cerb.barkAt = null; bark(); }
    if (cerb.growlT <= 0) cerb.trotT = CERB.TROT_SECS;
  } else if (cerb.trotT > 0) {   // trotting off: the next square that is farthest from you on his paths
    cerb.trotT -= dt; cerb.mode = "trot";
    const hf = heroPaths(), here = at(cerb); let best = here, bd = hf[here];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = here + dy * W + dx; if (dogTile(n) && hf[n] < 1e9 && hf[n] > bd) { bd = hf[n]; best = n; } }
    dogGo(best, L.cerberus.speed * CERB.TROT_PACE, dt); moved = true;
  } else if (cerb.pause > 0) cerb.mode = "pause";
  else {   // collect: look for the nearest loose goat now and then; walk to it and take it
    const tg0 = cerb.target;
    if ((cerb.thinkT -= dt) <= 0 || (tg0 && !(tg0.g.st === "idle" || tg0.g.st === "scatter"))) { cerb.thinkT = CERB.RETHINK; cerb.target = nextGoat(); }
    const tg = cerb.target;
    if (tg) {
      cerb.mode = "collect"; tg.s = standFor(tg.g);
      const arrived = tg.s < 0 || dogGo(tg.s, L.cerberus.speed, dt); moved = true;
      if (dist(cerb, tg.g) < CERB.COLLECT_RANGE || (arrived && dist(cerb, tg.g) < 1.05)) { addToHerd(tg.g); cerb.target = null; cerb.thinkT = 0; cerb.pause = CERB.PICK_PAUSE; }
      else if (arrived) cerb.target = null;
    } else if (den) {   // nobody to take: to his den, away from the pen, then stroll there
      if (cerb.mode !== "den") { cerb.mode = "home"; if (dogGo(den.i, L.cerberus.speed, dt)) { cerb.mode = "den"; cerb.tx = den.i % W; cerb.ty = (den.i / W) | 0; cerb.px = cerb.py = -1; pickStep(cerb, denHome); } }
      else stroll(cerb, L.cerberus.speed * .5, dt, denHome);
      moved = true;
    }
  }
  if (moved) { cerb.moving = true; const l = dogTrail[dogTrail.length - 1]; if (!l || Math.hypot(l.x - cerb.x, l.y - cerb.y) > .06) { dogTrail.push({ x: cerb.x, y: cerb.y }); if (dogTrail.length > 500) dogTrail.shift(); } } else cerb.moving = false;
}
function heroPaths() { if (!heroField || time - heroFieldT > .25 || heroFieldK !== mapVer) { heroField = bfs(at(hero), i => !goatBlocks(grid[i]) || grid[i] === "fence"); heroFieldT = time; heroFieldK = mapVer; } return heroField; }
function stepHerdGoat(g, dt) {   // a goat in his herd follows his trail; one that fell behind walks his paths to him
  const k = herd.indexOf(g), tgt = dogTrailPoint((k + 1) * CERB.HERD_GAP);
  let dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
  if (d > CERB.HERD_SNAP) { const f = fieldTo(at(cerb)), s = f[at(g)] < 1e9 ? downhill(g, f, cerb) : tgt; dx = s.x - g.x; dy = s.y - g.y; d = Math.hypot(dx, dy); }
  if (d > .01) { const mv = Math.min(d, TUNE.goatSpeed * .8 * dt * groundPace(g) * Math.min(1, d * 2)); goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
  g.fear = 0;
}
function stepHomingGoat(g, dt) {   // after he passes out his goats walk to you; they join you when they reach you, or wait where they are
  if ((g.t -= dt) <= 0) { g.st = "idle"; return; }
  if (dist(g, hero) < TUNE.pickup && hero.lift < .5) { g.st = "follow"; g.won = true; g.met = true; flock.push(g); pop(g.x, g.y, "baa"); return; }
  const f = bfs(at(hero), i => !goatBlocks(grid[i])), i = at(g), tg = f[i] >= 1e9 ? null : f[i] <= 1 ? hero : downhill(g, f, hero);
  if (!tg) { g.st = "idle"; return; }
  const dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy);
  if (d > .01) { const mv = Math.min(d, TUNE.goatSpeed * CERB.RETURN_PACE * dt * groundPace(g)); goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
}

// ---------- simulation ----------
function step(dt) {
  time += dt;
  if (msgTimer > 0 && (msgTimer -= dt) <= 0) hud.msg.textContent = "";
  if (gateShut > 0) { gateShut += dt; if (gateShut > .35) { gateShut = 0; beginEnd(); } return; }   // the last goat is in: the ending, then the card
  if (scene) { stepScene(dt); return; }   // Hades' and Persephone's scenes hold the game and the clock (AI assumption)
  if ((levelT -= dt) <= 0) { levelT = 0; updateHud(); beginEnd(true); return; }
  if ((phaseT -= dt) <= 0) { startScene(together() ? "leave" : "fetch"); return; }
  flipFx = Math.max(0, flipFx - dt);

  // shepherd (Persephone's, unchanged but for the ice)
  const [ix, iy, run, tilted] = moveInput();
  let sp;
  if (tilted && TERRAIN.steer) { const pace = groundPace(hero); sp = TERRAIN.steer.move(hero, ix, iy, dt, { walk: TUNE.maxSpeed * pace, run: TUNE.runSpeed * pace, pace, ice: 0 }); }
  else {
    hero.vx += ix * TUNE.accel * dt; hero.vy += iy * TUNE.accel * dt;
    const fr = Math.max(0, 1 - TUNE.friction * dt * (ix || iy ? 0.35 : 1));
    hero.vx *= fr; hero.vy *= fr;
    sp = Math.hypot(hero.vx, hero.vy);
    const push = Math.min(1, Math.hypot(ix, iy));
    const top = (run ? TUNE.runSpeed : TUNE.maxSpeed * (push > 0 && push < 1 && !keys.size ? Math.max(.35, push / TUNE.stickRun) : 1)) * groundPace(hero);
    if (sp > top) { hero.vx *= top / sp; hero.vy *= top / sp; }
  }
  if (Math.abs(hero.vx) > .3) hero.face = Math.sign(hero.vx);
  hero.walk = sp > .5 ? hero.walk + dt : 0;
  const cx = Math.floor(hero.x) + .5, cy = Math.floor(hero.y) + .5, ea = Math.min(1, TUNE.assist * dt);   // corner help
  if (Math.abs(ix) > Math.abs(iy) && !heroBlocks(tileAt(hero.x + Math.sign(ix) * .6, cy))) hero.y += (cy - hero.y) * ea;
  if (Math.abs(iy) > Math.abs(ix) && !heroBlocks(tileAt(cx, hero.y + Math.sign(iy) * .6))) hero.x += (cx - hero.x) * ea;
  if (hopT) {   // over the wall: a hop, while it slides back under him
    hopT.t = Math.min(1, hopT.t + dt / .3); const k = smooth(hopT.t); hero.x = hopT.x0 + (hopT.x - hopT.x0) * k; hero.y = hopT.y0 + (hopT.y - hopT.y0) * k; hero.vx = hero.vy = 0; hero.lift = Math.sin(hopT.t * Math.PI) * 1.5;
    if (hopT.t >= 1) { hopT = null; trail = [{ x: hero.x, y: hero.y }]; }
  }
  const hitX = hopT ? 0 : moveAxis(hero, "x", hero.vx * dt, TUNE.heroR, heroBlocks, true), hitY = hopT ? 0 : moveAxis(hero, "y", hero.vy * dt, TUNE.heroR, heroBlocks, true);
  if (!hopT) PUSHW.press(dt, ix, iy); PUSHW.step(dt);
  if (TR) TR.step(dt);
  if (Math.max(hitX, hitY) > TUNE.thudSpeed) thud();
  if (sp > TUNE.maxSpeed * 1.15) for (const g of flock) if (dist(g, hero) < 3.5) g.fear += TUNE.rushFear * dt;   // running scares the herd
  hero.lift += ((tileAt(hero.x, hero.y) === "fence" ? 1 : 0) - hero.lift) * Math.min(1, dt * 14);
  const last = trail[trail.length - 1];
  if (!last || Math.hypot(last.x - hero.x, last.y - hero.y) > .06) { trail.push({ x: hero.x, y: hero.y }); if (trail.length > 600) trail.shift(); }

  // shrines (Kelly: "leave them poofing into the pen at a shrine for now"): the goats with you go straight to the pen
  const ht = idx(hero.x, hero.y);
  if (ht !== heroTile) {
    heroTile = ht;
    if (grid[ht] === "shrine") {
      const near = flock.filter(g => dist(g, hero) < TUNE.loseTrail + .5);
      usedShrines.add(shrineId(ht)); near.forEach(g => teleport(g, ht, true));
      if (near.length) { pop(hero.x, hero.y, `+${near.length} home`); say(`The shrine sent ${near.length} goat${near.length === 1 ? "" : "s"} to the pen!`); speak("shrine", hero); }
    }
  }

  // Hades paces his palace (heartbroken while he's alone); Persephone strolls near where she came back
  if (hades && !hades.gone) {
    if (hades.back) { const f = bfs(hades.sy * W + hades.sx, i => walks(grid[i]) && !PUSHW.has(i)), i = at(hades);
      if (f[i] >= 1e9 || f[i] === 0) { hades.back = false; hades.tx = Math.floor(hades.x); hades.ty = Math.floor(hades.y); hades.px = hades.py = -1; }
      else { const tg = downhill(hades, f, { x: hades.sx + .5, y: hades.sy + .5 }), dx = tg.x - hades.x, dy = tg.y - hades.y, d = Math.hypot(dx, dy), mv = L.hades.speed * 2 * dt; if (d <= mv) { hades.x = tg.x; hades.y = tg.y; } else { hades.x += dx / d * mv; hades.y += dy / d * mv; } if (Math.abs(dx) > .02) hades.face = Math.sign(dx); hades.moving = true; } }
    else { const x0 = hades.x, y0 = hades.y; stroll(hades, L.hades.speed * (together() ? 1 : .6), dt, hades.home); hades.moving = Math.hypot(hades.x - x0, hades.y - y0) > 1e-4; }
  }
  if (per && !per.gone) { const x0 = per.x, y0 = per.y; stroll(per, L.persephone.speed, dt, per.home); per.moving = Math.hypot(per.x - x0, per.y - y0) > 1e-4; }
  stepFur();
  if (cerb) stepCerberus(dt);

  for (const g of goats) {
    if (g.eatT > 0) g.eatT -= dt;
    if (g.shove) { const s = g.shove, k = Math.min(1, dt * 12); g.x += (s.x - g.x) * k; g.y += (s.y - g.y) * k; if ((s.t += dt) > .25) { g.x = s.x; g.y = s.y; g.shove = null; } continue; }
    if (g.st === "saved") { const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy); if (d > .02) { const mv = Math.min(d, 2.5 * dt); g.x += dx / d * mv; g.y += dy / d * mv; } continue; }
    if (g.st === "herded") { stepHerdGoat(g, dt); continue; }
    if (g.st === "homing") { stepHomingGoat(g, dt); continue; }
    g.grace = Math.max(0, g.grace - dt);
    const tile = tileAt(g.x, g.y);
    if (g.st === "shrine") continue;
    if (g.st === "scatter") {   // it runs from what scared it, then stands about (a loose goat again)
      const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy);
      if (d > .03) { const mv = Math.min(d, 3.4 * dt * groundPace(g)); goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
      if ((g.t -= dt) <= 0 || d <= .03) { g.st = "idle"; g.fear = Math.min(g.fear, 40); }
      continue;
    }
    g.fear = Math.max(0, Math.min(100, g.fear - (tile === "shrine" ? TUNE.shrineRate : TUNE.calmRate) * dt));
    if (g.st === "fainted") { if ((g.t -= dt) <= 0) { g.st = "idle"; g.fear = 25; } continue; }
    if (g.fear >= 100) { faint(g, TUNE.faintTime); continue; }
    if (g.st === "idle" && dist(g, hero) < TUNE.pickup && hero.lift < .5 && (!TR || g.won || TR.feed(g))) {
      const again = !TR || (g.won && g.met); g.met = true; g.st = "follow"; flock.push(g); if (again) pop(g.x, g.y, "baa"); }
    if (g.st === "follow") {
      const home = inPen(hero);
      let tgt = home ? hero : trailPoint((flock.indexOf(g) + 1) * TUNE.followGap);
      if (penBox && dist(g, hero) < TUNE.loseTrail + 1 && g.x > penBox.x - 4) tgt = PENS.viaGate(penBox, g, tgt);   // goats go round by the gate
      const dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
      if (d > .01) { const mv = Math.min(d, TUNE.goatSpeed * dt * groundPace(g) * Math.min(1, d * 2)); goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
      if (tileAt(g.x, g.y) === "shrine") { usedShrines.add(shrineId(idx(g.x, g.y))); teleport(g, idx(g.x, g.y)); speak("shrine", g); continue; }
      if (inPen(g)) { flock.splice(flock.indexOf(g), 1); pop(g.x, g.y, "home!"); speak("home", g); g.st = "saved"; penSpot(g); continue; }
      // Kelly: "I kind of like that they drop off. It's annoying and makes you have to go recollect them."
      if (dist(g, hero) > TUNE.loseTrail) {
        g.st = "idle"; flock.splice(flock.indexOf(g), 1); pop(g.x, g.y, "baa?");
        const fenceNear = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([ox, oy]) => tileAt(g.x + ox, g.y + oy) === "fence");
        say(fenceNear ? "Goats can't jump fences. Go back the long way." : "A goat lost the trail. Go back for it.");
      }
    }
  }
  updateHud();
  stepGuide(dt);
  if (homeCount() >= goal && !flock.length) gateShut = .001;   // every goat is home
}
function moveAxis(o, ax, d, r, blocks, bounce) {
  // squares it already overlaps can't stop it (the thaw can put water under somebody's edge): stopping there threw a goat clean off the map (Dec 29)
  const px0 = Math.floor(o.x - r), px1 = Math.floor(o.x + r), py0 = Math.floor(o.y - r), py1 = Math.floor(o.y + r);
  o[ax] += d;
  const x0 = Math.floor(o.x - r), x1 = Math.floor(o.x + r), y0 = Math.floor(o.y - r), y1 = Math.floor(o.y + r);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!blocks(tileAt(tx, ty)) || (tx >= px0 && tx <= px1 && ty >= py0 && ty <= py1)) continue;
    const v = bounce ? (ax === "x" ? o.vx : o.vy) : 0;
    if (ax === "x") o.x = d > 0 ? tx - r - 1e-4 : tx + 1 + r + 1e-4; else o.y = d > 0 ? ty - r - 1e-4 : ty + 1 + r + 1e-4;
    if (bounce) { if (ax === "x") o.vx = 0; else o.vy = 0; }   // slide along the hedge instead of bouncing off it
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


// ---------- the pen, shrines, prompts ----------
const shrineId = i => { while (grid[i - 1] === "shrine" && i % W) i--; while (grid[i - W] === "shrine") i -= W; return i; };   // a shrine is a block of tiles: its top left one names it
const inPen = o => tileAt(o.x, o.y) === "pen";
const homeCount = () => goats.filter(g => g.st === "saved").length;
const shortBy = () => 0;          // nobody is lost for good in Hades' level (Cerberus eats nobody), so you're never short
const canStop = () => false;      // ... and there is no "Finish with fewer"
const slotAt = n => ({ x: penBox.x + .45 + (n % 3) * .55, y: penBox.y + [.7, 1.5, 1.1, 1.85][((n / 3) | 0) % 4] });
function penSpot(g) {   // the first free place in the pen
  const used = new Set(goats.filter(o => o !== g && o.st === "saved").map(o => o.slot)); let n = 0; while (used.has(n)) n++;
  g.slot = n; g.spot = slotAt(n);
}
// What's still needed, and where (Persephone's prompts, Kelly: "if you're wandering around for a while, it should give you a hint to
// where the missing goat is"). Hades' steps (AI assumptions): goats still out (find), every goat left in Cerberus' herd (get the honey
// cake, then feed him), everyone with you (home). The arrow carries the face of who or what to go to.
const GUIDE = { find: 14, arrow: 9, again: 16 };
let guide = null;
function stepGuide(dt) {
  if (!guide) guide = { t: 0, stage: "", next: 0, mark: "", at: null, bleat: 0 };
  const u = guide, out = goats.filter(g => ["idle", "scatter", "fainted", "homing"].includes(g.st)), held = herd.length;
  const near = l => l.slice().sort((a, b) => dist(a, hero) - dist(b, hero))[0], pen = { x: penBox.x + penBox.w / 2, y: penBox.y + penBox.h / 2 };
  let stage = "", at = null, face = null;
  if (out.length && !flock.length) { stage = "find"; at = near(out); face = "goat"; }
  else if (held && !out.length && !busyDog()) { if (cakeHeld) { stage = "feed"; at = cerb; face = "cerberus"; } else if (cake) { stage = "fetchCake"; at = cake; face = "cake"; } }
  else if (flock.length && !out.length && !held) { stage = "home2"; at = pen; face = "pen"; }
  const mark = stage + flock.length + "," + homeCount() + "," + held + "," + cakeHeld;
  if (mark !== u.mark) { const same = stage === u.stage; u.mark = mark; u.t = 0; u.stage = stage; u.next = same ? Math.max(u.next, GUIDE.arrow) : stage === "find" ? GUIDE.find : 1.5; }
  const by = at && dist(at, hero) < 3 && (face !== "goat" || canHear(hero, at)); if (by) u.t = Math.min(u.t, stage === "find" ? 0 : GUIDE.arrow);
  u.t += dt; const now = stage === "fetchCake" || stage === "feed";   // the boss is all that's left: show the way at once
  u.at = at; u.face = face; u.show = !!at && !by && (now || u.t > (stage === "find" ? GUIDE.find : GUIDE.arrow));
  if (u.show && face === "goat" && (u.bleat -= dt) <= 0) { u.bleat = 4; voiceNote("bleat", 0); }
  if (held && !cakeHeld && cake && !heard.has("cakeWhere") && (!talk || talk.who === "storyteller")) { speak("cakeWhere", null); }
  if (talk || talkQ.length) return;
  if (by) u.next = Math.max(u.next, 4); else u.next -= dt;
  if (stage && u.next <= 0 && !by && SPEECH.lines[stage]) { u.next = GUIDE.again; talk = makeLine(stage, null, { out: out.length, held, n: stage === "find" ? out.length : held }); }
}
function drawGuide() {   // the arrow: over them when they're on the screen, at the edge toward them when they're not
  const u = guide; if (state !== "play" || !u || !u.show || !u.at || stop || scene) return;
  const f = u.face === "goat" ? SPEECH.voices.goat.faces.blank : u.face === "cerberus" ? SPEECH.voices.cerberus.faces.plain : null, r = Math.max(15, T * .36), p = toScreen(u.at.x, u.at.y), b = Math.sin(time * 6) * T * .06;
  const m = r * 1.7, on = p.x > m * .6 && p.x < VW - m * .6; let x, y, a;
  if (on) { const up = p.y - T * 1.25 - r > BH + r; x = p.x; y = up ? p.y - T * 1.2 - r + b : p.y + T * .75 + r + b; a = up ? Math.PI / 2 : -Math.PI / 2; }
  else { const s = p.x < VW / 2 ? -1 : 1; x = s < 0 ? m + b : VW - m + b; y = Math.max(BH + T * 1.5, Math.min(BH + VH * .5, p.y)); a = Math.atan2((p.y - y) * .35, p.x - x); }
  ctx.save(); ctx.fillStyle = "#62f8d5"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(r * 1.65, 0); ctx.lineTo(r * .75, -r * .72); ctx.lineTo(r * .75, r * .72); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  if (f) faceDot(f, x, y, r, "#fbf6e6", "#0b0805"); else { ctx.fillStyle = "#fbf6e6"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); drawFit(art(u.face === "cake" ? ASSETS.items.cake : ASSETS.pen.gate[0]), x - r * .72, y - r * .72, r * 1.44, r * 1.44); }
  ctx.restore();
}
function teleport(g, at, quiet) {
  const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
  for (let k = 0; k < 6; k++) puffs.push({ x: g.x, y: g.y, vx: Math.cos(k * 1.05) * 1.2, vy: Math.sin(k * 1.05) * 1.2 - .8, life: .7 });
  if (!quiet) pop(g.x, g.y, "home!");
  g.st = "saved"; penSpot(g); g.x = g.spot.x; g.y = g.spot.y;
  for (let k = 0; k < 6; k++) puffs.push({ x: g.x, y: g.y, vx: Math.cos(k * 1.05) * 1.2, vy: Math.sin(k * 1.05) * 1.2 - .8, life: .7 });
}
function thud() {
  shake = .25; say("Thud! Easy on the walls.");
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
function updateHud() {   // the page's own chips (hidden in version 2; the bar on the canvas shows the same things)
  hud.saved.textContent = homeCount(); hud.alive.textContent = goats.length; hud.total.textContent = goal;
  const s = Math.max(0, Math.ceil(phaseT));
  $("seasonName").textContent = together() ? "Persephone" : "Alone"; $("seasonTime").textContent = `${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}`;
  const lt = Math.max(0, Math.ceil(levelT)); $("levelTime").textContent = `${(lt / 60) | 0}:${String(lt % 60).padStart(2, "0")}`;
  $("levelTime").parentNode.classList.toggle("low", lt <= 15);
}
// ---------- drawing ----------
// Version 2 view (Persephone's) (Kelly: "make it look down on the maze for now, but we might do a side scroll a little later."): every map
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
  if (state === "end" && fin) return endCam();
  if ((state === "won" || state === "lost") && fin) return endView();   // behind the card the view stays on the pen
  if (state === "play" && scene) return clampView(scene.k === "leave" ? scene.at : scene.t >= FETCH[0] + SCENE.smoke * .5 ? scene.to : scene.at);
  return clampView(hero);
}
const overview = () => ({ x: W * T / 2, y: H * T / 2, z: Math.min(1, VW / (W * T), VH / (H * T)) });
function aimCamera(k) {
  if (!hero || !grid) return;
  const t = camTarget(); cam.x += (t.x - cam.x) * k; cam.y += (t.y - cam.y) * k; cam.z += (t.z - cam.z) * k;
}
addEventListener("resize", window.TERRAIN && TERRAIN.steer && TERRAIN.steer.calm ? TERRAIN.steer.calm(layout) : layout);   // Dec 27: the bars showing or hiding don't reshape a maze being played

// ---------- the bar along the top (Current A "The bar at the top", AI assumption) ----------
// "The pen is the left end. Your face moves right on the way out and left on the way back. Pink dots are goats still out.
// The season has its own countdown beside it." Shrines sit on the line as white dots, gold once used. The Menu button
// (nav.js) sits at its right end. In the intro it is empty.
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
function drawBar() {   // Persephone's bar, turned round: the pen is the RIGHT end of the line here
  const h = Math.round(BH * .72), y = (BH - h) / 2, fs = Math.max(10, Math.round(BH * .36)), menuW = Math.max(64, BH * 2.3);
  ctx.save();
  ctx.fillStyle = together() ? "#1d3b3a" : "#241c33"; ctx.fillRect(0, 0, VW, BH);
  ctx.fillStyle = "#0b0805"; ctx.fillRect(0, BH - 2, VW, 2);
  if (state === "open") { ctx.restore(); return; }   // the opening: "Skip intro" is its own button, under the bar
  let x = 8;
  x += pill(x, y, h, `Home ${homeCount()} of ${goal}`, "#140f1f", "#fbf6e6", fs) + 6;
  if (TR) x += TR.drawBar(ctx, x, y, h, fs) + 2;
  if (cakeHeld) { const r = h * .54; ctx.fillStyle = "#f2c230"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + r, y + h / 2, r, 0, 7); ctx.fill(); ctx.stroke(); drawFit(art(ASSETS.items.cake), x + r * .2, y + h / 2 - r * .8, r * 1.6, r * 1.6); x += r * 2 + 6; }
  if (herd.length) x += pill(x, y, h, `Cerberus ${herd.length}`, "#7a3a12", "#fbf6e6", fs, "#0b0805") + 6;
  const low = phaseT <= 5 || !!scene, label = scene ? (scene.k === "leave" ? "Hades alone" : "Persephone!") : together() ? `Persephone ${mmss(phaseT)}` : `Hades alone ${mmss(phaseT)}`;
  x += pill(x, y, h, label, low ? "#62f8d5" : "#140f1f", low ? "#1d1b18" : "#fbf6e6", fs, low ? "#0b0805" : null) + 10;
  ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
  const tt = mmss(levelT), tw = ctx.measureText(tt).width + h * .9, tx = VW - menuW - tw - 6;
  pill(tx, y, h, tt, levelT <= 15 ? "#e8335f" : "#140f1f", "#fbf6e6", fs);
  const x0 = x + 4, x1 = tx - 14 - h * .6, cy = BH * .42, along = gx => x0 + (x1 - x0 - h * .5) * Math.max(0, Math.min(1, gx / W));
  if (x1 - x0 > 60) {
    drawFit(art(ASSETS.pen.gate[0]), x1 - h * .1, cy - h * .45, h * .9, h * .9);
    ctx.strokeStyle = "rgba(251,246,230,.75)"; ctx.lineWidth = Math.max(2, BH * .08); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1 - h * .3, cy); ctx.stroke();
    for (let i = 0; i < W * H; i++) if (grid[i] === "shrine" && shrineId(i) === i) {   // shrines: white, gold once used
      const sx = along(i % W + 1); ctx.fillStyle = usedShrines.has(i) ? "#f2c230" : "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, cy, h * .2, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.lineWidth = 1; ctx.strokeStyle = "#0b0805";
    for (const g of goats) if (g.st !== "saved" && g.st !== "follow") { ctx.fillStyle = g.st === "herded" ? "#e8862a" : "#ff7aa8"; ctx.beginPath(); ctx.arc(along(g.x), BH * .8, Math.max(2, h * .1), 0, 7); ctx.fill(); ctx.stroke(); }   // pink: still out; orange: in Cerberus' herd
    faceDot(SHEP_FACE, along(hero.x), cy, h * .42, "#fbf6e6", "#0b0805");
  }
  ctx.restore();
}
// ---------- drawing speech (Persephone's) ----------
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
  const top = v.row !== "bottom", rowY = opn || state === "end" ? (top ? BH + T * .5 : BH + VH - T * .5) : top ? toScreen(0, .5).y : toScreen(0, H - .5).y,   // the intro may show the maze small: its words keep to the top and the bottom of the picture
    y = rowY - h / 2;
  let x, side = 0, sx = null;
  if (top) {
    const who = ln.at && (ln.at.x != null) ? ln.at : null;
    sx = who ? toScreen(who.x, 0).x : VW / 2;
    if (who && sx < 4) side = -1; else if (who && sx > VW - 4) side = 1;   // off screen: the tail points the way
    x = Math.max(8 + (side < 0 ? T * .25 : 0), Math.min(VW - w - 8 - (side > 0 ? T * .25 : 0) - (opn && opn.btn ? opn.btn.w + 14 : 0), sx - w / 2));
  } else {
    const z0 = VW * .235;   // the storyteller's place: the bottom hedge, clear of the thumb's corner
    x = Math.max(z0, z0 + (VW - 8 - z0 - w) / 2);
    if (place.rightRoom) x = Math.max(z0, Math.min(x, VW - 8 - w - place.rightRoom));
  }
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = v.bg || "#fbf6e6"; ctx.strokeStyle = v.line || "#0b0805"; ctx.lineWidth = Math.max(2, fs * .17);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(h / 2, fs * .9)); ctx.fill(); ctx.stroke();
  if (top && ln.at && ln.at.x != null) {   // the tail: down toward the speaker, or out to the side she's off toward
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
  let room = 0; stopBtn = null;
  if (canStop()) {   // everyone left is home but you're short: finish with fewer if you like (AI assumption: a button, F on a keyboard)
    const fs = Math.max(11, Math.min(20, T * .27)), label = `Finish with ${homeCount()}`; ctx.save(); ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`; const w = ctx.measureText(label).width + fs * 1.6, bh = fs * 2.2, bx = VW - w - 10, by = toScreen(0, H - .5).y - bh / 2;
    ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(bx, by, w, bh, bh / 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#1d1b18"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(label, bx + w / 2, by + bh / 2 + .5); ctx.restore(); stopBtn = { x: bx, y: by, w, h: bh }; room = w + 12;
  }
  if (talk && (state === "play" || state === "open" || state === "end")) drawLine(talk, { rightRoom: room });
}
function drawStop() {   // the one stop: the maze waits, darker; she speaks first, then the rule, then Keep going
  const s = stop;
  ctx.save(); ctx.fillStyle = "rgba(30,8,16,.38)"; ctx.fillRect(0, BH, VW, VH); ctx.restore();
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

// ---------- drawing the world ----------
// a palace piece on its block (192 px is one block; ASSETS.wallBox says where its picture reaches past it). scale > 1 stands it taller, feet on the block's floor
function wallPiece(key, x, y, scale = 1, alpha = 1) {
  const im = art(ASSETS.walls[key]); if (!im || alpha <= 0) return; const b = ASSETS.wallBox[key] || [0, 0, 192, 192], k = T * scale / 192;
  const ox = x * T + (T - T * scale) / 2, oy = y * T + T - T * scale;
  if (alpha < 1) { ctx.save(); ctx.globalAlpha *= alpha; } ctx.drawImage(im, ox + b[0] * k, oy + b[1] * k, b[2] * k, b[3] * k); if (alpha < 1) ctx.restore();
}
const firstOf = (x, y, c) => L.map[y][x] === c && (x === 0 || L.map[y][x - 1] !== c) && (y === 0 || L.map[y - 1][x] !== c);
function drawTiles() {
  const A = ASSETS.walls, isWall = (x, y) => grid[y * W + x] === "wall" && !PUSHW.has(y * W + x), under = (x, y) => PUSHW.has(y * W + x) ? PUSHW.under(y * W + x) : grid[y * W + x];
  FLOORS.paint(ctx, { T, W, H, path: ASSETS.ground.path, on: ASSETS.ground.on, kind: under, wall: isWall });   // purple ash and purple mud with round edges
  const pf = art(ASSETS.palaceFloor); if (pf) { const w = Math.min(palaceEnd + 1, 40), s = pf.width / 40; ctx.drawImage(pf, 0, 0, w * s, Math.min(H, 10) * s, 0, 0, w * T, Math.min(H, 10) * T); }   // Kelly's one slab, laid once from the top left
  const hw = VW / 2 / cam.z + T * 2, hh = VH / 2 / cam.z + T * 2, seen = (x, y) => !((x + 1) * T < cam.x - hw || x * T > cam.x + hw || (y + 1) * T < cam.y - hh || y * T > cam.y + hh);
  // palace walls: Kelly's bricks, torches, pomegranate niches and Cerberus carvings; the walls touch (their pictures reach a little past the block)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (look[y * W + x] === "brick" && seen(x, y)) { ctx.fillStyle = ASSETS.behind; ctx.fillRect(x * T, y * T, T + .5, T + .5); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (look[i] !== "brick" || !seen(x, y)) continue; const d = deco.get(i), k = bloomK(i);
    if (d === "lamp") wallPiece(torchLit(i) ? "lampLit" : "lampOut", x, y);
    else if (d === "niche") { wallPiece("niche", x, y, 1, 1 - k * .6); if (k > 0) wallPiece("nicheBloom", x, y, 1, Math.min(1, k * 1.4)); }   // wilted away from her; in flower, glowing a little, inside her circle
    else wallPiece(d === "carving" ? "carving" : "brick", x, y);
  }
  // hedges out in the garden: the dogwood red (drawn in code, thorn-hedge.js); her teal leaves inside her circle (Kelly picked hedge 1)
  const isHedge = (x, y) => x >= 0 && y >= 0 && x < W && y < H && look[y * W + x] === "hedge" && bloomK(y * W + x) < .5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (look[i] !== "hedge" || !seen(x, y)) continue; const k = bloomK(i);
    if (k < .9) { ctx.save(); ctx.globalAlpha = 1 - smooth((k - .3) / .6); if (window.HEDGE) HEDGE.draw(ctx, isHedge, x, y, T); else { ctx.fillStyle = "#5c1f24"; ctx.fillRect(x * T, y * T, T, T); } ctx.restore(); }
    if (k > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5); drawFit(art(A.hedgeTeal), x * T - T * .05, y * T - T * .05, T * 1.1, T * 1.1); ctx.restore(); }
  }
  // lakes of souls (soul-lakes.js): tiles that join into any shape, ghosts after all of them
  const isLake = (x, y) => tileAt(x, y) === "pond";
  if (window.SOULS) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isLake(x, y) && seen(x, y)) SOULS.draw(ctx, isLake, x, y, T); SOULS.drawGhosts(ctx, souls, T, time); }
  if (doors) drawFit(art(A.doors), doors.x * T, doors.y * T, T * 2, T * 5);   // swung in, standing on the floor: everyone walks over them
  if (penBox) PENS.drawPen(penBox, gateK);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, c = L.map[y][x]; if (!seen(x, y)) continue;
    if (c === "K" && firstOf(x, y, "K")) drawFit(art(A.throne), x * T - T * .02, y * T - T * .06, T * 2.04, T * 2.06);
    if (grid[i] === "shrine" && shrineId(i) === i) {   // the plain skull shrine, 2 by 2; a used one glows gold at its foot (AI assumption)
      if (usedShrines.has(i)) { ctx.save(); ctx.fillStyle = "rgba(255,200,30,.7)"; ctx.beginPath(); ctx.ellipse((x + 1) * T, (y + 1.6) * T, T * (.8 + Math.sin(time * 3) * .02), T * .24, 0, 0, 7); ctx.fill(); ctx.restore(); }
      drawFit(art(A.shrine), x * T, y * T, T * 2, T * 2);
    }
    if (c === "C") { const k = bloomK(i); wallPiece("column", x, y, 1.25, 1 - smooth(k * 1.4)); if (k > 0) wallPiece("columnBloom", x, y, 1.25, Math.min(1, k * 1.4)); }   // Kelly: "a little bigger so they read better"
    if (c === "B") wallPiece(torchLit(i) ? "flameLit" : "flameOut", x, y, 1.25);
    if (grid[i] === "fence") { const along = TERRAIN.fenceAlong(tileAt, x, y); drawFit(art(along ? ASSETS.pen.up : ASSETS.pen.across), x * T, y * T, T, T); }
  }
  if (TR) TR.draw(ctx, T, time);
  if (cake && !cakeHeld && !cake.gone) { const b = Math.sin(time * 2.6) * .04; shadow(cake.x * T, (cake.y + .3) * T, T * .3); drawFit(art(ASSETS.items.cake), (cake.x - .42) * T, (cake.y - .5 + b) * T, T * .84, T * .84); }
  PUSHW.draw(ctx, T, i => art(inPalace(i % W) ? A.movablePalace : A.movableGarden));   // walls you can push: the palace one inside, the garden one outside
}
function shadow(x, y, r) { ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * .35, 0, 0, 7); ctx.fill(); }

function drawGoat(g) {
  const x = g.x * T, foot = (g.y + .3) * T, down = g.st === "fainted" || g.joy, sk = g.fur ? "rust" : "bones", h = T * (down ? ASSETS.tall.goatLying : ASSETS.tall.goat);
  if (g.st === "herded") { ctx.save(); ctx.strokeStyle = "#c62839"; ctx.lineWidth = Math.max(2, T / 16); ctx.beginPath(); ctx.ellipse(x, foot, T * .3, T * .11, 0, 0, 7); ctx.stroke(); ctx.restore(); }   // in Cerberus' herd
  shadow(x, foot, T * .3 * (1 - (g.up || 0) * .5));
  const moving = ["follow", "scatter", "herded", "homing"].includes(g.st) && Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002;
  g.lx = g.x; g.ly = g.y;
  const scared = g.st === "scatter" || g.fear > 55, im = down ? sprite(sk + "Faint") : scared ? sprite(sk + "Scared") : moving ? sprite(sk + "Walk", time + g.x * .13) : sprite(sk + "Idle");
  const bob = (g.up || 0) * T, jit = scared && !down ? Math.sin(time * 60) * T * .025 : 0;
  if (!drawFeet(im, x + jit, foot - bob, h, g.face < 0)) { ctx.fillStyle = "#62f8d5"; ctx.beginPath(); ctx.arc(x, foot - h / 2, h / 3, 0, 7); ctx.fill(); }
  if (state !== "play") return;
  if (TR && g.st === "idle" && TR.wants(g) && !TR.free()) TR.drawWant(ctx, T, x, foot - h - T * .06, time);
  else if (g.st === "idle") { ctx.fillStyle = "#fbf6e6"; ctx.globalAlpha = .5 + .5 * Math.sin(time * 4); ctx.font = `700 ${T * .32}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.fillText("?", x, foot - h - T * .05); ctx.globalAlpha = 1; ctx.textAlign = "start"; }
  if (g.fear > 2 && !down && g.st !== "scatter" && g.st !== "herded") {
    const w = T * .6, f = g.fear / 100, bh = Math.max(3, T / 10);
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(x - w / 2, foot - h - bh - 2, w, bh); ctx.fillStyle = f > .6 ? "#d2452b" : "#e3b23c"; ctx.fillRect(x - w / 2, foot - h - bh - 2, w * f, bh);
  }
  if (g.st === "fainted") { ctx.strokeStyle = "#62f8d5"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, foot - h * .45, T * .42, -Math.PI / 2, -Math.PI / 2 + (1 - g.t / (g.tMax || TUNE.faintTime)) * 6.283); ctx.stroke(); }
}
function drawHero() {
  const x = hero.x * T, foot = (hero.y + .32) * T - hero.lift * T * .38, h = T * 1.18;
  shadow(x, (hero.y + .32) * T, T * .32 * (1 - hero.lift * .3));
  const up = hero.walk > 0 && hero.vy < -.3 && -hero.vy > Math.abs(hero.vx) * .8;   // walking up the screen: his back
  const im = hero.walk > 0 ? sprite(up ? "shepBack" : "shepWalk", hero.walk) : sprite("shepStand");
  if (!drawFeet(im, x, foot, h, !up && hero.face < 0 && hero.walk > 0)) { ctx.fillStyle = "#2c55c9"; ctx.beginPath(); ctx.arc(x, foot - h / 2, h / 3, 0, 7); ctx.fill(); }
  if (cakeHeld) drawFit(art(ASSETS.items.cake), x + (hero.face || 1) * T * .26 - T * .22, foot - T * .62, T * .44, T * .44);   // he carries the honey cake
}
function drawCerberus() {
  if (!cerb) return;
  const x = cerb.x * T, y = cerb.y * T, R = L.cerberus.radius * T, calm = busyDog(), Tl = ASSETS.tall.cerberus;
  if (!calm && state === "play") {   // his ring: "Cerberus picks up goats in here" (the hifi page's orange ring); gold while you carry the cake
    ctx.save(); const gold = cakeHeld, p = .5 + .5 * Math.sin(time * 5);
    ctx.fillStyle = gold ? `rgba(242,194,48,${.14 + p * .08})` : "rgba(232,134,42,.14)"; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = -time * T * .5; ctx.strokeStyle = gold ? "#f2c230" : "rgba(232,134,42,.9)"; ctx.lineWidth = Math.max(2, T / 14); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke(); ctx.restore();
  }
  let im, h = T * Tl, flip = cerb.face < 0, rot = 0;
  if (cerb.eatT > 0) im = sprite("cerbCake");
  else if (asleep()) { const s = cerb.slept, k = s < CERB.SLEEP_FRAMES[0] ? 0 : s < CERB.SLEEP_FRAMES[0] + CERB.SLEEP_FRAMES[1] ? 1 : 2; im = frameOf("cerbSleep", k); flip = false; }
  else if (cerb.wakeT >= 0) { let k = 0, t = cerb.wakeT; while (k < 3 && t >= CERB.WAKE_FRAMES[k]) { t -= CERB.WAKE_FRAMES[k]; k++; } im = frameOf("cerbWake", k); flip = false; h = T * Tl * 1.08; }
  else if (cerb.happy) { im = frameOf("cerbWake", 3); flip = false; h = T * Tl * 1.08; rot = Math.sin(time * 9) * .035; }   // sits happy, tail wagging
  else if (cerb.mode === "growl") im = sprite("cerbGuard");
  else if (cerb.mode === "trot") { im = sprite("cerbRun", time); h = T * Tl * .95; }
  else if (cerb.moving) { im = sprite("cerbWalk", time); h = T * Tl * .92; }
  else im = sprite("cerbSit");
  shadow(x, y + T * .4, T * .55);
  if (rot) { ctx.save(); ctx.translate(x, y + T * .45); ctx.rotate(rot); drawFeet(im, 0, 0, h, flip); ctx.restore(); } else drawFeet(im, x, y + T * .45, h, flip);
  if (asleep() && state === "play") { ctx.save(); ctx.fillStyle = "#e3d6f2"; ctx.strokeStyle = "#3b2b52"; ctx.lineWidth = 2; ctx.font = `800 ${T * .34}px Inter, sans-serif`; ctx.textAlign = "center"; for (let i = 0; i < 3; i++) { const p = (time * .45 + i / 3) % 1; ctx.globalAlpha = 1 - p; ctx.strokeText("z", x + T * (.3 + p * .4), y - T * (1 + p * .8)); ctx.fillText("z", x + T * (.3 + p * .4), y - T * (1 + p * .8)); } ctx.restore(); }
}
function drawHades() {
  if (!hades || hades.gone) return;
  const x = hades.x * T, foot = hades.y * T + T * .45; let key = together() ? "hadesStand" : "hadesSad", h = T * (key === "hadesSad" ? 1.85 : ASSETS.tall.hades), bob = 0;
  if (state === "open" && opn) { const a = beat().act, pw = opn.power != null && opn.t >= opn.power && a !== "sad"; key = pw ? "hadesPower" : a === "sad" ? "hadesSad" : "hadesStand"; h = T * (pw ? 2.5 : key === "hadesSad" ? 1.85 : ASSETS.tall.hades); }
  else if (scene && scene.k === "leave") { if (scene.t < LEAVE[0]) return; key = scene.t < LEAVE[1] ? "hadesStand" : "hadesSad"; h = T * (key === "hadesSad" ? 2.1 : ASSETS.tall.hades); }
  else if (scene && scene.k === "fetch") { key = "hadesSad"; h = T * 2.1; }
  else if (hades.moving) bob = Math.abs(Math.sin(time * 7)) * T * .05;   // stand-in for his walk: his standing picture with a little bob (Kelly is drawing two walks)
  shadow(x, foot - T * .07, T * .38);
  if (key === "hadesPower") { const g = ctx.createRadialGradient(x, foot - h * .4, 0, x, foot - h * .4, T * 2.2); g.addColorStop(0, "rgba(98,248,213,.45)"); g.addColorStop(1, "rgba(98,248,213,0)"); ctx.fillStyle = g; ctx.fillRect(x - T * 2.2, foot - h * .4 - T * 2.2, T * 4.4, T * 4.4); }
  drawFeet(sprite(key), x, foot - bob, h, key !== "hadesSad" && hades.face < 0);
  if (window.GNG_PLAYER === false && hades.moving && key === "hadesStand") { ctx.save(); ctx.font = `600 ${Math.max(10, T * .2)}px Inter, sans-serif`; ctx.fillStyle = "#fbf6e6"; ctx.textAlign = "center"; ctx.fillText("(stand-in)", x, foot + T * .25); ctx.restore(); }
}
function drawPersephone() {
  if (scene && scene.k === "fetch" && scene.hug) { const s = scene; drawFeet(sprite("hadesHug"), s.to.x * T, (s.to.y + .45) * T, T * 2.3, false, Math.min(1, (s.t - FETCH[1]) * 4)); return; }   // "Back with Persephone", in his teal smoke
  if (!per) return;
  const x = per.x * T, y = per.y * T;
  if (scene && scene.k === "leave" && scene.t < LEAVE[0]) { shadow(x, y + T * .38, T * .5); drawFeet(sprite("hadesKiss"), x + T * .2, y + T * .45, T * 2.1, false); return; }   // the kiss goodbye
  if (per.gone) return;
  const R = L.persephone.radius * T;   // her circle (the hifi page's teal ring)
  ctx.save(); ctx.fillStyle = "rgba(98,248,213,0.07)"; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
  ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = time * T * .6; ctx.strokeStyle = "rgba(98,248,213,0.75)"; ctx.lineWidth = Math.max(2, T / 14); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke(); ctx.restore();
  drawFit(art(ASSETS.items.flowers), x - T * .62, y - T * .1, T * 1.24, T * .8);   // Kelly: only a couple of flowers, right at her feet
  const im = per.moving ? sprite("persephoneWalk", time) : sprite("persephone"), flip = per.moving && per.face < 0;
  shadow(x, y + T * .38, T * .34); drawFeet(im, x, y + T * .45, T * ASSETS.tall.persephone, flip);
}
function drawDark() {   // the opening: faded darkness, then each torch catches as Hades uses his power
  if (dark <= 0) return;
  ctx.save(); ctx.fillStyle = `rgba(7,4,16,${.8 * dark})`; ctx.fillRect(0, 0, W * T, H * T);
  ctx.globalCompositeOperation = "lighter";
  if (opn) for (const [i, a] of litAt) { if (opn.t < a) continue; const k = Math.min(1, (opn.t - a) / .35), x = (i % W + .5) * T, y = (((i / W) | 0) + .3) * T, g = ctx.createRadialGradient(x, y, 0, x, y, T * 2);
    g.addColorStop(0, `rgba(98,248,213,${.5 * k * dark})`); g.addColorStop(1, "rgba(98,248,213,0)"); ctx.fillStyle = g; ctx.fillRect(x - T * 2, y - T * 2, T * 4, T * 4); }
  ctx.restore();
}
function drawFlip() {
  if (flipFx <= 0) return; const k = flipFx / 1.4;
  ctx.fillStyle = scene ? (scene.k === "fetch" ? `rgba(98,248,213,${.12 * k})` : `rgba(90,30,100,${.16 * k})`) : together() ? `rgba(98,248,213,${.12 * k})` : `rgba(90,30,100,${.16 * k})`; ctx.fillRect(0, 0, W * T, H * T);
}
function draw() {
  ctx.fillStyle = "#1b1426"; ctx.fillRect(0, 0, VW, BH + VH);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, BH, VW, VH); ctx.clip();
  ctx.translate(VW / 2, BH + VH / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  if (shake > 0) ctx.translate((Math.random() - .5) * T * .25, (Math.random() - .5) * T * .25);
  drawTiles();
  const things = goats.map(g => ({ y: g.y, d: () => drawGoat(g) }));
  things.push({ y: hero.y + .01, d: drawHero });
  if (cerb && state !== "open") things.push({ y: cerb.y, d: drawCerberus });   // you meet him in the game, not in the opening
  if (hades) things.push({ y: hades.y, d: drawHades });
  if (per || scene) things.push({ y: per ? per.y : scene.to ? scene.to.y : 3, d: drawPersephone });
  things.sort((a, b) => a.y - b.y).forEach(t => t.d());
  ctx.font = `600 ${Math.max(11, T * .34)}px Inter, system-ui, sans-serif`; ctx.textAlign = "center";
  for (const f of puffs) { ctx.globalAlpha = Math.max(0, f.life / .8); ctx.fillStyle = f.teal ? "#62f8d5" : f.pink ? "#f7b6d2" : "#fbf6e6"; ctx.strokeStyle = f.teal ? "#0d5961" : "#0b0805"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x * T, f.y * T, T * .14 * (1.6 - f.life), 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (const p of popups) {   // little tags over the map: small, not a voice
    ctx.globalAlpha = Math.min(1, p.life);
    if (p.big) { ctx.save(); ctx.font = `800 ${T * .6}px Inter, system-ui, sans-serif`; ctx.lineWidth = T * .1; ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#62f8d5"; const yy = Math.max(cam.y - VH / 2 / cam.z + T * .62, (p.y - 1.1 - (1.4 - p.life) * .3) * T); ctx.strokeText(p.t, p.x * T, yy); ctx.fillText(p.t, p.x * T, yy); ctx.restore(); continue; }
    const yy = Math.max(cam.y - VH / 2 / cam.z + T * .4, (p.y - .9 - (1.2 - p.life) * .5) * T), tw = ctx.measureText(p.t).width + T * .3, th = T * .42;
    ctx.fillStyle = "rgba(251,246,230,.92)"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(p.x * T - tw / 2, yy - th * .72, tw, th, th / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1d1b18"; ctx.textBaseline = "alphabetic"; ctx.fillText(p.t, p.x * T, yy);
  }
  ctx.globalAlpha = 1; ctx.textAlign = "start";
  if (TR) TR.drawOver(ctx, T);
  drawDark(); drawFlip();
  ctx.restore();
  ctx.save(); drawGuide(); drawBar(); if (state === "open" && opn) drawTitle(); if (state === "end" && fin) drawEnd(); drawTalk(); if (state === "open" && opn) drawSkip(); drawStick(); ctx.restore();
}

// ---------- loop ----------
let prev = performance.now();
function frame(now) {
  const dt = window.levelPaused ? 0 : Math.min(.05, (now - prev) / 1000); prev = now;   // paused while the Menu is open (nav.js)
  if (stop) { if (dt) stepStop(dt); time += dt; }
  else if (state === "play") { if (dt) { step(dt); if (state === "play") { if (!gateShut) checkStop(); if (!stop) stepTalk(dt); } } }
  else { time += dt; if (state === "open" && opn && dt) stepOpen(dt); else if (state === "end" && fin && dt) stepEnd(dt); }
  aimCamera(state === "open" || state === "end" ? 1 : Math.min(1, dt * (scene ? 6 : 8)));
  stepGate(dt); if (dt && !stop) stepBloom(dt);
  shake = Math.max(0, shake - dt);
  for (const p of popups) p.life -= dt; popups = popups.filter(p => p.life > 0);
  for (const f of puffs) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; } puffs = puffs.filter(f => f.life > 0);
  draw();
  requestAnimationFrame(frame);
}
layout();
loadLevel(level); markLevel(); steerNote();
requestAnimationFrame(frame);
// read-only peek for testing in the console and in tools/checks
const lineText = ln => { if (!ln) return null; let n = 0; while (n < ln.times.length && ln.t >= ln.times[n]) n++; let k = 0; return ln.rows.map(r => r.filter(() => k++ < n).join(" ")).filter(Boolean).join(" / "); };
window.GAME = { tiltEvent: e => onTilt(e), get push() { return PUSHW; }, get state() { return state; }, get grid() { return grid; }, get W() { return W; }, get H() { return H; }, get T() { return T; }, get BH() { return BH; }, get VW() { return VW; }, get VH() { return VH; }, get cam() { return cam; }, get penBox() { return penBox; },
  heroBlocks: t => heroBlocks(t), goatBlocks: t => goatBlocks(t), get hero() { return hero; }, get goats() { return goats; }, get flock() { return flock; }, get herd() { return herd; }, get cerb() { return cerb; }, get cake() { return cake; }, get cakeHeld() { return cakeHeld; },
  get hades() { return hades; }, get per() { return per; }, get phase() { return phase; }, get phaseT() { return phaseT; }, set phaseT(v) { phaseT = v; }, get scene() { return scene; }, get dark() { return dark; }, get litCount() { return [...litAt.keys()].filter(i => torchLit(i)).length; }, get torchCount() { return torches().length; },
  get pauseShown() { return stopShown; }, get stop() { return stop ? { t: stop.t, ready: stopReady(), first: lineText(stop.first), rule: stop.t >= stop.ruleAt ? lineText(stop.rule) : null } : null; }, get clock() { return levelT; }, set clock(v) { levelT = v; }, get seen() { return [...heard]; }, get usedShrines() { return [...usedShrines]; }, get treats() { return TR; }, get goal() { return goal; },
  homeCount, shortBy: () => 0, canStop: () => false, inPen: o => inPen(o), dist, get bar() { return BH; }, updateHud, rules: RULE, endHop() { hopT = null; }, get puffs() { return puffs; }, get popups() { return popups; }, get bloomAll() { return bloom; },
  get blooming() { let n = 0; for (let i = 0; i < bloom.length; i++) if (bloom[i] > .5) n++; return n; }, bloomAt: (x, y) => bloomK(y * W + x), fur: () => goats.filter(g => g.fur).length,
  get line() { return talk ? { id: talk.id, who: talk.who, shown: lineText(talk), full: talk.rows.map(r => r.join(" ")).join(" / ") } : null; },
  get guide() { return guide && state === "play" ? { stage: guide.stage, show: !!guide.show, face: guide.face } : null; }, get fate() { return endFate(); },
  get openT() { return opn ? opn.t : null; }, get openBeat() { return opn ? beat().id : null; }, get skipBtn() { return opn && opn.btn; }, get ending() { return fin && state === "end" ? { t: fin.t, ready: fin.t >= fin.ready, btn: fin.btn, all: fin.all } : null; },
  get stick() { return stick ? { x: stick.x, y: stick.y, r: stickR() } : null; }, get steer() { return steerMode(); }, input,
  skip: () => skipOpen(), tap: () => GNG.tap(), speak, step, go, start, startScene, feed: () => { if (cerb) { cakeHeld = true; feed(); } } };
}
