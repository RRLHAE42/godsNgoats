// The mailbox for battle mode's phone controller, for Cloudflare Pages (drag and drop takes this file; it goes in the site's top folder, with _routes.json).
// Two devices each leave one note here to find each other, for three minutes; then they talk directly and this is done. Everything else on the site is served as before.
// Notes are kept in Cloudflare's cache at the data center that answers. Two devices in the same home nearly always get the same one. If that ever isn't
// enough: make a free D1 database, bind it to the site as BATTLE_DB (Settings, Bindings), and it is used instead, from anywhere.
const LIFE = 180, HEAD = { "access-control-allow-origin": "*", "cache-control": "no-store" };
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), m = url.pathname.match(/\/battle\/api\/(.+)$/); if (!m) return env.ASSETS.fetch(request);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...HEAD, "access-control-allow-methods": "GET, POST" } });
    if (m[1] === "ping") return Response.json({ ok: true, store: env.BATTLE_DB ? "database" : "cache" }, { headers: HEAD });
    const k = m[1].match(/^([A-Z2-9]{6})\/(offer|answer-[a-z0-9]{8})$/); if (!k) return new Response("no", { status: 404, headers: HEAD });
    const key = k[1] + "/" + k[2], at = new Request(url.origin + "/battle/mail/" + key), db = env.BATTLE_DB;
    if (db) await db.prepare("create table if not exists mail (k text primary key, v text, t integer)").run();
    if (request.method === "POST") {
      const v = await request.text(); if (v.length > 16000) return new Response("too long", { status: 413, headers: HEAD }); try { JSON.parse(v); } catch (_) { return new Response("no", { status: 400, headers: HEAD }); }
      if (db) { const t = Math.floor(Date.now() / 1000); await db.batch([db.prepare("delete from mail where t < ?").bind(t - LIFE), db.prepare("insert or replace into mail values (?, ?, ?)").bind(key, v, t)]); }
      else await caches.default.put(at, new Response(v, { headers: { "content-type": "application/json", "cache-control": "max-age=" + LIFE } }));
      return new Response(null, { status: 204, headers: HEAD });
    }
    if (request.method !== "GET") return new Response("no", { status: 405, headers: HEAD });
    let v = null; if (db) { const r = await db.prepare("select v from mail where k = ? and t > ?").bind(key, Math.floor(Date.now() / 1000) - LIFE).first(); v = r && r.v; } else { const r = await caches.default.match(at); v = r ? await r.text() : null; }
    return v == null ? new Response(null, { status: 204, headers: HEAD }) : new Response(v, { headers: { ...HEAD, "content-type": "application/json" } });
  }
};
