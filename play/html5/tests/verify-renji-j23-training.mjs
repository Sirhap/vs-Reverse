import assert from "node:assert/strict";
export async function verifyRenjiJ23Training({p,c,cdp,wait,read}){
 const touch=process.env.BVN_RENJI_CHAIN_TOUCH==="1",trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 await wait(w=>idle(w)&&w.f.p1.hp===1000&&w.f.p2.hp===1000,"same actual participants recovered");
 const current=(await read()).f,direction=current.p2.x>current.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(direction);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=34,"actual close combo gap");await p.keyboard.up(direction);await wait(idle,"close source settles");
 const base=(await read()).f.tick,obs=()=>p.evaluate(()=>({formats:rooftopObserved.formats,ink:rooftopObserved.renjiChainInk??0})),before=await obs();
 const box=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(box?.width);
 async function input(on,viaTouch){if(viaTouch)await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?[{id:7,x:box.x+box.width/2,y:box.y+box.height/2}]:[]});else await p.keyboard[on?"down":"up"]("Numpad1");}
 await input(true,touch);await wait(w=>w.f.p2.frame===173||w.f.p2.frame===174,"real J1→J2→J3 held action");
 await wait(w=>w.f.p2.frame>=185&&w.f.p2.frame<198,"both real third source windows passed");await input(false,touch);
 await wait(w=>idle(w)&&w.f.p1.hp===1000,"original combo hurt and training recovery");
 const close=(await trace()).filter(r=>r.tick>=base),hits=close.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),m=await obs(),heard=m.formats.slice(before.formats.length);
 console.log(JSON.stringify({renjiChain:true,touch,contacts:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType]),ink:m.ink-before.ink,heard,frames:[...new Set(close.map(r=>r.p2.frame))]}));
 assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["k1",1000,980],["k2",980,950],["k3",950,920],["k3",920,890]]);
 assert([177,178].includes(hits[2].sourceFrame)&&[183,184].includes(hits[3].sourceFrame));assert(close.some(r=>r.p1.frame>=778&&r.p1.frame<=784));
 assert(m.ink>before.ink);assert.equal(heard.filter(x=>x.join()==="44100,1,8064").length,2);assert.equal(heard.filter(x=>x.join()==="44100,2,36864").length,1);assert.equal(heard.filter(x=>x.join()==="22050,2,8261").length,2);
 await p.keyboard.down(direction==="ArrowLeft"?"ArrowRight":"ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>190,"real backs away for chain miss");await p.keyboard.up(direction==="ArrowLeft"?"ArrowRight":"ArrowLeft");await wait(idle,"actual reverse far settled");
 const far=(await read()).f.tick;await input(true,!touch);await wait(w=>w.f.p2.frame>=185&&w.f.p2.frame<198,"reverse third animation");await input(false,!touch);await wait(idle,"reverse chain natural return");
 const misses=(await trace()).filter(r=>r.tick>=far);assert(misses.some(r=>r.p2.frame===154)&&misses.some(r=>r.p2.frame===177)&&misses.some(r=>r.p2.frame===183)&&!misses.some(r=>r.contacts.length));
 console.log(JSON.stringify({reverseChain:true,touch:!touch,sourceFrames:[154,177,183],hit:false}));
}
