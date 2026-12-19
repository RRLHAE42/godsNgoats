// ============================================================
//  PERSEPHONE  —  one row of letters per maze row.
//    #  hedge wall      .  path          F  fence (shepherd hops it, goats can't)
//    O  pond (water in summer, ice in winter)
//    S  shrine (drop goats off, pick them up again)
//    P  pen, 2 x 2 (goats here are saved). Its gate faces down, so only the
//       row under the pen is open; keep hedges on its other three sides.
//    M  where the Siren starts (she wanders from there)      @  shepherd start      g  goat
//  Every path joins up, so you can walk the whole maze.
//  Layout, goat count, timings and radius are AI assumption.
// ============================================================
window.LEVELS = [
  {
    name: "Persephone's garden",
    need: 6,
    summer: 35,          // seconds of summer before winter comes
    winter: 25,          // seconds of winter before the thaw
    siren: { radius: 3, speed: 0.8, range: 8 },   // she wanders singing, up to 8 steps from where she starts; speed in tiles a second
    map: [
      "#####################",
      "#@....g#............#",
      "#.###.##.###.#####..#",
      "#.#g.......#.....M#.#",
      "#.#.###.##...###.##.#",
      "#...#S.........#....#",
      "###.#.#.OOOO.#.#.##.#",
      "#g....#gOOOO.#...#..#",
      "#.###.#.OOOO.F.#.####",
      "#...#....g..S..#.#PP#",
      "#.#.#.###.#g##.#.#PP#",
      "#.g...#.....g..F....#",
      "#####################"
    ]
  }
];
