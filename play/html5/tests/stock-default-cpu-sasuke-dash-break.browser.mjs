import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 const rows=[],energy=[];let after=-1;
 async function sample(ms=0){if(ms)await p.clock.runFor(ms);const o=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t)}),after);for(const r of o.rows){rows.push(r);after=r.tick;}assert.deepEqual(errors,[]);return o.r;}
 // Four alternating, then the native final dash stops near the original
 // CPU birth. No injected stamina, health, actor position or decision.
 let last=await sample();
 for(const face of [-1,1,-1,1,1]){
  const launches=last.effects?.mode22Dash?.launches??0,dir=face===1?"d":"a";
  await p.keyboard.down(dir);await p.keyboard.down("l");
  try{last=await sample(45);}finally{await p.keyboard.up("l");await p.keyboard.up(dir);}
  for(let i=0;i<100;i++){last=await sample(20);if(last.effects?.mode22Dash?.launches===launches+1&&last.p1.frame===1&&last.p1.pose==="idle")break;}
  assert(last.effects?.mode22Dash?.launches===launches+1&&last.p1.frame===1,"dash failed "+JSON.stringify(last));
  energy.push(last.p1.energy);
 }
 assert.deepEqual(energy,[80,60,40,20,0]);
 // Let Level6 choose its original neutral J while the last dash cooldown
 // is still live, then actually hold S before the F132 contact.
 for(let i=0;i<25;i++){if(last.p2.pose==="attack"&&last.p2.frame<=130)break;last=await sample(20);}
 assert(last.p2.pose==="attack"&&last.p2.frame<=130,"CPU did not choose native J after depletion "+JSON.stringify({p1:last.p1,p2:last.p2,cpu:last.cpu}));
 const dir=last.p1.x<last.p2.x?1:-1,turn=dir===last.p1.facing?null:dir===1?"d":"a";
 if(turn)await p.keyboard.down(turn);await p.keyboard.down("s");
 let contact;
 try{for(let i=0;i<80&&!contact;i++){last=await sample(25);contact=rows.flatMap(r=>r.contacts??[]).find(h=>h.kind==="break");}}finally{await p.keyboard.up("s");if(turn)await p.keyboard.up(turn);}
 assert(contact,"no true CPU guard break "+JSON.stringify({p1:last.p1,p2:last.p2,tail:rows.flatMap(r=>r.contacts??[]).slice(-5)}));
 assert.equal(contact.attacker,"p2");assert.equal(contact.target,"p1");assert([132,133].includes(contact.sourceFrame));assert.equal(contact.hpBefore-contact.hpAfter,3);assert(contact.energyBefore<4);assert.equal(contact.energyAfter,0);assert.equal(contact.holdAnimation,42);assert.equal(contact.breakFx.symbolId,679);
 const hit=rows.find(r=>r.contacts?.some(h=>h.kind==="break"));assert(hit?.frozen&&hit.p1.actionState===21&&hit.p1.frame===798);
 for(let i=0;i<150;i++){last=await sample(35);if(last.p1.frame===1&&last.p1.pose==="idle")break;}
 assert(rows.some(r=>r.tick>hit.tick&&r.p1.frame===805));assert(rows.some(r=>r.tick>hit.tick&&r.p1.frame===1));
 const proof=await p.evaluate(()=>window.__breakProof),idx=proof.audio.lastIndexOf(9216);
 assert(idx>0&&proof.audio[idx-1]===13824,"guard sound did not precede break sound "+JSON.stringify(proof.audio));
 assert(proof.draws.guard>0&&proof.draws.break>0);
 assert(rows.every(r=>r.cpu.controlledTape===false&&!r.p2HumanInput));
 console.log(JSON.stringify({energy,contact:[contact.sourceFrame,contact.hpBefore,contact.hpAfter,contact.energyBefore,contact.energyAfter],hold:contact.holdAnimation,draws:proof.draws,pcm:proof.audio.slice(idx-2,idx+1)}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},configurePage:async({p})=>p.addInitScript(()=>{
 const draws={guard:0,break:0},audio=[],C=CanvasRenderingContext2D.prototype,d=C.drawImage;
 C.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===52&&i.height===462)draws.guard++;if(i.width===756&&i.height===756)draws.break++;}return Reflect.apply(d,this,[i,...a]);};
 const A=AudioBufferSourceNode.prototype,s=A.start;A.start=function(...a){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(s,this,a);};
 Object.defineProperty(window,"__breakProof",{get:()=>({draws:{...draws},audio:audio.slice()})});
})});
