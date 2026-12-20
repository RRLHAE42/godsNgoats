// ============================================================
//  PERSEPHONE  —  three maps: easy, medium and hard.
//  One row of letters per maze row.
//    #  hedge wall      .  path          F  fence (shepherd hops it, goats can't)
//    O  pond (water in summer, ice in winter)
//    S  shrine (goats brought here are sent to the pen)
//    P  pen, 2 x 2 (goats here are saved). Kelly's pen art has its gate on
//       the right, so only the column to the right of the pen is open; keep
//       hedges on its other three sides.
//    M  where the Siren starts (she wanders from there)
//    @  shepherd start      g  goat
//  Every path joins up, so you can walk the whole maze.
//  Layouts, goat counts, timings and Siren settings are AI assumption.
//  siren: radius in tiles, speed in tiles a second, range = how many
//  steps from her start she patrols.
// ============================================================
window.LEVELS = [
  {
    name: "Persephone's garden", difficulty: "Easy",
    summer: 45, winter: 30,
    siren: { radius: 2.5, speed: 0.6, range: 5 },
    map: [
      "#################",
      "#@....g.#.......#",
      "#.####..#.####..#",
      "#.#g......#..M#.#",
      "#.#.###.#.#.###.#",
      "#...#S..........#",
      "###.#.#.OOO.#.#.#",
      "#g....#.OOO.F.#.#",
      "#.###.#.....###.#",
      "#...g...#.g.#PP.#",
      "#.#.#.#.S.#.#PP.#",
      "#...#.....g..##.#",
      "#################"
    ]
  },
  {
    name: "Persephone's garden", difficulty: "Medium",
    summer: 35, winter: 25,
    siren: { radius: 3, speed: 0.8, range: 5 },
    map: [
      "#####################",
      "#@....g#............#",
      "#.###.##.###.#####..#",
      "#.#g.......#.....M#.#",
      "#.#.###.##...###.##.#",
      "#...#S.........#....#",
      "###.#.#.OOOO.#.#.##.#",
      "#g....#gOOOO.#...#..#",
      "#.###.#.OOOO.F.#.##.#",
      "#...#....g..S..##PP.#",
      "#.#.#.###.#g##.##PP.#",
      "#.g...#.....g..F.##.#",
      "#####################"
    ]
  },
  {
    name: "Persephone's garden", difficulty: "Hard",
    summer: 28, winter: 22,
    siren: { radius: 3.3, speed: 1.0, range: 8 },
    map: [
      "#########################",
      "#@....#...........#.....#",
      "#.###.#.###.#####.#.###.#",
      "#.#g......#.....M.#...#.#",
      "#.#.####.##.###.###.#.#.#",
      "#...#........#......#...#",
      "###.#.##F###.#.####.###.#",
      "#g..g.#.OOOO.#....#....g#",
      "#.###.#.OOOO.F.#.##.###.#",
      "#...#.#.OOOO.#.#....#.#.#",
      "#.#.#...........#.#.#...#",
      "#.#.#####.##F##.#.#.##.##",
      "#...g...#.g.#.S.#..g.####",
      "#.#####.#.###.#.###.#PP.#",
      "#g......#.....F.....#PP.#",
      "#.##g####.###.###.#.###.#",
      "#.....................g.#",
      "#########################"
    ]
  }
];
