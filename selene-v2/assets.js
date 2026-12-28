// ============================================================
//  ASSET MAP  —  the Selene level, version 2. One set of tiles for each half of the clock: "moon" (moonlight) and "cloud"
//  (a cloud covers the moon). The hill looks the same in both; the dark is drawn over the ground in god.js, with the pools of
//  light left open. art/MANIFEST.md says where each file came from.
//  Kelly's art: her White flower hedge, Wave wall and Plain column from Figma "Greece" (her new walls and columns; Kelly,
//  Dec 28: "Use the new walls and columns throughout."), the shared Mud and Persephone's summer pen (both borrowed, as the
//  design says), the shepherd, and her original Persephone goat (the stand-in goat: Selene has no goat of her own yet).
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Wave wall
//   inside:  every inside wall: White flower hedge
//   columns: the X squares: 0 Cave rock, 1 Small lamp, 2 Plain column
//   push:    the I squares (they slide): 0 Moon stone, 1 Star stone, 2 Rolled blanket
//  The ground: the shared Meadow path (the design: "Until it is made, the maps show the shared meadow path").
//  Still to make (design: "use the labeled placeholder until then"): Silver rope, Moon stone, Star stone, Rolled blanket,
//  Cave rock, Small lamp, Moonlight pool, Moon bowl. Their labeled stand-ins are exported from the design as they are
//  (art/standin/, art/push/). Selene, Endymion and the White fleece show the design's map sketches ("use the sketch until then").
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-wave.png"],
    inside: ["art/walls/hedge-whiteflower.png"],
    columns: ["art/standin/caverock.png", "art/standin/lamp.png", "art/walls/col-plain.png"],
    push: ["moonstone", "starstone", "blanket"].map(n => "art/push/" + n + ".png")
  };
  const shared = {
    land: "night-hill",
    floor: ["../terrain/art/meadow-path-1.png", "../terrain/art/meadow-path-2.png", "../terrain/art/meadow-path-3.png"],
    mud: "art/mud.png", fence: "art/standin/rope.png", shrine: "art/standin/moonbowl.png", pen: "art/pen.png",
    pool: "art/standin/pool.png", fleece: "art/standin/fleece.png", walls,
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    moon: Object.assign({}, shared, { tint: "rgba(30,44,120,0.16)" }),
    cloud: Object.assign({}, shared, { tint: null }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the stand-in goat: Kelly's original Persephone goat (goats.md: Selene has none yet; "Saanen" is an AI suggestion)
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goat/goat-scared.png"] },
      goatFaint: { frames: ["art/goat/goat-faint.png"] },
      goatNap: { frames: ["art/goat/goat-faint.png"] },   // curled up asleep: not drawn yet, so the fainted pose stands in
      selene: { frames: ["art/standin/selene.png"] },
      endymion: { frames: ["art/standin/endymion.png"] }
    }
  };
})();
