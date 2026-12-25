import assert from "node:assert/strict";
export async function verifyGigaiGuardGrants({p,c,until,down,up,touchCombat,recovery}){
 const wait=(fn,label,step=4)=>until(fn,label,{step,n:1700}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.pose==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;let before=[];
 async function keys(next){
  if(cdp){const boxes=await Promise.all(next.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:next.length?"touchStart":"touchEnd",touchPoints:boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1}))});}
  else{for(const k of before.filter(k=>!next.includes(k)).reverse())await up(k);for(const k of next.filter(k=>!before.includes(k)))await down(k);}
  before=next;
 }
 for(const [key,dest,damage] of [["j","down-j",60],["u","down-u",30],["i","super-bisha",570]]){
  const init=(await wait(w=>idle(w)&&w.g.r.p1.hp===1000&&w.g.r.p2.hp===1000&&w.g.r.restore.seats.p1.qi===300,"restore original Gigai")).g.r;
  const dir=init.p1.x<init.p2.x?"d":"a";
  if(Math.abs(init.p2.x-init.p1.x)>34){await keys([dir]);await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<33,"actual near opposing actor");await keys([]);}
  await wait(idle,"normal grounded stand");
  await keys(["s"]);await wait(w=>w.g.r.p1Mode==="guard"&&w.g.r.p1.frame===833&&w.g.r.p1.defenseActive,"original F833 warm guard",2);
  if(recovery){await keys([]);await wait(w=>w.g.r.p1Mode==="guard"&&w.g.r.p1.frame===836,"actual F836 release still carries original grants",2);}
  const stamp=(await rows()).at(-1).world;
  await keys(["s",key]);await wait(w=>w.g.r.p1Mode===dest,"actual defensive grant "+dest,2);await keys([]);
  await wait(idle,"original move and target recovered",18);
  const r=(await rows()).filter(w=>w.world>stamp),events=r.flatMap(w=>w.events),req=events.find(e=>e.type===dest+"-request");
  assert(req&&req.from==="guard"&&req.grantFrame===(recovery?836:833));
  const contacts=r.flatMap(w=>w.contact?[w.contact]:[]);assert.equal(contacts.reduce((sum,h)=>sum+h.hpBefore-h.hpAfter,0),damage);assert(r.every(w=>w.p1.fighterId==="rukia"&&w.p1.actorSymbol===499));
  console.log(JSON.stringify({recovery,grant:req.grantFrame,action:dest,contacts:contacts.map(x=>[x.sourceFrame,x.hpAfter])}));
 }
}
