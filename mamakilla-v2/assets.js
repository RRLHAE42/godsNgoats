// Pictures for the Mama Killa level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "mamakilla", "ground": { "path": "night-path", "on": { "mud": "shallow-water" } }, "fence": "../terrain/art/kit/fence-v2.png", "fenceAlong": "../terrain/art/kit/fence-v2-along.png", "shrine": "../terrain/art/kit/shrine.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "../terrain/art/kit/hedge-night.png" ], "edge": [ "../terrain/art/kit/hedge-night.png" ], "columns": [ "art/eclipse.png", "../terrain/art/kit/boulder-ash.png" ], "soft": "#2f4538" } };
  window.ASSETS = {
    "moon": Object.assign({}, shared),
    "eclipse": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["art/llama.png"]},"goatWalk":{"frames":["art/llama-walk-a.png","art/llama-walk-b.png"],"fps":7},"goatScared":{"frames":["art/llama-scared.png"],"fps":8},"goatFaint":{"frames":["art/llama-grumpy.png"]}}
  };
})();
