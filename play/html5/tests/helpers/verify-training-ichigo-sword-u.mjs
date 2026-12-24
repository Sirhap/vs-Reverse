import assert from "node:assert/strict";
export {observeIchigoU} from "./verify-training-ichigo-u.mjs";
export {observeJianchang} from "./training-jianchang-journey.mjs";

export async function verifyTrainingIchigoSwordU({p,cdp,waitFight}){
  const floor=554,east=2037,west=10;
  const initial=await waitFight(r=>r.p1.y===floor&&r.p2.y===floor,"Original Sword Tomb ground did not settle");
  assert.equal(initial.mapId,"jianchang");assert.equal(initial.mapMusic,"wind");
  assert.deepEqual([initial.last.p1.x,initial.last.p2.x],[874.1,1137.1]);
  const paint=()=>p.evaluate(()=>window.__jianPaint);
  const born=await paint();assert(born&&born.actorDraws>=2&&born.alpha===1);
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const cast=async()=>{
    const b=await p.locator('#local-duel-controls [data-key="KeyU"]').boundingBox();assert(b?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:15,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});
    const entry=await waitFight(r=>r.p1.u&&[274,275].includes(r.p1.frame),"Sword Tomb actual U missing");
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await waitFight(r=>r.groundUShots?.length>0,"Sword Tomb projectile missing");
    return entry;
  };
  await cast();await waitFight(r=>r.p2.hp===920,"Original 554 ground hit missing");
  await waitFight(r=>r.p2.frame===1051&&r.p2.y===floor,"Wrong ground reaction height");
  await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000,"Ordinary source recovery");
  // Actual keyboard walk to original right clamp; target settles on the
  // physical wall and caster follows to an authentic opposing spacing.
  await p.keyboard.down("d");await p.keyboard.down("ArrowRight");
  await waitFight(r=>r.p2.x>=east&&r.p2.y===floor,"No real eastern wall");
  await p.keyboard.up("ArrowRight");await waitFight(r=>r.p1.x>=1970,"Caster did not approach east wall");
  await p.keyboard.up("d");
  const wall=await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.x===east&&r.p1.facing===1&&r.p2.facing===-1,"No stable opposing target at right wall");
  assert(Math.abs(wall.last.p1.x-east)>45);
  const sidePaint=await paint();assert(sidePaint.actorDraws>=2&&sidePaint.alpha===1);assert.notDeepEqual(sidePaint.camera,born.camera);assert.notEqual(sidePaint.frontX,born.frontX);
  const entry=await cast();await waitFight(r=>r.p2.hp===920,"Wall contact wrongly suppressed");
  const fall=await waitFight(r=>r.p2.frame===1051&&r.p2.y===floor,"Right wall fly failed to land");
  assert.equal(fall.last.p2.x,east+1.5); // clamp preceding the original next 1.5px raw movement
  await waitFight(r=>r.p2.frame===1061&&r.p2.y===floor&&r.p2.x<=east+1.5,"Wall bounce not constrained");
  await waitFight(r=>r.p2.frame===1070&&r.p2.y===floor,"Wall down pose missing");
  await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000&&r.p1.frame===1,"Wall contact recovery missing");
  const trace=(await rows()).filter(r=>r.tick>=entry.last.tick),h=trace.flatMap(r=>r.contacts).find(c=>c.id==="zh1");
  assert.deepEqual([h.victim.x,h.victim.y,h.hpBefore,h.hpAfter,h.hurtVelocity.x],[east,floor,1000,920,3]);
  const impact=trace.find(r=>r.groundUShots?.some(s=>s.phase==="hit"));
  assert(impact);
  const fixed=impact.groundUShots.find(s=>s.phase==="hit").x;
  assert(trace.flatMap(r=>r.groundUShots??[]).filter(s=>s.phase==="hit").every(s=>s.x===fixed));
  // A real natural K jump puts the victim high above the outgoing eastern
  // shot. The projectile must cross the map boundary without contact.
  await p.keyboard.down("Numpad2");await waitFight(r=>r.p2.y<470,"No natural airborne mismatch");
  await p.keyboard.up("Numpad2");
  const miss=await cast();await waitFight(r=>r.groundUShots?.length===0&&r.p1.frame===1,"Airborne mismatch shot did not leave map");
  assert(!(await rows()).filter(r=>r.tick>=miss.last.tick).some(r=>r.contacts.length));
  await waitFight(r=>r.p2.frame===1&&r.p2.y===floor,"Natural jump returned to wrong floor");
  // Travel across the true 2047px map to the other end, leave Naruto to
  // the right, cast west near the boundary and walk to the exact left inset.
  await p.keyboard.down("a");await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r.p1.x<=1200,"Failed west route along signed map");
  await waitFight(r=>r.p2.x<=220,"Naruto did not approach left end");
  await p.keyboard.up("ArrowLeft");
  await waitFight(r=>r.p1.x<=65,"Caster did not reach western edge");
  await p.keyboard.up("a");
  const leftReady=await waitFight(r=>r.p1.frame===1&&r.p1.facing===-1&&r.p2.x>r.p1.x,"No settled west-facing shot away from opponent");
  const leftMiss=await cast();
  const shot=await waitFight(r=>r.groundUShots?.some(s=>s.facing===-1),"No reverse shot near left boundary");
  assert(shot.last.groundUShots[0].x<leftReady.last.p1.x);
  await waitFight(r=>r.groundUShots?.length===0&&r.p1.frame===1,"Left shot did not naturally leave stage");
  assert(!(await rows()).filter(r=>r.tick>=leftMiss.last.tick).some(r=>r.contacts.length));
  await p.keyboard.down("a");await waitFight(r=>r.p1.x<=west&&r.p1.y===floor,"No actual western wall");await p.keyboard.up("a");
  await waitFight(r=>r.p1.x===west&&r.p1.frame===1,"Left wall settle");
  const leftPaint=await paint();assert(leftPaint.actorDraws>=2&&leftPaint.alpha===1);assert.notEqual(leftPaint.frontX,sidePaint.frontX);
  const painted=await p.evaluate(()=>window.__uCells);
  for(const name of ["caster","bullet","victim-fly","impact","floor","low-floor"])assert(painted.some(row=>row[0]===name),"Missing "+name);
  const ids={"22050/1/15868":84,"22050/1/11291":87,"22050/1/10944":1,"11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22};
  const voices=(await p.evaluate(()=>window.__uVoices)).flatMap(v=>ids[v.slice(0,3).join("/")]?[[ids[v.slice(0,3).join("/")],v[3]]]:[]);
  assert.deepEqual(voices,[84,87,1,6,16,22,84,87,1,6,16,22,84,87,84,87].map(id=>[id,"running"]));
  console.log(JSON.stringify({swordU:true,wallHit:h.victim.x,land:[fall.last.p2.x,fall.last.p2.y],hp:[h.hpBefore,h.hpAfter],leftWall:west,
    airborneMismatchMiss:true,leftExit:true,voices}));
}
