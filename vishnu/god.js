// ============================================================
//  VISHNU's own rule for the placeholder engine: his avatars, and the pen that waits for a calm ocean.
//  AI assumption (spec): "Avatars: every 20 seconds he takes a form that changes the map." Each avatar event
//  (levels.js, hook "avatar") takes the next form in GOD.avatars:
//    Matsya  floods the map (the terrain pack's flood beats) and, while the flood lasts, the fish carries stranded
//            goats toward the pen (an engine carrier that only goes out while flags.matsyaT > 0)
//    Kurma   the k tiles become a bridge for 12 seconds (never closing under anyone)
//    Varaha  the sunken u tiles rise for good
//    Vamana  three long strides: the v walls open for 12 seconds
//  "Pen the goats while the ocean is calm": the pen is shut while the churning (a tilt event) runs.
// ============================================================
window.GOD_HOOK = {
  init(PH) { PH.flags.avI = 0; PH.flags.matsyaT = 0; },
  carrierWhen(m) { return PH.flags.matsyaT > 0; },
  step(dt, PH) { PH.flags.matsyaT = Math.max(0, PH.flags.matsyaT - dt); },
  penLock(PH) { return PH.push.on && PH.push.kind === "tilt" ? "The ocean is churning. Pen your goats once it is calm (AI assumption)." : ""; },
  goal(PH) { return (PH.push.on && PH.push.kind === "tilt" ? "Churning: pen shut" : "Ocean calm") + (PH.flags.avatar ? " · " + PH.flags.avatar : ""); },
  event(e, phase, dt, PH) {
    if (e.name !== "avatar" || phase !== "start") return;
    const name = GOD.avatars[PH.flags.avI++ % GOD.avatars.length], g = PH.god;
    PH.flags.avatar = name; PH.see("avatar:" + name); if (g) PH.popBig(g.x, g.y, name + "!");
    if (name === "Matsya") {
      PH.startEvent({ type: "flood", name: "Matsya's flood", rise: 1.5, hold: 8, fall: 2, fullSay: "The flood is deep. Matsya swims out to stranded goats." });
      PH.flags.matsyaT = 11.5;
      PH.say("Vishnu takes the form of Matsya the fish. The ocean floods the islands!");
    }
    if (name === "Kurma") {
      const t = PH.groupTiles.kurma || []; for (const i of t) PH.setOpen(i, true);
      PH.after(12, () => { for (const i of t) PH.closeTile(i); PH.say("Kurma sinks back into the ocean."); });
      PH.say("Vishnu takes the form of Kurma the tortoise: a bridge for 12 seconds.");
    }
    if (name === "Varaha") { PH.openGroup("sunken"); PH.say("Vishnu takes the form of Varaha the boar and raises the sunken land."); }
    if (name === "Vamana") {
      for (const i of PH.groupTiles.stride || []) PH.tempOpen(i, 12, "floor");
      PH.say("Vishnu takes the form of Vamana: three giant strides open long lanes for 12 seconds.");
    }
  }
};
