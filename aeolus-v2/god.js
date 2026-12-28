// ============================================================
//  AEOLUS, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Aeolus is
//  he/him (keeper of the winds, on a floating island with a bronze wall).
//  Built from Figma "Greece", pages "Aeolus · Maze, version 2" (A to E) and "Aeolus · Pieces". Not marked ready to build:
//  built from what is on those pages.
//  Aeolus is one of the newer Greek gods: Kelly hasn't said anything about him yet, so every rule below is the design's (AI
//  assumption, not said yes to yet) unless it says Kelly. Kelly's rules that hold here as in every version 2 level:
//   - "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." (Dec 28): no storm
//     wind and not Aeolus ever blocks, pushes or bounces the shepherd; storms pick up goats only;
//   - shrines poof goats into the pen, a long herd drops goats, speech word by word, the one stop, the view looking down;
//   - every level has its own type of goat (Cashmeres here; Kelly's Persephone goat stands in until one is drawn).
//  The design's rules (AI assumptions):
//   - the clock: 35 s of still, then 20 s of gale, round and round; when still runs out the view slides to Aeolus, wherever
//     you are, so you see it happen (the clock and the goats wait);
//   - gale: every goat in the open slides 1 square toward the far end every 3 seconds; a goat behind a wall or a column stays
//     put; when the wind drops, goats that were blown along are dizzy for 2 seconds;
//   - windy lanes slide goats 2 squares, the way the lines point; you walk straight through them;
//   - storm winds spin down the lanes; each picks up a single goat that comes within 1.6 squares, carries it 6 to 10 squares
//     and drops it, dizzy; they fly over every wall; the one stop is the first time you meet one;
//   - the bag of winds: tap it to let out a gust (6, 6 and 5 in the bag): every goat in the lane ahead of you slides 3 squares,
//     and a storm wind in it is sent the other way; tap the bag again to tie it. Stand still for more than 6 seconds with goats
//     near you and they start to chew the string. If the bag is left open, everybody blows back to where they started; the pen
//     stays safe.
//  AI assumptions of this build (not in the design), all in RULES just below: each windy lane points along its corridor toward the
//  far end, or back the other way where the far side is shut (the stand-in's lines have no arrow); "behind a wall" means a wall or column on the square just upwind (to the left), and a goat
//  can't be blown into a wall, the pen or a shrine; a lane lets a goat walk back across it for 3 s after it slid it; storm winds
//  only pick up goats once you have met one (the one stop), wander up to 5 squares from where they start, fly back there after
//  dropping a goat and rest 1.5 s; a gust reaches 6 squares; a gust on a storm carrying a goat makes it drop the goat; a storm a
//  gust hit picks up nothing for 4 s; the string is chewed through 3 s after the chewing starts; after the bag opens you have 3 s
//  to tie it before a goat within 3 squares finds out; a gust opens the bag the same way (the design: "Tap once more to tie
//  it."); dropped goats are dizzy for 2 s; dizzy and sliding goats show the scared and walk poses (none drawn yet); the bag
//  button sits at the bottom right of the maze (tap it, or B on a keyboard; Space and the app's tap (GNG.tap, gng-tap) go to the
//  bag when nobody is talking, and always tie an open bag).
// ============================================================
window.GOD = (() => {
  // ---------- Aeolus' numbers: easy to change. Seconds and squares. ----------
  const RULES = {
    scene: 3.0,          // the gale scene: the view rests on Aeolus (AI assumption)
    galeEvery: 3,        // in gale, goats in the open slide 1 square this often (design)
    galeSlide: 1,        // squares a gale slides a goat (design)
    laneSlide: 2,        // squares a windy lane slides a goat (design)
    laneDir: [1, 0],     // which way the windy lanes blow: toward the far end, or back along the lane where the far side is shut (AI assumption)
    galeDir: [1, 0],     // gale blows toward the far end (design)
    laneCool: 3,         // a lane lets a goat walk back across it this long after it slid it (AI assumption)
    gustSlide: 3,        // squares a gust from the bag slides a goat (design)
    gustRange: 6,        // how far ahead a gust reaches (AI assumption)
    slideSpeed: 5,       // how fast a sliding goat moves, squares a second (AI assumption)
    dizzy: 2,            // dizzy after the wind drops, or after a storm drops it (design: 2 s after gale; AI: after a storm)
    stormSpeed: 1.6,     // a storm wind wandering, squares a second (AI assumption)
    stormRange: 5,       // how far a storm wanders from where it starts (AI assumption)
    carrySpeed: 4.5,     // a storm carrying a goat (AI assumption)
    backSpeed: 3.0,      // a storm flying back to where it wanders (AI assumption)
    stormRest: 1.5,      // a storm rests this long after it is back (AI assumption)
    gustStun: 4,         // a storm a gust hit picks up nothing for this long (AI assumption)
    stillChew: 6,        // stand still this long with goats near you and they start to chew the string (design)
    chewNear: 1.6,       // "near you" (AI assumption)
    chewOpen: 3,         // the chewing gets the string open this much later (AI assumption)
    findOut: 3,          // once the bag is open you have this long to tie it (AI assumption)
    findNear: 3          // ... before a goat this close finds out (AI assumption)
  };
  let E = null, L = null, aeolus = null, storms = [], lanes = new Map(), wallArt = [], pushPic = new Map(), penField = [];
  let fresh = true, carries = 0, scene = null, met = false, galeT = 0, dir = [1, 0], bag = null, bagRect = null;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const galeNow = () => E.phaseId === "gale";
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine";
  const loose = g => live(g) && g.st !== "carried";
  const stormOK = t => t === "floor" || t === "mud" || t === "lane";   // storms spin down the lanes (they fly over walls only when carrying)
  const ring = () => L.storm.ring;

  // which of Kelly's pictures (and the design's stand-ins) stands on each wall square (design page A)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.still.walls;
    wallArt = []; pushPic = new Map(); lanes = new Map();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "column", src: A.columns[pick(A.columns.length, x, y)] };
      else if (c === "#") { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] }; }
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "W") lanes.set(i, null);
    }
  }
  // a slide keeps its picture when it moves (the engine moves one at a time)
  function mapChanged() {
    if (E.push) {
      const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
      if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
      else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
    }
    fieldPen();
  }
  // how far each square is from the pen, walking as a goat: where a storm may drop a goat (somewhere it can walk home from)
  function fieldPen() { const p = E.grid.indexOf("pen"); penField = p >= 0 ? E.distField({ x: p % E.W + .5, y: ((p / E.W) | 0) + .5 }) : []; }
  const isPush = i => !!(E.push && E.push.has(i));
  // can a sliding goat move onto this square? (not a wall, sky or fence, not a pushable wall, not the pen or a shrine)
  const slideOK = (x, y) => { const t = E.tileAt(x, y); return !E.goatBlocks(t) && !isPush(E.idx(x, y)) && t !== "pen" && t !== "shrine"; };
  // slide a goat up to n squares one way, as far as it can go
  function slide(g, d, n, why) {
    let cx = Math.floor(g.x), cy = Math.floor(g.y), k = 0;
    while (k < n && slideOK(cx + d[0], cy + d[1])) { cx += d[0]; cy += d[1]; k++; }
    if (!k) return false;
    g.blow = { x: cx + .5, y: cy + .5 }; g.face = d[0] || g.face;
    if (g.st === "scatter") g.st = "idle";
    if (why === "gale") g.blownGale = true;
    return true;
  }
  function leaveFlock(g) { const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1); }
  // a free square for a goat near a spot (not the pen, a shrine or a lane)
  const openNear = o => E.nearestOpen(o, t => t === "pen" || t === "shrine" || t === "lane");

  // ---------- the bag of winds ----------
  function gust() {
    const hero = E.hero, hx = Math.floor(hero.x), hy = Math.floor(hero.y), line = [];
    for (let k = 1; k <= RULES.gustRange; k++) {
      const x = hx + dir[0] * k, y = hy + dir[1] * k;
      if (x < 0 || y < 0 || x >= E.W || y >= E.H || E.tileAt(x, y) === "wall" || isPush(E.idx(x, y))) break;
      line.push(E.idx(x, y));
    }
    const on = new Set(line);
    // goats in the lane ahead slide 3 squares (the farthest first, so nobody stops short behind another)
    const hit = E.goats.filter(g => loose(g) && on.has(E.idx(g.x, g.y))).sort((a, b) => (b.x - a.x) * dir[0] + (b.y - a.y) * dir[1]);
    for (const g of hit) if (slide(g, dir, RULES.gustSlide, "gust")) E.pop(g.x, g.y, "wheee!");
    // a storm wind in it is sent the other way
    for (const s of storms) {
      const si = E.idx(s.x, s.y); if (!on.has(si) && !line.some(i => Math.hypot(i % E.W + .5 - s.x, ((i / E.W) | 0) + .5 - s.y) < .8)) continue;
      if (s.goat) dropGoat(s, true);
      s.state = "blown"; s.stun = RULES.gustStun;
      s.fx = Math.max(1.5, Math.min(E.W - 1.5, s.x + dir[0] * RULES.gustSlide)); s.fy = Math.max(1.5, Math.min(E.H - 1.5, s.y + dir[1] * RULES.gustSlide));
      E.pop(s.x, s.y, "whoosh!");
    }
    // the gust itself, drawn for a moment
    bag.fx = { t: 0, x: hero.x, y: hero.y, d: dir.slice(), n: line.length };
    E.puff(hero.x + dir[0] * .6, hero.y + dir[1] * .6, 8, 2.2);
    E.speak("gust", aeolus);
  }
  function bagTap() {
    if (!bag || E.state !== "play") return false;
    if (bag.open) { bag.open = false; bag.openT = 0; bag.chewT = 0; E.pop(E.hero.x, E.hero.y, "tied!"); return true; }
    if (bag.gusts <= 0) { E.pop(E.hero.x, E.hero.y, "the bag is empty"); return true; }
    bag.gusts--; bag.open = true; bag.openT = 0; gust();
    return true;
  }
  // the keyboard's Space and the app's tap also finish speech lines: they go to the bag when nobody is talking, and always to
  // tie an open bag (tying it in time matters more than a line); B and the bag button always go to the bag
  const playing = () => !!(E && bag && E.state === "play" && !window.levelPaused && window.GAME && !window.GAME.stop);
  const canBag = () => playing() && (bag.open || !window.GAME.line);
  // everybody blows back to where they started (the design); the pen stays safe
  function blowback() {
    bag.open = false; bag.openT = 0; bag.chewT = 0; bag.blewBack++;
    for (const s of storms) if (s.goat) { const g = s.goat; s.goat = null; g.st = "idle"; s.state = "back"; }
    for (const g of E.goats) {
      if (!live(g)) continue;
      leaveFlock(g); E.puff(g.x, g.y, 5);
      let at = g.start; if (isPush(E.idx(at.x, at.y))) at = openNear(at) || at;
      g.x = at.x; g.y = at.y; g.st = "idle"; g.fear = 0; g.blow = null; g.dizzy = 0; g.blownGale = false;
      E.puff(g.x, g.y, 5);
    }
    E.popBig(E.hero.x, E.hero.y, "WHOOSH!"); E.shake = .35;
    E.pop(E.hero.x, E.hero.y + 1.2, "the bag was open!");
    E.lastCause = "bag";
  }

  // ---------- storm winds ----------
  function dropGoat(s, gusted) {
    const g = s.goat; if (!g) return; s.goat = null;
    const at = gusted ? (openNear({ x: s.x, y: s.y }) || { x: s.x, y: s.y }) : { x: s.dx, y: s.dy };
    g.x = at.x; g.y = at.y; g.st = "idle"; g.fear = 0; g.dizzy = RULES.dizzy; g.blow = null;
    E.puff(g.x, g.y, 6); E.pop(g.x, g.y, "dizzy");
    s.state = "back";
  }
  function dropSpot(s) {
    const [lo, hi] = L.storm.carry, opts = [];
    for (let i = 0; i < E.W * E.H; i++) {
      const t = E.grid[i]; if ((t !== "floor" && t !== "mud") || isPush(i) || !(penField[i] < 1e8)) continue;
      const x = i % E.W + .5, y = ((i / E.W) | 0) + .5, d = Math.hypot(x - s.x, y - s.y);
      if (d >= lo && d <= hi && !(x < 5 && y < 5)) opts.push({ x, y });
    }
    return opts.length ? opts[(Math.random() * opts.length) | 0] : null;
  }
  function flyTo(s, tx, ty, sp, dt) { const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), mv = sp * dt; if (d <= mv) { s.x = tx; s.y = ty; return true; } s.x += dx / d * mv; s.y += dy / d * mv; if (Math.abs(dx) > .05) s.face = Math.sign(dx); return false; }
  function stepStorm(s, dt) {
    s.spin += dt; s.stun = Math.max(0, s.stun - dt); s.rest = Math.max(0, s.rest - dt);
    if (s.state === "carry") {
      s.goat.x = s.x; s.goat.y = s.y - .25;
      if (flyTo(s, s.dx, s.dy, RULES.carrySpeed, dt)) dropGoat(s, false);
      else s.goat.x = s.x, s.goat.y = s.y - .25;
      return;
    }
    if (s.state === "blown") { if (flyTo(s, s.fx, s.fy, RULES.carrySpeed, dt)) s.state = "back"; return; }
    if (s.state === "back") { if (flyTo(s, s.hx, s.hy, RULES.backSpeed, dt)) { s.state = "roam"; s.rest = RULES.stormRest; s.tx = Math.floor(s.x); s.ty = Math.floor(s.y); s.px = -1; s.py = -1; E.pickStep(s, s.home, stormOK); } return; }
    // roam: spin down the lanes near where it started
    if (s.rest <= 0) E.stroll(s, RULES.stormSpeed, dt, s.home, stormOK);
    if (!met || s.stun > 0 || s.rest > 0) return;
    // pick up one goat that comes within the ring (no wall between)
    let best = null, bd = ring();
    for (const g of E.goats) { if (!loose(g) || g.blow) continue; const d = E.dist(g, s); if (d < bd && E.canHear(g, s)) { bd = d; best = g; } }
    if (!best) return;
    const to = dropSpot(s); if (!to) return;
    carries++; leaveFlock(best); best.st = "carried"; best.dizzy = 0; best.fear = 0; s.goat = best; s.dx = to.x; s.dy = to.y; s.state = "carry";
    E.pop(s.x, s.y, "whooosh!"); E.puff(best.x, best.y, 6);
  }

  // ---------- tapping the bag: the button, B, or Space (see canBag) on a keyboard ----------
  function toLocal(x, y) {   // a screen point to canvas pixels (the canvas turns a quarter turn on an upright phone), as the engine does
    const G = window.GAME, cv = document.getElementById("game"), r = cv.getBoundingClientRect(), rot = document.body.classList.contains("rot");
    const sx = x - (r.left + r.width / 2), sy = y - (r.top + r.height / 2), [lx, ly] = rot ? [sy, -sx] : [sx, sy];
    return { x: lx + G.VW / 2, y: ly + (G.BH + G.VH) / 2 };
  }
  const cvEl = document.getElementById("game");
  if (cvEl && cvEl.addEventListener) cvEl.addEventListener("pointerdown", e => {   // added before the engine's, so a tap on the bag isn't a thumb stick
    if (!bagRect || !E || E.state !== "play" || window.levelPaused || !window.GAME || window.GAME.stop) return;
    const p = toLocal(e.clientX, e.clientY), b = bagRect;
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { bagTap(); e.stopImmediatePropagation(); if (e.preventDefault) e.preventDefault(); }
  });
  addEventListener("keydown", e => {
    const k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (e.repeat || !(k === "b" || k === " ")) return;
    if (k === "b" ? playing() : canBag()) { bagTap(); if (k === " " && window.GAME.line) e.stopImmediatePropagation(); }
  });

  return {
    letters: { O: "sky", W: "lane", E: "floor", M: "floor" },
    kindOf: t => t === "sky" ? "pond" : t === "lane" ? "path" : t,   // open sky blocks everyone (it is walled like a pond); a lane is walked like a path
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(20,30,48,.42)",
    rules: RULES,
    // for the test autopilot only (/home/user/scripts/forkbot2.js): take any goat that follows straight to a shrine or the pen,
    // so it doesn't lose a single follower at a fence, again and again, while it fetches the others (no effect on play)
    bot: { goal: () => i => E.grid[i] === "pen" || E.grid[i] === "shrine" },
    phases: Lv => [
      { id: "still", label: "Still", secs: Lv.still, bar: "#2f6f9a", pill: "#1b4566", flash: "225,240,255" },
      { id: "gale", label: "Gale", secs: Lv.gale, bar: "#4a5262", pill: "#2a303c", flash: "200,210,225" }
    ],
    parse(c, x, y) {
      if (fresh) { fresh = false; storms = []; aeolus = null; }   // a new map is being read
      if (c === "E") aeolus = { x: x + .5, y: y + .5 };
      if (c === "M") storms.push({ x: x + .5, y: y + .5, hx: x + .5, hy: y + .5, tx: x, ty: y, px: -1, py: -1, spin: Math.random() * 6, stun: 0, rest: 0, state: "roam", goat: null, face: 1 });
    },
    init(e) {
      E = e; L = E.L; carries = 0; scene = null; met = false; galeT = 0; dir = [1, 0];
      fresh = true;   // the next map read starts its own Aeolus and storms
      for (const s of storms) { s.home = E.homeAround({ x: s.hx, y: s.hy }, RULES.stormRange, stormOK); E.pickStep(s, s.home, stormOK); }
      bag = { open: false, openT: 0, gusts: L.gusts, chewT: 0, blewBack: 0, fx: null };
      for (const g of E.goats) { g.start = { x: g.x, y: g.y }; g.blow = null; g.dizzy = 0; }
      pickWalls(); mapChanged();
      // each lane points along its corridor: toward the far end where it runs on that way, otherwise back the other way
      for (const i of lanes.keys()) { const x = i % E.W, y = (i / E.W) | 0, d = RULES.laneDir;
        lanes.set(i, slideOK(x + d[0], y + d[1]) ? d.slice() : slideOK(x - d[0], y - d[1]) ? [-d[0], -d[1]] : slideOK(x, y + 1) ? [0, 1] : [0, -1]); }
      // the app's tap (GNG.tap and the gng-tap message): while you play and nobody is talking, it taps the bag
      const G = window.GNG;
      if (G && !G._bag) { const orig = G.tap; G.tap = function () { if (canBag()) return bagTap(); return orig.call(G); }; G._bag = true; }
    },
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !storms.some(s => E.idx(s.hx, s.hy) === i) && !(aeolus && i === E.idx(aeolus.x, aeolus.y)),
    mapChanged,
    god: () => aeolus,
    afterOpen() {
      for (const g of E.goats) { g.start = { x: g.x, y: g.y }; g.blow = null; g.dizzy = 0; }
      for (const s of storms) { s.x = s.hx; s.y = s.hy; s.state = "roam"; s.tx = Math.floor(s.x); s.ty = Math.floor(s.y); s.px = s.py = -1; E.pickStep(s, s.home, stormOK); }
    },

    // ---------- the halves: still, then gale (design page A, "The gale cycle") ----------
    phaseEnd(id) {
      if (id === "still" && aeolus) { scene = { t: 0 }; E.speak("oops", aeolus); return true; }   // the view slides to Aeolus
      return false;
    },
    phaseStart(id) {
      if (id === "gale") { galeT = 0; E.speak("galeall", null); for (const g of E.goats) g.blownGale = false; }
      else {   // the wind drops: goats that were blown along are dizzy for 2 seconds
        E.speak("calm", aeolus);
        for (const g of E.goats) if (g.blownGale && loose(g)) { g.dizzy = Math.max(g.dizzy || 0, RULES.dizzy); g.blownGale = false; E.pop(g.x, g.y, "dizzy"); }
      }
    },
    scene: () => !!scene,
    stepScene(dt) { scene.t += dt; if (scene.t > RULES.scene) { scene = null; E.nextPhase(); } },
    focus: () => scene && aeolus ? aeolus : null,
    barNow: () => scene ? "Gale now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      const hero = E.hero, sp = Math.hypot(hero.vx, hero.vy);
      // the way you face, for a gust (the last way you walked)
      if (sp > .4) dir = Math.abs(hero.vx) >= Math.abs(hero.vy) ? [Math.sign(hero.vx), 0] : [0, Math.sign(hero.vy)];
      for (const g of E.goats) if (!live(g) && (g.blow || g.dizzy)) { g.blow = null; g.dizzy = 0; }   // home or gone: no more wind
      for (const s of storms) stepStorm(s, dt);
      // gale: every goat in the open slides 1 square toward the far end every 3 seconds; behind a wall it stays put
      if (galeNow() && (galeT += dt) >= RULES.galeEvery) {
        galeT -= RULES.galeEvery;
        for (const g of E.goats) {
          if (!loose(g) || g.blow || E.tileAt(g.x, g.y) === "pen") continue;
          const x = Math.floor(g.x), y = Math.floor(g.y), ux = x - RULES.galeDir[0], uy = y - RULES.galeDir[1];
          if (E.tileAt(ux, uy) === "wall" || isPush(E.idx(ux, uy))) continue;   // sheltered: a wall or column just upwind
          slide(g, RULES.galeDir, RULES.galeSlide, "gale");
        }
      }
      // the bag: goats chew the string if you stand still near them; an open bag gets found out
      if (bag) {
        if (bag.fx && (bag.fx.t += dt) > .6) bag.fx = null;
        const near = E.goats.some(g => loose(g) && E.dist(g, hero) < RULES.chewNear);
        if (!bag.open && sp < .35 && near) {
          const was = bag.chewT; bag.chewT += dt;
          if (was < RULES.stillChew && bag.chewT >= RULES.stillChew) { const g = E.goats.find(o => loose(o) && E.dist(o, hero) < RULES.chewNear); if (g) E.pop(g.x, g.y, "chew chew"); }
          if (bag.chewT >= RULES.stillChew + RULES.chewOpen) { bag.open = true; bag.openT = 0; bag.chewT = 0; E.pop(hero.x, hero.y, "they chewed the string!"); }
        } else if (!bag.open) bag.chewT = 0;
        if (bag.open) {
          bag.openT += dt;
          if (bag.openT >= RULES.findOut && E.goats.some(g => loose(g) && E.dist(g, hero) < RULES.findNear)) blowback();
        }
      }
      // near the far end, with goats about
      if (hero.x > E.W - 8) { const g = E.goats.find(o => loose(o) && E.dist(o, hero) < 3); if (g) E.speak("hair", g); }
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // Storm winds and Aeolus never block, push or bounce the shepherd; they are not walls and nothing here moves you.
    },
    goat(g, dt) {
      if (g.st === "carried") return true;   // in a storm wind (it moves the goat)
      if (g.blow) {   // sliding on the wind
        const dx = g.blow.x - g.x, dy = g.blow.y - g.y, d = Math.hypot(dx, dy), mv = RULES.slideSpeed * dt;
        if (d <= mv) { g.x = g.blow.x; g.y = g.blow.y; g.blow = null; } else { g.x += dx / d * mv; g.y += dy / d * mv; }
        return true;
      }
      if (g.dizzy > 0) { g.dizzy -= dt; return true; }   // dizzy: it stands and wobbles
      // a windy lane slides it 2 squares the way the lines point (then lets it walk back across for a moment)
      const i = E.idx(g.x, g.y);
      if (lanes.has(i) && !(g.lane && g.lane.i === i && E.time < g.lane.until) && Math.abs(g.x - (Math.floor(g.x) + .5)) < .3 && Math.abs(g.y - (Math.floor(g.y) + .5)) < .3) {
        g.lane = { i, until: E.time + RULES.laneCool };
        if (slide(g, lanes.get(i) || RULES.laneDir, RULES.laneSlide, "lane")) { E.pop(g.x, g.y, "wheee!"); return true; }
      }
      return false;
    },
    // the one stop: the first time you meet a storm wind (its ring plus 2 squares of you with no wall between, or its ring plus 1
    // square of a goat following you; Persephone version 2's rule)
    meet() {
      if (met || !storms.length) return null;
      const s = storms.find(s => (E.dist(s, E.hero) < ring() + 2 && E.canHear(E.hero, s)) || E.flock.some(g => E.dist(g, s) < ring() + 1));
      if (!s) return null;
      met = true; return { first: "whoosh", at: s, rule: "rule" };
    },
    goatArt: (g, key) => g.st === "carried" ? "goatScared" : !loose(g) || key === "faint" ? null : g.blow ? "goatBlown" : g.dizzy > 0 ? "goatDizzy" : null,

    // ---------- the opening: the goats smell the bag of winds by Aeolus (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? aeolus : null,
      food: () => aeolus ? { x: aeolus.x + .8, y: aeolus.y + .2 } : null,
      scent: "rgba(120,170,220,.75)",
      drawFood(f, t) {   // the bag of winds (the design's sketch), bobbing by Aeolus
        const T = E.T, im = E.art(E.assets.bag), bob = Math.sin(t * 3) * T * .04;
        E.shadow(f.x * T, (f.y + .3) * T, T * .25);
        if (im) E.drawFit(im, (f.x - .35) * T, (f.y - .45) * T + bob, T * .7, T * .7);
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-faint.png",
        text: all && bag && !bag.blewBack ? "The bag is still shut. Well done." : all ? "The bag got opened once. Still, every goat is home." : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Aeolus: "Big and breezy, always a bit too loud. A puff of air on each word." The storm wind: "One long word that gets
    // louder." (design page D). AI assumption: the sounds, made from noise in the browser.
    sound(kind, AC, n) {
      if (kind !== "puff" && kind !== "whoosh") return false;
      const t0 = AC.currentTime, len = kind === "puff" ? .16 : 1.1, buf = AC.createBuffer(1, Math.ceil(AC.sampleRate * len), AC.sampleRate), d = buf.getChannelData(0);
      for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
      const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = buf; src.connect(f); f.connect(g); g.connect(AC.destination);
      f.type = "bandpass";
      if (kind === "puff") { f.frequency.setValueAtTime(700 + (n % 3) * 180, t0); f.Q.value = .8; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.22, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .15); }
      else { f.frequency.setValueAtTime(300, t0); f.frequency.exponentialRampToValueAtTime(1400, t0 + 1); f.Q.value = 1.2; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.3, t0 + .9); g.gain.exponentialRampToValueAtTime(.0001, t0 + 1.08); }
      src.start(t0); src.stop(t0 + len);
      return true;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floors = [].concat(A.floor), mud = E.art(A.mud), sky = E.art(A.sky), lane = E.art(A.lane);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        if (k === "sky") {   // open sky: the edge of the island (the design's labeled stand-in on a sky blue)
          ctx.fillStyle = "#bfe1f4"; ctx.fillRect(px, py, T + .5, T + .5);
          if (sky) E.drawFit(sky, px + T * .06, py + T * .06, T * .88, T * .88);
          continue;
        }
        const floor = k === "mud" && mud ? mud : E.art(floors[E.tileHash(x, y) % floors.length]);
        if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = "#e6c48a"; ctx.fillRect(px, py, T + .5, T + .5); }
        if (k === "lane") {   // windy lane: the stand-in, with little marks drifting the way it blows
          if (lane) E.drawFit(lane, px + T * .06, py + T * .06, T * .88, T * .88);
          ctx.save(); ctx.strokeStyle = "rgba(42,93,143,.7)"; ctx.lineWidth = Math.max(1.5, T / 26); ctx.lineCap = "round";
          const d = lanes.get(i) || RULES.laneDir;
          ctx.translate(px + T / 2, py + T / 2); ctx.rotate(Math.atan2(d[1], d[0]));
          for (let j = 0; j < 2; j++) { const ph = ((E.time * .9 + j * .5) % 1), ax = T * (-.35 + ph * .7), ay = T * (-.2 + j * .4);
            ctx.globalAlpha = Math.sin(ph * Math.PI) * .9; ctx.beginPath(); ctx.moveTo(ax - T * .08, ay - T * .07); ctx.lineTo(ax, ay); ctx.lineTo(ax - T * .08, ay + T * .07); ctx.stroke(); }
          ctx.restore();
          continue;
        }
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#3a6fa8"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      drawKit();
      // each storm wind's ring: a goat that comes this close gets picked up
      ctx.save();
      for (const s of storms) if (s.state === "roam") {
        ctx.fillStyle = s.stun > 0 ? "rgba(90,90,90,.05)" : "rgba(164,60,20,.07)"; ctx.strokeStyle = s.stun > 0 ? "rgba(90,90,90,.5)" : "rgba(164,60,20,.65)";
        ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = -E.time * T * .4;
        ctx.beginPath(); ctx.arc(s.x * T, s.y * T, ring() * T, 0, 7); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    },
    drawables() {
      const out = [];
      if (aeolus) out.push({ y: aeolus.y + .02, d: drawAeolus });
      for (const s of storms) out.push({ y: s.y + .05, d: () => drawStorm(s) });
      return out;
    },
    drawOver() {
      const { ctx, T } = E;
      // gale: wind streaks across the view, all blowing toward the far end
      if (galeNow() && E.state === "play" || scene) {
        const G = window.GAME, cam = G && G.cam, vw = G ? G.VW : 600, vh = G ? G.VH : 300;
        if (cam) {
          ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = Math.max(1.5, T / 24); ctx.lineCap = "round";
          const x0 = cam.x - vw / 2, y0 = cam.y - vh / 2;
          for (let k = 0; k < 22; k++) {
            const ph = (E.time * (.55 + (k % 5) * .08) + k * .137) % 1, x = x0 - vw * .2 + ph * vw * 1.4, y = y0 + ((k * 53) % 97) / 97 * vh, len = T * (.6 + (k % 3) * .3);
            ctx.globalAlpha = Math.sin(ph * Math.PI) * (scene ? .5 : .75); ctx.beginPath(); ctx.moveTo(x - len, y); ctx.quadraticCurveTo(x - len / 2, y - T * .06, x, y); ctx.stroke();
          }
          ctx.restore();
        }
      }
      // a gust from the bag, for a moment: lines along the lane ahead
      if (bag && bag.fx && bag.fx.n) {
        const f = bag.fx, k = f.t / .6; ctx.save(); ctx.strokeStyle = `rgba(120,180,235,${.9 * (1 - k)})`; ctx.lineWidth = Math.max(2, T / 14); ctx.lineCap = "round";
        for (const o of [-.22, 0, .22]) { const sx = f.x * T + f.d[1] * o * T, sy = f.y * T + f.d[0] * o * T, reach = (1 + k * (f.n - .5)) * T;
          ctx.beginPath(); ctx.moveTo(sx + f.d[0] * T * .4, sy + f.d[1] * T * .4); ctx.lineTo(sx + f.d[0] * reach, sy + f.d[1] * reach); ctx.stroke(); }
        ctx.restore();
      }
      // dizzy goats: little circles over their heads
      ctx.save(); ctx.strokeStyle = "#6a3fa0"; ctx.lineWidth = Math.max(1.5, T / 30);
      for (const g of E.goats) if (g.dizzy > 0 && loose(g)) { for (let j = 0; j < 3; j++) { const a = E.time * 5 + j * 2.1; ctx.beginPath(); ctx.arc((g.x + Math.cos(a) * .22) * T, (g.y - .75 + Math.sin(a) * .08) * T, T * .05, 0, 7); ctx.stroke(); } }
      ctx.restore();
      drawBag();
    },
    peek: () => ({ aeolus: aeolus && { x: aeolus.x, y: aeolus.y }, storms: storms.map(s => ({ x: s.x, y: s.y, hx: s.hx, hy: s.hy, state: s.state, stun: s.stun, goat: s.goat ? s.goat.id : null })),
      carries, scene: scene && { ...scene }, gale: E && galeNow(), met, dir: dir.slice(), lanes: [...lanes].map(([i, d]) => [i % E.W, (i / E.W) | 0, d]), actors: { storms, aeolus }, bag: bag && { open: bag.open, openT: bag.openT, gusts: bag.gusts, chewT: bag.chewT, blewBack: bag.blewBack },
      bagRect, states: E ? E.goats.map(g => g.blow ? "blow" : g.dizzy > 0 ? "dizzy" : g.st) : [], pushPic: [...pushPic], tap: () => bagTap() })
  };

  // ---------- drawing helpers ----------
  function drawKit() {   // the pen, the wind vanes, the silver string fence and the three kinds of slide (each keeps its own picture)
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
  function drawAeolus() {   // the design's sketch, until he is drawn; he leans into his own wind in gale
    const { ctx, T } = E, x = aeolus.x * T, foot = (aeolus.y + .42) * T, im = E.art(ASSETS.sprites.aeolus.frames[0]);
    E.shadow(x, foot, T * .4);
    ctx.save(); ctx.translate(x, foot); ctx.rotate(galeNow() ? Math.sin(E.time * 3) * .05 + .06 : Math.sin(E.time * 1.4) * .02);
    if (!E.drawFeet(im, 0, 0, T * 1.35, false)) { ctx.fillStyle = "#e9dcc0"; ctx.beginPath(); ctx.arc(0, -T * .6, T * .4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawStorm(s) {   // the design's sketch, until it is drawn: it spins (rocks and squashes), raised a little when it flies
    const { ctx, T } = E, fly = s.state !== "roam", x = s.x * T, foot = (s.y + .38 - (fly ? .25 : 0)) * T, im = E.art(ASSETS.sprites.storm.frames[0]);
    E.shadow(x, (s.y + .38) * T, T * .3);
    ctx.save(); ctx.translate(x, foot); ctx.rotate(Math.sin(s.spin * 7) * .14); ctx.scale(1 + Math.sin(s.spin * 9) * .06, 1);
    if (s.stun > 0) ctx.globalAlpha = .6;
    if (!E.drawFeet(im, 0, 0, T * 1.05, s.face < 0)) { ctx.strokeStyle = "#3a3f4a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -T * .5, T * .35, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  // the bag of winds: a button at the bottom right of the maze (screen space). Tap it to let out a gust; tap again to tie it.
  function drawBag() {
    const G = window.GAME; if (!bag || !G || (E.state !== "play" && E.state !== "open")) { bagRect = null; return; }
    const { ctx } = E, vw = G.VW, bh = G.BH, vh = G.VH, cv = document.getElementById("game"), dpr = cv && cv.width && vw ? cv.width / vw : 1;
    if (E.state === "open") { bagRect = null; return; }
    const R = Math.max(20, Math.min(34, G.T * .5)), cx = vw - R - 10, cy = bh + vh - R - 8;
    bagRect = { x: cx - R - 6, y: cy - R - 6, w: R * 2 + 12, h: R * 2 + 12 };
    const chewing = !bag.open && bag.chewT >= RULES.stillChew, wob = chewing ? Math.sin(E.time * 30) * 2 : 0;
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = bag.open ? "#fde1e1" : "#fbf6e6"; ctx.strokeStyle = bag.open ? "#c8102e" : "#0b0805"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx + wob, cy, R, 0, 7); ctx.fill(); ctx.stroke();
    const im = E.art(E.assets.bag); if (im) E.drawFit(im, cx - R * .72 + wob, cy - R * .78, R * 1.44, R * 1.44);
    if (bag.open) {   // the time left to tie it
      const k = Math.max(0, 1 - bag.openT / RULES.findOut); ctx.strokeStyle = "#c8102e"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy, R + 5, -Math.PI / 2, -Math.PI / 2 + 6.283 * k); ctx.stroke();
    }
    const fs = Math.max(10, Math.round(R * .42)); ctx.font = `800 ${fs}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const label = bag.open ? "Tap: tie it!" : chewing ? "chew chew" : `${bag.gusts} gust${bag.gusts === 1 ? "" : "s"}`;
    const tw = ctx.measureText(label).width + fs * .9, ty = cy - R - fs * .75, tx = Math.min(cx, vw - tw / 2 - 4);
    ctx.fillStyle = bag.open || chewing ? "#c8102e" : "rgba(11,8,5,.72)"; ctx.beginPath(); ctx.roundRect(tx - tw / 2, ty - fs * .65, tw, fs * 1.3, fs * .65); ctx.fill();
    ctx.fillStyle = "#fbf6e6"; ctx.fillText(label, tx, ty + .5);
    ctx.restore();
  }
})();
