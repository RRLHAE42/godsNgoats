// ============================================================
//  HERA, version 2 WITH KELLY'S CHIBI ART (Dec 29, her words: "bring in Hera's level, but with the new chibi art that I dropped
//  in"). The rules are the same as ../hera-v2/god.js; only how Hera, her peacock and the goats are drawn changed (bottom of
//  this file; art/MANIFEST.md says which picture is which, and which are stand-ins).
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
//   (about 3.4 s; later ones show only the peacock, 2 s); the giant eye and the golden apples in the opening are now Kelly's pictures (Dec 28); before that they were
//   drawn in code.
// ============================================================
window.GOD = (() => {
  let E = null, L = null, hera = null, pk = null, heraHome = new Set();
  let trees = [], wallArt = [], pushPic = new Map(), scene = null, met = false, eyeT = 0, eyeX = 0, eyeSeen = false;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const HERA_K = 1.55 / 420, PK_K = .95 / 262;   // the chibi pictures' scale, squares per pixel (drawing, bottom of this file)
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
    next: { href: "../circe-v2/", name: "Circe" },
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
      drawFood(f, t) {   // Kelly's apple pile (AI assumption: her pile for the heap), with a glint
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, r = T * .1, im = E.art(E.assets.applePile);
        ctx.save();
        if (im) E.drawFit(im, x - T * .3, y - T * .38, T * .6, T * .6);
        else { ctx.fillStyle = "#f2c230"; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, 7); ctx.fill(); }
        ctx.globalAlpha = .5 + .5 * Math.sin(t * 6); ctx.fillStyle = "#fffbe6"; ctx.beginPath(); ctx.arc(x - r * .9, y - r * 1.5, r * .28, 0, 7); ctx.fill();
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/chibi/goat/boer-chibi-scared-3-bolts.png",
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
      const { ctx, T, W, H } = E, A = E.assets, push = E.push;
      FLOORS.engine(E);   // the ground: the new floor pack, with round edges (terrain/floors.js, Dec 28)
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        if (k !== "wall" || push.has(i)) continue;
        const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] };
        if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(w.src), px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
        else if (w.kind === "tree") {
          const t = trees.find(t => t.i === i), im = E.art(A.tree);
          E.shadow(px + T / 2, py + T * .88, T * .46);
          if (im) E.drawFit(im, px - T * .12, py - T * .22, T * 1.24, T * 1.24); else { ctx.fillStyle = "#4f7f34"; ctx.beginPath(); ctx.arc(px + T / 2, py + T / 2, T * .45, 0, 7); ctx.fill(); }
          if (t && t.apples < L.apples.per) {   // apples left: a little count; a picked-bare tree is dimmed
            if (!t.apples) { ctx.fillStyle = "rgba(60,50,30,.35)"; ctx.beginPath(); ctx.arc(px + T / 2, py + T * .42, T * .5, 0, 7); ctx.fill(); }
            // Kelly's whole apple for each one left, her apple core for each eaten (AI assumption)
            const whole = E.art(A.appleWhole), core = E.art(A.appleCore);
            for (let k2 = 0; k2 < L.apples.per; k2++) { const ai = k2 < t.apples ? whole : core, cx = px + T * (.3 + k2 * .2), cy = py + T * .93;
              if (ai) E.drawFit(ai, cx - T * .1, cy - T * .11, T * .2, T * .2);
              else { ctx.fillStyle = k2 < t.apples ? "#f2c230" : "rgba(11,8,5,.35)"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, T * .07, 0, 7); ctx.fill(); ctx.stroke(); } }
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
    drawOver() {   // Kelly's giant eye over the orchard while it is open: shut -> opening -> open, and back as it shuts
      const showing = eyeOpen() ? Math.min(1, eyeT / .35, (L.eye - eyeT) / .35 + .0001) : scene && pk.scream > 0 ? Math.min(1, (1.4 - pk.scream) / .5) * .6 : 0;
      if (showing <= 0) return;
      const { ctx, T, W } = E, x = Math.max(2, Math.min(W - 2, eyeOpen() ? eyeX : (scene ? pk.x + 2 : E.hero.x))) * T, y = T * .95;
      // which picture (AI assumption on the timing): while the peacock screams it is shut, then opening; once open, shut for
      // the first quarter second, opening to 0.6 s, open, and the same in reverse over its last 0.6 s
      const left = eyeOpen() ? Math.min(eyeT, L.eye - eyeT) : -1;
      const stage = eyeOpen() ? (left < .25 ? 0 : left < .6 ? 1 : 2) : (showing < .35 ? 0 : 1);
      const im = E.art(E.assets.eyeArt[stage]);
      if (!im) return;
      const k = T * 3.6 / 194, w = im.width * k, h = im.height * k;   // one scale for all three, so the eye keeps its size
      ctx.save(); ctx.globalAlpha = .95 * Math.min(1, showing * 1.6);
      ctx.drawImage(im, x - w / 2, y - h * .45, w, h);
      ctx.restore();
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
  // ---------- Kelly's chibi Hera and peacock (Dec 29) ----------
  // One scale per character, whatever the picture: Hera 420 px (crown to sandal) = 1.55 squares, the walking peacock 262 px
  // (crest to feet) = 0.95 squares. Each picture has its feet in the middle, `pad` px above its bottom edge (art/MANIFEST.md).
  // (HERA_K and PK_K are set at the top of this file)
  function drawAt(src, x, foot, k, pad, flip, alpha = 1) {
    const im = E.art(src); if (!im) return false;
    return E.drawFeet(im, x, foot + pad * k * E.T, im.height * k * E.T, flip, alpha);
  }
  // Hera's jealous power-up plays while the view is on her in the eye's first scene (AI assumption: its five pictures
  // over 1.5 s, the last one, her smug look, held to the end of the scene); in later scenes it plays the same way off to one side
  function heraPic() {
    const S = ASSETS.sprites;
    if (scene) { const n = S.heraJealous.frames.length, i = Math.min(n - 1, Math.floor(scene.t / .3)); return { src: S.heraJealous.frames[i], pad: 19 }; }
    return null;
  }
  function drawHera() {
    const { T } = E, x = hera.x * T, foot = hera.y * T + T * .42, S = ASSETS.sprites;
    const moving = Math.hypot(hera.x - (hera.lx ?? hera.x), hera.y - (hera.ly ?? hera.y)) > .0005, left = hera.x < (hera.lx ?? hera.x) - .0005;
    if (moving) hera.flip = left;
    hera.lx = hera.x; hera.ly = hera.y;
    E.shadow(x, foot - T * .04, T * .36);
    const jp = heraPic();
    if (jp) { drawAt(jp.src, x, foot, HERA_K, jp.pad, false); return; }
    if (moving && E.state === "play") { const f = S.heraWalk.frames, i = Math.floor(E.time * S.heraWalk.fps) % f.length; drawAt(f[i], x, foot, HERA_K, 3, !!hera.flip); }
    else drawAt(S.hera.frames[0], x, foot, HERA_K, 3, false);
  }
  // the peacock (AI assumptions): while calm it paces slowly to and fro across its square with its tail down (her slow walk),
  // then stops and fans its tail, blinking now and then (her blink strip); when it screams its tail's eyes open (shut, half,
  // open) as the giant eye opens; while the eye is open it stands fanned, every eye open; as the eye shuts its tail's eyes
  // shut. It is drawn moving, but where it stands for the rules (the pen's mouth, its blue ring) does not change.
  function peacockPose() {
    const S = ASSETS.sprites, fan = S.peacockFan.frames, OPEN = fan[0], HALF = fan[1], SHUT = fan[2];
    if (scene) { if (pk.scream <= 0) return { src: SHUT }; const k = 1.4 - pk.scream; return { src: k < .25 ? SHUT : k < .5 ? HALF : OPEN }; }
    if (eyeOpen()) { const left = L.eye - eyeT; return { src: left < .3 ? SHUT : left < .6 ? HALF : OPEN }; }
    const c = (E.time % 11);
    if (c < 6.5 && E.state === "play") {   // pacing: out 0.3 squares and back, about 3 s each way
      const u = c / 6.5, off = (u < .5 ? u * 2 : 2 - u * 2) * 2 - 1;   // -1 .. 1 .. -1
      const f = S.peacockWalk.frames, i = Math.floor(E.time * S.peacockWalk.fps) % f.length;
      return { src: f[i], dx: off * .3, flip: u >= .5 };
    }
    const t = c - 6.5, blink = (t > 1 && t < 1.35) || (t > 2.9 && t < 3.25);   // two blinks while fanned
    return { src: blink ? ((t > 1.1 && t < 1.25) || (t > 3 && t < 3.15) ? SHUT : HALF) : OPEN };
  }
  function drawPeacock() {
    const { ctx, T } = E, p = peacockPose(), x = (pk.x + (p.dx || 0)) * T, foot = pk.y * T + T * .4;
    const s = pk.scream > 0 ? 1 + .12 * Math.sin(Math.min(1, (1.4 - pk.scream) * 2) * Math.PI) : 1;
    if (pk.scream > 0) {   // the scream: a gold burst behind the peacock
      ctx.save(); const k = 1 - pk.scream / 1.4; ctx.strokeStyle = `rgba(242,194,48,${1 - k})`; ctx.lineWidth = Math.max(2, T / 10);
      for (const r of [1, 1.7, 2.4]) { ctx.beginPath(); ctx.arc(pk.x * T, foot - T * .55, T * r * (.4 + k), 0, 7); ctx.stroke(); } ctx.restore();
    }
    E.shadow(x, foot - T * .02, T * .5);
    drawAt(p.src, x, foot, PK_K * s, 3, !!p.flip);
  }
})();
