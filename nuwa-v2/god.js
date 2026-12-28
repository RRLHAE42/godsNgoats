// NUWA, version 2 (Chinese pack). Maps, goat, food, clock and lines: the Chinese pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): the sky falls and leaves holes; colored stones patch them; set four pillars; clay figures calm goats.
window.GOD = PACK.god({
  id: "nuwa", figma: "Chinese/Nuwa", name: "Nuwa", pack: "Chinese", realm: "the world with a hole in its sky", next: { href: "../sunwukong-v2/", name: "Sun Wukong" },
  land: { path: "dry-riverbed", slow: "mud", hedge: "meadow" }, page: "#3a4a3a",
  halves: [{ id: "quiet", bar: "#3a5a44", pill: "#1a3022", flash: "200,240,200" }, { id: "fall", bar: "#5a3a5e", pill: "#2e1a34", flash: "230,170,240", tint: "rgba(80,40,100,.14)" }],
  pieces: {
    E: { role: "god", name: "Nuwa", img: "nuwa", h: 1.7, speed: .6, range: 7, aura: { r: 2.4, fear: -50, wake: true, col: "180,240,190" } },
    M: { role: "mob", name: "the falling sky", img: "five-stones", h: 1, w: 1.8, move: "fly", when: "fall", hide: true, shoo: false, brain(K, o, dt) { K.fly(o, { x: K.hero.x + Math.sin(K.E.time) * 3, y: 1.6 }, 3, dt); o.w8 = (o.w8 == null ? 1 : o.w8) - dt; if (o.w8 <= 0) { o.w8 = K.lv([2.6, 2, 1.6]); const g = K.near(K.hero, 7), q = g.length && Math.random() < .6 ? g[K.rnd(g.length)] : K.open(K.hero, 1, 6), x = Math.floor(q.x), y = Math.floor(q.y); K.strike({ x: x + .5, y: y + .5, r: 1.15, wait: 1.7, does: "faint", word: "CRASH", fn(K) { const E = K.E, i = y * E.W + x; if (E.grid[i] === "floor" && !K.things.some(t => t.p.role !== "mob" && E.idx(t.x, t.y) === i)) K.after(.1, K => { if (E.grid[i] === "floor" && !K.goats.some(g => K.out(g) && E.idx(g.x, g.y) === i)) K.set(x, y, "hole"); }); } }); } return true; } },
    c: { role: "spot", name: "clay figures", img: "clay-figures", h: 1.1, w: 1.7, aura: { r: 2.2, fear: -50, wake: true, col: "230,180,120" } },
    s: { role: "item", name: "colored stones", img: "five-stones", h: .8, w: 1.2, back: 18, pop: "patched!", say: "Colored stones patch every hole near you.", got(K, o) { K.retile((t, x, y) => t === "hole" && Math.hypot(x + .5 - o.x, y + .5 - o.y) < 14, "floor"); } },
    p: { role: "spot", name: "pillar", img: "pillars", h: 1.4, w: 1.5, visit: true, work: [1, 1.5, 1.5], pop: "it stands!" },
    q: { role: "tile", tile: "hole", kind: "fence", floor: "cooled-lava", mark: () => null }
  },
  lock: { what: "pillars set", shut: "The pen opens when the four pillars hold up the sky.", open: "Four pillars, one sky. The pen is open!" }, eats: ["hole"],
  turn(K, id, first) { if (id === "quiet" && !first) K.retile(t => t === "hole", "floor"); },
  step(K, dt) { const E = K.E, m = K.flags.mend ||= {}; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = Math.floor(E.hero.x) + a, y = Math.floor(E.hero.y) + b, i = y * E.W + x; if (E.grid[i] === "hole") { m[i] = (m[i] || 0) + dt; if (m[i] > 1.4) { delete m[i]; K.set(x, y, "floor"); E.pop(x + .5, y + .5, "pat pat"); } } } },
  stop: { at: "M", range: 9, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Look out above!", far: "Bits of blue keep landing on me." },
  end: "Everyone is home, and the sky is staying up.",
  text: { goal: "Stand by each of the four pillars until it's set. Then the pen opens.", rule: "When the sky falls, red circles show where each piece will land: move your goats off them. The holes it leaves stop goats until you stand by and fill them, or find colored stones. Goats near her clay figures are calm." },
  rules: [["S", "Pieces of sky fall and leave holes in the road. She patches them with colored stone."], ["S", "Set the four pillars at the corners of the world, then pen the goats."], ["S", "Goats are calm near her clay figures."], "Holes stop only goats. You can fill one yourself in a second and a half."]
});
