import assert from "node:assert/strict";
import {reachRukiaLowHp} from "./reach-rukia-low-hp.mjs";
export function recordAirBishaDraws(){
 const trace=new Set(),original=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...rect){
   const result=Reflect.apply(original,this,[img,...rect]);
   if(this.canvas.id==="duel"&&img instanceof ImageBitmap&&rect.length===8){
     const id=({"268/2467":"caster","868/201":"floor","1420/648":"smoke"})[img.width+"/"+img.height];
     if(id)trace.add([id,this.globalCompositeOperation,rect[0],rect[1]].join("/"));
   }
   return result;
 };Object.defineProperty(window,"__nativeAirBishaDraws",{get:()=>[...trace]});
}
export async function verifyRukiaAirBisha({p,until,down,up,approach}){
 const low=process.env.BVN_RUKIA_AIR_BISHA_LOW==="1",link=process.env.BVN_RUKIA_AIR_BISHA_LINK==="1";
 const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows),idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 async function cast(kind,hit){
   const w=(await rows()).at(-1).world,audio=await p.evaluate(()=>window.__nativeBishaAudio.length);
   if(kind==="jump"){await down("k");await until(z=>z.g.r.p1Mode==="jump"&&z.g.r.p1.frame===53,"K actual first launch",{step:5});await up("k");}
   else{await p.keyboard.down("w");await p.keyboard.down("j");await until(z=>z.g.r.p1Mode==="up-j"&&z.g.r.p1.frame===317,"native W+J grants",{step:5});}
   await down("i");await until(z=>z.g.r.p1Mode==="air-bisha"&&z.g.r.held.i,"air I accepted",{step:6});await up("i");
   if(kind!=="jump"){await p.keyboard.up("w");await p.keyboard.up("j");}
   await until(z=>z.g.r.bishaScreen?.frame===71,"air super terminal black before release",{step:12});
   assert.deepEqual(await p.evaluate(()=>[...document.querySelector("#duel").getContext("2d").getImageData(10,510,1,1).data]),[0,0,0,255]);
   await until(idle,"native air cast, heavy target and landing recover",{step:53});
   const r=(await rows()).filter(r=>r.world>w),events=r.flatMap(r=>r.events),req=events.find(e=>e.type==="air-bisha-request");
   assert.equal(req.from,kind);assert(req.grantFrame>=(kind==="jump"?53:317)&&req.grantFrame<=(kind==="jump"?63:323));
   assert.equal(req.qiBefore-req.qiAfter,100);assert(events.some(e=>e.chain==="air-bisha"&&e.type==="land"));
   assert(r.some(v=>v.bishaScreen?.frame===71));assert(r.filter(v=>v.bishaScreen).every(v=>v.p1.frame>=637&&v.p1.frame<=677));
   assert(r.filter(v=>v.p1.frame>=638&&v.p1.frame<=677).every(v=>!v.restore.worldRan));
   const c=r.find(r=>r.airBishaContact),a=c?.airBishaContact;
   const log=await p.evaluate(i=>window.__nativeBishaAudio.slice(i),audio);assert.deepEqual(log,hit?[284,8,285,82,6,19]:[284,8,285,82]);
   const draws=await p.evaluate(()=>window.__nativeAirBishaDraws);
   assert.equal(draws.filter(k=>k.startsWith("caster/source-over/")).length,9);
   if(hit){assert(draws.some(k=>k.startsWith("floor/source-over/")));assert(draws.some(k=>k.startsWith("smoke/lighten/")));assert(a);assert.equal(a.hitVO.id,"sbs");assert.deepEqual([a.rawDamage,a.hpLost,a.targetQiDelta,c.p2.frame,c.p2.vecY,c.freeze],[240,low?10:240,19.2,1033,10,24]);
     assert.equal(a.hpAfter,Math.max(0,a.hpBefore-240));assert(r.some(q=>q.p2.frame===1070&&q.airBishaFloor?.map(f=>f.source).join()==="280,246"));
   }else assert(!a);
   console.log(JSON.stringify({airBisha:kind,grant:req.grantFrame,terminalBlack:71,contact:a?[a.sourceFrame,a.hpBefore,a.hpAfter]:null,audio:log}));
 }
 if(!low&&!link)await cast("jump",false);
 await approach();
 if(low){await reachRukiaLowHp(p);await until(w=>idle(w)&&w.g.r.p2.hp===10,"ten HP before K+I");}
 await cast(link?"up-j":"jump",true);
 await until(w=>idle(w)&&w.g.r.p2.hp===1000&&w.g.r.restore.seats.p1.qi===300,"Mode40 actually recovered",{step:60});
}
