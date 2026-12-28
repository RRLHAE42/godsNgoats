// KETHER, version 2 (Hermetic pack): Zeus, the first sphere. Maps, goat, food, clock and lines: the Hermetic pack's Figma file. Rules
// from its lo-fi spec (AI assumptions): the rings turn and carry you; the gaps line up; bring everyone to one point of light.
window.GOD = PACK.god({
  id: "kether", figma: "Hermetic/Zeus", name: "Kether", pack: "Hermetic", realm: "Kether, the ring of Zeus", next: { href: "../chokmah-v2/", name: "Chokmah" },
  figmaNote: "RULE: the three lanes stand in for the turning rings.",
  land: { path: "snow-path", slow: "moonlight-pool", slowKind: "water-partial", hedge: "winter" }, page: "#5a5f78",
  halves: [{ id: "turn", bar: "#6a7090", pill: "#33374c", flash: "240,240,255" }, { id: "gaps", bar: "#8a7a34", pill: "#4a3f10", flash: "255,250,200" }],
  pieces: {
    E: { role: "god", name: "Zeus", img: "zeus-in-profile", h: 1.8, speed: .4, range: 5, aura: { r: 2.6, fear: -60, wake: true, col: "255,255,235" } },
    M: { role: "spot", name: "the whirling", img: "turning-ring", h: 1.5, w: 1.6, near(K, o) { for (const g of K.near(o, 1.2)) if (!(g.wh > K.E.time)) { g.wh = K.E.time + 9; const mine = g.st === "follow"; g.fear = 0; K.hold(g, 2, "wheee", (K, g) => { if (mine && K.E.dist(g, K.hero) < 4) K.join(g); }); } } },
    p: { role: "spot", name: "point of light", img: "point-of-light", h: 1.1, light: 2, visit: true, work: 1, pop: "one!", aura: { r: 2, fear: -50, col: "255,255,220" } }
  },
  lock: { what: "points lit", shut: "The pen opens when every point of light is lit.", open: "All the light is one light. The pen is open!" },
  step(K, dt) { if (K.phase !== "turn") return; const E = K.E, v = K.lv([.45, .6, .75]), dir = y => Math.floor(y) === 3 ? -1 : [1, 5].includes(Math.floor(y)) ? 1 : 0; for (const g of K.goats) if (K.free(g)) E.goatMove(g, dir(g.y) * v * dt, 0); K.hero.vx += dir(K.hero.y) * v * dt * 2.4; },
  turn(K, id, first) { if (id !== "gaps" || first) return; const x = Math.floor(K.hero.x), s = K.lv([14, 14, 14]); for (const y of [2, 4]) for (const d of [-9, -4, 1, 6, 11]) K.lane(y, x + d, x + d + 1, s); if (K.seenOnce("gaps")) K.say("The gaps line up. For a moment there's a straight way through."); },
  under(K) { if (K.phase !== "turn") return; const { ctx, T, W, time } = K.E; ctx.save(); ctx.strokeStyle = "rgba(150,155,190,.55)"; ctx.lineWidth = T * .05; for (const [y, d] of [[1, 1], [3, -1], [5, 1]]) for (let x = 0; x < W; x += 2) { const px = ((x + time * .7 * d) % W + W) % W; ctx.beginPath(); ctx.moveTo((px - .2 * d) * T, (y + .3) * T); ctx.lineTo((px + .1 * d) * T, (y + .5) * T); ctx.lineTo((px - .2 * d) * T, (y + .7) * T); ctx.stroke(); } ctx.restore(); },
  stop: { at: "M", range: 4, through: true }, food: { name: "absolutely nothing" }, maze: { place: {} },
  lines: { foe: "Whoooosh.", far: "I'm dizzy. I like it." },
  end: "Everyone is home, at the point where it all begins.",
  text: { goal: "Stand at each point of light until it's lit. Then the pen opens.", rule: "The rings turn: the top and bottom lanes carry everyone right, the middle lane carries everyone left. Then the rings stop, the gaps in the hedges line up and you can walk straight through." },
  rules: [["S", "Standing still carries you around with the ring. The whirling never stops and never bites."], ["S", "The gaps line up for a moment, and that is when you cross."], ["S", "No monster here."], "The three lanes stand in for the rings, since the map is long and thin."]
});
