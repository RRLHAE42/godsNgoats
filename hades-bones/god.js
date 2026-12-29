// ============================================================
//  HADES, SKELETON GOATS (Dec 29): a copy of Hades version 2 (hades-v2/, kept as it was) with one change.
//  Kelly (Dec 29, voice): "Oh, so this means in Hades' world they should just all be skeletons. And then when Persephone
//   shows up, they toggle back to the other style of goat."
//   - While Hades is alone every goat is a skeleton (Kelly's Hades skeleton set). When Persephone arrives they turn back into
//     the regular goat (assets.js, REGULAR_GOAT), and back to skeletons when she leaves.
//   - AI assumptions (picked by the coordinating session, Dec 29): Cerberus scares and eats skeletons like any goat, so the
//     alone half keeps its danger; goats in the pen follow the same rule, so the pen matches the maze; the goats change
//     when she appears in the arrival scene (2.1 s in), with a small puff on each goat.
//   - Kelly's older power-up, "all the goats turn to skeletons for 10 seconds", now comes only in the together half: still
//     10 s, still safe from Cerberus and unscareable, and drawn with a green ghost-fire glow and rising sparks so it reads
//     differently from the everyday skeletons (AI assumption: the look). It blinks in its last 2 seconds. In the alone half it
//     doesn't come (the goats are bones already).
//   Every pick above is a named constant just below, to change in one place.
//  HADES, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD).
//  Built from Figma "Greece", pages "Hades · Maze, version 2" (A to E) and "Hades · Pieces".
//  Kelly's rules (Dec 23, her words), kept from the Hades level:
//   - "when he's alone, his heart breaks, he poofs out of the frame" (design: when the alone clock runs out his heart breaks,
//     he poofs out, and the view slides to him as he comes back with Persephone; the clock and the goats wait);
//   - thorns when Persephone's gone (design: thorns stand only in the lanes, and turn to leaves when she comes);
//   - lava "bright pink when they first show up, and then... hardened over" (pink 4 s, then you can walk across it);
//   - Cerberus "walks around and eats goats. When he howls, the goats scatter... just like the siren";
//   - power-up "all the goats turn to skeletons for 10 seconds" (Cerberus won't touch them, and they can't be scared).
//  The design's (AI assumptions, not said yes to yet): 35 s alone, 25 s together, round and round; Hades uses his power once
//  while alone and once while she is there; when she leaves the lava melts again, and a goat still standing on it hops off
//  the nearest side and faints; Cerberus' ring 1.6 squares; the end card's "Cerberus counted too. He got nine."
//  AI assumptions of this build: Hades strolls a few squares around where he starts (with Persephone beside him when she is
//  here); Cerberus works like version 1's (his ring pulls goats to him, walk into it with goats and they all leave you for
//  him, step out and touch a goat to pull it back; a howl scatters goats within 4.5 squares for up to 4 s); he pulls goats in
//  only once you've met him (the one stop), since on Medium a goat starts two squares from his patrol; when he power-ups
//  (14 s into alone, 8 s into together); the pie drawn in code; the scene's timings (about 3.6 s).
// ============================================================
window.GOD = (() => {
  // ---------- skeleton goats (Dec 29): the switches ----------
  const SKELETONS_ALONE = true;      // Kelly: while Hades is alone, every goat is a skeleton
  const PEN_GOATS_TOO = true;        // AI assumption: goats already in the pen change with the rest
  const SWITCH_AT = 2.1;             // AI assumption: seconds into the arrival scene, when Hades and Persephone appear
  const POOF_ON_SWITCH = true;       // AI assumption: a small puff on each goat as it changes
  const POWER_UP_IN = { alone: false, together: true };   // the 10 s power-up comes only while Persephone is here
  const GLOW = "110,255,150";        // AI assumption: the power-up's ghost-fire glow (Hades' green fire walls)
  let fur = false;                   // true while the goats are the regular goat (Persephone is here)
  const tinted = new Map();          // the power-up's green copies of the skeleton pictures, made once each
  let E = null, L = null, hades = null, cerb = null, cerbHome = new Set(), hadesHome = new Set(), cerbField = [];
  let pinkT = 0, boneT = 0, scene = null, bonesDone = false, met = false, rivers = [], wallArt = [];
  const together = () => E.phaseId === "together";
  const lavaHot = () => !together() || pinkT > 0;
  const R = () => L.cerberus.radius;

  // every river on the map, squared to the tiles; its size picks Kelly's art (small 2 x 2, medium 4 x 2, large 6 x 3)
  function findRivers() {
    const seen = new Set(), out = [], W = E.W, H = E.H;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (L.map[y][x] !== "O" || seen.has(y * W + x)) continue;
      let x0 = x, y0 = y, x1 = x, y1 = y; const q = [[x, y]]; seen.add(y * W + x);
      while (q.length) {
        const [a, b] = q.pop(); x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && L.map[ny][nx] === "O" && !seen.has(ny * W + nx)) { seen.add(ny * W + nx); q.push([nx, ny]); } }
      }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, n = w * h;
      out.push({ x: x0, y: y0, w, h, size: n <= 4 ? "small" : n <= 8 ? "medium" : "large" });
    }
    return out;
  }
  // which of Kelly's wall pictures stands on each wall square (the design's formula; see assets.js)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.alone.walls, pick = (list, x, y) => list[(x * 7 + y * 13 + (x * y) % 5) % list.length];
    wallArt = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x];
      if (c === "X") wallArt[y * W + x] = { kind: "column", src: pick(A.columns, x, y) };
      else if (c === "#") {
        const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1;
        if (edge) wallArt[y * W + x] = { kind: "edge", src: pick(A.edge, x, y) };
        else if ((y === 1 || y === 3 || y === 5) && x >= 5) wallArt[y * W + x] = { kind: "lane" };
        else wallArt[y * W + x] = { kind: "inside", src: pick(A.inside, x, y) };
      }
    }
  }
  const mapChanged = () => { if (cerb) cerbField = E.distField(cerb); };

  return {
    letters: { L: "lava", O: "pond", E: "floor", M: "floor" },
    next: { href: "../pan/", name: "Pan" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(30,8,16,.42)",
    phases: Lv => [
      { id: "alone", label: "Alone", secs: Lv.alone, bar: "#1d3b18", pill: "#0f240c", flash: "120,40,90" },
      { id: "together", label: "Together", secs: Lv.together, bar: "#1f3a5f", pill: "#13263f", flash: "255,170,210" }
    ],
    parse(c, x, y) {
      if (c === "E") hades = { x: x + .5, y: y + .5, sx: x, sy: y, tx: x, ty: y, px: -1, py: -1, poseT: 0 };
      if (c === "M") cerb = { x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, eatT: 0, howlT: 0, nextHowl: 0 };
    },
    init(e) {
      E = e; L = E.L; pinkT = 0; boneT = 0; scene = null; bonesDone = false; met = false; fur = !SKELETONS_ALONE;
      rivers = findRivers(); pickWalls();
      if (hades) { hadesHome = E.homeAround(hades, L.hades.range); E.pickStep(hades, hadesHome); }
      if (cerb) { cerb.nextHowl = L.cerberus.howlEvery; cerbHome = E.homeAround(cerb, L.cerberus.range); E.pickStep(cerb, cerbHome); }
      mapChanged();
    },
    kindOf: t => t === "lava" ? (lavaHot() ? "lava" : "hardened-lava") : t,
    pushMaybeOpen: i => E.grid[i] === "lava",
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]),
    pushBodies: () => [cerb, hades].filter(Boolean).map(o => ({ x: o.x, y: o.y, r: .32 })),
    mapChanged,
    god: () => hades,
    afterOpen() { if (hades) { hades.px = -1; hades.py = -1; E.pickStep(hades, hadesHome); } },

    // ---------- the halves: alone, then together (design page A, "The together cycle") ----------
    phaseEnd(id) {
      if (id === "alone" && hades) { scene = { k: "arrive", t: 0 }; return true; }   // his heart breaks, he poofs, he comes back with her
      return false;
    },
    phaseStart(id) {
      bonesDone = false;
      if (id === "together") {   // Kelly: the lava glows bright pink when they first show up, then hardens over
        setFur(true);   // (already done in the arrival scene; this covers a level with no scene)
        pinkT = L.hades.pink; E.say("Persephone is here! The goats have their fur back. The lava glows pink, then hardens so you can walk across it.");
        E.speak("cooling", null);
      } else {   // she leaves for spring: the lava melts again; a goat still on it hops off the nearest side and faints (design)
        pinkT = 0; boneT = 0;   // (a power-up still running ends with her; the goats are everyday skeletons again)
        setFur(!SKELETONS_ALONE);
        if (hades) E.puff(hades.x + .45, hades.y - .2, 8);
        let hopped = 0;
        for (const g of E.goats) {
          if (g.st === "dead" || g.st === "saved" || g.st === "shrine") continue;
          if (E.tileAt(g.x, g.y) !== "lava") continue;
          const to = E.nearestOpen(g); if (to) { g.x = to.x; g.y = to.y; }
          E.faint(g, E.TUNE.faintTime, true); hopped++;
        }
        if (E.tileAt(E.hero.x, E.hero.y) === "lava") { const to = E.nearestOpen(E.hero); if (to) { Object.assign(E.hero, { x: to.x, y: to.y, vx: 0, vy: 0 }); E.trail = []; } }
        E.speak("back", hades);
        E.say(hopped ? `Persephone went back up. The goats are bones again. The lava melted and ${hopped} goat${hopped === 1 ? "" : "s"} hopped off it and fainted.` : "Persephone went back up. The goats are bones again, the thorns are back and the lava has melted.");
      }
      mapChanged();
    },
    scene: () => !!scene,
    stepScene(dt) {
      const t0 = scene.t; scene.t += dt;
      if (t0 < 2.1 && scene.t >= 2.1) { E.speak("here", hades); E.shake = .3; }
      if (t0 < SWITCH_AT && scene.t >= SWITCH_AT) setFur(true);   // Dec 29: she's here, the goats get their fur back
      if (t0 < 1.2 && scene.t >= 1.2 && hades) E.puff(hades.x, hades.y - .4, 8);
      if (scene.t > 3.6) { scene = null; E.nextPhase(); }
    },
    focus: () => scene && hades ? hades : null,
    barNow: () => scene ? "Together now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      if (pinkT > 0 && (pinkT -= dt) <= 0) { pinkT = 0; mapChanged(); E.say("The lava has hardened. You can walk across it."); }
      if (boneT > 0 && (boneT -= dt) <= 0) { boneT = 0; E.say(fur ? "The goats have their fur back." : "The glow is gone. The goats are plain skeletons again."); }
      // Kelly: Hades' power-up, "all the goats turn to skeletons for 10 seconds". Since Dec 29 only while Persephone is here
      // (POWER_UP_IN), once that half; while he is alone the goats are skeletons already.
      const half = E.phaseId, into = (half === "together" ? L.together : L.alone) - E.phaseT;
      if (hades && !bonesDone && POWER_UP_IN[half] && into >= L.hades.bonesAt[half]) {
        bonesDone = true; hades.poseT = 1.5; boneT = L.hades.bones; E.shake = .3;
        for (const g of E.goats) if (g.st !== "dead" && g.st !== "saved") { g.fear = 0; if (g.st === "lured") g.st = "idle"; }
        E.speak("thin", hades); E.say("Hades raised his arms: every goat is a glowing skeleton for 10 seconds. Cerberus won't touch them and they can't be scared.");
      }
      if (hades) { hades.poseT = Math.max(0, hades.poseT - dt); if (hades.poseT <= 0) E.stroll(hades, L.hades.speed, dt, hadesHome); }
      // near the far end, with a goat following you
      if (E.flock.length && E.hero.x > E.W - 8) E.speak("toasty", E.flock[0]);
      if (!cerb) return;
      // Cerberus: he walks his patrol and eats goats; now and then he howls and goats near him scatter (Kelly's rules)
      const C = L.cerberus, hero = E.hero;
      cerb.eatT = Math.max(0, cerb.eatT - dt); cerb.howlT = Math.max(0, cerb.howlT - dt);
      if (cerb.eatT <= 0 && cerb.howlT <= 0 && (cerb.nextHowl -= dt) <= 0) {
        cerb.nextHowl = C.howlEvery; cerb.howlT = 1.3; E.shake = .4;
        let n = 0;
        for (const g of E.goats) {
          if (!(g.st === "follow" || g.st === "idle") || boneT > 0 || E.safeTile(E.tileAt(g.x, g.y))) continue;
          if (E.dist(g, cerb) > C.howl || !E.canHear(cerb, g)) continue;
          const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
          g.st = "scatter"; g.spot = E.scatterSpot(g); g.t = C.scatter; g.fear = Math.min(90, g.fear + 30); n++;
        }
        E.say(n ? `Cerberus howled and ${n} goat${n === 1 ? "" : "s"} scattered!` : "Cerberus howled.");
      }
      if (cerb.eatT <= 0 && cerb.howlT <= 0 && E.stroll(cerb, C.speed, dt, cerbHome)) mapChanged();
      // walk into his ring with goats and they all leave you for him (as with the Siren; skeletons are safe)
      if (E.flock.length && boneT <= 0 && E.dist(hero, cerb) < R() && !E.safeTile(E.tileAt(hero.x, hero.y))) {
        const n = E.flock.length;
        for (const g of [...E.flock]) { g.st = "lured"; g.grace = 0; E.flock.splice(E.flock.indexOf(g), 1); E.pop(g.x, g.y, "!"); }
        E.say(`You walked into Cerberus' ring and ${n} goat${n === 1 ? "" : "s"} ran to him! Get out of his ring, then touch them to pull them back.`);
      }
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // So Cerberus never nudges, pushes or blocks the shepherd (nor do Hades or Persephone); goats are still pulled and eaten.
    },
    goat(g, dt, tile) {
      if (!cerb) return false;
      // AI assumption: he pulls goats in only once you've met him (the one stop), so goats near his patrol aren't eaten
      // before you can get there
      if (met && boneT <= 0 && (g.st === "follow" || g.st === "idle") && g.grace <= 0 && !E.safeTile(tile) && E.dist(g, cerb) < R()) {
        g.st = "lured"; const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
        E.pop(g.x, g.y, "!"); E.say("A goat is running to Cerberus! Touch it to pull it back.");
      }
      if (g.st !== "lured") return false;
      const T = E.TUNE, tg = E.downhill(g, cerbField, cerb), dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy) || 1;
      const mv = Math.min(d, T.lureSpeed * dt * E.groundPace(g));
      E.goatMove(g, dx / d * mv, dy / d * mv); g.face = Math.sign(dx) || g.face;
      if (E.dist(g, cerb) < T.eatRange) {
        E.kill(g, "was eaten by Cerberus", "cerberus"); cerb.eatT = 1.4; E.shake = .5;
        E.popBig(cerb.x, cerb.y - .2, "CHOMP!"); E.puff(g.x, g.y, 8, 1.6);
        return true;
      }
      if (E.dist(g, E.hero) < T.grabRange && E.dist(E.hero, cerb) >= R()) { g.st = "follow"; g.grace = T.grace; E.flock.push(g); E.pop(g.x, g.y, "got you"); }
      return true;
    },
    calm: () => boneT > 0,
    // the one stop: the first time you meet Cerberus (his ring plus 2 squares of you with no wall between, or his ring plus 1
    // square of a goat following you; Persephone version 2's rule, AI assumption)
    meet() {
      if (met || !cerb) return null;
      const m = (E.dist(cerb, E.hero) < R() + 2 && E.canHear(E.hero, cerb)) || E.flock.some(g => E.dist(g, cerb) < R() + 1);
      if (!m) return null;
      met = true; return { first: "woof", at: cerb, rule: "rule" };
    },
    // Dec 29: a skeleton while Hades is alone (and while his power-up glows); the regular goat while Persephone is here
    goatArt: (g, key) => boneT > 0 || (!fur && (PEN_GOATS_TOO || g.st !== "saved")) ? { faint: "boneFaint", scared: "boneScared", walk: "boneWalk", calm: "boneIdle" }[key] : null,
    bonesNow: () => !E || boneT > 0 || !fur,   // the goat's face in the speech bubbles reads this (levels.js)

    // ---------- the opening: a pomegranate pie cooling by Hades (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? hades : null,
      food: () => hades ? { x: hades.x + .62, y: hades.y + .22 } : null,
      scent: "rgba(220,60,90,.55)",
      drawFood(f, t) {   // the pie (AI assumption: drawn in code until Kelly draws one): a golden crust with pomegranate seeds, and steam
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, r = T * .26;
        ctx.save(); ctx.lineWidth = Math.max(1.2, T / 30); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#c98a3a"; ctx.beginPath(); ctx.ellipse(x, y, r, r * .62, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e7b25a"; ctx.beginPath(); ctx.ellipse(x, y - r * .08, r * .82, r * .48, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#b3132f"; for (const [a, b] of [[-.4, -.12], [-.1, .05], [.25, -.15], [.4, .08], [.05, -.25], [-.25, .14]]) { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, r * .1, 0, 7); ctx.fill(); }
        ctx.strokeStyle = "rgba(251,246,230,.8)"; ctx.lineWidth = Math.max(1.2, T / 36);
        for (let k = 0; k < 3; k++) { const sx = x + (k - 1) * r * .45, ph = (t * .8 + k * .33) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.beginPath();
          for (let j = 0; j <= 8; j++) { const u = j / 8, yy = y - r * .5 - u * r * 1.4 - ph * r * .4, xx = sx + Math.sin(u * 6 + t * 3 + k) * r * .12; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp, cause }) {
      return {
        img: saved ? "art/pen.png" : cause === "cerberus" ? "art/clean/dog-eat.png" : "art/clean/goat-faint.png",
        text: all ? `Cerberus counted too. He got ${total + 1}.` : timeUp ? "The clock ran out." : cause === "cerberus" && !saved ? "Cerberus had a good dinner." : "Just a count."
      };
    },
    // Hades: "a deep plucked string on each word"; Cerberus: "each word comes from a different head, big to small"
    // (design page D). AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "pluck") {
        const up = together(), f = (up ? [147, 165, 196, 220, 247] : [98, 110, 123, 110, 98])[n % 5];
        o.type = "triangle"; o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.22, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + (up ? .35 : .6)); o.start(t0); o.stop(t0 + .62);
        return true;
      }
      if (kind === "bark3") {
        const f = [140, 210, 320][n % 3];
        o.type = "sawtooth"; o.frequency.setValueAtTime(f * 1.4, t0); o.frequency.exponentialRampToValueAtTime(f * .7, t0 + .14);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.12, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + .16); o.start(t0); o.stop(t0 + .18);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push;
      // the ground: the new floor pack, with round edges (terrain/floors.js, Dec 28). Lava is hot while he is alone; with
      // Persephone here it is pink at first, then cooled and safe to walk
      FLOORS.engine(E, { on: { mud: "underworld-mud", lava: !together() ? "lava" : pinkT > 0 ? "pink-lava" : "cooled-lava" } });
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        if (k === "wall" && !push.has(i)) {
          const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
          if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
          else if (w.kind === "lane") { ctx.fillStyle = together() ? "#4a1d1d" : "#2a1414"; ctx.fillRect(px + T * .08, py + T * .2, T * .84, T * .7); E.drawFit(E.art(A.lane), px - T * .04, py - T * .02, T * 1.08, T * 1.04); }
          else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#3b3f46"; ctx.fillRect(px, py, T + .5, T + .5); } }
        }
      }
      for (const r of rivers) {   // Kelly's rivers, squared to the tiles
        const im = E.art((A.river || {})[r.size]);
        if (im) E.drawFit(im, r.x * T - T * .08, r.y * T - T * .1, r.w * T + T * .16, r.h * T + T * .2);
        else { ctx.fillStyle = "#5a3a8a"; ctx.fillRect(r.x * T, r.y * T, r.w * T, r.h * T); }
      }
      E.drawKit();
    },
    drawables() {
      const out = [];
      if (cerb) out.push({ y: cerb.y, d: drawCerberus });
      if (boneT > 0) for (const g of E.goats) if (g.st !== "dead") {   // Dec 29: the power-up's glow under each goat, sparks over it
        out.push({ y: g.y - .0005, d: () => drawGlow(g, false) }, { y: g.y + .0005, d: () => drawGlow(g, true) });
      }
      if (hades) out.push({ y: hades.y, d: drawHades });
      return out;
    },
    peek: () => ({ fur, bonesNow: !fur || boneT > 0, hades: hades && { x: hades.x, y: hades.y, poseT: hades.poseT }, cerb: cerb && { x: cerb.x, y: cerb.y, howlT: cerb.howlT, nextHowl: cerb.nextHowl, eatT: cerb.eatT }, boneT, pinkT, scene: scene && { ...scene }, lavaHot: lavaHot(), rivers, met, actors: { hades, cerb } })
  };

  // the goats change: a small puff on each (Dec 29, AI assumption)
  function setFur(on) {
    if (fur === on) return; fur = on;
    if (POOF_ON_SWITCH && E) for (const g of E.goats) if (g.st !== "dead" && (PEN_GOATS_TOO || g.st !== "saved")) E.puff(g.x, g.y - .15, 6, .9);
  }
  // the power-up's look (Dec 29, AI assumption): the skeletons glow ghost-fire green (a green-tinted copy of Kelly's skeleton
  // drawn over each one, a soft aura and a ring at its feet) with sparks rising off them; it blinks in the last 2 seconds so
  // you can see it ending. Everyday skeletons have none of this.
  function tint(im) {
    if (!im || !im.width) return null;
    let c = tinted.get(im); if (c) return c;
    try {
      c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d");
      x.drawImage(im, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = `rgb(${GLOW})`; x.fillRect(0, 0, c.width, c.height);
    } catch (_) { c = null; }
    tinted.set(im, c); return c;
  }
  function drawGlow(g, over) {
    const { ctx, T } = E, x = g.x * T, foot = (g.y + .3) * T, fainted = g.st === "fainted", h = T * (fainted ? .6 : .82);
    const blink = boneT < 2 ? .35 + .65 * Math.abs(Math.sin(E.time * 9)) : 1, pulse = .85 + .15 * Math.sin(E.time * 5 + g.x);
    ctx.save();
    if (!over) {   // under the goat: the aura and the ring at its feet
      g.__mv = Math.hypot(g.x - (g.lx ?? g.x), g.y - (g.ly ?? g.y)) > .002;
      const cy = foot - h * .45, r = T * .72 * pulse, gr = ctx.createRadialGradient(x, cy, r * .15, x, cy, r);
      if (gr && gr.addColorStop) { gr.addColorStop(0, `rgba(${GLOW},${.75 * blink})`); gr.addColorStop(.55, `rgba(${GLOW},${.35 * blink})`); gr.addColorStop(1, `rgba(${GLOW},0)`); ctx.fillStyle = gr; }
      else ctx.fillStyle = `rgba(${GLOW},${.3 * blink})`;
      ctx.beginPath(); ctx.ellipse(x, cy, r * 1.2, r, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(${GLOW},${.9 * blink})`; ctx.lineWidth = Math.max(2, T / 16);
      ctx.beginPath(); ctx.ellipse(x, foot, T * .38 * pulse, T * .12 * pulse, 0, 0, 7); ctx.stroke();
    } else {   // over the goat: the green ghost-fire tint, then the sparks
      const name = fainted ? "boneFaint" : g.__mv ? "boneWalk" : "boneIdle", im = E.sprite(name, E.time + g.x * .13), tc = tint(im);
      if (tc) { ctx.globalAlpha = .45 * blink; const w = h * im.width / im.height; ctx.translate(x, foot); if (g.face < 0) ctx.scale(-1, 1); ctx.drawImage(tc, -w / 2, -h, w, h); }
    }
    ctx.restore();
    if (over) {
      ctx.save();
      for (let k = 0; k < 6; k++) {
        const ph = (E.time * .9 + k / 6 + g.x * .37) % 1, sx = x + Math.sin(k * 2.1 + E.time * 2 + g.y) * T * .3, sy = foot - h * (.3 + ph * 1.0);
        ctx.globalAlpha = Math.sin(ph * Math.PI) * blink; ctx.fillStyle = k % 2 ? "#eafff0" : `rgb(${GLOW})`;
        const r = T * .06 * (1 - ph * .5); ctx.beginPath(); ctx.moveTo(sx, sy - r * 2); ctx.lineTo(sx + r, sy); ctx.lineTo(sx, sy + r * 2); ctx.lineTo(sx - r, sy); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }
  function drawCerberus() {
    const { ctx, T } = E, x = cerb.x * T, y = cerb.y * T, Rp = R() * T, quiet = boneT > 0;
    ctx.save();   // his ring
    ctx.fillStyle = quiet ? "rgba(120,40,80,0.05)" : "rgba(150,30,70,0.14)"; ctx.beginPath(); ctx.arc(x, y, Rp, 0, 7); ctx.fill();
    ctx.setLineDash([T * .25, T * .18]); ctx.lineDashOffset = -E.time * T * .6;
    ctx.strokeStyle = quiet ? "rgba(150,30,70,0.25)" : "rgba(150,30,70,0.8)"; ctx.lineWidth = Math.max(2, T / 14); ctx.beginPath(); ctx.arc(x, y, Rp, 0, 7); ctx.stroke();
    ctx.restore();
    if (cerb.howlT > 0) {   // the howl rings out
      const k = 1 - cerb.howlT / 1.3; ctx.save(); ctx.strokeStyle = `rgba(184,134,11,${1 - k})`; ctx.lineWidth = Math.max(2, T / 10);
      ctx.beginPath(); ctx.arc(x, y, L.cerberus.howl * T * k, 0, 7); ctx.stroke(); ctx.restore();
    }
    for (const g of E.goats) if (g.st === "lured") {   // a goat he has pulled in: a dashed line from it to him
      ctx.save(); ctx.strokeStyle = "rgba(150,30,70,.75)"; ctx.lineWidth = Math.max(2, T / 14); ctx.setLineDash([T * .16, T * .12]); ctx.lineDashOffset = E.time * T * 2;
      ctx.beginPath(); ctx.moveTo(x, y - T * .2); ctx.lineTo(g.x * T, g.y * T); ctx.stroke(); ctx.restore();
    }
    const moving = Math.hypot(cerb.x - (cerb.lx ?? cerb.x), cerb.y - (cerb.ly ?? cerb.y)) > .0005, flip = cerb.x < (cerb.lx ?? cerb.x) - .0005;
    cerb.lx = cerb.x; cerb.ly = cerb.y;
    const pose = cerb.eatT > 0 ? "dogEat" : cerb.howlT > 0 ? "dogHowl" : moving && E.state === "play" ? "dogWalk" : "dog";
    E.shadow(x, y + T * .36, T * .44);
    const big = cerb.eatT > 0 ? 1 + .15 * Math.sin(Math.min(1, (1.4 - cerb.eatT) * 3) * Math.PI) : 1;
    E.drawFeet(E.sprite(pose, E.time), x, y + T * .42, T * 1.15 * big, flip);
  }
  function drawHades() {
    const { T } = E, x = hades.x * T, foot = hades.y * T + T * .42;
    E.shadow(x, foot - T * .04, T * .38);
    if (scene) {   // the clock ran out: his heart breaks (1.2 s), he poofs (0.9 s), and comes back with Persephone (1.5 s)
      const t = scene.t;
      if (t < 1.2) E.drawFeet(E.sprite("hadesHeartbreak"), x, foot, T * 1.55);
      else if (t < 2.1) E.drawFeet(E.sprite("hadesPoof"), x, foot, T * 1.5 * (1 + (t - 1.2) * .3), false, Math.max(0, 1 - (t - 1.2) / .9));
      else E.drawFeet(E.sprite("hadesAndP"), x, foot, T * 1.7, false, Math.min(1, (t - 2.1) * 4));
      return;
    }
    if (hades.poseT > 0) { E.drawFeet(E.sprite("hadesPowerUp"), x, foot, T * 1.65); return; }
    const moving = Math.hypot(hades.x - (hades.lx ?? hades.x), hades.y - (hades.ly ?? hades.y)) > .0005, flip = hades.x < (hades.lx ?? hades.x) - .0005;
    hades.lx = hades.x; hades.ly = hades.y;
    const walk = moving && E.state === "play";
    if (together()) {   // she walks beside him (AI assumption)
      E.drawFeet(E.sprite(walk ? "hadesWalk" : "hades", E.time), x - T * .22, foot, T * 1.5, flip);
      E.drawFeet(E.sprite(walk ? "persephoneWalk" : "persephone", E.time), x + T * .3, foot + T * .02, T * 1.32, flip);
    } else E.drawFeet(E.sprite(walk ? "hadesWalk" : "hades", E.time), x, foot, T * 1.5, flip);
  }
})();
