// ============================================================
//  PACHAMAMA, version 2: the potato terraces of the Andes. Three maps of its own (tools/packs/build.mjs, from the recipe in god.js).
//    #  hedge   .  path   P  pen, gate on the right   @  shepherd   g  goat   S  shrine   X  obstacle   F  fence (you hop it)
//    I  pushable wall   m  slow ground
//    0  pot0 (ground or wall)
//    1  pot1 (ground or wall)
//    2  pot2 (ground or wall)
//    3  pot3 (ground or wall)
//    4  pot4 (ground or wall)
//    E  Pachamama
//    A  Amaru
//  AI assumptions: the maps, the counts, the clock and every line except Kelly's premise ("Goats are dumb. The world is
//  dangerous. Get them home."). Kelly: "The goats get out because they want something dumb."
// ============================================================
window.LEVELS = [
  { n: 0, name: "The first terrace", difficulty: "Easy", time: 160,
    map: [
      "##############################################",
      "####...........22....11.33.XXg#....S.........#",
      "#PP.@..#.#4#########.##.#####.#I#I#I#I#.##A###",
      "#PP.........22.....#......E..mmm..#.....X....#",
      "######.###F###.#I#.###I#####I##.#X###.####.4##",
      "####.....Xg...S...g#Xg................Ig....g#",
      "##############################################"
    ] },
  { n: 1, name: "The potato steps", difficulty: "Medium", time: 190,
    map: [
      "################################################################",
      "####.....#......mmm.......S.#g.11......S....g..Ig......Xg...33X#",
      "#PP.@..#.##I####F####.#####.#####I#F##.###.###.##I###S#####.####",
      "#PP.......X......#22..11........Ig......X22....#X.......X..33.g#",
      "######.###.#.###.####I#.##4#I##.####.#4#####.###.##.##4##.#.####",
      "####..........Xg........gX....E......#mmmA................#...X#",
      "################################################################"
    ] },
  { n: 2, name: "The high terraces", difficulty: "Hard", time: 220,
    map: [
      "##################################################################################",
      "####............mmm.....33...IS......g......g....#g....g............#...g..S....g#",
      "#PP.@..#.########I#I####.#4#.########F####X#####.#######4###.#.####.######.#######",
      "#PP.....X...33...gX.#g.....X....X4g..........E...#11.......S...#.gX...A..33XX22#.#",
      "######.###.###.####.##4###X#I#.#.###.#######.#####.#F#X###.#I###.#####F#.#####.#.#",
      "####........11......#X...............4..S.22........A.mmmX.#..............22.....#",
      "##################################################################################"
    ] }
];
window.STORY = { premise: "Goats are dumb. The world is dangerous. Get them home.", goat: { name: "Llamas" }, food: { name: "potatoes" } };
window.SPEECH = {
  voices: {
    storyteller: {"row":"bottom","bg":"#f2e3a6","line":"#0b0805","pace":{"word":0.2,"gap":0.6},"sound":null},
    god: {"row":"top","bg":"#f6e8c4","line":"#7a4a12","faceBg":"#ffffff","pace":{"word":0.3,"gap":0.8},"sound":"low","faces":{"plain":["art/pachamama.png",0.2,0,0.6,0.4]}},
    foe: {"row":"top","bg":"#e4f0d0","line":"#3f6a1a","faceBg":"#ffffff","pace":{"word":0.2,"gap":0.6},"sound":"reed","faces":{"plain":["art/amaru.png",0.25,0.05,0.6,0.6]}},
    goat: {"row":"top","bg":"#ffffff","line":"#0b0805","faceBg":"#fbf6e6","pace":{"word":0.07,"think":0.7,"gap":0.5},"sound":"bleat","faces":{"blank":["art/llama.png",0.45,0.04,0.55,0.5],"scared":["art/llama-scared.png",0.45,0.04,0.55,0.5]}}
  },
  lines: {
    premise: {"who":"storyteller","text":["Goats are dumb. The world is dangerous.","Get them home."],"when":"the pen is shut (Kelly's words)"},
    sniff: {"who":"goat","face":"blank","text":["Sniff. Sniff. Is that... POTATOES?"],"when":"somebody smells something"},
    breed: {"who":"storyteller","text":["These are llamas.","They don't faint. They spit."],"when":"the gate loses; one faints at the bang"},
    hello: {"who":"god","face":"plain","text":["Eat, little ones.","I grow more every day."],"when":"the view runs ahead and meets Pachamama"},
    goal: {"who":"storyteller","text":["Find your goats. Get them home."],"when":"you take over"},
    run: {"who":"god","face":"plain","text":["Slow down and eat."],"when":"the first time you run"},
    shrine: {"who":"goat","face":"scared","text":["Wheeeee!"],"when":"the first goats a shrine sends home"},
    foe: {"who":"foe","face":"plain","text":["Ssss. Snack time?"],"when":"THE ONE STOP"},
    rule: {"who":"storyteller","text":["Amaru swallows llamas inside its ring.","Slip past while it's coiled up asleep."],"when":"right after, in the same stop"},
    turn: {"who":"god","face":"plain","text":["You look hungry. Catch!"],"when":"the first time the second half comes"},
    again: {"who":"god","face":"plain","text":["There's the sun."],"when":"the first time it ends"},
    far: {"who":"goat","face":"blank","text":["My ears are popping."],"when":"near the far end, with a goat following you"},
    home: {"who":"goat","face":"blank","text":["Home! What's for dinner?"],"when":"the first goat you walk into the pen"},
    end: {"who":"storyteller","text":["Goats are still dumb.","But they're home."],"when":"the end card"}
  }
};
