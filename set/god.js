// ============================================================
//  SET's own rule for the placeholder engine: the sandstorm.
//  AI assumption (spec): "Sandstorms that hide the map and push the dunes around... Goats get lost in sandstorms. Standing
//  still in a storm makes the goats huddle to you... Pen the goats between storms."
//  Each "sandstorm" event (levels.js) comes with the engine's wind and a dune shift (duneA and duneB swap). While it blows:
//  the light shrinks around the shepherd in a sand tint and the mini-map goes; a following goat more than
//  GOD.storm.keep tiles behind can get lost (GOD.storm.lose a second); standing still GOD.storm.still seconds makes every
//  goat within GOD.storm.huddle tiles walk to you and calm down; and the pen is shut.
// ============================================================
window.GOD_HOOK = {
  init(PH) { PH.flags.storm = false; PH.flags.stillT = 0; PH.flags.storms = 0; },
  event(e, phase, dt, PH) {
    if (e.name !== "sandstorm") return;
    const f = PH.flags;
    if (phase === "start") { f.storm = true; f.storms++; f.stillT = 0; PH.setDark(true, 2.3, 0, { tint: "sand", hideMap: true }); PH.see("sandstorm"); }
    if (phase === "end") { f.storm = false; PH.setDark(false); PH.see("storm-passed"); }
  },
  step(dt, PH) {
    const f = PH.flags, K = GOD.storm, h = PH.hero;
    if (!f.storm) return;
    // goats lost in the storm
    for (const g of PH.flock.slice()) if (PH.dist(g, h) > K.keep && Math.random() < K.lose * dt) {
      PH.flock.splice(PH.flock.indexOf(g), 1); g.st = "scatter"; g.spot = PH.scatterSpot(g); g.t = 3; PH.pop(g.x, g.y, "lost!"); PH.see("storm-lost");
      PH.say("A goat got lost in the storm. Stand still and the goats near you huddle to you.");
    }
    // stand still and they huddle to you
    f.stillT = Math.hypot(h.vx, h.vy) < .3 ? f.stillT + dt : 0;
    if (f.stillT >= K.still) {
      let n = 0;
      for (const g of PH.goats) {
        if (!PH.live(g) || PH.tileAt(g.x, g.y) === "pen" || PH.dist(g, h) > K.huddle) continue;
        g.fear = Math.max(0, g.fear - K.calm * dt);
        if ((g.st === "idle" || g.st === "scatter") && PH.dist(g, h) > .9 && !g.drawn) { PH.callGoat(g, h, 3); n++; }
      }
      PH.see("huddle"); if (n) { PH.see("huddle-call"); PH.pop(h.x, h.y, "huddle!"); }
    }
  },
  penLock(PH) { return PH.flags.storm ? "Sandstorm! The pen is shut until the storm passes: pen your goats between storms." : ""; },
  goal(PH) { const f = PH.flags; return f.storm ? (f.stillT >= GOD.storm.still ? "Storm: huddling" : "Sandstorm: pen shut") : "Between storms: pen open"; },
  draw(ctx, T, PH) { if (PH.flags.storm && PH.flags.stillT >= GOD.storm.still) PH.ring(PH.hero.x * T, PH.hero.y * T, GOD.storm.huddle * T, "#c98f4e", .05, true, PH.time * T); }
};
