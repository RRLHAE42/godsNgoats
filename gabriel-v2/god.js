// GABRIEL, version 2 (Archangels pack). Maps, goat, food, clock and lines: the Archangels pack's Figma file. Rules from its lo-fi
// spec (AI assumptions): follow the star to the stable and bring a stray; his call freezes every goat; fog, with wolves at its edge.
const starlit = (K, q) => K.all("s").some(s => K.E.dist(s, q) < 3) || K.E.dist(K.hero, q) < 1.1;
window.GOD = PACK.god({
  id: "gabriel", figma: "Archangels/Gabriel", name: "Gabriel", pack: "Archangels", realm: "the night hillside", next: { href: "../raphael-v2/", name: "Raphael" },
  land: { path: "night-path", slow: "mud", hedge: "night" }, page: "#1c2450",
  halves: [{ id: "clear", bar: "#2a3470", pill: "#101844", flash: "220,225,255" }, { id: "fog", bar: "#4a5068", pill: "#22263a", flash: "215,220,235" }],
  pieces: {
    E: { role: "god", name: "Gabriel", img: "gabriel", h: 1.8, speed: .7, range: 8, light: 3, aura: { r: 2.6, fear: -60, wake: true, col: "255,250,210" } },
    M: { role: "mob", name: "the wolves", img: "wolves", h: 1, w: 1.8, move: "hunt", speed: [.9, 1.05, 1.2], sight: [2.4, 3, 3.8], range: 8, ring: "figma", when: "fog", hide: true, does: (K, g, o) => starlit(K, g) ? false : K.hit(g, "eat", o), eat: "wandered off into the fog, where the wolves were", cool: [15, 12, 9], word: "snap", brain(K, o) { if (K.all("s").some(s => K.E.dist(s, o) < 3)) { o.rest = Math.max(o.rest, 1.5); o.flee = .4; } return false; } },
    s: { role: "spot", name: "the star", img: "star", h: 1.2, light: 3.2, aura: { r: 3, fear: -30, col: "255,250,200" } },
    b: { role: "spot", name: "the stable", img: "stable", h: 1.6, w: 1.9, light: 2.6, need: true, aura: { r: 2, fear: -50, wake: true, col: "255,210,130" }, near(K, o) { if (o.used) return; const E = K.E, g = K.flock.find(g => E.dist(g, o) < 1.9); if (E.dist(o, K.hero) < 1.6 && g) { o.used = 1; E.popBig(o.x, o.y, "no room? here's room!"); K.count(1); } else if (E.dist(o, K.hero) < 1.6 && K.seenOnce("alone")) K.say("The stable is warm. Come back with a stray goat."); } },
    f: { role: "spot", name: "fog", img: "fog", h: 1.1, w: 1.9, when: "fog", hide: true }
  },
  lock: { what: "stray brought to the stable", shut: "The pen opens when you've brought a stray to the stable.", open: "Room for one more. The pen is open!" },
  todo(K) { const b = K.one("b"); return K.locked() && K.flock.length ? Object.assign([b], { herd: true }) : null; },
  turn(K, id, first) { K.dark(id === "fog" ? { r: [3.4, 3, 2.7], a: .72, tint: "150,158,180" } : { r: [6.5, 6, 5.5], a: .34, tint: "14,18,60" }); if (id === "clear" && !first) { K.flags.call = K.E.time + 5; K.E.popBig(K.hero.x, K.hero.y - .6, "BE STILL"); if (K.seenOnce("call")) K.say("Gabriel calls. Every goat stops and listens, and the way shows for a moment."); for (const g of K.goats) if (K.free(g)) { const mine = g.st === "follow"; g.fear = 0; K.hold(g, 2, "listening", (K, g) => { if (mine && K.E.dist(g, K.hero) < 5) K.join(g); }); g.hard = true; } } },
  under(K) { if (!(K.flags.call > K.E.time)) return; const E = K.E, { ctx, T } = E, to = K.locked() ? (K.flock.length ? K.one("b") : K.goats.filter(g => K.out(g)).sort((a, b) => E.dist(a, K.hero) - E.dist(b, K.hero))[0]) : K.gate(); if (!to) return; const f = K.field(to); let i = E.idx(K.hero.x, K.hero.y), n = 0; ctx.save(); ctx.fillStyle = "rgba(255,245,170,.9)"; while (f[i] > 0 && f[i] < 1e8 && n++ < 24) { let b = i; for (const j of [i + 1, i - 1, i + E.W, i - E.W]) if (f[j] < f[b]) b = j; if (b === i) break; i = b; ctx.beginPath(); ctx.arc((i % E.W + .5) * T, (((i / E.W) | 0) + .5) * T, T * .12, 0, 7); ctx.fill(); } ctx.restore(); },
  stop: { at: "M", range: 8, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Rrrrr.", far: "I fainted at the good news." },
  end: "Everyone is home, and there was room after all.",
  text: { goal: "Find a stray goat and lead it to the stable. Then the pen opens.", rule: "The stars light the way. When fog rolls in, wolves hunt at its edges, but not in the starlight or right beside you. When the fog lifts, Gabriel calls: goats stop to listen and gold dots show where to go." },
  rules: [["S", "Follow the star to the stable, bringing the stray."], ["S", "His call freezes every goat and turns them toward him. He shows the route for a moment."], ["S", "Night fog, and wolves at the edges. Keep the herd inside the starlight."], "Starlight reaches three squares."]
});
