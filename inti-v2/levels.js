// ============================================================
//  INTI, version 2: the sun road. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Inti
//    M  the cold
//    i  Intihuatana stone
//    s  sun disk
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short sun road", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####.....g.....#..g#...sg.#..g.......#mmm#.sg#",
      "#PP.@..I##.###.###.#I.##.####.##.##.##I#.#.###",
      "#PP............F..........#S.............#...#",
      "######.####X##.###.#.I##.###.####.##.#.###I#.#",
      "####....#.....E..S.#......i..X#.M...X#.....g.#",
      "##############################################"
    ] },
  { n: 1, name: "The sun road", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#g..#.mmm.i..#.g.....s#.X....#......#..mmm....g..s#.......g#",
      "#PP.@..####.#.####.#####.#.##.#.##.#####.#I.##.##.###.###.#.##.#.I##",
      "#PP............S#....#...#....F..........g..#.S...X.......#..X.#...#",
      "#######.#.I##.####..###.##..###I#.##.##.##.##.##.###.###.###.####.##",
      "####....#.....X...g..E..........g..S.#....M........#........i.....g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long sun road", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####............#..g.......#..E.sgmmm..mmm.X..s..#...g..g.....F....g.......#......g#",
      "#PP.@..####.#X###.##.###.####.###.####.##.#.###I.#.##.##.##.###.##.###.##.##.I#.X###",
      "#PP.........#..S#..........#...#..S.......#..g....S....#.........S..#.....i#.......#",
      "######.###.###I.##.##.###.####.##.##.##.###.###.##.###.#.####.##.##.##.##.###..###.#",
      "####....#..g.........i.#...g...X...F........i....#....M.........Xs................g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Q'ara llamas" }, food: { name: "toasted corn" }, halves: [{"label":"Full sun","secs":35},{"label":"Sunset","secs":20}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/inti.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/long-shadows.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["art/llama.png",0.45,0.04,0.55,0.5],"scared":["art/llama-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... TOASTED CORN?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Q'ara llamas.","They are solar powered."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Good day!","It is ALWAYS a good day."],"when":"the view runs ahead and meets Inti"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Brrrrr."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Llamas in the shade slow down.","Keep them in the sun."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["I have to go down now and then."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["I am back! Did you miss me?"],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["The sun is tied. The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["Tie the sun first, or it'll be dark."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["It's getting late, isn't it?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
