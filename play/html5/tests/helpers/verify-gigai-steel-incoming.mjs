import assert from "node:assert/strict";
export async function verifyGigaiSteelIncoming({p,c,until,down,up,touchCombat}){
 const wait=(fn,label,step=4)=>until(fn,label,{step,n:1700}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.pose==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function superKeys(on){
  if(cdp){const b=await Promise.all(["KeyS","KeyI"].map(key=>p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox()));assert(b.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?b.map((q,i)=>({x:q.x+q.width/2,y:q.y+q.height/2,id:i+1})):[]});}
  else if(on){await down("s");await down("i");}else{await up("i");await up("s");}
 }
 // Positive: true adjacent opposing seat; J begins before source F729 takes
 // the world, then the punch resumes on F768 rather than advancing off-screen.
 await wait(w=>idle(w)&&w.g.r.p1.hp===1000&&w.g.r.restore.seats.p1.qi===300,"original Gigai steel ready");
 if(Math.abs((await rows()).at(-1).p2.x-(await rows()).at(-1).p1.x)>28){await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<=25,"actual opposing fist proximity");await up("d");}
 await wait(idle,"actual standing before source cast");
 let stamp=(await rows()).at(-1).world;let before=await p.evaluate(()=>__shikaiSteelIncoming);
 await superKeys(true);const start=await wait(w=>w.g.r.p1Mode==="super-bisha","source #499 S+I",2);assert(start.g.r.p1.frame<=727);
 await superKeys(false);await p.keyboard.down("Numpad1");await wait(w=>w.g.r.p2Mode==="j1","real opposing punch queued",2);await p.keyboard.up("Numpad1");
 const hit=(await wait(w=>w.g.r.gigaiSteelContact?.kind==="steel","original #499 yellow steel contact",2)).g.r,cx=hit.gigaiSteelContact;
 assert.deepEqual([cx.targetActor,cx.sourceFrame,cx.hpBefore,cx.hpAfter,cx.energyBefore,cx.energyAfter,cx.effect.soundId,hit.freeze],[499,132,1000,994,100,96,31,24]);assert([768,769].includes(cx.victimFrame));
 assert.equal(hit.p1Mode,"super-bisha");assert.equal(hit.p1.hitGap,4);assert.equal(hit.steelTint,"super-steel");
 await wait(w=>!w.g.r.freeze&&w.g.r.steelTint===null,"actual tint recovered");
 await wait(idle,"both real actors return to standing",18);
 const r=(await rows()).filter(w=>w.world>=stamp),n=await p.evaluate(()=>__shikaiSteelIncoming),samples=n.sounds.slice(before.sounds.length);
 assert.equal(r.filter(w=>w.gigaiSteelContact).length,1);const held=r.filter(w=>w.p1.casterOnly).map(w=>w.p2.frame);assert(held.length>30&&new Set(held).size===1&&[130,131].includes(held[0]));assert(samples.includes(8064)&&samples.includes(30848)&&samples.indexOf(8064)<samples.indexOf(30848));
 assert(n.draws.spark>before.draws.spark&&n.draws.tint>before.draws.tint&&n.tints.slice(before.tints.length).some(t=>t.yellow>5));
 // Negative: J attempted only after cut-in starts must remain frozen/ignored.
 await wait(w=>idle(w)&&w.g.r.p1.hp===1000&&w.g.r.restore.seats.p1.qi===300,"real return to full hp and qi",20);
 stamp=(await rows()).at(-1).world;await superKeys(true);await wait(w=>w.g.r.p1Mode==="super-bisha"&&w.g.r.p1.casterOnly,"second actual cut-in",2);await superKeys(false);
 await p.keyboard.down("Numpad1");await p.clock.runFor(80);await p.keyboard.up("Numpad1");await wait(idle,"cut-in rejected late fist and returned",18);
 const neg=(await rows()).filter(w=>w.world>stamp);assert(!neg.some(w=>w.gigaiSteelContact||w.p2Mode==="j1"));
 console.log(JSON.stringify({gigaiSteel:true,contact:[cx.sourceFrame,cx.victimFrame,cx.hpAfter,cx.energyAfter],freeze:hit.freeze,samples,tinted:n.tints.length,lateRejected:true}));
}
