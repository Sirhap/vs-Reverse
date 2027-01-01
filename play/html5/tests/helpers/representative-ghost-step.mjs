import assert from "node:assert/strict";

// Genuine Mode40 ground S+L. Use signed action receipts only as witnesses of
// the actual physical input, displacement, rendered pixels and Qi/energy.
export async function verifyRepresentativeGhostStep({p,waitFight}){
  const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
  const all=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  async function ghost(expectedOverload){
    const before=await read();
    await p.keyboard.down("KeyS");await p.keyboard.down("KeyL");
    const entry=(await waitFight(r=>r?.p1?.ghostStep?.phase==="active"&&r.p1.qi===before.p1.qi-60,"source ghost entry")).last;
    await p.keyboard.down("ArrowRight");await p.clock.runFor(160);
    await p.keyboard.up("KeyL");await p.keyboard.up("KeyS");await p.keyboard.up("ArrowRight");
    const active=await read();
    assert.equal(active.p1.qi,before.p1.qi-60,"Ground S+L must pay 60 Qi, not merely guard");
    assert.notEqual(active.p1.x,before.p1.x,"Ground S+L actual displacement");
    assert.equal(active.p1.ghostStep.phase,"active");
    assert(active.p1.ghostCross&&!active.p1.ghostCanBeHit);
    assert.equal(active.p1.ghostOverload,expectedOverload);
    assert.equal(active.p1.ghostEnergy,expectedOverload?0:20);
    assert.equal(active.p2.x,entry.p2.x);
    assert.equal(active.p2.frame,entry.p2.frame);
    assert.equal(active.world,entry.world);
    assert(active.p1.ghostShadow.captures>0);
    const pixels=await p.evaluate(()=>{
      const canvas=document.querySelector("#duel"),data=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
      let black=0,blue=0;
      for(let i=0;i<data.length;i+=4){
        if(data[i+3]===255&&data[i]===0&&data[i+1]===0&&data[i+2]===0)black++;
        if(data[i+2]>100&&data[i+2]>data[i]+50&&data[i+2]>data[i+1]+50)blue++;
      }
      return {black,blue};
    });
    assert(pixels.black>100000&&pixels.blue>20,JSON.stringify(pixels));
    const ended=await waitFight(r=>r?.p1?.ghostStep?.phase==="ended","ground ghost end");
    const row=ended.last;
    assert.equal(row.p1.qi,before.p1.qi-60);
    assert.equal(row.p1.ghostStep.steps,13);
    assert(!row.p1.ghostCross&&row.p1.ghostCanBeHit);
    const trace=(await all()).filter(r=>r.tick>=entry.tick&&r.tick<=row.tick);
    assert(trace.every(r=>r.world===entry.world&&r.p2.x===entry.p2.x&&r.contacts.length===0));
    assert(Math.abs(Math.abs(row.p1.x-entry.p1.x)-100)<=4,"source raw velocity 8 / speed plus .5");
    return {entry:entry.p1.x,exit:row.p1.x,qi:row.p1.qi,energy:row.p1.ghostEnergy,steps:row.p1.ghostStep.steps,pixels,overload:row.p1.ghostOverload};
  }
  const first=await ghost(false);
  await p.clock.runFor(25);
  const second=await ghost(true); // source hasEnergy(80,true) permits one overdraft
  await p.clock.runFor(30);
  const beforeReject=await read();
  await p.keyboard.down("KeyS");await p.keyboard.down("KeyL");await p.clock.runFor(120);
  await p.keyboard.up("KeyS");await p.keyboard.up("KeyL");
  const rejected=await read();
  assert.equal(rejected.p1.qi,beforeReject.p1.qi);
  assert.equal(rejected.p1.x,beforeReject.p1.x);
  assert(!rejected.p1.ghostCross);
  assert(rejected.world>beforeReject.world,"denied ghost must not freeze world");
  await p.keyboard.down("ArrowRight");await p.clock.runFor(150);await p.keyboard.up("ArrowRight");
  assert.notEqual((await read()).p2.x,rejected.p2.x,"opponent actual movement restored");
  console.log(JSON.stringify({first,second,overloadRejected:true,worldResumed:true,originalSourceSound:"missing"}));
}
