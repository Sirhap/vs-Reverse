import assert from "node:assert/strict";
export async function verifyShikaiUpJCancel({p,c,until,down,up,touchCombat}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),wait=(fn,label,step=5)=>until(fn,label,{step,n:2400});
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function chord(keys,on){if(cdp){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});}
  else if(on){for(const k of keys)await down(k);}else{for(const k of keys.slice().reverse())await up(k);}}
 const cases=[["shikai-super-bisha",["s","i"],"shikai-super-bisha-request"],["shikai-upper-bisha",["w","i"],"shikai-upper-bisha-request"],["shikai-u",["u"],"shikai-u-request"],["shikai-down-j",["s","j"],"shikai-down-j-request"],["late",["u"],null],["shikai-up-u",["w","u"],"shikai-up-u-request"]];
 for(const [dest,keys,req] of cases){
  await wait(w=>idle(w)&&w.g.r.p1.y===570&&w.g.r.p2.hp===1000&&w.g.r.restore.seats.p1.qi===300,"warm source W+J before "+dest,30);
  const stamp=(await rows()).at(-1).world;
  await chord(["w","j"],true);await wait(w=>w.g.r.p1Mode==="shikai-up-j","actual original W+J");await chord(["w","j"],false);
  if(dest==="shikai-super-bisha"){
   await wait(w=>w.g.r.p1Mode==="shikai-up-j"&&w.g.r.p1.frame===368,"pregrant W+J");
   await chord(["s","i"],true);await wait(w=>w.g.r.p1Mode==="shikai-up-j"&&w.g.r.p1.frame===371&&w.g.r.held.i,"real early super refused");await chord(["s","i"],false);
  }
  await wait(w=>w.g.r.p1Mode==="shikai-up-j"&&w.g.r.p1.frame===(dest==="late"?383:375),"actual source grant boundary "+dest);
  await chord(keys,true);
  if(dest==="late")await wait(w=>w.g.r.p1Mode==="shikai-up-j"&&w.g.r.p1.frame===386&&w.g.r.held.u,"late U refused after endAct");
  else await wait(w=>w.g.r.p1Mode===dest,"actual W+J source cancel to "+dest);
  await chord(keys,false);await wait(w=>idle(w)&&!w.g.r.iceStatus,"actual cancel and all reactions finished",30);
  const r=(await rows()).filter(w=>w.world>=stamp),events=r.flatMap(w=>w.events),hits=r.flatMap(w=>w.shikaiUpJContact?[w.shikaiUpJContact]:[]),request=events.find(e=>e.type===req);
  assert.deepEqual(hits.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),[[366,1000,980],[373,980,920]]);
  if(dest==="late"){assert(events.some(e=>e.type==="shikai-up-j-end")&&!events.some(e=>e.type==="shikai-u-request"));}
  else{
   assert(request&&request.from==="shikai-up-j"&&request.grantFrame>=375&&request.grantFrame<383);
   assert(!events.some(e=>e.type==="shikai-up-j-end")&&r.some(w=>w.p1Mode===dest));
   if(dest==="shikai-super-bisha"){assert.equal(request.qiBefore-request.qiAfter,300);assert(r.some(w=>w.p1Mode===dest&&w.superScreen?.face));}
   if(dest==="shikai-upper-bisha"){assert.equal(request.qiBefore-request.qiAfter,100);assert(r.some(w=>w.p1Mode===dest&&w.bishaScreen?.frame===71));}
   if(dest==="shikai-u")assert(events.some(e=>e.type==="shikai-u-fire"&&e.frame===407));
   if(dest==="shikai-down-j")assert(r.some(w=>w.p1Mode===dest&&w.shikaiDownJLight===2));
   if(dest==="shikai-up-u")assert(r.some(w=>w.p1Mode===dest&&w.p1.frame===499));
  }
  console.log(JSON.stringify({cancel:dest,grant:request?.grantFrame??null,request,hits:hits.map(h=>[h.sourceFrame,h.hpAfter]),after:r.at(-1).p1.y}));
 }
}
