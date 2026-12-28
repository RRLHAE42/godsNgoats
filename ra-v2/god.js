// RA, version 2 (Egyptian pack). From the lo-fi spec and the first build (AI assumptions): day and night take turns; the gates of
// the Duat open at night; goats keep to the light of the sun barque; Apep goes for the barque and puts it out.
window.GOD = PACK.god({
  id: "ra", name: "Ra", pack: "Egyptian", realm: "the twelve hours of the Duat", breed: "Barki goats", next: { href: "../isis-v2/", name: "Isis" },
  land: { path: K => K.phase === "night" ? "night-path" : "sand-path", slow: "quicksand", slowKind: "quicksand", hedge: "dry" }, page: "#6a4a14",
  halves: [{ id: "day", label: "Day", secs: [12, 11, 10], bar: "#7a5410", pill: "#442c04", flash: "255,220,110" }, { id: "night", label: "Night", secs: [24, 26, 28], bar: "#1b2350", pill: "#0d1233", flash: "110,130,230" }],
  walls: { columns: ["desert-tiles", "../terrain/art/kit/boulder.png"] },
  pieces: {
    E: { role: "god", name: "Ra", img: "ra", h: 1.6, speed: .5, range: 5, aura: { r: 2, fear: -30 }, when: K => true, light: 2 },
    B: { role: "mob", name: "sun barque", kind: true, img: "sun-barque", h: 1.15, w: 2, move: "lap", speed: [.9, 1, 1.1], light: (K, o) => o.out > K.E.time ? 0 : 4.2, aura: { r: 3.4, fear: -30, hide: false }, shoo: false },
    P: { role: "mob", name: "Apep", img: "apep", h: .8, w: 2.2, move: "hunt", when: "night", hide: true, speed: [.85, 1, 1.25], sight: [2, 2.6, 3.5], range: 6, ring: [.8, .85, .95], does: "eat", cool: [14, 11, 8], eat: "was swallowed by Apep",
      brain(K, o, dt) { const b = K.one("B"), E = K.E; if (o.rest > 0 || o.flee > 0 || !b || b.out > E.time || E.dist(o, b) > 9) return false; if (K.near(o, 2.5).length) return false; if (K.go(o, b, 1.5, dt) || E.dist(o, b) < .8) { b.out = E.time + 5; o.rest = 8; E.popBig(b.x, b.y, "gulp"); if (K.seenOnce("gulp")) K.say("Apep swallowed the light! It comes back in a moment."); } return true; } },
    G: { role: "spot", name: "gate", img: "12-gate-markers", h: 1.2, w: 1.3, solid: true, visit: true, when: "night", pop: "an hour passes", light: (K, o) => o.used ? 2.2 : .9 }
  },
  lock: { what: "gates", shut: "The pen opens once you've passed every gate of the night.", open: "Every hour of the night is done. The pen is open!" },
  stop: { at: "P", range: 4.5, through: true }, food: { name: "sun cakes", color: "#f2b632" },
  turn(K, id) { K.dark(id === "night" && K.locked() ? { r: [3, 2.6, 2.3], a: .8, tint: "10,14,48", fear: [3, 5, 7][K.L.n] } : null); },
  step(K) { if (K.phase === "night" && !K.locked() && K.night) { K.dark(null); K.E.shake = .1; } },
  maze: { seed: 103, style: "mirror", names: ["Six hours of night", "Nine hours of night", "The twelve gates"], w: [48, 66, 86], x: [5, 7, 9], place: { E: { at: [.3, .5] }, B: { at: [.3, .6], line: true, lane: 3 }, P: { at: [.7, .95] }, G: { n: [6, 9, 12], at: [.18, 1], solid: true, apart: 3 } } },
  lines: { breed: "Barki goats.|Desert goats. Not fans of the dark.", hello: "By day I shine.|By night I sail.", foe: "Sssso much light. Let me help.", rule: "Apep eats goats in the dark. He also goes for the barque, and puts it out.", turn: "Into the night. Mind the gates.", again: "Morning already?", open: "The night is done. The pen is open!", shut: "Not until every gate is passed.", far: "It's very dark over here." },
  end: "The sun is up and everyone is home.",
  text: { goal: "Walk up to every gate of the night to open the pen. They only wake in the dark.", rule: "At night, stay near the light of the sun barque. Apep the serpent hunts goats in the dark and swallows the barque's light." },
  rules: [["S", "Day and night take turns. The gates of the Duat are open only at night; pass them all and dawn opens the pen."], ["S", "Apep hunts goats and goes for the barque; if he reaches it the light is out for 5 seconds."], "Six gates on easy, nine on medium and all twelve on hard, so the easy map stays short."]
});
