import assert from "node:assert/strict";
export async function verifyIchigoZeroJ23Training({p,cdp,wait,read}){
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 await wait(w=>idle(w)&&w.f.p1.hp===1000&&w.f.p2.hp===1000,"both original participants recover");
 const now=(await read()).f,dir=now.p2.x>now.p1.x?"ArrowLeft":"ArrowRight",away=dir==="ArrowLeft"?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<34,"true Zero form approach");await p.keyboard.up(dir);await wait(idle,"close original stand");
 const obs=()=>p.evaluate(()=>({formats:rooftopObserved.formats,ink:rooftopObserved.zeroChainInk??0,fx:rooftopObserved.j4Fx??0})),before=await obs(),begin=(await read()).f.tick;
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=135&&w.f.p2.frame<155,"actual held first→second→third");await p.keyboard.up("Numpad1");
 await wait(w=>idle(w)&&w.f.p1.hp===1000,"actual hurt recovery and training restore");
 const rows=(await trace()).filter(r=>r.tick>=begin),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
 const m=await obs(),heard=m.formats.slice(before.formats.length);
 console.log(JSON.stringify({zeroChain:true,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity]),draw:m.ink-before.ink,fx:m.fx-before.fx,heard,frames:[...new Set(rows.map(r=>r.p2.frame))]}));
 assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter,h.hitType]),[["k1",1000,960,1],["k2",960,920,1],["k3",920,860,6]]);
 assert(hits[2].sourceFrame>=141&&hits[2].sourceFrame<=143&&hits[2].hitVO.hurtType===0);assert(rows.some(r=>r.p1.frame>=778&&r.p1.frame<=784)&&!rows.some(r=>r.p1.actionState===22));assert(m.ink>before.ink&&m.fx>before.fx);
 assert.equal(heard.filter(x=>x.join()==="44100,1,8064").length,2);for(const f of [[22050,1,8257],[22050,2,8261],[22050,1,9024]])assert(heard.some(x=>x.join()===f.join()),"Missing original "+f);
 await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>190,"true reverse far");await p.keyboard.up(away);await wait(idle,"far stand");
 const far=(await read()).f.tick,box=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(box);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:17,x:box.x+box.width/2,y:box.y+box.height/2}]});
 await wait(w=>w.f.p2.frame>=141&&w.f.p2.frame<=150,"true reverse touch third");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(idle,"actual reverse restore");
 const tail=(await trace()).filter(r=>r.tick>=far);assert(tail.some(r=>r.p2.frame===119)&&tail.some(r=>r.p2.frame===141)&&!tail.some(r=>r.contacts.length));
 console.log(JSON.stringify({zeroChain:true,reverseTouch:true,empty:true}));
}
