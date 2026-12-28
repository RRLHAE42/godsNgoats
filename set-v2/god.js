// SET, version 2 (Egyptian pack). From the lo-fi spec and the first build (AI assumptions): sandstorms hide the map, shut the pen
// and move the dunes; goats more than a couple of steps behind get lost in it; stand still and they huddle to you.
window.GOD = PACK.god({
  id: "set", name: "Set", pack: "Egyptian", realm: "the red desert", breed: "Sinai goats", next: { href: "../baal-v2/", name: "Baal" },
  land: { path: "sand-path", slow: "quicksand", slowKind: "quicksand", hedge: "dry" }, page: "#7a3a1a",
  halves: [{ id: "clear", label: "Clear sky", secs: [21, 19, 17], bar: "#7a4414", pill: "#442206", flash: "255,200,110" }, { id: "storm", label: "Sandstorm", secs: [9, 10, 11], bar: "#8a4a1e", pill: "#4e2408", flash: "230,150,80" }],
  walls: { columns: ["dune-tiles", "../terrain/art/kit/boulder.png"] },
  pieces: { E: { role: "god", name: "Set", img: "set", h: 1.7, speed: [.7, .8, .9], range: 9, aura: { r: [2, 2.3, 2.6], fear: [24, 30, 36], col: "200,60,30" } } },
  init(K) { K.flags.dunes = 0; }, shut: K => K.phase === "storm", lock: { what: "", shut: "The pen is buried until the storm passes.", open: "" }, chip: K => K.phase === "storm" ? "Pen shut: sandstorm" : null,
  turn(K, id, first) { if (first) return; if (id === "storm") { K.dark({ r: [3, 2.6, 2.3], a: .82, tint: "150,88,36" }); K.wind = { x: (Math.random() < .5 ? -1 : 1) * K.lv([.6, .8, 1]), secs: 8 }; K.say("Sandstorm! Stand still and your goats huddle up."); K.after(2.5, K => K.reshape(K.lv([6, 10, 14]))); } else { K.dark(null); K.wind = null; } },
  step(K, dt) { if (K.phase !== "storm") return; const E = K.E, still = Math.hypot(E.hero.vx, E.hero.vy) < .45; K.flags.still = still ? (K.flags.still || 0) + dt : 0;
    if (K.flags.still > .7) for (const g of K.near(E.hero, 4)) { K.calm(g, 40 * dt); if (g.st !== "follow" && Math.random() < dt * 2) { K.join(g); E.pop(g.x, g.y, "huddle"); } }
    if (!still) for (const g of K.flock.slice()) if (E.dist(g, E.hero) > K.lv([2.9, 2.5, 2.2]) && Math.random() < dt * .9) { K.scatter(g); E.pop(g.x, g.y, "where'd you go?"); } },
  over(K, v) { if (K.phase !== "storm") return; const { ctx, T } = K.E; ctx.save(); ctx.strokeStyle = "rgba(255,214,150,.4)"; ctx.lineWidth = T / 20; for (let k = 0; k < 26; k++) { const x = v.vx + ((k * .618 + K.E.time * (.7 + k % 3 * .3)) % 1) * v.vw, y = v.vy + ((k * .37 + k * .11) % 1) * v.vh; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + T * .7, y - T * .05); ctx.stroke(); } ctx.restore(); },
  stop: { at: "E", range: 4 }, food: { name: "dates", color: "#8a4a22" },
  maze: { seed: 109, style: "lanes", names: ["The red sand", "The walking dunes", "The storm country"], w: [46, 64, 84], x: [8, 11, 15], mud: [2, 3, 4], place: { E: { at: [.45, .7] } } },
  lines: { breed: "Sinai goats.|Good on sand. Bad at directions.", hello: "You like that path?|Watch.", foe: "I move the sand. I move the rules.", rule: "Goats near Set panic. In his storm the dunes move and the pen is shut.", turn: "Where was everything, again?", again: "Hm. I liked it better before.", shut: "Wait for the storm to pass.", far: "Didn't we just walk past that dune?" },
  end: "Everyone is home. There's sand everywhere.",
  text: { goal: "Bring your goats home between storms. The pen is shut while a storm blows.", rule: "Set's sandstorm hides the map and moves the dunes. Goats lagging behind get lost in it. Stand still and every goat nearby huddles to you." },
  rules: [["S", "Every half minute or so a sandstorm hides the map and moves the dunes. The pen is shut until it passes."], ["S", "In a storm, goats that trail behind get lost; stand still for a moment and the goats near you huddle up and calm down."], "Goats close to Set get frightened."]
});
