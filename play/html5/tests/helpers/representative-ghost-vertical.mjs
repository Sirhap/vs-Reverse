import assert from "node:assert/strict";

export async function verifyRepresentativeGhostVertical({p,cdp,waitFight}){
  const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const wait=(fn,label)=>waitFight(fn,label).then(w=>w.last);
  const floor=570,down=key=>p.keyboard.down(key),up=key=>p.keyboard.up(key);
  const idle=()=>wait(r=>r.p1.y===floor&&r.p1.frame===1&&r.p1.qi===300&&r.p1.ghostEnergy>=100-1e-9,"actual landing and energy/Qi restored");
  async function jump(y){
    await down("KeyK");const r=await wait(r=>r.p1.y<y&&r.p1.actionState===14&&r.ichigoJump.jumpTimes===1,"real first K");await up("KeyK");return r;
  }
  async function chord(type,{touch=false}={}){
    const before=await read(),dir=type==="up"?"KeyW":"KeyS";
    if(touch){
      const points=await Promise.all([dir,"KeyL"].map(async(key,i)=>{
        const button=p.locator('#local-duel-controls [data-key="'+key+'"]'),b=await button.boundingBox();assert(b?.width&&b?.height,key+" hidden");
        return {id:i+71,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};
      }));
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
    }else{await down(dir);await down("KeyL");}
    const entry=await wait(r=>r?.p1?.ghostStep?.phase==="active"&&r.p1.ghostStep.type===type&&r.p1.qi===before.p1.qi-60,"authentic "+type+" ghost entry");
    if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    else{await up("KeyL");await up(dir);}
    assert(entry.p1.ghostCross&&!entry.p1.ghostCanBeHit);
    assert.equal(entry.p1.frame,type==="up"?59:69);
    const active=await wait(r=>r.p1.ghostStep?.phase==="active"&&Math.abs(r.p1.y-entry.p1.y)>=5,"vertical displacement");
    const pixels=await p.evaluate(()=>{const canvas=document.querySelector("#duel"),data=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;let black=0,blue=0;
      for(let i=0;i<data.length;i+=4){if(data[i+3]===255&&!data[i]&&!data[i+1]&&!data[i+2])black++;if(data[i+2]>100&&data[i+2]>data[i]+50&&data[i+2]>data[i+1]+50)blue++;}return {black,blue};});
    assert(pixels.black>100000);
    if(type==="up"){
      const shadow=await wait(r=>r.p1.ghostStep?.phase==="active"&&r.p1.ghostShadow.paintOrder.length>0,"real signed jump residual image");
      assert(shadow.p1.ghostShadow.captures>0);
      const blue=await p.evaluate(()=>{const c=document.querySelector("#duel"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+2]>100&&d[i+2]>d[i]+50&&d[i+2]>d[i+1]+50)n++;return n;});
      assert(blue>20);pixels.residualBlue=blue;
    }
    const end=await wait(r=>r.p1.ghostStep?.phase==="ended"&&r.p1.ghostStep.type===type&&r.p1.qi===before.p1.qi-60,"source ghost end");
    const trace=(await rows()).filter(r=>r.tick>=entry.tick&&r.tick<=end.tick);
    assert(trace.every(r=>r.world===entry.world&&r.p2.frame===entry.p2.frame&&r.p2.x===entry.p2.x&&!r.contacts.length));
    assert(!end.p1.ghostCross&&end.p1.ghostCanBeHit);
    assert(type==="up"?end.p1.y<entry.p1.y:end.p1.y>entry.p1.y);
    if(type==="up"){
      assert.equal(end.p1.ghostStep.steps,13);
      assert(end.p1.ghostVy<0&&Math.abs(end.p1.ghostDampingY+end.p1.ghostVy/10)<1e-9,"source post-ghost upward damping");
    }
    return {type,before,entry,active,end,pixels};
  }
  await p.clock.runFor(80);
  const ground=await chord("up");
  assert.deepEqual([ground.entry.p1.ghostStep.dashCost,ground.entry.p1.ghostStep.jumpTimes,ground.entry.p1.ghostEnergy,ground.end.p1.ghostStep.endJumps],
    [20,1,0,2]);
  assert(!ground.entry.p1.ghostOverload);
  // Now energy is zero but not overdrawn. W+L while the genuine first
  // upward drift is still active must pay the ordinary air dash first and
  // reject the later ghost; do not steal its 60 Qi or freeze the world.
  await down("KeyW");await down("KeyL");
  const fallback=await wait(r=>[34,35].includes(r.p1.frame)&&r.ichigoDash?.phase!=="waiting","ordinary air dash retained after denied ghost");
  await up("KeyL");await up("KeyW");
  assert.equal(fallback.p1.qi,ground.end.p1.qi);assert.equal(fallback.p1.ghostStep.phase,"ended");
  assert(fallback.world>ground.end.world);
  console.log("ground+ordinary fallback passed");await idle();

  await jump(550);
  const air=await chord("up");
  assert.deepEqual([air.entry.p1.ghostStep.dashCost,air.entry.p1.ghostStep.jumpTimes,air.entry.p1.ghostEnergy,air.end.p1.ghostStep.endJumps],
    [30,-1,0,-1]);
  assert(air.entry.p1.ghostOverload);
  console.log("air W+L passed");await idle();

  await jump(555);
  const descend=await chord("down",{touch:true});
  assert.deepEqual([descend.entry.p1.ghostStep.dashCost,descend.entry.p1.ghostStep.jumpTimes],[0,1]);
  assert(Math.abs(descend.entry.p1.ghostEnergy-(descend.before.p1.ghostEnergy-80))<1e-8);
  assert.equal(descend.end.p1.ghostStep.endReason,"bottom");
  assert(descend.end.p1.ghostStep.steps<13);
  await wait(r=>r.p1.y===floor&&r.p1.frame===1,"real ghost down landing");
  await idle();
  await jump(535);
  await down("KeyK");
  await wait(r=>r.ichigoJump?.event==="air-launch"&&r.ichigoJump.jumpTimes===0,"genuine second jump exhausts ordinary air-dash budget");
  await up("KeyK");
  const spent=await chord("up");
  assert.deepEqual([spent.entry.p1.ghostStep.dashCost,spent.entry.p1.ghostStep.jumpTimes,spent.end.p1.ghostStep.endJumps],[0,-1,-1]);
  assert(!spent.entry.p1.ghostOverload);
  assert(Math.abs(spent.entry.p1.ghostEnergy-(spent.before.p1.ghostEnergy-80))<1e-8);
  await down("KeyK");await p.clock.runFor(120);await up("KeyK");
  assert(!(await rows()).some(r=>r.tick>spent.end.tick&&r.ichigoJump?.event==="air-launch"),"exhausted jump count must not mint another K before floor");
  await wait(r=>r.p1.y===floor&&r.p1.frame===1,"real return from exhausted ghost-up");

  // Vertical ghost roots and the ordinary dash fallback may never borrow
  // the ground walk-only effect #313/#21.
  const final=await read();assert(final.ghostStepFx.available);
  assert(!final.ghostStepFx.events.some(e=>e.type==="spawn"));
  const summarise=({entry,end,pixels})=>({type:entry.p1.ghostStep.type,dashCost:entry.p1.ghostStep.dashCost,jumps:entry.p1.ghostStep.jumpTimes,
    endJumps:end.p1.ghostStep.endJumps,fromY:entry.p1.y,toY:end.p1.y,qi:entry.p1.qi,energy:entry.p1.ghostEnergy,
    steps:end.p1.ghostStep.steps,endReason:end.p1.ghostStep.endReason,pixels});
  console.log(JSON.stringify({ground:summarise(ground),air:summarise(air),down:summarise(descend),noPrepay:summarise(spent),regularDashFallback:true}));
}
