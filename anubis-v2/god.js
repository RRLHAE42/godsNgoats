// ANUBIS, version 2 (Egyptian pack). Rules from the lo-fi spec and the first build (AI assumptions): three times the great scale
// comes down and every goat is weighed; a scared goat is Ammit's unless you stand beside it; Ma'at's feathers calm goats.
window.GOD = PACK.god({
  id: "anubis", name: "Anubis", pack: "Egyptian", realm: "the Hall of Two Truths", breed: "Baladi goats", next: { href: "../ra-v2/", name: "Ra" },
  land: { path: "night-path", slow: "quicksand", slowKind: "quicksand", hedge: "night" }, page: "#2b2418",
  halves: [{ id: "tombs", label: "Among the tombs", secs: [15, 14, 13], bar: "#5a4417", pill: "#332508", flash: "240,205,110" }, { id: "scale", label: "The weighing", secs: 7, bar: "#3a2a5a", pill: "#20143a", flash: "180,150,240", tint: "rgba(60,30,110,.1)" }],
  walls: { columns: ["tomb-walls"] },
  pieces: {
    E: { role: "god", name: "Anubis", img: "god", h: 1.7, speed: .6, range: 7, aura: { r: 2.4, fear: -40, col: "250,215,110" } },
    A: { role: "mob", name: "Ammit", img: "ammit", h: .95, w: 2, move: "hunt", speed: [.9, 1, 1.15], sight: [2.6, 3, 3.6], range: 6, ring: [.85, .95, 1.05], does: "eat", cool: [10, 8, 7], eat: "was eaten by Ammit" },
    J: { role: "mob", name: "jackals", img: "jackals", h: .8, w: 1.8, move: "stroll", speed: 1.1, range: 7, ring: .95, does: "scare", cool: 3, word: "grrr" },
    f: { role: "item", name: "feather", img: "maat-feather", back: 14, pop: "ahh", got(K, o) { for (const g of K.near(o, 6)) K.calm(g, 100); K.flags.light = K.E.time + 8; } },
    H: { role: "spot", name: "the great scale", img: "scale", h: 1.5, solid: true }
  },
  lock: { what: "weighings", n: 3, shut: "The pen opens after the third weighing.", open: "Three weighings passed. The pen is open!" },
  stop: { at: "AJ", range: 3.8 }, food: { name: "honey bread", color: "#e0a03a" },
  step(K, dt) { if (K.flags.light > K.E.time) for (const g of K.near(K.hero, 4)) K.calm(g, 30 * dt); },
  turn(K, id, first) { if (first || id !== "scale") return; const E = K.E;
    for (const g of K.goats) if (K.free(g)) g.fear = Math.min(92, g.fear + K.lv([26, 34, 42])); K.say("The scale is coming down. Stand beside your scared goats!");
    K.after(5, K => { let n = 0; E.shake = .35; for (const g of K.goats) if (K.out(g) && (g.fear > 50 || g.st === "fainted")) { if (E.dist(g, K.hero) < 2.6 || E.dist(g, K.one("E")) < 2.6) E.pop(g.x, g.y, "light as a feather"); else if (n < K.lv([1, 2, 3])) { n++; E.puff(g.x, g.y, 8); E.kill(g, "was too heavy with fear, and Ammit had it", "Ammit"); } } else if (K.out(g)) E.pop(g.x, g.y, "ok"); K.count(); if (!K.locked() && K.got === 3) return; if (K.got < 3) K.say(`Weighing ${K.got} of 3 is done.`); }); },
  maze: { seed: 101, style: "courts", names: ["The first tomb", "The hall of pillars", "The weighing hall"], w: [46, 62, 80], x: [6, 9, 12], place: { E: { at: [.35, .5] }, A: { n: [1, 1, 2], at: [.6, .95] }, J: { n: [1, 2, 2], at: [.3, .9] }, f: { n: [3, 3, 4], at: [.2, .95] }, H: { at: [.4, .7], solid: true } } },
  lines: { breed: "Baladi goats.|They've never been judged before.", hello: "Everyone's heart is weighed here.|Even a goat's.", foe: "Heavy heart? Good.", rule: "Ammit eats goats inside its ring. Walk right up to it and it backs off.", turn: "Now we weigh.", again: "Lighter than I expected.", open: "All weighed. The pen is open!", shut: "Not until the third weighing.", far: "Are those... tombs?" },
  end: "Every heart was light as a feather.",
  text: { goal: "The pen opens after three weighings.", rule: "When the great scale comes down, frightened goats go to Ammit unless you stand beside them. Feathers calm your goats." },
  rules: [["S", "Three times the great scale weighs every goat. Calm goats pass; a goat more than half scared is claimed by Ammit unless you stand beside it."], ["S", "Feathers of Ma'at calm the goats near you. Ammit eats goats in its ring; jackals only frighten them."], "At most 1, 2 or 3 goats are taken at one weighing (easy, medium, hard)."]
});
