// ============================================================
//  ASSET MAP  —  the Pachamama level, from Kelly's Figma page
//  "Pachamama" in "Gods and Goats – Persephone". The herd here is
//  llamas; the goat slots below hold Kelly's llama art.
// ============================================================
window.ASSETS = {
  summer: {
    land: "andes", stages: ["../terrain/art/potato-bare.png", "../terrain/art/potato-planted.png", "../terrain/art/potato-sprouting.png", "../terrain/art/potato-grown.png", "../terrain/art/potato-overgrown.png"], water: ["../terrain/art/water-full.png", "../terrain/art/water-partial.png", "../terrain/art/water-dry.png"],
    obstacles: ["art/obst-boulder.png", "art/obst-doorway.png", "art/obst-stairs.png", "art/obst-altar.png", "art/obst-rubble.png", "art/obst-hut.png", "art/obst-channel.png", "art/obst-cactus.png", "art/obst-potato-sacks.png"],
    mud: "../terrain/art/mud.png", hedge: ["../terrain/art/kit/hedge-dry.png"], fence: "../terrain/art/kit/fence.png", shrine: "../terrain/art/kit/shrine.png",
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
    pachaRain: { frames: ["art/potato-rain.png"] },
    amaruCoil: { frames: ["art/amaru-coiled.png"] },
    amaruFlap: { frames: ["art/amaru.png", "art/amaru-flap.png"], fps: 3 },
    amaruJaw: { frames: ["art/amaru-jaw.png"] },
    amaruSlither: { frames: ["art/amaru-slither-1.png", "art/amaru-slither-2.png", "art/amaru-slither-3.png"], fps: 6 },
    amaruEat: { frames: ["art/amaru-eat-1.png", "art/amaru-eat-2.png"], fps: 1 }
  }
};
ASSETS.winter = ASSETS.summer;
