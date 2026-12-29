// ============================================================
//  ASSET MAP  —  the one place to skin the level.
//  Art comes from Kelly's Figma file "Gods and Goats – Persephone",
//  page "persephone". art/MANIFEST.md says which Figma frame each
//  file came from. Swap a file in art/ to re-skin.
//  Where a slot lists several files, tiles pick one at random
//  (hedges) or sprites play them in turn at fps (walk cycles).
// ============================================================
//  Ponds: the joining tiles in terrain/ponds.js (Dec 29), drawn in code: summer, freezing (the last 5 seconds of summer), frozen.
// The ground is the new floor pack (terrain/floors.js, Dec 28): Kelly's meadow path and its winter look stay; Mud, Ice.
if (window.FLOORS) FLOORS.preload(["meadow-path", "snow-path", "mud", "ice"]);
// Her own fences, pen and gate (Dec 29), one picture a square, same names as the shared set in terrain/art/pens
if (window.PENS) PENS.use("art/pens/");
// One kind of movable wall (Dec 29). Kelly: "Ones you already moved stay movable, ones you haven't moved yet freeze."
window.WALLS = { summer: "art/walls/movable.png", moved: "art/walls/movable-snowy.png", frozen: "art/walls/movable-frozen.png" };
// ---------- which goat (Dec 29) ----------
// Kelly, Dec 29: "Persephone gets original." "first" is Kelly's first Persephone goat, labeled Original; "new" is her fainting goat in the purple cape (Greece Figma file, Persephone pieces), with a stiff
// pose, a carrot and a pomegranate. Both stay here: change the one word to swap them. ?goat=new or ?goat=first in the address shows either.
const GOATS = {
  first: { tall: .82, lying: .6, eats: false,
    sprites: { goatIdle: { frames: ["art/clean/goat-idle.png"] }, goatWalk: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], fps: 7 }, goatScared: { frames: ["art/clean/goat-scared.png"] }, goatFaint: { frames: ["art/clean/goat-faint.png"] } },
    faces: { blank: ["art/clean/goat-idle.png", 0.292, 0.017, 0.721, 0.667], scared: ["art/clean/goat-scared.png", 0.308, 0.017, 0.687, 0.667] } },
  new: { tall: .86, lying: .47, eats: true,
    sprites: { goatIdle: { frames: ["art/goat-2/stand.png"] }, goatWalk: { frames: ["art/goat-2/walk-1.png", "art/goat-2/walk-2.png"], fps: 7 }, goatScared: { frames: ["art/goat-2/scared.png"] }, goatFaint: { frames: ["art/goat-2/faint.png"] },
      goatStiff: { frames: ["art/goat-2/stiff.png"] }, goatCarrot: { frames: ["art/goat-2/carrot.png"] }, goatPom: { frames: ["art/goat-2/pomegranate.png"] } },
    faces: { blank: ["art/goat-2/stand.png", 0.36, 0.05, 0.64, 0.585], scared: ["art/goat-2/scared.png", 0.36, 0.08, 0.62, 0.545] } }
};
window.GOAT = GOATS[(/[?&]goat=(new|first)\b/.exec(typeof location === "object" && location.search || "") || [])[1] || "first"];
// ---------- the Sirens (Dec 29) ----------
// Kelly: "can you make the sirens different colors, please?" The first is hers as she drew her; the others are recolors of the same six pictures
// (tools/recolor-siren.cjs). AI assumption: the colors. In the order they stand on the map, from the pen.
const recolor = name => ({ name, swap: f => f.replace(/siren-(idle|wander-a|wander-b|sing|chomp|eat)\.png/, `siren-${name}/$1.png`) });
window.SIRENS = [{ name: "gold" }, recolor("violet"), recolor("blue")];
window.ASSETS = {
  summer: {
    land: "meadow", ground: { path: "meadow-path", on: { mud: "mud" } }, hedge: ["art/hedge.png"], hedgeBloom: "art/hedge-magic.png",
    shrine: "art/shrine-big/shrine.png", pen: "art/pens/summer/14-whole-pen-shut.png",
    icon: "art/sun.svg", hedgeBase: "#4f7f35", tint: "rgba(255,230,120,0)"
  },
  winter: {
    land: "winter-meadow", ground: { path: "snow-path", on: { mud: "ice" } }, hedge: ["art/hedge-winter-2.png"],
    shrine: "art/shrine-big/shrine-winter.png", pen: "art/pens/winter/14-whole-pen-shut.png",
    icon: "art/snow.svg", hedgeBase: "#5a4636", tint: "rgba(190,225,245,0.10)"
  },
  sprites: {
    shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/clean/shep-front.png"] },
    ...window.GOAT.sprites,
    sirenIdle: { frames: ["art/clean/siren-idle.png"] },
    sirenWander: { frames: ["art/clean/siren-wander-a.png", "art/clean/siren-wander-b.png"], fps: 3 },
    sirenSing: { frames: ["art/clean/siren-sing.png"] },
    sirenChomp: { frames: ["art/clean/siren-chomp.png"] },
    sirenEat: { frames: ["art/clean/siren-eat.png"] },
    persephone: { frames: ["art/clean/persephone.png"] },
    persephoneWalk: { frames: ["art/clean/persephone-walk-a.png", "art/clean/persephone-walk-b.png"], fps: 4 },
    hadesStand: { frames: ["art/clean/hades-stand.png"] }, hadesKiss: { frames: ["art/clean/hades-kiss.png"] }, hadesHug: { frames: ["art/clean/hades-hug.png"] },   // Kelly's chibi Hades (Dec 29)
    hadesPoof: { frames: ["art/clean/hades-poof.png"] },
    comesBack: { frames: ["art/clean/comes-back.png"] }, spawnGoats: { frames: ["art/clean/spawn-goats.png"] }
  }
};
