// AETHER, version 2 (Hermetic pack), the path of the Fool. Maps, goat, food, clock and lines: the Hermetic pack's Figma file. Rules
// from its lo-fi spec (AI assumptions): you walk on nothing; don't stop too long; Night's veil; weather vanes.
window.GOD = PACK.god({
  id: "aether", figma: "Hermetic/Aether", name: "Aether", pack: "Hermetic", realm: "the cloud road", next: { href: "../rhea-v2/", name: "Rhea" },
  land: { path: "snow-path", slow: "shallow-water", slowKind: "water-partial", hedge: "meadow" }, page: "#5aa0d0",
  halves: [{ id: "bright", bar: "#4a90c4", pill: "#1c4a70", flash: "255,255,235" }, { id: "veil", bar: "#2a2a5a", pill: "#101030", flash: "170,170,240" }],
  pieces: {
    E: { role: "god", name: "Aether", img: "aether", h: 1.7, speed: .7, range: 8, light: 3, aura: { r: 2.6, fear: -70, wake: true, col: "255,255,225" } },
    M: { role: "mob", name: "Night's veil", img: "nights-veil", h: 1.4, w: 2, move: "fly", speed: 1, range: 9, when: "veil", hide: true, ring: "figma", does: "scare", cool: 3.5, word: "hushhh", shoo: false },
    c: { role: "spot", name: "cloud step", img: "cloud-step", h: .8, w: 1.5, flat: true, aura: { r: 1.6, fear: -50, col: "255,255,255" } },
    v: { role: "spot", name: "weather vane", img: "weather-vane", h: 1.4, light: 2.2, visit: true, work: .8, pop: "this way!" }
  },
  lock: { what: "vanes turned", shut: "The pen opens when every weather vane points home.", open: "Every vane points home. The pen is open!" },
  step(K, dt) { const h = K.hero, E = K.E; if (Math.hypot(h.vx, h.vy) < .25 && !K.all("v").some(v => !v.used && E.dist(v, h) < 1.3)) { K.flags.st = (K.flags.st || 0) + dt; if (K.flags.st > 3) { for (const g of K.flock) g.fear = Math.min(90, g.fear + 24 * dt); if (!K.flags.warn) { K.flags.warn = 1; E.popBig(h.x, h.y - .7, "don't look down"); if (K.seenOnce("down")) K.say("Stop too long and the goats look down. Keep walking."); } } } else { K.flags.st = 0; K.flags.warn = 0; } },
  turn(K, id) { if (id === "veil") K.dark({ r: [3.4, 3, 2.7], a: .72, tint: "24,20,66" }); else K.dark(null); },
  under(K) { const { ctx, T, time } = K.E, l = K.flags.puffs ||= []; const h = K.hero; if (!l.length || Math.hypot(l[l.length - 1].x - h.x, l[l.length - 1].y - h.y) > .5) { l.push({ x: h.x, y: h.y, t: time }); if (l.length > 26) l.shift(); } ctx.save(); ctx.fillStyle = "#fff"; for (const p of l) { const a = Math.max(0, 1 - (time - p.t) / 4); ctx.globalAlpha = .85 * a; for (const [a2, b, r] of [[-.22, .3, .16], [0, .24, .22], [.22, .3, .16]]) { ctx.beginPath(); ctx.arc((p.x + a2) * T, (p.y + b) * T, r * T, 0, 7); ctx.fill(); } } ctx.restore(); },
  stop: { at: "M", range: 8, through: true }, food: {}, maze: { place: {} },
  lines: { foe: "Hushhhh.", far: "I looked down." },
  end: "Everyone is home, and back on solid ground.",
  text: { goal: "Turn every weather vane so it points home. Then the pen opens.", rule: "A cloud appears under each step you take. Stop for more than three seconds and your goats look down and panic. When Night pulls her veil across it goes dark: follow the light of the weather vanes." },
  rules: [["S", "You walk on nothing. A cloud appears under each step, as long as nobody looks down."], ["S", "Stop for too long and the goats look down."], ["S", "Night's veil hides the clouds, not the way. Follow the weather vanes."], "Standing at a vane doesn't count as stopping."]
});
