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
const KIND = { "I": "wall", "#": "wall", ".": "floor", "m": "mud", "P": "pen", "Q": "floor", "@": "floor", "g": "floor", "X": "wall", "F": "fence", "S": "shrine" };   // maze kit (Dec 23): X obstacle, F fence, S shrine, m mud
let penBox = null, pondBox = null, ponds = [];
// Tapio: his magic mist moves the hedges, trees and rocks (Kelly's rule). obst says what each wall tile is.
let layoutI = 0, mistT = 0, fx = [], obst = [];
// Pachamama: her potato rain plants potatoes on the paths. They sprout, grow, then overgrow and block
// the way, until the llamas mow them. crop: 0 bare, 1 potatoes, 2 sprouting, 3 grown, 4 overgrown.
// (Room for the Amaru later: a serpent hidden in the potato plants, found once llamas mow a path.)
let crop = [], cropT = [];
// Kelly's water feature (Dec 23): "should block the person's ability to move. But when it rains potatoes,
// the water... should go down and then come back up": full flood (blocks), partial flood (you can wade
// through), dry, then back up. The beats are the shared terrain pack's water tiles. Timings: AI assumption.
let flood = { state: "full", beat: -1, t: 0, prev: "full", fade: 0 };
const WATER_ART = ["full", "partial", "dry"];
const floodBeats = () => [["partial", L.flood.partial], ["dry", L.flood.dry], ["partial", L.flood.rising], ["full", 0]];
function setFlood(st) {
  if (flood.state === st) return;
  flood.prev = flood.state; flood.state = st; flood.fade = .6;
  if (st === "full") washAshore();
  else if (st === "dry") say("The water has drained. You can cross the dry bed, for now.");
  else if (flood.prev === "dry") say("The water is coming back up!");
}
function startFlood() { flood.beat = 0; flood.t = L.flood.partial; setFlood("partial"); }
function stepFlood(dt) {
  flood.fade = Math.max(0, flood.fade - dt);
  if (flood.beat < 0 || (flood.t -= dt) > 0) return;
  const b = floodBeats()[++flood.beat]; flood.t = b[1]; setFlood(b[0]); if (b[0] === "full") flood.beat = -1;
}
// AI assumption: when the water comes back up, anyone standing in it is washed onto the nearest bank
function washAshore() {
  const dry = c => grid[c] !== "water" && grid[c] !== "wall" && grid[c] !== "fence" && grid[c] !== "over" && grid[c] !== "pen";
  let any = false;
  for (const o of [hero, ...goats.filter(g => g.st !== "dead" && g.st !== "saved")]) {
    if (tileAt(o.x, o.y) !== "water") continue;
    any = true; const s0 = idx(o.x, o.y), seen = new Set([s0]), q = [s0];
    for (let k = 0; k < q.length; k++) {
      const c = q[k], cx = c % W, cy = (c / W) | 0;
      if (dry(c)) { o.x = cx + .5; o.y = cy + .5; if (o.vx !== undefined) o.vx = o.vy = 0; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy, n = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen.has(n) && grid[n] !== "wall") { seen.add(n); q.push(n); } }
    }
  }
  if (any) say("The water rose and washed you onto the bank.");
}
// ---------- Sobek ----------
// Kelly (Dec 23): "When the god raises his staff, it floods the map. So you're going to make the map turn to water
// and fill with crocodiles. Anywhere there's a goat or the shepherd, they're just on a little island of map for a
// minute while the waters rise and recede." The water uses the terrain pack's shared flood beats.
// AI assumption: the island is the tile you stand on and the four next to it; the water rises for 1.5 seconds,
// stays deep for hold seconds (levels.js), then falls for 2.5; the pen never floods; extra crocodiles swim in
// with the flood and leave with it.
let sf = { state: "none", beat: -1, t: 0, tiles: [], orig: {} }, crocs = [], drought = 0, zaps = [];
const LANE = t => t === "floor" || t === "mud" || t === "quick" || t === "stag";
const sfBeats = () => sf.shallow ? [["partial", L.god.rain], ["none", 0]] : [["partial", 1.5], ["full", L.god.hold], ["partial", 2.5], ["none", 0]];
const living = () => [hero, ...goats.filter(g => g.st !== "dead" && g.st !== "saved")];
function islandAt(o, set) { const x = o.x | 0, y = o.y | 0; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set.add((y + dy) * W + x + dx); }
function startSobekFlood(shallow) {
  const island = new Set(); if (!shallow) for (const o of living()) islandAt(o, island);
  sf = { state: "partial", beat: 0, t: shallow ? L.god.rain : 1.5, tiles: [], orig: {}, shallow };
  for (let i = 0; i < W * H; i++) if (LANE(grid[i]) && !island.has(i)) { sf.orig[i] = grid[i]; grid[i] = "flood"; sf.tiles.push(i); }
  const far = sf.tiles.filter(i => living().every(o => Math.hypot(i % W + .5 - o.x, ((i / W) | 0) + .5 - o.y) > 4));
  for (let k = 0; k < L.croc.flood && far.length; k++) { const i = far.splice((Math.random() * far.length) | 0, 1)[0]; crocs.push({ x: i % W + .5, y: ((i / W) | 0) + .5, mode: "hunt", t: 0, face: 1, extra: true, landT: 0, nx: null }); puffs.push({ x: i % W + .5, y: ((i / W) | 0) + .5, vx: 0, vy: -1, life: .8 }); }
  shake = .6;
}
function stepSobekFlood(dt) {
  if (sf.beat < 0 || (sf.t -= dt) > 0) return;
  const b = sfBeats()[++sf.beat]; sf.t = b[1]; sf.state = b[0];
  if (b[0] === "full") { const isl = new Set(); for (const o of living()) islandAt(o, isl); for (const i of isl) if (grid[i] === "flood") grid[i] = sf.orig[i]; say("The water is deep. Stay on your island until it drains."); }
  if (b[0] === "partial" && sf.beat === 2) say("The water is going down.");
  if (b[0] === "none") { for (const i of sf.tiles) if (grid[i] === "flood") grid[i] = sf.orig[i]; sf.beat = -1; sf.tiles = []; say("The water has drained away."); }
}
// ---------- Baal's taunts ----------
const TAUNT = { rainmaker: "Rainmaker!", storm: "Storm of Baal!", drought: "Drought curse!", "goat-charge": "Goat charge!", lightning: "Lightning strike!", "thunder-voice": "Thunder voice!" };
const addFx = (img, x, y, w, h, life) => fx.push({ img, x, y, w, h, life });
function doTaunt(th) {
  const P = L.god;
  if (th.taunt === "rainmaker") { startSobekFlood(true); rainFx = P.rain; addFx("art/fx-cloud.png", th.x, th.y - 1.2, 1.6, 1.3, 1.6); say("Baal made it rain! Shallow water covers the paths, so everyone wades slowly."); }
  if (th.taunt === "storm") { startSobekFlood(false); rainFx = P.hold + 4; addFx("art/fx-rain.png", th.x, th.y, 2.2, 1.8, 1.8); say("The Storm of Baal! The maze floods. Stay on your island until it drains."); }
  if (th.taunt === "drought") { drought = P.drought; addFx("art/fx-sun.png", th.x, th.y - 1.2, 1.4, 1.4, 2); addFx("art/fx-dust-devil.png", th.x + 1, th.y + .4, 1.2, 1.6, 2.5); say("Baal's drought curse! The ground cracks, the wheat dies, and everyone slows in the heat."); }
  if (th.taunt === "goat-charge") {
    const dx = hero.x - th.x, dy = hero.y - th.y;
    th.dir = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx) || 1, y: 0 } : { x: 0, y: Math.sign(dy) || 1 }; th.charging = true; th.dustT = 0;
    say("Baal charges! Get out of his way.");
  }
  if (th.taunt === "lightning") {
    const live = goats.filter(g => (g.st === "idle" || g.st === "follow" || g.st === "scatter") && tileAt(g.x, g.y) !== "pen").sort(() => Math.random() - .5).slice(0, P.bolts);
    for (const g of live) zaps.push({ x: g.x + (Math.random() - .5) * 1.2, y: g.y + (Math.random() - .5) * 1.2, t: P.warn });
    say("Baal calls down lightning! Lead your goats out of the marked rings.");
  }
  if (th.taunt === "thunder-voice") {
    addFx("art/fx-ring.png", th.x, th.y + .5, 3, 3, 1.2); shake = .5; let n = 0;
    for (const g of goats) if ((g.st === "idle" || g.st === "follow") && dist(g, th) < P.voice) {
      const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
      g.fear = Math.min(95, g.fear + 45); g.st = "scatter"; g.spot = scatterSpot(g); g.t = 3; n++;
    }
    say(n ? `Baal's thunder voice scattered ${n} goat${n === 1 ? "" : "s"}! Go and gather them.` : "Baal's thunder voice shook the maze.");
  }
}
function chargeStep(th, dt) {
  const P = L.god, d = th.dir, nx = th.x + d.x * P.charge * dt, ny = th.y + d.y * P.charge * dt;
  if (tileAt(nx + d.x * .4, ny + d.y * .4) === "wall") { th.charging = false; shake = .3; return; }
  th.x = nx; th.y = ny;
  if ((th.dustT -= dt) <= 0) { th.dustT = .12; addFx("art/fx-dust.png", th.x - d.x * .6, th.y + .4, 1, .8, .6); }
  for (const g of goats) if ((g.st === "idle" || g.st === "follow" || g.st === "scatter") && dist(g, th) < .8 && !g.bonk) { g.bonk = true; g.fear = Math.min(100, g.fear + 70); pop(g.x, g.y, "bonk!"); setTimeout(() => g.bonk = false, 1500); }
  if (dist(hero, th) < .8 && hero.stunT <= 0) { hero.stunT = 1.5; hero.vx = d.x * 6; hero.vy = d.y * 6; say("Baal ran you over! Shake it off."); }
}
function strike(z) {
  addFx("art/fx-bolt-2.png", z.x, z.y, .8, 1.8, .5); addFx("art/fx-strike.png", z.x, z.y + .5, 1.4, 1.1, .8); shake = .35;
  for (const g of goats) if ((g.st === "idle" || g.st === "follow" || g.st === "scatter") && Math.hypot(g.x - z.x, g.y - z.y) < .8) faint(g, TUNE.faintTime * 1.5);
  if (Math.hypot(hero.x - z.x, hero.y - z.y) < .8) { hero.stunT = 1.5; say("Lightning hit you! You're stunned for a moment."); }
}
function drawExtra() {   // lightning warning rings, the drought's heat, and the dead wheat
  for (const z of zaps) if (!z.hit) { const k = .5 + .5 * Math.sin(time * 18); ctx.save(); ctx.strokeStyle = `rgba(255,220,60,${.5 + .5 * k})`; ctx.lineWidth = Math.max(2, T / 12); ctx.setLineDash([T * .15, T * .1]); ctx.beginPath(); ctx.arc(z.x * T, z.y * T, T * .8, 0, 7); ctx.stroke(); ctx.restore(); }
  if (drought > 0) { ctx.fillStyle = `rgba(255,160,60,${.12 * Math.min(1, drought)})`; ctx.fillRect(0, 0, W * T, H * T); }
}
// Crocodiles (Kelly: "you've got crocodiles everywhere. They swim, they're on land, they eat your goats").
// AI assumption: they hunt the nearest goat they can see (further in water than on land), swim faster than they
// crawl, go back to the water after a few seconds on land, can't climb onto an island while the flood is deep,
// rest after a meal, and back off when the shepherd walks at them. Goats near one get scared.
const wetKind = t => t === "river" || t === "flood" || t === "stag";
function crocNext(c, goal, waterOnly) {   // the next tile on its way to the first tile that goal() accepts
  const s0 = idx(c.x, c.y), prev = new Map([[s0, -1]]), q = [s0], deep = sf.state === "full";
  for (let k = 0; k < q.length; k++) {
    const cc = q[k]; if (cc !== s0 && goal(cc)) { let n = cc; while (prev.get(n) !== s0) n = prev.get(n); return { x: n % W + .5, y: ((n / W) | 0) + .5 }; }
    const cx = cc % W, cy = (cc / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || prev.has(n) || grid[n] === "wall" || grid[n] === "pen" || (waterOnly && !wetKind(grid[n]))) continue;
      if (deep && wetKind(grid[s0]) && !wetKind(grid[n])) continue;   // no climbing onto an island while the water is deep
      prev.set(n, cc); q.push(n); }
  }
  return null;
}
function stepCrocs(dt) {
  const S = L.croc;
  for (const c of crocs) {
    c.t -= dt; const inWater = wetKind(tileAt(c.x, c.y)); c.landT = inWater ? 0 : c.landT + dt;
    if (c.mode === "eat") { if (c.t <= 0) { c.mode = "rest"; c.t = S.rest; } continue; }
    if (c.mode === "rest") { if (c.t <= 0) c.mode = "hunt"; continue; }
    if (c.extra && sf.beat < 0) c.strand = (c.strand || 0) + dt;
    if (c.extra && sf.beat < 0 && ((inWater && tileAt(c.x, c.y) !== "flood") || c.strand > 10)) { c.gone = true; for (let i = 0; i < 6; i++) puffs.push({ x: c.x, y: c.y, vx: Math.cos(i) * 1.2, vy: Math.sin(i) * 1.2, life: .6 }); continue; }
    if (c.mode === "bask") {   // a river crocodile hauled out on the bank: it snaps at any goat that comes close
      const g = goats.find(g => g.st !== "dead" && g.st !== "saved" && dist(g, c) < S.sightLand * .8);
      const tgt = g || c.nx, dx = tgt.x - c.x, dy = tgt.y - c.y, d = Math.hypot(dx, dy);
      if (d > .05) { const mv = Math.min(d, S.walk * dt); c.x += dx / d * mv; c.y += dy / d * mv; if (Math.abs(dx) > .01) c.face = Math.sign(dx); }
      if (g && dist(g, c) < S.bite) { kill(g, "was eaten by a crocodile", "croc"); c.mode = "eat"; c.t = 2.4; c.eatWater = false; shake = .45; popups.push({ x: c.x, y: c.y - .4, t: "SNAP!", life: 1.4, big: true }); continue; }
      if (c.t <= 0 || dist(hero, c) < S.shoo) { c.mode = "hunt"; c.landT = S.landTime + 1; c.nx = null; }
      continue;
    }
    if (c.mode !== "retreat" && dist(hero, c) < S.shoo && hero.stunT <= 0) { c.mode = "retreat"; c.t = 2.5; pop(c.x, c.y, "snap!"); say("You drove a crocodile back."); }
    for (const g of goats) if (g.st !== "dead" && g.st !== "saved" && g.st !== "fainted" && c.mode !== "rest" && dist(g, c) < S.scare) g.fear += S.fright * dt;
    let prey = null, goal = null;
    if (c.mode === "retreat") {
      if (c.t <= 0) c.mode = "hunt";
      goal = i => wetKind(grid[i]) && Math.hypot(i % W + .5 - hero.x, ((i / W) | 0) + .5 - hero.y) > S.shoo + 1.5;
    } else {
      let bd = inWater ? S.sightWater : S.sightLand;
      for (const g of goats) { if (g.st === "dead" || g.st === "saved" || tileAt(g.x, g.y) === "pen") continue; const d = dist(g, c); if (d < bd) { bd = d; prey = g; } }
      if (prey && c.landT > S.landTime) prey = null;
      // river crocodiles stay in the water and lunge at goats at its edge; flood crocodiles left on land crawl after goats
      const swimmer = !c.extra || sf.beat >= 0;   // in the water: river crocodiles always, flood crocodiles while the flood lasts
      if (prey && swimmer) goal = i => wetKind(grid[i]) && Math.hypot(i % W + .5 - prey.x, ((i / W) | 0) + .5 - prey.y) < 1.2;
      else if (prey) { const p = idx(prey.x, prey.y); goal = i => i === p; }
      else if (!inWater || (c.extra && sf.beat < 0)) goal = i => wetKind(grid[i]) && grid[i] !== (c.extra ? "flood" : "");
    }
    if (prey && dist(prey, c) < S.bite && !(sf.state === "full" && inWater && !wetKind(tileAt(prey.x, prey.y)) && dist(prey, c) > S.bite * .8)) {
      kill(prey, "was eaten by a crocodile", "croc"); c.mode = "eat"; c.t = 2.4; c.eatWater = inWater; c.face = Math.sign(prey.x - c.x) || c.face; shake = .45;
      popups.push({ x: c.x, y: c.y - .4, t: "SNAP!", life: 1.4, big: true }); continue;
    }
    if ((c.re -= dt) <= 0 || !c.nx || Math.hypot(c.nx.x - c.x, c.nx.y - c.y) < .05) {
      c.re = .3;
      if (prey && idx(prey.x, prey.y) === idx(c.x, c.y)) c.nx = { x: prey.x, y: prey.y };
      else if (prey && (!c.extra || sf.beat >= 0) && inWater && dist(prey, c) < 1.3) c.nx = { x: c.x + (prey.x - c.x) * .25, y: c.y + (prey.y - c.y) * .25 };
      else if (goal) c.nx = crocNext(c, goal, (!c.extra || sf.beat >= 0) && inWater);
      else {   // drift about in the water
        // AI assumption: now and then a river crocodile hauls out onto the bank to bask for a while
        const bank = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => idx(c.x + dx, c.y + dy)).filter(n => grid[n] === "floor" || grid[n] === "mud");
        if (!c.extra && inWater && sf.beat < 0 && bank.length && Math.random() < .12) { const n = bank[(Math.random() * bank.length) | 0]; c.nx = { x: n % W + .5, y: ((n / W) | 0) + .5 }; c.mode = "bask"; c.t = S.bask; continue; }
        const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => idx(c.x + dx, c.y + dy)).filter(n => wetKind(grid[n]));
        const n = opts.length ? opts[(Math.random() * opts.length) | 0] : idx(c.x, c.y); c.nx = { x: n % W + .5, y: ((n / W) | 0) + .5 }; c.re = 1 + Math.random();
      }
    }
    if (!c.nx) continue;
    const dx = c.nx.x - c.x, dy = c.nx.y - c.y, d = Math.hypot(dx, dy) || 1, mv = Math.min(d, (inWater ? S.swim : S.walk) * dt * (goal || prey ? 1 : .4));
    c.x += dx / d * mv; c.y += dy / d * mv; if (Math.abs(dx) > .01) c.face = Math.sign(dx);
  }
  crocs = crocs.filter(c => !c.gone);
  // the shepherd can't walk through a crocodile
  for (const c of crocs) { const hd = dist(c, hero); if (hd < .7 && hd > 0) { hero.vx += (hero.x - c.x) / hd * 4; hero.vy += (hero.y - c.y) / hd * 4; } }
}
// Pachamama's water rain floods the map (Kelly, Dec 23). AI assumption: the bare paths within 2 tiles of her
// water rise through the same beats (shallow, then deep, then shallow and gone); a tile never goes deep under
// someone standing in it; paths with potatoes on them don't flood.
let wet = { state: "none", beat: -1, t: 0, tiles: [] }, rainFx = 0;
const wetBeats = () => [["partial", L.wet.rise], ["full", L.wet.deep], ["partial", L.wet.fall], ["none", 0]];
function startWet() {
  if (wet.beat >= 0) { wet.beat = 0; wet.t = L.wet.rise; wet.state = "partial"; return; }
  const near = new Set();
  for (let i = 0; i < W * H; i++) if (grid[i] === "water") { const x = i % W, y = (i / W) | 0;
    for (let dy = -L.wet.reach; dy <= L.wet.reach; dy++) for (let dx = -L.wet.reach; dx <= L.wet.reach; dx++) { const nx = x + dx, ny = y + dy, n = ny * W + nx; if (nx > 0 && ny > 0 && nx < W - 1 && ny < H - 1 && grid[n] === "floor" && crop[n] === 0) near.add(n); } }
  wet = { state: "partial", beat: 0, t: L.wet.rise, tiles: [...near] };
  for (const n of wet.tiles) grid[n] = "wet";
  say("Rain! The water is rising over the paths near it.");
}
function stepWet(dt) {
  if (wet.beat < 0 || (wet.t -= dt) > 0) return;
  const b = wetBeats()[++wet.beat]; wet.t = b[1]; wet.state = b[0];
  if (b[0] === "full") for (const n of wet.tiles) if (occupied(n)) grid[n] = "floor";   // an island under anyone standing there
  if (b[0] === "none") { for (const n of wet.tiles) if (grid[n] === "wet") grid[n] = "floor"; wet.beat = -1; wet.tiles = []; say("The rainwater has drained away."); }
}
// The Amaru (Kelly, Dec 23): "it flaps in place, it lays coiled and sleeping, or it slithers around and...
// swallows llamas like a snake." AI assumption: it sleeps coiled, and wakes on a timer or when the potatoes
// rain; it flaps in place for a moment as a warning (llamas near it get scared); then it slithers after the
// nearest llama it can see, through water and plants alike, and swallows it. Llamas in the pen are safe.
// Get close to it while it hunts and it slinks back to sleep.
let amaru = null;
const amaruWalks = c => grid[c] !== "wall" && grid[c] !== "fence" && grid[c] !== "pen";
function amaruPrey() {
  let best = null, bd = L.amaru.sight;
  for (const g of goats) { if (g.st === "dead" || g.st === "saved" || g.st === "shrine" || tileAt(g.x, g.y) === "pen") continue; const d = dist(g, amaru); if (d < bd) { bd = d; best = g; } }
  return best;
}
function amaruNext(goal) {   // the next spot on its way to goal, by the paths
  const s0 = idx(amaru.x, amaru.y), t = idx(goal.x, goal.y);
  if (s0 === t) return { x: goal.x, y: goal.y };
  const nxt = new Map([[t, -1]]), q = [t];
  for (let k = 0; k < q.length && !nxt.has(s0); k++) {
    const c = q[k], cx = c % W, cy = (c / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy, n = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !nxt.has(n) && (amaruWalks(n) || n === s0)) { nxt.set(n, c); q.push(n); } }
  }
  if (!nxt.has(s0)) return null;
  const n = nxt.get(s0); return { x: n % W + .5, y: ((n / W) | 0) + .5 };
}
function wakeAmaru() {
  if (!amaru || amaru.mode !== "sleep") return;
  amaru.mode = "flap"; amaru.t = L.amaru.flap; popBig(amaru.x, amaru.y, "The Amaru wakes!");
  say("The Amaru is awake! Keep your llamas clear of it, or get close and shoo it back to sleep.");
}
function sleepAmaru(msg) { amaru.mode = "sleep"; amaru.t = L.amaru.sleep; amaru.prey = null; if (msg) say(msg); }
function stepAmaru(dt) {
  if (!amaru) return;
  const A = L.amaru; amaru.t -= dt;
  if (amaru.mode === "sleep") { if (amaru.t <= 0) wakeAmaru(); return; }
  if (amaru.mode === "flap") {
    for (const g of goats) if (g.st !== "dead" && g.st !== "saved" && dist(g, amaru) < A.scare) g.fear += 45 * dt;
    if (amaru.t <= 0) { amaru.mode = "slither"; amaru.t = A.hunt; }
    return;
  }
  if (amaru.mode === "jaw") {
    if (amaru.t <= 0) { const g = amaru.prey; if (g && g.st !== "dead" && g.st !== "saved") kill(g, "was swallowed by the Amaru", "amaru"); amaru.mode = "eat"; amaru.t = 2.2; }
    return;
  }
  if (amaru.mode === "eat") { if (amaru.t <= 0) sleepAmaru(); return; }
  if (dist(hero, amaru) < A.shoo && hero.stunT <= 0) { pop(amaru.x, amaru.y, "hiss"); sleepAmaru("You shooed the Amaru. It coils up and sleeps."); return; }
  const prey = amaruPrey(), nxt = prey && amaruNext(prey);
  if (!nxt || amaru.t <= 0) { sleepAmaru("The Amaru coils up and goes back to sleep."); return; }
  if (dist(prey, amaru) < .6) { amaru.mode = "jaw"; amaru.t = .7; amaru.prey = prey; prey.stunT = Math.max(prey.stunT || 0, 1); return; }
  const dx = nxt.x - amaru.x, dy = nxt.y - amaru.y, d = Math.hypot(dx, dy) || 1, mv = Math.min(d, A.speed * dt);
  amaru.x += dx / d * mv; amaru.y += dy / d * mv; if (Math.abs(dx) > .01) amaru.face = Math.sign(dx);
}
const STAGE = ["floor", "floor", "floor", "grown", "over"];
function setCrop(i, s) { crop[i] = s; cropT[i] = 0; if (grid[i] === "floor" || grid[i] === "grown" || grid[i] === "over") grid[i] = STAGE[s]; }
const occupied = i => idx(hero.x, hero.y) === i || goats.some(g => g.st !== "dead" && g.st !== "saved" && idx(g.x, g.y) === i);
const MIST = 2.4;
// the mist swaps in the next layout of the level. Kelly's rule: "the map reorganizes every time the god
// uses his magic mist". AI assumption: each level has three layouts it moves through in turn, the pen
// and the outer hedge stay put, and nobody is ever shut inside a wall (their tile clears).
function swapLayout() {
  layoutI = (layoutI + 1) % L.layouts.length;
  const lay = L.layouts[layoutI];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const c = lay[y][x]; if (c === "P") continue;
    grid[y * W + x] = c === "." ? "floor" : "wall"; obst[y * W + x] = c === "T" ? "tree" : c === "B" ? "rock" : c === "X" ? "prop" : "hedge";
  }
  const clear = o => { const i = idx(o.x, o.y); if (grid[i] === "wall") grid[i] = "floor"; };
  clear(hero); goats.forEach(g => g.st !== "dead" && g.st !== "saved" && clear(g)); thieves.forEach(clear);
  for (const th of thieves) { th.tx = Math.floor(th.x); th.ty = Math.floor(th.y); th.px = -1; th.home = homeAround(th, L.tapio.range); pickThiefStep(th); }
  heroTile = -1;
}
// the goats panic in the mist and charge off. Kelly's rule: they "blast through different obstacles",
// and goats following the shepherd run him over. AI assumption: they break through hedges and rocks
// (those tiles open up), bounce off trees and the outer hedge, and charge for about 1 to 1.6 seconds.
function panic() {
  let n = 0;
  for (const g of goats) {
    if (g.st === "dead" || g.st === "saved" || g.st === "shrine") continue;
    const following = g.st === "follow";
    const i = flock.indexOf(g); if (i >= 0) flock.splice(i, 1);
    let dx, dy;
    if (following && hero.stunT <= 0) { dx = hero.x - g.x; dy = hero.y - g.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; }
    else { const a = [[1, 0], [-1, 0], [0, 1], [0, -1]][(Math.random() * 4) | 0]; dx = a[0]; dy = a[1]; }
    Object.assign(g, { st: "panic", t: 1 + Math.random() * .6, rear: .5, dx, dy, ranOver: !following, fear: 0, face: Math.sign(dx) || g.face });
    n++;
  }
  return n;
}
function smash(x, y, kind) {
  grid[y * W + x] = "floor"; fx.push({ x: x + .5, y: y + .5, kind, life: .9 }); shake = Math.max(shake, .25);
}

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
const pushBodies = () => [siren, per && !per.gone && per, ...thieves, amaru, ...crocs].filter(o => o && o.x != null).map(o => ({ x: o.x, y: o.y, r: .32 }));
const pushMaybeOpen = i => grid[i] === "flood" || grid[i] === "wet";
const pushFloorOK = i => ["floor", "mud"].includes(grid[i]);
const pushFieldGroup = i => null;
const pushMoved = (a, b) => {};
function loadLevel(i) {
  L = LEVELS[i];
  H = L.map.length; W = L.map[0].length;
  grid = []; goats = []; trail = []; flock = []; popups = []; puffs = []; siren = null; per = null; thieves = []; amaru = null; crocs = [];
  L.map.forEach((row, y) => [...row].forEach((c, x) => {
    grid[y * W + x] = KIND[c] || "floor";
    if (c === "@") hero = { x: x + .5, y: y + .5, vx: 0, vy: 0, face: 1, walk: 0, lift: 0 };
    if (c === "g") goats.push({ x: x + .5, y: y + .5, fear: 0, st: "idle", t: 0, face: Math.random() < .5 ? -1 : 1, grace: 0, stuck: 0 });
    if (c === "M") siren = { x: x + .5, y: y + .5, mode: "sing", eatT: 0, tx: x, ty: y, px: -1, py: -1 };
    // ghost hounds (G) and Cernunnos (K) share the wandering code that Pan and the satyr used
    if (c === "A") amaru = { x: x + .5, y: y + .5, mode: "sleep", t: 0, face: 1, prey: null };
    if (c === "C") crocs.push({ x: x + .5, y: y + .5, mode: "hunt", t: 0, face: 1, extra: false, landT: 0, nx: null });
    if (c === "Q") thieves.push({ who: "sobek", x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, home: null, mode: "walk", t: 0, next: 0, swapped: false });
    if (c === "E") per = { x: x + .5, y: y + .5, sx: x, sy: y, tx: x, ty: y, px: -1, py: -1, gone: false, scene: null, poseT: 0, born: 0, spawnT: 0 };
  }));
  penBox = box("P"); makePush(); pondBox = box("O"); ponds = findPonds();
  season = "summer"; seasonT = L.summer; levelT = L.time; flipFx = 0; heroTile = -1; hintedPen = false;
  document.body.classList.remove("winter");
  if (siren) { mapSirenHome(); pickSirenStep(); }
  for (const th of thieves) { th.home = homeAround(th, L.god.range); th.next = L.god.first; pickThiefStep(th); }
  crop = new Array(W * H).fill(0); cropT = new Array(W * H).fill(0); hero.stunKind = "";
  flood = { state: "full", beat: -1, t: 0, prev: "full", fade: 0 }; wet = { state: "none", beat: -1, t: 0, tiles: [] }; rainFx = 0; sf = { state: "none", beat: -1, t: 0, tiles: [], orig: {} }; if (amaru) amaru.t = L.amaru.sleep;
  layoutI = 0; mistT = 0; fx = []; obst = []; hero.stunT = 0;
  L.map.forEach((row, y) => [...row].forEach((c, x) => { obst[y * W + x] = c === "T" ? "tree" : c === "B" ? "rock" : c === "X" ? "prop" : "hedge"; }));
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
const kindOf = t => t === "floor" ? (drought > 0 ? "water-dry" : "grassland") : t === "river" ? "water-full" : t === "flood" ? "water-" + sf.state : t === "stag" ? "water-stagnant" : t === "quick" ? "quicksand" : t;
const groundPace = o => TERRAIN.pace(kindOf(tileAt(o.x, o.y)), o === hero ? "hero" : "herd") * (drought > 0 ? L.god.heat : 1);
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
  { view: () => overview(), title: () => `${L.name} · ${L.difficulty}`, text: () => `This is the whole maze. ${goats.length} goats are loose in Baal's fields. Save as many as you can before the clock runs out: you have ${Math.round(L.time / 60 * 10) / 10} minutes.` },
  { view: () => focus(thieves[0]), art: "art/clean/baal.png", title: () => "Baal", text: () => "The goat-horned storm god walks his fields and taunts you. Every so often he changes the weather or comes after you himself." },
  { view: () => focus(thieves[0]), art: "art/clean/taunt-storm.png", title: () => "Rain, storm and drought", text: () => "Rain floods the paths shallow, so everyone wades. His storm floods them deep and leaves everyone on a little island. His drought cracks the ground, kills the wheat and slows everyone in the heat." },
  { view: () => focus(thieves[0]), art: "art/clean/taunt-lightning.png", title: () => "Lightning, thunder and the charge", text: () => "Lightning strikes inside the yellow rings, so lead your goats out of them. His thunder voice scatters nearby goats. And when he charges, get out of his way." },
  { view: () => focus(penBox && { x: penBox.x + 1, y: penBox.y + 1 }), title: () => "The pen is the goal", text: () => "Lead goats in through its gate. A shrine sends any goats with you straight to the pen. Goats can't cross a fence, but you can hop it. When the clock runs out, your score is how many are in the pen." },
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
  ovImg.src = all || won ? "art/pen.png" : (lastCause === "croc" ? "art/clean/taunt-storm.png" : "art/clean/goat-faint.png");
  ovTitle.textContent = timeUp ? "Time's up!" : all ? "Every goat saved!" : won ? "Level complete" : "Baal's storms scattered the herd";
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
  hero.stunT = Math.max(0, (hero.stunT || 0) - dt);
  const [ix, iy, run, tilted] = hero.stunT > 0 ? [0, 0, false] : moveInput();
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

  // Baal walks the paths and taunts you. Kelly: "he's got like a bunch of taunts that basically change the weather and
  // give you effects throughout where it'll flood, there'll be drought, the wheat'll die". She drew six taunts.
  // AI assumption: what each taunt does, that he picks one at random (never the same twice running), and the numbers in levels.js.
  for (const f of fx) f.life -= dt; fx = fx.filter(f => f.life > 0);
  drought = Math.max(0, drought - dt);
  for (const th of thieves) {
    const P = L.god; th.t = Math.max(0, th.t - dt);
    if (th.mode === "taunt") {
      if (th.charging) chargeStep(th, dt);
      if (!th.swapped && th.t <= 1) { th.swapped = true; doTaunt(th); }
      if (th.t <= 0) { th.mode = "walk"; th.charging = false; th.tx = Math.floor(th.x); th.ty = Math.floor(th.y); th.px = -1; th.home = homeAround(th, P.range); pickThiefStep(th); }
      continue;
    }
    const gx = th.tx + .5, gy = th.ty + .5, dx = gx - th.x, dy = gy - th.y, d = Math.hypot(dx, dy), mv = P.speed * dt;
    if (d <= mv) { th.x = gx; th.y = gy; pickThiefStep(th); } else { th.x += dx / d * mv; th.y += dy / d * mv; }
    if ((th.next -= dt) <= 0 && sf.beat < 0) {
      const all = ["rainmaker", "storm", "drought", "goat-charge", "lightning", "thunder-voice"].filter(k => k !== th.taunt);
      th.taunt = all[(Math.random() * all.length) | 0]; th.next = P.every; th.mode = "taunt"; th.t = th.taunt === "goat-charge" ? 2.6 : 2.2; th.swapped = false;
      popBig(th.x, th.y, TAUNT[th.taunt]);
    }
  }
  for (const z of zaps) { z.t -= dt; if (z.t <= 0 && !z.hit) { z.hit = true; strike(z); } }
  zaps = zaps.filter(z => z.t > -.6);
  stepSobekFlood(dt); stepCrocs(dt);
  stepFlood(dt); stepWet(dt); stepAmaru(dt); rainFx = Math.max(0, rainFx - dt);
  // the potatoes grow: sprouting, grown (slow to walk through), then overgrown (blocks the way)
  for (let i = 0; i < W * H; i++) if (crop[i] >= 1 && crop[i] < 4 && (cropT[i] += dt) >= L.pacha.grow) {
    if (crop[i] === 3 && occupied(i)) { cropT[i] = 0; continue; }   // it never closes over someone standing in it
    setCrop(i, crop[i] + 1);
  }
  // Kelly's rule: the llamas mow it. AI assumption: a llama eats grown and overgrown plants on its own
  // tile or next to it, about one tile a second, whether it is following you or not.
  for (const g of goats) {
    if (g.st === "dead" || g.st === "saved" || g.st === "shrine" || g.stunT > 0) continue;
    if (g.mowT > 0) {
      if ((g.mowT -= dt) <= 0) { setCrop(g.mowI, 0); pop(g.mowI % W + .5, ((g.mowI / W) | 0) + .5, "munch"); }
      continue;
    }
    const cx = Math.floor(g.x), cy = Math.floor(g.y);
    for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const i = (cy + oy) * W + cx + ox;
      if (crop[i] >= 3 && !goats.some(o => o !== g && o.mowT > 0 && o.mowI === i)) { g.mowI = i; g.mowT = L.pacha.mow; g.face = ox ? ox : g.face; break; }
    }
  }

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
    if (g.stunT > 0) { g.stunT -= dt; continue; }
    g.spitT = Math.max(0, (g.spitT || 0) - dt);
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
    if (g.st === "idle" && hero.stunT <= 0 && dist(g, hero) < TUNE.pickup && hero.lift < .5) { g.st = "follow"; flock.push(g); pop(g.x, g.y, "baa"); }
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
  const col = { wall: "#5a3a3a", floor: drought > 0 ? "#c9a070" : "#9cc06a", mud: "#7a5a3a", flood: sf.state === "full" ? "#2f9fb0" : "#7cc6c0", pen: "#e9b23a" };
  ctx.save(); ctx.globalAlpha = .9; ctx.fillStyle = "#0b0805"; ctx.fillRect(mx - 3, my - 3, mw + 6, mh + 6);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { ctx.fillStyle = PUSHW.has(y * W + x) ? PUSHW.miniColor : col[grid[y * W + x]] || col.floor; ctx.fillRect(mx + x * c, my + y * c, c, c); }
  const dot = (o, r, f) => { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(mx + o.x * c, my + o.y * c, r, 0, 7); ctx.fill(); ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1; ctx.stroke(); };
  for (const g of goats) if (g.st !== "dead") dot(g, Math.max(1.5, c * .35), g.st === "panic" ? "#ff7aa8" : "#ffffff");
  if (siren) dot(siren, Math.max(2.5, c * .55), "#e8335f");
  for (const th of thieves) dot(th, Math.max(2.5, c * .55), "#c0392b");
  for (const k of crocs) dot(k, Math.max(2.5, c * .5), "#3f6b2a");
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
  const A = ASSETS.summer, pad = T + .5, img = (src, x, y) => { const im = art(src); if (im) { ctx.drawImage(im, x, y, pad, pad); return true; } return false; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = PUSHW.has(i) ? PUSHW.under(i) : grid[i], px = x * T, py = y * T, hsh = tileHash(x, y);
    const ground = drought > 0 ? A.dry : A.floor[hsh % A.floor.length];
    if (k === "wall") {
      // maze kit (Dec 23): every wall is a hedge. Kelly's Baal props (altar, amphora, bull, wheat and the rest) are the obstacles (X)
      if (!img(ground, px, py)) { ctx.fillStyle = "#8fae5a"; ctx.fillRect(px, py, pad, pad); }
      if (obst[i] === "prop") {
        const set = A.props, pick = set[(hsh >> 2) % set.length]; shadow(px + T / 2, py + T * .84, T * .42);
        if (drought > 0 && pick.includes("wheat")) { ctx.save(); ctx.filter = "grayscale(1) brightness(0.6)"; drawFit(art(pick), px - T * .04, py - T * .06, T * 1.08, T * 1.08); ctx.restore(); }
        else drawFit(art(pick), px - T * .04, py - T * .06, T * 1.08, T * 1.08);
        continue;
      }
      const hs = [].concat(A.hedge); ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(px, py + T * .15, pad, T * .75);
      drawFit(art(hs[hsh % hs.length]), px - T * .04, py - T * .02, T * 1.08, T * 1.04);
      continue;
    }
    const src = k === "flood" ? A.water[WATER_ART.indexOf(sf.state)] : k === "mud" ? A.mud : ground;
    if (!img(src, px, py)) { ctx.fillStyle = k === "flood" ? "#3fb8b4" : "#8fae5a"; ctx.fillRect(px, py, pad, pad); }
  }
  if (penBox) { const p = penBox; drawFit(art(A.pen), p.x * T, p.y * T, p.w * T, p.h * T); }
  // maze kit: Kelly's shrine and fence art on top of the ground (Dec 23)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = grid[y * W + x], px = x * T, py = y * T;
    if (k === "shrine") drawFit(art(A.shrine), px - T * .08, py - T * .28, T * 1.16, T * 1.2);
    if (k === "fence") TERRAIN.drawFence(ctx, art(A.fence), art(A.fenceAlong), px, py, T, TERRAIN.fenceAlong(tileAt, x, y));   // fence v2 (Dec 23): joins along a run; the "along" piece where it runs up the screen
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
  const x = g.x * T, foot = (g.y + .3) * T, h = T * 1.0;
  if (g.st === "dead") return;
  shadow(x, foot, T * .3);
  const moving = (g.st === "follow" || g.st === "scatter") && Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002;
  g.lx = g.x; g.ly = g.y;
  if (g.st === "fainted") {   // a fainting goat keels over, stiff-legged
    const im = sprite("goatStiff"); if (im) { ctx.save(); ctx.translate(x, foot - T * .2); ctx.rotate((g.face < 0 ? -1 : 1) * Math.PI / 2); ctx.globalAlpha = .95; drawFeet(im, 0, h * .45, h, g.face < 0); ctx.restore(); }
    ctx.strokeStyle = "#2f7d3a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, foot - h * .45, T * .42, -Math.PI / 2, -Math.PI / 2 + (1 - g.t / (g.tMax || TUNE.faintTime)) * 6.283); ctx.stroke();
    return;
  }
  // Kelly: they "jump and quiver". Startled first, then jumping, stiff and trembling as the fright grows
  const im = g.fear > 85 ? sprite("goatPanic", time * 2 + g.x) : g.fear > 65 ? sprite("goatJump", time + g.y) : g.fear > 40 ? sprite("goatStartle") : moving ? sprite("goatWalk", time + g.x * .13) : sprite("goatIdle");
  const jit = g.fear > 65 ? Math.sin(time * 60 + g.x) * T * .03 : 0;
  if (!drawFeet(im, x + jit, foot, h, g.face < 0)) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, foot - h / 2, h / 3, 0, 7); ctx.fill(); }
  if (g.st === "idle") { ctx.fillStyle = "#1d1b18"; ctx.globalAlpha = .5 + .5 * Math.sin(time * 4); ctx.font = `700 ${T * .32}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.fillText("?", x, foot - h - T * .05); ctx.globalAlpha = 1; ctx.textAlign = "start"; }
  if (g.fear > 2 && g.st !== "shrine") {
    const w = T * .6, f = Math.min(1, g.fear / 100), bh = Math.max(3, T / 10);
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(x - w / 2, foot - h - bh - 2, w, bh);
    ctx.fillStyle = f > .6 ? "#d2452b" : "#e3b23c"; ctx.fillRect(x - w / 2, foot - h - bh - 2, w * f, bh);
  }
}
function drawCroc(c) {
  const x = c.x * T, y = c.y * T, inWater = wetKind(tileAt(c.x, c.y));
  if (c.mode === "eat") { drawFeet(sprite(c.eatWater ? "crocEatWater" : "crocEatLand"), x, y + T * .45, T * 1.25, c.face < 0); return; }
  if (!inWater) shadow(x, y + T * .38, T * .5);
  const still = c.mode === "rest" || (c.mode === "bask" && Math.hypot(c.nx.x - c.x, c.nx.y - c.y) < .06);
  const key = inWater ? "crocSwim" : still ? "crocIdle" : "crocWalk";
  drawFeet(sprite(key, time + c.x * .3), x, y + T * .45, T * (inWater ? .7 : still ? 1.1 : .75), c.face < 0);
}
function drawHero() {
  const x = hero.x * T, foot = (hero.y + .32) * T - hero.lift * T * .38, h = T * 1.18;
  if (false) {
    shadow(x, (hero.y + .32) * T, T * .4);
    const im = hero.stunKind === "spit" ? sprite("shepWipe", 1.8 - hero.stunT) : sprite("shepPummel");
    drawFeet(im, x, foot, h * (hero.stunKind === "spit" ? 1.05 : 1.15), hero.face < 0); return;
  }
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

function drawThief(th) {   // Baal
  const x = th.x * T, y = th.y * T;
  shadow(x, y + T * .38, T * .45);
  if (th.mode === "taunt") { drawFeet(art(`art/taunt-${th.taunt}.png`), x, y + T * .45, T * 2.1, th.charging && th.dir.x < 0); return; }
  const mv = Math.hypot(th.x - (th.lx ?? th.x), th.y - (th.ly ?? th.y)) > .0005, flip = th.x < (th.lx ?? th.x) - .0005; th.lx = th.x; th.ly = th.y;
  drawFeet(sprite(mv && state === "play" ? "baalWalk" : "baal", time), x, y + T * .45, T * 1.9, flip);
}
function drawAmaru() {
  const a = amaru, x = a.x * T, y = a.y * T, m = a.mode;
  if (m === "flap") {   // its warning circle while it flaps in place
    ctx.save(); ctx.fillStyle = "rgba(200,40,90,0.13)"; ctx.strokeStyle = "rgba(200,40,90,0.7)"; ctx.lineWidth = Math.max(2, T / 14); ctx.setLineDash([T * .22, T * .16]);
    ctx.beginPath(); ctx.arc(x, y, L.amaru.scare * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  shadow(x, y + T * .38, T * .5);
  const key = m === "sleep" ? "amaruCoil" : m === "flap" ? "amaruFlap" : m === "jaw" ? "amaruJaw" : m === "eat" ? "amaruEat" : "amaruSlither";
  const h = T * (m === "sleep" ? 1.25 : m === "slither" ? 1.0 : 1.7);
  drawFeet(sprite(key, m === "eat" ? 2.2 - a.t : time), x, y + T * .45, h, (a.face || 1) < 0);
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
  for (const c of crocs) things.push({ y: c.y - .01, d: () => drawCroc(c) });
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
  // effect pictures (her taunt and owl art), each fading out
  for (const f of fx) { if (!f.img) continue; ctx.globalAlpha = Math.min(1, f.life * 2); drawFit(art(f.img), (f.x - f.w / 2) * T, (f.y - f.h) * T, f.w * T, f.h * T); ctx.globalAlpha = 1; }
  drawExtra();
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
window.GAME = { tiltEvent: e => onTilt(e), get push() { return PUSHW; }, get state() { return state; }, get grid() { return grid; }, get W() { return W; }, get H() { return H; }, get penBox() { return penBox; }, heroBlocks: t => heroBlocks(t), goatBlocks: t => goatBlocks(t), get hero() { return hero; }, get goats() { return goats; }, get flock() { return flock; }, get season() { return season; }, get siren() { return siren; }, get per() { return per; }, get thieves() { return thieves; }, get crop() { return crop; }, get crocs() { return crocs; }, get sf() { return sf; }, get drought() { return drought; }, get zaps() { return zaps; }, step, go };
}
