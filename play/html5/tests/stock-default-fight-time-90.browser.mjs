// OPT-4: persist the original 90-second and 200% LIFE choices; then open
// normal Mode22 in the new document, without opening/applying OPTION again.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const report={};
await withDefaultCpuFight(async({p,live,until,errors})=>{
  assert.equal(live.fight.mode,22);
  assert.equal(live.fight.time,90);
  assert.deepEqual(live.fight.hp,[2000,2000]);
  const latest=()=>p.evaluate(()=>{const {rows}=bvnLocalDuelEvidence,r=rows.at(-1);return {time:r.clockTime,tick:r.tick,round:r.round,hp:[r.p1.hp,r.p2.hp]};});
  report.opening=await latest();console.log("opening",JSON.stringify(report.opening));
  for(const time of [89,88]){
    await until(s=>s.fight?.time===time,`Actual counter ${time}`,{step:35,limit:150});
    const row=await latest();assert.equal(row.time,time);assert.equal(row.round,1);
    (report.countdown??=[]).push(row);console.log("countdown",JSON.stringify(row));
  }
  assert.deepEqual(errors,[]);
},{expectedHp:2000,beforeSelection:async({p,menuRow,tap,middle,until})=>{
  const settings=()=>p.evaluate(()=>window.bvnStockTitleEvidence.settings);
  const press=async(key,n=1)=>{for(let i=0;i<n;i++)await p.keyboard.press(key);};
  await menuRow("option");await p.clock.runFor(220);await menuRow("option");await p.clock.runFor(1150);
  assert.equal((await settings()).values.fightTime,60);
  await press("s",4);await press("d");await press("s");await press("d");
  assert.equal((await settings()).values.fightTime,90);
  await press("s",4);await press("j");await until(s=>s.menu?.titleInput,"Actual APPLY");
  const saved=()=>p.evaluate(()=>[localStorage.getItem("bvn33-native-fight-time"),localStorage.getItem("bvn33-native-fighter-life")]);
  assert.deepEqual(await saved(),["90","2"]);
  await p.reload({waitUntil:"domcontentloaded"});
  const boot=await until(s=>s.menu?.boot?.button&&s.menu.frame===50&&Math.abs(s.menu.boot.panelY-100)<.01,"Reload UPDATE");
  await middle(boot.menu.boot.button);await until(s=>s.menu?.titleInput,"Reload title");
  assert.deepEqual(await saved(),["90","2"]);
  report.persisted=await saved();console.log("persisted",JSON.stringify(report.persisted));
  await tap(390,300);await until(s=>s.menu?.menuInput,"Reload main menu");
}});
console.log(JSON.stringify(report));
