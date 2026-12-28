// Two screens, one page. A computer shows the maze; a phone that opens the same page is the joystick. Either also works alone.
// The screens talk through the page's room (claude.use("room")): each keeps one small "how things are now" note that the other reads.
//   phone: { role:"stick", x, y, b, do:{n,k,i}, p }   x,y = the stick, b = a beat while a thumb is down, do = the last button, p = a time stamp to echo
//   maze:  { role:"map", m, e, maps }                 m = what the maze waits for (bridge.js report()), e = the last p it saw, maps = the map names
//   a phone playing by itself: { role:"solo" }
// Every note is the whole state, never a change, so a lost one does no harm. A silent phone stops the shepherd.
// Test 2 (Dec 27): test 1 reloaded the page to change roles, remembered the role, and sent a lone phone round between two waiting screens.
// Now nothing reloads, no role is remembered, every waiting screen says what it waits for, and each has a way to just play.
// AI assumptions: all the words, sizes and timings here.
{
  const $ = id => document.getElementById(id), now = () => performance.now(), root = document.documentElement;
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const touch = matchMedia("(any-pointer: coarse)").matches, phoneSize = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
  const num = v => typeof v === "number" && isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0;
  const born = now(), me = {};
  let screenNow = "", room = null, link = "connecting", problem = "", peers = [], maze = null;

  // ---------- a short log of what the link did, kept with the page (db), so a problem can be read afterwards. No names, nothing typed. ----------
  const log = { screen: "", size: `${innerWidth}x${innerHeight}`, touch, inApp: /Claude/i.test(navigator.userAgent), iphone: /iPhone/.test(navigator.userAgent), started: new Date().toISOString(), delay: 0, events: [] };
  let logDoc = null, logDirty = false;
  const note = t => { log.events.push(`${((now() - born) / 1000).toFixed(1)} ${t}`); if (log.events.length > 80) log.events.splice(20, 1); logDirty = true; };
  setInterval(() => { if (logDoc && logDirty) { logDirty = false; logDoc.set({ ...log, events: log.events.slice() }).catch(() => {}); } }, 4000);
  addEventListener("error", e => note("page error: " + String(e.message).slice(0, 120)));

  const failWith = (e, what) => {
    const code = String(e && e.code || e && e.message || e || "unknown").slice(0, 60); note(`${what}: ${code}`);
    if (/not_granted|revoked|capability|not_permitted|transform/.test(code)) { link = "failed"; problem = code; } else problem = `${what}: ${code}`;
    draw();
  };
  const publish = patch => { Object.assign(me, patch); if (room) room.presence(patch).then(() => { if (link === "ok" && problem) { problem = ""; draw(); } }, e => failWith(e, "sending")); };
  const waited = () => Math.round((now() - born) / 1000);
  const linkSays = who => link === "failed" ? "" : link === "connecting" ? (waited() > 12 ? `Still connecting to the live link, ${waited()} seconds so far` : "Connecting to the live link")
    : link === "lost" ? "The live link dropped. It's reconnecting by itself" : who;
  const trouble = box => {
    if (link === "failed") box.append(el("p", `The live link isn't available here (${problem || "no reason given"}). Open the page signed in to the same Claude account on both screens.`, "bad"));
    else if (problem) box.append(el("p", `The live link reported a problem: ${problem}`, "bad"));
  };

  // ================= the maze on this screen (big screen, or a phone by itself) =================
  let mapReady = false, stickNow = [0, 0], lastWord = 0, lostAt = 0, drops = 0, keysOnly = false, hadPhone = false, phone = null;
  const did = new Map(), app = () => window.GNG_APP;
  const fit = () => { if (!mapReady) return; const k = Math.max(1, document.documentElement.clientWidth / 1280); app().tv(screenNow === "map", (devicePixelRatio1) * k, k); };
  const devicePixelRatio1 = window.devicePixelRatio || 1;
  const startMaze = () => {                                    // the level's scripts run once, on the screen that shows it
    if (mapReady) { fit(); return; }
    mapReady = true; window.GNG_HOST = d => { if (!d || d.ready) return; const was = maze && maze.mode; maze = d; if (was !== d.mode) note("maze " + d.mode); if (screenNow === "map") publish({ m: d }); draw(); };
    fit();
    const files = [...document.querySelectorAll("script[data-level-script]")].map(s => s.dataset.levelScript); let left = files.length;
    for (const f of files) { const s = el("script"); s.src = f; s.async = false; s.onload = () => { if (!--left) { note("maze loaded"); fit(); publish({ maps: app().maps() }); } }; s.onerror = () => note("didn't load " + f); document.body.append(s); }
  };
  addEventListener("resize", e => { if (e.isTrusted && screenNow === "map") fit(); });   // fit() sends the level a resize of its own
  const steer = (x, y) => { if (x !== stickNow[0] || y !== stickNow[1]) { stickNow = [x, y]; if (mapReady) app().stick(x, y); } };
  const pressed = d => {
    note("phone pressed " + String(d.k).slice(0, 10)); const a = app();
    if (d.k === "press") a.press(d.i | 0); else if (d.k === "next") a.next(); else if (d.k === "pause") a.pause(true); else if (d.k === "go") a.pause(false);
    else if (d.k === "restart") a.restart(); else if (d.k === "map") a.map(d.i | 0);
  };
  const say = t => { $("cornerNote").textContent = t; wakeCorner(); };
  const readPhones = () => {
    const phones = peers.filter(p => p.presence.role === "stick");
    for (const p of phones) { const d = p.presence.do; if (!d || typeof d.n !== "number") continue;       // each button once, from any phone
      if (!did.has(p.peer)) { did.set(p.peer, d.n); continue; } if (d.n > did.get(p.peer)) { did.set(p.peer, d.n); if (mapReady) pressed(d); } }
    const best = phones.slice().sort((a, b) => b.updatedAt - a.updatedAt)[0] || null;                     // the phone last touched steers
    if (best && best !== phone) { lastWord = now(); steer(num(best.presence.x), num(best.presence.y)); if (typeof best.presence.p === "number" && best.presence.p !== me.e) publish({ e: best.presence.p }); }
    if (best && !hadPhone) { hadPhone = true; note("phone here"); say("Phone connected"); }
    if (best) lostAt = 0; else if (hadPhone && !lostAt && link === "ok") { lostAt = now(); steer(0, 0); note("phone left"); }
    phone = best;
  };

  // ================= the phone =================
  const R = 88, RUN = 1.18, TRAIL = 1.45, STILL = .14, pad = $("pad");
  let mid = { x: 0, y: 0 }, thumb = null, running = false, beat = 0, nDo = 0, mapPeer = null, m = null, delay = [], ping = 0, out = [0, 0];
  const put = (e, x, y) => { e.style.transform = `translate(${x}px,${y}px)`; };
  const rest = () => { const b = pad.getBoundingClientRect(); mid = { x: b.width / 2, y: b.height / 2 + 20 }; put($("ring"), mid.x, mid.y); put($("knob"), mid.x, mid.y); };
  const look = () => { $("stick").classList.toggle("held", thumb !== null); $("stick").classList.toggle("run", running); };
  const send = (x, y) => { x = Math.round(x * 100) / 100; y = Math.round(y * 100) / 100; if (x !== out[0] || y !== out[1]) { out = [x, y]; publish({ x, y, b: ++beat }); } };
  const slide = (px, py) => {
    let dx = px - mid.x, dy = py - mid.y, d = Math.hypot(dx, dy); const most = R * TRAIL;
    if (d > most) { mid.x += dx * (1 - most / d); mid.y += dy * (1 - most / d); dx = px - mid.x; dy = py - mid.y; d = most; }   // the stick follows the thumb
    const push = d / R; running = push >= (running ? 1.05 : RUN);
    const k = d ? Math.min(1, R * RUN / d) : 0;
    put($("ring"), mid.x, mid.y); put($("knob"), mid.x + dx * k, mid.y + dy * k); look();
    const size = push <= STILL ? 0 : running ? 1 : .35 + .5 * Math.min(1, (push - STILL) / (1 - STILL));   // still, then a slow to a full walk at the ring; past it, a run
    send(d ? dx / d * size : 0, d ? dy / d * size : 0);
  };
  const at = e => { const b = pad.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const letGo = () => { thumb = null; running = false; send(0, 0); rest(); look(); };
  pad.addEventListener("pointerdown", e => { if (thumb !== null) return; e.preventDefault(); thumb = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (_) { /* older browsers */ } const [x, y] = at(e); mid = { x, y }; slide(x, y); stayAwake(); });
  pad.addEventListener("pointermove", e => { if (thumb === e.pointerId) slide(...at(e)); });
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(t, e => { if (thumb === e.pointerId) letGo(); });
  document.addEventListener("touchmove", e => { if (screenNow === "stick" && !e.target.closest("#sheet")) e.preventDefault(); }, { passive: false });   // no page scrolling or pull to refresh
  document.addEventListener("visibilitychange", () => { note(document.hidden ? "page hidden" : "page back"); if (thumb !== null) letGo(); });
  const act = (k, i) => { note("pressed " + k); publish({ do: { n: nDo = Math.max(nDo + 1, Date.now()), k, i: i | 0 }, x: 0, y: 0 }); };
  $("ppause").onclick = () => act("pause"); $("tapper").onclick = () => act("next");
  let awake = null; const stayAwake = () => { if (awake || !navigator.wakeLock) return; awake = navigator.wakeLock.request("screen").then(l => l.addEventListener("release", () => { awake = null; })).catch(() => {}); };
  const readMaze = () => {
    const next = peers.filter(p => p.presence.role === "map").sort((a, b) => b.updatedAt - a.updatedAt)[0] || null;
    if (!next !== !mapPeer) note(next ? "maze found" : "maze gone");
    if (next !== mapPeer) { mapPeer = next; m = next && next.presence.m && typeof next.presence.m === "object" ? next.presence.m : null;
      if (next && ping && next.presence.e === ping) { delay.push(now() - ping); if (delay.length > 9) delay.shift(); ping = 0; const s = delay.slice().sort((a, b) => a - b); log.delay = Math.round(s[s.length >> 1] / 2); logDirty = true; } }
  };
  const lag = () => delay.length < 3 ? "" : `Joystick delay: about ${Math.round(log.delay / 10) * 10} ms`;

  // ================= which screen this is, and what it says =================
  const go = s => {
    if (s === screenNow) return; note("screen: " + s); if (screenNow === "stick" && thumb !== null) letGo();
    screenNow = log.screen = s; root.dataset.screen = s; keysOnly = false;
    $("stick").hidden = s !== "stick"; $("corner").hidden = s !== "map"; hadPhone = false; phone = null; mapPeer = null; m = null; lostAt = 0;
    if (s === "stick") { if (mapReady) app().pause(true); publish({ role: "stick", x: 0, y: 0, b: ++beat, do: { n: nDo, k: "", i: 0 }, m: null, e: null, maps: null }); rest(); }
    else { publish({ role: s === "map" ? "map" : "solo", x: null, y: null, b: null, do: null, p: null, m: maze, ...(mapReady ? { maps: app().maps() } : {}) }); startMaze(); if (maze && maze.mode === "paused") app().pause(false); }
    onPeers(peers); draw();
  };
  let shown = "";
  function draw() {
    const box = el("div"), b = (text, cls, fn) => { const x = el("button", text, cls); x.onclick = fn; box.append(x); }; let open = true;
    const others = r => peers.some(p => p.presence.role === r);
    if (screenNow === "map") {
      if (hadPhone && !(lostAt && now() - lostAt > 6000) || keysOnly) open = false;
      else {
        box.append(el("h2", hadPhone ? "Your phone isn't answering" : "The maze is ready. Now your phone"));
        box.append(el("p", hadPhone ? "Open this page on your phone again, or wake it up. The maze is waiting for you." : "Open this same page on your phone. The whole phone turns into the joystick."));
        const s = linkSays(others("solo") ? "Your phone has the page open, but it's playing by itself. On the phone, press Use as joystick." : "Live link is on. No phone has this page open yet"); if (s) box.append(el("p", s, "say"));
        trouble(box);
        b(touch && !matchMedia("(hover: hover)").matches ? "Play on this screen" : "Play here with the arrow keys", "main", () => { keysOnly = true; note("alone"); if (matchMedia("(hover: hover)").matches) { if (maze && maze.mode === "paused") app().pause(false); draw(); } else go("solo"); });
        if (touch) b("This is my phone: make it the joystick", "", () => go("stick"));
      }
    } else if (screenNow === "stick") {
      const mode = !mapPeer ? "none" : m ? m.mode : "wait", play = mode === "play", tap = mode === "open" || mode === "note";
      if (!play && thumb !== null) letGo();
      $("score").textContent = play ? `${m.saved | 0} of ${m.total | 0} in the pen` + (m.follow > 0 ? ` · ${m.follow | 0} following` : "") : "";
      if (pad.hidden === play) { pad.hidden = !play; if (play && thumb === null) rest(); } $("pbar").hidden = !play;
      $("tapper").hidden = !tap; $("tapper").textContent = "Look at the big screen.\n\n" + (mode === "note" ? "Tap anywhere to go on." : "Tap anywhere to skip.");
      if (play || tap) open = false;
      else if (mode === "none") {
        box.append(el("h2", "This phone is the joystick"), el("p", "It needs a second screen for the maze. Open this same page on your computer and leave it open there."));
        const s = linkSays(others("stick") ? "Another phone is here too, but no computer yet" : "Live link is on. No computer has this page open yet"); if (s) box.append(el("p", s, "say"));
        trouble(box); b("Play on this phone only", "main", () => go("solo"));
      } else if (mode === "wait") box.append(el("h2", "The maze is loading"), el("p", "It's loading on the other screen."));
      else if (mode === "card") {
        box.append(el("h2", String(m.title || "Pick a map").slice(0, 60))); if (m.text) box.append(el("p", String(m.text).slice(0, 400))); if (m.pick) box.append(el("p", String(m.pick).slice(0, 80), "say"));
        (Array.isArray(m.buttons) ? m.buttons : []).slice(0, 8).forEach((x, i) => b(String(x.label).slice(0, 40), x.on ? "main" : "", () => act("press", i)));
      } else {
        box.append(el("h2", "Paused")); b("Keep playing", "main", () => act("go")); b("Start this map over", "", () => act("restart"));
        (Array.isArray(mapPeer.presence.maps) ? mapPeer.presence.maps : []).slice(0, 5).forEach((x, i) => b("Play the map: " + String(x).slice(0, 30), "", () => act("map", i)));
        if (lag()) box.append(el("p", lag(), "say")); trouble(box);
      }
    } else if (screenNow === "solo") {                             // a phone by itself: the level's own page, with its own way to steer
      open = false; $("corner").hidden = true;
      const pick = $("pickLabel"); if (pick && !$("useStick")) { const u = el("button", "Use this phone as the joystick instead"); u.id = "useStick"; u.onclick = () => go("stick"); pick.before(u); }
    }
    if ($("useStick") && screenNow !== "solo") $("useStick").remove();
    if (screenNow === "map") { $("full").hidden = !canFull; $("full").textContent = document.fullscreenElement ? "Leave full screen" : "Full screen"; $("full").onclick = fullScreen; }
    if (open) box.append(el("p", "Test 2, Persephone version 2", "small"));
    const key = open + box.innerHTML; $("sheet").hidden = !open; if (key === shown) return; shown = key;
    const old = $("sheetIn"), a = [...old.children], z = [...box.children];      // same buttons, new words: change the words only, so a tap that has begun isn't lost
    if (a.length === z.length && a.every((e, i) => e.tagName === z[i].tagName && e.className === z[i].className && (e.tagName !== "BUTTON" || e.textContent === z[i].textContent)))
      a.forEach((e, i) => { if (e.tagName === "BUTTON") e.onclick = z[i].onclick; else if (e.textContent !== z[i].textContent) e.textContent = z[i].textContent; });
    else { box.id = "sheetIn"; old.replaceWith(box); }
  }
  const canFull = !!root.requestFullscreen && document.fullscreenEnabled !== false;
  const fullScreen = () => { (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen()).catch(() => say("Full screen isn't allowed here")); };
  document.addEventListener("fullscreenchange", draw);
  let quiet = 0; const wakeCorner = () => { $("corner").classList.remove("quiet"); clearTimeout(quiet); quiet = setTimeout(() => { if (screenNow === "map") $("corner").classList.add("quiet"); $("cornerNote").textContent = ""; }, 5000); };
  addEventListener("pointermove", wakeCorner);

  function onPeers(list) {
    peers = list.filter(p => !p.sameTab && p.kind === "viewer" && p.presence && typeof p.presence === "object");
    if (screenNow === "map") readPhones(); else if (screenNow === "stick") readMaze();
    draw();
  }
  let pausedForDrop = false;
  setInterval(() => {
    if (screenNow === "map") {
      if ((stickNow[0] || stickNow[1]) && now() - lastWord > 700) { steer(0, 0); note("stick went silent"); }
      if (lostAt && now() - lostAt > 6000 && !keysOnly) { if (!pausedForDrop) { pausedForDrop = true; drops++; note("drop " + drops); if (drops <= 3) app().pause(true); } } else pausedForDrop = false;   // after three drops, stop interrupting
    } else if (screenNow === "stick" && thumb !== null) publish({ b: ++beat });
  }, 200);
  setInterval(() => { if (screenNow === "stick" && mapPeer) { ping = Math.round(now()); publish({ p: ping }); } draw(); }, 1000);

  // while one of our sheets is up, keys belong to it and not to the maze under it
  addEventListener("keydown", e => { if (e.isTrusted && !$("sheet").hidden) e.stopPropagation(); }, true);

  // ================= start =================
  go(phoneSize ? "stick" : "map"); wakeCorner();
  (async () => {
    const c = window.claude; if (!c || !c.use) { link = "failed"; problem = "opened outside Claude"; note(problem); draw(); return; }
    c.use("db").then(db => { if (!db) return note("no log"); logDoc = db.doc("log/" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)); logDirty = true; }).catch(() => {});
    try { room = await c.use("room"); } catch (e) { return failWith(e, "opening"); }
    if (!room) { link = "failed"; problem = "not offered in this view"; note("room null after " + waited() + " s"); draw(); return; }
    note("room open after " + waited() + " s"); const terminal = e => { link = "failed"; failWith(e, "link"); };
    link = room.connected() ? "ok" : "connecting";
    let off = 0; room.onConnection(on => { note(on ? "link on" : "link off"); clearTimeout(off); if (on) { link = "ok"; draw(); } else off = setTimeout(() => { if (link === "ok") { link = "lost"; draw(); } }, 2500); }, terminal);
    room.onPeers(ch => { if (link === "connecting" && room.connected()) link = "ok"; onPeers(ch.peers); }, terminal);
    const all = { ...me }; for (const k in all) if (all[k] === null) delete all[k]; room.presence(all).catch(e => failWith(e, "sending"));
    draw();
  })();
}
