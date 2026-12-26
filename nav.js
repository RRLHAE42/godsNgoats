// The Menu button on every level: pick a different god, or go back to the main menu.
// Kelly (Dec 25): "You should be able to pick a different god and go back to the main menu from any level".
// AI assumptions: "main menu" is the game's own menu at /play/; the level pauses while this is open.
// Loads before each level's own scripts. To add a god, add a line here and to the menu in gods/index.html.
(() => {
  const GODS = [
    ["persephone", "Persephone", "persephone"], ["pan", "Pan", "pan"], ["hades", "Hades", "hades"], ["dionysus", "Dionysus", "dionysus"], ["athena", "Athena", "athena"], ["cernunnos", "Cernunnos", "cern"],
    ["tapio", "Tapio", "tapio"], ["pachamama", "Pachamama", "pachamama"], ["sobek", "Sobek", "sobek"],
    ["baal", "Baal", "baal", 1], ["ahpuch", "Ah Puch", "ahpuch", 1], ["ganesha", "Ganesha", "", 1], ["brahma", "Brahma", "", 1],
    ["vishnu", "Vishnu", "", 1], ["shiva", "Shiva", "", 1], ["rama", "Rama", "", 1], ["hanuman", "Hanuman", "", 1],
    ["ravana", "Ravana", "", 1], ["durga", "Durga", "", 1], ["krishna", "Krishna", "", 1],
    ["anubis", "Anubis", "", 1], ["ra", "Ra", "", 1], ["isis", "Isis", "", 1], ["set", "Set", "", 1],
    ["inanna", "Inanna", "", 1], ["dumuzi", "Dumuzi", "", 1], ["enki", "Enki", "", 1]
  ];
  // Where "Main menu" goes. In the repo the menu is gods/; upload folders and test pages put it at the root and set this to "../".
  const MENU = "../gods/";
  const here = location.pathname.split("/").filter(p => p && p !== "index.html").pop();
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const css = make("style");
  css.textContent = `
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
