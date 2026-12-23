// ============================================================
//  SOBEK  —  three marsh mazes, made for this level: easy, medium and hard.
//    #  wall   .  sand path   P  pen, 2 x 2, gate on the right   R  river (too deep to cross)
//    C  a crocodile in the river   s  marsh water (wade)   m  mud   q  quicksand
//    Q  where Sobek starts   @  shepherd start   g  goat
//  Kelly's rules (Dec 23): goats, crocodiles, every kind of maze ground, and the god. When Sobek raises his
//  staff the map floods and fills with crocodiles; anyone there is left on a little island while the water
//  rises and recedes. Crocodiles swim, walk on land and eat goats. The goats jump and quiver and stand in
//  place. Crocodiles eat goats in the water and on land (her two pictures).
//  AI assumption: the layouts; Sobek's timings (first, every) and how long the water stays deep (hold);
//  every crocodile number (speeds, how far they see, time on land, bite reach, scare, rest, extra crocs per
//  flood, strike: the radius of the red strike ring, in tiles), and that river crocodiles sometimes haul out to bask on the bank (bask, seconds); goat counts and the clock.
// ============================================================
window.LEVELS = [
  {
    name: "The reed beds", difficulty: "Easy",
    seasons: false, time: 150,
    sobek: { speed: 0.6, range: 7, first: 15, every: 32, hold: 9 },
    croc: { swim: 2.0, walk: 1.1, sightWater: 4, sightLand: 2.5, landTime: 4, bite: .85, scare: 1.8, fright: 20, shoo: 1.2, strike: 1.4, rest: 8, flood: 1, bask: 7 },
    map: [
      "###################",
      "#@..#...#.g...#..s#",
      "#.#.#.###.###R#.#s#",
      "#.....g......C....#",
      "#.#####.###.#R###.#",
      "#.....#...#mm.#PP.#",
      "#.#g#.###Q#.###PP.#",
      "#.....#g..#...###.#",
      "#g#.#########.#...#",
      "#..RRRR...........#",
      "#.#.###.#.#s#.#.#.#",
      "#...#RRC...s#.mm.g#",
      "###################"
    ]
  },
  {
    name: "The temple canals", difficulty: "Medium",
    seasons: false, time: 180,
    sobek: { speed: 0.6, range: 7, first: 15, every: 28, hold: 10 },
    croc: { swim: 2.2, walk: 1.2, sightWater: 4.5, sightLand: 2.5, landTime: 4, bite: .85, scare: 1.8, fright: 22, shoo: 1.2, strike: 1.5, rest: 7, flood: 2, bask: 7 },
    map: [
      "#######################",
      "#@#sss...CRR.R.R...g#.#",
      "#.#.#.#.#.###C#R###.#.#",
      "#.#.#.......#R#R#.....#",
      "#.#.###.###.#R#.#.#.#.#",
      "#.#..q#g....#.........#",
      "#g###q###m#.#.#.#.###.#",
      "#.....#..m#Q#..g..#PP.#",
      "###g#.#.###.#.#.###PP.#",
      "#.#.....#..s#R#mm.###.#",
      "#.#.###.###s#R#.#.#...#",
      "#....g....#.#C..g.ss..#",
      "#.###.#.#.#####.#.#.#.#",
      "#..........g..........#",
      "#######################"
    ]
  },
  {
    name: "Sobek's delta", difficulty: "Hard",
    seasons: false, time: 210,
    sobek: { speed: 0.6, range: 7, first: 15, every: 24, hold: 11 },
    croc: { swim: 2.4, walk: 1.3, sightWater: 5, sightLand: 3, landTime: 4, bite: .85, scare: 2, fright: 24, shoo: 1.2, strike: 1.6, rest: 6, flood: 3, bask: 8 },
    map: [
      "###########################",
      "#@.qq.....#.........g.#...#",
      "###.#####.#R#.#.###.#.###.#",
      "#.......#..R.ss...........#",
      "#.###.#.#.#R#.#.#m#####.#.#",
      "#.....#.#.#C#....m...RRCR.#",
      "#.#.#####.#.###.#.#g#######",
      "#...#.....#....g..#.......#",
      "#.#.#.###g###.###.###.###.#",
      "#.#..g#.......#...#...#PP.#",
      "#.###.###.###Q#.#.#.#.#PP.#",
      "#.......#...g...g...#.###.#",
      "#######.#.###.#m#####.#...#",
      "#RRR..#........m....#.#...#",
      "###.#.#.###.###m#.#.#.#.###",
      "#...#...#...........#.RCR.#",
      "#.#.#.#.#.#.#.#####.#.###.#",
      "#.g......g....#..g..#.#...#",
      "#.#.#.###.#.#.#.###.#.#.#.#",
      "#sss.RCR..RRR...#.sss...#.#",
      "###########################"
    ]
  }
];
