// ============================================================
//  SOBEK  —  three marsh mazes, made for this level: easy, medium and hard.
//    #  hedge   .  sand path   P  pen, 2 x 2, gate on the right   R  river (too deep to cross)
//    C  a crocodile in the river   s  marsh water (wade)   m  mud   q  quicksand
//    Q  where Sobek starts   @  shepherd start   g  goat
//  Kelly's rules (Dec 23): goats, crocodiles, every kind of maze ground, and the god. When Sobek raises his
//  staff the map floods and fills with crocodiles; anyone there is left on a little island while the water
//  rises and recedes. Crocodiles swim, walk on land and eat goats. The goats jump and quiver and stand in
//  place. Crocodiles eat goats in the water and on land (her two pictures).
//  AI assumption: the layouts; Sobek's timings (first, every) and how long the water stays deep (hold);
//  every crocodile number (speeds, how far they see, time on land, bite reach, scare, rest, extra crocs per
//  flood, strike: the radius of the red strike ring, in tiles), and that river crocodiles sometimes haul out to bask on the bank (bask, seconds); goat counts and the clock.
//  Dec 24. Kelly (Dec 23, second ask): "If you're next to a swimming gator in Sobek's level with goats, it should eat your goats."
//  A swimming crocodile within beside (tiles) of the shepherd while goats follow lunges at the nearest following goat (lunge:
//  tiles a second, lungeTime: seconds, up the bank if it has to) and the strike ring eats it. AI assumption: the shepherd
//  can only drive a crocodile back (shoo) when alone, with no goats following; beside, lunge and lungeTime.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    X  obstacle: one of Kelly's Sobek stones or marsh plants
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    m  mud, q quicksand, s marsh water (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle.
// ============================================================
window.LEVELS = [
  {
    name: "The reed beds", difficulty: "Easy",
    seasons: false, time: 150,
    sobek: { speed: 0.6, range: 7, first: 15, every: 32, hold: 9 },
    croc: { swim: 2.0, walk: 1.1, sightWater: 4, sightLand: 2.5, landTime: 4, bite: .85, scare: 1.8, fright: 20, shoo: 1.2, beside: 1.6, lunge: 2.8, lungeTime: 1.4, strike: 1.4, rest: 8, flood: 1, bask: 7 },
    map: [
      "###################",
      "#@.X#...I.g..X#..s#",
      "#.I##.II#.#I#R#IIs#",
      "#.....g.....#C....#",
      "#.##I##.###.#R###.#",
      "#....X#...#mm.#PP.#",
      "###gI####Q#.#I#PP.#",
      "#.....Ig..#...###.#",
      "#g######I##II.#X#.#",
      "#.XRRRR.......F...#",
      "#.#####X#IIs#.#II.#",
      "#..S#RRC...sI.mm.g#",
      "###################"
    ]
  },
  {
    name: "The temple canals", difficulty: "Medium",
    seasons: false, time: 180,
    sobek: { speed: 0.6, range: 7, first: 15, every: 28, hold: 10 },
    croc: { swim: 2.2, walk: 1.2, sightWater: 4.5, sightLand: 2.5, landTime: 4, bite: .85, scare: 1.8, fright: 22, shoo: 1.2, beside: 1.6, lunge: 2.8, lungeTime: 1.4, strike: 1.5, rest: 7, flood: 2, bask: 7 },
    map: [
      "#######################",
      "#@#sss..XCRRRRRRX..g#X#",
      "#.I.#.#I#.###C#R###.#.#",
      "#.#.#.......#R#R#.....#",
      "#.#.###.I##.#R#.#.I##.#",
      "#.#..q#g....#.........#",
      "#g#I#q###m#.I.###.###.#",
      "#.....I..m#Q#..g..#PP.#",
      "###gI##.###.#X#.I##PP.#",
      "#X#.....#X.s#R#mmX###F#",
      "#S#.#I#.###s#R#.###.I.#",
      "#....g....IS#C..g.ss..#",
      "#.##I.#I#.####I.#I#.###",
      "#..........g.........X#",
      "#######################"
    ]
  },
  {
    name: "Sobek's delta", difficulty: "Hard",
    seasons: false, time: 210,
    sobek: { speed: 0.6, range: 7, first: 15, every: 24, hold: 11 },
    croc: { swim: 2.4, walk: 1.3, sightWater: 5, sightLand: 3, landTime: 4, bite: .85, scare: 2, fright: 24, shoo: 1.2, beside: 1.6, lunge: 2.8, lungeTime: 1.4, strike: 1.6, rest: 6, flood: 3, bask: 8 },
    map: [
      "###########################",
      "#@.qq.....#X........gX#...#",
      "##I.#####.#R###.#I#.#####.#",
      "#.......#..R.ss...........#",
      "#.###.#.#.#R#.###m#######.#",
      "#.....#SI.#C#....m..XRRCRX#",
      "#.#######.#.#I#.#I#g#######",
      "#...I.....#....g..#.F.....#",
      "#.#.#.###g###.###.###.###.#",
      "#.#..g#X......#...I...#PP.#",
      "#.###.###.###Q#.###.#.#PP.#",
      "#.......#...g...g...#.###.#",
      "#####I#.#.#####m#####.#X#.#",
      "#RRR..#........m....I.#...#",
      "###X#.#.#I#.###mI##.#.#.#I#",
      "#...#...#...........#.RCR.#",
      "#.###.###.###.#####.#.###.#",
      "#.g......g....#..g..I.#...#",
      "#.##I.###.###.#.###.#.#.I.#",
      "#sssSRCRX.RRR...#Xsss...#X#",
      "###########################"
    ]
  }
];
