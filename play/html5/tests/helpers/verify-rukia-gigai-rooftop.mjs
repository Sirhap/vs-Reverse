import assert from "node:assert/strict";
import {XIANSHI_STAGE as stage} from "../../core/xianshi-stage.mjs";
export async function verifyGigaiRooftop({p,down,up,until,touchCombat}){
 const w=(f,why)=>until(s=>f(s.g.r),why,{step:10,n:650});
 const base=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),old=await p.evaluate(()=>__shikaiJumpMedia);
 const takeoff=async y=>{await down("k");await w(r=>r.p1.y<y-10,"real K rises from current surface");await up("k");};
 await takeoff(base.p1.y);await down("a");await w(r=>r.p1.x<285&&r.held.left,"steer toward west rooftop");await up("a");
 const roof=await w(r=>r.p1Mode==="walk"&&r.p1.y===stage.floors[0].y,"settle on actual rooftop");
 await takeoff(roof.g.r.p1.y);await down("d");await w(r=>r.p1.x>315&&r.held.right,"steer back over the ground");await up("d");
 const end=await w(r=>r.p1Mode==="walk"&&r.p1.y===base.p1.y,"land on main floor");
 assert.equal(end.g.r.p1.actorSymbol,499);assert.equal(end.g.r.p1.hp,1000);
 const r=await p.evaluate(n=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>n).map(r=>({x:r.p1.x,y:r.p1.y,fr:r.p1.frame,e:r.events})),base.world);
 const fx=r.flatMap(r=>r.e).filter(e=>e.effectId);assert.deepEqual(fx.map(e=>e.effectId),[181,196,181,196]);assert(r.some((v,i)=>i&&v.x-r[i-1].x===-3));assert(r.some((v,i)=>i&&v.x-r[i-1].x===3));
 const m=await p.evaluate(()=>__shikaiJumpMedia);assert.deepEqual(m.sounds.slice(old.sounds.length),[7,17,7,17]);console.log(JSON.stringify({gigaiRooftop:true,input:touchCombat?"touch":"keyboard",westY:roof.g.r.p1.y,groundY:end.g.r.p1.y,energy:end.g.r.p1.energy}));
}
