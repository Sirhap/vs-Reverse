import assert from "node:assert/strict";

export async function verifyShikaiGuardGrant({p,c,until,down,up,touchCombat,grant}){
 assert(["j","u","k"].includes(grant));
 const wait=(fn,label)=>until(fn,label,{step:5,n:1600});
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null; let before=[];
 async function keys(next){
  if(cdp){const boxes=await Promise.all(next.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));
   await cdp.send("Input.dispatchTouchEvent",{type:next.length?"touchStart":"touchEnd",touchPoints:boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1}))});}
  else{for(const k of before.filter(k=>!next.includes(k)).reverse())await up(k);for(const k of next.filter(k=>!before.includes(k)))await down(k);}
  before=next;
 }
 const initial=(await wait(idle,"direct source host")).g.r;
 async function warm(){await keys(["s"]);return (await wait(w=>w.g.r.p1Mode==="shikai-guard"&&w.g.r.p1.frame===929&&w.g.r.p1.defenseActive,"real source guard F929")).g.r;}
 if(grant==="k"){
  await warm();const stamp=(await rows()).at(-1).world;await keys(["s","k"]);
  await wait(w=>w.g.r.held.k&&w.g.r.held.s&&w.g.r.p1Mode==="shikai-guard","main-floor warm guard drop refused");
  await keys([]);await wait(idle,"guard release");assert(!(await rows()).filter(w=>w.world>stamp).some(w=>w.events.some(e=>e.type==="shikai-jump-drop")));
  const left=initial.p1.x<500,dir=left?"a":"d";await keys(["k"]);await wait(w=>w.g.r.p1.y<500,"rise above roof");await keys([]);await keys([dir]);
  await wait(w=>left?w.g.r.p1.x<282:w.g.r.p1.x>732,"steer over roof");await keys([]);
  await wait(w=>idle(w)&&w.g.r.p1.y<570,"real roof landing");
 }else{
  const dir=initial.p2.x>initial.p1.x?"d":"a";await keys([dir]);await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<35,"real melee range");await keys([]);await wait(idle,"source stance");
 }
 const warmState=await warm(),stamp=(await rows()).at(-1).world;
 await keys(["s",grant]);await wait(w=>w.g.r.p1Mode===({j:"shikai-down-j",u:"shikai-down-u",k:"shikai-jump"})[grant],"real source guard grant "+grant);
 await keys([]);await wait(w=>idle(w)&&!w.g.r.iceStatus&&w.g.r.p1.y===570,"true full recovery");
 const r=(await rows()).filter(w=>w.world>stamp),events=r.flatMap(w=>w.events),hits=r.flatMap(w=>w.contact?[w.contact]:[]);
 if(grant==="k"){
  assert(warmState.p1.y<570&&events.some(e=>e.type==="shikai-jump-drop"&&e.frame===68)&&r.some(w=>w.p1.frame===68&&w.p1.jumpTimes===0));
  assert(events.some(e=>e.type==="shikai-jump-land"&&e.frame===73)&&events.some(e=>e.type==="shikai-jump-idle"&&e.callbackFrame===78));
 }else{
  assert(events.some(e=>e.type==="shikai-down-"+grant+"-request"&&e.frame===(grant==="j"?292:442)&&e.from==="shikai-guard"&&e.grantFrame===929));
  assert.deepEqual(hits.map(h=>[h.sourceFrame,h.hpAfter]),grant==="j"?[[296,985],[300,970],[304,955],[314,885]]:[[462,950]]);
 }
 assert(r.every(w=>w.p1.fighterId==="rukia_shijie"));console.log(JSON.stringify({directGuard:grant,from:warmState.p1.frame,y:warmState.p1.y,hits:hits.map(h=>[h.sourceFrame,h.hpAfter]),land:grant==="k"?[68,73,78]:null}));
}
