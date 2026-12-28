// ============================================================
//  PHANES, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD).
//  Built from Figma "Greece", pages "Phanes · Maze, version 2" (A to E) and "Phanes · Pieces". Not marked ready to build in
//  that file (its Start page: "New, for you to look at"); built from what is there.
//  Every Phanes rule below is the design's AI assumption, not reviewed by Kelly yet. They are all numbers and switches in
//  PHANES just below, or per map in levels.js, so they are easy to change.
//   - Dim for 35 s, then wings open for 15 s, round and round. In the dim you see a few squares round you (5, 4 or 3.5).
//     When the dim runs out the view slides to Phanes, he opens his wings, and the whole egg is lit for the 15 s.
//   - Wings open hatches every goat egg on the map; the kids stand and blink until you fetch them. Stand next to an egg for
//     2 s and its kid hatches and follows you. A kid counts like any goat.
//   - Cracked shells: pen 2 goats and the one nearest the pen breaks open; each 2 after that opens another. Every one is a
//     short cut, so no goat is ever cut off.
//   - The coil: a huge star-patterned snake that slides around the egg. It wraps a lane for 5, 6 or 7 s (per map), then slides
//     on for 6 s. Goats that touch it faint (3 s). It never eats anyone.
//   - The one stop: the first time you meet the coil.
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So the
//   coil shuts its lane to goats only: you walk straight through it, it never blocks, pushes or bounces you. Phanes never
//   blocks you either.
//  AI assumptions of this build (not in the design): what the dim looks like (places you have been stay a dim outline, as in
//  Athena's level); Phanes glows, so you also see 2 squares round him; he stands where he hatched; the coil slides 1.1 squares a
//  second within 8 squares of where it starts and never wraps a goat, an egg, a cracked shell, a shrine or the pen; a goat that
//  wakes from the coil can't faint from it again for 4 s; the cracked shells open nearest the pen first; you hatch an egg from
//  within 1.2 squares; a goat that faints from the coil drops out of your herd, as any fainted goat does; the pan of fried eggs
//  the goats smell (drawn in code); the wings-open scene takes 3 s.
// ============================================================
window.PHANES = {
  wingsScene: 3.0,                       // seconds the view stays on Phanes while he opens his wings
  glow: 2.0,                             // squares you can see round Phanes in the dim
  dimDark: 0.9, dimSeen: 0.72,           // how dark the dim is where you haven't been, and where you have (0 clear, 1 black)
  shell: { every: 2 },                   // goats in the pen for each cracked shell to break open
  egg: { near: 1.2, secs: 2 },           // stand this near an egg for this long and its kid hatches
  coil: { slide: 6, speed: 1.1, range: 8, touch: 0.8, faint: 3, immune: 4, meet: 1.6 }
};
window.GOD = (() => {
  let E = null, L = null, C = null;
  let phanes = null, coil = null, coilHome = null, eggs = [], shells = [], wallArt = [], pushPic = new Map();
  let seen = null, fog = null, lit = 0, scene = null, met = false, saidWings = false, saidNap = false, kidsBorn = 0, opened = 0;
  const N4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const wingsOn = () => E.phaseId === "wings";
  const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine";
  const ctr = i => ({ x: i % E.W + .5, y: ((i / E.W) | 0) + .5 });
  const tileOf = o => E.idx(o.x, o.y);
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula

  // which picture stands on each wall square, and on each pushable wall (it keeps its picture when it slides)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.dim.walls;
    wallArt = []; pushPic = new Map();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "x", src: A.x[pick(A.x.length, x, y)] };
      else if (c === "#") wallArt[i] = (y === 0 || y === H - 1 || x === 0 || x === W - 1) ? { kind: "edge", src: A.edge[0] } : { kind: "inside", src: A.inside[0] };
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
    }
  }
  function mapChanged() {   // a pushable wall slid: its picture goes with it
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
  }

  // ---------- the kids ----------
  function hatch(egg, follow) {
    if (egg.hatched) return;
    egg.hatched = true; egg.fx = 1;
    const kid = { x: egg.x, y: egg.y, fear: 0, st: "idle", t: 0, face: 1, grace: 1.5, stuck: 0, id: E.goats.length, kid: true, blink: !follow };
    E.goats.push(kid); kidsBorn++;
    E.puff(egg.x, egg.y - .2, 6, .8);
    if (follow) { kid.st = "follow"; E.flock.push(kid); E.pop(egg.x, egg.y, "kid!"); E.speak("hatch", phanes); E.say("A kid hatched and follows you. It counts like any goat."); }
  }

  // ---------- the coil ----------
  // It wraps the tile it lies on (that tile shuts to goats), then lets go and slides on. Never onto a goat, an egg, a cracked
  // shell, a shrine or the pen (walks() keeps it to paths and mud).
  const coilTileOK = i => (E.grid[i] === "floor" || E.grid[i] === "mud") && !eggs.some(e => e.i === i && !e.hatched) && !shells.some(s => s.i === i) && !E.push.has(i)
    && !E.goats.some(g => live(g) && E.dist(g, ctr(i)) < .75);
  function wrap() {
    const i = tileOf(coil); coil.st = "wrap"; coil.t = L.coil.hold; coil.i = i; coil.under = E.grid[i]; E.grid[i] = "coil";
    E.pop(coil.x, coil.y, "squeeze");
  }
  function letGo() {
    if (coil.i >= 0 && E.grid[coil.i] === "coil") E.grid[coil.i] = coil.under || "floor";
    coil.i = -1; coil.st = "slide"; coil.t = C.coil.slide; coil.px = -1; coil.py = -1; coil.tx = Math.floor(coil.x); coil.ty = Math.floor(coil.y);
    E.pickStep(coil, coilHome);
  }
  function stepCoil(dt) {
    if (!coil) return;
    const K = C.coil;
    if (coil.st === "rest") { if (coilTileOK(tileOf(coil))) wrap(); else letGo(); }
    if (coil.st === "wrap") { if ((coil.t -= dt) <= 0) letGo(); }
    else {
      coil.t -= dt;
      const lx = coil.x, arrived = E.stroll(coil, K.speed, dt, coilHome);
      if (Math.abs(coil.x - lx) > .0005) coil.face = Math.sign(coil.x - lx);
      if (arrived && coil.t <= 0 && coilTileOK(tileOf(coil))) wrap();
    }
    // goats that touch it faint (the design); it never eats anyone
    for (const g of E.goats) {
      if (!live(g) || g.st === "fainted" || (g.coilImm || 0) > 0 || E.dist(g, coil) > K.touch) continue;
      E.faint(g, K.faint, true); g.coilImm = K.faint + K.immune;
      if (E.dist(g, E.hero) < 8) E.say("A goat touched the coil and fainted. It wakes in a moment; go back for it.");
    }
  }

  return {
    letters: { D: "wall", e: "floor", E: "floor", M: "floor" },
    next: { href: "../amalthea-v2/", name: "Amalthea" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(20,14,60,.42)",
    phases: Lv => [
      { id: "dim", label: "Dim", secs: Lv.dim, bar: "#2b2a52", pill: "#1b1a3a", flash: "40,40,110" },
      { id: "wings", label: "Wings open", secs: Lv.wings, bar: "#8a6410", pill: "#5a400a", flash: "255,228,130" }
    ],
    parse(c, x, y) {
      if (c === "E") phanes = { x: x + .5, y: y + .5, face: -1 };
      if (c === "M") coil = { x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, face: 1, st: "wrap", t: 0, i: -1, under: "floor" };
    },
    init(e) {
      E = e; L = E.L; C = window.PHANES;
      const W = E.W, H = E.H;
      eggs = []; shells = []; scene = null; met = false; saidWings = false; saidNap = false; lit = 0; kidsBorn = 0; opened = 0;
      seen = new Uint8Array(W * H); if (fog) { fog.width = W * 4; fog.height = H * 4; }
      let pen = { x: 1, y: 2 };
      L.map.forEach((r, y) => [...r].forEach((c, x) => {
        const i = y * W + x;
        if (c === "e") eggs.push({ i, x: x + .5, y: y + .5, hatched: false, t: 0, fx: 0 });
        if (c === "D") shells.push({ i, x: x + .5, y: y + .5, open: false, fx: 0 });
        if (c === "P") pen = { x: x + .5, y: y + .5 };
      }));
      shells.sort((a, b) => E.dist(a, pen) - E.dist(b, pen));   // nearest the pen opens first (AI assumption)
      // the one stop's rule names this map's own seconds
      const rule = SPEECH.lines.rule; if (rule) rule.text = [rule.text[0], `Wait ${L.coil.hold} seconds and it slides on.`];
      pickWalls();
      // the coil rests (not wrapped) through the opening, so the goats can run past it; it wraps its lane when play starts
      if (coil) { coilHome = E.homeAround(coil, C.coil.range); coil.st = "rest"; coil.t = 0; coil.i = -1; }
    },
    // the coil's tile shuts to goats but not to you (Kelly: walk past monsters): it counts as a low fence that you don't hop
    kindOf: t => t === "coil" ? "fence" : t,
    pushMaybeOpen: i => E.grid[i] === "coil" || shells.some(s => s.i === i && !s.open),
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !eggs.some(e => e.i === i && !e.hatched),
    pushBodies: () => [phanes, coil].filter(Boolean).map(o => ({ x: o.x, y: o.y, r: .32 })),
    mapChanged,
    god: () => phanes,
    afterOpen() { if (coil && coil.st === "rest") { if (coilTileOK(tileOf(coil))) wrap(); else letGo(); } },

    // ---------- the halves: dim, then wings open (design page A, "The wings open cycle") ----------
    phaseEnd(id) {
      if (id === "dim" && phanes) { scene = { t: 0 }; if (!saidWings) { saidWings = true; E.speak("wings", phanes); } return true; }
      return false;
    },
    phaseStart(id) {
      if (id === "wings") {
        const n = eggs.filter(e => !e.hatched).length;
        for (const e of eggs) hatch(e, false);
        E.speak("light", null);
        E.say(n ? `Wings open! The whole egg is lit, and ${n} goat egg${n === 1 ? "" : "s"} hatched. Go and fetch the kids.` : "Wings open! The whole egg is lit.");
      } else {
        if (!saidNap) { saidNap = true; E.speak("nap", phanes); }
        E.say("The wings closed. It's dim again.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) {   // the dim ran out: the view slides to Phanes and he opens his wings
      const t0 = scene.t; scene.t += dt;
      if (t0 < 1.2 && scene.t >= 1.2) { E.popBig(phanes.x, phanes.y - .4, "Light!"); E.shake = .2; }
      if (scene.t >= C.wingsScene) { scene = null; E.nextPhase(); }
    },
    focus: () => scene && phanes ? phanes : null,
    barNow: () => scene ? "Wings open now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      const W = E.W, H = E.H, h = E.hero;
      lit += ((wingsOn() ? 1 : 0) - lit) * Math.min(1, dt / .25);
      // the dim: mark what the light round you touches
      const r = L.light;
      for (let y = Math.max(0, Math.floor(h.y - r)); y <= Math.min(H - 1, Math.ceil(h.y + r)); y++)
        for (let x = Math.max(0, Math.floor(h.x - r)); x <= Math.min(W - 1, Math.ceil(h.x + r)); x++)
          if (Math.hypot(x + .5 - h.x, y + .5 - h.y) <= r) seen[y * W + x] = 1;
      // cracked shells: one breaks open for every 2 goats in the pen
      const saved = E.goats.filter(g => g.st === "saved").length, want = Math.min(shells.length, Math.floor(saved / C.shell.every));
      while (opened < want) {
        const s = shells[opened++]; s.open = true; s.fx = 1.2; E.grid[s.i] = "floor";
        E.puff(s.x, s.y, 10, 1.4); E.popBig(s.x, s.y, "Crack!");
        E.say(`${saved} goats home: a cracked shell broke open. That's a short cut from now on.`);
      }
      for (const s of shells) s.fx = Math.max(0, s.fx - dt);
      // eggs: stand next to one for 2 s and a kid hatches and follows you
      for (const e of eggs) {
        e.fx = Math.max(0, e.fx - dt);
        if (e.hatched) continue;
        if (E.dist(h, e) <= C.egg.near) { e.t += dt; if (e.t >= C.egg.secs) hatch(e, true); }
        else e.t = Math.max(0, e.t - dt * 2);
      }
      // a kid that hatched by itself blinks where it stands until you fetch it (the engine picks it up when you walk up)
      stepCoil(dt);
      for (const g of E.goats) if ((g.coilImm || 0) > 0) g.coilImm -= dt;
      // near the far end
      if (h.x > W - 8) { let near = null, nd = 1e9; for (const g of E.goats) if (live(g)) { const d = E.dist(g, h); if (d < nd) { nd = d; near = g; } } if (near && nd < 6) E.speak("outside", near); }
    },
    goat(g) {
      if (g.blink && g.st !== "idle") g.blink = false;
      return false;
    },
    // the one stop: the first time you meet the coil (from 1.6 squares, design page E)
    meet() {
      if (met || !coil) return null;
      if (E.dist(coil, E.hero) >= C.coil.meet || !E.canHear(E.hero, coil)) return null;
      met = true; return { first: "squeeze", at: coil, rule: "rule" };
    },
    goatArt(g, key) {
      if (g.kid) return { faint: "kidFaint", scared: "kidScared", walk: "kidWalk", calm: "kidIdle" }[key];
      return null;
    },

    // ---------- the opening: a pan of fried eggs by Phanes (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? phanes : null,
      food: () => phanes ? { x: phanes.x + .8, y: phanes.y + .25 } : null,
      scent: "rgba(240,200,60,.6)",
      drawFood(f) {   // AI assumption: drawn in code until Kelly draws it. A black pan with two fried eggs.
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, r = T * .26;
        ctx.save(); ctx.lineWidth = Math.max(1.2, T / 30); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#2c2a2a"; ctx.beginPath(); ctx.roundRect(x + r * .8, y - r * .12, r * .9, r * .24, r * .1); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x, y, r, r * .62, 0, 0, 7); ctx.fill(); ctx.stroke();
        for (const [a, b] of [[-.38, -.05], [.36, .08]]) {
          ctx.fillStyle = "#fbf6e6"; ctx.beginPath(); ctx.ellipse(x + a * r, y + b * r, r * .36, r * .26, .3, 0, 7); ctx.fill();
          ctx.fillStyle = "#f2b81e"; ctx.beginPath(); ctx.arc(x + a * r + r * .04, y + b * r, r * .12, 0, 7); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }
    },
    endCard({ saved, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-faint.png",
        text: all ? (kidsBorn ? "The egg is open. Hello, daylight. Kids included." : "The egg is open. Hello, daylight.") : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Phanes: "A small bell on each" word; the coil: "One long word that slides" (design page D). AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "bell") {
        const f = [1047, 1175, 1319, 1568, 1319][n % 5]; o.type = "sine"; o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.1, t0 + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + .4); o.start(t0); o.stop(t0 + .42);
        return true;
      }
      if (kind === "slide") {
        o.type = "triangle"; o.frequency.setValueAtTime(330, t0); o.frequency.exponentialRampToValueAtTime(165, t0 + .7);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.08, t0 + .06); g.gain.exponentialRampToValueAtTime(.0001, t0 + .75); o.start(t0); o.stop(t0 + .77);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push;
      // the ground: the new floor pack, with round edges (terrain/floors.js, Dec 28); under the coil, the ground he lies on
      FLOORS.engine(E, { kind: (x, y) => { const i = y * W + x, raw = push.has(i) ? push.under(i) : E.grid[i]; return raw === "coil" ? coil.under : raw; } });
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, raw = push.has(i) ? push.under(i) : E.grid[i], k = raw === "coil" ? coil.under : raw, px = x * T, py = y * T, c = L.map[y][x];
        if (k !== "wall" || push.has(i)) continue;
        if (c === "D") { drawStand(A.walls.cracked, px, py, 1.0); continue; }
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] }, im = E.art(w.src);
        if (w.kind === "x") { E.shadow(px + T / 2, py + T * .88, T * .42); E.drawFit(im, px - T * .02, py - T * .04, T * 1.04, T * 1.04); }
        else if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#6b4fa8"; ctx.fillRect(px, py, T + .5, T + .5); }
      }
      // a shell that just broke: bits fly
      for (const s of shells) if (s.fx > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, s.fx); drawStand(A.walls.cracked, s.x * T - T / 2, s.y * T - T / 2 - (1.2 - s.fx) * T * .4, s.fx * .8); ctx.restore(); }
      // the pen, shrines (gold once used) and fences, then the pushable walls, each with its own picture
      drawKit();
      // goat eggs, wobbling more the longer you stand by them
      for (const e of eggs) {
        if (e.hatched) { if (e.fx > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, e.fx); E.drawFeet(E.art(A.eggHatch), e.x * T, (e.y + .3) * T, T * .72, false); ctx.restore(); } continue; }
        const k = e.t / C.egg.secs, wob = Math.sin(E.time * (6 + k * 18)) * (.04 + k * .14);
        E.shadow(e.x * T, (e.y + .3) * T, T * .2);
        ctx.save(); ctx.translate(e.x * T, (e.y + .3) * T); ctx.rotate(wob); E.drawFeet(E.art(A.egg), 0, 0, T * .6, false); ctx.restore();
        if (k > 0) { ctx.save(); ctx.strokeStyle = "#f2c230"; ctx.lineWidth = Math.max(2, T / 14); ctx.beginPath(); ctx.arc(e.x * T, e.y * T - T * .05, T * .42, -Math.PI / 2, -Math.PI / 2 + k * 6.283); ctx.stroke(); ctx.restore(); }
      }
    },
    drawables() {
      const out = [];
      if (phanes) out.push({ y: phanes.y, d: drawPhanes });
      if (coil) out.push({ y: coil.y - .02, d: drawCoil });
      // kids that hatched by themselves blink (a little star over each)
      for (const g of E.goats) if (g.kid && g.blink && g.st === "idle") out.push({ y: g.y + .01, d: () => { const T = E.T, a = .5 + .5 * Math.sin(E.time * 7 + g.id); E.ctx.save(); E.ctx.globalAlpha = a; star(g.x * T + T * .28, (g.y - .55) * T, T * .1); E.ctx.restore(); } });
      return out;
    },
    drawOver() { if (E.state !== "open") drawFog(); },
    // the test autopilot only (forkbot2): lead every goat you have home before fetching the next, so the autopilot doesn't hop
    // the Easy map's fence back and forth with one goat (without this it saves 2 of 8 there; a player just walks round)
    bot: { goal: () => { const g = E.grid; return i => g[i] === "pen" || g[i] === "shrine"; } },
    peek: () => ({ phanes: phanes && { x: phanes.x, y: phanes.y }, coil: coil && { x: coil.x, y: coil.y, st: coil.st, t: coil.t, i: coil.i }, lit, scene: scene && { ...scene }, met,
      eggs: eggs.map(e => ({ i: e.i, hatched: e.hatched, t: e.t })), shells: shells.map(s => ({ i: s.i, open: s.open })), kidsBorn, opened,
      seen: seen ? seen.reduce((a, b) => a + b, 0) : 0, pushPic: [...pushPic], actors: { phanes, coil } })
  };

  // ---------- drawing helpers ----------
  function drawStand(src, px, py, k) { const T = E.T, s = T * k; E.drawFit(E.art(src), px + (T - s) / 2, py + (T - s) / 2, s, s); }
  function star(x, y, r) { const ctx = E.ctx; ctx.fillStyle = "#ffe27a"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1.2; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
  function drawKit() {
    const { ctx, T, W, H } = E, A = E.assets, used = E.usedShrines;
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === "P") { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
    if (x1 >= 0) E.drawFit(E.art(A.pen), x0 * T, y0 * T, (x1 - x0 + 1) * T, (y1 - y0 + 1) * T);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, k = E.grid[i], px = x * T, py = y * T;
      if (k === "shrine") {
        if (used.has(i)) { ctx.save(); for (const [r, a] of [[.62, .25], [.48, .45], [.34, .7]]) { ctx.fillStyle = `rgba(255,214,70,${a})`; ctx.beginPath(); ctx.arc(px + T / 2, py + T * .55, T * r, 0, 7); ctx.fill(); } ctx.restore(); }
        drawStand(A.shrine, px, py, .9);
      }
      if (k === "fence") drawStand(A.fence, px, py, .86);
    }
    const pics = A.walls.push, real = ctx;
    const pctx = {   // hands the engine's push-wall drawing each wall's own picture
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
  function drawPhanes() {   // the design's sketch until Kelly draws him: standing in the shell, wings folded, wings spread
    const ctx = E.ctx, T = E.T, x = phanes.x * T, foot = (phanes.y + .38) * T, spread = scene ? Math.min(1, scene.t / 1.2) : lit;
    const glow = .35 + .65 * spread;
    ctx.save(); const gl = ctx.createRadialGradient(x, foot - T * .7, T * .1, x, foot - T * .7, T * (1.2 + spread)); if (gl && gl.addColorStop) { gl.addColorStop(0, `rgba(255,226,120,${.55 * glow})`); gl.addColorStop(1, "rgba(255,226,120,0)"); ctx.fillStyle = gl; } ctx.beginPath(); ctx.arc(x, foot - T * .7, T * (1.2 + spread), 0, 7); ctx.fill(); ctx.restore();
    E.shadow(x, foot - T * .04, T * .36);
    const bob = Math.sin(E.time * 2) * T * .03;
    E.drawFeet(E.sprite("phanes"), x, foot - bob, T * (1.5 + .15 * spread), phanes.face < 0);
  }
  function drawCoil() {   // the design's sketch until Kelly draws it: sliding, squeezing, letting go
    const ctx = E.ctx, T = E.T, x = coil.x * T, y = coil.y * T;
    if (coil.st === "wrap") {   // the coil's loops round the lane it shuts
      const k = Math.max(0, Math.min(1, (L.coil.hold - coil.t) / .4));
      ctx.save(); ctx.strokeStyle = "rgba(59,47,122,.85)"; ctx.lineWidth = Math.max(3, T / 9);
      for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.ellipse(x, y + T * (.05 + j * .16), T * .46 * k, T * .16 * k, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = "#ffe27a"; for (let j = 0; j < 5; j++) { const a = j * 1.26 + E.time; ctx.beginPath(); ctx.arc(x + Math.cos(a) * T * .42 * k, y + T * .1 + Math.sin(a) * T * .14 * k, T * .035, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    E.shadow(x, y + T * .36, T * .4);
    const sq = coil.st === "wrap" ? 1 + Math.sin(E.time * 3) * .04 : 1, bob = coil.st === "slide" ? Math.sin(E.time * 8) * T * .03 : 0;
    E.drawFeet(E.sprite("coil"), x, y + T * .38 + bob, T * .95 * sq, coil.face < 0);
  }
  function drawFog() {
    const W = E.W, H = E.H, T = E.T, h = E.hero, S = 4, ctx = E.ctx;
    if (!fog) { fog = document.createElement("canvas"); fog.width = W * S; fog.height = H * S; }
    if (fog.width !== W * S || fog.height !== H * S) { fog.width = W * S; fog.height = H * S; }
    const fx = fog.getContext("2d"); if (!fx) return;
    fx.globalCompositeOperation = "source-over"; fx.clearRect(0, 0, W * S, H * S);
    for (let i = 0; i < W * H; i++) { const a = (seen[i] ? C.dimSeen : C.dimDark) * (1 - lit); if (a < .01) continue; fx.fillStyle = `rgba(14,12,40,${a.toFixed(3)})`; fx.fillRect((i % W) * S, ((i / W) | 0) * S, S, S); }
    fx.globalCompositeOperation = "destination-out";
    const hole = (x, y, r) => { const R = r * S, g = fx.createRadialGradient(x * S, y * S, R * .5, x * S, y * S, R * 1.05); if (!g || !g.addColorStop) return; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); fx.fillStyle = g; fx.beginPath(); fx.arc(x * S, y * S, R * 1.05, 0, 7); fx.fill(); };
    hole(h.x, h.y, L.light);
    if (phanes) hole(phanes.x, phanes.y - .4, scene ? 2.4 : C.glow);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(fog, 0, 0, W * T, H * T); ctx.restore();
  }
})();
