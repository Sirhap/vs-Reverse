import test from "node:test";
import assert from "node:assert/strict";
import {stockTeamRukiaBirth,createTeamRukiaLane,ownsStockTeamRukia,stockTeamRukiaPose} from "../core/stock-team-rukia-cpu.mjs";
import {createStockTeamRukiaCpu} from "../core/stock-team-candidate-neutral.mjs";
import {verifyStockTeamFighterMedia} from "../core/stock-loading-fighter-executor.mjs";
test("matching fighter IDs, source frame numbers, and a fake cache never authorize either team Rukia",()=>{
 for(const [id,symbol,start,idle] of [["rukia",499,936,997],["rukia_shijie",952,1035,1096]]){
  const member={id,seat:2,cacheKey:"p2_"+id,pack:{rukia:{id},rukiaIntro:{id,actor:symbol,start,idle}}};
  const one={id:"ichigo",seat:1,cacheKey:"p1_ichigo",pack:{}},fake={mode:12,teams:[[one],[member]],receipt:{}},birth={slot:"p2",x:650,y:570,facing:-1};
  assert.equal(verifyStockTeamFighterMedia(id,member.pack),false);
  assert.equal(ownsStockTeamRukia(member),false);assert.equal(stockTeamRukiaBirth(member,birth),null);
  assert.equal(createTeamRukiaLane(fake,one,member,()=>{},{}),null);assert.equal(createStockTeamRukiaCpu(fake,member),null);
  assert.equal(stockTeamRukiaPose(member,{id,pose:"idle",frame:1}),null);
 }
});
