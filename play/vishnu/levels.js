// ============================================================
//  VISHNU  —  Hindu pack, placeholder level on the shared engine (../ph/engine.js), plus god.js (his avatars).
//  Three mazes made for Vishnu: islands on the cosmic ocean, with Shesha's coils as walls.
//    #  hedge (maze kit; it stood in for Shesha's coils)   .  sand path   R  the cosmic ocean (too deep)   P  pen, 2 x 2, gate on the right
//    @  shepherd start   g  goat   G  Vishnu   f  Matsya the fish (lives in the ocean)
//    k  where Kurma the tortoise becomes a bridge   u  sunken land that Varaha raises   v  a wall Vamana's stride opens
//    z  an asura blockade   D  the Sudarshana discus (breaks blockades)   w  Garuda (carries you over water once)
//
//  Everything here is an AI assumption, grounded in the Puranas (spec, Figma "Hindu" pack): every 20 seconds he takes
//  a form that changes the map, in turn: Matsya floods the map and carries stranded goats toward the pen; Kurma becomes
//  a bridge for 12 seconds; Varaha raises the sunken land for good; Vamana's three strides open long lanes for 12
//  seconds. His conch calms every goat. Garuda carries the shepherd over water once, for 8 seconds. The churning of the
//  ocean pushes everyone in a slow spiral, and the pen stays shut while it churns. The discus clears asura blockades.
//  Every number below is an AI assumption.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   q  quicksand (slow ground)
//  AI assumption: the counts and where each piece sits (kitcheck.js); stray one-tile walls joined or made rocks,
//  open 2 x 2 plazas closed with a hedge or a rock.
//  the asura blockades (z) already do the obstacle job and count toward the kit's obstacles.
//  Dec 23: the blockade is now z and Garuda w (the kit took X and F).
// ============================================================
window.GOD = {
  id: "vishnu", name: "Vishnu", realm: "the islands of the cosmic ocean",
  blurb: "Vishnu the preserver rests on the serpent Shesha in the cosmic ocean. Every 20 seconds he takes a new form, and the map changes with it.",
  rule: "AI assumption: pen your goats while the ocean is calm. His avatars flood, bridge, raise and open the islands in turn.",
  goalText: "The pen stays shut while the ocean churns.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Vishnu's cosmic ocean: islands, and every 20 seconds an avatar changes the map: a fish carries goats over a flood, a tortoise becomes a bridge, a boar raises sunken land, and three giant strides open lanes. A conch calms the goats, Garuda carries you over water, a discus breaks blockades, and the churning ocean pushes everyone. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "Every 20 seconds Vishnu takes a form, in turn: Matsya the fish floods the map and carries stranded goats toward the pen; Kurma the tortoise is a bridge for 12 seconds; Varaha the boar raises the sunken land for good; Vamana's three strides open long lanes for 12 seconds." },
    { src: "AI assumption", text: "His conch calls every 30 seconds and calms every goat on the map." },
    { src: "AI assumption", text: "The churning of the ocean: now and then the map stirs in a slow spiral that pushes everyone, and the pen stays shut until it is calm." },
    { src: "AI assumption", text: "Garuda carries the shepherd over water once, for 8 seconds (your goats can't follow). The Sudarshana discus breaks asura blockades you walk up to." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: sand paths on the islands, the ocean as deep water. 6, 8 and 10 goats; about 3, 3½ and 4 minutes." }
  ],
  land: "marsh",
  look: { wall: "#3a6a7a", mini: "#e2cc94", god: "#2a4ad0", godFill: "#dfe6ff", bg: "#12304a" },
  legend: {
    f: { tile: "river", mob: "matsya" }, k: { tile: "river", group: "kurma" }, u: { tile: "river", group: "sunken" }, v: { tile: "wall", group: "stride" },
    z: { tile: "wall", group: "blockade" }, D: { tile: "floor", pickup: "discus" }, w: { tile: "floor", pickup: "garuda" }
  },
  groups: {
    kurma: { closed: "river", open: "bridge", look: "site" }, sunken: { closed: "river", open: "floor", look: "site" },
    stride: { closed: "wall", open: "floor", look: "crack", ghost: true }, blockade: { closed: "wall", open: "floor", look: "block", label: "asura" }
  },
  bridgeLabel: "Kurma",
  avatars: ["Matsya", "Kurma", "Varaha", "Vamana"],
  // AI assumption: he rests on Shesha, walking a little; goats near him calm down
  god: { label: "Vishnu", speed: 0.3, range: 3, aura: { radius: 2, fear: -25 }, mark: "conch" },
  mobs: {
    // AI assumption: Matsya, the fish, only swims out while his flood lasts and carries a stranded goat toward the pen
    matsya: { role: "carrier", helpful: true, when: true, label: "Matsya", shape: "tri", fill: "#e0a030", color: "#e0a030", first: 1, every: 2.5, speed: 3.5, carry: 3, drop: "pen", near: 3.5,
      goPop: "Matsya!", goSay: "Matsya the fish swims to a stranded goat.", dropSay: "Matsya carried a goat over the flood, close to the pen.", dropPop: "splash!" }
  },
  pickups: {
    discus: { label: "Sudarshana", short: "discus", effect: "discus", color: "#f2c230", shape: "hex", size: .22, say: "The Sudarshana discus. Walk up to an asura blockade and it breaks." },
    garuda: { label: "Garuda", short: "Garuda", effect: "fly", secs: 8, color: "#e06030", shape: "wing", size: .26, say: "Garuda carries you over the water for 8 seconds. Your goats can't follow." }
  },
  penText: "It stays shut while the ocean churns (AI assumption).", penSrc: "AI assumption",
  penOpenSay: "The ocean is calm again: the pen is open.",
  intro: [
    { focus: "god", title: "Vishnu", src: "AI assumption", text: "The preserver rests on the serpent Shesha. Every 20 seconds he takes a form: Matsya floods the map and carries stranded goats toward the pen, Kurma is a bridge for a while, Varaha raises the sunken land, and Vamana's strides open long lanes." },
    { focus: "group:kurma", title: "Bridges and sunken land", src: "AI assumption", text: "Kurma's tortoise bridge crosses here for 12 seconds. Varaha raises the sunken land for good." },
    { focus: "pickup:garuda", title: "Garuda and the discus", src: "AI assumption", text: "Garuda carries you over water once. The Sudarshana discus breaks the asura blockades." },
    { focus: "pen", title: "The churning", src: "AI assumption", text: "Now and then the ocean churns: the map stirs in a slow spiral and pushes everyone. The pen stays shut until it is calm. His conch calms every goat." }
  ]
};
const VISHNU_EVENTS = (churn) => [
  { type: "hook", name: "avatar", first: 12, every: 20 },
  { type: "calm", name: "conch", first: 30, every: 30, say: "Vishnu's conch calls. Every goat calms down." },
  { type: "tilt", name: "churning", first: churn, every: churn + 10, dur: 8, spin: .6, force: .6, label: "churning", say: "The ocean churns! Everyone is pushed in a slow spiral, and the pen is shut until it is calm.", endSay: "The ocean is calm again." }
];
window.LEVELS = [
  {
    name: "The milk ocean shore", difficulty: "Easy", time: 180,
    events: VISHNU_EVENTS(40),
    map: [
      "###################",
      "#@.....fR....#...g#",
      "#.####.RR.##.#.##.#",
      "#...#.wRR.S#.z..#.#",
      "###.##.RR###.##.#.#",
      "#g...q.kk...G..v.g#",
      "#.####qRR###.####.#",
      "#.....DRR..#...#..#",
      "#X####FRR.###z##.##",
      "##PP...uu.........#",
      "##PP.#.RR.###.###.#",
      "####g#.RR..g.....g#",
      "###################"
    ]
  },
  {
    name: "Shesha's coils", difficulty: "Medium", time: 210,
    events: VISHNU_EVENTS(36),
    map: [
      "#######################",
      "#@.....fR...#.RR...#Sg#",
      "#.####.RR.#.#.RR.#.##.#",
      "#...#.wRR.#...kk.#....#",
      "###q##.RR.###.RR.###z.#",
      "###.#..kk...G.RR...v.g#",
      "#PP.##.RR.###.RR.####.#",
      "#PP...DRR...#.uu...#..#",
      "######.RR####.RR####z##",
      "#g.....uu.F...RR......#",
      "#.####.RR.#.#.RR.####.#",
      "#......RR.#g#.RR.v.#g.#",
      "#g####.RR...#.kk.#.#X.#",
      "#......RRS#..gRR.#...g#",
      "#######################"
    ]
  },
  {
    name: "The churning of the ocean", difficulty: "Hard", time: 240,
    events: VISHNU_EVENTS(32),
    map: [
      "###########################",
      "#@.....fR.....RR...#.....g#",
      "#.####.RR.###.RR.#.#.###.##",
      "#...#SwRR..q#.kk.#...#..z.#",
      "###.##.RRq#...RR.##.##.##.#",
      "#g.....kk.#G#.RR....v....g#",
      "#.####.RR.#.#.RR#####.###.#",
      "#.....DRR.#.#.uu...#...z..#",
      "######.RR.##..RR####.####.#",
      "#......uu#PP..RR.F........#",
      "#g####.RR#PP..kk.###.####g#",
      "#......RR.###.RR...#...v..#",
      "#.####.RR.....RR#####.###.#",
      "#...#..uu.#.#.RR....z.....#",
      "###.##.RR.#g#.RR.##.##.##.#",
      "#g.....RR.....kk......g...#",
      "#.####.RR.###.RR.###.####.#",
      "#......RR...g.RR..S#.....g#",
      "###########################"
    ]
  }
];
