// ============================================================
//  ASSET MAP  —  the Amalthea level, version 2. One set of tiles for each half of the clock: "nap" (baby Zeus asleep) and
//  "feast" (the horn of plenty tips over and there is food in every lane). The mountain looks the same in both; the feast's
//  food and a warm tint are drawn over it (god.js). art/MANIFEST.md says where each file came from.
//  Kelly's art: her Goat wall, Thyme hedge and Broken column (Figma "Greece", her Walls and Hedges pages; the design picks
//  them for Amalthea: "Your thyme is mountain food, and she is a goat, so she gets the goat wall."), her Persephone pen and
//  goat, her shepherd. Kelly (Dec 28): "Use the new walls and columns throughout."
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Goat wall
//   inside:  every inside wall: Thyme hedge
//   columns: the X squares: 0 Milk bowl, 1 Boulder, 2 Broken column
//   push:    the I squares (they slide): 0 Milk pail, 1 Rock, 2 Fruit basket
//  The ground is the shared Meadow path (the design: "Until it is made, the maps show the shared meadow path."), mud the
//  shared mud (borrowed, as the design says).
//  Still to make (design: "use the labeled placeholder until then"): Goat bell rope, Milk pail, Rock, Fruit basket, Milk bowl,
//  Boulder, Cave cradle, Milk shrine. Their labeled stand-ins are exported from the design as they are (art/stand-ins/).
//  Characters and pickups still to draw ("use the sketch until then"): Amalthea, Horn of plenty, Milk pail to carry, Baby
//  Zeus: the design's sketches (art/stand-ins/). The kri-kri goat: Kelly's Persephone goat stands in.
// ============================================================
(() => {
  const S = n => "art/stand-ins/" + n + ".svg";
  const walls = {
    edge: ["art/walls/goat-wall.png"],
    inside: ["art/walls/thyme-hedge.png"],
    columns: [S("milk-bowl"), S("boulder"), "art/walls/broken-column.png"],
    push: [S("milk-pail"), S("rock"), S("fruit-basket")]
  };
  const shared = {
    land: "mountain",
    floor: ["../terrain/art/meadow-path-1.png", "../terrain/art/meadow-path-2.png", "../terrain/art/meadow-path-3.png"],
    mud: "../terrain/art/mud.png", fence: S("rope"), shrine: S("milk-shrine"), pen: "art/pen.png", cave: S("cave-cradle"),
    walls, wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    nap: Object.assign({}, shared, { tint: null }),
    feast: Object.assign({}, shared, { tint: "rgba(242,160,40,0.08)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // Kelly's Persephone goat, the placeholder for every god without a goat (Kelly, Dec 28): stand, walk 1 and 2, scared, fainted
      goatIdle: { frames: ["art/goats/goat-stand.png"] },
      goatWalk: { frames: ["art/goats/goat-walk-1.png", "art/goats/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goats/goat-scared.png"] },
      goatFaint: { frames: ["art/goats/goat-faint.png"] },
      // the design's sketches, until Kelly draws them
      amalthea: { frames: [S("amalthea")] },
      zeus: { frames: [S("zeus")] },
      horn: { frames: [S("horn")] },
      milk: { frames: [S("milk")] }
    }
  };
})();
