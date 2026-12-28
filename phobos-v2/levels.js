// ============================================================
//  PHOBOS, version 2: the tower road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Phobos
//    M  Deimos
//    s  lion shield
//    t  the tower
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short tower road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...s#.....g.....mmm..#...#...........#.g.#",
      "#PP.@..##.###.##I#.#.I##.##.####.#I.#.##.#.#I#",
      "#PP.....X....S.....#..X.....t#.S....#....#...#",
      "######.##I.##.####.#.##.###.##.##.###.##.###.#",
      "####........g..F.E.....g.#M......g....X...g..#",
      "##############################################"
    ] },
  { n: 1, name: "The tower road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#...#.X..#..........#g...X...g.#......#.X..........#....#..g#",
      "#PP.@..#.I##.##.##.##.##.####.###.###.#.F#.###.####.##.#I.#.##.#.###",
      "#PP....#...g...s#..S.....E.....S..#....g.........S..#..........#...#",
      "######.##.##.##.##.##.##.###I.##.##.###.###.I###.##.##..###.##.###.#",
      "####.......#....g......#t......mmm....#......Mmmm..g..t.....X.....g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long tower road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#...#...mmm..mmm.g....E#....g.....#.g..........#......g..g......F....g.....#",
      "#PP.@..##.###.##.#####.##.####.#.###.##.###I#.####.##.##.##.##.##.####.##.##.#.###.#",
      "#PP.....#....X...s.#g.......X....t.F............#....g....X..#.S..............X....#",
      "#######.#I.##.##.#####..#.##.###.###.###.###.##.#.###.###.##.##.##.####.##..##.I##.#",
      "####......g.......S.....#......#S..........X..S........#M...........#t.......#..g..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Fainting goats" }, food: { name: "fear" }, halves: [{"label":"Quiet tower","secs":30},{"label":"BOO","secs":10}], ring: 1.5 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/phobos.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/deimos.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... FEAR?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Fainting goats.","The originals. Please don't clap."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["BOO!","Ha! Hello."],"when":"the view runs ahead and meets Phobos"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["...boo."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["He creeps up behind you.","Turn round and he giggles and runs."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Wait for it..."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Did you see their FACES?"],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I fainted before he even said it."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
