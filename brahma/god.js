// ============================================================
//  BRAHMA's own rule for the placeholder engine: the lotus bloom.
//  AI assumption (spec): "lotus pads unfold into new paths every 20 seconds, growing out in four directions from his
//  four faces." Each bloom (a levels.js hook event) opens the next lotus group in GOD.bloomOrder for good. Goats are
//  "curious about new paths and wander onto them": idle goats within 5 tiles walk to the new path for 4 seconds.
//  Maya, the hamsa and Madhu and Kaitabha are engine groups, pickups and carriers (levels.js).
// ============================================================
window.GOD_HOOK = {
  init(PH) { PH.flags.bloomI = 0; },
  event(e, phase, dt, PH) {
    if (e.name !== "bloom" || phase !== "start") return;
    const name = GOD.bloomOrder[PH.flags.bloomI]; if (!name) return;
    PH.flags.bloomI++; PH.openGroup(name); PH.see("bloom");
    const tiles = PH.groupTiles[name] || [], dir = { lotusN: "north", lotusE: "east", lotusS: "south", lotusW: "west" }[name];
    if (tiles.length) { const p = PH.ctr(tiles[0]); PH.popBig(p.x, p.y, "Lotus!"); }
    PH.say(`Lotus pads bloom into a new path to the ${dir}.`);
    for (const g of PH.goats) {
      if (g.st !== "idle") continue;
      let best = null, bd = 5; for (const i of tiles) { const p = PH.ctr(i), d = PH.dist(p, g); if (d < bd) { bd = d; best = p; } }
      if (best) { PH.callGoat(g, best, 4); PH.see("curious"); }
    }
  }
};
