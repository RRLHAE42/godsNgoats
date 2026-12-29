// Dec 29, Kelly: "can you make the sirens different colors, please?" Recolors Kelly's own Siren, every pose, line for line. Her files are only read.
// node tools/recolor-siren.cjs   writes persephone/art/clean/siren-<color>/<pose>.png. AI assumption: the colors.
const { createCanvas, loadImage } = require(process.env.CANVAS || '/opt/node-tools/node_modules/@napi-rs/canvas'), fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '../persephone/art/clean'), poses = ['idle', 'wander-a', 'wander-b', 'sing', 'chomp', 'eat'];
// feathers: hue to land on, how much of its range to keep, saturation; hair: hue, saturation, a lift for the light parts
const COLORS = { violet: { feather: [276, .35, .78, -.06], hair: [335, .72, 1.75] }, blue: { feather: [208, .35, .9, -.03], hair: [47, .82, 2.05] } };
const toHsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const a = Math.max(r, g, b), i = Math.min(r, g, b), d = a - i, l = (a + i) / 2; let h = 0; if (d) h = a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l, a ? d / a : 0]; };
const toRgb = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [r, g, b].map(v => Math.round((v + m) * 255)); };
const ease = (v, a, b) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
(async () => { for (const [name, C] of Object.entries(COLORS)) { fs.mkdirSync(path.join(dir, 'siren-' + name), { recursive: true }); for (const pose of poses) {
  const im = await loadImage(path.join(dir, `siren-${pose}.png`)), cv = createCanvas(im.width, im.height), x = cv.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, im.width, im.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const [h, s, l, v] = toHsl(p[i], p[i + 1], p[i + 2]); let k = 0, to = null;
    if (h > 15 && h < 62) { k = ease(v, h < 24 ? .66 : .5, h < 24 ? .8 : .66) * ease(h, 15, 20) * ease(p[i], 60, 120); const c = C.feather; to = toRgb((c[0] + (h - 34) * -c[1] + 360) % 360, Math.min(1, s * c[2]), Math.max(0, l + c[3])); if (k < 1 && l > .8) { k = Math.max(k, .35 * ease(v, .04, .2) * ease(h, 34, 44)); } }   // feathers and legs; her skin is paler, so it stays
    else if (h > 150 && h < 215) { k = ease(v, .3, .45) * ease(Math.max(p[i + 1], p[i + 2]), 24, 48); const c = C.hair; to = toRgb(c[0] - (c[0] < 60 ? (1 - Math.min(1, l * 3.2)) * 14 : 0), c[1], Math.min(.86, l * c[2])); }   // hair
    if (k > 0) for (let j = 0; j < 3; j++) p[i + j] = Math.round(p[i + j] * (1 - k) + to[j] * k); }
  x.putImageData(d, 0, 0); fs.writeFileSync(path.join(dir, 'siren-' + name, pose + '.png'), cv.toBuffer('image/png')); } } })();
