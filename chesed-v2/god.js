// CHESED, version 2 (Hermetic pack): Poseidon enthroned, the fourth sphere. Maps, goat, food, clock and lines: the Hermetic pack's
// Figma file. Rules from its lo-fi spec (AI assumptions): bowls that refill, stuffed goats, a kind wave, and mercy.
const bowl = (K, o) => { for (const g of K.near(o, 1.1)) if (!(g.ate > K.E.time)) { g.ate = K.E.time + 7; g.full = (g.full || 0) + 1; g.fear = 0; o.act = .5; if (g.full >= K.lv([3, 2, 2])) { g.full = 0; g.stuff = 1; K.hold(g, 14, "too full", (K, g) => { g.stuff = 0; }); g.hard = true; K.E.pop(g.x, g.y, "burp"); if (K.seenOnce("stuff")) K.say("That goat is too full to walk. Hook it with your crook and roll it along."); } else { const mine = g.st === "follow"; K.hold(g, 1.4, "nom", (K, g) => { if (mine && K.E.dist(g, K.hero) < 4) K.join(g); }); } } };
window.GOD = PACK.god({
  id: "chesed", figma: "Hermetic/Poseidon", name: "Chesed", pack: "Hermetic", realm: "Chesed, Poseidon's blue courts", next: { href: "../geburah-v2/", name: "Geburah" },
  land: { path: "sand-path", slow: "shallow-water", slowKind: "water-partial", hedge: "meadow" }, page: "#1c4a9a",
  halves: [{ id: "plenty", bar: "#2a5ab0", pill: "#0f2a5c", flash: "190,220,255" }, { id: "wave", bar: "#1c7a8a", pill: "#083c46", flash: "160,245,250" }],
  art: { "stuffed-goat": "stuffed-goat" },
  pieces: {
    E: { role: "god", name: "Poseidon", img: "poseidon-enthroned", h: 1.9, speed: .3, range: 4, aura: { r: 2.8, fear: -70, wake: true, col: "160,205,255" } },
    M: { role: "spot", name: "the full bowls", img: "overflowing-bowl", h: 1, w: 1.3, near: bowl }, b: { role: "spot", name: "overflowing bowl", img: "overflowing-bowl", h: .9, w: 1.2, near: bowl },
    u: { role: "mob", name: "the unicorn", kind: true, img: "unicorn", h: 1.4, move: "stroll", speed: 1, range: 8, shoo: false, aura: { r: 2.4, fear: -60, wake: true, col: "240,225,255" } }
  },
  goatArt: (K, g) => null,
  step(K, dt) { const E = K.E; for (const g of K.goats) { if (g.st === "fainted" && !g.mercy) { g.mercy = 1; K.after(.8, K => { if (g.st === "fainted") { K.wake(g); if (K.seenOnce("mercy")) K.say("Mercy: a goat that faints here gets up by itself, once."); } }); } if (g.stuff && g.st === "held") { if (E.dist(g, K.hero) < .9) { g.roll = 1; if (K.seenOnce("roll")) E.pop(g.x, g.y, "hooked!"); } if (g.roll) { const d = E.dist(g, K.hero); if (d > .8 && d < 4) { E.goatMove(g, (K.hero.x - g.x) / d * 2.2 * dt, (K.hero.y - g.y) / d * 2.2 * dt); g.spin = (g.spin || 0) + dt * 6; } else if (d >= 4) g.roll = 0; } } else g.roll = 0; } },
  turn(K, id, first) { K.wind = null; if (id === "wave" && !first) { K.wind = { x: -K.lv([1.2, 1.3, 1.4]), secs: 9 }; if (K.seenOnce("wave")) K.say("Poseidon sends a wave through the courts. It carries everyone gently toward home."); } },
  under(K) { if (!K.wind) return; const { ctx, T, W, H, time } = K.E; ctx.save(); ctx.fillStyle = "rgba(110,205,250,.28)"; ctx.fillRect(0, T, W * T, (H - 2) * T); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = T * .06; for (let k = 0; k < W; k += 3) { const x = ((k - time * 1.6) % W + W) % W; ctx.beginPath(); for (let y = 1; y <= H - 1; y += .25) ctx.lineTo((x + Math.sin(y * 3) * .15) * T, y * T); ctx.stroke(); } ctx.restore(); },
  drawables(K) { const im = K.E.art("art/stuffed-goat.png"), { ctx, T } = K.E; return K.goats.filter(g => g.stuff && g.st === "held").map(g => ({ y: g.y + .02, d() { if (!im) return; ctx.save(); ctx.translate(g.x * T, (g.y - .05) * T); ctx.rotate(Math.sin(g.spin || 0) * .5); ctx.drawImage(im, -T * .5, -T * .5, T, T * im.height / im.width); ctx.restore(); } })); },
  stop: { at: "Mb", range: 4, through: true }, food: {}, maze: { place: {} },
  lines: { foe: "Glorp.", far: "I need to be rolled." },
  end: "Everyone is home, and nobody wants supper.",
  text: { goal: "Get every goat home past the overflowing bowls. Leave no one behind.", rule: "Goats stop to eat at every bowl. One that eats too much is too full to walk: touch it and roll it along with your crook. Now and then a wave carries everyone gently toward the pen. A goat that faints gets up by itself, once." },
  rules: [["S", "A goat that eats too much is too full to walk. Your crook can hook one stuffed goat and roll it along."], ["S", "Mercy: a goat that faints here gets back up by itself, once."], ["S", "He sends a wave that carries goats to the next court."], "Three bowls stuff a goat on easy, two on medium and hard. It wears off after 14 seconds."]
});
