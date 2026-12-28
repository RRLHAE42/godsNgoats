// BINAH, version 2 (Hermetic pack): Demeter in mourning, the third sphere. Maps, goat, food, clock and lines: the Hermetic pack's
// Figma file. Rules from its lo-fi spec (AI assumptions): silence raises paths, noise brings the tide; quiet groups to the corners.
window.GOD = PACK.god({
  id: "binah", figma: "Hermetic/Demeter", name: "Binah", pack: "Hermetic", realm: "Binah, Demeter's dark sea", next: { href: "../chesed-v2/", name: "Chesed" },
  land: { path: "ash-path", slow: "marsh-water", slowKind: "water-stagnant", hedge: "night" }, page: "#1c2030",
  halves: [{ id: "silence", bar: "#2a3048", pill: "#101424", flash: "190,200,230" }, { id: "high", bar: "#1c4a5a", pill: "#08262f", flash: "140,215,235", tint: "rgba(10,40,60,.18)" }],
  pieces: {
    E: { role: "god", name: "Demeter", img: "demeter-in-mourning", h: 1.8, speed: .3, range: 4, aura: { r: 2.8, fear: -60, wake: true, col: "180,190,220" } },
    M: { role: "spot", name: "the tide", img: "dark-sea", h: .9, w: 1.8, flat: true },
    r: { role: "spot", name: "quiet corner", img: "rising-path", h: 1, w: 1.6, need: true, light: 1.6, near(K, o) { if (o.used) return; const E = K.E; if (E.dist(o, K.hero) > 1.5) return; const g = K.flock.find(g => E.dist(g, o) < 1.9), loud = Math.hypot(K.hero.vx, K.hero.vy) > 3.4; if (g && !loud) { o.used = 1; E.popBig(o.x, o.y, "hush"); K.count(1); K.calm(g, 100); if (K.seenOnce("hush")) K.say("A quiet group in a quiet corner. One path stays up for good."); } else if (!g && K.seenOnce("corner")) K.say("Bring a goat or two here, quietly."); } },
    b: { role: "spot", name: "the echo", img: "bleat-ripple", h: 1, w: 1.5, flat: true, near(K, o) { for (const g of K.near(o, 1.3)) if (!(g.bl > K.E.time)) { g.bl = K.E.time + 9; noise(K, g, "BAA"); } } }
  },
  lock: { what: "quiet corners", shut: "The pen opens when a quiet group has been to every corner.", open: "She lifts her veil a little. The pen is open!" },
  todo(K) { const l = K.all("r").filter(r => !r.used); return K.locked() && K.flock.length && l.length ? Object.assign(l, { herd: true }) : null; },
  step(K, dt) { const h = K.hero; if (Math.hypot(h.vx, h.vy) > 3.4 && !(K.flags.sp > K.E.time)) { K.flags.sp = K.E.time + 1.6; noise(K, h, "splash"); } for (const g of K.goats) if (K.free(g) && g.fear > 70 && !(g.bl > K.E.time)) { g.bl = K.E.time + 8; noise(K, g, "BAA"); } K.flags.nz = Math.max(0, (K.flags.nz || 0) - dt / 14); },
  turn(K, id, first) { if (id === "high" && !first) { K.say("The tide comes in over the low lanes."); tide(K); } },
  chip: K => K.locked() ? `${K.got} of ${K.need()} quiet corners · noise ${Math.min(3, Math.ceil((K.flags.nz || 0) - .2))} of 3` : "The pen is open",
  stop: { at: "Mb", range: 3.6, through: true }, food: {}, maze: { place: {} },
  lines: { foe: "Shhhhh.", far: "(baa.) Sorry." },
  end: "Everyone is home. Nobody said a word.",
  text: { goal: "Lead a quiet goat or two to each quiet corner. Then the pen opens.", rule: "Noise brings the tide. Running splashes, frightened goats bleat and the echoes answer back: three noises and the low lanes go under. Walk, and keep everyone calm." },
  rules: [["S", "While everyone is quiet, paths rise out of the sea. Noise sinks them."], ["S", "Three bleats and the path goes under."], ["S", "Running splashes."], ["S", "Bring a quiet group of goats to each corner."], "The Figma maps have two to four corners. The lower lanes are the ones that flood; anyone caught waits on a bit of land."]
});
function noise(K, q, w) { K.E.pop(q.x, q.y, w); K.flags.nz = (K.flags.nz || 0) + 1; if (K.flags.nz >= 3) { K.flags.nz = 0; if (!K.fl) { K.say("Three noises. Here comes the tide."); tide(K); } } }
function tide(K) { if (K.fl) return; const E = K.E; K.flood({ rise: 3, hold: 7, fall: 3, keep: (x, y) => y <= 3 || K.all("r").some(r => r.used && Math.abs(r.x - x - .5) < 2), full(K) { for (const g of K.goats) if (K.out(g) && g.st !== "fainted" && E.tileAt(g.x, g.y) === "isle") { const mine = g.st === "follow"; K.hold(g, 11, "stuck", (K, g) => { if (mine && E.dist(g, K.hero) < 4) K.join(g); }); g.hard = true; } }, ebb(K) { for (const g of K.goats) if (g.look === "stuck") g.hold = Math.min(g.hold, .5); } }); }
