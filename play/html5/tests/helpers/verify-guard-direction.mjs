import assert from "node:assert/strict";

export async function verifyGuardDirection(page,waitFight,scenario){
  assert(["rear","startup"].includes(scenario));
  // Let the authored fresh-idle instant-block window expire before testing a late guard.
  await page.clock.runFor(300);
  if(scenario==="rear"){
    await page.keyboard.down("ArrowDown");
    await page.keyboard.down("ArrowRight");
    await waitFight(r=>r?.p2.facing===1&&r.p2.frame===1018&&r.p2.guarding,"No planted rear-facing guard");
  }
  await page.keyboard.down("j");
  const windup=await waitFight(r=>r?.p1.frame===127||r?.p1.frame===128,"No real J windup");
  await page.keyboard.up("j");
  if(scenario==="startup"){
    await waitFight(r=>r?.p1.frame===130&&!r.p2.down,"No F130 before guard input");
    await page.keyboard.down("ArrowDown");
  }
  const contact=await waitFight(r=>r?.contacts?.length>0,"No contact against held guard");
  await page.keyboard.up("ArrowDown");
  if(scenario==="rear")await page.keyboard.up("ArrowRight");
  const {p1,p2,contacts}=contact.last,hit=contacts[0];
  assert.deepEqual([hit.reason,hit.kind,hit.sourceFrame,hit.hpBefore,hit.hpAfter],[scenario,"hit",131,1000,960]);
  assert(p2.down&&p1.x<p2.x&&hit.hitRect.width>0&&hit.hitRect.height>0);
  assert.deepEqual([p2.frame,p2.guarding,p2.hp,p2.energy],[1033,false,960,100]);
  console.log(JSON.stringify({mode:40,scenario,input:"keyboard",windup:windup.last.p1.frame,
    active:hit.sourceFrame,hurt:p2.frame,hp:p2.hp,stamina:p2.energy,overlap:hit.hitRect}));
}
