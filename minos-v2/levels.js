// ============================================================
//  MINOS, version 2: the judged road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Minos
//    M  the Minotaur
//    f  judge's fork
//    h  tasty hedge
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short judged road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#g..#..........g#...#g.........#..g...#",
      "#PP.@..##.I#.##h.##.##.#.###.####.##I.#X###.h#",
      "#PP....#.f...Smmmg#........F....M.........f..#",
      "######.#.####.I##.#I..##.####.#I.##.###.##.###",
      "####......X#....E......X...S......#...#.....g#",
      "##############################################"
    ] },
  { n: 1, name: "The judged road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#...#..mmm.#.....#...F...g..mmm..#............g...#X...#.g.#",
      "#PP.@..I###.#X##.h###.##.#I.##.##.##.##h.#.I#.###..##.##.##.##.#.###",
      "#PP.........#...f..g.........g..X....f...M..X.#...........#........#",
      "######.##.####.##.##.##.##.####..####.##.#.##.##.##.##..I##.##.##.h#",
      "####.......g...S........E#.......S#....g......S.....#.......f..#g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long judged road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####..........#..f.........#.......g..F.....g#.....X.#.....#X...#..g....mmm....#g..#",
      "#PP.@..##.##.##.##.###h.##.###.##.###.#.##.I##.#####.##.##.###.##.##.##.##.###.##.##",
      "#PP.....#mmm..#....S#........E....S...#........S.#....M.......S......#.......f.#...#",
      "######.##.##.I##.##.#.####.###.#.####.###.#h.##.###.####.###..#h###.###.##.#I#.#h#.#",
      "####.....g....g...X.....g......#X.......f.........g..F...f...g..#.......X..#......g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Valais Blackneck goats" }, food: { name: "evidence" }, halves: [{"label":"Court is open","secs":32},{"label":"Snack time","secs":14}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/minos.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/the-minotaur.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... EVIDENCE?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Valais Blackneck goats.","Black in front, white behind. Guilty in the middle."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Order!","Who chewed the hedge?"],"when":"the view runs ahead and meets Minos"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["This way, please.","Mind the step."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["He walks guilty goats back to the maze.","He's very nice about it."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["A short recess. Touch nothing."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Court is back. Wipe your chins."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["It was like that when I got here."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
