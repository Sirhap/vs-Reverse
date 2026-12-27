import assert from "node:assert/strict";
export async function verifyShikaiDashAirLink({p,until,down,up,touchCombat,high}){
 const wait=(fn,label,step=5)=>until(fn,label,{step,n:1500}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 await wait(idle,"authentic direct Shikai neutral");await down("a");await wait(w=>w.g.r.p1.x<=(high?284:305),"real left spacing");await up("a");await wait(idle,"settled left");
 await down("d");await wait(w=>w.g.r.p1.phase==="walk"&&w.g.r.p1.facing===1,"real right-facing turn");await up("d");const start=(await wait(idle,"physical spacing before dash")).g.r;
 assert(start.p1.x>=(high?265:288)&&start.p1.x<=320&&start.p1.facing===1);const stamp=start.world;
 await down("k");await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y<565,"original K launched");await up("k");
 await wait(w=>w.g.r.p1.y<(high?505:529),"chosen legal jump height");await down("l");const dash=(await wait(w=>w.g.r.p1Mode==="shikai-air-dash","original airborne L")).g.r;await up("l");assert.equal(dash.p1.jumpTimes,0);assert.equal(dash.p1.energy,70);
 const fall=(await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.frame===68&&w.g.r.p1.inAir,"F48 to real F68")).g.r;
 await down("j");await wait(w=>w.g.r.p1.phase==="air-j","source F68 regrants air J");await up("j");
 if(high){
  const grant=(await wait(w=>w.g.r.p1.phase==="air-j"&&w.g.r.p1.frame>=95&&w.g.r.p1.frame<98&&w.g.r.p1.inAir,"F95 original air U grants after high missed J")).g.r;assert.equal(grant.p2.hp,1000);
  await down("u");await wait(w=>w.g.r.p1.phase==="air-u","original granted U after L→J");await up("u");
  await wait(w=>w.g.r.p2.hp===920,"real diagonal projectile hit 80");
 }else{
  const land=(await wait(w=>w.g.r.p1.phase==="landing"&&w.g.r.p1.frame===74,"original shallow air J hit and F74 actual landing")).g.r;
  assert.equal(land.p2.hp,960);assert.equal(land.p2Mode,"shikai-chain-hurt");assert(land.p2.frame>=1034&&land.p2.frame<=1040);
  await down("j");await wait(w=>w.g.r.p1Mode==="shikai-j1","F75 landing attacks same genuine hurt target");await up("j");
  await wait(w=>w.g.r.p2.hp===930,"same original hurt target receives 30 further damage");
 }
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000&&!w.g.r.fireStatus&&!w.g.r.shikaiBullets.length,"original target and actor recovered",16);
 const rr=(await rows()).filter(r=>r.world>=stamp),e=rr.flatMap(r=>r.events),hits=rr.flatMap(r=>r.contact?[r.contact]:[]),media=await p.evaluate(()=>({dash:__shikaiAirDashNative,j:__shikaiAirJ,u:__shikaiAirU,j1:__shikaiJ1Native}));
 console.log(JSON.stringify({high,input:touchCombat?"trusted-touch":"keyboard",start:start.p1.x,fall:[fall.p1.x,fall.p1.y],hits:hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.victimFrame]),events:e.filter(v=>["shikai-air-dash-enter","shikai-air-dash-fall-handoff","shikai-air-j","shikai-air-u","shikai-j1","shikai-u-fire"].includes(v.type)),media:{dash:media.dash.reduce((o,[k])=>(o[k]=(o[k]||0)+1,o),{}),j:media.j,u:media.u.draws,j1:media.j1}}));
 assert.deepEqual(hits.map(h=>[h.hitVO.id,h.hpBefore,h.hpAfter]),high?[["tz",1000,920]]:[["tk",1000,960],["k1",960,930]]);
 const enter=e.filter(v=>v.type==="shikai-air-dash-enter");assert.equal(enter.length,1);assert.equal(enter[0].energyBefore-enter[0].energyAfter,30);assert.equal(e.find(v=>v.type==="shikai-dash-launch").effect,365);
 assert(e.some(v=>v.type==="shikai-air-dash-fall-handoff"&&v.callbackFrame===48));assert(rr.filter(r=>r.p1Mode==="shikai-air-dash"||r.p1.phase==="air-j"||r.p1.phase==="air-u").every(r=>r.p1.jumpTimes===0));
 assert(rr.every(r=>r.p1.actorSymbol===952));assert(media.dash.filter(([k])=>k===18).length===1&&media.dash.some(([k])=>k===365)&&!media.dash.some(([k])=>k===386));assert(media.j.draws.slash>0);
 assert(media.j.sounds.includes(13824)&&media.j.sounds.includes(8064));
 if(high){assert(e.some(v=>v.type==="shikai-air-u"&&v.fromAirJ));assert(e.some(v=>v.type==="shikai-u-fire"&&v.frame===122&&v.air));assert(media.u.draws.diagonal>0&&media.u.draws.impact>0&&media.u.draws.fire>0);assert(media.u.sounds.includes(10816)&&media.u.sounds.includes(51350));}
 else{assert.equal(hits[1].victimFrame,1040);assert(e.some(v=>v.type==="shikai-j1"&&v.from==="landing"&&v.grantFrame===75));assert(!e.some(v=>v.type==="shikai-air-u"));assert(media.j.draws.spark>0&&media.j.sounds.filter(n=>n===7423).length===2);assert(media.j1.draws.filter(k=>k.startsWith("slash/1/")).length===5);}
}
