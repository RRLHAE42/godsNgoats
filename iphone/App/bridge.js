// Runs inside the game's page, before the page's own scripts. It is the only thing between the phone and the maze.
//   phone -> maze:  GNG_APP.stick(x, y)  -1..1 each way, length 1 = run      GNG_APP.press(i)  a button on the maze's card
//                   GNG_APP.next()       skip the opening, close a pause     GNG_APP.pause(on) GNG_APP.restart()
//                   GNG_APP.tv(on, sharp) the maze is on a TV, and how many screen dots a page dot covers there
//                   GNG_APP.point(i)     which of the card's buttons the controller is on (gold, with a ring)
//   maze -> phone:  one small message whenever something changed (see report())
// No level file is edited for this. If a level has its own way in (window.GNG.setStick), that is used; otherwise
// the stick is fed in as a finger dragging far outside the picture, so no stick is drawn on the TV.
(() => {
  if (window.GNG_APP) return;
  const root = document.documentElement, inApp = !!(window.webkit && webkit.messageHandlers && webkit.messageHandlers.goats),
    send = m => { try { if (inApp) webkit.messageHandlers.goats.postMessage(m); else if (window.GNG_HOST) window.GNG_HOST(m); } catch (_) { /* alone in a tab */ } };
  let tv = false, sharp = 0, big = 1, paused = false, at = -1;
  const battle = () => !!window.BATTLE_GOD, B = () => window.GAME || {};      // battle mode's page: two players, no card, its own buttons
  const v2 = () => window.GNG && typeof window.GNG.setStick === "function" ? window.GNG : null;   // Persephone version 2 has its own way in (levels.js)
  root.classList.add("gng-app");
  try { localStorage.removeItem("gngSteer"); } catch (_) { /* nothing kept */ }   // thumb only here: tilt can't work in this page, so it isn't offered

  // On a TV the page is not a phone's page: no upright card, no turned maze.
  const realMatch = window.matchMedia.bind(window);
  window.matchMedia = q => {
    const m = realMatch(q);
    if (!/pointer:\s*coarse/.test(q)) return m;
    return { get matches() { return !tv && m.matches; }, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false };
  };
  const ownRatio = window.devicePixelRatio || 1;
  Object.defineProperty(window, "devicePixelRatio", { configurable: true, get: () => tv && sharp ? sharp : ownRatio });
  // big: how many times larger than its own layout the page is drawn on the TV (pair/ scales it; the app zooms the web view instead)
  for (const side of ["innerWidth", "innerHeight"]) {
    const d = Object.getOwnPropertyDescriptor(window, side); if (!d || !d.get) continue;
    Object.defineProperty(window, side, { configurable: true, get: () => d.get.call(window) / (tv ? big : 1) + (tv && side === "innerHeight" && !battle() ? 70 : 0), set: d.set });   // every level keeps 70 dots free under the maze on a computer; on a TV it fills the picture
  }
  document.addEventListener("DOMContentLoaded", () => {   // the maze fills the TV the way it fills a phone (app/app.js)
    const was = window.GNG_full || (() => false);
    window.GNG_full = () => (tv && !cardUp()) || was();
  });
  // speech and other sounds play even with the phone's ring switch on silent, while it is on the TV
  const loud = () => { try { if (navigator.audioSession) navigator.audioSession.type = tv ? "playback" : "auto"; } catch (_) { /* older iOS */ } };

  const css = document.createElement("style");
  css.textContent = `
.gng-app .card .next.gng-out,.gng-app .tvmode,.gng-app #nav .steer,.gng-app .tvtip,.gng-app #nav .grid,.gng-app #nav a.main,.gng-app #nav h2{display:none!important}
.gng-tv,.gng-tv body{overflow:hidden!important;background:#1d3b18}
.gng-tv .wrap{position:fixed;top:0;left:0;width:calc(100vw / var(--big,1));height:calc(100vh / var(--big,1));transform:scale(var(--big,1));transform-origin:0 0;max-width:none;margin:0;padding:0;overflow:hidden}
.gng-tv #navOpen,.gng-tv.gng-v2 .hud,.gng-tv.gng-v2 #msg,.gng-tv header,.gng-tv .note,.gng-tv details,.gng-tv .card .small{display:none!important}
.gng-tv #stage{position:absolute;top:0;left:-8px;width:calc(100% + 16px);height:100%;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;align-items:center;background:#1d3b18}
.gng-tv canvas{border-radius:0}
.gng-tv .hud{position:absolute;z-index:2;top:22px;left:32px;right:30%;margin:0;pointer-events:none}
.gng-tv .chip{font-size:20px;padding:4px 16px;opacity:.95}
.gng-tv #msg{position:absolute;z-index:2;left:50%;bottom:24px;transform:translateX(-50%);width:max-content;max-width:70%;margin:0;min-height:0;padding:8px 22px;border-radius:20px;background:rgba(11,8,5,.78);color:#fbf6e6;font-size:22px;line-height:1.35;text-align:center}
.gng-tv #msg:empty{display:none}
.gng-tv #overlay{border-radius:0;padding:24px}
.gng-tv #overlay .card{max-width:820px;gap:28px;padding:26px 32px}
.gng-tv .card img.who{width:220px}
.gng-tv .card .brandmark,.gng-tv .card .icons{display:none}
.gng-tv .card h2{font-size:36px}.gng-tv .card p{font-size:18px;line-height:1.4}.gng-tv .card button,.gng-tv .card a.next{background:#fff!important}.gng-tv .card button.gng-at,.gng-tv .card a.next.gng-at{background:#f2c230!important;outline:6px solid #e8335f;outline-offset:3px}
.gng-tv:not(.gng-v2):not(.gng-raw) #stage{top:56px;height:calc(100% - 56px)}
.gng-tv:not(.gng-v2):not(.gng-raw) .hud{top:8px;right:0}
.gng-raw.gng-tv,.gng-raw.gng-tv body{background:#0a1c31}
.gng-raw.gng-tv .meander{display:none}
.gng-raw.gng-tv #stage{left:0;width:100%;background:#0a1c31;justify-content:flex-end}
.gng-raw.gng-tv .hud{top:36px;left:20px;right:auto;width:200px;flex-direction:column;gap:14px}
.gng-raw.gng-tv .chip{align-self:flex-start;font-size:19px}
.gng-raw.gng-tv #msg{left:20px;bottom:36px;transform:none;width:200px;max-width:200px;padding:12px 14px;font-size:20px;text-align:left}
.gng-raw.gng-tv .card button.gng-at{color:#1d1b18}
.gng-tv.gng-card .hud,.gng-tv.gng-card #msg{display:none}
.gng-battle #pause,.gng-battle.gng-held #sheet,.gng-btv #setup details,.gng-btv #thumbs{display:none!important}
.gng-battle .qr img{width:min(100%,190px);aspect-ratio:1;border:3px solid #0b0805;border-radius:8px;background:#fff;image-rendering:pixelated}.gng-battle .qr .url{font-weight:700}
.gng-btv,.gng-btv body{overflow:hidden}.gng-btv #setup{position:absolute;top:0;left:0;width:100vw;max-width:none;margin:0;padding:12px 40px 0}.gng-btv header{margin-bottom:6px}.gng-btv header img{height:44px}.gng-btv h1{font-size:28px}
.gng-btv #setup .card{padding:8px 12px}.gng-btv .roles img{height:170px}.gng-btv body{min-height:100vh}.gng-btv #who{grid-template-columns:4fr 5fr}.gng-btv #who .c1{display:grid;grid-template-columns:1fr 250px;column-gap:14px;grid-template-rows:auto 1fr}.gng-btv #who .c1 .how{grid-column:2;grid-row:1/3;margin:0}.gng-btv:not(.gng-solo) .how>p:first-child,.gng-btv:not(.gng-solo) .how>.row,.gng-btv .c0 .how{display:none}.gng-btv.gng-solo .how>.row{flex-direction:column}.gng-btv.gng-solo .how .row button{font-size:18px}.gng-btv #foe{position:absolute;top:10px;right:40px;margin:0;display:grid;grid-template-columns:auto auto}.gng-btv #foe button{white-space:nowrap;min-height:46px;padding:8px 24px}
.gng-btv .qr{margin:0}.gng-btv .qr img{width:236px}.gng-btv .qr p{font-size:16px;line-height:1.25;margin-top:4px}
.gng-btv #match{margin:8px 0;font-size:18px}.gng-btv #setup button.gng-at,.gng-btv #sheet button.gng-at{outline:6px solid #e8335f;outline-offset:3px}
#gngPause{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(12,26,10,.6);color:#fbf6e6;font:400 72px/1.1 Marcellus,Georgia,serif}
#gngPause[hidden]{display:none}`;
  document.addEventListener("DOMContentLoaded", () => document.head.append(css));

  const $ = id => document.getElementById(id), G = () => window.GAME || {};
  const cardUp = () => { const o = $("overlay"); return !!o && !o.hidden; };
  const shown = id => { const e = $(id); return !!e && !e.hidden; };
  const battleButtons = () => (shown("setup") ? [...document.querySelectorAll("#foe button,#setup .roles button,#setup .how button,#start")] : B().state === "done" ? [...document.querySelectorAll("#sheet button")] : []).filter(b => !b.disabled);
  const cardButtons = () => battle() ? battleButtons() : cardUp() ? [...document.querySelectorAll("#overlay button,#overlay a.next:not(.gng-out)")].filter(b => !b.disabled && b.getClientRects().length) : [];
  const battleMode = () => ({ setup: "card", play: "play", paused: "paused", done: "card" })[B().state] || "wait";
  const mode = () => battle() ? battleMode() : cardUp() ? "card" : paused ? "paused" : G().state === "open" ? "open" : G().pauseCard || (G().stop && typeof G().stop === "object") || !!G().myth || ending() ? "note" : G().state === "play" ? "play" : "wait";
  const ending = () => !!(v2() && v2().ending);      // the scene at the pen when a round is over; "Keep going" ends it
  const skippable = () => !!(v2() && v2().skipIntro && v2().intro);      // an intro that only a button called Skip intro may end
  const text = id => { const e = $(id); return e && !e.hidden ? e.textContent.trim() : ""; };

  // ---------- the stick ----------
  let finger = false, act = false; const mine = { x: 0, y: 0, act: false };      // battle mode reads player 1's stick from here while the maze is on the TV
  const far = (type, x, y) => {
    const cv = $("game"); if (!cv) return;
    const e = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 90210, pointerType: "touch", isPrimary: true, clientX: -4000 + x * 70, clientY: -4000 + y * 70 });
    const keep = cv.setPointerCapture; cv.setPointerCapture = () => {};   // there is no real finger to hold on to
    try { cv.dispatchEvent(e); } finally { if (Object.prototype.hasOwnProperty.call(cv, "setPointerCapture")) delete cv.setPointerCapture; if (cv.setPointerCapture !== keep) cv.setPointerCapture = keep; }
  };
  function stick(x, y) {
    const on = (x || y) && mode() === "play" && !window.levelPaused;
    if (!on) x = y = 0;
    if (battle()) { const d = Math.hypot(x, y), k = d ? Math.min(1, d / .85) / d : 0; mine.x = x * k; mine.y = y * k; mine.act = act && mode() === "play"; return; }
    const raw = window.GNG_RAW;      // Goat Tilt: walking is held under the speed at which a bumped wall scares goats; Run is its full speed
    if (raw) { const k = Math.hypot(x, y) > .96 ? 1 : .3; raw.stick(x * k, y * k); finger = !!on; return; }
    const g = v2(); if (g) { if (on) g.setStick(x, y); else g.releaseStick(); finger = !!on; return; }
    if (on && !finger) { finger = true; far("pointerdown", 0, 0); }
    if (on) far("pointermove", x, y); else if (finger) { finger = false; far("pointerup", 0, 0); }
  }

  // ---------- pause ----------
  let sign = null;
  function pause(on) {
    if (battle()) { const s = B().state; if (on && s === "play") B().pause(); else if (!on && s === "paused") { const b = document.querySelector("#sheet button"); if (b) b.click(); } report(); return; }
    if (on === paused) return;
    stick(0, 0); paused = on; window.levelPaused = on;
    if (!sign) { sign = document.createElement("div"); sign.id = "gngPause"; sign.textContent = "Paused"; document.body.append(sign); }
    sign.hidden = !on || !tv || inApp;   // the app draws its own pause menu on the TV
    if (!on) window.dispatchEvent(new Event("levelresume"));
    report();
  }

  const key = k => { for (const t of ["keydown", "keyup"]) window.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true, cancelable: true })); };
  function relayout() { window.dispatchEvent(new Event("resize")); window.dispatchEvent(new Event("orientationchange")); }

  // ---------- what the phone is told ----------
  let last = "";
  const mark = () => { if (battle() && at >= 0) at = Math.min(at, cardButtons().length - 1); if (tv && at >= 0) cardButtons().forEach((b, i) => b.classList.toggle("gng-at", i === at)); };
  function report() {
    const goats = G().goats || [], n = s => goats.filter(g => g.st === s).length;
    const m = { mode: mode(), title: text("ovTitle"), text: text("ovText"), pick: text("pickLabel"),
      buttons: cardButtons().map(b => ({ label: b.textContent.trim(), on: b.classList.contains("on") })),
      saved: n("saved"), total: goats.length, follow: n("follow"), faint: n("fainted"), lost: n("dead"), season: String(G().season || ""), intro: skippable(), ending: ending(), finish: !!(v2() && v2().canFinish) };
    if (battle()) tellBattle(m);
    root.classList.toggle("gng-card", m.mode === "card"); mark();
    if (m.mode !== "card" && !battle()) { m.title = m.text = m.pick = ""; }
    if (m.mode !== "play" && finger) stick(0, 0);
    const s = JSON.stringify(m); if (s !== last) { last = s; send(m); }
  }
  // battle mode: the buttons with their player's name, where the controller is, and the score as this phone's player sees it
  let screen = "";
  function tellBattle(m) {
    const g = B(), bs = cardButtons(), who = b => { const c = b.closest(".card"); return c ? c.querySelector("h2").lastChild.textContent + ": " : ""; };
    m.buttons = bs.map(b => ({ label: who(b) + b.textContent.trim(), on: b.getAttribute("aria-pressed") === "true" }));
    if (m.mode === "card") { const now = g.state + (bs.some(b => b.id === "start") ? 1 : 0); if (screen !== now) { screen = now; at = bs.findIndex(b => b.classList.contains("main")); if (at < 0) at = 0; } } else screen = "";
    m.at = Math.max(0, at); const h = document.querySelector("#sheet h2"), p = document.querySelector("#sheet p"), n = g.state === "paused" && h;
    m.title = n ? h.textContent : g.state === "setup" ? "Battle mode" : ""; m.text = n && p ? p.textContent : "";
    root.classList.toggle("gng-held", inApp && g.state === "paused"); root.classList.toggle("gng-solo", !!g.solo);
    const b = g.B; if (!b || !g.roles) return;
    m.act = (g.acts || {})[g.roles[0]] || "Run"; m.saved = b.score[0]; m.season = String(b.season || "");
    m.status = b.state === "count" ? "Get ready!" : `You: ${b.score[0]}\nThem: ${b.score[1]}` + (b.players[0].role === "shepherd" ? `\nCarrots: ${b.players[0].bag}` : "");
  }
  // the next button in a direction, by where the buttons are on the picture
  function step(x, y) {
    const bs = cardButtons(), mid = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; if (!bs[at]) { at = 0; return report(); }
    const [cx, cy] = mid(bs[at]); let best = 1e9, to = at;
    for (const wide of y ? [1.7, 99] : [1.7]) { if (to !== at) break;      // up and down always get somewhere: the rows aren't the same width
      bs.forEach((b, i) => { const [bx, by] = mid(b), on = (bx - cx) * x + (by - cy) * y, off = Math.abs((bx - cx) * y) + Math.abs((by - cy) * x); if (i !== at && on > 8 && off < on * wide && on + off * 2.5 < best) { best = on + off * 2.5; to = i; } }); }
    at = to; report();
  }
  setInterval(report, 100);

  window.GNG_APP = {
    stick, pause, // in play it is also the god's own trick: Heracles comes when called, Gaia's hill rises, Hecate's monster is shouted off, and a tap does the others'
    next() { if (battle()) return; const g = v2(), on = mode() === "play"; if (!g) key("Enter"); else if (on && g.stamp) g.stamp(); else { g.tap(); if (on && g.call) g.call(); if (on && g.shout) g.shout(); } report(); }, restart() { if (battle()) { B().begin(); report(); return; } pause(false); key("r"); report(); },
    get onTV() { return tv; }, step, act(on) { act = on; mine.act = on && mode() === "play"; },
    skipIntro() { if (skippable()) v2().skipIntro(); report(); }, finish() { if (v2() && v2().canFinish) v2().finish(); report(); },      // finish: every goat left is home, but fewer than you started with
    press(i) { const b = cardButtons()[i]; if (b) b.click(); report(); },
    point(i) { at = i; mark(); },
    // which gods the app has: the card's "Next" link is offered only if it leads to one of them (or to the list)
    gods(ids) { const a = $("nextGod"); if (a) { const to = (a.getAttribute("href") || "").replace(/\/+$/, "").split("/").pop().replace(/-v2$/, ""); if (to === "gods" || ids.includes(to)) a.classList.remove("gng-out"); } report(); },
    again() { last = ""; report(); },
    // another map, straight from a pause: the level's own Easy, Medium and Hard buttons
    maps: () => [...document.querySelectorAll("[data-level]")].map(b => b.textContent.trim()),
    map(i) { const b = document.querySelectorAll("[data-level]")[i]; if (!b) return; pause(false); b.click(); report(); },
    tv(on, dots, times) {
      tv = !!on; sharp = dots || 0; big = times || 1; root.style.setProperty("--big", tv ? big : 1); root.classList.toggle("gng-tv", tv && !battle()); root.classList.toggle("gng-btv", tv && battle()); root.classList.toggle("gng-battle", battle()); window.GNG_PADS = tv ? [mine] : null; loud(); if (v2()) v2().showStick(!tv); root.classList.toggle("gng-v2", !!v2()); root.classList.toggle("gng-raw", !!window.GNG_RAW); window.dispatchEvent(new Event("gng-moved"));
      if (sign) sign.hidden = !paused || !tv || inApp;
      if (document.readyState !== "loading") relayout();
      setTimeout(relayout, 250);
    },
    // the two older games are steered by leaning the phone: the app reads the lean and hands it over as the event they listen for
    tiltOn() {
      window.DeviceOrientationEvent = class extends Event { constructor(b, g) { super("deviceorientation"); this.beta = b; this.gamma = g; this.alpha = 0; } };
      for (const [o, k] of [[window.ScreenOrientation && ScreenOrientation.prototype, "angle"], [window, "orientation"]]) try { if (o) Object.defineProperty(o, k, { configurable: true, get: () => 0 }); } catch (_) { /* stays */ }      // the app's reading already follows the screen
    },
    tilt(b, g) { if (!tv) window.dispatchEvent(new DeviceOrientationEvent(b, g)); }, level() { window.dispatchEvent(new Event("gng-moved")); },
    peek() { const g = G(), c = $("game"); return { mode: mode(), tv, hero: battle() ? g.B && [g.B.players[0].x, g.B.players[0].y] : g.hero && [g.hero.x, g.hero.y], setup: battle() && $("setup") ? [Math.round($("setup").getBoundingClientRect().left), Math.round($("setup").getBoundingClientRect().width), document.documentElement.clientWidth, scrollX] : null, friend: battle() && g.B ? [g.B.players[1].x, g.B.players[1].y] : null, canvas: c && [c.width, c.height, c.clientWidth, c.clientHeight], page: [innerWidth, innerHeight, devicePixelRatio], cls: document.body.className, secure: isSecureContext, clock: g.clock }; }
  };
  document.addEventListener("DOMContentLoaded", () => { const a = $("nextGod"); if (a) a.classList.add("gng-out"); send({ ready: true }); });
})();
