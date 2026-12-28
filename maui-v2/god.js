// MAUI, version 2 (Polynesian pack). Maps, goat, food, clock and lines: the Polynesian pack's Figma file. Rules from its lo-fi spec
// (AI assumptions): snare the sun with ropes at four corners; his hook pulls up new land. The Figma file's racing sun doubles the
// clock; the shared engine has no way for a level to do that, so here the racing sun heats the goats instead.
window.GOD = PACK.god({
  id: "maui", figma: "Polynesian/Maui", name: "Maui", pack: "Polynesian", realm: "the islands Maui fished up", next: { href: "../mithra-v2/", name: "Mithra" },
  figmaNote: "RULE: while the sun races the clock does not run double (the shared level code can't do that yet). The heat makes loose and following goats nervous instead.",
  land: { path: "sand-path", slow: "shallow-water", slowKind: "water-partial", hedge: "meadow" }, page: "#145a5a",
  halves: [{ id: "slow", bar: "#1f6a5a", pill: "#0a382c", flash: "180,250,220" }, { id: "race", bar: "#8a4a0c", pill: "#4c2602", flash: "255,210,80", tint: "rgba(255,160,30,.14)" }],
  pieces: {
    E: { role: "god", name: "Maui", img: "maui", h: 1.6, speed: .8, range: 8, aura: { r: 2.4, fear: -40, col: "150,240,210" } },
    M: { role: "mob", name: "the racing sun", img: "sun-ropes", h: 1.5, w: 2, move: "fly", when: K => K.phase === "race" && K.locked(), hide: true, shoo: false, ring: "figma", light: 0, brain(K, o, dt) { o.a = (o.a || 0) + dt; const E = K.E; K.fly(o, { x: K.hero.x + Math.cos(o.a * 1.3) * 6, y: 3.5 + Math.sin(o.a * 1.9) * 2.4 }, 5, dt); for (const g of K.goats) if (K.free(g)) g.fear = Math.min(92, g.fear + (K.E.dist(g, o) < 1.6 ? 60 : K.lv([14.5, 16, 18])) * dt); return true; } },
    r: { role: "spot", name: "sun rope", img: "sun-ropes", h: 1.1, w: 1.6, visit: true, work: [1, 1.4, 1.8], pop: "heave!" },
    h: { role: "item", name: "Maui's hook", img: "hook", back: 25, h: .95, pop: "heave ho!", say: "The hook pulls up new land: a few hedges open for good.", got(K, o) { const E = K.E, l = []; for (let y = 2; y <= 4; y += 2) for (let x = Math.max(8, Math.floor(o.x) - 9); x < Math.min(E.W - 1, o.x + 9); x++) { const i = y * E.W + x; if (E.grid[i] === "wall" && K.L.map[y][x] === "#" && !E.push.has(i) && E.grid[i - E.W] === "floor" && E.grid[i + E.W] === "floor") l.push([x, y]); } l.sort(() => Math.random() - .5).slice(0, 3).forEach(([x, y]) => { K.set(x, y, "isle2"); E.puff(x + .5, y + .5, 8, 1.2); }); } },
    n: { role: "spot", name: "island", img: "islands", h: .9, w: 1.4, flat: true, aura: { r: 1.5, fear: -60, col: "150,240,200" } },
    q: { role: "tile", tile: "isle2", kind: "path", floor: "grass-path" }
  },
  lock: { what: "ropes held", shut: "The pen opens when the sun is snared with all four ropes.", open: "Got it! The sun walks, and the pen is open!" },
  stop: { at: "Mr", range: 3.6, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Can't stop! Can't stop!", rule: "While it races, the heat worries your goats. Snare it at the four ropes.", far: "It was morning a minute ago." },
  end: "Everyone is home, with plenty of daylight left.",
  text: { goal: "Hold each of the four sun ropes for a moment to snare the sun. Then the pen opens.", rule: "When the sun races, its heat makes every loose goat nervous, most of all right under it. Goats rest on the little islands. Maui's hook pulls up new land and opens a few hedges for good." },
  rules: [["S", "Snare the sun at four corners to slow the day, then pen the goats."], ["S", "His hook pulls new land up from the sea."], "In the Figma file the clock runs double while the sun races. The shared level code can't do that yet, so the heat frightens goats instead."]
});
