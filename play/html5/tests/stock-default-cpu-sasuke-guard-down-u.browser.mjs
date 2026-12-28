import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 let seen=[],after=-1;async function read(ms=0){if(ms)await p.clock.runFor(ms);const o=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),proof:window.__chainProof}),after);for(const r of o.rows){seen.push(r);after=r.tick;}assert.deepEqual(errors,[]);return o;}
 let key=null,started=false,hit;
 const set=async n=>{if(key===n)return;if(key)await p.keyboard.up(key);key=n;if(key)await p.keyboard.down(key);};
 try{for(let i=0;i<350;i++){
   const o=await read(35),d=o.r.p2.x-o.r.p1.x;
   if(!started){
    if(Math.abs(d)>92)await set(d>0?"d":"a");
    else if(o.r.p1.frame===1||o.r.p1.guarding){await set("s");
      if(o.r.p1.frame===783&&o.r.p1.guarding){await p.keyboard.down("u");await read(35);await p.keyboard.up("u");await set(null);started=seen.some(r=>r.p1.frame>=416&&r.p1.frame<442);}}else if(key!=="s"){await set(null);}
   }
   const h=seen.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1");if(h.length>=1&&seen.some(r=>r.p2.frame===1040)&&o.r.p2.frame===1){hit=h;break;}
 }}finally{await set(null);}
 assert(hit,"missing S+U "+JSON.stringify({started,hits:seen.flatMap(r=>r.contacts??[]).map(h=>[h.id,h.sourceFrame,h.hpAfter])}));
 assert(seen.some(r=>r.p1.frame===783&&r.p1.guarding),"original warm guard never observed");assert.deepEqual(hit.map(h=>h.hitVO.power),[70]);assert.equal(hit[0].sourceFrame,432);assert.equal(hit[0].hitType,9);assert.equal(hit.at(-1).hpAfter,930);assert(seen.every(r=>!r.p2HumanInput&&r.cpu.controlledTape===false));assert(!seen.some(r=>r.p2.frame===1046));
 const proof=(await read()).proof;assert(proof.draws.su>0&&proof.draws.shock>0&&proof.draws.attached>0);assert(proof.audio.includes(17792));console.log(JSON.stringify({hits:hit.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),proof}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},configurePage:async({p})=>p.addInitScript(()=>{
 const draws={j2:0,j3:0,impact:0,u:0,fly:0,floor:0,heavy:0,wu:0,shadow:0,su:0,shock:0,attached:0},audio=[];const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
 proto.drawImage=function(i,...a){if(this.canvas.id==="duel"){const k=({"112:511":"j2","122:449":"j3","283:2547":"impact","82:1045":"u","101:454":"fly","101:433":"fly","197:1773":"heavy","930:88":"floor","102:753":"su","113:1283":"attached","154:725":"shock"})[i.width+":"+i.height];if(k)draws[k]++;if(i.width===152&&i.height===1442){if(this.globalAlpha<1)draws.shadow++;else draws.wu++;}}return Reflect.apply(draw,this,[i,...a]);};
 const A=AudioBufferSourceNode.prototype,start=A.start;A.start=function(...a){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(start,this,a);};
 Object.defineProperty(window,"__chainProof",{get:()=>({draws:{...draws},audio:audio.slice()})});
})});
