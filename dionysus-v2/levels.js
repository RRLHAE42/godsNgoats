// ============================================================
//  DIONYSUS  —  version 2 (Dec 28): one long, thin vineyard you walk out through and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Dionysus · Maze, version 2" (A to E, marked READY TO BUILD
//  Dec 28 11:35 AM, with Kelly's 11:57 AM and 12:05 PM picks added) and "Dionysus · Pieces", in the same format as
//  Persephone version 2, on the shared version 2 engine (../v2/engine.js).
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly's Dionysus rules (Dec 25, her words): Dionysus is "a beautiful they, them", with a standing pose, a walking pose and a
//   power pose; "When they make a power pose, all the grapes on the vines need to bulge and grow." The vines "slowly swell. And
//   then wither and die. And then grow back... to the phase before they have flowers." Kitty "stalks. Kitty pounces. Kitty picks
//   up goats and playfully moves them around the map. And Kitty plays with goats like a mouse, leaving them dizzy." Goats "gorge
//   themselves on grapes, which leads to their drunk and drunk asleep" ("No, just purple grapes"). "the walls that you can move
//   are the cracked barrels... that section where the barrel was should be kind of slippery. And have wine through it, but you
//   should still be able to walk through it."
//  Kelly (Dec 28): "Let them move" = the carved stone, amphora, crate and trellis slide too (letter J), like the barrels.
//   "Use my goat" = her black Nigerian Dwarf goat. "you should be able to walk past monsters" = Kitty never blocks you.
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat
//  can reach every shrine and the pen without pushing a wall.
//    #  wall: dolphin wall on the outside edge, grapevine wall inside (both block everyone)
//    .  vineyard path     P  pen, 2 x 2, gate on the right     @  shepherd start     g  goat
//    S  shrine (goats brought here are sent to the pen)        v  a vine on its stake (you walk past it; goats eat purple grapes)
//    m  mud (half speed for everyone)                          F  fence, a vineyard rail (you hop it, goats can't)
//    X  grape column or crushed grape vat (they never move)
//    I  cracked barrel: lean on it and it slides one tile; wine spills where it was
//    J  carved stone, grape crate, amphora in straw or vine trellis: slides the same way, leaves dry ground
//    E  where Dionysus starts       M  where Kitty starts
//  AI assumptions (the design's, not said yes to yet): the maps, goat counts, shrines, the clock, 35 s leafy then 25 s of
//  harvest, Kitty's numbers.
//  leafy, harvest: seconds each half lasts, round and round.  time: the level clock, seconds.
//  kitty: ring (squares; his pounce reach and the ring drawn round him), sight, stalk, carry (tiles a second).
// ============================================================
window.LEVELS = [
  {
    name: "The lower terraces", difficulty: "Easy",
    leafy: 35, harvest: 25, time: 150,
    kitty: { ring: 1.6, sight: 5, stalk: 1.10, carry: 2.0 },
    map: [
      "##############################################",
      "####........#....#.v....g...#.........#..v..g#",
      "#PP.@..#.#I.#.#.##.#I.I##.#####.#.##.I###.##.#",
      "#PP....#v......g.F.....v#....S..#...v...X....#",
      "######X#.##.#.#.###.###.#.#####.##.##.#.###.I#",
      "####.....g..#.E..SmmmJ.....g#.....M...#...g..#",
      "##############################################"
    ]
  },
  {
    name: "The harvest rows", difficulty: "Medium",
    leafy: 35, harvest: 25, time: 180,
    kitty: { ring: 1.6, sight: 6, stalk: 1.26, carry: 2.3 },
    map: [
      "####################################################################",
      "####..g..X..v..#.....E..g..#........g...mmm.v.#.....v....#v..g.....#",
      "#PP.@..I##.##.##.##.##.##.###X###.##..###.###.##.###.###.##.##.I##.#",
      "#PP.....#.....g...v.............S.F...mmm.M...#.S....#...#..J......#",
      "######.####.##.#.#.###.##.I##.##.##.##.#.##.I##.##.####.##.#####.###",
      "####...........#S....#......v..v.......#g........X..g........#g..v.#",
      "####################################################################"
    ]
  },
  {
    name: "The great revel", difficulty: "Hard",
    leafy: 35, harvest: 25, time: 210,
    kitty: { ring: 1.6, sight: 7, stalk: 1.43, carry: 2.6 },
    map: [
      "####################################################################################",
      "####........g..#mmm#X..#.....g..v.....#.....#.....g#......#........v#.g..X.#...#.g.#",
      "#PP.@..###.###.#.#####.#.###.####.#.####.##.#.###.###.###.##J##.###.##.###.##.####.#",
      "#PP............#.S.....#v......S..#..v.....g#..S...X....v.F...S.#...#..v.......#...#",
      "######.##.####.##.I#.###.####.##.##J###.##.##.##.I###.##.##.##.###.##.##.#I#.#####.#",
      "####....#.v....g...#..v....E..#..g....F.....v.......M....g...v........mmm..#.v....g#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers"): clock 2:30, 3:00, 3:30; 6, 8 and 10 goats; 2, 3 and 4 shrines; walls you can
//  push 6, 5, 5 (of those, cracked barrels 5, 4, 3); vines 5, 8, 11; leafy 35 s then harvest 25 s; inside the harvest:
//  flowers 2 s, green 3, purple 14, withered 6; Kitty's ring 1.6 squares; Kitty sees goats from 5, 6, 7 tiles, stalks at
//  1.1, 1.26, 1.43 and carries at 2.0, 2.3, 2.6 tiles a second (version 1's numbers); wine dries after 40 s.
//  Note: Easy's map as drawn has 5 cracked barrels and 1 J, and Medium 4 and 1, Hard 3 and 2, which match the table.
//  The rest are AI assumptions kept from version 1 (god.js, DIO): a goat eats for 2 s, is drunk 8 s, asleep 7 s; Kitty carries
//  a goat 5 to 9 tiles, plays 3 s, it stays dizzy 4 s, he rests 6 s.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  Kelly (Dec 28): "Use my goat" = her black Nigerian Dwarf goat. AI assumption (the design's): they smell grapes.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Nigerian Dwarf goats" },
  food: { name: "grapes", icon: "grapes" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top wall row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Dionysus: "Big and generous, every word a toast. A low cello note on each."
//   - Kitty: "A purr, then all at once."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions: every line except Kelly's premise, the paces and the sounds, and when each line shows (the "when" notes).
//  Faces: [Kelly's drawing, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = a long beat after the first word.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    dionysus: { row: "top", bg: "#f3dcf0", line: "#7a2a6e", faceBg: "#f3dcf0", pace: { word: 0.3, gap: 0.7 }, sound: "cello",
      faces: { plain: ["art/clean/dionysus.png", 0.28, 0.0, 0.46, 0.3], power: ["art/clean/dionysus-power.png", 0.3, 0.0, 0.42, 0.28] } },
    kitty: { row: "top", bg: "#ead2f2", line: "#7b1f86", faceBg: "#ead2f2", pace: { word: 0.08, think: 0.75, gap: 0.4 }, sound: "purr",
      faces: { grin: ["art/clean/kitty.png", 0.5, 0.0, 0.5, 0.5] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goat/goat-stand.png", 0.52, 0.06, 0.48, 0.46], full: ["art/goat/goat-drunk.png", 0.5, 0.06, 0.5, 0.46] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... GRAPES?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Nigerian Dwarf goats.", "Nobody eats just one grape."], when: "the gate loses; one faints at the bang" },
    hello: { who: "dionysus", face: "plain", text: ["Guests! Wonderful.", "Eat, eat."], when: "the view runs ahead and meets Dionysus" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "dionysus", face: "plain", text: ["Darling, what's the rush?"], when: "the first time you run" },
    shrine: { who: "goat", face: "blank", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    barrel: { who: "dionysus", face: "plain", text: ["That was a good year."], when: "the first barrel you push" },
    kitty: { who: "kitty", face: "grin", text: ["Mrrrow? Toy. TOY!"], when: "THE ONE STOP: the first time you meet Kitty (the game waits)" },
    rule: { who: "storyteller", text: ["Kitty carries goats off to play.", "Walk right at him to shoo him."], when: "right after, in the same stop" },
    grapes: { who: "dionysus", face: "power", text: ["And now... THE GRAPES!"], when: "harvest comes for the first time (the view slides to them)" },
    harvest: { who: "storyteller", text: ["Harvest! Keep goats off purple grapes."], when: "harvest is everywhere, right after" },
    full: { who: "goat", face: "full", text: ["I am SO full."], when: "near the far end, with a goat following you" },
    gone: { who: "dionysus", face: "plain", text: ["All gone.", "There is always next time."], when: "the first time harvest ends" },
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
