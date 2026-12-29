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
    Object.defineProperty(window, side, { configurable: true, get: () => d.get.call(window) / (tv ? big : 1) + (tv && side === "innerHeight" ? 70 : 0), set: d.set });   // every level keeps 70 dots free under the maze on a computer; on a TV it fills the picture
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
#gngPause{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(12,26,10,.6);color:#fbf6e6;font:400 72px/1.1 Marcellus,Georgia,serif}
#gngPause[hidden]{display:none}`;
  document.addEventListener("DOMContentLoaded", () => document.head.append(css));

  const $ = id => document.getElementById(id), G = () => window.GAME || {};
  const cardUp = () => { const o = $("overlay"); return !!o && !o.hidden; };
  const cardButtons = () => cardUp() ? [...document.querySelectorAll("#overlay button,#overlay a.next:not(.gng-out)")].filter(b => !b.disabled && b.getClientRects().length) : [];
  const mode = () => cardUp() ? "card" : paused ? "paused" : G().state === "open" ? "open" : G().pauseCard || ending() ? "note" : G().state === "play" ? "play" : "wait";
  const ending = () => !!(v2() && v2().ending);      // the scene at the pen when a round is over; "Keep going" ends it
  const skippable = () => !!(v2() && v2().skipIntro && v2().intro);      // an intro that only a button called Skip intro may end
  const text = id => { const e = $(id); return e && !e.hidden ? e.textContent.trim() : ""; };

  // ---------- the stick ----------
  let finger = false;
  const far = (type, x, y) => {
    const cv = $("game"); if (!cv) return;
    const e = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 90210, pointerType: "touch", isPrimary: true, clientX: -4000 + x * 70, clientY: -4000 + y * 70 });
    const keep = cv.setPointerCapture; cv.setPointerCapture = () => {};   // there is no real finger to hold on to
    try { cv.dispatchEvent(e); } finally { if (Object.prototype.hasOwnProperty.call(cv, "setPointerCapture")) delete cv.setPointerCapture; if (cv.setPointerCapture !== keep) cv.setPointerCapture = keep; }
  };
  function stick(x, y) {
    const on = (x || y) && mode() === "play" && !window.levelPaused;
    if (!on) x = y = 0;
    const raw = window.GNG_RAW;      // Goat Tilt: walking is held under the speed at which a bumped wall scares goats; Run is its full speed
    if (raw) { const k = Math.hypot(x, y) > .96 ? 1 : .3; raw.stick(x * k, y * k); finger = !!on; return; }
    const g = v2(); if (g) { if (on) g.setStick(x, y); else g.releaseStick(); finger = !!on; return; }
    if (on && !finger) { finger = true; far("pointerdown", 0, 0); }
    if (on) far("pointermove", x, y); else if (finger) { finger = false; far("pointerup", 0, 0); }
  }

  // ---------- pause ----------
  let sign = null;
  function pause(on) {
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
  const mark = () => { if (tv && at >= 0) cardButtons().forEach((b, i) => b.classList.toggle("gng-at", i === at)); };
  function report() {
    const goats = G().goats || [], n = s => goats.filter(g => g.st === s).length;
    const m = { mode: mode(), title: text("ovTitle"), text: text("ovText"), pick: text("pickLabel"),
      buttons: cardButtons().map(b => ({ label: b.textContent.trim(), on: b.classList.contains("on") })),
      saved: n("saved"), total: goats.length, follow: n("follow"), faint: n("fainted"), lost: n("dead"), season: String(G().season || ""), intro: skippable(), ending: ending(), finish: !!(v2() && v2().canFinish) };
    root.classList.toggle("gng-card", m.mode === "card"); mark();
    if (m.mode !== "card") { m.title = m.text = m.pick = ""; }
    if (m.mode !== "play" && finger) stick(0, 0);
    const s = JSON.stringify(m); if (s !== last) { last = s; send(m); }
  }
  setInterval(report, 100);

  window.GNG_APP = {
    stick, pause, // in play it is also the god's own trick: Heracles comes when called, Gaia's hill rises, Hecate's monster is shouted off, and a tap does the others'
    next() { const g = v2(), on = mode() === "play"; if (!g) key("Enter"); else if (on && g.stamp) g.stamp(); else { g.tap(); if (on && g.call) g.call(); if (on && g.shout) g.shout(); } report(); }, restart() { pause(false); key("r"); report(); },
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
      tv = !!on; sharp = dots || 0; big = times || 1; root.style.setProperty("--big", tv ? big : 1); root.classList.toggle("gng-tv", tv); loud(); if (v2()) v2().showStick(!tv); root.classList.toggle("gng-v2", !!v2()); root.classList.toggle("gng-raw", !!window.GNG_RAW); window.dispatchEvent(new Event("gng-moved"));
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
    peek() { const g = G(), c = $("game"); return { mode: mode(), tv, hero: g.hero && [g.hero.x, g.hero.y], canvas: c && [c.width, c.height, c.clientWidth, c.clientHeight], page: [innerWidth, innerHeight, devicePixelRatio], cls: document.body.className, secure: isSecureContext, clock: g.clock }; }
  };
  document.addEventListener("DOMContentLoaded", () => { const a = $("nextGod"); if (a) a.classList.add("gng-out"); send({ ready: true }); });
})();
