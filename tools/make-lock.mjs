// Makes the private folder where Kelly sets the password for the friends' downloads (Dec 29).
// Kelly (Dec 29, 3:06 PM, by voice): "make the downloads password protected with a ask for the password if so that only people I allow can download it."
//   node tools/make-lock.mjs <the finished site's zip> <new folder> --iphone <zip> [--android <apk>] --upload <name of the file it will make> [--trial 1]
// The folder holds "Set the password.html" and parts/. Kelly opens the page, types a password only Kelly knows, and gets the whole website zip with the games
// locked inside. The plain games are only in this private folder: never in the site, the repo or an upload. No password is made up, asked for or kept here.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { execFileSync as run } from "node:child_process"; import { fileURLToPath } from "node:url";
const HERE = path.join(path.dirname(fileURLToPath(import.meta.url)), "lock"), args = process.argv.slice(2), opt = {}, pos = []; for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[++i]; else pos.push(args[i]);
const [SITE, OUT] = pos, stop = m => { console.error("STOPPED: " + m); process.exit(1); }; if (!OUT || !opt.upload || !(opt.iphone || opt.android)) stop("give the site's zip, a new folder, --upload and --iphone or --android"); if (fs.existsSync(OUT)) stop("the folder is already there");
const inside = run("unzip", ["-Z1", SITE], { maxBuffer: 1 << 26 }).toString().trim().split("\n"); for (const f of ["index.html", "_headers", "friends/index.html", "friends/lock.js", "friends/friends.js"]) if (!inside.includes(f)) stop("the site has no " + f);
if (inside.some(f => /\.(zip|apk|ipa|aab|locked)$/i.test(f) || f === "friends/locked.json")) stop("the site already holds a download");
fs.mkdirSync(OUT + "/parts", { recursive: true }); const STEP = 3 << 18;
const part = (file, name) => { const b = fs.readFileSync(file), c = []; for (let i = 0; i < b.length; i += STEP) c.push(b.subarray(i, i + STEP).toString("base64")); fs.writeFileSync(`${OUT}/parts/${name}`, `PART(${JSON.stringify(name)},${JSON.stringify(c)});\n`); return { part: name, size: b.length, sha: crypto.createHash("sha256").update(b).digest("hex") }; };
const files = [["iphone", "application/zip"], ["android", "application/vnd.android.package-archive"]].filter(([id]) => opt[id]).map(([id, type]) => { const f = opt[id]; if (fs.statSync(f).size + 16 > 25 * 1048576) stop(path.basename(f) + " is too big for Cloudflare: 25 MiB a file"); return { id, name: path.basename(f), type, ...part(f, id + ".js") }; });
fs.writeFileSync(OUT + "/parts/have.js", "window.HAVE = " + JSON.stringify({ upload: opt.upload, trial: !!opt.trial, site: part(SITE, "site.js"), files }) + ";\n");
for (const f of ["lock.js", "zip.js", "set-password.js"]) fs.copyFileSync(`${HERE}/${f}`, `${OUT}/parts/${f}`); fs.copyFileSync(HERE + "/set-password.html", OUT + "/Set the password.html");
console.log(`${OUT}: ${files.map(f => f.name).join(", ")}; it will make ${opt.upload}`);
