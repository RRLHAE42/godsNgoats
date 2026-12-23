// ============================================================
//  AH PUCH  —  three mazes of Xibalba, the Maya underworld, made for this level: easy, medium and hard.
//    #  wall (placeholder art)   .  stone path   q  quicksand   P  pen, 2 x 2, gate on the right
//    Q  where Ah Puch starts   @  shepherd start   g  goat
//  Kelly's rules (Dec 23): Ah Puch walks; "the owl picks up goats and flies them around to other places on the map".
//  AI assumption: goats inside his circle grow afraid (radius, dread); the owl's timing (first, every), speeds
//  (speed, carry), how far it carries a goat (far, tiles) and how close you must stand to stop it (guard).
// ============================================================
window.LEVELS = [
  {
    name: "The bone road", difficulty: "Easy",
    seasons: false, time: 150,
    god: { speed: 0.55, range: 7, radius: 2.2, dread: 14 },
    croc: { flood: 0 },
    owl: { first: 10, every: 18, speed: 4, carry: 3, far: 8, guard: 1.2 },
    map: [
      "###################",
      "#@...........g..#g#",
      "###.#.#.###.#.#.#.#",
      "#...#.........#...#",
      "#.#g#############.#",
      "#.............#PP.#",
      "#.#.#.#.#Q#.#.#PP.#",
      "#...#.#.g.#qq.###.#",
      "#.#.#.###.#.#g##..#",
      "#.#.#...#...#...#.#",
      "#.#.###.#.#.#.#.#.#",
      "#...g......qq.#...#",
      "###################"
    ]
  },
  {
    name: "The house of bats", difficulty: "Medium",
    seasons: false, time: 180,
    god: { speed: 0.6, range: 7, radius: 2.4, dread: 16 },
    croc: { flood: 0 },
    owl: { first: 10, every: 15, speed: 4.3, carry: 3.2, far: 9, guard: 1.2 },
    map: [
      "#######################",
      "#@#.......g......qq..q#",
      "#.#.###.###.###.#.###q#",
      "#...#.#.....#.#g#.....#",
      "#.###g###.#.#.#.#.#.#.#",
      "#...........#.#...#.#.#",
      "#.#####.#.#.#.#.#g#.#.#",
      "#.....#....Q..........#",
      "#.###.#########g#.###.#",
      "#...#.....#.....#.#PP.#",
      "#.#.#.###g#.#.#.#.#PP.#",
      "#.#.....#...g...#.###.#",
      "#.###.#.#.###.#.#.#...#",
      "#.....#.#.....#......g#",
      "#######################"
    ]
  },
  {
    name: "The halls of Xibalba", difficulty: "Hard",
    seasons: false, time: 210,
    god: { speed: 0.65, range: 7, radius: 2.6, dread: 18 },
    croc: { flood: 0 },
    owl: { first: 10, every: 12, speed: 4.6, carry: 3.4, far: 10, guard: 1.1 },
    map: [
      "###########################",
      "#@..#.......#.............#",
      "#.#.#.###.#g#.###.###.#####",
      "#...#g..#.................#",
      "#.###.###.###.#.###.#.#.#.#",
      "#........q......#.....#...#",
      "#######.#q#.#.#.#.#.#####.#",
      "#.............#.#...#.#PP.#",
      "#.#.###.#.#.#.#.#.#.#.#PP.#",
      "#...#.......#Q..#g....###.#",
      "###.###.#.#.#######.#.#...#",
      "#......g#......q....#...#.#",
      "#.#.#.#.#####g#q#####.###g#",
      "#.......#.....#.#g........#",
      "#.#g#####.###.#.###.#.#.#.#",
      "#.#.#.......#.#.....#.....#",
      "#.#.#####.#.#.#.#.#.###.#.#",
      "#...#.....#.....#.#.g.#...#",
      "#.#.#.#.###.#.###.###.#.#.#",
      "#.....#.g.............#...#",
      "###########################"
    ]
  }
];
