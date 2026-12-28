// KRISHNA, version 2 (Hindu pack). Held back: it waits for a sensitivity reader before any release. Maps, goat, food, clock and lines:
// the Hindu pack's Figma file. Rules from its lo-fi spec (AI assumptions): the flute; Indra's storm; Govardhan hill; Kaliya; butter pots.
const under = (K, q) => K.all("u").some(u => K.E.dist(u, q) < 2.7);
window.GOD = PACK.god({
  id: "krishna", figma: "Hindu/Krishna", name: "Krishna", pack: "Hindu", realm: "the grove at Vrindavan", next: { href: "../pachamama-v2/", name: "Pachamama" },
  land: { path: "grass-path", slow: "shallow-water", slowKind: "water-partial", hedge: "meadow" }, page: "#1c4a7a",
  halves: [{ id: "sun", bar: "#2a6a9a", pill: "#0e3452", flash: "255,240,170" }, { id: "rain", bar: "#2a345a", pill: "#101630", flash: "165,190,245", tint: "rgba(30,45,95,.2)" }],
  pieces: {
    E: { role: "god", name: "Krishna", img: "krishna", h: 1.6, speed: .6, range: 7, aura: { r: 2.6, fear: -70, wake: true, col: "150,205,255" }, brain(K, o, dt) { const E = K.E; o.fl = (o.fl == null ? 8 : o.fl) - dt; if (o.fl <= 0) { o.fl = 22; E.popBig(o.x, o.y - .6, "♪ ♫"); if (K.seenOnce("flute")) K.say("Krishna plays his flute, and every goat nearby walks toward the music."); for (const g of K.goats) if (g.st === "idle" && E.dist(g, o) < 9) { K.lead(g, o, 6); g.tag = "♪"; } } return false; } },
    M: { role: "mob", name: "Kaliya", img: "kaliya", h: 1.5, w: 1.9, move: "stroll", speed: [.8, .95, 1.1], range: 5, ring: "figma", does: "eat", eat: "was taken down into the river by Kaliya", cool: [20, 16, 12], word: "hsss", brain(K, o) { if (K.E.dist(o, K.hero) < 1 && !(o.flee > 0)) { o.flee = 2; o.rest = 4; K.E.pop(o.x, o.y, "!"); } return false; } },
    k: { role: "tile", tile: "poison", kind: "water-stagnant", floor: "marsh-water", mark: () => null },
    u: { role: "spot", name: "Govardhan hill", img: "govardhan-hill", h: 1.6, w: 2.4, shelter: 2.7, aura: { r: 2.7, fear: -70, wake: true, col: "200,240,170" } },
    o: { role: "spot", name: "butter pot", img: "butter-pots", h: .9, aura: { r: 1.7, fear: -60, col: "255,240,180" } }
  },
  lock: { n: 1, what: "storm over", shut: "The pen opens once Indra's storm has passed. Get everyone under Govardhan hill.", open: "The rain has stopped. The pen is open!" },
  step(K, dt) { for (const g of K.goats) if (K.free(g)) { if (K.E.tileAt(g.x, g.y) === "poison") g.fear = Math.min(88, g.fear + 26 * dt); if (K.phase === "rain" && K.flags.deep && !under(K, g)) g.fear = Math.min(88, g.fear + K.lv([14, 16, 18]) * dt); } },
  turn(K, id, first) { if (id !== "rain" || first) return; const E = K.E; K.say("Indra's storm! The low lanes will flood. Krishna is holding up the hill for you."); K.flood({ rise: 4, hold: [8, 9, 9], fall: 3, keep: (x, y) => y <= 2 || under(K, { x: x + .5, y: y + .5 }), full(K) { K.flags.deep = 1; for (const g of K.goats) if (K.out(g) && g.st !== "fainted" && E.tileAt(g.x, g.y) === "isle") { const mine = g.st === "follow"; K.hold(g, 12, "stuck", (K, g) => { if (mine && E.dist(g, K.hero) < 4) K.join(g); }); g.hard = true; } }, ebb(K) { K.flags.deep = 0; for (const g of K.goats) if (g.look === "stuck") g.hold = Math.min(g.hold, .5); if (K.locked()) K.count(1); } }); },
  todo(K) { return K.locked() && (K.phase === "rain" || K.flock.length > 3) ? K.all("u") : null; },
  over(K, v) { if (K.phase !== "rain") return; const { ctx, T, time } = K.E; ctx.save(); ctx.strokeStyle = "rgba(205,225,255,.5)"; ctx.lineWidth = Math.max(1, T / 32); for (let k = 0; k < 54; k++) { const x = v.vx + ((k * .618) % 1) * v.vw, y = v.vy + ((k * .37 + time * 1.9) % 1) * v.vh; if (under(K, { x: x / T, y: y / T })) continue; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - T * .08, y + T * .34); ctx.stroke(); } ctx.restore(); },
  stop: { at: "M", range: 5 }, food: {},
  maze: { place: {} },
  lines: { foe: "My river. My rules.", far: "I stood under a mountain. On purpose." },
  end: "Everyone is home, and somebody has butter on their beard.",
  text: { goal: "Get your goats under Govardhan hill while Indra's storm passes. When the rain stops, the pen opens.", rule: "Krishna's flute calls every goat nearby toward the music. In the storm the low lanes flood and goats left out are frightened, but nothing floods under the hill. Kaliya swims by the poisoned water and takes goats inside his ring: walk at him to drive him back." },
  rules: [["S", "Every 22 seconds Krishna plays his flute and goats within 9 squares walk toward the music."], ["S", "He lifts Govardhan hill as an umbrella. Under it nothing floods."], ["S", "The pen opens once the first storm is over."], ["S", "Kaliya poisoned a stretch of the Yamuna. Butter pots calm goats nearby."], "The storm follows the two halves in the Figma file: 32 seconds of sun, then 18 of rain."]
});
