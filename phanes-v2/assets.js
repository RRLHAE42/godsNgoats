// ============================================================
//  ASSET MAP  —  the Phanes level, version 2. One set of tiles for each half of the clock: "dim" and "wings" (wings open).
//  art/MANIFEST.md says where each file came from.
//  Kelly's art: her gold leaf column (Figma "Greece", Shared pieces), the mud and the pen (borrowed from Persephone, as the
//  design says), the shepherd, and her original Persephone goat, which stands in for the Golden Guernsey (Kelly, Dec 28:
//  "Just use my placeholder goat, the one from the original Persephone level, anywhere where I haven't defined a god specific
//  goat.").
//  Everything else is still to draw, so the design's labeled placeholders stand in (art/standin/, art/push/): egg shell, hedge
//  of light, cracked shell, gold thread fence, shell piece, star block, sun block, nest, broken shell, nest shrine; and the
//  design's sketches for Phanes, the coil and the goat egg. The egg floor is still to make: the shared meadow path stands in
//  (the design: "Until it is made, the maps show the shared meadow path.").
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0 at
//  the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge (row 0, row 6, the first and last column): egg shell
//   inside:  every other # : hedge of light
//   x:       the X squares: 0 nest, 1 broken shell, 2 gold leaf column
//   push:    the I squares: 0 shell piece, 1 star block, 2 sun block (each keeps its picture when it slides)
// ============================================================
(() => {
  const S = "art/standin/";
  const walls = {
    edge: [S + "egg-shell.png"],
    inside: [S + "hedge-light.png"],
    x: [S + "nest.png", S + "broken-shell.png", "art/walls/col-goldleaf.png"],
    cracked: S + "cracked-shell.png",
    push: ["art/push/shell-piece.png", "art/push/star-block.png", "art/push/sun-block.png"]
  };
  const shared = {
    land: "egg", floor: ["art/meadow-path.png"], mud: "art/mud.png", pen: "art/pen.png",
    fence: S + "fence.png", shrine: S + "shrine.png", egg: S + "egg.png", eggHatch: S + "egg-hatch.png",
    walls, wallList: [...walls.edge, ...walls.inside, ...walls.x, walls.cracked, ...walls.push]
  };
  window.ASSETS = {
    dim: Object.assign({}, shared, { icon: S + "egg.png", tint: null }),
    wings: Object.assign({}, shared, { icon: S + "phanes.png", tint: "rgba(255,226,120,0.08)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the goats: Kelly's original Persephone goat (the placeholder goat), every pose she drew
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 6 },
      goatScared: { frames: ["art/goat/goat-scared.png"] },
      goatFaint: { frames: ["art/goat/goat-faint.png"] },
      // the kids from the eggs: the same goat drawn smaller (AI-made copies of Kelly's pictures, with clear space above)
      kidIdle: { frames: ["art/goat/kid-stand.png"] },
      kidWalk: { frames: ["art/goat/kid-walk-1.png", "art/goat/kid-walk-2.png"], fps: 7 },
      kidScared: { frames: ["art/goat/kid-scared.png"] },
      kidFaint: { frames: ["art/goat/kid-faint.png"] },
      // Phanes and the coil: the design's sketches, one picture each, until Kelly draws their poses
      phanes: { frames: [S + "phanes.png"] },
      coil: { frames: [S + "coil.png"] }
    }
  };
})();
