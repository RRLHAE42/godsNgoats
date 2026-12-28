// ============================================================
//  DUMUZI, version 2: the spring steppe of Uruk. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Dumuzi
//    f  sheepfold
//    D  galla
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The spring pasture", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####......I....I....g....D....S.X.....g..#XXg#",
      "#PP.@..#F###I#.#E#I####I#.#X#######f.#.#I###.#",
      "#PP.....gX#X.......g#..........#g........#...#",
      "######.#######.#.#####I##.#.########.#.###I#.#",
      "####...........#....#S....#..........#..mmm..#",
      "##############################################"
    ] },
  { n: 1, name: "Half a year up", difficulty: "Medium", time: 180,
    map: [
      "################################################################",
      "####...........#.......gX#........D..#....f..............mmmIg.#",
      "#PP.@..#F#####.#.#####F#.#.f########.#.########.#.##I######.##.#",
      "#PP.......I.........#..........#X......mmm#Xg.........#S.......#",
      "######.#######.#.#I#####.#X#I#######.#X########.#X###I#I###.####",
      "####......#g...X..S......#Xg...S.g.E...........D#.g....g......X#",
      "################################################################"
    ] },
  { n: 2, name: "Half a year down", difficulty: "Hard", time: 210,
    map: [
      "##################################################################################",
      "####........mmm#.gX........#...........X.....D.........S....#..mmm..g#Xg........g#",
      "#PP.@..#I#####.#.#########.#.#######X#E#I##F###.#X###I#####.#.###f##X#.#######.###",
      "#PP.......#..........#Xg.......g#........X#....g.S...g#....D....#.........I.D....#",
      "######.#######.#.#########.#.#####F#.#.###f####.#.#########X#.######.#X#F###I#.###",
      "####..........X#..........S.............g.......#.X......g.............S.........#",
      "##################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Kurdish goats" }, food: { name: "barley" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/dumuzi.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/galla.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... BARLEY?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["Kurdish goats.","Soft wool. Softer heads."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["A fellow shepherd!","Here, I'll sing."],"when":"the view runs ahead and meets Dumuzi"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Where's Dumuzi?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["The galla scatter your goats.","Walk right up to one and it backs off."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["It's their half of the year."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Spring again. Listen."],"when":"the first time it ends"},
    shut: {"who":"storyteller","text":["The fold is full until","the season turns."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["I can still hear the song."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
