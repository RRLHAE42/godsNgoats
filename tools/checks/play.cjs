// Runs a real level (its own unedited-by-us logic + our packaged edits) without a browser: draws the maze with a real canvas,
// and works out the page boxes from app.css's rules, so size, little map, tilt and rotation can be checked.
const fs=require("fs"),path=require("path"),vm=require("vm"),{createCanvas,loadImage,Path2D}=require("@napi-rs/canvas");
module.exports=async function(site,level,o){ // o:{w,h,cut:[t,r,b,l],map,full,angle}
  const dir=path.join(site,"play",level),html=fs.readFileSync(dir+"/index.html","utf8"),L={},els={},pend=[];
  const mk=id=>{const cls=new Set();const e={id,style:{setProperty(){}},dataset:{},children:[],textContent:"",hidden:false,src:"",innerHTML:"",listeners:{},classList:{add:c=>cls.add(c),remove:c=>cls.delete(c),contains:c=>cls.has(c),toggle(c,f){f=f===undefined?!cls.has(c):!!f;f?cls.add(c):cls.delete(c);return f}},addEventListener(t,f){(e.listeners[t]??=[]).push(f)},append(){},setAttribute(){},getAttribute:()=>null,removeAttribute(){},querySelector:()=>mk("x"),querySelectorAll:()=>[],after(){},remove(){},focus(){},blur(){},setPointerCapture(){},scrollTop:0,getBoundingClientRect:()=>({left:0,top:0,width:o.w,height:o.h})};e.parentNode=e.parentNode||{classList:e.classList};return e};
  const body=mk("body"); const $=id=>els[id]??=mk(id); const cv=createCanvas(10,10);cv.style={};cv.listeners={};cv.addEventListener=(t,f)=>(cv.listeners[t]??=[]).push(f);cv.setPointerCapture=()=>{};cv.getBoundingClientRect=()=>({left:0,top:0,width:o.w,height:o.h});els.game=cv;
  const isFull=()=>o.full&&body.classList.contains("phone")&&!body.classList.contains("paged")&&!body.classList.contains("navopen");
  const rot=()=>body.classList.contains("rot");
  // the stage box: from app.css when full, else measured from the old layout (header 34 + chips 28 + borders)
  Object.defineProperty(els.stage=mk("stage"),"clientWidth",{get:()=>{const W=rot()?o.h:o.w;return isFull()?W+16:W-20-6}});
  Object.defineProperty(els.stage,"offsetTop",{get:()=>isFull()?0:78});
  const btns=[0,1,2].map(i=>{const b=mk("b"+i);b.dataset.level=String(i);return b});
  class Img{constructor(){this._ok=false} set src(s){this._s=s;if(!s)return;const f=path.resolve(dir,s);pend.push(loadImage(f).then(im=>{this.im=im;this.width=this.naturalWidth=im.width;this.height=this.naturalHeight=im.height;this.complete=true;this.onload&&this.onload();(this._l||[]).forEach(f=>f())}).catch(e=>{miss.push(s);this.onerror&&this.onerror()}))} get src(){return this._s||""} addEventListener(t,f){if(t==="load")(this._l??=[]).push(f)} decode(){return Promise.resolve()}}
  const miss=[],asked=[]; let raf=null,now=0;
  const doc={body,documentElement:mk("html"),head:mk("head"),getElementById:$,querySelector:s=>s[0]==="#"?$(s.slice(1)):mk(s),querySelectorAll:s=>s.includes("data-level")?btns:[],createElement:t=>{if(t==="canvas"){const c=createCanvas(8,8);patch(c);return c}return t==="img"?new Img():mk(t)},addEventListener(){},visibilityState:"visible",title:""};
  const patch=c=>{const g=c.getContext.bind(c);c.getContext=(...a)=>{const x=g(...a);if(!x._p){x._p=1;for(const k of["drawImage","createPattern"]){const f=x[k].bind(x);x[k]=(im,...r)=>{const i=im instanceof Img?im.im:im;return i?f(i,...r):undefined}}}return x};return c}; patch(cv);
  const w={innerWidth:o.w,innerHeight:o.h,devicePixelRatio:1,document:doc,screen:{orientation:{angle:o.angle||0,addEventListener(){}}},addEventListener:(t,f)=>(L[t]??=[]).push(f),removeEventListener(){},requestAnimationFrame:f=>{raf=f;return 1},cancelAnimationFrame(){},performance:{now:()=>now},setTimeout:(f,ms)=>0,clearTimeout(){},setInterval:()=>0,matchMedia:s=>({matches:/coarse/.test(s),addEventListener(){}}),Image:Img,Path2D,console,Math,navigator:{},scrollTo(){},DeviceOrientationEvent:function(){},location:{search:"",pathname:"/play/"+level+"/",href:"https://x.test/play/"+level+"/"},getComputedStyle:()=>({}),CustomEvent:function(){},Event:function(){},URLSearchParams};
  w.window=w;w.self=w;w.globalThis=w;w.ontouchstart=null;
  if(o.full){w.GNG_full=isFull;w.GNG_fill=(T,W,H,vw,vh)=>isFull()?Math.max(T,Math.ceil(vw/W),Math.ceil(vh/H)):T;const c=o.cut||[0,0,0,0];
   // the real functions from app.js, with the page boxes this kit works out
   const app=fs.readFileSync(path.join(site,"play/app/app.js"),"utf8"),a=app.indexOf("window.GNG_cl ="),b=app.indexOf("};",a)+2;
   const pad=()=>rot()?{l:c[0],r:c[2],b:c[3],t:o.hud||38}:{l:c[3],r:c[1],b:c[2],t:o.hud||38};
   new Function("window","PAD",app.slice(a,b))(w,{get l(){return pad().l},get r(){return pad().r},get b(){return pad().b},get t(){return pad().t}});
   Object.defineProperty(w,"GNG_INSET",{get:()=>isFull()?(rot()?c[2]:c[1]):0});}
  vm.createContext(w); for(const m of html.matchAll(/<script src="([^"]+)"/g)){if(/nav\.js|app\/app\.js/.test(m[1]))continue;let src=fs.readFileSync(path.resolve(dir,m[1]),"utf8");if(/game\.js|engine\.js/.test(m[1])){const k=Math.max(src.lastIndexOf("})();"),src.lastIndexOf("\n}"));src=src.slice(0,k)+"\n;window.__ev=s=>eval(s);\n"+src.slice(k)}vm.runInContext(src,w,{filename:m[1]})}
  await Promise.all(pend); const step=(s)=>{for(let i=0;i<s*60;i++){now+=1000/60;const f=raf;raf=null;f&&f(now)}};
  const fire=(t,e)=>{(L[t]||[]).forEach(f=>f(e))}, ev=s=>w.__ev(s);
  step(.2); els.overlay.hidden=false; btns[o.map??1].listeners.click[0]({}); await new Promise(r=>setImmediate(r)); els.overlay.hidden=true;
  for(let i=0;i<12;i++){fire("keydown",{key:"Escape",preventDefault(){}});fire("keyup",{key:"Escape"})} step(.6); await Promise.all(pend); step(.3);
  return {ev,step,fire,cv,body,miss,rot,els,w};
};
