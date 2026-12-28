// Pictures for the Shiva level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "shiva", "ground": { "path": "snow-path", "on": { "mud": "shallow-water" } }, "fence": "../terrain/art/kit/fence-winter-v2.png", "fenceAlong": "../terrain/art/kit/fence-winter-v2-along.png", "shrine": "../terrain/art/kit/shrine-winter.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "../terrain/art/kit/hedge-winter-1.png", "../terrain/art/kit/hedge-winter-2.png" ], "edge": [ "../terrain/art/kit/hedge-winter-1.png", "../terrain/art/kit/hedge-winter-2.png" ], "columns": [ "art/kailash-snow.png", "../terrain/art/kit/boulder-ash.png" ], "soft": "#8fa5a8" } };
  window.ASSETS = {
    "rests": Object.assign({}, shared),
    "dance": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["../terrain/art/pack/goat-stand.png"]},"goatWalk":{"frames":["../terrain/art/pack/goat-walk-1.png","../terrain/art/pack/goat-walk-2.png"],"fps":7},"goatScared":{"frames":["../terrain/art/pack/goat-scared.png"],"fps":8},"goatFaint":{"frames":["../terrain/art/pack/goat-faint.png"]}}
  };
})();
