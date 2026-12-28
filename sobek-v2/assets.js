// Pictures for the Sobek level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "sobek", "ground": { "path": "sand-path", "on": { "mud": "marsh-water" } }, "fence": "../terrain/art/kit/fence-v2.png", "fenceAlong": "../terrain/art/kit/fence-v2-along.png", "shrine": "../terrain/art/kit/shrine.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "../terrain/art/kit/hedge-marsh.png" ], "edge": [ "../terrain/art/kit/hedge-marsh.png" ], "columns": [ "art/wall-stone-1.png", "art/wall-plant-1.png", "art/wall-stone-2.png", "art/wall-plant-2.png", "art/wall-stone-3.png", "art/wall-plant-3.png", "art/wall-stone-4.png", "art/wall-plant-4.png" ], "soft": "#4f7a3a" } };
  window.ASSETS = {
    "dry": Object.assign({}, shared),
    "flood": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["art/goat-idle.png"]},"goatWalk":{"frames":["art/goat-walk-a.png","art/goat-walk-b.png"],"fps":7},"goatScared":{"frames":["art/goat-scared-2.png"],"fps":8},"goatFaint":{"frames":["art/goat-scared-4.png"]},"goatJump":{"frames":["art/goat-scared-3.png","art/goat-scared-4.png","art/goat-scared-5.png"],"fps":5}}
  };
})();
