// HELIOS, version 2 (Hermetic pack), the path of the Sun. Maps, goat, food, clock and lines: the Hermetic pack's Figma file. Rules from
// its lo-fi spec (AI assumptions): don't bump the holy herds; the runaway chariot leaves scorched lanes.
const holy = (name, img, w) => ({ role: "mob", name, kind: true, img, h: 1.1, w, move: "stroll", speed: .5, range: 4, shoo: false, brain(K, o, dt) { const E = K.E, h = K.hero, run = Math.hypot(h.vx, h.vy) > 3.4; if (!(K.flags.fl > E.time)) { const g = K.near(o, .55)[0]; if (g && g.st !== "led" && !(g.ex > E.time) || run && E.dist(o, h) < .7) { K.flags.fl = E.time + 9; if (g) g.ex = E.time + 14; E.popBig(o.x, o.y, "MOO!"); K.flags.flare = E.time + .7; if (K.seenOnce("bump")) K.say("Somebody bumped a holy animal. The sun flares and goats nearby faint."); for (const q of K.near(o, K.lv([2.4, 3, 3.6]))) E.faint(q, 2.5, true); } } return false; } });
window.GOD = PACK.god({
  id: "helios", figma: "Hermetic/Helios", name: "Helios", pack: "Hermetic", realm: "the sun road", next: { href: "../cronus-v2/", name: "Cronus" },
  land: { path: "sand-path", slow: "mud", hedge: "dry" }, page: "#b0700c",
  halves: [{ id: "morning", bar: "#c08014", pill: "#6a4204", flash: "255,245,170" }, { id: "runaway", bar: "#b0340c", pill: "#641602", flash: "255,190,90", tint: "rgba(220,90,10,.1)" }],
  pieces: {
    E: { role: "god", name: "Helios", img: "helios", h: 1.8, speed: .7, range: 8, light: 2, aura: { r: 2.4, fear: -50, wake: true, col: "255,235,130" } },
    M: { role: "mob", name: "the runaway chariot", img: "runaway-sun-chariot", h: 1.5, w: 2.4, move: "lap", speed: [3.6, 4.2, 4.8], when: "runaway", hide: true, ring: "figma", shoo: false, brain(K, o, dt) { const E = K.E; o.rest = .3; for (const g of K.near(o, 1)) if (!(g.bump > E.time)) { g.bump = E.time + 3; K.scatter(g); E.pop(g.x, g.y, "yikes"); } o.dr = (o.dr || 0) - dt; if (o.dr <= 0) { o.dr = .16; const i = E.idx(o.x, o.y); if (E.grid[i] === "floor") { E.grid[i] = "scorched"; (K.flags.sc ||= {})[i] = E.time + K.lv([5, 6, 7]); K.fields = {}; } } o.sw = (o.sw == null ? 3 : o.sw) - dt; if (o.sw <= 0) { o.sw = 2.6 + Math.random() * 2; const y = [1, 3, 5].filter(y => y !== Math.floor(o.y))[K.rnd(2)], s = K.randomPath((x, yy) => yy === y && Math.abs(x - o.x) < 3); if (Math.floor(s.y) === y && Math.abs(s.x - o.x) < 4) { o.x = s.x; o.y = s.y; E.pop(o.x, o.y, "NEIGH!"); } } return false; } },
    c: holy("holy cattle", "holy-cattle", 1.7), s: holy("holy sheep", "holy-sheep", 1.5),
    l: { role: "spot", name: "scorched lane", img: "scorched-lane", h: .8, w: 1.5, flat: true, aura: { r: 1.1, fear: [30, 36, 42], hide: true } },
    q: { role: "tile", tile: "scorched", kind: "path", floor: "cooled-lava" }
  },
  step(K, dt) { const E = K.E, s = K.flags.sc || {}; let n = 0; for (const i in s) if (s[i] < E.time) { if (E.grid[i] === "scorched") E.grid[i] = "floor"; delete s[i]; n = 1; } if (n) K.fields = {}; for (const g of K.goats) if (K.free(g) && E.tileAt(g.x, g.y) === "scorched") g.fear = Math.min(88, g.fear + 30 * dt); },
  turn(K, id) { const m = K.one("M"); if (id === "runaway" && m) { const s = K.randomPath((x, y) => [1, 3, 5].includes(y) && Math.abs(x - K.hero.x) > 6 && Math.abs(x - K.hero.x) < 13); m.x = s.x; m.y = s.y; m.dir = s.x > K.hero.x ? -1 : 1; if (K.seenOnce("loose")) K.say("The sun chariot got loose! Keep off the scorched ground."); } },
  over(K, v) { if (!(K.flags.flare > K.E.time)) return; const { ctx } = K.E; ctx.save(); ctx.fillStyle = `rgba(255,240,170,${(K.flags.flare - K.E.time) / .7 * .7})`; ctx.fillRect(v.vx, v.vy, v.vw, v.vh); ctx.restore(); },
  stop: { at: "Mcs", range: 5, through: true }, food: {}, maze: { place: {} },
  lines: { foe: "NEIGH!|Whose turn is it to steer?", far: "A cow winked at me. A holy one." },
  end: "Everyone is home, with a tan.",
  text: { goal: "Lead your goats home around the sun's own animals.", rule: "Holy cattle and holy sheep graze in your lanes. If a goat bumps one the sun flares and goats nearby faint, so wait for them to wander off, or go round. On the clock the sun chariot runs away: it scatters goats and leaves the ground scorched for a few seconds." },
  rules: [["S", "His holy herds graze in your lanes. If one gets bumped the sun flares and goats faint."], ["S", "The chariot races down a lane, swerves, and leaves it scorched."], "Walking past a holy animal yourself is fine. Running into one isn't. After a flare the animals forgive everyone for 9 seconds."]
});
