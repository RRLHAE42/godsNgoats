// IXCHEL, version 2 (Mesoamerican pack). Maps, goat, food, clock and lines: the Mesoamerican pack's Figma file. Rules from its lo-fi
// spec (AI assumptions): collect her threads and she weaves a rainbow bridge; at new moon the glowing rabbit leads goats.
window.GOD = PACK.god({
  id: "ixchel", figma: "Mesoamerican/Ixchel", name: "Ixchel", pack: "Mesoamerican", realm: "the moon's island", next: { href: "../tlaloc-v2/", name: "Tlaloc" },
  land: { path: "night-path", slow: "shallow-water", slowKind: "water-partial", hedge: "night" }, page: "#3a2c5a",
  halves: [{ id: "full", bar: "#5a4a8a", pill: "#2c2250", flash: "225,215,255" }, { id: "new", bar: "#1c1a34", pill: "#0c0a1c", flash: "120,110,200" }],
  walls: { columns: ["moon-phases", "../terrain/art/kit/boulder-ash.png"] },
  pieces: {
    E: { role: "god", name: "Ixchel", img: "god", h: 1.7, speed: .5, range: 6, light: 2.6, aura: { r: 2.4, fear: -50, col: "220,200,255" } },
    M: { role: "mob", name: "the dark", h: 1, move: "stroll", speed: 1, range: 8, ring: "figma", does: "scare", cool: 2, word: "boo", when: "new", hide: true, shoo: false },
    r: { role: "mob", name: "moon rabbit", kind: true, img: "rabbit", h: .9, move: "stroll", speed: 1.2, range: 5, shoo: false, light: K => K.phase === "new" ? 3.4 : 0,
      brain(K, o, dt) { if (K.phase !== "new") return false; const E = K.E; for (const g of K.near(o, 3.2)) if (g.st === "idle" || g.st === "scatter") { K.lead(g, o, 14); g.tag = "ooh"; g.stubborn = false; } if (E.dist(o, K.hero) < 7 || K.near(o, 3).length) K.go(o, K.gate(), 1.9, dt); return true; } },
    t: { role: "item", name: "thread", img: "loom-threads", need: true, h: .8, light: 1.2 }
  },
  lock: { what: "threads", shut: "The pen opens when Ixchel has every thread for her bridge.", open: "The rainbow bridge is woven. The pen is open!" },
  turn(K, id, first) { K.dark(id === "new" ? { r: [2.9, 2.6, 2.3], a: .84, tint: "12,8,40", fear: [2, 3, 5][K.L.n] } : null); if (id === "full" && !first) { const r = K.one("r"); if (r) { r.home = null; } } },
  over(K) { if (K.locked()) return; const b = K.gate(), { ctx, T } = K.E, im = K.E.art("art/rainbow-bridge.png"); if (im) ctx.drawImage(im, (b.x - 1.2) * T, (b.y - 2.6) * T, T * 3, T * 3 * im.height / im.width); },
  art: { "rainbow-bridge": "rainbow-bridge" },
  stop: { at: "Mr", range: 4.5, through: true }, food: { color: "#e08a2a" },
  maze: { place: { t: { n: [2, 3, 3], at: [.2, .9], apart: 3 } } },
  lines: { foe: "...", open: "Seven colors, one bridge. The pen is open!", shut: "She still needs thread.", far: "That rabbit is glowing." },
  end: "Everyone is home, by rainbow.",
  text: { goal: "Collect every thread for Ixchel's rainbow bridge. When it's woven, the pen opens.", rule: "At new moon it goes dark, and the glowing moon rabbit runs for home. Loose goats follow it. The dark scares any goat it touches." },
  rules: [["S", "Seven threads weave the rainbow bridge that opens the pen."], ["S", "At new moon it's dark, the moon rabbit glows, and goats follow it. So should you."], "The rabbit runs toward the pen and waits when nobody is near it."]
});
