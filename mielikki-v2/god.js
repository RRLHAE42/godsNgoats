// MIELIKKI, version 2 (Finnic pack). Maps, goat, food, clock and lines: the Finnic pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): she heals; honey trees; Otso the bear lets you by if you walk, and when he's hungry only honey helps.
window.GOD = PACK.god({
  id: "mielikki", figma: "Finnic/Mielikki", name: "Mielikki", pack: "Finnic", realm: "the honey wood", next: { href: "../louhi-v2/", name: "Louhi" },
  land: { path: "forest-path", slow: "mud", hedge: "forest" }, page: "#2f4a22",
  halves: [{ id: "drowsy", bar: "#3a5a24", pill: "#1c330e", flash: "220,240,150" }, { id: "hungry", bar: "#7a4a14", pill: "#432504", flash: "250,190,90", tint: "rgba(150,90,20,.1)" }],
  pieces: {
    E: { role: "god", name: "Mielikki", img: "mielikki", h: 1.6, speed: .5, range: 7, aura: { r: [2.8, 2.6, 2.4], fear: -60, wake: true, col: "150,230,120" } },
    M: { role: "mob", name: "Otso", img: "otso-the-bear", h: 1.3, w: 2, move: "stroll", speed: .9, range: 4, ring: "figma", does: "faint", cool: 3, word: "GRRR", shoo: false, pop: "honey!", aura: null,
      brain(K, o, dt) { const E = K.E; if (o.fed > E.time) { o.rest = .2; o.mv = false; return true; } if (K.phase === "drowsy") { o.mv = false; const run = Math.hypot(E.hero.vx, E.hero.vy) > 3.2 && E.dist(o, E.hero) < 3.5; if (run && !(o.up > E.time)) { o.up = E.time + 3; E.popBig(o.x, o.y, "GRRR"); if (K.seenOnce("woke")) K.say("Otso woke up. Walk past him, never run."); } if (!(o.up > E.time)) { o.rest = .2; return true; } } return false; },
      gave(K, o) { o.fed = K.E.time + 26; K.say("Otso has his honey. He'll be busy for a while."); } },
    y: { role: "item", name: "honey", img: "honey-tree", carry: true, to: "M", h: .7 },
    h: { role: "spot", name: "honey tree", img: "honey-tree", h: 1.4, r: 1, enter(K, o) { if (K.carry || o.empty > K.E.time) return; o.empty = K.E.time + 12; K.carry = K.thing("y", Math.floor(o.x), Math.floor(o.y)); K.E.pop(o.x, o.y, "honey!"); if (K.seenOnce("honey")) K.say("You have honey. Take it to Otso, or keep it for when he's hungry."); } }
  },
  stop: { at: "M", range: 4.2 }, food: { color: "#f0a822" },
  maze: { place: {} },
  lines: { foe: "Mmmmrrr. Honey?", far: "Something back there snores." },
  end: "Everyone is home, and nobody got stung.",
  text: { goal: "Gather your goats and get them home past Otso the bear.", rule: "While Otso is drowsy, walk past him and he lets you. When he's hungry, goats in his ring faint unless you bring him honey from a tree. Mielikki wakes fainted goats." },
  rules: [["S", "Leave honey for Otso the bear and he lets you pass. Don't run past him."], ["S", "Goats near Mielikki are calm, and hurt ones get up."], "One jar of honey keeps Otso busy for 26 seconds. A tree refills after 12."]
});
