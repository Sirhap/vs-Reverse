import assert from "node:assert/strict";
export async function verifyArcadeGuard(page,owner){
 const state=()=>page.evaluate(id=>window[id].ground,owner),start=await state(),key=page.keyboard,frames=new Set(),decisions=new Set();
 await page.evaluate(()=>{window.arcGuardAudio=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer?.length===13824&&this.buffer.sampleRate===22050)window.arcGuardAudio.push(this.buffer.length);return start.apply(this,a);};});
 async function until(test,label){let g;for(let i=0;i<700;i++){g=await state();frames.add(g.p1.frame);for(const d of g.decisions)decisions.add(d.action);if(test(g))return g;if(g.reason)break;await page.clock.runFor(10);}
   throw Error(label+" "+JSON.stringify(g));}
 const rear=process.env.BVN_ARCADE_GUARD_REAR==="1",walk=process.env.BVN_ARCADE_GUARD_WALK==="1";
 let transition=null;
 if(walk){
   await key.down("d");const walking=await until(g=>g.p1.pose==="walk"&&g.p1.x>=start.p1.x+15,"real six-speed ground walk");
   await key.down("s");const entered=await until(g=>g.p1.pose==="guard","native walk-to-guard");
   await key.up("d");assert.equal(entered.tick,walking.tick+1);assert.equal(entered.p1.x,walking.p1.x+3);
   assert.equal(entered.p1.vecX,6);assert.equal(entered.p1.dampingX,6);
   assert.equal(entered.p1.defenseActive,false);
   const settled=await until(g=>g.tick>entered.tick,"guard brakes old walking vector");
   assert.equal(settled.tick,entered.tick+1);assert.equal(settled.p1.x,entered.p1.x+3);assert.equal(settled.p1.vecX,0);
   transition={walking:walking.p1.x,entry:entered.p1.x,stopped:settled.p1.x,vecX:[entered.p1.vecX,settled.p1.vecX],damping:entered.p1.dampingX};
 }else await key.down("s");
 if(rear)await key.down("a");const ready=await until(g=>g.p1.defenseActive===true,"native defense activation");
 assert.equal(ready.p1.pose,"guard");assert(ready.p1.frame>=753&&ready.p1.frame<=756);if(rear)assert.equal(ready.p1.facing,-1);
 const blocked=await until(g=>g.contacts.length===1,"actual CPU J guarded");
 const hit=blocked.contacts[0],power={sasuke:20,sakura:30,lee:20,kakashi:30,neji:20}[start.id];
 if(rear){
   assert.equal(hit.kind,undefined);assert.equal(blocked.p1.hp,start.p1.hp-power);assert.equal(blocked.p1.energy,100);
   assert.deepEqual(await page.evaluate(()=>window.arcGuardAudio),[]);
   await key.up("s");await key.up("a");const idle=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle","rear ordinary hurt recovery");
   assert.equal(idle.p1.hp,blocked.p1.hp);console.log(JSON.stringify({candidateRearGuard:start.id,frames:[...frames],hit}));
   const boundaryKey=owner==="bvnStockCandidateIntro"?"w":"k";await key.down(boundaryKey);await page.clock.runFor(100);await key.up(boundaryKey);return;
 }
 if(process.env.BVN_CANDIDATE_TRIAL==="guard-catch-far")assert(decisions.has("catch1"),JSON.stringify([...decisions]));
 assert.equal(hit.kind,"block");assert.equal(blocked.p1.hp,start.p1.hp-power*.05);
 assert.equal(blocked.p1.energy,100-power/5);
 assert.equal(blocked.p1.guardHold,5);assert.equal(blocked.p1.hitGap,4);assert.equal(blocked.freeze,3);
 assert(blocked.guard.effects.some(x=>x.source===571));assert.deepEqual(await page.evaluate(()=>window.arcGuardAudio),[13824]);
 if(process.env.BVN_ARCADE_GUARD_SHOT)await page.screenshot({path:process.env.BVN_ARCADE_GUARD_SHOT});
 await key.up("s");const idle=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle","guard recovery");
 assert(frames.has(759));assert.equal(idle.p1.hp,blocked.p1.hp);
 const recovered=await until(g=>g.p1.energy>=100,"source guard stamina recovery");
 assert.equal(recovered.contacts.length,1);
 console.log(JSON.stringify({candidateGuard:start.id,frames:[...frames],decisions:[...decisions],hit,ready:ready.p1.frame,recovered:recovered.p1.energy,transition}));
 const boundaryKey=owner==="bvnStockCandidateIntro"?"w":"k";await key.down(boundaryKey);await page.clock.runFor(100);await key.up(boundaryKey);
}
