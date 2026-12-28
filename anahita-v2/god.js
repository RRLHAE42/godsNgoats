// ANAHITA, version 2 (Persian pack). Maps, goat, food, clock and lines: the Persian pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): her four horses bring wind, rain, cloud and sleet in turn; Apaosha, the black horse of drought, dries the streams.
const SKY = [["wind", "Wind runs through. It pushes everyone sideways."], ["rain", "Rain runs through. The streams fill and the drought horse runs off."], ["cloud", "Cloud runs through. Stay close together."], ["sleet", "Sleet runs through. Tuck the goats in beside a rock."]];
const rock = (K, q) => { const E = K.E, x = Math.floor(q.x), y = Math.floor(q.y); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((K.L.map[y + b] || "")[x + a] === "X") return true; return false; };
window.GOD = PACK.god({
  id: "anahita", figma: "Persian/Anahita", name: "Anahita", pack: "Persian", realm: "Anahita's mountain stream", next: { href: "../simurgh-v2/", name: "Simurgh" },
  land: { path: "mountain-path", slow: "shallow-water", slowKind: "water-partial", hedge: "meadow" }, page: "#1c4a5a",
  halves: [{ id: "clear", bar: "#1f6a7a", pill: "#0a3642", flash: "170,240,250" }, { id: "horses", bar: "#3a4a7a", pill: "#1a2444", flash: "200,215,255" }],
  pieces: {
    E: { role: "god", name: "Anahita", img: "anahita", h: 1.6, speed: .6, range: 7, aura: { r: 2.2, fear: -40, wake: true, col: "150,225,250" } },
    M: { role: "mob", name: "the drought horse", img: "apaosha", h: 1.2, w: 1.5, move: "stroll", speed: [1, 1.15, 1.3], range: 11, ring: "figma", does: "scare", cool: 3.5, word: "dry", brain(K, o) { if (K.flags.sky === "rain" && K.phase === "horses") { o.flee = .5; o.rest = 1; } for (const s of K.all("s")) if (K.E.dist(s, o) < 2 && !(s.dry > K.E.time) && K.flags.sky !== "rain") { s.dry = K.E.time + 14; K.E.puff(s.x, s.y); } return false; } },
    h: { role: "spot", name: "her horse", img: "four-horses", h: 1.4, w: 1.8, visit: true, work: 1, pop: "fed!", say: "One of her horses is with you now." },
    s: { role: "spot", name: "stream", img: "stream-tiles", h: .8, w: 1.4, flat: true, alpha: (K, o) => o.dry > K.E.time ? .3 : 1, near(K, o, dt) { if (!(o.dry > K.E.time)) for (const g of K.near(o, 1.5)) K.calm(g, 50 * dt); } }
  },
  lock: { what: "horses fed", shut: "The pen opens when her horses have won the race against drought. Visit each one.", open: "The rain horse wins! The pen is open!" },
  turn(K, id, first) { K.wind = null; K.dark(null); if (id !== "horses") return; const n = K.flags.n = (K.flags.n || 0) + 1, [sky, line] = SKY[(n - 1) % 4]; K.flags.sky = sky; K.say(line); if (sky === "wind") K.wind = { x: (Math.random() < .5 ? -1 : 1) * K.lv([.7, .9, 1.1]), secs: 17 }; if (sky === "rain") for (const s of K.all("s")) s.dry = 0; if (sky === "cloud") K.dark({ r: [4.4, 4, 3.6], a: .6, tint: "70,80,100" }); },
  step(K, dt) { if (K.phase !== "horses" || K.flags.sky !== "sleet") return; for (const g of K.goats) if (K.free(g) && !rock(K, g)) g.fear = Math.min(88, g.fear + K.lv([14, 15.5, 17]) * dt); },
  over(K, v) { if (K.phase !== "horses" || !["rain", "sleet"].includes(K.flags.sky)) return; const { ctx, T, time } = K.E, ice = K.flags.sky === "sleet"; ctx.save(); ctx.strokeStyle = ice ? "rgba(255,255,255,.8)" : "rgba(210,235,255,.5)"; ctx.lineWidth = Math.max(1, T / (ice ? 18 : 34)); for (let k = 0; k < 44; k++) { const x = v.vx + ((k * .618) % 1) * v.vw, y = v.vy + ((k * .37 + time * 1.5) % 1) * v.vh; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - T * .08, y + T * (ice ? .1 : .3)); ctx.stroke(); } ctx.restore(); },
  stop: { at: "M", range: 5, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Dry. Dry. All dry.", far: "I got rained on by a horse." },
  end: "Everyone is home, washed and brushed.",
  text: { goal: "Visit each of Anahita's horses. When they've all been fed, the pen opens.", rule: "On the clock a horse runs through and brings wind, rain, cloud or sleet, in turn. In sleet, tuck goats in beside a boulder. The black horse dries up streams and scares goats. Rain sends him off." },
  rules: [["S", "Four horses pull her chariot: wind, rain, cloud and sleet. Each brings its weather to the map in turn."], ["S", "Apaosha is the black horse of drought. Help the white horse of rain win the race against him."], ["S", "Shelter from sleet under rocks."], "The Figma maps have two horses on easy and medium and three on hard, so that's how many you visit. All four weathers still come round. Streams calm goats until he dries them."]
});
