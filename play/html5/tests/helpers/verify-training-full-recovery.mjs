import assert from "node:assert/strict";
import {observeIchigoAirJ,verifyTrainingIchigoAirJ} from "./verify-training-ichigo-air-j.mjs";
import {observeIchigoBisha} from "./training-ichigo-ground-bisha.mjs";

// Continue the same official Mode40 bout after a real ground J and HP refill.
// The original training controller has no manual refill key/menu: resource
// reset is the observable 60/120-world callback behavior, not a direct write.
export async function verifyTrainingFullRecovery({p,cdp,waitFight,born}){
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&!r.groundBisha?.shots.length,"source stand");
  const hudSeat=async seat=>p.evaluate(s=>bvnStockTrainingFightEvidence.hud?.seats.find(x=>x.seat===s),seat);
  await p.evaluate(observeIchigoAirJ);
  await verifyTrainingIchigoAirJ({p,cdp,waitFight,born});
  const afterAir=(await idle()).last;
  assert.equal(afterAir.p2.hp,1000);
  const airRows=await rows();
  const air=airRows.findLast(r=>r.contacts.some(c=>c.id==="tk"));
  const aEnd=airRows.find(r=>r.tick>air?.tick&&r.restore?.patches?.some(v=>v.seat==="p2"&&v.key==="hp"&&v.after===1000));
  assert(air&&aEnd);
  const hurtEnd=airRows.findLast(r=>r.tick>=air.tick&&r.tick<aEnd.tick&&[21,22].includes(r.p2.actionState));
  assert(hurtEnd);
  assert.equal(aEnd.restore.world-hurtEnd.restore.world,60);
  await waitFight((r,b)=>b.hud?.seats.find(x=>x.seat==="p2")?.hp===1000,"real HUD restores after aerial contact");

  // Reverse away, use I on the ground and ensure a whiff consumes Qi but
  // never damages; observe the actual original cinematic and PCM tail.
  await p.evaluate(observeIchigoBisha);
  await p.keyboard.down("a");
  await waitFight(r=>r.p1.facing===-1&&r.p2.x-r.p1.x>125,"retreat for original empty I");
  await p.keyboard.up("a");
  const before=(await idle()).last;
  assert.equal(before.p1.qi,300);
  const btn=await p.locator('#local-duel-controls [data-key="KeyI"]').boundingBox();assert(btn);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:70,x:Math.round(btn.x+btn.width/2),y:Math.round(btn.y+btn.height/2)}]});
  const spent=(await waitFight(r=>r.p1.admitted===486,"trusted touch original I")).last;
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  assert.equal(spent.p1.qi,200);
  await waitFight((r,b)=>b.hud?.seats.find(x=>x.seat==="p1")?.qi===200,"visible HUD qi deficit");
  const meter=await hudSeat("p1");assert.equal(meter.qi,200);
  const full=(await waitFight(r=>r.p1.qi===300&&r.restore?.patches.some(v=>v.seat==="p1"&&v.key==="qi"),"original qi refill")).last;
  const recent=(await rows()).filter(r=>r.tick>=spent.tick&&r.tick<=full.tick);
  const start=recent.find(r=>r.worldRan&&r.p1.qi<300);
  assert(start);
  assert.equal(full.restore.world-start.restore.world,120);
  assert(!recent.some(r=>r.contacts.length));
  const freeze=recent.filter(r=>r.groundBisha?.casterOnly);
  assert(freeze.length>=50&&new Set(freeze.map(r=>r.restore.world)).size===1);
  const media=await p.evaluate(()=>__ichigoBishaObserved);
  assert(media.shapes.length>70);for(const cue of [8,320,84,87,329,341])assert(media.audio.includes(cue));
  await idle();
  await waitFight((r,b)=>b.hud?.seats.find(x=>x.seat==="p1")?.qi===300,"real HUD qi refill");
  // A second real neutral I after replenishment must be usable, and hit
  // rather than merely animate. Existing signed projectile sequence 519/530/551.
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r.p2.x-r.p1.x<105&&r.p1.facing===1&&r.p2.facing===-1,"source attack facing approach");
  await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
  await p.keyboard.down("i");
  const second=(await waitFight(r=>r.p1.admitted===486,"second authorized I after true refill")).last;
  await p.keyboard.up("i");
  assert.equal(second.p1.qi,200);
  await waitFight(r=>r.p1.frame>=593&&r.p1.frame<=599,"positive I terminal original frames");
  const hits=(await rows()).filter(r=>r.tick>=second.tick).flatMap(r=>r.contacts);
  assert.deepEqual(hits.map(c=>[c.issuedAt,c.hpAfter]),[[519,920],[530,840],[551,600]]);
  await idle();
  await waitFight((r,b)=>r.p1.qi===300&&b.hud?.seats.find(x=>x.seat==="p2")?.hp===1000,"both actual HUD gauges after positive I");
  // A real aid key spends the original FZ gauge and only the callback
  // refill reinstates it; repeated early requests cannot refill or resummon.
  const ready=(await idle()).last;
  await p.keyboard.down("o");
  const assist=(await waitFight(r=>r.tick>ready.tick&&r.kon.events.some(e=>e.type==="kon-summon"),"original Kon summon")).last;
  await p.keyboard.up("o");
  assert(assist.p1.fzqi<1);
  await p.keyboard.down("o");await waitFight(r=>r.kon.frame>=7,"low resource held through source callbacks");await p.keyboard.up("o");
  const regain=(await waitFight(r=>r.restore?.patches?.some(v=>v.seat==="p1"&&v.key==="fzqi"&&v.after===100),"actual aid refill")).last;
  const aidRows=(await rows()).filter(r=>r.tick>=assist.tick&&r.tick<=regain.tick);
  const aidStart=aidRows.find(r=>r.worldRan&&r.p1.fzqi<100);assert(aidStart);
  assert.equal(regain.restore.world-aidStart.restore.world,120);
  assert.equal(aidRows.flatMap(r=>r.kon.events.filter(e=>e.type==="kon-summon")).length,1);
  assert(aidRows.every(r=>r.p2.fzqi===100));
  await waitFight(r=>!r.kon.visible&&r.p1.frame===1&&r.p2.frame===1&&r.p1.hp===1000&&r.p2.hp===1000&&r.p1.qi===300&&r.p1.fzqi===100,"same-bout fresh gauges and inactive actors");
  console.log(JSON.stringify({sameMode40:true,airHPDelay:aEnd.restore.world-hurtEnd.restore.world,qiDelay:full.restore.world-start.restore.world,freezeCallbacks:freeze.length,assistDelay:regain.restore.world-aidStart.restore.world,hudQiDepleted:meter.qi,xHits:hits.map(c=>[c.issuedAt,c.hpAfter]),fullQi:(await hudSeat("p1")).qi,originalBishaDraws:media.shapes.length,originalBishaAudio:media.audio}));
}
