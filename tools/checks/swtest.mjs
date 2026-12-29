import fs from "node:fs"; import vm from "node:vm"; import path from "node:path";
const SITE=(process.argv[2]||"/home/user/pwa/work/site"), ORIGIN="https://game.test";
const G = fs.existsSync(SITE + "/play/pan") && fs.existsSync(SITE + "/play/pan/levels.js") ? "pan" : "circe", PIC = fs.existsSync(SITE + "/play/pan/art/clean/pan.png") ? "pan/art/clean/pan.png" : "v2/terrain/art/lava.png";   // the small live site has no Pan
let online=true, slow=false, hits=[]; const type=f=>({".html":"text/html",".js":"text/javascript",".css":"text/css",".png":"image/png",".svg":"image/svg+xml",".woff2":"font/woff2",".webmanifest":"application/manifest+json"}[path.extname(f)]||"application/octet-stream");
let over={};
async function net(r){ const u=new URL(typeof r==="string"?r:r.url); hits.push(u.pathname); if(!online) throw new TypeError("offline"); if(slow) await new Promise(s=>setTimeout(s,9000)); let p=decodeURI(u.pathname); if(over[p]) return new Response(over[p],{headers:{"content-type":type(p.endsWith("/")?"x.html":p)}}); if(p.endsWith(".html")){const x=new Response("",{status:200});Object.defineProperty(x,"redirected",{value:true});return x;} let f=SITE+p; if(p.endsWith("/")) f+="index.html"; if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) return new Response("<html>root",{headers:{"content-type":"text/html"}}); return new Response(fs.readFileSync(f),{headers:{"content-type":type(f)}}); }
const stores={}; class C{constructor(){this.m=new Map()} async match(k){const r=this.m.get(new URL(typeof k==="string"?k:k.url).href);return r&&r.clone()} async put(k,r){this.m.set(new URL(typeof k==="string"?k:k.url).href,r)} async delete(k){return this.m.delete(typeof k==="string"?k:k.url)} async keys(){return [...this.m.keys()].map(url=>({url}))}}
const caches={open:async n=>stores[n]??=new C()};
function boot(src){ const L={}; const self={location:ORIGIN+"/play/sw.js",addEventListener:(t,f)=>L[t]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}}; const T=(f,ms)=>setTimeout(f,ms>1000?50:ms); vm.runInNewContext(src,{self,caches,fetch:net,Response,URL,Set,Promise,setTimeout:T,console,Error,encodeURI,decodeURI,Object,JSON});
 const fire=async(t,x={})=>{const w=[];let ans;const e={waitUntil:p=>w.push(p),respondWith:p=>ans=p,...x};L[t](e);const r=ans?await ans:undefined;await Promise.all(w);return r}; return fire;}
const get=(fire,p,o={})=>fire("fetch",{request:{method:"GET",url:ORIGIN+p,mode:o.nav?"navigate":"no-cors"},clientId:o.id||"",resultingClientId:o.nav?o.id||"c1":""});
let ok=0,bad=0; const t=(n,c)=>{c?ok++:(bad++,console.log("FAIL",n))};
const src=fs.readFileSync(SITE+"/play/sw.js","utf8"); let f=boot(src);
await f("install"); await f("activate"); const c=stores["gods-n-goats-1"]; const shell=c.m.size; console.log("shell files",shell);
online=false; let r=await get(f,"/play/",{nav:1}); t("menu offline",r&&(await r.text()).includes('id="gods"'));
t("menu art offline",(await get(f,"/play/persephone/art/clean/persephone.png")).ok); t("nav offline",(await get(f,"/play/nav.js",{id:"c1"})).ok); t("font",(await get(f,"/play/app/fonts/inter-latin.woff2")).ok);
r=await get(f,`/play/${G}/`,{nav:1}); t("unsaved level -> friendly page",(await r.text()).includes("isn't on your phone yet"));
online=true; const levels=fs.readdirSync(SITE+"/play").filter(d=>fs.existsSync(SITE+"/play/"+d+"/levels.js"));
for(const l of levels) await f("message",{data:{type:"save",page:l}});
online=false; let miss=0,n=0;
const refs=l=>{const h=fs.readFileSync(`${SITE}/play/${l}/index.html`,"utf8");return [...h.matchAll(/(?:src|href)="([^"?#:]+)"/g)].map(m=>path.posix.normalize(`/play/${l}/${m[1]}`)).filter(p=>!p.endsWith("/")&&!/app\/open/.test(p))};
for(const l of levels){ r=await get(f,`/play/${l}/`,{nav:1,id:"L"+l}); t("page "+l,(await r.text()).includes("levels.js")); for(const p of refs(l)){n++; try{const x=await get(f,p,{id:"L"+l}); if(!x||!x.ok){miss++;console.log("missing",p)}}catch(e){miss++;console.log("missing",p)}} }
t("page files",miss===0); console.log("page files checked offline",n);
r=await get(f,`/play/${G}`,{nav:1}); t("no slash -> redirect",r.status===302&&r.headers.get("location").endsWith(`/play/${G}/`));
online=true; hits=[]; r=await get(f,`/play/${G}/`,{nav:1}); t("online page from network",hits.includes(`/play/${G}/`)); hits=[]; await get(f,"/play/persephone/art/clean/persephone.png"); t("picture from phone, no network",hits.length===0);
slow=true; const t0=Date.now(); r=await get(f,`/play/${G}/`,{nav:1,id:"S"}); t("slow page -> saved copy",Date.now()-t0<2000&&(await r.text()).includes("levels.js")); hits=[]; await get(f,`/play/${G}/game.js`,{id:"S"}); t("its code comes saved too",hits.length===0); slow=false;
t("other sites left alone",await f("fetch",{request:{method:"GET",url:"https://elsewhere.test/x.png",mode:"cors"}})===undefined);
t("gray box at / left alone",await get(f,"/index.html",{nav:1})===undefined);
// a new upload with one changed picture
const old=JSON.parse(src.match(/const FILES = (\{.*?\});/)[1])[PIC]; const src2=src.replaceAll(old,"newnewnewx"); over["/play/"+PIC]="NEWART"; const before=c.m.size; let g=boot(src2); hits=[]; await g("install"); await g("activate"); await g("message",{data:{type:"save",page:""}}); console.log("fetched after update:",hits); t("only the changed picture is fetched",hits.length===src.split(old).length-1&&hits.every(h=>h.endsWith(path.basename(PIC)))); t("new picture served",await (await get(g,"/play/"+PIC)).text()==="NEWART"); t("no leftovers",c.m.size===before);
console.log({ok,bad}); process.exit(0);
