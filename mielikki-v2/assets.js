// Pictures for the Mielikki level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "mielikki", "ground": { "path": "forest-path", "on": { "mud": "mud" } }, "fence": "../terrain/art/kit/fence-v2.png", "fenceAlong": "../terrain/art/kit/fence-v2-along.png", "shrine": "../terrain/art/kit/shrine.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "../terrain/art/kit/hedge-forest.png" ], "edge": [ "../terrain/art/kit/hedge-forest.png" ], "columns": [ "../terrain/art/kit/boulder.png" ], "soft": "#3d6a2a" } };
  window.ASSETS = {
    "drowsy": Object.assign({}, shared),
    "hungry": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["../terrain/art/pack/goat-stand.png"]},"goatWalk":{"frames":["../terrain/art/pack/goat-walk-1.png","../terrain/art/pack/goat-walk-2.png"],"fps":7},"goatScared":{"frames":["../terrain/art/pack/goat-scared.png"],"fps":8},"goatFaint":{"frames":["../terrain/art/pack/goat-faint.png"]}}
  };
})();
