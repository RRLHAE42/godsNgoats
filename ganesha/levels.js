// ============================================================
//  GANESHA  —  Hindu pack, placeholder level on the shared engine (../ph/engine.js), plus god.js (his walk).
//  Three mazes made for Ganesha: a temple courtyard full of obstacles. The first level of the pack.
//    #  hedge (maze kit)   .  courtyard path   P  pen, 2 x 2, gate on the right   @  shepherd start   g  goat
//    G  Ganesha   M  Mushika, his mouse   o  modak (sweet)   v  Vighna: an obstacle wall   h  a mouse-sized gap
//
//  Everything here is an AI assumption (spec, Figma "Hindu" pack): Ganesha removes obstacles, so Vighna walls fade
//  where he walks and grow back after he passes; Mushika finds tiny gaps and opens them while he is near you; goats
//  are drawn to modaks on the path; 21 modaks (the traditional offering) open the pen; the level opens with his
//  blessing (every goat starts calm, and goats near him stay calm). Every number below is an AI assumption.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   m  mud (slow ground)
//  AI assumption: the counts and where each piece sits (kitcheck.js); stray one-tile walls joined or made rocks,
//  open 2 x 2 plazas closed with a hedge or a rock.
//  the Vighna walls (v) already do the obstacle job and count toward the kit's obstacles.
// ============================================================
window.GOD = {
  id: "ganesha", name: "Ganesha", realm: "Ganesha's temple courtyard",
  blurb: "Ganesha, remover of obstacles and lord of beginnings, is honored first before anything new. His courtyard is full of obstacles, and they fade where he walks.",
  rule: "AI assumption: gather 21 modaks, the traditional offering, to open the pen. Mushika the mouse helps you through tiny gaps.",
  goalText: "The pen opens once you have gathered 21 modaks.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Ganesha's temple courtyard: obstacle walls fade where he walks and grow back, Mushika the mouse opens tiny gaps, goats are drawn to modak sweets, and 21 modaks open the pen. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "Ganesha removes obstacles: the Vighna walls near him fade away while he walks past, then grow back about 10 seconds later (never over anyone)." },
    { src: "AI assumption", text: "Gather 21 modaks, the traditional offering, to open the pen. Goats are drawn to modaks lying on the path." },
    { src: "AI assumption", text: "Find Mushika, his mouse, and he follows you. Tiny gaps open while he is beside you, so you can reach stuck goats." },
    { src: "AI assumption", text: "As the first level of the pack it opens with his blessing: no creatures, every goat starts calm, and goats near him stay calm." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: mountain-path stone for the courtyard. 6, 8 and 10 goats; about 3, 3½ and 4 minutes." }
  ],
  land: "highland",
  look: { wall: "#9a7b52", mini: "#cdb88e", god: "#e05a2a", godFill: "#ffe0c8", bg: "#3a2a1a" },
  legend: {
    M: { tile: "floor", ally: true }, o: { tile: "floor", pickup: "modak" },
    v: { tile: "wall", group: "vighna" }, h: { tile: "wall", group: "gap" }
  },
  groups: { vighna: { closed: "wall", open: "floor", look: "block", label: "Vighna", color: "#8a6a4a", ghost: true }, gap: { closed: "wall", open: "floor", look: "gap" } },
  // AI assumption: he walks (god.js) from obstacle to obstacle at `speed`; walls within clearR fade for regrow seconds
  god: { label: "Ganesha", speed: 0, walk: 0.8, clearR: 1.6, regrow: 10, linger: 2, aura: { radius: 2.2, fear: -30 } },
  ally: { label: "Mushika", waitLabel: "squeak", fill: "#9a9aa0", color: "#9a9aa0", needsWin: true, shoo: 0, opens: ["gap"], reach: 1.8, hold: 3,
    winPop: "Mushika!", winSay: "Mushika the mouse is with you. Tiny gaps open while he is beside you.", openPop: "squeak!" },
  pickups: { modak: { label: "modak", short: null, plural: "modaks", effect: "count", attract: 2.2, color: "#f6d27a", shape: "circle", size: .15, say: "Modak {n} of 21." } },
  clear: { pickups: { modak: 21 }, pickupsWhy: "Gather {n} more {what} to open the pen (AI assumption: 21, the traditional offering)." },
  penText: "It opens once you have gathered 21 modaks (AI assumption).", penSrc: "AI assumption",
  penOpenSay: "21 modaks! Ganesha opens the way: the pen is open.",
  startSay: "Ganesha's blessing: your goats start calm. Gather 21 modaks and bring them home.",
  intro: [
    { focus: "god", title: "Ganesha", src: "AI assumption", text: "Remover of obstacles. Walls marked Vighna fade away where he walks, and grow back a little after he passes. This level opens with his blessing: no creatures here." },
    { focus: "pickup:modak", title: "Modaks", src: "AI assumption", text: "Gather 21 modaks, his favourite sweet and the traditional offering, to open the pen. Goats wander over to modaks lying nearby." },
    { focus: "ally", title: "Mushika", src: "AI assumption", text: "His mouse. Touch him and he follows you. Tiny gaps in the walls open while he is beside you." }
  ]
};
window.LEVELS = [
  {
    name: "The temple gate", difficulty: "Easy", time: 180,
    god: { walk: 0.8, regrow: 12 },
    map: [
      "###################",
      "#@.o.I.o...o.#o..g#",
      "#.I#.#.#.#.#I#.#I.#",
      "#o.#.o.I.I.v.o.#..#",
      "##.#I#v##.###I.#oI#",
      "#g..o..#.G.oF.h..o#",
      "#.I#.#.#I#v###.##.#",
      "#oS#.I.omm..g#.Io.#",
      "#.##.###I#o#.I.##.#",
      "#..o...M.#.Io.#PP.#",
      "#oI#.#.#ov.##.#PP.#",
      "#g.o.Io#o.g#o.###g#",
      "###################"
    ]
  },
  {
    name: "The hall of offerings", difficulty: "Medium", time: 210,
    god: { walk: 0.85, regrow: 10 },
    map: [
      "#######################",
      "#@.o.#.o.o.#...oS#.o.g#",
      "#.##.I.#.#.#.#.#I#.#I.#",
      "#o.#.o.#.#.v.I.o.#g.o.#",
      "##.###.#.Im#.###.##.###",
      "#..o.#...om#..G..oF.h.#",
      "#.#.vI.#####.###.##.I.#",
      "#.#..o.#PP.o..#.oS#.#o#",
      "#g#I##.#PP.I#.#.I##...#",
      "#..o...####.o.v...#.#.#",
      "#.###.##..o.I##.###.#.#",
      "#.Io..h..#g#.o..#..o#.#",
      "#.#.I###.I.#.#I.#.###.#",
      "#g..o..M.v...g..o..g#g#",
      "#######################"
    ]
  },
  {
    name: "The inner sanctum", difficulty: "Hard", time: 240,
    god: { walk: 0.9, regrow: 8 },
    map: [
      "###########################",
      "#@.o..I.o...o.#..o.S#.o..g#",
      "#.###.#.###.#.#.##.##.##.##",
      "#.o.#...#.o.#g..#..o#.#...#",
      "#I#.#.#I#.#####.I.#.#.I.#o#",
      "#o..#.o.#..v..#m#.#o..#.#.#",
      "#.###.#.#.###.#.o.####v.#.#",
      "#...v.#...#G..#.#.mgF.#.o.#",
      "#.#####.#.#.#I#.#.###.##I.#",
      "#.o...#.#.o...#...#o..h...#",
      "#I#.#.#.#.###.#####.#####.#",
      "#g..I.o.#.g.#.o..#..o...#.#",
      "#.#.###h###.I.##.#.###.#.##",
      "#.#.o...#.o.#g.v.#.#PP.#o##",
      "#.#I#.#.I.#.####.#.#PP.#.o#",
      "#..S#.#o..#.o....#.###.##.#",
      "#.###.###.#####.I#.o.#.##.#",
      "#g.o..M.v..o.g.....#.Ig..g#",
      "###########################"
    ]
  }
];
