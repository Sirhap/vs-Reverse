import assert from "node:assert/strict";

export async function practiceWalkGrants({p,rows,wait,read}){
 const start=(await read()).f.tick,media0=await p.evaluate(()=>toushirouObserved.formats.length);
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 async function walking(toward=false){
  let f=(await read()).f;
  if(Math.abs(f.p2.x-f.p1.x)<260){
   const away=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);
   await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>260,"re-establish real remote distance after motion");
   await p.keyboard.up(away);await wait(ready,"repositioned stand");f=(await read()).f;
  }
  const inward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",away=inward==="ArrowRight"?"ArrowLeft":"ArrowRight",key=toward?inward:away;
  await p.keyboard.down(key);
  await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-f.p2.x)>4&&Math.abs(w.f.p2.x-w.f.p1.x)>180,"genuine remote walk "+key,4);
  return key;
 }
 async function chord({key:attack,direction,expect,toward=false}){
  const axis=await walking(toward),t=(await read()).f.tick;
  if(direction)await p.keyboard.down(direction);
  await p.keyboard.down(attack);
  // Must be sampled while the horizontal direction remains physically held.
  await p.clock.runFor(120);
  const observed=await rows(t),entry=observed.findIndex(w=>expect.includes(w.p2.frame));
  console.log(JSON.stringify({axis,attack,direction,expect,entry,states:observed.map(w=>[w.p2.pose,w.p2.frame,w.p2.x])}));
  assert(entry>0,"original walking grant unavailable");
  assert.equal(observed[entry-1].p2.pose,"walk");
  await p.keyboard.up(attack);if(direction)await p.keyboard.up(direction);await p.keyboard.up(axis);
  await wait(ready,"original walk derivation recovered");
 }
 await chord({key:"Numpad1",expect:[148,149]});
 await chord({key:"Numpad4",expect:[315,316],toward:true});
 await chord({key:"Numpad1",direction:"ArrowUp",expect:[249,250],toward:true});
 const axis=await walking(true),t=(await read()).f.tick;
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");await p.clock.runFor(100);
 await p.keyboard.up("Numpad1");await p.keyboard.down("Numpad4");await p.clock.runFor(100);
 await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");await p.keyboard.up(axis);
 await wait(ready,"rejected moving down inputs leave true stand");
 const denied=await rows(t);assert(!denied.some(w=>[215,216,375,376].includes(w.p2.frame)));
 const h=await rows(start),hits=h.flatMap(w=>w.contacts),media=await p.evaluate(n=>toushirouObserved.formats.slice(n),media0);
 assert(!hits.length&&h.every(w=>w.p2.hp===1000&&w.p1.hp===1000&&w.p1.qi===300&&w.p2.qi===300&&w.p2.energy===100));
 assert.deepEqual(h.filter(q=>q.worldRan&&q.p2.qiDelta).map(q=>[q.p2.frame,q.p2.qiDelta]),[[316,5],[250,10]]);
 for(const cue of [[8064,44100,1],[13894,11025,1],[11507,11025,1],[4507,11025,1],[4130,11025,2]])assert.equal(media.filter(v=>v.join()===cue.join()).length,1);
 console.log(JSON.stringify({movingGroundGrants:true,denied:[...new Set(denied.map(w=>w.p2.frame))],media,contacts:hits.length}));
}
export async function practiceCaptureBoundary({p,rows,read}){
 // Read-only original geometry: both actors still have their true runtime
 // coordinates. The pending capture itself is NOT a 120 implementation.
 await p.evaluate(async()=>{
  const {loadOriginalToushirouMotion}=await import("./core/original-stock-toushirou.mjs");
  const {readStockFirstJFrame}=await import("./core/stock-first-j.mjs");
  const {stockSecondJWorldRect}=await import("./core/stock-second-j.mjs");
  const pack=await loadOriginalToushirouMotion();if(!pack)throw Error("missing signed native walk body");
  window.toushirouCatchGeometry=()=>{
   const {p1,p2}=bvnStockTrainingFightEvidence.rows.at(-1),body=pack.bodyArea(p2.frame,p2.x,p2.y,p2.facing),target=stockSecondJWorldRect(readStockFirstJFrame("ichigo",p1.frame)?.body,p1);
   if(!body||!target)return null;
   const nextX=body.x+p2.vecX*.5;
   const facing=nextX<target.left?p2.facing===1:p2.facing===-1;
   const gap=nextX<target.left?target.left-nextX-body.width:nextX-target.right;
   return {frame:p2.frame,pose:p2.pose,gap,dy:Math.abs(p2.y-p1.y),facing};
  };
  window.disposeToushirouCatchGeometry=()=>pack.dispose();
 });
 const f=(await read()).f,nearAxis=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(nearAxis);
 let geometry=null;
 for(let n=0;n<1500;n++){
  geometry=await p.evaluate(()=>toushirouCatchGeometry());
  if(geometry?.pose==="walk"&&geometry.facing&&geometry.dy<1&&geometry.gap<2)break;
  await p.clock.runFor(4);
 }
 assert(geometry?.pose==="walk"&&geometry.facing&&geometry.dy<1&&geometry.gap<2,"genuine capture-priority geometry not reached");
 const closeTick=(await read()).f.tick;
 await p.keyboard.down("Numpad1");await p.clock.runFor(26);await p.keyboard.up("Numpad1");await p.keyboard.up(nearAxis);
 const close=await rows(closeTick);assert(close.length>=2&&!close.some(w=>w.p2.actionLabel==="砍1"||[148,149,150,151,152].includes(w.p2.frame))&&!close.some(w=>w.contacts.length));
 await p.evaluate(()=>disposeToushirouCatchGeometry());
 console.log(JSON.stringify({capturePriorityGeometry:geometry,noFalseJ:true,ticks:close.map(w=>[w.p2.frame,w.p2.pose])}));
}
