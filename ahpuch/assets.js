// ============================================================
//  ASSET MAP  —  the Ah Puch level, from Kelly's Figma page "Ah Puch (death)" in "Gods and Goats – Persephone".
//  PLACEHOLDERS, drafted by AI until Kelly draws them: the scared goat (her goat, paled), the fainted goat (her goat,
//  tipped over), and the walls (plain carved stone blocks). The pen is borrowed from the Cernunnos page.
// ============================================================
window.ASSETS = {
  summer: {
    land: "underworld-stone", floor: ["../terrain/art/mountain-path.png"], quicksand: "../terrain/art/quicksand.png",
    wall: ["art/wall-placeholder-1.png", "art/wall-placeholder-2.png", "art/wall-placeholder-3.png", "art/wall-placeholder-1.png"],
    mud: "../terrain/art/mud.png", hedge: ["../terrain/art/kit/hedge-night.png"], fence: "../terrain/art/kit/fence.png", shrine: "../terrain/art/kit/shrine.png",
    pen: "art/pen.png", icon: "art/sun.svg", hedgeBase: "#463e54", tint: "rgba(80,30,110,0.06)"
  },
  sprites: {
    shepWalk: { frames: ["art/shep-walk-1.png", "art/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/shep-back-a.png", "art/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/shep-front.png"] },
    goatIdle: { frames: ["art/goat-idle.png"] },
    goatWalk: { frames: ["art/goat-walk-a.png", "art/goat-walk-b.png"], fps: 5 },
    goatStartle: { frames: ["art/goat-scared.png"] },
    goatJump: { frames: ["art/goat-scared.png"] },
    goatPanic: { frames: ["art/goat-scared.png"] },
    goatStiff: { frames: ["art/goat-idle.png"] },
    goatScared: { frames: ["art/goat-scared.png"] },
    goatFaint: { frames: ["art/goat-idle.png"] },
    ahpuch: { frames: ["art/ahpuch.png"] },
    ahpuchWalk: { frames: ["art/ahpuch-walk-1.png", "art/ahpuch-walk-2.png", "art/ahpuch-walk-3.png", "art/ahpuch-walk-2.png"], fps: 4 },
    owl: { frames: ["art/owl.png"] },
    owlFly: { frames: ["art/owl-fly-1.png", "art/owl-fly-2.png", "art/owl-fly-3.png", "art/owl-fly-4.png", "art/owl-fly-5.png"], fps: 10 },
    owlCarry: { frames: ["art/owl-carry-1.png", "art/owl-carry-2.png", "art/owl-carry-3.png"] },
    owlCarrying: { frames: ["art/owl-carry-4.png", "art/owl-carry-5.png"], fps: 3 }
  }
};
ASSETS.winter = ASSETS.summer;
