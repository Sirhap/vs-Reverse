// OPT-4: real no-parameter OPTION -> reload persisted choice -> Mode22.
// The virtual browser clock only advances the actual native world callbacks.
import assert from 'node:assert/strict';
import {withDefaultCpuFight} from './helpers/default-cpu-fight.mjs';
const out=[];
for(const chosen of process.env.BVN_TIME_CHOICE?[Number(process.env.BVN_TIME_CHOICE)]:[30,-1])await withDefaultCpuFight(async({p,live,until,errors})=>{
  assert.equal(live.fight.time,chosen===-1?null:chosen);
  const latest=()=>p.evaluate(()=>{const r=window.bvnLocalDuelEvidence.rows.at(-1);return {tick:r.tick,time:r.clockTime,hp:[r.p1.hp,r.p2.hp],round:r.round};});
  await p.clock.runFor(2120);
  const before=await latest();
  assert.equal(before.time,chosen===-1?null:28);
  // Simulated lifecycle event, not an OS pause or an injected game-state change.
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
  await p.clock.runFor(5000);assert.deepEqual(await latest(),before);
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
  if(chosen===-1){await p.clock.runFor(3200);assert.equal((await latest()).time,null);out.push({chosen,pauseHeld:true,time:null});return;}
  await p.keyboard.down('s');
  const dead=await until(s=>s.fight?.time===0&&s.fight?.card==='timeOver','Actual TIME OVER card',{step:120,limit:420});
  await p.keyboard.up('s');
  const witness=await p.evaluate(()=>{const r=window.bvnLocalDuelEvidence.rows.find(r=>r.clockTime===0&&r.gamePhase==='time-over'&&r.result?.outcome);return r&&{hp:[r.p1.hp,r.p2.hp],outcome:r.result.outcome,round:r.round};});
  assert(witness,'Missing world timeout evidence');
  const expected=witness.hp[0]===witness.hp[1]?null:witness.hp[0]>witness.hp[1]?1:2;
  assert.equal(witness.outcome.cause,'time-over');assert.equal(witness.outcome.winner,expected);
  const next=await until(s=>s.fight?.round===2&&s.fight.active,'Actual second round',{step:100,limit:450});
  assert.equal(next.fight.time,30);assert.deepEqual(errors,[]);
  out.push({chosen,pauseHeld:true,time:dead.fight.time,card:dead.fight.card,round2:next.fight.time,witness});
},{beforeSelection:async({p,menuRow,tap,middle,until})=>{
  const enter=async()=>{await menuRow('option');await p.clock.runFor(220);await menuRow('option');await p.clock.runFor(1150);};
  const settings=()=>p.evaluate(()=>window.bvnStockTitleEvidence.settings);
  const press=async(k,n=1)=>{for(let i=0;i<n;i++)await p.keyboard.press(k);};
  async function reloadMenu(){
    await p.reload({waitUntil:'domcontentloaded'});
    const boot=await until(s=>s.menu?.boot?.button&&s.menu.frame===50&&Math.abs(s.menu.boot.panelY-100)<.01,'Reload UPDATE');
    await middle(boot.menu.boot.button);await until(s=>s.menu?.titleInput,'Reload title');await tap(390,300);await until(s=>s.menu?.menuInput,'Reload menu');
  }
  await enter();assert.equal((await settings()).values.fightTime,60);
  if(chosen===30){
    await press('s',5);await press('d');assert.equal((await settings()).values.fightTime,90);
    assert.equal(await p.evaluate(()=>localStorage.getItem('bvn33-native-fight-time')),null);
    await reloadMenu();await enter();assert.equal((await settings()).values.fightTime,60);
  }
  await press('s',5);if(chosen===30)await press('a');else await press('d',2);
  assert.equal((await settings()).values.fightTime,chosen);await press('s',4);await press('j');
  await until(s=>s.menu?.titleInput,'APPLY returned');
  assert.equal(await p.evaluate(()=>localStorage.getItem('bvn33-native-fight-time')),String(chosen));
  if(chosen===-1)await reloadMenu();
  else {await tap(390,300);await until(s=>s.menu?.menuInput,'Reopened menu');}
  await enter();assert.equal((await settings()).values.fightTime,chosen);
  await press('w');await press('j');await until(s=>s.menu?.titleInput,'Reloaded APPLY returned');await tap(390,300);await until(s=>s.menu?.menuInput,'Main menu');
}});
console.log(JSON.stringify(out));
