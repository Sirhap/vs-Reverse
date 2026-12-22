import assert from "node:assert/strict";
export async function verifyRukiaULinks({p,until,down,up,approach}){
  const trace=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.map(r=>({
    world:r.world,mode:r.p1Mode,frame:r.p1.frame,events:r.events,hit:r.groundUContact?.rawDamage??null,groundContact:r.groundUContact})));
  const audio=()=>p.evaluate(()=>window.__neutralUVoices);
  const idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
  const on=async(mode,frame)=>until(w=>w.g.r.p1Mode===mode&&w.g.r.p1.frame>=frame,mode+":"+frame,{step:8});
  // The user releases J, holds U before the J1 grant, and gets a real U against a living target.
  const start=(await trace()).at(-1).world;
  await down("j");await on("j1",149);await up("j");await down("u");
  await on("ground-u",337);await up("u");await until(idle,"J1→U recovered");
  let run=(await trace()).filter(r=>r.world>start);
  const uses=rs=>rs.flatMap(r=>r.events).filter(e=>e.type==="ground-u-request");
  assert.deepEqual(uses(run).map(e=>e.grantFrame),[157]);
  assert(!run.some(r=>r.mode==="j2"));assert.deepEqual(run.filter(r=>r.hit!==null).map(r=>r.hit),[100]);
  assert.deepEqual((await audio()).slice(-6),[77,82,1,6,16,22]);
  await until(w=>idle(w)&&w.g.r.p2.hp===1000,"Training target healed");
  // Stock floor dispatch checks J first. Holding BOTH must carry J1→J2→J3,
  // then take J3's real F223 skill window, not cast U early or swallow it.
  const second=(await trace()).at(-1).world;
  await p.keyboard.down("j");await on("j1",149);await p.keyboard.down("u");
  await on("j2",178);await on("j3",204);await on("ground-u",337);
  await p.keyboard.up("j");await p.keyboard.up("u");await until(idle,"J3→U recovered");
  run=(await trace()).filter(r=>r.world>second);
  assert.deepEqual(uses(run).map(e=>e.grantFrame),[223]);
  assert.deepEqual([...new Set(run.map(r=>r.mode).filter(m=>m!=="walk"))],["j1","j2","j3","ground-u"]);
  await until(w=>idle(w)&&w.g.r.p2.hp===1000,"Training target ready");
  // J2 F184 grants J3 and up-J, not neutral U. Release U before idle.
  const third=(await trace()).at(-1).world;
  await down("j");await on("j2",178);await up("j");await down("u");
  await on("j2",195);await up("u");await until(idle,"J2 with U only did not return");
  run=(await trace()).filter(r=>r.world>third);
  assert.deepEqual(uses(run),[]);assert(!run.some(r=>r.mode==="j3"));
  // A close J3 cancel must see Naruto's real warm #737 hurt body, not a newly
  // invented standing target. Keeping U held through the J3 stop must still work.
  await until(w=>idle(w)&&w.g.r.p2.hp===1000,"Warm-hurt scenario starts healed");
  await approach();const near=(await trace()).at(-1).world;
  await down("j");await on("j3",204);await up("j");await down("u");
  await on("ground-u",337);await up("u");await until(idle,"Warm J3/U returned");
  run=(await trace()).filter(r=>r.world>near);
  const hit=run.find(r=>r.groundContact)?.groundContact;
  assert(hit,"U must hit the opponent without silently respawning them on the floor");
  assert.deepEqual([hit.victimFrame,hit.hpBefore,hit.hpAfter],[1040,860,760]);
  assert.deepEqual(uses(run).map(e=>e.grantFrame),[223]);
  console.log(JSON.stringify({j1ToU:157,j3ToU:223,jWinsEarlierGrants:true,j2NeutralU:false,warmVictim:hit.victimFrame,hpAfter:hit.hpAfter}));
}
