import assert from "node:assert/strict";
export async function verifyArcadeGuardBreak(page,owner){
 const state=()=>page.evaluate(id=>window[id].ground,owner),start=await state(),key=page.keyboard;
 const power={sasuke:20,sakura:30,lee:20,kakashi:30,neji:20}[start.id],seen=new Set(),blocks=[];let g;
 assert(power);
 await page.evaluate(()=>{window.arcBreakAudio=[];const old=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...a){const b=this.buffer;if(!this.loop&&b&&
     (b.length===13824&&b.sampleRate===22050||b.length===9216&&b.sampleRate===11025))window.arcBreakAudio.push(b.length);
     return old.apply(this,a);};
 });await key.down("s");
 for(let i=0;i<3200;i++){
   g=await state();
   for(const row of g.contacts)if(!seen.has(row.tick)&&row.kind==="block"){
      seen.add(row.tick);blocks.push(row);
   }
   if(g.reason||g.contacts.some(x=>x.kind==="guard-break"))break;
   await page.clock.runFor(16);
 }
 console.log(JSON.stringify({candidateGuardBreakAttempt:start.id,tick:g.tick,reason:g.reason,energy:g.p1.energy,hp:g.p1.hp,
   pose:g.p1.pose,blocks:blocks.map(x=>[x.tick,x.energyAfter]),last:g.contacts.at(-1)}));
 assert.equal(g.reason,null);const hit=g.contacts.at(-1),before=blocks.at(-1);
 assert.equal(hit.kind,"guard-break");assert(before.energyAfter<power/5);
 assert.equal(g.p1.hp,before.hpAfter-power*.15);assert.equal(g.p1.energy,0);
 assert.equal(hit.chip,power*.05);assert.equal(hit.extraChip,power*.1);
 assert.equal(g.p1.frame,777);assert.equal(g.p1.guardBreakHold,42);assert.equal(g.p1.hitGap,4);
 assert.equal(g.p1.energyCooldown,24);assert.equal(g.freeze,30);assert.equal(Math.abs(g.p1.vecX),5);assert.equal(g.p1.dampingX,.1);
 assert.deepEqual(g.guard.effects.slice(-2).map(e=>e.source),[571,679]);
 assert.deepEqual(await page.evaluate(()=>window.arcBreakAudio.slice(-2)),[13824,9216]);
 if(process.env.BVN_ARCADE_GUARD_SHOT)await page.screenshot({path:process.env.BVN_ARCADE_GUARD_SHOT});
 await key.up("s");
 let idle,shake=0;const frames=new Set([777]),holds=new Set([42]);for(let i=0;i<400;i++){
   const a=await state();shake=Math.max(shake,Math.abs(a.guard.shakeX));frames.add(a.p1.frame);if(a.p1.guardBreakHold!=null)holds.add(a.p1.guardBreakHold);
   if(a.p1.pose==="idle"&&a.p1.hittable){idle=a;break;}
   assert.equal(a.reason,null);await page.clock.runFor(10);
 }
 assert(idle);assert.equal(idle.p1.hp,g.p1.hp);assert(idle.p1.energy>0);assert(frames.has(784));assert(holds.has(0));assert.equal(shake,6);
 console.log(JSON.stringify({candidateGuardBreak:start.id,frames:[...frames],holdCallbacks:holds.size,shake,after:idle.p1,hit}));
 const boundaryKey=owner==="bvnStockCandidateIntro"?"w":"k";await key.down(boundaryKey);await page.clock.runFor(100);await key.up(boundaryKey);
}
