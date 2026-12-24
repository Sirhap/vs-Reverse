import assert from "node:assert/strict";
export {observeIchigoU} from "./verify-training-ichigo-u.mjs";
export {observeKonohaPaint} from "./training-konoha-journey.mjs";

export async function verifyTrainingIchigoKonohaU({p,cdp,waitFight}){
  const bottom=570,roof=458.95000000000005,edge=154.393505859375;
  const initial=await waitFight(r=>r.p1.y===bottom&&r.p2.y===bottom,"Original Konoha spawn did not settle");
  assert.equal(initial.mapId,"muyecun");assert.equal(initial.mapMusic,"village");
  assert.deepEqual([initial.last.p1.x,initial.last.p2.x],[374.1,637.1]);
  const map=()=>p.evaluate(()=>window.konohaFrames.findLast(f=>f.actors>=2));
  const born=await map();assert(born&&born.front===0);
  assert(Math.abs(born.args[0])<.001&&Math.abs(born.args[1]-378.65)<.001&&Math.abs(born.args[2]-1000*65539/65536)<.001&&born.args[3]===222);
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const cast=async()=>{
    const b=await p.locator('#local-duel-controls [data-key="KeyU"]').boundingBox();assert(b?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:15,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});
    const entry=await waitFight(r=>r.p1.u&&[274,275].includes(r.p1.frame),"Konoha actual U missing");
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await waitFight(r=>r.groundUShots?.length>0,"Konoha projectile missing");
    return entry;
  };
  // Main-floor contact through original spawn, with overhead roofs never
  // substituted as actor ground.
  await cast();await waitFight(r=>r.p2.hp===920,"Main-floor U missing");
  await waitFight(r=>r.p2.frame===1051&&r.p2.y===bottom,"Main-floor fly landing missing");
  await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000,"Main-floor HP restoration");
  // West roof is independently authenticated in the original Konoha layout.
  await p.keyboard.down("a");await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r.p1.x<=66,"Ichigo did not reach original west platform");
  await p.keyboard.up("a");
  await waitFight(r=>r.p2.x<=140,"Naruto did not approach west platform");
  await p.keyboard.up("ArrowLeft");
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1,"Initial west ground pair");
  for(const [seat,key] of [["p1","k"],["p2","Numpad2"]]){
    await p.keyboard.down(key);await waitFight(r=>r[seat].y<bottom-8,"Real jump absent "+seat);await p.keyboard.up(key);
    await waitFight(r=>r[seat].y<bottom-50,"Initial jump did not rise "+seat);
    await p.clock.runFor(65);await p.keyboard.down(key);await p.clock.runFor(70);await p.keyboard.up(key);
    await waitFight(r=>Math.abs(r[seat].y-roof)<.001&&r[seat].frame===1,"Original west roof landing failed "+seat);
  }
  await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1&&r.p1.right,"Original west roof turn missing");await p.keyboard.up("d");
  const before=await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.facing===1&&r.p2.facing===-1,"Opposing pair on actual west roof absent");
  assert(before.last.p2.x>120&&before.last.p2.x<edge);
  const roofFrame=await map();assert(roofFrame&&roofFrame.front===0);assert.notDeepEqual(roofFrame.camera,born.camera);
  const entry=await cast();await waitFight(r=>r.p2.hp===920,"Actual west roof U did not hit");
  const crossed=await waitFight(r=>r.p2.frame===1046&&r.p2.x>edge&&r.p2.y>roof&&r.p2.y<bottom,"Original west roof edge not crossed");
  const land=await waitFight(r=>r.p2.frame===1051&&r.p2.y===bottom,"Fly fabricated another roof instead of falling to main floor");
  await waitFight(r=>r.p2.frame===1061&&r.p2.y===bottom,"Real main-floor rebound from roof absent");
  await waitFight(r=>r.p2.frame===1070&&r.p2.y===bottom,"Real down from roof absent");
  const recovered=await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000&&r.p1.frame===1,"Post-roof HP/pose restoration");
  assert.equal(recovered.last.p1.y,roof);assert.equal(recovered.last.p2.y,bottom);
  const contact=(await rows()).filter(r=>r.tick>=entry.last.tick).flatMap(r=>r.contacts).find(c=>c.id==="zh1");
  assert.equal(contact.victim.y,roof);assert.deepEqual([contact.hpBefore,contact.hpAfter],[1000,920]);
  // Horizontal #107 at roof y must never teleport down to the main-floor victim.
  const negative=await cast();await waitFight(r=>r.groundUShots?.length===0&&r.p1.frame===1,"Cross-height shot never left original map");
  assert(!(await rows()).filter(r=>r.tick>=negative.last.tick).some(r=>r.contacts.length));
  const painted=await p.evaluate(()=>window.__uCells);
  for(const name of ["caster","bullet","victim-fly","impact","floor","low-floor"])assert(painted.some(row=>row[0]===name),"Missing original "+name);
  const voiceIDs={"22050/1/15868":84,"22050/1/11291":87,"22050/1/10944":1,"11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22};
  const voices=(await p.evaluate(()=>window.__uVoices)).flatMap(v=>voiceIDs[v.slice(0,3).join("/")]?[[voiceIDs[v.slice(0,3).join("/")],v[3]]]:[]);
  assert.deepEqual(voices,[84,87,1,6,16,22,84,87,1,6,16,22,84,87].map(id=>[id,"running"]));
  console.log(JSON.stringify({konohaU:true,roof:contact.victim.y,crossed:[crossed.last.p2.x,crossed.last.p2.y],
    landed:[land.last.p2.x,land.last.p2.y],recovered:recovered.last.p2.hp,heightMismatchMiss:true,voices}));
}
