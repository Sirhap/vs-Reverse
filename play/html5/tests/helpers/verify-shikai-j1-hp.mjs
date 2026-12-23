import assert from "node:assert/strict";
export async function verifyShikaiJ1Hp({p,wait,down,up,dir,idle}){
 const latest=()=>p.evaluate(()=>{const r=bvnStockTrainingFightEvidence.rows.at(-1);return {world:r.world,a:r.p1,b:r.p2};});
 const sample=world=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w&&r.contact).map(r=>[r.contact.hpBefore,r.contact.hpAfter,r.contact.hpLost,r.p2Mode,r.p2.frame,r.shikaiSpark?.source]),world);
 let health=970;const tail=[];
 for(let n=0;n<34;n++){
   const cur=await latest(),d=(cur.b.x-cur.a.x)*dir;
   if(d<80||d>95){const key=(d<80?-dir:dir)>0?"d":"a";await down(key);
     await wait(w=>{const r=w.g.r,gap=(r.p2.x-r.p1.x)*dir;return d<80?gap>=84:gap<=92;},"walk into original sword range");await up(key);}
   await wait(w=>idle(w)&&w.g.r.p1.facing===dir&&w.g.r.p2Mode==="idle","face genuine target before next physical tap");
   const stamp=(await latest()).world;await down("j");await p.clock.runFor(60);await up("j");await p.clock.runFor(690);
   const got=await sample(stamp);const after=Math.max(0,health-30);assert.deepEqual(got,[[health,after,Math.min(30,health),"hurt",1033,519]],"physical slash "+n);
   if(health<=40)tail.push(got[0]);health=after;
 }
 assert.deepEqual(tail.map(z=>z.slice(0,3)),[[40,10,30],[10,0,10],[0,0,0]]);
 const healed=await wait(w=>w.g.r.restore.patches.some(x=>x.key==="hp"&&x.seat==="p2"&&x.before===0&&x.after===1000),"Mode40 original recovery");
 assert.equal(healed.g.r.p2Mode,"idle");console.log(JSON.stringify({realShikaiLow:true,taps:35,last:tail,restored:1000}));
}
