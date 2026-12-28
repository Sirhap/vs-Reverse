import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 let seen=[],after=-1;async function read(ms=0){if(ms)await p.clock.runFor(ms);const o=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),proof:window.__chainProof}),after);for(const r of o.rows){seen.push(r);after=r.tick;}assert.deepEqual(errors,[]);return o;}
 let key=null,started=false,hit;
 const set=async n=>{if(key===n)return;if(key)await p.keyboard.up(key);key=n;if(key)await p.keyboard.down(key);};
 try{for(let i=0;i<250;i++){
   const o=await read(40),d=o.r.p2.x-o.r.p1.x;
   if(!started){
    if(Math.abs(d)>67)await set(d>0?"d":"a");
    else{await set(null);await p.keyboard.down("w");await p.keyboard.down("u");await read(35);await p.keyboard.up("u");await p.keyboard.up("w");started=seen.some(r=>r.p1.frame>=454&&r.p1.frame<477);}
   }
   const h=seen.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1");if(h.length>=2&&seen.some(r=>r.p2.frame===1079)&&o.r.p2.frame===1){hit=h;break;}
 }}finally{await set(null);}
 assert(hit,"missing W+U "+JSON.stringify({started,hits:seen.flatMap(r=>r.contacts??[]).map(h=>[h.id,h.sourceFrame,h.hpAfter])}));
 assert.deepEqual(hit.map(h=>h.hitVO.power),[50,60]);assert.equal(hit.at(-1).hpAfter,890);assert(seen.every(r=>!r.p2HumanInput&&r.cpu.controlledTape===false));
 const final=(await read()).r;assert(Math.abs(final.p1.qi-23.7)<1e-8&&Math.abs(final.p2.qi-8.8)<1e-8,"original W+U Qi");assert(seen.every(r=>r.p1.energy===100&&r.p2.energy===100),"ordinary W+U consumed no stamina");
 const proof=(await read()).proof;assert(proof.draws.wu>0&&proof.draws.fly>0&&proof.draws.floor>0&&proof.draws.heavy>0&&proof.draws.shadow>0);assert(proof.audio.includes(19584)&&proof.audio.includes(31104)&&proof.audio.includes(26262)&&proof.audio.includes(15296));
 console.log(JSON.stringify({hits:hit.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),qi:[final.p1.qi,final.p2.qi],energy:[final.p1.energy,final.p2.energy],proof}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},configurePage:async({p})=>p.addInitScript(()=>{
 const draws={j2:0,j3:0,impact:0,u:0,fly:0,floor:0,heavy:0,wu:0,shadow:0},audio=[];const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
 proto.drawImage=function(i,...a){if(this.canvas.id==="duel"){const k=({"112:511":"j2","122:449":"j3","283:2547":"impact","82:1045":"u","101:454":"fly","101:433":"fly","197:1773":"heavy","930:88":"floor"})[i.width+":"+i.height];if(k)draws[k]++;if(i.width===152&&i.height===1442){if(this.globalAlpha<1)draws.shadow++;else draws.wu++;}}return Reflect.apply(draw,this,[i,...a]);};
 const A=AudioBufferSourceNode.prototype,start=A.start;A.start=function(...a){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(start,this,a);};
 Object.defineProperty(window,"__chainProof",{get:()=>({draws:{...draws},audio:audio.slice()})});
})});
