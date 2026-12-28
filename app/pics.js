// A level's pictures travel together in one file, <level>/pictures.js, so an upload stays under Cloudflare's limit of 1,000
// files by drag and drop (tools/pack-pictures.mjs makes them, Dec 28). The level's own code still asks for "art/goat.png";
// this hands it the picture from the pack. A picture that isn't in the pack loads from its own address, as before.
(() => {
  const P = Object.create(null), D = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src"), asked = new WeakMap();
  Object.defineProperty(HTMLImageElement.prototype, "src", { configurable: true, enumerable: true,
    get() { return asked.get(this) || D.get.call(this); },   // the address it asked for: the levels compare it
    set(v) { const k = String(v), d = P[k]; if (d) asked.set(this, new URL(k, document.baseURI).href); else asked.delete(this); D.set.call(this, d || v); } });
  const done = () => { document.querySelectorAll("img[data-pic]").forEach(i => { i.src = i.dataset.pic; i.removeAttribute("data-pic"); }); document.documentElement.classList.remove("getting"); };
  window.GNG_PICS = o => { Object.assign(P, o); done(); };
  window.GNG_PICS.missing = done;
})();
