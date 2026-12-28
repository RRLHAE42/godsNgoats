// ODIN, version 2 (Norse pack). Maps, goat, food, clock and lines: the Norse pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): drink from Mimir's well; ravens show where goats are; the Wild Hunt rides the lanes; hide behind runestones.
const safe = (K, q) => K.all("n").some(n => K.E.dist(n, q) < 1.7);
window.GOD = PACK.god({
  id: "odin", figma: "Norse/Odin", name: "Odin", pack: "Norse", realm: "the roots of Yggdrasil", next: { href: "../loki-v2/", name: "Loki" },
  land: { path: "forest-path", slow: "mud", hedge: "forest" }, page: "#22303a",
  halves: [{ id: "quiet", bar: "#2f4a3a", pill: "#14281c", flash: "190,230,200" }, { id: "hunt", bar: "#2a2450", pill: "#120e2c", flash: "150,140,250", tint: "rgba(30,26,90,.22)" }],
  pieces: {
    E: { role: "god", name: "Odin", img: "odin", h: 1.7, speed: .6, range: 8, aura: { r: 2.2, fear: -30, col: "170,190,250" } },
    M: { role: "mob", name: "the Wild Hunt", img: "wild-hunt-riders", h: 1.4, w: 2.4, move: "lap", when: "hunt", hide: true, speed: [2.8, 3.2, 3.6], ring: "figma", cool: 1.2, word: "HO!", shoo: false, does(K, g, o) { if (safe(K, g) || !K.free(g)) return false; if (g.st === "follow" && K.E.dist(g, K.hero) < 1.1 && safe(K, K.hero)) return false; K.lead(g, o, K.lv([3, 4, 5])); g.tag = "wheee"; g.stubborn = true; return true; } },
    R: { role: "mob", name: "the Wild Hunt", img: "wild-hunt-riders", h: 1.4, w: 2.4, move: "lap", when: "hunt", hide: true, speed: [2.8, 3.2, 3.6], ring: "figma", cool: 1.2, word: "HO!", shoo: false, does(K, g, o) { if (safe(K, g) || !K.free(g)) return false; K.lead(g, o, K.lv([3, 4, 5])); g.tag = "wheee"; g.stubborn = true; return true; } },
    r: { role: "mob", name: "ravens", kind: true, img: "ravens", h: .9, w: 1.4, move: "fly", shoo: false, brain(K, o, dt) { const E = K.E; o.g = o.g && K.out(o.g) && o.g.st !== "follow" ? o.g : K.goats.filter(g => K.out(g) && g.st !== "follow").sort((a, b) => E.dist(a, E.hero) - E.dist(b, E.hero))[K.all("r").indexOf(o)] || null; const t = o.g || { x: o.hx, y: o.hy }, a = E.time + o.hx; K.fly(o, { x: t.x + Math.cos(a) * .7, y: Math.max(1, t.y - .5 + Math.sin(a) * .3) }, 3, dt); if (o.g && (o.cw = (o.cw || 3) - dt) <= 0) { o.cw = 4; E.pop(o.x, o.y, "kraa"); } return true; } },
    n: { role: "spot", name: "runestone", img: "runestones", h: 1.3, aura: { r: 1.7, fear: -30, col: "150,190,250" } },
    w: { role: "spot", name: "Mimir's well", img: "well", h: 1.2, w: 1.6, r: 1, visit: true, work: 1.5, pop: "aah. I SEE.", got(K) { K.flags.wise = 1; K.say("Now you know where every goat is. Watch the edges of the maze."); } }
  },
  lock: { what: "drink taken", shut: "The pen opens when you've drunk from Mimir's well.", open: "You drank from the well. The pen is open!" },
  turn(K, id, first) { K.all("R").forEach(o => K.gone(o)); if (id !== "hunt" || first) return; const m = K.one("M"); m.y = [1.5, 3.5, 5.5].sort((a, b) => Math.abs(a - K.hero.y) - Math.abs(b - K.hero.y))[0]; for (let i = 1; i < K.lv([1, 2, 3]); i++) { const y = [1, 3, 5].filter(y => y + .5 !== m.y)[i - 1], s = K.randomPath((x, yy) => yy === y && Math.abs(x - K.hero.x) > 4); K.thing("R", Math.floor(s.x), Math.floor(s.y)); } const s = K.randomPath((x, y) => y + .5 === m.y && Math.abs(x - K.hero.x) > 6 && Math.abs(x - K.hero.x) < 16); m.x = s.x; m.y = s.y; m.dir = s.x > K.hero.x ? -1 : 1; },
  over(K, v) { if (!K.flags.wise) return; const { ctx, T } = K.E; for (const g of K.goats) if (K.out(g) && g.st !== "follow") { const x = g.x * T, y = g.y * T; if (x > v.vx && x < v.vx + v.vw) continue; const l = x < v.vx, px = l ? v.vx + T * .35 : v.vx + v.vw - T * .35; ctx.save(); ctx.fillStyle = "#f2c230"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = T * .05; ctx.beginPath(); ctx.moveTo(px + (l ? -1 : 1) * T * .22, y); ctx.lineTo(px + (l ? 1 : -1) * T * .14, y - T * .2); ctx.lineTo(px + (l ? 1 : -1) * T * .14, y + T * .2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } },
  stop: { at: "MR", range: 9, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "HO! What's this in the lane?", far: "The birds keep looking at us." },
  end: "Everyone is home. He saw it all along.",
  text: { goal: "Drink from Mimir's well to open the pen. After that, gold arrows show where every goat is.", rule: "The ravens circle over lost goats. When the horns blow, the Wild Hunt rides the lanes and carries loose goats along. Goats beside a runestone are safe." },
  rules: [["S", "His ravens fly out and show where lost goats are."], ["S", "The Wild Hunt rides through and sweeps goats along. Hide behind runestones."], ["S", "Drink from Mimir's well to see where everyone is, and pen the goats."], "One rider lane on easy, two on medium, three on hard. A goat is carried 3 to 5 seconds and set down."]
});
