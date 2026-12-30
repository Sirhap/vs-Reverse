import assert from "node:assert/strict";

import {didalaControls} from "./didala-controls.mjs";

export async function exerciseDidalaJump({p,c}){
 const {wait,press}=await didalaControls({p,c});
 const start=await wait(r=>r.p2.pose==="idle","start");
 const launch=await press("Numpad2",r=>r.p2.frame===50);
 assert.equal(launch.narutoJump.jumpTimes,1);
 await press("Numpad2",r=>r.p2.frame===55);
 await wait(r=>r.p2.frame===55&&r.p2.y>455,"descending");
 const second=await press("Numpad2",r=>r.p2.frame===50&&r.narutoJump.jumpTimes===0);
 assert.equal(second.p2.frame,50);
 assert.equal(second.narutoJump.jumpTimes,0);
 assert(second.narutoJump.fx.some(e=>e.key==="air"&&e.seat===2));
 await p.clock.runFor(90);
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
 await wait(r=>r.p2.frame===55&&r.p2.y<350,"second apex");
 await p.clock.runFor(210);
 await press("Numpad2",r=>r.p2.frame>=65&&r.p2.frame<=69);
 const end=await wait(r=>r.p2.pose==="idle","recovery");
 assert.equal(end.p2.y,570);
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),start.tick);
 const events=rows.map(r=>r.narutoJump.event).filter(Boolean);
 const pcm=await p.evaluate(()=>didalaObserved.pcm.map(a=>a[2]));
 console.log("Didala double jump",events,Math.min(...rows.map(r=>r.p2.y)),pcm);
 assert.deepEqual(events,["admit","launch","air-launch","land","idle"]);
 assert.equal(pcm.filter(n=>n===8064).length,2);
 assert.equal(pcm.filter(n=>n===3990).length,1);

 await press(["ArrowDown","Numpad2"],r=>r.p2.down&&r.p2.k);
 await p.clock.runFor(100);
 assert.equal((await wait(r=>!r.p2.k,"release")).p2.frame,1);
 await press("ArrowRight",r=>r.p2.x>750);
 await wait(r=>r.p2.pose==="idle","under roof");
 await press("Numpad2",r=>r.p2.frame===50);
 const roof=await wait(r=>r.p2.pose==="idle","on roof");
 assert(Math.abs(roof.p2.y-492.2)<.01);
 const drop=await press(["ArrowDown","Numpad2"],r=>r.p2.frame===60);
 assert.equal(drop.narutoJump.jumpTimes,0);
 const bottom=await wait(r=>r.p2.pose==="idle","bottom");
 assert.equal(bottom.p2.y,570);
 console.log("Didala roof drop",roof.p2.y,drop.p2.y,bottom.p2.y);

 for(const [key,frame] of [["Numpad1",82],["Numpad4",99]]){
  const cast=await press("Numpad2",r=>r.p2.frame===50&&r.p2.y<530,{key,pred:r=>r.p2.frame===frame});
  assert(cast.p2.k);
  assert.equal(cast.p2.active,"didala-air");
  await wait(r=>r.p2.pose==="idle"&&!r.didalaShots?.length,"recovery");
 }
 console.log("Didala held jump plus touch attack and skill passed");
}
