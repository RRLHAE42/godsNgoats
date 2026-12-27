// The TV reminder, on every packaged level page, in jsdom (no real browser): node tip.cjs <play folder>
const { JSDOM } = require("jsdom"), fs = require("fs"), path = require("path"), PLAY = process.argv[2];
const app = fs.readFileSync(PLAY + "/app/app.js", "utf8"), wait = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, bad = 0; const t = (n, c) => { c ? ok++ : (bad++, console.log("FAIL", n)); };
async function open(level, o) {
  const html = fs.readFileSync(`${PLAY}/${level}/index.html`, "utf8").replace(/<script[^>]*><\/script>/g, "").replace(/<link[^>]*>/g, "");
  const d = new JSDOM(html.replace("</head>", `<script src="../app/app.js"></script></head>`), { url: `https://game.test/play/${level}/`, runScripts: "outside-only", pretendToBeVisual: true }), w = d.window;
  Object.defineProperty(w.navigator, "userAgent", { value: o.ua || "Mozilla/5.0 (iPhone; CPU iPhone OS 27_3 like Mac OS X)" }); Object.defineProperty(w.navigator, "standalone", { value: true });
  Object.defineProperty(w, "screen", { value: { width: 393, height: 852 } });
  const timers = []; w.setTimeout = (f, ms) => { const e = { f, ms, on: true }; timers.push(e); return timers.length; }; w.clearTimeout = i => { if (timers[i - 1]) timers[i - 1].on = false; };
  const run = ms => { for (const e of timers.slice()) if (e.on && e.ms === ms) { e.on = false; e.f(); } };
  const size = (a, b) => { w.innerWidth = a; w.innerHeight = b; }; size(...o.size); w.matchMedia = () => ({ matches: false, addEventListener() {} });
  if (o.closed) w.sessionStorage.setItem("gngTvTip", "closed");
  Object.defineProperty(w.document, "currentScript", { value: { src: "https://game.test/play/app/app.js" } });
  const loading = w.document.readyState === "loading"; w.eval(app);
  if (loading) await new Promise(r => w.document.addEventListener("DOMContentLoaded", r)); else w.document.dispatchEvent(new w.Event("DOMContentLoaded"));
  const cls = async (...c) => { w.document.body.className = ["phone", ...c].join(" "); await wait(0); }, turn = async (a, b, ...c) => { size(a, b); await cls(...c); w.dispatchEvent(new w.Event("resize")); run(1200); };
  const tip = () => w.document.querySelector(".tvtip"), seen = () => !!tip() && !tip().hidden;
  return { w, cls, turn, run, tip, seen };
}
(async () => {
  const levels = fs.readdirSync(PLAY).filter(d => fs.existsSync(`${PLAY}/${d}/levels.js`));
  for (const l of levels) {
    let g = await open(l, { size: [393, 793] }); await g.cls("paged");
    t(l + " card upright: shown", g.seen() && /rotation lock/.test(g.tip().textContent)); t(l + " one box, inside the page", g.w.document.querySelectorAll(".wrap>.tvtip").length === 1);
    await g.turn(852, 393, "paged"); t(l + " turned: gone", !g.seen());
    await g.turn(852, 393); t(l + " sideways play: none", !g.seen());
    g = await open(l, { size: [393, 793] }); await g.cls("paged"); await g.cls("rot"); t(l + " locked play: shown", g.seen() && g.tip().querySelector("a").hidden);
    await g.cls("rot", "navopen"); t(l + " menu open: hidden", !g.seen()); await g.cls("rot"); g.run(12000); t(l + " 12 s: gone", !g.seen()); await g.cls("rot"); t(l + " stays gone", !g.seen());
    g = await open(l, { size: [393, 793] }); await g.cls("paged"); g.tip().querySelector("button").click(); t(l + " close", !g.seen()); await g.cls("rot"); t(l + " closed stays", !g.seen()); t(l + " remembered", g.w.sessionStorage.getItem("gngTvTip") === "closed");
  }
  let g = await open("athena", { size: [393, 793], closed: true }); await g.cls("paged"); t("closed before", !g.seen());
  g = await open("athena", { size: [393, 793], ua: "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)" }); await g.cls("paged"); t("not on an iPad", !g.seen());
  g = await open("athena", { size: [393, 793], ua: "Mozilla/5.0 (Macintosh)" }); t("not on a computer", !g.seen());
  g = await open("athena", { size: [852, 334] }); await g.turn(852, 334, "paged"); t("missing strip: says so", g.seen() && /empty strip/.test(g.tip().textContent));
  await g.turn(393, 793, "paged"); t("strip words stay while upright", /empty strip/.test(g.tip().textContent) && g.seen()); await g.turn(852, 393, "paged"); t("strip gone: closes", !g.seen());
  console.log("checked", ok + bad, "bad", bad); process.exit(bad ? 1 : 0);
})();
