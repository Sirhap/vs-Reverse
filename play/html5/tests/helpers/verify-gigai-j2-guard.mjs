import assert from "node:assert/strict";
export function recordGigaiJ2Guard(){
 const draws={j2:0,guard:0,hit:0,break:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if(this.canvas.id==="duel"){const key={"72/417":"j2","52/462":"guard","59/184":"hit","756/756":"break"}[im.width+"/"+im.height];if(key)draws[key]++;}
  return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,args);};
 window.__gigaiJ2Guard={draws,sounds};
}
export async function verifyGigaiJ2Guard({p,until,down,up,approach,touchCombat}){
 const kind=process.env.BVN_GIGAI_J2_GUARD,read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),media=()=>p.evaluate(()=>__gigaiJ2Guard),
  after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),wait=(fn,label,step=6)=>until(fn,label,{step,n:1000}),
  idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
 if(kind==="rear"){
  await p.keyboard.down("ArrowRight");await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p2.frame===1018&&w.g.r.p2.facing===1,"real rear guard");
  await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<61,"real range beyond first strike");await up("d");
  await wait(w=>w.g.r.p1.frame===1&&w.g.r.p1.vecX===0,"settled rear spacing");
 }else{
  await approach();await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive,"real front guard");
 }
 if(kind==="break"){
  for(let i=1;i<=15;i++){
   await wait(w=>w.g.r.p1.mode==="walk"||w.g.r.p1Mode==="walk","idle before single real J",12);
   const stamp=(await read()).world;await down("j");await wait(w=>w.g.r.p1Mode==="j1","fresh J1",5);await up("j");
   await wait(w=>w.g.r.p1.frame>=152,"real J1 impact window",5);
   const c=(await after(stamp)).find(r=>r.j1GuardContact)?.j1GuardContact;assert(c&&c.kind==="block"&&c.energyBefore===100-(i-1)*6&&c.energyAfter===100-i*6);
  }
  await wait(w=>w.g.r.p1Mode==="walk","next fresh held chain",12);
 }
 const stamp=(await read()).world,base=await media(),pre=await read();
 console.log(JSON.stringify({kind,preGap:pre.p2.x-pre.p1.x,energy:pre.p2.energy}));
 await down("j");await wait(w=>w.g.r.p1Mode==="j2"&&w.g.r.p1.frame>=178,"held J reaches authored second strike",5);await up("j");
 await wait(w=>w.g.r.p1Mode==="walk"&&!w.g.r.freeze,"source second strike recovered",15);
 await p.keyboard.up("ArrowDown");if(kind==="rear")await p.keyboard.up("ArrowRight");
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"normal paired recovery",15);
 const rs=await after(stamp),hits=rs.filter(r=>r.j1GuardContact||r.j2GuardContact),h=hits.find(r=>r.j2GuardContact),m=await media(),sounds=m.sounds.slice(base.sounds.length);
 console.log(JSON.stringify({kind,touchCombat,hits:hits.map(r=>[r.contact.hitVO.id,r.contact.kind,r.contact.reason,r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter,r.contact.energyBefore,r.contact.energyAfter,r.freeze]),draws:m.draws,sounds}));
 assert(h&&h.j2GuardContact.sourceFrame>=180&&h.j2GuardContact.sourceFrame<=182&&m.draws.j2>base.draws.j2);
 const c=h.j2GuardContact;
 if(kind==="rear"){
  assert.equal(hits.length,1);assert.deepEqual([c.kind,c.reason,c.hpBefore,c.hpAfter,c.effect.symbolId,h.p2.frame],["hit","rear",1000,970,662,1033]);assert(m.draws.hit>base.draws.hit&&sounds.includes(16128));
 }else{
  assert.equal(hits.length,2);
  assert.equal(hits[0].j1GuardContact.kind,"block");
  if(kind==="break"){assert.deepEqual([c.kind,c.energyBefore,c.energyAfter,c.hpBefore-c.hpAfter,c.holdAnimation,h.freeze,h.p2.frame],["break",4,0,4.5,42,30,1033]);assert(m.draws.break>base.draws.break&&sounds.includes(9216));}
  else assert.deepEqual([c.kind,c.energyBefore,c.energyAfter,c.hpBefore,c.hpAfter,h.freeze],["block",94,88,998.5,997,3]);
  assert(m.draws.guard>base.draws.guard&&sounds.includes(13824));
 }
}
