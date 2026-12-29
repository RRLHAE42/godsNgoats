// ============================================================
//  ASSET MAP  —  the one place to skin the level.
//  Art comes from Kelly's Figma file "Gods and Goats – Persephone",
//  page "persephone". art/MANIFEST.md says which Figma frame each
//  file came from. Swap a file in art/ to re-skin.
//  Where a slot lists several files, tiles pick one at random
//  (hedges) or sprites play them in turn at fps (walk cycles).
// ============================================================
//  The ponds keep Kelly's stone edge, lily pads and flowers (the -open files are her pictures with the water cut out), over
//  the new Deep water, Pond freezing over (the last 5 seconds of summer) and Pond frozen.
// The ground is the new floor pack (terrain/floors.js, Dec 28): Kelly's meadow path and its winter look stay; Mud, Ice.
if (window.FLOORS) FLOORS.preload(["meadow-path", "snow-path", "mud", "ice", "deep-water", "pond-freezing", "pond-frozen"]);
// Rocks: Kelly's own pack (Dec 29: "replace your wireframe rocks with the rocks I'm giving you", "sprinkle them throughout Persephone's level
// appropriately"). Six of the nine are hers; jagged, cracked and red crystals are kept for Hades. Each has its own snowy twin for winter
// (her winter pack, same order), so a rock keeps its place and size and only its picture changes.
const ROCK_NAMES = ["round", "slab", "pebbles", "mossy", "sprout", "stacked"];
const ROCKS = ROCK_NAMES.map(n => "art/rocks/" + n + ".png"), ROCKS_WINTER = ROCK_NAMES.map(n => "art/rocks/" + n + "-winter.png");
// ---------- which goat (Dec 29) ----------
// "first" is Kelly's first Persephone goat; "new" is her fainting goat in the purple cape (Greece Figma file, Persephone pieces), with a stiff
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
window.ASSETS = {
  summer: {
    land: "meadow", ground: { path: "meadow-path", on: { mud: "mud" } }, hedge: ["art/hedge.png"], hedgeBloom: "art/hedge-magic.png", fence: "../terrain/art/kit/fence-v2.png", fenceAlong: "../terrain/art/kit/fence-v2-along.png",
    shrine: "art/shrine-big/shrine.png", pen: "../terrain/art/pens/summer/14-whole-pen-shut.png", pond: "art/pond-rim-open.png", pondDecor: "art/pond-lily-open.png", pondMedium: "art/pond-medium-open.png", pondLarge: "art/pond-large.png",
    prop: ROCKS, icon: "art/sun.svg", hedgeBase: "#4f7f35", tint: "rgba(255,230,120,0)"
  },
  winter: {
    land: "winter-meadow", ground: { path: "snow-path", on: { mud: "ice" } }, hedge: ["art/hedge-winter-1.png", "art/hedge-winter-2.png"], fence: "../terrain/art/kit/fence-winter-v2.png", fenceAlong: "../terrain/art/kit/fence-winter-v2-along.png",
    shrine: "art/shrine-big/shrine-winter.png", pen: "../terrain/art/pens/winter/14-whole-pen-shut.png", pond: "art/pond-ice-rim-open.png", pondDecor: "art/pond-ice-lily-open.png", pondMedium: "art/pond-ice-medium-open.png", pondLarge: "art/pond-ice-large.png",
    prop: ROCKS_WINTER, icon: "art/snow.svg", hedgeBase: "#5a4636", tint: "rgba(190,225,245,0.10)"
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
    hadesA: { frames: ["art/clean/hades-a.png"] }, hadesB: { frames: ["art/clean/hades-b.png"] }, hadesPoof: { frames: ["art/clean/hades-poof.png"] },
    comesBack: { frames: ["art/clean/comes-back.png"] }, spawnGoats: { frames: ["art/clean/spawn-goats.png"] }
  }
};
