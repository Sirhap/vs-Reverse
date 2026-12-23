import assert from "node:assert/strict";
export function recordShikaiJ1(){
 const draws=new Set(),snd=[],orig=CanvasRenderingContext2D.prototype.drawImage,audio=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){const out=Reflect.apply(orig,this,[im,...a]);
 if(this.canvas.id==="duel"&&a.length===8){const face=Math.sign(this.getTransform().a);
 if(im.width===80&&im.height===277)draws.add("slash/"+face+"/"+a[1]);
 if(im.width===116&&im.height===605)draws.add("spark/"+a[1]);
 if(im.width===52&&im.height===462)draws.add("guard/"+a[1]);
 if(im.width===52&&im.height===160)draws.add("hurt/"+a[1]);}return out;};
 AudioBufferSourceNode.prototype.start=function(...a){const out=Reflect.apply(audio,this,a);
 if(!this.loop&&this.buffer?.numberOfChannels===1){const n=this.buffer.length;if(n===8064||n===7423||n===13824)snd.push(n);}return out;};
 Object.defineProperty(window,"__shikaiJ1Native",{get:()=>({draws:[...draws],snd:[...snd]})});
}
export async function verifyShikaiJ1({p,until,down,up}){
 const wait=(fn,label)=>until(fn,label,{step:8,n:950}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&!w.g.r.freeze;
 const first=await wait(idle,"original transformed host");const dir=first.g.r.p1.facing;
 // The spawn gap permits a real miss; the close sweep still has positive gap
 // between the two bodies at F155, so a model without push cannot fake a hit.
 const farKey=dir===1?"a":"d",nearKey=dir===1?"d":"a";
 if(Math.abs(first.g.r.p1.x-first.g.r.p2.x)<165){await down(farKey);await wait(w=>Math.abs(w.g.r.p2.x-w.g.r.p1.x)>170,"outside true sword reach");await up(farKey);}
 await wait(w=>idle(w)&&w.g.r.p1.facing===dir,"auto-turn before slash");
 const base=(await rows()).at(-1).world;await down("j");await wait(w=>w.g.r.p1Mode==="shikai-j1","first transformed slash");await up("j");await wait(idle,"original return to new idle");
 assert(!(await rows()).some(r=>r.world>base&&r.contact));const before=await p.evaluate(()=>__shikaiJ1Native.snd.length);
 await down(nearKey);await wait(w=>Math.abs(w.g.r.p2.x-w.g.r.p1.x)<=95,"stand within sword but not body range");
 const start=(await rows()).at(-1).world;await up(nearKey);await down("j");await wait(w=>w.g.r.p1Mode==="shikai-j1","real second J");await up("j");
 await wait(w=>w.g.r.p2.hp===970&&w.g.r.p2Mode==="hurt","original Naruto attacked");await wait(w=>idle(w)&&w.g.r.p2Mode==="idle","F171 and original grounded hurt recovery");
 const rr=(await rows()).filter(r=>r.world>start),hits=rr.filter(r=>r.contact),ev=rr.flatMap(r=>r.events);
 assert.equal(hits.length,1);const {contact:c}=hits[0];assert.deepEqual([c.sourceFrame,c.hitType,c.effect.symbolId,c.effect.soundId,c.hpBefore,c.hpAfter],[155,1,519,27,1000,970]);
 assert(ev.some(e=>e.type==="shikai-idle"&&e.callbackFrame===171));assert(ev.some(e=>e.type==="swing"&&e.frame===154&&e.soundId===72));
 assert(rr.some(r=>r.p2.frame===1033));assert(rr.some(r=>r.p2.frame===1040));assert(rr.some(r=>r.shikaiSpark?.source===519));assert(rr.filter(r=>r.p1Mode==="shikai-j1").every(r=>r.p1.actorSymbol===952));
 const native=await p.evaluate(()=>__shikaiJ1Native);assert.equal(native.draws.filter(k=>k.startsWith("slash/"+dir+"/")).length,5);assert(native.draws.filter(k=>k.startsWith("spark/")).length>=4);assert(native.draws.some(k=>k.startsWith("hurt/")));
 assert.deepEqual(native.snd.slice(before),[8064,7423]);if(process.env.BVN_SHIKAI_LOW==="1"){
   const {verifyShikaiJ1Hp}=await import("./verify-shikai-j1-hp.mjs");await verifyShikaiJ1Hp({p,wait,down,up,dir,idle});
 }
 if(process.env.BVN_SHIKAI_GUARD==="1"){
   const rc=await p.evaluate(()=>__shikaiJ1Native.snd.length),stamp=(await rows()).at(-1).world;
   await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive,"real transformed opponent defense");
   await down("j");await wait(w=>w.g.r.p1Mode==="shikai-j1","real J versus guard");await up("j");
   await wait(w=>w.g.r.j1GuardContact?.kind==="block","transformed KAN blocked by Naruto");
   await wait(w=>w.g.r.p1Mode==="shikai"&&!w.g.r.freeze,"guarded slash recovered");
   await p.keyboard.up("ArrowDown");const g=(await rows()).filter(r=>r.world>stamp),br=g.find(r=>r.j1GuardContact),cc=br.j1GuardContact;
   assert.deepEqual([cc.kind,cc.hitType,cc.hpLost,cc.energyBefore,cc.energyAfter,cc.effect.symbolId,cc.effect.soundId,br.freeze],["block",1,1.5,100,94,571,14,3]);
   assert(!g.some(r=>r.shikaiSpark));const d=await p.evaluate(()=>__shikaiJ1Native);assert(d.draws.some(x=>x.startsWith("guard/")));
   assert.deepEqual(d.snd.slice(rc),[8064,13824]);console.log(JSON.stringify({realShikaiGuard:true,chip:1.5,cost:6,fx:571,sound:14}));
 }
 console.log(JSON.stringify({shikaiJ1:true,dir,miss:true,source:c.sourceFrame,hp:c.hpAfter,spark:519,voices:[72,27],ownerReturn:171}));
}
