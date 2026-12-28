// ============================================================
//  HOD, version 2: Hod, the library of Hermes. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Hermes
//    M  the twin snakes
//    s  sign
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short library", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#mmm.F...#....g..m..g.....#..........g#",
      "#PP.@..#I.#.#.###.###.####.#.##.####.##.I###.#",
      "#PP.........#S....E........#..S..#....X......#",
      "######.#.##X#.###.##.I###I.#X###.##I.#.#####.#",
      "####..s#.g......#..g..s#..M......s...#.g...s.#",
      "##############################################"
    ] },
  { n: 1, name: "The library", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#.....#....g...s.F...X...s.........X.......g......#.....g...#",
      "#PP.@..#I#.#.###.##.###.#.##.#####.#.##.##.##.#I#.###.##.#.###.##.##",
      "#PP.......g..#...S..#...#..mmm.S...#.g.....M....#.....mmm#.....#s..#",
      "######.##.##.##.###.###.##.##.I#.###.###.#.##.####.##.##.#.##I.#.###",
      "####.......s....X......E....g..#..m.....s#..g...S..s#.........X...g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long library", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#...#...s#..g..#.........gmmm.#.g..m....#.g....#.....#s..............#.g...#",
      "#PP.@..###.##.##.##..###.##.##.###.##.##.##.##.####.##.#.###.###.#####.#.##.##.###.#",
      "#PP.....#........#...s......X#.....S...........X#...s...M....#.S..X..s.#.X...#.....#",
      "######.##.I####.##.##.##.###.###.###..##.##I.##.#.###.##.###.##.##.##.##.##I.#.###.#",
      "####..g.....#....S.mmmX....g...E.#s...s...F.......S........g.....g.F.........g..s..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "LaMancha goats" }, food: { name: "paper" }, halves: [{"label":"Signs up","secs":32},{"label":"The swap","secs":14}], ring: 1.4 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/hermes.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/twin-snakes.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... PAPER?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are LaMancha goats.","They can read. They believe all of it."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Read everything.","Believe most of it."],"when":"the view runs ahead and meets Hod"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["We didn't touch anything."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They swap two signs when you look away.","Read again before you walk past."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Oh no. Who could have done this?"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. Trust me."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["The sign said faint. So."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
