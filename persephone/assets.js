// ============================================================
//  ASSET MAP  —  the one place to skin the level.
//  Art comes from the Figma file "Gods and Goats – Persephone".
//  Each season has its own set. Swap a file in art/ to re-skin.
//  Animated sprites: list several frames and set fps.
// ============================================================
window.ASSETS = {
  summer: {
    floor: "art/floor.png", hedge: "art/hedge.png", fence: "art/fenceS.svg",
    shrine: "art/shrineS.svg", pen: "art/penS.svg",
    goat: "art/goatCrown.png", icon: "art/sun.svg",
    hedgeBase: "#4f7f35", tint: "rgba(255,230,120,0)"
  },
  winter: {
    floor: "art/floorW.svg", hedge: "art/hedgeW.svg", fence: "art/fenceW.svg",
    shrine: "art/shrineW.svg", pen: "art/penW.svg",
    goat: "art/goatFrost.png", icon: "art/snow.svg",
    hedgeBase: "#5a4636", tint: "rgba(190,225,245,0.10)"
  },
  sprites: {
    shepWalk: { frames: ["art/shep-walk-1.png", "art/shep-walk-2.png"], fps: 6 },
    shepStand: { frames: ["art/shep-front.png"] },
    goatScared: { frames: ["art/goatScared.png"] },
    goatFaint: { frames: ["art/goatFaint.png"] },
    sirenIdle: { frames: ["art/sirenIdle.svg"] },
    sirenSing: { frames: ["art/sirenSing.svg"] },
    sirenChomp: { frames: ["art/sirenChomp.svg"] },
    sirenEat: { frames: ["art/sirenEat.svg"] },
    flip: { frames: ["art/flip.svg"] },
    persephone: { frames: ["art/persephone.svg"] }
  }
};
