// ============================================================
//  HELIOS, version 2: the sun road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Helios
//    M  the runaway chariot
//    c  holy cattle
//    s  holy sheep
//    l  scorched lane
//    q  scorched (ground or wall)
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short sun road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####..g#...........#...mmms#..g.........g....#",
      "#PP.@..#.####.###.###.###I.##..I#.####I.##.###",
      "#PP....#.X....#S....g...c..#S...#......X.....#",
      "######.#.##I.##.I#.###.###.#.##.#.#####.##..##",
      "####..........E..g.....F..l...X..M..#......g.#",
      "##############################################"
    ] },
  { n: 1, name: "The sun road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#.g....#...#.g..E......#..g#......mmmg...#............g.....#",
      "#PP.@..##.##.####.#.####.#.##.##.###.##I.##.#.####.##.###.####.##I.#",
      "#PP....#.....mmmS.#......#.s..l...#.........#..X....g.#.c.......s..#",
      "######.##.I#.##.#####.##.#.##.##I.##.###.##.##.##.##.###.##.#X###.##",
      "####.......X..c........g.....X...S....F..M.......S....l.....#....g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The long sun road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#..g....#g.........g#.....X........g..#....g.......F.g.......g...#....#g...#",
      "#PP.@..##.I##.###.##.##.##.###.F#.##.##.###.###.###.###.##.##.##.###.#.####..##.##.#",
      "#PP.........#..S#...c#.......E..#..S......#.....c.....#..........X...#l...c...#..X.#",
      "######.###.###.##..####.###.###.##.##.###.#I#.###.#X###.##.#.##.##.###.###..I##.##.#",
      "####....#..........X....mmms...l..mmmg#.......#S..#..M.....#....S#...........g..s..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Rove goats" }, food: { name: "sunflower seeds" }, halves: [{"label":"Morning sun","secs":32},{"label":"The runaway chariot","secs":14}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/helios.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/runaway-sun-chariot.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff.","Is that... SUNFLOWER SEEDS?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Rove goats.","They love the sun. It does not love them back."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Good morning!","Mind my cows."],"when":"the view runs ahead and meets Helios"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["NEIGH!","Whose turn is it to steer?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It swerves all over the road.","Stay off the scorched lanes."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Not again! Whoa! WHOA!"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Got them. Nobody saw that."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["A cow winked at me. A holy one."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
