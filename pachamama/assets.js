// ============================================================
//  ASSET MAP  —  the Pachamama level, from Kelly's Figma page
//  "Pachamama" in "Gods and Goats – Persephone". The herd here is
//  llamas; the goat slots below hold Kelly's llama art.
// ============================================================
window.ASSETS = {
  summer: {
    land: "andes", stages: ["../terrain/art/potato-bare.png", "../terrain/art/potato-planted.png", "../terrain/art/potato-sprouting.png", "../terrain/art/potato-grown.png", "../terrain/art/potato-overgrown.png"], water: ["../terrain/art/water-full.png", "../terrain/art/water-partial.png", "../terrain/art/water-dry.png"],
    obstacles: ["art/obst-boulder.png", "art/obst-doorway.png", "art/obst-stairs.png", "art/obst-altar.png", "art/obst-rubble.png", "art/obst-hut.png", "art/obst-channel.png", "art/obst-cactus.png", "art/obst-potato-sacks.png"],
    mud: "../terrain/art/mud.png", hedge: ["../terrain/art/kit/hedge-dry.png"],
    // Dec 24 v2 blocks (AI assumption, made by scripts/pachaart.py): autotiled hedge and potato field runs; the files above stay as they were
    hedgeRun: "art/hedge-run-v2.png", fieldRun: "art/field-run-v2.png", fence: "../terrain/art/kit/fence-v2.png", fenceAlong: "../terrain/art/kit/fence-v2-along.png", shrine: "../terrain/art/kit/shrine.png",
    pen: "art/pen.png", drop: "art/falling-potatoes.png",
    icon: "art/sun.svg", hedgeBase: "#2f5a22", tint: "rgba(255,230,120,0)"
  },
  sprites: {
    shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/clean/shep-front.png"] },
    shepPummel: { frames: ["art/clean/shepherd-pummel.png"] },
    shepWipe: { frames: ["art/clean/shepherd-wipe-1.png", "art/clean/shepherd-wipe-2.png", "art/clean/shepherd-wipe-3.png"], fps: 2 },
    goatIdle: { frames: ["art/clean/llama.png"] },
    goatWalk: { frames: ["art/clean/llama-walk-a.png", "art/clean/llama-walk-b.png"], fps: 5 },
    goatScared: { frames: ["art/clean/llama-scared.png"] },
    goatFaint: { frames: ["art/clean/llama-grumpy.png"] },
    llamaSpit: { frames: ["art/clean/llama-spit.png"] },
    llamaPummel: { frames: ["art/clean/llama-pummel.png"] },
    llamaMow: { frames: ["art/clean/llama-mow.png"] },
    pacha: { frames: ["art/clean/pachamama.png"] },
    pachaWalk: { frames: ["art/clean/pachamama-walk-a.png", "art/clean/pachamama-walk-b.png"], fps: 3 },
    pachaRain: { frames: ["art/potato-rain.png"] },
    amaruCoil: { frames: ["art/clean/amaru-coiled.png"] },
    amaruFlap: { frames: ["art/clean/amaru.png", "art/clean/amaru-flap.png"], fps: 3 },
    amaruJaw: { frames: ["art/clean/amaru-jaw.png"] },
    amaruSlither: { frames: ["art/clean/amaru-slither-1.png", "art/clean/amaru-slither-2.png", "art/clean/amaru-slither-3.png"], fps: 6 },
    amaruEat: { frames: ["art/clean/amaru-eat-1.png", "art/clean/amaru-eat-2.png"], fps: 1 }
  }
};
ASSETS.winter = ASSETS.summer;
