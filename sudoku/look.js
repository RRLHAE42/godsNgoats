// The board's look, all in one place, so a god's board could be swapped in later (AI assumption: Kelly asked for god-styled
// boards for mahjong; whether Sudoku gets them isn't settled). Each name becomes a CSS variable: ground -> --ground.
// To try another look, add one here and set window.LOOK to it before sudoku.js loads.
window.LOOKS = {
  meadow: {
    page: "#3b6b2b url(../terrain/art/grassland.png) 0 0/160px", shade: "rgba(24,52,16,.34)",   // behind everything
    fence: "#9a5a26", rail: "#c98743", ink: "#2b1507",       // the rails between pens, their light edge, the outline
    soil: "#c79a58",                                          // the thin lines inside a pen
    spot: "#f6e3b4", spot2: "#e9c78a",                        // an empty spot, and one where a goat stood from the start
    line: "#ffeb9c", twin: "#ffcf3f", aim: "#fff", bad: "#ff8d74",   // same row/column/pen, same goat, where the goat will land, butting heads
    card: "#fbf3dc", cardInk: "#2b1507", button: "#f2c230"
  }
};
// The nine goats, one per number. Names and lines are AI assumptions, for Kelly to rewrite.
// at = where the blanket sits on the goat's picture, in hundredths: middle x, middle y, width, tilt. Same for "down", the fainted picture.
window.GOATS = [null,
  { name: "Fainting goat", say: "Falls over if you sneeze.", cloth: "#d62f26", num: "#fff", at: [37, 66, 60, 0], down: [30, 78, 52, 0] },
  { name: "Angora goat", proper: 1, say: "Ninety percent fluff.", cloth: "#e0468f", num: "#fff", at: [37, 63, 60, 0] },
  { name: "Night goat", say: "Smells like old smoke.", cloth: "#f7c824", num: "#2b1507", at: [36, 60, 60, 0] },
  { name: "Nubian goat", proper: 1, say: "All ears. Still doesn't listen.", cloth: "#0b7f86", num: "#fff", at: [35, 55, 58, 0] },
  { name: "Mountain goat", say: "Would rather be on a cliff.", cloth: "#2f7d2c", num: "#fff", at: [36, 63, 60, 0] },
  { name: "Bone goat", say: "Left the rest somewhere.", cloth: "#33254f", num: "#fff", at: [37, 60, 60, 0], down: [30, 78, 52, 0] },
  { name: "Oak goat", say: "Ate the acorns. All of them.", cloth: "#2467c9", num: "#fff", at: [37, 65, 60, 0], down: [30, 78, 52, 0] },
  { name: "Ember goat", say: "Warm to stand next to.", cloth: "#fff6e0", num: "#a3180c", at: [37, 65, 60, 0], down: [30, 78, 52, 0] },
  { name: "Boer goat", proper: 1, say: "Never faints. Just stares.", cloth: "#f08a1c", num: "#2b1507", at: [37, 66, 60, 0] }
];
