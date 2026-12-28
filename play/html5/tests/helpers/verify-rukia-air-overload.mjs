import assert from "node:assert/strict";
export async function verifyRukiaAirOverload({p,c,until,down,up,touchCombat,actorSymbol}){
 const shikai=actorSymbol===952,ground=shikai?"shikai":"walk",groundDash=shikai?"shikai-dash":"dash",
  jump=shikai?"shikai-jump":"jump",airDash=shikai?"shikai-air-dash":"air-dash",prefix=shikai?"shikai-":"",
  rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),wait=(f,label,step=4)=>until(f,label,{step,n:1500});
 const idle=w=>w.g.r.p1Mode===ground&&w.g.r.p1.frame===1&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function chord(keys,on){
  if(cdp){
   const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));
   assert(boxes.every(b=>b?.width>0&&b.height>0));
   await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});
  }else for(const key of on?keys:[...keys].reverse())await(on?down(key):up(key));
 }
 const native=()=>p.evaluate(shikai=>shikai?__shikaiAirDashNative.slice():__nativeAirDash,shikai);
 await wait(w=>idle(w)&&w.g.r.p1.energy===100,"authentic idle full stamina");
 const start=(await rows()).at(-1).world;
 for(const [i,key] of ["a","d","a","d"].entries()){
  const keys=[key,"l"];await chord(keys,true);
  const d=(await wait(w=>w.g.r.p1Mode===groundDash&&w.g.r.held.l,"actual ground L "+(i+1))).g.r;
  await chord(keys,false);assert.equal(d.p1.energy,80-i*20);
  const landed=(await wait(idle,"original ground dash returns")).g.r;assert.equal(landed.p1.energy,80-i*20);
 }
 const afterGround=(await rows()).at(-1).world,mediaStart=(await native()).length;
 async function startJump(){
  await down("k");
  const a=(await wait(w=>w.g.r.p1Mode===jump&&w.g.r.p1.y<530,"true K above 530")).g.r;
  await up("k");return a;
 }
 await startJump();await down("l");
 const paid=(await wait(w=>w.g.r.p1Mode===airDash&&w.g.r.held.l,"real L overdraws remaining 20")).g.r;
 await up("l");assert.equal(paid.p1.energy,0);assert(paid.dashOverload);
 await wait(idle,"original air dash handoff and landing");
 const low=await startJump();assert(low.dashOverload&&low.p1.energy<30);
 await down("l");
 const denied=(await wait(w=>w.g.r.world>low.world&&w.g.r.held.l&&w.g.r.p1Mode===jump,"real low-energy L poll")).g.r;
 await up("l");assert(denied.dashOverload&&denied.p1.energy>=low.p1.energy&&denied.p1.energy<30);
 assert(!(await rows()).some(r=>r.world>low.world&&r.world<=denied.world&&r.events.some(e=>e.type===prefix+"air-dash-enter")));
 await wait(idle,"denied K naturally lands");
 const clear=(await wait(w=>idle(w)&&w.g.r.p1.energy>30&&!w.g.r.dashOverload,"original overload +0.6 crosses strict >30",5)).g.r;
 await startJump();await down("l");
 const again=(await wait(w=>w.g.r.p1Mode===airDash&&w.g.r.held.l,"original recovered L pays again")).g.r;
 await up("l");assert.equal(again.dashOverload,false);
 await wait(idle,"original second flight lands");
 const rr=(await rows()).filter(r=>r.world>start),events=rr.flatMap(r=>r.events),groundPays=events.filter(e=>e.type===prefix+"dash-enter"),
  airPays=events.filter(e=>e.type===prefix+"air-dash-enter"),launches=events.filter(e=>e.effect===365);
 assert.deepEqual(groundPays.map(e=>[e.energyBefore,e.energyAfter,e.energyOverLoad]),[[100,80,false],[80,60,false],[60,40,false],[40,20,false]]);
 assert.equal(airPays.length,2);assert.deepEqual([airPays[0].energyBefore,airPays[0].energyAfter,airPays[0].energyOverLoad],[20,0,true]);
 assert.equal(airPays[1].energyOverLoad,false);assert(Math.abs(airPays[1].energyBefore-airPays[1].energyAfter-30)<1e-9);
 assert.equal(launches.length,2);assert(launches.every(e=>e.sound===18));assert(rr.every(r=>r.p1.actorSymbol===actorSymbol&&r.p1.hp===1000&&r.p2.hp===1000));
 const recover=rr.filter(r=>r.world>paid.world&&r.world<=clear.world);
 for(let i=1;i<recover.length;i++){
  const before=recover[i-1],after=recover[i],gain=after.p1.energy-before.p1.energy;
  if(before.dashOverload&&gain>1e-8)assert(Math.abs(gain-.6)<1e-8);
  if(before.dashOverload&&!after.dashOverload)assert(after.p1.energy>30);
 }
 const out=(await native()).slice(mediaStart);
 assert.equal(out.filter(([id])=>id===18).length,2);assert(out.some(([id])=>id===365)&&out.some(([id])=>id==="actor")&&out.some(([id])=>id==="shadow"));
 assert(!rr.some(r=>r.world>afterGround&&r.events.some(e=>e.type===prefix+"dash-enter")));
 console.log(JSON.stringify({actorSymbol,input:touchCombat?"trusted-touch":"keyboard",groundPay:groundPays.map(e=>e.energyAfter),
  airPay:airPays.map(e=>[e.energyBefore,e.energyAfter,e.energyOverLoad]),denied:[low.p1.energy,denied.p1.energy],clear:clear.p1.energy,
  originalDraws:out.reduce((o,[id])=>(o[id]=(o[id]||0)+1,o),{}),returnedToIdle:true}));
}
