import assert from "node:assert/strict";
export {observeIchigoU} from "./verify-training-ichigo-u.mjs";
export async function verifyTrainingIchigoDirectionalU({p,cdp,waitFight,born}){
  const w=async(f,label)=>(await waitFight(f,label)).last;
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const since=async tick=>(await rows()).filter(r=>r.tick>=tick);
  const idle=r=>r.p1.frame===1&&r.p2.frame===1&&!r.p1.u;
  const voices=()=>p.evaluate(()=>window.__uVoices);
  const signature={"22050/1/15868":84,"22050/1/11291":87,"22050/1/10944":1,"11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22};
  const ids=vs=>vs.flatMap(v=>signature[v.slice(0,3).join("/")]?[signature[v.slice(0,3).join("/")]]:[]);
  const before=await voices();
  await p.keyboard.down("d");
  const walk=await w(r=>r.p1.x>born.p1.x+20&&r.p1.frame>=10&&r.p1.frame<=25,"Original P1 walking");
  await p.keyboard.down("u");
  const cast=await w(r=>r.p1.u&&[274,275].includes(r.p1.frame)&&r.p1.right,"Directional U failed-catch should cast");
  assert.equal(cast.p1.x,walk.p1.x+3);assert.equal(cast.p1.trainingCatchU,"failed");
  await p.keyboard.up("u");await p.keyboard.up("d");
  const hit=await w(r=>r.contacts.some(c=>c.id==="zh1"),"Actual directional U hit");
  assert.equal(hit.p2.hp,920);
  await w(r=>idle(r)&&r.p2.hp===1000,"Original fly/recover");
  assert.deepEqual(ids((await voices()).slice(before.length)),[84,87,1,6,16,22]);
  // The already-moving facing is retained by the earlier action; genuine
  // opposite-direction walk first, then two actual touch points away.
  await p.keyboard.down("a");await w(r=>r.p1.facing===-1&&r.p1.frame>=10&&r.p1.frame<=25,"Face away");
  await p.keyboard.up("a");await w(idle,"Stable reverse stance");
  await p.clock.runFor(80);
  const point=async(code,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+code+'"]').boundingBox();assert(b?.height>0);return{id,x:b.x+b.width/2,y:b.y+b.height/2};};
  const reverseBefore=await voices();
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point("KeyA",41),await point("KeyU",42)]});
  const away=await w(r=>r.p1.u&&r.p1.left&&r.p1.facing===-1&&[274,275].includes(r.p1.frame),"Real reverse held-direction touch U");
  assert.equal(away.p1.trainingCatchU,"failed");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await w(r=>r.groundUShots?.some(s=>s.facing===-1),"Original reverse bullet");
  await w(r=>idle(r)&&!r.groundUShots?.length,"Reverse bullet actually leaves");
  assert(!(await since(away.tick)).some(r=>r.contacts.length));
  assert.deepEqual(ids((await voices()).slice(reverseBefore.length)),[84,87]);
  // Verified far J+U input obeys attack-before-zhao1 priority, no shot.
  await p.keyboard.down("d");await w(r=>r.p1.facing===1&&r.p1.frame>=10&&r.p1.frame<=25,"Face target");
  await p.keyboard.down("j");await p.keyboard.down("u");
  const priority=await w(r=>r.p1.admitted===127&&r.p1.j&&r.p1.u&&r.p1.right,"Simultaneous far J+U must choose J");
  await p.keyboard.up("u");await p.keyboard.up("j");await p.keyboard.up("d");
  await w(idle,"J completes");
  assert(!(await since(priority.tick)).some(r=>r.groundUShots?.length));
  // Near, eligible but unconnected throw2 must fail closed during one press.
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await w(r=>r.p2.x-r.p1.x<=30.5,"True near approach");
  await p.keyboard.up("ArrowLeft");
  await w(r=>r.p2.x-r.p1.x<=27.5,"Single fighter real near body reach");
  await p.keyboard.down("u");
  const close=await w(r=>r.p1.trainingCatchU==="eligible"&&r.p1.right&&r.p1.u,"Original prior catch2 condition");
  assert.equal(close.p2.hp,1000);
  await p.keyboard.up("ArrowLeft");await p.keyboard.down("ArrowRight");await p.clock.runFor(150);
  await w(r=>r.p1.trainingCatchU==="eligible"&&r.p2.x-r.p1.x>40,"No borrowed U during same press");
  assert(!(await since(close.tick)).some(r=>r.groundUShots?.length||r.contacts.length));
  await p.keyboard.up("u");await p.keyboard.up("d");await p.keyboard.up("ArrowRight");
  await w(r=>idle(r)&&r.p1.trainingCatchU===null,"Release restores U");
  const painted=await p.evaluate(()=>__uCells);
  for(const dir of [1,-1])for(const name of ["caster","bullet"])assert(painted.some(row=>row[0]===name&&row[2]===dir));
  console.log(JSON.stringify({directionalU:true,walkDelta:cast.p1.x-walk.p1.x,hit:[1000,920],reverseTouchWhiff:true,simultaneousJPriority:true,catch2Withheld:true}));
}
