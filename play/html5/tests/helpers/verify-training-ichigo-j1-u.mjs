import assert from "node:assert/strict";
export {observeIchigoU} from "./verify-training-ichigo-u.mjs";

export async function verifyTrainingIchigoJ1U({p,cdp,waitFight}){
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const since=async tick=>(await rows()).filter(r=>r.tick>=tick);
  const idle=()=>waitFight(r=>r.p1.frame===1&&!r.p1.j&&!r.p1.u,"Action did not return to original stand");
  const j1=()=>waitFight(r=>r.p1.admitted===127,"No real keyboard J1");
  // A released U tap cannot queue a continuation. A later W+U never
  // borrows neutral zhao1 or J2 merely because the source window is open.
  await p.keyboard.down("j");const early=await j1();await p.keyboard.up("j");
  await p.keyboard.down("u");await waitFight(r=>r.p1.u&&r.p1.frame===130,"Early U tap before F135");
  await p.keyboard.up("u");await waitFight(r=>r.p1.frame===134,"No ordinary J1 windup before grant");
  await p.keyboard.down("w");await p.keyboard.down("u");
  await waitFight(r=>r.p1.frame===138,"Directional U wrongly consumed F135 grant");
  await p.keyboard.up("u");await p.keyboard.up("w");await idle();
  const first=await since(early.last.tick);
  assert(first.every(r=>!r.groundUShots?.length&&r.p1.admitted!==144&&r.p1.frame<274));
  // Source renderFloorAction order checks attack before zhao1. Both held
  // at F135 means true J2, not an extra/delayed projectile.
  await p.keyboard.down("j");const both=await j1();await p.keyboard.down("u");
  await waitFight(r=>r.p1.frame===135&&r.p1.u&&r.p1.j,"J2/U simultaneous held grant");
  await waitFight(r=>r.p1.admitted===144&&r.p1.j&&r.p1.u,"J did not retain source priority over U");
  await p.keyboard.up("j");await p.keyboard.up("u");await idle();
  assert((await since(both.last.tick)).every(r=>!r.groundUShots?.length&&r.p1.frame<274));
  // Genuine approach, first J hits, then touch U in the live F135 grant.
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await waitFight(r=>Math.abs(r.p2.x-r.p1.x)<=43&&r.p1.facing===1,"No source body approach");
  await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await p.clock.runFor(55);
  await p.keyboard.down("j");const close=await j1();await p.keyboard.up("j");
  await waitFight(r=>r.p2.hp===960,"First J did not connect");
  const grant=await waitFight(r=>r.p1.frame===135,"The source grant frame never appeared");
  const control=await p.locator('#local-duel-controls [data-key="KeyU"]').boundingBox();
  assert(control?.height>0);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:13,x:Math.round(control.x+control.width/2),y:Math.round(control.y+control.height/2)}]});
  const entered=await waitFight(r=>r.p1.u&&[274,275].includes(r.p1.frame),"F135 did not dispatch to original ground U");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  assert(entered.last.tick>grant.last.tick);
  await waitFight(r=>r.p2.hp===880,"J1→U must land another 80 on warm actual body");
  await waitFight(r=>r.p2.frame===1046,"Expected source fly state");
  await waitFight(r=>r.p2.frame===1070,"Expected source down state");
  await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000&&r.p1.frame===1,"Both fighters must recover");
  const trace=await since(close.last.tick),contacts=trace.flatMap(r=>r.contacts);
  assert.deepEqual(contacts.map(c=>[c.id,c.hpBefore,c.hpAfter]),[["k1",1000,960],["zh1",960,880]]);
  assert.equal(contacts[1].victim.frame,1040);
  assert(!trace.some(r=>r.p1.admitted===144));
  const painted=await p.evaluate(()=>window.__uCells);
  for(const name of ["caster","bullet","victim","victim-fly","impact","floor","low-floor"])
    assert(painted.some(row=>row[0]===name),"Missing original canvas "+name);
  const signatures={"44100/1/8064":73,"22050/1/7423":27,"22050/1/15868":84,"22050/1/11291":87,
    "22050/1/10944":1,"11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22};
  const voices=(await p.evaluate(()=>window.__uVoices)).flatMap(v=>signatures[v.slice(0,3).join("/")]?[[signatures[v.slice(0,3).join("/")],v[3]]]:[]);
  assert.deepEqual(voices,[73,73,73,73,27,84,87,1,6,16,22].map(id=>[id,"running"]));
  console.log(JSON.stringify({ichigoJ1U:true,entry:[grant.last.p1.frame,entered.last.p1.frame],contacts:contacts.map(c=>[c.id,c.hpBefore,c.hpAfter]),warming:contacts[1].victim.frame,earlyTapRejected:true,directionRejected:true,jPriority:true,voices}));
}
