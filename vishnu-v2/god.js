// VISHNU, version 2 (Hindu pack). Held back: it waits for a sensitivity reader before any release. Maps, goat, food, clock and lines:
// the Hindu pack's Figma file. Rules from its lo-fi spec (AI assumptions): four avatars in turn; the churning; conch; Garuda; the discus.
const AV = ["Matsya", "Kurma", "Varaha", "Vamana"];
window.GOD = PACK.god({
  id: "vishnu", figma: "Hindu/Vishnu", name: "Vishnu", pack: "Hindu", realm: "the shore of the ocean of milk", next: { href: "../shiva-v2/", name: "Shiva" },
  figmaNote: "RULE: one avatar arrives with each calm half, in turn, rather than every 20 seconds.",
  land: { path: "sand-path", slow: "shallow-water", slowKind: "water-partial", hedge: "meadow" }, page: "#1c3a7a",
  halves: [{ id: "calm", bar: "#2a4a9a", pill: "#101f4c", flash: "195,215,255" }, { id: "churn", bar: "#1c5a7a", pill: "#082c40", flash: "150,230,250", tint: "rgba(20,70,110,.14)" }],
  pieces: {
    E: { role: "god", name: "Vishnu", img: "vishnu", h: 1.8, speed: .5, range: 7, aura: { r: 2.4, fear: -60, wake: true, col: "170,200,255" } },
    M: { role: "spot", name: "the churning sea", img: "shesha-coils", h: 1.3, w: 2, near(K, o, dt) { if (K.phase !== "churn") return; for (const g of K.near(o, K.lv([1.2, 1.4, 1.6]))) if (!(g.ch > K.E.time)) { g.ch = K.E.time + 6; K.scatter(g); K.E.pop(g.x, g.y, "whirl!"); } } },
    f: { role: "spot", name: "Matsya", label: K => K.flags.av || "the avatars", img: "the-four-avatars", h: 1.1, w: 2.2 },
    k: { role: "tile", tile: "kurma", kind: K => K.flags && K.flags.kur > K.E.time ? "path" : "fence", floor: K => K.flags && K.flags.kur > K.E.time ? "sand-path" : "deep-water", mark: K => K.flags.kur > K.E.time ? "Kurma" : null },
    u: { role: "tile", tile: "sunken", kind: "water-partial", floor: "shallow-water" },
    v: { role: "tile", tile: "stride", kind: K => K.flags && K.flags.vam > K.E.time ? "path" : "fence", floor: "sand-path", tint: "rgba(90,60,140,.4)", mark: K => K.flags.vam > K.E.time ? null : "Vamana's wall" },
    z: { role: "tile", tile: "blockade", kind: "fence", floor: "sand-path", img: "asura-blockade" },
    d: { role: "item", name: "the discus", face: "conch", h: .9, pop: "whirrr!", say: "The Sudarshana discus breaks any asura blockade you walk up to.", got(K) { K.flags.disc = 1; } },
    w: { role: "item", name: "Garuda", img: "garuda", h: 1.3, w: 1.6, pop: "up!", say: "Garuda carries you over everything for 8 seconds. Your goats have to walk.", got(K) { K.flyover(8); } }
  },
  eats: ["kurma", "stride", "blockade"],
  art: { conch: "conch" },
  shut: K => K.phase === "churn",
  chip: K => K.phase === "churn" ? "The pen is shut while the ocean churns" : "The pen is open",
  lock: { shut: "The pen stays shut until the ocean is calm.", open: "The sea lies flat. The pen is open!" },
  step(K, dt) { const E = K.E, h = K.hero, c = K.flags.cut ||= {}, i = E.idx(h.x, h.y); if (K.phase === "churn") { const a = E.time * .8; K.wind = { x: Math.cos(a) * K.lv([.6, .75, .9]), y: Math.sin(a) * K.lv([.6, .75, .9]), secs: 1 }; } else K.wind = null;
    for (const j of [i, i + 1, i - 1, i + E.W, i - E.W]) if (E.grid[j] === "blockade") { c[j] = (c[j] || 0) + dt; if (c[j] > (K.flags.disc ? .1 : 2.4)) { E.grid[j] = "floor"; K.fields = {}; E.popBig(j % E.W + .5, ((j / E.W) | 0) + .5, K.flags.disc ? "SLICE" : "shove"); E.puff(j % E.W + .5, ((j / E.W) | 0) + .5); } }
    K.flags.con = (K.flags.con == null ? 30 : K.flags.con) - dt; if (K.flags.con <= 0) { K.flags.con = 30; conch(K); }
    for (const g of K.goats) if (g.fish && g.st === "taken") { const b = K.gate(), q = { x: b.x + 1.4, y: b.y }; g.fish.x = g.x; if (K.fly(g, q, 4, dt)) { g.fish = null; g.st = "idle"; g.fear = 0; g.grace = 3; } } },
  turn(K, id, first) { if (id === "churn") { if (!first) K.say("The ocean churns. Stay beside a wall and wait for the calm."); return; } if (first) return; conch(K); const n = K.flags.n = (K.flags.n || 0) + 1, a = AV[(n - 1) % 4], E = K.E; K.flags.av = a; E.popBig(K.hero.x, K.hero.y - .6, a.toUpperCase());
    if (a === "Matsya") { K.say("Matsya the fish: the low lanes flood, and he carries stranded goats toward the pen."); K.flood({ rise: 3, hold: 8, fall: 3, keep: (x, y) => y <= 3, full(K) { for (const g of K.goats) if (K.out(g) && g.st !== "fainted" && E.tileAt(g.x, g.y) === "isle") { K.drop(g); g.st = "taken"; g.fish = { x: g.x }; E.pop(g.x, g.y, "wheee"); } }, ebb() {} }); }
    if (a === "Kurma") { K.flags.kur = E.time + 12; K.fields = {}; K.say("Kurma the tortoise is a bridge for 12 seconds."); }
    if (a === "Varaha") { K.retile(t => t === "sunken", "floor"); K.say("Varaha the boar lifts the sunken land, for good."); }
    if (a === "Vamana") { K.flags.vam = E.time + 12; K.say("Vamana takes three strides and opens the long lanes for 12 seconds."); const x = Math.floor(K.hero.x); K.lane(2, x - 9, x - 1, 12); K.lane(4, x + 1, x + 9, 12); } },
  drawables(K) { const o = [], { T } = K.E, im = K.E.art("art/the-four-avatars.png"); for (const g of K.goats) if (g.fish && im) o.push({ y: g.y - .01, d: () => K.E.drawFeet(im, g.x * T, (g.y + .7) * T, T * .6, false) }); if (K.flags.fly > K.E.time) { const w = K.E.art("art/garuda.png"); if (w) o.push({ y: K.hero.y - .01, d: () => K.E.drawFeet(w, K.hero.x * T, (K.hero.y + .5) * T, T * 1.2, K.hero.face < 0) }); } return o; },
  under(K) { if (K.phase !== "churn") return; const { ctx, T, time } = K.E, h = K.hero; ctx.save(); ctx.strokeStyle = "rgba(220,245,255,.5)"; ctx.lineWidth = T * .07; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(h.x * T, h.y * T, T * (2 + k * 1.6), time * .8 + k, time * .8 + k + 3.6); ctx.stroke(); } ctx.restore(); },
  stop: { at: "M", range: 6, through: true }, food: {},
  maze: { place: {} },
  lines: { foe: "Round and round and round.", far: "I was a boat for a minute." },
  end: "Everyone is home, and the ocean is asleep.",
  text: { goal: "Get your goats home while the ocean is calm. The pen shuts whenever it churns.", rule: "Each calm brings Vishnu in a new form. Matsya floods the low lanes and carries stranded goats toward the pen. Kurma is a bridge. Varaha lifts sunken land. Vamana opens long lanes. When the ocean churns, everyone is pushed in a slow spiral." },
  rules: [["S", "Every so often Vishnu takes a form, in turn: Matsya, Kurma, Varaha and Vamana."], ["S", "His conch calls every 30 seconds and calms every goat on the map."], ["S", "While the ocean churns the map stirs in a slow spiral, and the pen stays shut."], ["S", "Garuda carries the shepherd once, for 8 seconds. The discus breaks asura blockades."], "The forms arrive with each calm half, not every 20 seconds, so they follow the two halves in the Figma file. Without the discus you can still shove a blockade down in two and a half seconds."]
});
function conch(K) { K.E.popBig(K.hero.x, K.hero.y - .8, "oooom"); for (const g of K.goats) K.calm(g, 100); }
