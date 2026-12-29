import assert from "node:assert/strict";
// Check granted original frames using the true title/selection/training owner; no actor injection.
export async function exerciseUryuuBishaGrants({p,c}){
 const read=()=>p.evaluate(()=>{const rs=bvnStockTrainingFightEvidence.rows;return {f:rs.at(-1),rows:rs.slice(-32)};});
 async function wait(pred,label){for(let i=0;i<500;i++){const w=await read();if(pred(w))return w;await p.clock.runFor(22);}const {f}=await read();throw Error(label+" "+JSON.stringify([f.p1.pose,f.p1.hp,f.p2.pose,f.p2.frame,f.p2.y,f.p2.qi]));}
 const cdp=await c.newCDPSession(p),z=await p.locator('[data-key="Numpad5"]').boundingBox();assert(z);
 const ready=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.qi===300;
 const rows=[],airOnly=process.env.BVN_URYUU_TRAIN_I_GRANTS==="air-j";
 for(const [src,frame,kind] of [["walk",0,"ground"],["砍1",155,"ground"],["砍2",185,"ground"],["砍3",217,"air"],["砍技2",371,"air"],["跳砍",98,"air"]]){
  if(airOnly&&src!=="跳砍")continue;await wait(ready,"both recovered");
  // Turn outward without relying on a dash or on a held button from the previous round.
  const face=(await read()).f,reverse=face.p2.x>=face.p1.x?"ArrowRight":"ArrowLeft";
  await p.keyboard.down(reverse);await wait(w=>w.f.p2.pose==="walk","face away");if(src!=="walk"){await p.keyboard.up(reverse);await wait(ready,"neutral after turning");}
  if(src==="砍技2"){await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="uryuu-up-j","original upper strike");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");}
  else if(src==="跳砍"){await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<470,"authentic jump");await p.keyboard.up("Numpad2");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="uryuu-air","air J");await p.keyboard.up("Numpad1");}
  else if(src!=="walk"){await p.keyboard.down("Numpad1");await wait(w=>src==="砍1"?w.f.p2.frame===146:src==="砍2"?w.f.p2.frame===171:w.f.p2.frame===204,"authentic held normal chain");await p.keyboard.up("Numpad1");}
  const before=frame?await wait(w=>w.f.p2.frame===frame,"source frame "+frame):await read();
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:z.x+z.width/2,y:z.y+z.height/2,id:5}]});
  const cast=await wait(w=>w.f.uryuuBishaClock?.kind===kind,"original I from "+src);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  if(src==="walk")await p.keyboard.up(reverse);
  assert.equal(cast.f.uryuuBishaClock.from,src);assert.equal(cast.f.p2.qi,200);
  assert(!cast.rows.some(r=>r.tick>=before.f.tick&&r.tick<cast.f.tick&&r.p2.frame===1));
  rows.push([src,before.f.p2.frame,cast.f.p2.frame,cast.f.p2.qi]);console.log("true native I cancel",JSON.stringify(rows.at(-1)));
  await p.clock.runFor(7500);
 }
 await wait(ready,"last recovery");assert.equal(rows.length,airOnly?1:6);
 for(const keys of [["ArrowUp","Numpad5"],["Numpad1","Numpad2"],["ArrowUp","Numpad1","Numpad2"],["ArrowDown","Numpad1","Numpad2"]]){
  const t=(await read()).f.tick;for(const key of keys)await p.keyboard.down(key);await p.clock.runFor(75);for(const key of [...keys].reverse())await p.keyboard.up(key);
  await p.clock.runFor(180);const rs=(await read()).rows.filter(r=>r.tick>=t);assert(rs.length>2&&rs.every(r=>r.p2.id==="uryuu"&&r.p2.qi===300&&r.p2.actionState!==50&&!r.uryuuBishaClock));await p.clock.runFor(7000);await wait(ready,"native absent route never changes form");
 }
 console.log("no authored upper I, transform, upper or lower transform");
}
