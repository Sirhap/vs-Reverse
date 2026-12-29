import assert from "node:assert/strict";
export async function exerciseUryuuGuard({p,c}){
 const read=()=>p.evaluate(()=>{const rs=bvnStockTrainingFightEvidence.rows;return {f:rs.at(-1),rows:rs.slice(-40)};});
 async function wait(predicate,label){for(let i=0;i<400;i++){const w=await read();if(predicate(w))return w;await p.clock.runFor(22);}const {f}=await read();throw Error(label+" "+JSON.stringify([f.p1.pose,f.p1.hp,f.p2.pose,f.p2.frame,f.p2.x,f.p2.y,f.p2.qi]));}
 const guard=()=>p.keyboard.down("ArrowDown"),release=()=>p.keyboard.up("ArrowDown");
 const idle=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"original idle");
 const stand=async()=>{await guard();return await wait(w=>w.f.p2.active==="uryuu-guard"&&w.f.p2.frame===964,"sustained original guard");};
 const roofOnly=process.env.BVN_URYUU_TRAIN_GUARD==="roof";let hit=null,media=null,row=null;
 if(!roofOnly){
 await p.keyboard.down("ArrowLeft");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<31,"physical melee");await p.keyboard.up("ArrowLeft");await idle();
 const w=await stand(),from=w.f.tick;assert.equal(w.f.p2.energyMax,150);
 await p.keyboard.down("j");await wait(w=>w.f.p1.pose==="attack","first Ichigo original J1");await p.keyboard.up("j");
 const h=await wait(w=>w.rows.some(r=>r.tick>=from&&r.contacts.some(h=>h.id==="k1"&&h.kind==="block")),"true #387 block");
 row=h.rows.find(r=>r.tick>=from&&r.contacts.some(q=>q.id==="k1"&&q.kind==="block"));hit=row.contacts.find(q=>q.kind==="block");assert.deepEqual([hit.sourceFrame,hit.chip,hit.energyCost,hit.hpBefore,hit.hpAfter,hit.effectType],[131,2,8,1000,998,2]);assert.equal(hit.energyBefore-hit.energyAfter,8);assert.equal(row.p2.energyMax,150);console.log("real guard contact",JSON.stringify([hit.sourceFrame,hit.hpAfter,hit.energyBefore,hit.energyAfter]));
 await p.clock.runFor(300);const stopped=(await read()).rows.filter(r=>r.tick>row.tick&&r.world===row.world&&!r.worldRan);assert.equal(stopped.length,2);await release();const done=await idle();assert(done.rows.some(r=>r.tick>=from&&r.p2.frame===967));await wait(w=>w.f.p2.hp===1000,"actual Mode40 heal");
 media=await p.evaluate(()=>uryuuObserved);assert(media.guardArt>0&&media.guardFx>0);assert(media.sounds.some(v=>v.join()==="22050,1,13824"));
 // Held O in an authenticated guard is the selected assist, not the injured O burst.
 const held=await stand(),assistTick=held.f.tick;await p.keyboard.down("Numpad6");
 const assist=await wait(w=>w.rows.some(r=>r.tick>=assistTick&&r.garra?.events?.some(e=>e.type==="garra-summon")),"authentic O from guard");
 const ar=assist.rows.find(r=>r.tick>=assistTick&&r.garra?.events?.some(e=>e.type==="garra-summon"));
 assert.equal(ar.p2.active,"uryuu-guard");assert(ar.p2.fzqi<1&&!ar.p2.burst);assert.equal(ar.p2.qi,300);
 await p.keyboard.up("Numpad6");await release();await p.clock.runFor(9000);await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.fzqi===100,"guard O resources restored");
 console.log("real guard O",ar.p2.frame,ar.p2.fzqi);
 for(const [key,active,frame] of [["Numpad1","uryuu-down-j",251],["Numpad4","uryuu-down-u",400],["Numpad5","uryuu-bisha",697]]){
  const a=await stand(),tick=a.f.tick,cdp=await c.newCDPSession(p),z=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(z);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:z.x+z.width/2,y:z.y+z.height/2,id:1}]});const cast=await wait(w=>w.f.p2.active===active,"guard grant "+active);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await release();assert(cast.f.p2.frame>=frame&&cast.f.p2.frame<=frame+1);assert(!cast.rows.some(r=>r.tick>=tick&&r.tick<=cast.f.tick&&r.p2.frame===1));
  if(key==="Numpad5")assert.equal(cast.f.uryuuBishaClock.from,"防御");
  console.log("real guard cancel",active,cast.f.p2.frame);await p.clock.runFor(key==="Numpad5"?19000:3500);await idle();
 }
 }
 // A true roof below both players; keep their camera together instead of warping anyone.
 await p.keyboard.down("d");await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>755&&w.f.p1.x>550,"signed right roof horizontal bounds");await p.keyboard.up("ArrowRight");await p.keyboard.up("d");await idle();
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<489,"jump through the original roof");await p.keyboard.up("Numpad2");
 const roof=await wait(w=>w.f.p2.pose==="idle"&&Math.abs(w.f.p2.y-492.2)<.01,"original right roof stand");
 const startDrop=(await stand()).f.tick;await p.keyboard.down("Numpad2");
 const drop=await wait(w=>w.rows.some(r=>r.tick>=startDrop&&r.narutoJump?.event==="drop"),"true guarded jumpDown receipt");
 const dropRow=drop.rows.find(r=>r.tick>=startDrop&&r.narutoJump?.event==="drop");console.log("actual guarded drop",JSON.stringify([dropRow.p2.frame,dropRow.p2.pose,dropRow.p2.vecY,dropRow.p2.y,dropRow.narutoJump]));assert(dropRow.p2.pose==="jump"&&[63,64].includes(dropRow.p2.frame)&&dropRow.p2.vecY===5);await p.keyboard.up("Numpad2");await release();
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"main-floor arrival");await stand();await p.keyboard.down("Numpad2");await p.clock.runFor(250);const floor=await read();assert.equal(floor.f.p2.frame,964);assert.equal(floor.f.p2.y,570);await p.keyboard.up("Numpad2");await release();await idle();
 console.log(JSON.stringify({roof:roof.f.p2.y,drop:dropRow.p2.frame,block:hit,actor:media?.guardArt,shield:media?.guardFx,energyMax:row?.p2.energyMax,guardCancels:roofOnly?[]:["S+J","S+U","S+I"]}));
}
