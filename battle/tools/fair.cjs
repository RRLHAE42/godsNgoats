// Plays many rounds in Node with two simple computer players: node battle/tools/fair.cjs [god] [rounds]   (CPU=easy, medium or hard: the second one is the computer player people meet)
const fs = require("fs"), vm = require("vm"), path = require("path"), dir = path.join(__dirname, "..");
const god = process.argv[2] || "persephone", N = +process.argv[3] || 200;
for (const f of ["rules.js", "bots.js", god + "/god.js"]) vm.runInThisContext(fs.readFileSync(path.join(dir, f), "utf8"), f);
if (process.env.SET) vm.runInThisContext(process.env.SET);   // try a change: SET="BATTLE.TUNE.herd = 2"
const m = GOD.monster, map = GOD.map.map(r => r + [...r].reverse().join(""));
if (new Set(map.map(r => r.length)).size > 1) throw Error("uneven map");
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
for (const roles of [["shepherd", m], [m, "shepherd"], ["shepherd", "shepherd"], [m, m]].filter((_, i) => !process.env.ONLY || process.env.ONLY.includes(i))) {
  let w = [0, 0, 0], sum = [0, 0], last = 0, secs = 0, bad = 0, ev = {}, zero = 0;
  for (let n = 1; n <= N; n++) {
    const B = BATTLE.make(GOD, roles, n * 7), P = [BOTS.bot(0, 1, rng(n * 31 + 5)), process.env.CPU ? BOTS.cpu(1, process.env.CPU, rng(n * 97 + 3)) : BOTS.bot(1, 1, rng(n * 97 + 3))]; let k = 0;
    for (; B.state !== "over" && k < 60 * 200; k++) { B.step(1 / 60, P.map(f => { const o = f(B); if (!process.env.KEYS) return o; const x = (o.x > .35) - (o.x < -.35), y = (o.y > .35) - (o.y < -.35), d = Math.hypot(x, y) || 1; return { x: x / d, y: y / d, act: o.act }; })); for (const e of B.events) ev[e.k + (e.what ? ":" + e.what : "")] = (ev[e.k + (e.what ? ":" + e.what : "")] || 0) + 1; B.events.length = 0;
      for (const o of [...B.players, ...B.goats]) if (!(o.x > 0 && o.y > 0 && o.x < B.W && o.y < B.H) || Number.isNaN(o.x)) { bad++; break; }
      if (k % 30 === 0) for (const g of B.goats) if (!["eaten", "in"].includes(g.st) && B.at(g.x, g.y) === "wall") bad++; }
    if (B.state !== "over") bad += 1000; w[B.winner < 0 ? 2 : B.winner]++; sum[0] += B.score[0]; sum[1] += B.score[1]; last += B.last; secs += k / 60; if (!B.score[0] || !B.score[1]) zero++;
  }
  console.log(roles.join(" v ").padEnd(24), "wins", w.join("/"), " average", sum.map(s => (s / N).toFixed(1)).join(" to "), ` tie-breaks ${last}  shut-outs ${zero}  seconds ${(secs / N).toFixed(0)}  faults ${bad}`);
  if (process.env.V) console.log("   ", Object.entries(ev).map(([a, b]) => a + " " + (b / N).toFixed(1)).join(", "));
}
