// ============================================================
//  GABRIEL, version 2: the night hillside. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Gabriel
//    M  the wolves
//    s  the star
//    b  the stable
//    f  fog
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short night hillside", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#...g..E#..g#......#X...g#......mmmg.#",
      "#PP.@..####.##.##.I##.####.##.##.##.I#.I####.#",
      "#PP....s....F.S..............S...#....X.....b#",
      "######I.###.##.####.I#.##.##.##.###.##.###.###",
      "####........X...#....g....f#.....M...#.g..s..#",
      "##############################################"
    ] },
  { n: 1, name: "The night hillside", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#.....#.mmm..#mmmE...#......#...#...#......#.g..s....X....g#",
      "#PP.@..##.##.##.##.####.##.#I#.####.#.#####.#.I##.##.##.####.##.##.#",
      "#PP...g.#...s....S...#.f.....#X...S.........#...X............#.b...#",
      "######.##.##.I#.###.###.##.####.##.###.###.###.##.####..I###.#.##.##",
      "####......X...#....g.....#.g....g.......F.M..g....S#.....#.f....g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long night hillside", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####..........#...#........f...X.....#......s.mmm#.........#......mmms#.......g....#",
      "#PP.@..##.###.#.####.##.##.##.##.###.#.##.##.##.####.###.###.##.##.##.#.I#.#.###..##",
      "#PP...........#.S.......#....g..g..........X.....#S.....M..F..g...S...#....#....b..#",
      "######.##.##.I##.##.###.#.##.###.##.###..I##.##.##.##.####.#X.####.##.##..##.##.####",
      "####...g#.....g..s..X.........E#.S...F.....#g..g.....f.#........#....g......X..f..g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Syrian Mountain goats" }, food: { name: "sweet hay" }, halves: [{"label":"Clear night","secs":32},{"label":"Fog","secs":18}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/gabriel.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/wolves.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... SWEET HAY?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Syrian Mountain goats.","Awake all night. Nobody asked them to be."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Don't be afraid.","That goes for the goats too."],"when":"the view runs ahead and meets Gabriel"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Rrrrr."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["They wait at the edge of the fog.","Keep the herd inside the starlight."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["The fog is coming. Listen for me."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. Can you see it?"],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I fainted at the good news."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
