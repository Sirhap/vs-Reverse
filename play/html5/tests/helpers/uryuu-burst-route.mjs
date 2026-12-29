import assert from "node:assert/strict";
export async function exerciseUryuuBurst({p,c,wait,read}){
 const ready=w=>w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300;
 // Hold O through a whiff. Native special(inputType,0) detects the existing hold once actionState returns to zero.
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","face away from P1");await p.keyboard.up("ArrowRight");await wait(ready,"reverse original idle");
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===146,"native arrow before O");await p.keyboard.up("Numpad1");await p.keyboard.down("Numpad6");
 const start=await wait(w=>w.rows.some(r=>r.garra?.events?.some(e=>e.type==="garra-summon")),"held O at first admissible standing poll");
 await p.keyboard.up("Numpad6");const first=start.rows.find(r=>r.garra?.events?.some(e=>e.type==="garra-summon"));assert(first.p2.pose==="idle"&&first.p2.fzqi<1&&!first.p2.burst);assert(!start.rows.some(r=>r.contacts.some(h=>h.id==="k1"&&h.attacker==="p2")));
 await p.clock.runFor(9000);await wait(w=>ready(w)&&w.f.p2.fzqi===100,"assist and training resources restored");
 const init=await read(),side=init.f.p2.x>init.f.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(side);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<31,"actual melee near");await p.keyboard.up(side);await wait(ready,"true idle");
 const from=(await read()).f.tick;
 await p.keyboard.down("j");await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"actual 40 incoming damage");await p.keyboard.up("j");
 const cdp=await c.newCDPSession(p),z=await p.locator('[data-key="Numpad6"]').boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:z.x+z.width/2,y:z.y+z.height/2,id:7}]});const cast=await wait(w=>w.f.p2.burst?.hold>30,"true Bleach hurt break");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 assert.equal(cast.f.p2.energy,50);assert.equal(cast.f.p2.energyMax,150);assert.equal(cast.f.p2.qi,200);assert.equal(cast.f.p2.fzqi,100);
 const collected=new Map();for(let i=0;i<65;i++){await p.clock.runFor(170);const w=await read();for(const r of w.rows)if(r.tick>=from)collected.set(r.tick,r);if(i>20&&ready(w)&&!w.f.p2.burst)break;}
 const trace=[...collected.values()],hold=trace.filter(r=>r.p2.burst?.hold>0),hit=trace.flatMap(r=>r.contacts).find(h=>h.energyBurst);
 assert.equal(hold.length,42);assert(hit&&hit.hitType===5&&hit.hpBefore===1000&&hit.hpAfter===950);assert(trace.some(r=>r.p2.burst?.steel===1));assert(!trace.some(r=>r.garra?.events?.some(e=>e.type==="garra-summon")));assert(trace.some(r=>r.uryuuArrow?.effects?.some(e=>e.source===679)));const end=await wait(ready,"true combat and training recovery"),pcm=await p.evaluate(()=>uryuuObserved.sounds);
 for(const n of [21572,31505])assert(pcm.some(a=>a[2]===n));console.log(JSON.stringify({hold:hold.length,first:{energy:cast.f.p2.energy,qi:cast.f.p2.qi},hit,healed:[end.f.p1.hp,end.f.p2.hp],heldAssist:first.p2.fzqi}));
}
