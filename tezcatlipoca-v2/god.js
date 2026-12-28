// TEZCATLIPOCA, version 2 (Mesoamerican pack). Maps, goat, food, clock and lines: the Mesoamerican pack's Figma file. Rules from its
// lo-fi spec (AI assumptions): his mirror shows lanes that aren't there; break the illusion at the mirror stations; the jaguar.
window.GOD = PACK.god({
  id: "tezcatlipoca", figma: "Mesoamerican/Tezcatlipoca", name: "Tezcatlipoca", pack: "Mesoamerican", realm: "the night jungle of mirrors", next: { href: "../gods/", name: "all the gods" },
  land: { path: "night-path", slow: "mud", hedge: "night" }, page: "#241c34",
  halves: [{ id: "smoke", bar: "#3a2c52", pill: "#1c1430", flash: "190,160,240" }, { id: "glass", bar: "#2c5a66", pill: "#103038", flash: "170,240,250" }],
  walls: { columns: ["obsidian-tiles", "../terrain/art/kit/boulder-ash.png"] },
  pieces: {
    E: { role: "god", name: "Tezcatlipoca", img: "tezcatlipoca", h: 1.6, speed: .7, range: 8, aura: { r: 2, fear: [16, 22, 28], col: "130,80,190" } },
    M: { role: "mob", name: "the jaguar", img: "jaguar", h: 1, w: 1.8, move: "hunt", speed: [.85, 1, 1.15], sight: [2.4, 3, 3.6], range: 7, ring: [1.1, 1.4, 1.8], does: "eat", cool: [12, 10, 8], eat: "was taken by the jaguar", alpha: K => K.phase === "smoke" && !K.flags.clear ? .38 : 1 },
    i: { role: "spot", name: "mirror", img: "mirror", h: 1.2, r: 1, visit: true, work: 1, pop: "CRASH!", got(K) { K.flags.fake = null; if (!K.locked()) K.flags.clear = 1; } }
  },
  lock: { what: "mirrors broken", shut: "The pen opens when every mirror is broken.", open: "The last mirror broke. No more tricks, and the pen is open!" },
  turn(K, id) { const E = K.E; K.flags.fake = null; if (id !== "smoke" || K.flags.clear) return; const l = []; for (let y = 2; y <= 4; y += 2) for (let x = 9; x < E.W - 1; x++) if (E.grid[y * E.W + x] === "wall" && !E.push.has(y * E.W + x) && K.L.map[y][x] === "#" && !E.goatBlocks(E.tileAt(x, y - 1)) && !E.goatBlocks(E.tileAt(x, y + 1))) l.push([x, y]); K.flags.fake = l.sort(() => Math.random() - .5).slice(0, K.lv([5, 9, 13])); },
  step(K, dt) { const f = K.flags.fake; if (!f) return; for (const g of K.goats) if (g.st === "idle" && Math.random() < dt * .25 && f.some(([x, y]) => Math.hypot(g.x - x - .5, g.y - y - .5) < 1.2)) { K.E.pop(g.x, g.y, "bonk"); g.fear = Math.min(80, g.fear + 25); } },
  over(K) { const f = K.flags.fake; if (!f) return; const { ctx, T } = K.E; for (const [x, y] of f) { FLOORS.one(ctx, "night-path", x, y, T); ctx.save(); ctx.globalAlpha = .12 + .1 * Math.sin(K.E.time * 2 + x); ctx.fillStyle = "#d8c8ff"; ctx.fillRect(x * T, y * T, T, T); ctx.restore(); } },
  stop: { at: "M", range: 4.5 }, food: { color: "#c0281e" },
  maze: { place: { i: { n: [1, 2, 3], at: [.2, .85], apart: 5 } } },
  lines: { foe: "Purr.", open: "Only the real lanes are left. The pen is open!", shut: "Some of this isn't real. Break the mirrors.", far: "I just saw me over there." },
  end: "Everyone is home. The real ones, we checked.",
  text: { goal: "Find the mirrors and stand by each until it breaks. When the last one goes, the pen opens.", rule: "In the smoke, some gaps in the hedges are only reflections: they shimmer, and nobody can walk through them. When the glass clears you see what's real, and the jaguar too." },
  rules: [["S", "His obsidian mirror shows false lanes. Break the illusion at the mirror stations and pen the goats."], ["S", "His jaguar prowls, hard to see in the smoke and plain when the glass clears."], "False gaps shimmer a little, so a careful eye can tell. Goats that bump into one get a fright."]
});
