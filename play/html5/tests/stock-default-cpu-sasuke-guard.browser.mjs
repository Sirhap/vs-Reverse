import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 const read=()=>p.evaluate(()=>window.__guardProof);
 const button=p.locator('#local-duel-controls .p1 [data-key="KeyS"]');assert(await button.isVisible());
 const seen=new Map();let prior=-1;
 async function sample(ms){await p.clock.runFor(ms);const o=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t)}),prior);for(const r of o.rows){seen.set(r.tick,r);prior=r.tick;}assert.deepEqual(errors,[]);return o.r;}
 let first=null,last;
 // Let the real neutral Level6 controller choose the kick before
 // pressing S. Target-state-20 decisions remain the original guarded
 // probabilities; this trial does not rely on an unported catch.
 for(let i=0;i<300;i++){last=await sample(30);if(last.p2.pose==="attack"&&last.p2.frame<=128)break;}
 assert(last.p2.pose==="attack"&&last.p2.frame<=128,"CPU did not choose original J");
 await p.keyboard.down("s");
 try{for(let i=0;i<180&&!first;i++){
  await sample(60);first=[...seen.values()].flatMap(r=>r.contacts??[]).find(h=>h.kind==="block");
 }}finally{await p.keyboard.up("s");}
 assert(first,"no true Level6 guard contact "+JSON.stringify([...seen.values()].slice(-2)));
 assert.equal(first.attacker,"p2");assert.equal(first.target,"p1");assert([132,133].includes(first.sourceFrame));assert.equal(first.hpBefore-first.hpAfter,1);assert.equal(first.energyBefore-first.energyAfter,4);assert.equal(first.holdAnimation,5);
 const rows=[...seen.values()],hit=rows.find(r=>r.contacts?.some(h=>h.kind==="block"));
 assert(hit?.p1.guarding&&hit.p1.actionState===20&&hit.p1.frame>=780&&hit.p1.frame<=783);
 assert(rows.some(r=>r.effects?.p1?.source===571));
 for(let i=0;i<100;i++){const o=await sample(35);if(o.p1.frame===1)break;}
 assert([...seen.values()].some(r=>r.tick>hit.tick&&r.p1.frame===786));
 assert([...seen.values()].some(r=>r.tick>hit.tick&&r.p1.frame===1));
 const box=await button.boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
 try{for(let i=0;i<20;i++)await sample(35);}finally{await p.mouse.up();}
 const proof=await read();
 assert(proof.draws.guard>0&&proof.draws.contact>0&&proof.audio.includes(13824));
 assert([...seen.values()].some(r=>r.tick>hit.tick&&r.p1.down&&r.p1.actionState===20));
 assert([...seen.values()].every(r=>r.cpu.controlledTape===false&&!r.p2HumanInput));
 console.log(JSON.stringify({contact:[first.sourceFrame,first.hpBefore,first.hpAfter,first.energyBefore,first.energyAfter],frames:[...new Set(rows.filter(r=>r.p1.actionState===20).map(r=>r.p1.frame))],draws:proof.draws,pcm:proof.audio.slice(-15),released:true,onScreenPointer:true}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},configurePage:async({p})=>p.addInitScript(()=>{
 const draws={guard:0,contact:0},audio=[],C=CanvasRenderingContext2D.prototype,d=C.drawImage;
 C.drawImage=function(i,...a){if(this.canvas.id==="duel"){const k=({"47:115":"guard","52:462":"contact"})[i.width+":"+i.height];if(k)draws[k]++;}return Reflect.apply(d,this,[i,...a]);};
 const A=AudioBufferSourceNode.prototype,s=A.start;A.start=function(...a){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(s,this,a);};
 Object.defineProperty(window,"__guardProof",{get:()=>({draws:{...draws},audio:audio.slice()})});
})});
