// INANNA, version 2 (Mesopotamian pack). From the lo-fi spec and the first build (AI assumptions): seven gates on the road down to
// Kur, each takes something from you; Ereshkigal's throne at the bottom; the galla rise; walking back up returns it all.
const TAKEN = ["crown", "lapis necklace", "twin beads", "breastplate", "gold ring", "measuring rod", "royal robe"];
const depth = K => K.all("G").filter(g => g.x < K.hero.x - .3).length;
window.GOD = PACK.god({
  id: "inanna", name: "Inanna", pack: "Mesopotamian", realm: "the seven gates of Kur", breed: "Iraqi black goats", next: { href: "../dumuzi-v2/", name: "Dumuzi" },
  land: { path: K => K.flags.deep >= 4 ? "ash-path" : "sand-path", slow: "underworld-mud", hedge: "night" }, page: "#3a2440",
  halves: [{ id: "quiet", label: "Kur sleeps", secs: [20, 18, 16], bar: "#5a3a5e", pill: "#311c36", flash: "230,180,240" }, { id: "stir", label: "The galla stir", secs: [12, 14, 16], bar: "#4a1420", pill: "#2a0810", flash: "220,80,100", tint: "rgba(120,20,40,.1)" }],
  walls: { columns: ["kur-tiles", "../terrain/art/kit/boulder-ash.png"] },
  pieces: {
    E: { role: "god", name: "Inanna", img: "god", h: 1.8, speed: .5, range: 5, aura: { r: 2.4, fear: -40 } },
    G: { role: "spot", name: "gate", img: "seven-gates", h: 1.3, w: 1.5, solid: true },
    T: { role: "spot", name: "Ereshkigal's throne", img: "kur-tiles", h: 1.1, w: 1.5, visit: true, r: .8, pop: "the throne!", got(K) { K.flags.up = 1; } },
    D: { role: "mob", name: "galla", img: "galla-demons", h: 1.1, w: 1.7, move: "hunt", when: K => K.phase === "stir" || K.flags.up, hide: true, speed: [1, 1.15, 1.3], sight: [3, 3.6, 4.2], range: 6, ring: .9, does: "scatter", cool: 2.5, word: "boo" }
  },
  lock: { what: "throne reached", shut: "The pen opens once you've been down to the throne of Kur.", open: "You touched the throne. The pen is open. Now climb back up!" },
  init(K) { K.flags.deep = 0; },
  step(K, dt) { const d = depth(K), was = K.flags.deep, E = K.E; if (d !== was) { K.flags.deep = d; const up = d < was, it = TAKEN[up ? d : d - 1]; if (it && !K.flags["t" + (up ? "u" : "d") + it]) { K.flags["t" + (up ? "u" : "d") + it] = 1; E.popBig(E.hero.x, E.hero.y - .5, (up ? "+ " : "- ") + it); } E.shake = .08; K.dark(d < 3 ? null : { r: [0, 0, 0, 5.4, 4.6, 3.9, 3.3, 2.8][d], a: .35 + d * .07, tint: "34,8,28" }); }
    for (const g of K.goats) if (K.out(g) && g.st !== "fainted") { const f = K.all("G").filter(q => q.x < g.x).length * K.lv([4, 6, 8]); if (g.fear < f) g.fear = Math.min(f, g.fear + 20 * dt); } },
  chip: K => (K.flags.deep ? `${K.flags.deep} of 7 gates down` : "Above ground") + (K.locked() ? ", pen shut" : ", pen open"),
  stop: { at: "GD", range: 3.4, through: true }, food: { name: "date syrup cakes", color: "#7a3a1a" },
  maze: { seed: 113, style: "zigzag", names: ["The road down", "The seven gates", "Ereshkigal's house"], w: [50, 66, 84], x: [4, 6, 9], place: { E: { at: [.17, .24] }, G: { n: 7, at: [.26, .9], solid: true, apart: 3 }, T: { at: [.93, 1] }, D: { n: [1, 2, 3], at: [.6, .95] } } },
  voice: { foe: { bg: "#f3dfe6", line: "#5a1428" } },
  lines: { breed: "Iraqi black goats.|They go down stairs without asking why.", hello: "I went down there once.|It cost me my crown.", foe: "Leave something at the gate.", rule: "Each gate takes something, and the light goes with it. Goats get more nervous the deeper they are.", turn: "Do you hear them waking?", again: "Quiet again. Move.", open: "The throne! Now climb back up.", shut: "Go down to the throne first.", far: "I'd like my light back, please." },
  end: "Everyone came back up. Even Inanna's impressed.",
  text: { goal: "Go down through the seven gates to the throne to open the pen, then climb back up.", rule: "Each gate takes something from you, and it gets darker and scarier the deeper you go. Climbing up gives it all back. The galla scatter your goats." },
  rules: [["S", "Seven gates on the road down. Each takes one of Inanna's treasures and some of the light; walking back up returns it."], ["S", "The throne at the bottom opens the pen, and wakes the galla for good."], "The deeper a goat is, the more scared it stays."]
});
