// VELES, version 2 (Slavic pack). Maps, goat, food, clock and lines: the Slavic pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): the serpent takes goats into the roots and hides them under stones; Perun's lightning burns a way through.
window.GOD = PACK.god({
  id: "veles", figma: "Slavic/Veles", name: "Veles", pack: "Slavic", realm: "the roots of the world tree", next: { href: "../perun-v2/", name: "Perun" },
  land: { path: "forest-path", slow: "marsh-water", slowKind: "water-stagnant", hedge: "marsh" }, page: "#23402c",
  halves: [{ id: "still", bar: "#2a5236", pill: "#10301a", flash: "170,240,180" }, { id: "storm", bar: "#3a3a5e", pill: "#1a1a36", flash: "210,210,255", tint: "rgba(50,50,100,.16)" }],
  pieces: {
    E: { role: "god", name: "Veles", img: "god", h: 1.8, speed: .6, range: 7, aura: { r: 2, fear: -20, col: "130,220,140" } },
    M: { role: "mob", name: "the serpent", img: "veles-serpent", h: 1.1, w: 1.6, move: "fly", landed: true, speed: [3, 3.3, 3.6], sight: 14, every: [15, 12, 9], first: 9, haul: 2.4, does: "take", to: "k", cry: "sss", word: "sss!", takeSay: "The serpent hid a goat under a stone. Go and lift it out.", drop(K, g, o) { const s = K.all("k").sort((a, b) => K.E.dist(a, o) - K.E.dist(b, o))[0] || o; g.x = s.x; g.y = s.y; K.hold(g, 999, "under here", null); if (g.st !== "held") { g.st = "held"; g.hold = 999; g.look = "under here"; } g.hard = true; } },
    k: { role: "spot", name: "hiding stones", img: "hiding-stones", h: .9, w: 1.6 },
    r: { role: "spot", name: "roots", img: "roots", h: 1, w: 1.4, flat: true, near(K, o, dt) { for (const g of K.near(o, .7)) if (!(g.trip > K.E.time)) { g.trip = K.E.time + 9; const mine = g.st === "follow"; K.hold(g, 1.4, "stuck", (K, g) => { if (mine && K.E.dist(g, K.hero) < 4) K.join(g); }); } } },
    l: { role: "spot", name: "lightning", img: "lightning-strike", h: 1.3, when: "storm", hide: true, near(K, o, dt) { o.t2 = (o.t2 == null ? 1 : o.t2) - dt; if (o.t2 <= 0) { o.t2 = K.lv([6, 5, 4]); const s = K.all("k"), q = s.length && Math.random() < .6 ? s[K.rnd(s.length)] : o; K.strike({ x: q.x, y: q.y, r: 1.25, wait: 1.6, does: "scare", word: "KRAK!", fn(K, s) { const E = K.E; for (const g of K.goats) if (g.look === "under here" && E.dist(g, s) < 1.2) { g.hold = 0; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = Math.floor(s.x) + a, y = Math.floor(s.y) + b, i = y * E.W + x; if (x > 7 && x < E.W - 1 && y > 0 && y < E.H - 1 && E.grid[i] === "wall" && !E.push.has(i) && K.L.map[y][x] === "#") { K.set(x, y, "floor"); E.puff(x + .5, y + .5); break; } } } }); } } }
  },
  step(K) { for (const g of K.goats) if (g.st === "held" && g.look === "under here" && K.E.dist(g, K.hero) < 1.1) { g.st = "idle"; g.look = null; g.grace = 3; K.join(g); K.E.pop(g.x, g.y, "found you!"); } },
  todo: K => { const h = K.goats.filter(g => g.look === "under here" && g.st === "held"); return h.length && !K.flock.length ? h : null; },
  stop: { at: "M", range: 6, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Ssss. One of yoursss looks bored.", far: "Something wriggled." },
  end: "Everyone is home, with leaves in their hair.",
  text: { goal: "Gather your goats. If one goes missing, look under the hiding stones.", rule: "The serpent slips through the hedges, takes a goat and hides it under a stone. Stand right beside your goats and it stays away. In the storm, lightning burns ways through the hedges. Roots trip goats." },
  rules: [["S", "As a serpent he slips through the roots with goats and hides them."], ["S", "Perun's lightning strikes where Veles hides and burns a way through."], "Walk up to a stone and the goat under it comes out and follows you. Lightning only frightens goats here."]
});
