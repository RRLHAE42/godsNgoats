// ============================================================
//  TLALOC, version 2: the rain god's hillside. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Tlaloc
//    M  the frost
//    j  good rain jar
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short hillside", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####....#....g..F.........g...#.g..#....#...g#",
      "#PP.@..I###.#.####.##.##.###.I##.####..##..###",
      "#PP......j..#....E.....#...S..#............X.#",
      "######.####.##.I#.##.####.###.##.I##I..##.##.#",
      "####...X..g..S..#.....X........M..mmm...#j..g#",
      "##############################################"
    ] },
  { n: 1, name: "The hillside", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#........j.......#...g......F..j....g...#...g.....j#.....g.#",
      "#PP.@..##.###.###.##.##.####.###.##.##.##.#.###.##.##.####.#.###..##",
      "#PP........X..#.S........#.......X........#M....#...mmm#...........#",
      "######.##.##.I#.###.###.##.I##.##.###.##.I##.##.###.##.##.#I##.###.#",
      "####......g...g...#..E.......#..Smmmg.....X......S............X..g.#",
      "####################################################################"
    ] },
  { n: 2, name: "The long hillside", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#....#..g.#j....g....#....#....#j....g#.g....#.......X............#X..#...g.#",
      "#PP.@..###.###..###.##.#.##.#.##.###..##.##.##.####.##.##.##.##.###.####.##I.#.###.#",
      "#PP.........#....S...X.#...E........g.F...........S.#..j.........S#......#....j....#",
      "######.###.##I..####..###.#.#X.####..###.##I.###.##.###.##.##.###.##.##.####.##..###",
      "####...#g........#...mmm....#..S.........mmm....X.....M....F.g.....g...........g...#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "San Clemente goats" }, food: { name: "beans" }, halves: [{"label":"Good rain","secs":30},{"label":"Another jar","secs":18}], ring: 1.6 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/tlaloc.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#dceef6","line":"#1c4a66","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/four-jars.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... BEANS?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are San Clemente goats.","They love rain. They hate being wet."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Four jars.","Three are bad."],"when":"the view runs ahead and meets Tlaloc"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Which jar was the nice one?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["The pen is only open in good rain. In bad","weather, break a jar to bring the rain back."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Whoops. Wrong jar."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Ah. THAT one."],"when":"the first time it ends"},
    shut: {"who":"storyteller","text":["Not in this weather. Break a jar!"],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["Is it going to rain?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
