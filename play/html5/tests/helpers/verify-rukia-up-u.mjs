import assert from "node:assert/strict";
export async function verifyRukiaUpU({p,c,until,down,up}){
  const cdp=await c.newCDPSession(p),points=[];
  for(const [i,k] of ["KeyW","KeyU"].entries()){
    const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();
    assert(r?.height>0);points.push({id:i+1,x:r.x+r.width/2,y:r.y+r.height/2});
  }
  const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.map(r=>({w:r.world,f:r.p1.frame,a:r.p1,b:r.p2,
    mode:r.p1Mode,freeze:r.freeze,hit:r.upUContact,fx:r.upUImpactFx,events:r.events,ground:r.upUFloorFx,shine:r.upUShine,shade:r.upUShineColor})));
  const audio=()=>p.evaluate(()=>window.__neutralUVoices);
  const idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
  const direct=async()=>{await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
    await until(w=>w.g.r.p1Mode==="up-u","trusted W+U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};
  const scenario=process.env.BVN_RUKIA_UP_U_SCENARIO??"direct";
  for(const close of scenario==="link"?[]:[false,true]){
    if(close){
      await down("d");await until(w=>w.g.r.p2.x-w.g.r.p1.x<=105,"walk into growing second marker");
      await up("d");await until(w=>idle(w)&&w.g.r.p1.facing===1,"face target");
    }else{
      await down("a");await until(w=>w.g.r.held.left&&w.g.r.p1.facing===-1,"turn away");await up("a");
      await until(w=>idle(w)&&w.g.r.p1.facing===-1,"settle facing away",{step:4});
    }
    const start=(await rows()).at(-1).w,vc=(await audio()).length;await direct();
    if(close){await until(w=>w.g.r.p2.hp===870&&w.g.r.freeze>0,"anchored upper ice did not hit");
      if(process.env.BVN_RUKIA_UP_U_SHOT)await p.screenshot({path:process.env.BVN_RUKIA_UP_U_SHOT});}
    await until(idle,"up+U and living target recovered");
    const run=(await rows()).filter(r=>r.w>start),hits=run.filter(r=>r.hit),heard=(await audio()).slice(vc);
    assert(run.some(r=>r.f===469));assert.deepEqual(run.flatMap(r=>r.events).filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId]),[[443,77],[445,82]]);
    assert(run.flatMap(r=>r.events).some(e=>e.frame===445&&e.color===0x28e0f8));
    if(close){
      assert.equal(hits.length,1);const hit=hits[0];
      assert(hit.f>=445&&hit.f<=447);assert.equal(hit.hit.hpBefore-hit.hit.hpAfter,130);assert.equal(hit.freeze,24);assert.equal(hit.fx?.source,679);
      assert.deepEqual([...new Set(run.flatMap(r=>(r.ground??[]).map(e=>e.source)))],[543,261]);
      assert.equal(hit.hit.hurtVelocity.y,-12);assert.deepEqual(heard,[77,82,1,6,16,22]);
      assert(run.some(r=>r.b.frame===1046)&&run.some(r=>r.b.frame===1070)&&run.some(r=>r.b.frame===1079));
    }else{assert.equal(hits.length,0);assert.equal(run.at(-1).b.hp,1000);assert.deepEqual(heard,[77,82]);}
    console.log(JSON.stringify({upU:true,near:close,contactFrame:hits[0]?.f??null,audio:heard}));
  }
  if(scenario==="direct"){
    await until(w=>idle(w)&&w.g.r.p2.hp===1000,"upper platform victim restored");
    const lifted=(await rows()).at(-1);assert(lifted.b.y<lifted.a.y,"the original launch should have landed Naruto above street level");
    // A jab cannot reach across elevations; the vertical ice at F446/447 can.
    await down("d");await until(w=>w.g.r.p2.x-w.g.r.p1.x<=75,"approach from below");await up("d");await until(idle,"under the raised floor");
    const since=(await rows()).at(-1).w;await direct();await until(idle,"ice reached the upper floor");
    const hit=(await rows()).filter(r=>r.w>since).find(r=>r.hit)?.hit;
    assert(hit);assert(hit.target.y<hit.attacker.y);assert.equal(hit.hpAfter,870);
    console.log(JSON.stringify({crossElevation:true,upperTargetY:hit.target.y,fromY:hit.attacker.y,frame:hit.sourceFrame}));return;
  }
  // At the original Down+J grant, the target is still in the airborne hurt
  // state. The new attack may only hit the actual cached body, once.
  await until(w=>idle(w)&&w.g.r.p2.hp===1000,"before down+J cancel");
  const start=(await rows()).at(-1).w;
  await p.keyboard.down("s");await p.keyboard.down("j");await until(w=>w.g.r.p1Mode==="down-j","real down+J");
  await p.keyboard.up("s");await p.keyboard.up("j");
  await p.keyboard.down("w");await p.keyboard.down("u");await until(w=>w.g.r.p1Mode==="up-u","F270 skill grant");
  await p.keyboard.up("w");await p.keyboard.up("u");await until(idle,"linked upper ice recovered");
  const run=(await rows()).filter(r=>r.w>start),grant=run.flatMap(r=>r.events).find(e=>e.type==="up-u-request");
  assert.equal(grant?.grantFrame,270);const hit=run.find(r=>r.hit)?.hit;
  assert(hit);assert.equal(hit.hpBefore,940);assert.equal(hit.hpAfter,810);assert.equal(hit.hurtVelocity.y,-9);
  console.log(JSON.stringify({downJToUpU:270,damage:130,targetWasAirborne:true,hitFrame:hit.sourceFrame}));
  const row=(await rows()).at(-1);
  if(row.a.x>row.b.x-65){
    await down("a");await until(w=>w.g.r.p1.x<w.g.r.p2.x-65,"walk to original side");await up("a");
    await until(w=>idle(w)&&w.g.r.p1.facing===1,"turn back");
  }
}
