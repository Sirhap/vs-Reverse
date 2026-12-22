// A bad local-series badge must not strand the default title or the CPU battle.
import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
let loads=0;
await withDefaultCpuFight(async({live,errors})=>{
  assert.equal(live.fight.mode,22);assert(live.fight.cpu&&loads>0);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({badLocalMedia:loads,noLocalBoard:true,independentCpu:live.fight.mode}));
},{beforeSelection:async({p,menuRow,until})=>{
  await p.route("**/battle-win-marks/sprite-123.png*",r=>{loads++;return r.fulfill({status:404,body:"not found"});});
  await menuRow("single");await p.clock.runFor(230);await menuRow("people");await p.clock.runFor(220);await menuRow("people");
  const status=()=>p.locator("#asset-status").textContent();
  for(let i=0;i<1200&&!(await status()).includes("双人对战素材未就绪");i++){await p.clock.runFor(35);await sleep(7);}
  assert(loads>0);assert.match(await status(),/双人对战素材未就绪/);assert.equal(await p.evaluate(()=>window.bvnCharacterSelectEvidence?.mode),undefined);
  await p.keyboard.press("Escape");await until(s=>s.menu?.rows.some(r=>r.key==="single")&&!s.menu.rows.some(r=>r.key==="people"),"Return from failed local mode");
}});
