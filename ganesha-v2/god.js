// GANESHA, version 2 (Hindu pack). Held back: it waits for a sensitivity reader before any release. Maps, goat, food, clock and lines:
// the Hindu pack's Figma file. Rules from its lo-fi spec (AI assumptions): walls fade near him; his mouse; 21 modaks; no creatures.
window.GOD = PACK.god({
  id: "ganesha", figma: "Hindu/Ganesha", name: "Ganesha", pack: "Hindu", realm: "Ganesha's temple court", next: { href: "../brahma-v2/", name: "Brahma" },
  figmaNote: "RULE: the three to five modaks on the map are plates, 21 sweets in all.",
  land: { path: "mountain-path", slow: "mud", hedge: "meadow" }, page: "#7a3a14",
  halves: [{ id: "clear", bar: "#8a4a1c", pill: "#4a2408", flash: "255,225,150" }, { id: "grow", bar: "#4a5a1c", pill: "#243008", flash: "210,240,140" }],
  pieces: {
    E: { role: "god", name: "Ganesha", img: "god", h: 1.8, speed: .7, range: 9, aura: { r: 2.8, fear: -80, wake: true, col: "255,215,110" } },
    M: { role: "spot", name: "the growing wall", img: "temple-walls", h: 1.2, w: 1.6, near(K, o, dt) { if (K.phase !== "grow") return; o.b = (o.b == null ? 2 : o.b) - dt; if (o.b <= 0) { o.b = K.lv([6, 5, 4]); if (K.reshape(1, { x: K.hero.x, y: K.hero.y, r: 8 }).length) K.E.pop(o.x, o.y, "rumble"); } } },
    k: { role: "mob", name: "Mushika the mouse", kind: true, img: "mushika-the-mouse", h: .75, w: .9, move: "still", shoo: false, brain(K, o, dt) { const E = K.E; if (!K.flags.mouse) { if (E.dist(o, K.hero) < 1.2) { K.flags.mouse = 1; E.popBig(o.x, o.y, "squeak!"); K.say("Mushika is with you. Tiny gaps open wide while he's beside you."); } return true; } if (E.dist(o, K.hero) > .9) K.go(o, K.hero, 3, dt); return true; } },
    o: { role: "item", name: "modaks", img: "modak-pickups", need: true, h: .8, pop: "modaks!", got(K, o) { const l = K.lv([[7, 7, 7], [6, 5, 5, 5], [5, 4, 4, 4, 4]]), n = Array.isArray(l) ? l[K.flags.pl = (K.flags.pl || 0)] : 7; K.flags.pl++; K.count((n || 4) - 1); } },
    h: { role: "tile", tile: "mouse gap", kind: K => K.flags && K.flags.mouse ? "path" : "fence", floor: "mountain-path", tint: K => "rgba(120,80,30,.4)", mark: K => K.flags.mouse ? null : "tiny gap" }
  },
  eats: ["mouse gap"],
  lock: { n: 21, what: "modaks", shut: "The pen opens when Ganesha has all 21 modaks.", open: "Twenty-one modaks! The pen is open!" },
  init(K) { K.flags.pl = 0; K.flags.fade = {}; for (const g of K.goats) g.fear = 0; },
  step(K, dt) { const E = K.E, e = K.one("E"), f = K.flags.fade; if (e) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const x = Math.floor(e.x) + a, y = Math.floor(e.y) + b, i = y * E.W + x; if (x < 8 || x > E.W - 2 || y < 1 || y > E.H - 2 || E.push.has(i)) continue; if (E.grid[i] === "wall" && K.L.map[y][x] === "#") { E.grid[i] = "floor"; f[i] = E.time + 10; K.fields = {}; E.puff(x + .5, y + .5, 3, .8); } else if (f[i]) f[i] = E.time + 10; }
    for (const i in f) if (f[i] < E.time) { if (E.grid[i] !== "floor") { delete f[i]; continue; } if (E.idx(K.hero.x, K.hero.y) === +i || K.goats.some(g => K.out(g) && E.idx(g.x, g.y) === +i)) continue; E.grid[i] = "wall"; if (!K.sound()) { E.grid[i] = "floor"; f[i] = E.time + 4; continue; } delete f[i]; K.fields = {}; }
    for (const o of K.all("o")) if (o.on && (o.b = (o.b || 0) - dt) <= 0) { o.b = 6; for (const g of K.near(o, 3.5)) if (g.st === "idle") { K.lead(g, o, 4); g.tag = "sniff"; } } },
  stop: { at: "M", range: 4, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Rumble.", far: "I may have eaten an offering." },
  end: "Everyone is home, and it was a good beginning.",
  text: { goal: "Gather 21 modaks, the sweets Ganesha loves. Then the pen opens.", rule: "Hedges fade where Ganesha walks and grow back about ten seconds later, so stay close behind him. Find Mushika, his mouse: goats can slip through tiny gaps while he's with you. Nothing here wants to hurt a goat." },
  rules: [["S", "He removes obstacles: walls near him fade away, then grow back about 10 seconds later, never over anyone."], ["S", "Gather 21 modaks, the traditional offering, to open the pen. Goats are drawn to them."], ["S", "Mushika follows you, and tiny gaps open while he is beside you."], ["S", "It opens with his blessing: no creatures, and every goat starts calm."], "The modaks lie on plates: three plates on easy, four on medium, five on hard, always 21 sweets."]
});
