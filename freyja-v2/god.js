// FREYJA, version 2 (Norse pack). Maps, goat, food, clock and lines: the Norse pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): the four pieces of Brisingamen; her falcon cloak flies you over the hedges; her cat chariot races the lanes.
window.GOD = PACK.god({
  id: "freyja", figma: "Norse/Freyja", name: "Freyja", pack: "Norse", realm: "Freyja's field, Folkvangr", next: { href: "../veles-v2/", name: "Veles" },
  land: { path: "meadow-path", slow: "mud", hedge: "meadow" }, page: "#5a4a1c",
  halves: [{ id: "sunny", bar: "#6a5a14", pill: "#3a3004", flash: "255,235,130" }, { id: "cats", bar: "#6a2a4a", pill: "#3a1024", flash: "250,150,200" }],
  pieces: {
    E: { role: "god", name: "Freyja", img: "freyja", h: 1.6, speed: .5, range: 6, aura: { r: 2.6, fear: -50, col: "255,215,110" } },
    M: { role: "mob", name: "the cats", img: "cat-chariot", h: 1.15, w: 2.4, move: "lap", ring: [1, 1.2, 1.4], does: "scatter", cool: .4, word: "MROW", shoo: false, brain: cats },
    C: { role: "mob", name: "the cats", img: "cat-chariot", h: 1.15, w: 2.4, move: "lap", speed: 4, ring: [1, 1.2, 1.4], does: "scatter", cool: .4, word: "MROW", shoo: false, brain: cats },
    k: { role: "item", name: "falcon cloak", img: "falcon-cloak", h: .95, back: 24, pop: "whoosh!", say: "The falcon cloak! For a few seconds you can fly over the hedges.", got(K) { K.flyover(6); } },
    a: { role: "item", name: "Brisingamen", img: "necklace-pieces", need: true, h: .85, pop: "a piece!" }
  },
  lock: { what: "necklace pieces", shut: "The pen opens when Freyja's necklace is whole.", open: "The necklace is whole. The pen is open!" },
  turn(K, id, first) { K.all("C").forEach(o => K.gone(o)); if (id !== "cats" || first) return; for (let i = 1; i < K.lv([1, 2, 3]); i++) { const y = [1, 3, 5].filter(y => y !== Math.floor(K.one("M").y))[i - 1], s = K.randomPath((x, yy) => yy === y && Math.abs(x - K.hero.x) > 5); K.thing("C", Math.floor(s.x), Math.floor(s.y)); } },
  drawables: K => K.flags.fly > K.E.time ? [{ y: 98, d: () => { const im = K.E.art("art/falcon-cloak.png"), T = K.E.T; if (im) K.E.drawFeet(im, K.hero.x * T, (K.hero.y - .1) * T, T * .9, K.hero.face < 0); } }] : [],
  stop: { at: "MC", range: 6, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Mrrp.", far: "Do cats eat goats?" },
  end: "Everyone is home. The cats would like it known they won.",
  text: { goal: "Find the pieces of Freyja's necklace. When it's whole, the pen opens.", rule: "When the cats race, her chariot tears down the lanes and scatters goats. Step into a side lane. Her falcon cloak lets you fly over hedges for 6 seconds; your goats have to walk." },
  rules: [["S", "Four dwarves made Brisingamen, so there are four pieces to find."], ["S", "Her falcon cloak flies you over the walls."], ["S", "Her cat chariot races through and scatters goats."], "One lane of cats on easy, two on medium, three on hard. The cloak comes back after 24 seconds."]
});
function cats(K, o, dt) { if (K.phase !== "cats") { o.rest = .2; o.mv = false; return true; } o.dir ||= 1; const E = K.E, sp = K.lv([3.4, 4, 4.6]), t = E.tileAt(Math.floor(o.x + o.dir * .55), Math.floor(o.y)); if (["floor", "mud", "shrine"].includes(t)) { o.x += o.dir * sp * dt; o.stall = 0; } else { o.dir *= -1; o.stall = (o.stall || 0) + 1; if (o.stall > 1) { const s = K.randomPath((x, y) => y === Math.floor(o.y) && Math.abs(x - o.x) < 12); if (Math.floor(s.y) === Math.floor(o.y)) o.x = s.x; o.stall = 0; } } o.face = o.dir; o.mv = true; o.rest = Math.max(0, o.rest); if (o.rest <= 0) for (const g of K.near(o, K.lv([1, 1.2, 1.4]))) if (K.hit(g, "scatter", o)) { o.rest = .4; E.pop(o.x, o.y, "MROW"); } return true; }
