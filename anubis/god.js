// ============================================================
//  ANUBIS's own rule for the placeholder engine: the weighing.
//  AI assumption (spec): "three times a level a great scale appears and every goat is weighed. Calm goats pass the
//  weighing. Scared ones (fear over half) are claimed by Ammit unless the shepherd stands beside them."
//  Each "weighing" event (levels.js) shows the scale for its countdown; when it ends, every goat still out on the map is
//  weighed: fear above GOD.weigh.fear and farther than GOD.weigh.guard tiles from the shepherd, and Ammit claims it.
//  Goats in the pen are safe. The pen opens after the third weighing. A feather of Ma'at calms the goats near you for a
//  few seconds more (GOD.feather). PLACEHOLDER: the scale is drawn as a plain balance with the countdown.
// ============================================================
window.GOD_HOOK = {
  init(PH) { PH.flags.weigh = 0; PH.flags.scaleT = 0; PH.flags.featherT = 0; PH.flags.lastWeigh = null; },
  weighNow(PH) {
    const K = GOD.weigh, f = PH.flags; let pass = 0, lost = 0;
    for (const g of PH.goats) {
      if (!PH.live(g) || PH.tileAt(g.x, g.y) === "pen") continue;
      if (g.fear > K.fear && PH.dist(g, PH.hero) > K.guard) { PH.kill(g, "was claimed by Ammit at the weighing", "ammit"); PH.popBig(g.x, g.y, "Ammit!"); lost++; PH.see("claimed"); }
      else { pass++; PH.pop(g.x, g.y, g.fear > K.fear ? "guarded" : "passes"); if (g.fear > K.fear) PH.see("guarded"); }
    }
    f.weigh++; f.lastWeigh = { pass, lost }; PH.see("weighed");
    PH.say(`Weighing ${f.weigh} of 3: ${pass} goat${pass === 1 ? "" : "s"} passed` + (lost ? `, ${lost} claimed by Ammit.` : ".") + (f.weigh >= 3 ? " The pen is open." : ""));
  },
  event(e, phase, dt, PH) {
    if (e.name !== "weighing") return;
    const f = PH.flags;
    if (f.weigh >= 3) { e.next = null; return; }   // three weighings a level
    if (phase === "start") { f.scaleT = e.dur; PH.see("scale"); }
    if (phase === "tick") f.scaleT = Math.max(0, e.on);
    if (phase === "end") { f.scaleT = 0; this.weighNow(PH); if (f.weigh >= 3) e.next = null; }
  },
  pickup(p, PH) { if (p.type === "feather") { PH.flags.featherT = GOD.feather.secs; PH.see("feather"); } },
  step(dt, PH) {
    const f = PH.flags, K = GOD.feather;
    if (f.featherT > 0) { f.featherT -= dt; for (const g of PH.goats) if (PH.live(g) && PH.dist(g, PH.hero) < K.radius) g.fear = Math.max(0, g.fear - K.calm * dt); }
  },
  penLock(PH) { const n = 3 - (PH.flags.weigh || 0); return n > 0 ? `The pen opens after the third weighing (${n} to go). Keep your goats calm.` : ""; },
  goal(PH) { const f = PH.flags; return f.scaleT > 0 ? `Weighing in ${Math.ceil(f.scaleT)}` : f.weigh >= 3 ? "Weighings done: pen open" : `Weighings ${f.weigh} of 3`; },
  draw(ctx, T, PH) {
    const f = PH.flags, g = PH.god;
    if (f.featherT > 0) PH.ring(PH.hero.x * T, PH.hero.y * T, GOD.feather.radius * T, "#d8cfa8", .05, true, PH.time * T);
    if (!(f.scaleT > 0) || !g) return;
    // PLACEHOLDER: the great scale above Anubis, and a red mark over every goat that would be claimed now
    const x = g.x * T, y = g.y * T - T * 1.9, w = T * .9, tip = Math.sin(PH.time * 3) * T * .08;
    ctx.save(); ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(2, T / 14); ctx.fillStyle = "#e9c46a";
    ctx.beginPath(); ctx.moveTo(x, y - T * .4); ctx.lineTo(x, y + T * .55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w, y - T * .3 + tip); ctx.lineTo(x + w, y - T * .3 - tip); ctx.stroke();
    for (const s of [-1, 1]) { const px = x + s * w, py = y - T * .3 - s * tip; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - T * .25, py + T * .4); ctx.lineTo(px + T * .25, py + T * .4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    PH.label(`weighing in ${Math.ceil(f.scaleT)}`, x, y - T * .7, Math.max(10, T * .26), "#fff", "rgba(120,40,30,.9)");
    for (const o of PH.goats) if (PH.live(o) && PH.tileAt(o.x, o.y) !== "pen" && o.fear > GOD.weigh.fear && PH.dist(o, PH.hero) > GOD.weigh.guard) PH.label("!", o.x * T, (o.y - 1) * T, Math.max(10, T * .3), "#fff", "rgba(200,30,30,.95)");
  }
};
