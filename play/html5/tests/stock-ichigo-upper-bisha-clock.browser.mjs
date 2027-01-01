import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{const p=await b.newPage();await p.route("**/upper-clock",r=>r.fulfill({contentType:"text/html",body:"<canvas/>"}));await p.goto(new URL("upper-clock",url).href);
 const r=await p.evaluate(async()=>{
  const {loadOriginalIchigoGroundBisha}=await import("./core/original-stock-ichigo-ground-bisha.mjs"),{loadOriginalIchigoUpperBisha}=await import("./core/original-stock-ichigo-upper-bisha.mjs"),
  m=await import("./core/stock-ichigo-upper-bisha.mjs"),j=await import("./core/stock-ichigo-up-j.mjs");
  const g=await loadOriginalIchigoGroundBisha(),u=await loadOriginalIchigoUpperBisha(g),a={id:"ichigo",slot:"p1",alive:true,active:"move",pose:"idle",grounded:true,inAir:false,x:450,y:570,qi:100,vecX:0,frame:1,facing:1,actionState:0},
   input={super:true,up:true},go=(v,keys=input,pack=u)=>m.enterIchigoUpperBisha(pack,v,keys,{enabled:true}),invalid=[go(a,{super:true}),go(a,{...input,attack:true,right:true}),go({...a,inAir:true}),go({...a,actorSymbol:1156}),go({...a,qi:99.999}),go(a,input,{...u})].every(x=>!x);
  let W=j.enterIchigoUpJ(a,{attack:true,up:true},{enabled:true}),accepted=[];while(W.frame!==1){if(go(W))accepted.push(W.frame);W=j.advanceIchigoUpJ(W,{animation:true});}
  const mixed=["attack","skill","jump","dash"].map(key=>go(a,{...input,[key]:true})?.qi);
  const v={id:"naruto",slot:"p2",alive:true,hp:1000,active:"move",pose:"idle",frame:1,cachedBodyFrame:1,actionState:0,canBeHit:true,hitGap:0,x:451,y:570,facing:-1};let marks=[],airHits=[],hits=[],targetWarm=[],cues=[],cost=[],out=[];
  for(const facing of [1,-1]){let s=go({...a,pose:"walk",vecX:6*facing,vec2X:3*facing,facing});cost.push([s.x,s.qi]);let walls=0,saved=false;
   for(let k=0;k<130&&s.frame!==1;k++){
    const old=s;s=m.stepIchigoUpperBisha(u,s,{animation:k%2===0,worldRan:!s.casterOnly});
    if(old.casterOnly){if(s.x!==old.x)throw Error("caster-only leakage");walls++;}
    if(k%2===0&&s.sound)cues.push([s.frame,s.sound]);if(k%2===0&&s.shine)marks.push([s.frame,s.shine]);if(!s.bodyWarm&&k%2===0)targetWarm.push(s.frame);
    const t={...v,x:s.x+3*facing},h=m.probeIchigoUpperBishaHit(u,s,t,{animation:true});
    if(s.frame>=637&&s.frame<=650&&k%2===0){
     const offsets=[0,-22,-41,-62,-79,-96,-110,-123,-136,-148,-160,-166,-176,-186];
     const air={...t,y:570+offsets[s.frame-637],inAir:true,frame:54,cachedBodyFrame:54,actionState:14,pose:"jump",move:{jumpState:{}}};
     const h2=m.probeIchigoUpperBishaHit(u,s,air,{animation:true});if(h2)airHits.push([facing,s.frame,h2.hurtVelocity.y]);
    }
    if(h&&k%2===0){hits.push([facing,s.frame,h.hpAfter,h.ownerQiDelta,h.targetQiDelta,h.hurtVelocity.x,h.hurtVelocity.y]);if(!saved){
     const gv={...t,x:s.x+20*facing,facing:-facing,pose:"guard",active:"guard",actionState:20,frame:1018,cachedBodyFrame:1018,defenseType:1,defenseActive:true};const guard=m.probeIchigoUpperBishaHit(u,s,{...gv,energy:50},{animation:true}),bad=m.probeIchigoUpperBishaHit(u,s,{...gv,energy:49.999},{animation:true}),rear=m.probeIchigoUpperBishaHit(u,s,{...gv,energy:50,facing},{animation:true});
     if(guard?.kind!=="block"||guard.hpAfter!==987.5||guard.hitGap!==8||bad?.kind!=="break"||bad.hpAfter!==962.5||bad.hitGap!==10||bad.vectorX!==5*facing||rear?.kind!=="hit")throw Error("source front/rear guard threshold");
     const air={...t,active:"move",actionState:14,pose:"jump",move:{jumpState:{}},inAir:true,frame:54,cachedBodyFrame:54};const c=m.probeIchigoUpperBishaHit(u,s,air,{animation:true});
     if(!c||c.hurtVelocity.y!==-11||!m.isIchigoUpperBishaHit(c,air)||m.probeIchigoUpperBishaHit(u,s,{...t,x:10000},{animation:true})||m.probeIchigoUpperBishaHit(u,{...s},t,{animation:true})||m.probeIchigoUpperBishaHit(u,s,{...t,hitGap:1},{animation:true}))throw Error("invalid source probe");saved=true;}}
   }out.push([s.frame,s.actionState,walls]);}
  u.dispose();g.dispose();return {mixed,invalid,accepted,marks,airHits,hits,targetWarm,cues,cost,out};
 });assert(r.invalid);assert.deepEqual(r.mixed,[0,0,0,0]);assert.deepEqual(r.accepted,[259,260,261,262,263,264]);assert.deepEqual(r.cost,[[454.5,0],[445.5,0]]);
 assert.deepEqual(r.out,[[1,0,24],[1,0,24]]);assert.deepEqual(r.cues,[[619,8],[635,329],[636,341],[619,8],[635,329],[636,341]]);
 for(const f of [1,-1]){assert.deepEqual(r.hits.filter(x=>x[0]===f),[[f,637,750,0,20,3*f,-14]]);assert.deepEqual(r.airHits.filter(x=>x[0]===f),Array.from({length:14},(_,i)=>[f,637+i,-11]));}
 assert.equal(r.marks.length,2);console.log(JSON.stringify({accepted:r.accepted,cost:r.cost,clocks:r.out,sound:r.cues,groundHits:r.hits.length,altitudeHits:r.airHits.length,groundY:-14,airY:-11}));
}finally{await b.close();}
