import assert from "node:assert/strict";
export async function verifyIchigoZeroAirTraining({p,cdp,wait,read}){
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,
 obs=()=>p.evaluate(()=>({formats:rooftopObserved.formats,ink:rooftopObserved.zeroAirJInk??0}));
 await wait(w=>idle(w)&&w.f.p1.hp===1000&&w.f.p2.hp===1000,"both recovered");
 const a=(await read()).f,dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<35,"original close");await p.keyboard.up(dir);await wait(idle,"real stand");
 const tick=(await read()).f.tick,before=await obs();await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<560&&w.f.p2.y>540,"real initial rise");await p.keyboard.up("Numpad2");
 await p.keyboard.down("Numpad4");await p.clock.runFor(18);await p.keyboard.up("Numpad4");assert(!((await read()).f.p2.active==="zero-ground-projectile"));
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="zero-air-j","actual native air J");await p.keyboard.up("Numpad1");
 await wait(w=>w.hitRows.some(r=>r.tick>=tick&&r.contacts.some(h=>h.id==="tk"&&h.hpAfter===960)),"actual air J hit");await wait(w=>idle(w)&&w.f.p1.hp===1000&&w.f.p2.hp===1000,"both recovered");
 const rows=(await trace()).filter(r=>r.tick>=tick),h=rows.flatMap(r=>r.contacts).find(h=>h.id==="tk");assert([83,84].includes(h.sourceFrame)&&h.hitVO.hity===5&&h.hitVO.hurtType===0);assert(rows.some(r=>r.p2.zeroAirJ?.airHitTimes===0&&r.p2.zeroAirJ?.jumpTimes===0)&&!rows.some(r=>r.p2.active==="zero-ground-projectile"));assert(rows.some(r=>r.p2.frame===68));
 const after=await obs(),heard=after.formats.slice(before.formats.length);assert(after.ink>before.ink&&heard.some(f=>f.join()==="44100,1,5286"));console.log(JSON.stringify({zeroAir:true,hit:h,ink:after.ink-before.ink,heard}));
 const far=(await read()).f,away=far.p2.x>far.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>145&&w.f.p2.facing===(away==="ArrowLeft"?-1:1),"real reverse position");await p.keyboard.up(away);await wait(idle,"distant stand");
 const reverseTick=(await read()).f.tick;await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<490,"native higher jump");await p.keyboard.up("Numpad2");
 const j=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(j);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:j.x+j.width/2,y:j.y+j.height/2}]});
 await wait(w=>w.f.p2.active==="zero-air-j","reverse touch J");await wait(w=>w.f.p2.active==="move"&&w.f.p2.zeroAirSpent&&w.f.p2.zeroAirJump?.phase==="fall","true F90 fall return");
 await p.keyboard.down("Numpad2");await p.clock.runFor(32);await p.keyboard.up("Numpad2");assert((await read()).f.p2.zeroAirJump?.jumpTimes===0);
 await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.frame>=98&&w.f.p2.frame<102,"true landing J grant");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(idle,"ground J recovery");
 const tail=(await trace()).filter(r=>r.tick>=reverseTick);assert(!tail.some(r=>r.contacts.length));assert.equal(tail.filter((r,i)=>r.p2.active==="zero-air-j"&&tail[i-1]?.p2.active!=="zero-air-j").length,1);assert(tail.some(r=>r.p2.frame===63)&&tail.some(r=>r.p2.frame>=68&&r.p2.frame<73&&r.p2.zeroAirJump?.landingAttackGranted));console.log(JSON.stringify({zeroAir:true,reverseTouch:true,fall:63,landThenJ:98}));
}
