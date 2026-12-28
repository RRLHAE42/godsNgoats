// DUMUZI, version 2 (Mesopotamian pack). From the lo-fi spec and the first build (AI assumptions): the shepherd god's song gathers
// goats; the fold takes half the herd in spring and the rest below, where his sister Geshtinanna takes his place and galla roam.
const half = K => Math.ceil(K.goats.length / 2), home = K => K.goats.filter(g => g.st === "saved" || g.st === "shrine").length;
window.GOD = PACK.god({
  id: "dumuzi", name: "Dumuzi", pack: "Mesopotamian", realm: "the spring steppe of Uruk", breed: "Kurdish goats", next: { href: "../enki-v2/", name: "Enki" },
  land: { path: K => K.phase === "below" ? "ash-path" : "grass-path", slow: "mud", hedge: "dry" }, page: "#4a5a24",
  halves: [{ id: "spring", label: "Spring", secs: [26, 24, 22], bar: "#4a6a1c", pill: "#28400a", flash: "220,250,150" }, { id: "below", label: "Below", secs: [22, 23, 24], bar: "#3a2a3e", pill: "#1e1422", flash: "170,120,190", tint: "rgba(50,20,60,.16)" }],
  pieces: {
    E: { role: "god", name: "Dumuzi", face: "dumuzi", label: K => K.phase === "below" ? "Geshtinanna" : "Dumuzi", img: { idle: K => K.phase === "below" ? "geshtinanna" : "dumuzi" }, h: 1.6, speed: .7, range: 8, aura: { r: 2.2, fear: -50 } },
    f: { role: "spot", name: "sheepfold", img: "sheepfold", h: 1.1, w: 1.5, solid: true, aura: { r: 1.8, fear: -20, hide: true } },
    D: { role: "mob", name: "galla", img: "galla", h: 1.15, w: 1.7, move: "hunt", when: "below", hide: true, speed: [1, 1.15, 1.3], sight: [3, 3.6, 4], range: 6, ring: .9, does: "scatter", cool: 2.5, word: "boo" }
  },
  art: { geshtinanna: "geshtinanna", dumuzi: "dumuzi" },
  shut: K => K.phase === "spring" && home(K) >= half(K) && !K.flags.flip, lock: { what: "", shut: "The fold is full until the season turns. The rest go home from below.", open: "" },
  chip: K => K.phase === "spring" && home(K) >= half(K) && !K.flags.flip ? "The fold is full until Below" : null,
  turn(K, id, first) { if (id === "below" && !first) { K.flags.flip = 1; K.say("The galla came for Dumuzi. His sister sings in his place."); } K.flags.song = 5; },
  step(K, dt) { if ((K.flags.song -= dt) <= 0) { K.flags.song = K.lv([14, 16, 18]); const o = K.one("E"); K.E.popBig(o.x, o.y, "la la"); for (const g of K.near(o, 8)) { K.calm(g, 60); if (g.st !== "follow") { K.lead(g, o, 6); g.tag = "la la"; } } } },
  stop: { at: "D", range: 4.5, through: true }, food: { name: "barley", color: "#d8b24a" },
  maze: { seed: 127, style: "rings", names: ["The spring pasture", "Half a year up", "Half a year down"], w: [46, 64, 82], x: [6, 9, 12], place: { E: { at: [.35, .55] }, f: { n: [1, 2, 2], at: [.3, .9], solid: true }, D: { n: [1, 2, 3], at: [.45, .95] } } },
  lines: { breed: "Kurdish goats.|Soft wool. Softer heads.", hello: "A fellow shepherd!|Here, I'll sing.", foe: "Where's Dumuzi?", rule: "The galla scatter your goats. Walk right up to one and it backs off.", turn: "It's their half of the year.", again: "Spring again. Listen.", shut: "The fold is full until the season turns.", far: "I can still hear the song." },
  end: "Everyone is home, in both halves of the year.",
  text: { goal: "The fold takes half your herd in spring. The rest go home once the world turns.", rule: "Dumuzi's song calls loose goats to his side. Below, his sister sings for him and the galla scatter your goats." },
  rules: [["S", "Dumuzi's song calms your goats and calls the loose ones to him."], ["S", "In spring the pen takes half the herd. When the year turns, Geshtinanna takes his place, the galla roam, and the pen takes the rest."], "He sings every 14 to 18 seconds."]
});
