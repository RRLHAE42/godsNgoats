// ============================================================
//  TERRAIN PACK  —  one shared set of ground for every god's land.
//  Two groups, as Kelly set them out: LANES you move along (each with a
//  speed for the shepherd and for the herd), and OBSTACLES that block.
//  "Anything labeled pond has a wall around it and is really supposed to be an
//  obstacle unless it's frozen over" (Kelly). Speeds are multipliers on normal pace.
//  Each level picks its LAND, which says which tile art it draws for each kind.
//  Source of each rule: K = Kelly said it; AI = AI assumption.
// ============================================================
(function () {
  const B = "blocks";
  const lanes = {
    // kind:            shepherd, herd,  source
    "path":            { hero: 1,   herd: 1,   src: "K" },
    "grassland":       { hero: 1,   herd: 1,   src: "AI" },
    "forest-floor":    { hero: 1,   herd: 1,   src: "AI" },
    "mountain-path":   { hero: .85, herd: .85, src: "AI" },
    "mud":             { hero: .5,  herd: .5,  src: "K" },   // "the mud slows everything down"
    "ice":             { hero: 1.5, herd: 1.5, src: "K" },   // "the ice speeds everything up"
    "frozen-pond":     { hero: 1,   herd: 1,   src: "K", slide: true },  // "when the pond is iced over, you can actually walk over it"
    "quicksand":       { hero: .3,  herd: .3,  src: "AI" },
    "hardened-lava":   { hero: 1,   herd: 1,   src: "AI" },
    "potato-bare":     { hero: 1,   herd: 1,   src: "K" },
    "potato-planted":  { hero: 1,   herd: 1,   src: "AI" },
    "potato-sprouting":{ hero: 1,   herd: 1,   src: "AI" },
    "potato-grown":    { hero: .6,  herd: .6,  src: "AI" },
    "potato-overgrown":{ hero: .3,  herd: B,   src: "K" },   // it blocks; only the llamas can mow it (AI: the shepherd wades slowly)
    "water-partial":   { hero: .5,  herd: .5,  src: "K" },   // "partial flood, which you can walk through" (speed AI)
    "water-dry":       { hero: 1,   herd: 1,   src: "K" },
    "water-stagnant":  { hero: .45, herd: .45, src: "AI" }
  };
  const obstacles = {
    "wall": "hedges, thorns, rocks, trees, stone walls and the border (K)",
    "fence": "herd only: the shepherd hops it, the herd can't (K)",
    "pond": "walled water, blocks everyone unless frozen over (K)",
    "water-full": "full flood, blocks everyone (K)",
    "lava": "molten or freshly pink lava, blocks everyone (K: pink when it first shows, then hardens)"
  };
  const fenceHero = { "fence": false };
  function rule(kind) { return lanes[kind] || lanes.path; }
  window.TERRAIN = {
    lanes, obstacles,
    pace(kind, who) { const r = rule(kind)[who === "hero" ? "hero" : "herd"]; return r === B ? .3 : r; },
    blocks(kind, who) {
      if (kind in obstacles) return !(who === "hero" && kind in fenceHero);
      return rule(kind)[who === "hero" ? "hero" : "herd"] === B;
    },
    // which art each land draws for each kind (paths are relative to a level folder)
    lands: {
      meadow:      { path: ["meadow-path-1", "meadow-path-2", "meadow-path-3"], mud: "mud" },
      "winter-meadow": { path: ["snow-path-1", "snow-path-2", "snow-path-3"], mud: "ice" },
      grove:       { path: ["grove-path-1", "grove-path-2", "grove-path-3"], mud: "grove-mud" },
      underworld:  { path: ["ash-floor"], "hardened-lava": "hardened-lava", lava: "lava", "pink-lava": "pink-lava" },
      "deep-forest": { path: ["forest-floor"], mud: "forest-mud" },
      "pine-forest": { path: ["pine-floor"] },
      andes:       { path: ["potato-bare"], potato: ["potato-bare", "potato-planted", "potato-sprouting", "potato-grown", "potato-overgrown"],
                     water: ["water-full", "water-partial", "water-dry"] },
      marsh:       { path: ["mountain-path"], mud: "mud", water: ["water-full", "water-partial", "water-dry"], stagnant: "water-stagnant", still: "water-still", quicksand: "quicksand" },
      highland:    { path: ["mountain-path"], grass: "grassland", quicksand: "quicksand" }
    },
    art: (name) => "../terrain/art/" + name + ".png"
  };
})();
