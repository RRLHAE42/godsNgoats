// BABA YAGA, version 2 (Slavic pack). Maps, goat, food, clock and lines: the Slavic pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): say the old words to the hut, pass her test, earn the skull lantern; the hut walks; she sweeps paths away.
window.GOD = PACK.god({
  id: "babayaga", figma: "Slavic/Baba Yaga", name: "Baba Yaga", pack: "Slavic", realm: "Baba Yaga's forest", next: { href: "../pachamama-v2/", name: "Pachamama" },
  land: { path: "pine-path", slow: "mud", hedge: "forest" }, page: "#2a2a24",
  halves: [{ id: "sits", bar: "#3a3a24", pill: "#1c1c0c", flash: "225,225,160" }, { id: "walks", bar: "#4a1f2e", pill: "#280a16", flash: "240,130,160", tint: "rgba(70,20,40,.14)" }],
  pieces: {
    E: { role: "god", name: "Baba Yaga", img: "baba-yaga", h: 1.7, speed: .5, range: 6, when: "sits", hide: true, aura: { r: 2, fear: 16, col: "150,120,90" } },
    M: { role: "mob", name: "the flying mortar", img: "mortar-and-broom", h: 1.5, w: 1.8, move: "fly", when: "walks", hide: true, speed: [2, 2.3, 2.6], ring: [1.2, 1.5, 1.8], does: "scare", cool: 1.5, word: "swish", shoo: false, brain(K, o, dt) { if (E3(K, o)) K.fly(o, { x: K.hero.x - K.hero.face * 1.2, y: K.hero.y }, K.lv([1.7, 2, 2.3]), dt); o.sw = (o.sw == null ? 2.5 : o.sw) - dt; if (o.sw <= 0) { o.sw = K.lv([5, 4, 3]); if (K.reshape(1, { x: o.x, y: o.y, r: 4 }).length) K.E.pop(o.x, o.y, "swept"); } if (o.rest <= 0) for (const g of K.near(o, K.lv([1.2, 1.5, 1.8]))) if (K.hit(g, "scare", o)) { o.rest = 1.5; o.act = .6; break; } return true; } },
    u: { role: "spot", name: "chicken-leg hut", img: "chicken-leg-hut", h: 1.7, w: 1.8, r: 1.5, visit: true, work: [1.5, 2, 2.5], pop: "it turned!", say: "\"Little hut, turn your back to the forest and your front to me.\" It did. The skull lanterns are yours.", got(K) { K.flags.pass = 1; } },
    b: { role: "spot", name: "bone fence", img: "bone-fence", h: .9, w: 1.4, aura: { r: 1.1, fear: [30, 36, 42], hide: true } },
    s: { role: "spot", name: "skull lantern", img: "skull-lantern", h: 1.1, light: 3, near(K, o, dt) { for (const g of K.near(o, 2)) g.fear = K.flags.pass ? Math.max(0, g.fear - 50 * dt) : Math.min(96, g.fear + 34 * dt); } }
  },
  lock: { what: "test passed", shut: "The pen opens when you've passed her test. Say the words to the hut.", open: "You passed. Skull lanterns light the way to the pen!" },
  step(K, dt) { const h = K.one("u"); if (!h || h.used || K.phase !== "walks") { if (h) h.mv = false; return; } if (K.E.dist(h, K.hero) < 1.6) { h.mv = false; return; } if (!h.home) h.home = K.E.homeAround(h, 8); K.E.stroll(h, .9, dt, h.home); h.mv = true; },
  turn(K, id) { const l = K.flags.pass && id === "walks"; if (id === "walks" && !l) K.dark({ r: [4, 3.6, 3.2], a: .5, tint: "20,14,24" }); else K.dark(null); },
  stop: { at: "Mu", range: 4, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "I smell somebody's goat!", far: "That house has feet." },
  end: "Everyone is home. The hut waved, sort of.",
  text: { goal: "Find the hut on chicken legs and stand by it while you say the old words. Then the pen opens.", rule: "At times the hut gets up and walks, and Baba Yaga flies after you, frightens goats and sweeps paths away. Skull lanterns scare goats until you've passed her test, then they calm them." },
  rules: [["S", "Say the old words to make the hut face you, and pass her test as Vasilisa did."], ["S", "Her hut walks around the map. She sweeps away paths behind her; nobody is ever cut off."], ["S", "Goats are afraid of the skull lanterns until they're yours."], "The hut holds still when you come close."]
});
function E3(K, o) { return K.E.dist(o, K.hero) > .4; }
