// ============================================================
//  CRONUS, version 2: the clock road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Cronus
//    M  Time itself
//    s  the stone
//    k  the sickle
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short clock road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#...g#.g.....#....k.....g.......#..g.#",
      "#PP.@..I##..##.####.I##I.##.##.##.##.##.#.##.#",
      "#PP........X..S..#.......s..F..Smmm.....#X...#",
      "######.##.##.##.####.#.####.###.I#.##..##..I##",
      "####....#........E..g.....M...X....#......g..#",
      "##############################################"
    ] },
  { n: 1, name: "The clock road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#..mmm........#........X..g....g....X...#.g.#..........#..g#",
      "#PP.@..###.##X##.###.##I.###.#.###.#.###.##I.##.#.#####.##.###.#.I##",
      "#PP.....#......#........E....#.....k.....M#.........#......#...#...#",
      "######..##I.##.#.####.#.###.###.##.#.###.##.##.##.###.##.####.####.#",
      "####.....g.......S..g.#....g...S...F...s......S............X.mmm.g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The long clock road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#.g......X....#.mmm...g.#.....#....g..#...g...#.....#.....#...#......#..g...#",
      "#PP.@..#.###.I###.##.##.##.###.#.###.##.###.I#X####.##.###X#.##.##.###.###.##.##.###",
      "#PP...........#...S.....k..#....S..g.#.....s.....#..........g..S.#....g..X..#......#",
      "######.###.##.##.##.####..###.###.##.###.###.##.##.####..##F.###.#.####.I#.##.##.###",
      "####...#.......g.....#...mmmE..#..X......#...F....S..#....M.......k..#........g....#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Old Irish goats" }, food: { name: "oat cake" }, halves: [{"label":"Tick","secs":32},{"label":"The sickle","secs":12}], ring: 1.3 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/cronus.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/standing-clock.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... OAT CAKE? Finally."],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Old Irish goats.","Five thousand years old. Still waiting for lunch."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Goats.","Good. I skipped breakfast."],"when":"the view runs ahead and meets Cronus"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Tock."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Time takes bites out of you.","Keep a goat closer to him than you are."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Mind your heads. Harvest."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Tick. Where was I?"],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I've been eaten by better."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
