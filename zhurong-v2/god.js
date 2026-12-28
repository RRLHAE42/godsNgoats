// ZHURONG, version 2 (Chinese pack). Maps, goat, food, clock and lines: the Chinese pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): fire hedges; when Gonggong strikes the pillar the whole map tilts; five colored stones stop the tilt.
window.GOD = PACK.god({
  id: "zhurong", figma: "Chinese/Zhurong", name: "Zhurong", pack: "Chinese", realm: "the foot of Mount Buzhou", next: { href: "../nuwa-v2/", name: "Nuwa" },
  land: { path: "mountain-path", slow: "mud", hedge: "dry" }, page: "#5a2a14",
  halves: [{ id: "level", bar: "#7a3a14", pill: "#421c04", flash: "255,200,110" }, { id: "tilt", bar: "#1f4a6a", pill: "#0a2438", flash: "130,205,250" }],
  pieces: {
    E: { role: "god", name: "Zhurong", img: "god", h: 1.8, speed: .6, range: 7, aura: { r: 2.2, fear: -30, col: "255,170,80" } },
    M: { role: "mob", name: "Gonggong", img: "gonggong", h: 1.7, move: "stroll", speed: [.9, 1, 1.15], range: 9, ring: [1.3, 1.6, 1.8], does: "scatter", cool: 4, word: "SPLASH", shoo: false },
    h: { role: "spot", name: "fire hedge", img: "fire-hedge", h: 1, w: 1.6, light: 2, aura: { r: [1, 1.2, 1.3], fear: [36, 44, 52], col: "250,110,30" } },
    s: { role: "item", name: "sky stone", img: "five-stones", need: true, h: .9 },
    p: { role: "spot", name: "the pillar", img: "broken-pillar", h: 1.6, w: 1.8, shelter: 2, aura: { r: 2, fear: -20, col: "190,210,240" } }
  },
  lock: { what: "sky stones", shut: "The pen opens when all five sky stones are found.", open: "Five stones, and the sky holds. The pen is open!" },
  turn(K, id, first) { K.wind = null; if (id !== "tilt" || first || !K.locked()) return; const d = Math.random() < .5 ? -1 : 1; K.flags.d = d; K.E.shake = .5; K.E.popBig(K.hero.x, K.hero.y - .5, "BOOM!"); K.after(.8, K => { K.wind = { x: d * K.lv([1.1, 1.4, 1.7]), y: K.lv([.2, .3, .4]), secs: 13 }; }); if (K.seenOnce("tilt")) K.say("The whole world tilts! Lean the other way, or hold on by the pillar."); },
  step(K) { if (!K.locked()) K.wind = null; },
  under(K) { if (!K.wind) return; const { ctx, T, W, H } = K.E; ctx.save(); const g = ctx.createLinearGradient(0, 0, W * T, 0), a = "rgba(20,40,80,.3)", b = "rgba(20,40,80,0)"; g.addColorStop(0, K.flags.d < 0 ? a : b); g.addColorStop(1, K.flags.d < 0 ? b : a); ctx.fillStyle = g; ctx.fillRect(0, 0, W * T, H * T); ctx.restore(); },
  stop: { at: "M", range: 4.5 }, food: {},
  maze: { place: {} },
  lines: { foe: "I'll knock the whole sky down!", far: "Why is everything leaning?" },
  end: "Everyone is home, and the floor is flat again.",
  text: { goal: "Find the five sky stones. They stop the tilting and open the pen.", rule: "When Gonggong strikes the pillar the whole map tilts and everyone slides one way until it settles. Goats beside the pillar hold on. Fire hedges frighten goats that come close." },
  rules: [["S", "Fire burns in the hedges; goats keep clear of it."], ["S", "When Gonggong strikes the pillar, the whole map tilts and goats slide."], ["S", "Gather the five-colored stones that Nuwa used to patch the sky to stop the tilt, then pen the goats."], "A tilt lasts about 13 seconds. The direction is a coin toss."]
});
