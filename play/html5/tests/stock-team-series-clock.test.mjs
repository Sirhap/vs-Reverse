import test from "node:test";
import assert from "node:assert/strict";
import * as worldApi from "../core/stock-team-battle-world.mjs";
import {createBattleClock} from "../core/battle-clock.mjs";

// Source-clock fixture: the genuine battle clock advances by its ordinary
// callbacks, then runNext is represented by nextRound. This deliberately
// does not mint a real team-resource/KO/terminal receipt; the actual signed
// 10-job world and three KO are exercised by the normal browser companion.
function afterThreeRounds({remaining=19,timeout=false}={}){
  const clock=createBattleClock({fightTime:30});
  for(let i=0;i<2;i++)clock.nextRound();
  if(timeout){
    let result;while(!result)result=clock.tick({p1Hp:500,p2Hp:460}).timeOver;
    assert.equal(result.round,3);
  }else{
    // No set/reset of countdown phase: use exactly the source clock callbacks.
    for(let i=0;i<31*2+remaining*2;i++)clock.tick({p1Hp:500,p2Hp:500});
  }
  const terminal=clock.snapshot();clock.nextRound();
  const receipt=Object.freeze({mode:12,type:"team-series-exit",sourceRound:3,round:4,
    winnerTeam:1,wins:Object.freeze([3,0]),clock:Object.freeze(clock.snapshot()),battleReady:false});
  return {clock,terminal,receipt};
}
test("team completion leases the same clock's real divider only once, then reset starts the new bout",()=>{
  const {clock,terminal,receipt}=afterThreeRounds();
  assert.equal(terminal.renderTimeFrame,19);assert.equal(receipt.clock.renderTimeFrame,19);
  const lease=worldApi.createStockTeamSeriesClockLease?.(receipt,clock);
  assert(lease,"old Mode12 construction abandons the terminal clock instead of a one-use lease");
  assert.equal(lease.read(receipt),clock);assert.equal(lease.read({...receipt}),null);
  assert.equal(lease.claim({...receipt}),null);assert.equal(lease.claim(receipt),clock);
  assert.equal(lease.read(receipt),null);assert.equal(lease.claim(receipt),null);
  clock.reset({fightTime:30});const next=clock.snapshot();
  assert.equal(next.round,1);assert.equal(next.gameTime,30);assert.equal(next.renderTimeFrame,19);
  let animations=0;while(clock.snapshot().gameTime===30){if(clock.tick({p1Hp:500,p2Hp:500}).animation)animations++;}
  assert.equal(animations,12);
  // A standalone source-clock lease cannot create a signed actual team;
  // production world must additionally own fresh distinct resource receipts.
  assert.equal(worldApi.createStockTeamBattleWorld({}, {completedSeriesExit:receipt}),null);
});
test("real TIME OVER keeps zero divider, and any mutated source snapshot invalidates the lease",()=>{
  const {clock,receipt}=afterThreeRounds({timeout:true});
  assert.equal(receipt.clock.renderTimeFrame,0);
  const lease=worldApi.createStockTeamSeriesClockLease?.(receipt,clock);
  assert(lease);assert.equal(lease.read(receipt),clock);
  clock.tick({starting:true,p1Hp:500,p2Hp:500});
  assert.equal(lease.read(receipt),null);assert.equal(lease.claim(receipt),null);
});
test("wrong mode, mismatched clock, stage snapshot or non-terminal receipt refuses a source lease",()=>{
  const {clock,receipt}=afterThreeRounds();
  const create=worldApi.createStockTeamSeriesClockLease;
  assert.equal(create?.({...receipt,mode:22},clock),null);
  assert.equal(create({...receipt,round:3},clock),null);
  assert.equal(create({...receipt,battleReady:true},clock),null);
  assert.equal(create({...receipt,clock:{...receipt.clock,renderTimeFrame:0}},clock),null);
  assert.equal(create(receipt,createBattleClock({fightTime:30})),null);
});
