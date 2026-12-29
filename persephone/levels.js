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
//    S  shrine, 2 x 2 like the pen (goats brought here are sent to the pen). Kelly (Dec 28): "I kind of want the shrines to be
//       four blocks like the pen." A lane always runs past each one, so goats can be led by without going in (AI assumption).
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
//  M: a Siren. Dec 29, Kelly: "one siren in easy... two sirens in medium... three sirens in hard." In order from the pen: hers, violet, blue (AI
//  assumption: where the new ones stand). range: one number, or one for each of them.
//  siren: radius in tiles, speed in tiles a second, range = how many
//  steps from her start she patrols. persephone: the same, plus every =
//  seconds between new goats while goats stand in her circle, max = the
//  most new goats she makes in a level (AI assumption). Kelly, Dec 29: "Persephone's a little slow to give you a goat": 4, 5 and 6 s became 2, 2.5 and 3 (AI assumption).
//  time: seconds on the level clock; save as many goats as you can before it
//  runs out (Kelly's rule; the lengths are AI assumption).
//  Ponds are the joining tiles in terrain/ponds.js (Dec 29): any shape of O squares makes one pond.
//  Dec 29, 1:19 PM, Kelly: "Persephone gets original... go ahead and build out her levels. With everything we have." The three maps are the ones
//  on her Figma page "Persephone · Maze, final" (persephone-final-maps-2026-12-29), with no rocks ("save rocks for another level").
//  MAZE KIT (Dec 23). Kelly: "there's always hedges in each level. There's always obstacles and blockers or shrines".
//  Every map has the shared kit (terrain/terrain.js TERRAIN.kit, checked by kitcheck.js):
//    #  hedge: every wall and the border
//    X  obstacle: none on these maps now (Kelly: "save rocks for another level")
//    F  fence (Kelly's rule: the shepherd hops it, goats can't)   S  shrine (Kelly's rule: goats brought here go to the pen)
//    m  mud (ice in winter) (slow ground)
//  AI assumption: how many of each (3+ obstacles, 1+ fence, 1 shrine on Easy and 2 on Medium and Hard, 1+ slow patch),
//  and where each sits. Dec 23 cleanup (AI assumption): one-tile hedge blobs joined to a hedge run or made obstacles,
//  open 2 x 2 plazas closed with a hedge or an obstacle.
// ============================================================
//  first: the goat that always eats a pomegranate and runs off to Hades as you set out (Kelly, Dec 29). goat = which one on the map, from = where it
//  stands instead, so you can see it from the start, pom = its pomegranate (AI assumption: which goat and where).
window.LEVELS = [
  {
    name: "Persephone's garden", difficulty: "Easy",
    summer: 35, winter: 25, time: 210,
    siren: { radius: 1.6, speed: 0.5, range: 3 },
    persephone: { radius: 2, speed: 0.7, range: 5, every: 2, max: 4 },
    poms: [[23, 1], [33, 5]],
    first: { goat: [13, 5], from: [10, 1], pom: [8, 1] },
    treats: { open: [[12, 1], [33, 1]], regrow: 10, sniff: { goat: [8, 3], wall: [9, 3], push: [1, 0] },
      hide: { "9,3": "treat", "18,4": "treat", "25,4": "crown", "28,2": "treat2", "37,4": "narcissus", "42,2": "treat" } },
    map: [
      "##############################################",
      "####...#.....#....#...mmm.#...#......OOOO...g#",
      "#PP.@..#.###.#.#SS#.#.###.#.I.#.#SS#.O.O..I..#",
      "#PPF.#..gI...#..SS..#..E....#..g#SS....O..#.##",
      "####.#.#.###.#.O..I.###.#I#.#OO.#.#.#I...##.##",
      "####...#.....g....g...#...#...F.....#..#M...g#",
      "##############################################"
    ]
  },
  {
    name: "Persephone's garden", difficulty: "Medium",
    summer: 35, winter: 25, time: 270,
    siren: { radius: 1.6, speed: 0.6, range: [5, 4] },
    persephone: { radius: 2, speed: 0.7, range: 5, every: 2.5, max: 4 },
    poms: [[23, 1], [34, 5], [46, 1]],
    first: { goat: [13, 5], from: [10, 1], pom: [8, 1] },
    treats: { open: [[12, 1], [33, 1]], regrow: 10, sniff: { goat: [8, 3], wall: [9, 3], push: [1, 0] },
      hide: { "9,3": "treat", "18,4": "treat", "25,4": "crown", "28,2": "treat2", "37,3": "narcissus", "47,4": "treat", "54,2": "wheat", "61,2": "treat", "65,3": "treat" } },
    map: [
      "####################################################################",
      "####...#.....#....#...mmm.#...#........g...#.....#....#...mm...#.g.#",
      "#PP.@..#.###.#.#SS#.#.###.#.I.#.#SS#.##OOO.#.###.#SS#.I.OOOO.I.#.#.#",
      "#PPF.#..gI...#..SS..#..E....#..g#SS..I...M...#....SS#......O.....I.#",
      "####.#.#.###.#.O..I.###.#I#.#OO.#..#.#.###.#.#.I##..#.#..OOO#.##.O.#",
      "####...#.....g....g...#...#...F........#...#..g.......#...#.M..#.g.#",
      "####################################################################"
    ]
  },
  {
    name: "Persephone's garden", difficulty: "Hard",
    summer: 35, winter: 25, time: 300,
    siren: { radius: 1.6, speed: 0.75, range: [6, 4, 3] },
    persephone: { radius: 2, speed: 0.75, range: 5, every: 3, max: 4 },
    poms: [[23, 1], [34, 5], [46, 1], [56, 5]],
    first: { goat: [13, 5], from: [10, 1], pom: [8, 1] },
    treats: { open: [[12, 1], [33, 1], [70, 1]], regrow: 10, sniff: { goat: [8, 3], wall: [9, 3], push: [1, 0] },
      hide: { "9,3": "treat", "18,4": "treat", "25,4": "crown", "28,2": "treat2", "37,3": "narcissus", "47,4": "treat", "54,2": "wheat", "61,2": "treat", "65,3": "treat", "73,2": "crown", "78,3": "treat2" } },
    map: [
      "####################################################################################",
      "####...#.....#....#...mmm.#...#........g...#.....#....#...mm...#.g.....#....#...mmm#",
      "#PP.@..#.###.#.#SS#.#.###.#.I.#.#SS#.##OOO.#.###.#SS#.I..O...I.#.#.OOOM#.I..#.#.####",
      "#PPF.#..gI...#..SS..#..E....#..g#SS..I...M...#....SS#...OOOO.....I.O...#..F...I....#",
      "####.#.#.###.#.O..I.###.#I#.#OO.#..#.#.###.#.#.I##..#.#..O..#.##.#.OOO.#.#..#.#OO.##",
      "####...#.....g....g...#...#...F........#...#..g.......#...#.M..#.g..g....#..g...O..#",
      "####################################################################################"
    ]
  }
];

//  Version 2 numbers (AI assumptions in the design, Current E): the Siren's ring is 1.6 squares ("Today's 2.5 to 3.3 would
//   block the whole strip"); Persephone's circle 2 squares; the round is three minutes on Medium (2 1/2 Easy, 3 1/2 Hard).
//  Seasons (Kelly: "Winter comes on the clock. And it cycles."): summer 35 s, winter 25 s, round and round, on every map
//   (the design's numbers; using them on Easy and Hard too is an AI assumption).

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
//  TREATS AND POWER-UPS (Dec 28). The shared rules are in ../terrain/treats.js; take out a level's `treats` block to switch them off.
//  Kelly: "So power ups should be God and level specific." So these three come from Persephone's own story (AI assumption):
//   crown      she was picking flowers in a meadow. It goes on the shepherd's head when he picks it up. For 12 s any goat he reaches follows, no carrot needed (Kelly, Dec 29),
//              running scares nobody and nobody drops off (AI assumption).
//   narcissus  the flower that lured her. The Siren stares at it for 12 s and stops singing.
//   wheat      her mother Demeter's. The next time the season turns, the goats with you don't faint.
//  Treat: a carrot (AI assumption): long, orange and green-topped, so nobody mixes it up with a round red pomegranate.
//  The carrot and the three power-up pictures are the drawn ones of Dec 29; the pomegranate stays Kelly's own.
//
//  POMEGRANATES (Dec 28). Kelly: "we want to add pomegranates to her level, and when the goats eat the pomegranates, um, they turn
//   into the little skeleton goats and run off the map, and so they end up in Hades level." "And it should explain the myth when
//   that happens, at least for the first time it happens." "those skeleton goats then belong to King Hades now. You can't save
//   them, they just wander his map."
//   AI assumptions: a goat goes for one from a square away (poms: [[x, y], ...]); each is eaten once; none ever lies on the only way
//   home; the myth is told the first time in each game (the game waits; a tap moves it on), after that just a tag. The picture is
//   Kelly's own pomegranate, cut from the Pomegranate column. Lost goats are counted on this device (localStorage gngHadesGoats).
//
//  THE GOAL IS THE NUMBER YOU STARTED WITH (Dec 28). Kelly: "if you save a bunch of goats, but some get eaten and some run away, then
//   the map should still prompt you to try to get the same number of goats as you started with. So, you'll want to try to lead
//   goats to Persephone. So, you'll need to be able to go to the pen and pull them out to make more goats if you need to."
//   AI assumptions: when you're short, walk into the pen with no goats and stand still: they come to you one at a time, up to four.
//   A visit that brings goats in never lets any out. It costs no treats, and goats you take out can be lost again. While you're
//   short Persephone keeps making goats (her limit of 4 is lifted). With everyone left at home you may finish with fewer.
//   With no goats left at all the round is over. The clock still ends the round; each map has a minute more for all this.
// ============================================================
window.TREATS = {
  name: "carrot", drawn: true, art: "art/treats/carrot.png", scent: "#e8862a",
  powers: {
    crown: { name: "Flower crown", art: "art/treats/flower-crown.png", secs: 12, tag: "Flower crown!", wear: true, free: true },
    narcissus: { name: "Narcissus", art: "art/treats/narcissus.png", secs: 12, tag: "Ooh, pretty!" },
    wheat: { name: "Demeter's wheat", art: "art/treats/wheat.png", secs: 0, tag: "Still standing!" }
  }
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
      faces: window.GOAT.faces /* assets.js: whichever goat is in */ }
  },
  lines: {
    // the intro, which plays by itself (Dec 29); the order, the pictures and the times are in window.INTRO below
    introLand: { who: "storyteller", text: ["Long ago, in Greece, there was", "a garden where it was always summer."], when: "the whole map slides by" },
    introGod: { who: "storyteller", text: ["It belongs to Persephone.", "Whatever she walks past, grows."], when: "she strolls; the walls and the floor bloom beside her" },
    introGrow: { who: "persephone", face: "glad", text: ["Flowers! Carrots!", "Oops. More carrots."], when: "she strolls on, and it all goes plain again behind her (Dec 29: no goats out before they break out)" },
    introHades: { who: "storyteller", text: ["But every year her husband Hades", "takes her down to the underworld."], when: "Hades comes for her" },
    introWinter: { who: "storyteller", text: ["Her mother, Demeter, misses her", "so much that winter comes."], when: "she is gone; the view slides to the goats standing in their pen, it turns to winter on the word winter, and they faint from the shock" },
    introSpring: { who: "persephone", face: "glad", text: ["I'm back! Mother,", "you can stop the snow."], when: "she comes back and it is summer again" },
    introPen: { who: "storyteller", text: ["Your goats live here too,", "safe and sound in their pen."], when: "the view slides to the pen" },
    sniff: { who: "goat", face: "blank", text: ["Sniff. Sniff.", "Is that... carrots?"], when: "the smell reaches the pen" },
    fainting: { who: "storyteller", text: ["These are fainting goats.", "One fright and over they go."], when: "the gate loses; one faints at the bang" },
    premise: { who: "storyteller", text: ["Goats are dumb. The world is dangerous.", "Get them home."], when: "the goats are gone and the view comes back to you (Kelly's words)" },
    // in play
    goal: { who: "storyteller", text: ["Find your goats. Bring carrots."], when: "you take over" },
    napping: { who: "persephone", face: "plain", text: ["Is he... napping?"], when: "the first goat that faints from a fright (running or a thud), in summer" },
    shrine: { who: "goat", face: "scared", text: ["Wheeeee!"], when: "the first goats a shrine sends home" },
    grow: { who: "persephone", face: "glad", text: ["Want another goat?", "Too late, I made one."], when: "the first goat she makes" },
    hungry: { who: "siren", face: "sing", text: ["La la laaa...", "who's hungry?"], when: "you first come within 8 squares of her: you hear her before you see her" },
    snacks: { who: "siren", face: "sweet", text: ["Come here, little snacks."], when: "THE ONE STOP: the first time you meet her (the game waits)" },
    rule: { who: "storyteller", text: ["Keep your goats out of her ring.", "A narcissus distracts her."], when: "right after her line, in the same stop (Dec 29: the narcissus woven in here)" },
    salad: { who: "siren", face: "chomp", text: ["Fine. I'll have a salad."], when: "the first time you pull a goat back from her song" },
    ride: { who: "persephone", face: "plain", text: ["My ride's here.", "Mind the goats!"], when: "the first time Hades comes (the view slides to her)" },
    winterPlain: { who: "storyteller", text: ["Winter! The cold makes goats faint."], when: "the first winter, on a map without wheat" },
    winter: { who: "storyteller", text: ["Winter! The cold makes goats faint.", "Demeter's wheat keeps them standing."], when: "the first winter, on a map with wheat (Dec 29: the wheat woven in here)" },
    ice: { who: "storyteller", text: ["That one's frozen till summer.", "Walls you've moved still slide."], when: "the first time you bump a wall that froze where it stood (Kelly's rule, AI words)" },
    fence: { who: "storyteller", text: ["Goats can't jump fences."], when: "the first time he hops a fence in a round, the pen's too; again when a goat is left behind at one (Kelly's words)" },
    wet: { who: "goat", face: "blank", text: ["Is this floor... wet?"], when: "a goat of yours first walks on the frozen pond" },
    spring: { who: "persephone", face: "glad", text: ["Back in spring!", "Miss me?"], when: "the first thaw" },
    home: { who: "goat", face: "blank", text: ["Home! What's for dinner?"], when: "the first goat you walk into the pen" },
    // treats and power-ups (Dec 28), all AI assumptions
    wall: { who: "goat", face: "blank", text: ["Sniff. Sniff.", "Lunch is in the wall."], when: "you come near the first goat, nose to the first movable wall" },
    snub: { who: "goat", face: "blank", text: ["No snack?", "Then no goat."], when: "the first time you reach a goat with no treat" },
    crown: { who: "storyteller", text: ["Persephone's flower crown.", "Goats follow you, no carrots needed."], when: "you find it" },
    narcissus: { who: "storyteller", text: ["A narcissus! It goes off", "when the Siren comes near."], when: "you find it" },
    warn: { who: "persephone", face: "plain", text: ["Not the pomegranates!", "Trust me on this one."], when: "you first come near a pomegranate, in summer" },
    pom: { who: "storyteller", text: ["Watch out for pomegranates!", "Hades captures goats that eat them."], when: "you walk over one, in any season; again if you step on one 20 seconds later or more (Kelly's words)" },
    myth1: { who: "storyteller", text: ["Persephone once ate pomegranate seeds", "down in the underworld."], when: "the first goat that eats one (the game waits)" },
    myth2: { who: "storyteller", text: ["So part of every year she's Hades' queen.", "Now he gets your goat, too."], when: "right after" },
    // what's still needed (Dec 29). Kelly: "you had six goats to start. Now one's missing. Take one to Persephone to fill in the gap." "it should
    // tell the math". {goal}, {short}, {out} are the round's numbers in words; a [one|many] pair picks by the number before it. The rest of the words are AI assumptions
    math: { who: "storyteller", text: ["You started with {goal} goats.", "{Short} [is|are] missing."], when: "you lose a goat for good, every time" },
    fill: { who: "storyteller", text: ["Take one to Persephone", "to fill the [gap|gaps]."], when: "right after, in summer" },
    fillWinter: { who: "storyteller", text: ["Persephone's back in spring. Then", "take one to her to fill the [gap|gaps]."], when: "right after, in winter" },
    toHer: { who: "storyteller", text: ["You're {short} short. Follow the", "arrow and take them to Persephone."], when: "you're short, with goats, and she's here" },
    toHerWait: { who: "storyteller", text: ["Persephone's away till spring.", "Keep a goat with you."], when: "you're short, with goats, in winter" },
    grab: { who: "storyteller", text: ["You're {short} short. Grab a goat", "and take it to Persephone."], when: "you're short, with no goats, and some are still out" },
    fetch: { who: "storyteller", text: ["You're {short} short. Go stand still", "in the pen and a goat comes out."], when: "you're short and every goat left is in the pen" },
    again: { who: "storyteller", text: ["That's {goal} again.", "Now bring them home."], when: "Persephone has made up the number" },
    find: { who: "storyteller", text: ["{Out} [goat is|goats are] still out there.", "Follow the arrow."], when: "you've wandered a while with goats still out" },
    wheat: { who: "storyteller", text: ["Demeter's wheat! It goes off", "when the season turns."], when: "you find it" },
    end: { who: "storyteller", text: ["Goats are still dumb.", "But they're home."], when: "the end card, when every goat is home" }
  }
};

// ============================================================
//  THE INTRO (Dec 29). Kelly: "We want to do the storytelling of the god's story a little bit more." "you can't click to go
//  through it, but there is a skip buttons if you do want to skip... it'll say skip intro so that people know it's an intro."
//  "the intro should really tell the story of like the land and map you're in, which god it is." "Then it pans to your goats
//  being kept in the land of whatever and them smelling treats and breaking out."
//  Everything a god needs for its own story is here and in SPEECH.lines above. Beats play in order, each as long as its words
//  need (or `secs`, if that is longer).
//    line   the words (an id in SPEECH.lines)    wait   seconds before they start
//    see    where the view goes: "map" the whole garden slides by, "god" on her, "pen" on the goats, "run" after the goats, "hero" on you
//    title  a big name and a small one, over the picture
//    act    what happens: "stroll" and "grow" (she walks; walls and floor bloom near her), "taken", "snow" (it turns to winter and
//           the goats faint from the shock), "back" (everything blooms again), "smell", "bang"
//    cue    for "snow": the word of the line that winter lands on       after  for "back": seconds before she is there
//    cut    true: the view jumps there instead of sliding
//  replay: the beat a round starts from once the story has been told on this visit to the page.
//  Kelly, Dec 29: "make it so that the walls bloom while she walks past it because you have the graphics for that." "the floor
//  should bloom too, little flowers. So just little flowers everywhere." "when she leaves, the goats need to faint." "You need to [pan to] the goats. It turns to winter. They faint
//  from the shock." "it's before
//  they break out, so there shouldn't be goats next to her". The walls are her own magic hedge (assets.js, hedgeBloom).
//  AI assumptions: how far and how fast the bloom goes, every word but the premise, the order inside her story, the times, the short version on a replay.
// ============================================================
window.INTRO = {
  beats: [
    { id: "land", see: "map", line: "introLand", wait: .5, title: ["The Meadow", "Persephone's garden, in Greece"] },
    { id: "god", see: "god", line: "introGod", wait: .3, act: "stroll", title: ["Persephone", "goddess of spring"] },
    { id: "grow", see: "god", line: "introGrow", act: "grow" },
    { id: "hades", see: "god", line: "introHades", act: "taken" },
    { id: "winter", see: "pen", line: "introWinter", wait: 1.2, act: "snow", cue: "winter" },
    { id: "spring", see: "god", line: "introSpring", wait: 2, act: "back", after: 1.2 },
    { id: "pen", see: "pen", line: "introPen", wait: 1.1 },
    { id: "smell", see: "pen", line: "sniff", wait: .4, act: "smell" },
    { id: "bang", see: "run", line: "fainting", wait: .5, act: "bang" },
    { id: "home", see: "hero", line: "premise", wait: .4 }
  ],
  replay: "smell"
};

// ============================================================
//  THE ENDING (Dec 29). Kelly: "It needs a better success screen when all the goats are home. Maybe like a little animation that
//  pans back over there and shows them safe in the pen or something."
//  AI assumptions: the shepherd walks out and shuts the gate, the goats hop as they are counted, flowers fall, one goat faints
//  from joy, and "Keep going" opens the usual card.
// ============================================================
//  Kelly, later that day: "Is there a success screen and a fail screen?" "Five of six [goats], better luck next time. And then... when you
//  finish six of six goats, good job type of thing." Both open with the count, go back to the pen and count the goats there. The short one
//  is dusk, with a pale goat for each one missing (AI assumption), and says what happened to them.
window.ENDING = { count: "{N} of {goal} goats.", none: "none of {goal} goats.", good: "Good job!", more: "Even better!", bad: "Better luck next time.", line: "end", button: "Keep going",
  made: "{N} [was|were] Persephone's idea.", time: "The clock ran out.", out: "{N} [is|are] still out there.", siren: "The Siren ate {n}.", hades: "Hades has {n}.", ice: "The ice got {n}." };

// ============================================================
//  HOOKS FOR THE iPHONE TV APP (Dec 27, AI assumption: names and shapes). Another app can drive this level:
//   window.GNG.setStick(dx, dy)   push the thumb stick: dx, dy from -1 to 1 along the maze's across and down. How far it is
//                                 pushed (the length of dx, dy) is the speed: up to about 0.9 walks, 0.9 or more runs. It lines
//                                 up with the paths like the on-screen stick. Keeps steering until the next call.
//   window.GNG.releaseStick()     let go: the shepherd stops.
//   window.GNG.ending             true while the ending plays (Dec 29); GNG.state still says "play" then, and GNG.tap() goes on once "Keep going" shows.
//   window.GNG.intro              true while the intro plays (Dec 29). GNG.tap() does nothing then: Kelly, "you can't click to go through it".
//   window.GNG.skipIntro()        ends the intro. Call it only from a button that says "Skip intro".
//   window.GNG.showStick(false)   hide the on-screen stick (a touch on the maze no longer makes one); showStick(true) brings it back.
//   window.GNG.tap()              the same as a tap on the maze: finishes a line, or ends the Siren's stop. In the intro it does nothing.
//   window.GNG.state              "ready", "open" (the intro), "play", "won" or "lost".
//  The same from a parent page, for an <iframe>:  frame.contentWindow.postMessage({ type: "gng-stick", dx, dy }, "*"),
//   { type: "gng-stick-release" }, { type: "gng-show-stick", on: false }, { type: "gng-tap" }, { type: "gng-skip-intro" }.
//  URL: ?stick=off  starts with the on-screen stick hidden (the map shows without it).
//  The TV's tilt steering (Menu > Steer: Tilt, with "Playing on a TV?" on) keeps working as before.
//  Dec 28: Tilt is kept only once tilt readings arrive (asked from the tap on Tilt, on "Playing on a TV?" or on a map).
//   On a claude.ai test page the page declares the "motion" capability and asks for it first; inside the Claude app motion
//   never arrives, so Tilt is greyed out with "Tilt needs Safari". GAME.tilt shows { live, why, line, plat, claude, busy }.
// ============================================================
