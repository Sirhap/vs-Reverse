import assert from "node:assert/strict";
export async function proveSasukeUpper(p,c,read,wait){
 const dir=process.env.BVN_SASUKE_REVERSED==="1"?1:-1,guard=process.env.BVN_SASUKE_UP_GUARD==="1";
 if(dir===1){
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<80,"center");await p.keyboard.up("ArrowLeft");
  await p.keyboard.down("d");await p.keyboard.down("k");await wait(w=>w.f.p1.x>w.f.p2.x+70,"true crossing");await p.keyboard.up("k");await p.keyboard.up("d");
  await wait(w=>w.f.p1.pose==="idle"&&w.f.p1.y===570&&w.f.p2.facing===1,"mirrored");
 }
 const toward=dir===1?"ArrowRight":"ArrowLeft";await p.keyboard.down(toward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<65,"inside bolt");await p.keyboard.up(toward);
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.qi===300&&w.f.p1.hp===1000,"fresh neutral");
 if(guard){await p.keyboard.down("s");await wait(w=>w.f.p1.active==="guard"&&w.f.p1.frame>=86,"original guard");}
 const t=(await read()).f.tick,buttons=["ArrowUp","Numpad5"],cdp=await c.newCDPSession(p);
 if(dir===-1){await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");}else{
  const points=await Promise.all(buttons.map(async(key,id)=>{const btn=p.locator('#local-duel-controls [data-key="'+key+'"]');assert(await btn.isVisible());const r=await btn.boundingBox();return {id:id+1,x:r.x+r.width/2,y:r.y+r.height/2};}));
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
 }
 const begin=await wait(w=>w.f.p2.active==="sasuke-bisha"&&w.f.p2.frame>=611,"W+I, not neutral I");assert.equal(begin.f.p2.qi,200);
 if(dir===-1){await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");}else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(w=>w.f.p2.sasukeBisha?.casterOnly,"upper cut-in");await wait(w=>w.f.p1.hp<1000,"original bolt");
 if(guard)await p.keyboard.up("s");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","real release");
 const {rows,media}=await p.evaluate(t=>({rows:bvnStockTrainingFightEvidence.rows.filter(x=>x.tick>t),media:sasukeObserved}),t);
 const cast=rows.filter(r=>r.p2.sasukeBisha?.casterOnly),hits=rows.flatMap(r=>r.contacts??[]);
 assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:12},(_,n)=>613+n));
 assert.equal(new Set(cast.map(r=>r.world)).size,1);assert.equal(new Set(cast.map(r=>r.p1.x)).size,1);assert.equal(new Set(cast.map(r=>r.p1.frame)).size,1);
 assert(hits.length>0);const first=rows.findIndex(r=>r.contacts?.length);assert(first>0);assert.equal(rows[first].p2.qi,rows[first-1].p2.qi);const h=hits[0];assert.equal(h.sourceFrame,627);assert.equal(h.id,"sbs2");assert.equal(h.hitVO.isBreakDef,true);assert.equal(h.hitVO.power,250);
 if(guard){assert.equal(h.kind,"block");assert.equal(h.energyCost,90);assert.equal(h.hpAfter,987.5);}
 else{assert.equal(hits.length,1);assert.equal(h.hpAfter,750);assert.deepEqual(h.hurtVelocity,{x:10*dir,y:-16});assert(rows.some(r=>r.sasukeDownJ.shock.attached));}
 for(const n of [13248,8261,13759])assert.equal(media.sounds.filter(x=>x===n).length,1);
 assert(media.upperActor>0&&media.bishaFace>0&&media.bishaFlash>0);assert(!media.bishaActor);
 console.log(JSON.stringify({dir,guard,hits,cast:cast.length,draws:[media.upperActor,media.bishaFace,media.bishaFlash],pcm:media.sounds}));
}
