import assert from "node:assert/strict";
export async function exerciseDidalaDirectionGrants({p,c}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const rows=from=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);
 async function wait(pred,label){for(let i=0;i<500;i++){const r=await read();if(pred(r))return r;await p.clock.runFor(22);}throw Error(label+" "+JSON.stringify(await read()));}
 const ready=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p1.hp===1000,"idle and restored");
 const faceAway=async()=>{const r=await ready(),dir=r.p2.x>=r.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(dir);await wait(r=>r.p2.pose==="walk"&&r.p2.facing===(dir==="ArrowRight"?1:-1),"away");await p.keyboard.up(dir);await ready();};
 const cdp=await c.newCDPSession(p),z=await p.locator('#local-duel-controls [data-key="Numpad3"]').boundingBox();assert(z);
 const dashDown=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:9,x:z.x+z.width/2,y:z.y+z.height/2}]});
 const dashUp=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 for(const [origin,source,route,target] of [["j2",148,"up",250],["j3",168,"down",215],["wj",260,"down",215],["j2",148,"dash",29],["j3",168,"dash",29],["wj",260,"dash",29]]){
  await faceAway();if(origin==="wj")await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");
  const g=await wait(r=>r.p2.frame===source,"signed origin "+origin);
  if(route==="dash"){
   await p.keyboard.up("Numpad1");if(origin==="wj")await p.keyboard.up("ArrowUp");await dashDown();
  }else{
   if(route==="down"){if(origin==="wj")await p.keyboard.up("ArrowUp");await p.keyboard.down("ArrowDown");}
   else await p.keyboard.down("ArrowUp");
  }
  const cast=await wait(r=>r.p2.frame>=target&&r.p2.frame<=target+1,"native "+origin+" -> "+route);
  if(route==="dash")await dashUp();else{await p.keyboard.up("Numpad1");await p.keyboard.up(route==="up"?"ArrowUp":"ArrowDown");}
  const trace=(await rows(g.tick)).filter(r=>r.tick<=cast.tick);assert(!trace.some(r=>r.tick>g.tick&&r.p2.frame===1));
  if(route==="dash"){assert(cast.p2.active==="candidate-dash");assert(cast.p2.sourceTeleport);await wait(r=>r.p2.sourceTeleport?.frame===33,"native dash speed");}
  console.log("real native grant",JSON.stringify([origin,source,route,cast.p2.frame]));await ready();
 }
 // Walking grants upper skill; not a return to idle transition.
 const r=await ready(),away=r.p2.x>r.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);const w=await wait(r=>r.p2.pose==="walk","real walk");await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");const cast=await wait(r=>r.p2.frame===250||r.p2.frame===251,"walking W+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");await p.keyboard.up(away);assert(!(await rows(w.tick)).filter(r=>r.tick<=cast.tick).some(r=>r.p2.frame===1));await ready();console.log("real walking W+J",w.p2.frame,cast.p2.frame);
}
