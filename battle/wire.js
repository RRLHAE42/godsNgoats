// ============================================================
//  THE WIRE between the game and a friend's phone (Dec 29). The two devices talk straight to each other (WebRTC, built into every phone's browser).
//  Kelly: "there's a QR code for the other person to scan and get their controller." No app, no account.
//  To find each other they leave one note each in a mailbox on the game's own site (_worker.js, three minutes, then it's gone). The note holds the
//  addresses of the two devices on the network, nothing else. stun.cloudflare.com, run by the company that hosts the site, tells each device
//  its own outside address, so two different networks can often work too. After that nothing goes through the site.
// ============================================================
(() => {
  const ICE = { iceServers: [{ urls: "stun:stun.cloudflare.com:3478" }] }, wait = ms => new Promise(r => setTimeout(r, ms)), id = () => Math.random().toString(36).slice(2, 10).padEnd(8, "0");
  const box = base => ({
    async put(k, v) { const r = await fetch(base + "api/" + k, { method: "POST", body: JSON.stringify(v) }); if (!r.ok) throw Error("mailbox " + r.status); },
    async get(k) { const r = await fetch(base + "api/" + k, { cache: "no-store" }); if (r.status === 204) return null; if (!r.ok) throw Error("mailbox " + r.status); return r.json(); },
    async ok() { try { const r = await fetch(base + "api/ping", { cache: "no-store" }); return r.ok && (await r.json()).ok === true; } catch (_) { return false; } }
  });
  const gathered = pc => new Promise(ok => { if (pc.iceGatheringState === "complete") return ok(); const t = setTimeout(ok, 2500); pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); ok(); } }); });
  const read = (ch, fn) => { ch.onmessage = e => { let d; try { d = JSON.parse(String(e.data).slice(0, 4000)); } catch (_) { return; } if (d && typeof d === "object") fn(d); }; };
  window.WIRE = { ICE, wait, id, box, gathered, read };
})();
