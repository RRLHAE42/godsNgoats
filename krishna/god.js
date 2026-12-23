// ============================================================
//  KRISHNA's own rule for the placeholder engine: the flute, and the pen that waits for Indra's storm to pass.
//  AI assumption (spec): "His flute: every goat on the map walks toward the music." Each flute event (levels.js, hook
//  "flute") sends every idle goat within GOD.flute.reach tiles walking toward Krishna for GOD.flute.secs seconds.
//  "Gather every goat under Govardhan hill while Indra's storm passes, then pen them": the storm is an engine flood
//  that never covers the hill (a safe zone); the pen opens once the first storm is over, and goats under the hill
//  when it ends are calmed.
// ============================================================
window.GOD_HOOK = {
  init(PH) { PH.flags.stormOn = false; PH.flags.stormPassed = false; },
  event(e, phase, dt, PH) {
    if (e.name !== "flute" || phase !== "start" || !PH.god) return;
    let n = 0;
    for (const g of PH.goats) if (g.st === "idle" && PH.dist(g, PH.god) < GOD.flute.reach && PH.dist(g, PH.god) > 1.4) { PH.callGoat(g, PH.god, GOD.flute.secs); n++; }
    PH.see("flute"); if (n) PH.see("flute-call");
    PH.popBig(PH.god.x, PH.god.y, "♪ flute ♪"); PH.say(n ? `Krishna plays his flute. ${n} goat${n > 1 ? "s" : ""} walk toward the music.` : "Krishna plays his flute.");
  },
  step(dt, PH) {
    const f = PH.flags, on = PH.fl.beat >= 0 && PH.fl.e && PH.fl.e.name === "Indra's storm";
    if (on && !f.stormOn) f.stormOn = true;
    if (!on && f.stormOn) {
      f.stormOn = false; f.stormPassed = true; PH.see("storm-passed");
      let n = 0; for (const g of PH.goats) if (PH.live(g) && PH.zone[PH.idx(g.x, g.y)] === "hill") { g.fear = 0; n++; }
      if (n) { PH.see("sheltered"); PH.say(`Indra's storm has passed. ${n} goat${n > 1 ? "s" : ""} sheltered under Govardhan hill. The pen is open.`); }
    }
  },
  penLock(PH) { return PH.flags.stormPassed ? "" : "Gather your goats under Govardhan hill while Indra's storm passes. The pen opens after the storm (AI assumption)."; },
  goal(PH) { return PH.flags.stormPassed ? "Storm passed: pen open" : PH.flags.stormOn ? "Indra's storm!" : "Storm coming"; },
  draw(ctx, T, PH) {   // PLACEHOLDER: Govardhan hill lifted over its shelter while the storm runs
    if (!PH.flags.stormOn) return;
    const t = PH.zone.map((z, i) => z === "hill" ? i : -1).filter(i => i >= 0); if (!t.length) return;
    const xs = t.map(i => i % PH.W), ys = t.map(i => (i / PH.W) | 0), x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, y0 = Math.min(...ys);
    ctx.save(); ctx.fillStyle = "rgba(110,90,60,.85)"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x0 * T - T * .3, y0 * T - T * .2); ctx.quadraticCurveTo((x0 + x1) / 2 * T, y0 * T - T * 1.6, x1 * T + T * .3, y0 * T - T * .2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore(); PH.label("Govardhan hill", (x0 + x1) / 2 * T, y0 * T - T * .7, Math.max(10, T * .26));
  }
};
