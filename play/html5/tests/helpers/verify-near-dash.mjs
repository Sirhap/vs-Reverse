import assert from "node:assert/strict";
import {intersectStockBodies,resolveStockBodyPush} from "../../core/stock-body-push.mjs";

// Only input controls may move fighters; browser evidence is read-only.
export async function verifyNearDash(page,waitFight,born){
  assert.deepEqual([born.p1.x,born.p2.x],[374.1,637.1]);
  await page.keyboard.down("d");
  await waitFight(r=>r?.p1.x>=512,"Ichigo did not walk toward Naruto");
  await page.keyboard.up("d");
  const positioned=await waitFight(r=>r?.p1.frame===1&&r.p1.x===515.1&&!r.p1.right,"Ichigo did not stop after walking");
  assert.equal(positioned.last.p2.x,637.1);
  await page.keyboard.down("Numpad3");
  const enter=await waitFight(r=>r?.dash?.events.some(e=>e.type==="dash-enter"),"Naruto did not dash from birth");
  await page.keyboard.up("Numpad3");
  await waitFight(r=>r?.dash?.frame===49,"Naruto never finished the dash");
  const rows=await page.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),enter.last.tick);
  const crossing=rows.filter(r=>r.dash?.bodyPair?.cross&&r.dash.bodyPair.overlap);
  assert(crossing.length&&crossing.every(r=>r.p1.x===515.1&&!r.dash.bodyPair.pushed&&
    r.dash.bodyPair.overlap.width>0&&r.dash.bodyPair.overlap.height>0&&
    r.p1.hp===1000&&r.p2.hp===1000&&r.contacts.length===0),"Crossing must preserve both actual bodies without pushing or dealing damage");
  assert(crossing[0].p2.x>515.1&&crossing.at(-1).p2.x<515.1);
  const row=crossing.find(r=>r.p2.x===527.1);
  assert(row,"Expected close pass at F40");assert.equal(row.p2.frame,40);
  const pair=row.dash.bodyPair;
  const actor=(r,actorSymbol,body)=>({fighterId:r.id,actorSymbol,destroyed:false,isTouchSide:false,
    x:r.x,vecX:r.vecX,heavy:3,speedPlus:.5,isCross:false,body});
  const a=actor(row.p1,642,pair.a),b=actor(row.p2,737,pair.b);
  const opts={renderHit:true,gameSpeedPlus:.5};
  assert(resolveStockBodyPush(a,b,opts),"Identical overlapping solids must push without cross");
  const edge={...pair.b,x:pair.a.x+pair.a.width};
  assert.equal(intersectStockBodies(pair.a,edge),null,"Zero-width edge is not overlap");
  assert.equal(resolveStockBodyPush(a,{...b,body:edge},opts),null);
  console.log(JSON.stringify({scope:"Mode40 near dash",frames:crossing.map(r=>r.p2.frame),
    x:crossing.map(r=>r.p2.x),overlapWidths:crossing.map(r=>r.dash.bodyPair.overlap.width),
    ichigoX:row.p1.x,hp:[row.p1.hp,row.p2.hp],energy:enter.last.p2.energy,
    edgePush:false,solidControlPush:true}));
}
