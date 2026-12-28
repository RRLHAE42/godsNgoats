// ISIS, version 2 (Egyptian pack). From the lo-fi spec and the first build (AI assumptions): follow her kite to the hidden nest;
// her wings give courage and wake the fainted; once a level she brings a lost goat back; Set's scorpions and Set's storm.
window.GOD = PACK.god({
  id: "isis", name: "Isis", pack: "Egyptian", realm: "the papyrus marshes of Chemmis", breed: "Saidi goats", next: { href: "../set-v2/", name: "Set" },
  land: { path: "sand-path", slow: "marsh-water", slowKind: "water-stagnant", hedge: "marsh" }, page: "#2f5236",
  halves: [{ id: "still", label: "Still water", secs: [24, 21, 18], bar: "#2f5a3a", pill: "#16331d", flash: "190,240,190" }, { id: "gale", label: "Set's storm", secs: [6, 7, 8], bar: "#6a3a1a", pill: "#3a1c08", flash: "230,150,90", tint: "rgba(150,80,30,.12)" }],
  walls: { columns: ["papyrus-walls"] },
  pieces: {
    E: { role: "god", name: "Isis", img: { idle: "isis", act: "wings" }, h: 1.6, speed: .5, range: 6, aura: { r: [3, 2.8, 2.6], fear: -60, wake: true, col: "120,210,240" } },
    K: { role: "mob", name: "her kite", kind: true, img: "kite-bird", h: 1, w: 1.5, move: "fly", shoo: false, brain: kite },
    N: { role: "spot", name: "the nest", img: "wings", h: .9, w: 1.3, visit: true, r: .8, pop: "the nest!", when: (K, o) => K.flags.nest || K.E.dist(o, K.hero) < 2.2, hide: true },
    s: { role: "mob", name: "scorpions", img: "scorpions", h: .75, w: 1.6, move: "hunt", speed: [.9, 1, 1.1], sight: [2.4, 2.8, 3.4], range: 6, ring: .85, does: "eat", cool: [10, 8, 7], eat: "was stung by Set's scorpions" }
  },
  lock: { what: "nest found", shut: "The pen opens when you find the hidden nest. Follow the kite!", open: "You found the nest. The pen is open!" },
  stop: { at: "s", range: 3.8 }, food: { name: "lotus root", color: "#f0a8c0" },
  turn(K, id, first) { if (id === "gale" && !first) { const d = Math.random() < .5 ? -1 : 1; K.wind = { x: d * K.lv([.7, .9, 1.1]), y: 0, secs: K.lv([5, 6, 7]) }; } },
  step(K) { const g = !K.flags.healed && K.goats.find(g => g.st === "dead"); if (g) { K.flags.healed = 1; const e = K.one("E"); K.after(1.2, K => { K.back(g, Math.floor(e.x) + .5, Math.floor(e.y) + .5); e.act = 2; K.E.popBig(e.x, e.y, "breathe"); K.say("Isis spread her wings, and your lost goat is alive again. She does it once."); }); } },
  todo: K => K.locked() ? [K.flags.nest ? K.one("N") : K.one("K")] : null,
  maze: { seed: 107, style: "grove", names: ["The reed path", "The kite's marsh", "The hidden nest"], w: [46, 64, 82], x: [6, 9, 12], mud: [2, 3, 3], place: { E: { at: [.3, .45] }, K: { at: [.17, .24] }, N: { at: [.72, .95], dead: true }, s: { n: [1, 2, 3], at: [.35, .95] } } },
  lines: { breed: "Saidi goats.|They'll follow anything with wings.", hello: "I'm hiding something precious.|My bird knows where.", foe: "Click. Click.", rule: "Scorpions sting goats inside their ring. Walk right up to one and it backs off.", turn: "Set's storm. Hold on!", again: "He tires quickly.", open: "The nest! The pen is open!", shut: "Follow the kite to the nest first.", far: "That bird went this way." },
  end: "Everyone is home, under her wings.",
  text: { goal: "Follow Isis's kite through the reeds to the hidden nest. Finding it opens the pen.", rule: "Goats near Isis lose their fear, and once a level she brings a lost goat back. Set's scorpions sting, and his storm pushes everyone." },
  rules: [["S", "Her kite flies ahead and waits for you, all the way to a hidden nest. Finding it opens the pen."], ["S", "Goats near Isis are calm and fainted ones get up. Once a level, the first goat you lose comes back at her side."], "Set's storm blows for 5 to 7 seconds, about every 20."]
});
function kite(K, o, dt) { const E = K.E, n = K.one("N"); if (!n || n.used) return false; if (E.dist(o, n) < 1.2) { K.flags.nest = 1; o.mv = false; return true; }
  if (!o.hop && E.dist(o, K.hero) < 1.9) { const f = K.field(n); let i = E.idx(o.x, o.y); for (let k = 0; k < 6; k++) { let b = i; for (const j of [i + 1, i - 1, i + E.W, i - E.W]) if (f[j] < f[b]) b = j; i = b; } o.hop = { x: i % E.W + .5, y: ((i / E.W) | 0) + .5 }; E.pop(o.x, o.y, "kree!"); }
  if (o.hop && K.fly(o, o.hop, 4.6, dt)) o.hop = null; return true; }
