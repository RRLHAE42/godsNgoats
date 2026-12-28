// ============================================================
//  ATHENA  —  version 2 (Dec 28): one long, thin olive grove by night that you walk down and back. Three maps: easy,
//  medium and hard. Athena is she/her.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Athena · Maze, version 2" (A to E, marked READY TO BUILD
//  Dec 28 11:35 AM) and "Athena · Pieces", in the same format as Persephone version 2 and Hades version 2.
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly's Athena rules (Dec 25, her words): "there's a baby that walks around. Like you can make baby goats walk around";
//   "a bunch of loom walls... olive hedges... a movable wall... Athena's power up, which coincides with the taunt with the
//   owls"; "I'll let you hide the map... obscure it however you need."; "Her goats don't faint, but they have babies, and then
//   the babies wander around away from their mother, so you have to collect them separately."
//  Kelly (Dec 28): "Use the new walls and columns throughout." and "you should be able to walk past monsters... I should be
//   able to walk past her, but the goats can't."
//  The maps are the design's, square for square ("The maps, square by square"; AI assumption in that design). The design
//  checked that you and every goat can reach every shrine and the pen whichever way the looms stand, without pushing a block;
//  this build checked it again.
//  One row of letters per maze row.
//    #  Greek key wall on the outside edge, olive hedge inside (Kelly's art)
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  angora goat
//    S  shrine (goats brought here are sent to the pen; works from the start)
//    X  looms, owl columns, lady columns (Kelly's; they take turns by the design's formula); they block everyone
//    Z  webbed loom (Arachne's; webs spill out beside it); blocks everyone
//    W  weaving loom, shut at the start      V  its other slot, open at the start: the two swap when owl light comes and
//       swap back when it goes, never onto anyone
//    w  Arachne's web: everyone at 0.4 speed      m  mud: everyone at half speed
//    Y  Gorgon statue: blocks; a goat in her gaze is stone for 3 seconds and drops out of your herd; you are safe
//    o  Athena's olive sapling: walk over it to carry it      A  the agora: plant the sapling here and the pen opens
//    f  owl feather: a golden trail to where you need to go, for 8 seconds
//    I  marble block: lean on it and it slides one tile      F  low wall (dry stone): you hop it, goats can't
//    E  where Athena starts (she walks a few squares round it)      M  where Arachne sits
//  numbers (design page E, "The numbers"; AI assumptions): time (2:30, 3:00, 3:30); light (how far you see, squares: 3.8,
//   3.3, 2.9); gorgon.turn (seconds between turns: 6, 5, 4); webs.more (extra webs Arachne spins at most: 3, 4, 5);
//   kids.mothers (goats expecting: 2, 3, 4). dark 35 s and owl 15 s on every map.
// ============================================================
window.LEVELS = [
  {
    name: "The moonlit grove", difficulty: "Easy",
    dark: 35, owl: 15, time: 150, light: 3.8,
    gorgon: { turn: 6 }, webs: { more: 3 }, kids: { mothers: 2 },
    map: [
      "##############################################",
      "####...#.....g#..w...#o..X......g.#...#..g...#",
      "#PP.@.X##.I#.##I.###.#.#.##.I##.####.##X###.W#",
      "#PP....#.g...mmm..E..#..g.....Y.......#...V..#",
      "######.#.###.##W#.##.#..###F.##Z.I##.I#.####.#",
      "####......A...S..V.....f..#..S....#M....g...w#",
      "##############################################"
    ]
  },
  {
    name: "The weaving halls", difficulty: "Medium",
    dark: 35, owl: 15, time: 180, light: 3.3,
    gorgon: { turn: 5 }, webs: { more: 4 }, kids: { mothers: 3 },
    map: [
      "####################################################################",
      "####...#......g..#....F..V.#....g..o.#.mmm.g...#...g....mmm.#..g...#",
      "#PP.@..###.#I.##.#W..##.##.#.###.#.####..##.##.#I.##.###.#I.#.###.Z#",
      "#PP......g.#...X.#.....E......X......w....#.M..Y...#....V...#X.....#",
      "######.#.####.##.#Z..##.I#.#.##.##.###.##.#.##.##.###.###..W##.##.##",
      "####...#.....f...S...A#..w...g...#S..#.......X..S...w..#.f.....g..w#",
      "####################################################################"
    ]
  },
  {
    name: "The Acropolis by night", difficulty: "Hard",
    dark: 35, owl: 15, time: 210, light: 2.9,
    gorgon: { turn: 4 }, webs: { more: 5 }, kids: { mothers: 4 },
    map: [
      "####################################################################################",
      "####...#...#...g..#........V#.E....g...g....#.w.#...#g....#...X..Y..g..#.........g.#",
      "#PP.@..###.##.##.###.##W.##.#.###.##.##.##X##.###.###.###.###.##.##.##.#..##I.##.###",
      "#PP......g....f.....X.#..A.....S......Y.....o...#.Smmm..M...g..mmmS...V#........X..#",
      "######.##.##.##.##I##.#.Z##X#.###.###.##.##.##I.#W#.###..##.##.####.##.##..Z#.W###.#",
      "####.......#.....S..........#g..F.w.........#V......#......w...f.F.w.....g..#.....w#",
      "####################################################################################"
    ]
  }
];
// Shared numbers (design page E; AI assumptions unless marked):
//  gorgon: reach 6 squares (until a wall), stone 3 s, then 4 s before she can turn that goat again ("IN THE GAME NOW").
//  webs: one more every 16 s ("IN THE GAME NOW"), beside a webbed loom or a web, on a lane.
//  kids: a calm expecting goat that has been near you (within 7 squares) for 10 to 35 s has her kid ("IN THE GAME NOW");
//   for 3 s the kid trots off away from her and can't be picked up, then it wanders, keeping 5 squares or more from her,
//   until you walk up to it. Kids scare 1.6 times as fast and can faint.
//  feather: a golden trail for 8 s ("IN THE GAME NOW").  shade: the olive tree calms goats within 2.5 squares.
//  arachne: the one stop from 1.6 squares (design). AI assumption of this build: a goat that brushes past her (within 0.6
//   squares) is caught in her silk for 2.5 s and drops out of your herd, then can't be caught again for 6 s.
//  athena: walks 3 squares round where she starts, at 0.5 squares a second. The owl scene takes 3 s.
window.ATHENA = {
  gorgon: { reach: 6, stone: 3, immune: 4 },
  webs: { every: 16 },
  kids: { dueMin: 10, dueMax: 35, near: 7, bleat: 2.8, fear: 1.6, wander: 0.9, stray: 3, stray2: 5 },
  feather: { secs: 8 }, shade: { radius: 2.5, calm: 30 },
  arachne: { meet: 1.6, catch: 0.6, hold: 2.5, immune: 6 },
  athena: { range: 3, speed: 0.5 }, scene: 3.0, balk: 1.5
};

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  Kelly's breed: Angora (her file name angora-goat). AI assumption (the design's): what they smell is olives.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Angora goats" },
  food: { name: "a bowl of olives", icon: "olives" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices (AI assumption: the sounds, the
//  paces and the lines):
//   - Athena: "Short and exact. One clean bell on each word."
//   - Arachne: "Dry, with a tiny thread pluck on each word."
//   - The goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - The storyteller: "Even and plain, with no sound and no face."
//  Faces are cut from Kelly's drawings while drawing: [picture, left, top, width, height] as parts of the picture.
//  Arachne is still to draw: her face is the design's sketch.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    athena: { row: "top", bg: "#ddefc4", line: "#3e7a32", faceBg: "#ddefc4", pace: { word: 0.17, gap: 0.5 }, sound: "bell",
      faces: { plain: ["art/clean/athena.png", 0.22, 0.03, 0.56, 0.3] } },
    arachne: { row: "top", bg: "#fbd5e3", line: "#961e46", faceBg: "#fbd5e3", pace: { word: 0.24, gap: 0.6 }, sound: "thread",
      faces: { sketch: ["art/standin/arachne.png", 0.18, 0.12, 0.64, 0.64] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/angora-stand.png", 0.5, 0.06, 0.5, 0.46], startled: ["art/goat/bleat-1.png", 0.48, 0.04, 0.34, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... OLIVES?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Angoras. They don't faint.", "They have babies instead."], when: "the gate loses" },
    hello: { who: "athena", face: "plain", text: ["Lost something?", "Give my owl a moment."], when: "the view runs ahead and meets Athena" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "athena", face: "plain", text: ["Wisdom walks."], when: "the first time you run" },
    shrine: { who: "goat", face: "startled", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    plant: { who: "athena", face: "plain", text: ["Good. Now it has roots."], when: "you plant the sapling" },
    web: { who: "arachne", face: "sketch", text: ["Mind the web. I just finished it."], when: "THE ONE STOP: the first time you meet Arachne (the game waits)" },
    rule: { who: "storyteller", text: ["Webs are slow. She spins more.", "Wait for the owl to see them."], when: "right after, in the same stop" },
    owl: { who: "athena", face: "plain", text: ["Owl! Show them."], when: "owl light comes for the first time (the view slides to her)" },
    owllight: { who: "storyteller", text: ["Owl light! Look, everywhere, quick."], when: "owl light is everywhere" },
    nose: { who: "goat", face: "blank", text: ["I can see my nose."], when: "near the far end" },
    remember: { who: "athena", face: "plain", text: ["You saw it.", "Now remember it."], when: "the first time owl light ends" },
    home: { who: "goat", face: "blank", text: ["Home! What's for dinner?"], when: "the first goat you walk into the pen" },
    end: { who: "storyteller", text: ["Goats are still dumb.", "But they're home."], when: "the end card, when every goat is home" }
  }
};

// ============================================================
//  HOOKS FOR THE iPHONE TV APP (the same as Persephone version 2; the engine is ../v2/engine.js):
//   window.GNG.setStick(dx, dy)   push the thumb stick: dx, dy from -1 to 1 along the maze's across and down. How far it is
//                                 pushed is the speed: up to about 0.9 walks, 0.9 or more runs. Keeps steering until the next call.
//   window.GNG.releaseStick()     let go: the shepherd stops.
//   window.GNG.showStick(false)   hide the on-screen stick; showStick(true) brings it back.
//   window.GNG.tap()              the same as a tap on the screen: skips the opening, finishes a line, or ends the one stop.
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  From a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }.
//  URL: ?stick=off  starts with the on-screen stick hidden.
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) works as in Persephone version 2.
// ============================================================
