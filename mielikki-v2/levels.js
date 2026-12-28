// ============================================================
//  MIELIKKI, version 2: the honey wood. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    E  Mielikki
//    M  Otso
//    y  honey
//    h  honey tree
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "A short honey wood", difficulty: "Easy", time: 150,
    map: [
      "##############################################",
      "####...X#...g....g.#.......g.....#.....#g..h.#",
      "#PP.@..###..#####..#.##.##I.###.##.##.I###.###",
      "#PP......h...S#........g......X..M.....#.....#",
      "######.###.I#.##.I###.##.####.##.#.##I.#.##.##",
      "####....#.......E......mmmF.S....#......g...X#",
      "##############################################"
    ] },
  { n: 1, name: "The honey wood", difficulty: "Medium", time: 180,
    map: [
      "####################################################################",
      "####...#.....X...g..#....E.....F..h......#............#.....#...g..#",
      "#PP.@..##.I#.#.###.###I.##.###.#.##.##..###.##.#.##.####.##.#.###I.#",
      "#PP....#h....#......#......X...#S...#...g......#S.....g.mmm.#.....X#",
      "######.#.###.#.###.###.###.#.###.##.###..###..I##.###.#.###.#.####.#",
      "####.....g........S........#g......g........M..X.......mmm...h..g..#",
      "####################################################################"
    ] },
  { n: 2, name: "The long honey wood", difficulty: "Hard", time: 210,
    map: [
      "####################################################################################",
      "####...#...#g.....#........g......g..#....g.F....g.....#................#.....#.g..#",
      "#PP.@..#.###.##.####.##.#.###.##.##.##.##I.###.###.##.##.###.###.##.##.##.##I.###.##",
      "#PP....#.....h..S.......#...mmmX...S.#.........S.mmm...#.g...X..S.#.....F.X........#",
      "######.###.#.##.##I#.##.#.##.####.##.##.###.#.###.##.####.####.##.##.##.###.###.##.#",
      "####.......#...X...g.......E..#.....h.......#...#X..M.....h#.....g.........h..#..g.#",
      "####################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Finnish Landrace goats" }, food: { name: "honey" }, halves: [{"label":"Drowsy","secs":35},{"label":"Otso is hungry","secs":18}], ring: 2 };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#efe6fb","line":"#3d2a5a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"harp","faces":{"plain":["art/mielikki.png",0.22,0,0.56,0.5]}},
    foe: {"row":"top","bg":"#fbe3d6","line":"#8a2a14","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"growl","faces":{"plain":["art/otso-the-bear.png",0.2,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["../terrain/art/pack/goat-stand.png",0.45,0.04,0.55,0.5],"scared":["../terrain/art/pack/goat-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... HONEY?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are Finnish Landrace goats.","They are allergic to bees. They keep checking."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["You look tired.","Sit. Have a berry."],"when":"the view runs ahead and meets Mielikki"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Mmmmrrr. Honey?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Walk past him, never run.","Honey keeps him busy."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["Oh dear. He skipped breakfast."],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There. Everybody is friends."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["Something back there snores."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
