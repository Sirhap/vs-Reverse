import assert from "node:assert/strict";
import {reachRukiaLowHp} from "./reach-rukia-low-hp.mjs";
export async function verifyGigaiChainLowHp({p,until,down,up,approach,touchCombat}){
 const wait=(fn,label,step=5)=>until(fn,label,{step,n:1300}),last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w);
 const ready=w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.frame===1&&w.g.r.p2Mode==="idle"&&w.g.r.p2.frame===1&&!w.g.r.freeze;
 await approach();
 const count=await reachRukiaLowHp(p);assert.equal(count,33);
 await wait(w=>ready(w)&&w.g.r.p2.hp===10,"living low-health Naruto");
 const near=await last();
 if(near.p2.x-near.p1.x>38){await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<=38,"real near chain spacing");await up("d");await wait(ready,"ready at ten HP");}
 const begin=await last();assert.equal(begin.p2.hp,10);
 const oldAudio=await p.evaluate(()=>__rukiaHeavyVoices.length);
 await down("j");await wait(w=>w.g.r.p1Mode==="j3"&&w.g.r.p1.frame>=204,"held real chain through J3");await up("j");
 await wait(ready,"original hurt and J3 recover",15);
 const r=await after(begin.world),hits=r.filter(w=>["k1","k2","k3"].includes(w.contact?.hitVO.id));
 console.log(JSON.stringify({touchCombat,beginGap:begin.p2.x-begin.p1.x,actual:hits.map(w=>[w.contact.hitVO.id,w.p1.frame,w.contact.hpBefore,w.contact.hpAfter,w.contact.hpLost,w.p2.frame,w.freeze]),audio:(await p.evaluate(()=>__rukiaHeavyVoices)).slice(oldAudio)}));
 assert.deepEqual(hits.map(w=>[w.contact.hitVO.id,w.contact.hpBefore,w.contact.hpAfter,w.contact.hpLost,w.p2.frame,w.restore.seats.p2.actionState]),[["k1",10,0,10,1033,21],["k2",0,0,0,1033,21],["k3",0,0,0,1033,21]]);
 assert.equal(hits[2].freeze,24);assert.equal(hits[2].heavyFx.source,651);assert(hits.every(w=>w.contact.rawDamage===w.contact.hitVO.power));
 const sounds=(await p.evaluate(()=>__rukiaHeavyVoices)).slice(oldAudio);assert(sounds.includes(142)&&sounds.includes(143)&&sounds.includes(9));
 await wait(w=>ready(w)&&w.g.r.p2.hp===1000,"original post-hurt restoration",15);
 const all=await after(begin.world),rest=all.find(w=>w.restore.patches.some(x=>x.seat==="p2"&&x.key==="hp"&&x.before===0&&x.after===1000));
 assert(rest);const final=all.findLastIndex(w=>w.world<rest.world&&w.restore.worldRan&&w.restore.seats.p2.actionState===21);assert.equal(all.filter((w,i)=>i>final&&w.world<=rest.world&&w.restore.worldRan).length,60);
 console.log(JSON.stringify({originalFullHealthRecovered:true,restoreTicks:60,chain:"3 distinct live hits on zero HP"}));
}
