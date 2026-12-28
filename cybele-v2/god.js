// CYBELE, version 2 (Hermetic pack), the path of the Chariot. Maps, goat, food, clock and lines: the Hermetic pack's Figma file. Rules
// from its lo-fi spec (AI assumptions): the parade never stops; gentle lions; one crash of the cymbals and goats near them faint.
window.GOD = PACK.god({
  id: "cybele", figma: "Hermetic/Cybele", name: "Cybele", pack: "Hermetic", realm: "the parade road", next: { href: "../minos-v2/", name: "Minos" },
  land: { path: "meadow-path", slow: "mud", hedge: "meadow" }, page: "#7a2a5a",
  halves: [{ id: "parade", bar: "#8a346a", pill: "#481434", flash: "255,205,235" }, { id: "crash", bar: "#a06a0c", pill: "#5a3a02", flash: "255,240,140" }],
  pieces: {
    E: { role: "god", name: "Cybele", img: "cybele", h: 1.8, speed: .8, range: 9, aura: { r: 2.4, fear: -60, wake: true, col: "255,205,230" } },
    M: { role: "mob", name: "the cymbals", img: "cymbals", h: 1.3, w: 1.6, move: "stroll", speed: .8, range: 8, shoo: false, brain(K, o, dt) { const E = K.E, p = K.phase === "crash" ? .55 : .9; o.b = (o.b || 0) + dt; const n = Math.floor(o.b / p); if (n !== o.n) { o.n = n; if (n >= 1 && n <= 4) { if (E.dist(o, K.hero) < 9) E.pop(o.x, o.y - .3, String(n)); } else if (n >= 5) { o.b = -p * (K.phase === "crash" ? 1 : 3); o.act = .8; E.popBig(o.x, o.y, "KSSSH!"); E.shake = .12; for (const g of K.near(o, K.lv([1.3, 1.5, 1.6]))) if (g.grace <= 0) E.faint(g, 3, true); } } return false; } },
    l: { role: "mob", name: "parade lion", kind: true, img: "parade-lions", h: 1.3, w: 2, move: "lap", speed: [.9, 1, 1.1], shoo: false, aura: { r: 1.8, fear: -50, wake: true, col: "255,215,130" }, brain(K, o) { for (const g of K.near(o, 2.4)) if (g.st === "idle" && !(g.pr > K.E.time)) { g.pr = K.E.time + 18; K.lead(g, o, 8); g.tag = "la la"; } return false; } },
    d: { role: "spot", name: "drum dancers", img: "drum-dancers", h: 1.3, w: 1.8, visit: true, work: [1, 1.2, 1.5], pop: "fall in!", say: "The drummers fall in behind you.", aura: { r: 2, fear: -40, col: "255,190,220" } }
  },
  lock: { what: "drummers in step", shut: "The pen opens when every group of drummers has fallen in with you.", open: "You're leading the parade now. The pen is open!" },
  under(K) { const { ctx, T } = K.E, o = K.one("M"); if (!o) return; const r = K.lv([1.3, 1.5, 1.6]), p = K.phase === "crash" ? .55 : .9, u = Math.max(0, Math.min(1, (o.b || 0) / (p * 5))); ctx.save(); ctx.fillStyle = "rgba(255,200,40,.28)"; ctx.beginPath(); ctx.arc(o.x * T, o.y * T, r * T * u, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(200,40,30,.8)"; ctx.setLineDash([T * .2, T * .14]); ctx.lineWidth = T * .05; ctx.beginPath(); ctx.arc(o.x * T, o.y * T, r * T, 0, 7); ctx.stroke(); ctx.restore(); },
  stop: { at: "M", range: 5 }, food: {}, maze: { place: {} },
  lines: { foe: "KSSSHHHH!", far: "I got a garland. I ate it." },
  end: "Everyone is home, still marching on the spot.",
  text: { goal: "Stand beside each group of drum dancers until they fall in with you. Then the pen opens.", rule: "The cymbals count one, two, three, four, then crash, and every goat in the ring faints. Cross right after a crash. Loose goats join the parade behind the lions. The lions are gentle, and wake any goat that has fainted." },
  rules: [["S", "The parade never stops, and goats join it."], ["S", "Her lions are gentle if you are. They look after tired goats."], ["S", "One crash of the cymbals and every goat near them faints. Count four beats, then cross."], "In the second half the cymbals count faster."]
});
