// ============================================================
//  MAMA KILLA, version 2: the moonlit lake shore. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Mama Killa
//    M  the puma
//    b  bells
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short lake shore", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####.....g..#.E.F.....#.g..#..g.....#...#...g#",
      "#PP.@..####.#.####.#I.#I#..##.##.##.#I.##.##.#",
      "#PP.....#.b.#..S..mmm......#S..#...M....#..b.#",
      "######.##.#I#.####.##.###..##.###..##I.##.##.#",
      "####....X.......g....X#...b.........#....g..X#",
      "##############################################"
    ] },
  { n: 1, name: "The lake shore", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#....#...#.....F...g..#.X...........g.......#........g..b..#",
      "#PP.@..##.##X#.I##.###.#.####.#.###.##.#####.#.#I..##.##.I##..####.#",
      "#PP..........#.....gmmm#E...b......S.....#.....S....#.....#........#",
      "#######.###..#.###.###.#.###.###I.#.####.##.##.#.##.#.###.#.##.#.###",
      "####..g.#b.....S.#mmm.........#g..#.......M..X.#b.....g....X...#..g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long lake shore", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####.....g..........#..........g....X#.....#...b...#....F..g.......#..........#...g#",
      "#PP.@..##.##.#.##.####.#.###.##.##.###.##I.##.##.###.##.#.##.#.##.####.#.##.I##.##.#",
      "#PP..........#...S......g#...b....S........F...#........#....#..S..#...#.X......b..#",
      "######..#.##.#I.##.##.##.#.###.##.##.##.##.##.###X##.##.#.##X##.##.###.##.###.###.##",
      "####....#....X..b..g...........E#.........g...S....#g..M......b...g.....mmmmmm...g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Ch'aku llamas" }, food: { name: "quinoa" }, halves: [{"label":"Moonlight","secs":35},{"label":"Eclipse","secs":15}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/mama-killa.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/puma.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["art/llama.png",0.45,0.04,0.55,0.5],"scared":["art/llama-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... QUINOA?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Ch'aku llamas.","Very woolly. Very easily startled."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Shh.","The lake is sleeping."],"when":"the view runs ahead and meets Mama Killa"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Mrrrow. Shiny."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["He jumps at the moon and at llamas.","Make noise and he runs."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Not him again."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Thank you. That tickled."],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["Listen to that! The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["Ring every bell first."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["The moon looks bitten."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
