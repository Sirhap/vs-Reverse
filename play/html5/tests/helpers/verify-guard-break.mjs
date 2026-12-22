import assert from "node:assert/strict";

// Actual held actions spend the defender's meter, rather than writing a convenient stamina value.
export async function verifyGuardBreak(page,waitFight){
  await page.keyboard.down("ArrowDown");
  await waitFight(r=>r?.p2.guarding&&r.p2.frame===1018,"Naruto did not plant his front guard");
  await page.keyboard.down("d");await page.keyboard.down("j");
  // Vary only J timing at the last two hits so the ordinary guard regeneration
  // supplies one, then four 0.8-point callbacks. The next strike meets 8 exactly.
  for(const [before,rest] of [[20,44],[12.8,50]]){
    const paid=await waitFight(r=>r?.contacts?.some(c=>c.kind==="block"&&c.energyBefore===before),"Missing setup block at "+before);
    await page.keyboard.up("j");
    await waitFight(r=>r?.tick===paid.last.tick+rest,"Missed the natural guard cooldown window");
    await page.keyboard.down("j");
  }
  const exact=await waitFight(r=>r?.contacts?.some(c=>c.kind==="block"&&c.energyBefore===8),"Exactly affordable guard failed");
  const paid=exact.last.contacts[0];
  assert.deepEqual([paid.energyAfter,paid.hpBefore-paid.hpAfter,exact.last.p2.frame],[0,2,1018]);
  const failedGuard=await waitFight(r=>r?.contacts?.some(c=>c.kind==="break"),"No break after repeated J1s");
  await page.keyboard.up("j");await page.keyboard.up("d");await page.keyboard.up("ArrowDown");
  const receipt=failedGuard.last.contacts.find(c=>c.kind==="break"),center=failedGuard.last;
  assert.deepEqual([receipt.sourceFrame,receipt.energyBefore,receipt.energyAfter,receipt.hpBefore-receipt.hpAfter],
    [131,0,0,6]);
  assert.deepEqual([center.p2.frame,center.p2.hp,center.p2.energy,center.p2.guarding],[1033,receipt.hpAfter,0,false]);
  assert(center.p2.hp>0);
  const effects=await page.evaluate(()=>window.__bvnTitleAudioProof.filter(e=>e[0]==="start"&&["guard","break"].includes(e[1])));
  assert.equal(effects.filter(e=>e[1]==="guard").length,14);
  assert.deepEqual(effects.slice(-2),[["start","guard","running"],["start","break","running"]]);
  // Jump/attack taps received inside the surviving defender's stun may not launch or replay later.
  await page.keyboard.down("Numpad2");await page.keyboard.down("Numpad1");
  await page.clock.runFor(700);
  const stunned=await waitFight(r=>r?.p2.frame>=1033&&r.p2.frame<=1040&&r.p2.actionState===21,"No surviving hurt timeline");
  assert.equal(stunned.last.p2.y,570);
  await page.keyboard.up("Numpad1");await page.keyboard.up("Numpad2");
  const stood=await waitFight(r=>r?.p2.actionState===0&&r.p2.frame===1,"Defender did not recover to standing");
  assert(stood.last.p2.hp>0&&stood.last.p2.y===570);
  const trace=await page.evaluate(start=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=start),center.tick);
  assert(trace.some(r=>r.p2.frame===1040));
  assert(trace.every(r=>r.p2.y===570&&r.p2.actionState!==10));
  await page.keyboard.down("Numpad1");
  const fresh=await waitFight(r=>r?.p2.actionState===10&&r.p2.admitted!==null,"Fresh P2 attack failed after recovery");
  await page.keyboard.up("Numpad1");
  console.log(JSON.stringify({scope:"Mode40 guard practice",blocks:13,exactlyPaid:paid.energyBefore,breakAt:receipt.energyBefore,
    damage:receipt.hpBefore-receipt.hpAfter,staminaAfter:receipt.energyAfter,guardAudio:14,breakAudio:6,
    hurt:1033,lastHurt:1040,stood:1,freshAttack:fresh.last.p2.frame}));
}
