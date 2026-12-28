// ============================================================
//  URIEL, version 2: the dark garden. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Uriel
//    M  the dark
//    f  flame
//    t  the gate
//    k  lamp
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short dark garden", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####..g.#.mmm....#g.......#g...#....#....g...#",
      "#PP.@..##.##.##I.#.###.##.##.I##.##.##..###.I#",
      "#PP..........F...#...#.X....S..#......X......#",
      "#######.##.#I##.###.##.##.##.###..#I#.####.#t#",
      "####..f.#..X..E..S.......g#.......M.#..g..f..#",
      "##############################################"
    ] },
  { n: 1, name: "The dark garden", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####....#...X.........#...#X.....#.g..#......#..g........#...f...g.#",
      "#PP.@..###..#I..####.##I#.##.###.#.##.#I.##.###.##.##.##.#.##.#.##.#",
      "#PP.....#f.......S#...#.E......S.F.......mmm.#S..X....mmm#....X....#",
      "######.###.#.#.##.#.###.####.###.###.##.###.##.##.###.##.#t.###I#..#",
      "####.......g.#..g......g..#......f....#g..M.........#.........#.g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long dark garden", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#..g.#....g.mmm........E....F......#......#..g#....g.F.....X#........f..#.g.#",
      "#PP.@..##..##X#.###.##.###.##.#.##.###.##.##.##.####.#.##.#####.##.#.##.##I.#t.##.##",
      "#PP.....f...#...S.#...........#S...f........g...S#.....f.......S........#......#...#",
      "######.##.I###.##.###.##.#.##.###..#.###.###.I##.##.###.##.###.##.####..###.##.###.#",
      "####...............mmm...#g.....g..#X.........X......#M............#g.....X.......g#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Anglo-Nubian goats" }, food: { name: "fig tart" }, halves: [{"label":"Lamplight","secs":30},{"label":"The dark closes in","secs":18}], ring: 1.2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/uriel.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl"},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... FIG TART?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Anglo-Nubian goats.","Scared of the dark. Also of lamps."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Here.","Take some light. I have plenty."],"when":"the view runs ahead and meets Uriel"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Hush."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Goats out of the light stand still and call.","Follow the sound."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Dark now. Keep the flame close."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["See? It was only dark."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["I can hear me. Where am I?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
