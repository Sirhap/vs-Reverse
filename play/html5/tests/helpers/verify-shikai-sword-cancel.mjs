import assert from "node:assert/strict";
export async function verifyShikaiSwordCancel({p,c,until,down,up,touchCombat}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),wait=(fn,label,step=5)=>until(fn,label,{step,n:2600});
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function chord(keys,on){if(cdp){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});}
  else if(on){for(const k of keys)await down(k);}else{for(const k of keys.slice().reverse())await up(k);}}
 const cases=[
  [190,"shikai-super-bisha",["s","i"],"shikai-super-bisha-request"],[190,"shikai-down-j",["s","j"],"shikai-down-j-request"],
  [222,"shikai-down-j",["s","j"],"shikai-down-j-request"],[259,"shikai-bisha",["i"],"shikai-bisha-request"],
  [259,"shikai-up-j",["w","j"],"shikai-up-j-request"],[259,"shikai-u",["u"],"shikai-u-request"],
  [227,"late",["s","j"],null],[222,"shikai-up-u",["w","u"],"shikai-up-u-request"],
 ];
 for(const [grant,dest,keys,req] of cases){
  let before=(await wait(w=>idle(w)&&w.g.r.restore.seats.p1.qi===300&&w.g.r.p2.hp===1000,"ready original sword source "+dest,30)).g.r;
  if(before.p1.y!==570){
   const towards=before.p1.x<500?"d":"a";await down(towards);await wait(w=>w.g.r.p1.y===570,"real leave platform");await up(towards);
   before=(await wait(idle,"street-floor source actor")).g.r;
  }
  const away=before.p1.x<before.p2.x?"a":"d";
  if(Math.abs(before.p1.x-before.p2.x)<300){await down(away);await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)>=300,"physically outside sword series");await up(away);}
  await wait(w=>idle(w)&&w.g.r.p1.facing===Math.sign(w.g.r.p2.x-w.g.r.p1.x),"source auto-turn before sword");
  const stamp=(await rows()).at(-1).world;
  await down("j");
  const release=grant===190?187:grant===222||grant===227?219:256;
  await wait(w=>w.g.r.p1Mode==="shikai-j1"&&w.g.r.p1.frame===release,"real source sword chain phase before grant "+grant);
  await up("j");await wait(w=>w.g.r.p1Mode==="shikai-j1"&&w.g.r.p1.frame===grant,"source granted frame "+grant);
  await chord(keys,true);
  if(dest==="late")await wait(w=>w.g.r.p1Mode==="shikai-j1"&&w.g.r.p1.frame===230&&w.g.r.held.s&&w.g.r.held.j,"real late revoked S+J rejected");
  else await wait(w=>w.g.r.p1Mode===dest,"real sword source cancel to "+dest);
  await chord(keys,false);
  await wait(w=>idle(w)&&!w.g.r.iceStatus&&!w.g.r.fireStatus,"complete real canceled action "+dest,35);
  const r=(await rows()).filter(w=>w.world>=stamp),events=r.flatMap(w=>w.events),enter=events.find(e=>e.type===req);
  const chain=events.filter(e=>e.type==="shikai-chain").map(e=>e.chainIndex);
  assert.deepEqual(chain,grant===190?[2]:grant===222||grant===227?[2,3]:[2,3,4]);
  if(dest==="late")assert(!events.some(e=>e.type==="shikai-down-j-request")&&events.some(e=>e.type==="shikai-j1-end"&&e.frame===232));
  else {
   assert(enter?.from==="shikai-j1"&&enter.grantFrame>=grant&&enter.grantFrame<(grant===190?197:grant===222?227:265));
   assert(!events.some(e=>e.type==="shikai-j1-end"));
   if(dest==="shikai-super-bisha")assert(enter.qiBefore-enter.qiAfter===300&&r.some(w=>w.superScreen?.face));
   if(dest==="shikai-bisha")assert(enter.qiBefore-enter.qiAfter===100&&r.some(w=>w.bishaScreen?.frame===71));
   if(dest==="shikai-up-u")assert(r.some(w=>w.p1Mode===dest&&w.p1.frame===499));
   if(dest==="shikai-down-j")assert(r.some(w=>w.p1Mode===dest&&w.shikaiDownJLight===2));
   if(dest==="shikai-up-j")assert(events.some(e=>e.type==="shikai-up-j-teleport"&&e.frame===361));
   if(dest==="shikai-u")assert(events.some(e=>e.type==="shikai-u-fire"&&e.frame===407));
  }
  console.log(JSON.stringify({swordGrant:grant,chain,cancel:dest,request:enter,after:[r.at(-1).p1.y,r.at(-1).p2.hp],fighter:r.at(-1).p1.fighterId}));
 }
}
