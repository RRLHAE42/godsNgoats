// OGUN, version 2 (West African pack). Maps, goat, food, clock and lines: the West African pack's Figma file. Rules from its lo-fi
// spec (AI assumptions): he cuts straight roads; the bush grows back; forge an iron blade at the smithy.
window.GOD = PACK.god({
  id: "ogun", figma: "West-African/Ogun", name: "Ogun", pack: "West African", realm: "the bush road", next: { href: "../sedna-v2/", name: "Sedna" },
  land: { path: "forest-path", slow: "mud", hedge: "forest" }, page: "#24482c",
  halves: [{ id: "open", bar: "#2f5a34", pill: "#123016", flash: "205,245,190" }, { id: "grows", bar: "#1c4a3a", pill: "#08281c", flash: "140,240,190" }],
  art: { machete: "machete" },
  pieces: {
    E: { role: "god", name: "Ogun", img: "ogun", h: 1.7, speed: .8, range: 10, aura: { r: 2, fear: -30, col: "200,230,160" } },
    M: { role: "spot", name: "the bush", img: "bush-walls", h: 1.1, w: 1.5, near(K, o) { if (K.phase !== "grows") return; for (const g of K.near(o, K.lv([1, 1.2, 1.4]))) if (!(g.tg > K.E.time)) { g.tg = K.E.time + 9; const mine = g.st === "follow"; K.hold(g, 2, "stuck", (K, g) => { if (mine && K.E.dist(g, K.hero) < 4) K.join(g); }); } } },
    s: { role: "spot", name: "the smithy", img: "smithy", h: 1.5, w: 1.9, visit: true, work: [2, 2.5, 3], pop: "clang!", light: 2, say: "You forged an iron blade. It cuts bush in one swing.", got(K) { K.flags.blade = 1; } },
    b: { role: "tile", tile: "bush", kind: "fence", floor: "forest-path", img: "bush-walls", tint: "rgba(40,110,40,.55)" }
  },
  eats: ["bush"],
  lock: { what: "blade forged", shut: "The pen opens when you've forged a blade at the smithy.", open: "The blade is sharp and the last road is cut. The pen is open!" },
  init(K) { K.flags.seen = {}; },
  step(K, dt) { const E = K.E, h = K.hero, s = K.flags.seen, i = E.idx(h.x, h.y), c = K.flags.cut ||= {}, need = K.flags.blade ? .12 : .9; for (let a = -2; a < 3; a++) s[i + a] = E.time; for (const j of [i, i + 1, i - 1, i + E.W, i - E.W]) if (E.grid[j] === "bush") { c[j] = (c[j] || 0) + dt; if (c[j] > need) { delete c[j]; E.grid[j] = "floor"; K.fields = {}; E.puff(j % E.W + .5, ((j / E.W) | 0) + .5); E.pop(j % E.W + .5, ((j / E.W) | 0) + .5, "chop"); } }
    if (K.phase === "grows" && (K.flags.gr = (K.flags.gr == null ? 1 : K.flags.gr) - dt) <= 0) { K.flags.gr = K.lv([2.2, 1.6, 1.2]); const q = K.randomPath((x, y) => { const j = y * E.W + x; return x > 8 && Math.abs(x - h.x) < 14 && Math.abs(x - h.x) > 2.5 && (!s[j] || E.time - s[j] > 12) && !K.goats.some(g => E.idx(g.x, g.y) === j) && !K.things.some(o => E.idx(o.x, o.y) === j); }), x = Math.floor(q.x), y = Math.floor(q.y); if (Math.abs(x - h.x) > 2.4) { K.set(x, y, "bush"); E.puff(x + .5, y + .5); } } },
  turn(K, id, first) { if (id !== "open" || first) return; const E = K.E, y = [2, 4][K.rnd(2)], x0 = Math.max(9, Math.floor(K.hero.x) - 5); let n = 0; for (let x = x0; x < Math.min(E.W - 2, x0 + 12); x++) { const i = y * E.W + x; if (E.grid[i] === "bush") E.grid[i] = "floor"; if (E.grid[i] === "wall" && !E.push.has(i) && K.L.map[y][x] === "#" && n < 5) { E.grid[i] = "floor"; n++; E.puff(x + .5, y + .5); } } K.fields = {}; K.say("Ogun cuts a new road, straight as a rule."); },
  drawables: K => K.flags.blade ? [{ y: K.hero.y + .01, d: () => { const im = K.E.art("art/machete.png"), T = K.E.T; if (im) K.E.drawFeet(im, (K.hero.x + .42 * (K.hero.face || 1)) * T, (K.hero.y + .15) * T, T * .5, K.hero.face < 0); } }] : [],
  stop: { at: "M", range: 4, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Rustle.", far: "I helped. I ate a tree." },
  end: "Everyone is home, on a road you made.",
  text: { goal: "Find the smithy and stand by it to forge an iron blade. Then the pen opens.", rule: "Bush stops goats. Push through it for a moment and it's cut; with your blade it's one swing. When the bush grows, lanes you haven't walked for a while close up. Each time it stops, Ogun cuts a straight new road." },
  rules: [["S", "He cuts new roads through the bush in straight lines."], ["S", "The bush grows back behind you."], ["S", "Forge an iron blade at the smithy to cut the last road, then pen the goats."], "Bush stops goats only. You can always get through, just slower without the blade."]
});
