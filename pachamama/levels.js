// ============================================================
//  PACHAMAMA  —  three mazes of the high Andes: easy, medium and hard.
//    #  wall   .  path   P  pen, 2 x 2, gate on the right
//    Q  where Pachamama starts   @  shepherd start   g  llama
//  Kelly's rules: Pachamama conjures potatoes that rain from the sky and fill the
//  paths with something that blocks your way; the llamas mow it; when the potatoes
//  fall everybody is pummeled and stunned; scared llamas spit.
//  AI assumption: the layouts; when the rain comes (first, every); how much of the
//  path it covers (drops); how long the stun lasts (stun); how long each growth stage
//  takes (grow) and a llama takes to mow a tile (mow); llama counts and the clock.
// ============================================================
window.LEVELS = [
  {
    name: "The potato terraces", difficulty: "Easy",
    seasons: false, time: 150,
    pacha: { speed: 0.6, range: 7, first: 12, every: 28, drops: 0.15, stun: 2.5, grow: 5, mow: 1 },
    map: [
      "###################",
      "#@#.........#...g.#",
      "#.###.#####.#.###.#",
      "#.....#....g....#.#",
      "#.#.###.#.#######.#",
      "#.#...............#",
      "#.###.#.#Q#.#.###.#",
      "#.g...#......g#PP.#",
      "#####.#.#.###.#PP.#",
      "#......g......###.#",
      "#.###.#.###.####..#",
      "#...g.....#.......#",
      "###################"
    ]
  },
  {
    name: "The high valley", difficulty: "Medium",
    seasons: false, time: 180,
    pacha: { speed: 0.6, range: 7, first: 12, every: 24, drops: 0.18, stun: 2.5, grow: 5, mow: 1 },
    map: [
      "#######################",
      "#@.................g..#",
      "#######.#.#.#.###.###.#",
      "#.#...#.....g...#g#PP.#",
      "#.#.#.#.#.###.#.#.#PP.#",
      "#...........#.#...###.#",
      "#.###.#.#.#.#.###.#g..#",
      "#.#...#...#Q......#...#",
      "#.#.#.#.#.#####.#.#.#.#",
      "#g#.#..g......#g#...#.#",
      "#.#.#.#.#.#.#.#.###.#.#",
      "#.#...#.#...#.#.......#",
      "#.#.#.###.###.###.###.#",
      "#..g#.......#.........#",
      "#######################"
    ]
  },
  {
    name: "Pachamama's fields", difficulty: "Hard",
    seasons: false, time: 210,
    pacha: { speed: 0.6, range: 7, first: 12, every: 20, drops: 0.2, stun: 2.5, grow: 5, mow: 1 },
    map: [
      "###########################",
      "#@....#...#...#.....#.....#",
      "###.#.#.#.#.#.#.#.#.#.#.#.#",
      "#.......#...#...#.#...#.g.#",
      "#.#####.#####.#g#.#####.#.#",
      "#.#...#.#g......#...#.....#",
      "#g#.#.#.#.###.#####.#.#.#.#",
      "#.#.#.........#.....#.....#",
      "#.#.#######.#.#.#.#.###.#.#",
      "#.....#.g...#.#.#.#.#.....#",
      "#.#.#.#.#.#.#Q#.#.#.###.#.#",
      "#...#.....#...#...........#",
      "#.#g#.###.#.#.#.#####g###.#",
      "#.....#...#...........#PP.#",
      "#.#####.#.#g#.#####.###PP.#",
      "#.....#.#...........g.###.#",
      "#.#.#.#.###.#.#####.###...#",
      "#...........#...#.....#...#",
      "###.#.#####.#.#.#.###.###.#",
      "#g..................#.....#",
      "###########################"
    ]
  }
];
