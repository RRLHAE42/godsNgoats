// ============================================================
//  TAPIO  —  three forest mazes: easy, medium and hard.
//    #  hedge   T  tree   B  rocks   .  path   P  pen, 2 x 2, gate on the right
//    A  where Tapio starts   @  shepherd start   g  goat
//  Kelly's rules: Tapio's magic mist moves the walls, trees and paths, so the map
//  reorganizes each time; the goats panic and blast through obstacles (a picture for
//  smashing a hedge, and for rocks); goats following the shepherd run him over and he
//  has to get up.
//  layouts: the forest each mist moves to, in turn (the map's first layout is "map").
//  AI assumption: the layouts, three of them per level; that hedges and rocks break and
//  trees don't; when the mist comes (first, every); how fast and how long goats charge;
//  goat counts and the clock (time, in seconds).
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    T  trees and B  rocks are Tapio's own obstacles (they count as the kit's obstacles; no X here)
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    m  forest mud (AI assumption) (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle.
//  The kit tiles F, S and m sit at the same spot in every layout, so the mist never moves them (AI assumption).
// ============================================================
window.LEVELS = [
  {
    name: "The spruce wood", difficulty: "Easy",
    seasons: false, time: 150,
    tapio: { speed: 0.6, range: 7, first: 15, every: 30, charge: 5.5, patches: 2, patchR: 3 },
    map: [
      "###################",
      "#@....#...........#",
      "#.#BI.BTT.T.IBB.B.#",
      "#......gTm........#",
      "#IT.#B#.#.T.B.###F#",
      "#...#...Bm..#g#PP.#",
      "#.#.T.T.IAT.BT#PP.#",
      "#.T.I.#...T...###.#",
      "#.B.B.#B#gB.I.T...#",
      "#...g.#...#.TS#.I.#",
      "#.I#BTT.#T#.###.T.#",
      "#......gI.......g.#",
      "###################"
    ],
    layouts: [
      [
        "###################",
        "#.....#...........#",
        "#.#BI.BTT.T.IBB.B.#",
        "#.......Tm........#",
        "#IT.#B#.#.T.B.###F#",
        "#...I...Bm..#.#PP.#",
        "#.#.T.T.I.T.BT#PP.#",
        "#.T.#.#...T...###.#",
        "#.B.B.#B#.B.#.T...#",
        "#.....#...#.TS#.I.#",
        "#.#IBTT.#T#.#I#.T.#",
        "#.......I.........#",
        "###################"
      ],
      [
        "###################",
        "#.............I...#",
        "#IT.B.#.B.I.T.#.T.#",
        "#.B...T..m#.#.T...#",
        "#.T.TIT.#BB.T.###F#",
        "#.....T.Tm..B.#PP.#",
        "#.T.#.#.#.#.I.#PP.#",
        "#...B.....#.#.###.#",
        "#I#.##T##.T.T.TBT.#",
        "#.#.......T..S....#",
        "#.#T#TTITTT.TIBBI.#",
        "#.................#",
        "###################"
      ],
      [
        "###################",
        "#...........B.....#",
        "##I.#.T.TTI.#.B.B.#",
        "#...B....m........#",
        "#T#.#.TBT.#BT.###F#",
        "#...#....mT...#PP.#",
        "#.IT##BIT###BI#PP.#",
        "#.............###.#",
        "#.T.##ITB.T.T.#B..#",
        "#.#.I.....T.TS..I.#",
        "#.T.#.#IT.B.#.B.T.#",
        "#.....B...T...#...#",
        "###################"
      ]
    ]
  },
  {
    name: "Tapio's forest", difficulty: "Medium",
    seasons: false, time: 180,
    tapio: { speed: 0.6, range: 7, first: 15, every: 25, charge: 5.5, patches: 2, patchR: 3.5 },
    map: [
      "#######################",
      "#@....B.........T.....#",
      "#TB.B.B.T.B.I#T.#.I.T.#",
      "#.......#.g...#...#.T.#",
      "#.I.#T#.#I#.B.#I#BT.#.#",
      "#.T.B...#..m.m....g...#",
      "#.#.#.T#T.TT#BTT#T###F#",
      "#.#ST.#...gAT...#S#PP.#",
      "#.#BB.I.B#B.T.#.#.#PP.#",
      "#.....#.B...g.#..g###.#",
      "#.B.BT#.BgB.TT###T#...#",
      "#g#...g...#.........T.#",
      "#.I.##BB#.#.#BT.B.ITB.#",
      "#.....................#",
      "#######################"
    ],
    layouts: [
      [
        "#######################",
        "#.....B.........T.....#",
        "#TB.B.B.T.B.##T.#.#.T.#",
        "#.......#.....#...#.T.#",
        "#.I.#TI.###.B.#I#BT.#.#",
        "#.T.B...#..m.m........#",
        "#.#.#.T#T.TT#BTT#T###F#",
        "#.#ST.#.....T...#S#PP.#",
        "#.#BB.I.BIB.T.#.#.#PP.#",
        "#.....#.B.....#...###.#",
        "#.B.BT#.B.B.TT###T#...#",
        "#.#.......#.........T.#",
        "#.#.I#BB#.I.#BT.B.ITB.#",
        "#.....................#",
        "#######################"
      ],
      [
        "#######################",
        "#...T.........B.......#",
        "#.T.B.T.#.B.#.T.T.B##.#",
        "#.B...I.#.T.#.........#",
        "#.B.B##.B##.I.#.T.#.TB#",
        "#.....#....mBm#...T...#",
        "#.TB#.T.T.T##.B.BT###F#",
        "#..SB...T.#.T....S#PP.#",
        "##T.T.B.#.#.I.B#B.#PP.#",
        "#.I.......#.#.....###.#",
        "#.#B###IT##.T.##TB#...#",
        "#.......#.........B.B.#",
        "#.B.T.B.#.#B#I#.IBB.I.#",
        "#.#...........B.......#",
        "#######################"
      ],
      [
        "#######################",
        "#.....I.....#.......#.#",
        "#TBTT.#.B##.T.TIT##.I.#",
        "#...T.B...#.........B.#",
        "#.T.B.T#T.T###T.B.B.#.#",
        "#.B.#.....Tm#m........#",
        "#.#.BBB#B.B.#.#BI####F#",
        "#..S........T.T..S#PP.#",
        "#.B.B.TT#BI.#.#.#.#PP.#",
        "#...........T...#.###.#",
        "##I.B.T.T.B.#B#.B####.#",
        "#.......B.....#...#...#",
        "#.T.T#B.TT#.T.#IT.B.B.#",
        "#.....I.............B.#",
        "#######################"
      ]
    ]
  },
  {
    name: "The heart of the forest", difficulty: "Hard",
    seasons: false, time: 210,
    tapio: { speed: 0.6, range: 7, first: 15, every: 20, charge: 5.5, patches: 3, patchR: 3.5 },
    map: [
      "###########################",
      "#@....#..g......Tmm.....B.#",
      "#B#.B.TIB.#.T.#.#.B#T.T.B.#",
      "#.......#.#...#g..B.T.g...#",
      "#.BB#.T.#.#.IBTB#TT.#.T##.#",
      "#.........#...B.....T...B.#",
      "#I#.T.B#T.#.B.B.#.B.B.#.###",
      "#...#.TS#.....B.#.....B...#",
      "#.B##.#.#.TI#B#.T.###.###.#",
      "#.....Bg..B..A.gB...#.#PP.#",
      "#.#TBTT.T.#T####B.B.TT#PP.#",
      "#.BS....#.#...........###F#",
      "#.##BB#.#.T.TT###.#.T.#...#",
      "#...I...T.#.....T.#...B.I.#",
      "#TT.#.B.#.T.B.B.#IT.B.#.B.#",
      "#g..#.......B.....#.#..g..#",
      "#.BBB.BTT.###.T.T.#.#BBTT.#",
      "#.B...#...........#...#...#",
      "#.#.B.T.#.TI###.BgB##.T.###",
      "#.......T..g..........T.g.#",
      "###########################"
    ],
    layouts: [
      [
        "###########################",
        "#.....#.........Tmm.....B.#",
        "#B#.B.T#B.#.T.I.#.B#T.T.B.#",
        "#.......#.#...#...B.T.....#",
        "#.BB#.T.#.#.#BTB#TT.#.TI#.#",
        "#.........#...B.....T...B.#",
        "#I#.T.B#T.#.B.B.#.B.B.#.###",
        "#...#.TS#.....B.#.....B...#",
        "#.B##.#.#.T##B#.T.###.###.#",
        "#.....B...B.....B...#.#PP.#",
        "#.#TBTT.T.#T#I##B.B.TT#PP.#",
        "#.BS....I.#...........###F#",
        "#.##BB#.#.T.TT###.#.T.#...#",
        "#...#...T.#.....T.#...B.I.#",
        "#TT.#.B.#.T.B.B.##T.B.#.B.#",
        "#...#.......B.....#.#.....#",
        "#.BBB.BTT.###.T.T.#.#BBTT.#",
        "#.B...I...........#...#...#",
        "#.#.B.T.#.T####.B.BI#.T.###",
        "#.......T.............T...#",
        "###########################"
      ],
      [
        "###########################",
        "#.......B.......Tmm.......#",
        "###.T.B.B.T.B.#.#.B.TBI##T#",
        "#.#...T.B.B...#...T.......#",
        "#.##TT#.T#B.#.I.BT#TTTT#T.#",
        "#.......B...#.B.....T.....#",
        "#.B.#.B.T.B.B.#.T.##B.#T#.#",
        "#...#..SB.#.T.#.#...#.....#",
        "#.B.#TBT#.T.B.TBB.#.#.###.#",
        "#.........#.B.....#...#PP.#",
        "#.#TBB#.TIB.##T#B#T.#.#PP.#",
        "#..SB.....#.......I.B.###F#",
        "##T.B.B.B.T.#.TB#.#.#.B...#",
        "#...B...B.T.B.........B.B.#",
        "#.B#T##.B.#.T.###.B.BT#.T.#",
        "#.B.........#.T.......T...#",
        "#.T.###T###.T.T.#BTT#.T.BT#",
        "#.....#.T.............T...#",
        "#.I##.#.T.TI##T#B.#T#.#.T.#",
        "#...................I.....#",
        "###########################"
      ],
      [
        "###########################",
        "#.....#.....B....mm.......#",
        "#I##B.#.B.T.T.#BT.T.#.T##.#",
        "#...T.B...B...#...B.B.#...#",
        "###.B.#.T.T##TB.#.#.#.B.B.#",
        "#...#.....T.B...B.........#",
        "#.###BB.IBB.#.#I##T.TB#.B.#",
        "#......S..T.#.#...........#",
        "#.TTT.B.#.#.T.T#T.B.B.###.#",
        "#...B...B...T...B.....#PP.#",
        "#.I.B##.#BT.TTT.T.#.B.#PP.#",
        "#.BS..#.......T...#...###F#",
        "#.T#B.#####BB.#B#.T.B.I...#",
        "#.....#.B...T...T.T...B.#.#",
        "#.B.BTT.B.#.#.T.T.#.#T#TT.#",
        "#.....#...#...B...#.T.....#",
        "#T#TT.BB##T.#.B.T#T.#.#.B.#",
        "#...T...B...B.#.....#.T...#",
        "#.T.BTB.I.#.T.I.#####.T.B.#",
        "#.#.......T.#.............#",
        "###########################"
      ]
    ]
  }
];
