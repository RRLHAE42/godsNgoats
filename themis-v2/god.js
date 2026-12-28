// ============================================================
//  THEMIS, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Themis is
//  she/her (the design: "She sits in the middle and watches the scales"); Python is he/him (the design's line "Level the pans
//  and he leaves").
//  Built from Figma "Greece", pages "Themis · Maze, version 2" (A to E) and "Themis · Pieces" (only read, never changed).
//  Themis is one of the newer Greek gods: Kelly hasn't said anything about her yet, so every rule below is the design's
//  (AI assumption, not said yes to yet) unless it says Kelly. Kelly's rules that hold here as in every version 2 level:
//   - "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." (Dec 28): neither
//     Python nor Themis ever blocks, pushes or bounces the shepherd; Python faints goats only;
//   - shrines poof goats into the pen, a long herd drops goats, speech word by word, the one stop, the view looking down.
//  The design's rules (AI assumptions):
//   - the clock: 35 s in session, then 20 s of recess, round and round; when the session runs out the view slides to Themis,
//     wherever you are, so you see her ring the bell (the clock and the goats wait);
//   - two scale pans on every map (one pair of scales). Walk over a pan with goats and tap: they wait there and the pan sinks.
//     Tap again to take them. A weight you push onto a pan counts as 1, 2 or 3 goats (small, medium, big);
//   - balance gates are short cuts through the hedge. Each has a pan's mark and opens when that pan is the low one (the
//     pieces page: "Opens when the pan with its mark is low"); nobody is ever shut inside one;
//   - get the same weight on both pans and every gate stays open for the rest of the round;
//   - at recess every gate is open, whatever the pans say, and Python slides to the other pan;
//   - Python: a heavy snake that curls up on the low pan and weighs 3 goats. Level the pans for 3 seconds and he gets bored
//     and slides off. Goats faint if he touches them (his ring, 1.6 squares). He never bites. He slides under balance gates;
//   - parked goats stay put unless something scares them; the one stop: the first time you meet Python.
//  AI assumptions of this build (not in the design), all in RULES just below or said here: Python starts asleep on his own
//  square (the map's M) and wakes the first time a pan sinks, then slides to the low pan (he doesn't keep chasing the low pan:
//  he changes pans only at recess); once bored he slides home to his square and sleeps there for the rest of the round (his
//  ring still faints goats); a goat that wakes from his touch can walk past him for 4 seconds; each gate carries the mark of
//  the pan nearest it (a colored dot: blue or orange); the pans show their weight as a number and the low pan is drawn a
//  little lower; a tap parks every goat with you, and on a pan with nobody following you a tap picks up the goats parked
//  there; on a computer the tap is a click on the maze, Enter or Space; the scene's length (3 s); Python's pace.
// ============================================================
window.GOD = (() => {
  // ---------- Themis's numbers: easy to change. Seconds and squares. ----------
  const RULES = {
    scene: 3.0,          // the recess scene: the view rests on Themis while she rings the bell (AI assumption)
    bored: 3,            // level the pans this long and Python slides off (design)
    pySpeed: 1.6,        // how fast Python slides, squares a second (AI assumption)
    afterFaint: 4,       // a goat that wakes from Python's touch can walk past him this long (AI assumption)
    weights: [1, 2, 3],  // small, medium and big weight, counted in goats on a pan (design)
    marks: ["#2f6fd6", "#e07a1f"],   // the two pans' marks, on each pan and on its gates (AI assumption)
    parkSlots: [[-.24, -.18], [.24, -.18], [0, .02], [-.27, .22], [.27, .22], [0, -.34], [-.1, .3], [.12, -.02], [-.32, .02], [.33, .03]]
  };
  let E = null, L = null, themis = null, py = null, pans = [], gates = [], wallArt = [], pushPic = new Map();
  let scene = null, met = false, forGood = false, boredT = 0, parkedOnce = false, hintPan = -1, levelSaid = false, gateFx = [];
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const recess = () => E.phaseId === "recess";
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine";
  const R = () => L.python.ring;
  const pyOn = p => py && py.st === "on" && py.pan === p;
  const weightOn = i => E.push && E.push.at && E.push.at.has(i) ? RULES.weights[pushPic.has(i) ? pushPic.get(i) : pick(3, i % E.W, (i / E.W) | 0)] : 0;
  // how heavy a pan is: goats parked on it, a weight standing on it, and Python curled up on it
  function weigh(p) {
    const pan = pans[p]; if (!pan) return 0;
    return E.goats.filter(g => g.st === "parked" && g.pan === p).length + weightOn(pan.i) + (pyOn(p) ? L.python.weighs : 0);
  }
  const level = () => { const a = weigh(0), b = weigh(1); return a === b && a > 0; };

  // which of Kelly's pictures (and the design's stand-ins) stands on each wall square (design page A), and the level's pieces
  function readMap() {
    const W = E.W, H = E.H, A = ASSETS.session.walls;
    wallArt = []; pushPic = new Map(); pans = []; gates = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "column", src: A.columns[pick(A.columns.length, x, y)] };
      else if (c === "#") { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] }; }
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "T") pans.push({ i, x: x + .5, y: y + .5 });
      else if (c === "D") gates.push({ i, x: x + .5, y: y + .5, pan: 0, open: false });
    }
    pans.sort((a, b) => a.x - b.x);
    // each gate carries the mark of the pan nearest it (AI assumption)
    for (const g of gates) g.pan = pans.length < 2 ? 0 : Math.hypot(g.x - pans[0].x, g.y - pans[0].y) <= Math.hypot(g.x - pans[1].x, g.y - pans[1].y) ? 0 : 1;
    for (const g of gates) E.grid[g.i] = "shut";
  }
  // a slide keeps its picture when it moves (the engine moves one at a time)
  function mapChanged() {
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
  }

  // ---------- the balance gates ----------
  // open when the pan with its mark is the low one, at recess, and for good once the pans have been level; a gate never
  // shuts on anyone standing in it ("nobody is ever shut inside one")
  function gateWants(g) { if (forGood || recess()) return true; const a = weigh(g.pan), b = weigh(1 - g.pan); return a > b; }
  function someoneIn(i) {
    const x = i % E.W, y = (i / E.W) | 0, inTile = (o, r) => o.x + r > x && o.x - r < x + 1 && o.y + r > y && o.y - r < y + 1;
    if (inTile(E.hero, E.TUNE.heroR)) return true;
    return E.goats.some(g => live(g) && inTile(g, E.TUNE.goatR));
  }
  function stepGates(quiet) {
    for (const g of gates) {
      const want = gateWants(g);
      if (want && !g.open) { g.open = true; E.grid[g.i] = "gate"; if (!quiet && !recess()) gateFx.push({ x: g.x, y: g.y, t: 0, open: true }); }
      else if (!want && g.open && !someoneIn(g.i)) { g.open = false; E.grid[g.i] = "shut"; if (!quiet) gateFx.push({ x: g.x, y: g.y, t: 0, open: false }); }
    }
  }

  // ---------- Python ----------
  // he slides along paths, under balance gates, never through hedges, fences, weights or the pen (design page E)
  const pyPass = i => { const k = E.grid[i]; return !E.push.has(i) && (k === "floor" || k === "mud" || k === "pan" || k === "gate" || k === "shut" || k === "shrine"); };
  function pyPath(to) {
    const W = E.W, H = E.H, s = E.idx(py.x, py.y), prev = new Map([[s, -1]]), q = [s];
    for (let k = 0; k < q.length; k++) { const c = q[k]; if (c === to) break;
      const cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of N4) { const nx = cx + dx, ny = cy + dy, n = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !prev.has(n) && (pyPass(n) || n === to)) { prev.set(n, c); q.push(n); } } }
    if (!prev.has(to)) return null;
    const out = []; for (let c = to; c !== -1 && c !== s; c = prev.get(c)) out.unshift(c);
    return out;
  }
  // where he curls up on a pan: on it, or beside it if a weight stands on it
  function panSpot(p) {
    const pan = pans[p]; if (!E.push.has(pan.i)) return pan.i;
    const x = pan.i % E.W, y = (pan.i / E.W) | 0;
    for (const [dx, dy] of N4) { const n = (y + dy) * E.W + x + dx; if (pyPass(n)) return n; }
    return pan.i;
  }
  function pyGo(where, p) {   // where: "pan" (p) or "home"
    const to = where === "home" ? E.idx(py.home.x, py.home.y) : panSpot(p), path = pyPath(to);
    if (!path) return false;
    py.st = where === "home" ? "leaving" : "move"; py.pan = where === "home" ? -1 : p; py.path = path; py.to = to;
    return true;
  }
  function stepPython(dt) {
    if (!py) return;
    py.t += dt;
    // wakes the first time a pan sinks, and slides to the low pan
    if (py.st === "home" && !forGood) { const a = weigh(0), b = weigh(1); if (a !== b && pyGo("pan", a > b ? 0 : 1)) { E.pop(py.x, py.y, "hsss"); E.say("Python woke up. He's sliding over to curl up on the low pan."); } }
    // level the pans for 3 seconds and he gets bored and slides off
    if (py.st === "on") { if (level()) { boredT += dt; if (boredT >= RULES.bored) { boredT = 0; if (pyGo("home")) { E.pop(py.x, py.y, "bored"); E.say("Python got bored of the level pans and slid off home."); } } } else boredT = 0; }
    if ((py.st === "move" || py.st === "leaving") && py.path) {
      let mv = RULES.pySpeed * dt;
      while (mv > 0 && py.path.length) {
        const n = py.path[0], tx = n % E.W + .5, ty = ((n / E.W) | 0) + .5, dx = tx - py.x, dy = ty - py.y, d = Math.hypot(dx, dy);
        if (Math.abs(dx) > .01) py.face = Math.sign(dx);
        if (d <= mv) { py.x = tx; py.y = ty; py.path.shift(); mv -= d; } else { py.x += dx / d * mv; py.y += dy / d * mv; mv = 0; }
      }
      if (!py.path.length) { if (py.st === "move") { py.st = "on"; E.pop(py.x, py.y, "coiled"); } else { py.st = "done"; } py.path = null; }
    }
    // goats faint if he touches them (his ring); he never bites. The shepherd walks straight through him (Kelly, Dec 28).
    for (const g of E.goats) {
      if (g.pyGrace > 0) g.pyGrace = Math.max(0, g.pyGrace - dt);
      if (!live(g) || g.st === "fainted" || g.pyGrace > 0) continue;
      if (E.dist(g, py) < R()) {
        if (g.st === "parked") g.pan = -1;
        E.faint(g, E.TUNE.faintTime); g.pyGrace = E.TUNE.faintTime + RULES.afterFaint;
        E.say("Python touched a goat and it fainted. Lead the goats wide around him.");
      }
    }
  }

  // ---------- parking goats on a pan (the design: "Walk over a pan with goats and tap. Tap again to take them.") ----------
  const panHere = () => pans.findIndex(p => E.idx(E.hero.x, E.hero.y) === p.i && !E.push.has(p.i));
  function parkSpot(p) {
    const n = E.goats.filter(g => g.st === "parked" && g.pan === p).length, s = RULES.parkSlots[n % RULES.parkSlots.length];
    return { x: pans[p].x + s[0], y: pans[p].y + s[1] };
  }
  function tryPark() {
    if (!E || E.state !== "play" || scene) return false;
    const p = panHere(); if (p < 0) return false;
    const reach = E.TUNE.loseTrail + .5, near = E.flock.filter(g => E.dist(g, E.hero) < reach);
    if (near.length) {
      for (const g of near) { const k = E.flock.indexOf(g); if (k >= 0) E.flock.splice(k, 1); g.spot = parkSpot(p); g.st = "parked"; g.pan = p; g.fear = 0; }
      E.pop(pans[p].x, pans[p].y, `${near.length} parked`); E.say(`You parked ${near.length} goat${near.length === 1 ? "" : "s"} on the pan. Tap again to take them.`);
      if (!parkedOnce) { parkedOnce = true; E.speak("park", themis); }
      return true;
    }
    const here = E.goats.filter(g => g.st === "parked" && g.pan === p);
    if (here.length) {
      for (const g of here) { g.st = "follow"; g.pan = -1; g.fear = 0; E.flock.push(g); }
      E.pop(pans[p].x, pans[p].y, `+${here.length} with you`); E.say("You took the goats off the pan.");
      return true;
    }
    return false;
  }
  const playable = () => E && E.state === "play" && !window.levelPaused && !(window.GAME && window.GAME.stop) && !scene;
  // a tap: a click or touch on the maze that isn't the thumb stick, Enter or Space, or the app's GNG.tap(). It still finishes
  // the line being spoken, as everywhere.
  addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && !e.repeat && playable()) tryPark(); });
  let hooked = false;
  function hookTaps() {
    if (hooked) return; hooked = true;
    const G = window.GNG;
    if (G && typeof G.tap === "function") { const t = G.tap; G.tap = function () { const ok = playable(); t.call(G); if (ok) tryPark(); }; }
    const cv = document.getElementById("game"); if (!cv || !cv.addEventListener) return;
    let before = null;
    cv.addEventListener("pointerdown", () => { before = JSON.stringify(window.GAME ? window.GAME.stick : null); }, true);
    cv.addEventListener("pointerdown", e => {   // after the engine's own: a touch that put the stick down is not a tap
      if (!playable()) return;
      const after = window.GAME ? window.GAME.stick : null;
      if (e.pointerType !== "mouse" && after && JSON.stringify(after) !== before) return;
      tryPark();
    });
  }

  return {
    letters: { T: "pan", D: "shut", E: "floor", M: "floor" },
    pushPlain: "T",   // a weight may be pushed onto a scale pan
    kindOf: k => k === "shut" ? "wall" : k === "gate" || k === "pan" ? "floor" : k,
    next: { href: "../gods/", name: "another god" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(24,40,18,.42)",
    rules: RULES,
    phases: Lv => [
      { id: "session", label: "In session", secs: Lv.session, bar: "#24401f", pill: "#15290f", flash: "255,244,214" },
      { id: "recess", label: "Recess", secs: Lv.recess, bar: "#22306a", pill: "#141d47", flash: "255,226,140" }
    ],
    parse(c, x, y) {
      if (c === "E") themis = { x: x + .5, y: y + .5 };
      if (c === "M") py = { x: x + .5, y: y + .5, home: { x: x + .5, y: y + .5 }, st: "home", pan: -1, path: null, face: 1, t: 0 };
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; forGood = false; boredT = 0; parkedOnce = false; hintPan = -1; levelSaid = false; gateFx = [];
      readMap(); mapChanged(); stepGates(true);
      for (const g of E.goats) { g.pyGrace = 0; g.pan = -1; }
      hookTaps();
    },
    pushFloorOK: i => {
      const k = E.grid[i];
      if (themis && i === E.idx(themis.x, themis.y)) return false;
      if (py && i === E.idx(py.home.x, py.home.y)) return false;
      if (k === "pan") { const p = pans.findIndex(q => q.i === i); return p >= 0 && !pyOn(p) && !E.goats.some(g => g.st === "parked" && g.pan === p); }
      return k === "floor" || k === "mud";
    },
    pushBodies: () => py && py.st !== "home" && py.st !== "done" ? [{ x: py.x, y: py.y, r: .3 }] : [],
    pushMaybeOpen: i => gates.some(g => g.i === i),
    mapChanged,
    god: () => themis,
    afterOpen() { stepGates(true); },

    // ---------- the halves: in session, then recess (design page A, "The recess cycle") ----------
    phaseEnd(id) {
      if (id === "session" && themis) { scene = { t: 0 }; E.speak("recess", themis); return true; }   // the view slides to Themis
      return false;
    },
    phaseStart(id) {
      if (id === "recess") {
        E.speak("open", null); E.say("Recess! Every balance gate is open, whatever the pans say.");
        if (py && (py.st === "on" || py.st === "move") && pans.length > 1) { const to = 1 - py.pan; if (pyGo("pan", to)) E.pop(py.x, py.y, "hsss"); }
      } else {
        E.speak("order", themis); E.say("Order! The gates follow the scales again.");
      }
      stepGates(false);
    },
    scene: () => !!scene,
    stepScene(dt) { scene.t += dt; if (scene.t > RULES.scene) { scene = null; E.nextPhase(); } },
    focus: () => scene && themis ? themis : null,
    barNow: () => scene ? "Recess now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      const hero = E.hero;
      stepPython(dt);
      // the pans level: every gate stays open for the rest of the round
      if (!forGood && level()) {
        forGood = true; if (themis) E.pop(themis.x, themis.y, "level!");
        E.say("The pans are level. Every balance gate stays open for the rest of the round.");
      }
      stepGates(false);
      for (const f of gateFx) f.t += dt; gateFx = gateFx.filter(f => f.t < 1.2);
      // standing on a pan with goats: how to park them
      const p = panHere();
      if (p !== hintPan) { hintPan = p; if (p >= 0 && E.flock.length) E.say("Tap to park the goats with you on this pan (on a computer: click, Enter or Space)."); else if (p >= 0 && E.goats.some(g => g.st === "parked" && g.pan === p)) E.say("Tap to take the goats parked here."); }
      // near the far end, with a goat following you
      if (E.flock.length && hero.x > E.W - 8) E.speak("far", E.flock[0]);
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // Python and Themis never block, push or bounce the shepherd; they are not walls and nothing here moves you.
    },
    goat(g, dt) {
      if (g.st !== "parked") return false;
      // parked: it waits on the pan (it stays put unless something scares it)
      const dx = g.spot.x - g.x, dy = g.spot.y - g.y, d = Math.hypot(dx, dy);
      if (d > .02) { const mv = Math.min(d, 2.5 * dt); g.x += dx / d * mv; g.y += dy / d * mv; if (Math.abs(dx) > .05) g.face = Math.sign(dx); }
      g.fear = 0;
      return true;
    },
    // the one stop: the first time you meet Python (his ring plus 2 squares of you with no wall between, or his ring plus 1
    // square of a goat following you; Persephone version 2's rule)
    meet() {
      if (met || !py) return null;
      const m = (E.dist(py, E.hero) < R() + 2 && E.canHear(E.hero, py)) || E.flock.some(g => E.dist(g, py) < R() + 1);
      if (!m) return null;
      met = true; return { first: "comfy", at: py, rule: "rule" };
    },

    // ---------- the opening: a rule book by Themis (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? themis : null,
      food: () => themis ? { x: themis.x + .8, y: themis.y + .2 } : null,
      scent: "rgba(120,90,40,.6)",
      drawFood(f, t) {   // the rule book (AI assumption: drawn in code), its pages fluttering
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, w = T * .5, h = T * .36, fl = Math.sin(t * 5) * .12;
        ctx.save(); ctx.lineWidth = Math.max(1, T / 40); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#7a3b1f"; ctx.fillRect(x - w / 2 - T * .03, y - h / 2 + T * .03, w + T * .06, h); ctx.strokeRect(x - w / 2 - T * .03, y - h / 2 + T * .03, w + T * .06, h);
        ctx.fillStyle = "#fbf6e6";
        ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x - w / 2, y - h / 2 - h * fl); ctx.lineTo(x - w / 2, y + h / 2 - T * .02); ctx.lineTo(x, y + h / 2 - T * .02); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x + w / 2, y - h / 2 + h * fl); ctx.lineTo(x + w / 2, y + h / 2 - T * .02); ctx.lineTo(x, y + h / 2 - T * .02); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(60,40,20,.5)"; for (let k = 1; k < 4; k++) { const yy = y - h / 2 + k * h / 4.4; ctx.beginPath(); ctx.moveTo(x - w * .42, yy); ctx.lineTo(x - w * .08, yy); ctx.moveTo(x + w * .08, yy); ctx.lineTo(x + w * .42, yy); ctx.stroke(); }
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-faint.png",
        text: all ? "It was fair. She checked twice." : timeUp ? "Court is adjourned." : "Just a count."
      };
    },
    // Themis: "Calm and exact. A small bell after each sentence." Python: "Slow, with a long sss." (design page D)
    // AI assumption: the notes (a small clear bell on each word, a soft hiss).
    sound(kind, AC, n) {
      const t0 = AC.currentTime;
      if (kind === "bell") {
        const g = AC.createGain(); g.connect(AC.destination);
        for (const [f, a] of [[1318, .07], [2637, .025]]) { const o = AC.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(f * (n % 2 ? 1 : 1.122), t0); o.connect(g); o.start(t0); o.stop(t0 + .5); }
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.07, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + .48);
        return true;
      }
      if (kind === "hiss") {
        const len = Math.floor(AC.sampleRate * .45), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
        for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * .5;
        const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = buf; f.type = "highpass"; f.frequency.value = 3200;
        src.connect(f); f.connect(g); g.connect(AC.destination);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.05, t0 + .08); g.gain.exponentialRampToValueAtTime(.0001, t0 + .44); src.start(t0); src.stop(t0 + .45);
        return true;
      }
      return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floors = [].concat(A.floor), mud = E.art(A.mud);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py_ = y * T;
        const floor = k === "mud" && mud ? mud : E.art(floors[E.tileHash(x, y) % floors.length]);
        if (floor) ctx.drawImage(floor, px, py_, T + .5, T + .5); else { ctx.fillStyle = "#dacf64"; ctx.fillRect(px, py_, T + .5, T + .5); }
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py_ + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py_ - T * .06, T * 1.08, T * 1.08); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py_, T + .5, T + .5); else { ctx.fillStyle = "#4f7f35"; ctx.fillRect(px, py_, T + .5, T + .5); } }
      }
      drawPans(); drawGates(); drawKit();
    },
    drawables() {
      const out = [];
      if (themis) out.push({ y: themis.y - .02, d: drawThemis });
      if (py) out.push({ y: py.y - .05, d: drawPython });
      return out;
    },
    drawOver() {
      const { ctx, T } = E;
      // the bell: rings spread from Themis while she rings it
      if (scene && themis) { ctx.save(); ctx.strokeStyle = "rgba(255,214,70,.9)"; ctx.lineWidth = Math.max(2, T / 14);
        for (let k = 0; k < 3; k++) { const ph = (scene.t * .9 + k / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(themis.x * T, (themis.y - .4) * T, T * (.4 + ph * 2.4), 0, 7); ctx.stroke(); }
        ctx.restore(); }
      for (const f of gateFx) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2); ctx.strokeStyle = f.open ? "#f2c230" : "#0b0805"; ctx.lineWidth = Math.max(2, T / 16);
        ctx.strokeRect((f.x - .5 - f.t * .2) * T, (f.y - .5 - f.t * .2) * T, T * (1 + f.t * .4), T * (1 + f.t * .4)); ctx.restore(); }
    },
    peek: () => ({ themis: themis && { ...themis }, python: py && { x: py.x, y: py.y, st: py.st, pan: py.pan, home: py.home }, scene: scene && { ...scene },
      recess: E && recess(), met, forGood, boredT, pans: pans.map((p, k) => ({ i: p.i, x: p.x, y: p.y, w: E ? weigh(k) : 0, weight: E ? weightOn(p.i) : 0, parked: E ? E.goats.filter(g => g.st === "parked" && g.pan === k).length : 0 })),
      gates: gates.map(g => ({ i: g.i, x: g.x, y: g.y, pan: g.pan, open: g.open })), states: E ? E.goats.map(g => g.st) : [], pushPic: [...pushPic], tryPark, actors: { themis, py } })
  };

  // the two scale pans: the design's labeled stand-in, a ring in the pan's mark, how heavy it is, and the low one sits lower
  function drawPans() {
    const { ctx, T } = E, im = E.art(E.assets.pan);
    pans.forEach((p, k) => {
      const w = weigh(k), o = weigh(1 - k), sink = Math.max(-1, Math.min(1, w - o)) * T * .07, x = (p.x - .5) * T, y = (p.y - .5) * T + sink;
      ctx.save(); ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(p.x * T, p.y * T + T * .32, T * .44, T * .14, 0, 0, 7); ctx.fill();
      if (im) ctx.drawImage(im, x, y, T, T);
      ctx.strokeStyle = RULES.marks[k]; ctx.lineWidth = Math.max(2, T / 13); ctx.beginPath(); ctx.arc(p.x * T, p.y * T + sink, T * .47, 0, 7); ctx.stroke();
      // the weight on it, in goats
      const s = String(w), r = T * .2, cx = (p.x + .36) * T, cy = (p.y - .36) * T + sink;
      ctx.fillStyle = RULES.marks[k]; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${T * .26}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, cx, cy + T * .01);
      ctx.restore();
    });
  }
  // the balance gates: shut (the design's labeled stand-in), lifted when open, and plain path at recess ("Balance gate becomes
  // Meadow path"); a dot in its pan's mark
  function drawGates() {
    const { ctx, T } = E, im = E.art(E.assets.gate);
    for (const g of gates) {
      const x = (g.x - .5) * T, y = (g.y - .5) * T;
      if (!recess()) {
        ctx.save();
        if (g.open) { ctx.globalAlpha = .45; if (im) ctx.drawImage(im, x + T * .1, y - T * .34, T * .8, T * .8); }
        else if (im) ctx.drawImage(im, x, y, T + .5, T + .5);
        ctx.restore();
      }
      ctx.save(); ctx.fillStyle = RULES.marks[g.pan]; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30);
      ctx.beginPath(); ctx.arc(x + T * .82, y + T * .18, T * .11, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
  function drawKit() {   // the pen, the oracle tripods, the stone rails and the three weights (each keeps its own picture)
    const { ctx, T, W, H } = E, A = E.assets, fence = E.art(A.fence), shrine = E.art(A.shrine), pb = penBox();
    if (pb) E.drawFit(E.art(A.pen), pb.x * T, pb.y * T, pb.w * T, pb.h * T);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = E.grid[y * W + x], px = x * T, py_ = y * T;
      if (k === "shrine") {
        if (E.usedShrines.has(y * W + x)) { ctx.save(); for (const [r, a] of [[.62, .25], [.48, .45], [.34, .7]]) { ctx.fillStyle = `rgba(255,214,70,${a})`; ctx.beginPath(); ctx.arc(px + T / 2, py_ + T * .55, T * r, 0, 7); ctx.fill(); } ctx.restore(); }
        E.drawFit(shrine, px + T * .04, py_ + T * .04, T * .92, T * .92);
      }
      if (k === "fence") E.drawFit(fence, px + T * .04, py_ + T * .04, T * .92, T * .92);
    }
    const pics = A.walls.push, real = ctx;
    const pctx = {   // hands the engine's push-wall drawing each weight's own picture (as Hera's and Selene's levels do)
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
  function drawThemis() {   // the design's sketch, until she is drawn; she sits and watches the scales
    const { ctx, T } = E, x = themis.x * T, y = themis.y * T, im = E.art(ASSETS.sprites.themis.frames[0]);
    E.shadow(x, y + T * .32, T * .4);
    if (im) E.drawFit(im, x - T * .85, y - T * 1.0, T * 1.7, T * 1.3); else { ctx.fillStyle = "#e9dcc0"; ctx.beginPath(); ctx.arc(x, y - T * .3, T * .45, 0, 7); ctx.fill(); }
  }
  function drawPython() {   // the design's sketch, until he is drawn; his ring (goats faint inside it); zzz while asleep at home
    const { ctx, T } = E, x = py.x * T, y = py.y * T, im = E.art(ASSETS.sprites.python.frames[0]), sliding = py.st === "move" || py.st === "leaving";
    ctx.save(); ctx.fillStyle = "rgba(47,106,42,.08)"; ctx.strokeStyle = "rgba(47,106,42,.75)"; ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = -E.time * T * .25;
    ctx.beginPath(); ctx.arc(x, y, R() * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    E.shadow(x, y + T * .3, T * .45);
    ctx.save(); ctx.translate(x, y);
    if (py.face < 0) ctx.scale(-1, 1);
    const wig = sliding ? Math.sin(E.time * 10) * .06 : Math.sin(E.time * 1.5) * .02;
    ctx.rotate(wig);
    if (im) E.drawFit(im, -T * .75, -T * .8, T * 1.5, T * 1.12); else { ctx.fillStyle = "#5b8a3a"; ctx.beginPath(); ctx.ellipse(0, 0, T * .5, T * .25, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    if (py.st === "home" || py.st === "done") {
      ctx.save(); ctx.fillStyle = "rgba(251,246,230,.95)"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30); ctx.textAlign = "center";
      for (let k = 0; k < 2; k++) { const ph = (E.time * .5 + k / 2) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI);
        ctx.font = `800 ${T * (.22 + ph * .16)}px Inter, system-ui, sans-serif`; const zx = (py.x + .35 + ph * .45) * T, zy = (py.y - .55 - ph * .6) * T; ctx.strokeText("z", zx, zy); ctx.fillText("z", zx, zy); }
      ctx.restore();
    }
  }
})();
