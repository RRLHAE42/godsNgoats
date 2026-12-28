// UMAY, version 2 (Steppe pack). Maps, goat, food, clock and lines: the Steppe pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): kids follow their mothers; she shelters the young under her wings; Erlik's envoys go for a kid on its own.
const kid = g => g.mum != null, alone = (K, g) => kid(g) && !(K.E.dist(g, K.hero) < 1.6) && !K.goats.some(m => !kid(m) && K.out(m) && K.E.dist(m, g) < 1.7);
const envoy = { role: "mob", name: "Erlik's envoy", img: "erliks-envoys", h: 1.3, w: 1.5, move: "fly", when: "cold", hide: true, ring: "figma", word: "cold hands", brain(K, o, dt) { const E = K.E, l = K.goats.filter(g => K.free(g) && alone(K, g) && !K.all("wh").some(w => E.dist(w, g) < 2.2)); if (E.dist(o, K.hero) < 1.1 && o.rest <= 0) { o.rest = 4; E.pop(o.x, o.y, "!"); E.puff(o.x, o.y); } if (o.rest > 0) { K.fly(o, { x: o.hx, y: o.hy }, 1.6, dt); return true; } const t = l.sort((a, b) => E.dist(a, o) - E.dist(b, o))[0]; if (!t) { K.fly(o, { x: o.hx + Math.sin(E.time * .4 + o.hx) * 4, y: 3.5 }, .8, dt); return true; } if (K.fly(o, t, K.lv([1, 1.25, 1.5]), dt) || E.dist(o, t) < .7) { E.faint(t, 7, true); E.pop(t.x, t.y, "achoo"); o.rest = K.lv([7, 5, 4]); } return true; } };
window.GOD = PACK.god({
  id: "umay", figma: "Steppe/Umay", name: "Umay", pack: "Steppe", realm: "the summer pasture", next: { href: "../oya-v2/", name: "Oya" },
  land: { path: "grass-path", slow: "mud", hedge: "meadow" }, page: "#6a4a2c",
  halves: [{ id: "warm", bar: "#8a5a2a", pill: "#4a2c0c", flash: "255,225,160" }, { id: "cold", bar: "#34405e", pill: "#161c32", flash: "170,190,240", tint: "rgba(40,50,90,.2)" }],
  goatAlso: { kidIdle: ["kid-stand"], kidWalk: ["kid-walk-1", "kid-walk-2"], kidScared: ["kid-scared"], kidFaint: ["kid-faint"] },
  goatArt: (K, g, key) => kid(g) ? { faint: "kidFaint", scared: "kidScared", walk: "kidWalk", calm: "kidIdle" }[key] : null,
  pieces: {
    E: { role: "god", name: "Umay", img: "umay", h: 1.7, speed: .6, range: 7, aura: { r: 2.6, fear: -60, wake: true, col: "255,215,150" } },
    M: { ...envoy }, n: { ...envoy },
    w: { role: "spot", name: "her wings", img: "wings", h: 1.2, w: 1.8, aura: { r: 2.2, fear: -60, wake: true, col: "255,235,190" } },
    h: { role: "spot", name: "the hearth", img: "yurt-hearth", h: 1.4, w: 1.7, visit: true, work: 1.5, light: 2.5, pop: "lit!", aura: { r: 2.4, fear: -50, wake: true, col: "255,180,90" }, say: "The hearth is lit. Bring every mother and kid home." }
  },
  init(K) { const l = K.goats, n = Math.floor(l.length / 2); const m = l.filter((g, i) => i % 2 === 0); l.forEach((g, i) => { if (i % 2) g.mum = m[Math.floor(i / 2) % m.length].id ?? l.indexOf(m[Math.floor(i / 2) % m.length]); }); K.flags.kids = n; },
  mind(K, g, dt) { if (!kid(g) || g.st !== "idle") return false; const m = K.goats.filter(q => !kid(q) && K.out(q) && q.st !== "fainted").sort((a, b) => K.E.dist(a, g) - K.E.dist(b, g))[0]; if (m && m.st === "follow" && K.E.dist(m, g) < 2.4) { K.join(g); K.E.pop(g.x, g.y, "mama!"); } return false; },
  lock: { what: "hearth lit", shut: "The pen opens when the yurt hearth is lit.", open: "The hearth is lit and the pen is open!" },
  turn(K, id, first) { K.all("n").forEach(o => K.gone(o)); if (id === "cold" && !first) for (let i = 1; i < K.lv([1, 2, 3]); i++) { const s = K.randomPath((x, y) => Math.abs(x - K.hero.x) > 6 && Math.abs(x - K.hero.x) < 18); K.thing("n", Math.floor(s.x), Math.floor(s.y)); } },
  stop: { at: "Mn", range: 7, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Cold hands. Cold hands.", far: "Mine is the one eating my scarf." },
  end: "Everyone is home. The kids are not asleep.",
  text: { goal: "Light the yurt hearth to open the pen, then bring every mother and kid home.", rule: "Half of your goats are kids, the small ones. A loose kid runs after its mother when she walks past with you. In the cold, Erlik's envoys go for any kid on its own and it falls ill. Walk at an envoy to send it off." },
  rules: [["S", "She shelters the young: kids are safe under her wings."], ["S", "Kids follow their mothers."], ["S", "Envoys of Erlik bring sickness. They go for a kid on its own."], "A kid that falls ill lies down for 7 seconds, or gets up at once beside the hearth, her wings or Umay."]
});
