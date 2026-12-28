// ============================================================
//  HERA, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD). Hera is she/her.
//  Built from Figma "Greece", pages "Hera · Maze, version 2" (A to D) and "Hera · Pieces".
//  Kelly's rules (Dec 27 call, her words; may be misheard), kept from the low-fidelity Hera level:
//   - the goats got out to eat Hera's golden apples, "and she was pissed... the apples also like had effects on the goats";
//   - her "Yes": an apple turns a goat gold and brave; a gold goat walks past the peacock; the peacock stands at the pen's
//     mouth; the gold wears off;
//   - one Argus peacock ("Yeah"), all eyes;
//   - "a power up where it screams and produces a giant eye, and then that eye should make your goats be afraid. So I'm making
//     Boer goats this level. Not all the goats faint." (design: "Your Boer goat. Never faints, but it bolts.")
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." Nothing
//   here blocks or pushes the shepherd: not Hera, not the peacock, not the eye.
//  The design's (AI assumptions, not said yes to yet): one steady clock, 35 s calm and 15 s with the eye open, round and round;
//   when calm runs out the view slides over as the peacock screams (the clock and the goats wait); with the eye open, plain
//   goats bolt a few squares away from it and stop, and gold goats keep walking; when it shuts the trees grow their apples
//   back; shrines send gold goats only (plain goats only calm down there); the one stop is the first time you bring goats back
//   past the peacock.
//  AI assumptions of this build: plain goats won't join you while the eye is open; a plain goat within 1.8 squares of the
//   peacock balks and runs back 4 squares; gold goats are brave (nothing scares them); a scare that would make a fainting goat
//   faint (running, a thud) makes a Boer goat bolt 4 squares instead; a goat that follows you within 1.5 squares of a tree eats
//   one of its 3 apples; Hera strolls 3 steps around where she starts; the first eye's scene shows Hera, then the peacock
//   (about 3.4 s; later ones show only the peacock, 2 s); the giant eye, its look and the golden apples in the opening are
//   drawn in code.
// ============================================================
window.GOD = (() => {
  let E = null, L = null, hera = null, pk = null, heraHome = new Set();
  let trees = [], wallArt = [], pushPic = new Map(), scene = null, met = false, eyeT = 0, eyeX = 0, eyeSeen = false;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const eyeOpen = () => E.phaseId === "eye";
  const gold = g => (g.goldT || 0) > 0;
  const live = g => g.st !== "dead" && g.st !== "saved";
  const pick = (n, x, y) => (x * 7 + y * 13 + (x * y) % 5) % n;   // the design's formula

  // which of Kelly's pictures stands on each wall square (design page A, "Which picture goes on which square")
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.calm.walls;
    wallArt = []; trees = []; pushPic = new Map();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "column", src: A.columns[pick(A.columns.length, x, y)] };
      else if (c === "A") { wallArt[i] = { kind: "tree" }; trees.push({ i, x: x + .5, y: y + .5, apples: L.apples.per }); }
      else if (c === "#") wallArt[i] = { kind: y === 0 || y === H - 1 || x === 0 || x === W - 1 ? "edge" : "inside", src: (y === 0 || y === H - 1 || x === 0 || x === W - 1) ? A.edge[0] : A.inside[0] };
      else if (c === "I") pushPic.set(i, pick(A.push.length, x, y));
    }
  }
  // a slide keeps its picture when it moves (the engine moves one at a time)
  function mapChanged() {
    if (!E.push) return;
    const now = new Set(E.push.list()), gone = [...pushPic.keys()].filter(i => !now.has(i)), added = [...now].filter(i => !pushPic.has(i));
    if (gone.length === 1 && added.length === 1) { pushPic.set(added[0], pushPic.get(gone[0])); pushPic.delete(gone[0]); }
    else { for (const i of gone) pushPic.delete(i); for (const i of added) pushPic.set(i, pick(6, i % E.W, (i / E.W) | 0)); }
  }

  // a goat bolts: it drops out of your herd and runs along goat paths up to `run` squares, as far from `from` as it can, then stops
  function bolt(g, from, run, why) {
    const W = E.W, s0 = E.idx(g.x, g.y), prv = new Map([[s0, -1]]), dep = new Map([[s0, 0]]), q = [s0];
    let best = s0, bv = -1;
    for (let k = 0; k < q.length; k++) {
      const c = q[k], d = dep.get(c), cx = c % W + .5, cy = ((c / W) | 0) + .5, v = Math.hypot(cx - from.x, cy - from.y) + (E.grid[c] === "shrine" ? -.5 : 0);
      if (d >= 1 && v > bv && E.grid[c] !== "pen") { bv = v; best = c; }
      if (d >= run) continue;
      for (const [dx, dy] of N4) { const n = c + dy * W + dx, nx = cx - .5 + dx, ny = cy - .5 + dy;
        if (nx >= 0 && ny >= 0 && nx < W && ny < E.H && !prv.has(n) && !E.goatBlocks(E.grid[n]) && !(E.push && E.push.has(n))) { prv.set(n, c); dep.set(n, d + 1); q.push(n); } }
    }
    const path = []; for (let c = best; c !== -1 && c !== s0; c = prv.get(c)) path.unshift({ x: c % W + .5, y: ((c / W) | 0) + .5 });
    const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
    g.st = "bolt"; g.path = path; g.t = 3.5; g.eatT = 0;
    if (why) E.pop(g.x, g.y, why);
  }

  return {
    letters: { A: "wall", E: "floor", M: "floor" },
    next: { href: "../gods/", name: "another god" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(18,30,58,.42)",
    phases: Lv => [
      { id: "calm", label: "Calm", secs: Lv.calm, bar: "#1d3b18", pill: "#0f240c", flash: "255,214,90" },
      { id: "eye", label: "Eye open", secs: Lv.eye, bar: "#243f66", pill: "#13263f", flash: "70,110,190" }
    ],
    parse(c, x, y) {
      if (c === "E") hera = { x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1 };
      if (c === "M") pk = { x: x + .5, y: y + .5, scream: 0 };
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; eyeT = 0; eyeSeen = false;
      pickWalls();
      if (hera) { heraHome = E.homeAround(hera, L.hera.range); E.pickStep(hera, heraHome); }
      for (const g of E.goats) { g.goldT = 0; g.eatT = 0; }
    },
    pushBodies: () => hera ? [{ x: hera.x, y: hera.y, r: .3 }] : [],
    mapChanged,
    god: () => hera,
    afterOpen() { if (hera) { hera.px = -1; hera.py = -1; E.pickStep(hera, heraHome); } for (const g of E.goats) { g.goldT = 0; g.eatT = 0; } },
    // design: "Shrine: for gold goats only"
    shrineTakes: g => gold(g),

    // ---------- the halves: calm, then the eye open (design page A, "The eye open cycle") ----------
    phaseEnd(id) {
      if (id === "calm" && pk) { scene = { t: 0, first: !eyeSeen }; eyeSeen = true; if (scene.first) E.speak("darling", hera); return true; }
      return false;
    },
    phaseStart(id) {
      if (id === "eye") {   // the giant eye opens over the orchard: plain goats bolt a few squares away from it and stop
        eyeT = 0; eyeX = E.hero.x;
        let n = 0;
        for (const g of E.goats) {
          if (!live(g) || gold(g) || g.st === "shrine" || g.st === "penned" || E.tileAt(g.x, g.y) === "pen") continue;
          bolt(g, { x: eyeX, y: -2 }, L.bolt, "eek!"); g.fear = 70; n++;
        }
        E.speak("scree", null);
        E.say(n ? `SCREE! The giant eye is open and ${n} plain goat${n === 1 ? "" : "s"} bolted. Gold goats keep walking.` : "SCREE! The giant eye is open. Gold goats keep walking.");
      } else {   // the eye shuts and the herd settles; the trees grow their apples back
        for (const t of trees) t.apples = L.apples.per;
        E.speak("veg", hera);
        E.say("The eye shut. The apple trees grew their apples back.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) {
      const t0 = scene.t; scene.t += dt;
      const at = scene.first ? 1.6 : .3, end = scene.first ? 3.4 : 2;
      if (t0 < at && scene.t >= at) { pk.scream = 1.4; E.shake = .45; E.popBig(pk.x + 1.6, pk.y - .3, "SCREE!"); }
      if (scene.t > end) { scene = null; E.nextPhase(); }
    },
    focus: () => scene ? (scene.first && scene.t < 1.6 && hera ? hera : pk) : null,
    barNow: () => scene ? "Eye open now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      if (pk) pk.scream = Math.max(0, pk.scream - dt);
      if (eyeOpen()) { eyeT += dt; eyeX += (E.hero.x - eyeX) * Math.min(1, dt * 1.5); }
      if (hera) E.stroll(hera, L.hera.speed, dt, heraHome);
      // Kelly's rule: a goat that eats a golden apple turns gold and brave. A goat following you past a tree eats one
      // (AI assumption: within 1.5 squares; a gold goat in its last seconds may eat again).
      const G = L.gold;
      for (const g of E.flock) {
        if (g.eatT > 0 || (gold(g) && g.goldT > G.blink)) continue;
        const t = trees.find(t => t.apples > 0 && E.dist(g, t) <= G.eat); if (!t) continue;
        t.apples--; g.eatT = 1.2; g.goldT = G.secs; g.fear = 0;
        E.pop(g.x, g.y, "gold!"); E.speak("gift", hera);
        E.say(`A goat ate a golden apple. It's gold and brave for ${G.secs} seconds: it walks past the peacock, and shrines take it.`);
      }
      // Kelly's rule: the gold wears off
      for (const g of E.goats) {
        if (g.eatT > 0) g.eatT = Math.max(0, g.eatT - dt);
        if (g.goldT > 0 && live(g) && (g.goldT -= dt) <= 0) { g.goldT = 0; E.pop(g.x, g.y, "gold gone"); E.say("A goat's gold wore off. Lead it past an apple tree again."); }
      }
      // Kelly's rule: a plain goat won't walk past the peacock at the pen's mouth (AI assumption: it balks and runs back).
      // Gold goats walk right by; so do you.
      if (pk) for (const g of E.goats) {
        if (!live(g) || gold(g) || !(g.st === "follow" || g.st === "idle") || E.tileAt(g.x, g.y) === "pen" || E.dist(g, pk) > L.peacock.balk) continue;
        bolt(g, pk, L.peacock.run, "won't pass!"); g.fear = 60;
        E.say("That goat won't walk past the peacock. Feed it a golden apple first.");
      }
      if (E.flock.length && E.hero.x > E.W - 8) E.speak("expensive", E.flock[0]);
    },
    goat(g, dt, tile) {
      if (g.st === "fainted") { g.st = "idle"; g.fear = 60; g.t = 0; }   // Boer goats never faint (Kelly)
      if (g.st === "bolt") {   // running along its path, then it stands still
        const p = g.path && g.path[0];
        if (!p || (g.t -= dt) <= 0) { g.st = "idle"; g.grace = 1; g.path = null; return true; }
        const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy);
        if (d < .06) { g.path.shift(); return true; }
        const mv = Math.min(d, 4.2 * dt * E.groundPace(g)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .02) g.face = Math.sign(dx);
        return true;
      }
      if (gold(g)) { g.fear = 0; return false; }   // gold and brave: nothing scares a gold goat (AI assumption)
      // a scare that would make a fainting goat faint makes a Boer goat bolt (design: "They don't faint. They bolt.")
      if ((g.st === "follow" || g.st === "idle") && g.fear >= 99) { bolt(g, E.hero, L.bolt, "eek!"); g.fear = 55; E.say("You scared a goat and it bolted. Walk, don't run."); return true; }
      // with the eye open, plain goats won't join you (AI assumption); they stand there, spooked
      if (eyeOpen() && g.st === "idle") { g.fear = Math.max(g.fear - 14 * dt, 56); return true; }
      return false;
    },
    // the one stop: the first time you bring goats back past the peacock (design page B, screen 10)
    meet() {
      if (met || !pk || !E.flock.length) return null;
      if (E.dist(E.hero, pk) > L.peacock.balk + 2.6 || !E.canHear(E.hero, pk)) return null;
      met = true; return { first: "see", at: pk, rule: "rule" };
    },
    goatArt(g, key) {
      if (g.st === "bolt") return (g.path && g.path.length) || E.state === "open" ? "boltRun" : "boltRears";   // the opening runs them out as "bolt" too
      if (g.eatT > 0) return "appleEat";
      const G = L ? L.gold : { secs: 30, blink: 5 };
      if (gold(g) && !(g.goldT < G.blink && Math.sin(E.time * 14) < 0)) return g.goldT > G.secs - .6 ? "goldTurn" : key === "walk" ? "goldWalk" : "goldIdle";
      return { faint: "boltRears", scared: "goatScared", walk: "goatWalk", calm: "goatIdle" }[key];
    },

    // ---------- the opening (design page B, screens 1 to 4): the goats smell Hera's golden apples ----------
    open: {
      noFaint: true,   // "These are Boer goats. They don't faint. They bolt."
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? hera : null,
      food: () => hera ? { x: hera.x + .7, y: hera.y + .18 } : null,
      scent: "rgba(232,184,48,.65)",
      drawFood(f, t) {   // golden apples in a little heap (AI assumption: drawn in code), with a glint
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, r = T * .1;
        ctx.save(); ctx.lineWidth = Math.max(1, T / 36); ctx.strokeStyle = "#0b0805";
        for (const [a, b] of [[-1, .4], [1, .4], [0, -.5], [-2, .9], [2, .9]]) {
          ctx.fillStyle = "#f2c230"; ctx.beginPath(); ctx.arc(x + a * r * 1.05, y + b * r * 1.5, r, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#3e7a32"; ctx.beginPath(); ctx.ellipse(x + a * r * 1.05 + r * .3, y + b * r * 1.5 - r * .95, r * .35, r * .18, -.5, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = .5 + .5 * Math.sin(t * 6); ctx.fillStyle = "#fffbe6"; ctx.beginPath(); ctx.arc(x - r * .3, y - r * .9, r * .28, 0, 7); ctx.fill();
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goats/goat-bolt-5-runs.png",
        text: all ? "Hera would like her apples back." : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Hera: "A brass note on each"; the peacock: "Three quick stares, one eye at a time" (design page D). AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
      if (kind === "brass") {
        const f = [196, 220, 262, 247, 294][n % 5], lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400;
        o.connect(lp); lp.connect(g); g.connect(AC.destination); o.type = "sawtooth"; o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.12, t0 + .04); g.gain.setValueAtTime(.12, t0 + .16); g.gain.exponentialRampToValueAtTime(.0001, t0 + .3); o.start(t0); o.stop(t0 + .32);
        return true;
      }
      if (kind === "stare") {
        o.connect(g); g.connect(AC.destination); o.type = "square"; o.frequency.setValueAtTime([988, 1175, 1319][n % 3], t0);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.05, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + .07); o.start(t0); o.stop(t0 + .08);
        return true;
      }
      return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floors = [].concat(A.floor), mud = E.art(A.mud);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        const floor = k === "mud" && mud ? mud : E.art(floors[E.tileHash(x, y) % floors.length]);
        if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = "#dacf64"; ctx.fillRect(px, py, T + .5, T + .5); }
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
        else if (w.kind === "tree") {
          const t = trees.find(t => t.i === i), im = E.art(A.tree);
          E.shadow(px + T / 2, py + T * .88, T * .46);
          if (im) E.drawFit(im, px - T * .12, py - T * .22, T * 1.24, T * 1.24); else { ctx.fillStyle = "#4f7f34"; ctx.beginPath(); ctx.arc(px + T / 2, py + T / 2, T * .45, 0, 7); ctx.fill(); }
          if (t && t.apples < L.apples.per) {   // apples left: a little count; a picked-bare tree is dimmed
            if (!t.apples) { ctx.fillStyle = "rgba(60,50,30,.35)"; ctx.beginPath(); ctx.arc(px + T / 2, py + T * .42, T * .5, 0, 7); ctx.fill(); }
            for (let k2 = 0; k2 < L.apples.per; k2++) { ctx.fillStyle = k2 < t.apples ? "#f2c230" : "rgba(11,8,5,.35)"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1;
              ctx.beginPath(); ctx.arc(px + T * (.3 + k2 * .2), py + T * .95, T * .07, 0, 7); ctx.fill(); ctx.stroke(); }
          }
        } else { const im = E.art(w.src); if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#4e6a32"; ctx.fillRect(px, py, T + .5, T + .5); } }
      }
      drawKit();
      // the peacock's watch: a dashed blue ring (plain goats won't come inside it)
      if (pk) { ctx.save(); ctx.strokeStyle = "rgba(47,111,176,.85)"; ctx.fillStyle = "rgba(47,111,176,.08)"; ctx.lineWidth = Math.max(2, T / 16); ctx.setLineDash([T * .2, T * .15]); ctx.lineDashOffset = -E.time * T * .3;
        ctx.beginPath(); ctx.arc(pk.x * T, pk.y * T, L.peacock.balk * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
      // gold goats glow gold
      for (const g of E.goats) if (gold(g) && live(g)) {
        if (g.goldT < L.gold.blink && Math.sin(E.time * 14) < 0) continue;
        const gx = g.x * T, gy = (g.y + .25) * T, gl = ctx.createRadialGradient(gx, gy, T * .05, gx, gy, T * .55);
        if (!gl) continue; gl.addColorStop(0, "rgba(255,214,70,.85)"); gl.addColorStop(1, "rgba(255,214,70,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(gx, gy, T * .55, 0, 7); ctx.fill();
      }
    },
    drawables() {
      const out = [];
      if (hera) out.push({ y: hera.y, d: drawHera });
      if (pk) out.push({ y: pk.y + .05, d: drawPeacock });
      return out;
    },
    drawOver() {   // the giant eye, over the orchard while it is open (drawn in code: no picture of it yet)
      const showing = eyeOpen() ? Math.min(1, eyeT / .35, (L.eye - eyeT) / .35 + .0001) : scene && pk.scream > 0 ? Math.min(1, (1.4 - pk.scream) / .5) * .6 : 0;
      if (showing <= 0) return;
      const { ctx, T, W } = E, x = Math.max(2, Math.min(W - 2, eyeOpen() ? eyeX : (scene ? pk.x + 2 : E.hero.x))) * T, y = T * .95, w = T * 1.7, h = T * .78 * showing;
      ctx.save(); ctx.globalAlpha = .95;
      const glow = ctx.createRadialGradient(x, y, T * .2, x, y, T * 2.2); if (glow) { glow.addColorStop(0, "rgba(242,194,48,.35)"); glow.addColorStop(1, "rgba(242,194,48,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, T * 2.2, 0, 7); ctx.fill(); }
      ctx.lineWidth = Math.max(2, T / 12); ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#2f8a6a";
      ctx.beginPath(); ctx.moveTo(x - w * 1.15, y); ctx.quadraticCurveTo(x, y - h * 2.4, x + w * 1.15, y); ctx.quadraticCurveTo(x, y + h * 2.4, x - w * 1.15, y); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fbf6e6"; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - h * 2, x + w, y); ctx.quadraticCurveTo(x, y + h * 2, x - w, y); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip();
      const look = Math.max(-1, Math.min(1, (E.hero.x * T - x) / (T * 6))) * T * .45;
      ctx.fillStyle = "#1a4fa0"; ctx.beginPath(); ctx.arc(x + look, y, T * .5, 0, 7); ctx.fill();
      ctx.fillStyle = "#e8b830"; ctx.beginPath(); ctx.arc(x + look, y, T * .32, 0, 7); ctx.fill();
      ctx.fillStyle = "#0b0805"; ctx.beginPath(); ctx.arc(x + look, y, T * .17, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + look - T * .08, y - T * .08, T * .06, 0, 7); ctx.fill();
      ctx.restore(); ctx.restore();
    },
    // the autopilot check (/home/user/scripts/forkbot2.js) asks these: lead plain goats to a tree with apples first; a goat
    // set on a shrine to check it is made gold
    bot: {
      goal() {
        if (eyeOpen() || !E.flock.some(g => !gold(g) && !(g.eatT > 0))) return null;
        const near = new Set();
        for (const t of trees) if (t.apples > 0) for (const [dx, dy] of N4) { const n = t.i + dy * E.W + dx; if (!E.goatBlocks(E.grid[n])) near.add(n); }
        return near.size ? i => near.has(i) : null;
      },
      prep(g) { g.goldT = 999; }
    },
    peek: () => ({ hera: hera && { x: hera.x, y: hera.y }, peacock: pk && { x: pk.x, y: pk.y, scream: pk.scream }, scene: scene && { ...scene }, eyeOpen: E && eyeOpen(), eyeT, eyeX, met,
      trees: trees.map(t => ({ x: t.x, y: t.y, apples: t.apples })), gold: E ? E.goats.map(g => +(g.goldT || 0).toFixed(1)) : [], pushPic: [...pushPic], actors: { hera, pk }, bolt, isGold: g => gold(g) })
  };

  function drawKit() {   // the pen, shrines, railings and the six slides (Kelly's pictures; the engine's drawKit draws one sign for every slide)
    const { ctx, T, W, H } = E, A = E.assets, fence = E.art(A.fence), shrine = E.art(A.shrine), pb = E.L && penBox();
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
    const pctx = {   // hands the engine's push-wall drawing each wall's own picture
      set fillStyle(v) { real.fillStyle = v; }, set strokeStyle(v) { real.strokeStyle = v; }, set lineWidth(v) { real.lineWidth = v; },
      fillRect: (...a) => real.fillRect(...a), strokeRect: (...a) => real.strokeRect(...a),
      drawImage(_, x, y, w, h) {
        const fx = (x + T * .02) / T, fy = (y + T * .02) / T; let best = null, bd = 1e9;
        for (const [i, p] of pushPic) { const d = Math.hypot(i % W - fx, ((i / W) | 0) - fy); if (d < bd) { bd = d; best = p; } }
        const im = E.art(pics[best == null ? pick(6, Math.round(fx), Math.round(fy)) : best]);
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
  function drawHera() {
    const { T } = E, x = hera.x * T, foot = hera.y * T + T * .42;
    const moving = Math.hypot(hera.x - (hera.lx ?? hera.x), hera.y - (hera.ly ?? hera.y)) > .0005, flip = hera.x < (hera.lx ?? hera.x) - .0005;
    hera.lx = hera.x; hera.ly = hera.y;
    E.shadow(x, foot - T * .04, T * .36);
    const bob = moving && E.state === "play" ? Math.abs(Math.sin(E.time * 5)) * T * .04 : 0;
    E.drawFeet(E.sprite("hera"), x, foot - bob, T * 1.55, flip);
  }
  function drawPeacock() {
    const { ctx, T } = E, x = pk.x * T, foot = pk.y * T + T * .4, s = pk.scream > 0 ? 1 + .25 * Math.sin(Math.min(1, (1.4 - pk.scream) * 2) * Math.PI) : 1;
    if (pk.scream > 0) {   // the scream: a gold burst behind the peacock
      ctx.save(); const k = 1 - pk.scream / 1.4; ctx.strokeStyle = `rgba(242,194,48,${1 - k})`; ctx.lineWidth = Math.max(2, T / 10);
      for (const r of [1, 1.7, 2.4]) { ctx.beginPath(); ctx.arc(x, foot - T * .4, T * r * (.4 + k), 0, 7); ctx.stroke(); } ctx.restore();
    }
    E.shadow(x, foot - T * .02, T * .55);
    E.drawFeet(E.sprite("peacock"), x - T * .15, foot, T * .95 * s, false);
  }
})();
