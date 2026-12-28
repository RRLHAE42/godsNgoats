// MAMA KILLA, version 2 (Andean pack). Maps, llama, food, clock and lines: the Andean pack's Figma file. Rules from its lo-fi spec
// (AI assumptions): moonlight and eclipse; the puma bites the moon; ringing bells drives him off.
window.GOD = PACK.god({
  id: "mamakilla", figma: "Andean/Mama Killa", name: "Mama Killa", pack: "Andean", realm: "the moonlit lake shore", next: { href: "../ahpuch-v2/", name: "Ah Puch" },
  land: { path: "night-path", slow: "shallow-water", slowKind: "water-partial", hedge: "night" }, page: "#24304e",
  halves: [{ id: "moon", bar: "#2f3f6a", pill: "#151f3c", flash: "200,215,255" }, { id: "eclipse", bar: "#3a1a34", pill: "#1c0a1a", flash: "210,90,120" }],
  art: Object.fromEntries("llama llama-walk-a llama-walk-b llama-scared llama-grumpy".split(" ").map(n => [n, `pachamama/art/clean/${n}.png`])),
  goat: { name: "llamas", dir: "art", idle: ["llama"], walk: ["llama-walk-a", "llama-walk-b"], scared: ["llama-scared"], faint: ["llama-grumpy"], note: "Pachamama's llama, shared until Mama Killa has her own" },
  walls: { columns: ["eclipse", "../terrain/art/kit/boulder-ash.png"] },
  pieces: {
    E: { role: "god", name: "Mama Killa", img: "mama-killa", h: 1.6, speed: .5, range: 7, light: 3, aura: { r: 2.6, fear: -50, col: "210,220,255" } },
    M: { role: "mob", name: "the puma", img: "puma", h: 1, w: 1.8, move: "hunt", speed: [.9, 1, 1.15], sight: [2.6, 3.2, 3.8], range: 7, ring: "figma", does: "eat", cool: [12, 10, 8], eat: "was carried off by the puma", shoo: false },
    b: { role: "spot", name: "bells", img: "bells", h: 1.1, r: 1, visit: true, light: 1.8, pop: "DING!", say: "Bells! The puma hates the noise.", enter(K, o) { K.E.popBig(o.x, o.y, "DING DONG!"); K.E.shake = .15; for (const m of K.all("M")) { m.rest = 12; m.flee = 2; K.E.pop(m.x, m.y, "!"); } for (const g of K.near(o, 5)) K.calm(g, 70); if (K.phase === "eclipse") K.dark({ r: 5.2, a: .5, tint: "14,16,46" }); } }
  },
  lock: { what: "bells rung", shut: "The pen opens when every bell has been rung.", open: "Every bell is ringing. The puma is gone and the pen is open!" },
  turn(K, id) { K.dark(id === "moon" ? { r: [6, 5.4, 4.8], a: .42, tint: "14,18,54" } : { r: [2.9, 2.6, 2.3], a: .84, tint: "26,8,30", fear: [2, 4, 5][K.L.n] }); },
  step(K) { if (!K.locked()) for (const m of K.all("M")) m.rest = Math.max(m.rest, 1); },
  stop: { at: "M", range: 5 }, food: { color: "#c8503a" },
  maze: { place: {} },
  lines: { foe: "Mrrrow. Shiny.", open: "Listen to that! The pen is open!", shut: "Ring every bell first.", far: "The moon looks bitten." },
  end: "Everyone is home, and so is the moon.",
  text: { goal: "Ring every set of bells to drive off the puma. Then the pen opens.", rule: "By moonlight you see about half the maze. In an eclipse it goes dark and the puma hunts. Ring a bell and he runs, and the llamas near it calm down." },
  rules: [["S", "In an eclipse the puma attacks the moon and it goes dark. Ring bells to drive him off, then pen the llamas."], "A bell scares the puma away for 12 seconds and calms llamas within 5 squares. Any bell can be rung again."]
});
