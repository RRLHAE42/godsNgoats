// ============================================================
//  PAN  —  three maps: easy, medium and hard (the Persephone mazes,
//  with Pan and the satyr in place of the Siren and Persephone).
//    #  hedge          .  path          m  mud (slows everyone)
//    F  fence (shepherd hops it, goats can't)
//    O  pond (water)     S  shrine (sends goats to the pen)
//    P  pen, 2 x 2, gate on the right
//    N  where Pan starts   Y  where the satyr starts
//    @  shepherd start      g  goat
//  Kelly's rule: goats caught in Pan's or the satyr's circle follow them;
//  after "a count of like 6 seconds" (hold) they scatter and you go get them.
//  radius, speed and range (steps from the start they wander) are AI assumption,
//  as are the layouts and the clock (time, in seconds). No seasons here.
// ============================================================
window.LEVELS = [
  {
    name: "Pan's wild wood", difficulty: "Easy",
    seasons: false, time: 150,
    pond: "medium",
    pan: { radius: 2.5, speed: 0.7, range: 6, hold: 6 }, satyr: { radius: 2, speed: 0.8, range: 6, hold: 6 },
    map: [
      "#################",
      "#@....g.#.......#",
      "#.####..#.####..#",
      "#.#g......#..N#.#",
      "#.#.###.#.#.###.#",
      "#...#S...mmm....#",
      "###.#.#.OOOO#.#.#",
      "#g....#.OOOOF.#.#",
      "#.###.#.....###.#",
      "#...g...#.g.#PP.#",
      "#.#.#.#.S.#.#PP.#",
      "#.Y.#.mm..g..##.#",
      "#################"
    ]
  },
  {
    name: "Pan's wild wood", difficulty: "Medium",
    seasons: false, time: 180,
    pond: "large",
    pan: { radius: 2.5, speed: 0.7, range: 6, hold: 6 }, satyr: { radius: 2, speed: 0.8, range: 6, hold: 6 },
    map: [
      "#####################",
      "#@....g#.mmm........#",
      "#.###.##.###.#####..#",
      "#.#g.......#.....N#.#",
      "#.#.###.##...###.##.#",
      "#...#S.mmm.....#....#",
      "###.#.#.OOOO.#.#.##.#",
      "#g...g#OOOOOO#...#..#",
      "#.###.#.OOOO.F.#.##.#",
      "#...#....g..S..##PP.#",
      "#.#.#.###.#g##.##PP.#",
      "#.g...#.Y...g..F.##.#",
      "#####################"
    ]
  },
  {
    name: "Pan's wild wood", difficulty: "Hard",
    seasons: false, time: 210,
    pond: "large",
    pan: { radius: 2.5, speed: 0.7, range: 6, hold: 6 }, satyr: { radius: 2, speed: 0.8, range: 6, hold: 6 },
    map: [
      "#########################",
      "#@....#...........#.....#",
      "#.###.#.###.#####.#.###.#",
      "#.#g......#.....N.#...#.#",
      "#.#.####.##.###.###.#.#.#",
      "#...#.mmm....#......#...#",
      "###.#.##F###.#.####.###.#",
      "#g..g.##OOOO.#....#....g#",
      "#.###.#OOOOOOF.#.##.###.#",
      "#...#.#.OOOO.#.#....#.#.#",
      "#.#.#mmm........#.#.#...#",
      "#.#.#####.##F##.#.#.##.##",
      "#...g...#.g.#.S.#..g.####",
      "#.#####.#.###.#.###.#PP.#",
      "#g......#.....F.....#PP.#",
      "#.##g####.###.###.#.###.#",
      "#.......Y....mmm......g.#",
      "#########################"
    ]
  }
];
