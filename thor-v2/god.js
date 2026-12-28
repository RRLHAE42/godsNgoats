// THOR, version 2 (Norse pack). Maps, goat, food, clock and lines: the Norse pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): Mjolnir smashes a line of walls and flies back; frost giants leave ice walls; the hammer wakes a fainted goat.
window.GOD = PACK.god({
  id: "thor", figma: "Norse/Thor", name: "Thor", pack: "Norse", realm: "the road to Jotunheim", next: { href: "../odin-v2/", name: "Odin" },
  land: { path: "snow-path", slow: "mud", hedge: "winter" }, page: "#2a3a54",
  halves: [{ id: "clear", bar: "#34507a", pill: "#182a48", flash: "180,215,255" }, { id: "thunder", bar: "#5a4a14", pill: "#322804", flash: "255,235,120", tint: "rgba(90,80,20,.1)" }],
  pieces: {
    E: { role: "god", name: "Thor", img: "god", h: 1.8, speed: .7, range: 8, aura: { r: 2.4, fear: -40, wake: true, col: "255,225,110" } },
    M: { role: "mob", name: "the frost giant", img: "frost-giants", h: 1.7, move: "stroll", speed: [.8, .95, 1.1], range: 9, ring: [1.3, 1.6, 1.8], does: "freeze", cool: 4, word: "brr", shoo: true, brain(K, o, dt) { if (E2(K, o) < .95 && !(o.flee > 0)) { o.flee = 2.5; o.rest = 4; K.E.pop(o.x, o.y, "!"); } o.lay = (o.lay == null ? 6 : o.lay) - dt; if (o.lay <= 0) { o.lay = K.lv([9, 7, 5]); const i = K.E.idx(o.x, o.y); K.after(1.6, K => { const x = i % K.E.W, y = (i / K.E.W) | 0; if (K.E.grid[i] === "floor" && !K.goats.some(g => K.out(g) && K.E.idx(g.x, g.y) === i) && K.E.idx(K.hero.x, K.hero.y) !== i) { K.set(x, y, "ice wall"); K.E.puff(x + .5, y + .5); } }); } return false; } },
    h: { role: "item", name: "Mjolnir", img: "mjolnir", h: .95, back: [22, 26, 30], pop: "KRAKOOM!", say: "The hammer breaks the ice around you and wakes fainted goats.", got(K, o) { K.E.shake = .4; for (const g of K.goats) K.wake(g); K.retile((t, x, y) => t === "ice wall" && Math.hypot(x + .5 - o.x, y + .5 - o.y) < 9, "floor"); } },
    i: { role: "tile", tile: "ice wall", kind: "fence", floor: "snow-path", img: "ice-walls", tint: "rgba(170,215,245,.8)" }
  },
  eats: ["ice wall"],
  step(K, dt) { const E = K.E, m = K.flags.melt ||= {}; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = Math.floor(E.hero.x) + a, y = Math.floor(E.hero.y) + b, i = y * E.W + x; if (E.grid[i] === "ice wall") { m[i] = (m[i] || 0) + dt; if (m[i] > 1) { delete m[i]; K.set(x, y, "floor"); E.puff(x + .5, y + .5); E.pop(x + .5, y + .5, "crack"); } } }
    const h = K.flags.ham; if (h && (h.t += dt) > 2.4) K.flags.ham = null; },
  turn(K, id, first) { if (first) return; const E = K.E, back = K.flags.smash; if (id === "clear") { if (back) { for (const i of back) if (E.grid[i] === "floor" && !K.goats.some(g => K.out(g) && E.idx(g.x, g.y) === i) && E.idx(E.hero.x, E.hero.y) !== i) E.grid[i] = "wall"; K.fields = {}; K.flags.smash = null; } return; }
    const y = K.hero.y > 3.5 ? 4 : 2, x0 = Math.max(8, Math.floor(K.hero.x) - 6), x1 = Math.min(E.W - 2, x0 + 13); K.flags.ham = { y, x0, x1, t: 0 }; K.say("Stay out of the hammer's line!"); K.retile(t => t === "ice wall", "floor");
    K.after(1.2, K => { const l = K.flags.smash = []; E.shake = .4; for (let x = x0; x <= x1; x++) { const i = y * E.W + x; if (E.grid[i] === "wall" && !E.push.has(i) && K.L.map[y][x] === "#") { E.grid[i] = "floor"; l.push(i); if (x % 2) E.puff(x + .5, y + .5, 5, 1); } } K.fields = {}; for (const g of K.goats) if (K.free(g) && g.x > x0 && g.x < x1 + 1 && Math.abs(g.y - y - .5) < 1.6) g.fear = Math.min(95, g.fear + 40); if (Math.abs(E.hero.y - y - .5) < .8 && E.hero.x > x0 && E.hero.x < x1) K.stun(1.2); }); },
  drawables(K) { const h = K.flags.ham; if (!h) return []; return [{ y: 98, d() { const { ctx, T } = K.E, u = h.t < 1.2 ? 0 : h.t < 1.8 ? (h.t - 1.2) / .6 : 1 - (h.t - 1.8) / .6, im = K.E.art("art/mjolnir.png"); ctx.save(); if (h.t < 1.2) { ctx.fillStyle = "rgba(190,40,30,.22)"; ctx.fillRect(h.x0 * T, h.y * T, (h.x1 - h.x0 + 1) * T, T); } ctx.translate((h.x0 + u * (h.x1 - h.x0) + .5) * T, (h.y + .5) * T); ctx.rotate(h.t * 14); if (im) ctx.drawImage(im, -T * .7, -T * .7, T * 1.4, T * 1.4); ctx.restore(); } }]; },
  stop: { at: "M", range: 4.4 }, food: { color: "#e8c25a" },
  maze: { place: {} },
  lines: { foe: "Small. Woolly. Crunchy?", far: "Was that thunder, or him?" },
  end: "Everyone is home. Thor wants to pet them all.",
  text: { goal: "Gather your goats and get them home past the frost giants.", rule: "Frost giants leave ice walls that stop your goats: stand beside one for a second and it cracks. When it thunders, Thor's hammer smashes a whole line of hedges open. Keep out of its line." },
  rules: [["S", "Mjolnir smashes a line of walls and flies back. The hedges grow back when the sky clears."], ["S", "Frost giants freeze paths into ice walls. Walk straight at one and it backs off."], ["S", "He blesses fainted goats back to life, as he did his own: pick up the hammer and every fainted goat gets up."], "Ice walls stop only goats."]
});
function E2(K, o) { return K.E.dist(o, K.hero); }
