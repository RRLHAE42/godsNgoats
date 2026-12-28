// ============================================================
//  ATHENA, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD).
//  Built from Figma "Greece", pages "Athena · Maze, version 2" (A to E) and "Athena · Pieces". Athena is she/her.
//  Kelly's rules (Dec 25, her words), kept from the Athena level:
//   - "there's a baby that walks around. Like you can make baby goats walk around"
//   - "a bunch of loom walls... olive hedges... a movable wall... Athena's power up, which coincides with the taunt with the
//     owls" (the design: the clock runs out, she throws her owl from her spear, and its light is everywhere for 15 seconds)
//   - "I'll let you hide the map... obscure it however you need." (the design: you see a little way round you; places you
//     have been stay as a dim outline)
//   - "Her goats don't faint, but they have babies, and then the babies wander around away from their mother, so you have to
//     collect them separately."
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't." So
//   Arachne and Athena never block or push you. The Gorgon is a statue in the wall (the design's piece: it blocks), not a
//   creature in the lane.
//  The design's (AI assumptions, not said yes to yet): 35 s dark and 15 s owl light, round and round; the weaving looms slide
//  when the owl comes and back when it goes, never onto anyone; the olive sapling opens the pen; feathers draw a golden trail;
//  the Gorgon's gaze turns goats to stone for 3 s; Arachne spins one more web every 16 s; kids scare easily and can faint;
//  nothing kills a goat; the one stop is the first time you meet Arachne.
//  AI assumptions of this build (not in the design): the owl's light does not stay remembered once the dark comes back ("You
//  saw it. Now remember it."); a scared adult Angora doesn't faint: it stops, startled, for 1.5 s and drops out of your herd;
//  a goat that brushes past Arachne is caught in her silk for 2.5 s and drops out of your herd (then 6 s before she can catch
//  it again); in the opening the goat nearest the gate is startled by the bang instead of fainting; the bowl of olives by
//  Athena (drawn in code); the owl scene's timings (3 s); the opening is not dark, so you can watch the goats run.
// ============================================================
window.GOD = (() => {
  let E = null, L = null, C = null;
  let athena = null, athenaHome = new Set(), arachne = null, statues = [], slots = [], pending = new Set(), wallArt = [];
  let seen = null, fog = null, lit = 0, scene = null, owl = null, met = false, saidOwl = false, saidDark = false;
  let sapling = null, carrying = false, planted = false, agora = null, feathers = [], route = null;
  let webNext = 0, spun = 0, moms = [], kidsBorn = 0, startled = null, penBoxL = null, gateFx = 0;
  const N4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const owlOn = () => E.phaseId === "owl";
  const live = g => g.st !== "dead" && g.st !== "saved" && g.st !== "shrine";
  const ctr = i => ({ x: i % E.W + .5, y: ((i / E.W) | 0) + .5 });
  const tileOf = o => E.idx(o.x, o.y);

  // which of Kelly's pictures stands on each wall square (the design's formula; see assets.js)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.dark.walls, pick = (list, x, y) => list[(x * 7 + y * 13 + (x * y) % 5) % list.length];
    wallArt = [];
    const zs = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x], i = y * W + x;
      if (c === "X") wallArt[i] = { kind: "x", src: pick(A.x, x, y) };
      else if (c === "Z") { wallArt[i] = { kind: "x", src: A.webbed }; zs.push(i); }
      else if (c === "#") wallArt[i] = (y === 0 || y === H - 1 || x === 0 || x === W - 1) ? { kind: "edge", src: A.edge[0] } : { kind: "inside", src: A.inside[0] };
    }
    if (arachne && zs.length) {   // AI assumption: the webbed loom nearest Arachne is her purple one
      zs.sort((a, b) => E.dist(ctr(a), arachne) - E.dist(ctr(b), arachne)); wallArt[zs[0]].src = A.purple;
    }
  }
  const mapChanged = () => {};

  // ---------- the weaving looms: W shut and V open in the dark; they swap in owl light, never onto anyone ----------
  function occupied(i) {
    const c = ctr(i), near = (o, r) => o && Math.abs(o.x - c.x) < .5 + r && Math.abs(o.y - c.y) < .5 + r;
    if (near(E.hero, E.TUNE.heroR + .02)) return true;
    for (const g of E.goats) if (live(g) && near(g, E.TUNE.goatR + .02)) return true;
    if (athena && (near(athena, .3) || (athena.ty * E.W + athena.tx) === i)) return true;
    if (arachne && near(arachne, .3)) return true;
    return E.push.has(i);
  }
  function setLooms() {
    const light = owlOn();
    for (const s of slots) {
      const want = (s.letter === "W") === light ? "floor" : "wall";
      if (E.grid[s.i] === want) { pending.delete(s.i); continue; }
      if (want === "floor") { E.grid[s.i] = "floor"; pending.delete(s.i); }
      else if (occupied(s.i)) pending.add(s.i);
      else { E.grid[s.i] = "wall"; pending.delete(s.i); }
    }
  }
  function stepLooms() {
    for (const i of [...pending]) {
      const s = slots.find(o => o.i === i), want = (s.letter === "W") === owlOn() ? "floor" : "wall";
      if (want === "floor") { E.grid[i] = "floor"; pending.delete(i); }
      else if (!occupied(i)) { E.grid[i] = "wall"; pending.delete(i); }
    }
  }

  // ---------- where the feather's golden trail points ----------
  function routeTo() {
    const W = E.W, H = E.H, goal = new Set(); let goatsOnly = false;
    if (!planted) { if (!carrying && sapling) goal.add(sapling.i); else goal.add(agora.i); }
    else if (E.flock.length) { for (let i = 0; i < W * H; i++) if (E.grid[i] === "pen" || E.grid[i] === "shrine") goal.add(i); goatsOnly = true; }
    else for (const g of E.goats) if (live(g) && g.st !== "follow" && !(g.strayT > 0)) goal.add(tileOf(g));
    if (!goal.size) return null;
    const s0 = tileOf(E.hero), prev = new Map([[s0, -1]]), q = [s0];
    const pass = i => goal.has(i) || (goatsOnly ? !E.goatBlocks(E.grid[i]) : !E.heroBlocks(E.grid[i]));
    for (let k = 0; k < q.length; k++) {
      const c = q[k];
      if (goal.has(c)) { const out = []; for (let n = c; n >= 0; n = prev.get(n)) out.push(ctr(n)); return out.reverse(); }
      for (const [dx, dy] of N4) { const n = c + dy * W + dx; if (n >= 0 && n < W * H && !prev.has(n) && pass(n)) { prev.set(n, c); q.push(n); } }
    }
    return null;
  }

  // ---------- the kids ----------
  function bornKid(m) {
    const g = m, K = ATHENA.kids;
    let x = g.x - (g.face || 1) * .45, y = g.y; if (E.goatBlocks(E.tileAt(x, y))) { x = g.x; y = g.y; }
    const kid = { x, y, fear: 0, st: "idle", t: 0, face: -(g.face || 1), grace: 1.5, stuck: 0, id: E.goats.length, kid: true, mother: g, strayT: K.stray, pf: 0 };
    E.goats.push(kid); kidsBorn++;
    E.pop(x, y, "kid!"); E.say("An angora kid! It wanders off away from its mother: go back and collect it on its own. It counts like any goat.");
  }
  function wanderKid(k, dt) {
    const K = ATHENA.kids, W = E.W, mom = k.mother, away = mom && live(mom);
    if (!k.wTo || (k.wT -= dt) <= 0 || E.dist(k, k.wTo) < .06) {
      const c = tileOf(k), here = away ? E.dist(ctr(c), mom) : 0;
      const opts = N4.map(([dx, dy]) => c + dy * W + dx).filter(n => !E.goatBlocks(E.grid[n]) && E.grid[n] !== "pen" && E.grid[n] !== "shrine");
      const far = away && (k.strayT > 0 || here < K.stray2) ? opts.filter(n => E.dist(ctr(n), mom) > here + .01) : [];
      const ok = far.length ? far : opts.filter(n => !away || E.dist(ctr(n), mom) >= Math.min(here, K.stray2) - .01);
      const use = ok.length ? ok : opts;
      k.wTo = use.length ? ctr(use[(Math.random() * use.length) | 0]) : ctr(c); k.wT = k.strayT > 0 ? .8 : 1.2 + Math.random() * 1.8;
    }
    const dx = k.wTo.x - k.x, dy = k.wTo.y - k.y, d = Math.hypot(dx, dy), sp = K.wander * (k.strayT > 0 ? 1.6 : 1);
    if (d > .02) { const mv = Math.min(d, sp * dt * E.groundPace(k)); E.goatMove(k, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .02) k.face = Math.sign(dx); }
  }
  const dropFromFlock = g => { const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1); };

  return {
    letters: { W: "wall", V: "floor", w: "web", Y: "wall", Z: "wall", o: "floor", A: "floor", f: "floor", E: "floor", M: "floor" },
    next: { href: "../hera/", name: "Hera" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(40,10,50,.42)",
    phases: Lv => [
      { id: "dark", label: "Dark", secs: Lv.dark, bar: "#1b2547", pill: "#0e1530", flash: "30,40,110" },
      { id: "owl", label: "Owl light", secs: Lv.owl, bar: "#6e4c0e", pill: "#432d06", flash: "255,220,120" }
    ],
    parse(c, x, y) {
      if (c === "E") athena = { x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, face: 1, pose: 0 };
      if (c === "M") arachne = { x: x + .5, y: y + .5 };
    },
    init(e) {
      E = e; L = E.L; C = ATHENA;
      const W = E.W, H = E.H;
      statues = []; slots = []; pending = new Set(); feathers = []; sapling = null; agora = null; carrying = false; planted = false; route = null;
      scene = null; met = false; saidOwl = false; saidDark = false; lit = 0; spun = 0; webNext = C.webs.every; kidsBorn = 0; startled = null; gateFx = 0;
      seen = new Uint8Array(W * H); if (fog) { fog.width = W * 4; fog.height = H * 4; }
      let px0 = 1e9, py0 = 1e9, px1 = -1, py1 = -1;
      L.map.forEach((r, y) => [...r].forEach((c, x) => {
        const i = y * W + x;
        if (c === "Y") statues.push({ i, x: x + .5, y: y + .5, dir: 0, t: 0, gaze: [], re: 0 });
        if (c === "W" || c === "V") slots.push({ i, letter: c });
        if (c === "o") sapling = { i, x: x + .5, y: y + .5 };
        if (c === "A") agora = { i, x: x + .5, y: y + .5 };
        if (c === "f") feathers.push({ i, x: x + .5, y: y + .5, taken: false });
        if (c === "P") { px0 = Math.min(px0, x); py0 = Math.min(py0, y); px1 = Math.max(px1, x); py1 = Math.max(py1, y); }
      }));
      penBoxL = { x: px0, y: py0, w: px1 - px0 + 1, h: py1 - py0 + 1 };
      for (const s of statues) s.t = .01;   // she looks down a lane at once
      owl = athena ? { st: "perch", x: athena.x + .55, y: athena.y - 1.6, face: 1 } : null;
      // expecting mothers, spread through the herd (AI assumption)
      const n = Math.min(L.kids.mothers, E.goats.length); moms = [];
      for (let k = 0; k < n; k++) { const g = E.goats[Math.floor((k + .5) * E.goats.length / n)]; g.mom = { due: C.kids.dueMin + Math.random() * (C.kids.dueMax - C.kids.dueMin), bleat: -1 }; moms.push(g); }
      pickWalls();
      if (athena) { athenaHome = E.homeAround(athena, C.athena.range); E.pickStep(athena, athenaHome); }
    },
    // the pen gate waits for the olive tree (design). In the opening it is open: the goats shove out of it.
    kindOf: t => t === "pen" && !planted && E && E.state !== "open" ? "fence" : t,
    pushBodies: () => [athena, arachne].filter(Boolean).map(o => ({ x: o.x, y: o.y, r: .32 })),
    pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !slots.some(s => s.i === i),
    mapChanged,
    god: () => athena,
    afterOpen() { if (athena) { athena.px = -1; athena.py = -1; E.pickStep(athena, athenaHome); } },

    // ---------- the halves: dark, then owl light (design page A, "The owl light cycle") ----------
    phaseEnd(id) {
      if (id === "dark" && athena) { scene = { t: 0 }; athena.pose = 0; if (!saidOwl) { saidOwl = true; E.speak("owl", athena); } return true; }
      return false;
    },
    phaseStart(id) {
      setLooms();
      if (id === "owl") {
        E.speak("owllight", null);
        E.say("Owl light! The whole grove is lit, and the weaving looms have slid to their other slots.");
      } else {
        if (owl) owl.st = "home";
        if (!saidDark) { saidDark = true; E.speak("remember", athena); }
        E.say("The owl went home. Dark again: remember what you saw.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) {   // the clock ran out: the view slides to Athena; she strikes her power-up and throws her owl (3 s)
      const t0 = scene.t; scene.t += dt;
      if (t0 < 1.8 && scene.t >= 1.8 && owl) { const s = spear(); Object.assign(owl, { st: "fly", x: s.x, y: s.y }); E.popBig(s.x, s.y, "Hoo!"); E.shake = .2; }
      stepOwl(dt);
      if (scene.t >= C.scene) { scene = null; E.nextPhase(); }
    },
    focus: () => scene && athena ? athena : null,
    barNow: () => scene ? "Owl light now" : "",

    // ---------- every frame of play ----------
    step(dt) {
      const W = E.W, H = E.H, h = E.hero;
      lit += ((owlOn() ? 1 : 0) - lit) * Math.min(1, dt / .25);
      stepLooms(); stepOwl(dt);
      gateFx = Math.max(0, gateFx - dt);
      // the hidden map: mark what the light round you touches (AI assumption: the owl's light is not remembered)
      const r = L.light;
      for (let y = Math.max(0, Math.floor(h.y - r)); y <= Math.min(H - 1, Math.ceil(h.y + r)); y++)
        for (let x = Math.max(0, Math.floor(h.x - r)); x <= Math.min(W - 1, Math.ceil(h.x + r)); x++)
          if (Math.hypot(x + .5 - h.x, y + .5 - h.y) <= r) seen[y * W + x] = 1;
      // Athena walks a few squares round where she started
      if (athena) E.stroll(athena, C.athena.speed, dt, athenaHome);
      // the sapling, the agora and the feathers
      const ht = tileOf(h);
      if (!planted && !carrying && sapling && ht === sapling.i) { carrying = true; E.pop(h.x, h.y, "sapling!"); E.say("You have Athena's olive sapling. Carry it to the agora and plant it to open the pen."); }
      if (!planted && carrying && agora && ht === agora.i) {
        carrying = false; planted = true; gateFx = 1.2;
        E.popBig(agora.x, agora.y, "Planted!"); E.puff(agora.x, agora.y - .3, 10); E.speak("plant", athena);
        E.say("The olive tree has roots. The pen gate is open, and goats calm down in its shade.");
        if (penBoxL) E.puff(penBoxL.x + penBoxL.w, penBoxL.y + 1, 8);
      }
      for (const f of feathers) if (!f.taken && ht === f.i) { f.taken = true; route = { t: C.feather.secs, path: null, re: 0 }; E.pop(f.x, f.y, "feather!"); E.say("An owl feather! A golden trail shows your way for a few seconds."); }
      if (route) { route.t -= dt; if (route.t <= 0) route = null; else if ((route.re -= dt) <= 0) { route.re = .4; route.path = routeTo(); } }
      if (planted) for (const g of E.goats) if (live(g) && g.st !== "fainted" && E.dist(g, agora) < C.shade.radius) g.fear = Math.max(0, g.fear - C.shade.calm * dt);
      // near the far end
      if (h.x > W - 8) { let near = null, nd = 1e9; for (const g of E.goats) if (live(g) && !g.kid) { const d = E.dist(g, h); if (d < nd) { nd = d; near = g; } } if (near && nd < 6) E.speak("nose", near); }
      // the Gorgon statue: turns to look down a new lane; a goat in her gaze is stone for a moment (design)
      const G = C.gorgon;
      for (const s of statues) {
        s.t -= dt; s.re -= dt;
        if (s.t <= 0) {
          for (let k = 1; k <= 4; k++) { const d = (s.dir + k) % 4, [dx, dy] = N4[d], n = s.i + dy * W + dx; if (!E.heroBlocks(E.grid[n])) { s.dir = d; break; } }
          s.t = L.gorgon.turn; s.re = 0;
        }
        if (s.re <= 0) {
          s.re = .2; s.gaze = []; const [dx, dy] = N4[s.dir]; let x = s.i % W, y = (s.i / W) | 0;
          for (let k = 0; k < G.reach; k++) { x += dx; y += dy; const i = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || E.heroBlocks(E.grid[i]) || E.grid[i] === "pen") break; s.gaze.push(i); }
        }
        for (const g of E.goats) {
          if (!live(g) || !["idle", "follow", "scatter", "balk"].includes(g.st) || (g.stoneImm || 0) > 0 || !s.gaze.includes(tileOf(g))) continue;
          dropFromFlock(g); g.st = "stone"; g.t = G.stone; g.fear = 0; E.pop(g.x, g.y, "stone!");
          if (Math.hypot(g.x - h.x, g.y - h.y) < 8) E.say("The Gorgon's gaze turned a goat to stone! It wakes in a moment; go back for it.");
        }
      }
      // Arachne: one more web every 16 s, beside her webbed looms or a web, on a lane (design); goats brushing past her get caught
      if (arachne) {
        if (spun < L.webs.more && (webNext -= dt) <= 0) {
          webNext = C.webs.every; const cand = [], pb = penBoxL;
          for (let i = 0; i < W * H; i++) {
            if (E.grid[i] !== "floor" || i === tileOf(arachne) || (agora && i === agora.i) || (sapling && i === sapling.i) || slots.some(s => s.i === i) || feathers.some(f => f.i === i) || E.push.has(i)) continue;
            const x = i % W, y = (i / W) | 0; if (pb && x <= pb.x + pb.w + 1 && y >= pb.y - 1 && y <= pb.y + pb.h) continue;
            if (N4.some(([dx, dy]) => { const n = i + dy * W + dx, c = L.map[(n / W) | 0][n % W]; return E.grid[n] === "web" || c === "Z"; })) cand.push(i);
          }
          if (cand.length) { const i = cand[(Math.random() * cand.length) | 0]; E.grid[i] = "web"; spun++; const c = ctr(i); E.pop(c.x, c.y, "web!"); if (E.dist(c, h) < 7) E.say("Arachne spun another web. Webs slow everyone."); }
        }
        for (const g of E.goats) {
          if (!live(g) || !["idle", "follow", "scatter"].includes(g.st) || (g.silkImm || 0) > 0 || E.dist(g, arachne) > C.arachne.catch) continue;
          dropFromFlock(g); g.st = "caught"; g.t = C.arachne.hold; E.pop(g.x, g.y, "stuck!");
          E.say("Arachne's silk caught a goat. It wriggles free in a moment.");
        }
      }
      // the kids: an expecting goat that is calm and near you has her kid (Kelly's rule; how is the design's)
      const K = C.kids;
      for (const g of moms) {
        const m = g.mom; if (!m || m.bleat >= 9 || !live(g)) continue;
        if (m.bleat < 0) {
          if (E.dist(h, g) < K.near && (g.st === "idle" || g.st === "follow") && g.fear < 40 && ["floor", "mud", "web"].includes(E.tileAt(g.x, g.y))) m.due -= dt;
          if (m.due <= 0) { m.bleat = 0; dropFromFlock(g); g.st = "bleat"; E.pop(g.x, g.y, "baa-aa!"); }
        }
      }
      for (const g of E.goats) { if ((g.stoneImm || 0) > 0) g.stoneImm -= dt; if ((g.silkImm || 0) > 0) g.silkImm -= dt; }
    },
    goat(g, dt) {
      const h = E.hero;
      if (g.st === "stone") { if ((g.t -= dt) <= 0) { g.st = "idle"; g.stoneImm = C.gorgon.immune; E.pop(g.x, g.y, "phew"); } return true; }
      if (g.st === "caught") { if ((g.t -= dt) <= 0) { g.st = "idle"; g.silkImm = C.arachne.immune; E.pop(g.x, g.y, "free!"); } return true; }
      if (g.st === "bleat") {
        const m = g.mom; m.bleat += dt;
        if (m.bleat >= C.kids.bleat) { m.bleat = 9; g.st = "idle"; g.fear = 0; bornKid(g); }
        return true;
      }
      if (g.st === "balk") { if ((g.t -= dt) <= 0) { g.st = "idle"; g.fear = 40; } return true; }
      if (g.kid) {
        if (g.st !== "fainted") { const d = g.fear - (g.pf ?? g.fear); if (d > 0) g.fear = Math.min(130, g.fear + d * (C.kids.fear - 1)); }
        g.pf = g.fear;
        if (g.strayT > 0) { g.strayT -= dt; if (g.st === "idle") { wanderKid(g, dt); return true; } }
        if (g.st === "idle" && E.dist(g, h) >= E.TUNE.pickup) { wanderKid(g, dt); return true; }
        g.wTo = null; return false;
      }
      // Kelly's rule: the adult Angoras never faint. AI assumption: scared all the way, one stops, startled, and drops out
      if (g.st === "fainted") { g.st = "idle"; g.fear = 40; }
      if (g.fear >= 99 && (g.st === "follow" || g.st === "idle")) { dropFromFlock(g); g.st = "balk"; g.t = C.balk; g.fear = 70; E.pop(g.x, g.y, "eek!"); return true; }
      return false;
    },
    // the one stop: the first time you meet Arachne (from 1.6 squares, design page E)
    meet() {
      if (met || !arachne) return null;
      if (E.dist(arachne, E.hero) >= C.arachne.meet || !E.canHear(E.hero, arachne)) return null;
      met = true; return { first: "web", at: arachne, rule: "rule" };
    },
    goatArt(g, key) {
      if (g.st === "stone") return g.kid ? "kidStone" : "angoraStone";
      if (g.kid) return { faint: "kidFaint", scared: "kidScared", walk: "kidWalk", calm: g.strayT > 0 || g.wTo ? "kidWalk" : "kidIdle" }[key];
      if (g.st === "bleat" && g.mom) return "bleat" + Math.min(5, [0, .5, 1.1, 1.5, 2.1].filter(t => g.mom.bleat >= t).length);
      if (g.st === "caught" || g.st === "balk") return "goatScared";
      return null;
    },

    // ---------- the opening: a bowl of olives by Athena (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? athena : null,
      food: () => {
        // Kelly's rule: her goats don't faint. The goat the engine picks to faint at the bang is startled instead (AI assumption).
        startled = E.goats.find(g => g.bang) || null; if (startled) { delete startled.bang; startled.popped = false; }
        return athena ? { x: athena.x + .7, y: athena.y + .25 } : null;
      },
      scent: "rgba(110,140,50,.6)",
      drawFood(f, t) {
        if (startled && t >= 6.4 && startled.bolt && t < startled.bolt.t0) { startled.fear = 90; if (!startled.popped) { startled.popped = true; E.pop(startled.x, startled.y, "eek!"); } }
        // the olives (AI assumption: drawn in code until Kelly draws them): a clay bowl heaped with green and black olives
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, r = T * .24;
        ctx.save(); ctx.lineWidth = Math.max(1.2, T / 30); ctx.strokeStyle = "#0b0805";
        ctx.fillStyle = "#b5582c"; ctx.beginPath(); ctx.ellipse(x, y, r, r * .5, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
        for (const [a, b, c] of [[-.45, -.05, "#5d7a2a"], [-.15, -.15, "#2a2418"], [.15, -.08, "#6d8a32"], [.42, -.02, "#2a2418"], [0, .02, "#5d7a2a"], [-.28, .05, "#2a2418"], [.28, .06, "#6d8a32"]]) {
          ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + a * r, y + b * r, r * .17, r * .12, .4, 0, 7); ctx.fill(); }
        ctx.fillStyle = "#b5582c"; ctx.beginPath(); ctx.ellipse(x, y, r, r * .16, 0, 0, 7); ctx.stroke();
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/goat/bleat-1.png",
        text: all ? (kidsBorn ? "Plus kids. We lost count of the kids." : "Every Angora home.") : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Athena: "One clean bell on each word"; Arachne: "a tiny thread pluck on each word" (design page D). AI assumption: the notes.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "bell") {
        const f = [880, 988, 1175, 1319, 1175][n % 5]; o.type = "sine"; o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.13, t0 + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + .55); o.start(t0); o.stop(t0 + .57);
        return true;
      }
      if (kind === "thread") {
        const f = [1568, 1397, 1661][n % 3]; o.type = "triangle"; o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f * .8, t0 + .06);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.06, t0 + .003); g.gain.exponentialRampToValueAtTime(.0001, t0 + .09); o.start(t0); o.stop(t0 + .1);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floor = E.art(A.floor[0]), mud = E.art(A.mud);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T, c = L.map[y][x];
        const slot = c === "W" || c === "V";
        if (k === "mud" && mud) ctx.drawImage(mud, px, py, T + .5, T + .5);
        else if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = "#dca85a"; ctx.fillRect(px, py, T + .5, T + .5); }
        if (k === "web") drawStand(A.web, px, py, .86);
        if (slot && k !== "wall") drawStand(A.slot, px, py, .8);
        if (agora && i === agora.i && !planted) drawStand(A.agora, px, py, .92);
        if (k === "wall" && !push.has(i)) {
          if (slot) { E.shadow(px + T / 2, py + T * .88, T * .42); E.drawFit(E.art(A.walls.weave), px - T * .02, py - T * .04, T * 1.04, T * 1.04); }
          else if (c === "Y") drawGorgon(i, px, py);
          else {
            const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] }, im = E.art(w.src);
            if (w.kind === "x") { ctx.fillStyle = "#4b6a33"; ctx.fillRect(px, py + T * .1, T + .5, T * .9); E.shadow(px + T / 2, py + T * .88, T * .42); E.drawFit(im, px - T * .02, py - T * .04, T * 1.04, T * 1.04); }
            else if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#46632f"; ctx.fillRect(px, py, T + .5, T + .5); }
          }
        }
      }
      if (planted && agora) drawTree();
      // the Gorgon's gaze: a pale green-gold stripe down the lane she looks at
      for (const s of statues) for (const i of s.gaze) { ctx.fillStyle = `rgba(200,225,90,${.18 + .07 * Math.sin(E.time * 5)})`; ctx.fillRect((i % W) * T, ((i / W) | 0) * T, T + .5, T + .5); }
      // the pen, shrines and low walls (the kit), and the marble blocks (Kelly's: the movable wall here)
      if (penBoxL) E.drawFit(E.art(A.pen), penBoxL.x * T, penBoxL.y * T, penBoxL.w * T, penBoxL.h * T);
      const used = E.usedShrines;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = E.grid[i], px = x * T, py = y * T;
        if (k === "shrine") {
          if (used.has(i)) { ctx.save(); for (const [r, a] of [[.62, .25], [.48, .45], [.34, .7]]) { ctx.fillStyle = `rgba(255,214,70,${a})`; ctx.beginPath(); ctx.arc(px + T / 2, py + T * .55, T * r, 0, 7); ctx.fill(); } ctx.restore(); }
          drawStand(A.shrine, px, py, .9);
        }
        if (k === "fence") drawStand(A.fence, px, py, .86);
      }
      push.draw(ctx, T, E.art(A.marble));
      if (!planted && E.state !== "open" && penBoxL) drawGateShut();
      if (sapling && !carrying && !planted) { const p = sapling; ctx.save(); ctx.globalAlpha = .9 + .1 * Math.sin(E.time * 4); E.drawFit(E.art(A.sapling), (p.x - .45) * T, (p.y - .5) * T, T * .9, T * .9); ctx.restore(); }
      for (const f of feathers) if (!f.taken) E.drawFit(E.art(A.feather), (f.x - .4) * T, (f.y - .45 + Math.sin(E.time * 3 + f.x) * .04) * T, T * .8, T * .8);
    },
    drawables() {
      const out = [];
      if (athena) out.push({ y: athena.y, d: drawAthena });
      if (arachne) out.push({ y: arachne.y - .01, d: drawArachne });
      if (carrying) out.push({ y: E.hero.y + .02, d: () => { const T = E.T, h = E.hero; E.drawFit(E.art(E.assets.sapling), (h.x + .12) * T, (h.y - 1.05) * T, T * .55, T * .55); } });
      return out;
    },
    drawOver() {
      if (E.state !== "open") drawFog();
      drawRoute();
      drawOwl();
    },
    peek: () => ({ athena: athena && { x: athena.x, y: athena.y }, arachne, owl: owl && { ...owl }, lit, scene: scene && { ...scene }, met, planted, carrying, spun,
      looms: slots.map(s => ({ i: s.i, letter: s.letter, tile: E.grid[s.i] })), pending: [...pending], statues: statues.map(s => ({ i: s.i, dir: s.dir, gaze: s.gaze.slice() })),
      moms: moms.map(g => ({ id: g.id, due: g.mom.due, bleat: g.mom.bleat })), kidsBorn, seen: seen ? seen.reduce((a, b) => a + b, 0) : 0, route: route && { t: route.t, len: route.path ? route.path.length : 0 },
      sapling, agora, feathers, startled: startled && { id: startled.id, fear: startled.fear, st: startled.st } })
  };

  // ---------- drawing helpers ----------
  function drawStand(src, px, py, k) { const T = E.T, s = T * k; E.drawFit(E.art(src), px + (T - s) / 2, py + (T - s) / 2, s, s); }
  function drawGateShut() {   // the pen's gate, shut until the olive tree is planted
    const ctx = E.ctx, T = E.T, p = penBoxL, hx = (p.x + p.w) * T - T * .06, hy = p.y * T + T * .18, len = p.h * T - T * .36, bw = T * .16;
    ctx.save(); ctx.translate(hx, hy); ctx.fillStyle = "#a5642c"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 26);
    ctx.beginPath(); ctx.roundRect(-bw / 2, 0, bw, len, bw / 3); ctx.fill(); ctx.stroke();
    for (const k of [.18, .5, .82]) { ctx.beginPath(); ctx.roundRect(-bw * .9, len * k - bw * .3, bw * 1.8, bw * .6, bw / 4); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  function drawGorgon(i, px, py) {
    const ctx = E.ctx, T = E.T, s = statues.find(o => o.i === i);
    drawStand(E.assets.gorgon, px, py, .96);
    if (s) {   // her eyes: a small gold arrow toward the lane she looks down
      const [dx, dy] = N4[s.dir], cx = px + T / 2 + dx * T * .36, cy = py + T / 2 + dy * T * .36;
      ctx.save(); ctx.fillStyle = "#e4c23a"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(cx + dx * T * .12, cy + dy * T * .12); ctx.lineTo(cx - dy * T * .1, cy + dx * T * .1); ctx.lineTo(cx + dy * T * .1, cy - dx * T * .1); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
  function spear() { return { x: athena.x + .55 * (athena.face || 1), y: athena.y - 1.55 }; }
  function stepOwl(dt) {
    if (!owl || !athena) return;
    const h = E.hero, above = { x: h.x, y: Math.max(.75, h.y - 1.4) }, fly = (to, sp) => { const dx = to.x - owl.x, dy = to.y - owl.y, d = Math.hypot(dx, dy), mv = Math.min(d, sp * dt); if (d > .001) { owl.x += dx / d * mv; owl.y += dy / d * mv; if (Math.abs(dx) > .01) owl.face = Math.sign(dx); } return d - mv < .2; };
    if (owl.st === "fly" && fly(above, 12) && owlOn()) owl.st = "beam";
    if (owl.st === "beam") { owl.x += (above.x - owl.x) * Math.min(1, dt * 6); owl.y += (above.y - owl.y) * Math.min(1, dt * 6); }
    if (owl.st === "home" && fly(spear(), 10)) owl.st = "perch";
    if (owl.st === "perch") { const s = spear(); owl.x = s.x; owl.y = s.y; }
  }
  function drawAthena() {
    const T = E.T, x = athena.x * T, foot = (athena.y + .38) * T;
    const moving = Math.hypot(athena.x - (athena.lx ?? athena.x), athena.y - (athena.ly ?? athena.y)) > .0005;
    if (athena.x < (athena.lx ?? athena.x) - .0005) athena.face = -1; else if (athena.x > (athena.lx ?? athena.x) + .0005) athena.face = 1;
    athena.lx = athena.x; athena.ly = athena.y;
    E.shadow(x, foot - T * .04, T * .4);
    if (scene) {   // her power-up: five frames, then she waits for her owl
      const ctx = E.ctx; ctx.save(); const gl = ctx.createRadialGradient(x, foot - T, T * .2, x, foot - T, T * 1.8); if (gl && gl.addColorStop) { gl.addColorStop(0, "rgba(255,220,120,.55)"); gl.addColorStop(1, "rgba(255,220,120,0)"); ctx.fillStyle = gl; } ctx.beginPath(); ctx.arc(x, foot - T, T * 1.8, 0, 7); ctx.fill(); ctx.restore();
      const f = Math.min(5, 1 + Math.floor(scene.t / .4));
      E.drawFeet(E.sprite("power" + f), x, foot, T * 1.95 * (f >= 4 ? .98 : 1), athena.face < 0);
      return;
    }
    const waiting = owl && owl.st !== "perch";
    E.drawFeet(E.sprite(waiting && !moving ? "athenaWait" : moving && E.state === "play" ? "athenaWalk" : "athena", E.time), x, foot, T * 1.95, athena.face < 0);
    if (owl && owl.st === "perch" && !scene) { const s = spear(); E.drawFeet(E.sprite("owlHome"), s.x * T, (s.y + .25) * T, T * .55, athena.face < 0); }
  }
  function drawArachne() {   // the design's sketch until Kelly draws her
    const T = E.T, x = arachne.x * T, y = arachne.y * T, bob = Math.sin(E.time * 2.5) * T * .04;
    E.shadow(x, y + T * .38, T * .32);
    E.drawFit(E.art(E.assets.arachne), x - T * .55, y - T * .75 + bob, T * 1.1, T * 1.1);
  }
  function drawTree() {   // the olive tree in the agora (the design's labeled placeholder), drawn on the ground under everyone, and its shade
    const ctx = E.ctx, T = E.T, x = agora.x * T, y = agora.y * T;
    ctx.save(); ctx.setLineDash([T * .2, T * .14]); ctx.lineDashOffset = -E.time * T * .3; ctx.strokeStyle = "rgba(70,120,40,.6)"; ctx.lineWidth = Math.max(2, T / 16);
    ctx.fillStyle = "rgba(90,140,60,.10)"; ctx.beginPath(); ctx.arc(x, y, C.shade.radius * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    E.drawFit(E.art(E.assets.tree), x - T * .48, y - T * .48, T * .96, T * .96);
  }
  function drawFog() {
    const W = E.W, H = E.H, T = E.T, h = E.hero, S = 4, ctx = E.ctx;
    if (!fog) { fog = document.createElement("canvas"); fog.width = W * S; fog.height = H * S; }
    if (fog.width !== W * S || fog.height !== H * S) { fog.width = W * S; fog.height = H * S; }
    const fx = fog.getContext("2d"); if (!fx) return;
    fx.globalCompositeOperation = "source-over"; fx.clearRect(0, 0, W * S, H * S);
    const dark = .95, dim = .8, open = .06;
    for (let i = 0; i < W * H; i++) { const a = (seen[i] ? dim : dark) * (1 - lit) + open * lit; fx.fillStyle = `rgba(8,10,32,${a.toFixed(3)})`; fx.fillRect((i % W) * S, ((i / W) | 0) * S, S, S); }
    fx.globalCompositeOperation = "destination-out";
    const hole = (x, y, r) => { const R = r * S, g = fx.createRadialGradient(x * S, y * S, R * .5, x * S, y * S, R * 1.05); if (!g || !g.addColorStop) return; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); fx.fillStyle = g; fx.beginPath(); fx.arc(x * S, y * S, R * 1.05, 0, 7); fx.fill(); };
    hole(h.x, h.y, L.light);
    if (athena && (scene || E.state !== "play")) hole(athena.x, athena.y - .6, 2.4);   // the view on Athena in her scene
    if (owl && owl.st !== "perch") hole(owl.x, owl.y + .4, 1.4);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(fog, 0, 0, W * T, H * T); ctx.restore();
  }
  function drawRoute() {
    if (!route || !route.path || route.path.length < 2) return;
    const ctx = E.ctx, T = E.T, a = Math.min(1, route.t / 1.2);
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "#f2c230"; ctx.lineWidth = Math.max(3, T / 9); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = -E.time * T * 1.2; ctx.shadowColor = "rgba(255,210,80,.9)"; ctx.shadowBlur = T * .3;
    ctx.beginPath(); route.path.forEach((p, k) => k ? ctx.lineTo(p.x * T, p.y * T) : ctx.moveTo(p.x * T, p.y * T)); ctx.stroke(); ctx.restore();
  }
  function drawOwl() {
    if (!owl || owl.st === "perch") return;
    const ctx = E.ctx, T = E.T, x = owl.x * T, y = owl.y * T;
    if (owl.st === "beam") {   // its eyes beam light down
      ctx.save(); const g = ctx.createLinearGradient(x, y, x, y + T * 1.8); if (g && g.addColorStop) { g.addColorStop(0, "rgba(255,226,130,.55)"); g.addColorStop(1, "rgba(255,226,130,0)"); ctx.fillStyle = g; } ctx.beginPath(); ctx.moveTo(x - T * .1, y); ctx.lineTo(x + T * .1, y); ctx.lineTo(x + T * .7, y + T * 1.8); ctx.lineTo(x - T * .7, y + T * 1.8); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    const k = owl.st === "beam" ? "owlBeam" : "owlFly";
    E.drawFeet(E.sprite(k, E.time), x, y + T * .55, T * 1.15, owl.face < 0);
  }
})();
