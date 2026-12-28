// Pictures for the Enki level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "enki", "ground": { "path": "sand-path", "on": { "mud": "marsh-water" } }, "fence": "../terrain/art/kit/fence-v2.png", "fenceAlong": "../terrain/art/kit/fence-v2-along.png", "shrine": "../terrain/art/kit/shrine.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "../terrain/art/kit/hedge-marsh.png" ], "edge": [ "../terrain/art/kit/hedge-marsh.png" ], "columns": [ "art/canals.png", "../terrain/art/kit/boulder.png" ], "soft": "#4f7a3a" } };
  window.ASSETS = {
    "one": Object.assign({}, shared),
    "two": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["../terrain/art/pack/goat-stand.png"]},"goatWalk":{"frames":["../terrain/art/pack/goat-walk-1.png","../terrain/art/pack/goat-walk-2.png"],"fps":7},"goatScared":{"frames":["../terrain/art/pack/goat-scared.png"],"fps":8},"goatFaint":{"frames":["../terrain/art/pack/goat-faint.png"]}}
  };
})();
