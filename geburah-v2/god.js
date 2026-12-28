// GEBURAH, version 2 (Hermetic pack): Ares in his chariot, the fifth sphere. Maps, goat, food, clock and lines: the Hermetic pack's
// Figma file. Rules from its lo-fi spec (AI assumptions): five gates and no second chances; the basilisk; one cut of the sword.
window.GOD = PACK.god({
  id: "geburah", figma: "Hermetic/Ares", name: "Geburah", pack: "Hermetic", realm: "Geburah, the red fortress of Ares", next: {},
  land: { path: "meadow-path", slow: "mud", hedge: "dry" }, page: "#7a1414",
  halves: [{ id: "gates", bar: "#8a1f1c", pill: "#4a0c0a", flash: "255,195,175" }, { id: "chariot", bar: "#a03a0c", pill: "#5a1c02", flash: "255,220,130" }],
  pieces: {
    E: { role: "god", name: "Ares", img: "ares-in-his-chariot", h: 1.7, w: 2.4, speed: 1, range: 8, when: "gates", hide: true },
    M: { role: "mob", name: "the basilisk", img: "basilisk", h: 1.2, w: 1.6, move: "still", ring: "figma", does: "faint", cool: .8, word: "look at me", shoo: false, alpha: (K, o) => o.open ? 1 : .6, brain(K, o, dt) { o.ck = ((o.ck || 0) + dt) % 7; o.open = o.ck > K.lv([4.6, 4.2, 3.8]); if (!o.open) { o.rest = Math.max(o.rest, .1); if ((o.z = (o.z || 0) - dt) <= 0) { o.z = 2.2; K.E.pop(o.x, o.y, "zzz"); } } return false; } },
    o: { role: "spot", name: "gate", img: "five-gates", h: 1.5, w: 1.6, visit: true, r: 1.1, pop: "through!", alpha: (K, o) => o.shut ? .5 : 1 },
    s: { role: "item", name: "the one-cut sword", img: "one-cut-sword", h: 1, pop: "one cut", got(K, o) { const y = o.y > 3.5 ? 4 : 2, x = Math.floor(o.x); K.lane(y, x - 6, x + 6, 0); K.E.shake = .3; K.E.popBig(o.x, o.y - .5, "SLASH"); K.say("One cut, one level. That row of hedges stays open."); } },
    h: { role: "mob", name: "Ares", img: "ares-in-his-chariot", h: 1.5, w: 2.4, move: "lap", speed: [3.4, 4, 4.6], ring: [1, 1.1, 1.2], does: "scatter", cool: .4, word: "HYAH", shoo: false, brain(K, o, dt) { const E = K.E, t = E.tileAt(Math.floor(o.x + (o.dir ||= 1) * .55), Math.floor(o.y)); if (!["floor", "mud", "shrine"].includes(t)) { o.turns = (o.turns || 0) + 1; if (o.turns > 1) { const s = K.randomPath((x, y) => y === Math.floor(o.y) && Math.abs(x - K.hero.x) > 5 && Math.abs(x - K.hero.x) < 13); if (Math.floor(s.y) === Math.floor(o.y)) { o.x = s.x; o.dir = s.x > K.hero.x ? -1 : 1; } o.turns = 0; } } else o.turns = 0; return false; } }
  },
  lock: { what: "gates passed", shut: "The pen opens when you've passed through every gate.", open: "Strength! The pen is open!" },
  step(K) { for (const g of K.goats) { if (g.st === "fainted" && !g.cnt) { g.cnt = 1; const l = K.all("o").filter(o => !o.used && !o.shut); if (l.length > 1) { const o = l.sort((a, b) => K.E.dist(b, K.hero) - K.E.dist(a, K.hero))[0]; o.shut = 1; o.work = -K.lv([1.5, 2.5, 3.5]); K.E.pop(o.x, o.y, "CLANG"); K.say("A goat fainted, so a gate slams. You'll have to stand there and heave it open."); } } else if (g.st !== "fainted") g.cnt = 0; } for (const o of K.all("o")) if (o.shut && o.used) o.shut = 0; },
  turn(K, id, first) { K.all("h").forEach(o => K.gone(o)); if (id !== "chariot" || first) return; const y = [1, 3, 5].sort((a, b) => Math.abs(a + .5 - K.hero.y) - Math.abs(b + .5 - K.hero.y))[0], s = K.randomPath((x, yy) => yy === y && Math.abs(x - K.hero.x) > 6 && Math.abs(x - K.hero.x) < 14), h = K.thing("h", Math.floor(s.x), Math.floor(s.y)); h.dir = s.x > K.hero.x ? -1 : 1; },
  stop: { at: "M", range: 6, through: true }, food: {}, maze: { place: {} },
  lines: { foe: "Look at me.", far: "I saluted. Then I fainted. In that order." },
  end: "Everyone is home, in a very straight line.",
  text: { goal: "Pass through every gate. When you've been through them all, the pen opens.", rule: "One look from the basilisk and a goat drops, so cross its ring while its eyes are shut. Each time a goat faints, a gate slams and takes longer to open. Ares drives down your lane on the clock: get the goats out of it. The sword cuts one row of hedges open, once." },
  rules: [["S", "Every mistake costs you. Each time a goat faints, one of the gates shuts."], ["S", "The basilisk: one look and a goat drops at once. Cross while its eyes are shut."], ["S", "Ares drives his chariot on the same path every time. He never cheats."], ["S", "You can cut one wall open per level."], "A shut gate can still be heaved open, so a bad start never makes the level impossible. The Figma maps have three, four and five gates."]
});
