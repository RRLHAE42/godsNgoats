// ============================================================
//  SEDNA, version 2: the sea ice. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Sedna
//    M  the crack
//    f  ice floe
//    s  seal
//    c  comb
//    h  open water (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short sea ice", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...c......#.mmmg.#...F....X#.g....#..f..g#",
      "#PP.@..##X##.###.I##.#.###.I#.###.##.##.I##.##",
      "#PP........f..E.........c#.....S......#...c..#",
      "######.I#.##.####.##.###.##.##.##.I##.#X####.#",
      "####....#.g..S..s...g#....M....#....s.......g#",
      "##############################################"
    ] },
  { n: 1, name: "The sea ice", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#.......g....s....g..#...g#.......c.....#..g#...........#g..#",
      "#PP.@..###X###.##.##.##.I##.#.#.###.###.###..###.####.##.#X##.I###.#",
      "#PP.........#.c..S...#E.......X..#....f.......S#.........#..f.....c#",
      "######.#.#.##I#.##.####.##.###..####.##I####..###.##.###.##.##.##.##",
      "####...#.g......#..f.mmm....F...S.......#.M..g.....X...s...mmm.g...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long sea ice", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####......g#....c.#X..#....E.....#...f..#........#...g.............#g..s..X.....g..#",
      "#PP.@..#.###.###.I###.#.##.##X##.###.##.###.####.#.##.#####.##.##.##.###.##.##.##.##",
      "#PP....#.......S..#...f..s..#...........F...X...S..s.....M...g.#S..F.....mmm...#...#",
      "######.#.###.###.###.##.###.#.##.###.##.##..###I.#.###.###.##.##.###.##.##.##I.#.###",
      "####.......#....g.....#...g....S.#gmmm....g..#....c....f#.....X..........#f...c..g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Newfoundland goats" }, food: { name: "crowberries" }, halves: [{"label":"Firm ice","secs":32},{"label":"The ice breaks","secs":18}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/cracks.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... CROWBERRIES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Newfoundland goats.","Four boots each. They have lost some."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["You brought goats to the sea."],"when":"the view runs ahead and meets Sedna"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Crrrk."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["A crack shows, then the ice opens.","Walk, don't run, and it holds."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["My hair is in knots again."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Still now."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["A seal said hello. I fainted."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
