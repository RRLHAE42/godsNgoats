// OYA, version 2 (West African pack). Maps, goat, food, clock and lines: the West African pack's Figma file. Rules from its lo-fi
// spec (AI assumptions): whirlwinds shift walls and push goats; the river splits into nine streams; her buffalo form charges.
const twist = { role: "mob", name: "whirlwind", img: "whirlwind", h: 1.4, move: "stroll", when: "whirl", hide: true, speed: [1.2, 1.5, 1.8], range: 10, shoo: false, brain(K, o, dt) { const E = K.E; o.mv2 = (o.mv2 == null ? 2 : o.mv2) - dt; if (o.mv2 <= 0) { o.mv2 = K.lv([6, 5, 4]); if (K.reshape(1, { x: o.x, y: o.y, r: 3.6 }).length) E.pop(o.x, o.y, "whoosh"); } for (const g of K.near(o, 1.2)) if (!(g.spun > E.time)) { g.spun = E.time + 6; const s = E.spotNear(o, 3, 6); if (s) { K.drop(g); g.st = "idle"; g.fear = Math.min(80, g.fear + 25); E.puff(g.x, g.y); g.x = s.x + .5; g.y = s.y + .5; g.grace = 1; E.pop(g.x, g.y, "wheee"); } } return false; } };
window.GOD = PACK.god({
  id: "oya", figma: "West-African/Oya", name: "Oya", pack: "West African", realm: "the road of nine streams", next: { href: "../anansi-v2/", name: "Anansi" },
  land: { path: "dry-riverbed", slow: "mud", hedge: "forest" }, page: "#5a1c3a",
  halves: [{ id: "low", bar: "#7a2a4a", pill: "#421024", flash: "250,190,215" }, { id: "whirl", bar: "#4a2a7a", pill: "#241044", flash: "210,180,255", tint: "rgba(70,40,120,.12)" }],
  pieces: {
    E: { role: "god", name: "Oya", img: "god", h: 1.8, speed: .9, range: 9, aura: { r: 2, fear: -20, col: "230,150,240" } },
    M: { role: "mob", name: "the buffalo", img: "buffalo", h: 1.3, w: 1.8, move: "stroll", speed: .8, range: 8, ring: "figma", word: "Hrrrmph", shoo: false, brain(K, o, dt) { const E = K.E, c = o.chg; if (c) { o.mv = true; if (c.w > 0) { c.w -= dt; o.act = .3; o.mv = false; return true; } const nx = Math.floor(o.x + c.d * .6), t = E.tileAt(nx, Math.floor(o.y)); if (!["floor", "mud", "stream"].includes(t) || E.push.has(Math.floor(o.y) * E.W + nx)) { o.chg = null; o.rest = K.lv([6, 5, 4]); E.shake = .15; E.puff(o.x, o.y); o.home = null; o.tx = Math.floor(o.x); o.ty = Math.floor(o.y); return true; } o.x += c.d * K.lv([4.4, 5, 5.6]) * dt; o.face = c.d; for (const g of K.near(o, .9)) if (!(g.bump > E.time)) { g.bump = E.time + 3; E.faint(g, 4, true); } return true; } if (o.rest > 0) return false; const y = Math.floor(o.y); for (const g of [...K.near(o, 7)]) if (Math.floor(g.y) === y && E.canHear(o, g)) { o.chg = { d: g.x > o.x ? 1 : -1, w: K.lv([1.3, 1.1, .9]) }; o.face = o.chg.d; E.pop(o.x, o.y, "snort!"); return true; } return false; } },
    w: twist, v: { ...twist },
    s: { role: "tile", tile: "stream", kind: "water-partial", floor: "shallow-water" }
  },
  turn(K, id, first) { const E = K.E; if (id !== "whirl") { K.retile(t => t === "stream", "floor"); return; } if (first) return; const cols = []; for (let x = 9; x < E.W - 2; x++) if (["floor"].includes(E.tileAt(x, 2)) || E.tileAt(x, 4) === "floor") cols.push(x); cols.sort(() => Math.random() - .5); const pick = []; for (const x of cols) if (pick.length < 9 && pick.every(p => Math.abs(p - x) > 3)) pick.push(x); for (const x of pick) for (let y = 1; y < E.H - 1; y++) if (E.tileAt(x, y) === "floor") K.set(x, y, "stream"); if (K.seenOnce("nine")) K.say("The river splits into nine streams, and the walls start to wander."); },
  stop: { at: "M", range: 6 }, food: {},
  maze: { place: {} },
  lines: { foe: "Hrrrmph.", far: "My ears are inside out." },
  end: "Everyone is home, a little windswept.",
  text: { goal: "Gather your goats and get them home across Oya's nine streams.", rule: "The buffalo snorts, then charges in a straight line. Get your goats out of its lane, or put a boulder in between. Whirlwinds carry goats a little way off and move hedges to new places. What moved stays moved." },
  rules: [["S", "Whirlwinds move across the map and shift walls."], ["S", "The river splits into nine streams. They slow everyone down."], ["S", "Her buffalo form charges in a straight line. Step behind a rock and it goes past."], "Moved hedges never cut anyone off."]
});
