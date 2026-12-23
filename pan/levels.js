// ============================================================
//  PAN  —  three mazes of his own: easy, medium and hard.
//    #  hedge          .  path          m  mud (slows everyone)
//    F  fence  V  V fence (the shepherd hops them, goats can't)
//    O  pond: a 2 x 2 block takes Kelly's small pond, 4 x 2 the medium, 6 x 3 the large
//    S  shrine (sends goats to the pen)
//    P  pen, 2 x 2, gate on the right
//    N  where Pan starts   Y  where the satyr starts
//    @  shepherd start      g  goat
//  Kelly's rule: goats caught in Pan's or the satyr's circle follow them;
//  after "a count of like 6 seconds" (hold) they scatter and you go get them.
//  AI assumption: the layouts. Each is a wood of narrow paths around open glades where
//  Pan and the satyr wander, so the safe way round is longer than the short cut
//  through a glade. Also AI assumption: radius, speed, range (steps from the start
//  they wander), goat counts and the clock (time, in seconds). No seasons here.
// ============================================================
window.LEVELS = [
  {
    name: "Pan's glade", difficulty: "Easy",
    seasons: false, time: 150,
    pan: { radius: 2.5, speed: 0.7, range: 6, hold: 6 }, satyr: { radius: 2, speed: 0.8, range: 6, hold: 6 },
    map: [
      "###################",
      "#@....#....g.....##",
      "#.###.#.###.####..#",
      "#.#g.....#.....#..#",
      "#.#.####.#.###.#.##",
      "#...#.........N#..#",
      "###.#.OO......##..#",
      "#g..#.OO..m.......#",
      "#.#.##...mm.####..#",
      "#.#...F....g#PP...#",
      "#.###.#####.#PP.#.#",
      "#...Y.g..S..###.g.#",
      "###################"
    ]
  },
  {
    name: "The satyr's dance floor", difficulty: "Medium",
    seasons: false, time: 180,
    pan: { radius: 2.5, speed: 0.7, range: 6, hold: 6 }, satyr: { radius: 2, speed: 0.8, range: 6, hold: 6 },
    map: [
      "#######################",
      "#@.....#.....g#.......#",
      "#.####.#.###..#.#####.#",
      "#.#g.....#.......#..g.#",
      "#.#.###.##.#####.#.##.#",
      "#...#........N...#..#.#",
      "###.#.OOOO.......V..#.#",
      "#g..#.OOOO..mmm..#....#",
      "#.#.#.......mm...####.#",
      "#.#.###F###.##.....#..#",
      "#.#...#.....#..g.#.##.#",
      "#.###.#.###.#.###.#PP.#",
      "#..g....#.Y...S...#PP.#",
      "#.#####.#.g.......###.#",
      "#.......#..g..#.......#",
      "#######################"
    ]
  },
  {
    name: "The deep wild wood", difficulty: "Hard",
    seasons: false, time: 210,
    pan: { radius: 2.5, speed: 0.7, range: 6, hold: 6 }, satyr: { radius: 2, speed: 0.8, range: 6, hold: 6 },
    map: [
      "###########################",
      "#@....#.....g#.......#....#",
      "#.###.#.####.#.#####.#.##.#",
      "#.#g......#....#...#...#..#",
      "#.#.#####.#.####.#.###.#.##",
      "#...#.........N....#.g.#..#",
      "###.#.OO..mm.......V...##.#",
      "#g..#.OO..mm.......#.###..#",
      "#.###.......####.###...#.##",
      "#.#...#####....#.....#.#..#",
      "#.#.#.#.S.#.##.#.###.#.##.#",
      "#.#.#...#.#..#...#.g.#..#.#",
      "#...#.###.##.###F#.###.##.#",
      "###.#...#....#.......#....#",
      "#g..###.#.OOOOOO..Y..#.##.#",
      "#.#...#.#.OOOOOO.....#..#.#",
      "#.#.#.#.#.OOOOOO..mm.F..#.#",
      "#.#.#...#..........g.##.#.#",
      "#.#.#######.###.####.####.#",
      "#.g...F...g.#.S....g..#PP.#",
      "#####.#####.#.#.###.#.#PP.#",
      "#.........#...#.....#.###.#",
      "###########################"
    ]
  }
];
