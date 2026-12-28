// MICHAEL, version 2 (Archangels pack). Maps, goat, food, clock and lines: the Archangels pack's Figma file. Rules from its lo-fi
// spec (AI assumptions): his sword of light holds a line the dragon can't cross; the dragon's tail sweeps one lane at a time.
const behind = (K, q) => K.all("l").some(l => l.used && Math.abs(l.x - q.x) < 3.6);
window.GOD = PACK.god({
  id: "michael", figma: "Archangels/Michael", name: "Michael", pack: "Archangels", realm: "the fortress road", next: { href: "../gabriel-v2/", name: "Gabriel" },
  land: { path: "mountain-path", slow: "mud", hedge: "meadow" }, page: "#2c3a6a",
  halves: [{ id: "holds", bar: "#34508a", pill: "#142a50", flash: "220,235,255" }, { id: "stirs", bar: "#7a2a14", pill: "#421004", flash: "255,170,110", tint: "rgba(120,30,10,.1)" }],
  pieces: {
    E: { role: "god", name: "Michael", img: "michael", h: 1.8, speed: .7, range: 8, aura: { r: 2.4, fear: -50, wake: true, col: "255,245,190" } },
    M: { role: "mob", name: "the dragon", img: "dragon-tail", h: 1.4, w: 2.2, move: "stroll", speed: .7, range: 8, ring: "figma", does: (K, g, o) => behind(K, g) ? false : K.hit(g, "scare", o), cool: 4, word: "hhhh", shoo: false, brain(K, o, dt) { if (K.phase !== "stirs") return false; o.sw = (o.sw == null ? 1.2 : o.sw) - dt; if (o.sw <= 0 && !K.flags.tail) { o.sw = K.lv([4.4, 3.4, 2.6]); const y = K.flags.ln = [1, 3, 5][K.rnd(3)], d = Math.random() < .5 ? 1 : -1; K.flags.tail = { y, d, t: 0, x: K.hero.x - d * 9 }; } return false; } },
    l: { role: "spot", name: "line of light", img: "light-line", h: 1.6, light: 2, visit: true, work: 1, pop: "HOLD!", say: "The line holds. The tail can't reach goats close to it." }
  },
  lock: { what: "lines holding", shut: "The pen opens when every line of light is holding.", open: "The line holds all the way home. The pen is open!" },
  step(K, dt) { const s = K.flags.tail, E = K.E; if (!s) return; s.t += dt; if (s.t < 1.5) { s.x = K.hero.x - s.d * 9; return; } s.x += s.d * 11 * dt; for (const g of K.goats) if (K.free(g) && Math.floor(g.y) === s.y && Math.abs(g.x - s.x) < .8 && !behind(K, g) && !(g.swp > E.time)) { g.swp = E.time + 3; if (Math.random() < K.lv([.4, .6, .8])) E.faint(g, 3, true); else K.scatter(g); E.pop(g.x, g.y, "swish!"); } if (s.t > 3.2) K.flags.tail = null; },
  under(K) { const { ctx, T, H } = K.E, s = K.flags.tail; ctx.save(); for (const l of K.all("l")) if (l.used) { const g = ctx.createLinearGradient((l.x - 3.6) * T, 0, (l.x + 3.6) * T, 0); g.addColorStop(0, "rgba(255,250,200,0)"); g.addColorStop(.5, "rgba(255,250,200,.5)"); g.addColorStop(1, "rgba(255,250,200,0)"); ctx.fillStyle = g; ctx.fillRect((l.x - 3.6) * T, T, 7.2 * T, (H - 2) * T); ctx.fillStyle = "rgba(255,255,240,.9)"; ctx.fillRect((l.x - .05) * T, T, T * .1, (H - 2) * T); } if (s && s.t < 1.5) { ctx.fillStyle = "rgba(200,40,20,.28)"; ctx.fillRect((K.hero.x - 10) * T, s.y * T, 20 * T, T); } ctx.restore(); },
  drawables(K) { const s = K.flags.tail; if (!s || s.t < 1.5) return []; return [{ y: 98, d() { const im = K.E.art("art/dragon-tail.png"), T = K.E.T; if (im) K.E.drawFeet(im, s.x * T, (s.y + .95) * T, T * 1.3, s.d < 0); } }]; },
  stop: { at: "M", range: 6, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Hhhhhhh.", far: "I was brave. My eyes were shut." },
  end: "Everyone is home, and the line never broke.",
  text: { goal: "Stand at each line of light until it holds. When they all do, the pen opens.", rule: "When the dragon stirs, a red lane shows where its tail will sweep next. Move your goats to another lane, or stand close to a line of light that's holding: the tail can't reach goats there." },
  rules: [["S", "His sword of light holds a line the dragon can't cross."], ["S", "The dragon's tail sweeps one lane at a time. Wait for it to pass, then cross."], "A line protects goats for about three and a half squares on each side. The tail never hurts you."]
});
