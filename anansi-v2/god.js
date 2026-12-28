// ANANSI, version 2 (West African pack). Maps, goat, food, clock and lines: the West African pack's Figma file. Rules from its lo-fi
// spec (AI assumptions): webs, tales that make goats sit and listen; the leopard, the python and the hornets; the story box for Nyame.
window.GOD = PACK.god({
  id: "anansi", figma: "West-African/Anansi", name: "Anansi", pack: "West African", realm: "Anansi's village road", next: { href: "../shango-v2/", name: "Shango" },
  figmaNote: "MAP: Nyame stands beside the pen (there is no marker for Nyame in the Figma maps). RULE: the story box goes to Nyame there.",
  land: { path: "forest-path", slow: "mud", hedge: "forest" }, page: "#4a2c14",
  halves: [{ id: "quiet", bar: "#5a3a1c", pill: "#301c08", flash: "245,215,165" }, { id: "story", bar: "#6a2a5a", pill: "#3a1030", flash: "250,180,230", tint: "rgba(90,30,80,.1)" }],
  pieces: {
    E: { role: "god", name: "Anansi", img: "god", h: 1.8, speed: .8, range: 8 },
    M: { role: "mob", name: "the leopard", img: "leopard", h: 1.1, w: 1.7, move: "stroll", speed: 1, range: 8, ring: "figma", eat: "was last in line when the leopard woke up", word: "chomp", shoo: false, brain(K, o, dt) { const E = K.E, h = K.hero, last = K.flock[K.flock.length - 1], see = E.dist(o, h) < 7 && Math.sign(o.x - h.x) === Math.sign(h.face || 1) && E.canHear(o, h); if (o.rest > 0 || !last || E.dist(o, last) > 11) return false; if (see || E.dist(o, h) < 1.2) { o.nap = .8; } if (o.nap > 0) { o.nap -= dt; o.mv = false; if ((o.z = (o.z || 0) - dt) <= 0) { o.z = 2.4; E.pop(o.x, o.y, "zzz?"); } return true; } K.go(o, last, K.lv([1.5, 1.8, 2.1]), dt); o.home = null; o.tx = Math.floor(o.x); o.ty = Math.floor(o.y); if (E.dist(o, last) < K.lv([.7, .8, .9])) { K.hit(last, "eat", o); o.rest = K.lv([14, 11, 8]); } return true; } },
    w: { role: "tile", tile: "web", kind: "web", floor: "forest-path", img: "../terrain/art/floors/web-clear.png" },
    y: { role: "mob", name: "the python", img: "python", h: .8, w: 1.7, move: "hunt", speed: [.7, .8, .9], sight: [2, 2.4, 2.8], range: 4, ring: [.9, 1, 1.1], cool: 7, word: "squeeze", does(K, g) { if (!K.free(g)) return false; K.hold(g, 6, "hugged", null); g.hug = 1; return true; } },
    h: { role: "spot", name: "hornets", img: "hornets", h: 1.1, near(K, o, dt) { if (o.cd > 0) { o.cd -= dt; return; } const l = K.near(o, K.lv([1, 1.2, 1.4])); if (l.length) { o.cd = 6; K.E.pop(o.x, o.y, "bzzz!"); l.forEach(g => K.scatter(g)); } } },
    s: { role: "item", name: "the story box", img: "story-box", carry: true, to: "N", need: true, h: .9, pop: "heavy with stories", say: "Carry the story box to Nyame. The sky god waits by the pen." },
    N: { role: "spot", name: "Nyame", h: 1.2, aura: { r: 1.5, fear: -30, col: "255,235,150" }, pop: "every story!" }
  },
  lock: { what: "story box brought", shut: "The pen opens when Nyame has the story box.", open: "Every story belongs to Anansi now. The pen is open!" },
  init(K) { const b = K.gate(), q = K.open({ x: b.x + 4, y: b.y }, 0, 3); K.thing("N", q.x, q.y); },
  step(K, dt) { const E = K.E, c = K.flags.cut ||= {}, i = E.idx(K.hero.x, K.hero.y); for (const j of [i, i + 1, i - 1]) if (E.grid[j] === "web") { c[j] = (c[j] || 0) + dt; if (c[j] > .5) { delete c[j]; E.grid[j] = "floor"; K.fields = {}; E.pop(j % E.W + .5, ((j / E.W) | 0) + .5, "snip"); } } for (const g of K.goats) if (g.hug && g.st === "held" && E.dist(g, K.hero) < 1) { g.hug = 0; g.st = "idle"; g.grace = 2; K.join(g); E.pop(g.x, g.y, "phew"); } },
  turn(K, id, first) { if (id !== "story" || first) return; const E = K.E; K.say("Anansi tells a story. The goats sit down to listen."); for (const g of K.goats) if (K.free(g)) { const mine = g.st === "follow"; K.hold(g, K.lv([4, 5, 6]), "ooh", (K, g) => { if (mine && E.dist(g, K.hero) < 5) K.join(g); }); g.fear = 0; g.hard = true; } for (let n = 0; n < K.lv([3, 5, 7]); n++) { const s = K.randomPath((x, y) => Math.abs(x - K.hero.x) < 14 && x > 8 && !K.things.some(o => E.idx(o.x, o.y) === y * E.W + x) && !K.goats.some(g => E.idx(g.x, g.y) === y * E.W + x)); K.set(Math.floor(s.x), Math.floor(s.y), "web"); } },
  stop: { at: "Myh", range: 5, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "I heard goats like stories.", far: "I didn't get the ending." },
  end: "Everyone is home. Same time tomorrow, for the ending.",
  text: { goal: "Find the story box and carry it to Nyame, beside the pen. Then the pen opens.", rule: "The leopard follows whoever is last in line. Turn to face it and it pretends to nap. Webs slow goats down until you walk through and cut them. When Anansi tells a story, every goat sits down to listen." },
  rules: [["S", "Bring the story box to Nyame and pen the goats."], ["S", "Webs cross the corridors. Cut them with the staff."], ["S", "His tales make the goats sit and listen, and new webs cross the lanes."], ["S", "Onini the python, Osebo the leopard and the Mmoboro hornets."], "The python hugs a goat until you come, or for 6 seconds. Nyame isn't in the Figma maps, so the build puts a stand-in beside the pen."]
});
