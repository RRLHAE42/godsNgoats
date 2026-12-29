// ============================================================
//  ASSET MAP  —  the Hades level, Cerberus boss (Dec 29; a copy of the skeleton goats level, hades-bones/, kept as it was; no new
//  pictures: the honey cake and sleeping Cerberus are drawn in code in god.js as stand-ins, and dog-eat.png is kept but no longer
//  used in play). Before that: skeleton goats (Dec 29; a copy of version 2, hades-v2/, which is kept as it was). One set of tiles for each half of the clock: "alone" (Hades on his own) and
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
//  The ground is the new floor pack (terrain/floors.js, Dec 28): Ash path, Purple mud, Lava, Pink lava, Cooled lava.
// ============================================================
// ------------------------------------------------------------
//  THE REGULAR GOAT: ONE SWAP POINT (Dec 29). Kelly (Dec 29, voice): "in Hades' world they should just all be skeletons. And
//  then when Persephone shows up, they toggle back to the other style of goat." The skeletons are always Kelly's Hades
//  skeleton set (art/clean/bone-goat*). The goat they turn back into is REGULAR_GOAT below:
//    "hades" = Kelly's Hades goat (dark brown, ember swirl blanket, red scarf), the goat this level had before (default);
//    "grey"  = Kelly's grey spotted Persephone goat (orange scarf), copied into art/goats-grey/ from greek-v2-for-app/goats/persephone.
//  To swap: change REGULAR_GOAT, or add a new set to GOAT_SETS (stand, walk 1, walk 2, scared, faint; 200 px tall, feet at the
//  bottom edge, like these). The goat's face in the speech bubbles follows the same choice.
//  For a side-by-side try without an edit, ?goat=grey or ?goat=hades on the address picks one (AI assumption, test aid only).
// ------------------------------------------------------------
(() => {
  const REGULAR_GOAT = "hades";
  const GOAT_SETS = {
    hades: { stand: "art/clean/goat-idle.png", walk: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], scared: "art/clean/goat-scared.png", faint: "art/clean/goat-faint.png" },
    grey: { stand: "art/goats-grey/goat-stand.png", walk: ["art/goats-grey/goat-walk-1.png", "art/goats-grey/goat-walk-2.png"], scared: "art/goats-grey/goat-scared.png", faint: "art/goats-grey/goat-faint-130.png" }
  };
  // Kelly's Hades skeleton set. bone-goat-faint-130 is her bone-goat-faint with 4 clear rows added on top (no pixel of hers
  // changed), so it is drawn at the same scale as her 200 x 130 fainted goat and the switch doesn't grow it by 3%.
  const SKELETON = { stand: "art/clean/bone-goat.png", walk: ["art/clean/bone-goat-walk-a.png", "art/clean/bone-goat-walk-b.png"], scared: "art/clean/bone-goat-yell.png", faint: "art/clean/bone-goat-faint-130.png" };
  let pick = REGULAR_GOAT;
  try { const q = new URLSearchParams(location.search).get("goat"); if (q && GOAT_SETS[q]) pick = q; } catch (_) {}
  const G = GOAT_SETS[pick] || GOAT_SETS.hades;
  window.GOAT_ART = { regular: pick, goat: G, skeleton: SKELETON };
  const W = "art/walls/";
  const walls = {
    edge: ["wall-greenkey", "wall-cracked", "wall-greenkey", "wall-ghost", "wall-cracked", "wall-greenkey", "wall-greenfire", "wall-cracked", "wall-greenkey", "wall-cracked", "wall-skull"].map(n => W + n + ".png"),
    inside: ["wall-cracked", "wall-pomegranate", "wall-cracked", "wall-rivercoin", "wall-cracked", "wall-cerberus", "wall-cracked", "wall-lily"].map(n => W + n + ".png"),
    columns: ["col-fallen-ghost", "col-greenfire", "col-skullbone", "col-cerberus", "col-broken", "col-pomegranate", "col-lily", "col-green", "col-greenscroll"].map(n => W + n + ".png")
  };
  const shared = { land: "underworld", ground: { path: "ash-path" }, fence: "art/fence-1.png", pen: "art/pen.png", walls };
  if (window.FLOORS) FLOORS.preload(["underworld-mud", "lava", "pink-lava", "cooled-lava"]);
  window.ASSETS = {
    alone: Object.assign({}, shared, {
      lane: "art/hedge-thorns.png", shrine: "art/shrine.png",
      river: { small: "art/pond-small.png", medium: "art/pond-medium.png", large: "art/pond-large.png" },
      tint: "rgba(40,0,30,0.06)"
    }),
    together: Object.assign({}, shared, {
      lane: "art/hedge-leaves.png", shrine: "art/shrine-p.png",
      river: { small: "art/pond-small-p.png", medium: "art/pond-medium-p.png", large: "art/pond-large-p.png" },
      tint: "rgba(255,120,190,0.05)"
    }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the regular goat (REGULAR_GOAT above) and the skeletons: the same five poses, so the switch never jumps
      goatIdle: { frames: [G.stand] },
      goatWalk: { frames: G.walk, fps: 7 },
      goatScared: { frames: [G.scared] },
      goatFaint: { frames: [G.faint] },
      boneIdle: { frames: [SKELETON.stand] },
      boneWalk: { frames: SKELETON.walk, fps: 7 },
      boneScared: { frames: [SKELETON.scared] },
      boneFaint: { frames: [SKELETON.faint] },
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
