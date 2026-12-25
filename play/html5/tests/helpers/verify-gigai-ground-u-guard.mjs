import assert from "node:assert/strict";
export function recordGigaiGroundUGuard(){
 const draws={magicGuard:0,heavy:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if(this.canvas.id==="duel"){const key={"220/1050":"magicGuard","756/756":"heavy"}[im.width+"/"+im.height];if(key)draws[key]++;}
  return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer)sounds.push(this.buffer.sampleRate+"/"+this.buffer.length);return Reflect.apply(start,this,args);};
 window.__gigaiGroundUGuard={draws,sounds};
}
export async function verifyGigaiGroundUGuard({p,until,down,up,approach,touchCombat}){
 const kind=process.env.BVN_GIGAI_GROUND_U_GUARD,last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),media=()=>p.evaluate(()=>__gigaiGroundUGuard),
 wait=(fn,label,step=6)=>until(fn,label,{step,n:1100}),idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
 if(kind==="break")await approach();
 if(kind==="rear")await p.keyboard.down("ArrowRight");
 await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive&&w.g.r.p2.facing===(kind==="rear"?1:-1),"original warmed target guard");
 if(kind==="break"){
  for(let i=1;i<=14;i++){
   await wait(w=>w.g.r.p1Mode==="walk","actual fresh first J",12);const stamp=(await last()).world;
   await down("j");await wait(w=>w.g.r.p1Mode==="j1","original physical single J",5);await up("j");await wait(w=>w.g.r.p1.frame>=152,"original single J contact",5);
   const hit=(await after(stamp)).find(w=>w.j1GuardContact)?.j1GuardContact;
   assert(hit?.kind==="block"&&hit.energyBefore===100-(i-1)*6&&hit.energyAfter===100-i*6);
  }
  await wait(w=>w.g.r.p1Mode==="walk","actual low energy U",12);
 }
 const before=await last(),m0=await media();
 console.log(JSON.stringify({kind,gap:before.p2.x-before.p1.x,energy:before.p2.energy}));
 await down("u");await wait(w=>w.g.r.p1Mode==="ground-u","real ground skill from signed selected actor",5);await up("u");
 await wait(w=>w.g.r.p1Mode==="walk"&&!w.g.r.freeze,"original U source finished",15);
 await p.keyboard.up("ArrowDown");if(kind==="rear")await p.keyboard.up("ArrowRight");
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"both original fighters recover and training restores",15);
 const rs=await after(before.world),h=rs.filter(r=>r.groundUGuardContact),m=await media(),sounds=m.sounds.slice(m0.sounds.length);
 assert.equal(h.length,1);const q=h[0],c=q.groundUGuardContact;
 console.log(JSON.stringify({kind,touchCombat,frame:c.sourceFrame,target:c.victimFrame,hp:[c.hpBefore,c.hpAfter],energy:[c.energyBefore,c.energyAfter],reason:c.reason,contact:c.kind,freeze:q.freeze,draws:m.draws,sounds,floors:[...new Set(rs.flatMap(r=>r.groundFloorFx?.map(f=>f.source)??[]))]}));
 assert(c.sourceFrame>=341&&c.sourceFrame<=345);
 if(kind==="rear"){
  assert.deepEqual([c.kind,c.reason,c.hpBefore,c.hpAfter,q.p2.frame,q.freeze,c.effect.symbolId],["hit","rear",1000,900,1033,24,679]);
  assert(m.draws.heavy>m0.draws.heavy&&sounds.includes("11025/9216")&&sounds.includes("22050/26262")&&sounds.includes("22050/15296"));
  assert.deepEqual([...new Set(rs.flatMap(r=>r.groundFloorFx?.map(f=>f.source)??[]))],[543,261]);
 }else{
  assert(m.draws.magicGuard>m0.draws.magicGuard&&sounds.includes("22050/14842")&&rs.some(r=>r.groundUGuardFx?.some(f=>f.source===663))&&!rs.some(r=>r.groundFloorFx?.length));
  if(kind==="break"){
   assert.deepEqual([c.kind,c.energyBefore,c.energyAfter,c.hpBefore-c.hpAfter,c.hitGap,c.holdAnimation,c.effect.symbolId,q.freeze,q.p2.frame],["break",16,0,15,10,42,663,30,1033]);
   assert(m.draws.heavy>m0.draws.heavy&&sounds.includes("11025/9216")&&rs.some(r=>r.groundUGuardFx?.some(f=>f.source===679)));
  }else assert.deepEqual([c.kind,c.hpBefore,c.hpAfter,c.energyBefore,c.energyAfter,c.hitGap,c.holdAnimation,c.effect.symbolId,q.freeze],["block",1000,995,100,80,8,10,663,24]);
 }
}
