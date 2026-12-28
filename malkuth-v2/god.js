// MALKUTH, version 2 (Hermetic pack): Persephone as the young queen, the tenth sphere. Not her Greek level. Maps, goat, food, clock and
// lines: the Hermetic pack's Figma file. Rules from its lo-fi spec (AI assumptions): four quarters, goat marks, the Sphinx.
const Q = [["earth", "#7a5a2c"], ["water", "#2a7ac0"], ["air", "#e8d24a"], ["fire", "#d0402a"]], quarter = (K, x) => Math.max(0, Math.min(3, Math.floor((x - 7) / (K.E.W - 8) * 4)));
window.GOD = PACK.god({
  id: "malkuth", figma: "Hermetic/Persephone", name: "Malkuth", pack: "Hermetic", realm: "Malkuth, the four quarters of the young queen", next: { href: "../aether-v2/", name: "Aether" },
  figmaNote: "RULE: the hard map has four arches; three are enough. No sketch yet for the Sphinx or the arches.",
  land: { path: "grass-path", slow: "mud", hedge: "meadow" }, page: "#4a5a1c",
  halves: [{ id: "yours", bar: "#5a6a24", pill: "#2c360c", flash: "240,245,180" }, { id: "turn", bar: "#7a3a2a", pill: "#421a10", flash: "255,200,170" }],
  art: { persephone: "persephone/art/persephone.png" },
  pieces: {
    E: { role: "god", name: "Persephone", img: "persephone", h: 1.5, speed: .5, range: 6, aura: { r: 2.6, fear: -70, wake: true, col: "245,215,235" } },
    M: { role: "mob", name: "the Sphinx", h: 1.2, move: "stroll", speed: .6, range: 6, ring: "figma", does: "freeze", cool: 7, word: "who's this?", shoo: true },
    o: { role: "spot", name: "arch", label: (K, o) => o.used ? "home" : `${Q[o.q || 0][0]} goat`, h: 1.2, need: true, light: 1, near(K, o) { if (o.used) return; const E = K.E, own = E.dist(o, K.hero) < 9 && K.near(o, 1.2).find(g => g.q === o.q); if (!(o.cl > E.time)) { o.cl = E.time + 8; if (E.dist(o, K.hero) < 8) for (const g of K.near(o, 7)) if (g.q === o.q && g.st === "idle") { K.lead(g, o, 7); g.tag = "mine?"; } } if (!own && E.dist(o, K.hero) > 1.6) return; const g = own || K.flock.find(g => g.q === o.q && E.dist(g, o) < 3.4); if (g) { o.used = 1; E.popBig(o.x, o.y, "that's the one"); K.count(1); g.fear = 0; if (K.seenOnce("arch")) K.say("The right goat for the right arch. Her veil lifts a little."); } else if (K.seenOnce("wrong")) K.say(`This arch wants a goat with the ${Q[o.q][0]} mark.`); } },
    e: { role: "spot", name: "", label: () => "", h: .1, flat: true }
  },
  lock: { n: [2, 3, 3], what: "arches", shut: "The pen opens when every arch has met its goat. Check the mark.", open: "Everyone has a place. The pen is open!" },
  init(K) { const n = K.rnd(4); K.goats.forEach((g, i) => { g.q = (i + n) % 4; }); K.all("o").forEach((o, i) => { o.q = (i * 3 + n) % 4; }); },
  todo(K) { const l = K.all("o").filter(o => !o.used); if (!l.length) return null; for (const o of l) if (K.flock.some(g => g.q === o.q)) return Object.assign([o], { herd: true }); const w = K.goats.filter(g => K.out(g) && l.some(o => o.q === g.q) && ["idle", "scatter", "fainted"].includes(g.st)); return w.length ? w : null; },
  step(K, dt) { if (K.phase !== "turn") return; const E = K.E, law = (o, hero) => { const q = quarter(K, o.x), t = E.time; if (q === 0) { if (hero) { o.vx *= 1 - 1.6 * dt; o.vy *= 1 - 1.6 * dt; } } else if (q === 1) { const v = Math.sin(t * 1.4) * .9; hero ? (o.vx += v * 2 * dt) : E.goatMove(o, v * dt, 0); } else if (q === 2) { hero ? (o.vx -= 1.8 * dt) : E.goatMove(o, -.8 * dt, 0); } else if (!hero) o.fear = Math.min(86, o.fear + K.lv([14, 15.5, 17]) * dt); }; for (const g of K.goats) if (K.free(g)) law(g); law(K.hero, true); },
  turn(K, id, first) { if (id === "turn" && !first && K.seenOnce("laws")) K.say("The quarters wake up. Earth is heavy, water drifts, air pushes and fire hurries your goats."); },
  under(K) { const { ctx, T, W, H } = K.E; ctx.save(); ctx.globalAlpha = K.phase === "turn" ? .3 : .16; for (let q = 0; q < 4; q++) { const x0 = 7 + (W - 8) * q / 4, w = (W - 8) / 4; ctx.fillStyle = Q[q][1]; ctx.fillRect(x0 * T, T, w * T, (H - 2) * T); } ctx.restore(); },
  drawables(K) { const { ctx, T } = K.E, dot = (x, y, q, r) => { ctx.save(); ctx.fillStyle = Q[q][1]; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = T * .05; ctx.beginPath(); ctx.arc(x * T, y * T, T * r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }; return [...K.goats.filter(g => K.out(g)).map(g => ({ y: g.y + .01, d: () => dot(g.x - .28 * (g.face || 1), g.y - .1, g.q, .11) })), ...K.all("o").map(o => ({ y: o.y + .01, d: () => dot(o.x, o.y - .35, o.q, .2) }))]; },
  stop: { at: "M", range: 5 }, food: {}, maze: { place: {} },
  lines: { foe: "And who belongs here?", far: "I'm team water. I hate water." },
  end: "Everyone is home, and in the right place.",
  text: { goal: "Every goat has a colored mark. Lead goats with the right marks to the arches, and the pen opens.", rule: "The map has four quarters: earth, water, air and fire. When they wake up, earth slows you, water drifts, air pushes and fire makes goats nervous. The Sphinx stops goats to ask who they are: walk at her and she steps aside." },
  rules: [["S", "Each goat has a colored mark and belongs to one quarter. Sort the herd, don't just gather it."], ["S", "Each quarter has its own law: earth is heavy, water drifts, air pushes and fire hurries you."], ["S", "The Sphinx blocks the way until she knows who belongs."], "A loose goat that is close to its own arch walks there by itself once you come near.", "Two arches on easy, three on medium and hard (the hard map has a spare fourth). Persephone here is your own drawing of her; the Sphinx and the arches have no sketch yet, so they show as plain labeled circles."]
});
