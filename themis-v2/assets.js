// ============================================================
//  ASSET MAP  —  the Themis level, version 2. One set of tiles for each half of the clock: "session" (the court in session)
//  and "recess". The court looks the same in both; at recess the balance gates are drawn as open path (the design: "Recess:
//  D: Balance gate becomes Meadow path"). art/MANIFEST.md says where each file came from.
//  Kelly's art: her Laurel hedge, Brick wall and Scroll column from Figma "Greece" (her new walls and columns; Kelly, Dec 28:
//  "Use the new walls and columns throughout."), the shared Mud and Persephone's summer pen (both borrowed, as the design says),
//  the shepherd, and her original Persephone goat (the stand-in goat: Themis has no goat of her own yet).
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Brick wall
//   inside:  every inside wall: Laurel hedge
//   columns: the X squares: 0 Tripod bowl, 1 Rule tablet, 2 Scroll column
//   push:    the I squares (they slide): 0 Small weight, 1 Medium weight, 2 Big weight (they weigh 1, 2 and 3 goats on a pan)
//  The ground: the new floor pack (terrain/floors.js, Dec 28; Kelly: "I love your new floor packs. Use them throughout."), round edges,
//  Mud A. The design's meadow path stood in before. Which floor: an AI pick, see "ground" below. Pictures only: no rule changed.
//  Still to make (design: "use the labeled placeholder until then"): Balance gate, Stone rail, Small weight, Medium weight,
//  Big weight, Tripod bowl, Rule tablet, Scale pan, Oracle tripod. Their labeled stand-ins are exported from the design as they
//  are (art/standin/, art/push/). Themis and Python show the design's map sketches ("use the sketch until then").
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-brick.png"],
    inside: ["art/walls/hedge-laurel.png"],
    columns: ["art/standin/tripodbowl.png", "art/standin/ruletablet.png", "art/walls/col-scroll.png"],
    push: ["small", "medium", "big"].map(n => "art/push/weight-" + n + ".png")
  };
  const shared = {
    land: "law-court",
    ground: { path: "sand-path", on: { mud: "mud", pan: "agora-floor" } },   // the new floor pack (terrain/floors.js, Dec 28): Sand path for the law court, the Agora stone under each scale pan (AI picks)
    fence: "art/standin/rail.png", shrine: "art/standin/oracle.png", pen: "art/pen.png",
    pan: "art/standin/scalepan.png", gate: "art/standin/gate.png", walls,
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    session: Object.assign({}, shared, { tint: null }),
    recess: Object.assign({}, shared, { tint: "rgba(255,226,140,0.12)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the stand-in goat: Kelly's original Persephone goat (goats.md: Themis has none yet; "LaMancha" is an AI suggestion)
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goat/goat-scared.png"] },
      goatFaint: { frames: ["art/goat/goat-faint.png"] },
      themis: { frames: ["art/standin/themis.png"] },
      python: { frames: ["art/standin/python.png"] }
    }
  };
})();
