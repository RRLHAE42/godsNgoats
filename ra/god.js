// ============================================================
//  RA's own rule for the placeholder engine: day and night, the twelve gates, and Apep at the barque.
//  AI assumption (spec): "By day the sun barque lights the whole map. By night the light shrinks to the barque." Each
//  "night" event (levels.js) turns the engine's darkness on with the light on the barque (the god token) and a small light
//  on the shepherd. At night: goats out of the light grow uneasy (engine), a goat following you out of the light can lose
//  you (GOD.night.lose a second), and goats within GOD.night.call tiles of the barque walk toward its light.
//  "Pass all 12 night gates and pen the goats at dawn": the gates are pickups that only open at night (held by day); the
//  twelfth brings the dawn for good and the pen opens (the engine's pickup clear).
//  "Apep... tries to swallow the barque and its light": at night, when Apep is not after a goat he heads for the barque;
//  if he reaches it the light goes out for GOD.night.eclipse seconds, then he slinks off.
//  PLACEHOLDER: each gate is drawn as a plain doorway with its hour number.
// ============================================================
window.GOD_HOOK = {
  init(PH) { const f = PH.flags; f.night = false; f.nights = 0; f.dawn = false; f.eclipseT = 0; f.callT = 0; PH.pickups.filter(p => p.type === "gate").forEach((p, k) => { p.hour = k + 1; p.held = true; }); },
  lights(PH, on) { const N = GOD.night; if (on) PH.setDark(true, PH.flags.eclipseT > 0 ? .01 : N.light, N.fear, { at: "god", heroR: N.heroLight }); else PH.setDark(false); },
  event(e, phase, dt, PH) {
    if (e.name !== "night") return;
    const f = PH.flags;
    if (phase === "start") {
      if (f.dawn) { e.next = null; e.on = .01; return; }
      f.night = true; f.nights++; this.lights(PH, true); PH.see("night");
      PH.popBig(PH.god.x, PH.god.y, "Night"); PH.say("Night falls. The light shrinks to Ra's barque, and the gates of the Duat open. Stay near the light.");
    }
    if (phase === "end" && f.night) { f.night = false; f.eclipseT = 0; this.lights(PH, false); PH.see("day"); if (!f.dawn) PH.say("Day again. The gates of the night are shut until dark."); }
  },
  pickup(p, PH) {
    if (p.type !== "gate") return;
    PH.see("gate"); const n = PH.hero.items.gate || 0;
    if (n >= 12) {   // the twelfth gate: dawn, for good
      const f = PH.flags; f.dawn = true; f.night = false; f.eclipseT = 0; this.lights(PH, false); PH.see("dawn");
      for (const e of PH.ev) if (e.name === "night") { e.next = null; if (e.on > 0) e.on = .01; }
      PH.popBig(PH.god.x, PH.god.y, "Dawn!");
    }
  },
  step(dt, PH) {
    const f = PH.flags, N = GOD.night, bq = PH.god;
    for (const p of PH.pickups) if (p.type === "gate" && !p.taken) p.held = !f.night;
    if (!f.night || !bq) return;
    if (f.eclipseT > 0 && (f.eclipseT -= dt) <= 0) { f.eclipseT = 0; this.lights(PH, true); PH.say("The barque's light shines again."); }
    // following goats out of the light can lose you in the dark
    for (const g of PH.flock.slice()) if (!PH.inLight(g) && Math.random() < N.lose * dt) {
      PH.flock.splice(PH.flock.indexOf(g), 1); g.st = "idle"; g.grace = 1; PH.pop(g.x, g.y, "baa? (lost in the dark)"); PH.see("lost-dark");
      PH.say("A goat lost you in the dark. Goats find their way to the barque's light.");
    }
    // goats near the barque walk toward its light
    if ((f.callT -= dt) <= 0 && f.eclipseT <= 0) { f.callT = 1;
      for (const g of PH.goats) if (g.st === "idle" && g.grace <= 0 && !g.drawn && PH.dist(g, bq) < N.call && PH.dist(g, bq) > 1.4) { PH.callGoat(g, bq, 4); PH.see("to-light"); } }
    // Apep goes for the barque when he is not after a goat
    for (const m of PH.mobs) {
      if (m.kind !== "apep" || m.mode !== "hunt") continue;
      const near = PH.goats.some(g => PH.live(g) && PH.tileAt(g.x, g.y) !== "pen" && PH.dist(g, m) < m.K.sight && PH.canSee(m, g));
      if (!near && (!m.nx || PH.dist(m.nx, m) < .05)) { const ti = PH.idx(bq.x, bq.y); m.nx = PH.route(m, i => i === ti, i => PH.goatPass(i) && PH.grid[i] !== "shrine", 2000) || m.nx; }
      if (PH.dist(m, bq) < 1 && f.eclipseT <= 0) {
        f.eclipseT = N.eclipse; this.lights(PH, true); PH.see("eclipse"); PH.popBig(bq.x, bq.y, "Apep!");
        PH.say("Apep is swallowing the barque's light! It comes back in a few seconds. Walk at him to drive him off.");
        m.mode = "retreat"; m.from = bq; m.t = N.eclipse + 4; m.nx = null;
      }
    }
  },
  goal(PH) { const f = PH.flags, n = PH.hero.items.gate || 0; return f.dawn ? "Dawn: pen open" : `${f.night ? (f.eclipseT > 0 ? "Eclipse!" : "Night") : "Day"} · gates ${n} of 12`; },
  drawUnder(ctx, T, PH) {   // PLACEHOLDER gates: two posts and a lintel with the hour number; gold at night, grey by day, green once passed
    for (const p of PH.pickups) {
      if (p.type !== "gate") continue;
      const x = p.x * T, y = p.y * T, col = p.taken ? "#4a9a5a" : PH.flags.night ? "#f2c230" : "#9a9080";
      ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 20);
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.rect(x + s * T * .34 - T * .08, y - T * .38, T * .16, T * .74); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.rect(x - T * .46, y - T * .48, T * .92, T * .16); ctx.fill(); ctx.stroke(); ctx.restore();
      PH.label(p.taken ? "✓" : String(p.hour), x, y - T * .62, Math.max(8, T * .22), "#1d1b18", p.taken ? "rgba(190,240,190,.92)" : "rgba(255,236,170,.92)");
    }
  }
};
