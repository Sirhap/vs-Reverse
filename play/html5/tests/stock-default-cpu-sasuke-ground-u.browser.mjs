import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 let seen=[],after=-1;async function read(ms=0){if(ms)await p.clock.runFor(ms);const o=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),proof:window.__chainProof}),after);for(const r of o.rows){seen.push(r);after=r.tick;}assert.deepEqual(errors,[]);return o;}
 const walking=process.env.BVN_SASUKE_WALK_U==="1";
 assert(await p.locator(".p1 [data-key=KeyU]").isVisible());let walkDelta=null;
 if(walking){
  await p.keyboard.down("d");let at;
  for(let i=0;i<70;i++){const o=await read(10);if(o.r.p1.pose==="walk"&&o.r.p1.vecX===8){at=o.r;break;}}
  assert(at,"original warm walk");
  const negativeStart=seen.length;await p.keyboard.down("s");await p.keyboard.down("j");await read(22);await p.keyboard.up("j");await p.keyboard.up("s");
  assert(seen.slice(negativeStart).length&&seen.slice(negativeStart).every(r=>r.p1.frame<269||r.p1.frame>299),"moving does not authorize S+J");
  const still=await read(10);assert(still.r.p1.pose==="walk"&&still.r.p1.vecX===8,"denied action must retain walking");
  await p.keyboard.down("u");
  let entry;for(let i=0;i<8;i++){const o=await read(10);entry=o.rows.find(r=>r.p1.frame>=360&&r.p1.frame<366);if(entry)break;}
  await p.keyboard.up("u");await p.keyboard.up("d");
  assert(entry,"walk-to-U missing");const idx=seen.indexOf(entry),before=seen[idx-1];assert(before.p1.pose==="walk"&&before.p1.vecX===8);walkDelta=entry.p1.x-before.p1.x;assert(Math.abs(walkDelta-4)<1e-8,"one old walk vector "+walkDelta);
 }else await p.locator(".p1 [data-key=KeyU]").tap();let hit;
 for(let i=0;i<220;i++){await read(45);const hits=seen.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1");if(hits.length>=2&&seen.some(r=>r.p2.frame===1079)&&seen.at(-1).p2.frame===1){hit=hits;break;}}
 assert(hit,"missing U "+JSON.stringify(seen.flatMap(r=>r.contacts??[])));assert.deepEqual(hit.map(h=>h.hitVO.power),[40,70]);assert.equal(hit.at(-1).hpAfter,890);assert(seen.every(r=>!r.p2HumanInput&&r.cpu.controlledTape===false));const proof=(await read()).proof;assert(proof.draws.u>0&&proof.draws.fly>0&&proof.draws.floor>0&&proof.draws.heavy>0);assert(proof.audio.includes(19584)&&proof.audio.includes(11520)&&proof.audio.includes(26262)&&proof.audio.includes(15296));const final=(await read()).r;assert(Math.abs(final.p1.qi-23.7)<1e-8&&Math.abs(final.p2.qi-8.8)<1e-8);assert(seen.every(r=>r.p1.energy===100&&r.p2.energy===100));console.log(JSON.stringify({walking,walkDelta,qi:[final.p1.qi,final.p2.qi],energy:[final.p1.energy,final.p2.energy],hits:hit.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),frames:[...new Set(seen.map(r=>r.p2.frame))],proof}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},configurePage:async({p})=>p.addInitScript(()=>{
 const draws={j2:0,j3:0,impact:0,u:0,fly:0,floor:0,heavy:0},audio=[];const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
 proto.drawImage=function(i,...a){if(this.canvas.id==="duel"){const k=({"112:511":"j2","122:449":"j3","283:2547":"impact","82:1045":"u","101:454":"fly","101:433":"fly","197:1773":"heavy","930:88":"floor"})[i.width+":"+i.height];if(k)draws[k]++;}return Reflect.apply(draw,this,[i,...a]);};
 const A=AudioBufferSourceNode.prototype,start=A.start;A.start=function(...a){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(start,this,a);};
 Object.defineProperty(window,"__chainProof",{get:()=>({draws:{...draws},audio:audio.slice()})});
})});
