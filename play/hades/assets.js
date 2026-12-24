// ============================================================
//  ASSET MAP  —  the Hades level, from Kelly's Figma page "HADES"
//  in "Gods and Goats – Persephone". Layers marked P are for when
//  Persephone is there ("summer" here); the others are for when
//  Hades is alone ("winter" here). art/MANIFEST.md lists the frames.
// ============================================================
// Dec 23 (Kelly: "reimagine that because everything gets lost in it"): floor is ash-floor-v2, a quiet pale ash stone.
// AI assumption: its colour and motifs. Her walls and effects are unchanged; ash-floor.png is kept.
window.ASSETS = {
  summer: {
    land: "underworld", floor: ["../terrain/art/ash-floor-v2.png"], lava: "../terrain/art/hardened-lava.png", lavaPink: "../terrain/art/pink-lava.png",
    hedge: ["art/hedge-leaves.png"], border: "art/wall-leaves.png", fence: "art/fence-1.png", fenceV: "art/fence-2.png",
    shrine: "art/shrine-p.png", pen: "art/pen.png", mud: "../terrain/art/mud.png", prop: ["../terrain/art/kit/boulder-ash.png"],
    pondSmall: "art/pond-small-p.png", pondMedium: "art/pond-medium-p.png", pondLarge: "art/pond-large-p.png",
    icon: "art/sun.svg", hedgeBase: "#4a1d1d", tint: "rgba(255,120,190,0.05)"
  },
  winter: {
    land: "underworld", floor: ["../terrain/art/ash-floor-v2.png"], lava: "../terrain/art/lava.png",
    hedge: ["art/hedge-thorns.png"], border: "art/wall-thorns.png", fence: "art/fence-1.png", fenceV: "art/fence-2.png",
    shrine: "art/shrine.png", pen: "art/pen.png", mud: "../terrain/art/mud.png", prop: ["../terrain/art/kit/boulder-ash.png"],
    pondSmall: "art/pond-small.png", pondMedium: "art/pond-medium.png", pondLarge: "art/pond-large.png",
    icon: "art/snow.svg", hedgeBase: "#2a1414", tint: "rgba(40,0,30,0.10)"
  },
  sprites: {
    shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/clean/shep-front.png"] },
    goatIdle: { frames: ["art/clean/goat-idle.png"] },
    goatWalk: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], fps: 7 },
    goatScared: { frames: ["art/clean/goat-scared.png"] },
    goatFaint: { frames: ["art/clean/goat-faint.png"] },
    boneIdle: { frames: ["art/clean/bone-goat.png"] },
    boneWalk: { frames: ["art/clean/bone-goat-walk-a.png", "art/clean/bone-goat-walk-b.png"], fps: 7 },
    boneScared: { frames: ["art/clean/bone-goat-yell.png"] },
    boneFaint: { frames: ["art/clean/bone-goat-faint.png"] },
    dog: { frames: ["art/clean/dog.png"] },
    dogWalk: { frames: ["art/clean/dog-walk-a.png", "art/clean/dog-walk-b.png"], fps: 4 },
    dogHowl: { frames: ["art/clean/dog-howl.png"] },
    dogEat: { frames: ["art/clean/dog-eat.png"] },
    hades: { frames: ["art/clean/hades.png"] },
    hadesWalk: { frames: ["art/clean/hades-walk-a.png", "art/clean/hades-walk-b.png"], fps: 3 },
    hadesHeartbreak: { frames: ["art/clean/hades-heartbreak.png"] },
    hadesPowerUp: { frames: ["art/clean/hades-power-up.png"] },
    hadesPoof: { frames: ["art/clean/hades-poof.png"] },
    hadesAndP: { frames: ["art/clean/hades-and-p-appear.png"] },
    persephone: { frames: ["art/clean/persephone.png"] },
    persephoneWalk: { frames: ["art/clean/persephone-walk-a.png", "art/clean/persephone-walk-b.png"], fps: 3 }
  }
};
