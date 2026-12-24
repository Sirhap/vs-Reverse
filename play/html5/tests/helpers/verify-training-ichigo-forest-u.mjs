import assert from "node:assert/strict";
export {observeIchigoU} from "./verify-training-ichigo-u.mjs";

export async function verifyTrainingIchigoForestU({p,cdp,waitFight}){
  const top=315.05,lower=440.1,bottom=556,edge=1415.1143035888672;
  const began=await waitFight(r=>r.p1.y===top&&r.p2.y===top,"Original Forest spawn platform did not settle");
  assert.deepEqual([began.last.p1.x,began.last.p2.x],[528.1,791.1]);
  assert.equal(began.mapId,"senlin");
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const cast=async()=>{
    const b=await p.locator('#local-duel-controls [data-key="KeyU"]').boundingBox();assert(b?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:15,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});
    const entry=await waitFight(r=>r.p1.u&&[274,275].includes(r.p1.frame),"Forest actual U missing");
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await waitFight(r=>r.groundUShots?.length>0,"Forest projectile missing");
    return entry;
  };
  await cast();await waitFight(r=>r.p2.hp===920,"Same upper platform U did not hit");
  await waitFight(r=>r.p2.frame===1046&&r.p2.y===top,"Fly on actual upper forest platform");
  await waitFight(r=>r.p2.frame===1051&&r.p2.y===top,"Fly landed at wrong upper forest height");
  await waitFight(r=>r.p2.frame===1061&&r.p2.y===top,"Incorrect upper bounce position");
  await waitFight(r=>r.p2.frame===1070&&r.p2.y===top,"Incorrect upper down pose");
  await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000&&r.p2.y===top,"Upper platform HP recovery");
  // Both players move on the same platform, then Naruto waits just inside
  // the strict edge and Ichigo approaches from left.
  await p.keyboard.down("d");await p.keyboard.down("ArrowRight");
  await waitFight(r=>r.p2.x>=1390&&r.p2.y===top,"No original eastern edge approach");
  await p.keyboard.up("ArrowRight");
  await waitFight(r=>r.p1.x>=1250&&r.p1.y===top,"Caster did not follow platform route");
  await p.keyboard.up("d");
  await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r.p2.facing===-1&&r.p2.x<=1388&&r.p2.y===top,"Prepare near-edge opposing target");
  await p.keyboard.up("ArrowLeft");
  const before=await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.facing===1&&r.p2.facing===-1,"Grounded near-edge actors");
  assert(before.last.p2.x>1370&&before.last.p2.x<edge);
  const entry=await cast();
  await waitFight(r=>r.p2.hp===920,"Near-edge forest U did not hit");
  const crossed=await waitFight(r=>r.p2.frame===1046&&r.p2.x>edge&&r.p2.y>top&&r.p2.y<lower,"Fly did not leave actual upper edge");
  const landed=await waitFight(r=>r.p2.frame===1051&&r.p2.y===lower,"Fly fabricated main floor instead of the original lower platform");
  const bounced=await waitFight(r=>r.p2.frame===1061&&r.p2.y===lower,"Lower platform bounce absent");
  await waitFight(r=>r.p2.frame===1070,"Source down pose absent near forest edge");
  const restored=await waitFight(r=>r.p2.hp===1000&&r.p2.frame===1&&r.p1.frame===1,"Both fighters return after edge flight");
  const trace=(await rows()).filter(r=>r.tick>=entry.last.tick),hit=trace.flatMap(r=>r.contacts).find(c=>c.id==="zh1");
  assert.equal(hit.victim.y,top);
  assert.equal(restored.last.p1.y,top);
  assert(restored.last.p2.y===lower||restored.last.p2.y===bottom);
  // The target is now on another floor; the horizontal projectile must not
  // teleport down to it or hit from a made-up common floor.
  const negative=await cast();
  await waitFight(r=>r.groundUShots?.length===0&&r.p1.frame===1,"Cross-height shot did not leave stage");
  assert(!(await rows()).filter(r=>r.tick>=negative.last.tick).some(r=>r.contacts.length));
  const painted=await p.evaluate(()=>window.__uCells);
  for(const name of ["caster","bullet","victim-fly","impact","floor","low-floor"])assert(painted.some(row=>row[0]===name),"Missing "+name);
  const voiceIDs={"22050/1/15868":84,"22050/1/11291":87,"22050/1/10944":1,"11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22};
  const voices=(await p.evaluate(()=>window.__uVoices)).flatMap(v=>voiceIDs[v.slice(0,3).join("/")]?[[voiceIDs[v.slice(0,3).join("/")],v[3]]]:[]);
  assert.deepEqual(voices,[84,87,1,6,16,22,84,87,1,6,16,22,84,87].map(id=>[id,"running"]));
  console.log(JSON.stringify({forestU:true,upperHit:top,crossed:[crossed.last.p2.x,crossed.last.p2.y],landed:[landed.last.p2.x,landed.last.p2.y],
    bounced:bounced.last.p2.y,recovered:[restored.last.p2.y,restored.last.p2.hp],differentHeightMiss:true,voices}));
}
