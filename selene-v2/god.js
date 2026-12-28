// ============================================================
//  SELENE, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Selene is
//  she/her (the moon goddess); Endymion is the sleeping shepherd she loves.
//  Built from Figma "Greece", pages "Selene · Maze, version 2" (A to E) and "Selene · Pieces".
//  Selene is one of the newer Greek gods: Kelly hasn't said anything about her yet, so every rule below is the design's
//  (AI assumption, not said yes to yet) unless it says Kelly. Kelly's rules that hold here as in every version 2 level:
//   - "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." (Dec 28): neither
//     Endymion nor Selene ever blocks, pushes or bounces the shepherd; Endymion draws goats only;
//   - shrines poof goats into the pen, a long herd drops goats, speech word by word, the one stop, the view looking down.
//  The design's rules (AI assumptions):
//   - the clock: 35 s of moonlight, then 15 s of cloud, round and round; the light dims for 2 s first, as a warning; when the
//     moonlight runs out the view slides to Selene, wherever you are, so you see it happen (the clock and the goats wait);
//   - in the light goats follow you as usual; in the dark they walk to whichever shepherd is closer, you or Endymion, and if it
//     is Endymion they curl up on him and nap; walk up to a napping goat to wake it; napping goats wake one at a time;
//   - Endymion's ring (2 squares): "Walk wide around Endymion"; goats that come into it go to him and nap;
//   - stand in a moonlight pool and every goat within 5 squares comes to you; a pool "pushes back" Endymion (a goat standing
//     in a pool's light is never drawn to him);
//   - wear the white fleece and a pool of light follows you for 15 seconds;
//   - Selene's chariot crosses the sky with one bright patch of moonlight under it; she never touches your goats;
//   - Endymion rolls over now and then; goats on him don't wake up;
//   - the one stop: the first time you meet Endymion, asleep.
//  AI assumptions of this build (not in the design), all in RULES just below: how far a goat looks for the nearer shepherd in
//  the dark (6 steps); a woken goat ignores his ring for 3 s; Selene drifts 7 squares either side of where she starts and
//  stops while the cloud covers her; Endymion's ring pulls goats only once you've met him (the one stop); a goat on its way
//  to him can't be grabbed back on the way (wake it once it naps, or call it with a pool of light); walking right past him
//  wakes a napping goat too; the dark is drawn over the ground only, so you still see the goats ("You can see them. They
//  can't see you."); a small glow round the shepherd in the dark; the cloud scene's length (3 s); napping goats show the
//  fainted pose (no asleep pose is drawn yet); night flowers in the opening are drawn in code.
// ============================================================
window.GOD = (() => {
  // ---------- Selene's numbers: easy to change. Seconds and squares. ----------
  const RULES = {
    warn: 2,             // the light dims this long before a cloud comes (design)
    scene: 3.0,          // the cloud scene: the view rests on Selene (AI assumption)
    wakeGrace: 3,        // a woken goat ignores Endymion's ring this long (AI assumption)
    wakeGap: 0.6,        // napping goats wake one at a time, this far apart (design: "one at a time")
    calledSpeed: 3.0,    // how fast a goat called by the light comes to you (AI assumption)
    poolLight: 1.35,     // how far a pool's light reaches, drawn and for "in the light" (AI assumption)
    fleeceLight: 2.2,    // how far the fleece's light reaches round you (AI assumption)
    heroGlow: 1.0,       // a small glow round you in the dark, so you see where you are (AI assumption)
    seleneRange: 7,      // Selene's chariot drifts this many squares either side of where she starts (AI assumption)
    seleneSpeed: 0.7,
    patch: 1.7,          // the bright patch of moonlight under her chariot (design; size AI assumption)
    roll: 1.2,           // how long Endymion's roll-over lasts (AI assumption)
    think: 0.25          // how often goats look again for the nearer shepherd (AI assumption)
  };
  let E = null, L = null, selene = null, endy = null, pools = [], fleeces = [], wallArt = [], pushPic = new Map();
  let endField = [], heroField = [], fieldT = 0, scene = null, met = false, fleeceT = 0, wakeCool = 0, dark = 0, fog = null;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const cloudy = () => E.phaseId === "cloud";
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula
  const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine";
  const onPool = o => E.grid[E.idx(o.x, o.y)] === "pool";
  const heroLit = () => onPool(E.hero) || fleeceT > 0;
  // a goat is "in the light" when it stands in a pool, or near you while you wear the fleece
  const lit = g => onPool(g) || pools.some(p => Math.hypot(g.x - p.x, g.y - p.y) < RULES.poolLight) || (fleeceT > 0 && E.dist(g, E.hero) < RULES.fleeceLight);
  const R = () => L.endymion.ring;

  // which of Kelly's pictures (and the design's stand-ins) stands on each wall square (design page A)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.moon.walls;
    wallArt = []; pushPic = new Map(); pools = []; fleeces = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "column", src: A.columns[pick(A.columns.length, x, y)] };
      else if (c === "#") { const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1; wallArt[i] = { kind: edge ? "edge" : "inside", src: edge ? A.edge[0] : A.inside[0] }; }
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
      else if (c === "T") pools.push({ i, x: x + .5, y: y + .5 });
      else if (c === "f") fleeces.push({ i, x: x + .5, y: y + .5, taken: false });
    }
  }
  // a slide keeps its picture when it moves (the engine moves one at a time)
  function mapChanged() {
    if (endy) endField = E.distField(endy);
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(3, i % E.W, (i / E.W) | 0)); }
  }
  // where napping goats lie on Endymion (a little pile round him)
  const napSpots = [[-.3, -.08], [.3, -.1], [0, .18], [-.28, .2], [.3, .2], [0, -.25], [-.12, .02], [.14, .05], [-.35, .05], [.36, .05]];
  function napSpot() {
    const n = E.goats.filter(g => g.nap && live(g)).length, s = napSpots[n % napSpots.length];
    return { x: endy.x + s[0], y: endy.y + s[1] };
  }
  function leaveFlock(g) { const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1); }
  function toEndymion(g) { leaveFlock(g); g.st = "lured"; g.nap = false; E.pop(g.x, g.y, "zzz?"); }
  function toYou(g) { leaveFlock(g); g.st = "called"; g.nap = false; }

  return {
    letters: { T: "pool", f: "floor", E: "floor", M: "floor" },
    next: { href: "../gods/", name: "another god" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(14,18,48,.45)",
    rules: RULES,
    phases: Lv => [
      { id: "moon", label: "Moonlight", secs: Lv.moon, bar: "#22306a", pill: "#141d47", flash: "210,225,255" },
      { id: "cloud", label: "Cloud", secs: Lv.cloud, bar: "#2b2b3d", pill: "#17172a", flash: "20,22,50" }
    ],
    parse(c, x, y) {
      if (c === "E") selene = { x: x + .5, y: y + .5, x0: x + .5, dir: 1, pose: 0 };
      if (c === "M") endy = { x: x + .5, y: y + .5, rollT: 0, nextRoll: 0 };
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; fleeceT = 0; wakeCool = 0; dark = 0; fieldT = 0; heroField = [];
      pickWalls();
      if (endy) endy.nextRoll = L.endymion.roll;
      mapChanged();
    },
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !fleeces.some(f => !f.taken && f.i === i) && !(endy && i === E.idx(endy.x, endy.y)),
    pushBodies: () => endy ? [{ x: endy.x, y: endy.y, r: .32 }] : [],
    mapChanged,
    god: () => selene,
    afterOpen() { if (selene) { selene.x = selene.x0; selene.dir = 1; } },

    // ---------- the halves: moonlight, then cloud (design page A, "The cloud cycle") ----------
    phaseEnd(id) {
      if (id === "moon" && selene) { scene = { t: 0 }; E.speak("cloud", selene); return true; }   // the view slides to Selene
      return false;
    },
    phaseStart(id) {
      if (id === "cloud") { E.speak("dark", null); E.say("A cloud covers the moon. In the dark, goats go to whichever shepherd is closer. Stay near a pool of light."); }
      else { E.speak("better", selene); E.say("The moon is back. Goats napping on Endymion need waking one at a time."); }
    },
    scene: () => !!scene,
    stepScene(dt) { scene.t += dt; if (scene.t > RULES.scene) { scene = null; E.nextPhase(); } },
    focus: () => scene && selene ? selene : null,
    barNow: () => scene ? "Cloud now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      const hero = E.hero;
      wakeCool = Math.max(0, wakeCool - dt);
      // the white fleece: walk onto it and a pool of light follows you
      for (const f of fleeces) if (!f.taken && E.idx(hero.x, hero.y) === f.i) {
        f.taken = true; fleeceT = L.fleece.secs; E.puff(f.x, f.y, 8); E.pop(f.x, f.y, "fleece!");
        E.speak("fleece", selene); E.say(`You put on the white fleece: a pool of light follows you for ${L.fleece.secs} seconds.`);
      }
      if (fleeceT > 0 && (fleeceT -= dt) <= 0) { fleeceT = 0; E.say("The fleece's light has gone."); }
      // Selene's chariot drifts across the sky; it stops while the cloud covers her
      if (selene && !cloudy()) {
        selene.x += selene.dir * RULES.seleneSpeed * dt;
        const lo = Math.max(1.5, selene.x0 - RULES.seleneRange), hi = Math.min(E.W - 1.5, selene.x0 + RULES.seleneRange);
        if (selene.x > hi) { selene.x = hi; selene.dir = -1; } else if (selene.x < lo) { selene.x = lo; selene.dir = 1; }
      }
      // Endymion rolls over now and then (goats on him don't wake up)
      if (endy) { endy.rollT = Math.max(0, endy.rollT - dt); if ((endy.nextRoll -= dt) <= 0) { endy.rollT = RULES.roll; endy.nextRoll = L.endymion.roll * (.8 + Math.random() * .4); } }
      // near the far end, with a goat following you
      if (E.flock.length && hero.x > E.W - 8) E.speak("which", E.flock[0]);
      // how far each square is from you, walking as a goat (for the light's call and the dark's choice)
      if ((fieldT -= dt) <= 0 || !heroField.length) { fieldT = RULES.think; heroField = E.distField(hero);
        if (endy && met) for (const g of E.goats) {
          if (!live(g) || g.grace > 0 || lit(g) || E.safeTile(E.tileAt(g.x, g.y))) continue;
          if (!(g.st === "follow" || (g.st === "idle" && !g.nap))) continue;
          const i = E.idx(g.x, g.y), dE = endField[i], dH = heroField[i];
          // the ring: "Walk wide around Endymion"
          if (E.dist(g, endy) < R() && E.canHear(g, endy)) { toEndymion(g); continue; }
          // in the dark goats walk to whichever shepherd is closer
          if (!cloudy()) continue;
          if (dE < dH && dE <= L.endymion.dark) toEndymion(g);
          else if (g.st === "idle" && dH <= L.endymion.dark && dH < dE && !heroLit()) toYou(g);
        }
      }
      // a pool of light (or the fleece): every goat within 5 squares comes to you; napping goats sleep on
      if (heroLit()) for (const g of E.goats) {
        if (!live(g) || g.nap || !(g.st === "idle" || g.st === "lured" || g.st === "scatter")) continue;
        if (heroField[E.idx(g.x, g.y)] <= L.pool.call) { toYou(g); E.pop(g.x, g.y, "baa!"); }
      }
      // Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
      // Endymion and Selene never block, push or bounce the shepherd; they are not walls and nothing here moves you.
    },
    goat(g, dt) {
      const T = E.TUNE, hero = E.hero;
      if (g.nap && g.st === "idle") {   // napping on Endymion: walk up and it wakes, one at a time
        if (wakeCool <= 0 && E.dist(g, hero) < T.pickup && hero.lift < .5) {
          g.nap = false; g.st = "follow"; g.grace = RULES.wakeGrace; g.fear = 0; E.flock.push(g); wakeCool = RULES.wakeGap; E.pop(g.x, g.y, "awake!");
        }
        return true;
      }
      if (g.st === "lured") {   // on its way to Endymion, to nap
        if (!endy) { g.st = "idle"; return true; }
        const tg = E.downhill(g, endField, endy), dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy) || 1;
        const mv = Math.min(d, T.lureSpeed * dt * E.groundPace(g));
        E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx);
        if (E.dist(g, endy) < .7) { const s = napSpot(); g.x = s.x; g.y = s.y; g.st = "idle"; g.nap = true; g.fear = 0; E.pop(g.x, g.y, "zzz"); E.say("A goat curled up on Endymion for a nap. Walk up to it to wake it."); }
        return true;
      }
      if (g.st === "called") {   // the light called it: it comes to you
        const i = E.idx(g.x, g.y);
        if (E.dist(g, hero) < T.pickup) { g.st = "follow"; g.grace = RULES.wakeGrace; E.flock.push(g); E.pop(g.x, g.y, "baa"); return true; }
        if (!(heroField[i] < 1e8) || heroField[i] > L.pool.call + 4) { g.st = "idle"; return true; }   // you went too far
        const tg = E.downhill(g, heroField, hero), dx = tg.x - g.x, dy = tg.y - g.y, d = Math.hypot(dx, dy) || 1;
        const mv = Math.min(d, RULES.calledSpeed * dt * E.groundPace(g));
        E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .05) g.face = Math.sign(dx);
        return true;
      }
      return false;
    },
    // the one stop: the first time you meet Endymion (his ring plus 2 squares of you with no wall between, or his ring plus 1
    // square of a goat following you; Persephone version 2's rule)
    meet() {
      if (met || !endy) return null;
      const m = (E.dist(endy, E.hero) < R() + 2 && E.canHear(E.hero, endy)) || E.flock.some(g => E.dist(g, endy) < R() + 1);
      if (!m) return null;
      met = true; return { first: "zzz", at: endy, rule: "rule" };
    },
    goatArt: (g, key) => g.nap ? "goatNap" : null,

    // ---------- the opening: night flowers by Selene (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? selene : null,
      food: () => selene ? { x: selene.x0 + .7, y: selene.y + .25 } : null,
      scent: "rgba(236,238,255,.75)",
      drawFood(f, t) {   // night flowers (AI assumption: drawn in code), opening white under the moon
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T;
        ctx.save(); ctx.lineWidth = Math.max(1, T / 40); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#3f7a3a"; ctx.beginPath(); ctx.ellipse(x, y + T * .08, T * .3, T * .12, 0, 0, 7); ctx.fill(); ctx.stroke();
        for (const [a, b, s] of [[-.16, -.02, 1], [.12, -.08, .9], [0, .08, .8]]) {
          const cx = x + a * T, cy = y + b * T, r = T * .08 * s * (1 + .08 * Math.sin(t * 2 + a * 9));
          ctx.fillStyle = "#fbfbff"; for (let k = 0; k < 5; k++) { const an = k * 1.2566 + t * .2; ctx.beginPath(); ctx.ellipse(cx + Math.cos(an) * r, cy + Math.sin(an) * r, r * .8, r * .5, an, 0, 7); ctx.fill(); ctx.stroke(); }
          ctx.fillStyle = "#f2c230"; ctx.beginPath(); ctx.arc(cx, cy, r * .45, 0, 7); ctx.fill();
        }
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/goat-faint.png",
        text: all ? "He slept through all of it." : timeUp ? "The moon set." : "Just a count."
      };
    },
    // Selene: "Slow and hushed. A soft harp note on each word." Endymion: "A snore with words in it." (design page D)
    // AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "softharp") {
        const f = [392, 440, 523, 587, 523][n % 5]; o.type = "sine"; o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.09, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + .7); o.start(t0); o.stop(t0 + .72);
        return true;
      }
      if (kind === "snore") {
        const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 18; lg.gain.value = .05; lfo.connect(lg); lg.connect(g.gain); lfo.start(t0); lfo.stop(t0 + .42);
        o.type = "sawtooth"; o.frequency.setValueAtTime(n % 2 ? 78 : 92, t0); o.frequency.linearRampToValueAtTime(n % 2 ? 70 : 84, t0 + .38);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.08, t0 + .08); g.gain.exponentialRampToValueAtTime(.0001, t0 + .4); o.start(t0); o.stop(t0 + .42);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floors = [].concat(A.floor), mud = E.art(A.mud), poolIm = E.art(A.pool);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        const floor = k === "mud" && mud ? mud : E.art(floors[E.tileHash(x, y) % floors.length]);
        if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = "#9aa0b8"; ctx.fillRect(px, py, T + .5, T + .5); }
        if (k === "pool") { if (poolIm) ctx.drawImage(poolIm, px, py, T + .5, T + .5); continue; }
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
        else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#3c4a6a"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      drawKit();
      // the white fleece, lying where it waits
      for (const f of fleeces) if (!f.taken) { const bob = Math.sin(E.time * 2.4 + f.x) * T * .03; E.drawFit(E.art(A.fleece), (f.x - .45) * T, (f.y - .5) * T + bob, T * .9, T * .9); }
      // Endymion's ring ("Walk wide around Endymion")
      if (endy) { ctx.save(); ctx.fillStyle = "rgba(164,60,20,.08)"; ctx.strokeStyle = "rgba(164,60,20,.7)"; ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = -E.time * T * .25;
        ctx.beginPath(); ctx.arc(endy.x * T, endy.y * T, R() * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
      // the bright patch of moonlight under Selene's chariot (moonlight only: the cloud covers her)
      if (selene && !cloudy() && E.state !== "ready") {
        const x = selene.x * T, y = selene.y * T, r = RULES.patch * T, gl = ctx.createRadialGradient(x, y, r * .1, x, y, r);
        if (gl) { gl.addColorStop(0, `rgba(235,240,255,${.42 * (1 - dark)})`); gl.addColorStop(1, "rgba(235,240,255,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
      }
      drawDark();
    },
    drawables() {
      const out = [];
      if (endy) out.push({ y: endy.y - .02, d: drawEndymion });
      if (selene) out.push({ y: selene.y + .3, d: drawSelene });
      return out;
    },
    drawOver() {
      const { ctx, T } = E;
      if (fleeceT > 0) {   // the fleece's light round you, and how long it has left
        const x = E.hero.x * T, y = E.hero.y * T; ctx.save(); ctx.strokeStyle = fleeceT < 3 && Math.sin(E.time * 14) < 0 ? "rgba(255,255,255,.2)" : "rgba(235,240,255,.85)";
        ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .12, T * .1]); ctx.beginPath(); ctx.arc(x, y, RULES.fleeceLight * T, -Math.PI / 2, -Math.PI / 2 + 6.283 * fleeceT / L.fleece.secs); ctx.stroke(); ctx.restore();
      }
      if (endy) {   // zzz over Endymion and the goats napping on him
        const naps = E.goats.filter(g => g.nap && live(g)).length;
        ctx.save(); ctx.fillStyle = "rgba(251,246,230,.95)"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30); ctx.textAlign = "center";
        for (let k = 0; k < 1 + Math.min(2, naps); k++) { const ph = (E.time * .5 + k / 3) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI);
          ctx.font = `800 ${T * (.22 + ph * .18)}px Inter, system-ui, sans-serif`; const zx = (endy.x + .25 + ph * .5) * T, zy = (endy.y - .55 - ph * .7) * T; ctx.strokeText("z", zx, zy); ctx.fillText("z", zx, zy); }
        ctx.restore();
      }
    },
    peek: () => ({ selene: selene && { x: selene.x, y: selene.y }, endymion: endy && { x: endy.x, y: endy.y, rollT: endy.rollT }, scene: scene && { ...scene }, cloudy: E && cloudy(), dark, met,
      fleeceT, fleeces: fleeces.map(f => ({ x: f.x, y: f.y, taken: f.taken })), pools: pools.map(p => ({ x: p.x, y: p.y })), heroLit: E && heroLit(),
      naps: E ? E.goats.filter(g => g.nap && live(g)).length : 0, states: E ? E.goats.map(g => g.nap ? "nap" : g.st) : [], pushPic: [...pushPic], actors: { selene, endy } })
  };

  // the dark: drawn over the ground only (you still see the goats: "You can see them. They can't see you."), with the pools of
  // light, the fleece's light and a small glow round you left open. It dims for RULES.warn seconds before a cloud, as a warning.
  function darkTarget() {
    if (E.state !== "play" && E.state !== "won" && E.state !== "lost") return 0;
    if (scene) return .55 + .45 * Math.min(1, scene.t / RULES.scene);
    if (cloudy()) return 1;
    return E.phaseT < RULES.warn ? .5 * (1 - E.phaseT / RULES.warn) : 0;
  }
  function drawDark() {
    const { ctx, T, W, H } = E, want = darkTarget();
    const dt = Math.max(0, Math.min(.1, E.time - (drawDark.last ?? E.time))); drawDark.last = E.time;
    dark += Math.max(-dt * 2.5, Math.min(dt * 2.5, want - dark));   // eases in and out over about half a second
    if (dark < .01) return;
    const S = 12;
    if (!fog) { fog = document.createElement("canvas"); }
    if (fog.width !== W * S || fog.height !== H * S) { fog.width = W * S; fog.height = H * S; }
    const fx = fog.getContext && fog.getContext("2d"); if (!fx || !fx.createRadialGradient) return;
    fx.globalCompositeOperation = "source-over"; fx.clearRect(0, 0, fog.width, fog.height);
    fx.fillStyle = `rgba(8,10,34,${(.78 * dark).toFixed(3)})`; fx.fillRect(0, 0, fog.width, fog.height);
    fx.globalCompositeOperation = "destination-out";
    const hole = (x, y, r, a) => { const gl = fx.createRadialGradient(x * S, y * S, r * S * .25, x * S, y * S, r * S); if (!gl) return;
      gl.addColorStop(0, `rgba(0,0,0,${a})`); gl.addColorStop(1, "rgba(0,0,0,0)"); fx.fillStyle = gl; fx.beginPath(); fx.arc(x * S, y * S, r * S, 0, 7); fx.fill(); };
    for (const p of pools) hole(p.x, p.y, RULES.poolLight + .25, 1);
    if (fleeceT > 0) hole(E.hero.x, E.hero.y, RULES.fleeceLight + .2, 1);
    else hole(E.hero.x, E.hero.y, RULES.heroGlow, .55);
    fx.globalCompositeOperation = "source-over";
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(fog, 0, 0, W * T, H * T); ctx.restore();
    // the pools glow a soft blue in the dark
    ctx.save(); for (const p of pools) { const x = p.x * T, y = p.y * T, r = RULES.poolLight * T, gl = ctx.createRadialGradient(x, y, r * .1, x, y, r);
      if (!gl) continue; gl.addColorStop(0, `rgba(170,200,255,${.35 * dark})`); gl.addColorStop(1, "rgba(170,200,255,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawKit() {   // the pen, the moon bowls, the silver rope and the three kinds of slide (each wall keeps its own picture)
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
  function drawEndymion() {   // the design's sketch, until he is drawn; he rocks over when he rolls
    const { ctx, T } = E, x = endy.x * T, y = endy.y * T, im = E.art(ASSETS.sprites.endymion.frames[0]);
    E.shadow(x, y + T * .3, T * .45);
    ctx.save(); ctx.translate(x, y);
    if (endy.rollT > 0) { const k = 1 - endy.rollT / RULES.roll; ctx.rotate(Math.sin(k * Math.PI) * .5); if (k > .5) ctx.scale(-1, 1); }
    if (im) E.drawFit(im, -T * .62, -T * .62, T * 1.24, T * 1.24); else { ctx.fillStyle = "#c85a2a"; ctx.beginPath(); ctx.arc(0, 0, T * .45, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawSelene() {   // her chariot in the sky (the design's sketch, until she is drawn), raised over the maze; dim under the cloud
    const { ctx, T } = E, x = selene.x * T, y = (selene.y - .35) * T, im = E.art(ASSETS.sprites.selene.frames[0]);
    const bob = Math.sin(E.time * 1.6) * T * .05;
    ctx.save(); ctx.globalAlpha = cloudy() ? .45 : 1;
    if (selene.dir < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    if (im) E.drawFit(im, x - T * .7, y - T * .7 + bob, T * 1.4, T * 1.4); else { ctx.fillStyle = "#e6e9fb"; ctx.beginPath(); ctx.arc(x, y, T * .5, 0, 7); ctx.fill(); }
    ctx.restore();
  }
})();
