// ============================================================
//  IXCHEL, version 2: the moon's island. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Ixchel
//    M  the dark
//    r  moon rabbit
//    t  thread
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short island path", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...g.....g.#....tg.......t.#....#....#..g#",
      "#PP.@..##I.##.I###.#.##.##.###.#.#.##I.###.I##",
      "#PP............#S..#..r..X..S..#.........#...#",
      "#######.###.##.#.####.#I.##.####.##.#.##.###.#",
      "####..t.#X.....E.........F.t..g..M.mmmX..t..g#",
      "##############################################"
    ] },
  { n: 1, name: "The island path", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####.....t..#....#g...E..t...#....t...mmmt.#...t#....g..#.....#.g..#",
      "#PP.@..###.I#.##.##.##.##.#.##.###.###.###.###.###X##.#####..##.##X#",
      "#PP.....#.g......#.S.........#.S...#g....M.#...S........#......t...#",
      "######.##.###.##.##.##I.##..###.##.#.#####.#.##.#I.###.##I.##.#.##.#",
      "####........#.X.....t...F....g..X..r...#...g....#.t.#......mmm#.g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long island path", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....gmmm.#...#..X..#...g.t..g.#..t...g....F........t..F..........g..#...#..g...#",
      "#PP.@..##.##.##.##.###.###.#.##.###.##.##.##.##.##.###.##.##.###.###.##.#t###.##.###",
      "#PP....#...............#...#.E....#........r..#.g..#......#...Smmmt.....#.....X....#",
      "######.#.###.##.I#.###.#.###.##.#####.###.I##.#.##.#.##.#####.##X##.##.I##.##.##.###",
      "####.......t...g.#S...t.....X...S..t...#.t..X..S.......M....g....#...........t..g..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Pastoreña goats" }, food: { name: "squash" }, halves: [{"label":"Full moon","secs":35},{"label":"New moon","secs":18}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl"},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... SQUASH?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Pastoreña goats.","They ate the first loom."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Sit, sit.","Hold this thread."],"when":"the view runs ahead and meets Ixchel"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["..."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["At new moon goats follow the rabbit.","So should you."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Blink, and it is gone."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There she is. Round as ever."],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["Seven colors, one bridge.","The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["She still needs thread."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["That rabbit is glowing."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
