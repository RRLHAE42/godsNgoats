// ============================================================
//  ASSET MAP  —  the Ah Puch level, from Kelly's Figma page "Ah Puch (death)" in "Gods and Goats – Persephone".
//  PLACEHOLDERS, drafted by AI until Kelly draws them: the scared goat (her goat, paled), the fainted goat (her goat,
//  tipped over), and the walls (plain carved stone blocks). The pen is borrowed from the Cernunnos page.
// ============================================================
window.ASSETS = {
  summer: {
    land: "underworld-stone", floor: ["../terrain/art/mountain-path.png"], quicksand: "../terrain/art/quicksand.png",
    wall: ["art/wall-placeholder-1.png", "art/wall-placeholder-2.png", "art/wall-placeholder-3.png", "art/wall-placeholder-1.png"],
    mud: "../terrain/art/mud.png", hedge: ["../terrain/art/kit/hedge-night.png"], fence: "../terrain/art/kit/fence-v2.png", fenceAlong: "../terrain/art/kit/fence-v2-along.png", shrine: "../terrain/art/kit/shrine.png",
    pen: "art/pen.png", icon: "art/sun.svg", hedgeBase: "#463e54", tint: "rgba(80,30,110,0.06)"
  },
  sprites: {
    shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/clean/shep-front.png"] },
    goatIdle: { frames: ["art/clean/goat-idle.png"] },
    goatWalk: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], fps: 5 },
    goatStartle: { frames: ["art/clean/goat-scared.png"] },
    goatJump: { frames: ["art/clean/goat-scared.png"] },
    goatPanic: { frames: ["art/clean/goat-scared.png"] },
    goatStiff: { frames: ["art/clean/goat-idle.png"] },
    goatScared: { frames: ["art/clean/goat-scared.png"] },
    goatFaint: { frames: ["art/clean/goat-idle.png"] },
    ahpuch: { frames: ["art/clean/ahpuch.png"] },
    ahpuchWalk: { frames: ["art/clean/ahpuch-walk-1.png", "art/clean/ahpuch-walk-2.png", "art/clean/ahpuch-walk-3.png", "art/clean/ahpuch-walk-2.png"], fps: 4 },
    owl: { frames: ["art/clean/owl.png"] },
    owlFly: { frames: ["art/clean/owl-fly-1.png", "art/clean/owl-fly-2.png", "art/clean/owl-fly-3.png", "art/clean/owl-fly-4.png", "art/clean/owl-fly-5.png"], fps: 10 },
    owlCarry: { frames: ["art/clean/owl-carry-1.png", "art/clean/owl-carry-2.png", "art/clean/owl-carry-3.png"] },
    owlCarrying: { frames: ["art/clean/owl-carry-4.png", "art/clean/owl-carry-5.png"], fps: 3 }
  }
};
ASSETS.winter = ASSETS.summer;
