// Pictures for the Tezcatlipoca level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "tezcatlipoca", "ground": { "path": "night-path", "on": { "mud": "mud" } }, "fence": "../terrain/art/kit/fence-v2.png", "fenceAlong": "../terrain/art/kit/fence-v2-along.png", "shrine": "../terrain/art/kit/shrine.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "../terrain/art/kit/hedge-night.png" ], "edge": [ "../terrain/art/kit/hedge-night.png" ], "columns": [ "art/obsidian-tiles.png", "../terrain/art/kit/boulder-ash.png" ], "soft": "#2f4538" } };
  window.ASSETS = {
    "smoke": Object.assign({}, shared),
    "glass": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["../terrain/art/pack/goat-stand.png"]},"goatWalk":{"frames":["../terrain/art/pack/goat-walk-1.png","../terrain/art/pack/goat-walk-2.png"],"fps":7},"goatScared":{"frames":["../terrain/art/pack/goat-scared.png"],"fps":8},"goatFaint":{"frames":["../terrain/art/pack/goat-faint.png"]}}
  };
})();
