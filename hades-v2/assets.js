// ============================================================
//  ASSET MAP  —  the Hades level, version 2. One set of tiles for each half of the clock: "alone" (Hades on his own) and
//  "together" (Persephone is here). art/MANIFEST.md says where each file came from.
//  Kelly's art: her Hades page in "Gods and Goats – Persephone" (the same files as the Hades level, hades/art), and her new
//  underworld walls and columns from Figma "Greece", page "Hades · Pieces" (art/walls/). Kelly (Dec 28): "Use the new walls
//  and columns throughout."
//  Which wall picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from
//  0 at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge (row 0, row 6, the first and last column)
//   inside:  the inside walls of rows 2 and 4 (AI assumption: also rows 1, 3 and 5 left of column 5, which the design leaves out)
//   lane:    a wall alone in a lane, rows 1, 3 and 5 from column 5 on: thorn hedge alone, leaf hedge with Persephone
//   columns: the X squares
//  The ground (ash-floor-v2, hardened and pink lava) is the shared terrain pack's, as in the Hades level now.
//  Underworld mud has no picture yet (design: "Pictures still to make, use the labeled placeholder until then: Underworld mud"):
//  mud: null draws the labeled stand-in in code.
// ============================================================
(() => {
  const W = "art/walls/";
  const walls = {
    edge: ["wall-greenkey", "wall-cracked", "wall-greenkey", "wall-ghost", "wall-cracked", "wall-greenkey", "wall-greenfire", "wall-cracked", "wall-greenkey", "wall-cracked", "wall-skull"].map(n => W + n + ".png"),
    inside: ["wall-cracked", "wall-pomegranate", "wall-cracked", "wall-rivercoin", "wall-cracked", "wall-cerberus", "wall-cracked", "wall-lily"].map(n => W + n + ".png"),
    columns: ["col-fallen-ghost", "col-greenfire", "col-skullbone", "col-cerberus", "col-broken", "col-pomegranate", "col-lily", "col-green", "col-greenscroll"].map(n => W + n + ".png")
  };
  const shared = { land: "underworld", floor: ["../terrain/art/ash-floor-v2.png"], fence: "art/fence-1.png", pen: "art/pen.png", mud: null, walls };
  window.ASSETS = {
    alone: Object.assign({}, shared, {
      lane: "art/hedge-thorns.png", lava: "art/lava.png", shrine: "art/shrine.png",
      river: { small: "art/pond-small.png", medium: "art/pond-medium.png", large: "art/pond-large.png" },
      tint: "rgba(40,0,30,0.06)"
    }),
    together: Object.assign({}, shared, {
      lane: "art/hedge-leaves.png", lava: "../terrain/art/hardened-lava.png", lavaPink: "../terrain/art/pink-lava.png", shrine: "art/shrine-p.png",
      river: { small: "art/pond-small-p.png", medium: "art/pond-medium-p.png", large: "art/pond-large-p.png" },
      tint: "rgba(255,120,190,0.05)"
    }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      goatIdle: { frames: ["art/clean/goat-idle.png"] },
      goatWalk: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], fps: 7 },
      goatScared: { frames: ["art/clean/goat-scared.png"] },
      goatFaint: { frames: ["art/clean/goat-faint.png"] },
      boneIdle: { frames: ["art/clean/bone-goat.png"] },
      boneWalk: { frames: ["art/clean/bone-goat-walk-a.png", "art/clean/bone-goat-walk-b.png"], fps: 7 },
      boneScared: { frames: ["art/clean/bone-goat-yell.png"] },
      boneFaint: { frames: ["art/clean/bone-goat-faint.png"] },
      dog: { frames: ["art/clean/dog.png"] },
      dogWalk: { frames: ["art/clean/dog-walk-a.png", "art/clean/dog-walk-b.png"], fps: 4 },
      dogHowl: { frames: ["art/clean/dog-howl.png"] },
      dogEat: { frames: ["art/clean/dog-eat.png"] },
      hades: { frames: ["art/clean/hades.png"] },
      hadesWalk: { frames: ["art/clean/hades-walk-a.png", "art/clean/hades-walk-b.png"], fps: 3 },
      hadesHeartbreak: { frames: ["art/clean/hades-heartbreak.png"] },
      hadesPowerUp: { frames: ["art/clean/hades-power-up.png"] },
      hadesPoof: { frames: ["art/clean/hades-poof.png"] },
      hadesAndP: { frames: ["art/clean/hades-and-p-appear.png"] },
      persephone: { frames: ["art/clean/persephone.png"] },
      persephoneWalk: { frames: ["art/clean/persephone-walk-a.png", "art/clean/persephone-walk-b.png"], fps: 3 }
    }
  };
  // load the wall pictures too (the engine loads every string in a tile set; these sit one level down)
  for (const s of ["alone", "together"]) window.ASSETS[s].wallList = [...walls.edge, ...walls.inside, ...walls.columns];
})();
