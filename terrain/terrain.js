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
  // ---------- MAZE KIT: the standard pieces every level's maze is built from (Dec 23) ----------
  // Kelly (Dec 23): "For all of the levels, do a cleanup pass where there's always hedges in each level. There's
  // always obstacles and blockers or shrines... standardize those packs of things and make sure all those levels
  // have them." The letters, counts and art below are AI assumption unless marked K. kitcheck.js checks every map.
  const kit = {
    hedge:    { letter: "#", src: "K", rule: "every maze wall and the outer border is a hedge, in Kelly's hedge art; nothing else stands in for a hedge",
                art: { default: "kit/hedge.png", winter: ["kit/hedge-winter-1.png", "kit/hedge-winter-2.png"], dry: "kit/hedge-dry.png", marsh: "kit/hedge-marsh.png", night: "kit/hedge-night.png", forest: "kit/hedge-forest.png" },
                // AI assumption: which toned copy each land takes when its level has no hedge of its own
                byLand: { "winter-meadow": "winter", marsh: "marsh", highland: "dry", andes: "dry", "deep-forest": "forest", "pine-forest": "forest", underworld: "night", "underworld-stone": "night", desert: "dry", steppe: "dry" },
                note: "a level with its own hedge art (Persephone, Pan, Hades' thorns and leaves, Cernunnos, Tapio) keeps it; the toned copies are AI assumption" },
    obstacle: { letter: "X", src: "AI", min: 3, rule: "a god-themed prop that blocks everyone, one tile or a small cluster inside a lane or dead end",
                note: "each god's own prop art; a god's own blockers that already do this job count (Tapio's trees T and rocks B, Ganesha's Vighna walls v, Rama's trees t, Vishnu's asura blockades z)" },
    fence:    { letter: "F", src: "K", min: 1, rule: "goats can't cross; the shepherd hops it",
                // Dec 23 v2 (Kelly: "I don't know if I love the fence graphic or the way that's working"). AI assumption: the v2
                // drawing, lower and lighter, posts on the tile edges so a run joins post to post; "along" is the piece for a fence
                // that runs up the screen (hedges above and below), so it no longer stands face-on across a sideways lane.
                // Kelly's originals stay as kit/fence.png and kit/fence-winter.png (v1).
                art: { default: "kit/fence-v2.png", winter: "kit/fence-winter-v2.png" },
                along: { default: "kit/fence-v2-along.png", winter: "kit/fence-winter-v2-along.png" },
                v1: { default: "kit/fence.png", winter: "kit/fence-winter.png" } },
    shrine:   { letter: "S", src: "K", min: { Easy: 1, Medium: 2, Hard: 2 }, rule: "goats brought to it are sent to the pen", art: { default: "kit/shrine.png", winter: "kit/shrine-winter.png" },
                note: "counts are AI assumption; where a god's pen waits for a clear rule, the shrine keeps the goats safe until the pen opens (AI assumption)" },
    slow:     { letters: ["m", "q", "s"], src: "K", min: 1, rule: "mud, quicksand or marsh water, whichever fits the land: it slows everyone (K: \"the mud slows everything down\")" },
    pen:      { letter: "P", src: "K", rule: "2 x 2, gate on the right, hedges on its other three sides" },
    pond:     { letters: ["O", "R", "W"], src: "K", rule: "ponds and rivers stay where a level has them; not required. A pond is walled water unless frozen" },
    glade:    { src: "AI", rule: "no 2 x 2 open plaza of plain path, except a glade a level lists on purpose (L.glades: [x, y, w, h]) for a god or creature to roam" }
  };
  const fenceHero = { "fence": false };
  function rule(kind) { return lanes[kind] || lanes.path; }
  window.TERRAIN = {
    lanes, obstacles, kit,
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
      underworld:  { path: ["ash-floor-v2"], "hardened-lava": "hardened-lava", lava: "lava", "pink-lava": "pink-lava" },
      "deep-forest": { path: ["forest-floor"], mud: "forest-mud" },
      "pine-forest": { path: ["pine-floor-v2"] },   // Dec 23 v2 floors (AI assumption): quieter, lighter, so characters and hedges read; v1 files kept
      andes:       { path: ["potato-bare"], potato: ["potato-bare", "potato-planted", "potato-sprouting", "potato-grown", "potato-overgrown"],
                     water: ["water-full", "water-partial", "water-dry"] },
      marsh:       { path: ["sand-path"], mud: "mud", water: ["water-full", "water-partial", "water-dry"], stagnant: "water-stagnant", still: "water-still", quicksand: "quicksand" },
      highland:    { path: ["mountain-path"], grass: "grassland", quicksand: "quicksand" },
      // Egyptian pack (Dec 24, AI assumption): desert sand paths with quicksand as the slow ground (Ra, Set, Anubis's necropolis)
      desert:      { path: ["sand-path"], quicksand: "quicksand" },
      // Mesopotamian pack (Dec 25, AI assumption): the grass steppe of Uruk, mud as the slow ground (Dumuzi's sheepfolds)
      steppe:      { path: ["grassland"], mud: "mud" }
    },
    art: (name) => "../terrain/art/" + name + ".png",
    kitArt: (file) => "../terrain/art/" + file,
    // fence v2 (Dec 23, AI assumption): a fence runs "along" the screen when hedges (or more fence) sit above and below it
    // and not left and right. tileAt(x, y) gives the engine's tile kind ("wall", "fence", ...).
    fenceAlong(tileAt, x, y) {
      const b = (dx, dy) => { const t = tileAt(x + dx, y + dy); return t === "wall" || t === "fence" || t === "pond"; };
      return b(0, -1) && b(0, 1) && !(b(-1, 0) && b(1, 0));
    },
    // draws one fence tile: across a lane face-on (posts on the tile edges, so a run shares them), or along a lane
    drawFence(ctx, across, along, px, py, T, isAlong) {
      const fit = (im, x, y, w, h) => { const k = Math.min(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k; ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); };
      if (isAlong && along) { fit(along, px + T * .25, py - T * .55, T * .5, T * 1.55); return true; }
      if (across) { fit(across, px - T * .08, py - T * .1, T * 1.16, T * 1.1); return true; }
      return false;
    },
    hedgeFor(land, pick) { const h = kit.hedge.art, k = pick || kit.hedge.byLand[land] || "default"; return [].concat(h[k] || h.default).map(f => "../terrain/art/" + f); }
  };
})();
