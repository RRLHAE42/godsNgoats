// ============================================================
//  ASSET MAP  —  the one place to skin the game.
//  Every tile, sprite and colour the game draws comes from here.
//  To use your own artwork, set `src` to an image file in the
//  art/ folder (for example "art/clean/goat.png"). Leave `src` empty
//  and the game draws the gray-box placeholder shape instead.
//  Art grid: 64 x 64 px per tile, PNG with transparency.
//  Animated sprites: frames side by side in one strip; set `frames`.
// ============================================================
window.ASSETS = {
  artTile: 64,

  tiles: {
    wall:   { src: "art/hedge.png", fill: "#5d6170", edge: "#474a56",
            ground: "#4f7a2b", overlap: { w: 1.36, h: 1.16 } },  // hedge art is drawn bigger than its cell so hedges overlap into a hedgerow,
    floor:  { src: "art/floor.png", fill: "#dcd8cd", edge: "#cfcabd" },
    ledge:  { src: "", fill: "#b9b1a0", hatch: "#7e7462" },  // goats that faint here fall
    shrine: { src: "", fill: "#d3e6d2", mark: "#4f8a5b" },   // calms goats
    pen:    { src: "", fill: "#eadcb2", mark: "#9a7b2f" }    // exit, goats are saved here
  },

  sprites: {
    hero:        { src: "art/clean/hero-walk.png", frames: 2, fill: "#2c55c9", trim: "#f2efe6", size: 0.95 },
    goat:        { src: "art/clean/goat.png", frames: 1, fill: "#f7f5ef", trim: "#3b3a38", size: 0.62 },
    goatScared:  { src: "art/clean/goat-scared.png", frames: 1, fill: "#f7f5ef", trim: "#3b3a38", size: 0.62 },
    goatFainted: { src: "art/clean/goat-fainted.png", frames: 1, fill: "#f7f5ef", trim: "#3b3a38", size: 0.62 },
    goatLost:    { src: "art/clean/goat-fainted.png", frames: 1, fill: "rgba(255,255,255,0.35)", trim: "#8a8a8a", size: 0.62 },
    cyclops:     { src: "", frames: 1, fill: "#9a4330", trim: "#f2efe6", size: 1.0 }
  },

  ui: {
    fearLow:  "#e3b23c",
    fearHigh: "#d2452b",
    calm:     "#4f8a5b",
    shadow:   "rgba(0,0,0,0.18)",
    scareRing:"rgba(210,69,43,0.16)"
  }
};
