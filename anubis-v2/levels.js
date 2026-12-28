// ============================================================
//  ANUBIS, version 2: the Hall of Two Truths. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Anubis
//    A  Ammit
//    J  jackals
//    f  feather
//    H  the great scale
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The first tomb", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####.......XS..XXE...g#....g..S.....g.mmm..Xg#",
      "#PP.@..##.####.####.#I#I##.#I###.#I##I#f####.#",
      "#PP.........#X..........J..X.................#",
      "######.#I#.#####.##H.#####.##F##.###I#.###.###",
      "####......g....f.g...........f...#.A.........#",
      "##############################################"
    ] },
  { n: 1, name: "The hall of pillars", difficulty: "Medium", time: 180,
    map: [
      "##############################################################",
      "####............S.....X.....g....#.J...f....S....A..gX.......#",
      "#PP.@..##X######.#F#.####.##F#I#.##I#.###.#I##.######.###I##g#",
      "#PP......X..g..X.......#Emmm.....X....mmmX..#.........X#.....#",
      "######.###.#####.###.#####.#H#.######.####.##I###.###f####.#I#",
      "####........#....f..g..........S....g..JX.g.....g............#",
      "##############################################################"
    ] },
  { n: 2, name: "The weighing hall", difficulty: "Hard", time: 210,
    map: [
      "################################################################################",
      "####.........X...g...X..X..f....X.gXXg...S.I.J.....J......f.XX.....X...X.mmmg..#",
      "#PP.@..#F#.######.#####.###.###I#.###F##.####F#.######.###########g###A#####.###",
      "#PP........X#...................E................X......A.mmm#...........I.....#",
      "######.##.###.##I###.#####.###.#I####.####H#.####.######.###.###.#####.####.####",
      "####.................#.g...S...#......f......g...S..#g.....g..S...f..g.........#",
      "################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Baladi goats" }, food: { name: "honey bread" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/god.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/ammit.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... HONEY BREAD?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["Baladi goats.","They've never been judged before."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Everyone's heart is weighed here.","Even a goat's."],"when":"the view runs ahead and meets Anubis"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Heavy heart? Good."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Ammit eats goats inside its ring.","Walk right up to it and it backs off."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Now we weigh."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["Lighter than I expected."],"when":"the first time it ends"},
    open: {"who":"storyteller","text":["All weighed. The pen is open!"],"when":"the pen opens"},
    shut: {"who":"storyteller","text":["Not until the third weighing."],"when":"you bring goats to a shut pen"},
    far: {"who":"goat","face":"blank","text":["Are those... tombs?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
