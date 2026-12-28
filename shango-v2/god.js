// SHANGO, version 2 (West African pack). Maps, goat, food, clock and lines: the West African pack's Figma file. Rules from its lo-fi
// spec (AI assumptions): goats move only on the beat of the bata drums; thunderstones fall off the beat.
const beat = K => { const fast = K.phase === "fast", p = fast ? 1.7 : 2.6, on = fast ? 1.1 : 1.9, t = K.E.time % p; return { on: t < on, u: t < on ? t / on : (t - on) / (p - on), first: t < .12 }; };
window.GOD = PACK.god({
  id: "shango", figma: "West-African/Shango", name: "Shango", pack: "West African", realm: "Shango's palace court", next: { href: "../ogun-v2/", name: "Ogun" },
  land: { path: "meadow-path", slow: "mud", hedge: "dry" }, page: "#6a1c14",
  halves: [{ id: "slow", bar: "#8a2a1c", pill: "#4a1008", flash: "255,200,170" }, { id: "fast", bar: "#a03a0c", pill: "#5a1c02", flash: "255,220,120", tint: "rgba(160,50,10,.08)" }],
  pieces: {
    E: { role: "god", name: "Shango", img: "shango", h: 1.7, speed: .7, range: 8, aura: { r: 2.2, fear: -40, col: "255,170,110" } },
    M: { role: "mob", name: "the thunderstone", img: "thunderstones", h: 1, w: 1.4, move: "fly", when: "fast", hide: true, shoo: false, brain(K, o, dt) { const b = beat(K); K.fly(o, { x: K.hero.x + Math.sin(K.E.time * .9) * 3, y: 1.5 }, 3, dt); if (b.on) o.shot = 0; else if (!o.shot) { o.shot = 1; if (!(K.flags.ax > K.E.time)) for (let i = 0; i < K.lv([1, 1, 2]); i++) { const l = K.near(K.hero, 7), q = l.length && Math.random() < .5 ? l[K.rnd(l.length)] : K.open(K.hero, 1, 6), c = l.includes(q) ? q : { x: q.x + .5, y: q.y + .5 }; K.strike({ x: c.x, y: c.y, r: K.lv([1, 1.1, 1.2]), wait: 1.6, does: "faint", word: "CRACK" }); } } return true; } },
    d: { role: "spot", name: "bata drum", img: "bata-drums", h: 1.2, visit: true, work: [1, 1.2, 1.5], pop: "boom ba-dum!", aura: { r: 2.2, fear: -40, wake: true, col: "255,190,110" }, near(K, o) { if (beat(K).first && !(o.bt > K.E.time)) { o.bt = K.E.time + .5; o.act = .3; if (K.E.dist(o, K.hero) < 8) K.E.pop(o.x, o.y, "dum"); } } },
    a: { role: "item", name: "double axe", img: "double-axe", back: 26, h: 1, pop: "krak!", say: "With the double axe raised, no thunderstones fall for 10 seconds.", got(K) { K.flags.ax = K.E.time + 10; K.strikes = []; } }
  },
  lock: { what: "drums played", shut: "The pen opens when you've played every bata drum.", open: "That's the rhythm! The pen is open!" },
  mind(K, g) { if (g.st !== "follow" || beat(K).on) return false; g.vx = g.vy = 0; const h = K.hero; if (Math.hypot(h.vx || 0, h.vy || 0) > 3.4 && !(g.off > K.E.time)) { g.off = K.E.time + 1.2; g.fear = Math.min(95, g.fear + K.lv([12, 16, 20])); K.E.pop(g.x, g.y, "eh?"); } return true; },
  under(K) { const { ctx, T } = K.E, b = beat(K), h = K.hero; ctx.save(); ctx.strokeStyle = b.on ? "rgba(255,200,60,.95)" : "rgba(160,30,20,.6)"; ctx.lineWidth = T * .08; ctx.beginPath(); ctx.arc(h.x * T, h.y * T, T * (b.on ? .7 + .35 * b.u : .6), 0, 7); ctx.stroke(); ctx.restore(); },
  stop: { at: "Md", range: 5, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Crack.", far: "I clapped on one and three. Sorry." },
  end: "Everyone is home, and still tapping one hoof.",
  text: { goal: "Play every bata drum: stand beside each one for a moment. Then the pen opens.", rule: "Your goats walk only on the beat. When the ring around you is gold they come along; when it's red they wait. Run while they wait and they get nervous. In the fast half thunderstones fall off the beat: keep goats out of the circles." },
  rules: [["S", "The bata drums: goats move only on the beat."], ["S", "Moving off the beat scares them."], ["S", "Thunderstones fall off the beat."], "Walking off the beat is fine. Only running worries them."]
});
