// ============================================================
//  ASSET MAP  —  the one place to skin the level.
//  Art comes from Kelly's Figma file "Gods and Goats – Persephone",
//  page "persephone". art/MANIFEST.md says which Figma frame each
//  file came from. Swap a file in art/ to re-skin.
//  Where a slot lists several files, tiles pick one at random
//  (hedges) or sprites play them in turn at fps (walk cycles).
// ============================================================
window.ASSETS = {
  summer: {
    land: "meadow", floor: ["../terrain/art/meadow-path-1.png", "../terrain/art/meadow-path-2.png", "../terrain/art/meadow-path-3.png"], mud: "../terrain/art/mud.png", hedge: ["art/hedge.png"], fence: "art/fence.png",
    shrine: "art/shrine.png", pen: "art/pen.png", pond: "art/pond-rim.png", pondDecor: "art/pond-lily.png", pondMedium: "art/pond-medium.png", pondLarge: "art/pond-large.png",
    prop: ["../terrain/art/kit/boulder.png"], icon: "art/sun.svg", hedgeBase: "#4f7f35", tint: "rgba(255,230,120,0)"
  },
  winter: {
    land: "winter-meadow", floor: ["../terrain/art/snow-path-1.png", "../terrain/art/snow-path-2.png", "../terrain/art/snow-path-3.png"], mud: "../terrain/art/ice.png", hedge: ["art/hedge-winter-1.png", "art/hedge-winter-2.png"], fence: "art/fence-winter.png",
    shrine: "art/shrine-winter.png", pen: "art/pen-winter.png", pond: "art/pond-ice-rim.png", pondDecor: "art/pond-ice-lily.png", pondMedium: "art/pond-ice-medium.png", pondLarge: "art/pond-ice-large.png",
    prop: ["../terrain/art/kit/boulder.png"], icon: "art/snow.svg", hedgeBase: "#5a4636", tint: "rgba(190,225,245,0.10)"
  },
  sprites: {
    shepWalk: { frames: ["art/shep-walk-1.png", "art/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/shep-back-a.png", "art/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/shep-front.png"] },
    goatIdle: { frames: ["art/goat-idle.png"] },
    goatWalk: { frames: ["art/goat-walk-a.png", "art/goat-walk-b.png"], fps: 7 },
    goatScared: { frames: ["art/goat-scared.png"] },
    goatFaint: { frames: ["art/goat-faint.png"] },
    sirenIdle: { frames: ["art/siren-idle.png"] },
    sirenWander: { frames: ["art/siren-wander-a.png", "art/siren-wander-b.png"], fps: 3 },
    sirenSing: { frames: ["art/siren-sing.png"] },
    sirenChomp: { frames: ["art/siren-chomp.png"] },
    sirenEat: { frames: ["art/siren-eat.png"] },
    persephone: { frames: ["art/persephone.png"] },
    persephoneWalk: { frames: ["art/persephone-walk-a.png", "art/persephone-walk-b.png"], fps: 4 },
    hadesA: { frames: ["art/hades-a.png"] }, hadesB: { frames: ["art/hades-b.png"] }, hadesPoof: { frames: ["art/hades-poof.png"] },
    comesBack: { frames: ["art/comes-back.png"] }, spawnGoats: { frames: ["art/spawn-goats.png"] }
  }
};
