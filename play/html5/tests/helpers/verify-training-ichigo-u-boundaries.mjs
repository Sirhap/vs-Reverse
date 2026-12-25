import assert from "node:assert/strict";
export {observeIchigoU} from "./verify-training-ichigo-u.mjs";

export async function verifyTrainingIchigoUReverse({p,cdp,waitFight,born}){
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await waitFight(r=>Math.abs(r.p1.x-r.p2.x)<=43,"Source close pair");
  await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await p.clock.runFor(55);
  // Real K+D crossing, not a replacement actor or arbitrary facing patch.
  await p.keyboard.down("d");await p.keyboard.down("k");
  await waitFight(r=>r.p1.y<555,"Natural jump did not take off");
  await p.keyboard.up("k");
  await waitFight(r=>r.p1.x-r.p2.x>=75&&r.p1.y<570,"Air route never actually crossed opponent");
  await p.keyboard.up("d");
  await waitFight(r=>r.p1.frame===1&&r.p1.y===570&&r.p2.facing===1,"Reverse target did not turn after crossing");
  await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x-r.p2.x>60,"Turn Ichigo left");
  await p.keyboard.up("a");
  const ready=await waitFight(r=>r.p1.frame===1&&r.p1.facing===-1,"No true reversed neutral pose");
  const button=await p.locator('#local-duel-controls [data-key="KeyU"]').boundingBox();assert(button?.height>0);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:15,x:Math.round(button.x+button.width/2),y:Math.round(button.y+button.height/2)}]});
  await waitFight(r=>r.p1.u&&[274,275].includes(r.p1.frame),"No reverse U");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const fire=await waitFight(r=>r.groundUShots?.length&&r.p1.frame===281,"No reverse detached projectile");
  const shot=fire.last.groundUShots[0];
  assert.equal(shot.facing,-1);
  // Bullet.setHitVO mirrors marker then adds the unmirrored outer MC offset.
  assert(Math.abs(shot.x-(ready.last.p1.x-68.7+1-5))<1e-7);
  await waitFight(r=>r.p2.hp===920,"Reverse U did not hit");
  const hit=(await p.evaluate(()=>bvnStockTrainingFightEvidence.rows)).flatMap(r=>r.contacts).find(c=>c.id==="zh1");
  assert.equal(hit.hurtVelocity.x,-3);
  assert.equal(hit.victim.facing,1);
  await waitFight(r=>r.p2.frame===1046,"Mirrored victim fly missing");
  await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000&&r.p1.frame===1,"Reverse hurt did not recover");
  const painted=await p.evaluate(()=>window.__uCells);
  assert(painted.some(row=>row[0]==="bullet"&&row[2]===-1));
  assert(painted.some(row=>row[0]==="victim-fly"&&row[2]===1));
  console.log(JSON.stringify({reverseGroundU:true,birth:shot.x,hitCenter:hit.hitCenter,hurtX:hit.hurtVelocity.x,hp:[hit.hpBefore,hit.hpAfter],recovered:true}));
}

export async function verifyTrainingIchigoULow({p,waitFight}){
  await p.keyboard.down("a");await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r.p1.x<=309,"Approach left side of open ground");
  await p.keyboard.up("a");
  await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1,"Face the approaching target");
  await p.keyboard.up("d");
  await waitFight(r=>r.p2.x-r.p1.x<=43,"Real human approach on open floor");
  await p.keyboard.up("ArrowLeft");await p.clock.runFor(55);
  const start=await waitFight(r=>r.p1.frame===1&&r.p2.frame===1,"Standing starting pair");
  assert(start.last.p1.x>297&&start.last.p1.x<320);
  // Keep the original two-hit subset: release on J2 admission and press
  // again only after its F160 grant clear. A held J now genuinely chains J3.
  for(let i=0;i<10;i++){
    await p.keyboard.down("j");
    await waitFight(r=>r.p1.admitted===127,"J1 cycle");
    await waitFight(r=>r.p1.admitted===144,"J2 cycle");
    await p.keyboard.up("j");
    await waitFight(r=>r.p1.frame===161,"J2 tail");
  }
  await p.keyboard.down("j");
  const low=await waitFight(r=>r.p2.hp===60&&r.p1.frame>=131&&r.p1.frame<=135,"Final actual J1 must reach low HP");
  assert(low?.last.p2.hp===60,"Expected 10 full native J1/J2 chains then J1 to HP60");
  assert(low.last.p1.x<700&&low.last.p2.x<700);
  await p.keyboard.up("j");
  await waitFight(r=>r.p1.frame===135,"Final J1 cancel grant missing");
  await p.keyboard.down("u");
  await waitFight(r=>r.p1.u&&[274,275].includes(r.p1.frame),"Real low-HP U not admitted");
  await p.keyboard.up("u");
  await waitFight(r=>r.p2.hp===0&&r.contacts?.some(c=>c.id==="zh1"),"Mode40 must not suppress zero-HP hit");
  const hit=(await p.evaluate(()=>bvnStockTrainingFightEvidence.rows)).flatMap(r=>r.contacts).find(c=>c.trainingLivingZero);
  assert.deepEqual([hit.kind,hit.hpBefore,hit.hpAfter,hit.hpLost,hit.rawDamage],["hit",60,0,60,80]);
  const fly=await waitFight(r=>r.p2.frame===1046&&r.p2.hp===0,"Zero HP must retain original living fly");
  await waitFight(r=>r.p2.frame===1061&&r.p2.hp===0,"Zero HP must bounce");
  await waitFight(r=>r.p2.frame===1070&&r.p2.hp===0,"Zero HP remains living in down");
  await waitFight(r=>r.p2.frame===1079&&r.p2.hp===0,"Zero HP gets up");
  const restored=await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000&&r.p1.frame===1&&r.tick>fly.last.tick,"Normal training HP recovery after zero");
  assert(restored.combatAdmission===true);
  assert(!(await p.evaluate(()=>bvnStockTrainingFightEvidence.rows)).flatMap(r=>r.contacts).some(c=>c.kind==="ko"));
  console.log(JSON.stringify({lowHpTrainingU:true,health:[60,0,1000],rawDamage:80,livingFly:true,combatAdmission:true}));
}
