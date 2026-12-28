// Player mode (Dec 26). Kelly said yes to: "hide our working notes on the level pages in the next upload".
// Visitors see how to play; the team's working notes (Kelly's rule / AI assumption labels, "to draw" lists,
// test-build captions, placeholder notes) stay in the source and are only hidden on the page.
// Add ?notes=1 to any level address to see the notes again (kept for this browser tab); ?notes=0 hides them.
// AI assumption: player mode is the default, so every upload and test page made from this branch is a player build.
(() => {
  let notes = false;
  try {
    const q = new URLSearchParams(location.search).get("notes");
    if (q !== null) sessionStorage.setItem("gngNotes", q === "0" ? "" : "1");
    notes = !!sessionStorage.getItem("gngNotes");
  } catch (_) { notes = /[?&]notes=(?!0)/.test(location.search); }
  const PLAYER = !notes;
  window.GNG_PLAYER = PLAYER;

  // Sentences that are about how we built the level, not how to play it.
  const DEV = /Kelly|\bAI\b|assumption|placeholder|stand-in|stand in for|stands in\b|'s stand in\b|they\/them|she\/her|he\/him|borrowed|Figma|\bdrew\b|\bdrawings?\b|to draw|is drawing|this build|test build|first pass|\bspec\b|terrain pack|shared engine|the symbol is|\bpage\b|in progress|named the art/i;
  const FIX = [
    [/,? and she drew how they eat in the water and on land/g, ""],
    [/,? from (?:her|his|the) spec(?: page)?/g, ""],
    [/ \(your count\)/g, ""],
    [/Dionysus is a they\/them god\. They have a standing pose, a walking pose and a power pose\. When they strike/g, "When Dionysus strikes"],
    [/"Kick Ravana's butt to clear the level":/g, "Kick Ravana's butt to clear the level:"],
    [/\bGround,? from the shared terrain pack:\s*/gi, "Ground: "],
    [/^Ground from the shared terrain pack:\s*/i, "Ground: "]
  ];
  function clean(t) {
    if (t == null) return t;
    let s = String(t);
    for (const [re, to] of FIX) s = s.replace(re, to);
    // source labels: "Kelly's rule:", "AI assumption:", "AI assumption (spec):", "AI assumption, the mazes:" ...
    s = s.replace(/\b(?:AI assumptions?|Kelly's rules?)(?:\s*\([^()]*\))?(?:,[^:.()]{0,50})?:\s*/g, "");
    // notes in brackets: "(AI assumption)", "(Kelly's rule)", "(AI assumption, from the spec)"
    s = s.replace(/\s*\([^()]*(?:Kelly|\bAI\b|assumption|\bspec\b|placeholder)[^()]*\)/gi, "");
    const parts = s.replace(/([.!?])\s+/g, "$1\u0000").split("\u0000").filter(p => p && !DEV.test(p));
    s = parts.join(" ").replace(/\s{2,}/g, " ").trim();
    return s.replace(/(^|[.!?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bThree new ((?:[a-z]+ )?)mazes, made for this level\./gi, "Three $1mazes.");
  }
  window.GNG_clean = t => PLAYER ? clean(t) : t;
  if (!PLAYER) return;

  document.documentElement.classList.add("player");
  const css = document.createElement("style");
  css.textContent = "html.player .dev,html.player .chip.ph{display:none!important}html.player #controlsNote:empty{display:none}";
  document.head.append(css);
  document.title = document.title.replace(/\s*\(placeholder\)/i, "");

  // Build captions: the note under the playfield. The engines write the controls into it after Play.
  const note = document.getElementById("controlsNote");
  if (note) { note.dataset.notes = note.textContent; note.textContent = ""; }

  // The rule list: each item is copied without its source label; items only about art or the build are left out.
  // The original items stay in the page, hidden.
  document.querySelectorAll("details").forEach(d => {
    const sum = d.querySelector("summary");
    if (sum && /plays/i.test(sum.textContent)) { sum.dataset.notes = sum.textContent; sum.textContent = "How this level plays"; }
    let kept = 0;
    d.querySelectorAll("li").forEach(li => {
      li.classList.add("dev");
      const raw = li.textContent.trim();
      if (/^(Still to draw|Placeholder|PLACEHOLDERS?)\b/i.test(raw)) return;
      const c = clean(raw);
      if (!c) return;
      const p = document.createElement("li"); p.className = "play"; p.textContent = c; li.after(p); kept++;
    });
    if (!kept) d.classList.add("dev");
  });

  // Text the engines write while you play (the goal chip, messages, the intro and end cards).
  const IDS = ["ovRule", "ovGoal", "ovText", "controlsNote", "msg", "goal"];
  const tidy = el => {
    if (!el) return;
    if (el.children.length) {   // keep markup such as <b>: clean each text piece
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) { if (!DEV.test(n.nodeValue) && !/\(/.test(n.nodeValue)) continue; const lead = /^\s/.test(n.nodeValue) ? " " : "", c = clean(n.nodeValue); if (n.nodeValue !== lead + c) n.nodeValue = c ? lead + c : ""; }
    } else { const c = clean(el.textContent); if (c !== el.textContent.trim()) el.textContent = c; }
  };
  const pick = () => [...IDS.map(id => document.getElementById(id)), ...document.querySelectorAll("#overlay .small")];
  pick().forEach(tidy);
  const mo = new MutationObserver(() => { mo.disconnect(); pick().forEach(tidy); watch(); });
  const watch = () => pick().forEach(el => el && mo.observe(el, { childList: true, characterData: true, subtree: true }));
  watch();
})();

// The Menu button on every level: pick a different god, or go back to the main menu.
// Kelly (Dec 25): "You should be able to pick a different god and go back to the main menu from any level".
// AI assumptions: "main menu" is the game's own menu at /play/; the level pauses while this is open.
// Dec 27: .chip[hidden] really hides (levels without seasons showed "Summer 0:NaN"; the same fix as app/app.css, for pages without the app layer).
// Loads before each level's own scripts. To add a god, add a line here and to the menu in gods/index.html.
(() => {
  const GODS = [
    ["persephone", "Persephone", "persephone"], ["pan", "Pan", "pan"], ["pan-v2", "Pan (version 2)", "pan"], ["hades", "Hades", "hades"], ["hades-v2", "Hades (version 2)", "hades"], ["dionysus", "Dionysus", "dionysus"], ["dionysus-v2", "Dionysus (version 2)", "dionysus"], ["athena", "Athena", "athena"], ["athena-v2", "Athena (version 2)", "athena"], ["hera", "Hera", "", 1], ["hera-v2", "Hera (version 2)", "hera"], ["circe-v2", "Circe (version 2)", "circe"], ["phanes-v2", "Phanes (version 2)", "phanes"], ["amalthea-v2", "Amalthea (version 2)", "amalthea"], ["nike-v2", "Nike (version 2)", "nike"], ["selene-v2", "Selene (version 2)", ""], ["cernunnos", "Cernunnos", "cern"],
    ["tapio", "Tapio", "tapio"], ["pachamama", "Pachamama", "pachamama"], ["sobek", "Sobek", "sobek"],
    ["baal", "Baal", "baal", 1], ["ahpuch", "Ah Puch", "ahpuch", 1], ["ganesha", "Ganesha", "", 1], ["brahma", "Brahma", "", 1],
    ["vishnu", "Vishnu", "", 1], ["shiva", "Shiva", "", 1], ["rama", "Rama", "", 1], ["hanuman", "Hanuman", "", 1],
    ["ravana", "Ravana", "", 1], ["durga", "Durga", "", 1], ["krishna", "Krishna", "", 1],
    ["anubis", "Anubis", "", 1], ["ra", "Ra", "", 1], ["isis", "Isis", "", 1], ["set", "Set", "", 1],
    ["inanna", "Inanna", "", 1], ["dumuzi", "Dumuzi", "", 1], ["enki", "Enki", "", 1],
    ["sobek-v2", "Sobek (version 2)", "sobek"],
    ["anubis-v2", "Anubis (version 2)", "anubis", 1],
    ["ra-v2", "Ra (version 2)", "ra", 1],
    ["isis-v2", "Isis (version 2)", "isis", 1],
    ["set-v2", "Set (version 2)", "set", 1],
    ["baal-v2", "Baal (version 2)", "baal", 1],
    ["inanna-v2", "Inanna (version 2)", "inanna", 1],
    ["dumuzi-v2", "Dumuzi (version 2)", "dumuzi", 1],
    ["enki-v2", "Enki (version 2)", "enki", 1],
    ["cernunnos-v2", "Cernunnos (version 2)", "cernunnos"],
    ["morrigan-v2", "The Morrigan", "morrigan", 1],
    ["brigid-v2", "Brigid", "brigid", 1],
    ["tapio-v2", "Tapio (version 2)", "tapio"],
    ["mielikki-v2", "Mielikki", "mielikki", 1],
    ["louhi-v2", "Louhi", "louhi", 1],
    ["thor-v2", "Thor", "thor", 1],
    ["odin-v2", "Odin", "odin", 1],
    ["loki-v2", "Loki", "loki", 1],
    ["freyja-v2", "Freyja", "freyja", 1],
    ["veles-v2", "Veles", "veles", 1],
    ["perun-v2", "Perun", "perun", 1],
    ["mokosh-v2", "Mokosh", "mokosh", 1],
    ["babayaga-v2", "Baba Yaga", "babayaga", 1],
    ["ganesha-v2", "Ganesha (version 2)", "ganesha", 1],
    ["brahma-v2", "Brahma (version 2)", "brahma", 1],
    ["vishnu-v2", "Vishnu (version 2)", "vishnu", 1],
    ["shiva-v2", "Shiva (version 2)", "shiva", 1],
    ["rama-v2", "Rama (version 2)", "rama", 1],
    ["hanuman-v2", "Hanuman (version 2)", "hanuman", 1],
    ["ravana-v2", "Ravana (version 2)", "ravana", 1],
    ["durga-v2", "Durga (version 2)", "durga", 1],
    ["krishna-v2", "Krishna (version 2)", "krishna", 1],
    ["pachamama-v2", "Pachamama (version 2)", "pachamama"],
    ["inti-v2", "Inti", "inti", 1],
    ["mamakilla-v2", "Mama Killa", "mamakilla", 1],
    ["ahpuch-v2", "Ah Puch (version 2)", "ahpuch", 1],
    ["quetzalcoatl-v2", "Quetzalcoatl", "quetzalcoatl", 1],
    ["ixchel-v2", "Ixchel", "ixchel", 1],
    ["tlaloc-v2", "Tlaloc", "tlaloc", 1],
    ["tezcatlipoca-v2", "Tezcatlipoca", "tezcatlipoca", 1],
    ["raijin-v2", "Raijin", "raijin", 1],
    ["amaterasu-v2", "Amaterasu", "amaterasu", 1],
    ["susanoo-v2", "Susanoo", "susanoo", 1],
    ["zhurong-v2", "Zhurong", "zhurong", 1],
    ["nuwa-v2", "Nuwa", "nuwa", 1],
    ["sunwukong-v2", "Sun Wukong", "sunwukong", 1],
    ["pele-v2", "Pele", "pele", 1],
    ["tangaroa-v2", "Tangaroa", "tangaroa", 1],
    ["maui-v2", "Maui", "maui", 1],
    ["mithra-v2", "Mithra", "mithra", 1],
    ["anahita-v2", "Anahita", "anahita", 1],
    ["simurgh-v2", "Simurgh", "simurgh", 1],
    ["tengri-v2", "Tengri", "tengri", 1],
    ["umay-v2", "Umay", "umay", 1],
    ["oya-v2", "Oya", "oya", 1],
    ["anansi-v2", "Anansi", "anansi", 1],
    ["shango-v2", "Shango", "shango", 1],
    ["ogun-v2", "Ogun", "ogun", 1],
    ["sedna-v2", "Sedna", "sedna", 1],
    ["michael-v2", "Michael", "michael", 1],
    ["gabriel-v2", "Gabriel", "gabriel", 1],
    ["raphael-v2", "Raphael", "raphael", 1],
    ["uriel-v2", "Uriel", "uriel", 1],
    ["kether-v2", "Kether", "kether", 1],
    ["chokmah-v2", "Chokmah", "chokmah", 1],
    ["binah-v2", "Binah", "binah", 1],
    ["chesed-v2", "Chesed", "chesed", 1],
    ["geburah-v2", "Geburah", "geburah", 1],
    ["tiphareth-v2", "Tiphareth", "tiphareth", 1],
    ["netzach-v2", "Netzach", "netzach", 1],
    ["hod-v2", "Hod", "hod", 1],
    ["yesod-v2", "Yesod", "yesod", 1],
    ["malkuth-v2", "Malkuth", "malkuth", 1],
    ["aether-v2", "Aether", "aether", 1],
    ["rhea-v2", "Rhea", "rhea", 1],
    ["cybele-v2", "Cybele", "cybele", 1],
    ["minos-v2", "Minos", "minos", 1],
    ["adonis-v2", "Adonis", "adonis", 1],
    ["phobos-v2", "Phobos", "phobos", 1],
    ["helios-v2", "Helios", "helios", 1],
    ["cronus-v2", "Cronus", "cronus", 1]
  ];
  // Where "Main menu" goes. In the repo the menu is gods/; upload folders and test pages put it at the root and set this to "../".
  const MENU = "../gods/";
  const here = location.pathname.split("/").filter(p => p && p !== "index.html").pop();
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const css = make("style");
  css.textContent = `
.chip[hidden]{display:none!important}
#navOpen{min-height:44px;padding:6px 18px;font-size:16px;order:3}
body.phone #navOpen{min-height:34px;padding:2px 14px;font-size:14px}
body.phone header{align-items:center;flex-wrap:nowrap}
#nav{position:fixed;inset:0;z-index:50;background:rgba(12,26,10,.94);overflow:auto;-webkit-overflow-scrolling:touch;padding:16px max(3vw,12px) 28px}
#nav[hidden]{display:none}
#nav .in{max-width:1000px;margin:0 auto}
#nav .top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px}
#nav h2{font:400 28px/1.1 Marcellus,Georgia,serif;margin:0 auto 0 0;color:#fbf6e6}
#nav a{color:#1d1b18;text-decoration:none}
#nav .main,#nav .keep{display:inline-flex;align-items:center;min-height:44px;padding:6px 18px;border:3px solid #0b0805;border-radius:999px;font:700 16px Inter,system-ui,sans-serif;background:#f2c230}
#nav .keep{background:#fff}
#nav .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
#nav .g{display:flex;align-items:center;gap:10px;min-height:60px;padding:6px 10px;background:#fbf6e6;border:3px solid #0b0805;border-radius:12px;font:700 15px/1.2 Inter,system-ui,sans-serif}
#nav .g img,#nav .g i{width:44px;height:44px;flex:none;object-fit:contain;border-radius:50%;background:#efe6c4}
#nav .g i{background:radial-gradient(circle,#fff4cf 0 40%,#f2c230 42%)}
#nav .g small{display:block;font-weight:600;font-size:12px;color:#7a4f00}
#nav .g[aria-current]{background:#f2e3a6}
#nav a:focus-visible,#nav button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#nav .logo{height:64px;width:auto;flex:none}
body.phone #nav .logo{height:44px}
.card .brandmark{display:block;width:130px;height:auto;margin:0 0 4px}
body.phone .card .brandmark{width:70px;margin:0 0 2px}
@media(max-width:640px){.card .brandmark{width:90px;margin:0 auto 4px}}`;
  document.head.append(css);

  // Inside our own menu's frame, links leave the frame; inside someone else's page, they stay in it.
  let target = "_self";
  try { if (window.top !== window.self && window.top.location.origin === location.origin) target = "_top"; } catch (_) { /* another site's frame */ }
  const link = (href, cls, text) => { const a = make("a", cls, text); a.href = href; a.target = target; return a; };

  const btn = make("button", "", "Menu"); btn.id = "navOpen"; btn.type = "button";
  btn.setAttribute("aria-label", "Menu: pick a different god"); btn.setAttribute("aria-haspopup", "dialog");
  document.querySelector("header").append(btn);

  const nav = make("div"); nav.id = "nav"; nav.hidden = true;
  nav.setAttribute("role", "dialog"); nav.setAttribute("aria-modal", "true"); nav.setAttribute("aria-label", "Pick a different god");
  const inn = make("div", "in"), top = make("div", "top"), grid = make("div", "grid");
  const keep = make("button", "keep", "Keep playing"); keep.type = "button";
  // Dec 25 branding (Kelly: "use that throughout the site"): the Gods N Goats logo heads the panel
  const logo = make("img", "logo"); logo.src = "../terrain/art/brand/logo-small.png"; logo.alt = "Gods N Goats";
  top.append(logo, make("h2", "", "Pick a god"), link(MENU, "main", "Main menu"), keep);
  for (const [id, name, pic, lofi] of GODS) {
    const a = link("../" + id + "/", "g"), t = make("span", "", name);
    if (pic) { const im = make("img"); im.src = "../" + id + "/art/clean/" + pic + ".png"; im.alt = ""; im.loading = "lazy"; a.append(im); } else a.append(make("i"));
    if (id === here) { a.setAttribute("aria-current", "page"); t.append(make("small", "", "You're here")); }
    else if (lofi) t.append(make("small", "", "Low fidelity"));
    a.append(t); grid.append(a);
  }
  inn.append(top, grid); nav.append(inn);
  // Dec 26: the Menu is an upright page that scrolls like any page; on a phone the game stops turning sideways while it is open
  document.body.append(nav);

  // Android: a full-screen page does not scroll (seen in Chromium), so the Menu leaves full screen and Keep playing goes back to it
  let wasFull = false;
  const full = on => { try {
    if (on) { const g = document.documentElement.requestFullscreen({ navigationUI: "hide" }); if (g && g.then) g.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape")).catch(() => {}); }
    else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  } catch (_) { /* not allowed here */ } };
  const show = on => {
    if (on) { wasFull = !!document.fullscreenElement; if (wasFull) full(false); } else if (wasFull) { wasFull = false; full(true); }
    nav.hidden = !on; window.levelPaused = on;
    document.body.classList.toggle("navopen", on); nav.scrollTop = 0; window.dispatchEvent(new Event("resize"));   // the level's layout() reads navopen
    if (on) keep.focus(); else { btn.blur(); window.dispatchEvent(new Event("levelresume")); }
  };
  btn.addEventListener("click", () => show(true));
  keep.addEventListener("click", () => show(false));
  // While the menu is open, or its button has focus, keys belong to it and not to the game.
  window.addEventListener("keydown", e => {
    if (!nav.hidden) { if (e.key === "Escape") show(false); e.stopPropagation(); }
    else if (e.target === btn && (e.key === "Enter" || e.key === " ")) e.stopPropagation();
  }, true);
  // Coming back with the browser's Back button should not leave the level paused behind the menu.
  window.addEventListener("pageshow", e => { if (e.persisted && !nav.hidden) show(false); });
})();

// "Playing on a TV?" (Dec 27). Kelly: "if it's on screen, it needs to act like a marble track maze. And if it's on TV, your
// controller needs to respond like you're driving a drone through the maze."
// A web page can't tell that an iPhone is mirrored to a TV, so the player says so: a switch on the level's card (phones) and in
// the Menu (everywhere). It is kept on this phone (localStorage gngTV) and read by TERRAIN.steer in terrain/terrain.js.
// AI assumptions: off by default (the phone's own screen, marble); the card's switch shows on touch screens only.
// Dec 27 ("The screen aspect moves the mirroring the whole time"): the On text coaches a gentle, nearly flat sideways hold, so
// iOS doesn't turn the screen (and the TV picture) upright mid-play. AI assumption: that wording.
(() => {
  const KEY = "gngTV";
  const get = () => { try { return localStorage.getItem(KEY) === "1"; } catch (_) { return !!window.GNG_TV; } };
  const set = on => { window.GNG_TV = on; try { if (on) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch (_) { /* this page only */ }
    if (window.TERRAIN && TERRAIN.steer) TERRAIN.steer._tv = on; window.dispatchEvent(new Event("gngtv")); };
  const css = document.createElement("style");
  css.textContent = `
.tvmode{display:flex;align-items:center;gap:10px;min-height:44px;margin:6px 0 4px;padding:4px 12px;border:2px solid #0b0805;border-radius:14px;background:#fbf6e6;color:#1d1b18;font:700 15px/1.3 Inter,system-ui,sans-serif;cursor:pointer;text-align:left}
.tvmode input{width:24px;height:24px;flex:none;margin:0;accent-color:#2c5424}
.tvmode small{display:block;font-weight:500;font-size:13px;color:#4a4036}
.tvmode:focus-within{outline:3px solid #2c5424;outline-offset:2px}
body.phone .card .tvmode{font-size:13px;min-height:40px;padding:2px 10px;margin:4px 0 2px}
body.phone .card .tvmode small{font-size:12px}
#nav .tvmode{margin:0 0 14px;background:#fbf6e6}`;
  document.head.append(css);
  const boxes = [];
  const make = () => {
    const l = document.createElement("label"), i = document.createElement("input"), t = document.createElement("span"), s = document.createElement("small");
    l.className = "tvmode"; i.type = "checkbox"; i.checked = get();
    t.textContent = "Playing on a TV?";
    const say = () => { s.textContent = i.checked ? "On: hold the phone sideways, tipped toward you a little, and tilt gently, like flying a drone. A small tilt is full speed; hold still to stop." : "Off: on the phone's own screen the shepherd rolls like a marble."; };
    say(); t.append(s); l.append(i, t);
    i.addEventListener("change", () => { set(i.checked); for (const b of boxes) { b.i.checked = i.checked; b.say(); } });
    // a tap on the switch is not a tap on the maze
    l.addEventListener("pointerdown", e => e.stopPropagation());
    boxes.push({ i, say }); return l;
  };
  const touch = matchMedia("(pointer: coarse)").matches;
  const pick = document.getElementById("pickLabel");
  if (pick && touch) pick.before(make());
  const top = document.querySelector("#nav .top");
  if (top) top.after(make());
  window.addEventListener("gngtv", () => { const on = get(); for (const b of boxes) { b.i.checked = on; b.say(); } });
})();
