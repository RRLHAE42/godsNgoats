// Pictures for the Baal level (made by tools/packs/build.mjs; art/MANIFEST.md says where each came from).
(() => {
  const shared = { "land": "baal", "ground": { "path": "meadow-path", "on": { "mud": "mud" } }, "fence": "../terrain/art/kit/fence-v2.png", "fenceAlong": "../terrain/art/kit/fence-v2-along.png", "shrine": "../terrain/art/kit/shrine.png", "pen": "../terrain/art/pack/pen.png", "walls": { "inside": [ "../terrain/art/kit/hedge-dry.png" ], "edge": [ "../terrain/art/kit/hedge-dry.png" ], "columns": [ "art/wall-ruin.png", "art/wall-ram-pillar.png", "art/wall-wheat.png", "art/wall-brazier.png", "art/wall-altar.png", "art/wall-bramble.png", "art/wall-boulders.png", "art/wall-pit.png", "art/wall-amphora.png", "art/wall-bull.png", "art/wall-post.png" ], "soft": "#7a7a35" } };
  window.ASSETS = {
    "calm": Object.assign({}, shared),
    "taunt": Object.assign({}, shared),
    sprites: {"shepWalk":{"frames":["../terrain/art/pack/shep-walk-1.png","../terrain/art/pack/shep-walk-2.png"],"fps":6},"shepBack":{"frames":["../terrain/art/pack/shep-back-a.png","../terrain/art/pack/shep-back-b.png"],"fps":6},"shepStand":{"frames":["../terrain/art/pack/shep-front.png"]},"goatIdle":{"frames":["art/goat-idle.png"]},"goatWalk":{"frames":["art/goat-walk-a.png","art/goat-walk-b.png"],"fps":7},"goatScared":{"frames":["art/goat-scared.png"],"fps":8},"goatFaint":{"frames":["art/goat-faint.png"]}}
  };
})();
