// ============================================================
//  PERSEPHONE  —  version 2 (Dec 27): a long, thin garden you walk out through and back. Three maps: easy, medium and hard.
//  Built from Figma "Persephone iterations" (ghTYjlNhOFYHkUiW6lFlgX), pages Current A to E (version 2).
//  Kelly (Dec 27): "I really like what you did with the edits on page 4. I think we should implement that. Can we build out
//   the Persephone level to follow all of this with my rules and decisions in place?"
//  Kelly: "Winter comes on the clock. And it cycles. You can walk back. You can walk back and forth through the whole maze.
//   In fact, you have to. You have to go collect them all and bring them back to the pen."
//  Kelly: "make it look down on the maze for now, but we might do a side scroll a little later." (top-down; the view slides
//   left and right with the shepherd; every map is 7 rows high, so the whole height always shows)
//  MEDIUM is the version 2 map square for square (Current A, "The map, square by square"; AI assumption in that design).
//  EASY and HARD (AI assumption): the design builds them "after this one plays well"; Kelly's rule is three maps, so Easy is
//   the first half of Medium with its own short far end (2 x 2 pond, 6 goats), and Hard is Medium plus 16 more columns
//   (10 goats, a second fence, a third boulder). The Dec 23 kit check's shape rules (no stray one-tile hedges, no open
//   2 x 2 spots, 3+ obstacles) are not met by the version 2 map, and were left as the design drew it.
//  One row of letters per maze row.
//    #  hedge wall      .  path          F  fence (shepherd hops it, goats can't)
//    O  pond (water in summer, ice in winter)
//    S  shrine (goats brought here are sent to the pen)
//    P  pen, 2 x 2 (goats here are saved). Kelly's pen art has its gate on
//       the right, so only the column to the right of the pen is open; keep
//       hedges on its other three sides.
//    m  mud in summer, ice in winter (mud slows everyone, ice speeds them up)
//    M  where the Siren starts (she wanders from there)
//    E  where Persephone starts (she strolls the paths near there in summer;
//       goats in her circle multiply)
//    @  shepherd start      g  goat
//  Every path joins up, so you can walk the whole maze.
//  Layouts, goat counts, timings and Siren settings are AI assumption.
//  siren: radius in tiles, speed in tiles a second, range = how many
//  steps from her start she patrols. persephone: the same, plus every =
//  seconds between new goats while goats stand in her circle, max = the
//  most new goats she makes in a level (AI assumption).
//  time: seconds on the level clock; save as many goats as you can before it
//  runs out (Kelly's rule; the lengths are AI assumption).
//  pond: which of Kelly's pond pictures covers the pond ("medium" is
//  her rectangle, "large" her stepped pond; the map's O tiles follow it).
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    X  obstacle: a boulder (Kelly's Tapio boulder, borrowed until Persephone's own props are drawn)
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    m  mud (ice in winter) (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle.
// ============================================================
window.LEVELS = [
  {
    name: "Persephone's garden", difficulty: "Easy",
    summer: 35, winter: 25, time: 150,
    siren: { radius: 1.6, speed: 0.5, range: 4 }, pond: null,
    persephone: { radius: 2, speed: 0.7, range: 5, every: 4, max: 4 },
    map: [
      "##############################################",
      "####...#.....#....#...mmm.#...#......#.....#g#",
      "#PP.@..#.###.#.#..#.#.###.#.#.X.#.##.#.OO.#..#",
      "#PP..#...#...#..S...#..E....#..g#S.....OO.#.##",
      "####.#.#.###.#.#..#.###.#I#.###.#.X.##...X#.##",
      "####...#..g..g.#..g...#...#...F.....#..#M...g#",
      "##############################################"
    ]
  },
  {
    name: "Persephone's garden", difficulty: "Medium",
    summer: 35, winter: 25, time: 180,
    siren: { radius: 1.6, speed: 0.6, range: 5 }, pond: "medium",
    persephone: { radius: 2, speed: 0.7, range: 5, every: 5, max: 4 },
    map: [
      "####################################################################",
      "####...#.....#....#...mmm.#...#....#...g...#.....#....#...mm...#.g.#",
      "#PP.@..#.###.#.#..#.#.###.#.#.X.#..#.#####.#.###.#..#.#.OOOO.#.#.#.#",
      "#PP..#...#...#..S...#..E....#..g#S...#...M...#....S.#...OOOO.....#.#",
      "####.#.#.###.#.#..#.###.#I#.###.#..#.#.###.#.#.###..#.#.....#.##.#.#",
      "####...#..g..g.#..g...#...#...F........#...#..g.......#...#...X#.g.#",
      "####################################################################"
    ]
  },
  {
    name: "Persephone's garden", difficulty: "Hard",
    summer: 35, winter: 25, time: 210,
    siren: { radius: 1.6, speed: 0.75, range: 6 }, pond: "medium",
    persephone: { radius: 2, speed: 0.75, range: 5, every: 6, max: 4 },
    map: [
      "####################################################################################",
      "####...#.....#....#...mmm.#...#....#...g...#.....#....#...mm...#.g.....#....#...mmm#",
      "#PP.@..#.###.#.#..#.#.###.#.#.X.#..#.#####.#.###.#..#.#.OOOO.#.#.#.###.#.#..#.#.####",
      "#PP..#...#...#..S...#..E....#..g#S...#...M...#....S.#...OOOO.....#.#...#..F...#....#",
      "####.#.#.###.#.#..#.###.#I#.###.#..#.#.###.#.#.###..#.#.....#.##.#.###.#.#..#.###.##",
      "####...#..g..g.#..g...#...#...F........#...#..g.......#...#...X#.g..g....#..g...#.X#",
      "####################################################################################"
    ]
  }
];

//  Version 2 numbers (AI assumptions in the design, Current E): the Siren's ring is 1.6 squares ("Today's 2.5 to 3.3 would
//   block the whole strip"); Persephone's circle 2 squares; the round is three minutes on Medium (2 1/2 Easy, 3 1/2 Hard).
//  Seasons (Kelly: "Winter comes on the clock. And it cycles."): summer 35 s, winter 25 s, round and round, on every map
//   (the design's numbers; using them on Easy and Hard too is an AI assumption).
//  pond: "medium" draws Kelly's rectangle pond art over the 4 x 2 pond; null draws her rim tiles (Easy's 2 x 2 pond).

// ============================================================
//  STORY (Dec 27): the opening's beats, kept as data so every level can use the same shape with its own goat, food and god.
//  Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get them home."
//  ... "that's what carries through. But then it's different types of goats."
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  AI assumption: fainting goats as Persephone's breed, pomegranates as the food.
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "fainting goats" },
  food: { name: "pomegranates", icon: "pomegranate" }
};

// ============================================================
//  SPEECH (version 2, Figma "Current D: speech"). Kelly (Dec 27): "Words don't arrive letter by letter. Sentences arrive
//  word by word." The rest of version 1's speech design stands:
//   - speech sits on a hedge row: characters on the top row, the storyteller on the bottom row, never over goats or the path;
//   - never under the thumb: the bottom-left corner stays empty in play;
//   - one voice at a time, two short lines at most (the Siren's pause is the one time two bubbles show);
//   - every speaker has a face (cropped from Kelly's own drawings, see Faces below), a color and a sound; the storyteller has neither
//     face nor sound;
//   - lines leave by themselves; a tap finishes one; each line shows once a game;
//   - off screen, the tail points the way (left or right);
//   - the only stop is the first time you meet the Siren: she speaks first, then the rule, in one line.
//  AI assumptions: every line except Kelly's premise; the paces and sounds; when each line shows (the "when" notes below).
//  Nothing of Undertale's own goes in (characters, art, lettering, box look, lines): Gods N Goats colors and faces only.
//  Faces: each is [Kelly's drawing, left, top, width, height], the crop as parts of the picture (0 to 1), taken from the round
//   face frames in the Figma file (Persephone glad = persephone, Persephone = persephone-walk-a, the Siren = siren-sing, sweet =
//   siren-idle, chomp = siren-chomp, the goats = goat-idle and goat-scared). Cut while the game runs, so a redrawn pose gives a
//   new face with no extra files.
//  Pace (seconds): word = between words; gap = the beat before the second line; think = the goats' long think after their
//   first word (then the rest in a rush). Sounds are made in the browser (no sound files): Persephone a plucked harp note,
//   the Siren a low held sung note, the goats a tiny bleat, one per word.
// ============================================================
window.SPEECH = {
  voices: {
    storyteller: { row: "bottom", bg: "#f2e3a6", line: "#0b0805", pace: { word: 0.2, gap: 0.6 }, sound: null },
    persephone: { row: "top", bg: "#ddefc4", line: "#3e7a32", faceBg: "#ddefc4", pace: { word: 0.15, gap: 0.6 }, sound: "harp",
      faces: { glad: ["art/clean/persephone.png", 0.228, 0.084, 0.532, 0.344], plain: ["art/clean/persephone-walk-a.png", 0.263, 0.084, 0.521, 0.344] } },
    siren: { row: "top", bg: "#fbd5e3", line: "#961e46", faceBg: "#fbd5e3", pace: { word: 0.42, gap: 0.7 }, sound: "sung",
      faces: { sing: ["art/clean/siren-sing.png", 0.320, 0.121, 0.396, 0.393], sweet: ["art/clean/siren-idle.png", 0.202, 0.055, 0.656, 0.407], chomp: ["art/clean/siren-chomp.png", 0.312, 0.135, 0.413, 0.407] } },
    goat: { row: "top", bg: "#ffffff", line: "#0b0805", faceBg: "#fbf6e6", pace: { word: 0.07, think: 0.7, gap: 0.5 }, sound: "bleat",
      faces: { blank: ["art/clean/goat-idle.png", 0.292, 0.017, 0.721, 0.667], scared: ["art/clean/goat-scared.png", 0.308, 0.017, 0.687, 0.667] } }
  },
  lines: {
    // the opening, which you watch (Current C, screens 1 to 4)
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the pen is shut (Kelly's words)" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff. Is that... fruit?"], when: "somebody smells something" },
    fainting: { who: "storyteller", text: ["These are fainting goats.", "One fright and over they go."], when: "the gate loses; one faints at the bang" },
    hello: { who: "persephone", face: "glad", text: ["Oh! Goats! How many", "of you ARE there?"], when: "the view runs ahead and meets her" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Get them home."], when: "you take over" },
    napping: { who: "persephone", face: "plain", text: ["Is he... napping?"], when: "the first goat that faints from a fright (running or a thud), in summer" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    grow: { who: "persephone", face: "glad", text: ["Want another goat?", "Too late, I made one."], when: "the first goat she makes" },
    hungry: { who: "siren", face: "sing", text: ["La la laaa...", "who's hungry?"], when: "you first come within 8 squares of her: you hear her before you see her" },
    snacks: { who: "siren", face: "sweet", text: ["Come here, little snacks."], when: "THE ONE STOP: the first time you meet her (the game waits)" },
    rule: { who: "storyteller", text: ["Her song pulls goats in.", "Keep yours out of the ring."], when: "right after her line, in the same stop" },
    salad: { who: "siren", face: "chomp", text: ["Fine. I'll have a salad."], when: "the first time you pull a goat back from her song" },
    ride: { who: "persephone", face: "plain", text: ["My ride's here.", "Mind the goats!"], when: "the first time Hades comes (the view slides to her)" },
    winter: { who: "storyteller", text: ["Winter! The cold makes goats faint."], when: "the first winter" },
    wet: { who: "goat", face: "blank", text: ["Is this floor... wet?"], when: "a goat of yours first walks on the frozen pond" },
    spring: { who: "persephone", face: "glad", text: ["Back in spring!", "Miss me?"], when: "the first thaw" },
    home: { who: "goat", face: "blank", text: ["Home! What's for dinner?"], when: "the first goat you walk into the pen" },
    end: { who: "storyteller", text: ["Goats are still dumb.", "But they're home."], when: "the end card, when every goat is home" }
  }
};

// ============================================================
//  HOOKS FOR THE iPHONE TV APP (Dec 27, AI assumption: names and shapes). Another app can drive this level:
//   window.GNG.setStick(dx, dy)   push the thumb stick: dx, dy from -1 to 1 along the maze's across and down. How far it is
//                                 pushed (the length of dx, dy) is the speed: up to about 0.9 walks, 0.9 or more runs. It lines
//                                 up with the paths like the on-screen stick. Keeps steering until the next call.
//   window.GNG.releaseStick()     let go: the shepherd stops.
//   window.GNG.showStick(false)   hide the on-screen stick (a touch on the maze no longer makes one); showStick(true) brings it back.
//   window.GNG.tap()              the same as a tap on the screen: skips the opening, finishes a line, or ends the Siren's stop.
//   window.GNG.state              "ready", "open" (the opening), "play", "won" or "lost".
//  The same from a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }.
//  URL: ?stick=off  starts with the on-screen stick hidden (the map shows without it).
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) keeps working as before.
//  Dec 28: Tilt is kept only once tilt readings arrive (asked from the tap on Tilt, on "Playing on a TV?" or on a map).
//   On a claude.ai test page the page declares the "motion" capability and asks for it first; inside the Claude app motion
//   never arrives, so Tilt is greyed out with "Tilt needs Safari". GAME.tilt shows { live, why, line, plat, claude, busy }.
// ============================================================
