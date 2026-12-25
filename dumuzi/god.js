// ============================================================
//  DUMUZI's own rule for the placeholder engine: the shepherd's song, the spring fold, the flip, and the galla.
//  AI assumption (spec): "His shepherd's song: the flock sings back and gathers... Halfway through, the level flips to the
//  underworld... The galla demons come for him and scatter goats as they pass. Pen half the herd in spring with Dumuzi and
//  half below with Geshtinanna."
//  The song (a "hook" event in levels.js): goats within GOD.song.radius of the singer walk to the singer, and goats
//  following you calm down. In spring the pen takes half the herd (rounded up), then it is full. The flip comes halfway
//  through the clock, or GOD.flip.early seconds after the spring half is in: the ground turns to ash (the level's alt
//  ground), dusk falls (a light radius, the mini-map stays), the token becomes Geshtinanna, and a galla rises at each k.
//  Below, the pen takes the rest. A galla that touches a goat scatters it (it runs off), then rests a moment.
//  PLACEHOLDER: the galla rise points are faint dashed rings until the flip.
// ============================================================
window.GOD_HOOK = {
  init(PH) {
    const f = PH.flags; f.below = false; f.half = Math.ceil(PH.goats.length / 2); f.earlyT = null; f.warned = false; f.rise = [];
    for (let y = 0; y < PH.H; y++) for (let x = 0; x < PH.W; x++) if (PH.L.map[y][x] === "k") f.rise.push({ x: x + .5, y: y + .5 });
  },
  saved(PH) { return PH.goats.filter(g => g.st === "saved").length; },
  focus(f, PH) { return f === "galla" ? PH.flags.rise[0] : null; },
  event(e, phase, dt, PH) {
    if (e.name !== "song" || phase !== "start") return;
    const s = PH.god, S = GOD.song, f = PH.flags; if (!s) return;
    PH.see("song"); PH.popBig(s.x, s.y, "♪");
    PH.say(f.below ? "Geshtinanna keeps her brother's song going: the flock sings back and gathers." : "Dumuzi sings his shepherd's song: the flock sings back and gathers.");
    for (const g of PH.goats) {
      if (g.st === "follow") { g.fear = Math.max(0, g.fear - S.calm); PH.pop(g.x, g.y, "♪"); continue; }
      if (g.st === "idle" && g.grace <= 0 && !g.drawn && PH.dist(g, s) < S.radius && PH.dist(g, s) > 1.3) { PH.callGoat(g, s, S.secs); PH.pop(g.x, g.y, "♪"); PH.see("song-call"); }
    }
  },
  step(dt, PH) {
    const f = PH.flags, F = GOD.flip, el = PH.L.time - PH.levelT;
    if (!f.below) {
      const n = this.saved(PH);
      if (n >= f.half && f.earlyT === null) { f.earlyT = F.early; PH.see("fold-full"); PH.say("The spring fold is full: half the herd is in. The galla are coming for Dumuzi!"); }
      if (f.earlyT !== null) f.earlyT -= dt;
      const left = Math.min(PH.L.time / 2 - el, f.earlyT === null ? 1e9 : f.earlyT);
      if (!f.warned && left <= F.warn) { f.warned = true; PH.see("galla-warn"); if (n < f.half) PH.say("The galla are coming for Dumuzi! The level flips to the underworld soon."); }
      if (left <= 0) this.flip(PH);
    }
    // a galla that touches a goat scatters it, then rests a moment
    for (const m of PH.mobs) {
      if (m.kind !== "galla" || m.mode !== "hunt") continue;
      for (const g of PH.goats) {
        if (!PH.live(g) || g.st === "fainted" || g.st === "scatter" || PH.tileAt(g.x, g.y) === "pen" || PH.dist(g, m) > m.K.scatter) continue;
        const i = PH.flock.indexOf(g); if (i >= 0) PH.flock.splice(i, 1);
        g.st = "scatter"; g.spot = PH.scatterSpot(g); g.t = 3; g.fear = Math.min(95, g.fear + 30); g.drawn = false;
        PH.pop(g.x, g.y, "scatter!"); PH.see("galla-scatter"); m.mode = "rest"; m.t = 1.5;
        PH.say("A galla scattered a goat! Walk straight at a galla to drive it back."); break;
      }
    }
  },
  flip(PH) {   // the galla come for Dumuzi; Geshtinanna takes his place, and the steppe turns to the underworld
    const f = PH.flags; f.below = true; PH.see("flip");
    for (let i = 0; i < PH.W * PH.H; i++) if (PH.grid[i] === "floor") PH.grid[i] = "alt";
    if (PH.pushWalls) PH.pushWalls.remap(u => u === "floor" ? "alt" : u);   // pushable walls (Dec 25): the floor they leave behind flips too
    PH.setDark(true, GOD.flip.dusk, 0);
    const g = PH.god; if (g) { g.K = Object.assign({}, g.K, GOD.sister); PH.popBig(g.x, g.y, "Geshtinanna"); }
    PH.say("The galla have taken Dumuzi below. The level flips to the underworld: Geshtinanna takes his place, and the fold takes the rest of your herd.");
    const K = PH.mobCfg("galla");
    f.rise.forEach((p, j) => PH.after(.4 + j * .8, () => { PH.mobs.push({ kind: "galla", K, x: p.x, y: p.y, hx: p.x, hy: p.y, mode: "hunt", t: 0, face: 1, hp: 0, nx: null }); PH.pop(p.x, p.y, "galla!"); PH.see("galla-rise"); }));
  },
  penLock(PH) { const f = PH.flags; return !f.below && this.saved(PH) >= f.half ? "The spring fold is full: half the herd is in. The rest go in below, with Geshtinanna." : ""; },
  goal(PH) {
    const f = PH.flags, n = this.saved(PH);
    if (f.below) return `Below · ${n} of ${PH.goats.length} in the fold`;
    const left = Math.max(0, Math.ceil(Math.min(PH.L.time / 2 - (PH.L.time - PH.levelT), f.earlyT === null ? 1e9 : f.earlyT)));
    return `Spring · fold ${Math.min(n, f.half)} of ${f.half} · flip in ${left}s`;
  },
  drawUnder(ctx, T, PH) {
    if (PH.flags.below) return;
    for (const p of PH.flags.rise) { PH.ring(p.x * T, p.y * T, T * .42, "#3e2f52", .05, true, PH.time * T * .3); PH.label("galla rise", p.x * T, p.y * T + T * .55, Math.max(7, T * .17), "#fff", "rgba(62,47,82,.75)"); }
  }
};
