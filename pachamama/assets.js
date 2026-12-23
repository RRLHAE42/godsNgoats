// ============================================================
//  ASSET MAP  —  the Pachamama level, from Kelly's Figma page
//  "Pachamama" in "Gods and Goats – Persephone". The herd here is
//  llamas; the goat slots below hold Kelly's llama art.
// ============================================================
window.ASSETS = {
  summer: {
    stages: ["art/tile-empty.png", "art/tile-potatoes.png", "art/tile-sprouting.png", "art/tile-grown.png", "art/tile-overgrown.png"],
    pen: "art/pen.png", drop: "art/falling-potatoes.png",
    icon: "art/sun.svg", hedgeBase: "#2f5a22", tint: "rgba(255,230,120,0)"
  },
  sprites: {
    shepWalk: { frames: ["art/shep-walk-1.png", "art/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/shep-back-a.png", "art/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/shep-front.png"] },
    shepPummel: { frames: ["art/shepherd-pummel.png"] },
    shepWipe: { frames: ["art/shepherd-wipe-1.png", "art/shepherd-wipe-2.png", "art/shepherd-wipe-3.png"], fps: 2 },
    goatIdle: { frames: ["art/llama.png"] },
    goatWalk: { frames: ["art/llama-walk-a.png", "art/llama-walk-b.png"], fps: 5 },
    goatScared: { frames: ["art/llama-scared.png"] },
    goatFaint: { frames: ["art/llama-grumpy.png"] },
    llamaSpit: { frames: ["art/llama-spit.png"] },
    llamaPummel: { frames: ["art/llama-pummel.png"] },
    llamaMow: { frames: ["art/llama-mow.png"] },
    pacha: { frames: ["art/pachamama.png"] },
    pachaWalk: { frames: ["art/pachamama-walk-a.png", "art/pachamama-walk-b.png"], fps: 3 },
    pachaRain: { frames: ["art/potato-rain.png"] }
  }
};
ASSETS.winter = ASSETS.summer;
