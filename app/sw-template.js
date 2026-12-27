// Saves Gods N Goats on the phone, so it opens with a poor connection or none. Written by tools/make-app.mjs: don't edit sw.js by hand.
// What is saved: the menu and the how-to page the first time you visit; each level, all its pictures, the first time you open it.
// Pages and code come from the network first, so a new upload shows up straight away. Pictures come from the phone first.
// Every file is stored under its fingerprint, so a picture that changed in a new upload is fetched again and the rest is kept.
const FILES = /*FILES*/{};      // path under /play/ -> fingerprint
const SHELL = /*SHELL*/[];      // saved on the first visit
const GROUPS = /*GROUPS*/{};    // level -> its files
const CACHE = "gods-n-goats-1", PATIENCE = 5000;   // ms to wait for a page before using the saved copy
const ANY = { ignoreVary: true };

const BASE = new URL("./", self.location).href;
const keyOf = path => BASE + path + "?saved=" + FILES[path];
const markOf = level => BASE + "saved-level/" + level;
const pathOf = url => { const u = new URL(url); u.search = ""; u.hash = ""; return u.href.startsWith(BASE) ? decodeURI(u.href.slice(BASE.length)).replace(/(^|\/)index\.html$/, "$1") : null; };
const isPage = path => path === "" || path.endsWith("/");
const isCode = path => /\.(js|css|webmanifest)$/.test(path);

// a good answer for this file: found, not sent elsewhere, and not a web page standing in for a missing file
const good = (res, path) => res && res.ok && !res.redirected && (isPage(path) || !/text\/html/.test(res.headers.get("content-type") || ""));

async function save(cache, path) {
  if (!(path in FILES) || await cache.match(keyOf(path), ANY)) return true;
  const res = await fetch(BASE + path, { cache: "no-cache" });
  if (!good(res, path)) throw new Error("not saved: " + path);
  await cache.put(keyOf(path), res); return true;
}
async function saveAll(paths) {   // a few at a time, so the level being opened isn't held up
  const cache = await caches.open(CACHE), left = paths.slice(); let missed = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { while (left.length) { const p = left.shift(); try { await save(cache, p); } catch (_) { missed++; } } }));
  return missed;
}
const saved = async path => (path in FILES) ? (await caches.open(CACHE)).match(keyOf(path), ANY) : undefined;

self.addEventListener("install", e => e.waitUntil(saveAll(SHELL).then(missed => { if (missed) throw new Error(missed + " files missing"); return self.skipWaiting(); })));

self.addEventListener("activate", e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), keep = new Set(Object.keys(FILES).map(p => encodeURI(keyOf(p))));
  for (const l of Object.keys(GROUPS)) keep.add(markOf(l));
  for (const req of await cache.keys()) if (!keep.has(req.url)) await cache.delete(req);
  await self.clients.claim();
})()));

// pages that had to be opened from the saved copy: their code comes from the saved copy too, so old and new never mix
const offline = new Set();

self.addEventListener("message", e => {
  const m = e.data || {}; if (m.type !== "save") return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    if (GROUPS[m.page]) { if (!await saveAll(GROUPS[m.page])) await cache.put(markOf(m.page), new Response("saved")); }
    // after a new upload: top up the levels this phone already had
    else if (m.page === "") for (const l of Object.keys(GROUPS)) if (await cache.match(markOf(l))) await saveAll(GROUPS[l]);
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const path = pathOf(req.url); if (path === null) return;
  if (req.mode === "navigate") { e.respondWith(openPage(e, path)); return; }
  if (!(path in FILES)) return;
  e.respondWith(isCode(path) ? code(e, path) : picture(e, path));
});

async function openPage(e, path) {
  const bare = path !== "" && !path.endsWith("/"); if (bare) path += "/";
  const have = await saved(path), id = e.resultingClientId;
  try {
    const res = await (have ? Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(() => no(new Error("slow")), PATIENCE))]) : fetch(e.request));
    if (res.ok || res.type === "opaqueredirect" || !have) return res;
  } catch (_) { /* no connection, or a very slow one */ }
  if (have && bare) return Response.redirect(BASE + path);   // the slash matters: the level's files are found from it
  if (have) { if (id) offline.add(id); return have; }
  return (await saved("app/offline/")) || Response.error();
}
async function code(e, path) {
  const have = await saved(path);
  if (have && offline.has(e.clientId)) return have;
  try { const res = await fetch(e.request, { cache: "no-cache" }); if (good(res, path) || !have) return res; } catch (err) { if (!have) throw err; }
  return have;
}
async function picture(e, path) {
  const have = await saved(path); if (have) return have;
  const res = await fetch(e.request);
  if (good(res, path) && res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(keyOf(path), copy)).catch(() => {})); }
  return res;
}
