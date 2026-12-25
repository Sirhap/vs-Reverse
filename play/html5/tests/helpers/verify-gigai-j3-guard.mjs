import assert from "node:assert/strict";
export function recordGigaiJ3Guard(){
 const draws={heavy:0,guard:0,break:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if(this.canvas.id==="duel"){const key={"197/1773":"heavy","220/1051":"guard","756/756":"break"}[im.width+"/"+im.height];if(key)draws[key]++;}
  return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer)sounds.push(this.buffer.sampleRate+"/"+this.buffer.length);return Reflect.apply(start,this,args);};
 window.__gigaiJ3Guard={draws,sounds};
}
export async function verifyGigaiJ3Guard({p,until,down,up,approach,touchCombat}){
 const kind=process.env.BVN_GIGAI_J3_GUARD,last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),media=()=>p.evaluate(()=>__gigaiJ3Guard),
  wait=(fn,label,step=6)=>until(fn,label,{step,n:1000}),idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
 if(kind==="rear"){
  await p.keyboard.down("ArrowRight");await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p2.frame===1018&&w.g.r.p2.facing===1,"real rear original guard");
  await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<87,"physical range outside first two hitboxes");await up("d");
  await wait(w=>w.g.r.p1.frame===1&&w.g.r.p1.vecX===0,"real rear spacing settled");
 }else{
  await approach();await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive,"warm front original guard");
 }
 if(kind==="break"){
  for(let i=1;i<=13;i++){
   await wait(w=>w.g.r.p1Mode==="walk","original next jab",12);const stamp=(await last()).world;
   await down("j");await wait(w=>w.g.r.p1Mode==="j1","real single J1",5);await up("j");await wait(w=>w.g.r.p1.frame>=152,"impact window",5);
   const hit=(await after(stamp)).find(w=>w.j1GuardContact)?.j1GuardContact;
   assert(hit?.kind==="block"&&hit.energyBefore===100-(i-1)*6&&hit.energyAfter===100-i*6);
  }
  await wait(w=>w.g.r.p1Mode==="walk","fresh real full combo",12);
 }
 const before=await last(),m0=await media();console.log(JSON.stringify({kind,gap:before.p2.x-before.p1.x,energy:before.p2.energy}));
 await down("j");await wait(w=>w.g.r.p1Mode==="j3"&&w.g.r.p1.frame>=204,"original full J chain",5);await up("j");
 await wait(w=>w.g.r.p1Mode==="walk"&&!w.g.r.freeze,"heavy source return",15);
 await p.keyboard.up("ArrowDown");if(kind==="rear")await p.keyboard.up("ArrowRight");
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"full actual guard/hurt recovery",15);
 const r=await after(before.world),hits=r.filter(w=>w.j1GuardContact||w.j2GuardContact||w.j3GuardContact),h=hits.find(w=>w.j3GuardContact),m=await media(),sounds=m.sounds.slice(m0.sounds.length);
 console.log(JSON.stringify({kind,touchCombat,hits:hits.map(w=>[w.contact.hitVO.id,w.contact.kind,w.contact.reason,w.contact.sourceFrame,w.contact.hpBefore,w.contact.hpAfter,w.contact.energyBefore,w.contact.energyAfter,w.freeze]),draws:m.draws,sounds}));
 assert(h&&h.contact.sourceFrame>=211&&h.contact.sourceFrame<=213);
 const c=h.j3GuardContact;
 if(kind==="rear"){
  assert.equal(hits.length,1);assert.deepEqual([c.kind,c.reason,c.hpBefore,c.hpAfter,c.effect.symbolId,h.freeze,h.p2.frame],["hit","rear",1000,920,651,24,1033]);
  assert(m.draws.heavy>m0.draws.heavy&&sounds.includes("11025/8064"));
 }else{
  assert.equal(hits.length,3);assert(hits.slice(0,2).every(w=>w.contact.kind==="block"));
  assert(m.draws.guard>m0.draws.guard&&sounds.includes("22050/14842")&&r.some(w=>w.j3GuardFx?.some(x=>x.source===554)));
  if(kind==="break")assert.deepEqual([c.kind,c.energyBefore,c.energyAfter,c.hpBefore-c.hpAfter,c.effect.symbolId,h.freeze,h.p2.frame],["break",10,0,12,554,30,1033]);
  else assert.deepEqual([c.kind,c.energyBefore,c.energyAfter,c.hpBefore,c.hpAfter,c.effect.symbolId,h.freeze],["block",88,72,997,993,554,24]);
  if(kind==="break")assert(m.draws.break>m0.draws.break&&sounds.includes("11025/9216")&&r.some(w=>w.j3GuardShake?.x!==0)&&r.some(w=>w.j3GuardFx?.some(x=>x.source===679)));
 }
 assert(r.some(w=>w.j3GuardShake?.y!==0)||kind==="rear");
}
