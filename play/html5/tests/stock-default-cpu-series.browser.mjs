import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,url,live,state,until,boardAt,errors})=>{
  await p.keyboard.down("d");
  try{await until(s=>s.fight.p1x>live.fight.p1x,"P1 must control Ichigo");}
  finally{await p.keyboard.up("d");}
  // Send actual P2 keyboard input. P2 must remain CPU-owned, even while a key is held.
  await p.keyboard.down("ArrowRight");await p.clock.runFor(250);
  assert.equal((await state()).fight.humanP2,false);await p.keyboard.up("ArrowRight");
  await until(s=>s.fight?.hp[0]<1000&&s.fight.cpuHit&&s.fight.cpu,"CPU must cause actual damage",{step:120});
  // No state injection: both scores must come from the normal bout's clock or KO.
  const won=await until(s=>s.fight?.card==="winner"&&Math.max(...s.fight.wins)>=2,
    "Winner from two normal rounds",{step:450,limit:700});
  assert(won.fight.round>=2);
  const returned=await boardAt("fighter");
  assert.deepEqual(returned.board.seats.map(s=>[s.id,s.frame]),[[null,null],[null,null]]);
  assert.equal(p.url(),url.href);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({defaultEntry:true,mode:22,p1Movement:true,actualP2CpuHit:true,p2HumanInput:false,
    finalWins:won.fight.wins,completedRound:won.fight.round,returnedToFighterSelect:true}));
});
