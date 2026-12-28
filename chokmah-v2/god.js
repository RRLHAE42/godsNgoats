// CHOKMAH, version 2 (Hermetic pack): Uranus, the second sphere. Maps, goat, food, clock and lines: the Hermetic pack's Figma file.
// Rules from its lo-fi spec (AI assumptions): one step and you slide; the wheel moves the stopping stones; twelve signs; falling stars.
window.GOD = PACK.god({
  id: "chokmah", figma: "Hermetic/Uranus", name: "Chokmah", pack: "Hermetic", realm: "Chokmah, the zodiac road of Uranus", next: { href: "../binah-v2/", name: "Binah" },
  figmaNote: "RULE: each star wheel holds three to six signs, twelve in all.",
  land: { path: "night-path", slow: "mud", hedge: "night" }, page: "#2c3a6a", floorKind: () => "ice",
  halves: [{ id: "rests", bar: "#34447a", pill: "#141c40", flash: "215,225,255" }, { id: "turns", bar: "#5a3a7a", pill: "#2c1a44", flash: "235,200,255" }],
  tune: { iceFriction: .55 },
  pieces: {
    E: { role: "god", name: "Uranus", img: "uranus", h: 1.8, speed: .5, range: 7, light: 2, aura: { r: 2.4, fear: -50, wake: true, col: "190,205,255" } },
    M: { role: "mob", name: "the falling stars", img: "falling-star", h: 1.1, move: "fly", when: "turns", hide: true, shoo: false, brain(K, o, dt) { K.fly(o, { x: K.hero.x + Math.sin(K.E.time) * 4, y: 1.5 }, 4, dt); o.s = (o.s == null ? 1 : o.s) - dt; if (o.s <= 0) { o.s = K.lv([4, 3.2, 2.5]); const st = K.all("s").filter(s => K.E.dist(s, K.hero) < 9), q = st.length && Math.random() < .5 ? st[K.rnd(st.length)] : null, c = q || K.open(K.hero, 2, 6); K.strike({ x: q ? q.x : c.x + .5, y: q ? q.y : c.y + .5, r: 1.1, wait: 1.5, does: "scare", word: "THUNK", fn(K) { if (q) slide(K, q); } }); } return true; } },
    s: { role: "spot", name: "stopping stone", img: "stopping-stone", h: .9, near(K, o) { const h = K.hero, d = K.E.dist(o, h); if (d < .7 && !o.got) { o.got = 1; h.vx *= .1; h.vy *= .1; K.E.pop(o.x, o.y, "tok"); } else if (d > 1.1) o.got = 0; } },
    w: { role: "spot", name: "star wheel", img: "star-wheel", h: 1.4, light: 2, visit: true, r: 1.2, pop: "signs!", got(K) { K.count(K.lv([6, 4, 3]) - 1); } }
  },
  lock: { n: 12, what: "signs", shut: "The pen opens when you've passed through all twelve signs.", open: "All twelve signs. The pen is open!" },
  turn(K, id, first) { if (id === "turns" && !first) { for (const s of K.all("s")) slide(K, s); if (K.seenOnce("wheel")) K.say("The wheel turns one sign, and every stopping stone moves with it."); } },
  stop: { at: "M", range: 9, through: true }, food: {}, maze: { place: {} },
  lines: { foe: "Wheeeee. Thunk.", far: "I have passed the same star four times." },
  end: "Everyone is home. Some of them are still sliding.",
  text: { goal: "Reach every star wheel and pass through all twelve signs. Then the pen opens.", rule: "The sky is slippery: take a step and you keep sliding. Stopping stones catch you. When the wheel turns, the stones move and falling stars knock them loose. Keep goats out of the red circles." },
  rules: [["S", "Take a step and you slide until something stops you. Your goats slide too."], ["S", "Each turn of the wheel moves the stopping stones. Falling stars knock a stone out of place."], ["S", "Pass through all twelve signs."], "The Figma maps have two to four star wheels, so each wheel holds three to six signs, twelve in all. You can still steer a little while you slide."]
});
function slide(K, s) { const q = K.open(s, 1, 3); K.E.puff(s.x, s.y); s.x = q.x + .5; s.y = q.y + .5; }
