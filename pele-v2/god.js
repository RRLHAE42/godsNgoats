// PELE, version 2 (Polynesian pack). Maps, goat, food, clock and lines: the Polynesian pack's Figma file. Rules from its lo-fi spec
// (AI assumptions): lava flows a square at a time and cools into new paths; steam; her sister's waves; leave the lava rocks.
window.GOD = PACK.god({
  id: "pele", figma: "Polynesian/Pele", name: "Pele", pack: "Polynesian", realm: "Pele's mountain", next: { href: "../tangaroa-v2/", name: "Tangaroa" },
  land: { path: "ash-path", slow: "mud", hedge: "forest" }, page: "#4a1c14",
  halves: [{ id: "cool", bar: "#4a2a24", pill: "#26120e", flash: "250,180,130" }, { id: "erupt", bar: "#8a2a0c", pill: "#4a1202", flash: "255,140,50", tint: "rgba(200,60,10,.12)" }],
  pieces: {
    E: { role: "god", name: "Pele", img: "god", h: 1.8, speed: .6, range: 7, aura: { r: 2, fear: -20, col: "255,150,70" } },
    M: { role: "spot", name: "the vent", img: "lava", h: .9, w: 1.3, flat: true },
    v: { role: "spot", name: "steam vent", img: "steam-vent", h: 1.4, near(K, o, dt) { o.b = (o.b == null ? 2 + (o.hx % 3) : o.b) - dt; if (o.b <= 0) { o.b = K.lv([6, 5, 4]); K.E.puff(o.x, o.y, 9, 1.4); K.E.pop(o.x, o.y, "FSSS"); for (const g of K.near(o, 1.7)) K.hit(g, "scare"); } } },
    w: { role: "spot", name: "Namaka's waves", img: "waves", h: 1.1, w: 1.7, near(K, o, dt) { o.b = (o.b == null ? 4 : o.b) - dt; if (o.b <= 0) { o.b = 7; K.E.pop(o.x, o.y, "SPLASH"); for (const g of K.near(o, 1.9)) K.scatter(g); K.retile((t, x, y) => t === "lava" && Math.hypot(x + .5 - o.x, y + .5 - o.y) < 4, "newstone"); } } },
    r: { role: "item", name: "lava rock", img: "hardened-lava", h: .7, r: .42, pop: "uh oh", got(K) { K.say("Never take Pele's rocks! She noticed."); K.E.shake = .4; for (const g of K.goats) if (K.free(g)) g.fear = Math.min(90, g.fear + 40); flow(K, 1); } },
    L: { role: "tile", tile: "lava", kind: "lava", floor: "lava" }, n: { role: "tile", tile: "newstone", kind: "path", floor: "cooled-lava" }
  },
  splash: "scare",
  init(K) { K.flags.fl = []; },
  turn(K, id, first) { if (first) return; if (id === "erupt") { flow(K, K.lv([1, 2, 2])); if (K.seenOnce("flow")) K.say("Lava! It moves a square at a time, right through the hedges."); } else { K.flags.fl = []; K.retile(t => t === "lava", "newstone"); if (K.seenOnce("cooled")) K.say("The lava cooled into new stone. There's a path where a hedge was."); } },
  step(K, dt) { const E = K.E; for (const f of K.flags.fl) { f.t -= dt; if (f.t > 0 || f.n <= 0) continue; f.t = K.lv([1.3, 1, .8]); f.n--; const x = f.x += f.d; if (x < 8 || x > E.W - 2) { f.n = 0; continue; } const i = f.y * E.W + x, t = E.grid[i]; if (["shrine", "pen"].includes(t) || K.L.map[f.y][x] === "X" || E.push.has(i) || K.things.some(o => (o.p.role === "spot" || o.p.role === "item") && E.idx(o.x, o.y) === i)) continue; E.grid[i] = "lava"; K.fields = {}; const old = f.trail.push(i) > 4 ? f.trail[f.trail.length - 5] : null; if (old != null && E.grid[old] === "lava") E.grid[old] = "newstone"; } },
  stop: { at: "Mv", range: 3.6, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Rrrrrumble.", far: "My feet are toasty." },
  end: "Everyone is home, and there's a bit more island.",
  text: { goal: "Gather your goats while the stone is cool. New lava makes new ways home.", rule: "In an eruption lava runs down a lane a square at a time, right through hedges, then turns dark and you can walk on it. Steam frightens goats, and waves scatter them. Leave Pele's lava rocks where they lie." },
  rules: [["S", "Lava flows advance, then cool into new land, making new paths."], ["S", "Leave the lava rocks where they lie."], ["S", "Lava, steam and the waves of her sister Namaka are the dangers."], "Only the last four squares of a flow are hot. A goat caught by lava jumps clear, scared. Namaka's waves cool lava close to them."]
});
function flow(K, n) { const E = K.E; for (let i = 0; i < n; i++) { const m = K.one("M"), y = i ? (Math.floor(m.y) === 5 ? 1 : 5) : Math.floor(m.y), far = i || Math.abs(m.x - K.hero.x) > 12, d = far ? (Math.random() < .5 ? 1 : -1) : (K.hero.x > m.x ? 1 : -1), x = far ? Math.max(8, Math.min(E.W - 3, Math.floor(K.hero.x) - d * 7)) : Math.floor(m.x); K.flags.fl.push({ x, y: far && !i ? [2, 4][K.rnd(2)] : y, d, t: .8, n: K.lv([10, 13, 16]), trail: [] }); } }
