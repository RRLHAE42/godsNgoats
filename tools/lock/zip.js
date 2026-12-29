// Adds files to a finished zip without touching what's in it (Dec 29). Only for Kelly's private page. The added files are locked, so they're stored as they are.
window.ZIP = (() => {
  const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function add(zip, files) {
    const v = new DataView(zip.buffer, zip.byteOffset, zip.byteLength); let e = zip.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("the site's zip is damaged");
    const count = v.getUint16(e + 10, true), size = v.getUint32(e + 12, true), at = v.getUint32(e + 16, true), dir = zip.subarray(at, at + size), have = new Set(), dec = new TextDecoder(); if (v.getUint32(at, true) !== 0x02014b50) throw new Error("the site's zip is damaged");
    for (let i = 0, p = at; i < count; i++) { const n = v.getUint16(p + 28, true); have.add(dec.decode(zip.subarray(p + 46, p + 46 + n))); p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
    const d = new Date(), time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, day = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate(), parts = [zip.subarray(0, at)], heads = []; let pos = at;
    for (const f of files) {
      if (have.has(f.name)) throw new Error(f.name + " is already in the site"); const name = new TextEncoder().encode(f.name), c = crc(f.bytes), h = new Uint8Array(30 + name.length), w = new DataView(h.buffer), g = new Uint8Array(46 + name.length), x = new DataView(g.buffer);
      const both = (y, o) => { y.setUint16(o, 10, true); y.setUint16(o + 2, 0, true); y.setUint16(o + 4, 0, true); y.setUint16(o + 6, time, true); y.setUint16(o + 8, day, true); y.setUint32(o + 10, c, true); y.setUint32(o + 14, f.bytes.length, true); y.setUint32(o + 18, f.bytes.length, true); y.setUint16(o + 22, name.length, true); };
      w.setUint32(0, 0x04034b50, true); both(w, 4); h.set(name, 30); x.setUint32(0, 0x02014b50, true); x.setUint16(4, 0x031e, true); both(x, 6); x.setUint32(38, 0o100644 * 65536, true); x.setUint32(42, pos, true); g.set(name, 46);
      parts.push(h, f.bytes); heads.push(g); pos += h.length + f.bytes.length;
    }
    const more = heads.reduce((n, g) => n + g.length, 0), end = new Uint8Array(22), z = new DataView(end.buffer); z.setUint32(0, 0x06054b50, true); z.setUint16(8, count + files.length, true); z.setUint16(10, count + files.length, true); z.setUint32(12, size + more, true); z.setUint32(16, pos, true);
    const all = [...parts, dir, ...heads, end], out = new Uint8Array(all.reduce((n, b) => n + b.length, 0)); let o = 0; for (const b of all) { out.set(b, o); o += b.length; } return out;
  }
  return { add };
})();
