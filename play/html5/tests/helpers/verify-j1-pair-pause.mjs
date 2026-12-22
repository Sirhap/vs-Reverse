import assert from "node:assert/strict";

// Called in the admitted two-seat Mode40 fight, after both players walked
// into range. CDP key transitions happen with the simulated clock stationary.
export async function verifyJ1PairPause(page,waitFight,read,scenario){
  assert(["same","late"].includes(scenario));
  const same=scenario==="same",keys=page.keyboard;
  const down=k=>keys.down(k),up=k=>keys.up(k);
  await down("j");
  if(same)await down("Numpad1");
  const entry=(await waitFight(r=>r?.p1.admitted===127,"P1 J1 not sampled")).last;
  assert.equal(entry.p1.j,true);assert.equal(entry.p2.j,same);
  if(same)assert.equal(entry.p2.admitted,128);
  await up("j");
  if(!same){
    await waitFight(r=>r?.world===entry.world+1,"Missed stagger window");
    await down("Numpad1");
    const second=(await waitFight(r=>r?.p2.admitted===128,"Staggered P2 did not actually begin J1")).last;
    assert.equal(second.world,entry.world+2);
  }
  await up("Numpad1");
  const impact=(await waitFight(r=>r?.contacts.length>0,"No actual J1 overlap")).last;
  const expected=same?[["p1",131,40],["p2",132,20]]:[["p1",131,40]];
  const hp=same?[980,960]:[1000,960];
  const audio=same?["j1-swing","j1-swing","ichigo-hit","naruto-hit"]:["j1-swing","ichigo-hit"];
  const cues=async()=>(await read()).audio.filter(([event,name])=>event==="start"&&
    ["j1-swing","ichigo-hit","naruto-hit"].includes(name)).map(([,name,state])=>{assert.equal(state,"running");return name;});
  assert.deepEqual(impact.contacts.map(c=>[c.attacker,c.sourceFrame,c.hpLost]),expected);
  assert.deepEqual([impact.p1.hp,impact.p2.hp],hp);
  assert.deepEqual([impact.p1.qi,impact.p2.qi],[300,300]); // genuine training uses capped qi
  assert.deepEqual(await cues(),audio);
  assert.equal(impact.hitstop.counter,3);
  await down("Escape");
  const first=(await waitFight((r,e)=>e.pause?.open&&r?.paused,"No real manual pause at impact")).last;
  await up("Escape");
  assert.deepEqual([first.world,first.hitstop.counter],[impact.world,3]);
  // P1 J belongs to the real pause menu (Continue). Only tap P2 J here.
  await down("Numpad1");await page.clock.runFor(250);await up("Numpad1");
  await down("Escape");
  const thaw=(await waitFight((r,e)=>!e.pause?.open&&r?.worldRan,"No actual resume")).last;
  await up("Escape");
  assert.deepEqual([thaw.world,thaw.hitstop.counter],[impact.world+1,2]);
  await waitFight(r=>r?.world>=thaw.world+33,"Hurt recovery did not complete");
  const rows=await page.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),impact.tick);
  const end=rows.at(-1);
  assert(rows.filter(r=>r.paused).every(r=>r.world===impact.world&&r.hitstop.counter===3&&!r.contacts.length));
  assert.deepEqual(rows.filter(r=>r.tick>=thaw.tick).slice(0,3).map(r=>r.hitstop.counter),[2,1,0]);
  assert.deepEqual(rows.slice(1).flatMap(r=>r.contacts),[]);
  assert.deepEqual(rows.filter(r=>r.world>impact.world&&r.worldRan).flatMap(r=>[r.p1.admitted,r.p2.admitted].filter(n=>n!=null)),[]);
  assert.deepEqual([end.p1.actionState,end.p2.actionState,end.p1.hp,end.p2.hp],[0,0,...hp]);
  assert.deepEqual(await cues(),audio);
  console.log(JSON.stringify({scope:"Mode40 J1 pair",scenario,sourceFrames:expected,hp,audio,resume:[2,1,0]}));
}
