// RAIJIN, version 2 (Japanese pack). Maps, goat, food, clock and lines: the Japanese pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): thunder drums, Fujin's wind, the raiju that leaps where lightning lands; goats hide under the torii roofs.
const roof = (K, q) => K.all("t").some(t => K.E.dist(t, q) < 1.9);
window.GOD = PACK.god({
  id: "raijin", figma: "Japanese/Raijin", name: "Raijin", pack: "Japanese", realm: "the rice terraces", next: { href: "../amaterasu-v2/", name: "Amaterasu" },
  land: { path: "grass-path", slow: "shallow-water", slowKind: "water-partial", hedge: "meadow" }, page: "#2c4452",
  halves: [{ id: "rain", bar: "#2f5560", pill: "#122e36", flash: "170,225,240" }, { id: "drums", bar: "#4a2a5e", pill: "#260f36", flash: "240,220,110", tint: "rgba(50,40,90,.18)" }],
  walls: { columns: ["rice-terraces", "../terrain/art/kit/boulder.png"] },
  pieces: {
    E: { role: "god", name: "Raijin", img: "god", h: 1.8, speed: .6, range: 7 },
    M: { role: "mob", name: "the raiju", img: "raiju", h: 1, w: 1.8, move: "hunt", when: "drums", hide: true, speed: [1, 1.15, 1.3], sight: [2.8, 3.3, 3.9], range: 6, ring: "figma", does: (K, g) => roof(K, g) ? false : K.hit(g, "faint", null), cool: 4, word: "ZAP" },
    r: { role: "spot", name: "thunder drum", img: "drums", h: 1.3, near(K, o, dt) { if (K.phase !== "drums") return; o.b = (o.b == null ? 1 : o.b) - dt; if (o.b <= 0) { o.b = K.lv([4, 3.4, 2.8]); o.ring = .01; K.E.pop(o.x, o.y, "DOOM"); } if (o.ring) { o.ring += dt * 3.2; for (const g of K.goats) if (K.free(g) && Math.abs(K.E.dist(g, o) - o.ring) < .25 && !roof(K, g) && !(g.bz > K.E.time)) { g.bz = K.E.time + 1.5; g.fear = Math.min(96, g.fear + 30); } if (o.ring > 4) o.ring = 0; } } },
    w: { role: "mob", name: "Fujin", img: "fujin", h: 1.6, move: "stroll", speed: .7, range: 5, shoo: false },
    t: { role: "spot", name: "torii gate", img: "torii", h: 1.6, w: 1.7, visit: true, shelter: 1.9, pop: "welcome", aura: { r: 1.9, fear: -50, col: "240,120,90" } }
  },
  lock: { what: "torii gates", shut: "The pen opens when you've led the way through every torii gate.", open: "Through the last torii. The pen is open!" },
  turn(K, id, first) { if (id === "drums" && !first) { K.wind = { x: (Math.random() < .5 ? -1 : 1) * K.lv([.6, .8, 1]), secs: 15 }; const m = K.one("M"), s = K.open(K.hero, 4, 7); K.strike({ x: s.x + .5, y: s.y + .5, r: 1, wait: 1.4, does: "scare", word: "KRAK!", fn(K, q) { m.x = q.x; m.y = q.y; m.tx = Math.floor(q.x); m.ty = Math.floor(q.y); m.home = null; } }); } else K.wind = null; },
  under(K) { const { ctx, T } = K.E; ctx.save(); ctx.strokeStyle = "rgba(255,230,120,.8)"; ctx.lineWidth = T * .1; for (const o of K.all("r")) if (o.ring) { ctx.globalAlpha = Math.max(0, 1 - o.ring / 4); ctx.beginPath(); ctx.arc(o.x * T, o.y * T, o.ring * T, 0, 7); ctx.stroke(); } ctx.restore(); },
  stop: { at: "M", range: 8, through: true }, food: {},
  maze: { place: { t: { n: [1, 2, 2], at: [.2, .9], apart: 6 } } },
  lines: { foe: "Zzzap! Is that a belly button?", far: "Why is the sky drumming?" },
  end: "Everyone is home, belly buttons and all.",
  text: { goal: "Walk through every torii gate to open the pen.", rule: "When Raijin drums, rings of thunder frighten goats, Fujin's wind pushes everyone sideways, and the raiju leaps out where lightning lands. Under a torii roof your goats are safe from all of it." },
  rules: [["S", "Bring the herd through the torii gates to the pen. Goats hide under shrine roofs in the storm."], ["S", "Thunder drums ring the map and Fujin's wind bag blows goats sideways."], ["S", "The raiju leaps out where lightning strikes."], "Goats within about two squares of a torii are sheltered. One or two gates were added to the Figma maps so there's a next shelter to run for."]
});
