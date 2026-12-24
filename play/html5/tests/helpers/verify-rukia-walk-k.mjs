import assert from "node:assert/strict";
export async function verifyWalkK({p,until}){
 const w=(fn,msg)=>until(x=>fn(x.g.r),msg,{step:5,n:500});
 for(const [key,dir] of [["a",-1],["d",1]]){
  await p.keyboard.down(key);const walking=await w(r=>r.p1.pose==="walk"&&r.p1.vecX===dir*6,"walk prior to K");
  await p.keyboard.down("k");const wind=await w(r=>r.p1Mode==="jump"&&r.p1.frame===48,"authentic moving K F48");await p.keyboard.up("k");await p.keyboard.up(key);
  const launch=await w(r=>r.p1.frame===53&&r.p1.vecY===-15,"old horizontal vector ends at actual launch");
  const rows=await p.evaluate(([start,end])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>=start&&r.world<=end).map(r=>({x:r.p1.x,f:r.p1.frame,dir:r.p1.facing,v:r.p1.vecX})),[wind.g.r.world-1,launch.g.r.world]);
  assert(rows.filter(r=>r.f===48).every(r=>r.dir===dir&&r.v===6*dir));assert.equal(launch.g.r.p1.vecX,0);
  for(let i=1;i<rows.length;i++)assert.equal(rows[i].x-rows[i-1].x,3*dir);
  assert.equal(walking.g.r.p1.facing,dir);
  await w(r=>r.p1Mode==="walk"&&r.p1.frame===1&&r.p1.y===570,"native K lands");
  console.log(JSON.stringify({movingK:true,dir,windup:48,launch:53,oldVector:6*dir,spent:rows.at(-1).x-rows[0].x}));
 }
}
