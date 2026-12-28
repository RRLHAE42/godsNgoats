// Pictures for the Pachamama level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "pachamama", "ground": { "path": "dry-riverbed", "on": { "mud": "mud" } }, "fence": "../terrain/art/kit/fence-v2.png", "fenceAlong": "../terrain/art/kit/fence-v2-along.png", "shrine": "../terrain/art/kit/shrine.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "../terrain/art/kit/hedge-dry.png" ], "edge": [ "../terrain/art/kit/hedge-dry.png" ], "columns": [ "art/obst-boulder.png", "art/obst-doorway.png", "art/obst-stairs.png", "art/obst-altar.png", "art/obst-rubble.png", "art/obst-hut.png", "art/obst-cactus.png", "art/obst-potato-sacks.png", "art/obst-channel.png" ], "soft": "#7a7a35" } };
  window.ASSETS = {
    "sun": Object.assign({}, shared),
    "rain": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["art/llama.png"]},"goatWalk":{"frames":["art/llama-walk-a.png","art/llama-walk-b.png"],"fps":7},"goatScared":{"frames":["art/llama-scared.png"],"fps":8},"goatFaint":{"frames":["art/llama-grumpy.png"]},"llamaSpit":{"frames":["art/llama-spit.png"]},"llamaPummel":{"frames":["art/llama-pummel.png"]},"llamaMow":{"frames":["art/llama-mow.png"]}}
  };
})();
