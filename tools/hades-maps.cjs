// Writes hades-final/maps.js from a maps.json of the Hades maze thread:
//   node tools/hades-maps.cjs <maps.json>                          every map, garden and palace, from one file
//   node tools/hades-maps.cjs <maps.json> --palace <palace.json>   the gardens from the first file, and for Medium and Hard the palace
//                                                                  half (columns 0 to the big doors' column D) from the second
// The level reads its three maps, Cerberus' pen and the hidden carrots from window.HADES_MAPS, so a new set of maps (the furnished
// palace, say) is this one step. New letters go in window.PIECES (levels.js): say whether each is walked past, blocks or is pushed,
// and give a picture and its size in squares. This tool lists any letter the maps use that PIECES doesn't know yet.
const fs = require('fs'), path = require('path'), vm = require('vm');
const args = process.argv.slice(2), src = args[0], pi = args.indexOf('--palace'), palSrc = pi > 0 ? args[pi + 1] : null;
if (!src || (pi > 0 && !palSrc)) { console.error('usage: node tools/hades-maps.cjs <maps.json> [--palace <palace maps.json>]'); process.exit(1); }
const m = JSON.parse(fs.readFileSync(src, 'utf8'));
for (const k of ['Easy', 'Medium', 'Hard']) { const r = m.maps[k]; if (!Array.isArray(r) || r.some(x => x.length !== r[0].length)) throw new Error('map ' + k + ' is not a list of rows of one length'); }
const doorCol = rows => Math.max(...rows.map(r => r.indexOf('D')));
if (palSrc) {   // drop in the new palace squares: same height, and the big doors in the same column, so the garden, pen and carrots keep their squares
  const pm = JSON.parse(fs.readFileSync(palSrc, 'utf8'));
  for (const k of ['Medium', 'Hard']) {
    const g = m.maps[k], p = pm.maps[k]; if (!p) throw new Error('no ' + k + ' map in ' + palSrc);
    const dg = doorCol(g), dp = doorCol(p);
    if (p.length !== g.length || dg !== dp || dg < 1) throw new Error(`${k}: the new palace must be ${g.length} rows tall with its big doors (D) in column ${dg} (it has ${p.length} rows, doors in ${dp}). Otherwise send the whole map in one maps.json.`);
    m.maps[k] = g.map((row, y) => p[y].slice(0, dg + 1) + row.slice(dg + 1));
    const ph = (pm.hidden || {})[k] || {};
    for (const sq of Object.keys(m.hidden[k])) if (+sq.split(',')[0] <= dg) delete m.hidden[k][sq];   // the old palace's carrots go
    for (const [sq, what] of Object.entries(ph)) if (+sq.split(',')[0] <= dg) m.hidden[k][sq] = what;   // carrots under the new palace's walls
    if (pm.persephoneThenHades && pm.persephoneThenHades[k]) m.persephoneThenHades[k] = pm.persephoneThenHades[k];
    if (pm.key) m.key = Object.assign({}, m.key, pm.key);
    console.log(`${k}: palace columns 0 to ${dg} from ${path.basename(path.dirname(palSrc))}`);
  }
}
const keep = { key: m.key, maps: m.maps, dogPen: m.dogPen, hidden: m.hidden, persephoneThenHades: m.persephoneThenHades, time: m.time, alone: m.alone, together: m.together };
const out = path.join(__dirname, '../hades-final/maps.js');
const from = path.basename(path.dirname(src)) + '/maps.json' + (palSrc ? ', palace of Medium and Hard from ' + path.basename(path.dirname(palSrc)) + '/maps.json' : '');
fs.writeFileSync(out, `// Hades' final mazes, from ${from} (the Hades maze thread). Made by tools/hades-maps.cjs: don't edit by hand.\n` +
  `// Column, row, both counted from 0 at the top left. dogPen: Cerberus' pen, its doghouse, where he guards, and its fence (on the squares' edges).\n` +
  `window.HADES_MAPS = ${JSON.stringify(keep, null, 1)};\n`);
console.log('wrote', out);
// which letters don't have a piece yet (levels.js window.PIECES)
const win = { HADES_MAPS: keep }; win.window = win; vm.createContext(win);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../hades-final/levels.js'), 'utf8'), win);
const unknown = new Set(); for (const k of Object.keys(m.maps)) for (const r of m.maps[k]) for (const c of r) if (!win.PIECES[c]) unknown.add(c);
if (unknown.size) console.log('NEW LETTERS without a piece in levels.js window.PIECES: ' + [...unknown].join(' ') + '  (add each: pass walk|block|push|hop|lake|mud|shrine|pen, and art + size for a picture)');
else console.log('every letter has a piece');
