// PERUN, version 2 (Slavic pack). Maps, goat, food, clock and lines: the Slavic pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): find the serpent's tracks; lightning hits oaks, never the open.
window.GOD = PACK.god({
  id: "perun", figma: "Slavic/Perun", name: "Perun", pack: "Slavic", realm: "the oak hill", next: { href: "../mokosh-v2/", name: "Mokosh" },
  land: { path: "grass-path", slow: "mud", hedge: "meadow" }, page: "#3a4a24",
  halves: [{ id: "fair", bar: "#4a5a1c", pill: "#283408", flash: "235,250,150" }, { id: "thunder", bar: "#34345a", pill: "#161632", flash: "235,235,140", tint: "rgba(40,40,80,.2)" }],
  pieces: {
    E: { role: "god", name: "Perun", img: "perun", h: 1.6, speed: .7, range: 8, aura: { r: 2.2, fear: -40, col: "255,235,130" } },
    M: { role: "mob", name: "the lightning", img: "lightning", h: 1.4, w: 1.9, move: "fly", shoo: false, when: "thunder", hide: true, brain(K, o, dt) { const l = K.all("k").sort((a, b) => K.E.dist(a, K.hero) - K.E.dist(b, K.hero)).slice(0, 3); if (!l.length) return true; if (!o.g || !l.includes(o.g)) o.g = l[K.rnd(l.length)]; if (K.flags.held > K.E.time) return true; if (K.fly(o, { x: o.g.x, y: o.g.y - .6 }, 5, dt)) { K.strike({ x: o.g.x, y: o.g.y, r: K.lv([1.2, 1.4, 1.6]), wait: 1.3, does: "faint", word: "KRAK!" }); o.g = l[(l.indexOf(o.g) + 1) % l.length]; o.g = o.g || l[0]; K.flags.held = K.E.time + K.lv([3, 2.4, 1.9]); } return true; } },
    k: { role: "spot", name: "oak", img: "oak", h: 1.7, near(K, o, dt) { if (K.phase === "fair") for (const g of K.near(o, 1.8)) K.calm(g, 40 * dt); } },
    t: { role: "spot", name: "serpent tracks", img: "serpent-tracks", h: .8, w: 1.2, flat: true, r: .9, visit: true, work: .8, pop: "tracks!", say: "Serpent tracks. Perun nods. Find the rest." },
    a: { role: "item", name: "Perun's axe", img: "axe", h: .95, back: 26, pop: "clang!", say: "With the axe in hand, the lightning waits for 8 seconds.", got(K) { K.flags.held = K.E.time + 8; K.strikes = []; } }
  },
  lock: { what: "tracks found", shut: "The pen opens when Perun knows where the serpent went. Find its tracks.", open: "Perun knows where the serpent is. The pen is open!" },
  stop: { at: "Mk", range: 4, through: true }, food: {},
  maze: { place: { k: { n: [2, 2, 3], at: [.2, .95], apart: 4 } } },
  lines: { foe: "Rrrrumble.", far: "I like that tree. Can we stop under that tree?" },
  end: "Everyone is home, and not one hair is smoking.",
  text: { goal: "Find every serpent track so Perun knows where to throw. Then the pen opens.", rule: "In fair weather goats feel calm under the oaks. In thunder, lightning hits oak after oak and goats under one faint. It never strikes the open. The axe makes it wait." },
  rules: [["S", "Point Perun to the serpent by finding its tracks."], ["S", "Lightning hits the oaks, never the open. Goats love an oak in fair weather."], "A red circle shows which oak is next. Two or three extra oaks were added to the Figma maps so there's something to fear in every stretch."]
});
