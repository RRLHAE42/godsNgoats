// ============================================================
//  TEZCATLIPOCA, version 2: the night jungle of mirrors. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Tezcatlipoca
//    M  the jaguar
//    i  mirror
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short night jungle", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#...#....#E..g...F..g.........#i...g.#",
      "#PP.@.X###.##.##.##.I#I.##.##.####.##.##I.##.#",
      "#PP.....#.i..Smmm....#.......S..#........X...#",
      "######I.##.####..##i##.#####.##.#.###.I##.##.#",
      "####.......g#...g.......M.....X.........g....#",
      "##############################################"
    ] },
  { n: 1, name: "The night jungle", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#..........X.....g.....F...#.....#...g.....#g....#...g..i..#",
      "#PP.@..####.##.###.##.##.###..###.###.##.##..####.##.###.##.##.#.###",
      "#PP.....#...g....S.#.........X.i.S.#.g.........iX..#...........#..X#",
      "######..#.###I.##.###.##.##.##.#I.##.###.#I.##.###.#.#.###.##I.#.###",
      "####.......i#.g..mmm.....E#....#....i....#.M...#.S........mmm.g....#",
      "####################################################################"
    ] },
  { n: 2, name: "The long night jungle", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####....#..g..#...X.......mmmXimmmi#.g...i......#g...#....#g........g....#...i..g..#",
      "#PP.@..###.##.#.#I#.#####.##.#.##.###.##.#.##.I##.##.#.##.#.###.##.#.##.##.##.####.#",
      "#PP.....#.......S.#i.........F.....#.....#...g...........M.......X.#.....#.....#...#",
      "######..###..###.####.##.##.##.##.##.##.####.##.#..###.##.##.####..#.##.###..###.I##",
      "####..........#..g....#...g....E..S.......X.....#.S...i...Fi..#...S..........X..g..#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Black Criollo goats" }, food: { name: "chili" }, halves: [{"label":"Smoke and mirrors","secs":35},{"label":"Clear glass","secs":15}], ring: 1.8 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/tezcatlipoca.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/jaguar.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... CHILI?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Black Criollo goats.","There are twice as many as you think. Or half."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["You have met me already.","You just forgot."],"when":"the view runs ahead and meets Tezcatlipoca"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Purr."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["He has no reflection. Trust the mirror."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Fine. Have a look."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Where were we? Exactly."],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["Only the real lanes are left.","The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["Some of this isn't real.","Break the mirrors."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["I just saw me over there."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
