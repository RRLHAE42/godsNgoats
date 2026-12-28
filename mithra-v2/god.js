// MITHRA, version 2 (Persian pack). Maps, goat, food, clock and lines: the Persian pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): he shows a road and you promise to take it; leave it and his ten thousand eyes see you; scorpions and a snake.
const road = K => { if (K.flags.road) return K.flags.road; const E = K.E, set = new Set(); let at = K.gate(); for (const r of K.all("r").sort((a, b) => a.hx - b.hx)) { const f = K.field({ x: r.hx, y: r.hy }); let i = E.idx(at.x, at.y), n = 0; while (f[i] > 0 && f[i] < 1e8 && n++ < 400) { set.add(i); let b = i; for (const j of [i + 1, i - 1, i + E.W, i - E.W]) if (f[j] < f[b]) b = j; if (b === i) break; i = b; } set.add(E.idx(r.hx, r.hy)); at = { x: r.hx, y: r.hy }; } return K.flags.road = set; };
const onRoad = (K, q) => { const E = K.E, s = road(K), i = E.idx(q.x, q.y); return s.has(i) || s.has(i + 1) || s.has(i - 1) || s.has(i + E.W) || s.has(i - E.W); };
window.GOD = PACK.god({
  id: "mithra", figma: "Persian/Mithra", name: "Mithra", pack: "Persian", realm: "Mithra's cave road", next: { href: "../anahita-v2/", name: "Anahita" },
  land: { path: "ash-path", slow: "mud", hedge: "dry" }, page: "#4a3a1c",
  halves: [{ id: "oath", bar: "#6a5214", pill: "#3a2c04", flash: "255,235,150" }, { id: "eyes", bar: "#5a2a14", pill: "#321204", flash: "255,190,90", tint: "rgba(90,40,10,.14)" }],
  pieces: {
    E: { role: "god", name: "Mithra", img: "god", h: 1.8, speed: .6, range: 7, aura: { r: 2.2, fear: -40, col: "255,230,130" } },
    M: { role: "mob", name: "the scorpion", img: "scorpion", h: .8, w: 1.2, move: "stroll", speed: [.8, .95, 1.1], range: 7, ring: "figma", does: "faint", cool: 6, word: "click!", brain(K, o) { if (!(o.flee > 0) && road(K).has(K.E.idx(o.x, o.y))) { const s = K.randomPath((x, y) => !road(K).has(y * K.E.W + x) && Math.hypot(x - o.hx, y - o.hy) < 7); if (Math.hypot(s.x - o.x, s.y - o.y) < 9) { o.x = s.x; o.y = s.y; o.tx = Math.floor(s.x); o.ty = Math.floor(s.y); o.home = null; } } return false; } },
    s: { role: "mob", name: "the snake", img: "snake", h: .8, w: 1.3, move: "hunt", speed: [.8, .9, 1], sight: [2, 2.4, 2.8], range: 4, ring: [.9, 1, 1.1], does: "scare", cool: 5, word: "hsss" },
    r: { role: "spot", name: "route light", img: "route-light", h: 1.2, visit: true, light: 2, pop: "promise kept", aura: { r: 1.8, fear: -30, col: "255,235,150" } },
    w: { role: "spot", name: "cave wall", img: "cave-walls", h: 1.2, w: 1.7, aura: { r: 1.6, fear: -16, hide: true } }
  },
  lock: { what: "promises kept", shut: "The pen opens when you've followed his light to its end.", open: "Your word was good. The pen is open!" },
  step(K, dt) { const out = K.flags.off > K.E.time; if (K.phase === "eyes") { for (const g of K.goats) if (K.free(g) && !onRoad(K, g) && !K.all("w").some(w => K.E.dist(w, g) < 1.7)) g.fear = Math.min(90, g.fear + K.lv([14.5, 16, 17.5]) * dt); } else { if (onRoad(K, K.hero)) { if (!out) for (const g of K.flock) K.calm(g, 14 * dt); K.flags.was = 1; } else if (K.flags.was && K.flock.length) { K.flags.was = 0; K.flags.off = K.E.time + 5; if (K.seenOnce("off")) K.say("You left the lit road, so his light goes out for a moment."); } } },
  under(K) { const { ctx, T, W, time } = K.E, off = K.flags.off > time; ctx.save(); ctx.fillStyle = K.phase === "eyes" ? "rgba(255,170,60,.42)" : "rgba(255,225,90,.42)"; ctx.globalAlpha = off ? .2 : .8 + .2 * Math.sin(time * 2); for (const i of road(K)) { ctx.beginPath(); ctx.roundRect((i % W + .14) * T, (((i / W) | 0) + .3) * T, T * .72, T * .4, T * .2); ctx.fill(); } ctx.restore(); },
  over(K, v) { if (K.phase !== "eyes") return; const { ctx, T, time } = K.E; ctx.save(); ctx.globalAlpha = .5; for (let k = 0; k < 16; k++) { const x = v.vx + ((k * .618) % 1) * v.vw, y = v.vy + ((k * .37) % 1) * v.vh, b = Math.abs(Math.sin(time * .8 + k)); ctx.fillStyle = "#fff3c8"; ctx.beginPath(); ctx.ellipse(x, y, T * .2, T * .11 * b, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#2a1404"; ctx.beginPath(); ctx.arc(x, y, T * .06 * b, 0, 7); ctx.fill(); } ctx.restore(); },
  stop: { at: "Ms", range: 4.4 }, food: {},
  maze: { place: {} },
  lines: { foe: "Click click click.", far: "Is something looking at me?" },
  end: "Everyone is home, just as you promised.",
  text: { goal: "Follow Mithra's lit road to each of his lights. When you reach the last one, the pen opens.", rule: "Goats stay calm on the lit road. When his ten thousand eyes open, goats off the road get nervous, unless they're beside a cave wall. Scorpions sit in side lanes, never on the road." },
  rules: [["S", "He shows a route and you promise to take it. Keep the promise and his light helps."], ["S", "Step off with the herd and the light goes out for 5 seconds."], ["S", "Scorpions and a snake come from the cave carvings. The lit road never has a scorpion on it."], "You'll have to leave the road to fetch goats. That only costs you while the eyes are open."]
});
