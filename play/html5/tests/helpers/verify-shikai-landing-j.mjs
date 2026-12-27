import assert from "node:assert/strict";
export async function verifyShikaiLandingJ({p,until,down,up,touchCombat}){
 const wait=(fn,label,step=5)=>until(fn,label,{step,n:1500}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),native=()=>p.evaluate(()=>__shikaiJ1Native);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 await wait(idle,"original #952 direct standby");await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<75,"real melee approach");await up("d");await wait(idle,"settled before K");
 await down("k");await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y<530,"original single jump");await up("k");
 const before=(await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.phase==="landing"&&w.g.r.p1.frame===74,"F74 before delayed original attack grant")).g.r;
 assert.equal(before.p1.y,570);const from=before.world,m0=await native();
 await down("j");await wait(w=>w.g.r.p1Mode==="shikai-j1","true landing J before F78 idle");await up("j");
 await wait(w=>w.g.r.p2.hp===970,"original landing slash hit 30");await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"original attack and Naruto hurt recovered",10);
 const rr=(await rows()).filter(r=>r.world>=from),events=rr.flatMap(r=>r.events),request=events.find(e=>e.type==="shikai-j1"),hit=rr.find(r=>r.contact?.hitVO.id==="k1")?.contact,m=await native(),voices=m.snd.slice(m0.snd.length);
 console.log(JSON.stringify({landing:952,input:touchCombat?"trusted-touch":"keyboard",request,hit:hit&&[hit.sourceFrame,hit.victimFrame,hit.hpBefore,hit.hpAfter],first:rr.filter(r=>r.p1Mode==="shikai-j1").slice(0,3).map(r=>r.p1.frame),draws:m.draws,sounds:voices}));
 assert.equal(request?.grantFrame,75);assert.equal(request?.from,"landing");assert.equal(request?.frame,151);
 assert(!events.some(e=>e.type==="shikai-jump-idle"&&e.callbackFrame===78));
 assert(rr.some(r=>r.p1Mode==="shikai-j1"&&r.p1.frame===155)&&rr.every(r=>r.p1.actorSymbol===952&&r.p1.outerFrame===3));
 assert.deepEqual([hit.sourceFrame,hit.victimFrame,hit.hpBefore,hit.hpAfter,hit.effect.symbolId,hit.effect.soundId],[155,1,1000,970,519,27]);
 assert(events.some(e=>e.type==="swing"&&e.frame===154&&e.soundId===72));assert(events.some(e=>e.type==="shikai-idle"&&e.callbackFrame===171));
 assert.deepEqual(voices,[8064,7423]);assert(m.draws.filter(k=>k.startsWith("slash/1/")).length===5&&m.draws.filter(k=>k.startsWith("spark/")).length>=4&&m.draws.some(k=>k.startsWith("hurt/")));
}
