// ============================================================
//  ATHENA  —  Greek pack, on the shared engine (../ph/engine.js) with Kelly's own art (art/clean/, from her Figma page
//  "Athena" in "Gods and Goats – Persephone", Dec 25). Athena is she/her.
//    #  olive hedge (Kelly's olive hedge squares: the bordered one on the outer border, the borderless one inside)
//    .  grove path   m  mud   w  Arachne's web across a lane (slow)
//    X  loom wall (Kelly's loom pack: empty, part woven, owl, Athena, goats, owl at night, and her loom square)
//    Z  Arachne's webbed loom (her frayed, spider-webbed and purple-web frames); webs spill onto the lanes beside them
//    Y  Gorgon statue (STAND-IN until Kelly draws it)
//    W  weaving loom, shut at the start; V  its slot, open at the start: the two swap on the loom beat
//    I  marble block: the only wall you can push here (Kelly's moveable marble block)
//    o  Athena's olive sapling (STAND-IN)   A  the agora: plant the sapling here (STAND-IN)   f  owl feather (STAND-IN)
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    P  pen, 2 x 2, gate on the right   @  shepherd start   g  angora goat   G  Athena
//  Kelly's words are from the Dec 25 call, marked "Kelly's rule"; everything else is an AI assumption (some from her
//  Athena spec page in Figma, itself an AI assumption).
//  AI assumption: each maze is generated from a seed (/home/user/athena/tools/gen.py), the marble blocks placed by placeI.js,
//  then checked by phcheck.js, kitcheck.js, phsim.js and the push fuzz.
// ============================================================
window.GOD = {
  id: "athena", name: "Athena", realm: "Athena's olive grove and weaving halls", realArt: true,
  blurb: "Athena, goddess of wisdom, craft and weaving, keeps her olive grove by night. The maze is hidden in the dark: only her owl can light it all up.",
  rule: "Kelly's rule: the map is hidden, and Athena's power-up launches her owl, whose eyes light up the maze. Your angora goats don't faint, but they have kids that wander away from their mothers, so you collect the kids separately. Marble blocks slide; olive hedges and looms don't.",
  goalText: "First carry Athena's olive sapling to the agora to open the pen, then lead them in through its gate, or to a shrine.",
  search: "A test level from a browser game about a shepherd herding fainting goats through the realms of gods. Athena's olive grove by night: the maze is hidden in the dark around the shepherd, Athena (she/her) launches her owl from her spear and its eyes light up the whole maze for a few seconds, angora goats that never faint bleat and have kids that wander away from their mothers and must be collected separately, a Gorgon statue turns goats to stone for a moment, Arachne's webs slow the lanes, weaving looms shift on a beat and marble blocks slide. Plant the olive sapling in the agora to open the pen. Kelly's own art, easy, medium and hard maps.",
  rules: [
    { src: "Kelly's rule", text: "Athena is she/her. Her power-up launches her owl from her spear; it comes with the owl's taunt. The map is hidden, and the owl's power-up lights it up." },
    { src: "Kelly's rule", text: "Athena's goats don't faint, but they have babies: the kids wander around away from their mother, so you have to collect them separately." },
    { src: "Kelly's rule", text: "There are a bunch of loom walls, a bunch of olive hedges, and a movable wall: here, the marble block." },
    { src: "AI assumption", text: "How the map is hidden: it is night. You see about 4 tiles around you on Easy, 3½ on Medium and 3 on Hard. Places you have been stay as a dim outline (walls, not goats). The mini-map shows only what you have seen." },
    { src: "AI assumption", text: "How the owl lights it up: every 22 seconds on Easy, 26 on Medium and 30 on Hard (first at 8 seconds) Athena strikes her power-up and launches the owl from her spear with a taunt. It flies to you and its eyes beam light down on the maze: for 5, 4 or 3 seconds you see everything, goats too, and the whole map stays remembered. Athena waits for her owl, then walks again." },
    { src: "AI assumption", text: "Owl feathers lie in the maze. Pick one up and a golden trail shows your route for 8 seconds: to the sapling or the agora while the pen is shut, to the pen when you lead goats, otherwise to the nearest lost goat." },
    { src: "AI assumption", text: "The pen opens once you carry Athena's olive sapling to the agora and plant it, from her spec page. The olive tree that grows there calms goats in its shade (2½ tiles)." },
    { src: "AI assumption", text: "Kids: 2, 3 or 4 of your goats are expecting. When one has been near you for a while (10 to 35 seconds) and is calm, she stands, bleats and a kid pops in beside her (Kelly's 5 frames). For 3 seconds the kid trots off away from her and can't be picked up; after that it wanders on its own, keeping about 5 tiles or more from her, until you walk up to it and it follows you like any goat. It never joins its mother. A kid counts like any goat: pen it or bring it to a shrine." },
    { src: "AI assumption", text: "Your adult angora goats still get scared (they freeze, can lose your trail, and show the scared goat) but never faint, and nothing in this level can kill them. Kids scare easily (fear builds 1.6 times as fast) and, as the only fainting goats here, can still faint for a moment." },
    { src: "AI assumption", text: "Arachne's looms (the webbed ones) spill webs onto the lanes beside them, and webs slow everyone to 0.4 speed. Arachne sits at her purple loom and spins one more web every 16 seconds, up to 3, 4 or 5 more." },
    { src: "AI assumption", text: "The weaving looms shift on the loom beat (every 24, 20 or 16 seconds): the shut ones open and the open slots shut, never on top of anyone. Their slots show as a dashed frame on the path." },
    { src: "AI assumption", text: "The Gorgon statue turns to look down another lane every 6, 5 or 4 seconds. A goat in her gaze (up to 6 tiles, until a wall) turns to stone for 3 seconds and drops out of your herd; then it can't be turned again for 4 seconds. You are not affected." },
    { src: "AI assumption", text: "Ground: the grove paths and mud of the shared terrain pack. The shrine is Kelly's Persephone shrine, the fence the v2 fence, until this level has its own. 6, 8 and 10 goats to start; 3, 3½ and 4 minutes." }
  ],
  portrait: "art/clean/athena.png",
  pushRules: [
    { src: "Kelly's rule", text: "in this level the movable wall is the marble block (every other realm but Dionysus's uses the shared push symbol). Walk into one and lean for a moment to slide it one tile." },
    { src: "AI assumption", text: "only you can push them (goats treat them as walls), they only slide onto free path, and a push that would shut off a goat, a shrine, the pen, the sapling, the agora or anything the level needs is refused." }],
  toDraw: "this level's scared angora goat and an angora walk (the shared scared goat and a hop stand in; Kelly's rule: her goats never faint, so no fainted angora goat); a scared and a fainted kid (the shared goats stand in, AI assumption that kids can faint); Arachne; the Gorgon statue; the olive sapling, the agora and the olive tree that grows there; an owl feather; a grove shrine and fence (Persephone's stand in). The grove paths are the shared terrain pack's; the webs on the lanes and the night fog are AI-made.",
  land: "grove", obstLabel: "loom",
  pushArt: "art/clean/marble.png", shrineArt: "../terrain/art/kit/shrine.png",
  look: { wall: "#46632f", mini: "#d9c79a", god: "#d9a43a", godFill: "#f6ecd2", bg: "#0b0f22" },
  legend: {
    Y: { tile: "wall", obst: true }, Z: { tile: "wall", obst: true },
    W: { tile: "wall", group: "loomA" }, V: { tile: "floor", group: "loomB" },
    w: { tile: "web" }, o: { tile: "floor", pickup: "sapling" }, f: { tile: "floor", pickup: "feather" }, A: { tile: "floor" }
  },
  groups: {
    loomA: { closed: "wall", open: "floor" },   // AI assumption: the weaving looms swap on the loom beat
    loomB: { closed: "wall", open: "floor" }
  },
  pickups: {
    sapling: { label: "olive sapling", short: "sapling", color: "#6a9a3a", shape: "tri", size: .24, pop: "sapling!" },
    feather: { label: "owl feather", short: "feather", color: "#e0b050", shape: "diamond", size: .16, pop: "feather!" }
  },
  // AI assumption: Athena walks the agora; her power-up (owl): first, how often, how long the owl lights the maze
  god: { label: "Athena", speed: .5, range: 4 },
  owl: { first: 8, every: 26, reveal: 4, pose: 1.6, fly: 10 },
  fog: { light: 3.3, seen: .7, dark: .95, lit: .16 },
  gorgon: { turn: 5, reach: 6, stone: 3, immune: 4 },
  arachne: { every: 16, more: 4 },
  kids: { mothers: 3, dueMin: 10, dueMax: 35, near: 7, bleat: 2.8, fear: 1.6, wander: .9, stray: 3, stray2: 5 },
  noFaint: 99,   // Kelly's rule: the adult angora goats never faint; AI assumption: their fear stops just short of a faint
  shade: { radius: 2.5, calm: 30 },
  route: { secs: 8 },
  penText: "Lead goats in through its gate, or bring them to a shrine. Kelly's rule: the gate faces the right way. It opens once the olive sapling is planted in the agora (AI assumption).", penSrc: "Kelly's rule; AI assumption (the sapling)",
  penOpenSay: "The olive sapling grows into a tree in the agora. The pen is open! Lead your goats in.",
  kitText: "Every maze has the same kit: olive hedges and Athena's looms that never move, weaving looms that shift on the loom beat, marble blocks that slide when you walk into them, Arachne's webs that slow everyone, a fence your goats can't cross (you can hop it), mud that slows everyone, and a shrine that sends the goats with you to the pen once it is open.",
  kitSrc: "Kelly's hedges, looms and marble block; maze kit and the shifting looms (AI assumption)",
  startSay: "Athena's grove is dark. Find the olive sapling, plant it in the agora, and wait for the owl to light the way.",
  intro: [
    { focus: "god", art: "art/clean/athena.png", title: "Athena", src: "Kelly's rule (her power-up and the owl); AI assumption (timing)", text: "Goddess of wisdom and weaving. The grove is dark: you only see a little way around you. Every so often Athena launches her owl from her spear, and its eyes light up the whole maze for a few seconds." },
    { focus: "agora", title: "The olive sapling", src: "AI assumption, from her spec", text: "The pen stays shut until you carry Athena's olive sapling to the agora, beside her, and plant it. Owl feathers show you the way for a few seconds." },
    { focus: "kid", art: "art/clean/kid.png", title: "Angora kids", src: "Kelly's rule (no fainting; kids wander away and are collected separately); AI assumption (how)", text: "Athena's angora goats never faint. Some are expecting: stay near one and she bleats, and a kid pops in. The kid wanders off away from its mother, so go back and collect it on its own. Kids count too, and they scare easily." },
    { focus: "arachne", title: "Looms and webs", src: "Kelly's looms; AI assumption (shifting looms, webs)", text: "Looms and olive hedges don't move, but the weaving looms shift on the loom beat. Arachne's webs slow everyone, and she keeps spinning more." },
    { focus: "gorgon", title: "The Gorgon statue", src: "AI assumption, from her spec", text: "It turns to look down a lane. A goat in its gaze turns to stone for a moment and drops out of your herd. It can't hurt you." },
    { focus: "marble", art: "art/clean/marble.png", title: "Marble blocks", src: "Kelly's rule", text: "The only walls that move here. Walk into one and lean to slide it." }
  ]
};
window.LEVELS = [
  { name: "The moonlit grove", difficulty: "Easy", time: 180, kids: { mothers: 2 }, fogLight: 3.8, owl: { every: 22, reveal: 5 }, gorgon: { turn: 6 }, arachne: { more: 3 },
    events: [{ type: "shift", name: "loom beat", a: "loomA", b: "loomB", first: 24, every: 24, pop: "Weave!", say: "The loom beat: Athena's weaving looms shift. One shuts, another opens." }], map: [
      "###################",
      "#@..#..........fS.#",
      "#IX.#IXg#.I.X##WX.#",
      "#.#.....I.#...g.V.#",
      "#.#.##I.#.X.#I##I.#",
      "#.m.....#.F...X...#",
      "#g##I.#.X.I##.#gZw#",
      "#.#...#.G.....#.I.#",
      "#f###.#g####X.W.#.#",
      "###...#AX.w...V.#g#",
      "#PP.I.#.#IZXI##.I.#",
      "#PP.#...m.......Yo#",
      "###################"
    ] },
  { name: "The weaving halls", difficulty: "Medium", time: 210, kids: { mothers: 3 }, fogLight: 3.3, owl: { every: 26, reveal: 4 }, gorgon: { turn: 5 }, arachne: { more: 4 },
    events: [{ type: "shift", name: "loom beat", a: "loomA", b: "loomB", first: 20, every: 20, pop: "Weave!", say: "The loom beat: Athena's weaving looms shift. One shuts, another opens." }], map: [
      "#######################",
      "#@#........mSF........#",
      "#.X#I.X##.X#I##.XI###.#",
      "#.........W.....w.Y...#",
      "#.I.######IAX##XZ##.#X#",
      "#.#.#f......G.g.wV..#.#",
      "#.#.X.###.#g#VXW##Ig#m#",
      "#.#.I..wZw#V#.........#",
      "#g#.#####.I.X.I#####X.#",
      "#.........#.W.....g.If#",
      "#.I.#.###g#.###.X####.#",
      "###g#.#..........w....#",
      "#PP.#.###.I##.#IXZX##.#",
      "#PP.#m....g.....Sw...o#",
      "#######################"
    ] },
  { name: "The Acropolis by night", difficulty: "Hard", time: 240, kids: { mothers: 4 }, fogLight: 2.9, owl: { every: 30, reveal: 3 }, gorgon: { turn: 4 }, arachne: { more: 5 },
    events: [{ type: "shift", name: "loom beat", a: "loomA", b: "loomB", first: 16, every: 16, pop: "Weave!", say: "The loom beat: Athena's weaving looms shift. One shuts, another opens." }], map: [
      "###########################",
      "#@............Y.....gF....#",
      "#######X###.#.#.#I#X####I.#",
      "#....V...g..#g#.w...V..mW.#",
      "#.I##X#IX##.X.#wZX##W##.#.#",
      "#.....m.....#.A...S.g...#.#",
      "#.X.##W##X###.##I####IX.#g#",
      "#.#.X...w.f..G#...V.......#",
      "#g#.#g##Z##.##X.#######.#.#",
      "#...#.#.w.g...........#.#.#",
      "#.#.#.I.#.#######g###.X.#.#",
      "#.#g#.#.#......V....#.#...#",
      "#.IwZwX.#.#.##XY##X.#.#.#S#",
      "#.#.#.#.#.#.....W.#.#.#.#.#",
      "#.###.#.#X##X.I.#.#.I.#.#.#",
      "###...........#.#w..X...m.#",
      "#PP.I##f###.#.#.#Z###.###.#",
      "#PP.........I.#f.w......o.#",
      "###########################"
    ] }
];
