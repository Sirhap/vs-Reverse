import assert from "node:assert/strict";
export async function verifyRenjiGuardBreak({p,cdp,read,wait,followup=false}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.y===570&&w.f.p2.y===570;
 await wait(idle,"two standing bodies");await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<32,"genuine close front");await p.keyboard.up("ArrowLeft");await wait(idle,"lined up");
 const point=async(k,id)=>{const b=await p.locator('[data-key="'+k+'"]').boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2,id};},levels=[];
 for(let i=0;i<6;i++){const dir=i%2?"ArrowLeft":"ArrowRight";await p.clock.runFor(70);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point(dir,1),await point("Numpad3",2)]});
  const w=await wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame===32,"ground dash "+i);levels.push(w.f.p2.energy);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(idle,"brake and idle "+i);}
 const before=(await read()).f;assert(before.p2.energy<8&&before.p2.facing===-1,JSON.stringify({before:before.p2,levels}));console.log("six ground dashes",JSON.stringify({levels,x:before.p2.x,opponent:before.p1.x}));
 const watch=await p.evaluate(()=>rooftopObserved.formats.length);await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.renjiGuard?.active&&w.f.p2.frame===1020,"active guard with insufficient energy");const start=(await read()).f.tick;
 await p.keyboard.down("KeyJ");const r=await wait(w=>w.hitRows.some(r=>r.tick>=start&&r.contacts.some(h=>h.target==="p2"&&h.kind==="break")),"real authored break on insufficient energy");await p.keyboard.up("KeyJ");await p.keyboard.up("ArrowDown");
 const impact=r.hitRows.find(r=>r.tick>=start&&r.contacts.some(h=>h.kind==="break")),h=impact.contacts.find(h=>h.kind==="break");
 assert.deepEqual([h.hpBefore,h.hpAfter,h.chip,h.extraChip,h.energyAfter,h.hitGap,h.holdAnimation,h.vectorX,impact.p2.frame,impact.p2.actionState],[1000,994,2,4,0,4,42,5,1035,21]);assert(h.energyBefore<8);
 if(followup){
  await p.keyboard.down("KeyD");await wait(w=>w.f.p1.pose==="walk"&&w.f.p2.active==="candidate-hurt"&&w.f.p2.allowBeHit&&w.f.p2.x-w.f.p1.x<35,"walk up after the guard flinch, before its recovery");
  await p.keyboard.up("KeyD");await p.keyboard.down("KeyJ");const next=await wait(w=>w.hitRows.some(r=>r.tick>impact.tick&&r.contacts.some(h=>h.kind==="hit"&&h.attacker==="p1")),"second signed light strike");await p.keyboard.up("KeyJ");
  const row=next.hitRows.find(r=>r.tick>impact.tick&&r.contacts.some(h=>h.kind==="hit"&&h.attacker==="p1")),c=row.contacts[0];
  const prior=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick<t).at(-1),row.tick);
  assert.equal(prior.p2.active,"candidate-hurt");assert(prior.p2.allowBeHit&&prior.p2.hitGap===0);
  assert.deepEqual([c.sourceFrame,c.hpBefore,c.hpAfter,row.p2.frame,row.p2.hitGap,row.p2.allowBeHit],[131,994,954,1035,4,false]);
  await wait(w=>w.f.p2.frame===1039&&w.f.p2.allowBeHit&&w.f.p2.hitGap===0,"new light hit has its own four-frame gap");console.log("real break rehit",JSON.stringify({impact:impact.tick,renewed:row.tick,hp:c.hpAfter}));
 }
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.hp===1000&&w.f.p2.allowBeHit,"hurt and native training recovery");const data=await p.evaluate(n=>rooftopObserved.formats.slice(n).map(a=>a.join()),watch);
 const hist=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),impact.tick),hurt=hist.filter(r=>r.p2.active==="candidate-hurt");
 assert(hurt.some(r=>r.p2.frame===1039&&r.p2.hitGap===0&&r.p2.allowBeHit),"native four animation ticks restore hit permission during break hurt");const recovered=hist.findIndex((r,i)=>i>0&&r.p2.active==="move"&&hist[i-1].p2.active==="candidate-hurt");
 assert(recovered>0&&!hist[recovered].p2.allowBeHit&&hist.slice(recovered+1).some(r=>r.p2.allowBeHit),"one native justHurtResume animation");assert(hist.at(-1).p2.allowBeHit,"standing remains vulnerable after hurt-resume");
 assert(hist.some(r=>r.renjiDirection.effects?.some(e=>e.source===603))&&hist.some(r=>r.renjiDirection.effects?.some(e=>e.source===679)),"both original sword and break effects");
 assert(data.includes("22050,1,13750"));console.log("actual sword break",JSON.stringify({h,pcm:data}));
}
