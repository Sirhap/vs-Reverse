import assert from "node:assert/strict";
// The controller polls directional ghost even while an airborne authored action
// is playing. Do not spend a second dash or keep an interrupted source alive.
export async function verifyKenshinGhostCancels({p,cdp,read,wait}){
 const seen=()=>p.evaluate(()=>rooftopObserved.sounds.length),sounds=i=>p.evaluate(i=>rooftopObserved.sounds.slice(i),i);
 for(const [which,from,type] of [["J",84,"down"],["U",108,"up"],["L",30,"down"],["J",92,"up"],["U",112,"down"],["L",34,"up"]]){
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.energy>=100-1e-8&&w.f.p2.qi>=60,"resources after pause");
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===53,"actual jump",5);await p.keyboard.up("Numpad2");
  const key={J:"Numpad1",U:"Numpad4",L:"Numpad3"}[which];
  await p.keyboard.down(key);await wait(w=>w.f.p2.frame===from,"signed source "+which+" before cancellation",5);await p.keyboard.up(key);
  const before=(await read()).f,a=before.p2,i=await seen(),dir=type==="up"?"ArrowUp":"ArrowDown";
  assert.equal(a.frame,from);assert.equal(a.active,which==="L"?"dash":"kenshin-air");
  assert(before.actionEnabled&&!before.paused&&a.y<570&&before.contacts.length===0);
  if(which==="U"){
   const points=await Promise.all([dir,"Numpad3"].map(async(key,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {id:id+41,x:b.x+b.width/2,y:b.y+b.height/2};}));
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }else{await p.keyboard.down(dir);await p.keyboard.down("Numpad3");}
  // This is a sampled input, not a 40ms pulse: pin the immediate next
  // outer frame while both controls remain down. Never accept a later frame.
  let entry=before;
  for(let n=0;n<16&&entry.tick===before.tick;n++){await p.clock.runFor(4);entry=(await read()).f;}
  const recent=await p.evaluate(([t,u])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t-2&&r.tick<=u).map(r=>({
    outer:r.tick,world:r.world,ran:r.worldRan,paused:r.paused,contact:r.contacts.length,hitstop:r.hitstop?.counter,
    pos:[r.p1.x,r.p2.x,r.p2.y],state:[r.p2.actionState,r.p2.active,r.p2.frame],keys:[r.p2.j,r.p2.k,r.p2.dashHeld],qi:r.p2.qi})),[before.tick,entry.tick]);
  console.log("sampled ghost chord",which,from,type,JSON.stringify(recent));
  if(which==="U")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  else{await p.keyboard.up("Numpad3");await p.keyboard.up(dir);}
  assert.equal(entry.tick,before.tick+1,"missing immediate outer sample");
  assert.equal(entry.p2.dashHeld,true,"dash must reach the game before release");
  assert.equal(entry.p2.j,false);assert.equal(entry.p2.k,false);
  console.log("ghost cancel",JSON.stringify({which,from:a.frame,after:entry.p2.frame,y:[a.y,entry.p2.y],pos:[entry.p1.x,entry.p2.x],energy:[a.energy,entry.p2.energy],state:[a.active,entry.p2.active],held:entry.p2.dashHeld,world:entry.world,contact:entry.contacts.length,qi:[a.qi,entry.p2.qi],g:entry.p2.ghostStep}));
  assert.equal(entry.p2.active,"ghost-step",which+" must cancel to an owned airborne ghost");
  assert.equal(entry.p2.frame,type==="up"?48:58);
  assert.equal(entry.p2.ghostStep.type,type);assert.equal(entry.p2.qi,a.qi-60);assert.equal(entry.p2.ghostStep.dashCost,0);
  assert.equal(entry.p2.ghostStep.jumpTimes,type==="up"?-1:0);
  const end=(await wait(w=>w.f.p2.ghostStep?.phase==="ended"&&!w.f.p2.ghostCross&&w.f.p2.ghostCanBeHit,"owned end "+which,5)).f;
  assert.equal(end.world,entry.world);assert.equal(end.p1.hp,entry.p1.hp);
  const hold=await sounds(i);assert(!hold.includes(15968)&&!hold.includes(17952));
  const idle=(await wait(w=>w.f.p2.pose==="idle","ordinary landing after interrupt",15)).f;
  const trace=await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[entry.tick,idle.tick]);
  assert(!trace.some(r=>r.p2.active==="kenshin-air"||r.p2.active==="dash"||r.contacts.length),"no stale move/contact");
  console.log("ghost cancel recovered",JSON.stringify({which,end:end.p2.frame,reason:end.p2.ghostStep.endReason,hold,parent:entry.p2.ghostStep.sourceSymbol,land:idle.p2.frame}));
 }
}
