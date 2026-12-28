// ============================================================
//  FREYJA, version 2: Freyja's field, Folkvangr. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Freyja
//    M  the cats
//    C  the cats
//    k  falcon cloak
//    a  Brisingamen
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short flower field", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...#..k......E.....X#....#...g..#....g...#",
      "#PP.@..#..##I.##.#.I###.##..###I.##.##..I##.##",
      "#PP....#.a......S#....a..M...#...mmm.......a.#",
      "######.#.##X###..##.##.###..I#.##.#####.####.#",
      "####..g.....F.g........g#......S..a...X..#g..#",
      "##############################################"
    ] },
  { n: 1, name: "The flower field", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#....#.g..#..E.F.gmmm......#.......g.....#g.........#.g....#",
      "#PP.@..###..##.##.#.##.###..##.I#.####.##.##.##.##.##.##..###.####.#",
      "#PP........a.#.....S...#.....#X..S........Mmmm........#.....#X....a#",
      "######I.###..#.##.#.##.#.##.##.###.#.##.####.##I.##..##.###.##I.##.#",
      "####....#.g......k#.X........a....g#......#X....S#.a...........g...#",
      "####################################################################"
    ] },
  { n: 2, name: "The long flower field", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####..........#g..#......g...#........#...F.....g..#....#.g...#..mmmg.F......#g..a.#",
      "#PP.@..#.####.##.I##.##.####X##.##.##.#.###I#.##.###..####.##.#.####.###.##.I#.###.#",
      "#PP....#.....X..S.#..........#..S#......a.#........#....a....................#.....#",
      "######.##.##.##.####.###.##.##.###.##.###.#X.#####.#.##.##.X###.###.###.##.###X###.#",
      "####..g.......a.......#k.......E.....g#......g.#..S......M....#.S.#...#.....mmm...g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Icelandic goats" }, food: { name: "strawberries" }, halves: [{"label":"Sunny field","secs":35},{"label":"Cat race","secs":14}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/freyja.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/cat-chariot.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... STRAWBERRIES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Icelandic goats.","Very pretty. They know it."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Welcome to my field.","Mind the cats."],"when":"the view runs ahead and meets Freyja"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Mrrp."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Their chariot scatters goats in its lane.","Step into a side lane."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Oh no. They are awake."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Good kitties. Terrible kitties."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Do cats eat goats?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
