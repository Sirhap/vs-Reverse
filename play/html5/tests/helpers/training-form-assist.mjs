import assert from "node:assert/strict";
export async function verifyFormAssist({p,cdp,waitFight}){
  const last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
  const ready=await last();
  assert.equal(ready.p1.fzqi,100);
  const b=await p.locator('#local-duel-controls [data-key="KeyO"]').boundingBox();
  assert(b);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:37,x:b.x+b.width/2,y:b.y+b.height/2}]});
  const row=(await waitFight(r=>r.tick>ready.tick&&r.worldRan,"form O")).last;
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  assert.equal(row.groundBisha.form[1],1168);
  assert(row.kon.events.some(e=>e.type==="kon-summon"&&e.owner==="p1"&&e.fzqiAfter===0),JSON.stringify([row.p1,row.kon]));
  const strike=(await waitFight(r=>r.contacts.some(h=>h.attacker==="kon"),"Kon hit under #1168")).last;
  assert.equal(strike.p2.hp,990);
  assert(strike.p1.fzqi>0&&strike.p1.fzqi<100);
  assert.equal(strike.groundBisha.form[1],1168);
  await waitFight(r=>r.kon.buff?.attackRate===1.3&&r.p2.frame===1&&r.p2.hp===1000,"owner buff and opponent restored");
  await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<47,"close on Naruto");await p.keyboard.up("d");
  await waitFight(r=>r.p1.frame===1,"stand under Kon");
  await p.keyboard.down("j");
  const boosted=(await waitFight(r=>r.contacts.some(h=>h.attacker==="p1"),"boosted signed #1168 J")).last;
  await p.keyboard.up("j");
  assert.deepEqual([boosted.contacts[0].hitVO.power,boosted.contacts[0].rawDamage,boosted.p2.hp],[30,39,961]);
  console.log(JSON.stringify({boosted:boosted.p2.hp,owner:row.p1.id,form:1168,damage:10,fzqi:strike.p1.fzqi}));
}

export async function verifyFormGates({p,waitFight,born}){
  const wait=async(fn,msg)=>(await waitFight(fn,msg)).last;
  const idle=()=>wait(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.qi===300,"standing with full qi");
  async function reject(prior,reason){
    await p.keyboard.down("j");await p.keyboard.down("k");
    const after=await wait(r=>r.tick>prior.tick&&r.worldRan,reason);
    await p.keyboard.up("k");await p.keyboard.up("j");
    assert(!after.groundBisha?.form);
    assert.equal(after.p1.qi,prior.p1.qi);
    console.log(JSON.stringify({reason,from:prior.p1.frame,hp:prior.p1.hp,qi:after.p1.qi,next:after.p1.frame}));
  }
  await p.keyboard.down("a");await wait(r=>r.p1.x<born.p1.x-25&&r.p1.facing===-1,"reverse");await p.keyboard.up("a");await idle();
  await p.keyboard.down("s");await p.keyboard.down("i");await wait(r=>r.p1.admitted===671,"spend 300");await p.keyboard.up("s");await p.keyboard.up("i");
  const spent=await wait(r=>r.p1.frame===1,"super recovery");
  assert.equal(spent.p1.qi,0);await reject(spent,"insufficient qi");await idle();
  await p.keyboard.down("k");await wait(r=>r.p1.y<550,"jump");await p.keyboard.up("k");
  await reject(await wait(r=>r.p1.y<525,"airborne"),"airborne");await idle();
  await p.keyboard.down("ArrowLeft");await wait(r=>r.p2.x-r.p1.x<47,"close range");await p.keyboard.up("ArrowLeft");await idle();
  await p.keyboard.down("Numpad1");
  const hurt=await wait(r=>r.contacts.some(h=>h.attacker==="p2"),"Naruto hits base");
  await p.keyboard.up("Numpad1");assert.equal(hurt.p1.hp,980);await reject(hurt,"hurt");
  const stand=await wait(r=>r.p1.frame===1&&r.p1.hp===980,"recovered before practice heal");
  assert(!(await p.evaluate(()=>bvnStockTrainingFightEvidence.rows.some(r=>r.groundBisha?.form))));
  await p.keyboard.down("j");await p.keyboard.down("k");
  const cast=await wait(r=>r.groundBisha?.form?.[0]===2,"legal JK");
  await p.keyboard.up("k");await p.keyboard.up("j");
  assert.equal(cast.p1.qi,0);
  const next=await wait(r=>r.groundBisha?.form?.[1]===1168&&r.p1.frame===912,"handoff");
  for(const k of ["hp","energy","fzqi"])assert.equal(next.p1[k],stand.p1[k],k);
  console.log(JSON.stringify({handoff:next.p1.frame,hp:next.p1.hp,energy:next.p1.energy,fzqi:next.p1.fzqi}));
}
