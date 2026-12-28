// ============================================================
//  TIPHARETH, version 2: Tiphareth, Apollo's golden mirror. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Apollo
//    M  the sour note
//    t  your mirror twin
//    w  twin wall (ground or wall)
//    f  the phoenix
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short golden mirror", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....g...#.....t....#X...g.#..........#..g#",
      "#PP.@..##.I##.####.###.#.##I.####.#.I##.I##.##",
      "#PP....X....F.E.#g.....#......f..M#...X..#...#",
      "######.##.w##I.##.###.##.##.###.###.##.###.w##",
      "####....#.......S....g.......S#......mmmg....#",
      "##############################################"
    ] },
  { n: 1, name: "The golden mirror", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#......#g....mmmE#.g......g..#.....X#.f..g....#........#..g#",
      "#PP.@..##I.##.###.w##.I#.#.#.###.###.###.##.###..###..#.##.#w#.#.I##",
      "#PP.....#..........S.............t...#...M.......#.........#mmm#...#",
      "######.##.###.####.#.##.###X##.##.##.##.##.##..I####..#.##.#.#####.#",
      "####.......g..X#...#.....#.....F..S....g......S.......#....X...g...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long golden mirror", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#g..............#.......E.......#.........#X..g#...#.........g#...#...X.#..g#",
      "#PP.@..#.##.###..##.##.###.##..###.###.#w..##.##.#.#.##.###.w##.###.###.###.##.##I.#",
      "#PP.........#..g.....X..........S#...g.....f#.S..#........F....S.#...#.........#...#",
      "######.#.##.##I.#.#.##.w##.##.##.##.##.#.#I.###.####..###.##.###.##.##.####w.#####.#",
      "####...#..........#S.......F.g.....X..t#..mmmg........#M..gmmm..X...f............g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Golden Guernsey goats" }, food: { name: "honey? in c" }, halves: [{"label":"In tune","secs":35},{"label":"Discord","secs":14}], ring: 1.3 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/apollo-at-the-heart.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/music-notes.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... HONEY? In C?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Golden Guernsey goats.","Half go left. Half go right. Nobody can count."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Two sides, one song.","Shall we?"],"when":"the view runs ahead and meets Tiphareth"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Bwaaamp."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["It gets louder when one side has more goats.","Even them out and it stops."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Ow. Somebody count the goats."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Ahh. There it is."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I sing bass."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
