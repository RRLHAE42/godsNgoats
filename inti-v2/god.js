// INTI, version 2 (Andean pack). Maps, llama, food, clock and lines: the Andean pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): shadows stretch and cold comes at sunset; tie the sun at the Intihuatana stone. Kelly's llamas are Pachamama's.
const shade = (K, x) => K.phase === "sunset" && !K.flags.tied && (Math.floor(x / 4) + (K.flags.k || 0)) % 2 === 0;
window.GOD = PACK.god({
  id: "inti", figma: "Andean/Inti", name: "Inti", pack: "Andean", realm: "the sun road", next: { href: "../mamakilla-v2/", name: "Mama Killa" },
  land: { path: "mountain-path", slow: "mud", hedge: "dry" }, page: "#7a5416",
  halves: [{ id: "sun", bar: "#8a5a10", pill: "#4c2f04", flash: "255,225,110" }, { id: "sunset", bar: "#7a2f1e", pill: "#43140a", flash: "250,140,80", tint: "rgba(160,60,30,.12)" }],
  art: Object.fromEntries("llama llama-walk-a llama-walk-b llama-scared llama-grumpy".split(" ").map(n => [n, `pachamama/art/clean/${n}.png`])),
  goat: { name: "llamas", dir: "art", idle: ["llama"], walk: ["llama-walk-a", "llama-walk-b"], scared: ["llama-scared"], faint: ["llama-grumpy"], note: "Pachamama's llama, shared until Inti has his own" },
  pieces: {
    E: { role: "god", name: "Inti", img: "inti", h: 1.6, speed: .6, range: 7, aura: { r: 2.6, fear: -50, col: "255,215,90" } },
    M: { role: "mob", name: "the cold", img: "long-shadows", h: 1.1, w: 1.7, move: "stroll", speed: 1, range: 8, ring: "figma", does: "freeze", cool: 3, word: "brr", shoo: false, when: K => K.phase === "sunset" && !K.flags.tied, hide: true },
    i: { role: "spot", name: "Intihuatana stone", img: "intihuatana-stone", h: 1.3, w: 1.5, r: 1.1, visit: true, work: [2, 3, 3], pop: "sun tied!", got(K) { K.flags.tied = 1; } },
    s: { role: "item", name: "sun disk", img: "sun-disk", back: 16, pop: "warm!", got(K, o) { for (const g of K.near(o, 6)) K.calm(g, 100); K.flags.warm = K.E.time + 8; } }
  },
  lock: { what: "sun tied", shut: "The pen opens when the sun is tied to the stone.", open: "The sun is tied. The day stays, and the pen is open!" },
  turn(K, id) { K.flags.k = K.rnd(2); },
  mind(K, g) { if (g.st === "follow" && shade(K, g.x) && !(K.flags.warm > K.E.time)) { g.slow = !g.slow; return g.slow; } return false; },
  under(K) { if (K.phase !== "sunset" || K.flags.tied) return; const { ctx, T, W, H } = K.E; ctx.fillStyle = "rgba(30,20,60,.34)"; for (let b = 0; b * 4 < W; b++) if (shade(K, b * 4)) ctx.fillRect(b * 4 * T, 0, 4 * T, H * T); },
  stop: { at: "Mi", range: 5, through: true }, food: { color: "#f2c230" },
  maze: { place: { s: { n: [2, 2, 3], at: [.25, .95] } } },
  lines: { foe: "Brrrrr.", open: "The sun is tied. The pen is open!", shut: "Tie the sun first, or it'll be dark.", far: "It's getting late, isn't it?" },
  end: "Everyone is home, and it's still noon.",
  text: { goal: "Stand by the Intihuatana stone until the sun is tied. The day stays, and the pen opens.", rule: "At sunset long shadows cross the road. Llamas in the shade walk at half speed, and the cold freezes any in its ring. Sun disks warm them up." },
  rules: [["S", "Stand at the Intihuatana stone to tie the sun, so the day lasts."], ["S", "At sunset shadows stretch over the lanes. Llamas in the shade slow to half speed."], "Tying the sun takes 2 to 3 seconds. A sun disk keeps your llamas warm for 8."]
});
