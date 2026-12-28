// QUETZALCOATL, version 2 (Mesoamerican pack). Maps, goat, food, clock and lines: the Mesoamerican pack's Figma file. Rules from its
// lo-fi spec (AI assumptions): the wind blows along the lanes and turns round; ant form; Tezcatlipoca's mirrors flip your steering;
// bring maize to the temple (here, to him).
window.GOD = PACK.god({
  id: "quetzalcoatl", figma: "Mesoamerican/Quetzalcoatl", name: "Quetzalcoatl", pack: "Mesoamerican", realm: "the wind's road to the temple", next: { href: "../ixchel-v2/", name: "Ixchel" },
  land: { path: "sand-path", slow: "mud", hedge: "meadow" }, page: "#1f5a4a",
  halves: [{ id: "out", bar: "#1f6a4a", pill: "#0c3a26", flash: "150,250,200" }, { id: "back", bar: "#1f4a7a", pill: "#0c2646", flash: "150,200,250" }],
  pieces: {
    E: { role: "god", name: "Quetzalcoatl", img: "god", h: 1.9, w: 2.4, speed: .7, range: 7, pop: "maize!", aura: { r: 2.2, fear: -40, col: "120,240,190" } },
    z: { role: "item", name: "maize", img: "maize", carry: true, to: "E", need: true, h: .9, pop: "maize", say: "Bring the maize to Quetzalcoatl." },
    M: { role: "spot", name: "smoking mirror", img: "mirror-tile", h: .8, w: 1.2, r: .75, flat: true, alpha: (K, o) => o.dull > K.E.time ? .45 : 1, enter(K, o) { if (K.flags.ant > K.E.time || o.dull > K.E.time) return; o.dull = K.E.time + 12; K.E.TUNE.accel = -Math.abs(K.E.TUNE.accel); K.E.popBig(o.x, o.y, "?!"); const n = K.flags.flip = (K.flags.flip || 0) + 1; K.after(4, K => { if (K.flags.flip === n) { K.E.TUNE.accel = Math.abs(K.E.TUNE.accel); K.E.pop(K.hero.x, K.hero.y, "phew"); } }); } },
    a: { role: "item", name: "ant form", img: "ant-form", back: 18, h: .7, pop: "tiny!", say: "You're an ant! The wind can't catch you and mirrors don't fool you.", got(K) { K.flags.ant = K.E.time + 9; K.E.TUNE.accel = Math.abs(K.E.TUNE.accel); } }
  },
  lock: { what: "maize brought", shut: "The pen opens when Quetzalcoatl has all the maize.", open: "All the maize is in. The pen is open!" },
  init(K) { K.flags.flip = 0; }, tune: {},
  turn(K, id) { K.wind = { x: (id === "out" ? 1 : -1) * K.lv([.3, .4, .5]), y: 0, secs: 999 }; },
  step(K, dt) { if (K.flags.ant > K.E.time && K.wind) K.hero.vx -= K.wind.x * dt * 2; },
  drawables: K => K.flags.ant > K.E.time ? [{ y: K.hero.y + .3, d: () => K.tag(K.hero.x * K.E.T, (K.hero.y - 1) * K.E.T, "ant", "#7a3b16") }] : [],
  stop: { at: "M", range: 2.6 }, food: { color: "#f2c230" },
  maze: { place: { a: { n: [1, 2, 2], at: [.3, .85] } } },
  voice: { foe: { sound: "reed" } },
  lines: { foe: "Left? Right? Are you sure?", open: "That's all the maize. The pen is open!", shut: "He's still waiting for his maize.", far: "It's breezy." },
  end: "Everyone is home. Some of them flew part of the way.",
  text: { goal: "Carry the maize to Quetzalcoatl, one ear at a time. When he has it all, the pen opens.", rule: "The wind pushes you and your goats along the lanes, then turns round. Step on a smoking mirror and left is right for 4 seconds." },
  rules: [["S", "Wind blows everyone along the lanes and turns round on the clock."], ["S", "Tezcatlipoca's smoking mirrors reverse your controls for 4 seconds."], ["S", "He turned into an ant to bring people maize. Pick up the ant and for 9 seconds the wind and the mirrors can't touch you."], "The temple isn't drawn yet, so the maize goes to Quetzalcoatl himself."]
});
