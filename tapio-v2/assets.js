// Pictures for the Tapio level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "tapio", "ground": { "path": "pine-path", "on": { "mud": "mud" } }, "fence": "../terrain/art/kit/fence-v2.png", "fenceAlong": "../terrain/art/kit/fence-v2-along.png", "shrine": "../terrain/art/kit/shrine.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "art/hedge.png", "art/tree-spruce.png", "art/hedge.png", "art/tree-twin.png", "art/tree-pine.png", "art/hedge.png" ], "edge": [ "art/hedge.png", "art/tree-spruce.png" ], "columns": [ "art/boulder.png", "art/tree-log.png", "art/tree-stump.png" ], "soft": "#2f4f24" } };
  window.ASSETS = {
    "still": Object.assign({}, shared),
    "mist": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["art/goat-idle.png"]},"goatWalk":{"frames":["art/goat-walk-a.png","art/goat-walk-b.png"],"fps":7},"goatScared":{"frames":["art/goat-yell.png"],"fps":8},"goatFaint":{"frames":["art/goat-yell.png"]},"goatRear":{"frames":["art/goat-rear.png","art/goat-charge-start.png"],"fps":2},"goatRun":{"frames":["art/goat-run-2.png","art/goat-run-3.png","art/goat-run-4.png","art/goat-run-5.png"],"fps":12},"goatSmash":{"frames":["art/goat-hedge-smash.png"]}}
  };
})();
