// ============================================================
//  BAAL, version 2: the wheat fields below Mount Zaphon. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Baal
//    r  ghost goats
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The wheat court", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####.....X#....I.....E...........XXX...#.X...#",
      "#PP.@..#######.#.##I##F###.#.#I#####I#.#.###.#",
      "#PP.....g.#.....S....#..mmm......#......S.#X.#",
      "######.#######.#.#I####I##.#.###I##I##.#.###.#",
      "####............X..g......g#...g.....g.#...g.#",
      "##############################################"
    ] },
  { n: 1, name: "The storm's threshing floor", difficulty: "Medium", time: 180,
    map: [
      "##################################################################",
      "####.....#....#...S.....#.E......X...gI.....#.........#...S.....X#",
      "#PP.@..###I##.#.#####F#.#.###I##.#.########.#.##I####.#.#######.##",
      "#PP......#.........#g.......Ig...Smmm.#Xg........#X.mmm..gX#Xg...#",
      "######.######.#.####I##.#.#I####.#.########.#X#######.#.#####F#X##",
      "####..........gXX.......#........#..............g#....#..........#",
      "##################################################################"
    ] },
  { n: 2, name: "Under Mount Zaphon", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####.......#X................#...........#...g#X....mmm.....S..................S..X#",
      "#PP.@..#F#######.#X#########X#.#########.#.########.#X########.#.#######.#X####I#.##",
      "#PP.......X#..........g#.....S...gX#g....E....#.........g#..........#.......g#....g#",
      "######.#I####I##.#.#########.#.#FF####I#.#.########.#.##I#####X#.#######.#.######X##",
      "####.............#.....g.....#....X......#......S........#Xg...mmm.g#..............#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Awassi goats" }, food: { name: "wheat cakes" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#fbe6d2","line":"#8a3a14","faceBg":"#ffffff","pace":{"word":0.24,"gap":0.6},"sound":"horn","faces":{"plain":["art/baal.png",0.2,0,0.6,0.42]}},
    foe: {"row":"top","bg":"#fbe6d2","line":"#8a3a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"horn","faces":{"plain":["art/baal.png",0.2,0,0.6,0.42]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["art/goat-idle.png",0.45,0.04,0.55,0.5],"scared":["art/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... CAKE?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["Field goats.","They follow the harvest. And the cake."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Behold. I am the weather."],"when":"the view runs ahead and meets Baal"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Running? I haven't started yet."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Rain? Sun? Watch this."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Each taunt is a different weather.","The line down here says which."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Try THIS."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Hm. I'll think of another."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Is it always like this here?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
