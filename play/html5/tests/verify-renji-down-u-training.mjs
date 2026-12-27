import assert from "node:assert/strict";
export async function verifyRenjiDownUTraining({p,cdp,wait,read}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const ready=w=>idle(w)&&!w.f.p2.renjiDownUShots?.length;
 const rowsSince=base=>p.evaluate(b=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=b),base);
 async function keys(on,touch){
  const keys=["ArrowDown","Numpad4"];
  if(touch){const points=await Promise.all(keys.map(async(key,i)=>{const box=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(box?.height,key);return {id:i+4,x:box.x+box.width/2,y:box.y+box.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?points:[]});}
  else for(const key of on?keys:keys.reverse())await p.keyboard[on?"down":"up"](key);
 }
 await wait(ready,"original recovery");const {f}=await read(),toward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",away=toward==="ArrowLeft"?"ArrowRight":"ArrowLeft";
 for(const [key,touch,position] of [[toward,false,"near"],[away,true,"far"]]){
  await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&(position==="near"?Math.abs(w.f.p1.x-w.f.p2.x)<65:Math.abs(w.f.p1.x-w.f.p2.x)>220),"reach "+position);
  await p.keyboard.up(key);await wait(ready,"idle launch");const base=(await read()).f.tick,[audioStart,inkStart]=await p.evaluate(()=>[rooftopObserved.formats.length,rooftopObserved.renjiDownUInk??0]);
  await keys(true,touch);await wait(w=>w.f.p2.active==="renji-down-u","actual S+U");await keys(false,touch);await wait(ready,"detached retirement");
  const rows=await rowsSince(base),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),spawn=rows.find(r=>r.p2.renjiDownUShots?.[0]?.frame===2);
  assert.equal(spawn.p2.frame,336);assert.equal(spawn.p2.renjiDownUShots[0].x,spawn.p1.x);assert(rows.some(r=>r.p2.renjiDownUQi===10));
  assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity.y]),[["zh2",5,1000,890,6,-16]]);
  assert(rows.some(r=>r.p2.frame===1&&r.p2.renjiDownUShots?.[0]?.frame===35));assert(!rows.some(r=>r.p1.actionState===22));assert(rows.some(r=>r.renjiDirection.effects.some(e=>e.source===507)));
  const audio=await p.evaluate(b=>rooftopObserved.formats.slice(b).map(a=>a.join()),audioStart);
  for(const fmt of ["44100,2,71424","22050,2,8261","22050,1,9024"])assert(audio.includes(fmt),fmt);
  const ink=await p.evaluate(()=>rooftopObserved.renjiDownUInk??0)-inkStart;assert(ink>0);
  console.log(JSON.stringify({position,touch,ink,spawnX:spawn.p1.x,hit:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),minY:Math.min(...rows.map(r=>r.p1.y)),audio}));
 }
 // Launch under a real jumping target. Its X is captured, its Y is not.
 // With the signed, warm F54–78 body a low target can be hit in flight.
 await keys(true,false);await wait(w=>w.f.p2.frame===334,"original cast before child");await keys(false,false);
 await p.keyboard.down("KeyK");await wait(w=>w.f.p1.y<567,"target leaves ground");await p.keyboard.up("KeyK");
 const low=(await read()).f.tick;await wait(ready,"low aerial reaction recovered");
 const lowHits=(await rowsSince(low)).filter(r=>r.contacts.some(h=>h.id==="zh2"));assert.equal(lowHits.length,1);
 assert(lowHits[0].p1.y<567&&lowHits[0].contacts[0].hurtVelocity.y===-13);console.log(JSON.stringify({lowAirHitY:lowHits[0].p1.y}));
 // Land on the real left city platform before the higher jump. This
 // avoids all three distinct F5/6/7 heights, not just the first one.
 await p.keyboard.down("KeyA");await wait(w=>w.f.p1.x<265&&w.f.p1.pose==="walk","get under left source roof");await p.keyboard.up("KeyA");await wait(ready,"ground at left roof");
 await p.keyboard.down("KeyK");await wait(w=>w.f.p1.y<486,"pass above platform");await p.keyboard.up("KeyK");await wait(w=>idle(w)&&w.f.p1.y<500,"actual platform landing");
 await p.keyboard.down("KeyK");await wait(w=>w.f.p1.frame===64&&w.f.p1.y<418,"source platform jump");await p.keyboard.up("KeyK");
 const base=(await read()).f.tick;await keys(true,false);await wait(w=>w.f.p2.active==="renji-down-u","S+U under airborne target");await keys(false,false);await wait(ready,"true miss recovery");
 const rows=await rowsSince(base),windows=rows.filter(r=>[5,6,7].includes(r.p2.renjiDownUShots?.[0]?.frame));assert(windows.length);assert(rows.every(r=>r.contacts.length===0));console.log(JSON.stringify({missY:windows.map(r=>r.p1.y)}));

 await p.keyboard.down("KeyD");await wait(w=>w.f.p1.x>325&&w.f.p1.y>=570,"walk off the real platform");await p.keyboard.up("KeyD");await wait(ready,"restore ground target for J3 grant");
 const chainBase=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===181,"J3 preceding grant");await p.keyboard.up("Numpad1");await keys(true,false);
 await wait(w=>w.f.p2.active==="renji-down-u","J3 grants down U");await keys(false,false);await wait(ready,"true J3 S+U end");
 const chain=await rowsSince(chainBase);assert(chain.some(r=>r.p2.frame===185)&&chain.some(r=>r.contacts.some(h=>h.id==="zh2"&&h.sourceFrame===5)));
 const late=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===181,"J3 before expiration");await p.keyboard.up("Numpad1");await wait(w=>w.f.p2.frame===193,"J3 expired");
 await keys(true,false);await wait(w=>w.f.p2.frame===196,"late S+U remains J3");await keys(false,false);await wait(ready,"late J3 end");assert(!(await rowsSince(late)).some(r=>r.p2.active==="renji-down-u"));
 console.log(JSON.stringify({actualGrant:185,lateRefusal:193}));
}
