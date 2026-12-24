// ============================================================
//  HANUMAN's own rule for the placeholder engine: his leaps.
//  AI assumption (spec): "He leaps across the maze." Every L.god.leap seconds he leaps to a path at least 5 tiles
//  away (never into the pen), with a puff where he lands. The hill and the wind are engine events (levels.js);
//  Kelly's radio-or-cane rule is the engine's charm (levels.js, clear.charm).
// ============================================================
window.GOD_HOOK = {
  init(PH) { PH.flags.leapT = PH.L.god && PH.L.god.leap || PH.god.K.leap; },
  step(dt, PH) {
    const g = PH.god; if (!g) return;
    if ((PH.flags.leapT -= dt) > 0) return;
    PH.flags.leapT = g.K.leap;
    const opts = [];
    for (let i = 0; i < PH.W * PH.H; i++) { const p = PH.ctr(i); if (PH.lane(PH.grid[i]) && PH.dist(p, g) >= 5 && !PH.occupied(i)) opts.push(p); }
    if (!opts.length) return;
    const to = opts[(Math.random() * opts.length) | 0];
    PH.popBig(g.x, g.y, "Leap!"); PH.placeGod(to.x, to.y); PH.pop(to.x, to.y, "Hanuman lands"); PH.see("leap");
  }
};
