import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 let seen=[],after=-1;async function read(ms=0){if(ms)await p.clock.runFor(ms);const o=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),proof:window.__chainProof}),after);for(const r of o.rows){seen.push(r);after=r.tick;}assert.deepEqual(errors,[]);return o;}
 let requested=false,entered=false;await p.locator(".p1 [data-key=KeyU]").tap();let hit;
 for(let i=0;i<550;i++){
  const o=await read(requested?35:10);
  if(!requested&&o.r.p1.frame===384){
   requested=true;await p.keyboard.down("w");await p.keyboard.down("u");await read(20);await p.keyboard.up("u");await p.keyboard.up("w");
  }
  entered ||= o.r.p1.frame>=454&&o.r.p1.frame<477;
  if(entered&&seen.some(r=>r.p2.frame===1079)&&o.r.p1.frame===1&&o.r.p2.frame===1){hit=seen.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1");break;}
 }
 assert(requested&&entered&&hit,"missing native U→W+U "+JSON.stringify({requested,entered,frames:[...new Set(seen.map(r=>r.p1.frame))],hits:seen.flatMap(r=>r.contacts??[]).map(h=>[h.id,h.sourceFrame,h.hpAfter])}));assert.deepEqual(hit.map(h=>h.hitVO.power),[40,70]);assert.equal(hit.at(-1).hpAfter,890);
 const proof=(await read()).proof;assert(proof.draws.u>0&&proof.draws.wu>0&&proof.draws.shadow>0&&proof.audio.includes(31104));assert(seen.every(r=>!r.p2HumanInput&&r.cpu.controlledTape===false));console.log(JSON.stringify({hits:hit.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),frames:[...new Set(seen.map(r=>r.p1.frame))],proof}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},configurePage:async({p})=>p.addInitScript(()=>{
 const draws={j2:0,j3:0,impact:0,u:0,fly:0,floor:0,heavy:0,wu:0,shadow:0},audio=[];const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
 proto.drawImage=function(i,...a){if(this.canvas.id==="duel"){const k=({"112:511":"j2","122:449":"j3","283:2547":"impact","82:1045":"u","101:454":"fly","101:433":"fly","197:1773":"heavy","930:88":"floor"})[i.width+":"+i.height];if(k)draws[k]++;if(i.width===152&&i.height===1442){if(this.globalAlpha<1)draws.shadow++;else draws.wu++;}}return Reflect.apply(draw,this,[i,...a]);};
 const A=AudioBufferSourceNode.prototype,start=A.start;A.start=function(...a){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(start,this,a);};
 Object.defineProperty(window,"__chainProof",{get:()=>({draws:{...draws},audio:audio.slice()})});
})});
