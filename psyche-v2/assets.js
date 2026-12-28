// ============================================================
//  ASSET MAP  —  the Psyche level, version 2. One set of tiles for each half of the clock: "dark" and "lit" (Psyche lifts her
//  lamp). The hall looks the same in both; the dark is drawn over everything in god.js, with a small ring round you left open
//  (and a bigger one while your own lamp is lit). art/MANIFEST.md says where each file came from.
//  Kelly's art: her Fig hedge, Lamp wall and Gold leaf column from Figma "Greece" (her new walls and columns; Kelly, Dec 28:
//  "Use the new walls and columns throughout."), the shared Mud and Persephone's summer pen (both borrowed, as the design
//  says), the shepherd, and her original Persephone goat (the stand-in goat: Psyche has no goat of her own yet).
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Lamp wall
//   inside:  every inside wall: Fig hedge
//   columns: the X squares: 0 Seed pile, 1 Tall jar, 2 Gold leaf column
//   push:    the I squares (they slide): 0 Grain sack, 1 Water jar, 2 Seed jar
//  The ground: the new floor pack (terrain/floors.js, Dec 28; Kelly: "I love your new floor packs. Use them throughout."), round edges,
//  Mud A. The design's meadow path stood in before. Which floor: an AI pick, see "ground" below. Pictures only: no rule changed.
//  Still to make (design: "use the labeled placeholder until then"): Ribbon reeds, Grain sack, Water jar, Seed jar, Seed pile,
//  Tall jar, Shade, Lamp shrine. Their labeled stand-ins are exported from the design as they are (art/standin/, art/push/).
//  Psyche, the golden sheep, the lamp and the line of ants show the design's map sketches ("use the sketch until then").
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-lamp.png"],
    inside: ["art/walls/hedge-fig.png"],
    columns: ["art/standin/seedpile.png", "art/standin/talljar.png", "art/walls/col-goldleaf.png"],
    push: ["sack", "waterjar", "seedjar"].map(n => "art/push/" + n + ".png")
  };
  const shared = {
    land: "dark-hall",
    ground: { path: "night-path", on: { mud: "mud" } },   // the new floor pack (terrain/floors.js, Dec 28): Night path for the dark hall (AI pick)
    fence: "art/standin/reeds.png", shrine: "art/standin/shrine.png", pen: "art/pen.png",
    shade: "art/standin/shade.png", lamp: "art/standin/lamp.png", ants: "art/standin/ants.png", walls,
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    dark: Object.assign({}, shared, { tint: null }),
    lit: Object.assign({}, shared, { tint: "rgba(255,214,120,0.10)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the stand-in goat: Kelly's original Persephone goat (goats.md: Psyche has none yet; "Pygmy" is an AI suggestion)
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goat/goat-scared.png"] },
      goatFaint: { frames: ["art/goat/goat-faint.png"] },
      psyche: { frames: ["art/standin/psyche.png"] },
      sheep: { frames: ["art/standin/sheep.png"] }
    }
  };
})();
