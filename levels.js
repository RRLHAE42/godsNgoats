// ============================================================
//  LEVELS  —  each maze is drawn with letters, one row per line.
//    #  wall          .  floor        ~  ledge (fainting here = fall)
//    S  shrine        P  pen / exit   @  hero start   g  goat
//  Monsters patrol back and forth through their `path` (tile x,y).
// ============================================================
window.LEVELS = [
  {
    name: "Thrinacia meadow",
    blurb: "Gather the sacred herd and bring them to the pen. Mind the cyclops, and don't spook anyone near the cliffs.",
    need: 5,
    map: [
      "#####################",
      "#@..g#.......#...g..#",
      "#.##.#.#####.#.###..#",
      "#.#..#.#..g#...#....#",
      "#.#.##.#.###.###.##.#",
      "#...~~~~.....#...g#.#",
      "###.#####.##.#.####.#",
      "#g..#..S#..#...#....#",
      "#.###.###.####.#.##~#",
      "#.....#.....g#...#~~#",
      "#.#####.#####.####~.#",
      "#...g~~~~~..#.....~.#",
      "#.###.#####.#.###.#.#",
      "#.....#..S....#g...P#",
      "#####################"
    ],
    monsters: [
      { kind: "cyclops", speed: 1.6, path: [[7, 13], [13, 13]] },
      { kind: "cyclops", speed: 1.3, path: [[9, 5], [12, 5], [12, 3], [14, 3]] }
    ]
  }
];
