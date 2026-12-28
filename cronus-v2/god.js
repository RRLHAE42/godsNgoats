// CRONUS, version 2 (Hermetic pack), the path of the World. Maps, goat, food, clock and lines: the Hermetic pack's Figma file. Rules
// from its lo-fi spec (AI assumptions): he swallows goats whole; feed him the stone and up they come; the sickle; time bites. The Figma
// file has Time take seconds off the clock; the shared engine has no way to do that yet, so a bite makes you stand still instead.
window.GOD = PACK.god({
  id: "cronus", figma: "Hermetic/Cronus", name: "Cronus", pack: "Hermetic", realm: "the clock road", next: { href: "../gods/", name: "all the gods" },
  figmaNote: "RULE: Time does not take seconds off the clock (the shared level code can't do that yet). A bite holds the shepherd still for a second and a half instead.",
  land: { path: "ash-path", slow: "mud", hedge: "forest" }, page: "#3a3a44",
  halves: [{ id: "tick", bar: "#4a4a58", pill: "#20202a", flash: "225,225,240" }, { id: "sickle", bar: "#6a5a14", pill: "#383004", flash: "250,240,160" }],
  art: { sickle: "sickle" },
  pieces: {
    E: { role: "god", name: "Cronus", img: "cronus", h: 2, speed: [.7, .85, 1], range: 9, pop: "HURP", brain(K, o, dt) { const E = K.E, l = o.belly ||= []; o.rest = Math.max(0, (o.rest || 0) - dt); for (const g of l) { g.x = o.x; g.y = o.y; } if (o.rest > 0 || l.length >= K.lv([2, 3, 4]) || K.flags.done) return false; for (const g of K.near(o, K.lv([.9, 1.1, 1.3]))) if (g.grace <= 0) { K.drop(g); g.st = "taken"; l.push(g); o.rest = K.lv([9, 7, 5]); E.popBig(o.x, o.y, "GULP"); if (K.seenOnce("gulp")) K.say("He swallowed one whole. It's fine in there. Feed him the stone to get it back."); break; } return false; }, gave(K, o) { const b = K.gate(), l = o.belly || []; K.flags.done = 1; K.E.shake = .4; K.E.popBig(o.x, o.y - .6, "BLEEEARGH"); l.forEach((g, i) => { g.st = "idle"; g.fear = 0; g.grace = 3; const q = K.E.nearestOpen({ x: b.x + 1.4 + (i % 2), y: b.y - .5 + (i >> 1) }); g.x = q.x; g.y = q.y; K.E.puff(q.x, q.y); }); o.belly = []; K.say(l.length ? "One big cough, and everyone he swallowed lands by the pen." : "He swallows the stone and goes a funny color. He won't eat goats now."); } },
    M: { role: "mob", name: "Time itself", img: "standing-clock", h: 1.5, move: "stroll", speed: .9, range: 9, ring: "figma", shoo: false, brain(K, o, dt) { const E = K.E, h = K.hero; o.rest = Math.max(0, o.rest); const d = E.dist(o, h); if (o.rest <= 0 && d < K.lv([1.1, 1.2, 1.3]) && !K.goats.some(g => K.out(g) && E.dist(g, o) < d)) { o.rest = K.lv([12, 10, 8]); o.act = .8; K.stun(1.4); E.popBig(h.x, h.y - .6, "TOCK"); if (K.seenOnce("bite")) K.say("Time took a bite. Keep a goat closer to him than you are."); } return false; } },
    s: { role: "item", name: "the stone", img: "the-stone", carry: true, to: "E", need: true, h: .9, pop: "heavy", say: "Feed the stone to Cronus. Everything he has eaten comes back up by the pen." },
    k: { role: "spot", name: "the sickle", img: "sickle", h: 1.4 }
  },
  lock: { what: "stone swallowed", shut: "The pen opens when Cronus has swallowed the stone.", open: "One big cough. The pen is open!" },
  turn(K, id, first) { if (id !== "sickle" || first) return; const y = K.hero.y > 3.5 ? 4 : 2, x = Math.floor(K.hero.x); K.flags.cut = { y, x0: x - 8, x1: x + 8, t: 0 }; K.lane(y, x - 8, x + 8, 0); K.E.shake = .2; if (K.seenOnce("cut")) K.say("The sickle swings once and cuts a straight new lane. It stays open."); },
  step(K, dt) { const c = K.flags.cut; if (c && (c.t += dt) > .8) K.flags.cut = null; },
  drawables(K) { const c = K.flags.cut; if (!c) return []; return [{ y: 98, d() { const { ctx, T } = K.E, im = K.E.art("art/sickle.png"), u = c.t / .8; ctx.save(); ctx.translate((c.x0 + u * (c.x1 - c.x0)) * T, (c.y + .5) * T); ctx.rotate(u * 9); if (im) ctx.drawImage(im, -T, -T, T * 2, T * 2 * im.height / im.width); ctx.restore(); } }]; },
  stop: { at: "M", range: 5, through: true }, food: {}, maze: { place: {} },
  lines: { foe: "Tock.", rule: "Time takes bites out of you.|Keep a goat closer to him than you are.", far: "I've been eaten by better." },
  end: "Everyone is home, a bit damp.",
  text: { goal: "Carry the stone to Cronus. When he swallows it, every goat he has eaten comes back up beside the pen, and the pen opens.", rule: "Cronus swallows goats whole, and they're fine in there, so you can let him. Time bites: if you're closer to the clock than any goat, you freeze for a moment. The sickle cuts a straight new lane that stays open." },
  rules: [["S", "He swallows goats whole. Feed him the stone and everything he has eaten comes back up at once."], ["S", "His sickle swings and cuts a straight new lane through the hedges."], ["S", "Time takes bites, unless there is a goat closer."], "In the Figma file Time takes seconds off the clock. The shared level code can't do that yet, so a bite holds you still for a second and a half instead."]
});
