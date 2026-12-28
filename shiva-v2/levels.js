// ============================================================
//  SHIVA, version 2: the road to Mount Kailash. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Shiva
//    M  the snakes
//    a  the ganas
//    b  the skeletons
//    n  Nandi
//    w  drum wall (ground or wall)
//    e  third eye
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The foot of Kailash", difficulty: "Easy", time: 160,
    map: [
      "##############################################",
      "####..........#...g...a.X..b..#..n.......#g..#",
      "#PP.@..##I.#w.#I.###..###.##.####..##..w###I.#",
      "#PP....#......#.S.......#e..S...g...#........#",
      "######.#X####.#.###.##.I#.##.##.###.#..I##.###",
      "####........g..E..#..mmmg.....F..M......g...X#",
      "##############################################"
    ] },
  { n: 1, name: "Where the Ganga falls", difficulty: "Medium", time: 190,
    map: [
      "####################################################################",
      "####.......g......#.g..g....#.mmma.....g..#...n.#.....g#.......g..X#",
      "#PP.@..####.I###w.#.##.##.####I.##.#.##.###w..###.I###.#.I##.###..##",
      "#PP...........#...#.mmm..........S.#.....M.....S#..................#",
      "######..##.##.##.##.##.####.#.##.####.##b###.##.#.##.#####.##.#w#.##",
      "####....#.....X..S...E..F...#X.......g..e....X................#...g#",
      "####################################################################"
    ] },
  { n: 2, name: "The burning grounds", difficulty: "Hard", time: 220,
    map: [
      "####################################################################################",
      "####........g#.....#g...mmm..E...#.ag.#........g......a.#...#..X.....b...#........g#",
      "#PP.@..#.#.###.##.I#.##w.##.####.##.#.##..###.###.#.##.####.#w.##.##.##.##..###X####",
      "#PP....#.........S.#........X.....S...#......bS...#.......g.#............#.........#",
      "######.##.##.#.##.####.##.##.###.###..#w..###.##.I#.###.##.##.##.####.##.###w.I#.###",
      "####.........#..X.........#g.....F.......g.#X.....e....M#..n....S.F...g....mmm...g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Chegu goats" }, food: { name: "warm milk" }, halves: [{"label":"The drum rests","secs":32},{"label":"The dance","secs":18}], ring: 1.5 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/shiva.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/snakes.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... WARM MILK?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Chegu goats.","Born on a mountain. Still afraid of heights."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Peace, small ones.","You are safe with Nandi."],"when":"the view runs ahead and meets Shiva"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Hsss. Grr. Clack."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They roam the lanes and scatter goats.","On Nandi's back they step aside for you."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Listen for the drum."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Stillness again."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["The skeleton waved.","I waved. Then I fainted."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
