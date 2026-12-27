import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("core/",url).href);
 const proof=await p.evaluate(async root=>{
  const a=await import(root+"original-stock-renji.mjs"),r=await import(root+"stock-renji-super-bisha.mjs");
  const first=await a.loadOriginalRenjiFirstJ(),j23=await a.loadOriginalRenjiJ23({firstJ:first}),pack=await a.loadOriginalRenjiSuperBisha(),j=await import(root+"stock-renji-first-j.mjs");
  const actor={id:"renji",actorSymbol:696,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",frame:1,x:500,y:570,facing:1,vecX:0,vecY:0,qi:300};
  const start=(a=actor,input={super:true,down:true},q=pack)=>r.enterRenjiSuperBisha(q,a,input);
  const deny=[start({...actor,qi:299.999}),start({...actor,qi:301}),start({...actor,inAir:true}),start({...actor,grounded:false}),start({...actor,alive:false}),start({...actor,pose:"walk",frame:14,vecX:8}),start(actor,{super:true}),start(actor,{super:true,up:true}),start(actor,{super:false,down:true}),start(actor,{super:true,down:true},{}),start({...actor,active:"candidate-j",candidateJ:{frame:156}})];
  let s=start(),events=[],shakes=[],warm=[],hits=[],hold=true;
  for(let w=1;s.phase!=="idle";w++){
   if(w===108)hold=r.stepRenjiSuperBisha(pack,s,{animation:true,paused:true})===s;
   s=r.stepRenjiSuperBisha(pack,s,{worldRan:!s.casterOnly,animation:w%2===0,constrainedX:s.x});
   if(w%2===0&&s.bodyWarm)warm.push(s.frame);
   if(s.cutInStart||s.cutInEnd||s.cueFrame||s.shines.length)events.push([w,s.frame,s.cutInStart,s.cutInEnd,s.cueFrame,s.shines]);
   if(w%2===0&&s.shakeHold)shakes.push(s.frame);
   const hit=r.readRenjiSuperBishaHit(pack,s);if(w%2===0&&hit)hits.push([s.frame,hit.id,hit.power,hit.hitType,hit.hitx,hit.hurtType,s.actionState]);
  }
  let chain=j.enterRenjiFirstJ(actor,{attack:true},{alive:true,grounded:true});while(chain.frame!==156)chain=j.stepRenjiFirstJ(chain,{animation:true,input:{attack:true},chainPack:j23});
  const grant=start({...actor,...chain,active:"candidate-j",candidateJ:chain});
  while(chain.frame!==162)chain=j.stepRenjiFirstJ(chain,{animation:true,input:{},chainPack:j23});
  const denyLate=start({...actor,...chain,active:"candidate-j",candidateJ:chain});
  return {start:start(),deny:deny.every(x=>x===null),events,shakes,warm,hits,hold,grant,denyLate,end:s};
 },root);
 assert(proof.deny&&proof.hold);assert.deepEqual(proof.events.map(r=>r[1]),[801,810,854,902,953,955,957,958,981,982]);assert.equal(proof.events.find(r=>r[1]===955)[0]-proof.events.find(r=>r[1]===801)[0],308);
 assert.deepEqual(proof.warm,[799]);assert.deepEqual(proof.shakes,Array.from({length:52},(_,i)=>854+i));assert.deepEqual(proof.hits,[...Array.from({length:25},(_,i)=>[955+i,"cbs",30,1,10,0,13]),...Array.from({length:12},(_,i)=>[980+i,"cbs2",300,5,30,1,i<5?13:40])]);assert.equal(proof.start.qiDelta,-300);assert.equal(proof.grant.from,"j2");assert.equal(proof.denyLate,null);assert.equal(proof.end.frame,1);console.log(JSON.stringify(proof));
}finally{await browser.close();}
