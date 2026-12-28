import assert from "node:assert/strict";
export async function verifyRenjiDirectionTraining({p,cdp,wait,read}){
 const touch=process.env.BVN_RENJI_DIRECTION_TOUCH==="1",trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 await wait(idle,"source normal recovery");
 async function moveGap(gap){
  let {f}=await read();const dir=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",face=dir==="ArrowLeft"?-1:1;
  if(Math.abs(f.p2.x-f.p1.x)<=gap||f.p2.facing!==face){
   await p.keyboard.down(dir==="ArrowLeft"?"ArrowRight":"ArrowLeft");
   await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>gap+45,"back for directional approach");await p.keyboard.up(dir==="ArrowLeft"?"ArrowRight":"ArrowLeft");
   await wait(idle,"gap back idle");
  }
  await p.keyboard.down(dir);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=gap&&w.f.p2.pose==="walk","approach exact input gap");
  await p.keyboard.up(dir);return wait(idle,"approach idle");
 }
 async function keys(which,on,viaTouch){
  const keys=[which==="down"?"ArrowDown":"ArrowUp","Numpad1"];
  if(viaTouch){
   const points=await Promise.all(keys.map(async (key,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.height,key);return {id:i+10,x:b.x+b.width/2,y:b.y+b.height/2};}));
   await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?points:[]});
  }else if(on){for(const key of keys)await p.keyboard.down(key);}
  else{for(const key of [...keys].reverse())await p.keyboard.up(key);}
 }
 if(process.env.BVN_RENJI_DIRECTION_MOTION==="1"){
  const f=(await read()).f,key=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";
  await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>115&&w.f.p2.x>100&&w.f.p2.x<800,"moving original open gap");
  let base=(await read()).f.tick;
  await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="renji-direction-j","walk to original W+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");await p.keyboard.up(key);await wait(idle,"walk direction recovers");
  const transition=async(base,label)=>{
   const rows=(await trace()).filter(r=>r.tick>=base),i=rows.findIndex(r=>r.p2.active==="renji-direction-j"),prev=rows.slice(0,i).reverse().find(r=>r.worldRan),now=rows[i];
   assert(prev&&now);return {label,prior:[prev.p2.frame,prev.p2.x,prev.p2.vecX],next:[now.p2.frame,now.p2.x,now.p2.vecX],delta:now.p2.x-prev.p2.x};
  };
  const walking=await transition(base,"walk");
  // Far enough to avoid body push, away from the stage wall.
  base=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===180,"real J3 before F185");
  await p.keyboard.down("ArrowUp");await wait(w=>w.f.p2.active==="renji-direction-j","J3 to actual W+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");await wait(idle,"J3 cancel recovers");
  const cancelling=await transition(base,"J3");console.log(JSON.stringify({motionEntry:[walking,cancelling]}));
  for(const t of [walking,cancelling]){assert.equal(Math.abs(t.prior[2]),8);assert.equal(t.next[2],0);assert(Math.abs(t.delta-t.prior[2]*.5)<1e-9,"missing old world velocity on "+t.label);}
  assert.equal(cancelling.prior[0],185);return;
 }
 for(const [which,gap,viaTouch] of (process.env.BVN_RENJI_STEEL_ONLY==="1"?[]:[["down",75,touch],["up",45,!touch]])){
  await moveGap(gap);
  const f=(await read()).f,base=f.tick,before=await p.evaluate(()=>({formats:rooftopObserved.formats,ink:rooftopObserved.renjiDirectionInk??0}));
  await keys(which,true,viaTouch);await wait(w=>w.f.p2.active==="renji-direction-j","real direction J start "+which);await keys(which,false,viaTouch);
  await wait(w=>idle(w),"direction strike real target recovery");
  const rows=(await trace()).filter(r=>r.tick>=base),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),m=await p.evaluate(()=>({formats:rooftopObserved.formats,ink:rooftopObserved.renjiDirectionInk??0,fly:rooftopObserved.j5Fly??0,down:rooftopObserved.j5Down??0}));
  console.log(JSON.stringify({which,viaTouch,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),p1Frames:[...new Set(rows.map(r=>r.p1.frame))],p2Frames:[...new Set(rows.map(r=>r.p2.frame))],minY:Math.min(...rows.map(r=>r.p1.y)),finalY:[rows.at(-1).p1.y,rows.at(-1).p2.y],ink:m.ink-before.ink,formats:m.formats.slice(before.formats.length),qi:rows.at(-1).p2.qi-f.p2.qi,fx:[...new Set(rows.flatMap(r=>r.renjiDirection?.effects.map(e=>e.source)??[]))]}));
  assert(m.ink>before.ink);
  assert(rows.some(r=>r.p2.renjiDirectionSource?.qiDelta===10));assert(rows.every(r=>r.p2.qi===300));
  if(which==="down"){
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity.y]),[["kj1",217,1000,850,5,-8]]);
   assert(rows.some(r=>r.p2.frame===207&&r.p2.steelBody&&Math.abs(r.p2.vecX)===8));
   assert(rows.some(r=>r.p2.frame===216&&!r.p2.steelBody&&r.p2.vecX===0));
   for(const frame of [790,795,805,814,823])assert(rows.some(r=>r.p1.frame===frame),"Ichigo original fly frame "+frame);
   assert(rows.some(r=>r.renjiDirection.effects.some(e=>e.source===679)));
   assert(rows.some(r=>r.renjiDirection.effects.some(e=>e.source===543)));
   assert(rows.some(r=>r.renjiDirection.effects.some(e=>e.source===261)));
   assert(m.formats.slice(before.formats.length).some(f=>f.join()==="11025,2,9216"));
  }else{
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity.y]),[["kj2",259,1000,950,1,-13],["kj2",263,950,900,1,-10]]);
   assert(rows.some(r=>r.p1.y<550&&r.p1.actionState===21));assert(!rows.some(r=>r.p1.actionState===22));
   assert(rows.some(r=>r.p2.renjiDirectionSource?.upBishaGrant&&r.p2.renjiDirectionSource?.dashGrant));
   assert(m.formats.slice(before.formats.length).some(f=>f.join()==="44100,2,34560"));
   assert(m.formats.slice(before.formats.length).some(f=>f.join()==="22050,1,23040"));
  }
 }
 // Use a fresh same-height bout for the incoming steel positive. The prior
 // W+J can legitimately leave Ichigo on the left roof and Renji on the floor.
 let base;
 if(process.env.BVN_RENJI_STEEL_ONLY==="1"){
 await moveGap(34);
 const overload=process.env.BVN_RENJI_STEEL_OVERLOAD==="1";
 if(overload){
  const levels=[],point=async(k,id)=>{const b=await p.locator('[data-key="'+k+'"]').boundingBox();assert(b);return {x:b.x+b.width/2,y:b.y+b.height/2,id};};
  for(let i=0;i<6;i++){
    const dir=i%2?"ArrowLeft":"ArrowRight";await p.clock.runFor(70);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point(dir,1),await point("Numpad3",2)]});
    const w=await wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame===32,"real steel exhaust dash "+i);levels.push(w.f.p2.energy);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(idle,"dash returns original stand");
  }
  assert.deepEqual(levels,[80,60,40,20,0,0]);assert((await read()).f.p2.energy<8);
 }
 let sf=(await read()).f;const p1dir=sf.p1.x<sf.p2.x?"KeyD":"KeyA";if(sf.p1.facing!==(p1dir==="KeyD"?1:-1)){await p.keyboard.down(p1dir);await wait(w=>w.f.p1.pose==="walk","P1 aims steel target");await p.keyboard.up(p1dir);await wait(idle,"steel close aim idle");}assert.equal((await read()).f.p1.y,(await read()).f.p2.y,"steel same-height origin");base=(await read()).f.tick;const energy=(await read()).f.p2.energy;
 await keys("down",true,touch);await wait(w=>w.f.p2.frame>=204&&w.f.p2.frame<=205,"steel startup");await keys("down",false,touch);
 await p.keyboard.down("KeyJ");
 if(overload){
   const w=await wait(w=>w.hitRows.some(r=>r.tick>=base&&r.contacts.some(h=>h.kind==="hit"&&h.attacker==="p1")),"ordinary hit interrupts overloaded original white steel");
   await p.keyboard.up("KeyJ");
   const receipt=w.hitRows.find(r=>r.tick>=base&&r.contacts.some(h=>h.kind==="hit"&&h.attacker==="p1")),h=receipt.contacts.find(h=>h.kind==="hit"&&h.attacker==="p1"),rows=(await trace()).filter(r=>r.tick>=base),before=rows.filter(r=>r.tick<receipt.tick).at(-1);
   console.log(JSON.stringify({overloadSteel:true,sourceP2:before.p2.frame,priorSteel:before.p2.steelBody,hp:[h.hpBefore,h.hpAfter],energy:[before.p2.energy,receipt.p2.energy],frame:receipt.p2.frame,audio:receipt.renjiDirection.cues,freeze:receipt.freeze}));
   assert(before.p2.steelBody&&before.p2.frame>=207&&before.p2.frame<216);
   assert.equal(h.sourceFrame,131);assert.equal(h.hpBefore-h.hpAfter,40);
   assert.equal(receipt.p2.frame,1035);assert.equal(receipt.p2.active,"candidate-hurt");assert(!receipt.p2.steelBody);
   assert(!receipt.renjiDirection.cues.includes(31));
   await wait(idle,"normal hurt after overloaded steel recovers");return;
 }
 await wait(w=>w.hitRows.some(r=>r.tick>=base&&r.contacts.some(h=>h.kind==="steel"))||w.f.p1.frame>=133&&w.f.p1.frame<=140,"actual counter J window");await p.keyboard.up("KeyJ");
 let steel=(await trace()).filter(r=>r.tick>=base).flatMap(r=>r.contacts).find(h=>h.kind==="steel");if(!steel)console.log(JSON.stringify({steelFailure:(await trace()).filter(r=>r.tick>=base).map(r=>[r.p1.frame,r.p1.x,r.p1.facing,r.p2.frame,r.p2.x,r.p2.facing,r.p2.steelBody,r.contacts])}));assert(steel,"incoming contact in original F207–215 steel window");
 assert.equal(steel.hpBefore-steel.hpAfter,26);
 const steelRows=(await trace()).filter(r=>r.tick>=base),receipt=steelRows.find(r=>r.contacts.includes(steel)||r.contacts.some(h=>h.kind==="steel"));
 assert(receipt.p2.steelBody&&receipt.p2.active==="renji-direction-j");assert.equal(receipt.p2.energy,energy-16);assert.equal(receipt.p2.energyCooldown,24);
 assert(receipt.renjiDirection.effects.some(e=>e.source===519));assert(receipt.renjiDirection.cues.includes(31));
 await wait(idle,"steel strike and target recover");
 console.log(JSON.stringify({steel:true,sourceP2:receipt.p2.frame,damage:steel.hpBefore-steel.hpAfter,energy:[energy,receipt.p2.energy],cooldown:receipt.p2.energyCooldown}));
 }
 // Turn away and retreat. Both source actions still animate and play, neither may hit.
 let {f}=await read();const reverse=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(reverse);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>200&&w.f.p2.pose==="walk","far reverse gap");await p.keyboard.up(reverse);await wait(idle,"reverse idle");
 for(const [which,viaTouch,active] of [["down",!touch,217],["up",touch,259]]){
  base=(await read()).f.tick;await keys(which,true,viaTouch);await wait(w=>w.f.p2.active==="renji-direction-j","reverse start");await keys(which,false,viaTouch);await wait(idle,"reverse ends");
  const rows=(await trace()).filter(r=>r.tick>=base);assert(rows.some(r=>r.p2.frame===active));assert(!rows.some(r=>r.contacts.length));console.log(JSON.stringify({reverse:which,viaTouch,active,hit:false}));
 }

 if(process.env.BVN_RENJI_DIRECTION_GRANTS==="1"){
  for(const [which,prepare,grant] of [["up",133,137],["down",152,156],["up",180,185],["down",180,185]]){
   base=(await read()).f.tick;
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===prepare,"actual source J grant approach "+grant);
   const key=which==="up"?"ArrowUp":"ArrowDown";await p.keyboard.down(key);
   await wait(w=>w.f.p2.active==="renji-direction-j","real grant at "+grant);await p.keyboard.up("Numpad1");await p.keyboard.up(key);await wait(idle,"grant return");
   const rows=(await trace()).filter(r=>r.tick>=base);
   assert(rows.some(r=>r.p2.frame===grant));assert(rows.some(r=>r.p2.frame===(which==="up"?259:217)));
   assert(!rows.some(r=>r.contacts.length));console.log(JSON.stringify({grant,which,source:which==="up"?248:203,hit:false}));
  }
  base=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===133,"actual J1 before late edge");await p.keyboard.up("Numpad1");
  await wait(w=>w.f.p2.frame===143,"source endAct clears W grant");await keys("up",true,false);await wait(w=>w.f.p2.frame===145,"late W+J does not cancel");await keys("up",false,false);
  await wait(idle,"late grant refusal returns idle");
  assert(!(await trace()).filter(r=>r.tick>=base).some(r=>r.p2.active==="renji-direction-j"));
  console.log(JSON.stringify({lateGrant:143,refused:true}));
 }

}
