// ============================================================
//  KRISHNA, version 2: the grove at Vrindavan. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Krishna
//    M  Kaliya
//    k  poison (ground or wall)
//    u  Govardhan hill
//    o  butter pot
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The cowherds' grove", difficulty: "Easy", time: 180,
    map: [
      "##############################################",
      "####...X#..o.......#......F...g........g..o..#",
      "#PP.@..##.##I.###.##.##.####..###.##.###.###.#",
      "#PP.............E.....X...#k...S.....#..X....#",
      "######.##.I##.###.##I.##.##.I##.#.##.#.I###.##",
      "####....#g..#g...S.#.g....M..u..#....mmm.#..g#",
      "##############################################"
    ] },
  { n: 1, name: "The banks of the Yamuna", difficulty: "Medium", time: 210,
    map: [
      "####################################################################",
      "####....#........#...E#....g...#.g..#....u....mmm#..g......o..g#...#",
      "#PP.@..###.##.##.#.##.###..###.#.##.##.##.###.##.#.###.#I.###.####.#",
      "#PP.....mmm.#....S....F....#............g..#..S..#.....k...#.......#",
      "######..#I.####.####.###..I###X#.##.##.###.#I.##.##.##.#.####.####.#",
      "####...g...X....o#.g..k........#.S.....o..M....X.......#...X...#g..#",
      "####################################################################"
    ] },
  { n: 2, name: "Govardhan", difficulty: "Hard", time: 240,
    map: [
      "####################################################################################",
      "####.............#o....#...g#..g.#....F...g..X#.........g#...#....X#...#k..#...#..g#",
      "#PP.@..##..#I.##.#.###.#.##.#..####X.####.##.##.###.##.#####.#.###.##.##.#####.###.#",
      "#PP....#.......X...S...#mmm.....S........u#....S.....#.......#......g..F..o....#X..#",
      "######.##.###.##.##.##.##..###.####..##.###.###.I###.###.###.##.##.#.###.###.I####.#",
      "####..g.....#....#g......k..#.E.......#mmm..o.#..g......M.......S..#..u....#......g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Kutchi goats" }, food: { name: "butter" }, halves: [{"label":"Sunshine","secs":32},{"label":"Indra's rain","secs":18}], ring: 1.7 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/krishna.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/kaliya.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... BUTTER?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Kutchi goats.","They know where the butter is. They told someone."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Ah, a herd!","I know just the tune."],"when":"the view runs ahead and meets Krishna"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["My river. My rules."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["He swims in the poisoned stretch.","Lead the goats round by the bank."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Rain! Everyone under here."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Dry again. Where is my flute?"],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I stood under a mountain. On purpose."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
