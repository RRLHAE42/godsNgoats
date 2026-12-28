// ============================================================
//  AH PUCH, version 2: the road down through Xibalba. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Ah Puch
//    O  the owl
//    s  scorpions (ground or wall)
//    i  cold (ground or wall)
//    b  bats (ground or wall)
//    d  root door
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The black road", difficulty: "Easy", time: 150,
    map: [
      "################################################",
      "####........#X....bdX.......iii....gX.Smmm..gXX#",
      "#PP.@..####.####.##I###I##.#####.###.###.###I###",
      "#PP.....sss...S..b...I...E..O.#g.X.............#",
      "######.##.##F##.###.##I#.#I##.####.####.###.#I##",
      "####....g............g......g............Id...X#",
      "################################################"
    ] },
  { n: 1, name: "The house of bats", difficulty: "Medium", time: 180,
    map: [
      "##################################################################",
      "####....mmm....sssXS.......X...E.XX.O...S...Ig......iiig#........#",
      "#PP.@..####.#####.####.#####.##I##.###.#I#######.###.#####.###X#F#",
      "#PP.........#.......b..b.gmmm.....g.......iii..X.dX......S......g#",
      "######.###X#####.#I###.######.###I#.#I#I#.####F#.###.#########.###",
      "####.......Xg.b.....d#..sss....g#...................g............#",
      "##################################################################"
    ] },
  { n: 2, name: "Nine steps down", difficulty: "Hard", time: 210,
    map: [
      "##################################################################################",
      "####.......X#..iii.....XXXX.g..#d....g.X.E....bO....X.iii.....Xd...#......g......#",
      "#PP.@..##X######.#####F#####.####.###.##I#.##I#.###I##.######.###.#####.###.######",
      "#PP.....XmmmX..bsssg...sss.................#....X..S...g..g........g......iii....#",
      "######.##.######.####.###.#F##g######.###.######g##I#.######.###b#F#.#####.#####I#",
      "####..................#S..b.........sss...S....mmm.....#.......b........S.......g#",
      "##################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Xibalba goats" }, food: { name: "tamales" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#e9dcf4","line":"#4a2a6a","faceBg":"#ffffff","pace":{"word":0.32,"gap":0.9},"sound":"low","faces":{"plain":["art/ahpuch.png",0.2,0,0.6,0.4]}},
    foe: {"row":"top","bg":"#e6e0ee","line":"#33234a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"reed","faces":{"plain":["art/owl.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["art/goat-idle.png",0.45,0.04,0.55,0.5],"scared":["art/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... TAMALES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Xibalba goats.","They look tougher than they are."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Everyone comes here","in the end."],"when":"the view runs ahead and meets Ah Puch"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["What's the hurry?"],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Hoo."],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["The owl carries goats off.","Stand right by your goat and it gives up."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["The owl's hour."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["She's resting."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Whose bones are those?"],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
