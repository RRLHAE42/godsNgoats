// ============================================================
//  DURGA's own rule for the placeholder engine: the nine nights.
//  AI assumption (spec): "Each of the nine nights changes the light and the weapon... Survive the nine nights and pen
//  the goats on the tenth day, Vijayadashami." L.nights: count nights of `night` seconds, each followed by `dawn`
//  seconds. Night: dark with a light radius around the shepherd (goats outside it gain `fear` a second). At the start of
//  each night: the next weapon (GOD.gifts) helps, and Mahishasura takes the next form (GOD.forms). After the last night,
//  the tenth day: light, and the pen opens. PLACEHOLDER: her lion is a labeled token beside her.
// ============================================================
window.GOD_HOOK = {
  init(PH) { PH.flags.nt = 0; PH.flags.night = 0; PH.flags.day = false; PH.flags.dark = false; },
  step(dt, PH) {
    const N = PH.L.nights, f = PH.flags; if (f.day) return;
    f.nt += dt;
    const cyc = N.night + N.dawn, k = Math.floor(f.nt / cyc), inNight = f.nt - k * cyc < N.night;
    if (k >= N.count) { f.day = true; PH.setDark(false); PH.see("day"); PH.popBig(PH.hero.x, PH.hero.y, "Vijayadashami!"); return; }
    if (inNight && f.night !== k + 1) { f.night = k + 1; this.nightStart(PH, f.night); }
    if (inNight !== f.dark) { f.dark = inNight; PH.setDark(inNight, N.light, N.fear); if (!inNight) { PH.say(`Dawn after night ${f.night}.`); PH.see("dawn"); } }
  },
  nightStart(PH, n) {
    const gift = GOD.gifts[(n - 1) % GOD.gifts.length], form = GOD.forms[(n - 1) % GOD.forms.length], N = PH.L.nights;
    PH.see("night"); PH.see("gift:" + gift);
    const m = PH.mobs.find(m => m.kind === "mahisha");
    if (m) { Object.assign(m.K, form); PH.pop(m.x, m.y, form.label.split(": ")[1] + "!"); PH.see("form"); }
    let msg = `Night ${n} of ${N.count}. `;
    if (gift === "trident") {   // opens the three marked rocks nearest the shepherd, for good
      const h = PH.hero, list = (PH.groupTiles.trident || []).filter(i => PH.grid[i] === "wall").sort((a, b) => PH.dist(PH.ctr(a), h) - PH.dist(PH.ctr(b), h)).slice(0, 3);
      for (const i of list) { PH.setOpen(i, true); const p = PH.ctr(i); PH.pop(p.x, p.y, "trident!"); }
      msg += list.length ? "Her trident splits the rocks near you." : "Her trident is raised.";
    }
    if (gift === "conch") { for (const g of PH.goats) if (PH.live(g)) { g.fear = 0; if (g.st === "fainted") g.st = "idle"; } msg += "Her conch sounds and your goats calm down."; }
    if (gift === "bow") { if (m) m.pinT = N.pin; msg += "Her bow pins Mahishasura in place."; }
    if (m) msg += ` Mahishasura becomes a ${form.label.split(": ")[1]}.`;
    PH.say(msg);
  },
  penLock(PH) { return PH.flags.day ? "" : "Keep your goats safe through the nine nights. The pen opens on the tenth day, Vijayadashami (AI assumption)."; },
  goal(PH) { const f = PH.flags; return f.day ? "Vijayadashami: pen open" : f.dark ? `Night ${f.night} of ${PH.L.nights.count}` : f.night ? `Dawn after night ${f.night}` : "Before the first night"; },
  draw(ctx, T, PH) { const g = PH.god; if (g) PH.token(g.x * T + T * .55, g.y * T + T * .15, T * .22, "#e0a030", "circle", "lion"); }
};
