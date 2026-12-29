// Kelly's private page: locks the games with the password typed here and puts them in the finished website zip. It works from a folder on the Mac, with no
// internet. The password stays in the two boxes: it is never stored, sent, shown in a message or put in a file.
(() => {
  const $ = id => document.getElementById(id), say = (t, c) => { $("say").textContent = t; $("say").className = c || ""; }, H = window.HAVE; let busy = false;
  const LIMIT = 25 * 1048576, NAMES = { iphone: "iPhone", android: "Android" };
  $("name").textContent = H.upload; $("has").textContent = `This locks the ${H.files.map(f => NAMES[f.id] || f.id).join(" and ")} ${H.files.length > 1 ? "games" : "game"} and makes one file.` + (H.trial ? " This is a practice copy with stand-in files. Don't upload it." : "");
  const check = () => {
    const a = $("one").value, b = $("two").value, why = LOCK.weak(a), same = a === b;
    $("hint").textContent = a ? why || "That's long enough." : ""; $("hint").className = a && !why ? "good" : a ? "bad" : "";
    $("same").textContent = !b ? "" : same ? "They match." : "They don't match yet."; $("same").className = b && same ? "good" : "bad"; $("go").disabled = busy || !!why || !same;
  };
  for (const id of ["one", "two"]) $(id).addEventListener("input", check); $("show").addEventListener("change", () => { for (const id of ["one", "two"]) $(id).type = $("show").checked ? "text" : "password"; }); check();
  if (!LOCK.can()) { say("This browser can't lock files. Open this page in Chrome instead.", "bad"); for (const id of ["one", "two"]) $(id).disabled = true; }
  const hex = async b => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map(x => x.toString(16).padStart(2, "0")).join("");
  const part = p => new Promise((ok, no) => {   // a file next to this page, as text in a script, because a page opened from a folder may not read its neighbours any other way
    window.PART = async (n, chunks) => { try { const out = new Uint8Array(p.size); let at = 0; for (let i = 0; i < chunks.length; i++) { const s = atob(chunks[i]); for (let k = 0; k < s.length; k++) out[at++] = s.charCodeAt(k); chunks[i] = ""; if (i % 8 === 7) await new Promise(r => setTimeout(r)); } if (at !== p.size || await hex(out) !== p.sha) throw 0; ok(out); } catch (_) { no(new Error("A piece of this folder is damaged. Unzip the folder you were sent again, and open this page from there.")); } };
    const s = document.createElement("script"); s.src = "parts/" + p.part; s.onerror = () => no(new Error("The folder called parts isn't next to this page. Unzip the whole folder you were sent, and open this page from there.")); s.onload = () => s.remove(); document.body.append(s);
  });
  $("form").addEventListener("submit", async e => {
    e.preventDefault(); check(); if ($("go").disabled) return; busy = true; $("go").disabled = true; const word = $("one").value;
    try {
      const files = []; for (const f of H.files) { say(`Reading the ${NAMES[f.id] || f.id} game…`); files.push({ ...f, bytes: await part(f) }); }
      say("Locking the games. This can take a minute…"); await new Promise(r => setTimeout(r, 50));
      const done = await LOCK.lock(word, files, f => say(`Locking the ${NAMES[f.id] || f.id} game…`)); if (done.files.some(f => f.bytes.length > LIMIT)) throw new Error("A locked game is over 25 MB, which Cloudflare won't take.");
      say("Putting the website together…"); const site = await part(H.site);
      const zip = ZIP.add(site, [{ name: "friends/locked.json", bytes: new TextEncoder().encode(JSON.stringify(done.list)) }, ...done.files.map(f => ({ name: "friends/" + f.path, bytes: f.bytes }))]);
      LOCK.save(zip, H.upload, "application/zip"); $("one").value = $("two").value = ""; $("show").checked = false; for (const id of ["one", "two"]) $(id).type = "password"; busy = false; check();
      say(`Done. ${H.upload} is in your Downloads. Go on to step 4.`, "good"); $("next").classList.remove("off"); $("next").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (x) { busy = false; check(); say(x && x.message ? x.message : "Something went wrong. Close this page, open it again and try once more.", "bad"); }
  });
})();
