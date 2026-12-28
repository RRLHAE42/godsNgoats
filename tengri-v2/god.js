// TENGRI, version 2 (Steppe pack). Maps, goat, food, clock and lines: the Steppe pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): the dzud, a hard winter; yurts keep goats warm; walk round the ovoo clockwise three times to calm the wind.
const warm = (K, q) => K.all("y").some(y => K.E.dist(y, q) < 2.4);
const RING = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
window.GOD = PACK.god({
  id: "tengri", figma: "Steppe/Tengri", name: "Tengri", pack: "Steppe", realm: "the open steppe", next: { href: "../umay-v2/", name: "Umay" },
  figmaNote: "MAP: the eight squares around each ovoo are open, so you can walk round it. On the easy map the ovoo sits at 26,3 (the middle lane), not 26,1.",
  land: { path: K => K.phase === "winter" ? "snow-path" : "grass-path", slow: "mud", hedge: "meadow" }, page: "#2c5a8a", floorKind: K => K.phase === "winter" && !K.flags.calm ? "mountain-path" : null,
  halves: [{ id: "blue", bar: "#2a6aa0", pill: "#103a60", flash: "190,230,255" }, { id: "winter", bar: "#4a5a78", pill: "#222c40", flash: "235,245,255", tint: "rgba(200,220,245,.16)" }],
  pieces: {
    E: { role: "god", name: "Tengri", img: "god", h: 1.8, speed: .6, range: 7, aura: { r: 2.4, fear: -40, col: "170,215,255" } },
    M: { role: "mob", name: "the wolves", img: "wolves", h: 1, w: 1.8, move: "hunt", speed: [1, 1.15, 1.3], sight: [2, 2.6, 3.2], range: 8, ring: "figma", does: (K, g, o) => warm(K, g) ? false : K.hit(g, "eat", o), eat: "was taken by the wolves", cool: [22, 18, 14], word: "snap", brain(K, o) { if (warm(K, o)) { o.rest = Math.max(o.rest, 2); } return false; } },
    o: { role: "spot", name: "ovoo", img: "ovoo", h: 1.5, w: 1.3, need: true },
    y: { role: "spot", name: "yurt", img: "yurt", h: 1.3, w: 1.7, shelter: 2.4, light: 2.4, aura: { r: 2.4, fear: -50, wake: true, col: "255,200,120" } },
    c: { role: "tile", tile: "cairn", kind: "pond", floor: "mountain-path", mark: () => null }
  },
  lock: { what: "ovoo circled", shut: "The pen opens when you've walked round the ovoo three times, clockwise.", open: "The wind is calm. The pen is open!" },
  chip: K => { const l = K.all("o"); if (!K.locked()) return "The pen is open"; const o = l.find(o => !o.done) || l[0]; return `${Math.floor(o.a || 0)} of 3 times round the ovoo${l.length > 1 ? ` (${l.filter(o => o.done).length} of ${l.length} done)` : ""}`; },
  init(K) { const E = K.E; for (const o of K.all("o")) { if (o.y < 2 || o.y > 5) { o.y = 3.5; o.hy = 3.5; o.ty = 3; } const x = Math.floor(o.x); for (const [a, b] of RING) { const t = E.tileAt(x + a, 3 + b); if (t !== "shrine" && t !== "mud") K.set(x + a, 3 + b, "floor"); E.push.drop((3 + b) * E.W + x + a); } K.set(x, 3, "cairn"); for (const g of K.goats) if (E.idx(g.x, g.y) === 3 * E.W + x) g.x += 1; } },
  step(K, dt) { const E = K.E, h = K.hero; for (const o of K.all("o")) { if (o.done) continue; const d = E.dist(o, h); if (d > 2.2) { o.th = null; continue; } const th = Math.atan2(h.y - o.y, h.x - o.x); if (o.th != null) { let da = th - o.th; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; const was = Math.floor(o.a || 0); o.a = Math.max(0, (o.a || 0) + da / (2 * Math.PI)); if (Math.floor(o.a) > was) E.popBig(o.x, o.y, String(Math.floor(o.a))); if (o.a >= 3) { o.done = 1; o.used = 1; E.puff(o.x, o.y, 9, 1.4); K.count(1); if (!K.locked()) K.flags.calm = 1; else K.say("The wind drops a little. There's one more ovoo."); } } o.th = th; }
    if (K.phase === "winter" && !K.flags.calm) for (const g of K.goats) { if (!K.free(g)) continue; if (warm(K, g)) { g.cold = 0; continue; } g.cold = (g.cold || 0) + dt; if (g.cold > K.lv([11, 9, 7])) { g.cold = -4; const mine = g.st === "follow"; K.hold(g, 2, "brr", (K, g) => { if (mine && E.dist(g, h) < 4) K.join(g); }); E.pop(g.x, g.y, "brrr"); } } },
  todo(K) { const o = K.all("o").find(o => !o.done); if (!o) return null; const E = K.E, x = Math.floor(o.x), hx = Math.floor(K.hero.x) - x, hy = Math.floor(K.hero.y) - 3, i = RING.findIndex(([a, b]) => a === hx && b === hy), n = i < 0 ? RING.map((_, k) => k) : [(i + 1) % 8]; return n.map(k => ({ x: x + RING[k][0] + .5, y: 3 + RING[k][1] + .5 })); },
  under(K) { const { ctx, T } = K.E; ctx.save(); for (const o of K.all("o")) if (!o.done) { ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = T * .08; ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = -K.E.time * T * .7; ctx.beginPath(); ctx.arc(o.x * T, o.y * T, T, 0, 7); ctx.stroke(); } ctx.restore(); },
  over(K, v) { if (K.phase !== "winter") return; const { ctx, T, time } = K.E; ctx.save(); ctx.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 50; k++) { const x = v.vx + ((k * .618 + time * .12) % 1) * v.vw, y = v.vy + ((k * .37 + time * .25) % 1) * v.vh; ctx.beginPath(); ctx.arc(x, y, T * .04, 0, 7); ctx.fill(); } ctx.restore(); },
  stop: { at: "M", range: 8, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Aroooo.", far: "I can see forever. There's nothing there." },
  end: "Everyone is home and warm.",
  text: { goal: "Walk round the ovoo, the pile of stones, three times clockwise. That calms the wind and opens the pen.", rule: "In the hard winter snow slows everyone, and goats too long outside a yurt's ring stop to shiver. Wolves hunt the long lanes, but inside a yurt's ring they lose interest." },
  rules: [["S", "Walk around an ovoo clockwise three times, as tradition asks, to calm the wind, then pen the goats."], ["S", "In the dzud goats lose warmth and need shelter in yurt rings."], ["S", "Gray wolves hunt the long lanes in the snow."], "The eight squares around each ovoo are open in the build, so there's room to walk round it. On the easy map the ovoo moved from the top lane to the middle one."]
});
