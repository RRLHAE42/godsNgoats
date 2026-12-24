// ============================================================
//  ASSET MAP  —  the Tapio level, from Kelly's Figma page "Tapio"
//  in "Gods and Goats – Persephone". art/MANIFEST.md lists the layers.
// ============================================================
// Dec 23 (Kelly: "Typio's floor has the same problem as Hades"): floor is pine-floor-v2, a quiet pale lichen ground.
// AI assumption: its colour and motifs. pine-floor.png is kept.
window.ASSETS = {
  summer: {
    land: "pine-forest", floor: ["../terrain/art/pine-floor-v2.png"], hedge: ["art/hedge.png"], rock: "art/boulder.png",
    tree: ["art/tree-spruce.png", "art/tree-twin.png", "art/tree-pine.png", "art/tree-log.png", "art/tree-stump.png"],
    pen: "art/pen.png", shrine: "../terrain/art/kit/shrine.png", fence: "../terrain/art/kit/fence-v2.png", fenceAlong: "../terrain/art/kit/fence-v2-along.png", mud: "../terrain/art/forest-mud.png", mist: "art/mist.png",
    smashHedge: "art/clean/goat-hedge-smash.png", smashRock: "art/clean/goat-boulder-smash.png", smashShepherd: "art/clean/goat-shepherd-smash.png",
    icon: "art/sun.svg", hedgeBase: "#2f4a1c", tint: "rgba(255,230,120,0)"
  },
  sprites: {
    shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/clean/shep-front.png"] },
    shepDown: { frames: ["art/clean/shepherd-down.png"] },
    shepUp: { frames: ["art/clean/shepherd-up.png"] },
    goatIdle: { frames: ["art/clean/goat-idle.png"] },
    goatWalk: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], fps: 7 },
    goatScared: { frames: ["art/clean/goat-yell.png"] },
    goatFaint: { frames: ["art/clean/goat-yell.png"] },
    goatRear: { frames: ["art/clean/goat-rear.png"] },
    goatRun: { frames: ["art/clean/goat-charge-start.png", "art/clean/goat-run-2.png", "art/clean/goat-run-3.png", "art/clean/goat-run-4.png", "art/clean/goat-run-5.png"], fps: 12 },
    tapio: { frames: ["art/clean/tapio.png"] },
    tapioWalk: { frames: ["art/clean/tapio-walk-a.png", "art/clean/tapio-walk-b.png"], fps: 3 },
    tapioMagic: { frames: ["art/clean/tapio-magic.png"] }
  }
};
ASSETS.winter = ASSETS.summer;
