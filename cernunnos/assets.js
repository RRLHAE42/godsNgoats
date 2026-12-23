// ============================================================
//  ASSET MAP  —  the Cernunnos level, from Kelly's Figma page
//  "cernnunos" in "Gods and Goats – Persephone". art/MANIFEST.md
//  lists which layer each file came from.
// ============================================================
window.ASSETS = {
  summer: {
    land: "deep-forest", floor: ["../terrain/art/forest-floor.png"], mud: "../terrain/art/forest-mud.png", hedge: ["art/hedge.png"],
    pen: "art/pen.png", shrine: "../terrain/art/kit/shrine.png", fence: "../terrain/art/kit/fence.png", prop: ["../terrain/art/kit/boulder.png"],
    pondSmall: "art/pond-small.png", pondMedium: "art/pond-medium.png", pondLarge: "art/pond-large.png",
    icon: "art/sun.svg", hedgeBase: "#3c5a22", tint: "rgba(255,230,120,0)"
  },
  sprites: {
    shepWalk: { frames: ["art/shep-walk-1.png", "art/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/shep-back-a.png", "art/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/shep-front.png"] },
    goatIdle: { frames: ["art/goat-idle.png"] },
    goatWalk: { frames: ["art/goat-walk-a.png", "art/goat-walk-b.png"], fps: 7 },
    goatScared: { frames: ["art/goat-scared.png"] },
    goatFaint: { frames: ["art/goat-faint.png"] },
    cern: { frames: ["art/cern.png"] },
    cernWalk: { frames: ["art/cern-walk-a.png", "art/cern-walk-b.png"], fps: 3 },
    cernMagic: { frames: ["art/cern-magic.png"] },
    dog: { frames: ["art/ghost-dog.png"] },
    dogWalk: { frames: ["art/ghost-dog-run-1.png", "art/ghost-dog-run-2.png", "art/ghost-dog-run-3.png", "art/ghost-dog-run-4.png", "art/ghost-dog-run-5.png"], fps: 6 },
    dogRun: { frames: ["art/ghost-dog-run-1.png", "art/ghost-dog-run-2.png", "art/ghost-dog-run-3.png", "art/ghost-dog-run-4.png", "art/ghost-dog-run-5.png"], fps: 12 },
    dogHowl: { frames: ["art/ghost-dog-howl.png"] },
    dogEat: { frames: ["art/ghost-dog-eat.png"] }
  }
};
ASSETS.winter = ASSETS.summer;
