// NETZACH, version 2 (Hermetic pack): Aphrodite, the seventh sphere. Maps, goat, food, clock and lines: the Hermetic pack's Figma file.
// Rules from its lo-fi spec (AI assumptions): goats fall for roses; each arch opens when you give something up; the iynx.
window.GOD = PACK.god({
  id: "netzach", figma: "Hermetic/Aphrodite", name: "Netzach", pack: "Hermetic", realm: "Netzach, Aphrodite's emerald garden", next: { href: "../hod-v2/", name: "Hod" },
  land: { path: "grass-path", slow: "mud", hedge: "forest" }, page: "#0c5a3a",
  halves: [{ id: "bud", bar: "#1f7a4a", pill: "#083c22", flash: "200,255,215" }, { id: "bloom", bar: "#a02a5a", pill: "#5a102c", flash: "255,185,210", tint: "rgba(200,40,100,.08)" }],
  pieces: {
    E: { role: "god", name: "Aphrodite", img: "aphrodite", h: 1.7, speed: .8, range: 9, aura: { r: 2.4, fear: -60, wake: true, col: "255,190,215" } },
    M: { role: "mob", name: "the iynx", img: "iynx", h: .9, move: "fly", speed: 1.5, range: 8, shoo: false, brain(K, o, dt) { const E = K.E; o.l = (o.l == null ? 4 : o.l) - dt; if (E.dist(o, K.hero) < 1) { if (o.on2) E.pop(o.x, o.y, "tweet?"); o.on2 = false; o.l = Math.max(o.l, 5); for (const g of K.goats) if (g.st === "led" && g.to === o) { g.st = "idle"; K.join(g); } } if (o.l <= 0) { o.l = K.lv([11, 9, 7]); const l = K.near(o, K.lv([2.6, 3, 3.4])); if (l.length) { o.on2 = true; E.pop(o.x, o.y, "tweedle twist!"); for (const g of l) { K.lead(g, o, 5); g.tag = "la la"; } } } return false; } },
    r: { role: "spot", name: "rose arch", img: "rose-arch", h: 1.5, w: 1.6, visit: true, work: [1.4, 1.2, 1.1], pop: "it opens!", say: "You gave it a moment of your time, and the arch opened." },
    l: { role: "spot", name: "love-struck goat", img: "love-struck-goat", h: 1, near(K, o) { for (const g of K.near(o, 1.2)) if (!(g.aw > K.E.time)) { g.aw = K.E.time + 14; const mine = g.st === "follow"; g.fear = 0; K.hold(g, 1.8, "aww", (K, g) => { if (mine && K.E.dist(g, K.hero) < 4) K.join(g); }); } } }
  },
  lock: { what: "arches open", shut: "The pen opens when every rose arch has opened. Each one wants a moment of your time.", open: "Every arch is in flower. The pen is open!" },
  turn(K, id, first) { if (id !== "bloom" || first) return; const r = K.all("r"); if (K.seenOnce("bloom")) K.say("Everything blooms. Each goat trots off to the nearest rose."); for (const g of K.goats) if (K.free(g) && !(g.st === "follow" && K.flock.indexOf(g) < K.lv([3, 2, 2]))) { const t = r.slice().sort((a, b) => K.E.dist(a, g) - K.E.dist(b, g))[0]; if (t && K.E.dist(t, g) < 12) { K.lead(g, t, K.lv([6, 8, 9])); g.tag = "♥"; } } },
  stop: { at: "M", range: 5, through: true }, food: {}, maze: { place: {} },
  lines: { foe: "Tweedle tweedle twist!", far: "We're getting married. The bush said yes." },
  end: "Everyone is home, and slightly in love.",
  text: { goal: "Stand at each rose arch and give it a few seconds of your time. When they've all opened, the pen opens.", rule: "Goats here go to whatever they love most. In full bloom they trot off to the nearest rose, all but the first few in your line. The iynx, a little dancing bird, leads goats away: step in between and it stops." },
  rules: [["S", "Open a rose by giving something up: a few seconds of the clock."], ["S", "Each goat falls for the nearest rose when everything blooms."], ["S", "Goats that see the iynx dance after it. Step between them and it stops."], "Three arches on easy, five on medium, seven on hard, as in the Figma maps."]
});
