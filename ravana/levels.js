// ============================================================
//  RAVANA  —  Hindu pack, placeholder level on the shared engine (../ph/engine.js), plus god.js (his ten heads).
//  Three mazes made for Ravana: golden Lanka, its palace walls, and the Ashoka grove where captives are kept.
//    #  hedge (maze kit; it stood in for the palace walls)   .  golden sand path   A  the Ashoka grove   P  pen, 2 x 2, gate on the right
//    @  shepherd start   g  goat   G  Ravana   p  Pushpaka, his flying chariot   r  rakshasa guard   L  a lamp to light
//
//  Everything here is an AI assumption, grounded in the Ramayana (spec, Figma "Hindu" pack). Ravana is shown as the
//  great scholar, veena player and devotee of Shiva that he is: a powerful rival, not a cartoon villain. His ten heads
//  look out in ten directions (sight cones that turn slowly); stay out of their sight, or Pushpaka swoops on your
//  herd. Pushpaka also flies on its own now and then, and carries a goat to the Ashoka grove. His veena music lulls
//  goats near him to a stop. Rakshasa guards keep to their posts. Light ten lamps, one to quiet each head, and free
//  the goats from the grove, then pen them. Every number below is an AI assumption.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   q  quicksand (slow ground)
//  AI assumption: the counts and where each piece sits (kitcheck.js); stray one-tile walls joined or made rocks,
//  open 2 x 2 plazas closed with a hedge or a rock.
// ============================================================
window.GOD = {
  id: "ravana", name: "Ravana", realm: "golden Lanka",
  blurb: "Ravana, the ten-headed king of Lanka, is a great scholar, a veena player and a devotee of Shiva. His ten heads watch in ten directions, and his flying chariot carries goats off to the Ashoka grove.",
  rule: "AI assumption: light ten lamps, one to quiet each head, and free your goats from the Ashoka grove. Stay out of the heads' sight.",
  goalText: "The pen opens once all ten lamps are lit.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Ravana's golden Lanka: ten heads watch in ten directions, the flying chariot Pushpaka carries goats to the Ashoka grove, veena music lulls goats, rakshasa guards keep their posts, and ten lamps quiet the heads and open the pen. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "Ravana's ten heads look out in ten directions and turn slowly. Stand in a head's sight for a moment and Pushpaka swoops on a goat that follows you." },
    { src: "AI assumption", text: "Pushpaka, the flying chariot, also flies on its own every 20 or so seconds and carries a goat to the Ashoka grove. Stand right beside a goat to keep it off. Go into the grove to free your goats." },
    { src: "AI assumption", text: "Light ten lamps, one to quiet each head. Each lamp you light closes one sight cone; all ten open the pen." },
    { src: "AI assumption", text: "His veena music lulls goats near him to a stop for a few seconds. Rakshasa guards keep to their posts and take goats inside their ring; walk at one to drive it back." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: golden sand paths. 6, 8 and 10 goats; about 3, 3½ and 4 minutes." }
  ],
  land: "marsh",
  look: { wall: "#a88a3a", mini: "#ead79a", god: "#c0302a", godFill: "#ffe6c0", bg: "#3a2a12" },
  legend: {
    A: { tile: "floor", zone: "grove" }, L: { tile: "floor", pickup: "lamp" }, p: { tile: "floor", mob: "pushpaka" }, r: { tile: "floor", mob: "rakshasa" }
  },
  zones: { grove: { tint: "rgba(60,150,60,.28)" } },
  // AI assumption: his veena lulls goats within 2.2 tiles; he walks his palace slowly
  god: { label: "Ravana", speed: 0.35, range: 4, mark: "veena", aura: { radius: 2.2, lull: 3, lullSay: "♪ veena", lullMsg: "Ravana's veena lulled a goat to a stop." } },
  mobs: {
    pushpaka: { role: "carrier", label: "Pushpaka", shape: "wing", fill: "#e0c060", color: "#e0c060", first: 16, every: 20, speed: 4, carry: 3, drop: "zone:grove", guard: 1.2, prefer: "flock", dropFear: 30,
      goPop: "Pushpaka!", goSay: "Pushpaka is swooping on a goat! Stand right beside it to keep it.", dropSay: "Pushpaka carried a goat to the Ashoka grove. Go and free it.", dropPop: "to the grove" },
    rakshasa: { role: "chaser", label: "rakshasa", shape: "hex", fill: "#8a3a2a", color: "#8a3a2a", speed: 1.2, sight: 3.5, post: 3, strike: 0.9, scare: 1.8, fright: 18, shoo: 1.1, rest: 7, eatSay: "was taken by a rakshasa guard" }
  },
  pickups: { lamp: { label: "lamp", short: null, plural: "lamps", effect: "count", color: "#ffb030", shape: "tri", size: .17, say: "Lamp {n} of 10 lit. One of the heads falls quiet." } },
  clear: { pickups: { lamp: 10 }, pickupsWhy: "Light {n} more {what} to quiet the heads and open the pen." },
  penText: "It opens once all ten lamps are lit (AI assumption).", penSrc: "AI assumption",
  penOpenSay: "All ten heads are quiet. The pen is open.",
  intro: [
    { focus: "god", title: "Ravana", src: "AI assumption", text: "The king of Lanka, a great scholar and veena player, devoted to Shiva. His ten heads look out in ten directions. Stay out of their sight. Goats near him are lulled to a stop by his veena." },
    { focus: "mob:pushpaka", title: "Pushpaka", src: "AI assumption", text: "His flying chariot. It swoops when a head sees you, and now and then on its own, and carries a goat off to the Ashoka grove. Stand right beside a goat to keep it." },
    { focus: "zone:grove", title: "The Ashoka grove", src: "AI assumption", text: "Where the captives are kept. Go in and touch your goats to free them." },
    { focus: "pickup:lamp", title: "Ten lamps", src: "AI assumption", text: "Light a lamp to quiet one head. Light all ten to open the pen." }
  ]
};
window.LEVELS = [
  {
    name: "The golden gate", difficulty: "Easy", time: 180,
    cones: { len: 4.5, half: 9, spin: 0.22, alarm: 1.4 },
    map: [
      "###################",
      "#@..LI.....#L..AAA#",
      "#.I#.#.###.I.#IAAA#",
      "#L.#...Ip..L...AgA#",
      "##.#I#.#.I##F#I####",
      "#g...L.q.GXq.r..L.#",
      "#.##.#I#.###I#.##.#",
      "#..I...#...#.L.#g.#",
      "##.###.##I.#.I###.#",
      "#X..r...L.....#PP.#",
      "#XI##.I##.I##.#PP.#",
      "#g..L..SI.g..L###g#",
      "###################"
    ]
  },
  {
    name: "The palace of Lanka", difficulty: "Medium", time: 210,
    cones: { len: 5, half: 9, spin: 0.25, alarm: 1.2 },
    map: [
      "#######################",
      "#@X..LI.....I.LS..###X#",
      "#.###.#.#I#.#.###.#PP.#",
      "#...#....g#....#L.#PP.#",
      "###.#.###.####.#.I###.#",
      "#.L....p..qGXq..r...L.#",
      "#.I##.I.###.###.###.#F#",
      "#...#.#..L...L..#g..Ig#",
      "###.#.###.#I#.I##.###.#",
      "#S......r...g.....L...#",
      "####I.###.####.#I#.##.#",
      "#AAAA..L#....#g..#....#",
      "#AgAA#r##.I#.I.#.#.#I.#",
      "#AAAA#g....L...I.....g#",
      "#######################"
    ]
  },
  {
    name: "The Ashoka grove", difficulty: "Hard", time: 240,
    cones: { len: 5.5, half: 10, spin: 0.28, alarm: 1.0 },
    mobs: { pushpaka: { every: 17 } },
    map: [
      "###########################",
      "#@....LI.......I....L#S..g#",
      "#.###.#.###.###.##.####.###",
      "#.I...#...#...#..L...I....#",
      "#.#.###.#.##I.#.###.##.##.#",
      "#Xq..L..#...p....r.....L..#",
      "###q###.#.###.###.###.###.#",
      "#.....#......G......#....g#",
      "###.###.#I##.X.##I#.#.###.#",
      "#PP...#..L#AAAAA#L......r.#",
      "#PP.#.F.#.#AgAgA#.###.###.#",
      "###.I.#.#.#AAAAA#.#g....#.#",
      "#.....#...#I#.###.###.#L..#",
      "#.###.###g..........#.#.I.#",
      "#..L#...#.###.###.#.....#L#",
      "###.#.#.#.#r....#.###.###.#",
      "#g#...#.I.L.X.X.I...#.#S#g#",
      "#...#g....#....g..#.......#",
      "###########################"
    ]
  }
];
