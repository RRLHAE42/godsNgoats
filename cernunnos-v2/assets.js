// Pictures for the Cernunnos level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "cernunnos", "ground": { "path": "forest-path", "on": { "mud": "mud" } }, "fence": "../terrain/art/kit/fence-v2.png", "fenceAlong": "../terrain/art/kit/fence-v2-along.png", "shrine": "../terrain/art/kit/shrine.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "art/hedge.png" ], "edge": [ "art/hedge.png" ], "columns": [ "../terrain/art/kit/boulder.png" ], "soft": "#33521f" } };
  window.ASSETS = {
    "quiet": Object.assign({}, shared),
    "hunt": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["art/goat-idle.png"]},"goatWalk":{"frames":["art/goat-walk-a.png","art/goat-walk-b.png"],"fps":7},"goatScared":{"frames":["art/goat-scared.png"],"fps":8},"goatFaint":{"frames":["art/goat-faint.png"]}}
  };
})();
