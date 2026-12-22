import assert from "node:assert/strict";
import {reachRukiaLowHp} from "./reach-rukia-low-hp.mjs";
export async function verifyRukiaDownUZero({p,until,approach}){
  await approach();await p.keyboard.down("ArrowDown");await until(w=>w.g.r.p2.defenseActive,"actual P2 guard");
  await reachRukiaLowHp(p);
  await until(w=>w.g.r.p1Mode==="walk"&&w.g.r.p2.frame===1018&&w.g.r.p2.hp===10,"living 10 HP guard");
  let stamp=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.at(-1).world);
  const input=async held=>{for(const k of ["s","u"])await p.keyboard[held?"down":"up"](k);};
  const recent=()=>p.evaluate(w=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),stamp);
  const voices=()=>p.evaluate(()=>window.__downUCues);
  const start=(await voices()).length;await input(true);
  await until(w=>w.g.r.p2.hp===0&&w.g.r.p2.frame===1033,"S+U did not clamp 10 to zero",{n:230});
  let hits=[];
  for(let i=0;i<65;i++){hits=(await recent()).filter(r=>r.downUContact);if(hits.length>=2)break;await p.clock.runFor(40);}
  assert.equal(hits.length,2);await input(false);await p.keyboard.up("ArrowDown");
  const read=r=>[r.downUContact.victimFrame,r.downUContact.hpBefore,r.downUContact.hpAfter,r.downUContact.hpLost,r.downUContact.bypassedGuard,r.freeze,r.downUImpactFx.source,r.p2.frame];
  assert.deepEqual(hits.map(read),[[1018,10,0,10,true,24,397,1033],[1033,0,0,0,false,24,397,1033]]);
  await until(w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&w.g.r.p2.hp===0,"live standing zero HP after 34 hurt animations");
  assert.equal(await p.evaluate(()=>window.bvnStockTrainingFightEvidence.hud.seats.find(s=>s.seat==="p2").hp),0);
  stamp=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.at(-1).world);await input(true);
  await until(w=>w.g.r.p1Mode==="down-u","fresh S+U");await input(false);
  await until(w=>w.g.r.p2.frame===1033&&w.g.r.p2.hp===0,"standstill zero HP target took the real catch again");
  await until(w=>w.g.r.p2.frame===1&&w.g.r.p2.hp===1000,"true training refill");
  const rows=await recent(),last=rows.find(r=>r.downUContact);assert.deepEqual(read(last),[1,0,0,0,false,24,397,1033]);
  const restored=rows.find(r=>r.restore.patches.some(x=>x.seat==="p2"&&x.key==="hp"&&x.before===0&&x.after===1000));
  const hurt=rows.findLast(r=>r.world<restored.world&&r.restore.worldRan&&r.restore.seats.p2.actionState===21);
  assert.equal(rows.filter(r=>r.world>hurt.world&&r.world<=restored.world&&r.restore.worldRan).length,60);
  assert.deepEqual((await voices()).slice(start),[222,229,25,222,229,25,222,229,25]);
  console.log(JSON.stringify({nativeDownU:true,guard:[10,0],heldAt1033:[0,0],standing:[0,0],effect:397,pcm:25,recovered:1000}));
}
