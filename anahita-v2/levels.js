// ============================================================
//  ANAHITA, version 2: Anahita's mountain stream. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Anahita
//    M  the drought horse
//    h  her horse
//    s  stream
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short mountain stream", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####..X...s.#....g.#g......Fmmm.g...h....#.g.#",
      "#PP.@..I###.###.##.#.####.I##.##.##I.##.##.###",
      "#PP.....#...#...S......#...#S...............s#",
      "######.####.#.I##.####.###.##.###.###.##.I##.#",
      "####......g..h....E......X......M.#...X....g.#",
      "##############################################"
    ] },
  { n: 1, name: "The mountain stream", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####......g..#..hmmm#...F....#.g.mmm.s...g#..........#............g#",
      "#PP.@..###.###I.###.###.##..###.###.#.##.##.##.##.##.##.###.#.####.#",
      "#PP.........X#.....S...E#...........#.....#X..S.#....#.....h..X....#",
      "######..#..####.###.##.##I..##.###.##.##.####..I#.##.#.#I.####.##.##",
      "####....#......s....#g..g......S..X......M.........g........#..s..g#",
      "####################################################################"
    ] },
  { n: 2, name: "The long mountain stream", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####........#...s..g..#mmm...#....#.....g..s...#.h....#.......mmm..#g......s#...g..#",
      "#PP.@..###.##.##.I###.###.##.#.##.###.##..###.##.##.#####.##.##.##.##.####.##.#I.###",
      "#PP.........#.......h.......X#..g..S..F.....X........g..g..X.#S....#...h....#.X....#",
      "######..#.####X##.##.##.####.##..###.##I.####.###.###.##.##.##.##.##.#####.###.###.#",
      "####....#.g......S#.......g..E.............#..S#......M................F..........g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Mahabadi goats" }, food: { name: "pomegranate" }, halves: [{"label":"Clear water","secs":32},{"label":"Her horses run","secs":18}], ring: 1.7 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/anahita.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/apaosha.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... POMEGRANATE?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Mahabadi goats.","They will not get their feet wet. They live by a river."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["My horses are fed.","Mind the splash."],"when":"the view runs ahead and meets Anahita"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Dry. Dry. All dry."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["He dries up every stream he stands in.","Bring rain and he runs off."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Run, my loves!"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Good. Now everything can grow."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I got rained on by a horse."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
