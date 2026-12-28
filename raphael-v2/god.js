// RAPHAEL, version 2 (Archangels pack). Maps, goat, food, clock and lines: the Archangels pack's Figma file. Rules from its lo-fi
// spec (AI assumptions): he heals; catch the fish and drive off Asmodeus, as in the Book of Tobit.
window.GOD = PACK.god({
  id: "raphael", figma: "Archangels/Raphael", name: "Raphael", pack: "Archangels", realm: "the river road", next: { href: "../uriel-v2/", name: "Uriel" },
  land: { path: "sand-path", slow: "shallow-water", slowKind: "water-partial", hedge: "meadow" }, page: "#1c5a4a",
  halves: [{ id: "easy", bar: "#1f6a54", pill: "#0a382a", flash: "190,250,225" }, { id: "asmo", bar: "#5a1f4a", pill: "#320c28", flash: "240,150,220", tint: "rgba(80,20,70,.12)" }],
  pieces: {
    E: { role: "god", name: "Raphael", img: "raphael", h: 1.8, speed: .7, range: 8, aura: { r: 3, fear: -60, wake: true, col: "150,245,200" }, brain(K, o, dt) { if (K.phase === "easy" && K.E.dist(o, K.hero) > 2.2 && K.E.dist(o, K.hero) < 14) { K.go(o, K.hero, 1.5, dt); o.home = null; o.tx = Math.floor(o.x); o.ty = Math.floor(o.y); return true; } return false; } },
    M: { role: "mob", name: "Asmodeus", img: "asmodeus", h: 1.6, move: "still", ring: "figma", does: "faint", cool: 1.6, word: "hah", shoo: false, pop: "PHEW! FISH!", when: K => K.locked() || K.phase === "asmo", hide: true, alpha: (K, o) => o.off > K.E.time ? .35 : 1, brain(K, o) { if (o.off > K.E.time) { o.rest = .3; return true; } if (K.phase === "easy") { o.rest = Math.max(o.rest, .2); return true; } return false; }, gave(K, o) { o.off = K.locked() ? K.E.time + 25 : 1e9; if (!K.locked()) { K.E.puff(o.x, o.y, 12, 1.6); K.gone(o); } else K.say("He backs off, holding his nose. One more fish should do it."); } },
    t: { role: "spot", name: "Tobias", img: "tobias", h: 1.4, aura: { r: 2.4, fear: -50, wake: true, col: "250,225,150" }, near(K, o) { if (K.E.dist(o, K.hero) < 1.4 && K.seenOnce("tob")) K.say("Tobias says the fish are in the shallows. Asmodeus can't stand the smell."); } },
    f: { role: "item", name: "fish", img: "fish", carry: true, to: "M", need: true, h: .7, w: 1.1, pop: "splash!", say: "You caught a fish. Take it to Asmodeus." }
  },
  lock: { what: "fish brought", shut: "The pen opens when Asmodeus is gone. He hates the smell of fish.", open: "Asmodeus ran for it. The pen is open!" },
  stop: { at: "M", range: 5, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Ugh. What is that smell?", far: "I'm cured! I wasn't sick!" },
  end: "Everyone is home, in very good health.",
  text: { goal: "Catch the fish and carry it to Asmodeus. When he runs off, the pen opens.", rule: "On the clock Asmodeus wakes up in the road, and goats inside his ring faint. Raphael walks along with you on the easy stretches, and fainted goats near him get up again." },
  rules: [["S", "Healing: fainted goats near him recover."], ["S", "Catch the fish, use it to drive off Asmodeus as in Tobit, and pen the goats."], ["S", "Asmodeus blocks the road and won't move."], "One fish on easy, two on medium and hard, as in the Figma maps. The first one keeps him away for 25 seconds. You can always walk past him yourself."]
});
