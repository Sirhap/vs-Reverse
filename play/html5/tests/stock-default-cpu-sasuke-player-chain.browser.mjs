import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 let seen=[],after=-1;
 async function read(ms=0){
  if(ms)await p.clock.runFor(ms);
  const o=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),proof:window.__chainProof}),after);
  for(const r of o.rows){seen.push(r);after=r.tick;}
  assert.deepEqual(errors,[]);return o;
 }
 let chain=null,key=null;
 const set=async n=>{if(key===n)return;if(key)await p.keyboard.up(key);key=n;if(key)await p.keyboard.down(key);};
 // Keep J held through its actual cancel windows, not a manufactured
 // state handoff. The same 65-unit pursuit used by the single-J KO trial
 // reaches the original marker before the neutral CPU closes its attack.
 try{for(let i=0;i<500&&!chain;i++){
   const o=await read(60),d=o.r.p2.x-o.r.p1.x;
   await set(o.r.p1.pose==="attack"?"j":Math.abs(d)>65?(d>0?"d":"a"):"j");
   const hits=seen.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1");
   for(let z=0;z+3<hits.length;z++){const h=hits.slice(z,z+4);if(h.map(x=>x.id).join()==="k1,k2,k2,k3"&&h.every((x,j)=>j===0||x.hpBefore===h[j-1].hpAfter)){chain={hits:h,rows:seen.slice()};break;}}
 }}finally{await set(null);}
 await read(150);
 if(chain)chain.rows=seen.slice();
 assert(chain,"no genuine uninterrupted four-contact J chain "+JSON.stringify(seen.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1").map(h=>[h.id,h.sourceFrame,h.hpAfter])));
 assert.deepEqual(chain.hits.map(h=>h.hitVO.power),[20,30,30,80]);
 assert(chain.hits[0].sourceFrame>=167&&[192,193].includes(chain.hits[1].sourceFrame)&&[198,199].includes(chain.hits[2].sourceFrame)&&[230,231,232].includes(chain.hits[3].sourceFrame));
 assert(chain.hits[3].hitType===6&&chain.hits[3].hpAfter===chain.hits[0].hpBefore-160);
 assert(chain.rows.some(r=>r.frozen&&r.effects?.mode22Chain.effects.some(e=>e.source===507)));
 const proof=(await read()).proof;assert(proof.draws.j2>0&&proof.draws.j3>0&&proof.draws.impact>0);assert(proof.audio.includes(9024)&&proof.audio.includes(17280)&&proof.audio.includes(8261));
 assert(seen.every(r=>!r.p2HumanInput&&r.cpu.controlledTape===false));
 console.log(JSON.stringify({hits:chain.hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),draws:proof.draws,pcm:proof.audio.slice(-18)}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},configurePage:async({p})=>p.addInitScript(()=>{
 const draws={j2:0,j3:0,impact:0},audio=[];const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
 proto.drawImage=function(i,...a){if(this.canvas.id==="duel"){const k=({"112:511":"j2","122:449":"j3","283:2547":"impact"})[i.width+":"+i.height];if(k)draws[k]++;}return Reflect.apply(draw,this,[i,...a]);};
 const A=AudioBufferSourceNode.prototype,start=A.start;A.start=function(...a){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(start,this,a);};
 Object.defineProperty(window,"__chainProof",{get:()=>({draws:{...draws},audio:audio.slice()})});
})});
