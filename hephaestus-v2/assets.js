// ============================================================
//  ASSET MAP  —  the Hephaestus level, version 2. One set of tiles for each half of the clock: "work" and "hammer" (hammering).
//  The forge looks the same in both; the grates glow and flame, and the hammering shakes the floor (drawn in god.js).
//  art/MANIFEST.md says where each file came from.
//  Kelly's art: her Red leaf wall, Brick wall and Plain column from Figma "Greece" (her new walls and columns; Kelly, Dec 28:
//  "Use the new walls and columns throughout."), Persephone's summer pen (borrowed, as the design says), the shepherd, and her
//  original Persephone goat (the stand-in goat: Hephaestus has no goat of his own yet).
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Brick wall
//   inside:  every inside wall: Red leaf wall
//   columns: the X squares: 0 Tool rack, 1 Water barrel, 2 Plain column
//   push:    the I squares (they slide): 0 Anvil on wheels, 1 Coal cart, 2 Bronze crate
//  The ground: Kelly's new floor pack (terrain/floors.js; Kelly, Dec 28: "I love your new floor packs. Use them throughout."):
//  the ash path for the workshop floor, Mud A for mud, and under each fire grate cooled lava while it is dark and lava while
//  it flames (AI assumption: the picks).
//  Still to make (design: "use the labeled placeholder until then"): Chain rail, Anvil on wheels, Coal cart, Bronze crate, Tool
//  rack, Water barrel, His forge, Fire grate, Small furnace. Their labeled stand-ins are exported from the design as they are
//  (art/standin/, art/push/). Hephaestus, the bronze bulls, the bronze goat and the golden helpers show the design's map
//  sketches ("use the sketch until then").
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-brick.png"],
    inside: ["art/walls/wall-redleaf.png"],
    columns: ["art/standin/rack.png", "art/standin/barrel.png", "art/walls/col-plain.png"],
    push: ["anvil", "coal", "crate"].map(n => "art/push/" + n + ".png")
  };
  const shared = {
    land: "forge",
    ground: { path: "ash-path", on: { mud: "mud", grate: "cooled-lava" } },   // the new floor pack (terrain/floors.js, Dec 28)
    fence: "art/standin/rail.png", shrine: "art/standin/furnace.png", pen: "art/pen.png",
    forge: "art/standin/forge.png", grate: "art/standin/grate.png", walls,
    icon: "art/standin/hephaestus.png",
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    work: Object.assign({}, shared, { tint: null }),
    hammer: Object.assign({}, shared, { tint: "rgba(255,120,40,0.08)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the stand-in goat: Kelly's original Persephone goat (goats.md: Hephaestus has none yet; "Murciana" is an AI suggestion)
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goat/goat-scared.png"] },
      goatFaint: { frames: ["art/goat/goat-faint.png"] },
      hephaestus: { frames: ["art/standin/hephaestus.png"] },
      bull: { frames: ["art/standin/bull.png"] },
      bronzeGoat: { frames: ["art/standin/bronzegoat.png"] },
      helper: { frames: ["art/standin/helper.png"] }
    }
  };
})();
