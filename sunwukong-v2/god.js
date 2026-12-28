// SUN WUKONG, version 2 (Chinese pack). Maps, goat, food, clock and lines: the Chinese pack's Figma file. Rules from its lo-fi spec
// (AI assumptions): his hairs become small monkeys that steal goats; reach the monk Tang Sanzang; the White Bone Demon.
const FORMS = ["a kind old man", "a kind old woman", "a kind young woman", "White Bone Demon"];
window.GOD = PACK.god({
  id: "sunwukong", figma: "Chinese/Sun Wukong", name: "Sun Wukong", pack: "Chinese", realm: "Flower Fruit Mountain", next: { href: "../pele-v2/", name: "Pele" },
  land: { path: "mountain-path", slow: "mud", hedge: "meadow" }, page: "#5a4414",
  halves: [{ id: "good", bar: "#6a5214", pill: "#3a2c04", flash: "255,235,130" }, { id: "tricks", bar: "#7a2a14", pill: "#421004", flash: "255,160,90" }],
  pieces: {
    E: { role: "god", name: "Sun Wukong", img: "sun-wukong", h: 1.6, speed: 1, range: 9 },
    M: { role: "mob", name: "monkey copies", img: "monkey-copies", h: 1.1, w: 1.8, move: "stroll", when: K => K.phase === "tricks" || K.all("Mn").some(o => o.carry), hide: true, speed: 1.4, range: 9, ring: [1.1, 1.3, 1.4], does: "take", to: "far", haul: [1.8, 2.1, 2.4], cool: 4, word: "mine!", takeSay: "A monkey copy has your goat! Chase it and it drops it.", shoo: false },
    n: { role: "mob", name: "monkey copy", img: "monkey-copies", h: 1, w: 1.6, move: "hunt", speed: [1.3, 1.5, 1.7], sight: [4, 5, 6], range: 8, ring: 1, does: "take", to: "far", haul: [1.8, 2.1, 2.4], cool: 5, word: "mine!", shoo: false },
    w: { role: "mob", name: "White Bone Demon", label: (K, o) => FORMS[o.fm || 0], img: "white-bone-demon", h: 1.5, move: "hunt", speed: [.8, .95, 1.1], sight: [2.4, 3, 3.6], range: 6, ring: [.9, 1, 1.1], does: "faint", cool: 6, word: "BOO", brain(K, o, dt) { o.f1 = (o.f1 == null ? 8 : o.f1) - dt; if (o.f1 <= 0) { o.f1 = 8; o.fm = ((o.fm || 0) + 1) % 4; K.E.puff(o.x, o.y); } return false; } },
    f: { role: "item", name: "his staff", img: "staff", back: 22, h: .9, w: 1.3, pop: "stretch!", say: "The staff! Every copy near you pops.", got(K, o) { K.E.shake = .2; for (const m of K.all("n")) if (K.E.dist(m, o) < 10) { if (m.carry) { m.carry.st = "idle"; m.carry.grace = 2; m.carry = null; } K.E.puff(m.x, m.y); K.gone(m); } for (const m of K.all("M")) m.rest = 10; } },
    c: { role: "item", name: "somersault cloud", img: "cloud", back: 24, h: .9, pop: "wheee!", say: "The somersault cloud carries you over the hedges for a few seconds.", got(K) { K.flyover(6); } },
    t: { role: "spot", name: "Tang Sanzang", img: "tang-sanzang", h: 1.5, visit: true, work: [1.5, 2, 2], pop: "om...", aura: { r: 2.4, fear: -60, wake: true, col: "255,215,130" }, say: "The monk chants, and Wukong gives every goat back.", got(K) { for (const m of K.all("Mn")) { if (m.carry) { m.carry.st = "idle"; m.carry.grace = 3; m.carry = null; } } K.all("n").forEach(m => { K.E.puff(m.x, m.y); K.gone(m); }); K.flags.calm = 1; } }
  },
  lock: { what: "chant heard", shut: "The pen opens when you've reached the monk Tang Sanzang.", open: "Wukong's headband is on tight. The pen is open!" },
  turn(K, id, first) { if (first) return; if (id === "tricks") { const e = K.one("E"), n = K.flags.calm ? 1 : K.lv([1, 2, 3]); for (let i = 0; i < n; i++) { const s = K.open(e, 1, 5); K.thing("n", s.x, s.y); K.E.puff(s.x + .5, s.y + .5); } } else K.all("n").forEach(m => { if (m.carry) { m.carry.st = "idle"; m.carry.grace = 2; m.carry = null; } K.E.puff(m.x, m.y); K.gone(m); }); },
  drawables: K => K.flags.fly > K.E.time ? [{ y: K.hero.y - .01, d: () => { const im = K.E.art("art/cloud.png"), T = K.E.T; if (im) K.E.drawFeet(im, K.hero.x * T, (K.hero.y + .6) * T, T * .8, false); } }] : [],
  stop: { at: "nMw", range: 5, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Ooh! Goat!", far: "There are too many monkeys." },
  end: "Everyone is home. He says you're welcome.",
  text: { goal: "Find the monk Tang Sanzang and stay for his chant. Then the pen opens.", rule: "When Wukong plays tricks, small monkeys grab goats and run. Chase one and it drops the goat. The White Bone Demon looks like somebody kind, but goats near her faint. The staff pops copies; the cloud carries you over hedges." },
  rules: [["S", "He plucks hairs that become little monkeys who steal goats. Chase one and it drops the goat."], ["S", "The White Bone Demon changes shape three times."], ["S", "Tang Sanzang's chant makes Wukong return the goats, then pen them."], "The staff pops every copy within 10 squares. After the chant only one copy comes at a time."]
});
