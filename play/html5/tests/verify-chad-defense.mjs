import assert from "node:assert/strict";
// Mode40 no-parameter, after the existing reverse down-U boundary.
export async function verifyChadDefense({p,read,wait,trace}){
 const observed=()=>p.evaluate(()=>({...window.chadObserved,sounds:[...window.chadObserved.sounds]}));
 const now=()=>read().then(w=>w.f.tick),since=async t=>(await trace()).filter(r=>r.tick>t);
 let w=await read();assert(w.f.p2.x>w.f.p1.x);await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.x-w.f.p1.x<44,"front guard range");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.frame===1,"walk ends");
 const base=await observed(),start=await now();await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===838,"original Chad guard");
 await p.keyboard.down("KeyJ");await wait(w=>w.f.p2.hp===998,"P1 source J guarded");await p.keyboard.up("KeyJ");await p.clock.runFor(550);
 let rows=await since(start);const hits=rows.flatMap(r=>r.contacts).filter(h=>h.target==="p2"),proof=await observed();assert.deepEqual(hits.map(h=>[h.kind,h.sourceFrame,h.hitType,h.effectType,h.hpAfter,h.energyBefore,h.energyAfter]),[["block",131,1,2,998,100,92]]);
 assert(rows.some(r=>r.chadType5.effects.some(e=>e.source===571)));assert(proof.chadDefender>(base.chadDefender??0)&&proof.chadGuardSpark>(base.chadGuardSpark??0));assert(proof.sounds.slice(base.sounds.length).includes(13824)&&!proof.sounds.slice(base.sounds.length).includes(7423));
 const counter=await now();await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="chad-down-j","sk1 from original defense");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.frame===1&&w.f.p1.pose==="idle","down-J finishes");
 rows=await since(counter);assert(rows.some(r=>r.p2.frame===245)&&rows.some(r=>r.p2.frame===271));assert(rows.flatMap(r=>r.contacts).some(h=>h.id==="kj1"&&h.kind==="hit"));
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===838,"original later guard");const leap=await now();await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="chad-down-u","zhao2 from defense");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.frame===1,"real leap ends");
 rows=await since(leap);assert(rows.some(r=>r.p2.frame===369)&&rows.some(r=>r.p2.frame===372));console.log(JSON.stringify({chadGuard:838,front:hits[0],originalArt:proof.chadDefender,originalSpark:proof.chadGuardSpark,grants:["S+J","S+U"]}));
}
