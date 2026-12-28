// ============================================================
//  LOUHI, version 2: the dark north of Pohjola. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Louhi
//    M  the eagle
//    d  mountain door
//    p  the Sampo
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short north road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#g........E..F..X#...#d...#.........g#",
      "#PP.@..####.I###.##.###.##.####..###I.##.#.###",
      "#PP.....#.......S....#......S..p..#.....X....#",
      "######X.##..#I##.##.##.I###.##.##.##.##I.#.###",
      "####..........#....g..g..#.g....M.mmm....#..g#",
      "##############################################"
    ] },
  { n: 1, name: "The north road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#........g#.....#.X........#..mmm...p......#.....#.....g...#",
      "#PP.@..##..###..#####.#.#.##.##.##.#.##.###.###I..###.##.#I#..#.##.#",
      "#PP.....#....X....#....E.....#....g#......#..X..S..#mmm......d#..X.#",
      "######.##I.###.##.##.##.###.##.I##.###.##.#.#####.###.##.##.###.##.#",
      "####........g#...S...d..F....g...S.....g...M..#.....g.........g....#",
      "####################################################################"
    ] },
  { n: 2, name: "The long north road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####.......#...#..g..........g.#.g..............#.....#...g#....g...#.......#d..g..#",
      "#PP.@..###.##.I##.####..###.##.##.##.#.##.#.#X###I.##.#.##.##.##.##.###.##.###.###.#",
      "#PP....#.......#S..X....#d..E..#..........#g...S#.g..p.....#...#..S.#...F..........#",
      "######.###.#.#####.#.##.###.##X#.##.##.##.#.F##.#.##.##.##.##.##.##.###.##.##I.##.##",
      "####.....g.#.......#......mmm....S...#........mmm.....#..M....X.............#..X..g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Lappget goats" }, food: { name: "cloudberries" }, halves: [{"label":"Dark","secs":35},{"label":"Northern lights","secs":15}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/louhi.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/eagle-form.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... CLOUDBERRIES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Lappget goats.","They are not cold. They are furious."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Lost something?","The sun, perhaps?"],"when":"the view runs ahead and meets Louhi"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["SKREEE!"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["She drops on the last goat in line.","Keep the herd close."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Who left the sky on?"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Off. OFF. Thank you."],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["The sky is back. The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["It's too dark in there.","Free the sun first."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["Is it always night here?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
