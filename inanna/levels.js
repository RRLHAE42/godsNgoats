// ============================================================
//  INANNA  —  Mesopotamian pack, placeholder level on the shared engine (../ph/engine.js).
//  Three mazes made for Inanna: Uruk above, around the pen, then the road down to Kur, the underworld, through seven
//  gates, to the throne of her sister Ereshkigal at the bottom. Kur is drawn as ash ground (AI assumption).
//    #  hedge (maze kit)   .  path (sand in Uruk; god.js turns it to ash below the first gate)   m  mud (slow ground)
//    P  pen, 2 x 2, gate on the right   @  shepherd start   g  goat   G  Inanna (in Uruk)
//    1 to 7  the seven gates of Kur, in order on the road down   e  Ereshkigal's throne (the bottom of Kur)
//
//  AI assumption (spec, Figma "Mesopotamian and Levantine" pack): "The descent: at each of seven gates the shepherd gives
//  something up, such as speed, light, the staff or the map... Uruk above, then the underworld Kur behind seven gates.
//  Goats grow more nervous at each gate. The shepherd is weaker at each gate, then gets it all back on the way up. The
//  galla demons, who chase the shepherd. Pass all seven gates down and back up with the goats." What each gate takes
//  (in the order of the seven things Inanna gives up in the Sumerian poem of her descent), that the galla rise at the
//  throne and keep to Kur, and every number below are AI assumptions too. Inanna's story is told without harm or gore:
//  the game only follows her road down and back up.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled stone
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them; Uruk's shrines are in Uruk)
//    m  mud (slow ground)
//  AI assumption: each maze is generated from a seed (/home/user/meso/inanna.py): the seven gates sit on tiles every road
//  down must pass, so they come in order. Then checked by phcheck.js and kitcheck.js.
// ============================================================
window.GOD = {
  id: "inanna", name: "Inanna", realm: "Uruk, and the road down through seven gates to Kur",
  blurb: "Inanna, Sumerian queen of heaven, goddess of love and war, went down to the underworld through seven gates, giving up one of her powers at each, and came back up.",
  rule: "AI assumption (spec): go down through all seven gates to Ereshkigal's throne and back up again, then pen your goats.",
  goalText: "The pen opens once you have gone down through all seven gates to the throne and come back up to Uruk.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Inanna's descent: from Uruk down through the seven gates of Kur, the Sumerian underworld, to Ereshkigal's throne and back up. At each gate the shepherd gives something up (the map, running, speed, the light, the staff), goats grow more nervous the deeper they are, and galla demons chase the shepherd on the way back up. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "The road down to Kur passes seven gates, in order. At each one you give up something, as Inanna gave up her crown, her lapis necklace, her twin beads, her breastplate, her gold ring, her measuring rod and line, and her royal robe." },
    { src: "AI assumption", text: "What each gate takes: 1 the mini-map, 2 running, 3 a fifth of your speed, 4 your hold on the herd (goats lose your trail sooner), 5 the light (you see 3½ tiles), 6 your staff (you can't drive creatures back), 7 the last of the light (2¼ tiles)." },
    { src: "AI assumption", text: "Goats grow more nervous at each gate: the deeper a goat is, the more scared it stays (its fear can't settle below 7 for each gate above it), so it faints sooner." },
    { src: "AI assumption", text: "At the bottom, Ereshkigal's throne. Touch it and the galla rise. They chase you, knock you back and frighten your goats, but keep to Kur." },
    { src: "AI assumption", text: "Go back up and each gate gives back what it took. Back in Uruk with everything returned, the pen opens; the gates stand open from then on." },
    { src: "AI assumption", text: "Goats near Inanna in Uruk calm down. Ground from the shared terrain pack: sand paths in Uruk, ash in Kur, mud as the slow ground. 6, 8 and 10 goats; 3, 3½ and 4 minutes." }
  ],
  land: "desert", hedge: "dry", alt: "ash-floor-v2", altKind: "path", obstLabel: "stone",
  look: { wall: "#9a7a4a", mini: "#e4c98e", altMini: "#8a8278", god: "#3a7ad0", godFill: "#eef2ff", bg: "#2a2420" },
  legend: { "1": { tile: "floor" }, "2": { tile: "floor" }, "3": { tile: "floor" }, "4": { tile: "floor" }, "5": { tile: "floor" }, "6": { tile: "floor" }, "7": { tile: "floor" }, e: { tile: "floor" } },
  // AI assumption: Inanna stands in Uruk, by her temple; goats near her calm down
  god: { label: "Inanna", speed: 0.35, range: 4, aura: { radius: 2, fear: -30 }, mark: "queen of heaven" },
  // AI assumption: the seven gates, each with what Inanna gave up (the Sumerian poem's order) and what it takes from you
  descent: {
    gifts: [
      { hers: "her crown", yours: "the map", short: "map" },
      { hers: "her lapis necklace", yours: "running", short: "running" },
      { hers: "her twin beads", yours: "a fifth of your speed", short: "speed" },
      { hers: "her breastplate", yours: "your hold on the herd: goats lose your trail sooner", short: "hold on the herd" },
      { hers: "her gold ring", yours: "the light", short: "light" },
      { hers: "her measuring rod and line", yours: "your staff: you can't drive creatures back", short: "staff" },
      { hers: "her royal robe", yours: "the last of the light", short: "last light" }
    ],
    speed: .8, trail: 2.4, light: 3.5, lastLight: 2.25, nerve: 7, gallaGap: 1.6
  },
  zones: { uruk: { safe: true } },   // god.js marks Uruk (above the first gate): the galla never come up there
  mobs: {
    galla: { role: "chaser", label: "galla", shape: "hex", fill: "#3e2f52", color: "#3e2f52", size: .34, speed: 1.55, sight: 0, huntHero: 14, strike: 0, scare: 1.7, fright: 22, stunHero: 1.1, stunSay: "A galla knocked you back!", shoo: 1.1, demon: true }
  },
  penText: "It opens once you have gone down through the seven gates to the throne and come back up to Uruk (AI assumption, from the spec).", penSrc: "AI assumption",
  penOpenSay: "You are back in Uruk with everything returned. The pen is open: bring your goats home.",
  startSay: "Uruk. Find your goats: some are here, some are down below, past the gates.",
  intro: [
    { focus: "god", title: "Inanna", src: "AI assumption (spec)", text: "Queen of heaven, goddess of love and war. Goats near her in Uruk calm down. Follow her road down to the underworld and back." },
    { focus: "gate:1", title: "The seven gates", src: "AI assumption (spec)", text: "At each gate down you give up something: the map, running, speed, your hold on the herd, the light, your staff, the last light. Your goats get more nervous the deeper they go." },
    { focus: "throne", title: "Ereshkigal's throne", src: "AI assumption (spec)", text: "The bottom of Kur. Touch the throne, then come back up: each gate gives back what it took. The pen opens when you reach Uruk." },
    { focus: "throne", title: "The galla", src: "AI assumption (spec)", text: "When you touch the throne the galla rise and chase you up. They knock you back and frighten goats, but never come up into Uruk." }
  ]
};
window.LEVELS = [
  { name: "The road to Kur", difficulty: "Easy", time: 180, galla: 2, map: [
      "###################",
      "#g.S..g.......#PP.#",
      "#############.#PP.#",
      "#g....#7.g.e#.###.#",
      "#.#.#.#.#####.#.#.#",
      "#.#.#.#g.6..#G....#",
      "#.#.#.#####.#.#.###",
      "#.#.X.....#5#.#...#",
      "#.#.#####.#.#.#.#.#",
      "#.X3F....4.g#.#X#@#",
      "#.#.#########m###.#",
      "#X#.2mm.1....m....#",
      "###################"
    ] },
  { name: "The seven gates of Ganzir", difficulty: "Medium", time: 210, galla: 3, map: [
      "#######################",
      "#PP.......#X..........#",
      "#PP.#####.#####.#.#.#.#",
      "###..m#.#.#1..#.#.#.#g#",
      "#.#.#m#.#.#.#.#.#.#.#.#",
      "#..@#.F...X.#.#X#.#g..#",
      "#.###.#.###S#.###.###.#",
      "#.....#mmm..#2..#.#X#.#",
      "###.#.#########.#.#.#.#",
      "#e#.#G.g#...g.#..3..#.#",
      "#.#.###.#.#########.#.#",
      "#g#..gS.#..5.....4..#.#",
      "#.#######g#########.#.#",
      "#7.....6.........g#...#",
      "#######################"
    ] },
  { name: "Ereshkigal's palace", difficulty: "Hard", time: 240, galla: 4, mobs: { galla: { speed: 1.7 } }, map: [
      "###########################",
      "#..g#...g....6.g#7...e#PP.#",
      "###.#.#.#.###.#.#.#####PP.#",
      "#X#.#g#.#...#g#...g....##.#",
      "#.#.#.#.###.#.#########g#.#",
      "#.#.#.#.#Xg.#.#......G..#.#",
      "#.#.#.#.#####.#.#.#######.#",
      "#.4..5........#S#mm.......#",
      "#.#############.#.#.#######",
      "#3............#.#.#.X....@#",
      "#.#########.###1#.#.###.#.#",
      "#.X.......#...#.#.#.....#.#",
      "#.#.#########.#.#.#######.#",
      "#.#.#mm.....#.F2#.......#.#",
      "#.#.#.#####.#.#.#g#####.#.#",
      "#.#...#.......#.#.#.S.g.#.#",
      "#.#.#.#########.#.#######.#",
      "#...#...........#.........#",
      "###########################"
    ] }
];
