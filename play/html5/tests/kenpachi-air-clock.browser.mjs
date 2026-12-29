import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),{tickKenpachiAir:tick,sampleKenpachiAir:sample}=await import("./stock-kenpachi-air.mjs"),{createStockJump}=await import("./stock-jump.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const e={kenpachiAirJ:await m.loadOriginalKenpachiAirJ(),kenpachiAirU:await m.loadOriginalKenpachiAirU()},seed={id:"kenpachi",actorSymbol:503,slot:"p2",alive:true,active:"move",x:480,y:330,grounded:false,inAir:true,facing:-1,move:{jumpState:createStockJump("kenpachi",{x:480,y:330,facing:-1,phase:"rise",inAir:true,controllerOnFloor:false,vecY:-10})}},v={stage,animation:true};
  let a=seed,s=tick(e,a,{attack:true,right:true},{stage});const start=[s.frame,s.x,s.vecY,s.airHitTimes,s.jumpTimes];const ticks=[],hits=[];
  for(let i=0;i<20&&s.phase==="air-j";i++){a={...a,...s,active:"kenpachi-air",kenpachiAir:s,cachedBodyFrame:s.frame};const k=e.kenpachiAirJ,g=k.attackArea(s.frame,a.x,a.y,a.facing),h=g&&sample(k,s,a,g);if(h)hits.push([s.frame,h.hitVO.power,h.hitVO.hity]);ticks.push([s.frame,s.skillGrant,s.soundFrame]);s=tick(e,a,{skill:s.frame<86},v);}
  if(s.phase!=="fall")throw Error("early U granted");
  a=seed;s=tick(e,a,{attack:true},{stage});while(s.frame<87){a={...a,...s,active:"kenpachi-air",kenpachiAir:s};s=tick(e,a,{},v);}
  a={...a,...s,active:"kenpachi-air",kenpachiAir:s};s=tick(e,a,{skill:true},{stage});const chain=[s.frame,s.phase,s.actionFrom],di=[],fx=[],marks=[];
  for(let i=0;i<180&&s.phase!=="idle";i++){
   if(s.event)fx.push(s.event);if(s.qiDelta||s.soundFrame||s.shine)di.push([s.frame,s.qiDelta,s.soundFrame,s.shine]);
   const k=e.kenpachiAirU,g=k.attackArea(s.frame,s.x,s.y,s.facing);if(g&&s.bodyWarm)marks.push(sample(k,s,{...s,cachedBodyFrame:s.frame},g).hitVO.id);
   a={...a,...s,active:"kenpachi-air",kenpachiAir:s,cachedBodyFrame:s.frame};s=tick(e,a,{}, {...v,animation:(i%2===0)});
  }
  const rejected=tick(e,{...seed,actorSymbol:0},{attack:true},v)===null&&tick(e,{...seed,kenpachiAirSpent:true},{attack:true},v)===null&&tick(e,{...seed,slot:"p1"},{skill:true},v)===null;
  return {start,hits,ticks,chain,di,fx,marks:[...new Set(marks)],end:[s.frame,s.phase,s.y],floor:stage.playerBottom,rejected};
 });
 assert.deepEqual(r.start,[80,485,0,0,0]);assert.deepEqual(r.hits,[[83,70,15],[84,70,15],[85,70,15]]);assert.deepEqual(r.chain,[98,"air-u","air-j"]);assert.deepEqual(r.fx,["touch-floor"]);assert.deepEqual(r.marks,["tz1","tz"]);assert.deepEqual(r.end,[1,"idle",r.floor]);assert(r.rejected);assert.deepEqual(r.di.filter(x=>x[1]!==0).map(x=>[x[0],x[1]]),[[99,5]]);assert.deepEqual(r.di.filter(x=>x[2]).map(x=>x[2]),[101,103,117]);assert.deepEqual(r.ticks.filter(x=>x[1]).map(x=>x[0]),[87,88,89,90,91,92,93]);console.log(JSON.stringify(r));
}finally{await b.close()}
