// YESOD, version 2 (Hermetic pack): Artemis with the moon, the ninth sphere. Maps, goat, food, clock and lines: the Hermetic pack's
// Figma file. Rules from its lo-fi spec (AI assumptions): dream goats have no reflection; moon pools; the clockwork moves the walls.
const dream = { role: "mob", name: "a dream goat", label: (K, o) => K.all("p").some(p => K.E.dist(p, o) < 3) ? "no reflection" : "", face: "dream-goat", img: { idle: K => "../terrain/art/pack/goat-stand.png", walk: K => ["../terrain/art/pack/goat-walk-1.png", "../terrain/art/pack/goat-walk-2.png"] }, h: .82, alpha: (K, o) => .72 + .14 * Math.sin(K.E.time * 2 + o.hx), move: "stroll", speed: 1.1, range: 9, shoo: false, lure: { r: [2.2, 2.6, 3], secs: [4, 5, 6], every: [9, 7, 6], first: 4, word: "baa" }, brain(K, o) { if (K.E.dist(o, K.hero) < .7) { K.E.puff(o.x, o.y, 8, 1.2); K.E.pop(o.x, o.y, "only a dream"); for (const g of K.goats) if (g.st === "led" && g.to === o) { g.st = "idle"; K.join(g); } K.gone(o); return true; } return false; } };
window.GOD = PACK.god({
  id: "yesod", figma: "Hermetic/Artemis", name: "Yesod", pack: "Hermetic", realm: "Yesod, the moonlit clockwork of Artemis", next: { href: "../malkuth-v2/", name: "Malkuth" },
  land: { path: "night-path", slow: "mud", hedge: "night" }, page: "#4a3a7a",
  halves: [{ id: "moon", bar: "#5a4a90", pill: "#2a2250", flash: "230,225,255" }, { id: "clock", bar: "#3a5a7a", pill: "#162c40", flash: "180,220,250" }],
  art: { "dream-goat": "dream-goat" },
  pieces: {
    E: { role: "god", name: "Artemis", img: "artemis-with-the-moon", h: 1.8, speed: .6, range: 7, light: 3, aura: { r: 2.6, fear: -60, wake: true, col: "225,225,255" } },
    M: { ...dream }, d: { ...dream },
    p: { role: "spot", name: "moon pool", img: "moon-pool", h: .9, w: 1.5, flat: true, light: 2.6, near(K, o) { if (K.E.dist(o, K.hero) < 1 && !(o.cd > K.E.time)) { o.cd = K.E.time + 10; const l = K.all("Md").filter(d => K.E.dist(d, o) < 9); K.E.popBig(o.x, o.y, "I SEE"); if (l.length) { for (const d of l) { K.E.puff(d.x, d.y, 8, 1.2); K.gone(d); } K.say("The water shows only real goats. The dream ones fade."); } } } },
    t: { role: "mob", name: "the moon tortoise", kind: true, img: "moon-tortoise", h: .9, w: 1.3, move: "stroll", speed: .4, range: 5, shoo: false, light: 2, aura: { r: 2, fear: -60, col: "215,215,255" } }
  },
  init(K) { K.dark({ r: [6, 5.4, 4.8], a: .4, tint: "24,18,60" }); },
  step(K, dt) { const h = K.hero; if (Math.hypot(h.vx, h.vy) < .2) { K.flags.st = (K.flags.st || 0) + dt; if (K.flags.st > 5) { K.flags.st = 0; if (K.all("Md").length < K.lv([4, 6, 8])) { const s = K.open(h, 2, 5); K.thing("d", s.x, s.y); K.E.pop(h.x, h.y - .5, "zzz"); if (K.seenOnce("nod")) K.say("You nodded off for a moment, and there's another dream goat."); } } } else K.flags.st = 0; },
  turn(K, id, first) { if (first || id !== "clock") return; K.E.shake = .15; K.reshape(K.lv([3, 5, 7]), { x: K.hero.x, y: K.hero.y, r: 12 }); K.E.popBig(K.hero.x, K.hero.y - .6, "tick"); if (K.seenOnce("tick")) K.say("The clockwork turns one notch and the walls move with it."); if (K.all("Md").length < K.lv([3, 4, 6])) { const s = K.open(K.hero, 3, 7); K.thing("d", s.x, s.y); } },
  stop: { at: "Md", range: 4.4 }, food: { name: "moon cheese" }, maze: { place: {} },
  lines: { foe: "Baa. (No reflection.)", far: "I fainted in the dream too." },
  end: "Everyone is home. All of them real.",
  text: { goal: "Bring the real goats home by moonlight.", rule: "Dream goats look almost real, and real goats follow them. Touch one and it's gone. Step up to a moon pool and every dream goat nearby fades. Stand still too long and you nod off, and another one appears. The clockwork moves some hedges on the clock." },
  rules: [["S", "Each goat has a dream copy that wanders off. Only real goats have a reflection."], ["S", "Stand still too long and you nod off, and more copies appear."], ["S", "Every new phase of the moon turns the clockwork one notch and moves the walls."], "Moved hedges never cut anyone off. Dream goats look a little see-through."]
});
