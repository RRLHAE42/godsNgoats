// The controller a friend opens by scanning the code: player 2's thumbs, on their own phone. No app, no account, nothing kept but the choice of stick and side.
(() => {
  const { ICE, wait, id, box, gathered, read } = WIRE, $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const base = new URL("..", location.href).href, mail = box(base), room = (location.hash.slice(1).toUpperCase().match(/^[A-Z2-9]{6}$/) || [""])[0];
  const keep = { get(k, d) { try { return localStorage.getItem("gngBattle" + k) || d; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem("gngBattle" + k, v); } catch (_) { /* this visit only */ } } };
  let kind = keep.get("Pad", "joystick"), hand = keep.get("Hand", "left"), ch = null, pc = null, game = null, role = null, again = 0, shown = "", stage = room ? "join" : "none", why = "", tries = 0, ping = 0, lag = [], last = 0;
  const FACES = { shepherd: "../../persephone/art/clean/shep-front.png", siren: "../../persephone/art/clean/siren-sing.png", hound: "../hades/art/cerberus/sit.png", hera: "../hera/art/hera/hera-stand.png" };
  const pad = PADS.make($("play"), { kind, color: "#a259ff", ink: "#fff", label: "Run", change: () => send() });
  const send = () => { if (ch && ch.readyState === "open") try { ch.send(JSON.stringify({ x: +pad.out.x.toFixed(2), y: +pad.out.y.toFixed(2), act: pad.out.act, role, again })); } catch (_) { /* the next one will do */ } };
  setInterval(send, 50); setInterval(() => { if (ch && ch.readyState === "open") { ping = Math.round(performance.now()); try { ch.send(JSON.stringify({ x: pad.out.x, y: pad.out.y, act: pad.out.act, p: ping })); } catch (_) { /* no matter */ } } if (stage === "in" && performance.now() - last > 5000) drop(); }, 1000);

  async function join() {
    stage = "join"; draw(); const me = pc = new RTCPeerConnection(ICE), c = me.createDataChannel("pad", { ordered: false, maxRetransmits: 0 }), my = id(); let open = false;
    c.onopen = () => { open = true; ch = c; last = performance.now(); stage = "in"; tries = 0; awake(); draw(); }; c.onclose = () => { if (ch === c) drop(); };
    read(c, d => { last = performance.now(); if (d.e != null) { if (d.e === ping) { lag.push(performance.now() - ping); if (lag.length > 9) lag.shift(); } return; } game = d; if (!role && d.role) role = null; draw(); });
    try {
      await me.setLocalDescription(await me.createOffer()); await gathered(me); await mail.put(room + "/offer", { id: my, sdp: me.localDescription.sdp });
      let a = null; for (let i = 0; i < 40 && !a && me === pc; i++) { await wait(700); a = await mail.get(room + "/answer-" + my); } if (me !== pc) return;
      if (!a) { me.close(); why = "The game isn't answering. Is its QR code still on the screen?"; stage = "stuck"; return draw(); }
      await me.setRemoteDescription({ type: "answer", sdp: a.sdp }); for (let i = 0; i < 24 && !open; i++) await wait(500);
      if (!open) { me.close(); if (++tries < 2) return join(); why = "This phone found the game but can't reach it. Put both on the same Wi-Fi, then try again."; stage = "stuck"; draw(); }
    } catch (_) { why = "Can't reach the game's site. Check this phone's internet."; stage = "stuck"; draw(); }
  }
  function drop() { ch = null; if (pc) pc.close(); pad.letGo(); game = null; stage = "join"; draw(); setTimeout(join, 600); }
  let lock = null; const awake = () => { if (!lock && navigator.wakeLock) navigator.wakeLock.request("screen").then(l => { lock = l; l.addEventListener("release", () => { lock = null; }); }).catch(() => {}); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) { pad.letGo(); send(); } else if (stage === "in") awake(); });

  function place() { const W = innerWidth, H = innerHeight, tall = H > W, r = tall ? Math.min(110, W * .27) : Math.min(120, H * .33), b = r * .62, cy = tall ? H * .62 : H * .57, m = tall ? 14 : Math.max(26, W * .05), X = v => hand === "right" ? W - v : v; pad.place({ x: X(m + r), y: cy, r }, { x: X(W - m - b), y: tall ? cy : cy - 6, r: b }); }
  addEventListener("resize", place);
  function draw() {
    const g = game, play = stage === "in" && g && g.state === "play"; $("play").hidden = !play; $("say").hidden = play;
    if (play) { pad.label(g.act || "Go"); const t = $("top"), s = Array.isArray(g.score) ? g.score : [0, 0], x = `You ${s[1] | 0}, them ${s[0] | 0}`, y = g.act === "Run" ? `Carrots: ${g.bag | 0}` : String(g.goal || "").slice(0, 60); if (t.dataset.k !== x + y) { t.dataset.k = x + y; t.textContent = x; t.append(el("small", "", y)); } if (shown !== "play") { shown = "play"; place(); } return; }
    pad.letGo(); const lagMs = lag.length > 2 ? Math.round(lag.slice().sort((a, b) => a - b)[lag.length >> 1] / 2) : null, key = JSON.stringify([stage, why, g && [g.state, g.role, g.winner, g.score], kind, hand, lagMs == null ? 0 : Math.round(lagMs / 10)]); if (key === shown) return; shown = key;
    const b = $("box"); b.textContent = ""; const h = t => { const e = el("h1"); e.append(el("span", "num", "2"), t); b.append(e); }, btn = (t, on, f, c) => { const x = el("button", c || "", t); x.type = "button"; if (on != null) x.setAttribute("aria-pressed", String(on)); x.onclick = f; return x; };
    const thumbs = () => { const r = el("div", "row"); for (const [t, on, f] of [["Joystick", kind === "joystick", () => { kind = "joystick"; }], ["Arrows", kind === "arrows", () => { kind = "arrows"; }], ["On the left", hand === "left", () => { hand = "left"; }], ["On the right", hand === "right", () => { hand = "right"; }]]) r.append(btn(t, on, () => { f(); keep.set("Pad", kind); keep.set("Hand", hand); pad.set(kind); shown = ""; place(); draw(); })); b.append(r); };
    if (stage === "none") { h("No game here"); b.append(el("p", "", "Scan the QR code on the game's screen with this phone's camera.")); return; }
    if (stage === "stuck") { h("Not connected yet"); b.append(el("p", "", why), btn("Try again", null, () => { tries = 0; join(); }, "main")); return; }
    if (stage === "join" || !g) { h("Joining the game"); b.append(el("p", "", "Keep this page open.")); return; }
    if (g.state === "choose" || g.state === "setup") { h("You're player 2"); const r = el("div", "roles"); for (const [k, t] of Object.entries(g.names || {}).slice(0, 2)) { const x = btn("", g.role === k, () => { role = k; send(); g.role = k; shown = ""; draw(); }); const im = el("img"); im.src = FACES[k] || FACES.siren; im.alt = ""; x.append(im, String(t).slice(0, 20)); r.append(x); } b.append(r); thumbs(); b.append(el("p", "", "Player 1 starts the round.")); if (lagMs != null) b.append(el("p", "", `Controller delay: about ${lagMs} ms`)); return; }
    if (g.state === "paused") { h("Paused"); b.append(el("p", "", "Look at the game's screen.")); thumbs(); return; }
    const w = g.winner; h(w === 1 ? "You win!" : w === 0 ? "Player 1 wins" : "It's a draw"); if (Array.isArray(g.score)) b.append(el("p", "", `You ${g.score[1] | 0}, them ${g.score[0] | 0}.`)); b.append(btn("Rematch", null, () => { again = Date.now(); send(); }, "main"));
  }
  document.addEventListener("touchmove", e => { if (!$("play").hidden) e.preventDefault(); }, { passive: false }); document.addEventListener("dblclick", e => e.preventDefault());
  place(); draw(); if (room) join(); addEventListener("hashchange", () => location.reload()); window.PAD = { pad, get stage() { return stage; }, get lag() { return lag; }, get game() { return game; } };
})();
