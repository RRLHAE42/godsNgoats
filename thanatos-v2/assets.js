// ============================================================
//  ASSET MAP  —  the Thanatos level, version 2. One set of tiles for each half of the clock: "evening" and "bedtime". The
//  meadow is the same in both; bedtime turns the night lights on, tints the meadow night blue and lays the night path (god.js).
//  art/MANIFEST.md says where each file came from.
//  Kelly's art (Figma "Greece", her new walls and columns; Kelly, Dec 28: "Use the new walls and columns throughout."):
//  Shared / Red berry hedge, Hades / White lily wall, Hades / White lily column; and Persephone's pen, the shepherd and her
//  original Persephone goat (the stand-in for a Thanatos goat).
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: White lily wall
//   inside:  every inside wall: Red berry hedge
//   columns: the X squares: 0 Boulder, 1 Small lamp, 2 White lily column
//   push:    the I squares (they slide): 0 Round stone, 1 Folded blankets, 2 Flat stone
//  The ground (Kelly, Dec 28: "I love your new floor packs. Use them throughout"): the new floor pack (terrain/floors.js). AI
//  assumption of this build, the picks: Mountain path in the evening (the design asks for "a flat pale grey meadow path"),
//  Night path at bedtime, Mud A for mud.
//  Still to make (design: "use the labeled placeholder until then"): Grey rope, Round stone, Folded blankets, Flat stone,
//  Boulder, Small lamp, Night light. Their labeled stand-ins are exported from the design as they are (art/stand-ins/).
//  Thanatos, Sisyphus's boulder, Sisyphus's sack and the white butterfly are the design's rough sketches (art/clean/), "use
//  the sketch until then".
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-lily.png"],
    inside: ["art/walls/hedge-redberry.png"],
    columns: ["art/stand-ins/boulder.png", "art/stand-ins/smalllamp.png", "art/walls/col-lily.png"],
    push: ["roundstone", "blankets", "flatstone"].map(n => "art/stand-ins/" + n + ".png")
  };
  const shared = {
    land: "meadow",
    fence: "art/stand-ins/greyrope.png", shrine: "art/stand-ins/nightlight.png", pen: "art/pen.png", walls,
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    evening: Object.assign({}, shared, { ground: { path: "mountain-path", on: { mud: "mud" } }, tint: null }),   // the new floor pack (terrain/floors.js, Dec 28)
    bedtime: Object.assign({}, shared, { ground: { path: "night-path", on: { mud: "mud" } }, tint: "rgba(24,30,84,0.30)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // Kelly's original Persephone goat, standing in for the Bagot goat (no Thanatos goat drawn yet): stand, walk 1 and 2,
      // scared, fainted. Snoring and asleep on its feet are the fainted and standing poses with "Z"s drawn in code.
      goatIdle: { frames: ["art/goats/goat-stand.png"] },
      goatWalk: { frames: ["art/goats/goat-walk-1.png", "art/goats/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goats/goat-scared.png"] },
      goatFaint: { frames: ["art/goats/goat-faint.png"] },
      // the design's sketches (Thanatos / On the map: Thanatos, Sisyphus's boulder, Sisyphus's sack, Butterfly), without
      // their round plates, name tags and dashed ground lines
      thanatos: { frames: ["art/clean/thanatos.png"] },
      boulder: { frames: ["art/clean/boulder.png"] },
      sack: { frames: ["art/clean/sack.png"] },
      butterfly: { frames: ["art/clean/butterfly.png"] }
    }
  };
})();
