// ============================================================
//  PSYCHE, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Psyche is
//  she/her (the mortal princess who became goddess of the soul); the golden sheep are the trouble.
//  Built from Figma "Greece", pages "Psyche · Maze, version 2" (A to E) and "Psyche · Pieces".
//  Psyche is one of the newer Greek gods: Kelly hasn't said anything about her yet, so every rule below is the design's
//  (AI assumption, not said yes to yet) unless it says Kelly. Kelly's rules that hold here as in every version 2 level:
//   - "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." (Dec 28): the
//     golden sheep never block, push or bounce the shepherd (a charge goes straight through you; the design: "It doesn't hurt
//     you"); only goats are knocked over. Psyche never blocks anyone either;
//   - shrines poof goats into the pen, a long herd drops goats, speech word by word, the one stop, the view looking down.
//  The design's rules (AI assumptions):
//   - the clock: 35 s of dark, then 15 s of lamp lit, round and round; when the dark runs out the view slides to Psyche,
//     wherever you are, so you see her lift her lamp (the clock and the goats wait);
//   - in the dark you see about 2 squares, and the herd sticks to you: they pile up right behind you and nobody drops off;
//   - lamp lit: the whole maze shows, and every goat outside the pen sees you and scatters 3 to 5 squares;
//   - tap with your other thumb to light your own lamp: it stays lit 3 s and you see 8 squares (7 on Hard), and the goats
//     near you back away; you carry the lamp from the start and it never runs out;
//   - golden sheep stand in sunny lanes and charge anything that comes within 3 squares; a charge makes your goats faint
//     (the ring round a sheep, 1.6 squares); a sheep that runs into the shade grazes and ignores you;
//   - every so often (25, 30, 35 s) Psyche sends ants: for 10 seconds a line of them marches the right way to the pen;
//   - the one stop: the first time you meet a golden sheep.
//  AI assumptions of this build (not in the design), all in RULES just below: a sheep charges only once you've met one (the
//  one stop); a charge runs to one square past where its target stood, at 5.5 squares a second, for at most 2.4 s, then the sheep rests 1.6 s
//  where it stopped; a sheep in the shade grazes for good; "nobody drops off" means a goat drops off only past 8 squares in
//  the dark (a goat stuck behind a fence still lets go), and the herd walks 0.45 squares apart; "near you" for the lamp is
//  2 squares, and those goats back away 2 to 3 squares; your lamp can't be lit again while it burns, and does nothing while
//  the whole maze is lit; the dark is drawn over everything (goats too), with the lamp shrines glowing a little; the ants
//  show the next 18 squares of the way from where you are, over the dark; Psyche strolls 3 squares round where she stands
//  and stops to hold her lamp up while it's lit; the grain in the opening is drawn in code; Space or L lights the lamp on a
//  keyboard, and a mouse click lights it too.
// ============================================================
window.GOD = (() => {
  // ---------- Psyche's numbers: easy to change. Seconds and squares. ----------
  const RULES = {
    scene: 3.0,          // the lamp-lit scene: the view rests on Psyche as she lifts her lamp (AI assumption)
    darkTrail: 8,        // in the dark a goat drops off only this far behind you (AI assumption: "nobody drops off")
    darkGap: 0.45,       // in the dark the herd piles up this close behind you (AI assumption: "right behind you")
    litScatterSecs: 3,   // how long a goat runs when lamp lit scatters it (AI assumption)
    backAway: 2,         // your own lamp: goats this near you back away (AI assumption)
    backTo: [2, 3],      // ... this many squares (AI assumption)
    chargeSpeed: 5.5,    // a golden sheep's charge, squares a second (AI assumption)
    chargeMax: 2.4,      // a charge lasts at most this long (AI assumption)
    overrun: 1,          // a charge runs this many squares past where its target stood (AI assumption)
    rest: 1.6,           // after a charge the sheep rests this long where it stopped (AI assumption)
    faint: 3.0,          // a charged goat lies fainted this long (the engine's usual faint)
    antsFor: 10,         // a line of ants marches this long (design)
    antLen: 18,          // the ants show this many squares of the way (AI assumption)
    antsAgain: 0.4,      // how often the ants look again for the way from where you are (AI assumption)
    psycheRange: 3,      // Psyche strolls this far round where she stands (AI assumption)
    psycheSpeed: 0.8,
    shrineGlow: 0.85     // the lamp shrines glow this far in the dark (AI assumption)
  };
  let E = null, L = null, psyche = null, sheep = [], shades = new Set(), wallArt = [], pushPic = new Map(), shrines = [];
  let penField = [], scene = null, met = false, lampT = 0, antsT = 0, antsNext = 0, antPath = [], antPathT = 0, fogK = 0, holeR = 2, fog = null;
  let tune0 = null, wired = false;
  const dark = () => E.phaseId === "dark";
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine" && g.st !== "penned";
  const outside = g => live(g) && E.grid[E.idx(g.x, g.y)] !== "pen";
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // which of Kelly's pictures (and the design's stand-ins) stands on each wall square (design page A)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.dark.walls;
    wallArt = []; pushPic = new Map(); shades = new Set(); shrines = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "column", src: A.columns[pick(A.columns.length, x, y)] };
      else if (c === "#") { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] }; }
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "T") shades.add(i);
      else if (c === "S") shrines.push({ x: x + .5, y: y + .5 });
    }
  }
  // how far each square is from the pen, walking as a goat (for the ants)
  function makePenField() {
    const W = E.W, H = E.H, d = new Array(W * H).fill(1e9), q = [];
    for (let i = 0; i < W * H; i++) if (E.grid[i] === "pen") { d[i] = 0; q.push(i); }
    for (let k = 0; k < q.length; k++) {
      const c = q[k], cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of N4) { const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || E.goatBlocks(E.grid[n]) || (E.push && E.push.has(n)) || d[n] <= d[c] + 1) continue; d[n] = d[c] + 1; q.push(n); }
    }
    penField = d;
  }
  // a slide keeps its picture when it moves (the engine moves one at a time)
  function mapChanged() {
    makePenField();
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
    for (const s of sheep) if (s.st === "charge") s.field = E.distField(s.tgt);
  }
  function leaveFlock(g) { const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1); }
  function sendOff(g, spot, secs) { if (!spot) return; leaveFlock(g); g.st = "scatter"; g.spot = { x: spot.x + (spot.x % 1 ? 0 : .5), y: spot.y + (spot.y % 1 ? 0 : .5) }; g.t = secs; g.fear = Math.min(g.fear, 60); }

  // ---------- your own lamp (design: "Tap to light the lamp. It stays lit for 3 seconds and you see 8 tiles.") ----------
  function lightLamp() {
    if (!E || E.state !== "play" || window.levelPaused || (window.GAME && window.GAME.pauseCard) || scene) return false;
    if (!dark() || lampT > 0) return false;
    lampT = L.lamp.secs; E.speak("peek", psyche);
    const hero = E.hero; let n = 0;
    for (const g of E.goats) {
      if (!outside(g) || g.st === "fainted" || E.dist(g, hero) > RULES.backAway) continue;
      const s = E.spotNear(g, RULES.backTo[0], RULES.backTo[1], { x: hero.x, y: hero.y, r: RULES.backAway - .4 });
      if (s) { sendOff(g, s, 1.6); n++; E.pop(g.x, g.y, "eek"); }
    }
    E.say(n ? `Your lamp is lit for ${L.lamp.secs} seconds. ${n} goat${n === 1 ? "" : "s"} backed away from the light.` : `Your lamp is lit for ${L.lamp.secs} seconds.`);
    return true;
  }
  // the tap with your other thumb, the keyboard, and the app's hooks (no engine change: wired here once, after the engine loads)
  function wire() {
    if (wired || !window.GNG) return; wired = true;
    const G = window.GNG, tap0 = G.tap;
    G.tap = function () { const was = G.state, stopped = window.GAME && window.GAME.pauseCard; tap0.call(G); if (was === "play" && !stopped) lightLamp(); };
    G.lamp = () => lightLamp();
    addEventListener("message", e => { const d = e && e.data; if (d && typeof d === "object" && d.type === "gng-lamp") lightLamp(); });
    addEventListener("keydown", e => { const k = e.key; if (e.repeat || !(k === " " || k === "l" || k === "L")) return; lightLamp(); });
    // the controls line under the maze (the engine writes it for every level): add how to light the lamp
    const note = document.getElementById("controlsNote");
    const addLamp = () => { const t = note.textContent || ""; if (t && !/lamp/.test(t)) note.textContent = t + (/thumb/i.test(t) ? " Tap the right half to light your lamp." : " Space or L lights your lamp."); };
    if (note && typeof MutationObserver === "function" && note.nodeType === 1) { addLamp(); new MutationObserver(addLamp).observe(note, { childList: true, characterData: true, subtree: true }); }
    const cv = document.getElementById("game"); if (!cv || !cv.addEventListener) return;
    let before = null;
    const stickKey = () => { const s = window.GAME && window.GAME.stick; return s ? s.x + "," + s.y : ""; };
    cv.addEventListener("pointerdown", () => { before = stickKey(); }, true);
    cv.addEventListener("pointerdown", e => {   // a touch that didn't start the thumb stick (the right half), or a mouse click
      if (E.state !== "play") return;
      const now = stickKey(); if (e.pointerType !== "mouse" && now && now !== before) return;
      lightLamp();
    });
  }

  return {
    letters: { T: "shade", E: "floor", M: "floor" },
    pushPlain: "",
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(30,20,8,.45)",
    rules: RULES,
    phases: Lv => [
      { id: "dark", label: "Dark", secs: Lv.dark, bar: "#2a2030", pill: "#17111c", flash: "10,8,20" },
      { id: "lit", label: "Lamp lit", secs: Lv.lit, bar: "#8a5a12", pill: "#5c3a08", flash: "255,214,120" }
    ],
    parse(c, x, y) {
      if (!x && !y) { psyche = null; sheep = []; }   // a new map: forget the last one's actors
      if (c === "E") psyche = { x: x + .5, y: y + .5, x0: x + .5, y0: y + .5, tx: x, ty: y, px: -1, py: -1, face: 1, up: 0 };
      if (c === "M") sheep.push({ x: x + .5, y: y + .5, x0: x + .5, y0: y + .5, st: "sun", t: 0, face: -1, tgt: null, field: null });
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; lampT = 0; antsT = 0; antsNext = L.ants; antPath = []; antPathT = 0; fogK = 0; holeR = L.see;
      if (!tune0) tune0 = { loseTrail: E.TUNE.loseTrail, followGap: E.TUNE.followGap };
      E.TUNE.loseTrail = tune0.loseTrail; E.TUNE.followGap = tune0.followGap;
      for (const s of sheep) { s.x = s.x0; s.y = s.y0; s.st = "sun"; s.t = 0; s.tgt = null; s.field = null; }
      pickWalls(); makePenField();
      if (psyche) { psyche.x = psyche.x0; psyche.y = psyche.y0; psyche.tx = psyche.x0 - .5; psyche.ty = psyche.y0 - .5; psyche.px = psyche.py = -1; psyche.home = E.homeAround(psyche, RULES.psycheRange); E.pickStep(psyche, psyche.home); psyche.up = 0; }
      wire();
    },
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !sheep.some(s => E.idx(s.x, s.y) === i),
    pushBodies: () => sheep.map(s => ({ x: s.x, y: s.y, r: .3 })),
    mapChanged,
    god: () => psyche,
    afterOpen() { if (psyche) { psyche.x = psyche.x0; psyche.y = psyche.y0; } },

    // ---------- the halves: dark, then lamp lit (design page A, "The lamp lit cycle") ----------
    phaseEnd(id) {
      if (id === "dark" && psyche) { scene = { t: 0 }; lampT = 0; E.speak("know", psyche); return true; }   // the view slides to Psyche
      return false;
    },
    phaseStart(id) {
      if (id === "lit") {
        E.speak("light", null);
        let n = 0;   // the herd sees you, and scatters 3 to 5 squares away
        for (const g of E.goats) if (outside(g) && g.st !== "fainted") { sendOff(g, E.scatterSpot(g), RULES.litScatterSecs); n++; }
        E.TUNE.loseTrail = tune0.loseTrail; E.TUNE.followGap = tune0.followGap;
        E.say(`Psyche lifts her lamp: the whole hall shows${n ? ", and your goats scatter" : ""}. Look at the way home while you can.`);
      } else { E.speak("sorry", psyche); E.say("Psyche lowers her lamp. Call the herd back together in the dark."); }
    },
    scene: () => !!scene,
    stepScene(dt) { scene.t += dt; if (psyche) psyche.up = Math.min(1, scene.t / 1.2); if (scene.t > RULES.scene) { scene = null; E.nextPhase(); } },
    focus: () => scene && psyche ? psyche : null,
    barNow: () => scene ? "Lamp lit now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      const hero = E.hero, W = E.W;
      // in the dark the herd sticks to you (design: "nobody drops off"); lamp lit, a long herd drops goats again (Kelly)
      E.TUNE.loseTrail = dark() ? RULES.darkTrail : tune0.loseTrail;
      E.TUNE.followGap = dark() ? RULES.darkGap : tune0.followGap;
      lampT = Math.max(0, lampT - dt);
      if (psyche) {   // Psyche tiptoes round where she stands; lamp lit, she holds her lamp up
        if (dark()) { psyche.up = Math.max(0, psyche.up - dt * 2); const ox = psyche.x; E.stroll(psyche, RULES.psycheSpeed, dt, psyche.home); if (Math.abs(psyche.x - ox) > .001) psyche.face = Math.sign(psyche.x - ox); }
        else psyche.up = Math.min(1, psyche.up + dt * 2);
      }
      // the ants: every so often Psyche sends a line of them, marching the way to the pen from where you are
      if (antsT > 0) { antsT = Math.max(0, antsT - dt); if ((antPathT -= dt) <= 0) { antPathT = RULES.antsAgain; antPath = wayHome(); } if (!antsT) antPath = []; }
      else if ((antsNext -= dt) <= 0) {
        antsNext = L.ants; antsT = RULES.antsFor; antPathT = 0; E.pop(hero.x, hero.y, "ants!");
        E.say(`Psyche sends ants: for ${RULES.antsFor} seconds they march the way to the pen.`);
      }
      // near the far end, in the dark
      if (dark() && hero.x > W - 8) E.speak("feet", E.flock[0] || hero);
      // the golden sheep
      for (const s of sheep) stepSheep(s, dt);
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // The golden sheep and Psyche never block, push or bounce the shepherd; nothing here moves you.
    },
    // the one stop: the first time you meet a golden sheep (its sight plus 1 square of you with no wall between, or its sight
    // of a goat following you; Persephone version 2's rule)
    meet() {
      if (met) return null;
      for (const s of sheep) {
        if (s.st === "graze") continue;
        const r = L.sheep.sees;
        if ((E.dist(s, E.hero) < r + 1 && E.canHear(E.hero, s)) || E.flock.some(g => E.dist(g, s) < r && E.canHear(g, s))) { met = true; return { first: "mine", at: s, rule: "rule" }; }
      }
      return null;
    },

    // ---------- the opening: grain by Psyche (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? psyche : null,
      food: () => psyche ? { x: psyche.x0 + .8, y: psyche.y0 + .25 } : null,
      scent: "rgba(226,176,64,.75)",
      drawFood(f, t) {   // a little heap of grain (AI assumption: drawn in code)
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T;
        ctx.save(); ctx.lineWidth = Math.max(1, T / 40); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#d9a441"; ctx.beginPath(); ctx.ellipse(x, y + T * .1, T * .3, T * .16, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f2c86a";
        for (let k = 0; k < 9; k++) { const a = k * 2.4, r = T * (.06 + (k % 3) * .06); ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r, y + T * .04 + Math.sin(a) * r * .5 - (k % 2) * T * .03, T * .04, T * .025, a, 0, 7); ctx.fill(); }
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-faint.png",
        text: all ? "Nobody looked. Everybody looked." : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Psyche: "Curious, and a bit guilty. A wing flutter on each word." The golden sheep: "Low, then louder on the last word."
    // (design page D). AI assumption: the notes (the sheep grows louder word by word).
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "flutter") {
        const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 34; lg.gain.value = .05; lfo.connect(lg); lg.connect(g.gain); lfo.start(t0); lfo.stop(t0 + .2);
        o.type = "triangle"; o.frequency.setValueAtTime([880, 988, 1047, 932][n % 4], t0); o.frequency.linearRampToValueAtTime(760, t0 + .18);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.06, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + .19); o.start(t0); o.stop(t0 + .2);
        return true;
      }
      if (kind === "lowbaa") {
        const v = Math.min(.16, .05 + n * .03);
        o.type = "sawtooth"; o.frequency.setValueAtTime(130, t0); o.frequency.linearRampToValueAtTime(104, t0 + .3);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .04); g.gain.exponentialRampToValueAtTime(.0001, t0 + .34); o.start(t0); o.stop(t0 + .35);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floors = [].concat(A.floor), mud = E.art(A.mud), shadeIm = E.art(A.shade);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        const floor = k === "mud" && mud ? mud : E.art(floors[E.tileHash(x, y) % floors.length]);
        if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = "#b8a27a"; ctx.fillRect(px, py, T + .5, T + .5); }
        if (k === "shade") { if (shadeIm) ctx.drawImage(shadeIm, px, py, T + .5, T + .5); else { ctx.fillStyle = "rgba(30,60,30,.35)"; ctx.fillRect(px, py, T + .5, T + .5); } continue; }
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#3f5a2a"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      drawKit();
      // the ring round each golden sheep (design: "Ring around the golden sheep, 1.6 squares"); gold while it charges
      for (const s of sheep) {
        if (s.st === "graze") continue;
        ctx.save(); const hot = s.st === "charge";
        ctx.fillStyle = hot ? "rgba(242,194,48,.22)" : "rgba(163,33,74,.07)"; ctx.strokeStyle = hot ? "rgba(214,150,20,.95)" : "rgba(163,33,74,.65)";
        ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = -E.time * T * (hot ? 1 : .25);
        ctx.beginPath(); ctx.arc(s.x * T, s.y * T, L.sheep.ring * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    },
    drawables() {
      const out = [];
      if (psyche) out.push({ y: psyche.y + .02, d: drawPsyche });
      for (const s of sheep) out.push({ y: s.y + .01, d: () => drawSheep(s) });
      return out;
    },
    drawOver() { drawDark(); drawAnts(); },
    peek: () => ({ psyche: psyche && { x: psyche.x, y: psyche.y, up: psyche.up }, scene: scene && { ...scene }, dark: E && dark(), met, lampT, fogK, holeR,
      antsT, antsNext, antPath: antPath.length, sheep: sheep.map(s => ({ x: s.x, y: s.y, st: s.st })), trail: E && { lose: E.TUNE.loseTrail, gap: E.TUNE.followGap },
      states: E ? E.goats.map(g => g.st) : [], pushPic: [...pushPic], actors: { psyche, sheep } }),
    // the test autopilot (forkbot2): nothing extra to do first
    bot: null
  };

  // ---------- a golden sheep: stands in a sunny lane, charges anything that comes within 3 squares, calms in the shade ----------
  function stepSheep(s, dt) {
    const T0 = E.TUNE;
    if (s.st === "graze") return;
    if (s.st === "rest") { if ((s.t -= dt) <= 0) s.st = "sun"; return; }
    if (s.st === "sun") {
      if (!met) return;   // AI assumption: they charge only once you've met one
      const r = L.sheep.sees; let best = null, bd = r;
      const cand = [E.hero, ...E.goats.filter(g => outside(g) && g.st !== "fainted")];
      for (const o of cand) { const d = E.dist(o, s); if (d < bd && E.canHear(o, s)) { bd = d; best = o; } }
      if (!best) return;
      // it runs RULES.overrun squares past where its target stood, the way it was going, where the path goes on (so standing just
      // in front of the shade leads it in)
      let tx = Math.floor(best.x), ty = Math.floor(best.y); const ax = best.x - s.x, ay = best.y - s.y, sx = Math.abs(ax) >= Math.abs(ay) ? Math.sign(ax) : 0, sy = sx ? 0 : Math.sign(ay);
      for (let k = 0; k < RULES.overrun; k++) { const t = E.tileAt(tx + sx + .5, ty + sy + .5); if (E.goatBlocks(t) || t === "pen" || t === "shrine") break; tx += sx; ty += sy; }
      s.st = "charge"; s.t = RULES.chargeMax; s.tgt = { x: tx + .5, y: ty + .5 }; s.field = E.distField(s.tgt);
      E.pop(s.x, s.y, "BAAA!"); E.shake = Math.max(E.shake, .12);
      return;
    }
    // charging: straight at where its target stood, knocking over every goat in its ring; it goes right through you
    const tg = E.downhill(s, s.field, s.tgt), dx = tg.x - s.x, dy = tg.y - s.y, d = Math.hypot(dx, dy);
    if (d > .01) { const mv = Math.min(d, RULES.chargeSpeed * dt * E.groundPace(s)); s.x += dx / d * mv; s.y += dy / d * mv; if (Math.abs(dx) > .05) s.face = Math.sign(dx); }
    if (Math.random() < dt * 10) E.puff(s.x - s.face * .3, s.y + .3, 2, .5);
    for (const g of E.goats) if (outside(g) && g.st !== "fainted" && E.dist(g, s) < L.sheep.ring) { E.faint(g, RULES.faint); E.lastCause = "sheep"; }
    if (shades.has(E.idx(s.x, s.y))) {   // led into the shade: it grazes and ignores you
      s.st = "graze"; s.x = Math.floor(s.x) + .5; s.y = Math.floor(s.y) + .5; E.pop(s.x, s.y, "munch");
      E.say("The golden sheep ran into the shade. It grazes now and ignores you."); return;
    }
    if ((s.t -= dt) <= 0 || (E.dist(s, s.tgt) < .08)) { s.st = "rest"; s.t = RULES.rest; }
  }
  // the way to the pen from where you are, square by square (for the ants)
  function wayHome() {
    const W = E.W, pts = []; let c = E.idx(E.hero.x, E.hero.y);
    if (!(penField[c] < 1e8)) return pts;
    for (let k = 0; k < RULES.antLen && penField[c] > 0; k++) {
      const cx = c % W, cy = (c / W) | 0; let nb = -1;
      for (const [dx, dy] of N4) { const n = (cy + dy) * W + cx + dx; if (penField[n] < penField[c] && (nb < 0 || penField[n] < penField[nb])) nb = n; }
      if (nb < 0) break; pts.push({ x: nb % W + .5, y: ((nb / W) | 0) + .5 }); c = nb;
    }
    return pts;
  }

  // the dark: drawn over everything, with a small ring round you left open (your lamp makes it big), and the lamp shrines
  // glowing a little. Lamp lit, it lifts; it eases in and out over about half a second.
  function fogTarget() {
    if (E.state !== "play" && E.state !== "won" && E.state !== "lost") return 0;
    if (scene) return 1 - Math.min(1, scene.t / 1.2);
    return dark() ? 1 : 0;
  }
  function drawDark() {
    const { ctx, T, W, H } = E, want = fogTarget();
    const dt = Math.max(0, Math.min(.1, E.time - (drawDark.last ?? E.time))); drawDark.last = E.time;
    fogK += Math.max(-dt * 2.5, Math.min(dt * 2.5, want - fogK));
    const r = lampT > 0 ? L.lamp.see : L.see; holeR += Math.max(-dt * 14, Math.min(dt * 14, r - holeR));
    if (fogK < .01) return;
    const S = 12;
    if (!fog) fog = document.createElement("canvas");
    if (fog.width !== W * S || fog.height !== H * S) { fog.width = W * S; fog.height = H * S; }
    const fx = fog.getContext && fog.getContext("2d"); if (!fx || !fx.createRadialGradient) return;
    fx.globalCompositeOperation = "source-over"; fx.clearRect(0, 0, fog.width, fog.height);
    fx.fillStyle = `rgba(10,7,16,${(.94 * fogK).toFixed(3)})`; fx.fillRect(0, 0, fog.width, fog.height);
    fx.globalCompositeOperation = "destination-out";
    const hole = (x, y, rr, a) => { const gl = fx.createRadialGradient(x * S, y * S, rr * S * .55, x * S, y * S, rr * S); if (!gl) return;
      gl.addColorStop(0, `rgba(0,0,0,${a})`); gl.addColorStop(1, "rgba(0,0,0,0)"); fx.fillStyle = gl; fx.beginPath(); fx.arc(x * S, y * S, rr * S, 0, 7); fx.fill(); };
    hole(E.hero.x, E.hero.y, holeR + .4, 1);
    for (const s of shrines) hole(s.x, s.y, RULES.shrineGlow, .6);
    fx.globalCompositeOperation = "source-over";
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(fog, 0, 0, W * T, H * T);
    // your lamp's warm light, and how long it has left
    if (lampT > 0) {
      const x = E.hero.x * T, y = E.hero.y * T, gl = ctx.createRadialGradient && ctx.createRadialGradient(x, y, T * .2, x, y, holeR * T);
      if (gl) { gl.addColorStop(0, "rgba(255,200,90,.22)"); gl.addColorStop(1, "rgba(255,200,90,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, holeR * T, 0, 7); ctx.fill(); }
      ctx.strokeStyle = "rgba(255,206,96,.9)"; ctx.lineWidth = Math.max(2, T / 14); ctx.setLineDash([T * .12, T * .1]);
      ctx.beginPath(); ctx.arc(x, y, T * .7, -Math.PI / 2, -Math.PI / 2 + 6.283 * lampT / L.lamp.secs); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }
  function drawAnts() {   // the line of ants: the design's sketch, small, marching along the way home (over the dark)
    if (!antPath.length || E.state !== "play") return;
    const { ctx, T } = E, im = E.art(E.assets.ants), fade = Math.min(1, antsT / 1.2);
    const pts = [{ x: E.hero.x, y: E.hero.y }, ...antPath], seg = [0];
    for (let k = 1; k < pts.length; k++) seg.push(seg[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y));
    const len = seg[seg.length - 1], gap = .75, off = (E.time * 1.1) % gap;
    ctx.save(); ctx.globalAlpha = .95 * fade;
    for (let u = .6 + off; u < len; u += gap) {
      let k = 1; while (k < seg.length - 1 && seg[k] < u) k++;
      const a = pts[k - 1], b = pts[k], f = (u - seg[k - 1]) / ((seg[k] - seg[k - 1]) || 1), x = (a.x + (b.x - a.x) * f) * T, y = (a.y + (b.y - a.y) * f) * T;
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillStyle = "rgba(255,236,170,.32)"; ctx.beginPath(); ctx.ellipse(0, 0, T * .3, T * .2, 0, 0, 7); ctx.fill();   // a soft glow, so they show in the dark
      if (im) { ctx.drawImage(im, -T * .28, -T * .21, T * .56, T * .42); }
      else { ctx.fillStyle = "#1d1b18"; for (const dx of [-.12, 0, .12]) { ctx.beginPath(); ctx.arc(dx * T, 0, T * .05, 0, 7); ctx.fill(); } }
      ctx.restore();
    }
    ctx.restore();
  }
  function drawKit() {   // the pen, the lamp shrines, the ribbon reeds and the three kinds of slide (each keeps its own picture)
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
    const pctx = {   // hands the engine's push-wall drawing each wall's own picture (as Hera's level does)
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
  function drawPsyche() {   // the design's sketch, until she is drawn; tiptoes in the dark, and lifts her lamp when it's lit
    const { ctx, T } = E, x = psyche.x * T, y = psyche.y * T, im = E.art(ASSETS.sprites.psyche.frames[0]), bob = Math.abs(Math.sin(E.time * 5)) * T * .04 * (1 - psyche.up);
    E.shadow(x, y + T * .32, T * .36);
    ctx.save(); if (psyche.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    if (im) E.drawFit(im, x - T * .75, y - T * .95 - bob, T * 1.5, T * 1.3); else { ctx.fillStyle = "#dcefd2"; ctx.beginPath(); ctx.arc(x, y - T * .3, T * .4, 0, 7); ctx.fill(); }
    ctx.restore();
    if (psyche.up > .01) {   // her lamp, held up (the design's lamp sketch), with its glow
      const lx = x + T * .2, ly = y - T * (.9 + .5 * psyche.up), lamp = E.art(E.assets.lamp);
      const gl = ctx.createRadialGradient && ctx.createRadialGradient(lx, ly, T * .1, lx, ly, T * 1.4 * psyche.up);
      if (gl) { gl.addColorStop(0, `rgba(255,214,110,${.55 * psyche.up})`); gl.addColorStop(1, "rgba(255,214,110,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(lx, ly, T * 1.4 * psyche.up, 0, 7); ctx.fill(); }
      if (lamp) E.drawFit(lamp, lx - T * .32, ly - T * .26, T * .64, T * .48);
    }
  }
  function drawSheep(s) {   // the design's sketch, until it is drawn: shakes as it charges, head down to graze in the shade
    const { ctx, T } = E, x = s.x * T, y = s.y * T, im = E.art(ASSETS.sprites.sheep.frames[0]);
    E.shadow(x, y + T * .32, T * .4);
    ctx.save(); ctx.translate(x, y + T * .1);
    if (s.face < 0) ctx.scale(-1, 1);
    if (s.st === "charge") { ctx.rotate(Math.sin(E.time * 30) * .06); ctx.translate(0, -Math.abs(Math.sin(E.time * 14)) * T * .06); }
    if (s.st === "graze") ctx.rotate(.12);
    if (im) E.drawFit(im, -T * .72, -T * .9, T * 1.44, T * 1.08); else { ctx.fillStyle = "#e8c04a"; ctx.beginPath(); ctx.ellipse(0, -T * .3, T * .45, T * .3, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    if (s.st === "graze") { ctx.save(); ctx.font = `700 ${T * .26}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.fillStyle = "rgba(251,246,230,.95)"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30);
      const ph = (E.time * .6) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.strokeText("munch", x, y - T * (.9 + ph * .3)); ctx.fillText("munch", x, y - T * (.9 + ph * .3)); ctx.restore(); }
  }
})();
