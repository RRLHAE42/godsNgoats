// THE MORRIGAN, version 2 (Celtic pack). Maps, goat, food, clock and lines: the Celtic pack's Figma file. Rules from its lo-fi spec
// (AI assumptions): crow, eel, wolf and red heifer are all her; the washer at the ford makes goats faint.
window.GOD = PACK.god({
  id: "morrigan", figma: "Celtic/Morrigan", name: "The Morrigan", pack: "Celtic", realm: "the three fords", next: { href: "../brigid-v2/", name: "Brigid" },
  land: { path: "grass-path", slow: "shallow-water", slowKind: "water-partial", hedge: "forest" }, page: "#3a1a24",
  halves: [{ id: "crow", bar: "#3a2a3e", pill: "#1e1422", flash: "200,170,220" }, { id: "wolf", bar: "#5a1a28", pill: "#340a14", flash: "230,90,110", tint: "rgba(90,26,40,.14)" }],
  walls: { columns: ["ford-tiles", "../terrain/art/kit/boulder.png"] },
  art: { morrigan: "morrigan" },
  pieces: {
    E: { role: "god", name: "The Morrigan", img: { idle: K => K.phase === "wolf" ? "wolf" : "morrigan" }, face: "morrigan", h: 1.6, speed: .8, range: 8 },
    M: { role: "mob", name: "the washer", img: "washer", h: 1.3, w: 1.6, move: "still", ring: "figma", does: "faint", cool: 5, shoo: false },
    c: { role: "mob", name: "crow", img: "crow", h: .8, w: 1.3, move: "fly", when: "crow", hide: true, every: [15, 12, 9], first: 8, speed: 3.6, does: "scatter", cry: "caw!" },
    o: { role: "mob", name: "eel", img: "eel", h: .6, w: 1.5, move: "stroll", speed: .5, range: 1, ring: .8, does: (K, g) => { K.hold(g, 1.8, "tripped"); return true; }, cool: 3, word: "splash", shoo: false },
    H: { role: "mob", name: "red heifer", img: "red-heifer", h: 1.05, w: 1.7, move: "stroll", speed: 1, range: 7, shoo: false, lure: { r: 2.8, secs: [4, 5, 6], every: 16, first: 9, word: "moo" } },
    w: { role: "mob", name: "wolf", img: "wolf", h: .9, w: 1.7, move: "lap", speed: [2.6, 3, 3.4], ring: .9, does: "scatter", cool: .5, word: "grr", shoo: false }
  },
  turn(K, id, first) { if (first) return; if (id === "wolf") { const ys = [1, 3, 5].sort((a, b) => Math.abs(a + .5 - K.hero.y) - Math.abs(b + .5 - K.hero.y)); for (let i = 0; i < K.lv([1, 2, 3]); i++) { const s = K.randomPath((x, y) => y === ys[i] && Math.abs(x - K.hero.x) > 5 && Math.abs(x - K.hero.x) < 14); const o = K.thing("w", Math.floor(s.x), Math.floor(s.y)); o.dir = s.x > K.hero.x ? -1 : 1; } } else K.all("w").forEach(o => { K.E.puff(o.x, o.y); K.gone(o); }); },
  stop: { at: "M", range: 4.5 }, food: { color: "#7ab04a" },
  maze: { place: { H: { at: [.45, .8] } } },
  lines: { foe: "Whose washing is this? Yours, maybe.", far: "Is that crow following us?" },
  end: "Everyone is home. She saw it coming.",
  text: { goal: "Cross the fords, gather your goats and bring them back.", rule: "The Morrigan is every animal here. The crow scatters stray goats, the eel trips them, the heifer leads them off, and when she turns wolf she runs the lanes. Goats faint near the washer." },
  rules: [["S", "She changes shape: crow, eel, wolf and red heifer, each with its own trick."], ["S", "Goats near the washer at the ford faint."], "The wolf runs one lane on easy, two on medium and three on hard. The heifer leads goats off for 4 to 6 seconds."]
});
