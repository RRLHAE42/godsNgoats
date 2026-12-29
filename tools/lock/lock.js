// The lock on the friends' downloads (Dec 29). Shared by Kelly's private page (tools/lock/set-password.html) and the friends' page (tools/lock/friends.html).
// The site is only files, so a password box that hides a link would protect nothing. Each download is encrypted (AES-GCM, 256 bits) with a key made from
// the password (PBKDF2, SHA-256, 2,000,000 rounds), in the browser. The password is never stored or sent, by either page.
window.LOCK = (() => {
  const ROUNDS = 2000000, MIN = 16, enc = new TextEncoder(), WORD = "Gods N Goats downloads";
  const b64 = a => btoa(String.fromCharCode(...new Uint8Array(a))), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), rnd = n => crypto.getRandomValues(new Uint8Array(n));
  // Capitals and extra spaces don't count, and neither do the curly quotes and long dashes that phones put in by themselves
  const plain = s => s.normalize("NFKC").toLowerCase().replace(/[\u2018\u2019\u02bc`]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, " ").trim();
  // Why a password is too weak, or "" when it will do. A locked file can be copied and guessed at for years, so short ones are refused.
  const weak = s => {
    const p = plain(s), n = [...p].length; if (!n) return "Type a password.";
    if (n < MIN) return `Make it longer: ${MIN - n} more ${MIN - n === 1 ? "letter" : "letters"} at least.`;
    const rest = p.replace(/password|persephone|cerberus|fainting|shepherd|goattilt|friends|goats|kelly|hades|games?|goat|gods?|tilt|maze|qwerty\w*|abcdef\w*|0?123456\d*|\bn\b/g, "").replace(/[^\p{L}\p{N}]/gu, "");
    if ([...rest].length < 10) return "Too easy to guess: leave out words from the game, and add words that have nothing to do with it.";
    if (new Set(rest).size < 7 || /^(.{1,8}?)\1+$/.test(rest)) return "Too easy to guess: it repeats itself.";
    if (/^\d+$/.test(rest) && n < 24) return "Too easy to guess: use words, not only numbers.";
    return "";
  };
  const key = async (password, salt, rounds) => crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds }, await crypto.subtle.importKey("raw", enc.encode(plain(password)), "PBKDF2", false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const shut = async (k, bytes, name) => { const iv = rnd(12); return { iv, data: new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(name) }, k, bytes)) }; };
  const open = async (k, iv, data, name) => new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv, additionalData: enc.encode(name) }, k, data));
  // files: [{ id, name, type, bytes }] -> { list: what the friends' page reads, files: [{ path, bytes }] }
  async function lock(password, files, say = () => {}) {
    const why = weak(password); if (why) throw new Error(why);
    const salt = rnd(16), k = await key(password, salt, ROUNDS), test = await shut(k, enc.encode(WORD), "check"), out = [], list = { v: 1, rounds: ROUNDS, salt: b64(salt), check: { iv: b64(test.iv), data: b64(test.data) }, files: [] };
    for (const f of files) {
      say(f); const s = await shut(k, f.bytes, f.name), path = `${f.id}-${[...s.iv.slice(0, 5)].map(x => x.toString(16).padStart(2, "0")).join("")}.locked`;   // a new name each time, so an old copy is never paired with a new password
      const back = await open(k, s.iv, s.data, f.name); if (back.length !== f.bytes.length || back.some((x, i) => x !== f.bytes[i])) throw new Error("the locked copy doesn't open again");
      list.files.push({ id: f.id, name: f.name, type: f.type, size: f.bytes.length, iv: b64(s.iv), path }); out.push({ path, bytes: s.data });
    }
    return { list, files: out };
  }
  // the key when the password is right, null when it's wrong
  async function unlock(password, list) { const k = await key(password, un64(list.salt), list.rounds); try { await open(k, un64(list.check.iv), un64(list.check.data), "check"); return k; } catch (_) { return null; } }
  const file = (k, f, data) => open(k, un64(f.iv), data, f.name);
  function save(bytes, name, type) { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([bytes], { type })); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 600000); }
  return { MIN, weak, lock, unlock, file, save, can: () => !!(window.crypto && crypto.subtle) };
})();
