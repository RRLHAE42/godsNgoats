// ============================================================
//  PERSEPHONE  —  three maps: easy, medium and hard.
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
    summer: 45, winter: 30, time: 150,
    siren: { radius: 2.5, speed: 0.6, range: 5 }, pond: "medium",
    persephone: { radius: 2, speed: 0.7, range: 5, every: 4, max: 4 },
    map: [
      "#################",
      "#@....g.I......##",
      "#.##I#I.#.###I..#",
      "#.#g......#..M#.#",
      "#.#.##I.###.###.#",
      "#...IS...mmm#...#",
      "##I.#.#.OOOO#.#.#",
      "#g....#.OOOOF.#.#",
      "#.I#I.I...X.###.#",
      "#...g...X.g.#PP.#",
      "#.I###I.S.#I#PP.#",
      "#.E.I.mm..g..##X#",
      "#################"
    ]
  },
  {
    name: "Persephone's garden", difficulty: "Medium",
    summer: 35, winter: 25, time: 180,
    siren: { radius: 3, speed: 0.8, range: 5 }, pond: "large",
    persephone: { radius: 2, speed: 0.7, range: 6, every: 5, max: 4 },
    map: [
      "#####################",
      "#@....gI.mmm.......##",
      "#.###.##.###.#I###..#",
      "#.Ig.......#.....M#.#",
      "#.#.#I#.#I.#.###.##.#",
      "#...#S.mmm.....#....#",
      "###.#.#XOOOO.#.#.#I.#",
      "#g...g#OOOOOO#...#..#",
      "#.I##.#.OOOO.F.#.##.#",
      "#..X#....g..S..##PP.#",
      "#.###.####Ig#I.##PP.#",
      "#.g...I.E...g..F.##X#",
      "#####################"
    ]
  },
  {
    name: "Persephone's garden", difficulty: "Hard",
    summer: 28, winter: 22, time: 210,
    siren: { radius: 3.3, speed: 1.0, range: 8 }, pond: "large",
    persephone: { radius: 2, speed: 0.75, range: 6, every: 6, max: 4 },
    map: [
      "#########################",
      "#@....#...........#.....#",
      "#.#I#.#.#I#.#####.I.###.#",
      "#.#g.....S#.....M.#...I.#",
      "#.#.####.##.###.###.#.#.#",
      "#...#.mmm....#......#...#",
      "###.#.##F###.#.##I#.###.#",
      "#g..g.##OOOOX#....#....g#",
      "#.I##.#OOOOOOF.#.##.###.#",
      "#...#.#XOOOO.###....#.I.#",
      "#.#.#mmm........#.#.#...#",
      "#.#.#I###.##F##.#.#.##X##",
      "#...g...#.g.#.S.I..g.####",
      "#.#####.#.###.#####.#PP.#",
      "#g......#.....F.....#PP.#",
      "#.#Ig####.#I#.###.#####.#",
      "#.......E....mmm......g.#",
      "#########################"
    ]
  }
];

// ============================================================
//  STORY (Dec 27) — the words and beats of this level's opening, kept as data so every level can use the same shape
//  with its own goat, food and god. game.js reads it; nothing else in the level changes with it.
//  Kelly's premise for the whole game (her words): "goats are dumb. The world is dangerous. Get them home."
//  ... "that's what carries through. But then it's different types of goats."
//  Kelly: "The goats get out because they want something dumb." "it's a kid's game. So they want to eat something."
//  Kelly: "in the intro, you're going to learn what goat you are working with, what god you are working with, any monsters,
//  I think you can probably discover the monsters and the artifacts in the play".
//  AI assumption: the shepherd's fainting (myotonic) goats are Persephone's breed (Athena angora and Hera Boer are AI
//  assumptions too); pomegranates as the food; every word Persephone says and every other line; the timings.
//    premise   the game-wide line, shown first
//    goat      this level's breed: name and one short line on what makes it trouble
//    food      what the goats smell and run off after (drawn by the god in the cold open)
//    god       who you meet in the cold open, the line she says, and what she does for you
//    lines     the cold open's captions after the premise and the goat: [smell + gate, goal]
//    pause     the one stop in play: a monster you meet, with its title and text (Kelly: "That makes sense to me.")
//    winter    the season turn, as a floating line in play (not a pause)
// ============================================================
window.STORY = {
  premise: "Goats are dumb. The world is dangerous. Get them home.",
  goat: { name: "fainting goats", line: "These are fainting goats. One fright and they keel right over!" },
  food: { name: "pomegranates", icon: "pomegranate" },
  god: { name: "Persephone", says: "Oh, goats! Hello, goats! Bring them to my flowers and I'll grow you more!" },
  lines: {
    smell: "Sniff, sniff... pomegranates! The goats shove the gate open and run off after them!",
    goal: "Find your goats and lead them home to the pen!"
  },
  pause: {
    monster: "siren", title: "The Siren!",
    text: "Her song lures goats away, and then she eats them. Keep your herd out of her circle!"
  },
  winter: "Winter is coming! When the season clock runs out, any goat outside the pen faints."
};
