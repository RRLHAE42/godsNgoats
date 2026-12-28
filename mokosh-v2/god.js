// MOKOSH, version 2 (Slavic pack). Maps, goat, food, clock and lines: the Slavic pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): three spindles of fate; threads guide goats when it's dry and tangle them in rain; rain turns fields to mud; rusalki.
window.GOD = PACK.god({
  id: "mokosh", figma: "Slavic/Mokosh", name: "Mokosh", pack: "Slavic", realm: "Mokosh's spinning fields", next: { href: "../babayaga-v2/", name: "Baba Yaga" },
  land: { path: K => K.phase === "rain" ? "mud" : "grass-path", slow: "marsh-water", slowKind: "water-stagnant", hedge: "marsh" }, page: "#4a3a24", floorKind: K => K.phase === "rain" ? "mountain-path" : null,
  halves: [{ id: "dry", bar: "#6a5224", pill: "#3a2a0c", flash: "250,225,150" }, { id: "rain", bar: "#2a4a5e", pill: "#0f2836", flash: "150,205,240", tint: "rgba(40,70,100,.14)" }],
  pieces: {
    E: { role: "god", name: "Mokosh", img: "mokosh", h: 1.6, speed: .5, range: 6, aura: { r: 2.4, fear: -50, col: "250,220,160" } },
    M: { role: "mob", name: "the rusalka", img: "rusalka", h: 1.1, w: 1.8, move: "stroll", speed: .8, range: 7, when: "rain", hide: true, shoo: false, ring: [.8, .9, 1], does: "faint", cool: 4, word: "splash", lure: { r: [3, 3.4, 3.8], secs: 5, every: 7, first: 1.5, word: "come here" } },
    t: { role: "spot", name: "her threads", img: "thread-lanes", h: .8, w: 1.4, flat: true, near(K, o, dt) { for (const g of K.near(o, 1)) { if (K.phase === "dry") { K.calm(g, 60 * dt); if (g.st === "idle" && !(g.sp > K.E.time)) { g.sp = K.E.time + 20; K.lead(g, K.gate(), 7); g.tag = "la la"; } } else if (!(g.tg > K.E.time)) { g.tg = K.E.time + 10; K.hold(g, 6, "tangled", null); } } } },
    s: { role: "item", name: "spindle", img: "spindles", need: true, h: .9 }
  },
  lock: { what: "spindles", shut: "The pen opens when Mokosh has her three spindles.", open: "Three spindles, one thread. The pen is open!" },
  step(K, dt) { for (const g of K.goats) if (g.look === "tangled" && g.st === "held" && K.E.dist(g, K.hero) < 1) { g.hold = 0; K.E.pop(g.x, g.y, "snip"); } },
  over(K, v) { if (K.phase !== "rain") return; const { ctx, T } = K.E; ctx.save(); ctx.strokeStyle = "rgba(210,235,255,.45)"; ctx.lineWidth = Math.max(1, T / 34); for (let k = 0; k < 40; k++) { const x = v.vx + ((k * .618) % 1) * v.vw, y = v.vy + ((k * .37 + K.E.time * 1.6) % 1) * v.vh; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - T * .06, y + T * .3); ctx.stroke(); } ctx.restore(); },
  stop: { at: "M", range: 7, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Come in, the water's lovely.", far: "I've got wool on my horns." },
  end: "Everyone is home, and slightly knitted.",
  text: { goal: "Find the three spindles of fate to open the pen.", rule: "In dry weather her threads send loose goats walking toward the pen. In rain the threads tangle goats until you come and free them, the fields turn muddy, and the rusalka calls goats to her." },
  rules: [["S", "She spins threads across the map that guide goats, or tangle them."], ["S", "Gather the three spindles of fate to open the pen."], ["S", "The rusalka calls goats to the wet ground. Stand between her and the herd."], "In rain everyone walks a little slower."]
});
