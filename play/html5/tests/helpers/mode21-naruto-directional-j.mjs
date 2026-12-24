import assert from "node:assert/strict";
export function recordNarutoJ1Audio(){
 const sounds=[],start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;
  if(!this.loop&&this.context.state==="running"&&b?.numberOfChannels===1){
   if(b.sampleRate===44100&&b.length===8064)sounds.push(58);
   if(b.sampleRate===22050&&b.length===16128)sounds.push(3);
  }
  return Reflect.apply(start,this,args);
 };
 Object.defineProperty(window,"__narutoJ1Audio",{get:()=>sounds.slice()});
}
export async function verifyMode21NarutoDirectionalJ({p,waitBattle}){
 const rows=()=>p.evaluate(()=>window.bvnLocalDuelEvidence.rows);
 const w=async (f,why)=>(await waitBattle(f,why)).r;
 const idle=r=>r.p1.frame===1&&r.p2.frame===1&&!r.frozen;
 const voices=()=>p.evaluate(()=>__narutoJ1Audio);
 const start=await w(idle,"initial idle");assert.equal(start.p1.hp,1000);
 await p.keyboard.down("ArrowLeft");
 const walking=await w(r=>r.p2.pose==="walk"&&r.p2.x<start.p2.x-16,"P2 native walking");
 const idx=(await voices()).length;await p.keyboard.down("Numpad1");
 const jab=await w(r=>r.p2.admitted===128,"far direction + J must fall through to ordinary slash");
 assert.equal(jab.p2.x,walking.p2.x-4);assert.equal(jab.p2.facing,-1);
 await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowLeft");
 await w(idle,"far J completes");assert.equal((await rows()).at(-1).p1.hp,1000);
 assert.deepEqual((await voices()).slice(idx),[58]);
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await w(r=>r.p2.x-r.p1.x<=45,"approach normal J reach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");const ready=await w(idle,"settle near");
 assert(ready.p2.x-ready.p1.x>=22);
 const before=(await voices()).length;await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad1");
 await w(r=>r.p2.admitted===128,"out-of-catch but in ordinary slash reach");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowLeft");
 const hit=await w(r=>r.p1.hp===980,"actual strike");const c=hit.contacts.find(x=>x.attacker==="p2");
 assert.equal(c.sourceFrame,132);assert.equal(c.hpAfter,980);assert.equal(c.hitType,2);
 assert.deepEqual((await voices()).slice(before),[58,3]);await w(idle,"ordinary first-J recovers");
 console.log(JSON.stringify({mode21NarutoDirectionalJ:true,far:"whiff",firstFrame:128,contactFrame:132,hp:980,voices:[58,3],noCpu:true}));
}
