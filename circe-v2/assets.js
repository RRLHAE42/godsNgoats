// ============================================================
//  ASSET MAP  —  the Circe level, version 2. One set of tiles for each half of the clock: "quiet" and "spell" (Circe's spell:
//  everybody is a goat). art/MANIFEST.md says where each file came from.
//  Kelly's art: her Circe pieces in Figma "Greece", page "Circe · Pieces" (Oak hedge, Goat gap, Pig yard fence, Cheese wheel,
//  Honey jar, Basket of wool, her Loom borrowed from Athena) and her shared Big stone wall and Scroll column. Kelly (Dec 28):
//  "Use the new walls and columns throughout."
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Big stone wall
//   inside:  every inside wall: Oak hedge
//   x:       the X squares: 0 Loom, 1 Scroll column, 2 Mixing bowl, 3 Pig trough
//   push:    the I squares (they slide): 0 Cheese wheel, 1 Honey jar, 2 Basket of wool
//   m:       Spilled honey while it's quiet; "Spell: m: Spilled honey becomes Toffee"
//  The ground is the shared Meadow path (design: "Until it is made, the maps show the shared meadow path").
//  Still to make (design: "use the labeled placeholder until then"): Goat gap in use, Mixing bowl, Pig trough, Spilled honey,
//  Toffee, Hearth shrine (art/stand-ins/), and the Oak wood path (the Meadow path shows instead).
//  Characters and pickups still to draw (design: "use the sketch until then"): Circe, Lion, Honey cake, Moly, Lion turned goat
//  (art/clean/, the design's on-the-map sketches, each on its round plate with its name). "You, as a goat" has no sketch: the
//  goat with a shepherd's hat drawn in code over it stands in (AI assumption).
//  The goats: Kelly (Dec 28): "Just use my placeholder goat, the one from the original Persephone level, anywhere where I
//  haven't defined a god specific goat." Circe has none (goats.md: "Nubian" is an AI suggestion with no picture), so
//  Persephone's goat from greek-v2-for-app/goats/persephone: stand, walk 1, walk 2, scared, fainted.
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-bigstone.png"],
    inside: ["art/walls/hedge-oak.png"],
    x: ["art/walls/loom.png", "art/walls/col-scroll.png", "art/stand-ins/mixing-bowl.png", "art/stand-ins/pig-trough.png"],
    push: ["cheese", "honeyjar", "wool"].map(n => "art/push/" + n + ".png"),
    gap: "art/walls/goat-gap.png", gapInUse: "art/stand-ins/gap-in-use.png"
  };
  const shared = {
    land: "oakwood",
    // the ground is the new floor pack (terrain/floors.js, Dec 28): Forest path; m is Spilled honey, and Toffee during the spell
    fence: "art/walls/fence-pigyard.png", shrine: "art/stand-ins/shrine.png", pen: "art/pen.png",
    cake: "art/clean/cake.png", moly: "art/clean/moly.png", walls,
    pictures: [...walls.edge, ...walls.inside, ...walls.x, ...walls.push, walls.gap, walls.gapInUse, "art/clean/none.png"]
  };
  if (window.FLOORS) FLOORS.preload(["spilled-honey", "toffee"]);
  window.ASSETS = {
    quiet: Object.assign({}, shared, { ground: { path: "forest-path", on: { mud: "spilled-honey" } }, tint: null }),
    spell: Object.assign({}, shared, { ground: { path: "forest-path", on: { mud: "toffee" } }, tint: "rgba(120,60,170,0.08)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // Persephone's goat (the placeholder goat, Kelly's picture)
      goatIdle: { frames: ["art/goats/goat-stand.png"] },
      goatWalk: { frames: ["art/goats/goat-walk-1.png", "art/goats/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goats/goat-scared.png"] },
      goatFaint: { frames: ["art/goats/goat-faint.png"] },
      // the design's sketches (stand-ins)
      circe: { frames: ["art/clean/circe.png"] },
      lion: { frames: ["art/clean/lion.png"] },
      lionGoat: { frames: ["art/clean/lion-goat.png"] }
    }
  };
})();
