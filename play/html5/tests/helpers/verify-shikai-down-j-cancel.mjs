import assert from "node:assert/strict";
export async function verifyShikaiDownJCancel({p,c,until,down,up,touchCombat}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),wait=(fn,label,step=5)=>until(fn,label,{step,n:1800});
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function chord(keys,on){if(cdp){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});}
  else if(on){for(const k of keys)await down(k);}else{for(const k of keys.slice().reverse())await up(k);}}
 for(const [dest,keys,req] of [["shikai-upper-bisha",["w","i"],"shikai-upper-bisha-request"],["shikai-up-u",["w","u"],"shikai-up-u-request"],["shikai-dash",["l"],"shikai-dash-enter"]]){
  await wait(w=>idle(w)&&w.g.r.restore.seats.p1.qi===300,"warm host before independent source cancel",25);
  await down("a");await wait(w=>w.g.r.p1.x<=305,"physically distant source slash");await up("a");
  await wait(w=>idle(w)&&w.g.r.p1.facing===1,"distant original facing restored");
  const stamp=(await rows()).at(-1).world;
  await chord(["s","j"],true);await wait(w=>w.g.r.p1Mode==="shikai-down-j","actual transformed S+J");await chord(["s","j"],false);
  if(dest==="shikai-upper-bisha"){
   await wait(w=>w.g.r.p1.frame===310,"source pregrant frame");
   await chord(["w","i"],true);await wait(w=>w.g.r.p1.frame===313&&w.g.r.held.i,"real pregrant upper I rejected");await chord(["w","i"],false);
  }
  if(dest==="shikai-dash"){
   await wait(w=>w.g.r.p1.frame===324,"endAct clears earlier source grants");
   await chord(["w","i"],true);await wait(w=>w.g.r.p1.frame===327&&w.g.r.held.i,"source post endAct W+I rejected");await chord(["w","i"],false);
  }else await wait(w=>w.g.r.p1Mode==="shikai-down-j"&&w.g.r.p1.frame>=317&&w.g.r.p1.frame<=319,"source F317 cancel granted");
  await chord(keys,true);await wait(w=>w.g.r.p1Mode===dest,"actual source cancel to "+dest);await chord(keys,false);
  await wait(w=>idle(w)&&!w.g.r.iceStatus,"actual cancellation target action finished",30);
  const r=(await rows()).filter(w=>w.world>=stamp),events=r.flatMap(w=>w.events),request=events.find(e=>e.type===req);
  assert(request&&request.from==="shikai-down-j");
  assert(request.grantFrame>=(dest==="shikai-dash"?324:317)&&request.grantFrame<(dest==="shikai-dash"?335:324));
  assert(!events.some(e=>e.type==="shikai-down-j-end")&&r.some(w=>w.p1Mode===dest)); // source F335 never ran
  if(dest==="shikai-upper-bisha"){assert.equal(request.qiBefore-request.qiAfter,100);assert(r.some(w=>w.p1Mode===dest&&w.bishaScreen?.frame===71));}
  if(dest==="shikai-up-u")assert(r.some(w=>w.p1Mode===dest&&w.p1.frame===499));
  if(dest==="shikai-dash"){assert.equal(request.energyBefore-request.energyAfter,20);assert(r.some(w=>w.p1Mode===dest&&w.dashCross));}
  console.log(JSON.stringify({cancel:dest,grant:request.grantFrame,request,sourceRange:[r.find(w=>w.p1Mode==="shikai-down-j")?.p1.x,r.filter(w=>w.p1Mode==="shikai-down-j").at(-1)?.p1.x]}));
 }
}
