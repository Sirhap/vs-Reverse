import assert from "node:assert/strict";
export async function verifyNeixuGuard({p,read,wait,fighter}){
 if(fighter==="ichigo_zero"&&(await read()).f.p2.zeroForm!==729){await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300,"old form full qi");await p.keyboard.down("Numpad1");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.active==="zero-wankai"&&w.f.p2.zeroForm===270,"original first transform");await p.keyboard.up("Numpad1");await p.keyboard.up("Numpad2");await wait(w=>w.f.p2.zeroForm===729&&w.f.p2.pose==="idle","real #729 entry");}
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const rows=t=>p.evaluate(n=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=n),t);
 const startAudio=await p.evaluate(()=>rooftopObserved.formats.length);
 async function near(){
  await wait(idle,"recover");let f=(await read()).f;
  if(f.p1.y<565||f.p1.x<100||f.p1.x>900){let k=f.p1.x<450?"KeyD":"KeyA";await p.keyboard.down(k);await wait(w=>w.f.p1.y>=568&&w.f.p1.x>155&&w.f.p1.x<845,"main floor with room");await p.keyboard.up(k);await wait(idle,"recover on main floor");f=(await read()).f;}
  const toward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(toward);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p1.x-w.f.p2.x)<35&&Math.abs(w.f.p1.y-w.f.p2.y)<4,"actual near stand");await p.keyboard.up(toward);await wait(idle,"stand");return toward;
 }
 async function guard(){
  await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.neixuGuard?.active&&w.f.p2.frame===1017,"native type0 guard");
 }
 const towards=await near();await guard();const from=(await read()).f.tick;await p.keyboard.down("KeyJ");
 const w=await wait(w=>w.hitRows.some(r=>r.tick>=from&&r.contacts.some(h=>h.kind==="block"&&h.target==="p2")),"genuine sword block");await p.keyboard.up("KeyJ");const h=w.hitRows.find(r=>r.tick>=from&&r.contacts.some(h=>h.kind==="block")).contacts.find(h=>h.kind==="block");
 assert.equal(h.hpAfter,998);assert.equal(h.energyBefore-h.energyAfter,8);assert.equal(h.effectType,1);assert.equal(h.holdAnimation,5);assert.equal(h.sourceFrame,131);
 await p.keyboard.down("Numpad1");await p.clock.runFor(68);await p.keyboard.up("Numpad1");assert((await rows(from)).every(r=>r.p2.active===fighter+"-guard"));
 await wait(w=>w.f.p2.neixuGuard?.active&&!w.f.p2.neixuGuard.hold&&w.f.p1.pose==="idle","guard hold released");await p.keyboard.up("ArrowDown");await wait(idle,"normal guard recovered");assert((await rows(from)).some(r=>r.p2.frame===1020));
 await near();await guard();const f=(await read()).f,away=f.p2.facing===1?"ArrowLeft":"ArrowRight";await p.keyboard.down(away);await wait(w=>w.f.p2.neixuGuard?.active&&w.f.p2.frame===1017&&w.f.p2.facing===-f.p2.facing,"real rear guard");await p.keyboard.up(away);
 const rearAt=(await read()).f.tick;await p.keyboard.down("KeyJ");const rear=await wait(w=>w.hitRows.some(r=>r.tick>=rearAt&&r.contacts.some(h=>h.target==="p2"&&h.kind==="hit")),"rear not blocked");await p.keyboard.up("KeyJ");await p.keyboard.up("ArrowDown");
 assert.equal(rear.hitRows.find(r=>r.tick>=rearAt&&r.contacts.some(h=>h.target==="p2")).contacts[0].hpAfter,960);await wait(idle,"rear recovered");
 for(const [key,active,frame] of [["Numpad1","neixu-direction-j",250],["Numpad4","neixu-down-u",548],["Numpad5","neixu-bisha",838]]){
  await near();await guard();const at=(await read()).f.tick;await p.keyboard.down(key);await wait(w=>w.f.p2.active===active&&w.f.p2.frame>=frame&&w.f.p2.frame<=frame+2,"guard cancel "+key);await p.keyboard.up(key);await p.keyboard.up("ArrowDown");await wait(idle,"native canceled move returns stand");const rr=await rows(at),i=rr.findIndex(r=>r.p2.active===active);assert(i>0&&rr[i-1].p2.active===fighter+"-guard"&&rr[i-1].p2.frame===1017);console.log(JSON.stringify({guardCancel:key,owner:fighter,transition:[rr[i-1].p2.frame,rr[i].p2.frame]}));
 }
 await near();await guard();const ga=(await read()).f.tick;await p.keyboard.down("Numpad6");await wait(w=>w.f.garra?.events?.some(e=>e.type==="garra-summon")||w.f.p2.fzqi<100,"guard O summons genuine ally");await p.keyboard.up("Numpad6");await p.keyboard.up("ArrowDown");await wait(idle,"ally and guard recovered");assert((await rows(ga)).some(r=>r.garra?.events?.some(e=>e.type==="garra-summon")));
 await near();const hurtAt=(await read()).f.tick;await p.keyboard.down("KeyJ");await wait(w=>w.hitRows.some(r=>r.tick>=hurtAt&&r.contacts.some(h=>h.target==="p2"&&h.kind==="hit"&&h.hpAfter===960)),"real light hurt");await p.keyboard.up("KeyJ");await p.keyboard.down("Numpad6");
 // A 22 ms poll can cross two ticks. Check the first and every following
 // frozen tick in the recorded world after the real input has been released.
 await wait(w=>w.f.p2.burst?.hold>0,"actual hurt O burst");await p.keyboard.up("Numpad6");await wait(w=>w.hitRows.some(r=>r.tick>=hurtAt&&r.contacts.some(h=>h.attacker==="p2"&&h.hitVO.power===50&&h.hpAfter===950)),"real burst's post-idle collision window");await wait(idle,"burst exited");const rr=await rows(hurtAt),burst=rr.find(r=>r.p2.burst?.hold===42),hits=rr.flatMap(r=>r.contacts);
 const held=rr.filter(r=>r.p2.burst?.hold>0);
 assert.equal(held[0].p2.burst.hold,42);
 assert.deepEqual(held.map(r=>r.p2.burst.hold),Array.from({length:42},(_,i)=>42-i));
 assert.equal(burst.p2.qi,200);
 assert.equal(burst.p2.energy,0);
 console.log(JSON.stringify({owner:fighter,holds:held.length,entry:held[0].p2.burst.hold,exit:held.at(-1).p2.burst.hold,qi:burst.p2.qi}));
 assert(hits.some(h=>h.attacker==="p2"&&h.hitVO.power===50&&h.hpAfter===950));assert(!rr.some(r=>r.garra?.events?.some(e=>e.type==="garra-summon")));
 const voices=await p.evaluate(n=>rooftopObserved.formats.slice(n),startAudio);assert(voices.some(f=>f[2]===13750)&&voices.some(f=>f[2]===21572)&&voices.some(f=>f[2]===31505));console.log(JSON.stringify({owner:fighter,block:h,burst:true}));
}
