// A friend's phone as player 2's controller: the game's side. The phone's side is pad/. How they reach each other: wire.js.
(() => {
  const L = window.LINK = { can: false, on: false, out: { x: 0, y: 0, act: false }, wants: null, again: false }, { ICE, wait, id, box, gathered, read } = WIRE;
  // the site the phone opens: this page's own folder, or, in an app, the address in window.BATTLE_HOST
  const base = (window.BATTLE_HOST || new URL(".", location.href).href).replace(/[?#].*$/, ""), mail = box(base);
  const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", code = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), v => LETTERS[v % 32]).join("");
  let change = () => {}, room = "", asking = false, pc = null, ch = null, seen = "", heard = 0, note = "", said = "";
  const say = (t, bad) => { note = t; L.bad = !!bad; change(); };
  L.start = o => { change = o.change; if (!window.RTCPeerConnection || !/^https?:/.test(base)) return; mail.ok().then(ok => { L.can = ok; if (ok) change(); }); };
  L.open = () => { if (!room) room = code(); if (!asking && !L.on) { asking = true; say("Waiting for them to scan it"); listen(); } };
  L.close = () => { asking = false; if (pc) pc.close(); pc = ch = null; L.on = false; L.out = { x: 0, y: 0, act: false }; };
  async function listen() {
    let miss = 0;
    while (asking) {
      if (!L.on) {
        try { const o = await mail.get(room + "/offer"); miss = 0; if (o && o.id !== seen && typeof o.sdp === "string") { seen = o.id; await answer(o); } }
        catch (_) { if (++miss === 3) say("Can't reach the game's site. Check the internet connection.", true); }
      }
      await wait(L.on ? 1500 : 1100);
    }
  }
  async function answer(o) {
    say("Found their phone. Connecting"); if (pc) pc.close(); const me = pc = new RTCPeerConnection(ICE);
    me.ondatachannel = e => { ch = e.channel; const mine = ch; ch.onopen = () => { if (me !== pc) return; L.on = true; heard = performance.now(); said = ""; say("Their phone is in"); };
      read(ch, d => { if (mine !== ch) return; heard = performance.now(); const n = v => typeof v === "number" && isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0; L.out = { x: n(d.x), y: n(d.y), act: d.act === true }; if (typeof d.role === "string" && d.role !== L.asked) { L.asked = L.wants = d.role; change(); } if (typeof d.again === "number" && d.again !== L.count) { if (L.count != null && d.again > L.count) { L.again = true; change(); } L.count = d.again; } if (typeof d.p === "number") put({ e: d.p }); });
      ch.onclose = () => { if (mine === ch) lost(); }; };
    me.onconnectionstatechange = () => { if (me === pc && ["failed", "closed"].includes(me.connectionState)) lost(); };
    try { await me.setRemoteDescription({ type: "offer", sdp: o.sdp }); await me.setLocalDescription(await me.createAnswer()); await gathered(me); await mail.put(room + "/answer-" + o.id, { sdp: me.localDescription.sdp }); } catch (_) { return say("That didn't connect. Ask them to scan it again.", true); }
    setTimeout(() => { if (me === pc && !L.on) say("Found their phone, but the two can't reach each other. Put both on the same Wi-Fi and scan again.", true); }, 13000);
  }
  function lost() { if (!L.on && !ch) return; ch = null; L.on = false; L.asked = L.count = null; L.out = { x: 0, y: 0, act: false }; say("Their phone dropped out. It can scan again."); }
  setInterval(() => { if (!L.on) return; const q = performance.now() - heard; if (q > 500 && (L.out.x || L.out.y || L.out.act)) L.out = { x: 0, y: 0, act: false }; if (q > 5000) { if (pc) pc.close(); lost(); } }, 200);
  const put = d => { if (ch && ch.readyState === "open") try { ch.send(JSON.stringify(d)); } catch (_) { /* the next one will do */ } };
  L.tell = d => { said = d; put(d); };
  setInterval(() => { if (L.on && said) put(said); }, 400);
  L.address = () => base + "pad/#" + room;
  L.panel = el => {
    const d = el("div", "qr"); if (L.on) { d.append(el("p", "ok", note)); return d; } const u = L.address(); let c = L.canvas; if (!c || c.dataset.u !== u) { c = L.canvas = el("canvas"); c.dataset.u = u; c.setAttribute("role", "img"); c.setAttribute("aria-label", "QR code that opens the controller"); QR.draw(c, u); }
    d.append(c, el("p", "", "Point their phone's camera at this. It opens the controller, no app.")); const a = el("a", "", u.replace(/^https?:\/\//, "")); a.href = u; a.target = "_blank"; const p = el("p"); p.append(a); d.append(p, el("p", L.bad ? "bad" : "", note)); return d;
  };
})();
