// TLALOC, version 2 (Mesoamerican pack). Maps, goat, food, clock and lines: the Mesoamerican pack's Figma file. Rules from its lo-fi
// spec (AI assumptions): four jars of weather, good rain, frost, blight and drought; pen your goats in the good rain.
const bad = K => K.phase === "jar" && !K.flags.good;
const JARS = { frost: "Frost! Goats caught in it slow right down.", blight: "Blight! Hungry goats get nervous.", drought: "Drought! Thirsty goats keep stopping." };
window.GOD = PACK.god({
  id: "tlaloc", figma: "Mesoamerican/Tlaloc", name: "Tlaloc", pack: "Mesoamerican", realm: "the rain god's hillside", next: { href: "../tezcatlipoca-v2/", name: "Tezcatlipoca" },
  land: { path: K => bad(K) ? { frost: "snow-path", blight: "ash-path", drought: "dry-riverbed" }[K.flags.jar] : "grass-path", slow: "mud", hedge: "meadow" }, page: "#1f4a5a",
  halves: [{ id: "rain", bar: "#1f5a6a", pill: "#0c3038", flash: "140,220,250" }, { id: "jar", bar: "#6a4a1c", pill: "#3a2606", flash: "240,190,110" }],
  walls: { columns: ["blight", "../terrain/art/kit/boulder.png"] },
  pieces: {
    E: { role: "god", name: "Tlaloc", img: "tlaloc", h: 1.6, speed: .5, range: 7, aura: { r: 2.2, fear: -40, col: "120,200,250" } },
    M: { role: "mob", name: "the frost", img: "frost", h: 1.1, w: 1.8, move: "stroll", speed: 1.1, range: 9, ring: "figma", does: "freeze", cool: 2.5, word: "brr", shoo: false, when: K => bad(K) && K.flags.jar === "frost", hide: true },
    j: { role: "spot", name: "good rain jar", img: "four-jars", h: 1.1, w: 1.6, r: 1, enter(K, o) { if (!bad(K)) return; K.flags.good = 1; K.fields = {}; K.E.popBig(o.x, o.y, "CRACK!"); K.E.shake = .2; K.say("Good rain again! The pen is open while it lasts."); } }
  },
  shut: bad, lock: { what: "", shut: "The pen only opens in the good rain. Break a jar!", open: "" }, chip: K => bad(K) ? `Pen shut: ${K.flags.jar}` : "Good rain, pen open",
  todo: K => bad(K) ? K.all("j") : null,
  turn(K, id, first) { K.flags.good = 0; if (id !== "jar" || first) return; const l = Object.keys(JARS).filter(j => j !== K.flags.jar); K.flags.jar = l[K.rnd(l.length)]; K.say(JARS[K.flags.jar]); },
  step(K, dt) { if (!bad(K)) { for (const g of K.flock) K.calm(g, 6 * dt); return; } if (K.flags.jar === "blight") for (const g of K.goats) if (K.free(g)) g.fear = Math.min(88, g.fear + [16, 19, 22][K.L.n] * dt); if (K.flags.jar === "drought") { K.flags.t = (K.flags.t || 2) - dt; if (K.flags.t <= 0) { K.flags.t = K.lv([3, 2.4, 1.9]); const f = K.flock, g = f[K.rnd(f.length)]; if (g) K.hold(g, 1.5, "thirsty", (K, g) => { if (K.E.dist(g, K.hero) < 4.5) K.join(g); }); } } },
  over(K, v) { if (bad(K)) return; const { ctx, T } = K.E; ctx.save(); ctx.strokeStyle = "rgba(210,235,255,.5)"; ctx.lineWidth = Math.max(1, T / 34); for (let k = 0; k < 40; k++) { const x = v.vx + ((k * .618) % 1) * v.vw, y = v.vy + ((k * .37 + K.E.time * 1.3) % 1) * v.vh; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - T * .06, y + T * .3); ctx.stroke(); } ctx.restore(); },
  stop: { at: "jM", range: 3.2, through: true }, food: { color: "#8a3a2a" },
  maze: { place: {} },
  voice: { foe: { bg: "#dceef6", line: "#1c4a66" } },
  lines: { foe: "Which jar was the nice one?", rule: "The pen is only open in good rain. In bad weather, break a jar to bring the rain back.", shut: "Not in this weather. Break a jar!", far: "Is it going to rain?" },
  end: "Everyone is home, and wet, and pleased about it.",
  text: { goal: "Bring your goats home in the good rain. The pen is shut in bad weather.", rule: "On the clock Tlaloc breaks a bad jar: frost freezes goats, blight makes them nervous, drought makes them stop. Walk up to a jar to break it and bring the good rain back." },
  rules: [["S", "Four jars bring four weathers: good rain, frost, blight and drought."], ["S", "Pen the goats in good rain. Read which jar is breaking."], "Breaking any jar you find ends the bad weather early. The one stop comes at the first jar or the first frost, whichever you meet first."]
});
