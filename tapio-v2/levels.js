// ============================================================
//  TAPIO, version 2: the moving forest. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Tapio
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The spruce wood", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....mmm.....g...I...............I.......g#",
      "#PP.@..#I#.#I###.##I#F#.#####g#####g##I#.#I###",
      "#PP........#.......E#....S.X#......X#X.....XX#",
      "######.#I###.###I#########.######.#####.######",
      "####......g#..........g.....#X....S..........#",
      "##############################################"
    ] },
  { n: 1, name: "The pine that walked", difficulty: "Medium", time: 180,
    map: [
      "################################################################",
      "####.......X.....X..#g............#g............S.#g..........g#",
      "#PP.@..#####.##I##.####.#####.###I#####.##F###.#####.#####I#.###",
      "#PP........................#g.....#......Xg.......#...XXX..mmmX#",
      "######.##I######.###F##X#######.####I##S####.####.#######.######",
      "####.......Ig......S.....E.#...............I...Xgmmm...........#",
      "################################################################"
    ] },
  { n: 2, name: "The forest rearranged", difficulty: "Hard", time: 210,
    map: [
      "################################################################################",
      "####...............#.........g...#.....mmm...........I....X.g......XXX#g....g..#",
      "#PP.@..######.##F###.#F#########.####.####.###I###.#####.#######.####.###I##.#I#",
      "#PP.....X..#X......#....g..XXXX......S..gXX.g...S..g.#..........g.....#........#",
      "######.###.####.#I##.#############.##F##.####.####.####.####.#####.#######.#####",
      "####.......#..g.....mmm...#.S...E..........#.................#..........S......#",
      "################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Finnish landrace goats" }, food: { name: "cloudberries" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#e3efdc","line":"#2a5230","faceBg":"#ffffff","pace":{"word":0.34,"gap":0.9},"sound":"low","faces":{"plain":["art/tapio.png",0.15,0,0.7,0.42]}},
    foe: {"row":"top","bg":"#e3efdc","line":"#2a5230","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"low","faces":{"plain":["art/tapio.png",0.15,0,0.7,0.42]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["art/goat-idle.png",0.45,0.04,0.55,0.5],"scared":["art/goat-yell.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... CLOUDBERRIES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These goats panic in fog.","They go straight. Through everything."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["You came in one way.","You'll go out another."],"when":"the view runs ahead and meets Tapio"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["The trees see you."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Mind the mist."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["In the mist the forest moves and goats","charge. Step out of their way."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Move, my trees."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. That's better."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Was that tree there before?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
