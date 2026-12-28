// ============================================================
//  ASSET MAP  —  the Dionysus level, version 2. One set of tiles for each half of the clock: "leafy" and "harvest" (the vines
//  change; the ground and walls stay the same). art/MANIFEST.md says where each file came from.
//  Kelly's art: her Dionysus pieces (walls, the walls that slide, vines, Dionysus and Kitty) from the Dionysus level
//  (dionysus/art/clean, the same drawings as Figma "Greece", page "Dionysus · Pieces"), and her black Nigerian Dwarf goat
//  (art/goat/, Dec 28: "Use my goat").
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0 at
//  the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge (row 0, row 6, the first and last column): Dolphin wall
//   inside:  every other wall square: Grapevine wall
//   X:       0 Grape column, 1 Crushed grape vat
//   J:       0 Carved stone, 1 Grape crate, 2 Amphora in straw, 3 Vine trellis (they slide; the picture goes with the piece)
//   I:       Cracked barrel
//   v:       the vine on its stake, Kelly's growth strip (stage 2 leafy, 3 flowers, 4 green grapes, 5 purple, 6 withered)
//  Stand-ins (the design's "Pictures still to make", and two of Kelly's walls this build could not export from Figma):
//   - Dolphin wall (edge) and Grape column: Kelly's drawings are in Figma ("Shared / Dolphin wall" 17:178103 and "Dionysus /
//     Grape column" 17:178377) but could not be downloaded here. Until they are saved as art/pieces/wall-dolphin.png and
//     art/pieces/col-grape.png (then set edge and column below), the edge is Kelly's grapevine wall with a dark band and the
//     grape column is drawn in code (AI assumption).
//   - Vineyard rail (the fence): the shared fence v2 (Persephone's look), as version 1 did.
//   - Shrine: Kelly's Persephone shrine, as version 1 did.
//  The ground is the shared terrain pack's vineyard (paths, mud and the wine puddle), as in version 1.
// ============================================================
(() => {
  const P = "art/pieces/";
  const walls = {
    edge: null,                       // stand-in: Kelly's Dolphin wall still to export (see above); the grapevine wall with a band
    inside: P + "grape-wall.png",
    column: null,                     // stand-in: Kelly's Grape column still to export; drawn in code
    vat: P + "vat.png",
    J: ["stone", "crate", "amphora", "trellis"].map(n => P + n + ".png"),
    I: P + "barrel-cracked.png"
  };
  const shared = { land: "vineyard", floor: ["../terrain/art/vineyard-path-1.png", "../terrain/art/vineyard-path-2.png"], mud: "../terrain/art/mud.png",
    wine: "../terrain/art/wine-puddle.png", fence: "art/fence-v2.png", fenceAlong: "art/fence-v2-along.png", pen: "art/pen.png", shrine: "art/shrine.png",
    walls, wallList: [walls.inside, walls.vat, walls.I, ...walls.J] };
  window.ASSETS = {
    leafy: Object.assign({}, shared, { icon: "art/clean/dionysus.png", tint: null }),
    harvest: Object.assign({}, shared, { icon: "art/clean/dionysus-power.png", tint: "rgba(120,30,110,0.06)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // Kelly's black Nigerian Dwarf goat (art/goat/, poses.json). Every picture is padded at the top so it stands for the same
      // height (1.11 tiles of her poses.json), so the goat's body is one size in every pose.
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goat/goat-yawn.png"] },          // stand-in: no scared drawing yet; her yawning goat, shaking
      goatFaint: { frames: ["art/goat/goat-faint-standin.png"] },  // stand-in: no fainted drawing yet; her standing goat, legs up
      goatSpots: { frames: ["art/goat/goat-spots-grapes.png"] },
      goatEat: { frames: ["art/goat/goat-eat.png"] },
      goatDrunk: { frames: ["art/goat/goat-drunk.png"] },
      goatDizzy: { frames: ["art/goat/goat-dizzy.png"] },
      goatYawn: { frames: ["art/goat/goat-yawn.png"] },
      goatSleep: { frames: ["art/goat/goat-sleep.png"] },
      goatNone: { frames: ["art/goat/none.png"] }                  // a goat Kitty is carrying: his drawing shows it
    }
  };
  for (const s of ["leafy", "harvest"]) window.ASSETS[s].wallList = shared.wallList;
})();
