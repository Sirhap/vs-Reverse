import assert from "node:assert/strict";

export async function exerciseDidalaAirU({p,c}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(pred,label){
  for(let i=0;i<420;i++){
   const row=await read();
   if(pred(row))return row;
   await p.clock.runFor(18);
  }
  throw Error(label+" "+JSON.stringify((await read()).p2));
 }
 const session=await c.newCDPSession(p);
 async function press(key,pred){
  const point=await p.locator('#local-duel-controls .p2 button[data-key="'+key+'"]:visible').boundingBox();
  assert(point,key);
  await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:point.x+point.width/2,y:point.y+point.height/2}]});
  try{return await wait(pred,key);}
  finally{await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
 }
 const ready=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p1.hp===1000&&!r.didalaShots?.length,"idle");
 for(const chain of [false,true]){
  const start=await ready();
  await press(start.p2.x>start.p1.x?"ArrowLeft":"ArrowRight",r=>Math.abs(r.p2.x-r.p1.x)<42&&r.p1.y===570&&r.p2.y===570);
  const before=await ready();
  await press("Numpad2",r=>r.p2.frame===50&&r.p2.y<(chain?558:480));
  if(chain)await press("Numpad1",r=>r.p2.frame===87);
  await press("Numpad4",r=>r.p2.frame===99&&r.didalaShots?.some(q=>q.symbol===73));
  if(!chain&&process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
  await wait(r=>r.p1.hp===(chain?800:840),"bomb hit");
  await ready();
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before.tick);
  const hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
  const media=await p.evaluate(()=>window.didalaObserved);
  console.log("Touch air U",hits.map(h=>[h.id,h.hpAfter]),media.airU,media.pcm.map(a=>a[2]));
  assert.deepEqual(hits.map(h=>h.id),chain?["tk","tz"]:["tz"]);
  assert.equal(hits.at(-1).detachedSymbol,73);
  assert(rows.some(r=>r.xzJ4?.effects?.some(e=>e.source===825)));
  assert(media.airU>0);
  for(const count of [6234,6345,11520])assert.equal(media.pcm.filter(a=>a[2]===count).length,chain?2:1);
 }
}
