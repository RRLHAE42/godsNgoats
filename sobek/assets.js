// ============================================================
//  ASSET MAP  —  the Sobek level, from Kelly's Figma page "Sobek" in
//  "Gods and Goats – Persephone". Ground tiles come from the shared terrain pack.
// ============================================================
window.ASSETS = {
  summer: {
    land: "marsh", floor: ["../terrain/art/sand-path.png"], mud: "../terrain/art/mud.png", quicksand: "../terrain/art/quicksand.png",
    stagnant: "../terrain/art/water-stagnant.png", water: ["../terrain/art/water-full.png", "../terrain/art/water-partial.png", "../terrain/art/water-dry.png"],
    stone: ["art/wall-stone-1.png", "art/wall-stone-2.png", "art/wall-stone-3.png", "art/wall-stone-4.png"],
    plant: ["art/wall-plant-1.png", "art/wall-plant-2.png", "art/wall-plant-3.png", "art/wall-plant-4.png"],
    hedge: ["../terrain/art/kit/hedge-marsh.png"], fence: "../terrain/art/kit/fence-v2.png", fenceAlong: "../terrain/art/kit/fence-v2-along.png", shrine: "../terrain/art/kit/shrine.png",
    pen: "art/pen.png", icon: "art/sun.svg", hedgeBase: "#6a5a3a", tint: "rgba(255,230,120,0)"
  },
  sprites: {
    shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/clean/shep-front.png"] },
    goatIdle: { frames: ["art/clean/goat-idle.png"] },
    goatWalk: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], fps: 5 },
    goatStartle: { frames: ["art/clean/goat-scared-2.png"] },
    goatJump: { frames: ["art/clean/goat-scared-3.png", "art/clean/goat-scared-4.png"], fps: 4 },
    goatPanic: { frames: ["art/clean/goat-scared-4.png", "art/clean/goat-scared-5.png"], fps: 6 },
    goatStiff: { frames: ["art/clean/goat-scared-4.png"] },
    goatScared: { frames: ["art/clean/goat-scared-2.png"] },
    goatFaint: { frames: ["art/clean/goat-scared-4.png"] },
    sobek: { frames: ["art/clean/sobek.png"] },
    sobekWalk: { frames: ["art/clean/sobek-walk-a.png", "art/clean/sobek-walk-b.png"], fps: 3 },
    sobekFlood: { frames: ["art/clean/sobek-flood.png"] },
    crocIdle: { frames: ["art/clean/croc.png"] },
    crocWalk: { frames: ["art/clean/croc-walk-1.png", "art/clean/croc-walk-2.png", "art/clean/croc-walk-3.png", "art/clean/croc-walk-4.png"], fps: 6 },
    crocSwim: { frames: ["art/clean/croc-swim-1.png", "art/clean/croc-swim-2.png", "art/clean/croc-swim-3.png", "art/clean/croc-swim-4.png"], fps: 5 },
    crocEatLand: { frames: ["art/clean/croc-eat-land.png"] },
    crocEatWater: { frames: ["art/clean/croc-eat-water.png"] }
  }
};
ASSETS.winter = ASSETS.summer;
