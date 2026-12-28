// ============================================================
//  ASSET MAP  —  the Heracles level, version 2. One set of tiles for each half of the clock: "down" (the walls he can lift are
//  down) and "up" (he holds every one of them up). The grove looks the same in both; the lifted walls hang in the air over their
//  squares while they are up (drawn in god.js). art/MANIFEST.md says where each file came from.
//  Kelly's art: her Olive hedge, Big stone wall and Fallen column from Figma "Greece" (her new walls and columns; Kelly, Dec 28:
//  "Use the new walls and columns throughout."), the shared Mud and Persephone's summer pen (both borrowed, as the design says),
//  the shepherd, and her original Persephone goat (the stand-in goat: Heracles has no goat of his own yet).
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Big stone wall
//   inside:  every inside wall: Olive hedge
//   columns: the X squares: 0 Resting rock, 1 Spare club, 2 Water jar
//   push:    the I squares (they slide): 0 Boulder, 1 Fallen column, 2 Cracked stone
//  Walls up: L, the wall he can lift, becomes the path.
//  The ground: the new floor pack (terrain/floors.js, Dec 28; Kelly: "I love your new floor packs. Use them throughout."), round
//  edges, Mud A; Orchard path (an AI pick) until the design's Dry path is drawn. Before, the shared meadow path stood in. Pictures only.
//
//  Still to make (design: "use the labeled placeholder until then"): Two-door cave, Wall he can lift, Log fence, Boulder,
//  Cracked stone, Resting rock, Spare club, Water jar, Lion altar. Their labeled stand-ins are exported from the design as they
//  are (art/standin/, art/push/). Heracles and the Nemean lion show the design's map sketches ("use the sketch until then").
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-bigstone.png"],
    inside: ["art/walls/hedge-olive.png"],
    columns: ["art/standin/resting-rock.png", "art/standin/spare-club.png", "art/standin/water-jar.png"],
    push: ["art/push/boulder.png", "art/push/fallen-column.png", "art/push/cracked-stone.png"]
  };
  const shared = {
    land: "olive-grove",
    ground: { path: "orchard-path", on: { mud: "mud" } },   // the new floor pack (terrain/floors.js, Dec 28): Orchard path for the olive grove (AI pick; the design's Dry path is not drawn yet)
    fence: "art/standin/fence.png", shrine: "art/standin/altar.png", pen: "art/pen.png",
    lift: "art/standin/lift-wall.png", cave: "art/standin/cave.png", stone: "art/push/boulder.png", walls,
    icon: "art/standin/heracles.png",
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    down: Object.assign({}, shared, { tint: null }),
    up: Object.assign({}, shared, { tint: "rgba(255,196,110,0.07)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the stand-in goat: Kelly's original Persephone goat (goats.md: Heracles has none yet; "Kiko" is an AI suggestion)
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goat/goat-scared.png"] },
      goatFaint: { frames: ["art/goat/goat-faint.png"] },
      heracles: { frames: ["art/standin/heracles.png"] },
      lion: { frames: ["art/standin/lion.png"] }
    }
  };
})();
