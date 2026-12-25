// ============================================================
//  ENKI  —  Mesopotamian pack, placeholder level on the shared engine (../ph/engine.js).
//  Three mazes made for Enki: Eridu's marsh canals. Canals split the land; sluice gates on them open and close the
//  crossings. The me boat waits at Eridu, the top of the long canal; the canal runs down to the dock at Uruk, by the pen.
//    #  hedge (maze kit)   .  sand path (marsh land)   s  marsh water (slow ground)   R  canal (deep water)
//    u  sluice gate, set A (shut at the start)   v  sluice gate, set B (open at the start)
//    b  the me boat, moored at Eridu   U  the dock at Uruk   t  a me tablet   w  a sweet-water spring
//    P  pen, 2 x 2, gate on the right   @  shepherd start   g  goat   G  Enki
//
//  AI assumption (spec, Figma "Mesopotamian and Levantine" pack): "Opens sweet-water springs and the sluice gates of the
//  canals. Eridu's marsh canals. Sluice gates open and close lanes. Goats cross canals only on open gates. The shepherd
//  works the sluices. His monsters chase the me boat, as when Inanna sailed off with the gifts. Carry the me tablets by
//  boat to Uruk and pen the goats." An open sluice gate here is a crossing you can walk over; shut, it is canal water.
//  That the two sets of gates swap, that the boat sails only with you near it, that the enkum hold the boat, that they
//  can't swim under an open crossing, and every number below are AI assumptions too.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled reeds
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   s  marsh water (slow)
//  AI assumption: each maze is generated from a seed (/home/user/meso/enki.py): each part of the map is its own maze, and
//  every stretch of canal has one sluice of each set, so some crossing is always open. Then checked by phcheck.js and kitcheck.js.
// ============================================================
window.GOD = {
  id: "enki", name: "Enki", realm: "Eridu's marsh canals",
  blurb: "Enki, god of fresh water, wisdom and craft, keeps the me, the gifts of civilization, at Eridu. Inanna once sailed off with them to Uruk in the Boat of Heaven.",
  rule: "AI assumption (spec): carry the me tablets to the boat, bring the boat down the canal to Uruk, then pen your goats.",
  goalText: "The pen opens once the me boat reaches Uruk with every me tablet aboard.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Enki's marsh canals at Eridu: sluice gates open and close the canal crossings, goats cross only on open gates, the shepherd works the sluices, carries the me tablets to the boat and brings it down the canal to Uruk while Enki's enkum monsters chase it. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "Canals split the marsh. Sluice gates sit on them: an open gate is a crossing, a shut one is water. You and your goats cross canals only on open gates." },
    { src: "AI assumption", text: "Enki swaps the sluices every 16 seconds: the open ones shut and the shut ones open (never on anyone standing on one). Enki opens shut gates he walks up to, and so do you: walk up to a shut gate and you work it open." },
    { src: "AI assumption", text: "The me tablets lie around the marsh. Pick them up and bring them to the me boat at Eridu. With every tablet aboard, the boat sets sail down the long canal to Uruk." },
    { src: "AI assumption", text: "The boat sails only while you are within 5 tiles of it. Enki's enkum monsters swim after it from Eridu; one that reaches the boat holds it still. Walk straight at an enkum to drive it back. They can't swim under an open crossing." },
    { src: "AI assumption", text: "When the boat reaches Uruk, the pen opens. Sweet-water springs calm the goats near them, and goats near Enki calm down." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: sand paths, marsh water as the slow ground, canals as deep water. 6, 8 and 10 goats; 3, 3½ and 4 minutes." }
  ],
  land: "marsh", obstLabel: "reeds", bridgeLabel: "open",
  look: { wall: "#5a7a3a", mini: "#d8c890", god: "#2a7ab0", godFill: "#e4f2ff", bg: "#1f2c1a" },
  legend: {
    u: { tile: "river", group: "sluA" }, v: { tile: "bridge", group: "sluB" },
    b: { tile: "river" }, U: { tile: "river" }, t: { tile: "floor", pickup: "me" }, w: { tile: "floor", pickup: "spring" }
  },
  groups: { sluA: { open: "bridge", closed: "river", look: "sluice" }, sluB: { open: "bridge", closed: "river", look: "sluice" } },
  // AI assumption: Enki walks the marsh; goats near him calm down, and he opens shut sluice gates he comes up to
  god: { label: "Enki", speed: 0.5, range: 6, aura: { radius: 1.8, fear: -30 }, mark: "sweet waters", opens: 1.2 },
  // AI assumption: the boat. escort: it sails while you are this close; speed in tiles a second; load: how close you bring a tablet
  boat: { escort: 5, speed: 1.1, load: 1.6, work: 1.2 },
  pickups: {
    me: { label: "me tablet", short: "me", plural: "me tablets", color: "#c9a0e0", shape: "square", size: .17, pop: "me!", say: "You picked up a me tablet. Bring it to the boat at Eridu." },
    spring: { label: "sweet-water spring", short: "spring", color: "#8ad0f0", shape: "circle", size: .2, effect: "calm", radius: 3, respawn: 14, pop: "sweet water!", say: "The sweet-water spring calms the goats near it." }
  },
  mobs: {
    enkum: { role: "chaser", walk: "water", label: "enkum", shape: "diamond", fill: "#2a6a7a", color: "#2a6a7a", size: .34, speed: 3.6, sight: 0, strike: 0, scare: 1.5, fright: 15, shoo: 1.5, retreat: 3 }
  },
  penText: "It opens once the me boat reaches Uruk with every me tablet aboard (AI assumption, from the spec).", penSrc: "AI assumption",
  penOpenSay: "The me boat is at Uruk! The pen is open: bring your goats home.",
  startSay: "Eridu's marsh. Gather the me tablets for the boat, and work the sluices to cross the canals.",
  intro: [
    { focus: "god", title: "Enki", src: "AI assumption (spec)", text: "God of fresh water and wisdom. Goats near him calm down, and he opens shut sluice gates he walks up to." },
    { focus: "group:sluA", title: "Sluice gates", src: "AI assumption (spec)", text: "Open, a gate is a crossing; shut, it is water. Your goats cross canals only on open gates. Enki swaps them every 16 seconds; walk up to a shut one to work it open." },
    { focus: "boat", title: "The me boat", src: "AI assumption (spec)", text: "Bring it every me tablet. Then it sails down the canal to Uruk while you stay near it. Enki's enkum chase it: walk at them to drive them back." }
  ]
};
// AI assumption: Enki swaps the two sets of sluice gates every 16 seconds
const SLUICES = first => [{ type: "shift", name: "Enki's sluices", a: "sluA", b: "sluB", first, every: 16, say: "Enki swaps the sluices: the open gates shut, the shut ones open." }];
window.LEVELS = [
  { name: "The canals of Eridu", difficulty: "Easy", time: 180, enkum: 1, events: SLUICES(16), map: [
      "###################",
      "#@#...F.t.b.#...gw#",
      "#.#g#.#.#.R.#.###.#",
      "#.#X#.#.#.v....ss.#",
      "#.###.#.#.R##.###.#",
      "#.........u....G#g#",
      "#.#.###.#.R####.#.#",
      "#.#..X#.#.u.....#S#",
      "#.#####.#.Rg#.###t#",
      "#..X#PP.#.v.#...#g#",
      "#.###PP.#.R.#.#.#.#",
      "#...X##ss.U..g#t..#",
      "###################"
    ] },
  { name: "The Abzu's sweet waters", difficulty: "Medium", time: 210, enkum: 2, events: SLUICES(16), map: [
      "#######################",
      "#@..F.....#.b.#....S..#",
      "#.###.###.#.R.#.#####g#",
      "#.......#.#.u...#G.wt.#",
      "#.#.###.#.#.R.#.#g#####",
      "#.#.#.......v.#.#...#X#",
      "#.#.#.#.###.R.#.###.#.#",
      "#.....#.#X#.R...#t...S#",
      "#.#.#.#.#t#.RRRvRRRuRR#",
      "#.#.#s#X#...v.......g.#",
      "#.#.#s###.#.R##g#####.#",
      "#.#.#s#PP.#.u.#....X#.#",
      "#s#.#.#PP.#.R.#.#g###g#",
      "#s..#..##g..U.g.#...tw#",
      "#######################"
    ] },
  { name: "The Boat of Heaven", difficulty: "Hard", time: 240, enkum: 3, events: SLUICES(16), map: [
      "###########################",
      "#@#.F...#...t.b...g...g..X#",
      "#.#.###.#.###gR######.#.###",
      "#...#X#.#..s#.u.......#.tg#",
      "#.###.#.#.#s#.R.#.#.#.#.#.#",
      "#.....#...#.#.R.#.#.#G#g#w#",
      "#.#.#######.#.R.#.#.#.###.#",
      "#.#...........v.#.g.#..S..#",
      "#.#.#####.####R.#####.###.#",
      "#............XR...........#",
      "#RRRRvRRRuRRRRRRRRRuRRRvRR#",
      "#X#...........R...........#",
      "#.###.###.#.#.R####.#.#.#t#",
      "#...#.#...#.#.u...#.#.#.#g#",
      "###...#.###.#gR.#.#.#.#.#.#",
      "#.#.#sss#PP.#.v.#.#.#.#g#w#",
      "#.#.#####PP.#.R.#.#g#.#.#.#",
      "#.......t##...U.......#.St#",
      "###########################"
    ] }
];
