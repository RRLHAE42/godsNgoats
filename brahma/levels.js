// ============================================================
//  BRAHMA  —  Hindu pack, placeholder level on the shared engine (../ph/engine.js), plus god.js (the lotus bloom).
//  Three mazes made for Brahma: a lotus pond with a Veda scroll on an islet in each direction.
//    #  hedge (maze kit)   .  sand path   R  pond water (too deep)   P  pen, 2 x 2, gate on the right
//    @  shepherd start   g  goat   G  Brahma on his lotus   V  Veda scroll   H  the hamsa swan
//    1 2 3 4  lotus pads to the north, east, south and west (water until they bloom into a path)
//    i  maya: it looks like a path but it is water   u  Madhu   y  Kaitabha
//
//  Everything here is an AI assumption, grounded in the Puranas (spec, Figma "Hindu" pack): every 20 seconds lotus
//  pads bloom into a new path, north, east, south, then west, from his four faces; curious goats wander onto new
//  paths; some paths are maya, illusion: they look solid but are water; the hamsa swan, who can tell milk from water,
//  shows the real paths for a few seconds; the demons Madhu and Kaitabha, who stole the Vedas in the old stories,
//  fly in and carry the scrolls away; win back all four scrolls to open the pen. Every number is an AI assumption.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   m  mud (slow ground)
//  AI assumption: the counts and where each piece sits (kitcheck.js); stray one-tile walls joined or made rocks,
//  open 2 x 2 plazas closed with a hedge or a rock.
// ============================================================
window.GOD = {
  id: "brahma", name: "Brahma", realm: "Brahma's lotus pond",
  blurb: "Brahma the creator sits on his lotus. His four faces recite the four Vedas, and new paths bloom from them as the level runs.",
  rule: "AI assumption: win back the four Veda scrolls, one in each direction, to open the pen. Madhu and Kaitabha try to carry them off.",
  goalText: "The pen opens once you hold all four Veda scrolls.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Brahma's lotus pond: lotus pads bloom into new paths every 20 seconds, some paths are illusions of water, a swan reveals the real ones, and two demons carry the Veda scrolls away. Collect all four scrolls to open the pen. Placeholder shapes, easy, medium and hard maps.",
  rules: [
    { src: "AI assumption", text: "Every 20 seconds lotus pads bloom into a new path: north, then east, south and west, one for each of Brahma's four faces. Goats nearby wander onto the new path." },
    { src: "AI assumption", text: "Win back the four Veda scrolls, one on an islet in each direction, to open the pen." },
    { src: "AI assumption", text: "Some paths are maya: they look like a path but they are water. Touch the hamsa swan and the real paths show for 6 seconds; it comes back 12 seconds later." },
    { src: "AI assumption", text: "Madhu and Kaitabha fly in every 20 or so seconds and carry a scroll somewhere else. Stand beside a scroll to keep them off it. Goats near them get scared." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: sand paths, the pond as deep water. 6, 8 and 10 goats; about 3, 3½ and 4 minutes." }
  ],
  land: "marsh",
  look: { wall: "#7a6a8a", mini: "#e2cc94", god: "#d04a8a", godFill: "#ffe0f0", bg: "#22304a" },
  legend: {
    V: { tile: "floor", pickup: "veda" }, H: { tile: "floor", pickup: "hamsa" },
    "1": { tile: "river", group: "lotusN" }, "2": { tile: "river", group: "lotusE" }, "3": { tile: "river", group: "lotusS" }, "4": { tile: "river", group: "lotusW" },
    i: { tile: "river", group: "maya" }, u: { tile: "floor", mob: "madhu" }, y: { tile: "floor", mob: "kaitabha" }
  },
  groups: {
    lotusN: { closed: "river", open: "floor", look: "lotus" }, lotusE: { closed: "river", open: "floor", look: "lotus" },
    lotusS: { closed: "river", open: "floor", look: "lotus" }, lotusW: { closed: "river", open: "floor", look: "lotus" },
    maya: { closed: "river", open: "river", look: "maya", never: true }
  },
  bloomOrder: ["lotusN", "lotusE", "lotusS", "lotusW"],
  // AI assumption: he sits still on his lotus; goats near him calm down
  god: { label: "Brahma", speed: 0, aura: { radius: 2, fear: -25 }, mark: "lotus" },
  pickups: {
    veda: { label: "Veda", short: "Veda", plural: "Veda scrolls", effect: "count", color: "#f6e7b0", shape: "square", size: .2, say: "Veda scroll {n} of 4." },
    hamsa: { label: "hamsa", short: "hamsa", effect: "reveal", secs: 6, respawn: 12, color: "#ffffff", shape: "wing", size: .26, say: "The hamsa shows the real paths. Maya paths show as water for a few seconds." }
  },
  mobs: {
    madhu: { role: "carrier", carries: "pickup", pickup: "veda", label: "Madhu", shape: "wing", fill: "#a04a3a", color: "#a04a3a", first: 14, every: 22, speed: 3.2, carry: 2.4, far: 6, guard: 1.3, scare: 0,
      goPop: "Madhu!", goSay: "Madhu is flying at a Veda scroll! Stand beside it to keep him off.", dropSay: "Madhu hid a Veda scroll somewhere else. Look on the mini-map.", guardSay: "You kept Madhu off the scroll." },
    kaitabha: { role: "carrier", carries: "pickup", pickup: "veda", label: "Kaitabha", shape: "wing", fill: "#6a3a8a", color: "#6a3a8a", first: 24, every: 22, speed: 3.2, carry: 2.4, far: 6, guard: 1.3, scare: 0,
      goPop: "Kaitabha!", goSay: "Kaitabha is flying at a Veda scroll! Stand beside it to keep him off.", dropSay: "Kaitabha hid a Veda scroll somewhere else. Look on the mini-map.", guardSay: "You kept Kaitabha off the scroll." }
  },
  clear: { pickups: { veda: 4 }, pickupsWhy: "Win back {n} more {what} to open the pen." },
  penText: "It opens once you hold all four Veda scrolls (AI assumption).", penSrc: "AI assumption",
  penOpenSay: "All four Vedas are back. The pen is open.",
  intro: [
    { focus: "god", title: "Brahma", src: "AI assumption", text: "The creator sits on his lotus at the heart of the pond. Every 20 seconds lotus pads bloom into a new path, north, east, south and west, one for each of his four faces." },
    { focus: "pickup:veda", title: "The four Vedas", src: "AI assumption", text: "A Veda scroll waits on an islet in each direction. Win back all four to open the pen." },
    { focus: "group:maya", title: "Maya", src: "AI assumption", text: "Illusion. Some paths look solid but are water. Touch the hamsa swan and the real paths show for a few seconds." },
    { focus: "mob:madhu", title: "Madhu and Kaitabha", src: "AI assumption", text: "The two demons who stole the Vedas in the old stories. They fly in and carry a scroll somewhere else. Stand beside a scroll to keep them off it." }
  ]
};
window.LEVELS = [
  {
    name: "The first lotus", difficulty: "Easy", time: 180,
    events: [{ type: "hook", name: "bloom", first: 8, every: 20 }],
    map: [
      "###################",
      "#@...I..RVR#.I...g#",
      "#.#I.#.#R1R#.#.X.##",
      "#....H.I........RR#",
      "#S###.##.##.###.2V#",
      "#RR.I.#.X.I.#g#.RR#",
      "#V4...i..G..i.....#",
      "#RR.I.#I#.I##.#.I.#",
      "#...#.u..Xmmy.###.#",
      "#.Ig#F##...I#.#PP.#",
      "#.#...I.R3R.#.#PP.#",
      "#g..I...RVR.g.###g#",
      "###################"
    ]
  },
  {
    name: "The four faces", difficulty: "Medium", time: 210,
    events: [{ type: "hook", name: "bloom", first: 8, every: 20 }],
    mobs: { madhu: { every: 20 }, kaitabha: { every: 20 } },
    map: [
      "#######################",
      "#@...I...#RVR#...#...g#",
      "#.I#.#.#.#R1R#.I.#.I#.#",
      "#.m....I......H#g.....#",
      "###m#I.#.#Ii##.#.##.###",
      "###....#.#.X.I......RR#",
      "#PP.###g.i.X.i.##.X.RR#",
      "#PP...##.I.G.#..#...2V#",
      "####I....##.##.####.RR#",
      "#X...g#####.##I.F.....#",
      "#RR.#.u.......y.#gI##.#",
      "#V4.#.#####.#####.....#",
      "#RR...#...R3RS##..#.#.#",
      "#g..I...I.RVR..g.##S#g#",
      "#######################"
    ]
  },
  {
    name: "The cosmic lotus", difficulty: "Hard", time: 240,
    events: [{ type: "hook", name: "bloom", first: 8, every: 20 }],
    mobs: { madhu: { every: 18, speed: 3.6 }, kaitabha: { every: 18, speed: 3.6 } },
    map: [
      "###########################",
      "#@....#....#RVR#.g..#....g#",
      "#.###.I.##.#R1R#.##.#.XRRR#",
      "#...#.......R1R........22V#",
      "#.#.#g###.I.....#.#####RRR#",
      "#.#.....#.###i###...#.....#",
      "#.###.#...........Ig###.#I#",
      "#.....I.###.###.###...#...#",
      "#RRR.##.#...#.#...#.#.###.#",
      "#V44....i.X..G.XX.i.#.#PP.#",
      "#RRR.#.##.g.#.#...#...#PP.#",
      "#....#.###.##.##.##.#####.#",
      "#g##..u..##H.........y#...#",
      "#.#..###.#S##.#I.##I#.##.I#",
      "#...I.......R3R...mm..#g..#",
      "#.###.#####.R3R.#####F#.#.#",
      "#g#...#S#...RVR...#.#...#g#",
      "#...#.....#.RRR.I...g.I...#",
      "###########################"
    ]
  }
];
