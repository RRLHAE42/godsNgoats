// Pictures for the Ah Puch level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "ahpuch", "ground": { "path": "mountain-path", "on": { "mud": "quicksand" } }, "fence": "../terrain/art/kit/fence-v2.png", "fenceAlong": "../terrain/art/kit/fence-v2-along.png", "shrine": "art/altar.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "art/hedge-big.png" ], "edge": [ "art/temple-wall.png" ], "columns": [ "art/ruin.png", "art/bone-candle.png", "art/pyramid.png", "art/skull-pool.png", "art/bramble-skulls.png" ], "soft": null } };
  window.ASSETS = {
    "dusk": Object.assign({}, shared),
    "owl": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["art/goat-idle.png"]},"goatWalk":{"frames":["art/goat-walk-a.png","art/goat-walk-b.png"],"fps":7},"goatScared":{"frames":["art/goat-scared.png"],"fps":8},"goatFaint":{"frames":["art/goat-idle.png"]}}
  };
})();
