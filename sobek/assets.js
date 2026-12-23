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
    hedge: ["../terrain/art/kit/hedge-marsh.png"], fence: "../terrain/art/kit/fence.png", shrine: "../terrain/art/kit/shrine.png",
    pen: "art/pen.png", icon: "art/sun.svg", hedgeBase: "#6a5a3a", tint: "rgba(255,230,120,0)"
  },
  sprites: {
    shepWalk: { frames: ["art/shep-walk-1.png", "art/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/shep-back-a.png", "art/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/shep-front.png"] },
    goatIdle: { frames: ["art/goat-idle.png"] },
    goatWalk: { frames: ["art/goat-walk-a.png", "art/goat-walk-b.png"], fps: 5 },
    goatStartle: { frames: ["art/goat-scared-2.png"] },
    goatJump: { frames: ["art/goat-scared-3.png", "art/goat-scared-4.png"], fps: 4 },
    goatPanic: { frames: ["art/goat-scared-4.png", "art/goat-scared-5.png"], fps: 6 },
    goatStiff: { frames: ["art/goat-scared-4.png"] },
    goatScared: { frames: ["art/goat-scared-2.png"] },
    goatFaint: { frames: ["art/goat-scared-4.png"] },
    sobek: { frames: ["art/sobek.png"] },
    sobekWalk: { frames: ["art/sobek-walk-a.png", "art/sobek-walk-b.png"], fps: 3 },
    sobekFlood: { frames: ["art/sobek-flood.png"] },
    crocIdle: { frames: ["art/croc.png"] },
    crocWalk: { frames: ["art/croc-walk-1.png", "art/croc-walk-2.png", "art/croc-walk-3.png", "art/croc-walk-4.png"], fps: 6 },
    crocSwim: { frames: ["art/croc-swim-1.png", "art/croc-swim-2.png", "art/croc-swim-3.png", "art/croc-swim-4.png"], fps: 5 },
    crocEatLand: { frames: ["art/croc-eat-land.png"] },
    crocEatWater: { frames: ["art/croc-eat-water.png"] }
  }
};
ASSETS.winter = ASSETS.summer;
