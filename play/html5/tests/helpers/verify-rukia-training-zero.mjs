import assert from "node:assert/strict";
export async function verifyRukiaTrainingZero({p,down,up,until,approach}){
  const last=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.at(-1));
  const past=w=>p.evaluate(w=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w).map(r=>({
    w:r.world,hp:r.p2.hp,frame:r.p2.frame,mode:r.p2Mode,p2x:r.p2.x,contact:r.contact,guardContact:r.j1GuardContact,
    steps:r.restore?.worldRan,action:r.restore?.seats.p2.actionState,patches:r.restore?.patches??[],
  })),w);
  await approach();
  await p.keyboard.down("ArrowRight");await p.keyboard.down("ArrowDown");
  await until(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive&&w.g.r.p2.facing===1,"turn P2 away with physical input");
  await p.keyboard.down("s");await p.keyboard.down("u");
  const catches=new Map();
  for(let pass=0;pass<85&&catches.size<33;pass++){
    const start=(await last()).world,remaining=33-catches.size;
    await p.clock.runFor(remaining>4?3000:remaining>1?1000:100);
    const hits=await p.evaluate(w=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w&&r.downUContact).map(r=>[r.world,r.downUContact.hpBefore,r.downUContact.hpAfter]),start);
    for(const [w,b,a] of hits)catches.set(w,[b,a]);
  }
  await p.keyboard.up("s");await p.keyboard.up("u");
  assert.deepEqual([...catches.values()],Array.from({length:33},(_,i)=>[1000-30*i,970-30*i]));
  await until(w=>w.g.r.p1Mode==="walk"&&w.g.r.p2.mode!=="down-u-hurt"&&w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive&&w.g.r.p2.hp===10,"target at 10 HP resumed guarding; not healed");
  let stamp=(await last()).world;
  async function jab(){
    await down("j");await until(w=>w.g.r.p1Mode==="j1","normal P1 J",{step:5});await up("j");
    await until(w=>w.g.r.p1.frame>=153&&w.g.r.p1Mode==="j1","authored active window",{step:5});
  }
  await jab();const first=(await past(stamp)).find(r=>r.guardContact);
  assert(first,"Original J1 should still connect against a living 10 HP target");
  assert.deepEqual([first.guardContact.reason,first.guardContact.rawDamage,first.guardContact.hpBefore,first.guardContact.hpAfter,first.guardContact.hpLost],
    ["rear",30,10,0,10]);assert.equal(first.hp,0);assert.equal(first.frame,1033);assert.equal(first.action,21);
  await p.keyboard.up("ArrowDown");await p.keyboard.up("ArrowRight");
  await until(w=>w.g.r.p1Mode==="walk"&&w.g.r.p2.hp===0,"P1 free while target is living at zero");
  if((await last()).p2.x-(await last()).p1.x>38){
    await down("d");await until(w=>w.g.r.p2.x-w.g.r.p1.x<=36,"approach live zero HP target",{step:5});await up("d");
  }
  await until(w=>w.g.r.p2.frame===1&&w.g.r.p2.hp===0&&w.g.r.p1.frame===1,"zero HP standing, not KO");
  const hud=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.hud.seats.find(s=>s.seat==="p2"));
  assert.equal(hud.hp,0);assert.equal(hud.hpRate,0);
  if(process.env.BVN_RUKIA_TRAINING_ZERO_SHOT)await p.screenshot({path:process.env.BVN_RUKIA_TRAINING_ZERO_SHOT});
  stamp=(await last()).world;await jab();const second=(await past(stamp)).find(r=>r.contact);
  assert(second,"The living 0 HP Naruto should still receive standing J1");
  assert.equal(second.contact.hpBefore,0);assert.equal(second.contact.hpAfter,0);assert.equal(second.contact.hpLost,0);
  assert(second.contact.rawDamage===30&&second.frame===1033&&second.action===21);
  await until(w=>w.g.r.p2.hp===1000&&w.g.r.p2.frame===1,"native training restoration");
  const timeline=await past(stamp),rest=timeline.find(r=>r.patches.some(x=>x.seat==="p2"&&x.key==="hp"&&x.before===0&&x.after===1000));
  assert(rest);const terminal=timeline.findLast(r=>r.w<rest.w&&r.steps&&r.action===21);
  assert(terminal);assert.equal(timeline.filter(r=>r.w>terminal.w&&r.w<=rest.w&&r.steps).length,60);
  console.log(JSON.stringify({naturalCatches:catches.size,guardedRear:[10,0],standingAfterZero:[0,0],hurtFrame:1033,restoreActiveTicks:60,restored:1000}));
}
