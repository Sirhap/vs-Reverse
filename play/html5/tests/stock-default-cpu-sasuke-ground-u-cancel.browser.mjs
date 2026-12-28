import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 let seen=[],after=-1;async function read(ms=0){if(ms)await p.clock.runFor(ms);const o=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),proof:window.__chainProof}),after);for(const r of o.rows){seen.push(r);after=r.tick;}assert.deepEqual(errors,[]);return o;}
 const windowFrame=Number(process.env.BVN_CANCEL_FRAME??203);let key=null,entered=false,requested=false,hit;
 const set=async n=>{if(key===n)return;if(key)await p.keyboard.up(key);key=n;if(key)await p.keyboard.down(key);};
 try{for(let i=0;i<650;i++){
  const o=await read(requested?35:10),d=o.r.p2.x-o.r.p1.x,a=o.r.p1;
  if(!requested&&a.frame===windowFrame){
   await set(null);requested=true;if(windowFrame===209)await p.locator(".p1 [data-key=KeyU]").tap();else {await p.keyboard.down("u");await read(20);await p.keyboard.up("u");}
  }else if(!requested)await set(windowFrame===209&&a.frame>=187&&a.frame<=214?null:a.pose==="attack"?"j":Math.abs(d)>65?(d>0?"d":"a"):"j");
  if(requested){entered ||= a.frame>=360&&a.frame<=388;const hits=seen.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1");
   if(entered&&seen.some(r=>r.p2.frame===1079)&&o.r.p2.frame===1){hit=hits;break;}}
 }}finally{await set(null);}
 assert(hit,"missing cancel "+JSON.stringify({requested,entered,hits:seen.flatMap(r=>r.contacts??[]).map(h=>[h.id,h.sourceFrame,h.hpAfter])}));const expected=windowFrame===203?[20,30,30,70]:[20,30,30,40,70];
 assert.deepEqual(hit.map(h=>h.hitVO.power),expected);assert.equal(hit.at(-1).hpAfter,windowFrame===203?850:810);
 const proof=(await read()).proof;assert(proof.draws.u>0&&proof.draws.fly>0&&proof.draws.floor>0&&proof.draws.heavy>0&&proof.draws.j2>0);assert(seen.every(r=>!r.p2HumanInput&&r.cpu.controlledTape===false));console.log(JSON.stringify({windowFrame,hits:hit.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),proof}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},configurePage:async({p})=>p.addInitScript(()=>{
 const draws={j2:0,j3:0,impact:0,u:0,fly:0,floor:0,heavy:0},audio=[];const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
 proto.drawImage=function(i,...a){if(this.canvas.id==="duel"){const k=({"112:511":"j2","122:449":"j3","283:2547":"impact","82:1045":"u","101:454":"fly","101:433":"fly","197:1773":"heavy","930:88":"floor"})[i.width+":"+i.height];if(k)draws[k]++;}return Reflect.apply(draw,this,[i,...a]);};
 const A=AudioBufferSourceNode.prototype,start=A.start;A.start=function(...a){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(start,this,a);};
 Object.defineProperty(window,"__chainProof",{get:()=>({draws:{...draws},audio:audio.slice()})});
})});
