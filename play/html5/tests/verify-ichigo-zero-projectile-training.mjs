import assert from "node:assert/strict";
export async function verifyIchigoZeroProjectileTraining({p,cdp,wait,read}){
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,
 obs=()=>p.evaluate(()=>({formats:rooftopObserved.formats,ink:rooftopObserved.zeroProjectileInk??0,rotated:rooftopObserved.zeroProjectileRotated??0}));
 async function approach(up){await wait(w=>idle(w)&&w.f.p1.hp===1000,"both restore");let a=(await read()).f;if(!up&&Math.abs(a.p2.x-a.p1.x)<130){const away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>155,"actual remote spacing");await p.keyboard.up(away);await wait(idle,"remote stand");a=(await read()).f;}const dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<(up?35:125),"actual close");await p.keyboard.up(dir);await wait(idle,"actual stand");}
 async function cast(up,touch=false){
  if(touch){const k=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox(),u=up?await p.locator('#local-duel-controls [data-key="ArrowUp"]').boundingBox():null;assert(k&&(!up||u));
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[...(u?[{id:7,x:u.x+u.width/2,y:u.y+u.height/2}]:[]),{id:8,x:k.x+k.width/2,y:k.y+k.height/2}]});
  }else{if(up)await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");}
  await wait(w=>w.f.p2.active==="zero-ground-projectile","real skill input");if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad4");if(up)await p.keyboard.up("ArrowUp");}}
 const before=await obs(),receipts=[];
 for(const up of [false,true]){
  await approach(up);const tick=(await read()).f.tick;await cast(up);const expected=up?129:108;
  await wait(w=>w.hitRows.some(r=>r.tick>=tick&&r.contacts.some(h=>h.detachedSymbol===expected&&h.hpAfter===920)),"actual detached hit "+expected);
  await wait(w=>idle(w)&&w.f.p1.hp===1000&&!w.f.p2.zeroShots?.length,"original retirement and recovery "+expected);
  const rows=(await trace()).filter(r=>r.tick>=tick),hits=rows.flatMap(r=>r.contacts).filter(h=>h.detachedSymbol===expected),h=hits[0];
  assert.equal(hits.length,1);assert.equal(h.sourceQi.gain,8);assert.equal(h.hitVO.hurtType,1);assert(rows.some(r=>r.p1.actionState===22));assert(rows.some(r=>r.p2.zeroShots?.some(s=>(up?s.phase==="hit":s.phase==="flight")&&s.symbol===expected)));receipts.push({symbol:expected,h,frames:rows.filter(r=>r.p1.actionState===22).map(r=>r.p1.frame)});
 }
 const after=await obs(),heard=after.formats.slice(before.formats.length);assert(after.ink>before.ink&&after.rotated>before.rotated);
 for(const n of [17050,11291])assert(heard.some(f=>f.join()===`22050,1,${n}`));console.log(JSON.stringify({projectiles:receipts,ink:after.ink-before.ink,rotated:after.rotated-before.rotated,heard}));
 const far=(await read()).f,away=far.p2.x>far.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>145&&w.f.p2.facing===(away==="ArrowLeft"?-1:1),"real reverse away");await p.keyboard.up(away);await wait(idle,"reverse stand");
 const tick=(await read()).f.tick;for(const up of [false,true]){await cast(up,true);await wait(w=>idle(w)&&!w.f.p2.zeroShots?.length,"reverse detached child removed");}
 const reverse=(await trace()).filter(r=>r.tick>=tick);assert(!reverse.some(r=>r.contacts.length));console.log(JSON.stringify({projectileReverse:true,frames:reverse.filter(r=>r.p2.zeroShots?.length).length}));
}
