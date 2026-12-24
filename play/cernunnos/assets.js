// ============================================================
//  ASSET MAP  —  the Cernunnos level, from Kelly's Figma page
//  "cernnunos" in "Gods and Goats – Persephone". art/MANIFEST.md
//  lists which layer each file came from.
// ============================================================
window.ASSETS = {
  summer: {
    land: "deep-forest", floor: ["../terrain/art/forest-floor.png"], mud: "../terrain/art/forest-mud.png", hedge: ["art/hedge.png"],
    pen: "art/pen.png", shrine: "../terrain/art/kit/shrine.png", fence: "../terrain/art/kit/fence-v2.png", fenceAlong: "../terrain/art/kit/fence-v2-along.png", prop: ["../terrain/art/kit/boulder.png"],
    pondSmall: "art/pond-small.png", pondMedium: "art/pond-medium.png", pondLarge: "art/pond-large.png",
    icon: "art/sun.svg", hedgeBase: "#3c5a22", tint: "rgba(255,230,120,0)"
  },
  sprites: {
    shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/clean/shep-front.png"] },
    goatIdle: { frames: ["art/clean/goat-idle.png"] },
    goatWalk: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], fps: 7 },
    goatScared: { frames: ["art/clean/goat-scared.png"] },
    goatFaint: { frames: ["art/clean/goat-faint.png"] },
    cern: { frames: ["art/clean/cern.png"] },
    cernWalk: { frames: ["art/clean/cern-walk-a.png", "art/clean/cern-walk-b.png"], fps: 3 },
    cernMagic: { frames: ["art/clean/cern-magic.png"] },
    dog: { frames: ["art/clean/ghost-dog.png"] },
    dogWalk: { frames: ["art/clean/ghost-dog-run-1.png", "art/clean/ghost-dog-run-2.png", "art/clean/ghost-dog-run-3.png", "art/clean/ghost-dog-run-4.png", "art/clean/ghost-dog-run-5.png"], fps: 6 },
    dogRun: { frames: ["art/clean/ghost-dog-run-1.png", "art/clean/ghost-dog-run-2.png", "art/clean/ghost-dog-run-3.png", "art/clean/ghost-dog-run-4.png", "art/clean/ghost-dog-run-5.png"], fps: 12 },
    dogHowl: { frames: ["art/clean/ghost-dog-howl.png"] },
    dogEat: { frames: ["art/clean/ghost-dog-eat.png"] }
  }
};
ASSETS.winter = ASSETS.summer;
