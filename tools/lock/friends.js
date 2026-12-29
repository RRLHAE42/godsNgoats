// The friends' page: asks for the password, opens the locked files in this browser, saves them. Nothing typed here is stored or sent.
(() => {
  const $ = id => document.getElementById(id), say = (t, c) => { $("say").textContent = t; $("say").className = c || ""; };
  const HOW = { iphone: ["Download for iPhone", "Open this page on a Mac. The game goes on the phone with Xcode."], android: ["Download for Android", "Open this page on the Android phone itself."] };
  let list = null, busy = false;
  const mb = n => (n / 1e6).toFixed(n < 1e6 ? 2 : 0) + " MB";
  async function start() {
    if (!LOCK.can()) { $("form").hidden = true; return say("This browser can't unlock the downloads. Open the page in Chrome or Safari.", "bad"); }
    try { const r = await fetch("locked.json", { cache: "no-store" }); if (r.status === 404) { $("form").hidden = true; return say("The downloads aren't here yet."); } if (!r.ok) throw 0; list = await r.json(); }
    catch (_) { list = null; say("The page couldn't load. Check your connection and open it again.", "bad"); }
  }
  const ready = start();
  $("show").addEventListener("change", () => { $("word").type = $("show").checked ? "text" : "password"; });
  $("form").addEventListener("submit", async e => {
    e.preventDefault(); if (busy) return; await ready; if (!list) await start(); if (!list) return;
    if (!$("word").value.trim()) { say("Type the password first.", "bad"); return $("word").focus(); }
    busy = true; $("go").disabled = true; say("Checking the password…"); await new Promise(r => setTimeout(r, 30));
    const key = await LOCK.unlock($("word").value, list).catch(() => null); busy = false; $("go").disabled = false;
    if (!key) { say("That password doesn't work. Check the spelling and try again. Capital letters don't matter.", "bad"); $("word").focus(); return $("word").select(); }
    $("word").value = ""; $("form").hidden = true; say(""); $("files").hidden = false;
    for (const f of list.files) { const b = document.createElement("button"), [name, how] = HOW[f.id] || [f.name, ""], s = document.createElement("small"); b.className = "get"; b.type = "button"; b.id = "get-" + f.id; b.textContent = name; s.textContent = `${how} ${mb(f.size)}.`; b.append(s); b.addEventListener("click", () => get(key, f, name)); $("files").append(b); }
    $("files").querySelector("button").focus();
  });
  async function get(key, f, name) {
    if (busy) return; busy = true;
    try {
      say(`${name}: getting it…`); const r = await fetch(f.path, { cache: "no-store" }); if (!r.ok) throw new Error("fetch");
      const data = new Uint8Array(f.size + 16); let at = 0, shown = 0;
      if (r.body && r.body.getReader) { const g = r.body.getReader(); for (;;) { const { done, value } = await g.read(); if (done) break; if (at + value.length > data.length) throw new Error("size"); data.set(value, at); at += value.length; const p = Math.floor(at / data.length * 100); if (p >= shown + 5) say(`${name}: ${shown = p}%`); } }
      else { const all = new Uint8Array(await r.arrayBuffer()); if (all.length !== data.length) throw new Error("size"); data.set(all); at = all.length; }
      if (at !== data.length) throw new Error("size"); say(`${name}: opening it…`); LOCK.save(await LOCK.file(key, f, data), f.name, f.type);
      say(`Your browser is saving ${f.name}. Look in your downloads.`, "good");
    } catch (_) { say("The download stopped. Check your connection and tap the button again.", "bad"); }
    busy = false;
  }
})();
