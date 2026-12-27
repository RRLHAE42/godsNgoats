const play=require("./play.cjs"),fs=require("fs"); const NEW="/home/user/pwa/work/site",only=process.argv.slice(2);
(async()=>{let bad=0,n=0;const say=(l,m)=>{bad++;console.log("FAIL",l,m)};
for(const l of only) for(const [tag,o] of [["iPhone sideways",{w:852,h:393,cut:[0,59,21,59],angle:90}],["SE sideways",{w:667,h:375,cut:[0,0,0,0],angle:90}],["rotation locked",{w:393,h:793,cut:[0,0,34,0],angle:0}],["iPad",{w:1180,h:820,cut:[0,0,0,0],angle:90}]]) for(const map of tag==="iPhone sideways"?[0,1,2]:[0]){ n++;
 try{const g=await play(NEW,l,{...o,full:true,map}); const R=tag==="rotation locked",W=R?o.h:o.w,H=R?o.w:o.h;
  if(g.ev("state")!=="play") say(l,tag+" state "+g.ev("state")); if(g.rot()!==R) say(l,tag+" rot"); if(g.cv.width!==W||g.cv.height!==H) say(l,`${tag} map ${map}: canvas ${g.cv.width}x${g.cv.height} not ${W}x${H}`);
  if(g.miss.length) say(l,"missing art "+g.miss.join(" "));
  const at=()=>({x:(g.ev("hero.x*T-cam.x")+W/2),y:(g.ev("hero.y*T-cam.y")+H/2)}),p=at(),T=g.ev("T"),L=R?o.cut[0]:o.cut[3],Rr=R?o.cut[2]:o.cut[1]; if(p.x<L+T*.6||p.x>W-Rr-T*.6||p.y<38+T*.4) say(l,`${tag} shepherd at ${p.x|0},${p.y|0}`);
  // tilt: hold still at a comfortable angle, then tip each way; device axes for this screen angle
  if(map===0){const send=(rx,dy)=>{ // rx: tip right, dy: tip toward you, in the sideways game's own directions
     const gg=rx,bb=40+dy; const e=(o.angle===90||R)?{beta:gg,gamma:-bb}:{beta:bb,gamma:gg}; g.fire("deviceorientation",{...e,alpha:0});};
   g.ev("askTilt()"); await new Promise(r=>setImmediate(r)); send(0,0); g.step(.1); const v0=g.ev("moveInput()"); if(Math.hypot(v0[0],v0[1])>.01) say(l,tag+" drifts at rest");
   for(const [rx,dy,sx,sy,nm] of [[20,0,1,0,"right"],[-20,0,-1,0,"left"],[0,18,0,1,"down"],[0,-18,0,-1,"up"]]){send(rx,dy);const v=g.ev("moveInput()"); if(!(v[0]*sx>.5||v[1]*sy>.5)||Math.abs(sx?v[1]:v[0])>.05) say(l,`${tag} tilt ${nm} gave ${v}`)}
   send(0,0); g.step(1); }
 }catch(e){say(l,tag+" "+e.stack.split("\n").slice(0,3).join(" | "))}}
console.log(only.join(","),"checked",n,"bad",bad);process.exit(bad?1:0)})();
