// TANGAROA, version 2 (Polynesian pack). Maps, goat, food, clock and lines: the Polynesian pack's Figma file. Rules from its lo-fi
// spec (AI assumptions): the tide breathes in and out; the low lanes fill; goats on a rock stay there.
window.GOD = PACK.god({
  id: "tangaroa", figma: "Polynesian/Tangaroa", name: "Tangaroa", pack: "Polynesian", realm: "the tidal flats", next: { href: "../maui-v2/", name: "Maui" },
  land: { path: "sand-path", slow: "shallow-water", slowKind: "water-partial", hedge: "marsh" }, page: "#14505a",
  halves: [{ id: "out", bar: "#1f6a6a", pill: "#0a3838", flash: "170,245,240" }, { id: "in", bar: "#144a7a", pill: "#062444", flash: "130,200,255" }],
  walls: { columns: ["tide-tiles", "../terrain/art/kit/boulder.png"] },
  pieces: {
    E: { role: "god", name: "Tangaroa", img: "god", h: 1.8, speed: .6, range: 7, aura: { r: 2.4, fear: -40, col: "120,230,240" } },
    M: { role: "spot", name: "the tide mark", img: "tide-tiles", h: .8, w: 1.3, flat: true },
    p: { role: "spot", name: "rock pool", img: "rock-pools", h: .9, w: 1.4, flat: true, aura: { r: 1.4, fear: -50, col: "150,230,220" } },
    k: { role: "tile", tile: "kelp", kind: "web", floor: "shallow-water", img: "kelp", mark: () => null },
    s: { role: "mob", name: "something in the tide", h: .9, w: 1.4, water: "sea", move: "stroll", speed: [1.1, 1.3, 1.6], range: 7, ring: [.9, 1, 1.2], does: "scatter", cool: 3, word: "splash!", shoo: false }
  },
  turn(K, id, first) { if (first || id !== "in") return; const E = K.E, low = K.hero.y > 3.5 && Math.random() < .5 ? 1 : 5, rock = (x, y) => K.all("p").some(p => Math.hypot(p.x - x - .5, p.y - y - .5) < 1.5); K.say(low === 5 ? "The tide is coming in. The lower lanes will fill!" : "The tide is coming in. The upper lanes will fill!");
    K.flood({ rise: 4, hold: [10, 11, 12], fall: 3, keep: (x, y) => (low === 5 ? y <= 3 : y >= 3) || rock(x, y), full(K) { for (const g of K.goats) if (K.out(g) && g.st !== "fainted" && E.tileAt(g.x, g.y) === "isle") { const mine = g.st === "follow"; K.hold(g, 14, "stuck", (K, g) => { if (mine && E.dist(g, K.hero) < 4) K.join(g); }); g.hard = true; } for (let i = 0; i < K.lv([1, 1, 2]); i++) { const sea = []; E.grid.forEach((t, j) => { if (t === "sea" && Math.abs(j % E.W - K.hero.x) < 14) sea.push(j); }); if (sea.length) { const j = sea[K.rnd(sea.length)]; K.thing("s", j % E.W, (j / E.W) | 0).rest = 2; } } }, ebb(K) { K.all("s").forEach(o => K.gone(o)); for (const g of K.goats) if (g.look === "stuck") g.hold = Math.min(g.hold, .5); } }); },
  stop: { at: "Mp", range: 3 }, food: {},
  maze: { place: { p: { n: [1, 2, 2], at: [.2, .9], lane: 5, apart: 5 } } },
  lines: { foe: "Shhhhh... whoosh.", far: "My hooves are full of sand." },
  end: "Everyone is home, and only their ankles are wet.",
  text: { goal: "Cross the flats while the tide is out and get your goats home.", rule: "When the tide comes in, one side of the maze fills with deep water and the middle lane stays dry. Anyone caught waits on a bit of sand until it goes out. Rock pools stay dry and calm your goats." },
  rules: [["S", "The tide breathes in and out on a steady rhythm. When it comes in, low lanes fill."], ["S", "Goats on a rock stay there until it goes out."], "The line at the bottom says which side fills. Kelp slows everyone. Something in the water scatters goats near the edge."]
});
