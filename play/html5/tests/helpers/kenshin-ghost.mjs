import assert from "node:assert/strict";
export async function verifyKenshinGhost({p,cdp,read,wait}){
 await p.evaluate(()=>{window.kenshinGhostTouches=[];document.addEventListener("touchstart",e=>{if(e.isTrusted)kenshinGhostTouches.push(e.target.closest?.("[data-key]")?.dataset.key);},true);});
 for(const type of ["up","down"]){
  const dir=type==="up"?"ArrowUp":"ArrowDown";
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.qi>=60&&w.f.p2.energy>=100-1e-8,"floor / Qi");
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===53,"#618 actual jump");await p.keyboard.up("Numpad2");
  const baseline=(await read()).f.p2,soundCount=await p.evaluate(()=>rooftopObserved.sounds.length);
  if(type==="up"){await p.keyboard.down(dir);await p.keyboard.down("Numpad3");}
  else{
   const points=await Promise.all([dir,"Numpad3"].map(async(key,id)=>{
    const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b&&b.width&&b.height,key);
    return {x:b.x+b.width/2,y:b.y+b.height/2,id:id+31};
   }));
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }
  await p.clock.runFor(90);
  const started=(await read()).f;
  if(type==="up"){await p.keyboard.up(dir);await p.keyboard.up("Numpad3");}
  else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  console.log("ghost entry",JSON.stringify({type,before:baseline.qi,after:started.p2.qi,frame:started.p2.frame,g:started.p2.ghostStep}));
  assert.equal(started.p2.ghostStep?.type,type,"ordinary #618 must enter original directional airborne ghost");
  assert.equal(started.p2.ghostStep.sourceSymbol,618);assert.equal(started.p2.frame,type==="up"?48:58);
  assert.equal(started.p2.qi,baseline.qi-60);assert(started.p2.ghostCross&&!started.p2.ghostCanBeHit);
  const sample=await wait(w=>w.f.p2.ghostStep?.phase==="active"&&w.f.p2.ghostShadow.paintOrder.length>0,"signed #618 afterimage",5);
  const pixels=await p.evaluate(()=>{const c=document.querySelector("#duel"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
   let black=0,blue=0;for(let i=0;i<d.length;i+=4){if(d[i+3]===255&&!d[i]&&!d[i+1]&&!d[i+2])black++;if(d[i+2]>100&&d[i+2]>d[i]+50&&d[i+2]>d[i+1]+50)blue++;}return {black,blue};});
  const end=(await wait(w=>w.f.p2.ghostStep?.phase==="ended"&&!w.f.p2.ghostCross&&w.f.p2.ghostCanBeHit,"owned end",5)).f;
  const trace=await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[started.tick,end.tick]);
  assert(trace.every(r=>r.world===started.world&&r.p1.x===started.p1.x&&r.p1.frame===started.p1.frame&&!r.contacts.length));
  assert(pixels.black>100000&&pixels.blue>20);
  assert(type==="up"?end.p2.y<started.p2.y:end.p2.y>started.p2.y);
  if(type==="up")assert.deepEqual([end.p2.ghostStep.steps,end.p2.ghostStep.dashCost],[13,30]);
  else assert((await p.evaluate(()=>kenshinGhostTouches)).includes("Numpad3"));
  const sounds=await p.evaluate(i=>rooftopObserved.sounds.slice(i),soundCount);
  assert(!sounds.includes(15968)&&!sounds.includes(17952),"no borrowed ground ghost or ordinary dash cue");
  console.log("ghost end",JSON.stringify({type,steps:end.p2.ghostStep.steps,reason:end.p2.ghostStep.endReason,from:started.p2.y,to:end.p2.y,world:started.world,afterimages:sample.f.p2.ghostShadow.captures,pixels,sounds}));
  await wait(w=>w.f.p2.pose==="idle","back to original idle");
 }
}
