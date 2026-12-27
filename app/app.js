// Home screen + TV layer (Dec 27), loaded in the head of every page under /play/ by tools/make-app.mjs.
// It saves the game on the phone (sw.js), keeps the screen awake while you play, tells the maze how far to keep
// the little map from the camera cut-out, and puts two links on the menu. No level file is edited for any of it.
(() => {
  const me = document.currentScript, BASE = new URL("../", me.src);          // .../play/
  const rel = location.pathname.startsWith(BASE.pathname) ? location.pathname.slice(BASE.pathname.length) : "";
  const page = rel.replace(/index\.html$/, "").replace(/\/$/, "");            // "" on the menu, "persephone" on a level
  const installed = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches;
  document.documentElement.classList.toggle("installed", installed);
  // Used by the maze's resize() through the five small edits tools/make-app.mjs makes in the packaged copy:
  // GNG_full says "a level is being played full screen", GNG_fill zooms a narrow maze just enough to reach both edges.
  // GNG_cl lets the view slide a little past the maze's edge, so the shepherd is never under the chips or the camera cut-out.
  window.GNG_INSET = 0;
  const PAD = { l: 0, r: 0, t: 0, b: 0 };
  window.GNG_cl = (v, view, world, wide) => {
    const on = window.GNG_full(), lo = view / 2 - (on ? (wide ? PAD.l : PAD.t) : 0), hi = world - view / 2 + (on ? (wide ? PAD.r : PAD.b) : 0);
    return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v));
  };
  window.GNG_full = () => { const c = document.body.classList; return c.contains("phone") && !c.contains("paged") && !c.contains("navopen"); };
  window.GNG_fill = (T, W, H, vw, vh) => window.GNG_full() ? Math.max(T, Math.ceil(vw / W), Math.ceil(vh / H)) : T;

  // ---------- saving the game on the phone ----------
  try { if ("serviceWorker" in navigator && location.protocol === "https:") {
    const sw = navigator.serviceWorker, hadOne = !!sw.controller;
    sw.register(new URL("sw.js", BASE), { scope: BASE.pathname, updateViaCache: "none" }).catch(() => {});
    // ask it to save this level's pictures too, so the level opens next time with a poor connection
    // (after the page itself has loaded, so saving never slows the start)
    addEventListener("load", () => setTimeout(() => sw.ready.then(r => { if (r.active) r.active.postMessage({ type: "save", page }); }).catch(() => {}), 1500));
    // a new upload was picked up while the menu was open: show the new menu. Never reloads a level someone is playing.
    let once = false;
    sw.addEventListener("controllerchange", () => { if (hadOne && page === "" && !once) { once = true; location.reload(); } });
  } } catch (_) { /* a viewer that allows no saving, such as a test page */ }
  // ask the phone not to clear the saved game when it runs low on space (WebKit decides; it favors home screen apps)
  if (installed && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  // ---------- keep the screen on while playing ----------
  // Steering by tilt never touches the screen, so a phone would dim and lock in the middle of a maze.
  let lock = null, want = false, asking = false;
  async function wake() {
    if (!("wakeLock" in navigator)) return;
    if (want && !lock && !asking && document.visibilityState === "visible") {
      asking = true;
      try { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } catch (_) { /* low battery, or not allowed */ }
      asking = false;
      if (!want && lock) lock.release().catch(() => {});
    } else if (!want && lock) lock.release().catch(() => {});
  }
  document.addEventListener("visibilitychange", wake);

  document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;

    // ---------- how much of the screen the chips and the camera cut-out take ----------
    if (document.getElementById("stage")) {
      const probe = document.createElement("i"), hud = document.querySelector(".hud");
      probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;padding:0 var(--gr) var(--gb) var(--gl)";
      body.append(probe);
      const update = () => {
        const playing = window.GNG_full();
        const c = getComputedStyle(probe), px = v => parseFloat(v) || 0;
        PAD.l = px(c.paddingLeft); PAD.r = px(c.paddingRight); PAD.b = px(c.paddingBottom);
        PAD.t = playing && hud ? Math.min(96, hud.offsetTop + hud.offsetHeight + 6) : 0;
        window.GNG_INSET = playing ? PAD.r : 0;
        if (want !== playing) { want = playing; wake(); }
      };
      new MutationObserver(update).observe(body, { attributes: true, attributeFilter: ["class"] });
      if (hud && window.ResizeObserver) new ResizeObserver(update).observe(hud);
      addEventListener("resize", update); update();
    }

    // ---------- the menu's two links ----------
    const sub = document.querySelector("#menu .sub");
    if (sub) {
      const row = document.createElement("div"); row.className = "ways";
      const link = (hash, text) => { const a = document.createElement("a"); a.href = "phone-tv/" + hash; a.textContent = text; row.append(a); };
      if (!installed) link("#home-screen", "Put it on your iPhone");
      link("#tv", "Play on a TV");
      sub.after(row);
    }
  });
})();
