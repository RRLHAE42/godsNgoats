// PHOBOS, version 2 (Hermetic pack), the path of the Tower. Maps, goat, food, clock and lines: the Hermetic pack's Figma file. Rules
// from its lo-fi spec (AI assumptions): BOO; his lion shield; Deimos creeps up behind you; the tower falls a floor at a time.
window.GOD = PACK.god({
  id: "phobos", figma: "Hermetic/Phobos", name: "Phobos", pack: "Hermetic", realm: "the tower road", next: { href: "../helios-v2/", name: "Helios" },
  land: { path: "mountain-path", slow: "mud", hedge: "dry" }, page: "#4a2a2a",
  halves: [{ id: "quiet", bar: "#5a3a3a", pill: "#2e1a1a", flash: "240,215,210" }, { id: "boo", bar: "#b03a14", pill: "#641a02", flash: "255,205,120" }],
  art: { "lion-shield": "lion-shield" },
  pieces: {
    E: { role: "god", name: "Phobos", img: "phobos", h: 1.7, speed: .9, range: 9 },
    M: { role: "mob", name: "Deimos", img: "deimos", h: 1.5, move: "stroll", speed: 1, range: 9, ring: "figma", shoo: false, alpha: (K, o) => o.sn ? .8 : 1, brain(K, o, dt) { const E = K.E, h = K.hero, d = E.dist(o, h); if (o.flee > 0) { o.flee -= dt; const f = K.field(h), i = E.idx(o.x, o.y); let b = i; for (const j of [i + 1, i - 1, i + E.W, i - E.W]) if (f[j] < 1e8 && f[j] > f[b]) b = j; K.go(o, { x: b % E.W + .5, y: ((b / E.W) | 0) + .5 }, 3, dt); o.home = null; o.tx = Math.floor(o.x); o.ty = Math.floor(o.y); return true; } if (o.rest > 0 || d > 9 || !K.flock.length) { o.sn = 0; return false; } const sees = d < 4.5 && Math.sign(o.x - h.x) === Math.sign(h.face || 1) && E.canHear(o, h); if (sees || K.flags.sh > E.time && d < 3) { o.flee = 2; o.rest = K.lv([7, 6, 5]); E.pop(o.x, o.y, "hee hee!"); return true; } o.sn = 1; const last = K.flock[K.flock.length - 1]; K.go(o, last, K.lv([1.7, 2, 2.3]), dt); if (E.dist(o, last) < .9) { E.popBig(o.x, o.y, "...boo."); for (const g of K.near(o, 1.5)) E.faint(g, 3, true); o.flee = 2.5; o.rest = K.lv([12, 10, 8]); } o.home = null; o.tx = Math.floor(o.x); o.ty = Math.floor(o.y); return true; } },
    s: { role: "item", name: "lion shield", img: "lion-shield", h: 1, back: 22, pop: "BOO!", got(K, o) { K.flags.sh = K.E.time + 10; K.E.shake = .2; if (K.seenOnce("shield")) K.say("Now you do the scaring. Loose goats near you run for home."); for (const g of K.goats) if (["idle", "scatter"].includes(g.st) && K.E.dist(g, o) < 9) { K.lead(g, K.gate(), 9); g.tag = "eek"; } } },
    t: { role: "spot", name: "the tower", img: "falling-tower", h: 1.8, w: 1.6 }
  },
  turn(K, id, first) { if (id !== "boo" || first) return; K.E.popBig(K.hero.x, K.hero.y - .7, "BOO!"); K.E.shake = .25; if (K.seenOnce("boo")) K.say("Phobos yells just for fun. Loose goats bolt, and a floor of the tower comes down."); for (const g of K.goats) if (g.st === "idle" && K.E.dist(g, K.hero) < 10) K.scatter(g); for (const t of K.all("t")) for (let i = 0; i < K.lv([2, 3, 4]); i++) { const q = K.open(t, 1, 4); K.after(1 + i * 1.6, K => K.strike({ x: q.x + .5, y: q.y + .5, r: 1.1, wait: 1.5, does: "faint", word: "CRUNCH" })); } },
  drawables: K => K.flags.sh > K.E.time ? [{ y: K.hero.y + .01, d: () => { const im = K.E.art("art/lion-shield.png"), T = K.E.T; if (im) K.E.drawFeet(im, (K.hero.x + .35 * (K.hero.face || 1)) * T, (K.hero.y + .2) * T, T * .6, K.hero.face < 0); } }] : [],
  stop: { at: "M", range: 5 }, food: {}, maze: { place: {} },
  lines: { foe: "...boo.", far: "I fainted before he even said it." },
  end: "Everyone is home. BOO. Sorry.",
  text: { goal: "Get the jumpiest goats of all home past two brothers who love to say boo.", rule: "Deimos creeps up behind the last goat in your line. Turn round and he giggles and runs. Pick up the lion shield and you do the scaring: loose goats nearby run for the pen. When Phobos yells, loose goats bolt and stones fall from the tower." },
  rules: [["S", "Borrow his shield and you do the scaring: goats run from your boos."], ["S", "Deimos creeps up behind you. Turn round and he giggles and runs."], ["S", "He yells just for fun, and one floor of the tower drops."], "With the shield, goats run toward the pen, so a boo is always useful."]
});
