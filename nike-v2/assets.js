// ============================================================
//  ASSET MAP  —  the Nike level, version 2. One set of tiles for each half of the clock: "warm" (warm-up) and "race". The
//  track looks the same in both; race adds a warm tint and the faster herd and chariot (god.js). art/MANIFEST.md says where
//  each file came from.
//  Kelly's art (Figma "Greece", her new walls and columns; Kelly, Dec 28: "Use the new walls and columns throughout."):
//  Shared / Greek key wall, Shared / Laurel hedge, Shared / Plain column; and Persephone's pen, the shepherd and her
//  original Persephone goat (the stand-in for a Nike goat).
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Greek key wall
//   inside:  every inside wall: Laurel hedge
//   columns: the X squares: 0 Victory jar, 1 Chariot wheel, 2 Plain column
//   push:    the I squares (they slide): 0 Prize jar, 1 Ribbon box, 2 Winner's step
//  The ground is the shared Meadow path (design: "Until it is made, the maps show the shared meadow path"), mud the shared mud.
//  Still to make (design: "use the labeled placeholder until then"): Flag rope, Prize jar, Ribbon box, Winner's step,
//  Victory jar, Chariot wheel, Finish line, Torch altar. Their labeled stand-ins are exported from the design as they are
//  (art/stand-ins/). Nike, Zeus's chariot and the victory wreath are the design's rough sketches (art/clean/), "use the
//  sketch until then".
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-greekkey.png"],
    inside: ["art/walls/hedge-laurel.png"],
    columns: ["art/stand-ins/victoryjar.png", "art/stand-ins/chariotwheel.png", "art/walls/col-plain.png"],
    push: ["prizejar", "ribbonbox", "winnersstep"].map(n => "art/stand-ins/" + n + ".png")
  };
  const shared = {
    land: "track",
    floor: ["../terrain/art/meadow-path-1.png", "../terrain/art/meadow-path-2.png", "../terrain/art/meadow-path-3.png"],
    mud: "../terrain/art/mud.png", fence: "art/stand-ins/flagrope.png", shrine: "art/stand-ins/torchaltar.png", pen: "art/pen.png",
    finish: "art/stand-ins/finishline.png", wreath: "art/clean/wreath.png", walls,
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    warm: Object.assign({}, shared, { tint: null }),
    race: Object.assign({}, shared, { tint: "rgba(232,96,40,0.08)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // Kelly's original Persephone goat, standing in for Nike's (no Nike goat drawn yet): stand, walk 1 and 2, scared, fainted
      goatIdle: { frames: ["art/goats/goat-stand.png"] },
      goatWalk: { frames: ["art/goats/goat-walk-1.png", "art/goats/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goats/goat-scared.png"] },
      goatFaint: { frames: ["art/goats/goat-faint.png"] },
      // the design's sketches (Nike / On the map: Nike, Zeus's chariot, Victory wreath), without their round plates
      nike: { frames: ["art/clean/nike.png"] },
      chariot: { frames: ["art/clean/chariot.png"] },
      wreath: { frames: ["art/clean/wreath.png"] }
    }
  };
})();
