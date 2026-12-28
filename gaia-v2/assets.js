// ============================================================
//  ASSET MAP  —  the Gaia level, version 2. One set of tiles for each half of the clock: "asleep" and "stretch". The meadow
//  looks the same in both; the hills, the ripple and Gaia's poses are drawn in god.js. art/MANIFEST.md says where each file
//  came from.
//  Kelly's art: her Ruined wall, Purple spire hedge and Broken column from Figma "Greece" (her new walls and columns; Kelly,
//  Dec 28: "Use the new walls and columns throughout."), the shared Mud and Persephone's summer pen (both borrowed, as the
//  design says), the shepherd, and her original Persephone goat (the stand-in goat: Gaia has no goat of her own yet).
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Ruined wall
//   inside:  every inside wall: Purple spire hedge
//   columns: the X squares: 0 Boulder, 1 Clay jar, 2 Broken column
//   push:    the I squares (they slide): 0 Mossy boulder, 1 Round stone, 2 Clay ball
//  The ground: the new floor pack (terrain/floors.js, Dec 28; Kelly: "I love your new floor packs. Use them throughout."), round edges,
//  Mud A. The design's meadow path stood in before. Which floor: an AI pick, see "ground" below. Pictures only: no rule changed.
//  Still to make (design: "use the labeled placeholder until then"): Root rail, Mossy boulder, Round stone, Clay ball,
//  Boulder, Clay jar, Rising hill, Fruit mound. Their labeled stand-ins are exported from the design as they are (art/standin/,
//  art/push/). Gaia and the little giant show the design's map sketches ("use the sketch until then").
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-ruined.png"],
    inside: ["art/walls/hedge-purple-spire.png"],
    columns: ["art/standin/boulder.svg", "art/standin/clayjar.svg", "art/walls/broken-column.png"],
    push: ["mossy", "roundstone", "clayball"].map(n => "art/push/" + n + ".svg")
  };
  const shared = {
    land: "mountain-meadow",
    ground: { path: "mountain-path", on: { mud: "mud" } },   // the new floor pack (terrain/floors.js, Dec 28): Mountain path for the mountain meadow (AI pick)
    fence: "art/standin/rootrail.svg", shrine: "art/standin/fruitmound.svg", pen: "art/pen.png",
    hill: "art/standin/hill.svg", ripple: "art/standin/ripple.svg", walls,
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    asleep: Object.assign({}, shared, { tint: null }),
    stretch: Object.assign({}, shared, { tint: "rgba(120,80,30,0.10)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the stand-in goat: Kelly's original Persephone goat (goats.md: Gaia has none yet; "Oberhasli" is an AI suggestion)
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goat/goat-scared.png"] },
      goatFaint: { frames: ["art/goat/goat-faint.png"] },
      goatTop: { frames: ["art/goat/goat-stand.png"] },   // "standing on top" of a hill: not drawn yet, so the standing pose stands in
      gaia: { frames: ["art/standin/gaia.svg"] },
      giant: { frames: ["art/standin/giant.svg"] }
    }
  };
})();
