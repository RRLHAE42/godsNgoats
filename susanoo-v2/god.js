// SUSANOO, version 2 (Japanese pack). Maps, goat, food, clock and lines: the Japanese pack's Figma file. Rules from its lo-fi spec
// (AI assumptions): bring sake to Orochi's heads so they sleep; storms tear down the rice field walls.
window.GOD = PACK.god({
  id: "susanoo", figma: "Japanese/Susanoo", name: "Susanoo", pack: "Japanese", realm: "the fields by the Hi River", next: { href: "../zhurong-v2/", name: "Zhurong" },
  figmaNote: "RULE: each sake vat puts Orochi to sleep for a while, the last one for good. The added smaller heads only frighten goats.",
  land: { path: "grass-path", slow: "shallow-water", slowKind: "water-partial", hedge: "marsh" }, page: "#24424a",
  halves: [{ id: "low", bar: "#2f5a5a", pill: "#123030", flash: "170,235,230" }, { id: "storm", bar: "#2f3a5e", pill: "#121a36", flash: "170,190,250", tint: "rgba(40,50,100,.2)" }],
  pieces: {
    E: { role: "god", name: "Susanoo", img: "susanoo", h: 1.7, speed: .8, range: 9 },
    M: { role: "mob", name: "Orochi", img: "orochi-heads", h: 1.8, w: 2.4, move: "still", ring: [1.5, 1.8, 2.1], does: "eat", cool: [6, 5, 4], eat: "was snapped up by one of Orochi's heads", word: "SNAP", shoo: false, pop: "glug glug",
      alpha: (K, o) => o.slp > K.E.time ? .6 : 1, brain(K, o, dt) { if (o.slp > K.E.time) { o.rest = .3; if ((o.z = (o.z || 0) - dt) <= 0) { o.z = 2; K.E.pop(o.x, o.y - .6, "zzz"); } return true; } return false; },
      gave(K, o) { o.slp = K.locked() ? K.E.time + 20 : 1e9; K.say(K.locked() ? "Some heads are asleep. It won't last. Bring more sake!" : "All of Orochi's heads are asleep."); } },
    O: { role: "mob", name: "Orochi", img: "orochi-heads", h: 1.5, w: 2, move: "still", ring: [1.2, 1.4, 1.6], does: "scare", cool: 3, word: "HISS", shoo: false, alpha: (K, o) => K.locked() ? 1 : .6, brain(K, o) { if (!K.locked()) { o.rest = .3; return true; } return false; } },
    v: { role: "item", name: "sake vat", img: "sake-vats", carry: true, to: "M", need: true, h: .9, pop: "heavy!", say: "Carry the sake to Orochi. Mind your goats while you're there." }
  },
  lock: { what: "vats emptied", shut: "The pen opens when all of Orochi's heads are asleep.", open: "Every head is snoring. The pen is open!" },
  turn(K, id, first) { const E = K.E; if (first) return; if (id === "storm") { K.wind = { x: (Math.random() < .5 ? -1 : 1) * K.lv([.5, .7, .9]), secs: 14 }; const l = [], n = K.lv([5, 8, 11]); for (let k = 0; k < 400 && l.length < n; k++) { const x = 8 + K.rnd(E.W - 10), y = [2, 4][K.rnd(2)], i = y * E.W + x; if (E.grid[i] === "wall" && K.L.map[y][x] === "#" && !E.push.has(i) && Math.abs(x - K.hero.x) < 16) { E.grid[i] = "floor"; l.push(i); E.puff(x + .5, y + .5); } } K.flags.down = l; K.fields = {}; } else { K.wind = null; for (const i of K.flags.down || []) if (E.grid[i] === "floor" && !K.goats.some(g => K.out(g) && E.idx(g.x, g.y) === i) && E.idx(E.hero.x, E.hero.y) !== i) E.grid[i] = "wall"; K.flags.down = null; K.fields = {}; } },
  over(K, v) { if (K.phase !== "storm") return; const { ctx, T } = K.E; ctx.save(); ctx.strokeStyle = "rgba(210,235,255,.45)"; ctx.lineWidth = Math.max(1, T / 34); for (let k = 0; k < 46; k++) { const x = v.vx + ((k * .618) % 1) * v.vw, y = v.vy + ((k * .37 + K.E.time * 1.8) % 1) * v.vh; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - T * .12, y + T * .3); ctx.stroke(); } ctx.restore(); },
  stop: { at: "MO", range: 4.6 }, food: {},
  maze: { place: { O: { n: [1, 1, 2], at: [.3, .75], apart: 5 } } },
  lines: { foe: "Which head should eat you?", far: "Eight heads. Zero manners." },
  end: "Everyone is home. The snake is sleeping it off.",
  text: { goal: "Carry each sake vat to Orochi. When every vat is empty all the heads sleep, and the pen opens.", rule: "Orochi's heads snap at goats in the ring. After a vat it dozes for 20 seconds. When Susanoo storms, wind pushes everyone and hedges fall down until the farmers put them back." },
  rules: [["S", "Set out sake so Orochi's heads drink and sleep, then pass with the goats."], ["S", "His storms tear down rice field walls and new gaps open. The farmers put them back."], "The Figma maps have one Orochi and 2 to 4 vats, so each vat puts it to sleep for a while and the last one for good. One or two smaller heads that only frighten goats were added."]
});
