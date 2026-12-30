import assert from "node:assert/strict";
import {didalaControls} from "./didala-controls.mjs";

export async function exerciseDidalaAirDash({p,c}){
 const {wait,press}=await didalaControls({p,c});
 const start=await wait(r=>r.p2.pose==="idle","start");
 await press("Numpad2",r=>r.p2.frame===50&&r.p2.y<480);
 const first=await press("Numpad3",r=>!!r.p2.sourceTeleport);
 await wait(r=>r.p2.frame===36,"white flash");
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
 const fall=await wait(r=>r.p2.frame===60,"dash fall");
 await press("Numpad3",r=>r.p2.frame===65||r.p2.frame===66);
 const end=await wait(r=>r.p2.pose==="idle","recovery");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),start.tick);
 const dash=rows.map(r=>r.p2).filter(a=>a.sourceTeleport);
 const pcm=await p.evaluate(()=>didalaObserved.pcm.map(a=>a[2]));
 console.log("Touch dash",first.p2.x,fall.p2.x,first.p2.energy,end.p2.energy);
 assert(end.p2.energy>70);
 assert(dash.every(a=>a.sourceTeleport.body===(a.frame>=39)));
 assert.equal(first.p2.energy,70);
 assert.equal(fall.narutoJump.jumpTimes,0);
 assert.equal(fall.p2.x-start.p2.x,180*start.p2.facing);
 assert.equal(end.p2.y,570);
 assert(dash.every(a=>a.y===first.p2.y&&!a.sourceTeleport.applyG&&!a.sourceTeleport.allowBeHit&&!a.sourceTeleport.cross));
 assert.deepEqual(dash.filter(a=>a.vecX).map(a=>a.frame),[33,33,34,34,35,35]);
 assert.equal(pcm.filter(n=>n===7933).length,1);

 await wait(r=>r.p2.energy===100,"energy recovery");
 await press("Numpad2",r=>r.p2.frame===50&&r.p2.y<480);
 await press("Numpad3",r=>!!r.p2.sourceTeleport);
 await wait(r=>r.p2.frame===60,"second fall");
 await press("Numpad4",r=>r.p2.frame===99&&r.didalaShots?.some(q=>q.symbol===73));
 await wait(r=>r.p2.pose==="idle"&&!r.didalaShots?.length,"post-dash U recovery");
}
