// Two screens, one page. The big screen shows the maze (persephone/, in a frame); a phone that opens the same page is the joystick.
// They talk through the page's room (claude.use("room")): each screen keeps one small "how things are now" note that the other reads.
//   phone's note: { role:"stick", x, y, b, do:{n,k,i}, p }   x,y = the stick, b = a beat while a thumb is down, do = the last button, p = a time stamp to echo
//   maze's note:  { role:"map", m, e }                       m = what the maze is waiting for (bridge.js report()), e = the last p it saw
// Every note is the whole state, never a change, so a lost one does no harm. A silent phone stops the shepherd.
// AI assumptions: all the words, sizes and timings here.
{
  const $ = id => document.getElementById(id), now = () => performance.now();
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const isPhone = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
  const kept = (() => { try { return sessionStorage.getItem("gngRole"); } catch (_) { return null; } })();
  let role = "", room = null, roomState = "wait";
  const publish = patch => { if (room) room.presence(patch).catch(() => {}); };
  const pick = r => { try { sessionStorage.setItem("gngRole", r); } catch (_) { /* this visit only */ } location.reload(); };
  const num = v => typeof v === "number" && isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0;

  // ================= the big screen =================
  const bigScreen = () => {
    $("map").hidden = false;
    let frame = null, alone = false, stickNow = [0, 0], lastWord = 0, lost = 0, m = { mode: "wait" };
    const did = new Map();                                       // the last button seen from each phone
    const tell = (what, ...a) => { if (frame && frame.contentWindow) frame.contentWindow.postMessage({ gngDo: what, a }, "*"); };
    const fit = () => {                                          // the maze is laid out 1280 dots wide and drawn at the screen's own sharpness
      if (!frame) return;
      const k = Math.max(1, innerWidth / 1280);
      frame.style.width = innerWidth / k + "px"; frame.style.height = innerHeight / k + "px"; frame.style.transform = `scale(${k})`;
      tell("tv", true, (devicePixelRatio || 1) * k);
    };
    const load = () => {
      m = { mode: "wait" }; publish({ m });
      if (frame) frame.remove();
      frame = el("iframe"); frame.title = "The maze"; frame.src = "persephone/index.html"; frame.allow = "autoplay";
      $("frameBox").append(frame); fit();
      frame.addEventListener("load", () => { try { frame.contentWindow.focus(); } catch (_) { /* arrow keys after a click */ } });
    };
    addEventListener("resize", fit); load();

    addEventListener("message", e => {
      if (!frame || e.source !== frame.contentWindow || !e.data || !e.data.gng) return;
      const d = e.data.gng;
      if (d.ready) { fit(); return; }
      m = d; publish({ m });
    });

    const steer = (x, y) => { if (x !== stickNow[0] || y !== stickNow[1]) { stickNow = [x, y]; tell("stick", x, y); } };
    const press = d => {
      if (d.k === "press") tell("press", d.i | 0);
      else if (d.k === "next") tell("next");
      else if (d.k === "pause") tell("pause", true);
      else if (d.k === "go") tell("pause", false);
      else if (d.k === "restart") tell("restart");
      else if (d.k === "maps") load();
    };
    const call = (title, note, go) => { $("call").hidden = false; $("call").querySelector("h1").textContent = title; $("callNote").textContent = note; $("callGo").textContent = go; };
    const say = t => { $("cornerNote").textContent = t; wakeCorner(); };
    let hadPhone = false, phone = null;
    const onRoom = ({ peers }) => {
      const phones = peers.filter(p => !p.sameTab && p.kind === "viewer" && p.presence && p.presence.role === "stick");
      for (const p of phones) {                                  // buttons, from any phone, once each
        const d = p.presence.do; if (!d || typeof d.n !== "number") continue;
        if (!did.has(p.peer)) { did.set(p.peer, d.n); continue; }
        if (d.n > did.get(p.peer)) { did.set(p.peer, d.n); press(d); }
      }
      const best = phones.slice().sort((a, b) => b.updatedAt - a.updatedAt)[0] || null;   // the phone last touched steers
      if (best && (!phone || best !== phone)) {
        lastWord = now(); steer(num(best.presence.x), num(best.presence.y));
        if (typeof best.presence.p === "number") publish({ e: best.presence.p });
      }
      if (best && !hadPhone) { hadPhone = true; lost = 0; $("call").hidden = true; say("Phone connected"); }
      if (!best && hadPhone) { steer(0, 0); lost = lost || now(); }
      if (best) lost = 0;
      phone = best;
    };
    setInterval(() => {
      if ((stickNow[0] || stickNow[1]) && now() - lastWord > 700) steer(0, 0);   // nothing from the phone: stand still
      if (lost && now() - lost > 3000 && !alone) {
        lost = 0; hadPhone = false; tell("pause", true);
        call("Your phone has gone quiet", "Open this page on your phone again to carry on.", "Carry on with arrow keys");
      }
    }, 100);
    $("callGo").onclick = () => { alone = true; $("call").hidden = true; tell("pause", false); try { frame.contentWindow.focus(); } catch (_) { /* click the maze */ } };
    $("callStick").onclick = () => pick("stick");
    let quiet = 0;
    const wakeCorner = () => { $("corner").classList.remove("quiet"); clearTimeout(quiet); quiet = setTimeout(() => { $("corner").classList.add("quiet"); $("cornerNote").textContent = ""; }, 5000); };
    addEventListener("pointermove", wakeCorner); wakeCorner();
    const canFull = !!document.documentElement.requestFullscreen && document.fullscreenEnabled !== false; $("full").hidden = !canFull;
    $("full").onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => say("Full screen isn't allowed here")); };
    document.addEventListener("fullscreenchange", () => { $("full").textContent = document.fullscreenElement ? "Leave full screen" : "Full screen"; });
    return {
      ready() { publish({ role: "map", m }); room.onPeers(onRoom, () => failed()); },
      failed() { $("callNote").textContent = "This screen can't link to a phone. Open it signed in to the same Claude account on both."; }
    };
  };

  // ================= the phone =================
  const joystick = () => {
    $("stick").hidden = false;
    const pad = $("pad"), R = 88, RUN = 1.18, TRAIL = 1.45, STILL = .14;
    let mid = { x: 0, y: 0 }, thumb = null, running = false, beat = 0, nDo = 0, map = null, m = null, delay = [], shown = "", ping = 0;
    const put = (e, x, y) => { e.style.transform = `translate(${x}px,${y}px)`; };
    const rest = () => { const b = pad.getBoundingClientRect(); mid = { x: b.width / 2, y: b.height / 2 + 20 }; put($("ring"), mid.x, mid.y); put($("knob"), mid.x, mid.y); };
    const look = () => { $("stick").classList.toggle("held", !!thumb); $("stick").classList.toggle("run", running); };
    let out = [0, 0];
    const send = (x, y) => { x = Math.round(x * 100) / 100; y = Math.round(y * 100) / 100; if (x !== out[0] || y !== out[1]) { out = [x, y]; publish({ x, y, b: ++beat }); } };
    const slide = (px, py) => {
      let dx = px - mid.x, dy = py - mid.y, d = Math.hypot(dx, dy); const most = R * TRAIL;
      if (d > most) { mid.x += dx * (1 - most / d); mid.y += dy * (1 - most / d); dx = px - mid.x; dy = py - mid.y; d = most; }   // the stick follows the thumb
      const push = d / R; running = push >= (running ? 1.05 : RUN);
      const k = d ? Math.min(1, R * RUN / d) : 0;
      put($("ring"), mid.x, mid.y); put($("knob"), mid.x + dx * k, mid.y + dy * k); look();
      const size = push <= STILL ? 0 : running ? 1 : .35 + .57 * Math.min(1, (push - STILL) / (1 - STILL));   // still, then a slow to a full walk at the ring; past it, a run
      send(d ? dx / d * size : 0, d ? dy / d * size : 0);
    };
    const at = e => { const b = pad.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const letGo = () => { thumb = null; running = false; send(0, 0); rest(); look(); };
    pad.addEventListener("pointerdown", e => { if (thumb !== null) return; e.preventDefault(); thumb = e.pointerId || 1; try { pad.setPointerCapture(e.pointerId); } catch (_) { /* older browsers */ } const [x, y] = at(e); mid = { x, y }; slide(x, y); stayAwake(); });
    pad.addEventListener("pointermove", e => { if (thumb === (e.pointerId || 1)) slide(...at(e)); });
    for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(t, e => { if (thumb === (e.pointerId || 1)) letGo(); });
    document.addEventListener("touchmove", e => { if (!e.target.closest("#panel")) e.preventDefault(); }, { passive: false });   // no page scrolling or pull to refresh
    document.addEventListener("contextmenu", e => e.preventDefault());
    document.addEventListener("visibilitychange", () => { if (document.hidden) letGo(); });
    addEventListener("resize", () => { if (thumb === null) rest(); }); rest();
    setInterval(() => { if (thumb !== null) publish({ b: ++beat }); }, 200);                 // "my thumb is still down"
    setInterval(() => { if (map) { ping = Math.round(now()); publish({ p: ping }); } }, 1000);  // for the delay reading
    const act = (k, i) => publish({ do: { n: nDo = Math.max(nDo + 1, Date.now()), k, i: i | 0 }, x: 0, y: 0 });
    $("pause").onclick = () => act("pause");
    $("tapper").onclick = () => act("next");
    let awake = null; const stayAwake = () => { if (awake || !navigator.wakeLock) return; awake = navigator.wakeLock.request("screen").then(l => l.addEventListener("release", () => { awake = null; })).catch(() => {}); };

    const lag = () => { if (delay.length < 3) return ""; const s = delay.slice().sort((a, b) => a - b); return `Joystick delay: about ${Math.round(s[s.length >> 1] / 20) * 10} ms`; };
    const draw = () => {
      const mode = !map ? "none" : m ? m.mode : "wait";
      if (mode !== "play" && thumb !== null) letGo();
      $("score").textContent = mode === "play" ? `${m.saved | 0} of ${m.total | 0} in the pen` + (m.follow > 0 ? ` · ${m.follow | 0} following` : "") : "";
      $("bar").hidden = mode !== "play"; pad.hidden = mode !== "play"; if (mode === "play" && thumb === null) rest();
      const tap = mode === "open" || mode === "note"; $("tapper").hidden = !tap; $("tapper").textContent = "Look at the big screen.\n\n" + (mode === "note" ? "Tap anywhere to go on." : "Tap anywhere to skip.");
      const key = JSON.stringify([mode, roomState, mode === "card" ? [m.title, m.text, m.pick, m.buttons] : mode === "paused" ? lag() : 0]);
      $("panel").hidden = mode === "play" || tap; if (key === shown) return; shown = key;
      const box = el("div"), b = (text, cls, fn) => { const x = el("button", text, cls); x.onclick = fn; box.append(x); };
      if (mode === "none") {
        box.append(el("h2", "Your phone is the joystick"));
        if (roomState === "failed") box.append(el("p", "This phone can't link to the maze here. Open the page signed in to the same Claude account as the other screen."));
        else box.append(el("p", "Now open this same page on your computer. The maze shows up there, and this screen turns into the stick."), el("p", roomState === "ok" ? "Looking for the maze" : "Connecting", "pick"));
        b("Make this screen the maze", "", () => pick("map"));
      } else if (mode === "wait") box.append(el("h2", "The maze is loading"));
      else if (mode === "card") {
        box.append(el("h2", String(m.title || "Pick a map"))); if (m.text) box.append(el("p", String(m.text))); if (m.pick) box.append(el("p", String(m.pick), "pick"));
        (Array.isArray(m.buttons) ? m.buttons : []).slice(0, 8).forEach((x, i) => b(String(x.label).slice(0, 40), x.on ? "main" : "", () => act("press", i)));
      } else if (mode === "paused") {
        box.append(el("h2", "Paused")); b("Keep playing", "main", () => act("go")); b("Start this map over", "", () => act("restart")); b("Pick another map", "", () => act("maps")); if (lag()) box.append(el("p", lag(), "small"));
      }
      $("panel").replaceChildren(box);
    };
    draw();
    return {
      ready() {
        publish({ role: "stick", x: 0, y: 0, b: 0, do: { n: 0, k: "", i: 0 } });
        room.onPeers(({ peers }) => {
          const maps = peers.filter(p => !p.sameTab && p.kind === "viewer" && p.presence && p.presence.role === "map").sort((a, b) => b.updatedAt - a.updatedAt);
          const next = maps[0] || null;
          if (next !== map) {
            map = next; m = map && map.presence.m && typeof map.presence.m === "object" ? map.presence.m : null;
            if (map && ping && map.presence.e === ping) { delay.push(now() - ping); if (delay.length > 9) delay.shift(); ping = 0; }
          }
          draw();
        }, () => failed());
        draw();
      },
      failed() { map = null; draw(); }
    };
  };

  // ================= start =================
  role = kept === "map" || kept === "stick" ? kept : isPhone ? "stick" : "map";
  const screenNow = role === "map" ? bigScreen() : joystick();
  function failed() { roomState = "failed"; screenNow.failed(); }
  (async () => {
    const claude = window.claude; if (!claude || !claude.use) return failed();
    room = await claude.use("room").catch(() => null);
    if (!room) return failed();
    roomState = "ok"; screenNow.ready();
  })();
}
