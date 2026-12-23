// ============================================================
//  RAVANA's own rule for the placeholder engine: the ten heads.
//  AI assumption (spec): "Ten heads look in ten directions... Must stay out of the sight lines of the ten heads."
//  Ten sight cones (L.cones: len tiles, half-angle in degrees, spin radians a second) turn slowly around Ravana. Walls
//  block their sight. Each lit lamp quiets one head (its cone goes). While the shepherd stands in an open cone, an
//  alarm fills over L.cones.alarm seconds; when it is full, Pushpaka swoops at once (on a goat that follows you).
//  PLACEHOLDER: the cones are drawn as soft orange wedges.
// ============================================================
window.GOD_HOOK = {
  init(PH) { PH.flags.alarm = 0; PH.flags.coneA = 0; },
  heads(PH) { return Math.max(0, 10 - (PH.hero.items.lamp || 0)); },
  seenBy(PH) {
    const g = PH.god, C = PH.L.cones, h = PH.hero; if (!g) return false;
    const d = PH.dist(h, g); if (d > C.len || d < .3) return false;
    const a = Math.atan2(h.y - g.y, h.x - g.x), half = C.half * Math.PI / 180;
    for (let k = 0; k < this.heads(PH); k++) {
      let diff = a - (PH.flags.coneA + k * Math.PI / 5); diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      if (Math.abs(diff) < half) return PH.canSee(g, h);
    }
    return false;
  },
  step(dt, PH) {
    const C = PH.L.cones; PH.flags.coneA += C.spin * dt;
    if (this.seenBy(PH)) { PH.flags.alarm += dt / C.alarm; PH.see("in-sight"); } else PH.flags.alarm = Math.max(0, PH.flags.alarm - dt * .5);
    if (PH.flags.alarm >= 1) {
      PH.flags.alarm = 0; const p = PH.mobs.find(m => m.kind === "pushpaka");
      if (p && p.mode === "perch") { p.t = 0; PH.see("alarm"); PH.say("One of Ravana's heads saw you! Pushpaka swoops on your herd."); PH.popBig(PH.god.x, PH.god.y, "Seen!"); }
    }
  },
  goal(PH) { const n = this.heads(PH); return n ? `${n} head${n > 1 ? "s" : ""} watching` : "All heads quiet"; },
  drawUnder(ctx, T, PH) {
    const g = PH.god, C = PH.L.cones; if (!g) return;
    const half = C.half * Math.PI / 180, alarm = PH.flags.alarm;
    ctx.save();
    for (let k = 0; k < this.heads(PH); k++) {
      const a = PH.flags.coneA + k * Math.PI / 5;
      ctx.fillStyle = `rgba(255,${150 - alarm * 100},40,${.16 + alarm * .2})`;
      ctx.beginPath(); ctx.moveTo(g.x * T, g.y * T); ctx.arc(g.x * T, g.y * T, C.len * T, a - half, a + half); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
};
