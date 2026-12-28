// ============================================================
//  ASSET MAP  —  the Aeolus level, version 2. One set of tiles for each half of the clock: "still" and "gale" (every wind
//  blows toward the far end). The island looks the same in both; gale adds a grey tint and wind streaks, drawn in god.js.
//  art/MANIFEST.md says where each file came from.
//  Kelly's art: her Wave wall, Dolphin wall and Scroll column from Figma "Greece" (her new walls and columns; Kelly, Dec 28:
//  "Use the new walls and columns throughout."), the shared Mud and Persephone's summer pen (both borrowed, as the design says),
//  the shepherd, and her original Persephone goat (the stand-in goat: Aeolus has no goat of his own yet).
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Dolphin wall
//   inside:  every inside wall: Wave wall
//   columns: the X squares: 0 Anchor stone, 1 Small boat, 2 Scroll column
//   push:    the I squares (they slide): 0 Wind chest, 1 Tall jar, 2 Folded sail
//  The ground: the new floor pack (terrain/floors.js, Dec 28; Kelly: "I love your new floor packs. Use them throughout."), round edges,
//  Mud A. The design's meadow path stood in before. Which floor: an AI pick, see "ground" below. Pictures only: no rule changed.
//  Still to make (design: "use the labeled placeholder until then"): Silver string fence, Wind chest, Tall jar, Folded sail,
//  Anchor stone, Small boat, Open sky, Windy lane, Wind vane. Their labeled stand-ins are exported from the design as they are
//  (art/standin/, art/push/). Aeolus, the storm wind and the bag of winds show the design's map sketches ("use the sketch
//  until then").
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-dolphin.png"],
    inside: ["art/walls/wall-wave.png"],
    columns: ["art/standin/anchorstone.png", "art/standin/smallboat.png", "art/walls/col-scroll.png"],
    push: ["windchest", "talljar", "foldedsail"].map(n => "art/push/" + n + ".png")
  };
  const shared = {
    land: "floating-island",
    ground: { path: "grass-path", on: { mud: "mud" } },   // the new floor pack (terrain/floors.js, Dec 28): Grass path for the floating island (AI pick); open sky and windy lanes stay their stand-ins
    fence: "art/standin/fence.png", shrine: "art/standin/windvane.png", pen: "art/pen.png",
    sky: "art/standin/opensky.png", lane: "art/standin/windylane.png", bag: "art/standin/bag.png", walls,
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    still: Object.assign({}, shared, { tint: null }),
    gale: Object.assign({}, shared, { tint: "rgba(52,64,84,0.16)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the stand-in goat: Kelly's original Persephone goat (goats.md: Aeolus has none yet; "Cashmere" is an AI suggestion)
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goat/goat-scared.png"] },
      goatFaint: { frames: ["art/goat/goat-faint.png"] },
      goatDizzy: { frames: ["art/goat/goat-scared.png"] },     // dizzy: not drawn yet, so the scared pose stands in
      goatBlown: { frames: ["art/goat/goat-walk-1.png"] },     // sliding on the wind: not drawn yet, so a walk pose stands in
      aeolus: { frames: ["art/standin/aeolus.png"] },
      storm: { frames: ["art/standin/storm.png"] },
      bag: { frames: ["art/standin/bag.png"] }
    }
  };
})();
