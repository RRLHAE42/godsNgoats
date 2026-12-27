// One board per god, grouped by culture pack in the plan's order. To add a board, add a line; the picker and the game read this list.
//   edge / ground: a texture in art/board, always from that god's own level (Kelly's rule, Dec 27); null = none drawn yet, so the board is plain, in the god's own colours.
//   deep: the colour laid over the ground so ivory tiles stand out. back: the tile's coloured back.
//   art: "full" = Kelly's portrait and the level's own hedge and floor; "portrait" = her portrait, plain board; "standin" = no art of hers yet: plain board, the god's name, sketched tiles.
//   draw: what's still to draw for this board. AI assumption: the colours.
(root => {
  const B = (id, name, art, edge, ground, deep, back, draw) => ({ id, name, art, edge, ground, deep, back, draw });
  root.MJ_BOARDS = [
    { pack: "greek", boards: [
      B("persephone", "Persephone", "full", "edge-persephone", "ground-persephone", "#2a4d1c", "#d8567c"), B("hades", "Hades", "full", "edge-hades", "ground-hades", "#2a1220", "#8b2338"),
      B("pan", "Pan", "full", "edge-pan", "ground-pan", "#3d3312", "#6d8f2a"), B("dionysus", "Dionysus", "full", "edge-dionysus", "ground-dionysus", "#3f1a3a", "#7d2f8f"),
      B("athena", "Athena", "full", "edge-athena", "ground-athena", "#25304a", "#2d5fa8"), B("hera", "Hera", "full", "edge-hera", "ground-hera", "#0c3b46", "#1c8f96")] },
    { pack: "egyptian", boards: [
      B("sobek", "Sobek", "full", "edge-sobek", "ground-sobek", "#123a30", "#2f8a4c"), B("anubis", "Anubis", "portrait", null, null, "#3a2a10", "#c9921f", "floor and hedge for the necropolis, Ammit, the great scale"),
      B("ra", "Ra", "standin", null, null, "#57300c", "#e0901a", "Ra, the sun barque, a floor and a hedge"), B("isis", "Isis", "standin", null, null, "#0f3a4a", "#3f8fc4", "Isis, her kite, the hidden nest"),
      B("set", "Set", "standin", null, null, "#4d1710", "#c0452a", "Set, the sandstorm, the red desert floor")] },
    { pack: "mesopotamian", boards: [
      B("baal", "Baal", "full", "edge-baal", "ground-baal", "#331a2c", "#9a2a30"), B("inanna", "Inanna", "portrait", null, null, "#2f1b4d", "#7a49b8", "the seven gates, Ereshkigal, the galla"),
      B("dumuzi", "Dumuzi", "standin", null, null, "#3b3a14", "#9aa03a", "Dumuzi, his flock, the steppe"), B("enki", "Enki", "standin", null, null, "#0d3550", "#2b7fb5", "Enki, the sluice gate, the reed boat")] },
    { pack: "celtic", boards: [B("cernunnos", "Cernunnos", "full", "edge-cernunnos", "ground-cernunnos", "#26331a", "#7a8a2c")] },
    { pack: "finnic", boards: [B("tapio", "Tapio", "full", "edge-tapio", "ground-tapio", "#16302c", "#2e7f74")] },
    { pack: "norse", boards: [B("thor", "Thor", "portrait", null, null, "#1c2f4d", "#3b76bd", "a floor and a hedge, his goats Tanngrisnir and Tanngnjostr")] },
    { pack: "slavic", boards: [B("veles", "Veles", "portrait", null, null, "#2c2140", "#7d559f", "a floor and a hedge, the world tree")] },
    { pack: "hindu", boards: [] },
    { pack: "andean", boards: [B("pachamama", "Pachamama", "full", "edge-pachamama", "ground-pachamama", "#4a2417", "#c4523c")] },
    { pack: "mesoamerican", boards: [
      B("ahpuch", "Ah Puch", "full", "edge-ahpuch", "ground-ahpuch", "#1f1433", "#6b3aa6"), B("quetzalcoatl", "Quetzalcoatl", "portrait", null, null, "#0c3f38", "#1f9a80", "a floor and a hedge, his temple"),
      B("ixchel", "Ixchel", "portrait", null, null, "#1d2650", "#5b6fc4", "a floor and a hedge, her rabbit")] },
    { pack: "japanese", boards: [B("raijin", "Raijin", "portrait", null, null, "#2b2036", "#b8324a", "a floor and a hedge, a storm cloud")] },
    { pack: "chinese", boards: [B("zhurong", "Zhurong", "portrait", null, null, "#4a1510", "#d8641a", "a floor and a hedge, his dragons")] },
    { pack: "polynesian", boards: [
      B("pele", "Pele", "portrait", null, null, "#40140f", "#d9482b", "a lava floor and a fern hedge"), B("tangaroa", "Tangaroa", "portrait", null, null, "#0b3a4d", "#1f86a8", "a reef floor, a canoe")] },
    { pack: "persian", boards: [B("mithra", "Mithra", "portrait", null, null, "#33204d", "#b03a3a", "a cave floor, the bull")] },
    { pack: "steppe", boards: [B("tengri", "Tengri", "portrait", null, null, "#173a5c", "#3f8bd0", "the open steppe, a horse")] },
    { pack: "westafrican", boards: [
      B("oya", "Oya", "portrait", null, null, "#3b1a45", "#93398f", "a floor and a hedge, her buffalo"), B("anansi", "Anansi", "portrait", null, null, "#3f2a0d", "#dd8a16", "a web floor, the story box")] },
    { pack: "arctic", boards: [B("sedna", "Sedna", "portrait", null, null, "#17405a", "#3d8fb5", "a sea ice floor, a seal")] }
  ];
  // Kelly wants sensitivity readers before the living religions go out. Until then (AI assumption, one switch):
  //   - those packs' boards open in this test build, marked. No god's tiles show on another god's board, so the other boards are safe to ship without them;
  //   - Hindu has no board and no tile here at all.
  // When a pack has been read, set its last number to 0 in tools/pieces.py (PACKS) and run make-tiles.py.
  root.MJ_SHOW_STATUS = true;   // false hides the "waiting" and "stand-in" marks
})(typeof window === "undefined" ? globalThis : window);
