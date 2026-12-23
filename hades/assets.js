// ============================================================
//  ASSET MAP  —  the Hades level, from Kelly's Figma page "HADES"
//  in "Gods and Goats – Persephone". Layers marked P are for when
//  Persephone is there ("summer" here); the others are for when
//  Hades is alone ("winter" here). art/MANIFEST.md lists the frames.
// ============================================================
window.ASSETS = {
  summer: {
    land: "underworld", floor: ["../terrain/art/ash-floor.png"], lava: "../terrain/art/hardened-lava.png", lavaPink: "../terrain/art/pink-lava.png",
    hedge: ["art/hedge-leaves.png"], border: "art/wall-leaves.png", fence: "art/fence-1.png", fenceV: "art/fence-2.png",
    shrine: "art/shrine-p.png", pen: "art/pen.png", mud: "../terrain/art/mud.png", prop: ["../terrain/art/kit/boulder-ash.png"],
    pondSmall: "art/pond-small-p.png", pondMedium: "art/pond-medium-p.png", pondLarge: "art/pond-large-p.png",
    icon: "art/sun.svg", hedgeBase: "#4a1d1d", tint: "rgba(255,120,190,0.05)"
  },
  winter: {
    land: "underworld", floor: ["../terrain/art/ash-floor.png"], lava: "../terrain/art/lava.png",
    hedge: ["art/hedge-thorns.png"], border: "art/wall-thorns.png", fence: "art/fence-1.png", fenceV: "art/fence-2.png",
    shrine: "art/shrine.png", pen: "art/pen.png", mud: "../terrain/art/mud.png", prop: ["../terrain/art/kit/boulder-ash.png"],
    pondSmall: "art/pond-small.png", pondMedium: "art/pond-medium.png", pondLarge: "art/pond-large.png",
    icon: "art/snow.svg", hedgeBase: "#2a1414", tint: "rgba(40,0,30,0.10)"
  },
  sprites: {
    shepWalk: { frames: ["art/shep-walk-1.png", "art/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/shep-back-a.png", "art/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/shep-front.png"] },
    goatIdle: { frames: ["art/goat-idle.png"] },
    goatWalk: { frames: ["art/goat-walk-a.png", "art/goat-walk-b.png"], fps: 7 },
    goatScared: { frames: ["art/goat-scared.png"] },
    goatFaint: { frames: ["art/goat-faint.png"] },
    boneIdle: { frames: ["art/bone-goat.png"] },
    boneWalk: { frames: ["art/bone-goat-walk-a.png", "art/bone-goat-walk-b.png"], fps: 7 },
    boneScared: { frames: ["art/bone-goat-yell.png"] },
    boneFaint: { frames: ["art/bone-goat-faint.png"] },
    dog: { frames: ["art/dog.png"] },
    dogWalk: { frames: ["art/dog-walk-a.png", "art/dog-walk-b.png"], fps: 4 },
    dogHowl: { frames: ["art/dog-howl.png"] },
    dogEat: { frames: ["art/dog-eat.png"] },
    hades: { frames: ["art/hades.png"] },
    hadesWalk: { frames: ["art/hades-walk-a.png", "art/hades-walk-b.png"], fps: 3 },
    hadesHeartbreak: { frames: ["art/hades-heartbreak.png"] },
    hadesPowerUp: { frames: ["art/hades-power-up.png"] },
    hadesPoof: { frames: ["art/hades-poof.png"] },
    hadesAndP: { frames: ["art/hades-and-p-appear.png"] },
    persephone: { frames: ["art/persephone.png"] },
    persephoneWalk: { frames: ["art/persephone-walk-a.png", "art/persephone-walk-b.png"], fps: 3 }
  }
};
