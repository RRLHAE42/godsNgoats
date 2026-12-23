// ============================================================
//  ASSET MAP  —  the Tapio level, from Kelly's Figma page "Tapio"
//  in "Gods and Goats – Persephone". art/MANIFEST.md lists the layers.
// ============================================================
window.ASSETS = {
  summer: {
    land: "pine-forest", floor: ["../terrain/art/pine-floor.png"], hedge: ["art/hedge.png"], rock: "art/boulder.png",
    tree: ["art/tree-spruce.png", "art/tree-twin.png", "art/tree-pine.png", "art/tree-log.png", "art/tree-stump.png"],
    pen: "art/pen.png", shrine: "../terrain/art/kit/shrine.png", fence: "../terrain/art/kit/fence.png", mud: "../terrain/art/forest-mud.png", mist: "art/mist.png",
    smashHedge: "art/goat-hedge-smash.png", smashRock: "art/goat-boulder-smash.png", smashShepherd: "art/goat-shepherd-smash.png",
    icon: "art/sun.svg", hedgeBase: "#2f4a1c", tint: "rgba(255,230,120,0)"
  },
  sprites: {
    shepWalk: { frames: ["art/shep-walk-1.png", "art/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/shep-back-a.png", "art/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/shep-front.png"] },
    shepDown: { frames: ["art/shepherd-down.png"] },
    shepUp: { frames: ["art/shepherd-up.png"] },
    goatIdle: { frames: ["art/goat-idle.png"] },
    goatWalk: { frames: ["art/goat-walk-a.png", "art/goat-walk-b.png"], fps: 7 },
    goatScared: { frames: ["art/goat-yell.png"] },
    goatFaint: { frames: ["art/goat-yell.png"] },
    goatRear: { frames: ["art/goat-rear.png"] },
    goatRun: { frames: ["art/goat-charge-start.png", "art/goat-run-2.png", "art/goat-run-3.png", "art/goat-run-4.png", "art/goat-run-5.png"], fps: 12 },
    tapio: { frames: ["art/tapio.png"] },
    tapioWalk: { frames: ["art/tapio-walk-a.png", "art/tapio-walk-b.png"], fps: 3 },
    tapioMagic: { frames: ["art/tapio-magic.png"] }
  }
};
ASSETS.winter = ASSETS.summer;
