// ============================================================
//  SUN WUKONG, version 2: Flower Fruit Mountain. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Sun Wukong
//    M  monkey copies
//    n  monkey copy
//    w  White Bone Demon
//    f  his staff
//    c  somersault cloud
//    t  Tang Sanzang
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short peach mountain", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####..X...g..#.......f..g#..X....#.....#..g..#",
      "#PP.@..##.#I.#.##.##.##.###.####.#.###.#.###.#",
      "#PP..........#..S..g......M..#...w.....#X....#",
      "######.###..##.I##.##.##.##.I##I.##.I#.##.##.#",
      "####....#..mmmE....F..c..#.g..S..#....g...t..#",
      "##############################################"
    ] },
  { n: 1, name: "The peach mountain", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####.......g..g..#.f.#....#..X...#c..#..g...#......g........t..#..g#",
      "#PP.@..###.##.##.###.#.##.##.##.###.##.##I.####.###.###.I##.##.##.##",
      "#PP.........#..S.........g#...mmm..S........w....#X..f.........#...#",
      "######.##.####I.##.###.##.#.I##.###.####.##.#.##.##.##.###.##X###.##",
      "####....#..X.....#......E........F...g....M.#mmmS.......#.......g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long peach mountain", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#.......g..#....#...#E.....F...c....mmm........#......g..F...g..#....X#....g#",
      "#PP.@..##.I#.#.##.#.##.#.####.###.##.##.###.##.###.##.###.#####.#.##.###.##I.#.##.##",
      "#PP....#.........X....f....#....S...X...#....X...S........w.....#.............t....#",
      "######.#.###.#.##.###.##.###.###.##.###.#I.##.###.###.#.##.###.###.##.####.####..###",
      "####..g.mmm..#.S.......#..g.......#..g......g..#g....M#..X..#..S...f.........#..g..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Liaoning cashmere goats" }, food: { name: "peaches" }, halves: [{"label":"Behaving","secs":30},{"label":"Seventy-two tricks","secs":18}], ring: 1.4 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/sun-wukong.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/monkey-copies.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... PEACHES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Liaoning cashmere goats.","They ate one magic peach. They will not stop talking."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["It is me!","The great me!"],"when":"the view runs ahead and meets Sun Wukong"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Ooh! Goat!"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They run off with one goat each.","Chase one and it drops it."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["One hair, two hairs... GO!"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["I was only helping."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["There are too many monkeys."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
