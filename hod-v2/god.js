// HOD, version 2 (Hermetic pack): Hermes, the eighth sphere. Maps, goat, food, clock and lines: the Hermetic pack's Figma file. Rules
// from its lo-fi spec (AI assumptions): signs come true, and some of them lie; twin snakes swap signs; Hermes rubs a liar out.
const WORDS = ["NAP", "JUMP", "CALM", "RUN", "NAP", "CALM", "JUMP", "RUN"], ACT = { NAP: (K, g) => { const mine = g.st === "follow"; K.hold(g, 2, "zzz", (K, g) => { if (mine && K.E.dist(g, K.hero) < 4) K.join(g); }); }, JUMP: (K, g) => { K.E.pop(g.x, g.y, "boing!"); g.fear = Math.min(80, g.fear + 8); }, CALM: (K, g) => { K.calm(g, 100); K.E.pop(g.x, g.y, "ahh"); }, RUN: (K, g) => K.scatter(g) };
window.GOD = PACK.god({
  id: "hod", figma: "Hermetic/Hermes", name: "Hod", pack: "Hermetic", realm: "Hod, the library of Hermes", next: { href: "../yesod-v2/", name: "Yesod" },
  land: { path: "vineyard-path", slow: "mud", hedge: "dry" }, page: "#a0500c",
  halves: [{ id: "up", bar: "#b06014", pill: "#643304", flash: "255,220,160" }, { id: "swap", bar: "#4a3a8a", pill: "#241a4c", flash: "210,200,255" }],
  pieces: {
    E: { role: "god", name: "Hermes", img: "hermes", h: 1.7, speed: 1.1, range: 9, aura: { r: 2.2, fear: -50, wake: true, col: "255,220,150" } },
    M: { role: "mob", name: "the twin snakes", img: "twin-snakes", h: 1.1, w: 1.5, move: "stroll", speed: 1.2, range: 9, when: "swap", hide: true, ring: "figma", does: "scare", cool: 4, word: "ssswap", shoo: false },
    s: { role: "spot", name: "sign", label: (K, o) => o.used ? (o.lie ? "(rubbed out)" : o.w + " ✓") : o.w || "", img: "signs", h: 1.1, alpha: (K, o) => o.used && o.lie ? .4 : 1, near(K, o, dt) { if (!(o.used && o.lie)) for (const g of K.near(o, 1.2)) if (!(g.rd > K.E.time)) { g.rd = K.E.time + 8; ACT[o.lie ? (o.w === "RUN" ? "CALM" : "RUN") : o.w](K, g); } if (o.used) return; if (K.E.dist(o, K.hero) < 1) { o.rdg = (o.rdg || 0) + dt; if (o.rdg > .9) { o.used = 1; if (o.lie) { K.E.popBig(o.x, o.y, "LIAR!"); K.count(1); if (K.seenOnce("liar")) K.say("You caught a liar. Hermes laughs and rubs it out."); } else K.E.pop(o.x, o.y, "true"); } } } }
  },
  lock: { n: [1, 2, 3], what: "liars found", shut: "The pen opens when you've found the lying signs. Stand at a sign to read it properly.", open: "Truth! The pen is open!" },
  init(K) { const l = K.all("s"); l.forEach((o, i) => { o.w = WORDS[i % 8]; }); const m = l.slice().sort(() => Math.random() - .5); for (let i = 0; i < K.lv([1, 2, 3]); i++) if (m[i]) m[i].lie = 1; },
  todo(K) { const l = K.all("s").filter(o => !o.used); return K.locked() && l.length ? l : null; },
  turn(K, id, first) { if (id !== "swap" || first) return; const l = K.all("s").filter(o => !o.used && K.E.dist(o, K.hero) > 3); if (l.length > 1) { const a = l[0], b = l[l.length - 1], w = a.w; a.w = b.w; b.w = w; } if (K.seenOnce("swap")) K.say("The snakes swapped two signs while you weren't looking."); },
  stop: { at: "M", range: 8, through: true }, food: {}, maze: { place: {} },
  lines: { foe: "We didn't touch anything.", far: "The sign said faint. So." },
  end: "Everyone is home. That's the truth.",
  text: { goal: "Stand at the signs and read them. Find the ones that lie, and the pen opens.", rule: "Signs come true: walk goats past NAP and they nap, past CALM and they settle. A liar does something else, so watch what the goats do. On the clock the twin snakes swap two signs you haven't read yet." },
  rules: [["S", "Goats do exactly what the signs say."], ["S", "Some signs are lies. Find them and Hermes rubs them out."], ["S", "Twin snakes swap two signs when nobody is looking."], "One liar on easy, two on medium, three on hard. Which signs lie changes every time you play."]
});
