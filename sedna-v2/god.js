// SEDNA, version 2 (Arctic pack). Maps, goat, food, clock and lines: the Arctic pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): the sea ice breaks into floes that drift; walk, don't run; comb Sedna's hair to calm her.
window.GOD = PACK.god({
  id: "sedna", figma: "Arctic/Sedna", name: "Sedna", pack: "Arctic", realm: "the sea ice", next: { href: "../michael-v2/", name: "Michael" },
  land: { path: "snow-path", slow: "pond-freezing", slowKind: "water-partial", hedge: "winter" }, page: "#1c4458",
  halves: [{ id: "firm", bar: "#2a5a70", pill: "#0e2e3c", flash: "205,240,250" }, { id: "breaks", bar: "#1c3a6a", pill: "#081c3c", flash: "150,200,255", tint: "rgba(30,60,110,.12)" }],
  pieces: {
    E: { role: "god", name: "Sedna", img: "god", h: 1.8, speed: .5, range: 6 },
    M: { role: "mob", name: "the crack", img: "cracks", h: .8, w: 1.4, move: "stroll", speed: [.9, 1.1, 1.3], range: 9, when: K => K.locked(), hide: true, shoo: false, brain(K, o, dt) { const E = K.E, h = K.hero; o.b = (o.b == null ? 1.5 : o.b) - dt; if (o.b <= 0) { o.b = K.lv([3.4, 2.6, 2]) * (K.phase === "breaks" ? 1 : 2.4); const q = K.open(h, 2, 7); crack(K, q.x, q.y); } if (Math.hypot(h.vx || 0, h.vy || 0) > 3.4 && !(K.flags.rn > E.time)) { K.flags.rn = E.time + .9; crack(K, Math.floor(h.x), Math.floor(h.y)); if (K.seenOnce("run")) K.say("Walk, don't run. Running cracks the ice."); } return false; } },
    f: { role: "mob", name: "ice floe", kind: true, img: "ice-floes", h: .7, w: 1.6, move: "lap", when: "breaks", hide: true, shoo: false, speed: .8, brain(K, o, dt) { const bx = o.x; for (const g of K.near(o, .75)) if (g.st === "idle") { o.rid ||= new Set(); o.rid.add(g); } if (o.rid) for (const g of o.rid) { if (g.st !== "idle" || K.E.dist(g, o) > 1.2) { o.rid.delete(g); continue; } g.x = o.x; g.y = o.y; } return false; } },
    s: { role: "spot", name: "seal", img: "seals", h: .8, w: 1.3, aura: { r: 1.6, fear: -40, col: "180,220,240" } },
    c: { role: "item", name: "comb", img: "combs", need: true, h: .85, pop: "a comb!" },
    h: { role: "tile", tile: "open water", kind: "fence", floor: "deep-water", mark: () => null }
  },
  eats: ["open water"],
  lock: { what: "combs", shut: "The pen opens when Sedna's hair is combed. Find her combs.", open: "Her hair is combed and the ice holds. The pen is open!" },
  step(K, dt) { const E = K.E; if (!K.locked() && !K.flags.held) { K.flags.held = 1; K.retile(t => t === "open water", "floor"); K.strikes = []; } const m = K.flags.mend ||= {}, i = E.idx(K.hero.x, K.hero.y); for (const j of [i, i + 1, i - 1, i + E.W, i - E.W]) if (E.grid[j] === "open water") { m[j] = (m[j] || 0) + dt; if (m[j] > 1.4) { delete m[j]; E.grid[j] = "floor"; K.fields = {}; E.pop(j % E.W + .5, ((j / E.W) | 0) + .5, "frozen"); } } },
  turn(K, id) { if (id === "firm") K.retile(t => t === "open water", "floor"); },
  stop: { at: "M", range: 8, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Crrrk.", far: "A seal said hello. I fainted." },
  end: "Everyone is home, and her hair looks lovely.",
  text: { goal: "Find Sedna's three combs. When her hair is combed she's calm, the ice holds and the pen opens.", rule: "When the ice breaks, red circles show where it will open. Goats can't cross open water: stand beside it and it freezes over. Running cracks the ice under you, so walk. Loose goats can drift off on a floe." },
  rules: [["S", "The sea ice breaks into floes that drift, and goats on a floe go with it."], ["S", "A crack shows, then the ice opens. Walk, don't run, and it holds."], ["S", "Gather the combs and comb Sedna's hair to calm her, then pen the goats."], "Until her hair is combed a few cracks open even while the ice is firm. Nobody falls in. Goats beside a crack get a fright. Seals calm them."]
});
function crack(K, x, y) { K.strike({ x: x + .5, y: y + .5, r: .95, wait: 1.5, does: "scare", word: K.phase === "breaks" ? "CRRRK" : null, fn(K) { const E = K.E, i = y * E.W + x; K.after(.1, K => { if (E.grid[i] === "floor" && !K.goats.some(g => K.out(g) && E.idx(g.x, g.y) === i) && !K.things.some(o => o.p.role !== "mob" && E.idx(o.x, o.y) === i)) K.set(x, y, "open water"); }); } }); }
