// AMATERASU, version 2 (Japanese pack). Maps, goat, food, clock and lines: the Japanese pack's Figma file. Rules from its lo-fi spec
// (AI assumptions): she hides in the cave and the world goes dark; hang the mirror and gather the roosters to bring her out.
window.GOD = PACK.god({
  id: "amaterasu", figma: "Japanese/Amaterasu", name: "Amaterasu", pack: "Japanese", realm: "the High Plain of Heaven", next: { href: "../susanoo-v2/", name: "Susanoo" },
  land: { path: K => K.night ? "night-path" : "meadow-path", slow: "mud", hedge: "meadow" }, page: "#6a4a1c",
  halves: [{ id: "sun", bar: "#8a5a14", pill: "#4c2f06", flash: "255,230,130" }, { id: "dark", bar: "#1c1c3a", pill: "#0a0a20", flash: "110,110,200" }],
  pieces: {
    E: { role: "god", name: "Amaterasu", img: "amaterasu", h: 1.7, speed: .5, range: 6, when: K => K.phase === "sun" || !K.locked(), hide: true, aura: { r: 2.8, fear: -60, wake: true, col: "255,225,120" } },
    M: { role: "mob", name: "the dark", h: 1, move: "stroll", speed: 1, range: 8, when: K => K.phase === "dark" && K.locked(), hide: true, ring: "figma", does: "scare", cool: 2, word: "boo", shoo: false },
    v: { role: "spot", name: "the cave", img: "cave", h: 1.4, w: 1.9, r: 1.1, pop: "for the cave!", light: K => K.got ? 1.5 + K.got * .6 : 0 },
    r: { role: "item", name: "mirror", img: "mirror", carry: true, to: "v", need: true, h: .9, light: 1.4, pop: "the mirror", say: "Hang the mirror at the cave. The roosters go there too." },
    k: { role: "item", name: "rooster", img: "roosters", carry: true, to: "v", need: true, h: .95, light: 1.8, pop: "cock-a-doodle!" },
    d: { role: "spot", name: "the dancer", img: "dancer", h: 1.4, light: 2.6, aura: { r: 2.4, fear: -50, wake: true, col: "250,190,220" } }
  },
  lock: { what: "at the cave", shut: "The pen opens when the mirror and the roosters are at the cave.", open: "She looked out! The sun is back and the pen is open!" },
  turn(K, id) { K.dark(id === "dark" && K.locked() ? { r: [3, 2.7, 2.4], a: .84, tint: "10,10,36", fear: [2, 3, 4][K.L.n] } : null); },
  step(K, dt) { if (!K.locked()) { if (K.night) K.dark(null); return; } if (K.phase === "dark" && Math.random() < dt * .35) { const l = K.goats.filter(g => g.st === "idle" && K.E.dist(g, K.hero) > 3); if (l.length) K.scatter(l[K.rnd(l.length)]); } },
  stop: { at: "vM", range: 3.6, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "...", far: "Is it bedtime?" },
  end: "Everyone is home, and it's a beautiful morning.",
  text: { goal: "Carry the mirror and every rooster to the cave, one at a time. When they're all there, the pen opens.", rule: "On the clock Amaterasu steps into the cave and the world goes dark. Loose goats wander then. Roosters and the dancer give off a little light." },
  rules: [["S", "Hang the mirror and gather the roosters at the cave to bring her out, then pen the goats."], ["S", "When she hides it goes dark, and loose goats wander."], "The dancer calms goats and wakes fainted ones. Once everything is at the cave, it doesn't go dark again."]
});
