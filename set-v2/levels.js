// ============================================================
//  SET, version 2: the red desert. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Set
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The red sand", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####.....gXXXX...S.mmm...E....g.....g........#",
      "#PP.@..########.#######.#F##I##.####I##.##I###",
      "#PP...................#.......#.mmm...#.....g#",
      "######.####.###I##I#g####I###S##I##I##.#######",
      "####......X#............g.XXX................#",
      "##############################################"
    ] },
  { n: 1, name: "The walking dunes", difficulty: "Medium", time: 180,
    map: [
      "################################################################",
      "####.......#X.mmm..g#..........#..Emmm.g#.....g#.............gX#",
      "#PP.@..######.########.#####S#I#I###.#F##F#.######X#######.#####",
      "#PP.............gXX.....gXXXX...gX........S...............S.mmm#",
      "######.#####I##.###I#.#######.#####.##I##.########.#I##I##.#.###",
      "####.......................................X.......g......#....#",
      "################################################################"
    ] },
  { n: 2, name: "The storm country", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####................g#.......S........#..................S#........................#",
      "#PP.@..####.#########X##I######X#####.#######.#####I#.########.#########.#########.#",
      "#PP........#X.................#g.....S..mmm.....g#Xg..XXXX.g.mmm...gXX.S.....g#....#",
      "######.####.##I#####.###F##.#######.######.#I#F##.#####.##F######.#######.#I########",
      "####....................gXX.mmm.........gX................E.mmm.....X#...........gX#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Sinai goats" }, food: { name: "dates" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/set.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/set.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... DATES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["Sinai goats.","Good on sand. Bad at directions."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["You like that path?","Watch."],"when":"the view runs ahead and meets Set"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["I move the sand. I move the rules."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Goats near Set panic. In his storm the","dunes move and the pen is shut."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Where was everything, again?"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Hm. I liked it better before."],"when":"the first time it ends"},
    shut: {"who":"storyteller","text":["Wait for the storm to pass."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["Didn't we just walk past that dune?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
