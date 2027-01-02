import assert from "node:assert/strict";
export async function verifyKenshinGroundChain({p,cdp,read,wait}){
 const seen=()=>p.evaluate(()=>({sounds:rooftopObserved.sounds.length,paint:rooftopObserved.kenshinChainPaint??0,shine:rooftopObserved.kenshinChainShine?.length??0}));
 async function perform(expectHit){
 const first=(await wait(w=>w.f.p2.pose==="idle","neutral before J chain",5)).f;
 const mark=await seen();
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===164,"signed J1 grants J2",5);
 const before=(await read()).f;await wait(w=>w.f.p2.frame===174,"native J2",4);
 console.log("ground chain first transition",JSON.stringify({before:before.p2.frame,after:174,world:before.world,j:before.p2.j}));
 await p.keyboard.up("Numpad1");
 await wait(w=>w.f.p2.frame===180,"signed J2 grant",5);
 const b=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(b?.width);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:47}]});
 const j3=await wait(w=>w.f.p2.frame===194,"trusted J3 grant",4);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 assert(j3.f.p2.j);
 const final=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"original J3 return",5)).f;
 const rows=await p.evaluate(([t,u])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t&&r.tick<=u),[first.tick+1,final.tick]);
 const contacts=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
 const media=await p.evaluate(m=>({sounds:rooftopObserved.sounds.slice(m.sounds),paint:(rooftopObserved.kenshinChainPaint??0)-m.paint,shine:rooftopObserved.kenshinChainShine?.slice(m.shine)??[]}),mark);
 console.log("ground chain media",JSON.stringify({expectHit,targetY:Math.min(...rows.map(r=>r.p1.y)),first:[first.p2.x,first.p2.facing],final:[final.p2.x,final.p2.facing],resources:[first.p2.qi,final.p2.qi,first.p2.energy,final.p2.energy],contacts,media,frames:[...new Set(rows.map(r=>r.p2.frame))]}));
 assert(media.paint>0&&media.sounds.includes(5111)&&media.sounds.includes(4130));assert(media.shine.some(a=>Math.abs(a-.16)<1e-8));
 assert.equal(final.p2.energy,first.p2.energy,"ordinary J chain must not consume energy");
 if(expectHit){
  assert.deepEqual(contacts.map(h=>[h.id,h.sourceFrame,h.hpBefore-h.hpAfter]),[["k1",158,20],["k2",176,30],["k3",197,60]]);
  assert(media.sounds.includes(9024),"original Type6 sound");
  assert(rows.some(r=>r.p1.y<560&&r.p1.pose==="hurt"),"actual impact launches target, not only reported velocity");
  assert.equal(contacts[2].hurtVelocity.x,8*first.p2.facing);assert.equal(contacts[2].hurtVelocity.y,-14);
 }else{assert.deepEqual(contacts,[]);assert(!media.sounds.includes(9024),"miss must not create impact");}

 assert(rows.some(r=>r.p2.frame===186)===false);assert(rows.some(r=>r.p2.frame===211&&r.p2.actionState===40));
 assert(rows.every(r=>![174,194].includes(r.p2.frame)||r.p2.active==="candidate-j"));
 return {first,final};
 }
 // Native controls physically move away from the contact and reverse the
 // actor. A full chain can still legally be performed on empty space.
 const hit=await perform(true);
 await wait(w=>w.f.p1.pose==="idle","victim returns",5);
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x>w.f.p1.x+125,"real opposite-facing spacing",5);await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.p2.pose==="idle","neutral after walking",5);
 const miss=await perform(false);assert.equal(miss.first.p2.facing,-hit.first.p2.facing);
 // After a miss, pressing after the first grant has closed must not follow.
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===160,"late window setup",5);await p.keyboard.up("Numpad1");
 await wait(w=>w.f.p2.frame===168,"closed J1",5);
 const late=(await read()).f;await p.keyboard.down("Numpad1");await p.clock.runFor(40);await p.keyboard.up("Numpad1");
 const after=(await read()).f;assert(after.p2.frame>=168&&after.p2.frame<=170);
 console.log("late J1 rejected",late.p2.frame,after.p2.frame);
 await wait(w=>w.f.p2.pose==="idle","late chain returns",5);
 // Cross over without mutating positions; the opposite-facing hit must
 // really come from the other side, not a mirrored test picture.
 await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p2.frame===53,"cross-over jump",5);await p.keyboard.up("Numpad2");
 await wait(w=>w.f.p2.x<w.f.p1.x-25,"actually cross above opponent",5);await p.keyboard.up("ArrowLeft");
 await wait(w=>w.f.p2.pose==="idle","opposite side land",5);
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x>=w.f.p1.x-20,"close opposite side",5);await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.p2.pose==="idle","right-facing idle",5);
 const mirrored=await perform(true);assert.equal(mirrored.first.p2.facing,1);
 await wait(w=>w.f.p1.pose==="idle","mirrored victim lands and regains idle",5);

}
