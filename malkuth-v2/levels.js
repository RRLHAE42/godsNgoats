// ============================================================
//  MALKUTH, version 2: Malkuth, the four quarters of the young queen. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Persephone
//    M  the Sphinx
//    o  arch
//    e  undefined
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short four quarters", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#..g....#.....g...#.....#.....#..X..g#",
      "#PP.@.X####.#.I##.###.###.##.##.#.##.##.##I.##",
      "#PP.....#..mmm..E...X.....#e...S......#......#",
      "######..#I#.###.###.###.I####.###.I#.####.##.#",
      "####......o.F.g..S..#.....M..g..#......g....o#",
      "##############################################"
    ] },
  { n: 1, name: "The four quarters", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#.....X...o.......#..........g....#.g....#.X..#.mmm....o..g.#",
      "#PP.@..#.###.###.###.#.#I##.##.###.###.#####.##.#.##.#.###.#.####.##",
      "#PP....#...mmm.g.....#E.........#X....o..#..........g#.........#...#",
      "######.##.##.I###.##.##.##.####.##..####.#.I##.####..#.###.##I.#.###",
      "####........g.#..S..e...g#......S....F...M......#S...e.....#...g..X#",
      "####################################################################"
    ] },
  { n: 2, name: "The long four quarters", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#.....g#.........#..E......X.......#g.......mmm.F...........#g...#X......g.#",
      "#PP.@..##.##.####.###.##.###.##.###.#.###.##.##I.###.##.#.###.##.##.#.##.##.##.##.##",
      "#PP............#S...X......g...S#..mmm..........S....g..#o....X...S......#....o....#",
      "######.####.I#.###.#.###.##.##.##.####.##F.#.###.##X##.####.##.##.###.##.#.I##.#.###",
      "####...g......o....#..e..#.......g..#...o..#......#.....M...g..#e...#..........#.g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Fainting goats" }, food: { name: "fresh bread" }, halves: [{"label":"Your quarter","secs":30},{"label":"The quarters turn","secs":14}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/persephone.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl"},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... FRESH BREAD?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Fainting goats.","Four kinds. They picked teams."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Everyone has a place.","Help them find it."],"when":"the view runs ahead and meets Malkuth"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["And who belongs here?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["She blocks a gate until you bring the right","goat. Check the mark on the arch."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Hold on. The kingdom turns."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. I can see you better."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I'm team water. I hate water."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
