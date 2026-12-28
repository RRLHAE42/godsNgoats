// ============================================================
//  GAIA, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Gaia is
//  she/her (the earth herself: "Gaia stretches in her sleep"); the little giants are her muddy rock toddlers.
//  Built from Figma "Greece", pages "Gaia · Maze, version 2" (A to E) and "Gaia · Pieces". The file's Start here page lists
//  Gaia as "New, for you to look at", not "Ready to build": this is built from what the pages have.
//  Gaia is one of the newer Greek gods: Kelly hasn't said anything about her yet, so every rule below is the design's
//  (AI assumption, not said yes to yet) unless it says Kelly. Kelly's rules that hold here as in every version 2 level:
//   - "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." (Dec 28): neither
//     the little giants nor Gaia ever block, push or bounce the shepherd; the giants hug goats only;
//   - shrines poof goats into the pen, a long herd drops goats, speech word by word, the one stop, the view looking down.
//  The design's rules (AI assumptions):
//   - the clock: 35 s asleep, then 20 s of stretch, round and round. When asleep runs out the view slides to Gaia, wherever
//     you are, so you see it happen (the clock and the goats wait);
//   - asleep: hills are flat until you stamp. Stamp (tap twice) on a hill spot and it rises (10, 8 or 7 s by map), and every
//     goat within 7 squares runs to it and climbs on. Only one stamped hill stays up at a time: a new one makes the old one
//     sink. When a hill sinks, the goats on it wait there: walk by and collect them;
//   - stretch: the floor ripples and every goat outside the pen falls over once; then every hill is up, each goat climbs the
//     nearest one and stays there; all the hills stay up until she settles, then they sink with the goats on them;
//   - goats on a hill push each other off the top, and nobody gets hurt;
//   - little giants pop up through the floor, grab one goat that comes within 1.6 squares, hug it for 4 seconds and pop back
//     down. Stamp near one and it giggles and lets go. They dig under everything and never touch the shepherd;
//   - the one stop: the first time you meet a little giant.
//  AI assumptions of this build (not in the design), all in RULES just below: two taps within half a second make a stamp; a
//  stamp lets go of a hug within 2.5 squares; stamping on your own risen hill sinks it at once; "within 7 squares" is a
//  straight line, and the goat must also have a way there of no more than 14 steps; a goat stretching falls over for 1.4 s;
//  how fast goats climb; a little giant waits 6 s underground after a hug and strolls 4 squares round its home; goats on a
//  raised hill (and climbing to one) can't be grabbed (the giants "hide under" the hills); the stretch scene's length (3 s);
//  the ground ripple and the fresh dirt with roots in the opening are drawn in code; a hill spot shows as a small flat mound
//  until it rises.
// ============================================================
window.GOD = (() => {
  // ---------- Gaia's numbers: easy to change. Seconds and squares. ----------
  const RULES = {
    stampGap: 0.5,       // two taps this close together are one stamp (AI assumption)
    stampReach: 2.5,     // a stamp this near a hugging little giant makes it let go (AI assumption; design: "Stamp near one")
    callSteps: 14,       // a goat called to a hill must have a way there of no more than this many steps (AI assumption)
    climbSpeed: 3.4,     // how fast goats run to a hill (AI assumption)
    fall: 1.4,           // stretch: every goat outside the pen falls over this long (design: "falls over once"; length AI assumption)
    scene: 3.0,          // the stretch scene: the view rests on Gaia (AI assumption)
    rise: 0.6,           // how long a hill takes to rise or sink (AI assumption)
    jostle: 1.7,         // about how often goats on a hill push the top one off (design; how often AI assumption)
    popUp: 0.45,         // a little giant pops up this fast before it grabs (AI assumption)
    dive: 0.5,           // and dives back down this fast (AI assumption)
    rest: 6,             // seconds a little giant waits underground after a hug (AI assumption)
    giantRange: 4,       // squares a little giant strolls round its home, underground (AI assumption)
    giantSpeed: 1.1,     // how fast it digs along (AI assumption)
    ripple: 2.0          // seconds the floor's ripple takes to spread from Gaia across the maze (AI assumption)
  };
  let E = null, L = null, gaia = null, giants = [], hills = [], wallArt = [], pushPic = new Map();
  let scene = null, met = false, stampedOnce = false, rippleT = 0, taps = [], heard = new Set(), noteT = 0;
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const stretching = () => E && E.phaseId === "stretch";
  const out = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine";   // a goat still out on the map
  const grabbable = g => (g.st === "follow" || g.st === "idle" || g.st === "scatter") && g.grace <= 0 && !E.safeTile(E.tileAt(g.x, g.y));
  const hillAt = i => hills.find(h => h.i === i);
  const ring = () => L.giant.ring;
  const coarse = () => { try { return matchMedia("(pointer: coarse)").matches; } catch (_) { return false; } };

  // which of Kelly's pictures (and the design's stand-ins) stands on each wall square (design page A)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.asleep.walls;
    wallArt = []; pushPic = new Map(); hills = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "column", src: A.columns[pick(A.columns.length, x, y)] };
      else if (c === "#") { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] }; }
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "T") hills.push({ i, x: x + .5, y: y + .5, up: 0, want: 0, by: null, left: 0, field: [], top: 0, jostleT: RULES.jostle });
    }
  }
  // a slide keeps its picture when it moves (the engine moves one at a time); the hills' ways are worked out again
  function mapChanged() {
    for (const h of hills) h.field = E.distField(h);
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
  }
  function leaveFlock(g) { const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1); }
  // where goats stand on a hill: the first spot is the top (design: "Each one has to be the tallest.")
  const slots = [[0, -.3], [-.3, -.08], [.3, -.08], [-.16, .12], [.16, .12], [0, -.02], [-.36, .16], [.36, .16], [-.06, .22], [.08, -.16]];
  function onHill(h) { return E.goats.filter(g => g.hill === h && g.st === "onhill"); }
  function slotFor(h, g) { const k = onHill(h).indexOf(g), s = slots[((k < 0 ? 0 : k) + h.top) % slots.length]; return { x: h.x + s[0], y: h.y + s[1] }; }
  function sendTo(g, h) { leaveFlock(g); g.st = "climb"; g.hill = h; g.fear = 0; delete g.toHill; }

  // ---------- hills ----------
  function raise(h, by) {
    h.want = 1; h.by = by; h.left = by === "stamp" ? L.hill.up : 0; h.top = 0; h.jostleT = RULES.jostle;
  }
  function sink(h, quiet) {
    if (!h.want) return;
    h.want = 0; h.by = null; h.left = 0;
    for (const g of E.goats) if (g.hill === h && (g.st === "onhill" || g.st === "climb")) {
      if (g.st === "onhill") { g.st = "idle"; g.fear = 0; g.grace = .3; if (!quiet) E.pop(g.x, g.y, "baa"); }
      else g.st = "idle";
      g.hill = null;
    }
  }
  // a stamped hill: every goat within 7 squares (straight line) that has a way there runs to it and climbs on
  function callTo(h) {
    let n = 0;
    for (const g of E.goats) {
      if (!out(g) || g.st === "fainted" || g.st === "hug" || (g.st === "onhill" && g.hill === h) || (g.st === "climb" && g.hill === h)) continue;
      if (!(g.st === "follow" || g.st === "idle" || g.st === "scatter" || g.st === "climb" || g.st === "onhill")) continue;
      if (Math.hypot(g.x - h.x, g.y - h.y) > L.hill.call) continue;
      const d = h.field[E.idx(g.x, g.y)];
      if (!(d <= RULES.callSteps)) continue;
      if (g.hill && g.hill !== h && g.st === "onhill") g.hill = null;
      sendTo(g, h); n++;
    }
    return n;
  }

  // ---------- the stamp (design page C: "Tap twice with your other thumb while you stand on a hill spot.") ----------
  function stamp() {
    if (!E || E.state !== "play" || window.GAME && GAME.pauseCard) return false;
    const hero = E.hero;
    E.puff(hero.x, hero.y + .2, 8, 1.6); E.shake = Math.max(E.shake, .12); E.pop(hero.x, hero.y, "stamp!");
    // a little giant hugging a goat near you giggles and lets go
    let freed = 0;
    for (const z of giants) if (z.st === "hug" && Math.hypot(z.x - hero.x, z.y - hero.y) <= RULES.stampReach) { letGo(z, true); freed++; }
    const h = hillAt(E.idx(hero.x, hero.y));
    if (!h) { if (!freed) E.say("Stamp on a hill spot to raise a hill."); return true; }
    if (stretching()) { E.say("Every hill is up while Gaia stretches."); return true; }
    if (h.want && h.by === "stamp") { sink(h); E.say("You stamped the hill back down."); return true; }
    for (const o of hills) if (o !== h && o.by === "stamp") sink(o);
    raise(h, "stamp");
    const n = callTo(h);
    if (!stampedOnce) { stampedOnce = true; E.speak("stamp", gaia); }
    E.say(n ? `A hill rose! ${n} goat${n === 1 ? "" : "s"} ran to it.` : "A hill rose. No goats are near enough to run to it.");
    return true;
  }
  function tap() {   // two taps within RULES.stampGap seconds make one stamp
    const now = performance.now() / 1000;
    taps = taps.filter(t => now - t <= RULES.stampGap);
    taps.push(now);
    if (taps.length >= 2) { taps = []; stamp(); }
  }
  const playing = () => window.GAME && GAME.state === "play" && !GAME.pauseCard && !window.levelPaused;
  // keyboard: Space or Enter twice (the engine also uses one press to finish a line)
  addEventListener("keydown", e => { if (!e.repeat && (e.key === " " || e.key === "Enter") && playing()) tap(); });
  // touch or mouse: a tap that doesn't put the thumb stick down (the right half on a phone; any click with a mouse)
  let stickBefore = null;
  addEventListener("pointerdown", () => { const s = window.GAME && GAME.stick; stickBefore = s ? s.x + "," + s.y : null; }, true);
  addEventListener("pointerdown", e => {
    if (!playing() || !e.target || e.target.id !== "game") return;
    const s = GAME.stick, now = s ? s.x + "," + s.y : null;
    if (now && now !== stickBefore) return;   // this touch put the stick down: it steers, it doesn't stamp
    tap();
  });
  // the app: two gng-tap messages (GNG.tap) or one gng-stamp
  addEventListener("message", e => { const d = e && e.data; if (d && typeof d === "object" && d.type === "gng-stamp") stamp(); });
  function hookApp() {
    const G = window.GNG; if (!G || G.gaiaHooked) return;
    const t0 = G.tap;
    G.tap = function () { const p = playing(), r = t0.apply(this, arguments); if (p) tap(); return r; };
    G.stamp = () => stamp();
    Object.defineProperty(G, "gaiaHooked", { value: true });
  }

  // ---------- little giants ----------
  function letGo(z, giggle) {
    const g = z.goat;
    if (g && g.st === "hug") { g.st = "idle"; g.fear = 30; g.grace = 1.5; g.hugBy = null; E.pop(g.x, g.y, "baa?"); }
    z.goat = null; z.st = "down"; z.t = RULES.dive;
    if (giggle) { E.pop(z.x, z.y, "hee hee!"); E.say("The little giant giggled and let go."); }
  }
  function stepGiant(z, dt) {
    if (z.st === "under") {
      E.stroll(z, RULES.giantSpeed, dt, z.home);
      z.cool = Math.max(0, z.cool - dt);
      if (z.cool > 0) return;
      let best = null, bd = 1e9;
      for (const g of E.goats) { if (!grabbable(g)) continue; const d = E.dist(g, z); if (d < ring() && d < bd) { bd = d; best = g; } }
      if (best) { z.st = "up"; z.t = RULES.popUp; z.goat = best; E.puff(z.x, z.y, 6, 1); }
      return;
    }
    if (z.st === "up") {
      if ((z.t -= dt) > 0) return;
      const g = z.goat;
      if (g && grabbable(g) && E.dist(g, z) < ring() + .6) {
        leaveFlock(g); g.st = "hug"; g.hugBy = z; g.fear = 0; z.st = "hug"; z.t = L.giant.hug; z.face = g.x >= z.x ? 1 : -1;
        E.pop(z.x, z.y, "HUG!"); E.say(`A little giant is hugging a goat. Stamp near it and it lets go, or wait ${L.giant.hug} seconds.`);
      } else { z.goat = null; z.st = "down"; z.t = RULES.dive; }
      return;
    }
    if (z.st === "hug") { if ((z.t -= dt) <= 0) { letGo(z, false); } return; }
    if (z.st === "down") { if ((z.t -= dt) <= 0) { z.st = "under"; z.cool = RULES.rest; } }
  }

  return {
    letters: { T: "floor", E: "floor", M: "floor" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(40,20,8,.4)",
    rules: RULES,
    phases: Lv => [
      { id: "asleep", label: "Asleep", secs: Lv.asleep, bar: "#3f5a22", pill: "#26381a", flash: "236,226,160" },
      { id: "stretch", label: "Stretch", secs: Lv.stretch, bar: "#6b4a22", pill: "#432c12", flash: "190,140,70" }
    ],
    parse(c, x, y) {
      if (c === "E") gaia = { x: x + .5, y: y + .5, x0: x + .5, pose: "asleep", t: 0 };
      if (c === "M") giants.push({ x: x + .5, y: y + .5, hx: x + .5, hy: y + .5, tx: x, ty: y, px: -1, py: -1, st: "under", t: 0, cool: 2, goat: null, face: 1 });
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; stampedOnce = false; rippleT = 0; taps = []; noteT = 0;
      // parse() ran for this map just before init: keep only this map's actors (a fresh map starts with none)
      giants = giants.filter(z => !z.homeSet); giants.forEach(z => { z.homeSet = true; z.home = E.homeAround(z, RULES.giantRange); });
      pickWalls(); mapChanged(); hookApp();
      for (const g of E.goats) { delete g.hill; delete g.toHill; delete g.hugBy; }
    },
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !hillAt(i) && !(gaia && i === E.idx(gaia.x, gaia.y)),
    pushBodies: () => giants.filter(z => z.st !== "under").map(z => ({ x: z.x, y: z.y, r: .3 })),
    mapChanged,
    god: () => gaia,
    afterOpen() { if (gaia) gaia.pose = "asleep"; },

    // ---------- the halves: asleep, then stretch (design page A, "The stretch cycle") ----------
    phaseEnd(id) {
      if (id === "asleep" && gaia) { scene = { t: 0 }; gaia.pose = "rising"; E.speak("yawn", gaia); return true; }   // the view slides to Gaia
      return false;
    },
    phaseStart(id) {
      if (id === "stretch") {
        if (gaia) gaia.pose = "stretch";
        rippleT = RULES.ripple; E.shake = Math.max(E.shake, .4);
        for (const z of giants) if (z.st === "hug") letGo(z, false);
        // the floor ripples and every goat outside the pen falls over once ...
        for (const g of E.goats) if (out(g) && E.tileAt(g.x, g.y) !== "pen") { g.hill = null; E.faint(g, RULES.fall, true); g.toHill = true; }
        // ... then every hill is up, and each goat climbs the nearest one
        for (const h of hills) raise(h, "stretch");
        E.speak("everyhill", null); E.say("Gaia stretches! Every goat falls over, then climbs the nearest hill. Go and get them when the hills sink.");
      } else {
        if (gaia) gaia.pose = "asleep";
        for (const h of hills) if (h.by === "stretch") sink(h);
        E.speak("fivemore", gaia); E.say("Gaia is asleep again. The hills sank: walk by and collect your goats.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) { scene.t += dt; if (scene.t > RULES.scene) { scene = null; E.nextPhase(); } },
    focus: () => scene && gaia ? gaia : null,
    barNow: () => scene ? "Stretch now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      const hero = E.hero;
      if (gaia) gaia.t += dt;
      rippleT = Math.max(0, rippleT - dt); noteT = Math.max(0, noteT - dt);
      for (const h of hills) {
        h.up += Math.max(-dt / RULES.rise, Math.min(dt / RULES.rise, h.want - h.up));
        if (h.by === "stamp" && (h.left -= dt) <= 0) { sink(h); E.say("The hill sank. Walk by and collect the goats on it."); }
        // goats on a hill push each other off the top, and nobody gets hurt (design)
        if (h.want && onHill(h).length > 1 && (h.jostleT -= dt) <= 0) { h.top++; h.jostleT = RULES.jostle * (.7 + Math.random() * .6); const g = onHill(h)[0]; if (g) E.pop(g.x, g.y - .3, "mine!"); }
      }
      for (const z of giants) stepGiant(z, dt);
      // the goats' line near the far end, with a goat following you
      if (E.flock.length && hero.x > E.W - 8) E.speak("pen", E.flock[0]);
      if (!noteT && E.flock.length && hillAt(E.idx(hero.x, hero.y)) && !stretching() && !hillAt(E.idx(hero.x, hero.y)).want && !stampedOnce) { noteT = 12; E.say(coarse() ? "A hill spot: tap twice with your other thumb to stamp and raise it." : "A hill spot: press Space twice to stamp and raise it."); }
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // The little giants and Gaia never block, push or bounce the shepherd; they are not walls and nothing here moves you.
    },
    goat(g, dt) {
      if (g.st === "hug") {   // held by a little giant, beside it
        const z = g.hugBy; if (!z || z.st !== "hug") { g.st = "idle"; g.hugBy = null; return true; }
        g.x = z.x + .34 * z.face; g.y = z.y + .04; g.face = -z.face; return true;
      }
      if (g.st === "climb") {   // running to a hill
        const h = g.hill;
        if (!h || !h.want) { g.st = "idle"; g.hill = null; return true; }
        if (Math.hypot(g.x - h.x, g.y - h.y) < .55) { g.st = "onhill"; g.fear = 0; E.pop(g.x, g.y, "up!"); return true; }
        const f = h.field, i = E.idx(g.x, g.y); if (!(f[i] < 1e8)) { g.st = "idle"; g.hill = null; return true; }
        const tg = E.downhill(g, f, h), dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy) || 1, mv = Math.min(d, RULES.climbSpeed * dt * E.groundPace(g));
        E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx);
        return true;
      }
      if (g.st === "onhill") {   // standing on a hill until it sinks
        const h = g.hill; if (!h || !h.want) { g.st = "idle"; g.hill = null; return true; }
        const s = slotFor(h, g), dx = s.x - g.x, dy = s.y - g.y, d = Math.hypot(dx, dy);
        if (d > .01) { const mv = Math.min(d, 2.2 * dt); g.x += dx / d * mv; g.y += dy / d * mv; if (Math.abs(dx) > .03) g.face = Math.sign(dx); }
        g.fear = 0; return true;
      }
      if (g.toHill && g.st === "idle") {   // up again after the stretch's fall: climb the nearest hill
        delete g.toHill;
        let best = null, bd = 1e9; const i = E.idx(g.x, g.y);
        for (const h of hills) if (h.want && h.field[i] < bd) { bd = h.field[i]; best = h; }
        if (best && bd < 1e8) { sendTo(g, best); return true; }
        return false;
      }
      if (g.st !== "fainted") delete g.toHill;
      return false;
    },
    // the one stop: the first time you meet a little giant (its ring plus 2 squares of you with no wall between, or its ring
    // plus 1 square of a goat following you; Persephone version 2's rule)
    meet() {
      if (met || !giants.length) return null;
      const hero = E.hero;
      const z = giants.find(z => (E.dist(z, hero) < ring() + 2 && E.canHear(hero, z)) || E.flock.some(g => E.dist(g, z) < ring() + 1));
      if (!z) return null;
      met = true; return { first: "hug", at: z, rule: "rule" };
    },
    goatArt: (g, key) => g.st === "onhill" && key !== "faint" ? "goatTop" : null,

    // ---------- the opening: fresh dirt with roots in it, by Gaia (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? gaia : null,
      food: () => gaia ? { x: gaia.x0 + .9, y: gaia.y + .2 } : null,
      scent: "rgba(120,84,40,.7)",
      drawFood(f, t) {   // fresh dirt with roots in it (design; drawn in code, AI assumption), sprouting green
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T;
        ctx.save(); ctx.lineWidth = Math.max(1, T / 40); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#6b4626"; ctx.beginPath(); ctx.ellipse(x, y + T * .1, T * .34, T * .15, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#d9c3a0"; ctx.lineWidth = Math.max(1, T / 28);
        for (const [a, b] of [[-.22, .05], [.2, .1], [.02, .16]]) { ctx.beginPath(); ctx.moveTo(x + a * T, y + T * .1); ctx.quadraticCurveTo(x + (a * 1.6) * T, y + (b + .1) * T, x + (a * 1.9) * T, y + (b + .2) * T); ctx.stroke(); }
        ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1, T / 40);
        for (const [a, s] of [[-.14, 1], [.04, 1.2], [.18, .9]]) {
          const sw = Math.sin(t * 3 + a * 20) * T * .03, bx = x + a * T, by = y + T * .02, h = T * .26 * s;
          ctx.fillStyle = "#4f9a3a"; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - T * .1 + sw, by - h * .6, bx + sw, by - h); ctx.quadraticCurveTo(bx + T * .1 + sw, by - h * .6, bx, by); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-faint.png",
        text: all ? "She slept in. Again." : timeUp ? "Gaia's day began before they were all home." : "Just a count."
      };
    },
    // Gaia: "Very slow and very deep. The ground hums under each word." The little giant: "Small, happy, and much too loud."
    // (design page D). AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "hum") {
        const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 7; lg.gain.value = .04; lfo.connect(lg); lg.connect(g.gain); lfo.start(t0); lfo.stop(t0 + .62);
        o.type = "sine"; o.frequency.setValueAtTime([73, 65, 82, 69][n % 4], t0);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.16, t0 + .1); g.gain.exponentialRampToValueAtTime(.0001, t0 + .6); o.start(t0); o.stop(t0 + .62);
        return true;
      }
      if (kind === "boom") {
        o.type = "square"; o.frequency.setValueAtTime(n % 2 ? 330 : 262, t0); o.frequency.exponentialRampToValueAtTime(n % 2 ? 494 : 392, t0 + .08);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.14, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + .14); o.start(t0); o.stop(t0 + .15);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push;
      // the ground: the new floor pack, with round edges (terrain/floors.js, Dec 28). A patch runs on under a wall beside it
      // only where that wall is a hedge: Kelly's Ruined wall and the Broken column have gaps, and a patch under them showed through
      const ground = () => FLOORS.paint(ctx, { T, W, H, path: A.ground.path, on: A.ground.on, kind: (x, y) => { const i = y * W + x; return push.has(i) ? push.under(i) : E.grid[i]; },
        wall: (x, y) => { const i = y * W + x; return E.grid[i] === "wall" && !push.has(i) && (wallArt[i] || { kind: "inside" }).kind === "inside"; } });
      ground();
      // the ripple: floor tiles ride a wave across the maze when Gaia stretches (design: "The floor in a wave"). With the floor pack,
      // each column on the wave is painted again, lifted, inside its own column; walls stay where they are, as before
      if (rippleT > 0 && gaia) for (let x = 0; x < W; x++) {
        const wave = Math.max(0, 1 - Math.abs(Math.abs(x + .5 - gaia.x) - (1 - rippleT / RULES.ripple) * W) / 2.5), lift = wave * T * .14;
        if (lift < .5) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(x * T, -T, T + .5, (H + 2) * T); ctx.clip(); ctx.translate(0, -lift); ground(); ctx.restore();
      }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#5a3f6a"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      if (A.tint) { ctx.fillStyle = A.tint; ctx.fillRect(0, 0, W * T, H * T); }
      drawKit();
      drawHills();
      // the rings round the little giants (design: 1.6 squares): bold when one is up, faint while it digs along underground
      for (const z of giants) {
        ctx.save(); const upNow = z.st !== "under";
        ctx.fillStyle = upNow ? "rgba(194,65,12,.12)" : "rgba(194,65,12,.04)"; ctx.strokeStyle = upNow ? "rgba(194,65,12,.8)" : "rgba(194,65,12,.35)";
        ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .2, T * .16]); ctx.lineDashOffset = -E.time * T * .2;
        ctx.beginPath(); ctx.arc(z.x * T, z.y * T, ring() * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
        if (z.st === "under") drawMound(z);
      }
    },
    drawables() {
      const out = [];
      if (gaia) out.push({ y: gaia.y - .1, d: drawGaia });
      for (const z of giants) if (z.st !== "under") out.push({ y: z.y + .02, d: () => drawGiant(z) });
      return out;
    },
    drawOver() {
      const { ctx, T } = E;
      for (const h of hills) if (h.by === "stamp" && h.want) {   // how long a stamped hill has left
        ctx.save(); ctx.strokeStyle = h.left < 2 && Math.sin(E.time * 14) < 0 ? "rgba(255,255,255,.2)" : "rgba(242,194,48,.95)";
        ctx.lineWidth = Math.max(2, T / 14); ctx.beginPath(); ctx.arc(h.x * T, (h.y - .05) * T, T * .62, -Math.PI / 2, -Math.PI / 2 + 6.283 * h.left / L.hill.up); ctx.stroke(); ctx.restore();
      }
      if (gaia && gaia.pose === "asleep" && E.state === "play") {   // "z" over sleeping Gaia
        ctx.save(); ctx.fillStyle = "rgba(251,246,230,.95)"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30); ctx.textAlign = "center";
        for (let k = 0; k < 2; k++) { const ph = (E.time * .4 + k / 2) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI);
          ctx.font = `800 ${T * (.22 + ph * .2)}px Inter, system-ui, sans-serif`; const zx = (gaia.x + .35 + ph * .5) * T, zy = (gaia.y - .7 - ph * .7) * T; ctx.strokeText("z", zx, zy); ctx.fillText("z", zx, zy); }
        ctx.restore();
      }
    },
    peek: () => ({ gaia: gaia && { x: gaia.x, y: gaia.y, pose: gaia.pose }, scene: scene && { ...scene }, stretching: E && stretching(), met, stampedOnce, rippleT,
      hills: hills.map(h => ({ x: h.x, y: h.y, up: h.up, want: h.want, by: h.by, left: h.left, goats: E ? onHill(h).length : 0 })),
      giants: giants.map(z => ({ x: z.x, y: z.y, st: z.st, t: z.t, cool: z.cool, goat: z.goat ? z.goat.id : null })),
      states: E ? E.goats.map(g => g.st) : [], pushPic: [...pushPic], stamp, actors: { gaia, giants, hills } })
  };

  function drawKit() {   // the pen, the fruit mounds, the root rail and the three kinds of slide (each wall keeps its own picture)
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
  function drawHills() {   // a hill spot is a small flat mound until it rises; risen, the design's labeled stand-in, full size
    const { ctx, T } = E, im = E.art(E.assets.hill);
    for (const h of hills) {
      const x = h.x * T, y = h.y * T, u = h.up;
      ctx.save();
      // the flat spot: a soft dirt patch with a dashed ring, so you can find it to stamp on
      ctx.fillStyle = "rgba(120,86,46,.35)"; ctx.beginPath(); ctx.ellipse(x, y + T * .12, T * .42, T * .2, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(79,45,127,.75)"; ctx.lineWidth = Math.max(1.5, T / 22); ctx.setLineDash([T * .1, T * .08]);
      ctx.beginPath(); ctx.ellipse(x, y + T * .12, T * .44, T * .22, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (im) {
        const s = .45 + .6 * u, w = T * s, lift = T * .18 * u;
        ctx.globalAlpha = .55 + .45 * u;
        E.shadow(x, y + T * .3, T * .45 * (.6 + u * .5));
        E.drawFit(im, x - w / 2, y - w / 2 - lift + T * .05, w, w);
      }
      ctx.restore();
    }
  }
  function penBox() {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === "P") { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
    return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  function drawMound(z) {   // a little giant digging along underground: a small moving bump of earth (AI assumption: drawn in code)
    const { ctx, T } = E, x = z.x * T, y = z.y * T, wob = Math.sin(E.time * 9 + z.hx) * T * .02;
    ctx.save(); ctx.fillStyle = "#7a5230"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1, T / 34);
    ctx.beginPath(); ctx.ellipse(x + wob, y + T * .14, T * .26, T * .12, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#5b3b20"; for (const a of [-.15, .02, .16]) { ctx.beginPath(); ctx.arc(x + a * T + wob, y + T * (.05 + Math.abs(a) * .2), T * .04, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawGiant(z) {   // the design's sketch, until it is drawn: rising out of the floor, hugging, then sinking back
    const { ctx, T } = E, x = z.x * T, foot = (z.y + .3) * T, im = E.art(ASSETS.sprites.giant.frames[0]);
    const k = z.st === "up" ? 1 - Math.max(0, z.t) / RULES.popUp : z.st === "down" ? Math.max(0, z.t) / RULES.dive : 1, h = T * 1.05;
    E.shadow(x, foot, T * .35);
    ctx.save(); ctx.beginPath(); ctx.rect(x - T, foot - T * 2, T * 2, T * 2); ctx.clip();   // only the part above the floor shows
    const yy = foot - h * k, bob = z.st === "hug" ? Math.sin(E.time * 10) * T * .03 : 0;
    if (im) E.drawFit(im, x - h / 2, yy + bob, h, h); else { ctx.fillStyle = "#c2410c"; ctx.beginPath(); ctx.arc(x, yy + h / 2, h * .4, 0, 7); ctx.fill(); }
    ctx.restore();
    if (z.st === "hug") {   // little hearts while it hugs
      ctx.save(); ctx.fillStyle = "#e8335f"; ctx.font = `700 ${T * .3}px Inter, system-ui, sans-serif`; ctx.textAlign = "center";
      const ph = (E.time * .8) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.fillText("♥", x + z.face * T * .2, foot - h - ph * T * .5); ctx.restore();
    }
  }
  function drawGaia() {   // the design's sketch, until she is drawn: asleep (breathing), rising (the stretch scene), stretching
    const { ctx, T } = E, x = gaia.x * T, im = E.art(ASSETS.sprites.gaia.frames[0]);
    const rise = gaia.pose === "rising" && scene ? Math.min(1, scene.t / RULES.scene) : gaia.pose === "stretch" ? 1 : 0;
    const breathe = gaia.pose === "asleep" ? Math.sin(gaia.t * 1.4) * .03 : Math.sin(gaia.t * 3) * .04;
    const s = T * (1.25 + rise * .45) * (1 + breathe), y = (gaia.y + .35) * T - s - rise * T * .2;
    E.shadow(x, (gaia.y + .35) * T, T * .55);
    ctx.save(); if (gaia.pose === "stretch") { ctx.translate(x, y + s); ctx.rotate(Math.sin(gaia.t * 2) * .06); ctx.translate(-x, -(y + s)); }
    if (im) E.drawFit(im, x - s / 2, y, s, s); else { ctx.fillStyle = "#6b3fa0"; ctx.beginPath(); ctx.arc(x, y + s / 2, s * .4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
})();
