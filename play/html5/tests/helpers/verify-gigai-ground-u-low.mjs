import assert from "node:assert/strict";
import {reachRukiaLowHp} from "./reach-rukia-low-hp.mjs";
export async function verifyGigaiGroundULow({p,until,down,up,approach,touchCombat}){
 const link=process.env.BVN_GIGAI_GROUND_U_LOW==="link",last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),
  after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze,
  wait=(fn,label,step=5)=>until(fn,label,{step,n:1200});
 await approach();assert.equal(await reachRukiaLowHp(p),33);await wait(w=>idle(w)&&w.g.r.p2.hp===10,"same original fighter living at ten HP");
 const before=await last(),old=await p.evaluate(()=>__neutralUVoices.length);
 if(link){
  await down("j");await wait(w=>w.g.r.p1Mode==="j1","native starter");await up("j");
  await wait(w=>w.g.r.p1.frame===157&&w.g.r.p2.hp===0,"real F157 zhao1 grant on zero-health hurt victim");
 }
 await down("u");await wait(w=>w.g.r.p1Mode==="ground-u","real U source startup");await up("u");
 await wait(w=>idle(w)&&w.g.r.p2.hp===0,"original ordinary fly/down/getup alive at zero",15);
 const r=await after(before.world),h=r.filter(w=>w.groundUContact),sounds=(await p.evaluate(()=>__neutralUVoices)).slice(old);
 assert.equal(h.length,1);const hit=h[0].groundUContact;
 console.log(JSON.stringify({link,touchCombat,frame:hit.sourceFrame,target:hit.victimFrame,hp:[hit.hpBefore,hit.hpAfter,hit.hpLost],freeze:h[0].freeze,source:h[0].groundImpactFx?.source,floors:[...new Set(r.flatMap(w=>w.groundFloorFx?.map(x=>x.source)??[]))],sounds}));
 assert.deepEqual([hit.hpBefore,hit.hpAfter,hit.hpLost,hit.rawDamage,hit.trainingLivingZero,h[0].p2.frame,h[0].freeze,h[0].groundImpactFx.source],[link?0:10,0,link?0:10,100,true,1033,24,679]);
 if(link)assert(r.some(w=>w.events.some(e=>e.type==="ground-u-request"&&e.grantFrame===157))||r.some(w=>w.events.some(e=>e.type==="ground-u-request"&&e.from==="j1")));
 assert.deepEqual([...new Set(r.flatMap(w=>w.groundFloorFx?.map(x=>x.source)??[]))],[543,261]);assert(sounds.includes(77)&&sounds.includes(82)&&sounds.includes(6)&&sounds.includes(16)&&sounds.includes(22));
 for(const f of [1033,1046,1051,1061,1070,1079])assert(r.some(w=>w.p2.frame===f));
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"real training restoration after original full fly",15);
 console.log(JSON.stringify({originalLivingZero:true,restored:1000,returnedToTitleExpected:true}));
}
