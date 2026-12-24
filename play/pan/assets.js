// ============================================================
//  ASSET MAP for the Pan level. Art is Kelly's, from the Figma file
//  "Gods and Goats – Persephone", page "Pan 2" (art/MANIFEST.md lists
//  each frame). The shepherd and the flat path tile are shared with
//  the Persephone level. No seasons here, so there is one set.
// ============================================================
window.ASSETS = {
  summer: {
    land: "grove", floor: ["../terrain/art/grove-path-1.png", "../terrain/art/grove-path-2.png", "../terrain/art/grove-path-3.png"], mud: "../terrain/art/grove-mud.png",
    hedge: ["art/hedge.png"], border: "art/wall.png", fence: "art/fence.png", fenceV: "art/fence-v.png",
    shrine: "art/shrine.png", pen: "art/pen.png", pondSmall: "art/pond-small.png", pondMedium: "art/pond-medium.png", pondLarge: "art/pond-large.png",
    prop: ["../terrain/art/kit/boulder.png"], icon: "art/sun.svg", hedgeBase: "#3d4a1e", tint: "rgba(255,230,120,0)"
  },
  sprites: {
    shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/clean/shep-front.png"] },
    goatIdle: { frames: ["art/clean/goat-idle.png"] },
    goatWalk: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], fps: 7 },
    goatScared: { frames: ["art/clean/goat-scared.png"] },
    goatFaint: { frames: ["art/clean/goat-faint.png"] },
    pan: { frames: ["art/clean/pan.png"] },
    panWalk: { frames: ["art/clean/pan-walk-a.png", "art/clean/pan-walk-b.png"], fps: 3 },
    satyr: { frames: ["art/clean/satyr.png"] },
    satyrWalk: { frames: ["art/clean/satyr-walk-a.png", "art/clean/satyr-walk-b.png"], fps: 3 },
    satyrDance: { frames: ["art/clean/satyr-dance-1.png", "art/clean/satyr-dance-2.png", "art/clean/satyr-dance-3.png", "art/clean/satyr-dance-4.png", "art/clean/satyr-dance-5.png"], fps: 5 }
  }
};
ASSETS.winter = ASSETS.summer;
