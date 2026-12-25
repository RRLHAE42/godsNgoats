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
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    X  obstacle: a boulder (Kelly's Tapio boulder, borrowed until Pan's own props are drawn)
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    m  mud (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle (glades: the open glades kept on purpose).
// ============================================================
window.LEVELS = [
  {
    name: "Pan's glade", difficulty: "Easy",
    glades: [[7, 5, 7, 5]],   // maze kit: the open glades where Pan and the satyr wander, kept open on purpose (AI assumption)
    seasons: false, time: 150,
    pan: { radius: 2.5, speed: 0.7, range: 6, hold: 6 }, satyr: { radius: 2, speed: 0.8, range: 6, hold: 6 },
    map: [
      "###################",
      "#@....#....g.....##",
      "#.##I.I.##I.##I#.##",
      "#.Ig.....I.....#.X#",
      "#.#.#I##.#.#I#.I.##",
      "#...#.........N#..#",
      "###.I.OO......##I.#",
      "#g..#XOO..m.......#",
      "#.I.##...mm.#####.#",
      "#.#...F....g#PP...#",
      "#.#I#.#I##I.#PP.###",
      "#...Y.g..S..###.gX#",
      "###################"
    ]
  },
  {
    name: "The satyr's dance floor", difficulty: "Medium",
    glades: [[10, 5, 7, 5], [9, 12, 9, 3]],   // maze kit: the open glades where Pan and the satyr wander, kept open on purpose (AI assumption)
    seasons: false, time: 180,
    pan: { radius: 2.5, speed: 0.7, range: 6, hold: 6 }, satyr: { radius: 2, speed: 0.8, range: 6, hold: 6 },
    map: [
      "#######################",
      "#@.....#.....g#.......#",
      "#.#I##.#.####.#.I#I##.#",
      "#.#g.....#.......#..g.#",
      "#.#.###.##.I####.#.##.#",
      "#...I........N...#.X#.#",
      "###.#.OOOO.......V.##.#",
      "#g..#.OOOO..mmm..I....#",
      "#.I.#.......mm...####.#",
      "#.#.#I#FI##.##....S#X.#",
      "#.I...#.....#X#g#####.#",
      "#.###.#.###.I.###.#PP.#",
      "#..g....I.Y...S...#PP.#",
      "#.##I##.#.g.......###.#",
      "#.......#..g..I.......#",
      "#######################"
    ]
  },
  {
    name: "The deep wild wood", difficulty: "Hard",
    glades: [[8, 5, 12, 4], [16, 13, 5, 5]],   // maze kit: the open glades where Pan and the satyr wander, kept open on purpose (AI assumption)
    seasons: false, time: 210,
    pan: { radius: 2.5, speed: 0.7, range: 6, hold: 6 }, satyr: { radius: 2, speed: 0.8, range: 6, hold: 6 },
    map: [
      "###########################",
      "#@....#.....g#.......I....#",
      "#.###.#.###I.#.#####.#.##.#",
      "#.Ig......#....#..X#...#..#",
      "#.#.##I##.#.####.I####.#.I#",
      "#...#.........N....#.g.#..#",
      "###.#.OO..mm.......V.#.##.#",
      "#g..#.OO..mm.......#.###..#",
      "#.###.......####.###...#.##",
      "#.I...#####....#.....#.#..#",
      "#.#.#.#.S.#.I#.#.#I#.#.##.#",
      "#.#.#...#.#..#...#.g.I..#.#",
      "#...#.###.##.###F#.###.##.#",
      "###.#...#....#.......#....#",
      "#g..###.#.OOOOOO..Y..#.##.#",
      "#.#...#.#.OOOOOO.....#.##.#",
      "#.#.I.#.#.OOOOOO..mm.F..I.#",
      "#.#.#...#..........g.##.#.#",
      "#.#.#######.###.##I#.####.#",
      "#.g...F...g.#.S....g..#PP.#",
      "##I##.#####.#.#.###.#.#PP.#",
      "#X........I...#.....#.###X#",
      "###########################"
    ]
  }
];
