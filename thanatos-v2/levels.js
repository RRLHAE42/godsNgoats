// ============================================================
//  THANATOS  —  version 2 (Dec 28): one long, thin quiet meadow you walk down and back. Three maps: easy, medium and hard.
//  Built from Figma "Greece" (cXOJouxRoPcuPFOIMucESh), pages "Thanatos · Maze, version 2" (A to E, badge "CURRENT, version 2.
//  Same format as Persephone.") and "Thanatos · Pieces" (status: not built yet), in the same format as Persephone version 2.
//  Thanatos is he/him (the design: "He walks to the nearest fainted goat with his list"). God of gentle, peaceful death, twin of
//  Hypnos (sleep); the trickster Sisyphus once trapped him in a sack (the design's "Worth knowing", from the myth).
//  Kelly (Dec 28, by voice): "Can you take the whole pack you built for Greece and build it out in the PWA we've been talking
//   about so that we can do the new TV controls and all that?"
//  Kelly has given no rules of her own for Thanatos. Everything Thanatos's own here is the design's (AI assumptions she hasn't
//  reviewed): the maze, bedtime on the clock, Thanatos tucking in fainted goats, Sisyphus's boulder and sack, the numbers and
//  every line but her premise. The design keeps him kind on purpose: he never takes a goat for good, so nothing dies here.
//  Kelly (Dec 28): "you should be able to walk past monsters... I should be able to walk past her, but the goats can't."
//  The maps are the design's, square for square ("The maps, square by square"). The design checked that you and every goat
//  can reach every shrine and the pen without pushing a wall.
//  One row of letters per maze row.
//    #  wall: Kelly's White lily wall on the outside edge, her Red berry hedge inside (both block everyone)
//    .  path      P  pen, 2 x 2, gate on the right      @  shepherd start      g  goat (the design's Bagot goat)
//    S  shrine (the night light): sends goats to the pen, going out or coming back
//    s  Sisyphus's sack: walk over it to borrow it and pop Thanatos in; no goat faints for 10 seconds
//    m  mud (half speed for everyone)      X  boulder, small lamp or white lily column (they take turns; they block everyone)
//    I  round stone, folded blankets or flat stone (they take turns): lean on it and it slides one tile
//    F  grey rope (you hop it, goats can't)
//    E  where Thanatos starts (he walks to the nearest fainted goat; you walk straight through him)
//    M  the top of Sisyphus's boulder's lane (it rolls down the same lane each time; goats in its ring faint as it passes)
//  time: the level clock, seconds.   evening, bedtime: seconds each half lasts.
//  boulder: every (seconds between rolls).   thanatos: speed (squares a second, in the evening).
// ============================================================
window.LEVELS = [
  {
    name: "The quiet meadow", difficulty: "Easy",
    evening: 35, bedtime: 20, time: 150, boulder: { every: 20 }, thanatos: { speed: 0.8 },
    map: [
      "##############################################",
      "####...#....g.#...#mmm..s...g.....#...#....g.#",
      "#PP.@..##.##.##.#####.#I.##.##.##.###.##I.##.#",
      "#PP....#.....S........#...X.......#M.........#",
      "######.#.I##I.##.####.##..###.#I.##.#####.##.#",
      "####.......X..#g..E......g..F.S.......#.g...X#",
      "##############################################"
    ]
  },
  {
    name: "The long meadow", difficulty: "Medium",
    evening: 35, bedtime: 20, time: 180, boulder: { every: 18 }, thanatos: { speed: 1.0 },
    map: [
      "####################################################################",
      "####.......#....g.......#g..#...g....#.g....#.mmm....#....#mmm.g...#",
      "#PP.@..#I.###.###.##.##.###.##I.#.##.##.I##.#.####..##.##.##..##.###",
      "#PP....#...#...#.S.....E....F.....X..#.........X..S..#............X#",
      "######.#.###.###.###.##.#.###.#####..##.##.##.#####..#.##.#.#I.##.##",
      "####......g..X.....#...........S#.......s..M#...#....g....#....#.g.#",
      "####################################################################"
    ]
  },
  {
    name: "The hill that never ends", difficulty: "Hard",
    evening: 35, bedtime: 20, time: 210, boulder: { every: 15 }, thanatos: { speed: 1.2 },
    map: [
      "####################################################################################",
      "####....#......g...#....s......F...gmmm......#...#......#.....#....g........#.mmm.g#",
      "#PP.@..####.#.##.#####.##.###.###.###.#.I##.##.###.##.####.##.#.##.####.##.####.##.#",
      "#PP.........#......S.....g#....#S.....#g.....#....S.....F..X.........#...........X.#",
      "######..###.##.##.I#.##.###.##.#.##.####.###.##.###.##.###.##.##.###.###.##.#I.##.##",
      "####....#g......X..#.......E........X.......M...X#...g..g.......S.....s..M..#...g..#",
      "####################################################################################"
    ]
  }
];
//  Numbers (design page E, "The numbers", all AI assumptions): clock 2:30, 3:00, 3:30; 46, 68 and 84 squares long; 6, 8 and
//  10 goats; 2, 3 and 4 shrines; 5, 4 and 3 walls you can push; 35 s of evening, then 20 s of bedtime, round and round; the
//  boulder's ring 1.6 squares; 1, 1 and 2 boulders, rolling every 20, 18 and 15 s; Thanatos 0.8, 1.0 and 1.2 squares a
//  second; 3 sorries before it ends; 1, 1 and 2 sacks. The design's Medium is "The same quiet meadow"; this build names it
//  "The long meadow" so the three maps read apart (AI assumption). The rest of Thanatos's numbers are in god.js, at the top.

// ============================================================
//  STORY: the opening's beats. Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get
//  them home." ... "that's what carries through. But then it's different types of goats." (Dec 27)
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  The design (AI assumptions): what they smell is warm bread left out for the night; these are Bagot goats. Kelly has drawn
//  no Thanatos goat yet, so her original Persephone goat stands in (Kelly, Dec 28: "Just use my placeholder goat... anywhere
//  where I haven't defined a god specific goat.").
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "Bagots" },
  food: { name: "warm bread", icon: "bread" }
};

// ============================================================
//  SPEECH (design page D, "Speech arrives one word at a time"). Kelly (Dec 27): "Words don't arrive letter by letter.
//  Sentences arrive word by word." Same design as Persephone's, with this level's own voices:
//   - characters talk on the top hedge row, the storyteller on the bottom one, never over the path or under your thumb;
//   - one voice at a time, two short lines at most; each line plays once a game; lines leave by themselves, a tap finishes one;
//   - Thanatos: "Very polite and very soft. One quiet cello note on each word."
//   - the boulder: "Low rolling, then a small voice."
//   - the goats: "One word, a long think, then the rest in a rush. A tiny bleat on each."
//   - the storyteller: "Even and plain, with no sound and no face."
//  AI assumptions (the design's): the sounds, the paces and every line except Kelly's premise.
//  Faces: [picture, left, top, width, height], the crop as parts of the picture (0 to 1), cut while the game runs. Thanatos and
//  the boulder are the design's rough sketches until Kelly draws them.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    thanatos: { row: "top", bg: "#e6e4ef", line: "#4a4660", faceBg: "#e6e4ef", pace: { word: 0.3, gap: 0.7 }, sound: "cello",
      faces: { calm: ["art/clean/thanatos.png", 0.34, 0.0, 0.34, 0.3] } },
    boulder: { row: "top", bg: "#f3d8dc", line: "#7a3a46", faceBg: "#f3d8dc", pace: { word: 0.28, gap: 0.5 }, sound: "rumble",
      faces: { rock: ["art/clean/boulder.png", 0.28, 0.0, 0.72, 1.0] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/goats/goat-stand.png", 0.5, 0.02, 0.5, 0.5] } }
  },
  lines: {
    // the opening, which you watch (design page B, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... TOAST?"], when: "somebody smells something" },
    breed: { who: "storyteller", text: ["These are Bagots. They faint.", "They snore. It confuses people."], when: "the gate loses" },
    hello: { who: "thanatos", face: "calm", text: ["Oh dear.", "I am so sorry for your loss."], when: "the view runs ahead and meets Thanatos" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    run: { who: "thanatos", face: "calm", text: ["No rush.", "Truly."], when: "the first time you run" },
    shrine: { who: "goat", face: "blank", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    sack: { who: "thanatos", face: "calm", text: ["Oh. It is quite", "roomy in here."], when: "the first time: borrow his sack" },
    rumble: { who: "boulder", face: "rock", text: ["Rumble. Rumble. Sorry!"], when: "THE ONE STOP: you meet the boulder (the game waits)" },
    lane: { who: "storyteller", text: ["Goats faint when it rolls by.", "It uses the same lane each time."], when: "right after, in the same stop" },
    bedtime: { who: "thanatos", face: "calm", text: ["Is it that time already?"], when: "bedtime comes for the first time (the view slides to him)" },
    walking: { who: "storyteller", text: ["Bedtime! Keep them walking."], when: "bedtime is everywhere" },
    resting: { who: "goat", face: "blank", text: ["I was resting my eyes."], when: "near the far end, with a goat following you" },
    awake: { who: "thanatos", face: "calm", text: ["My mistake.", "All awake."], when: "the first time bedtime ends" },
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
//  The app's direction pad: send about 0.85 to walk and 1 only while Run is held (0.9 or more runs, and running scares goats).
// ============================================================
