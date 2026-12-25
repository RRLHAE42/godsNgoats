// ============================================================
//  DIONYSUS  —  Greek pack, on the shared engine (../ph/engine.js) with Kelly's own art (art/clean/, from her Figma page
//  "Dionysus" in "Gods and Goats – Persephone", Dec 25). Dionysus is "a beautiful they, them" (Kelly), so every line here
//  says they/them. Their panther friend is Kitty (Kelly: "just name him Kitty"), he/him as she said.
//    #  grapevine wall (Kelly's grape wall square)   .  vineyard path   m  mud (slow ground)   v  a vine on its stake
//    I  cracked barrel: the only wall that moves here (Kelly's barrel; the crack is a stand-in to draw)
//    X  her other walls: grape crate, carved grape stone, vine trellis, amphora in straw, crushed-grape vat
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    P  pen, 2 x 2, gate on the right   @  shepherd start   g  goat   G  Dionysus   K  Kitty
//  Kelly's rules (voice, Dec 25, 5:17 to 5:22 PM) are marked "Kelly's rule"; everything else is an AI assumption.
//  AI assumption: each maze is generated from a seed (/home/user/dio/tools/gen.py), the barrels placed by placeI.js, then
//  checked by phcheck.js, kitcheck.js, phsim.js and the push fuzz.
// ============================================================
window.GOD = {
  id: "dionysus", name: "Dionysus", realm: "Dionysus's vineyard terraces", realArt: true,
  blurb: "Dionysus, god of wine, vines and wild celebration, walks their vineyard with their purple panther, Kitty. When they strike their power pose, every vine swells with grapes.",
  rule: "Kelly's rule: goats gorge themselves on purple grapes and end up drunk, then asleep. Kitty picks goats up and plays with them until they're dizzy. Cracked barrels slide, and spill wine.",
  goalText: "Lead them in through its gate, or to a shrine.",
  search: "A test level from a browser game about a shepherd herding fainting goats through the realms of gods. Dionysus's vineyard: Dionysus (they/them) strikes a power pose and the grapevines swell with purple grapes, goats that pass a ripe vine gorge themselves, get drunk and fall asleep, the purple panther Kitty stalks, pounces, carries goats off and plays with them until they're dizzy, and cracked barrels slide and spill slippery wine. Kelly's own art, easy, medium and hard maps.",
  rules: [
    { src: "Kelly's rule", text: "Dionysus is a they/them god. They have a standing pose, a walking pose and a power pose. When they strike the power pose, all the grapes on the vines bulge and grow." },
    { src: "Kelly's rule", text: "Leafy grapevines on stakes stand all over the map. You can walk past them, but if you lead a goat past one with purple grapes on it, the goat eats them. There aren't always grapes: after the power pose the vines slowly swell, wither and die, then grow back to the leafy stage, before the flowers. The flowers don't come back until Dionysus does their thing again. Only purple grapes get eaten." },
    { src: "Kelly's rule", text: "Goats gorge themselves on grapes, then they're drunk, then drunk asleep." },
    { src: "Kelly's rule", text: "Kitty, Dionysus's purple panther, stalks, pounces, picks up goats and playfully moves them around the map, and plays with them like a mouse, leaving them dizzy." },
    { src: "Kelly's rule", text: "Grapevine walls and the other walls don't move. The walls you can move are the cracked barrels. Moving one floods the map a little: where the barrel was turns slippery with wine, but you can still walk through it." },
    { src: "AI assumption", text: "Dionysus strikes their power pose about every 22 seconds (first at 6 seconds) and stands still for 2½ seconds. The vines run flowers (2 s), green grapes (3 s), purple grapes (9 s), withered with flies (4 s), then rest leafy until the next pose." },
    { src: "AI assumption", text: "A goat that eats gorges for 2 seconds (you can't lead it), is drunk for 8 seconds (it still follows, slower, and wobbles off course; drunk goats stay calm), then sleeps for 7 seconds (you can't lead it until it wakes). An eaten vine goes back to leafy." },
    { src: "AI assumption", text: "Kitty prowls; when he sees a goat he stalks it slowly, then pounces from about 2 tiles. The pounce startles goats nearby (they can faint). He carries the goat 5 to 9 tiles away, plays with it for 3 seconds, and leaves it dizzy for 4 seconds (you can't lead it). Then he rests for 6 seconds. Walk straight at Kitty to shoo him off; touch him while he carries a goat and he drops it. He never hurts a goat." },
    { src: "AI assumption", text: "Spilled wine: the tile the barrel leaves and up to 2 path tiles beside it. You go 1.2 times as fast on it, with little grip, so you slide; goats on it get a little nervous. It soaks away after 40 seconds." },
    { src: "AI assumption", text: "Ground: vineyard paths and wine puddles in the shared terrain pack's style, mud as the slow ground. The shrine is Kelly's Persephone shrine, the fence her fence v2, until this level has its own. 6, 8 and 10 goats; 3, 3½ and 4 minutes." }
  ],
  portrait: "art/clean/dionysus.png",
  pushRules: [
    { src: "Kelly's rule", text: "in this level the walls that move are the cracked barrels (every other realm uses the shared push symbol). Walk into one and lean for a moment to slide it one tile; it spills wine where it was." },
    { src: "AI assumption", text: "only you can push them (goats and Kitty treat them as walls), they only slide onto free path, and a push that would shut off a goat, a shrine, the pen or anything the level needs is refused. The crack on the barrel is a stand-in until Kelly draws one." }],
  toDraw: "the crack on the cracked barrel (a stand-in crack sits on Kelly's barrel); this level's scared and fainted goat (the shared goat stands in); a vineyard shrine and fence (Persephone's stand in). The vineyard paths and the wine puddle are AI-made in the terrain pack's style.",
  land: "vineyard", obstLabel: "crate",
  hedgeArt: ["art/clean/grape-wall.png"], pushArt: "art/clean/barrel-cracked.png", shrineArt: "../terrain/art/kit/shrine.png",
  obstArt: ["art/clean/crate.png", "art/clean/stone.png", "art/clean/trellis.png", "art/clean/amphora.png", "art/clean/vat.png"],
  look: { wall: "#4f6a2a", mini: "#c9a074", god: "#8a2a6a", godFill: "#f5e0ee", bg: "#2a1a24" },
  legend: { v: { tile: "floor", vine: true }, K: { tile: "floor", mob: "kitty" } },
  // AI assumption: Dionysus walks their vineyard; power: first pose, how often, how long they hold it
  god: { label: "Dionysus", speed: .55, range: 7, power: { first: 6, every: 22, hold: 2.5 } },
  // AI assumption: how the vines grow after the power pose (seconds per stage); the stages are Kelly's strip
  vines: { flowers: 2, green: 3, purple: 9, withered: 4, reach: .75 },
  // AI assumption: what the grapes do to a goat
  drunk: { eat: 2, tipsy: 8, sleep: 7, pace: .6, wobble: 1.6 },
  wine: { spread: 2, dry: 40, fear: 8 },
  mobs: {
    // AI assumption: Kitty's loop. Speeds in tiles a second; the level can change stalk, carry and sight
    kitty: { role: "hook", label: "Kitty", color: "#b03aa8", prowl: 1.3, stalk: 1.1, carry: 2.0, sight: 6, pounceAt: 1.9, crouch: .45, leap: .5,
      fright: 35, frightR: 1.6, carryMin: 5, carryMax: 9, play: 3, dizzy: 4, rest: 6, shoo: 1.3, retreat: 2.5 }
  },
  penText: "Lead goats in through its gate, or bring them to a shrine. Kelly's rule: the gate faces the right way.", penSrc: "Kelly's rule",
  kitText: "Every maze has the same kit: grapevine walls and Dionysus's crates, stones, trellises, amphorae and vats that never move, cracked barrels that slide when you walk into them, a fence your goats can't cross (you can hop it), mud that slows everyone, and a shrine that sends the goats with you to the pen.",
  kitSrc: "Kelly's walls and her rule that only the barrels move; maze kit (AI assumption)",
  startSay: "Dionysus's vineyard. Keep your goats away from purple grapes, and away from Kitty!",
  intro: [
    { focus: "god", art: "art/clean/dionysus-power.png", title: "Dionysus", src: "Kelly's rule (their poses); AI assumption (timing)", text: "God of wine and vines. They walk their vineyard, and every so often they strike their power pose: then every vine swells with grapes." },
    { focus: "vine", art: "art/clean/goat-eat.png", title: "Purple grapes", src: "Kelly's rule", text: "Vines stand all over the map. When the grapes turn purple, any goat you lead past eats them, gets drunk, then falls asleep. Green grapes and leaves are safe." },
    { focus: "mob:kitty", art: "art/clean/kitty.png", title: "Kitty", src: "Kelly's rule (what he does); AI assumption (how)", text: "Dionysus's purple panther. He stalks, pounces, carries goats off and plays with them until they're dizzy. Walk straight at him to shoo him; touch him to make him drop a goat." },
    { focus: "barrel", art: "art/clean/barrel-cracked.png", title: "Cracked barrels", src: "Kelly's rule", text: "The only walls that move. Walk into one and lean to slide it. Where it was, wine spills: slippery, but you can walk through it." }
  ]
};
window.LEVELS = [
  { name: "The lower terraces", difficulty: "Easy", time: 180, mobs: { kitty: { stalk: 1.10, carry: 2.0, sight: 5 } }, map: [
      "###################",
      "#@........I.....gv#",
      "#.I##.I#I.#.##I.#.#",
      "#...v...S.I.#X..#.#",
      "#.#I###.#.#.###.#K#",
      "#.....m.I.......#m#",
      "#.I##.###.I##gI.Iv#",
      "#.g.I.#X#...G.#X#g#",
      "#.#.#.#.###.I.###.#",
      "###vI.......#.g.v.#",
      "#PP.###I#g#.#I###F#",
      "#PP.......I...v...#",
      "###################"
    ] },
  { name: "The harvest rows", difficulty: "Medium", time: 210, mobs: { kitty: { stalk: 1.26, carry: 2.3, sight: 6 } }, map: [
      "#######################",
      "#@#...................#",
      "#.#vI.#I#.###v#I##I##.#",
      "#.#S#.gm..I...........#",
      "#v#.#.###v#.###.###.#.#",
      "#......X#.#.#X#.#X.gI.#",
      "####Iv###.#g#.I.#####.#",
      "#......vg...#G#.......#",
      "#.I.#####.#.#.###I#.I.#",
      "#.#.g.#..v#.I...F.#.#.#",
      "#.I.#.#.###.#v###.#g#.#",
      "###.#.I..X#m#.......#.#",
      "#PP.#.#.###.#.I##.#.I.#",
      "#PP.#....Sg....v.m#Kg.#",
      "#######################"
    ] },
  { name: "The great revel", difficulty: "Hard", time: 240, mobs: { kitty: { stalk: 1.43, carry: 2.6, sight: 7 } }, map: [
      "###########################",
      "#@I...........gS#......gF.#",
      "#.#.####I####.#.Ig#.#####.#",
      "#.#........X#.#v#.#.......#",
      "#.#v###.#####.#m#.#.###.#.#",
      "#.I.#......v....v.#.#...I.#",
      "#.#.#.###########.#.#.#.#v#",
      "#.....#.....g...#.g...#.#.#",
      "#####.#I#######.I.#.#.#.#.#",
      "#.......v....G..#.#.#.#...#",
      "#.#############g#.#.#.#v#.#",
      "#.#X.......v....#.#.#.I.#.#",
      "#.#######.I##g#I#.#S#.#.#v#",
      "#.I.v.............v.#...#m#",
      "#X#.###############.#.#.#.#",
      "###.#.v....K..g.#X..g.#.#.#",
      "#PP.#.I#####I.#.###.###.I.#",
      "#PP.........g.#........m#X#",
      "###########################"
    ] }
];
