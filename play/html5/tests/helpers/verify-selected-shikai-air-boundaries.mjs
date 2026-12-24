import assert from "node:assert/strict";
export async function verifySelectedShikaiAirBoundaries({p,c,until,down,up,touchCombat}){
 const wait=(fn,label,step=5)=>until(fn,label,{step,n:1200}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function chord(keys,on){if(cdp){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});}
  else if(on){for(const k of keys)await down(k);}else{for(const k of keys.slice().reverse())await up(k);}}
 await wait(w=>idle(w)&&w.g.r.p1.y===570,"direct Shijie main floor");
 let stamp=(await rows()).at(-1).world;
 await chord(["s","k"],true);await wait(w=>w.g.r.held.s&&w.g.r.held.k&&w.g.r.p1.y===570,"actual main-floor S+K refuses through-floor drop");await chord(["s","k"],false);
 await wait(w=>idle(w)&&!w.g.r.held.s&&!w.g.r.held.k,"actual main-floor refusal settles");
 assert(!(await rows()).filter(w=>w.world>stamp).some(w=>w.events.some(e=>e.type==="shikai-jump-drop")));
 stamp=(await rows()).at(-1).world;
 await down("k");await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y<510,"real high K before missing air I");await up("k");
 await chord(["i"],true);const noAirI=(await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.inAir&&w.g.r.held.i,"direct airborne real I has no source grant")).g.r;
 assert.equal(noAirI.restore.seats.p1.qi,300);await chord(["i"],false);await wait(idle,"actual normal jump landing with rejected I");
 assert(!(await rows()).filter(w=>w.world>stamp).some(w=>w.events.some(e=>e.type.includes("bisha-request"))));
 // Independently land on a real roof then use the original S+K drop input.
 const start=(await rows()).at(-1),left=start.p1.x<500,dir=left?"a":"d";
 await down("k");await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y<500,"rise above authentic roof");await up("k");
 await down(dir);await wait(w=>left?w.g.r.p1.x<282:w.g.r.p1.x>732,"actual air steering above source roof");await up(dir);
 const roof=(await wait(w=>idle(w)&&w.g.r.p1.y<570,"actual platform landing for drop")).g.r;
 stamp=(await rows()).at(-1).world;
 await chord(["s","k"],true);await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.frame===68,"real original S+K source F68 drop");await chord(["s","k"],false);
 await wait(w=>idle(w)&&w.g.r.p1.y===570,"true platform drop lower floor recovery");
 const r=(await rows()).filter(w=>w.world>stamp),events=r.flatMap(w=>w.events);
 assert(events.some(e=>e.type==="shikai-jump-drop"&&e.frame===68));assert(!events.some(e=>e.type==="shikai-air-jump"||e.type==="shikai-jump-launch"));
 assert(r.some(w=>w.p1Mode==="shikai-jump"&&w.p1.frame===68&&w.p1.jumpTimes===0&&w.p1.bodyWarm));
 assert(events.some(e=>e.type==="shikai-jump-land"&&e.frame===73)&&r.some(w=>w.p1.frame===74||w.p1.frame===75)&&events.some(e=>e.type==="shikai-jump-idle"&&e.callbackFrame===78));
 assert(r.every(w=>w.p1.fighterId==="rukia_shijie"));
 console.log(JSON.stringify({selectedAirBoundaries:true,mainS_KRejected:true,airIRejected:true,qiAfter:300,roofY:roof.p1.y,dropFrame:68,land:73,idle:78}));
 const returnKey=left?"d":"a";await down(returnKey);await wait(w=>left?w.g.r.p1.x>=374:w.g.r.p1.x<=630,"actual walk back to central floor");await up(returnKey);await wait(idle,"central floor before independent jump checks");
}
