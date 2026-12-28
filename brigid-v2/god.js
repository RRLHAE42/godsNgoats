// BRIGID, version 2 (Celtic pack). Maps, goat, food, clock and lines: the Celtic pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): carry her flame to the hearth; it melts frost; wells give kids; the Cailleach freezes the land.
window.GOD = PACK.god({
  id: "brigid", figma: "Celtic/Brigid", name: "Brigid", pack: "Celtic", realm: "the hill road at Imbolc", next: { href: "../tapio-v2/", name: "Tapio" },
  land: { path: K => K.phase === "frost" ? "snow-path" : "meadow-path", slow: "mud", hedge: "meadow" }, page: "#2c4a34",
  halves: [{ id: "thaw", bar: "#2f5a34", pill: "#16331a", flash: "190,240,170" }, { id: "frost", bar: "#3a5a7a", pill: "#1c3148", flash: "190,220,250", tint: "rgba(120,170,220,.14)" }],
  pieces: {
    E: { role: "god", name: "Brigid", img: "brigid", h: 1.6, speed: .5, range: 6, aura: { r: 2.4, fear: -50, wake: true, col: "255,170,70" } },
    M: { role: "mob", name: "the Cailleach", img: "the-cailleach", h: 1.6, move: "stroll", speed: [.8, .9, 1], range: 8, ring: "figma", does: "freeze", cool: 4, word: "brr", shoo: false, when: "frost", hide: true },
    f: { role: "item", name: "her flame", img: "flame", h: .9, carry: true, to: "h", need: true, pop: "warm!", say: "Carry the flame to the hearth. It melts frost on the way." },
    h: { role: "spot", name: "the hearth", img: "forge", h: 1.2, w: 1.5, r: 1, pop: "the fire is lit!", light: 3, gave(K) { K.flags.lit = 1; } },
    w: { role: "spot", name: "holy well", img: "well", h: 1.1, w: 1.4, r: 1, enter(K, o) { if (o.dry > K.E.time || !K.flock.length) return; o.dry = K.E.time + 30; const n = K.lv([2, 1, 1]); for (let i = 0; i < n; i++) K.after(.4 + i * .4, K => { const g = K.add(o.x, o.y, { kid: 1 }); K.join(g); K.E.pop(o.x, o.y, "meh!"); }); if (K.seenOnce("kid")) K.say("A drink from Brigid's well, and there's a new kid in the herd."); } },
    q: { role: "tile", tile: "drift", kind: "fence", floor: "snow-path", img: "frost", fill: true, tint: "rgba(170,215,245,.85)" }
  },
  lock: { what: "hearth lit", shut: "The pen opens when Brigid's flame is on the hearth.", open: "The hearth is lit. The pen is open!" },
  turn(K, id, first) { if (first) return; if (id === "frost") { let n = K.lv([5, 9, 13]); for (let t = 0; t < 200 && n > 0; t++) { const s = K.randomPath((x, y) => x > 8 && Math.hypot(x + .5 - K.hero.x, y + .5 - K.hero.y) > 2), i = K.E.idx(s.x, s.y); if (K.E.grid[i] === "floor" && !K.goats.some(g => K.E.dist(g, s) < 1) && !K.things.some(o => K.E.dist(o, s) < .8)) { K.E.grid[i] = "drift"; n--; } } K.fields = {}; if (K.seenOnce("drift")) K.say("Frost blocks the goats. Stand by it and it melts, faster with the flame."); } else K.retile(t => t === "drift", "floor"); },
  step(K, dt) { const E = K.E, warm = K.flags.lit || (K.carry && K.carry.c === "f"); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = Math.floor(E.hero.x) + a, y = Math.floor(E.hero.y) + b, i = y * E.W + x; if (E.grid[i] === "drift") { const m = K.flags.melt ||= {}; m[i] = (m[i] || 0) + dt; if (m[i] > (warm ? .15 : .9)) { E.grid[i] = "floor"; delete m[i]; K.fields = {}; E.puff(x + .5, y + .5, 5, .8); E.pop(x + .5, y + .5, "drip"); } } } },
  eats: ["drift"], stop: { at: "M", range: 11, through: true }, food: { color: "#d8a85a" },
  maze: { place: { f: { at: [.3, .5], apart: 3 } } },
  lines: { foe: "Winter isn't done yet.", open: "The fire is lit. The pen is open!", shut: "The hearth is cold. Bring the flame.", far: "My hooves are cold." },
  end: "Everyone is home, and there's a fire going.",
  text: { goal: "Carry Brigid's flame to the hearth. When it's lit, the pen opens.", rule: "Bring your herd past a holy well and a new kid joins it. In the frost, ice blocks your goats until you melt it, and the Cailleach freezes goats in her ring." },
  rules: [["S", "Carry her flame to the hearth. It melts frost on the way."], ["S", "Goats that drink from a holy well have kids that join the herd."], ["S", "The Cailleach, hag of winter, freezes the land and any goat in her ring."], "Ice blocks only goats. It melts in about a second when you stand by it, at once with the flame."]
});
