import assert from "node:assert/strict";
export async function verifyRenjiDashGrants({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.y===570&&w.f.p2.y===570;
 const point=async(k,id)=>{const b=await p.locator('[data-key="'+k+'"]').boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2,id};};
 for(const [from,first,end] of [["walk",10,27],["j2",156,162],["up-j",267,273],["up-u",413,419]]){
  await wait(idle,"baseline");let f=(await read()).f;
  // Keep all attack whiffs on the middle main floor, away from walls and P1.
  if(f.p2.x>510){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x<490,"return towards center");await p.keyboard.up("ArrowLeft");await wait(idle,"center floor");}
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1&&w.f.p2.vecX===8,"real P2 walking right");
  if(from!=="walk"){await p.keyboard.up("ArrowRight");await wait(idle,"stop before attack");}
  if(from==="j2"){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===152,"J1 natively grants J2");await p.keyboard.up("Numpad1");}
  if(from==="up-u"||from==="up-j"){const action=from==="up-u"?"Numpad4":"Numpad1";await p.keyboard.down("ArrowUp");await p.keyboard.down(action);await wait(w=>w.f.p2.active===(from==="up-u"?"renji-ground-u":"renji-direction-j"),"real upper attack");await p.keyboard.up(action);await p.keyboard.up("ArrowUp");}
  if(from!=="walk")await wait(w=>w.f.p2.frame>=first&&w.f.p2.frame<end,"original late grant "+from);
  const before=(await read()).f;
  if(from==="up-j")await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point("Numpad3",1)]});else await p.keyboard.down("Numpad3");
  const state=await wait(w=>w.f.p2.active==="dash"&&w.f.p2.renjiDashFrom===from,"authorized dash from "+from);
  await p.keyboard.up("ArrowRight");if(from==="up-j")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad3");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before.tick),index=rows.findIndex(r=>r.p2.active==="dash"),prev=rows[index-1].p2,now=rows[index].p2;
  assert(prev.frame>=first&&prev.frame<end);assert(Math.abs(now.x-prev.x-prev.vecX*.5)<1e-6);assert.equal(now.energy,prev.energy-20);assert([31,32].includes(now.frame));
  await wait(idle,"dash recovery");console.log("dash grant",from,prev.frame,now.frame,now.x-prev.x,state.f.p2.energy);
 }
}
