import assert from "node:assert/strict";
import {intersectStockBodies} from "../../core/stock-body-push.mjs";
import {readStockFirstJFrame} from "../../core/stock-first-j.mjs";

export async function verifyDashBrake(page,waitFight,born,scenario){
  const expectHit=scenario==="hit",restX=expectHit?446.1:383.1;
  assert.deepEqual([born.p1.x,born.p2.x],[374.1,637.1]);
  await page.keyboard.down("d");
  await waitFight(r=>r?.p1.x>=restX-3,"P1 did not approach");
  await page.keyboard.up("d");
  await waitFight(r=>r?.p1.frame===1&&!r.p1.right&&Math.abs(r.p1.x-restX)<1e-7,"P1 did not settle at the chosen spacing");
  await page.keyboard.down("Numpad3");
  const entry=await waitFight(r=>r?.dash?.events.some(e=>e.type==="dash-enter"),"P2 dash was not admitted");
  await page.keyboard.up("Numpad3");
  await waitFight(r=>r?.dash?.frame===39,"Missing F39");
  await page.keyboard.down("j");
  await waitFight(r=>r?.p1.admitted===127,"P1 J was suppressed by P2 dash");
  await page.keyboard.up("j");
  await waitFight(r=>r?.dash?.frame===44,"Missing F44 brake");
  if(expectHit){
    await waitFight(r=>r?.p2.hp===960&&r.dashShadow?.active===false&&r.dashShadow.paintOrder.length===0,"Old shadows did not drain after hurt");
  }else{
    await waitFight(r=>r?.dash?.events.some(e=>e.type==="dash-idle"),"Miss incorrectly interrupted the dash");
  }
  const trace=await page.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),entry.last.tick);
  const before=trace.find(r=>r.dash.frame===43&&r.p1.frame===131),after=trace.find(r=>r.dash.frame===44&&r.p1.frame===132);
  assert(before?.dash.bodyPair?.cross&&!before.dash.bodyPair.pushed&&before.p2.hp===1000&&!before.contacts.length);
  assert(after?.dash.bodyPair&&!after.dash.bodyPair.cross);
  const local=readStockFirstJFrame("ichigo",131).attack;
  assert.equal(before.p1.facing,1);
  const attack={...local,x:before.p1.x+local.x,y:before.p1.y+local.y};
  const protectedOverlap=intersectStockBodies(attack,before.dash.bodyPair.b);
  assert.equal(!!protectedOverlap,expectHit);
  const hit=after.contacts[0];
  assert.equal(after.dash.bodyPair.pushed,expectHit);
  if(expectHit){
    assert.deepEqual([hit?.sourceFrame,hit?.hpBefore,hit?.hpAfter,after.p2.frame],[132,1000,960,1033]);
    assert(hit.hitRect.width>0&&hit.hitRect.height>0);
    assert(after.dash.events.some(e=>e.type==="dash-hurt"&&e.frame===44));
    assert(!after.dashShadow.active&&after.dashShadow.paintOrder.length>0);
    const original=new Set(after.dashShadow.paintOrder.map(s=>s.id));
    for(const row of trace.filter(r=>r.tick>after.tick)){
      assert(!row.dashShadow.active&&row.dashShadow.paintOrder.every(s=>original.has(s.id)));
      assert(!row.dash.events.some(e=>e.type==="dash-idle"));
    }
  }else assert(trace.every(row=>row.p2.hp===1000&&!row.contacts.length));
  const starts=await page.evaluate(()=>window.__bvnTitleAudioProof.filter(a=>a[0]==="start"&&a[2]==="running").map(a=>a[1]));
  assert.equal(starts.filter(k=>k==="dash-air").length,1);
  assert.equal(starts.filter(k=>k==="ichigo-hit").length,expectHit?1:0);
  console.log(JSON.stringify({mode:40,scenario,input:"D, Numpad3, J",F43:{x:[before.p1.x,before.p2.x],
    hp:before.p2.hp,attackOverlap:protectedOverlap?.width??0},F44:{x:[after.p1.x,after.p2.x],hp:after.p2.hp,
    pushed:after.dash.bodyPair.pushed,hitOverlap:hit?.hitRect.width??0,pose:after.p2.frame},
    hitAudio:expectHit,stoppedWithRemaining:expectHit?after.dashShadow.paintOrder.length:0}));
}
