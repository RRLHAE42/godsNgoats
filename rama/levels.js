// ============================================================
//  RAMA  —  Hindu pack, placeholder level on the shared engine (../ph/engine.js).
//  Three mazes made for Rama: the magical Dandaka forest, a river, and Lanka on the far bank.
//    #  hedge (maze kit)   .  forest floor   ,  grassland   R  river (too deep to cross)   P  pen, 2 x 2, gate on the right
//    @  shepherd start   g  goat   G  Rama   M  the monkey (a vanara) who joins you   t  mysterious tree
//    n  a stone with Rama's name on it   b  where the stones float (river until a stone is placed)
//    V  Ravana   r  forest creature   D  the golden deer
//
//  Kelly's rule (Dec 23, her words): "think about going through magical forests and trees, and the only way you can
//  clear is having a monkey on your side to fight or deal with the mysterious trees or characters. And you have to
//  cross a river by floating the rocks. With the name of Rama, so you need to kick Ravana's butt to clear the level,
//  which is very powerful."
//    -> the monkey ally clears the mysterious trees and drives off the forest creatures; stones marked with Rama's
//       name float to bridge the river; Ravana is a boss you can only beat with the monkey beside you, and the pen
//       opens only once he is beaten.
//  AI assumption (spec, Figma "Hindu" pack): the golden deer (Maricha) that lures goats away; that the trees grab
//  goats that come near; that Rama's bow keeps forest creatures back near him; that Ravana yields rather than dies.
//  Every number below is an AI assumption.
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//    #  hedge (Kelly's hedge art, toned to the land: AI assumption)   X  obstacle: a PLACEHOLDER labeled rock
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen;
//       AI assumption: while the pen still waits for its clear rule, the shrine only calms them)   m  mud (slow ground)
//  AI assumption: the counts and where each piece sits (kitcheck.js); stray one-tile walls joined or made rocks,
//  open 2 x 2 plazas closed with a hedge or a rock.
//  the mysterious trees (t) already do the obstacle job and count toward the kit's obstacles.
//  Dec 23: the stones with Rama's name are now n (the kit took S).
// ============================================================
window.GOD = {
  id: "rama", name: "Rama", realm: "the Dandaka forest, the river and Lanka beyond it",
  blurb: "Rama, the seventh avatar of Vishnu, walks the Dandaka forest. Mysterious trees grab at your goats, a river stands before Lanka, and Ravana waits on the far bank.",
  rule: "Kelly's rule: win a monkey to your side to deal with the trees, float the stones with Rama's name to cross the river, then beat Ravana.",
  goalText: "The pen opens once Ravana is beaten.",
  search: "A placeholder test level from a browser game about a shepherd herding fainting goats through the realms of gods. Rama's forest: mysterious trees grab goats, a monkey ally clears them, stones marked with Rama's name float to bridge a river, a golden deer lures goats away, and Ravana must be beaten to open the pen. Placeholder shapes, easy, medium and hard maps.",
  kelly: '"think about going through magical forests and trees, and the only way you can clear is having a monkey on your side to fight or deal with the mysterious trees or characters. And you have to cross a river by floating the rocks. With the name of Rama, so you need to kick Ravana\'s butt to clear the level, which is very powerful."',
  rules: [
    { src: "Kelly's rule", text: "Magical forests with mysterious trees. You need a monkey on your side to deal with the trees and the creatures: find the vanara and touch him to win him over." },
    { src: "Kelly's rule", text: "Cross the river by floating the rocks with Rama's name: carry a stone to the river's marked edge and it floats into place." },
    { src: "Kelly's rule", text: "\"Kick Ravana's butt to clear the level\": the pen opens only once Ravana is beaten, and he is too powerful to face without your monkey." },
    { src: "AI assumption", text: "The monkey clears a tree he stands beside in 1½ seconds and drives off creatures near him. Trees grab goats that come close (they freeze for a moment). Ravana takes 3, 4 or 5 hits, backs off after each, and yields at the end; goats inside his ring are taken." },
    { src: "AI assumption", text: "The golden deer (Maricha in disguise) lures goats near it away for 6 seconds, then they scatter; touch it to get them back. Forest creatures take goats in their ring and keep back from Rama's bow." },
    { src: "AI assumption", text: "Ground from the shared terrain pack: forest floor and grassland, the river as deep water. 6, 8 and 10 goats; about 3, 3½ and 4 minutes." }
  ],
  land: "deep-forest", alt: "grassland", altKind: "grassland",
  look: { wall: "#3f5a34", mini: "#8a7a5a", altMini: "#9fc26a", god: "#2a6ad0", godFill: "#d8e6ff", bg: "#1f2c1a" },
  legend: {
    M: { tile: "floor", ally: true }, t: { tile: "wall", group: "tree" }, n: { tile: "floor", pickup: "stone" }, b: { tile: "river", group: "site" },
    V: { tile: "floor", mob: "ravana" }, r: { tile: "floor", mob: "creature" }, D: { tile: "floor", mob: "deer" }
  },
  groups: {
    // Kelly's rule: mysterious trees. AI assumption: they grab goats that come within 1.1 tiles
    tree: { closed: "wall", open: "floor", look: "tree", color: "#2f5a22", near: { range: 1.1, stun: 1.2, fear: 15, when: "closed", pop: "grabbed!", say: "A mysterious tree grabbed a goat! Your monkey can deal with the trees." } },
    // Kelly's rule: float the rocks to cross the river
    site: { closed: "river", open: "bridge", look: "site" }
  },
  bridgeLabel: "Rama", bridgePop: "it floats!", bridgeSay: "The stone with Rama's name floats into place.",
  // AI assumption: Rama walks near the start; his bow keeps forest creatures back within 3 tiles
  god: { label: "Rama", speed: 0.4, range: 4, repel: 3, mark: "bow" },
  // Kelly's rule: a monkey on your side. AI assumption: he clears trees and shoos creatures within reach
  ally: { label: "vanara", waitLabel: "join me", fill: "#b07a3a", color: "#b07a3a", needsWin: true, shoo: 2.2, clears: ["tree"], clearTime: 1.5, reach: 1.7, fight: 2.6,
    winPop: "A friend!", winSay: "A vanara of the monkey army is on your side. He deals with the mysterious trees and the creatures.", clearPop: "tree cleared!", shooSay: "hoo!", fightSay: "hoo-hoo!" },
  pickups: { stone: { label: "Rama stone", short: "Rama", plural: "stones", effect: "stone", color: "#cfc4ae", shape: "square", size: .2, say: "A stone with Rama's name. Take it to the river's marked edge." } },
  mobs: {
    // Kelly's rule: "kick Ravana's butt to clear the level, which is very powerful". A boss; needs the monkey beside you
    ravana: { role: "boss", label: "Ravana", shape: "hex", fill: "#c8902a", color: "#c8902a", size: .46, hp: 3, needAlly: true, speed: 1.1, sight: 4, post: 4, strike: 0.85, scare: 2, fright: 15, shoo: 0,
      allyFear: false, hitCool: 1.2, aloneSay: "Ravana is too powerful to face alone. Bring your monkey with you.", hitSay: "Hit!", hitMsg: "You and your monkey struck Ravana! {n} more.", downSay: "Ravana yields! The pen is open.", eatSay: "was carried off by Ravana" },
    creature: { role: "chaser", demon: true, allyFear: true, label: "creature", shape: "diamond", fill: "#5a3a6a", color: "#5a3a6a", speed: 1.2, sight: 4, post: 4, strike: 0.9, scare: 1.8, fright: 18, shoo: 1.1, rest: 7, eatSay: "was taken by a forest creature" },
    deer: { role: "lurer", label: "golden deer", shape: "tri", fill: "#f2c230", color: "#f2c230", speed: 1.2, sight: 5, lure: 1.8, hold: 6, max: 2, cool: 6, shoo: 0,
      lureSay: "The golden deer is luring a goat away! Touch the deer to get it back.", lurePop: "✦" }
  },
  clear: { boss: "Kelly's rule: you need to beat Ravana to clear the level. Win your monkey, float the stones across the river, and face him together." },
  penText: "It opens once Ravana is beaten (Kelly's rule).", penSrc: "Kelly's rule",
  penOpenSay: "Ravana yields. The pen is open: bring your goats home.",
  intro: [
    { focus: "god", title: "Rama", src: "AI assumption", text: "Rama walks the forest near where you start. Forest creatures keep back from his bow." },
    { focus: "ally", title: "A monkey on your side", src: "Kelly's rule", text: "Find the vanara and touch him to win him over. He deals with the mysterious trees and the creatures. You can't beat Ravana without him." },
    { focus: "group:tree", title: "Mysterious trees", src: "Kelly's rule (the grabbing is an AI assumption)", text: "Some trees block the way and grab goats that come near. Stand beside one with your monkey and he clears it." },
    { focus: "pickup:stone", title: "Stones with Rama's name", src: "Kelly's rule", text: "Carry these to the marked edge of the river. Each one floats and becomes a bridge stone." },
    { focus: "mob:ravana", title: "Ravana", src: "Kelly's rule: beat Ravana to clear", text: "The ten-headed king of Lanka, a great scholar and very powerful. Walk into him with your monkey beside you to strike. Keep your goats out of his ring." },
    { focus: "mob:deer", title: "The golden deer", src: "AI assumption", text: "Maricha in disguise. It lures goats away for a few seconds, then they scatter. Touch it to get them back." }
  ]
};
window.LEVELS = [
  {
    name: "Dandaka forest", difficulty: "Easy", time: 180,
    mobs: { ravana: { hp: 3, speed: 1.0 } },
    map: [
      "###################",
      "#@...#...t..RR...g#",
      "#.#I.I.I.##.RR.I#.#",
      "#..M..G#n.I.RR....#",
      "##.I##I#.I#.RR.I#.#",
      "#g...t.F.m.tRR..V.#",
      "#.I.##.I##t.bb.#.##",
      "#.#.#n..#.#tRR.#IS#",
      "#...I.###.#gRR.#g.#",
      "#I#.#.#PP.I.RR.##.#",
      "#r..D.#PP...RR.##.#",
      "#g##.####.g#RR..r.#",
      "###################"
    ]
  },
  {
    name: "The river of floating stones", difficulty: "Medium", time: 210,
    mobs: { ravana: { hp: 4 } },
    map: [
      "#######################",
      "#@.G.I......t..RR..g..#",
      "#.##.#.##I#.#I#RR.###.#",
      "#..#.g.##.#.#..RR.#...#",
      "##SI.#.#.M#.##.RR.#.#.#",
      "#g##.#...#mg..tRR...I.#",
      "#..t.###.#m##tXRR.###.#",
      "#.##...#.n.It..bb..V..#",
      "#....I.#.###F#.RR.I##.#",
      "#.##.#...#PP.#.RR...#.#",
      "#.D#.###g#PP.t.RR.#.#.#",
      "#.I#...#.###.ItRR.I..g#",
      "#r.###.##nI..#.RR.##.I#",
      "#g#S..,,,,,#g.nRR..r..#",
      "#######################"
    ]
  },
  {
    name: "The shore of Lanka", difficulty: "Hard", time: 240,
    mobs: { ravana: { hp: 5, speed: 1.2 }, creature: { speed: 1.35 } },
    map: [
      "###########################",
      "#@..#.......t.....#.....g.#",
      "#.I.#.#####.#.###.#.###.I.#",
      "#.#...#.Gg#.#...#...#...#.#",
      "#.#####.I.#.##I.###I#.#####",
      "#...M...#.#...t..mm...#PP.#",
      "###.#####.###.#.#####F#PP.#",
      "#g#...#...#.g.#.#.g.#.###.#",
      "#.###.#.I.#.###.#.#.#...n.#",
      "#..g..#.#...#n..t.#...#.#.#",
      "#.#.#I#.#####t##I##.I##.#.#",
      "#S#..n.....Dt.t...##g.r...#",
      "#RRRRRRRRRRRRbRRRRRRRRRRRR#",
      "#RRRRRRRRRRRRbRRRRRRRRRRRR#",
      "#.....#.....t.........#...#",
      "#.###.#.##I.#.#######.#.#.#",
      "#.Ig#...#r..#...V.#.#...#g#",
      "#g....#...#...##.I..t.##S.#",
      "###########################"
    ]
  }
];
