// TIPHARETH, version 2 (Hermetic pack): Apollo at the heart, the sixth sphere. Maps, goat, food, clock and lines: the Hermetic pack's
// Figma file. Rules from its lo-fi spec (AI assumptions): two sides, one song; the mirror twin; the twin walls; discord; the phoenix.
const sides = K => { let up = 0, dn = 0; for (const g of K.goats) if (K.out(g) && K.E.dist(g, K.hero) < 12) g.y < 3.5 ? up++ : dn++; return [up, dn]; };
window.GOD = PACK.god({
  id: "tiphareth", figma: "Hermetic/Apollo", name: "Tiphareth", pack: "Hermetic", realm: "Tiphareth, Apollo's golden mirror", next: { href: "../netzach-v2/", name: "Netzach" },
  land: { path: "meadow-path", slow: "mud", hedge: "meadow" }, page: "#8a6a0c",
  halves: [{ id: "tune", bar: "#a07a14", pill: "#5a4204", flash: "255,245,170" }, { id: "discord", bar: "#7a2a4a", pill: "#421024", flash: "255,170,205", tint: "rgba(120,30,70,.1)" }],
  pieces: {
    E: { role: "god", name: "Apollo", img: "apollo-at-the-heart", h: 1.8, speed: .4, range: 5, light: 2, aura: { r: 2.6, fear: -70, wake: true, col: "255,235,130" } },
    M: { role: "mob", name: "the sour note", img: "music-notes", h: 1.1, move: "fly", alpha: K => K.phase === "discord" ? 1 : .45, brain(K, o) { if (K.phase !== "discord") o.rest = Math.max(o.rest, .2); return false; }, speed: 1.6, ring: "figma", does: "scare", cool: 3.5, word: "BWAAAMP", shoo: false },
    t: { role: "mob", name: "your mirror twin", kind: true, img: "mirror-twin", h: 1.1, move: "still", shoo: false, alpha: () => .75, brain(K, o, dt) { const h = K.hero; K.fly(o, { x: h.x, y: 7 - h.y }, 7, dt); o.face = -(h.face || 1); for (const g of K.near(o, 1.2)) K.calm(g, 50 * dt); return true; } },
    w: { role: "tile", tile: "twin wall", kind: "fence", floor: "meadow-path", img: "twin-walls", tint: "rgba(200,150,30,.45)" },
    f: { role: "spot", name: "the phoenix", img: "phoenix", h: 1.4, light: 2.4, aura: { r: 2.6, fear: -60, wake: true, col: "255,170,80" } }
  },
  eats: ["twin wall"],
  step(K, dt) { const E = K.E, h = K.hero, i = E.idx(h.x, h.y), c = K.flags.cut ||= {}; for (const j of [i, i + 1, i - 1, i + E.W, i - E.W]) if (E.grid[j] === "twin wall") { c[j] = (c[j] || 0) + dt; if (c[j] > .8) { E.grid[j] = "floor"; E.popBig(j % E.W + .5, ((j / E.W) | 0) + .5, "push"); let b = -1, bd = 1e9; E.grid.forEach((t, k) => { if (t === "twin wall") { const d = Math.abs(k % E.W - j % E.W); if (d < bd) { bd = d; b = k; } } }); if (b >= 0) { E.grid[b] = "floor"; E.puff(b % E.W + .5, ((b / E.W) | 0) + .5); if (K.seenOnce("twin")) K.say("You pushed one wall and its twin moved too."); } K.fields = {}; } }
    if (K.phase === "discord") { const [u, d] = sides(K); if (Math.abs(u - d) > 1) for (const g of K.goats) if (K.free(g) && E.dist(g, h) < 12 && (u > d) === (g.y < 3.5)) g.fear = Math.min(88, g.fear + K.lv([14, 15.5, 17]) * dt); } },
  chip: K => { const [u, d] = sides(K); return `Goats near you: ${u} above, ${d} below${Math.abs(u - d) > 1 ? " · out of tune" : " · in tune"}`; },
  stop: { at: "M", range: 10, through: true }, food: { name: "honey" }, maze: { place: {} },
  lines: { foe: "Bwaaamp.", far: "I sing bass." },
  end: "Everyone is home, in harmony.",
  text: { goal: "Bring your goats home, and keep the two halves of the maze in balance.", rule: "Your mirror twin walks on the other side and calms goats there. When discord comes, count the goats near you above and below the middle: the side with too many gets jumpy. Lead some across to even it out. Push one twin wall and the other opens too." },
  rules: [["S", "You have a mirror twin who moves the opposite way."], ["S", "What you do on one side happens on the other: push a wall and its twin moves."], ["S", "When one side has more goats than the other the music turns sour and they get jumpy."], "The two sides are the top half and the bottom half of the map. A difference of one goat still sounds fine. The phoenix wakes fainted goats."]
});
