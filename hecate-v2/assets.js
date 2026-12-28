// ============================================================
//  ASSET MAP  —  the Hecate level, version 2. One set of tiles for each half of the clock: "night" and "torches". The road
//  looks the same in both; the dark is drawn over the whole maze in god.js at night, with the light round you, Hecate, the
//  torch stands and lit crossroads left open. art/MANIFEST.md says where each file came from.
//  Kelly's art: her Dark cone hedge, Green key wall and Column with green fire from Figma "Greece" (her new walls and columns;
//  Kelly, Dec 28: "Use the new walls and columns throughout."), the shared Mud and Persephone's summer pen (both borrowed, as
//  the design says), the shepherd, and her original Persephone goat (the stand-in goat: Hecate has no goat of her own yet).
//  Which picture goes on which square (design page E, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Green key wall
//   inside:  every inside wall: Dark cone hedge
//   columns: the X squares: 0 Cauldron, 1 Torch stand, 2 Column with green fire
//   push:    the I squares (they slide): 0 Lantern box, 1 Herb chest, 2 Old stone
//  The ground: the new floor pack's night path (terrain/floors.js, Dec 28; Kelly: "I love your new floor packs. Use them
//  throughout"). AI assumption: the night path suits the design's Night road ("A flat dark blue grey dirt road"), and mud
//  shows the pack's Mud.
//  Still to make (design: "use the labeled placeholder until then"): Key fence, Lantern box, Herb chest, Old stone, Cauldron,
//  Torch stand, Crossroads marker, Doorstep shrine. Their labeled stand-ins are exported from the design as they are
//  (art/standin/, art/push/). Hecate, Empusa and her black dog show the design's map sketches ("use the sketch until then").
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-greenkey.png"],
    inside: ["art/walls/hedge-darkcone.png"],
    columns: ["art/standin/cauldron.png", "art/standin/torchstand.png", "art/walls/col-greenfire.png"],
    push: ["lantern", "herbchest", "oldstone"].map(n => "art/push/" + n + ".png")
  };
  const shared = {
    land: "night-hill",
    ground: { path: "night-path", on: { mud: "mud" } },   // the new floor pack (terrain/floors.js, Dec 28)
    fence: "art/standin/keyfence.png", shrine: "art/standin/doorstep.png", pen: "art/pen.png",
    crossroads: "art/standin/crossroads.png", walls,
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    night: Object.assign({}, shared, { tint: "rgba(20,30,90,0.14)" }),
    torches: Object.assign({}, shared, { tint: "rgba(255,170,60,0.08)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the stand-in goat: Kelly's original Persephone goat (goats.md: Hecate has none yet; "Arapawa" is an AI suggestion)
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goat/goat-scared.png"] },
      goatFaint: { frames: ["art/goat/goat-faint.png"] },
      hecate: { frames: ["art/standin/hecate.png"] },
      empusa: { frames: ["art/standin/empusa.png"] },
      dog: { frames: ["art/standin/blackdog.png"] }
    }
  };
})();
