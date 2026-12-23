// ============================================================
//  ASSET MAP  —  the Baal level, from Kelly's Figma page "Baal" in "Gods and Goats – Persephone".
//  The herd goats are borrowed from the Pan page, as Kelly asked, until Baal's goats are drawn.
//  The ground comes from the shared terrain pack (grassland, cracked earth in a drought, mud, flood water).
// ============================================================
window.ASSETS = {
  summer: {
    land: "highland", floor: ["../terrain/art/grassland.png"], dry: "../terrain/art/water-dry.png", mud: "../terrain/art/mud.png",
    water: ["../terrain/art/water-full.png", "../terrain/art/water-partial.png", "../terrain/art/water-dry.png"],
    // maze kit (Dec 23): Kelly's Baal pieces that stand alone are the obstacles (X); her straight, tee, corner and gate wall
    // pieces wait for a wall set (AI assumption). The walls are the shared hedge, toned for the fields.
    props: ["art/wall-ruin.png", "art/wall-ram-pillar.png", "art/wall-post.png", "art/wall-brazier.png", "art/wall-altar.png", "art/wall-bramble.png", "art/wall-boulders.png", "art/wall-pit.png", "art/wall-amphora.png", "art/wall-bull.png", "art/wall-wheat.png", "art/wall-wheat.png"],
    hedge: ["../terrain/art/kit/hedge-dry.png"], fence: "../terrain/art/kit/fence.png", shrine: "../terrain/art/kit/shrine.png",
    pen: "art/pen.png", icon: "art/sun.svg", hedgeBase: "#5a3a3a", tint: "rgba(255,230,120,0)",
    fx: ["art/fx-cloud.png", "art/fx-rain.png", "art/fx-sun.png", "art/fx-dust-devil.png", "art/fx-dust.png", "art/fx-ring.png", "art/fx-bolt-2.png", "art/fx-strike.png"],
    taunts: ["art/taunt-rainmaker.png", "art/taunt-storm.png", "art/taunt-drought.png", "art/taunt-goat-charge.png", "art/taunt-lightning.png", "art/taunt-thunder-voice.png"]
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
    baal: { frames: ["art/baal.png"] },
    baalWalk: { frames: ["art/baal-walk-a.png", "art/baal-walk-b.png"], fps: 3 }
  }
};
ASSETS.winter = ASSETS.summer;
