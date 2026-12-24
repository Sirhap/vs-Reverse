import assert from "node:assert/strict";
export {observeIchigoU} from "./verify-training-ichigo-u.mjs";
export {observeVillagePaint} from "./training-village-journey.mjs";

export async function verifyTrainingIchigoVillageU({p,cdp,waitFight}){
  const bottom=570,lower=471.05,upper=398.6,upperEdge=726.2147033691406,lowerEdge=764.0811370849609;
  const initial=await waitFight(r=>r.p1.y===bottom&&r.p2.y===bottom,"Original Soul Society ground did not settle");
  assert.equal(initial.mapId,"liuhunjie");assert.equal(initial.mapMusic,"village");
  assert.deepEqual([initial.last.p1.x,initial.last.p2.x],[374.1,637.1]);
  const paint=()=>p.evaluate(()=>window.__villagePaint);
  const born=await paint();assert(born&&born.actorDraws>=2&&born.alpha===1);
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const cast=async()=>{
    const b=await p.locator('#local-duel-controls [data-key="KeyU"]').boundingBox();assert(b?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:15,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});
    const entry=await waitFight(r=>r.p1.u&&[274,275].includes(r.p1.frame),"Soul Society actual U missing");
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await waitFight(r=>r.groundUShots?.length>0,"Soul Society original projectile missing");
    return entry;
  };
  await cast();await waitFight(r=>r.p2.hp===920,"Original main-floor U contact missing");
  await waitFight(r=>r.p2.frame===1051&&r.p2.y===bottom,"Ground contact landed on incorrect level");
  await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000,"Main-floor source restoration");
  // The actual stacked central roofs overlap horizontally but have separate
  // authored y values. Real human walk and two distinct jumps reach each.
  await p.keyboard.down("d");await p.keyboard.down("ArrowRight");
  await waitFight(r=>r.p2.x>=714,"Naruto did not reach eastern edge staging position");
  await p.keyboard.up("ArrowRight");
  await waitFight(r=>r.p1.x>=640,"Ichigo did not reach stacked central roof");
  await p.keyboard.up("d");
  await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r.p2.facing===-1&&r.p2.x<=712,"Naruto did not turn near upper edge");
  await p.keyboard.up("ArrowLeft");
  const ready=await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.facing===1&&r.p2.facing===-1,"Opposing ground pair absent");
  assert(ready.last.p2.x>700&&ready.last.p2.x<upperEdge);
  for(const [seat,key] of [["p1","k"],["p2","Numpad2"]]){
    for(const [from,to] of [[bottom,lower],[lower,upper]]){
      await p.keyboard.down(key);await waitFight(r=>r[seat].y<from-8,"Real jump failed "+seat);await p.keyboard.up(key);
      await waitFight(r=>r[seat].y===to&&r[seat].frame===1,"Original stacked roof "+to+" missing "+seat);
    }
  }
  const before=await waitFight(r=>r.p1.y===upper&&r.p2.y===upper&&r.p1.frame===1&&r.p2.frame===1&&r.p1.facing===1&&r.p2.facing===-1,"Both fighters not on real upper roof");
  const roof=await paint();assert(roof.actorDraws>=2&&roof.alpha===1);assert.notDeepEqual(roof.camera,born.camera);
  const entry=await cast();await waitFight(r=>r.p2.hp===920,"Upper roof U missed the real opposing body");
  const crossed=await waitFight(r=>r.p2.frame===1046&&r.p2.x>upperEdge&&r.p2.y>upper&&r.p2.y<lower,"Fly did not leave original upper edge");
  const landed=await waitFight(r=>r.p2.frame===1051&&r.p2.y===lower,"Fly failed to land on real overlapping lower roof");
  assert(landed.last.p2.x<lowerEdge);
  const bounced=await waitFight(r=>r.p2.frame===1061&&r.p2.y===lower,"Lower roof bounce absent");
  const down=await waitFight(r=>r.p2.frame===1070&&r.p2.y===bottom&&r.p2.x>lowerEdge,"Lower roof edge fall to main floor absent");
  const recovered=await waitFight(r=>r.p2.hp===1000&&r.p2.frame===1&&r.p1.frame===1,"Stacked roof recovery missing");
  assert.deepEqual([recovered.last.p1.y,recovered.last.p2.y],[upper,bottom]);
  const contact=(await rows()).filter(r=>r.tick>=entry.last.tick).flatMap(r=>r.contacts).find(c=>c.id==="zh1");
  assert.deepEqual([contact.victim.y,contact.hpBefore,contact.hpAfter],[upper,1000,920]);
  const miss=await cast();await waitFight(r=>r.p1.frame===1&&r.groundUShots?.length===0,"Cross-level projectile did not naturally leave map");
  assert(!(await rows()).filter(r=>r.tick>=miss.last.tick).some(r=>r.contacts.length));
  const painted=await p.evaluate(()=>window.__uCells);
  for(const name of ["caster","bullet","victim-fly","impact","floor","low-floor"])assert(painted.some(row=>row[0]===name),"Missing "+name);
  const ids={"22050/1/15868":84,"22050/1/11291":87,"22050/1/10944":1,"11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22};
  const voices=(await p.evaluate(()=>window.__uVoices)).flatMap(v=>ids[v.slice(0,3).join("/")]?[[ids[v.slice(0,3).join("/")],v[3]]]:[]);
  assert.deepEqual(voices,[84,87,1,6,16,22,84,87,1,6,16,22,84,87].map(id=>[id,"running"]));
  console.log(JSON.stringify({villageU:true,upper:contact.victim.y,crossed:[crossed.last.p2.x,crossed.last.p2.y],
    landed:[landed.last.p2.x,landed.last.p2.y],bounced:bounced.last.p2.y,down:[down.last.p2.x,down.last.p2.y],
    recovered:recovered.last.p2.hp,heightMismatchMiss:true,voices}));
}
