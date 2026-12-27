// The board's look, all in one place, so a god's board can be swapped in. Each name becomes a CSS variable: ground -> --ground.
// Players pick one with the Board button; meadow is the first one they see.
window.LOOKS = {
  meadow: {
    name: "Meadow", pack: "The goats' own",
    page: "#3b6b2b url(../terrain/art/grassland.png) 0 0/160px", shade: "rgba(24,52,16,.44)",   // behind everything
    rim: "#9a5a26",                                          // the board behind the pens: its edge and the rails
    fence: "#9a5a26", rail: "#c98743", ink: "#2b1507",       // wood: the line goats stand on, the posts, the outline
    soil: "#c79a58",                                          // the thin lines inside a pen
    spot: "#f6e3b4", spot2: "#e9c78a",                        // an empty spot, and one where a goat stood from the start
    line: "#ffeb9c", twin: "#ffcf3f", aim: "#fff", bad: "#ff8d74",   // same row/column/pen, same goat, where the goat will land, butting heads
    card: "#fbf3dc", cardInk: "#2b1507", button: "#f2c230"
  }
};
// The god boards (Kelly, Dec 27: "Yes, add god boards"): the same set as mahjong, read from god-boards.js. AI assumption: how each one's
// colors become a Sudoku board. The god's hedge runs round the pens, the god's ground lies behind, and the spots stay pale so every goat and number reads.
// reader = Kelly wants a sensitivity reader first (as marked in mahjong's packs). Those open in this test build with a mark; Hindu has no board.
window.PACKS = {
  greek: ["Greek"], egyptian: ["Egyptian"], mesopotamian: ["Mesopotamian"], celtic: ["Celtic"], finnic: ["Finnic"], norse: ["Norse"], slavic: ["Slavic"], hindu: ["Hindu", 1],
  andean: ["Andean", 1], mesoamerican: ["Mesoamerican", 1], japanese: ["Japanese", 1], chinese: ["Chinese", 1], polynesian: ["Polynesian", 1], persian: ["Persian", 1],
  steppe: ["Steppe", 1], westafrican: ["West African", 1], arctic: ["Arctic", 1]
};
{
  const rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), mix = (a, b, t) => "#" + rgb(a).map((v, k) => Math.round(v + (rgb(b)[k] - v) * t).toString(16).padStart(2, "0")).join("");
  for (const p of window.MJ_BOARDS || []) for (const b of p.boards) window.LOOKS[b.id] = {
    name: b.name, pack: p.pack, standin: b.art === "standin", god: b.art === "standin" ? "" : `art/gods/${b.id}.png`,
    page: `${b.deep} url(art/board/${b.ground}.png) 0 0/112px`, shade: b.deep + "bd",
    rim: `${b.deep} url(art/board/${b.edge}.png) 0 0/64px`, fence: b.back, rail: mix(b.back, "#ffffff", .35), soil: mix(b.back, "#fff3d6", .35),
    spot: mix("#fff6df", b.back, .07), spot2: mix("#f3e2bd", b.back, .24)
  };
}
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
