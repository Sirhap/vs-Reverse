// Play the fourth round with real input. The fighter starts with exactly the HP
// and Qi retained from the previous three rounds. No HP writes or RNG stubbing.
import assert from "node:assert/strict";

export async function finishLeeComeback({p,initial,readFight,pulse,fightWait,wait,tap}){
  let b=initial;const hits=new Map();
  const collect=()=>{for(const row of b.rows)if(row.round===4)hits.set(row.tick+":"+row.contact.attacker,row.contact);};
  assert.equal(b.round,4);assert.equal(b.p2.id,"chad");assert.equal(b.p2.hp,500);assert.equal(b.p2.qi,0);
  if(process.env.BVN_TEAM_FOURTH_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_FOURTH_CAPTURE});
  await p.keyboard.down("KeyD");await p.keyboard.down("KeyK");await p.clock.runFor(50);await p.keyboard.up("KeyK");
  for(let i=0;i<74;i++){b=await readFight();collect();if(b.p2.x-b.p1.x<34)break;await p.clock.runFor(16);}
  await p.keyboard.up("KeyD");
  for(let t=0;t<920&&b.phase==="active";t++){
    const dx=b.p2.x-b.p1.x,forward=dx>0?"KeyD":"KeyA",back=dx>0?"KeyA":"KeyD";
    if(b.p1.hp>b.p2.hp){
      if(Math.abs(dx)<180&&(dx>0?b.p1.x<165:b.p1.x>850)){
        await p.keyboard.down(forward);await p.keyboard.down("KeyK");await p.clock.runFor(45);await p.keyboard.up("KeyK");await p.clock.runFor(600);await p.keyboard.up(forward);
      }else if(Math.abs(dx)<195)await pulse(back,325);else await p.clock.runFor(450);
    }else if(b.p1.active!=="move")await p.clock.runFor(32);
    else if(Math.abs(dx)>34)await pulse(forward,Math.min(110,Math.max(28,(Math.abs(dx)-22)*2.5)));
    else if(b.p2.active==="candidate-hurt")await p.clock.runFor(33);else await pulse("KeyJ",76);
    b=await readFight();collect();
    if(t%100===0)console.error("Mode12 original Lee comeback",t,b.p1.hp,b.p2.hp,b.clock.displayTime,b.phase);
  }
  const outcome=b.events.filter(v=>v.type==="team-round-outcome").at(-1);
  assert(b.phase==="settlement"&&outcome?.sourceOwned&&outcome.winner===1&&outcome.cause==="time-over"&&outcome.raw.gameTime===0,
    JSON.stringify({phase:b.phase,round:b.round,p1:b.p1,p2:b.p2,clock:b.clock,lastHits:[...hits.values()].slice(-5).map(h=>[h.attacker,h.sourceFrame,h.hpAfter])}));
  assert(outcome.raw.frames[0].hp>outcome.raw.frames[1].hp&&[...hits.values()].some(h=>h.attacker==="p1"&&h.rawDamage===20));
  const end=await fightWait(v=>v?.seriesExit,"team comeback selector after four real rounds");
  const exit=end.events.find(e=>e.type==="team-series-exit");
  assert(exit?.owned&&end.seriesExit.winnerTeam===1&&end.seriesExit.sourceRound===4);
  assert.deepEqual(end.seriesExit.wins,[3,1]);
  assert.deepEqual(end.seriesExit.finalActive,["p1_lee","p2_chad"]);
  assert.deepEqual(end.seriesExit.retiredKeys,["p1_naruto","p2_ichigo","p2_naruto"]);
  const returned=await wait(w=>w.s?.mode===12&&w.s.stage==="fighter"&&w.s.inputReady,"clean new Mode12 selector after the comeback");
  const retired=await readFight();assert(retired.events.some(e=>e.type==="team-selector-return"&&e.returned&&e.oldMediaReleased));
  await tap(40,125);await wait(w=>w.s?.seats?.[0]?.teamPicks.length===1,"new selector accepts the next team");
  return {outcome,exit:end.seriesExit,painted:end.painted,selectorGeneration:returned.s.generation,hits:[...hits.values()].map(h=>[h.attacker,h.sourceFrame,h.hpAfter])};
}
