// ============================================================
//  SUSANOO, version 2: the fields by the Hi River. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Susanoo
//    M  Orochi
//    O  Orochi
//    v  sake vat
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short river valley", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....g..#.mmmg....g..X.#g..O.#...#...#g...#",
      "#PP.@..##.##.#.###.##.###.#.#I#.###.#.I####X.#",
      "#PP....#...#..E..S....F........S#.......#....#",
      "######X###.#I.#I#.##.####.#.##.####.###.#I..##",
      "####....v.......#.........#M........#...g..v.#",
      "##############################################"
    ] },
  { n: 1, name: "The river valley", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#...X.mmmv...#.........OF..g..#....#g...#.....g....#...g....#",
      "#PP.@..#.I###.#.###.##.##.###.##.###.#.##.#.##.#.#####.##.#.#I###.X#",
      "#PP....#......#S.....E...g.#..X...........#....S...#......#.....v..#",
      "######.#.##.###.##.####.##.#.I##.##.####..#I.###.###.##.#####.##.###",
      "####....g..........g#..........S..v..#...M.....#..X..........mmm..g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long river valley", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#.....v...g.....#...#..E..#..g#O.....gO.#g.........F.mmm.#..........#.....g#",
      "#PP.@..##.##.I##.###.##.#.####.##.##.##.###.#.#I##..###.##.##.##.#X###.#I.###.##.###",
      "#PP....g#.........#........X#.........#.......S.#...M#.....v.....#.....#..X.#..v...#",
      "#######.##.##.#X####.##.##.###.##.###.##.##.##.##.##.##.##.#.###.#.##.##.##.##.###.#",
      "####..........#...S....mmm...g..S.F..v......#......X....g..#....S....g............g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Japanese Saanen goats" }, food: { name: "persimmon" }, halves: [{"label":"Low wind","secs":32},{"label":"Storm","secs":18}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/susanoo.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/orochi-heads.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... PERSIMMON?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Japanese Saanen goats.","Good swimmers. Bad listeners."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["I am NOT in trouble with my sister."],"when":"the view runs ahead and meets Susanoo"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Which head should eat you?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Every gate has a head behind it.","Pass while it sleeps."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Now I am angry! Hold on."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["I feel better. Sorry, wall."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Eight heads. Zero manners."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
