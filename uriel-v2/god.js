// URIEL, version 2 (Archangels pack). Maps, goat, food, clock and lines: the Archangels pack's Figma file. Rules from its lo-fi spec
// (AI assumptions): he lights a dark maze; carry the light to the gate.
window.GOD = PACK.god({
  id: "uriel", figma: "Archangels/Uriel", name: "Uriel", pack: "Archangels", realm: "the dark garden", next: { href: "../kether-v2/", name: "Kether" },
  figmaNote: "RULE: the hard map has four flames; three are enough.",
  land: { path: "night-path", slow: "mud", hedge: "night" }, page: "#3a2408",
  halves: [{ id: "lamps", bar: "#7a4a0c", pill: "#402402", flash: "255,215,120" }, { id: "dark", bar: "#1a1428", pill: "#0a0614", flash: "120,100,170" }],
  pieces: {
    E: { role: "god", name: "Uriel", img: "uriel", h: 1.8, speed: .6, range: 8, light: 3.4, aura: { r: 3, fear: -50, wake: true, col: "255,205,110" } },
    M: { role: "mob", name: "the dark", h: 1, move: "stroll", speed: [1, 1.2, 1.4], range: 9, when: "dark", hide: true, ring: "figma", does: (K, g, o) => K.E.dist(g, K.hero) < 1.2 || K.all("Etk").some(q => (q.c !== "t" || q.used) && K.E.dist(q, g) < 3) ? false : K.hit(g, "scare", o), cool: 2.5, word: "hush", shoo: false },
    f: { role: "item", name: "flame", img: "flame", carry: true, to: "t", need: true, h: .9, light: 2.4, pop: "warm!", say: "Carry the flame to the gate. You can see further while you hold it." },
    t: { role: "spot", name: "the gate", img: "gate", h: 1.7, w: 1.8, light: (K, o) => 1.5 + (o.used || 0) * 1.2, pop: "light!", gave(K, o) { for (const q of [K.hero]) K.flags.fed = (K.flags.fed || 0) + 1; } },
    k: { role: "spot", name: "lamp", img: "flame", h: .7, light: 2.6 }
  },
  lock: { n: [2, 3, 3], what: "flames at the gate", shut: "The pen opens when the gate has enough light. Bring it the flames.", open: "The gate is alight, and so is the way home. The pen is open!" },
  step(K, dt) { const E = K.E, h = K.hero, c = K.carry ? 1 : 0, want = `${K.phase}${c}${K.flags.fed || 0}`; if (K.flags.dk !== want) { K.flags.dk = want; const r = (K.phase === "dark" ? 2.8 : 4.6) + c * 1.2 + (K.flags.fed || 0) * .3; K.dark(K.locked() || K.phase === "dark" ? { r: [r + .3, r, r - .3], a: K.phase === "dark" ? .88 : .6, tint: "12,6,26", fear: K.phase === "dark" ? [1, 2, 3][K.L.n] : 0 } : { r: [7, 7, 7], a: .3, tint: "40,24,10" }); }
    if (K.carry && (K.flags.drop = (K.flags.drop || 0) + dt) > 4.5 && K.all("k").length < 14) { K.flags.drop = 0; if (E.tileAt(h.x, h.y) === "floor" && !K.all("kt").some(q => E.dist(q, h) < 2.5)) { K.thing("k", Math.floor(h.x), Math.floor(h.y)); E.pop(h.x, h.y - .4, "lit"); } } },
  stop: { at: "M", range: 7, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Hush.", far: "I can hear me. Where am I?" },
  end: "Everyone is home, and he left a lamp on.",
  text: { goal: "Carry flames to the gate, one at a time. When it has enough light, the pen opens.", rule: "The garden is dark. While you carry a flame you see further, and you light a small lamp every few steps that keeps burning. When the dark closes in, goats outside the light get scared: listen for them calling." },
  rules: [["S", "Light: he lights a dark maze around him."], ["S", "Carry the light to the gate and pen the goats."], ["S", "The dark closes in to about 3 squares. Lamps you lit keep burning."], ["S", "Goats out of the light stand still and call."], "Two flames on easy and three on medium and hard. The hard map has four, so one is spare."]
});
