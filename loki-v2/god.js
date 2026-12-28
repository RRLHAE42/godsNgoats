// LOKI, version 2 (Norse pack). Maps, goat, food, clock and lines: the Norse pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): he's the fake goat that leads others off; he swaps tiles; catch him in a net; he turned into a salmon to get away.
const shown = K => K.flags.seen > K.E.time || (K.carry && K.one("M") && K.E.dist(K.one("M"), K.hero) < 3.5);
window.GOD = PACK.god({
  id: "loki", figma: "Norse/Loki", name: "Loki", pack: "Norse", realm: "Loki's crooked meadow", next: { href: "../freyja-v2/", name: "Freyja" },
  land: { path: "grass-path", slow: "mud", hedge: "meadow" }, page: "#3a4a1c",
  halves: [{ id: "fair", bar: "#4a5a1c", pill: "#283408", flash: "230,250,140" }, { id: "tricks", bar: "#6a2a14", pill: "#3a1204", flash: "250,150,80", tint: "rgba(140,50,10,.08)" }],
  art: { "fake-goat": "fake-goat" },
  pieces: {
    E: { role: "god", name: "Loki", img: "loki", h: 1.6, speed: .9, range: 9, when: K => !K.flags.got, aura: { r: 1.8, fear: 20, col: "240,120,40" } },
    M: { role: "mob", name: "a goat?", label: K => shown(K) ? "Loki!" : "", face: "fake-goat", img: { idle: K => shown(K) ? "fake-goat" : "../terrain/art/pack/goat-stand.png", walk: K => shown(K) ? "fake-goat" : ["../terrain/art/pack/goat-walk-1.png", "../terrain/art/pack/goat-walk-2.png"] }, h: .85, w: 1.3, move: "stroll", speed: [1.2, 1.4, 1.6], range: 9, shoo: false, pop: "GOT HIM!", lure: { r: [2.2, 2.6, 3], secs: [4, 5, 6], every: [9, 7, 6], first: 3, word: "meh heh" },
      brain(K, o, dt) { if (K.phase !== "tricks") { o.lw = 1.5; o.ln = 0; } if (K.carry && K.E.dist(o, K.hero) < 4 && K.phase === "tricks") { const f = K.field(K.hero), E = K.E, h = E.idx(o.x, o.y); let b = h; for (const n of [h + 1, h - 1, h + E.W, h - E.W]) if (f[n] < 1e8 && f[n] > f[b]) b = n; const x = b % E.W + .5, y = ((b / E.W) | 0) + .5; K.go(o, { x, y }, 1.9, dt); o.home = null; o.tx = Math.floor(o.x); o.ty = Math.floor(o.y); return true; } return false; },
      gave(K, o) { K.flags.got = 1; K.gone(o); K.E.shake = .3; K.E.puff(o.x, o.y, 10, 1.4); } },
    n: { role: "item", name: "net", img: "net", carry: true, to: "M", h: .9, pop: "net", say: "Now find the goat that isn't one." },
    s: { role: "item", name: "salmon", img: "salmon", h: .7, w: 1.1, back: 15, pop: "blub", say: "That salmon smells of tricks. For a while you can tell which goat is Loki.", got(K) { K.flags.seen = K.E.time + 14; } },
    f: { role: "spot", name: "fire", img: "fire", h: 1.1, light: 2, aura: { r: [1.2, 1.4, 1.5], fear: [40, 50, 60], col: "250,110,30" } }
  },
  lock: { what: "Loki caught", n: 1, shut: "The pen stays shut until Loki is caught. Fetch the net!", open: "Loki is in the net. The pen is open!" },
  step(K) { if (K.flags.got && K.locked()) K.count(1); },
  todo: K => K.locked() ? (K.carry ? K.all("M") : K.all("n").filter(o => o.on)) : null,
  turn(K, id, first) { if (id === "tricks" && !first && !K.flags.got) { const m = K.reshape(K.lv([3, 5, 7]), { x: K.hero.x, y: 3.5, r: 10 }); if (m.length) K.E.pop(K.hero.x, K.hero.y - .4, "swap!"); } },
  stop: { at: "M", range: 4 }, food: {},
  maze: { place: {} },
  lines: { foe: "Baa. Baa? I am a goat.", far: "Hang on. Who's THAT goat?" },
  end: "Everyone is home. One of them has a very pointy smile.",
  text: { goal: "Pick up the net, find the goat that's really Loki, and catch him. That opens the pen.", rule: "One goat is Loki, and he looks just like yours. In his tricks he leads your goats the wrong way and swaps hedges around. Catch the salmon and you can tell which goat he is. Keep goats away from his fires." },
  rules: [["S", "He disguises himself as a goat and leads others away. He never faints."], ["S", "Catch Loki in a net and pen the real goats."], ["S", "He swaps tiles: a few hedges change places when his tricks begin. Nobody is ever cut off."], "He looks like any other goat until you carry the net near him or catch the salmon. In his tricks he runs from the net, a little slower than you."]
});
