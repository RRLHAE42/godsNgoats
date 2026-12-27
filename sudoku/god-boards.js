// COPY of mahjong/boards.js (branch mahjong, 13eee2a, Dec 27), so both games wear the same god boards. The mahjong level owns it: change it
// there, then copy it here again with art/board and art/gods. look.js turns each line into a Sudoku board.
// One board per god, grouped by culture pack in the plan's order. To add a board, add a line; the picker and the game read this list.
//   edge / ground: a texture in art/board. deep: the colour laid over the ground so ivory tiles stand out. back: the tile's coloured back.
//   art: "full" = Kelly's portrait and the level's own hedge and floor; "portrait" = her portrait, with ground borrowed from the terrain pack;
//        "standin" = no art of hers yet, so a plain board with the god's name. AI assumption: the colours and which borrowed ground suits whom.
(root => {
  const B = (id, name, art, edge, ground, deep, back, draw) => ({ id, name, art, edge, ground, deep, back, draw });
  root.MJ_BOARDS = [
    { pack: "greek", boards: [
      B("persephone", "Persephone", "full", "f-hedge", "g-meadow", "#2a4d1c", "#d8567c"), B("hades", "Hades", "full", "f-thorns", "g-ash", "#2a1220", "#8b2338"),
      B("pan", "Pan", "full", "f-pan", "g-pan", "#3d3312", "#6d8f2a"), B("dionysus", "Dionysus", "full", "f-grape", "g-vine", "#3f1a3a", "#7d2f8f"),
      B("athena", "Athena", "full", "f-olive", "g-stone", "#25304a", "#2d5fa8"), B("hera", "Hera", "full", "f-hera", "g-grass", "#0c3b46", "#1c8f96")] },
    { pack: "egyptian", boards: [
      B("sobek", "Sobek", "full", "f-marsh", "g-stagnant", "#123a30", "#2f8a4c"), B("anubis", "Anubis", "portrait", "f-dry", "g-sand", "#3a2a10", "#c9921f", "floor and hedge for the necropolis, Ammit, the great scale"),
      B("ra", "Ra", "standin", "f-dry", "g-sand", "#57300c", "#e0901a", "Ra, the sun barque, a floor and a hedge"), B("isis", "Isis", "standin", "f-marsh", "g-water", "#0f3a4a", "#3f8fc4", "Isis, her kite, the hidden nest"),
      B("set", "Set", "standin", "f-dry", "g-sand", "#4d1710", "#c0452a", "Set, the sandstorm, the red desert floor")] },
    { pack: "mesopotamian", boards: [
      B("baal", "Baal", "full", "f-dry", "g-earth", "#331a2c", "#9a2a30"), B("inanna", "Inanna", "portrait", "f-dry", "g-stone", "#2f1b4d", "#7a49b8", "the seven gates, Ereshkigal, the galla"),
      B("dumuzi", "Dumuzi", "standin", "f-dry", "g-forest", "#3b3a14", "#9aa03a", "Dumuzi, his flock, the steppe"), B("enki", "Enki", "standin", "f-marsh", "g-water", "#0d3550", "#2b7fb5", "Enki, the sluice gate, the reed boat")] },
    { pack: "celtic", boards: [B("cernunnos", "Cernunnos", "full", "f-marsh", "g-forest", "#26331a", "#7a8a2c")] },
    { pack: "finnic", boards: [B("tapio", "Tapio", "full", "f-pine", "g-pine", "#16302c", "#2e7f74")] },
    { pack: "norse", boards: [B("thor", "Thor", "portrait", "f-winter", "g-stone", "#1c2f4d", "#3b76bd", "a floor and a hedge, his goats Tanngrisnir and Tanngnjostr")] },
    { pack: "slavic", boards: [B("veles", "Veles", "portrait", "f-forest", "g-pine", "#2c2140", "#7d559f", "a floor and a hedge, the world tree")] },
    { pack: "hindu", boards: [] },
    { pack: "andean", boards: [B("pachamama", "Pachamama", "full", "f-potato", "g-earth", "#4a2417", "#c4523c")] },
    { pack: "mesoamerican", boards: [
      B("ahpuch", "Ah Puch", "full", "f-xibalba", "g-ash", "#1f1433", "#6b3aa6"), B("quetzalcoatl", "Quetzalcoatl", "portrait", "f-forest", "g-water", "#0c3f38", "#1f9a80", "a floor and a hedge, his temple"),
      B("ixchel", "Ixchel", "portrait", "f-night", "g-water", "#1d2650", "#5b6fc4", "a floor and a hedge, her rabbit")] },
    { pack: "japanese", boards: [B("raijin", "Raijin", "portrait", "f-night", "g-stone", "#2b2036", "#b8324a", "a floor and a hedge, a storm cloud")] },
    { pack: "chinese", boards: [B("zhurong", "Zhurong", "portrait", "f-dry", "g-lava", "#4a1510", "#d8641a", "a floor and a hedge, his dragons")] },
    { pack: "polynesian", boards: [
      B("pele", "Pele", "portrait", "f-forest", "g-lava", "#40140f", "#d9482b", "a lava floor and a fern hedge"), B("tangaroa", "Tangaroa", "portrait", "f-forest", "g-water", "#0b3a4d", "#1f86a8", "a reef floor, a canoe")] },
    { pack: "persian", boards: [B("mithra", "Mithra", "portrait", "f-dry", "g-stone", "#33204d", "#b03a3a", "a cave floor, the bull")] },
    { pack: "steppe", boards: [B("tengri", "Tengri", "portrait", "f-dry", "g-grass", "#173a5c", "#3f8bd0", "the open steppe, a horse")] },
    { pack: "westafrican", boards: [
      B("oya", "Oya", "portrait", "f-dry", "g-earth", "#3b1a45", "#93398f", "a floor and a hedge, her buffalo"), B("anansi", "Anansi", "portrait", "f-forest", "g-earth", "#3f2a0d", "#dd8a16", "a web floor, the story box")] },
    { pack: "arctic", boards: [B("sedna", "Sedna", "portrait", "f-winter", "g-ice", "#17405a", "#3d8fb5", "a sea ice floor, a seal")] }
  ];
  // Kelly wants sensitivity readers before the living religions go out. Until then (AI assumption, one switch):
  //   - those packs' boards open in this test build, marked;  - their tiles are dealt only on those packs' boards, so the other boards are safe to ship;
  //   - Hindu has no board and no tile here at all.
  // When a pack has been read, set its last number to 0 in tools/pieces.py (PACKS) and run make-tiles.py.
  root.MJ_SHOW_STATUS = true;   // false hides the "waiting" and "stand-in" marks
})(typeof window === "undefined" ? globalThis : window);
